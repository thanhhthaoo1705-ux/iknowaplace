# Special occasion recheck, 22 Dec 2026

Why: "special occasion" needs a place that takes bookings, and the booking-link sweeps of 20 Dec
found many booking pages the AI never saw (platform pages the venue's site doesn't mention).
So the AI (Gemini 3.5 Flash-Lite, same instructions, website text + photos) re-read every place on the
site, this time told each place's booking link (`npm run pipeline:qualify -- --site --run site-2026-12-22`).
Nothing on the site was changed: the owner decides each suggestion.

- Places checked: **222** of 254 (32 have no readable website, or the AI gave no occasions).
- Agree, special occasion: **32**. Agree, not special occasion: **148**.
- **AI suggests adding special occasion: 4.**
- AI would not tag special occasion, but the place has it: 38 (kept; for information).

## AI suggests adding "special occasion" (4)

| Place | Area | Price | Kind | Booking | AI's reason |
|---|---|---|---|---|---|
| MOI | Soho | £££ | human pick, Insider's pick tag | yes | Suits dates and gatherings, though interior lighting and room character remain unverified. |
| The Hero | Maida Vale | ££ | human pick, Insider's pick tag | yes | The intimate multi-floor layout suits romantic dates as well as group dining and family meals. |
| Bantof | Soho | ££ | human pick | yes | Good for dates or special dinners in Soho, and takes bookings. |
| The Black Lamb | Wimbledon Village | £££ | AI-found | yes | Intimate atmosphere and private dining options suit dates, celebrations and group dinners. |

## Has "special occasion", AI would not tag it (38)

