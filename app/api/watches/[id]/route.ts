import { NextResponse } from "next/server";
import { db, T, type Watch } from "@/lib/db";
import { emailEnabled } from "@/lib/email";
import { sendConfirmEmail } from "@/lib/confirm-email";
import { sendPush, pushEnabled } from "@/lib/push";
import { appUrl } from "@/lib/env";

const MAX_PER_EMAIL = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST { t, action: "stop" | "resume" | "email" | "push" | "unpush", email?, subscription? }
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  if (!b.t) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const { data } = await db().from(T.watches).select("*").eq("id", id).eq("manage_token", b.t).maybeSingle();
  const w = data as Watch | null;
  if (!w) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const update = (patch: Partial<Watch>) => db().from(T.watches).update(patch).eq("id", id);

  switch (b.action) {
    case "status":
      return NextResponse.json({
        telegram: Boolean(w.telegram_chat_id),
        push: Boolean(w.push_subscription),
        email: Boolean(w.email && w.email_confirmed),
        emailPending: Boolean(w.email && !w.email_confirmed),
      });

    case "stop":
    case "resume":
      await update({ active: b.action === "resume" });
      return NextResponse.json({ ok: true });

    case "email": {
      if (!emailEnabled()) return NextResponse.json({ error: "Email alerts are not available yet." }, { status: 400 });
      const email = String(b.email ?? "").trim().toLowerCase();
      if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "That email looks wrong." }, { status: 400 });
      const { count } = await db().from(T.watches).select("id", { count: "exact", head: true }).eq("email", email).eq("active", true);
      if ((count ?? 0) >= MAX_PER_EMAIL) return NextResponse.json({ error: `Max ${MAX_PER_EMAIL} active watches per email.` }, { status: 429 });
      await update({ email, email_confirmed: false });
      await sendConfirmEmail(w, email);
      return NextResponse.json({ ok: true });
    }

    case "push": {
      if (!pushEnabled()) return NextResponse.json({ error: "Notifications are not available yet." }, { status: 400 });
      const sub = b.subscription as PushSubscriptionJSON | undefined;
      if (!sub?.endpoint || !sub.keys?.p256dh || !sub.keys?.auth) return NextResponse.json({ error: "Bad subscription" }, { status: 400 });
      await update({ push_subscription: sub });
      await sendPush(sub, {
        title: "Notifications on",
        body: `We will tell you when ${w.origin} to ${w.destination} drops below your price.`,
        url: `${appUrl()}/w/${w.id}?t=${w.manage_token}`,
        tag: `watch-${w.id}`,
      }).catch(() => undefined);
      return NextResponse.json({ ok: true });
    }

    case "delete":
      // Removes the watch with its price history and alerts (cascade).
      await db().from(T.watches).delete().eq("id", id);
      return NextResponse.json({ ok: true });

    case "unpush":
      await update({ push_subscription: null });
      return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
