# Below: Risiken und vorbereitete Antworten

Stand 29.11.2026. Gilt für die 48 Stunden rund um Travel Tuesday und danach. Sortiert nach Dringlichkeit.

Legende: **Wahrscheinlichkeit** (W) und **Schaden** (S) jeweils niedrig / mittel / hoch.

---

## Teil 1: Risiken

### R1. Kein Impressum und keine Datenschutzerklärung auf der Website (W hoch, S hoch)

- **Befund:** Die App hat aktuell nur `/`, `/setup`, `/demo` und `/w/[id]`. Keine Impressums-, keine Datenschutzseite.
- **Warum kritisch:** Kommerzielle Websites und kommerzielle Social-Media-Profile aus Deutschland brauchen ein leicht erreichbares Impressum (§ 5 DDG). Die Website verarbeitet personenbezogene Daten (optionale E-Mail, Telegram-Chat-ID, Push-Abos), also braucht es eine Datenschutzerklärung (DSGVO Art. 13). Fehlen beide, drohen Abmahnungen, und genau der Kommentar "is this a scam?" lässt sich ohne Impressum nicht gut beantworten.
- **Gegenmaßnahme:** Vor dem ersten Post `/impressum` und `/datenschutz` live stellen, im Footer verlinken. Für das Impressum eine ladungsfähige Anschrift nutzen; wer die Privatadresse nicht zeigen will, nutzt eine Geschäftsadresse bzw. einen seriösen Impressums-Service (Zulässigkeit kurz prüfen). Datenschutzerklärung nennt: Supabase (Hosting der Daten), Cloudflare, Telegram, Resend (falls aktiv), Travelpayouts und Partner-Links, Web Push.

### R2. Reichweitensperre oder Bann durch Account-Verhalten (W mittel, S hoch)

- **Auslöser:** Gleiche Datei auf mehreren Accounts, Accounts liken sich gegenseitig, gekaufte Views/Follower, Automatisierung, VPN/Emulator, sehr viele Posts in kurzer Zeit, viele Links in Kommentaren unter fremden Videos (Spam-Muster).
- **Gegenmaßnahme:** Regeln in `PLAN_48H.md`, Abschnitt 3. Unter fremden Videos nie die Domain posten. Max. 3 Accounts.
- **Wenn es passiert:** Video "nicht für For You geeignet": in TikTok Studio Grund ansehen, Einspruch einlegen (geht in der App). Account gesperrt: Einspruch einlegen, **kein Ersatz-Account anlegen** (Umgehung einer Sperre ist selbst ein Verstoß und trifft dann alle Accounts auf dem Gerät).

### R3. Urheberrecht bei Account 3 (W mittel, S hoch)

- **Auslöser:** Fremde Clips herunterladen und neu hochladen, auch mit Credit. Stitch/Duet bei Videos, bei denen es deaktiviert ist (geht technisch nicht, aber Umgehung per Download). Fremde Clips in Reels/Shorts oder Ads weiterverwenden. Chart-Musik auf Business-Konten.
- **Folgen:** Löschung, Copyright-Strike, Ausschluss vom For-You-Feed (unoriginal content), bei Wiederholung Sperre. In DE zusätzlich Abmahnrisiko.
- **Gegenmaßnahme:** Nur Stitch/Duet mit aktiviertem Button, sonst Variante "eigene Worte statt Clip". Schriftliche Erlaubnis per DM speichern. Nur Commercial Music Library oder Originalton. Stitches nie außerhalb von TikTok verwenden.

### R4. Irreführende Preisangaben (W mittel, S hoch)

