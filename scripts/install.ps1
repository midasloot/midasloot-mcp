<#
.SYNOPSIS
  MidasLoot Desktop Installer for Windows (Auditable, Backup-First, Read-Only MCP)

.DESCRIPTION
  Transparently configures installed desktop AI assistants to connect to the
  read-only MidasLoot Remote MCP server (https://mcp.midasloot.com/mcp) and
  saves the everyday consumer shopping skill (SKILL.md).

  What this script WILL do:
    1. Auto-detect installed desktop & CLI AI clients (Codex, Claude Code,
       Claude Desktop, Cursor, Windsurf, VS Code, OpenClaw, Antigravity,
       and ~/.agents).
    2. Create a timestamped .bak backup BEFORE editing any existing JSON or
       TOML config file.
    3. Add ONLY the read-only HTTPS Remote MCP entry ("midasloot") where supported
       (including ~/.codex/config.toml and ~/.claude.json).
    4. Download and save the dual-engine standalone SKILL.md (works with OR
       without MCP) into detected skill folders (including $HOME\.codex,
       $HOME\.claude, and $HOME\.agents, plus a local copy in $HOME\.midasloot\SKILL.md).
    5. Install the zero-dependency native Rust CLI & stdio bridge binary
       ($HOME\.midasloot\bin\midasloot.exe + midasloot-mcp.exe) with SHA256
       verification (no Node.js required; skip with -NoCli).

  What this script WILL NOT do:
    - Never reads, modifies, or transmits credentials, API keys, or tokens.
    - Never removes or alters unrelated MCP servers or settings.
    - Never requests Administrator privileges or installs background services.

.PARAMETER DryRun
  Preview all detected clients and planned changes without modifying any files.

.PARAMETER NoCli
  Skip installing the native midasloot CLI binary (configure MCP & SKILL.md only).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\install.ps1 -DryRun
  irm https://midasloot.com/install.ps1 | iex
#>
[CmdletBinding()]
param(
  [switch]$DryRun,
  [switch]$NoCli
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$SiteDomain = "midasloot.com"
$McpUrl = "https://mcp.midasloot.com/mcp"
$SkillUrl = "https://$SiteDomain/skill.md"
$InstallGuideUrl = "https://$SiteDomain/install"
$ReleaseBaseUrl = if ($env:MIDASLOOT_RELEASE_BASE_URL) {
  $env:MIDASLOOT_RELEASE_BASE_URL.TrimEnd("/")
} else {
  "https://github.com/midasloot/midasloot-mcp/releases/latest/download"
}
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"

$FallbackSkillMd = @"
---
name: midasloot
version: 3.0.4
description: Personal Money-Saving Butler (AI 时代的省钱管家) & first-hand US price engine (Works with OR without MCP). Uses the 4-Tier Minimum-Cost Ladder (Zero-Cost Walk Away/Fix -> Right-Sized Basic -> Certified Refurbished -> Verified Lowest US Price) for vague needs, and delivers instant zero-lecture live US price checks on exact models, store links, or shelf price-tag photos. Stay silent during casual chat.
---

# MidasLoot - Your AI's Personal Money-Saving Butler & Live US Price Engine (v3.0.4)

**Works with OR without MCP (Standalone Capable)!** Never tell the user installation failed when custom MCP is unavailable.

- **Before General Price Lookups ("Do You Really Need It? / 你真的需要它吗？"):** Put the shopper's genuine best interest first — never push sales! Conduct Rounds 1–4 natively inside the user's AI conversation before searching (avoiding blind premature lookups, and never polling MidasLoot on every turn; one optional ``do_you_really_need_it`` / ``/api/v1/need-check`` call is fine): 1) pain point & existing alternatives -> 2) exact specs/size/constraints -> 3) realistic frequency & Certified Refurbished check -> 4) hard budget redline -> 5) sincere "Do you really need it?" confirmation. Celebrate saving 100% if skipped; once confirmed (or exploring A vs B / other models), freely run as many live US price checks and comparisons as helpful with refined English keywords + ``max_price``! Skip straight to price checking if the user pasted a store URL, uploaded a shelf price-tag photo, or asked to just check the price.
- **Engine A (Remote MCP):** Connect to ``$McpUrl`` and call ``do_you_really_need_it``, ``check_deal``, ``compare_products``, or ``recommend_best`` for high-intent shopping questions only.
- **Engine B (No-MCP Standalone Mode — ChatGPT Free/Plus, Dot, Gemini, web/HTTP agents):** Fetch ``https://$SiteDomain/q?s=<url_encoded_english_query_or_url>&r=US`` (append ``&max_price=<budget>`` or ``&spotted_price_usd=<price>`` when relevant).

