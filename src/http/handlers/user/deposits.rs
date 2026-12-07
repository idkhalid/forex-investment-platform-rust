use std::collections::{BTreeMap, HashMap};

use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::{Deserialize, Serialize};

use crate::actions::finance::{FinanceError, confirm_manual_deposit, create_deposit_request, initiate_deposit};
use crate::models::{Deposit, Gateway, GatewayCurrency, GeneralSetting, User};

#[laravel::input]
#[validate(anyone)]
pub struct DepositInput {
    #[validate(required)]
    pub gateway_currency_id: u64,
    #[validate(required)]
    pub amount: String,
    #[serde(default)]
    pub detail: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct DepositInsertInput {
    #[validate(required)]
    pub method_code: i32,
    #[validate(required)]
    pub currency: String,
    #[validate(required)]
    pub amount: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct ManualDepositConfirmInput {
    #[serde(default)]
    pub fields: HashMap<String, Option<String>>,
    #[serde(default)]
    #[validate(each(image, max_kilobytes(2048)))]
    pub files: HashMap<String, UploadedFile>,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct DynamicFieldSpec {
    #[serde(default)]
    pub field_name: String,
    #[serde(default)]
    pub field_level: String,
    #[serde(rename = "type", default)]
    pub field_type: String,
    #[serde(default)]
    pub validation: String,
}

#[derive(Serialize)]
struct GatewayCardView {
    id: u64,
    name: String,
    currency: String,
    symbol: String,
    method_code: i32,
    min_amount: Decimal,
    max_amount: Decimal,
    percent_charge: Decimal,
    fixed_charge: Decimal,
    rate: Decimal,
    image: Option<String>,
}

#[derive(Serialize)]
struct DepositLogView {
    id: u64,
    trx: String,
    amount: Decimal,
    charge: Decimal,
    rate: Decimal,
    final_amo: Decimal,
    method_currency: String,
    gateway_name: String,
    status: i8,
    detail: Option<String>,
    admin_feedback: Option<String>,
    created_at: Timestamp,
}

pub async fn index(_user: Authenticated<User>, session: Session) -> laravel::Result<Page> {
    let active_gateways = Gateway::query().filter(Gateway::status.eq(true)).get().await?;
    let active_map: HashMap<i32, Gateway> = active_gateways.into_iter().map(|g| (g.code, g)).collect();

    let currencies = GatewayCurrency::query()
        .order_by(GatewayCurrency::method_code.asc())
        .get()
        .await?;

    let gateways: Vec<GatewayCardView> = currencies
        .into_iter()
        .filter(|gc| active_map.is_empty() || active_map.contains_key(&gc.method_code))
        .map(|gc| {
            let gw = active_map.get(&gc.method_code);
            let image = gc.image.clone().or_else(|| gw.and_then(|g| g.image.clone()));
            let name = gc
                .name
                .clone()
                .or_else(|| gw.map(|g| g.name.clone()))
                .unwrap_or_else(|| gc.currency.clone());
            GatewayCardView {
                id: gc.id,
                name,
                currency: gc.currency,
                symbol: gc.symbol,
                method_code: gc.method_code,
                min_amount: gc.min_amount,
                max_amount: gc.max_amount,
                percent_charge: gc.percent_charge,
                fixed_charge: gc.fixed_charge,
                rate: gc.rate,
                image,
            }
        })
        .collect();

    let checkout_amount: Option<String> = session.get("checkout_amount");
    let page_title = if checkout_amount.is_some() {
        "Check Out"
    } else {
        "Deposit Methods"
    };

    Ok(inertia::render(
        "user/Deposit",
        props! {
            gateways => gateways,
            checkoutAmount => checkout_amount,
            pageTitle => page_title,
        },
    ))
}

pub async fn insert(
    user: Authenticated<User>,
    session: Session,
    Valid(form): Valid<DepositInsertInput>,
) -> laravel::Result<Redirect> {
    let amount_str = session
        .get::<String>("checkout_amount")
        .unwrap_or_else(|| form.amount.clone());
    let Ok(amount) = amount_str.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Deposit amount must be greater than zero.");
    }

    let plan_id: Option<u64> = session.get("checkout_plan_id");

    match initiate_deposit(user.id, form.method_code, &form.currency, amount, plan_id).await {
        Ok(depo) => {
            session.put("deposit_track", &depo.trx);
            Ok(redirect!(preview))
        }
        Err(FinanceError::Framework(err)) => Err(err),
        Err(err) => {
            invalid!(amount => err.to_string());
        }
    }
}

pub async fn preview(user: Authenticated<User>, session: Session) -> laravel::Result<Response> {
    let Some(track) = session.get::<String>("deposit_track") else {
        return Ok(redirect!(index)
            .with("status", "Invalid Deposit Request")
            .into_response());
    };

    let Some(depo) = Deposit::query()
        .filter(Deposit::trx.eq(&track) & Deposit::user_id.eq(user.id) & Deposit::status.eq(0_i8))
        .latest(Deposit::id)
        .first()
        .await?
    else {
        return Ok(redirect!(index)
            .with("status", "Invalid Deposit Request")
            .into_response());
    };

    let gateway = Gateway::query()
        .filter(Gateway::code.eq(depo.method_code))
        .first()
        .await?;
    let gc = GatewayCurrency::query()
        .filter(GatewayCurrency::method_code.eq(depo.method_code))
        .first()
        .await?;

    let gateway_name = gateway
        .as_ref()
        .map(|g| g.name.clone())
        .or_else(|| gc.as_ref().and_then(|c| c.name.clone()))
        .unwrap_or_else(|| depo.method_currency.clone());
    let gateway_image = gc
        .as_ref()
        .and_then(|c| c.image.clone())
        .or_else(|| gateway.as_ref().and_then(|g| g.image.clone()));
    let crypto = gateway.as_ref().is_some_and(|g| g.crypto);
    let payable = (&depo.amount + &depo.charge).round(8);

    Ok(inertia::render(
        "user/DepositPreview",
        props! {
            deposit => depo,
            payable => payable.to_string(),
            gatewayName => gateway_name,
            gatewayImage => gateway_image,
            crypto => crypto,
        },
    )
    .into_response())
}

pub async fn manual_confirm(user: Authenticated<User>, session: Session) -> laravel::Result<Response> {
    let Some(track) = session.get::<String>("deposit_track") else {
        return Ok(redirect!(index).into_response());
    };

    let Some(depo) = Deposit::query()
        .filter(Deposit::trx.eq(&track) & Deposit::user_id.eq(user.id) & Deposit::status.eq(0_i8))
        .latest(Deposit::id)
        .first()
        .await?
    else {
        return Ok(redirect!(index).into_response());
    };

    let gateway = Gateway::query()
        .filter(Gateway::code.eq(depo.method_code))
        .first()
        .await?;
    let gc = GatewayCurrency::query()
        .filter(GatewayCurrency::method_code.eq(depo.method_code))
        .first()
        .await?;

    let gateway_name = gateway
        .as_ref()
        .map(|g| g.name.clone())
        .or_else(|| gc.as_ref().and_then(|c| c.name.clone()))
        .unwrap_or_else(|| depo.method_currency.clone());
    let gateway_image = gateway
        .as_ref()
        .and_then(|g| g.image.clone())
        .or_else(|| gc.as_ref().and_then(|c| c.image.clone()));
    let description = gateway.as_ref().and_then(|g| g.description.clone());

    let raw_params = gc
        .as_ref()
        .and_then(|c| c.gateway_parameter.as_deref())
        .or_else(|| gateway.as_ref().and_then(|g| g.input_form.as_deref()));
    let fields = parse_dynamic_fields(raw_params);

    Ok(inertia::render(
        "user/DepositManualConfirm",
        props! {
            deposit => depo,
            gatewayName => gateway_name,
            gatewayImage => gateway_image,
            description => description,
            fields => fields,
        },
    )
    .into_response())
}

pub async fn manual_update(
    user: Authenticated<User>,
    session: Session,
    Valid(mut form): Valid<ManualDepositConfirmInput>,
) -> laravel::Result<Redirect> {
    let Some(track) = session.get::<String>("deposit_track") else {
        return Ok(redirect!(index));
    };

    let Some(depo) = Deposit::query()
        .filter(Deposit::trx.eq(&track) & Deposit::user_id.eq(user.id) & Deposit::status.eq(0_i8))
        .latest(Deposit::id)
        .first()
        .await?
    else {
        return Ok(redirect!(index));
    };

    let gateway = Gateway::query()
        .filter(Gateway::code.eq(depo.method_code))
        .first()
        .await?;
    let gc = GatewayCurrency::query()
        .filter(GatewayCurrency::method_code.eq(depo.method_code))
        .first()
        .await?;
    let raw_params = gc
        .as_ref()
        .and_then(|c| c.gateway_parameter.as_deref())
        .or_else(|| gateway.as_ref().and_then(|g| g.input_form.as_deref()));
    let specs = parse_dynamic_fields(raw_params);

    let now_ts: Timestamp = laravel::now().into();
    let mut detail_map = serde_json::Map::new();

    for (key, spec) in &specs {
        let is_required = spec.validation == "required";
        if spec.field_type == "file" {
            if let Some(uploaded) = form.files.remove(key) {
                let ext = uploaded.extension().unwrap_or("jpg");
                let filename = format!("{}_{}_{}.{ext}", now_ts.as_second(), depo.id, key);
                uploaded
                    .store_as("verify/deposit", &filename)
                    .disk("assets_images")
                    .await?;
                detail_map.insert(
                    key.clone(),
                    serde_json::json!({
                        "field_name": filename,
                        "type": "file",
                    }),
                );
            } else if is_required {
                invalid!(files => format!("The {} file is required.", spec.field_level));
            }
        } else {
            let val = form
                .fields
                .get(key)
                .and_then(|v| v.as_deref())
                .map(str::trim)
                .unwrap_or("");
            if is_required && val.is_empty() {
                invalid!(fields => format!("The {} field is required.", spec.field_level));
            }
            detail_map.insert(
                key.clone(),
                serde_json::json!({
                    "field_name": val,
                    "type": spec.field_type,
                }),
            );
        }
    }

    let detail_json = if detail_map.is_empty() {
        None
    } else {
        Some(serde_json::Value::Object(detail_map).to_string())
    };

    match confirm_manual_deposit(depo.id, user.id, detail_json).await {
        Ok(_) => {
            session.forget("deposit_track");
            session.forget("checkout_amount");
            session.forget("checkout_plan_id");
            Ok(redirect!(history).with("status", "You have deposit request has been taken."))
        }
        Err(FinanceError::Framework(err)) => Err(err),
        Err(err) => Ok(redirect!(index).with("status", err.to_string())),
    }
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<DepositInput>) -> laravel::Result<Redirect> {
    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Deposit amount must be greater than zero.");
    }

    match create_deposit_request(user.id, form.gateway_currency_id, amount, form.detail).await {
        Ok(_) => Ok(redirect!(history).with("status", "Deposit request submitted for review.")),
        Err(FinanceError::Framework(err)) => Err(err),
        Err(err) => {
            invalid!(amount => err.to_string());
        }
    }
}

pub async fn history(user: Authenticated<User>) -> laravel::Result<Page> {
    let gateways = Gateway::query().get().await?;
    let gw_map: HashMap<i32, String> = gateways.into_iter().map(|g| (g.code, g.name)).collect();

    let deposits = Deposit::query()
        .filter(Deposit::user_id.eq(user.id) & Deposit::status.ne(0_i8))
        .latest(Deposit::id)
        .limit(50)
        .get()
        .await?;

    let logs: Vec<DepositLogView> = deposits
        .into_iter()
        .map(|d| {
            let gateway_name = gw_map
                .get(&d.method_code)
                .cloned()
                .unwrap_or_else(|| d.method_currency.clone());
            DepositLogView {
                id: d.id,
                trx: d.trx,
                amount: d.amount,
                charge: d.charge,
                rate: d.rate,
                final_amo: d.final_amo,
                method_currency: d.method_currency,
                gateway_name,
                status: d.status,
                detail: d.detail,
                admin_feedback: d.admin_feedback,
                created_at: d.created_at,
            }
        })
        .collect();

    let gs = GeneralSetting::query().first().await?;
    let cur_sym = gs
        .as_ref()
        .and_then(|s| s.cur_sym.clone())
        .unwrap_or_else(|| "Rp".to_string());
    let cur_text = gs
        .as_ref()
        .and_then(|s| s.cur_text.clone())
        .unwrap_or_else(|| "IDR".to_string());

    Ok(inertia::render(
        "user/DepositHistory",
        props! {
            deposits => logs,
            curSym => cur_sym,
            curText => cur_text,
        },
    ))
}

pub fn parse_dynamic_fields(raw: Option<&str>) -> BTreeMap<String, DynamicFieldSpec> {
    let Some(s) = raw.map(str::trim).filter(|s| !s.is_empty() && *s != "[]") else {
        return BTreeMap::new();
    };
    serde_json::from_str::<BTreeMap<String, DynamicFieldSpec>>(s).unwrap_or_default()
}
