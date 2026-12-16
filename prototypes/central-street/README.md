# Central street prototype

A walkable, steerable 3D test of the **Central** zone street for the iknowaplace redesign (occasion → zone → dive → candlelit street). It is a standalone test page, not part of the site build: nothing in `src/` imports it, and it is not deployed. It will be ported into the site (React + three.js) once that step is approved.

## Try it

**Easiest:** double-click `open-street.command` in this folder (on a Mac). It starts a small local web server and opens the street in your browser. Close the Terminal window to stop it.

Don't double-click `index.html`: opened as a file, the browser blocks the page from reading its own paintings, so the street shows only dark window shapes on blue fog.

Or, from this folder in Terminal:

```sh
python3 -m http.server 8766
```

Then open <http://127.0.0.1:8766/index.html?stage=street&f2=1> and click the street once.

| Key | Does |
| --- | --- |
| ↑ / W | walk forward |
| ↓ / S | walk back |
| ← → / A D | turn |

The first load is heavy (four large paintings). The green line at the bottom is debug output.

### Useful URL options

| Option | Example | Effect |
| --- | --- | --- |
| `t` | `t=0.1` | where you stand along the street (0 to 1) |
| `yaw` | `yaw=0.55` | which way you face, in radians |
| `f2` | `f2=1` | use the painterly building fronts (always on for this prototype) |
| `nowin` | `nowin=1` | turn off the recessed windows, to compare |
| `gold` | `gold=a` | show every sign as an Insider's pick, to test the gold sign |
| `bt` | `bt=0.55` | bloom threshold (how bright something must be to glow) |
| `nb` | `nb=East` | which zone's street to open (`Central` is the default; any zone, or `London` for Anywhere in London) |
| `sign` | `sign=square` | sign style (`square` is the approved one; the others are rejected options kept for comparison) |

## What's in it

