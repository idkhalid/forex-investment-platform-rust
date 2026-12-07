use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::actions::trx::generate_trx;
use crate::models::{Transaction, User};

#[laravel::input]
#[validate(anyone)]
pub struct AdjustBalanceInput {
    #[validate(required)]
    pub wallet_type: String,
    #[validate(required)]
    pub action_type: String,
    #[validate(required)]
    pub amount: String,
}

pub async fn index(_admin: Authenticated<User>) -> laravel::Result<Page> {
    let users = User::query().latest(User::id).limit(100).get().await?;

    Ok(inertia::render("admin/Users", props! { users => users }))
}

pub async fn toggle_status(
    _admin: Authenticated<User>,
    mut target: User,
) -> laravel::Result<Redirect> {
    let next_status = !target.status;
    update!(target {
        status: next_status,
    })
    .await?;

    Ok(redirect!(index).with("status", "User status updated."))
}

pub async fn adjust_balance(
    _admin: Authenticated<User>,
    target: User,
    Valid(form): Valid<AdjustBalanceInput>,
) -> laravel::Result<Redirect> {
    if !matches!(
        form.wallet_type.as_str(),
        "deposit_wallet" | "interest_wallet"
    ) {
        invalid!(wallet_type => "Invalid wallet type.");
    }

    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };
    if amount <= Decimal::from(0) {
        invalid!(amount => "Amount must be greater than zero.");
    }

    let current = if form.wallet_type == "deposit_wallet" {
        &target.deposit_wallet
    } else {
        &target.interest_wallet
    };

    let (new_balance, trx_type, verb) = if form.action_type == "add" {
        ((current + &amount).round(8), "+", "Added")
    } else {
        if &amount > current {
            invalid!(amount => "Insufficient balance to subtract.");
        }
        ((current - &amount).round(8), "-", "Subtracted")
    };

    let uid = target.id;
    db::transaction(async |tx| {
        if form.wallet_type == "deposit_wallet" {
            db::query!(
                tx,
                "UPDATE users SET deposit_wallet = {new_balance} WHERE id = {uid}"
            )
            .update()
            .await?;
        } else {
            db::query!(
                tx,
                "UPDATE users SET interest_wallet = {new_balance} WHERE id = {uid}"
            )
            .update()
            .await?;
        }
        Ok::<_, laravel::Error>(())
    })
    .await?;

    create!(Transaction {
        user_id: target.id,
        amount: amount.clone(),
        charge: Decimal::from(0),
        post_balance: new_balance,
        trx_type: trx_type.to_string(),
        trx: generate_trx(),
        wallet_type: form.wallet_type,
        details: Some(format!("{verb} {amount} by Admin")),
    })
    .await?;

    Ok(redirect!(index).with("status", "User balance updated."))
}
