use laravel::model::create;
use laravel::testing::prelude::*;

use app::models::{GeneralSetting, User};

#[laravel::test]
async fn the_api_reports_laravels_version(app: Application) {
    app.get("/api/version")
        .await
        .assert_ok()
        .assert_json(json!({ "laravel": laravel::VERSION }));
}

#[laravel::test]
async fn api_returns_general_settings(app: Application) -> laravel::Result<()> {
    create!(GeneralSetting {
        sitename: Some("AutoTrading".to_string()),
        cur_text: Some("IDR".to_string()),
        cur_sym: Some("Rp".to_string()),
        registration: true,
        b_transfer: true,
    })
    .await?;

    app.get("/api/general-setting")
        .await
        .assert_ok()
        .assert_json(json!({
            "sitename": "AutoTrading",
            "cur_text": "IDR",
            "cur_sym": "Rp",
            "registration": true,
            "b_transfer": true,
        }));

    Ok(())
}

#[laravel::test]
async fn api_user_can_login_and_access_protected_dashboard(
    app: Application,
) -> laravel::Result<()> {
    let user = create!(User::factory() {
        email: "apitrader@example.com",
        password: "SecretPass123!",
    })
    .await?;

    app.get("/api/user/dashboard")
        .await
        .assert_unauthorized();

    let login_res = app
        .post("/api/login")
        .json(json!({
            "email": "apitrader@example.com",
            "password": "SecretPass123!",
        }))
        .await;
    login_res.assert_ok();

    let body: serde_json::Value = login_res.json();
    let token = body["token"]
        .as_str()
        .expect("token should be present")
        .to_string();

    app.get("/api/user/dashboard")
        .header("Authorization", format!("Bearer {token}"))
        .await
        .assert_ok()
        .assert_json_path("email", user.email);

    Ok(())
}
