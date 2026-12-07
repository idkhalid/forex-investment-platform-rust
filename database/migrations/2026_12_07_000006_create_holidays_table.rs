use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("holidays", |table| {
            table.id();
            table.date("date").nullable();
            table.timestamps();
        })
        .await
}
