"""Turn the Natural Earth shapefiles into src/js/mapdata.js for the app.

Reads .shp/.dbf directly (no extra packages), keeps only what K-8 maps need, simplifies shared borders the same way on
both sides (so neighbours still meet), quantizes and delta-encodes the coordinates.
Usage: python -I make_mapdata.py <folder with unpacked files> <output .js>
"""
import sys, os, struct, json, math

SRC, OUT = sys.argv[1], sys.argv[2]

def read_dbf(path):
    b = open(path, 'rb').read()
    n, hlen, rlen = struct.unpack('<IHH', b[4:12])
    fields, off = [], 32
    while b[off] != 0x0D:
        name = b[off:off + 11].split(b'\0')[0].decode('ascii')
        fields.append((name, chr(b[off + 11]), b[off + 16]))
        off += 32
    rows = []
    for i in range(n):
        r = b[hlen + i * rlen: hlen + (i + 1) * rlen]
        p, row = 1, {}
        for name, typ, ln in fields:
            v = r[p:p + ln].decode('utf-8', 'replace').strip('\x00 '); p += ln
            if typ in 'NF':
                try: v = float(v) if v else None
                except ValueError: v = None
            row[name.lower()] = v
        rows.append(row)
    return rows

def read_shp(path):
    b = open(path, 'rb').read()
    off, out = 100, []
    while off < len(b):
        _, clen = struct.unpack('>ii', b[off:off + 8]); off += 8
        rec = b[off:off + clen * 2]; off += clen * 2
        st = struct.unpack('<i', rec[:4])[0]
        if st == 0: out.append(None); continue
        if st == 1: out.append(struct.unpack('<dd', rec[4:20])); continue
        npart, npt = struct.unpack('<ii', rec[36:44])
        parts = list(struct.unpack('<%di' % npart, rec[44:44 + 4 * npart])) + [npt]
        pts = struct.unpack('<%dd' % (2 * npt), rec[44 + 4 * npart: 44 + 4 * npart + 16 * npt])
        xy = [(pts[2 * i], pts[2 * i + 1]) for i in range(npt)]
        out.append([xy[parts[k]:parts[k + 1]] for k in range(npart)])
    return out

def layer(name):
    return read_shp(os.path.join(SRC, name + '.shp')), read_dbf(os.path.join(SRC, name + '.dbf'))

def dp(pts, tol):
    if len(pts) < 3: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy)
        best, bi = -1, -1
        for i in range(a + 1, b):
            x, y = pts[i]
            d = abs(dy * (x - x1) - dx * (y - y1)) / L if L else math.hypot(x - x1, y - y1)
            if d > best: best, bi = d, i
        if best > tol:
            keep[bi] = True; stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]

def simplify_shared(feats, tol):
    """feats: list of list-of-rings. Fix junction points, DP each run between them, so shared borders stay identical."""
    key = lambda p: (round(p[0], 6), round(p[1], 6))
    owners = {}
    for fi, rings in enumerate(feats):
        for ri, ring in enumerate(rings):
            for p in ring: owners.setdefault(key(p), set()).add((fi, ri))
    out = []
    for fi, rings in enumerate(feats):
        nr = []
        for ri, ring in enumerate(rings):
            n = len(ring)
            if n < 4: continue
            sets = [frozenset(owners[key(p)]) for p in ring]
            fixed = [i for i in range(n - 1) if i == 0 or len(sets[i]) > 2 or sets[i] != sets[i - 1] or sets[i] != sets[(i + 1) % (n - 1)]]
            fixed.append(n - 1)
            res = []
            for a, b in zip(fixed, fixed[1:]):
                seg = dp(ring[a:b + 1], tol)
                res += seg[:-1]
            res.append(ring[-1])
            a0, a1 = area(ring), area(res)
            if len(res) < 4 or (a0 < 0) != (a1 < 0) or abs(a1) < 0.5 * abs(a0):
                if abs(a0) < 1e-4: continue
                res = ring if len(ring) < 40 else dp(ring, tol / 4)
                if len(res) < 4 or (area(res) < 0) != (a0 < 0): res = ring
            nr.append(res)
        out.append(nr)
    return out

def area(r):
    return sum(r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1] for i in range(len(r) - 1)) / 2

