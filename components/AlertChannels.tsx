"use client";
import { useEffect, useState } from "react";
import type { Channels } from "@/lib/channels";
import { IconSend, IconBell, IconMail, IconCheck } from "./flow/icons";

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
  "in-app": "Open this page in Safari or Chrome for notifications, or use Telegram.",
  "ios-install": "On iPhone, notifications work after Share, Add to Home Screen. Or use Telegram.",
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
      <div className="card">
        {channels.telegram && telegramUrl && (
          <div className="channel">
            <span className="ico"><IconSend /></span>
            <div className="txt"><div className="nm">Telegram</div><div className="ds">Instant message with the booking link</div></div>
            {tgOn ? <span className="ok"><IconCheck />On</span>
              : tgClicked ? <span className="caption" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>Tap Start<span className="spinner" /></span>
              : <a className="chip-btn" href={telegramUrl} target="_blank" rel="noopener" onClick={() => setTgClicked(true)}>Connect</a>}
          </div>
        )}
        {channels.push && (
          <>
            <div className="channel">
              <span className="ico"><IconBell /></span>
              <div className="txt"><div className="nm">Notification</div><div className="ds">On this phone or computer</div></div>
              {push === "on" ? <span className="ok"><IconCheck />On</span>
                : push === "busy" ? <span className="spinner" />
                : <button type="button" className="chip-btn" onClick={enablePush} disabled={push !== "idle" && push !== "error"}>Turn on</button>}
            </div>
            {hint && <div className="hint">{hint}</div>}
          </>
        )}
        {channels.email && (
          <form className="channel" onSubmit={saveEmail} style={{ alignItems: "flex-start" }}>
            <span className="ico"><IconMail /></span>
            <div className="txt">
              <div className="nm">Email</div>
              {emailState === "on" ? <div className="ds">On</div> : emailState === "sent" ? <div className="ds">Check your inbox and confirm</div> : (
                <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              )}
            </div>
            {emailState === "on" || emailState === "sent" ? <span className="ok"><IconCheck />{emailState === "on" ? "On" : "Sent"}</span>
              : <button className="chip-btn" disabled={emailState === "busy" || !email}>{emailState === "busy" ? "Saving" : "Save"}</button>}
          </form>
        )}
      </div>
      {emailError && <p className="error">{emailError}</p>}
    </>
  );
}
