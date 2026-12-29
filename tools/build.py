"""Build the single-file Atelier app from src/ into Releases/V<N>/Guyanonymous_Atelier_v<N>.html.

    python tools/build.py          offline build: inlines src/css/tailwind.css (no internet needed)
    python tools/build.py --dev    development build: loads the Tailwind CDN instead, used once
                                   to regenerate src/css/tailwind.css after markup changes

Concatenation order matters: later files use names defined by earlier ones.
"""
import io
import os
import re
import sys

VERSION = '12'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')

# The full licence notice of the bundled third-party code (MIT asks for it in every copy)
TAILWIND_NOTICE = '''  <!--
  Third-party code in this file: Tailwind CSS v3.4.17 (generated stylesheet), https://tailwindcss.com

  MIT License

  Copyright (c) Tailwind Labs, Inc.

  Permission is hereby granted, free of charge, to any person obtaining a copy
  of this software and associated documentation files (the "Software"), to deal
  in the Software without restriction, including without limitation the rights
  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
  copies of the Software, and to permit persons to whom the Software is
  furnished to do so, subject to the following conditions:

  The above copyright notice and this permission notice shall be included in all
  copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
  SOFTWARE.
  -->'''
JS_ORDER = [
    'store.js',    # V8.1: the forget-on-close switch swaps the store before anything reads it
    'i18n.js',     # languages: T() and the tables from src/i18n/*.json (see i18n_data below)
    'core.js',
    'platonic.part.js',
    ('const PATTERNS = [\n', 'sacred.part.js', '\n    ];\n'),
    'islamic.js',
    'plates.js',
    'render.js',
    'perspective.js',
    'generators.js',
    'lissajous.js',
    'controls.js',  # V11: basic and advanced settings, each with its explanation
    'gen-ext.js',
    'gen-labs.js',
    'gen-patterns.js',
    'v11-base.js',  # V11: effects, the pointer on the drawing, tool buttons: where the new tools plug in
    '@v11-gen-',  # every src/js/v11-gen-*.js: generators, one file per tool
    'plates-ext.js',
    'lessons.js',
    'paper.js',
    'tpl-grids.js',
    'tpl-science.js',
    'tpl-art-lines.js',
    'tpl-bracelets.js',
    'wordbook.js', 'wordcoll.js', 'spellpat.js',  # the word collections, and the ready-made word lists taken from them
    'wordmix.js',  # before wordlists.js: a mix of collections and dictionary as word list
    'wordlists.js',
    'lists.js',
    'tpl-handwriting.js',
    'tpl-music-craft.js',
    'tpl-final.js',
    'tpl-braille-lang.js', 'tpl-braille.js', 'tpl-tactile.js', 'tpl-v4a.js', 'tpl-v4b.js', 'tpl-v4c.js', 'tpl-figure.js', 'tpl-sphere.js', 'tpl-abcpics.js', 'tpl-kit10.js', 'pictures.js', 'tpl-model10.js', 'tpl-indigenous10.js', 'tpl-seats10.js', 'tpl-cert10.js', 'tpl-class.js', 'tpl-spelling.js', 'tpl-spellbook.js', 'tpl-strips.js', 'tpl-organizers.js', 'tpl-maths2.js', 'tpl-bodymap.js', 'vendor-d3geo.js', 'mapdata.js', 'mapdata-water.js', 'mapdata-extra.js', 'mapdata-names.js', 'tpl-maps.js', 'tpl-teach5.js', 'tpl-stories.js', 'tpl-metric.js', 'tpl-tips.js', 'tpl-metric2.js', 'tpl-rulers.js', 'tpl-uscust.js', 'tpl-uscust2.js', 'tpl-manip.js', 'tpl-teachm.js', 'tpl-teachl.js', 'tpl-teachs.js', 'tpl-algo.js', 'tpl-logic.js', 'tpl-sudoku.js', 'tpl-puzplay.js', 'tpl-langdata.js', 'tpl-count.js', 'tpl-fallacy.js', 'tpl-worldpat.js', 'tpl-mathpat.js', 'tpl-colouring.js', 'tpl-illusions.js',
    # the sheets made from working models
    'mod-alphabet-strokes.js', 'mod-arrow-coding.js', 'mod-artist-statement.js', 'mod-artist-study.js', 'mod-backstage-lists.js', 'mod-binary-pages.js',
    'mod-birthday-chart.js', 'mod-breathing-shapes.js', 'mod-career-sort.js', 'mod-circuit-cards.js', 'mod-class-agreement.js', 'mod-class-election.js',
    'mod-colour-wheel-lessons.js', 'mod-communication-boards.js', 'mod-compass-rose.js', 'mod-court-diagrams.js', 'mod-craft-pricing.js', 'mod-cutting-practice.js',
    'mod-cycle-wheels.js', 'mod-design-your-own.js', 'mod-display-letters.js', 'mod-doing-my-job.js', 'mod-dot-pages.js', 'mod-egg-hatching-art.js',
    'mod-emergency-card.js', 'mod-fingering-charts.js', 'mod-first-readers.js', 'mod-first-then-board.js', 'mod-folding-solids.js', 'mod-french-braille.js',
    'mod-gift-wrap-bag.js', 'mod-greeting-cards.js', 'mod-habitat-lessons.js', 'mod-health-record.js', 'mod-healthy-habits.js', 'mod-household-set.js',
    'mod-impossible-figures.js', 'mod-improv-cards.js', 'mod-instrument-families.js', 'mod-invoice-maker.js', 'mod-keyboard-chart.js', 'mod-kindness-calendar.js',
    'mod-knit-to-size.js', 'mod-label-it.js', 'mod-line-lessons.js', 'mod-logic-gates.js', 'mod-mask-maker.js', 'mod-match-and-sort.js',
    'mod-math-practice.js', 'mod-measurement-booklet.js', 'mod-model-alphabets.js', 'mod-monthly-budget.js', 'mod-moving-shapes.js', 'mod-music-today.js',
    'mod-my-story-maker.js', 'mod-neighbourhood-kit.js', 'mod-new-school-cards.js', 'mod-news-check.js', 'mod-note-naming.js', 'mod-novel-study.js',
    'mod-online-safety.js', 'mod-party-cards.js', 'mod-pay-statement.js', 'mod-piano-pvc-pipe.js', 'mod-picture-cards.js', 'mod-piece-puzzle.js',
    'mod-plate-and-day.js', 'mod-principles-list.js', 'mod-problem-size.js', 'mod-puppet-stage.js', 'mod-readers-theatre.js', 'mod-reading-record.js',
    'mod-reading-strips.js', 'mod-resume-practice.js', 'mod-rhyme-cards.js', 'mod-rhythm-cards.js', 'mod-runners.js', 'mod-scales-intervals.js',
    'mod-season-set.js', 'mod-secret-codes.js', 'mod-self-portrait-speech.js', 'mod-sewing-patterns.js', 'mod-sewing-practice.js', 'mod-shading-practice.js',
    'mod-shape-measure.js', 'mod-short-passages.js', 'mod-solar-scale.js', 'mod-solving-conflict.js', 'mod-sorting-keys.js', 'mod-star-and-sketchbook.js',
    'mod-story-problems.js', 'mod-tape-measure.js', 'mod-team-logo-contest.js', 'mod-thanksgiving-turkey.js', 'mod-timeline-cards.js', 'mod-topic-words.js',
    'mod-touch-games.js', 'mod-tournament-draw.js', 'mod-trait-lists.js', 'mod-unit-price.js', 'mod-verb-practice.js', 'mod-who-does-what.js',
    'mod-work-logs.js', 'mod-work-safety.js', 'mod-worry-page.js', 'mod-year-unit-plan.js', 'mod-yoga-cards.js', 'mod-puzzle-makers.js',
    'mod-letter-writing.js', 'mod-research-notes.js', 'mod-moving-machines.js', 'mod-board-game-rules.js', 'mod-hack-your-brain.js', 'mod-graphing-practice.js',
    'mod-ref-support-basics.js', 'mod-ref-mental-health.js', 'mod-ref-learning-and-development.js', 'mod-ref-physical-and-senses.js', 'mod-ref-long-term-illness.js', 'mod-ref-medicines.js',
    'mod-ref-conversions.js', 'mod-ref-formulas.js', 'mod-ref-formulas-life.js', 'mod-ref-algorithms.js', 'mod-ref-playground-games.js', 'mod-ref-quick-games.js',
    'mod-ref-team-building.js', 'mod-ref-behaviour-activities.js', 'mod-ref-life-skills.js',
    'tpl-lang.js', 'tpl-crafts.js', 'tpl-crafts2.js', 'tpl-crafts3.js', 'tpl-crafts4.js', 'tpl-crafts5.js', 'tpl-crafts6.js', 'tpl-crafts7.js', 'tpl-crafts8.js', 'tpl-crafts9.js', 'tpl-crafts9b.js', 'tpl-homeschool.js', 'tpl-lessons10.js', 'tpl-class10.js', 'tpl-feelings10.js', 'tpl-boxes10.js', 'tpl-calendar10.js', 'tpl-time10.js', 'tpl-matching10.js', 'tpl-picstrips.js',
    'tpl-ref11.js',  # V10.1: the reference sheets written as plain content; one that is not there yet is left out
    'mod-ref-first-aid.js', 'mod-ref-emergency-calls.js', 'mod-ref-allergens.js', 'mod-ref-childhood-illnesses.js', 'mod-ref-medical-words.js', 'mod-ref-vitamins.js',
    'mod-ref-medicine-food.js', 'mod-ref-poisonous.js', 'mod-ref-weather-safety.js', 'mod-ref-emergency-kit.js', 'mod-ref-child-development.js', 'mod-ref-reading-levels.js',
    'mod-ref-support-plan-terms.js', 'mod-ref-classroom-changes.js', 'mod-ref-parent-meetings.js', 'mod-ref-report-comments.js', 'mod-ref-question-starters.js', 'mod-ref-grouping.js',
    'mod-ref-brain-breaks.js', 'mod-ref-warning-signs.js', 'mod-ref-grammar.js', 'mod-ref-confused-words.js', 'mod-ref-word-parts.js', 'mod-ref-phrases.js',
    'mod-ref-first-signs.js', 'mod-ref-signal-codes.js', 'mod-ref-proof-marks.js', 'mod-ref-letter-phrases.js', 'mod-ref-figures-of-speech.js', 'mod-ref-citing.js',
    'mod-ref-food-safety.js', 'mod-ref-substitutions.js', 'mod-ref-knots.js', 'mod-ref-tools.js', 'mod-ref-home-repairs.js',
    'mod-ref-car-basics.js', 'mod-ref-seasonal-jobs.js', 'mod-ref-sewing.js', 'mod-ref-electricity.js', 'mod-ref-child-rights.js', 'mod-ref-government.js',
    'mod-ref-paperwork.js', 'mod-ref-scams.js', 'mod-ref-holidays.js', 'mod-ref-countries.js', 'mod-ref-clouds.js', 'mod-ref-rocks.js',
    'mod-ref-tracks.js', 'mod-ref-night-sky.js',
    'mod-ref-identity-told.js', 'mod-ref-safe-classroom.js', 'mod-ref-no-approval.js', 'mod-ref-student-help-now.js', 'mod-ref-identity-links.js', 'mod-ref-sogi-links.js',  # V11.3: student identity
    'mod-punct-marks.js', 'mod-punct-ends.js', 'mod-punct-commas.js', 'mod-punct-oxford.js', 'mod-punct-apostrophe.js', 'mod-punct-quotes.js', 'mod-punct-colons.js', 'mod-punct-dashes.js', 'mod-punct-brackets.js', 'mod-punct-voice.js', 'mod-punct-rare.js', 'mod-punct-gone.js', 'mod-punct-modern.js',
    'wordparts.js', 'mod-wordbook.js', 'saywell.js', 'mod-saywell.js', 'idioms.js', 'mod-idioms.js', 'lettering.js', 'wordposters.js', 'bigwords.js', 'mod-wordposters.js', 'mod-wordparts.js',  # words: collections and dictionary  # punctuation, step by step
    'export.js',
    'make.js',  # V11: the drawing as lines, faces and offsets in mm, for everything that is made from it
    'make-ui.js', 'make-tile.js',  # V11: the dialog Make real things and its tabs
    '@v11-ui-',  # every src/js/v11-ui-*.js: effects, tabs of the Make window, dialogs, one file per tool
    'forms.js',  # V10: PDFs to fill in on screen
    'paper-export.js',
    'braille-export.js',
    'upgrade.js',  # V10: old links, files and favourites open the sheet or generator that replaced theirs
    'about.js', 'page10.js', 'examples.js',  # V10: instructions, captions with their sources, the smallest text size
    'twins.js',  # V10: near twins among the sheets, linked in the panel
    # V11.8: new sections, sheets 1672 to 1757
    'mod-new-science.js', 'mod-new-cooking.js', 'mod-new-trips.js', 'mod-new-parties.js', 'mod-new-pets.js', 'mod-new-own.js', 'mod-new-canada.js', 'mod-new-older.js', 'mod-new-debate.js', 'mod-new-escape.js', 'mod-new-manners.js', 'mod-new-sciposters.js', 'mod-new-letterstories.js', 'mod-songs.js', 'mod-bingo.js', 'mod-gifts.js', 'mod-schedule.js', 'mod-pride-flags.js', 'flagdata.js', 'statedata.js', 'northdata.js', 'mod-world-flags.js',
    'mod-own-form.js',  # V11.8: sheet 1669, make your own form
    'grades.js',  # after every module that makes sheets
    'mod-my-words.js', 'practise.js',  # V11.8: your own word collection, and practice on screen
    'mod-own-pictures.js',  # V11.8: stencil maker (1760) and a photo to make (1761)
    'glasspat.js', 'mod-glass-patterns.js',  # V12.3: stained glass patterns, ready to cut (1840); glasspat.js is made by tools/make-glass-patterns.py
    'library.js', 'arrange.js',  # V10: the one list: every item's home, kind and tags
    'doors.js',
    'favs.js', 'packs.js',  # V10: a folder of favourites as one PDF, and ready packs
    'screen.js', 'notes.js',
    'class-forms.js',  # V11.8: a form once for each student
    'paper-ui.js', 'sheet-pages.js', 'sheet-web.js',  # sheets shown as web pages
    'thumbs.js', 'inside.js',  # V12.0: the small pictures of src/thumbs (see thumbs_data) and what is inside a card
    'library-ui.js', 'find-me.js',  # V11.8: find me something to do
    'whatsnew.js',  # V11.9: what is new in each version, with links
    'outputs.js',  # the bar of output types: grey what cannot work with the page that is open
    'folder.js',  # V11.5: saving by itself to a folder the person chooses, page by page or section by section
    'install.js',  # V11.8: keep the app on the device, for use without internet
    'notice.js',  # V10: the notice to accept at each opening
    'loop.js',
    'ui.js',
    'v41.js',
    'v50.js',
    'v80.js',
]


