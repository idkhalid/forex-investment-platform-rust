use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("referrals", |table| {
            table.id();
            table.string("commission_type").length(30);
            table.integer("level");
            table.decimal("percent", 5, 2);
            table.boolean("status").default(true);
            table.timestamps();
        })
        .await
}
