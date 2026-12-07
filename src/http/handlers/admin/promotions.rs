use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::models::{PromotionTool, User};

#[laravel::input]
#[validate(anyone)]
pub struct CreatePromotionInput {
    #[validate(required, max_length(100))]
    pub name: String,
    #[validate(required, max_length(191))]
    pub banner: String,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let tools = PromotionTool::query()
        .latest(PromotionTool::id)
        .get()
        .await?;

    Ok(inertia::render(
        "admin/Promotions",
        props! { tools => tools },
    ))
}

pub async fn store(
    _admin: Authenticated<User>,
    Valid(form): Valid<CreatePromotionInput>,
) -> laravel::Result<Redirect> {
    create!(PromotionTool {
        name: form.name,
        banner: form.banner,
    })
    .await?;

    Ok(redirect!(index).with("status", "Promotional tool added."))
}

pub async fn destroy(
    _admin: Authenticated<User>,
    promotion_tool: PromotionTool,
) -> laravel::Result<Redirect> {
    promotion_tool.delete().await?;

    Ok(redirect!(index).with("status", "Promotional tool removed."))
}
