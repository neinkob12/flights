"use client";
import { useCallback, useEffect, useState } from "react";
import type { Channels } from "@/lib/channels";
import type { Stay } from "@/lib/stays";
import { AlertChannels } from "../AlertChannels";
import { Stays } from "../Stays";
import { Sheet } from "./Sheet";
import { PlaceSheet, type Place } from "./PlaceSheet";
import { DateSheet } from "./DateSheet";
import { type Leg, windowOf, legLabel } from "./dates";
import { CURRENCIES, detectCurrency, saveCurrency, money } from "./currency";
import { IconTakeoff, IconPin, IconCalendar, IconSwap, IconBack } from "./icons";

type Insight = {
  lowest: { price: number; departAt: string; returnAt: string | null; airline: string; transfers: number; destination: string; bookingUrl: string } | null;
  city: string | null; typical: number | null; low: number | null; high: number | null; samples: number;
  verdict: "low" | "typical" | "high" | null; presets: { good: number; great: number } | null;
};
type Created = { id: string; manageUrl: string; manageToken: string; telegramUrl: string | null; city: string | null; stays: Stay[] };

const VERDICT = { low: "Prices are low right now", typical: "Prices are typical right now", high: "Prices are high right now" };

export function FlightFlow({ channels }: { channels: Channels }) {
  const [step, setStep] = useState<"search" | "price" | "alerts">("search");
  const [tripType, setTripType] = useState<"return" | "one_way">("return");
  const [from, setFrom] = useState<Place | null>(null);
  const [to, setTo] = useState<Place | null>(null);
  const [out, setOut] = useState<Leg>({ date: null, flex: "3" });
  const [ret, setRet] = useState<Leg>({ date: null, flex: "3" });
  const [directOut, setDirectOut] = useState(false);
  const [directRet, setDirectRet] = useState(false);
  const [currency, setCurrency] = useState("eur");
  const [sheet, setSheet] = useState<null | "from" | "to" | "dates" | "currency">(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [insight, setInsight] = useState<Insight | null>(null);
  const [price, setPrice] = useState<number | null>(null);
  const [preset, setPreset] = useState<"good" | "great" | "custom">("good");
  const [created, setCreated] = useState<Created | null>(null);
  const [reachable, setReachable] = useState(false);
  const onChannels = useCallback((v: boolean) => setReachable(v), []);

  useEffect(() => { setCurrency(detectCurrency()); }, []);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);

  const outWin = windowOf(out);
  const retWin = windowOf(ret);
  const datesReady = !!outWin && (tripType === "one_way" || !!retWin);
  const ready = !!from && !!to && datesReady;

  const payload = () => ({
    origin: from?.code, destination: to?.code, trip_type: tripType,
    depart_from: outWin?.[0], depart_to: outWin?.[1],
    return_from: retWin?.[0], return_to: retWin?.[1],
    direct_only: directOut, direct_return: directRet, currency,
  });

  async function seePrices() {
    if (!ready) return setError(!from ? "Choose where you fly from." : !to ? "Choose where you want to go." : "Choose your dates.");
    setError(""); setBusy(true);
    try {
      const r = await fetch("/api/insight", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setInsight(j);
      const suggested = j.presets?.good ?? (j.lowest ? Math.round(j.lowest.price * 0.9) : null);
      setPrice(suggested); setPreset(j.presets ? "good" : "custom");
      setStep("price");
    } catch (e) { setError((e as Error).message || "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function createAlert() {
    if (!price || price <= 0) return setError("Set the price you want to pay.");
    setError(""); setBusy(true);
    try {
      const r = await fetch("/api/watches", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload(), max_price: price }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setCreated(j); setStep("alerts");
    } catch (e) { setError((e as Error).message || "Something went wrong."); }
    finally { setBusy(false); }
  }

  const routeText = `${from?.name ?? ""} to ${to?.code === "ANY" ? "anywhere" : to?.name ?? ""}`;
  const datesText = out.date ? `${legLabel(out)}${tripType === "return" && ret.date ? `  ·  back ${legLabel(ret)}` : ""}` : "";
  const directText = directOut || directRet ? ` · direct ${directOut && directRet ? "both ways" : directOut ? "outbound" : "return"}` : "";

  if (step === "price" && insight) {
    const l = insight.lowest;
    const pos = l && insight.low && insight.high ? Math.max(4, Math.min(96, ((l.price - insight.low * 0.8) / (insight.high * 1.2 - insight.low * 0.8)) * 100)) : 30;
    return (
      <div className="enter">
        <div className="stepbar">
          <button className="back" onClick={() => setStep("search")} aria-label="Back"><IconBack /></button>
          <div className="dots"><i className="on" /><i className="on" /><i /></div>
        </div>
        <div className="card trip-pill">
          <div><div className="r">{routeText}</div><div className="d">{datesText}{directText}</div></div>
          <button className="btn ghost small" onClick={() => setStep("search")}>Edit</button>
        </div>

        <div className="card insight" style={{ marginTop: 12 }}>
          {l ? (
            <>
              <div className="stat-label">Lowest price right now{to?.code === "ANY" && insight.city ? `, to ${insight.city}` : ""}</div>
              <div className="big" style={{ margin: "4px 0 10px" }}>{money(l.price, currency)}</div>
              {insight.verdict && <span className={`verdict ${insight.verdict}`}>{VERDICT[insight.verdict]}</span>}
              {insight.low && insight.high && (
                <>
                  <div className="range"><i style={{ left: `${pos}%` }} /></div>
                  <div className="range-labels"><span>{money(insight.low, currency)}</span><span>Usual {money(insight.typical!, currency)}</span><span>{money(insight.high, currency)}</span></div>
                </>
              )}
              <p className="note" style={{ margin: "12px 0 0" }}>From recent searches for your dates. The final price is confirmed on the booking page.</p>
            </>
          ) : (
            <>
              <div className="stat-label">No recent prices for this exact trip yet</div>
              <p className="note" style={{ margin: "6px 0 0" }}>Set the price you would pay. We check every hour and tell you when a fare shows up below it.</p>
            </>
          )}
        </div>

        <p className="section-title">Alert me when it drops below</p>
        {insight.presets && (
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <button className="preset" aria-pressed={preset === "good"} onClick={() => { setPreset("good"); setPrice(insight.presets!.good); }}>
              <div className="t">Good deal</div><div className="p">{money(insight.presets.good, currency)}</div>
            </button>
            <button className="preset" aria-pressed={preset === "great"} onClick={() => { setPreset("great"); setPrice(insight.presets!.great); }}>
              <div className="t">Great deal</div><div className="p">{money(insight.presets.great, currency)}</div>
            </button>
            <button className="preset" aria-pressed={preset === "custom"} onClick={() => setPreset("custom")}>
              <div className="t">Your price</div><div className="p">{preset === "custom" && price ? money(price, currency) : "Set"}</div>
            </button>
          </div>
        )}
        {preset === "custom" && (
          <label className="custom-price">
            <span className="muted" style={{ fontWeight: 800 }}>{currency.toUpperCase()}</span>
            <input type="number" inputMode="numeric" autoFocus placeholder="e.g. 80" value={price ?? ""} onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : null)} />
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <div className="stack" style={{ marginTop: 14 }}>
          <button className="btn" disabled={busy || !price} onClick={createAlert}>{busy ? <span className="spinner" /> : price ? `Set alert at ${money(price, currency)}` : "Set alert"}</button>
          {l && <a className="btn secondary" href={l.bookingUrl} target="_blank" rel="noopener sponsored">See this flight from {money(l.price, currency)}</a>}
        </div>
      </div>
    );
  }

  if (step === "alerts" && created) {
    return (
      <div className="enter">
        <div className="stepbar">
          <div className="dots"><i className="on" /><i className="on" /><i className="on" /></div>
        </div>
        <span className="badge"><span className="dot" />Alert created</span>
        <h2 style={{ marginTop: 10 }}>How should we tell you?</h2>
        <p className="caption" style={{ margin: "4px 0 14px" }}>Pick at least one. We message you when {routeText.toLowerCase().startsWith("from") ? "it" : "the price"} drops below {money(price!, currency)}.</p>
        <AlertChannels watchId={created.id} token={created.manageToken} channels={channels} telegramUrl={created.telegramUrl} onChange={onChannels} />
        {reachable ? (
          <>
            <p className="note" style={{ color: "var(--good)", fontWeight: 700 }}>You are all set. We check every hour.</p>
            <Stays city={created.city} stays={created.stays} />
          </>
        ) : <p className="note">Without one of these we cannot reach you.</p>}
        <div className="stack" style={{ marginTop: 18 }}>
          <button className="btn ghost" onClick={() => { setStep("search"); setCreated(null); setReachable(false); }}>Watch another trip</button>
          <p className="note" style={{ textAlign: "center" }}>Change or stop this alert any time with your <a href={created.manageUrl}>manage link</a>.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "12px 0 10px" }}>
        <div className="seg">
          <button aria-pressed={tripType === "return"} onClick={() => setTripType("return")}>Return</button>
          <button aria-pressed={tripType === "one_way"} onClick={() => setTripType("one_way")}>One way</button>
        </div>
        <button className="currency-btn" onClick={() => setSheet("currency")} aria-label="Currency">{currency.toUpperCase()}</button>
      </div>

      <div className="card rows">
        <button className="rowbtn" onClick={() => setSheet("from")}>
          <span className="ico"><IconTakeoff /></span>
          <span className="txt"><div className="label-sm">From</div><div className={from ? "v" : "v ph"}>{from ? <>{from.name} <span className="muted">{from.code}</span></> : "Where from?"}</div></span>
        </button>
        <button className="swap" aria-label="Swap" onClick={() => { if (to?.code !== "ANY") { setFrom(to); setTo(from); } }}><IconSwap /></button>
        <button className="rowbtn" onClick={() => setSheet("to")}>
          <span className="ico"><IconPin /></span>
          <span className="txt"><div className="label-sm">To</div><div className={to ? "v" : "v ph"}>{to ? (to.code === "ANY" ? "Anywhere" : <>{to.name} <span className="muted">{to.code}</span></>) : "Where to? Or anywhere"}</div></span>
        </button>
        <button className="rowbtn" onClick={() => setSheet("dates")}>
          <span className="ico"><IconCalendar /></span>
          <span className="txt">
            <div className="label-sm">{tripType === "return" ? "Departure and return" : "Departure"}</div>
            <div className={out.date ? "v" : "v ph"}>{out.date ? legLabel(out) : "When?"}</div>
            {tripType === "return" && ret.date && <div className="s">Back {legLabel(ret)}</div>}
          </span>
        </button>
      </div>

      <div className="chips" style={{ marginTop: 12 }}>
        <button className="chip" aria-pressed={directOut} onClick={() => setDirectOut(!directOut)}><span className="tick" />Direct outbound</button>
        {tripType === "return" && <button className="chip" aria-pressed={directRet} onClick={() => setDirectRet(!directRet)}><span className="tick" />Direct return</button>}
      </div>

      {error && <p className="error">{error}</p>}
      <div style={{ marginTop: 16 }}>
        <button className="btn" onClick={seePrices} disabled={busy}>{busy ? <span className="spinner" /> : "See prices"}</button>
      </div>

      {sheet === "from" && <PlaceSheet title="Flying from" onClose={() => setSheet(null)} onPick={(p) => { setFrom(p); setSheet(to ? null : "to"); }} />}
      {sheet === "to" && <PlaceSheet title="Going to" anywhere onClose={() => setSheet(null)} onPick={(p) => { setTo(p); setSheet(out.date ? null : "dates"); }} />}
      {sheet === "dates" && (
        <DateSheet tripType={tripType} origin={from?.code ?? null} destination={to?.code ?? null} currency={currency}
          out={out} ret={ret} onClose={() => setSheet(null)} onApply={(o, r) => { setOut(o); setRet(r); setSheet(null); }} />
      )}
      {sheet === "currency" && (
        <Sheet title="Currency" onClose={() => setSheet(null)}>
          <div className="chips">
            {CURRENCIES.map((c) => (
              <button key={c} className="chip" aria-pressed={c === currency} onClick={() => { setCurrency(c); saveCurrency(c); setSheet(null); }}>{c.toUpperCase()}</button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
