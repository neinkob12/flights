export type Flex = "0" | "1" | "3" | "7" | "+3" | "+7";
export type Leg = { date: string | null; flex: Flex };

export const FLEX_OPTIONS: { v: Flex; label: string }[] = [
  { v: "0", label: "Exact date" }, { v: "1", label: "±1 day" }, { v: "3", label: "±3 days" },
  { v: "7", label: "±7 days" }, { v: "+3", label: "Up to 3 days later" }, { v: "+7", label: "Up to 7 days later" },
];

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const todayIso = () => iso(new Date());

/** The date window a leg covers, clamped to today. */
export function windowOf(leg: Leg): [string, string] | null {
  if (!leg.date) return null;
  const today = todayIso();
  let from = leg.date, to = leg.date;
  if (leg.flex.startsWith("+")) to = addDays(leg.date, Number(leg.flex.slice(1)));
  else if (leg.flex !== "0") { from = addDays(leg.date, -Number(leg.flex)); to = addDays(leg.date, Number(leg.flex)); }
  if (from < today) from = today;
  return [from, to];
}

export const short = (s: string) => parse(s).toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });

export function legLabel(leg: Leg): string {
  if (!leg.date) return "";
  const f = FLEX_OPTIONS.find((o) => o.v === leg.flex);
  return leg.flex === "0" ? short(leg.date) : `${short(leg.date)}, ${f?.label.toLowerCase()}`;
}
