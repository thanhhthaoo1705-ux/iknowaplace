"""Rebuild index.html after editing journey-template.html.

index.html = the test page's own head (styles, controls) + the app code from journey-template.html
(from the line starting `const OCCS` to the class's closing `}`) + the test page's tail (URL options, data).
Run from this folder:  python3 tools/rebuild.py
"""
from pathlib import Path
here = Path(__file__).resolve().parent.parent
t = (here / 'journey-template.html').read_text().split('\n'); h = (here / 'index.html').read_text().split('\n')
a = next(i for i, l in enumerate(t) if l.startswith('const OCCS'))
e = next(i for i in range(a, len(t)) if t[i] == '}' and t[i + 1].startswith('</script>')) + 1
qi = next(i for i, l in enumerate(h) if l.startswith('const q=new URLSearchParams'))
ha = next(i for i, l in enumerate(h) if l.startswith('const OCCS'))
(here / 'index.html').write_text('\n'.join(h[:ha] + t[a:e] + h[qi:]))
print('index.html rebuilt')
