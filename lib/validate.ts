export type WatchInput = {
  origin: string; destination: string; depart_from: string; depart_to: string;
  trip_type: "one_way" | "return";
  return_from: string | null; return_to: string | null;
  nights_min: number | null; nights_max: number | null;
  direct_only: boolean; direct_return: boolean;
  max_price: number; currency: string; email: string | null;
};

const IATA = /^[A-Z]{3}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CURRENCIES = ["eur", "usd", "gbp", "chf", "cad", "aud", "pln", "sek", "nok", "dkk", "inr", "brl", "mxn", "try", "jpy"];
const bool = (v: unknown) => v === true || v === "true" || v === "on";

/** Validates a search. With requirePrice=false it is used for the price preview. */
export function parseWatch(b: Record<string, unknown>, requirePrice = true): { ok: true; value: WatchInput } | { ok: false; error: string } {
  const s = (k: string) => String(b[k] ?? "").trim();
  const origin = s("origin").toUpperCase();
  const destination = s("destination").toUpperCase() || "ANY";
  if (!IATA.test(origin)) return { ok: false, error: "Choose where you fly from." };
  if (destination !== "ANY" && !IATA.test(destination)) return { ok: false, error: "Choose where you want to go." };
  if (origin === destination) return { ok: false, error: "Origin and destination must differ." };

  const today = new Date().toISOString().slice(0, 10);
  const depart_from = s("depart_from"), depart_to = s("depart_to");
  if (!DATE.test(depart_from) || !DATE.test(depart_to)) return { ok: false, error: "Choose your dates." };
  if (depart_to < today) return { ok: false, error: "Those dates are in the past." };
  if (depart_to < depart_from) return { ok: false, error: "Check your dates." };
  if ((Date.parse(depart_to) - Date.parse(depart_from)) / 864e5 > 120) return { ok: false, error: "Keep the date window under 4 months." };

  const trip_type = s("trip_type") === "one_way" ? "one_way" : "return";
  let return_from: string | null = null, return_to: string | null = null;
  if (trip_type === "return") {
    return_from = s("return_from"); return_to = s("return_to");
    if (!DATE.test(return_from) || !DATE.test(return_to)) return { ok: false, error: "Choose your return date." };
    if (return_to < return_from) return { ok: false, error: "Check your return dates." };
    if (return_to < depart_from) return { ok: false, error: "Return must be after departure." };
  }

  const max_price = Number(b.max_price);
  if (requirePrice && (!Number.isFinite(max_price) || max_price <= 0 || max_price > 100_000)) return { ok: false, error: "Set your alert price." };

  const currency = s("currency").toLowerCase() || "eur";
  if (!CURRENCIES.includes(currency)) return { ok: false, error: "Unsupported currency." };

  const emailRaw = s("email");
  const email = emailRaw ? emailRaw.toLowerCase() : null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "That email looks wrong." };

  return { ok: true, value: {
    origin, destination, depart_from, depart_to, trip_type, return_from, return_to,
    nights_min: null, nights_max: null,
    direct_only: bool(b.direct_only), direct_return: trip_type === "return" && bool(b.direct_return),
    max_price: Number.isFinite(max_price) ? max_price : 0, currency, email,
  } };
}

export { CURRENCIES };
