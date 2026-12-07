use laravel::model::model;
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct GeneralSetting {
    pub id: u64,
    pub sitename: Option<String>,
    pub cur_text: Option<String>,
    pub cur_sym: Option<String>,
    pub email_from: Option<String>,
    pub email_template: Option<String>,
    pub sms_api: Option<String>,
    pub base_color: Option<String>,
    pub secondary_color: Option<String>,
    pub mail_config: Option<String>,
    pub sms_config: Option<String>,
    #[default]
    pub ev: bool,
    #[default]
    pub en: bool,
    #[default]
    pub sv: bool,
    #[default]
    pub sn: bool,
    #[default]
    pub b_transfer: bool,
    #[default]
    pub f_charge: Decimal,
    #[default]
    pub p_charge: Decimal,
    #[default]
    pub registration: bool,
    #[default]
    pub social_login: bool,
    pub social_credential: Option<String>,
    pub active_template: Option<String>,
    #[default]
    pub deposit_commission: bool,
    #[default]
    pub invest_commission: bool,
    #[default]
    pub invest_return_commission: bool,
    #[default]
    pub signup_bonus_amount: Decimal,
    #[default]
    pub signup_bonus_control: bool,
    pub off_day: Option<String>,
    pub last_cron: Option<Timestamp>,
    #[default]
    pub freelive: i32,
    #[default]
    pub balance_demo: Decimal,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
