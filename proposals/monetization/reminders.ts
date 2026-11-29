// Trip reminders: a checklist a few days before departure (eSIM, transfer,
// car, luggage storage) and, after the trip, a short "was your flight delayed?"
// note with EU261 claim help (AirHelp, Compensair as fallback).
//
// Only sent for trips the user marked as booked (see booked-route.ts), never for
// dates we merely alerted on. Each reminder is sent at most once per watch, and
// every message has a link to turn reminders off.
//
// Copy to lib/reminders.ts. Needs the columns in 002_trip_reminders.sql.
// Call runReminders() from app/api/cron/check/route.ts after runCheck().
import { db, type Watch, T } from "@/lib/db";
import { sendTelegram } from "@/lib/telegram";
import { sendEmail, emailEnabled } from "@/lib/email";
import { sendPush, pushEnabled, type PushPayload } from "@/lib/push";
import { appUrl } from "@/lib/env";
import { day, escapeHtml } from "@/lib/format";
import { tripExtras, stayDates, eu261, links, place, toPartnerLinks, type Extra, type Place } from "./trip-extras";

export type BookedWatch = Watch & {
  booked_depart_at: string | null;
  booked_return_at: string | null;
  trip_reminders: boolean;
  reminder_sent_at: string | null;
  claim_prompt_sent_at: string | null;
};

export type Trip = { departAt: string; returnAt: string | null };

type Button = { text: string; url: string };
export type Message = {
  telegram: { html: string; buttons: Button[] };
  push: PushPayload;
  email: { subject: string; html: string };
};

/** Days before departure the checklist goes out. */
export const CHECKLIST_DAYS_BEFORE = 5;
/** The claim prompt goes out this many days after the last flight, and not later than CLAIM_WINDOW_DAYS. */
export const CLAIM_DAYS_AFTER = 1;
export const CLAIM_WINDOW_DAYS = 21;

const AFFILIATE_NOTE = "Some links are affiliate links. Below may earn a commission at no extra cost to you.";

const manageUrl = (w: Watch) => `${appUrl()}/w/${w.id}?t=${w.manage_token}`;

// ---------------------------------------------------------------------------
// Shared email layout (matches the alert email in lib/check.ts)
// ---------------------------------------------------------------------------
function emailShell(kicker: string, title: string, intro: string, rows: { label: string; detail: string; url: string }[], w: Watch, primary?: Button) {
  const list = rows.map((r) =>
    `<a href="${r.url}" rel="sponsored" style="display:block;color:#1d1d1f;text-decoration:none;padding:10px 0;border-top:1px solid #e5e5ea">${escapeHtml(r.label)} <span style="color:#6e6e73">${escapeHtml(r.detail)}</span></a>`).join("");
  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;color:#1d1d1f;font-size:15px;line-height:1.5">
      <p style="color:#6e6e73;margin:0 0 4px">${escapeHtml(kicker)}</p>
      <h1 style="font-size:28px;font-weight:600;letter-spacing:-0.03em;margin:0 0 8px">${escapeHtml(title)}</h1>
      <p style="color:#6e6e73;margin:0 0 24px">${escapeHtml(intro)}</p>
      ${primary ? `<a href="${primary.url}" rel="sponsored" style="display:inline-block;background:#1d1d1f;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:500;margin-bottom:24px">${escapeHtml(primary.text)}</a>` : ""}
      ${list}
      <p style="color:#a1a1a6;font-size:12px;margin:28px 0 0">${AFFILIATE_NOTE}<br><a href="${manageUrl(w)}" style="color:#a1a1a6">Turn off trip reminders</a></p>
    </div>`;
}

// ---------------------------------------------------------------------------
// 1. Trip checklist, a few days before departure
// ---------------------------------------------------------------------------
const CHECKLIST_ORDER: Extra["category"][] = ["esim", "transfer", "car", "luggage", "tickets"];

export function buildChecklist(w: Watch, trip: Trip, city: string, extras: Extra[]): Message | null {
  // Paid links only, in checklist order. No hotel or flight links: the trip is booked.
  const items = CHECKLIST_ORDER.map((c) => extras.find((e) => e.category === c && e.partner)).filter((e): e is Extra => Boolean(e));
  if (!items.length) return null;
  const when = trip.returnAt ? `${day(trip.departAt)} to ${day(trip.returnAt)}` : day(trip.departAt);
  const title = `${city} in ${daysUntil(trip.departAt)} days`;
  const intro = "A short checklist for the things that are cheaper booked ahead.";
  const lines = items.map((e) => `${e.name}: ${e.detail}`);

  return {
    telegram: {
      html: `<b>${escapeHtml(title)}</b>\n${escapeHtml(when)}\n\n${escapeHtml(intro)}\n\n` +
        lines.map((l) => `- ${escapeHtml(l)}`).join("\n") +
        `\n\n<i>${AFFILIATE_NOTE}</i>\n<a href="${manageUrl(w)}">Turn off trip reminders</a>`,
      buttons: items.slice(0, 4).map((e) => ({ text: e.name, url: e.url })),
    },
    push: {
      title,
      body: items.slice(0, 3).map((e) => e.name).join(", ") + ". Tap for your checklist.",
      // Push opens the manage page, which lists the same links (no single partner is the right target).
      url: `${manageUrl(w)}#trip`,
      tag: `trip-${w.id}`,
    },
    email: {
      subject: `${city} in ${daysUntil(trip.departAt)} days: your trip checklist`,
      html: emailShell(`${w.origin} to ${w.destination}, ${when}`, title, intro,
        items.map((e) => ({ label: e.name, detail: e.detail, url: e.url })), w),
    },
  };
}

