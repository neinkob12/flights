"use client";
import { useEffect, useState } from "react";
import type { Channels } from "@/lib/channels";

type PushState = "idle" | "busy" | "on" | "denied" | "unsupported" | "ios-install" | "in-app" | "error";
type EmailState = "idle" | "busy" | "sent" | "on" | "error";

function b64ToBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

function detectPush(): PushState {
  const ua = navigator.userAgent;
  if (/TikTok|musical_ly|Bytedance|BytedanceWebview|Instagram|FBAN|FBAV|Snapchat/i.test(ua)) return "in-app";
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
  if (ios && !standalone) return "ios-install";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  return "idle";
}

const pushHint: Partial<Record<PushState, string>> = {
  "in-app": "Open this page in Safari or Chrome to turn on notifications.",
  "ios-install": "On iPhone: tap Share, then Add to Home Screen. Open Below from there and turn this on.",
  unsupported: "This browser does not support notifications.",
  denied: "Notifications are blocked for this site in your browser settings.",
  error: "Could not turn on notifications. Try again.",
};

export function AlertChannels({ watchId, token, channels, telegramUrl, connected, onChange }: {
  watchId: string; token: string; channels: Channels; telegramUrl: string | null;
  connected?: { telegram?: boolean; push?: boolean; email?: string | null };
  onChange?: (anyConnected: boolean) => void;
}) {
  const [push, setPush] = useState<PushState>(connected?.push ? "on" : "idle");
  const [email, setEmail] = useState(connected?.email ?? "");
  const [emailState, setEmailState] = useState<EmailState>(connected?.email ? "on" : "idle");
  const [emailError, setEmailError] = useState("");
  const [tgClicked, setTgClicked] = useState(false);
  const [tgOn, setTgOn] = useState(Boolean(connected?.telegram));

  // After opening Telegram, poll until the bot links this watch.
  useEffect(() => {
    if (!tgClicked || tgOn) return;
    const id = setInterval(async () => {
      const r = await fetch(`/api/watches/${watchId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, action: "status" }) }).then((r) => r.json()).catch(() => null);
      if (r?.telegram) { setTgOn(true); clearInterval(id); }
    }, 2500);
    return () => clearInterval(id);
  }, [tgClicked, tgOn, watchId, token]);

  const anyOn = tgOn || push === "on" || emailState === "sent" || emailState === "on";
  useEffect(() => { onChange?.(anyOn); }, [anyOn, onChange]);

  useEffect(() => { if (!connected?.push) setPush(detectPush()); }, [connected?.push]);

  const post = (body: object) =>
    fetch(`/api/watches/${watchId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, ...body }) })
      .then(async (r) => { if (!r.ok) throw new Error((await r.json()).error || "Failed"); });

  async function enablePush() {
    if (!channels.vapidPublicKey) return;
    setPush("busy");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return setPush(perm === "denied" ? "denied" : "idle");
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(channels.vapidPublicKey) }));
      await post({ action: "push", subscription: sub.toJSON() });
      setPush("on");
    } catch {
      setPush("error");
    }
  }

  async function saveEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmailState("busy"); setEmailError("");
    try { await post({ action: "email", email }); setEmailState("sent"); }
    catch (err) { setEmailState("error"); setEmailError((err as Error).message); }
  }

  const hint = pushHint[push];
  return (
    <>
      <div className="group">
        {channels.telegram && telegramUrl && (
          <div className="row">
            <span className="label">Telegram</span>
            <div className="value">
              {tgOn ? <span className="caption">Connected</span>
                : tgClicked ? <><span className="caption">Tap Start in Telegram</span><span className="spinner" /></>
                : <a className="chip" href={telegramUrl} target="_blank" rel="noopener" onClick={() => setTgClicked(true)}>Connect</a>}
            </div>
          </div>
        )}
        {channels.push && (
          <div className="row">
            <span className="label">Notifications</span>
            <div className="value">
              {push === "on" ? <span className="caption">On</span>
                : push === "busy" ? <span className="spinner" />
                : <button type="button" className="chip" onClick={enablePush} disabled={push !== "idle" && push !== "error"}>Turn on</button>}
            </div>
          </div>
        )}
        {channels.email && (
          <form className="row" onSubmit={saveEmail}>
            <span className="label">Email</span>
            <div className="value">
              {emailState === "on" ? <span className="caption">On</span> : emailState === "sent" ? <span className="caption">Check your inbox</span> : (<>
                <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                <button className="chip" disabled={emailState === "busy" || !email}>{emailState === "busy" ? "Saving" : "Save"}</button>
              </>)}
            </div>
          </form>
        )}
      </div>
      {hint && <p className="caption" style={{ margin: "10px 16px 0" }}>{hint}</p>}
      {emailError && <p className="error">{emailError}</p>}
    </>
  );
}
