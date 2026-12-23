# Pipeline run: 2026-12-16

*Model: `gemini-3.5-flash-lite` (Google Gemini API, free tier, so this run cost £0). About 3151k tokens.*

## 1. Found and read

500 venues were shortlisted from OpenStreetMap to fill the guide's gaps (see PRODUCT.md, pipeline step 1). The pipeline then read each venue's own website, politely: it respected robots.txt and paused between requests.

- **377 websites read**, 316 of them with photos from the venue's own site.
- **123 couldn't be read:**

| Why | Places |
|---|---|
| The website asks robots not to visit | 71 |
| The website address no longer works | 25 |
| The website refused the visit | 18 |
| No website of its own | 8 |
| The website was down or unreachable | 1 |

## 2. What the AI decided

The AI checked each of the 377 readable places against the entry rule (low, warm light **and** romantic or intimate) and tagged the ones that might pass.

| Verdict | Places | What happens |
|---|---|---|
| Pass | 26 | Owner reviews |
| Unsure, confidence 0.6 or above | 71 | Owner reviews |
| Unsure, below 0.6 | 25 | Left out (listed below) |
| Fail | 255 | Left out (listed below) |

For this first run nothing went on the site automatically: the answer-key test (`docs/accuracy-report.md`) showed place types weren't reliable enough yet. **64 places went to the review spreadsheet**, plus 5 random spot checks from the left-out places, to catch the AI being too strict.

## 3. The owner's review

| Decision | Places |
|---|---|
| Kept as the AI tagged them | 13 |
| Kept after fixing tags | 1 |
| Rejected | 50 |
| Not decided yet | 5 |

**Added to the site: 14 AI-recommended places.**

Spot checks: 0 of 5 decided. None kept so far.

## 4. Left out

