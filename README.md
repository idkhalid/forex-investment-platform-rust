# AutoTrading Platform (Laravel for Rust)

A full-stack forex & cryptocurrency investment and demo trading platform built with **Laravel for Rust** (`laravel-rust`), **Inertia.js v3**, **React 19**, **TypeScript**, and **MySQL**, ported from the original Laravel PHP architecture.

---

## Features

- **Multi-Wallet System:** Separate `deposit_wallet`, `interest_wallet`, and `balance_demo` balances with atomic database transactions (`db::transaction`) and full `transactions` ledger tracking.
- **Investment Plans & Automated Scheduler:**
  - Flexible min/max or fixed-amount plans with percentage or fixed returns and optional capital-back or lifetime schedules.
  - Built-in background scheduler (`src/console/mod.rs`) running every 5 minutes to distribute interest payouts while skipping configured `off_day` weekdays and `holidays`.
- **Demo Trading Terminal (`/user/trade`):**
  - Embedded TradingView chart widget and live ticker tape.
  - Buy/Sell orders (`30s` to `1M` durations) backed by live BTC/USD market pricing (Coinlore API) and automated 1-minute server-side settlement.
- **Multi-Level Referral System:**
  - Referral registration links (`/register/{username}`), configurable commission levels for `deposit`, `invest`, and `interest`, and promotional HTML banner tools (`/user/promotional-tool`).
- **Deposits, Withdrawals & Balance Transfer:**
  - Deposit and withdrawal request workflows with fee calculation, history logs, and admin approval/rejection (automatic refund to `interest_wallet` on withdrawal rejection).
  - User-to-user `deposit_wallet` balance transfer with configurable fixed and percentage fees.
- **Security & Support:**
  - Session authentication for users and admins, Google Authenticator TOTP 2FA (`/user/twofactor`), profile & password management, and support tickets (`/ticket`).
- **Admin Panel (`/admin`):**
  - Overview stats, user ban/unban & balance adjustments, investment plan creation & toggling, deposit/withdrawal approvals, support ticket replies, and general settings (`/admin/setting`).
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

   This runs all 24 migrations and seeds default settings, time intervals, investment plans, referral levels, deposit gateways, withdrawal methods, promotional banners, and default accounts.

6. **Start the development server:**

   ```bash
   npm run dev
   ```

   *(Or `laravel dev` if you have the Laravel CLI installed.)*  
   Open `http://localhost:8000` in your browser.

---

## Default Seeded Accounts

- **User Account:** `test@example.com` / `password` (`/login`)
- **Admin Account:** `admin@autotrading.my.id` / `password` (`/admin/login`)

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
