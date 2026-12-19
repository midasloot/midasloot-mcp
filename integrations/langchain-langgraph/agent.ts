/**
 * LangChain.js / LangGraph.js (TypeScript) + MidasLoot Remote MCP
 *
 * Install:
 *   npm install @langchain/mcp-adapters @langchain/langgraph @langchain/openai
 *
 * Run:
 *   OPENAI_API_KEY=... npx tsx agent.ts "Best air fryer under $150"
 */
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { ChatOpenAI } from "@langchain/openai";

export const MIDASLOOT_MCP_URL = "https://mcp.midasloot.com/mcp";

export const SYSTEM_PROMPT = `
You are an independent Personal Money-Saving Butler powered by MidasLoot (${MIDASLOOT_MCP_URL}).

CONSUMER COVENANT:
MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:
- Free for users, forever. No paywalls, no user subscriptions.
- Lowest-cost need fulfillment first. Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- Zero merchant ads. Never paid to rank or steer. We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- Reinvesting for collective buyer power. When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

4-TIER LADDER & DUAL-TRACK ANTI-NAGGING:
- Vague need -> walk 4–5 calm rounds (do_you_really_need_it optional) before live price checks.
- Exact model / URL / shelf price -> ZERO lecture, call check_deal / compare_products / recommend_best directly.
- Never cloak Amazon URLs. Include disclosure: "As an Amazon Associate I earn from qualifying purchases."
`.trim();

export async function runLangGraphButler(userPrompt: string): Promise<string> {
  const client = new MultiServerMCPClient({
    mcpServers: {
      midasloot: {
        transport: "http",
        url: MIDASLOOT_MCP_URL,
      },
    },
  });

  try {
    const tools = await client.getTools();
    const llm = new ChatOpenAI({ model: "gpt-4o-mini", temperature: 0 });
    const agent = createReactAgent({
      llm,
      tools,
      prompt: SYSTEM_PROMPT,
    });

    const result = await agent.invoke({
      messages: [{ role: "user", content: userPrompt }],
    });
    const lastMessage = result.messages[result.messages.length - 1];
    return typeof lastMessage?.content === "string"
      ? lastMessage.content
      : JSON.stringify(lastMessage?.content ?? "");
  } finally {
    await client.close();
  }
}
