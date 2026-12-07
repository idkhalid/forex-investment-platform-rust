use laravel::db;
use laravel::model::{create, update};
use laravel::numeric::Decimal;

use crate::actions::commissions::distribute_commission;
use crate::actions::invest::purchase_plan;
use crate::actions::trx::generate_trx;
use crate::models::{
    AdminNotification, Deposit, GatewayCurrency, GeneralSetting, Transaction, User, WithdrawMethod, Withdrawal,
};

#[derive(Debug, thiserror::Error)]
pub enum FinanceError {
    #[error("Selected payment gateway is unavailable.")]
    GatewayNotFound,
    #[error("Selected withdrawal method is unavailable.")]
    MethodNotFound,
    #[error("To make a withdrawal, you must first fill in your bank account details.")]
    MissingBankDetails,
    #[error("Amount must be at least {0}.")]
    BelowMinimum(Decimal),
    #[error("Amount must not exceed {0}.")]
    AboveMaximum(Decimal),
    #[error("Insufficient balance in wallet.")]
    InsufficientBalance,
    #[error("Selected wallet is not valid.")]
    InvalidWallet,
    #[error("Balance transfer is currently disabled.")]
    TransferDisabled,
    #[error("Recipient user was not found.")]
    RecipientNotFound,
    #[error("You cannot transfer balance to yourself.")]
    SelfTransfer,
    #[error("Record is not in pending state.")]
    NotPending,
    #[error("{0}")]
    Framework(laravel::Error),
}

impl From<laravel::Error> for FinanceError {
    fn from(err: laravel::Error) -> Self {
        Self::Framework(err)
    }
}

pub async fn initiate_deposit(
    user_id: u64,
    method_code: i32,
    currency: &str,
    amount: Decimal,
    plan_id: Option<u64>,
) -> Result<Deposit, FinanceError> {
    let gc = GatewayCurrency::query()
        .filter(GatewayCurrency::method_code.eq(method_code) & GatewayCurrency::currency.eq(currency.trim()))
        .first()
        .await?
        .ok_or(FinanceError::GatewayNotFound)?;

    if amount < gc.min_amount {
        return Err(FinanceError::BelowMinimum(gc.min_amount));
    }
    if gc.max_amount > Decimal::from(0) && amount > gc.max_amount {
        return Err(FinanceError::AboveMaximum(gc.max_amount));
    }

    let percent_fee = (&amount * &gc.percent_charge / &Decimal::from(100)).round(8);
    let charge = (&gc.fixed_charge + &percent_fee).round(8);
    let payable = (&amount + &charge).round(8);
    let final_amo = (&payable * &gc.rate).round(8);

    let deposit = create!(Deposit {
        user_id,
        plan_id,
        method_code: gc.method_code,
        amount,
        method_currency: gc.currency.to_uppercase(),
        charge,
        rate: gc.rate,
        final_amo,
        btc_amo: Some("0".to_string()),
        btc_wallet: Some(String::new()),
        trx: generate_trx(),
        status: 0,
    })
    .await?;

    Ok(deposit)
}

pub async fn confirm_manual_deposit(
    deposit_id: u64,
    user_id: u64,
    detail: Option<String>,
) -> Result<Deposit, FinanceError> {
    let mut deposit = Deposit::find_or_fail(deposit_id).await?;
    if deposit.user_id != user_id || deposit.status != 0 {
        return Err(FinanceError::NotPending);
    }

    let user = User::find_or_fail(user_id).await?;
    update!(deposit { detail, status: 2 }).await?;

    create!(AdminNotification {
        user_id,
        title: Some(format!("Deposit request from {}", user.username)),
        click_url: Some("/admin/deposits".to_string()),
    })
    .await?;

    Ok(deposit)
}

