import { NextResponse } from "next/server";
import { db, type Watch, T } from "@/lib/db";
import { parseWatch } from "@/lib/validate";
import { cheapestFare } from "@/lib/prices";
import { telegramStartLink } from "@/lib/telegram";
import { appUrl } from "@/lib/env";

const MAX_PER_EMAIL = 5;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = parseWatch(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const input = parsed.value;

  if (input.email) {
    const { count } = await db().from(T.watches).select("id", { count: "exact", head: true })
      .eq("email", input.email).eq("active", true);
    if ((count ?? 0) >= MAX_PER_EMAIL) {
      return NextResponse.json({ error: `Max ${MAX_PER_EMAIL} active watches per email. Stop one first.` }, { status: 429 });
    }
  }

  // Peek at today's price so the user immediately sees where they stand.
  let current: { price: number; bookingUrl: string; departAt: string; returnAt: string | null } | null = null;
  try {
    const f = await cheapestFare(input);
    if (f) current = { price: f.price, bookingUrl: f.bookingUrl, departAt: f.departAt, returnAt: f.returnAt };
  } catch (e) {
    console.error("initial price check failed", e);
  }

  const { data, error } = await db().from(T.watches)
    .insert({ ...input, last_price: current?.price ?? null, last_checked_at: current ? new Date().toISOString() : null })
    .select("*").single();
  if (error || !data) return NextResponse.json({ error: "Could not save the watch." }, { status: 500 });
  const w = data as Watch;
  const manageUrl = `${appUrl()}/w/${w.id}?t=${w.manage_token}`;

  return NextResponse.json({
    id: w.id,
    manageUrl,
    telegramUrl: process.env.TELEGRAM_BOT_USERNAME ? telegramStartLink(w.id, w.manage_token) : null,
    manageToken: w.manage_token,
    current,
    underTarget: current ? current.price <= Number(w.max_price) : false,
  });
}
