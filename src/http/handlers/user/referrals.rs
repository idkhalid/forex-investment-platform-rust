use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{CommissionLog, User};

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let referred_users = User::query()
        .filter(User::ref_by.eq(user.id))
        .latest(User::id)
        .get()
        .await?;

    let commissions = CommissionLog::query()
        .filter(CommissionLog::to_id.eq(user.id))
        .latest(CommissionLog::id)
        .limit(30)
        .get()
        .await?;

    Ok(inertia::render(
        "user/Referrals",
        props! {
            referralCode => &user.username,
            referredUsers => referred_users,
            commissions => commissions,
        },
    ))
}
