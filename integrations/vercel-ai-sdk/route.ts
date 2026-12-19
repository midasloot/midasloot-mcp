/**
 * Next.js App Router Route Handler (app/api/chat/route.ts)
 * Streams responses with live MidasLoot MCP tools via Vercel AI SDK.
 */
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { createMidasLootMcpClient, MIDASLOOT_SYSTEM_PROMPT } from "./mcp-client";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();
  const mcpClient = await createMidasLootMcpClient();
  const tools = await mcpClient.tools();

  const result = streamText({
    model: openai("gpt-4o-mini"),
    system: MIDASLOOT_SYSTEM_PROMPT,
    messages,
    tools,
    maxSteps: 5,
    onFinish: async () => {
      await mcpClient.close();
    },
  });

  return result.toDataStreamResponse();
}
