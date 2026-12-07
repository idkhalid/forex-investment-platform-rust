use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

use app::models::{Plan, SupportMessage, SupportTicket, User};

#[laravel::test]
async fn user_and_admin_can_exchange_support_ticket_replies(
    app: Application,
) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;

    let create_res = app
        .post("/ticket/create")
        .acting_as(&user)
        .form([
            ("subject", "Deposit question"),
            ("message", "How long does manual verification take?"),
        ])
        .await;

    let ticket = SupportTicket::query()
        .filter(SupportTicket::user_id.eq(user.id))
        .first()
        .await?
        .expect("ticket should exist");
    create_res.assert_redirect_to(format!("/ticket/view/{}", ticket.id));

    app.post(format!("/admin/tickets/{}/reply", ticket.id))
        .acting_as(&admin)
        .form([("message", "Usually under 15 minutes.")])
        .await
        .assert_redirect_to(format!("/admin/tickets/{}", ticket.id));

    let updated = SupportTicket::find_or_fail(ticket.id).await?;
    assert_eq!(updated.status, 1);

    let msg_count = SupportMessage::query()
        .filter(SupportMessage::supportticket_id.eq(ticket.id))
        .count()
        .await?;
    assert_eq!(msg_count, 2);

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_users_and_plans(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let target = create!(User::factory() {
        deposit_wallet: "100.00".parse::<Decimal>()?,
    })
    .await?;

    app.post(format!("/admin/users/{}/toggle-status", target.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/users");

    let banned = User::find_or_fail(target.id).await?;
    assert!(!banned.status);

    app.post(format!("/admin/users/{}/balance", target.id))
        .acting_as(&admin)
        .form([
            ("wallet_type", "deposit_wallet"),
            ("action_type", "add"),
            ("amount", "250.00"),
        ])
        .await
        .assert_redirect_to("/admin/users");

    let funded = User::find_or_fail(target.id).await?;
    assert_eq!(funded.deposit_wallet, "350.00".parse::<Decimal>()?);

    app.post("/admin/plans")
        .acting_as(&admin)
        .form([
            ("name", "VIP Plan"),
            ("minimum", "500.00"),
            ("maximum", "10000.00"),
            ("interest", "8.00"),
            ("times", "24"),
            ("repeat_time", "15"),
        ])
        .await
        .assert_redirect_to("/admin/plans");

    let plan = Plan::query()
        .filter(Plan::name.eq("VIP Plan"))
        .first()
        .await?;
    assert!(plan.is_some());

    Ok(())
}
