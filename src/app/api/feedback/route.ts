import { addFeedback, getFeedback } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const all = await getFeedback();
  const count = all.length;
  const avg = count ? all.reduce((s, f) => s + f.rating, 0) / count : 0;
  return Response.json({ count, average: Number(avg.toFixed(2)) });
}

export async function POST(req: Request) {
  let body: { rating?: unknown; comment?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  const rating = typeof body.rating === "number" ? body.rating : Number(body.rating);
  if (!rating || Number.isNaN(rating)) {
    return Response.json({ error: "rating (1-5) is required" }, { status: 400 });
  }
  const comment = typeof body.comment === "string" ? body.comment : undefined;
  const entry = await addFeedback(rating, comment);
  return Response.json({ entry });
}
