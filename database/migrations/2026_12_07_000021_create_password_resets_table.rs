use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("password_resets", |table| {
            table.string("email").length(90).index();
            table.string("token").length(100);
            table.timestamp("created_at").nullable();
        })
        .await
}
