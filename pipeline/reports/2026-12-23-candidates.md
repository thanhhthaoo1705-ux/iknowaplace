# Pipeline run: 2026-12-23

*Model: `gemini-3.5-flash-lite` (Google Gemini API, free tier, so this run cost £0). About 2284k tokens.*

## 1. Found and read

550 venues were shortlisted from OpenStreetMap to fill the guide's gaps (see PRODUCT.md, pipeline step 1). The pipeline then read each venue's own website, politely: it respected robots.txt and paused between requests.

- **427 websites read**, 357 of them with photos from the venue's own site.
- **123 couldn't be read:**

| Why | Places |
|---|---|
| The website asks robots not to visit | 72 |
| The website refused the visit | 24 |
| The website address no longer works | 22 |
| No website of its own | 3 |
| The website was down or unreachable | 2 |

## 2. What the AI decided

The AI checked each of the 259 readable places against the entry rule (low, warm light **and** romantic or intimate) and tagged the ones that might pass.

| Verdict | Places | What happens |
|---|---|---|
| Pass | 30 | Owner reviews |
| Unsure, confidence 0.6 or above | 68 | Owner reviews |
| Unsure, below 0.6 | 28 | Left out (listed below) |
| Fail | 133 | Left out (listed below) |

For this first run nothing went on the site automatically: the answer-key test (`docs/accuracy-report.md`) showed place types weren't reliable enough yet. **50 places went to the review spreadsheet**, plus 0 random spot checks from the left-out places, to catch the AI being too strict.

## 3. The owner's review

| Decision | Places |
|---|---|
| Kept as the AI tagged them | 23 |
| Kept after fixing tags | 0 |
| Rejected | 27 |
| Not decided yet | 0 |

**Added to the site: 23 AI-recommended places.**

Spot checks: 0 of 0 decided. None of the places the AI left out were worth keeping.

## 4. Left out

