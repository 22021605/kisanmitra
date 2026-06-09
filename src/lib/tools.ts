import type Anthropic from "@anthropic-ai/sdk";
import { MANDI_PRICES, MANDI_DATA_AS_OF } from "@/data/mandiPrices";
import { SCHEMES } from "@/data/schemes";
import { EQUIPMENT } from "@/data/equipment";
import { addListing, searchListings, addFeedback } from "@/lib/store";
import type { ListingKind } from "@/lib/types";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// ---- Tool definitions (sent to Claude) ----

export const TOOLS: Anthropic.Tool[] = [
  {
    name: "get_mandi_price",
    description:
      "Look up the current indicative mandi/market price and short-term trend for a crop. Returns representative sample data (not a live government feed) — present results as indicative estimates, not guarantees. Use whenever a price fact is needed; never invent a price.",
    input_schema: {
      type: "object",
      properties: {
        crop: { type: "string", description: "Crop name, e.g. wheat, onion, cotton, basmati paddy" },
        market: { type: "string", description: "Optional mandi/district, e.g. Agra, Indore, Lasalgaon" },
        state: { type: "string", description: "Optional state to narrow results" },
      },
      required: ["crop"],
    },
  },
  {
    name: "lookup_schemes",
    description:
      "Find government schemes (central + state) a farmer may qualify for. Only call after the farmer opts in. Returns sample/summarised scheme info — tell the farmer to confirm exact eligibility at the official office/link.",
    input_schema: {
      type: "object",
      properties: {
        state: { type: "string", description: "Farmer's state, e.g. Madhya Pradesh" },
        crop: { type: "string", description: "Optional crop, to surface crop-specific schemes" },
        category: {
          type: "string",
          description: "Optional focus: income-support, credit, insurance, irrigation, equipment, soil",
        },
        land_size_acres: { type: "number", description: "Optional land size in acres" },
      },
      required: ["state"],
    },
  },
  {
    name: "lookup_equipment",
    description:
      "Look up farm equipment (tractors, pumps, irrigation, sprayers, tillers, harvesters) with indicative specs, price ranges and buy-vs-rent guidance. Prices are approximate.",
    input_schema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          description: "Optional category: tractor, pump, irrigation, sprayer, tiller, harvester",
        },
        query: { type: "string", description: "Optional free-text, e.g. 'drip', 'borewell pump', '45 hp'" },
        land_size_acres: { type: "number", description: "Optional land size in acres, to match suitability" },
        budget_inr: { type: "number", description: "Optional budget in INR" },
      },
      required: [],
    },
  },
  {
    name: "search_marketplace",
    description:
      "Search the marketplace for relevant counter-parties. If the farmer wants to SELL produce, this returns BUYERS; if they want to BUY inputs/services, it returns SELLERS/SUPPLIERS. Never reveal contact details unless the listing explicitly included a shareable contact.",
    input_schema: {
      type: "object",
      properties: {
        looking_to: {
          type: "string",
          enum: ["sell", "buy"],
          description: "What the farmer wants to do: 'sell' their produce, or 'buy' inputs/services",
        },
        item: { type: "string", description: "Crop / produce / product, e.g. wheat, onion, drip kit" },
        location: { type: "string", description: "Optional location to prefer nearby matches" },
      },
      required: ["looking_to"],
    },
  },
  {
    name: "register_marketplace_listing",
    description:
      "Register the user on the marketplace as offering produce/goods (kind 'sell') or wanting to source something (kind 'buy'). Only include a contact if the user explicitly consents to share it.",
    input_schema: {
      type: "object",
      properties: {
        kind: { type: "string", enum: ["sell", "buy"], description: "'sell' = offering; 'buy' = sourcing" },
        party: { type: "string", enum: ["farmer", "business"], description: "Who is listing" },
        name: { type: "string", description: "Name of the farmer or business" },
        item: { type: "string", description: "Crop / produce / product / service" },
        quantity: { type: "string", description: "Optional quantity, e.g. '50 quintal'" },
        location: { type: "string", description: "Location (district, state)" },
        price: { type: "string", description: "Optional asking/offer price" },
        notes: { type: "string", description: "Optional extra details" },
        contact: { type: "string", description: "Optional contact — ONLY if the user consents to share it" },
        share_contact: {
          type: "boolean",
          description: "True only if the user explicitly agreed to publish their contact",
        },
      },
      required: ["kind", "party", "name", "item", "location"],
    },
  },
  {
    name: "submit_feedback",
    description: "Log the farmer's feedback at the end of a session (rating 1-5 and an optional comment).",
    input_schema: {
      type: "object",
      properties: {
        rating: { type: "number", description: "Rating from 1 (poor) to 5 (excellent)" },
        comment: { type: "string", description: "Optional free-text comment" },
      },
      required: ["rating"],
    },
  },
];

