"""Refresh the street's place list (the `const PLACES=` line in index.html) from the site's data.

Reads src/data/places.json (the Insider list) and src/data/ai-places.json (AI-recommended places kept in review),
in that order, as src/data/places.ts does, and writes each place in the short form the prototype uses:
n name, nb neighbourhood, z zone, z2 second zone, t type, g cuisine group, c cuisine, p price band,
o occasions, d description, f Insider's pick, ai found by the AI pipeline,
b booking link (their own or a booking platform's; '' if none), gid Google Place ID (for the Google Maps fallback).
Run from prototypes/central-street:  python3 tools/sync_places.py   (then build_canvas.py picks the list up from index.html)
"""
from pathlib import Path
import json

HERE = Path(__file__).resolve().parent.parent
DATA = HERE.parent.parent / 'src/data'
TYPES = {'restaurant': 'Restaurant', 'wine-bar': 'Wine bar', 'cocktail-bar': 'Cocktail bar', 'pub': 'Pub'}

GIDS = json.loads((DATA / 'google-place-ids.json').read_text())
src = json.loads((DATA / 'places.json').read_text()) + json.loads((DATA / 'ai-places.json').read_text())
places = [{'n': p['name'], 'nb': p['neighbourhood'], 'z': p['zone'], 'z2': p.get('alsoInZone') or '', 't': TYPES[p['placeType']],
           'g': p['cuisineGroup'], 'c': p['cuisineLabel'], 'p': p['priceBand'], 'o': p['occasions'], 'd': p['shortDescription'],
           'f': bool(p.get('favourite')), 'ai': p['source'] == 'ai', 'b': p.get('bookingUrl') or '', 'gid': GIDS.get(p['id'], '')} for p in src]

page = HERE / 'index.html'
lines = page.read_text().split('\n')
i = next(k for k, l in enumerate(lines) if l.startswith('const PLACES='))
lines[i] = 'const PLACES=' + json.dumps(places, ensure_ascii=False, separators=(',', ':')) + ';'
page.write_text('\n'.join(lines))
print(len(places), 'places:', sum(p['f'] for p in places), "Insider's picks,", sum(p['ai'] for p in places), 'AI-recommended')
