use laravel::db::seeder;
use laravel::model::create;
use laravel::numeric::Decimal;

use crate::models::{Admin, GeneralSetting, Plan, Referral, TimeSetting, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    create!(Admin::factory() {
        name: "Super Admin",
        username: "admin",
        email: "admin@autotrading.my.id",
        password: "password",
    })
    .await?;

    create!(User::factory() {
        firstname: Some("Super".to_string()),
        lastname: Some("Admin".to_string()),
        username: "admin",
        email: "admin@autotrading.my.id",
        is_admin: true,
        balance_demo: "1000.00".parse::<Decimal>()?,
    })
    .await?;

    create!(User::factory() {
        firstname: Some("Test".to_string()),
        lastname: Some("User".to_string()),
        username: "testuser",
        email: "test@example.com",
        deposit_wallet: "5000.00".parse::<Decimal>()?,
        balance_demo: "1000.00".parse::<Decimal>()?,
    })
    .await?;

    create!(GeneralSetting {
        sitename: Some("Auto Trading".to_string()),
        cur_text: Some("IDR".to_string()),
        cur_sym: Some("Rp".to_string()),
        email_from: Some("do-not-reply@autotrading.my.id".to_string()),
        base_color: Some("CCA354".to_string()),
        secondary_color: Some("000000".to_string()),
        active_template: Some("cork".to_string()),
        registration: true,
        deposit_commission: true,
        invest_commission: true,
        invest_return_commission: true,
        b_transfer: true,
        f_charge: "2.00".parse::<Decimal>()?,
        p_charge: "3.00".parse::<Decimal>()?,
        balance_demo: "1000.00".parse::<Decimal>()?,
        off_day: Some(r#"{}"#.to_string()),
    })
    .await?;

    for (name, time) in [("Hour", 1), ("Day", 24), ("Week", 168), ("Month", 720)] {
        create!(TimeSetting { name, time }).await?;
    }

    create!(Plan {
        name: "Starter Plan",
        minimum: "100.00".parse::<Decimal>()?,
        maximum: "1000.00".parse::<Decimal>()?,
        fixed_amount: "0.00".parse::<Decimal>()?,
        interest: "5.00".parse::<Decimal>()?,
        interest_status: true,
        times: 24,
        status: true,
        featured: false,
        capital_back_status: true,
        lifetime_status: false,
        repeat_time: 10,
    })
    .await?;

    create!(Plan {
        name: "Silver Plan",
        minimum: "1000.00".parse::<Decimal>()?,
        maximum: "10000.00".parse::<Decimal>()?,
        fixed_amount: "0.00".parse::<Decimal>()?,
        interest: "7.50".parse::<Decimal>()?,
        interest_status: true,
        times: 24,
        status: true,
        featured: true,
        capital_back_status: true,
        lifetime_status: false,
        repeat_time: 14,
    })
    .await?;

    create!(Plan {
        name: "Gold Lifetime",
        minimum: "0.00".parse::<Decimal>()?,
        maximum: "0.00".parse::<Decimal>()?,
        fixed_amount: "5000.00".parse::<Decimal>()?,
        interest: "3.00".parse::<Decimal>()?,
        interest_status: true,
        times: 24,
        status: true,
        featured: false,
        capital_back_status: false,
        lifetime_status: true,
        repeat_time: 0,
    })
    .await?;

    for commission_type in ["deposit", "invest", "interest"] {
        for (level, pct) in [(1, "5.00"), (2, "3.00"), (3, "1.00")] {
            create!(Referral {
                commission_type,
                level,
                percent: pct.parse::<Decimal>()?,
                status: true,
            })
            .await?;
        }
    }

    Ok(())
}
