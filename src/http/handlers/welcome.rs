use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{GeneralSetting, Plan, Subscriber};

#[laravel::input]
#[validate(anyone)]
pub struct SubscribeInput {
    #[transform(lowercase)]
    #[validate(required, email, max_length(191))]
    pub email: String,
}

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

pub async fn subscribe(Valid(form): Valid<SubscribeInput>) -> laravel::Result<Redirect> {
    let exists = Subscriber::query()
        .filter(Subscriber::email.eq(&form.email))
        .first()
        .await?;

    if exists.is_none() {
        create!(Subscriber { email: form.email }).await?;
    }

    Ok(redirect!(show).with("status", "Subscribed to newsletter successfully."))
}
