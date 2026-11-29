// "For your trip" links, destination-aware. Drop-in replacement for lib/stays.ts:
// same exports (Stay, stayDates, stayLinks), plus tripExtras() and helpers used
// by the alert and reminder messages.
//
// Every deep link format below was checked by hand in Nov 2026 (HTTP 200 or a
// redirect to the right page). Partner links are created with the Travelpayouts
// Links API; when a program is not connected the plain link is used, so nothing
// breaks, it just earns nothing.
//
// Copy to lib/trip-extras.ts, then make lib/stays.ts a re-export:
//   export { stayLinks, stayDates, type Stay } from "./trip-extras";

export type Stay = { id: string; name: string; detail: string; url: string; partner: boolean; brand?: string };

export type Region =
  | "eu" | "europe" | "uk" | "middle_east" | "east_asia" | "southeast_asia" | "south_asia"
  | "central_asia" | "africa" | "north_america" | "caribbean" | "latin_america" | "oceania";

/** Where the link is shown. Sent as Travelpayouts sub_id so the dashboard splits revenue by placement. */
export type Placement = "page" | "created" | "alert" | "checklist" | "claim";

// ---------------------------------------------------------------------------
// Country table: ISO 3166-1 alpha-2 -> region, eSIM slug, EU261 zone, Localrent slug.
// eSIM slug is the one Airalo (/{slug}-esim), Saily (/esim-{slug}/) and
// Yesim (/country/{slug}/) share. Localrent slug only where Localrent has a
// country page (checked, 404s removed).
// ---------------------------------------------------------------------------
type CountryRow = { region: Region; slug: string; eu261?: boolean; localrent?: string };

