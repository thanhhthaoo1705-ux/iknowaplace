# Site visuals: production tracker

Visuals for the 3D city and zone streets of the redesign, made with Higgsfield through its CLI.

**Budget:** 450 credits (owner raised it from 300 on 14 Dec 2026; from 200 to 300 on 13 Dec 2026, for three more strips on Central, East, North and South; earlier from 100 on 10 Dec 2026). Hard stop at 450.
**Rules:**
- Nano Banana Pro for images (2K, 16:9).
- Kling 4.0 Flash or Kling 4.0 for video, and ask before each clip.
- Check the cost before every run.
- Show the reference pictures and get approval before any run that uses references.

**Spent so far:** 368 credits.

**Tidied (25 Dec 2026):** draft pictures the site doesn't use (early `starts/`, `ends/`, `zones/`, `mockups/`, `signs/`, map and close-up rounds, replaced fronts) were removed to keep the repo lighter. The notes below still name them; find them in git history before the commit "Clean-up: remove unused design drafts".

## Direction (10 Dec 2026)
- **Style:** must suit both entry films (the letter's hand-drawn pop-up paper street and intro 2's stop-motion miniature) without copying the miniature look.
- **Zone streets:** each zone gets its own street, built from the architecture of its neighbourhoods:
  - Central: Soho Georgian townhouses
  - East: Shoreditch warehouses and railway arches
  - North: Islington and Camden terraces and canal
  - South: Borough and Brixton viaducts and market halls
  - West: Notting Hill stucco and mews
- **Rules for every zone street (owner, 10 Dec 2026):**
  - Venue fronts on **both** sides of the street, so places can sit left and right in the 3D street. No gardens, parks or rows of private front doors lining the street.
  - Show each area through its architecture, never its people or culture.
  - Blend the neighbourhoods where the zone's places are.
  - Use a landmark only if it is accurate.
  - No lettering; only silhouettes in the windows.

## Log

### Run 1: style directions (10 Dec 2026), 6 × 2 = 12 credits
These are text prompts only, with no references. Prompts are in `prompts/` and images in `mockups/`. Option 1 is a Soho street and option 2 is a Shoreditch street.

| Option | Style | Job id |
|---|---|---|
| A1 | Cut paper: lantern paper | cd41aaaa-ab3b-4085-bbf0-b7790455f70a |
| A2 | Cut paper: pop-up colour card | 22373371-f5fd-4bb6-bb45-d332d47b761c |
| B1 | Painted: gouache storybook | 079466cf-7b73-438c-952f-36386a954e36 |
| B2 | Painted: ink and watercolour | ed85d3dd-e4e7-45a3-88fa-0b301ca8633f |
| C1 | Modern 3D: soft clay render | 2d3bdc36-9016-4c52-883d-cabcabb12eaf |
| C2 | Modern 3D: low-poly graphic | 942657bb-53a7-4dc3-889b-c6e43e748e53 |

**Notes:**
- A2 has invented lettering ("COCKTUIL EAR", "PUB") despite the prompt; future prompts must repeat "blank signs".
- The owner picked **B1, gouache storybook** (10 Dec 2026).

### Run 2: zone streets in B1 (10 Dec 2026), 5 × 2 = 10 credits
Each run used the owner's chosen image (`mockups/B1.webp`) as the style reference. Images are in `zones/round-1/`.

| Zone | Architecture | Job id |
|---|---|---|
| Central | Soho Georgian townhouses | f853c1d5-75c1-47ec-a1b5-c575416f55d7 |
| East | Shoreditch warehouses and arches | 3130b2c1-93c8-4712-b7cf-b2498d0583fb |
| North | Islington terraces and canal | 52cc9839-55bf-41ad-8d4b-f8d4a084515a |
| South | Borough viaduct and market hall | c70446bf-5926-4a0c-896b-5b3dcc3442c5 |
| West | Notting Hill stucco and mews | 745e0458-c30a-4184-a1d3-f7ca4627717a |

**Notes:**
- Central has an A-board reading "WINE BAR".
- Central and West copy B1's end-of-street building.

**Owner feedback on round 1:**
- No people in the windows, only soft silhouettes (their crop, kept as `refs/window-silhouettes.png`).
- A canal at street level isn't believable.
- Each zone should be more distinctive.

### Run 3: zone streets, round 2 (10 Dec 2026), 5 × 2 = 10 credits
Each run used two references: `mockups/B1.webp` for the style (with a different composition) and `refs/window-silhouettes.png` for the windows. Prompts are in `prompts/zone-*.txt` and images in `zones/`.

| Zone | Signature | Job id |
|---|---|---|
| Central | Crooked Soho lane, church tower | 9454c923-a448-4500-a6f5-62bb85558c69 |
| East | Arches, train overhead, City towers | ac7fb723-b553-41e7-8b08-b4eb8db80ebe |
| North | Hampstead hill lane, ivy, heath trees | 87126f61-7e7e-4460-8d07-1dfdde0196a1 |
| South | Green iron rail bridge, market hall, Shard | 32743c04-9834-4440-bfad-67b0d2c79652 |
| West | Pastel mews, stucco crescent | 97422a04-79d2-4d73-b33a-d68360e0931d |

**Owner request after round 2:** check accuracy, because culture is sensitive. The owner chose to fix and lock **one zone at a time**, starting with Central.
- **Approach:** show each zone through its architecture, never its people or culture. Blend the neighbourhoods where the zone's places actually are. Use a landmark only if it is accurate.

### Run 4: Central, round 3 (10 Dec 2026), 2 × 2 = 4 credits
The same references as run 3. The prompt is in `prompts/zone-central-round-3.txt` and the images are in `zones/central-round-3/`.
- **Blend:** Soho, Clerkenwell, Marylebone and Covent Garden.
- **Landmark:** the BT Tower replaces the inaccurate church tower.

| Version | Job id | Notes |
|---|---|---|
| A | 5e61c8a8-1bd5-4f62-a479-a44f73efb3a6 | Pub has invented "PUB" lettering; the tower looks too close |
| B | 7bc35491-cf1c-4ec7-b5a9-81f8bd642402 | No lettering; tarmac street (true to most of Soho). Recommended |

**Locked:** Central = version B (owner, 10 Dec 2026). `zones/central.webp` is now this image.

### Run 5: East, round 3 (10 Dec 2026), 2 × 2 = 4 credits
The same references as run 3. The prompt is in `prompts/zone-east-round-3.txt` and the images are in `zones/east-round-3/`.
- **Blend:** Shoreditch, Hackney, Dalston and Spitalfields.
- **Removed:** the New York-style fire escapes.

| Version | Job id | Notes |
|---|---|---|
| A | c739a971-aaa2-4945-9524-921797963fee | Murals on side walls; true to the area. Recommended |
| B | 3c11b09d-8ee5-4114-90ce-f7437595fd3e | Mural painted over Georgian house fronts, which is unrealistic |

**Locked:** East = version A (owner, 10 Dec 2026). `zones/east.webp` is now this image.

### Run 6: North, round 3 (10 Dec 2026), 2 × 2 = 4 credits
The same references as run 3. The prompt is in `prompts/zone-north-round-3.txt` and the images are in `zones/north-round-3/`.
- **Blend:** mainly Islington, Canonbury, Highbury and Newington Green, with a hint of Hampstead.
- **Landmark:** the King's Cross gasholders.
- **Removed:** the canal and the weatherboarded houses.
- **Artistic licence (both versions):** the gasholders sit above wooded heights, which isn't where they are.

| Version | Job id | Notes |
|---|---|---|
| A | af3ace84-fb1f-4851-9fe8-1de6cc4dfa84 | Warm pub and shops. Recommended |
| B | bbef2556-804a-4c6c-9e81-0443f854f2c6 | Dimmer pub and shops; bare gasholder frames |

**Owner feedback on North round 3:** the green square left one side with no venue fronts. This led to the both-sides rule above.

### Run 7: North, round 4 (10 Dec 2026), 2 × 2 = 4 credits
The prompt is in `prompts/zone-north-round-4.txt` and the images are in `zones/north-round-4/`.
- **Street:** an Islington dining street (Upper Street, Camden Passage) with venue fronts on both sides.
- **Landmark:** the King's Cross gasholders on level ground.

| Version | Job id | Notes |
|---|---|---|
| A | fdb0f99c-e673-4df3-8340-5e0665dfd9b8 | Bare trees; one small sign has marks |
| B | 04fe815c-07a0-4095-8884-6626e8b38e2a | Painted fronts, leafy; gasholder group like the real "triplet". Recommended |

**Locked:** North = round 4, version B (owner, 10 Dec 2026). `zones/north.webp` is now this image.

### Run 8: South, round 4 (10 Dec 2026), 2 × 2 = 4 credits
The prompt is in `prompts/zone-south-round-4.txt` and the images are in `zones/south-round-4/`.
- **Blend:** weighted to Peckham, then Brixton and Borough.
- **Landmark:** the Shard (seen across South London).
- **Removed:** the cathedral and the string lights.

| Version | Job id | Notes |
|---|---|---|
| A | 0308ff38-7f62-4121-9041-b52b9983e8bb | Shard too close; one chalkboard stand |
| B | 030a2a29-8efb-426b-b793-23f39eb2176b | Bridge, arcade canopy, rooftop bar; Shard further back. Recommended |

**Locked:** South = round 4, version B (owner, 10 Dec 2026). `zones/south.webp` is now this image.

### Run 9: West, round 4 (10 Dec 2026), 2 × 2 = 4 credits
The prompt is in `prompts/zone-west-round-4.txt` and the images are in `zones/west-round-4/`.
- **Street:** in the style of Portobello Road and Westbourne Grove, blending Kensington, Notting Hill, Chelsea and Bayswater.
- **No landmark:** none would be visible from a street like this.
- **Removed:** the mews garage doors and the chalkboards.

