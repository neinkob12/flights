"use client";
import { useEffect, useRef, useState } from "react";
import { Sheet } from "./Sheet";

export type Place = { code: string; name: string; sub: string };
type ApiPlace = { code: string; label: string };

const POPULAR_FROM: Place[] = [
  { code: "BER", name: "Berlin", sub: "Germany" }, { code: "MUC", name: "Munich", sub: "Germany" },
  { code: "FRA", name: "Frankfurt", sub: "Germany" }, { code: "HAM", name: "Hamburg", sub: "Germany" },
  { code: "LON", name: "London", sub: "United Kingdom" }, { code: "NYC", name: "New York", sub: "United States" },
];
const POPULAR_TO: Place[] = [
  { code: "LIS", name: "Lisbon", sub: "Portugal" }, { code: "BCN", name: "Barcelona", sub: "Spain" },
  { code: "ROM", name: "Rome", sub: "Italy" }, { code: "BKK", name: "Bangkok", sub: "Thailand" },
  { code: "NYC", name: "New York", sub: "United States" }, { code: "PMI", name: "Mallorca", sub: "Spain" },
];

const toPlace = (p: ApiPlace): Place => {
  const [name, ...rest] = p.label.replace(" (all airports)", "").split(",");
  return { code: p.code, name: name.trim(), sub: rest.join(",").trim() };
};

export function PlaceSheet({ title, anywhere, onPick, onClose }: {
  title: string; anywhere?: boolean; onPick: (p: Place) => void; onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Place[] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    if (q.trim().length < 2) { setItems(null); return; }
    timer.current = setTimeout(async () => {
      const r: ApiPlace[] = await fetch(`/api/places?term=${encodeURIComponent(q.trim())}`).then((r) => r.json()).catch(() => []);
      setItems(r.map(toPlace));
    }, 150);
  }, [q]);

  const list = items ?? (anywhere ? POPULAR_TO : POPULAR_FROM);
  return (
    <Sheet title={title} onClose={onClose}>
      <input className="search-input" autoFocus placeholder="City or airport" value={q} onChange={(e) => setQ(e.target.value)} spellCheck={false} autoComplete="off" />
      <ul className="place-list">
        {anywhere && !items && (
          <li><button onClick={() => onPick({ code: "ANY", name: "Anywhere", sub: "Cheapest places from your airport" })}>
            <span className="code any">ANY</span>
            <span><div className="nm">Anywhere</div><div className="sub">Get alerted for the cheapest destinations</div></span>
          </button></li>
        )}
        {!items && <li className="label-sm" style={{ padding: "12px 4px 4px" }}>Popular</li>}
        {list.map((p) => (
          <li key={p.code + p.name}><button onClick={() => onPick(p)}>
            <span className="code">{p.code}</span>
            <span><div className="nm">{p.name}</div><div className="sub">{p.sub}</div></span>
          </button></li>
        ))}
        {items && items.length === 0 && <li className="caption" style={{ padding: 12 }}>No match. Try a city name.</li>}
      </ul>
    </Sheet>
  );
}
