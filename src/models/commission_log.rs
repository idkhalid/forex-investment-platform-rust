use laravel::model::model;
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct CommissionLog {
    pub id: u64,
    pub from_id: u64,
    pub to_id: u64,
    pub level: i32,
    #[default]
    pub commission_amount: Decimal,
    #[default]
    pub main_amo: Decimal,
    #[default]
    pub trx_amo: Decimal,
    #[default]
    pub percent: Decimal,
    pub title: Option<String>,
    #[column("type")]
    pub commission_type: Option<String>,
    pub trx: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