| Version | Job id | Notes |
|---|---|---|
| A | 6a3e351a-2e9c-4d7d-9a4b-20d54f4c602f | Deep-coloured shopfronts, clear fronts on both sides. Recommended |
| B | 6a71d859-d145-49ae-bd77-3d894ef0663c | All-pastel; fewer fronts on the right; a plaque that may carry marks |

**Owner question on West round 4:** do colourful houses sit next to red brick and white stucco? Pastel next to white stucco is real (Notting Hill, Bayswater). The red-brick "Pont Street Dutch" block belongs to Chelsea and Knightsbridge, so the owner chose to drop it.

### Run 10: West, round 5 (10 Dec 2026), 2 × 2 = 4 credits
- **References:** `zones/west-round-4/A.webp` (to keep the composition) and `refs/window-silhouettes.png`.
- **Change:** the red-brick block is replaced with a cream stucco house.
- **Files:** the prompt is in `prompts/zone-west-round-5.txt` and the images are in `zones/west-round-5/`.

| Version | Job id | Notes |
|---|---|---|
| A | d513e0b0-1c8b-4585-9b4c-94311e1eedee | Rejected: painted "RESTAURANT" lettering |
| B | fdb44419-42db-4c79-8c2b-39bdd9d09bcb | No lettering. Recommended |

**Locked:** West = round 5, version A (owner, 10 Dec 2026), even though it has "RESTAURANT" painted on one shopfront. That lettering must not carry into the building fronts: their prompts keep every sign blank. `zones/west.webp` is now this image.

**All five zone streets are locked** (10 Dec 2026): Central B, East A, North B, South B, West A.

### Run 11: building-front test, Central (10 Dec 2026), 1 × 2 = 2 credits
A pilot "sticker" strip: a straight-on row of four Central venue fronts with blank signs and silhouette windows, cut into four pieces and stuck along both sides of the 3D street. The sky is made see-through in the browser. The locked `zones/central.webp` painting closes the end of the street.
- **References:** `zones/central.webp` (style and architecture) and `refs/window-silhouettes.png`.
- **Files:** the prompt is in `prompts/front-central-1.txt` and the strip is in `fronts/central-1.jpg`.

| Version | Job id | Notes |
|---|---|---|
| 1 | 74e3b1f2-f9a7-4c6a-8119-0424b509f99f | Works in the 3D street; with only four fronts, repeats are visible |

**Owner feedback on the test:** stop the rain, and the mirror road didn't read as a street. Painted streets now have a dry cobbled road, pavements and kerbs, and there's no rain. The owner asked for 11 different Central buildings, locked one zone at a time, and for a mix of lit and dark windows.

### Run 12: Central building fronts 2 and 3 (10 Dec 2026), 2 × 2 = 4 credits
- **References:** `zones/central.webp`, `refs/window-silhouettes.png` and `fronts/central-1.jpg` (for the flat front-on layout).
- **Files:** prompts are in `prompts/front-central-2.txt` and `prompts/front-central-3.txt`; strips are in `fronts/central-2.jpg` and `fronts/central-3.jpg`.
- **Lights:** the site switches off a random mix of windows when it loads each building, about half the upper windows. Shopfronts stay lit for places; some other shops are dark, as if closed.

| Strip | Buildings | Job id |
|---|---|---|
| 2 | Soho Georgian brown brick; cream Regency stucco with balconies; Tudor-revival timbered; Covent Garden yellow brick with bow window | ac9cd43c-f3bd-4b9e-8dda-a088233c0613 |
| 3 | Marylebone red brick and stone with Dutch gable; Clerkenwell yellow-brick workshop; Portland stone; grey-brick Italianate with oxblood shopfront | 3b13bb4f-d224-49e4-8eb1-37ee5ca0917c |

Central now has 12 buildings.

**Owner feedback:** 17 buildings per zone, and the dark windows looked choppy. Fix: the site now groups the panes of each window (and each bay or shopfront) so a whole window is on or off, fading smoothly. A closed shop goes dark as a whole. The owner raised the budget to 200 credits.

### Run 13: Central building fronts 4 (10 Dec 2026), 1 × 2 = 2 credits
- **Format:** 21:9, so five buildings fit at the right shape.
- **References:** the same as run 12.
- **Files:** the prompt is in `prompts/front-central-4.txt` and the strip is in `fronts/central-4.jpg`.

| Strip | Buildings | Job id |
|---|---|---|
| 4 | Soho stock brick with cast-iron shopfront; Seven Dials red brick with black shopfront; Marylebone terracotta mansion block; Clerkenwell polychrome warehouse with hoist; 1930s Art Deco faience | d65f83ec-9960-4725-ad68-8b03cc9c4a27 |

Central now has **17 buildings**, awaiting the owner's lock.

### Run 14: start-of-street paintings, round 1 (10 Dec 2026), 5 × 2 = 10 credits
The owner can now turn round in the 3D street, so each zone needs a painting for the start of the street that shares nothing with its end painting.
- **References:** that zone's locked end painting (style) and `refs/window-silhouettes.png`.
- **Files:** prompts are in `prompts/start-*-round-1.txt` and images are in `starts/round-1/`.

| Zone | Landmark | Job id | Notes |
|---|---|---|---|
| Central | Seven Dials sundial column | 0535c18a-65ef-4d73-9866-c4c4db6f3265 | Copies the end painting's buildings and layout; only the landmark changed |
| East | Christ Church Spitalfields | 6b5a403d-a099-4993-9b7d-f2d74cbd8da6 | Distinct: shuttered Georgian houses, cobbles. Recommended |
| North | St Pancras clock tower | 627659bf-0d9b-4c67-8a62-b51057d4d28c | Repeats the end's coloured shopfronts |
| South | Lambeth Town Hall clock tower | d46781ae-4c01-4fc7-a0d2-a6bab28e8b16 | Repeats the end's shopfronts |
| West | Trellick Tower | 2bd8a9cd-c5dd-4403-897d-d82cb32b889a | Repeats the end's shopfronts and lamp posts |

**Lesson:** giving the zone's own end painting as a reference makes the model copy it. Retries should use a style reference that isn't the zone's end painting.

### Run 15: start-of-street paintings, round 2 (10 Dec 2026), 4 × 2 = 8 credits
Redo of Central, North, South and West. East round 1 is kept.
- **References:** `starts/round-1/east.jpg` (style only; the prompt forbids copying its buildings or layout) and `refs/window-silhouettes.png`.
- **Files:** prompts are in `prompts/start-*-round-2.txt` and images are in `starts/round-2/`.

| Zone | Landmark | Job id | Notes |
|---|---|---|---|
| Central | Seven Dials sundial column | 82efb3f5-dd68-4e7d-b635-0a4830000091 | Nothing shared with the end. In the 3D street behind the start |
| North | St Pancras clock tower | ad23a39c-277d-4b89-9f03-c7d314e63561 | Nothing shared with the end |
| South | Lambeth Town Hall clock tower | 080980a6-bb44-4478-98fd-8ce419d21896 | Nothing shared with the end |
| West | Trellick Tower | e4f03776-8556-4721-87d7-6efaf286c85b | Nothing shared with the end |

**Note:** all four copied the East painting's layout (foreground shopfronts and sign positions), so the starts look alike across zones. Awaiting the owner's verdict.

### Run 16: start-of-street paintings, round 3 (10 Dec 2026), 3 × 2 = 6 credits
The owner asked for new street layouts for three starts. Central round 2 and East round 1 are kept.
- **References:** only `refs/window-silhouettes.png` (it carries the style but no street layout to copy). Each prompt describes its own layout.
- **Files:** prompts are in `prompts/start-*-round-3.txt` and images are in `starts/round-3/`.

| Zone | Layout | Job id | Notes |
|---|---|---|---|
| North | Street curves left; St Pancras clock tower over the right-hand roofs | 0d64152d-6aad-43cd-9637-22bd623247c6 | Distinct layout |
| South | Wide street opening onto a crossroads; Lambeth Town Hall on the left corner | 27eafe25-a548-4b06-91ae-4b4a341396df | Distinct layout; true to the corner site |
| West | Street bends right; Trellick Tower over the right-hand roofs | 610cf7ec-af86-491f-ad74-bd9b34fe6821 | Distinct layout; two teal/green shopfronts slipped in |

### Run 17: hanging sign designs (10 Dec 2026), 2 × 2 = 4 credits
The owner disliked the code-drawn signs and four CSS mockups, and asked for Higgsfield. Each sheet shows six blank sign designs on wrought-iron brackets; the site letters the names onto the chosen design.
- **References:** `zones/central.webp` and `refs/window-silhouettes.png`.
- **Files:** prompts are in `prompts/signs-sheet-*.txt` and images are in `signs/`.

| Sheet | Designs | Job id |
|---|---|---|
| 1 · classic | 1 shield, 2 swallowtail (came out ragged), 3 arched top, 4 oval in a ring, 5 under a lantern, 6 iron crest | 0f4b52c8-fe96-4fcf-a6ef-25a05496f49d |
| 2 · unusual | 7 chamfered wood, 8 riveted tin, 9 gilded frame, 10 brass plaque with iron fringe, 11 fabric banner, 12 plank on chains | b63f43f3-fd95-4d14-846d-6f926e927f1d |

All faces are blank, as asked.

**Picked (10 Dec 2026): design 5, the board under a lantern.** It is used as the one sign for every zone, so it reads as an iknowaplace sign anywhere in London. The sign is cut from sheet 1 (`signs/sign-lantern.png`, no new credits). The site keys out the navy background, mirrors the art for the other side of the street, and letters the name, neighbourhood and Insider's pick onto the board. The lantern glows softly and brightens when you point at the place.

