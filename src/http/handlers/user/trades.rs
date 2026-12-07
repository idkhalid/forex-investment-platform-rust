use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::actions::trade::{
    TradeError, fetch_btc_usd_price, place_trade_order, settle_expired_trades,
};
use crate::models::{Transaksi, User};

#[laravel::input]
#[validate(anyone)]
pub struct PlaceTradeInput {
    #[validate(required)]
    pub coin: String,
    #[validate(required)]
    pub market: i8,
    #[validate(required)]
    pub gotime: String,
    #[validate(required)]
    pub amount: String,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let _ = settle_expired_trades(None).await;

    let trades = Transaksi::query()
        .filter(Transaksi::user_id.eq(user.id))
        .latest(Transaksi::id)
        .limit(15)
        .get()
        .await?;

    let current_price = fetch_btc_usd_price()
        .await
        .ok()
        .map(|p| p.to_string());

    Ok(inertia::render(
        "user/Trade",
        props! {
            trades => trades,
            currentPrice => current_price,
        },
    ))
}

pub async fn store(
    user: Authenticated<User>,
    Valid(form): Valid<PlaceTradeInput>,
) -> laravel::Result<Redirect> {
    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Trade amount must be greater than zero.");
    }

    let entry_price = match fetch_btc_usd_price().await {
        Ok(price) => price,
        Err(_) => {
            invalid!(amount => "Unable to fetch live BTC/USD market price.");
        }
    };

    match place_trade_order(
        user.id,
        &form.coin,
        form.market,
        &form.gotime,
        amount,
        entry_price,
    )
    .await
    {
        Ok(_) => Ok(redirect!(index).with("status", "Trade order placed.")),
        Err(TradeError::Framework(err)) => Err(err),
        Err(err) => {
            invalid!(amount => err.to_string());
        }
    }
}

pub async fn list(user: Authenticated<User>) -> laravel::Result<Json<Vec<Transaksi>>> {
    let _ = settle_expired_trades(None).await;

    let trades = Transaksi::query()
        .filter(Transaksi::user_id.eq(user.id))
        .latest(Transaksi::id)
        .limit(10)
        .get()
        .await?;

    Ok(Json(trades))
}
