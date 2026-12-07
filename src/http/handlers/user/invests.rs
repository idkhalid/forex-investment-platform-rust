use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{Invest, User};

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let invests = Invest::query()
        .filter(Invest::user_id.eq(user.id))
        .with(Invest::plan)
        .latest(Invest::id)
        .get()
        .await?;

    Ok(inertia::render(
        "user/InterestLog",
        props! { invests => invests },
    ))
}
