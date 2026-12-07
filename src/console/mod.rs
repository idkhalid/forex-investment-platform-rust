mod inspire;

use laravel::schedule::{self, Schedule};

use crate::actions::invest::process_interest_returns;

async fn run_interest_payouts() -> laravel::Result<()> {
    let count = process_interest_returns().await?;
    tracing::info!(processed = count, "Processed scheduled interest returns");
    Ok(())
}

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    schedule.call(run_interest_payouts).every_five_minutes();
}
