use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::models::{SupportAttachment, SupportMessage, SupportTicket, User};

#[laravel::input]
#[validate(anyone)]
pub struct AdminReplyInput {
    #[validate(required)]
    pub message: String,
    #[serde(default)]
    #[validate(max_items(5), each(mimes("png", "jpg", "jpeg", "pdf"), max_kilobytes(2048)))]
    pub attachments: Vec<UploadedFile>,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let tickets = SupportTicket::query()
        .latest(SupportTicket::id)
        .limit(100)
        .get()
        .await?;

    Ok(inertia::render("admin/Tickets", props! { tickets => tickets }))
}

pub async fn show(_admin: Authenticated<User>, ticket: SupportTicket) -> laravel::Result<Page> {
    let messages = SupportMessage::query()
        .filter(SupportMessage::supportticket_id.eq(ticket.id))
        .with(SupportMessage::attachments)
        .order_by(SupportMessage::id.asc())
        .get()
        .await?;

    Ok(inertia::render(
        "admin/TicketView",
        props! {
            ticket => ticket,
            messages => messages,
        },
    ))
}

pub async fn reply(
    admin: Authenticated<User>,
    mut ticket: SupportTicket,
    Valid(form): Valid<AdminReplyInput>,
) -> laravel::Result<Redirect> {
    let now_ts: Timestamp = laravel::now().into();
    update!(ticket {
        status: 1_i8,
        last_reply: Some(now_ts),
    })
    .await?;

    let msg = create!(SupportMessage {
        supportticket_id: ticket.id,
        admin_id: admin.id,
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

    Ok(redirect!(show, ticket.id).with("status", "Reply sent."))
}

pub async fn close(_admin: Authenticated<User>, mut ticket: SupportTicket) -> laravel::Result<Redirect> {
    update!(ticket { status: 3_i8 }).await?;

    Ok(redirect!(index).with("status", "Ticket closed."))
}
