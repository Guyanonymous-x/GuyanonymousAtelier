"""Turns src/posters/say/*.json ("Say what you really mean") into src/js/saywell.js:   python tools/make-posters.py
Check the words first with tools/check-say.py. The place of an id in GROUPS gives its sheet number (from 1430): add new ones at the end only."""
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
