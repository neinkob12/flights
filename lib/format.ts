export const money = (n: number, cur: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency: cur.toUpperCase(), maximumFractionDigits: 0 }).format(n);

export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const LOCK_TIPS = [
  "Prices change fast. Check the final price, bags and fees before you pay.",
  "Booking a US flight directly with the airline 7+ days out? You can usually cancel free within 24 hours. Agencies may differ.",
  "Many airlines offer a paid fare hold at checkout if you need time.",
];

export const PARTNER_NOTE = "Partner links. We may earn a commission at no cost to you.";

/** Tag a Travelpayouts link with a sub id per channel, e.g. marker=813694.tg */
export function withSub(url: string, sub: string): string {
  try {
    const u = new URL(url);
    const m = u.searchParams.get("marker");
    if (m) u.searchParams.set("marker", `${m.split(".")[0]}.${sub}`);
    return u.toString();
  } catch {
    return url;
  }
}