def read(*parts):
    with io.open(os.path.join(SRC, *parts), encoding='utf-8') as f:
        return f.read()


def i18n_data():
    """The translation tables, src/i18n/fr.json and es.json (English text -> translation), as one JS constant."""
    import json
    data = {}
    for lang in ('fr', 'es'):
        p = os.path.join(SRC, 'i18n', lang + '.json')
        if os.path.exists(p):
            with io.open(p, encoding='utf-8') as f:
                data[lang] = json.load(f)
        # V6.1: more tables in src/i18n/parts/<name>.<lang>.json (one per new template file, so several writers never
        # edit the same file); an entry there never replaces one in the main table
        pdir = os.path.join(SRC, 'i18n', 'parts')
        if os.path.isdir(pdir):
            for fn in sorted(os.listdir(pdir)):
                if fn.endswith('.' + lang + '.json'):
                    with io.open(os.path.join(pdir, fn), encoding='utf-8') as f:
                        for k, v in json.load(f).items():
                            data.setdefault(lang, {}).setdefault(k, v)
    return '    const I18N_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n'


def thumbs_data():
    """The small pictures of the library's cards, src/thumbs/<key>.webp (tools/make-thumbs.js), each with the number of pages of its sheet."""
    import base64
    import json
    folder = os.path.join(SRC, 'thumbs')
    with io.open(os.path.join(folder, 'pages.json'), encoding='utf-8') as f:
        pages = json.load(f)
    data = {}
    for name in sorted(os.listdir(folder)):
        if name.endswith('.webp'):
            with open(os.path.join(folder, name), 'rb') as f:
                data[name[:-5]] = [base64.b64encode(f.read()).decode('ascii'), pages.get(name[:-5], 0)]
    return "    const THUMBS = " + json.dumps(data, separators=(',', ':')) + ";\n"


