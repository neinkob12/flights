# Monetarisierung von Below

Stand: 29.11.2026. Ziel: mehr Nutzer landen auf etwas, das Provision zahlt. Ohne Spam, ohne Dark Patterns.

## TL;DR

- Flüge allein bringen wenig (Aviasales ca. 1,2 % vom Ticket, 0 bei Low-Cost). Das Geld liegt **um den Flug herum**.
- Größte Hebel pro 100 Nutzer: **Hotels** (sobald freigeschaltet), **Mietwagen**, **Flug-Links**, **Transfers**, **Aktivitäten**.
- Einzigartig für Below: Wir kennen das Reisedatum. Das erlaubt zwei Nachrichten, die sonst niemand schicken kann:
  - **Trip-Checkliste** 5 Tage vor Abflug (eSIM, Transfer, Mietwagen, Gepäck)
  - **"Flug verspätet?"** 1 Tag nach Rückkehr (AirHelp, EU261, bis 600 €)
- Voraussetzung dafür: Button **"I booked this trip"** auf der Manage-Seite. Speichert die Daten, pausiert Alerts.
- Code liegt fertig in `proposals/monetization/` (kompiliert mit dem Repo-tsconfig).

---

## 1. Erwartungswert pro Produkt

### Annahmen (bewusst konservativ)

- Basis: **100 Nutzer mit aktivem Watch** (mindestens ein Kanal verbunden)
- Davon reisen tatsächlich in dem Zeitraum: **35** (viele Watches sind "mal schauen")
- Davon für EU-Nutzer außerhalb der EU-Roaming-Zone: ca. **40 %** (nur dort ist eSIM sinnvoll)
- "Capture" = Anteil der Reisenden, die über unseren Link kaufen. Typische Werte für gut platzierte, relevante Links: 3 bis 15 %
- Provisionssätze: deine freigeschalteten Travelpayouts-Programme (Mitte der Spanne)

### Ranking

| # | Produkt | Partner | Provision x Warenkorb | = € pro Sale | Capture | € pro 100 Nutzer |
|---|---|---|---|---|---|---|
| 1 | Hotels | Booking.com (gesperrt) | 4 % x 450 € | 18,00 € | 6 % von 35 | **~38 €** (Potenzial) |
| 2 | Mietwagen | Localrent / GetRentacar / QEEQ | 8,5 % x 280 € | 24,00 € | 15 % mieten, davon 15 % über uns | **~19 €** |
| 3 | Flug (Alert-Link) | Aviasales | 1,2 % x 220 €, 50 % LCC = 0 | 1,30 € | 10 von 100 | **~13 €** |
| 4 | Flug (Vergleich) | Kiwi.com | 3 % x 220 € | 6,60 € | 2 von 100 | **~13 €** |
| 5 | Transfer | Kiwitaxi (Welcome Pickups als B) | 10 % x 45 € | 4,50 € | 8 % von 35 | **~13 €** |
| 6 | Aktivitäten | Klook / Tiqets / Go City | 5 % x 80 € | 4,00 € | 8 % von 35 | **~11 €** |
| 7 | Verspätungs-Claim | AirHelp (Compensair B) | 15 % von AirHelp-Gebühr (35 % von ~400 €) | ~21,00 € | siehe unten | **~6 €** |
| 8 | eSIM | Yesim 18 % / Saily 15 % / Airalo 12 % | 15 % x 18 € | 2,70 € | 15 % von 14 | **~6 €** |
| 9 | Pauschalreise | Check24 / TUI (extern) | ca. 5-7 % x 1.500 € | 75-100 € | 0,5 von 100 | **~40 €** (eigener Funnel) |
| 10 | Gepäckaufbewahrung | Radical Storage 8 % | 8 % x 15 € | 1,20 € | 3 % von 35 | **<1 €** |

