use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("withdraw_methods", |table| {
            table.id();
            table.string("name").length(191);
            table.string("image").length(191).nullable();
            table.decimal("min_limit", 18, 8).default(0);
            table.decimal("max_limit", 18, 8).default(0);
            table.string("delay").length(191).nullable();
            table.decimal("fixed_charge", 18, 8).default(0);
            table.decimal("rate", 18, 8).default(1);
            table.decimal("percent_charge", 5, 2).default(0);
            table.string("currency").length(20);
            table.text("user_data").nullable();
            table.text("description").nullable();
            table.boolean("status").default(true);
            table.timestamps();
        })
        .await
}