pub async fn create_deposit_request(
    user_id: u64,
    gateway_currency_id: u64,
    amount: Decimal,
    detail: Option<String>,
) -> Result<Deposit, FinanceError> {
    let gc = GatewayCurrency::find(gateway_currency_id)
        .await?
        .ok_or(FinanceError::GatewayNotFound)?;

    if amount < gc.min_amount {
        return Err(FinanceError::BelowMinimum(gc.min_amount));
    }
    if gc.max_amount > Decimal::from(0) && amount > gc.max_amount {
        return Err(FinanceError::AboveMaximum(gc.max_amount));
    }

    let percent_fee = (&amount * &gc.percent_charge / &Decimal::from(100)).round(8);
    let charge = (&gc.fixed_charge + &percent_fee).round(8);
    let payable = (&amount + &charge).round(8);
    let final_amo = (&payable * &gc.rate).round(8);

    let deposit = create!(Deposit {
        user_id,
        method_code: gc.method_code,
        amount,
        method_currency: gc.currency,
        charge,
        rate: gc.rate,
        final_amo,
        detail,
        trx: generate_trx(),
        status: 2,
    })
    .await?;

    if let Some(user) = User::find(user_id).await? {
        let _ = create!(AdminNotification {
            user_id,
            title: Some(format!("Deposit request from {}", user.username)),
            click_url: Some("/admin/deposits".to_string()),
        })
        .await;
    }

    Ok(deposit)
}

pub async fn approve_deposit(deposit_id: u64) -> Result<(), FinanceError> {
    let mut deposit = Deposit::find_or_fail(deposit_id).await?;
    if deposit.status != 2 {
        return Err(FinanceError::NotPending);
    }

    let user = User::find_or_fail(deposit.user_id).await?;
    let new_balance = (&user.deposit_wallet + &deposit.amount).round(8);

    db::transaction(async |tx| {
        let uid = user.id;
        db::query!(tx, "UPDATE users SET deposit_wallet = {new_balance} WHERE id = {uid}")
            .update()
            .await?;

        Ok::<_, laravel::Error>(())
    })
    .await?;

    update!(deposit { status: 1 }).await?;

    create!(Transaction {
        user_id: user.id,
        amount: deposit.amount.clone(),
        charge: deposit.charge.clone(),
        post_balance: new_balance,
        trx_type: "+".to_string(),
        trx: deposit.trx.clone(),
        wallet_type: "deposit_wallet".to_string(),
        details: Some(format!("Deposit via {}", deposit.method_currency)),
    })
    .await?;

    let settings = GeneralSetting::query().first().await?;
    if settings.as_ref().is_some_and(|s| s.deposit_commission) {
        distribute_commission(user.id, &deposit.amount, "deposit").await?;
    }

    if let Some(plan_id) = deposit.plan_id {
        let _ = purchase_plan(user.id, plan_id, deposit.amount, "deposit_wallet").await;
    }

    Ok(())
}

pub async fn reject_deposit(deposit_id: u64, feedback: Option<String>) -> Result<(), FinanceError> {
    let mut deposit = Deposit::find_or_fail(deposit_id).await?;
    if deposit.status != 2 {
        return Err(FinanceError::NotPending);
    }

    update!(deposit {
        status: 3,
        admin_feedback: feedback,
    })
    .await?;

    Ok(())
}

pub async fn create_quick_rekening_withdrawal(
    user_id: u64,
    currency: &str,
    method_label: &str,
    amount: Decimal,
) -> Result<Withdrawal, FinanceError> {
    let min_amo = Decimal::from(15);
    if amount < min_amo {
        return Err(FinanceError::BelowMinimum(min_amo));
    }

    let user = User::find_or_fail(user_id).await?;
    if user.parsed_rekening().is_none() {
        return Err(FinanceError::MissingBankDetails);
    }
    let use_interest = user.interest_wallet >= amount;
    if !use_interest && user.balance_demo < amount {
        return Err(FinanceError::InsufficientBalance);
    }

    let trx_code = generate_trx();
    let (new_balance, wallet_type) = if use_interest {
        let nb = (&user.interest_wallet - &amount).round(8);
        db::transaction(async |tx| {
            db::query!(tx, "UPDATE users SET interest_wallet = {nb} WHERE id = {user_id}")
                .update()
                .await?;

            Ok::<_, laravel::Error>(())
        })
        .await?;
        (nb, "interest_wallet")
    } else {
        let nb = (&user.balance_demo - &amount).round(8);
        db::transaction(async |tx| {
            db::query!(tx, "UPDATE users SET balance_demo = {nb} WHERE id = {user_id}")
                .update()
                .await?;

            Ok::<_, laravel::Error>(())
        })
        .await?;
        (nb, "balance_demo")
    };

    create!(Transaction {
        user_id,
        amount: amount.clone(),
        charge: Decimal::from(0),
        post_balance: new_balance,
        trx_type: "-".to_string(),
        trx: trx_code.clone(),
        wallet_type: wallet_type.to_string(),
        details: Some(format!("{amount} {currency} Withdraw Via {method_label}")),
    })
    .await?;

    let withdrawal = create!(Withdrawal {
        method_id: None,
        user_id,
        amount: amount.clone(),
        currency: currency.to_string(),
        rate: Decimal::from(1),
        charge: Decimal::from(0),
        trx: trx_code,
        final_amount: amount.clone(),
        after_charge: amount,
        withdraw_information: user.rekening.clone(),
        status: 2,
    })
    .await?;

    create!(AdminNotification {
        user_id,
        title: Some(format!("New withdraw request from {}", user.username)),
        click_url: Some("/admin/withdrawals".to_string()),
    })
    .await?;

    Ok(withdrawal)
}

