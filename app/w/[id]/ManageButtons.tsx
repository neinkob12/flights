"use client";
import { useState } from "react";

export function ManageButtons({ id, token, active }: { id: string; token: string; active: boolean }) {
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const post = (action: string) =>
    fetch(`/api/watches/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, action }) });

  async function toggle() {
    setBusy(true);
    await post(active ? "stop" : "resume");
    location.reload();
  }
  async function remove() {
    if (!confirmDelete) return setConfirmDelete(true);
    setBusy(true);
    await post("delete");
    location.href = "/?deleted=1";
  }
  return (
    <>
      <button className="btn secondary" disabled={busy} onClick={toggle}>{active ? "Pause watch" : "Resume watch"}</button>
      <button className="btn ghost" disabled={busy} onClick={remove}>
        {confirmDelete ? "Tap again to delete everything" : "Delete watch and data"}
      </button>
    </>
  );
}
