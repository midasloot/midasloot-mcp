mod cli;
mod config;
mod mcp_stdio;
mod skills;
mod stats;

use std::env;
use std::io::{self, BufReader};
use std::path::Path;
use std::process::ExitCode;

use config::RuntimeConfig;

/// Detect whether the binary was invoked as `midasloot-mcp` (dual entrypoint via symlink/copy)
/// or explicitly via `midasloot mcp-stdio`.
fn should_run_mcp_stdio(argv0: Option<&str>, args: &[String]) -> bool {
    if let Some(first) = args.first() {
        let lower = first.to_ascii_lowercase();
        if lower == "mcp-stdio" || lower == "stdio" {
            return true;
        }
        if matches!(
            lower.as_str(),
            "--version" | "-v" | "version" | "--help" | "-h" | "help"
        ) {
            return false;
        }
    }

    if let Some(bin) = argv0 {
        let base = bin.rsplit(['/', '\\']).next().unwrap_or(bin);
        let stem = Path::new(base)
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("")
            .to_ascii_lowercase();
        if stem == "midasloot-mcp" {
            return args.is_empty();
        }
    }

    false
}

fn main() -> ExitCode {
    let mut raw_args = env::args();
    let argv0 = raw_args.next();
    let args: Vec<String> = raw_args.collect();
    let cfg = RuntimeConfig::from_env();

    if should_run_mcp_stdio(argv0.as_deref(), &args) {
        let stdin = io::stdin();
        let stdout = io::stdout();
        let reader = BufReader::new(stdin.lock());
        let writer = stdout.lock();
        if let Err(e) = mcp_stdio::run_stdio_bridge(&cfg, reader, writer) {
            eprintln!("{e}");
            return ExitCode::from(1);
        }
        return ExitCode::SUCCESS;
    }

    let stdout = io::stdout();
    let stderr = io::stderr();
    let code = cli::run_cli(&args, &cfg, stdout.lock(), stderr.lock());
    ExitCode::from(code as u8)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::{json, Value};
    use std::fs;
    use std::path::PathBuf;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn make_temp_dir(prefix: &str) -> PathBuf {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let dir = env::temp_dir().join(format!("ml-rs-{prefix}-{}-{nanos}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn stats_ledger_records_dedupes_within_hour_and_prunes_after_24h() {
        let dir = make_temp_dir("stats");
        let base_ms: u64 = 1_797_120_000_000; // exact hour boundary

        // First save recorded
        let s1 = stats::record_local_savings_at(&dir, "sony-wh-1000xm5", 52.35, base_ms);
        assert_eq!(s1.cumulative_saved_usd, 52.35);
        assert_eq!(s1.checks_count, 1);
        assert!(s1.recent_keys.contains_key("sony-wh-1000xm5"));
        assert!(s1.updated_at_utc.ends_with('Z'));

        // Same slug in same hour bucket is deduplicated
        let s2 = stats::record_local_savings_at(&dir, "sony-wh-1000xm5", 52.35, base_ms + 60_000);
        assert_eq!(s2.cumulative_saved_usd, 52.35);
        assert_eq!(s2.checks_count, 1);

        // Different slug in same hour is accumulated
        let s3 = stats::record_local_savings_at(&dir, "ninja-creami", 20.10, base_ms + 120_000);
        assert_eq!(s3.cumulative_saved_usd, 72.45);
        assert_eq!(s3.checks_count, 2);

        // Compatible JSON schema on disk (exact camelCase keys matching TS CLI)
        let raw = fs::read_to_string(stats::stats_file_path(&dir)).unwrap();
        let disk_json: Value = serde_json::from_str(&raw).unwrap();
        assert_eq!(disk_json["cumulativeSavedUsd"], json!(72.45));
        assert_eq!(disk_json["checksCount"], json!(2));
        assert!(disk_json["recentKeys"].is_object());
        assert!(disk_json["updatedAtUtc"].is_string());

        // After >24h (25 hours later), old keys are pruned and same slug counts again
        let later_ms = base_ms + 25 * 3_600_000;
        let s4 = stats::record_local_savings_at(&dir, "sony-wh-1000xm5", 10.00, later_ms);
        assert_eq!(s4.cumulative_saved_usd, 82.45);
        assert_eq!(s4.checks_count, 3);
        assert!(!s4.recent_keys.contains_key("ninja-creami"));
        assert!(s4.recent_keys.contains_key("sony-wh-1000xm5"));

        // Corrupted stats.json recovers cleanly
        fs::write(stats::stats_file_path(&dir), "{broken json!!!").unwrap();
        let s5 = stats::record_local_savings_at(&dir, "__noop__", 0.0, later_ms);
        assert_eq!(s5.cumulative_saved_usd, 0.0);
        assert_eq!(s5.checks_count, 0);

        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn update_skill_writes_offline_templates_and_blocks_path_traversal() {
        let dir = make_temp_dir("skills");

        // Directory mode writes both bundled pure-text templates from repo single source of truth
        let res = skills::run_safe_update_skill(Some(dir.to_str().unwrap())).unwrap();
        assert_eq!(res.version, config::SKILL_TEMPLATE_VERSION);
        assert_eq!(res.updated_files.len(), 2);

        let midas_path = dir.join("midasloot").join("SKILL.md");
        let saas_path = dir.join("saas-stack-coupons").join("SKILL.md");
        assert_eq!(
            fs::read_to_string(&midas_path).unwrap(),
            skills::MIDASLOOT_SKILL_MD
        );
        assert_eq!(
            fs::read_to_string(&saas_path).unwrap(),
            skills::SAAS_COUPONS_SKILL_MD
        );
        assert!(skills::MIDASLOOT_SKILL_MD.contains("name: midasloot"));

        // Single .md file mode
        let single_md = dir.join("custom").join("SKILL.md");
        let single_res = skills::run_safe_update_skill(Some(single_md.to_str().unwrap())).unwrap();
        assert_eq!(single_res.updated_files.len(), 1);
        assert_eq!(
            fs::read_to_string(&single_md).unwrap(),
            skills::MIDASLOOT_SKILL_MD
        );

        // Path traversal in relative entry MUST be blocked
        let err_rel = skills::write_bundled_skill_checked(&dir, "../escape.md", "bad");
        assert!(err_rel.is_err());
        assert!(err_rel.unwrap_err().contains("outside target skill directory"));

        let err_nested = skills::write_bundled_skill_checked(&dir, "midasloot/../../escape.md", "bad");
        assert!(err_nested.is_err());

        // Path traversal in CLI arg MUST be blocked
        let err_arg = skills::run_safe_update_skill(Some("../escape/SKILL.md"));
        assert!(err_arg.is_err());
        assert!(err_arg.unwrap_err().contains("traversal"));

        let err_dir_arg = skills::run_safe_update_skill(Some("../../outside"));
        assert!(err_dir_arg.is_err());

        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn http_426_upgrade_status_handling_cli_and_mcp() {
        // CLI 426 with JSON notice
        let d1 = cli::evaluate_upgrade_status(426, Some("Please upgrade to v4.0.0"), None);
        match d1 {
            cli::UpgradeDecision::ForceUpgrade(msg) => {
                assert!(msg.contains("HTTP 426"));
                assert!(msg.contains("Please upgrade to v4.0.0"));
            }
            other => panic!("Expected ForceUpgrade, got {other:?}"),
        }

        // CLI 200 with header upgrade notice
        let d2 = cli::evaluate_upgrade_status(200, None, Some("v3.1 available"));
        assert_eq!(
            d2,
            cli::UpgradeDecision::Notice("ℹ️  v3.1 available".to_string())
        );

        // CLI 200 clean
        assert_eq!(
            cli::evaluate_upgrade_status(200, None, None),
            cli::UpgradeDecision::Continue
        );

        // MCP stdio 426 maps to JSON-RPC -32026
        let rpc_426 = mcp_stdio::handle_http_response(
            426,
            r#"{"_upgrade_notice":"Upgrade required now"}"#,
            Some(json!(42)),
            "https://mcp.midasloot.com/mcp",
        )
        .expect("426 with rpc id must produce JSON-RPC error");
        let parsed: Value = serde_json::from_str(&rpc_426).unwrap();
        assert_eq!(parsed["jsonrpc"], "2.0");
        assert_eq!(parsed["id"], 42);
        assert_eq!(parsed["error"]["code"], mcp_stdio::JSONRPC_ERR_UPGRADE_REQUIRED);
        assert_eq!(parsed["error"]["message"], "Upgrade required now");

        // MCP stdio 426 on notification (no id) stays silent
        assert!(mcp_stdio::handle_http_response(
            426,
            r#"{"_upgrade_notice":"Upgrade"}"#,
            None,
            "https://mcp.midasloot.com/mcp"
        )
        .is_none());
    }

    #[test]
    fn mcp_stdio_jsonrpc_parsing_202_204_and_network_errors() {
        // Extract numeric & string ids, ignore notifications / invalid JSON
        assert_eq!(
            mcp_stdio::extract_rpc_id(r#"{"jsonrpc":"2.0","id":1,"method":"initialize"}"#),
            Some(json!(1))
        );
        assert_eq!(
            mcp_stdio::extract_rpc_id(r#"{"jsonrpc":"2.0","id":"req-9","method":"tools/list"}"#),
            Some(json!("req-9"))
        );
        assert_eq!(
            mcp_stdio::extract_rpc_id(r#"{"jsonrpc":"2.0","method":"notifications/initialized"}"#),
            None
        );
        assert_eq!(
            mcp_stdio::extract_rpc_id(r#"{"jsonrpc":"2.0","id":null,"method":"ping"}"#),
            None
        );
        assert_eq!(mcp_stdio::extract_rpc_id("not-json"), None);

        // 202 and 204 are strictly silent
        assert!(mcp_stdio::handle_http_response(202, "", Some(json!(1)), "https://mcp.midasloot.com/mcp").is_none());
        assert!(mcp_stdio::handle_http_response(204, "ignored", Some(json!(2)), "https://mcp.midasloot.com/mcp").is_none());

        // 200 passes trimmed JSON-RPC payload through
        let ok = mcp_stdio::handle_http_response(
            200,
            "  {\"jsonrpc\":\"2.0\",\"id\":1,\"result\":{\"ok\":true}} \n",
            Some(json!(1)),
            "https://mcp.midasloot.com/mcp",
        )
        .unwrap();
        assert_eq!(ok, r#"{"jsonrpc":"2.0","id":1,"result":{"ok":true}}"#);

        // Network failure maps to JSON-RPC -32603
        let net_err = mcp_stdio::handle_transport_error(Some(json!("abc")), "dns timeout").unwrap();
        let parsed: Value = serde_json::from_str(&net_err).unwrap();
        assert_eq!(parsed["id"], "abc");
        assert_eq!(parsed["error"]["code"], mcp_stdio::JSONRPC_ERR_INTERNAL);
        assert!(parsed["error"]["message"]
            .as_str()
            .unwrap()
            .contains("dns timeout"));

        // Dual entrypoint dispatch checks
        assert!(should_run_mcp_stdio(Some("midasloot"), &["mcp-stdio".into()]));
        assert!(should_run_mcp_stdio(Some("/usr/local/bin/midasloot-mcp"), &[]));
        assert!(should_run_mcp_stdio(Some("C:\\bin\\midasloot-mcp.exe"), &[]));
        assert!(!should_run_mcp_stdio(Some("midasloot-mcp"), &["--version".into()]));
        assert!(!should_run_mcp_stdio(Some("midasloot"), &["stats".into()]));
    }

    #[test]
    fn cli_end_to_end_headers_426_and_mcp_stdio_over_local_http() {
        use std::io::{Read, Write};
        use std::net::TcpListener;
        use std::thread;

        // 1. CLI --version, --help, stats, missing query, and update-skill traversal block
        let home = make_temp_dir("cli-e2e");
        let base_cfg = RuntimeConfig {
            api_url: "http://127.0.0.1:9".to_string(),
            mcp_url: "http://127.0.0.1:9/mcp".to_string(),
            home_dir: home.clone(),
            cli_client_id: "cli-test-client".to_string(),
            stdio_client_id: "stdio-test-client".to_string(),
        };

        let mut out = Vec::new();
        let mut err = Vec::new();
        assert_eq!(
            cli::run_cli(&["--version".into()], &base_cfg, &mut out, &mut err),
            0
        );
        assert_eq!(String::from_utf8(out).unwrap().trim(), config::CLI_VERSION);

        let mut out = Vec::new();
        let mut err = Vec::new();
        assert_eq!(
            cli::run_cli(&["search".into()], &base_cfg, &mut out, &mut err),
            1
        );
        assert!(String::from_utf8(err).unwrap().contains("Missing search query"));

        let mut out = Vec::new();
        let mut err = Vec::new();
        assert_eq!(
            cli::run_cli(
                &["update-skill".into(), "--dir".into(), "../bad-escape".into()],
                &base_cfg,
                &mut out,
                &mut err
            ),
            1
        );
        assert!(String::from_utf8(err).unwrap().contains("traversal"));

        // 2. Local HTTP mock server verifying headers + 426 + 202 + 200 in real HTTP roundtrip
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();

        let server = thread::spawn(move || {
            for idx in 0..4 {
                let (mut stream, _) = listener.accept().unwrap();
                let mut raw = Vec::new();
                let mut chunk = [0u8; 2048];
                let mut expected_total: Option<usize> = None;
                loop {
                    let n = stream.read(&mut chunk).unwrap();
                    if n == 0 {
                        break;
                    }
                    raw.extend_from_slice(&chunk[..n]);
                    if expected_total.is_none() {
                        if let Some(pos) = raw.windows(4).position(|w| w == b"\r\n\r\n") {
                            let header_end = pos + 4;
                            let header_text =
                                String::from_utf8_lossy(&raw[..header_end]).to_ascii_lowercase();
                            let content_len = header_text
                                .lines()
                                .find_map(|line| {
                                    line.strip_prefix("content-length:")
                                        .and_then(|v| v.trim().parse::<usize>().ok())
                                })
                                .unwrap_or(0);
                            expected_total = Some(header_end + content_len);
                        }
                    }
                    if let Some(total) = expected_total {
                        if raw.len() >= total {
                            break;
                        }
                    }
                }
                let req = String::from_utf8_lossy(&raw);
                let req_lower = req.to_ascii_lowercase();

                // Verify governance headers on every request
                assert!(req_lower.contains(&format!("x-midasloot-version: {}", config::CLI_VERSION)));
                assert!(req_lower.contains(&format!("x-skill-version: {}", config::SKILL_TEMPLATE_VERSION)));

                let resp = match idx {
                    0 => {
                        // CLI search -> HTTP 426
                        assert!(req_lower.contains("x-midasloot-client: cli-test-client"));
                        assert!(req_lower.contains(&format!("user-agent: midasloot-cli/{}", config::CLI_VERSION)));
                        let body = r#"{"_upgrade_notice":"CLI too old — upgrade now"}"#;
                        format!(
                            "HTTP/1.1 426 Upgrade Required\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                            body.len(),
                            body
                        )
                    }
                    1 => {
                        // MCP stdio initialize -> 200 OK
                        assert!(req_lower.contains("x-midasloot-client: stdio-test-client"));
                        assert!(req_lower.contains(&format!("user-agent: midasloot-mcp-stdio/{}", config::CLI_VERSION)));
                        let body = r#"{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-03-26"}}"#;
                        format!(
                            "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                            body.len(),
                            body
                        )
                    }
                    2 => {
                        // MCP stdio notification -> 202 Accepted (must stay silent)
                        "HTTP/1.1 202 Accepted\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".to_string()
                    }
                    _ => {
                        // MCP stdio call -> 426 Upgrade Required -> JSON-RPC -32026
                        let body = r#"{"error":{"message":"Upgrade stdio bridge"}}"#;
                        format!(
                            "HTTP/1.1 426 Upgrade Required\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                            body.len(),
                            body
                        )
                    }
                };
                stream.write_all(resp.as_bytes()).unwrap();
                stream.flush().unwrap();
            }
        });

        let live_cfg = RuntimeConfig {
            api_url: format!("http://{addr}"),
            mcp_url: format!("http://{addr}/mcp"),
            home_dir: home.clone(),
            cli_client_id: "cli-test-client".to_string(),
            stdio_client_id: "stdio-test-client".to_string(),
        };

        // CLI search gets HTTP 426 -> exit code 1 with upgrade message on stderr
        let mut out = Vec::new();
        let mut err = Vec::new();
        let code = cli::run_cli(
            &["search".into(), "Ninja Creami".into()],
            &live_cfg,
            &mut out,
            &mut err,
        );
        assert_eq!(code, 1);
        let err_str = String::from_utf8(err).unwrap();
        assert!(err_str.contains("HTTP 426"));
        assert!(err_str.contains("CLI too old"));

        // MCP stdio processes 3 lines: 200 -> line 1, 202 -> silent, 426 -> line 2 (-32026)
        let input = concat!(
            r#"{"jsonrpc":"2.0","id":1,"method":"initialize"}"#, "\n",
            r#"{"jsonrpc":"2.0","method":"notifications/initialized"}"#, "\n",
            r#"{"jsonrpc":"2.0","id":2,"method":"tools/list"}"#, "\n"
        );
        let mut stdio_out = Vec::new();
        mcp_stdio::run_stdio_bridge(&live_cfg, io::Cursor::new(input.as_bytes()), &mut stdio_out)
            .unwrap();
        server.join().unwrap();

        let out_text = String::from_utf8(stdio_out).unwrap();
        let lines: Vec<&str> = out_text.lines().collect();
        assert_eq!(lines.len(), 2, "202 must be silent; expected 2 output lines, got: {out_text}");
        let r1: Value = serde_json::from_str(lines[0]).unwrap();
        assert_eq!(r1["id"], 1);
        assert_eq!(r1["result"]["protocolVersion"], "2025-03-26");
        let r2: Value = serde_json::from_str(lines[1]).unwrap();
        assert_eq!(r2["id"], 2);
        assert_eq!(r2["error"]["code"], mcp_stdio::JSONRPC_ERR_UPGRADE_REQUIRED);
        assert_eq!(r2["error"]["message"], "Upgrade stdio bridge");

        let _ = fs::remove_dir_all(&home);
    }

    #[test]
    fn url_encoding_and_utc_timestamp_formatting() {
        let u = config::build_url_with_query(
            "https://midasloot.com/",
            "/api/v1/deals",
            &[("q", "Sony WH-1000XM5 & Case"), ("max_price", "300")],
        );
        assert_eq!(
            u,
            "https://midasloot.com/api/v1/deals?q=Sony+WH-1000XM5+%26+Case&max_price=300"
        );
        assert_eq!(config::format_utc_iso8601(0), "1970-01-01T00:00:00.000Z");
        assert_eq!(
            config::format_utc_iso8601(1_709_164_800_123),
            "2024-02-29T00:00:00.123Z"
        );
    }
}
