use laravel::auth::Auth;
use laravel::hash::{self, Password};
use laravel::inertia::{self, Inertia, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::{ValidRequest, invalid};

use crate::http::handlers::user::dashboard;
use crate::models::{User, UserLogin};

#[laravel::input]
#[validate(anyone)]
pub struct LoginInput {
    #[serde(default)]
    #[transform(lowercase)]
    pub username: Option<String>,
    #[serde(default)]
    #[transform(lowercase)]
    pub email: Option<String>,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::auth::page(login)]
pub async fn create() -> Page {
    inertia::render("auth/Login", props! {})
}

pub async fn store(auth: Auth<User>, input: ValidRequest<LoginInput>) -> laravel::Result<Redirect> {
    let (form, request) = input.into_parts();

    let identifier = form
        .username
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .or_else(|| form.email.as_deref().map(str::trim).filter(|s| !s.is_empty()));

    let Some(ident) = identifier else {
        invalid!(username => "The username field is required.");
    };

    let candidate = User::query()
        .filter(User::username.eq(ident) | User::email.eq(ident))
        .first()
        .await?;

    let Some(user) = candidate else {
        if form.username.is_some() {
            invalid!(username => "These credentials do not match our records.");
        }
        invalid!(email => "These credentials do not match our records.");
    };

    if !hash::check(&form.password, &user.password).await {
        if form.username.is_some() {
            invalid!(username => "These credentials do not match our records.");
        }
        invalid!(email => "These credentials do not match our records.");
    }

    if !user.status {
        if form.username.is_some() {
            invalid!(username => "Your account has been deactivated.");
        }
        invalid!(email => "Your account has been banned.");
    }

    auth.login(&user).remember(form.remember).await?;

    let ua: Option<String> = request.header("user-agent").map(|s| s.chars().take(50).collect());
    let _ = create!(UserLogin {
        user_id: user.id,
        user_ip: Some(request.ip().to_string()),
        browser: ua,
    })
    .await;

    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn destroy(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(Redirect::to("/"))
}
