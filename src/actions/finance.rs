use laravel::db;
use laravel::model::{create, update};
use laravel::numeric::Decimal;

use crate::actions::commissions::distribute_commission;
use crate::actions::trx::generate_trx;
use crate::models::{
    Deposit, GatewayCurrency, GeneralSetting, Transaction, User, WithdrawMethod, Withdrawal,
};

#[derive(Debug, thiserror::Error)]
pub enum FinanceError {
    #[error("Selected payment gateway is unavailable.")]
    GatewayNotFound,
    #[error("Selected withdrawal method is unavailable.")]
    MethodNotFound,
    #[error("Amount must be at least {0}.")]
    BelowMinimum(Decimal),
    #[error("Amount must not exceed {0}.")]
    AboveMaximum(Decimal),
    #[error("Insufficient balance in wallet.")]
    InsufficientBalance,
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
        db::query!(
            tx,
            "UPDATE users SET deposit_wallet = {new_balance} WHERE id = {uid}"
        )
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

    Ok(())
}

pub async fn reject_deposit(
    deposit_id: u64,
    feedback: Option<String>,
) -> Result<(), FinanceError> {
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
        method_id: method.id,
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

    Ok(withdrawal)
}

pub async fn approve_withdrawal(
    withdrawal_id: u64,
    feedback: Option<String>,
) -> Result<(), FinanceError> {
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

pub async fn reject_withdrawal(
    withdrawal_id: u64,
    feedback: Option<String>,
) -> Result<(), FinanceError> {
    let mut withdrawal = Withdrawal::find_or_fail(withdrawal_id).await?;
    if withdrawal.status != 2 {
        return Err(FinanceError::NotPending);
    }

    let user = User::find_or_fail(withdrawal.user_id).await?;
    let refunded_balance = (&user.interest_wallet + &withdrawal.amount).round(8);

    db::transaction(async |tx| {
        let uid = user.id;
        db::query!(
            tx,
            "UPDATE users SET interest_wallet = {refunded_balance} WHERE id = {uid}"
        )
        .update()
        .await?;

        Ok::<_, laravel::Error>(())
    })
    .await?;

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
) -> Result<(), FinanceError> {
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

    if total_deduct > sender.deposit_wallet {
        return Err(FinanceError::InsufficientBalance);
    }

    let sender_new_balance = (&sender.deposit_wallet - &total_deduct).round(8);
    let recipient_new_balance = (&recipient.deposit_wallet + &amount).round(8);
    let trx_code = generate_trx();

    db::transaction(async |tx| {
        let sid = sender.id;
        let rid = recipient.id;
        db::query!(
            tx,
            "UPDATE users SET deposit_wallet = {sender_new_balance} WHERE id = {sid}"
        )
        .update()
        .await?;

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
        amount: amount.clone(),
        charge,
        post_balance: sender_new_balance,
        trx_type: "-".to_string(),
        trx: trx_code.clone(),
        wallet_type: "deposit_wallet".to_string(),
        details: Some(format!("Balance transfer to {}", recipient.username)),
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
        details: Some(format!("Balance received from {}", sender.username)),
    })
    .await?;

    Ok(())
}
