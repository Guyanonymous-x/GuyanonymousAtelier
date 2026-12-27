"""Checks the words of the idiom posters: python tools/check-idioms.py [themes]   (all of src/posters/idioms without themes)"""
import io
import json
import os
import re
import sys

FOLDER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'posters', 'idioms')
MOST = {'means': 110, 'ex': 140, 'picture': 110, 'origin': 260, 'myth': 200, 'since': 24, 'also': 50, 'i': 48}
every = sorted(name[:-5] for name in os.listdir(FOLDER) if name.endswith('.json'))
faults, names, homes = [], sys.argv[1:] or every, {}
for name in every:
    for one in json.load(io.open(os.path.join(FOLDER, name + '.json'), encoding='utf-8'))['idioms']:
        homes.setdefault(one['i'].lower(), []).append(name)
for name in names:
    data = json.load(io.open(os.path.join(FOLDER, name + '.json'), encoding='utf-8'))
    idioms = data['idioms']
    if data['id'] != name:
        faults.append(name + ': the id inside is ' + data['id'])
    if len(data['title']) > 40 or len(data['intro']) > 330:
        faults.append(name + ': the title (40) or the intro (330) is too long')
    if not 14 <= len(idioms) <= 16 or sum(one['g'] <= 2 for one in idioms) < 4 or sum(one['g'] >= 7 for one in idioms) < 3:
        faults.append(name + ': wanted 14 to 16 idioms, 4 for grade 2 and below, 3 for grade 7 and up')
    for one in idioms:
        for key in ('i', 'g', 'means', 'ex', 'picture', 'origin', 'sure', 'sources'):
            if one.get(key) in (None, '', []):
                faults.append('%s, %s: no %s' % (name, one.get('i'), key))
        for key, most in MOST.items():
            if len(one.get(key) or '') > most:
                faults.append('%s, %s: %s has %d letters, at most %d' % (name, one['i'], key, len(one[key]), most))
        if one['sure'] not in ('known', 'likely', 'unknown') or not 0 <= one['g'] <= 12 or len(one['sources']) < 2:
            faults.append('%s, %s: sure, g, or fewer than two sources' % (name, one['i']))
        if len(homes[one['i'].lower()]) > 1:
            faults.append('%s is in %s' % (one['i'], ' and '.join(homes[one['i'].lower()])))
    text = json.dumps(data, ensure_ascii=False)
    if re.search('[\u2014*|~]', text) or re.search('[^\u0000-\u00ff\u0152\u0153\u2018-\u201d\u2013\u2026]', text) or "'" in text or '\\"' in text:
        faults.append(name + ': a sign that may not be used (a long dash, a straight quotation mark or a rare letter)')
    print('%s: %d idioms; %s' % (name, len(idioms), ', '.join('%s %d' % (kind, sum(one['sure'] == kind for one in idioms)) for kind in ('known', 'likely', 'unknown'))))
print('\n'.join(faults) if faults else 'no faults')