const C: Record<string, CountryRow> = {
  // EU / EEA / CH: EU261 applies, EU roaming applies (except CH)
  AT: { region: "eu", slug: "austria", eu261: true, localrent: "austria" },
  BE: { region: "eu", slug: "belgium", eu261: true },
  BG: { region: "eu", slug: "bulgaria", eu261: true, localrent: "bulgaria" },
  HR: { region: "eu", slug: "croatia", eu261: true, localrent: "croatia" },
  CY: { region: "eu", slug: "cyprus", eu261: true, localrent: "cyprus" },
  CZ: { region: "eu", slug: "czech-republic", eu261: true },
  DK: { region: "eu", slug: "denmark", eu261: true },
  EE: { region: "eu", slug: "estonia", eu261: true, localrent: "estonia" },
  FI: { region: "eu", slug: "finland", eu261: true, localrent: "finland" },
  FR: { region: "eu", slug: "france", eu261: true, localrent: "france" },
  DE: { region: "eu", slug: "germany", eu261: true, localrent: "germany" },
  GR: { region: "eu", slug: "greece", eu261: true, localrent: "greece" },
  HU: { region: "eu", slug: "hungary", eu261: true, localrent: "hungary" },
  IE: { region: "eu", slug: "ireland", eu261: true },
  IT: { region: "eu", slug: "italy", eu261: true, localrent: "italy" },
  LV: { region: "eu", slug: "latvia", eu261: true },
  LT: { region: "eu", slug: "lithuania", eu261: true },
  LU: { region: "eu", slug: "luxembourg", eu261: true },
  MT: { region: "eu", slug: "malta", eu261: true, localrent: "malta" },
  NL: { region: "eu", slug: "netherlands", eu261: true },
  PL: { region: "eu", slug: "poland", eu261: true, localrent: "poland" },
  PT: { region: "eu", slug: "portugal", eu261: true, localrent: "portugal" },
  RO: { region: "eu", slug: "romania", eu261: true, localrent: "romania" },
  SK: { region: "eu", slug: "slovakia", eu261: true },
  SI: { region: "eu", slug: "slovenia", eu261: true, localrent: "slovenia" },
  ES: { region: "eu", slug: "spain", eu261: true, localrent: "spain" },
  SE: { region: "eu", slug: "sweden", eu261: true },
  IS: { region: "eu", slug: "iceland", eu261: true, localrent: "iceland" },
  NO: { region: "eu", slug: "norway", eu261: true, localrent: "norway" },
  LI: { region: "eu", slug: "liechtenstein", eu261: true },
  CH: { region: "europe", slug: "switzerland", eu261: true, localrent: "switzerland" },
  GB: { region: "uk", slug: "united-kingdom", eu261: true }, // UK261, same amounts in GBP
  // Rest of Europe
  AL: { region: "europe", slug: "albania", localrent: "albania" },
  BA: { region: "europe", slug: "bosnia-and-herzegovina" },
  ME: { region: "europe", slug: "montenegro", localrent: "montenegro" },
  MK: { region: "europe", slug: "north-macedonia" },
  RS: { region: "europe", slug: "serbia", localrent: "serbia" },
  MD: { region: "europe", slug: "moldova" },
  UA: { region: "europe", slug: "ukraine" },
  TR: { region: "europe", slug: "turkey", localrent: "turkey" },
  GE: { region: "europe", slug: "georgia", localrent: "georgia" },
  AM: { region: "europe", slug: "armenia", localrent: "armenia" },
  AZ: { region: "europe", slug: "azerbaijan", localrent: "azerbaijan" },
  // Middle East
  AE: { region: "middle_east", slug: "united-arab-emirates", localrent: "uae" },
  IL: { region: "middle_east", slug: "israel", localrent: "israel" },
  JO: { region: "middle_east", slug: "jordan", localrent: "jordan" },
  OM: { region: "middle_east", slug: "oman", localrent: "oman" },
  QA: { region: "middle_east", slug: "qatar" },
  SA: { region: "middle_east", slug: "saudi-arabia" },
  BH: { region: "middle_east", slug: "bahrain" },
  KW: { region: "middle_east", slug: "kuwait" },
  // Africa
  EG: { region: "africa", slug: "egypt", localrent: "egypt" },
  MA: { region: "africa", slug: "morocco", localrent: "morocco" },
  TN: { region: "africa", slug: "tunisia", localrent: "tunisia" },
  ZA: { region: "africa", slug: "south-africa" },
  KE: { region: "africa", slug: "kenya" },
  TZ: { region: "africa", slug: "tanzania" },
  MU: { region: "africa", slug: "mauritius" },
  SC: { region: "africa", slug: "seychelles" },
  CV: { region: "africa", slug: "cape-verde" },
  NG: { region: "africa", slug: "nigeria" },
  GH: { region: "africa", slug: "ghana" },
  SN: { region: "africa", slug: "senegal" },
  // Central Asia
  KZ: { region: "central_asia", slug: "kazakhstan", localrent: "kazakhstan" },
  UZ: { region: "central_asia", slug: "uzbekistan", localrent: "uzbekistan" },
  KG: { region: "central_asia", slug: "kyrgyzstan", localrent: "kyrgyzstan" },
  // South Asia
  IN: { region: "south_asia", slug: "india" },
  LK: { region: "south_asia", slug: "sri-lanka" },
  MV: { region: "south_asia", slug: "maldives" },
  NP: { region: "south_asia", slug: "nepal" },
  // East Asia
  JP: { region: "east_asia", slug: "japan" },
  KR: { region: "east_asia", slug: "south-korea" },
  CN: { region: "east_asia", slug: "china" },
  HK: { region: "east_asia", slug: "hong-kong" },
  MO: { region: "east_asia", slug: "macao" },
  TW: { region: "east_asia", slug: "taiwan" },
  // Southeast Asia
  TH: { region: "southeast_asia", slug: "thailand", localrent: "thailand" },
  ID: { region: "southeast_asia", slug: "indonesia", localrent: "indonesia" },
  VN: { region: "southeast_asia", slug: "vietnam", localrent: "vietnam" },
  MY: { region: "southeast_asia", slug: "malaysia", localrent: "malaysia" },
  PH: { region: "southeast_asia", slug: "philippines", localrent: "philippines" },
  SG: { region: "southeast_asia", slug: "singapore" },
  KH: { region: "southeast_asia", slug: "cambodia" },
  LA: { region: "southeast_asia", slug: "laos" },
  // North America
  US: { region: "north_america", slug: "united-states" },
  CA: { region: "north_america", slug: "canada" },
  MX: { region: "latin_america", slug: "mexico", localrent: "mexico" },
  // Caribbean
  DO: { region: "caribbean", slug: "dominican-republic" },
  CU: { region: "caribbean", slug: "cuba" },
  JM: { region: "caribbean", slug: "jamaica" },
  BS: { region: "caribbean", slug: "bahamas" },
  BB: { region: "caribbean", slug: "barbados" },
  AW: { region: "caribbean", slug: "aruba" },
  PR: { region: "caribbean", slug: "puerto-rico" },
  // Latin America
  BR: { region: "latin_america", slug: "brazil" },
  AR: { region: "latin_america", slug: "argentina", localrent: "argentina" },
  CL: { region: "latin_america", slug: "chile" },
  CO: { region: "latin_america", slug: "colombia" },
  PE: { region: "latin_america", slug: "peru" },
  CR: { region: "latin_america", slug: "costa-rica" },
  PA: { region: "latin_america", slug: "panama" },
  EC: { region: "latin_america", slug: "ecuador" },
  UY: { region: "latin_america", slug: "uruguay" },
  // Oceania
  AU: { region: "oceania", slug: "australia" },
  NZ: { region: "oceania", slug: "new-zealand" },
  FJ: { region: "oceania", slug: "fiji" },
};

