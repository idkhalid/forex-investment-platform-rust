use laravel::auth::{Auth, Authenticated};
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct ProfileInput {
    #[validate(required, max_length(50))]
    pub firstname: String,
    #[validate(required, max_length(50))]
    pub lastname: String,
    #[serde(default)]
    #[validate(max_length(50))]
    pub mobile: Option<String>,
    #[serde(default)]
    pub address: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct PasswordInput {
    #[validate(required)]
    pub current_password: Password,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

pub async fn edit(user: Authenticated<User>) -> Page {
    inertia::render(
        "user/ProfileSetting",
        props! {
            profile => props! {
                firstname => user.firstname.clone(),
                lastname => user.lastname.clone(),
                mobile => user.mobile.clone(),
                address => user.address.clone(),
            },
        },
    )
}

pub async fn update_profile(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<ProfileInput>,
) -> laravel::Result<Redirect> {
    update!(user {
        firstname: Some(form.firstname),
        lastname: Some(form.lastname),
        mobile: form.mobile.filter(|s| !s.trim().is_empty()),
        address: form.address.filter(|s| !s.trim().is_empty()),
    })
    .await?;

    Ok(redirect!(edit).with("status", "Profile updated successfully."))
}

pub async fn edit_password(_user: Authenticated<User>) -> Page {
    inertia::render("user/ChangePassword", props! {})
}

pub async fn update_password(
    auth: Auth<User>,
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<PasswordInput>,
) -> laravel::Result<Redirect> {
    let Some(_) = auth.validate(&user.email, &form.current_password).await? else {
        invalid!(current_password => "Current password does not match.");
    };

    update!(user {
        password: &form.password,
    })
    .await?;

    Ok(redirect!(edit_password).with("status", "Password updated successfully."))
}
