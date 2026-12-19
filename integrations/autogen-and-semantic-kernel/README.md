# Microsoft AutoGen & Semantic Kernel Integration

Connects Microsoft AutoGen (`autogen-ext[mcp]`) and Microsoft Semantic Kernel (`MCPStreamableHttpPlugin`) to MidasLoot's Remote MCP server (`https://mcp.midasloot.com/mcp`) with zero MidasLoot API keys.

## AutoGen Quickstart

```bash
pip install autogen-agentchat "autogen-ext[openai,mcp]"
OPENAI_API_KEY="your-openai-key" python autogen_butler.py "Check lowest US price for Sony WH-1000XM5"
```

## Semantic Kernel Quickstart

```bash
pip install semantic-kernel
OPENAI_API_KEY="your-openai-key" python semantic_kernel_butler.py "Compare Dyson V15 Detect vs Shark Stratos"
```

## Files
- [`autogen_butler.py`](./autogen_butler.py) — AutoGen `StreamableHttpServerParams` + `AssistantAgent`
- [`semantic_kernel_butler.py`](./semantic_kernel_butler.py) — Semantic Kernel `MCPStreamableHttpPlugin` + `ChatCompletionAgent`
- [`mcp-config.json`](./mcp-config.json) — Declarative server config

*As an Amazon Associate I earn from qualifying purchases. MidasLoot is free to use and may earn affiliate commissions at no extra cost to you.*