/** Short, friendly label shown in the UI while a tool runs. */
export function toolLabel(name: string): string {
  switch (name) {
    case "get_mandi_price":
      return "Checking mandi prices…";
    case "lookup_schemes":
      return "Looking up government schemes…";
    case "lookup_equipment":
      return "Looking up equipment…";
    case "search_marketplace":
      return "Searching the marketplace…";
    case "register_marketplace_listing":
      return "Registering your listing…";
    case "submit_feedback":
      return "Saving your feedback…";
    default:
      return "Working…";
  }
}

// ---- Tool execution (server-side) ----

type ToolInput = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : undefined);
const num = (v: unknown) => (typeof v === "number" ? v : undefined);

export async function executeTool(name: string, input: ToolInput): Promise<string> {
  switch (name) {
    case "get_mandi_price":
      return getMandiPrice(input);
    case "lookup_schemes":
      return lookupSchemes(input);
    case "lookup_equipment":
      return lookupEquipment(input);
    case "search_marketplace":
      return searchMarketplace(input);
    case "register_marketplace_listing":
      return registerListing(input);
    case "submit_feedback":
      return submitFeedback(input);
    default:
      return `No such tool: ${name}`;
  }
}

function getMandiPrice(input: ToolInput): string {
  const crop = (str(input.crop) || "").toLowerCase().trim();
  const market = str(input.market)?.toLowerCase().trim();
  const state = str(input.state)?.toLowerCase().trim();

  let rows = MANDI_PRICES.filter((p) => p.crop.toLowerCase().includes(crop) || crop.includes(p.crop.toLowerCase()));
  if (market) rows = rows.filter((p) => p.market.toLowerCase().includes(market));
  if (state) rows = rows.filter((p) => p.state.toLowerCase().includes(state));

  if (rows.length === 0) {
    // Try crop-only (drop market/state) so the model can offer a nearby market.
    const cropOnly = MANDI_PRICES.filter(
      (p) => p.crop.toLowerCase().includes(crop) || crop.includes(p.crop.toLowerCase()),
    );
    if (cropOnly.length === 0) {
      return `NO_DATA: No sample price found for "${input.crop}". Do not invent a price — ask the farmer for the exact crop/variety or suggest checking eNAM/Agmarknet.`;
    }
    return (
      `No sample price for that exact market. Nearby sample markets for ${input.crop} (as of ${MANDI_DATA_AS_OF}, indicative — not a live guarantee):\n` +
      cropOnly
        .map(
          (p) =>
            `- ${p.market}, ${p.state} (${p.variety}): ${inr(p.minPrice)}–${inr(p.maxPrice)} per ${p.unit}, typical ${inr(
              p.modalPrice,
            )}, trend ${p.trend}.`,
        )
        .join("\n")
    );
  }

  return (
    `Indicative sample mandi prices (as of ${MANDI_DATA_AS_OF}; representative data, not a live feed — present as an estimate and tell the farmer to confirm today's rate at their mandi or on eNAM):\n` +
    rows
      .map(
        (p) =>
          `- ${p.crop} (${p.variety}) at ${p.market}, ${p.state}: ${inr(p.minPrice)}–${inr(p.maxPrice)} per ${p.unit}, typical ${inr(
            p.modalPrice,
          )}. Short-term trend: ${p.trend}.`,
      )
      .join("\n")
  );
}

function lookupSchemes(input: ToolInput): string {
  const state = (str(input.state) || "").toLowerCase().trim();
  const crop = str(input.crop)?.toLowerCase().trim();
  const category = str(input.category)?.toLowerCase().trim();

  let matches = SCHEMES.filter(
    (s) => s.states === "all" || (Array.isArray(s.states) && s.states.some((st) => st.toLowerCase() === state)),
  );

  // Rank: prefer schemes whose tags match the requested category or crop.
  const score = (tags: string[]) => {
    let s = 0;
    if (category && tags.some((t) => t.includes(category) || category.includes(t))) s += 2;
    if (crop && tags.some((t) => crop.includes(t) || t.includes(crop))) s += 1;
    return s;
  };
  matches = matches.sort((a, b) => score(b.tags) - score(a.tags)).slice(0, 5);

  if (matches.length === 0) {
    return `NO_DATA: No sample schemes matched. Suggest checking the state agriculture department; do not invent scheme rules.`;
  }

  return (
    `Schemes that may apply (sample/summarised — the farmer must confirm exact eligibility at the official source):\n` +
    matches
      .map(
        (s) =>
          `- ${s.name} [${s.level}]\n  Benefit: ${s.benefit}\n  Who qualifies: ${s.eligibility}\n  Apply at: ${s.applyAt}`,
      )
      .join("\n")
  );
}

