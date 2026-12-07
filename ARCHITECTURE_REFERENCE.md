# Referensi Arsitektur & Spesifikasi: AutoTrading Platform

Dokumen ini adalah blueprint teknis hasil analisis menyeluruh terhadap project referensi **Laravel 13 (PHP)** di `E:\laragon\www\trading-forex`, yang digunakan sebagai acuan untuk membangun ulang aplikasi dari nol menggunakan **Laravel Rust** di `e:\laragon\www\trading-forex-rust`.

---

## 1. Ringkasan Project

**AutoTrading Platform** adalah aplikasi web trading forex/crypto dan manajemen investasi (HYIP + Binary/Demo Trade) dengan fitur multi-wallet, multi-level referral, 22 payment gateway otomatis + manual, penarikan dana (withdrawal), support ticket, CMS dinamis, serta REST API.

### Stack Project Referensi (PHP)

- **Framework:** Laravel 13 (PHP 8.3+), Sanctum 4.0 (API Auth)
- **Database:** MySQL / MariaDB (`33` tabel via migrations + `13` seeders)
- **Frontend:** Blade Templates + Bootstrap/Cork UI + Laravel Mix (`axios`, `lodash`, `postcss`)
- **Integrasi Eksternal:**
  - **Payment Gateways:** Stripe, PayPal, CoinGate, Mollie, Razorpay, Paystack, Flutterwave, Paytm, Instamojo, Perfect Money, Skrill, Payeer, VoguePay, CoinPayments, Coinbase Commerce, Blockchain, Block.io, Cashmaal, dll.
  - **Email:** PHP Mail, SMTP (PHPMailer), SendGrid, Mailjet
  - **SMS:** Nexmo/Vonage, Twilio, MessageBird, TextMagic
  - **Market Data (Trade):** Coinlore API (`https://api.coinlore.net/api/ticker/?id=90` untuk BTC/USD)
  - **Security & Utilities:** Google Authenticator (2FA), HTMLPurifier, Intervention Image, reCAPTCHA, Tawk.to

---

## 2. Struktur Direktori Project Referensi

```text
E:\laragon\www\trading-forex\
├── assets/                  # File statis publik (admin, errors, font, images, templates)
├── core/                    # Aplikasi utama Laravel
│   ├── app/
│   │   ├── Console/         # Kernel.php (Scheduler)
│   │   ├── Http/
│   │   │   ├── Controllers/ # 71 controllers (Site, User, Admin, Api, Auth, Gateway)
│   │   │   ├── Helpers/     # helpers.php (helper global: komisi, email/sms, trx, upload)
│   │   │   └── Middleware/  # Auth, CheckStatus, LanguageMiddleware, AllowRegistration, dll.
│   │   ├── Lib/             # GoogleAuthenticator.php, SendSms.php
│   │   ├── Models/          # 33 Eloquent Models
│   │   └── Rules/           # FileTypeValidate.php
│   ├── config/              # 15 file konfigurasi Laravel
│   ├── database/
│   │   ├── migrations/      # 33 file migrasi
│   │   └── seeders/         # 13 seeder data awal
│   ├── resources/views/     # 296 file Blade (admin, errors, partials, templates/*)
│   └── routes/              # web.php, api.php, console.php, channels.php
├── install/                 # Legacy SQL installer
├── index.php                # Front controller root
└── README.md
```

---

## 3. Skema Database (33 Tabel)

Seluruh nilai finansial pada database menggunakan tipe presisi tinggi `DECIMAL(18, 8)` (atau `DECIMAL(11, 2)` pada sebagian kolom `invests` dan `general_settings`).

### A. User, Admin & Autentikasi

1. **`users`**:
   - Identitas: `id`, `firstname`, `lastname`, `username` (unique), `email` (unique), `mobile` (unique), `password`, `image`, `address`, `remember_token`
   - Referral: `ref_by` (ID user pengundang)
   - Wallets: `deposit_wallet` (18,8), `interest_wallet` (18,8), `balance_demo` (18,0), `freelive` (int)
   - Verifikasi & Status: `status` (0: banned, 1: active), `ev` (email verified), `sv` (sms verified), `ver_code`, `ver_code_send_at`, `ts` (2FA status), `tv` (2FA verified), `tsc` (2FA secret)
   - OAuth: `provider`, `provider_id`
