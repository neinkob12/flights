# Below: Wie ehrlich sind unsere Preise?

Stand: 29.11.2026.

## Kurzantwort

- Below findet **gute** Preise, nicht garantiert **die besten**.
- Unsere Preise sind **Hinweise aus dem Cache** von Aviasales (Suchen anderer Nutzer, bis ca. 48 h alt). Kein Live-Preis.
- Nach dem Klick kann der Preis höher sein, ausverkauft sein oder Gebühren dazu kommen.
- Das ist okay, **wenn wir es klar sagen**. Irreführend wird es nur, wenn wir "Echtzeit", "garantiert" oder "günstigster Preis" behaupten.

---

## 1. Woher die Preise kommen

- Endpunkt: `/aviasales/v3/prices_for_dates` (Travelpayouts Data API).
- Inhalt: die billigsten Tickets, die **Aviasales-Nutzer in den letzten ca. 48 Stunden** gefunden haben.
- Wir fragen stündlich. Aber der Cache selbst wird nur aktualisiert, wenn jemand diese Strecke auf Aviasales sucht.
- Folge:
  - Beliebte Strecken: frische Daten.
  - Seltene Strecken: alte oder gar keine Daten.
  - "Stündlich prüfen" heißt **nicht** "stündlich neue Marktpreise".

## 2. Aviasales ist Metasuche

- Aviasales verkauft nichts selbst. Es zeigt Angebote von **Airlines und Online-Reisebüros (OTAs)**.
- Beim Klick landet der Nutzer bei Aviasales, wählt dort einen Verkäufer.
- Typische Abweichungen:
  - Ticket zum Cache-Preis **ausverkauft** (besonders billige Tickets).
  - **Preis gestiegen** seit der Suche.
  - OTA zeigt erst Grundpreis, später **Service-, Zahlungs- oder Kartengebühren**.
  - Günstigster Verkäufer ist ein unbekanntes OTA mit schlechtem Service bei Umbuchung.
- Aviasales selbst sagt in seiner FAQ: Preise kommen von den Verkäufern und können sich bei der Buchung ändern.

## 3. Markt-Cache-Problem

- Die API hat einen Parameter `market`. Wir setzen ihn aktuell **nicht**.
- Standard: Markt wird aus dem Abflugort abgeleitet. Klappt das nicht, liefert die API Daten des **ru-Markts**.
- Risiko:
  - Preis stammt von Verkäufern eines anderen Markts, die der Nutzer evtl. nicht nutzen kann oder will.
  - Unterschiedliche Preise je Land für denselben Flug.
- **Produkt-Änderung:** `market` explizit setzen (z. B. aus Land des Abflughafens oder Nutzerland) und bei leerem Ergebnis nicht auf fremde Märkte zurückfallen. Erlaubte Werte in der Travelpayouts-Doku prüfen.

## 4. Gepäck

- Cache-Preise sind fast immer der **Basistarif**. Oft ohne Aufgabegepäck, bei Low-Cost auch ohne großes Handgepäck.
- Manche Tarife enthalten aber Gepäck. "Bags not included" ist also nicht immer richtig.
- Besser: "Bags and seats may cost extra."

## 5. Währung

- Wir fragen in der Nutzerwährung an (z. B. EUR). Aviasales rechnet um.
- Der Verkäufer kann in anderer Währung abrechnen. Dann:
  - Wechselkurs der Bank des Nutzers
  - ggf. Auslandseinsatzgebühr der Karte (oft 1 bis 2 %)
  - Dynamic Currency Conversion auf der Zahlungsseite: meist teurer
- Hinweis an Nutzer: "Pay in the seller's currency if your card has no foreign fees."

## 6. "Typischer Preis" und "X% below usual"

- Berechnung: Median des billigsten Preises **pro Abflugtag** im gewählten Zeitraum. Erst ab 3 Tagen.
- Das ist **unser** Vergleichswert, kein offizieller Durchschnittspreis.
- Schwächen:
  - Basiert auf demselben Cache, also nur auf gesuchten Tagen.
  - Vergleicht billigsten Tag mit mittlerem Tag. Ein "30% below usual" kann einfach "der billigste Tag im Zeitraum" heißen.
- Darum: Methode immer kurz erklären (Tooltip oder Satz).
- Rechtlich (UWG): Ein Preisvergleich ist nur ok, wenn klar ist, **womit** verglichen wird.

---

## 7. Formulierungsregeln

### Darf man sagen

- "Free price alerts for flights."
- "We check prices every hour."
- "Prices come from recent searches and are confirmed on the booking page."
- "31% below the usual price we see for these dates."
- "Found for €89. Check the final price before you book."
- "We may earn a commission. Your price stays the same."
- TikTok: "Ich hab einen Flug BER nach Lissabon für 79 € gefunden (Stand heute, kann sich ändern)."

### Darf man nicht sagen

- "Cheapest price guaranteed" / "Günstigster Preis garantiert"
- "Real-time prices" / "Live-Preise"
- "The moment your flight drops" (wir prüfen stündlich, Daten bis 48 h alt)
- "Always the best deal" / "Wir finden immer den besten Preis"
- "Error fare" / "Preisfehler", wenn es nur ein normaler Sale ist
- "Flights for €19!" ohne Strecke, Datum, Bedingungen
- "No hidden fees" (wir kontrollieren die Gebühren der Verkäufer nicht)
- "Book now before it's gone!" als Druckmittel ohne Grund

### Empfohlene UI-Texte (Englisch)

