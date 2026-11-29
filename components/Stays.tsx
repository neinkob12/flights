import type { Stay } from "@/lib/stays";

export function Stays({ city, stays }: { city: string | null; stays: Stay[] }) {
  if (!city || !stays.length) return null;
  return (
    <>
      <p className="section-label">For your trip to {city}</p>
      <div className="group">
        {stays.map((s) => (
          <a key={s.id} className="row link-row" href={s.url} target="_blank" rel="noopener sponsored">
            <span className="label" style={{ flex: "0 0 auto" }}>{s.name}</span>
            <span className="value caption">{s.detail}</span>
            <span className="chevron" aria-hidden />
          </a>
        ))}
      </div>
    </>
  );
}
