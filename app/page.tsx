import { WatchForm } from "@/components/WatchForm";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Set your price.<br /><span className="muted">We watch the fare.</span></h1>
        <p className="lede">Pick a route and the most you want to pay. When it drops below, you get a direct booking link. Free, no account.</p>
      </section>
      <WatchForm />
      <ol className="steps">
        <li><div><b>Tell us the trip</b><span>Route, a date window and your maximum price.</span></div></li>
        <li><div><b>We check every hour</b><span>Hundreds of airlines and agencies, worldwide.</span></div></li>
        <li><div><b>You book in one tap</b><span>The alert opens checkout with that exact flight.</span></div></li>
      </ol>
    </>
  );
}
