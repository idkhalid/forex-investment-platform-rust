use laravel::db::{self, col};
use laravel::model::create;
use laravel::testing::prelude::*;

use app::models::{GeneralSetting, Holiday, PromotionTool, Subscriber, User};

#[laravel::test]
async fn user_can_request_and_reset_password(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        email: "resetme@example.com",
        password: "OldPassword123!",
    })
    .await?;

    let req_res = app
        .post("/password/email")
        .form([("email", "resetme@example.com")])
        .await;
    req_res.assert_redirect();

    let row: (String,) = db::table("password_resets")
        .select(["token"])
        .filter(col("email").eq(&user.email))
        .first()
        .await?
        .expect("reset token should exist");
    let token = row.0;

    app.post("/password/reset")
        .form([
            ("token", token.as_str()),
            ("email", "resetme@example.com"),
            ("password", "NewResetPass123!"),
            ("password_confirmation", "NewResetPass123!"),
        ])
        .await
        .assert_redirect_to("/login");

    app.post("/login")
        .form([
            ("email", "resetme@example.com"),
            ("password", "NewResetPass123!"),
        ])
        .await
        .assert_redirect_to("/user/dashboard")
        .assert_authenticated();

    Ok(())
}

#[laravel::test]
async fn visitor_can_subscribe_to_newsletter(app: Application) -> laravel::Result<()> {
    app.post("/subscribe")
        .form([("email", "reader@example.com")])
        .await
        .assert_redirect_to("/");

    let sub = Subscriber::query()
        .filter(Subscriber::email.eq("reader@example.com"))
        .first()
        .await?;
    assert!(sub.is_some());

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_holidays_offdays_reports_and_promotions(
    app: Application,
) -> laravel::Result<()> {
    create!(GeneralSetting {
        off_day: Some("{}".to_string()),
    })
    .await?;

    let admin = User::factory().admin().create().await?;

    app.post("/admin/holiday-setting")
        .acting_as(&admin)
        .form([("date", "2026-12-25")])
        .await
        .assert_redirect_to("/admin/holiday-setting");

    assert_eq!(Holiday::query().count().await?, 1);

    app.post("/admin/offday-setting")
        .acting_as(&admin)
        .form([("days[]", "sat"), ("days[]", "sun")])
        .await
        .assert_redirect_to("/admin/holiday-setting");

    let gs = GeneralSetting::query().first().await?.expect("settings");
    let off_day = gs.off_day.unwrap_or_default();
    assert!(off_day.contains("sat"));
    assert!(off_day.contains("sun"));

    app.get("/admin/report/transactions")
        .acting_as(&admin)
        .await
        .assert_ok();
    app.get("/admin/report/invests")
        .acting_as(&admin)
        .await
        .assert_ok();
    app.get("/admin/report/commissions")
        .acting_as(&admin)
        .await
        .assert_ok();

    app.post("/admin/promotional-tool")
        .acting_as(&admin)
        .form([
            ("name", "Holiday Banner"),
            ("banner", "/assets/images/default.png"),
        ])
        .await
        .assert_redirect_to("/admin/promotional-tool");

    assert_eq!(PromotionTool::query().count().await?, 1);

    Ok(())
}
