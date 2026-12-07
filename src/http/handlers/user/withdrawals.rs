use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::actions::finance::{FinanceError, create_withdrawal_request};
use crate::models::{User, WithdrawMethod, Withdrawal};

#[laravel::input]
#[validate(anyone)]
pub struct WithdrawInput {
    #[validate(required)]
    pub method_id: u64,
    #[validate(required)]
    pub amount: String,
    #[serde(default)]
    pub withdraw_information: Option<String>,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let methods = WithdrawMethod::query()
        .filter(WithdrawMethod::status.eq(true))
        .order_by(WithdrawMethod::id.asc())
        .get()
        .await?;

    Ok(inertia::render(
        "user/Withdraw",
        props! { methods => methods },
    ))
}

pub async fn store(
    user: Authenticated<User>,
    Valid(form): Valid<WithdrawInput>,
) -> laravel::Result<Redirect> {
    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Withdrawal amount must be greater than zero.");
    }

    match create_withdrawal_request(user.id, form.method_id, amount, form.withdraw_information)
        .await
    {
        Ok(_) => Ok(redirect!(history).with("status", "Withdrawal request submitted.")),
        Err(FinanceError::Framework(err)) => Err(err),
        Err(err) => {
            invalid!(amount => err.to_string());
        }
    }
}

pub async fn history(user: Authenticated<User>) -> laravel::Result<Page> {
    let withdrawals = Withdrawal::query()
        .filter(Withdrawal::user_id.eq(user.id))
        .latest(Withdrawal::id)
        .limit(50)
        .get()
        .await?;

    Ok(inertia::render(
        "user/WithdrawHistory",
        props! { withdrawals => withdrawals },
    ))
}