### Run 18: modern sign sheet (10 Dec 2026), 2 credits
After seeing the lantern sign in the street, the owner wanted something that feels like London in 2026, not 1026.
- **References:** `zones/central.webp` and `refs/window-silhouettes.png`.
- **Files:** the prompt is `prompts/signs-sheet-3-modern.txt` and the image is `signs/sheet-3-modern.jpg`.
- **Job id:** 74fda599-4ca2-4c09-964f-e08c5c0db11c
- **Designs:** 13 oxblood board with a brass edge, 14 black disc, 15 glowing lightbox, 16 tall green blade, 17 pale oak panel on a bar, 18 black panel in a neon outline. All are on flat black steel brackets with blank faces.

### Run 19: sign sheet for all streets (10 Dec 2026), 2 credits
The owner wanted a modern sign that fits every iknowaplace street, using the street pictures as references.
- **References:** the 5 zone paintings `zones/{central,east,north,south,west}.webp` and `fronts/central-1.jpg`. Six references were accepted.
- **Files:** the prompt is `prompts/signs-sheet-4-all-streets.txt` and the image is `signs/sheet-4-all-streets.jpg`.
- **Job id:** c5514f0d-277c-4880-a933-f5f996a1a46b
- **Designs (8 came back):**
  - top row: 19 green box with a backlit halo, 20 glowing round disc in a brass rim, 21 brass pennant (an odd notch at the bottom), 22 copper pennant
  - bottom row: 23 copper lantern box (no bracket), 24 arched black frame with glowing cream glass, 25 fluted-glass lightbox (no bracket), 26 fluted-glass lightbox on a bar

### Run 20: painterly building-front test, Central (12 Dec 2026), 2 credits
The owner judged the street's flat comic-style fronts, and a code-built 3D test street, short of the Higgsfield painting ("this is the only acceptable quality"). The cause of the flat look was the old prompt ("flat stage-flat elevation") and the flat-style window-silhouette reference. This test used only the painting as reference and asked for its brushwork.
- **Reference:** `zones/central.webp` only.
- **Files:** the prompt is `prompts/front-central-painterly-a.txt` and the image is `fronts/painterly/central-a.jpg`.
- **Job id:** 2be873ac-69ff-4750-87a2-e6330552b709
- **Result:** painterly brick, stucco and glowing sash windows with pendant lamps, much closer to the painting. Five buildings came back; the two narrow red ones in the middle are used as one plot.

### Run 21: painterly building fronts B, C and D, Central (12 Dec 2026), 6 credits
The owner approved the painterly test strip and asked for 17 different houses on the street. These three strips add 13 more (4 + 4 + 5), each a different London building type, mixing homes with restaurants, wine bars, cocktail bars and pubs.
- **Reference:** `zones/central.webp` only.
- **Files:** prompts `prompts/front-central-painterly-b.txt`, `-c.txt`, `-d.txt`; images `fronts/painterly/central-b.jpg`, `-c.jpg`, `-d.jpg`.
- **Job ids:** d00659e0-3451-45eb-9b3c-9fc7534f1e1e (B), 81736a7a-a3e7-49a1-905e-b00b00755e2a (C), 617aaee8-0659-4f7f-896e-ec3771a9926d (D).
- **Result:** good variety and quality; a little cleaner than strip A's brushwork. Higgsfield still painted railings and steps on the homes, and strip D has "COCKTAIL BAR" on a window. In post, the painted railings are replaced by a dark basement-well fade (3D railings stand in front), the lettering is painted out, and strip B is shifted down 100 px so its pavement lines up.

### Run 22: people to silhouettes on the four Central strips (12 Dec 2026), 8 credits
The owner asked to remove the detailed diners from the windows and keep only their shadows. An automatic (code) attempt could not tell people from glazing bars and furniture and was discarded. This run edited each cleaned strip with Nano Banana Pro.
- **References:** each strip's own cleaned copy (painted railings already replaced by the basement fade).
- **Files:** prompt `prompts/front-central-people-to-shadows.txt`; images `fronts/painterly/central-a-silhouettes.jpg` to `-d-silhouettes.jpg`.
- **Job ids:** 58eaccc1-0545-4d67-867d-bf7d876b63bb (A), 802b2c68-1f88-4288-bbef-c4f6998523e7 (B), f741bc0e-173b-42af-8705-b53071d3db31 (C), c0482e6d-a358-4ff9-bf81-bbc63ece380f (D).
- **Result:** soft, featureless figures against the warm glass; candles, lamps and tables kept. The edit stretched each image about 0.8–1.2% sideways (0.2–0.4% down); this was scaled back so house edges and doors line up within 1–3 px.

### Run 23: contemporary sign sheet (12 Dec 2026), 2 credits
The owner asked for a contemporary sign that fits every zone street.
- **References:** `zones/central.webp` and the Central strip C front (for style and light).
- **Files:** prompt `signs/signs-sheet-6-contemporary.txt`; image `signs/sheet-6-contemporary.jpg`.
- **Job id:** a3d43bf4-90aa-4562-b671-db456ed0e51a
- **Designs (8 came back):** matt steel blade, halo-lit black disc, frosted acrylic pill, brushed brass, smoked glass with a light-line edge, perforated green steel, green and cream colour-block, opal lightbox.
- **Result:** none chosen. The owner then picked a square dark board with a pale frame on an iron wall bracket, with white lettering. It is built in 3D in code (no credits); Insider's picks get a gold version.

### Run 24: painterly building-front test, East (12 Dec 2026), 2 credits
The first East strip, made the way Run 20 made Central's. Diners were asked for as soft, featureless shadow shapes from the start (to avoid a Run 22-style fix pass), and railings, steps, basement wells, string lights and murals were ruled out so nothing needs painting out.
- **Reference:** `zones/east.webp` only.
- **Files:** the prompt is `prompts/front-east-painterly-a.txt` and the image is `fronts/painterly/east-a.jpg`.
- **Job id:** b40ee02b-dd76-4a0f-9a50-929d2e3f6d4b
- **Buildings (left to right):** Spitalfields Georgian weavers' house with shutters and a wine bar; two converted railway arches under a low brick viaduct (one plot); four-storey brick warehouse with a loading-door stack and hoist beam, restaurant below; yellow stock-brick Hackney building with an oxblood pub front.
- **Result:** no lettering, murals, railings or people in the street; diners are soft dark shapes; straight pavement along the bottom. The arches read clearly as East. The weavers' house has dormers rather than a long row of attic weavers' windows. The thin post at the far left is a drainpipe. Awaiting the owner's verdict.

### Run 25: painterly building fronts B, C and D, East (12 Dec 2026), 6 credits
The owner approved strip A and these three add 13 more buildings (4 + 4 + 5), giving East 17. Same recipe as Run 24; strip D is 21:9 to fit five.
- **Reference:** `zones/east.webp` only.
- **Files:** prompts `prompts/front-east-painterly-b.txt`, `-c.txt`, `-d.txt`; images `fronts/painterly/east-b.jpg`, `-c.jpg`, `-d.jpg`.
- **Job ids:** 3c96db8e-4ac3-4739-a31a-b7b5129ddefc (B), 664efaee-34a3-4652-9d35-247f7f7cce11 (C), d61f8099-3e19-4b82-998f-c3d73565a5ea (D).
- **B:** green bow-front cocktail bar; polychrome-brick workshop and restaurant; cast-iron showroom restaurant on two floors; brick terraced home.
- **C:** Dalston parade wine bar; former chapel restaurant with pediment; low cocktail bar; banded model dwellings with a closed shop (a sliver of a fifth front at the right edge).
- **D:** two arches (wine bar, closed); brewery with a tall chimney behind; narrow black house with a cocktail bar; corner pub; dark-grey warehouse with shuttered loading bays, unlit.
- **Result:** diners are soft shadow shapes in all three, so no silhouette pass is needed. Still to fix in post: the home in B has painted railings and steps (replace with the basement-well fade, as on Central), and D has "COCKTAIL BAR" on a window (paint out). D's corner pub came out in brick rather than brown glazed tiles.
- **Post (no credits, owner approved all three strips, 12 Dec 2026):** `prototypes/central-street/tools/clean_east.py` removes B's painted railing bars (filled sideways from the wall, so the sill and brick courses survive) and fades the wall into a dark basement well below the sill, paints out D's lettering, adds sky above D to bring it to 1536 px at the same pixel scale, and shifts every strip so the foot of the buildings sits at y = 1470 like Central's. Results: `prototypes/central-street/assets/fronts/east-a.png` to `east-d.png`.

