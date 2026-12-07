use laravel::auth::Authenticate;
use laravel::prelude::*;
use serde_json::json;

use crate::http::guards::ApiTokens;
use crate::http::handlers::api;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));
    route.get("/general-setting", api::basic::general_setting);
    route.post("/login", api::auth::login);
    route.post("/register", api::auth::register);

    route
        .prefix("/user")
        .middleware(Authenticate::via::<ApiTokens>())
        .group(|route| {
            route.get("/dashboard", api::user::dashboard);
        });

    route.fallback(async || laravel::abort(404));
}
