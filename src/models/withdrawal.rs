use laravel::model::{BelongsTo, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{User, WithdrawMethod};

#[model]
pub struct Withdrawal {
    pub id: u64,
    pub method_id: Option<u64>,
    pub user_id: u64,
    pub amount: Decimal,
    pub currency: String,
    #[default]
    pub rate: Decimal,
    #[default]
    pub charge: Decimal,
    pub trx: String,
    #[default]
    pub final_amount: Decimal,
    #[default]
    pub after_charge: Decimal,
    pub withdraw_information: Option<String>,
    #[default]
    pub status: i8,
    pub admin_feedback: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub method: BelongsTo<Option<WithdrawMethod>>,
}
