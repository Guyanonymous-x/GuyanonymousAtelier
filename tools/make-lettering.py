"""Turns the letters of a free font into outlines for the big lettering of the word posters: python tools/make-lettering.py <Rubik-Bold.ttf>
Writes src/js/lettering.js. Rubik is by Hubert and Fischer and the Rubik project authors, SIL Open Font License 1.1."""
import io
import json
import os
import struct
import sys

SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?&-+’‘“”…:/()éèêàâçñáíóúüœÉ'
data = open(sys.argv[1], 'rb').read()
tables = {data[12 + at * 16:16 + at * 16].decode(): struct.unpack('>II', data[20 + at * 16:28 + at * 16]) for at in range(struct.unpack('>H', data[4:6])[0])}
start = {name: place[0] for name, place in tables.items()}


def read(form, at):
    return struct.unpack('>' + form, data[at:at + struct.calcsize('>' + form)])


unit, long_loca = read('H', start['head'] + 18)[0], read('h', start['head'] + 50)[0]
wide_count = read('H', start['hhea'] + 34)[0]
glyph_of = {}
for at in range(read('H', start['cmap'] + 2)[0]):
    kind, code, offset = read('HHI', start['cmap'] + 4 + at * 8)
    table = start['cmap'] + offset
    if read('H', table)[0] == 4:
        half = read('H', table + 6)[0] // 2
        for part in range(half):
            end, first = read('H', table + 14 + part * 2)[0], read('H', table + 16 + half * 2 + part * 2)[0]
            delta, here = read('h', table + 16 + half * 4 + part * 2)[0], table + 16 + half * 6 + part * 2
            span = read('H', here)[0]
            for sign in SIGNS:
                if first <= ord(sign) <= end:
                    glyph = (ord(sign) + delta) % 65536 if not span else read('H', here + span + (ord(sign) - first) * 2)[0]
                    glyph_of[sign] = glyph
        break


def outline(glyph):
    form = 'I' if long_loca else 'H'
    size = 4 if long_loca else 2
    one, two = [value * (1 if long_loca else 2) for value in read(form * 2, start['loca'] + glyph * size)]
    if one == two:
        return []
    at = start['glyf'] + one
    count = read('h', at)[0]
    at += 10
    if count < 0:
        rings, more = [], True
        while more:
            flags, other = read('HH', at)
            at += 4
            move = read('hh', at) if flags & 1 else read('bb', at)
            at += 4 if flags & 1 else 2
            scale = 1.0
            assert flags & 2, 'part placed by points'
            if flags & 8:
                scale = read('h', at)[0] / 16384
                at += 2
            assert not flags & 0xC0, 'part turned'
            rings += [[(x * scale + move[0], y * scale + move[1], on) for x, y, on in ring] for ring in outline(other)]
            more = flags & 32
        return rings
    ends = read('H' * count, at)
    at += count * 2
    at += 2 + read('H', at)[0]
    many, flags = ends[-1] + 1, []
    while len(flags) < many:
        flag = data[at]
        at += 1
        flags.append(flag)
        if flag & 8:
            flags += [flag] * data[at]
            at += 1
    axes = []
    for short, same in ((2, 16), (4, 32)):
        value, row = 0, []
        for flag in flags:
            if flag & short:
                value += data[at] if flag & same else -data[at]
                at += 1
            elif not flag & same:
                value += read('h', at)[0]
                at += 2
            row.append(value)
        axes.append(row)
    points = [(x, y, flag & 1) for x, y, flag in zip(axes[0], axes[1], flags)]
    rings, first = [], 0
    for end in ends:
        rings.append(points[first:end + 1])
        first = end + 1
    return rings


def path(rings):
    out = []
    num = lambda value: str(round(value * 1000 / unit))
    for ring in rings:
        full = []
        for at, point in enumerate(ring):   # a point on the line between two bends
            before = ring[at - 1]
            if not before[2] and not point[2]:
                full.append(((before[0] + point[0]) / 2, (before[1] + point[1]) / 2, 1))
            full.append(point)
        while not full[0][2]:
            full.append(full.pop(0))
        text, at = 'M%s %s' % (num(full[0][0]), num(-full[0][1])), 1
        full.append(full[0])
        while at < len(full):
            if full[at][2]:
                text += 'L%s %s' % (num(full[at][0]), num(-full[at][1]))
                at += 1
            else:
                text += 'Q%s %s %s %s' % (num(full[at][0]), num(-full[at][1]), num(full[at + 1][0]), num(-full[at + 1][1]))
                at += 2
        out.append(text + 'Z')
    return ''.join(out)


letters = {}
for sign in SIGNS:
    glyph = glyph_of[sign]
    letters[sign] = [round(read('H', start['hmtx'] + min(glyph, wide_count - 1) * 4)[0] * 1000 / unit), path(outline(glyph))]
text = ('    // Big lettering for the word posters: outlines of Rubik Bold (SIL Open Font License 1.1, github.com/googlefonts/rubik). Made by tools/make-lettering.py.\n'
        '    // letter: [how wide, outline], 1000 to the size of the type, the baseline at 0\n    // i18n-skip-start\n    const LETTERING = '
        + json.dumps(letters, ensure_ascii=False, separators=(',', ':')) + ';\n    // i18n-skip-end\n')
io.open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'js', 'lettering.js'), 'w', encoding='utf-8', newline='\n').write(text)
print(len(letters), 'letters', len(text), 'bytes')
