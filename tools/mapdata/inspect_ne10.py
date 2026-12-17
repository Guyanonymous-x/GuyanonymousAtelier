import sys, os, collections, struct, math
src = open(os.path.join(os.path.dirname(__file__), 'make_mapdata.py'), encoding='utf-8').read()
exec(src[src.index('def read_dbf'):src.index('def layer')])
D = sys.argv[1]
def order(item):
    return (item[0] is None, item[0] or 0)
for n in ['ne_10m_rivers_north_america', 'ne_10m_lakes_north_america', 'ne_10m_rivers_lake_centerlines', 'ne_10m_lakes']:
    shp, rows = read_shp(os.path.join(D, n + '.shp')), read_dbf(os.path.join(D, n + '.dbf'))
    can = [i for i, s in enumerate(shp) if s and any(-141.5 <= x <= -52 and 41.6 <= y <= 83.5 for part in s for (x, y) in part[:: max(1, len(part) // 5)])]
    pts = sum(len(p) for i in can for p in shp[i])
    print(n, 'total', len(shp), 'in Canada box', len(can), 'points', pts)
    print('  fields', list(rows[0].keys())[:25])
    print('  scalerank', sorted(collections.Counter(rows[i].get('scalerank') for i in can).items(), key=order)[:14])
    print('  featurecla', collections.Counter(rows[i].get('featurecla') for i in can).most_common(6))
    print('  named', sum(1 for i in can if rows[i].get('name')), 'e.g.', [rows[i].get('name') for i in can if rows[i].get('name')][:8])