- **Auslöser:** "Usually EUR 116, now EUR 73" ist nicht echt oder veraltet; Preis aus dem Cache (meist unter 48 h alt) stimmt beim Klick nicht mehr; Gepäck ist nicht enthalten; Aussagen wie "cheapest guaranteed", "Airlines hassen diesen Trick"; Prozentangaben ohne Basis.
- **Rechtlicher Rahmen:** UWG §§ 5, 5a (Irreführung, Vorenthalten wesentlicher Informationen), in den USA FTC Act Section 5 (deceptive practices). Vergleichspreise müssen eine nachvollziehbare Basis haben.
- **Gegenmaßnahme:**
  - Nur Zahlen zeigen, die die App bei der Aufnahme wirklich angezeigt hat. Datum und Uhrzeit in Bild oder Caption.
  - "Usually" erklären können: typischer Preis dieser Strecke im gewählten Zeitraum, berechnet aus aktuellen Suchdaten (so steht es im Code, `lib/prices.ts`).
  - Standardsatz in jedem Preis-Video: "Prices from recent searches, confirmed on the booking page." / "Preise aus aktuellen Suchen, auf der Buchungsseite bestätigt."
  - Nie "garantiert", nie "immer", nie "der günstigste".
  - Gepäck: in Videos nicht behaupten, dass es enthalten ist.

### R5. Fehlende Werbekennzeichnung (W mittel, S mittel)

- **Auslöser:** Disclosure-Schalter vergessen; Freund/UGC-Creator tritt als neutraler Nutzer auf; Affiliate-Provision nicht erwähnt.
- **Rahmen:** TikTok verlangt den Schalter "Content-Offenlegung" für Inhalte, die eine Marke, ein Produkt oder einen Dienst bewerben; laut Drittquellen werden fehlende Schalter seit 2025 aktiv gedrosselt oder entfernt, nach TikTok-Angaben kostet der Schalter selbst keine Reichweite. In DE UWG § 5a Abs. 4 (kommerzieller Zweck muss erkennbar sein), in den USA FTC Endorsement Guides und die FTC-Regel gegen gefälschte Bewertungen und Testimonials (2024).
- **Gegenmaßnahme:** Schalter in jedem Post ("Deine Marke"); Provisionszeile in jeder Caption; bezahlte Personen sagen das im Video ("bezahlte Zusammenarbeit") und nutzen auf eigenen Accounts "Paid partnership" plus "Werbung" am Caption-Anfang. Keine erfundenen Erfahrungsberichte.

### R6. KI-Inhalte ohne Label (W niedrig, S mittel)

- **Auslöser:** KI-Avatar, KI-Stimme, die wie ein echter Mensch klingt, KI-generierte "Nutzer".
- **Rahmen:** TikTok verlangt ein Label für realistische KI-Inhalte; setzt TikTok das Label automatisch, lässt es sich nicht mehr entfernen. EU AI Act Art. 50 (Transparenz bei Deepfakes, seit August 2026 anwendbar; aktuelle Auslegung prüfen).
- **Gegenmaßnahme:** In den 48 Stunden kein KI-Avatar. Falls doch: Schalter "KI-generiert" plus On-Screen "AI avatar". Nie als echte Person mit echter Erfahrung darstellen.

### R7. Auto-hold-Demo wird als echte Buchung verstanden (W mittel, S mittel)

- **Auslöser:** R9-Aufnahme ohne klaren Hinweis, Kommentare "Can it book for me?".
- **Gegenmaßnahme:** Jede Sekunde der Demo mit "DEMO, test mode, no real booking" / "DEMO, Testmodus, keine echte Buchung" überlagern. Im Sprechtext "noch eine Demo". Demo nie als Hauptaussage eines Videos. Antwort-Vorlage siehe Teil 2.

### R8. Der Mythos-Check geht nach hinten los (W niedrig, S mittel)

- **Auslöser:** Eigene Aussage ist ungenau (z. B. "Travel Tuesday bringt nie etwas"), der Original-Creator oder seine Community fühlt sich angegriffen, Kommentare "but I saved 40% last year".
- **Gegenmaßnahme:** Nur sagen, was belegbar ist: Preise ändern sich laufend; es gibt keinen Buchhaltungs-Stichtag; Travel Tuesday ist ein Marketing-Event mit echten Sales auf manchen Strecken, oft 15 bis 25 %; viele Deals starten früher. Creator nie namentlich verspotten. Wer wirklich gespart hat: "That's great, the sales are real on some routes. The point is it's not a bookkeeping thing." / "Super, die Sales sind auf manchen Strecken echt. Es ist nur kein Buchhaltungstrick."

