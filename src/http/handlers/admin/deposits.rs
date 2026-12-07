use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::actions::finance::{approve_deposit, reject_deposit};
use crate::models::{Deposit, Gateway, User};

#[laravel::input]
#[validate(anyone)]
pub struct RejectFeedbackInput {
    #[serde(default)]
    pub feedback: Option<String>,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let gateways = Gateway::query().get().await?;
    let gateway_names: HashMap<i32, String> = gateways.into_iter().map(|g| (g.code, g.name)).collect();

    let deposits = Deposit::query()
        .filter(Deposit::status.ne(0_i8))
        .with(Deposit::user)
        .latest(Deposit::id)
        .limit(100)
        .get()
        .await?;

    Ok(inertia::render(
        "admin/Deposits",
        props! {
            deposits => deposits,
            gatewayNames => gateway_names,
        },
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
