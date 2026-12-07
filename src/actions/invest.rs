use std::collections::HashMap;

use laravel::db;
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::Dates;
use laravel::time::{Timestamp, ToSpan, ZonedDateTime, civil::Date, civil::Weekday};

use crate::actions::commissions::distribute_commission;
use crate::actions::trx::generate_trx;
use crate::models::{GeneralSetting, Holiday, Invest, Plan, TimeSetting, Transaction, User};

#[derive(Debug, thiserror::Error)]
pub enum PurchaseError {
    #[error("Selected wallet is not valid.")]
    InvalidWallet,
    #[error("Selected plan is unavailable.")]
    PlanNotFound,
    #[error("Amount must be at least {0}.")]
    BelowMinimum(Decimal),
    #[error("Amount must not exceed {0}.")]
    AboveMaximum(Decimal),
    #[error("Amount must be exactly {0}.")]
    MustMatchFixed(Decimal),
    #[error("Insufficient balance in selected wallet.")]
    InsufficientBalance,
    #[error("{0}")]
    Framework(laravel::Error),
}

impl From<laravel::Error> for PurchaseError {
    fn from(err: laravel::Error) -> Self {
        Self::Framework(err)
    }
}

pub async fn purchase_plan(
    user_id: u64,
    plan_id: u64,
    amount: Decimal,
    wallet_type: &str,
) -> Result<Invest, PurchaseError> {
    if !matches!(
        wallet_type,
        "deposit_wallet" | "interest_wallet" | "balance_demo"
    ) {
        return Err(PurchaseError::InvalidWallet);
    }

    let plan = Plan::query()
        .filter(Plan::id.eq(plan_id) & Plan::status.eq(true))
        .first()
        .await?
        .ok_or(PurchaseError::PlanNotFound)?;

    if plan.fixed_amount > Decimal::from(0) {
        if amount != plan.fixed_amount {
            return Err(PurchaseError::MustMatchFixed(plan.fixed_amount));
        }
    } else {
        if amount < plan.minimum {
            return Err(PurchaseError::BelowMinimum(plan.minimum));
        }
        if amount > plan.maximum {
            return Err(PurchaseError::AboveMaximum(plan.maximum));
        }
    }

    let user = User::find_or_fail(user_id).await?;
    let current_balance = match wallet_type {
        "deposit_wallet" => &user.deposit_wallet,
        "interest_wallet" => &user.interest_wallet,
        _ => &user.balance_demo,
    };
    if &amount > current_balance {
        return Err(PurchaseError::InsufficientBalance);
    }

    let settings = GeneralSetting::query().first().await?;
    let time_name = TimeSetting::query()
        .filter(TimeSetting::time.eq(plan.times))
        .first()
        .await?
        .map(|ts| ts.name)
        .unwrap_or_else(|| format!("{} Hours", plan.times));

    let holidays = load_holiday_dates().await?;
    let off_day_json = settings.as_ref().and_then(|s| s.off_day.as_deref());
    let next_time: Timestamp =
        next_payout_time(laravel::now(), plan.times, off_day_json, &holidays).into();

    let interest_amount = if plan.interest_status {
        (&amount * &plan.interest / &Decimal::from(100)).round(8)
    } else {
        plan.interest.clone()
    };
    let period = if plan.lifetime_status {
        -1
    } else {
        plan.repeat_time
    };

    let new_balance = (current_balance - &amount).round(8);
    let trx_code = generate_trx();
    let invest_trx = generate_trx();

    db::transaction(async |tx| {
        match wallet_type {
            "deposit_wallet" => {
                db::query!(
                    tx,
                    "UPDATE users SET deposit_wallet = {new_balance} WHERE id = {user_id}"
                )
                .update()
                .await?;
            }
            "interest_wallet" => {
                db::query!(
                    tx,
                    "UPDATE users SET interest_wallet = {new_balance} WHERE id = {user_id}"
                )
                .update()
                .await?;
            }
            _ => {
                db::query!(
                    tx,
                    "UPDATE users SET balance_demo = {new_balance} WHERE id = {user_id}"
                )
                .update()
                .await?;
            }
        }

        Ok::<_, laravel::Error>(())
    })
    .await?;

    create!(Transaction {
        user_id,
        amount: amount.clone(),
        charge: Decimal::from(0),
        post_balance: new_balance,
        trx_type: "-".to_string(),
        trx: trx_code,
        wallet_type: wallet_type.to_string(),
        details: Some(format!("Invested On {}", plan.name)),
    })
    .await?;

    let invest = create!(Invest {
        user_id,
        plan_id: plan.id,
        amount: amount.clone(),
        interest: interest_amount,
        period,
        hours: plan.times,
        time_name,
        next_time,
        status: true,
        capital_status: plan.capital_back_status,
        trx: Some(invest_trx),
    })
    .await?;

    if settings.as_ref().is_some_and(|s| s.invest_commission) {
        distribute_commission(user_id, &amount, "invest").await?;
    }

    Ok(invest)
}

