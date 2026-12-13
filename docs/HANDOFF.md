# iknowaplace — handoff

Last updated: 13 Dec 2026. Read this first when picking the project up again, then `CLAUDE.md` and `docs/PRODUCT.md` (the source of truth for every decision).

**Deadline: v1 finished by Wednesday 30 December 2026** (moved from 13 December on 12 December 2026). Work in small steps; pick sensible defaults and say so; only stop for cost, look-and-feel or public-facing choices.

## Current focus (13 Dec 2026): the 3D street redesign. Next up: the South street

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
- **Budget:** 138 of 200 Higgsfield credits used (after North, 13 Dec). Nano Banana Pro costs 2 credits per 2K image. Check the cost before every run, show references and get approval before any run that uses them, and log each run in PRODUCTION.md.

### Done on 13 Dec 2026 (prototype, on the canvas; details in PRODUCT.md → Design direction)
- **East doors and windows:** deeper recesses with brick reveals, arch soffits, a closed kick plane under doors (no blue gaps), and doors inside red-brick arches set back behind the glass (`in=X0:X1:Y0` flag in `tools/east_wins.py`).
- **Hover panel:** "Lights on at" / name / "Type in Neighbourhood · £" / "Click the lit window to step up"; only the orange hint line when no window is pointed at.
- **Place page:** Insider's picks get an oxblood ribbon and a gold name; AI places get an italic "Found and described with AI" under the buttons; clicking outside the panel returns to the street.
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

### Next: the South street (start here)
Build it exactly as North was built. Steps, each with the owner's go-ahead where marked:
1. **Prompts:** write `docs/site-visuals/prompts/front-south-painterly-a.txt` to `-d.txt` by copying North's and changing the buildings (A–C 16:9 with 4 buildings, D 21:9 with 5; 17 in all). Keep the recipe lines (straight joins, stepped roofs, flat framed windows in plain wall, most upper windows lit, doors at pavement level, no railings, steps, wells, trees, lettering).
2. **South's identity** (from `zones/south.webp` and `prompts/zone-south-round-4.txt`; neighbourhoods Brixton, Peckham, Clapham, Bermondsey, Borough, Battersea): Victorian shop parades with ornate red brick and pale stone upper floors, decorative gables, painted shopfronts (green, ochre, plum, teal, navy, oxblood), Borough-style brick railway arches, a Brixton/Borough market-arcade front in iron and glass, a converted Peckham factory, a Victorian pub. Avoid repeating Central's or North's buildings (the owner asked for that on North: check side by side before showing).
3. **Decision for the owner:** the South painting's look depends on first-floor **bay windows** and gables. Bays can't be recessed in 3D (they stay flat paint, as on Central), so ask whether to allow a few bays for character or keep fronts flat like North.
4. **Cost and approval:** `higgsfield generate cost nano_banana_pro --prompt "…" --resolution 2k --aspect_ratio 16:9` (2 credits each, 8 for four strips → 146 of 200). Show the owner the reference (`zones/south.webp` only) and the building list, and get approval before generating. CLI: `~/.npm-global/bin/higgsfield generate create nano_banana_pro --prompt "$(cat …)" --image-references docs/site-visuals/zones/south.webp --resolution 2k --aspect_ratio 16:9 --wait`. Save as `docs/site-visuals/fronts/painterly/south-*.jpg` and log the run (Run 29) with job ids in `PRODUCTION.md`.
5. **Owner checks the strips** (also against Central, East and North for repeats).
6. **Clean:** copy `tools/clean_north.py` to `clean_south.py`; measure each strip's foot line (`FOOT`) and repair anything painted (`clean_east.py` has railing, well and lettering fixes).
7. **Wire:** `FRONTS.South` in `journey-template.html` (cuts, `[]` for closed shops/homes, skip flags), start painting `docs/site-visuals/starts/round-3/south.jpg` → `assets/paintings/south-start.jpg`, end `zones/south.webp` → `south-end.webp`. Chalkboards (PRODUCT.md): start "Wrong way, love. The candles are behind you.", end "Every good night ends somewhere. Not yet, though. Turn back." The apricot sky is already in `ZONE_SKIES`.
8. **Openings:** copy `tools/north_wins.py` to `south_wins.py`, mark boxes on gridded close-ups, check the overlays (`CHECK_DIR`), inject `SOUTH_OPENINGS`.
9. **Check:** `python3 tools/rebuild.py`, render with `tools/shot.mjs`, look for signs covered by anything; then upload the pictures to the canvas, add their ids to `tools/build_canvas.py`, rebuild and publish the Journey board; update README, PRODUCTION.md and this file; commit.

