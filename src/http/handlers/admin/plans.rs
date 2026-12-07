use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{Plan, TimeSetting, User};

#[laravel::input]
#[validate(anyone)]
pub struct PlanFormInput {
    #[validate(required, max_length(191))]
    pub name: String,
    #[serde(default)]
    pub minimum: Option<String>,
    #[serde(default)]
    pub maximum: Option<String>,
    #[serde(default)]
    pub fixed_amount: Option<String>,
    #[validate(required)]
    pub interest: String,
    #[serde(default)]
    pub interest_status: Option<bool>,
    #[validate(required)]
    pub times: i32,
    #[serde(default)]
    pub repeat_time: i32,
    #[serde(default)]
    pub capital_back_status: bool,
    #[serde(default)]
    pub lifetime_status: bool,
    #[serde(default)]
    pub featured: bool,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let plans = Plan::query().order_by(Plan::id.asc()).get().await?;
    let times = TimeSetting::query().order_by(TimeSetting::time.asc()).get().await?;

    Ok(inertia::render(
        "admin/Plans",
        props! {
            plans => plans,
            times => times,
        },
    ))
}

pub async fn store(_admin: Authenticated<User>, Valid(form): Valid<PlanFormInput>) -> laravel::Result<Redirect> {
    let (minimum, maximum, fixed_amount, interest) = parse_plan_amounts(&form)?;

    create!(Plan {
        name: form.name,
        minimum,
        maximum,
        fixed_amount,
        interest,
        interest_status: form.interest_status.unwrap_or(true),
        times: form.times.max(1),
        status: true,
        featured: form.featured,
        capital_back_status: if form.lifetime_status {
            false
        } else {
            form.capital_back_status
        },
        lifetime_status: form.lifetime_status,
        repeat_time: if form.lifetime_status {
            0
        } else {
            form.repeat_time.max(1)
        },
    })
    .await?;

    Ok(redirect!(index).with("status", "Plan created."))
}

pub async fn update_plan(
    _admin: Authenticated<User>,
    mut plan: Plan,
    Valid(form): Valid<PlanFormInput>,
) -> laravel::Result<Redirect> {
    let (minimum, maximum, fixed_amount, interest) = parse_plan_amounts(&form)?;

    update!(plan {
        name: form.name,
        minimum,
        maximum,
        fixed_amount,
        interest,
        interest_status: form.interest_status.unwrap_or(plan.interest_status),
        times: form.times.max(1),
        featured: form.featured,
        capital_back_status: if form.lifetime_status {
            false
        } else {
            form.capital_back_status
        },
        lifetime_status: form.lifetime_status,
        repeat_time: if form.lifetime_status {
            0
        } else {
            form.repeat_time.max(1)
        },
    })
    .await?;

    Ok(redirect!(index).with("status", "Plan updated."))
}

pub async fn toggle_status(_admin: Authenticated<User>, mut plan: Plan) -> laravel::Result<Redirect> {
    let next_status = !plan.status;
    update!(plan { status: next_status }).await?;

    Ok(redirect!(index).with("status", "Plan status updated."))
}

fn parse_plan_amounts(form: &PlanFormInput) -> laravel::Result<(Decimal, Decimal, Decimal, Decimal)> {
    let Ok(interest) = form.interest.trim().parse::<Decimal>() else {
        invalid!(interest => "Invalid interest rate.");
    };
    let fixed_amount = form
        .fixed_amount
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .and_then(|s| s.parse::<Decimal>().ok())
        .unwrap_or_else(|| Decimal::from(0));

    if fixed_amount > Decimal::from(0) {
        return Ok((fixed_amount.clone(), fixed_amount.clone(), fixed_amount, interest));
    }

    let Some(min_str) = form.minimum.as_deref() else {
        invalid!(minimum => "Minimum amount is required.");
    };
    let Some(max_str) = form.maximum.as_deref() else {
        invalid!(maximum => "Maximum amount is required.");
    };
    let Ok(minimum) = min_str.trim().parse::<Decimal>() else {
        invalid!(minimum => "Invalid minimum amount.");
    };
    let Ok(maximum) = max_str.trim().parse::<Decimal>() else {
        invalid!(maximum => "Invalid maximum amount.");
    };

    Ok((minimum, maximum, Decimal::from(0), interest))
}
