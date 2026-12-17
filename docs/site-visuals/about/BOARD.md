# "The idea" photos — reference board (approved by the owner, 17 Dec 2026)

Two photos for the About section ("The idea"), see `docs/PRODUCT.md` → About section.
Model: Nano Banana Pro only (2 credits each at 2K). Settings go in the command, never in the prompt.

## Style (from the owner's references, 17 Dec 2026)
- **Sasa** (`refs/style-sasa-screenshot.png`, guide only, never sent to Higgsfield): honest editorial photography, level and calm framing, room around the subject, muted natural colour, matte with fine grain, no people.
- **Candle mood** (`refs/mood-bottle-candles-row.png`, `refs/mood-bottle-candles-panelling.png`, sent as references): real phone-photo candlelight; thick layers of melted cream wax; dark green table, rough white plaster, dark oak panelling, oxblood leather; deep shadow with detail kept.
- Avoid: glossy AI look, heavy background blur, orange-and-teal colour, film-poster drama, faces, readable text or labels.

## T1 — candelabra (portrait 4:5) · 2 versions
References: both candle mood photos.

> A real, unretouched photograph taken at night in a small London wine bar. An old brass candelabra holding several tall cream taper candles, all burning, stands on a dark green wooden table. Years of melted cream wax have run down the candles and built up in thick drips over the candelabra's arms and base and onto the table. Behind it, a rough white limewashed wall meets dark oak panelling; the rest of the room falls away into deep shadow. The candle flames are the only light: warm pools of light with soft falloff, detail kept in the shadows. Level, straight-on view at table height, with space around the candelabra; calm and uncluttered. Natural, slightly muted colour, matte finish, fine grain, like a photo taken on a good phone. Match the mood, light and wax texture of the reference photos, but show a brass candelabra, not wine bottles. No people, no text, no labels, no logos.

## T3 — table for two (portrait 4:5) · 2 versions
References: both candle mood photos.

> A real, unretouched photograph taken at night in a small London wine bar. A small dark wooden bistro table set for two: one tall cream taper candle, burning, in a wine bottle thickly covered in years of melted cream wax; two glasses of red wine; bread on a small plate; two folded linen napkins. Two empty oxblood leather chairs face each other across the table. Behind it, dark oak wall panelling. The candle is the only light: a warm pool of light on the table, soft falloff, the room in deep shadow with detail kept. Seen from slightly above eye level at a gentle angle, with room around the table; calm and uncluttered. Natural, slightly muted colour, matte finish, fine grain, like a photo taken on a good phone. Match the mood, light and wax texture of the reference photos. No people, no hands, no text, no bottle labels, no logos.

## S1 — Georgian corner restaurant at dusk (landscape 3:2) · 2 versions
References: the row of bottle candles (for the candlelight seen inside).

> A real, unretouched photograph of a small restaurant on a quiet London street corner at blue hour. A Georgian shopfront painted deep bottle green, with tall small-paned windows glowing warm amber from within. Through the glass, tall cream taper candles burn on small tables, their wax dripping, and the dining room is softly lit. A plain painted fascia with no lettering, a black door, London stock brick above with sash windows, a dark pavement. The sky is deep blue, the street lamps are off or dim, and the windows are the warmest light in the picture. Straight-on, level, architectural framing with straight verticals and space around the building; calm and uncluttered. Natural, slightly muted colour, matte finish, fine grain. No people, no text, no signs, no logos.

## Plan
6 pictures, 12 credits. The owner picks one taper (T1 or T3) and one shopfront. Each run and its cost goes into a log here.

