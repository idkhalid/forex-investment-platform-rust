use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("invests", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("plan_id").constrained().cascade_on_delete();
            table.decimal("amount", 18, 8).default(0);
            table.decimal("interest", 18, 8).default(0);
            table.integer("period");
            table.integer("hours");
            table.string("time_name").length(190);
            table.integer("return_rec_time").default(0);
            table.timestamp("next_time");
            table.timestamp("last_time").nullable();
            table.boolean("status").default(true);
            table.boolean("capital_status").default(false);
            table.string("trx").length(191).nullable().index();
            table.timestamps();
        })
        .await
}
