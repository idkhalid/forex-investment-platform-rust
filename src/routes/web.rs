use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{admin, auth, user, welcome};
use crate::http::middleware::ensure_admin;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.post("/subscribe", welcome::subscribe);
    route.get("/contact", welcome::contact);
    route.post("/contact", welcome::contact_submit);
    route.get("/blog", welcome::blog);
    route.get("/blog/details/{slug}/{id}", welcome::blog_details);
    route.get("/plan", welcome::plan);
    route.post("/planCalculator", welcome::plan_calculator);
    route.get("/links/{slug}/{id}", welcome::link_details);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::sessions::create);
        route.post("/login", auth::sessions::store);

        route.get("/register", auth::registrations::create);
        route.get("/register/{reference}", auth::registrations::create_with_referral);
        route.post("/register", auth::registrations::store);

        route.get("/password/reset", auth::passwords::create);
        route.post("/password/email", auth::passwords::store);
        route.get("/password/reset/{token}", auth::passwords::edit);
        route.post("/password/reset", auth::passwords::update_password);

        route.get("/admin/login", admin::sessions::create);
        route.post("/admin/login", admin::sessions::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.get("/logout", auth::sessions::destroy);
        route.post("/logout", auth::sessions::destroy);

        route.prefix("/ticket").group(|route| {
            route.get("/", user::tickets::index);
            route.get("/new", user::tickets::create);
            route.post("/create", user::tickets::store);
            route.get("/view/{identifier}", user::tickets::show);
            route.post("/reply/{identifier}", user::tickets::reply);
            route.get("/download/{attachment_id}", user::tickets::download);
        });

        route.prefix("/user").group(|route| {
            route.get("/dashboard", user::dashboard::show);
            route.get("/profile-setting", user::profile::edit);
            route.post("/profile-setting", user::profile::update_profile);
            route.get("/change-password", user::profile::edit_password);
            route.post("/change-password", user::profile::update_password);
            route.get("/plan", user::plans::index);
            route.post("/plans", user::plans::store);
            route.get("/interest/log", user::invests::index);
            route.get("/transactions/deposit-wallet", user::transactions::deposit_wallet);
            route.get("/transactions/interest-wallet", user::transactions::interest_wallet);
            route.get("/referral/users", user::referrals::index);
            route.get("/referral/commissions/{commission_type}", user::referrals::commissions);
            route.get("/promotional-tool", user::promotions::index);
            route.get("/twofactor", user::twofactor::show);
            route.post("/twofactor/enable", user::twofactor::enable);
            route.post("/twofactor/disable", user::twofactor::disable);

            route.get("/deposit", user::deposits::index);
            route.post("/deposit", user::deposits::store);
            route.post("/deposit/insert", user::deposits::insert);
            route.get("/deposit/preview", user::deposits::preview);
            route.get("/deposit/manual", user::deposits::manual_confirm);
            route.post("/deposit/manual", user::deposits::manual_update);
            route.get("/deposit/history", user::deposits::history);

            route.get("/withdraw", user::withdrawals::index);
            route.post("/withdraw", user::withdrawals::store);
            route.get("/withdraw/preview", user::withdrawals::preview);
            route.post("/withdraw/preview", user::withdrawals::submit);
            route.get("/withdraw/history", user::withdrawals::history);

            route.get("/transfer-balance", user::transfers::index);
            route.post("/transfer-balance", user::transfers::store);

            route.get("/trade", user::trades::index);
            route.post("/trade", user::trades::store);
            route.get("/tradelist", user::trades::list);
            route.get("/detaildata/{id}", user::trades::detaildata);
        });

        route.prefix("/admin").middleware(ensure_admin).group(|route| {
            route.get("/dashboard", admin::dashboard::show);
            route.get("/notifications", admin::settings::notifications);
            route.post("/notifications/read-all", admin::settings::read_all_notifications);

            route.get("/setting", admin::settings::edit);
            route.post("/setting", admin::settings::update_setting);
            route.post("/setting/logo-icon", admin::settings::update_logo_icon);

            route.get("/referral", admin::referrals::index);
            route.post("/referral", admin::referrals::store);
            route.post("/referral/toggle/{commission_type}", admin::referrals::toggle_type);

            route.get("/time-setting", admin::time_settings::index);
            route.post("/time-setting", admin::time_settings::store);
            route.post("/time-setting/{time_setting}/update", admin::time_settings::update_time);
            route.post("/time-setting/{time_setting}/remove", admin::time_settings::destroy);

            route.get("/holiday-setting", admin::holidays::index);
            route.post("/holiday-setting", admin::holidays::store);
            route.post("/holiday-remove/{holiday}", admin::holidays::destroy);
            route.post("/offday-setting", admin::holidays::update_offday);

            route.get("/report/transactions", admin::reports::transactions);
            route.get("/report/invests", admin::reports::invests);
            route.get("/report/commissions", admin::reports::commissions);

            route.get("/promotional-tool", admin::promotions::index);
            route.post("/promotional-tool", admin::promotions::store);
            route.post("/promotional-tool/{promotion_tool}/remove", admin::promotions::destroy);

            route.get("/subscribers", admin::subscribers::index);
            route.post("/subscribers/{subscriber}/remove", admin::subscribers::destroy);

            route.get("/users", admin::users::index);
            route.get("/user/detail/{user}", admin::users::show);
            route.post("/user/update/{user}", admin::users::update_user);
            route.post("/users/{user}/toggle-status", admin::users::toggle_status);
            route.post("/users/{user}/balance", admin::users::adjust_balance);
            route.get("/buysell", admin::users::buysell);
            route.get("/users/login/history", admin::users::login_history);

            route.get("/plans", admin::plans::index);
            route.post("/plans", admin::plans::store);
            route.post("/plans/{plan}/update", admin::plans::update_plan);
            route.post("/plans/{plan}/toggle-status", admin::plans::toggle_status);

            route.get("/deposit/gateway/manual", admin::gateways::index);
            route.post("/deposit/gateway/manual", admin::gateways::store);
            route.post(
                "/deposit/gateway/manual/{gateway}/update",
                admin::gateways::update_gateway,
            );
            route.post("/deposit/gateway/manual/{gateway}/toggle", admin::gateways::toggle);

            route.get("/deposits", admin::deposits::index);
            route.post("/deposits/{deposit}/approve", admin::deposits::approve);
            route.post("/deposits/{deposit}/reject", admin::deposits::reject);

            route.get("/withdraw/method", admin::withdraw_methods::index);
            route.post("/withdraw/method", admin::withdraw_methods::store);
            route.post(
                "/withdraw/method/{withdraw_method}/update",
                admin::withdraw_methods::update_method,
            );
            route.post(
                "/withdraw/method/{withdraw_method}/toggle",
                admin::withdraw_methods::toggle,
            );

            route.get("/withdrawals", admin::withdrawals::index);
            route.post("/withdrawals/{withdrawal}/approve", admin::withdrawals::approve);
            route.post("/withdrawals/{withdrawal}/reject", admin::withdrawals::reject);

            route.get("/tickets", admin::tickets::index);
            route.get("/tickets/{support_ticket}", admin::tickets::show);
            route.post("/tickets/{support_ticket}/reply", admin::tickets::reply);
            route.post("/tickets/{support_ticket}/close", admin::tickets::close);
        });
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
