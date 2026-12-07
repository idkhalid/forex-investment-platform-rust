use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::SupportMessage;

#[model]
pub struct SupportAttachment {
    pub id: u64,
    pub support_message_id: u64,
    pub image: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub support_message: BelongsTo<SupportMessage>,
}
