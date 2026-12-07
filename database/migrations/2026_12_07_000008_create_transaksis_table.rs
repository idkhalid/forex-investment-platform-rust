use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("transaksis", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.decimal("amount", 18, 8);
            table.string("coin").length(50);
            table.decimal("ratestake", 18, 8);
            table.decimal("endrate", 18, 8).nullable();
            table.tiny_integer("status").default(0);
            table.timestamp("stakestart");
            table.timestamp("dateend");
            table.string("gotime").length(10);
            table.tiny_integer("market").default(0);
            table.tiny_integer("winlose").default(0);
            table.timestamps();
        })
        .await
}
