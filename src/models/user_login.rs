use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct UserLogin {
    pub id: u64,
    pub user_id: u64,
    pub user_ip: Option<String>,
    pub location: Option<String>,
    pub browser: Option<String>,
    pub os: Option<String>,
    pub country: Option<String>,
    pub city: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
