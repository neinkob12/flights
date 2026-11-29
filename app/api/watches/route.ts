import { NextResponse } from "next/server";
import { db, type Watch, T } from "@/lib/db";
import { parseWatch } from "@/lib/validate";
import { cheapestFare } from "@/lib/prices";
import { telegramStartLink } from "@/lib/telegram";
import { sendEmail, emailEnabled } from "@/lib/email";
import { appUrl } from "@/lib/env";
import { money } from "@/lib/format";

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

  if (w.email && emailEnabled()) {
    const confirm = `${appUrl()}/api/confirm?id=${w.id}&t=${w.manage_token}`;
    await sendEmail(w.email, `Confirm alerts for ${w.origin} to ${w.destination}`, `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;color:#1d1d1f;font-size:15px;line-height:1.5">
        <h1 style="font-size:24px;font-weight:600;letter-spacing:-0.02em;margin:0 0 8px">Confirm your alerts</h1>
        <p style="color:#6e6e73;margin:0 0 24px">We will email you when ${w.origin} to ${w.destination} drops below ${money(Number(w.max_price), w.currency)}.</p>
        <a href="${confirm}" style="display:inline-block;background:#1d1d1f;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:500">Confirm</a>
        <p style="color:#a1a1a6;font-size:12px;margin:28px 0 0">Did not ask for this? Ignore this email and nothing happens.</p>
      </div>`).catch((e) => console.error("confirm email failed", e));
  }

  return NextResponse.json({
    id: w.id,
    manageUrl,
    telegramUrl: process.env.TELEGRAM_BOT_USERNAME ? telegramStartLink(w.id, w.manage_token) : null,
    emailPending: Boolean(w.email && emailEnabled()),
    current,
    underTarget: current ? current.price <= Number(w.max_price) : false,
  });
}
