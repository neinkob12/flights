"use client";
import { useState } from "react";

type Held = { status: "held"; bookingReference: string; price: string; currency: string; airline: string; flight: string;
  departingAt: string; payBy: string | null; priceGuaranteedUntil: string | null; offersScanned: number };
type NoMatch = { status: "no_match"; cheapest: { price: string; currency: string; holdable: boolean } | null; offersScanned: number };
type Step = { text: string; state: "active" | "done" | "fail" };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const inDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const fmt = (a: string, c: string) => new Intl.NumberFormat("en", { style: "currency", currency: c }).format(Number(a));
const when = (iso: string) => new Date(iso).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" });

export function AutoHoldDemo() {
  const [origin, setOrigin] = useState("LHR");
  const [destination, setDestination] = useState("JFK");
  const [date, setDate] = useState(inDays(30));
  const [maxPrice, setMaxPrice] = useState("900");
  const [steps, setSteps] = useState<Step[]>([]);
  const [busy, setBusy] = useState(false);
  const [held, setHeld] = useState<Held | null>(null);

  const push = (text: string) => setSteps((s) => [...s.map((x) => (x.state === "active" ? { ...x, state: "done" as const } : x)), { text, state: "active" }]);
  const finish = (state: "done" | "fail") => setSteps((s) => s.map((x, i) => (i === s.length - 1 ? { ...x, state } : x)));

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setHeld(null); setSteps([]);
    push("Searching airline offers");
    try {
      const r = await fetch("/api/demo/hold", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: origin.toUpperCase(), destination: destination.toUpperCase(), date, maxPrice }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      await sleep(300);
      push(`${j.offersScanned} offers compared`);
      await sleep(400);
      if (j.status === "no_match") {
        const n = j as NoMatch;
        push(n.cheapest ? `Lowest is ${fmt(n.cheapest.price, n.cheapest.currency)}, above your price` : "No flights that day");
        finish("fail");
      } else {
        const h = j as Held;
        push(`${fmt(h.price, h.currency)} on ${h.airline}, below your price`);
        await sleep(400);
        push("Reserving seat");
        await sleep(500);
        finish("done");
        setHeld(h);
      }
    } catch (err) {
      push((err as Error).message);
      finish("fail");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form onSubmit={run}>
        <div className="group">
          <div className="row"><span className="label">From</span><div className="value"><input value={origin} maxLength={3} onChange={(e) => setOrigin(e.target.value.toUpperCase())} /></div></div>
          <div className="row"><span className="label">To</span><div className="value"><input value={destination} maxLength={3} onChange={(e) => setDestination(e.target.value.toUpperCase())} /></div></div>
          <div className="row"><span className="label">Date</span><div className="value"><input type="date" value={date} min={inDays(2)} onChange={(e) => setDate(e.target.value)} /></div></div>
          <div className="row"><span className="label">Max total</span><div className="value"><input type="number" inputMode="numeric" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} /></div></div>
        </div>
        <div className="actions">
          <button className="btn" disabled={busy}>{busy ? <span className="spinner" aria-label="Working" /> : "Find and hold"}</button>
        </div>
      </form>

      {steps.length > 0 && (
        <ol className="progress" aria-live="polite">
          {steps.map((s, i) => (
            <li key={i} className={s.state === "done" ? "done" : ""}>
              <span className="mark">{s.state === "active" ? <span className="spinner" /> : s.state === "done" ? <span className="check" /> : <span className="fail" />}</span>
              {s.text}
            </li>
          ))}
        </ol>
      )}

      {held && (
        <div className="ticket">
          <span className="badge on"><span className="dot" />Seat reserved</span>
          <div className="stat-label" style={{ marginTop: 20 }}>Booking reference</div>
          <div className="pnr">{held.bookingReference}</div>
          <dl>
            <dt>Price</dt><dd>{fmt(held.price, held.currency)}</dd>
            <dt>Flight</dt><dd>{held.airline} {held.flight}</dd>
            <dt>Departs</dt><dd>{when(held.departingAt)}</dd>
            {held.payBy && (<><dt>Pay by</dt><dd>{when(held.payBy)}</dd></>)}
          </dl>
          <p className="caption" style={{ marginTop: 20, marginBottom: 0 }}>Test mode. Not paid by the deadline, the seat is released automatically.</p>
        </div>
      )}
    </div>
  );
}
