use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::GeneralSetting;

pub async fn general_setting() -> laravel::Result<Json<Value>> {
    let gs = GeneralSetting::query().first().await?;

    Ok(Json(json!({
        "sitename": gs.as_ref().and_then(|s| s.sitename.clone()).unwrap_or_else(|| "AutoTrading".to_string()),
        "cur_text": gs.as_ref().and_then(|s| s.cur_text.clone()).unwrap_or_else(|| "IDR".to_string()),
        "cur_sym": gs.as_ref().and_then(|s| s.cur_sym.clone()).unwrap_or_else(|| "Rp".to_string()),
        "registration": gs.as_ref().is_some_and(|s| s.registration),
        "b_transfer": gs.as_ref().is_some_and(|s| s.b_transfer),
    })))
}
