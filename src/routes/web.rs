use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{admin, auth, user, welcome};
use crate::http::middleware::ensure_admin;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::sessions::create);
        route.post("/login", auth::sessions::store);

        route.get("/register", auth::registrations::create);
        route.get(
            "/register/{reference}",
            auth::registrations::create_with_referral,
        );
        route.post("/register", auth::registrations::store);

        route.get("/admin/login", admin::sessions::create);
        route.post("/admin/login", admin::sessions::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::sessions::destroy);

        route.prefix("/user").group(|route| {
            route.get("/dashboard", user::dashboard::show);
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

                route.get("/deposits", admin::deposits::index);
                route.post("/deposits/{deposit}/approve", admin::deposits::approve);
                route.post("/deposits/{deposit}/reject", admin::deposits::reject);

                route.get("/withdrawals", admin::withdrawals::index);
                route.post("/withdrawals/{withdrawal}/approve", admin::withdrawals::approve);
                route.post("/withdrawals/{withdrawal}/reject", admin::withdrawals::reject);
            });
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