2. **`user_logins`**: `user_id`, `user_ip`, `location`, `browser`, `os`, `longitude`, `latitude`, `country`, `country_code`, `city`
3. **`password_resets`**: `email`, `token`, `created_at`
4. **`personal_access_tokens`**: Token API (Sanctum)
5. **`admins`**: `id`, `name`, `email`, `username`, `image`, `password`, `email_verified_at`
6. **`admin_password_resets`**: `id`, `email`, `token`, `status`
7. **`admin_notifications`**: `id`, `user_id`, `title`, `read_status`, `click_url`

### B. Investasi, Trading & Ledger

8. **`plans`**: `id`, `name`, `minimum`, `maximum`, `fixed_amount`, `interest`, `interest_status` (1: %, 0: nominal), `times` (jam), `status`, `featured`, `capital_back_status`, `lifetime_status`, `repeat_time`
9. **`time_settings`**: `id`, `name`, `time` (durasi dalam jam, mis. Hourly, Daily, Weekly)
10. **`invests`**: `id`, `user_id`, `plan_id`, `amount`, `interest`, `period` (`-1` untuk lifetime), `hours`, `time_name`, `return_rec_time`, `next_time`, `last_time`, `status` (1: aktif, 0: selesai), `capital_status`, `trx`
11. **`holidays`**: `id`, `date` (tanggal libur di mana bunga investasi tidak dibagikan)
12. **`transaksis`**: Tabel order trading demo/binary: `id`, `user_id`, `amount`, `coin` (mis. `BTCUSD`), `ratestake`, `endrate`, `status` (0: pending, 1: settled), `stakestart`, `dateend`, `gotime` (`30s`, `1m`, `2m`, `3m`, `5m`, `10m`, `1h`, `1d`, `1w`, `1M`), `market` (0: Buy, 1: Sell), `winlose` (0: lose, 1: win), `created_at`
13. **`transactions`**: Buku besar mutasi saldo: `id`, `user_id`, `amount`, `charge`, `post_balance`, `trx_type` (`+` / `-`), `trx`, `wallet_type` (`deposit_wallet`, `interest_wallet`, `balance_demo`), `details`
14. **`referrals`**: Konfigurasi komisi berjenjang: `id`, `commission_type` (`deposit`, `invest`, `interest`), `level`, `percent`, `status`
15. **`commission_logs`**: Riwayat komisi referral: `id`, `from_id`, `to_id`, `level`, `commission_amount`, `main_amo`, `trx_amo`, `percent`, `title`, `type`, `trx`

### C. Deposit & Withdrawal

16. **`gateways`**: Konfigurasi gateway pembayaran (`code`, `alias`, `name`, `status`, `parameters`, `supported_currencies`, `crypto`, `extra`, `description`, `input_form`)
17. **`gateway_currencies`**: Mata uang & rate per gateway (`name`, `currency`, `symbol`, `method_code`, `gateway_alias`, `min_amount`, `max_amount`, `percent_charge`, `fixed_charge`, `rate`, `gateway_parameter`)
18. **`deposits`**: `id`, `user_id`, `plan_id`, `method_code`, `amount`, `method_currency`, `charge`, `rate`, `final_amo`, `detail`, `btc_amo`, `btc_wallet`, `trx`, `try`, `status` (1: success, 2: pending, 3: cancel), `admin_feedback`
19. **`withdraw_methods`**: `id`, `name`, `image`, `min_limit`, `max_limit`, `delay`, `fixed_charge`, `rate`, `percent_charge`, `currency`, `user_data`, `description`, `status`
20. **`withdrawals`**: `id`, `method_id`, `user_id`, `amount`, `currency`, `rate`, `charge`, `trx`, `final_amount`, `after_charge`, `withdraw_information`, `status` (1: success, 2: pending, 3: cancel), `admin_feedback`

### D. Support, Notifikasi & Marketing

