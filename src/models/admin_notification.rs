use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct AdminNotification {
    pub id: u64,
    #[default]
    pub user_id: u64,
    pub title: Option<String>,
    #[default]
    pub read_status: bool,
    pub click_url: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
