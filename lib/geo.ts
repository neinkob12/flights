import { headers } from "next/headers";

const CURRENCY: Record<string, string> = {
  US: "usd", GB: "gbp", CH: "chf", CA: "cad", AU: "aud", PL: "pln", SE: "sek", NO: "nok", DK: "dkk",
  IN: "inr", BR: "brl", MX: "mxn", TR: "try", JP: "jpy",
};
const EURO = new Set(["DE", "AT", "FR", "IT", "ES", "PT", "NL", "BE", "IE", "FI", "GR", "LU", "SK", "SI", "EE", "LV", "LT", "MT", "CY", "HR"]);

/** Visitor country from the hosting edge (Cloudflare or Vercel), if known. */
export async function visitorCountry(): Promise<string | null> {
  const h = await headers();
  return (h.get("cf-ipcountry") || h.get("x-vercel-ip-country") || "").toUpperCase() || null;
}

export async function defaultCurrency(): Promise<string> {
  const c = await visitorCountry();
  if (!c) return "eur";
  if (EURO.has(c)) return "eur";
  return CURRENCY[c] ?? "usd";
}
