# 🌾 KisanMitra — AI Farming Assistant

A warm, practical AI assistant for Indian farmers, built on **Claude** (`claude-opus-4-8`).
KisanMitra understands a farmer's situation first, then gives clear, profitable, low-risk
advice — and never invents prices, scheme rules, or specs.

Built as a full-stack **Next.js** app with a multilingual chat assistant plus every feature
from the KisanMitra spec wired in.

## Features

- **Conversational assistant** — multilingual (Hindi, English, Punjabi, Marathi, Telugu, Tamil,
  Bengali, Gujarati, Kannada, Hinglish + code-switching), streaming responses, follows the
  three-phase flow (profile → problem → solution) and a silent **Readiness Gate** before any advice.
- **Crop disease detection** — upload a photo of a sick crop; Claude's vision reads it, states a
  confidence level, and gives safe (organic-first) treatment with a KVK referral.
- **Price prediction** — `get_mandi_price` tool returns indicative mandi prices + short-term trend.
- **Government schemes** — `lookup_schemes` matches central + state schemes to the farmer's profile.
- **Tool & equipment knowledge base** — `lookup_equipment` for specs, price ranges, buy-vs-rent.
- **Marketplace** — two-sided farmer ⇄ business listings (`/marketplace` page + in-chat tools),
  contact shared only with consent.
- **Feedback** — `submit_feedback` logs a 1–5 rating at the end of a session.
- **Voice** — speak your question (Web Speech API, 9 languages) and have replies read aloud (TTS).

## Architecture

| Piece | Where |
|---|---|
| System prompt (the assistant's brain) | [`src/lib/systemPrompt.ts`](src/lib/systemPrompt.ts) |
| Claude client + model config | [`src/lib/anthropic.ts`](src/lib/anthropic.ts) |
| Tools (definitions + server-side execution) | [`src/lib/tools.ts`](src/lib/tools.ts) |
| Streaming chat API (tool-use loop + vision) | [`src/app/api/chat/route.ts`](src/app/api/chat/route.ts) |
| Chat UI (voice, photo, streaming) | [`src/app/page.tsx`](src/app/page.tsx) |
| Marketplace UI + API | [`src/app/marketplace/page.tsx`](src/app/marketplace/page.tsx), [`src/app/api/marketplace/route.ts`](src/app/api/marketplace/route.ts) |
| Sample data sources | [`src/data/`](src/data) |
| Runtime store (listings + feedback) | [`src/lib/store.ts`](src/lib/store.ts) → `.data/*.json` |

**Claude usage** follows current best practices: `claude-opus-4-8`, **adaptive thinking**,
**streaming**, **prompt caching** on the frozen system prompt, and a **manual tool-use loop**
so tools (prices, schemes, equipment, marketplace, feedback) execute server-side.

### Sample data vs. real data (important)

The price / scheme / equipment tools return clearly-labelled **representative sample data**, not a
live government feed — so the demo runs with zero external setup. The assistant is instructed to
present these as **indicative estimates** and tell farmers to confirm with their mandi / KVK /
official source. To go live, replace the lookup functions in
[`src/lib/tools.ts`](src/lib/tools.ts) with real APIs (Agmarknet / eNAM, scheme DB, equipment
catalogue) — keep the same return shapes and nothing else changes.

## Getting started

```bash
# 1. Install dependencies (already done if you scaffolded here)
npm install

# 2. Add your Claude API key
#    Copy the example and fill in ANTHROPIC_API_KEY
cp .env.local.example .env.local      # PowerShell: Copy-Item .env.local.example .env.local

# 3. Run the dev server
npm run dev
# open http://localhost:3000
```

Get an API key at <https://console.anthropic.com/>.

### Configuration (optional)

| Env var | Default | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | — | **Required.** Your Claude API key. |
| `KISANMITRA_MODEL` | `claude-opus-4-8` | Swap the model (e.g. `claude-sonnet-4-6` for lower cost/latency). |
| `KISANMITRA_EFFORT` | `medium` | Thinking effort: `low` \| `medium` \| `high` \| `max`. |

## Production build

```bash
npm run build
npm start
```

## Notes & limitations

- Voice input/output uses the **browser** Web Speech API — best support in Chrome/Edge.
- The runtime store is a JSON file (`.data/`), fine for a demo / single node. Swap
  [`src/lib/store.ts`](src/lib/store.ts) for a real database for production.
- This is decision-support, not a substitute for a local agronomist — the assistant says so for
  anything high-stakes (large spending, chemical use, crop switch).