Then West the same way (West's identity: Notting Hill stucco and pastel terraces, Chelsea, Kensington mews, Hammersmith; violet sky).

### Loose ends
- 3 Gorges zone slip (see the North section above): fix in the data and check other AI places, when the owner agrees.
- Uncommitted on purpose: `package.json`/`package-lock.json` (three.js and ThreeUI from a 9 Dec experiment; ThreeUI is temporary) and `docs/moodboard/`. Leave them alone unless the owner says otherwise.
- Nothing from 13 Dec is pushed to GitHub yet.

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
- **Launch-day Google settings** (also in project memory): add the live domain to the `iknowaplace-browser` key; raise the budget from (amount) to **(amount)**; daily limits ≈ **140 photos** and **300 place requests**; write the date to drop back to (amount) (launch + 3 months) into `docs/PRODUCT.md`.
- Owner tests on phone and desktop.
- Link preview (Open Graph image and title), accessibility and speed check (Lighthouse), gentle page transitions.
- **README** (screenshots, architecture, the pipeline, the cost cap, how Claude Code was used, key decisions, accuracy results) and tidy the docs.
- Optional, cut first if short of time: price-band suggestions from Google's price ranges; the owner rewriting the 28 AI-written "why it's on the list" lines (they now appear on the quote cards); a custom domain.

## Where things stand (v1 steps 1–6 done)
- **Site:** the full journey works: entry → occasion → where → results (faceted filters) → detail → outbound links, plus ♡ Saved (localStorage). React 19 + TypeScript + Vite + Tailwind v4 + react-router.
- **Places: 131** = 103 Insider picks (`src/data/places.json`, from the sheet via `npm run convert-picks`) + 28 AI-recommended (`src/data/ai-places.json`, via `npm run pipeline:merge`).
- **Live Google data:** each place's Place ID is in `src/data/google-place-ids.json` (`npm run pipeline:place-ids`). Cards show 1 photo; the detail page shows 4 photos per place in total (the card's photo reused + 3 more on scroll), today's hours with open now, the week, the rating, photographer credits and Google Maps attribution. The "why it's on the list" line is a **"blind date with a book" quote card** after the photos. With no photo, a **book cover** (the name on brown paper) appears instead.
- **Entry:** the owner's three-act Higgsfield film (`src/screens/Entry.tsx`, `src/components/entry/`, logic in `src/entry/animation.ts`): each scroll plays the next act (phones letterboxed until portrait clips exist), Find a place appears between the napkins on the last frame, reduced motion gets the shopfront still. Clips are converted with `npm run convert-animation`.
- **Pipeline** (`pipeline/`): OpenStreetMap discovery → polite website reading (robots.txt, rate limits) → Gemini (free tier, `gemini-3.5-flash-lite`) qualifies and tags, using the venues' own photos → review spreadsheet → merge. Answer-key accuracy report: `docs/accuracy-report.md`. Run report: `pipeline/reports/2026-11-28-candidates.md`. Owner reviewed 68 + 5 spot checks: kept 28.
- **Cost cap** (Google Cloud project `iknowaplace-places`, London region):
  - (amount) budget with alerts at 20/60/100% and a Pub/Sub topic `billing-cap`
  - a Cloud Run function (`infra/billing-cap/`, deployed with `setup.sh`) that **switches billing off at the cap**, tested end to end on 29 Nov
  - daily limits: a set number of photos, 200 place requests, 300 text searches; every unused Places feature at 0
  - each browser may use at most 40 photos a day; each photo is paid for once per visit (`skipHttpRedirect`)
- **Tests:** 140 (listing, converter, pipeline helpers, Google helpers, scroll helpers, billing cap). Lint, build and tests pass. Everything is committed and pushed to `main`.

## Key decisions made in the last session (all in PRODUCT.md)
- Choice A for the pipeline: **no automatic inclusion**; every AI pass is reviewed. "Special occasion" was tightened, and "just me" needs website evidence (a code check).
- **Google photos only**: the owner has no own photos. Generic drawings were rejected because they can't show a specific place; an AI picture made from Google photos is forbidden by Google's terms.
- Photos per place: **1 on the card, 4 in total per place**, plus the quote card.
- **Budget after launch:** (amount) a month for 3 months, then (amount) (an owner exception, noted in CLAUDE.md).
- Removed: Gremio de Brixton (closed), The Black Duke (no Google listing of its own; quality over quantity), Dalloway Terrace, The Ivy Chelsea Garden and The Churchill Arms (not candlelit).

## Gotchas
- **Excel:** check for a `~$…xlsx` lock file before editing a spreadsheet; if it exists, the file is open, so stop. Back up first, to `data/backups/2026-MM-DD-….xlsx` (git-ignored by name pattern). If Excel's save seems not to land, the edits may live only in auto-recovery: ask the owner to "Save As" before closing.
- **gcloud** needs `CLOUDSDK_PYTHON=/opt/homebrew/bin/python3.14` (macOS's Python 3.9 is too old) and `PATH=/opt/homebrew/bin:$PATH`. Big quota cuts need `--allow-high-percentage-quota-decrease`.
- **Gemini free tier:** 500 requests a day for flash-lite; the qualify script stops cleanly at the daily limit.
- **Keys** live only in `.env` (`GEMINI_API_KEY`, `GOOGLE_PLACES_KEY`, `VITE_GOOGLE_BROWSER_KEY`). Never print or commit them. The browser key only works from `http://localhost:5173` (and `127.0.0.1:5173`) until the live domain is added.
- **Screenshots:** headless Chrome; for screenshots at scroll positions, a small DevTools-protocol script was used from the scratchpad (not in the repo). Phone width needs about 420px (Chrome's window minimum).
- **Fixing a wrong Google match:** add a better search to `pipeline/place-id-searches.json` (`""` means "no Google ID") and re-run `npm run pipeline:place-ids`.
- **Dropdowns vanish after a scripted edit:** once Excel saves a sheet, it stores dropdowns in a format openpyxl can't read, so any openpyxl edit drops them all. After every scripted sheet edit, run `python3 scripts/fix-dropdowns.py` (Excel closed); it rebuilds every dropdown from the Lists tab.
- The spreadsheet's Coverage formulas come from `scripts/make-insider-template.py`; don't delete columns in place. Restore dropdowns from `data/backups/clean-dropdowns-reference.xlsx` if Excel drops them.
