use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::http::handlers::admin::gateways::build_dynamic_form_json;
use crate::models::{User, WithdrawMethod};

#[laravel::input]
#[validate(anyone)]
pub struct WithdrawMethodInput {
    #[validate(required, max_length(60))]
    pub name: String,
    #[validate(required, max_length(20))]
    pub currency: String,
    #[validate(required)]
    pub rate: String,
    #[serde(default)]
    pub delay: Option<String>,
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

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let methods = WithdrawMethod::query().order_by(WithdrawMethod::id.asc()).get().await?;

    Ok(inertia::render("admin/WithdrawMethods", props! { methods => methods }))
}

pub async fn store(_admin: Authenticated<User>, Valid(form): Valid<WithdrawMethodInput>) -> laravel::Result<Redirect> {
    let (rate, min_limit, max_limit, fixed_charge, percent_charge) = parse_numbers(&form)?;

    let mut image_name = None;
    if let Some(uploaded) = form.image {
        let now_ts: Timestamp = laravel::now().into();
        let ext = uploaded.extension().unwrap_or("jpg");
        let fname = format!("{}_wd.{ext}", now_ts.as_second());
        uploaded
            .store_as("withdraw/method", &fname)
            .disk("assets_images")
            .await?;
        image_name = Some(fname);
    }

    let user_data_json = build_dynamic_form_json(&form.field_names, &form.field_types, &form.field_validations);

    let method = create!(WithdrawMethod {
        name: form.name,
        image: image_name,
        min_limit,
        max_limit,
        delay: form.delay,
        fixed_charge,
        rate,
        percent_charge,
        currency: form.currency,
        user_data: Some(user_data_json),
        description: form.instruction,
        status: true,
    })
    .await?;

    Ok(redirect!(index).with("status", format!("{} has been added.", method.name)))
}

pub async fn update_method(
    _admin: Authenticated<User>,
    mut withdraw_method: WithdrawMethod,
    Valid(form): Valid<WithdrawMethodInput>,
) -> laravel::Result<Redirect> {
    let (rate, min_limit, max_limit, fixed_charge, percent_charge) = parse_numbers(&form)?;

    let mut image_name = withdraw_method.image.clone();
    if let Some(uploaded) = form.image {
        let now_ts: Timestamp = laravel::now().into();
        let ext = uploaded.extension().unwrap_or("jpg");
        let fname = format!("{}_{}.{ext}", now_ts.as_second(), withdraw_method.id);
        uploaded
            .store_as("withdraw/method", &fname)
            .disk("assets_images")
            .await?;
        image_name = Some(fname);
    }

    let user_data_json = if form.field_names.is_empty() {
        withdraw_method.user_data.clone().unwrap_or_else(|| "{}".to_string())
    } else {
        build_dynamic_form_json(&form.field_names, &form.field_types, &form.field_validations)
    };

    update!(withdraw_method {
        name: form.name,
        image: image_name,
        min_limit,
        max_limit,
        delay: form.delay,
        fixed_charge,
        rate,
        percent_charge,
        currency: form.currency,
        user_data: Some(user_data_json),
        description: form.instruction,
    })
    .await?;

    Ok(redirect!(index).with("status", format!("{} has been updated.", withdraw_method.name)))
}

pub async fn toggle(_admin: Authenticated<User>, mut withdraw_method: WithdrawMethod) -> laravel::Result<Redirect> {
    let next = !withdraw_method.status;
    update!(withdraw_method { status: next }).await?;

    let msg = if next {
        format!("{} has been activated.", withdraw_method.name)
    } else {
        format!("{} has been deactivated.", withdraw_method.name)
    };

    Ok(redirect!(index).with("status", msg))
}

fn parse_numbers(form: &WithdrawMethodInput) -> laravel::Result<(Decimal, Decimal, Decimal, Decimal, Decimal)> {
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
