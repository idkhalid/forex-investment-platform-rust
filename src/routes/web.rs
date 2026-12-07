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
        route.get("/register/{reference}", auth::registrations::create_with_referral);
        route.post("/register", auth::registrations::store);

        route.get("/admin/login", admin::sessions::create);
        route.post("/admin/login", admin::sessions::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::sessions::destroy);
        route.get("/user/dashboard", user::dashboard::show);

        route
            .prefix("/admin")
            .middleware(ensure_admin)
            .group(|route| {
                route.get("/dashboard", admin::dashboard::show);
            });
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
