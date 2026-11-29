"use client";
import { useEffect, useMemo, useState } from "react";
import { Sheet } from "./Sheet";
import { IconLeft, IconRight } from "./icons";
import { FLEX_OPTIONS, type Leg, iso, parse, todayIso, windowOf, short } from "./dates";

type Props = {
  tripType: "return" | "one_way";
  origin: string | null; destination: string | null; currency: string;
  out: Leg; ret: Leg;
  onApply: (out: Leg, ret: Leg) => void; onClose: () => void;
  labels?: { title: string; a: string; b: string; noFlex?: boolean };
};

const WD = ["M", "T", "W", "T", "F", "S", "S"];

function useMonthPrices(origin: string | null, destination: string | null, month: string, currency: string) {
  const [prices, setPrices] = useState<Record<string, number>>({});
  useEffect(() => {
    setPrices({});
    if (!origin) return;
    const q = new URLSearchParams({ origin, month, currency, ...(destination && destination !== "ANY" ? { destination } : {}) });
    let live = true;
    fetch(`/api/calendar?${q}`).then((r) => r.json()).then((j) => { if (live) setPrices(j.prices ?? {}); }).catch(() => {});
    return () => { live = false; };
  }, [origin, destination, month, currency]);
  return prices;
}

export function DateSheet({ tripType, origin, destination, currency, out: out0, ret: ret0, onApply, onClose, labels }: Props) {
  const [out, setOut] = useState<Leg>(out0);
  const [ret, setRet] = useState<Leg>(ret0);
  const [leg, setLeg] = useState<"out" | "ret">("out");
  const cur = leg === "out" ? out : ret;
  const setCur = leg === "out" ? setOut : setRet;

  const start = cur.date ?? (leg === "ret" && out.date ? out.date : todayIso());
  const [month, setMonth] = useState(start.slice(0, 7));
  useEffect(() => { const d = (leg === "out" ? out.date : ret.date ?? out.date); if (d) setMonth(d.slice(0, 7)); }, [leg]); // eslint-disable-line react-hooks/exhaustive-deps

  // Return leg prices are the reverse direction.
  const prices = useMonthPrices(
    leg === "out" ? origin : destination === "ANY" ? null : destination,
    leg === "out" ? destination : origin,
    month, currency,
  );
  const minPrice = useMemo(() => { const v = Object.values(prices); return v.length ? Math.min(...v) : null; }, [prices]);

  const first = parse(`${month}-01`);
  const offset = (first.getDay() + 6) % 7;
  const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const today = todayIso();
  const minDate = leg === "ret" && out.date ? out.date : today;
  const win = windowOf(cur);
  const other = leg === "out" ? ret.date : out.date;
  const monthName = first.toLocaleDateString("en", { month: "long", year: "numeric" });
  const shift = (n: number) => { const d = new Date(first); d.setMonth(d.getMonth() + n); setMonth(iso(d).slice(0, 7)); };
  const canPrev = month > today.slice(0, 7);

  function pick(d: string) {
    setCur({ ...cur, date: d });
    if (leg === "out") {
      if (ret.date && ret.date < d) setRet({ ...ret, date: null });
      if (tripType === "return") setTimeout(() => setLeg("ret"), 180);
    }
  }

  const ready = !!out.date && (tripType === "one_way" || !!ret.date);
  return (
    <Sheet title={labels?.title ?? "When do you want to fly?"} onClose={onClose}
      footer={<button className="btn" disabled={!ready} onClick={() => onApply(out, ret)}>{ready ? "Apply dates" : tripType === "return" && out.date ? `Choose ${(labels?.b ?? "your return").toLowerCase()}` : `Choose ${(labels?.a ?? "your departure").toLowerCase()}`}</button>}>
      {tripType === "return" && (
        <div className="leg-tabs" role="tablist">
          <button role="tab" aria-selected={leg === "out"} onClick={() => setLeg("out")}>
            <div className="k">{labels?.a ?? "Departure"}</div><div className="d">{out.date ? short(out.date) : "Choose"}</div>
          </button>
          <button role="tab" aria-selected={leg === "ret"} onClick={() => setLeg("ret")}>
            <div className="k">{labels?.b ?? "Return"}</div><div className="d">{ret.date ? short(ret.date) : "Choose"}</div>
          </button>
        </div>
      )}
      <div className="cal-nav">
        <button onClick={() => shift(-1)} disabled={!canPrev} aria-label="Previous month"><IconLeft /></button>
        <b>{monthName}</b>
        <button onClick={() => shift(1)} aria-label="Next month"><IconRight /></button>
      </div>
      <div className="cal-grid">
        {WD.map((d, i) => <span key={i} className="wd">{d}</span>)}
        {Array.from({ length: offset }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: daysIn }, (_, i) => {
          const d = `${month}-${String(i + 1).padStart(2, "0")}`;
          const p = prices[d];
          const inWin = win && d >= win[0] && d <= win[1] && d !== cur.date;
          const cls = ["day",
            p != null && minPrice != null && p <= minPrice * 1.1 ? "low" : "",
            d === cur.date ? "sel" : "",
            inWin ? "flex" : "", inWin && d === win![0] ? "flex-start" : "", inWin && d === win![1] ? "flex-end" : "",
            d === other ? "other" : ""].join(" ");
          return (
            <button key={d} className={cls} disabled={d < minDate} onClick={() => pick(d)}>
              {i + 1}
              <small>{p != null ? new Intl.NumberFormat("en", { style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: 0, notation: p >= 10000 ? "compact" : "standard" }).format(p) : " "}</small>
            </button>
          );
        })}
      </div>
      {origin && <div className="cal-legend"><span><i />Cheapest days</span><span className="muted">One-way prices from recent searches</span></div>}
      {!labels?.noFlex && <div className="flex-row">
        <span className="label-sm">{leg === "out" ? "How flexible is your departure?" : "How flexible is your return?"}</span>
        <div className="chips">
          {FLEX_OPTIONS.map((o) => (
            <button key={o.v} className="chip" aria-pressed={cur.flex === o.v} onClick={() => setCur({ ...cur, flex: o.v })}>{o.label}</button>
          ))}
        </div>
      </div>}
    </Sheet>
  );
}