### Run 26: painted sky test, East (13 Dec 2026), 2 credits
The owner chose a painted sky per zone, each with its own mood (Central: amber city glow and a crescent; North: clear, many stars, full moon; East: low clouds lit warm from below; South: an apricot band at the horizon; West: violet and lilac). East is the test.
- **Reference:** `zones/east.webp` only (same hand and palette as the street's end painting).
- **Files:** prompt `prompts/sky-east-a.txt`; image `skies/east-a.jpg` (21:9, 3168 × 1344).
- **Job id:** d779cc45-ddcd-4173-b4a0-a52e57869b6c
- **Result:** inky indigo sky with soft amber-lit clouds and a few stars, no moon, in the street's brushwork. The bottom fifth repeats the reference's road and pavements.
- **Outcome:** not used. The owner chose to build the five zone skies in code instead (free, and they stay smooth as you walk); see `ZONE_SKIES` in `prototypes/central-street/journey-template.html`.

### Run 27: painterly building fronts A to D, North (13 Dec 2026), 4 × 2 = 8 credits
North's 17 buildings, made the same way as East's (Runs 24–25). The prompts also follow the street recipe in `prototypes/central-street/README.md`: straight joins and stepped roofs between plots, flat framed windows in plain wall, most upper windows lit, doors at pavement level, and no bow or bay windows.
- **Reference:** `zones/north.webp` only.
- **Files:** prompts `prompts/front-north-painterly-a.txt` to `-d.txt`; images `fronts/painterly/north-a.jpg` to `-d.jpg` (A–C 16:9, D 21:9).
- **Job ids:** 2a5c95b8-25f8-4f5f-8245-e23e0aab7ed6 (A), 516d9910-4aaa-42d9-b641-102cbeda94e9 (B), 4f1d97f6-db0f-4711-86da-7786f3d45188 (C), 692a4a2c-6d34-4d39-ae07-0aa11b9bd47f (D).
- **A:** Upper Street brick house with a navy wine bar front (and a narrow pale stucco ground floor at its left); oxblood restaurant front under a lower brick house; cream stucco pub with pilasters and a bottle-green front; brick house with an ochre cocktail bar front.
- **B:** long yellow-brick King's Cross goods-yard building with four tall arched windows and a door in the last arch; pale stucco Camden house with a teal front; red-brick Hampstead house with a curved Dutch gable and an oxblood front; brick house with a bottle-green front.
- **C:** Stoke Newington parade with banded brick and a navy front; grey stucco Georgian house with a fanlit front door and a small ochre shop; red-brick Highbury corner pub with stone quoins and a dark green front; tall brown-brick Newington Green house with an oxblood front.
- **D:** sage stucco Camden house with a teal front; red-brick building with four arched ground-floor windows (a glowing cocktail bar); narrow brick house with a dark closed shop; brick pub with an oxblood front; yellow-brick corner building with flats and a closed, dark shop.
- **Result:** plain flat navy sky, no lettering, railings, steps or wells, and diners only as soft shadow shapes, so no fix pass is needed. To handle in post (no credits): D's corner building also shows its side receding in perspective (cut it off at the corner); D's arched building has three small painted grilles in its plinth (left as paint). Awaiting the owner's verdict.

### Run 28: North strip B redone (13 Dec 2026), 2 credits
The owner asked for B again, because its Dutch-gabled house nearly repeats the one in Central's strip B. The goods yard stays, and three more clearly North fronts replace the rest.
- **Reference:** `zones/north.webp` only.
- **Files:** prompt `prompts/front-north-painterly-b2.txt`; image `fronts/painterly/north-b2.jpg`.
- **Job id:** 1ca732ac-d928-4745-b51e-5fb55b87af93
- **B2:** yellow-brick King's Cross goods-yard building with arched windows over a navy wine bar front; Hampstead red-brick house with a red clay tile-hung gable and white casements, bottle-green front; yellow-brick coal-yard building with black cast-iron columns and a deep glazed entrance at street level (cocktail bar); Islington pale stucco house with a pilastered Georgian doorcase flush in the wall beside an oxblood restaurant front.
- **Result:** clean, as in Run 27 (plain sky, no lettering, railings or steps, soft shadow diners). The goods yard has a shopfront this time, not the first B's full-height arches.
- **Post (no credits, owner approved, 13 Dec 2026):** the owner chose to use all five strips (A, B, B2, C, D: 20 buildings), skipping B's Dutch-gabled house in the street. `prototypes/central-street/tools/clean_north.py` only lines the strips up (foot of the buildings at y = 1470; extra sky on D); nothing needed painting out. Strip D stops at the corner of its last building (x = 2908), so the side wall painted in perspective is not used. Results: `prototypes/central-street/assets/fronts/north-a.png` to `north-d.png` and `north-b2.png`.

### Run 29: painterly building fronts A to D, South (13 Dec 2026), 4 × 2 = 8 credits
South's 17 buildings, made the same way as North's (Run 27), each based on a real South London street or landmark. The owner's rules for South: a building type that really stands in South London may appear even if another zone has one (so railway arches are in), and a few first-floor **bay windows** are allowed, on homes and closed shops only (no sign next to them), to be built as real 3D boxes later rather than left as flat paint.
- **Reference:** `zones/south.webp` only.
- **Files:** prompts `prompts/front-south-painterly-a.txt` to `-d.txt`; images `fronts/painterly/south-a.jpg` to `-d.jpg` (A–C 16:9, D 21:9).
- **Job ids:** 60e05f98-ec58-43d1-a244-2b6e6c7742de (A), 71f19a08-1562-4cc0-b3fb-e0c1a2c47649 (B), 7002682e-c673-4fb4-85a0-96d3b6d51060 (C), f7fd564a-cf6d-4ce2-a3b5-a34c60fd962e (D).
- **A:** Brixton red-brick parade with a pointed stone-trimmed gable and a teal restaurant front (a sliver of another front at the left edge); green cast-iron and glass market arcade entrance with a glowing passage (wine bar); pale stone house with a plum cocktail bar front; Clapham pub in red brick and stone with arched windows, a balustraded parapet and a navy front.
- **B:** red-brick Peckham factory with wide iron-framed windows and a restaurant across the ground floor; Rye Lane parade with a shaped gable and an ochre wine bar front; low gabled shop with a bottle-green front (came out dark, so it is used as a closed shop); Battersea gabled parade with a first-floor **bay** and a closed navy shop.
- **C:** soot-dark Borough High Street building with a glowing carriage arch to an inn yard between two oxblood wine bar fronts; pale stone hop merchant's building with carved hops and an ochre restaurant front; yellow-brick Bermondsey Street warehouse with a stack of loading doors and a teal cocktail bar front; yellow-brick home with red arches and a first-floor **bay**.
- **D:** gabled red-brick parade with a first-floor **bay** and a closed oxblood shop (a sliver at the left edge); two converted railway arches (teal and bottle green, both lit); brown-brick terraced home; red-brick Camberwell building with a plum restaurant front; pale stone house with a closed navy shop.
- **Result:** plain flat navy sky, no lettering or railings, diners only as soft shadow shapes. To fix in post (no credits): C's inn-yard cobbles spill onto the pavement below the arch; D's terraced home has one small step and a pavement grate. Awaiting the owner's verdict.

### Run 30: South strip C redone (13 Dec 2026), 2 × 2 = 4 credits
The owner asked for C again: the two oxblood fronts squeezed against the carriage arch read as part of it (as if the arch were glazed), and the right-hand one was too narrow to be a shop.
- **C2 (not used):** an edit of `south-c.jpg` (used as the reference) asking to change only that ground floor. Prompt `prompts/front-south-painterly-c2.txt`; image `fronts/painterly/south-c2.jpg`; job id 2b88a55c-52b2-4ff2-be51-698f6d83116b. The model kept the arch almost as it was (it only dropped the right-hand shop) and recoloured the hop building's front. Lesson: an edit of a whole strip keeps too much; a fresh generation with a clearer prompt works better.
- **C3:** a fresh generation from `zones/south.webp`, with the first building's ground floor spelled out (one wide wine bar, a plain brick pier, then an open archway with no glass, doors or shopfront). Prompt `prompts/front-south-painterly-c3.txt`; image `fronts/painterly/south-c3.jpg`; job id 3b1866da-2c6d-4d4a-9bb6-34228b3db936.
- **C3 result:** five fronts, not four: the soot-dark Borough building (wide oxblood wine bar, brick pier, glowing open carriage arch, unbroken pavement); the pale stone hop building with a frieze of carved hops and a dark restaurant front; the yellow-brick Bermondsey warehouse with its stack of loading doors and a navy cocktail bar front; an extra yellow-brick house with an ochre front with arched glazing (lit); and the yellow-brick house with the first-floor **bay** over a closed bottle-green shop. Clean: flat sky, no lettering, no steps.

### Run 31: painterly building fronts A to E, West (13 Dec 2026), 5 × 2 = 10 credits
West's buildings, made the same way as South's (Run 29), each based on a real West London street. The owner asked for a fifth strip (E: Chelsea, Holland Park, Richmond), as on North. Two bay windows, both on a home or over a closed shop, to be built in 3D later.
- **Reference:** `zones/west.webp` only.
- **Files:** prompts `prompts/front-west-painterly-a.txt` to `-e.txt`; images `fronts/painterly/west-a.jpg` to `-e.jpg` (A, B, C, E 16:9; D 21:9).
- **Job ids:** 4a66a72e-4fe7-4c05-9db4-6dc1afab6e8f (A), 5936b895-15b7-40a7-a709-26adee2f3e6d (B), 9c8d72a8-30c0-434d-9a7a-9eafd5bcb9d6 (C), 413c7cf0-ec87-4315-a9bd-375579f0ad7e (D), f04c6474-704d-4578-9736-a9813ed36dd3 (E).
- **A:** pink Portobello house (navy restaurant), mint house (bottle-green wine bar), lemon house (teal cocktail bar), cream Notting Hill corner pub with a heavy cornice and quoins (oxblood front).
- **B:** white stucco Westbourne Grove Italianate with a balustraded parapet (plum restaurant); lilac Notting Hill home with a ground-floor **bay**; brown-brick Georgian house (ochre wine bar); red-brick King's Road building with terracotta panels (navy cocktail bar).
- **C:** cream mews house (teal restaurant), pale blue mews home with timber stable doors, sage mews house (bottle-green wine bar), tall white stucco terrace house (ochre restaurant).
- **D:** white-trimmed red-brick Hammersmith pub (bottle green), Fulham Road parade with a balustrade (plum cocktail bar), white stucco Earl's Court house with a first-floor **bay** over a closed navy shop, powder-blue house (teal restaurant), brown-brick and stucco Shepherd's Bush pub (oxblood).
- **E:** red-brick Chelsea corner pub with a curved Dutch gable (bottle green, its corner side shows), white stucco Holland Park building (navy restaurant), peach Chelsea house (teal cocktail bar), brown-brick Richmond Georgian house (plum wine bar).
- **Result:** plain flat navy sky, no railings, diners only as soft shadow shapes. To fix in post (no credits): C has "WINE BAR" lettered on the sage house's fascia; B's lilac home has a small step under its door.

### Run 32: West strips F and G, West's grand buildings (13 Dec 2026), 2 × 2 = 4 credits
The owner asked for two more strips covering West's most iconic grand buildings, Belgravia included (Belgravia is Central + West). Real building types only, no named businesses (no Harrods or Bibendum).
- **Reference:** `zones/west.webp` only. **Files:** prompts `prompts/front-west-painterly-f.txt`, `-g.txt`; images `fronts/painterly/west-f.jpg`, `-g.jpg` (16:9).
- **Job ids:** b5e7c050-7565-4fd1-af58-43beb0c73990 (F), 3b3367c9-21bc-4349-b681-7520f4b490e1 (G).
- **F:** cream Eaton Square house with a Doric colonnade over a navy restaurant and a balustraded balcony; red terracotta Knightsbridge building with a copper-domed turret and a corner oriel (plum cocktail bar); white Chester Square home with a columned porch and balconies; cream Motcomb Street building with arched windows and two fronts (ochre, bottle green); a sliver of oxblood at the right edge.
- **G:** white Holland Park villa (bottle-green wine bar, porch); red-brick Queen Anne mansion block with a shaped gable and an oriel (ochre restaurant); brown-brick Cheyne Walk home with an iron balcony and shutters; white Lancaster Gate building with Corinthian columns (oxblood restaurant), cut off at the right edge.
- **Problems:** G has lettering on three fascias ("WINE BAR", "RESTAURANT" twice), street-level railings in front of the Cheyne Walk house, and steps under two doors. F has a small step under the Chester Square door. Awaiting the owner's verdict.

### Run 33: West strips C, E, F, G redone for accuracy (13 Dec 2026), 4 × 2 = 8 credits
The owner pointed out that Belgravia's grand houses are homes, not restaurants, and asked to redo every flagged strip (cap 12 credits; 4 kept back). New rule for West: **grand houses appear as homes; places go only where places really trade** (shopping streets, hotels, mews pubs). Prompts also now ask for blank fascias, no bay or oriel windows, and nothing on the pavement.
- **Reference:** `zones/west.webp` only. **Files:** prompts `prompts/front-west-painterly-c2.txt`, `-e2`, `-f2`, `-g2`; images `fronts/painterly/west-c2.jpg` etc. (16:9).
- **Job ids:** 7407b29b-321a-475e-9eab-901b89e5990c (C2), 3b529df3-87cb-4968-aa5d-b50d8828701e (E2), 2e1da7aa-a110-46ae-86ac-86badfa5c1c6 (F2), 967204eb-4788-4157-86d6-8a824314827d (G2).
- **C2:** cream mews home with stable doors, pale blue mews pub (bottle green), sage mews home with carriage doors; the white Old Brompton Road building runs off the top and right edges (no roofline), so it can't be used.
- **E2:** red-brick King's Road corner pub (bottle green, no gable), white Holland Park Avenue building (navy restaurant), peach King's Road building (teal cocktail bar), brown-brick Richmond Georgian (plum wine bar). Clean.
- **F2:** cream Eaton Square home with a Doric porch, terracotta Brompton Road building with a copper dome (still has its corner oriel; plum cocktail bar), cream Elizabeth Street building (navy restaurant), cream Motcomb Street building (bottle-green wine bar). Small step under the Eaton Square door.
- **G2:** cream Holland Park villa home with a porch, white Lancaster Gate hotel with Corinthian columns (oxblood restaurant), brown-brick Cheyne Walk home with a first-floor iron balcony, red-brick Kensington High Street building (ochre restaurant). The Cheyne Walk house still has short basement railings at street level and steps under two doors.
- No lettering on any of the four.

### Run 34: West terraces of homes (13 Dec 2026), 2 × 2 = 4 credits (the last of the 12 the owner set for Runs 33–34)
The owner noticed no two homes stood side by side, while Belgravia's (and Notting Hill's) homes come in matching terraces. Two strips of homes only, no shopfronts.
- **Reference:** `zones/west.webp` only. **Files:** prompts `prompts/front-west-painterly-h.txt`, `-i.txt`; images `fronts/painterly/west-h.jpg`, `-i.jpg` (16:9).
- **Job ids:** 687fe222-15f5-452c-b150-edfb081e232d (H), 8efccb5d-8330-44d4-819a-591dfdb3b66d (I).
- **H:** an Eaton Square terrace of matching cream stucco homes: Doric porches with black doors, a continuous balustraded first-floor balcony, pedimented windows, one shared cornice and balustraded parapet. The right-hand house is cut at the frame edge.
- **I:** a Notting Hill terrace of four pastel homes (pink, powder blue, lemon, mint) with paired columned porches, coloured doors and a shared cornice.
- **To fix in post:** low steps under the porches on both strips.

