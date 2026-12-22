# Intro 2: production tracker

A second entry animation for iknowaplace, in a different visual style from the storybook film.
Claude Code is creative director and production manager; Higgsfield (through its CLI) generates
the images and video. Getting it onto the site is a stretch goal that comes after v1.

## Model rules (strict)
- **Images and edits:** Nano Banana Pro only. Default 2K, 16:9.
- **Video:** Kling 4.0 Flash and Kling 4.0 only.
  - **Kling 4.0 Flash:** shots that need a start frame only.
  - **Kling 4.0:** shots that need start and end frames, with optional middle frames.
  - Never use Flash when a set end frame is needed.
- **Video defaults:** 720p, 5 seconds.
- Check the credit cost before every generation.
- No other models, automatic substitutions or upgrades.
- If neither video model gives a good result: refine the prompt, adjust the reference frames or simplify the shot.
- If an approved model is unavailable: stop and tell the owner.

## Budget
- **Budget:** 1000 credits.
- **Available on 2 Dec 2026:** 470 credits. This is the real hard stop until the account is topped up.
- **Approval:** every video generation is approved first. Image runs go in small approved batches.

**Setup (2 Dec 2026):** Higgsfield CLI 1.2.2, workspace "Private" (Plus plan), 478.5 credits on the account.
Higgsfield project: **"iknowaplace intro 2"** in Cinema Studio (`84c5c08a-b7de-47b6-8ddb-aa353b82fa66`). All intro 2 generations go here. (Projects made by the CLI are tagged `cli` and do not show in Cinema Studio, so the owner made this one on the website.)

**Cost estimates** (`higgsfield generate cost`, 2 Dec 2026; re-checked before every run):

| Model | CLI id | Settings | Credits |
|---|---|---|---|
| Nano Banana Pro | `nano_banana_pro` | 2K, 16:9 | 3.5 per image |
| Kling 4.0 Flash | `kling_4_0_flash` | 720p, 5 s | 7.5 per clip |
| Kling 4.0 | `kling4_0` | 720p, 5 s | 12.5 per clip |

**CLI defaults to override:** both Kling models default to 10 s, and Kling 4.0 defaults to 1080p, so every
video command passes `--duration 5 --resolution 720p` explicitly. The Higgsfield skills default to other
models (GPT Image, Seedance); the model rules above override them.

### Attempt 1 (2–3 Dec 2026, abandoned)
On 3 Dec 2026 the owner restarted intro 2: they didn't like where it was going. Every image and clip from this attempt was deleted, on the laptop and in the Cinema Studio project, except the base map (now `frames/base-map.png`, Higgsfield job `4624bf53-8a69-4f10-9909-ff753a6e87f9`). File paths below refer to the deleted files; the prompts are kept in `prompts/`.

