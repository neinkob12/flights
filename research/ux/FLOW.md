# Below: search and alert flow research

Date: 2026-11-29. Public sources only (help centers, product blogs, guides, app store reviews). No site was scraped or automated.
Confidence tags: [src] backed by a cited source, [obs] widely known UI pattern not re-verified this session, check in the live app before copying copy word for word.

## 1. Kiwi.com (primary reference)

Search form, mobile and web
- Trip types above the From field: Return, One-way, Multi-city, Nomad [src: Going]. Passengers, bags and cabin class sit in the same row (Return, Economy, Passenger) [src: Kiwi alerts page].
- From: prefilled from location, with a prompt to add nearby departure airports [src: Going]. Several origins can be chips in one field [obs].
- To: accepts airport, city, country, continent, point of interest. Tapping the empty field offers "Anywhere" [src: Going, Kiwi].
- Radius: "Airport radius" option; map lets you draw adjustable circles around departure and arrival areas, default about 250 km [src: Kiwi page, Going, Travelpayouts Kiwi API doc].
- Dates: Departure and Return both default to "Anytime" [src: Going]. Calendar shows a price on each date; tap a month name to select the whole month; click and drag to set a range for departure or return; buttons "Set Dates" then "Explore" [src: Going].
- Flexibility: next to "anytime" you can widen a date by "+1, +3, and +5 days" [src: Kiwi stories].
- Length of stay: labeled "Time of stay" on the deals page [src: Kiwi]. Return date picker has a "Nights in destination" mode (range such as 2 to 4 nights) instead of a return date [obs]. Users report setting a return range is confusing and sometimes resets the departure range [src: Google Play reviews]. Lesson: keep outbound and return pickers visibly separate.
- Bags: cabin and checked bag counters inside the passengers sheet, prices update with bags [src: Going, obs].
- Stops: filter for number of stops, including "overnight stopovers"; applied globally to the itinerary, not per leg [src: Going, obs]. Per leg direct is a gap Below can fill.
- Other filters: price cap ("Set price range"), Carriers, Exclude countries, Times, Duration, Days of week, transport type (bus, train) [src: Kiwi, Going].

Results
- Anywhere results: image grid with destination, length of stay and price; sort "Popularity" or "Cheapest" [src: Going].
- Route results: sort "Best" (default), "Cheapest", "Fastest" [src: Going].

Price alerts
- Desktop: "Set up price alerts" toggle top left of results. App: bell icon top left [src: Kiwi help, Kiwi alerts page].
- Older web flow: "Create price alert" button opens a pop-up for email plus the price change you want [src: Going].
- Channels: email, push in app. Requires account [src: Kiwi help].
- Not possible for Anywhere: "Sadly, we can't send you price alerts for flights to unspecified destinations." Alternative is newsletter or Deals tab [src: Kiwi alerts page]. Below can win here.

## 2. Others, briefly

Skyscanner
- "Everywhere" as destination; "Whole month" and "Cheapest month" date options showing cheapest days for a route found in the last few days [src: Skyscanner tips].
- Date picker tabs "Specific dates" and "Flexible dates" [obs]. Checkboxes "Add nearby airports" and "Direct flights" on the form [obs].
- "Get Price Alerts" control on results; only for a specific route and dates, not Everywhere or Whole month [src: Dollar Flight Club, Skyscanner workflow guide].

Google Flights
- "Date grid" (cheapest combos green, priciest red) and "Price graph" (fares over months for a chosen trip length, adjust length with plus and minus) [src: Google blog, help center].
- Calendar shows a price under each day, lowest days in green [obs].
- Price insight: "Prices are currently low / typical / high for your search", with a sentence like "The least expensive flights for similar trips usually cost between X and Y" and a range bar [src: Google blog; exact sentence obs].
- "Track prices" toggle for the route, plus "Any dates" toggle for flexible tracking; email when the minimum drops significantly, and emails when prices are likely to rise [src: Google help].
- Manage on "Tracked flights" page with notification toggle and "Remove" [src: Google help].

Hopper
- Color coded calendar, green cheapest to red most expensive, then "Select These Dates" [src: Going].
- Prediction: "Wait" or "Buy now" with expected direction ("Prices are expected to drop") [src: Going; wording obs].
- Watch: "Watching" on by default after a search; push notifications required [src: Going, Comparably].
- Price Freeze: paid deposit locks a fare for a window [src: Going, Thrifty Traveler]. Not relevant for a free alert app, but its "lock the decision now" framing is.

