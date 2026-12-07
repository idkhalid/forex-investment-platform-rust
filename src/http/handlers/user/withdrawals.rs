use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::actions::finance::{
    FinanceError, create_quick_rekening_withdrawal, create_withdrawal_request, initiate_method_withdrawal,
    submit_method_withdrawal,
};
use crate::http::handlers::user::deposits::parse_dynamic_fields;
use crate::models::{GeneralSetting, User, WithdrawMethod, Withdrawal};

#[laravel::input]
#[validate(anyone)]
pub struct WithdrawInput {
    #[serde(default)]
    pub method_id: Option<u64>,
    #[serde(default)]
    pub method_code: Option<String>,
    #[serde(default)]
    pub currency: Option<String>,
    #[serde(default)]
    pub mode: Option<String>,
    #[validate(required)]
    pub amount: String,
    #[serde(default)]
    pub withdraw_information: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct WithdrawPreviewSubmitInput {
    #[serde(default)]
    pub fields: HashMap<String, Option<String>>,
    #[serde(default)]
    #[validate(each(image, max_kilobytes(2048)))]
    pub files: HashMap<String, UploadedFile>,
}

#[derive(Serialize)]
struct WithdrawalLogView {
    id: u64,
    trx: String,
    amount: Decimal,
    charge: Decimal,
    rate: Decimal,
    final_amount: Decimal,
    after_charge: Decimal,
    currency: String,
    method_name: String,
    withdraw_information: Option<String>,
    status: i8,
    admin_feedback: Option<String>,
    created_at: Timestamp,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let methods = WithdrawMethod::query()
        .filter(WithdrawMethod::status.eq(true))
        .order_by(WithdrawMethod::id.asc())
        .get()
        .await?;

    let rekening = user.parsed_rekening();

    Ok(inertia::render(
        "user/Withdraw",
        props! {
            methods => methods,
            rekening => rekening,
        },
    ))
}

pub async fn store(
    user: Authenticated<User>,
    session: Session,
    Valid(form): Valid<WithdrawInput>,
) -> laravel::Result<Redirect> {
    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Withdrawal amount must be greater than zero.");
    }

    if let Some(mid) = form.method_id {
        return match create_withdrawal_request(user.id, mid, amount, form.withdraw_information).await {
            Ok(_) => Ok(redirect!(history).with("status", "Withdrawal request submitted.")),
            Err(FinanceError::Framework(err)) => Err(err),
            Err(err) => {
                invalid!(amount => err.to_string());
            }
        };
    }

    let is_method_modal = form.mode.as_deref() == Some("method")
        || (form.currency.as_deref().map(str::trim).unwrap_or("").is_empty()
            && form
                .method_code
                .as_deref()
                .and_then(|s| s.parse::<u64>().ok())
                .is_some());

    if is_method_modal {
        let Some(mid) = form.method_code.as_deref().and_then(|s| s.trim().parse::<u64>().ok()) else {
            invalid!(method_code => "Please select a valid withdrawal method.");
        };

        return match initiate_method_withdrawal(user.id, mid, amount).await {
            Ok(wd) => {
                session.put("wtrx", &wd.trx);
                Ok(redirect!(preview))
            }
            Err(FinanceError::Framework(err)) => Err(err),
            Err(err) => {
                invalid!(amount => err.to_string());
            }
        };
    }

    let method_label = form.method_code.as_deref().map(str::trim).filter(|s| !s.is_empty());
    let Some(label) = method_label else {
        invalid!(method_code => "Please select your withdrawal destination.");
    };
    let currency = form
        .currency
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("USDT");

    match create_quick_rekening_withdrawal(user.id, currency, label, amount).await {
        Ok(wd) => Ok(redirect!(index).with(
            "status",
            format!(
                "Withdrawal USD Balance No. {} has been successfully. Please wait we will process your withdrawal.",
                wd.trx
            ),
        )),
        Err(FinanceError::BelowMinimum(_)) => {
            invalid!(amount => "Withdrawal failed! The minimum withdrawal amount is $15.");
        }
        Err(FinanceError::InsufficientBalance) => {
            invalid!(amount => "In Sufficient Balance In your Wallet.");
        }
        Err(FinanceError::Framework(err)) => Err(err),
        Err(err) => {
            invalid!(amount => err.to_string());
        }
    }
}

