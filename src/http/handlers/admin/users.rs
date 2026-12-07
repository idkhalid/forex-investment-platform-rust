use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::actions::trx::generate_trx;
use crate::models::{
    CommissionLog, Deposit, Invest, Transaction, Transaksi, User, UserLogin, UserRekening, Withdrawal,
};

#[laravel::query]
pub struct UserListQuery {
    #[default]
    pub scope: Option<String>,
    #[default]
    pub search: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct AdjustBalanceInput {
    #[validate(required)]
    pub wallet_type: String,
    #[validate(required)]
    pub action_type: String,
    #[validate(required)]
    pub amount: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct AdminUpdateUserInput {
    #[validate(required, max_length(60))]
    pub username: String,
    #[validate(required, max_length(60))]
    pub firstname: String,
    #[serde(default)]
    #[validate(max_length(60))]
    pub lastname: Option<String>,
    #[validate(required, email, max_length(160))]
    pub email: String,
    #[serde(default)]
    #[validate(max_length(50))]
    pub mobile: Option<String>,
    #[serde(default)]
    pub address: Option<String>,
    #[serde(default)]
    pub city: Option<String>,
    #[serde(default)]
    pub state: Option<String>,
    #[serde(default)]
    pub zip: Option<String>,
    #[serde(default)]
    pub country: Option<String>,
    #[serde(default)]
    pub rekening_type: Option<String>,
    #[serde(default)]
    pub rekening_number: Option<String>,
    #[serde(default)]
    pub rekening_name: Option<String>,
    #[serde(default)]
    pub balance_demo: Option<String>,
    #[serde(default)]
    pub freelive: i32,
    #[serde(default)]
    pub status: bool,
    #[serde(default)]
    pub ev: bool,
    #[serde(default)]
    pub sv: bool,
    #[serde(default)]
    pub ts: bool,
    #[serde(default)]
    pub tv: bool,
}

#[derive(Serialize)]
struct BuySellView {
    id: u64,
    user_id: u64,
    username: String,
    coin: String,
    amount: Decimal,
    ratestake: Decimal,
    endrate: Option<Decimal>,
    market: i8,
    gotime: String,
    status: i8,
    winlose: i8,
    created_at: laravel::time::Timestamp,
}

#[derive(Serialize)]
struct LoginLogView {
    id: u64,
    user_id: u64,
    username: String,
    user_ip: Option<String>,
    browser: Option<String>,
    os: Option<String>,
    country: Option<String>,
    city: Option<String>,
    created_at: laravel::time::Timestamp,
}

pub async fn index(_admin: Authenticated<User>, Query(filters): Query<UserListQuery>) -> laravel::Result<Page> {
    let mut query = User::query();

    match filters.scope.as_deref() {
        Some("active") => {
            query = query.filter(User::status.eq(true));
        }
        Some("banned") => {
            query = query.filter(User::status.eq(false));
        }
        Some("email_unverified") => {
            query = query.filter(User::ev.eq(false));
        }
        Some("sms_unverified") => {
            query = query.filter(User::sv.eq(false));
        }
        _ => {}
    }

    let mut users = query.latest(User::id).limit(200).get().await?;

    if let Some(ref q) = filters
        .search
        .map(|s| s.trim().to_lowercase())
        .filter(|s| !s.is_empty())
    {
        users.retain(|u| {
            u.username.to_lowercase().contains(q)
                || u.email.to_lowercase().contains(q)
                || u.full_name().to_lowercase().contains(q)
        });
    }

    Ok(inertia::render(
        "admin/Users",
        props! {
            users => users,
            scope => filters.scope,
        },
    ))
}

pub async fn show(_admin: Authenticated<User>, user: User) -> laravel::Result<Page> {
    let deposits = Deposit::query()
        .filter(Deposit::user_id.eq(user.id) & Deposit::status.eq(1_i8))
        .get()
        .await?;
    let total_deposit = deposits
        .into_iter()
        .fold(Decimal::from(0), |acc, d| (&acc + &d.amount).round(2));

    let withdrawals = Withdrawal::query()
        .filter(Withdrawal::user_id.eq(user.id) & Withdrawal::status.eq(1_i8))
        .get()
        .await?;
    let total_withdraw = withdrawals
        .into_iter()
        .fold(Decimal::from(0), |acc, w| (&acc + &w.amount).round(2));

    let total_transactions = Transaction::query()
        .filter(Transaction::user_id.eq(user.id))
        .count()
        .await?;
    let total_invests = Invest::query().filter(Invest::user_id.eq(user.id)).count().await?;
    let total_referrals = User::query().filter(User::ref_by.eq(user.id)).count().await?;
    let commissions = CommissionLog::query()
        .filter(CommissionLog::to_id.eq(user.id))
        .get()
        .await?;
    let total_commission = commissions
        .into_iter()
        .fold(Decimal::from(0), |acc, c| (&acc + &c.commission_amount).round(2));

    let rekening = user.parsed_rekening();
    let parsed_address: serde_json::Value = user
        .address
        .as_deref()
        .and_then(|a| serde_json::from_str(a).ok())
        .unwrap_or_else(|| serde_json::json!({}));

    Ok(inertia::render(
        "admin/UserDetail",
        props! {
            targetUser => user,
            rekening => rekening,
            parsedAddress => parsed_address,
            stats => props! {
                totalDeposit => total_deposit.to_string(),
                totalWithdraw => total_withdraw.to_string(),
                totalTransactions => total_transactions,
                totalInvests => total_invests,
                totalReferrals => total_referrals,
                totalCommission => total_commission.to_string(),
            },
        },
    ))
}

pub async fn update_user(
    _admin: Authenticated<User>,
    mut user: User,
    Valid(form): Valid<AdminUpdateUserInput>,
) -> laravel::Result<Redirect> {
    let address_json = serde_json::json!({
        "address": form.address.unwrap_or_default(),
        "city": form.city.unwrap_or_default(),
        "state": form.state.unwrap_or_default(),
        "zip": form.zip.unwrap_or_default(),
        "country": form.country.unwrap_or_else(|| "Indonesia".to_string()),
    })
    .to_string();

    let next_rekening =
        if form.rekening_type.is_some() || form.rekening_number.is_some() || form.rekening_name.is_some() {
            let existing = user.parsed_rekening().unwrap_or_default();
            let rek = UserRekening {
                rekening_type: form.rekening_type.unwrap_or(existing.rekening_type).trim().to_string(),
                number: form.rekening_number.unwrap_or(existing.number).trim().to_string(),
                name: form.rekening_name.unwrap_or(existing.name).trim().to_string(),
            };
            Some(serde_json::to_string(&rek)?)
        } else {
            user.rekening.clone()
        };

    let next_demo = match form.balance_demo {
        Some(ref s) if !s.trim().is_empty() => s
            .trim()
            .parse::<Decimal>()
            .unwrap_or_else(|_| user.balance_demo.clone()),
        _ => user.balance_demo.clone(),
    };

    update!(user {
        username: form.username,
        firstname: Some(form.firstname),
        lastname: form.lastname.filter(|s| !s.trim().is_empty()),
        email: form.email,
        mobile: form.mobile.filter(|s| !s.trim().is_empty()),
        address: Some(address_json),
        rekening: next_rekening,
        balance_demo: next_demo,
        freelive: form.freelive,
        status: form.status,
        ev: form.ev,
        sv: form.sv,
        ts: form.ts,
        tv: form.tv,
    })
    .await?;

    Ok(redirect!(show, user.id).with("status", "User detail has been updated"))
}

pub async fn toggle_status(_admin: Authenticated<User>, mut target: User) -> laravel::Result<Redirect> {
    let next_status = !target.status;
    update!(target { status: next_status }).await?;

    Ok(redirect!(index).with("status", "User status updated."))
}

pub async fn adjust_balance(
    _admin: Authenticated<User>,
    target: User,
    request_input: laravel::validation::ValidRequest<AdjustBalanceInput>,
) -> laravel::Result<Redirect> {
    let (form, request) = request_input.into_parts();
    let from_detail = request
        .headers()
        .get("referer")
        .and_then(|v| v.to_str().ok())
        .is_some_and(|r| r.contains("/admin/user/detail/"));

    if !matches!(
        form.wallet_type.as_str(),
        "deposit_wallet" | "interest_wallet" | "balance_demo"
    ) {
        invalid!(wallet_type => "Invalid wallet type.");
    }

    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };
    if amount <= Decimal::from(0) {
        invalid!(amount => "Amount must be greater than zero.");
    }

    let current = match form.wallet_type.as_str() {
        "deposit_wallet" => &target.deposit_wallet,
        "interest_wallet" => &target.interest_wallet,
        _ => &target.balance_demo,
    };

    let (new_balance, trx_type, verb) = if form.action_type == "add" {
        ((current + &amount).round(8), "+", "Added Balance Via Admin")
    } else {
        if &amount > current {
            invalid!(amount => "Insufficient balance to subtract.");
        }
        ((current - &amount).round(8), "-", "Subtract Balance Via Admin")
    };

    let uid = target.id;
    db::transaction(async |tx| {
        match form.wallet_type.as_str() {
            "deposit_wallet" => {
                db::query!(tx, "UPDATE users SET deposit_wallet = {new_balance} WHERE id = {uid}")
                    .update()
                    .await?;
            }
            "interest_wallet" => {
                db::query!(tx, "UPDATE users SET interest_wallet = {new_balance} WHERE id = {uid}")
                    .update()
                    .await?;
            }
            _ => {
                db::query!(tx, "UPDATE users SET balance_demo = {new_balance} WHERE id = {uid}")
                    .update()
                    .await?;
            }
        }
        Ok::<_, laravel::Error>(())
    })
    .await?;

    create!(Transaction {
        user_id: target.id,
        amount: amount.clone(),
        charge: Decimal::from(0),
        post_balance: new_balance,
        trx_type: trx_type.to_string(),
        trx: generate_trx(),
        wallet_type: form.wallet_type,
        details: Some(verb.to_string()),
    })
    .await?;

    if from_detail {
        Ok(redirect!(show, target.id).with("status", "User balance updated."))
    } else {
        Ok(redirect!(index).with("status", "User balance updated."))
    }
}

pub async fn buysell(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let users = User::query().get().await?;
    let user_map: HashMap<u64, String> = users.into_iter().map(|u| (u.id, u.username)).collect();

    let trades = Transaksi::query().latest(Transaksi::id).limit(100).get().await?;

    let views: Vec<BuySellView> = trades
        .into_iter()
        .map(|t| BuySellView {
            id: t.id,
            user_id: t.user_id,
            username: user_map.get(&t.user_id).cloned().unwrap_or_else(|| "-".to_string()),
            coin: t.coin,
            amount: t.amount,
            ratestake: t.ratestake,
            endrate: t.endrate,
            market: t.market,
            gotime: t.gotime,
            status: t.status,
            winlose: t.winlose,
            created_at: t.created_at,
        })
        .collect();

    Ok(inertia::render("admin/BuySell", props! { trades => views }))
}

pub async fn login_history(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let users = User::query().get().await?;
    let user_map: HashMap<u64, String> = users.into_iter().map(|u| (u.id, u.username)).collect();

    let logs = UserLogin::query().latest(UserLogin::id).limit(100).get().await?;

    let views: Vec<LoginLogView> = logs
        .into_iter()
        .map(|l| LoginLogView {
            id: l.id,
            user_id: l.user_id,
            username: user_map.get(&l.user_id).cloned().unwrap_or_else(|| "-".to_string()),
            user_ip: l.user_ip,
            browser: l.browser,
            os: l.os,
            country: l.country,
            city: l.city,
            created_at: l.created_at,
        })
        .collect();

    Ok(inertia::render("admin/LoginHistory", props! { logs => views }))
}
