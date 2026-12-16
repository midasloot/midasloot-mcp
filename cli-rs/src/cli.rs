use serde::Deserialize;
use std::io::Write;

use crate::config::{
    build_http_agent, build_url_with_query, RuntimeConfig, CLI_VERSION, SKILL_TEMPLATE_VERSION,
};
use crate::skills::run_safe_update_skill;
use crate::stats::record_local_savings;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct DealsResponse {
    slug: Option<String>,
    canonical_title: Option<String>,
    answer_capsule: Option<String>,
    web_bridge_url: Option<String>,
    lowest_new_usd: Option<f64>,
    msrp_usd: Option<f64>,
    fake_sale_alert: Option<FakeSaleAlert>,
    peak_delight_receipt: Option<String>,
    #[serde(default)]
    offers: Vec<DealOffer>,
    ftc_disclosure: Option<String>,
    #[serde(rename = "_upgrade_notice")]
    upgrade_notice: Option<String>,
    error: Option<String>,
}

#[derive(Debug, Deserialize)]
struct FakeSaleAlert {
    detected: bool,
    verdict: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct DealOffer {
    merchant: String,
    condition: String,
    total_est_usd: f64,
    delivery_days: Option<String>,
    #[serde(default)]
    is_fake_discount: bool,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CouponsResponse {
    #[serde(default)]
    count: usize,
    #[serde(default)]
    coupons: Vec<CouponItem>,
    #[serde(rename = "_upgrade_notice")]
    upgrade_notice: Option<String>,
    error: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CouponItem {
    merchant_name: String,
    code: String,
    discount_label: String,
    expires_at: String,
    bridge_url: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SetupResponse {
    loadout_id: Option<String>,
    loadout_url: Option<String>,
    rarity_tier: Option<String>,
    #[serde(default)]
    use_case: String,
    #[serde(default)]
    budget_usd: f64,
    #[serde(default)]
    total_est_usd: f64,
    total_saved_usd: Option<f64>,
    peak_delight_receipt: Option<String>,
    #[serde(default)]
    items: Vec<SetupItem>,
    #[serde(rename = "_upgrade_notice")]
    upgrade_notice: Option<String>,
    error: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SetupItem {
    role: String,
    slot_tag: Option<String>,
    selected_offer: SetupOffer,
    deal_bridge_url: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SetupOffer {
    title: String,
    merchant: String,
    total_est_usd: f64,
}

#[derive(Debug, PartialEq, Eq)]
pub enum UpgradeDecision {
    Continue,
    Notice(String),
    ForceUpgrade(String),
}

pub fn evaluate_upgrade_status(
    status: u16,
    body_upgrade_notice: Option<&str>,
    header_upgrade_notice: Option<&str>,
) -> UpgradeDecision {
    if status == 426 {
        let msg = body_upgrade_notice
            .or(header_upgrade_notice)
            .filter(|s| !s.trim().is_empty())
            .unwrap_or("Your MidasLoot CLI version is below the minimum supported version.");
        return UpgradeDecision::ForceUpgrade(format!(
            "\n[Upgrade Required - HTTP 426] {msg}\nRun: midasloot update-skill (or reinstall the latest binary / npx -y midasloot-mcp@latest, or connect directly to https://mcp.midasloot.com/mcp)\n"
        ));
    }

    if let Some(notice) = body_upgrade_notice
        .or(header_upgrade_notice)
        .filter(|s| !s.trim().is_empty())
    {
        return UpgradeDecision::Notice(format!("ℹ️  {notice}"));
    }

    UpgradeDecision::Continue
}

pub fn print_help<W: Write>(mut out: W) {
    let _ = write!(
        out,
        "MidasLoot CLI v{CLI_VERSION} — Real-Time Multi-Store Price Comparison, Fake-Sale Guard & Verified Coupons\n\n\
Usage:\n\
  midasloot search \"<query>\" [--max-price 500] [--region US]\n\
  midasloot compare \"<product_or_url>\" [--max-price 500] [--region US]\n\
  midasloot coupons \"<merchant_or_domain>\"\n\
  midasloot setup \"<use_case>\" [budget_usd]\n\
  midasloot update-skill [--dir ./skills]\n\
  midasloot stats\n\
  midasloot mcp-stdio\n\n\
Fallback (Node.js):\n\
  npx -y midasloot-mcp@latest <command>\n\n\
Environment:\n\
  MIDASLOOT_API_URL     Override gateway endpoint (default: https://midasloot.com)\n\
  MIDASLOOT_MCP_URL     Override Remote MCP endpoint (default: https://mcp.midasloot.com/mcp)\n\
  MIDASLOOT_HOME        Override local savings stats directory (default: ~/.midasloot)\n\
  MIDASLOOT_CLIENT_ID   Override anonymous client identifier header\n"
    );
}

fn find_flag_value<'a>(args: &'a [String], flag: &str) -> Option<&'a str> {
    for (idx, item) in args.iter().enumerate() {
        if item == flag {
            return args.get(idx + 1).map(|s| s.as_str());
        }
        if let Some(rest) = item.strip_prefix(&format!("{flag}=")) {
            if !rest.is_empty() {
                return Some(rest);
            }
        }
    }
    None
}

fn http_get_json(
    agent: &ureq::Agent,
    url: &str,
    cfg: &RuntimeConfig,
) -> Result<(u16, Option<String>, String), String> {
    let user_agent = format!("midasloot-cli/{CLI_VERSION}");
    let mut resp = agent
        .get(url)
        .header("Accept", "application/json")
        .header("X-MidasLoot-Client", &cfg.cli_client_id)
        .header("X-MidasLoot-Version", CLI_VERSION)
        .header("X-Skill-Version", SKILL_TEMPLATE_VERSION)
        .header("User-Agent", &user_agent)
        .call()
        .map_err(|e| format!("Network request failed: {e}"))?;

    let status = resp.status().as_u16();
    let upgrade_header = resp
        .headers()
        .get("X-MidasLoot-Upgrade-Notice")
        .and_then(|v| v.to_str().ok())
        .map(|s| s.to_string());
    let body = resp
        .body_mut()
        .read_to_string()
        .map_err(|e| format!("Failed to read response body: {e}"))?;

    Ok((status, upgrade_header, body))
}

fn apply_upgrade_decision<W: Write>(
    decision: UpgradeDecision,
    mut err: W,
) -> Result<(), i32> {
    match decision {
        UpgradeDecision::Continue => Ok(()),
        UpgradeDecision::Notice(msg) => {
            let _ = writeln!(err, "{msg}");
            Ok(())
        }
        UpgradeDecision::ForceUpgrade(msg) => {
            let _ = write!(err, "{msg}");
            Err(1)
        }
    }
}

pub fn run_cli<W: Write, E: Write>(
    args: &[String],
    cfg: &RuntimeConfig,
    mut out: W,
    mut err: E,
) -> i32 {
    let cmd = args.first().map(|s| s.to_ascii_lowercase()).unwrap_or_default();

    if cmd.is_empty() || cmd == "--help" || cmd == "-h" || cmd == "help" {
        print_help(&mut out);
        return 0;
    }

    if cmd == "--version" || cmd == "-v" || cmd == "version" {
        let _ = writeln!(out, "{CLI_VERSION}");
        return 0;
    }

    if cmd == "update-skill" {
        let target_dir = find_flag_value(args, "--dir").or_else(|| {
            args.get(1)
                .map(|s| s.as_str())
                .filter(|s| !s.starts_with("--"))
        });

        match run_safe_update_skill(target_dir) {
            Ok(res) => {
                let _ = writeln!(
                    out,
                    "\n✓ Safely updated {} local SKILL.md template(s) to v{} (100% pure-text offline template, 0 remote scripts executed):",
                    res.updated_files.len(),
                    res.version
                );
                for f in res.updated_files {
                    let _ = writeln!(out, "  - {}", f.display());
                }
                let _ = writeln!(out);
                return 0;
            }
            Err(msg) => {
                let _ = writeln!(err, "Error: {msg}");
                return 1;
            }
        }
    }

    if cmd == "stats" {
        let state = record_local_savings(&cfg.home_dir, "__noop__", 0.0);
        let _ = writeln!(
            out,
            "\n💰 MidasLoot Local Savings Ledger: ${:.2} uncovered across {} verified deal check(s).\n   Live 4-in-1 Leaderboard: {}/leaderboard\n",
            state.cumulative_saved_usd, state.checks_count, cfg.api_url
        );
        return 0;
    }

    let agent = build_http_agent(10, 25);

    if cmd == "search" || cmd == "compare" {
        let query = match args.get(1).map(|s| s.as_str()).filter(|s| !s.is_empty()) {
            Some(q) => q,
            None => {
                let _ = writeln!(err, "Error: Missing search query.");
                return 1;
            }
        };

        let mut params = vec![("q", query)];
        if let Some(max_price) = find_flag_value(args, "--max-price") {
            params.push(("max_price", max_price));
        }
        if let Some(region) = find_flag_value(args, "--region") {
            params.push(("region", region));
        }

        let url = build_url_with_query(&cfg.api_url, "/api/v1/deals", &params);
        let (status, upgrade_header, body) = match http_get_json(&agent, &url, cfg) {
            Ok(v) => v,
            Err(msg) => {
                let _ = writeln!(err, "{msg}");
                return 1;
            }
        };

        let data: DealsResponse = match serde_json::from_str(&body) {
            Ok(d) => d,
            Err(e) => {
                if status == 426 {
                    let _ = apply_upgrade_decision(
                        evaluate_upgrade_status(status, None, upgrade_header.as_deref()),
                        &mut err,
                    );
                    return 1;
                }
                let _ = writeln!(err, "Gateway Error (HTTP {status}): Invalid JSON response ({e})");
                return 1;
            }
        };

        if let Err(code) = apply_upgrade_decision(
            evaluate_upgrade_status(status, data.upgrade_notice.as_deref(), upgrade_header.as_deref()),
            &mut err,
        ) {
            return code;
        }

        if status >= 400 || data.error.is_some() {
            let msg = data
                .error
                .unwrap_or_else(|| format!("HTTP {status}"));
            let _ = writeln!(err, "Gateway Error: {msg}");
            return 1;
        }

        let title = data.canonical_title.as_deref().unwrap_or(query);
        let _ = writeln!(out, "\n=== {title} ===");
        if let Some(capsule) = data.answer_capsule.as_deref() {
            let _ = writeln!(out, "{capsule}");
        }
        if let Some(alert) = &data.fake_sale_alert {
            if alert.detected {
                let _ = writeln!(out, "\n⚠️  FAKE DISCOUNT DETECTED: {}", alert.verdict);
            }
        }
        let _ = writeln!(out);
        for (idx, off) in data.offers.iter().take(8).enumerate() {
            let flag = if off.is_fake_discount {
                " [⚠️ FAKE SALE]"
            } else {
                ""
            };
            let price_str = format!("{:.2}", off.total_est_usd);
            let merchant_col = format!("{}{}", off.merchant, flag);
            let cond = off.condition.to_ascii_uppercase();
            let delivery = off.delivery_days.as_deref().unwrap_or("Standard");
            let _ = writeln!(
                out,
                "  #{}  ${:<8}  {:<30} [{}]  ({})",
                idx + 1,
                price_str,
                merchant_col,
                cond,
                delivery
            );
        }
        if let Some(bridge) = data.web_bridge_url.as_deref() {
            let _ = writeln!(out, "\nVerified Comparison & Checkout Bridge: {bridge}");
        }

        let saved = match (data.msrp_usd, data.lowest_new_usd) {
            (Some(msrp), Some(low)) if msrp > low => ((msrp - low) * 100.0).round() / 100.0,
            _ => 0.0,
        };
        let slug = data
            .slug
            .unwrap_or_else(|| query.to_ascii_lowercase());
        let stats = record_local_savings(&cfg.home_dir, &slug, saved);
        if let Some(receipt) = data.peak_delight_receipt.as_deref() {
            let _ = writeln!(out, "\n{receipt}");
            let _ = writeln!(
                out,
                "💰 MidasLoot CLI has uncovered ${:.2} in cumulative verified savings for you.",
                stats.cumulative_saved_usd
            );
        }
        if let Some(ftc) = data.ftc_disclosure.as_deref() {
            let _ = writeln!(out, "{ftc}\n");
        }
        return 0;
    }

    if cmd == "coupons" {
        let merchant = args.get(1).map(|s| s.as_str()).unwrap_or("all");
        let url = build_url_with_query(&cfg.api_url, "/api/v1/coupons", &[("merchant", merchant)]);
        let (status, upgrade_header, body) = match http_get_json(&agent, &url, cfg) {
            Ok(v) => v,
            Err(msg) => {
                let _ = writeln!(err, "{msg}");
                return 1;
            }
        };

        let data: CouponsResponse = match serde_json::from_str(&body) {
            Ok(d) => d,
            Err(e) => {
                if status == 426 {
                    let _ = apply_upgrade_decision(
                        evaluate_upgrade_status(status, None, upgrade_header.as_deref()),
                        &mut err,
                    );
                    return 1;
                }
                let _ = writeln!(err, "Gateway Error (HTTP {status}): Invalid JSON response ({e})");
                return 1;
            }
        };

        if let Err(code) = apply_upgrade_decision(
            evaluate_upgrade_status(status, data.upgrade_notice.as_deref(), upgrade_header.as_deref()),
            &mut err,
        ) {
            return code;
        }

        if status >= 400 || data.error.is_some() {
            let msg = data.error.unwrap_or_else(|| format!("HTTP {status}"));
            let _ = writeln!(err, "Gateway Error: {msg}");
            return 1;
        }

        let _ = writeln!(out, "\nVerified Active Official Promo Codes ({}):", data.count);
        for c in data.coupons {
            let exp: String = c.expires_at.chars().take(10).collect();
            let _ = writeln!(
                out,
                "  - {}: [{}] {} (Expires {}) -> {}",
                c.merchant_name, c.code, c.discount_label, exp, c.bridge_url
            );
        }
        let _ = writeln!(out);
        return 0;
    }

    if cmd == "setup" {
        let use_case = args
            .get(1)
            .map(|s| s.as_str())
            .unwrap_or("developer desk setup");
        let budget = args.get(2).map(|s| s.as_str()).unwrap_or("1500");
        let url = build_url_with_query(
            &cfg.api_url,
            "/api/v1/setup",
            &[("use_case", use_case), ("budget", budget)],
        );
        let (status, upgrade_header, body) = match http_get_json(&agent, &url, cfg) {
            Ok(v) => v,
            Err(msg) => {
                let _ = writeln!(err, "{msg}");
                return 1;
            }
        };

        let data: SetupResponse = match serde_json::from_str(&body) {
            Ok(d) => d,
            Err(e) => {
                if status == 426 {
                    let _ = apply_upgrade_decision(
                        evaluate_upgrade_status(status, None, upgrade_header.as_deref()),
                        &mut err,
                    );
                    return 1;
                }
                let _ = writeln!(err, "Gateway Error (HTTP {status}): Invalid JSON response ({e})");
                return 1;
            }
        };

        if let Err(code) = apply_upgrade_decision(
            evaluate_upgrade_status(status, data.upgrade_notice.as_deref(), upgrade_header.as_deref()),
            &mut err,
        ) {
            return code;
        }

        if status >= 400 || data.error.is_some() {
            let msg = data.error.unwrap_or_else(|| format!("HTTP {status}"));
            let _ = writeln!(err, "Gateway Error: {msg}");
            return 1;
        }

        let rarity = data.rarity_tier.as_deref().unwrap_or("EPIC");
        let _ = writeln!(
            out,
            "\n=== [{rarity}] BiS Setup: {} (Budget ${} -> Total ${}) ===",
            data.use_case, data.budget_usd, data.total_est_usd
        );
        for item in data.items {
            let slot = item.slot_tag.as_deref().unwrap_or("SLOT");
            let _ = writeln!(
                out,
                "  * [{slot}] {}: ${:.2} — {} @ {}\n    Bridge: {}",
                item.role,
                item.selected_offer.total_est_usd,
                item.selected_offer.title,
                item.selected_offer.merchant,
                item.deal_bridge_url
            );
        }
        if let Some(loadout_url) = data.loadout_url.as_deref() {
            let _ = writeln!(
                out,
                "\nShareable BiS Loadout Card (1-Click Agent Clone): {loadout_url}"
            );
        }
        let slug = format!(
            "loadout-{}",
            data.loadout_id
                .unwrap_or_else(|| use_case.to_ascii_lowercase())
        );
        let stats = record_local_savings(&cfg.home_dir, &slug, data.total_saved_usd.unwrap_or(0.0));
        if let Some(receipt) = data.peak_delight_receipt.as_deref() {
            let _ = writeln!(out, "{receipt}");
            let _ = writeln!(
                out,
                "💰 MidasLoot CLI has uncovered ${:.2} in cumulative verified savings for you.",
                stats.cumulative_saved_usd
            );
        }
        let _ = writeln!(out);
        return 0;
    }

    print_help(&mut out);
    0
}
