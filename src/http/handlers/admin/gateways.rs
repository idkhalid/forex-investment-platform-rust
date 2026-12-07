use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{Gateway, GatewayCurrency, User};

#[laravel::input]
#[validate(anyone)]
pub struct ManualGatewayInput {
    #[validate(required, max_length(60))]
    pub name: String,
    #[validate(required, max_length(40))]
    pub currency: String,
    #[serde(default)]
    #[validate(max_length(20))]
    pub symbol: Option<String>,
    #[validate(required)]
    pub rate: String,
    #[validate(required)]
    pub min_limit: String,
    #[validate(required)]
    pub max_limit: String,
    #[validate(required)]
    pub fixed_charge: String,
    #[validate(required)]
    pub percent_charge: String,
    #[serde(default)]
    pub instruction: Option<String>,
    #[validate(image, max_kilobytes(2048))]
    pub image: Option<UploadedFile>,
    #[serde(default)]
    pub field_names: Vec<String>,
    #[serde(default)]
    pub field_types: Vec<String>,
    #[serde(default)]
    pub field_validations: Vec<String>,
}

#[derive(Serialize)]
struct ManualGatewayView {
    id: u64,
    code: i32,
    alias: String,
    name: String,
    image: Option<String>,
    status: bool,
    description: Option<String>,
    input_form: Option<String>,
    currency: String,
    symbol: String,
    min_amount: Decimal,
    max_amount: Decimal,
    fixed_charge: Decimal,
    percent_charge: Decimal,
    rate: Decimal,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let gateways = Gateway::query()
        .filter(Gateway::code.ge(1000))
        .order_by(Gateway::code.asc())
        .get()
        .await?;

    let currencies = GatewayCurrency::query().get().await?;
    let gc_map: HashMap<i32, GatewayCurrency> = currencies.into_iter().map(|c| (c.method_code, c)).collect();

    let views: Vec<ManualGatewayView> = gateways
        .into_iter()
        .map(|g| {
            let gc = gc_map.get(&g.code);
            ManualGatewayView {
                id: g.id,
                code: g.code,
                alias: g.alias,
                name: g.name,
                image: g.image,
                status: g.status,
                description: g.description,
                input_form: g.input_form,
                currency: gc.map(|c| c.currency.clone()).unwrap_or_else(|| "IDR".to_string()),
                symbol: gc.map(|c| c.symbol.clone()).unwrap_or_else(|| "Rp".to_string()),
                min_amount: gc.map(|c| c.min_amount.clone()).unwrap_or_else(|| Decimal::from(0)),
                max_amount: gc.map(|c| c.max_amount.clone()).unwrap_or_else(|| Decimal::from(0)),
                fixed_charge: gc.map(|c| c.fixed_charge.clone()).unwrap_or_else(|| Decimal::from(0)),
                percent_charge: gc.map(|c| c.percent_charge.clone()).unwrap_or_else(|| Decimal::from(0)),
                rate: gc.map(|c| c.rate.clone()).unwrap_or_else(|| Decimal::from(1)),
            }
        })
        .collect();

    Ok(inertia::render("admin/ManualGateways", props! { gateways => views }))
}

pub async fn store(_admin: Authenticated<User>, Valid(form): Valid<ManualGatewayInput>) -> laravel::Result<Redirect> {
    let (rate, min_limit, max_limit, fixed_charge, percent_charge) = parse_numbers(&form)?;

    let last = Gateway::query()
        .filter(Gateway::code.ge(1000))
        .order_by(Gateway::code.desc())
        .first()
        .await?;
    let next_code = last.map(|g| g.code + 1).unwrap_or(1000);
    let alias = form.name.trim().to_lowercase().replace(' ', "_");

    let mut image_name = None;
    if let Some(uploaded) = form.image {
        let now_ts: Timestamp = laravel::now().into();
        let ext = uploaded.extension().unwrap_or("jpg");
        let fname = format!("{}_{next_code}.{ext}", now_ts.as_second());
        uploaded.store_as("gateway", &fname).disk("assets_images").await?;
        image_name = Some(fname);
    }

    let input_form_json = build_dynamic_form_json(&form.field_names, &form.field_types, &form.field_validations);

    create!(Gateway {
        code: next_code,
        alias: alias.clone(),
        image: image_name.clone(),
        name: form.name.clone(),
        status: true,
        parameters: Some("[]".to_string()),
        supported_currencies: Some("[]".to_string()),
        crypto: false,
        description: form.instruction.clone(),
        input_form: Some(input_form_json.clone()),
    })
    .await?;

    create!(GatewayCurrency {
        name: Some(form.name),
        currency: form.currency,
        symbol: form.symbol.unwrap_or_default(),
        method_code: next_code,
        gateway_alias: Some(alias),
        min_amount: min_limit,
        max_amount: max_limit,
        percent_charge,
        fixed_charge,
        rate,
        image: image_name,
        gateway_parameter: Some(input_form_json),
    })
    .await?;

    Ok(redirect!(index).with("status", "Manual Gateway has been added."))
}

