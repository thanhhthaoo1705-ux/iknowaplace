# Pipeline run: 2026-12-13

*Model: `gemini-3.5-flash-lite` (Google Gemini API, free tier, so this run cost £0). About 3274k tokens.*

## 1. Found and read

500 venues were shortlisted from OpenStreetMap to fill the guide's gaps (see PRODUCT.md, pipeline step 1). The pipeline then read each venue's own website, politely: it respected robots.txt and paused between requests.

- **381 websites read**, 333 of them with photos from the venue's own site.
- **119 couldn't be read:**

| Why | Places |
|---|---|
| The website asks robots not to visit | 70 |
| The website address no longer works | 25 |
| The website refused the visit | 22 |
| No website of its own | 1 |
| Other (e.g. no readable text) | 1 |

## 2. What the AI decided

The AI checked each of the 381 readable places against the entry rule (low, warm light **and** romantic or intimate) and tagged the ones that might pass.

| Verdict | Places | What happens |
|---|---|---|
| Pass | 38 | Owner reviews |
| Unsure, confidence 0.6 or above | 65 | Owner reviews |
| Unsure, below 0.6 | 34 | Left out (listed below) |
| Fail | 244 | Left out (listed below) |

For this first run nothing went on the site automatically: the answer-key test (`docs/accuracy-report.md`) showed place types weren't reliable enough yet. **75 places went to the review spreadsheet**, plus 5 random spot checks from the left-out places, to catch the AI being too strict.

## 3. The owner's review

| Decision | Places |
|---|---|
| Kept as the AI tagged them | 24 |
| Kept after fixing tags | 0 |
| Rejected | 51 |
| Not decided yet | 5 |

**Added to the site: 24 AI-recommended places.**

Spot checks: 0 of 5 decided. None kept so far.

## 4. Left out

