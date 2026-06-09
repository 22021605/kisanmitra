import { getListings, addListing } from "@/lib/store";
import type { ListingKind } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const listings = await getListings();
  return Response.json({ listings });
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const str = (v: unknown) => (typeof v === "string" ? v.trim() : undefined);
  const kind = str(body.kind) as ListingKind | undefined;
  const party = str(body.party) as "farmer" | "business" | undefined;
  const name = str(body.name);
  const item = str(body.item);
  const location = str(body.location);

  if (!kind || !["sell", "buy"].includes(kind)) {
    return Response.json({ error: "kind must be 'sell' or 'buy'" }, { status: 400 });
  }
  if (!party || !["farmer", "business"].includes(party)) {
    return Response.json({ error: "party must be 'farmer' or 'business'" }, { status: 400 });
  }
  if (!name || !item || !location) {
    return Response.json({ error: "name, item and location are required" }, { status: 400 });
  }

  const shareContact = body.share_contact === true;
  const listing = await addListing({
    kind,
    party,
    name,
    item,
    location,
    quantity: str(body.quantity),
    price: str(body.price),
    notes: str(body.notes),
    contact: shareContact ? str(body.contact) : undefined,
  });

  return Response.json({ listing });
}
