use laravel::inertia::{self, Page, props};

use crate::models::{GeneralSetting, Plan};

pub async fn show() -> laravel::Result<Page> {
    let plans = Plan::query()
        .filter(Plan::status.eq(true))
        .order_by(Plan::id.asc())
        .limit(6)
        .get()
        .await?;

    let settings = GeneralSetting::query().first().await?;

    Ok(inertia::render(
        "Home",
        props! {
            plans => plans,
            sitename => settings.and_then(|s| s.sitename).unwrap_or_else(|| "AutoTrading".to_string()),
        },
    ))
}
