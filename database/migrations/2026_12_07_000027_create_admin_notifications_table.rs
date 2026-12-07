use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("admin_notifications", |table| {
            table.id();
            table.big_integer("user_id").unsigned().default(0);
            table.string("title").length(191).nullable();
            table.boolean("read_status").default(false);
            table.text("click_url").nullable();
            table.timestamps();
        })
        .await
}
