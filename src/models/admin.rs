use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
#[derive(Authenticatable)]
pub struct Admin {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub username: String,
    pub email_verified_at: Option<Timestamp>,
    pub image: Option<String>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Admin)]
pub struct AdminFactory;

impl AdminFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Admin> {
        create!(Admin {
            name: fake.name(),
            email: fake.unique().email(),
            username: fake.unique().user_name(),
            email_verified_at: laravel::now(),
            password: "password",
        })
    }
}
