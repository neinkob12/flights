import { sendEmail } from "./email";
import { appUrl } from "./env";
import { money } from "./format";
import type { Watch } from "./db";

export async function sendConfirmEmail(w: Watch, email: string) {
  const confirm = `${appUrl()}/api/confirm?id=${w.id}&t=${w.manage_token}`;
  await sendEmail(email, `Confirm alerts for ${w.origin} to ${w.destination}`, `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;color:#1d1d1f;font-size:15px;line-height:1.5">
      <h1 style="font-size:24px;font-weight:600;letter-spacing:-0.02em;margin:0 0 8px">Confirm your alerts</h1>
      <p style="color:#6e6e73;margin:0 0 24px">We will email you when ${w.origin} to ${w.destination} drops below ${money(Number(w.max_price), w.currency)}.</p>
      <a href="${confirm}" style="display:inline-block;background:#1d1d1f;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:500">Confirm</a>
      <p style="color:#a1a1a6;font-size:12px;margin:28px 0 0">Did not ask for this? Ignore this email and nothing happens.</p>
    </div>`);
}
