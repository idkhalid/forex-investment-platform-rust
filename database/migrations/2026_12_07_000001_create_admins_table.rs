use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("admins", |table| {
            table.id();
            table.string("name");
            table.string("email").unique();
            table.string("username").unique();
            table.timestamp("email_verified_at").nullable();
            table.string("image").nullable();
            table.string("password");
            table.remember_token();
            table.timestamps();
        })
        .await
}
