use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{GeneralSetting, Referral, User};

#[laravel::input]
#[validate(anyone)]
pub struct StoreReferralsInput {
    #[validate(required)]
    pub commission_type: String,
    #[serde(default)]
    pub percents: Vec<String>,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let referrals = Referral::query()
        .order_by(Referral::commission_type.asc())
        .order_by(Referral::level.asc())
        .get()
        .await?;

    let gs = GeneralSetting::query().first().await?;

    Ok(inertia::render(
        "admin/Referrals",
        props! {
            referrals => referrals,
            depositCommission => gs.as_ref().is_none_or(|s| s.deposit_commission),
            investCommission => gs.as_ref().is_none_or(|s| s.invest_commission),
            investReturnCommission => gs.as_ref().is_none_or(|s| s.invest_return_commission),
        },
    ))
}

pub async fn store(_admin: Authenticated<User>, Valid(form): Valid<StoreReferralsInput>) -> laravel::Result<Redirect> {
    if !matches!(form.commission_type.as_str(), "deposit" | "invest" | "interest") {
        invalid!(commission_type => "Invalid commission type.");
    }

    let mut parsed_levels = Vec::new();
    for (idx, raw_pct) in form.percents.iter().enumerate() {
        let trimmed = raw_pct.trim();
        if trimmed.is_empty() {
            continue;
        }
        let Ok(pct) = trimmed.parse::<Decimal>() else {
            invalid!(percents => "Invalid percentage value.");
        };
        if pct <= Decimal::from(0) {
            invalid!(percents => "Percentage must be greater than zero.");
        }
        parsed_levels.push(((idx + 1) as i32, pct));
    }

    if parsed_levels.is_empty() {
        invalid!(percents => "Please enter at least one level percentage.");
    }

    let existing = Referral::query()
        .filter(Referral::commission_type.eq(&form.commission_type))
        .get()
        .await?;
    for row in existing {
        row.delete().await?;
    }

    for (level, percent) in parsed_levels {
        create!(Referral {
            commission_type: form.commission_type.clone(),
            level,
            percent,
            status: true,
        })
        .await?;
    }

    Ok(redirect!(index).with("status", "Referral commission levels updated."))
}

pub async fn toggle_type(
    _admin: Authenticated<User>,
    Params(commission_type): Params<String>,
) -> laravel::Result<Redirect> {
    if let Some(mut gs) = GeneralSetting::query().first().await? {
        match commission_type.as_str() {
            "deposit" | "deposit_commission" => {
                let next = !gs.deposit_commission;
                update!(gs {
                    deposit_commission: next
                })
                .await?;
            }
            "invest" | "invest_commission" => {
                let next = !gs.invest_commission;
                update!(gs {
                    invest_commission: next
                })
                .await?;
            }
            "interest" | "invest_return_commission" => {
                let next = !gs.invest_return_commission;
                update!(gs {
                    invest_return_commission: next
                })
                .await?;
            }
            _ => {}
        }
    }

    Ok(redirect!(index).with("status", "Commission setting updated."))
}
