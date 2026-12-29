# <img src="public/favicon.svg" alt="" width="22"> iknowaplace

**A London guide to candlelit, romantic and intimate restaurants, wine bars, cocktail bars and pubs.**

You pick the occasion and a part of London. Then you walk down a painted, candlelit street where every lit window is a place worth booking.

> **Live site: [iknowaplacelondon.com](https://iknowaplacelondon.com)** (best on a laptop; phones get the List view).

![A candlelit 3D street in Soho at night: lit windows, hanging signs for Tamila Soho and Andrew Edmunds, and the moon over the rooftops](docs/screenshots/3-street.jpg)

This is a portfolio project. It shows one person designing a product end to end and building it with AI and [Claude Code](https://claude.com/claude-code): the product decisions, the 3D site, the offline AI pipeline that finds and checks places, and the tests.

---

## The product

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/1-film.jpg" alt="The opening film: a clay miniature of London at night beside a candle"></td>
    <td width="50%"><img src="docs/screenshots/2-occasion.jpg" alt="The first question, A candlelit table for…, over a night map of London"></td>
  </tr>
  <tr>
    <td align="center">The opening film</td>
    <td align="center">"A candlelit table for…" over the night map</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/4-place-panel.jpg" alt="A place panel for Andrew Edmunds: Insider's pick ribbon, a live Google photo and the reason it's on the list"></td>
    <td align="center"><img src="docs/screenshots/5-phone-list.jpg" alt="The List view on a phone: a place card with a photo, and Map, Filter and Saved at the bottom" width="55%"></td>
  </tr>
  <tr>
    <td align="center">A place panel, with live Google photos</td>
    <td align="center">The List view on a phone</td>
  </tr>
</table>

The entry rule is short: **lit by real candles or oil candles, and romantic or intimate.** Cafés, brunch spots and activities are out of scope.

1. **A short film** opens the site. One of two AI-made films plays at random: a letter by the fire, or a stop-motion London in miniature. Scroll moves it on, and "Find a place" dissolves it into the first question.
2. **"A candlelit table for…"** Date night, special occasion, friends' night out, family, or just me. It is asked over a night map of London.
3. **"Where to?"** Choose Central, North, East, South or West London, or Anywhere. The map zooms into the area you pick.
4. **The street.** The camera drops into a candlelit 3D street for that area. Every lit window is a place: point at it to see its name, or click it to open its panel. The panel shows why it's on the list, live photos from Google, and one "Book a table ↗" button. The button opens the place's own booking page, or Google Maps if it has none.
5. **List view.** The same places as cards, for anyone who would rather scroll, and the whole experience on phones. Filter by neighbourhood, price, type and cuisine.
6. **♡ Saved.** Your places stay on your device, with no account.

It works with a keyboard, on phones, and with reduced motion (a still instead of the film, and the List view instead of the walk). Phones skip the 3D street, whose pictures need more memory than a phone browser allows: a short note suggests a laptop for the walk, then the film plays and the questions lead to the List view. Other devices that can't show 3D fall back to the list too.

### Where the places come from

- **Insider's picks:** chosen by hand, from places the owner knows and loves.
- **AI-recommended:** found and checked by the offline pipeline below, then kept or rejected by the owner, one by one. Each one says "Suggested by AI" on its card and panel.

The site never shows facts it can't verify: no prices beyond a price band, no menus or dishes, no availability. No opening hours either: these places are booked ahead, and the booking page has them.

---

## How it's built

```
React 19 + TypeScript + Vite        the site (static, no backend)
Tailwind CSS v4                      styling
three.js                             the 3D street
Google Places API (New)              live photos, fetched in the browser
OpenStreetMap + Gemini               the offline pipeline that finds and checks places
Vitest + oxlint                      tests and lint
```

### The site (`src/`)

- **Static.** Place data is two generated JSON files in `src/data/`. Saved places and the List/Street preference live in `localStorage`.
- **`src/journey/`** is the whole journey on one stage that stays on screen:
  - the night map (`nightMap.ts`);
  - the street (`street/`);
  - the screens that ask the questions (`src/screens/`).
  
  The film dissolves into the map, the map glides between the questions and dives into an area, and the street takes over at the bottom. Each step has its own address, so Back, Forward, refresh and shared links all work.
- **The 3D street** was designed and tuned as a prototype first (`prototypes/central-street/`). A port script copies its engine into the site unchanged. That way the site behaves exactly like the prototype that was signed off. The React layer only draws the on-screen controls from the engine's state.
  - `node scripts/port-street.mjs` regenerates `src/journey/street/engine.js` (generated, do not edit) and its list of pictures.
  - `node scripts/street-pictures.mjs` turns the prototype's building fronts, signs and paintings into WebP for the web (401 MB → 42 MB).
  - The engine loads only after the film, so the film never waits for three.js.
- **Google content** is fetched live in the browser with a key restricted to the site's address. Only Place IDs are stored. Each card loads one photo, lazily. If Google is unavailable or over its daily limit, photos are simply left out. Each visitor has a daily share of photos; the first time it runs out, a short note says why, without the number.
- **Costs have hard caps.** Daily limits on Google requests keep the worst month under the budget. As a last stop, `infra/billing-cap/` is a small Cloud Run function that unlinks Google billing just before the monthly budget is reached, a little early because Google reports costs a few hours late.

### The pipeline (`pipeline/`)

An offline script, run by hand (a monthly scheduled run is planned). It is not part of the website.

1. **Discover** candidate restaurants, bars and pubs from OpenStreetMap, aimed at the areas and occasions the site is thin on.
2. **Match** each one to its Google Place ID (ID-only search, free).
3. **Gather evidence** from each venue's own website: a few pages and up to five photos. It respects robots.txt, waits between requests, and never reads aggregators such as Google Maps, Time Out or TripAdvisor.
4. **Qualify and tag.** Gemini (`gemini-3.5-flash-lite`, free tier) decides whether the place meets the entry rule. It gives a confidence score and the evidence it used, scores the room's character against the owner's taste, and tags the place into the site's fixed vocabulary.
5. **Review.** Every pass and every confident "unsure" goes into a spreadsheet with dropdowns for the owner. A merge script turns the owner's decisions into `src/data/ai-places.json`, using the same checks as the hand-made list.
6. **Report.** Each run writes a report to `pipeline/reports/`.

**How accurate is the AI?** It was tested against the owner's own answer key: 167 places they had already judged by hand (rerun on 29 Dec 2026, after the entry rule became real flame only). See [`docs/accuracy-report.md`](docs/accuracy-report.md). It wrongly passed 2 of the 19 places that don't belong and placed 89% of place types correctly. It is cautious: it passed 27% of the owner's places by itself and sent 70% to review as "unsure", as many venue websites don't show or mention a candle. That is why nothing goes on the site without the owner's review. Later "taste" rounds tuned the character score with the owner's own scores (`pipeline/reports/taste-*.md`).

Only public venue-website text and photos are sent to Gemini. Gemini's free tier may use what it's sent to improve Google's products.

### Security

The site has no server, database or accounts, so there is little to attack. What there is:

- **Security headers** (`vercel.json`). A Content-Security-Policy lets scripts, styles, fonts and videos come only from the site itself, and outside connections go only to the Google Places API and Google's photo server. An injected script or tracker would be refused by the browser. The site can't be framed by another site (clickjacking). The referrer policy still sends the site's own address, because the Google browser key checks it.
- **The Google browser key is public by design.** It is restricted to the site's addresses and to the Places API only. Daily limits, a daily photo allowance per visitor and the billing cap (above) bound the cost.
- **No secrets in the repo.** Keys live in a git-ignored `.env`; GitHub secret scanning and push protection are on.
- **No personal data in spreadsheets.** A pre-commit hook (`.githooks/pre-commit`) strips the "last modified by" name Excel writes into `.xlsx` files.

### Key decisions

- **A narrow entry rule.** Real candles or oil candles *and* romantic or intimate. A guide that says no to most places is more useful than one that lists everything, so cafés, brunch spots and loud bars stay out.
- **A static site, no backend.** The places are JSON files and saved places live on the visitor's device. There is no server to run or secure, no accounts, and hosting is free.
- **Live Google photos, only Place IDs stored.** Google's terms don't allow keeping its content, so photos are fetched in the browser with a key locked to the site. Daily limits, a per-visitor allowance and an automatic billing switch-off keep the cost capped; when photos are unavailable, a candle-glow image stands in.
- **The AI suggests, the owner decides.** Tested against the owner's answer key, the AI still let through places that don't belong, so nothing it finds goes live without the owner's review, and those places are labelled "Suggested by AI".
- **Nothing the site can't verify.** No exact prices, menus, opening hours or ratings: they change, and the booking page has them. Each place has one outbound "Book a table ↗" button.
- **Prototype, then port, not a rewrite.** The 3D street was tuned by eye in a prototype; a script copies it into the site, so what was signed off is exactly what ships.
- **Phones get the List view.** The street's paintings need more memory than a phone browser allows (it crashed on an iPhone), so phones get the same places as a list, with a note inviting a laptop for the walk.

[`docs/PRODUCT.md`](docs/PRODUCT.md) has every decision in full, dated: the journey, the fixed vocabulary, the data fields, the listing rules, the pipeline and the plan. [`docs/HANDOFF.md`](docs/HANDOFF.md) has the current state of the work.

---

## How Claude Code was used

The owner designed the product and made every decision. [Claude Code](https://claude.com/claude-code) wrote the code, ran the pipeline and did the checking: about four weeks and 400 commits, from 26 November 2026. How the work ran matters as much as the result.

- **Rules first.** [`CLAUDE.md`](CLAUDE.md) holds the ground rules Claude Code reads at the start of every session: the scope, what is never allowed (accounts, scraping aggregators, unverified facts), the cost caps, and "explain the plan, then build one small feature at a time".
- **One source of truth.** [`docs/PRODUCT.md`](docs/PRODUCT.md) records every product decision with its date and who made it. [`docs/HANDOFF.md`](docs/HANDOFF.md) carries the current state from one session to the next, so long work survives the end of a conversation.
- **Decisions locked one at a time.** Copy, layout and behaviour were offered as a few options with a recommendation, shown as screenshots or mockups, and built only once the owner chose. Changes of mind are recorded too: the filter, for example, went from step-by-step questions to all open at once.
- **Prototype, then port.** The 3D street was designed and tuned in a standalone prototype. Instead of a rewrite by hand, [`scripts/port-street.mjs`](scripts/port-street.mjs) copies its engine into the site with a few named substitutions, and stops if the prototype changes underneath them.
- **AI that is measured, not trusted.** The pipeline's verdicts were tested against the owner's hand-made answer key before use ([`docs/accuracy-report.md`](docs/accuracy-report.md)), and every place it finds goes through the owner's review sheet. Of the places on the site, 163 are the owner's own picks and 101 came through the pipeline and were kept by the owner; those say "Suggested by AI".
- **Checked, not assumed.** Every change ends with lint, a type check, a build and the tests (285 of them: listing and filter logic, the sheet converter, pipeline helpers, the cost cap). Visual changes were checked in headless Chrome at laptop and phone sizes, and speed fixes were measured: moving the street's picture preparation into a background worker cut the pixel work on the page from 4.5 s to 0.03 s.
- **Costs and safety built in.** Paid services have hard caps, set up from the command line. Keys never enter the repo, and a pre-commit hook strips personal data from spreadsheets.
- **Small commits.** One change per commit, with the reason in the message, so the history tells the story.

---

## Run it locally

You need Node 22.18 or later (the scripts run TypeScript directly).

```bash
npm install
cp .env.example .env    # add keys (all optional for the site, see below)
git config core.hooksPath .githooks   # strips Excel's author name from spreadsheets on commit
npm run dev             # http://localhost:5173
```

Without `VITE_GOOGLE_BROWSER_KEY` the site still works, just without photos.

| Command | What it does |
|---|---|
| `npm run dev` | Start the site locally |
| `npm run build` | Type-check and build to `dist/` |
| `npm test` | Run the tests (listing and street logic, sheet converter, pipeline helpers) |
| `npm run lint` | Lint with oxlint |
| `npm run convert-picks` | Turn the owner's Insider picks sheet into `src/data/places.json` |
| `npm run pipeline:discover` … `pipeline:merge` | The pipeline steps (see `docs/PRODUCT.md`) |
| `npm run pipeline:accuracy` | Re-run the answer-key test and write the accuracy report |
| `npm run convert-animation` | Convert the entry films for the web (macOS) |

Keys live in a git-ignored `.env`, and none are committed. The browser key is public by nature, so it is locked to the site's address and to Places API (New).

---

## Credits

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- Photos: Google Maps, with each photographer credited under their photo.
- Entry films and the street's painted buildings and backdrops: made by the owner with [Higgsfield](https://higgsfield.ai) (AI image and video).
- Fonts: Bodoni Moda, Hanken Grotesk and La Belle Aurore (SIL Open Font License).
- Built with [Claude Code](https://claude.com/claude-code).
