use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::actions::invest::{PurchaseError, purchase_plan};
use crate::http::handlers::user::invests;
use crate::models::{Plan, User};

#[laravel::input]
#[validate(anyone)]
pub struct BuyPlanInput {
    #[validate(required)]
    pub plan_id: u64,
    #[validate(required)]
    pub amount: String,
    #[validate(required)]
    pub wallet_type: String,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let plans = Plan::query()
        .filter(Plan::status.eq(true))
        .order_by(Plan::id.asc())
        .get()
        .await?;

    Ok(inertia::render("user/Plans", props! { plans => plans }))
}

pub async fn store(
    user: Authenticated<User>,
    Valid(form): Valid<BuyPlanInput>,
) -> laravel::Result<Redirect> {
    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Investment amount must be greater than zero.");
    }

    match purchase_plan(user.id, form.plan_id, amount, &form.wallet_type).await {
        Ok(_) => Ok(redirect!(invests::index).with("status", "Invested successfully.")),
        Err(PurchaseError::Framework(err)) => Err(err),
        Err(err) => {
            invalid!(amount => err.to_string());
        }
    }
}
