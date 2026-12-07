use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::{ValidRequest, invalid};

use crate::actions::trx::generate_trx;
use crate::http::handlers::user::dashboard;
use crate::models::{AdminNotification, GeneralSetting, Transaction, User, UserLogin};

#[laravel::input]
#[validate(anyone)]
pub struct RegisterInput {
    #[serde(default)]
    #[validate(max_length(100))]
    pub fullname: Option<String>,
    #[serde(default)]
    #[validate(max_length(50))]
    pub firstname: Option<String>,
    #[serde(default)]
    #[validate(max_length(50))]
    pub lastname: Option<String>,
    #[transform(lowercase)]
    #[validate(required, max_length(50), unique(User::username))]
    pub username: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(90), unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
    #[serde(default)]
    #[validate(max_length(50))]
    pub mobile: Option<String>,
    #[serde(default)]
    pub referral: Option<String>,
}

pub async fn create() -> Page {
    inertia::render("auth/Register", props! { referral => None::<String> })
}

pub async fn create_with_referral(reference: String) -> Page {
    inertia::render("auth/Register", props! { referral => Some(reference) })
}

pub async fn store(auth: Auth<User>, input: ValidRequest<RegisterInput>) -> laravel::Result<Redirect> {
    let (form, request) = input.into_parts();

    let (firstname, lastname) = resolve_names(form.fullname, form.firstname, form.lastname);
    if firstname.is_none() {
        invalid!(fullname => "Please enter your name.");
    }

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
        .filter(|s| s.balance_demo > Decimal::from(0))
        .map(|s| s.balance_demo.clone())
        .unwrap_or_else(|| "1000.00".parse::<Decimal>().unwrap());
    let signup_bonus = settings
        .as_ref()
        .filter(|s| s.signup_bonus_control)
        .map(|s| s.signup_bonus_amount.clone())
        .unwrap_or_else(|| Decimal::from(0));
    let ev = settings.as_ref().is_none_or(|s| !s.ev);
    let sv = settings.as_ref().is_none_or(|s| !s.sv);

    let user = create!(User {
        firstname,
        lastname,
        username: form.username,
        email: form.email,
        mobile: form.mobile.filter(|m| !m.trim().is_empty()),
        ref_by,
        address: Some(r#"{"address":"","state":"","zip":"","country":"Indonesia","city":""}"#.to_string()),
        deposit_wallet: signup_bonus.clone(),
        balance_demo: demo_balance,
        ev,
        sv,
        status: true,
        tv: true,
        password: &form.password,
    })
    .await?;

    if signup_bonus > Decimal::from(0) {
        let _ = create!(Transaction {
            user_id: user.id,
            amount: signup_bonus.clone(),
            charge: Decimal::from(0),
            post_balance: signup_bonus,
            trx_type: "+".to_string(),
            trx: generate_trx(),
            wallet_type: "deposit_wallet".to_string(),
            details: Some("You have got Sign Up Bonus".to_string()),
        })
        .await;
    }

    let ua: Option<String> = request.header("user-agent").map(|s| s.chars().take(50).collect());
    let _ = create!(UserLogin {
        user_id: user.id,
        user_ip: Some(request.ip().to_string()),
        browser: ua,
        country: Some("Indonesia".to_string()),
    })
    .await;

    let _ = create!(AdminNotification {
        user_id: user.id,
        title: Some("New member registered".to_string()),
        click_url: Some("/admin/users".to_string()),
    })
    .await;

    auth.login(&user).await?;

    Ok(redirect!(dashboard::show))
}

fn resolve_names(
    fullname: Option<String>,
    firstname: Option<String>,
    lastname: Option<String>,
) -> (Option<String>, Option<String>) {
    if let Some(first) = firstname.map(|s| s.trim().to_string()).filter(|s| !s.is_empty()) {
        let last = lastname.map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
        return (Some(first), last);
    }

    if let Some(full) = fullname.map(|s| s.trim().to_string()).filter(|s| !s.is_empty()) {
        return (Some(full), None);
    }

    (None, None)
}
