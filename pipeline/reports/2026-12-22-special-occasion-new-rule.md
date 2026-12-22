# Special occasion, new rule (22 Dec 2026)

Why: "special occasion" needs a place that takes bookings, and the booking-link sweeps of 20 Dec
found many booking pages the AI never saw (platform pages the venue's site doesn't mention).
So the AI (Gemini 3.5 Flash-Lite, same instructions, website text + photos) re-read every place on the
site, this time told each place's booking link (`npm run pipeline:qualify -- --site --run site-so-v2`).
Nothing on the site was changed: the owner decides each suggestion.

- Places checked: **170** of 254 (84 have no readable website, or the AI gave no occasions).
- Agree, special occasion: **49**. Agree, not special occasion: **99**.
- **AI suggests adding special occasion: 5.**
- AI would not tag special occasion, but the place has it: 17 (kept; for information).

## AI suggests adding "special occasion" (5)

| Place | Area | Price | Kind | Booking | AI's reason |
|---|---|---|---|---|---|
| Osteria Angelina | Spitalfields | £££ | human pick, Insider's pick tag | yes | Suitable for dates, small group gatherings, and private dining celebrations. |
| Humble Grape Fleet Street | The City | ££ | human pick | yes | Ideal for a date night, intimate catch-ups with friends, or private events in the historic crypt setting. |
| Passione Vino Shoreditch | Shoreditch | ££ | human pick | yes | The candlelit wine racks and intimate seating make it well-suited for a date or special wine-focused evening with friends. |
| Peckham Bazaar | Peckham | £££ | human pick | yes | The intimate candlelit atmosphere and sharing plates make it ideal for dates and groups, and the celebrated cooking makes it a special occasion spot. |
| The Port House | Covent Garden | ££ | human pick | yes | Explicitly marketed for romantic nights out, group gatherings, and private dining events. |

## Has "special occasion", AI would not tag it (17)

| Place | Area | Price | Kind | Booking | AI's reason |
|---|---|---|---|---|---|
| Bottarga | Chelsea | £££ | human pick, Insider's pick tag | yes | Shared plates and a stylish neighbourhood setting suit casual dates and get-togethers. |
| Cloth Cornhill | The City | £££ | human pick, Insider's pick tag | yes | The intimate lighting and small, cosy room make it ideal for dates and relaxed catch-ups. |
| Dorian | Notting Hill | ££££ | human pick, Insider's pick tag | yes | A neighbourhood bistro suits local dining and casual dates. |
| Jiaonest | Haggerston | ££ | human pick, Insider's pick tag | yes | Intimate neighbourhood restaurant suitable for casual dining and dates. |
| Maggie Jones's | Kensington | £££ | human pick, Insider's pick tag | yes | Intimate and romantic atmosphere suited for dates, catch-ups, and family dinners. |
| Nina | Marylebone | £££ | human pick, Insider's pick tag | yes | Standard Marylebone dining spot suited for casual catchups or dates. |
| The Horses | Clerkenwell | £££ | human pick, Insider's pick tag | yes | Cosy historic pub setting makes it well-suited for relaxed dates, catch-ups with friends, and casual dining. |
| Vesper | Clerkenwell | £££ | human pick, Insider's pick tag | yes | Standard restaurant setting suitable for general dining and social gatherings. |
| Belly | Kentish Town | £££ | AI-found, Insider's pick tag | yes | An intimate neighbourhood bistro well suited for casual dates and dinners with friends. |
| Carlotta | Marylebone | ££ | human pick | yes | The glamorous, dimly lit interior and cocktail bar setup suit dates and evening catch-ups with friends. |
| Chez Lui | Notting Hill | £££ | human pick | yes | A neighbourhood French bistro with an intimate downstairs bar is well suited for dates, dinners with friends, or small family gatherings. |
| Ffiona's | Kensington | ££ | human pick | yes | The intimate candlelight and personal service make it well suited for dates and small gatherings. |
| Stem & Stem | The City | £££ | human pick | yes | Explicitly mentioned as a setting for date nights and evening meals. |
| Sune | Hackney | £££ | human pick | yes | Suitable for a casual dinner date or catch up with friends. |
| The Dover | Mayfair | £££ | human pick | yes | Mayfair Italian restaurant suitable for a date or dinner out. |
| Trullo | Highbury | £££ | human pick | yes | Intimate neighbourhood setting makes it ideal for dates, catch-ups with friends, and relaxed family dinners. |
| Deraliye | Cockfosters | ££ | AI-found | yes | The softly lit room and comfortable booths suit a relaxed date, family dinner, or evening out with friends. |

## Not checked: no readable website, or the AI gave no occasions (84)

51 Cave à Manger, Paulette (has it), Hanar, Jazu, Shankeys, Bambi, The Crown Tavern, MUSE at RSA House, Cycene (has it), Doppo (has it), L'Oscar (has it), Jolene Newington Green, Tavern, Albers, Tilly's, Evans & Peel Detective Agency, Ruth's, Vivat Bacchus London Bridge, Crudough Angel, Tom's Pasta, Padella Shoreditch, The Parakeet, Tamila King's Cross, Bourne & Hollingsworth Buildings (has it), Duke of Wellington, Vortex Jazz Club, Augustine Kitchen, Susana's by AppleYard, Bala Baya, The Brook & Badger, Bubala King's Cross, Canada Water Cafe, Carmel, Carousel, Casa Felicia, Satan's Whiskers, Amrutha Honor Oak, People's Wine Dalston, The Albion (has it), The Last Tuesday Society, Basement Sate (has it), Chez Rapha, Disrepute (has it), Seed Library, The Bloomsbury Club (has it), Colbert, Re:1996, St John's Tavern, The Bar With No Name, The Pineapple, The Umbrella Workshop, Elsa Bistro and Wine House, Love Shack, cépage[s], OKKO, Goodbye Horses, Holy Carrot Notting Hill, Jolene Hornsey Road, Lucky & Joy, Patron Cave à Manger, Roxie, Siorai Bar, The Sea, The Sea, The Tamil Prince, Baaria, Everest Inn, Fleurie, Il Porcino, Sushi Murasaki, Albina (has it), E3 Vegan, Mauby, Kolamba East (has it), Lusitania (has it), Calong, Escocesa, Kartuli, The Black Lamb (has it), Lume London, Sale E Pepe (has it), Mangal II, Naïfs, Maremma, il trillo
