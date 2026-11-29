# Below: Länder, Hotels, Partner

Stand: 29.11.2026. Provisionen schwanken. Immer im Travelpayouts-Dashboard gegenprüfen.

---

## 1. Wie Below in verschiedenen Ländern funktioniert

**Gilt überall:**
- Preise kommen aus dem Aviasales-Cache. Markt wird aus dem Abflugort abgeleitet, Fallback ru-Markt (siehe `PRICING_HONESTY.md`).
- Deep Link geht immer auf `www.aviasales.com` (englische, internationale Seite) mit unserem `marker`.
- Unterstützte Währungen im Code: EUR, USD, GBP, CHF, CAD, AUD, PLN, SEK, NOK, DKK, INR, BRL, MXN, TRY, JPY.
- Low-Cost-Airlines bringen **0 Provision** über Aviasales (z. B. Wizz Air, easyJet, IndiGo, Jetstar laut Travelpayouts).

| Land | Währung | Was gut läuft | Was beachten |
|---|---|---|---|
| **Deutschland / EU** | EUR | Viele Suchen, gute Cache-Abdeckung bei Großstädten. | Viel Low-Cost (Ryanair, Wizz, easyJet): oft 0 € Provision. EU261-Rechte gelten. |
| **UK** | GBP | Englische Seite passt. | UK261 (entspricht EU261) gilt. Viel easyJet/Ryanair. |
| **USA** | USD | Englische Seite passt. | Aviasales in den USA wenig bekannt, Cache dünner. DOT 24h-Regel gilt für Airline-Direktbuchungen, nicht sicher für OTAs. |
| **Indien** | INR | Großer Markt, viele Suchen in Asien. | IndiGo (größte Airline) zahlt nichts. Viele lokale OTAs. |
| **Brasilien** | BRL | Währung unterstützt. | Keine portugiesische Seite in den Links. Inlandsmarkt stark von GOL/Azul/LATAM geprägt, Cache evtl. dünn. |
| **Schweiz, Skandinavien, Polen** | CHF, SEK, NOK, DKK, PLN | Funktioniert. | Wie EU. Schweiz: EU261 gilt bei Abflug in CH. |

**Produkt-Verbesserungen:**
- `market` passend zum Abflugland setzen.
- `sub_id` pro Kanal setzen (`marker=MARKER.tg`, `.push`, `.mail`, `.web`, `.tiktok`). So siehst du im Dashboard, was verdient.
- Für Low-Cost-Strecken zusätzlich Kiwi.com anbieten (3 % auf alle Airlines, siehe unten).

### Geo-Einschränkungen von Programmen

- Viele Programme haben Traffic-Regeln (erlaubte Länder, verbotene Traffic-Arten wie Brand-Bidding, Gutschein-Seiten, Push-Spam).
- **Vor dem Aktivieren** in jedem Travelpayouts-Programm die Felder "Traffic sources" und "Geo" lesen.
- Push-Benachrichtigungen und Telegram gelten manchmal als eigene Traffic-Quelle. Im Zweifel beim Account-Manager fragen, schriftlich.

### Fluggastrechte als Zusatz

- **EU261 (aktuell):** 250 € (bis 1.500 km), 400 € (bis 3.500 km / innerhalb EU), 600 € (darüber) bei 3+ Stunden Verspätung, Annullierung, Überbuchung.
- **Reform:** Im Juli 2026 von Parlament und Rat beschlossen. Gilt ca. 12 Monate nach Veröffentlichung, also etwa ab Mitte 2027. 3-Stunden-Schwelle bleibt; Kürzungen bei Langstrecke möglich. Bis dahin altes Recht.
- **AirHelp:** 15 bis 16,6 % von AirHelps Gebühr, nur bei Erfolg. AirHelp nennt ca. 70 € Durchschnittsauszahlung pro Fall an Partner (eigene Angabe, prüfen).
- **Compensair:** fester Betrag 5 bis 12 € pro eingereichtem Fall, auch ohne Erfolg (laut älterem Travelpayouts-Blog, prüfen).
- **Wo im Produkt:** Nach dem Reisedatum eine Nachricht: "Was your flight delayed 3+ hours? You may be owed up to €600." Nur mit Einwilligung bzw. als Teil des Watch-Service erklärt.

---

## 2. Hotels und Pauschalreisen

### Was jetzt schon geht (freigeschaltete Programme)

| Programm | Was | Provision | Einsatz |
|---|---|---|---|
| **KKday** | Touren, einige Hotels und Pakete (stark in Asien) | 1 bis 3 % | Asien-Ziele |
| **Klook** | Aktivitäten, Tickets, Transfers, eSIM | ca. 5 % (Special Activities 2 %) | Asien, Großstädte weltweit |
| **Go City** | City-Pässe (London, Paris, NYC usw.) | ca. 2,5 bis 6 % (alte Angabe, prüfen) | Nur Städte mit Pass |
| **WeGoTrip** | Audio-Touren | im Dashboard prüfen | Europa-Städte |
| **Tiqets** | Museen, Attraktionen | 3,5 bis 8 % | Europa, USA |

