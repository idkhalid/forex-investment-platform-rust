use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("plans", |table| {
            table.id();
            table.string("name").length(191);
            table.decimal("minimum", 18, 8).default(0);
            table.decimal("maximum", 18, 8).default(0);
            table.decimal("fixed_amount", 18, 8).default(0);
            table.decimal("interest", 18, 8).default(0);
            table.boolean("interest_status").default(true);
            table.integer("times");
            table.boolean("status").default(true);
            table.boolean("featured").default(false);
            table.boolean("capital_back_status").default(false);
            table.boolean("lifetime_status").default(false);
            table.integer("repeat_time").default(0);
            table.timestamps();
        })
        .await
}
