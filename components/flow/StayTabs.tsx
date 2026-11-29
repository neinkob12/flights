"use client";
import { useState } from "react";
import { PlaceSheet, type Place } from "./PlaceSheet";
import { DateSheet } from "./DateSheet";
import { type Leg, short } from "./dates";
import { IconPin, IconCalendar } from "./icons";

const q = (base: string, p: Record<string, string>) => `${base}?${new URLSearchParams(p)}`;

export function HotelsTab() {
  const [dest, setDest] = useState<Place | null>(null);
  const [inD, setIn] = useState<Leg>({ date: null, flex: "0" });
  const [outD, setOutD] = useState<Leg>({ date: null, flex: "0" });
  const [sheet, setSheet] = useState<null | "dest" | "dates">(null);
  const ready = dest && inD.date && outD.date;
  const booking = ready ? q("https://www.booking.com/searchresults.html", { ss: dest!.name, checkin: inD.date!, checkout: outD.date!, group_adults: "2", no_rooms: "1" }) : "#";

  return (
    <div style={{ marginTop: 12 }}>
      <div className="card rows">
        <button className="rowbtn" onClick={() => setSheet("dest")}>
          <span className="ico"><IconPin /></span>
          <span className="txt"><div className="label-sm">Destination</div><div className={dest ? "v" : "v ph"}>{dest ? dest.name : "Where are you staying?"}</div></span>
        </button>
        <button className="rowbtn" onClick={() => setSheet("dates")}>
          <span className="ico"><IconCalendar /></span>
          <span className="txt"><div className="label-sm">Check-in and check-out</div><div className={inD.date ? "v" : "v ph"}>{inD.date ? `${short(inD.date)}${outD.date ? ` to ${short(outD.date)}` : ""}` : "When?"}</div></span>
        </button>
      </div>
      <div style={{ marginTop: 16 }}>
        <a className="btn" href={booking} target="_blank" rel="noopener" aria-disabled={!ready} onClick={(e) => { if (!ready) { e.preventDefault(); setSheet(dest ? "dates" : "dest"); } }}>Search hotels</a>
      </div>
      <p className="note">Opens Booking.com with your dates. Hotel price alerts are coming soon.</p>

      {sheet === "dest" && <PlaceSheet title="Where are you staying?" anywhere={false} onClose={() => setSheet(null)} onPick={(p) => { setDest(p); setSheet(inD.date ? null : "dates"); }} />}
      {sheet === "dates" && (
        <DateSheet tripType="return" origin={null} destination={null} currency="eur" out={inD} ret={outD}
          labels={{ title: "Your stay", a: "Check-in", b: "Check-out", noFlex: true }}
          onClose={() => setSheet(null)} onApply={(a, b) => { setIn(a); setOutD(b); setSheet(null); }} />
      )}
    </div>
  );
}

const PACKAGE_DEST = ["Mallorca", "Canary Islands", "Turkey", "Egypt", "Greece", "Crete", "Antalya", "Dubai"];

export function PackagesTab() {
  const [dest, setDest] = useState<string | null>(null);
  return (
    <div style={{ marginTop: 12 }}>
      <div className="card" style={{ padding: 16 }}>
        <div className="label-sm" style={{ marginBottom: 10 }}>Flight and hotel together. Where to?</div>
        <div className="chips">
          {PACKAGE_DEST.map((d) => <button key={d} className="chip" aria-pressed={dest === d} onClick={() => setDest(d)}>{d}</button>)}
        </div>
      </div>
      <div className="stack" style={{ marginTop: 16 }}>
        <a className="btn" href={dest ? q("https://urlaub.check24.de/suche", { destination: dest }) : "https://urlaub.check24.de/"} target="_blank" rel="noopener">Compare package holidays</a>
        <a className="btn secondary" href="https://www.tui.com/pauschalreisen/" target="_blank" rel="noopener">Browse TUI packages</a>
      </div>
      <p className="note">Package price alerts are coming soon. For now we take you straight to the comparison.</p>
    </div>
  );
}
