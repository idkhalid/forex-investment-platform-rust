use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::storage;
use laravel::testing::prelude::*;

use app::models::{
    AdminNotification, Deposit, Gateway, GatewayCurrency, GeneralSetting, Plan, Referral, SupportAttachment,
    SupportTicket, TimeSetting, User, UserLogin, WithdrawMethod, Withdrawal,
};

#[laravel::test]
async fn fullname_register_and_username_login_record_logs_and_bonus(app: Application) -> laravel::Result<()> {
    create!(GeneralSetting {
        registration: true,
        signup_bonus_control: true,
        signup_bonus_amount: "25.00".parse::<Decimal>()?,
        balance_demo: "1000.00".parse::<Decimal>()?,
    })
    .await?;

    app.post("/register")
        .form([
            ("fullname", "Budi Santoso"),
            ("username", "budiforex"),
            ("email", "budi@example.com"),
            ("mobile", "081234567890"),
            ("password", "SecretPass123!"),
            ("password_confirmation", "SecretPass123!"),
        ])
        .await
        .assert_redirect_to("/user/dashboard")
        .assert_authenticated();

    let created = User::query()
        .filter(User::username.eq("budiforex"))
        .first()
        .await?
        .expect("registered user");
    assert_eq!(created.firstname.as_deref(), Some("Budi Santoso"));
    assert_eq!(created.lastname, None);
    assert_eq!(created.deposit_wallet, "25.00".parse::<Decimal>()?);

    let login_logs = UserLogin::query()
        .filter(UserLogin::user_id.eq(created.id))
        .count()
        .await?;
    assert_eq!(login_logs, 1);

    let admin_notifs = AdminNotification::query()
        .filter(AdminNotification::user_id.eq(created.id))
        .count()
        .await?;
    assert_eq!(admin_notifs, 1);

    app.get("/logout").await.assert_redirect_to("/login");

    app.post("/login")
        .form([("username", "budiforex"), ("password", "SecretPass123!")])
        .await
        .assert_redirect_to("/user/dashboard")
        .assert_authenticated();

    Ok(())
}

#[laravel::test]
async fn profile_setting_saves_bank_rekening_and_uploads_avatar(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("assets_images")?;

    let user = create!(User::factory() {
        username: "traderpro".to_string(),
        email: "traderpro@example.com",
    })
    .await?;

    app.post("/user/profile-setting")
        .acting_as(&user)
        .form([
            ("firstname", "Trader"),
            ("lastname", "Pro"),
            ("mobile", "081122334455"),
            ("address", "Jl. Sudirman No. 1"),
            ("city", "Jakarta"),
            ("state", "DKI Jakarta"),
            ("zip", "12190"),
            ("rekening_type", "BCA"),
            ("rekening_number", "8877665544"),
            ("rekening_name", "Trader Pro Utama"),
        ])
        .attach("image", Attachment::fake_image("avatar.png", 120, 120))
        .await
        .assert_redirect_to("/user/profile-setting");

    let updated = User::find_or_fail(user.id).await?;
    let rek = updated.parsed_rekening().expect("rekening should be parsed");
    assert_eq!(rek.rekening_type, "BCA");
    assert_eq!(rek.number, "8877665544");
    assert_eq!(rek.name, "Trader Pro Utama");

    let saved_image = updated.image.expect("avatar filename should be saved");
    disk.assert_exists(&format!("user/profile/{saved_image}")).await;

    Ok(())
}

