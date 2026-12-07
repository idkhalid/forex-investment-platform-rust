use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::actions::finance::{FinanceError, create_deposit_request};
use crate::models::{Deposit, GatewayCurrency, User};

#[laravel::input]
#[validate(anyone)]
pub struct DepositInput {
    #[validate(required)]
    pub gateway_currency_id: u64,
    #[validate(required)]
    pub amount: String,
    #[serde(default)]
    pub detail: Option<String>,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let gateways = GatewayCurrency::query()
        .order_by(GatewayCurrency::id.asc())
        .get()
        .await?;

    Ok(inertia::render(
        "user/Deposit",
        props! { gateways => gateways },
    ))
}

pub async fn store(
    user: Authenticated<User>,
    Valid(form): Valid<DepositInput>,
) -> laravel::Result<Redirect> {
    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Deposit amount must be greater than zero.");
    }

    match create_deposit_request(user.id, form.gateway_currency_id, amount, form.detail).await {
        Ok(_) => Ok(redirect!(history).with("status", "Deposit request submitted for review.")),
        Err(FinanceError::Framework(err)) => Err(err),
        Err(err) => {
            invalid!(amount => err.to_string());
        }
    }
}

pub async fn history(user: Authenticated<User>) -> laravel::Result<Page> {
    let deposits = Deposit::query()
        .filter(Deposit::user_id.eq(user.id))
        .latest(Deposit::id)
        .limit(50)
        .get()
        .await?;

    Ok(inertia::render(
        "user/DepositHistory",
        props! { deposits => deposits },
    ))
}