- **Echte Hotels** haben wir aktuell **nicht** mit Provision. Booking.com ist nur ein normaler Link.

### Was man beantragen sollte

| Programm | Weg | Provision | Anforderungen |
|---|---|---|---|
| **Booking.com** | Nicht mehr direkt. Über **CJ** oder **Awin** (je nach Land). Bei Travelpayouts gesperrt. | ca. 4 % auf Unterkunft, ca. 2 € pro Flug, Auszahlung nach Abreise | Eigene Website mit Reiseinhalten, erlaubte Traffic-Quelle, Awin-Cookie nur ca. 2 Tage |
| **Agoda** | partners.agoda.com oder Travelpayouts (gesperrt, beantragen) | ca. 4 bis 7 % je nach Volumen | Website nötig |
| **Trip.com** | Eigenes Affiliate-Portal oder Netzwerk | bis ca. 7 % Hotels (gestaffelt), Cookie 30 Tage | Website, Auszahlung 40 bis 60 Werktage |
| **Expedia Group** (Expedia, Hotels.com, Vrbo) | Expedia Creator/Affiliate Program | ca. 2 bis 4 % (prüfen) | Content-Creator willkommen |

### Pauschalreisen für DACH

| Anbieter | Netzwerk | Provision |
|---|---|---|
| ab-in-den-urlaub.de | Awin | ca. 3 %, Cookie 30 Tage |
| ltur | Awin | ca. 5 % Pauschalreise, Cookie bis 60 Tage |
| Dertour | eigenes Programm | ca. 4 % (Standard-Publisher) |
| ITS | eigenes Programm | ca. 4 % |
| sonnenklar.TV | Awin | ca. 70 € fix pro Pauschalreise |
| Berge & Meer | Awin | im Profil prüfen, Cookie 60 Tage |

- **Awin-Anmeldung:** Publisher-Konto (einmalige Gebühr ca. 5 €, wird erstattet), Website mit Impressum und Datenschutz nötig. Jedes Programm einzeln bewerben.
- **Warum interessant:** Pauschalreise ca. 1.500 € Warenkorb. Bei 4 % sind das ca. 60 € pro Buchung, mehr als 20 Flüge über Aviasales.
- **Idee:** Bei Watches nach Mallorca, Antalya, Hurghada usw. zusätzlich "Package holidays from Berlin" anzeigen.

---

## 3. Priorisierte Partnerliste

Annahmen: Flug 200 €, Transfer 40 €, Aktivität 40 €, Mietwagen 200 €, Hotel 300 €, eSIM 10 €.

| Prio | Dienst | Provision | Pro Buchung ca. | Warum |
|---|---|---|---|---|
| 1 | **Aviasales** (Hauptlink) | ca. 40 % des Aviasales-Umsatzes, ca. 1,1 bis 1,3 % vom Ticket | 2,20 bis 2,60 €, Low-Cost 0 € | Datenquelle, Kern des Produkts |
| 2 | **Kiwi.com** | 3 % | ca. 6 € | Zahlt auch bei Low-Cost. Zeigt "virtuelles Interlining", Risiko erklären |
| 3 | **Airalo / Yesim / Saily** (eSIM) | 12 % / 18 % / 15 % | 1,20 bis 1,80 € | Passt zu jeder Auslandsreise, hohe Klickrate. Yesim hat höchsten Satz, testen |
| 4 | **QEEQ / Localrent / GetRentacar / AutoEurope / Economybookings** (Mietwagen) | 5 bis 10 % | 10 bis 20 € | Höchster Betrag pro Buchung im Paket |
| 5 | **Kiwitaxi / Welcome Pickups / GetTransfer / intui.travel** (Transfer) | ca. 9 bis 11 % (Kiwitaxi) | ca. 4 € | Kurz vor Reise relevant |
| 6 | **AirHelp / Compensair** | 15 bis 16,6 % der AirHelp-Gebühr / 5 bis 12 € fix | AirHelp-Fall oft 40 bis 70 €, Compensair 5 bis 12 € | Nachgelagert, nach Reise |
| 7 | **Tiqets / Klook / Go City / WeGoTrip** (Aktivitäten) | 3,5 bis 8 % / ca. 5 % / ca. 3 bis 6 % | 1,40 bis 3,20 € | Nett, kleine Beträge |
| 8 | **Booking.com via Awin/CJ** (beantragen) | ca. 4 % | ca. 12 € | Hotels fehlen aktuell komplett |
| 9 | **Pauschalreisen via Awin** (beantragen) | 3 bis 5 % oder 70 € fix | 45 bis 75 € | DACH-Urlaubsstrecken |
| 10 | **Radical Storage** (Gepäck) | prüfen | klein | Nischen-Nutzen |

---

## 4. Deep-Link-Formate

**Grundregel:** Plain-URL bauen und über die **Travelpayouts Links API** in einen Partnerlink umwandeln. Das macht `lib/stays.ts` schon (`POST https://api.travelpayouts.com/links/v1/create` mit `marker`, `trs`, `sub_id`). Max. 100 Anfragen pro Minute pro Marker.

