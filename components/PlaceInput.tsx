"use client";
import { useEffect, useRef, useState } from "react";

type Place = { code: string; label: string };

/** Airport/city field for use inside a grouped .row. */
export function PlaceInput({ onChange, placeholder, autoFocus }: {
  onChange: (code: string) => void; placeholder?: string; autoFocus?: boolean;
}) {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState(false);
  const [items, setItems] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    const term = text.trim();
    if (picked || term.length < 2) { setItems([]); return; }
    timer.current = setTimeout(async () => {
      const r: Place[] = await fetch(`/api/places?term=${encodeURIComponent(term)}`).then((r) => r.json()).catch(() => []);
      setItems(r); setIdx(0); setOpen(r.length > 0);
    }, 160);
  }, [text, picked]);

  const pick = (p: Place) => {
    onChange(p.code);
    setText(`${p.label.split(",")[0].replace(" (all airports)", "")} ${p.code}`);
    setPicked(true);
    setOpen(false);
  };

  return (
    <div className="ac">
      <input
        value={text}
        placeholder={placeholder}
        autoComplete="off"
        autoFocus={autoFocus}
        spellCheck={false}
        onChange={(e) => {
          setText(e.target.value);
          setPicked(false);
          const raw = e.target.value.trim().toUpperCase();
          onChange(/^[A-Z]{3}$/.test(raw) ? raw : "");
        }}
        onFocus={(e) => { e.target.select(); if (items.length && !picked) setOpen(true); }}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (!open || !items.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, items.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
          else if (e.key === "Enter") { e.preventDefault(); pick(items[idx]); }
          else if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && (
        <ul role="listbox">
          {items.map((p, i) => (
            <li key={p.code + i} role="option" aria-selected={i === idx}
              onMouseEnter={() => setIdx(i)} onMouseDown={(e) => { e.preventDefault(); pick(p); }}>
              <span className="code">{p.code}</span>
              <span className="name">{p.label.replace(" (all airports)", "")}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
