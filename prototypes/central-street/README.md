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
| `nb` | `nb=East` | which zone's street to open (`Central` is the default; `East` is the second painted street) |
| `sign` | `sign=square` | sign style (`square` is the approved one; the others are rejected options kept for comparison) |

## What's in it

- **Building fronts:** four Higgsfield paintings (`assets/fronts/central-*.png`, 16 houses; one house is skipped by a flag). Each house is cut out at its true width and set along both sides of a 3D street, with small setbacks between houses.
- **Solid buildings:** every painted house has side walls about 7 m deep, painted with a plain band of its own brickwork (picked automatically from the painting), so houses read as blocks where a neighbour is lower or set back.
- **3D detail on the paintings:** recessed doors with stone steps, 76 recessed windows (12 cm deep, positions in `tools/wins.json`), iron railings standing out from the wall round a dark basement well.
- **Street:** York stone pavement, pale cobbled road, dim iron lamp posts (always kept clear of the signs), warm light pools, fog, depth of field, bloom, grain and a colour grade.
- **Sky:** a small crescent moon low over the far end and dim, gently twinkling stars (still with reduced motion). They follow the camera, so they read as infinitely far away.
- **Street-end chalkboards:** an A-frame chalkboard in the road at each end ("Wrong way, love…" / "End of the line. Mind the gap, then turn around."). Lines for the other zones are in `docs/PRODUCT.md`.
- **Signs:** a landscape dark board on an iron bracket, the name in upright white lettering on up to three lines, lit by a small brass sign-light. Insider's picks get a gilded board, a warmer glow and an oxblood silk ribbon ("Insider's pick", written vertically) hanging from the arm. Stepping up to a place frames its whole sign.
- **Start and end paintings:** `assets/paintings/` close each end of the street.
- **East street** (`nb=East`): four painterly strips (`assets/fronts/east-*.png`, 17 buildings: weavers' houses, railway arches, warehouses, a former chapel, pubs), cleaned and aligned by `tools/clean_east.py`. The home in strip B has 3D railings; the closed arch, the closed warehouse and the closed shop under the flats never carry a sign. Its 137 windows, doors, shop entrances, railway arches and loading bays are recessed in 3D (positions in `tools/east-wins.json`, measured by `tools/east_wins.py`). Its chalkboards read "Psst. You're facing the wrong way." and "You've walked it all. Missed one? Turn around, they're still lit."

Decisions and their reasons are in `docs/PRODUCT.md` (Design direction) and `docs/site-visuals/PRODUCTION.md` (every Higgsfield run and credit).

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
- `sync_places.py`: refreshes the street's place list (`const PLACES=` in `index.html`) from `src/data/places.json` and `src/data/ai-places.json`. Run it whenever the site's data changes, then rebuild the canvas.
- `rebuild.py`: rebuild `index.html` from `journey-template.html`.

The clean-up scripts read the original files from the working folder they ran in (`hf/fronts2/`), which isn't kept here. Only their results are kept.