- **Building fronts:** seven Higgsfield paintings (`assets/fronts/central-*.png`, 29 houses, 28 used; one house is skipped by a flag). Each house is cut out at its true width and set along both sides of a 3D street, with small setbacks between houses.
- **Solid buildings:** every painted house has side walls about 7 m deep, painted with a plain band of its own brickwork (picked automatically from the painting), so houses read as blocks where a neighbour is lower or set back.
- **3D detail on the paintings:** recessed doors with stone steps (`DOOR_FIX` moves eight door tops below the lit glass over the door), 76 recessed windows (12 cm deep, positions in `tools/wins.json`), iron railings standing out from the wall round a dark basement well.
- **Street:** York stone pavement, pale cobbled road, dim iron lamp posts (each halfway between two signs on its side, so none stands in front of a sign), warm light pools, fog, depth of field, bloom, grain and a colour grade.
- **Sky:** a small crescent moon low over the far end and dim, gently twinkling stars (still with reduced motion). They follow the camera, so they read as infinitely far away.
- **Street-end chalkboards:** an A-frame chalkboard in the road at each end ("Wrong way, love…" / "End of the line. Mind the gap, then turn around."). Lines for the other zones are in `docs/PRODUCT.md`.
- **Signs:** a landscape dark board on an iron bracket, the name in upright white lettering on up to three lines, lit by a small brass sign-light. Insider's picks get a gilded board, a warmer glow and an oxblood silk ribbon ("Insider's pick", written vertically) hanging from the arm. Stepping up to a place frames its whole sign.
- **Start and end paintings:** `assets/paintings/` close each end of the street.
- **East street** (`nb=East`): seven painterly strips (`assets/fronts/east-*.png`, 30 buildings: weavers' houses, railway arches, warehouses, a former chapel, pubs), cleaned and aligned by `tools/clean_east.py`. The home in strip B has 3D railings; the closed arch, the closed warehouse and the closed shop under the flats never carry a sign. Its 137 windows, doors, shop entrances, railway arches and loading bays are recessed in 3D (positions in `tools/east-wins.json`, measured by `tools/east_wins.py`). Its chalkboards read "Psst. You're facing the wrong way." and "You've walked it all. Missed one? Turn around, they're still lit."
- **North street** (`nb=North`): eight painterly strips (`assets/fronts/north-*.png`, 33 buildings, 32 used: Georgian and early-Victorian terraces with painted timber shopfronts, two King's Cross goods-yard fronts, a coal-yard front on cast-iron columns, a tile-hung Hampstead gable, a fanlit Georgian door), lined up by `tools/clean_north.py`. Strip B's Dutch-gabled house is skipped (it nearly repeats Central's); strip D stops at its corner building's front. The two closed shops in D never carry a sign. Its 164 openings are recessed in 3D (`tools/north-wins.json`, measured by `tools/north_wins.py`). The sky has a full moon; the chalkboards read "Wrong way, darling. The candles are up the hill." and "That's the top of the hill. It's all downhill from here, in the best way."
- **South street** (`nb=South`): seven painterly strips (`assets/fronts/south-*.png`, 30 buildings, 28 used: red-brick Victorian parades, a Borough carriage arch, a hop warehouse, Brixton railway arches, a terraced home), lined up by `tools/clean_south.py`. Its 125 openings are recessed in 3D (`tools/south-wins.json`, measured by `tools/south_wins.py`), and its three bay windows are real 3D boxes (`bayBox()`), only on homes or closed shops, so no sign hangs beside a bay. `clean_south.py` also paints the stepped shadow beside the bay roofs back to brick.
- **Buildings per zone** (counted from `FRONTS` in the running page on 16 Dec 2026, after Runs 57–63 added five or six strips per zone; the shared arched red-brick front counts as one strip):

  | Zone | Strips | Painted | Never used | Once per street (landmarks) |
  |---|---|---|---|---|
  | Central | 15 | 55 | 4 | 5 |
  | East | 14 | 52 | 1 | 10 |
  | North | 13 | 50 | 1 | 9 |
  | South | 13 | 48 | 2 (3 more used every other round) | 7 |
  | West | 17 | 60 | 7 (53 in the stretch order) | 1 |
  | Anywhere | Central's set | | | |

  Owner rules (15 Dec 2026): a building keeps its real purpose (a chapel, bank, library, fire station or home stands closed or is skipped, never holds a place); a one-of-a-kind landmark stands once per street (skip `-1`); no front is laid out more than 6 times in a street (`tools/check_repeats.mjs`). Zone streets show every matching place (no longer capped at 40).
- **Anywhere in London street** (`nb=London`): no new fronts. One design for the whole walk, Central's buildings and cobbles, reused from Central's prepared set (`loadLondon()`). Its own sky; the start painting is the Royal Albert Hall and the end is Big Ben with the London Eye (`assets/paintings/anywhere-*.jpg`), both hung 1.5× larger so the landmarks read big.
- **Start and end paintings:** each zone's are close-ups (`assets/paintings/<zone>-<start|end>-close*`), hung 1.5× larger (`BIG_BACKDROP`). Where a painted sky clashed with the zone's 3D sky, the painting was repainted with a flat green (#00FF00) sky and `tools/key_sky.py` turns it transparent, with despill along the edge (`*-close-key.webp`), so the 3D sky shows through. Run: `python tools/key_sky.py <keyed image> <out name> ... --sheet sheet.jpg` (needs numpy and Pillow).
- **Roads:** each zone has its own cobbled road, drawn on a canvas by `roadTex()` from the `ROADS` list (stone colours, sett size, how worn and uneven they are, plus South's middle gutter), with a bump map so the stones catch the lamplight.

Decisions and their reasons are in `docs/PRODUCT.md` (Design direction) and `docs/site-visuals/PRODUCTION.md` (every Higgsfield run and credit).

## Recipe for a new zone street (learned on Central and East)

How the code turns a painting into a street, and what that asks of the painting:

- **Scale.** Every strip is 1536 px tall and is shown 11.9 m tall: 1 px ≈ 7.75 mm, the same across and up. Each building keeps its **true painted width**, so a 650 px house is about 5 m wide. East's houses run from 2.5 to 7.1 m (mostly 4–6 m). Ask for 4 buildings in a 16:9 strip (2752 px) and 5 in a 21:9 strip (3168 px). Fillers between places may be stretched or squeezed by up to about 25%.
- **Foot line.** The clean-up script moves each strip so the foot of the buildings sits at **y = 1470** (measure it, `FOOT` in `clean_east.py`). The pavement below is cut off. A 21:9 strip gets sky added on top to reach 1536 px.
- **Sky.** The page removes the sky by flood-filling from the top, using the colour at pixel (20, 20) with a tolerance of 54. So the sky must be one **plain, flat colour** with no moon, stars or clouds, and the roofs must contrast with it. Code paints the zone sky (`ZONE_SKIES`).
- **Cuts.** Building edges are listed as x positions (`CUTS`), so the painting needs **straight vertical joins** between plots. Varied roof heights are good: the side walls (7 m deep, painted from a 40 px band of the house's own plainest wall) show where a neighbour is lower or set back.
- **Places and fillers.** Places sit on shopfront houses, on alternate sides, 8 m apart along the street; the first one is 16 m from the start (`P0`), so about two buildings come before it. Houses that aren't places are set back by 0–1.1 m. A home (`[[u0, u1]]` railings) or a closed shop (`[]`) **never carries a place**, so most buildings in a strip should have a lit shopfront.
- **Lights.** Warm glowing panes (red > 205, green > 140) are found automatically. Ground-floor ones are always lit; upper ones are switched off at random (seeded). So paint most upper windows lit.
- **Windows and doors in 3D.** Each opening is hand-marked as a box, then snapped to its painted frame and sill (`*_wins.py`) and rebuilt set back. Sashes go back 0.20 m, shop windows and doors 0.32 m, arches and loading bays 0.34 m. The reveals copy the wall about 25 cm outside the opening. What works best is **flat rectangular or arched openings with a clear frame and plain wall around them**. Bay and bow windows, balconies and dormers stay flat paint.
- **Doors** less than 0.3 m above the pavement are taken down to it and given a floor copied from the painting. Painted steps, railings and basement wells needed post-repair (`clean_strips.py`, `unwell.py`, `clean_east.py`). Prompts now rule them out, and 3D railings are added in code where a home needs them.
- **Diners** only as soft, featureless shadow shapes (asked for in the prompt, so no fix-up pass). No lettering anywhere (a stray word gets inpainted).
- **Ends.** `end` is the zone's locked painting (`docs/site-visuals/zones/<zone>.webp`). `start` is the zone's start-of-street painting, which shares nothing with the end.

## Files

| Path | What |
| --- | --- |
| `index.html` | the test page you open |
| `journey-template.html` | the app code the page is built from: edit this, then run `python3 tools/rebuild.py` |
| `vendor/three-bundle.js` | three.js r187 and the post-processing passes it uses, bundled as one script (three.js is MIT-licensed). `entry.js` and `vite.config.mjs` rebuild it |
| `assets/` | paintings and sign art (all generated with Higgsfield for this project) |
| `tools/` | the image clean-up and measuring scripts, kept as a record of how the assets were made |

### Tools

- `clean_strips.py`: first clean-up of the raw fronts (painted railings faded out, one shop's lettering removed, one strip shifted).
- `unwell.py`: later repair. It put the original painting back under three houses' windows, where the first clean-up had smeared them, with only the painted railing bars removed.
- `detect.py` and `snap.py`: find and measure the windows. `detect.py` was an automatic attempt that caught about a third. `snap.py` takes hand-marked boxes and snaps each edge to the painted frame. Its output is `wins.json`.
- `clean_east.py`: cleans the East strips (railings in B, lettering in D) and shifts each strip so its pavement line matches Central's. Needs numpy, opencv-python-headless and pillow.
- `east_wins.py`: measures East's openings from hand-marked boxes, snapping each to its painted frame; writes `east-wins.json`. An `in=X0:X1:Y0` flag marks the entrance door inside a big opening (the railway arches), set a further 0.4 m back.
- `clean_north.py`: lines up the five North strips (foot of the buildings at y = 1470, extra sky on the 21:9 strip D). The North strips needed no repairs.
- `clean_south.py`: lines up the four South strips (Runs 29–30; strip C is the redone C3) and repairs strip D, where a terraced home had a front step and a pavement grate: the step becomes plinth stone, the door is carried down to the pavement, and the grate is filled.
- `north_wins.py`: measures North's openings the same way as `east_wins.py`; writes `north-wins.json`.
- `south_wins.py`: measures South's openings like `north_wins.py`, plus two new kinds: `bay` (a bay window built as a 3D box; `bay=F0:F1:YR:R0:R1` gives its front and painted roof) and `tunnel` (a deep carriage arch); writes `south-wins.json`.
- `extra_wins.py`: measures the openings of the twelve extra strips (E, F, G of Central, East, North and South; 384 openings incl. South G's four bays) the same way, starting from an automatic pass on the upper windows; writes `extra-wins.json` (East/North/South go in as `EXTRA_OPENINGS` in the template, Central's as `WINS_EXTRA` in the `index.html` tail).
- `clean_central_more.py`, `clean_zones_more.py`: line up and repair the strips added in Runs 57–63 (Central H–N; East H–M, North H–L, South H–L2, West L–Q), like the clean-up scripts above.
- `more_wins.py`: measures the openings of those 29 strips from hand-marked boxes, snapped to their painted frames (`ns` pins a box where the snap went wrong); writes `more-wins.json`, which goes in as `MORE_OPENINGS` in the template and attaches to each strip by painting wherever it is used.
- `build_canvas.py`: builds the design canvas's Journey board from the template, swapping every picture for its uploaded canvas asset (a new picture must be uploaded first and its id added to `BLOBS`).
- `check_repeats.mjs`: simulates how each street fills its plots and counts places where the same building stands twice side by side (13 Dec 2026: 3–7 per street before the fix, none after).
- `probe_passage.mjs`: renders one walk-through passage (East K's doorway, South C's carriage arch, …) from six spots in headless Chrome, finding it in the shuffled street, to check it close up and from the side (16 Dec 2026). Usage in its header.
- `sync_places.py`: refreshes the street's place list (`const PLACES=` in `index.html`) from `src/data/places.json` and `src/data/ai-places.json`. Run it whenever the site's data changes, then rebuild the canvas.
- `rebuild.py`: rebuild `index.html` from `journey-template.html`.

The clean-up scripts read the original files from the working folder they ran in (`hf/fronts2/`), which isn't kept here. Only their results are kept.
