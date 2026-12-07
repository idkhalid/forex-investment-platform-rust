use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("commission_logs", |table| {
            table.id();
            table.big_integer("from_id").unsigned().index();
            table.big_integer("to_id").unsigned().index();
            table.integer("level");
            table.decimal("commission_amount", 18, 8).default(0);
            table.decimal("main_amo", 18, 8).default(0);
            table.decimal("trx_amo", 18, 8).default(0);
            table.decimal("percent", 5, 2).default(0);
            table.string("title").length(191).nullable();
            table.string("type").length(50).nullable();
            table.string("trx").length(191).nullable().index();
            table.timestamps();
        })
        .await
}
