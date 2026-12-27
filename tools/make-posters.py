"""Turns src/posters/say/*.json ("Say what you really mean") into src/js/saywell.js, and src/posters/idioms/*.json
with their pictures into src/js/idioms.js:   python tools/make-posters.py
Check the words first with tools/check-say.py and tools/check-idioms.py. The place of an id in GROUPS gives its sheet number (from 1430): add new ones at the end only."""
import io
import json
import os

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GROUPS = [
    ('D', 'good bad nice big small beautiful cool weird fun interesting hard easy important very really a-lot'),
    ('F', 'happy sad mad scared tired'),
    ('V', 'said went walked looked got made put shows'),
    ('P', 'like thing-stuff i-think because and-then kind-of literally whatever its-not-fair i-cant'),
]
rows, number = [], 1430
for group, names in GROUPS:
    for name in names.split():
        data = json.load(io.open(os.path.join(HERE, 'src', 'posters', 'say', name + '.json'), encoding='utf-8'))
        rows.append([number, name, group, data['title'], data['ask'], data['why'], data['keep'],
                     [[part['name'], [[one['w'], one['g'], one['m']] for one in part['words']]] for part in data['groups']],
                     [[one['g'], one['flat'], one['clear'], one['what']] for one in data['swap']],
                     [[one['g'], one['s'], one['a'], one.get('also', [])] for one in data['try']], data['talk']])
        number += 1
known = {name for _, names in GROUPS for name in names.split()}
extra = {name[:-5] for name in os.listdir(os.path.join(HERE, 'src', 'posters', 'say')) if name.endswith('.json')} - known
assert not extra, 'not in GROUPS: %s' % extra
text = ('    // The words of the posters "Say what you really mean". Made by tools/make-posters.py from src/posters/say: change those files, not this one.\n'
        '    // [sheet number, id, group, title, question, why, when to keep the word, [[group, [[word, grade, what it adds]]]], [[grade, flat, clear, what it adds]], [[grade, sentence with a gap, answer, other answers]], to talk about]\n'
        '    // i18n-skip-start\n    const SAYWELL = [\n' + ',\n'.join(json.dumps(row, ensure_ascii=False, separators=(',', ':')) for row in rows) + '\n    ];\n    // i18n-skip-end\n')
io.open(os.path.join(HERE, 'src', 'js', 'saywell.js'), 'w', encoding='utf-8', newline='\n').write(text)
print('%d posters, %d words, %d letters' % (len(rows), sum(len(part[1]) for row in rows for part in row[7]), len(text)))

THEMES = ('animals body food weather-and-nature sea-and-ships home-and-clothes sports-and-games work-and-tools money colours-and-numbers '
          'stage-music-and-books journeys-and-canada').split()  # sheets from 1480: new ones at the end only
rows, bare = [], []
for spot, name in enumerate(THEMES):
    path = os.path.join(HERE, 'src', 'posters', 'idioms', name + '.json')
    if not os.path.exists(path):
        print('not written yet: ' + name)
        continue
    data = json.load(io.open(path, encoding='utf-8'))
    drawn = os.path.join(HERE, 'src', 'posters', 'idioms', 'pics', name + '.json')
    pics = json.load(io.open(drawn, encoding='utf-8')) if os.path.exists(drawn) else {}
    bare += [one['i'] for one in data['idioms'] if one['i'] not in pics]
    rows.append([1480 + spot, name, data['title'], data['intro'],
                 [[one['i'], one['g'], one['means'], one['ex'], one['origin'], one['sure'], one.get('since', ''), one.get('myth', ''), one.get('also', ''),
                   pics.get(one['i'], '')] for one in sorted(data['idioms'], key=lambda one: one['g'])]])
text = ('    // English idioms. Made by tools/make-posters.py from src/posters/idioms (words) and src/posters/idioms/pics (pictures, 120 by 90): change those files, not this one.\n'
        '    // [sheet number, id, title, about, [[saying, grade, what it means, example, how it came to be, how sure (known, likely, unknown), since, a story that is wrong, also, picture]]]\n'
        '    // i18n-skip-start\n    const IDIOMS = [\n' + ',\n'.join(json.dumps(row, ensure_ascii=False, separators=(',', ':')) for row in rows) + '\n    ];\n    // i18n-skip-end\n')
io.open(os.path.join(HERE, 'src', 'js', 'idioms.js'), 'w', encoding='utf-8', newline='\n').write(text)
print('%d themes, %d idioms, %d without a picture, %d letters' % (len(rows), sum(len(row[4]) for row in rows), len(bare), len(text)))
