use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("withdrawals", |table| {
            table.id();
            table.foreign_id("method_id").references("withdraw_methods").cascade_on_delete();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.decimal("amount", 18, 8);
            table.string("currency").length(40);
            table.decimal("rate", 18, 8).default(1);
            table.decimal("charge", 18, 8).default(0);
            table.string("trx").length(40).unique();
            table.decimal("final_amount", 18, 8).default(0);
            table.decimal("after_charge", 18, 8).default(0);
            table.text("withdraw_information").nullable();
            table.tiny_integer("status").default(2);
            table.text("admin_feedback").nullable();
            table.timestamps();
        })
        .await
}
