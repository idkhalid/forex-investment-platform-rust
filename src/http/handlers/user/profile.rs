use laravel::auth::{Auth, Authenticated};
use laravel::hash::{self, Password};
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::storage;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::models::{User, UserRekening};

#[laravel::input]
#[validate(anyone)]
pub struct ProfileInput {
    #[validate(required, max_length(50))]
    pub firstname: String,
    #[serde(default)]
    #[validate(max_length(50))]
    pub lastname: Option<String>,
    #[serde(default)]
    #[validate(max_length(50))]
    pub mobile: Option<String>,
    #[serde(default)]
    pub address: Option<String>,
    #[serde(default)]
    #[validate(max_length(50))]
    pub rekening_type: Option<String>,
    #[serde(default)]
    #[validate(max_length(50))]
    pub rekening_number: Option<String>,
    #[serde(default)]
    #[validate(max_length(50))]
    pub rekening_name: Option<String>,
    #[validate(image, max_kilobytes(2048))]
    pub image: Option<UploadedFile>,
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
    let rekening = user.parsed_rekening();

    inertia::render(
        "user/ProfileSetting",
        props! {
            profile => props! {
                firstname => user.firstname.clone(),
                lastname => user.lastname.clone(),
                username => user.username.clone(),
                email => user.email.clone(),
                mobile => user.mobile.clone(),
                address => user.address.clone(),
                image => user.image.clone(),
            },
            rekening => rekening,
        },
    )
}

pub async fn update_profile(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<ProfileInput>,
) -> laravel::Result<Redirect> {
    let next_lastname = match form.lastname {
        Some(val) if !val.trim().is_empty() => Some(val),
        _ => user.lastname.clone(),
    };
    let next_mobile = match form.mobile {
        Some(val) if !val.trim().is_empty() => Some(val),
        _ => user.mobile.clone(),
    };
    let next_address = match form.address {
        Some(val) if !val.trim().is_empty() => Some(val),
        _ => user.address.clone(),
    };

    let next_rekening =
        if form.rekening_type.is_some() || form.rekening_number.is_some() || form.rekening_name.is_some() {
            let existing = user.parsed_rekening().unwrap_or_default();
            let rek = UserRekening {
                rekening_type: form.rekening_type.unwrap_or(existing.rekening_type).trim().to_string(),
                number: form.rekening_number.unwrap_or(existing.number).trim().to_string(),
                name: form.rekening_name.unwrap_or(existing.name).trim().to_string(),
            };
            Some(serde_json::to_string(&rek)?)
        } else {
            user.rekening.clone()
        };

    let mut next_image = user.image.clone();
    if let Some(uploaded) = form.image {
        let now_ts: Timestamp = laravel::now().into();
        let ext = uploaded.extension().unwrap_or("jpg");
        let filename = format!("{}_{}.{ext}", now_ts.as_second(), user.username);

        if let Some(ref old) = user.image
            && let Ok(disk) = storage::disk("assets_images")
        {
            let _ = disk.delete(&format!("user/profile/{old}")).await;
        }

        uploaded
            .store_as("user/profile", &filename)
            .disk("assets_images")
            .await?;
        next_image = Some(filename);
    }

    update!(user {
        firstname: Some(form.firstname),
        lastname: next_lastname,
        mobile: next_mobile,
        address: next_address,
        rekening: next_rekening,
        image: next_image,
    })
    .await?;

    Ok(redirect!(edit).with("status", "Profile Updated successfully."))
}

pub async fn edit_password(_user: Authenticated<User>) -> Page {
    inertia::render("user/ChangePassword", props! {})
}

pub async fn update_password(
    _auth: Auth<User>,
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<PasswordInput>,
) -> laravel::Result<Redirect> {
    if !hash::check(&form.current_password, &user.password).await {
        invalid!(current_password => "Current password not match.");
    }

    update!(user {
        password: &form.password,
    })
    .await?;

    Ok(redirect!(edit_password).with("status", "Password Changes successfully."))
}
