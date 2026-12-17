"""Night lights and roads for the night and road maps: writes src/js/mapdata-extra.js.

Usage: python -I make_night_roads.py <BlackMarble_2016_3km_gray_geo.tif> <folder with ne_10m_roads.*> <mapdata-extra.js> [<folder with ne_10m_railroads.*>]

- Night lights: NASA Earth Observatory, Black Marble 2016, grey, 3 km (13500 x 6750, plate carree, public domain).
  Kept from 84 N to 57 S at full size, in 32 brightness steps, zlib-compressed and base64-encoded. The page inflates it
  with its own small inflater, so drawing stays synchronous.
- Roads: Natural Earth 10m roads (public domain). Rank r: 1 expressways and major highways, 2 secondary highways
  (and, where a road is typed only 'Unknown' or 'Road', those of scale rank 3 or 4), 3 other roads, 4 ferry routes. Simplified, then grouped by rank and 10-degree tile so a map reads only what it shows.
- Railways (optional fourth argument): Natural Earth 10m railroads (public domain). Rank r: 1 main lines (scale rank 4 or 5),
  2 other lines, 3 train ferries. Simplified and tiled like the roads.
Needs only Python 3. Keep the downloaded files in a folder of their own and run with python -I.
"""
import struct, sys, os, zlib, base64, json, math

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'make_mapdata.py'), encoding='utf-8').read()
exec(src[src.index('def read_dbf'):src.index('def layer')])
exec(src[src.index('def dp'):src.index('def poly_layer')])

NIGHT_N, NIGHT_S, LEVELS, GAMMA = 84, -57, 32, 0.75
ROAD_S, ROAD_TOL, TILE = 100, 0.025, 10


def lzw(data, out_len):
    """TIFF LZW (MSB-first codes, early change)."""
    out = bytearray()
    table = [bytes([i]) for i in range(256)] + [b'', b'']
    bitpos, nbits, prev, n = 0, 9, None, len(data) * 8
    while bitpos + nbits <= n:
        byte = bitpos >> 3
        chunk = int.from_bytes(data[byte:byte + 4].ljust(4, b'\0'), 'big')
        code = (chunk >> (32 - (bitpos & 7) - nbits)) & ((1 << nbits) - 1)
        bitpos += nbits
        if code == 256:
            table = table[:258]; nbits = 9; prev = None; continue
        if code == 257: break
        if code < len(table): entry = table[code]
        elif prev is not None: entry = prev + prev[:1]
        else: break
        out += entry
        if prev is not None:
            table.append(prev + entry[:1])
            if len(table) + 1 >= (1 << nbits) and nbits < 12: nbits += 1
        prev = entry
        if len(out) >= out_len: break
    return bytes(out[:out_len])


def read_tif(path):
    d = open(path, 'rb').read()
    assert d[:4] == b'II*\0', 'expected a little-endian TIFF'
    off = struct.unpack('<I', d[4:8])[0]
    n = struct.unpack('<H', d[off:off + 2])[0]
    tags = {}
    for i in range(n):
        tag, typ, cnt, v = struct.unpack('<HHII', d[off + 2 + 12 * i: off + 14 + 12 * i])
        tags[tag] = (typ, cnt, v)
    W, H = tags[256][2] & 0xffff, tags[257][2] & 0xffff
    assert tags[259][2] & 0xffff == 5 and tags[278][2] & 0xffff == 1, 'expected LZW, one row a strip'
    spp = tags[277][2] & 0xffff
    so = struct.unpack('<%dI' % H, d[tags[273][2]:tags[273][2] + 4 * H])
    sc = struct.unpack('<%dI' % H, d[tags[279][2]:tags[279][2] + 4 * H])
    out = bytearray(W * H)
    for y in range(H):
        out[y * W:(y + 1) * W] = lzw(d[so[y]:so[y] + sc[y]], W * spp)[0::spp]
    return W, H, bytes(out)