**AirHelp-Rechnung:** 35 Reisende x 1,8 Flüge = 63 Flüge. Ca. 2,5 % davon haben 3 h+ Verspätung oder Annullierung = 1,6. Davon klicken und reichen ein: 25 % = 0,4. Erfolgsquote ca. 75 % = 0,3 Claims x 21 € = **~6 €**. Klingt klein, ist aber **reiner Zusatz**: keine Kannibalisierung, kein Kaufdruck, hoher Nutzwert. Nutzer lieben so eine Nachricht.

**eSIM-Hinweis:** Weniger Geld als gedacht, weil der Warenkorb klein ist und EU-Reisende in der EU kein eSIM brauchen. Aber: höchste Klickrate aller Extras, ideal als **Button im Alert** und **Punkt 1 der Checkliste**. Code zeigt eSIM nur, wenn es wirklich nötig ist (ehrlich und konvertiert besser).

### Summe

- Heute freigeschaltet (Plätze 2 bis 8, 10): **~80 € pro 100 aktive Nutzer** über die Lebenszeit eines Watches
- Mit Booking.com dazu: **~120 €**
- Spannbreite realistisch: 0,5x bis 2x. Die Capture-Raten sind Schätzungen, also messen (siehe Abschnitt "Messen").

### Prominenteste Platzierung (Top 5)

1. **Mietwagen**: höchster € pro Sale aller freigeschalteten Programme. Localrent wo verfügbar (Südeuropa, Türkei, Kaukasus, Südostasien, VAE), sonst QEEQ.
2. **Transfer**: fast jeder braucht einen Weg vom Flughafen. Kiwitaxi-Deep-Link führt direkt auf die Flughafenseite.
3. **eSIM** (nur außerhalb EU-Roaming): Alert-Button und Checkliste.
4. **Aktivitäten**, regional: Go City in 24 Städten, Asien/Nahost/Ozeanien Klook, sonst Tiqets.
5. **AirHelp nach der Reise**: eine einzige Nachricht, 1 Tag nach Rückkehr.

---

## 2. Funnel-Momente

Regel: **pro Moment höchstens 2 bis 4 Links**, immer passend zum Ziel, immer mit Hinweis "Contains affiliate links".

### a) Direkt nach dem Anlegen des Watches

- Heute: `WatchForm` zeigt schon `Stays` aus der API.
- Besser: nur 3 Zeilen (Transfer, Mietwagen, Aktivitäten). Hotels und eSIM erst, wenn ein Preis gefunden ist.
- Grund: Der Nutzer hat noch nicht gebucht. Zu viele Angebote wirken wie Werbung.

### b) Im Preis-Alert

- **Telegram:** heute 1 Extra-Button (eSIM). Neu: `alertPicks(extras, 2)` liefert die 2 besten bezahlten Links (eSIM falls nötig, sonst Mietwagen, Transfer).
- Zusätzlich Link **"Booked it? Get a trip checklist"** auf die Manage-Seite (`/w/[id]?t=...#booked`).
- **Push:** bleibt beim Flug-Link. Push ist für Dringlichkeit, nicht für Extras.
- **E-Mail:** Liste "For your trip to X" bleibt, aber mit `rel="sponsored"` und Hinweiszeile.

Snippet für `lib/check.ts` (ersetzt die eSIM-Zeilen):

```ts
import { tripExtras, alertPicks, stayDates } from "./trip-extras";
// ...
const { extras } = await tripExtras(w.destination, w.origin, checkin, checkout, w.trip_type === "one_way", "alert");
const stays = extras.filter((e) => e.category !== "luggage");
const buttons = [{ text: `Book flight for ${price}`, url: fare.bookingUrl }, ...alertPicks(extras, 2).map((e) => ({ text: e.detail, url: e.url }))];
// am Ende des Telegram-Texts:
// `\n\n<a href="${manage}#booked">Booked it? Get a trip checklist</a>`
```

### c) Manage-Seite `/w/[id]`

- `Stays` mit Affiliate-Hinweis (`proposals/monetization/Stays.tsx`).
- Neuer Button **"I booked this trip"** (`BookedButton.tsx`): Daten vorausgefüllt aus dem letzten Alert, Alerts werden pausiert, Erinnerungen an.
- Das ist der wichtigste neue Baustein: ohne gebuchte Daten keine Checkliste und kein Claim.

