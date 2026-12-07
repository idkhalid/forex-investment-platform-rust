use laravel::model::{BelongsTo, HasMany, model};
use laravel::time::Timestamp;

use crate::models::{SupportAttachment, SupportTicket};

#[model]
pub struct SupportMessage {
    pub id: u64,
    pub supportticket_id: u64,
    #[default]
    pub admin_id: u64,
    pub message: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to(foreign_key = "supportticket_id")]
    pub ticket: BelongsTo<SupportTicket>,
    #[has_many]
    pub attachments: HasMany<SupportAttachment>,
}
