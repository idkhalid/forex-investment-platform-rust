use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("support_messages", |table| {
            table.id();
            table.foreign_id("supportticket_id").references("support_tickets").cascade_on_delete();
            table.big_integer("admin_id").unsigned().default(0);
            table.long_text("message");
            table.timestamps();
        })
        .await
}
