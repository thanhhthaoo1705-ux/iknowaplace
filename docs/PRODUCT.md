# iknowaplace — product brief

## Project goal
iknowaplace is a **portfolio project**. It demonstrates the ability to design a product and to build and automate it with AI and Claude Code.

- **Aim:** a polished, fully working website, not user growth. Every core feature must work end to end on a live URL, on mobile and desktop.
- **The website stands on its own as a consumer product.** It does not explain how it was built: there is no "How it works" page, no pipeline stats and no AI internals on the site.
- **The automation is the showcase.** Places are found, checked and tagged by an AI pipeline, not typed in by hand (apart from the Insider picks that test it).
- **The build story belongs in the repo and the owner's portfolio site:**
  - the README and architecture notes
  - the product docs
  - the pipeline run reports
  - the answer-key accuracy write-up
  - the commit history
- **Budget:** keep costs minimal ((amount) for the whole project). Every paid service must have a hard cap.

## Product vision
"I know a place." A London guide to **candlelit, romantic and intimate** restaurants and bars.

**Audience:** people planning an evening that should feel special: a date, a catch-up, a celebration or a quiet night to themselves.

**USP:** a sharply curated niche. Every place on the site has passed the same entry rule, so browsing is a pleasure rather than a search.

**Entry rule (who gets on the site):** a place must have **low, warm light from a real flame (candles or oil candles)** *and* feel **romantic or intimate**. All three are not required: a candlelit wine bar that suits a friend catch-up as well as a date qualifies.
- **Candlelit is the must-have.** A romantic place without low, warm light does not qualify, and neither does one lit only by electric lamps (owner, 29 Dec 2026; was "candles or lamps"). The owner checked every place on the list that day: all have candles or oil candles.
- **Noise, size and formality don't matter.** A loud, buzzy place qualifies if it is candlelit and romantic or intimate.
- The rule applies to every place on the site, Insider picks and AI-recommended alike.

**What counts as a place:** restaurants, wine bars, cocktail bars and pubs in London. Cafés, brunch spots, pop-ups and supper clubs (no fixed address or hours) are out of scope.

