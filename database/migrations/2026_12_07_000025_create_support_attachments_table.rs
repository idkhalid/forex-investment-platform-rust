use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("support_attachments", |table| {
            table.id();
            table
                .foreign_id("support_message_id")
                .references("support_messages")
                .cascade_on_delete();
            table.string("image").length(255);
            table.timestamps();
        })
        .await
}
