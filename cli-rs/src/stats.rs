use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

use crate::config::{format_utc_iso8601, now_epoch_ms};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct LocalSavingsStats {
    #[serde(default)]
    pub cumulative_saved_usd: f64,
    #[serde(default)]
    pub checks_count: u64,
    #[serde(default)]
    pub recent_keys: BTreeMap<String, u64>,
    #[serde(default)]
    pub updated_at_utc: String,
}

impl LocalSavingsStats {
    fn empty(now_ms: u64) -> Self {
        Self {
            cumulative_saved_usd: 0.0,
            checks_count: 0,
            recent_keys: BTreeMap::new(),
            updated_at_utc: format_utc_iso8601(now_ms),
        }
    }
}

pub fn stats_file_path(home_dir: &Path) -> PathBuf {
    home_dir.join("stats.json")
}

pub fn record_local_savings(home_dir: &Path, dedupe_slug: &str, saved_usd: f64) -> LocalSavingsStats {
    record_local_savings_at(home_dir, dedupe_slug, saved_usd, now_epoch_ms())
}

pub fn record_local_savings_at(
    home_dir: &Path,
    dedupe_slug: &str,
    saved_usd: f64,
    now_ms: u64,
) -> LocalSavingsStats {
    let _ = fs::create_dir_all(home_dir);
    let path = stats_file_path(home_dir);

    let mut state = LocalSavingsStats::empty(now_ms);
    if let Ok(raw) = fs::read_to_string(&path) {
        if let Ok(parsed) = serde_json::from_str::<LocalSavingsStats>(&raw) {
            state = LocalSavingsStats {
                cumulative_saved_usd: if parsed.cumulative_saved_usd.is_finite() {
                    parsed.cumulative_saved_usd
                } else {
                    0.0
                },
                checks_count: parsed.checks_count,
                recent_keys: parsed.recent_keys,
                updated_at_utc: if parsed.updated_at_utc.is_empty() {
                    format_utc_iso8601(now_ms)
                } else {
                    parsed.updated_at_utc
                },
            };
        }
    }

    let hour_bucket = now_ms / 3_600_000;
    // Prune dedupe keys strictly older than 24 hour buckets (matches TS CLI `hourBucket - bucket > 24`).
    state
        .recent_keys
        .retain(|_, &mut bucket| hour_bucket.saturating_sub(bucket) <= 24);

    if saved_usd.is_finite()
        && saved_usd > 0.0
        && state.recent_keys.get(dedupe_slug).copied() != Some(hour_bucket)
    {
        state.cumulative_saved_usd = ((state.cumulative_saved_usd + saved_usd) * 100.0).round() / 100.0;
        state.checks_count = state.checks_count.saturating_add(1);
        state.recent_keys.insert(dedupe_slug.to_string(), hour_bucket);
        state.updated_at_utc = format_utc_iso8601(now_ms);

        if let Ok(serialized) = serde_json::to_string_pretty(&state) {
            let _ = fs::write(&path, serialized);
        }
    }

    state
}
