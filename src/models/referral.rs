use laravel::model::model;
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct Referral {
    pub id: u64,
    pub commission_type: String,
    pub level: i32,
    pub percent: Decimal,
    #[default]
    pub status: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
