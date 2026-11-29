export const CURRENCIES = ["eur", "usd", "gbp", "chf", "cad", "aud", "pln", "sek", "nok", "dkk", "inr", "brl", "mxn", "try", "jpy"];

const BY_REGION: Record<string, string> = {
  US: "usd", GB: "gbp", CH: "chf", CA: "cad", AU: "aud", PL: "pln", SE: "sek", NO: "nok", DK: "dkk",
  IN: "inr", BR: "brl", MX: "mxn", TR: "try", JP: "jpy",
};
const BY_LANG: Record<string, string> = { de: "eur", fr: "eur", es: "eur", it: "eur", nl: "eur", pt: "eur", fi: "eur", el: "eur", pl: "pln", sv: "sek", nb: "nok", da: "dkk", ja: "jpy", tr: "try" };

/** Currency from the browser language, e.g. de-DE or de -> EUR, en-GB -> GBP. */
export function detectCurrency(): string {
  try {
    const saved = localStorage.getItem("below.currency");
    if (saved && CURRENCIES.includes(saved)) return saved;
  } catch { /* storage blocked */ }
  for (const l of navigator.languages ?? [navigator.language]) {
    const [lang, region] = l.split("-");
    if (region && BY_REGION[region.toUpperCase()]) return BY_REGION[region.toUpperCase()];
    if (region && ["DE", "AT", "FR", "IT", "ES", "PT", "NL", "BE", "IE", "FI", "GR", "LU"].includes(region.toUpperCase())) return "eur";
    if (BY_LANG[lang]) return BY_LANG[lang];
  }
  return "eur";
}

export function saveCurrency(c: string) {
  try { localStorage.setItem("below.currency", c); } catch { /* ignore */ }
}

export const money = (n: number, c: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency: c.toUpperCase(), maximumFractionDigits: 0 }).format(n);
