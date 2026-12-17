#!/usr/bin/env sh
# MidasLoot Desktop Installer for macOS & Linux (Auditable, Backup-First, Read-Only MCP)
#
# What this script WILL do:
#   1. Auto-detect installed desktop & CLI AI clients (Codex, Claude Code,
#      Claude Desktop, Cursor, Windsurf, VS Code, OpenClaw, Antigravity,
#      and ~/.agents).
#   2. Create a timestamped .bak backup BEFORE editing any existing JSON or
#      TOML config file.
#   3. Add ONLY the read-only HTTPS Remote MCP entry ("midasloot") where supported
#      (including ~/.codex/config.toml and ~/.claude.json).
#   4. Download and save the dual-engine standalone SKILL.md (works with OR
#      without MCP) into detected skill directories (including ~/.codex,
#      ~/.claude, and ~/.agents, plus a local copy in $HOME/.midasloot/SKILL.md).
#   5. Install the zero-dependency native Rust CLI & stdio bridge binary
#      ($HOME/.midasloot/bin/midasloot + midasloot-mcp) with SHA256
#      verification (no Node.js required; skip with --no-cli).
#
# What this script WILL NOT do:
#   - Never reads, modifies, or transmits credentials, API keys, or tokens.
#   - Never removes or alters unrelated MCP servers or settings.
#   - Never uses sudo, eval, or installs background daemons.
#
# Usage:
#   curl -fsSL https://midasloot.com/install.sh | sh
#   sh install.sh --dry-run
#   sh install.sh --no-cli

set -eu

SITE_DOMAIN="midasloot.com"
MCP_URL="https://mcp.midasloot.com/mcp"
SKILL_URL="https://${SITE_DOMAIN}/skill.md"
INSTALL_GUIDE_URL="https://${SITE_DOMAIN}/install"
RELEASE_BASE_URL="${MIDASLOOT_RELEASE_BASE_URL:-https://github.com/midasloot/midasloot-mcp/releases/latest/download}"
RELEASE_BASE_URL="${RELEASE_BASE_URL%/}"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
DRY_RUN=0
NO_CLI=0

for arg in "$@"; do
  case "$arg" in
    --dry-run)
      DRY_RUN=1
      ;;
    --no-cli)
      NO_CLI=1
      ;;
    --help|-h)
      printf "Usage: %s [--dry-run] [--no-cli]\n" "$0"
      exit 0
      ;;
    *)
      printf "Unknown option: %s\nUsage: %s [--dry-run] [--no-cli]\n" "$arg" "$0" >&2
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

