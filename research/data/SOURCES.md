# Data sources for Hotels and Package holidays (Below)

Researched 2026-11-29. Context: Below is a free price alert site run by a private individual in Germany, Travelpayouts marker 813694, no meaningful traffic yet.
Legend: [V] verified on an official page this session. [S] secondary source only. [U] unverified or could not confirm.

## Key conclusions

- There is no free, legal, approval-free API that returns hotel or package prices per date for a new private site in 2026.
- Hotellook (the only Travelpayouts hotel price API) is dead since 2025-10-20. Travelpayouts states no other hotel brand offers an API to its partners. [V via support FAQ snippet]
- Realistic path: links and widgets now, Awin product feeds (TUI) after approval, contract APIs only with real traffic.

## 1. Travelpayouts hotels

- Hotellook: program, API, widgets and tables closed 2025-10-20; API requests return errors; old bookings still paid. [V] https://support.travelpayouts.com/hc/en-us/articles/29534131568530-FAQ-on-the-closure-of-Hotellook
- Same FAQ: "at this moment no other hotel brand offers API to Travelpayouts partners"; replace with widgets from other brands in Hotels and Accommodation. [V, quoted in search snippet; page itself returned 403]
- Booking.com via Travelpayouts: available, apply in dashboard, decision within 3 business days. 5% advertised (Booking terms cap at 4%), 1-session cookie, paid 60 to 90 days after checkout. Only content sites (travel blogs) qualify; links, banners, widgets; no API or price data. [V] https://www.travelpayouts.com/en/offers/bookingcom-affiliate-program
  - Risk: a price alert tool is not a "travel blog"; Below may be rejected or need an editorial section. [U]
- Agoda: ~6% excl. taxes, 1-day cookie (2023 article). Boosted Agoda rates only for sites with 5,000+ monthly active users. [S] https://travelpayouts.com/blog/best-hotel-affiliate-program/ , https://support.travelpayouts.com/hc/en-us/articles/33711136072338-Rules-for-Bloom-Boost-promotional-campaign
- Trip.com: up to 5% hotels via Travelpayouts (Trip.com own page says up to 7% basic tier). Links and widgets only. [S] https://travelpayouts.com/en/offers/trip-com-affiliate-program
- Hotels.com, Expedia: listed on Travelpayouts; older article says Expedia via Travelpayouts only for UK, other regions apply directly. [S] https://www.travelpayouts.com/en/offers/hotels-com-partner-program/
- Ostrovok: Russia/CIS focused, irrelevant for DACH. Klook/KKday hotels: not confirmed. [U]
- Unlock conditions per brand are shown only in the dashboard brand cards; check there. [V, general terms]

## 2. Booking.com

- Affiliate Partner Program: since mid-2025 run through networks; booking.com affiliate page now routes all sign-ups to CJ. Awin still advertises 4% on stays. [V] https://www.booking.com/affiliate-program/v2/index.html , https://www.awin.com/us/advertisers/partner/booking.com
- In May/June 2025 Booking.com terminated thousands of small direct affiliates (reports: under about 1,000 EUR/month) and steered them to CJ, Awin, Affnetmedia. [S] https://skift.com/2025/05/30/why-booking-com-cut-thousands-of-affiliate-partners-and-what-comes-next/
- Demand API (prices, availability per date): requires Managed Affiliate Partner status, signed contract, Partner Centre enabled by an Account Manager; max 2 API keys. No self-serve path; no published traffic threshold. Not realistic for a new site. [V] https://developers.booking.com/demand/docs/getting-started/prerequisites
- Approval time: Travelpayouts route 3 business days [V]; CJ route unknown [U].

## 3. Other hotel sources

