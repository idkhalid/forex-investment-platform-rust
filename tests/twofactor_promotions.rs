use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::Timestamp;

use app::actions::totp;
use app::models::{PromotionTool, User};

#[laravel::test]
async fn user_can_enable_and_disable_google_twofactor(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let secret = totp::generate_secret();
    let now_ts: Timestamp = laravel::now().into();
    let code = totp::current_code(&secret, now_ts.as_second()).expect("valid TOTP code");

    app.post("/user/twofactor/enable")
        .acting_as(&user)
        .form([("key", secret.as_str()), ("code", code.as_str())])
        .await
        .assert_redirect_to("/user/twofactor");

    let enabled_user = User::find_or_fail(user.id).await?;
    assert!(enabled_user.ts);
    assert_eq!(enabled_user.tsc.as_deref(), Some(secret.as_str()));

    app.post("/user/twofactor/disable")
        .acting_as(&enabled_user)
        .form([("code", code.as_str())])
        .await
        .assert_redirect_to("/user/twofactor");

    let disabled_user = User::find_or_fail(user.id).await?;
    assert!(!disabled_user.ts);
    assert!(disabled_user.tsc.is_none());

    Ok(())
}

#[laravel::test]
async fn user_can_view_promotional_tools_and_commissions(
    app: Application,
) -> laravel::Result<()> {
    create!(PromotionTool {
        name: "Test Banner".to_string(),
        banner: "/assets/images/default.png".to_string(),
    })
    .await?;

    let user = User::factory().create().await?;

    app.get("/user/promotional-tool")
        .acting_as(&user)
        .await
        .assert_ok();

    app.get("/user/referral/commissions/deposit")
        .acting_as(&user)
        .await
        .assert_ok();

    Ok(())
}