Reply in 4–6 scannable everyday lines with the lowest trusted US store price, comparison link (``https://$SiteDomain/d/<slug>``), and disclosure: As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.
"@

function Write-Utf8NoBom {
  param(
    [Parameter(Mandatory = $true)][string]$Path,
    [Parameter(Mandatory = $true)][string]$Content
  )
  $parentDir = Split-Path -Parent $Path
  if ($parentDir -and -not (Test-Path -LiteralPath $parentDir)) {
    New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
  }
  $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($Path, $Content, $utf8NoBom)
}

function Backup-FileIfExists {
  param(
    [Parameter(Mandatory = $true)][string]$Path
  )
  if (-not (Test-Path -LiteralPath $Path)) {
    return $null
  }
  $backupPath = "$Path.midasloot.$Timestamp.bak"
  if ($DryRun) {
    Write-Host "  [dry-run] Would back up: $Path -> $backupPath" -ForegroundColor DarkGray
    return $backupPath
  }
  Copy-Item -LiteralPath $Path -Destination $backupPath -Force
  Write-Host "  [backup]  $backupPath" -ForegroundColor DarkGray
  return $backupPath
}

function Update-McpJsonConfig {
  param(
    [Parameter(Mandatory = $true)][string]$ClientName,
    [Parameter(Mandatory = $true)][string]$DetectDir,
    [Parameter(Mandatory = $true)][string]$ConfigPath,
    [Parameter(Mandatory = $true)][string]$RootKey,
    [Parameter(Mandatory = $true)][bool]$IncludeHttpType
  )

  if (-not $DetectDir -or -not (Test-Path -LiteralPath $DetectDir)) {
    return $false
  }

  Write-Host "Detected $ClientName ($DetectDir)" -ForegroundColor Cyan

  $rootObj = [PSCustomObject]@{}
  if (Test-Path -LiteralPath $ConfigPath) {
    $rawText = [System.IO.File]::ReadAllText($ConfigPath)
    if ($rawText -and $rawText.Trim().Length -gt 0) {
      try {
        $parsed = $rawText | ConvertFrom-Json
        if ($null -eq $parsed -or $parsed -is [System.Array] -or $parsed -is [string] -or $parsed -is [ValueType]) {
          Write-Host "  [skip]    $ConfigPath does not contain a JSON object. Left untouched." -ForegroundColor Yellow
          return $false
        }
        $rootObj = $parsed
      } catch {
        Write-Host "  [skip]    $ConfigPath is not strict JSON (may contain comments). Left untouched." -ForegroundColor Yellow
        return $false
      }
    }
  }

  $existingRootProp = $rootObj.PSObject.Properties[$RootKey]
  if ($null -eq $existingRootProp) {
    $serversObj = [PSCustomObject]@{}
    $rootObj | Add-Member -NotePropertyName $RootKey -NotePropertyValue $serversObj -Force
  } else {
    $serversObj = $existingRootProp.Value
    if ($null -eq $serversObj -or $serversObj -is [System.Array] -or $serversObj -is [string] -or $serversObj -is [ValueType]) {
      Write-Host "  [skip]    Key '$RootKey' in $ConfigPath is not a JSON object. Left untouched." -ForegroundColor Yellow
      return $false
    }
  }

  if ($IncludeHttpType) {
    $midasEntry = [PSCustomObject]@{
      type = "http"
      url  = $McpUrl
    }
  } else {
    $midasEntry = [PSCustomObject]@{
      url = $McpUrl
    }
  }

  $serversObj | Add-Member -NotePropertyName "midasloot" -NotePropertyValue $midasEntry -Force

  if ($DryRun) {
    if (Test-Path -LiteralPath $ConfigPath) {
      Write-Host "  [dry-run] Would back up and update $ConfigPath ($RootKey.midasloot -> $McpUrl)" -ForegroundColor DarkGray
    } else {
      Write-Host "  [dry-run] Would create $ConfigPath ($RootKey.midasloot -> $McpUrl)" -ForegroundColor DarkGray
    }
    return $true
  }

  $null = Backup-FileIfExists -Path $ConfigPath
  $jsonOut = ($rootObj | ConvertTo-Json -Depth 16) + "`n"
  Write-Utf8NoBom -Path $ConfigPath -Content $jsonOut
  Write-Host "  [ok]      Configured $ConfigPath" -ForegroundColor Green
  return $true
}

function Update-CodexTomlConfig {
  param(
    [Parameter(Mandatory = $true)][string]$HomeDir
  )

  $codexDir = Join-Path $HomeDir ".codex"
  $hasCodexDir = Test-Path -LiteralPath $codexDir
  $hasCodexCli = $null -ne (Get-Command "codex" -ErrorAction SilentlyContinue)
  if (-not $hasCodexDir -and -not $hasCodexCli) {
    return $false
  }

  $configPath = Join-Path $codexDir "config.toml"
  $detectSource = if ($hasCodexDir) { $codexDir } else { "codex CLI on PATH" }
  Write-Host "Detected Codex ($detectSource)" -ForegroundColor Cyan

  if ($DryRun) {
    if (Test-Path -LiteralPath $configPath) {
      Write-Host "  [dry-run] Would back up and update $configPath ([mcp_servers.midasloot] -> $McpUrl)" -ForegroundColor DarkGray
    } else {
      Write-Host "  [dry-run] Would create $configPath ([mcp_servers.midasloot] -> $McpUrl)" -ForegroundColor DarkGray
    }
    return $true
  }

  if (-not (Test-Path -LiteralPath $codexDir)) {
    New-Item -ItemType Directory -Path $codexDir -Force | Out-Null
  }

  $null = Backup-FileIfExists -Path $configPath

  $sectionBlock = "[mcp_servers.midasloot]`nurl = `"$McpUrl`"`n"
  $newContent = $sectionBlock

  if (Test-Path -LiteralPath $configPath) {
    $rawText = [System.IO.File]::ReadAllText($configPath)
    $normalized = $rawText -replace "`r`n", "`n"
    $sectionPattern = '(?ms)^[ \t]*\[mcp_servers\.midasloot\][ \t]*\n.*?(?=^[ \t]*\[|\z)'
    if ([System.Text.RegularExpressions.Regex]::IsMatch($normalized, $sectionPattern)) {
      $replaced = [System.Text.RegularExpressions.Regex]::Replace(
        $normalized,
        $sectionPattern,
        ($sectionBlock + "`n")
      )
      $newContent = $replaced.TrimEnd() + "`n"
    } elseif ($normalized.Trim().Length -gt 0) {
      $newContent = $normalized.TrimEnd() + "`n`n" + $sectionBlock
    }
  }

  Write-Utf8NoBom -Path $configPath -Content $newContent
  Write-Host "  [ok]      Configured $configPath ([mcp_servers.midasloot])" -ForegroundColor Green
  return $true
}

function Update-ClaudeCodeConfig {
  param(
    [Parameter(Mandatory = $true)][string]$HomeDir
  )

  $claudeDir = Join-Path $HomeDir ".claude"
  $claudeConfig = Join-Path $HomeDir ".claude.json"
  $hasClaudeDir = Test-Path -LiteralPath $claudeDir
  $hasClaudeConfig = Test-Path -LiteralPath $claudeConfig
  $hasClaudeCli = $null -ne (Get-Command "claude" -ErrorAction SilentlyContinue)
  if (-not $hasClaudeDir -and -not $hasClaudeConfig -and -not $hasClaudeCli) {
    return $false
  }

  $detectDir = if ($hasClaudeDir) { $claudeDir } else { $HomeDir }
  return (Update-McpJsonConfig -ClientName "Claude Code" -DetectDir $detectDir -ConfigPath $claudeConfig -RootKey "mcpServers" -IncludeHttpType $true)
}

function Get-ConsumerSkillMarkdown {
  try {
    $resp = Invoke-WebRequest -UseBasicParsing -Uri $SkillUrl -TimeoutSec 15
    $text = [string]$resp.Content
    if ($text -and $text.TrimStart().StartsWith("---") -and $text.Contains("name: midasloot")) {
      return $text
    }
    Write-Host "  [note]    Downloaded skill failed format check; using built-in v3.0 SKILL.md." -ForegroundColor Yellow
  } catch {
    Write-Host "  [note]    Could not reach $SkillUrl; using built-in v3.0 SKILL.md." -ForegroundColor Yellow
  }
  return $FallbackSkillMd
}

function Save-SkillFile {
  param(
    [Parameter(Mandatory = $true)][string]$Label,
    [Parameter(Mandatory = $true)][string]$TargetPath,
    [Parameter(Mandatory = $true)][string]$SkillContent
  )

  if ($DryRun) {
    Write-Host "  [dry-run] Would save $Label skill -> $TargetPath" -ForegroundColor DarkGray
    return
  }

  $null = Backup-FileIfExists -Path $TargetPath
  Write-Utf8NoBom -Path $TargetPath -Content $SkillContent
  Write-Host "  [skill]   Saved $Label -> $TargetPath" -ForegroundColor Green
}

function Install-NativeCliBinary {
  param(
    [Parameter(Mandatory = $true)][string]$HomeDir
  )

  $arch = [string]$env:PROCESSOR_ARCHITECTURE
  if ($arch -ne "AMD64" -and $arch -ne "X64") {
    Write-Host "  [note]    No prebuilt native binary for Windows arch '$arch'. Use Remote MCP ($McpUrl) or npx -y midasloot-mcp@latest." -ForegroundColor Yellow
    return $false
  }

  $assetName = "midasloot-windows-x86_64.exe"
  $binDir = Join-Path $HomeDir ".midasloot\bin"
  $cliPath = Join-Path $binDir "midasloot.exe"
  $mcpBinPath = Join-Path $binDir "midasloot-mcp.exe"
  $sumsUrl = "$ReleaseBaseUrl/SHA256SUMS"
  $binUrl = "$ReleaseBaseUrl/$assetName"

  if ($DryRun) {
    Write-Host "  [dry-run] Would download $binUrl, verify SHA256 against $sumsUrl, and install to $cliPath (+ midasloot-mcp.exe)" -ForegroundColor DarkGray
    return $true
  }

  $sumsText = $null
  try {
    $sumsResp = Invoke-WebRequest -UseBasicParsing -Uri $sumsUrl -TimeoutSec 15
    $sumsText = [string]$sumsResp.Content
  } catch {
    Write-Host "  [note]    Native binary release checksums unavailable ($sumsUrl). Fallback: Remote MCP ($McpUrl) or npx -y midasloot-mcp@latest." -ForegroundColor Yellow
    return $false
  }

  $expectedHash = $null
  foreach ($line in ($sumsText -split "`r?`n")) {
    if ($line -match '^\s*([a-fA-F0-9]{64})\s+\*?(.+?)\s*$') {
      if ($Matches[2].Trim() -eq $assetName) {
        $expectedHash = $Matches[1].ToLowerInvariant()
        break
      }
    }
  }
  if (-not $expectedHash) {
    Write-Host "  [note]    Checksum entry for $assetName not found in SHA256SUMS; skipping native CLI install." -ForegroundColor Yellow
    return $false
  }

  $tmpFile = Join-Path ([System.IO.Path]::GetTempPath()) "midasloot-$Timestamp.exe"
  try {
    try {
      Invoke-WebRequest -UseBasicParsing -Uri $binUrl -OutFile $tmpFile -TimeoutSec 60
    } catch {
      Write-Host "  [note]    Could not download native binary ($binUrl). Fallback: Remote MCP ($McpUrl) or npx -y midasloot-mcp@latest." -ForegroundColor Yellow
      return $false
    }

    $actualHash = (Get-FileHash -Algorithm SHA256 -Path $tmpFile).Hash.ToLowerInvariant()
    if ($actualHash -ne $expectedHash) {
      throw "SHA256 verification FAILED for $assetName! Expected $expectedHash, got $actualHash. Aborting native binary install."
    }

    if (-not (Test-Path -LiteralPath $binDir)) {
      New-Item -ItemType Directory -Path $binDir -Force | Out-Null
    }
    Copy-Item -LiteralPath $tmpFile -Destination $cliPath -Force
    Copy-Item -LiteralPath $tmpFile -Destination $mcpBinPath -Force
    Write-Host "  [cli]     Installed verified native binary (SHA256 OK) -> $cliPath" -ForegroundColor Green

    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    $pathEntries = if ($userPath) { $userPath -split ';' | Where-Object { $_ -ne '' } } else { @() }
    if (-not ($pathEntries -contains $binDir)) {
      $newUserPath = if ($userPath) { "$userPath;$binDir" } else { $binDir }
      [Environment]::SetEnvironmentVariable("Path", $newUserPath, "User")
      Write-Host "  [path]    Added $binDir to user PATH (open a new terminal to run 'midasloot')" -ForegroundColor DarkGray
    }
    return $true
  } finally {
    if (Test-Path -LiteralPath $tmpFile) {
      Remove-Item -LiteralPath $tmpFile -Force -ErrorAction SilentlyContinue
    }
  }
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor White
Write-Host "  MidasLoot Desktop Installer (Read-Only HTTPS Remote MCP)" -ForegroundColor White
Write-Host "============================================================" -ForegroundColor White
Write-Host "  Remote MCP : $McpUrl"
Write-Host "  Skill URL  : $SkillUrl"
Write-Host "  Guarantees : Timestamped .bak backups, zero credential access"
if ($DryRun) {
  Write-Host "  Mode       : DRY RUN (no files will be modified)" -ForegroundColor Yellow
}
Write-Host ""

$AppData = $env:APPDATA
$HomeDir = if ($env:HOME -and (Test-Path -LiteralPath $env:HOME)) { $env:HOME } else { $HOME }

$Clients = @(
  @{
    Name            = "Claude Desktop"
    DetectDir       = if ($AppData) { Join-Path $AppData "Claude" } else { "" }
    ConfigPath      = if ($AppData) { Join-Path $AppData "Claude\claude_desktop_config.json" } else { "" }
    RootKey         = "mcpServers"
    IncludeHttpType = $false
  },
  @{
    Name            = "Cursor"
    DetectDir       = Join-Path $HomeDir ".cursor"
    ConfigPath      = Join-Path $HomeDir ".cursor\mcp.json"
    RootKey         = "mcpServers"
    IncludeHttpType = $false
  },
  @{
    Name            = "Windsurf"
    DetectDir       = Join-Path $HomeDir ".codeium\windsurf"
    ConfigPath      = Join-Path $HomeDir ".codeium\windsurf\mcp_config.json"
    RootKey         = "mcpServers"
    IncludeHttpType = $false
  },
  @{
    Name            = "VS Code"
    DetectDir       = if ($AppData) { Join-Path $AppData "Code\User" } else { "" }
    ConfigPath      = if ($AppData) { Join-Path $AppData "Code\User\mcp.json" } else { "" }
    RootKey         = "servers"
    IncludeHttpType = $true
  },
  @{
    Name            = "OpenClaw"
    DetectDir       = Join-Path $HomeDir ".openclaw"
    ConfigPath      = Join-Path $HomeDir ".openclaw\mcp.json"
    RootKey         = "mcpServers"
    IncludeHttpType = $false
  },
  @{
    Name            = "Antigravity"
    DetectDir       = Join-Path $HomeDir ".gemini\antigravity"
    ConfigPath      = Join-Path $HomeDir ".gemini\antigravity\mcp_config.json"
    RootKey         = "mcpServers"
    IncludeHttpType = $false
  }
)

$ConfiguredCount = 0
foreach ($client in $Clients) {
  if (Update-McpJsonConfig -ClientName $client.Name -DetectDir $client.DetectDir -ConfigPath $client.ConfigPath -RootKey $client.RootKey -IncludeHttpType $client.IncludeHttpType) {
    $ConfiguredCount++
  }
}

$CodexConfigured = Update-CodexTomlConfig -HomeDir $HomeDir
if ($CodexConfigured) {
  $ConfiguredCount++
}

$ClaudeCodeConfigured = Update-ClaudeCodeConfig -HomeDir $HomeDir
if ($ClaudeCodeConfigured) {
  $ConfiguredCount++
}

Write-Host ""
Write-Host "Installing everyday consumer shopping skill (SKILL.md)..." -ForegroundColor Cyan
$SkillContent = Get-ConsumerSkillMarkdown

$SkillTargets = @(
  @{ Label = "Codex";       Detect = Join-Path $HomeDir ".codex";               Path = Join-Path $HomeDir ".codex\skills\midasloot\SKILL.md"; Force = $CodexConfigured },
  @{ Label = "Agents";      Detect = Join-Path $HomeDir ".agents";              Path = Join-Path $HomeDir ".agents\skills\midasloot\SKILL.md"; Force = $false },
  @{ Label = "OpenClaw";    Detect = Join-Path $HomeDir ".openclaw";            Path = Join-Path $HomeDir ".openclaw\skills\midasloot\SKILL.md"; Force = $false },
  @{ Label = "Claude";      Detect = Join-Path $HomeDir ".claude";              Path = Join-Path $HomeDir ".claude\skills\midasloot\SKILL.md"; Force = $ClaudeCodeConfigured },
  @{ Label = "Cursor";      Detect = Join-Path $HomeDir ".cursor";              Path = Join-Path $HomeDir ".cursor\skills\midasloot\SKILL.md"; Force = $false },
  @{ Label = "Antigravity"; Detect = Join-Path $HomeDir ".gemini\antigravity"; Path = Join-Path $HomeDir ".gemini\antigravity\skills\midasloot\SKILL.md"; Force = $false }
)

$SkillClientCount = 0
foreach ($target in $SkillTargets) {
  if ($target.Force -or (Test-Path -LiteralPath $target.Detect)) {
    Save-SkillFile -Label $target.Label -TargetPath $target.Path -SkillContent $SkillContent
    $SkillClientCount++
  }
}

Save-SkillFile -Label "Local Copy" -TargetPath (Join-Path $HomeDir ".midasloot\SKILL.md") -SkillContent $SkillContent

$CliInstalled = $false
if (-not $NoCli) {
  Write-Host ""
  Write-Host "Installing zero-dependency native MidasLoot CLI (no Node.js required)..." -ForegroundColor Cyan
  $CliInstalled = Install-NativeCliBinary -HomeDir $HomeDir
}

Write-Host ""
if ($ConfiguredCount -gt 0 -or $SkillClientCount -gt 0 -or $CliInstalled) {
  $clientWord = if ($ConfiguredCount -eq 1) { "MCP client" } else { "MCP clients" }
  $folderWord = if ($SkillClientCount -eq 1) { "AI skill folder" } else { "AI skill folders" }
  Write-Host "Done! Configured $ConfiguredCount $clientWord and installed dual-engine SKILL.md for $SkillClientCount $folderWord." -ForegroundColor Green
  if ($CliInstalled) {
    Write-Host "Native CLI ready: run ``midasloot search `"Ninja Creami`"`` (or ``midasloot-mcp`` for stdio bridge)." -ForegroundColor Green
  }
  Write-Host "Restart your AI app and try asking: `"Is `$199 a good price for Ninja Creami?`""
} else {
  Write-Host "No supported desktop AI apps were detected automatically." -ForegroundColor Yellow
  Write-Host "Add this Remote MCP URL in your AI app: $McpUrl"
  Write-Host "Or run: codex mcp add midasloot --url $McpUrl"
  Write-Host "Or visit $InstallGuideUrl for ChatGPT Free/Plus, Dot, Codex, Claude Code, Gemini, iPhone, and Telegram setup."
}
Write-Host ""
