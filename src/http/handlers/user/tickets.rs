use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::actions::trx::generate_trx;
use crate::models::{SupportMessage, SupportTicket, User};

#[laravel::input]
#[validate(anyone)]
pub struct CreateTicketInput {
    #[validate(required, max_length(191))]
    pub subject: String,
    #[validate(required)]
    pub message: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct ReplyTicketInput {
    #[validate(required)]
    pub message: String,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let tickets = SupportTicket::query()
        .filter(SupportTicket::user_id.eq(user.id))
        .latest(SupportTicket::id)
        .get()
        .await?;

    Ok(inertia::render(
        "user/Tickets",
        props! { tickets => tickets },
    ))
}

pub async fn store(
    user: Authenticated<User>,
    Valid(form): Valid<CreateTicketInput>,
) -> laravel::Result<Redirect> {
    let now_ts: Timestamp = laravel::now().into();
    let ticket_code = generate_trx();

    let ticket = create!(SupportTicket {
        user_id: Some(user.id),
        name: Some(user.full_name()),
        email: Some(user.email.clone()),
        ticket: ticket_code,
        subject: form.subject,
        status: 0_i8,
        last_reply: Some(now_ts),
    })
    .await?;

    create!(SupportMessage {
        supportticket_id: ticket.id,
        admin_id: 0_u64,
        message: form.message,
    })
    .await?;

    Ok(redirect!(show, ticket.id).with("status", "Support ticket opened."))
}

pub async fn show(user: Authenticated<User>, ticket: SupportTicket) -> laravel::Result<Page> {
    laravel::abort_unless(ticket.user_id == Some(user.id), 404)?;

    let messages = SupportMessage::query()
        .filter(SupportMessage::supportticket_id.eq(ticket.id))
        .order_by(SupportMessage::id.asc())
        .get()
        .await?;

    Ok(inertia::render(
        "user/TicketView",
        props! {
            ticket => ticket,
            messages => messages,
        },
    ))
}

pub async fn reply(
    user: Authenticated<User>,
    mut ticket: SupportTicket,
    Valid(form): Valid<ReplyTicketInput>,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(ticket.user_id == Some(user.id), 404)?;

    let now_ts: Timestamp = laravel::now().into();
    update!(ticket {
        status: 2_i8,
        last_reply: Some(now_ts),
    })
    .await?;

    create!(SupportMessage {
        supportticket_id: ticket.id,
        admin_id: 0_u64,
        message: form.message,
    })
    .await?;

    Ok(redirect!(show, ticket.id).with("status", "Reply sent."))
}
