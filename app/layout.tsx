import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Below. Flight price alerts",
  description: "Set your price. We check every hour and tell you when your flight drops below it. Free.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Below", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <header className="top">
            <a className="wordmark" href="/">Below</a>
            <nav className="nav"><a href="/">Watch</a><a href="/demo">Auto-hold</a></nav>
          </header>
          {children}
          <footer>
            Free to use. Prices come from recent searches and are confirmed on the booking page.
            Bags and seats are extra. Below earns a commission on some bookings through partner links,
            at no extra cost to you. Not affiliated with any airline.
            <nav><a href="/impressum">Impressum</a><a href="/datenschutz">Privacy</a><a href="/setup">Status</a></nav>
          </footer>
        </div>
      </body>
    </html>
  );
}
