# AutoTrading Platform (Laravel for Rust)

A full-stack forex & cryptocurrency investment and demo trading platform built with **Laravel for Rust** (`laravel-rust`), **Inertia.js v3**, **React 19**, **TypeScript**, and **MySQL**, ported from the original Laravel PHP architecture.

---

## Features

- **1:1 Cork & ViserLab Theme Parity:** Exact 1:1 layout, forms, modals, expandable cards, and stylesheets from the original Laravel PHP platform (`cork` user dashboard, `landing2` marketing pages, and `ViserLab` default-version Admin Panel).
- **Multi-Wallet System:** Separate `deposit_wallet`, `interest_wallet`, and `balance_demo` (`FREE` / `REAL` mode) balances with atomic database transactions (`db::transaction`) and full `transactions` ledger tracking.
- **Profile, Bank Account (`rekening`) & Avatar Uploads (`/user/profile-setting`):**
  - Full user profile settings including **Bank Type**, **Account Number**, **Name of Account** (`users.rekening` JSON), full address fields, and multipart **Profile Picture** upload stored directly to `public/assets/images/user/profile/`.
- **Investment Plans & Automated Scheduler:**
  - Flexible min/max or fixed-amount plans with percentage or fixed returns, custom `TimeSetting` intervals (`Jam`, `Hari`, `Minggu`, `Bulan`, `Tahun`), and optional capital-back or lifetime schedules.
  - Plan purchase from `deposit_wallet`, `interest_wallet`, or direct `checkout` deposit flow (`/planCalculator` live profit preview included).
  - Built-in background scheduler (`src/console/mod.rs`) running every 5 minutes to distribute interest payouts while skipping configured `off_day` weekdays and `holidays`.
- **Binary & Forex Trading Terminal (`/user/trade`):**
  - Embedded TradingView chart widget, live ticker tape, 19 Forex & Crypto pairs (`BTC`, `ETH`, `EUR/USD`, `GBP/USD`, `USD/JPY`, `XAU`, etc.), Buy/Sell orders (`30s` to `1mo` durations), live trade detail endpoint (`/user/detaildata/{id}`), and automated 1-minute settlement.
- **Multi-Level Referral System:**
  - Referral registration links (`/register/{username}`), configurable multi-level commission percentages for `deposit`, `invest`, and `interest`, commission logs, and promotional banner tools (`/user/promotional-tool`).
- **3-Step Manual Deposits, Withdrawals & Balance Transfer:**
  - **3-Step Manual Deposit Flow** (`/user/deposit` -> `/user/deposit/preview` -> `/user/deposit/manual`) rendering dynamic admin-configured text/textarea/file fields and saving uploaded payment proof images to `public/assets/images/verify/deposit/`.
  - **Dual Withdrawal Modes** (`/user/withdraw`): quick USDT/Bank withdrawal using the user's saved `rekening` destination, plus 2-step `WithdrawMethod` preview & dynamic form submission (`/user/withdraw/preview`).
  - User-to-user balance transfer (`/user/transfer-balance`) from either `deposit_wallet` or `interest_wallet` with live fixed + percentage charge calculation.
- **Security, Public CMS & Support Tickets:**
  - Username or email login (`/login` & `/admin/login`), full-name registration with login IP/browser/OS history (`user_logins`) and admin notifications (`admin_notifications`), Google Authenticator TOTP 2FA (`/user/twofactor`), public `/blog`, `/contact`, `/plan`, and `/links/{slug}/{id}` CMS pages, and multi-attachment support tickets (`/ticket`, `/ticket/new`, `/ticket/download/{id}`).
- **Full Admin Panel (`/admin`):**
  - Complete ViserLab Admin Panel: 16-card overview dashboard, user detail editor (`rekening`, `freelive`, `balance_demo`, verification flags, add/subtract balance modal), manual deposit gateway & withdraw method CRUD with dynamic form builders and image uploads, deposit/withdrawal proof inspection & approval/rejection modals, multi-level referral generator, time settings, plan CRUD, buy/sell trade log, user login history, support ticket replies with attachments, logo/favicon upload, and general settings.
- **REST API (`/api/*`):**
  - Stateless Bearer token authentication (`ApiTokens` `RequestGuard` with SHA-256 hashed tokens) for `/api/login`, `/api/register`, `/api/general-setting`, and `/api/user/dashboard`.

---

## Tech Stack

- **Backend:** Rust (`edition = "2024"`, `rust-version = "1.99"`), `laravel-rust` `0.2`, SQLx (`MySQL` / `MariaDB`)
- **Frontend:** Inertia.js v3, React 19, TypeScript, Vite Plus (`vp`), Cork & Landing2 Bootstrap 4 theme assets (`public/assets/`)
- **Testing:** `#[laravel::test]` integration suite (`tests/*.rs`)

---

## Requirements

- **Rust** `1.99+` (via [rustup.rs](https://rustup.rs/))
  - On Windows: **Visual Studio Build Tools** with the *Desktop development with C++* (`MSVC` linker `link.exe`) workload.
- **Node.js** `22.18+` (LTS) and **npm**
- **MySQL** `8.0+` or **MariaDB** `10.4+`
- **Laravel CLI** (optional, or run commands via `cargo run -- <command>`)

---

## Local Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/idkhalid/forex-investment-platform-rust.git
   cd forex-investment-platform-rust
   ```

2. **Install frontend dependencies and build assets:**

   ```bash
   npm install
   npm run build
   ```

3. **Configure environment variables:**

   Copy `.env.example` to `.env` (if not already present) and configure your MySQL connection:

   ```env
   APP_NAME="AutoTrading"
   APP_ENV=local
   APP_DEBUG=true
   APP_URL=http://localhost:8000

   DB_CONNECTION=mysql
   DATABASE_URL=mysql://root@127.0.0.1/trading_forex_rust
   ```

   For running automated tests, configure `.env.testing`:

   ```env
   APP_NAME="AutoTrading"
   APP_ENV=testing
   APP_DEBUG=true
   APP_URL=http://localhost:8000

   DB_CONNECTION=mysql
   DATABASE_URL=mysql://root@127.0.0.1/trading_forex_rust_test
   ```

4. **Create the MySQL databases:**

   ```sql
   CREATE DATABASE IF NOT EXISTS trading_forex_rust CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE DATABASE IF NOT EXISTS trading_forex_rust_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

5. **Run database migrations and seeders:**

   ```bash
   cargo run -- migrate:fresh --seed
   ```

   This runs all 30 migrations and seeds 1:1 reference settings, time intervals, investment plans, referral levels, manual deposit gateways, withdrawal methods, promotional banners, CMS pages, and default accounts.

6. **Start the development server:**

   ```bash
   npm run dev
   ```

   *(Or `laravel dev` if you have the Laravel CLI installed.)*  
   Open `http://localhost:8000` in your browser.

---

## Default Seeded Accounts

- **User Account:** `testuser` (or `test@example.com`) / `password` (`/login`)
- **Reference User Account:** `dirhank` (or `dirhank@autotrading.my.id`) / `password` (`/login`)
- **Admin Account:** `admin` (or `admin@autotrading.my.id`) / `password` (`/admin/login`)

> **Note:** Change default credentials before deploying to production.

---

## Verification & Testing

```bash
# Run Rust integration tests
cargo test

# Lint Rust code
cargo clippy --all-targets

# Typecheck & build frontend assets
npm run types:check
npm run build
```
