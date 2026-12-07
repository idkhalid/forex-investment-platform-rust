use laravel::db::{self, col};
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::http::handlers::auth::sessions;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct ForgotPasswordInput {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct ResetPasswordInput {
    #[validate(required)]
    pub token: String,
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

pub async fn create() -> Page {
    inertia::render("auth/ForgotPassword", props! {})
}

pub async fn store(Valid(form): Valid<ForgotPasswordInput>) -> laravel::Result<Redirect> {
    let Some(user) = User::query()
        .filter(User::email.eq(&form.email))
        .first()
        .await?
    else {
        invalid!(email => "We can't find a user with that email address.");
    };

    let token = laravel::str::random(40);
    let now_ts: Timestamp = laravel::now().into();
    let email = user.email.clone();

    db::table("password_resets")
        .filter(col("email").eq(&email))
        .delete()
        .await?;

    db::query!(
        "INSERT INTO password_resets (email, token, created_at) VALUES ({email}, {token}, {now_ts})"
    )
    .insert()
    .await?;

    tracing::info!(email = %email, token = %token, "Password reset token generated");

    Ok(redirect!(edit, token)
        .with("status", "Password reset link generated. Enter your new password below."))
}

#[laravel::auth::page(reset_password)]
pub async fn edit(token: String) -> Page {
    inertia::render("auth/ResetPassword", props! { token => token })
}

pub async fn update_password(Valid(form): Valid<ResetPasswordInput>) -> laravel::Result<Redirect> {
    let row: Option<(String,)> = db::table("password_resets")
        .select(["email"])
        .filter(col("email").eq(&form.email) & col("token").eq(&form.token))
        .first()
        .await?;

    if row.is_none() {
        invalid!(email => "This password reset token is invalid.");
    }

    let Some(mut user) = User::query()
        .filter(User::email.eq(&form.email))
        .first()
        .await?
    else {
        invalid!(email => "User not found.");
    };

    update!(user {
        password: &form.password,
    })
    .await?;

    db::table("password_resets")
        .filter(col("email").eq(&form.email))
        .delete()
        .await?;

    Ok(redirect!(sessions::create).with("status", "Your password has been reset."))
}
