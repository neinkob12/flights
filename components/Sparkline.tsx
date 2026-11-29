/** Minimal price history line. Monochrome, no axes. */
export function Sparkline({ points, limit, typical }: { points: number[]; limit: number; typical: number | null }) {
  if (points.length < 2) return null;
  const w = 320, h = 64, pad = 4;
  const all = [...points, limit, ...(typical ? [typical] : [])];
  const min = Math.min(...all), max = Math.max(...all), span = max - min || 1;
  const x = (i: number) => pad + (i / (points.length - 1)) * (w - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / span) * (h - pad * 2);
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} role="img" aria-label="Price history" style={{ display: "block", overflow: "visible" }}>
      <line x1={pad} x2={w - pad} y1={y(limit)} y2={y(limit)} stroke="var(--ink-3)" strokeDasharray="3 4" strokeWidth="1" />
      <path d={d} fill="none" stroke="var(--ink)" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(points.length - 1)} cy={y(points[points.length - 1])} r="3" fill="var(--ink)" />
    </svg>
  );
}
