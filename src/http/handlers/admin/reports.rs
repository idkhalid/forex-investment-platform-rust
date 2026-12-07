use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{CommissionLog, Invest, Transaction, User};

pub async fn transactions(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let items = Transaction::query()
        .with(Transaction::user)
        .latest(Transaction::id)
        .limit(100)
        .get()
        .await?;

    Ok(inertia::render(
        "admin/Reports",
        props! {
            reportType => "transactions",
            transactions => items,
            invests => Vec::<Invest>::new(),
            commissions => Vec::<CommissionLog>::new(),
        },
    ))
}

pub async fn invests(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let items = Invest::query()
        .with((Invest::user, Invest::plan))
        .latest(Invest::id)
        .limit(100)
        .get()
        .await?;

    Ok(inertia::render(
        "admin/Reports",
        props! {
            reportType => "invests",
            transactions => Vec::<Transaction>::new(),
            invests => items,
            commissions => Vec::<CommissionLog>::new(),
        },
    ))
}

pub async fn commissions(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let items = CommissionLog::query()
        .latest(CommissionLog::id)
        .limit(100)
        .get()
        .await?;

    Ok(inertia::render(
        "admin/Reports",
        props! {
            reportType => "commissions",
            transactions => Vec::<Transaction>::new(),
            invests => Vec::<Invest>::new(),
            commissions => items,
        },
    ))
}