### Run 35: three more Central strips E, F, G (13 Dec 2026), 3 × 2 = 6 credits
The owner raised the budget to 300 and asked for three more strips (12 more buildings) on Central, East, North and South, so each building repeats less along the street; Central first as a check. West's lessons applied: places only where places really trade, homes in matching terraces, nothing on the pavement, no bays or oriels.
- **Reference:** `zones/central.webp` only. **Files:** prompts `prompts/front-central-painterly-e.txt`, `-f`, `-g`; images `fronts/painterly/central-e.jpg`, `-f`, `-g` (16:9).
- **Job ids:** 1231ecf9-5257-4c7a-9053-a58ff9d72836 (E), e0c6267e-befa-4c9a-a13e-672281f1efac (F), 4f08047c-e7ad-425c-9a63-79dd8be4d628 (G).
- **E, Covent Garden:** yellow-brick Neal Street warehouse (navy restaurant); dark-brick Floral Street house (teal wine bar); red-brick Maiden Lane building (oxblood restaurant); grey-painted Monmouth Street house (bottle-green cocktail bar).
- **F, Marylebone and Fitzrovia:** red-brick and terracotta mansion block (plum restaurant); brown-brick Charlotte Street house (bottle-green restaurant); red-brick Fitzrovia pub with a carved dark timber front; cream Marylebone Lane house (ochre wine bar).
- **G, homes:** a matching Bloomsbury terrace of four brown-brick Georgian townhouses with fanlit doors in stone doorcases, flush with the pavement.
- No lettering, steps or railings on any of the three.

### Run 36: three more strips each for East, North and South (13 Dec 2026), 9 × 2 = 18 credits
Same brief as Run 35, after the owner saw Central's.
- **References:** each zone's own painting only (`zones/east.webp`, `zones/north.webp`, `zones/south.webp`). **Files:** prompts `prompts/front-<zone>-painterly-e.txt`, `-f`, `-g`; images `fronts/painterly/<zone>-e.jpg`, `-f`, `-g` (16:9).
- **Job ids:** East 6a6649e5-ad2d-4433-8996-3699a7049b0e (E), 94bc8aff-695a-446b-9948-aa32e06e11b2 (F), 9e5a5201-6d40-4f17-af7d-8b1654f3dbb5 (G); North f843cbd6-70f2-49cc-983b-edf395619d6d (E), 8d9ad581-1d01-4054-b926-75d51a86167d (F), cd871554-c26e-4be7-a48a-ddf1d2e25507 (G); South b50ec248-a39d-4d5d-b87d-7e615889d518 (E), 01f6c02c-2a99-4277-b02a-1ff35dd45a2d (F), 99d26bc3-6b6f-49ff-9fc2-a300bd795f83 (G).
- **East E:** four Columbia Road shop houses (navy, bottle green, ochre, plum, all lit). **F:** red-brick printing works (teal), dark Redchurch Street house (black front), Hoxton Square house (oxblood), yellow-brick Broadway Market building (bottle green). **G:** a terrace of yellow-brick workers' cottages with navy, oxblood, green and black doors.
- **North E:** cream stucco Primrose Hill building (teal), Camden Passage house (plum), red-brick Highgate house (oxblood), Flask Walk building (bottle green). **F:** Kentish Town pub with arched windows (navy), canal warehouse with loading doors (ochre), pale stone former bank (teal), Exmouth Market building (plum). **G:** a Barnsbury terrace with white stucco ground floors and yellow brick above, black doors.
- **South E:** brown-brick Bermondsey Street house (teal front, unlit), red-brick leather warehouse with arched windows (navy), stucco-trimmed Borough building (bottle green), yellow-brick Southwark building (ochre, unlit). **F:** white-painted Clapham house (ochre, unlit), gabled red-brick Peckham building (plum), brown-brick Greenwich house (navy, unlit), stucco-trimmed Camberwell pub (oxblood). **G:** a terrace of red-brick Brixton houses with ground-floor bays under slate roofs; low front-garden walls with piers stand at the pavement.
- Four South fronts came back unlit; they can serve as closed shops (never places). No lettering on any of the nine.


