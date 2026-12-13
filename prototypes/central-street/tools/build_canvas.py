"""Build the design canvas's Journey artboard (Journey.dc.html) from the repo street source.
Bakes in the new painted fronts and the 76 recessed windows that the test page only adds with ?f2=1,
and points every picture at its uploaded canvas asset (the /_blob/ ids below were uploaded to the canvas on 12 Dec 2026;
a new or changed picture must be uploaded to the canvas first and its id added here).
Run:  python3 tools/build_canvas.py /path/to/Journey.dc.html"""
from pathlib import Path

src = Path(__file__).resolve().parent.parent
import sys
out = Path(sys.argv[1] if len(sys.argv) > 1 else 'Journey.dc.html')  # where to write the artboard; publish it as project/Journey.dc.html

t = (src / 'journey-template.html').read_text().split('\n')
line = next(l for l in (src / 'index.html').read_text().split('\n') if l.startswith("if(q.get('street'))"))

f2 = "if(q.get('f2')) "
a = line.index(f2) + len(f2)
strips = line[a:line.index("; if(q.get('sign'))", a)]
w = "if(q.get('f2') && !q.get('nowin')) "
wins = line[line.index(w) + len(w):]
assert strips.startswith('FRONTS.Central.strips=[') and wins.startswith('{ const WINS=')

fi = next(i for i, l in enumerate(t) if l.startswith('const FRONTS = '))
fi = next(i for i in range(fi, len(t)) if t[i].rstrip().endswith('};'))  # FRONTS may span several lines: insert after its end
t.insert(fi + 1, '// The repaired painted fronts and their recessed windows (positions from tools/wins.json).')
t.insert(fi + 2, strips + ';')
t.insert(fi + 3, wins)
places = next(l for l in (src / 'index.html').read_text().split('\n') if l.startswith('const PLACES='))
di = next(i for i, l in enumerate(t) if 'data-dc-script' in l)
if not any(l.startswith('const PLACES=') for l in t):
    t.insert(di + 1, places)
s = '\n'.join(t)

BLOBS = {
    'assets/fronts/central-a6.png': '/_blob/e60f54fe2705ad170d8afeb37c2c2397',
    'assets/fronts/central-b6.png': '/_blob/da84774a67a2855e88d2184f409ef2de',
    'assets/fronts/central-c6.png': '/_blob/7f083b2450a3f5609c71325697922569',
    'assets/fronts/central-d5.png': '/_blob/a9c67ed14e7d7d700fef4269662d8721',
    'assets/paintings/central-end.webp': '/_blob/d9dabe138a9ffc9fb037fa87986b9e1c',
    'assets/paintings/central-start.jpg': '/_blob/a9e7850aef60cf980a9f3135bb41498f',
    # East (uploaded 12 Dec 2026 as WebP copies of assets/fronts/east-*.png, quality 92)
    'assets/fronts/east-a.png': '/_blob/b36768b213ec398839ad09a6de6ace18',
    'assets/fronts/east-b.png': '/_blob/36a626d38c1be78d80d1d0ed2bf4af25',
    'assets/fronts/east-c.png': '/_blob/80b05a3e47a119daf3730c31dec3ac6f',
    'assets/fronts/east-d.png': '/_blob/9dbce38b48b559fa14d27487af73c439',
    'assets/paintings/east-end.webp': '/_blob/1fa16bc989a573d65c064133d169fd5a',
    'assets/paintings/east-start.jpg': '/_blob/1190e58a93e60369b1ce2f40d6503761',
    # North (uploaded 13 Dec 2026 as WebP copies of assets/fronts/north-*.png, quality 92)
    'assets/fronts/north-a.png': '/_blob/29a9540434891648daf9c24610a31a52',
    'assets/fronts/north-b.png': '/_blob/ad8c0ecc05def44b1fd11714fa7dc1e2',
    'assets/fronts/north-b2.png': '/_blob/eb89bf917bf8b2d561fa46855a8ef1c4',
    'assets/fronts/north-c.png': '/_blob/3abae22dd6a48bfc2e49b5ed350147ec',
    'assets/fronts/north-d.png': '/_blob/7b766b3e20cd4ba817318558d07a566e',
    'assets/paintings/north-end.webp': '/_blob/98f6b511f99115baf1f830618277e383',
    'assets/paintings/north-start.jpg': '/_blob/2d09c7f6e25c0887736c4146a066e4f9',
    # South (uploaded 13 Dec 2026 as WebP copies of assets/fronts/south-*.png, quality 92)
    'assets/fronts/south-a.png': '/_blob/8063020a6b69ca9bee1ec4f611ad9796',
    'assets/fronts/south-b.png': '/_blob/14955ff8d80c9b96c5338ef918209db8',
    'assets/fronts/south-c.png': '/_blob/71dcd161b935ea2d7c3f3713e36acfff',
    'assets/fronts/south-d.png': '/_blob/1c0a436565817653101984fc62e790e2',
    'assets/paintings/south-end.webp': '/_blob/977845dc2718859a2ca18b98d2355b9b',
    'assets/paintings/south-start.jpg': '/_blob/c2c3c45041cd23a79c798995687cbaf0',
}
s = s.replace('/_blob/3dcf3ea44aabd940e07dcdca73967228', '/_blob/9a98337b98940c1a2011411fc118e109')
for k, v in BLOBS.items():
    s = s.replace("'" + k + "'", "'" + v + "'")
left = sorted(set(p for p in s.split("'") if p.startswith('assets/')))
print('paths left unconverted (unused by the current street):', left)
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(s)
print('wrote', out, len(s))
