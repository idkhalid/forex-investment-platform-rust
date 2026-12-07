use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Frontend {
    pub id: u64,
    pub data_keys: String,
    pub data_values: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
