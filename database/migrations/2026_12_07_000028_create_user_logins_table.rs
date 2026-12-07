use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("user_logins", |table| {
            table.id();
            table.big_integer("user_id").unsigned();
            table.string("user_ip").length(50).nullable();
            table.string("location").length(91).nullable();
            table.string("browser").length(50).nullable();
            table.string("os").length(50).nullable();
            table.string("country").length(30).nullable();
            table.string("city").length(191).nullable();
            table.timestamps();
        })
        .await
}
