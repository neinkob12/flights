"use client";
// "I booked this trip" on the manage page. Prefilled with the dates of the
// last alert; the user can correct them. Pauses alerts and turns on the trip
// checklist and the delay check.
// Copy to app/w/[id]/BookedButton.tsx and render it above <ManageButtons />:
//   <BookedButton id={w.id} token={w.manage_token} depart={sd.checkin}
//     ret={w.trip_type === "return" ? sd.checkout : null} booked={Boolean(w.booked_depart_at)} />
import { useState } from "react";

export function BookedButton({ id, token, depart, ret, booked }: {
  id: string; token: string; depart: string; ret: string | null; booked: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [d, setD] = useState(depart);
  const [r, setR] = useState(ret ?? "");
  const [reminders, setReminders] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(booked);

  async function save() {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/watches/${id}/booked`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ t: token, depart: d, return: r || null, reminders }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(j.error || "Could not save.");
    setDone(true);
    setOpen(false);
  }

  if (done) return <p id="booked" className="caption" style={{ margin: "0 16px" }}>Marked as booked. Price alerts are paused.</p>;
  if (!open) return <button id="booked" className="btn secondary" onClick={() => setOpen(true)}>I booked this trip</button>;
  return (
    <div id="booked" style={{ display: "grid", gap: 10 }}>
      <div className="group">
        <label className="row"><span className="label">Departure</span><span className="value"><input type="date" value={d} onChange={(e) => setD(e.target.value)} /></span></label>
        {ret !== null && <label className="row"><span className="label">Return</span><span className="value"><input type="date" value={r} onChange={(e) => setR(e.target.value)} /></span></label>}
        <label className="row">
          <span className="label" style={{ flex: "1 1 auto" }}>Trip checklist and delay check</span>
          <span className="switch"><input type="checkbox" checked={reminders} onChange={(e) => setReminders(e.target.checked)} /><span /></span>
        </label>
      </div>
      <p className="caption" style={{ margin: "0 16px" }}>A short checklist a few days before you fly, and one message after the trip in case a flight was delayed.</p>
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={busy} onClick={save}>Save</button>
    </div>
  );
}