### d) Trip-Checkliste (5 Tage vor Abflug)

- Kanal: alle verbundenen (Telegram, Push, E-Mail).
- Inhalt in dieser Reihenfolge: eSIM, Transfer, Mietwagen, Gepäckaufbewahrung, Aktivitäten.
- Nur bezahlte Links. Keine Hotels, keine Flüge (ist ja gebucht).
- Push öffnet die Manage-Seite (`#trip`), nicht einen einzelnen Partner.
- Einmal pro Watch, Abmeldelink in jeder Nachricht.

### e) Nach dem Flug: "Was your flight delayed?"

- 1 Tag nach dem letzten Flug, Fenster bis 21 Tage danach.
- Nur wenn EU261/UK261 greifen kann:
  - Abflug aus EU/EWR/CH/UK: immer abgedeckt
  - Ankunft in der EU von außerhalb: nur bei EU-Airline (Text sagt das)
- Betrag nach Distanz (aus Koordinaten berechnet): 250 € bis 1.500 km, 400 € bis 3.500 km (oder innerhalb EU), 600 € darüber.
- Text: "you may be entitled to up to €400 per passenger". Kein "you are owed". Hinweis "If everything was on time, ignore this message."
- AirHelp zuerst (15 % der AirHelp-Gebühr, nur bei erfolgreichem Claim, 30 Tage Cookie laut AirHelp). Compensair (5-12 € fix) als Fallback.

### f) Zielabhängige Auswahl (im Code umgesetzt)

| Region | eSIM | Transfer | Mietwagen | Aktivitäten |
|---|---|---|---|---|
| EU (von EU aus) | nein | Kiwitaxi | Localrent, sonst QEEQ | Go City, sonst Tiqets |
| UK, Schweiz, Balkan, Türkei, Kaukasus | ja | Kiwitaxi | Localrent wo vorhanden | Go City, sonst Tiqets |
| Nahost | ja | Kiwitaxi | Localrent (VAE, Oman, Jordanien, Israel) | Go City Dubai, sonst Klook |
| Ost-/Südostasien, Südasien, Ozeanien | ja | Kiwitaxi | Localrent (TH, ID, VN, MY, PH), sonst QEEQ | Go City (HK, SG, SYD), sonst Klook |
| Nordamerika | ja | Kiwitaxi | QEEQ | Go City (16 US-Städte), sonst Tiqets |
| Lateinamerika, Karibik | ja | Kiwitaxi | Localrent (MX, AR), sonst QEEQ | Tiqets |

- eSIM-Partner per Env-Variable `ESIM_PARTNER` = `airalo` (Default, bekannteste Marke) | `yesim` (18 %) | `saily` (15 %). Nach 4 Wochen A/B entscheiden.
- KKday (1-3 %) lohnt sich nur, wenn Klook für ein Ziel nichts hat. Nicht im Code.
- WeGoTrip (Audio-Guides, bis 41,5 %) braucht Stadt-IDs (`wegotrip.com/en/lisbon-d94/`). Später als Ergänzung für Europa testen.

---

## 3. Gesperrte Programme freischalten und Alternativen

### Warum gesperrt?

- Travelpayouts-Programme wie Booking, Agoda, Trip.com, GetYourGuide prüfen manuell: Traffic, Inhalte, Herkunftsländer.
- Neue Seiten ohne Traffic und ohne redaktionellen Inhalt werden oft abgelehnt.

### Was hilft (für alle Bewerbungen)

- Echte Inhalte: Impressum, Datenschutz, About-Seite, ein paar Routen- und Zielseiten (siehe Abschnitt 4).
- Traffic-Nachweis: Screenshot Analytics, Anzahl aktiver Watches, Telegram-Bot-Nutzer.
- Klar beschreiben, wo der Link erscheint: "in transactional price alerts and trip checklists for users who booked a flight". Das ist hochwertiger Traffic.
- Kein Brand-Bidding, keine Coupon-Seite, kein Incentive-Traffic.

### Programme im Einzelnen

