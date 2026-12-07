mod inspire;

use laravel::schedule::{self, Schedule};

use crate::actions::invest::process_interest_returns;
use crate::actions::trade::settle_expired_trades;

async fn run_interest_payouts() -> laravel::Result<()> {
    let count = process_interest_returns().await?;
    tracing::info!(processed = count, "Processed scheduled interest returns");
    Ok(())
}

async fn run_trade_settlements() -> laravel::Result<()> {
    let count = settle_expired_trades(None).await?;
    tracing::info!(settled = count, "Settled expired demo trades");
    Ok(())
}

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    schedule.call(run_interest_payouts).every_five_minutes();
    schedule.call(run_trade_settlements).every_minute();
}
