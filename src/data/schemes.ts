// SAMPLE government scheme data — stand-in for a central + state scheme database.
// Eligibility/benefit text is summarised and may be out of date; the assistant is
// instructed to tell farmers to confirm at the official office/link before relying on it.
//
// TO WIRE REAL DATA: replace `findSchemes` in src/lib/tools.ts with a query against your
// scheme database, keeping the same return shape.

export interface Scheme {
  id: string;
  name: string;
  level: "central" | "state";
  /** States it applies to; "all" for central schemes. */
  states: string[] | "all";
  benefit: string;
  eligibility: string;
  /** Tags used for rough matching against a farmer's profile. */
  tags: string[]; // e.g. "income-support", "credit", "insurance", "irrigation", "small-farmer"
  applyAt: string;
}

export const SCHEMES: Scheme[] = [
  {
    id: "pm-kisan",
    name: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    level: "central",
    states: "all",
    benefit: "₹6,000 per year income support, paid in three ₹2,000 instalments directly to the bank account.",
    eligibility: "Landholding farmer families (subject to exclusion criteria such as income-tax payers and government employees).",
    tags: ["income-support", "small-farmer", "all-crops"],
    applyAt: "pmkisan.gov.in or the nearest Common Service Centre (CSC).",
  },
  {
    id: "pmfby",
    name: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    level: "central",
    states: "all",
    benefit: "Crop insurance against natural calamities, pests and disease. Low farmer premium (2% kharif, 1.5% rabi, 5% commercial/horticulture).",
    eligibility: "All farmers growing notified crops in notified areas, including sharecroppers and tenant farmers.",
    tags: ["insurance", "all-crops", "risk"],
    applyAt: "pmfby.gov.in, your bank, or a CSC — usually before the cut-off date each season.",
  },
  {
    id: "kcc",
    name: "Kisan Credit Card (KCC)",
    level: "central",
    states: "all",
    benefit: "Short-term crop loans at subsidised interest (effective ~4% per year with prompt repayment). Also covers allied activities.",
    eligibility: "Farmers — owner-cultivators, tenants, sharecroppers and self-help groups.",
    tags: ["credit", "loan", "all-crops"],
    applyAt: "Any bank branch or cooperative society with land and identity documents.",
  },
  {
    id: "soil-health-card",
    name: "Soil Health Card Scheme",
    level: "central",
    states: "all",
    benefit: "Free soil testing and a card recommending the right nutrients/fertiliser doses for your field.",
    eligibility: "All farmers.",
    tags: ["soil", "input", "all-crops"],
    applyAt: "Local agriculture department / Krishi Vigyan Kendra (KVK).",
  },
  {
    id: "pmksy-micro",
    name: "PMKSY – Per Drop More Crop (Micro-irrigation)",
    level: "central",
    states: "all",
    benefit: "Subsidy on drip and sprinkler irrigation systems (commonly 55% for small/marginal farmers, 45% for others).",
    eligibility: "Farmers installing micro-irrigation; subsidy share varies by state and category.",
    tags: ["irrigation", "drip", "water", "subsidy"],
    applyAt: "State horticulture/agriculture department or pmksy.gov.in.",
  },
  {
    id: "smam",
    name: "Sub-Mission on Agricultural Mechanization (SMAM)",
    level: "central",
    states: "all",
    benefit: "Subsidy on farm machinery (tractors, power tillers, harvesters, sprayers) and access to Custom Hiring Centres for renting equipment.",
    eligibility: "Individual farmers (priority to SC/ST, small/marginal, women) and farmer groups.",
    tags: ["equipment", "machinery", "tractor", "subsidy"],
    applyAt: "agrimachinery.nic.in or the district agriculture office.",
  },
  {
    id: "mp-mukhyamantri-kisan",
    name: "MP Mukhya Mantri Kisan Kalyan Yojana",
    level: "state",
    states: ["Madhya Pradesh"],
    benefit: "Additional state income support of ₹6,000/year on top of PM-KISAN.",
    eligibility: "PM-KISAN beneficiary farmers in Madhya Pradesh.",
    tags: ["income-support", "small-farmer"],
    applyAt: "saara.mp.gov.in or the local patwari/tehsil office.",
  },
  {
    id: "up-cane",
    name: "UP Sugarcane (Ganna) Farmer Support",
    level: "state",
    states: ["Uttar Pradesh"],
    benefit: "Online cane supply/parchi management, timely payment tracking and advisory for cane growers.",
    eligibility: "Registered sugarcane farmers in Uttar Pradesh.",
    tags: ["sugarcane", "income-support"],
    applyAt: "caneup.in or the local cane society.",
  },
  {
    id: "rythu-bharosa",
    name: "Telangana Rythu Bharosa (Investment Support)",
    level: "state",
    states: ["Telangana"],
    benefit: "Per-acre investment support for crop inputs each season (amount as notified by the state).",
    eligibility: "Landholding farmers in Telangana as per land records.",
    tags: ["income-support", "input"],
    applyAt: "Local agriculture extension office / Rythu Vedika.",
  },
];