- **Booking.com**
  - Nicht mehr direkt, sondern über Netzwerke: **Awin** oder **CJ**, je nach Region (Quellen widersprechen sich, beide Profile prüfen).
  - Bisher bis ca. 4 % auf Unterkünfte. Separate Bewerbung, auch mit bestehendem Awin-Konto.
  - Im Code vorbereitet: `BOOKING_AID` als Env-Variable hängt `aid=` an den Booking-Link.
- **Agoda**
  - Eigenes Partnerprogramm (partners.agoda.com), stark in Asien. Wichtig für Asien-Ziele statt Booking.
- **GetYourGuide**
  - Direkt (partner.getyourguide.com) oder Awin/CJ, ca. 7-8 %, 30 Tage Cookie.
  - Will laut Netzwerk-Profilen **redaktionelle Content-Publisher**. Also: Zielseiten mit echtem Text zuerst.
- **Trip.com**
  - Eigenes Affiliate-Programm (Trip.com Affiliates) und über Travelpayouts. Gut für Asien, Flüge und Hotels.
- **Expedia / Hotels.com**
  - Expedia Group Affiliate Program (über Partnerize). Höhere Hürden.

### Alternativen außerhalb Travelpayouts (DACH)

- **Awin**: Booking.com, TUI.com DE (30 Tage Cookie), weg.de (30 Tage, Whitelabel ausgeschlossen), Sixt, Rentalcars.
- **CJ**: Booking.com (je nach Region), Expedia-Marken, viele Airlines.
- **Impact**: GetYourGuide (teilweise), Hostelworld, TUI (Case Study vorhanden), Viator.
- **CHECK24 Partnerprogramm** (check24.de/partner): Pauschalreisen, Mietwagen (laut Awin 5,5 %). Nutzerberichte nennen ca. 7 % auf Pauschalreisen, offiziell "bis 125 € pro Abschluss". Vor Start bestätigen lassen.
- **Pauschalreisen als eigener Funnel**: Wenn ein Watch nach 30 Tagen nie unter das Limit fällt, eine Nachricht "Flight plus hotel is sometimes cheaper on this route" mit TUI/Check24-Link. Nur DACH, nur einmal.

---

## 4. SEO: statische Routen-Seiten

### Idee

- Seiten wie `/flights/berlin-lisbon` für Suchen wie "Flug Berlin Lissabon günstig".
- Inhalt: typischer Preis (Median aus der API), günstigster Monat, Direktflug ja/nein, Flugdauer, kleines Preisdiagramm pro Monat.
- Hauptaktion: **"Watch this route"** mit vorausgefülltem Formular. Das baut die Nutzerbasis, auf der alles andere aufsetzt.
- Darunter: "For your trip to Lisbon" mit den Extras (Mietwagen, Transfer, Aktivitäten).

### Umsetzung

- Daten: Travelpayouts Data API (`/aviasales/v3/grouped_prices` nach Monat, `/v1/prices/direct`), schon im Projekt genutzt.
- Next.js: `app/flights/[route]/page.tsx` mit `generateStaticParams` für Top-Routen und `revalidate = 86400` (ISR, läuft auf Cloudflare mit OpenNext).
- Routenliste: Top 300 aus DACH-Flughäfen (BER, MUC, FRA, HAM, DUS, STR, CGN, VIE, ZRH) zu den 30 beliebtesten Zielen, plus Routen aus echten Watches.
- `sitemap.ts`, `metadata` pro Seite, strukturierte Daten (`FAQPage`, keine falschen `Offer`-Preise).
- Deutsch und Englisch (`/de/fluege/berlin-lissabon`), weil die Zielgruppe deutsch sucht.

### Aufwand

- MVP (eine Vorlage, 300 Routen, Sitemap): **2 bis 3 Tage**
- Texte pro Ziel, die nicht generisch sind (für Google und für GetYourGuide-Freischaltung): **laufend, ca. 15 min pro Ziel**
- Ergebnis realistisch nach 3 bis 6 Monaten. Long-Tail-Routen ranken schneller als "Flug Mallorca".

### Wichtig