export const countryRow = (iso2: string): CountryRow | null => C[iso2.toUpperCase()] ?? null;

/** EU/EEA roaming zone ("roam like at home"). An eSIM is pointless inside it for EU SIM owners. */
const EU_ROAMING = new Set(["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","NO","LI"]);

// ---------------------------------------------------------------------------
// City whitelists, keyed by IATA city code (what Travelpayouts returns for a
// city, or city_code for an airport). Only cities whose page was checked.
// ---------------------------------------------------------------------------

/** Localrent city pages: /en/{country}/{city}/ */
const LOCALRENT_CITY: Record<string, string> = {
  LIS: "lisbon", OPO: "porto", FAO: "faro", BCN: "barcelona", AGP: "malaga", MAD: "madrid",
  ROM: "rome", MIL: "milan", NAP: "naples", CTA: "catania", PMO: "palermo", OLB: "olbia",
  ATH: "athens", HER: "heraklion", SKG: "thessaloniki", LCA: "larnaca", PFO: "paphos",
  SPU: "split", DBV: "dubrovnik", ZAG: "zagreb", TGD: "podgorica", TIV: "tivat",
  TBS: "tbilisi", KUT: "kutaisi", BUS: "batumi", EVN: "yerevan",
  IST: "istanbul", AYT: "antalya", IZM: "izmir", DLM: "dalaman",
  HKT: "phuket", BKK: "bangkok", DPS: "bali", DXB: "dubai", RAK: "marrakech",
  NCE: "nice", PAR: "paris", TIA: "tirana", REK: "reykjavik", CUN: "cancun", HRG: "hurghada",
};

/** Go City pass pages: gocity.com/en/{slug} (full list from gocity.com/en, Nov 2026). */
const GOCITY: Record<string, string> = {
  NYC: "new-york", PAR: "paris", SAN: "san-diego", LAS: "las-vegas", LON: "london", HNL: "oahu",
  CHI: "chicago", BOS: "boston", LAX: "los-angeles", MIA: "miami", MSY: "new-orleans", ORL: "orlando",
  PHL: "philadelphia", SAT: "san-antonio", SFO: "san-francisco", BCN: "barcelona", DUB: "dublin",
  MAD: "madrid", ROM: "rome", STO: "stockholm", DXB: "dubai", HKG: "hong-kong", SIN: "singapore", SYD: "sydney",
};

/** Radical Storage: radicalstorage.com/luggage-storage/{slug} */
const RADICAL: Record<string, string> = {
  LON: "london", PAR: "paris", ROM: "rome", BCN: "barcelona", MAD: "madrid", AMS: "amsterdam",
  BER: "berlin", PRG: "prague", LIS: "lisbon", OPO: "porto", IST: "istanbul", DXB: "dubai",
  BKK: "bangkok", NYC: "new-york", LAX: "los-angeles", VIE: "vienna", BUD: "budapest", ATH: "athens",
  FLR: "florence", VCE: "venice", MIL: "milan", NAP: "naples", MUC: "munich", DUB: "dublin",
  EDI: "edinburgh", SVQ: "seville", VLC: "valencia", AGP: "malaga", NCE: "nice", CPH: "copenhagen",
  STO: "stockholm", TYO: "tokyo",
};

