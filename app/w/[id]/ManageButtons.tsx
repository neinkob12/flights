"use client";
import { useState } from "react";

export function ManageButtons({ id, token, active }: { id: string; token: string; active: boolean }) {
  const [busy, setBusy] = useState(false);
  async function act(action: "stop" | "resume") {
    setBusy(true);
    await fetch(`/api/watches/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, action }) });
    location.reload();
  }
  return (
    <button className="btn secondary" disabled={busy} onClick={() => act(active ? "stop" : "resume")}>
      {active ? "Pause watch" : "Resume watch"}
    </button>
  );
}
