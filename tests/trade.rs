use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;
use laravel::time::{Timestamp, ToSpan};

use app::actions::trade::{TradeError, place_trade_order, settle_expired_trades};
use app::models::{Transaksi, User};

#[laravel::test]
async fn user_can_place_demo_trade_and_deduct_balance(_app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        balance_demo: "1000.00".parse::<Decimal>()?,
    })
    .await?;

    let trade = place_trade_order(
        user.id,
        "BTCUSD",
        0,
        "1m",
        "250.00".parse::<Decimal>()?,
        "95000.00".parse::<Decimal>()?,
    )
    .await
    .expect("trade should succeed");

    assert_eq!(trade.status, 0);
    assert_eq!(trade.coin, "BTCUSD");

    let updated_user = User::find_or_fail(user.id).await?;
    assert_eq!(updated_user.balance_demo, "750.00".parse::<Decimal>()?);

    Ok(())
}

#[laravel::test]
async fn trade_fails_when_demo_balance_is_insufficient(_app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        balance_demo: "50.00".parse::<Decimal>()?,
    })
    .await?;

    let err = place_trade_order(
        user.id,
        "BTCUSD",
        0,
        "1m",
        "100.00".parse::<Decimal>()?,
        "95000.00".parse::<Decimal>()?,
    )
    .await
    .expect_err("trade should fail with insufficient balance");

    assert!(matches!(err, TradeError::InsufficientBalance));

    Ok(())
}

#[laravel::test]
async fn expired_trades_settle_fairly_and_credit_winning_payout(
    _app: Application,
) -> laravel::Result<()> {
    let winner = create!(User::factory() {
        balance_demo: "800.00".parse::<Decimal>()?,
    })
    .await?;
    let loser = create!(User::factory() {
        balance_demo: "800.00".parse::<Decimal>()?,
    })
    .await?;

    let past: Timestamp = laravel::now().minus(5.minutes()).into();

    let win_order = create!(Transaksi {
        user_id: winner.id,
        amount: "200.00".parse::<Decimal>()?,
        coin: "BTCUSD".to_string(),
        ratestake: "90000.00".parse::<Decimal>()?,
        endrate: None,
        status: 0,
        stakestart: past,
        dateend: past,
        gotime: "1m".to_string(),
        market: 0,
        winlose: 0,
    })
    .await?;

    let lose_order = create!(Transaksi {
        user_id: loser.id,
        amount: "200.00".parse::<Decimal>()?,
        coin: "BTCUSD".to_string(),
        ratestake: "90000.00".parse::<Decimal>()?,
        endrate: None,
        status: 0,
        stakestart: past,
        dateend: past,
        gotime: "1m".to_string(),
        market: 1,
        winlose: 0,
    })
    .await?;

    let settled = settle_expired_trades(Some("91000.00".parse::<Decimal>()?)).await?;
    assert_eq!(settled, 2);

    let updated_win = Transaksi::find_or_fail(win_order.id).await?;
    assert_eq!(updated_win.status, 1);
    assert_eq!(updated_win.winlose, 1);

    let updated_lose = Transaksi::find_or_fail(lose_order.id).await?;
    assert_eq!(updated_lose.status, 1);
    assert_eq!(updated_lose.winlose, 0);

    let updated_winner = User::find_or_fail(winner.id).await?;
    assert_eq!(updated_winner.balance_demo, "1200.00".parse::<Decimal>()?);

    let updated_loser = User::find_or_fail(loser.id).await?;
    assert_eq!(updated_loser.balance_demo, "800.00".parse::<Decimal>()?);

    Ok(())
}