def night(path):
    W, H, px = read_tif(path)
    dy = 180 / H
    y0, y1 = round((90 - NIGHT_N) / dy), round((90 - NIGHT_S) / dy)
    lut = bytes(0 if v == 0 else max(1, round((LEVELS - 1) * (v / 255) ** GAMMA)) for v in range(256))
    data = px[y0 * W:y1 * W].translate(lut)
    z = zlib.compress(data, 9)
    print('night', W, y1 - y0, len(z) // 1024, 'KB compressed')
    return {'w': W, 'h': y1 - y0, 'lon0': -180, 'lat0': 90 - y0 * dy, 'd': 360 / W, 'lv': LEVELS - 1, 'z': base64.b64encode(z).decode('ascii')}


def road_rank(rec):
    t = rec.get('type', '')
    if rec.get('featurecla') == 'Ferry' or t.startswith('Ferry'): return 4
    if rec.get('expressway') == 1 or t in ('Major Highway', 'Beltway', 'Bypass'): return 1
    if t == 'Secondary Highway': return 2
    # much of Africa, Asia and South America is typed only 'Unknown' or 'Road': there the scale rank tells the trunk roads
    if t in ('Unknown', 'Road', '') and (rec.get('scalerank') or 99) <= 4: return 2
    return 3


def rail_rank(rec):
    if rec.get('featurecla') == 'Railroad ferry': return 3
    return 1 if (rec.get('scalerank') or 99) <= 5 else 2


def roads(folder, name='ne_10m_roads', rank=road_rank):
    base = os.path.join(folder, name)
    recs = read_dbf(base + '.dbf')
    shapes = read_shp(base + '.shp')
    buckets = {}
    for rec, parts in zip(recs, shapes):
        if not parts or not rec.get('featurecla'): continue
        r = rank(rec)
        for line in parts:
            line = dp(line, ROAD_TOL)
            if len(line) < 2: continue
            mx, my = line[len(line) // 2]
            key = (r, int((mx + 180) // TILE), int((my + 90) // TILE))
            buckets.setdefault(key, []).append(line)
    feats, size = [], {}
    for (r, tx, ty), lines in sorted(buckets.items()):
        g = []
        for line in lines:
            pts = [(round(x * ROAD_S), round(y * ROAD_S)) for x, y in line]
            q = [pts[0]] + [p for i, p in enumerate(pts[1:], 1) if p != pts[i - 1]]
            if len(q) < 2: continue
            enc = [q[0][0], q[0][1]]
            for i in range(1, len(q)): enc += [q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]]
            g.append(enc)
        if g:
            feats.append({'p': {'r': r}, 'g': g})
            size[r] = size.get(r, 0) + sum(len(e) for e in g)
    print(name, len(recs), 'records,', len(feats), 'groups; numbers per rank', size)
    return {'s': ROAD_S, 'f': feats}


if __name__ == '__main__':
    tif, rfold, out = sys.argv[1:4]
    N, R = night(tif), roads(rfold)
    RL = roads(sys.argv[4], 'ne_10m_railroads', rail_rank) if len(sys.argv) > 4 else None
    with open(out, 'w', encoding='utf-8', newline='\n') as f:
        f.write('    /* Night lights: NASA Earth Observatory, Black Marble 2016 (Suomi NPP VIIRS), 3 km, public domain; 32 brightness\n'
                '       steps from 84 N to 57 S, zlib and base64. Roads: Natural Earth 10m roads, public domain; rank r 1 expressways and\n'
                '       major highways, 2 secondary highways, 3 other roads, 4 ferry routes. Railways: Natural Earth 10m railroads, public\n'
                '       domain; rank r 1 main lines, 2 other lines, 3 train ferries. Made by tools/mapdata/make_night_roads.py. */\n')
        f.write('    MAPDATA.night = ' + json.dumps(N, separators=(',', ':')) + ';\n')
        f.write('    MAPDATA.roads = ' + json.dumps(R, separators=(',', ':')) + ';\n')
        if RL: f.write('    MAPDATA.rail = ' + json.dumps(RL, separators=(',', ':')) + ';\n')
    print(out, os.path.getsize(out) // 1024, 'KB')
