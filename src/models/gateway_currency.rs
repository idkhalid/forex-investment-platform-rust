use laravel::model::model;
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct GatewayCurrency {
    pub id: u64,
    pub name: Option<String>,
    pub currency: String,
    pub symbol: String,
    pub method_code: i32,
    pub gateway_alias: Option<String>,
    #[default]
    pub min_amount: Decimal,
    #[default]
    pub max_amount: Decimal,
    #[default]
    pub percent_charge: Decimal,
    #[default]
    pub fixed_charge: Decimal,
    #[default]
    pub rate: Decimal,
    pub image: Option<String>,
    pub gateway_parameter: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
