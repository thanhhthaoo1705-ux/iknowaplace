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
ix = (src / 'index.html').read_text()
a0 = ix.index("\nif(q.get('street'))") + 1
line = ix[a0:ix.index('\n', ix.index("if(q.get('f2') && !q.get('nowin'))", a0))].replace('\n', '')  # the strip list may wrap onto a second line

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
    'assets/fronts/south-b.png': '/_blob/17503962bc29a5f28df9ebe634b2e8b4',
    'assets/fronts/south-c.png': '/_blob/808c7bc0bcfbe4ce50e95bf63296f7dc',
    'assets/fronts/south-d.png': '/_blob/c8a2811f797951b56ef1f61cc58920a1',
    'assets/paintings/south-end.webp': '/_blob/977845dc2718859a2ca18b98d2355b9b',
    # the twelve extra strips (Runs 35-36)
    'assets/fronts/central-e.png': '/_blob/88c9cb0fce012932ebc552cee150e7ae',
    'assets/fronts/central-f.png': '/_blob/47e528334d4745bdbfb9fc059be270a4',
    'assets/fronts/central-g.png': '/_blob/9d5bf96bd1d37ac81a88ad3f2e11dc87',
    'assets/fronts/east-e.png': '/_blob/b52b99cfc57f9fcd89227239e175d7aa',
    'assets/fronts/east-f.png': '/_blob/2c04bc986ad1a1ebc547db607d7722bc',
    'assets/fronts/east-g.png': '/_blob/72da28ed04683f4942750881f676ea08',
    'assets/fronts/north-e.png': '/_blob/2f94c6f3a83e33c3338c9aad957fe5de',
    'assets/fronts/north-f.png': '/_blob/9fd3cf3ba6696e90ecdcd805366bd786',
    'assets/fronts/north-g.png': '/_blob/297350f3baf84efcc8f77e5caada91e1',
    'assets/fronts/south-e.png': '/_blob/462a8bc62fa51bce7a552c182b8b6db3',
    'assets/fronts/south-f.png': '/_blob/7d0117f53b5d19565566a4a7cf032e2e',
    'assets/fronts/south-g.png': '/_blob/1355b6d17455abd9bf52378e55881704',
    'assets/paintings/south-start.jpg': '/_blob/c2c3c45041cd23a79c798995687cbaf0',
    # West (uploaded 13 Dec 2026 as WebP copies of assets/fronts/west-*.png, quality 92)
    'assets/fronts/west-a.png': '/_blob/c73c34da9ec0f9b35f8705a9afa46dba',
    'assets/fronts/west-b.png': '/_blob/967879e6d22e1d097cd7f3454d51b2c3',
    'assets/fronts/west-c.png': '/_blob/b241a69f8b4a69dcaf64d7a594537c77',
    'assets/fronts/west-d.png': '/_blob/daa6931c91a859c65eb6409c47c1d119',
    'assets/fronts/west-e.png': '/_blob/7d5a72a437ba4318c3496c537d8c2811',
    'assets/fronts/west-f.png': '/_blob/328c2b1edd25843e0c7a6fa13be3fbc0',
    'assets/fronts/west-g.png': '/_blob/70b74a669d8dc3e6a351bf6d07470237',  # G3: the hotel ground floor redone (15 Dec 2026)
    'assets/fronts/west-h.png': '/_blob/b5db335e5988fd20ea1b0d827302a329',
    'assets/fronts/west-i.png': '/_blob/a7cd0077bd2a7aa49d48bcfb5dcda85a',
    'assets/fronts/west-j.png': '/_blob/c3cca22a09a34bd06f2b7330508ee8d3',
    'assets/fronts/west-k.png': '/_blob/e99cb1b02969f1a811c707120fcab74e',
    'assets/paintings/west-end.webp': '/_blob/1b231ac6f7444c6eb85d1e1556d277a1',
    'assets/paintings/west-start.jpg': '/_blob/a6ebca8d65589dd029be7b81069d532e',
    # Anywhere in London (Runs 38-39, uploaded 13 Dec 2026): Big Ben end, Royal Albert Hall start
    'assets/paintings/anywhere-end.jpg': '/_blob/4fe7f9148f0f1a35a4954e75d0e2c2e7',
    'assets/paintings/anywhere-start.jpg': '/_blob/e1784c7ee9fa1afcf480538baa432397',
    'assets/paintings/anywhere-end-key.webp': '/_blob/f9233c3ba7db1fc4c1ebf7dc991dc60a',  # Run 48: key-colour sky
    'assets/paintings/anywhere-start-key.webp': '/_blob/a5ba01e68e14862660ff35164b2d2ed8',
    # Close-up start and end paintings (Run 40, uploaded 13 Dec 2026)
    'assets/paintings/north-end-close.jpg': '/_blob/a3739f982035c23a83bb2a8bc8f02cf0',
    'assets/paintings/central-end-close.jpg': '/_blob/5174652e0a5b504b368f5574185112aa',  # Run 43: low building in front
    'assets/paintings/central-start-close.jpg': '/_blob/3cdde52a96d5d1541e69883a9c99d0ca',
    # key-colour skies (Run 45): transparent sky, the street's 3D sky shows through
    'assets/paintings/south-start-close-key.webp': '/_blob/68e2b9610be523c25656fc914b260fb1',
    'assets/paintings/south-end-close-key.webp': '/_blob/4558f6b2a097df305ca5b820961fd3c7',
    'assets/paintings/west-start-close-key.webp': '/_blob/5fd84081b4fdcfba07ddf082fb338409',
    'assets/paintings/west-end-hammersmith-key.webp': '/_blob/73dfc0adcbf0923370ef509fab7a3c9e',  # Run 50: Hammersmith Bridge
    'assets/paintings/west-end-hammersmith-2-key.webp': '/_blob/41f1b14e3f0bc34d7dfc9b8dd01e3bf6',  # Run 64: no side houses, bridge runs on to the left
    'assets/paintings/east-start-close-key.webp': '/_blob/3776fdf9188b9c9a6af41e3a8b4d257d',
    'assets/paintings/east-end-close-key.webp': '/_blob/054833451fcda62a4b8d86666eef6737',
    'assets/paintings/north-start-close-key.webp': '/_blob/ac48516fe5bc25efa16a3b4341518136',
    'assets/paintings/central-start-close-key.webp': '/_blob/41ffeb90703ec32ca6d4e74b563143dd',  # Run 49
    'assets/paintings/central-end-close-key.webp': '/_blob/59275e64854d1975c589f52e54874afd',
    'assets/paintings/north-end-close-key.webp': '/_blob/a9772b57f1c7c5118c8181eb98542a2c',
    # the zone map, London at night from above (Run 56, M8b; uploaded 14 Dec 2026 as a 2560 px WebP)
    'assets/map/london-night.webp': '/_blob/b5ac920ac5e148cd4a74acd2613d4f66',
    # Runs 57-63 (uploaded 15 Dec 2026 as WebP copies, quality 92): five or six more strips per zone
    'assets/fronts/central-h.png': '/_blob/04a775bafdcdb9dc82c8fcbc299145db',
    'assets/fronts/central-i.png': '/_blob/88dc3e5f290fd3b3caa9a85980e1729b',
    'assets/fronts/central-j.png': '/_blob/6dc6ced111ddc974acacb7146c44945e',
    'assets/fronts/central-k.png': '/_blob/3524dda7c182b385218b25be6f44cf30',
    'assets/fronts/central-l.png': '/_blob/8f5146ec8840321de2c3b905b56e1072',
    'assets/fronts/central-m2.png': '/_blob/4e38552a7cc06b52970e2d8dd32e57e4',
    'assets/fronts/central-n.png': '/_blob/bcd3604a265308ed4db61ffb509a6fe5',
    'assets/fronts/east-h.png': '/_blob/3c5f8c2e23a035e61618d1f6c75b8e8c',
    'assets/fronts/east-i.png': '/_blob/d3cd88355329be5439ea5f649155217b',
    'assets/fronts/east-j2.png': '/_blob/99deb37626627ce73dc15ee572e1c016',
    'assets/fronts/east-k.png': '/_blob/a18b9dc97f4f09512d708977ed942260',
    'assets/fronts/east-l.png': '/_blob/80a5768786f0f12d418dfb6c6e7d9b74',
    'assets/fronts/east-m.png': '/_blob/0ebc5e00d956e7b853fcbe3098546e1a',
    'assets/fronts/north-h.png': '/_blob/c7eb4bdacbb97cbe1bda0e30c1b6c2bf',
    'assets/fronts/north-i.png': '/_blob/3633e64b2b76a514f1704c83ae32a7fd',
    'assets/fronts/north-j.png': '/_blob/5d5a5e886a7b484ca6a1e4dd093da128',
    'assets/fronts/north-k.png': '/_blob/25be6cdb14cbe0304302e68b46726914',
    'assets/fronts/north-l.png': '/_blob/abea37647720d503e5b4c46751f41ab0',
    'assets/fronts/south-h.png': '/_blob/f7178b000ac2e785328fe1e1104efa1f',
    'assets/fronts/south-i.png': '/_blob/d883c8c638e739cf5102d663c439ebf7',
    'assets/fronts/south-j.png': '/_blob/5fd2d5ab1477f43ec374ace348dbf55e',
    'assets/fronts/south-k.png': '/_blob/ec702f06200331b23872654c2fa2f473',
    'assets/fronts/south-l2.png': '/_blob/199daf9d9e3dfa319d2dc7d623b59f7d',
    'assets/fronts/west-l.png': '/_blob/1a8f9316dea9fa20ed9cee71441abba8',
    'assets/fronts/west-m.png': '/_blob/7e1e4dc3c83efa44a96b29f63d317abe',
    'assets/fronts/west-n.png': '/_blob/73baa6bff1c1569fc10de576ae2214d1',
    'assets/fronts/west-o.png': '/_blob/995d52416a4c4c934d64d5b6bfe6dcee',
    'assets/fronts/west-p.png': '/_blob/22339ba3eb1bafa02e06504afc4269ec',
    'assets/fronts/west-q.png': '/_blob/3c46b432d93e7eb25117fa9f7e43de4d',
    # "The idea" (About) photos, uploaded 17 Dec 2026
    'assets/about/about-taper.jpg': '/_blob/03b891a2ba1758e433d0bedd33481ab1',
    'assets/about/about-table.jpg': '/_blob/ea13c9b39ff90887f714f909f41bad02',
}
s = s.replace('/_blob/3dcf3ea44aabd940e07dcdca73967228', '/_blob/9a98337b98940c1a2011411fc118e109')
for k, v in BLOBS.items():
    s = s.replace("'" + k + "'", "'" + v + "'").replace('"' + k + '"', '"' + v + '"')  # MORE_OPENINGS keys are JSON (double quotes)
left = sorted(set(p for p in s.split("'") if p.startswith('assets/')))
print('paths left unconverted (unused by the current street):', left)
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(s)
print('wrote', out, len(s))
