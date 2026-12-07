use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{Transaction, User};

pub async fn deposit_wallet(user: Authenticated<User>) -> laravel::Result<Page> {
    render_wallet_transactions(user.id, "deposit_wallet").await
}

pub async fn interest_wallet(user: Authenticated<User>) -> laravel::Result<Page> {
    render_wallet_transactions(user.id, "interest_wallet").await
}

async fn render_wallet_transactions(user_id: u64, wallet_type: &str) -> laravel::Result<Page> {
    let transactions = Transaction::query()
        .filter(Transaction::user_id.eq(user_id) & Transaction::wallet_type.eq(wallet_type))
        .latest(Transaction::id)
        .limit(50)
        .get()
        .await?;

    Ok(inertia::render(
        "user/Transactions",
        props! {
            walletType => wallet_type,
            transactions => transactions,
        },
    ))
}
