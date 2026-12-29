"""Turns the stained glass patterns (true-size SVG panels, black lines only, made in Guyanonymous_StainedGlass_Bugs) into src/js/glasspat.js.
Usage: python tools/make-glass-patterns.py [folder with pat0001.svg ...]
Every panel: [name, width, height, path] in mm, the corner at 0 0. The frame drawn around each panel is left out (the sheet draws its own edge).
Lines that go on from where the last one stopped are joined into one path, to keep the file small."""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = sys.argv[1] if len(sys.argv) > 1 else 'Z:/GuysApps/Guyanonymous_StainedGlass_Bugs/out_pat'
OUT = os.path.join(ROOT, 'src', 'js', 'glasspat.js')


def number(value):
    text = ('%.2f' % value).rstrip('0').rstrip('.')
    return '0' if text in ('-0', '') else text


def panel(name):
    text = open(name, encoding='utf-8').read()
    title = re.search(r'<title>pat\d+ ([^<]*)</title>', text).group(1)
    box = [float(value) for value in re.search(r'viewBox="([^"]*)"', text).group(1).split()]
    paths = re.findall(r'<path d="([^"]*)"', text)
    margin = 10.0
    wide, high = box[2] - 2 * margin, box[3] - 2 * margin
    frame = {'M%.3f %.3fL%.3f %.3f' % one for one in [(margin, margin, margin + wide, margin), (margin + wide, margin, margin + wide, margin + high),
                                                        (margin + wide, margin + high, margin, margin + high), (margin, margin + high, margin, margin)]}
    out, last = [], None
    for path in paths:
        if path in frame:
            continue
        parts = re.findall(r'([MLC])([^MLC]*)', path)
        values = [[float(value) - margin for value in body.split()] for _, body in parts]
        start = (number(values[0][0]), number(values[0][1]))
        piece = ''.join(kind + ' '.join(number(value) for value in group) for (kind, _), group in zip(parts[1:], values[1:]))
        out.append(piece if start == last else 'M' + ' '.join(start) + piece)
        last = (number(values[-1][-2]), number(values[-1][-1]))
    return [title, round(wide, 2), round(high, 2), ''.join(out)]


files = sorted(glob.glob(os.path.join(SOURCE, 'pat[0-9][0-9][0-9][0-9].svg')))
panels, seen = [], {}
for name in files:
    one = panel(name)
    if one[3] in seen:     # the same lines as an earlier panel (pat0020, "half drop", came out the same as pat0008): left out
        print('  left out, the same as %s: %s' % (seen[one[3]], one[0]))
        continue
    seen[one[3]] = one[0]
    panels.append(one)
head = ('    /* Made by tools/make-glass-patterns.py from the true-size panels of Guyanonymous_StainedGlass_Bugs: do not edit by hand.\n'
        '       [name, width, height, path] in mm; every piece is at least about 1 cm wide at this size. */\n'
        '    // i18n-skip-start\n')
body = '    const GLASS_PAT_DATA = [\n' + ',\n'.join('      ' + json.dumps(one, ensure_ascii=False) for one in panels) + '\n    ];\n    // i18n-skip-end\n'
open(OUT, 'w', encoding='utf-8', newline='\n').write(head + body)
print(len(panels), 'panels,', os.path.getsize(OUT), 'bytes ->', OUT)
for one in panels:
    print('  %-40s %6.1f x %6.1f  %d chars' % (one[0], one[1], one[2], len(one[3])))