def enc(ring, s):
    o, px, py = [], 0, 0
    for x, y in ring:
        qx, qy = round(x * s), round(y * s)
        if o and qx == px and qy == py: continue
        o += [qx - px, qy - py]; px, py = qx, qy
    return o

def poly_layer(shp, rows, tol, s, props, keep=lambda r: True, min_area=0):
    idx = [i for i, r in enumerate(rows) if shp[i] and keep(r)]
    simp = simplify_shared([shp[i] for i in idx], tol)
    feats = []
    for i, rings in zip(idx, simp):
        rings = [r for r in rings if abs(area(r)) >= min_area or area(r) < 0]
        if not rings: continue
        feats.append({'p': props(rows[i]), 'g': [enc(r, s) for r in rings]})
    return {'s': s, 'f': feats}

r = lambda v, n=2: None if v is None else round(v, n)
data = {}

shp, rows = layer('ne_110m_admin_0_countries')
cprops = lambda d: {'n': d['name'], 'nl': d['name_long'], 'a3': d['adm0_a3'], 'c': d['continent'], 'sr': d['subregion'], 'm': int(d['mapcolor7'] or 0), 'lx': r(d.get('label_x')), 'ly': r(d.get('label_y')), 'lr': int(d.get('labelrank') or 9)}
data['w110'] = poly_layer(shp, rows, 0.05, 50, cprops)

shp, rows = layer('ne_50m_admin_0_countries')
data['w50'] = poly_layer(shp, rows, 0.012, 100, cprops, min_area=0.02)

shp, rows = layer('ne_10m_admin_1_states_provinces')
aprops = lambda d: {'n': d['name'], 'pc': (d['postal'] or '')[:2], 'a3': d['adm0_a3'], 't': d['type_en'], 'lx': r(d.get('longitude')), 'ly': r(d.get('latitude'))}
data['a1'] = poly_layer(shp, rows, 0.005, 400, aprops, keep=lambda d: d['adm0_a3'] in ('CAN', 'USA'), min_area=0.002)

shp, rows = layer('ne_10m_populated_places_simple')
caps = []
for p, d in zip(shp, rows):
    fc = d['featurecla']
    if fc == 'Admin-0 capital' or (fc == 'Admin-1 capital' and d['adm0_a3'] in ('CAN', 'USA')):
        caps.append({'n': d['name'], 'k': 0 if fc == 'Admin-0 capital' else 1, 'a3': d['adm0_a3'], 'a1': d['adm1name'], 'x': r(d['longitude'], 3), 'y': r(d['latitude'], 3)})
data['caps'] = caps
cities = []
for p, d in zip(shp, rows):
    if d['adm0_a3'] in ('CAN', 'USA') and (d['pop_max'] or 0) >= 20000:
        cities.append({'n': d['name'], 'a3': d['adm0_a3'], 'a1': d['adm1name'], 'p': int(d['pop_max']), 'x': r(d['longitude'], 3), 'y': r(d['latitude'], 3)})
cities.sort(key=lambda c: -c['p'])
data['cities'] = cities

shp, rows = layer('ne_50m_lakes')
data['lakes'] = poly_layer(shp, rows, 0.01, 100, lambda d: {'n': d['name'], 'r': int(d['scalerank'] or 0)}, keep=lambda d: (9 if d['scalerank'] is None else d['scalerank']) <= 1, min_area=0.05)

shp, rows = layer('ne_50m_rivers_lake_centerlines')
riv = []
for p, d in zip(shp, rows):
    if p and (9 if d['scalerank'] is None else d['scalerank']) <= 6 and d['featurecla'] != 'Lake Centerline':
        riv.append({'p': {'n': d['name'], 'r': int(d['scalerank'])}, 'g': [enc(dp(part, 0.015), 100) for part in p]})
data['rivers'] = {'s': 100, 'f': riv}

js = ('    /* Map data for the map templates. Made with Natural Earth (public domain, naturalearthdata.com),\n'
      '       trimmed and simplified for printable K-8 maps. Coordinates: delta-encoded integers, degrees x layer scale s. */\n'
      '    const MAPDATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(OUT, 'w', encoding='utf-8').write(js)
for k, v in data.items():
    print(k, len(v['f']) if isinstance(v, dict) else len(v), len(json.dumps(v, separators=(',', ':'))) // 1024, 'KB')
print('total', os.path.getsize(OUT) // 1024, 'KB')
