// SAMPLE mandi price data — stand-in for a live source (Agmarknet / eNAM / commodity API).
// Prices are illustrative (₹ per quintal unless noted) and are labelled as sample
// everywhere they surface, so the assistant never presents them as a live guarantee.
//
// TO WIRE REAL DATA: replace `findMandiPrices` in src/lib/tools.ts with a call to your
// price API. Keep the same return shape and everything downstream keeps working.

export interface MandiPrice {
  crop: string;
  variety: string;
  market: string; // mandi / district
  state: string;
  unit: string; // e.g. "quintal"
  minPrice: number;
  maxPrice: number;
  modalPrice: number; // most-common trade price
  /** Rough recent direction, for the short-term trend note. */
  trend: "rising" | "falling" | "steady";
  asOf: string; // ISO date the sample reflects
}

export const MANDI_PRICES: MandiPrice[] = [
  { crop: "wheat", variety: "Lokwan", market: "Agra", state: "Uttar Pradesh", unit: "quintal", minPrice: 2350, maxPrice: 2620, modalPrice: 2480, trend: "rising", asOf: "2026-06-01" },
  { crop: "wheat", variety: "Sharbati", market: "Indore", state: "Madhya Pradesh", unit: "quintal", minPrice: 2700, maxPrice: 3450, modalPrice: 3050, trend: "steady", asOf: "2026-06-01" },
  { crop: "paddy", variety: "Common", market: "Karnal", state: "Haryana", unit: "quintal", minPrice: 2180, maxPrice: 2390, modalPrice: 2300, trend: "steady", asOf: "2026-06-01" },
  { crop: "basmati paddy", variety: "1121", market: "Karnal", state: "Haryana", unit: "quintal", minPrice: 3600, maxPrice: 4550, modalPrice: 4100, trend: "rising", asOf: "2026-06-01" },
  { crop: "cotton", variety: "Medium Staple", market: "Rajkot", state: "Gujarat", unit: "quintal", minPrice: 6800, maxPrice: 7650, modalPrice: 7200, trend: "falling", asOf: "2026-06-01" },
  { crop: "soybean", variety: "Yellow", market: "Indore", state: "Madhya Pradesh", unit: "quintal", minPrice: 4200, maxPrice: 4750, modalPrice: 4480, trend: "rising", asOf: "2026-06-01" },
  { crop: "onion", variety: "Red", market: "Lasalgaon", state: "Maharashtra", unit: "quintal", minPrice: 1100, maxPrice: 1850, modalPrice: 1500, trend: "falling", asOf: "2026-06-01" },
  { crop: "tomato", variety: "Hybrid", market: "Kolar", state: "Karnataka", unit: "quintal", minPrice: 900, maxPrice: 2200, modalPrice: 1450, trend: "rising", asOf: "2026-06-01" },
  { crop: "potato", variety: "Jyoti", market: "Agra", state: "Uttar Pradesh", unit: "quintal", minPrice: 750, maxPrice: 1250, modalPrice: 980, trend: "steady", asOf: "2026-06-01" },
  { crop: "maize", variety: "Yellow", market: "Nizamabad", state: "Telangana", unit: "quintal", minPrice: 1950, maxPrice: 2250, modalPrice: 2100, trend: "steady", asOf: "2026-06-01" },
  { crop: "sugarcane", variety: "Co-0238", market: "Muzaffarnagar", state: "Uttar Pradesh", unit: "quintal", minPrice: 340, maxPrice: 385, modalPrice: 370, trend: "steady", asOf: "2026-06-01" },
  { crop: "groundnut", variety: "Bold", market: "Junagadh", state: "Gujarat", unit: "quintal", minPrice: 5800, maxPrice: 6700, modalPrice: 6300, trend: "rising", asOf: "2026-06-01" },
  { crop: "mustard", variety: "Black", market: "Alwar", state: "Rajasthan", unit: "quintal", minPrice: 5200, maxPrice: 5950, modalPrice: 5600, trend: "falling", asOf: "2026-06-01" },
  { crop: "turmeric", variety: "Finger", market: "Nizamabad", state: "Telangana", unit: "quintal", minPrice: 12500, maxPrice: 16200, modalPrice: 14300, trend: "rising", asOf: "2026-06-01" },
  { crop: "chilli", variety: "Teja (dry)", market: "Guntur", state: "Andhra Pradesh", unit: "quintal", minPrice: 18500, maxPrice: 24500, modalPrice: 21000, trend: "steady", asOf: "2026-06-01" },
];

/** The date the sample dataset reflects — surfaced so estimates are honest. */
export const MANDI_DATA_AS_OF = "2026-06-01";