### Run 37: Anywhere in London end and start paintings (13 Dec 2026), 2 × 2 = 4 credits
The Anywhere street runs West → South → East → North → Central, so you walk across London towards Big Ben (owner's choice). Two new paintings, both with the Anywhere sky (deep navy, faint orange city glow).
- **Reference:** only `refs/window-silhouettes.png` (the Run 16 approach: style without a street to copy).
- **Files:** prompts `prompts/end-anywhere-bigben-round-1.txt` and `prompts/start-anywhere-west-round-1.txt`; images in `ends/anywhere/` and `starts/anywhere/`.

| Painting | Landmark | Job id | Notes |
|---|---|---|---|
| End | Elizabeth Tower (Big Ben) over a Georgian Westminster street | 0f01079a-eb71-4a29-948f-a337caa46a33 | Good. Clock numerals and one lettered fascia to paint out. Owner then asked to add the London Eye |
| Start | Royal Albert Hall at the end of a South Kensington street of red-brick mansion blocks | f4ef4a54-474b-4f66-92b0-eb866a0f6fa4 | Good. Road looks wet: dry it in clean-up (no rain or puddles) |

### Run 38: Anywhere ends redone with the landmark close up (13 Dec 2026), 2 × 2 = 4 credits
In the 3D street the backdrop hangs far down the road, so a small landmark reads as tiny. The owner asked for Big Ben and the Royal Albert Hall to be bigger, and for the London Eye beside Big Ben. Each prompt now puts the landmark just beyond the end of a short street, filling most of the picture. Reference: only `refs/window-silhouettes.png`.
- **Files:** `prompts/end-anywhere-bigben-round-2.txt`, `prompts/start-anywhere-west-round-2.txt`; images `ends/anywhere/bigben-round-2.jpg`, `starts/anywhere/west-albert-hall-round-2.jpg`.

| Painting | Job id | Notes |
|---|---|---|
| End: Big Ben close up, London Eye to its left across the river | 49c8c631-08cb-4b39-8398-640fa75361fd | Tower fills the height (tip of the spire cropped); Eye true to the view from Great George Street. Roman numerals and coloured shopfronts slipped in. Flatter, more poster-like brushwork than round 1 |
| Start: Royal Albert Hall close up at the end of a red-brick street | fe59e65e-2466-4deb-ab6f-84d0270972a0 | Hall fills most of the frame; dry cobbles. Slightly cleaner brushwork than the zone paintings |

### Run 39: Big Ben end, round 3 (13 Dec 2026), 2 credits
Owner locked the Albert Hall round 2 start and asked for one more Big Ben: the whole spire in frame and round 1's thicker gouache brushwork.
- **References:** `ends/anywhere/bigben-round-2.jpg` (composition) then `ends/anywhere/bigben-round-1.jpg` (brushwork). Prompt `prompts/end-anywhere-bigben-round-3.txt`; image `ends/anywhere/bigben-round-3.jpg`.
- **Job id:** f4917dc0-349f-410c-878a-4ce992fb30fe. Whole spire in frame, round 1's brushwork, dark muted shopfronts, plain clock marks, dry road. The tower is about 70% of the picture's height (round 2: all of it) and the Eye shows as a half wheel behind the left-hand roofs.

### Run 40: every zone's start and end redone with the landmark close up (13 Dec 2026), 10 × 2 = 20 credits
The owner asked to apply the Anywhere lesson to all five zones: the landmark close and big, so it reads in the 3D street. Each painting was regenerated from its own current painting (owner: "use the current end and start as reference"), with the street shortened and the landmark just beyond its end. West's end had no landmark; it now ends at the Natural History Museum.
- **Files:** prompts `prompts/{start,end}-<zone>-closeup.txt`; images `closeups/<zone>-<start|end>.jpg`; job ids in `closeups/jobs.txt`.

| Zone | Start | End | Notes |
|---|---|---|---|
| Central | Seven Dials pillar | BT Tower | Pillar keeps its numbered clock faces |
| North | St Pancras clock tower | King's Cross gasholders | Small hanging clocks added on the end |
| East | Christ Church Spitalfields | The Gherkin | |
| South | Lambeth Town Hall | The Shard | Start has traffic lights and a zebra crossing |
| West | Trellick Tower | Natural History Museum | Museum tower tops touch the top edge |

### Run 41: Central and West starts and ends redone (13 Dec 2026), 4 × 2 = 8 credits
Owner on Run 40: the BT Tower's proportions were wrong (too thick); choose other landmarks for Central's start and West's start; West's Natural History Museum was not recognisable. New picks: St Paul's Cathedral (Central start), Hammersmith Bridge (West end), the Albert Memorial (West start). Each from the zone's current painting as reference. Prompts `prompts/<start|end>-<zone>-closeup-2.txt`; images `closeups/<zone>-<start|end>-2.jpg`; job ids in `closeups/jobs-2.txt`.

| Painting | Landmark | Notes |
|---|---|---|
| Central end | BT Tower, slim and tall | Proportions now right |
| Central start | St Paul's Cathedral dome | Fills the end of the lane |
| West end | Hammersmith Bridge | Green and gold pylons, river beyond; a hanging clock with numerals |
| West start | Albert Memorial | Gilded figure under the canopy, park trees around it |

### Run 42: West start and end on real streets; South start in South's sky (14 Dec 2026), 3 × 2 = 6 credits
Owner on Run 41: the Albert Memorial stands in a park, not on a street; a street running straight into the river (Hammersmith Bridge) makes no sense. New picks stand on streets: the Brompton Oratory (West start, Brompton Road) and St Mary Abbots (West end, Kensington High Street). The owner also asked for South's close-up start to take South's own sky (teal to rose-amber dusk, waxing moon) instead of its bright blue. Prompts `prompts/start-west-closeup-3.txt`, `end-west-closeup-3.txt`, `start-south-closeup-2.txt`; images `closeups/<zone>-<start|end>-3.jpg`; job ids in `closeups/jobs-3.txt`.

| Painting | Landmark | Notes |
|---|---|---|
| West start | Brompton Oratory | On the street, a little right of centre |
| West end | St Mary Abbots spire | Centred at the end of the street |
| South start | Lambeth Town Hall | Same scene, now under South's teal-to-rose dusk with a crescent moon |

### Run 43: Central end, a building in front of the BT Tower (14 Dec 2026), 2 credits
Owner: put a building in front of the tower. An edit of `assets/paintings/central-end-close.jpg` (Run 41): a red-brick and stone Fitzrovia building now closes the far end of the street and the tower rises above its roof, as seen from Fitzrovia's side streets. Prompt `prompts/end-central-closeup-3.txt`; image `closeups/central-end-4.jpg`; job 8caf5bf4-b6bb-4973-a4ef-764b63d33837.

### Run 44: Central end, a shorter building in front of the BT Tower (14 Dec 2026), 2 credits
Owner on Run 43: the building should be shorter so more of the tower shows. Same edit from `central-end-close.jpg` (Run 41), now with a low building: nearly the whole tower rises above its roof. Prompt `prompts/end-central-closeup-4.txt`; image `closeups/central-end-5.jpg`; job 56381bad-5d11-4493-9a19-a61fdda9225c.

The owner chose Run 44 (`central-end-5.jpg`) as the Central end.

### Run 45: seven paintings with a key-colour sky (14 Dec 2026), 7 × 2 = 14 credits
Owner: the painted skies of South's start and end didn't match South's street sky; check the rest too. A check found the same problem in West (both), East (both) and North's start. Cutting the painted sky out with code failed (a flood fill from the top leaked into the buildings), so, as the owner asked, these were regenerated: each is an edit of its current painting with the whole sky as flat pure green (#00FF00). `prototypes/central-street/tools/key_sky.py` turns the green into transparency, with despill along the edge, and writes `assets/paintings/<zone>-<start|end>-close-key.webp`. In the street the zone's own 3D sky (moon, stars, glow) now shows behind each landmark. West's start was also asked to centre the Oratory. Prompts `prompts/key-<zone>-<start|end>.txt`; raw images `closeups/key-<zone>-<start|end>.webp`; job ids in `closeups/jobs-key.txt`.

| Painting | Result |
|---|---|
| South start, South end | Clean green sky; Lambeth Town Hall, the Shard |
| West start | Clean; the Oratory is still right of centre |
| West end | Clean; St Mary Abbots |
| East start, East end | Clean; Christ Church Spitalfields, the Gherkin |
| North start | Clean; St Pancras clock tower |

### Run 46: West end, Albert Bridge (14 Dec 2026), 2 credits
Owner: didn't like St Mary Abbots as West's end; asked whether the bridge idea could work. It can if the street runs onto the bridge rather than into the water: Oakley Street, Chelsea, really leads straight onto Albert Bridge. An edit of `closeups/key-west-end.webp` (green key sky kept): the road carries on across the deck between the two pastel towers, the cables strung with small warm lights. Prompt `prompts/key-west-end-albert-bridge.txt`; raw image `closeups/key-west-end-albert.webp`; keyed `assets/paintings/west-end-albert-key.webp`; job df7f0c56-b5e7-4292-b3e3-4da4424376ce. Centred, clean key.

### Run 47: West end, the Natural History Museum (14 Dec 2026), 2 credits
Owner: change the Albert Bridge to the Natural History Museum. The Run 40 attempt wasn't recognisable, so the prompt spells out its real look (twin spired towers, the layered round-arched entrance, honey-buff and blue-grey terracotta bands) and puts it across Cromwell Road, close and centred at the end of the street. An edit of `closeups/key-west-end.webp` (green key sky kept). Prompt `prompts/key-west-end-nhm.txt`; raw image `closeups/key-west-end-nhm.webp`; keyed `assets/paintings/west-end-nhm-key.webp`; job d0e9f13f-6fe4-4195-8a18-77b076625061. Recognisable, centred, clean key.

### Run 48: Anywhere start and end with a key-colour sky (14 Dec 2026), 2 × 2 = 4 credits
Owner: Anywhere's painted skies also needed fixing. Same method as Run 45: each painting (`anywhere-end.jpg`, Big Ben and the London Eye; `anywhere-start.jpg`, the Royal Albert Hall) repainted with a flat green sky, then made transparent by `tools/key_sky.py` (`assets/paintings/anywhere-<end|start>-key.webp`). The sky shows cleanly through the London Eye's spokes. Prompts `prompts/key-anywhere-<end|start>.txt`; raw images `closeups/key-anywhere-<end|start>.webp`; job ids in `closeups/jobs-key.txt`.

### Run 49: the last three with a key-colour sky (14 Dec 2026), 3 × 2 = 6 credits
Owner: "close enough is not ok". Central's start (St Paul's) and end (BT Tower behind a low building, Run 44) and North's end (the gasholders) repainted with a flat green sky and keyed by `tools/key_sky.py` (`assets/paintings/<zone>-<start|end>-close-key.webp`); the sky shows through the gasholder frames. Every start and end painting now takes its street's own 3D sky. Prompts `prompts/key-<zone>-<start|end>.txt`; raw images `closeups/key-*.webp`; job ids in `closeups/jobs-key.txt`.

### Run 50: West end back to Hammersmith Bridge, with a key-colour sky (14 Dec 2026), 2 credits
Owner: changed their mind; use the Hammersmith riverside bridge (Run 41, `closeups/west-end-2.jpg`) instead of the Natural History Museum, 20% smaller, with the sky redone to fit the street. That painting repainted with a flat green sky; keyed with `tools/key_sky.py --lo 45`, because the bridge's own sage-green paint reaches greenness ~34 and the default threshold made it partly see-through. Hung at 80% (`endScale: 0.8` in West's FRONTS, scaled about the horizon so the street still meets the bridge). Prompt `prompts/key-west-end-hammersmith.txt`; raw image `closeups/key-west-end-hammersmith.webp`; keyed `assets/paintings/west-end-hammersmith-key.webp`; job 66e9e6e1-6a0c-411c-8491-c4a4bd7a9bee.

