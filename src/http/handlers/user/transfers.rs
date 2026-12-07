use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::actions::finance::{FinanceError, transfer_balance};
use crate::models::{GeneralSetting, User};

#[laravel::input]
#[validate(anyone)]
pub struct TransferInput {
    #[serde(default)]
    pub wallet: Option<u8>,
    #[transform(lowercase)]
    #[validate(required, max_length(50))]
    pub username: String,
    #[validate(required)]
    pub amount: String,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let settings = GeneralSetting::query().first().await?;
    let enabled = settings.as_ref().is_none_or(|s| s.b_transfer);
    let fixed_charge = settings
        .as_ref()
        .map(|s| s.f_charge.to_string())
        .unwrap_or_else(|| "0".to_string());
    let percent_charge = settings
        .as_ref()
        .map(|s| s.p_charge.to_string())
        .unwrap_or_else(|| "0".to_string());
    let cur_text = settings
        .as_ref()
        .and_then(|s| s.cur_text.clone())
        .unwrap_or_else(|| "IDR".to_string());

    Ok(inertia::render(
        "user/TransferBalance",
        props! {
            enabled => enabled,
            fixedCharge => fixed_charge,
            percentCharge => percent_charge,
            curText => cur_text,
        },
    ))
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<TransferInput>) -> laravel::Result<Redirect> {
    let Ok(amount) = form.amount.trim().parse::<Decimal>() else {
        invalid!(amount => "Please enter a valid numeric amount.");
    };

    if amount <= Decimal::from(0) {
        invalid!(amount => "Transfer amount must be greater than zero.");
    }

    let wallet_choice = form.wallet.unwrap_or(1);

    match transfer_balance(user.id, &form.username, amount, wallet_choice).await {
        Ok(()) => Ok(redirect!(index).with("status", "Balance Transfered Successfully")),
        Err(FinanceError::Framework(err)) => Err(err),
        Err(FinanceError::InvalidWallet) => {
            invalid!(wallet => "Wallet not found");
        }
        Err(FinanceError::SelfTransfer) => {
            invalid!(username => "You cannot send money to your own account");
        }
        Err(FinanceError::RecipientNotFound) => {
            invalid!(username => "Opps! Receiver not found");
        }
        Err(err) => {
            invalid!(amount => err.to_string());
        }
    }
}
