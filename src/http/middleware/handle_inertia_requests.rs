use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::User;

pub struct HandleInertiaRequests;

#[derive(Serialize)]
struct SharedUser {
    id: u64,
    username: String,
    email: String,
    firstname: Option<String>,
    lastname: Option<String>,
    is_admin: bool,
    deposit_wallet: String,
    interest_wallet: String,
    balance_demo: String,
}

impl From<User> for SharedUser {
    fn from(u: User) -> Self {
        Self {
            id: u.id,
            username: u.username,
            email: u.email,
            firstname: u.firstname,
            lastname: u.lastname,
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

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            auth => props! {
                user => user,
            },
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
