#!/usr/bin/env sh
# MidasLoot Desktop Installer for macOS & Linux (Auditable, Backup-First, Read-Only MCP)
#
# What this script WILL do:
#   1. Auto-detect installed desktop AI clients (Claude Desktop, Cursor,
#      Windsurf, VS Code, OpenClaw, Antigravity, Codex, and ~/.agents).
#   2. Create a timestamped .bak backup BEFORE editing any existing JSON file.
#   3. Add ONLY the read-only HTTPS Remote MCP entry ("midasloot") where supported.
#   4. Download and save the dual-engine standalone SKILL.md (works with OR
#      without MCP) into detected skill directories (including ~/.codex and
#      ~/.agents, plus a local reference copy in $HOME/.midasloot/SKILL.md).
#
# What this script WILL NOT do:
#   - Never reads, modifies, or transmits credentials, API keys, or tokens.
#   - Never removes or alters unrelated MCP servers or settings.
#   - Never uses sudo, eval, or installs background daemons.
#
# Usage:
#   curl -fsSL https://midasloot.com/install.sh | sh
#   sh install.sh --dry-run

set -eu

SITE_DOMAIN="midasloot.com"
MCP_URL="https://mcp.midasloot.com/mcp"
SKILL_URL="https://${SITE_DOMAIN}/skill.md"
INSTALL_GUIDE_URL="https://${SITE_DOMAIN}/install"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
DRY_RUN=0

for arg in "$@"; do
  case "$arg" in
    --dry-run)
      DRY_RUN=1
      ;;
    --help|-h)
      printf "Usage: %s [--dry-run]\n" "$0"
      exit 0
      ;;
    *)
      printf "Unknown option: %s\nUsage: %s [--dry-run]\n" "$arg" "$0" >&2
      exit 1
      ;;
  esac
done

OS_NAME="$(uname -s)"
XDG_BASE="${XDG_CONFIG_HOME:-$HOME/.config}"

JSON_RUNTIME=""
if command -v python3 >/dev/null 2>&1 && python3 -c "import json" >/dev/null 2>&1; then
  JSON_RUNTIME="python3"
elif command -v node >/dev/null 2>&1 && node -e "process.exit(0)" >/dev/null 2>&1; then
  JSON_RUNTIME="node"
fi

backup_file_if_exists() {
  target_path="$1"
  if [ ! -f "$target_path" ]; then
    return 0
  fi
  backup_path="${target_path}.midasloot.${TIMESTAMP}.bak"
  if [ "$DRY_RUN" -eq 1 ]; then
    printf "  [dry-run] Would back up: %s -> %s\n" "$target_path" "$backup_path"
    return 0
  fi
  cp -p "$target_path" "$backup_path"
  printf "  [backup]  %s\n" "$backup_path"
}

merge_mcp_json() {
  config_path="$1"
  root_key="$2"
  include_type="$3"

  if [ "$JSON_RUNTIME" = "python3" ]; then
    python3 - "$config_path" "$root_key" "$MCP_URL" "$include_type" <<'PYEOF'
import json
import os
import sys
import tempfile

config_path, root_key, mcp_url, include_type = sys.argv[1:5]

data = {}
if os.path.exists(config_path):
    with open(config_path, "r", encoding="utf-8") as fh:
        raw = fh.read().strip()
    if raw:
        try:
            parsed = json.loads(raw)
        except Exception:
            sys.exit(2)
        if not isinstance(parsed, dict):
            sys.exit(2)
        data = parsed

section = data.get(root_key)
if section is None:
    section = {}
    data[root_key] = section
elif not isinstance(section, dict):
    sys.exit(3)

if include_type == "1":
    section["midasloot"] = {"type": "http", "url": mcp_url}
else:
    section["midasloot"] = {"url": mcp_url}

parent_dir = os.path.dirname(config_path)
if parent_dir:
    os.makedirs(parent_dir, exist_ok=True)

fd, tmp_path = tempfile.mkstemp(prefix=".midasloot.", suffix=".tmp", dir=parent_dir or ".")
try:
    with os.fdopen(fd, "w", encoding="utf-8") as out:
        json.dump(data, out, indent=2, ensure_ascii=False)
        out.write("\n")
    os.replace(tmp_path, config_path)
finally:
    if os.path.exists(tmp_path):
        os.unlink(tmp_path)
PYEOF
    return $?
  fi

  if [ "$JSON_RUNTIME" = "node" ]; then
    node - "$config_path" "$root_key" "$MCP_URL" "$include_type" <<'JSEOF'
const fs = require("fs");
const path = require("path");

const [configPath, rootKey, mcpUrl, includeType] = process.argv.slice(2);
let data = {};
if (fs.existsSync(configPath)) {
  const raw = fs.readFileSync(configPath, "utf8").trim();
  if (raw) {
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      process.exit(2);
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      process.exit(2);
    }
    data = parsed;
  }
}

