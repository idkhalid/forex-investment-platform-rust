use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{Transaction, User};

pub async fn deposit_wallet(user: Authenticated<User>) -> laravel::Result<Page> {
    let transactions = Transaction::query()
        .filter(Transaction::user_id.eq(user.id))
        .latest(Transaction::id)
        .limit(50)
        .get()
        .await?;

    Ok(inertia::render(
        "user/Transactions",
        props! {
            walletType => "deposit_wallet",
            pageTitle => "Transaction History",
            transactions => transactions,
        },
    ))
}

pub async fn interest_wallet(user: Authenticated<User>) -> laravel::Result<Page> {
    let transactions = Transaction::query()
        .filter(Transaction::user_id.eq(user.id) & Transaction::wallet_type.eq("interest_wallet"))
        .latest(Transaction::id)
        .limit(50)
        .get()
        .await?;

    Ok(inertia::render(
        "user/Transactions",
        props! {
            walletType => "interest_wallet",
            pageTitle => "Deposit Wallet Transactions",
            transactions => transactions,
        },
    ))
}
