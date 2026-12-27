"""Checks the words of the "Say what you really mean" posters: python tools/check-say.py [ids]   (all of src/posters/say without ids)"""
import io
import json
import os
import re
import sys

FOLDER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'posters', 'say')
faults, names = [], sys.argv[1:] or sorted(name[:-5] for name in os.listdir(FOLDER) if name.endswith('.json'))


def short(where, text, most):
    if len(text) > most:
        faults.append('%s: %d letters, at most %d: %s' % (where, len(text), most, text))


for name in names:
    data = json.load(io.open(os.path.join(FOLDER, name + '.json'), encoding='utf-8'))
    words = [one for group in data['groups'] for one in group['words']]
    known = {one['w'].lower() for one in words}
    grades = [one['g'] for part in (words, data['swap'], data['try']) for one in part]
    if data['id'] != name:
        faults.append(name + ': the id inside is ' + data['id'])
    for part, least, most in (('groups', 4, 6), ('swap', 6, 8), ('try', 10, 12), ('talk', 2, 3)):
        if not least <= len(data[part]) <= most:
            faults.append('%s: %d in %s, wanted %d to %d' % (name, len(data[part]), part, least, most))
    if not 24 <= len(words) <= 40 or len(known) != len(words):
        faults.append('%s: %d words, %d different' % (name, len(words), len(known)))
    if sum(one['g'] <= 2 for one in words) < 8:
        faults.append(name + ': fewer than 8 words for grade 2 and below')
    if any(not isinstance(grade, int) or not 0 <= grade <= 12 for grade in grades):
        faults.append(name + ': a grade is not 0 to 12')
    short(name + ' ask', data['ask'], 45)
    short(name + ' why', data['why'], 170)
    short(name + ' keep', data['keep'], 170)
    for group in data['groups']:
        short(name + ' group', group['name'], 26)
        if not 4 <= len(group['words']) <= 8:
            faults.append('%s: %d words in the group %s' % (name, len(group['words']), group['name']))
    for one in words:
        short(name + ' ' + one['w'], one['m'], 60)
    for one in data['try']:
        if one['s'].count('___') != 1:
            faults.append(name + ': not one gap: ' + one['s'])
        if one['a'].lower() not in known:
            faults.append('%s: the answer %s is not on the poster' % (name, one['a']))
    text = json.dumps(data, ensure_ascii=False)
    if re.search('[\u2014*|~]', text) or re.search('[^\u0000-\u00ff\u0152\u0153\u2018-\u201d\u2013\u2026]', text) or "'" in text or '\\"' in text:
        faults.append(name + ': a sign that may not be used (a long dash, a straight quotation mark or a rare letter)')
    print('%s: %d words, %d swaps, %d gaps, grades %d to %d' % (name, len(words), len(data['swap']), len(data['try']), min(grades), max(grades)))
print('\n'.join(faults) if faults else 'no faults')
