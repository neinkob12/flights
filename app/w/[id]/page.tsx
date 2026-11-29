import { db, type Watch, T } from "@/lib/db";
import { money } from "@/lib/format";
import { telegramStartLink } from "@/lib/telegram";
import { ManageButtons } from "./ManageButtons";
import { AlertChannels } from "@/components/AlertChannels";
import { channels } from "@/lib/channels";
import { Sparkline } from "@/components/Sparkline";
import { Stays } from "@/components/Stays";
import { stayLinks, stayDates } from "@/lib/stays";
import { savingText } from "@/lib/check";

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
  const { data: hist } = await db().from(T.history).select("price, checked_at").eq("watch_id", w.id).order("checked_at", { ascending: true }).limit(500);
  const points = (hist ?? []).map((h) => Number(h.price));
  const { data: lastAlert } = await db().from(T.alerts).select("depart_at, return_at").eq("watch_id", w.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const sd = lastAlert?.depart_at ? stayDates(lastAlert.depart_at, lastAlert.return_at, w.nights_min) : stayDates(w.depart_from, null, w.nights_min ?? 3);
  const { stays } = await stayLinks(w.destination, w.origin, sd.checkin, sd.checkout, w.trip_type === "one_way");
  const typical = w.typical_price != null ? Number(w.typical_price) : null;
  const saving = w.last_price != null ? savingText(Number(w.last_price), typical) : null;
  return (
    <section className="hero enter">
      <span className={w.active ? "badge on" : "badge"}><span className="dot" />{w.active ? "Watching" : "Paused"}</span>
      <h1 style={{ marginTop: 16 }}>{w.origin} to {w.destination}</h1>

      <div style={{ marginTop: 32 }}>
        <div className="stat-label">Alert below</div>
        <div className="stat">{money(Number(w.max_price), w.currency)}</div>
      </div>

      {points.length >= 2 && (
        <div style={{ marginTop: 24 }}>
          <Sparkline points={points} limit={Number(w.max_price)} typical={typical} />
          <p className="caption" style={{ marginTop: 6 }}>Lowest price per check. Dashed line is your limit.</p>
        </div>
      )}

      <div className="group" style={{ marginTop: 28 }}>
        <div className="row"><span className="label">Trip</span><span className="value caption">{w.trip_type === "return" ? "Return" : "One way"}{w.direct_only ? ", direct" : ""}</span></div>
        <div className="row"><span className="label">Leaving</span><span className="value caption">{dates}</span></div>
        {w.trip_type === "return" && w.nights_min && <div className="row"><span className="label">Nights</span><span className="value caption">{w.nights_min} to {w.nights_max ?? "any"}</span></div>}
        <div className="row"><span className="label">Lowest now</span><span className="value caption"><span>{w.last_price != null ? money(Number(w.last_price), w.currency) : "Not checked yet"}{saving && <span className="saving">{`, ${saving}`}</span>}</span></span></div>
        {typical != null && <div className="row"><span className="label">Usually</span><span className="value caption">{money(typical, w.currency)}</span></div>}
      </div>

      <p className="section-label">Alerts</p>
      <AlertChannels watchId={w.id} token={w.manage_token} channels={channels()}
        telegramUrl={process.env.TELEGRAM_BOT_USERNAME ? telegramStartLink(w.id, w.manage_token) : null}
        connected={{ telegram: Boolean(w.telegram_chat_id), push: Boolean(w.push_subscription), email: w.email && (w.email_confirmed || confirmed) ? w.email : null }} />

      <Stays city={w.destination_name} stays={stays} />

      <div className="actions">
        <ManageButtons id={w.id} token={w.manage_token} active={w.active} />
      </div>
    </section>
  );
}