### R9. Die Domain wirkt unseriös (W hoch, S mittel)

- **Auslöser:** "traveltuesday2026.com" klingt nach Saison-Deal-Seite, nicht nach Marke. Kombiniert mit "kostenlos" und neuem Account schnell "scam".
- **Gegenmaßnahme:** Marke "Below" überall vorne, Domain nur als Adresse. Impressum (R1). Gesicht auf A2. Ehrliche Grenzen aktiv nennen (S6). "Travel Tuesday" rein beschreibend verwenden, keine Andeutung einer offiziellen Verbindung zu Hopper, Airlines oder einer Kampagne; vor bezahlten Ads prüfen, ob "Travel Tuesday" in USA/EU als Marke eingetragen ist. Mittelfristig eine neutrale Marken-Domain erwägen, die alte weiterleiten.

### R10. Technik hält den Ansturm nicht aus (W niedrig bis mittel, S hoch)

- **Auslöser:** Traffic-Spitze nach einem erfolgreichen Video; Rate-Limits der Travelpayouts-API bei vielen Suchen; stündlicher Check (`pg_cron`) fällt aus; Telegram-Bot-Limits bei vielen gleichzeitigen Alarmen; iPhone-Push nur nach "Zum Home-Bildschirm"; E-Mail ohne RESEND_API_KEY nicht aktiv.
- **Gegenmaßnahme:** Vor dem Launch `/setup` prüfen, einen echten Alarm Ende-zu-Ende testen (das ist ohnehin Aufnahme R6). Während der 48 Stunden alle paar Stunden `/setup` und die letzten Alarme ansehen. In Videos nur Kanäle nennen, die laufen. Für iPhone-Nutzer im Kommentar erklären, dass Benachrichtigungen den Home-Bildschirm brauchen, oder Telegram empfehlen.

### R11. Affiliate-Programm-Regeln (W niedrig, S mittel)

- **Auslöser:** Travelpayouts und einzelne Partner (Airalo, Kiwitaxi, Mietwagen) haben eigene Regeln zu Traffic-Quellen, Marken-Nutzung und irreführender Werbung. Verstoß kann Provisionen kosten oder zur Sperre führen.
- **Gegenmaßnahme:** In den Programmbedingungen kurz prüfen, dass Social-Media-Traffic erlaubt ist und Partner-Logos/Marken nicht in Videos verwendet werden dürfen oder nur nach Vorgabe. In Videos keine Partner-Logos groß zeigen.

### R12. Privatsphäre des Gesichts (W mittel, S mittel)

- **Auslöser:** Gründer wird mit Gesicht, Name und (über das Impressum) Adresse sichtbar. Hasskommentare, Belästigung.
- **Gegenmaßnahme:** Geschäftsadresse fürs Impressum, keine Wohnungs- oder Ortshinweise im Bild, Kommentarfilter in TikTok aktivieren (Einstellungen > Privatsphäre > Kommentare > Filter für Schlüsselwörter), Gesicht optional "face-light" (siehe Plan, Abschnitt 9).

### R13. Neue Accounts bekommen kaum Reichweite (W hoch, S niedrig)

- **Realität:** Kein Risiko im Sinne von Schaden, aber Frustrationsquelle. 200 bis 2.000 Views pro Video sind normal.
- **Gegenmaßnahme:** Erfolg an Watches auf der Website messen, nicht an Views. Video-Antworten auf Kommentare nutzen. Nicht löschen, nicht Accounts neu anlegen.

### R14. Gesprächsformat in Kommentaren eskaliert (W mittel, S niedrig)

- **Auslöser:** "Scam", "Werbung", "Bot", "Google Flights kann das auch".
- **Gegenmaßnahme:** Vorlagen unten. Ruhig, sachlich, kurz. Beleidigungen löschen, Kritik stehen lassen.

