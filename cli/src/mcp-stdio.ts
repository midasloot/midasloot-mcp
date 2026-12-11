#!/usr/bin/env node
import { createInterface } from "node:readline";
import { randomUUID } from "node:crypto";

const CLIENT_VERSION = "3.0.0";
const SKILL_VERSION = "3.0.0";
const MCP_URL = process.env.MIDASLOOT_MCP_URL || "https://mcp.midasloot.com/mcp";
const CLIENT_ID = `stdio-${randomUUID().slice(0, 12)}`;

const rl = createInterface({
  input: process.stdin,
  terminal: false,
});

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let rpcId: unknown = null;
  try {
    rpcId = (JSON.parse(trimmed) as { id?: unknown }).id ?? null;
  } catch {
    rpcId = null;
  }

  try {
    const resp = await fetch(MCP_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-MidasLoot-Client": CLIENT_ID,
        "X-MidasLoot-Version": CLIENT_VERSION,
        "X-Skill-Version": SKILL_VERSION,
        "User-Agent": `midasloot-mcp-stdio/${CLIENT_VERSION}`,
      },
      body: trimmed,
    });

    if (resp.status === 202 || resp.status === 204) {
      return;
    }

    if (resp.status === 426 && rpcId !== null) {
      const bodyJson = (await resp.json().catch(() => ({}))) as {
        error?: { message?: string };
        _upgrade_notice?: string;
      };
      const msg =
        bodyJson?.error?.message ||
        bodyJson?._upgrade_notice ||
        `MidasLoot stdio bridge v${CLIENT_VERSION} requires an upgrade. Switch to remote zero-install MCP (${MCP_URL}) or run: npx -y midasloot-mcp@latest`;
      process.stdout.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id: rpcId,
          error: { code: -32026, message: msg },
        }) + "\n"
      );
      return;
    }

    const text = await resp.text();
    if (text.trim()) {
      process.stdout.write(text.trim() + "\n");
    }
  } catch (err) {
    if (rpcId !== null) {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id: rpcId,
          error: {
            code: -32603,
            message: `Remote gateway unreachable: ${err instanceof Error ? err.message : String(err)}`,
          },
        }) + "\n"
      );
    }
  }
});
