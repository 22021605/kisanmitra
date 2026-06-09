// Shared types across the KisanMitra app.

export type Role = "user" | "assistant";

/** An image attached to a chat message (e.g. a crop-disease photo). */
export interface ChatImage {
  /** e.g. "image/jpeg", "image/png", "image/webp" */
  mediaType: string;
  /** base64-encoded image bytes (no data: prefix) */
  data: string;
}

/** A single turn in the conversation, as stored on the client. */
export interface ChatMessage {
  role: Role;
  content: string;
  image?: ChatImage;
}

/**
 * Streaming events the /api/chat route emits as newline-delimited JSON.
 * The client reads these incrementally to render a live response.
 */
export type ChatStreamEvent =
  | { type: "text"; text: string }
  | { type: "tool"; name: string; label: string }
  | { type: "error"; message: string }
  | { type: "done" };

// ---- Marketplace ----

export type ListingKind = "sell" | "buy";

export interface MarketplaceListing {
  id: string;
  /** "sell" = farmer/business offering produce or goods; "buy" = looking to source. */
  kind: ListingKind;
  /** "farmer" or "business" */
  party: "farmer" | "business";
  name: string;
  /** crop / produce / product / service */
  item: string;
  quantity?: string;
  location: string;
  price?: string;
  notes?: string;
  /** Only shown if the lister explicitly consented to share contact. */
  contact?: string;
  createdAt: string;
}

export interface FeedbackEntry {
  id: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: string;
}
