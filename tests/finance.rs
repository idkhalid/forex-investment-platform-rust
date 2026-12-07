use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

use app::models::{
    Deposit, GatewayCurrency, GeneralSetting, Referral, User, WithdrawMethod, Withdrawal,
};

#[laravel::test]
async fn deposit_request_and_admin_approval_credits_wallet_and_commission(
    app: Application,
) -> laravel::Result<()> {
    create!(GeneralSetting {
        deposit_commission: true,
        b_transfer: true,
    })
    .await?;

    create!(Referral {
        commission_type: "deposit".to_string(),
        level: 1,
        percent: "5.00".parse::<Decimal>()?,
        status: true,
    })
    .await?;

    let gc = create!(GatewayCurrency {
        name: Some("Bank Transfer".to_string()),
        currency: "IDR".to_string(),
        symbol: "Rp".to_string(),
        method_code: 1001,
        min_amount: "50.00".parse::<Decimal>()?,
        max_amount: "5000.00".parse::<Decimal>()?,
        percent_charge: "0.00".parse::<Decimal>()?,
        fixed_charge: "0.00".parse::<Decimal>()?,
        rate: "1.00".parse::<Decimal>()?,
    })
    .await?;

    let upline = User::factory().create().await?;
    let user = create!(User::factory() {
        ref_by: Some(upline.id),
    })
    .await?;
    let admin = User::factory().admin().create().await?;

    app.post("/user/deposit")
        .acting_as(&user)
        .form([
            ("gateway_currency_id", gc.id.to_string().as_str()),
            ("amount", "1000.00"),
            ("detail", "BCA Ref #9988"),
        ])
        .await
        .assert_redirect_to("/user/deposit/history");

    let deposit = Deposit::query()
        .filter(Deposit::user_id.eq(user.id))
        .first()
        .await?
        .expect("deposit should exist");
    assert_eq!(deposit.status, 2);

    app.post(format!("/admin/deposits/{}/approve", deposit.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/deposits");

    let updated_user = User::find_or_fail(user.id).await?;
    assert_eq!(updated_user.deposit_wallet, "1000.00".parse::<Decimal>()?);

    let updated_upline = User::find_or_fail(upline.id).await?;
    assert_eq!(
        updated_upline.interest_wallet,
        "50.00".parse::<Decimal>()?
    );

    Ok(())
}

#[laravel::test]
async fn withdrawal_deducts_interest_wallet_and_rejection_refunds(
    app: Application,
) -> laravel::Result<()> {
    let method = create!(WithdrawMethod {
        name: "USDT TRC20".to_string(),
        min_limit: "20.00".parse::<Decimal>()?,
        max_limit: "5000.00".parse::<Decimal>()?,
        fixed_charge: "2.00".parse::<Decimal>()?,
        percent_charge: "0.00".parse::<Decimal>()?,
        rate: "1.00".parse::<Decimal>()?,
        currency: "USDT".to_string(),
        status: true,
    })
    .await?;

    let user = create!(User::factory() {
        interest_wallet: "500.00".parse::<Decimal>()?,
    })
    .await?;
    let admin = User::factory().admin().create().await?;

    app.post("/user/withdraw")
        .acting_as(&user)
        .form([
            ("method_id", method.id.to_string().as_str()),
            ("amount", "100.00"),
            ("withdraw_information", "TRC20: TTestWallet123"),
        ])
        .await
        .assert_redirect_to("/user/withdraw/history");

    let after_req = User::find_or_fail(user.id).await?;
    assert_eq!(after_req.interest_wallet, "400.00".parse::<Decimal>()?);

    let withdrawal = Withdrawal::query()
        .filter(Withdrawal::user_id.eq(user.id))
        .first()
        .await?
        .expect("withdrawal should exist");

    app.post(format!("/admin/withdrawals/{}/reject", withdrawal.id))
        .acting_as(&admin)
        .form([("feedback", "Invalid wallet address")])
        .await
        .assert_redirect_to("/admin/withdrawals");

    let after_reject = User::find_or_fail(user.id).await?;
    assert_eq!(after_reject.interest_wallet, "500.00".parse::<Decimal>()?);

    Ok(())
}

#[laravel::test]
async fn user_can_transfer_balance_to_another_user(app: Application) -> laravel::Result<()> {
    create!(GeneralSetting {
        b_transfer: true,
        f_charge: "2.00".parse::<Decimal>()?,
        p_charge: "3.00".parse::<Decimal>()?,
    })
    .await?;

    let sender = create!(User::factory() {
        deposit_wallet: "500.00".parse::<Decimal>()?,
    })
    .await?;
    let recipient = create!(User::factory() {
        username: "receiver1".to_string(),
        deposit_wallet: "10.00".parse::<Decimal>()?,
    })
    .await?;

    app.post("/user/transfer-balance")
        .acting_as(&sender)
        .form([("username", "receiver1"), ("amount", "100.00")])
        .await
        .assert_redirect_to("/user/transfer-balance");

    let updated_sender = User::find_or_fail(sender.id).await?;
    assert_eq!(updated_sender.deposit_wallet, "395.00".parse::<Decimal>()?);

    let updated_recipient = User::find_or_fail(recipient.id).await?;
    assert_eq!(
        updated_recipient.deposit_wallet,
        "110.00".parse::<Decimal>()?
    );

    Ok(())
}
