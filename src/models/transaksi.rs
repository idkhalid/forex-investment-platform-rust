use laravel::model::{BelongsTo, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Transaksi {
    pub id: u64,
    pub user_id: u64,
    pub amount: Decimal,
    pub coin: String,
    pub ratestake: Decimal,
    pub endrate: Option<Decimal>,
    #[default]
    pub status: i8,
    pub stakestart: Timestamp,
    pub dateend: Timestamp,
    pub gotime: String,
    #[default]
    pub market: i8,
    #[default]
    pub winlose: i8,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}