| Place | Area | AI verdict | Confidence | Why |
|---|---|---|---|---|
| 1947 Restaurant & Bar | Aldgate | fail | 1.00 | 1947 Restaurant & Bar does not fit the guide due to its bright, standard dining room lighting and lack of romantic intimacy. |
| 3thirty | Shoreditch | fail | 1.00 | Not a restaurant or bar, but a hair salon in Shoreditch. |
| 7even Restaurant | Chadwell Heath | fail | 1.00 | This venue's website has been taken over by online gambling spam and is not a restaurant. |
| 8slices Pizzeria | Custom House | fail | 0.90 | A straightforward neighbourhood pizzeria that lacks the candlelit atmosphere and distinct character required for the guide. |
| Abshar | Barkingside | fail | 1.00 | A casual Persian restaurant that does not feature low lighting or intimate candlelit atmosphere. |
| al Zayt | Stratford | fail | 1.00 | Al Zayt does not qualify for the guide as it lacks low lighting and atmospheric character. |
| Aladdin's Shisha Lounge | Seven Kings | fail | 1.00 | A loud shisha lounge geared towards large parties and stag dos rather than quiet romance. |
| Amber Restaurant | Whitechapel | unsure | 0.60 | Not enough evidence either way. |
| Amerigo Vespucci | Canary Wharf | fail | 0.95 | A bright corporate Italian restaurant in Canary Wharf that lacks the low lighting and intimacy required for the guide. |
| Ara Restaurant | Aldgate | unsure | 0.70 | Not enough evidence either way. |
| Ark | South Woodford | fail | 1.00 | This venue's website appears hijacked by an online betting app, offering no information or evidence of a restaurant. |
| Artisan Burgers | Harold Wood | fail | 1.00 | A casual burger spot focused on collection and delivery rather than romantic candlelit dining. |
| Asado Steakhouse | Cann Hall | unsure | 0.80 | Not enough evidence either way. |
| Bangers | Shoreditch | fail | 1.00 | A bright, fast-paced breakfast spot designed for morning queues rather than lingering romance. |
| BAO Noodle Shop | Shoreditch | fail | 0.90 | A popular spot focused on Taiwanese noodles and bao rather than low evening light or intimacy. |
| Barbarella | Canary Wharf | fail | 0.90 | A lively, large-scale 1970s cinematic Italian restaurant in Canary Wharf that leans heavily into theatrical design. |
| Baza Bar and Grill | Leytonstone | fail | 0.90 | Baza Bar and Grill does not fit the guide as the venue focuses on live sports and vibrant events rather than low-lit intimacy. |
| Bengal Curry House | Walthamstow Village | fail | 0.90 | A straightforward neighbourhood curry house focused primarily on takeaway and delivery. |
| BiFe | Aldgate | unsure | 0.60 | Not enough evidence either way. |
| Bigoli Fresh Pasta | Shoreditch | fail | 1.00 | A counter-service pasta bar focused on quick meals and takeaway rather than an intimate evening out. |
| Black Cardamom | Hackney | fail | 1.00 | Black Cardamom is a takeaway and delivery spot focusing on Indian and Bangladeshi dishes, meaning it doesn't offer a candlelit dine-in experience. |
| Black Tap | East Village | fail | 0.95 | A high-energy international burger and milkshake joint built around novelty desserts and classic American diner styling rather than romance. |
| Blacklock | Shoreditch | unsure | 0.70 | Not enough evidence either way. |
| Bobo & Wild | East Village | fail | 0.95 | A daytime neighbourhood cafe chain focused on speciality coffee and brunch, lacking the intimate evening atmosphere required for the guide. |
| Bread Street Kitchen & Bar - Limehouse | Limehouse | fail | 0.90 | A bright, corporate riverside spot by Gordon Ramsay that misses the intimate, personal warmth required for the guide. |
| Brother Marcus | Canary Wharf | unsure | 0.60 | Not enough evidence either way. |
| Café Route | Dalston | fail | 0.95 | A daytime Mediterranean cafe and grab-and-go spot that lacks the low evening lighting and intimate character required for the guide. |
| Café Spice Namasté | Gallions Reach | fail | 1.00 | This venue is currently closed. |
| Calabash | Stratford | fail | 1.00 | This venue does not fit the guide due to a lack of evidence regarding low lighting and romantic or intimate character. |
| Camino | Bishopsgate Without | fail | 0.90 | Too brightly lit and lively for the guide, with a modern Spanish restaurant feel rather than an intimate escape. |
| Carbobar | Fish Island | unsure | 0.70 | Not enough evidence either way. |
| Chai Ki | Canary Wharf | fail | 1.00 | This venue is permanently closed. |
| Chambers | Victoria Park Village | fail | 0.95 | A straightforward neighbourhood spot that lacks the low lighting and intimacy required for the guide. |
| Champagne Route | Wapping | unsure | 0.80 | Not enough evidence either way. |
| Che-Men | Shacklewell | fail | 0.90 | Che-Men fails to meet the guide's criteria as it functions primarily as a bright daytime cafe rather than an intimate, low-lit evening spot. |
| Chicos | Walthamstow Village | fail | 1.00 | A fast-food style burger spot geared towards takeaway and quick comfort food rather than candlelit romance. |
| China Palace | Custom House | fail | 0.90 | China Palace does not fit the guide due to its bright, standard restaurant atmosphere without intimate lighting or unique character. |
| Circle & Slice | Whitechapel | fail | 1.00 | This place does not fit the guide as it is a daytime pizza counter geared towards office deliveries and casual quick bites. |
| Cirilo Noodle Bar and Grill | East Smithfield | fail | 1.00 | This venue's website has been taken over by spam and is unsuitable for the guide. |
| Cirrik | Shacklewell | unsure | 0.70 | Not enough evidence either way. |
| Citi Kitchen | Gants Hill | fail | 1.00 | Citi Kitchen is an external catering and event service specializing in Asian weddings and banquets, rather than a permanent restaurant space. |
| City Place | Wanstead | fail | 1.00 | A bright high-street café that lacks the moody atmosphere and intimate charm required for the guide. |
| Crave | Seven Kings | fail | 1.00 | This venue's website is currently suspended and no information is available. |
| Darkhorse | East Village | unsure | 0.70 | Not enough evidence either way. |
| De Roya lounge grill & bar | Roding Riverside | fail | 0.90 | A lively Mediterranean lounge and grill geared towards weekend entertainment and group celebrations rather than intimate candlelit dining. |
| Del74 | Shacklewell | fail | 0.90 | A vibrant Dalston spot for tacos and margaritas, better suited to a lively dinner with friends than quiet intimacy. |
| Divino | Gants Hill | fail | 1.00 | This venue does not fit the guide as its website points to online gambling rather than a restaurant. |
| Docksider | Custom House | fail | 1.00 | A bright hotel restaurant that lacks the intimate atmosphere and character required for the guide. |
| Dragon Chef | Ratcliffe | fail | 1.00 | Dragon Chef is a takeaway service focused on home delivery rather than an intimate dining room. |
| Elondi | East Village | fail | 0.90 | A hotel-based restaurant in Stratford that lacks the intimate atmosphere and unique character suited for the guide. |
| Emilia's Pasta | East Smithfield | fail | 0.90 | A bright, lively fresh pasta spot that lacks the low lighting and intimate atmosphere required for the guide. |
| Etles Uyghur Restaurant | Walthamstow Village | fail | 0.90 | A takeaway-focused neighbourhood spot that lacks the low lighting and intimate atmosphere required for the guide. |
| Express Tavern | Strand-on-the-Green | fail | 0.90 | The Express Tavern is a lively historic pub near the stadium, built for match-days and pub classics rather than intimate dates. |
| Facing Heaven | Hackney | fail | 0.90 | This venue does not fit the guide due to a lack of evidence regarding low lighting and intimate atmosphere. |
| Famous 3 Kings | West Kensington | fail | 0.95 | A large, bright commercial chain pub that lacks the intimate atmosphere and character required for the guide. |
| Fano | East Village | fail | 0.95 | Fano fails to make the guide because its bright, modern shopping plaza setting and large windows do not offer the low, warm evening lighting required. |
| Faulkners | Dalston | fail | 1.00 | A classic local fish and chip shop that does not offer low lighting or an intimate atmosphere. |
| Field Notes | Hackney | fail | 1.00 | Field Notes is a culinary creative studio and consultancy, not a permanent restaurant open for evening bookings. |
| Figo | East Village | fail | 0.90 | Figo does not fit the guide due to its bright, modern commercial restaurant feel. |
| Filika Restaurant | Wanstead | fail | 0.90 | Filika Restaurant does not meet the guide's lighting and character requirements for candlelit and intimate venues. |
| Filly Brook | Leytonstone | fail | 0.90 | Too brightly lit and spacious to feel truly intimate, despite its community charm and local craft drinks. |
| Finks Salt and Sweet | Brownswood Park | fail | 0.95 | A daytime neighbourhood spot for coffee and baked goods rather than an intimate evening destination. |
| Fire Bean | Gants Hill | fail | 1.00 | Does not fit the guide as it is a takeaway-style Mexican spot with no visible candlelit or intimate character. |
| Fremantle Bar & Kitchen | Custom House | unsure | 0.70 | Not enough evidence either way. |
| Fuji | West Hackney | unsure | 0.70 | Not enough evidence either way. |
| Fumiko | Hornchurch | fail | 0.80 | Fumiko does not meet the guide's criteria due to a lack of evidence regarding low, warm lighting and distinct venue character. |
| G. Kelly | Bow | fail | 0.90 | A traditional East End pie and mash shop that lacks the low evening lighting and intimacy required for the guide. |
| Gallio | Canary Wharf | fail | 0.90 | A modern commercial restaurant space that lacks the intimate lighting and character suited for the guide. |
| Galvin Bistrot & Bar | Spitalfields | unsure | 0.80 | Not enough evidence either way. |
| Goat | World's End | fail | 1.00 | This venue's website appears to have been repurposed for online casino comparisons and offers no evidence of a restaurant or romantic atmosphere. |
| Green Goose | Bow | fail | 0.90 | A handsome East End corner boozer with a lively neighbourhood atmosphere, better suited for community quizzes and pints with mates than an intimate date night. |
| Green Papaya | Hackney | fail | 0.90 | Brightly lit and casual, this spot serves Vietnamese and Xi'an dishes but lacks the moody atmosphere and romantic intimacy required for the guide. |
| Grow, Hackney | Hackney Wick | unsure | 0.60 | Not enough evidence either way. |
| Gugsu | Whitechapel | fail | 1.00 | A fast-casual spot focused on quick Pan-Asian bowls, entirely lacking the low light and intimate atmosphere required for the guide. |
| Guinness Open Gate Brewery London | Seven Dials | fail | 0.95 | A large-scale corporate brewery experience in Covent Garden dedicated to brand tours and tasting events. |
| Gujarati Rasoi | Shacklewell | fail | 1.00 | Gujarati Rasoi does not have a dining room suitable for the guide, focusing instead on market stalls and home delivery. |
| Haché Burgers Chelsea | World's End | fail | 1.00 | A burger restaurant chain that does not fit the guide's criteria. |
| Hackney Garden | Hackney Wick | fail | 1.00 | Not suitable for the guide as it functions primarily as a local takeaway. |
| Halal | Aldgate | fail | 0.60 | A historic East London curry house that lacks the intimate lighting and atmospheric room required for the guide. |
| Handi Restaurant | Old Ford | fail | 0.90 | A straightforward local spot offering a broad mix of food with no indication of candlelit romance or intimate character. |
| Heavenly Desserts | Gallions Reach | fail | 0.60 | A bright, modern dessert chain that lacks the low lighting and independent warmth required for the guide. |
| Henson’s Bar | Soho | unsure | 0.80 | Not enough evidence either way. |
| Hera | East Village | unsure | 0.70 | Not enough evidence either way. |
| Heroica Lounge | Custom House | fail | 0.90 | A double-decker pizza bus and rooftop by the Docklands. |
| Hokkaido | Chingford | fail | 0.95 | A bright, interactive teppanyaki restaurant focused on entertainment and grilled dishes rather than an intimate atmosphere. |
| Homies on Donkies | Leytonstone | fail | 0.90 | Fails because there is no evidence of low warm lighting or an intimate candlelit atmosphere. |
| Hot May Pot Pot | Hans Town | fail | 0.90 | The venue website provides no evidence of a candlelit or intimate atmosphere. |
| Hotto Potto | Aldgate | fail | 0.95 | Brightly lit modern hot pot restaurant that does not match the guide's low-lit, intimate criteria. |
| House of MoMo | Dalston | fail | 0.90 | House of Momo does not fit the guide due to its brightly lit, casual takeaway-style setting. |
| HS & Co | Stratford | fail | 0.90 | HS & Co fails to make the guide because its dining room is too brightly lit and lacks distinct independent character. |
| Hullabaloo | Greenwich Town Centre | fail | 0.95 | Hullabaloo is too brightly lit and casual to offer the intimate atmosphere required for the guide. |
| HUŎ | World's End | unsure | 0.60 | Not enough evidence either way. |
| I Love GYOZA | Frognal | fail | 1.00 | A family-friendly spot that does not fit the guide's low-lit, intimate style. |
| ii-ma Sushi | Sutton New Town | fail | 0.90 | A straightforward neighbourhood sushi restaurant in Sutton with no indication of low light or romantic atmosphere. |
| Il Bianco | Blackwall | fail | 0.95 | A bright modern Italian restaurant in Docklands that lacks the candlelit intimacy and character required for the guide. |
| Imone | New Malden | fail | 0.90 | A straightforward Korean neighbourhood restaurant on the high street, lacking the low evening light and distinct atmosphere required for the guide. |
| Indian Essence | Petts Wood | unsure | 0.60 | Not enough evidence either way. |
| Indian Fusion Kitchen | Tulse Hill | fail | 1.00 | This venue does not fit the guide as the website and photos only show food with no evidence of atmosphere or low lighting. |
| Indian Oasis | The Wrythe | fail | 0.90 | Indian Oasis lacks the low warm lighting and romantic intimacy required for the guide. |
| Indiya | Broom Hill | fail | 0.95 | A standard suburban curry house that lacks the dim lighting and intimate character required for the guide. |
| Iro Sushi | Mercator Estate | fail | 1.00 | A quick-service sushi chain focused mainly on takeaway and delivery rather than romantic dining. |
| IRO Sushi | Frognal | fail | 1.00 | A brightly lit, casual high-street sushi chain branch that does not offer a romantic or candlelit atmosphere. |
| J&D Kebab 2 | Pickhurst | fail | 1.00 | A standard local takeaway kebab shop offering delivery and collection. |
| Jams on the Hill | Beckenham | fail | 0.90 | A casual all-day dining spot focused on brunch, comfort food and cocktails. |
| Jatra Restaurant Stockwell | Stockwell Park | fail | 0.90 | A bright, modern pan-Asian fusion restaurant lacking the moody intimacy required for the guide. |
| Jaxon's Eating House | Cranham | fail | 1.00 | This venue does not fit the guide as it functions as an administrative booking platform for funerals and golf societies. |
| Jazz @ Pizza Express | Soho | fail | 0.90 | A music-first basement venue that belongs to a commercial chain, missing the intimate neighbourhood warmth the guide looks for. |
| Jim & Tonic | Mill Meads | fail | 0.90 | Too bright and large-scale for an intimate date, focusing instead on busy outdoor courtyard drinks. |
| Jin Go Gae | West Barnes | fail | 0.90 | Does not fit the guide due to a lack of evidence regarding low lighting or romantic atmosphere. |
| Joice Cafe | Wanstead | fail | 0.95 | A bright daytime cafe serving breakfast and coffee, lacking the low evening light for the guide. |
| Jose Pizarro | Purbrook Estate | fail | 1.00 | This is an online gambling website rather than a restaurant or bar. |
| Joy Indian Cuisine | Seething Wells | fail | 0.95 | A bright, spacious suburban Indian restaurant that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| Jumbi | Clifton Estate | fail | 0.90 | Jumbi is a bustling hi-fi music bar and restaurant in Peckham focused on vinyl records, rum cocktails, and Caribbean flavours. |
| Junglees | Barkingside | fail | 1.00 | Junglees in Barkingside does not fit the guide as it is a casual burger joint. |
| K Town | New Malden | fail | 1.00 | An all-you-can-eat Korean barbecue spot that lacks the intimate atmosphere required for the guide. |
| Kaabo Lounge | Callis Yard | fail | 0.60 | Kaabo Lounge does not fit the guide as it is a modern lounge and buffet venue rather than an intimate, low-lit romantic spot. |
| Kaboom | Silvertown | fail | 0.90 | A modern shisha lounge and grill in Silvertown with a vibrant, brightly lit atmosphere that misses out on romantic intimacy. |
| Kahani | Hans Town | unsure | 0.70 | Not enough evidence either way. |
| Kaifangs | Sundridge | fail | 0.90 | A buffet-focused Chinese restaurant that lacks the intimate atmosphere and romantic character required for the guide. |
| Kaosarn | Brixton | fail | 0.95 | Too bright and casual to fit the guide's low-lit mood. |
| Katchori | Elephant and Castle | unsure | 0.80 | Not enough evidence either way. |
| Kavi Cafe | Selsdon | fail | 1.00 | This is a casual takeaway and delivery spot rather than an intimate candlelit destination. |
| Kaze Lounge | Greenwich Town Centre | fail | 0.60 | A glamorous, high-energy Pan-Asian restaurant and shisha lounge with a sleek contemporary bar. |
| Kebaby | Morden | fail | 1.00 | A bright and functional kebab shop focused purely on quick takeaway collections. |
| Kefi | New Malden | fail | 0.90 | A standard Greek restaurant with no evidence of the low evening light or intimate atmosphere required for the guide. |
| Keonbae Barbeque & Beer | Silvertown | fail | 0.90 | Keonbae Barbeque & Beer fails to meet the guide's criteria due to its bright, modern restaurant setting lacking low lighting and intimate atmosphere. |
| Kervan Kitchen | Gidea Park | fail | 0.90 | A suburban Turkish restaurant that lacks the intimate atmosphere and historic charm required for the guide. |
| Kesar | East Greenwich | fail | 0.60 | This venue does not fit the guide as it lacks the necessary intimate atmosphere and low lighting. |
| Kilikya's | East Smithfield | fail | 1.00 | This venue's website is currently inactive and for sale. |
| Kin + Deum | Bermondsey Village | fail | 0.90 | Kin + Deum does not fit the guide due to a lack of evidence regarding low lighting or atmospheric interior character. |
| Kings Arms | Hurlingham | fail | 0.95 | A lively local sports pub geared towards match days and darts rather than candlelit romance. |
| KOI Ramen Bar | Aldgate | fail | 0.90 | A casual ramen spot that does not fit the guide's low-lit, intimate atmosphere. |
| KOKUM | East Dulwich | unsure | 0.60 | Not enough evidence either way. |
| Kome Express | Hackney | fail | 1.00 | This venue does not fit the guide as it focuses on casual dining and takeaway with no evidence of low, warm evening lighting or romantic character. |
| Kotch! | Maryland | fail | 0.90 | A casual neighbourhood spot for pizza that lacks the intimate atmosphere required for the guide. |
| Koyal | Seething Wells | unsure | 0.60 | Not enough evidence either way. |
| KTM ROX | Feltham | fail | 0.90 | A lively Nepalese restaurant and bar in Feltham hosting weekend live music and private events, lacking the intimate charm required for the guide. |
| Kultured | Soho | fail | 1.00 | Not a venue for the guide, but an online shop selling artisan British miso. |
| Kuramoh Lounge | Plashet | fail | 0.90 | A brightly lit East London lounge and restaurant serving Nigerian dishes. |
| La Bella Vita | Leytonstone | fail | 0.90 | This venue does not fit the guide as there is no evidence of low, warm evening light or an intimate atmosphere. |
| La Chingada | Bermondsey | fail | 1.00 | This venue has closed down. |
| La Figa | Ratcliffe | fail | 0.90 | A modern Italian restaurant in Limehouse serving classic dishes, lacking the low light and intimate atmosphere required for the guide. |
| La Gioconda | Hornsey | fail | 0.90 | A standard local pizzeria that does not feature low lighting or intimate atmosphere. |
| La mia Mamma Battersea | Clapham Junction | unsure | 0.60 | Not enough evidence either way. |
| La Nonna | The Borough | fail | 1.00 | A loud, sports-focused railway arch venue built for big match days and large groups rather than a quiet date night. |
| La Patagonia | Somers Town | unsure | 0.60 | Not enough evidence either way. |
| La Pizzeria Italiana | Hither Green | unsure | 0.70 | Not enough evidence either way. |
| La Saporita | Stroud Green | fail | 0.95 | A bright neighbourhood pizzeria that lacks the moody lighting and intimacy for this guide. |
| LaDuDu | Twyford | fail | 0.95 | A modern, brightly lit neighbourhood Vietnamese eatery with no candlelit or intimate atmosphere. |
| Lahore Karahi | Upper Tooting | fail | 1.00 | Lahore Karahi does not feature the low lighting or intimate atmosphere required for the guide. |
| Lahore Kebab House | St. George in the East | fail | 1.00 | A brightly lit, bustling kebab house focused entirely on hearty food rather than a candlelit, romantic atmosphere. |
| Lal Baag | West Norwood | fail | 0.95 | Lal Baag fails the guide because it is a brightly lit, standard neighbourhood curry house rather than an intimate or low-lit space. |
| Lamplighter | Lampton | fail | 0.90 | This is a standard local sports pub focused on cheap drinks and live matches rather than romantic intimacy. |
| Lanterna | Fish Island | fail | 1.00 | Too bright and industrial to fit the guide's low-lit, intimate mood. |
| Lass O' Richmond Hill | Petersham | unsure | 0.60 | Not enough evidence either way. |
| LayaLina | Hans Town | fail | 0.90 | A modern Lebanese restaurant in Knightsbridge with a bright, contemporary interior that lacks low, intimate lighting. |
| Le Chamarel | Hornsey Park | fail | 0.90 | Le Chamarel does not fit the guide as there is no evidence of low evening light or intimate character. |
| Lemonia | Primrose Hill | fail | 0.90 | A long-running neighbourhood Greek restaurant that lacks the intimate lighting and distinct atmosphere required for the guide. |
| Leños & Carbon | Elephant and Castle | fail | 0.90 | A bright, family-friendly Colombian spot that feels more like a community celebration than a candlelit date night. |
| Levant | Mercator Estate | fail | 0.95 | A bright local Turkish spot focused on takeaways and casual dining rather than an intimate evening out. |
| Lezziz Charcoal Grill | Willesden Green | fail | 0.95 | A busy neighbourhood Turkish grill in Willesden serving charcoal-cooked meats in a bright, modern dining room. |
| Limoncello | Longlands | unsure | 0.70 | Not enough evidence either way. |
| Little Dessert Shop | Clockhouse | fail | 1.00 | A chain dessert parlour focused on sweet treats rather than romantic or intimate dining. |
| Little Ku | Seven Dials | fail | 0.95 | A lively Soho cocktail bar geared towards karaoke nights and drag events rather than quiet intimacy. |
| Lobster & Grill | Sutton New Town | fail | 1.00 | This venue lacks the evidence of low warm lighting and intimate character required for the guide. |
| Locale | Waterloo | fail | 1.00 | The venue website provides no information or interior details. |
| Locanda Ottoemezzo | South Kensington | unsure | 0.60 | Not enough evidence either way. |
| Lokanta | Greenwich Town Centre | fail | 0.90 | Lokanta fails to qualify due to its bright, standard restaurant dining and terrace setup rather than a low-lit, intimate atmosphere. |
| Lokkum Bar & Grill | Hale End | fail | 0.90 | A high-energy, glamorous Turkish grill and cocktail bar focused on lively group dining and celebrations. |
| Lokma | Purbrook Estate | fail | 0.60 | A Turkish restaurant chain with a branch inside a modern shopping centre. |
| London House | Battersea | fail | 0.95 | A bright, corporate chain restaurant that lacks the intimate atmosphere required for the guide. |
| LondonNaru | Greenwich Town Centre | fail | 0.95 | A brightly lit casual Korean restaurant that lacks the intimate atmosphere required for the guide. |
| Lorenzo | Crystal Palace | fail | 0.90 | A cheerful family-run neighbourhood pizzeria designed for casual suppers rather than candlelit romance. |
| Lots Road | Lot's Village | unsure | 0.60 | Not enough evidence either way. |
| Love A Slice | Beckenham | fail | 1.00 | A dessert shop focused on cheesecakes and delivery, with no candlelit romance or atmosphere to speak of. |
| Lugana | Elmers End | fail | 0.90 | A contemporary Italian restaurant in Beckenham that lacks the intimate atmosphere and low lighting required for the guide. |
| Luigi's | Gants Hill | fail | 0.90 | A long-running, family-run suburban Italian restaurant that lacks the intimate lighting and atmospheric edge required for the guide. |
| Lupins | The Borough | fail | 1.00 | This neighbourhood restaurant is now permanently closed and operates solely as an event catering company. |
| Luppolo | Wanstead | fail | 0.90 | Luppolo is a bright and buzzing neighbourhood spot in Wanstead, but it misses the intimate, candlelit mood we look for. |
| M. Manze | Purbrook Estate | fail | 0.95 | A historic London pie and mash shop with traditional interiors, but lacks the low, warm evening lighting required for the guide. |
| Machan Kitchen - Sri Lankan Restaurant | Clerkenwell | unsure | 0.60 | Not enough evidence either way. |
| Madame Vy | Seething Wells | fail | 0.90 | Madame Vy does not fit the guide as the dining room is brightly lit by daylight and lacks the required low, warm evening atmosphere. |
| Made in Brasil | Chalk Farm | fail | 0.95 | Made in Brasil is a lively Camden spot focused on vibrant parties, bottomless brunches, and Brazilian food rather than low-lit romance. |
| Made in Camden | Chalk Farm | fail | 1.00 | A large-scale music and events venue with high-capacity spaces rather than an intimate local room. |
| Mai Sushi | Somers Town | fail | 0.90 | A straightforward neighbourhood Japanese spot that lacks the low lighting and distinct character required for the guide. |
| Mai Thai Deli | Wandsworth | fail | 0.90 | This long-running family Thai restaurant on The Broadway focuses on classic homestyle cooking rather than intimate evening romance. |
| Maizbaan | Morden | unsure | 0.60 | Not enough evidence either way. |
| Mama Fifi | High Barnet | fail | 0.95 | A bright modern Mediterranean restaurant in High Barnet lacking the moody lighting and cosy character required for the guide. |
| Mamma Dough | Brixton | fail | 0.90 | Brightly lit and casual, Mamma Dough doesn't offer the moody evening atmosphere required for the guide. |
| Mamma Mia! The Party | Greenwich Peninsula | fail | 1.00 | A large-scale theatrical dinner show experience with a themed Greek taverna set, built for big party groups rather than intimate dining. |
| Mamma Santissima | South Hampstead | fail | 0.60 | This lively local pizzeria offers a bright, family-friendly space without the dim lighting or intimacy required for the guide. |
| Mamuśka! | Waterloo | fail | 0.95 | Mamuśka! is a large, bustling Polish restaurant under the railway arches near Waterloo, better suited for hearty dumplings and groups than a romantic candlelit date. |
| Mangal Ocakbaşı | Shacklewell | fail | 1.00 | This venue's website does not provide information about a restaurant. |
| Mango | Borough Market | unsure | 0.80 | Not enough evidence either way. |
| Manitoba Tigella | St Giles | fail | 1.00 | This venue does not fit the guide as the provided website content is unrelated spam. |
| manna | Primrose Hill | fail | 0.95 | This venue does not fit the guide as it lacks the required low, warm lighting and intimate atmosphere. |
| Maple Restaurant | Sanderstead | fail | 0.95 | A bright, modern suburban restaurant and café that lacks the moody lighting and intimate atmosphere required for the guide. |
| Masala Inn | Upton | fail | 0.95 | A standard suburban curry house that lacks the dim lighting and intimate character required for the guide. |
| Masalchi by Atul Kochhar | Brent | fail | 0.95 | A bright, modern Indian restaurant near the arena that is too functional and well-lit for a romantic evening out. |
| Matthew's Kitchen Seafood & Grill | Whetstone | fail | 0.90 | A brightly lit neighbourhood seafood spot that lacks the low evening lighting and intimate character required for the guide. |
| Max's Sandwhich Shop | Stroud Green | fail | 1.00 | A famous local sandwich shop focused entirely on daytime casual dining rather than low-lit romance. |
| Mazar Restaurant | Battersea | fail | 0.95 | A bright Battersea Square spot serving Lebanese mezze, lacking the low light and intimate feel for the guide. |
| Meat et-Doner | Southgate | fail | 0.95 | A bright, modern Turkish restaurant in Southgate focused on döner and grilled meats. |
| Medlar | World's End | unsure | 0.70 | Not enough evidence either way. |
| MEET Quarter | Wandsworth | fail | 0.90 | A modern European steakhouse and bar in Wandsworth that lacks the candlelit intimacy and distinct character required for the guide. |
| Meet W.G | Morden | fail | 0.90 | This venue does not fit the guide as there is no evidence of low evening lighting or intimate character. |
| Megan's | Surbiton | fail | 0.90 | A brightly lit, bustling neighbourhood spot that lacks the low lighting and intimacy required for the guide. |
| Megan’s | Hampton Wick | fail | 0.90 | A bright and bustling neighbourhood chain spot that lacks the intimate, low-lit atmosphere required for the guide. |
| Mehmaan | Crook Log | fail | 0.60 | This venue does not fit the guide as it is a high street restaurant focused on takeaway and tribute nights rather than a candlelit, intimate escape. |
| Melanzana | Battersea | unsure | 0.70 | Not enough evidence either way. |
| Memories of India | South Kensington | unsure | 0.70 | Not enough evidence either way. |
| Memsaheb | Cubitt Town | fail | 0.90 | An ordinary takeaway and restaurant spot with no atmosphere suited to the guide. |
| Men | Homerton | fail | 0.90 | A casual noodle shop that does not fit the guide's candlelit and intimate criteria. |
| Meraki Bar | East Marylebone | unsure | 0.60 | Not enough evidence either way. |
| Merli's Cuisine | Southgate | fail | 0.95 | A bright and spacious Mediterranean restaurant that lacks the intimate atmosphere and low lighting required for the guide. |
| Meze Mangal Turkish restaurant | New Cross | fail | 0.90 | Meze Mangal does not fit the guide as it lacks the necessary low lighting and intimate atmosphere. |
| Michael Nadra | Chalk Farm | fail | 0.90 | Michael Nadra does not fit the guide's low-lit, intimate criteria, offering instead a bright, contemporary dining and bar space. |
| Midpoint Restaurant | Manchester Estate | unsure | 0.80 | Not enough evidence either way. |
| Miko’s Ecuadorian & Spanish Kitchen | Elephant and Castle | fail | 0.95 | A modern development restaurant serving Ecuadorian and Spanish plates, but lacking the low lighting and atmospheric interior required for the guide. |
| Mikuniya | Swiss Cottage | fail | 0.90 | A Japanese fishmonger and sushi supplier with no evidence of candlelit or intimate evening spaces. |
| Mildreds | Chalk Farm | fail | 0.60 | A bright, lively vegan spot serving globally inspired dishes in an easygoing, plant-filled dining room. |
| Mimi e Coco | Sutton | fail | 0.90 | A bright neighbourhood Italian restaurant in Cheam that lacks the low lighting and mood for the guide. |
| Miso Noodle Bar | Broom Hill | fail | 1.00 | Miso Noodle Bar does not fit the guide as it is a casual, brightly lit noodle chain rather than an intimate or candlelit destination. |
| Mogul | Ratcliffe | fail | 1.00 | This Indian restaurant is currently closed for refurbishment and does not fit the guide. |
| Mojito | Sanderstead | fail | 1.00 | A takeaway spot focused on burgers and pizzas rather than an atmospheric place for a date. |
| Mora Meza Bar & Restaurant | Raynes Park | fail | 0.90 | This venue does not fit the guide due to its focus on large events and live music rather than an intimate, candlelit atmosphere. |
| Mountain View Restaurant | East Greenwich | fail | 0.95 | A brightly lit neighbourhood restaurant serving Nepalese and Indian classics in East Greenwich. |
| Mr Fogg's Gin Club | Soho | fail | 0.95 | Too loud, bright and theme-park-like for a quiet drink, with sports screens and a focus on novelty hat displays. |
| Mr Fogg's House of Botanicals | East Marylebone | fail | 0.90 | A lively themed tavern with a botanical concept, better suited for casual group drinks than an intimate date. |
| Mukkebi | Finsbury Park | fail | 0.90 | Mukkebi does not fit the guide due to a lack of evidence for low lighting or an intimate, romantic atmosphere. |
| Munal Tandoori | Wandsworth | fail | 0.90 | A straightforward neighbourhood curry house that lacks the dim lighting and distinct atmosphere required for the guide. |
| Mystic Burek | Upper Sydenham | unsure | 0.60 | Not enough evidence either way. |
| Naan Staap | Upper Tooting | fail | 0.95 | Naan Staap is a casual street food spot focused on stuffed naans and karak chai rather than candlelit romance. |
| Natural Kitchen | Waterloo | fail | 0.95 | A bright and bustling all-day spot that lacks the intimate lighting and character for a quiet date. |
| Nazmin's | Earlsfield | fail | 1.00 | This venue does not provide enough evidence of low lighting or character to fit the guide. |
| New Sweet N' Sour | Shepherd's Bush | fail | 0.60 | This is an online gambling website rather than a physical restaurant or venue. |
| New Viceroy | Charlton | fail | 1.00 | A takeaway service focused on seafood delivery, lacking any dine-in atmosphere. |
| No 3 at Nightingale Place | Abbeville Village | fail | 0.95 | This modern retirement village restaurant lacks the moody lighting and independent charm required for the guide. |
| Nordic Bar | East Marylebone | fail | 1.00 | A loud and energetic party bar geared towards live sports, games, and large groups. |
| NQ64 | Soho | fail | 0.95 | A loud, neon-lit arcade bar built for gaming and retro consoles rather than quiet romance. |
| Number One Thai | Sutton New Town | fail | 0.90 | A standard suburban Thai restaurant that lacks the low lighting and romantic character needed for the guide. |
| O Ver | Borough Market | unsure | 0.60 | Not enough evidence either way. |
| Oddfellows Arms | Pinner | fail | 1.00 | This venue does not belong in the guide as its website and details refer entirely to an online casino rather than a candlelit London establishment. |
| Ole Kyiv | Chislehurst West | unsure | 0.80 | Not enough evidence either way. |
| Olivelli | East Dulwich | fail | 0.90 | Brightly lit and lively, this neighbourhood Italian is better suited to family suppers than intimate, moody date nights. |
| Olives & Meze | Upper Tooting | fail | 0.95 | A bright, counter-service spot focused on fast Mediterranean meals rather than an intimate evening atmosphere. |
| OMA | Borough Market | unsure | 0.60 | Not enough evidence either way. |
| Onde Onde | Hampton Wick | fail | 0.90 | Bright and casual Malaysian eatery that lacks the low lighting and intimate feel required for the guide. |
| Opium | Soho | unsure | 0.70 | Not enough evidence either way. |
| Oriole Bar | Seven Dials | unsure | 0.60 | Not enough evidence either way. |
| Osteria Antica Bologna | Clapham Junction | unsure | 0.60 | Not enough evidence either way. |
| Other Side Fried | Brixton | fail | 1.00 | A fried chicken joint that lacks the intimate atmosphere and character needed for the guide. |
| Pad Thai Story | Wandsworth | fail | 1.00 | A casual local spot focused on Thai street food and delivery rather than an intimate evening room. |
| Padella | Borough Market | unsure | 0.70 | Not enough evidence either way. |
| Palms | Beckenham | fail | 0.90 | Fails to meet the guide's criteria as there is no evidence of low evening lighting or an intimate, characterful room. |
| Paloma | Beckenham | fail | 0.90 | Bright and lively Latin American high street spot geared towards vibrant dinners and drinks rather than intimate romance. |
| Phakoon Thai Kitchen | Earlsfield | fail | 0.95 | A bright and straightforward local Thai restaurant, better suited to casual dinners with friends than a candlelit date. |
| Princess Victoria | White City Estate | unsure | 0.80 | Not enough evidence either way. |
| Raj of India | Shepherd's Bush | fail | 0.90 | An established local curry house that lacks the intimate atmosphere and character required for the guide. |
| Rajput | Shepherd's Bush | fail | 0.90 | Rajput is a standard neighbourhood curry house with a bright interior, lacking the intimate atmosphere required for the guide. |
| Rose and Crown | Heston | fail | 0.60 | A standard roadside local focused on live sports and casual dining, with no particular mood or intimacy to speak of. |
| Sama | Southwark | fail | 1.00 | Sama is a high-energy late-night party bar near Blackfriars geared towards DJs, bottomless brunches, and group celebrations rather than quiet romance. |
| Sambal Sim | Fulham | fail | 0.90 | A casual Malaysian spot focused on homestyle dishes and family-friendly dining rather than a candlelit evening atmosphere. |
| San Lorenzo | Hans Town | unsure | 0.60 | Not enough evidence either way. |
| Scalini | Hans Town | unsure | 0.60 | Not enough evidence either way. |
| Seven Elements | Wimbledon Village | unsure | 0.60 | Not enough evidence either way. |
| Shikumen | Shepherd's Bush | fail | 0.90 | A hotel-based Chinese restaurant that does not match the intimate, atmospheric criteria of the guide. |
| Six Bells | Hounslow | fail | 0.95 | A lively historic local pub on Brentford High Street that functions more as a community boozer than an intimate hideaway. |
| Smuggler's Tavern | Fitzrovia | unsure | 0.60 | Not enough evidence either way. |
| Sticks'n'Sushi | Wimbledon Village | fail | 0.90 | A sleek sushi and grill chain that offers reliable dining, though it lacks the intimate charm and independent character sought here. |
| Sukho | Fulham | fail | 0.90 | This venue does not fit the guide as its website provides no evidence of low evening light or interior character. |
| Sussex Arms | Strawberry Hill | fail | 0.95 | A lively local pub geared towards sports fans, featuring a sprawling beer garden and traditional comforts. |
| Tacco | Fulham | fail | 1.00 | Tacco is an online wine merchant specialising in Italian imports rather than a physical restaurant or bar to visit. |
| Tenmaru | Finsbury Park | fail | 0.90 | Tenmaru does not fit the guide due to its vibrant, lively izakaya atmosphere rather than a low-lit, intimate setting. |
| Thai Tho | Wimbledon Village | fail | 0.90 | This Thai restaurant in Wimbledon Village does not fit the guide's style. |
| Thatched House | Hammersmith | unsure | 0.60 | Not enough evidence either way. |
| The 3 Steps | Cowley | fail | 1.00 | A loud sports and entertainment pub built around big screens and live music rather than romantic evenings. |
| The Admiral Codrington | Chelsea | unsure | 0.70 | Not enough evidence either way. |
| The Albany | St Margarets | fail | 0.95 | A standard community pub lacking the low evening light and intimate character required for the guide. |
| The Albert | Bow | fail | 0.95 | This venue is a standard community sports pub focused on live matches and drinks deals rather than an intimate atmosphere. |
| The Askew | White City Estate | fail | 0.90 | A lively neighbourhood pub geared towards live sports, bingo and karaoke rather than a quiet date night. |
| The Bedford Arms | Fulham | fail | 1.00 | A lively sports-focused community pub geared towards big screens and cheap drinks rather than intimacy. |
| The Bell | Lampton | fail | 1.00 | A standard community local focused on live sports and drinks deals rather than romantic atmosphere. |
| The Bell on the Green | Bedfont | fail | 0.95 | A suburban British pub and Indian restaurant equipped with a beer garden and games room, suited for casual group gatherings rather than intimate dates. |
| The Bloomsbury | Strawberry Hill | fail | 1.00 | This venue does not fit the guide. |
| The Brown Cow | Fulham | unsure | 0.80 | Not enough evidence either way. |
| The Bugis Singaporean Restaurant | South Kensington | fail | 0.90 | This hotel-based Singaporean restaurant lacks the intimate candlelit atmosphere required for the guide. |
| The Donovan Bar | Mayfair | unsure | 0.80 | Not enough evidence either way. |
| The Famous Royal Oak | Muswell Hill | fail | 0.90 | This traditional local pub lacks the distinctive atmosphere and low lighting required for the guide. |
| The Fire Stables | Wimbledon Village | unsure | 0.70 | Not enough evidence either way. |
| The Good Earth Express | Wimbledon Village | fail | 0.90 | Too brightly lit and conventional to fit the guide's intimate mood. |
| The Grafton Arms | Fitzrovia | fail | 0.90 | A traditional Fitzrovia pub showing live sport, which lacks the intimate, low-lit atmosphere required for the guide. |
| The Huntley | Fitzrovia | fail | 1.00 | This student union bar serves budget-friendly drinks in a campus setting rather than offering an intimate pub experience. |
| The Jeremy Bentham | Fitzrovia | fail | 0.60 | This lively student local focuses on sports, karaoke, and cheap pints rather than a romantic evening out. |
| The Little Driver | Bow | fail | 1.00 | A lively community boozer focused on live sports and cheap drinks rather than quiet romance. |
| The Loft | Wimbledon Village | fail | 0.90 | This lively community boozer is better suited for watching the rugby and catching up with mates than a quiet, candlelit date night. |
| The Marlborough | Mayfair | unsure | 0.80 | Not enough evidence either way. |
| The Morgan Arms | Bow | unsure | 0.70 | Not enough evidence either way. |
| The Northumberland Arms | Fitzrovia | fail | 0.95 | A straightforward neighbourhood local pub that lacks the intimate atmosphere and unique character needed for the guide. |
| The Oxford Market | East Marylebone | fail | 0.95 | The Oxford Market is a vibrant central London bar focused on beer, cocktails and group socials rather than a candlelit, intimate atmosphere. |
| The Phoenix | Muswell Hill | fail | 1.00 | A bustling venue inside Alexandra Palace that stays busy with pre-show crowds and late-night parties, better suited for post-gig drinks than a quiet evening out. |
| The Priory | Muswell Hill | fail | 0.95 | A lively local boozer geared towards sports, pool and live music rather than an intimate pint. |
| The Rhum Tavern | East Marylebone | fail | 0.90 | A themed pirate ship cocktail bar with a heavy novelty concept that misses the intimacy of the guide's favourite spots. |
| The Spice of Life | Seven Dials | fail | 0.90 | A lively Soho pub and music cellar geared more towards big nights out than quiet drinks. |
| The Yard | Soho | unsure | 0.80 | Not enough evidence either way. |
| Thirst Bar | St Giles | fail | 0.90 | Too loud and high-energy for an intimate night out. |
| Toffs | Muswell Hill | fail | 0.90 | A well-known local fish and chip shop with a family-friendly vibe, but lacking the low lighting and romance for the guide. |
| Union Viet Cafe and Restaurant | Southwark | fail | 0.90 | A casual neighbourhood spot that does not fit the guide's low-lit, intimate criteria. |
| Verdi | South Kensington | fail | 1.00 | This venue does not fit the guide as the website provides no evidence of a candlelit or intimate interior. |
| Vinos y Licores | Battersea | fail | 1.00 | A bright fast-casual Mexican counter that lacks the low lighting and intimacy needed for the guide. |
| where the pancakes are | Southwark | fail | 0.95 | A bright daytime spot focused on sweet and savoury pancakes, which lacks the intimate evening atmosphere sought by the guide. |
| Wimbledon Tandoori | Wimbledon Village | fail | 1.00 | This venue has no available information or interior details. |
| Zoo Bar & Club | Seven Dials | fail | 1.00 | A suspended website and a standard commercial bar that does not fit the guide's intimate criteria. |