- Keine "billigste garantiert"-Aussagen. Formulierung: "Typical price in the last 30 days".
- Keine dünnen Seiten: Routen ohne Preisdaten nicht veröffentlichen (`notFound()`).

---

## 5. Deep-Link-Formate (geprüft am 29.11.2026)

Geprüft per HTTP-Abruf. "Redirect" heißt: Link landet auf der richtigen Unterseite.

| Partner | Format | Beispiel | Status |
|---|---|---|---|
| Airalo | `https://www.airalo.com/{country}-esim` | `/portugal-esim`, `/united-states-esim`, `/turkey-esim` | 200 (nicht `turkiye`, nicht `czechia`) |
| Saily | `https://saily.com/esim-{country}/` | `/esim-japan/` | 200 |
| Yesim | `https://yesim.app/country/{country}/` | `/country/japan/` | 200 |
| GigSky | nur Startseite `https://www.gigsky.com/` | | Länderseiten 404 |
| Kiwitaxi | `https://kiwitaxi.com/en/search?from={IATA}` | `from=LIS` -> `/en/portugal/humberto-delgado-airport` | Redirect |
| Welcome Pickups | `https://www.welcomepickups.com/{city}/airport-transfer/` | `/lisbon/airport-transfer/` | Bot-Schutz, im Browser testen |
| Localrent | `https://www.localrent.com/en/{country}/{city}/` | `/en/portugal/lisbon/`, `/en/uae/dubai/` | 200, nur bestimmte Länder (Liste im Code) |
| GetRentacar | `https://www.getrentacar.com/en-US/{country}/{city}` | `/en-US/spain/barcelona` | Bot-Schutz, laut Seite dieses Muster |
| QEEQ | `https://www.qeeq.com/` | | 200 (Unterseiten leiten auf Fehler) |
| AutoEurope | `https://www.autoeurope.com/car-rental-{country}/` | `/car-rental-portugal/` | Redirect |
| Tiqets | `https://www.tiqets.com/en/search?q={city}` | `q=Lisbon` -> `/en/lisbon-attractions-c76528/` | Redirect |
| Klook | `https://www.klook.com/search/result/?query={city}` | `query=Tokyo` | 200 |
| Go City | `https://gocity.com/en/{city}` | `/en/barcelona`, Pässe: `/en/barcelona/passes` | 24 Städte (Liste im Code) |
| Radical Storage | `https://radicalstorage.com/luggage-storage/{city}` | `/luggage-storage/lisbon` | 200, unbekannte Städte 404 |
| AirHelp | `https://www.airhelp.com/en/` | | 200 (`/en/claim` leitet weiter) |
| Compensair | `https://www.compensair.com/en/` | | 200 |
| Kiwi.com | `https://www.kiwi.com/en/search/results/{from}/{to}/{date}/{return or no-return}` | | im Projekt bereits genutzt |
| WeGoTrip | `https://wegotrip.com/en/{city}-d{id}/` | `/en/lisbon-d94/` | 200, braucht ID |
| KKday | `https://www.kkday.com/en/product/productlist?keyword={city}` | | Bot-Schutz, im Browser testen |
| Booking.com | `https://www.booking.com/searchresults.html?ss={city}&checkin=...&checkout=...&aid={AID}` | | bekannt |

- Alle Links laufen durch die Travelpayouts Links API (`POST /links/v1/create`, marker 813694, trs 608440). Neu: `sub_id` pro Platzierung (`below-page`, `below-alert`, `below-checklist`, `below-claim`). So siehst du im Dashboard, welcher Moment Geld bringt.
- Nicht verbundene Programme liefern keinen Partner-Link. Der Code zeigt dann den normalen Link (`partner: false`, ohne `sponsored`). Checkliste und Alert-Buttons zeigen **nur** bezahlte Links.

---

## 6. Ehrlichkeit und Design

