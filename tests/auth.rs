use laravel::model::create;
use laravel::testing::prelude::*;

use app::models::User;

#[laravel::test]
async fn guests_are_redirected_from_user_dashboard(app: Application) -> laravel::Result<()> {
    app.get("/user/dashboard")
        .await
        .assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn user_can_register_with_referral_code(app: Application) -> laravel::Result<()> {
    let referrer = create!(User::factory() {
        username: "referrer1",
    })
    .await?;

    let response = app
        .post("/register")
        .form([
            ("firstname", "Alice"),
            ("lastname", "Trader"),
            ("username", "alicetrader"),
            ("email", "alice@example.com"),
            ("password", "SecretPass123!"),
            ("password_confirmation", "SecretPass123!"),
            ("referral", "referrer1"),
        ])
        .await;

    response
        .assert_redirect_to("/user/dashboard")
        .assert_authenticated();

    let alice = User::query()
        .filter(User::email.eq("alice@example.com"))
        .first()
        .await?
        .expect("registered user should exist");
    assert_eq!(alice.ref_by, Some(referrer.id));

    Ok(())
}

#[laravel::test]
async fn user_can_login_and_logout(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        email: "trader@example.com",
        password: "SecretPass123!",
    })
    .await?;

    let login_response = app
        .post("/login")
        .form([("email", "trader@example.com"), ("password", "SecretPass123!")])
        .await;

    login_response
        .assert_redirect_to("/user/dashboard")
        .assert_authenticated_as(&user);

    app.get("/user/dashboard")
        .with_cookies_from(&login_response)
        .await
        .assert_ok();

    let logout_response = app
        .post("/logout")
        .with_cookies_from(&login_response)
        .await;

    logout_response.assert_redirect_to("/").assert_guest();

    Ok(())
}

#[laravel::test]
async fn banned_user_cannot_login(app: Application) -> laravel::Result<()> {
    create!(User::factory().banned() {
        email: "banned@example.com",
        password: "SecretPass123!",
    })
    .await?;

    app.post("/login")
        .form([("email", "banned@example.com"), ("password", "SecretPass123!")])
        .await
        .assert_redirect()
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn non_admin_user_is_forbidden_from_admin_dashboard(
    app: Application,
) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/admin/dashboard")
        .acting_as(&user)
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admin_can_login_and_view_admin_dashboard(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory().admin() {
        email: "admin@autotrading.my.id",
        password: "SecretPass123!",
    })
    .await?;

    let response = app
        .post("/admin/login")
        .form([
            ("email", "admin@autotrading.my.id"),
            ("password", "SecretPass123!"),
        ])
        .await;

    response
        .assert_redirect_to("/admin/dashboard")
        .assert_authenticated_as(&admin);

    app.get("/admin/dashboard")
        .with_cookies_from(&response)
        .await
        .assert_ok();

    Ok(())
}
