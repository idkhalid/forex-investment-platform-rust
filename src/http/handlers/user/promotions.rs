use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{PromotionTool, User};

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let tools = PromotionTool::query()
        .order_by(PromotionTool::id.asc())
        .get()
        .await?;

    Ok(inertia::render(
        "user/Promotions",
        props! {
            tools => tools,
            referralCode => &user.username,
        },
    ))
}
