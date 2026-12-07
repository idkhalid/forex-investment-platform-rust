use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("promotion_tools", |table| {
            table.id();
            table.string("name").length(100);
            table.string("banner").length(191);
            table.timestamps();
        })
        .await
}