| Place | Area | AI verdict | Confidence | Why |
|---|---|---|---|---|
| 1+1 Rougamo | Holborn | fail | 1.00 | This casual spot focuses on Chinese street food specialties and noodles rather than evening romance. |
| Ace Pizza | Lower Clapton | fail | 0.90 | A casual local pizza spot that lacks the intimate atmosphere and low lighting required for the guide. |
| Antalya Restaurant | Bloomsbury | unsure | 0.70 | Not enough evidence either way. |
| Aqua Spirit | Soho | unsure | 0.60 | Not enough evidence either way. |
| Archer Street | Soho | fail | 0.90 | Too loud and high-energy for a quiet drink, focused instead on theatrical cocktail performances. |
| Asador Bar & Grill | Seven Dials | fail | 0.90 | A standard Argentinian steakhouse and grill in Leicester Square that does not fit the guide's intimate, candlelit aesthetic. |
| Balls Brothers | Bishopsgate | fail | 0.90 | A corporate City bar built for after-work drinks and events rather than intimate dates. |
| Bandol | World's End | fail | 1.00 | Bar Bandol is an online cocktail recipe website rather than a physical venue. |
| Banh Mi Aha! | Farringdon | fail | 1.00 | Brightly lit Vietnamese street food spot that does not fit the guide's candlelit criteria. |
| Bar Soho | Seven Dials | fail | 1.00 | A lively, high-energy Soho spot focused on late-night dancing and neon-lit cocktail parties rather than intimate candlelit romance. |
| Baranis | Temple | unsure | 0.60 | Not enough evidence either way. |
| Big Easy | World's End | fail | 0.90 | Big Easy is a high-energy American BBQ spot focused on group feasts and live blues rather than intimate romance. |
| Bluebird | World's End | fail | 1.00 | A grand and bustling Art Deco landmark on the King's Road, too bright and large-scale for an intimate evening. |
| Borshtch n Tears | Hans Town | fail | 0.90 | A lively, long-running Russian restaurant focused on live music, karaoke and traditional dining rather than intimate quiet. |
| Box Game Changer | St. James's | fail | 0.60 | A loud, high-energy sports bar built for big games and group parties rather than quiet drinks. |
| Brinkley's | World's End | unsure | 0.60 | Not enough evidence either way. |
| Cartizze | Mayfair | fail | 1.00 | This venue's website contains unrelated spam and does not provide information about a bar. |
| CERU Farringdon | Farringdon | unsure | 0.80 | Not enough evidence either way. |
| Chettinad | Bloomsbury | fail | 1.00 | A standard South Indian restaurant with bright exterior shopfronts and no low-lighting or intimate atmosphere. |
| Chick n Beer | West Barnes | fail | 1.00 | A takeaway spot focused on Korean fried chicken for home delivery. |
| Chokhi Dhani | Nine Elms | fail | 0.90 | A modern restaurant by the river lacking the intimate atmosphere and distinct character required for the guide. |
| Ciao Pizza | Hayes | fail | 0.90 | A neighbourhood pizzeria focused primarily on takeaway and delivery. |
| Circe's Rooftop | Waterloo | fail | 0.95 | A bustling rooftop party bar above Waterloo focused on DJs, bottomless brunches and skyline views. |
| Clapton Square Brasserie | Lower Clapton | unsure | 0.70 | Not enough evidence either way. |
| Clays Soho | Soho | fail | 0.90 | A high-energy virtual shooting activity bar in Soho built for groups, games and late-night parties rather than intimate dates. |
| Clipstone | East Marylebone | unsure | 0.60 | Not enough evidence either way. |
| Cloudwater | Bermondsey Spa | fail | 1.00 | Cloudwater does not fit the guide as the website and photos focus entirely on retail beer sales and brewery operations rather than an intimate venue. |
| Coal Rooms | Peckham | fail | 1.00 | This venue does not fit the guide as the website content has been replaced with unrelated spam. |
| Cocos | Crystal Palace | fail | 0.90 | Too standard and lacking the low lighting and atmospheric character required for the guide. |
| Comptoir Libanais | St Olave's Estate | fail | 1.00 | This venue does not fit the guide as it functions as a bright, casual chain restaurant rather than an intimate or candlelit escape. |
| Comptoir Libanais | Hampton Wick | fail | 0.95 | A bright, casual Lebanese chain restaurant geared towards families and sharing feasts rather than intimate evening romance. |
| Coppa Club | St Olave's Estate | fail | 0.90 | Too bright and corporate to fit the guide's intimate, candlelit style. |
| Coppa Club | Tower Hill | unsure | 0.60 | Not enough evidence either way. |
| Core | Bank | fail | 1.00 | A lively, commercial party bar in the City designed for after-work drinks and group celebrations rather than intimate candlelit evenings. |
| Cote | Hampton Wick | fail | 1.00 | Too brightly lit and corporate to fit the guide's intimate, independent mood. |
| Covent Garden Social Club | Seven Dials | fail | 0.95 | Covent Garden Social Club is a lively, high-energy basement party and comedy bar geared towards group nights out rather than intimate romance. |
| Cow Cow BBQ | Mercator Estate | fail | 1.00 | A lively, interactive all-you-can-eat Korean barbecue buffet suited for group feasts rather than a quiet date night. |
| Craft & Courage | Crystal Palace | unsure | 0.60 | Not enough evidence either way. |
| Crispy Dosa | Broad Green | fail | 0.60 | Crispy Dosa is a bright, casual South Indian vegetarian restaurant chain focused on quick dining rather than candlelit romance. |
| Crispy Dosa Orpington | Broom Hill | fail | 0.90 | A bright high-street spot focused on casual South Indian dining. |
| Crofton Park Tavern | Crofton Park | fail | 0.90 | A standard local pub with no evidence of low evening lighting or intimate atmosphere. |
| CROL&CO | Bermondsey Village | fail | 0.90 | A bustling daytime café-bar born from an old garage, lacking the low evening lighting and intimate atmosphere suited for the guide. |
| Crosby & Hope | Bankside | fail | 1.00 | A daytime coffee shop and deli on Bankside that does not open in the evenings. |
| Crown & Cushion | Waterloo | fail | 0.90 | A traditional local pub serving Thai and English food, with live sports and a straightforward neighbourhood feel. |
| Croydon Food Station | Broad Green | fail | 1.00 | This website is for an online casino, not a dining venue. |
| Crumble Mania | New Cross | fail | 1.00 | A bright dessert shop focused on crumbles, with no candlelit atmosphere or intimate spaces to speak of. |
| Crust Bros | Waterloo | unsure | 0.60 | Not enough evidence either way. |
| Culina Bistro | Selsdon | fail | 0.90 | Culina Bistro is a casual suburban neighbourhood spot in Selsdon that lacks the moody atmosphere or distinct character required for the guide. |
| Cuore | Crook Log | fail | 0.90 | A daytime cafe serving home-cooked Italian dishes. |
| Cyprianis | Locksbottom | fail | 0.95 | A standard suburban Mediterranean grill and restaurant without the low lighting or intimate atmosphere required for the guide. |
| Da Paolo | East Marylebone | fail | 0.90 | Da Paolo lacks evidence of low lighting or a distinctive interior atmosphere required for the guide. |
| Da Raffaele Bistro | Bromley Park | unsure | 0.60 | Not enough evidence either way. |
| Da Valter Restaurant | Upper Tooting | fail | 0.90 | A standard suburban pizzeria that lacks the low, warm lighting and intimate character required for the guide. |
| Dabangg Kitchen | Bermondsey | fail | 1.00 | A takeaway and delivery spot focusing on Indian street food, curries and biryani in Bermondsey. |
| Dalchini | Wimbledon Park | fail | 0.90 | Dalchini doesn't quite fit the guide, as it lacks the low, warm lighting and intimate character we look for. |
| Daly's Wine Bar | Temple | unsure | 0.80 | Not enough evidence either way. |
| Danbo | South Wimbledon | fail | 0.90 | A casual international ramen chain focused on quick bowls of Tonkotsu. |
| DanDan | South Wimbledon | fail | 1.00 | Bright and casual Sichuan restaurant with a brightly lit counter and tiled walls, lacking the intimate evening atmosphere required for the guide. |
| Darchin | Oakhill | fail | 0.90 | Darchin does not fit the guide as it lacks the necessary low lighting and intimate atmosphere. |
| Davy’s at Plantation Place | Monument | unsure | 0.60 | Not enough evidence either way. |
| Dawat Express | Selsdon | fail | 1.00 | A bright, casual neighbourhood spot focusing on quick service and classic South Asian dishes. |
| Dean Swift | Butler's Wharf | unsure | 0.70 | Not enough evidence either way. |
| Deea | Hampton Wick | fail | 1.00 | This domain is not a restaurant and has no venue information available. |
| Dem | Upper Norwood | fail | 0.90 | Dem is an ordinary Turkish restaurant in Upper Norwood that lacks the low lighting and distinct character required for the guide. |
| Dhaba Indian Street Food | Falcon Estate | fail | 0.90 | An Indian street food spot focused primarily on takeaway and delivery in Battersea. |
| Dial Arch | Callis Yard | unsure | 0.80 | Not enough evidence either way. |
| Diba Persian Restaurant (Chelsea) | World's End | fail | 1.00 | A chain restaurant with no evidence of low light or intimate character. |
| Dinner for One Hundred | Telegraph Hill | fail | 1.00 | This casual neighbourhood pizzeria operating out of a converted generator hut and delivery vans lacks the low lighting and intimate atmosphere required for the guide. |
| Distortion Brewing Co | Nine Elms | fail | 0.90 | An industrial railway arch taproom in Battersea serving fresh craft beer straight from the tanks. |
| Dnister Restaurant | Forest Gate | fail | 0.90 | A long-running East London restaurant serving traditional Ukrainian home cooking alongside weekend live music and lively celebrations. |
| Dockley Road | Bermondsey Spa | unsure | 0.70 | Not enough evidence either way. |
| Dosa n Chutny | Tooting Graveney | fail | 1.00 | This venue does not fit the guide's criteria for a candlelit, intimate atmosphere. |
| Douglas Fir | Crystal Palace | fail | 0.90 | A craft beer bar by Gipsy Hill Brewing Company that doesn't fit the guide's candlelit and intimate criteria. |
| Drop Project Brewing | Hackbridge | fail | 0.90 | A bright, industrial brewery taproom that's too casual and brightly lit for an intimate date night. |
| Drunch | East Marylebone | fail | 0.90 | Too bright and branded to fit the guide's preference for intimate, low-lit rooms. |
| Earl of Chatham | Callis Yard | fail | 0.95 | A lively community and sports pub geared towards live games and drinks deals rather than intimacy. |
| East Lane | Norbiton | unsure | 0.70 | Not enough evidence either way. |
| Eastern Cuisine | Crystal Palace | fail | 1.00 | This is a local Indian takeaway rather than a candlelit dining spot. |
| eat Nua | Hampton Wick | unsure | 0.60 | Not enough evidence either way. |
| Eat Vietnam | Hughesfield Estate | fail | 0.90 | A straightforward neighbourhood Vietnamese spot without candlelit or intimate interiors. |
| EaTurkish | East Greenwich | fail | 0.90 | A straightforward Turkish kebab shop focused on quick service and takeaway. |
| EeBria | South Bermondsey | fail | 1.00 | EeBria is an online wholesale marketplace for craft drinks and does not feature a venue for visitors. |
| Éko '77 | New Cross | unsure | 0.70 | Not enough evidence either way. |
| El Alquimista | Greenwich Town Centre | unsure | 0.70 | Not enough evidence either way. |
| El Molino | Penge | fail | 0.90 | A standard local Spanish tapas spot that lacks the distinct atmospheric low lighting and unique character required for the guide. |
| El Patio | Selsdon | fail | 0.90 | A suburban Spanish restaurant lacking the low light and intimate atmosphere required for the guide. |
| Elephant | Lower Clapton | unsure | 0.60 | Not enough evidence either way. |
| Ellary's | Brockley | fail | 0.95 | Ellary's doesn't fit the guide's low-lit and intimate style. |
| Ely's Restaurant | Wimbledon Village | fail | 1.00 | A department store restaurant lacking the atmosphere and low lighting required for the guide. |
| Elysée | Bloomsbury | fail | 0.90 | A long-running Greek party spot in Fitzrovia known for live music and plate-smashing celebrations, better suited for large gatherings than a quiet date. |
| Ember | Elmers End | fail | 0.90 | A modern suburban steakhouse that lacks the distinctive warmth and charm required for the guide. |
| Enderby House | East Greenwich | unsure | 0.70 | Not enough evidence either way. |
| Equus Bar | Westminster | unsure | 0.70 | Not enough evidence either way. |
| Erin's | Beckenham | fail | 0.95 | A lively High Street sports pub with big screens and live music, better suited for watching the match than an intimate evening out. |
| Esarn Kheaw | Shepherd's Bush | fail | 0.90 | Esarn Kheaw does not fit the guide's style as it lacks low evening lighting and intimate character. |
| EV | Southwark | fail | 0.90 | EV does not fit the guide's requirement for low, warm evening lighting or an intimate atmosphere. |
| Everyman Bar | Crystal Palace | fail | 1.00 | A commercial cinema bar attached to a mainstream picturehouse rather than an independent drinking spot. |
| Ex Cellar | Hampton Wick | fail | 0.90 | A straightforward neighbourhood wine shop and cafe with daytime seating, lacking the low evening light and distinct mood required for the guide. |
| Fait Maison | Shepherd's Bush | fail | 1.00 | Fait Maison is too brightly lit and commercially oriented to fit the guide's intimate, moody atmosphere. |
| FARE | Farringdon | fail | 1.00 | A bright, industrial-style restaurant that lacks the low lighting and intimate atmosphere required for the guide. |
| Feed the Yak | Browning Estate | fail | 1.00 | A sports-focused craft beer taproom built for pre-match pints rather than intimate dates. |
| Fera Grill & Meze Bar | Cordwell Estate | fail | 0.95 | A standard high street grill and meze spot without the intimate lighting or character needed for the guide. |
| Ferrari's | Bexley | unsure | 0.70 | Not enough evidence either way. |
| Fico Bianco | Blackheath Village | unsure | 0.80 | Not enough evidence either way. |
| Fiesta Mexicana | Broom Hill | fail | 0.60 | A lively and brightly lit high street spot geared towards group celebrations and casual Mexican dining. |
| Firefly Bar and Thai Kitchen | Balham | fail | 1.00 | A lively Balham neighbourhood spot focused on live sports, craft beers, and Thai food rather than intimate romance. |
| fish! | Borough Market | fail | 1.00 | A straightforward seafood restaurant in Borough Market that lacks the intimate atmosphere and candlelit charm required for the guide. |
| Fishbowl | Brixton | fail | 0.90 | Fishbowl does not fit the guide as there is no evidence of candlelit or intimate evening lighting. |
| Fishers Fish & Chips | Fulham | fail | 1.00 | Not a suitable venue as the website is inactive and currently just a parked domain. |
| Flamingo | Shepherd's Bush | fail | 1.00 | This website belongs to an online gambling platform rather than a restaurant. |
| Flare | Soho | fail | 1.00 | The venue does not provide enough evidence to be evaluated. |
| Flour & Grape | Purbrook Estate | unsure | 0.80 | Not enough evidence either way. |
| Flowers of the Forest | Waterloo | fail | 1.00 | A standard sports pub with live music and screens, built for games rather than romance. |
| Focaccia Bar | Pimlico | fail | 1.00 | This venue lacks the website text and evidence required to confirm it belongs in the guide. |
| Foley's | East Marylebone | unsure | 0.50 | Not enough evidence either way. |
| Four Hundred Rabbits | West Norwood | fail | 0.95 | A bright and casual local pizza restaurant that lacks the intimate atmosphere required for the guide. |
| Freedom Bar | Soho | fail | 0.90 | A high-energy Soho bar and club with late-night parties, cabarets, and a lively, crowded atmosphere. |
| German Doner Kebab | Shepherd's Bush | fail | 1.00 | A fast-food kebab chain with bright lights and no romantic atmosphere. |
| Ginger | Hayes | fail | 0.90 | A standard local Indian restaurant that lacks the intimate atmosphere and low evening lighting required for the guide. |
| Glass garden | Southwark | fail | 0.90 | Glass Garden is a casual Southwark spot centred around Sichuan clay pot dishes and private karaoke rooms, missing the intimate, low-lit atmosphere required for the guide. |
| Goddards at Greenwich | Greenwich Town Centre | fail | 1.00 | A historic pie and mash shop that serves traditional London comfort food in a bright, bustling dining room. |
| Gourmet Sushi | Callis Yard | fail | 0.95 | A multi-branch sushi spot focused primarily on takeaway and delivery rather than intimate dining. |
| Granger & Co. Chelsea | Hans Town | fail | 0.95 | A bright, modern Chelsea spot that suits casual daytime catch-ups rather than moody evening romance. |
| Grato | South Kensington | unsure | 0.70 | Not enough evidence either way. |
| Great Wall | Penge | fail | 1.00 | A takeaway spot rather than a candlelit dining room. |
| Green Choy | Tooting Graveney | fail | 1.00 | Green Choy doesn't fit the guide as it's a casual street food market stall focused on Korean fried chicken and quick bites. |
| Guasa | Tooting Graveney | fail | 1.00 | Guasa is a catering service and food truck operator rather than an intimate sit-down venue. |
| Gunpowder | St Olave's Estate | fail | 1.00 | This venue's website has been compromised by spam content and contains no information about the restaurant. |
| Gurkhas | Lower Sydenham | unsure | 0.60 | Not enough evidence either way. |
| Hai Cafe | Lower Clapton | unsure | 0.60 | Not enough evidence either way. |
| Han Kang | St Giles | unsure | 0.60 | Not enough evidence either way. |
| Hand in Hand | Wimbledon Village | unsure | 0.60 | Not enough evidence either way. |
| Hanjan | New Malden | fail | 1.00 | A modern, brightly lit bar that doesn't fit the guide's low-lit, intimate aesthetic. |
| Hans' Bar & Grill | Hans Town | unsure | 0.80 | Not enough evidence either way. |
| Happy Face Pizza | Barnsbury | fail | 0.95 | A modern King's Cross pizzeria that lacks the low lighting and intimate atmosphere required for the guide. |
| Harry's Dolce Vita | Hans Town | unsure | 0.80 | Not enough evidence either way. |
| Hawkers | Hampton Wick | fail | 0.90 | This venue does not fit the guide's style, lacking a distinct intimate room or low lighting. |
| Hayaku Sushi | Penge | fail | 0.90 | A straightforward neighbourhood sushi spot focused primarily on takeaway and delivery. |
| Heathfields | Keston Mark | unsure | 0.70 | Not enough evidence either way. |
| Hiba Express | Holborn | fail | 0.90 | A busy Holborn spot for Middle Eastern dining that lacks the low, intimate evening atmosphere required for the guide. |
| Hiba Street | Fitzrovia | fail | 1.00 | Primarily a takeaway and delivery spot rather than an intimate evening destination. |
| HIDEN - Japan Cafe | Finsbury Park | fail | 0.90 | A casual Japanese curry spot focusing on katsu and comfort bowls rather than evening atmosphere. |
| Hisar | Broom Hill | fail | 0.95 | A standard neighbourhood Turkish restaurant that lacks low, warm lighting and intimate character. |
| Hisar | Beckenham | fail | 0.90 | A standard suburban Turkish restaurant that lacks the distinctive low lighting and unique character required for the guide. |
| Ho Lok | Chatterton Village | fail | 1.00 | This venue is a takeaway platform listing rather than an intimate dining room. |
| Ho-Ja | Shepherd's Bush | fail | 1.00 | This venue's website has been hijacked by unrelated gambling content, making it impossible to assess. |
| HOKO Wonton Noodles | Seven Dials | fail | 0.90 | A casual market stall serving classic wonton noodles with no intimate evening atmosphere. |
| Holybella | Southgate | fail | 1.00 | A daytime artisan cafe closing early in the evening, missing the guide's low evening light. |
| Homeslice | East Marylebone | fail | 0.90 | A casual, bustling pizzeria focused on sharing large wood-fired pizzas rather than an intimate date-night atmosphere. |
| Honey & Co. | Gray's Inn | fail | 0.90 | Honey & Co does not fit the guide as it is a bright and light-filled neighbourhood restaurant rather than a candlelit, intimate space. |
| Hot Stone Steak And Sushi Bar | East Marylebone | fail | 0.90 | A high-end Japanese dining room in Fitzrovia focused on premium sushi and Wagyu cooked at the table. |
| Hot Wok Kitchen | Archway | fail | 1.00 | Hot Wok Kitchen is a bright, casual local spot focused on freshly made Chinese and Southeast Asian dishes rather than an intimate evening atmosphere. |
| HUCKSTER | Westbourne Green | fail | 0.95 | A large corporate party and event space focused on group bookings rather than intimate evening drinks. |
| Icebar | St. James's | fail | 0.90 | A novelty ice bar kept at sub-zero temperatures, better suited to tourists seeking a chilly gimmick than a warm, intimate date night. |
| Il Funghetto | North Finchley | fail | 0.95 | A busy, standard neighbourhood Italian restaurant that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| Il Mascalzone | Canons Park | fail | 1.00 | This venue's website is currently offline, so its atmosphere cannot be verified. |
| Il Piccolo Villaggio | Finchley | fail | 1.00 | A straightforward family-friendly neighbourhood Italian restaurant with a BYOB policy, lacking the intimate atmosphere and candlelit charm required for the guide. |
| Indian Mehfil | Southgate | fail | 1.00 | The available information does not indicate a candlelit or intimate atmosphere. |
| Indian Rasoi | Fortis Green | fail | 0.90 | A straightforward neighbourhood curry house that lacks the dim lighting and intimacy for the guide. |
| Irmak Restaurant | Ponders End | fail | 0.95 | A bright and spacious neighbourhood Turkish restaurant that lacks the intimate atmosphere needed for the guide. |
| Istanbul | North Finchley | fail | 0.90 | A straightforward neighbourhood Turkish restaurant with no evidence of candlelit or intimate interiors. |
| itto | Stroud Green | fail | 0.90 | A casual local spot focused on Asian fusion dishes and takeaway, lacking the intimacy and atmosphere required for the guide. |
| Izgara | The Hale | fail | 0.90 | Izgara is a modern, brightly styled neighbourhood spot that lacks the intimate evening mood required for the guide. |
| Izgara | Whetstone | unsure | 0.60 | Not enough evidence either way. |
| Izgara Finchley | Church End | fail | 0.90 | A long-running neighbourhood Turkish restaurant focused on charcoal grills and meze. |
| Jakobs | South Kensington | unsure | 0.60 | Not enough evidence either way. |
| Jalsha Tandoori Restaurant | Halfway Street | fail | 0.90 | A large, bright local Indian restaurant with space for large parties and events rather than intimate dining. |
| Jam Delish | Angel | fail | 0.90 | Jam Delish does not fit the guide's focus on intimate, low-lit rooms. |
| Jamon Jamon | Chalk Farm | fail | 0.90 | A casual Spanish tapas chain lacking the intimate atmosphere and unique character required for the guide. |
| Japes | Chalk Farm | fail | 1.00 | A casual, brightly lit pizzeria chain serving deep dish and London-style pies. |
| Jashan | Hornsey Park | fail | 0.90 | Jashan does not fit the guide due to a lack of evidence regarding its lighting and intimate atmosphere. |
| Jasmine | Shepherd's Bush | unsure | 0.50 | Not enough evidence either way. |
| Jazz After Dark | St Giles | fail | 0.90 | Too bright and casual inside to qualify as an intimate candlelit escape. |
| Jin Bo Law | Aldgate | fail | 0.90 | A high-rise skybar that lacks the low lighting and intimate atmosphere required for the guide. |
| Jinli | Somers Town | fail | 0.90 | Jinli is a Chinese restaurant and party venue in Camden offering private subterranean karaoke suites with neon and LED lighting for group celebrations. |
| Jungla London | Somers Town | fail | 1.00 | This venue's website does not correspond to an actual restaurant. |
| Just Meat Smoke & BBQ | Southgate | fail | 0.60 | A casual American smokehouse serving halal barbecue. |
| Katsuma | Farringdon | fail | 1.00 | A takeaway spot focused on sushi and hot Japanese dishes for delivery and collection. |
| Kebabs Made Good | Clerkenwell Green | fail | 1.00 | This venue's website is currently inactive and parked as a domain for sale. |
| Kervan | Muswell Hill | fail | 0.90 | Kervan is a bright and bustling neighbourhood Turkish restaurant focused on family-sized grill platters rather than intimate candlelit romance. |
| Kervan Sofrasi | Southgate | fail | 0.95 | A large and lively neighbourhood Turkish spot built for family gatherings and charcoal-grilled feasts, far too bright and bustling for romance. |
| Khushi Montys | Fulham | fail | 0.90 | A standard local restaurant serving Indian and Nepalese dishes on Fulham Road. |
| Kimchee | Somers Town | fail | 1.00 | A modern, bright King's Cross restaurant specialising in Korean barbecue, but too open and brightly lit for our candlelit guide. |
| KIN | Hatton Garden | fail | 0.90 | A busy daytime spot on Leather Lane serving pan-Asian street food in a bright, casual setting. |
| Kish | Maida Vale | fail | 0.90 | Kish does not fit the guide as the website provides no evidence of low evening lighting or an intimate room. |
| Kiss the Koala | Hornsey | fail | 0.90 | A bright daytime brunch spot focused on loaded waffles and daytime plates rather than candlelit evenings. |
| Kiyoto | Cockfosters | fail | 0.90 | A straightforward sushi spot that doesn't fit the guide's candlelit, intimate atmosphere. |
| Kofteci Metin | Harringay | unsure | 0.60 | Not enough evidence either way. |
| Koi | Mill Hill Village | fail | 1.00 | This venue does not fit the guide as the website content relates to online gambling services rather than a restaurant. |
| Konnichiwa | Hornsey | fail | 0.95 | Konnichiwa is a brightly lit, casual neighbourhood Japanese restaurant on the high street, better suited to a quick bite than an intimate evening out. |
| Korean BBQ House | Finsbury | fail | 1.00 | A modern and brightly lit spot for tabletop barbecue near the Barbican. |
| Korto | Colney Hatch | fail | 0.60 | A bright neighbourhood spot that closes early and lacks the moody evening atmosphere required for the guide. |
| Koya Ko | Bethnal Green | fail | 0.90 | A fast-paced noodle bar on Broadway Market focused on fresh udon and dashi. |
| Ku Bar | Seven Dials | fail | 0.95 | A lively, loud LGBTQ+ club and bar venue geared towards late-night parties and drag shows rather than intimate drinking. |
| La Pizzica | Fulham | fail | 1.00 | This website content is completely unrelated to the venue. |
| La Terrazza | South Kensington | fail | 1.00 | A standard hotel restaurant and meeting space in South Kensington that lacks the intimate atmosphere required for the guide. |
| Leadbellys | Canada Water | fail | 1.00 | A lively sports bar focused on big screens and pub games rather than intimate romance. |
| Light House | Wimbledon Village | fail | 1.00 | This venue has permanently closed. |
| Lina Stores | Barnsbury | unsure | 0.60 | Not enough evidence either way. |
| Little Four Seasons | Fulham | fail | 0.95 | A bright and contemporary dining room focused on casual Cantonese roast meats rather than intimate atmosphere. |
| Lockes | St Clement Danes | unsure | 0.60 | Not enough evidence either way. |
| Lockside Lounge | Chalk Farm | fail | 0.90 | A lively canal-side bar in Camden geared towards late-night parties, live music and group drinks. |
| Lord Nelson | Southwark | fail | 0.95 | A lively, brightly lit local pub known for its burgers and bustling outdoor crowds, rather than romantic intimacy. |
| Malaysia Boleh | Farringdon | fail | 0.95 | A bright, casual Malaysian street food spot focused on lively hawker-style dining rather than intimate romance. |
| Marcella | Albury Court | fail | 0.90 | Marcella is a bright, casual Deptford neighbourhood spot focused on freshly made pasta and Italian wine. |
| Master Wei Xi'An | Bloomsbury | fail | 0.95 | Master Wei Xi'An does not fit the guide due to its bright, modern interior lacking low evening lighting and intimate character. |
| Miraflores Bar & Lounge | Southwark | fail | 0.90 | Miraflores Bar & Lounge is a lively spot for Peruvian cocktails and dishes, but lacks the intimate atmosphere required for the guide. |
| Mr Steak | Fulham | unsure | 0.80 | Not enough evidence either way. |
| Mully's | Fitzrovia | fail | 1.00 | A student union campus basement bar geared towards university events and club nights. |
| Newmarket Ale House / Canecão | Barnsbury | fail | 1.00 | This lively pub and hotel lacks the moody, intimate evening atmosphere required for the guide. |
| Night Cafe | Shepherd's Hill | fail | 1.00 | This venue's website contains only generic editorial boilerplate text rather than information about a physical venue. |
| No5 Dining and Lounge | Hornsey | fail | 0.90 | A glossy Hornsey lounge and restaurant focused on weekend DJs and entertainment rather than intimate dining. |
| Noci | Islington | unsure | 0.80 | Not enough evidence either way. |
| Noura | Belgravia | fail | 0.90 | A brightly lit, conventional Lebanese restaurant space that lacks the intimate atmosphere required for the guide. |
| O Sole Mio | Pimlico | fail | 0.90 | A straightforward neighbourhood Italian spot that lacks the distinctive atmosphere required for the guide. |
| Oche | Covent Garden | fail | 0.90 | Oche is an activity bar on the Strand focused on interactive darts games and sharing plates. |
| OMNOM | Islington | fail | 0.90 | A modern, wellness-focused plant-based Indian restaurant and event space that lacks the intimate atmosphere required for the guide. |
| ONE75 | West Hampstead | unsure | 0.80 | Not enough evidence either way. |
| Oxbo | Southwark | fail | 0.90 | A spacious, modern hotel restaurant near Bankside that lacks the intimate atmosphere and character required for the guide. |
| Packington Arms | Islington | fail | 0.90 | A straightforward neighbourhood pub focused on fresh Czech lagers on tap, lacking the low light and intimate atmosphere suited for the guide. |
| Pappa Ciccia | Fulham | fail | 0.90 | A straightforward family-run neighbourhood pizzeria that lacks the intimate atmosphere and low lighting required for the guide. |
| Phineas | St Pancras | fail | 1.00 | A lively university students' union bar featuring sports screens, pool tables, and student events. |
| Pizza Pilgrams | Wimbledon Village | fail | 0.95 | A bright, lively local pizza spot that lacks the intimate lighting and atmosphere for a romantic date night. |
| Pizza Pilgrims | Queen's Park | fail | 0.90 | A lively neighbourhood spot focused on Neapolitan pizza, better suited to casual groups than an intimate date night. |
| Plan Burrito | Bloomsbury | fail | 1.00 | A fast-casual Mexican street food spot serving burritos, lacking any intimate atmosphere or candlelit charm. |
| Platform | Finsbury | fail | 0.90 | A bustling gaming bar in Shoreditch centered around esports, consoles, pizza and cocktails. |
| Press Juice Bar | St. James's | fail | 1.00 | This is a juice cleanse and health food delivery brand, not an intimate venue. |
| Purl | Marylebone | fail | 1.00 | This venue's website has been repurposed for online gambling content and is not an intimate London restaurant or bar. |
| Pyrá | Queen's Park | unsure | 0.70 | Not enough evidence either way. |
| Raven Records Alcohol Free Bar | Chalk Farm | fail | 0.90 | A heavy metal record shop and alcohol-free bar with a themed basement, focused on community and sobriety rather than intimacy. |
| Red Room | Mayfair | unsure | 0.60 | Not enough evidence either way. |
| Rinds & Vines | Honor Oak | fail | 1.00 | A bright neighbourhood cheese and wine shop on Brockley Rise that lacks evening atmosphere. |
| Rudy's Pizza Napoletana | Bloomsbury | fail | 0.95 | A busy, brightly lit chain pizzeria suited for quick pre-theatre meals rather than an intimate evening. |
| Sagar | Bloomsbury | fail | 1.00 | Fails to meet the guide criteria as there is no evidence of low, warm evening light or an intimate, characterful room. |
| Salt Bar | Paddington | fail | 0.90 | Salt Bar lacks the low lighting and intimate atmosphere required for the guide. |
| Salt Deptford | Albury Court | fail | 0.90 | A craft beer taproom and brewery brand with a focus on canned takeaway beers rather than a candlelit atmosphere. |
| Sandbox VR | St Giles | fail | 1.00 | A virtual reality gaming arena focused on immersive action experiences rather than candlelit romance or intimacy. |
| Savage Garden LDN | Tower Hill | fail | 1.00 | A high-energy hotel rooftop bar with panoramic city views and a loud weekend party vibe. |
| Sea Rock | North Finchley | fail | 0.90 | A casual local sports bar and restaurant geared towards match screenings rather than romantic candlelit evenings. |
| Searcys at The Gherkin | Bishopsgate | fail | 1.00 | This venue is permanently closed. |
| Selale | Harringay | unsure | 0.70 | Not enough evidence either way. |
| Shuffle Club | Shoreditch | fail | 1.00 | A lively, brightly lit activity bar geared towards group parties, shuffleboard and karaoke rather than quiet intimacy. |
| Simplicity | Canada Water | fail | 1.00 | A bright, no-fuss spot that lacks the low lighting and intimate atmosphere required for the guide. |
| Singer Tavern | Finsbury | unsure | 0.70 | Not enough evidence either way. |
| Skewd | Cockfosters | unsure | 0.60 | Not enough evidence either way. |
| Someday Bar & Kitchen | Finsbury Park | unsure | 0.70 | Not enough evidence either way. |
| Sophie's Choice | Halfway Street | fail | 1.00 | A suburban restaurant that lacks the intimate atmosphere and candlelit charm required for the guide. |
| Spirit Lab - Bartending | Marylebone | fail | 1.00 | A bartending school and training space focused on mixology courses and cocktail masterclasses rather than an intimate evening out. |
| St Pancras Champagne Bar by Searcy's | King's Cross | unsure | 0.80 | Not enough evidence either way. |
| STEREO | Covent Garden | fail | 0.95 | A subterranean party venue built for late-night music, dancing and cocktails rather than an intimate evening out. |
| Story Deli | Bethnal Green | fail | 1.00 | This venue is a sports news website, not a restaurant. |
| Strongroom | Shoreditch | fail | 0.95 | Too loud and bustling for romance, this longstanding Shoreditch institution is better suited to live music and beers with a crowd. |
| Sushi Wa | Archway | fail | 0.90 | A standard neighbourhood spot with a bright interior that doesn't fit the guide's mood. |
| Sweet Thursday | De Beauvoir Town | unsure | 0.70 | Not enough evidence either way. |
| Tank & Paddle | Bishopsgate Without | fail | 1.00 | A lively sports and pizza bar that lacks the intimacy or low-lighting required for the guide. |
| Tayēr + Elementary | Finsbury | unsure | 0.80 | Not enough evidence either way. |
| The 411 London | Angel | fail | 0.95 | A loud, sports-heavy American party bar built for live matches and big group nights out rather than intimate dates. |
| The Alice House | Queen's Park | unsure | 0.70 | Not enough evidence either way. |
| The Alpaca | Islington | unsure | 0.70 | Not enough evidence either way. |
| The Arcanist's Tavern | Shoreditch | fail | 0.95 | A tabletop gaming cafe geared towards D&D sessions and board games rather than a romantic evening out. |
| The Bear | Paddington | unsure | 0.60 | Not enough evidence either way. |
| The Bill Murray | Islington | fail | 0.95 | A lively comedy club and pub focused on stand-up performances rather than an intimate evening out. |
| The Blue Olive | Cockfosters | fail | 0.90 | A family-run Greek restaurant serving traditional dishes and meze. |
| The Boathouse | Putney | fail | 0.90 | A modern riverside Young's pub with glass walls and large terraces, built more for big match days and group parties than low-lit romance. |
| The Brunel | Canada Water | fail | 0.95 | A standard suburban local pub focused on live sport and community drinks rather than intimate romance. |
| The Camden Assembly | Chalk Farm | fail | 1.00 | A legendary grassroots music venue hosting high-energy live gigs and club nights in Camden. |
| The Chapel Bar | Pentonville | fail | 0.95 | A bright, versatile function and event space geared towards private parties and corporate hire rather than intimate drinks. |
| The Cheshire Cat | Westbourne | fail | 1.00 | Too theme-park and ticketed to fit the guide's feel for intimate neighbourhood escapes. |
| The Colonel Fawcett | Kentish Town | fail | 0.90 | Too lively and bright for the guide, focusing more on weekend DJs and group parties than quiet intimacy. |
| The Drapers Arms | Barnsbury | unsure | 0.60 | Not enough evidence either way. |
| The Editor's Tap | Temple | fail | 1.00 | A standard modern pub showing live sport, not suited for a quiet or romantic evening. |
| The Five Points Brewery & Taproom | Bethnal Green | fail | 1.00 | A bustling brewery taproom and courtyard in Hackney focused on fresh pints and live sports rather than intimate romance. |
| The Half Moon | Putney | fail | 1.00 | Too large and gig-focused to fit the guide's intimate, candlelit mood. |
| The Happenstance | St Paul's | fail | 0.60 | This lively modern group bar lacks the intimate, independent character required for the guide. |
| The Iron Horse | Halfway Street | fail | 1.00 | A lively suburban local pub geared towards live music and weekend discos rather than intimate, low-lit dates. |
| The Ladybird Bar | Angel | fail | 0.90 | A late-night music venue and cocktail bar geared towards dancing and parties rather than intimate drinking. |
| The Little Red Pepper | Maida Vale | unsure | 0.60 | Not enough evidence either way. |
| The Localist | Farringdon | fail | 1.00 | This venue does not fit the guide as the website is for online sports betting rather than a physical dining spot. |
| The Loose Box | Millbank | fail | 0.90 | Too brightly lit and formulaic to fit the intimate, candlelit mood of the guide. |
| The Lower Third | St Giles | fail | 1.00 | A live music gig venue rather than an intimate date spot. |
| The Marylebone | Marylebone | fail | 0.95 | A busy, modern high-street cocktail bar that lacks the intimacy and low lighting required for a romantic date night. |
| The North Pole | Deptford | fail | 0.95 | This lively Greenwich spot combines dining, drinks and shisha, but lacks the candlelit intimacy and character for the guide. |
| The Old Farmhouse | Kentish Town | fail | 0.90 | A standard local pub serving Italian food and craft drinks. |
| The Otherist | Bishopsgate | fail | 0.60 | A large, group-owned bar that lacks the intimate character and independent warmth required for the guide. |
| The Oyster Shed | Monument | fail | 0.95 | A bright, modern riverside pub geared towards corporate events and large groups rather than intimate dates. |
| The Parakeet | Kentish Town | unsure | 0.60 | Not enough evidence either way. |
| The Perseverance | Bethnal Green | fail | 1.00 | A lively local pub geared towards live sports and casual pints. |
| The Premises Cafe | Haggerston | unsure | 0.70 | Not enough evidence either way. |
| The Railway Pub Putney | Putney | fail | 0.95 | A bustling neighbourhood pub geared towards live sports, quiz nights and weekend crowds rather than a quiet drink. |
| The Rose & Crown | Kentish Town | fail | 0.90 | A lively local craft beer pub geared towards comedy nights and community events rather than a candlelit evening. |
| The Saint | St Paul's | fail | 1.00 | This venue's website has been compromised by spam, leaving no details about its atmosphere or suitability for the guide. |
| The Star in Shoreditch | Shoreditch | fail | 0.95 | A lively late-night party bar geared towards karaoke, DJs and live sports rather than intimate drinks. |
| The Taco House | Harringay | fail | 1.00 | The Taco House does not fit the guide as it is a street food spot focused on takeaway and fusion birria tacos rather than an intimate evening room. |
| The Union | Fitzrovia | fail | 0.95 | A bustling, corporate-leaning bar and restaurant focused on after-work drinks and group sports screenings. |
| The Union Bar & Grill | Paddington | fail | 0.90 | A bright, modern canal-side bar geared towards after-work drinks and groups rather than intimate dining. |
| Theo Randall | Belgravia | fail | 0.90 | A high-end hotel restaurant focused on polished Italian fine dining rather than intimate neighbourhood warmth. |
| Toscana | Halfway Street | unsure | 0.70 | Not enough evidence either way. |
| Trapeze Bar | Shoreditch | fail | 0.90 | A loud circus-themed party bar built for late-night clubbing and group events rather than quiet drinks. |
| Two Tribes Brewery | Barnsbury | fail | 1.00 | A bright, lively brewery taproom focused on craft beer and barbecue rather than intimate low-lit spaces. |
| Vanilla Black | Holborn | fail | 1.00 | This venue does not fit the guide as the provided details are unrelated to a physical restaurant or bar. |
| Viet Chefs | Cockfosters | fail | 1.00 | This takeaway and delivery spot focuses on Vietnamese dishes rather than an intimate evening out. |
| Villages | Albury Court | fail | 1.00 | A railway arch micro-brewery taproom in Deptford focused on fresh, locally brewed beers. |
| Vintners Yard Bar | Deptford | unsure | 0.60 | Not enough evidence either way. |
| Wolfpack | Queen's Park | fail | 0.90 | A lively local sports pub focused on craft beer and live rugby rather than intimate romance. |
| Wright Brothers Battersea | Pimlico | fail | 1.00 | This online seafood delivery service does not have a physical venue suitable for the guide. |
| Zebrano | Aldgate | fail | 1.00 | A high-energy party bar focused on late-night drinking, karaoke, and group games rather than quiet intimacy. |
