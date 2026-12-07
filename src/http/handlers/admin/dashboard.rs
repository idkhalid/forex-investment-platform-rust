use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;

use crate::models::{
    AdminNotification, Deposit, GeneralSetting, Invest, Plan, SupportTicket, Transaksi, User, Withdrawal,
};

pub async fn show(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let gs = GeneralSetting::query().first().await?;
    let cur_sym = gs
        .as_ref()
        .and_then(|s| s.cur_sym.clone())
        .unwrap_or_else(|| "Rp".to_string());

    let all_users = User::query().get().await?;
    let total_users = all_users.len() as u64;
    let verified_users = all_users.iter().filter(|u| u.status).count() as u64;
    let email_unverified = all_users.iter().filter(|u| !u.ev).count() as u64;
    let sms_unverified = all_users.iter().filter(|u| !u.sv).count() as u64;
    let total_deposit_wallet = all_users
        .iter()
        .fold(Decimal::from(0), |acc, u| (&acc + &u.deposit_wallet).round(2));
    let total_interest_wallet = all_users
        .iter()
        .fold(Decimal::from(0), |acc, u| (&acc + &u.interest_wallet).round(2));

    let total_plans = Plan::query().count().await?;
    let invests = Invest::query().get().await?;
    let active_invests = invests.iter().filter(|i| i.status).count() as u64;
    let total_invest_amount = invests
        .iter()
        .fold(Decimal::from(0), |acc, i| (&acc + &i.amount).round(2));

    let deposits = Deposit::query().get().await?;
    let approved_deposits: Vec<&Deposit> = deposits.iter().filter(|d| d.status == 1).collect();
    let total_deposit_amount = approved_deposits
        .iter()
        .fold(Decimal::from(0), |acc, d| (&acc + &d.amount).round(2));
    let total_deposit_charge = approved_deposits
        .iter()
        .fold(Decimal::from(0), |acc, d| (&acc + &d.charge).round(2));
    let pending_deposits = deposits.iter().filter(|d| d.status == 2).count() as u64;

    let withdrawals = Withdrawal::query().get().await?;
    let approved_withdrawals: Vec<&Withdrawal> = withdrawals.iter().filter(|w| w.status == 1).collect();
    let total_withdraw_amount = approved_withdrawals
        .iter()
        .fold(Decimal::from(0), |acc, w| (&acc + &w.amount).round(2));
    let total_withdraw_charge = approved_withdrawals
        .iter()
        .fold(Decimal::from(0), |acc, w| (&acc + &w.charge).round(2));
    let pending_withdrawals = withdrawals.iter().filter(|w| w.status == 2).count() as u64;

    let total_trades = Transaksi::query().count().await?;
    let open_tickets = SupportTicket::query()
        .filter(SupportTicket::status.ne(3_i8))
        .count()
        .await?;
    let unread_notifications = AdminNotification::query()
        .filter(AdminNotification::read_status.eq(false))
        .count()
        .await?;

    Ok(inertia::render(
        "admin/Dashboard",
        props! {
            curSym => cur_sym,
            stats => props! {
                totalUsers => total_users,
                verifiedUsers => verified_users,
                emailUnverified => email_unverified,
                smsUnverified => sms_unverified,
                totalPlans => total_plans,
                activeInvests => active_invests,
                totalInvestAmount => total_invest_amount.to_string(),
                totalDepositWallet => total_deposit_wallet.to_string(),
                totalInterestWallet => total_interest_wallet.to_string(),
                totalDepositAmount => total_deposit_amount.to_string(),
                totalDepositCount => approved_deposits.len() as u64,
                totalDepositCharge => total_deposit_charge.to_string(),
                pendingDeposits => pending_deposits,
                totalWithdrawAmount => total_withdraw_amount.to_string(),
                totalWithdrawCount => approved_withdrawals.len() as u64,
                totalWithdrawCharge => total_withdraw_charge.to_string(),
                pendingWithdrawals => pending_withdrawals,
                totalTrades => total_trades,
                openTickets => open_tickets,
                unreadNotifications => unread_notifications,
            },
        },
    ))
}
