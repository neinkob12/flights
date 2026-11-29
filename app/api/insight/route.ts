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
    // Short windows have too few days for a reliable "usual" price: compare with ±14 days around them.
    if (r.typical == null && w.destination !== "ANY") {
      const shift = (d: string | null, n: number) => d ? new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10) : d;
      const today = new Date().toISOString().slice(0, 10);
      const from = shift(w.depart_from, -14)!;
      const wide = await searchFares({
        ...w,
        depart_from: from < today ? today : from, depart_to: shift(w.depart_to, 14)!,
        return_from: shift(w.return_from, -14), return_to: shift(w.return_to, 14),
      }).catch(() => null);
      if (wide?.typical) { r.typical = wide.typical; r.low = wide.low; r.high = wide.high; }
    }
    const c = r.cheapest;
    const destination = c?.destination ?? (w.destination === "ANY" ? null : w.destination);
    const city = destination ? await placeName(destination) : null;
    // Suggestions always sit below today's lowest price (and below the usual price).
    const round = (n: number) => Math.max(1, n >= 200 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5);
    const now = c?.price ?? null;
    const cap = (f: number, g: number) => Math.min(...[now ? now * f : Infinity, r.typical ? r.typical * g : Infinity]);
    let good = now || r.typical ? round(cap(0.95, 0.85)) : null;
    let great = now || r.typical ? round(cap(0.85, 0.7)) : null;
    if (good && now && good >= now) good = round(now * 0.9);
    if (good && great && great >= good) great = round(good * 0.88);
    let verdict: "low" | "typical" | "high" | null = null;
    if (c && r.low && r.high) verdict = c.price <= r.low ? "low" : c.price >= r.high ? "high" : "typical";
    return NextResponse.json({
      lowest: c ? { price: c.price, departAt: c.departAt, returnAt: c.returnAt, airline: c.airline, transfers: c.transfers, destination: c.destination, bookingUrl: c.bookingUrl } : null,
      city,
      typical: r.typical, low: r.low, high: r.high, samples: r.samples, verdict,
      presets: good && great ? { good, great } : null,
    });
  } catch (e) {
    console.error("insight failed", e);
    return NextResponse.json({ error: "Could not load prices right now. Try again in a moment." }, { status: 502 });
  }
}