21. **`support_tickets`**: `id`, `user_id`, `name`, `email`, `ticket`, `subject`, `status` (0: Open, 1: Answered, 2: Replied, 3: Closed), `last_reply`
22. **`support_messages`**: `id`, `supportticket_id`, `admin_id`, `message`
23. **`support_attachments`**: `id`, `support_message_id`, `image`
24. **`email_sms_templates`**: `id`, `act` (unique), `name`, `subj`, `email_body`, `sms_body`, `shortcodes`, `email_status`, `sms_status`
25. **`email_logs`**: `id`, `user_id`, `mail_sender`, `from`, `to`, `subject`, `message`
26. **`subscribers`**: `id`, `email`
27. **`promotion_tools`**: `id`, `name`, `banner`

### E. CMS, Konfigurasi & Sistem

28. **`general_settings`**: Pengaturan global situs (`sitename`, `cur_text` (`IDR`), `cur_sym` (`Rp`), `base_color`, `secondary_color`, `mail_config`, `sms_config`, `ev`, `en`, `sv`, `sn`, `b_transfer`, `f_charge`, `p_charge`, `registration`, `social_login`, `social_credential`, `active_template` (`cork`), `deposit_commission`, `invest_commission`, `invest_return_commission`, `signup_bonus_amount`, `signup_bonus_control`, `off_day` JSON, `last_cron`, `freelive`, `balance_demo`)
29. **`frontends`**: Konten CMS JSON per section (`data_keys`, `data_values`)
30. **`pages`**: Halaman dinamis Page Builder (`name`, `slug`, `tempname`, `secs`, `is_default`)
31. **`languages`**: Multi-bahasa (`name`, `code`, `icon`, `text_align`, `is_default`) + file JSON terjemahan
32. **`plugins`**: Script pihak ketiga (`act`, `name`, `description`, `script`, `shortcode`, `status`)
33. **`failed_jobs`**: Antrean gagal bawaan Laravel

---

## 4. Alur Bisnis Utama (Core Business Logic)

### 1. Sistem Multi-Wallet

Setiap user memiliki 3 saldo utama:

- **`deposit_wallet`**: Diisi melalui Deposit (gateway otomatis/manual) atau Transfer dari user lain.
- **`interest_wallet`**: Menerima return/bunga investasi (`CronController`), pengembalian modal (`capital_status == 1`), dan komisi referral (`levelCommission`). Bisa digunakan untuk membeli plan atau di-withdraw.
- **`balance_demo`**: Saldo demo untuk modul Trading (`UserController@trade`, `@tradepost`, `@tradelist`) dan juga didukung sebagai salah satu opsi `wallet_type` pada `buyPlan`.

### 2. Pembelian Plan & Cron Bunga (`buyPlan` & `CronController@cron`)

- User memilih `plan_id`, `amount`, dan `wallet_type` (`balance_demo`, `interest_wallet`, atau `checkout` untuk langsung menuju halaman deposit).
- Validasi batas `minimum`/`maximum` atau `fixed_amount`, lalu saldo dipotong dan dicatat ke `transactions` (`trx_type = '-'`).
- Menghitung `next_time` berdasarkan `plan->times` (jam), sambil melewati hari libur mingguan (`general_settings.off_day`) dan tanggal libur (`holidays`).
- Menyimpan record ke `invests` dan memicu `levelCommission($user->id, $amount, 'invest')` jika aktif.
- **Eksekusi Cron (`/cron`)**:
  - Memeriksa apakah hari ini termasuk `off_day` atau `holidays`. Jika ya, proses berhenti.
  - Mengambil semua `invests` dengan `status = 1` dan `next_time <= now()`.
  - Menambahkan `interest` ke `user.interest_wallet`, mencatat ke `transactions` (`wallet_type = 'interest_wallet'`), dan memicu `levelCommission(..., 'interest')` jika aktif.
  - Jika `return_rec_time >= period` (dan `period != -1`): set `status = 0`, dan jika `capital_status == 1`, kembalikan modal `amount` ke `interest_wallet` + catat transaksi.

### 3. Modul Trading (`UserController@trade`, `tradepost`, `tradelist`, `detaildata`)

