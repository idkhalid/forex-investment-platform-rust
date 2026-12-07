use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;

use crate::models::{
    CommissionLog, Deposit, GeneralSetting, Invest, Plan, User, Withdrawal,
};

#[laravel::auth::page(home)]
pub async fn show(user: Authenticated<User>) -> laravel::Result<Page> {
    let settings = GeneralSetting::query().first().await?;
    let cur_sym = settings
        .and_then(|s| s.cur_sym)
        .unwrap_or_else(|| "Rp".to_string());

    let latest_active = Invest::query()
        .filter(Invest::user_id.eq(user.id) & Invest::status.eq(true))
        .latest(Invest::id)
        .first()
        .await?;

    let active_package = match latest_active {
        Some(inv) => Plan::find(inv.plan_id)
            .await?
            .map(|p| p.name)
            .unwrap_or_else(|| "Active Plan".to_string()),
        None => "No Package".to_string(),
    };

    let commissions = CommissionLog::query()
        .filter(CommissionLog::to_id.eq(user.id))
        .get()
        .await?;
    let referral_earnings = commissions
        .into_iter()
        .fold(Decimal::from(0), |acc, c| (&acc + &c.commission_amount).round(8));

    let invests = Invest::query()
        .filter(Invest::user_id.eq(user.id))
        .get()
        .await?;
    let total_invest = invests
        .into_iter()
        .fold(Decimal::from(0), |acc, i| (&acc + &i.amount).round(8));

    let deposits = Deposit::query()
        .filter(Deposit::user_id.eq(user.id) & Deposit::status.eq(1_i8))
        .get()
        .await?;
    let total_deposit = deposits
        .into_iter()
        .fold(Decimal::from(0), |acc, d| (&acc + &d.amount).round(8));

    let withdrawals = Withdrawal::query()
        .filter(Withdrawal::user_id.eq(user.id) & Withdrawal::status.eq(1_i8))
        .get()
        .await?;
    let total_withdraw = withdrawals
        .into_iter()
        .fold(Decimal::from(0), |acc, w| (&acc + &w.amount).round(8));

    Ok(inertia::render(
        "user/Dashboard",
        props! {
            curSym => cur_sym,
            activePackage => active_package,
            referralEarnings => referral_earnings.to_string(),
            totalInvest => total_invest.to_string(),
            totalDeposit => total_deposit.to_string(),
            totalWithdraw => total_withdraw.to_string(),
        },
    ))
}
