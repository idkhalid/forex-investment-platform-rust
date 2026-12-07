use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::actions::finance::{approve_withdrawal, reject_withdrawal};
use crate::models::{User, Withdrawal};

#[laravel::input]
#[validate(anyone)]
pub struct WithdrawalFeedbackInput {
    #[serde(default)]
    pub feedback: Option<String>,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let withdrawals = Withdrawal::query()
        .with((Withdrawal::user, Withdrawal::method))
        .latest(Withdrawal::id)
        .limit(50)
        .get()
        .await?;

    Ok(inertia::render(
        "admin/Withdrawals",
        props! { withdrawals => withdrawals },
    ))
}

pub async fn approve(
    _admin: Authenticated<User>,
    withdrawal: Withdrawal,
    Valid(form): Valid<WithdrawalFeedbackInput>,
) -> laravel::Result<Redirect> {
    approve_withdrawal(withdrawal.id, form.feedback)
        .await
        .map_err(|e| laravel::Error::msg(e.to_string()))?;

    Ok(redirect!(index).with("status", "Withdrawal approved."))
}

pub async fn reject(
    _admin: Authenticated<User>,
    withdrawal: Withdrawal,
    Valid(form): Valid<WithdrawalFeedbackInput>,
) -> laravel::Result<Redirect> {
    reject_withdrawal(withdrawal.id, form.feedback)
        .await
        .map_err(|e| laravel::Error::msg(e.to_string()))?;

    Ok(redirect!(index).with("status", "Withdrawal rejected and refunded."))
}
