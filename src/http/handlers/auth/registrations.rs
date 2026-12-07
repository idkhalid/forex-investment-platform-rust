use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::http::handlers::user::dashboard;
use crate::models::{GeneralSetting, User};

#[laravel::input]
#[validate(anyone)]
pub struct RegisterInput {
    #[validate(required, max_length(50))]
    pub firstname: String,
    #[validate(required, max_length(50))]
    pub lastname: String,
    #[transform(lowercase)]
    #[validate(required, max_length(50), unique(User::username))]
    pub username: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(90), unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
    #[serde(default)]
    pub referral: Option<String>,
}

pub async fn create() -> Page {
    inertia::render("auth/Register", props! { referral => None::<String> })
}

pub async fn create_with_referral(reference: String) -> Page {
    inertia::render("auth/Register", props! { referral => Some(reference) })
}

pub async fn store(
    auth: Auth<User>,
    Valid(form): Valid<RegisterInput>,
) -> laravel::Result<Redirect> {
    let settings = GeneralSetting::query().first().await?;
    if let Some(ref gs) = settings
        && !gs.registration
    {
        invalid!(email => "Registration is currently disabled.");
    }

    let ref_by = match form.referral.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        Some(code) => User::query()
            .filter(User::username.eq(code))
            .first()
            .await?
            .map(|u| u.id),
        None => None,
    };

    let demo_balance = settings
        .as_ref()
        .map(|s| s.balance_demo.clone())
        .unwrap_or_else(|| "1000.00".parse::<Decimal>().unwrap());
    let signup_bonus = settings
        .as_ref()
        .filter(|s| s.signup_bonus_control)
        .map(|s| s.signup_bonus_amount.clone())
        .unwrap_or_else(|| Decimal::from(0));

    let user = create!(User {
        firstname: Some(form.firstname),
        lastname: Some(form.lastname),
        username: form.username,
        email: form.email,
        ref_by: ref_by,
        deposit_wallet: signup_bonus,
        balance_demo: demo_balance,
        password: &form.password,
    })
    .await?;

    auth.login(&user).await?;

    Ok(redirect!(dashboard::show))
}