## 3. Data feasibility (Travelpayouts / Aviasales)

- Below already calls `GET /aviasales/v3/prices_for_dates` (lib/prices.ts). It returns cheapest cached tickets found by users in the last 48 hours; `departure_at` and `return_at` accept YYYY-MM-DD or YYYY-MM for a whole month [src: Travelpayouts help, dev.to guide].
- Destination optional: the help article text says "if you don't specify the origin parameter, you must set the destination", and `unique` is "returning only unique routes, if only origin specified" [src: Travelpayouts help as quoted in search]. So origin only plus `unique=true` should return one cheapest ticket per destination, which is the Anywhere list. The official page returns 403 to fetchers; confirm with one live call before building on it.
- Cheapest destinations alternatives: legacy `/v1/city-directions` (maps to prices_for_dates with sorting=route and unique=true), `/v2/prices/latest` and month-matrix return cheapest recent tickets when origin and destination are omitted [src: travelpayouts-js, Travelpayouts slate docs].
- Calendar: `/aviasales/v3/grouped_prices` gives minimum prices grouped by day or month [src: Price Map docs pointer, third party table]. One call per month for the calendar, or a month-wide prices_for_dates call reduced to min per day.
- Honest limit: prices are cached, not live. Empty days are common. Show "No recent price" instead of hiding the day.

## 4. Recommended mobile flow for Below

Style: monochrome, system font, iOS grouped lists, segmented controls, black primary button, no emojis (see repo feedback). One task per screen, bottom sheets for pickers.

Screen 1. Search
- Top segmented control: "Flights" | "Hotels" | "Package holidays". Hotels and Package holidays show "Coming soon" helper text and a "Notify me" link.
- Trip type segmented control: "Return" | "One way".
- Grouped list rows: "From" (value "Choose airport"), swap button between rows, "To" (value "Anywhere" by default), "Dates" (value "Any time"), "Travellers" (value "1 adult, Economy").
- Sticky primary button: "See prices". Helper text under it: "Below checks cached fares from the last 48 hours."

Screen 2. From sheet
- Search field placeholder: "City or airport". Section "Nearby" lists airports with distance ("12 km"). Row "Use all airports in {city}" with checkbox. Footer button "Done".

Screen 3. To sheet
- First row "Anywhere" with helper "See the cheapest places from {origin}". Then search field "City, airport or country". Selecting a country shows "All airports in {country}". Button "Done".

Screen 4. Dates sheet (calendar range picker)
- Header tabs: "Outbound" | "Return" (Return hidden for One way). Scrolling months, each day cell shows the day number and a small price ("€42"), cheapest days in bold black, days without data in light grey with no price.
- Tap 1 picks outbound, tap 2 picks return; range filled in light grey. Tap a month name to select "Whole month".
- Under the calendar, per leg flexibility chips. Label "Outbound flexibility": "Exact dates" | "±1 day" | "±3 days" | "±7 days". Label "Return flexibility": same chips.
- Alternative return mode link: "Set nights instead", which shows a stepper "Nights in destination: 3 to 5".
- Summary line: "Fri 12 Dec ±1 day to Sun 21 Dec ±3 days, 9 nights". Sticky button: "Apply dates".

Screen 5. Travellers and stops sheet
- Steppers: "Adults", "Children 2 to 11", "Infants under 2". Segmented "Economy" | "Premium" | "Business".
- Section "Stops": switch "Direct outbound only", switch "Direct return only". Helper: "Direct fares can be rarer in cached data, so alerts may fire less often."
- Button "Done".

Screen 6a. Results, Anywhere
- Title "Cheapest from {origin}". List rows: city, country, "from €58", trip summary "12 to 19 Dec, direct". Sort segmented "Cheapest" | "Direct first". Tap a row goes to Screen 6b with that destination.
- Footer card: "Watch Anywhere" with helper "Get told when any destination drops below your price." (the gap Kiwi and Skyscanner leave).