| Place | Area | Price | Kind | Booking | AI's reason |
|---|---|---|---|---|---|
| 74 Duke | Mayfair | ££££ | human pick, Insider's pick tag | yes | Intimate lighting and seating make it well-suited for dates or drinks with a friend. |
| Angelina | Dalston | ££££ | human pick, Insider's pick tag | yes | Good for dates or a relaxed dinner with friends. |
| Blanchette | Soho | £££ | human pick, Insider's pick tag | yes | Intimate atmosphere and sharing plates make it well-suited for dates, catch-ups with friends, and small family dinners. |
| Bottarga | Chelsea | £££ | human pick, Insider's pick tag | yes | Standard evening dining occasions for a Chelsea neighbourhood restaurant. |
| Cloth | Smithfield | £££ | human pick, Insider's pick tag | yes | Intimate atmosphere well-suited for dates and relaxed catch-ups over wine. |
| Cloth Cornhill | The City | £££ | human pick, Insider's pick tag | yes | Cosy candlelit atmosphere makes it ideal for dates and relaxed catch-ups. |
| Dorian | Notting Hill | ££££ | human pick, Insider's pick tag | yes | A local bistro suitable for relaxed dinners and catch-ups. |
| French Society | Hampstead | £££ | human pick, Insider's pick tag | yes | Intimate booths and warm lighting make it ideal for dates and relaxed dinners. |
| Jiaonest | Haggerston | ££ | human pick, Insider's pick tag | yes | A small independent restaurant suitable for casual dining or a relaxed date. |
| La Palombe | Kensington | ££ | human pick, Insider's pick tag | yes | An intimate and welcoming neighbourhood spot well-suited for dates and dinners. |
| Leo's Restaurant & Bar | Lower Clapton | ££ | human pick, Insider's pick tag | yes | Good for dates, casual dinner with friends, or eating alone. |
| Nina | Marylebone | £££ | human pick, Insider's pick tag | yes | Suitable for a modern dinner out or a catch-up over sharing plates. |
| Rowley's | St James's | £££ | human pick, Insider's pick tag | yes | Suitable for casual dining, dates, and classic celebratory meals in a historic setting. |
| The Devonshire | Soho | £££ | human pick, Insider's pick tag | yes | Atmospheric upstairs dining and bustling pub downstairs suitable for dates and drinks with friends. |
| The Horses | Clerkenwell | £££ | human pick, Insider's pick tag | yes | Cosy and historic setting suits relaxed dates and friendly gatherings. |
| Vesper | Clerkenwell | £££ | human pick, Insider's pick tag | yes | Standard restaurant occasions when interior details are unknown. |
| Belly | Kentish Town | £££ | AI-found, Insider's pick tag | yes | The warm, intimate atmosphere makes it well-suited for a relaxed date or casual dinner with friends. |
| Les 2 Garçons | Crouch End | £££ | AI-found, Insider's pick tag | yes | The intimate, warm room and classic menu make it well-suited for dates, catch-ups, and family dinners. |
| Chez Lui | Notting Hill | £££ | human pick | yes | A classic neighbourhood French bistro and intimate downstairs bar well-suited for dates and dinners out. |
| Josephine Bouchon | Chelsea | £££ | human pick | yes | Classic intimate neighbourhood bistro setup suitable for dates and relaxed dining. |
| Lush & Hush | Notting Hill | £££ | human pick | yes | The intimate townhouse setting and seafood sharing plates suit dates and relaxed dinners with friends. |
| Margaux | South Kensington | ££ | human pick | yes | Suitable for a smart dinner date or a relaxed catch-up over wine. |
| Nightjar | Shoreditch | ££ | human pick | yes | Atmospheric basement setting suited for dates and drinks with friends. |
| Rogues | Hackney | £££ | human pick | yes | Intimate booths and bar counter seating make it well-suited for dates and social catch-ups. |
| Stem & Stem | The City | £££ | human pick | yes | Promoted as suitable for date nights and evening meals. |
| Sune | Hackney | £££ | human pick | yes | Suitable for casual dining and date nights. |
| The Dover | Mayfair | £££ | human pick | yes | Suitable for a date night or evening drinks in Mayfair |
| Tower House | Richmond | £££ | human pick | yes | The romantic candlelit setting and sharing plates make it well-suited for dates, small group catch-ups, and casual meals. |
| Trullo | Highbury | £££ | human pick | yes | A popular neighbourhood spot suited for casual dates, dinners with friends or family. |
| 3 Gorges | East Marylebone | £££ | AI-found | yes | Suitable for a smart dinner, romantic meal, or group gathering. |
| Albina | Canning Town | ££ | AI-found | yes | The intimate, candlelit atmosphere and homestyle sharing dishes suit dates, casual dinners with friends, family gatherings, and solo visits alike. |
| Basement Sate | Soho | £££ | AI-found | yes | The intimate lighting and seating make it ideal for dates and catch-ups with friends. |
| Deraliye | Cockfosters | ££ | AI-found | yes | Suitable for casual meals with friends, family gatherings or relaxed dates. |
| Disrepute | Soho | £££ | AI-found | yes | An intimate basement bar well suited for dates and late-night drinks with friends. |
| Kolamba East | Spitalfields | £££ | AI-found | yes | Suitable for various gatherings ranging from individual diners to small groups and intimate dinners. |
| Lusitania | Nine Elms | ££ | AI-found | yes | Mentioned as suitable for intimate dinners, families, and friends. |
| The Albion | Barnsbury | £££ | AI-found | yes | Well-suited for a cosy date night, a relaxed weekend lunch with family, or drinks with friends. |
| The Bloomsbury Club | Bloomsbury | £££ | AI-found | yes | Intimate booth seating and live jazz make it well-suited for dates and drinks with friends. |

## Not checked: no readable website, or the AI gave no occasions (32)

51 Cave à Manger, Paulette (has it), Hanar, Jazu, Shankeys, Bambi, The Crown Tavern, MUSE at RSA House, Carlotta (has it), Cycene (has it), Doppo (has it), L'Oscar (has it), Jolene Newington Green, Tavern, Albers, Cheneston's (has it), Tilly's, Chet's, Evans & Peel Detective Agency, Ruth's, Vivat Bacchus London Bridge, Crudough Angel, Amrutha Earlsfield, Tom's Pasta, Padella Borough Market, Newcomer Wines Dalston, The Parakeet, Tamila King's Cross, Canada Water Cafe, OKKO, Roxie, Everest Inn
