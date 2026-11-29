import webpush from "web-push";

export const pushEnabled = () => Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);

let configured = false;
function setup() {
  if (configured) return;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || process.env.APP_URL || "https://flybelow.vercel.app",
    process.env.VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  configured = true;
}

export type PushPayload = { title: string; body: string; url: string; tag?: string };

/** Returns "sent", or "gone" when the browser unsubscribed (caller should clear it). */
export async function sendPush(sub: PushSubscriptionJSON, payload: PushPayload): Promise<"sent" | "gone"> {
  setup();
  try {
    await webpush.sendNotification(sub as webpush.PushSubscription, JSON.stringify(payload), { TTL: 6 * 3600, urgency: "high" });
    return "sent";
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode;
    if (code === 404 || code === 410) return "gone";
    throw e;
  }
}