Screen 6b. Price insight (route)
- Headline: "€84 is the lowest price now".
- Range bar with three zones and a marker, caption "Typical for this route: €90 to €130". Status line, one of: "Prices are low right now" | "Prices are typical" | "Prices are high right now".
- Helper: "Based on cached prices from the last 48 hours and the last 60 days."
- Section "Alert me when the price is below": preset chips "Good deal €80" (about 10 percent under typical low), "Great deal €70" (about 20 percent under), "Custom". Custom opens numeric field "Your price".
- Mini calendar strip of the selected range with daily prices; tap to jump to that date.
- Sticky button: "Set alert at €80".

Screen 7. Alert channel sheet
- Title "How should we tell you?". Radio list: "Telegram" (helper "Fastest. Opens the Below bot."), "Notification" (helper "On this device. Add Below to your Home Screen first on iPhone."), "Email" (field "Email address").
- Switch "Also send a weekly summary". Button "Create alert". Fine print: "Free. Unsubscribe anytime."

Screen 8. Confirmation
- Title "Watching {Origin} to {Destination}". Text "We will tell you when it drops below €80." Buttons "Done" and secondary "Add another".
- Alerts list row: route, dates with flexibility, target price, current price, switch to pause, swipe "Delete".

## 5. Ten details to copy

1. Calendar day cell: day number on top, tiny price below in tabular numerals; lowest prices bold, missing data grey dash (Kiwi, Google, Hopper).
2. Two step range tap with a filled band between dates, and a summary line updating live above the sticky button.
3. Flexibility chips directly under the calendar, separate for outbound and return (Kiwi +1/+3/+5, Skyscanner flexible tab); fixes Kiwi's confusing return range.
4. "Anywhere" as the first row of the To sheet, not hidden in search (Kiwi, Skyscanner Everywhere).
5. Bottom sheets for every picker with drag handle, detents at medium and large, and a sticky "Done" or "Apply" button.
6. Sticky primary button pinned above the safe area, full width, black, scale 0.97 on press.
7. Price insight range bar with low / typical / high zones and a marker, one plain sentence of context (Google Flights).
8. Preset target chips with the euro amount on the chip ("Good deal €80") so users never type a number unless they want to.
9. Per leg direct switches in the travellers sheet, with honest helper text about fewer matches.
10. One tap alert after insight, with channel chosen once and remembered, plus a manage list with pause switch and swipe to delete (Google Tracked flights, Kiwi bell).

## Sources
- Kiwi help, price alerts: https://www.kiwi.com/en/help/booking-trips-117/article/price-alerts-84
- Kiwi flight price alerts page: https://www.kiwi.com/en/cheap-flights/travel-hacks/flight-price-alerts/
- Kiwi flexible dates and destination search: https://www.kiwi.com/stories/flexible-dates-and-destination-flight-search/
- Going, how to use Kiwi: https://www.going.com/guides/how-to-use-kiwi-to-save-on-flights
- Kiwi app on Google Play (reviews): https://play.google.com/store/apps/details?id=com.skypicker.main
- Travelpayouts Kiwi affiliate API (radius): https://support.travelpayouts.com/hc/en-us/articles/360019237899
- Skyscanner whole month guide: https://www.skyscanner.ca/tips-and-inspiration/use-skyscanner-like-a-pro
- Skyscanner trip planning features: https://www.skyscanner.com/flights/advice/plan-your-trip-with-skyscanner
- Dollar Flight Club, Skyscanner: https://dollarflightclub.com/articles/how-to-use-skyscanner/
- Google Flights track prices help: https://support.google.com/travel/answer/6235879?hl=en
- Google Flights best fares help: https://support.google.com/travel/answer/7664728?hl=en
- Google blog, find deals: https://blog.google/products/travel/google-flights-find-deals/
- Google blog, trip planning: https://blog.google/products/travel/new-ways-make-trip-planning-easier-and-cheaper
- Going, how to use Hopper: https://www.going.com/guides/how-to-use-hopper
- Hopper help, price freeze: https://help.hopper.com/en_us/price-freeze-for-flights-how-to-redeem-your-price-freeze-ry2fKOtv
- Travelpayouts Aviasales Data API: https://support.travelpayouts.com/hc/en-us/articles/203956163
- Travelpayouts API reference (legacy): https://travelpayouts.github.io/slate/
- travelpayouts-js wrapper: https://github.com/alcovegan/travelpayouts-js
- dev.to Travelpayouts guide: https://dev.to/arpa/how-i-gave-my-ai-agent-live-flights-stays-full-travelpayouts-guide-20oh
