import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";

const sans = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Below. Flight price alerts",
  description: "Set your price. We check every hour and tell you when your flight drops below it. Free.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Below", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#F6F1E9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <div className="shell">
          <header className="top">
            <a className="wordmark" href="/">Below<span>.</span></a>
          </header>
          {children}
          <footer>
            Free to use. Prices come from recent searches and are confirmed on the booking page.
            Bags and seats may cost extra. Below earns a commission on some bookings through partner links,
            at no extra cost to you. Not affiliated with any airline.
            <nav><a href="/impressum">Impressum</a><a href="/datenschutz">Privacy</a></nav>
          </footer>
        </div>
      </body>
    </html>
  );
}
