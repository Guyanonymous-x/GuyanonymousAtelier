"""Canada's and the US's rivers and lakes from Natural Earth 10m (public domain) -> src/js/mapdata-water.js (adds MAPDATA.cwr, MAPDATA.cwl).

Usage: python -I make_canwater.py <ne10 unpacked folder> <ne 50m unpacked folder> <output .js>
Rivers: rank r = Natural Earth scalerank (1-9 major rivers, 10-12 the smaller North American rivers and streams).
"""
import sys, os, struct, math, json

src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'make_mapdata.py'), encoding='utf-8').read()
exec(src[src.index('def read_dbf'):src.index('def layer')])
exec(src[src.index('def dp'):src[src.index('def dp'):].index('\ndef ', 5) + src.index('def dp')])
D10, D50, OUT = sys.argv[1], sys.argv[2], sys.argv[3]

def load(d, n):
    return read_shp(os.path.join(d, n + '.shp')), read_dbf(os.path.join(d, n + '.dbf'))

# Canada and US mask: 0.1 degree cells filled by scanlines of the 50m outlines, then grown by one cell (coasts, border rivers)
shp, rows = load(D50, 'ne_50m_admin_0_countries')
can = [ring for i, r in enumerate(rows) if r['adm0_a3'] in ('CAN', 'USA') for ring in shp[i] if all(-180 <= x <= -50 for x, y in ring)]
X0, Y0, K = -180.0, 18.0, 10
W, H = int((-52 + 1 - X0) * K), int((84 - Y0) * K)
mask = [bytearray(W) for _ in range(H)]
edges = [(a, b) for ring in can for a, b in zip(ring, ring[1:])]
for j in range(H):
    y = Y0 + (j + 0.5) / K
    xs = sorted(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]) for a, b in edges if (a[1] > y) != (b[1] > y))
    for k in range(0, len(xs) - 1, 2):
        for i in range(max(0, int((xs[k] - X0) * K)), min(W, int((xs[k + 1] - X0) * K) + 1)):
            mask[j][i] = 1
grown = [bytearray(W) for _ in range(H)]
for j in range(H):
    for i in range(W):
        if mask[j][i]:
            for dj in (-1, 0, 1):
                for di in (-1, 0, 1):
                    if 0 <= j + dj < H and 0 <= i + di < W: grown[j + dj][i + di] = 1
def inside(x, y):
    i, j = int((x - X0) * K), int((y - Y0) * K)
    return 0 <= i < W and 0 <= j < H and grown[j][i] == 1
def in_canada(parts):
    return any(inside(x, y) for part in parts for (x, y) in part[:: max(1, len(part) // 12)] + [part[-1]])

S = 200
def enc(pts):
    out, px, py = [], 0, 0
    for x, y in pts:
        ix, iy = round(x * S), round(y * S); out += [ix - px, iy - py]; px, py = ix, iy
    return out

def area(r):
    return sum(r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1] for i in range(len(r) - 1)) / 2

rivers = []
for n, minor in (('ne_10m_rivers_lake_centerlines', False), ('ne_10m_rivers_north_america', True)):
    shp, rows = load(D10, n)
    for p, d in zip(shp, rows):
        if not p or d['featurecla'] == 'Lake Centerline' or not in_canada(p): continue
        rank = int(d['scalerank'] if d['scalerank'] is not None else 12)
        parts = [dp(part, 0.008) for part in p]
        parts = [q for q in parts if len(q) >= 2]
        if parts: rivers.append({'p': {'n': d.get('name') or '', 'r': rank}, 'g': [enc(q) for q in parts]})
lakes, seen = [], set()
for n in ('ne_10m_lakes', 'ne_10m_lakes_north_america'):
    shp, rows = load(D10, n)
    for p, d in zip(shp, rows):
        if not p or not in_canada(p): continue
        key = (round(p[0][0][0], 2), round(p[0][0][1], 2))
        if key in seen: continue
        seen.add(key)
        rings = [dp(r, 0.006) for r in p]
        rings = [r for r in rings if len(r) >= 4 and (area(r) < 0 or abs(area(r)) > 0.002)]
        if rings: lakes.append({'p': {'n': d.get('name') or '', 'r': int(d['scalerank'] if d['scalerank'] is not None else 12)}, 'g': [enc(r) for r in rings]})

js = ('    /* Canada\'s and the US\'s rivers and lakes for the detailed maps. Made with Natural Earth 10m (public domain, naturalearthdata.com),\n'
      '       trimmed to Canada, the US and their border waters, lightly simplified. Same encoding as mapdata.js. */\n'
      '    MAPDATA.cwr = ' + json.dumps({'s': S, 'f': rivers}, ensure_ascii=False, separators=(',', ':')) + ';\n'
      '    MAPDATA.cwl = ' + json.dumps({'s': S, 'f': lakes}, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(OUT, 'w', encoding='utf-8').write(js)
print('rivers', len(rivers), 'lakes', len(lakes), 'file', os.path.getsize(OUT) // 1024, 'KB')
