# Pipeline run: 2026-11-28

*Model: `gemini-3.5-flash-lite` (Google Gemini API, free tier, so this run cost £0). About 1622k tokens.*

## 1. Found and read

300 venues were shortlisted from OpenStreetMap to fill the guide's gaps (see PRODUCT.md, pipeline step 1). The pipeline then read each venue's own website, politely: it respected robots.txt and paused between requests.

- **226 websites read**, 193 of them with photos from the venue's own site.
- **74 couldn't be read:**

| Why | Places |
|---|---|
| The website asks robots not to visit | 49 |
| The website refused the visit | 16 |
| The website address no longer works | 8 |
| No website of its own | 1 |

## 2. What the AI decided

The AI checked each of the 226 readable places against the entry rule (low, warm light **and** romantic or intimate) and tagged the ones that might pass.

| Verdict | Places | What happens |
|---|---|---|
| Pass | 63 | Owner reviews |
| Unsure, confidence 0.6 or above | 5 | Owner reviews |
| Unsure, below 0.6 | 22 | Left out (listed below) |
| Fail | 136 | Left out (listed below) |

For this first run nothing went on the site automatically: the answer-key test (`docs/accuracy-report.md`) showed place types weren't reliable enough yet. **68 places went to the review spreadsheet**, plus 5 random spot checks from the left-out places, to catch the AI being too strict.

## 3. The owner's review

| Decision | Places |
|---|---|
| Kept as the AI tagged them | 24 |
| Kept after fixing tags | 4 |
| Rejected | 45 |
| Not decided yet | 0 |

**Added to the site: 28 AI-recommended places.**

Spot checks: 5 of 5 decided. None of the places the AI left out were worth keeping.

## 4. Left out

