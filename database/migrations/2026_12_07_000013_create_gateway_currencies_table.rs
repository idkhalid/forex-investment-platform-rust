use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("gateway_currencies", |table| {
            table.id();
            table.string("name").length(191).nullable();
            table.string("currency").length(191);
            table.string("symbol").length(191);
            table.integer("method_code").index();
            table.string("gateway_alias").length(50).nullable();
            table.decimal("min_amount", 18, 8).default(0);
            table.decimal("max_amount", 18, 8).default(0);
            table.decimal("percent_charge", 5, 2).default(0);
            table.decimal("fixed_charge", 18, 8).default(0);
            table.decimal("rate", 18, 8).default(1);
            table.string("image").length(191).nullable();
            table.text("gateway_parameter").nullable();
            table.timestamps();
        })
        .await
}