function lookupEquipment(input: ToolInput): string {
  const category = str(input.category)?.toLowerCase().trim();
  const query = str(input.query)?.toLowerCase().trim();
  const land = num(input.land_size_acres);
  const budget = num(input.budget_inr);

  let rows = EQUIPMENT;
  if (category) rows = rows.filter((e) => e.category.toLowerCase().includes(category));
  if (query)
    rows = rows.filter(
      (e) =>
        e.name.toLowerCase().includes(query) ||
        e.specs.toLowerCase().includes(query) ||
        e.category.toLowerCase().includes(query),
    );
  if (budget) rows = rows.filter((e) => e.priceFrom <= budget * 1.2); // a little headroom

  if (rows.length === 0) {
    return `NO_DATA: No sample equipment matched. Ask the farmer to clarify the type, use, land size or budget.`;
  }

  const landNote = land ? ` (farmer has ~${land} acre${land === 1 ? "" : "s"})` : "";
  return (
    `Equipment options (indicative specs & prices, INR)${landNote}:\n` +
    rows
      .map(
        (e) =>
          `- ${e.name} [${e.category}]: ${e.specs} Approx ${inr(e.priceFrom)}–${inr(e.priceTo)}. Suits ${e.suitsLand}. ${e.buyOrRent} Note: ${e.notes}`,
      )
      .join("\n")
  );
}

async function searchMarketplace(input: ToolInput): Promise<string> {
  const lookingTo = str(input.looking_to);
  const item = str(input.item);
  const location = str(input.location);
  // Farmer selling -> wants buyers (kind 'buy'); farmer buying -> wants sellers (kind 'sell').
  const kind: ListingKind | undefined = lookingTo === "sell" ? "buy" : lookingTo === "buy" ? "sell" : undefined;

  const results = await searchListings({ kind, item, location });
  if (results.length === 0) {
    return `No marketplace matches yet for that. You can offer to register the farmer's listing so businesses can find them.`;
  }

  const heading = kind === "buy" ? "Buyers / businesses looking to source" : "Sellers / suppliers";
  return (
    `${heading} (verified marketplace listings — share contact only if the listing has consented):\n` +
    results
      .slice(0, 6)
      .map(
        (l) =>
          `- ${l.name} (${l.party}) wants to ${l.kind === "buy" ? "buy" : "sell"} ${l.item}` +
          `${l.quantity ? `, ${l.quantity}` : ""} — ${l.location}` +
          `${l.price ? `, ${l.price}` : ""}.${l.notes ? ` ${l.notes}` : ""}` +
          `${l.contact ? ` Contact (consented): ${l.contact}` : ""}`,
      )
      .join("\n")
  );
}

async function registerListing(input: ToolInput): Promise<string> {
  const kind = str(input.kind) as ListingKind | undefined;
  const party = str(input.party) as "farmer" | "business" | undefined;
  const name = str(input.name);
  const item = str(input.item);
  const location = str(input.location);
  if (!kind || !party || !name || !item || !location) {
    return `Missing required fields. Need kind, party, name, item and location to register a listing.`;
  }
  const shareContact = input.share_contact === true;
  const listing = await addListing({
    kind,
    party,
    name,
    item,
    location,
    quantity: str(input.quantity),
    price: str(input.price),
    notes: str(input.notes),
    contact: shareContact ? str(input.contact) : undefined,
  });
  return (
    `Listing registered: ${listing.name} wants to ${listing.kind === "buy" ? "buy" : "sell"} ${listing.item} at ${listing.location}.` +
    `${shareContact ? "" : " (Contact kept private — not shared without consent.)"}` +
    ` Relevant counter-parties will be able to find it.`
  );
}

async function submitFeedback(input: ToolInput): Promise<string> {
  const rating = num(input.rating);
  if (rating === undefined) return `Need a rating from 1 to 5 to save feedback.`;
  await addFeedback(rating, str(input.comment));
  return `Feedback saved (${Math.max(1, Math.min(5, Math.round(rating)))}/5). Thank the farmer briefly and wrap up.`;
}
