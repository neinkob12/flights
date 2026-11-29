import { db, type Watch, T } from "./db";
import { cheapestFare, type Fare } from "./prices";
import { sendTelegram } from "./telegram";
import { sendEmail, emailEnabled } from "./email";
import { sendPush, pushEnabled } from "./push";
import { appUrl } from "./env";
import { money, day, escapeHtml, LOCK_TIPS } from "./format";

const REALERT_DROP = 0.97;          // re-alert if price drops another 3%
const REALERT_AFTER_MS = 24 * 3600e3; // or once a day while it stays under target

export function shouldAlert(w: Watch, fare: Fare): boolean {
  if (fare.price > Number(w.max_price)) return false;
  if (w.last_alert_price == null || !w.last_alert_at) return true;
  if (fare.price <= Number(w.last_alert_price) * REALERT_DROP) return true;
  return Date.now() - Date.parse(w.last_alert_at) > REALERT_AFTER_MS;
}

function route(w: Watch) {
  return `${w.origin} to ${w.destination}`;
}

export async function alertWatch(w: Watch, fare: Fare): Promise<string[]> {
  const channels: string[] = [];
  const manage = `${appUrl()}/w/${w.id}?t=${w.manage_token}`;
  const when = fare.returnAt ? `${day(fare.departAt)} – ${day(fare.returnAt)}` : day(fare.departAt);
  const stops = fare.transfers === 0 ? "direct" : `${fare.transfers} stop${fare.transfers > 1 ? "s" : ""}`;
  const price = money(fare.price, w.currency);

  if (w.telegram_chat_id) {
    const text =
      `<b>${escapeHtml(route(w))} is ${price}</b>\n` +
      `${when}, ${escapeHtml(fare.airline)}, ${stops}\n` +
      `Below your ${money(Number(w.max_price), w.currency)} limit.\n\n` +
      LOCK_TIPS.join("\n\n") +
      `\n\n<a href="${manage}">Manage this watch</a>`;
    try {
      await sendTelegram(w.telegram_chat_id, text, { text: `Book for ${price}`, url: fare.bookingUrl });
      channels.push("telegram");
    } catch (e) {
      console.error("telegram failed", w.id, e);
    }
  }

  if (w.push_subscription && pushEnabled()) {
    try {
      const r = await sendPush(w.push_subscription, {
        title: `${route(w)} is ${price}`,
        body: `${when}, ${fare.airline}, ${stops}. Tap to book.`,
        url: fare.bookingUrl,
        tag: `watch-${w.id}`,
      });
      if (r === "gone") await db().from(T.watches).update({ push_subscription: null }).eq("id", w.id);
      else channels.push("push");
    } catch (e) {
      console.error("push failed", w.id, e);
    }
  }

  if (w.email && w.email_confirmed && emailEnabled()) {
    const html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;color:#1d1d1f;font-size:15px;line-height:1.5">
        <p style="color:#6e6e73;margin:0 0 4px">${escapeHtml(route(w))}</p>
        <h1 style="font-size:32px;font-weight:600;letter-spacing:-0.03em;margin:0 0 4px">${price}</h1>
        <p style="color:#6e6e73;margin:0 0 24px">${when}, ${escapeHtml(fare.airline)}, ${stops}</p>
        <a href="${fare.bookingUrl}" style="display:inline-block;background:#1d1d1f;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:500">Book for ${price}</a>
        <p style="color:#6e6e73;font-size:13px;margin:28px 0 0">${LOCK_TIPS.join("<br><br>")}</p>
        <p style="color:#a1a1a6;font-size:12px;margin:28px 0 0"><a href="${manage}" style="color:#a1a1a6">Manage or stop this watch</a></p>
      </div>`;
    try {
      await sendEmail(w.email, `${route(w)} is ${price}`, html);
      channels.push("email");
    } catch (e) {
      console.error("email failed", w.id, e);
    }
  }
  return channels;
}

/** Check a batch of active watches, oldest-checked first. */
export async function runCheck(limit = 40, budgetMs = 50_000) {
  const started = Date.now();
  const { data, error } = await db()
    .from(T.watches)
    .select("*")
    .eq("active", true)
    .order("last_checked_at", { ascending: true, nullsFirst: true })
    .limit(limit);
  if (error) throw error;

  const today = new Date().toISOString().slice(0, 10);
  const result = { checked: 0, alerted: 0, expired: 0, errors: 0 };

  for (const w of (data ?? []) as Watch[]) {
    if (Date.now() - started > budgetMs) break;
    if (w.depart_to < today) {
      await db().from(T.watches).update({ active: false }).eq("id", w.id);
      result.expired++;
      continue;
    }
    try {
      const from = w.depart_from < today ? today : w.depart_from;
      const fare = await cheapestFare({ ...w, depart_from: from });
      const patch: Partial<Watch> = { last_checked_at: new Date().toISOString(), last_price: fare?.price ?? null };
      if (fare && shouldAlert(w, fare)) {
        const channels = await alertWatch(w, fare);
        if (channels.length) {
          patch.last_alert_price = fare.price;
          patch.last_alert_at = new Date().toISOString();
          await db().from(T.alerts).insert({
            watch_id: w.id, price: fare.price, depart_at: fare.departAt, return_at: fare.returnAt,
            airline: fare.airline, link: fare.bookingUrl, channels,
          });
          result.alerted++;
        }
      }
      await db().from(T.watches).update(patch).eq("id", w.id);
      result.checked++;
    } catch (e) {
      console.error("check failed", w.id, e);
      result.errors++;
    }
  }
  return result;
}
