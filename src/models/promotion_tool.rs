use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct PromotionTool {
    pub id: u64,
    pub name: String,
    pub banner: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
