use std::collections::hash_map::RandomState;
use std::env;
use std::hash::{BuildHasher, Hasher};
use std::path::PathBuf;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

pub const CLI_VERSION: &str = env!("CARGO_PKG_VERSION");
pub const SKILL_TEMPLATE_VERSION: &str = env!("CARGO_PKG_VERSION");
pub const DEFAULT_API_URL: &str = "https://midasloot.com";
pub const DEFAULT_MCP_URL: &str = "https://mcp.midasloot.com/mcp";

#[derive(Debug, Clone)]
pub struct RuntimeConfig {
    pub api_url: String,
    pub mcp_url: String,
    pub home_dir: PathBuf,
    pub cli_client_id: String,
    pub stdio_client_id: String,
}

impl RuntimeConfig {
    pub fn from_env() -> Self {
        let api_url = env::var("MIDASLOOT_API_URL")
            .ok()
            .map(|v| v.trim().trim_end_matches('/').to_string())
            .filter(|v| !v.is_empty())
            .unwrap_or_else(|| DEFAULT_API_URL.to_string());

        let mcp_url = env::var("MIDASLOOT_MCP_URL")
            .ok()
            .map(|v| v.trim().to_string())
            .filter(|v| !v.is_empty())
            .unwrap_or_else(|| DEFAULT_MCP_URL.to_string());

        let home_dir = resolve_midasloot_home();

        let explicit_client_id = env::var("MIDASLOOT_CLIENT_ID")
            .ok()
            .map(|v| v.trim().to_string())
            .filter(|v| !v.is_empty());

        let cli_client_id = explicit_client_id
            .clone()
            .unwrap_or_else(|| format!("cli-{}", random_hex_12()));
        let stdio_client_id = explicit_client_id
            .unwrap_or_else(|| format!("stdio-{}", random_hex_12()));

        Self {
            api_url,
            mcp_url,
            home_dir,
            cli_client_id,
            stdio_client_id,
        }
    }
}

pub fn resolve_midasloot_home() -> PathBuf {
    if let Ok(custom) = env::var("MIDASLOOT_HOME") {
        let trimmed = custom.trim();
        if !trimmed.is_empty() {
            return PathBuf::from(trimmed);
        }
    }
    if let Some(home) = user_home_dir() {
        return home.join(".midasloot");
    }
    PathBuf::from(".midasloot")
}

pub fn user_home_dir() -> Option<PathBuf> {
    #[cfg(windows)]
    {
        env::var_os("USERPROFILE")
            .or_else(|| env::var_os("HOME"))
            .map(PathBuf::from)
    }
    #[cfg(not(windows))]
    {
        env::var_os("HOME").map(PathBuf::from)
    }
}

pub fn build_http_agent(connect_timeout_secs: u64, global_timeout_secs: u64) -> ureq::Agent {
    // Use audited `ring` crypto provider for pure-Rust `rustls` TLS (no OpenSSL, no cmake/aws-lc-sys).
    #[allow(deprecated)]
    let _ = rustls::crypto::ring::default_provider().install_default();
    let config = ureq::Agent::config_builder()
        .timeout_connect(Some(Duration::from_secs(connect_timeout_secs)))
        .timeout_global(Some(Duration::from_secs(global_timeout_secs)))
        .http_status_as_error(false)
        .max_idle_connections(8)
        .max_idle_connections_per_host(4)
        .build();
    config.into()
}

pub fn random_hex_12() -> String {
    let state = RandomState::new();
    let mut hasher = state.build_hasher();
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    hasher.write_u128(nanos);
    hasher.write_u32(std::process::id());
    let h = hasher.finish();
    format!("{:012x}", h & 0xFFFF_FFFF_FFFF)
}

/// Percent-encode a query parameter value matching JS `URLSearchParams` conventions.
pub fn encode_query_component(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for byte in input.as_bytes() {
        match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(*byte as char);
            }
            b' ' => out.push('+'),
            b => {
                const HEX: &[u8; 16] = b"0123456789ABCDEF";
                out.push('%');
                out.push(HEX[(b >> 4) as usize] as char);
                out.push(HEX[(b & 0x0F) as usize] as char);
            }
        }
    }
    out
}

pub fn build_url_with_query(base: &str, path: &str, params: &[(&str, &str)]) -> String {
    let mut url = format!("{}{}", base.trim_end_matches('/'), path);
    if !params.is_empty() {
        url.push('?');
        for (i, (k, v)) in params.iter().enumerate() {
            if i > 0 {
                url.push('&');
            }
            url.push_str(&encode_query_component(k));
            url.push('=');
            url.push_str(&encode_query_component(v));
        }
    }
    url
}

/// Format Unix epoch milliseconds as ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SS.mmmZ`).
pub fn format_utc_iso8601(now_ms: u64) -> String {
    let total_secs = now_ms / 1_000;
    let millis = now_ms % 1_000;
    let days = (total_secs / 86_400) as i64;
    let secs_of_day = total_secs % 86_400;
    let hour = secs_of_day / 3_600;
    let minute = (secs_of_day % 3_600) / 60;
    let second = secs_of_day % 60;

    // Civil date from days since 1970-01-01 (Howard Hinnant's algorithm).
    let z = days + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = (z - era * 146_097) as u64;
    let yoe = (doe - doe / 1_460 + doe / 36_524 - doe / 146_096) / 365;
    let y = (yoe as i64) + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    let year = if m <= 2 { y + 1 } else { y };

    format!(
        "{:04}-{:02}-{:02}T{:02}:{:02}:{:02}.{:03}Z",
        year, m, d, hour, minute, second, millis
    )
}

pub fn now_epoch_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}
