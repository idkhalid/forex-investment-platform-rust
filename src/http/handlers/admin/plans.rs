use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{Plan, User};

#[laravel::input]
#[validate(anyone)]
pub struct CreatePlanInput {
    #[validate(required, max_length(191))]
    pub name: String,
    #[validate(required)]
    pub minimum: String,
    #[validate(required)]
    pub maximum: String,
    #[validate(required)]
    pub interest: String,
    #[validate(required)]
    pub times: i32,
    #[validate(required)]
    pub repeat_time: i32,
    #[serde(default)]
    pub capital_back_status: bool,
    #[serde(default)]
    pub lifetime_status: bool,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let plans = Plan::query().order_by(Plan::id.asc()).get().await?;

    Ok(inertia::render("admin/Plans", props! { plans => plans }))
}

pub async fn store(
    _admin: Authenticated<User>,
    Valid(form): Valid<CreatePlanInput>,
) -> laravel::Result<Redirect> {
    let Ok(minimum) = form.minimum.trim().parse::<Decimal>() else {
        invalid!(minimum => "Invalid minimum amount.");
    };
    let Ok(maximum) = form.maximum.trim().parse::<Decimal>() else {
        invalid!(maximum => "Invalid maximum amount.");
    };
    let Ok(interest) = form.interest.trim().parse::<Decimal>() else {
        invalid!(interest => "Invalid interest rate.");
    };

    create!(Plan {
        name: form.name,
        minimum,
        maximum,
        fixed_amount: Decimal::from(0),
        interest,
        interest_status: true,
        times: form.times.max(1),
        status: true,
        featured: false,
        capital_back_status: form.capital_back_status,
        lifetime_status: form.lifetime_status,
        repeat_time: form.repeat_time.max(0),
    })
    .await?;

    Ok(redirect!(index).with("status", "Plan created."))
}

pub async fn toggle_status(
    _admin: Authenticated<User>,
    mut plan: Plan,
) -> laravel::Result<Redirect> {
    let next_status = !plan.status;
    update!(plan {
        status: next_status,
    })
    .await?;

    Ok(redirect!(index).with("status", "Plan status updated."))
}
