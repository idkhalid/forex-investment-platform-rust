use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct TimeSetting {
    pub id: u64,
    pub name: String,
    pub time: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
