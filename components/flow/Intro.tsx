"use client";
import { useEffect, useState } from "react";

const SCRIPT: { k: "from" | "to" | "dates" | "price"; text: string }[] = [
  { k: "from", text: "Berlin" }, { k: "to", text: "Lisbon" }, { k: "dates", text: "Jan 13, ±3 days" }, { k: "price", text: "€80" },
];

/** First-visit animation: someone sets an alert, then the alert arrives. */
export function Intro() {
  const [show, setShow] = useState(false);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [active, setActive] = useState(0);
  const [notif, setNotif] = useState(false);

  useEffect(() => {
    try { if (localStorage.getItem("below.intro") === "seen") return; } catch { /* ignore */ }
    setShow(true);
  }, []);

  useEffect(() => {
    if (!show) return;
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      while (!cancelled) {
        setTyped({}); setNotif(false);
        for (let i = 0; i < SCRIPT.length; i++) {
          setActive(i);
          const { k, text } = SCRIPT[i];
          for (let c = 1; c <= text.length; c++) { if (cancelled) return; setTyped((t) => ({ ...t, [k]: text.slice(0, c) })); await sleep(65); }
          await sleep(320);
        }
        setActive(-1);
        await sleep(500); setNotif(true);
        await sleep(3200);
      }
    })();
    return () => { cancelled = true; };
  }, [show]);

  if (!show) return null;
  const dismiss = () => { try { localStorage.setItem("below.intro", "seen"); } catch { /* ignore */ } setShow(false); };
  const line = (i: number, k: string, label: string) => (
    <div className="line"><span className="k">{label}</span><span>{typed[k] ?? ""}{active === i && <span className="caret" />}</span></div>
  );
  return (
    <div className="card intro enter">
      <div className="phone">
        <div className={`notif ${notif ? "show" : ""}`}>
          <b>Lisbon for €73, 37% below usual</b>
          <span>Jan 13 to Jan 18 · tap to see the flight</span>
        </div>
        {line(0, "from", "From")}
        {line(1, "to", "To")}
        {line(2, "dates", "When")}
        {line(3, "price", "Alert below")}
      </div>
      <div className="intro-foot">
        <div className="intro-steps"><b>Set your trip and price.</b> We check every hour and message you when it drops.</div>
        <button className="btn small" onClick={dismiss}>Got it</button>
      </div>
    </div>
  );
}
