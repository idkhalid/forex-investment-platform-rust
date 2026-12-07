use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::actions::trade::{
    SUPPORTED_COINS, TradeError, fetch_btc_usd_price, place_trade_order, settle_expired_trades,
};
use crate::models::{Transaksi, User};

#[laravel::query]
pub struct TradeQuery {
    #[default]
    pub cr: Option<String>,
}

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

pub async fn index(user: Authenticated<User>, Query(query): Query<TradeQuery>) -> laravel::Result<Page> {
    let _ = settle_expired_trades(None).await;

    let selected_coin = query
        .cr
        .as_deref()
        .map(|s| s.trim().to_uppercase())
        .filter(|c| SUPPORTED_COINS.contains(&c.as_str()))
        .unwrap_or_else(|| "BTCUSD".to_string());

    let trades = Transaksi::query()
        .filter(Transaksi::user_id.eq(user.id))
        .latest(Transaksi::id)
        .limit(15)
        .get()
        .await?;

    let current_price = fetch_btc_usd_price().await.ok().map(|p| p.to_string());

    Ok(inertia::render(
        "user/Trade",
        props! {
            selectedCoin => selected_coin,
            trades => trades,
            currentPrice => current_price,
        },
    ))
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<PlaceTradeInput>) -> laravel::Result<Redirect> {
    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Trade amount must be greater than zero.");
    }

    let entry_price = match fetch_btc_usd_price().await {
        Ok(price) => price,
        Err(_) => "95000.00".parse::<Decimal>().unwrap(),
    };

    let selected_cr = form.coin.trim().to_lowercase();

    match place_trade_order(user.id, &form.coin, form.market, &form.gotime, amount, entry_price).await {
        Ok(_) => Ok(Redirect::to(format!("/user/trade?cr={selected_cr}")).with("status", "Trade order placed.")),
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

pub async fn detaildata(user: Authenticated<User>, Params(id): Params<u64>) -> laravel::Result<Json<i64>> {
    let trx = Transaksi::find_or_fail(id).await?;
    laravel::abort_unless(trx.user_id == user.id, 404)?;

    let now_ts: Timestamp = laravel::now().into();
    let remaining = (trx.dateend.as_second() - now_ts.as_second()).max(0);

    Ok(Json(remaining))
}
