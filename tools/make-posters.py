"""Turns src/posters/say/*.json ("Say what you really mean") into src/js/saywell.js, and src/posters/idioms/*.json
with their pictures into src/js/idioms.js:   python tools/make-posters.py
Check the words first with tools/check-say.py, tools/check-more.py and tools/check-idioms.py. The big posters (src/posters/say-more and lists) go into src/js/bigwords.js. The place of an id in GROUPS gives its sheet number (from 1430): add new ones at the end only."""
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

# the big word posters: sheets from 1500 (one for each word, in the order of GROUPS), 1540 (many words together), 1545 (phrases), 1555 (A to Z): new ones at the end only
MORE = os.path.join(HERE, 'src', 'posters', 'say-more')
QUILTS = [
    ('tired-words', 'Tired Words, Fresh Words', ['Tired words,', 'fresh words'], 'nice good bad big small happy sad mad said went looked very'),
    ('more-tired-words', 'More Tired Words, More Fresh Words', ['Wake up', 'your words'], 'beautiful cool weird fun interesting hard easy important really a-lot scared tired'),
    ('small-words', 'Little Words That Work Too Hard', ['Little words that', 'work too hard'], 'walked got made put shows like thing-stuff i-think because and-then kind-of literally whatever its-not-fair i-cant'),
]
LISTS = [(1545, 'meeting-and-praise', 'Say It Another Way: Meeting and Praise'), (1546, 'hello-and-goodbye', 'Say It Another Way: Hello and Goodbye'), (1547, 'thanks-and-sorry', 'Say It Another Way: Thanks and Sorry'),
         (1548, 'asking-for-help', 'Say It Another Way: Asking for Help'), (1549, 'agreeing-and-disagreeing', 'Say It Another Way: Agreeing and Disagreeing'), (1550, 'hard-moments', 'Say It Another Way: Hard Moments'),
         (1555, 'kind-words', 'Kind Words to Tell Someone, A to Z'), (1556, 'feelings', 'Feelings, A to Z'), (1557, 'action-words', 'Action Words, A to Z'), (1558, 'story-people', 'People in a Story, A to Z'), (1559, 'sound-words', 'Sound Words, A to Z'),
         (1560, 'food-words', 'Food Words, A to Z'), (1561, 'weather-words', 'Weather Words, A to Z'), (1562, 'thinking-words', 'Thinking Words, A to Z'), (1563, 'team-words', 'Teamwork Words, A to Z')]
have = {name[:-5] for name in os.listdir(MORE)}
# the second word of a pair that was split (sheets from 1564, new ones at the end only); the first word keeps the sheet of the pair
SECOND = [(1564, 'pretty'), (1565, 'awesome'), (1566, 'stuff'), (1567, 'sort-of'), (1568, 'i-dont-care')]
big, titles = {}, {}
for name in [one for _, names in GROUPS for one in names.split()] + [one for _, one in SECOND]:
    if name not in have:
        print('not written yet: ' + name)
        continue
    data = json.load(io.open(os.path.join(MORE, name + '.json'), encoding='utf-8'))
    if 'all' in data:   # a list of its own, nothing from the poster file
        big[name] = [data['all'], data['lines'], data['tip'], data['ten'], 1]
        titles[name] = '%d Ways to Say “%s”' % (len(data['all']), data['word'])
        continue
    say = json.load(io.open(os.path.join(HERE, 'src', 'posters', 'say', name + '.json'), encoding='utf-8'))
    big[name] = [data['more'], data['lines'], data['tip'], data['ten']]
    many = len(data['more']) + sum(len(part['words']) for part in say['groups'])
    titles[name] = '%d Ways to Say %s' % (many, ' or '.join('“%s”' % one.strip() for one in say['word'].split(',')))
quilts = [[name, title, lines, names.split()] for name, title, lines, names in QUILTS if all(one in big for one in names.split())]
lists = []
for number, name, title in LISTS:
    path = os.path.join(HERE, 'src', 'posters', 'lists', name + '.json')
    if not os.path.exists(path):
        print('not written yet: ' + name)
        continue
    data = json.load(io.open(path, encoding='utf-8'))
    lists.append([number, name, data['kind'], title, data['title'], data['rows']])
pack = lambda thing: json.dumps(thing, ensure_ascii=False, separators=(',', ':'))
text = ('    // The words of the big word posters. Made by tools/make-posters.py from src/posters/say-more and src/posters/lists: change those files, not this one.\n'
        '    // BIGWORDS: id: [more words [word, grade, meaning], fifteen [word, sentence], tip, ten for the poster of many words, 1: these are all the words]. BIGSECOND: [sheet, id]. BIGQUILTS: [id, title, lettering, words]. BIGLISTS: [sheet, id, kind, title, lettering, rows]\n'
        '    // i18n-skip-start\n    const BIGWORDS = {\n' + ',\n'.join('%s:%s' % (pack(name), pack(row)) for name, row in big.items()) + '\n    };\n'
        '    const BIGSECOND = ' + pack(SECOND) + ';\n    const BIGTITLES = ' + pack(titles) + ';\n    const BIGQUILTS = [\n' + ',\n'.join(pack(row) for row in quilts) + '\n    ];\n    const BIGLISTS = [\n' + ',\n'.join(pack(row) for row in lists) + '\n    ];\n    // i18n-skip-end\n')
io.open(os.path.join(HERE, 'src', 'js', 'bigwords.js'), 'w', encoding='utf-8', newline='\n').write(text)
print('%d words with big posters, %d together, %d lists, %d letters' % (len(big), len(quilts), len(lists), len(text)))
