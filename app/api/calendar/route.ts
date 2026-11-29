import { NextResponse } from "next/server";
import { calendarPrices } from "@/lib/prices";
import { CURRENCIES } from "@/lib/validate";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const origin = (u.searchParams.get("origin") ?? "").toUpperCase();
  const destination = (u.searchParams.get("destination") ?? "").toUpperCase() || null;
  const month = u.searchParams.get("month") ?? "";
  const currency = (u.searchParams.get("currency") ?? "eur").toLowerCase();
  if (!/^[A-Z]{3}$/.test(origin) || !/^\d{4}-\d{2}$/.test(month) || !CURRENCIES.includes(currency)) {
    return NextResponse.json({ prices: {} });
  }
  try {
    const prices = await calendarPrices(origin, destination, month, currency);
    return NextResponse.json({ prices }, { headers: { "Cache-Control": "public, max-age=1800" } });
  } catch {
    return NextResponse.json({ prices: {} });
  }
}