| Place | Area | AI verdict | Confidence | Why |
|---|---|---|---|---|
| 26 Furnival Street | Hatton Garden | unsure | 0.60 | Not enough evidence either way. |
| Admiral Duncan | Soho | fail | 0.90 | A lively Soho LGBTQ+ pub known for its cabaret and entertainment rather than a quiet candlelit atmosphere. |
| Afandena | Earl's Court | fail | 0.60 | Afandena does not fit the guide due to its bright, high-street restaurant feel lacking intimate mood lighting and distinctive character. |
| Al Santo | Walham Green | unsure | 0.50 | Not enough evidence either way. |
| Alexandrie | Kensington | fail | 0.60 | Too brightly lit and corporate in feel to match the guide's low-lit, intimate mood. |
| Arancina | Notting Hill | fail | 0.90 | A casual Roman pizzeria in Notting Hill serving rectangular wood-fired pizzas. |
| Arlington | St. James's | unsure | 0.80 | Not enough evidence either way. |
| Aroma | West Ealing | unsure | 0.60 | Not enough evidence either way. |
| Arthur's Pizza | Strawberry Hill | fail | 0.95 | A bright neighbourhood pizzeria with a family-friendly vibe, unsuited to the guide's moody lighting. |
| Ave Mario | Covent Garden | fail | 0.90 | A high-energy, boldly styled Italian trattoria that leans into loud theatricality rather than candlelit intimacy. |
| Babbo | St. John's Wood | unsure | 0.80 | Not enough evidence either way. |
| Balans Soho Society | Soho | fail | 0.90 | A lively, neon-lit Soho stalwart serving all-day plates and cocktails until the early hours. |
| Balfour at Bow | St Paul's | unsure | 0.50 | Not enough evidence either way. |
| Balthazar London | Covent Garden | unsure | 0.80 | Not enough evidence either way. |
| Bardo St James's | St. James's | unsure | 0.50 | Not enough evidence either way. |
| Base Face Pizza | Hammersmith | fail | 0.95 | A bright and casual neighbourhood pizza spot, missing the intimate atmosphere required for the guide. |
| Belgrave | South Hampstead | fail | 0.90 | A bright Persian restaurant that lacks the intimate lighting and character suited for this guide. |
| Bellamy's | Mayfair | unsure | 0.50 | Not enough evidence either way. |
| Bertie Blossoms | North Kensington | unsure | 0.50 | Not enough evidence either way. |
| Bistro1 | Seven Dials | unsure | 0.70 | Not enough evidence either way. |
| Bizzaro | Paddington | fail | 0.90 | A long-standing Italian restaurant in Paddington that lacks the required low, warm evening light and distinct character for the guide. |
| Black Horse | Soho | unsure | 0.80 | Not enough evidence either way. |
| Black Olive | Hampton Hill | fail | 1.00 | This venue's website is currently inactive and parked as a domain for sale. |
| Boulestin | St. James's | fail | 1.00 | Does not fit the guide as the website content is unrelated property and interior design material. |
| Brasserie Blanc | Hammersmith | fail | 1.00 | This location is permanently closed. |
| Briciole | Paddington | unsure | 0.70 | Not enough evidence either way. |
| Cacciari's | Brompton | unsure | 0.70 | Not enough evidence either way. |
| Caffè Mamma | North Sheen | fail | 0.90 | Caffè Mamma does not feature low, warm evening lighting required for the guide. |
| Carrafini | Chelsea | unsure | 0.50 | Not enough evidence either way. |
| Cecconi's | St. James's | unsure | 0.60 | Not enough evidence either way. |
| Ches's | St Margarets | fail | 0.90 | A casual family-run neighbourhood Italian serving traditional pasta and wood-fired pizza in a relaxed setting. |
| Chez Antoinette | Covent Garden | unsure | 0.80 | Not enough evidence either way. |
| Chez Lindsay | East Twickenham | unsure | 0.60 | Not enough evidence either way. |
| Chez Maiss | Hammersmith | fail | 0.60 | Located in a modern shopping complex, Chez Maiss lacks the intimate, low-lit atmosphere required for the guide. |
| Chucs | Mayfair | unsure | 0.70 | Not enough evidence either way. |
| Cibus | Leadenhall Market | fail | 1.00 | A daytime lunch spot serving Mediterranean bowls and sandwiches, closed by evening. |
| Cinquecento | St Giles | unsure | 0.60 | Not enough evidence either way. |
| Colosseo | Victoria | fail | 0.90 | Colosseo does not fit the guide due to its bright, everyday dining room. |
| Comptons of Soho | Soho | fail | 0.90 | A lively, bustling Soho LGBTQ+ pub that is better suited for drinks with friends than a quiet, intimate date. |
| Da Alfredo | Strawberry Hill | fail | 0.90 | A standard neighbourhood Italian restaurant that lacks the intimate atmosphere and distinct character required for the guide. |
| Dajoo | Notting Hill | unsure | 0.50 | Not enough evidence either way. |
| Demartino | Fitzrovia | unsure | 0.60 | Not enough evidence either way. |
| Devonshire Arms | Marylebone | unsure | 0.80 | Not enough evidence either way. |
| Dona Theresa | Hatch End | fail | 0.90 | Fails to meet the guide requirements as there is no evidence of low, warm lighting or distinctive character. |
| Edera | Notting Hill | unsure | 0.60 | Not enough evidence either way. |
| Elystan Street | Chelsea | unsure | 0.50 | Not enough evidence either way. |
| Enotecha Rosso | Kensington | fail | 1.00 | This venue does not fit the guide as the website has been taken over by spam. |
| Farina & More | Brook Green | fail | 0.95 | A bright Italian café and deli serving pastries, sandwiches and daytime bites. |
| Ferdi | Mayfair | unsure | 0.50 | Not enough evidence either way. |
| Frenchie Covent Garden | Covent Garden | fail | 1.00 | This venue's website has been compromised and no longer represents a restaurant. |
| Glasshouse Stores Pub | Soho | unsure | 0.60 | Not enough evidence either way. |
| Great Beyond Brewery | Shoreditch | fail | 0.95 | A railway arch craft brewery taproom in Hoxton, better suited to casual weekend pints with friends than an intimate evening. |
| Hereford Road Restaurant | Bayswater | fail | 1.00 | This venue is permanently closed and no longer operating. |
| Hop, Burns and Black | East Dulwich | fail | 1.00 | A bottle shop focused on retail sales rather than a candlelit venue. |
| Hot House Pizza | Northwood | fail | 0.90 | A casual pizza restaurant that does not fit the guide's criteria for low, warm lighting and intimate character. |
| Icco | East Marylebone | fail | 1.00 | A casual, high-volume pizza spot focused on budget-friendly meals rather than evening romance. |
| Ignition Brewery Taproom | Lower Sydenham | fail | 0.90 | A community-focused brewery taproom in Lower Sydenham. |
| Il Cucciolo | Seven Dials | fail | 1.00 | The website is offline and no details are available. |
| Il Gusto | Paddington | fail | 1.00 | This place is a retail gift shop selling bottled spirits and oils rather than a restaurant or bar. |
| Il Portico | Kensington | unsure | 0.60 | Not enough evidence either way. |
| Inn 1888 | Marylebone | unsure | 0.60 | Not enough evidence either way. |
| Isabel | Mayfair | pass | 0.60 | Not enough evidence either way. |
| Jamavar | Mayfair | unsure | 0.60 | Not enough evidence either way. |
| Jamie Oliver Catherine St | St Clement Danes | fail | 0.60 | A bustling celebrity chef venue in Covent Garden that lacks the intimate character required for this guide. |
| Jazzbourne | New Cross | unsure | 0.80 | Not enough evidence either way. |
| Joe’s Oriental diner | Balham | fail | 1.00 | This venue does not provide enough information to determine if it fits the guide. |
| Kanpai | St John's Estate | fail | 0.90 | A modern railway arch sake taproom in London Bridge, lacking the low light and intimate character required for the guide. |
| Kensington Quarter | Kensington | fail | 0.95 | A bright, contemporary spot on Kensington High Street that lacks the moody evening atmosphere required for the guide. |
| Kibele Restaurant & Bar | Fitzrovia | fail | 0.90 | A lively Mediterranean restaurant and entertainment lounge featuring high-energy shows and a bustling party atmosphere. |
| Krokodilos | Kensington | unsure | 0.50 | Not enough evidence either way. |
| L'Aventure | St. John's Wood | fail | 1.00 | This venue is closed and the website is no longer active. |
| La Delizia | Chelsea | fail | 0.90 | A straightforward Chelsea neighbourhood pizzeria that lacks the distinctive low lighting and moody atmosphere required for the guide. |
| La Pappardella | Earl's Court | unsure | 0.60 | Not enough evidence either way. |
| La Petite Bretagne | Hammersmith | fail | 0.95 | Too bright and casual for the guide. |
| La Porchetta | Seven Dials | fail | 0.90 | A bustling Soho Italian pizzeria and pasta spot without the low light or intimate mood needed for the guide. |
| Lasagneria | Bank | fail | 0.95 | A bright and casual spot specialising in a wide variety of baked lasagnes. |
| Le Colombier | Brompton | fail | 1.00 | This venue's website is inactive and no information is available. |
| Le Relais De Venise L'Entrecote | Marylebone | unsure | 0.70 | Not enough evidence either way. |
| Le Vacherin | Grove Park | unsure | 0.60 | Not enough evidence either way. |
| Le Vieux Comptoir | Marylebone | unsure | 0.50 | Not enough evidence either way. |
| Les 110 de Taillevent | East Marylebone | fail | 0.95 | This venue has permanently closed. |
| Level 1 Members Bar | Bankside | fail | 1.00 | A brightly lit members lounge at Tate Modern that closes too early in the evening for romantic candlelit drinks. |
| Leydi | West Smithfield | fail | 0.90 | Bright hotel dining room serving Turkish plates. |
| London City Runners | St John's Estate | fail | 1.00 | A running club rather than a candlelit venue or romantic hideaway. |
| Lower Deck | Greenwich Town Centre | fail | 0.90 | A student union bar that does not fit the romantic and intimate criteria of the guide. |
| Made in Italy | Chelsea | fail | 0.90 | A family-run Italian restaurant focused on giant sharing pizzas and casual neighbourhood dining rather than intimate candlelight. |
| Manicomio | Chelsea | fail | 0.90 | A Chelsea Italian restaurant that lacks visible atmosphere or low lighting on its site. |
| Maset | Marylebone | unsure | 0.70 | Not enough evidence either way. |
| Megan's by The Green | Parson's Green | fail | 1.00 | A bright neighbourhood spot with a modern, casual feel, unsuited to the guide. |
| Mezzanine Bar | Upper Tooting | fail | 0.90 | A lively Tooting cocktail bar focused on events and weekend tickets rather than intimate romance. |
| Mignonette | North Sheen | unsure | 0.70 | Not enough evidence either way. |
| Mikkeller Bar London | Shoreditch | fail | 0.95 | Too brightly lit and casual for the guide. |
| Mo's Restaurant | West Ealing | fail | 1.00 | Website is currently down for maintenance with no information available. |
| Mon Plaisir | Seven Dials | unsure | 0.70 | Not enough evidence either way. |
| Moon | Beckenham | fail | 0.90 | A brightly marketed suburban cocktail bar geared towards bottomless brunches and weekend party crowds. |
| Moonlounge | Hornsey | fail | 1.00 | The venue website is suspended and no details are available. |
| Moor & Mead | St Luke's | fail | 1.00 | This venue does not fit the guide as the website provides no evidence of a suitable atmosphere. |
| Mr Fogg's Hat Tavern | Soho | unsure | 0.60 | Not enough evidence either way. |
| Mr Francatelli | Victoria | unsure | 0.50 | Not enough evidence either way. |
| Mucci's | World's End | fail | 0.60 | A smart, modern Italian restaurant on the King's Road that misses the intimate, low-lit mood the guide looks for. |
| Nancy Spains | Shoreditch | fail | 0.90 | A lively, bustling Irish pub geared towards late nights, live music and singalongs rather than an intimate date spot. |
| Nancy's | Borough Market | unsure | 0.80 | Not enough evidence either way. |
| Natura Pizzeria | Hackney Wick | fail | 0.90 | A standard neighbourhood pizzeria serving stone-baked pizzas and classic Italian dishes. |
| Nine Lives | St Olave's Estate | pass | 0.90 | Not enough evidence either way. |
| Nonna Selena Pizzeria | St Pancras | fail | 0.90 | A brightly lit Italian pizzeria with a lively neighbourhood feel, falling short of the guide's intimate mood. |
| Northcote Records | Clapham Junction | fail | 1.00 | Too loud and party-focused for this guide. |
| Novikov | St. James's | fail | 0.90 | A large, bustling Mayfair dining and nightlife destination that lacks the intimate charm required for the guide. |
| Obica | Canary Wharf | fail | 0.90 | A modern Italian restaurant chain that lacks the intimate atmosphere required for the guide. |
| Odos | High Barnet | fail | 0.90 | A brightly lit modern Mediterranean restaurant that lacks the intimate atmosphere needed for the guide. |
| Oliver's Jazz Bar | Greenwich Town Centre | fail | 0.90 | A live music jazz bar focused primarily on performances rather than intimate romance. |
| Olivomare | Victoria | fail | 0.95 | Olivomare does not feature the low, warm evening light required for the guide. |
| Omeara Bar | Borough Market | fail | 0.90 | A lively music and events venue near London Bridge geared towards gigs and late-night shows. |
| Onyx | Hornchurch | fail | 0.90 | A lively, modern Italian restaurant and bar featuring party nights and live music rather than quiet intimacy. |
| Oslo Court | St. John's Wood | fail | 0.90 | Too brightly lit by day in its apartment-block corner to fit the guide's low-light mood. |
| Osteria Napoletana | Notting Hill | unsure | 0.60 | Not enough evidence either way. |
| Ousia | East Marylebone | unsure | 0.50 | Not enough evidence either way. |
| Outpost | East Village | fail | 0.90 | Too bright and commercially oriented to offer the quiet, low-lit intimacy the guide looks for. |
| Ozoku | Beckenham | fail | 0.90 | This venue does not fit the guide's criteria. |
| Paesan | Crouch End | unsure | 0.70 | Not enough evidence either way. |
| Palaette | Lower Clapton | fail | 0.60 | A bright, family-run East London spot serving colourful daytime plates. |
| Papi's Munchies | Monument | fail | 0.95 | A casual pizza spot operating out of local pubs, serving sourdough slices without the romantic low light needed for the guide. |
| Pasta che Musica | West Ham | unsure | 0.50 | Not enough evidence either way. |
| Pasta Evangelists | Canary Wharf | unsure | 0.60 | Not enough evidence either way. |
| Peckham Arches | Peckham | fail | 0.95 | A busy railway arch event space and terrace geared towards large groups and DJs. |
| Pesantissimo | Primrose Hill | fail | 0.90 | A standard neighbourhood Italian pizzeria with no visible low-light atmosphere. |
| Pied a Terre | East Marylebone | pass | 0.60 | Not enough evidence either way. |
| Pizaza Edgware | The Hale | fail | 0.95 | A casual pizza and milkshake shop with bright interiors that lacks the intimate atmosphere required for the guide. |
| Pizza Amore | Southgate | fail | 0.90 | A straightforward neighbourhood pizzeria that lacks the specific lighting and atmospheric charm required for the guide. |
| Pizza East | East Village | fail | 0.90 | A modern pizza restaurant that lacks the intimate atmosphere and unique character required for the guide. |
| Pizza Sophia | St Pancras | fail | 0.90 | A simple neighbourhood pizza spot with no visible candlelit atmosphere or romantic charm. |
| Pizza Vics' | St Paul's | unsure | 0.50 | Not enough evidence either way. |
| Portobello Ristorante Pizzeria | Notting Hill | fail | 0.90 | A standard Italian restaurant and pizzeria in Notting Hill lacking the intimate atmosphere and distinct character required for the guide. |
| Presto | Woodberry Down | fail | 0.60 | A kosher Italian cafe and pizzeria serving casual food with no candlelit evening atmosphere. |
| Prince Arthur | Shoreditch | unsure | 0.50 | Not enough evidence either way. |
| Prince George | Dalston | fail | 0.90 | A standard neighbourhood local pub that lacks the low, warm light and intimate feel needed for the guide. |
| Prince George's Club | Raynes Park | fail | 1.00 | Prince George's Club does not fit the guide due to its brightly lit, functional club rooms and social spaces. |
| Quality Wines | Clerkenwell | unsure | 0.50 | Not enough evidence either way. |
| Riccardo's | Brompton | fail | 0.90 | A straightforward neighbourhood Italian spot in Chelsea focusing on Tuscan small plates. |
| Ristorante Franco | Friern Barnet | fail | 0.90 | A long-established Italian restaurant serving traditional dishes in North London. |
| Roast Restaurant | Borough Market | fail | 0.90 | Roast does not fit the guide due to its bright, expansive market hall setting. |
| Rotunda | Pentonville | fail | 0.90 | A modern, bright waterside restaurant in King's Cross serving farm-to-table British beef and lamb with views over Regent's Canal. |
| Rox | South End | fail | 0.90 | A modern Turkish restaurant and lounge with a high street setup that doesn't quite fit the intimate mood of the guide. |
| Rupert Street | Soho | fail | 1.00 | A bright, bustling Soho pub focused on live entertainment and weekend crowds rather than quiet drinks. |
| Rye Lane Cornerhouse | Clifton Estate | fail | 0.90 | A multi-use food hall and workspace complex rather than an intimate spot for the evening. |
| Saint Monday | Hackney | unsure | 0.70 | Not enough evidence either way. |
| Sambrook's Brewery Taproom | Wandsworth | fail | 0.95 | A spacious brewery taproom in Wandsworth focused on craft beer, pizza and big-match screenings rather than romance. |
| Sammy's | Surrey Quays | unsure | 0.80 | Not enough evidence either way. |
| Santorè | Clerkenwell | fail | 0.90 | A straightforward Italian pizzeria on Exmouth Market lacking the low lighting and atmospheric warmth required for the guide. |
| Sanzio | Mapesbury | unsure | 0.60 | Not enough evidence either way. |
| Sartori | Seven Dials | fail | 0.90 | A straightforward West End Italian serving wood-fired pizza and pasta just steps from Leicester Square. |
| Satyrio | Aldgate | unsure | 0.50 | Not enough evidence either way. |
| Scarpetta | Canary Wharf | fail | 0.90 | This venue does not fit the guide as no evidence of a candlelit or intimate room was provided. |
| Scooter Caffé | Waterloo | pass | 0.90 | Not enough evidence either way. |
| Sergio's | East Marylebone | unsure | 0.80 | Not enough evidence either way. |
| Social | Clifton Estate | fail | 0.90 | A bustling industrial estate spot that lacks the intimate atmosphere and low lighting required for the guide. |
| Sortie Grill & Bar | Hornchurch | fail | 0.95 | A lively suburban grill and party spot geared towards bottomless brunches, weekend live music, and large celebrations. |
| Stecca | World's End | fail | 0.90 | Stecca is a bright, modern Chelsea Italian restaurant with white tablecloths and classic regional dishes, but lacks the dim, moody evening lighting for the guide. |
| Stem | East Marylebone | fail | 1.00 | This website is a guide to Michelin-starred dining rather than an actual restaurant. |
| Studio Gauthier | St Giles | fail | 0.90 | Brightly situated within a modern cultural building, this plant-based spot lacks the intimate, low-lit atmosphere required for the guide. |
| Sublime Pizzeria | Woodberry Down | unsure | 0.80 | Not enough evidence either way. |
| Sud Italia | Spitalfields | fail | 0.95 | Sud Italia is a market stall and food truck serving authentic Neapolitan pizza in Spitalfields, offering casual counter service rather than an intimate evening atmosphere. |
| Supercute Brewhouse | Loughborough Junction | fail | 0.90 | A lively craft beer taproom focused on community events and buzzing social nights. |
| Taormina | Paddington | fail | 1.00 | This venue is currently unavailable. |
| Tap and Bottle Wine Bar | The Borough | fail | 1.00 | This venue's website appears to be repurposed for online gambling content and offers no evidence of being a candlelit or romantic wine bar. |
| Tasty Gyros | Grange Park | fail | 1.00 | Tasty Gyros does not fit the guide as a fast-food takeaway spot. |
| Tempio Bar & Restaurant | Temple | fail | 0.90 | A straightforward basement Italian spot that lacks the distinctive atmosphere required for the guide. |
| Terra Rossa | Blackfriars | unsure | 0.80 | Not enough evidence either way. |
| That's Amore | Temple Fortune | fail | 0.90 | A standard neighbourhood Italian pizzeria that lacks the low lighting and intimate atmosphere required for the guide. |
| The 1937 Lounge & Bar | Brook Green | fail | 1.00 | Too much of a hotel lobby to feel like a hidden neighbourhood escape. |
| The Althorp | Balham | unsure | 0.80 | Not enough evidence either way. |
| The Black Eel | Dalston | fail | 0.90 | A lively party pub focused on group games and karaoke rather than a quiet drink. |
| The Blue Posts | Soho | fail | 0.90 | A standard Soho boozer that lacks the low lighting and intimate atmosphere needed for the guide. |
| The Coach Makers Arms | Marylebone | unsure | 0.50 | Not enough evidence either way. |
| The Depot | Kidbrooke Village | fail | 0.90 | A standard suburban chain pub that lacks the distinct character and intimate charm required for the guide. |
| The Doodle Bar | St John's Estate | unsure | 0.60 | Not enough evidence either way. |
| The Engine Room | Fortis Green | fail | 0.90 | A large contemporary event space and showroom for hire rather than a candlelit neighbourhood spot. |
| The Faber Fox | Crystal Palace | fail | 0.90 | A lively local pub geared towards live sports, sharing plates, and weekend get-togethers rather than quiet romance. |
| The Forge | Seven Dials | fail | 1.00 | This venue does not fit the guide as the provided text and details are for an online gambling site. |
| The Fox | Shoreditch | fail | 0.95 | A lively Shoreditch corner pub featuring live sports, comfort food pop-ups, and private karaoke rooms. |
| The Frontline Club | Paddington | fail | 0.90 | A media club and gathering place for journalists that does not fit the guide's candlelit, intimate restaurant criteria. |
| The Griffin | Shoreditch | fail | 0.90 | The Griffin does not meet the criteria for the guide, offering a bright, bustling pub setting rather than low-lit intimacy. |
| The Horse & Groom | Shoreditch | fail | 0.95 | A lively Shoreditch pub that transforms into a busy dance venue by night, better suited for club nights than quiet drinks. |
| The Ivy St. John's Wood | St. John's Wood | unsure | 0.80 | Not enough evidence either way. |
| The Kernel Spa Road | Bermondsey Spa | fail | 0.90 | A brewery taproom focusing on fresh beers, lacking the low light and intimacy for our guide. |
| The Little Square | Mayfair | unsure | 0.20 | Not enough evidence either way. |
| The Med Kitchen | Sanderstead | unsure | 0.60 | Not enough evidence either way. |
| The Monkey | Clapham Junction | fail | 0.60 | This venue does not fit the guide due to its lack of intimate atmosphere and character. |
| The Ninth | East Marylebone | unsure | 0.50 | Not enough evidence either way. |
| The Oak | Westbourne | pass | 0.95 | Not enough evidence either way. |
| The Old Library Bar | New Cross Gate | unsure | 0.70 | Not enough evidence either way. |
| The Portrait Restaurant | Covent Garden | fail | 0.90 | A bright fourth-floor gallery restaurant overlooking Trafalgar Square, better suited for panoramic views than intimate low-lit dining. |
| The Social | East Marylebone | fail | 0.90 | A legendary late-night West End bar known for its vibrant music history, DJ sets, and wood-panelled booths. |
| The Solo Kitchen & Bar | Bethnal Green | fail | 0.95 | The Solo Kitchen & Bar is a large Mediterranean rooftop spot in Bethnal Green focused on weekend brunches and DJ nights. |
| The Virgin Queen | Bethnal Green | unsure | 0.50 | Not enough evidence either way. |
| Three Colts Tavern | Bethnal Green | fail | 0.90 | A modern, lively East London pub with a spacious industrial feel, well-suited for group hangouts and weekend socialising rather than an intimate date. |
| Through the woods | Hornsey | fail | 0.90 | A bright daytime neighbourhood restaurant that lacks the required low evening light and intimate moody atmosphere. |
| Tozi | Victoria | unsure | 0.80 | Not enough evidence either way. |
| Uffizi Pizzeria and Pasta Bar | Whipps Cross | fail | 0.60 | Uffizi Pizzeria does not feature low, warm evening lighting or the distinct intimate atmosphere required for the guide. |
| Unlock | Fish Island | unsure | 0.50 | Not enough evidence either way. |
| Vasiniko | Covent Garden | fail | 0.90 | A standard Neapolitan pizza restaurant lacking the intimate atmosphere required for the guide. |
| Venerdi | Homerton | unsure | 0.60 | Not enough evidence either way. |
| Verderame Ristorante Italiano | Westbourne Green | unsure | 0.50 | Not enough evidence either way. |
| Whitcombs | St. James's | fail | 0.90 | Whitcombs is a large hotel restaurant in Leicester Square that lacks the low-lit intimacy of an independent neighbourhood spot. |
| Wine & Mousaka | Brentham Garden Suburb | fail | 0.90 | Too brightly lit and formulaic to fit the guide's low-lit, characterful mood. |
| Yamal AlSham | Sands End | fail | 0.90 | Yamal Alsham fails to make the list due to its commercial, brightly lit chain-like feel. |
| Zaza | Enfield | fail | 0.95 | A bright and standard chain-style neighbourhood Italian restaurant lacking the low light and intimate atmosphere needed for the guide. |
| Ziani | Chelsea | unsure | 0.60 | Not enough evidence either way. |
| Zonzo | Paddington | fail | 0.60 | Zonzo is closed for a new chapter. |
| Zzetta Pizza | Canning Town | fail | 0.95 | A bright and casual neighbourhood pizzeria in Canning Town serving stone-fired pies. |
