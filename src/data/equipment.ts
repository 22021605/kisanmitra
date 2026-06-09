// SAMPLE farm-equipment catalogue — stand-in for a tools/specs + price source.
// Prices are indicative ranges in INR and are labelled as approximate.
//
// TO WIRE REAL DATA: replace `findEquipment` in src/lib/tools.ts with a query against your
// equipment/specs catalogue, keeping the same return shape.

export interface Equipment {
  id: string;
  name: string;
  category: string; // tractor, pump, irrigation, sprayer, harvester, tiller
  /** Short spec summary. */
  specs: string;
  /** Indicative price range, INR. */
  priceFrom: number;
  priceTo: number;
  /** Land size this suits best. */
  suitsLand: string;
  /** Buy vs rent guidance. */
  buyOrRent: string;
  notes: string;
}

export const EQUIPMENT: Equipment[] = [
  {
    id: "tractor-small",
    name: "Mini / sub-compact tractor (20–30 HP)",
    category: "tractor",
    specs: "20–30 HP, 2WD, suited to small plots, orchards and inter-row work. ~3–4 litres diesel/hour.",
    priceFrom: 300000,
    priceTo: 550000,
    suitsLand: "1–5 acres",
    buyOrRent: "For under ~5 acres, renting or a Custom Hiring Centre is usually cheaper than owning.",
    notes: "Lower running cost; limited for heavy tillage or large trailers.",
  },
  {
    id: "tractor-mid",
    name: "Utility tractor (40–50 HP)",
    category: "tractor",
    specs: "40–50 HP, the most common all-round size in India. Handles cultivator, rotavator, trailer, seed drill.",
    priceFrom: 600000,
    priceTo: 900000,
    suitsLand: "5–20 acres",
    buyOrRent: "Worth owning from ~7–10 acres, or if you can also rent it out / do custom work.",
    notes: "Best balance of power, attachments and resale value for most farmers.",
  },
  {
    id: "tractor-large",
    name: "Heavy tractor (60+ HP)",
    category: "tractor",
    specs: "60+ HP, 4WD options, for large farms, deep tillage, heavy haulage and big implements.",
    priceFrom: 950000,
    priceTo: 1600000,
    suitsLand: "20+ acres",
    buyOrRent: "Justified on large holdings or commercial custom-hiring operations.",
    notes: "High purchase and maintenance cost; oversized for small farms.",
  },
  {
    id: "pump-submersible",
    name: "Submersible borewell pump (5 HP)",
    category: "pump",
    specs: "5 HP submersible, for borewells; lifts water from deep tables. Needs 3-phase supply or a genset.",
    priceFrom: 22000,
    priceTo: 45000,
    suitsLand: "3–10 acres",
    buyOrRent: "Typically owned; match HP to borewell depth and discharge.",
    notes: "Check water table depth before sizing — an oversized pump wastes power.",
  },
  {
    id: "pump-mono",
    name: "Monoblock surface pump (3 HP)",
    category: "pump",
    specs: "3 HP centrifugal surface pump for open wells, canals and shallow water.",
    priceFrom: 9000,
    priceTo: 18000,
    suitsLand: "1–5 acres",
    buyOrRent: "Owned; cheap and easy to repair locally.",
    notes: "Only for shallow lift; not for deep borewells.",
  },
  {
    id: "drip-system",
    name: "Drip irrigation system (per acre)",
    category: "irrigation",
    specs: "Inline drip laterals, filters and main line. Saves 30–50% water; suits row and orchard crops.",
    priceFrom: 28000,
    priceTo: 60000,
    suitsLand: "any (priced per acre)",
    buyOrRent: "Buy; often 45–55% subsidised under PMKSY micro-irrigation.",
    notes: "Big water and labour savings; ask about the subsidy before buying.",
  },
  {
    id: "sprayer-knapsack",
    name: "Battery knapsack sprayer (16 L)",
    category: "sprayer",
    specs: "16-litre battery-operated knapsack sprayer for pesticides/foliar feed.",
    priceFrom: 2200,
    priceTo: 4500,
    suitsLand: "1–5 acres",
    buyOrRent: "Owned; low cost, essential basic tool.",
    notes: "Always use mask and gloves when spraying chemicals.",
  },
  {
    id: "rotavator",
    name: "Rotavator (5–6 ft)",
    category: "tiller",
    specs: "Tractor-mounted rotavator for fast seedbed preparation; needs ~40+ HP.",
    priceFrom: 55000,
    priceTo: 120000,
    suitsLand: "5+ acres",
    buyOrRent: "Rent if used a few days a season; buy if tilling frequently.",
    notes: "Match working width to tractor HP.",
  },
  {
    id: "harvester-combine",
    name: "Combine harvester (self-propelled)",
    category: "harvester",
    specs: "Self-propelled combine for wheat/paddy. Very high cost — usually hired per acre.",
    priceFrom: 1800000,
    priceTo: 3500000,
    suitsLand: "large / custom-hire",
    buyOrRent: "Almost always hired per acre unless running a custom-harvesting business.",
    notes: "Owning only pays off with large area or commercial hiring.",
  },
];
