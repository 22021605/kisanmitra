import Anthropic from "@anthropic-ai/sdk";

/**
 * A single shared Anthropic client. The API key is read from ANTHROPIC_API_KEY.
 * We construct lazily so the app can boot (and show a friendly error) even when
 * the key is missing, instead of crashing at import time.
 */
let client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Copy .env.local.example to .env.local and add your key.",
    );
  }
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

/** The model that powers KisanMitra. Defaults to the most capable Claude model. */
export const MODEL = process.env.KISANMITRA_MODEL || "claude-opus-4-8";

/** Thinking effort. Default `medium` keeps chat responsive; raise for harder analysis. */
export const EFFORT = (process.env.KISANMITRA_EFFORT || "medium") as
  | "low"
  | "medium"
  | "high"
  | "max";
