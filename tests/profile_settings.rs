use laravel::model::create;
use laravel::testing::prelude::*;

use app::models::{GeneralSetting, User};

#[laravel::test]
async fn user_can_update_profile_and_password(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        email: "profile@example.com",
        password: "OldPassword123!",
    })
    .await?;

    app.post("/user/profile-setting")
        .acting_as(&user)
        .form([
            ("firstname", "Updated"),
            ("lastname", "Name"),
            ("mobile", "08123456789"),
            ("address", "Jakarta"),
        ])
        .await
        .assert_redirect_to("/user/profile-setting");

    let updated = User::find_or_fail(user.id).await?;
    assert_eq!(updated.firstname.as_deref(), Some("Updated"));
    assert_eq!(updated.mobile.as_deref(), Some("08123456789"));

    app.post("/user/change-password")
        .acting_as(&user)
        .form([
            ("current_password", "OldPassword123!"),
            ("password", "NewPassword123!"),
            ("password_confirmation", "NewPassword123!"),
        ])
        .await
        .assert_redirect_to("/user/change-password");

    app.post("/login")
        .form([
            ("email", "profile@example.com"),
            ("password", "NewPassword123!"),
        ])
        .await
        .assert_redirect_to("/user/dashboard")
        .assert_authenticated();

    Ok(())
}

#[laravel::test]
async fn admin_can_update_general_settings(app: Application) -> laravel::Result<()> {
    create!(GeneralSetting {
        sitename: Some("AutoTrading".to_string()),
        cur_text: Some("IDR".to_string()),
        cur_sym: Some("Rp".to_string()),
    })
    .await?;

    let admin = User::factory().admin().create().await?;

    app.post("/admin/setting")
        .acting_as(&admin)
        .form([
            ("sitename", "OCFX Pro"),
            ("cur_text", "USD"),
            ("cur_sym", "$"),
            ("f_charge", "1.50"),
            ("p_charge", "2.50"),
            ("registration", "true"),
            ("b_transfer", "true"),
        ])
        .await
        .assert_redirect_to("/admin/setting");

    let gs = GeneralSetting::query().first().await?.expect("settings");
    assert_eq!(gs.sitename.as_deref(), Some("OCFX Pro"));
    assert_eq!(gs.cur_text.as_deref(), Some("USD"));

    Ok(())
}