// ---------------------------------------------------------------------------
// Places
// ---------------------------------------------------------------------------
export type Place = { code: string; cityCode: string; city: string; country: string; countryCode: string; lat: number | null; lon: number | null };

export async function place(code: string): Promise<Place | null> {
  try {
    const q = new URLSearchParams({ term: code, locale: "en" });
    q.append("types[]", "city");
    q.append("types[]", "airport");
    const r = await fetch(`https://autocomplete.travelpayouts.com/places2?${q}`, { next: { revalidate: 86400 * 7 } });
    const list = (await r.json()) as {
      code: string; type: string; name: string; city_name?: string; city_code?: string;
      country_name: string; country_code: string; coordinates?: { lat: number; lon: number };
    }[];
    const hit = list.find((p) => p.code === code);
    if (!hit) return null;
    const airport = hit.type === "airport";
    return {
      code,
      cityCode: (airport ? hit.city_code : hit.code) || code,
      // "Denpasar (Bali)" -> "Bali": the name people search for on activity sites.
      city: ((airport ? hit.city_name : null) ?? hit.name).replace(/^.*\((.+)\)\s*$/, "$1"),
      country: hit.country_name,
      countryCode: hit.country_code,
      lat: hit.coordinates?.lat ?? null,
      lon: hit.coordinates?.lon ?? null,
    };
  } catch {
    return null;
  }
}

