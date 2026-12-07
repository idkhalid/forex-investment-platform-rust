use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("users", |table| {
            table.id();
            table.string("firstname").length(50).nullable();
            table.string("lastname").length(50).nullable();
            table.string("username").length(50).unique();
            table.string("email").length(90).unique();
            table.string("mobile").length(50).nullable().unique();
            table.big_integer("ref_by").unsigned().nullable().index();
            table.string("password");
            table.string("image").length(120).nullable();
            table.text("address").nullable();
            table.decimal("deposit_wallet", 18, 8).default(0);
            table.decimal("interest_wallet", 18, 8).default(0);
            table.decimal("balance_demo", 18, 8).default(0);
            table.integer("freelive").default(0);
            table.boolean("status").default(true);
            table.boolean("ev").default(false);
            table.boolean("sv").default(false);
            table.string("ver_code").length(91).nullable();
            table.timestamp("ver_code_send_at").nullable();
            table.boolean("ts").default(false);
            table.boolean("tv").default(true);
            table.string("tsc").nullable();
            table.string("provider").nullable();
            table.string("provider_id").nullable();
            table.timestamp("email_verified_at").nullable();
            table.remember_token();
            table.timestamps();
        })
        .await
}
