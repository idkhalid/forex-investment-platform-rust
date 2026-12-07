use std::collections::HashMap;

use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{
    Frontend, GeneralSetting, Plan, Subscriber, SupportAttachment, SupportMessage, SupportTicket, TimeSetting, User,
};

#[laravel::input]
#[validate(anyone)]
pub struct SubscribeInput {
    #[transform(lowercase)]
    #[validate(required, email, max_length(191))]
    pub email: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct ContactInput {
    #[validate(required, max_length(191))]
    pub name: String,
    #[validate(required, email, max_length(191))]
    pub email: String,
    #[validate(required, max_length(100))]
    pub subject: String,
    #[validate(required)]
    pub message: String,
    #[serde(default)]
    #[validate(max_items(5), each(mimes("png", "jpg", "jpeg", "pdf"), max_kilobytes(2048)))]
    pub attachments: Vec<UploadedFile>,
}

#[laravel::input]
#[validate(anyone)]
pub struct PlanCalcInput {
    #[serde(rename = "planId")]
    pub plan_id: Option<u64>,
    #[serde(rename = "investAmount")]
    pub invest_amount: Option<String>,
}

#[derive(Serialize)]
struct PlanView {
    id: u64,
    name: String,
    minimum: Decimal,
    maximum: Decimal,
    fixed_amount: Decimal,
    interest: Decimal,
    interest_status: bool,
    times: i32,
    time_name: String,
    capital_back_status: bool,
    lifetime_status: bool,
    repeat_time: i32,
}

#[derive(Serialize, Deserialize, Default)]
struct BlogValue {
    #[serde(default)]
    title: String,
    #[serde(default)]
    description: String,
    #[serde(default)]
    image: String,
}

#[derive(Serialize)]
struct BlogItem {
    id: u64,
    slug: String,
    title: String,
    description: String,
    image: String,
}

#[derive(Serialize, Deserialize, Default)]
struct ContactElementValue {
    #[serde(default)]
    icon: String,
    #[serde(default)]
    title: String,
    #[serde(default)]
    content: String,
}

#[derive(Serialize, Deserialize, Default)]
struct LinkElementValue {
    #[serde(default)]
    title: String,
    #[serde(default)]
    content: String,
}

pub async fn show() -> laravel::Result<Page> {
    let plans = load_plan_views(Some(6)).await?;
    let settings = GeneralSetting::query().first().await?;
    let links = load_footer_links().await?;

    Ok(inertia::render(
        "Home",
        props! {
            plans => plans,
            sitename => settings.as_ref().and_then(|s| s.sitename.clone()).unwrap_or_else(|| "Auto Trading".to_string()),
            curSym => settings.as_ref().and_then(|s| s.cur_sym.clone()).unwrap_or_else(|| "Rp".to_string()),
            curText => settings.as_ref().and_then(|s| s.cur_text.clone()).unwrap_or_else(|| "IDR".to_string()),
            links => links,
        },
    ))
}

pub async fn subscribe(Valid(form): Valid<SubscribeInput>) -> laravel::Result<Redirect> {
    let exists = Subscriber::query()
        .filter(Subscriber::email.eq(&form.email))
        .first()
        .await?;

    if exists.is_none() {
        create!(Subscriber { email: form.email }).await?;
    }

    Ok(redirect!(show).with("status", "Subscribed to newsletter successfully."))
}

pub async fn contact() -> laravel::Result<Page> {
    let heading_row = Frontend::query()
        .filter(Frontend::data_keys.eq("contact.content"))
        .latest(Frontend::id)
        .first()
        .await?;

    let heading_json: serde_json::Value = heading_row
        .and_then(|r| r.data_values)
        .and_then(|v| serde_json::from_str(&v).ok())
        .unwrap_or_else(|| {
            serde_json::json!({
                "heading": "Contact With Us",
                "sub_heading": "If you have any questions or queries that are not answered on our website, please feel free to contact us. We will try to respond to you as soon as possible. Thank you so much.",
                "image": "5fce3861b2a1c1607350369.jpg"
            })
        });

    let elem_rows = Frontend::query()
        .filter(Frontend::data_keys.eq("contact.element"))
        .order_by(Frontend::id.asc())
        .get()
        .await?;

    let mut elements: Vec<ContactElementValue> = elem_rows
        .into_iter()
        .filter_map(|r| r.data_values)
        .filter_map(|v| serde_json::from_str(&v).ok())
        .collect();

    if elements.is_empty() {
        elements = vec![
            ContactElementValue {
                icon: "<i class=\"las la-phone\"></i>".to_string(),
                title: "Phone Number".to_string(),
                content: "+62 345 6789 1002".to_string(),
            },
            ContactElementValue {
                icon: "<i class=\"las la-envelope-open\"></i>".to_string(),
                title: "Email Address".to_string(),
                content: "info@autotrading.my.id".to_string(),
            },
            ContactElementValue {
                icon: "<i class=\"las la-map-marker\"></i>".to_string(),
                title: "Office Address".to_string(),
                content: "Jl. Lap Merpati 14, Jakarta Selatan".to_string(),
            },
        ];
    }

    Ok(inertia::render(
        "Contact",
        props! {
            contactContent => heading_json,
            contactElements => elements,
        },
    ))
}

pub async fn contact_submit(
    request_input: laravel::validation::ValidRequest<ContactInput>,
) -> laravel::Result<Redirect> {
    let (form, request) = request_input.into_parts();
    let auth_user = request.user::<User>().await?;
    let now_ts: Timestamp = laravel::now().into();
    let ticket_code = format!("{}", (now_ts.as_second().unsigned_abs() % 90_000_000) + 10_000_000);

    let ticket = create!(SupportTicket {
        user_id: auth_user.as_ref().map(|u| u.id),
        name: Some(form.name),
        email: Some(form.email),
        ticket: ticket_code.clone(),
        subject: form.subject,
        status: 0_i8,
        last_reply: Some(now_ts),
    })
    .await?;

    let msg = create!(SupportMessage {
        supportticket_id: ticket.id,
        admin_id: 0_u64,
        message: form.message,
    })
    .await?;

    for (idx, file) in form.attachments.into_iter().enumerate() {
        let ext = file.extension().unwrap_or("jpg");
        let filename = format!("{}_{}_{}.{ext}", now_ts.as_second(), msg.id, idx);
        file.store_as("support", &filename).disk("assets_images").await?;
        create!(SupportAttachment {
            support_message_id: msg.id,
            image: filename,
        })
        .await?;
    }

    if auth_user.is_some() {
        Ok(Redirect::to(format!("/ticket/view/{}", ticket.id)).with("status", "ticket created successfully!"))
    } else {
        Ok(redirect!(contact).with("status", "Your message has been submitted successfully!"))
    }
}

pub async fn blog() -> laravel::Result<Page> {
    let blogs = load_blogs(None).await?;
    Ok(inertia::render("Blog", props! { blogs => blogs }))
}

pub async fn blog_details(Params((_slug, id)): Params<(String, u64)>) -> laravel::Result<Page> {
    let row = Frontend::query()
        .filter(Frontend::id.eq(id) & Frontend::data_keys.eq("blog.element"))
        .first()
        .await?
        .or_abort(404)?;

    let val: BlogValue = row
        .data_values
        .as_deref()
        .and_then(|s| serde_json::from_str(s).ok())
        .unwrap_or_default();

    let post = BlogItem {
        id: row.id,
        slug: slugify(&val.title),
        title: val.title,
        description: val.description,
        image: val.image,
    };

    let recent: Vec<BlogItem> = load_blogs(Some(5))
        .await?
        .into_iter()
        .filter(|b| b.id != post.id)
        .take(4)
        .collect();

    Ok(inertia::render(
        "BlogDetails",
        props! {
            post => post,
            recentBlogs => recent,
        },
    ))
}

pub async fn plan(request: Request) -> laravel::Result<Response> {
    if request.user::<User>().await?.is_some() {
        return Ok(Redirect::to("/user/plan").into_response());
    }

    let plans = load_plan_views(None).await?;
    let settings = GeneralSetting::query().first().await?;

    Ok(inertia::render(
        "PublicPlans",
        props! {
            plans => plans,
            curSym => settings.as_ref().and_then(|s| s.cur_sym.clone()).unwrap_or_else(|| "Rp".to_string()),
            curText => settings.as_ref().and_then(|s| s.cur_text.clone()).unwrap_or_else(|| "IDR".to_string()),
        },
    )
    .into_response())
}

pub async fn plan_calculator(Valid(form): Valid<PlanCalcInput>) -> laravel::Result<Json<serde_json::Value>> {
    let Some(plan_id) = form.plan_id else {
        return Ok(Json(serde_json::json!({ "errors": "Please Select a Plan!" })));
    };
    let Some(amount_str) = form.invest_amount else {
        return Ok(Json(serde_json::json!({ "errors": "Please Enter Invest Amount!" })));
    };
    let Ok(amount) = amount_str.trim().parse::<Decimal>() else {
        return Ok(Json(serde_json::json!({ "errors": "Please Enter Invest Amount!" })));
    };
    if amount <= Decimal::from(0) {
        return Ok(Json(serde_json::json!({ "errors": "Please Enter Invest Amount!" })));
    }

    let Some(plan) = Plan::query()
        .filter(Plan::id.eq(plan_id) & Plan::status.eq(true))
        .first()
        .await?
    else {
        return Ok(Json(serde_json::json!({ "errors": "Invalid Plan!" })));
    };

    let gs = GeneralSetting::query().first().await?;
    let cur_text = gs.and_then(|s| s.cur_text).unwrap_or_else(|| "IDR".to_string());

    if plan.fixed_amount == Decimal::from(0) {
        if amount < plan.minimum {
            return Ok(Json(serde_json::json!({
                "errors": format!("Minimum Invest {} {}", plan.minimum, cur_text)
            })));
        }
        if amount > plan.maximum {
            return Ok(Json(serde_json::json!({
                "errors": format!("Maximum Invest {} {}", plan.maximum, cur_text)
            })));
        }
    } else if amount != plan.fixed_amount {
        return Ok(Json(serde_json::json!({
            "errors": format!("Fixed Invest amount {} {}", plan.fixed_amount, cur_text)
        })));
    }

    let interest_amount = if plan.interest_status {
        (&amount * &plan.interest / &Decimal::from(100)).round(2)
    } else {
        plan.interest.clone()
    };

    let time_name = TimeSetting::query()
        .filter(TimeSetting::time.eq(plan.times))
        .first()
        .await?
        .map(|t| t.name)
        .unwrap_or_else(|| "Hours".to_string());

    if !plan.lifetime_status {
        let rep = Decimal::from(plan.repeat_time);
        let mut total_money = (&interest_amount * &rep).round(2);
        let mut total_label = format!("{total_money} {cur_text}");
        if plan.capital_back_status {
            total_label.push_str("+Capital");
            total_money = (&total_money + &amount).round(2);
        }
        let net_profit = (&total_money - &amount).round(2);
        let desc = format!(
            "Return {interest_amount} {cur_text} Every {time_name} For {} {time_name}. Total {total_label}",
            plan.repeat_time
        );
        Ok(Json(serde_json::json!({
            "description": desc,
            "totalMoney": total_money.to_string(),
            "netProfit": net_profit.to_string(),
        })))
    } else {
        Ok(Json(serde_json::json!({
            "description": format!("Return {interest_amount} {cur_text} Every {time_name} For Lifetime")
        })))
    }
}

pub async fn link_details(Params((_slug, id)): Params<(String, u64)>) -> laravel::Result<Page> {
    let row = Frontend::query()
        .filter(Frontend::id.eq(id) & Frontend::data_keys.eq("links.element"))
        .first()
        .await?
        .or_abort(404)?;

    let val: LinkElementValue = row
        .data_values
        .as_deref()
        .and_then(|s| serde_json::from_str(s).ok())
        .unwrap_or_default();

    Ok(inertia::render(
        "LinkDetails",
        props! {
            title => val.title,
            content => val.content,
        },
    ))
}

async fn load_plan_views(limit: Option<u64>) -> laravel::Result<Vec<PlanView>> {
    let time_rows = TimeSetting::query().get().await?;
    let time_map: HashMap<i32, String> = time_rows.into_iter().map(|t| (t.time, t.name)).collect();

    let mut query = Plan::query().filter(Plan::status.eq(true)).order_by(Plan::id.asc());
    if let Some(lim) = limit {
        query = query.limit(lim);
    }
    let plans = query.get().await?;

    Ok(plans
        .into_iter()
        .map(|p| {
            let time_name = time_map
                .get(&p.times)
                .cloned()
                .unwrap_or_else(|| format!("{} Hours", p.times));
            PlanView {
                id: p.id,
                name: p.name,
                minimum: p.minimum,
                maximum: p.maximum,
                fixed_amount: p.fixed_amount,
                interest: p.interest,
                interest_status: p.interest_status,
                times: p.times,
                time_name,
                capital_back_status: p.capital_back_status,
                lifetime_status: p.lifetime_status,
                repeat_time: p.repeat_time,
            }
        })
        .collect())
}

async fn load_blogs(limit: Option<u64>) -> laravel::Result<Vec<BlogItem>> {
    let mut q = Frontend::query()
        .filter(Frontend::data_keys.eq("blog.element"))
        .latest(Frontend::id);
    if let Some(lim) = limit {
        q = q.limit(lim);
    }
    let rows = q.get().await?;

    Ok(rows
        .into_iter()
        .filter_map(|r| {
            let raw = r.data_values?;
            let val: BlogValue = serde_json::from_str(&raw).ok()?;
            Some(BlogItem {
                id: r.id,
                slug: slugify(&val.title),
                title: val.title,
                description: val.description,
                image: val.image,
            })
        })
        .collect())
}

async fn load_footer_links() -> laravel::Result<Vec<serde_json::Value>> {
    let rows = Frontend::query()
        .filter(Frontend::data_keys.eq("links.element"))
        .order_by(Frontend::id.asc())
        .get()
        .await?;

    Ok(rows
        .into_iter()
        .filter_map(|r| {
            let raw = r.data_values?;
            let val: LinkElementValue = serde_json::from_str(&raw).ok()?;
            Some(serde_json::json!({
                "id": r.id,
                "slug": slugify(&val.title),
                "title": val.title,
            }))
        })
        .collect())
}

fn slugify(input: &str) -> String {
    let s: String = input
        .to_lowercase()
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() { c } else { '-' })
        .collect();
    let trimmed = s
        .split('-')
        .filter(|part| !part.is_empty())
        .collect::<Vec<_>>()
        .join("-");
    if trimmed.is_empty() {
        "post".to_string()
    } else {
        trimmed
    }
}