## Log
### Run 1 (17 Dec 2026): 6 pictures, 12 credits (1358.08 → 1346.08)
Nano Banana Pro, 2K. References uploaded: `81f340a2…` (row of bottle candles), `7b2d1393…` (bottle candles by panelling). Pictures in `out/`.
- `t1-a` (job 4b9413cc): seven tapers on a brass candelabra, white plaster and panelling, green table; wax mostly on the arms, candles look new.
- `t1-b` (job 27afe29b): five tapers, wax on the arms and base, plaster pillar, dried flowers on the table; the most phone-photo-like.
- `t3-a` (job 964730d6): table for two, oxblood leather chairs, the darkest and moodiest. The bottle label copies the reference ("NOI…"): it would need retouching.
- `t3-b` (job 0f46c239): the same scene, a little brighter and more styled; a bar shelf behind.
- `s1-a` (job 4a65ffe1): straight-on green front, very architectural; textured glass hides most of the room.
- `s1-b` (job 6fed4ab6): corner front at blue hour; tapers in bottles clearly visible in every window; an unlit street lamp.

### Run 2 (17 Dec 2026): the owner dropped the shopfront; T1 stays portrait and T3 becomes landscape (3:2) in the shopfront's slot
Run 1 looked too AI-generated (too perfect, impossible even light, too sharp, nothing lived-in). New prompts ask for a guest's quick phone snapshot: candles burnt to different heights, uneven wax, fast light falloff into near-black, night-mode noise, soft focus, signs of an evening in progress. Prompts: `prompts/t1v2.txt`, `prompts/t3v2.txt`. Same two references. 4 pictures, 8 credits.
Result (1346.08 → 1338.08 credits):
- `t1v2-a` (job 4e4c50b3): five tapers, plaster pillar and panelling, wax pooled at the base, a dried flower; much more like a phone photo, candles still fairly even.
- `t1v2-b` (job 39ee2873): tapers at different heights, one leaning, worn and chipped green table, wax spots, dried flowers; the most real.
- `t3v2-a` (job 7480bed5): a casual snapshot of the table just left, chairs pulled out, crumbs and napkins, a bar and front door in the background; labels unreadable. The most real, but the room is lit more widely than by one candle.
- `t3v2-b` (job f0c5c3af): closer, much darker, one chair; moodier but a little more cinematic.

### Run 3 (17 Dec 2026): owner feedback on Run 2, 4 pictures, 8 credits
T3: keep t3v2-a's direction, but no door or bar, focus on the table (a free crop, `out/t3v2-a-crop.png`, was also made). T1: one step back, candles all at different heights, much more wax at the bottom. Each uses the chosen Run 2 picture as the first reference (job ids 39ee2873 for T1, 7480bed5 for T3), plus the two mood photos. Prompts: `prompts/t1v3.txt`, `prompts/t3v3.txt`.
Result (1338.08 → 1330.08 credits):
- `t1v3-a` (job 240294e6): further back, seven tapers at clearly different heights, a big mound of wax spreading over the table, dried flowers, a leather chair edge and a wall socket.
- `t1v3-b` (job f2ed2b3e): almost the same framing as t1v2-b (did not step back), heights still similar; a larger wax pool at the base.
- `t3v3-a` (job 0dbfe341): table and two chairs against panelling; no door or bar; a sliver of plaster and a light switch at the right.
- `t3v3-b` (job b7c68c9a): slightly closer and warmer, the chair larger; a dark gap with faint wine bottles at the far right edge.

### Run 4 (17 Dec 2026): T1 from t1v3-b, 2 pictures, 4 credits
Owner: two steps further back so the candelabra looks smaller; wax dripping down the candles' sides (they looked clean); less pristine, like a phone in dim light, slightly blurry. First reference: t1v3-b (job f2ed2b3e), plus the two mood photos. Prompt: `prompts/t1v4.txt`.
Result (1330.08 → 1326.08 credits):
- `t1v4-a` (job 1da9d999): two steps back as asked, candelabra about a third of the height, softer and grainier; a bar shelf with bottles in the top-right corner. The candles' sides are still almost clean.
- `t1v4-b` (job e44c0f7f): wax now runs down the candles' sides, but the framing is again the same as t1v3-b (not further back).

### Run 5 (17 Dec 2026): edit of t1v4-a, 2 pictures, 4 credits
Owner: keep t1v4-a; the middle candle full length and clearly tallest; wax drips down every candle's side (t1v4-b as the guide); the bar shelf in the corner sunk into shadow. References: t1v4-a (job 1da9d999), t1v4-b (job e44c0f7f). Prompt: `prompts/t1v5.txt`.
Result (1326.08 → 1322.08 credits): both (`t1v5-a` job 2fab0cc9, `t1v5-b` job 92396422) have the tall middle candle and wax down every side, but both took t1v4-b's close framing instead of t1v4-a's distance. Lesson: when editing one picture, send only that picture; a second reference takes over the framing.

