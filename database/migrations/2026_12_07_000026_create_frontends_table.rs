use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("frontends", |table| {
            table.id();
            table.string("data_keys").length(40).index();
            table.text("data_values").nullable();
            table.timestamps();
        })
        .await
}