pub async fn update_gateway(
    _admin: Authenticated<User>,
    mut gateway: Gateway,
    Valid(form): Valid<ManualGatewayInput>,
) -> laravel::Result<Redirect> {
    let (rate, min_limit, max_limit, fixed_charge, percent_charge) = parse_numbers(&form)?;
    let alias = form.name.trim().to_lowercase().replace(' ', "_");

    let mut image_name = gateway.image.clone();
    if let Some(uploaded) = form.image {
        let now_ts: Timestamp = laravel::now().into();
        let ext = uploaded.extension().unwrap_or("jpg");
        let fname = format!("{}_{}.{ext}", now_ts.as_second(), gateway.code);
        uploaded.store_as("gateway", &fname).disk("assets_images").await?;
        image_name = Some(fname);
    }

    let input_form_json = if form.field_names.is_empty() {
        gateway.input_form.clone().unwrap_or_else(|| "{}".to_string())
    } else {
        build_dynamic_form_json(&form.field_names, &form.field_types, &form.field_validations)
    };

    update!(gateway {
        name: form.name.clone(),
        alias: alias.clone(),
        image: image_name.clone(),
        description: form.instruction.clone(),
        input_form: Some(input_form_json.clone()),
    })
    .await?;

    if let Some(mut gc) = GatewayCurrency::query()
        .filter(GatewayCurrency::method_code.eq(gateway.code))
        .first()
        .await?
    {
        update!(gc {
            name: Some(form.name),
            currency: form.currency,
            symbol: form.symbol.unwrap_or_default(),
            gateway_alias: Some(alias),
            min_amount: min_limit,
            max_amount: max_limit,
            percent_charge,
            fixed_charge,
            rate,
            image: image_name,
            gateway_parameter: Some(input_form_json),
        })
        .await?;
    } else {
        create!(GatewayCurrency {
            name: Some(form.name),
            currency: form.currency,
            symbol: form.symbol.unwrap_or_default(),
            method_code: gateway.code,
            gateway_alias: Some(alias),
            min_amount: min_limit,
            max_amount: max_limit,
            percent_charge,
            fixed_charge,
            rate,
            image: image_name,
            gateway_parameter: Some(input_form_json),
        })
        .await?;
    }

    Ok(redirect!(index).with("status", "Manual Gateway has been updated."))
}

pub async fn toggle(_admin: Authenticated<User>, mut gateway: Gateway) -> laravel::Result<Redirect> {
    let next = !gateway.status;
    update!(gateway { status: next }).await?;

    let msg = if next {
        format!("{} has been activated.", gateway.name)
    } else {
        format!("{} has been deactivated.", gateway.name)
    };

    Ok(redirect!(index).with("status", msg))
}

fn parse_numbers(form: &ManualGatewayInput) -> laravel::Result<(Decimal, Decimal, Decimal, Decimal, Decimal)> {
    let Ok(rate) = form.rate.trim().parse::<Decimal>() else {
        invalid!(rate => "Invalid rate.");
    };
    let Ok(min_limit) = form.min_limit.trim().parse::<Decimal>() else {
        invalid!(min_limit => "Invalid minimum limit.");
    };
    let Ok(max_limit) = form.max_limit.trim().parse::<Decimal>() else {
        invalid!(max_limit => "Invalid maximum limit.");
    };
    let Ok(fixed_charge) = form.fixed_charge.trim().parse::<Decimal>() else {
        invalid!(fixed_charge => "Invalid fixed charge.");
    };
    let Ok(percent_charge) = form.percent_charge.trim().parse::<Decimal>() else {
        invalid!(percent_charge => "Invalid percent charge.");
    };
    Ok((rate, min_limit, max_limit, fixed_charge, percent_charge))
}

pub fn build_dynamic_form_json(names: &[String], types: &[String], validations: &[String]) -> String {
    let mut map = serde_json::Map::new();
    for (idx, raw_name) in names.iter().enumerate() {
        let trimmed = raw_name.trim();
        if trimmed.is_empty() {
            continue;
        }
        let key: String = trimmed
            .to_lowercase()
            .chars()
            .map(|c| if c.is_ascii_alphanumeric() { c } else { '_' })
            .collect();
        let ftype = types
            .get(idx)
            .map(|s| s.as_str())
            .filter(|t| matches!(*t, "text" | "textarea" | "file"))
            .unwrap_or("text");
        let fval = validations
            .get(idx)
            .map(|s| s.as_str())
            .filter(|v| matches!(*v, "required" | "nullable"))
            .unwrap_or("required");

        map.insert(
            key.clone(),
            serde_json::json!({
                "field_name": key,
                "field_level": trimmed,
                "type": ftype,
                "validation": fval,
            }),
        );
    }
    serde_json::Value::Object(map).to_string()
}