- User memasang order (`tradepost`) dengan parameter `coin` (`BTCUSD`), `amount`, `market` (`0` = Buy, `1` = Sell), dan `gotime` (`30s` s.d. `1M`).
- Harga saat entry diambil dari Coinlore API (`https://api.coinlore.net/api/ticker/?id=90` -> `price_usd`).
- Saldo `balance_demo` dipotong dan order disimpan ke tabel `transaksis` dengan `status = 0`.
- Pada `tradelist`, jika `dateend < now()` dan `status == 0`, order diselesaikan (`status = 1`), status `winlose` ditentukan, dan jika menang (`1`), saldo `balance_demo` ditambah sebesar `item->amount`.

### 4. Sistem Referral Multi-Level (`levelCommission`)

- Mendukung 3 tipe komisi: `deposit`, `invest`, `interest`.
- Mengiterasi upline user (`ref_by`) hingga level tertinggi yang dikonfigurasi pada tabel `referrals`.
- Menambahkan komisi ke `interest_wallet` penerima, mencatat mutasi di `transactions`, dan mencatat riwayat di `commission_logs`.

### 5. Deposit, Withdrawal & Balance Transfer

- **Deposit:** Mendukung 22 gateway otomatis (callback IPN di `/ipn/*`) dan gateway manual (upload bukti bayar, approval oleh admin). Jika `deposit_commission == 1`, memicu komisi referral tipe `deposit`.
- **Withdrawal:** Menggunakan `withdraw_methods` (min/max limit, fixed & percent charge, form dinamis `user_data`). Saldo dipotong dari `interest_wallet` saat pengajuan, dan dikembalikan jika di-reject admin.
- **Balance Transfer:** Transfer saldo antar user berdasarkan username/email penerima, dikenakan biaya `f_charge` + `p_charge` dari `general_settings`.

---

## 5. Peta Routes & Endpoint Utama

| Grup               | Prefix / Path                                                                                    | Keterangan                                                                                                                                                                                                                                                                               |
| :----------------- | :----------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Public / Site**  | `/`, `/blog`, `/contact`, `/plan`, `/planCalculator`, `/subscribe`, `/change/{lang?}`, `/{slug}` | Landing page dinamis, blog, kalkulator plan, bahasa, halaman CMS                                                                                                                                                                                                                         |
| **Cron**           | `/cron`                                                                                          | Trigger pembagian bunga investasi                                                                                                                                                                                                                                                        |
| **IPN Gateways**   | `/ipn/{gateway}`                                                                                 | 22 endpoint webhook/callback payment gateway                                                                                                                                                                                                                                             |
| **User Auth**      | `/login`, `/register`, `/register/{reference}`, `/password/*`                                    | Login, registrasi (support referral), reset password                                                                                                                                                                                                                                     |
| **User Area**      | `/user/*` (middleware: `auth`, `checkStatus`)                                                    | Dashboard, `authorization` (Email/SMS/2FA), `profile-setting`, `transfer-balance`, `trade`, `tradelist`, `deposit/*`, `withdraw/*`, `transactions/*`, `interest/log`, `referral/*`, `plan`, `plans` (buy), `promotional-tool`                                                            |
| **Support Ticket** | `/ticket/*`                                                                                      | Buat tiket, lihat, balas, download lampiran                                                                                                                                                                                                                                              |
| **Admin Auth**     | `/admin`, `/admin/logout`, `/admin/password/*`                                                   | Login & reset password admin (guard terpisah)                                                                                                                                                                                                                                            |
| **Admin Area**     | `/admin/*` (middleware: `admin`)                                                                 | Dashboard, `users/*`, `deposit/*`, `withdraw/*`, `plan-setting`, `time-setting`, `referral`, `report/*`, `tickets/*`, `language`, `setting/*`, `plugin`, `email-template/*`, `sms-template/*`, `seo`, `frontend/*` (templates, sections, page builder), `promotional-tool`, `subscriber` |
| **REST API**       | `/api/*` (Sanctum)                                                                               | `general-setting`, `languages`, `login`, `register`, `password/*`, `user/authorization`, `user/verify-*`, `user/dashboard`                                                                                                                                                               |

---

