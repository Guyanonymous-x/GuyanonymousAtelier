"""Finer outlines, rivers and lakes for the map templates, from 1:1,000,000 national data.

Sources (download each into a folder of its own, unpack with unzip/tar, and give that folder as the first argument):
  Natural Resources Canada, Atlas of Canada National Scale Data 1:1,000,000 (Open Government Licence - Canada):
    boundary/AC_1M_BoundaryPolygons.shp.zip, hydrology/AC_1M_Rivers.shp.zip, hydrology/AC_1M_Waterbodies.shp.zip
    from https://ftp.maps.canada.ca/pub/nrcan_rncan/vector/framework_cadre/Atlas_of_Canada_1M/
  USGS small-scale data 1:1,000,000 (public domain), from https://prd-tnm.s3.amazonaws.com/StagedProducts/Small-scale/data/:
    Boundaries/statesp010g.shp, Hydrography/streaml010g.shp, Hydrography/wtrbdyp010g.shp
  Natural Earth 10m admin-0 countries (public domain).

Usage: python -I make_hires.py <unpacked folder> <src/js/mapdata.js> <src/js/mapdata-water.js> <Natural Earth water file>
The Natural Earth water file is the mapdata-water.js that make_canwater.py writes (write it to a scratch file first).
Rewrites the a1 (provinces and states) and w50 (countries) layers of mapdata.js, keeping its other layers and the a1
names, codes and label points, and writes cwr (rivers) and cwl (lakes) to mapdata-water.js.
Rivers: the main courses (rank r 1-7) are the Natural Earth 10m lines, which run unbroken through lakes and wide rivers
(the 1:1M data draws a wide river such as the Mackenzie as water, not as a line); the 1:1M lines add the smaller rivers:
r 8 for a named course of 300 km or more, 9 for 100 km or more, 10 for the rest and the main unnamed streams.
Lakes: r by area.
"""
import sys, os, struct, math, json, re, collections

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'make_mapdata.py'), encoding='utf-8').read()
exec(src[src.index('def read_dbf'):src.index('def layer')])
exec(src[src.index('def dp'):src.index('def poly_layer')])

def read_dbf(path, only=None):
    """As in make_mapdata.py, but text that is not UTF-8 is read as Windows-1252 (the Atlas of Canada and USGS tables)."""
    b = open(path, 'rb').read()
    n, hlen, rlen = struct.unpack('<IHH', b[4:12])
    fields, off = [], 32
    while b[off] != 0x0D:
        fields.append((b[off:off + 11].split(b'\0')[0].decode('ascii').lower(), chr(b[off + 11]), b[off + 16])); off += 32
    rows = []
    for i in range(n):
        r = b[hlen + i * rlen: hlen + (i + 1) * rlen]
        p, row = 1, {}
        for name, typ, ln in fields:
            raw = r[p:p + ln]; p += ln
            if only and name not in only: continue
            try: v = raw.decode('utf-8')
            except UnicodeDecodeError: v = raw.decode('cp1252', 'replace')
            v = v.strip('\x00 ')
            if typ in 'NF':
                try: v = float(v) if v else None
                except ValueError: v = None
            row[name] = v
        rows.append(row)
    return rows
ROOT, MAPJS, WATERJS, NEWATER = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]

def find(name):
    for d, _, fs in os.walk(ROOT):
        if name + '.shp' in fs: return os.path.join(d, name)
    raise SystemExit('missing ' + name)

