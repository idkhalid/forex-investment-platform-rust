use laravel::db::seeder;
use laravel::model::create;
use laravel::numeric::Decimal;

use crate::models::{
    Admin, Frontend, Gateway, GatewayCurrency, GeneralSetting, Plan, PromotionTool, Referral, TimeSetting, User,
    WithdrawMethod,
};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    create!(Admin::factory() {
        name: "Supper Admin",
        username: "admin",
        email: "admin@autotrading.my.id",
        image: Some("5eea09e65cefb1592396262.jpg".to_string()),
        password: "password",
    })
    .await?;

    create!(User::factory() {
        firstname: Some("Supper".to_string()),
        lastname: Some("Admin".to_string()),
        username: "admin",
        email: "admin@autotrading.my.id",
        is_admin: true,
        balance_demo: "1000".parse::<Decimal>()?,
    })
    .await?;

    create!(User::factory() {
        firstname: Some("Dirhank".to_string()),
        lastname: Some("Jr".to_string()),
        username: "dirhank",
        email: "dirhank@gmail.com",
        mobile: Some("6285255252225".to_string()),
        address: Some(r#"{"address":"","state":"","zip":"","country":"Indonesia","city":""}"#.to_string()),
        deposit_wallet: "10.00".parse::<Decimal>()?,
        balance_demo: "1000".parse::<Decimal>()?,
        freelive: 0,
    })
    .await?;

    create!(User::factory() {
        firstname: Some("Test".to_string()),
        lastname: Some("User".to_string()),
        username: "testuser",
        email: "test@example.com",
        deposit_wallet: "5000.00".parse::<Decimal>()?,
        balance_demo: "1000".parse::<Decimal>()?,
        freelive: 0,
    })
    .await?;

    create!(GeneralSetting {
        sitename: Some("Auto Trading".to_string()),
        cur_text: Some("IDR".to_string()),
        cur_sym: Some("Rp".to_string()),
        email_from: Some("do-not-reply@email.com".to_string()),
        base_color: Some("CCA354".to_string()),
        secondary_color: Some("000000".to_string()),
        active_template: Some("cork".to_string()),
        registration: true,
        en: true,
        deposit_commission: true,
        invest_commission: true,
        invest_return_commission: true,
        b_transfer: true,
        f_charge: "2.00".parse::<Decimal>()?,
        p_charge: "3.00".parse::<Decimal>()?,
        balance_demo: "1000.00".parse::<Decimal>()?,
        freelive: 0,
        off_day: Some(r#"{}"#.to_string()),
    })
    .await?;

    for (name, time) in [
        ("Jam", 1),
        ("Hari", 24),
        ("Minggu", 168),
        ("Bulan", 720),
        ("Tahun", 8760),
    ] {
        create!(TimeSetting { name, time }).await?;
    }

    create!(Plan {
        name: "Basic",
        minimum: "500.00".parse::<Decimal>()?,
        maximum: "1000.00".parse::<Decimal>()?,
        fixed_amount: "0.00".parse::<Decimal>()?,
        interest: "10.00".parse::<Decimal>()?,
        interest_status: true,
        times: 1,
        status: true,
        featured: true,
        capital_back_status: true,
        lifetime_status: false,
        repeat_time: 1,
    })
    .await?;

    create!(Plan {
        name: "Silver Plan",
        minimum: "1000.00".parse::<Decimal>()?,
        maximum: "10000.00".parse::<Decimal>()?,
        fixed_amount: "0.00".parse::<Decimal>()?,
        interest: "7.50".parse::<Decimal>()?,
        interest_status: true,
        times: 24,
        status: true,
        featured: true,
        capital_back_status: true,
        lifetime_status: false,
        repeat_time: 14,
    })
    .await?;

    create!(Plan {
        name: "Gold Lifetime",
        minimum: "0.00".parse::<Decimal>()?,
        maximum: "5000.00".parse::<Decimal>()?,
        fixed_amount: "5000.00".parse::<Decimal>()?,
        interest: "3.00".parse::<Decimal>()?,
        interest_status: true,
        times: 24,
        status: true,
        featured: false,
        capital_back_status: false,
        lifetime_status: true,
        repeat_time: 0,
    })
    .await?;

    for commission_type in ["deposit", "invest", "interest"] {
        for (level, pct) in [(1, "5.00"), (2, "2.00"), (3, "0.50")] {
            create!(Referral {
                commission_type,
                level,
                percent: pct.parse::<Decimal>()?,
                status: true,
            })
            .await?;
        }
    }

    let maybank_form = r#"{"nama":{"field_name":"nama","field_level":"Nama","type":"text","validation":"required"},"catatan":{"field_name":"catatan","field_level":"Catatan","type":"textarea","validation":"nullable"},"buktinya":{"field_name":"buktinya","field_level":"Buktinya","type":"file","validation":"required"}}"#;

    create!(Gateway {
        code: 1001,
        alias: "maybank_indonesia",
        image: Some("61eb4aafab03e1642810031.jpg".to_string()),
        name: "MayBank Indonesia",
        status: true,
        parameters: Some("[]".to_string()),
        supported_currencies: Some("[]".to_string()),
        crypto: false,
        description: Some("Silahkan Transfer ke nomor rekening dibawah ini :&nbsp;<br>123456789".to_string(),),
        input_form: Some(maybank_form.to_string()),
    })
    .await?;

    create!(GatewayCurrency {
        name: Some("MayBank Indonesia".to_string()),
        currency: "Rupiah",
        symbol: "Rp",
        method_code: 1001,
        gateway_alias: Some("maybank_indonesia".to_string()),
        min_amount: "10000.00".parse::<Decimal>()?,
        max_amount: "5000000.00".parse::<Decimal>()?,
        percent_charge: "0.00".parse::<Decimal>()?,
        fixed_charge: "2500.00".parse::<Decimal>()?,
        rate: "1.00".parse::<Decimal>()?,
        image: Some("61eb4aafab03e1642810031.jpg".to_string()),
        gateway_parameter: Some(maybank_form.to_string()),
    })
    .await?;

    let cimb_form = r#"{"tess":{"field_name":"tess","field_level":"Tess","type":"file","validation":"required"}}"#;
    create!(Gateway {
        code: 1000,
        alias: "cimb",
        image: Some("61df1bd394c041642011603.jpeg".to_string()),
        name: "CIMB",
        status: false,
        parameters: Some("[]".to_string()),
        supported_currencies: Some("[]".to_string()),
        crypto: false,
        description: Some("Tessss<div>Tessss</div><div>Tessss</div>".to_string()),
        input_form: Some(cimb_form.to_string()),
    })
    .await?;

    let wd_form = r#"{"nama_bank":{"field_name":"nama_bank","field_level":"Nama Bank","type":"text","validation":"required"},"nama_rekening":{"field_name":"nama_rekening","field_level":"Nama Rekening","type":"text","validation":"required"},"no_rekening":{"field_name":"no_rekening","field_level":"No Rekening","type":"text","validation":"required"}}"#;

    create!(WithdrawMethod {
        name: "Uang Digital (DANA,OVO,GOPAY,SPay)",
        image: Some("672f9101cf00a1731170561.jpg".to_string()),
        min_limit: "10000.00".parse::<Decimal>()?,
        max_limit: "1000000.00".parse::<Decimal>()?,
        delay: Some("1".to_string()),
        fixed_charge: "2500.00".parse::<Decimal>()?,
        rate: "1.00".parse::<Decimal>()?,
        percent_charge: "0.00".parse::<Decimal>()?,
        currency: "Rupiah",
        user_data: Some(wd_form.to_string()),
        description: Some("<br>".to_string()),
        status: true,
    })
    .await?;

    create!(PromotionTool {
        name: "AutoTrading Banner 728x90",
        banner: "5fce371bad7db1607350043.jpg",
    })
    .await?;

    for (data_keys, data_values) in [
        (
            "contact.content",
            r#"{"has_image":"1","heading":"Contact With Us","sub_heading":"If you have any questions or queries that are not answered on our website, please feel free to contact us. We will try to respond to you as soon as possible. Thank you so much.","image":"5fce3861b2a1c1607350369.jpg"}"#,
        ),
        (
            "contact.element",
            r#"{"icon":"<i class=\"las la-phone\"></i>","title":"Phone Number","content":"+62 345 6789 1002"}"#,
        ),
        (
            "contact.element",
            r#"{"icon":"<i class=\"las la-envelope-open\"></i>","title":"Email Address","content":"info@autotrading.my.id"}"#,
        ),
        (
            "contact.element",
            r#"{"icon":"<i class=\"las la-map-marker\"></i>","title":"Office Address","content":"Jl. Lap Merpati 14, Jakarta Selatan"}"#,
        ),
        (
            "plan.content",
            r#"{"heading_w":"Investment","heading_c":"Plans","sub_heading":"To make a solid investment, you have to know where you are investing. Find a plan which is best for you."}"#,
        ),
        (
            "blog.content",
            r#"{"heading":"Our Latest News","sub_heading":"you will get each update about our system and the world market in this area. Keep checking our Latest News to be in touch."}"#,
        ),
        (
            "blog.element",
            r#"{"has_image":"1","title":"Voluptatum est expedita officia established fact","description":"It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. Automated algorithmic forex trading empowers investors with disciplined execution and risk management.","image":"5fce37604096d1607350112.jpg"}"#,
        ),
        (
            "blog.element",
            r#"{"has_image":"1","title":"Amet quisquam ut vitae debitis iste","description":"Real-time deep learning models analyze global currency pairs and crypto markets 24/7 to capture high-probability opportunities while minimizing drawdown.","image":"5fce3776cc0b61607350134.jpg"}"#,
        ),
        (
            "blog.element",
            r#"{"has_image":"1","title":"It is a long established fact that a reader","description":"Diversifying across multiple investment plans and compounding daily or hourly returns provides consistent portfolio growth in volatile markets.","image":"5fce378a3206a1607350154.jpg"}"#,
        ),
        (
            "links.element",
            r#"{"title":"Privacy & Policy","content":"<h2>Privacy Policy</h2><p>We respect your privacy and protect all personal and financial data with industry-standard encryption.</p>"}"#,
        ),
        (
            "links.element",
            r#"{"title":"Terms & Condition","content":"<h2>Terms & Conditions</h2><p>By registering and investing on Auto Trading, you agree to abide by our platform rules and risk disclosure guidelines.</p>"}"#,
        ),
    ] {
        create!(Frontend {
            data_keys,
            data_values: Some(data_values.to_string()),
        })
        .await?;
    }

    Ok(())
}
