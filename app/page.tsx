import { SearchTabs } from "@/components/flow/SearchTabs";
import { Intro } from "@/components/flow/Intro";
import { channels } from "@/lib/channels";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Set your price.<br /><span className="soft">We watch the fare.</span></h1>
      </section>
      <Intro />
      <SearchTabs channels={channels()} />
    </>
  );
}