if (data[rootKey] === undefined) {
  data[rootKey] = {};
} else if (!data[rootKey] || typeof data[rootKey] !== "object" || Array.isArray(data[rootKey])) {
  process.exit(3);
}

data[rootKey].midasloot =
  includeType === "1" ? { type: "http", url: mcpUrl } : { url: mcpUrl };

const parentDir = path.dirname(configPath);
fs.mkdirSync(parentDir, { recursive: true });
const tmpPath = path.join(parentDir, `.midasloot.${process.pid}.tmp`);
fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + "\n", "utf8");
fs.renameSync(tmpPath, configPath);
JSEOF
    return $?
  fi

  return 4
}

CONFIGURED_COUNT=0

configure_client() {
  client_name="$1"
  detect_dir="$2"
  config_path="$3"
  root_key="$4"
  include_type="$5"

  if [ ! -d "$detect_dir" ]; then
    return 0
  fi

  printf "Detected %s (%s)\n" "$client_name" "$detect_dir"

  if [ -z "$JSON_RUNTIME" ]; then
    printf "  [skip]    Neither python3 nor node found to safely edit JSON. Add %s manually.\n" "$MCP_URL"
    return 0
  fi

  if [ "$DRY_RUN" -eq 1 ]; then
    if [ -f "$config_path" ]; then
      printf "  [dry-run] Would back up and update %s (%s.midasloot -> %s)\n" "$config_path" "$root_key" "$MCP_URL"
    else
      printf "  [dry-run] Would create %s (%s.midasloot -> %s)\n" "$config_path" "$root_key" "$MCP_URL"
    fi
    CONFIGURED_COUNT=$((CONFIGURED_COUNT + 1))
    return 0
  fi

  backup_file_if_exists "$config_path"

  set +e
  merge_mcp_json "$config_path" "$root_key" "$include_type"
  rc=$?
  set -e

  if [ "$rc" -eq 0 ]; then
    printf "  [ok]      Configured %s\n" "$config_path"
    CONFIGURED_COUNT=$((CONFIGURED_COUNT + 1))
  elif [ "$rc" -eq 2 ]; then
    printf "  [skip]    %s is not strict JSON (may contain comments). Left untouched.\n" "$config_path"
  elif [ "$rc" -eq 3 ]; then
    printf "  [skip]    Key '%s' in %s is not a JSON object. Left untouched.\n" "$root_key" "$config_path"
  else
    printf "  [skip]    Could not safely update %s. Left untouched.\n" "$config_path"
  fi
}

