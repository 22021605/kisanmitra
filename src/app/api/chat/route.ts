import type Anthropic from "@anthropic-ai/sdk";
import { getAnthropic, MODEL, EFFORT } from "@/lib/anthropic";
import { FROZEN_SYSTEM_PROMPT, contextSystemBlock } from "@/lib/systemPrompt";
import { TOOLS, executeTool, toolLabel } from "@/lib/tools";
import type { ChatMessage, ChatStreamEvent } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"] as const;
type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

function toApiMessages(messages: ChatMessage[]): Anthropic.MessageParam[] {
  return messages
    .filter((m) => m.content?.trim() || m.image)
    .map((m) => {
      if (m.role === "user" && m.image) {
        const mediaType = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(m.image.mediaType)
          ? (m.image.mediaType as AllowedImageType)
          : "image/png";
        const content: Anthropic.ContentBlockParam[] = [
          { type: "image", source: { type: "base64", media_type: mediaType, data: m.image.data } },
        ];
        if (m.content?.trim()) content.push({ type: "text", text: m.content });
        return { role: "user", content };
      }
      return { role: m.role, content: m.content };
    });
}

export async function POST(req: Request) {
  let body: { messages?: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0) {
    return new Response("No messages", { status: 400 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: ChatStreamEvent) => {
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {
          /* controller may already be closed */
        }
      };

      try {
        const client = getAnthropic();
        const system: Anthropic.TextBlockParam[] = [
          { type: "text", text: FROZEN_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
          { type: "text", text: contextSystemBlock() },
        ];

        const apiMessages = toApiMessages(messages);

        // Manual agentic loop: stream text each turn; execute tools; continue until end_turn.
        const MAX_TURNS = 6;
        for (let turn = 0; turn < MAX_TURNS; turn++) {
          const llm = client.messages.stream({
            model: MODEL,
            max_tokens: 8192,
            thinking: { type: "adaptive" },
            output_config: { effort: EFFORT },
            system,
            tools: TOOLS,
            messages: apiMessages,
          });

          llm.on("text", (delta: string) => send({ type: "text", text: delta }));

          const final = await llm.finalMessage();

          if (final.stop_reason !== "tool_use") break;

          const toolUses = final.content.filter(
            (b): b is Anthropic.ToolUseBlock => b.type === "tool_use",
          );

          // Record the assistant's turn (including its tool_use blocks).
          apiMessages.push({ role: "assistant", content: final.content });

          const toolResults: Anthropic.ContentBlockParam[] = [];
          for (const tu of toolUses) {
            send({ type: "tool", name: tu.name, label: toolLabel(tu.name) });
            let result: string;
            try {
              result = await executeTool(tu.name, (tu.input ?? {}) as Record<string, unknown>);
            } catch (err) {
              result = `Tool error: ${err instanceof Error ? err.message : "unknown error"}`;
            }
            toolResults.push({ type: "tool_result", tool_use_id: tu.id, content: result });
          }

          apiMessages.push({ role: "user", content: toolResults });
        }

        send({ type: "done" });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Something went wrong talking to the assistant.";
        send({ type: "error", message });
        send({ type: "done" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
