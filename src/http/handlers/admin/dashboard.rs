use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{Invest, Plan, Transaksi, User};

pub async fn show(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let total_users = User::query().count().await?;
    let total_plans = Plan::query().count().await?;
    let active_invests = Invest::query().filter(Invest::status.eq(true)).count().await?;
    let total_trades = Transaksi::query().count().await?;

    Ok(inertia::render(
        "admin/Dashboard",
        props! {
            stats => props! {
                totalUsers => total_users,
                totalPlans => total_plans,
                activeInvests => active_invests,
                totalTrades => total_trades,
            },
        },
    ))
}
