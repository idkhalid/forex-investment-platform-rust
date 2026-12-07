use laravel::db;
use laravel::http::client;
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::Dates;
use laravel::time::{Timestamp, ToSpan};
use serde::Deserialize;

use crate::actions::trx::generate_trx;
use crate::models::{Transaction, Transaksi, User};

pub const SUPPORTED_COINS: &[&str] = &[
    "BTCUSD", "BTCETH", "BTCLTC", "DOGEUSD", "BCDUSD", "BCHUSD", "BTGUSD", "DASHUSD", "XLMUSD", "XRPUSD", "BNBUSD",
    "EURUSD", "EURGBP", "EURJPY", "USDJPY", "USDCAD", "GBPUSD", "GBPJPY", "AUDUSD",
];

#[derive(Debug, thiserror::Error)]
pub enum TradeError {
    #[error("Unsupported trading pair.")]
    UnsupportedCoin,
    #[error("Invalid trade duration.")]
    InvalidDuration,
    #[error("Invalid market direction.")]
    InvalidMarket,
    #[error("Insufficient demo balance.")]
    InsufficientBalance,
    #[error("Unable to fetch live market price.")]
    PriceUnavailable,
    #[error("{0}")]
    Framework(laravel::Error),
}

impl From<laravel::Error> for TradeError {
    fn from(err: laravel::Error) -> Self {
        Self::Framework(err)
    }
}

#[derive(Deserialize)]
struct CoinloreTicker {
    price_usd: String,
}

pub fn duration_seconds(gotime: &str) -> Option<i64> {
    match gotime {
        "30s" => Some(30),
        "1m" => Some(60),
        "2m" => Some(120),
        "3m" => Some(180),
        "5m" => Some(300),
        "10m" => Some(600),
        "1h" => Some(3600),
        "1d" => Some(86_400),
        "1w" => Some(604_800),
        "1mo" | "1M" => Some(2_592_000),
        _ => None,
    }
}

pub async fn fetch_btc_usd_price() -> Result<Decimal, TradeError> {
    let response = client::get("https://api.coinlore.net/api/ticker/?id=90")
        .await
        .map_err(|_| TradeError::PriceUnavailable)?;

    if !response.successful() {
        return Err(TradeError::PriceUnavailable);
    }

    let tickers: Vec<CoinloreTicker> = response.json().map_err(|_| TradeError::PriceUnavailable)?;
    let first = tickers.first().ok_or(TradeError::PriceUnavailable)?;
    first
        .price_usd
        .parse::<Decimal>()
        .map_err(|_| TradeError::PriceUnavailable)
}

pub async fn place_trade_order(
    user_id: u64,
    coin: &str,
    market: i8,
    gotime: &str,
    amount: Decimal,
    entry_price: Decimal,
) -> Result<Transaksi, TradeError> {
    let normalized_coin = coin.trim().to_uppercase();
    if !SUPPORTED_COINS.contains(&normalized_coin.as_str()) {
        return Err(TradeError::UnsupportedCoin);
    }
    if market != 0 && market != 1 {
        return Err(TradeError::InvalidMarket);
    }
    let secs = duration_seconds(gotime).ok_or(TradeError::InvalidDuration)?;

    let user = User::find_or_fail(user_id).await?;
    if amount > user.balance_demo {
        return Err(TradeError::InsufficientBalance);
    }

    let now = laravel::now();
    let stakestart: Timestamp = now.clone().into();
    let dateend: Timestamp = now.plus(secs.seconds()).into();
    let new_balance = (&user.balance_demo - &amount).round(8);

    db::transaction(async |tx| {
        db::query!(tx, "UPDATE users SET balance_demo = {new_balance} WHERE id = {user_id}")
            .update()
            .await?;

        Ok::<_, laravel::Error>(())
    })
    .await?;

    let direction = if market == 0 { "Buy" } else { "Sell" };
    create!(Transaction {
        user_id,
        amount: amount.clone(),
        charge: Decimal::from(0),
        post_balance: new_balance,
        trx_type: "-".to_string(),
        trx: generate_trx(),
        wallet_type: "balance_demo".to_string(),
        details: Some(format!("Trade {normalized_coin} ({direction} {gotime})")),
    })
    .await?;

    let trade = create!(Transaksi {
        user_id,
        amount,
        coin: normalized_coin,
        ratestake: entry_price,
        endrate: None,
        status: 0,
        stakestart,
        dateend,
        gotime: gotime.to_string(),
        market,
        winlose: 0,
    })
    .await?;

    Ok(trade)
}

pub async fn settle_expired_trades(exit_price_override: Option<Decimal>) -> laravel::Result<u64> {
    let now_ts: Timestamp = laravel::now().into();
    let pending_trades = Transaksi::query()
        .filter(Transaksi::status.eq(0_i8) & Transaksi::dateend.le(now_ts))
        .get()
        .await?;

    if pending_trades.is_empty() {
        return Ok(0);
    }

    let exit_price = match exit_price_override {
        Some(price) => price,
        None => match fetch_btc_usd_price().await {
            Ok(price) => price,
            Err(_) => return Ok(0),
        },
    };

    let mut settled = 0_u64;

    for mut trade in pending_trades {
        let won = if trade.market == 0 {
            exit_price > trade.ratestake
        } else {
            exit_price < trade.ratestake
        };

        let winlose = if won { 1_i8 } else { 0_i8 };
        update!(trade {
            status: 1_i8,
            endrate: Some(exit_price.clone()),
            winlose,
        })
        .await?;

        if won && let Some(user) = User::find(trade.user_id).await? {
            let payout = (&trade.amount * &Decimal::from(2)).round(8);
            let new_balance = (&user.balance_demo + &payout).round(8);

            db::transaction(async |tx| {
                let uid = user.id;
                db::query!(tx, "UPDATE users SET balance_demo = {new_balance} WHERE id = {uid}")
                    .update()
                    .await?;

                Ok::<_, laravel::Error>(())
            })
            .await?;

            create!(Transaction {
                user_id: user.id,
                amount: payout,
                charge: Decimal::from(0),
                post_balance: new_balance,
                trx_type: "+".to_string(),
                trx: generate_trx(),
                wallet_type: "balance_demo".to_string(),
                details: Some(format!("Trade Win Payout ({})", trade.coin)),
            })
            .await?;
        }

        settled += 1;
    }

    Ok(settled)
}
