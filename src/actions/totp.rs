use hmac::{Hmac, Mac};
use sha1::Sha1;

type HmacSha1 = Hmac<Sha1>;

const BASE32_ALPHABET: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

pub fn generate_secret() -> String {
    let raw = laravel::str::random(16).to_uppercase();
    raw.bytes()
        .map(|b| {
            let idx = (b as usize) % BASE32_ALPHABET.len();
            BASE32_ALPHABET[idx] as char
        })
        .collect()
}

pub fn otpauth_url(issuer: &str, account: &str, secret: &str) -> String {
    format!("otpauth://totp/{issuer}:{account}?secret={secret}&issuer={issuer}")
}

pub fn qr_chart_url(otpauth: &str) -> String {
    format!(
        "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data={}",
        urlencoding_encode(otpauth)
    )
}

pub fn verify_code(secret: &str, code: &str, now_unix_secs: i64) -> bool {
    let trimmed = code.trim();
    if trimmed.len() != 6 || !trimmed.bytes().all(|b| b.is_ascii_digit()) {
        return false;
    }

    let Some(key) = decode_base32(secret) else {
        return false;
    };

    let counter = now_unix_secs.div_euclid(30);
    for offset in [-1_i64, 0, 1] {
        if let Some(expected) = hotp(&key, (counter + offset) as u64)
            && expected == trimmed
        {
            return true;
        }
    }
    false
}

pub fn current_code(secret: &str, now_unix_secs: i64) -> Option<String> {
    let key = decode_base32(secret)?;
    let counter = now_unix_secs.div_euclid(30) as u64;
    hotp(&key, counter)
}

fn hotp(key: &[u8], counter: u64) -> Option<String> {
    let mut mac = HmacSha1::new_from_slice(key).ok()?;
    mac.update(&counter.to_be_bytes());
    let result = mac.finalize().into_bytes();
    let offset = (result[19] & 0x0f) as usize;
    let bin_code = ((u32::from(result[offset]) & 0x7f) << 24)
        | (u32::from(result[offset + 1]) << 16)
        | (u32::from(result[offset + 2]) << 8)
        | u32::from(result[offset + 3]);
    let otp = bin_code % 1_000_000;
    Some(format!("{otp:06}"))
}

fn decode_base32(input: &str) -> Option<Vec<u8>> {
    let mut buffer = 0_u32;
    let mut bits_left = 0_u8;
    let mut out = Vec::new();

    for ch in input.trim().to_ascii_uppercase().bytes() {
        if ch == b'=' {
            continue;
        }
        let val = match ch {
            b'A'..=b'Z' => ch - b'A',
            b'2'..=b'7' => ch - b'2' + 26,
            _ => return None,
        };
        buffer = (buffer << 5) | u32::from(val);
        bits_left += 5;
        if bits_left >= 8 {
            bits_left -= 8;
            out.push(((buffer >> bits_left) & 0xff) as u8);
        }
    }
    Some(out)
}

fn urlencoding_encode(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for b in s.bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(b as char);
            }
            _ => {
                out.push_str(&format!("%{b:02X}"));
            }
        }
    }
    out
}