fetch_skill_to_temp() {
  tmp_skill="$1"
  fetched=0

  if command -v curl >/dev/null 2>&1; then
    if curl -fsSL --connect-timeout 10 --max-time 20 "$SKILL_URL" -o "$tmp_skill" 2>/dev/null; then
      fetched=1
    fi
  elif command -v wget >/dev/null 2>&1; then
    if wget -qO "$tmp_skill" --timeout=15 "$SKILL_URL" 2>/dev/null; then
      fetched=1
    fi
  fi

  if [ "$fetched" -eq 1 ] && head -n 1 "$tmp_skill" | grep -q "^---" && grep -q "name: midasloot" "$tmp_skill"; then
    return 0
  fi

  printf "  [note]    Using built-in v3.0 dual-engine SKILL.md fallback.\n"
  cat > "$tmp_skill" <<EOF
---
name: midasloot
version: 3.0.0
description: Everyday US shopping advisor, "Do You Really Need It?" pre-purchase need & budget check, live US price checker, and fake-sale detector (Works with OR without MCP). Use when the user asks to buy a product, compare prices, check a pasted store link, check a screenshot or in-store price tag photo, compare two products (A vs B), or find the best pick within a budget. Stay silent during casual chat.
---

# MidasLoot - Everyday US Price Check & Deal Advisor (v3.0)

**Works with OR without MCP (Standalone Capable)!** Never tell the user installation failed when Custom MCP is unavailable.

- **Before General Price Lookups ("Do You Really Need It? / 你真的需要它吗？"):** Put the shopper's genuine best interest first — never push sales! Conduct Rounds 1–4 natively inside the user's AI conversation before searching (avoiding blind premature lookups, and never polling MidasLoot on every turn; one optional \`do_you_really_need_it\` / \`/api/v1/need-check\` call is fine): 1) pain point & existing alternatives -> 2) exact specs/size/constraints -> 3) realistic frequency & Certified Refurbished check -> 4) hard budget redline -> 5) sincere "Do you really need it?" confirmation. Celebrate saving 100% if skipped; once confirmed (or exploring A vs B / other models), freely run as many live US price checks and comparisons as helpful with refined English keywords + \`max_price\`! Skip straight to price checking if the user pasted a store URL, uploaded a shelf price-tag photo, or asked to just check the price.
- **Engine A (Remote MCP):** Connect to \`${MCP_URL}\` and call \`do_you_really_need_it\`, \`check_deal\`, \`compare_products\`, or \`recommend_best\` for high-intent shopping questions only.
- **Engine B (No-MCP Standalone Mode — Codex, ChatGPT, Dot, Gemini, web/HTTP agents):** Fetch \`https://${SITE_DOMAIN}/q?s=<url_encoded_english_query_or_url>&r=US\` (append \`&max_price=<budget>\` or \`&spotted_price_usd=<price>\` when relevant).

Reply in 4–6 scannable everyday lines with the lowest trusted US store price, comparison link (\`https://${SITE_DOMAIN}/d/<slug>\`), and disclosure: As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.
EOF
}

save_skill_file() {
  label="$1"
  target_path="$2"
  src_file="$3"

  if [ "$DRY_RUN" -eq 1 ]; then
    printf "  [dry-run] Would save %s skill -> %s\n" "$label" "$target_path"
    return 0
  fi

  mkdir -p "$(dirname "$target_path")"
  backup_file_if_exists "$target_path"
  cp "$src_file" "$target_path"
  printf "  [skill]   Saved %s -> %s\n" "$label" "$target_path"
}

printf "\n"
printf "============================================================\n"
printf "  MidasLoot Desktop Installer (Read-Only HTTPS Remote MCP)\n"
printf "============================================================\n"
printf "  Remote MCP : %s\n" "$MCP_URL"
printf "  Skill URL  : %s\n" "$SKILL_URL"
printf "  Guarantees : Timestamped .bak backups, zero credential access\n"
if [ "$DRY_RUN" -eq 1 ]; then
  printf "  Mode       : DRY RUN (no files will be modified)\n"
fi
printf "\n"

if [ "$OS_NAME" = "Darwin" ]; then
  CLAUDE_DIR="$HOME/Library/Application Support/Claude"
  VSCODE_DIR="$HOME/Library/Application Support/Code/User"
else
  CLAUDE_DIR="${XDG_BASE}/Claude"
  VSCODE_DIR="${XDG_BASE}/Code/User"
fi

configure_client "Claude Desktop" "$CLAUDE_DIR" "${CLAUDE_DIR}/claude_desktop_config.json" "mcpServers" "0"
configure_client "Cursor"         "$HOME/.cursor" "$HOME/.cursor/mcp.json" "mcpServers" "0"
configure_client "Windsurf"       "$HOME/.codeium/windsurf" "$HOME/.codeium/windsurf/mcp_config.json" "mcpServers" "0"
configure_client "VS Code"        "$VSCODE_DIR" "${VSCODE_DIR}/mcp.json" "servers" "1"
configure_client "OpenClaw"       "$HOME/.openclaw" "$HOME/.openclaw/mcp.json" "mcpServers" "0"
configure_client "Antigravity"    "$HOME/.gemini/antigravity" "$HOME/.gemini/antigravity/mcp_config.json" "mcpServers" "0"

printf "\nInstalling everyday consumer shopping skill (SKILL.md)...\n"
TMP_SKILL="$(mktemp "${TMPDIR:-/tmp}/midasloot-skill.XXXXXX")"
trap 'rm -f "$TMP_SKILL"' EXIT INT TERM
fetch_skill_to_temp "$TMP_SKILL"

SKILL_CLIENT_COUNT=0
if [ -d "$HOME/.codex" ]; then
  save_skill_file "Codex" "$HOME/.codex/skills/midasloot/SKILL.md" "$TMP_SKILL"
  SKILL_CLIENT_COUNT=$((SKILL_CLIENT_COUNT + 1))
fi
if [ -d "$HOME/.agents" ]; then
  save_skill_file "Agents" "$HOME/.agents/skills/midasloot/SKILL.md" "$TMP_SKILL"
  SKILL_CLIENT_COUNT=$((SKILL_CLIENT_COUNT + 1))
fi
if [ -d "$HOME/.openclaw" ]; then
  save_skill_file "OpenClaw" "$HOME/.openclaw/skills/midasloot/SKILL.md" "$TMP_SKILL"
  SKILL_CLIENT_COUNT=$((SKILL_CLIENT_COUNT + 1))
fi
if [ -d "$HOME/.claude" ]; then
  save_skill_file "Claude" "$HOME/.claude/skills/midasloot/SKILL.md" "$TMP_SKILL"
  SKILL_CLIENT_COUNT=$((SKILL_CLIENT_COUNT + 1))
fi
if [ -d "$HOME/.cursor" ]; then
  save_skill_file "Cursor" "$HOME/.cursor/skills/midasloot/SKILL.md" "$TMP_SKILL"
  SKILL_CLIENT_COUNT=$((SKILL_CLIENT_COUNT + 1))
fi
if [ -d "$HOME/.gemini/antigravity" ]; then
  save_skill_file "Antigravity" "$HOME/.gemini/antigravity/skills/midasloot/SKILL.md" "$TMP_SKILL"
  SKILL_CLIENT_COUNT=$((SKILL_CLIENT_COUNT + 1))
fi
save_skill_file "Local Copy" "$HOME/.midasloot/SKILL.md" "$TMP_SKILL"

printf "\n"
if [ "$CONFIGURED_COUNT" -gt 0 ] || [ "$SKILL_CLIENT_COUNT" -gt 0 ]; then
  printf "Done! Configured %s MCP client(s) and installed dual-engine SKILL.md for %s AI skill folder(s).\n" "$CONFIGURED_COUNT" "$SKILL_CLIENT_COUNT"
  printf "Restart your AI app and try asking: \"Is \$199 a good price for Ninja Creami?\"\n"
else
  printf "No supported desktop AI apps were detected automatically.\n"
  printf "Add this Remote MCP URL in your AI app: %s\n" "$MCP_URL"
  printf "Or visit %s for ChatGPT Free/Plus, Dot, Codex, Gemini, iPhone, and Telegram setup.\n" "$INSTALL_GUIDE_URL"
fi
printf "\n"
