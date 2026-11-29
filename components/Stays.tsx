import type { Stay } from "@/lib/stays";

export function Stays({ city, stays }: { city: string | null; stays: Stay[] }) {
  if (!city || !stays.length) return null;
  const anyPartner = stays.some((s) => s.partner);
  return (
    <div id="trip">
      <p className="section-title">For your trip to {city}</p>
      <div className="card">
        {stays.map((s) => (
          <a key={s.id} className="link-row" href={s.url} target="_blank" rel={s.partner ? "noopener sponsored" : "noopener"}>
            <span className="txt"><div className="nm">{s.name}</div><div className="ds">{s.detail}</div></span>
            <span className="chev" aria-hidden />
          </a>
        ))}
      </div>
      {anyPartner && <p className="note">Partner links. We may earn a commission at no extra cost to you.</p>}
    </div>
  );
}
