import { db, type Watch, T } from "@/lib/db";
import { money } from "@/lib/format";
import { telegramStartLink } from "@/lib/telegram";
import { ManageButtons } from "./ManageButtons";

export const dynamic = "force-dynamic";

export default async function ManagePage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ t?: string; confirmed?: string }>;
}) {
  const { id } = await params;
  const { t, confirmed } = await searchParams;
  const { data } = t ? await db().from(T.watches).select("*").eq("id", id).eq("manage_token", t).maybeSingle() : { data: null };
  const w = data as Watch | null;
  if (!w) {
    return (
      <section className="hero">
        <h2>Watch not found</h2>
        <p className="caption" style={{ marginTop: 8 }}>Check that you opened the full manage link.</p>
      </section>
    );
  }

  const dates = `${w.depart_from} to ${w.depart_to}`;
  return (
    <section className="hero enter">
      <span className={w.active ? "badge on" : "badge"}><span className="dot" />{w.active ? "Watching" : "Paused"}</span>
      <h1 style={{ marginTop: 16 }}>{w.origin} to {w.destination}</h1>

      <div style={{ marginTop: 32 }}>
        <div className="stat-label">Alert below</div>
        <div className="stat">{money(Number(w.max_price), w.currency)}</div>
      </div>

      <div className="group" style={{ marginTop: 28 }}>
        <div className="row"><span className="label">Trip</span><span className="value caption">{w.trip_type === "return" ? "Return" : "One way"}{w.direct_only ? ", direct" : ""}</span></div>
        <div className="row"><span className="label">Leaving</span><span className="value caption">{dates}</span></div>
        {w.trip_type === "return" && w.nights_min && <div className="row"><span className="label">Nights</span><span className="value caption">{w.nights_min} to {w.nights_max ?? "any"}</span></div>}
        <div className="row"><span className="label">Lowest seen</span><span className="value caption">{w.last_price != null ? money(Number(w.last_price), w.currency) : "Not checked yet"}</span></div>
      </div>

      <p className="section-label">Alerts</p>
      <div className="group">
        <div className="row"><span className="label">Telegram</span><span className="value caption">{w.telegram_chat_id ? "Connected" : "Not connected"}</span></div>
        {w.email && <div className="row"><span className="label">Email</span><span className="value caption">{w.email_confirmed || confirmed ? "Confirmed" : "Waiting for confirmation"}</span></div>}
      </div>

      <div className="actions">
        {!w.telegram_chat_id && process.env.TELEGRAM_BOT_USERNAME && (
          <a className="btn" href={telegramStartLink(w.id, w.manage_token)} target="_blank" rel="noopener">Connect Telegram</a>
        )}
        <ManageButtons id={w.id} token={w.manage_token} active={w.active} />
      </div>
    </section>
  );
}