| Place | Area | AI verdict | Confidence | Why |
|---|---|---|---|---|
| "mu" | Dalston | unsure | 0.50 | Not enough evidence either way. |
| 3 Locks Brewing Company | Chalk Farm | fail | 0.90 | A bright canal-side craft beer taproom in Camden Market that lacks the low lighting and intimacy needed for the guide. |
| 40ft Brewery | Dalston | fail | 1.00 | An industrial shipping container brewery and taproom with an outdoor yard, lacking the low, warm lighting required for the guide. |
| 500 Degrees | Herne Hill | fail | 1.00 | This neighbourhood pizzeria is a casual spot for wood-fired pizzas without any low lighting or intimate atmosphere. |
| 500 italian restaurant | Archway | fail | 0.90 | A brightly lit neighbourhood restaurant that lacks the intimate atmosphere required for the guide. |
| Abeno | St Giles | fail | 0.90 | Abrightly lit specialist okonomi-yaki restaurant with no low, warm lighting. |
| Ada Restaurant | Southbury | fail | 1.00 | A neighbourhood Turkish spot geared towards generous sharing platters and family meals rather than an intimate date night. |
| Addis | King's Cross | fail | 0.90 | A family-run Ethiopian spot in King's Cross with bright, casual interiors that lack the low, warm lighting required for the guide. |
| Adela’s Carinderia London | Shepherd's Bush | fail | 1.00 | A casual Filipino canteen serving traditional dishes with no romantic or candlelit atmosphere. |
| Ai Sushi | North Finchley | fail | 0.90 | The provided text contains no evidence of candlelit or intimate interiors. |
| Akatuki | Muswell Hill | fail | 0.90 | This modern Covent Garden Japanese restaurant features bright casual-luxury interiors and lacks the low, warm lighting required for the guide. |
| Aksular Restaurant | Enfield Wash | fail | 0.90 | A bright neighbourhood Turkish spot on Hertford Road serving charcoal grills and Sunday buffets, but lacking the moody lighting for our guide. |
| Al Basha | Belgravia | fail | 1.00 | A brightly lit Knightsbridge restaurant serving Middle Eastern dishes with no mention of intimate lighting or a romantic atmosphere. |
| Al Forno | Shepherd's Bush | fail | 0.90 | A casual neighbourhood pizzeria with a standard high street dining room that lacks the moody lighting and intimacy required for the guide. |
| Albertini Restaurant | St Pancras | fail | 1.00 | Albertini is a casual neighbourhood Italian restaurant that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| Albion's Restaurant | Kentish Town | fail | 0.90 | A casual neighbourhood restaurant offering French and Italian dishes without any indication of a candlelit or atmospheric interior. |
| Alexander The Great | Somers Town | unsure | 0.50 | Not enough evidence either way. |
| All Good Beer | Dalston | fail | 1.00 | A bottle shop and wine bar focused on craft beer and natural wine that is currently closed for upgrades. |
| All Good Beer | Shacklewell | unsure | 0.50 | Not enough evidence either way. |
| All My Friends | Hackney Wick | fail | 0.90 | A lively Hackney Wick hangout from a party collective, featuring DJs, a record shop and street food. |
| Almas | South Hampstead | fail | 0.90 | A brightly lit Persian restaurant that lacks the intimate, low-lit atmosphere required for the guide. |
| Amar Gaon | Spitalfields | fail | 1.00 | A straightforward Brick Lane curry house focused on traditional Bangladeshi family recipes, lacking the dim lighting or intimate atmosphere needed for the guide. |
| Andu Ethiopian Vegan Café | Dalston | fail | 0.60 | A casual vegan café serving Ethiopian dishes with no mention of candlelit or romantic lighting. |
| Andy's Taverna | Somers Town | fail | 0.90 | A long-standing family-run Greek taverna offering hearty home-cooked dishes, lacking the low warm lighting and intimate mood required for the guide. |
| Angie's III | Willesden Green | fail | 0.90 | A lively neighbourhood bar focused on live sports, quiz nights and weekend music rather than romance. |
| Arena | Brent | fail | 1.00 | This website is unrelated to a London restaurant and appears to be spam. |
| Arks of Deptford | Deptford | fail | 0.90 | This Deptford spot serves casual American-style burgers and drinks in a bright, relaxed setting without any low lighting or intimacy. |
| Aroma Buffet | Shepherd's Bush | fail | 1.00 | A large, casual shopping centre buffet serving a wide variety of Asian dishes. |
| Arte Pizza | Enfield | fail | 0.90 | A bright, family-run neighbourhood pizzeria that lacks the low, warm lighting and intimate mood required for the guide. |
| Artisans of Sardinia | Putney | fail | 0.90 | This venue does not fit the guide as there is no evidence of low, warm lighting or an intimate, candlelit atmosphere. |
| Assaggi | Bayswater | unsure | 0.50 | Not enough evidence either way. |
| Autograf Restaurant | Duckett's Green | unsure | 0.50 | Not enough evidence either way. |
| Ayam Zamam | Shepherd's Bush | fail | 0.90 | A casual neighbourhood spot focused on Syrian and Lebanese takeaways and street food, with brightly lit interiors lacking candlelit or intimate romantic ambience. |
| B Bagel | Chalk Farm | fail | 1.00 | A daytime bagel bakery and shop rather than an intimate evening spot. |
| Baba Tang | Pentonville | fail | 1.00 | A bright, minimalist dim sum spot that lacks the low lighting and intimate mood suited for the guide. |
| Babel Beerhouse | Somers Town | fail | 1.00 | This venue is permanently closed. |
| Babel Grill House | Spitalfields | fail | 0.90 | A brightly lit Lebanese grill house on Brick Lane with large windows and daytime seating that lacks any intimate or candlelit atmosphere. |
| Babinondas | Winchmore Hill | fail | 0.90 | A straightforward Greek restaurant offering hearty meze and souvlaki, but lacking the intimate lighting or atmosphere required for the guide. |
| Babuji | Kentish Town | fail | 1.00 | A casual South Asian street food spot serving dosas and curries with no romantic atmosphere or candlelit seating. |
| Backstage Bar | Swiss Cottage | fail | 1.00 | This student union bar lacks the intimate atmosphere required for the guide. |
| Ballie Ballerson | Shoreditch | fail | 1.00 | This loud party bar focuses on glowing ball pits and nostalgic activities rather than candlelit romance. |
| Balls | Shoreditch | fail | 0.90 | A lively Shoreditch bar featuring a two-floor crazy golf course, DJs and cocktails, built for groups and high-energy nights out rather than a quiet candlelit drink. |
| Bang Bang | Fitzrovia | fail | 0.90 | A casual Vietnamese canteen and karaoke bar that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| Bank of Friendship | Taverner Square | fail | 0.90 | A lively neighbourhood local focused on sport and craft beer rather than intimate candlelit romance. |
| Bar Bruno | Victoria Park Village | unsure | 0.50 | Not enough evidence either way. |
| Barbers Bazaar | Hornsey | unsure | 0.50 | Not enough evidence either way. |
| Bat & Ball Covent Garden | Seven Dials | fail | 1.00 | A lively sports and games bar focused on ping pong, karaoke and big screens rather than intimacy. |
| Bavarian Beerhouse | St Luke's | fail | 1.00 | The provided website text does not describe a London restaurant or bar, containing only unrelated content about recycling and second-hand buying. |
| Be At One | Shoreditch | fail | 0.90 | A lively, high-energy cocktail chain focused on late-night parties and happy hours rather than intimate romance. |
| Beavertown Corner Pin | Broadwater Farm | fail | 1.00 | This venue is currently closed for improvements and lacks any indication of a candlelit or romantic atmosphere. |
| BeBopaLula | Newington Green | fail | 0.90 | This lively local boozer focuses on events, sports and karaoke rather than a candlelit or romantic atmosphere. |
| Bedford Tavern | Finsbury Park | unsure | 0.50 | Not enough evidence either way. |
| Beechwood | Bishopsgate Without | fail | 1.00 | A bustling sports pub built for watching matches on giant screens rather than a quiet drink. |
| Beer + Burger | Barnsbury | fail | 0.90 | This bright, casual burger joint lacks the low, warm lighting and intimate atmosphere required for the guide. |
| Bella Mia | North Finchley | fail | 1.00 | A straightforward family-run neighbourhood Italian restaurant with no mention of candlelit or intimate lighting. |
| Belmeis | Muswell Hill | fail | 0.60 | This venue is permanently closed. |
| Berber & Q Shawarma Bar | Clerkenwell | fail | 1.00 | This former grill house underneath a railway arch is now used exclusively for private hire and events rather than regular restaurant service. |
| Berberé | Clapham | fail | 1.00 | A bright, casual neighbourhood pizzeria with no candlelit or intimate atmosphere. |
| Berberè | Kentish Town | fail | 0.90 | A brightly lit neighbourhood pizzeria serving sourdough pizzas, lacking the low, warm lighting required for the guide. |
| Betsey Trotwood | Clerkenwell | fail | 1.00 | A lively Victorian neighbourhood pub in Clerkenwell with a ground-floor bar, upstairs room and basement gig space, but nothing to suggest candlelit or intimate romantic interiors. |
| Big Moe's Diner | Brent | fail | 1.00 | A bright and casual American diner focused on burgers and milkshakes rather than low-lit romance. |
| Big Penny Social | Higham Hill | fail | 1.00 | This enormous community beer hall and event space is too vast and brightly lit to feel intimate or romantic. |
| BIMS | North Finchley | fail | 0.60 | A fast-food burger chain serving halal fried chicken and burgers without an intimate setting. |
| Birria Taco | Brondesbury Park | fail | 0.90 | A casual street-food spot focused on birria tacos and comfort food. |
| Blondies | Lower Clapton | fail | 0.90 | A rock and roll bar focusing on live music and community events rather than a candlelit, intimate atmosphere. |
| Bocconi | Shepherd's Bush | fail | 1.00 | This Shepherd's Bush Italian restaurant offers takeaway and delivery via apps with no evidence of an intimate or candlelit atmosphere. |
| Boom Battle Bar | Whitechapel | fail | 1.00 | This loud, high-energy competitive gaming bar is built for group activities rather than an intimate date night. |
| Brags and Brams | Newington Green | fail | 1.00 | A daytime café serving brunch that closes in the late afternoon. |
| Brick Lane Taproom | Spitalfields | fail | 1.00 | A casual tap room with a lively pub vibe, games and craft beers, offering nothing candlelit or intimate. |
| Bricklayer's Arms | Putney | unsure | 0.50 | Not enough evidence either way. |
| Brixton Brewery Tap Room | Brixton | unsure | 0.50 | Not enough evidence either way. |
| Brook Gate | Brownswood Park | fail | 1.00 | A lively community local focused on live sports and drink deals rather than an intimate atmosphere. |
| Buen Ayre | Bethnal Green | unsure | 0.50 | Not enough evidence either way. |
| BúnBúnBún | Dalston | fail | 1.00 | A casual Vietnamese restaurant focused on street-food classics, lacking any low lighting or intimate atmosphere. |
| Café Cecilia | Bethnal Green | fail | 0.90 | A bright canalside café focused on seasonal cooking, lacking the low, warm light and intimate atmosphere required for the guide. |
| Cantinho Mineiro | Brixton | fail | 0.90 | A bright arcade stall in Brixton Village serving Brazilian street food and snacks with no candlelit or intimate atmosphere. |
| Carmela's Pizzeria | Islington | fail | 0.90 | A casual neighbourhood pizzeria with no indication of low lighting or intimate romance. |
| Casa Madeira | Vauxhall | fail | 1.00 | Casa Madeira is a casual Portuguese neighbourhood café and restaurant rather than a candlelit or intimate destination. |
| Casa Manolo | Putney | fail | 0.90 | This website is for an online Spanish food shop and hamper retailer rather than an intimate restaurant. |
| Casa Mia | Bayswater | fail | 1.00 | A takeaway and online delivery platform listing with no information on lighting, atmosphere or a physical dining room. |
| Cask | Pimlico | fail | 0.90 | A craft beer pioneer in Pimlico focusing on rare bottles and burgers, but lacking the low lighting and intimate atmosphere required for the guide. |
| Cat and Mutton | Bethnal Green | fail | 1.00 | This lively Broadway Market pub is geared towards DJ nights, parties and live sport rather than a candlelit, intimate date. |
| Chakana | Bethnal Green | fail | 0.90 | This spot does not fit the guide as it is actually located in Birmingham rather than London. |
| Cinnamon Kitchen Battersea | Pimlico | fail | 0.90 | A bright and contemporary all-day dining space with industrial decor, lacking the low warm light and intimacy required for the guide. |
| Cocktail Trading Co | Spitalfields | unsure | 0.50 | Not enough evidence either way. |
| Commercial Tavern | Spitalfields | fail | 0.90 | A lively, buzzy Victorian corner pub in Spitalfields that leans more towards a bustling party atmosphere than a quiet, intimate date spot. |
| Crate Brewery & Pizza | Hackney Wick | fail | 0.90 | A bustling canal-side brewery and pizzeria with a lively, industrial atmosphere that lacks low lighting and intimacy. |
| Da Mario | South Kensington | unsure | 0.50 | Not enough evidence either way. |
| Dalston Jazz Bar | Shacklewell | fail | 1.00 | This website is currently parked and does not provide information about the venue. |
| Dame Alice Owen | Clerkenwell | fail | 1.00 | This traditional corner pub offers no indication of low lighting or a romantic, intimate atmosphere. |
| Deers Rest | Harold Hill | fail | 0.95 | A sports-focused local pub geared towards live matches on big screens rather than low-lit romance. |
| Dickens Inn | East Smithfield | fail | 0.90 | Too bright and large-scale for the guide, functioning mainly as a bustling tourist pub and event space. |
| Dockers Inn | Wapping | fail | 1.00 | This venue only provides photos of brightly lit guest bedrooms with no evidence of a candlelit or romantic pub interior. |
| Dreamhouse Records | Leyton | fail | 1.00 | This record shop and café does not fit the guide as it lacks any evidence of low, warm lighting or a romantic atmosphere. |
| Duke of Wellington | Belgravia | fail | 0.90 | A traditional sports-focused pub showing live matches rather than offering an intimate atmosphere. |
| Eadn London | Canning Town | fail | 0.90 | A brightly lit entertainment venue and shisha lounge with a club feel rather than an intimate date spot. |
| Eagle London | Vauxhall | fail | 0.95 | A lively LGBTQ+ club and bar focused on late-night parties and club nights rather than intimate or romantic drinks. |
| East 2 West | Bethnal Green | unsure | 0.50 | Not enough evidence either way. |
| East London Brewery | Higham Hill | fail | 1.00 | This industrial brewery taproom and beer-mile spot features bright daytime outdoor seating and product shots, lacking any intimate or candlelit atmosphere. |
| East Putney Tavern | Putney | fail | 0.90 | A standard local pub geared towards casual dining and drinks with friends, lacking the required low, warm light and intimacy. |
| Elgin | Maida Vale | fail | 0.90 | A bright neighbourhood pub with an informal space filled with light and contemporary art. |
| Enso Lounge | Spitalfields | fail | 0.90 | Enso Lounge on Brick Lane is a casual Thai and Japanese restaurant that does not feature low, warm lighting or an intimate atmosphere. |
| Exmouth Arms | Clerkenwell | fail | 1.00 | A lively, bustling Clerkenwell local that focuses on sports and pub classics rather than intimate lighting. |
| Fanny's Bar | West Hackney | unsure | 0.50 | Not enough evidence either way. |
| Fatto a mano | Bethnal Green | fail | 0.90 | A bright and bustling railway arch pizzeria with a casual, brightly lit dining room that lacks an intimate, low-lit atmosphere. |
| Fish, Wings and Tings | Brixton | fail | 1.00 | A bright market arcade spot serving Caribbean fare, lacking low warm light or an intimate atmosphere. |
| Fiume Restaurant | Pimlico | fail | 0.90 | Brightly lit modern Italian restaurant overlooking the river with a spacious, airy feel. |
| FM Mangal | Camberwell | fail | 0.90 | A family-run Turkish restaurant focusing on traditional charcoal-grilled food rather than a candlelit, intimate atmosphere. |
| Frizzante | Bethnal Green | fail | 0.90 | A daytime farm-to-table Italian spot focused on a sunny garden setting rather than low, warm lighting. |
| Galyons Royal Docks | Gallions Reach | fail | 1.00 | The website provides no evidence of low, warm light or an intimate atmosphere. |
| Gem | Canonbury | fail | 0.90 | A bright neighbourhood spot focused on charcoal-cooked Mediterranean grill specialties rather than an intimate atmosphere. |
| German Gymnasium | King's Cross | fail | 0.90 | A vast, bustling grand café set in a historic gymnasium, lacking the intimate, low-lit mood required for the guide. |
| Gerry's Hot Subs | Clerkenwell | fail | 1.00 | Gerry's Hot Subs is a bright, casual American sub joint with a fast-casual feel rather than an intimate date spot. |
| GNH Bar | King's Cross | unsure | 0.50 | Not enough evidence either way. |
| GReat Grill House | Clerkenwell | fail | 0.95 | A casual Greek grill house focused on takeaway and fast food, lacking the intimate or candlelit atmosphere required for the guide. |
| Grove House Tavern | Camberwell | fail | 0.90 | A lively neighbourhood boozer that functions as a bustling sports pub rather than an intimate date spot. |
| Gwenda | Fish Island | unsure | 0.50 | Not enough evidence either way. |
| ħ | South Kensington | fail | 0.95 | A student union bar and events venue built for campus socialising rather than candlelit romance. |
| Hackney Church Brew Co | Hackney | fail | 1.00 | A bright and buzzy railway arch brewery taproom that lacks the low, warm light and intimate atmosphere required for the guide. |
| Harar | Vauxhall | fail | 0.90 | This neighbourhood Ethiopian spot focuses purely on food rather than a candlelit or intimate atmosphere. |
| Harry's | King's Cross | fail | 0.90 | A glamorous and brightly lit Venetian-style brasserie that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| Holy Cow | Putney | fail | 0.90 | Mainly focused on takeaway and delivery, lacking the atmospheric low lighting and intimate room needed for the guide. |
| Home | Deptford | fail | 0.90 | A community-led cafe, bar and record shop that focuses on casual events rather than an intimate candlelit atmosphere. |
| Hong Kong Restaurant | Islington | fail | 0.90 | A casual Cantonese spot on Upper Street focused on dim sum and classics, offering no intimate atmosphere or low lighting. |
| Howling Hops Tank Bar | Hackney Wick | fail | 0.90 | A spacious industrial brewery taproom focused on fresh tank beer, lacking any candlelit or intimate atmosphere. |
| Hoxley & Porter | Islington | unsure | 0.50 | Not enough evidence either way. |
| HWK Bar | Hackney Wick | fail | 0.90 | A daytime coffee shop and pizza spot that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| Islington Blend | Highbury | fail | 1.00 | This venue website is merely a domain parking page for an expired domain sale. |
| Jolene | Newington Green | unsure | 0.50 | Not enough evidence either way. |
| Jukebox LDN | Rush Green | fail | 1.00 | A high-energy late-night party bar focused on dancing, DJs and crowds rather than intimate romance. |
| Kaalika Palace | Putney | fail | 0.90 | A simple, family-run neighbourhood spot that lacks the low lighting and intimate mood required for the guide. |
| Kens Bar & Garden | South Kensington | fail | 0.90 | This hotel-linked bar and garden space features bright, modern interiors rather than the intimate, low-lit atmosphere required for the guide. |
| La Camionera | Hackney | unsure | 0.50 | Not enough evidence either way. |
| Lady Mildmay | Newington Green | fail | 0.90 | A neighbourhood gastropub that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| Little Yak | Deptford | fail | 1.00 | A casual local bar focused on craft beer and live sports, lacking the intimate and candlelit atmosphere required for the guide. |
| Lizard Lounge | South Woodford | fail | 1.00 | This venue's website appears to be a blog about engineering management and corporate establishment rather than a bar or restaurant. |
| Loading Bar | West Hackney | fail | 0.90 | A casual games bar with bright daytime light and an upbeat social vibe, rather than an intimate candlelit den. |
| Mother Kelly's | Vauxhall | fail | 1.00 | A large, casual railway arch taproom focused on craft beer with a bright, open feel rather than an intimate, candlelit atmosphere. |
| Myddleton Arms | Canonbury | fail | 1.00 | This website has been taken over by online slot spam and contains no information about a London pub. |
| Nandine | Camberwell | fail | 0.90 | The website text provides no information regarding the lighting or interior atmosphere. |
| Oi Vita Pizzeria | Newington Green | fail | 1.00 | A straightforward neighbourhood pizzeria focused purely on Neapolitan pizza without any candlelit or romantic atmosphere. |
| Old Town Tavern | Clapham | fail | 0.90 | A lively neighbourhood pub with burgers, craft beer on tap and basement games rooms, lacking any intimate or candlelit atmosphere. |
| Olley's Fish Experience | Herne Hill | fail | 1.00 | A traditional fish and chip shop focused on takeaways and casual dining, lacking any candlelit or romantic atmosphere. |
| Park's Edge | Herne Hill | fail | 0.90 | A neighbourhood spot with a relaxed vibe, but lacking the low lighting and intimate atmosphere required for the guide. |
| Queens Arms | Maida Vale | fail | 0.90 | This lively traditional corner pub shows live sports and hosts music nights, lacking the intimate and low-lit atmosphere required for the guide. |
| Riley's Sports bar | Belgravia | fail | 1.00 | A large, modern sports bar geared towards pool, darts and live matches, lacking the intimate or romantic atmosphere suited for the guide. |
| Sambal Shiok Laksa Bar | Highbury | fail | 1.00 | This venue has permanently closed. |
| Santa Maria | Canonbury | fail | 0.90 | A straightforward neighbourhood pizzeria serving Neapolitan pies with no low lighting or intimate atmosphere. |
| Stormbird | Camberwell | fail | 0.90 | A neighbourhood beer pub in Camberwell focusing on craft bottles and cans, without the low lighting or intimate mood needed for the guide. |
| Tawa Roti | Clapham | fail | 0.95 | A straightforward West Indian spot focused on takeaway roti and quick bites with bright interiors. |
| The Bread and Roses | Clapham | fail | 0.90 | A lively community-owned pub focused on live sports, music, and events rather than an intimate atmosphere. |
| The Camberwell Arms | Camberwell | unsure | 0.50 | Not enough evidence either way. |
| The Constitution | Pimlico | fail | 0.90 | A standard sports pub geared towards live matches and casual meetups rather than intimate romance. |
| The Crooked Billet | Clapton | fail | 0.90 | A lively neighbourhood sports pub focused on live matches and large beer garden gatherings rather than intimate candlelit romance. |
| The Florence | Herne Hill | fail | 0.90 | A lively local pub geared towards sports, Sunday roasts and garden gatherings rather than intimate candlelit drinks. |
| The Hero | Maida Vale | fail | 1.00 | This venue's website content relates to online casinos and gambling rather than the pub described. |
| The Horatia | Highbury | fail | 1.00 | A brightly lit neighbourhood pub that misses the mark for intimate candlelit drinks. |
| The Horse and Groom | Belgravia | unsure | 0.50 | Not enough evidence either way. |
