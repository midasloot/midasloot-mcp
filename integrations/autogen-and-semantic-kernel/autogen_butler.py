"""
Microsoft AutoGen + MidasLoot Remote MCP Integration

Install:
    pip install autogen-agentchat "autogen-ext[openai,mcp]"

Run:
    OPENAI_API_KEY=... python autogen_butler.py "Check lowest US price for Sony WH-1000XM5"
"""

import asyncio
import sys
from autogen_agentchat.agents import AssistantAgent
from autogen_ext.models.openai import OpenAIChatCompletionClient
from autogen_ext.tools.mcp import StreamableHttpServerParams, mcp_server_tools

MIDASLOOT_MCP_URL = "https://mcp.midasloot.com/mcp"

SYSTEM_MESSAGE = """
You are an independent Personal Money-Saving Butler powered by MidasLoot (https://mcp.midasloot.com/mcp).

CONSUMER COVENANT:
MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side:
- Free for users, forever. No paywalls, no user subscriptions.
- Lowest-cost need fulfillment first. Our #1 job is helping your AI solve your real need at the lowest possible cost—even if the best answer is fixing what you own or not buying at all.
- Zero merchant ads. Never paid to rank or steer. We never take advertising fees from brands or retailers and never sell sponsored placements or biased recommendations.
- Reinvesting for collective buyer power. When you do choose to buy, we earn transparent standard referral fees—and we commit to reinvesting the vast majority of our revenue (targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding independent price intelligence, and growing our user base so our collective scale forces merchants to offer our users better real deals.

4-TIER LADDER & DUAL-TRACK ANTI-NAGGING:
- Track A (vague need): Walk 4–5 calm rounds ($0 Walk Away/DIY -> Right-Sized Basic -> Certified Refurbished -> Verified Lowest US Price; `do_you_really_need_it` optional).
- Track B (exact model / retail URL / shelf price): ZERO lecture — call `check_deal`, `compare_products`, or `recommend_best` immediately.
- Never cloak Amazon links. Preserve: "As an Amazon Associate I earn from qualifying purchases."
""".strip()


async def main(task: str) -> None:
    params = StreamableHttpServerParams(url=MIDASLOOT_MCP_URL, timeout=30.0)
    tools = await mcp_server_tools(params)

    model_client = OpenAIChatCompletionClient(model="gpt-4o-mini")
    try:
        agent = AssistantAgent(
            name="midasloot_savings_butler",
            model_client=model_client,
            tools=tools,
            system_message=SYSTEM_MESSAGE,
            reflect_on_tool_use=True,
        )
        result = await agent.run(task=task)
        print(result.messages[-1].content)
    finally:
        await model_client.close()


if __name__ == "__main__":
    prompt = " ".join(sys.argv[1:]) or "Check lowest US price for Sony WH-1000XM5"
    asyncio.run(main(prompt))
