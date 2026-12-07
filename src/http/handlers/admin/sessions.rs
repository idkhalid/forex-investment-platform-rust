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
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
}

pub async fn create() -> Page {
    inertia::render("admin/auth/Login", props! {})
}

pub async fn store(
    auth: Auth<User>,
    Valid(form): Valid<AdminLoginInput>,
) -> laravel::Result<Redirect> {
    let Some(user) = auth.validate(&form.email, &form.password).await? else {
        invalid!(email => "These credentials do not match our records.");
    };

    if !user.is_admin {
        invalid!(email => "You do not have administrator access.");
    }

    auth.login(&user).await?;

    Ok(redirect!(dashboard::show))
}
