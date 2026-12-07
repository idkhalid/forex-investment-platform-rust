use laravel::model::{BelongsTo, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Deposit {
    pub id: u64,
    pub user_id: u64,
    pub plan_id: Option<u64>,
    pub method_code: i32,
    pub amount: Decimal,
    pub method_currency: String,
    #[default]
    pub charge: Decimal,
    #[default]
    pub rate: Decimal,
    #[default]
    pub final_amo: Decimal,
    pub detail: Option<String>,
    pub btc_amo: Option<String>,
    pub btc_wallet: Option<String>,
    pub trx: String,
    #[default]
    pub try_count: i32,
    #[default]
    pub status: i8,
    pub admin_feedback: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}