pub async fn initiate_method_withdrawal(
    user_id: u64,
    method_id: u64,
    amount: Decimal,
) -> Result<Withdrawal, FinanceError> {
    let method = WithdrawMethod::query()
        .filter(WithdrawMethod::id.eq(method_id) & WithdrawMethod::status.eq(true))
        .first()
        .await?
        .ok_or(FinanceError::MethodNotFound)?;

    if amount < method.min_limit {
        return Err(FinanceError::BelowMinimum(method.min_limit));
    }
    if method.max_limit > Decimal::from(0) && amount > method.max_limit {
        return Err(FinanceError::AboveMaximum(method.max_limit));
    }

    let user = User::find_or_fail(user_id).await?;
    if amount > user.interest_wallet && amount > user.balance_demo {
        return Err(FinanceError::InsufficientBalance);
    }

    let percent_fee = (&amount * &method.percent_charge / &Decimal::from(100)).round(8);
    let charge = (&method.fixed_charge + &percent_fee).round(8);
    let after_charge = (&amount - &charge).round(8);
    let final_amount = (&after_charge * &method.rate).round(8);

    let withdrawal = create!(Withdrawal {
        method_id: Some(method.id),
        user_id,
        amount,
        currency: method.currency,
        rate: method.rate,
        charge,
        trx: generate_trx(),
        final_amount,
        after_charge,
        withdraw_information: None,
        status: 0,
    })
    .await?;

    Ok(withdrawal)
}

pub async fn submit_method_withdrawal(
    withdrawal_id: u64,
    user_id: u64,
    withdraw_information: Option<String>,
) -> Result<Withdrawal, FinanceError> {
    let mut withdrawal = Withdrawal::find_or_fail(withdrawal_id).await?;
    if withdrawal.user_id != user_id || withdrawal.status != 0 {
        return Err(FinanceError::NotPending);
    }

    let user = User::find_or_fail(user_id).await?;
    let use_interest = user.interest_wallet >= withdrawal.amount;
    if !use_interest && user.balance_demo < withdrawal.amount {
        return Err(FinanceError::InsufficientBalance);
    }

    let method_name = match withdrawal.method_id {
        Some(mid) => WithdrawMethod::find(mid)
            .await?
            .map(|m| m.name)
            .unwrap_or_else(|| "Method".to_string()),
        None => "Method".to_string(),
    };

    let post_balance = if use_interest {
        let nb = (&user.interest_wallet - &withdrawal.amount).round(8);
        db::transaction(async |tx| {
            db::query!(tx, "UPDATE users SET interest_wallet = {nb} WHERE id = {user_id}")
                .update()
                .await?;
            Ok::<_, laravel::Error>(())
        })
        .await?;
        nb
    } else {
        let nb = (&user.balance_demo - &withdrawal.amount).round(8);
        db::transaction(async |tx| {
            db::query!(tx, "UPDATE users SET balance_demo = {nb} WHERE id = {user_id}")
                .update()
                .await?;
            Ok::<_, laravel::Error>(())
        })
        .await?;
        nb
    };

    update!(withdrawal {
        withdraw_information,
        status: 2,
    })
    .await?;

    create!(Transaction {
        user_id,
        amount: withdrawal.amount.clone(),
        charge: withdrawal.charge.clone(),
        post_balance,
        trx_type: "-".to_string(),
        trx: withdrawal.trx.clone(),
        wallet_type: if use_interest {
            "interest_wallet".to_string()
        } else {
            "balance_demo".to_string()
        },
        details: Some(format!(
            "{} {} Withdraw Via {}",
            withdrawal.final_amount, withdrawal.currency, method_name
        )),
    })
    .await?;

    create!(AdminNotification {
        user_id,
        title: Some(format!("New withdraw request from {}", user.username)),
        click_url: Some("/admin/withdrawals".to_string()),
    })
    .await?;

    Ok(withdrawal)
}

