use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{TimeSetting, User};

#[laravel::input]
#[validate(anyone)]
pub struct TimeSettingInput {
    #[validate(required, max_length(191))]
    pub name: String,
    #[validate(required, min_value(1))]
    pub time: i32,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let times = TimeSetting::query().order_by(TimeSetting::time.asc()).get().await?;

    Ok(inertia::render("admin/TimeSettings", props! { times => times }))
}

pub async fn store(_admin: Authenticated<User>, Valid(form): Valid<TimeSettingInput>) -> laravel::Result<Redirect> {
    create!(TimeSetting {
        name: form.name,
        time: form.time,
    })
    .await?;

    Ok(redirect!(index).with("status", "Time setting created."))
}

pub async fn update_time(
    _admin: Authenticated<User>,
    mut time_setting: TimeSetting,
    Valid(form): Valid<TimeSettingInput>,
) -> laravel::Result<Redirect> {
    update!(time_setting {
        name: form.name,
        time: form.time,
    })
    .await?;

    Ok(redirect!(index).with("status", "Time setting updated."))
}

pub async fn destroy(_admin: Authenticated<User>, time_setting: TimeSetting) -> laravel::Result<Redirect> {
    time_setting.delete().await?;

    Ok(redirect!(index).with("status", "Time setting removed."))
}
