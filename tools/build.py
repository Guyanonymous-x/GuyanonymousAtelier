"""Build the single-file Atelier app from src/ into Releases/V<N>/Guyanonymous_Atelier_v<N>.html.

    python tools/build.py          offline build: inlines src/css/tailwind.css (no internet needed)
    python tools/build.py --dev    development build: loads the Tailwind CDN instead, used once
                                   to regenerate src/css/tailwind.css after markup changes

Concatenation order matters: later files use names defined by earlier ones.
"""
import io
import os
import sys

VERSION = '4'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
JS_ORDER = [
    'core.js',
    'platonic.part.js',
    ('const PATTERNS = [\n', 'sacred.part.js', '\n    ];\n'),
    'islamic.js',
    'plates.js',
    'render.js',
    'perspective.js',
    'generators.js',
    'lissajous.js',
    'gen-ext.js',
    'gen-labs.js',
    'gen-patterns.js',
    'plates-ext.js',
    'lessons.js',
    'paper.js',
    'tpl-grids.js',
    'tpl-science.js',
    'tpl-art-lines.js',
    'tpl-bracelets.js',
    'wordlists.js',
    'tpl-handwriting.js',
    'tpl-music-craft.js',
    'tpl-final.js',
    'tpl-braille.js', 'tpl-tactile.js', 'tpl-v4a.js', 'tpl-v4b.js', 'tpl-v4c.js',
    'export.js',
    'paper-export.js',
    'braille-export.js',
    'paper-ui.js',
    'loop.js',
    'ui.js',
]


def read(*parts):
    with io.open(os.path.join(SRC, *parts), encoding='utf-8') as f:
        return f.read()


def main():
    dev = '--dev' in sys.argv
    out_dir = os.path.join(ROOT, 'Releases', 'V' + VERSION)
    base = 'Guyanonymous_Atelier_v' + VERSION
    out_name = base + ('-dev.html' if dev else '.html')
    head = [
        '<!DOCTYPE html>',
        '<html lang="en">',
        '<head>',
        '  <meta charset="UTF-8" />',
        '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        '  <title>Guy&#8217;s Atelier v4.0: sacred geometry, patterns, perspective, harmonics and printable templates</title>',
    ]
    if dev:
        head.append('  <script src="https://cdn.tailwindcss.com"></script>')
    else:
        tw = os.path.join(SRC, 'css', 'tailwind.css')
        if not os.path.exists(tw):
            sys.exit('src/css/tailwind.css is missing: run a --dev build and extract the CSS first.')
        head.append('  <style id="tailwind-css">\n' + read('css', 'tailwind.css') + '\n  </style>')
    head.append('  <style>\n' + read('css', 'atelier.css') + '\n  </style>')
    head.append('</head>')

    js = []
    for item in JS_ORDER:
        if isinstance(item, tuple):
            pre, name, post = item
            js.append(pre + read('js', name) + post)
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
