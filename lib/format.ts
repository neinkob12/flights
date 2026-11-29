export const money = (n: number, cur: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency: cur.toUpperCase(), maximumFractionDigits: 0 }).format(n);

export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const LOCK_TIPS = [
  "Fares move quickly, so confirm the price on the booking page.",
  "Flights to or from the US booked 7 or more days out can usually be cancelled free within 24 hours.",
  "Many airlines offer a paid fare hold at checkout if you need time.",
  "Bags and seats are not included in this price.",
];
