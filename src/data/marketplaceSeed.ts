// Seed marketplace listings, used the first time the runtime store is created.
// New listings added through the app are saved to the runtime store (.data/), not here.

import type { MarketplaceListing } from "@/lib/types";

export const MARKETPLACE_SEED: MarketplaceListing[] = [
  {
    id: "seed-1",
    kind: "buy",
    party: "business",
    name: "Annapurna Agro Foods Pvt. Ltd.",
    item: "wheat (Sharbati)",
    quantity: "500 quintal",
    location: "Indore, Madhya Pradesh",
    price: "₹3,000–3,100 / quintal",
    notes: "Sourcing clean, dry Sharbati wheat for flour milling. Pickup from farm gate possible.",
    createdAt: "2026-05-20T09:00:00.000Z",
  },
  {
    id: "seed-2",
    kind: "buy",
    party: "business",
    name: "FreshLeaf Cold Storage",
    item: "potato (Jyoti)",
    quantity: "up to 2000 quintal",
    location: "Agra, Uttar Pradesh",
    price: "market rate + storage option",
    notes: "Cold storage + buyback. Can store your crop and connect you to buyers later.",
    createdAt: "2026-05-22T09:00:00.000Z",
  },
  {
    id: "seed-3",
    kind: "sell",
    party: "business",
    name: "GreenGrow Inputs",
    item: "certified soybean seed + bio-fertiliser",
    location: "Indore, Madhya Pradesh",
    price: "as per pack",
    notes: "Supplier of certified seed, drip kits and bio-inputs. Delivery across MP.",
    createdAt: "2026-05-24T09:00:00.000Z",
  },
  {
    id: "seed-4",
    kind: "buy",
    party: "business",
    name: "Sahyadri Onion Exporters",
    item: "onion (Red, export grade)",
    quantity: "1000+ quintal",
    location: "Lasalgaon, Maharashtra",
    price: "graded, premium for size",
    notes: "Buying export-grade red onion. Grading support available.",
    createdAt: "2026-05-26T09:00:00.000Z",
  },
];
