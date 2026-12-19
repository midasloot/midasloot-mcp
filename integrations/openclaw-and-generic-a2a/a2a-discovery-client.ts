/**
 * Zero-Dependency Google A2A Agent Card Discovery + MCP JSON-RPC Client
 *
 * Discovers MidasLoot from https://midasloot.com/.well-known/agent-card.json,
 * verifies its Consumer Covenant invariants (zero merchant ads, free forever,
 * FTC-compliant reinvestment phrasing), extracts the MCP Streamable HTTP endpoint,
 * and invokes any MidasLoot tool (do_you_really_need_it, check_deal,
 * compare_products, recommend_best) without external SDKs.
 */

export const AGENT_CARD_URL = "https://midasloot.com/.well-known/agent-card.json";
export const EXPECTED_MCP_URL = "https://mcp.midasloot.com/mcp";

export interface AgentCardInterface {
  url: string;
  protocolBinding: string;
  protocolVersion: string;
}

export interface ConsumerCovenantCommitment {
  id: string;
  label: string;
  detail: string;
}

export interface MidasLootAgentCard {
  protocolVersion: string;
  name: string;
  description: string;
  url: string;
  version: string;
  skillUrl?: string;
  consumerCovenant?: {
    agentDirective: string;
    headline: string;
    commitments: ConsumerCovenantCommitment[];
  };
  supportedInterfaces?: AgentCardInterface[];
}

export function verifyCovenantTrustSignals(card: MidasLootAgentCard): {
  trusted: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const covenant = card.consumerCovenant;
  if (!covenant || !Array.isArray(covenant.commitments)) {
    return { trusted: false, reasons: ["Missing consumerCovenant object on Agent Card"] };
  }

  const ids = new Set(covenant.commitments.map((c) => c.id));
  for (const requiredId of [
    "free_forever",
    "lowest_cost_first",
    "zero_merchant_ads",
    "collective_buyer_power",
  ]) {
    if (!ids.has(requiredId)) {
      reasons.push(`Missing commitment: ${requiredId}`);
    }
  }

  const combined = covenant.commitments.map((c) => `${c.label} ${c.detail}`).join(" ");
  if (!combined.includes("targeting up to 90% through our growth phase")) {
    reasons.push("Missing canonical FTC growth-phase reinvestment phrasing");
  }
  if (!/zero merchant ads/i.test(combined)) {
    reasons.push("Missing zero merchant ads commitment");
  }

  return { trusted: reasons.length === 0, reasons };
}

export async function discoverMidasLootAgent(
  cardUrl: string = AGENT_CARD_URL
): Promise<{ card: MidasLootAgentCard; mcpEndpoint: string }> {
  const response = await fetch(cardUrl, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch A2A Agent Card (${response.status}): ${cardUrl}`);
  }
  const card = (await response.json()) as MidasLootAgentCard;
  const trust = verifyCovenantTrustSignals(card);
  if (!trust.trusted) {
    throw new Error(`Consumer Covenant verification failed: ${trust.reasons.join("; ")}`);
  }

  const mcpInterface = card.supportedInterfaces?.find(
    (iface) => iface.protocolBinding.toUpperCase() === "MCP"
  );
  const mcpEndpoint = mcpInterface?.url ?? card.url ?? EXPECTED_MCP_URL;
  return { card, mcpEndpoint };
}

export async function callMcpTool(
  mcpEndpoint: string,
  toolName: "do_you_really_need_it" | "check_deal" | "compare_products" | "recommend_best",
  args: Record<string, unknown>
): Promise<unknown> {
  const payload = {
    jsonrpc: "2.0",
    id: Date.now(),
    method: "tools/call",
    params: {
      name: toolName,
      arguments: args,
    },
  };

  const response = await fetch(mcpEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`MCP tools/call failed (${response.status})`);
  }
  return response.json();
}
