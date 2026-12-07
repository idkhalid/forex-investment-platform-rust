use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::http::handlers::admin::dashboard;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct AdminLoginInput {
    #[serde(default)]
    pub username: Option<String>,
    #[serde(default)]
    pub email: Option<String>,
    #[validate(required)]
    pub password: Password,
}

pub async fn create() -> Page {
    inertia::render("admin/auth/Login", props! {})
}

pub async fn store(auth: Auth<User>, Valid(form): Valid<AdminLoginInput>) -> laravel::Result<Redirect> {
    let raw_identifier = form
        .username
        .as_deref()
        .filter(|s| !s.trim().is_empty())
        .or_else(|| form.email.as_deref().filter(|s| !s.trim().is_empty()));

    let Some(identifier) = raw_identifier else {
        invalid!(username => "The username field is required.");
    };

    let trimmed = identifier.trim().to_lowercase();
    let candidate = User::query()
        .filter(User::username.eq(&trimmed) | User::email.eq(&trimmed))
        .first()
        .await?;

    let Some(candidate) = candidate else {
        if form.username.is_some() {
            invalid!(username => "These credentials do not match our records.");
        } else {
            invalid!(email => "These credentials do not match our records.");
        }
    };

    let Some(user) = auth.validate(&candidate.email, &form.password).await? else {
        if form.username.is_some() {
            invalid!(username => "These credentials do not match our records.");
        } else {
            invalid!(email => "These credentials do not match our records.");
        }
    };

    if !user.is_admin {
        if form.username.is_some() {
            invalid!(username => "You do not have administrator access.");
        } else {
            invalid!(email => "You do not have administrator access.");
        }
    }

    auth.login(&user).await?;

    Ok(redirect!(dashboard::show))
}
