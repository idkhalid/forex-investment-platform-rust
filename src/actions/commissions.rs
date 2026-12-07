use laravel::db;
use laravel::model::create;
use laravel::numeric::Decimal;

use crate::actions::trx::generate_trx;
use crate::models::{CommissionLog, GeneralSetting, Referral, Transaction, User};

pub async fn distribute_commission(
    from_user_id: u64,
    amount: &Decimal,
    commission_type: &str,
) -> laravel::Result<()> {
    let levels = Referral::query()
        .filter(Referral::commission_type.eq(commission_type) & Referral::status.eq(true))
        .order_by(Referral::level.asc())
        .get()
        .await?;

    if levels.is_empty() {
        return Ok(());
    }

    let cur_text = GeneralSetting::query()
        .first()
        .await?
        .and_then(|gs| gs.cur_text)
        .unwrap_or_else(|| "IDR".to_string());

    let mut current_user_id = from_user_id;
    let hundred = Decimal::from(100);

    for ref_rule in levels {
        let Some(current_user) = User::find(current_user_id).await? else {
            break;
        };
        let Some(upline_id) = current_user.ref_by else {
            break;
        };
        let Some(upline) = User::find(upline_id).await? else {
            break;
        };

        let commission = (amount * &ref_rule.percent / &hundred).round(8);
        if commission <= Decimal::from(0) {
            current_user_id = upline.id;
            continue;
        }

        let trx_code = generate_trx();
        let new_balance = (&upline.interest_wallet + &commission).round(8);

        db::transaction(async |tx| {
            db::query!(
                tx,
                "UPDATE users SET interest_wallet = {new_balance} WHERE id = {upline_id}"
            )
            .update()
            .await?;

            Ok::<_, laravel::Error>(())
        })
        .await?;

        let details = format!(
            "Level {} {} commission from {}",
            ref_rule.level, commission_type, current_user.username
        );

        create!(Transaction {
            user_id: upline.id,
            amount: commission.clone(),
            charge: Decimal::from(0),
            post_balance: new_balance.clone(),
            trx_type: "+".to_string(),
            trx: trx_code.clone(),
            wallet_type: "interest_wallet".to_string(),
            details: Some(details.clone()),
        })
        .await?;

        create!(CommissionLog {
            from_id: from_user_id,
            to_id: upline.id,
            level: ref_rule.level,
            commission_amount: commission,
            main_amo: new_balance,
            trx_amo: amount.clone(),
            percent: ref_rule.percent,
            title: Some(format!("{details} ({cur_text})")),
            commission_type: Some(commission_type.to_string()),
            trx: Some(trx_code),
        })
        .await?;

        current_user_id = upline.id;
    }

    Ok(())
}