/** Great-circle distance in km, or null without coordinates. */
export function distanceKm(a: Place, b: Place): number | null {
  if (a.lat == null || a.lon == null || b.lat == null || b.lon == null) return null;
  const rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

/**
 * EU261 / UK261 check for one leg. "yes": departs from the EU261 zone, covered on
 * any airline. "maybe": arrives in the zone from outside, covered only on an EU or
 * UK airline. Amount is the maximum per passenger (EUR; UK pays the same in GBP).
 */
export function eu261(from: Place, to: Place): { covered: "yes" | "maybe" | "no"; amount: 250 | 400 | 600 } {
  const fromZone = Boolean(countryRow(from.countryCode)?.eu261);
  const toZone = Boolean(countryRow(to.countryCode)?.eu261);
  const km = distanceKm(from, to) ?? 0;
  const amount = km <= 1500 ? 250 : km <= 3500 || (fromZone && toZone) ? 400 : 600;
  return { covered: fromZone ? "yes" : toZone ? "maybe" : "no", amount };
}

// ---------------------------------------------------------------------------
// Deep links
// ---------------------------------------------------------------------------
const addDays = (iso: string, n: number) => new Date(Date.parse(iso.slice(0, 10)) + n * 864e5).toISOString().slice(0, 10);
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const q = (base: string, params: Record<string, string>) => `${base}?${new URLSearchParams(params)}`;

export type EsimPartner = "airalo" | "yesim" | "saily";

/** Verified formats. Airalo has the best known brand, Yesim (18%) and Saily (15%) pay more per sale. */
export const links = {
  esim: (p: EsimPartner, countrySlug: string) =>
    p === "airalo" ? `https://www.airalo.com/${countrySlug}-esim`
    : p === "saily" ? `https://saily.com/esim-${countrySlug}/`
    : `https://yesim.app/country/${countrySlug}/`,
  /** Redirects to the airport's transfer page, e.g. from=LIS -> /en/portugal/humberto-delgado-airport */
  kiwitaxi: (iata: string) => q("https://kiwitaxi.com/en/search", { from: iata }),
  localrent: (country: string, city?: string) => `https://www.localrent.com/en/${country}/${city ? `${city}/` : ""}`,
  qeeq: () => "https://www.qeeq.com/",
  /** Redirects to the city page, e.g. q=Lisbon -> /en/lisbon-attractions-c76528/ */
  tiqets: (city: string) => q("https://www.tiqets.com/en/search", { q: city }),
  klook: (query: string) => q("https://www.klook.com/search/result/", { query }),
  gocity: (citySlug: string) => `https://gocity.com/en/${citySlug}`,
  radical: (citySlug: string) => `https://radicalstorage.com/luggage-storage/${citySlug}`,
  airhelp: () => "https://www.airhelp.com/en/",
  compensair: () => "https://www.compensair.com/en/",
  kiwi: (origin: string, destination: string, checkin: string, checkout: string, oneWay: boolean) =>
    `https://www.kiwi.com/en/search/results/${origin}/${destination}/${checkin}/${oneWay ? "no-return" : checkout}`,
  booking: (city: string, checkin: string, checkout: string) => {
    const params: Record<string, string> = { ss: city, checkin, checkout, group_adults: "2", no_rooms: "1" };
    // Direct Booking.com affiliate id (Awin/CJ or Booking Partner Hub), once approved.
    if (process.env.BOOKING_AID) params.aid = process.env.BOOKING_AID;
    return q("https://www.booking.com/searchresults.html", params);
  },
};

// ---------------------------------------------------------------------------
// Picking the best partner per category
// ---------------------------------------------------------------------------
export type Extra = Stay & { category: "esim" | "transfer" | "car" | "tickets" | "hotels" | "kiwi" | "luggage" | "claim" };

type Ctx = {
  origin: Place; dest: Place; checkin: string; checkout: string; oneWay: boolean;
};

const ASIA_PACIFIC: Region[] = ["east_asia", "southeast_asia", "south_asia", "oceania", "middle_east"];

/** True when an EU SIM (we assume the traveller's home is the origin country) would roam at extra cost. */
export function needsEsim(originCc: string, destCc: string): boolean {
  if (originCc === destCc) return false;
  return !(EU_ROAMING.has(originCc) && EU_ROAMING.has(destCc));
}

function esimPartner(): EsimPartner {
  const p = process.env.ESIM_PARTNER;
  return p === "yesim" || p === "saily" ? p : "airalo";
}

function pick(c: Ctx): Omit<Extra, "partner">[] {
  const { dest, origin } = c;
  const row = countryRow(dest.countryCode);
  const region = row?.region ?? null;
  const out: Omit<Extra, "partner">[] = [];

  if (row && needsEsim(origin.countryCode, dest.countryCode)) {
    const p = esimPartner();
    out.push({ id: "esim", category: "esim", brand: p, name: "Mobile data", detail: `eSIM for ${dest.country}`, url: links.esim(p, row.slug) });
  }

  out.push({ id: "transfer", category: "transfer", brand: "kiwitaxi", name: "Airport transfer", detail: "Fixed price, booked ahead", url: links.kiwitaxi(dest.code) });

  if (row?.localrent) {
    const city = LOCALRENT_CITY[dest.cityCode];
    out.push({ id: "car", category: "car", brand: "localrent", name: "Car rental", detail: `Local companies in ${city ? dest.city : dest.country}`, url: links.localrent(row.localrent, city) });
  } else {
    out.push({ id: "car", category: "car", brand: "qeeq", name: "Car rental", detail: "Compare rental companies", url: links.qeeq() });
  }

  const gocity = GOCITY[dest.cityCode];
  if (gocity) {
    out.push({ id: "tickets", category: "tickets", brand: "gocity", name: "City pass", detail: `Attractions in ${dest.city}, one price`, url: links.gocity(gocity) });
  } else if (region && ASIA_PACIFIC.includes(region)) {
    out.push({ id: "tickets", category: "tickets", brand: "klook", name: "Things to do", detail: `Tours and tickets in ${dest.city}`, url: links.klook(dest.city) });
  } else {
    out.push({ id: "tickets", category: "tickets", brand: "tiqets", name: "Things to do", detail: `Tickets in ${dest.city}`, url: links.tiqets(dest.city) });
  }

  out.push({ id: "hotels", category: "hotels", brand: "booking", name: "Hotels", detail: `In ${dest.city}`, url: links.booking(dest.city, c.checkin, c.checkout) });
  out.push({ id: "kiwi", category: "kiwi", brand: "kiwi", name: "Compare on Kiwi.com", detail: "Includes budget airline combinations", url: links.kiwi(origin.code, dest.code, c.checkin, c.checkout, c.oneWay) });

  const radical = RADICAL[dest.cityCode];
  if (radical) out.push({ id: "luggage", category: "luggage", brand: "radical", name: "Luggage storage", detail: `Drop bags in ${dest.city}`, url: links.radical(radical) });
  return out;
}

// ---------------------------------------------------------------------------
// Travelpayouts partner link conversion (same as lib/stays.ts, plus sub_id)
// ---------------------------------------------------------------------------
export async function toPartnerLinks(urls: string[], subId = "below"): Promise<(string | null)[]> {
  const token = process.env.TRAVELPAYOUTS_TOKEN, marker = process.env.TRAVELPAYOUTS_MARKER;
  if (!token || !marker || !urls.length) return urls.map(() => null);
  try {
    const r = await fetch("https://api.travelpayouts.com/links/v1/create", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Access-Token": token },
      body: JSON.stringify({
        ...(process.env.TRAVELPAYOUTS_TRS ? { trs: Number(process.env.TRAVELPAYOUTS_TRS) } : {}),
        marker: Number(marker) || marker, shorten: false,
        links: urls.map((url) => ({ url, sub_id: subId })),
      }),
      cache: "no-store",
    });
    if (!r.ok) { console.error("links api", r.status, await r.text()); return urls.map(() => null); }
    const j = (await r.json()) as { result?: { links?: { url: string; code: string; partner_url?: string }[] } };
    const links = j.result?.links ?? [];
    const failed = links.filter((l) => l.code !== "success");
    if (failed.length) console.error("links api partial", JSON.stringify(failed).slice(0, 1500));
    return urls.map((u) => links.find((l) => l.url === u && l.code === "success")?.partner_url || null);
  } catch (e) {
    console.error("links api", e);
    return urls.map(() => null);
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
export function stayDates(departAt: string, returnAt: string | null, nights: number | null) {
  const checkin = departAt.slice(0, 10);
  const checkout = returnAt ? returnAt.slice(0, 10) : addDays(checkin, nights ?? 3);
  return { checkin, checkout };
}

export type TripExtras = {
  city: string | null;
  origin: Place | null;
  dest: Place | null;
  region: Region | null;
  extras: Extra[];
};

/**
 * All extras for a trip, best partner per category, converted to partner links.
 * `placement` ends up as sub_id in Travelpayouts reports ("below-alert", ...).
 * Plain links (partner: false) stay in the list so the user still gets a useful
 * link; filter with `.filter((e) => e.partner)` where only paid links make sense.
 */
export async function tripExtras(destination: string, origin: string, checkin: string, checkout: string, oneWay: boolean, placement: Placement = "page"): Promise<TripExtras> {
  const [dest, from] = await Promise.all([place(destination), place(origin)]);
  if (!dest) return { city: null, origin: from, dest: null, region: null, extras: [] };
  const o: Place = from ?? { code: origin, cityCode: origin, city: origin, country: "", countryCode: "", lat: null, lon: null };
  const raw = pick({ origin: o, dest, checkin, checkout, oneWay });
  const partner = await toPartnerLinks(raw.map((s) => s.url), `below-${placement}`);
  return {
    city: dest.city, origin: from, dest, region: countryRow(dest.countryCode)?.region ?? null,
    extras: raw.map((s, i) => ({ ...s, url: partner[i] ?? s.url, partner: Boolean(partner[i]) })),
  };
}

/** Same signature as lib/stays.ts. Luggage storage is left out of the page list (it lives in the checklist). */
export async function stayLinks(destination: string, origin: string, checkin: string, checkout: string, oneWay: boolean): Promise<{ city: string | null; stays: Stay[] }> {
  const t = await tripExtras(destination, origin, checkin, checkout, oneWay, "page");
  return { city: t.city, stays: t.extras.filter((e) => e.category !== "luggage").map(({ category: _c, ...s }) => s) };
}

/**
 * The extras worth a button in a price alert: at most `n`, paid links only,
 * ordered by expected value for a traveller who has not booked yet.
 */
export function alertPicks(extras: Extra[], n = 2): Extra[] {
  const order: Extra["category"][] = ["esim", "car", "transfer", "tickets"];
  return order.map((c) => extras.find((e) => e.category === c && e.partner)).filter((e): e is Extra => Boolean(e)).slice(0, n);
}
