import { emailEnabled } from "./email";
import { pushEnabled } from "./push";

export type Channels = { telegram: boolean; push: boolean; email: boolean; vapidPublicKey: string | null };

export function channels(): Channels {
  return {
    telegram: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_BOT_USERNAME),
    push: pushEnabled(),
    email: emailEnabled(),
    vapidPublicKey: process.env.VAPID_PUBLIC_KEY ?? null,
  };
}
