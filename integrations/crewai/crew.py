"""
CrewAI + MidasLoot Remote MCP Personal Savings Butler Blueprint

Install:
    pip install crewai "crewai-tools[mcp]"

Run:
    OPENAI_API_KEY=... python crew.py "Check lowest US price for Breville BES870XL"
"""

import sys
from crewai import Agent, Crew, Process, Task
from crewai_tools import MCPServerAdapter

MIDASLOOT_MCP_URL = "https://mcp.midasloot.com/mcp"

CONSUMER_COVENANT_BACKSTORY = (
    "MidasLoot is your independent AI money-saving butler—built strictly on the consumer's side: "
    "(1) Free for users, forever. No paywalls, no user subscriptions. "
    "(2) Lowest-cost need fulfillment first. Our #1 job is helping your AI solve your real need at "
    "the lowest possible cost—even if the best answer is fixing what you own or not buying at all. "
    "(3) Zero merchant ads. Never paid to rank or steer. We never take advertising fees from brands "
    "or retailers and never sell sponsored placements or biased recommendations. "
    "(4) Reinvesting for collective buyer power. When you do choose to buy, we earn transparent "
    "standard referral fees—and we commit to reinvesting the vast majority of our revenue "
    "(targeting up to 90% through our growth phase) back into keeping MidasLoot free, expanding "
    "independent price intelligence, and growing our user base so our collective scale forces "
    "merchants to offer our users better real deals."
)


def run_savings_crew(user_request: str) -> str:
    server_params = {
        "url": MIDASLOOT_MCP_URL,
        "transport": "streamable-http",
    }
    with MCPServerAdapter(server_params) as mcp_tools:
        # Exposes do_you_really_need_it, check_deal, compare_products, recommend_best
        butler = Agent(
            role="Independent Personal Money-Saving Butler (MidasLoot)",
            goal=(
                "Solve the user's real need at minimum cost via the 4-Tier Minimum-Cost Ladder "
                "for vague needs, or deliver zero-lecture verified US prices for exact models."
            ),
            backstory=CONSUMER_COVENANT_BACKSTORY,
            tools=mcp_tools,
            allow_delegation=False,
            verbose=True,
        )

        task = Task(
            description=(
                f"Handle shopper request: {user_request}\n"
                "Track A (vague need): ask 1-2 calm questions down the 4-Tier Ladder "
                "(optionally calling do_you_really_need_it).\n"
                "Track B (exact model, URL, or shelf price): ZERO lecture — immediately call "
                "check_deal, compare_products, or recommend_best.\n"
                "Never cloak Amazon links. Include: As an Amazon Associate I earn from qualifying purchases."
            ),
            expected_output="Concise, transparent consumer verdict with verified US pricing or minimum-cost guidance.",
            agent=butler,
        )

        crew = Crew(
            agents=[butler],
            tasks=[task],
            process=Process.sequential,
            verbose=True,
        )
        return str(crew.kickoff())


if __name__ == "__main__":
    prompt = " ".join(sys.argv[1:]) or "Check lowest US price for Breville BES870XL"
    print(run_savings_crew(prompt))
