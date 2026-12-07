use laravel::hash::Password;
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::{Value, json};

use crate::http::guards::issue_raw_and_hashed_token;
use crate::models::{GeneralSetting, User};

#[laravel::input]
#[validate(anyone)]
pub struct ApiLoginInput {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
}

#[laravel::input]
#[validate(anyone)]
pub struct ApiRegisterInput {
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
}

pub async fn login(Valid(form): Valid<ApiLoginInput>) -> laravel::Result<Json<Value>> {
    let Some(mut user) = User::query()
        .filter(User::email.eq(&form.email))
        .first()
        .await?
    else {
        invalid!(email => "These credentials do not match our records.");
    };

    if !laravel::hash::check(&form.password, &user.password).await {
        invalid!(email => "These credentials do not match our records.");
    }

    if !user.status {
        invalid!(email => "Your account has been banned.");
    }

    let (raw_token, hashed_token) = issue_raw_and_hashed_token();
    update!(user {
        api_token: Some(hashed_token),
    })
    .await?;

    Ok(Json(json!({
        "token": raw_token,
        "user": user,
    })))
}

pub async fn register(Valid(form): Valid<ApiRegisterInput>) -> laravel::Result<Json<Value>> {
    let settings = GeneralSetting::query().first().await?;
    if let Some(ref gs) = settings
        && !gs.registration
    {
        invalid!(email => "Registration is currently disabled.");
    }

    let demo_balance = settings
        .as_ref()
        .map(|s| s.balance_demo.clone())
        .unwrap_or_else(|| "1000.00".parse::<Decimal>().unwrap());

    let (raw_token, hashed_token) = issue_raw_and_hashed_token();

    let user = create!(User {
        firstname: Some(form.firstname),
        lastname: Some(form.lastname),
        username: form.username,
        email: form.email,
        balance_demo: demo_balance,
        api_token: Some(hashed_token),
        password: &form.password,
    })
    .await?;

    Ok(Json(json!({
        "token": raw_token,
        "user": user,
    })))
}
