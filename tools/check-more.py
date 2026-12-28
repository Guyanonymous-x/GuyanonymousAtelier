"""Checks the words of the big word posters: python tools/check-more.py [ids]   (all of src/posters/say-more and src/posters/lists without ids)"""
import io
import json
import os
import re
import sys

BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'posters')
faults = []


def load(folder, name):
    return json.load(io.open(os.path.join(BASE, folder, name + '.json'), encoding='utf-8'))


def short(where, text, most):
    if len(text) > most:
        faults.append('%s: %d letters, at most %d: %s' % (where, len(text), most, text))


def signs(name, data):
    text = json.dumps(data, ensure_ascii=False)
    if re.search('[\u2014*|~]', text) or re.search('[^\u0000-\u00ff\u0152\u0153\u2018-\u201d\u2013\u2026]', text) or "'" in text or '\\"' in text:
        faults.append(name + ': a sign that may not be used (a long dash, a straight quotation mark or a rare letter)')


def there(folder):
    path = os.path.join(BASE, folder)
    return sorted(one[:-5] for one in os.listdir(path) if one.endswith('.json')) if os.path.isdir(path) else []


asked = sys.argv[1:]
PAIRS = [('beautiful', 'pretty'), ('cool', 'awesome'), ('thing-stuff', 'stuff'), ('kind-of', 'sort-of'), ('whatever', 'i-dont-care')]   # one poster file in say, two words with their own list
for name in [one for one in there('say-more') if not asked or one in asked]:
    data = load('say-more', name)
    if 'all' in data:   # a list that stands alone: nothing comes from the poster file
        data['more'], say = data['all'], {'word': data['word'], 'groups': []}
    else:
        say = load('say', name)
    old = {one['w'].lower(): one['m'] for group in say['groups'] for one in group['words']}
    new = [one[0].lower() for one in data['more']]
    every = set(old) | set(new)
    if data['id'] != name:
        faults.append(name + ': the id inside is ' + data['id'])
    twice = sorted({one for one in new if new.count(one) > 1 or one in old})
    if twice:
        faults.append(name + ': there already: ' + ', '.join(twice))
    if len(every) not in (50, 75, 100):
        faults.append('%s: %d different words with the poster, wanted 50, 75 or 100' % (name, len(every)))
    if any(one in [part.strip().lower() for part in say['word'].split(',')] for one in new):
        faults.append(name + ': the tired word itself is in the list')
    for word, grade, means in data['more']:
        short(name + ' ' + word, means, 60)
        short(name + ' word', word, 30)
        if not isinstance(grade, int) or not 0 <= grade <= 12:
            faults.append('%s %s: a grade is not 0 to 12' % (name, word))
        if re.search(r'\b' + re.escape(word.lower()) + r'\b', means.lower()):
            faults.append('%s: "%s" is explained with itself' % (name, word))
        if means[:1].isupper() and means[:2] not in ('I ', 'I’') or means.endswith('.'):
            faults.append('%s %s: a meaning starts small and has no full stop: %s' % (name, word, means))
    if len(data['lines']) != 15 or len({one[0].lower() for one in data['lines']}) != 15:
        faults.append(name + ': not 15 different words with a sentence')
    for word, sentence in data['lines']:
        short(name + ' sentence ' + word, sentence, 56)
        short(name + ' sentence word', word, 22)
        if word.lower() not in every:
            faults.append('%s: %s has a sentence but is not in the list' % (name, word))
        if word.lower().rstrip('…. ') not in sentence.lower():
            faults.append('%s: the sentence is without its word %s: %s' % (name, word, sentence))
        if sentence[-1:] not in '.!?”':
            faults.append('%s: no end mark: %s' % (name, sentence))
    short(name + ' tip', data['tip'], 90)
    if len(data['ten']) != 10 or len(set(data['ten'])) != 10 or any(one.lower() not in every for one in data['ten']):
        faults.append(name + ': "ten" is not 10 different words of the list: ' + ', '.join(one for one in data['ten'] if one.lower() not in every))
    for one in data['ten']:
        short(name + ' ten', one, 14)
    signs(name, data)
    print('%s: %d and %d words, %d in all' % (name, len(old), len(new), len(every)))
for first, second in PAIRS:
    if (not asked or first in asked or second in asked) and second in there('say-more'):
        one, two = load('say-more', first), load('say-more', second)
        if 'all' not in one or 'all' not in two:
            faults.append('%s, %s: not both have a list of their own' % (first, second))
            continue
        words = [{row[0].lower() for row in data['all']} for data in (one, two)]
        both = words[0] & words[1]
        if len(both) > min(len(some) for some in words) / 2:
            faults.append('%s, %s: %d words in both lists, more than half' % (first, second, len(both)))
        if len({row[0].lower() for row in one['lines']} & {row[0].lower() for row in two['lines']}) > 5:
            faults.append('%s, %s: more than 5 of the 15 words are the same' % (first, second))
        if {row[1] for row in one['lines']} & {row[1] for row in two['lines']}:
            faults.append('%s, %s: a sentence is in both' % (first, second))
        if one['tip'] == two['tip']:
            faults.append('%s, %s: the same tip' % (first, second))
for name in [one for one in there('lists') if not asked or one in asked]:
    data = load('lists', name)
    if data['kind'] == 'alphabet':
        rows = data['rows']
        if [one[0] for one in rows] != list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'):
            faults.append(name + ': not A to Z once each')
        for letter, word, means in rows:
            if not word.lower().startswith(letter.lower()) and not (letter == 'X' and 'x' in word.lower()):
                faults.append('%s: %s does not start with %s' % (name, word, letter))
            short(name + ' word', word, 17)
            short(name + ' ' + word, means, 38)
    else:
        if len(data['rows']) != 4:
            faults.append(name + ': not four phrases')
        for phrase, relaxed, formal in data['rows']:
            short(name + ' phrase', phrase, 24)
            if len(relaxed) != 4 or len(formal) != 4:
                faults.append('%s: %s has not 4 and 4' % (name, phrase))
            for one in relaxed + formal:
                short(name + ' ' + phrase, one, 37)
                if one[-1:] not in '.!?…':
                    faults.append('%s: no end mark: %s' % (name, one))
    short(name + ' title 1', data['title'][0], 16)
    short(name + ' title 2', data['title'][1], 26)
    short(name + ' about', data['about'], 150)
    signs(name, data)
    print('%s: %s' % (name, data['kind']))
print('\n'.join(faults) if faults else 'no faults')
