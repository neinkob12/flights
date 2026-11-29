// Price source: Travelpayouts / Aviasales Data API (free, worldwide).
// Prices come from recent real searches (cached, usually < 48h old), so they
// are a strong signal but must be confirmed on the booking page.
import { env } from "./env";
import type { Watch } from "./db";

export type Fare = {
  price: number;
  currency: string;
  origin: string;
  destination: string;
  departAt: string;
  returnAt: string | null;
  airline: string;
  transfers: number;
  bookingUrl: string;
};

type TpItem = {
  origin: string;
  destination: string;
  price: number;
  airline: string;
  departure_at: string;
  return_at?: string;
  transfers: number;
  return_transfers?: number;
  link: string;
};

// Aviasales caches prices per market. Without an explicit market it is guessed
// from the origin and can fall back to the Russian market, so set it.
const MARKET_BY_CURRENCY: Record<string, string> = {
  eur: "de", usd: "us", gbp: "uk", chf: "ch", cad: "ca", aud: "au", pln: "pl", sek: "se", nok: "no",
  dkk: "dk", inr: "in", brl: "br", mxn: "mx", try: "tr", jpy: "jp",
};
export const marketFor = (currency: string) => MARKET_BY_CURRENCY[currency] ?? "us";

function monthsBetween(from: string, to: string): string[] {
  const out: string[] = [];
  const d = new Date(from.slice(0, 7) + "-01T00:00:00Z");
  const end = new Date(to.slice(0, 7) + "-01T00:00:00Z");
  while (d <= end && out.length < 12) {
    out.push(d.toISOString().slice(0, 7));
    d.setUTCMonth(d.getUTCMonth() + 1);
  }
  return out;
}

const nightsBetween = (a: string, b: string) =>
  Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86_400_000);

export function bookingLink(path: string): string {
  const marker = process.env.TRAVELPAYOUTS_MARKER;
  const url = new URL(path, "https://www.aviasales.com");
  if (marker) url.searchParams.set("marker", marker);
  return url.toString();
}

export type FareSearch = {
  cheapest: Fare | null;
  typical: number | null; // median of cheapest fare per departure day
  low: number | null;     // 25th percentile
  high: number | null;    // 75th percentile
  samples: number;
};

export type SearchInput = Pick<Watch,
  "origin" | "destination" | "depart_from" | "depart_to" | "trip_type" |
  "nights_min" | "nights_max" | "direct_only" | "currency"> &
  Partial<Pick<Watch, "return_from" | "return_to" | "direct_return">>;

/** Cheapest fare matching the watch, or null if nothing found. */
export async function cheapestFare(w: SearchInput): Promise<Fare | null> {
  return (await searchFares(w)).cheapest;
}

async function tpQuery(params: Record<string, string>): Promise<TpItem[]> {
  const q = new URLSearchParams({ ...params, token: env("TRAVELPAYOUTS_TOKEN") });
  const res = await fetch(`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${q}`, {
    headers: { "Accept-Encoding": "gzip" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Travelpayouts ${res.status}: ${await res.text()}`);
  const body = (await res.json()) as { success: boolean; data: TpItem[]; error?: string };
  if (!body.success) throw new Error(`Travelpayouts error: ${body.error}`);
  return body.data;
}

const pct = (sorted: number[], p: number) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];

/**
 * Cheapest matching fare plus the price spread: per departure day we take the
 * cheapest fare, then median and quartiles over those days. That is what this
 * trip usually costs. "ANY" as destination searches all destinations.
 */
export async function searchFares(w: SearchInput): Promise<FareSearch> {
  const oneWay = w.trip_type === "one_way";
  const anywhere = w.destination === "ANY";
  const fares: Fare[] = [];

  for (const month of monthsBetween(w.depart_from, w.depart_to)) {
    const items = await tpQuery({
      origin: w.origin,
      ...(anywhere ? {} : { destination: w.destination }),
      departure_at: month,
      currency: w.currency,
      market: marketFor(w.currency),
      sorting: "price",
      direct: "false", // filtered per leg below
      one_way: String(oneWay),
      limit: "1000",
      page: "1",
    });

    for (const it of items) {
      const day = it.departure_at.slice(0, 10);
      if (day < w.depart_from || day > w.depart_to) continue;
      if (w.direct_only && it.transfers > 0) continue;
      if (!oneWay) {
        if (!it.return_at) continue;
        const back = it.return_at.slice(0, 10);
        if (w.return_from && w.return_to) {
          if (back < w.return_from || back > w.return_to) continue;
        } else {
          const n = nightsBetween(it.departure_at, it.return_at);
          if (w.nights_min && n < w.nights_min) continue;
          if (w.nights_max && n > w.nights_max) continue;
        }
        if (w.direct_return && (it.return_transfers ?? 0) > 0) continue;
      }
      fares.push({
        price: it.price,
        currency: w.currency,
        origin: it.origin,
        destination: it.destination,
        departAt: it.departure_at,
        returnAt: it.return_at ?? null,
        airline: it.airline,
        transfers: it.transfers + (it.return_transfers ?? 0),
        bookingUrl: bookingLink(it.link),
      });
    }
  }
  fares.sort((a, b) => a.price - b.price);
  const perDay = new Map<string, number>();
  for (const f of fares) {
    const d = f.departAt.slice(0, 10);
    if (!perDay.has(d)) perDay.set(d, f.price); // sorted ascending, so first is the day's minimum
  }
  const mins = [...perDay.values()].sort((a, b) => a - b);
  // Only trust a 'usual price' when we have enough distinct departure days (and a fixed destination).
  const enough = !anywhere && mins.length >= 7;
  return {
    cheapest: fares[0] ?? null,
    typical: enough ? pct(mins, 0.5) : null,
    low: enough ? pct(mins, 0.25) : null,
    high: enough ? pct(mins, 0.75) : null,
    samples: mins.length,
  };
}

/** Cheapest one-way price per day in a month, for the calendar. */
export async function calendarPrices(origin: string, destination: string | null, month: string, currency: string): Promise<Record<string, number>> {
  const items = await tpQuery({
    origin,
    ...(destination && destination !== "ANY" ? { destination } : {}),
    departure_at: month,
    currency,
    market: marketFor(currency),
    sorting: "price",
    direct: "false",
    one_way: "true",
    limit: "1000",
    page: "1",
  });
  const out: Record<string, number> = {};
  for (const it of items) {
    const d = it.departure_at.slice(0, 10);
    if (out[d] == null || it.price < out[d]) out[d] = it.price;
  }
  return out;
}