pub async fn process_interest_returns() -> laravel::Result<u64> {
    let now = laravel::now();
    let mut settings = GeneralSetting::query().first().await?;
    if let Some(ref mut gs) = settings {
        let now_ts: Timestamp = now.clone().into();
        update!(gs {
            last_cron: Some(now_ts),
        })
        .await?;
    }

    let off_day_json = settings.as_ref().and_then(|s| s.off_day.as_deref());
    let holidays = load_holiday_dates().await?;

    if is_non_working_day(&now, off_day_json, &holidays) {
        return Ok(0);
    }

    let now_ts: Timestamp = now.clone().into();
    let due_invests = Invest::query()
        .filter(Invest::status.eq(true) & Invest::next_time.le(now_ts))
        .get()
        .await?;

    let cur_text = settings
        .as_ref()
        .and_then(|s| s.cur_text.clone())
        .unwrap_or_else(|| "IDR".to_string());
    let return_commission_enabled = settings
        .as_ref()
        .is_some_and(|s| s.invest_return_commission);

    let mut processed = 0_u64;

    for mut invest in due_invests {
        let Some(user) = User::find(invest.user_id).await? else {
            continue;
        };

        let next_time: Timestamp =
            next_payout_time(now.clone(), invest.hours, off_day_json, &holidays).into();
        let new_return_count = invest.return_rec_time + 1;
        let plan_name = Plan::find(invest.plan_id)
            .await?
            .map(|p| p.name)
            .unwrap_or_else(|| "Plan".to_string());

        let mut new_interest_balance = (&user.interest_wallet + &invest.interest).round(8);

        db::transaction(async |tx| {
            let uid = user.id;
            db::query!(
                tx,
                "UPDATE users SET interest_wallet = {new_interest_balance} WHERE id = {uid}"
            )
            .update()
            .await?;

            Ok::<_, laravel::Error>(())
        })
        .await?;

        create!(Transaction {
            user_id: user.id,
            amount: invest.interest.clone(),
            charge: Decimal::from(0),
            post_balance: new_interest_balance.clone(),
            trx_type: "+".to_string(),
            trx: generate_trx(),
            wallet_type: "interest_wallet".to_string(),
            details: Some(format!(
                "{} {} Interest From {}",
                invest.interest, cur_text, plan_name
            )),
        })
        .await?;

        if return_commission_enabled {
            distribute_commission(user.id, &invest.interest, "interest").await?;
        }

        let completed = invest.period != -1 && new_return_count >= invest.period;
        if completed && invest.capital_status {
            let capital = invest.amount.clone();
            new_interest_balance = (&new_interest_balance + &capital).round(8);

            db::transaction(async |tx| {
                let uid = user.id;
                db::query!(
                    tx,
                    "UPDATE users SET interest_wallet = {new_interest_balance} WHERE id = {uid}"
                )
                .update()
                .await?;

                Ok::<_, laravel::Error>(())
            })
            .await?;

            create!(Transaction {
                user_id: user.id,
                amount: capital.clone(),
                charge: Decimal::from(0),
                post_balance: new_interest_balance,
                trx_type: "+".to_string(),
                trx: generate_trx(),
                wallet_type: "interest_wallet".to_string(),
                details: Some(format!(
                    "{} {} Capital Back From {}",
                    capital, cur_text, plan_name
                )),
            })
            .await?;
        }

        let next_status = if invest.period == -1 { true } else { !completed };
        update!(invest {
            return_rec_time: new_return_count,
            next_time,
            last_time: Some(now_ts),
            status: next_status,
        })
        .await?;

        processed += 1;
    }

    Ok(processed)
}

async fn load_holiday_dates() -> laravel::Result<Vec<Date>> {
    let rows = Holiday::query().get().await?;
    Ok(rows.into_iter().filter_map(|h| h.date).collect())
}

fn next_payout_time(
    from: ZonedDateTime,
    hours: i32,
    off_day_json: Option<&str>,
    holidays: &[Date],
) -> ZonedDateTime {
    let step = i64::from(hours.max(1));
    let mut cursor = from.clone();

    for _ in 0..366 {
        let candidate = cursor.plus(step.hours());
        if !is_non_working_day(&candidate, off_day_json, holidays) {
            return candidate;
        }
        cursor = candidate;
    }

    from.plus(step.hours())
}

fn is_non_working_day(
    ts: &ZonedDateTime,
    off_day_json: Option<&str>,
    holidays: &[Date],
) -> bool {
    let date = ts.date();
    if holidays.contains(&date) {
        return true;
    }

    let Some(raw) = off_day_json else {
        return false;
    };
    let Ok(map) = serde_json::from_str::<HashMap<String, String>>(raw) else {
        return false;
    };

    let day_key = match ts.weekday() {
        Weekday::Monday => "mon",
        Weekday::Tuesday => "tue",
        Weekday::Wednesday => "wed",
        Weekday::Thursday => "thu",
        Weekday::Friday => "fri",
        Weekday::Saturday => "sat",
        Weekday::Sunday => "sun",
    };

    map.contains_key(day_key)
}
