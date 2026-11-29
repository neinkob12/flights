// "For your trip" links: eSIM, transfers, activities, car rental, hotels, and a
// second flight option. Converted to Travelpayouts partner links when the
// program is connected in the dashboard; otherwise the plain link is used.
import { placeInfo } from "./places";

export type Stay = { id: string; name: string; detail: string; url: string; partner: boolean };

const addDays = (iso: string, n: number) => new Date(Date.parse(iso.slice(0, 10)) + n * 864e5).toISOString().slice(0, 10);
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function stayDates(departAt: string, returnAt: string | null, nights: number | null) {
  const checkin = departAt.slice(0, 10);
  const checkout = returnAt ? returnAt.slice(0, 10) : addDays(checkin, nights ?? 3);
  return { checkin, checkout };
}

type Ctx = { origin: string; destination: string; city: string; country: string; checkin: string; checkout: string; oneWay: boolean };

function rawLinks(c: Ctx): Omit<Stay, "partner">[] {
  const q = (base: string, params: Record<string, string>) => `${base}?${new URLSearchParams(params)}`;
  const kiwi = `https://www.kiwi.com/en/search/results/${c.origin}/${c.destination}/${c.checkin}/${c.oneWay ? "no-return" : c.checkout}`;
  return [
    { id: "esim", name: "Mobile data", detail: `eSIM for ${c.country}`, url: `https://www.airalo.com/${slug(c.country)}-esim` },
    { id: "transfer", name: "Airport transfer", detail: "Fixed price, booked ahead", url: "https://kiwitaxi.com/en" },
    { id: "tickets", name: "Things to do", detail: `Tickets in ${c.city}`, url: q("https://www.tiqets.com/en/search", { q: c.city }) },
    { id: "car", name: "Car rental", detail: "Compare rental companies", url: "https://www.qeeq.com/" },
    { id: "hotels", name: "Hotels", detail: `In ${c.city}`, url: q("https://www.booking.com/searchresults.html", { ss: c.city, checkin: c.checkin, checkout: c.checkout, group_adults: "2", no_rooms: "1" }) },
    { id: "kiwi", name: "Compare on Kiwi.com", detail: "Includes budget airline combinations", url: kiwi },
  ];
}

async function toPartnerLinks(urls: string[]): Promise<(string | null)[]> {
  const token = process.env.TRAVELPAYOUTS_TOKEN, marker = process.env.TRAVELPAYOUTS_MARKER;
  if (!token || !marker) return urls.map(() => null);
  try {
    const r = await fetch("https://api.travelpayouts.com/links/v1/create", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Access-Token": token },
      body: JSON.stringify({
        ...(process.env.TRAVELPAYOUTS_TRS ? { trs: Number(process.env.TRAVELPAYOUTS_TRS) } : {}),
        marker: Number(marker) || marker, shorten: false,
        links: urls.map((url) => ({ url, sub_id: "below" })),
      }),
      cache: "no-store",
    });
    if (!r.ok) { console.error("links api", r.status, await r.text()); return urls.map(() => null); }
    const j = (await r.json()) as { result?: { links?: { url: string; code: string; partner_url?: string }[] } };
    const links = j.result?.links ?? [];
    const failed = links.filter((l) => l.code !== "success");
    if (failed.length) console.error("links api partial", JSON.stringify(j).slice(0, 1500));
    return urls.map((u) => links.find((l) => l.url === u && l.code === "success")?.partner_url || null);
  } catch (e) {
    console.error("links api", e);
    return urls.map(() => null);
  }
}

export async function stayLinks(destination: string, origin: string, checkin: string, checkout: string, oneWay: boolean): Promise<{ city: string | null; stays: Stay[] }> {
  const place = await placeInfo(destination);
  if (!place) return { city: null, stays: [] };
  const raw = rawLinks({ origin, destination, city: place.city, country: place.country, checkin, checkout, oneWay });
  const partner = await toPartnerLinks(raw.map((s) => s.url));
  return { city: place.city, stays: raw.map((s, i) => ({ ...s, url: partner[i] ?? s.url, partner: Boolean(partner[i]) })) };
}