### Run 6 (17 Dec 2026): t1v5-a from further away, 2 pictures, 4 credits
Owner: use t1v5-a and redo the distance (two steps back). Only reference: t1v5-a (job 2fab0cc9). Prompt: `prompts/t1v6.txt`.
Result (1322.08 → 1318.08 credits): both stepped back with the tall middle candle and side drips kept.
- `t1v6-a` (job 02ae0499): candelabra about half the height, long stretch of green table, framed pictures on the walls, a leather banquette at the left; natural.
- `t1v6-b` (job 7626fcc3): a wider, slightly wide-angle view; the room is lit more evenly, which looks less like real candlelight.

### Run 7 (17 Dec 2026): t1v6-a with a whitewashed brick pillar, 2 pictures, 4 credits
Owner chose t1v6-a, but the plaster pillar looked AI-made; replaced with whitewashed old London brick (owner's choice). Only reference: t1v6-a (job 02ae0499). Prompt: `prompts/t1v7.txt`.
Result (1318.08 → 1314.08 credits): both kept the framing and candelabra exactly; only the pillar changed.
- `t1v7-a` (job eeafee2c): brick clearly visible under chalky white paint, two small chips showing red brick, more scuffed lower down.
- `t1v7-b` (job f7812350): the same, a slightly smoother whitewash with one chip.

### Run 8 (17 Dec 2026): plain limewash pillar, 2 pictures, 4 credits
Owner changed the pillar choice to plain, slightly uneven limewash. Only reference: t1v7-b (job f7812350). Prompt: `prompts/t1v8.txt`.
Result (1314.08 → 1310.08 credits):
- `t1v8-a` (job 02338497): went too far: the whole left side became one big limewashed wall (banquette, panelling and picture gone).
- `t1v8-b` (job 3f428715): as asked: the same room and framing, the pillar now plain uneven limewash with faint cracks and scuffs.

### Colour (17 Dec 2026): t1v8-b "but cooler", 0 credits
Owner chose t1v8-b, cooler. Done on this Mac with Core Image's white-balance filter (`tools/cool.swift <in> <out> <target K>`; 6500 = unchanged, lower = cooler): `out/t1v8-b-cool-light.png` (5600) and `out/t1v8-b-cool-strong.png` (4800).

### Run 9 (17 Dec 2026): t1v8-b in a cool tone, 2 pictures, 4 credits
Owner asked for a regeneration rather than the filter. Only reference: t1v8-b (job 3f428715). Prompt: `prompts/t1v9.txt`.
Result (1310.08 → 1306.08 credits): both kept the scene and framing exactly.
- `t1v9-a` (job f85de5bc): cool grey-white walls, slate shadows, a muted grey-green table; flames warm. Natural.
- `t1v9-b` (job 38c7583a): cooler still; the table turns teal and the walls bluer; closer to a colour grade.

### Colour (17 Dec 2026): t1v8-b in t1v5-a's colour grading, 0 credits
Owner: "t1v8 but in t1v5 colour grading". Done on this Mac (a colour transfer, so the picture stays exactly the same): `swift -O tools/match_colour.swift out/t1v8-b.png out/t1v5-a.png out/t1v8-b-v5colour.png 1.0` (the last number is the strength, 0–1).

### In the mockups (17 Dec 2026, not locked yet)
Owner: use t1v5-a (taper, portrait) and t3v3-b (table for two, landscape), with a light blur. Web copies: resized to 1600 / 1800 px, then `swift tools/blur.swift <in> <out.jpg> 2.5` (Gaussian blur; sigma 2.5 px, then 1.75 px after the owner asked for 30% less; the taper then 2.0 px, 15% more). Files: `web/about-taper.jpg`, `web/about-table.jpg`, uploaded to the About mockups canvas.
