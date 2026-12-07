use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{admin, auth, user, welcome};
use crate::http::middleware::ensure_admin;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.post("/subscribe", welcome::subscribe);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::sessions::create);
        route.post("/login", auth::sessions::store);

        route.get("/register", auth::registrations::create);
        route.get(
            "/register/{reference}",
            auth::registrations::create_with_referral,
        );
        route.post("/register", auth::registrations::store);

        route.get("/password/reset", auth::passwords::create);
        route.post("/password/email", auth::passwords::store);
        route.get("/password/reset/{token}", auth::passwords::edit);
        route.post("/password/reset", auth::passwords::update_password);

        route.get("/admin/login", admin::sessions::create);
        route.post("/admin/login", admin::sessions::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::sessions::destroy);

        route.prefix("/ticket").group(|route| {
            route.get("/", user::tickets::index);
            route.post("/create", user::tickets::store);
            route.get("/view/{support_ticket}", user::tickets::show);
            route.post("/reply/{support_ticket}", user::tickets::reply);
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
            route.get(
                "/transactions/deposit-wallet",
                user::transactions::deposit_wallet,
            );
            route.get(
                "/transactions/interest-wallet",
                user::transactions::interest_wallet,
            );
            route.get("/referral/users", user::referrals::index);
            route.get(
                "/referral/commissions/{commission_type}",
                user::referrals::commissions,
            );
            route.get("/promotional-tool", user::promotions::index);
            route.get("/twofactor", user::twofactor::show);
            route.post("/twofactor/enable", user::twofactor::enable);
            route.post("/twofactor/disable", user::twofactor::disable);

            route.get("/deposit", user::deposits::index);
            route.post("/deposit", user::deposits::store);
            route.get("/deposit/history", user::deposits::history);

            route.get("/withdraw", user::withdrawals::index);
            route.post("/withdraw", user::withdrawals::store);
            route.get("/withdraw/history", user::withdrawals::history);

            route.get("/transfer-balance", user::transfers::index);
            route.post("/transfer-balance", user::transfers::store);

            route.get("/trade", user::trades::index);
            route.post("/trade", user::trades::store);
            route.get("/tradelist", user::trades::list);
        });

        route
            .prefix("/admin")
            .middleware(ensure_admin)
            .group(|route| {
                route.get("/dashboard", admin::dashboard::show);
                route.get("/setting", admin::settings::edit);
                route.post("/setting", admin::settings::update_setting);

                route.get("/holiday-setting", admin::holidays::index);
                route.post("/holiday-setting", admin::holidays::store);
                route.post("/holiday-remove/{holiday}", admin::holidays::destroy);
                route.post("/offday-setting", admin::holidays::update_offday);

                route.get("/report/transactions", admin::reports::transactions);
                route.get("/report/invests", admin::reports::invests);
                route.get("/report/commissions", admin::reports::commissions);

                route.get("/promotional-tool", admin::promotions::index);
                route.post("/promotional-tool", admin::promotions::store);
                route.post(
                    "/promotional-tool/{promotion_tool}/remove",
                    admin::promotions::destroy,
                );

                route.get("/subscribers", admin::subscribers::index);
                route.post("/subscribers/{subscriber}/remove", admin::subscribers::destroy);

                route.get("/users", admin::users::index);
                route.post("/users/{user}/toggle-status", admin::users::toggle_status);
                route.post("/users/{user}/balance", admin::users::adjust_balance);

                route.get("/plans", admin::plans::index);
                route.post("/plans", admin::plans::store);
                route.post("/plans/{plan}/toggle-status", admin::plans::toggle_status);

                route.get("/deposits", admin::deposits::index);
                route.post("/deposits/{deposit}/approve", admin::deposits::approve);
                route.post("/deposits/{deposit}/reject", admin::deposits::reject);

                route.get("/withdrawals", admin::withdrawals::index);
                route.post(
                    "/withdrawals/{withdrawal}/approve",
                    admin::withdrawals::approve,
                );
                route.post(
                    "/withdrawals/{withdrawal}/reject",
                    admin::withdrawals::reject,
                );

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
