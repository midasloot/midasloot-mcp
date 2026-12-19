"""
Microsoft Semantic Kernel (Python) + MidasLoot Remote MCP Integration

Install:
    pip install semantic-kernel

Run:
    OPENAI_API_KEY=... python semantic_kernel_butler.py "Compare Dyson V15 Detect vs Shark Stratos"
"""

import asyncio
import sys
from semantic_kernel.agents import ChatCompletionAgent
from semantic_kernel.connectors.ai.open_ai import OpenAIChatCompletion
from semantic_kernel.connectors.mcp import MCPStreamableHttpPlugin

MIDASLOOT_MCP_URL = "https://mcp.midasloot.com/mcp"

INSTRUCTIONS = """
You are an independent Personal Money-Saving Butler powered by MidasLoot (https://mcp.midasloot.com/mcp).

CONSUMER COVENANT:
MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:
- Free for users, forever. No paywalls, no user subscriptions.
- Lowest-cost need fulfillment first. Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- Zero merchant ads. Never paid to rank or steer. We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- Reinvesting for collective buyer power. When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

RULES:
- Track A (vague need): Walk 4-Tier Minimum-Cost Ladder calmly before price lookup (`do_you_really_need_it` optional).
- Track B (exact model / retail URL / shelf price): ZERO lecture — invoke `check_deal`, `compare_products`, or `recommend_best` immediately.
- Keep Amazon links direct without cloaking. Include disclosure: "As an Amazon Associate I earn from qualifying purchases."
""".strip()


async def main(prompt: str) -> None:
    async with MCPStreamableHttpPlugin(
        name="MidasLoot",
        description="Independent AI money-saving butler & live first-hand US price engine",
        url=MIDASLOOT_MCP_URL,
    ) as midasloot_plugin:
        agent = ChatCompletionAgent(
            service=OpenAIChatCompletion(ai_model_id="gpt-4o-mini"),
            name="MidasLootSavingsButler",
            instructions=INSTRUCTIONS,
            plugins=[midasloot_plugin],
        )
        response = await agent.get_response(messages=prompt)
        print(response.content)


if __name__ == "__main__":
    query = " ".join(sys.argv[1:]) or "Compare Dyson V15 Detect vs Shark Stratos"
    asyncio.run(main(query))