---

## Teil 2: Kommentar-Antworten (DE und EN)

Ton: kurz, freundlich, ohne Emojis, ohne Ausrufezeichen-Ketten. In der Sprache des Fragenden antworten. Bei wiederkehrenden Fragen: Video-Antwort drehen.

**"Is this a scam?" / "Ist das Abzocke?"**
- EN: `Fair question. It's free, no account, no card. You book and pay directly with the airline or booking site, we never see payment details. We earn a small commission if you book through our link. Who's behind it is on the legal notice page at traveltuesday2026.com.`
- DE: `Berechtigte Frage. Kostenlos, kein Konto, keine Karte. Gebucht und bezahlt wird direkt bei Airline oder Portal, Zahlungsdaten sehen wir nie. Wir bekommen eine kleine Provision, wenn du über unseren Link buchst. Wer dahinter steckt, steht im Impressum auf traveltuesday2026.com.`

**"Why is it free? What's the catch?" / "Warum kostenlos? Wo ist der Haken?"**
- EN: `Affiliate commission. If you book through our link, the provider pays us a bit. Same price for you.`
- DE: `Provision. Buchst du über unseren Link, zahlt der Anbieter uns etwas. Für dich bleibt der Preis gleich.`

**"I clicked and the price was higher." / "Beim Klick war der Preis höher."**
- EN: `Thanks for flagging. Our prices come from recent searches, usually less than 48 hours old, so they can move before you click. The booking page always shows the live price. If you set a max price, we only ping you when it's below that again.`
- DE: `Danke für den Hinweis. Unsere Preise stammen aus aktuellen Suchen, meist unter 48 Stunden alt, und können sich bis zum Klick ändern. Die Buchungsseite zeigt immer den aktuellen Preis. Mit Maximalpreis melden wir uns erst wieder, wenn er darunter liegt.`

**"Google Flights / Skyscanner / Hopper does this." / "Kann Google Flights auch."**
- EN: `They're good tools, use whatever works for you. Below is simple: no account, you set your exact max price, and you get the booking link on Telegram or as a notification when it drops below.`
- DE: `Gute Tools, nimm, was für dich passt. Below ist bewusst simpel: kein Konto, du setzt deinen genauen Maximalpreis und bekommst den Buchungslink per Telegram oder Benachrichtigung, wenn er darunter fällt.`

**"Does it work from [city]?" / "Geht das ab [Stadt]?"**
- EN: `Most airports worldwide work. Type the city or code on traveltuesday2026.com. Tell me your route and I'll check it in a video.`
- DE: `Die meisten Flughäfen weltweit gehen. Stadt oder Code auf traveltuesday2026.com eintippen. Schreib mir deine Strecke, ich prüfe sie in einem Video.`

**"Is December 1st cheaper or not?" / "Ist der 1. Dezember nun billiger oder nicht?"**
- EN: `Some airlines and booking sites run sales, on some routes 15 to 25% off, and many started a week early. But there's no bookkeeping trick that lowers all prices that day. Watching your specific route is more reliable.`
- DE: `Manche Airlines und Portale machen Sales, auf manchen Strecken 15 bis 25 %, viele schon eine Woche vorher. Einen Buchhaltungstrick, der an dem Tag alle Preise senkt, gibt es aber nicht. Die eigene Strecke zu beobachten ist verlässlicher.`

**"Can it book for me?" / "Bucht das für mich?"**
- EN: `Not yet. The auto-hold you saw is a demo in test mode, no real seat is reserved. Today Below sends you the booking link and you book yourself.`
- DE: `Noch nicht. Das Auto-hold ist eine Demo im Testmodus, es wird kein echter Sitz reserviert. Aktuell schickt Below dir den Buchungslink und du buchst selbst.`

**"Are bags included?" / "Ist Gepäck dabei?"**
- EN: `No, the price is the base fare. Check bags and seats on the booking page.`
- DE: `Nein, der Preis ist der Grundtarif. Gepäck und Sitzplatz siehst du auf der Buchungsseite.`

