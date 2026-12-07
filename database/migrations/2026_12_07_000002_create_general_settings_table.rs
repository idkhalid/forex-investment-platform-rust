use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("general_settings", |table| {
            table.id();
            table.string("sitename").length(50).nullable();
            table.string("cur_text").length(20).nullable();
            table.string("cur_sym").length(20).nullable();
            table.string("email_from").nullable();
            table.text("email_template").nullable();
            table.string("sms_api").nullable();
            table.string("base_color").length(10).nullable();
            table.string("secondary_color").length(10).nullable();
            table.text("mail_config").nullable();
            table.text("sms_config").nullable();
            table.boolean("ev").default(false);
            table.boolean("en").default(false);
            table.boolean("sv").default(false);
            table.boolean("sn").default(false);
            table.boolean("b_transfer").default(false);
            table.decimal("f_charge", 18, 8).default(0);
            table.decimal("p_charge", 18, 8).default(0);
            table.boolean("registration").default(true);
            table.boolean("social_login").default(false);
            table.text("social_credential").nullable();
            table.string("active_template").length(50).nullable();
            table.boolean("deposit_commission").default(true);
            table.boolean("invest_commission").default(true);
            table.boolean("invest_return_commission").default(true);
            table.decimal("signup_bonus_amount", 11, 2).default(0);
            table.boolean("signup_bonus_control").default(false);
            table.text("off_day").nullable();
            table.timestamp("last_cron").nullable();
            table.integer("freelive").default(0);
            table.decimal("balance_demo", 18, 8).default(0);
            table.timestamps();
        })
        .await
}