def main():
    dev = '--dev' in sys.argv
    # The version number stands in five places: they must agree (v11.2 was nearly published with v11.1 in its heading)
    seen = {}
    for name, pattern in ((('src', 'js', 'core.js'), r"APP_VERSION = '([\d.]+)'"), (('src', 'body.part.html'), r'tracking-normal">v([\d.]+)</span>'), (('tools', 'build.py'), r'<title>Guy&#8217;s Atelier v([\d.]+):'), (('index.html',), r"Guy's Atelier v([\d.]+)(?=[<…])"), (('README.md',), r"\A# Guy's Atelier v([\d.]+)")):
        with io.open(os.path.join(ROOT, *name), encoding='utf-8') as f:
            seen['/'.join(name)] = sorted(set(re.findall(pattern, f.read()))) or ['none found']
    if len({tuple(found) for found in seen.values()}) > 1 or any(len(found) > 1 for found in seen.values()):
        sys.exit('The version numbers do not agree: ' + ', '.join('%s %s' % (name, ' and '.join(found)) for name, found in seen.items()))
    # What's new begins with the version that is being built
    with io.open(os.path.join(ROOT, 'src', 'js', 'whatsnew.js'), encoding='utf-8') as news:
        first = re.search(r"NEWS = \[\s*\['([\d.]+)'", news.read()).group(1)
    if [first] != seen['src/js/core.js']:
        sys.exit("What's new (src/js/whatsnew.js) begins with v%s, the app is v%s" % (first, seen['src/js/core.js'][0]))
    # Commands that an older iPad (Safari 15, as in many schools) cannot read: a look back in a pattern even leaves the whole app blank
    too_new = re.compile(r"\(\?<[=!]|\.to(?:Sorted|Reversed|Spliced)\(|\bstructuredClone\(|\b(?:Object|Map)\.groupBy\(|\.(?:values|keys|entries)\(\)\.(?:map|filter|some|every|find|toArray|flatMap|reduce|forEach)\(")
    for folder, _, names in os.walk(os.path.join(ROOT, 'src', 'js')):
        for name in names:
            if name.endswith('.js'):
                with io.open(os.path.join(folder, name), encoding='utf-8') as f:
                    found = too_new.search(f.read())
                if found:
                    sys.exit('Too new for an older iPad: %s in %s' % (found.group(0), name))
    out_dir = os.path.join(ROOT, 'Releases', 'V' + VERSION)
    base = 'Guyanonymous_Atelier_v' + VERSION
    out_name = base + ('-dev.html' if dev else '.html')
    out_arg = [a for a in sys.argv if a.startswith('--out=')]
    if out_arg:
        out_name = out_arg[0][6:]   # another file name in the same folder (helpers building at the same time)
    head = [
        '<!DOCTYPE html>',
        '<html lang="en">',
        '<head>',
        '  <meta charset="UTF-8" />',
        '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        '  <title>Guy&#8217;s Atelier v12.3: sacred geometry, patterns, perspective, harmonics and printable templates</title>',
    ]
    # Guy's Atelier's own licence travels inside the one-file app, since the licence asks that it go with every copy
    with io.open(os.path.join(ROOT, 'LICENSE.md'), encoding='utf-8') as f:
        lic = f.read().strip()
    if '--' in lic:
        sys.exit('LICENSE.md contains "--", which cannot go inside an HTML comment.')
    head.append('  <!--\n' + '\n'.join(('  ' + l) if l else '' for l in lic.split('\n')) + '\n  -->')
    if dev:
        head.append('  <script src="https://cdn.tailwindcss.com"></script>')
    else:
        tw = os.path.join(SRC, 'css', 'tailwind.css')
        if not os.path.exists(tw):
            sys.exit('src/css/tailwind.css is missing: run a --dev build and extract the CSS first.')
        head.append(TAILWIND_NOTICE)
        head.append('  <style id="tailwind-css">\n' + read('css', 'tailwind.css') + '\n  </style>')
    head.append('  <style>\n' + read('css', 'atelier.css') + '\n  </style>')
    head.append('</head>')

    js = []
    # --sheet=allergens (or a,b): of the reference sheets only these, so that one that is still being written cannot break the page
    alone = [arg[8:].split(',') for arg in sys.argv if arg.startswith('--sheet=')]
    sheets = JS_ORDER[JS_ORDER.index('tpl-ref11.js') + 1:]
    order = []
    for item in JS_ORDER:
        if isinstance(item, str) and item.startswith('@'):
            order += sorted(name for name in os.listdir(os.path.join(SRC, 'js')) if name.startswith(item[1:]) and name.endswith('.js'))
        else:
            order.append(item)
    without = [arg[10:].split(',') for arg in sys.argv if arg.startswith('--without=')]  # --without=trips,pets: new sections that another helper is still writing
    for item in order:
        if without and isinstance(item, str) and item.startswith('mod-new-') and item[8:-3] in without[0]:
            continue
        if alone and isinstance(item, str) and item.startswith('mod-ref-') and item in sheets and item[8:-3] not in alone[0]:
            continue
        if isinstance(item, str) and item.startswith(('mod-ref-', 'mod-punct-', 'mod-new-', 'mod-songs')) and not os.path.exists(os.path.join(SRC, 'js', item)):
            print('not there yet:', item) if '--say' in sys.argv else None
            continue
        if isinstance(item, tuple):
            pre, name, post = item
            js.append(pre + read('js', name) + post)
        elif item == 'thumbs.js':
            js.append(thumbs_data())
        elif item == 'i18n.js':
            js.append(i18n_data() + read('js', item))
        else:
            js.append(read('js', item))
    body = read('body.part.html').rstrip()
    if body.endswith('</html>'):
        body = body[: -len('</html>')].rstrip()
    if body.endswith('</body>'):
        body = body[: -len('</body>')].rstrip()
    html = '\n'.join(head) + '\n' + body + '\n  <script>\n' + '\n'.join(js) + '\n  </script>\n</body>\n</html>\n'
    os.makedirs(out_dir, exist_ok=True)
    with io.open(os.path.join(out_dir, out_name), 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    print('wrote', os.path.join('Releases', 'V' + VERSION, out_name), len(html.encode('utf-8')), 'bytes')
    # Run the self-test on what was just built (skip with --no-test)
    if '--no-test' not in sys.argv:
        import subprocess, shutil
        node = shutil.which('node')
        if not node:
            print('node not found: self-test skipped')
        else:
            r = subprocess.run([node, os.path.join(ROOT, 'tools', 'test.js'), os.path.join(out_dir, out_name)], capture_output=True, text=True, encoding='utf-8')
            tail = (r.stdout or '').strip().splitlines()[-1:] or ['']
            print('self-test:', tail[0])
            if r.returncode != 0:
                print(r.stdout[-3000:], r.stderr[-2000:])
                sys.exit('self-test FAILED')


if __name__ == '__main__':
    main()
