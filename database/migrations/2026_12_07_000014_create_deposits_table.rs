use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("deposits", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.big_integer("plan_id").unsigned().nullable();
            table.integer("method_code");
            table.decimal("amount", 18, 8);
            table.string("method_currency").length(191);
            table.decimal("charge", 18, 8).default(0);
            table.decimal("rate", 18, 8).default(1);
            table.decimal("final_amo", 18, 8).default(0);
            table.text("detail").nullable();
            table.string("btc_amo").length(191).nullable();
            table.string("btc_wallet").length(191).nullable();
            table.string("trx").length(191).index();
            table.integer("try_count").default(0);
            table.tiny_integer("status").default(0);
            table.string("admin_feedback").length(250).nullable();
            table.timestamps();
        })
        .await
}