#[laravel::test]
async fn manual_deposit_three_step_flow_uploads_receipt_and_approves(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("assets_images")?;

    let input_form = serde_json::json!({
        "nama": {
            "field_name": "nama",
            "field_level": "Nama Pengirim",
            "type": "text",
            "validation": "required"
        },
        "buktinya": {
            "field_name": "buktinya",
            "field_level": "Bukti Transfer",
            "type": "file",
            "validation": "required"
        }
    })
    .to_string();

    create!(Gateway {
        code: 1005,
        alias: "maybank_indonesia".to_string(),
        name: "MayBank Indonesia".to_string(),
        status: true,
        crypto: false,
        description: Some("Transfer to MayBank 123456".to_string()),
        input_form: Some(input_form.clone()),
    })
    .await?;

    create!(GatewayCurrency {
        name: Some("MayBank Indonesia".to_string()),
        currency: "IDR".to_string(),
        symbol: "Rp".to_string(),
        method_code: 1005,
        gateway_alias: Some("maybank_indonesia".to_string()),
        min_amount: "50.00".parse::<Decimal>()?,
        max_amount: "10000.00".parse::<Decimal>()?,
        percent_charge: "0.00".parse::<Decimal>()?,
        fixed_charge: "5.00".parse::<Decimal>()?,
        rate: "1.00".parse::<Decimal>()?,
        gateway_parameter: Some(input_form),
    })
    .await?;

    let user = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;

    let insert_res = app
        .post("/user/deposit/insert")
        .acting_as(&user)
        .form([("method_code", "1005"), ("currency", "IDR"), ("amount", "200.00")])
        .await;
    insert_res.assert_redirect_to("/user/deposit/preview");

    let preview_res = app
        .get("/user/deposit/preview")
        .acting_as(&user)
        .with_cookies_from(&insert_res)
        .await;
    preview_res.assert_ok();

    let manual_get_res = app
        .get("/user/deposit/manual")
        .acting_as(&user)
        .with_cookies_from(&preview_res)
        .await;
    manual_get_res.assert_ok();

    app.post("/user/deposit/manual")
        .acting_as(&user)
        .with_cookies_from(&manual_get_res)
        .form([("fields[nama]", "Budi Pengirim")])
        .attach("files[buktinya]", Attachment::fake_image("receipt.png", 200, 200))
        .await
        .assert_redirect_to("/user/deposit/history");

    let dep = Deposit::query()
        .filter(Deposit::user_id.eq(user.id))
        .first()
        .await?
        .expect("deposit record");
    assert_eq!(dep.status, 2);

    let detail_val: serde_json::Value = serde_json::from_str(dep.detail.as_deref().expect("detail json"))?;
    assert_eq!(detail_val["nama"]["field_name"], "Budi Pengirim");
    let receipt_file = detail_val["buktinya"]["field_name"].as_str().expect("receipt filename");
    disk.assert_exists(&format!("verify/deposit/{receipt_file}")).await;

    app.post(format!("/admin/deposits/{}/approve", dep.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/deposits");

    let refreshed = User::find_or_fail(user.id).await?;
    assert_eq!(refreshed.deposit_wallet, "200.00".parse::<Decimal>()?);

    Ok(())
}

#[laravel::test]
async fn quick_rekening_withdrawal_and_two_step_method_withdrawal_and_interest_transfer(
    app: Application,
) -> laravel::Result<()> {
    create!(GeneralSetting {
        b_transfer: true,
        f_charge: "1.00".parse::<Decimal>()?,
        p_charge: "2.00".parse::<Decimal>()?,
    })
    .await?;

    let user = create!(User::factory() {
        interest_wallet: "500.00".parse::<Decimal>()?,
        rekening: Some(r#"{"type":"BCA","number":"12345678","name":"Budi"}"#.to_string()),
    })
    .await?;
    let receiver = create!(User::factory() {
        username: "friend99".to_string(),
    })
    .await?;

    // 1. Quick userRekening USDT withdrawal (method_id = None)
    app.post("/user/withdraw")
        .acting_as(&user)
        .form([
            ("method_code", "BCA - 12345678 - Budi"),
            ("currency", "USDT"),
            ("amount", "50.00"),
        ])
        .await
        .assert_redirect_to("/user/withdraw");

    let quick_wd = Withdrawal::query()
        .filter(Withdrawal::user_id.eq(user.id))
        .first()
        .await?
        .expect("quick withdrawal");
    assert_eq!(quick_wd.status, 2);
    assert!(quick_wd.method_id.is_none());

    // 2. Two-step WithdrawMethod preview & submit flow
    let method = create!(WithdrawMethod {
        name: "DANA Digital".to_string(),
        min_limit: "20.00".parse::<Decimal>()?,
        max_limit: "5000.00".parse::<Decimal>()?,
        fixed_charge: "1.00".parse::<Decimal>()?,
        percent_charge: "0.00".parse::<Decimal>()?,
        rate: "1.00".parse::<Decimal>()?,
        currency: "IDR".to_string(),
        user_data: Some(
            serde_json::json!({
                "no_hp": {
                    "field_name": "no_hp",
                    "field_level": "Nomor DANA",
                    "type": "text",
                    "validation": "required"
                }
            })
            .to_string(),
        ),
        status: true,
    })
    .await?;

    let wd_init_res = app
        .post("/user/withdraw")
        .acting_as(&user)
        .form([("method_code", method.id.to_string().as_str()), ("amount", "100.00")])
        .await;
    wd_init_res.assert_redirect_to("/user/withdraw/preview");

    app.post("/user/withdraw/preview")
        .acting_as(&user)
        .with_cookies_from(&wd_init_res)
        .form([("fields[no_hp]", "081299887766")])
        .await
        .assert_redirect_to("/user/withdraw/history");

    // 500 - 50 - 100 = 350 remaining in interest_wallet
    let after_wds = User::find_or_fail(user.id).await?;
    assert_eq!(after_wds.interest_wallet, "350.00".parse::<Decimal>()?);

    // 3. Balance transfer from wallet = 2 (interest_wallet): 100 + (1 + 2%) = 103 deducted
    app.post("/user/transfer-balance")
        .acting_as(&user)
        .form([("wallet", "2"), ("username", "friend99"), ("amount", "100.00")])
        .await
        .assert_redirect_to("/user/transfer-balance");

    let sender_after = User::find_or_fail(user.id).await?;
    assert_eq!(sender_after.interest_wallet, "247.00".parse::<Decimal>()?);
    let receiver_after = User::find_or_fail(receiver.id).await?;
    assert_eq!(receiver_after.deposit_wallet, "100.00".parse::<Decimal>()?);

    Ok(())
}

#[laravel::test]
async fn support_ticket_attachment_upload_download_and_close_work(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("assets_images")?;
    let user = User::factory().create().await?;

    app.post("/ticket/create")
        .acting_as(&user)
        .form([
            ("name", "Ticket User"),
            ("email", "ticket@example.com"),
            ("subject", "Attachment Test"),
            ("message", "Here is my screenshot"),
        ])
        .attach("attachments[]", Attachment::fake_image("proof.png", 100, 100))
        .await
        .assert_redirect();

    let ticket = SupportTicket::query()
        .filter(SupportTicket::user_id.eq(user.id))
        .first()
        .await?
        .expect("created ticket");

    let att = SupportAttachment::query().first().await?.expect("saved attachment");
    disk.assert_exists(&format!("support/{}", att.image)).await;

    app.get(format!("/ticket/download/{}", att.id))
        .acting_as(&user)
        .await
        .assert_ok();

    app.post(format!("/ticket/reply/{}", ticket.ticket))
        .acting_as(&user)
        .form([("replayTicket", "2")])
        .await
        .assert_redirect();

    let closed = SupportTicket::find_or_fail(ticket.id).await?;
    assert_eq!(closed.status, 3);

    Ok(())
}

#[laravel::test]
async fn public_cms_routes_and_new_admin_crud_endpoints_work(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("assets_images")?;

    create!(GeneralSetting {
        sitename: Some("OCFX World".to_string()),
        cur_text: Some("IDR".to_string()),
        cur_sym: Some("Rp".to_string()),
    })
    .await?;

    let time = create!(TimeSetting {
        name: "Hari".to_string(),
        time: 24,
    })
    .await?;

    let plan = create!(Plan {
        name: "Silver Plan".to_string(),
        minimum: "100.00".parse::<Decimal>()?,
        maximum: "1000.00".parse::<Decimal>()?,
        fixed_amount: "0.00".parse::<Decimal>()?,
        interest: "10.00".parse::<Decimal>()?,
        interest_status: true,
        times: time.time,
        status: true,
        capital_back_status: true,
        lifetime_status: false,
        repeat_time: 5,
    })
    .await?;

    // Public routes
    app.get("/contact").await.assert_ok();
    app.get("/blog").await.assert_ok();
    app.get("/plan").await.assert_ok();

    app.post("/contact")
        .form([
            ("name", "Visitor"),
            ("email", "visitor@example.com"),
            ("subject", "Pre-sales inquiry"),
            ("message", "Hello support!"),
        ])
        .await
        .assert_redirect_to("/contact");

    let calc_res = app
        .post("/planCalculator")
        .json(serde_json::json!({
            "planId": plan.id,
            "investAmount": "200"
        }))
        .await;
    calc_res.assert_ok();

    // Admin login with username & new Admin CRUD endpoints
    let admin = create!(User::factory().admin() {
        username: "superadmin".to_string(),
        email: "superadmin@example.com",
        password: "AdminPassword123!",
    })
    .await?;

    app.post("/admin/login")
        .form([("username", "superadmin"), ("password", "AdminPassword123!")])
        .await
        .assert_redirect_to("/admin/dashboard");

    let member = User::factory().create().await?;

    app.get(format!("/admin/user/detail/{}", member.id))
        .acting_as(&admin)
        .await
        .assert_ok();

    app.post(format!("/admin/user/update/{}", member.id))
        .acting_as(&admin)
        .form([
            ("username", member.username.as_str()),
            ("firstname", "EditedFirst"),
            ("email", member.email.as_str()),
            ("balance_demo", "2500.00"),
            ("freelive", "1"),
            ("rekening_type", "Mandiri"),
            ("rekening_number", "900112233"),
            ("rekening_name", "Edited Member"),
            ("status", "true"),
            ("ev", "true"),
            ("sv", "true"),
        ])
        .await
        .assert_redirect_to(format!("/admin/user/detail/{}", member.id));

    let updated_member = User::find_or_fail(member.id).await?;
    assert_eq!(updated_member.freelive, 1);
    assert_eq!(updated_member.parsed_rekening().unwrap().rekening_type, "Mandiri");

    // Admin Manual Gateway CRUD
    app.post("/admin/deposit/gateway/manual")
        .acting_as(&admin)
        .form([
            ("name", "BCA Manual"),
            ("currency", "IDR"),
            ("symbol", "Rp"),
            ("rate", "1"),
            ("min_limit", "50"),
            ("max_limit", "50000"),
            ("fixed_charge", "0"),
            ("percent_charge", "0"),
            ("instruction", "Transfer to BCA 8899"),
            ("field_names[]", "Pengirim"),
            ("field_types[]", "text"),
            ("field_validations[]", "required"),
        ])
        .attach("image", Attachment::fake_image("bca.png", 100, 100))
        .await
        .assert_redirect_to("/admin/deposit/gateway/manual");

    assert!(
        Gateway::query()
            .filter(Gateway::name.eq("BCA Manual"))
            .first()
            .await?
            .is_some()
    );

    // Admin Withdraw Method CRUD
    app.post("/admin/withdraw/method")
        .acting_as(&admin)
        .form([
            ("name", "OVO Instant"),
            ("currency", "IDR"),
            ("rate", "1"),
            ("delay", "15 Menit"),
            ("min_limit", "25"),
            ("max_limit", "10000"),
            ("fixed_charge", "1"),
            ("percent_charge", "0"),
            ("field_names[]", "Nomor OVO"),
            ("field_types[]", "text"),
            ("field_validations[]", "required"),
        ])
        .attach("image", Attachment::fake_image("ovo.png", 100, 100))
        .await
        .assert_redirect_to("/admin/withdraw/method");

    assert!(
        WithdrawMethod::query()
            .filter(WithdrawMethod::name.eq("OVO Instant"))
            .first()
            .await?
            .is_some()
    );

    // Admin Referral levels & Time Setting
    app.post("/admin/referral")
        .acting_as(&admin)
        .form([("commission_type", "deposit"), ("percents[]", "5"), ("percents[]", "2")])
        .await
        .assert_redirect_to("/admin/referral");

    assert_eq!(
        Referral::query()
            .filter(Referral::commission_type.eq("deposit"))
            .count()
            .await?,
        2
    );

    app.post("/admin/time-setting")
        .acting_as(&admin)
        .form([("name", "Minggu"), ("time", "168")])
        .await
        .assert_redirect_to("/admin/time-setting");

    app.get("/admin/buysell").acting_as(&admin).await.assert_ok();
    app.get("/admin/users/login/history")
        .acting_as(&admin)
        .await
        .assert_ok();
    app.get("/admin/notifications").acting_as(&admin).await.assert_ok();

    Ok(())
}
