"use client";
import { useState } from "react";
import type { Channels } from "@/lib/channels";
import { FlightFlow } from "./FlightFlow";
import { HotelsTab, PackagesTab } from "./StayTabs";

export function SearchTabs({ channels }: { channels: Channels }) {
  const [tab, setTab] = useState<"flights" | "hotels" | "packages">("flights");
  return (
    <>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "flights"} onClick={() => setTab("flights")}>Flights</button>
        <button role="tab" aria-selected={tab === "hotels"} onClick={() => setTab("hotels")}>Hotels</button>
        <button role="tab" aria-selected={tab === "packages"} onClick={() => setTab("packages")}>Packages</button>
      </div>
      {tab === "flights" && <FlightFlow channels={channels} />}
      {tab === "hotels" && <HotelsTab />}
      {tab === "packages" && <PackagesTab />}
    </>
  );
}