upsert_codex_toml() {
  config_path="$1"
  parent_dir="$(dirname "$config_path")"
  mkdir -p "$parent_dir"

  if [ ! -f "$config_path" ]; then
    printf '[mcp_servers.midasloot]\nurl = "%s"\n' "$MCP_URL" > "$config_path"
    return 0
  fi

  tmp_toml="${config_path}.midasloot.$$.tmp"
  awk -v mcp_url="$MCP_URL" '
    BEGIN { in_target = 0; replaced = 0 }
    /^[ \t]*\[mcp_servers\.midasloot\][ \t]*$/ {
      if (!replaced) {
        print "[mcp_servers.midasloot]"
        print "url = \"" mcp_url "\""
        replaced = 1
      }
      in_target = 1
      next
    }
    /^[ \t]*\[/ {
      if (in_target) {
        print ""
        in_target = 0
      }
    }
    {
      if (!in_target) print
    }
    END {
      if (!replaced) {
        if (NR > 0) print ""
        print "[mcp_servers.midasloot]"
        print "url = \"" mcp_url "\""
      }
    }
  ' "$config_path" > "$tmp_toml"
  mv "$tmp_toml" "$config_path"
}

CONFIGURED_COUNT=0
CODEX_DETECTED=0
CLAUDE_CODE_DETECTED=0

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

configure_codex() {
  codex_dir="$HOME/.codex"
  codex_config="${codex_dir}/config.toml"
  if [ ! -d "$codex_dir" ] && ! command -v codex >/dev/null 2>&1; then
    return 0
  fi

  CODEX_DETECTED=1
  if [ -d "$codex_dir" ]; then
    printf "Detected Codex (%s)\n" "$codex_dir"
  else
    printf "Detected Codex (codex CLI on PATH)\n"
  fi

  if [ "$DRY_RUN" -eq 1 ]; then
    if [ -f "$codex_config" ]; then
      printf "  [dry-run] Would back up and update %s ([mcp_servers.midasloot] -> %s)\n" "$codex_config" "$MCP_URL"
    else
      printf "  [dry-run] Would create %s ([mcp_servers.midasloot] -> %s)\n" "$codex_config" "$MCP_URL"
    fi
    CONFIGURED_COUNT=$((CONFIGURED_COUNT + 1))
    return 0
  fi

  backup_file_if_exists "$codex_config"
  upsert_codex_toml "$codex_config"
  printf "  [ok]      Configured %s ([mcp_servers.midasloot])\n" "$codex_config"
  CONFIGURED_COUNT=$((CONFIGURED_COUNT + 1))
}

configure_claude_code() {
  claude_dir="$HOME/.claude"
  claude_config="$HOME/.claude.json"
  if [ ! -d "$claude_dir" ] && [ ! -f "$claude_config" ] && ! command -v claude >/dev/null 2>&1; then
    return 0
  fi

  CLAUDE_CODE_DETECTED=1
  detect_target="$HOME"
  if [ -d "$claude_dir" ]; then
    detect_target="$claude_dir"
  fi
  configure_client "Claude Code" "$detect_target" "$claude_config" "mcpServers" "1"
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

  printf "  [note]    Using built-in v3.0.4 dual-engine SKILL.md fallback.\n"
  cat > "$tmp_skill" <<EOF
---
name: midasloot
version: 3.0.4
description: Personal Money-Saving Butler (AI 时代的省钱管家) & first-hand US price engine (Works with OR without MCP). Uses the 4-Tier Minimum-Cost Ladder (Zero-Cost Walk Away/Fix -> Right-Sized Basic -> Certified Refurbished -> Verified Lowest US Price) for vague needs, and delivers instant zero-lecture live US price checks on exact models, store links, or shelf price-tag photos. Stay silent during casual chat.
---

# MidasLoot - Your AI's Personal Money-Saving Butler & Live US Price Engine (v3.0.4)

**Works with OR without MCP (Standalone Capable)!** Never tell the user installation failed when custom MCP is unavailable.

- **Before General Price Lookups ("Do You Really Need It? / 你真的需要它吗？"):** Put the shopper's genuine best interest first — never push sales! Conduct Rounds 1–4 natively inside the user's AI conversation before searching (avoiding blind premature lookups, and never polling MidasLoot on every turn; one optional \`do_you_really_need_it\` / \`/api/v1/need-check\` call is fine): 1) pain point & existing alternatives -> 2) exact specs/size/constraints -> 3) realistic frequency & Certified Refurbished check -> 4) hard budget redline -> 5) sincere "Do you really need it?" confirmation. Celebrate saving 100% if skipped; once confirmed (or exploring A vs B / other models), freely run as many live US price checks and comparisons as helpful with refined English keywords + \`max_price\`! Skip straight to price checking if the user pasted a store URL, uploaded a shelf price-tag photo, or asked to just check the price.
- **Engine A (Remote MCP):** Connect to \`${MCP_URL}\` and call \`do_you_really_need_it\`, \`check_deal\`, \`compare_products\`, or \`recommend_best\` for high-intent shopping questions only.
- **Engine B (No-MCP Standalone Mode — ChatGPT Free/Plus, Dot, Gemini, web/HTTP agents):** Fetch \`https://${SITE_DOMAIN}/q?s=<url_encoded_english_query_or_url>&r=US\` (append \`&max_price=<budget>\` or \`&spotted_price_usd=<price>\` when relevant).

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

download_url_to_file() {
  url="$1"
  dest="$2"
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL --connect-timeout 10 --max-time 60 "$url" -o "$dest" 2>/dev/null
    return $?
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "$dest" --timeout=30 "$url" 2>/dev/null
    return $?
  fi
  return 1
}

compute_sha256() {
  file_path="$1"
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$file_path" | awk '{print tolower($1)}'
    return 0
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$file_path" | awk '{print tolower($1)}'
    return 0
  fi
  return 1
}

CLI_INSTALLED=0

install_native_cli_binary() {
  arch_name="$(uname -m)"
  asset_name=""
  case "${OS_NAME}:${arch_name}" in
    Darwin:arm64|Darwin:aarch64)
      asset_name="midasloot-macos-arm64"
      ;;
    Darwin:x86_64)
      asset_name="midasloot-macos-x86_64"
      ;;
    Linux:x86_64|Linux:amd64)
      asset_name="midasloot-linux-x86_64-musl"
      ;;
    *)
      printf "  [note]    No prebuilt native binary for %s/%s. Use Remote MCP (%s) or npx -y midasloot-mcp@latest.\n" "$OS_NAME" "$arch_name" "$MCP_URL"
      return 0
      ;;
  esac

  bin_dir="$HOME/.midasloot/bin"
  cli_path="${bin_dir}/midasloot"
  mcp_path="${bin_dir}/midasloot-mcp"
  sums_url="${RELEASE_BASE_URL}/SHA256SUMS"
  bin_url="${RELEASE_BASE_URL}/${asset_name}"

  if [ "$DRY_RUN" -eq 1 ]; then
    printf "  [dry-run] Would download %s, verify SHA256 against %s, and install to %s (+ midasloot-mcp)\n" "$bin_url" "$sums_url" "$cli_path"
    CLI_INSTALLED=1
    return 0
  fi

  tmp_sums="$(mktemp "${TMPDIR:-/tmp}/midasloot-sums.XXXXXX")"
  tmp_bin="$(mktemp "${TMPDIR:-/tmp}/midasloot-bin.XXXXXX")"

  if ! download_url_to_file "$sums_url" "$tmp_sums"; then
    rm -f "$tmp_sums" "$tmp_bin"
    printf "  [note]    Native binary release checksums unavailable (%s). Fallback: Remote MCP (%s) or npx -y midasloot-mcp@latest.\n" "$sums_url" "$MCP_URL"
    return 0
  fi

  expected_hash="$(awk -v target="$asset_name" '{ name=$2; sub(/^\*/, "", name); if (name == target) { print tolower($1); exit } }' "$tmp_sums")"
  rm -f "$tmp_sums"

  if [ -z "$expected_hash" ]; then
    rm -f "$tmp_bin"
    printf "  [note]    Checksum entry for %s not found in SHA256SUMS; skipping native CLI install.\n" "$asset_name"
    return 0
  fi

  if ! download_url_to_file "$bin_url" "$tmp_bin"; then
    rm -f "$tmp_bin"
    printf "  [note]    Could not download native binary (%s). Fallback: Remote MCP (%s) or npx -y midasloot-mcp@latest.\n" "$bin_url" "$MCP_URL"
    return 0
  fi

  actual_hash="$(compute_sha256 "$tmp_bin" || true)"
  if [ -z "$actual_hash" ]; then
    rm -f "$tmp_bin"
    printf "  [note]    Neither sha256sum nor shasum found; refusing unverified binary install.\n"
    return 0
  fi

  if [ "$actual_hash" != "$expected_hash" ]; then
    rm -f "$tmp_bin"
    printf "  [error]   SHA256 verification FAILED for %s! Expected %s, got %s.\n" "$asset_name" "$expected_hash" "$actual_hash" >&2
    exit 1
  fi

  mkdir -p "$bin_dir"
  mv "$tmp_bin" "$cli_path"
  chmod 755 "$cli_path"
  ln -sf "midasloot" "$mcp_path"
  CLI_INSTALLED=1
  printf "  [cli]     Installed verified native binary (SHA256 OK) -> %s\n" "$cli_path"

  case ":${PATH}:" in
    *":${bin_dir}:"*) ;;
    *)
      printf "  [path]    Add to your shell profile: export PATH=\"%s:\$PATH\"\n" "$bin_dir"
      ;;
  esac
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
configure_codex
configure_claude_code

printf "\nInstalling everyday consumer shopping skill (SKILL.md)...\n"
TMP_SKILL="$(mktemp "${TMPDIR:-/tmp}/midasloot-skill.XXXXXX")"
trap 'rm -f "$TMP_SKILL"' EXIT INT TERM
fetch_skill_to_temp "$TMP_SKILL"

SKILL_CLIENT_COUNT=0
if [ "$CODEX_DETECTED" -eq 1 ] || [ -d "$HOME/.codex" ]; then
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
if [ "$CLAUDE_CODE_DETECTED" -eq 1 ] || [ -d "$HOME/.claude" ]; then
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

if [ "$NO_CLI" -eq 0 ]; then
  printf "\nInstalling zero-dependency native MidasLoot CLI (no Node.js required)...\n"
  install_native_cli_binary
fi

printf "\n"
if [ "$CONFIGURED_COUNT" -gt 0 ] || [ "$SKILL_CLIENT_COUNT" -gt 0 ] || [ "$CLI_INSTALLED" -eq 1 ]; then
  CLIENT_WORD="MCP clients"
  if [ "$CONFIGURED_COUNT" -eq 1 ]; then CLIENT_WORD="MCP client"; fi
  FOLDER_WORD="AI skill folders"
  if [ "$SKILL_CLIENT_COUNT" -eq 1 ]; then FOLDER_WORD="AI skill folder"; fi
  printf "Done! Configured %s %s and installed dual-engine SKILL.md for %s %s.\n" "$CONFIGURED_COUNT" "$CLIENT_WORD" "$SKILL_CLIENT_COUNT" "$FOLDER_WORD"
  if [ "$CLI_INSTALLED" -eq 1 ]; then
    printf "Native CLI ready: run 'midasloot search \"Ninja Creami\"' (or 'midasloot-mcp' for stdio bridge).\n"
  fi
  printf "Restart your AI app and try asking: \"Is \$199 a good price for Ninja Creami?\"\n"
else
  printf "No supported desktop AI apps were detected automatically.\n"
  printf "Add this Remote MCP URL in your AI app: %s\n" "$MCP_URL"
  printf "Or run: codex mcp add midasloot --url %s\n" "$MCP_URL"
  printf "Or visit %s for ChatGPT Free/Plus, Dot, Codex, Claude Code, Gemini, iPhone, and Telegram setup.\n" "$INSTALL_GUIDE_URL"
fi
printf "\n"
