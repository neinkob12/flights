"use client";
import { useCallback, useState } from "react";
import { PlaceInput } from "./PlaceInput";
import { AlertChannels } from "./AlertChannels";
import type { Channels } from "@/lib/channels";
import type { Stay } from "@/lib/stays";
import { Stays } from "./Stays";

const CURRENCIES = ["eur", "usd", "gbp", "chf", "cad", "aud", "pln", "sek", "nok", "dkk", "inr", "brl", "mxn", "try", "jpy"];

type Result = {
  id: string; manageUrl: string; manageToken: string; telegramUrl: string | null; underTarget: boolean;
  current: { price: number; bookingUrl: string; departAt: string; returnAt: string | null } | null;
  typical: number | null; city: string | null; stays: Stay[];
};

const iso = (d: Date) => d.toISOString().slice(0, 10);
const fmt = (n: number, c: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency: c.toUpperCase(), maximumFractionDigits: 0 }).format(n);

export function WatchForm({ channels, defaultCurrency = "eur" }: { channels: Channels; defaultCurrency?: string }) {
  const now = Date.now();
  const [reachable, setReachable] = useState(false);
  const onChannels = useCallback((v: boolean) => setReachable(v), []);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [tripType, setTripType] = useState<"return" | "one_way">("return");
  const [from, setFrom] = useState(iso(new Date(now + 14 * 864e5)));
  const [to, setTo] = useState(iso(new Date(now + 74 * 864e5)));
  const [nightsMin, setNightsMin] = useState("3");
  const [nightsMax, setNightsMax] = useState("10");
  const [direct, setDirect] = useState(false);
  const [maxPrice, setMaxPrice] = useState("");
  const [currency, setCurrency] = useState(defaultCurrency);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!origin || !destination) return setError("Choose both airports from the suggestions.");
    if (!maxPrice) return setError("Set the most you want to pay.");
    setBusy(true);
    try {
      const r = await fetch("/api/watches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin, destination, trip_type: tripType, depart_from: from, depart_to: to,
          nights_min: nightsMin, nights_max: nightsMax, direct_only: direct, max_price: maxPrice, currency }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Something went wrong.");
      setResult(j);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <div className="enter">
        <span className="badge on"><span className="dot" />Watching</span>
        <h2 style={{ marginTop: 16 }}>{origin} to {destination}</h2>
        <p className="caption" style={{ marginTop: 4 }}>Alert below {fmt(Number(maxPrice), currency)}</p>

        <div className="group" style={{ marginTop: 24 }}>
          <div className="row">
            <span className="label">Lowest now</span>
            <span className="value" style={{ color: "var(--ink-2)" }}>
              {result.current ? fmt(result.current.price, currency) : "No recent price yet"}
            </span>
          </div>
          {result.typical && (
            <div className="row">
              <span className="label">Usually</span>
              <span className="value" style={{ color: "var(--ink-2)" }}>
                <span>
                  {fmt(result.typical, currency)}
                  {result.current && result.current.price < result.typical * 0.95 && (
                    <span className="saving">{`, now ${Math.round((1 - result.current.price / result.typical) * 100)}% less`}</span>
                  )}
                </span>
              </span>
            </div>
          )}
          {result.current && (
            <div className="row">
              <span className="label">Status</span>
              <span className="value" style={{ color: "var(--ink-2)" }}>
                {result.underTarget ? "Already below your price" : "Waiting for a drop"}
              </span>
            </div>
          )}
        </div>

        {result.underTarget && result.current && (
          <div className="actions">
            <a className="btn" href={result.current.bookingUrl} target="_blank" rel="noopener">
              See flight from {fmt(result.current.price, currency)}
            </a>
          </div>
        )}

        <p className="section-label">Last step: how should we tell you?</p>
        <AlertChannels watchId={result.id} token={result.manageToken} channels={channels} telegramUrl={result.telegramUrl} onChange={onChannels} />
        <p className="caption" style={{ margin: "10px 16px 0" }}>
          {reachable ? "You are all set. We check every hour." : "Choose at least one, otherwise we cannot reach you."}
        </p>

        {reachable && <Stays city={result.city} stays={result.stays} />}

        <div className="actions">
          <button className="btn link" onClick={() => { setResult(null); setReachable(false); }}>Watch another flight</button>
        </div>
        <p className="caption" style={{ marginTop: 8 }}>
          Keep your <a href={result.manageUrl}>manage link</a> to change alerts, pause or stop.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="group">
        <div className="row"><span className="label">From</span><div className="value"><PlaceInput onChange={setOrigin} placeholder="City or airport" /></div></div>
        <div className="row"><span className="label">To</span><div className="value"><PlaceInput onChange={setDestination} placeholder="City or airport" /></div></div>
      </div>

      <div style={{ margin: "12px 0" }}>
        <div className="segmented" data-value={tripType} role="radiogroup" aria-label="Trip type">
          <span className="thumb" aria-hidden />
          <button type="button" role="radio" aria-checked={tripType === "return"} onClick={() => setTripType("return")}>Return</button>
          <button type="button" role="radio" aria-checked={tripType === "one_way"} onClick={() => setTripType("one_way")}>One way</button>
        </div>
      </div>

      <div className="group">
        <div className="row"><span className="label">Earliest</span><div className="value"><input type="date" value={from} min={iso(new Date())} onChange={(e) => setFrom(e.target.value)} /></div></div>
        <div className="row"><span className="label">Latest</span><div className="value"><input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></div></div>
        {tripType === "return" && (
          <div className="row">
            <span className="label">Nights</span>
            <div className="value">
              <input type="number" inputMode="numeric" min={1} max={60} value={nightsMin} onChange={(e) => setNightsMin(e.target.value)} style={{ width: 36 }} aria-label="Minimum nights" />
              <span className="sep">to</span>
              <input type="number" inputMode="numeric" min={1} max={60} value={nightsMax} onChange={(e) => setNightsMax(e.target.value)} style={{ width: 36 }} aria-label="Maximum nights" />
            </div>
          </div>
        )}
        <div className="row">
          <span className="label">Direct only</span>
          <div className="value"><label className="switch"><input type="checkbox" checked={direct} onChange={(e) => setDirect(e.target.checked)} aria-label="Direct flights only" /><span /></label></div>
        </div>
      </div>

      <p className="section-label">Your price</p>
      <div className="group">
        <div className="row">
          <span className="label">Max total</span>
          <div className="value">
            <input type="number" inputMode="numeric" min={1} placeholder="150" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Maximum price" />
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="Currency">
              {CURRENCIES.map((c) => <option key={c} value={c}>{c.toUpperCase()}</option>)}
            </select>
          </div>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="btn" disabled={busy}>{busy ? <span className="spinner" aria-label="Checking prices" /> : "Start watching"}</button>
      </div>
    </form>
  );
}
