// Replacement for components/Stays.tsx: same props, adds an id for the
// checklist push link (#trip) and the affiliate note.
import type { Stay } from "@/lib/stays";

export function Stays({ city, stays }: { city: string | null; stays: Stay[] }) {
  if (!city || !stays.length) return null;
  const anyPartner = stays.some((s) => s.partner);
  return (
    <div id="trip">
      <p className="section-label">For your trip to {city}</p>
      <div className="group">
        {stays.map((s) => (
          <a key={s.id} className="row link-row" href={s.url} target="_blank" rel={s.partner ? "noopener sponsored" : "noopener"}>
            <span className="label" style={{ flex: "0 0 auto" }}>{s.name}</span>
            <span className="value caption">{s.detail}</span>
            <span className="chevron" aria-hidden />
          </a>
        ))}
      </div>
      {anyPartner && (
        <p className="caption" style={{ margin: "8px 16px 0" }}>Contains affiliate links. Below may earn a commission at no extra cost to you.</p>
      )}
    </div>
  );
}