| Ort | Text |
|---|---|
| Tagline | "Set your price. We check every hour and tell you when your flight drops below it." |
| Unter dem Preis | "Found in recent searches. Confirm the price on the booking page." |
| Typischer Preis | "Usually around €140. Median of the cheapest fare per day in your window." |
| Ersparnis | "31% below usual for these dates" |
| Buchungsbutton | "See flight from €89" (statt "Book flight for €89") |
| Partner-Hinweis | "Partner links. We may earn a commission at no cost to you." |
| Footer | "Below is free and earns money through partner links. Prices come from recent searches and can change. Bags and seats may cost extra. Not affiliated with any airline." |
| Alert Kopfzeile | "LIS for €89, 31% below usual" |
| Alert Fußzeile | "Prices change fast. Check the final price, bags and fees before you pay." |
| US-Tipp (statt aktuellem) | "Booking directly with an airline for a US flight 7+ days out? You can usually cancel free within 24 hours. Agencies may differ." |
| Kein Ergebnis | "No recent prices for this route yet. We keep checking." |

### Code-Stellen, die geändert werden sollten

- `app/layout.tsx` Meta-Description: "the moment" streichen.
- `lib/format.ts` `LOCK_TIPS`: "Bags and seats are not included" zu "may cost extra"; US-24h-Tipp auf "airline direct" eingrenzen (die DOT-Regel gilt für Airlines, nicht automatisch für OTAs).
- `lib/check.ts`: Buttontext "Book flight for" zu "See flight from"; Partner-Hinweis-Zeile anhängen.
- `lib/prices.ts`: `market` setzen.

---

## 8. Flash-Deals oder früh Alarm setzen?

**Was die Daten sagen:**
- **Google Flights (2026):** Internationale Flüge im Schnitt am billigsten ca. **89 Tage** vorher. Günstige Spanne ca. 50 bis 133 Tage. Europa ca. 90 Tage. Google: Warten auf weiteren Preisfall lohnt sich selten.
- **Expedia Air Hacks 2026:** International (USA) am günstigsten **31 bis 45 Tage** vorher, ca. 190 $ Ersparnis gegenüber 6 Monate vorher. UK/Kanada-Ausgaben nennen 15 bis 30 Tage. Inland USA: 15 bis 30 Tage.
- Die Zahlen widersprechen sich teilweise (andere Daten, andere Märkte). Gemeinsamer Nenner: **ca. 1 bis 3 Monate vorher** ist meist gut. Sehr früh (6+ Monate) und sehr spät (unter 2 Wochen) eher teurer.

**Was das für Below heißt:**
- Bester Use-Case: **Alarm 2 bis 4 Monate vorher setzen**, mit realistischem Maximalpreis.
- Below hilft, den guten Moment in dieser Spanne nicht zu verpassen.
- Ehrliche Botschaft: "Set it early, book when it dips."

## 9. Error Fares (Preisfehler)

- **Häufigkeit:** Going (früher Scott's Cheap Flights) meldete ca. 13 echte Mistake Fares in 12 Monaten; 2025 ca. 15 bis 16. Also grob **1 pro Monat weltweit**, nicht pro Strecke.
- **Dauer:** wenige Minuten bis einige Stunden. Going-Durchschnitt: ca. **5 Stunden**.
- **Werden sie eingehalten?** Meistens. Going: 11 von 13 honoriert. Etwa 10 % der Käufe werden storniert.
- **Fängt Below sie?**
  - Eher **nein**. Stündlich prüfen ist ok, aber der Cache kennt den Fehlerpreis erst, wenn jemand auf Aviasales sucht. Und der Nutzer muss genau diese Strecke im Watch haben.
  - Chance: auf beliebten Strecken mit vielen Suchen, wenn der Fehler mehrere Stunden lebt.
- **Darum:** Error Fares nie als Hauptversprechen. Nicht "Below findet Preisfehler".

---

## Quellen

- [Travelpayouts: Aviasales Data API](https://support.travelpayouts.com/hc/en-us/articles/203956163)
- [Aviasales FAQ: Preis anders als in Suchergebnissen](https://aviasales.ge/faq/what-do-i-do-if-the-price-is-not-the-same-as-in-the-search-results-when-i-go-to-buy-the-ticket)
- [Aviasales FAQ: How our service works](https://www.aviasales.com/faq/how-our-service-works)
- [Travelpayouts Blog: Myths in airline tickets (Agentur-Cache)](https://www.travelpayouts.com/blog/top-10-myths-in-the-world-of-airline-tickets/)
- [Travelpayouts: Warum Provisionen null sein können (Low-Cost)](https://support.travelpayouts.com/hc/en-us/articles/205895758-Why-can-the-earnings-for-plane-tickets-be-zero-or-next-to-nothing)
- [Google: Holiday travel trends 2026](https://blog.google/products-and-platforms/products/search/holiday-travel-trends-2026/)
- [Google: Holiday travel trends 2025](https://blog.google/products-and-platforms/products/search/holiday-travel-trends-2025/)
- [Expedia 2026 Air Hacks (US)](https://www.expedia.com/newsroom/expedia-2026-air-hacks/)
- [Expedia UK 2026 Air Hacks](https://www.expedia.co.uk/newsroom/expedia-2026-air-hacks-2)
- [Going: Mistake fares guide](https://going.com/guides/mistake-fares)
- [Going Help: What are Mistake Fares?](https://help.going.com/hc/en-us/articles/16914247716372)
- [ConsumerAffairs: Mistake airfares (Going-Zahlen)](https://www.consumeraffairs.com/news/mistake-airfares-can-save-travelers-hundreds-of-dollars-on-flights-heres-how-to-find-them-111626.html)
- [eCFR 14 CFR 259.5 (24-Stunden-Regel)](https://www.ecfr.gov/current/title-14/chapter-II/subchapter-A/part-259/section-259.5)