pub async fn preview(user: Authenticated<User>, session: Session) -> laravel::Result<Response> {
    let Some(wtrx) = session.get::<String>("wtrx") else {
        return Ok(redirect!(index).into_response());
    };

    let Some(wd) = Withdrawal::query()
        .filter(Withdrawal::trx.eq(&wtrx) & Withdrawal::user_id.eq(user.id) & Withdrawal::status.eq(0_i8))
        .latest(Withdrawal::id)
        .first()
        .await?
    else {
        return Ok(redirect!(index).into_response());
    };

    let method = match wd.method_id {
        Some(mid) => WithdrawMethod::find(mid).await?,
        None => None,
    };

    let fields = parse_dynamic_fields(method.as_ref().and_then(|m| m.user_data.as_deref()));
    let current_balance = if user.interest_wallet >= wd.amount {
        &user.interest_wallet
    } else {
        &user.balance_demo
    };
    let balance_after = (current_balance - &wd.amount).round(8);

    Ok(inertia::render(
        "user/WithdrawPreview",
        props! {
            withdraw => wd,
            method => method,
            fields => fields,
            currentBalance => current_balance.to_string(),
            balanceAfter => balance_after.to_string(),
        },
    )
    .into_response())
}

pub async fn submit(
    user: Authenticated<User>,
    session: Session,
    Valid(mut form): Valid<WithdrawPreviewSubmitInput>,
) -> laravel::Result<Redirect> {
    let Some(wtrx) = session.get::<String>("wtrx") else {
        return Ok(redirect!(index));
    };

    let Some(wd) = Withdrawal::query()
        .filter(Withdrawal::trx.eq(&wtrx) & Withdrawal::user_id.eq(user.id) & Withdrawal::status.eq(0_i8))
        .latest(Withdrawal::id)
        .first()
        .await?
    else {
        return Ok(redirect!(index));
    };

    let method = match wd.method_id {
        Some(mid) => WithdrawMethod::find(mid).await?,
        None => None,
    };
    let specs = parse_dynamic_fields(method.as_ref().and_then(|m| m.user_data.as_deref()));

    let now_ts: Timestamp = laravel::now().into();
    let mut info_map = serde_json::Map::new();

    for (key, spec) in &specs {
        let is_required = spec.validation == "required";
        if spec.field_type == "file" {
            if let Some(uploaded) = form.files.remove(key) {
                let ext = uploaded.extension().unwrap_or("jpg");
                let filename = format!("{}_{}_{}.{ext}", now_ts.as_second(), wd.id, key);
                uploaded
                    .store_as("verify/withdraw", &filename)
                    .disk("assets_images")
                    .await?;
                info_map.insert(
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
            info_map.insert(
                key.clone(),
                serde_json::json!({
                    "field_name": val,
                    "type": spec.field_type,
                }),
            );
        }
    }

    let info_json = if info_map.is_empty() {
        None
    } else {
        Some(serde_json::Value::Object(info_map).to_string())
    };

    match submit_method_withdrawal(wd.id, user.id, info_json).await {
        Ok(_) => {
            session.forget("wtrx");
            Ok(redirect!(history).with("status", "Withdraw Request Successfully Send"))
        }
        Err(FinanceError::Framework(err)) => Err(err),
        Err(err) => {
            invalid!(fields => err.to_string());
        }
    }
}

pub async fn history(user: Authenticated<User>) -> laravel::Result<Page> {
    let methods = WithdrawMethod::query().get().await?;
    let method_map: HashMap<u64, String> = methods.into_iter().map(|m| (m.id, m.name)).collect();

    let withdrawals = Withdrawal::query()
        .filter(Withdrawal::user_id.eq(user.id) & Withdrawal::status.ne(0_i8))
        .latest(Withdrawal::id)
        .limit(50)
        .get()
        .await?;

    let logs: Vec<WithdrawalLogView> = withdrawals
        .into_iter()
        .map(|w| {
            let method_name = w
                .method_id
                .and_then(|id| method_map.get(&id).cloned())
                .unwrap_or_else(|| "Bank / USDT".to_string());
            WithdrawalLogView {
                id: w.id,
                trx: w.trx,
                amount: w.amount,
                charge: w.charge,
                rate: w.rate,
                final_amount: w.final_amount,
                after_charge: w.after_charge,
                currency: w.currency,
                method_name,
                withdraw_information: w.withdraw_information,
                status: w.status,
                admin_feedback: w.admin_feedback,
                created_at: w.created_at,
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
        "user/WithdrawHistory",
        props! {
            withdrawals => logs,
            curSym => cur_sym,
            curText => cur_text,
        },
    ))
}
