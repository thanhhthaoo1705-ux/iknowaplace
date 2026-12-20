# iknowaplace — handoff

Last updated: 20 Dec 2026

**Deadline: v1 finished by Wednesday 30 December 2026** (moved from 13 December on 12 December 2026). Work in small steps; pick sensible defaults and say so; only stop for cost, look-and-feel or public-facing choices.

## 20 Dec 2026: the owner's new Insider's picks

The owner sent 20 names to check, add and mark as Insider's picks. **248 places now (147 from the sheet + 101 AI-found), 80 Insider's picks (was 239 and 66).** Sheet backups in `data/backups/2026-12-20-*.xlsx`; Journey canvas updated (`1797800659-5dcb`).
- **Already Insider's picks:** Bistro Freddie, Cloth (Smithfield), The Hart, Elsa (Elsa Bistro and Wine House, AI-found) and Goodbye Horses (AI-found).
- **Marked as picks:** WC Clapham, WC Bloomsbury, Brunswick House, Tavern (Shoreditch; the owner wrote "tarvern") in `data/insider-picks.xlsx`; St John's Tavern (Archway, AI-found) in `pipeline/review-2026-12-13.xlsx`.
- **Added as picks (sheet rows 154–162):** Below Stone Nest (Soho, cocktail bar, walk-in only, so `just-me` and no booking link), Cloth Cornhill (The City, the old Simpson's Tavern), KiD (Soho), Simpson's in the Strand (Covent Garden), Silva (Mayfair), The Parakeet (Kentish Town), The Hero (Maida Vale), Compton Arms (Highbury), The Horses (Clerkenwell, Zone 2 North like the other Clerkenwell pubs). Checked online as open (the newer openings date from Sep–Oct 2026); websites and booking links taken from the venues' own sites. Google Place IDs found for all 9. **Purple cells for the owner to confirm:** cuisine label, occasions, price band, button label and the note (written by Claude in the site's voice: rooms and history only, no dishes or prices). The Parakeet has no own website found, so its OpenTable page is used for both (as for Tavern).
- **"Just me" recheck (20 Dec):** website text gathered for the newer picks (`pipeline:gather -- --answer-key`; 231 of 248 places now have text, The Parakeet has no own site). **Added "just-me"** (owner): Blanchette, Impala, The Port House, Humble Grape Smithfield, Levan, Bar Levan, Little Cellars, Arabica Borough Market, Rogues, Tower House (sheet) and 28 Church Row (`pipeline/review.xlsx`): their own sites confirm walk-ins or bar/counter seats. **55 "just me" places** (was 44). **Jiaonest** got its SevenRooms booking link (the owner has booked there). Canvas `1797802393-323f`.
- **Walk-in bug fixed** (`confirmsSolo` in `pipeline/src/assess.ts`, tested): the AI's "just me" check now reads sentence by sentence, so "we don't accept walk-ins", "no bookings via email", a "walk-in wine cellar", "counter service" and "a solo guitarist" no longer count as a yes; "no reservations" now does. No tag on the site had come in through the bug.
- **A stricter test was tried and dropped:** "bar or counter seats, or a small bar where sitting alone is normal". The owner rejected it: whether a place is good for one is the visitor's choice, not a social norm.
- **New rule (owner, 20 Dec): "Just me" goes on every place, unless it's known not to seat one person** (a minimum of two, or a menu priced per couple). All 248 places are tagged: "just-me" added to every row of `data/insider-picks.xlsx` (123 rows) and to every kept or undecided row of the review sheets; the sheet's "How to fill" tab, `make-insider-template.py`, the AI prompt and PRODUCT.md (Occasions) updated. The AI's check is now `refusesSolo` (adds "just me" by default, drops it only on a clear refusal; tested). No place's website refuses one person. Canvas `1797802897-9163`. Note: the shortlist still "bets on just me for bars" (`config.ts` focus); harmless now, as no just-me cell is ever thin.
- **Date night: casual places are out** (owner, 20 Dec), even with low, warm light (PRODUCT.md Occasions and the AI prompt). "Date night" removed from Hanar (sheet), Canada Water Cafe and Duke of Wellington (review sheets): 239 of 248 places are date night. A keyword scan suggested 8 more (Crudough Angel and Archway, Easy 8, Circle13, Susana's by AppleYard, Chet's, Mauby); the owner kept them. Canvas `1797803487-07a3`.
- **Left out (owner, 20 Dec):** Jazzlive at the Crypt (Camberwell; a ticketed Friday jazz club, so a music event rather than a restaurant or bar), "Jazz Wednesdays" (not a venue name) and Soho House (members only, so visitors can't book).
- **Booking links rechecked (owner, 20 Dec, after the Jiaonest case): 204 of 248 places now have one (was 161); 205 with Cycene's SevenRooms page from the owner.** Two checker bugs fixed in `pipeline/src/web.ts` (tested): links on any element with `href` now count (Cargo sites use `<media-item href>`, which hid Jiaonest's booking page), and DesignMyNight links are told apart by `venue_id` (every DMN page is `/book`, so different venues looked like one shared link). `npm run pipeline:booking` re-run (report `pipeline/reports/2026-12-20-booking-links.md`), then every place still without a link was checked by hand: own and group sites rendered in headless Chrome, plus searches. 43 links written into the sheets (platform pages: OpenTable, SevenRooms, Favourite Table, Dojo, Tebi, Toast; otherwise the venue's own booking page). **Two wrong links replaced:** People's Wine Dalston (was its events page) and Bubala King's Cross (was a festive page). Bubala branches each get their own branch page (they share one multi-branch widget). Fleurie's OpenTable "fleurie" page is a Charlottesville restaurant, so it isn't used. Canvas `1797805229-3a4b`.
- **Still no booking link (43), and why.** These keep the "Book a table ↗" button opening Google Maps.
  - **Phone or email only:** Experimental Cocktail Club, Hanar, In Vino Veritas, E3 Vegan, Maggie Jones's, Amrutha Earlsfield, Easy 8, Joyau, Sushi Murasaki, The Holly Bush, The Devonshire (books in-house; releases tables weekly).
  - **Walk-in, or nothing on their site:** Little Cellars, 28 Church Row, Ellie's, The Holy Tavern, The Dreamery, One Club Row (books in-house; walk-ins), Old Mary's, Angelina, Newcomer Wines Dalston, Below Stone Nest, Happiness Forgets, High Water, Bánh Bánh, Duke of Wellington, Disrepute, The Pineapple, Siorai Bar, Mauby, Roxie, Vortex Jazz Club, Keystone Crescent, Padella Borough Market.
  - **Unclear:** Noble Rot Bloomsbury (its site only links the Soho and Mayfair SevenRooms), Passione Vino Shoreditch, Shankeys (books on Resy; the page URL wasn't found), The Crown Tavern, Ruth's (sources disagree), Albers (robots.txt blocks reading), Cheneston's (hotel room booking only), Bourne & Hollingsworth Buildings, The Umbrella Workshop, Fleurie (Wix booking widget with no public page).

## 19 Dec 2026: porting the journey into the site (`src/`), stage by stage

The owner asked to move everything from the journey prototype (the Journey canvas, `prototypes/central-street/journey-template.html`) into the real site, plus the entry films with the 18–19 Dec updates. **Version A** chosen for the films' ending (the Find a place button). Plan, one stage at a time (lint, build, tests, commit, push after each):

1. **Done (19 Dec):** film → "What's the occasion?" as one stage (`src/journey/JourneyStage.tsx`, a layout route for `/` and `/occasion`). The night map (`src/journey/nightMap.ts`; maths in `mapView.ts`, tested) is on screen under the film from the start; Find a place or Skip dissolves the film (1.2 s; 0.6 s with reduced motion), the address changes to `/occasion` part-way and the question rises. Cream Find a place in the same spot in both films (`endingPlacement` in `src/entry/animation.ts`, tested: under the napkin, under the film on phones, film tilts up on ultra-wide screens); one-line "SCROLL ↓" at the bottom centre through every act; end line dropped. The occasion screen is in the journey look. Fonts Bodoni Moda and Hanken Grotesk kept as files in `public/fonts` (OFL). Map painting in `public/journey/`. Checked in a real (headless) Chrome: full flow with the miniature, the letter on 2560 × 1080 (tilt), phone, Skip, Back, reduced motion.
2. **Done (19 Dec):** "Where to?" on the same stage (`src/screens/WhereTo.tsx`, `/where`): the map glides closer; the panel lists Anywhere and the zones with their top three neighbourhoods (`zoneTeaser` in `src/listing/where.ts`, tested); the zones are labelled on the map (`NightMap.setLabels`), coral underline and glow on hover from either side; choosing one zooms in (`diveView`, tested) with the area's name large in italics, then fades. **Temporary until stage 3:** the zoom ends on the old results page (`/results`). The old `Where.tsx` (zone + neighbourhood chips) is gone. Checked in Chrome: desktop, tablet, phone, hover, zoom.
3. **Done (19 Dec):** the 3D streets, ported **unchanged** from the prototype by a script: `node scripts/port-street.mjs` copies the engine from `journey-template.html` into `src/journey/street/engine.js` (generated, don't edit; types in `engine.d.ts`), with Central's repaired fronts baked in (as `tools/build_canvas.py` does), `three` from the site's package, the site's places (`toShortPlace`, tested) and web picture paths. `node scripts/street-pictures.mjs` makes the WebP copies (quality 92, same size, as on the canvas) in `public/journey/street/` (94 pictures, 401 MB → 42 MB). **After any change to the prototype's street, run both scripts** and the site matches again. `siteStreet.ts` adds what the site needs (starts on the stage's canvas; the night map does the zoom, then `enterStreet` drops into the street; direct links `/street?occasion=…&zone=…`; Back/Forward; the saved list by id). The engine and three.js load after the film (separate 1 MB chunk), so they never slow it. The on-screen controls are rebuilt in React from the engine's own `renderVals()` (`StreetHud.tsx`, one-to-one with the template's markup): dive title, ← Map, hover name, walk hint, Uncover more (Anywhere, camera-lens close/open), Street | List switch (remembered), List view, the step-by-step filter, the place panel (Book a table ↗ / Google Maps fallback, ♡), "The idea" (logo and sign-off; photos in `public/journey/about/`), and the no-3D notice. Checked in Chrome: dive timing, all five zones' looks, Anywhere to Big Ben and Uncover more, hover/click a lit window, keyboard walk, filter, List view, ← Map, Back, phone, reduced motion (opens on the list), no WebGL.
   - **Site-only fix:** a street opened straight from a link loads its sign fonts first (otherwise the sign names were painted twice, in a stand-in font and in Bodoni, on top of each other; in the prototype the earlier screens always load them first).
4. **Done (19 Dec):** live Google in the street (`src/journey/street/LiveGoogle.tsx`, `liveDetails.ts`, reusing `src/google/places.ts` and `GooglePhoto`): the place panel's main 4:3 photo and the two squares (asked for when scrolled to); one photo per List view card (when the card nears the screen). The 18 Dec rule: candle glow while loading; no photo → the slot is left out and the credit line drops Google. (Today's opening hours were shown at first; removed later the same day, see below.) Checked in Chrome on `localhost:5173` (the browser key only accepts that address until launch).
5. **Done (19 Dec):** tests for the street's filter cascade, street order and view key (`src/journey/street/engine.test.ts`, testing the ported engine's own `cascade` and `mix`).
6. "The idea": done with stage 3 (the logo is now a link once the street engine has loaded).
7. **Done (19 Dec):** tidy up. The old pages (`/results`, `/place/:id`, the old Saved page) and `ClassicLayout` are gone, with the eight components only they used. **Saved** (`/saved`) is now the street's List view of the visitor's saved places (`showSaved` in `siteStreet.ts`; the prototype's Saved link went nowhere): checked in Chrome empty and with places, opening a place, ← Map, street → Saved → Back to the street, phone. On phones the Street | List switch and Filter take their own row under "Saved" (it slid under the logo on Saved). The not-found page is in the journey look. `README.md` written.
   - **Decided (owner, 19 Dec):** no footer line, as in the prototype; AI-found places say "Suggested by AI" on their card and panel (CLAUDE.md updated).

- **After the port (19 Dec), owner's look-through on the laptop:**
  - **Fixed: the place panel's main photo repeated down the panel** (hundreds of copies, hiding the words and buttons): the main photo and the squares shared one React key. Each has its own key now. Checked: all 241 panels in the five areas (from the list and by clicking lit windows) in the development build, with no React warnings; with the old keys put back, React's duplicate-key warning appears at once. A browser tab opened before a fix keeps running the old code: reload it.
  - **Photo credits (owner):** a quiet grey "© photographer" line under each photo (no "Photo:", no capitals; the name links to their Google profile, underlined only on hover). "Google Maps" is named once at the foot of the panel ("Photos: Google Maps · Map data © OpenStreetMap contributors") and of the List view. Google requires the photographer next to each photo but allows one Google Maps attribution per container.
  - **No opening hours (owner):** these places are booked ahead, and the booking page has the hours. The panel asks Google only for the free photo list and the photos; the hours and rating code is gone. CLAUDE.md (incl. the Definition of done), README and PRODUCT.md updated.
  - **Google limits:** photos and place details now have separate "stop asking" switches, so running out of one doesn't hide the other. The browser's own allowance is 40 photos a day (`VISITOR_PHOTOS_PER_DAY`): heavy testing in one browser runs it out, which is not a bug. On 19 Dec the full panel sweep used up the project's daily photo limit (100 until deploy); it comes back at midnight Pacific time (8am UK).
  - **Find a place pill (owner):** stays cream and navy on hover (no orange), in the films and on the not-found page. "Skip to places →" keeps its coral hover (owner).
  - **Dev server:** `localhost:5173` now runs `npx vite --port 5173 --strictPort` (the development server, which updates as code changes) instead of `vite preview`. The Google key only accepts port 5173.
- **Laptop first (owner, 19 Dec):** finish and polish the laptop version first; phone layout comes later. Phone notes so far: the header (step label on a second row; Street | List switch and Filter on their own row under Saved) is a stand-in, not designed.
- **Website:** not deployed yet (no host chosen). The owner wants it online: Vercel recommended (free; connects to the GitHub repo and redeploys on every push). Needs the owner's account; then the Google browser key gets restricted to the site's address.
- **Test pages:** `prototypes/entry-transition/` (versions A/B) stays as the record of the test.

## 18 Dec 2026: List view, booking links, place panel and street polish, Google budget £70

Commits `d31a317` to `81e1973`, all pushed (18 Dec). Canvas: latest update `1797609660-bb71`. Design rules are in `docs/PRODUCT.md` ("List view (locked 18 Dec 2026)", "Photos per place", "Budget after launch").

- **Place panel photos:** one main photo (4:3) above "Why it's on the list", two smaller square photos below it: **3 Google photos per place** (was 4). In the prototype they are candle-glow placeholders (`.ph-slot`) labelled "[Photo via Google]". Photos are cropped to fit (`object-fit: cover`), never stretched.
- **Google budget after launch: £70 a month for 3 months, then £5** (owner, raised from £20). Recorded in CLAUDE.md, PRODUCT.md and the launch-day steps below. Estimates: about 19 list-view or 23 street-view visitors a day; at launch set about 320 photos a day and about 80 hours lookups a day (work out the Place Details limit from the code, as it also counts the free photo-list calls).
- **List view** (in `prototypes/central-street/journey-template.html`, on the Journey canvas):
  - A **STREET VIEW | LIST VIEW** pill at the top right of the street step. It is **one button** (a click anywhere switches) with a cream thumb that **slides** between two equal halves; still with reduced motion.
  - The list shows the street's places in the street's order (`areaPlaces()`), with the same filters, ♡ saves and place panel. Anywhere shows every place at once.
  - The choice is kept in localStorage (`iknowaplace.view`). Without one: Street, or List with reduced motion. With no 3D, the notice offers "See every place as a list →" (`glOff`: List only).
  - Cards: placeholder photo + ♡ corner button, Insider's pick ribbon / gold name or "Suggested by AI", name, "Soho · Restaurant · ££", two-line "why". Grid 3 / 2 / 1 columns (breakpoints 1024px, 640px). No counts.
  - A card opens the same panel (`lsel` = the place's name, separate from the street's `sel` index). The panel takes focus; Esc or **"Back to the list ×"** returns focus to the card. Switching view keeps an open place when the other view has it.
  - The 3D street stops drawing while the list covers it (only when the list is actually on screen, so the test page `index.html`, which shares the code but has no list markup, keeps drawing).
- **Not checked visually by Claude:** the canvas page needs the design runtime, so the owner checks it on the board (the pill was checked in a standalone page). Still to check on a phone: the header with the wider pill, Saved and Filter.
- **Booking links re-checked (`npm run pipeline:booking`, new):** every place with a website but no booking link (159) was checked politely. **80 links added**, so **152 of 239** places now have one (was 72). Found links live in `pipeline/booking-links.json`; `convert-picks` and `pipeline:merge` add them only where the sheet's "Booking link" is blank (the sheets are untouched). Report: `pipeline/reports/2026-12-18-booking-links.md`. **Owner to check** (paste any that are right into the sheet): 2 shared links (the three Bubalas; Diogenes the Dog + The Last Tuesday Society), 18 venues' own booking pages, 11 group sites without a clear branch. Not opened in a browser: the platform pages weren't read (no scraping aggregators).
- **Google unavailable (decided):** photos and hours are left out, not replaced (no placeholder, no "Hours aren't available" message, no book-cover card); the credit line drops Google. Preview in the prototype with **Shift + G**. `src/` still uses the old fallbacks (`BookCover`, `LiveDetails`' message): change in the port.
- **Booking button (decided):** one "Book a table ↗" button: the booking page, else the place on Google Maps (`https://www.google.com/maps/search/?api=1&query=<name, area, London>&query_place_id=<id>`) (no note under the button). Built in the prototype (`sync_places.py` now adds `b` booking link and `gid` Place ID); `src/` still shows the old two labels (`BookingLabel` in `src/data/types.ts`): change it in the port.
- **Place panel polish (owner):** the "Whatever the occasion, iknowaplace" sign-off is 30% smaller (11px line, 28px logo). Book a table and Save are 20% smaller (40px tall, 13px text; classes `.pacts` / `.pbtn`); Save is as wide as its words. The close button reads "Back to the list ×" when opened from List view.
- **Street polish (owner):**
  - "Uncover more candlelit places" sits 76% down the screen (was 56%).
  - **Header:** a three-column grid, so the step label ("Friends' night out · East London") is always in the middle of the line; Saved, the view switch and Filter are at 0.86 of their first size (`.hdr-r{zoom:.8625}`; first 25% smaller, then 15% bigger).
  - **Hover panel:** the orange hint line is gone; the pointed-at place's name is orange `#FF5A36`.
  - **Grey line at the bottom** (`walkHint`): "Scroll to walk · point left or right to look around · click a lit window to step up"; while a place is open, "Click the street to step back".
- **Photo sources (discussed, not decided):** OpenTable and other booking platforms can't supply photos (their rights; no scraping aggregators). Recommended: the owner's own photos for Insider's picks (the `ownPhotoUrl` / `ownPhotoCredit` fields exist), venue press photos with written permission, Google for the rest. Reverses the 29 Nov "Google photos only" decision if taken up.
- **Owner to do:** check the booking-link report's lists (shared links, own booking pages, group sites) and paste the right ones into the sheets; check the board on a phone (header, List view, panel).
- **Film → "What's the occasion?" (decided 18–19 Dec, for the port):** version A: the cream Find a place button on the final frame (same spot in both films, just below the letter's napkin); pressing it, or Skip, dissolves the film into the night map (already loaded and moving underneath), then the question fades in. End line dropped. "SCROLL ↓" on one line at the bottom centre through every act. Test page: `prototypes/entry-transition/`. The port needs the map mounted under the film (one journey stage, not separate `Entry`/`Occasion` pages). Details in PRODUCT.md → Entry animation.
- **Next for the List view:** chunk 3, building it into the real site (`src/`) during the journey port: `Results.tsx` becomes the List view (drop "N places"), `PlaceCard.tsx` restyled, the site's price filter changed to the street's multi-select "Price range" (`listing.ts` + tests), and a view preference in `src/state/` with a test.

## 17–18 Dec 2026: "The idea" (About) finished and built into the journey

- **Where it lives (locked):** its own page, opened only from the **logo** (top left) and a gold **sign-off** ("Whatever the occasion… iknowaplace") at the end of every place panel. No header/footer link, nothing next to ♡ Saved. Ways out: **← Back** / Escape returns to exactly where you were; the sign-off and the white **"Find a place →"** pill go to "What's the occasion?" (from a street, the map fades back in first). All in `docs/PRODUCT.md` → About section.
- **Photos (final):** two Higgsfield (Nano Banana Pro) "phone snapshot in a dim wine bar" pictures, after the owner's references (Sasa's honest photography; bottle candles thick with wax): a brass candelabra (`t1v5-a`, portrait) and a table for two just left behind (`t3v3-b`, landscape). **No shopfront** (dropped by the owner). Light blur on both (2.0 px on the candelabra, 1.75 px on the table). Runs, prompts, costs (9 runs, 52 credits; 1,306 left) and lessons in `docs/site-visuals/about/BOARD.md`; web copies in `docs/site-visuals/about/web/`. Full-size outputs and third-party refs stay local (git-ignored).
- **Higgsfield lessons:** when editing one picture, send **only that picture** as the reference (a second reference takes over the framing). Colour and blur changes are free on the Mac: `swift docs/site-visuals/about/tools/{cool,match_colour,blur}.swift`.
- **Copy:** the owner's edits are in PRODUCT.md (only line 1 and "Whatever the occasion…" trail off with `…`).
- **Mockups** ("iknowaplace — About section mockups" canvas): desktop and phone updated by the owner and **locked** again.
- **Journey prototype:** "The idea" is built into `prototypes/central-street/journey-template.html` (logo + place-panel sign-off; desktop positions copied from the mockup and scaled with the screen; phone layout under 760px) and is on the Journey canvas. Photos uploaded to that canvas and mapped in `tools/build_canvas.py`. The local `index.html` test page has no HUD, so test "The idea" on the canvas.
- **Step labels:** "Step 1 of 2 · the occasion", "Step 2 of 2 · the area".
- **Border places** (sheet "Zone 2" / `alsoInZone` / prototype `z2`) appear in both zones' results and streets, once in Anywhere (checked 18 Dec).
- **Next for The idea:** build it into the real site (`src/`) when the redesign gets there.

## 17 Dec 2026: filter changes (street Filter panel + site filters)

Commits `4c75593` to `78d892c`, all pushed (17 Dec). Canvas: latest publish `1797541475-b4d2`. Rules are in `docs/PRODUCT.md` (Journey, Price bands, Listing rules, Street hover panel).

- **Step-by-step street filter** (`cascade()` in `journey-template.html`). The questions come in order: Neighbourhood → Type → Cuisine → Price range.
  - When the panel opens, only Neighbourhood shows its options; the other questions show just their titles, dimmed.
  - Answering a question opens the next one ("Any" counts as an answer). "Show places" works at any point.
  - Each question offers only what the answers above it leave, so no combination comes up empty.
  - Changing an earlier answer keeps the later answers that still fit and drops the rest.
  - A question with one option is skipped. A newly opened question is announced to screen readers; focus stays put.
- **Every question is multi-select**, Neighbourhood included (e.g. Soho + The City).
- **Insider's pick switch** at the top of the street's Filter panel, above Neighbourhood (`2a64259`, `43db31e`, `f6e9886`).
  - **Look (owner):** one row. First the Insider's pick ribbon ("Insider's pick ♥", the place page's oxblood satin, gold edges and italic lettering; always the same, on or off). Then "only (n)" in plain text. Then a switch on the right: grey with a white knob when off, oxblood track with a gold knob when on. Not coral, because coral is kept for actions.
  - **Two rejected looks:** a plain "Insider's picks only (n)" label with a coral switch, then the whole label as a ribbon that filled in when on.
  - **Behaviour:** shown only when the street has both Insider's picks and other places. When on, the street holds only picks; every question below offers only what they leave, with counts to match, and answers that no longer fit are dropped. It adds 1 to "Filter · n". Flip it at any time; it isn't one of the stepped questions.
  - **Code:** `cascade()` (`pick`, `nPicks`, `showPick`), `areaPlaces()` (`!f.pick || p.f`), the panel markup above `filterGroups`. Screen readers hear "Insider's pick only (n)" as a switch. The `.sw` slide is off under reduced motion.
  - **Checked:** both states rendered at the panel's width in a test page; behaviour driven headlessly (Central, date night: 19 picks; with Soho ticked, the switch leaves 6 restaurants, so Type is skipped).
  - **On the site too:** see "The site's filters" below.
- **Price range = exact bands** (££ shows only ££), multi-select. This replaces "Up to" in the street. The site's `FilterBar` keeps the "Up to" ceiling until the street is ported.
- **Counts only in filters** (owner; an exception to the 14 Dec no-counts rule; memory updated). Counts are shown in brackets: "Chinatown (1)", "Any (55)", "Up to ££ (4)", in the street panel and the site's `FilterBar`. Each count is what that option leaves given the answers above it. The Where screen, the empty state's loosening buttons and the street show no counts. (Earlier the same day the counts were removed everywhere, `4c75593`, then the owner asked for them back in the filter.)
- **"The City"** is capitalised as a neighbourhood: 4 rows in `data/insider-picks.xlsx` (backup in `data/backups/`), then `convert-picks` and `sync_places.py`, plus the street map label. Mid-sentence it stays lowercase. The street hover reads "Wine bar in the City" (`inName()`).
- **Even walking pace:** scrolling moved a share of the street, so filtered (shorter) streets walked slower (0.85 m vs 2.76 m per 100 px scroll). Wheel, drag and arrow keys are now scaled by street length (`walkScale()`, `WALK_REF = 330`): about 2 m per 100 px everywhere, the pace tuned on 13 Dec. Full streets now feel about 25% slower than they did on 15–16 Dec; the owner may want it faster.
- **Testing:** the test page (`index.html`) doesn't render the Filter panel, so it was driven headlessly through `c.renderVals()` (scratchpad script, not in the repo). `?stage=street&nb=Central&f=1` applies a Wine bar filter.
- **The site's filters (React app, `src/`), as of `78d892c`:**
  - **Panel:** the Filters button opens the panel ("Filters · n" counts the user's own choices).
    - Top row: the Insider's pick switch. It shows the cards' ember "Insider's pick" label, then "only (n)", then an ember switch (`role="switch"`). It's offered when the results have both picks and other places, or while it's on.
    - Then Price (an "Up to" ceiling), Cuisine and Type. Every option shows a count in brackets.
  - **Unlike the street:** all filters show at once (no step-by-step questions), there's no Neighbourhood question (the area comes from the Where screen), and price stays an "Up to" ceiling. These differences go away when the street is ported.
  - **Options and counts:** each filter's options come from the results after the *other* filters (faceted). The Insider's pick switch narrows them all.
  - **Code:** `src/listing/listing.ts`: `Filters.picksOnly`; `filterOptions()` returns `picks: { count, shown, selected }`; `looseningOptions()` has a `'picks'` kind. `src/listing/url.ts` keeps the switch as `picks=1`. `src/components/FilterBar.tsx` (`PicksSwitch`). `src/screens/Results.tsx` has the "Not only Insider's picks" empty-state button.
  - **No visible count on the results page:** the "55 places" line above the cards is gone (it broke the counts-only-in-filters rule). An `sr-only` live region says "List updated" so screen readers still hear the change. The Where screen and the empty-state buttons have no counts either (`4c75593`).
  - **Tests:** 200 pass (8 new: list, combined filters, switch shown/hidden/count, narrowed options, loosening, address round trip). Lint and build pass.
  - **Checked:** headless Chrome at phone width (430 px) on `/results?occasion=date-night&zone=central`: Central for date night has 19 picks out of 55, the switch shows 19 cards, the address gains `picks=1`, and the button reads "Filters · 1".
  - **Owner to check:** the switch on a real phone and with the keyboard (Tab to it, Space to flip).
- **Owner to check on the canvas:** the panel's look (Insider's pick row, dimmed titles, chip wrapping with counts) on desktop and phone, and the new walking pace.
- **Chinatown** has one place (Experimental Cocktail Club). The owner asked; nothing was changed.

## Also 16 Dec 2026, evening: places (Round 4, Newcomer Wines) and the About section

- **239 places** now: 138 Insider picks + 101 AI-recommended. All committed, pushed and on the canvas (latest places publish `1797448387-96c1`, which includes the il trillo and Augustine Kitchen zone fixes).
- **Newcomer Wines Dalston** added as an Insider's pick (East, wine bar). Claude filled three cells, purple in the sheet, for the owner to confirm: the "just-me" tag (based on no bookings / walk-ins), the ££ price and the note.
- **Round 4 finished and merged:** the owner kept 15 of 64 and rejected 49; details under "Where things stand" below. Zone fixes: il trillo → West; Augustine Kitchen → Battersea, South (it had been mislabelled "World's End").
- **Reviewing a round:** when the owner says "open next 10", open Google searches (name + area + London), not the venues' websites (saved in memory). The AI sometimes gives a housing-estate name as the area (e.g. Clifton Estate, Tappesfield Estate): fix it to the real neighbourhood before merging.
- **Excel lock file:** `pipeline:merge` and `fix-dropdowns.py` refuse while a `~$<sheet>.xlsx` lock file exists. If Excel has no workbook open (`osascript -e 'tell application "Microsoft Excel" to get name of every workbook'` → `missing value`), the lock file is stale and can be deleted.
- **About section, "The idea"** was locked by the owner in another session: look, copy, desktop and phone layouts, and the logo rule are in `docs/PRODUCT.md`; mockups are on the "iknowaplace — About section mockups" canvas. (Superseded: see 17–18 Dec above.)
- **Background jobs stop when Claude Code restarts** (e.g. after installing a plugin). `pipeline:qualify` resumes where it stopped; run it with `caffeinate -i` so the Mac doesn't sleep.
- **context-mode plugin** installed for Claude Code (user-level, 16 Dec): it shortens large tool output and indexes the rest for `ctx_search`. Remove with `claude plugin marketplace remove context-mode`.

## Latest (16 Dec 2026, evening): 3D window fixes, real 3D passages, passage fixes from the owner's walk

Commits `79a6f8d` to `0067d53`. All committed, pushed (16 Dec 2026) and on the canvas (latest passage publish `1797445000-9177`).

### Done
- **Door fixes (16 Dec, evening; commit `4c8f763`, canvas `1797443856-3110`):**
  - **Reveals no longer copy a neighbour's glass.** A recess's side reveals copy the wall about 25 cm outside the opening; where another opening of the same building starts closer than that, they now copy the middle of the frame bar between the two (`near()` in `doorway()`, which now gets the building's openings as `sib`). Before, North L's green shop door showed lit window glass on its sides, reading as tall side windows down to the floor. About 40 openings across East, South and West had the same fault and are fixed too.
  - **Splayed entrance, new option `sp=X0:X1:D`** (`tools/north_wins.py` → `splay` in the JSON): angled glass walls run from the opening's edges back to the doorway X0:X1, D m behind the wall face. Used on North B2's black cast-iron bay, where a straight box with side walls stretched from the black column read as a thick door.
  - North B2's painted left door was marked as a window: it is now a door, and the narrow glass beside it a window.
  - `tools/north-wins.json` and `NORTH_OPENINGS` were edited by hand to match `north_wins.py` (opencv isn't installed on this machine, so the script wasn't re-run).
  - **Headless check without opencv:** serve the folder on port 8765, load `?stage=street&f2=1&nb=North&w=8000&t=0.1` over the Chrome DevTools protocol (as `tools/shot.mjs` does), read `c.streetPlots` to find a building's z, then set `c.tt`/`c.yaw` and call `run(150)` before each screenshot. Use a fresh Chrome profile each run, or the old `index.html` stays cached.
- **Window recesses** (owner rules, saved in memory):
  - A shopfront with arched glazing bars inside a rectangular frame recesses as the whole rectangle (`w nb`, not `wa`).
  - Flat-topped rounded arches.
  - Recesses fit their painted frames; pointed Gothic arches added; warped upper windows fixed.
- **Painted passages are now real 3D tunnels** ("tour into the picture"). Each one is a real passage behind its opening, textured from the painting as seen from the painter's eye.
  - The code is `tunnel()` in `journey-template.html`. Each passage is marked with `psg=` and its options in `tools/south_wins.py` or `tools/more_wins.py`; both files' docstrings list every option:
    - `pz`: length
    - `pd`: depth (flush below 0.1)
    - `pm`: mirror one wall
    - `pf`: the painted floor row
    - `pc`: plain or even ceiling
    - `pa`: a real far opening
    - `pl`: real lamps
    - `pe`: paint a box out of the passage (filled from its left or right edge column; South and the newer strips); `pq`: the column the far end shows where the arch's right side hides it (South only)
    - `pdr=L:R`: two door leaves painted open into the passage, built as real doors hinged at its sides (East K)
  - The five passages:
    - Soho "Doppo" arcade (Central H)
    - South A's green iron market arcade
    - South C's brick carriage arch
    - East K's open double doors
    - South K's yellow Borough archway
- **Real lamps in passages:** painted hanging lamps smeared across the 3D ceiling, so they are now real 3D lamps.
  - South A has three globes and an even ceiling (this stopped the streaks and flashing). They hang down the middle of the hall (`c` style; owner: they leaned too far right).
  - South C has a six-sided lantern.
  - South K has a globe centred under the ridge (owner asked for it in the middle).
  - A shader removes the painted lamp from the ceiling, pixel by pixel.
- **Passage fixes from the owner's walk (16 Dec, evening; commits `1a4c279` to `0067d53`):**
  - **South C (carriage arch):** the lantern painted on the inn yard's far wall hung right under the 3D lantern (owner: "2 lights hand in hand"), so it is painted out (`pe=`). The passage is now a real barrel vault: a round arch with no eaves gets a half-round vault in one even colour from the painted vault (`pc=X:Y`), and its far wall is only a thin rim round the far arch. Before, a square box behind the round arch left a flat slab that looked like a stray frame.
  - **South A (market arcade):** the globes hang down the middle of the hall (`c` style). The shopfronts leaned and kinked from the side because the vanishing point was 90 px off (now 1383:1250, measured from the floor edge, sill, transom and fascia lines). The figure and counter on the mirrored right side are painted out, and the far end fills its hidden strip with plain wall (`pq`).
  - **East K (carved-arch doorway, "red-brick chambers", once per East street):** the open door leaves are real doors (`pdr=`), each opened so it matches the painted leaf from the painter's eye; the painted leaves are patched out of the walls. A passage floor above the pavement stands on a warm stone step.
  - **Lesson:** when a passage's walls look distorted off to the side, **check its vanishing point from its painted lines first**.
  - **Check passages with `tools/probe_passage.mjs`** (see below).
- **Black-screen fixes:** zero-area triangles gave broken lighting values that the glow effect spread over the whole screen. Every tunnel now computes proper lighting directions (normals) and skips flat gable triangles.

### Open / next
- **Owner to check the five passages on the canvas**, close up and looking up: South A, South C and East K were fixed after the owner's walk on 16 Dec. Probed 16 Dec evening: **South K is fine** from all six spots. **Soho "Doppo" (Central H, `central-h.png@1373`) needs three fixes, proposed to the owner, not started:** (1) its lantern is still painted on the ceiling and stretches looking up: make it a real 3D lantern (`pl=`, as South C); (2) the right-hand wall's pillars and far arch smear seen from the left: check the vanishing point from the painted lines first (as South A); (3) the teal shopfront standing out into the hall is a flat panel: from the side its edge is sharp and its side smears along the wall; build it as a real box. East K stands once among ~100 houses a side, so it is hard to find on foot: use the probe.
- Known small leftovers: in South C, a visible line where the painted walls meet the plain vault (owner not asked yet), and a small dark patch behind the lantern seen only from right under it.
- **Owner rules for passages** are saved in memory (`feedback-passage-follow-painted-geometry.md`):
  - Walls and roof follow the painted floor edges and eaves.
  - Check close up and off to the side.
  - "Close enough is not ok".
- **How to check a passage:** `node prototypes/central-street/tools/probe_passage.mjs <outdir> <Zone> <painting.png@cut> [views]` (serve the folder on port 8765 first) finds the building in the shuffled street and renders its passage from six spots: front, near, left, right, up, low. Examples: `East east-k.png@1070`, `South south-c.png@0`, `South south-a.png@961`. Custom views and details are in the script's header.
- **Other sessions publish to the same canvas:** read the live `project/Journey.dc.html` and diff it before publishing.

## Current focus (16 Dec 2026): more buildings per street, 3D on every front, the West bridge end

### Done on 15–16 Dec 2026 (all committed and pushed; canvas published)
- **29 more building strips** (Runs 57–63): five or six per zone, each zone approved separately by the owner (Central H–N, East H–M, North H–L, South H–L2, West L–Q). West G's hotel ground floor redone (G3); West M's first building dropped and its fascia lettering painted out. Counts per zone are in `prototypes/central-street/README.md`.
- **Owner rules (saved in PRODUCT.md):** a building keeps its real purpose (chapel, bank, library, fire station, stables, theatre, home: closed or skipped, never a place; a façade is never reused for something else, so the Dalston Art Deco cinema front is not used); a one-of-a-kind landmark stands once per street (skip `-1`); no front more than 6 times in a street (now at most 6 in Central and East, 5 in North and West, 4 in South and Anywhere).
- **Zone streets show every matching place** (the 40 cap is gone). Places and streets shuffle on each visit, keeping the Insider's pick rhythm.
- **3D openings for the new strips:** every window, door, shopfront and arched entrance hand-marked (`tools/more_wins.py` → `tools/more-wins.json` → `MORE_OPENINGS`, attached by painting wherever a strip is used). South H's two door lanterns are 3D lamps and West N's window hood stands proud. East L's small wall uplighters stay painted (no matching 3D lamp shape).
- **Door fix:** eight older doors (Central A6, B6, D5, both on E; East A; North F; South F) started inside the lit glass panel above the door, which showed as a step in 3D. Found by scanning all 358 doors; `DOOR_FIX` moves their tops to the frame bar.
- **West end, Hammersmith Bridge (Run 64):** repainted without the side houses, the bridge running on to the left edge (`west-end-hammersmith-2-key.webp`, uncropped; `endCrop` no longer used). The street's houses now stop at the painting (`endClear`, West only), so the last houses hide the bridge's ends instead of being painted over by it. Owner picked this version from renders.
- **Canvas:** `tools/build_canvas.py` fixed (wrapped strip list, JSON keys) and maps all new pictures. Before publishing, read the live `project/Journey.dc.html` and diff it: other sessions publish to the same canvas.
- **Higgsfield:** 368 of **450** credits used.
- `docs/moodboard/` is git-ignored (web images; the repo is public).

### Open / next
- **Owner to walk the new strips on the canvas**, zone by zone, and the West end.
- **Round 4 of the pipeline** is done and merged (see the 16 Dec evening section above).
- The other zones' end paintings still sit 6 m inside their last houses (no `endClear`): no complaint so far; their paintings have painted side houses that blend in. Apply `endClear` only if the owner sees the same overlap there.
- Earlier open items from 14 Dec below still stand (zone map tuning, Results "N places" question, laptop-only idea).

## Current focus (14 Dec 2026): the 3D street redesign. All streets built; owner is checking details on the canvas

### Done on 14 Dec 2026 (all committed; canvas published)
- **Start/end paintings:** all 12 (5 zones + Anywhere) are close-ups with a key-colour sky removed by `prototypes/central-street/tools/key_sky.py`, so each street's own 3D sky shows behind the landmark (owner: "close enough is not ok"). West: Brompton Oratory start (slid to centre, `startShift`), Hammersmith Bridge end at 58%, slid left (`endScale` 0.58, `endShift` −0.03, so the whole span lands between the 3D houses instead of running into the right-hand one), repainted without side houses so the bridge runs on behind the last 3D houses (Run 64, 16 Dec; `west-end-hammersmith-2-key.webp`, uncropped), keyed with `--lo 45` because the bridge is painted green). Central end: BT Tower behind a low building.
- **Higgsfield:** 300 of **450** credits used (owner raised the cap from 300). Runs 37–56 in `docs/site-visuals/PRODUCTION.md` (51–56: the zone map).
- **New zone map:** the 3D city is gone from the question steps. `mapSetup`/`mapFrame`/`mapGlints` in `journey-template.html` show the M8b painting (`assets/map/london-night.webp`, London at night from above) under the HUD. Positions on the picture are in `MAP`, the two views in `VIEWS`.
  - **"What's the occasion?":** the view, zoomed to 1.6, flies west → east and back at a steady pace (`VIEWS.occ.glide`, 27 s each way, slows only to turn; `mapX`/`mapVel`/`mapDir`), never reaching the picture's edges. Still when motion is reduced.
  - **Stars** twinkle in the sky above the skyline; **city lights** (one per 9×9 px cell of a small copy of the picture, its brightest warm pixel) twinkle as bright points with a faint halo. Owner sped the twinkle up three times on 14 Dec (now ~3× the first pace); speeds are in `mapSetup` (stars) and `mapGlints` (lights).
  - **"Where to?":** a closer still view, five zone labels (italic name, coral neighbourhoods) kept clear of the question panel, coral underline and glow on hover; Anywhere glows wide over Westminster. Choosing zooms in and fades into the street.
  - The test page has a map layer (`#m`) and a stand-in panel (`#pnl`) for the label checks.
- **Copy (owner):** the first question is "What's the *occasion?*". No copy may say "tonight" or "today" (people browse for other days and go in the daytime): the empty-detail heading is "Candlelit London", the hours label "Opening hours". Remember this when porting to the site.
- **West end chalkboard:** "Kitchen's / the other way. / All of them."
- **Side walls** match their fronts: the ground floor takes the shopfront colour up to the fascia, and side walls show the painting's rows at the front's scale.
- **Basement area:** North's arched red-brick restaurant (strip D, building 2) has a railed lightwell (`'area'` railings, shown even when it hosts a place). That building gets one extra copy in Central, East and South (`ARCHED_REUSE`, at start-up); it used to be laid out 9–11 times per street, now at most 6 in any street (owner, 14 Dec).
- **Anywhere holds every place:** balanced across zones; starts with 40, an "Uncover more candlelit places" button at the street's end adds an even share per click (max 3 clicks); end chalkboard only when all are out. Zone streets used to stop at 40 places; since 15 Dec they show every matching place.
- **Bug fixed:** street clean-up crashed on meshes with a list of materials, which stopped any rebuild (filters too).
- Test page (`index.html`) exposes the app as `window.c` for scripted checks.

### Open / next
- **Zone map:** owner is testing on the canvas; likely more tuning of twinkle speed/brightness and glide speed. Not yet seen by the owner: the dive into a zone from the new map, and "Where to?" with the real panel (headless tests use a stand-in).
- **Twins kept apart (owner, 14 Dec, later):** both sides of a street used to walk one building sequence, the far side a few houses behind, so a building's twin stood across the street or a plot or two along (South first, then every zone). Now each pick is the least-used building with no twin within 30 m on either side (`nextMix`/`nextStretch` in `journey-template.html`; West keeps its stretch order and borrows from the next stretch when one runs short). Measured on the test page (`window.c.streetPlots`): closest twins now 23 m (West) to 29 m apart in every zone and Anywhere. Canvas republished. `tools/check_repeats.mjs` copies the old layout and no longer runs (`BIG_BACKDROP`); measure from `window.c.streetPlots` instead.
- **Later on 14 Dec:** the Uncover button sits mid-screen where the end chalkboard stands (moved 20% of the screen lower, to 76% down, on 18 Dec), with no count of places under it (owner: counts are our own data, never shown to users). The site's results page still shows "N places" (`src/screens/Results.tsx`): owner asked whether to remove it, not yet answered.
- **Bays in 3D (owner, 14 Dec):** curved bays are real bows (`bowBox` in `journey-template.html`, `op.bow = [f0, f1]`). Central's openings live in `index.html`'s test tail (`WINS`), which `build_canvas.py` bakes in: Central D's Art Deco stack and bowed shopfront, A's and C's oriels. East B's pub bay is a separate `EAST_OPENINGS.push` line. North has no bays. Checked in headless renders; canvas published.
- Owner to check on the canvas: the Uncover button (not visible in headless tests) and how fast the first click is on a laptop (headless, no GPU: ~90 s first click, 3–5 s after). If slow, build the new stretch in the background.
- Not yet seen in a street render: the Hammersmith Bridge end, the Anywhere start, the new side walls and the basement area.
- Possible: check every zone's buildings for other basement windows that need an area.
- Owner is considering a **laptop-only** version for the portfolio. Recommendation given: laptop-first with a designed phone screen (short walk video + the list of places). Not decided; if chosen, update `CLAUDE.md` and `docs/PRODUCT.md` (they currently require mobile).
- Everything up to 4d3573e is pushed to GitHub (14 Dec). Plan agreed in chat: tweak the look in the canvas until about 20 Dec, then port the journey into the site on a private preview link and tweak there.


### Done: the "Anywhere in London" street (13 Dec 2026, on the canvas)
- **Decisions (owner; details in PRODUCT.md → Design direction):** one design for the whole walk: Central's buildings and cobbles, walking towards Big Ben. It was first built as five zone stretches (West → Central); the owner walked it and asked for one design only. Its own sky (`ZONE_SKIES.London`: navy, faint orange city glow, no moon).
- **New paintings (Runs 37–39, 10 credits; 210 of 300 used):** end = Big Ben close up with the London Eye to its left (`assets/paintings/anywhere-end.jpg`, Big Ben round 3); start = the Royal Albert Hall close up (`anywhere-start.jpg`, round 2). The owner asked for the landmarks to be big, so both backdrops hang 1.5× larger and less dimmed (`FRONTS.London.backdrop`).
- **How it's wired (`journey-template.html`):** `londonFronts()` builds `FRONTS.London` (Central's strips plus Anywhere's sky, chalkboards, paintings and `backdrop`). `loadLondon()` reuses Central's prepared buildings and loads only the two paintings; it is preloaded first at start-up so they aren't queued behind the zone strips. The road falls back to Central's cobbles. Test link: `?stage=street&f2=1&nb=London`.
- **Checked:** headless renders of the start, middle, end and the view back (no script errors). Not checked by eye in a real browser yet.
- **Close-up start and end paintings for the zones (Runs 40–45, 278 of 450 credits used; owner raised the cap from 300 to 450 on 14 Dec):** every zone's landmark close and visible, like Anywhere's (owner), hung with `BIG_BACKDROP` (1.5× larger, top fade only 15%). **Central:** St Paul's start; BT Tower end behind a low Fitzrovia building (Run 44). **North:** St Pancras start / gasholders end. **East:** Christ Church Spitalfields / the Gherkin. **South:** Lambeth Town Hall / the Shard. **West:** Brompton Oratory (Run 42) / Hammersmith Bridge from a riverside street, hung at 80% (`endScale`) (Run 50; St Mary Abbots, Albert Bridge and the Natural History Museum were tried and replaced by the owner) ( both on real streets: the owner rejected the Albert Memorial, in a park, and Hammersmith Bridge, a street into water).
- **Key-colour skies (Run 45, 14 Dec):** painted skies didn't match the 3D street skies (owner). A code cut of the painted sky failed (it leaked into buildings), so South (both), West (both), East (both) and North's start were repainted with a flat green sky, and `prototypes/central-street/tools/key_sky.py` makes it transparent (`<zone>-<start|end>-close-key.webp`). The zone's own 3D sky now shows behind the landmark. Anywhere's two paintings followed (Run 48, owner). Then Central (both) and North's end (Run 49, owner: "close enough is not ok"): every start and end painting now takes its street's own sky. **Open:** West's Oratory is still right of centre, so part of it hides behind the 3D fronts from the start.
- **Open, for the owner's walk:** is Big Ben big enough near the end? `backdrop.k` (1.5) is one number to raise.

**How to change a street and republish (all streets):** edit `journey-template.html`, then `python3 tools/rebuild.py`. Check layouts with `node tools/check_repeats.mjs journey-template.html <Zone> <n>`. A new picture must first be uploaded to the canvas (`upload_asset`) and its `/_blob/` id added to `tools/build_canvas.py`. Then `python3 tools/build_canvas.py <out>` and `publish_files` to `project/Journey.dc.html` on artifact `42618054-40be-4b7d-8bea-9d3bbf8ffc16`. **Always** `get_artifact` first and build from the repo, because other sessions publish too. Higgsfield budget: hard stop at 300 credits (`PRODUCTION.md`); get the cost and an OK before every run.

### Done late on 13 Dec 2026 (all zones, committed and pushed)
- **Side walls** (`sideBand`): each side wall repeats the cleanest patch of the building's own plain wall (mirrored, with glass and trim painted over), so no windows or diners show on side walls.
- **Lamps** are left out next to 3D bays and oriels (`bays` list beside `rk`), as well as inside front-area railings.
- **Sky removal** (`loadFronts`): the night-sky fill stops 8% below each column's roofline and never goes below 60% of the height. Before, it cut holes in dark fronts (West D and B, East G, North E).
- **West start:** only the blue and lemon pair of Notting Hill homes is used; 10 bright fronts along the street (owner's choice).
- **Central** has a full moon.
- Test renders: copy `tools/shot.mjs` with its own `--remote-debugging-port` when another session is rendering (9333 clashes). Serve the folder on 8765 first.

The site is being redesigned as a 3D journey: occasion → zone map → dive → a walkable, steerable candlelit street per zone, in the B1 gouache storybook style. Steering along the street is the key feature. The owner's bar: the Higgsfield painting is "the only acceptable quality"; anything that looks like "a game in 2000" is out. Decisions are in `docs/PRODUCT.md` → Design direction; the visuals log and budget are in `docs/site-visuals/PRODUCTION.md`.

### Done: the Central street (prototype, committed and pushed)
- `prototypes/central-street/` (read its README). Double-click `open-street.command` to walk it (never open `index.html` as a file: the paintings won't load).
- Edit `journey-template.html`, then `python3 tools/rebuild.py` to refresh `index.html`.
- 16 painted houses (4 Higgsfield strips, repaired in post), 76 recessed 3D windows, 3D doors and railings, landscape hanging signs with a brass sign-light (gold board + vertical "Insider's pick" ribbon for Insider's picks), dim lamps kept clear of the signs, pale cobbles, chalkboards at both ends, crescent moon and stars, slow scroll walking, step-up view that frames the whole sign.
- **Design canvas** (private): https://claude.ai/artifact/9CRgXgSGrpR915h7AS19wB, the "Journey" board. Update it with `python3 prototypes/central-street/tools/build_canvas.py <out>/Journey.dc.html`, then publish that file to the canvas as `project/Journey.dc.html`. New pictures must be uploaded to the canvas first and their `/_blob/` id added to the script.
- Owner's rules learned on this street: nothing may stand in front of a sign; signs are the focal point (lamps stay dim); soft light, never "flash light"; no rain or puddles; diners only as soft silhouettes; real 3D detail (recessed windows, railings) rather than flat paint.

### Done: the East street (12–13 Dec 2026)
- **Done:** 4 painterly strips, 17 buildings (Runs 24–25, 8 credits), cleaned by `prototypes/central-street/tools/clean_east.py` and wired into the street as `FRONTS.East` in `journey-template.html`, with East's start/end paintings, sky colours and chalkboard lines. Open it with `?stage=street&f2=1&nb=East` (the launcher prints the link).
- **Also done (13 Dec):** 137 recessed 3D windows, doors and arches for East, hand-marked in `tools/east_wins.py` (writes `tools/east-wins.json`). Every house on both streets now has solid painted side walls, so the buildings read as blocks with depth rather than flat cards. Doors at pavement level have a painted floor instead of a grey stone step.
- **Not yet:** the owner's check by eye of East's chalkboard lettering, sky colours and doors on the canvas.
- **Budget:** 150 of 200 Higgsfield credits used (after South, 13 Dec). Nano Banana Pro costs 2 credits per 2K image. Check the cost before every run, show references and get approval before any run that uses them, and log each run in PRODUCTION.md.

### Done on 13 Dec 2026 (prototype, on the canvas; details in PRODUCT.md → Design direction)
- **East doors and windows:** deeper recesses with brick reveals, arch soffits, a closed kick plane under doors (no blue gaps), and doors inside red-brick arches set back behind the glass (`in=X0:X1:Y0` flag in `tools/east_wins.py`).
- **Hover panel:** "Lights on at" / name / "Type in Neighbourhood · £" / "Click the lit window to step up"; only the orange hint line when no window is pointed at.
- **Place page:** Insider's picks get an oxblood ribbon and a gold name; AI places get an italic "This place was suggested by AI" under the buttons; clicking outside the panel returns to the street.
- **Places:** `tools/sync_places.py` refreshes the prototype's PLACES list from `src/data/places.json` + `ai-places.json` (180 places).
- **Zone skies in code** (`ZONE_SKIES`): Central crescent, North full moon, East low warm clouds, South apricot, West violet. Dithered to avoid banding. The Higgsfield sky test (Run 26) was not used.
- **Ticker:** two candle versions, picked at random. **Chalkboards** 25% smaller; a sixth set for "Anywhere in London" (design-only; users see five zones).

### Done on 13 Dec 2026: the North street (prototype)
- **Recipe:** how a painting becomes a street (scale, foot line, flat sky, cuts, places, lights, openings) is written down in `prototypes/central-street/README.md` → "Recipe for a new zone street". Follow it for South and West.
- **Fronts:** Runs 27–28 (10 credits): strips A, B, C, D and a redone B2 (`docs/site-visuals/fronts/painterly/north-*.jpg`). The owner chose to use all five; B's Dutch-gabled house is skipped because it nearly repeats Central's. Lined up by `tools/clean_north.py` (no repairs needed), wired as `FRONTS.North` with North's start (St Pancras clock tower) and end paintings and chalkboards.
- **3D openings:** 164 windows, doors, shop entrances and arched doorways, hand-marked in `tools/north_wins.py` (writes `tools/north-wins.json`, injected as `NORTH_OPENINGS`).
- **Lamps (all streets):** each lamp now stands halfway between two signs on its side. A lamp 2.6 m from a sign still covered it from further along the street.
- **Canvas:** North is on the Journey board (published 13 Dec 2026; its pictures uploaded and listed in `tools/build_canvas.py`). The owner walked it there.
- **First place further in (all streets, owner, 13 Dec):** the first place stood 6 m from the start and was easy to miss; it is now 16 m in (`P0 = -6` in `journey-template.html`), with about two buildings before it.
- **Found, not fixed:** in `src/data/ai-places.json`, 3 Gorges (East Marylebone, Fitzrovia) has `zone: "North"`, probably because the pipeline takes the zone from its borough (Camden). It should be Central; other AI places in boroughs that cross zones may have the same slip.
- **Test renders:** the plain `--screenshot` mode hangs on this page; use `prototypes/central-street/tools/shot.mjs` (DevTools protocol; usage at its top). Image tools for the clean-up scripts (numpy, OpenCV) are not installed system-wide: make a throwaway venv.

### Done: the South street (13 Dec 2026)
- **Done:** prompts `prompts/front-south-painterly-a.txt` to `-d.txt` (+ `c3`); Runs 29–30 (12 credits, logged in PRODUCTION.md). Strip C was redone because its carriage arch had shopfronts squeezed into it; an edit of the old strip (C2) didn't work, a fresh generation (C3) did. Owner approved A, B, C3 and D.
- **Owner's rules for South** (also in PRODUCT.md and memory): real buildings over variety (a type that truly stands in the zone may repeat another zone's, e.g. railway arches); a few **bay windows**, only on homes or closed shops (no sign beside a bay), and they must be **made 3D, not flat**.
- **Cleaned:** `tools/clean_south.py` (foot lines A 1411, B 1425, C3 1356, D 1213; D's front step and grate painted out) → `assets/fronts/south-a.png` to `-d.png`.
- **Wired:** `FRONTS.South` in `journey-template.html` (18 buildings; A starts at x 326, D at 59, B stops at 2713 to skip edge slivers; D's two railway arches are one building, as on East), start and end paintings, chalkboards. The first cuts were read off a shrunk preview and split buildings; they were re-measured at full size. **Measure cuts on full-size crops, never on a scaled preview.**
- **Repeats fixed on every street (13 Dec):** the plot filler could put the same building twice side by side (3–7 times per street, Central, East and North included); a filler now never repeats its neighbour. `tools/check_repeats.mjs` counts them. The launcher prints the South link. No script errors; 30 shops built.
- **Canvas:** South is on the Journey board (published 13 Dec 2026; pictures uploaded and listed in `tools/build_canvas.py`) for the owner to walk.
- **Not yet checked by eye:** headless test renders (`tools/shot.mjs`) show **no painted fronts on any street** (North too), only signs, lamps and 3D boxes, so the owner should walk South in a real browser (`open-street.command`).
- **3D openings and bays (step 8):** 125 windows, doors and shop entrances, hand-marked in `tools/south_wins.py` (writes `tools/south-wins.json`, injected as `SOUTH_OPENINGS`); the Borough carriage arch is a deep tunnel (0.9 m). The three bays (B building 4, C building 5, D building 1) are real boxes built by `bayBox()` in `journey-template.html`: the painted front stands 0.55 m proud, the two angled sides carry the painted side panes, with a slate roof with hips, and an underside. Checked from both sides in a one-bay test page. Roof edges fixed the same day: the roofs were re-measured on full-size crops (the 3D roof now follows the painted outline exactly) and `clean_south.py` paints the stepped grey shadow beside each painted roof back to brick.
- **Cobbles per zone (13 Dec):** every street has its own real London paving, in a different shade of grey (`ROADS` and `roadTex()` in `journey-template.html`; decision in PRODUCT.md). West needs its own entry when it is built; until then it falls back to Central's.
- **Scroll walking slowed by another 40% (owner, 13 Dec):** the wheel step in `onWheel` is now `0.000061425` (was `0.000102375`); dragging is unchanged. **Since 17 Dec the pace is in metres** (`walkScale()`, `WALK_REF = 330`): wheel, drag and arrow keys are scaled by the street's length, so filtered (shorter) streets no longer walk slower; one 100 px scroll = about 2 m on every street.
- **Step-up keeps your direction (owner, 13 Dec):** clicking a sign while walking back to the start steps straight up to it without turning round first; the view is mirrored about the point between the place and its sign.
- **South's sky (13 Dec):** teal going down to a rose-amber dusk horizon (`ZONE_SKIES.South`, and South's `sky`/`fog` in `FRONTS`), so it no longer matches East's and North's. West's sky must differ from all four.
- **Step 9:** canvas rebuilt and republished; docs updated; committed. The owner walked South and asked for the fixes below.

### Done: the West street (13 Dec 2026)
- **Fronts:** Runs 31–34 (26 credits; logged in PRODUCTION.md): strips A–I plus the first E and F (J, K), 38 buildings. **Owner's rule:** drop a building only if it is culturally false, never for repeating; grand Belgravia/Holland Park/Chelsea houses are homes, places stand only where places really trade; homes come in matching terraces (H: Eaton Square, I: Notting Hill pastels). The first C, E, F, G were redone (Run 33) because they put restaurants in grand homes.
- **Cleaned:** `tools/clean_west.py` (foot lines measured on full-size crops; steps under doors and porches painted out; Cheyne Walk's pavement railings removed and its wall rebuilt from its own windows and brick) → `assets/fronts/west-a.png` to `-k.png`.
- **Wired:** `FRONTS.West` in `journey-template.html`, with a new `stretches` field: four neighbourhood stretches along the walk (Notting Hill & Bayswater → Kensington & Holland Park → Belgravia, Knightsbridge & Chelsea → Hammersmith, Shepherd's Bush & Richmond), both sides together, each as long as its number of buildings; fillers go through a stretch in order so terrace houses stand side by side. Other zones keep the old picker (`next0`). `tools/check_repeats.mjs` follows the stretches (`node tools/check_repeats.mjs journey-template.html West 38` prints West's layout). Corner pubs (E, J) start where their fronts begin. Cobbles: small rounded blue-grey mews setts (`ROADS.West`). Start/end paintings and chalkboards in.
- **3D openings and bays:** 326 windows, doors and shop entrances hand-marked in `tools/west_wins.py` (writes `tools/west-wins.json` and injects `WEST_OPENINGS` into the template; then `python3 tools/rebuild.py`). Bays: the lilac home's ground-floor bay (B), the Earl's Court first-floor bay (D), and the terracotta Brompton Road oriel (F, 0.3 m deep because its painted dome stays on the wall). Cheyne Walk (G 3rd) has 3D railings.
- **Canvas:** West is on the Journey board (published 13 Dec 2026; pictures uploaded and listed in `tools/build_canvas.py`).
- **Not yet checked by eye:** the owner walking West in a real browser (bays' roof edges, the oriel against its dome, Cheyne Walk's rebuilt wall, terrace grouping).
- **Test renders:** `tools/shot.mjs` does show painted fronts when the camera faces the buildings (e.g. `t=0.3&yaw=1.2`); looking straight down the street they do not appear.
- **Shared files:** three sessions worked in `journey-template.html` on 13 Dec (West, the extra E/F/G strips for the other zones, and lamps left out inside railings); all committed together in c80c76f.

### Loose ends
- 3 Gorges zone slip (see the North section above): fix in the data and check other AI places, when the owner agrees.
- `three` (and `@types/three`) are committed dependencies (15 Dec 2026, owner): the street's `vendor/three-bundle.js` is built from them (`npx vite build --config prototypes/central-street/vendor/vite.config.mjs`). ThreeUI was uninstalled: it was never used. `docs/moodboard/` stays uncommitted on purpose (web images; the repo is public).
- Everything from 13 Dec is committed and pushed (last: 2e34890). Several sessions edit `journey-template.html` at once, so stage only your own lines.

### Still to do for v1 (from before the redesign)
Deploy, launch-day Google settings, README and the other items below. Porting the 3D street into the site needs the owner's OK to add three.js as a dependency.

## Earlier plan (29 Nov; items 1–2 done)


### 1. Favourites ("Insider's pick") — done 29 Nov
- Labels: "Insider's pick" (owner's favourites, wins over AI), "AI-recommended", or none. **37 favourites** (33 hand-chosen, 4 AI-found), marked in the last column of both sheets. Results mix them with pattern A (★ ★ · · ★ · · ★). Jiaonest was added as a new Insider pick. See Labels and Listing rules in `docs/PRODUCT.md`.
- **3 Dec:** added Quo Vadis, Vesper and Kismet as Insider's picks (40 favourites). **Kismet is a year-long residency** upstairs at The Globe Tavern (opened July 2026): check in summer 2027 that it's still there.
- To change favourites: edit the sheets, then `npm run convert-picks` and `npm run pipeline:merge` (and `python3 scripts/fix-dropdowns.py` after any scripted edit).

### 2. Design: the owner's own look and feel
The layout and journey stay; the **look** changes: typography, colours, textures, spacing, illustration and motion. The owner wants a **hand-drawn feel**, including the opening animation.
- Proposed process: the owner sends 3–6 references (sites, images, menus, magazines) and says what they like in each → Claude builds 2–3 style directions as clickable pages (same home and detail page in each) → the owner picks or mixes → it's applied across every screen.
- Hand-drawn opening: **decided 2 Dec**: the owner made a three-act animation with Higgsfield (`animation/`). See "Entry animation" in `docs/PRODUCT.md`.
- The current entry ("lighting the candle", `src/screens/Entry.tsx` + `src/entry/scroll.ts`) and the quote card (`src/components/QuoteCard.tsx`) are the starting point and may be restyled.

### 3. After that (see the full list in the last chat)
- **Deploy.** Hosting not yet chosen: **Vercel** (recommended) or Netlify. The single-page app needs a rewrite rule so refreshing `/place/…` works. Suggested: deploy early to a private link so the owner can test on their phone during the design work.
- **Launch-day Google settings** (also in project memory): add the live domain to the `iknowaplace-browser` key; raise the budget from £5 to **£70** (raised from £20 by the owner, 18 Dec); daily limits ≈ **320 photos**; the site no longer looks up hours (19 Dec), so Place Details calls are only the free photo lists: set that limit from the code (one per card or panel opened, once per visit); write the date to drop back to £5 (launch + 3 months) into `docs/PRODUCT.md`.
- Owner tests on phone and desktop.
- Link preview (Open Graph image and title), accessibility and speed check (Lighthouse), gentle page transitions.
- **README** (screenshots, architecture, the pipeline, the cost cap, how Claude Code was used, key decisions, accuracy results) and tidy the docs.
- Optional, cut first if short of time: price-band suggestions from Google's price ranges; the owner rewriting the 28 AI-written "why it's on the list" lines (they now appear on the quote cards); a custom domain.

## Where things stand (v1 steps 1–6 done)
- **Site:** the full journey works: entry → occasion → where → results (faceted filters) → detail → outbound links, plus ♡ Saved (localStorage). React 19 + TypeScript + Vite + Tailwind v4 + react-router.
- **Places: 248 since 20 Dec (80 Insider's picks; see the top). Before that, 239** = 138 Insider picks (66 marked Insider's pick; `src/data/places.json`, from the sheet via `npm run convert-picks`) + 101 AI-recommended (`src/data/ai-places.json`, via `npm run pipeline:merge`, rounds 1–4). Newcomer Wines Dalston added as an Insider's pick on 16 Dec.
- **Round 4 done (15–16 Dec 2026):** 500 candidates, 377 judged by the AI (123 had no website text), 64 to review + 5 spot checks in `pipeline/review-2026-12-16.xlsx`. The owner kept 15 (one with fixed tags) and rejected 49; spot checks left blank (agree with the AI). Area fixes made before the merge: Naïfs → Peckham, Maremma → Brixton (the AI had used housing-estate names). il trillo (World's End, Chelsea) moved to West; Augustine Kitchen was mislabelled "World's End" but is at 63 Battersea Bridge Road, so it is now Battersea, South (owner, 16 Dec). Gemini 503 errors are retried by simply running `pipeline:qualify` again. For the next round: `discover --new-round`, then gather, qualify, review, and after the review merge, place-ids, sync_places + canvas, commit, push.
- **AI taste rule:** `taste-v5` (14 Dec, adopted). Check changes with `npm run pipeline:qualify -- --reviewed --run <name>`, `-- --favourites --run <name>`, then `npm run pipeline:taste -- --run <name>`.
- **Live Google data:** each place's Place ID is in `src/data/google-place-ids.json` (`npm run pipeline:place-ids`). Cards show 1 photo; the detail page shows 4 photos per place in total (the card's photo reused + 3 more on scroll; **to change to 3** when the journey is ported: 1 main above the note + 2 below, decided 18 Dec), today's hours with open now, the week, the rating, photographer credits and Google Maps attribution. The "why it's on the list" line is a **"blind date with a book" quote card** after the photos. With no photo, a **book cover** (the name on brown paper) appears instead.
- **Entry:** the owner's three-act Higgsfield film (`src/screens/Entry.tsx`, `src/components/entry/`, logic in `src/entry/animation.ts`): each scroll plays the next act (phones letterboxed until portrait clips exist), Find a place appears between the napkins on the last frame, reduced motion gets the shopfront still. Clips are converted with `npm run convert-animation`.
- **Pipeline** (`pipeline/`): OpenStreetMap discovery → polite website reading (robots.txt, rate limits) → Gemini (free tier, `gemini-3.5-flash-lite`) qualifies and tags, using the venues' own photos → review spreadsheet → merge. Answer-key accuracy report: `docs/accuracy-report.md`. Run report: `pipeline/reports/2026-11-28-candidates.md`. Owner reviewed 68 + 5 spot checks: kept 28.
- **Cost cap** (Google Cloud project `iknowaplace-places`, London region):
  - £5 budget with alerts at 20/60/100% and a Pub/Sub topic `billing-cap`
  - a Cloud Run function (`infra/billing-cap/`, deployed with `setup.sh`) that **switches billing off at the cap**, tested end to end on 29 Nov
  - daily limits: 100 photos, 200 place requests, 300 text searches; every unused Places feature at 0
  - each browser may use at most 40 photos a day; each photo is paid for once per visit (`skipHttpRedirect`)
- **Tests:** 140 (listing, converter, pipeline helpers, Google helpers, scroll helpers, billing cap). Lint, build and tests pass. Everything is committed and pushed to `main`.

## Key decisions made in the last session (all in PRODUCT.md)
- Choice A for the pipeline: **no automatic inclusion**; every AI pass is reviewed. "Special occasion" was tightened, and "just me" needs website evidence (a code check).
- **Google photos only**: the owner has no own photos. Generic drawings were rejected because they can't show a specific place; an AI picture made from Google photos is forbidden by Google's terms.
- Photos per place: **1 on the card, 4 in total per place**, plus the quote card.
- **Budget after launch:** £70 a month for 3 months, then £5 (an owner exception, raised from £20 on 18 Dec, noted in CLAUDE.md).
- Removed: Gremio de Brixton (closed), The Black Duke (no Google listing of its own; quality over quantity), Dalloway Terrace, The Ivy Chelsea Garden and The Churchill Arms (not candlelit).

## Gotchas
- **Parallel sessions:** other Claude sessions edit `journey-template.html`/`index.html` at the same time. Commit only your own change: if the tree holds someone else's uncommitted edits, apply yours in a clean `git worktree add <dir> HEAD`, rebuild there, then `git hash-object -w` + `git update-index --cacheinfo` and commit; build the canvas from that worktree too. Before publishing the canvas, `get_artifact`: if its version moved, another session published (check its work is committed, or diff the live file).
- **Excel:** check for a `~$…xlsx` lock file before editing a spreadsheet; if it exists, the file is open, so stop. Back up first, to `data/backups/2026-MM-DD-….xlsx` (git-ignored by name pattern). If Excel's save seems not to land, the edits may live only in auto-recovery: ask the owner to "Save As" before closing.
- **gcloud** needs `CLOUDSDK_PYTHON=/opt/homebrew/bin/python3.14` (macOS's Python 3.9 is too old) and `PATH=/opt/homebrew/bin:$PATH`. Big quota cuts need `--allow-high-percentage-quota-decrease`.
- **Gemini free tier:** 500 requests a day for flash-lite; the qualify script stops cleanly at the daily limit.
- **Keys** live only in `.env` (`GEMINI_API_KEY`, `GOOGLE_PLACES_KEY`, `VITE_GOOGLE_BROWSER_KEY`). Never print or commit them. The browser key only works from `http://localhost:5173` (and `127.0.0.1:5173`) until the live domain is added.
- **Screenshots:** headless Chrome; for screenshots at scroll positions, a small DevTools-protocol script was used from the scratchpad (not in the repo). Phone width needs about 420px (Chrome's window minimum).
- **Fixing a wrong Google match:** add a better search to `pipeline/place-id-searches.json` (`""` means "no Google ID") and re-run `npm run pipeline:place-ids`.
- **Dropdowns vanish after a scripted edit:** once Excel saves a sheet, it stores dropdowns in a format openpyxl can't read, so any openpyxl edit drops them all. After every scripted sheet edit, run `python3 scripts/fix-dropdowns.py` (Excel closed); it rebuilds every dropdown from the Lists tab.
- The spreadsheet's Coverage formulas come from `scripts/make-insider-template.py`; don't delete columns in place. Restore dropdowns from `data/backups/clean-dropdowns-reference.xlsx` if Excel drops them.