// ---------------------------------------------------------------------------
// 2. "Was your flight delayed?" after the last flight
// ---------------------------------------------------------------------------
export function buildClaimPrompt(w: Watch, trip: Trip, origin: Place, dest: Place, claimUrl: string): Message | null {
  const out = eu261(origin, dest);
  const back = trip.returnAt ? eu261(dest, origin) : null;
  const covered = [out.covered, back?.covered].includes("yes") ? "yes" : [out.covered, back?.covered].includes("maybe") ? "maybe" : "no";
  if (covered === "no") return null;
  const amount = Math.max(out.amount, back?.amount ?? 0);
  const cur = origin.countryCode === "GB" ? "£" : "€";
  const title = "Was your flight delayed?";
  const intro =
    `If you arrived 3 or more hours late, or your flight was cancelled at short notice, EU rules may entitle you to up to ${cur}${amount} per passenger. ` +
    (covered === "maybe" ? "For flights into Europe this applies when the airline is European. " : "") +
    "Claims are possible for up to 3 years in most countries. Checking is free; the service only takes a fee if you get paid.";
  const button: Button = { text: "Check my flight", url: claimUrl };
  const when = trip.returnAt ? `${day(trip.departAt)} and ${day(trip.returnAt)}` : day(trip.departAt);

  return {
    telegram: {
      html: `<b>${title}</b>\n${escapeHtml(`${w.origin} to ${w.destination}, ${when}`)}\n\n${escapeHtml(intro)}\n\n` +
        `If everything was on time, ignore this message.\n\n<i>${AFFILIATE_NOTE}</i>\n<a href="${manageUrl(w)}">Turn off trip reminders</a>`,
      buttons: [button],
    },
    push: {
      title,
      body: `Arrived 3+ hours late? You may be owed up to ${cur}${amount}. Tap to check for free.`,
      url: claimUrl,
      tag: `claim-${w.id}`,
    },
    email: {
      subject: `Delayed on ${w.origin} to ${w.destination}? You may be owed up to ${cur}${amount}`,
      html: emailShell(`${w.origin} to ${w.destination}, ${when}`, title, `${intro} If everything was on time, ignore this email.`, [], w, button),
    },
  };
}