- Jeder Affiliate-Link: `rel="sponsored"`.
- Hinweis unter jeder Liste: "Contains affiliate links. Below may earn a commission at no extra cost to you."
- Keine Countdowns, keine "nur noch 2 Zimmer", keine vorausgewählten Häkchen.
- Trip-Erinnerungen: nur nach "I booked this trip", Schalter sichtbar, Abmeldelink in jeder Nachricht, jede Nachricht genau einmal.
- Claim-Text: "may be entitled", nie "you are owed".

---

## 7. Messen

- Travelpayouts-Dashboard nach `sub_id` filtern: Umsatz pro Platzierung.
- Optional eigene Klickzählung: Tabelle `fs_clicks` (in `002_trip_reminders.sql`) plus Redirect-Route `/go/[partner]?w=...&p=...`. Erst bauen, wenn die sub_id-Daten nicht reichen.
- Nach 4 Wochen prüfen:
  - Welcher eSIM-Partner bringt mehr € pro Klick?
  - Bringt der zweite Alert-Button Umsatz, oder senkt er Flug-Klicks? Falls ja: zurück auf 1.
  - Wie viele Nutzer klicken "I booked this trip"? Unter 10 %: Link im Alert prominenter machen.

---

## 8. Integration: welche Datei wohin

| Datei in `proposals/monetization/` | Ziel | Hinweis |
|---|---|---|
| `trip-extras.ts` | `lib/trip-extras.ts` | Danach `lib/stays.ts` ersetzen durch: `export { stayLinks, stayDates, type Stay } from "./trip-extras";` |
| `reminders.ts` | `lib/reminders.ts` | Import `./trip-extras` passt dann |
| `002_trip_reminders.sql` | `supabase/migrations/002_trip_reminders.sql` | Einmal in Supabase ausführen |
| `booked-route.ts` | `app/api/watches/[id]/booked/route.ts` | Nur POST |
| `BookedButton.tsx` | `app/w/[id]/BookedButton.tsx` | Über `<ManageButtons />` einbauen, Props siehe Dateikopf. `w.booked_depart_at` braucht die neuen Felder im `Watch`-Typ |
| `Stays.tsx` | `components/Stays.tsx` | Gleiche Props, plus Hinweis und `id="trip"` |

Weitere kleine Änderungen:

- `lib/db.ts`: `Watch` um `booked_depart_at`, `booked_return_at`, `trip_reminders`, `reminder_sent_at`, `claim_prompt_sent_at` erweitern (oder `BookedWatch` aus `reminders.ts` nutzen).
- `app/api/cron/check/route.ts`: nach `runCheck()` aufrufen:
  ```ts
  import { runReminders } from "@/lib/reminders";
  const reminders = await runReminders().catch((e) => ({ error: (e as Error).message }));
  return NextResponse.json({ telegram, ...(await runCheck()), reminders });
  ```
  Achtung: `runCheck` hat ein Zeitbudget von 50 s. Entweder `runCheck(40, 40_000)` oder Reminders in einem eigenen Cron-Aufruf (stündlich reicht, die Fenster sind tagesgenau).
- `lib/check.ts`: Snippet aus Abschnitt 2b.
- Env (optional): `ESIM_PARTNER=yesim`, `BOOKING_AID=...` sobald Booking direkt freigeschaltet ist.
- In Travelpayouts verbinden, falls noch nicht: Kiwitaxi, Localrent, QEEQ, Tiqets, Klook, Go City, Radical Storage, AirHelp, Compensair, Airalo/Yesim/Saily. Sonst liefert die Links API für diese Domains keinen Partner-Link.

---

## Quellen

- AirHelp Affiliate: https://www.airhelp.com/en/affiliate/ (15 % der AirHelp-Gebühr, 30 Tage Cookie)
- Travelpayouts AirHelp: https://www.travelpayouts.com/en/offers/airhelp-affiliate-program
- Booking.com über Awin: https://www.awin.com/us/advertisers/partner/booking.com
- GetYourGuide auf Awin: https://ui.awin.com/merchant-profile/18925
- CHECK24 Partnerprogramm: https://www.check24.de/partner/partnerprogramm/
- weg.de Partnerprogramm: https://www.weg.de/info/partnerprogramm
- Go City Städte: https://gocity.com/en