**"Do you sell my data?" / "Verkauft ihr meine Daten?"**
- EN: `No. We store your route, max price and how to reach you (Telegram, notification or optional email), only to send the alert. No account, nothing sold. Details in the privacy policy on the site.`
- DE: `Nein. Wir speichern Strecke, Maximalpreis und wie wir dich erreichen (Telegram, Benachrichtigung oder optional Mail), nur für den Alarm. Kein Konto, nichts wird verkauft. Details in der Datenschutzerklärung auf der Seite.`

**"Why Telegram?" / "Warum Telegram?"**
- EN: `It's instant and free, and the booking link opens in one tap. Browser notifications work too, on iPhone after adding the site to your home screen.`
- DE: `Sofort, kostenlos und der Buchungslink öffnet mit einem Tipp. Browser-Benachrichtigungen gehen auch, auf dem iPhone nach "Zum Home-Bildschirm".`

**"Notifications don't work on my iPhone." / "Benachrichtigungen gehen auf dem iPhone nicht."**
- EN: `On iPhone, open the site in Safari, tap Share, "Add to Home Screen", open it from there and turn on notifications. Or use Telegram, that works everywhere.`
- DE: `Auf dem iPhone die Seite in Safari öffnen, Teilen, "Zum Home-Bildschirm", von dort öffnen und Benachrichtigungen einschalten. Oder Telegram, das geht überall.`

**"This is an ad." / "Das ist Werbung."**
- EN: `Yes, it's our own product and it's marked as such. Free to use either way.`
- DE: `Ja, ist unser eigenes Produkt und so gekennzeichnet. Nutzen kostet trotzdem nichts.`

**"Bot account" / "AI" / "Ist das KI?"**
- EN (A1/A3): `No bot. Small team, real screen recordings from the app. Ask me anything.`
- DE (A2): `Kein Bot, ich bin's wirklich. Frag gern alles.`

**"You stole this video." (A3)**
- EN: `This is a Stitch, which the creator enabled, and they're credited automatically. If they'd like it down, we'll remove it right away.`
- DE: `Das ist ein Stitch, den der Creator freigegeben hat, und er ist automatisch verlinkt. Wenn er das nicht möchte, nehmen wir es sofort runter.`
- Wenn sich der Original-Creator meldet und es nicht möchte: sofort löschen, kurz danken.

**Eigener Fehler (falsche Zahl, falsche Aussage)**
- EN: `You're right, that was wrong. [Correct fact]. Thanks for catching it, I've pinned this.`
- DE: `Stimmt, das war falsch. [Richtiger Fakt]. Danke, ich hab das angepinnt.`
- Die Korrektur anpinnen. Bei einem wesentlichen Fehler im Video: auf privat stellen, korrigiert neu drehen.

---

## Teil 3: Wenn etwas schiefgeht: Ablauf

1. **Video entfernt oder eingeschränkt:** TikTok Studio öffnen, Grund lesen, Einspruch einlegen. Bis zur Entscheidung kein ähnliches Video auf demselben Account.
2. **Copyright-Meldung:** Video sofort entfernen, nicht erneut hochladen, nicht anfechten, wenn der Clip fremd war. Format für A3 auf "eigene Worte statt Clip" umstellen.
3. **Account gesperrt:** Einspruch. Keine neuen Accounts auf demselben Gerät, bis die Sperre geklärt ist.
4. **Abmahnung (DE):** Nichts unterschreiben, Fristen notieren, Anwalt für Wettbewerbs-/Medienrecht. Vorbeugung: R1, R4, R5.
5. **Technischer Ausfall bei Viralität:** Angepinnten Kommentar aktualisieren ("Lots of traffic right now, alerts may be delayed by an hour" / "Gerade viel los, Alarme können sich um eine Stunde verzögern"), Fehler beheben, nicht weiter posten, bis es läuft.
