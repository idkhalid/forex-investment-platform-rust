use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::actions::totp;
use crate::models::{GeneralSetting, User};

#[laravel::input]
#[validate(anyone)]
pub struct EnableTwoFactorInput {
    #[validate(required)]
    pub key: String,
    #[validate(required)]
    pub code: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct DisableTwoFactorInput {
    #[validate(required)]
    pub code: String,
}

pub async fn show(user: Authenticated<User>) -> laravel::Result<Page> {
    let sitename = GeneralSetting::query()
        .first()
        .await?
        .and_then(|s| s.sitename)
        .unwrap_or_else(|| "AutoTrading".to_string());

    let secret = user
        .tsc
        .clone()
        .unwrap_or_else(totp::generate_secret);
    let otpauth = totp::otpauth_url(&sitename, &user.username, &secret);
    let qr_url = totp::qr_chart_url(&otpauth);

    Ok(inertia::render(
        "user/TwoFactor",
        props! {
            enabled => user.ts,
            secret => secret,
            qrCodeUrl => qr_url,
        },
    ))
}

pub async fn enable(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<EnableTwoFactorInput>,
) -> laravel::Result<Redirect> {
    let now_ts: Timestamp = laravel::now().into();
    let now_secs = now_ts.as_second();

    if !totp::verify_code(&form.key, &form.code, now_secs) {
        invalid!(code => "Wrong verification code.");
    }

    update!(user {
        tsc: Some(form.key),
        ts: true,
        tv: true,
    })
    .await?;

    Ok(redirect!(show).with("status", "Google Authenticator Enabled Successfully."))
}

pub async fn disable(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<DisableTwoFactorInput>,
) -> laravel::Result<Redirect> {
    let Some(ref secret) = user.tsc else {
        invalid!(code => "2FA is not enabled.");
    };

    let now_ts: Timestamp = laravel::now().into();
    let now_secs = now_ts.as_second();

    if !totp::verify_code(secret, &form.code, now_secs) {
        invalid!(code => "Wrong verification code.");
    }

    update!(user {
        tsc: None::<String>,
        ts: false,
        tv: true,
    })
    .await?;

    Ok(redirect!(show).with("status", "Two Factor Authenticator Disabled Successfully."))
}