### Run 51: the zone map, two compositions (14 Dec 2026), 2 × 2 = 4 credits
Owner: doesn't like the current map (dark 3D blocks with orange beams); wants a lit-up city look that fits the site, no candle symbols, five zones placed with the question panel on the left, and a place for the "Anywhere" dive. Text prompts only, no references. Nano Banana Pro, 2k, 16:9.
- **M1:** gouache bird's-eye view from the south, looking north. Prompt `prompts/map-m1.txt`; image `map/m1.jpg`; job 028bd203-d892-4bac-9b1d-2902270d57cd.
- **M2:** gouache painted map, nearly straight down. Prompt `prompts/map-m2.txt`; image `map/m2.jpg`; job abd9bf19-c186-4f3e-8bce-4a52ae3f6dde.
Both painted area names on the map despite "no lettering" (naming the districts in the prompt invited labels). Lesson: describe places by landmarks and river shape, never by name. Both also centre the city instead of shifting it right; the site can shift it in code.

### Run 52: the zone map, modern look (14 Dec 2026), 2 × 2 = 4 credits
Owner: likes the site's modern look (question box, running line) and wants the map to feel like looking at the city at night from above. Same rules, no place names in the prompts.
- **M3:** flat, straight down: thin amber streets on ink-navy, dark-blue Thames. Prompt `prompts/map-m3.txt`; image `map/m3.jpg`; job 53dd6910-90bc-48fe-9b4e-cefae4c3af41.
- **M4:** the same look tilted towards a dark horizon, like flying in. Prompt `prompts/map-m4.txt`; image `map/m4.jpg`; job af3d3ca1-c862-4830-92c3-222c58a04fd5.
No lettering on either; the Thames's shape is right (Westminster loop, Isle of Dogs).

### Run 53: the zone map, fewer roads and even light (14 Dec 2026), 2 credits
Owner on M4: too bright in the centre, labels hard to read, "less grids". Darkening and thinning the roads in code didn't hold up (the centre lost its streets), so a new image: only the main roads, even light with no bright centre, very dark ground. Two first attempts (jobs 9ba0a34f-e424-4603-84bc-4582e3e6009b and e50e04f6-5da9-44a3-9106-47c4599665f2) were blocked by Higgsfield's safety filter as a false alarm and refunded. Simpler wording passed. Prompt `prompts/map-m5.txt`; image `map/m5.jpg`; job d1d684af-93c0-473d-855a-6df022a6efd6. Mock-up behind the question box: `map/mock-m5.jpg`.

### Run 54: the zone map, quieter roads (14 Dec 2026), 2 × 2 = 4 credits
Owner on M5: some names are hard to read over the road lines; regenerate.
- **M6:** the main roads only, very thin and dim, low contrast. Prompt `prompts/map-m6.txt`; image `map/m6.jpg`; job 2487a81d-ed9b-4de6-ac95-ed7d67565ca5. All five labels read clearly (`map/mock-m6.jpg`).
- **M7:** no lines, only tiny points of light along the roads. Prompt `prompts/map-m7.txt`; image `map/m7.jpg`; job a4dd745b-b5d3-4639-9141-66efa236721f. The centre is dense, so Central's and West's labels clash with the lights (`map/mock-m7.jpg`).

### Run 55: the zone map, three more directions (14 Dec 2026), 3 × 2 = 6 credits
Owner: M6 is the best so far; explore other directions. Mock-ups behind the question box: `map/mock-m8.jpg`, `mock-m9.jpg`, `mock-m10.jpg`.
- **M8, city under thin mist:** prompt `prompts/map-m8.txt`; image `map/m8.jpg`; job d9abca6c-bd40-4cf1-8517-594efa1cc2cd.
- **M9, pools of light:** prompt `prompts/map-m9.txt`; image `map/m9.jpg`; job b54d47c8-9388-4cfe-b88f-b60354147e87.
- **M10, gold-engraved map:** prompt `prompts/map-m10.txt`; image `map/m10.jpg`; job d69d9848-34ba-4fe8-af60-d385b5cbf8f6.

### Run 56: M8 without the fake river (14 Dec 2026), 2 credits
Owner chose M8 (mist) and asked for it again without the second river near the horizon, as an accurate view of London from above.
- **M8b:** an edit of `map/m8.jpg` (reference: the owner's chosen M8) keeping its look, removing the second river and spelling out the Thames's true course, Hyde Park and Regent's Park. Prompt `prompts/map-m8-edit.txt`; image `map/m8b.png`; job 27ac6862-c4e3-463b-87e9-d6c57c58f75a. Mock-ups: `map/mock-m8b.jpg` (Where to?), `map/mock-m8b-occasion.jpg` (Who's it for tonight?).
- A fresh text-only version (prompt `prompts/map-m11.txt`, job 580e029c-e46a-44a4-a22c-83224d120047) was blocked by Higgsfield's safety filter as a false alarm and refunded.

**Chosen (14 Dec 2026):** M8b is the zone map, on both question screens, with twinkling stars drawn in code. Web copy: `prototypes/central-street/assets/map/london-night.webp`. Recorded in `docs/PRODUCT.md` (Design direction).

### Run 57: five more Central strips H to L (15 Dec 2026), 5 × 2 = 10 credits
Owner: zone streets now show every matching place (no 40 cap), so Central and East (55 places) laid some fronts out 7–8 times. Asked for 17 more buildings per zone (5 strips), with structures unlike any already used and true to the zone. Central first as a check.
- **Reference:** `zones/central.webp` only. **Files:** prompts `prompts/front-central-painterly-h.txt` to `-l.txt`; images `fronts/painterly/central-h.jpg` to `-l.jpg` (16:9).
- **Job ids:** 86db5251-0381-4137-895c-0f46879573c9 (H), d590733b-d798-40cc-a291-db007f839560 (I), 76009741-7468-4ee1-a8f3-7ba739c2730a (J), c08bfe6d-c1a0-4096-9996-a03a1539a557 (K), 0c756bf1-50eb-45e7-a8c4-50b3adc1737e (L).
- **H:** Staple Inn-style Tudor timber-framed house (dark oak front, unlit), St James's dark panelled shop (unlit), Burlington-style stone arcade with a glowing glass-roofed passage (teal front inside), white glazed-faience Edwardian building (oxblood restaurant). A sliver of a house at the left edge.
- **I:** Smithfield-style market hall with green ironwork arches (restaurant), Tudor-revival half-timbered pub (dark green), curved Nash stucco Quadrant with a colonnade (plum), red-brick and stone corner building with a domed cupola (navy).
- **J:** a Fitzroy Square terrace of three stone-faced homes with pilasters and a central pediment, slivers of the next houses at both edges.
- **K:** Lincoln's Inn-style Tudor gatehouse with turrets and oak gates (no shop), low Shepherd Market pub (bottle green), rounded Marylebone corner pub with granite pilasters (oxblood).
- **Owner (15 Dec 2026):** skip I's curved Nash colonnade (not a real building: the Quadrant is Portland stone and lost its colonnade in 1848), K's Tudor gatehouse and L's Strand hotel; the paintings stay on file. L's hotel front was first recoloured all navy (one hotel, one restaurant colour).
- **L:** Strand hotel ground floor with columns and a glowing arched entrance between navy and bottle-green fronts, 1920s steel-windowed building over black tiles (teal), brown-brick house (oxblood, an extra), yellow-brick flower-trade building with arched windows (ochre). **To fix in post:** three painted wall lanterns and two bollards on the pavement.

