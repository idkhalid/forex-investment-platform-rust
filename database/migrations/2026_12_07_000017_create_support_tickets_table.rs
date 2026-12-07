use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("support_tickets", |table| {
            table.id();
            table.foreign_id("user_id").nullable().constrained().null_on_delete();
            table.string("name").length(191).nullable();
            table.string("email").length(91).nullable();
            table.string("ticket").length(40).unique();
            table.string("subject").length(191);
            table.tiny_integer("status").default(0);
            table.timestamp("last_reply").nullable();
            table.timestamps();
        })
        .await
}
