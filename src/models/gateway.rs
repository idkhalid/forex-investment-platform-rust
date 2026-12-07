use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Gateway {
    pub id: u64,
    pub code: i32,
    pub alias: String,
    pub image: Option<String>,
    pub name: String,
    #[default]
    pub status: bool,
    pub parameters: Option<String>,
    pub supported_currencies: Option<String>,
    #[default]
    pub crypto: bool,
    pub extra: Option<String>,
    pub description: Option<String>,
    pub input_form: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
