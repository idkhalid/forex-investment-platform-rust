use laravel::model::{BelongsTo, HasMany, model};
use laravel::time::Timestamp;

use crate::models::{SupportMessage, User};

#[model]
pub struct SupportTicket {
    pub id: u64,
    pub user_id: Option<u64>,
    pub name: Option<String>,
    pub email: Option<String>,
    pub ticket: String,
    pub subject: String,
    #[default]
    pub status: i8,
    pub last_reply: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
    #[has_many(foreign_key = "supportticket_id")]
    pub messages: HasMany<SupportMessage>,
}