pub async fn create_withdrawal_request(
    user_id: u64,
    method_id: u64,
    amount: Decimal,
    withdraw_information: Option<String>,
) -> Result<Withdrawal, FinanceError> {
    let method = WithdrawMethod::query()
        .filter(WithdrawMethod::id.eq(method_id) & WithdrawMethod::status.eq(true))
        .first()
        .await?
        .ok_or(FinanceError::MethodNotFound)?;

    if amount < method.min_limit {
        return Err(FinanceError::BelowMinimum(method.min_limit));
    }
    if method.max_limit > Decimal::from(0) && amount > method.max_limit {
        return Err(FinanceError::AboveMaximum(method.max_limit));
    }

    let user = User::find_or_fail(user_id).await?;
    if amount > user.interest_wallet {
        return Err(FinanceError::InsufficientBalance);
    }

    let percent_fee = (&amount * &method.percent_charge / &Decimal::from(100)).round(8);
    let charge = (&method.fixed_charge + &percent_fee).round(8);
    let after_charge = (&amount - &charge).round(8);
    let final_amount = (&after_charge * &method.rate).round(8);

    let new_balance = (&user.interest_wallet - &amount).round(8);
    let trx_code = generate_trx();

    db::transaction(async |tx| {
        db::query!(
            tx,
            "UPDATE users SET interest_wallet = {new_balance} WHERE id = {user_id}"
        )
        .update()
        .await?;

        Ok::<_, laravel::Error>(())
    })
    .await?;

    create!(Transaction {
        user_id,
        amount: amount.clone(),
        charge: charge.clone(),
        post_balance: new_balance,
        trx_type: "-".to_string(),
        trx: trx_code.clone(),
        wallet_type: "interest_wallet".to_string(),
        details: Some(format!("Withdraw request via {}", method.name)),
    })
    .await?;

    let withdrawal = create!(Withdrawal {
        method_id: Some(method.id),
        user_id,
        amount,
        currency: method.currency,
        rate: method.rate,
        charge,
        trx: trx_code,
        final_amount,
        after_charge,
        withdraw_information,
        status: 2,
    })
    .await?;

    let _ = create!(AdminNotification {
        user_id,
        title: Some(format!("New withdraw request from {}", user.username)),
        click_url: Some("/admin/withdrawals".to_string()),
    })
    .await;

    Ok(withdrawal)
}

pub async fn approve_withdrawal(withdrawal_id: u64, feedback: Option<String>) -> Result<(), FinanceError> {
    let mut withdrawal = Withdrawal::find_or_fail(withdrawal_id).await?;
    if withdrawal.status != 2 {
        return Err(FinanceError::NotPending);
    }

    update!(withdrawal {
        status: 1,
        admin_feedback: feedback,
    })
    .await?;

    Ok(())
}

