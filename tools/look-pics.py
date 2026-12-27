"""Shows the pictures of the idiom posters on one sheet, and checks them:   python tools/look-pics.py <theme> <picture.png> [first] [how many]
Pictures: src/posters/idioms/pics/<theme>.json = {"idiom": "<svg shapes on a field of 120 by 90>"}."""
import html
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import xml.dom.minidom

FOLDER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'posters', 'idioms')
theme, out = sys.argv[1], os.path.abspath(sys.argv[2])
first, many = int(sys.argv[3]) if len(sys.argv) > 3 else 0, int(sys.argv[4]) if len(sys.argv) > 4 else 99
idioms = json.load(io.open(os.path.join(FOLDER, theme + '.json'), encoding='utf-8'))['idioms']
pics = json.load(io.open(os.path.join(FOLDER, 'pics', theme + '.json'), encoding='utf-8'))
faults = ['no picture yet: ' + one['i'] for one in idioms if one['i'] not in pics] + ['no such idiom: ' + name for name in pics if name not in {one['i'] for one in idioms}]
for name, body in pics.items():
    try:
        xml.dom.minidom.parseString('<svg>' + body + '</svg>')
    except Exception as fault:
        faults.append('%s: not good svg: %s' % (name, fault))
    odd = set(re.findall(r'<([a-zA-Z]+)', body)) - {'path', 'circle', 'ellipse', 'rect', 'line', 'polygon', 'polyline', 'g', 'text'}
    if odd or re.search(r'style=|class=|url\(|href|\bid=|on\w+=', body):
        faults.append('%s: only plain shapes, no style, class, id, url or gradient %s' % (name, sorted(odd)))
    if len(body) > 5200:
        faults.append('%s: %d letters, at most 5200' % (name, len(body)))
cards = ''.join('<figure><svg viewBox="0 0 120 90" width="380" height="285">%s</svg><figcaption>%s</figcaption></figure>' % (pics.get(one['i'], ''), html.escape(one['i'])) for one in idioms[first:first + many])
page = '<!doctype html><meta charset="utf-8"><style>body{margin:8px;font:16px Arial;display:grid;grid-template-columns:repeat(4,380px);gap:8px}figure{margin:0;border:1px solid #999}figcaption{padding:3px 8px}</style>' + cards
rows = -(-len(idioms[first:first + many]) // 4)
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
    name = os.path.join(folder, 'page.html')
    io.open(name, 'w', encoding='utf-8').write(page)
    subprocess.run(['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '--headless=new', '--mute-audio', '--no-first-run', '--user-data-dir=' + os.path.join(folder, 'profile'), '--window-size=1580,%d' % (rows * 325 + 120), '--screenshot=' + out, 'file:///' + name.replace('\\', '/')], capture_output=True, timeout=60)
print('\n'.join(faults) if faults else 'no faults')
