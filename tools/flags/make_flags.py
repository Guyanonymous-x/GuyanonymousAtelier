"""Flags of the world, from a folder of SVG files named by the two letters of the country (Dave's svg.zip, 27 December 2026), as src/js/flagdata.js.

python -I tools/flags/make_flags.py <folder with the svg files> <src/js/flagdata.js> [FLAGDATA]
python -I tools/flags/make_flags.py <folder with us-ca.svg and so on> <src/js/statedata.js> STATEDATA

Each drawing keeps its shapes. Classes, styles and named colours become plain attributes, the position of a copy becomes a transform, and every id gets the
letters of its flag in front, so that many flags can stand on one page. Nothing else is changed. The whole set is packed with zlib and base64.
"""
import base64, json, math, os, re, sys, zlib
import xml.etree.ElementTree as Tree

SAME = {'um': 'us', 'bv': 'no', 'sj': 'no', 'hm': 'au', 'mf': 'fr'}  # places that fly the flag of their country
KEEP = 'id d fill stroke stroke-width stroke-linecap stroke-linejoin fill-rule fill-opacity stroke-opacity opacity transform clip-path x y width height cx cy r rx ry points x1 y1 x2 y2 gradientUnits gradientTransform offset stop-color'.split()
NAMED = {'red': '#ff0000', 'white': '#ffffff', 'black': '#000000', 'blue': '#0000ff', 'green': '#008000', 'yellow': '#ffff00', 'gold': '#ffd700', 'navy': '#000080', 'maroon': '#800000', 'gray': '#808080', 'grey': '#808080', 'silver': '#c0c0c0', 'orange': '#ffa500', 'purple': '#800080', 'brown': '#a52a2a', 'olive': '#808000', 'teal': '#008080', 'tan': '#d2b48c', 'peru': '#cd853f', 'snow': '#fffafa', 'azure': '#f0ffff', 'ivory': '#fffff0', 'khaki': '#f0e68c', 'coral': '#ff7f50', 'crimson': '#dc143c', 'lime': '#00ff00', 'pink': '#ffc0cb', 'plum': '#dda0dd', 'sienna': '#a0522d', 'tomato': '#ff6347', 'wheat': '#f5deb3', 'beige': '#f5f5dc', 'bisque': '#ffe4c4', 'indigo': '#4b0082', 'linen': '#faf0e6', 'orchid': '#da70d6', 'salmon': '#fa8072', 'violet': '#ee82ee', 'aqua': '#00ffff', 'cyan': '#00ffff', 'fuchsia': '#ff00ff'}
# mended: Belize had its white disc up and to the left of the wreath, and a little small (Dave saw it, and sent a picture of the right flag)
MEND = {'bz': [('<circle cx="414.43" cy="301.623" fill="#fff" r="210"/>', '<circle cx="431.7" cy="314.19" fill="#fff" r="218.75"/>')]}
odd = []


def rules(text):
    found = {}
    for names, body in re.findall(r'([^{}]+)\{([^}]*)\}', text):
        for name in names.split(','):
            found.setdefault(name.strip().lstrip('.'), {}).update(declared(body))
    return found


def declared(text):
    return {part.split(':', 1)[0].strip(): part.split(':', 1)[1].strip() for part in text.split(';') if ':' in part}


TOKEN = re.compile(r'[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?')
MANY = {'m': 2, 'l': 2, 'h': 1, 'v': 1, 'c': 6, 's': 4, 'q': 4, 't': 2, 'a': 7, 'z': 0}


