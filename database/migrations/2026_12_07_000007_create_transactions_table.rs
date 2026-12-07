use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("transactions", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.decimal("amount", 18, 8).default(0);
            table.decimal("charge", 18, 8).default(0);
            table.decimal("post_balance", 18, 8).default(0);
            table.string("trx_type").length(10);
            table.string("trx").length(25).index();
            table.string("wallet_type").length(20);
            table.string("details").nullable();
            table.timestamps();
        })
        .await
}
