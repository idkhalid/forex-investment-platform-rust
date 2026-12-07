use laravel::model::model;
use laravel::time::{Timestamp, civil::Date};

#[model]
pub struct Holiday {
    pub id: u64,
    pub date: Option<Date>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
