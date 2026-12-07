use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{GeneralSetting, User, UserRekening};

pub struct HandleInertiaRequests;

#[derive(Serialize)]
struct SharedUser {
    id: u64,
    username: String,
    email: String,
    firstname: Option<String>,
    lastname: Option<String>,
    image: Option<String>,
    freelive: i32,
    rekening: Option<UserRekening>,
    is_admin: bool,
    deposit_wallet: String,
    interest_wallet: String,
    balance_demo: String,
}

#[derive(Serialize)]
struct SharedGeneral {
    sitename: String,
    cur_text: String,
    cur_sym: String,
}

impl From<User> for SharedUser {
    fn from(u: User) -> Self {
        let rekening = u.parsed_rekening();
        Self {
            id: u.id,
            username: u.username,
            email: u.email,
            firstname: u.firstname,
            lastname: u.lastname,
            image: u.image,
            freelive: u.freelive,
            rekening,
            is_admin: u.is_admin,
            deposit_wallet: u.deposit_wallet.to_string(),
            interest_wallet: u.interest_wallet.to_string(),
            balance_demo: u.balance_demo.to_string(),
        }
    }
}

impl inertia::Middleware for HandleInertiaRequests {
    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }

    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<SharedUser> = request.user::<User>().await?.map(SharedUser::from);
        let gs = GeneralSetting::query().first().await?;
        let general = SharedGeneral {
            sitename: gs
                .as_ref()
                .and_then(|s| s.sitename.clone())
                .unwrap_or_else(|| "Auto Trading".to_string()),
            cur_text: gs
                .as_ref()
                .and_then(|s| s.cur_text.clone())
                .unwrap_or_else(|| "IDR".to_string()),
            cur_sym: gs
                .as_ref()
                .and_then(|s| s.cur_sym.clone())
                .unwrap_or_else(|| "Rp".to_string()),
        };

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            general => general,
            auth => props! {
                user => user,
            },
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
