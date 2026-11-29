# Below: setup

Live: https://flybelow.vercel.app
Status: https://flybelow.vercel.app/setup

## Done
- Deployed on Vercel (project `below`)
- Database tables `fs_watches` and `fs_alerts` in your **postakt** Supabase project. Your free plan allows 2 active projects, so a new one was not possible. Only the app can read or write them.
- Hourly price check scheduled in Supabase (`pg_cron`)

## Add 3 keys, then redeploy
Vercel → `below` → Settings → Environment Variables (Production and Preview). Then Deployments → latest → Redeploy.

1. **Prices.** Sign up at travelpayouts.com → Profile → API token.
   `TRAVELPAYOUTS_TOKEN`. Optional: `TRAVELPAYOUTS_MARKER` (your partner ID, earns commission on bookings).
2. **Telegram.** In Telegram, message @BotFather → `/newbot`.
   `TELEGRAM_BOT_TOKEN` and `TELEGRAM_BOT_USERNAME` (without @). The app connects the bot itself within an hour.
3. **Auto-hold demo.** duffel.com → Developers → Access tokens → test token.
   `DUFFEL_TEST_TOKEN` (starts with `duffel_test_`).

Optional email alerts: `RESEND_API_KEY` and `EMAIL_FROM` (needs your own domain on resend.com).
