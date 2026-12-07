use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::Invest;

#[model]
pub struct Plan {
    pub id: u64,
    pub name: String,
    #[default]
    pub minimum: Decimal,
    #[default]
    pub maximum: Decimal,
    #[default]
    pub fixed_amount: Decimal,
    #[default]
    pub interest: Decimal,
    #[default]
    pub interest_status: bool,
    pub times: i32,
    #[default]
    pub status: bool,
    #[default]
    pub featured: bool,
    #[default]
    pub capital_back_status: bool,
    #[default]
    pub lifetime_status: bool,
    #[default]
    pub repeat_time: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub invests: HasMany<Invest>,
}

#[factory(Plan)]
pub struct PlanFactory;

impl PlanFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Plan> {
        create!(Plan {
            name: format!("{} Plan", fake.word()),
            minimum: "100.00".parse::<Decimal>().unwrap(),
            maximum: "10000.00".parse::<Decimal>().unwrap(),
            interest: "5.00".parse::<Decimal>().unwrap(),
            interest_status: true,
            times: 24,
            status: true,
            capital_back_status: true,
            repeat_time: 10,
        })
    }
}
