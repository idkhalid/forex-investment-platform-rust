use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("time_settings", |table| {
            table.id();
            table.string("name").length(191);
            table.integer("time");
            table.timestamps();
        })
        .await
}