def tight(path, places):
    """The same path with fewer decimals: every point is rounded from where it truly is, so that small steps do not add up to a shift."""
    at, found = 0, []
    while at < len(path):  # the two flags of an arc may be written without a space, so an arc is read number by number
        spot = TOKEN.search(path, at)
        if not spot: break
        word = spot.group(); at = spot.end()
        if word.isalpha(): found.append([word, []]); continue
        have = found[-1][1]
        if found[-1][0] in 'aA' and len(have) % 7 in (3, 4): word = word.lstrip('+')[0]; at = spot.start() + 1
        have.append(float(word))
    out, x, y, sx, sy, px, py, was, qx, qy = [], 0, 0, 0, 0, 0, 0, '', 0, 0

    def num(value):
        text = ('%.' + str(places) + 'f') % value
        if '.' in text: text = text.rstrip('0').rstrip('.')
        text = re.sub(r'^(-?)0\.', r'\1.', text); return '0' if text in ('', '-', '-0') else text

    for name, values in found:
        kind, own = name.lower(), name.islower(); step = MANY[kind]
        for start in range(0, len(values), step) if step else [0]:
            part = values[start:start + step]
            if step and len(part) < step: raise ValueError('short path')
            if kind == 'z': out.append(('z', [])); x, y, px, py = sx, sy, qx, qy; continue
            now = 'l' if kind == 'm' and start else kind
            if kind == 'h': points = [(part[0] + (x if own else 0), y)]
            elif kind == 'v': points = [(x, part[0] + (y if own else 0))]
            elif kind == 'a': points = [(part[5] + (x if own else 0), part[6] + (y if own else 0))]
            else: points = [(part[nth] + (x if own else 0), part[nth + 1] + (y if own else 0)) for nth in range(0, step, 2)]
            steps = [(num(one - px), num(two - py)) for one, two in points]
            if kind == 'h': out.append(('h', [steps[0][0]])); steps[-1] = (steps[0][0], '0')
            elif kind == 'v': out.append(('v', [steps[0][1]])); steps[-1] = ('0', steps[0][1])
            elif kind == 'a': out.append(('a', ['%.6g' % one for one in part[:3]] + [str(int(one)) for one in part[3:5]] + list(steps[0])))
            else: out.append((now, [one for pair in steps for one in pair]))
            x, y = points[-1]; px, py = px + float(steps[-1][0]), py + float(steps[-1][1])
            if kind == 'm' and not start: sx, sy, qx, qy = x, y, px, py
    text, last = '', ''
    for name, values in out:
        if name != last or name in 'mz': text += name; fresh = True
        else: fresh = False
        for value in values:
            text += value if fresh or value[0] == '-' else ' ' + value; fresh = False
        last = name
    return 'M' + text[1:] if text[:1] == 'm' else text


def grow(text):
    """How much a transform enlarges."""
    size = 1.0
    for name, body in re.findall(r'(\w+)\(([^)]*)\)', text or ''):
        have = [float(one) for one in re.split(r'[ ,]+', body.strip()) if one]
        if name == 'scale': size *= abs(have[0] * have[-1]) ** .5
        if name == 'matrix': size *= abs(have[0] * have[3] - have[1] * have[2]) ** .5
    return size


