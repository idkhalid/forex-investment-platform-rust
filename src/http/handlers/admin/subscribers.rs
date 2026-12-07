use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Subscriber, User};

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let subscribers = Subscriber::query()
        .latest(Subscriber::id)
        .limit(100)
        .get()
        .await?;

    Ok(inertia::render(
        "admin/Subscribers",
        props! { subscribers => subscribers },
    ))
}

pub async fn destroy(
    _admin: Authenticated<User>,
    subscriber: Subscriber,
) -> laravel::Result<Redirect> {
    subscriber.delete().await?;

    Ok(redirect!(index).with("status", "Subscriber removed."))
}
