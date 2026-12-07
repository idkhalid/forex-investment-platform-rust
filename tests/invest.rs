use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;
use laravel::time::ToSpan;

use app::actions::invest::process_interest_returns;
use app::models::{GeneralSetting, Holiday, Invest, Plan, Referral, Transaction, User};

#[laravel::test]
async fn user_can_purchase_plan_and_trigger_invest_commission(
    app: Application,
) -> laravel::Result<()> {
    create!(GeneralSetting {
        cur_text: Some("IDR".to_string()),
        invest_commission: true,
        invest_return_commission: true,
        off_day: Some("{}".to_string()),
    })
    .await?;

    create!(Referral {
        commission_type: "invest".to_string(),
        level: 1,
        percent: "10.00".parse::<Decimal>()?,
        status: true,
    })
    .await?;

    let upline = User::factory().create().await?;
    let investor = create!(User::factory() {
        ref_by: Some(upline.id),
        deposit_wallet: "1000.00".parse::<Decimal>()?,
    })
    .await?;

    let plan = create!(Plan::factory() {
        minimum: "100.00".parse::<Decimal>()?,
        maximum: "2000.00".parse::<Decimal>()?,
        interest: "5.00".parse::<Decimal>()?,
        interest_status: true,
        times: 24,
        repeat_time: 2,
        capital_back_status: true,
    })
    .await?;

    app.post("/user/plans")
        .acting_as(&investor)
        .form([
            ("plan_id", plan.id.to_string().as_str()),
            ("amount", "500.00"),
            ("wallet_type", "deposit_wallet"),
        ])
        .await
        .assert_redirect_to("/user/interest/log");

    let updated_investor = User::find_or_fail(investor.id).await?;
    assert_eq!(
        updated_investor.deposit_wallet,
        "500.00".parse::<Decimal>()?
    );

    let updated_upline = User::find_or_fail(upline.id).await?;
    assert_eq!(
        updated_upline.interest_wallet,
        "50.00".parse::<Decimal>()?
    );

    let invest = Invest::query()
        .filter(Invest::user_id.eq(investor.id))
        .first()
        .await?
        .expect("invest record should exist");
    assert_eq!(invest.interest, "25.00".parse::<Decimal>()?);
    assert!(invest.status);

    Ok(())
}

#[laravel::test]
async fn user_cannot_purchase_plan_with_insufficient_balance(
    app: Application,
) -> laravel::Result<()> {
    let user = create!(User::factory() {
        deposit_wallet: "50.00".parse::<Decimal>()?,
    })
    .await?;

    let plan = create!(Plan::factory() {
        minimum: "100.00".parse::<Decimal>()?,
        maximum: "1000.00".parse::<Decimal>()?,
    })
    .await?;

    app.post("/user/plans")
        .acting_as(&user)
        .form([
            ("plan_id", plan.id.to_string().as_str()),
            ("amount", "200.00"),
            ("wallet_type", "deposit_wallet"),
        ])
        .await
        .assert_redirect();

    let count = Invest::query()
        .filter(Invest::user_id.eq(user.id))
        .count()
        .await?;
    assert_eq!(count, 0);

    Ok(())
}

#[laravel::test]
async fn interest_payout_credits_wallet_and_returns_capital_on_completion(
    _app: Application,
) -> laravel::Result<()> {
    create!(GeneralSetting {
        cur_text: Some("IDR".to_string()),
        invest_return_commission: true,
        off_day: Some("{}".to_string()),
    })
    .await?;

    create!(Referral {
        commission_type: "interest".to_string(),
        level: 1,
        percent: "10.00".parse::<Decimal>()?,
        status: true,
    })
    .await?;

    let upline = User::factory().create().await?;
    let investor = create!(User::factory() {
        ref_by: Some(upline.id),
    })
    .await?;
    let plan = Plan::factory().create().await?;

    let invest = create!(Invest {
        user_id: investor.id,
        plan_id: plan.id,
        amount: "500.00".parse::<Decimal>()?,
        interest: "25.00".parse::<Decimal>()?,
        period: 1,
        hours: 24,
        time_name: "Day".to_string(),
        next_time: laravel::now().minus(1.hours()),
        status: true,
        capital_status: true,
        trx: Some("TESTTRX12345".to_string()),
    })
    .await?;

    let processed = process_interest_returns().await?;
    assert_eq!(processed, 1);

    let updated_investor = User::find_or_fail(investor.id).await?;
    assert_eq!(
        updated_investor.interest_wallet,
        "525.00".parse::<Decimal>()?
    );

    let updated_upline = User::find_or_fail(upline.id).await?;
    assert_eq!(
        updated_upline.interest_wallet,
        "2.50".parse::<Decimal>()?
    );

    let updated_invest = Invest::find_or_fail(invest.id).await?;
    assert!(!updated_invest.status);
    assert_eq!(updated_invest.return_rec_time, 1);

    let trx_count = Transaction::query()
        .filter(Transaction::user_id.eq(investor.id))
        .count()
        .await?;
    assert_eq!(trx_count, 2);

    Ok(())
}

#[laravel::test]
async fn interest_payout_skips_holiday_dates(_app: Application) -> laravel::Result<()> {
    create!(GeneralSetting {
        cur_text: Some("IDR".to_string()),
        off_day: Some("{}".to_string()),
    })
    .await?;

    create!(Holiday {
        date: Some(laravel::now().date()),
    })
    .await?;

    let investor = User::factory().create().await?;
    let plan = Plan::factory().create().await?;
    let invest = create!(Invest {
        user_id: investor.id,
        plan_id: plan.id,
        amount: "200.00".parse::<Decimal>()?,
        interest: "10.00".parse::<Decimal>()?,
        period: 5,
        hours: 24,
        time_name: "Day".to_string(),
        next_time: laravel::now().minus(1.hours()),
        status: true,
        capital_status: true,
    })
    .await?;

    let processed = process_interest_returns().await?;
    assert_eq!(processed, 0);

    let mut unchanged = Invest::find_or_fail(invest.id).await?;
    assert!(unchanged.status);
    assert_eq!(unchanged.return_rec_time, 0);

    update!(unchanged { status: false }).await?;

    Ok(())
}
