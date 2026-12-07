use laravel::model::{BelongsTo, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{Plan, User};

#[model]
pub struct Invest {
    pub id: u64,
    pub user_id: u64,
    pub plan_id: u64,
    #[default]
    pub amount: Decimal,
    #[default]
    pub interest: Decimal,
    pub period: i32,
    pub hours: i32,
    pub time_name: String,
    #[default]
    pub return_rec_time: i32,
    pub next_time: Timestamp,
    pub last_time: Option<Timestamp>,
    #[default]
    pub status: bool,
    #[default]
    pub capital_status: bool,
    pub trx: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub plan: BelongsTo<Plan>,
}
