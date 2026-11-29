import { NextResponse } from "next/server";
import { parseWatch } from "@/lib/validate";
import { searchFares } from "@/lib/prices";
import { placeName } from "@/lib/places";

// Price preview before an alert is created: lowest now, usual price, suggested alert prices.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = parseWatch(body, false);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const w = parsed.value;
  try {
    const r = await searchFares(w);
    const c = r.cheapest;
    const destination = c?.destination ?? (w.destination === "ANY" ? null : w.destination);
    const city = destination ? await placeName(destination) : null;
    const base = r.typical ?? c?.price ?? null;
    const round = (n: number) => (n >= 200 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5);
    const good = base ? round(Math.min(base * 0.9, c ? Math.max(c.price, base * 0.8) : base * 0.9)) : null;
    const great = base ? round(base * 0.75) : null;
    let verdict: "low" | "typical" | "high" | null = null;
    if (c && r.low && r.high) verdict = c.price <= r.low ? "low" : c.price >= r.high ? "high" : "typical";
    return NextResponse.json({
      lowest: c ? { price: c.price, departAt: c.departAt, returnAt: c.returnAt, airline: c.airline, transfers: c.transfers, destination: c.destination, bookingUrl: c.bookingUrl } : null,
      city,
      typical: r.typical, low: r.low, high: r.high, samples: r.samples, verdict,
      presets: good && great ? { good: Math.max(great + 5, good), great } : null,
    });
  } catch (e) {
    console.error("insight failed", e);
    return NextResponse.json({ error: "Could not load prices right now. Try again in a moment." }, { status: 502 });
  }
}
