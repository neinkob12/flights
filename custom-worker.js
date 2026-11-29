// Cloudflare entry: the OpenNext app plus an hourly cron that runs the price check.
import handler from "./.open-next/worker.js";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

export default {
  fetch: handler.fetch,
  async scheduled(event, env, ctx) {
    const base = env.APP_URL || "https://traveltuesday2026.com";
    const req = new Request(`${base}/api/cron/check`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } });
    ctx.waitUntil(handler.fetch(req, env, ctx).then((r) => r.text()).then((t) => console.log("cron", t)));
  },
};