Alternativ (manuell): `https://tp.media/r?marker=MARKER&p=PROGRAMM_ID&u=URL_ENCODED_ZIEL` (Programm-ID aus dem Dashboard).

| Dienst | Format (Ziel-URL) | Verifiziert |
|---|---|---|
| Aviasales Ticket | `https://www.aviasales.com` + `link` aus der API + `&marker=MARKER.SUBID` | Ja (Doku) |
| Aviasales Suche | `https://www.aviasales.com/search/BER1503LIS22031?marker=MARKER.SUBID` (Abflug, TTMM, Ziel, TTMM Rückflug, Anzahl Erwachsene) | Format bekannt, testen |
| Kiwi.com | `https://www.kiwi.com/en/search/results/BER/LIS/2026-03-15/2026-03-22` (one way: `no-return`) | Im Code, testen |
| Booking.com | `https://www.booking.com/searchresults.html?ss=Lisbon&checkin=2026-03-15&checkout=2026-03-22&group_adults=2&no_rooms=1` | Im Code. Partner-ID kommt über Awin/CJ |
| Airalo | `https://www.airalo.com/portugal-esim` | Im Code |
| Tiqets | `https://www.tiqets.com/en/search?q=Lisbon` | Im Code |
| Kiwitaxi | `https://kiwitaxi.com/en` (Startseite; tieferer Pfad je Flughafen möglich, nicht verifiziert) | Teilweise |
| QEEQ | `https://www.qeeq.com/` (Suchparameter nicht verifiziert) | Teilweise |
| Klook | `https://www.klook.com/search/result/?query=Lisbon` | Nicht verifiziert |
| AirHelp | `https://www.airhelp.com/en/` | Startseite |

**Tipps:**
- Kurze Links (tp.st) nicht nachträglich mit Marker versehen, das funktioniert nicht.
- Für jeden Link einmal manuell klicken und im Dashboard prüfen, ob der Klick ankommt.
- Wenn die Links API `code != success` liefert, ist das Programm nicht verbunden. Dann keinen "Partner"-Hinweis zeigen, aber auch kein Geld erwarten.

---

## Quellen

- [Travelpayouts: Aviasales Data API (Markt, 48 h)](https://support.travelpayouts.com/hc/en-us/articles/203956163)
- [Travelpayouts: Aviasales Affiliate Links](https://support.travelpayouts.com/hc/en-us/articles/5711895629714)
- [Travelpayouts: ID und SubID](https://support.travelpayouts.com/hc/en-us/articles/203955653)
- [Travelpayouts: API für Partnerlinks](https://support.travelpayouts.com/hc/en-us/articles/25289759198226-API-for-Travelpayouts-partner-links)
- [Travelpayouts: Low-Cost ohne Provision](https://support.travelpayouts.com/hc/en-us/articles/205895758-Why-can-the-earnings-for-plane-tickets-be-zero-or-next-to-nothing)
- [Travelpayouts: Aviasales Programm](https://travelpayouts.com/en/offers/aviasales-affiliate-program)
- [Travelpayouts: Klook Programm](https://travelpayouts.com/en/offers/klook-affiliate-program)
- [Travelpayouts: AirHelp Programm](https://www.travelpayouts.com/en/offers/airhelp-affiliate-program)
- [Travelpayouts: Compensair Programm](https://www.travelpayouts.com/en/offers/compensair-affiliate-program)
- [AirHelp Affiliate](https://www.airhelp.com/en/affiliate/)
- [Travelpayouts: Booking.com Programm](https://www.travelpayouts.com/en/offers/bookingcom-affiliate-program)
- [Awin: Booking.com](https://www.awin.com/us/advertisers/partner/booking.com)
- [Track360: Booking.com Affiliate 2026](https://track360.io/blog/booking-com-affiliate-partner-program-operator-teardown-2026)
- [Track360: Agoda Affiliate 2026](https://track360.io/blog/agoda-affiliate-program-operator-teardown-2026)
- [Trip.com Affiliate Program](https://sg.trip.com/ask/questions/trip.com-affiliate-program.html)
- [Awin: ab-in-den-urlaub.de](https://ui.awin.com/merchant-profile/9165)
- [Awin: ltur](https://ui.awin.com/merchant-profile/12514)
- [Dertour Partnerprogramm](https://www.dertour.de/service/partnerprogramm)
- [ITS Partnerprogramm](https://www.its.de/service/partnerprogramm)
- [Euronews: EU Fluggastrechte-Reform 2026](https://www.euronews.com/my-europe/2026/07/21/air-passenger-rights-reform-what-the-new-rules-mean-for-you)
- [CAPA: EU Einigung EU261](https://centreforaviation.com/news/eu-reaches-agreement-on-eu261-passenger-rights-regulation-revisions-1362892)
- [Europäisches Parlament: Fluggastrechte](https://www.europarl.europa.eu/news/en/press-room/20260116IPR32442/european-parliament-stands-behind-air-passenger-rights)
- [eCFR 14 CFR 259.5](https://www.ecfr.gov/current/title-14/chapter-II/subchapter-A/part-259/section-259.5)
