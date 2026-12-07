use laravel::model::{BelongsTo, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Transaction {
    pub id: u64,
    pub user_id: u64,
    #[default]
    pub amount: Decimal,
    #[default]
    pub charge: Decimal,
    #[default]
    pub post_balance: Decimal,
    pub trx_type: String,
    pub trx: String,
    pub wallet_type: String,
    pub details: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}
