# Pipeline run: 2026-12-03

*Model: `gemini-3.5-flash-lite` (Google Gemini API, free tier, so this run cost £0). About 2561k tokens.*

## 1. Found and read

500 venues were shortlisted from OpenStreetMap to fill the guide's gaps (see PRODUCT.md, pipeline step 1). The pipeline then read each venue's own website, politely: it respected robots.txt and paused between requests.

- **374 websites read**, 311 of them with photos from the venue's own site.
- **126 couldn't be read:**

| Why | Places |
|---|---|
| The website asks robots not to visit | 82 |
| The website address no longer works | 18 |
| The website refused the visit | 17 |
| No website of its own | 5 |
| Other (e.g. no readable text) | 2 |
| The website was down or unreachable | 2 |

## 2. What the AI decided

The AI checked each of the 374 readable places against the entry rule (low, warm light **and** romantic or intimate) and tagged the ones that might pass.

| Verdict | Places | What happens |
|---|---|---|
| Pass | 83 | Owner reviews |
| Unsure, confidence 0.6 or above | 11 | Owner reviews |
| Unsure, below 0.6 | 43 | Left out (listed below) |
| Fail | 237 | Left out (listed below) |

For this first run nothing went on the site automatically: the answer-key test (`docs/accuracy-report.md`) showed place types weren't reliable enough yet. **94 places went to the review spreadsheet**, plus 5 random spot checks from the left-out places, to catch the AI being too strict.

## 3. The owner's review

| Decision | Places |
|---|---|
| Kept as the AI tagged them | 18 |
| Kept after fixing tags | 0 |
| Rejected | 76 |
| Not decided yet | 5 |

**Added to the site: 18 AI-recommended places.**

Spot checks: 0 of 5 decided. None kept so far.

## 4. Left out