- Expedia Group Rapid API (full lodging content, rates, availability): partner contract, Expedia reviews revenue, traffic, bookings; launch certification. Not for a new site. [V/S] https://partner.expediagroup.com/en-us/join-us/rapid-api , https://developers.expediagroup.com/rapid/setup/launch-requirements/b2c-standalone
- Expedia Travel Creator Program (formerly Affiliate Program): links only, terms say enrolment may require invitation; third-party guides report 3 to 5 day approval. [V terms, S timing] https://creator.expediagroup.com/lp/b/affhub/affiliate
- Agoda Partner/Search API 2.0: credentials only after "all commercial procedures are completed", IP whitelisting, certification. Affiliate Lite API exists for partners (doc dated 2018). [V] https://developer.pps.agoda.com/docs/faq , https://partners.agoda.com/Content/Documents/AffiliateLiteApi/Affiliate_Lite_API_V2.0.pdf
- Trip.com API: partner-gated (apidoc.trip.com), no published criteria. [S/U] https://apidoc.trip.com/apidoc
- Google Hotels: no public price query API. Travel Partner API is read-only reporting on your own Hotel Center feed. Scraping Google violates its terms. [V] https://developers.google.com/hotels/hotel-prices/api-reference/rest
- Amadeus Self-Service (incl. Hotel Search/Offers): portal decommissioned, keys disabled 2026-07-17; only Enterprise APIs on request. [V statement, S date] https://amadeus.com/en/industry-messaging/statement-regarding-amadeus-for-developers-portal , https://www.phocuswire.com/amadeus-shut-down-self-service-apis-portal-developers
- Hotelbeds (HBX Group) and similar bedbanks: B2B net rates for travel sellers; sign-up via developer portal, commercial agreement, mTLS. Reselling net rates in Germany implies acting as a travel seller (liability, Pauschalreiserecht if combined). Not suitable for a private alert site. [S/U] https://developer.hotelbeds.com/
- Makcorps: paid hotel price comparison API across 200+ OTAs; free trial about 30 calls, paid plans up to about 4,000 USD/month. Data is gathered from OTA sites without OTA contracts; legal risk sits with you for redisplay. [S/U, pricing page 404] https://www.makcorps.com/
- Xotelo: "free" hotel rates per date from several OTAs, keyed to TripAdvisor; no terms, no rate limits, no license published, one-person project. Do not build on it. [V page, U terms] https://xotelo.com
- Apify and similar scrapers of Trip.com/Booking: likely breach OTA terms; avoid. [S]

## 4. Package holidays DACH (all via Awin unless noted)

Awin basics: 1 EUR verification deposit, acceptance at Awin's discretion, then apply per advertiser. Private individuals: not confirmed either way. [V] https://success.awin.com/articles/en_US/Knowledge/Why-do-I-have-to-pay-the-sign-up-fee , https://awin.com/docs.awin.com/Legal/Publisher+Terms/2025/DE_Awin+AG+Publisher+terms_2025.pdf

- TUI.com DE (Awin 10102): 4% on non-cancelled hotel or package (flight plus hotel), 5.50 EUR per flight, 30-day cookie. Product data available for hotels and last-minute trips. Best candidate for a priced deal list. [V] https://ui.awin.com/merchant-profile/10102
- CHECK24 (Awin 9364): package holidays 5.5% of booking value, 60-day cookie; free white-label comparison calculators (check24.net). No feed listed. Manual approval reported. [V/S] https://ui.awin.com/merchant-profile/9364 , https://www.check24.de/partner/partnerprogramm/
- sonnenklar.TV DE/AT (Awin 14603): 70 EUR per package, 12 EUR hotel, 5 EUR flight, 30-day cookie, no feed listed. [V] https://ui.awin.com/merchant-profile/14603
- ab-in-den-urlaub DE (Invia, Awin 9369): package 3% reported; voucher partners closed; no direct linking to the site per AGB is stated as forbidden in terms, brand bidding banned. [V/S] https://ui.awin.com/merchant-profile/9369 , https://www.ab-in-den-urlaub.de/service/partner/agb
- weg.de (Awin 12224): commission voided if the user first arrived from a price comparison site; "individual product data possible". Conflicts with Below's model; low priority. [S] https://ui.awin.com/merchant-profile-terms/12224
- lastminute.de (Awin 14940): 30-day cookie, paid on travel date; white-label bookings excluded. [S] https://ui.awin.com/merchant-profile-terms/14940
- TUI Austria runs on Tradedoubler; DERTOUR and ITS have own partner programs. [V] https://www.tui.at/affiliate-programm/ , https://www.dertour.de/service/partnerprogramm
- Expedia packages: via Expedia Travel Creator Program links only. [S]
- TradeTracker, Adtraction: no DACH package operator with priced feeds found. [U]
- Typical approval time on Awin: days to about 2 weeks per advertiser. [U]
- Caching/alert terms: Awin feeds are licensed for promotion; prices must be refreshed when the feed updates and shown as "ab" prices. Check each advertiser's feed terms after approval. [U]

