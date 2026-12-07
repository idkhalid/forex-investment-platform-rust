use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("withdrawals", |table| {
            table.drop_foreign(["method_id"]);
            table.big_integer("method_id").unsigned().nullable().change();
        })
        .await
}
