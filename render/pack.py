# Convierte los PNG del render en WebP para la web y mete los metadatos de cada fotograma en index.html.
# Uso: python render/pack.py --h carpeta_png_horizontal meta_h.json [--v carpeta_png_vertical meta_v.json] [--q 78]
import argparse, json, os, re
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--h', nargs=2, metavar=('PNG', 'META'))
ap.add_argument('--v', nargs=2, metavar=('PNG', 'META'))
ap.add_argument('--q', type=int, default=78)
ap.add_argument('--web', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web'))
A = ap.parse_args()

page = os.path.join(A.web, 'index.html')
html = open(page, encoding='utf-8').read()
m = re.search(r'/\*META\*/(.*?)/\*FIN\*/', html, re.S)
meta = json.loads(m.group(1))
for key, arg in (('h', A.h), ('v', A.v)):
    if not arg:
        continue
    src, mpath = arg
    out = os.path.join(A.web, 'frames', key); os.makedirs(out, exist_ok=True)
    total = 0
    for name in sorted(os.listdir(src)):
        if not re.fullmatch(r'f\d{3}\.png', name):
            continue
        dst = os.path.join(out, name[:-4] + '.webp')
        Image.open(os.path.join(src, name)).convert('RGB').save(dst, 'WEBP', quality=A.q, method=6)
        total += os.path.getsize(dst)
    rows = sorted(json.load(open(mpath)), key=lambda r: r['f'])
    meta[key] = [[r['fx'], r['fy'], r['alt'], r['hr']] for r in rows]
    print(key, len(meta[key]), 'fotogramas,', round(total / 1e6, 1), 'MB')
html = html[:m.start(1)] + json.dumps(meta, separators=(',', ':')) + html[m.end(1):]
open(page, 'w', encoding='utf-8').write(html)
