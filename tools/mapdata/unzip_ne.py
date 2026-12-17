"""Unpack the Natural Earth zips safely: only plain .shp/.dbf/.prj/.cpg/README/VERSION members, no paths."""
import sys, zipfile, os
src = sys.argv[1]
out = os.path.join(src, 'x')
os.makedirs(out, exist_ok=True)
for z in sorted(os.listdir(src)):
    if not z.endswith('.zip'):
        continue
    with zipfile.ZipFile(os.path.join(src, z)) as f:
        for m in f.infolist():
            name = os.path.basename(m.filename)
            if not name or name != m.filename.split('/')[-1]:
                continue
            if not name.lower().endswith(('.shp', '.dbf', '.prj', '.cpg', '.txt', '.html')) and 'VERSION' not in name:
                print('skip', z, m.filename); continue
            with open(os.path.join(out, name), 'wb') as w:
                w.write(f.read(m))
    print('unzipped', z)
for n in sorted(os.listdir(out)):
    print(n, os.path.getsize(os.path.join(out, n)))
