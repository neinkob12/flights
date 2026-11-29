# Below: setup

Live: https://traveltuesday2026.com (Cloudflare Workers)
Old: https://flybelow.vercel.app (Vercel, to be switched off)
Status: /setup

## Hosting
- Cloudflare Worker `below`, builds automatically from GitHub branch `claude/practical-fermi-9xq4h6`
- Public settings live in `wrangler.jsonc` (vars). Secrets live in Cloudflare: Workers & Pages → below → Settings → Variables and Secrets
- Database: Supabase project `postakt`, tables `fs_watches`, `fs_alerts`, `fs_price_history`
- Hourly price check: Supabase `pg_cron` job `below-check` calls `/api/cron/check`

## Secrets in Cloudflare
FS_DB_SECRET, CRON_SECRET, TELEGRAM_WEBHOOK_SECRET, VAPID_PRIVATE_KEY,
TRAVELPAYOUTS_TOKEN, TELEGRAM_BOT_TOKEN, TELEGRAM_BOT_USERNAME.
Later for email: RESEND_API_KEY (EMAIL_FROM goes into wrangler.jsonc vars).
