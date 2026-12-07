use laravel::model::model;
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct WithdrawMethod {
    pub id: u64,
    pub name: String,
    pub image: Option<String>,
    #[default]
    pub min_limit: Decimal,
    #[default]
    pub max_limit: Decimal,
    pub delay: Option<String>,
    #[default]
    pub fixed_charge: Decimal,
    #[default]
    pub rate: Decimal,
    #[default]
    pub percent_charge: Decimal,
    pub currency: String,
    pub user_data: Option<String>,
    pub description: Option<String>,
    #[default]
    pub status: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
