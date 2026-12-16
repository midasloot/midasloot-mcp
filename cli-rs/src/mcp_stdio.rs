use serde_json::{json, Value};
use std::io::{BufRead, Write};

use crate::config::{build_http_agent, RuntimeConfig, CLI_VERSION, SKILL_TEMPLATE_VERSION};

pub const JSONRPC_ERR_UPGRADE_REQUIRED: i64 = -32026;
pub const JSONRPC_ERR_INTERNAL: i64 = -32603;

/// Extract JSON-RPC `id` if present and non-null.
pub fn extract_rpc_id(raw_line: &str) -> Option<Value> {
    let parsed: Value = serde_json::from_str(raw_line).ok()?;
    let id = parsed.get("id")?;
    if id.is_null() {
        None
    } else {
        Some(id.clone())
    }
}

pub fn format_rpc_error(id: Value, code: i64, message: impl Into<String>) -> String {
    json!({
        "jsonrpc": "2.0",
        "id": id,
        "error": {
            "code": code,
            "message": message.into(),
        }
    })
    .to_string()
}

pub fn build_426_rpc_error(id: Value, body_text: &str, mcp_url: &str) -> String {
    let parsed = serde_json::from_str::<Value>(body_text).ok();
    let msg = parsed
        .as_ref()
        .and_then(|v| {
            v.get("error")
                .and_then(|e| e.get("message"))
                .and_then(|m| m.as_str())
                .or_else(|| v.get("_upgrade_notice").and_then(|n| n.as_str()))
        })
        .map(|s| s.to_string())
        .unwrap_or_else(|| {
            format!(
                "MidasLoot stdio bridge v{CLI_VERSION} requires an upgrade. Switch to remote zero-install MCP ({mcp_url}) or reinstall the latest midasloot binary (or run: npx -y midasloot-mcp@latest)"
            )
        });

    format_rpc_error(id, JSONRPC_ERR_UPGRADE_REQUIRED, msg)
}

/// Pure response classifier (unit-tested independently of real network transport).
pub fn handle_http_response(
    status: u16,
    body_text: &str,
    rpc_id: Option<Value>,
    mcp_url: &str,
) -> Option<String> {
    if status == 202 || status == 204 {
        return None;
    }

    if status == 426 {
        return rpc_id.map(|id| build_426_rpc_error(id, body_text, mcp_url));
    }

    let trimmed = body_text.trim();
    if status >= 400 {
        if !trimmed.is_empty() && serde_json::from_str::<Value>(trimmed).is_ok() {
            return Some(trimmed.to_string());
        }
        return rpc_id.map(|id| {
            format_rpc_error(
                id,
                JSONRPC_ERR_INTERNAL,
                format!("Remote gateway returned HTTP {status}"),
            )
        });
    }

    if trimmed.is_empty() {
        None
    } else {
        Some(trimmed.to_string())
    }
}

pub fn handle_transport_error(rpc_id: Option<Value>, err_msg: &str) -> Option<String> {
    rpc_id.map(|id| {
        format_rpc_error(
            id,
            JSONRPC_ERR_INTERNAL,
            format!("Remote gateway unreachable: {err_msg}"),
        )
    })
}

pub fn run_stdio_bridge<R: BufRead, W: Write>(
    cfg: &RuntimeConfig,
    reader: R,
    mut writer: W,
) -> Result<(), String> {
    let agent = build_http_agent(10, 30);
    let user_agent = format!("midasloot-mcp-stdio/{CLI_VERSION}");

    for line_res in reader.lines() {
        let line = match line_res {
            Ok(l) => l,
            Err(e) => return Err(format!("Failed to read stdin: {e}")),
        };
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }

        let rpc_id = extract_rpc_id(trimmed);

        let reply = match agent
            .post(&cfg.mcp_url)
            .header("Content-Type", "application/json")
            .header("Accept", "application/json")
            .header("X-MidasLoot-Client", &cfg.stdio_client_id)
            .header("X-MidasLoot-Version", CLI_VERSION)
            .header("X-Skill-Version", SKILL_TEMPLATE_VERSION)
            .header("User-Agent", &user_agent)
            .send(trimmed)
        {
            Ok(mut resp) => {
                let status = resp.status().as_u16();
                if status == 202 || status == 204 {
                    None
                } else {
                    match resp.body_mut().read_to_string() {
                        Ok(body) => handle_http_response(status, &body, rpc_id, &cfg.mcp_url),
                        Err(e) => handle_transport_error(rpc_id, &e.to_string()),
                    }
                }
            }
            Err(e) => handle_transport_error(rpc_id, &e.to_string()),
        };

        if let Some(out_line) = reply {
            writeln!(writer, "{out_line}")
                .map_err(|e| format!("Failed to write stdout: {e}"))?;
            writer
                .flush()
                .map_err(|e| format!("Failed to flush stdout: {e}"))?;
        }
    }

    Ok(())
}
