use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("gateways", |table| {
            table.id();
            table.integer("code").unique();
            table.string("alias").length(191);
            table.string("image").length(191).nullable();
            table.string("name").length(191);
            table.boolean("status").default(true);
            table.text("parameters").nullable();
            table.text("supported_currencies").nullable();
            table.boolean("crypto").default(false);
            table.text("extra").nullable();
            table.text("description").nullable();
            table.text("input_form").nullable();
            table.timestamps();
        })
        .await
}