| Date | Step | Model | Settings | Credits | Running total | Kept? |
|---|---|---|---|---|---|---|
| 2 Dec 2026 | Act 1 first frame v1 (`frames/act1-first-frame-v1.png`, prompt in `prompts/act1-first-frame.txt`) | Nano Banana Pro | 2K, 16:9 | 3.5 | 3.5 | no (map half-open, table too prominent) |
| 2 Dec 2026 | Act 1 first frame v2 (`frames/act1-first-frame-v2.png`, prompt in `prompts/act1-first-frame-v2.txt`) | Nano Banana Pro | 2K, 16:9 | 3.5 | 7 | yes: base map for Act 1 (keep the film border) |
| 2 Dec 2026 | Act 1 first frame, folded v1 (`frames/act1-first-frame-folded-v1.png`, edit of v2, prompt in `prompts/act1-first-frame-folded.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 3.5 | 10.5 | yes: Act 1 first frame |
| 2 Dec 2026 | Act 1 last frame v1 (`frames/act1-last-frame-v1.png`, edit of v2, prompt in `prompts/act1-last-frame.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 3.5 | 14 | no (sign lettering; landmarks made up) |
| 2 Dec 2026 | Act 1 last frame v2 (`frames/act1-last-frame-v2.png`, edit of v1: Big Ben, St Paul's, St Martin-in-the-Fields, blank sign; prompt in `prompts/act1-last-frame-v2.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 3.5 | 17.5 | no (Westminster far from the river, extra turrets on St Paul's) |
| 2 Dec 2026 | Act 1 last frame v3 (`frames/act1-last-frame-v3.png`, edit of v2: Westminster moved towards the river, St Paul's corrected, made-up dome replaced; prompt in `prompts/act1-last-frame-v3.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 3.5 | 21 | yes: Act 1 last frame (Westminster a block back from the river, accepted) |
| 2 Dec 2026 | Act 1 video v1 (`clips/act1-v1.mp4`, prompt in `prompts/act1-video.txt`) | Kling 4.0 (start + end frame) | 720p, 5 s | 12.5 | 33.5 | no (map rolls open like a scroll) |
| 2 Dec 2026 | Act 1 video v2 (`clips/act1-v2.mp4`, prompt in `prompts/act1-video-v2.txt`) | Kling 4.0 (start + end frame) | 720p, 5 s | 12.5 | 46 | no (second unfold jumps in size, corner curls; owner prefers v1's popping buildings) |
| 2 Dec 2026 | Act 1 middle frame v1 (`frames/act1-middle-frame-v1.png`, edit of base map, prompt in `prompts/act1-middle-frame.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 3.5 | 49.5 | yes: Act 1 middle frame |
| 2 Dec 2026 | Act 1 video v3 (`clips/act1-v3.mp4`, prompt in `prompts/act1-video-v3.txt`) | Kling 4.0 (start + middle + end frame) | 720p, 3 s | 7.5 | 57 | no (unfold still unnatural) |
| 2 Dec 2026 | Act 1 video v4 (job `372d1627`, folded-twice prompt in `prompts/act1-video-v4.txt`, no middle frame; buildings pop in) | Kling 4.0 (start + end frame) | 720p, 3 s | 7.5 | 64.5 | no (interrupted by owner but ran; second unfold balloons up towards the camera) |
| 2 Dec 2026 | Act 1 new first frame: empty table v1 (`frames/act1-first-frame-empty-v1.png`, edit of base map, prompt in `prompts/act1-first-frame-empty.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 3.5 | 68 | yes: Act 1 first frame (replaces the folded map) |
| 2 Dec 2026 | Act 1 video v5 (`clips/act1-v5.mp4`, falling map, prompt in `prompts/act1-video-v5.txt`) | Kling 4.0 (start + end frame) | 720p, 3 s | 7.5 | 75.5 | yes: Act 1 final clip |
| 2 Dec 2026 | Act 2 last frame v1 (`frames/act2-last-frame-v1.png`, close-up of the green restaurant, prompt in `prompts/act2-last-frame.txt`) | Nano Banana Pro (reference: Act 1 last frame) | 2K, 16:9 | 3.5 | 79 | no (restaurant's structure doesn't match the map's) |
| 2 Dec 2026 | Act 2 last frame v2 (`frames/act2-last-frame-v2.png`, references: `refs/green-restaurant-crop.png` + Act 1 last frame, prompt in `prompts/act2-last-frame-v2.txt`) | Nano Banana Pro | 2K, 16:9 | 3.5 | 82.5 | no (background buildings not where they are on the map) |
| 2 Dec 2026 | Act 2 last frame v3 (`frames/act2-last-frame-v3.png`, references: `refs/act2-layout-crop.png` + `refs/green-restaurant-crop.png`, prompt in `prompts/act2-last-frame-v3.txt`) | Nano Banana Pro | 2K, 16:9 | 3.5 | 86 | yes: Act 2 last frame |
| 2 Dec 2026 | Act 2 video v1 (`clips/act2-v1.mp4`, prompt in `prompts/act2-video-v1.txt`) | Kling 4.0 (start + end frame) | 720p, 4 s | 10 | 96 | no (far too many windows light up) |
| 2 Dec 2026 | Act 2 last frame v4 (`frames/act2-last-frame-v4.png`, edit of v3: small house and tree left of St Paul's removed, prompt in `prompts/act2-last-frame-v4.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 3.5 | 99.5 | stepping stone (back-right terrace still had 3 houses) |
| 2 Dec 2026 | Act 2 last frame v5 (`frames/act2-last-frame-v5.png`, edit of v4: back-right terrace is now the map's pair of two houses, reference `refs/far-right-terrace-crop.png`, prompt in `prompts/act2-last-frame-v5.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 3.5 | 103 | yes: Act 2 last frame (replaces v3) |
| 2 Dec 2026 | Act 2 video v2 (`clips/act2-v2.mp4`, prompt in `prompts/act2-video-v2.txt`) | Kling 4.0 (start + end frame) | 720p, 4 s | 10 | 113 | no (small house left of St Paul's jumps out of frame at 2.9–3.2 s; St Martin's and that house light up) |
| 3 Dec 2026 | Act 2 video v3 (`clips/act2-v3.mp4`, prompt in `prompts/act2-video-v3.txt`, same v5 end frame) | Kling 4.0 (start + end frame) | 720p, 4 s | 10 | 123 | no (7–8 buildings light up); attempt abandoned |

## Status
**Attempt 2 (from 3 Dec 2026)**
- [x] Visual style: **stop-motion miniature** (felt, clay, painted card, real candle flames)
- [x] Length: **15 seconds maximum** for all three acts
- [x] Kept from attempt 1: `frames/base-map.png`, the open antique London map lying flat on the dark felt, candle flame at the left edge, old-film border
- [x] Direction (3 Dec 2026): three acts, each closer: **1** our map on a dark old wooden desk with a dense glowing miniature London rising from its far half (mood 1); **2** street level in front of one restaurant (mood 2); **3** a rich candlelit interior ending on a table for two (mood 3). Warm candle-gold light only (no neon), no readable signs, our own scenes rather than copies of the mood refs.
- [x] Act 1 reference board approved: `boards/act1-board-v1.jpg` (base map + mood 1); dark old wooden desk; city rises from the far half, near half stays flat map; **the candle is the only prop**
- [x] **Act 1 frame locked (3 Dec 2026):** `frames/act1-frame-v14.png` (job 9594ece3): candlelit miniature London on the map; north bank with Parliament, Big Ben, church spire, St Paul's, Tower Bridge; south bank with a smaller London Eye behind Tate Modern, the Globe, a small Shard, terraces, a boat, buses and cabs; bottom-left corner stays flat map
- [x] **Act 1 motion locked (3 Dec 2026), three beats, each its own clip:** 1) empty desk + candle → the map falls and the city rises with every light off (Kling 4.0 start + end, 3 s); 2) the dark city lights up into v14 (Kling 4.0 start + end, 3 s); 3) buses and cabs drive and the London Eye turns (Kling 4.0 Flash, start frame v14, 3 s). New frames: empty desk, dark city (vehicles kept, lights off). Beats 2 and 3 trimmed in the edit so Act 1 is about 5–6 s.
- [x] Act 1 empty desk frame: `frames/act1-empty-desk-v1.png`
- [x] Act 1 split into four clips (owner, 3 Dec 2026): map falls / city rises dark / lights up / movement; extra frame `frames/act1-flat-map-v2.png`
- [x] **Act 1 clip 1 locked:** `clips/act1-clip1-map-fall-v1.mp4` (empty desk → flat map, 3 s; trim the still tail)
- [x] Candle rule (owner, 3 Dec 2026): **the candle flame stays the same throughout** every frame and clip (same size, shape, brightness and glow)
- [x] **Act 1 dark city frame locked:** `frames/act1-dark-city-v1.png`
- [x] **Act 1 locked (3 Dec 2026): two clips.** 1) `clips/act1-clip1-map-fall-v1.mp4` (3 s, trim to about 2 s); 2) `clips/act1-owner-6s.mp4` (owner's Kling 4.0 run, 6 s: the city rises from the flat map all at once, holds dark, then lights come on gradually and the Shard lights up; speed up the still middle in the edit). Act 2 starts on its last frame: `frames/act1-last-frame-v2.png`
- [x] **Act 2 transition (owner, 3 Dec 2026):** from the lit city on the map the camera glides smoothly down and forward towards the north bank and ends at street level; leaves blow past the camera, one leaf covers the lens entirely (dark); as it blows away it reveals we are in front of the restaurant. The leaf wipe hides the cut, so the restaurant does not have to match a building on the map.
- [x] Act 2 restaurant look locked (3 Dec 2026): `frames/act2-restaurant-v6.png` (job f5a017fe; from owner edit v5b of v5, upstairs lights off). End frame of the leaf transition. Owner: the couple outside at the pavement table stays.
- Act 2 leaf (owner, 3 Dec 2026): a real dried London plane-tree leaf covers the lens and the picture goes fully black (owner changed from "thin glow"). The shared frame is a plain black image made locally (`frames/act2-black.png`, 0 credits); `prompts/attempt2/act2-leaf-v1.txt` not used. Clip A: start `frames/act1-last-frame-v2.png` → end `frames/act2-black.png`. Clip B: start `frames/act2-black.png` → end `frames/act2-restaurant-v6.png`.
- **Intro 2 finished by the owner: ver 02 (4 Dec 2026)** in `animation/ver 02/` (owner's own edit, 1280×714 H.264). Act 1 = `act 1 - 01.mov` (map falls, 1.1 s) + `act 1 - 02.MOV` (city rises and lights up, 3.0 s). Act 2 = `act 2-01.mov` (curved glide, leaf gust, leaf covers the lens, 3.5 s) + `act 2 - 02.mov` (leaf blows away, restaurant, push in through the door to empty laid tables, 4.6 s). Total about 12.1 s (under the 15 s cap). No separate Act 3: the interior ending is folded into Act 2. The intro 1 clips moved to `animation/ver 01/`.
- Candle rule update (owner, 3 Dec 2026): the desk candle is not visible from Act 2 onwards. In Act 2 and 3 the only flames are the restaurant's table candles (no lamps on tables).

**Attempt 2 log** (running total continues from attempt 1's 123 credits)

| Date | Step | Model | Settings | Credits | Running total | Kept? |
|---|---|---|---|---|---|---|
| 3 Dec 2026 | Act 1 frame v1 (`frames/act1-frame-v1.png`, refs: base map + mood 1, prompt in `prompts/attempt2/act1-frame-v1.txt`) | Nano Banana Pro | 2K, 16:9 | 2 | 125 | no (copies mood 1's layout, made-up tower, missing landmarks, rivers don't connect) |
| 3 Dec 2026 | Act 1 frame v2 (`frames/act1-frame-v2.png`, ref: base map only, board `boards/act1-board-v2.jpg`, prompt in `prompts/attempt2/act1-frame-v2.txt`) | Nano Banana Pro | 2K, 16:9 | 2 | 127 | no (geography right but city low and flat; a second dome) |
| 3 Dec 2026 | Act 1 frame v3 (`frames/act1-frame-v3.png`, ref: base map only, prompt in `prompts/attempt2/act1-frame-v3.txt`) | Nano Banana Pro | 2K, 16:9 | 2 | 129 | used as the reference for v4 (owner: keep as reference) |
| 3 Dec 2026 | Act 1 frame v4 (`frames/act1-frame-v4.png`, edit of v3: denser, more lit windows, real water, south bank with London Eye, Tate Modern, Globe, Shard, HMS Belfast; prompt in `prompts/attempt2/act1-frame-v4.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 131 | no (second Big Ben on the south bank, south bank on a tray, Shard unclear, water stops halfway) |
| 3 Dec 2026 | Act 1 frame v5 (`frames/act1-frame-v5.png`, edit of v4, prompt in `prompts/attempt2/act1-frame-v5.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 133 | no (second clock tower still there, tray still there) |
| 3 Dec 2026 | Act 1 frame v6 (`frames/act1-frame-v6.png`, edit of v4: London Eye opposite Big Ben, second clock tower replaced, south bank filled with terraced homes rising from the paper, Shard, real water; prompt in `prompts/attempt2/act1-frame-v6.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 135 | no (Shard too bright; river swells into a lake on the right) |
| 3 Dec 2026 | Act 1 frame v7 (`frames/act1-frame-v7.png`, edit of v6: narrower river on the right, dimmer Shard; prompt in `prompts/attempt2/act1-frame-v7.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 137 | no (Shard dimmed, but river still a lake on the right; film border lost) |
| 3 Dec 2026 | Act 1 frame v8 (`frames/act1-frame-v8.png`, edit of v7: riverside buildings added to narrow the river, film border back; prompt in `prompts/attempt2/act1-frame-v8.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 139 | no (river not like v4; owner went back to v3) |
| 3 Dec 2026 | Act 1 frame v9 (`frames/act1-frame-v9.png`, job 48a62088, edit of v3 with ref `refs/south-bank-v8-crop.png`, board `boards/act1-board-v5.jpg`; owner-written prompt in `prompts/attempt2/act1-frame-v9.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 141 | used as base (owner removed HMS Belfast on the website → `frames/act1-frame-v9b.png`) |
| 3 Dec 2026 | Act 1 frame v10 (`frames/act1-frame-v10.png`, job 0227d8ee, edit of v9b with layout guide `refs/act1-v9b-layout-guide.png`, board `boards/act1-board-v7.jpg`; prompt in `prompts/attempt2/act1-frame-v10.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 143 | no (Tate and Globe lost; Eye stands in the river; Shard unchanged) |
| 3 Dec 2026 | Act 1 frame v11 (`frames/act1-frame-v11.png`, job ec7ae0c3, step 1 only: move the Eye; edit of v9b with `refs/act1-step1-guide.png`, board `boards/act1-board-step1.jpg`; prompt in `prompts/attempt2/act1-frame-v11.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 145 | used as base (old Eye spot good; Eye kept behind Tate Modern; owner asked to shrink the Eye and Shard) |
| 3 Dec 2026 | Act 1 frame v12 (`frames/act1-frame-v12.png`, job 71042b0c, shrink the Eye and Shard; edit of v11 with `refs/act1-shrink-guide.png`, board `boards/act1-board-shrink.jpg`; prompt in `prompts/attempt2/act1-frame-v12.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 147 | no (Eye and Shard barely shrank); owner then shrank both on the website → `frames/act1-frame-v12b.png` (owner edits on the website with Seedream 5.5, 1360 px: jobs 2e1f5e62, fd9aa052, 52808eee, 012c8dfe, fefacc1c; Belfast removal 7f0d72e8; 6 credits in total, running total 153) |
| 3 Dec 2026 | Act 1 frame v13 (`frames/act1-frame-v13.png`, job 33910be0, step 2: fill the gap by the river + buses and cabs; edit of v12b with `refs/act1-step2-guide.png`, board `boards/act1-board-step2.jpg`; prompt in `prompts/attempt2/act1-frame-v13.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 155 | no (new houses went on the north bank; south gap still empty). Owner then edited on the website (Seedream 5.5): south-bank terraces 42b49434, boat 222cd6a8 → `frames/act1-frame-v13b.png`; post box b43f2205 not used; 3 credits, running total 158 |
| 3 Dec 2026 | Act 1 frame v14 (`frames/act1-frame-v14.png`, job 9594ece3, edit of v13b: 1 bus + 2 cars on the south bank; prompt in `prompts/attempt2/act1-frame-v14.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 160 | **yes: Act 1 frame (locked)** |
| 3 Dec 2026 | Act 1 empty desk v1 (`frames/act1-empty-desk-v1.png`, job 5f382fd8, edit of v14 + `refs/act1-v14-candle-desk-crop.png`, board `boards/act1-board-empty-desk.jpg`; prompt in `prompts/attempt2/act1-empty-desk-v1.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 162 | yes: beat 1 start frame |
| 3 Dec 2026 | Act 1 flat map v1 (`frames/act1-flat-map-v1.png`, job c6dc2187, edit of v14 + `frames/base-map.png`, board `boards/act1-board-flat-map.jpg`; prompt in `prompts/attempt2/act1-flat-map-v1.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 164 | no (copied the base map's closer framing; candle cut off, doesn't match v14) |
| 3 Dec 2026 | Act 1 flat map v2 (`frames/act1-flat-map-v2.png`, job 1b23b48d, edit of v14 only; prompt in `prompts/attempt2/act1-flat-map-v2.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 166 | yes: end frame of the map-fall clip |
| 3 Dec 2026 | Act 1 clip 1 (map falls) v1 (`clips/act1-clip1-map-fall-v1.mp4`, job c5a65d53, start `act1-empty-desk-v1`, end `act1-flat-map-v2`; prompt in `prompts/attempt2/act1-clip1-map-fall.txt`) | Kling 4.0 (start + end) | 720p, 3 s | 7.5 | 173.5 | **yes: Act 1 clip 1 (locked)**; trim the still tail in the edit |
| 3 Dec 2026 | Act 1 dark city v1 (`frames/act1-dark-city-v1.png`, job 3d3ec983, edit of v14 only, board `boards/act1-board-dark-city.jpg`; prompt in `prompts/attempt2/act1-dark-city-v1.txt`) | Nano Banana Pro (edit) | 2K, 16:9 | 2 | 175.5 | **yes: dark city frame (locked)** |
| 3 Dec 2026 | Act 1 clip 2 (city rises) v1 (`clips/act1-clip2-city-rises-v1.mp4`, job 5ad1d3a1, start `act1-flat-map-v2`, end `act1-dark-city-v1`; owner-written prompt in `prompts/attempt2/act1-clip2-city-rises.txt`) | Kling 4.0 (start + end) | 720p, 3 s | 7.5 | 183 | no (a top paper layer peels back like a page to reveal the city; owner asked to reprompt) |
| 3 Dec 2026 | Act 1 clip 2 (city rises) v2 (`clips/act1-clip2-city-rises-v2.mp4`, job 4ee4c678, same frames; prompt in `prompts/attempt2/act1-clip2-city-rises-v2.txt`: paper never moves, pop-up book, left-to-right wave) | Kling 4.0 (start + end) | 720p, 3 s | 7.5 | 190.5 | no (worked as a left-to-right wave; owner wants everything to rise at once, nothing moving but the candle) |
| 3 Dec 2026 | Act 1 clip 2 (city rises) v3 (`clips/act1-clip2-city-rises-v3.mp4`, job a3f744fc, same frames; prompt in `prompts/attempt2/act1-clip2-city-rises-v3.txt`: everything rises at once, vehicles parked, only the candle flame moves) | Kling 4.0 (start + end) | 720p, 3 s | 7.5 | 198 | no (everything rises at once, but the London Eye and the vehicles move) |
| 3 Dec 2026 | Act 1 clip 2 (city rises) v4 (`clips/act1-clip2-city-rises-v4.mp4`, job 13ae6ce9, same frames; prompt in `prompts/attempt2/act1-clip2-city-rises-v4.txt`: no motion words, everything rigid and glued) | Kling 4.0 (start + end) | 720p, 3 s | 7.5 | 205.5 | no, superseded (stills: north-bank bus and car still drift left about a bus length in the last second; Eye position steady) |
| 3 Dec 2026 | Act 1 clip 2 (city rises), owner's version (`clips/act1-clip2-city-rises-owner.mp4`, job 034de65d, made by the owner on the website with the same frames; prompt saved in `prompts/attempt2/act1-clip2-city-rises-owner.txt`) | Kling 4.0 (start + end) | 720p, 3 s | 7.5 | 213 | **yes: Act 1 clip 2 (locked)**; minor vehicle and Eye movement accepted |
| 3 Dec 2026 | Act 1 clip 3 (lights up) v1 (`clips/act1-clip3-lights-up-v1.mp4`, job 32d80882, start `act1-dark-city-v1`, end `act1-frame-v14`; prompt in `prompts/attempt2/act1-clip3-lights-up.txt`: lights one by one with flickers, vehicles drive, Eye turns) | Kling 4.0 (start + end) | 720p, 3 s | 7.5 | 220.5 | no (lights good, but only some vehicles move; owner wants every vehicle moving) |
| 3 Dec 2026 | Act 1 clip 3 (lights up) v3 (`clips/act1-clip3-lights-up-v3.mp4`, job 742c149f, start frame only `act1-dark-city-v1` (dark city and v14 had the vehicles in the same spots, so an end frame kept them parked); prompt in `prompts/attempt2/act1-clip3-lights-up-v3.txt`) | Kling 4.0 Flash (start only) | 720p, 3 s | 4.5 | 225 | no (too many windows lit, St Paul's dome lit, Shard stays dark) |
| 3 Dec 2026 | Owner's own runs on the website (not by Claude): Seedream 5.5 edits ×8 (8), Nano Banana Pro ×1 (2), Kling 4.0 3 s (7.5), Kling 4.0 6 s ×2 (30), Seedance 2.5 Flash 5 s (25, outside the approved model list) | various | | 72.5 | 297.5 | newest: `clips/act1-owner-6s.mp4` (job 2f6a4d33, Kling 4.0, 6 s: start flat map v2, middle dark city, end owner image `frames/act1-owner-end-frame.jpg`; city rises, then lights come on, Shard lights; prompt `prompts/attempt2/act1-owner-6s.txt`) **yes: Act 1 clip 2 (locked, 3 Dec 2026), replaces the earlier clip 2 and clip 3**; last frame `frames/act1-last-frame-v2.png` = Act 2 start |
| 3 Dec 2026 | Act 2 restaurant look v1 (`frames/act2-restaurant-v1.png`, job 20e78313, ref: mood 2 only; prompt in `prompts/attempt2/act2-restaurant-v1.txt`) | Nano Banana Pro | 2K, 16:9 | 2 | 299.5 | pending |
| 3 Dec 2026 | Act 2 restaurant look v2 (`frames/act2-restaurant-v2.png`, job ae349c05, ref: mood 2 only; closer, bigger interior, table candles, no desk candle; prompt in `prompts/attempt2/act2-restaurant-v2.txt`, owner edit) | Nano Banana Pro | 2K, 16:9 | 2 | 301.5 | pending |
| 3 Dec 2026 | Act 2 restaurant look v3 (`frames/act2-restaurant-v3.png`, job d6edb1f1, edit of v2 (only ref): new interior with varied tables, bar, waiter; prompt in `prompts/attempt2/act2-restaurant-v3.txt`) | Nano Banana Pro | 2K, 16:9 | 2 | 303.5 | pending |
| 3 Dec 2026 | Act 2 restaurant look v4 (`frames/act2-restaurant-v4.png`, job 97c5c226, edit of v3 (only ref): younger diners, keep outdoor couple cheering (owner); prompt in `prompts/attempt2/act2-restaurant-v4.txt`) | Nano Banana Pro | 2K, 16:9 | 2 | 305.5 | pending |
| 3 Dec 2026 | Act 2 restaurant look v5 (`frames/act2-restaurant-v5.png`, job 8fc53611, edit of v3 (only ref): younger diners, empty tables kept empty; prompt in `prompts/attempt2/act2-restaurant-v5.txt`) | Nano Banana Pro | 2K, 16:9 | 2 | 307.5 | **locked** |
| 3 Dec 2026 | Act 2 restaurant look v5b (`frames/act2-restaurant-v5b.png`, owner's website edit cb646094 of v5: two diners made female) | Seedream 5.5 (owner, website) | 1360 px | (owner) | - | used as ref |
| 3 Dec 2026 | Act 2 restaurant look v6 (`frames/act2-restaurant-v6.png`, job f5a017fe, edit of v5b (only ref): upstairs lights off; prompt in `prompts/attempt2/act2-restaurant-v6.txt`) | Nano Banana Pro | 2K, 16:9 | 2 | 309.5 | **locked** |
| 3 Dec 2026 | Act 2 clip A v1, glide + leaf (`clips/act2-clipA-glide-leaf-v1.mp4`, job 0f1cd2b9, start act1-last-frame-v2, end act2-black; prompt in `prompts/attempt2/act2-clipA-glide-leaf.txt`) | Kling 4.0 | 720p, 5 s | 12.5 | 322 | pending |
| 3 Dec 2026 | Act 2 clip A v2, curved flight + leaf flurry (`clips/act2-clipA-glide-leaf-v2.mp4`, job 98148a46; prompt in `prompts/attempt2/act2-clipA-glide-leaf-v2.txt`) | Kling 4.0 | 720p, 6 s | 15 | 337 | pending |
| 3 Dec 2026 | Act 2 clip A v3, no candle word, closed street end (`clips/act2-clipA-glide-leaf-v3.mp4`, job 93975c2e; prompt in `prompts/attempt2/act2-clipA-glide-leaf-v3.txt`, owner edit) | Kling 4.0 | 720p, 6 s | 15 | 352 | **locked** (speed up ~2.5–4 s in the edit to hide the brief skyline candle and blur) |
| 3 Dec 2026 | Owner's own Kling runs on the website: clip A tries 3d4eadd8, 5f90c078, d0b8a547 and 7fa272ab (`clips/act2-clipA-owner-v1.mp4`, last one), clip B 17a965dc (`clips/act2-clipB-owner-v1.mp4`, start act2-black, end restaurant v6) | Kling 4.0 (owner) | 720p, 5 s each | 62.5 | 414.5 | pending (owner topped up: balance 1944.5) |

**Lessons from attempt 1** (to use in attempt 2)
- Kling can't unfold paper naturally (four tries); avoid paper folding.
- Kling doesn't follow "exactly these N windows light up"; it lights large parts of the city.
- Removing an object from an end frame that the camera would still see makes Kling push it out of the frame unnaturally.
- Objects that reappear need a close crop as a reference, and a layout crop for neighbouring buildings.

<details><summary>Attempt 1 status (abandoned)</summary>

- [x] Visual style chosen: **stop-motion miniature** (felt, clay, painted card, real candle flames), 2 Dec 2026
- [x] Length: **15 seconds maximum** for all three acts, so one 5-second clip per act (2 Dec 2026)
- [x] Story (owner's concept): an antique London map unfolds → miniature buildings emerge → hidden restaurants and bars glow like treasures → the camera descends to one → we enter its miniature world
- [x] **Act 1 beat:** an antique London map lies folded on a table. It unfolds, and miniature clay-and-felt buildings rise out of it across the neighbourhoods. Everything is dusk-blue and unlit; nothing glows yet.
- [x] Act 1 setting: base map = `frames/act1-first-frame-v2.png` (map fills the frame, no table, candle flame at the left edge, old-film border kept). Other Act 1 frames are edits of it.
- [x] Act 1 first frame: `frames/act1-first-frame-folded-v1.png`; last frame: `frames/act1-last-frame-v3.png`
- [x] Act 1 changes (2 Dec 2026): **3.5 seconds maximum** (rhythm felt slow); buildings pop in like video v1 (changed again 2 Dec 2026: buildings **rise up from flat shapes** on the paper, like video v2); add a halfway-open middle frame
- [x] Act 1 opening changed (2 Dec 2026): no unfolding. It starts on the empty surface with only the candle; the map falls from above onto it.
- [x] **Act 1 video locked:** `clips/act1-v5.mp4` (3 s): empty felt and candle → the open map drops onto it → miniatures rise from flat shapes → finished London
- [x] **Act 2 beat:** a few hidden restaurants and bars (about 4–5) glow candle-gold one after another like treasures; the green restaurant by the Thames lights last and brightest; the camera descends to it until its candlelit window fills most of the frame. 4 seconds.
- [x] Act 2 last frame: `frames/act2-last-frame-v5.png` (v3 with the house and tree left of St Paul's removed and the back-right terrace corrected to the map's two houses)
- [ ] Act 2 video
- [ ] Brief approved
- [ ] Style frames
- [ ] Shot list approved
- [ ] Keyframes
- [ ] Clips
- [ ] Review and retakes
- [ ] Converted and added to the site (after v1)

</details>

## Upscale (4 Dec 2026)
- Owner approved **Bytedance Video Upscale** for intro 2 (outside the original model list), 1080p, preset `aigc`, 30 fps, 1 credit per clip.
- Jobs: b9576fe8 (act 1 - 01), 54ce5b39 (act 1 - 02), 40feacf2 (act 2 - 01), d35cc5d2 (act 2 - 02). Total 4 credits.
- Output in `animation/ver 02 upscaled/` (1938×1080, same lengths and timing as the originals). Noticeably sharper: clock faces, windows, diners' faces.

## Portrait phone version, test (22 Dec 2026)
- Owner wants the entry films to fit an iPhone (9:16) instead of letterboxed 16:9. Owner approved **Higgsfield Reframe** (outside the original model list) for **one test run** first: miniature act 1 (the site's joined act 1, `public/animation/miniature/act1.mp4`, 4.07 s), 9:16, 720p, **21.75 credits**.
- Estimates for the rest at 720p: miniature act 2 ~40; the letter's three acts ~106 (35.25 + 21.75 + 48.75). The whole set at 720p is about 167 credits.
- Reframe test result (job output `animation/phone tests/miniature-act1-reframe-720p-v1.mp4`, 720×1280, 4.04 s, 21.75 credits): the model pulled the camera back so the whole map fits the phone's width, so the city is no bigger than letterboxed; a cab drives off the map onto the floor; first second's floor changes from stone to wood. Not taken further.
- **Owner (22 Dec 2026): rebuild the miniature in 9:16 from the locked 16:9 keyframes** (Nano Banana Pro for portrait keyframes, Kling 4.0 for clips, same rules as before). Framing: **A, same view with more desk above and below** (owner chose A over a closer portrait view). Portrait keyframes in `frames/phone/`, prompts in `prompts/phone/`.

| Date | Step | Model | Settings | Credits | Kept? |
|---|---|---|---|---|---|
| 22 Dec 2026 | Reframe test, miniature act 1 (site's act1.mp4) | Reframe (owner-approved exception) | 9:16, 720p, 4.07 s | 21.75 | no |
| 22 Dec 2026 | Lit city, framing A v1 (`frames/phone/lit-city-a-v1.png`, edit of `frames/act1-owner-end-frame.jpg`; prompt `prompts/phone/lit-city-a-v1.txt`) | Nano Banana Pro (edit) | 2K, 9:16 | 2 | no (zoomed out past the original crop; a second board behind the map; floorboard-sized planks in front) |
| 22 Dec 2026 | Lit city, framing A v2 (`frames/phone/lit-city-a-v2.png`, edit of `refs/phone/lit-city-padded-9x16.png`: the original at true size on a 9:16 canvas, black bands to fill; prompt `prompts/phone/lit-city-a-v2.txt`) | Nano Banana Pro (edit) | 2K, 9:16 | 2 | no (hard seams at both band edges; bottom band filled with a blurred copy of the city) |
- **Stopped (owner, 22 Dec 2026): too much work for the gain.** Both films stay 16:9 and phones keep showing them letterboxed. Portrait phase total: 25.75 credits (Reframe 21.75 + two keyframes 4). The test files stay on the laptop only (`animation/phone tests/`, `frames/phone/`, `refs/phone/`), not in git.
