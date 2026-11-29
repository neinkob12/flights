import { setupStatus } from "@/lib/status";

export const dynamic = "force-dynamic";

export default function SetupPage() {
  const items = setupStatus();
  return (
    <section className="hero">
      <h2>Setup</h2>
      <p className="caption" style={{ marginTop: 6 }}>Which services are connected. Values are never shown.</p>
      <div className="group" style={{ marginTop: 24 }}>
        {items.map((i) => (
          <div className="row" key={i.name} style={{ padding: "12px 16px" }}>
            <div style={{ flex: 1 }}><div>{i.name}</div><div className="caption">{i.what}</div></div>
            <span className={i.ok ? "badge on" : "badge"}><span className="dot" />{i.ok ? "Connected" : "Missing"}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
