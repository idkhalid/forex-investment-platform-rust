use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{GeneralSetting, User};

#[laravel::input]
#[validate(anyone)]
pub struct GeneralSettingInput {
    #[validate(required, max_length(50))]
    pub sitename: String,
    #[validate(required, max_length(20))]
    pub cur_text: String,
    #[validate(required, max_length(20))]
    pub cur_sym: String,
    #[validate(required)]
    pub f_charge: String,
    #[validate(required)]
    pub p_charge: String,
    #[serde(default)]
    pub registration: bool,
    #[serde(default)]
    pub b_transfer: bool,
    #[serde(default)]
    pub deposit_commission: bool,
    #[serde(default)]
    pub invest_commission: bool,
    #[serde(default)]
    pub invest_return_commission: bool,
}

pub async fn edit(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let settings = GeneralSetting::query().first().await?;

    Ok(inertia::render(
        "admin/Setting",
        props! { settings => settings },
    ))
}

pub async fn update_setting(
    _admin: Authenticated<User>,
    Valid(form): Valid<GeneralSettingInput>,
) -> laravel::Result<Redirect> {
    let Ok(f_charge) = form.f_charge.trim().parse::<Decimal>() else {
        invalid!(f_charge => "Invalid fixed charge.");
    };
    let Ok(p_charge) = form.p_charge.trim().parse::<Decimal>() else {
        invalid!(p_charge => "Invalid percent charge.");
    };

    if let Some(mut gs) = GeneralSetting::query().first().await? {
        update!(gs {
            sitename: Some(form.sitename),
            cur_text: Some(form.cur_text),
            cur_sym: Some(form.cur_sym),
            f_charge,
            p_charge,
            registration: form.registration,
            b_transfer: form.b_transfer,
            deposit_commission: form.deposit_commission,
            invest_commission: form.invest_commission,
            invest_return_commission: form.invest_return_commission,
        })
        .await?;
    }

    Ok(redirect!(edit).with("status", "General settings updated."))
}
