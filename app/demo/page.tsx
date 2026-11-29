import { AutoHoldDemo } from "./AutoHoldDemo";

export default function DemoPage() {
  return (
    <>
      <section className="hero">
        <h1>Auto-hold.<br /><span className="muted">A preview.</span></h1>
        <p className="lede">
          When your price hits, Below can reserve the seat for you, so you get time to decide before paying.
          This runs on a real airline booking API in test mode. No ticket is issued and no money moves.
        </p>
      </section>
      <AutoHoldDemo />
      <p className="caption" style={{ marginTop: 32 }}>
        Holding real seats needs a licensed booking account and your passenger details, and only some airlines offer free holds.
        Price alerts on the main page work today.
      </p>
    </>
  );
}
