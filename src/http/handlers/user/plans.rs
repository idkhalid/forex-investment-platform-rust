use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::actions::invest::{PurchaseError, purchase_plan};
use crate::http::handlers::user::{deposits, invests};
use crate::models::{GeneralSetting, Plan, TimeSetting, User};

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

#[derive(Serialize)]
struct UserPlanView {
    id: u64,
    name: String,
    minimum: Decimal,
    maximum: Decimal,
    fixed_amount: Decimal,
    interest: Decimal,
    interest_status: bool,
    times: i32,
    time_name: String,
    capital_back_status: bool,
    lifetime_status: bool,
    repeat_time: i32,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let time_rows = TimeSetting::query().get().await?;
    let time_map: HashMap<i32, String> = time_rows.into_iter().map(|t| (t.time, t.name)).collect();

    let plans = Plan::query()
        .filter(Plan::status.eq(true))
        .order_by(Plan::id.asc())
        .get()
        .await?;

    let views: Vec<UserPlanView> = plans
        .into_iter()
        .map(|p| {
            let time_name = time_map
                .get(&p.times)
                .cloned()
                .unwrap_or_else(|| format!("{} Hours", p.times));
            UserPlanView {
                id: p.id,
                name: p.name,
                minimum: p.minimum,
                maximum: p.maximum,
                fixed_amount: p.fixed_amount,
                interest: p.interest,
                interest_status: p.interest_status,
                times: p.times,
                time_name,
                capital_back_status: p.capital_back_status,
                lifetime_status: p.lifetime_status,
                repeat_time: p.repeat_time,
            }
        })
        .collect();

    let gs = GeneralSetting::query().first().await?;
    let cur_sym = gs
        .as_ref()
        .and_then(|s| s.cur_sym.clone())
        .unwrap_or_else(|| "Rp".to_string());
    let cur_text = gs
        .as_ref()
        .and_then(|s| s.cur_text.clone())
        .unwrap_or_else(|| "IDR".to_string());

    Ok(inertia::render(
        "user/Plans",
        props! {
            plans => views,
            curSym => cur_sym,
            curText => cur_text,
        },
    ))
}

pub async fn store(
    user: Authenticated<User>,
    session: Session,
    Valid(form): Valid<BuyPlanInput>,
) -> laravel::Result<Redirect> {
    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Investment amount must be greater than zero.");
    }

    if form.wallet_type == "checkout" {
        let Some(plan) = Plan::query()
            .filter(Plan::id.eq(form.plan_id) & Plan::status.eq(true))
            .first()
            .await?
        else {
            invalid!(plan_id => "Invalid Plan!");
        };

        if plan.fixed_amount == Decimal::from(0) {
            if amount < plan.minimum {
                invalid!(amount => format!("Minimum Invest {}", plan.minimum));
            }
            if amount > plan.maximum {
                invalid!(amount => format!("Maximum Invest {}", plan.maximum));
            }
        } else if amount != plan.fixed_amount {
            invalid!(amount => format!("Please Invest must {}", plan.fixed_amount));
        }

        session.put("checkout_amount", amount.to_string());
        session.put("checkout_plan_id", plan.id);
        return Ok(redirect!(deposits::index));
    }

    match purchase_plan(user.id, form.plan_id, amount, &form.wallet_type).await {
        Ok(_) => Ok(redirect!(invests::index).with("status", "Invested Successfully")),
        Err(PurchaseError::Framework(err)) => Err(err),
        Err(err) => {
            invalid!(amount => err.to_string());
        }
    }
}
