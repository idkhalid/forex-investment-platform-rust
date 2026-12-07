use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{AdminNotification, GeneralSetting, User};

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
    pub base_color: Option<String>,
    #[serde(default)]
    pub secondary_color: Option<String>,
    #[serde(default)]
    pub signup_bonus_amount: Option<String>,
    #[serde(default)]
    pub balance_demo: Option<String>,
    #[serde(default)]
    pub signup_bonus_control: bool,
    #[serde(default)]
    pub registration: bool,
    #[serde(default)]
    pub b_transfer: bool,
    #[serde(default)]
    pub ev: bool,
    #[serde(default)]
    pub en: bool,
    #[serde(default)]
    pub sv: bool,
    #[serde(default)]
    pub sn: bool,
    #[serde(default)]
    pub deposit_commission: bool,
    #[serde(default)]
    pub invest_commission: bool,
    #[serde(default)]
    pub invest_return_commission: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct LogoIconInput {
    #[validate(image, max_kilobytes(2048))]
    pub logo: Option<UploadedFile>,
    #[validate(image, max_kilobytes(1024))]
    pub favicon: Option<UploadedFile>,
}

pub async fn edit(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let settings = GeneralSetting::query().first().await?;

    Ok(inertia::render("admin/Setting", props! { settings => settings }))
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
        let bonus = form
            .signup_bonus_amount
            .as_deref()
            .and_then(|s| s.trim().parse::<Decimal>().ok())
            .unwrap_or_else(|| gs.signup_bonus_amount.clone());
        let demo = form
            .balance_demo
            .as_deref()
            .and_then(|s| s.trim().parse::<Decimal>().ok())
            .unwrap_or_else(|| gs.balance_demo.clone());
        let base_color = form
            .base_color
            .filter(|s| !s.trim().is_empty())
            .or_else(|| gs.base_color.clone());
        let secondary_color = form
            .secondary_color
            .filter(|s| !s.trim().is_empty())
            .or_else(|| gs.secondary_color.clone());

        update!(gs {
            sitename: Some(form.sitename),
            cur_text: Some(form.cur_text),
            cur_sym: Some(form.cur_sym),
            base_color,
            secondary_color,
            f_charge,
            p_charge,
            signup_bonus_amount: bonus,
            signup_bonus_control: form.signup_bonus_control,
            balance_demo: demo,
            registration: form.registration,
            b_transfer: form.b_transfer,
            ev: form.ev,
            en: form.en,
            sv: form.sv,
            sn: form.sn,
            deposit_commission: form.deposit_commission,
            invest_commission: form.invest_commission,
            invest_return_commission: form.invest_return_commission,
        })
        .await?;
    }

    Ok(redirect!(edit).with("status", "General Setting has been updated."))
}

pub async fn update_logo_icon(
    _admin: Authenticated<User>,
    Valid(form): Valid<LogoIconInput>,
) -> laravel::Result<Redirect> {
    if let Some(logo) = form.logo {
        logo.store_as("logoIcon", "logo.png").disk("assets_images").await?;
    }
    if let Some(favicon) = form.favicon {
        favicon
            .store_as("logoIcon", "favicon.png")
            .disk("assets_images")
            .await?;
    }

    Ok(redirect!(edit).with("status", "Logo Icons has been updated."))
}

pub async fn notifications(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let items = AdminNotification::query()
        .latest(AdminNotification::id)
        .limit(100)
        .get()
        .await?;

    Ok(inertia::render(
        "admin/Notifications",
        props! { notifications => items },
    ))
}

pub async fn read_all_notifications(_admin: Authenticated<User>) -> laravel::Result<Redirect> {
    let unread = AdminNotification::query()
        .filter(AdminNotification::read_status.eq(false))
        .get()
        .await?;
    for mut item in unread {
        update!(item { read_status: true }).await?;
    }

    Ok(redirect!(notifications).with("status", "Notifications read successfully"))
}
