"""Makes src/js/wordbook.js, the words of the section "Words: collections and dictionary", from src/words/*.json.

Each file is one collection: id, title, shelf, intro, tiers {starter, stretch, expert, treasure}; each word: w, pos, def, ex, say, note and,
if the usual grade of its tier does not fit, g: the lowest grade it is for (0 is kindergarten). adult: true marks a word about sex, drugs or violence:
"Probably Not for the Classroom" (Dave, 27 December 2026); such a word is left out of the page unless somebody chooses to show it. src/words/order.json gives each id its sheet number.
"fullOnly": true at the top of a file: the whole collection is only in the full version, never in anything for school. On one word it does the same for that word.
Run: python tools/make-wordbook.py            (checks everything, then writes)
     python tools/make-wordbook.py --check phobias dinosaurs     (only checks these collections and shows their grades; writes nothing)
"""
import io
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORDS = os.path.join(HERE, 'src', 'words')
USUAL = {'starter': 0, 'stretch': 3, 'expert': 7, 'treasure': 7}
SHELVES = {'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'}


def read(name):
    with io.open(os.path.join(WORDS, name), encoding='utf-8') as source:
        return json.load(source)


def curly(text):
    text = re.sub(r'(^|[\s(\[\u2018-])"', '\\1\u201c', text).replace('"', '\u201d')
    return re.sub(r"(^|[\s(\[\u201c])'(?=\w)(?!(?:tis|twas|em|til|cause)\b)", '\\1\u2018', text).replace("'", '\u2019')


def main():
    only = sys.argv[2:] if '--check' in sys.argv else None
    order, faults, books, total = read('order.json'), [], [], 0
    files = {name[:-5]: name for name in os.listdir(WORDS) if name.endswith('.json') and name != 'order.json'}
    if only:  # a check of the named files only; a new collection gets its number when it is finished
        order = {ident: order.get(ident, -at) for at, ident in enumerate(only)}
    for ident in sorted(set(order if not only else only) - set(files)):
        faults.append('%s: no file in src/words' % ident)
    if not only and set(files) - set(order):
        print('left out, not in order.json yet: ' + ', '.join(sorted(set(files) - set(order))))
    if len(set(order.values())) != len(order):
        faults.append('order.json: a sheet number is used twice')
    for ident, number in sorted(order.items(), key=lambda item: item[1]):
        if ident not in files or only is not None and ident not in only:
            continue
        data, rows, seen = read(files[ident]), [], set()
        if data['id'] != ident:
            faults.append('%s: the id inside is %s' % (ident, data['id']))
        if data['shelf'] not in SHELVES:
            faults.append('%s: no shelf %s' % (ident, data['shelf']))
        for tier, usual in USUAL.items():
            for one in data['tiers'].get(tier, []):
                word, grade = one['w'], one.get('g', usual)
                key = (word.lower(), one['def'])
                if word.lower() in seen and key in seen:
                    faults.append('%s: %s is there twice' % (ident, word))
                seen.update([word.lower(), key])
                if not one.get('def') or not one.get('ex'):
                    faults.append('%s: %s has no meaning or no sentence' % (ident, word))
                if not isinstance(grade, int) or not 0 <= grade <= 12:
                    faults.append('%s: %s has grade %s' % (ident, word, grade))
                text = ' '.join([word, one['def'], one.get('ex', ''), one.get('note', ''), one.get('say', '')])
                if re.search('[\u2014{}*|~]', text):
                    faults.append('%s: %s has a sign that may not be used' % (ident, word))
                if re.search('[^\u0000-\u00ff\u0152\u0153\u2018-\u201d\u2013\u2026]', text):
                    faults.append('%s: %s has a letter that a PDF cannot show: %s' % (ident, word, re.findall('[^\u0000-\u00ff\u0152\u0153\u2018-\u201d\u2013\u2026]', text)))
                rows.append([curly(word), one.get('pos', ''), one.get('say', ''), curly(one['def']), curly(one.get('ex', '')), curly(one.get('note', '')), grade, 1 if one.get('adult') else 2 if data.get('fullOnly') or one.get('fullOnly') else 0, tier])
        rows.sort(key=lambda row: (row[7], row[6]))
        total += len(rows)
        rare = [at for at, row in enumerate(rows) if row.pop() == 'treasure']
        books.append([number, ident, curly(data['title']), data['shelf'], curly(data['intro']), rows, rare])
        if only is not None:
            print('%s: %d words, no g on %d, probably not for the classroom %d; by grade: %s' % (ident, len(rows), sum('g' not in one for tier in USUAL for one in data['tiers'].get(tier, [])), sum(row[7] == 1 for row in rows), ' '.join('%d=%d' % (grade, sum(row[6] == grade for row in rows)) for grade in range(13))))
    if faults:
        print('\n'.join(faults[:60]))
        print('%d faults: nothing written' % len(faults))
        sys.exit(1)
    if only is not None:
        print('no faults')
        return
    lines = ',\n'.join(json.dumps(book, ensure_ascii=False, separators=(',', ':')) for book in books)
    text = ('    // The words of the section "Words: collections and dictionary". Made by tools/make-wordbook.py from src/words: change those files, not this one.\n'
            '    // [sheet number, id, title, shelf, about it, [[word, part of speech, how to say it, meaning, sentence, where it comes from, lowest grade, 1 = probably not for the classroom, 2 = no mark, but in a collection that is only in the full version]], places of the rare and old words in it]\n'
            '    // i18n-skip-start\n    const WORDBOOK = [\n' + lines + '\n    ];\n    // i18n-skip-end\n')
    with io.open(os.path.join(HERE, 'src', 'js', 'wordbook.js'), 'w', encoding='utf-8', newline='\n') as out:
        out.write(text)
    print('%d collections, %d entries, %d different words' % (len(books), total, len({row[0].lower() for book in books for row in book[5]})))


main()