def convert(code, path):
    text = open(path, encoding='utf-8').read()
    for old, new in MEND.get(code, []):
        assert text.count(old) == 1, code; text = text.replace(old, new)
    root = Tree.fromstring(text); local = lambda tag: tag.split('}')[-1]; css = {}
    for node in root.iter():
        if local(node.tag) == 'style': css.update(rules(node.text or ''))
    size = [float(re.sub(r'px$', '', root.get(key) or '0')) for key in ('width', 'height')]
    box = [float(one) for one in re.split(r'[ ,]+', root.get('viewBox').strip())] if root.get('viewBox') else [0, 0] + size
    if all(size) and abs(size[0] / size[1] - box[2] / box[3]) > .012: odd.append('%s: box %s, size %s, %s' % (code, box, size, root.get('preserveAspectRatio')))

    def write(node, top=False, size=1.0, named=False):
        tag = local(node.tag)
        if tag in ('style', 'title', 'desc', 'metadata'): return ''
        if tag not in ('svg', 'g', 'defs', 'path', 'use', 'clipPath', 'circle', 'ellipse', 'rect', 'line', 'polygon', 'polyline', 'linearGradient', 'radialGradient', 'stop'): odd.append('%s: <%s>' % (code, tag)); return ''
        have = {local(key): value for key, value in node.attrib.items()}
        for name in (have.get('class') or '').split(): have.update(css.get(name, {}))
        have.update(declared(have.get('style') or ''))
        if top: have = {key: value for key, value in have.items() if key not in ('width', 'height', 'x', 'y', 'id')}
        if tag == 'use' and (have.get('x') or have.get('y')): have['transform'] = ((have.get('transform') or '') + ' translate(%s %s)' % (have.pop('x', '0'), have.pop('y', '0'))).strip()
        have = {key: value for key, value in have.items() if value not in ('NaN', 'null')}
        if tag == 'rect': have.update({key: '%g' % (box[2 + nth] * float(have[key][:-1]) / 100) for nth, key in enumerate(('width', 'height')) if have.get(key, '').endswith('%')})
        if tag == 'use': have.pop('width', None); have.pop('height', None)
        kin = node
        while tag.endswith('Gradient') and local(kin.tag) == tag or tag.endswith('Gradient') and kin is not node:  # a gradient that takes its colours or its place from another one
            link = {local(key): value for key, value in kin.attrib.items()}.get('href')
            if not link: break
            kin = next(one for one in root.iter() if one.get('id') == link[1:])
            for key, value in kin.attrib.items(): have.setdefault(local(key), value)
            if len(node) == 0: node = Tree.Element(node.tag, node.attrib); node.extend(list(kin))
        if tag.endswith('Gradient'): have.pop('href', None)
        if tag == 'stop' and have.get('stop-opacity', '1') != '1': odd.append('%s: stop-opacity %s' % (code, have['stop-opacity']))
        if tag == 'stop' and have.get('offset', '').endswith('%'): have['offset'] = '%g' % (float(have['offset'][:-1]) / 100)
        if have.get('clip-rule') == 'evenodd': have['fill-rule'] = 'evenodd'
        size *= grow(have.get('transform')); named = named or tag == 'defs' or bool(have.get('id'))
        # a round shape as a path, so that it stays right when a flag is stretched into the shape of its country
        if tag in ('circle', 'ellipse'):
            wide, tall = [float(have.pop(key, None) or have.get('r') or 0) for key in ('rx', 'ry')]; have.pop('r', None); x, y = [float(have.pop(key, None) or 0) for key in ('cx', 'cy')]; tag = 'path'
            have['d'] = 'M%g %ga%g %g 0 1 0 %g 0a%g %g 0 1 0 %g 0z' % (x - wide, y, wide, tall, 2 * wide, wide, tall, -2 * wide)
        out = []
        for key in KEEP:
            value = have.get(key)
            if value is None: continue
            value = re.sub(r'\s+', ' ', value.strip())
            if key == 'd' and not named: short = tight(value, max(0, math.ceil(-math.log10(box[2] / 9000 / size)))); value = short if len(short) < len(value) else value
            if key in ('fill', 'stroke', 'stop-color'):
                value = NAMED.get(value.lower(), value); value = have.get('color', '#000000') if value == 'currentColor' else value
                mix = re.fullmatch(r'rgb\((\d+), ?(\d+), ?(\d+)\)', value); value = '#%02x%02x%02x' % tuple(map(int, mix.groups())) if mix else value
                if not re.fullmatch(r'#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?|none|url\(#[\w-]+\)', value): odd.append('%s: colour %s' % (code, value))
            if key == 'id': value = code + '-' + value
            if value.startswith('url(#'): value = value.replace('url(#', 'url(#%s-' % code)
            if key in ('stroke-width', 'x', 'y', 'width', 'height'): value = re.sub(r'px$', '', value)
            out.append('%s="%s"' % (key, value))
        link = have.get('href')
        if link: out.append('href="#%s-%s"' % (code, link[1:]))
        kids = ''.join(write(kid, False, size, named) for kid in node); name = 'g' if tag == 'svg' else tag
        return '<%s%s' % (name, (' ' + ' '.join(out)) if out else '') + ('>%s</%s>' % (kids, name) if kids or name in ('g', 'defs') else '/>')

    if code == 'qa': box = [0, 0, 75, 75 * 11 / 28]  # its drawing is stretched to 28 by 11
    neat = lambda value: int(value) if value == int(value) else round(value, 4)
    body = write(root, True)
    if code == 'qa': body = '<g transform="scale(1 %.5f)">%s</g>' % (box[3] / 18, body)
    return [neat(one) for one in box] + [body]


def main(folder, target, title='FLAGDATA'):
    flags = {}
    if title == 'STATEDATA':  # Washington, D.C., by its law: of 10 parts of the height, stars in the upper 3, then bars of 2 with 1 between them, and 2 below
        star = lambda x: 'M' + 'L'.join('%.3f %.3f' % (x + (1 if nth % 2 == 0 else .382) * math.sin(nth * math.pi / 5), 1.6 - (1 if nth % 2 == 0 else .382) * math.cos(nth * math.pi / 5)) for nth in range(10)) + 'Z'
        flags['us-dc'] = [0, 0, 19, 10, '<g><path fill="#ffffff" d="M0 0h19v10H0z"/><path fill="#c8102e" d="M0 3h19v2H0zM0 6h19v2H0z%s"/></g>' % ''.join(star(x) for x in (4.75, 9.5, 14.25))]
    for name in sorted(os.listdir(folder)):
        code = name[:-4]
        if name.endswith('.svg') and code not in SAME: flags[code] = convert(code, os.path.join(folder, name))
    text = json.dumps(flags, separators=(',', ':')); assert text.isascii(); packed = base64.b64encode(zlib.compress(text.encode('ascii'), 9)).decode('ascii')
    with open(target, 'w', encoding='utf-8', newline='\n') as out: out.write("    /* Flags of the world, packed with zlib and base64 by tools/flags/make_flags.py: { two letters: [left, top, width, height, shapes] } */\n    // i18n-skip-start\n    const %s = { size: %d, z: '%s' };\n    // i18n-skip-end\n" % (title, len(text), packed))
    print(len(flags), 'flags,', len(text), 'letters, packed', len(packed)); print('\n'.join(odd))


main(*sys.argv[1:])
