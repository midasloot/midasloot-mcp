"""
LangChain / LangGraph (Python) + MidasLoot Remote MCP

Install:
    pip install langchain-mcp-adapters langgraph langchain-openai

Run:
    OPENAI_API_KEY=... python agent.py "Dyson V15 Detect vs Shark Stratos"
"""

import asyncio
import sys
from langchain_mcp_adapters.client import MultiServerMCPClient
from langchain_openai import ChatOpenAI
from langgraph.prebuilt import create_react_agent

MIDASLOOT_MCP_URL = "https://mcp.midasloot.com/mcp"

SYSTEM_PROMPT = """
You are an independent Personal Money-Saving Butler powered by MidasLoot (https://mcp.midasloot.com/mcp).

CONSUMER COVENANT:
MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:
- Free for users, forever. No paywalls, no user subscriptions.
- Lowest-cost need fulfillment first. Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- Zero merchant ads. Never paid to rank or steer. We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- Reinvesting for collective buyer power. When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

RULES:
- Track A (vague need / hesitation): Walk the 4-Tier Minimum-Cost Ladder ($0 Walk Away/DIY -> Minimal Fix/Right-Sized Basic -> Certified Refurbished/Open-Box -> Verified Lowest US Price) calmly in chat (optionally using `do_you_really_need_it`).
- Track B (exact model, product URL, or price-tag photo): ZERO lecture — call `check_deal`, `compare_products`, or `recommend_best` immediately.
- Keep Amazon links direct without cloaking. Preserve disclosure: "As an Amazon Associate I earn from qualifying purchases."
""".strip()


async def main(prompt: str) -> None:
    client = MultiServerMCPClient(
        {
            "midasloot": {
                "transport": "streamable_http",
                "url": MIDASLOOT_MCP_URL,
            }
        }
    )
    tools = await client.get_tools()
    model = ChatOpenAI(model="gpt-4o-mini", temperature=0)
    graph = create_react_agent(model, tools, prompt=SYSTEM_PROMPT)

    response = await graph.ainvoke({"messages": [("user", prompt)]})
    print(response["messages"][-1].content)


if __name__ == "__main__":
    user_query = " ".join(sys.argv[1:]) or "Compare Dyson V15 Detect vs Shark Stratos"
    asyncio.run(main(user_query))
