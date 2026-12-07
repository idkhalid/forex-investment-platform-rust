use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::models::{PromotionTool, User};

#[laravel::input]
#[validate(anyone)]
pub struct CreatePromotionInput {
    #[validate(required, max_length(100))]
    pub name: String,
    #[serde(default)]
    #[validate(max_length(191))]
    pub banner: Option<String>,
    #[validate(image, max_kilobytes(2048))]
    pub banner_file: Option<UploadedFile>,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let tools = PromotionTool::query().latest(PromotionTool::id).get().await?;

    Ok(inertia::render("admin/Promotions", props! { tools => tools }))
}

pub async fn store(_admin: Authenticated<User>, Valid(form): Valid<CreatePromotionInput>) -> laravel::Result<Redirect> {
    let banner_value = if let Some(uploaded) = form.banner_file {
        let now_ts: Timestamp = laravel::now().into();
        let ext = uploaded.extension().unwrap_or("jpg");
        let filename = format!("{}_promo.{ext}", now_ts.as_second());
        uploaded.store_as("promotions", &filename).disk("assets_images").await?;
        filename
    } else if let Some(b) = form.banner.filter(|s| !s.trim().is_empty()) {
        b
    } else {
        invalid!(banner => "Please upload a banner image or provide a banner path.");
    };

    create!(PromotionTool {
        name: form.name,
        banner: banner_value,
    })
    .await?;

    Ok(redirect!(index).with("status", "Promotional tool added."))
}

pub async fn destroy(_admin: Authenticated<User>, promotion_tool: PromotionTool) -> laravel::Result<Redirect> {
    promotion_tool.delete().await?;

    Ok(redirect!(index).with("status", "Promotional tool removed."))
}