pub async fn reject_withdrawal(withdrawal_id: u64, feedback: Option<String>) -> Result<(), FinanceError> {
    let mut withdrawal = Withdrawal::find_or_fail(withdrawal_id).await?;
    if withdrawal.status != 2 {
        return Err(FinanceError::NotPending);
    }

    let user = User::find_or_fail(withdrawal.user_id).await?;
    let refund_demo = withdrawal.method_id.is_none();

    let refunded_balance = if refund_demo {
        let nb = (&user.balance_demo + &withdrawal.amount).round(8);
        db::transaction(async |tx| {
            let uid = user.id;
            db::query!(tx, "UPDATE users SET balance_demo = {nb} WHERE id = {uid}")
                .update()
                .await?;
            Ok::<_, laravel::Error>(())
        })
        .await?;
        nb
    } else {
        let nb = (&user.interest_wallet + &withdrawal.amount).round(8);
        db::transaction(async |tx| {
            let uid = user.id;
            db::query!(tx, "UPDATE users SET interest_wallet = {nb} WHERE id = {uid}")
                .update()
                .await?;
            Ok::<_, laravel::Error>(())
        })
        .await?;
        nb
    };

    update!(withdrawal {
        status: 3,
        admin_feedback: feedback,
    })
    .await?;

    create!(Transaction {
        user_id: user.id,
        amount: withdrawal.amount.clone(),
        charge: Decimal::from(0),
        post_balance: refunded_balance,
        trx_type: "+".to_string(),
        trx: generate_trx(),
        wallet_type: "interest_wallet".to_string(),
        details: Some(format!("Refunded rejected withdrawal {}", withdrawal.trx)),
    })
    .await?;

    Ok(())
}

pub async fn transfer_balance(
    sender_id: u64,
    recipient_username: &str,
    amount: Decimal,
    wallet_choice: u8,
) -> Result<(), FinanceError> {
    let wallet_col = match wallet_choice {
        1 => "deposit_wallet",
        2 => "interest_wallet",
        _ => return Err(FinanceError::InvalidWallet),
    };

    let settings = GeneralSetting::query().first().await?;
    if let Some(ref gs) = settings
        && !gs.b_transfer
    {
        return Err(FinanceError::TransferDisabled);
    }

    let sender = User::find_or_fail(sender_id).await?;
    let recipient = User::query()
        .filter(User::username.eq(recipient_username.trim()))
        .first()
        .await?
        .ok_or(FinanceError::RecipientNotFound)?;

    if recipient.id == sender.id {
        return Err(FinanceError::SelfTransfer);
    }

    let f_charge = settings
        .as_ref()
        .map(|s| s.f_charge.clone())
        .unwrap_or_else(|| Decimal::from(0));
    let p_charge = settings
        .as_ref()
        .map(|s| s.p_charge.clone())
        .unwrap_or_else(|| Decimal::from(0));

    let percent_fee = (&amount * &p_charge / &Decimal::from(100)).round(8);
    let charge = (&f_charge + &percent_fee).round(8);
    let total_deduct = (&amount + &charge).round(8);

    let sender_current = if wallet_choice == 1 {
        &sender.deposit_wallet
    } else {
        &sender.interest_wallet
    };

    if &total_deduct > sender_current {
        return Err(FinanceError::InsufficientBalance);
    }

    let sender_new_balance = (sender_current - &total_deduct).round(8);
    let recipient_new_balance = (&recipient.deposit_wallet + &amount).round(8);
    let trx_code = generate_trx();

    db::transaction(async |tx| {
        let sid = sender.id;
        let rid = recipient.id;
        if wallet_choice == 1 {
            db::query!(
                tx,
                "UPDATE users SET deposit_wallet = {sender_new_balance} WHERE id = {sid}"
            )
            .update()
            .await?;
        } else {
            db::query!(
                tx,
                "UPDATE users SET interest_wallet = {sender_new_balance} WHERE id = {sid}"
            )
            .update()
            .await?;
        }

        db::query!(
            tx,
            "UPDATE users SET deposit_wallet = {recipient_new_balance} WHERE id = {rid}"
        )
        .update()
        .await?;

        Ok::<_, laravel::Error>(())
    })
    .await?;

    create!(Transaction {
        user_id: sender.id,
        amount: total_deduct,
        charge,
        post_balance: sender_new_balance,
        trx_type: "-".to_string(),
        trx: trx_code.clone(),
        wallet_type: wallet_col.to_string(),
        details: Some(format!("Balance Transfer to {}", recipient.username)),
    })
    .await?;

    create!(Transaction {
        user_id: recipient.id,
        amount,
        charge: Decimal::from(0),
        post_balance: recipient_new_balance,
        trx_type: "+".to_string(),
        trx: trx_code,
        wallet_type: "deposit_wallet".to_string(),
        details: Some(format!("Balance Received from {}", sender.username)),
    })
    .await?;

    Ok(())
}