| Place | Area | AI verdict | Confidence | Why |
|---|---|---|---|---|
| 1751 Distillery Bar & Kitchen | St Olave's Estate | fail | 1.00 | This venue's website indicates the domain is currently for sale and it is no longer operating as a restaurant. |
| 24 The Oval | Oval | fail | 0.90 | Too brightly lit by daytime sun for the guide. |
| 40 Maltby Street | St John's Estate | unsure | 0.50 | Not enough evidence either way. |
| 400 rabbits | Tappesfield Estate | fail | 1.00 | A bright and casual neighbourhood pizzeria with a lively atmosphere rather than an intimate or candlelit setting. |
| 601 Queens Road | Wimbledon Village | fail | 1.00 | A bright, glass-walled rooftop bar and restaurant with expansive views, better suited to weekend brunches and disco nights than low-lit intimacy. |
| A Mano | Broom Hill | fail | 0.95 | A casual neighbourhood spot that lacks the low lighting and intimate atmosphere required for the guide. |
| A toca | Nine Elms | fail | 1.00 | A straightforward neighbourhood Portuguese spot with a function room, but no mention of intimate lighting or romance. |
| Adeena''s Kitchen | Waddon | fail | 1.00 | Website provides no information on lighting or atmosphere. |
| Ading Ysa's Kitchen | Tooting Graveney | fail | 0.90 | A casual family-run Filipino spot in Tooting Market with bright everyday interiors and no candlelit romantic atmosphere. |
| Adulis | Oval | unsure | 0.50 | Not enough evidence either way. |
| Afrikana | Greenwich Peninsula | fail | 1.00 | A bright chain-style restaurant located inside a major entertainment venue, lacking any intimate or candlelit atmosphere. |
| Agora | Borough Market | unsure | 0.50 | Not enough evidence either way. |
| Akash Tandoori | Clapham Junction | fail | 0.90 | This website only provides online ordering functionality with no information about the interior or atmosphere of the restaurant. |
| Alhaji Suya | East Greenwich | fail | 0.90 | Alhaji Suya is a casual spot focused on Nigerian suya and takeaway rather than low, warm lighting or a romantic atmosphere. |
| Alhaji SUYA Peckham | St James Estate | fail | 1.00 | A takeaway and producer of traditional Nigerian suya without a sit-down restaurant atmosphere. |
| Ama Sushi | Forest Hill | fail | 0.90 | This bright, casual spot focuses on takeaway and delivery rather than an intimate candlelit dining experience. |
| Amersham Arms | New Cross | fail | 1.00 | A lively venue focused on live bands, comedy nights and weekend DJs rather than a candlelit or intimate atmosphere. |
| Amora Gusto | Southwark | fail | 0.90 | Brightly lit railway arch restaurant with modern strip lighting and a casual Spanish tapas menu. |
| Amrutha Lounge | Earlsfield | fail | 0.90 | A plant-based neighbourhood spot focused on community dining rather than low, warm lighting. |
| And Then | Tooting Graveney | fail | 0.90 | A lively Tooting social hub focused on weekend parties, DJ nights and group gatherings rather than candlelit romance. |
| Angle 90 | East Greenwich | fail | 0.90 | A Greenwich lounge and restaurant blending Nigerian and British dishes, but lacking the intimate or candlelit atmosphere required for the guide. |
| Anglesea Arms | Hammersmith | unsure | 0.50 | Not enough evidence either way. |
| Antidote | Soho | unsure | 0.50 | Not enough evidence either way. |
| Arments Pie & Mash | Aylesbury Estate | fail | 1.00 | A traditional London pie and mash shop with bright, functional interiors rather than any intimate or candlelit atmosphere. |
| Asiatique Thai - Battersea | Falcon Estate | fail | 1.00 | A modern Thai restaurant with a stylish dining room, but it lacks the low, warm lighting required for the guide. |
| Assisted by Nature | Merton | fail | 1.00 | This venue lacks the low, warm lighting required for the guide. |
| Azteca | World's End | fail | 0.90 | A lively Mexican cantina that lacks the dim, intimate lighting required for the guide. |
| BabaBoom | Clapham Junction | fail | 1.00 | A fast-casual kebab restaurant focused on quick meals and frozen margaritas without a candlelit atmosphere. |
| Babylon | Raynes Park | fail | 0.90 | This Raynes Park café and restaurant focuses on daytime dining with abundant natural daylight rather than moody, candlelit evenings. |
| baccalà | Purbrook Estate | fail | 0.90 | A bright daytime exterior and overhead food shots with no evidence of low, warm lighting or candlelit interiors. |
| Badger Badger | West Norwood | fail | 1.00 | A brightly lit board gaming pub that is lively and casual rather than candlelit or intimate. |
| Bamanoosh | Oakhill | fail | 0.90 | A bright and casual Persian kitchen focused on authentic food rather than a candlelit or intimate atmosphere. |
| Bangkok Bay | Falcon Estate | fail | 0.90 | A straightforward neighbourhood Thai spot focused on takeaway and casual dining. |
| Bar Social | Clapham Junction | fail | 0.90 | A vibrant cocktail bar focused on late-night parties and group events rather than low-lit intimacy. |
| Battersea Brewery | South Bermondsey | fail | 1.00 | A brightly lit railway arch taproom focused on craft beer, lacking the low warm light and intimacy required for the guide. |
| Bawi's | Merton Park | fail | 0.99 | A fast food spot focused on grilled chicken and burgers with no candlelit or intimate atmosphere. |
| Beatbox | Broad Green | fail | 1.00 | A large, high-energy street food and live event space built from shipping containers, geared towards crowds and entertainment rather than romance. |
| Belair House | Dulwich | fail | 0.90 | This grand wedding venue and restaurant does not offer enough evidence of low lighting or intimacy to fit the guide. |
| Bella Napoli | Clapham Park | fail | 0.90 | This neighbourhood pizzeria focuses primarily on wood-fired takeaways and deliveries with no indication of a candlelit or intimate atmosphere. |
| Bermondsey Arts Club | Purbrook Estate | unsure | 0.50 | Not enough evidence either way. |
| Bermondsey Larder | Purbrook Estate | fail | 1.00 | This venue's website does not relate to a London restaurant and has been co-opted by an online gambling platform. |
| Bermondsey Tandoori | Bermondsey | fail | 0.90 | A standard neighbourhood curry house focused on takeaway and delivery rather than an intimate date-night atmosphere. |
| Berrylands | Berrylands | fail | 1.00 | A traditional, family-friendly suburban local pub that lacks the candlelit, intimate atmosphere required for the guide. |
| BFI Bar | South Bank | fail | 0.90 | A bright, buzzy cultural hub bar that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| BFI Riverfront | South Bank | fail | 0.90 | A bright, casual cultural hub spot that lacks the intimate lighting and romantic atmosphere required for the guide. |
| Bianca Road Brew Co. | Bermondsey Spa | fail | 0.90 | A brightly lit industrial brewery taproom focused on fresh beer rather than an intimate atmosphere. |
| Bianco43 | Greenwich Town Centre | fail | 0.90 | A bright casual neighbourhood pizzeria with no candlelit or intimate atmosphere. |
| Bibimbap & Chimaik | New Malden | fail | 1.00 | A Korean restaurant focused on bibimbap and fried chicken deliveries, with no mention or evidence of romantic lighting or an intimate interior. |
| Big Belly Bar & Comedy Club | South Bank | fail | 1.00 | This is a pharmacy offering medical services and prescriptions, not a bar or restaurant. |
| Billy Franks | St John's Estate | fail | 1.00 | A jerky producer and shop rather than a romantic or candlelit destination for the guide. |
| Bird in Hand | Forest Hill | unsure | 0.50 | Not enough evidence either way. |
| Black & Blue | South Bank | fail | 0.90 | A steakhouse chain website with no mention of lighting or intimate atmosphere. |
| Black Prince | Kennington Cross | fail | 0.90 | A traditional local pub with sports screens and a beer garden, but without the low lighting or intimate mood needed for the guide. |
| Blend | Crook Log | fail | 0.90 | A lively bar and grill geared towards late-night weekend drinking and dancing rather than an intimate date spot. |
| Blue Taj | Telegraph Hill | fail | 0.90 | This neighbourhood Nepali restaurant offers hearty comfort food rather than a candlelit or intimate date-night atmosphere. |
| Bluebelles Of Portobello | Church End | fail | 1.00 | This bright daytime coffee shop and brunch spot does not feature low lighting or an intimate evening atmosphere. |
| Boaters Inn | Hampton Wick | fail | 0.90 | A bright, airy riverside pub with expansive outdoor seating and dining areas, lacking the intimate, candlelit atmosphere required for the guide. |
| Bob's Courtyard Bar | Balham | fail | 1.00 | A vibrant street food market and entertainment space that lacks the low lighting and intimate atmosphere required for the guide. |
| Bob's Lobster | Bermondsey Village | fail | 0.60 | This food truck concept operating out of campervans does not offer the low, warm lighting or intimate indoor atmosphere required for the guide. |
| Bobby Fitzpatrick | West Hampstead | fail | 0.90 | A lively 70s-themed retro bar focused on party nights, DJ sets, and group bookings rather than intimate candlelit romance. |
| Bobo Social | Fitzrovia | fail | 0.90 | A modern neighbourhood spot focused on burgers and cocktails, but lacking the intimate or candlelit atmosphere needed for the guide. |
| Bobochacha | Tooting Graveney | unsure | 0.50 | Not enough evidence either way. |
| Bohem Tap Room | Bowes Park | fail | 0.90 | A straightforward tap room focused purely on fresh Czech lagers rather than an intimate or candlelit atmosphere. |
| Bombay Delight | South Wimbledon | fail | 0.90 | A bright and casual Indian restaurant on the Broadway that lacks any candlelit or intimate atmosphere. |
| Bombay Flame | Kilburn | fail | 1.00 | A takeaway-focused spot without the intimate lighting or atmosphere required for the guide. |
| Bombay Nights | West Hampstead | fail | 1.00 | This is a takeaway-focused Indian spot with no intimate atmosphere or low lighting. |
| Bon Vino | St John's Estate | unsure | 0.50 | Not enough evidence either way. |
| Booma | Stockwell Park | unsure | 0.50 | Not enough evidence either way. |
| Boro Bistro | Borough Market | fail | 0.90 | Boro Bistro is a lively, brightly lit French spot focused on outdoor dining by the market, lacking low warm light or an intimate atmosphere. |
| Boulevard | Friern Barnet | fail | 1.00 | This North London sports bar focuses on live games and Indian food rather than intimate date nights. |
| Bounce Farringdon | Hatton Garden | fail | 1.00 | A brightly lit ping pong and activity bar focused on loud groups and games rather than intimate romance. |
| Branded | Beckenham | fail | 0.90 | A brightly lit neighbourhood steakhouse and brasserie that lacks the intimate, candlelit atmosphere needed for the guide. |
| Brave New World | Oakhill | fail | 1.00 | A lively local sports pub focused on big screens, live music and community events rather than intimate romance. |
| Brazilian Gourmet | Fitzrovia | unsure | 0.50 | Not enough evidence either way. |
| Brew | Wimbledon Village | fail | 1.00 | A cafe site demo page with no information about lighting or atmosphere. |
| Bridge House | Crystal Palace | fail | 0.90 | A community local pub with a theatre space and quiz nights, but lacks the low warm lighting and intimacy required for the guide. |
| Brigade Bar & Bistro | St Olave's Estate | fail | 1.00 | This venue has permanently closed. |
| British Oak | Blackheath Royal Standard | unsure | 0.50 | Not enough evidence either way. |
| Brixton Jamm | Stockwell Park | fail | 1.00 | A large-scale South London party venue and club space focused on live music, club nights and bustling outdoor terraces. |
| Brondes Age | Kilburn | fail | 1.00 | This venue's website has been taken over by spam and gambling content, bearing no relation to a London bar. |
| Brouge | Strawberry Hill | fail | 0.90 | A bright, family-friendly gastropub that lacks the low, warm lighting needed for the guide. |
| Bruce Burgers | Broadwater Farm | fail | 0.90 | A casual local burger joint geared towards families and groups, lacking the candlelit or moody atmosphere required for the guide. |
| Bubba Oasis | Angel | fail | 0.95 | A loud rooftop party venue geared towards groups, birthdays and DJs rather than intimate dates. |
| Buckle & Vaughan | Winchmore Hill | fail | 1.00 | This website is for a sports streaming and football data platform rather than a restaurant or bar. |
| Buddha Sushi | East Greenwich | fail | 1.00 | This venue's website has been hijacked by an online gambling spam page and is not a restaurant. |
| Buenos Aires | Wimbledon Village | fail | 1.00 | A straightforward Argentine steakhouse with no mention or sign of low lighting or intimate spaces. |
| Bufala di Londra | Crouch End | fail | 1.00 | A bright local pizzeria with a daytime shopfront view that lacks the moody lighting and intimate feel required for the guide. |
| BUK | Chalk Farm | fail | 1.00 | A casual burger joint that does not fit the candlelit or romantic criteria for the guide. |
| bund | Fortis Green | fail | 1.00 | This venue's website is currently just a default hosting control panel page with no information about the restaurant. |
| BUR+ by Owenese | Butler's Wharf | unsure | 0.50 | Not enough evidence either way. |
| Burger & Lobster | East Marylebone | fail | 0.90 | A brightly lit chain restaurant specialising in burgers and lobster, lacking the intimate atmosphere needed for the guide. |
| Burgh House and Hampstead Museum | Vale of Health | fail | 0.90 | This historic Grade I listed building is a museum and hire venue rather than an intimate candlelit restaurant or bar. |
| Buster Mantis | Albury Court | unsure | 0.50 | Not enough evidence either way. |
| Cabana | St Giles | fail | 0.90 | This brightly lit modern restaurant lacks the low warm lighting and intimacy required for the guide. |
| Cafe Amisha | Bermondsey Spa | fail | 0.90 | This neighbourhood Italian restaurant is bright and casual with no candlelight or romantic intimacy. |
| Café Chula | Chalk Farm | fail | 1.00 | A lively canal-side venue focused on casual British pub food and group darts games, lacking the low warm lighting or intimate feel required for the guide. |
| Cafe Green | Cordwell Estate | unsure | 0.50 | Not enough evidence either way. |
| Cafe Murano | Purbrook Estate | unsure | 0.50 | Not enough evidence either way. |
| Cafe Nawaz Indian Restaurant | The Borough | fail | 0.90 | This local curry house and takeaway focuses on classic Indian and Bangladeshi dishes rather than a candlelit, intimate atmosphere. |
| Cafe Piazza | St Olave's Estate | fail | 0.90 | This bright, cavernous spot under the glass roof of Hay's Galleria lacks the low, warm lighting required for the guide. |
| Caminata | Balham | fail | 0.90 | A neighbourhood Italian restaurant and lounge bar that lacks any mention of low, warm or candlelit lighting. |
| Canvas & Cream | Forest Hill | fail | 0.90 | This Forest Hill spot operates primarily as a daytime café and brunch restaurant rather than a candlelit evening venue. |
| Capital Restaurant | Upper Edmonton | fail | 0.90 | A Turkish kebab restaurant focused on hearty meals rather than an intimate or candlelit atmosphere. |
| Capone's Pizza Parlour | Forestdale | fail | 1.00 | A neighbourhood pizza takeaway focused on delivery and collection rather than an intimate dining room. |
| Casa Argentina | Wimbledon Park | fail | 1.00 | Casa Argentina is an online food and wine specialist delivering products to your home, rather than a dine-in restaurant or bar. |
| Casa Nostra | Sutton New Town | unsure | 0.50 | Not enough evidence either way. |
| Catford Bridge Tavern | Honor Oak | fail | 0.90 | A bright neighbourhood pub that lacks the low, warm lighting required for the guide. |
| Cedrus | Frognal | fail | 0.90 | A brightly lit high street Lebanese restaurant that lacks the intimate atmosphere and low lighting required for the guide. |
| Cent Anni | Wimbledon Village | fail | 0.90 | This modern neighbourhood Italian on the High Street doesn't offer the low lighting or intimate mood needed for the guide. |
| Cento Uno | Surbiton | fail | 0.90 | A neighbourhood Italian restaurant in Surbiton that lacks the candlelit or intimate atmosphere required for the guide. |
| Central Station | Pentonville | fail | 1.00 | A standard local pub serving classic burgers and comfort food without any candlelit or intimate atmosphere. |
| Cha-Louis | Blackheath | fail | 1.00 | A standard suburban Thai restaurant with no mention of low lighting or intimacy. |
| Chamisse | Gray's Inn | fail | 0.90 | A straightforward Lebanese restaurant that does not feature low lighting or an intimate atmosphere. |
| Champers | Eastcote | fail | 0.90 | Website text provides no information regarding lighting or interior atmosphere. |
| Chaseside | Enfield | fail | 0.90 | This neighbourhood Indian restaurant has a brightly lit, modern dining room with stark overhead lighting rather than a low, warm atmosphere. |
| Chatterton Arms | Chatterton Village | fail | 1.00 | A lively community local focused on live sports and drinks deals rather than romantic candlelit intimacy. |
| Cheemc | Elephant and Castle | fail | 1.00 | A casual spot focused on Korean fried chicken and outdoor vibes, lacking the intimate or candlelit atmosphere required for the guide. |
| Cheers Noodle | Crouch End | fail | 1.00 | The provided text only contains domain registration information and provides no details about lighting, atmosphere, or romance. |
| Chop and Wok | Holloway | fail | 1.00 | A fast-casual pan-Asian takeaway spot that lacks any intimate atmosphere or low lighting. |
| Chuku‘s | Seven Sisters | fail | 1.00 | A bright neighbourhood spot serving Nigerian tapas in Tottenham. |
| Ciao Bella | Gray's Inn | fail | 0.90 | A brightly lit traditional Italian family restaurant that lacks the intimate atmosphere required for the guide. |
| Cigkoftem | Harringay | fail | 1.00 | A bright, casual fast-food spot specialising in çiğ köfte wraps and bowls. |
| Citro | Dartmouth Park | fail | 0.90 | A neighbourhood Italian restaurant focused on handmade pizza and pasta with a bright, family-friendly feel rather than a candlelit atmosphere. |
| Claddagh Ring | Hendon | fail | 0.90 | A lively Irish pub focused on live music, gigs and weekend events rather than an intimate atmosphere. |
| Clissold Park Tavern | Taverner Square | fail | 1.00 | This neighbourhood pub offers pizza, sports screens, and a lively beer garden rather than a candlelit or intimate atmosphere. |
| Coal Office | Somers Town | unsure | 0.50 | Not enough evidence either way. |
| CoCoRo | St Giles | unsure | 0.50 | Not enough evidence either way. |
| Cơm Phố | Finsbury | fail | 0.90 | A straightforward Vietnamese spot focused on street food classics rather than romance or low lighting. |
| Compton | Clerkenwell Green | fail | 1.00 | A daytime coffee spot rather than a candlelit evening venue. |
| Connolly's Bar | Grove Park | fail | 0.90 | A lively, sports-focused Irish pub with big screens, live music and hearty grub, lacking the intimate or candlelit atmosphere required for the guide. |
| Crown & Sceptre | Kensington | fail | 1.00 | This venue does not fit as it is an unrelated online florist and commercial website rather than a London pub. |
| Crudo Covent Garden | Seven Dials | unsure | 0.50 | Not enough evidence either way. |
| Crudough | Angel | unsure | 0.50 | Not enough evidence either way. |
| Crystals of London | Park Royal | fail | 0.95 | A bright modern events hall and catering service rather than an intimate candlelit venue. |
| Cubana | West Smithfield | fail | 0.90 | A lively Latin American bar and restaurant focused on cocktails and DJs, lacking the low warm lighting and intimacy required for the guide. |
| Curry Nights | Kensal Town | fail | 1.00 | The website provides no information about lighting or atmosphere. |
| Daddy Donkey | Hatton Garden | fail | 1.00 | A brightly lit Mexican food stall and delivery spot that lacks any intimate atmosphere or romantic seating for a date. |
| Daffodil Mulligan | Finsbury | fail | 0.90 | A lively Irish restaurant and bar with a bright, bustling atmosphere rather than a low-lit, intimate feel. |
| Dalston Roofpark | Dalston | fail | 1.00 | This venue does not fit the guide as the website content is unrelated spam. |
| Dapur | Gray's Inn | unsure | 0.50 | Not enough evidence either way. |
| Dartmouth Castle | Hammersmith | unsure | 0.50 | Not enough evidence either way. |
| Day of the Raj | West Finchley | fail | 1.00 | A local Indian takeaway and delivery spot without candlelit or intimate dining rooms. |
| Dionysus | Southgate | fail | 1.00 | A spacious family-run taverna with a lively atmosphere, but lacking the intimate lighting and moody romance for the guide. |
| Dodo | Hanwell | fail | 0.90 | A bright, daytime-focused micropub in Hanwell with a community feel rather than a low-lit, intimate atmosphere. |
| Dominique's | South End Green | fail | 1.00 | A daytime café serving coffee and ice cream, lacking the low warm lighting and romantic atmosphere required for the guide. |
| Don't Tell Dad | Queen's Park | fail | 1.00 | This neighbourhood bakery and restaurant functions mainly as a daytime cafe and casual eatery without a candlelit or intimate atmosphere. |
| Duck Duck Goose | Swiss Cottage | fail | 0.90 | A straightforward neighbourhood Cantonese restaurant focused on traditional roasts and dim sum rather than intimate or candlelit dining. |
| Duke of St. Albans | Dartmouth Park | unsure | 0.50 | Not enough evidence either way. |
| Durum | Church End | fail | 0.90 | A neighbourhood Turkish restaurant focused on kebabs and grills, lacking the candlelit or intimate atmosphere suited for the guide. |
| Dusty Knuckle Bakery | Harringay | fail | 1.00 | A bright, day-lit neighbourhood bakery and pizza spot that lacks the low, warm lighting and intimate atmosphere required for this guide. |
| East Pan Asian | Alperton | fail | 1.00 | A brightly lit Cantonese restaurant with a casual neighbourhood dining room that lacks low, warm lighting. |
| Eat Tokyo | Golders Green | fail | 1.00 | A casual Japanese restaurant with a bright exterior and standard dining feel, lacking the low light and intimate mood required for the guide. |
| Eat Tokyo | Gray's Inn | fail | 0.90 | A straightforward Japanese sushi restaurant that lacks the low lighting and intimate atmosphere required for the guide. |
| Eclipse | Brompton | fail | 1.00 | This venue's website has been repurposed for digital gaming and does not fit the guide. |
| Edo Izakaya | Finsbury | unsure | 0.50 | Not enough evidence either way. |
| Elephant & Barrel | West Kensington | fail | 0.90 | A fusion pub offering British and Indian fare, but lacks any indication of low, warm lighting or intimate ambiance. |
| Eli's Pizza | The Hale | fail | 1.00 | A pizza takeaway chain with no dine-in space or intimate atmosphere. |
| Ember Grill House | Southgate | unsure | 0.50 | Not enough evidence either way. |
| Euston Tap | St Pancras | fail | 0.90 | A busy beer-focused pub near the station with a large outdoor garden, lacking the intimate or candlelit atmosphere needed for the guide. |
| Everest Spice | Queensbury | fail | 0.90 | A large modern Indian restaurant and shisha lounge that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| Fantuan | Angel | fail | 1.00 | This website is unrelated to the restaurant and instead promotes online casino slot games. |
| Farang | Taverner Square | unsure | 0.50 | Not enough evidence either way. |
| Fasta | Muswell Hill | fail | 1.00 | This takeaway-focused pasta spot does not offer a candlelit or intimate dining environment. |
| Feng Shang | Chalk Farm | unsure | 0.50 | Not enough evidence either way. |
| Firin | Barnsbury | fail | 0.90 | A bright and airy neighbourhood Turkish restaurant that lacks the low lighting and intimacy required for the guide. |
| Fish Central | St Luke's | fail | 0.95 | A bright, family-run seafood restaurant with a clean, well-lit dining room that lacks the intimate or candlelit atmosphere required for the guide. |
| Fong's Kitchen | Gospel Oak | fail | 1.00 | Fong's Kitchen is a local takeaway rather than a sit-down restaurant. |
| Forks & Green | West Green | fail | 0.95 | A bright daytime brasserie focused on brunch and daytime dining rather than a candlelit evening atmosphere. |
| Fornaro Pizzeria | Muswell Hill | fail | 1.00 | A brightly lit neighbourhood pizzeria with a casual local feel rather than an intimate atmosphere. |
| Fox & Hounds | Forest Gate | fail | 1.00 | This lively local spot focuses on live sports and drink deals rather than an intimate or candlelit atmosphere. |
| Frederick's | Angel | fail | 0.90 | Frederick's is a bright, contemporary dining space and conservatory rather than a candlelit, intimate hideaway. |
| G asian canteen | Willesden Green | fail | 0.60 | A casual canteen-style spot that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| George IV | Angel | fail | 1.00 | A lively local neighbourhood pub showing live sports, lacking the low, warm lighting and intimate atmosphere required for the guide. |
| Gigs | Fitzrovia | fail | 0.90 | A straightforward neighbourhood fish and chip shop with no candlelit or intimate atmosphere. |
| Goda London | Church End | fail | 1.00 | A straightforward grilled chicken and lamb restaurant that lacks any mention of low lighting, romance or intimacy. |
| Gökyüzü | Fallow Corner | fail | 0.95 | A bright, bustling Turkish restaurant focused on kebabs and family dining, lacking the low light and intimacy for the guide. |
| Golden Valley | Kentish Town | fail | 1.00 | This venue is an online gambling site rather than a restaurant or bar. |
| GolfSQ | Walham Green | fail | 1.00 | An indoor golf simulator club featuring TrackMan bays and a sports bar, which does not fit the romantic and candlelit criteria of the guide. |
| Govinda's Holborn | Gray's Inn | unsure | 0.50 | Not enough evidence either way. |
| Granary Square Brasserie | Somers Town | fail | 0.90 | A bright, bustling brasserie with a large, open dining room and vibrant decor rather than low, warm lighting. |
| Granger & Co. | Somers Town | fail | 1.00 | Bright, airy neighbourhood restaurant with large windows, sunny interiors and an all-day dining feel. |
| Güneş | Willesden Green | fail | 0.90 | A brightly lit neighbourhood Turkish restaurant with a standard high street setup that lacks intimate ambiance. |
| Hala | Harringay | fail | 0.90 | A brightly lit neighbourhood Turkish restaurant focused on traditional plates rather than a candlelit atmosphere. |
| Half Hitch | Chalk Farm | fail | 0.90 | This is a gin brand website rather than a visitable bar or venue. |
| Home Bar | Shoreditch | unsure | 0.50 | Not enough evidence either way. |
| Horse and Wig | Holborn | fail | 0.90 | A lively neighbourhood spot offering pizzas and specialist beers, better suited for casual group drinks than a candlelit date. |
| JIJI | Islington | unsure | 0.50 | Not enough evidence either way. |
| Juicebaby | Westbourne | fail | 1.00 | A plant-based juice and smoothie spot focused on grab-and-go wellness rather than an intimate evening atmosphere. |
| kami | Kentish Town | unsure | 0.50 | Not enough evidence either way. |
| Khoai | Crouch End | fail | 1.00 | This venue's website appears to have been hijacked by online casino and bingo spam, leaving no information about the restaurant itself. |
| Kiki | Kentish Town | unsure | 0.50 | Not enough evidence either way. |
| Kilis | Islington | fail | 0.90 | A Turkish restaurant offering charcoal grills in Islington, but with no evidence of low, warm lighting or an intimate atmosphere. |
| King's Head | Islington | fail | 1.00 | This is a working fringe theatre venue rather than a romantic dining or drinking spot. |
| Kona Kai | Walham Green | fail | 1.00 | A lively tiki party bar geared towards late nights and DJs rather than an intimate date spot. |
| Kosmopol | Brompton | unsure | 0.50 | Not enough evidence either way. |
| La Permegiana | Putney | fail | 1.00 | A pizza takeaway service focused on delivery rather than an eat-in dining experience. |
| La Vecchia | Crouch End | fail | 1.00 | A traditional neighbourhood pizzeria focused purely on authentic Neapolitan pizza without any mention of low lighting or romantic intimacy. |
| Langham Working Mens Club | Harringay | fail | 1.00 | A traditional working men's club with a brightly lit function room and sports screens, lacking any intimate or romantic atmosphere. |
| Lemongrass | Kentish Town | fail | 1.00 | This website is unrelated to any restaurant and instead appears to be an online gambling affiliate site. |
| Lock 17 | Chalk Farm | fail | 0.90 | A bustling, large-scale Camden pub and live music space that lacks the intimate atmosphere required for the guide. |
| Locos | Cowley | fail | 1.00 | A student union bar that does not fit the guide's criteria for low, warm lighting and intimacy. |
| Lord Stanley | Kentish Town | unsure | 0.50 | Not enough evidence either way. |
| Manioca | Kentish Town | fail | 1.00 | A casual Brazilian snack bar and grocery corner that lacks the low lighting and intimate atmosphere required for the guide. |
| Marquis of Cornwallis | Bethnal Green | fail | 1.00 | A standard chain pub with a bright interior, sports screens and a corporate feel. |
| Mikkeller Brewpub London | Clerkenwell | fail | 0.90 | A buzzy, industrial-feel brewpub focused on craft beer and lively social gatherings rather than low light or intimacy. |
| Mixology Events | Shoreditch | fail | 1.00 | A brightly lit events space and workshop venue dedicated to interactive cocktail making masterclasses. |
| Mother's Ruin Gin Factory | Walthamstow Village | unsure | 0.50 | Not enough evidence either way. |
| Mumbai Delight | Vauxhall | fail | 0.90 | A brightly lit Indian restaurant in Vauxhall that lacks the moody atmosphere or intimate lighting required for the guide. |
| Nebula | Chadwell Heath | fail | 0.90 | A shisha and gaming lounge centered around PlayStation 5 consoles rather than intimate romance. |
| Nest Cellar | Shoreditch | fail | 1.00 | This venue does not fit the guide as the evidence shows a bright daytime environment with no indication of low, warm lighting. |
| Netil360 | Bethnal Green | fail | 0.90 | A lively rooftop bar and pizzeria in London Fields featuring weekend DJs, casual drinks and panoramic city views, better suited for a lively night out than a romantic candlelit date. |
| NQ64 Arcade Bar - Shoreditch | Shoreditch | fail | 0.90 | A retro arcade bar lit in neon UV lighting rather than low, warm romantic tones. |
| Old Red Cow | Farringdon | fail | 0.90 | A traditional Farringdon pub serving real ales and hearty British food, but lacking the low, warm lighting and intimate atmosphere required for the guide. |
| Old Street Records | Shoreditch | fail | 0.90 | A lively Shoreditch bar focused on live music, DJs, and party nights rather than a candlelit, intimate atmosphere. |
| Oslo | Hackney | fail | 1.00 | A loud late-night live music venue and club space focused on gigs and DJs rather than intimate romance. |
| Pembury Tavern | Lower Clapton | fail | 0.90 | A bright, lively community pub focused on cask ales and pizza rather than a low-lit, intimate atmosphere. |
| Peninsula | Deptford | fail | 0.95 | Brightly lit modern dining room with a casual restaurant feel and no low, warm lighting. |
| Piano | Kensington | unsure | 0.50 | Not enough evidence either way. |
| Pillars Brewery | Walthamstow Village | fail | 1.00 | A craft lager brewery taproom rather than a candlelit or intimate spot. |
| Pretty Decent Beer Co Taproom | Forest Gate | fail | 0.90 | A straightforward brewery taproom focused on fresh beers, lacking the intimate atmosphere and warm lighting required for the guide. |
| Queen of Hoxton | Bishopsgate Without | fail | 1.00 | A large, buzzy multi-floor Shoreditch nightlife institution geared towards club nights, rooftop drinks, and weekend parties rather than a candlelit date. |
| Ridley Road Market Bar | Shacklewell | fail | 1.00 | A lively, late-night party bar geared towards dancing and DJs rather than an intimate date. |
| Roof East | Stratford | fail | 1.00 | This brightly lit open-air rooftop bar and urban park is built for large groups, games, and daytime drinking rather than an intimate or candlelit date. |
| Sebright Arms | Bethnal Green | fail | 0.95 | A lively local pub geared towards live music, sports, and quizzes rather than an intimate date night. |
| Servant Jazz Quarters | Dalston | unsure | 0.50 | Not enough evidence either way. |
| Smiths of Smithfield | Farringdon | fail | 0.90 | A large, multi-floor venue featuring bright, open-plan spaces rather than low, warm lighting. |
| soda and friends | Canning Town | fail | 1.00 | This website is clearly unrelated to a London restaurant or bar, appearing to be spam or completely misdirected content. |
| SodAeng | Putney | unsure | 0.50 | Not enough evidence either way. |
| Spice Station | Chingford | fail | 0.90 | A standard suburban curry house with bright lighting, lacking the intimate atmosphere required for the guide. |
| Sree Krishna Vada Pav | Vauxhall | fail | 1.00 | A casual street food spot focused on Mumbai snacks rather than a candlelit or romantic atmosphere. |
| Sultan Sofrasi | Deptford | fail | 0.95 | A straightforward neighbourhood Turkish restaurant with a bright, casual dining room lacking the low, warm light needed for the guide. |
| Sushi 54 | Putney | fail | 1.00 | This is a sushi takeaway and delivery spot in Putney with no dine-in restaurant space for a night out. |
| Taksim | Deptford | fail | 1.00 | A straightforward neighbourhood kebab restaurant that lacks the intimate lighting or atmosphere required for the guide. |
| Tavern Pub | South Kensington | fail | 1.00 | A brightly lit hotel pub showing live sports, lacking the intimate atmosphere required for the guide. |
| TDQ Steaks | Vauxhall | fail | 0.90 | A brightly lit, modern riverside steakhouse without the low-lit intimacy required for the guide. |
| Teds Place | West Kensington | fail | 0.95 | This venue is a club night venue and gay bar focused on social events rather than an intimate date spot. |
| The 1920 Bar | Farringdon | fail | 1.00 | A lively activity bar focused on pool, darts and cocktails rather than an intimate or candlelit atmosphere. |
| The Approach Tavern | Bethnal Green | fail | 0.90 | A bright local pub lacking the dim, warm atmosphere required for the guide. |
| The Bat and Ball | East Village | fail | 0.95 | A large, high-energy sports and games bar built for ping pong, live matches and group socials rather than a quiet drink. |
| The Birds Nest | Deptford | fail | 0.90 | A lively South East London music pub focused on live gigs and Sunday roasts with no indication of an intimate or candlelit atmosphere. |
| The Black Dog | Vauxhall | fail | 0.90 | A standard neighbourhood freehouse serving pub classics and real ales without any particular low lighting or romantic intimacy. |
| The Brookmill Pub | Deptford | fail | 0.90 | A lively neighbourhood pub geared towards live sports, quiz nights and casual dining rather than candlelit romance. |
| The Bush Tavern | Shepherd's Bush | fail | 0.90 | A neighbourhood pub that lacks the candlelit or moody atmosphere required for the guide. |
| The Clerkenwell Tavern | Clerkenwell | fail | 1.00 | A casual neighbourhood pub with a focus on hearty pub food, lacking any indication of a candlelit or intimate atmosphere. |
| The Coriander | Vauxhall | fail | 1.00 | This website is unrelated to a restaurant and appears to be spam. |
| The Crown | Lower Clapton | fail | 0.90 | A lively neighbourhood pub focused on sports, karaoke nights, and weekend DJs rather than intimate romance. |
| The De Beauvoir Arms | De Beauvoir Town | unsure | 0.50 | Not enough evidence either way. |
| The Defector's Weld | Shepherd's Bush | fail | 0.90 | A bustling, lively neighbourhood pub focused on weekend DJs and big group parties rather than quiet intimacy. |
| The Dundee Arms | Bethnal Green | fail | 1.00 | This venue's website content is entirely unrelated to a London pub and offers no information on its lighting, atmosphere or interior. |
| The Eagle | Clerkenwell | fail | 0.90 | Britain's first gastropub, known for blackboard menus and casual Mediterranean-inflected plates, but lacking candlelit atmosphere. |
| The Graduate | Deptford | fail | 0.90 | A lively local sports pub with pool tables and big screens, missing the candlelit intimacy needed for the guide. |
| The Hawk's Nest | Shepherd's Bush | fail | 0.90 | A large, buzzy railway arch venue geared towards sports screenings, DJs and quizzes rather than an intimate date night. |
| The Institute Bar | Bloomsbury | fail | 1.00 | A student union bar that lacks the low, warm lighting and intimate atmosphere required for the guide. |
| The King & Co. | Clapham | fail | 0.90 | This Clapham local lacks the low, warm lighting and intimate atmosphere required for the guide. |
| The Kings Head | Haggerston | fail | 1.00 | This venue's website has been taken over by spam and online gaming content, offering no relevance to a London pub or romantic dining. |
| The Lockdown Room | Canning Town | fail | 0.90 | A casual neighbourhood bar serving craft beer and burgers, lacking the candlelit or intimate atmosphere required for the guide. |
| The Oiler Bar | Custom House | fail | 1.00 | A floating beer garden on a converted barge with dock views, better suited for casual outdoor drinks than an intimate date. |
| The Ox | Clapham | unsure | 0.50 | Not enough evidence either way. |
| The Piano Works | Clerkenwell | fail | 0.60 | A lively, high-energy live music bar centred around crowd-pleased song requests rather than intimate romance. |
| The Royal Vauxhall Tavern | Vauxhall | fail | 0.90 | This historic LGBTQ venue focuses on cabaret, drag shows and lively entertainment rather than candlelit romance or intimacy. |
| The Scolt Head | De Beauvoir Town | fail | 0.90 | This neighbourhood pub offers hearty food and sports screenings, but lacks the low, warm lighting and intimate atmosphere required for the guide. |
| The Sekforde | Clerkenwell | fail | 0.90 | A historic Georgian pub with a bright and airy feel, lacking the intimate or candlelit atmosphere required for the guide. |
| The Shacklewell Arms | Shacklewell | fail | 1.00 | A loud grassroots music venue and pub geared towards live gigs and club nights rather than romance. |
| The Shakespeare | Farringdon | fail | 1.00 | A traditional neighbourhood pub with a function basement and daily happy hours, offering no indication of low, warm lighting or a romantic atmosphere. |
| The Sipping Room | Canary Wharf | fail | 0.90 | A chain bar and restaurant with a bright, corporate feel rather than an intimate or low-lit mood. |
| The Star by Hackney Downs | Lower Clapton | fail | 0.90 | A lively, brightly lit community pub with fairground decor that focuses on craft beer, cocktails and parties rather than an intimate or candlelit atmosphere. |
| The Stonhouse | Clapham | fail | 0.90 | This bright and airy Clapham pub doesn't feature the low, warm lighting required for the guide. |
| The Three Kings | Clerkenwell | fail | 0.90 | A classic Clerkenwell local that lacks the low, warm lighting and intimate mood needed for the guide. |
| The White Horse | Shepherd's Bush | fail | 1.00 | A lively sports pub focused on live matches and drinks deals rather than intimate romance. |
| Three Sheets | Dalston | unsure | 0.50 | Not enough evidence either way. |
| Tootoomoo | Highbury | fail | 0.90 | A casual pan-Asian neighbourhood spot focused on delivery and vibrant street food, lacking the low, warm lighting and intimate mood required for the guide. |
| Trap Taproom | Walthamstow Village | fail | 1.00 | This industrial estate events space and brewery supplier venue does not feature a candlelit or intimate bar setting. |
| Two Brewers | Clapham | fail | 1.00 | This lively cabaret bar and club focuses on high-energy live entertainment and late-night parties rather than low-lit intimacy. |
| Two More Years | Fish Island | fail | 0.90 | A large, vibrant waterfront spot geared towards group fun, DJs and burgers rather than an intimate or candlelit atmosphere. |
| Upstairs | Clapham | fail | 0.90 | A bright, modern urban dining room that lacks the low, warm lighting required for the guide. |
| VennStreet Records | Clapham | fail | 0.90 | A high-energy, rowdy cocktail and live music bar geared towards late-night parties rather than intimate dining. |
| Veraison Wines | Camberwell | unsure | 0.50 | Not enough evidence either way. |
| Waterfront.London | Vauxhall | fail | 0.90 | A bright riverside Indian restaurant in Wandsworth with large windows and daylight views of the Thames, lacking low or moody lighting. |
| Yida Sushi | Highbury | fail | 0.90 | A straightforward neighbourhood sushi spot focused primarily on takeaway and delivery rather than an intimate candlelit dining atmosphere. |
| Yield N1 | Highbury | fail | 1.00 | This venue has no information or descriptive text available to determine its lighting or atmosphere. |
