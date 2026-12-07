use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage::{self, FileResponse};
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{Admin, SupportAttachment, SupportMessage, SupportTicket, User};

#[laravel::input]
#[validate(anyone)]
pub struct CreateTicketInput {
    #[serde(default)]
    #[validate(max_length(191))]
    pub name: Option<String>,
    #[serde(default)]
    #[validate(email, max_length(191))]
    pub email: Option<String>,
    #[validate(required, max_length(191))]
    pub subject: String,
    #[validate(required)]
    pub message: String,
    #[serde(default)]
    #[validate(max_items(5), each(mimes("png", "jpg", "jpeg", "pdf"), max_kilobytes(2048)))]
    pub attachments: Vec<UploadedFile>,
}

#[laravel::input]
#[validate(anyone)]
pub struct ReplyTicketInput {
    #[serde(default, alias = "replayTicket")]
    pub replay_ticket: Option<u8>,
    #[serde(default)]
    pub message: Option<String>,
    #[serde(default)]
    #[validate(max_items(5), each(mimes("png", "jpg", "jpeg", "pdf"), max_kilobytes(2048)))]
    pub attachments: Vec<UploadedFile>,
}

#[derive(Serialize)]
struct AttachmentView {
    id: u64,
    image: String,
}

#[derive(Serialize)]
struct MessageView {
    id: u64,
    admin_id: u64,
    author_name: String,
    message: String,
    created_at: Timestamp,
    attachments: Vec<AttachmentView>,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let tickets = SupportTicket::query()
        .filter(SupportTicket::user_id.eq(user.id))
        .latest(SupportTicket::id)
        .get()
        .await?;

    Ok(inertia::render("user/Tickets", props! { tickets => tickets }))
}

pub async fn create(_user: Authenticated<User>) -> Page {
    inertia::render("user/TicketCreate", props! {})
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<CreateTicketInput>) -> laravel::Result<Redirect> {
    let now_ts: Timestamp = laravel::now().into();
    let ticket_code = format!("{}", (now_ts.as_second().unsigned_abs() % 900_000) + 100_000);

    let name = form
        .name
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| user.full_name());
    let email = form
        .email
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| user.email.clone());

    let ticket = create!(SupportTicket {
        user_id: Some(user.id),
        name: Some(name),
        email: Some(email),
        ticket: ticket_code,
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

    save_attachments(msg.id, now_ts.as_second(), form.attachments).await?;

    Ok(redirect!(show, ticket.id).with("status", "ticket created successfully!"))
}

pub async fn show(user: Authenticated<User>, Params(identifier): Params<String>) -> laravel::Result<Page> {
    let ticket = find_user_ticket(user.id, &identifier).await?;

    let admins = Admin::query().get().await?;
    let admin_map: HashMap<u64, String> = admins.into_iter().map(|a| (a.id, a.name)).collect();

    let messages = SupportMessage::query()
        .filter(SupportMessage::supportticket_id.eq(ticket.id))
        .with(SupportMessage::attachments)
        .order_by(SupportMessage::id.desc())
        .get()
        .await?;

    let client_name = ticket.name.clone().unwrap_or_else(|| user.full_name());

    let msg_views: Vec<MessageView> = messages
        .into_iter()
        .map(|m| {
            let author_name = if m.admin_id == 0 {
                client_name.clone()
            } else {
                admin_map
                    .get(&m.admin_id)
                    .cloned()
                    .unwrap_or_else(|| "Support Admin".to_string())
            };
            let atts = m
                .attachments
                .iter()
                .map(|a| AttachmentView {
                    id: a.id,
                    image: a.image.clone(),
                })
                .collect();
            MessageView {
                id: m.id,
                admin_id: m.admin_id,
                author_name,
                message: m.message,
                created_at: m.created_at,
                attachments: atts,
            }
        })
        .collect();

    Ok(inertia::render(
        "user/TicketView",
        props! {
            ticket => ticket,
            messages => msg_views,
        },
    ))
}

pub async fn reply(
    user: Authenticated<User>,
    Params(identifier): Params<String>,
    Valid(form): Valid<ReplyTicketInput>,
) -> laravel::Result<Redirect> {
    let mut ticket = find_user_ticket(user.id, &identifier).await?;
    let now_ts: Timestamp = laravel::now().into();

    if form.replay_ticket == Some(2) {
        update!(ticket {
            status: 3_i8,
            last_reply: Some(now_ts),
        })
        .await?;
        return Ok(redirect!(show, ticket.id.to_string()).with("status", "Support ticket closed successfully!"));
    }

    let Some(msg_body) = form.message.map(|s| s.trim().to_string()).filter(|s| !s.is_empty()) else {
        invalid!(message => "The message field is required.");
    };

    update!(ticket {
        status: 2_i8,
        last_reply: Some(now_ts),
    })
    .await?;

    let msg = create!(SupportMessage {
        supportticket_id: ticket.id,
        admin_id: 0_u64,
        message: msg_body,
    })
    .await?;

    save_attachments(msg.id, now_ts.as_second(), form.attachments).await?;

    Ok(redirect!(show, ticket.id.to_string()).with("status", "Support ticket replied successfully!"))
}

pub async fn download(user: Authenticated<User>, Params(attachment_id): Params<u64>) -> laravel::Result<FileResponse> {
    let att = SupportAttachment::find_or_fail(attachment_id).await?;
    let msg = SupportMessage::find_or_fail(att.support_message_id).await?;
    let ticket = SupportTicket::find_or_fail(msg.supportticket_id).await?;

    if !user.is_admin {
        laravel::abort_unless(ticket.user_id == Some(user.id), 404)?;
    }

    storage::disk("assets_images")?.download(&format!("support/{}", att.image))
}

async fn find_user_ticket(user_id: u64, identifier: &str) -> laravel::Result<SupportTicket> {
    let ticket = if let Ok(id) = identifier.parse::<u64>() {
        match SupportTicket::find(id).await? {
            Some(t) => Some(t),
            None => {
                SupportTicket::query()
                    .filter(SupportTicket::ticket.eq(identifier))
                    .latest(SupportTicket::id)
                    .first()
                    .await?
            }
        }
    } else {
        SupportTicket::query()
            .filter(SupportTicket::ticket.eq(identifier))
            .latest(SupportTicket::id)
            .first()
            .await?
    };

    let ticket = ticket.or_abort(404)?;
    laravel::abort_unless(ticket.user_id == Some(user_id), 404)?;
    Ok(ticket)
}

async fn save_attachments(msg_id: u64, now_secs: i64, attachments: Vec<UploadedFile>) -> laravel::Result<()> {
    for (idx, file) in attachments.into_iter().enumerate() {
        let ext = file.extension().unwrap_or("jpg");
        let filename = format!("{now_secs}_{msg_id}_{idx}.{ext}");
        file.store_as("support", &filename).disk("assets_images").await?;
        create!(SupportAttachment {
            support_message_id: msg_id,
            image: filename,
        })
        .await?;
    }
    Ok(())
}