## 5. Travel Tuesday reality check

- Hopper (organizer of "Travel Deal Tuesday", Dec 2, 2025): claims 9 years of data show it is the biggest deal day of the holiday week; 2024 had more deals than Black Friday and Cyber Monday combined; hotel discounts 15 to 50% by destination. Self-reported, no methodology, mostly US. [V] https://media.hopper.com/news/travel-deal-tuesday-2025-brings-the-best-travel-deals-of-the-season-with-up
- Skyscanner 2025: Cyber Monday had the lowest average price per seat of the sale period; Travel Tuesday gave destination-specific drops up to 28% (Fort Lauderdale) vs the rest of year. [S] https://www.travelpulse.com/news/airlines-airports/travel-tuesday-actually-this-day-could-have-better-flight-deals
- Google Flights 2025: day of week barely matters; Tuesday cheapest booking day but only 1.3% below Sunday. [V] https://blog.google/products/search/holiday-travel-trends-2025/
- Expedia 2025 Air Hacks: Sunday is the cheapest day to book. [S] https://www.expedia.com/newsroom/expedia-2025-air-hacks-report-flight-prices-down-august-is-the-cheapest-month-and-sunday-is-the-best-day-to-book
- Going (ex Scott's Cheap Flights): no single best day to book. [S] https://www.going.com/
- NerdWallet: many Travel Tuesday prices are misleading or exaggerated vs year-round deals; resort fees average 42.41 USD/night (about 11%). [V snippet] https://www.nerdwallet.com/article/travel/what-to-do-and-not-do-when-booking-black-friday-travel-deals
- Kayak: no Travel Tuesday analysis found. [U]
- Verdict for Below: Travel Tuesday is a US marketing event with real but selective promos (mostly hotels, cruises, packages; flight effect small). Do not claim "lower prices"; say "sale promotions, compare against your alert history".

## 6. Recommendation for Below

(a) Today, no approvals
- Hotels tab: deep links (city plus dates) to Booking.com/Trip.com/Agoda through already-joined Travelpayouts brands, no prices shown. No hotel price alerts.
- Packages tab: editorial "where to look" with plain links; no prices.

(b) Within 1 to 2 weeks after applying
- Apply first: (1) Awin publisher account (1 EUR) then TUI.com DE (feed with hotel and last-minute prices), CHECK24 Reise (white-label package comparison widget), sonnenklar.TV; (2) Travelpayouts Booking.com, Agoda, Trip.com, Hotels.com brands.
- Then: TUI feed-based "Pauschalreise deals" list with "ab" prices refreshed daily, plus simple alerts on feed price drops for a saved destination and month (check TUI feed terms first). CHECK24 widget for live package search.

(c) Later (traffic, possibly a company)
- Booking.com via CJ, then Managed Affiliate Partner and Demand API for real hotel price alerts per date.
- Expedia Rapid or Agoda partner API once traffic and bookings exist.
- Avoid scraped APIs (Makcorps, Xotelo, Apify) and B2B bedbanks (Hotelbeds).