def shapes(base, want=None):
    """Stream (index, parts) of a shapefile through its .shx index; want(i) chooses the records to read."""
    shx = open(base + '.shx', 'rb').read()
    with open(base + '.shp', 'rb') as fh:
        for i in range((len(shx) - 100) // 8):
            if want and not want(i): continue
            off, ln = struct.unpack('>ii', shx[100 + 8 * i: 108 + 8 * i])
            fh.seek(off * 2 + 8); rec = fh.read(ln * 2)
            st = struct.unpack('<i', rec[:4])[0]
            if st == 0: yield i, None; continue
            npart, npt = struct.unpack('<ii', rec[36:44])
            parts = list(struct.unpack('<%di' % npart, rec[44:44 + 4 * npart])) + [npt]
            pts = struct.unpack('<%dd' % (2 * npt), rec[44 + 4 * npart: 44 + 4 * npart + 16 * npt])
            xy = [(pts[2 * k], pts[2 * k + 1]) for k in range(npt)]
            yield i, [xy[parts[k]:parts[k + 1]] for k in range(npart)]

# ---- Canada Atlas Lambert (NAD83, LCC 49/77, origin 49N 95W) to degrees ----
A_, F_ = 6378137.0, 1 / 298.257222101
E_ = math.sqrt(2 * F_ - F_ * F_)
def _m(p): return math.cos(p) / math.sqrt(1 - (E_ * math.sin(p)) ** 2)
def _t(p): return math.tan(math.pi / 4 - p / 2) / ((1 - E_ * math.sin(p)) / (1 + E_ * math.sin(p))) ** (E_ / 2)
P1, P2, P0, L0 = map(math.radians, (49.0, 77.0, 49.0, -95.0))
N_ = (math.log(_m(P1)) - math.log(_m(P2))) / (math.log(_t(P1)) - math.log(_t(P2)))
FF = _m(P1) / (N_ * _t(P1) ** N_)
R0 = A_ * FF * _t(P0) ** N_
def lcc_inv(x, y):
    r = math.hypot(x, R0 - y); t = (r / (A_ * FF)) ** (1 / N_)
    lam = math.atan2(x, R0 - y) / N_ + L0
    phi = math.pi / 2 - 2 * math.atan(t)
    for _ in range(6):
        es = E_ * math.sin(phi); phi = math.pi / 2 - 2 * math.atan(t * ((1 - es) / (1 + es)) ** (E_ / 2))
    return (math.degrees(lam), math.degrees(phi))
def lcc_fwd(lon, lat):
    p = math.radians(lat); r = A_ * FF * _t(p) ** N_; th = N_ * (math.radians(lon) - L0)
    return (r * math.sin(th), R0 - r * math.cos(th))
assert max(abs(a - b) for a, b in zip(lcc_inv(*lcc_fwd(-79.4, 43.7)), (-79.4, 43.7))) < 1e-7

def enc(pts, s):
    o, px, py = [], 0, 0
    for x, y in pts:
        qx, qy = round(x * s), round(y * s)
        if o and qx == px and qy == py: continue
        o += [qx - px, qy - py]; px, py = qx, qy
    return o

# ---- the old data: a1 names, codes and label points; the other layers stay as they are ----
old_js = open(MAPJS, encoding='utf-8').read()
m = re.search(r'const MAPDATA = (\{.*\});\s*$', old_js, re.S)
DATA = json.loads(m.group(1))
old_a1 = {f['p']['n']: f['p'] for f in DATA['a1']['f']}
ALIAS = {'Quebec': 'Québec'}

# ---- provinces and territories (Atlas of Canada) and states (USGS) ----
S_A1, TOL_AC, TOL_US = 2000, 220.0, 0.002   # outline simplification: metres (Atlas, Lambert) and degrees (USGS)
ISLE_KM2 = 4                                 # smallest island kept
RIV_TOL_AC, RIV_TOL_US = 150.0, 0.0015       # river simplification
US_S_NAMED, US_S_UNNAMED = 4, 6              # smallest Strahler order kept for US rivers with and without a name
LAKE_KM2_CAN, LAKE_KM2_US = 30, 10            # smallest lake kept
LAKE_TOL_AC, LAKE_TOL_US = 150.0, 0.0013
b = find('AC_1M_BoundaryPolygons'); rows = read_dbf(b + '.dbf')
prov = collections.OrderedDict()
for i, parts in shapes(b, lambda i: rows[i]['country'] == 'Canada' and rows[i]['pol_div']):
    if parts: prov.setdefault(rows[i]['pol_div'], []).extend(parts)
b = find('statesp010g'); rows = read_dbf(b + '.dbf')
states = collections.OrderedDict()
for i, parts in shapes(b, lambda i: rows[i]['type'] == 'Land'):
    if parts: states.setdefault(rows[i]['name'], []).extend(parts)

def props_for(name, a3):
    p = old_a1.get(ALIAS.get(name, name)) or old_a1.get(name)
    if not p: print('  no old props for', name); return None
    return dict(p, a3=a3)
feats = []
names = list(prov)
simp = simplify_shared([prov[n] for n in names], TOL_AC)          # in Lambert metres, so the tolerance is the same everywhere
for n, rings in zip(names, simp):
    rings = [[lcc_inv(x, y) for x, y in r] for r in rings if abs(area(r)) >= ISLE_KM2 * 1e6 or area(r) > 0]
    pr = props_for(n, 'CAN')
    if pr and rings: feats.append({'p': pr, 'g': [enc(r, S_A1) for r in rings]})
names = list(states)
simp = simplify_shared([states[n] for n in names], TOL_US)
for n, rings in zip(names, simp):
    rings = [r for r in rings if abs(area(r)) * math.cos(math.radians(r[0][1])) * 12321 >= ISLE_KM2 or area(r) > 0]
    pr = props_for(n, 'USA')
    if pr and rings: feats.append({'p': pr, 'g': [enc(r, S_A1) for r in rings]})
missing = set(old_a1) - {f['p']['n'] for f in feats}
if missing: print('  a1 regions not rebuilt (kept from the old data):', sorted(missing))
# old features were at scale 400; re-encode the few that are missing at the new scale
for f in DATA['a1']['f']:
    if f['p']['n'] in missing:
        rings = []
        for g in f['g']:
            x = y = 0; r = []
            for k in range(0, len(g), 2): x += g[k]; y += g[k + 1]; r.append((x / DATA['a1']['s'], y / DATA['a1']['s']))
            rings.append(enc(r, S_A1))
        feats.append({'p': f['p'], 'g': rings})
DATA['a1'] = {'s': S_A1, 'f': feats}

# ---- countries of the world: Natural Earth 10m ----
b = find('ne_10m_admin_0_countries'); rows = read_dbf(b + '.dbf')
OLD_A3 = {f['p']['a3'] for f in DATA['w50']['f']}   # the same countries as before (10m adds reefs, glaciers and bases)
r2 = lambda v, n=2: None if v is None else round(v, n)
cprops = lambda d: {'n': d['name'], 'nl': d['name_long'], 'a3': d['adm0_a3'], 'c': d['continent'], 'sr': d['subregion'], 'm': int(d['mapcolor7'] or 0), 'lx': r2(d.get('label_x')), 'ly': r2(d.get('label_y')), 'lr': int(d.get('labelrank') or 9)}
idx, geo = [], []
for i, parts in shapes(b, lambda i: rows[i]['adm0_a3'] in OLD_A3):
    if parts: idx.append(i); geo.append(parts)
simp = simplify_shared(geo, 0.006)
w = []
for i, rings, orig in zip(idx, simp, geo):
    rings = [r for r in rings if abs(area(r)) >= 0.004 or area(r) > 0]
    if not rings:   # a country of small islands only (Nauru, Tuvalu, Monaco): keep its largest piece
        big = max(orig, key=lambda r: abs(area(r))); big = dp(big, 0.0005)
        rings = [big if len(big) >= 4 else max(orig, key=lambda r: abs(area(r)))]
    if rings: w.append({'p': cprops(rows[i]), 'g': [enc(r, 200) for r in rings]})
DATA['w50'] = {'s': 200, 'f': w}

# ---- which side of the border: a Canada raster (0.02 degree cells) from the Atlas provinces ----
CX0, CY0, CK = -142.0, 41.0, 50
CW, CH = int((-52 - CX0) * CK), int((84 - CY0) * CK)
can = [bytearray(CW) for _ in range(CH)]
edges = [((x1, y1), (x2, y2)) for rings in prov.values() for r in rings for (x1, y1), (x2, y2) in zip(map(lambda p: lcc_inv(*p), r), map(lambda p: lcc_inv(*p), r[1:]))]
rowsE = collections.defaultdict(list)
for a, c in edges:
    j0, j1 = sorted((int((a[1] - CY0) * CK), int((c[1] - CY0) * CK)))
    for j in range(max(0, j0), min(CH - 1, j1) + 1): rowsE[j].append((a, c))
for j in range(CH):
    y = CY0 + (j + 0.5) / CK
    xs = sorted(a[0] + (y - a[1]) * (c[0] - a[0]) / (c[1] - a[1]) for a, c in rowsE.get(j, ()) if (a[1] > y) != (c[1] > y))
    for k in range(0, len(xs) - 1, 2):
        for i in range(max(0, int((xs[k] - CX0) * CK)), min(CW, int((xs[k + 1] - CX0) * CK) + 1)): can[j][i] = 1
grown = [bytearray(CW) for _ in range(CH)]
for j in range(CH):
    for i in range(CW):
        if can[j][i]:
            for dj in (-2, -1, 0, 1, 2):
                for di in (-2, -1, 0, 1, 2):
                    if 0 <= j + dj < CH and 0 <= i + di < CW: grown[j + dj][i + di] = 1
def in_can(x, y, g=False):
    i, j = int((x - CX0) * CK), int((y - CY0) * CK)
    return 0 <= i < CW and 0 <= j < CH and (grown if g else can)[j][i] == 1

# ---- rivers ----
S_W = 1000
def km(line):
    return sum(math.hypot((b[0] - a[0]) * math.cos(math.radians(a[1])), b[1] - a[1]) for a, b in zip(line, line[1:])) * 111.32
def len_rank(L):
    return 8 if L >= 300 else 9 if L >= 100 else 10
import unicodedata
def norm(n):
    n = ''.join(c for c in unicodedata.normalize('NFKD', n.lower()) if not unicodedata.combining(c))
    n = re.sub(r"\b(river|riviere|fleuve|r\.|rio)\b", ' ', n).replace('saint ', 'st ').replace('st. ', 'st ')
    return re.sub(r'[^a-z]+', '', n)
# the main courses from Natural Earth (with the few names its tables spelled wrongly put right)
FIX = {'Grande Rivire de la Baleine': 'Grande Rivière de la Baleine', 'Mlzes': 'Mélèzes', 'P\ufffdribonka': 'Péribonka'}
ne = json.loads(re.search(r'MAPDATA\.cwr = (\{.*?\});\n', open(NEWATER, encoding='utf-8').read(), re.S).group(1))
main, near_main = [], collections.defaultdict(set)
for f in ne['f']:
    if f['p']['r'] > 7: continue
    n = FIX.get(f['p']['n'], f['p']['n']); f['p']['n'] = n; lines = []
    for g in f['g']:
        x = y = 0; line = []
        for k in range(0, len(g), 2):
            x += g[k]; y += g[k + 1]; line.append((x / ne['s'], y / ne['s']))
            cx, cy = int(x / ne['s'] // 0.25), int(y / ne['s'] // 0.25)
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1): near_main[norm(n)].add((cx + dx, cy + dy))
        lines.append(enc(line, S_W))
    main.append({'p': f['p'], 'g': lines})
def is_main(names, line):
    m = line[len(line) // 2]; c = (int(m[0] // 0.25), int(m[1] // 0.25))
    return any(n and c in near_main.get(norm(n), ()) for n in names)
segs = []   # (name, base rank or None for a named river, line in degrees)
dropped = 0
b = find('AC_1M_Rivers_sparse'); sparse = set()
for i, parts in shapes(b):
    for p in parts or []: sparse.add((round(p[0][0]), round(p[0][1])))
b = find('AC_1M_Rivers_dense'); rows = read_dbf(b + '.dbf', ('name', 'nom', 'type'))
for i, parts in shapes(b):
    d = rows[i]
    if not parts or d['type'] == 'Underground Water Connection': continue
    for p in parts:
        if len(p) < 2: continue
        q = dp(p, RIV_TOL_AC)
        ll = [lcc_inv(x, y) for x, y in q]
        mid = ll[len(ll) // 2]
        if not in_can(*mid): continue
        nm = d['name'] or d['nom'] or ''
        if not nm and (round(p[0][0]), round(p[0][1])) not in sparse: continue   # unnamed streams only in the dense selection
        if nm and is_main((d['name'], d['nom']), ll): dropped += 1; continue   # drawn from the main course
        segs.append((nm, None if nm else 10, ll))
print('  Canada river pieces', len(segs))
b = find('streaml010g'); rows = read_dbf(b + '.dbf', ('name', 'feature', 'strahler'))
keep = lambda i: (rows[i]['strahler'] or 0) >= (US_S_NAMED if rows[i]['name'] else US_S_UNNAMED) and rows[i]['feature'] not in ('Canal', 'Ditch', 'Pipeline')
nus = 0
for i, parts in shapes(b, keep):
    d = rows[i]
    for p in parts or []:
        if len(p) < 2: continue
        q = dp(p, RIV_TOL_US)
        mid = q[len(q) // 2]
        if in_can(*mid): continue
        nm = d['name'] or ''
        if nm and is_main((nm,), q): dropped += 1; continue
        segs.append((nm, None if nm else 10, q)); nus += 1
print('  US river pieces', nus, '; pieces of main courses left to Natural Earth', dropped)

# a named river's rank is the length of its course: pieces of the same name whose ends lie within about 30 km
# (a lake or a wide stretch drawn as water breaks the line)
key = lambda p: (round(p[0] * 2000), round(p[1] * 2000))
cell = lambda p: (int(p[0] // 0.3), int(p[1] // 0.3))
groups = collections.defaultdict(list)
for k, s in enumerate(segs): groups[s[0]].append(k)
parent = list(range(len(segs)))
def root(a):
    while parent[a] != a: parent[a] = parent[parent[a]]; a = parent[a]
    return a
for nm, ks in groups.items():
    if not nm: continue
    ends = {}
    for k in ks:
        for p in (segs[k][2][0], segs[k][2][-1]):
            cx, cy = cell(p)
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    o = ends.get((cx + dx, cy + dy))
                    if o is not None: parent[root(k)] = root(o)
            ends.setdefault((cx, cy), k)
comp_len = collections.Counter()
for k, s in enumerate(segs):
    if s[0]: comp_len[root(k)] += km(s[2])
def chain(lines):
    """Join lines that meet end to end into longer lines."""
    ends = collections.defaultdict(list); done = [False] * len(lines); out = []
    for k, l in enumerate(lines):
        ends[key(l[0])].append(k); ends[key(l[-1])].append(k)
    def nxt(p):
        for k in ends[key(p)]:
            if not done[k]: done[k] = True; l = lines[k]; return l if key(l[0]) == key(p) else l[::-1]
        return None
    for k, l in enumerate(lines):
        if done[k]: continue
        done[k] = True; c = list(l)
        while True:
            n = nxt(c[-1])
            if not n: break
            c += n[1:]
        while True:
            n = nxt(c[0])
            if not n: break
            c = n[::-1][:-1] + c
        out.append(c)
    return out
bucket = collections.defaultdict(list)
for k, (nm, r, line) in enumerate(segs):
    rank = len_rank(comp_len[root(k)]) if nm else r
    bucket[(nm, rank)].append(line)
rivers = []
for (nm, rank), lines in sorted(bucket.items(), key=lambda kv: kv[0][1]):
    for c in chain(lines):
        if len(c) >= 2: rivers.append({'p': {'n': nm, 'r': rank}, 'g': [enc(c, S_W)]})
# one feature for each name and rank in each 6-degree tile (few features, each small enough on the map to be skipped
# when it lies wholly outside the view)
merged = collections.OrderedDict()
for f in rivers:
    x0, y0 = f['g'][0][0] / S_W, f['g'][0][1] / S_W
    k = (f['p']['n'], f['p']['r'], int(x0 // 6), int(y0 // 6))
    if k in merged: merged[k]['g'] += f['g']
    else: merged[k] = f
rivers = main + list(merged.values())
print('  rivers', len(rivers), 'ranks', collections.Counter(f['p']['r'] for f in rivers))

# ---- lakes ----
def lake_rank(km2):
    for r, lim in ((0, 20000), (1, 5000), (2, 1500), (3, 500), (4, 150), (5, 50), (6, 15)):
        if km2 >= lim: return r
    return 7
lakes, ac_lakes = [], []
def inside(pt, ring):
    x, y = pt; c = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1): c = not c
    return c
b = find('AC_1M_Waterbodies'); rows = read_dbf(b + '.dbf', ('name', 'nom', 'type', 'shape_area'))
for i, parts in shapes(b, lambda i: (rows[i]['shape_area'] or 0) >= LAKE_KM2_CAN * 1e6):
    if not parts: continue
    d = rows[i]
    rings = [dp(r, LAKE_TOL_AC) for r in parts]
    rings = [r for r in rings if len(r) >= 4 and (area(r) < 0 and abs(area(r)) >= LAKE_KM2_CAN * 1e6 or area(r) > 0 and area(r) >= 1e6)]
    if not rings: continue
    ll = [[lcc_inv(x, y) for x, y in r] for r in rings]
    if not any(in_can(x, y, True) for x, y in ll[0][:: max(1, len(ll[0]) // 16)]): continue
    km2 = (d['shape_area'] or 0) / 1e6
    r0 = ll[0]; ac_lakes.append(([min(x for x, _ in r0), min(y for _, y in r0), max(x for x, _ in r0), max(y for _, y in r0)], r0))
    lakes.append({'p': {'n': d['name'] or d['nom'] or '', 'r': lake_rank(km2), 'a': round(km2, 1)}, 'g': [enc(r, S_W) for r in ll]})
print('  Canada lakes', len(lakes))
b = find('wtrbdyp010g'); rows = read_dbf(b + '.dbf')
nus = 0
for i, parts in shapes(b, lambda i: rows[i]['feature'] in ('Lake', 'Reservoir', 'Lake Dry', 'Lake Intermittent') and (rows[i]['area_sq_mi'] or 0) * 2.59 >= LAKE_KM2_US):
    if not parts: continue
    d = rows[i]
    rings = [dp(r, LAKE_TOL_US) for r in parts]
    rings = [r for r in rings if len(r) >= 4]
    if not rings or any(in_can(x, y) for x, y in rings[0][:: max(1, len(rings[0]) // 16)]): continue
    big = max(rings, key=lambda r: abs(area(r)))
    c = ((min(x for x, _ in big) + max(x for x, _ in big)) / 2, (min(y for _, y in big) + max(y for _, y in big)) / 2)
    if any(bb[0] <= c[0] <= bb[2] and bb[1] <= c[1] <= bb[3] and inside(c, r0) for bb, r0 in ac_lakes): continue   # the US part of a lake the Atlas has whole
    km2 = (d['area_sq_mi'] or 0) * 2.58999
    lakes.append({'p': {'n': d['name'] or '', 'r': lake_rank(km2), 'a': round(km2, 1)}, 'g': [enc(r, S_W) for r in rings]})
    nus += 1
print('  US lakes', nus)
lakes.sort(key=lambda f: -f['p']['a'])

js = ('    /* Map data for the map templates. Countries: Natural Earth 10m (public domain, naturalearthdata.com). Provinces and territories:\n'
      '       Atlas of Canada 1:1,000,000 (Natural Resources Canada, Open Government Licence - Canada). States: USGS 1:1,000,000\n'
      '       (public domain). Other layers: Natural Earth. Coordinates: delta-encoded integers, degrees x layer scale s. */\n'
      '    const MAPDATA = ' + json.dumps(DATA, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(MAPJS, 'w', encoding='utf-8').write(js)
js = ('    /* Rivers and lakes of Canada and the US for the detailed maps: Atlas of Canada 1:1,000,000 (Natural Resources Canada,\n'
      '       Open Government Licence - Canada) and USGS 1:1,000,000 streams and waterbodies (public domain), lightly simplified.\n'
      '       River rank r: 2-9 named rivers by the length of their course, 10-11 smaller rivers and streams. Lake rank r by area a (km2). */\n'
      '    MAPDATA.cwr = ' + json.dumps({'s': S_W, 'f': rivers}, ensure_ascii=False, separators=(',', ':')) + ';\n'
      '    MAPDATA.cwl = ' + json.dumps({'s': S_W, 'f': lakes}, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(WATERJS, 'w', encoding='utf-8').write(js)
for k, v in DATA.items():
    print(k, len(v['f']) if isinstance(v, dict) else len(v), len(json.dumps(v, separators=(',', ':'))) // 1024, 'KB')
sz = collections.Counter()
for f in rivers: sz['river r%d' % f['p']['r']] += len(json.dumps(f, separators=(',', ':')))
for f in lakes: sz['lake r%d' % f['p']['r']] += len(json.dumps(f, separators=(',', ':')))
print(' '.join('%s %d KB' % (k, v // 1024) for k, v in sorted(sz.items())))
print('mapdata.js', os.path.getsize(MAPJS) // 1024, 'KB; mapdata-water.js', os.path.getsize(WATERJS) // 1024, 'KB')
