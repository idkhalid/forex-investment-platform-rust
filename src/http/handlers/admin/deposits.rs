use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::actions::finance::{approve_deposit, reject_deposit};
use crate::models::{Deposit, User};

#[laravel::input]
#[validate(anyone)]
pub struct RejectFeedbackInput {
    #[serde(default)]
    pub feedback: Option<String>,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let deposits = Deposit::query()
        .with(Deposit::user)
        .latest(Deposit::id)
        .limit(50)
        .get()
        .await?;

    Ok(inertia::render(
        "admin/Deposits",
        props! { deposits => deposits },
    ))
}

pub async fn approve(_admin: Authenticated<User>, deposit: Deposit) -> laravel::Result<Redirect> {
    approve_deposit(deposit.id)
        .await
        .map_err(|e| laravel::Error::msg(e.to_string()))?;

    Ok(redirect!(index).with("status", "Deposit approved."))
}

pub async fn reject(
    _admin: Authenticated<User>,
    deposit: Deposit,
    Valid(form): Valid<RejectFeedbackInput>,
) -> laravel::Result<Redirect> {
    reject_deposit(deposit.id, form.feedback)
        .await
        .map_err(|e| laravel::Error::msg(e.to_string()))?;

    Ok(redirect!(index).with("status", "Deposit rejected."))
}
