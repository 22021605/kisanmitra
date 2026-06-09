// A tiny JSON file store for marketplace listings and feedback.
// Good enough for a demo / single-node deployment. For production, swap these
// functions for your real database table (this is the {{feedback_store}} / marketplace DB).

import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { FeedbackEntry, MarketplaceListing } from "@/lib/types";
import { MARKETPLACE_SEED } from "@/data/marketplaceSeed";

const DATA_DIR = path.join(process.cwd(), ".data");
const MARKET_FILE = path.join(DATA_DIR, "marketplace.json");
const FEEDBACK_FILE = path.join(DATA_DIR, "feedback.json");

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown) {
  await ensureDir();
  await fs.writeFile(file, JSON.stringify(value, null, 2), "utf-8");
}

// ---- Marketplace ----

export async function getListings(): Promise<MarketplaceListing[]> {
  const existing = await readJson<MarketplaceListing[] | null>(MARKET_FILE, null);
  if (existing === null) {
    // First run — seed the store.
    await writeJson(MARKET_FILE, MARKETPLACE_SEED);
    return MARKETPLACE_SEED;
  }
  return existing;
}

export async function addListing(
  input: Omit<MarketplaceListing, "id" | "createdAt">,
): Promise<MarketplaceListing> {
  const listings = await getListings();
  const listing: MarketplaceListing = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  listings.unshift(listing);
  await writeJson(MARKET_FILE, listings);
  return listing;
}

export interface ListingQuery {
  /** Filter to listings of the opposite intent the user wants to match with. */
  kind?: "sell" | "buy";
  item?: string;
  location?: string;
}

export async function searchListings(q: ListingQuery): Promise<MarketplaceListing[]> {
  const listings = await getListings();
  const item = q.item?.toLowerCase().trim();
  const location = q.location?.toLowerCase().trim();
  return listings.filter((l) => {
    if (q.kind && l.kind !== q.kind) return false;
    if (item && !`${l.item}`.toLowerCase().includes(item)) return false;
    if (location && !`${l.location}`.toLowerCase().includes(location)) return false;
    return true;
  });
}

// ---- Feedback ----

export async function getFeedback(): Promise<FeedbackEntry[]> {
  return readJson<FeedbackEntry[]>(FEEDBACK_FILE, []);
}

export async function addFeedback(
  rating: number,
  comment?: string,
): Promise<FeedbackEntry> {
  const all = await getFeedback();
  const entry: FeedbackEntry = {
    id: randomUUID(),
    rating: Math.max(1, Math.min(5, Math.round(rating))),
    comment: comment?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  all.unshift(entry);
  await writeJson(FEEDBACK_FILE, all);
  return entry;
}