## 6. Frontend & Templates

- **Templates tersedia:** `cork` (aktif di `GeneralSettingSeeder`), `bit_gold`, `neo_dark` di `core/resources/views/templates/`.
- **Struktur template aktif (`cork`):**
  - Layout: `layouts/frontend.blade.php`, `layouts/master.blade.php`, `layouts/nav_sidebar.blade.php`
  - Sections CMS (13 section): `about`, `blog`, `calculation`, `cta`, `faq`, `how_work`, `plan`, `subscribe`, `team`, `testimonial`, `top_investor`, `transaction`, `we_accept`, `why_choose`
  - User Pages: `dashboard`, `trade`, `plan`, `deposit_history`, `interest_log`, `my_referral`, `referral_commissions`, `transactions`, `transfer_balance`, `twofactor`, `promotions`, `profile-setting`, `password`, serta flow `payment/*` dan `manual_payment/*`.
- **Assets publik:** Disimpan di `assets/` (`admin`, `errors`, `font`, `images`, `templates`) dan diakses langsung dari root.

---

## 7. Catatan Penting & Rekomendasi Porting ke Laravel Rust

Saat membangun project baru di **Laravel Rust**, pertahankan seluruh fitur dan skema bisnis di atas, namun perbaiki beberapa kelemahan implementasi dari kode PHP lama:

1. **Perbaikan Modul Trading (`tradelist` & `tradepost`):**
   - Pada kode PHP lama, `UserController@tradelist()` me-render HTML langsung di dalam controller (`echo`/`?>`) dan menentukan menang/kalah dengan `rand(0, 1)` saat endpoint list dipanggil.
   - **Di Laravel Rust:** Pisahkan view dari controller (kembalikan JSON/View yang bersih), pindahkan penyelesaian order (`settlement`) ke background worker/scheduler yang membandingkan harga entry (`ratestake`) dengan harga pasar aktual saat `dateend`, dan hitung payout dengan transaksi database atomik (`DB::transaction`).
2. **Keamanan & Atomisitas Saldo:**
   - Gunakan database transaction + row-level locking (`SELECT ... FOR UPDATE`) saat memotong atau menambah `deposit_wallet`, `interest_wallet`, dan `balance_demo` (pada `buyPlan`, `withdrawSubmit`, `transferSubmit`, `tradepost`, dan `cron`) untuk mencegah race condition.
   - Pastikan tipe data uang di Rust menggunakan `rust_decimal::Decimal` (bukan `f64`) agar presisi `DECIMAL(18, 8)` tetap akurat.
3. **Cron & Background Jobs:**
   - Gantikan endpoint publik `GET /cron` yang tidak berautentikasi dengan internal scheduler / background task bawaan Laravel Rust (atau proteksi endpoint dengan secret token jika tetap dipanggil dari luar).
4. **Strategi Implementasi Bertahap (Recommended Phases):**
   - **Fase 1 — Foundation:** Setup Laravel Rust project, konfigurasi database MySQL/MariaDB, migrasi 33 tabel & seeder dasar (`GeneralSetting`, `Admin`, `Language`, `TimeSetting`, `Plan`).
   - **Fase 2 — Auth & Security:** Registrasi (dengan referral), Login, Reset Password, Admin Auth, Email/SMS Verification, Google 2FA, dan API Token.
   - **Fase 3 — Wallet, Plan & Scheduler:** Ledger `transactions`, `buyPlan`, `Cron` pembagian bunga + `holidays`/`off_day`, serta `levelCommission` multi-level.
   - **Fase 4 — Deposit, Withdraw & Transfer:** Gateway manual terlebih dahulu, lalu integrasi gateway otomatis prioritas (mis. Stripe, PayPal, CoinPayments/CoinGate), Withdrawal, dan Balance Transfer.
   - **Fase 5 — Trading Module:** Integrasi market price feed, `tradepost`, real-time/scheduled settlement, dan UI `trade`.
   - **Fase 6 — Admin Panel, CMS & Support:** Manajemen user, laporan transaksi/investasi/komisi, Page Builder & Frontend Sections, Email/SMS templates, Support Tickets, dan Multi-language.
