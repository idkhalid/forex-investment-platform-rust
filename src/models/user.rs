use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Invest, Transaction, Transaksi};

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
pub struct UserRekening {
    #[serde(rename = "type", default)]
    pub rekening_type: String,
    #[serde(default)]
    pub number: String,
    #[serde(default)]
    pub name: String,
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub firstname: Option<String>,
    pub lastname: Option<String>,
    pub username: String,
    pub email: String,
    pub mobile: Option<String>,
    pub ref_by: Option<u64>,
    #[serde(skip)]
    pub password: PasswordHash,
    pub image: Option<String>,
    pub address: Option<String>,
    pub rekening: Option<String>,
    #[default]
    pub deposit_wallet: Decimal,
    #[default]
    pub interest_wallet: Decimal,
    #[default]
    pub balance_demo: Decimal,
    #[default]
    pub freelive: i32,
    #[default]
    pub status: bool,
    #[default]
    pub ev: bool,
    #[default]
    pub sv: bool,
    #[serde(skip)]
    pub ver_code: Option<String>,
    pub ver_code_send_at: Option<Timestamp>,
    #[default]
    pub ts: bool,
    #[default]
    pub tv: bool,
    #[default]
    pub is_admin: bool,
    #[serde(skip)]
    pub api_token: Option<String>,
    #[serde(skip)]
    pub tsc: Option<String>,
    pub provider: Option<String>,
    pub provider_id: Option<String>,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub invests: HasMany<Invest>,
    #[has_many]
    pub transactions: HasMany<Transaction>,
    #[has_many]
    pub trades: HasMany<Transaksi>,
}

impl User {
    pub fn full_name(&self) -> String {
        match (&self.firstname, &self.lastname) {
            (Some(first), Some(last)) => format!("{first} {last}"),
            (Some(first), None) => first.clone(),
            (None, Some(last)) => last.clone(),
            (None, None) => self.username.clone(),
        }
    }

    pub fn parsed_rekening(&self) -> Option<UserRekening> {
        let raw = self.rekening.as_deref()?.trim();
        if raw.is_empty() {
            return None;
        }
        let parsed: UserRekening = serde_json::from_str(raw).ok()?;
        if parsed.rekening_type.is_empty() && parsed.number.is_empty() && parsed.name.is_empty() {
            return None;
        }
        Some(parsed)
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        let username: String = fake.unique().user_name();
        create!(User {
            firstname: Some(fake.first_name()),
            lastname: Some(fake.last_name()),
            username,
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            ev: true,
            sv: true,
            password: "password",
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>).ev(false).sv(false))
    }

    pub fn banned(self) -> Self {
        self.state(|user, _| user.status(false))
    }

    pub fn admin(self) -> Self {
        self.state(|user, _| user.is_admin(true))
    }
}