## User journey
1. **Entry:** one of two short films (see Entry animation below). A "Skip to the candlelight →" link (wording: owner, 23 Dec 2026; was "Skip to places →") is always visible, and a "Find a candlelit place" button appears on the final frame (wording: owner, 23 Dec 2026; was "Find a place"); both dissolve into step 2 (owner, 19 Dec 2026).
2. **A candlelit table for…** (owner, 29 Dec 2026; was "What's the occasion?", but a visitor hadn't realised every place is candlelit) One tap, five options: date night · special occasion · friends' night out · family · just me. Under the heading, one line says what the site is: "London's candlelit tables, for every kind of evening." (owner, 23 Dec 2026; chosen over a tagline under the logo).
3. **Where?** Neighbourhoods grouped by zone, plus **Anywhere in London**. No place counts are shown (owner, 14 Dec 2026: never show our own data numbers in the UI; the filter is the one exception, 17 Dec 2026). Neighbourhoods with fewer than 3 places are hidden.
4. **Results list** (Airbnb-style): every matching place as a card, with a filter bar above (price · cuisine · type). In the 3D redesign this is the **List view**, one of two ways to browse an area alongside the candlelit street (see List view below).
5. **Detail page:** more photos, why it's on the list, ♡ save and "Book a table ↗" (see Booking links).
6. **Saved:** ♡'d places, kept in localStorage.

Occasion and area can be changed from the results page without starting again.

## Screens
- **Entry:** one of two short films, picked at random per visit (the letter, three acts; the miniature, two acts); always-visible skip link; a "Find a candlelit place" button on the final frame; both dissolve into "A candlelit table for…".
- **Occasion:** five large options; tapping one moves on.
- **Where to?** (the 3D redesign; built into the site 19 Dec 2026): a panel over the night map lists Anywhere in London ("the whole city") and the zones with places for the occasion, each with its three neighbourhoods with the most places (no counts), plus "← <occasion>" to go back. The zones are also labelled on the map (see The zone map). Choosing one zooms into it and fades into its street; the neighbourhood is then picked with the street's filter. On a narrow screen, a map label that can't fit beside the panel is hidden (the panel lists every zone).
- **The street** (`/street?occasion=…&zone=…`, no zone = Anywhere; built into the site 19 Dec 2026): the 3D candlelit street exactly as in the prototype (its engine is copied unchanged by `scripts/port-street.mjs`; pictures as WebP copies by `scripts/street-pictures.mjs`), with its Street | List switch, filter, place panel and "The idea". A link opens the street directly, dropping down into it as after the map's zoom.
- **Results and Place detail** (the first, pre-3D pages, specified here until 19 Dec 2026): replaced by the street's List view (see List view below) and its place panel; removed from the site with `ClassicLayout` on 19 Dec 2026.
- **Saved** (`/saved`; 19 Dec 2026): the prototype's "Saved" link went nowhere, so on the site it opens the visitor's saved places as a List view: the street's own cards, place panel and filter, titled "Saved" with "The places you've kept", in the order they were saved, from every occasion. Empty: "Nothing saved yet. Tap ♡ on any place to keep it here." (no Filter). "← Map" goes to "Where to?". A saved place that has closed quietly drops out. On a phone the Street | List switch and Filter sit on their own row under "Saved", clear of the logo.
- **Labels (locked 29 Nov 2026):** three cases, shown on cards and the detail page:
  - **"Insider's pick"**: the owner's favourites (37 at launch, chosen 29 Nov 2026; about 1 in 4 places). Marked with the "Insider's pick?" yes/no column in `data/insider-picks.xlsx`, and in `pipeline/reviews/review.xlsx` for AI-found places; blank means no. On an AI-found place it **replaces** "AI-recommended": the owner has personally vouched for it.
  - **"AI-recommended"**: other places found and tagged by the pipeline.
  - **no label**: every other hand-chosen place.
  - In the repo, "Insider picks" still names the sheet, the `insider` source and the answer key; only the on-site label is reserved for favourites.
- **Footer / About line:** "Every place is chosen by hand, apart from those marked AI-recommended, which are found and tagged with AI help and spot-checked. Insider's picks are my favourites." Plus OpenStreetMap and Google attribution. **Dropped (owner, 19 Dec 2026):** the 3D journey, like its prototype, has no footer. Each AI-found place says "Suggested by AI" on its card and in its panel instead, and credits sit under the List view and in the panel.

## Photos and live details (Google)
- **No opening hours or ratings (owner, 19 Dec 2026):** these places are hard to get into on the day, so today's hours don't help anyone plan; the booking page (or Google Maps) has the hours. The place panel asks Google only for the photo list (free) and the photos, so the budget goes on photos. The hours notes below are kept as history.
- Photos, opening hours, open-now status and rating are **loaded live from Google** using each place's stored Google Place ID. They are never copied into our own files.
- **Our own design:** Google's data is shown inside the iknowaplace layout, not Google's ready-made component. Required attribution is part of the design. **Photo credits (owner, 19 Dec 2026):** each photo has a quiet line under it, just "© <photographer>" (small, grey, plain case; the name links to their Google profile where a link can go, underlined only on hover). "Google Maps" is named once at the foot of each place panel ("Photos and hours: Google Maps · Map data © OpenStreetMap contributors") and of each List view ("Photos: Google Maps · …"); Google allows one attribution per container, but the photographer's name must stay next to each photo.
- Uses a Google **browser key**, restricted to the site's domain and to the specific Google APIs used. No backend is needed.
- **Decided (29 Nov 2026): cost cap.** Google has no per-day limit for Places API (New), only per-minute limits, and budget alerts don't stop spending. So:
  - Two keys. A **browser key** for the site, restricted to the site's addresses (localhost for now, the live domain at deploy) and to the Places API. A **pipeline key** for Place ID lookups, kept in `.env` and restricted to the Places API.
  - Low per-minute limits on each Places request type.
  - Budget email alerts at 20%, 60% and 100% of the budget ((amount) and (amount) on the (amount) budget; they scale automatically when the budget changes).
  - A **hard cap at (amount)**: a budget notification triggers a small Cloud Run function that switches billing off for the project (Google's documented "cap costs by disabling billing" pattern). Every Google request then fails, and the site falls back to the candle-glow image.
  - **Daily limits (decided 29 Nov 2026):** Google does offer per-day limits for each Places request type (found in the project's quota settings, though the docs only mention per-minute ones). Until the site is finished and deployed: a set number of photos and 200 place requests a day (since 19 Dec 2026 the site's place requests are only free photo lists; hours are no longer looked up) (300 searches for the pipeline). After deploy: lower, about a set number of photos a day; the exact number is decided at deploy with the cost shown. Places features we don't use (autocomplete, nearby search, reviews, media) are set to 0 a day.
  - **Photos per place (decided 29 Nov 2026; layout updated 18 Dec 2026):** **1 photo per card** on the results list (loaded when the card nears the screen) and **3 photos per place in total**: on the detail page, one large main photo (the card's photo reused) sits above "Why it's on the list", and 2 smaller photos below it load when scrolled to. Photos are cropped to fit their frame (`object-fit: cover`), never stretched. Each detail page also has **1 quote card**, the "why it's on the list" line designed like a "blind date with a book" parcel (brown paper, string, a tag), which replaces the plain paragraph and sits **between the main photo and the 2 smaller photos**; the booking links follow the photos. A card or detail page with no photo shows a "book cover" (the name on the same paper). Each photo is paid for once per visit: Google returns a reusable image address (`skipHttpRedirect`), kept in memory for the visit only, never stored. Choosing an occasion, area or filters never calls Google.
  - **Budget after launch (owner; (amount) decided 29 Nov 2026, raised to (amount) on 18 Dec 2026):** **(amount) a month for the first 3 months after launch**, then **(amount) a month**. At launch: budget cap and switch-off raised to (amount) (alerts at 20/60/100%), daily limits a set number of photos** (owner, 23 Dec 2026: worst case worst case under the budget) and **500 Place Details** (only the free photo-list calls since hours were dropped; kept above the photo limit so it never blocks a photo first). Set on launch day, 23 Dec 2026 (budget raised to (amount) the same day); live at https://iknowaplacelondon.com (also https://iknowaplace-nine.vercel.app). **Drop back to (amount) on 23 Mar 2027.** **The switch-off fires at (amount) not (amount) (owner, 23 Dec 2026):** the function stops billing at just under the budget (`infra/billing-cap/decide.js`; (amount) on the later (amount) budget), because Google reports costs a few hours late; an email alert goes out at the same point (alerts at 20%, 60%, 97% and 100%). Three months after launch: back to (amount) and about a set number of photos a day. These are caps, not expected spend.
  - **Per-visitor allowance:** 40 Google photos per browser per day (a count in localStorage, no Google content), so one very keen browser can't use up the day for everyone. After that, that visitor sees the candle-glow fallback. **The first time a photo is held back each day, a note explains why (owner, 23 Dec 2026)**, on laptop and phone, in the same circle as the phone tip, without the number: "A small confession. The photos come from Google, and each one costs me a little, so everyone gets a daily share. / You've seen yours. They'll light up again after midnight, the places stay put." (two paragraphs with a gap between, balanced lines so no line holds one word) Button: "Carry on". Once a day (a "told" mark next to the count), `src/components/PhotoNotice.tsx`.
  - Free monthly allowances (checked 29 Nov 2026 on Google's pricing page): Place ID lookups (Text Search, IDs only) and photo lists (Place Details, IDs only) are unlimited. Photos are 1,000 a month, then $7 per 1,000. Hours and rating (Place Details Enterprise) are 1,000 a month, then $20 per 1,000. Business status (Place Details Pro) is 5,000 a month.
- **Cost control:**
  - the list loads **one photo per card**, lazily (only when the card scrolls into view); extra photos load on the detail page only
  - set a hard daily request limit in Google Cloud
  - when the limit is reached, cards show a **candle-glow fallback image** instead, and nothing breaks
- **No own photos (decided 29 Nov 2026):** the site uses live Google photos only. When a photo isn't available (none on Google, the visitor's allowance, the daily limit or the cap), the card becomes a **designed quote card**: the place's name and its "why it's on the list" line over the candle glow. **Superseded 18 Dec 2026 (owner) in the 3D redesign: nothing stands in for missing Google content.** When a photo or the hours aren't available, they are simply left out: the place panel shows no photo slots and no "Opening hours" row, a List view card shows no photo (just its text; on laptop, each photo-less card sits in its own frame (slightly lighter navy, thin edge, rounded corners, the ♡ inside) so the options stay apart: owner, 23 Dec 2026, replacing a gold line on top the same day; phones have a line under every card), and the credit line drops "Photos and hours via Google". No placeholders, no "not available" messages. Generic drawings were considered and rejected: they can't show a specific place's atmosphere, and an imagined picture would mislead.

## Booking links
- Outbound links only, to the place's own site or the booking platform it uses. No booking or availability inside the app.
- **One button, "Book a table ↗" (owner, 18 Dec 2026; replaces "Book a table on their site ↗" / "Visit website ↗"):** it opens the place's booking page (their own site or a booking platform such as OpenTable or SevenRooms). A place with no booking link opens the place on **Google Maps** instead (a plain Maps link with its Place ID: free, no key, nothing copied) (no note under the button; owner, 18 Dec 2026). Every place gets the button.
- **"Website ↗" (owner, 24 Dec 2026):** between "Book a table ↗" and Save in the place panel (on phones, in the bottom pill), it opens the venue's own website (`websiteUrl`, which every place has) in a new tab. Hidden while a venue's site looks hacked (`HIDDEN_WEBSITES` in `src/data/places.ts`; both Passione Vino branches since 29 Dec 2026). Outlined like Save, so booking stays the main button.
- **"See the menu ↗" (owner, 29 Dec 2026):** a small text link under "Menu" in the place panel's details, next to Price (laptop and phone), not another button. It opens the menu page on the venue's own site in a new tab; "See the drinks ↗" when a bar only publishes drinks. **No menu page: nothing is shown** (no "not available" note, no link to the homepage). Never a PDF or picture address, because those break when the menu changes, and nothing from the menu is stored or shown.
- Only state "Walk-ins only" if it has been verified.
- Never use wording that implies availability (e.g. "Book now", "Available tonight").

## Vocabulary (locked)
Adding a value later is easy, but renaming one means re-tagging every place, so keep these stable.

### Occasions (filter)
| Occasion | Tag it when… | Usually not when… |
|---|---|---|
| date-night | Somewhere you'd take a date, first or fiftieth. Most places that pass the entry rule | Standing-room only, or rowdy; or **casual** (owner, 20 Dec 2026), even with low, warm light: e.g. Amrutha Earlsfield (BYOB sharing plates, "dinner at Mum's") |
| special-occasion | **Rule (owner, 22 Dec 2026):** would you book it for an anniversary, a milestone birthday or to celebrate good news? Needs a sit-down dinner you can book (restaurant, or a bar or pub with a dining room or table service), **quiet or lively** (lively is fine: e.g. 58th Street, not listed only because it isn't candlelit), **and** at least one occasion sign: a **memorable room** (historic, grand, theatrical, glamorous or hidden), a **dressed table** (white tablecloths, formal service; candles alone don't count), or **the meal as an event** (set or tasting menu, chef's counter, live music with dinner, a wine list worth splashing out on). **Any price** | Walk-in only, standing or bar stools only, communal tables, or calls itself casual or fast. Intimate, cosy or good for dates is not enough on its own |
| friends-night-out | Two or more friends: a catch-up for two (e.g. Primeur) or a group night out (e.g. Jolene, Newington Green). Sharing plates not required. In practice, any place that suits a date night suits friends too | Rarely excluded |
| family | Dinner with family, from two people (e.g. a parent and a grown-up son or daughter) to a bigger group: somewhere you can talk, takes bookings | Very loud, late-night or bar-only |
| just-me | **Every place** (changed 20 Dec 2026, owner): whether a place is good for one is the visitor's choice, not a social norm we apply. Before: only when walk-ins or 1-person bookings were confirmed | It's known not to seat one person: a minimum of two guests, or a menu priced per couple |

- **Special occasion, applied 22 Dec 2026 (owner approved):** Claude applied the new rule by hand to all 254 places (the AI didn't apply the signs well); 88 places have it (was 80). **How the rule is read:** a Michelin-starred kitchen counts as the meal as an event (Lita, Dorian); bars that serve drinks only are out (a bar needs dinner at the table); historic pubs with a bookable dining room count as a memorable room. **Kept by the owner** although no sign was found in our notes: 74 Duke and Perilla. Each place's sign or reason: `pipeline/reports/2026-12-22-special-occasion-rule-applied.md`.
- A place lists every occasion it suits (at least one).
- Date night, friends' night out and just me cover almost every place; that is expected, as they are the core use cases (just me: any place that will seat one person). Special occasion and family are more selective.
- **Just me, checked 20 Dec 2026:** of 248 places, 213 confirm one person can get in (walk-ins welcome on their own site, or they take bookings); none says it needs two; the other 35 simply don't say. The AI's check now drops "just me" only on a clear refusal (`refusesSolo` in `pipeline/src/assess.ts`).
- Work and client dinners were considered and left out: they don't fit the romantic, intimate identity.
- First date was dropped: a place that suits a date night suits a first date too.


### Place type (filter)
| Type | Covers | Examples |
|---|---|---|
| restaurant | Somewhere you go mainly to eat | Candlelit bistro, trattoria, small-plates spot, hotel dining room |
| wine-bar | Wine-led, usually with snacks or small plates | Wine bar, wine shop with tables |
| cocktail-bar | Cocktail-led | Speakeasy, hotel bar, basement cocktail bar |
| pub | A pub, whether drinks-led or with a dining room | Candlelit pub with a fireplace, gastropub snug |

Wine bars and cocktail bars use the cuisine "Bar". Pubs use their food's cuisine (e.g. British & Irish, "Pub dining").

### Price bands (filter, locked)
- **The bands match Google's price ranges exactly** (decided 27 Nov 2026), so a place's band is whatever range Google shows for it. In step 5 the pipeline compares each place with Google's range and suggests changes for the owner to approve.
- The guide is a rough cost per person for a typical evening: a meal at a restaurant, or a couple of drinks and a snack at a bar or pub. It is an internal guide for consistent tagging.

| Band | Rough cost per person | Google shows |
|---|---|---|
| £ | up to £20 | £1–10 or £10–20 |
| ££ | £20–40 | £20–30 or £30–40 |
| £££ | £40–100 | £40–100 |
| ££££ | £100+ | £100+ |

- **Display:** symbols only. The £ ranges are not shown to users.
- **Filter:** on the current site, a ceiling ("Up to: £ · ££ · £££ · ££££" or Any). In the 3D street (owner, 17 Dec 2026), "Price range": exact bands, multi-select, or Any (see Listing rules).

### Areas (locked)
- Each place stores a **zone** and a **neighbourhood** (shown on cards, e.g. "Soho · Central").
- **Where screen:** neighbourhoods grouped by zone, worked out **for the chosen occasion** (no counts shown). Neighbourhoods with fewer than 3 matching places are hidden but still reachable through their zone and Anywhere in London. Zones with no matching places are hidden too, so occasion + area never leads to an empty list.

| Zone | Example neighbourhoods |
|---|---|
| Central | Soho, Covent Garden, Fitzrovia, Marylebone, Mayfair, The City, Bloomsbury |
| North | Camden, Islington, King's Cross, Hampstead, Stoke Newington, Highbury |
| East | Shoreditch, Hackney, Dalston, Bethnal Green, Spitalfields, Stratford |
| South | Brixton, Peckham, Clapham, Bermondsey, Borough, Battersea |
| West | Notting Hill, Chelsea, Kensington, Hammersmith, Shepherd's Bush, Richmond |

- Borderline neighbourhoods (e.g. Clerkenwell) are assigned a zone when the first place there is added, and that choice is recorded here.
- **Borderline places can have a second zone** (sheet column "Zone 2", stored as `alsoInZone`). The card shows the main zone ("Clerkenwell · Central"), but the place is included under **both** zones on the Where screen and in results. Current pairs: Clerkenwell (Central + North), Pimlico and Belgravia (Central + West), South Bank and Waterloo (South + Central), Putney (South + West).
- Chains: one entry per London branch, named "Brand Neighbourhood".

### Cuisines (filter, locked)
- Each place stores one **cuisine group** (filter) and a **specific cuisine label** (shown, e.g. "Vietnamese"). Every place has a cuisine; wine and cocktail bars use "Bar".
- Filter: optional, multi-select, default Any.

British & Irish · French · Italian & pizza · Spanish & Portuguese · Greek & Middle Eastern · Indian & South Asian · Chinese · Japanese · Korean · Southeast Asian · African & Caribbean · Latin American · American & burgers · Modern & global · Small plates & snacks · Bar

Seafood is not a group; seafood places go under their cuisine.

## Place data
- **Removing a place** (closed, or no longer fits): AI-found → set "Your decision" to "reject" in its review sheet and run `npm run pipeline:merge`; human pick → "Passes the rule?" = "no" in `data/insider-picks.xlsx` (it stays in the answer key) and run `npm run convert-picks`. Then `npm run pipeline:place-ids` and `npm run pipeline:addresses` drop its ID and address. Never delete rows from `places.json` or `ai-places.json` by hand: the next run would bring them back. First example: Siorai Bar (Archway), closed, removed 23 Dec 2026.
- **Real London places**, from two sources:
  - **Insider picks:** about 20, hand-chosen and hand-tagged by the owner. These are also the answer key for testing the AI.
  - **AI-recommended:** found, checked against the entry rule and tagged by the pipeline.
- **Insider picks coverage targets (locked):**
  - 20 places
  - every occasion on at least 4 places
  - every zone on at least 3 places
  - at least 3 wine bars and 3 cocktail bars
  - at least 3 price bands present
  - include some tricky cases (e.g. loud but candlelit and romantic; intimate but not romantic)
  - choose places that have their own website
  - all targets count only places that pass the entry rule
- **Test places that fail the rule (about 5):** close-but-no examples, such as romantic but brightly lit, or candlelit but neither romantic nor intimate (e.g. a chain steakhouse). They are marked "Passes the rule? = no", are **never shown on the site**, and exist only so the answer key can check that the AI rejects places correctly, not just that it accepts them.
- **Insider picks are entered** in `data/insider-picks.xlsx`, which has dropdowns for every locked value and a Coverage sheet that tracks the targets. A script (`npm run convert-picks`) converts it into the site's data, so adding a place never means editing code. "Yes" rows go into `src/data/places.json`; every row, "yes" and "no", goes into `pipeline/answer-key.json`. The script checks every value against the locked vocabulary and writes nothing if a row has an error. The button label is derived from the links (booking link → "Book a table on their site", otherwise "Visit website").
- **On the site: 260 places** (23 Dec 2026: 159 human picks + 101 AI-found, 101 with the Insider's pick tag). The launch target was about 120–150 (raised on 27 Nov 2026, when the Insider picks alone reached 107), then about 250 (owner, reached 23 Dec 2026). The pipeline was aimed **at the gaps**: family places (just me was a gap until it became every place, 20 Dec 2026), North and East London, and wine bars, cocktail bars and pubs. Quality beats quantity.
- The pipeline skips chains (OSM brand tags), places without a website (no evidence to read), cafés and fast food.
- Store stable facts and our own tags only. Opening hours, open-now status, photos and ratings come live from Google and are never stored.
- Never state exact prices, menus, dishes or dietary claims unless verified.
- Descriptions are written in our own voice, not copied from other sites.

Fields:
- id, name
- source (`insider` / `ai`)
- favourite (optional; shows the "Insider's pick" label, which wins over "AI-recommended")
- placeType (restaurant / wine-bar / cocktail-bar / pub)
- cuisineGroup (optional), cuisineLabel (optional)
- zone, alsoInZone (optional; borderline places only), neighbourhood
- address: street number and name only, e.g. "46 Lexington Street", shown under "Where" on the place panel (laptop and phone) above "Soho · Central". Kept in `src/data/addresses.json`, sourced from OpenStreetMap and venues' own sites, never from Google. `npm run pipeline:addresses` fills new AI places from their OSM id; human picks are added by hand (owner, 23 Dec 2026)
- menu link: kept in `src/data/menu-links.json`; `npm run pipeline:menus` finds it on the venue's own site for places that have none yet. `null` means checked by hand, no link. Look over new links: some turn out to be shops, events or another branch.
- shortDescription ("why it's on the list")
- occasions[]
- priceBand (£ / ££ / £££ / ££££)
- bookingUrl (optional), bookingLabel (optional), websiteUrl (optional)
- googlePlaceId (for live photos, hours and rating)
- ownPhotoUrl and ownPhotoCredit (optional; Insider picks)
- aiConfidence and aiEvidence (AI-recommended only; kept in the data for review, not shown on the site)
- osmId (if found via OpenStreetMap)
- addedOn, lastChecked

## Listing rules
1. Filter by occasion, then by area (neighbourhood, zone or anywhere).
2. Apply the optional filters: price (ceiling), cuisine and type (each multi-select).
   - **Filters only offer options that exist in the current results** (faceted filtering). E.g. if Soho has only ££, £££ and ££££ places, the price filter shows only those three; a zone with all four bands shows all four.
   - Each filter's options are worked out from the results after occasion, area and the *other* filters, ignoring its own selection, so a user can always switch between the options it shows.
   - **Counts only in the filter (owner, 17 Dec 2026):** each option shows how many places it leaves, in brackets: "Chinatown (1)", "Up to ££ (4)", "Any (12)". Nowhere else shows place counts: not the Where screen, the results list (no "55 places" line; screen readers hear "List updated" instead), the empty state's loosening buttons or the street.
   - A filter with only one available option is hidden.
   - **All questions open at once in the 3D street's Filter panel (owner, 23 Dec 2026; replaces the step-by-step questions of 17 Dec 2026, where the later questions stayed greyed out until the earlier ones were answered):** Neighbourhood, Type, Cuisine and Price range all show their options as soon as the panel opens, and can be answered in any order. Each question offers only the options that still leave places given the other questions' answers, with how many each leaves, so no combination comes up empty. If an answer stops fitting (e.g. after unticking something elsewhere), it is dropped; the question answered last keeps its answers. A question with one option or none is skipped unless it holds an answer. "Show places" works at any point. The prototype keeps the step-by-step version; `scripts/port-street.mjs` (step 7) swaps it for this one in the site. **"Insider's picks only" switch (owner, 17 Dec 2026):** at the top of the panel, above the questions, laid out as the Insider's pick ribbon (as on the place page, always the same), then "only (n)" in plain text, then a switch on the right (oxblood track and gold knob when on, grey when off), with a count like the options (reads "Insider's pick only (19)"); shown only when the street has both Insider's picks and other places. When on, the street holds only Insider's picks and every question below offers only what they leave. It counts as one active filter on the Filter button. **Every question takes any number of answers**, Neighbourhood included (e.g. Soho + The City; owner, 17 Dec 2026). **Price range picks exact bands** (owner, 17 Dec 2026): ££ shows only ££ places, ££ + £££ shows both; only bands the places left actually have are offered. This replaces the "Up to" ceiling in the street; the current site keeps the ceiling until the street is ported. Focus stays put while answering.
   - Because options with no places are never shown, filters alone can't produce an empty list.
3. Sort hand-chosen places first, then AI-recommended places by confidence, then by name. Then **mix in the favourites, pattern A (locked 29 Nov 2026)**: two favourites first, then two other places and one favourite, repeated (★ ★ · · ★ · · ★ …). Favourites keep the same sort order among themselves; when either group runs out, the rest of the other follows. Filters apply first, so the pattern runs within the matches. **Shuffled per visit (owner, 15 Dec 2026):** each visit to a results page (and to a street in the 3D journey) shuffles the favourites and the other places, each group on its own, before the pattern is applied, so the same street doesn't always open with the same places. The shuffle comes from a seed kept with that page's history entry: Back from a place, a refresh or a filter change keeps the visit's order; arriving again from the area screen gives a new one. Filtering, sorting and the pattern stay deterministic for a given seed.
4. If nothing matches, say which filter is limiting and offer one-tap loosening.
5. The site's logic is deterministic and transparent. AI is used only in the offline pipeline, and is disclosed through the AI-recommended label and footer line.

## Data pipeline (offline)
A script run locally in v1, and on a schedule in v1.1. It outputs `ai-places.json` for the site and a run report for the repo. It is not part of the website.

1. **Discover** London restaurants, bars and pubs from OpenStreetMap (open data, credited). Google Places search is used only if coverage is too thin.
   - **Shortlist (decided 27 Nov 2026):** about 300 candidates, roughly half restaurants and a quarter each bars and pubs, at most about 35% from any one zone and 8 from any one neighbourhood, favouring thin zones and neighbourhoods one or two places short of their own chip.
   - **Changed (12 Dec 2026): pubs cut to 10%** (55% restaurants, 35% bars). The owner kept only 2 of 26 pubs in round 2, against about half the cocktail bars. Later rounds use `--new-round --size N`, which skips every venue shortlisted before.
   - **Changed (14 Dec 2026): aim at thin occasion cells.** The shortlist now ranks candidates mostly by the occasion-and-zone cell they could fill (70%), then by zone (30%). Occasions are only tagged after the AI reads a website, so it bets on what each kind of place most often adds: special occasion from restaurants, just me from bars. A cell is thin when it has at most half the places of the fullest zone for that occasion (on 14 Dec: special occasion in East and South, just me in North, South and West, family in East). The review sheet's "Fills a thin spot" column names the thin cells a place's suggested occasions would fill, and those rows come first. The AI's occasion rules are unchanged: special occasion and just me still need evidence from the website.
   - **Round 5 (23 Dec 2026): like the Insider's picks, reviewed by hand.** `pipeline:discover -- --like-picks` ranks candidates by how much they resemble the places with the Insider's pick tag (neighbourhood 45%, zone 15%, cuisine 40%), with the type mix set to theirs (77% restaurants, 15% bars, 8% pubs). The AI still reads the websites and checks the entry rule, but its character scores no longer separated the tagged places from the rest, so Claude compared every AI pass and unsure with the tagged places by hand and chose at most 30 for the owner (`pipeline:review -- --only <keys file>`). The owner judged them from Google searches: 12 kept, 18 rejected (40%, against 30–47% in earlier rounds).
   - **Round 6 (23 Dec 2026): Claude screens, the AI only tags.** Same `--like-picks` shortlist (250, `--new-round`). To save time (the AI check had taken ~3 hours on a busy day), Claude read the gathered website text of all 200 readable places and kept 36 that resembled the tagged places; the AI checked only those (photo notes and tags), and Claude chose 20 for the owner, who kept 12 from Google searches. One (Augustus Harris) was then left out because Google lists it as permanently closed. Rounds 5 and 6 share `pipeline/reviews/review-2026-12-23.xlsx`, as sheets are named by date.
2. **Match to Google:** look up each place's Google Place ID with Google's ID-only search, which is free and has no cap. Storing Place IDs is allowed.
3. **Gather evidence** from each venue's own website (about and menu pages). The script fetches politely: it respects robots.txt, is rate-limited and reads a few pages per venue. It never scrapes aggregators such as Google Maps, Time Out or TripAdvisor.
   - **Photos (decided 27 Nov 2026):** up to 5 photos from the venue's own website (its share image and the largest pictures, skipping logos and icons) are shown to the AI with the text, because lighting and mood often show only in photos. They are used for the check only, never saved in the repo or shown on the site. Google review photos and Instagram are not used: Google's terms don't allow feeding its content to another AI, and social sites aren't scraped.
4. **Qualify:** an AI model decides whether the place meets the entry rule (low light + romantic or intimate), with a confidence score and the evidence it used. Places that fail are rejected and logged. Since 29 Dec 2026 a place passes only when real candles or oil candles are seen or mentioned; lamps, a dim room or a fireplace without them go to the owner's review as "unsure".
   - **Added (12–13 Dec 2026): a character score (1–5), the owner's taste.** In rounds 1 and 2 the owner kept only 30–43% of the AI's passes: candles alone let in ordinary gastropubs and neighbourhood restaurants. The AI now also scores the room's personality against six "families" drawn from all 43 Insider's picks (old rooms with history, rustic lived-in charm, small independent bistros, a sense of escape, glamour, cool and a little edgy), and says whether it could actually **see** the room (interior photos or a description of it). A pass needs 4 or 5 for a room it saw. "Unsure" places reach the review sheet if the room wasn't seen (the owner checks Google photos) or if they're confident (0.6+) with character 4+. Only rooms the AI saw and found generic, and clear fails, are left out. "Cosy" or "warm" on a website no longer counts as proof of low light.
   - **Taste test:** `npm run pipeline:qualify -- --reviewed --run <name>` re-asks the AI about every place the owner has kept or rejected, and `npm run pipeline:taste -- --run <name>` compares the result with the original answers (precision: share of the sheet the owner keeps; recall: share of the owner's keeps that still reach the sheet). Report: `pipeline/reports/taste-<name>.md`.
   - **Result (13 Dec 2026, `taste-v4`, 167 decided places + 27 Insider's picks):** the review sheet shrinks from 162 to 94 places; the share the owner keeps rises from 34% to 47%; 80% of the owner's past keeps and 23 of 27 favourites still reach the sheet. Earlier versions were stricter but hid too much: v2 (character 4+ only, four favourites as examples) found only 53% of keeps; v3 (six families, no "seen") hid 12 of 27 favourites, mostly because their websites show only logos or food. The sheet is sorted by character score. Places already kept are never affected: the site uses the owner's decisions, not the AI's.
   - **Tuned with the owner's own scores (14 Dec 2026, `taste-v5`, adopted).** In round 3 the owner scored places 1–5 by hand. The AI overrated themed and showy bars and handsome old pubs, and underrated small, unshowy neighbourhood bistros and wine bars. The instructions now say a theme or show is not character (2–3) and a small independent local place with an unseen room is a best guess of 4. On the same 164 places as v4: the sheet shrinks from 92 to 69, the share the owner keeps rises from 47% to 55%, and recall falls from 80% to 70% (mostly themed bars the owner had kept). The AI's score is within one point of the owner's on 62% of scored places (was 33%). 23 of 27 favourites still reach the sheet. The owner chose v5's stricter sheet over softening the theme rule.
5. **Tag** qualifying places into the locked vocabulary only (occasions, type, cuisine, price, neighbourhood), each with a confidence score and a one-line reason. It writes a short "why it's on the list" description that never states dishes, prices or hours.
6. **Review:** high-confidence places are included automatically. Low-confidence places go to the owner for review, and a random sample is spot-checked.
   - **Decided (27 Nov 2026): a review spreadsheet**, `pipeline/reviews/review.xlsx`, laid out like the Insider picks sheet. Each row has the name, website link, AI verdict, confidence, evidence and suggested tags, plus a "Your decision" dropdown (keep / reject / keep but fix tags). Tag cells use dropdowns limited to the locked vocabulary. Spot-check rows are marked. A script merges the decisions into `src/data/ai-places.json` (`npm run pipeline:merge`; `-- --dry-run` only checks the sheet). AI places live in their own file so that re-running the Insider picks converter never wipes them; the site loads both files. Built 28 Nov 2026: `npm run pipeline:review` makes the sheet (every pass, every unsure at 0.6+, and 5 random spot checks from the left-out places) and the run report in `pipeline/reports/`. The merge reuses the Insider picks converter, so both sheets get exactly the same checks. The venue's own booking pages go in a separate "Suggested booking page" column for the owner to confirm; only "Booking link" is used on the site.
   - The confidence cut-off for automatic inclusion is set after the answer-key test, based on where the model is right or wrong.
   - **Decided (28 Nov 2026): no automatic inclusion for the first run.** The answer-key test let no "doesn't pass" place through, but place type was right only 89% of the time, below the 90% bar. So every AI "pass" goes to the review spreadsheet, along with "unsure" places at confidence 0.6 or above. Lower-confidence "unsure" places and every "fail" are left out and listed in the run report. The cut-off is reconsidered after the first review.
   - Tightened after the test: "special occasion" must be a clear step up from a date night (the AI had over-tagged it), and "just me" is kept only when the website text itself mentions walk-ins, solo diners or bar/counter seats. A code check enforces the "just me" rule. **Replaced 20 Dec 2026:** "just me" now goes on every place unless the website says it won't seat one person (see Occasions).
7. **Publish** the reviewed `ai-places.json` with the site.
8. **Report:** write a run report to `pipeline/reports/` covering places found, qualified, auto-included, reviewed and rejected, agreement with the answer key, model used and run cost. The report is for the repo and portfolio only, never shown on the site.

**Existing places (Insider picks) take an "enrich only" path:**
- Run steps 2–3 only: look up the Google Place ID and find the booking link on the venue's own website.
- **Closed places disappear automatically:** if Google marks a place as permanently closed, it is left out of `places.json`, so it no longer appears on the site. This applies to every place, Insider pick or AI-recommended. The run report lists what was removed, and the owner can then delete the row from the sheet. If a visitor had saved a place that has since closed, the Saved page quietly drops it.
- A booking link found for a place that has none is **added automatically only if it points to a booking platform** (OpenTable, SevenRooms, Resy, DesignMyNight and similar), and the button label becomes "Book a table on their site". A "book"/"reserve" page on the venue's own site goes to the owner's review first (it may be for groups or events), and pages about walk-ins are ignored. Links the owner already entered are never replaced.
- **Booking-link check (18 Dec 2026, `npm run pipeline:booking`):** re-reads the own website of every place with no booking link (Insider picks and AI places), also finding booking widgets and following the venue's own Reservations page one step. One clear platform page is added (stored in `pipeline/booking-links.json`, applied by `convert-picks` and `pipeline:merge` only where the sheet is blank); a group site's branch is picked only when its full name is in the link; a link found for several places, the venue's own pages, and group sites without a clear branch go to the owner via the run report. Pages for groups, events, private hire, vouchers and mailing lists never count.
- **Booking-link recheck (20 Dec 2026): 231 of 248 places have a link.** The checker now reads links on any element (Cargo sites) and tells DesignMyNight venues apart. The website check alone misses many venues, though: those that book through a button or widget, and those on a platform their site doesn't mention. So rechecks also search each place by name on the booking platforms and read booking buttons and widgets, checking that the page is the right branch. The 17 places left (phone or email only, no bookings, or nothing found) open Google Maps; the list is in `docs/HANDOFF.md`.
- The owner's tags (occasions, cuisine, price, type, notes) are **never changed**. The AI's own answers for these places are used only for the answer-key accuracy test.
- Places discovered in step 1 that are already in the list (same Google Place ID) are not added again.

**Pipeline packages (approved 27 Nov 2026):** `@google/genai` (Gemini), `robots-parser` (robots.txt rules) and `cheerio` (page text), used by the pipeline only. OpenStreetMap data comes from the public Overpass API, queried politely and credited. Google Place IDs are added in step 5, when the Google Cloud account is set up; until then duplicates are matched by OSM ID, name and website.

**Choosing the AI model:**
- The answer key is the Insider picks sheet: the "yes" rows test qualifying and tagging, and the "no" rows test rejecting.
- **Decided (27 Nov 2026):** run the answer-key test with the **Google Gemini API free tier** and **Claude Haiku 5.5**. Both work in GitHub Actions for the v1.1 scheduled runs. (A local Ollama model was considered and dropped: it can't run well on GitHub's servers. GitHub Models was dropped because its free tier appears to be shutting down.)
- **Prefer Gemini free whenever it passes**, so the pipeline costs £0. Claude Haiku is the backup, used only if Gemini fails the test or its free tier changes.
- **Model: `gemini-3.5-flash-lite`** (27 Nov 2026). The free tier allows 500 requests a day for Flash-Lite but only 20 for the Flash models, too few for the answer key plus the shortlist. The answer-key test measures whether Flash-Lite is accurate enough.
- **Decided (27 Nov 2026): Gemini only for now (£0).** No Anthropic account or top-up yet; the Haiku side of the test is deferred until it's needed. If Haiku is added later: smallest prepaid top-up, auto-reload off.
- The model is a single setting in the pipeline, so switching is a one-line change.
- Gemini's free tier may use submitted text to improve Google's products; the pipeline only sends public venue-website text, and the README says so.
- Move to a more capable model only if neither passes.
- The answer-key results are written up in `docs/` as the accuracy report.

**Scheduled runs (v1.1):** a monthly GitHub Actions job runs the pipeline and opens a pull request ("12 new places found, 3 need review") with the run report. The owner approves it and the site updates. The AI spend per run has a hard cap.

## Entry animation (decided 2 Dec 2026)
Made by the owner with Higgsfield (AI video); the owner's plan allows public use, and the README credits it. Source clips live in `animation/`, one version folder per film (`v1` is this film, `v2-upscaled` is intro 2), each with an `act-N` folder per act. It replaces the earlier "lighting the candle" entry and the self-drawing SVG idea.

**The story (about 21 seconds):**
- **Act 1** (plays automatically on arrival): grey London at dusk → a Georgian terrace → a sealed letter goes through a letterbox → by the fire, a woman opens it: a card reading "i know a place".
- **Act 2** (on scroll): the card opens into a pop-up paper street; we move into it; one window lights up with a candle.
- **Act 3** (on scroll): we walk to the lit window, go inside a candlelit room, are seated, and a date sits down opposite.

**How it plays:**
- **Every device (changed 2 Dec 2026; scroll-scrubbing was tried and dropped as it made the experience worse):** Act 1 autoplays; each scroll, swipe up or ↓ key plays the next act at normal speed, even mid-act (scrolling during Act 3 skips to its end). Scrolling is ignored for 1 second after each act starts, so one flick can't skip two acts. Each act is one video file (3 in total).
- **Desktop** fills the screen. **Phones** show the same 16:9 clips letterboxed. **Portrait phone clips were tried and dropped (owner, 22 Dec 2026):** Higgsfield Reframe only pulled the camera back (the city stayed as small as letterboxed), and rebuilding the keyframes in 9:16 was too much work for the gain (`docs/intro-2/PRODUCTION.md`).
- **Silent.** Audio is stripped from the web versions.
- **On screen:** a small "iknowaplace" logo top-left and a "Skip to the candlelight →" link top-right throughout (its text turns coral on hover; owner, 19 Dec 2026); a "Scroll ↓" hint (owner, 23 Dec 2026) that appears 2 seconds before an act ends and stays until the visitor scrolls on, never on the last act (so twice in the letter film, once in the miniature film), 20% larger than at first (13.2 px capitals, 16.8 px arrow), the word and the arrow gently bobbing together; each scroll, swipe, ↓ key or tap on it plays the next act (in the last act it skips to the end). It sits on one line at the bottom centre, close to the edge (like the "Skip" on the owner's reference site), in cream Hanken Grotesk capitals like the step label, with a gently bobbing arrow beside the word (still with reduced motion) (owner, 19 Dec 2026). No other captions.
- **The ending: the Find a place button, then a dissolve into the first question (version A, chosen by the owner on 19 Dec 2026 after testing with and without the button on `prototypes/entry-transition/`):** the same for both films. On the last act's final frame the Find a place button fades in; pressing it dissolves the film (about 1.2 s) into the night map of "A candlelit table for…", which is already loaded underneath and already moving, and the question and its five options fade in. "Skip to places →" starts the same dissolve from any point in the film. (Version B, no button and the final frame dissolving on its own after about 1 s, was tried and not chosen.) **The end line is dropped** (*"Candlelit tables in London, picked by someone who lives for a good vibe."*; owner, 18 Dec 2026). **The button's look (owner, 18 Dec 2026):** cream `#F3F1EC` with navy `#0a0e19` text, like the Street view / List view switch and The idea's "Find a place": Hanken Grotesk bold capitals, letter-spaced (.14em), 56 px tall, a soft shadow and no glow; on hover its capitals turn coral (owner, 23 Dec 2026; from 19 Dec it didn't change colour). **It sits in the same place in both films** (owner, 18 Dec 2026): just below the napkin in front of you on the letter's last frame (its top 14 px under the napkin's bottom edge, 83.5% down the frame), so in the miniature it sits low in the room over the chairs (the letter's button was between the napkins, the miniature's in the middle of the room); on phones, where the film is small and letterboxed, it sits just under the film; on very wide screens that crop the film's bottom, the film tilts up as the button fades in so it still fits under the napkin. It replaces the old amber glowing pill.
- **Fonts:** the logo is handwritten in **La Belle Aurore** (Google Fonts, free licence; one font file kept in the project, not loaded from Google), to echo the handwriting on the "i know a place" card. The end line and button use the site's serif. On the reduced-motion still, the logo sits on the blank shop sign.
- **Every visit** plays the full film (the skip link is always there).
- **Reduced motion:** no video; the film's still with the logo and the Find a place button; pressing it gives the same dissolve, without movement. The letter uses the owner's candlelit shopfront (`animation/stills/reduced-motion-shopfront.jpg`, logo on the blank shop sign); the miniature uses its final frame (`animation/stills/reduced-motion-miniature.jpg`, logo chalked on the blank blackboard).
- **Variations (live from 4 Dec 2026):** each film is a converted folder plus a short settings entry in `src/entry/animation.ts` (its acts, its screen-reader description and its still), and each visit picks one at random. (Until the port, `src/` still has a `buttonSpot` per film for the old end button; it goes when the dissolve is built.)
  - **Intro 2 (started 2 Dec 2026):** a second film in a **stop-motion miniature** style (a handmade London of felt, clay and painted card, with real candle flames). Claude Code directs and runs Higgsfield through its CLI under strict model and credit rules; see `docs/intro-2/PRODUCTION.md`. **Finished by the owner as ver 02 (4 Dec 2026):** two acts, about 12 s. Act 1: a map drops onto a desk by a candle and a miniature London rises and lights up. Act 2: the camera flies into the streets, a leaf covers the lens, and it blows away to reveal a candlelit restaurant, ending inside on an empty laid table. The owner chose to put it on the site, with each visit picking one of the two films at random.
- **Web files:** clips are converted with a script using macOS's built-in video tools (no extra install): one size and frame rate, sound removed. Each film goes to its own folder in `public/animation/` (`desktop` for the letter at 1280×720, about 7 MB; `miniature` for intro 2 at 1920×1080, about 15 MB). `npm run convert-animation` converts every film; add `-- "v2-upscaled"` to convert one. Intro 2's web videos come from `animation/v2-upscaled/`: the owner's 720p edit upscaled to 1080p with Bytedance Video Upscale (4 Dec 2026, 4 credits), because the 720p clips looked soft on large screens.

## Design direction
- Candle-glow, dark editorial photography with a warm, friendly insider voice.
- **Cinematic scroll** is used on the entry only. The other screens are normal pages that stay cohesive through shared typography, colour, layout rhythm and soft transitions.
- Respect `prefers-reduced-motion` (the device setting that turns off animation).
- Build the working flow first; add the motion layer afterwards.
- Do not let the design obscure practical information.
- Design reference for the scroll feel: https://contralabs.com/creative-intelligence-report-2026
- Layout reference for the list: Airbnb-style cards and filter bar.
- **Street hanging signs (approved 12 Dec 2026, revised the same day, for every zone street in the 3D redesign):** each place has a landscape dark board (about 1.15 × 0.72 m) with a thin pale frame on a black iron wall bracket (arm, diagonal brace, end knob), lettered in white: the place's name in upright Bodoni (on one, two or three lines, whichever lets it be largest), with its neighbourhood below. Every sign has a small brass sign-light on the arm that casts a soft warm glow on the name; when a sign lights up on hover, its letters stay crisp (no glow haze). Built as real 3D in code, so it stays sharp as you walk past. **Insider's picks** get a gilded gold board with dark lettering and a wider warm glow, and an oxblood silk ribbon hung from the arm beside the board, the same height as the board, reading "Insider's pick" vertically with a small ♥. The ribbon sways gently, and hangs still with reduced motion. **Nothing may stand in front of a sign:** street lamps are kept clear of every sign and stay dimmer than the signs, so the signs are the focal point. Each lamp stands halfway between two signs on its side of the street (8 m from both); a lamp only 2.6 m from a sign still covered it when seen from further along the street (found on North, 13 Dec 2026). Stepping up to a place frames its whole sign. Earlier options rejected: a lantern ("1026, not 2026"), neon, glass, two sheets of contemporary designs, and the first square board.
- **Street-end chalkboards (approved 12 Dec 2026):** each zone street has a wooden A-frame chalkboard in the road at both ends, hand-lettered in the site's handwriting font, nudging people back towards the places. Start = seen if you turn back at the start; end = facing you where the street runs out.

  | Zone | Start | End |
  |---|---|---|
  | Central | Wrong way, love. The good tables are behind you. | End of the line. Mind the gap, then turn around. |
  | North | Wrong way, darling. The candles are up the hill. | That's the top of the hill. It's all downhill from here, in the best way. |
  | East | Psst. You're facing the wrong way. | You've walked it all. Missed one? Turn around, they're still lit. |
  | South | Wrong way, love. The candles are behind you. | Every good night ends somewhere. Not yet, though. Turn back. |
  | West | Nothing down here but pastel houses. Turn around. | Kitchen's the other way. All of them. |
  | Anywhere in London (added 13 Dec 2026) | Wrong way. The whole city is behind you. | That's London, more or less. Missed one? Turn around. |

  Anywhere in London counts as a sixth set for design purposes only; users still see five zones.
- **Anywhere in London street (owner, 13 Dec 2026):** one design for the whole walk: Central's buildings and cobbles, walking towards Big Ben (which really stands in Central London). (First built as five zone stretches, West → Central; the owner walked it and asked for one design only.) **Sky:** its own code-drawn sky, different from all five zones: deep navy fading to a faint orange city glow at the horizon, a few stars, no moon. **Ends:** two new paintings with the landmark close up, so it reads big in the 3D street: the end is Big Ben with the London Eye beyond the river to its left (Run 39, `anywhere-end.jpg`); the start is the Royal Albert Hall at the end of a South Kensington street (Run 38, `anywhere-start.jpg`). Both hang 1.5× larger and less dimmed than the zone backdrops.
- **Anywhere holds every place (owner, 14 Dec 2026):** the Anywhere street has every place in the five zones for the chosen occasion, taken from each zone in turn. It starts with 40; at the end of the street an "Uncover more candlelit places" button lengthens it, an even share per click, in at most 3 clicks (a remainder of 20 or fewer comes in one). The walker stays where they are and the new stretch opens ahead. The end chalkboard appears only once every place is uncovered. Zone streets keep their limit of 40 (set for walk length and smoothness, not cost).
- **Close-up landmarks for every zone (owner, 13–14 Dec 2026):** each zone's start and end paintings show the landmark close up and big, on a real street (not in a park or by water): Central St Paul's / BT Tower behind a low building; North St Pancras / gasholders; East Christ Church Spitalfields / the Gherkin; South Lambeth Town Hall / the Shard; West Brompton Oratory / Hammersmith Bridge from a riverside street (owner's final choice, hung 20% smaller).
- **Side walls and basement areas (owner, 14 Dec 2026):** a building's side wall matches its front: where the shopfront is painted a colour (a blue or green shop), the side's ground floor takes that colour up to the top of the fascia. Basement windows never open straight onto the pavement: they look onto a railed lightwell ("area"), as on real London streets.
- **The arched restaurant (owner, 14 Dec 2026):** North's red-brick restaurant with arched windows and a basement area is used 3 more times in North and 7 more where a Victorian red-brick front is true to the area: Central 3, East 2, South 2 (not West, whose streets are stucco and pastel).
- **Painted skies match the street (owner, 14 Dec 2026):** a start or end painting must not show a sky that differs from its street's 3D sky. Every start and end painting is painted with a flat key-colour sky that code removes, so the street's own sky shows behind the landmark ("close enough is not ok").
- **Start and end paintings, landmark close up (owner, 13–14 Dec 2026):** every street's landmark must be close and big enough to read from along the street. In use: Central St Paul's / BT Tower, North St Pancras / King's Cross gasholders, East Christ Church Spitalfields / the Gherkin, South Lambeth Town Hall / the Shard (start / end). West Brompton Oratory / Hammersmith Bridge.
- **Ticker line (approved 13 Dec 2026, revised the same day):** the scrolling line under the occasion and neighbourhood screens names all five occasions, in the order they appear on screen, each with a candle joke. Two versions; one is picked at random on each visit:
  1. Date nights in flattering light · Special occasions, candles already lit · Friends' nights out, burning the candle at both ends · Family dinners where the candle outlasts the small talk · Just me, a table for one and a flame for company
  2. Date nights where the spark is literal · Special occasions worth blowing out a candle for · Friends' nights out, getting lit · Family dinners that almost hold a candle to Mum's cooking · Just me, my own old flame

  It never lists areas or place types and makes no claims about any particular place. Earlier tries the same day (a night told in order; hints without the occasion names; jokes without a shared candle thread) were dropped.
- **Street hover panel (approved 13 Dec 2026):** hovering a lit window shows "Lights on at" / the place name / "Wine bar in London Fields · ££" (type in neighbourhood · price band; a name starting "The" takes a lowercase "the" here, e.g. "Wine bar in the City", owner, 17 Dec 2026). Chosen over a teaser line, an occasion-led eyebrow and a name-only panel. The place name is **orange** `#FF5A36` (owner, 18 Dec 2026). **The orange hint line ("Click the lit window to step up" / "Scroll down the street") was dropped (owner, 18 Dec 2026)**: when no window is pointed at, the panel is empty, and the grey line at the bottom of the street reads "Scroll to walk · point left or right to look around · click a lit window to step up". While a place is open (stepped up), it reads "Click the street to step back" (owner, 18 Dec 2026).
- **Place page colours (approved 13 Dec 2026):** Insider's picks carry the street sign's colours on the place page: a small oxblood ribbon tag (#7A1E26, gold edges, "Insider's pick ♥" in gold italic Bodoni) and the name in pale gold (#E9CF95). Other places keep an off-white name; AI-recommended places carry a quiet blue-grey line under the buttons, "This place was suggested by AI" (sentence case; owner, 14 Dec 2026), and the rest have no label. Every non-pick page starts with the name. Colour roles: gold and oxblood mean Insider's pick only; orange (#FF5A36) is for actions only.
- **Zone skies (approved 13 Dec 2026):** each zone's street has its own night sky, painted in code (no image files, no Higgsfield credits): Central is navy with an amber West End glow and a crescent moon; North is clear and silvery, with a full moon and the most stars; East has low clouds lit from below by warm streetlight and no moon; South has an apricot afterglow on the horizon; West is violet with a thin moon. A painted Higgsfield sky was tested for East (Run 26) and not used.
- **South street buildings (approved 13 Dec 2026):** 18 painted fronts (30 since Run 36 added strips E–G; 28 used), each based on a real South London street or landmark: a Brixton gabled parade, a Brixton Market-style iron-and-glass arcade entrance, a Clapham Old Town pub, a Peckham factory (after the cricket-bat factory off Rye Lane), a Rye Lane parade, Battersea and Camberwell parades, a Borough High Street carriage arch to an inn yard, a Southwark hop merchant's building (after the Hop Exchange), a Bermondsey Street warehouse and Brixton railway arches. Two rules from the owner: **truth over variety** (a building type that really stands in a zone may appear even if another zone has one), and **a few bay windows** for South's character, only on homes and closed shops so no sign ever hangs beside one. Bays are to be built as real 3D boxes that stick out from the wall (painted front, angled glass sides, a small slate roof), not left as flat paint.
- **Bays stand out in 3D on every street (owner, 14 Dec 2026):** any bay, oriel or bowed shopfront painted on a front is built as a real 3D form standing out from the wall, never left flat. Angled ones are boxes (`bayBox`), curved ones bows (`bowBox`). Done: South's and West's bays; Central's Art Deco bow stack, bowed green shopfront and two stacked oriels (also on the Anywhere street); East's green pub with a canted shop bay. A bowed or canted shopfront may host a place: it is the shop's own window, unlike South's upstairs bays on homes.
- **The zone map: London at night from above (owner, 14 Dec 2026):** the map behind both questions is one painting, a misty aerial view of London at night with thin amber streets and the Thames (Higgsfield "M8b", `docs/site-visuals/map/m8b.png`), replacing the 3D blocks and orange beams. It suits the site's modern look; no candles or symbols on it.
  - **"A candlelit table for…"** (owner, 29 Dec 2026; "What's the occasion?" from 14 Dec 2026, before that "Who's it for tonight?", changed because people browse for other days and go out in the daytime too, so no copy says "tonight" or "today"; the hours label reads "Opening hours") shows the city with the sky above it, where tiny stars twinkle (drawn in code; still when motion is reduced). The view, zoomed in a little, flies over the city from west to east (about 27 seconds each way, never reaching the picture's edges), moving at a steady pace from the first moment, slows only to turn at each end and flies back, back and forth (owner, 14 Dec 2026). Only on this first question; still when motion is reduced.
  - **City lights twinkle too (owner, 14 Dec 2026):** tiny points of light spread evenly over the whole city, one per small patch, each brightening and dimming (the stars too; quickened twice after the owner's 14 Dec tests, now about three times the first pace), with a faint halo so they can be seen (made brighter after the first subtle version was invisible), on both screens.
  - **"Where to?"** glides closer, with the city in the right two-thirds. Only the five zones are labelled on the map, like the old map: the zone in italic serif, its neighbourhoods in small coral capitals underneath. No label may overlap the question panel: labels move right until they clear it. Pointing at a zone (on the map or in the list) underlines it in coral and lights a soft glow under it.
  - **Choosing** zooms into the zone and fades into its street. **Anywhere in London** has no label on the map; it zooms into Westminster at the river's bend, where the Anywhere street walks towards Big Ben, and pointing at it lights a wide glow there.

- **Cobbled roads, one per zone (owner, 13 Dec 2026):** each street's road is its zone's real London paving, all in grey, a different shade per zone and none pale (`ROADS` in the street prototype): Central, small mid-grey granite setts in tight rows (Soho, Covent Garden); East, big worn charcoal setts (Spitalfields, Shoreditch yards); North, chunky, nearly square warm-grey setts (King's Cross Coal Drops Yard, Camden and Islington mews; wheel tracks were tried and dropped as unlike London); South, dark grey setts with a darker sunken gutter down the middle (Borough, Bermondsey). West gets its own when it is built.
- **South's sky (owner, 13 Dec 2026):** late dusk over the river, a deep teal sky going down to a rose-amber horizon with warm-lit clouds and no moon, so it looks unlike East's and North's blue nights.
- **West street buildings (approved 13 Dec 2026):** 38 painted fronts from eleven strips (33 used in the stretch order) (Runs 31–34), each based on a real West London street. **Rule (owner):** a building is never dropped for looking like another; it is dropped **only if it is culturally false**. Grand Belgravia, Holland Park and Chelsea houses are homes, so they appear as homes; places stand only where places really trade (shopping streets, hotels, mews pubs). Homes come in **matching terraces**, as they do in Belgravia and Notting Hill. The street runs in **four neighbourhood stretches**, both sides together, from start to end:
  1. Notting Hill & Bayswater: a cream corner pub, a pastel pair of homes (blue and lemon), a white Westbourne Grove restaurant, a lilac home with a ground-floor bay, a powder-blue restaurant, a Lancaster Gate hotel restaurant.
  2. Kensington, Holland Park & Earl's Court: a Holland Park villa (home), Holland Park Avenue and Kensington High Street restaurants, a Kensington Church Street wine bar, three mews houses (two homes and a mews pub), an Earl's Court home with a first-floor bay over a closed shop.
  3. Belgravia, Knightsbridge, Chelsea & Fulham: an Eaton Square terrace of four homes, an Eaton Square home, a Chester Square home, a terracotta Brompton Road building with a copper dome, Elizabeth Street and Motcomb Street, two King's Road corner pubs (one Dutch-gabled), peach and red-brick King's Road bars, a Cheyne Walk home, a Fulham Road parade.
  4. Hammersmith, Shepherd's Bush & Richmond: a Hammersmith riverside pub, a Shepherd's Bush pub, a Richmond Georgian wine bar.
  The street's start was toned down on 13 Dec 2026 (owner: too many bright Notting Hill buildings, from 34 to about 9): only the blue and lemon pair of homes is used; the pink, mint and lemon shops and the pink and mint terrace houses are painted but not used, and the stretch repeats its other buildings instead (10 bright fronts along the street).
  Earlier strips C, E, F and G were redone because they put restaurants in grand homes and bars in two of three mews houses (Run 33).
- **More buildings per zone (owner, 15 Dec 2026):** five or six more painted strips per zone (Runs 57–63), each approved zone by zone and true to its area, so fewer fronts repeat; no front appears more than 6 times in a street. Zone streets show every matching place (the cap of 40 is gone).
- **A building keeps its purpose (owner, 15 Dec 2026):** a chapel, bank, library, fire station, stables, theatre or home never holds a place; it stands closed or is skipped. A façade is never reused for something else (the Dalston Art Deco cinema front is not used).
- **Landmarks once per street (owner, 15 Dec 2026):** a one-of-a-kind building (the Greenwich market arch, the Camberwell library, the Boundary Estate blocks…) appears only once in a street.
- **3D on every front (owner, 15 Dec 2026):** windows, doors, shopfronts, arched entrances, bays and painted lamps or hoods on every strip are built in 3D, set back or standing out; a painted feature stays flat only where no 3D shape matches it (East L's small wall uplighters).
- **Logo (owner, 16 Dec 2026):** "iknowaplace" always appears as the logo, one lowercase word in the La Belle Aurore script, including inside copy and as a sign-off ("I know a place" is never spelled out as words).

### About section, "The idea" (locked 16 Dec 2026)

A short brand story for visitors (not a "How it works" page). Mockups: the design canvas "iknowaplace — About section mockups".

- **Look:** the occasion screen's palette: midnight navy `#0a0e19`, cream text `#F3F1EC`, a coral `#FF5A36` rule before the "The idea" label, the signature in gold `#E9CF95`. Background: faint moonlit window panes (top left), a warm candle glow (bottom right) that flickers slowly (still under reduced motion), and fine grain.
- **Photos (owner, 17 Dec 2026):** two only, generated with Higgsfield (Nano Banana Pro) to look like quick phone snapshots in a dim wine bar, after the owner's references (Sasa's honest photography; real bottle candles thick with wax): a brass candelabra of tall cream tapers dripping wax on a worn green table (portrait, `t1v5-a`) and a table for two just left behind, by oxblood leather chairs and dark panelling (landscape, `t3v3-b`). Both softened with a light blur. No shopfront. Cream borders; the table photo overlaps the candelabra's lower corner. Prompts, runs and costs: `docs/site-visuals/about/BOARD.md`.
- **Copy (owner's words):**
  > iknowaplace is a love letter to London's candlelit corners, written by someone with a soft spot for dim lights and a good evening out…
  > the cosy neighbourhood restaurants, the little wine bars and the places you'll want to linger a little longer
  > from tall, wax-dripping candles to tiny tealights barely bigger than a coin, no flame is too small
  > Whatever the occasion… iknowaplace

  Only the first line and the sign-off's "Whatever the occasion…" trail off with `…` (one character, no leading dots); the other two lines have none (owner's edits, 17–18 Dec 2026).
- **Desktop (locked, "Option 1"):** "The idea" at the top left; the text in the left column at 18px Bodoni Moda, line height 1.6, alternating left / right / left alignment, with the sign-off ("Whatever the occasion," above the gold logo) right-aligned at the bottom of the column; photos on the right.
- **Phone (locked):** both photos first (taper indented right, shopfront left), then the text with the desktop's rhythm and plenty of air: 16px, line height 1.7, 40px between lines, the same left / right / left alignment, the sign-off right-aligned.
- **Where it lives (owner, 17 Dec 2026):** its own page, `/the-idea`. It is not linked from the header or footer, and not placed next to ♡ Saved. Two ways in:
  - **The logo:** the "iknowaplace" logo (top left) opens "The idea" instead of replaying the entry film.
  - **A sign-off on each place page:** "Whatever the occasion," above the gold logo at the end of the place detail page, linking to "The idea". Kept small (owner, 18 Dec 2026: 30% smaller): 11px Bodoni Moda line, 28px logo.
- **Ways out (owner, 17 Dec 2026):**
  - **The sign-off** on "The idea" page links to "A candlelit table for…" (never to the page itself).
  - **"Find a candlelit place →"** (wording: owner, 23 Dec 2026; was "Find a place →") in small cream text with a coral arrow, right-aligned under the gold logo, also goes to "A candlelit table for…".
  - **"← Back"** at the top, by the "The idea" label, returns to the previous screen (e.g. the place page); a visitor who arrived from outside the site goes to "A candlelit table for…" instead.

### List view (locked 18 Dec 2026)
The 3D street's companion: the same places as a grid of cards, for visitors who want to skim, use a keyboard or screen reader, or have a phone that struggles with 3D. Designed in the Journey prototype (`prototypes/central-street/journey-template.html`); built into the site when the journey is ported.
- **Why (owner, 18 Dec 2026):** a portfolio site should be all-rounded. The street shows creative product design; the list shows the everyday, practical side, and gives recruiters a quick way in.
- **The switch:** a pill at the top right of the street step, next to Saved and Filter, reading **STREET VIEW | LIST VIEW** (small caps, Hanken Grotesk). It is **one button**: a click anywhere on it switches to the other view (owner). Two equal halves; a cream thumb **slides** to the chosen half (about 0.35 s, easing out) while the labels swap colours; the other label turns coral on hover. Still with reduced motion. Screen readers hear e.g. "List view. Switch to the street".
- **Which view first:** choosing a neighbourhood always opens its street (owner, 24 Dec 2026); List view is one tap away. The last choice is still remembered on the device (localStorage) for a street opened another way. A device that can't run the 3D street gets "See every place as a list →", and the pill then shows List view only.
- **Phones: List view only (owner, 22 Dec 2026).** The 3D street prepares the building pictures of all five streets (about 90, plus several large image buffers per building), far more memory than a phone browser allows: on an iPhone the tab stuttered on "A candlelit table for…" and then crashed. So on a phone (a touch screen whose shorter side is under 640px, `src/journey/street/device.ts`; tablets and laptops keep the street) the 3D street is never built: choosing an area opens its List view, the pill shows List view only, and "← Map" goes back to the map. Making the street light enough for phones (only the chosen street, smaller pictures) was considered and not chosen, for the deadline.
- **Phones: "An insider's tip" note (owner, 23 Dec 2026).** First thing on every phone visit (owner: every time, 23 Dec 2026), a circle in the middle of the screen says: "Come back on a laptop and I'll walk you down each neighbourhood's candlelit street. For now, here's the list: same places, same glow." The entry film waits on its first frame behind it; "Lead the way" closes it and starts the film (owner, 23 Dec). It closes until the next visit (nothing is stored; `src/components/PhoneNotice.tsx`).
- **Phone header: bottom pill (owner, 22 Dec 2026, option C of three; sketches in `prototypes/phone-header/`).** On a phone the List view's top (logo, then the area title and its line; no "Date night · Central London" label, as the title and line already say it: owner, 23 Dec 2026) scrolls away with the cards, and ← Map, Filter and ♡ Saved sit in a floating pill at the bottom, in thumb reach. The Street | List pill is not shown on phones (one view only). Chosen over a slim sticky bar (A) and a header that hides on scroll (B).
- **Phone place panel: bottom pill (owner, 23 Dec 2026; replaces the 22 Dec sticky Book / Save bar).** On a phone the place panel has the same floating pill as the List view: ← List (back to the list) · Book a table ↗ (coral) · ♡ (just the heart, like the List view pill: coral and the same size and cell width as the List pill heart: coral outline until saved, then filled; owner, 23 Dec 2026). The panel's top "Back to the list ×" button and its Book / Save row are not shown on phones. Laptops unchanged.
- **Phone list cards: a thin line under each (owner, 23 Dec 2026).** The same faint line as between the question options, with 28px above and below, so cards without a photo (none on Google, or the daily limit reached) stay apart. Laptop grid unchanged.
- **The two questions match (owner, 23 Dec 2026).** "A candlelit table for…" sits in the same box as "Where to?": top left under the logo, 380px wide, navy at 45% (was 80%, then 60%; owner, 23 Dec 2026), thin border, blurred map behind. Same sizes on both: heading 46px (35px on phones under 640px), options 30px (23px on phones), thin lines between options, the option's line underneath. The line under each option is in small grey capitals on both (occasion lines matched to the area names: owner, 23 Dec 2026). The coral 01–05 numbers are gone. Hover turns an option coral; keyboard focus also makes it italic; the current occasion shows coral italic. Laptop and phone differ only in size.
- **One set of places:** both views show the same places in the same order (the street's shuffle for that visit), with the same filters, ♡ saves and place panel. In Anywhere in London the list shows every place at once (nothing to uncover). Applying a filter takes the list back to the top.
- **Page:** the area as the heading (Bodoni Moda) with "Candles on · <occasion>" under it; no place counts. The top bar shows no occasion and area label in List view, as the heading already says it; Street view shows "<occasion> by candlelight · <area>" ("Just me, by candlelight · …"), always on two lines, breaking after the dot (owner, 29 Dec 2026). Footer line: "Photos: Google Maps · Map data © OpenStreetMap contributors".
- **Grid:** 3 columns on desktop, 2 on tablets (under 1024px), 1 on phones (under 640px); up to 1200px wide.
- **Card:** one photo (4:3; candle-glow placeholder until the live Google photo loads, cropped to fit, never stretched) with a round ♡ button on its top-right corner; the Insider's pick ribbon (oxblood and gold, as on the place page) and a gold name for picks, or a quiet "Suggested by AI" line for AI-recommended places; the name (Bodoni Moda, turns coral on hover or focus); "Soho · Restaurant · ££"; the "why it's on the list" line, cut to two lines.
- **Opening a place:** a card opens the same place panel as the street. Switching view keeps an open place open when the other view has it (the street may not have uncovered it yet in Anywhere).
- **Keyboard:** Tab reaches the switch, every card and every ♡; Enter opens a card and moves focus into the panel; Esc or the panel's "Back to the list ×" button (it reads "Back to the street ×" when opened from the street) closes it and returns focus to the same card, at the same scroll position. The walking keys do nothing while the list is showing.
- **Performance:** the 3D street stops drawing while the list covers it.
- **Cost:** one Google photo per card, loaded only as the card scrolls into view ((amount) per typical list visitor; see Budget after launch).

## Success criteria
- Live on a public URL; the full journey works on mobile and desktop, with keyboard and screen readers.
- The list changes correctly when the occasion, area or filters change, and the empty state offers loosening.
- Filters only ever offer options that exist in the current results, with correct counts in brackets; no place counts appear anywhere else in the UI.
- Saved places persist after a browser refresh on the same device and browser.
- Cards and detail pages show live Google photos (no hours since 19 Dec 2026), and fall back gracefully when the daily limit is reached.
- The pipeline adds gap-filling places (101 AI-found of 260 on the site, 23 Dec 2026) and a run report, and the AI's agreement with the answer key is documented.
- Listing logic, the sheet converter and pipeline helpers have automated tests.
- No unverified facts, prices, menus or availability are shown.

## Plan

### v1: core (must-have)
**Status (23 Dec 2026):** steps 1–7 done; the site is live at https://iknowaplacelondon.com (also https://iknowaplace-nine.vercel.app) with 260 places. Step 8: the README is being written; the accuracy report rerun is half done (see `docs/HANDOFF.md`). **After launch (owner, 23 Dec 2026):** every change goes straight to GitHub `main`, which redeploys the live site; the Journey canvas is retired.

1. Set up git and a public GitHub repo, and the project skeleton.
2. Hand-tag about 20 Insider picks (the answer key).
3. Build the website journey using those places, with tests.
4. Build the pipeline, run the answer-key test and add gap-filling places (260 in total on 23 Dec 2026).
5. Add live Google photos and hours, with the daily limit and fallback. Use Google's price ranges to suggest price-band corrections (owner approves in the sheet).
6. Add the entry scroll animation.
7. Deploy to a live URL.
8. Write the README (screenshots, architecture, how Claude Code was used, key decisions) and the accuracy report.

**Record from day one, in localStorage:** saved places, the last occasion and area, and the date of the last visit.

### v1.1: stretch (if time allows)
- Scheduled monthly pipeline run that opens a pull request for approval.
- "Welcome back" home for returning visitors: your saved places and your last search.
- Motion polish.

### Future ideas (documented, not planned)
- Map view of the results.
- "Near me" and an open-now filter.
- "New this month" collection.
- Verified dietary filters.
- Accounts for cross-device saving; booking platform partnerships.

**Dropped:** the vibe picker (pictures or words), the image grid and keyword dictionary, 👍/👎 swapping, the Light tag (every place is candlelit), the Aesthetic, Mood and Seating tags (every place is already candlelit and romantic or intimate; photos and the "why it's on the list" line show the feel), cafés and brunch spots, live events and non-dining activities.

## Finance (checked Nov 2026; recheck before paying for anything)
| Item | Expected cost | Notes |
|---|---|---|
| Hosting (Vercel or Netlify free plan) | £0 | A personal, non-commercial portfolio fits the free plans |
| GitHub repo and Actions | £0 | Free for public repos |
| OpenStreetMap data | £0 | Credit required |
| Google Place ID lookups | £0 | ID-only search is free with no cap |
| Google photos and hours | Capped: (amount)/month for 3 months after launch, then (amount)/month (owner's decision; (amount) on 29 Nov 2026, raised to (amount) on 18 Dec 2026). Likely much less in practice | About 1,000 free photo requests a month, then about $7 per 1,000. One lazy photo per card, a hard daily limit and a fallback image. A card must be on file. |
| AI for pipeline runs | (amount) per run | Gemini API free tier (£0) if it passes the answer-key test; otherwise Claude Haiku 5.5 (about 50p–(amount) per run of ~500 places, half with batch mode). Claude credits are prepaid, so a small top-up caps spend. |
| Custom domain (optional) | (amount)/year | |

**Realistic total: (amount) for the whole project.**

**Safeguards:**
- a hard cap or limit on every paid service
- prepaid credits only
- API keys restricted (browser key) or kept in a git-ignored `.env` / GitHub secret (pipeline keys)
