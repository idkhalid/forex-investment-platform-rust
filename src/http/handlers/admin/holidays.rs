use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::validation::invalid;

use crate::models::{GeneralSetting, Holiday, User};

#[laravel::input]
#[validate(anyone)]
pub struct HolidayInput {
    #[validate(required)]
    pub date: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct OffDayInput {
    #[serde(default)]
    pub days: Vec<String>,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let holidays = Holiday::query().order_by(Holiday::date.asc()).get().await?;
    let off_day_raw = GeneralSetting::query()
        .first()
        .await?
        .and_then(|s| s.off_day)
        .unwrap_or_else(|| "{}".to_string());

    let off_days: HashMap<String, String> =
        serde_json::from_str(&off_day_raw).unwrap_or_default();

    Ok(inertia::render(
        "admin/Holidays",
        props! {
            holidays => holidays,
            offDays => off_days,
        },
    ))
}

pub async fn store(
    _admin: Authenticated<User>,
    Valid(form): Valid<HolidayInput>,
) -> laravel::Result<Redirect> {
    let Ok(parsed_date) = form.date.trim().parse::<Date>() else {
        invalid!(date => "Please enter a valid date (YYYY-MM-DD).");
    };

    create!(Holiday {
        date: Some(parsed_date),
    })
    .await?;

    Ok(redirect!(index).with("status", "Holiday added."))
}

pub async fn destroy(_admin: Authenticated<User>, holiday: Holiday) -> laravel::Result<Redirect> {
    holiday.delete().await?;

    Ok(redirect!(index).with("status", "Holiday removed."))
}

pub async fn update_offday(
    _admin: Authenticated<User>,
    Valid(form): Valid<OffDayInput>,
) -> laravel::Result<Redirect> {
    let valid_days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    let mut map = HashMap::new();
    for d in form.days {
        if valid_days.contains(&d.as_str()) {
            map.insert(d, "on".to_string());
        }
    }
    let json_str = serde_json::to_string(&map).unwrap_or_else(|_| "{}".to_string());

    if let Some(mut gs) = GeneralSetting::query().first().await? {
        update!(gs {
            off_day: Some(json_str),
        })
        .await?;
    }

    Ok(redirect!(index).with("status", "Off-day settings updated."))
}