### Run 58: five more strips each for East, North, South and West (15 Dec 2026), 20 × 2 = 40 credits
Owner: same brief as Run 57, generated while Central was being wired in. Each zone's own painting as the only reference (`zones/<zone>.webp`). West's new strips are L to P (it already had A to K; the first two came back named J and K and were renamed O and P so they don't overwrite the West J and K buildings in use). Prompts now also rule out wall lanterns. Two weatherboarded houses (Hampstead, Dulwich) were swapped for brick ones before generating: weatherboarding is rare in London.
- **Files:** prompts `prompts/front-<zone>-painterly-<h..l>.txt` (West `-l..p`); images `fronts/painterly/<zone>-<letter>.jpg` (16:9).
- **Job ids:** east-h 649d415f-fe9e-403d-861d-dbc34762ae52; east-i 3b102415-f7e9-4a6b-bac9-d33830cabb7f; east-j 8a10e534-3eaf-412b-9bf6-7bee01876038; east-k ca5fe92e-88e9-4c78-8888-46b0685404cb; east-l 9e5ddd7e-7bf5-4640-903f-5815cbed1b77; north-h 356e6aaa-c73e-4473-872a-45c71d6a998f; north-i d20fcaab-d8ef-491d-a1ed-a5cdea5198b4; north-j 859a0034-5582-4d23-b520-07c5f5652c12; north-k 18fea250-a5a2-4bb7-80fe-d6a0c2b22f7e; north-l 6c0e066b-c028-49b2-9b5a-1641c9a70f22; south-h f8cd3ffd-e60b-4b68-8737-c2313b6e74cb; south-i 88254a8f-deca-4222-96a5-5fdc0e447488; south-j f6dd698d-9e8f-4365-b4e2-72f861ca2d76; south-k eaf39b34-651b-47cc-81c1-799de7f71962; south-l b50b053c-1013-4760-a67a-9698a50f9f02; west-o ae0994ca-4edd-4e04-9fbb-3fb80a88c2e5; west-p 24492094-3df2-4f50-b9d7-001eb8caea0a; west-l 0c885b6a-d314-41a9-a5df-fc7ce7a1be1f; west-m 8bc8eec3-76ae-47a3-8d18-361111dcb7c9; west-n 3d0c8d19-76cb-412d-b9be-684ef4530bc8.
- **East:** H Wilton's-style Georgian row, Spitalfields terracotta market building, Limehouse riverside pub, Rio-style Art Deco front; I Bethnal Green fire station, Hoxton pie-and-mash tiled shop, Shoreditch workshop, corner pub; J red-brick gabled terrace of homes (asked for Boundary Estate; came back lower and simpler); K Hackney Wick canal factory, Brune Street terracotta soup kitchen, Fournier Street house; L Clapton pub, striped Whitechapel Gothic, Hackney stucco-topped building (front unlit).
- **North:** H Camden stables arches (bricked-up arches below, no shop), Almeida-style stucco, Tufnell Park gabled pub, Muswell Hill turret corner; I Crouch End gabled parade, Hampstead Heath Street house and Chapel Market pub (both fronts dark), Camden piano factory; J Highbury Italianate terrace; K Camden lock cottage, Highgate white timber shopfront, King's Cross Lighthouse Building; L Stoke Newington soot-dark house, Holloway Gothic (front dark), Kentish Town pub.
- **South:** H Herne Hill Gothic, Dulwich house, Vauxhall curved stucco tavern, Camberwell library; I Deptford, Bankside, Clapham Old Town pub, Elephant and Castle banded building; J Camberwell Grove terrace; K Greenwich market arch, Borough cast-iron columns, Brixton corner pub; L pink Coldharbour Lane house, Kennington house, Bermondsey biscuit factory.
- **West:** L Paddington stucco, Notting Hill pub, Fulham house (front dark), Shepherd's Bush Dutch gable (repeats West E's gable type); M Kensington Arts and Crafts, Bayswater grey stucco, Hammersmith buff terracotta (**"RESTAURANT", "COCKTAIL BAR" and "WINE BAR" lettered on the fascias: paint out**); N Barnes house, Richmond pub, Chiswick pink brick with a pediment; O Bedford Park gabled homes; P Chiswick pub, Kensington Church Street house, Upper Mall house, Ealing parade.

### Run 59: one more Central strip M (15 Dec 2026), 2 credits
Owner asked for one more Central strip after skipping three Run 57 buildings. Prompt `prompts/front-central-painterly-m.txt`; image `fronts/painterly/central-m.jpg`; job 47283359-e243-4e7c-bf77-b4e610982505. Three buildings came back, not four (the Holborn Gothic one is missing): Mount Street pink terracotta with ornate gables (plum), Jermyn Street red brick and stone with a mahogany front, soot-dark Fleet Street tavern (black front).


### Run 60: Central M redone with matching shopfronts (15 Dec 2026), 2 credits
Owner: each shopfront should take its own building's colour (a code recolour of M's middle front came out muddy and blotchy, so the owner asked to regenerate). An edit of `fronts/painterly/central-m.jpg` (the only reference) changing only the shopfront colours. Prompt `prompts/front-central-painterly-m2.txt`; image `fronts/painterly/central-m2.jpg`; job 7baf1033-5a13-45d1-81d6-108d9a46d15c. Result: the Mount Street front in the building's pink-red terracotta, the Jermyn Street front in deep brick red, the Fleet Street front still black; everything else unchanged. M2 is the one used.

### Run 61: East J redone as a Boundary Estate block of homes (15 Dec 2026), 2 credits
Owner: a building keeps its real purpose; J's terrace is to be homes. Prompt `prompts/front-east-painterly-j2.txt`; image `fronts/painterly/east-j2.jpg`; job fdca036e-eaf3-4741-80ec-b4c93226ba0b. Three red-and-buff striped Arts and Crafts blocks with Dutch gables and arched stair bays, all homes. J2 is the one used; `east-j` was dropped.

### Run 62: South L and West G's hotel redone (15 Dec 2026), 2 × 2 = 4 credits
- **South L2:** the pink Coldharbour Lane front recoloured so each shopfront takes its own building's colour (no pink). Prompt `prompts/front-south-painterly-l2.txt`; image `fronts/painterly/south-l2.jpg`; job e14e06c0-78a3-4b77-a6c3-5a3255adc930.
- **West G3:** owner, "when restaurant color and deco look like the hotel: keep, if not, redo". An edit of West G giving the hotel's ground floor white stucco and Corinthian pilasters to match the floors above. Prompt `prompts/front-west-painterly-g3.txt`; raw image `fronts/painterly/west-g3-edit.jpg`; job 0c0e9685-7be9-4e1a-97a0-ab64afda4aa6. The edit shifted the whole picture, so only the hotel's ground floor (x 812–1572, y 962–1420, feathered) was aligned and pasted into the original: `fronts/painterly/west-g3.jpg`, used by `tools/clean_west.py`.

### Run 63: one more strip each for Central, East and West (15 Dec 2026), 3 × 2 = 6 credits
Owner: "have central and east, each one more strip to bring down the time a building appear 6 times", and for West, which lost West M's first building (painted drainpipes). Each zone's own painting as the only reference.
- **Files:** prompts `prompts/front-central-painterly-n.txt`, `front-east-painterly-m.txt`, `front-west-painterly-q.txt`; images `fronts/painterly/central-n.jpg`, `east-m.jpg`, `west-q.jpg`.
- **Job ids:** central-n 69966d15-7247-4455-85b8-3122c293ce7e; east-m 7fb100d3-f3cf-4e02-ab7e-a7f89440e6fe; west-q 4188b13e-2ae0-49fd-90af-c42dccddba43.
- **Central N:** Soho Dean Street house (brown front), Marylebone High Street red brick with a Dutch gable, Fitzrovia cream stucco, Lamb's Conduit Street house (slate front). **East M:** yellow-brick terrace over a timber front, brown-brick house over an arched-window bar, red-brick house (oxblood), grey-brick shop. **West Q:** white stucco (slate front), brown-brick house, red-brick house (oxblood), yellow-brick house (ochre pub).

### Run 64: Hammersmith Bridge end without side houses (16 Dec 2026), 2 credits
Owner: the West end's crop (`endCrop`, added to hide the painting's own side houses beside the 3D ones) cut the bridge off on the left: in the painting the deck and chains ran behind a painted house, so no crop or shift could show the rest. An edit of `closeups/key-west-end-hammersmith.webp` takes every building off both sides and carries the deck, chains and rods on to the left edge over the river and embankment; towers unchanged in size and place, green key sky kept. Keyed with `tools/key_sky.py --lo 45` (`assets/paintings/west-end-hammersmith-2-key.webp`) and hung uncropped at the same `endScale` 0.58 / `endShift` −0.03, so the street's last 3D houses cover the bridge's ends from every point of the walk (checked in renders at 75%, 90% and the end). Prompt `prompts/key-west-end-hammersmith-2.txt`; raw image `closeups/key-west-end-hammersmith-2.webp`; job abb83173-2a8f-49db-9119-cd59aaf6ca51.

### Rules added while wiring Runs 57–63 (owner, 15 Dec 2026)
- **A building keeps its purpose.** A fire station, chapel, library, bank, stables or house never holds a place: it stands closed (no sign) or is skipped. The Dalston Art Deco cinema front (East H) is skipped.
- **One-of-a-kind landmarks stand once per street** (skip `-1` in the strip list): e.g. Greenwich market arch, Camberwell library, the Muswell Hill turret corner, the Boundary Estate blocks.
- **West M's first building** (Kensington Arts and Crafts) is no longer used; its fascia lettering on the other two was painted out.
- **3D openings for every new strip:** windows, doors, shopfronts and arched entrances of all 29 strips were marked by hand and are cut out and set back in 3D (`tools/more_wins.py` → `tools/more-wins.json` → `MORE_OPENINGS`). The bow-fronted corner's two door lanterns (South H) are built in 3D and the white hood over West N's end-house sash stands out. Left painted: East L's small wall uplighters (no 3D lamp shape fits them).

