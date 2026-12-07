use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{Invest, Transaction, User};

#[laravel::auth::page(home)]
pub async fn show(user: Authenticated<User>) -> laravel::Result<Page> {
    let active_invests = Invest::query()
        .filter(Invest::user_id.eq(user.id) & Invest::status.eq(true))
        .count()
        .await?;
    let recent_transactions = Transaction::query()
        .filter(Transaction::user_id.eq(user.id))
        .latest(Transaction::id)
        .limit(5)
        .get()
        .await?;

    Ok(inertia::render(
        "user/Dashboard",
        props! {
            activeInvests => active_invests,
            recentTransactions => recent_transactions,
        },
    ))
}
