use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::{CommissionLog, User};

#[derive(Serialize)]
struct CommissionLogView {
    id: u64,
    from_username: String,
    level: i32,
    percent: Decimal,
    commission_amount: Decimal,
    trx_amo: Decimal,
    title: Option<String>,
    commission_type: String,
    trx: String,
    created_at: Timestamp,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let referred_users = User::query()
        .filter(User::ref_by.eq(user.id))
        .latest(User::id)
        .get()
        .await?;

    Ok(inertia::render(
        "user/Referrals",
        props! {
            referralCode => &user.username,
            referredUsers => referred_users,
        },
    ))
}

pub async fn commissions(user: Authenticated<User>, commission_type: String) -> laravel::Result<Page> {
    let active_type = match commission_type.as_str() {
        "deposit" | "interest" | "invest" => commission_type,
        _ => "deposit".to_string(),
    };

    let logs = CommissionLog::query()
        .filter(CommissionLog::to_id.eq(user.id) & CommissionLog::commission_type.eq(active_type.clone()))
        .latest(CommissionLog::id)
        .limit(50)
        .get()
        .await?;

    let users = User::query().get().await?;
    let user_map: HashMap<u64, String> = users.into_iter().map(|u| (u.id, u.username)).collect();

    let views: Vec<CommissionLogView> = logs
        .into_iter()
        .map(|c| {
            let from_username = user_map.get(&c.from_id).cloned().unwrap_or_else(|| "-".to_string());
            CommissionLogView {
                id: c.id,
                from_username,
                level: c.level,
                percent: c.percent,
                commission_amount: c.commission_amount,
                trx_amo: c.trx_amo,
                title: c.title,
                commission_type: c.commission_type.unwrap_or_default(),
                trx: c.trx.unwrap_or_default(),
                created_at: c.created_at,
            }
        })
        .collect();

    let page_title = match active_type.as_str() {
        "invest" => "Invest Referral Commissions",
        "interest" => "Interest Referral Commissions",
        _ => "Deposit Referral Commissions",
    };

    Ok(inertia::render(
        "user/ReferralCommissions",
        props! {
            commissionType => active_type,
            pageTitle => page_title,
            logs => views,
        },
    ))
}
