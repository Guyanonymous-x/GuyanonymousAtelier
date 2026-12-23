"""Puts the sheets made by convert.js in the build order, the library, its tags and the grades, as tools/models/models.js says.

    python tools/models/wire.py        (safe to run again: it takes the model sheets out first)
"""
import io
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JS = os.path.join(ROOT, 'src', 'js')


def read(name):
    return io.open(os.path.join(ROOT, name), encoding='utf-8', newline='').read()


def write(name, text):
    io.open(os.path.join(ROOT, name), 'w', encoding='utf-8', newline='').write(text)


table = json.loads(subprocess.run(['node', '-p', 'JSON.stringify(require("./tools/models/models.js"))'], cwd=ROOT, capture_output=True, encoding='utf-8', check=True).stdout)
ready = {name: row for name, row in table.items() if os.path.exists(os.path.join(JS, 'mod-%s.js' % name))}
mine = {str(row['n']) for row in table.values()}

# the build order: before the French and Spanish copies of the sheets, which take the numbers after the last one
build = read('tools/build.py')
build = re.sub(r"    # the sheets made from working models\n(    'mod-[^\n]*\n)+", '', build)
files = ["'mod-%s.js'," % name for name in ready]
rows = '\n'.join('    ' + ' '.join(files[at:at + 6]) for at in range(0, len(files), 6))
place = build.rindex('\n', 0, build.index("'tpl-lang.js'")) + 1
build = build[:place] + '    # the sheets made from working models\n%s\n' % rows + build[place:]
write('tools/build.py', build)

library = read('src/js/library.js')
cut = library.index('const TAG_GROUPS')  # after this, '1012' is a grade and not a sheet
library, rest = library[:cut], library[cut:]
library = re.sub(r"'((?:[\w.#-]+ )*[\w.#-]+)'", lambda hit: "'%s'" % ' '.join(word for word in hit.group(1).split(' ') if word not in mine) if any(word in mine for word in hit.group(1).split(' ')) else hit.group(0), library)


def add(text, start, pattern, number):
    hit = re.search(pattern, text[start:])
    if not hit:
        raise SystemExit('no place for %s: %s' % (number, pattern))
    if number in hit.group(1).split():
        return text
    end = start + hit.end(1)
    return text[:end] + (' ' if hit.group(1).strip() else '') + number + text[end:]


for name, row in ready.items():
    number = str(row['n'])
    library = add(library, 0, r"\['%s', '\w+', '([^']*)'\]" % re.escape(row['group']), number)
    if row.get('kind'):
        library = add(library, library.index('const KIND_OF = {'), r"\n      %s: '([^']*)'" % row['kind'], number)
    for tag in row['tags'].split():
        library = add(library, library.index('const TAGGED = {'), r"\n      %s: '([^']*)'" % tag, number)
write('src/js/library.js', library + rest)

grades = read('src/js/grades.js')
ids = {name: row.get('id', name) for name, row in table.items()}
for name in table:
    grades = re.sub(r',"%s":\[[^\]]*\]' % re.escape(ids[name]), '', grades)
for name, row in ready.items():
    if row['grades']:
        grades = grades.replace('"consent-g1012":["1012"]', '"consent-g1012":["1012"],"%s":%s' % (ids[name], json.dumps(row['grades'].split(), separators=(',', ':'))), 1)
write('src/js/grades.js', grades)
print('%d of %d sheets placed' % (len(ready), len(table)))
