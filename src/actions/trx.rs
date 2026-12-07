pub fn generate_trx() -> String {
    laravel::str::random(12).to_uppercase()
}