// ---------------------------------------------------------------------------
// Sending
// ---------------------------------------------------------------------------
async function deliver(w: Watch, m: Message): Promise<string[]> {
  const sent: string[] = [];
  if (w.telegram_chat_id) {
    try { await sendTelegram(w.telegram_chat_id, m.telegram.html, m.telegram.buttons); sent.push("telegram"); }
    catch (e) { console.error("reminder telegram", w.id, e); }
  }
  if (w.push_subscription && pushEnabled()) {
    try {
      const r = await sendPush(w.push_subscription, m.push);
      if (r === "gone") await db().from(T.watches).update({ push_subscription: null }).eq("id", w.id);
      else sent.push("push");
    } catch (e) { console.error("reminder push", w.id, e); }
  }
  if (w.email && w.email_confirmed && emailEnabled()) {
    try { await sendEmail(w.email, m.email.subject, m.email.html); sent.push("email"); }
    catch (e) { console.error("reminder email", w.id, e); }
  }
  return sent;
}

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const daysUntil = (iso: string) => Math.max(1, Math.round((Date.parse(iso.slice(0, 10)) - Date.parse(isoDay(Date.now()))) / 864e5));

/** AirHelp first (15% of its fee), Compensair as fallback when AirHelp is not connected. */
async function claimLink(): Promise<string | null> {
  const [airhelp, compensair] = await toPartnerLinks([links.airhelp(), links.compensair()], "below-claim");
  return airhelp ?? compensair;
}

/**
 * Send due checklists and claim prompts. Safe to run every hour: each is sent
 * once (reminder_sent_at / claim_prompt_sent_at), and only inside its window.
 */
export async function runReminders(limit = 25) {
  const now = Date.now();
  const result = { checklists: 0, claims: 0, skipped: 0, errors: 0 };

  // Checklist: departure between today+1 and today+CHECKLIST_DAYS_BEFORE.
  const { data: soon, error: e1 } = await db().from(T.watches).select("*")
    .eq("trip_reminders", true).is("reminder_sent_at", null)
    .gte("booked_depart_at", isoDay(now + 864e5)).lte("booked_depart_at", isoDay(now + CHECKLIST_DAYS_BEFORE * 864e5))
    .limit(limit);
  if (e1) throw e1;
  for (const w of (soon ?? []) as BookedWatch[]) {
    try {
      const trip: Trip = { departAt: w.booked_depart_at!, returnAt: w.booked_return_at };
      const { checkin, checkout } = stayDates(trip.departAt, trip.returnAt, w.nights_min);
      const t = await tripExtras(w.destination, w.origin, checkin, checkout, w.trip_type === "one_way", "checklist");
      const m = t.city ? buildChecklist(w, trip, t.city, t.extras) : null;
      // Mark as handled even when there is nothing to send, so we do not retry every hour.
      if (m) (await deliver(w, m)).length ? result.checklists++ : result.errors++;
      else result.skipped++;
      await db().from(T.watches).update({ reminder_sent_at: new Date().toISOString() }).eq("id", w.id);
    } catch (e) {
      console.error("checklist failed", w.id, e);
      result.errors++;
    }
  }

  // Claim prompt: last flight between CLAIM_WINDOW_DAYS and CLAIM_DAYS_AFTER days ago.
  // Uses coalesce(return, depart) via an OR filter on both columns.
  const from = isoDay(now - CLAIM_WINDOW_DAYS * 864e5), to = isoDay(now - CLAIM_DAYS_AFTER * 864e5);
  const { data: done, error: e2 } = await db().from(T.watches).select("*")
    .eq("trip_reminders", true).is("claim_prompt_sent_at", null).not("booked_depart_at", "is", null)
    .or(`and(booked_return_at.gte.${from},booked_return_at.lte.${to}),and(booked_return_at.is.null,booked_depart_at.gte.${from},booked_depart_at.lte.${to})`)
    .limit(limit);
  if (e2) throw e2;
  // Without a connected claim partner we leave the rows untouched, so they are sent once it is connected.
  const url = (done ?? []).length ? await claimLink() : null;
  for (const w of url ? ((done ?? []) as BookedWatch[]) : []) {
    try {
      const trip: Trip = { departAt: w.booked_depart_at!, returnAt: w.booked_return_at };
      const [origin, dest] = await Promise.all([place(w.origin), place(w.destination)]);
      const m = origin && dest ? buildClaimPrompt(w, trip, origin, dest, url!) : null;
      if (m) (await deliver(w, m)).length ? result.claims++ : result.errors++;
      else result.skipped++;
      await db().from(T.watches).update({ claim_prompt_sent_at: new Date().toISOString() }).eq("id", w.id);
    } catch (e) {
      console.error("claim prompt failed", w.id, e);
      result.errors++;
    }
  }
  return result;
}
