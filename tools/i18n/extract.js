// Collects the text the app shows, for translation.
// Usage: node tools/i18n/extract.js [--out=file.json]
// Reads the files that tools/build.py puts in the app (JS_ORDER) and src/body.part.html,
// and lists every string literal that reads as text (template strings with ${...} become {1}, {2}...).
// The self-test uses the same list to check that every string has its French and Spanish.
'use strict';
const fs = require('fs'), path = require('path');
const { lexStrings } = require('./lex.js');
const ROOT = process.env.ATELIER_ROOT || path.resolve(__dirname, '..', '..');
const SRC = path.join(ROOT, 'src');
const NOT_TEXT_FILES = new Set(['mapdata.js', 'mapdata-water.js', 'mapdata-extra.js', 'mapdata-names.js', 'vendor-d3geo.js', 'wordlists.js', 'i18n.js', 'thumbs.js']);

function jsFiles() {
  const py = fs.readFileSync(path.join(ROOT, 'tools', 'build.py'), 'utf8');
  const block = /JS_ORDER = \[([\s\S]*?)\n\]/.exec(py)[1];
  // '@v11-gen-' stands for every src/js/v11-gen-*.js, as in build.py
  const without = (process.env.WITHOUT || '').split(',').filter(Boolean).map(name => `mod-new-${name}.js`); // WITHOUT=trips,pets: new sections that are still being written
  const all = fs.readdirSync(path.join(SRC, 'js')).filter(f => f.endsWith('.js')).sort();
  return [...block.matchAll(/'(@[\w-]+|[\w.-]+\.js)'/g)].flatMap(m => (m[1][0] === '@' ? all.filter(f => f.startsWith(m[1].slice(1))) : [m[1]])).filter(f => !NOT_TEXT_FILES.has(f) && !without.includes(f) && (!/^mod-(ref|punct|new)-/.test(f) || fs.existsSync(path.join(SRC, 'js', f))));
}
const CODEY = /\b(brass-btn|px-|py-|pt-|pb-|pl-|pr-|text-(xs|sm|lg|xl|amber|stone|white)|bg-|border-|rounded|flex\b|grid-cols|w-\d|h-\d|gap-|items-|justify-|font-|hover:|mt-|mb-|ml-|mr-|p-\d|m-\d|hidden\b|absolute\b|relative\b|inset-|z-\d|opacity-)/;
function isText(s) {
  const t = s.replace(/\{\d+\}/g, ' ').replace(/<[^>]*>/g, ' ').trim();
  if (!/[A-Za-z]{2,}/.test(t)) return false;
  if (/^[a-z][\w-]*$/.test(t)) return false;                 // ids, keys, lowercase single words
  if (/^[a-z]+[A-Z]\w*$/.test(t)) return false;              // camelCase
  if (/^[A-Z0-9_]{2,}$/.test(t) && !/^[A-Z]{2,3}$/.test(t)) return false;
  if (/^#[0-9a-f]{3,8}$/i.test(t)) return false;
  if (/^([PLG]\.[\w.-]+|\d+)(\s+([PLG]\.[\w.-]+|\d+))*$/.test(t)) return false; // lists of library items (library.js)
  if (/^(kind|grade|use|theme):\w*$/.test(t)) return false;  // library tags
  if (/^[.#[][\w-]/.test(t) && /^[\w\s,.#=:"(){}[\]-]+$/.test(t) && !/[.!?:]$/.test(t)) return false; // CSS selectors
  if (CODEY.test(t) && !/[.!?:]$/.test(t)) return false;
  if (/\d(px|pt|em)\b/.test(t) && /serif|sans|Georgia|Helvetica|Arial|monospace/.test(t)) return false;
  if (/^(bold |italic |normal )*(\d+(\.\d+)?px )/.test(t)) return false;
  if (/^[MLCQZHVAmlcqzhva\d\s.,-]+$/.test(t)) return false;  // SVG path data
  if (/^(rgba?|hsla?|url|translate|rotate|scale|matrix)\(/.test(t)) return false;
  if (/^(application|image|text|font)\//.test(t)) return false;
  if (/^[\w-]+\.(js|json|pdf|svg|png|dxf|ai|brf|pef|html|txt|csv)$/i.test(t)) return false;
  if (!/\{\d+\}/.test(s) && /^[\w.-]+(,\s*[\w.-]+)+$/.test(t) && !/\s\w+\s/.test(t) && /[,]/.test(t) && !/[A-Z][a-z]/.test(t)) return false; // selector lists
  if (/^(input|select|button|div|span|canvas|svg|path|g|rect|circle|line)\b[\w\s,.#[\]=":-]*$/.test(t) && !/\s[a-z]+\s[a-z]+\s/.test(t)) return false;
  if (/^\[?[\w-]+="?[\w-]*"?\]?$/.test(t)) return false;
  if (/^(xmlns|http|https|data):/.test(t)) return false;
  if (/^\/[\w/]+\b/.test(t)) return false;
  if (/^(BT|ET|Tf|Td|Tj|re|cm|BDC|EMC|SECTION|ENTITIES|ENDSEC|POLYLINE|VERTEX|SEQEND|EOF|LAYER|TABLE|ENDTAB)\b/.test(t)) return false;
  if (/^\/(Type|Subtype|Font|BaseFont|Encoding|Length|Filter|OCG|Name)\b/.test(t)) return false;
  if (/^<</.test(t) || /^%PDF/.test(t)) return false;
  return true;
}
function htmlStrings(src) {
  const out = [];
  src = src.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '');
  for (const m of src.matchAll(/>([^<>]+)</g)) {
    const t = m[1].replace(/\s+/g, ' ').trim().replace(/&amp;/g, '&').replace(/&#8217;/g, '’').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (x, n) => String.fromCharCode(+n));
    if (t) out.push(t);
  }
  for (const m of src.matchAll(/\b(?:title|placeholder|aria-label|alt)="([^"]*)"/g)) out.push(m[1].replace(/&amp;/g, '&').replace(/&#8217;/g, '’'));
  return out;
}
// collect('mod-x.js'): the texts of that one file, also those that another file has too
function collect(only) {
  const map = new Map();
  const add = (s, f, line) => {
    s = s.replace(/\s+$/, '').replace(/^\s+/, '');
    if (!s || !isText(s)) return;
    if (!map.has(s)) map.set(s, { f, line });
  };
  for (const f of only ? [only] : jsFiles()) {
    let src = fs.readFileSync(path.join(SRC, 'js', f), 'utf8');
    // text already written in French or Spanish sits between i18n-skip markers (the defaults of the language copies)
    src = src.replace(/\/\/ i18n-skip-start[\s\S]*?\/\/ i18n-skip-end/g, x => x.replace(/[^\n]/g, ' '));
    // a sheet converted from a working model: in its code only the words handed to TX are text, and those listed for it
    const code = src.indexOf('// i18n-model-code');
    if (code >= 0) {
      const more = /\/\* i18n-words: (\[.*?\]) \*\//.exec(src); if (more) JSON.parse(more[1]).forEach(s => { if (!map.has(s)) map.set(s, { f, line: 0 }); });
      for (const r of lexStrings(src.slice(code))) if (r.at != null && src.slice(code + r.at - 3, code + r.at) === 'TX(' && /\p{L}/u.test(r.s)) { const s = r.s.trim(); if (s && !map.has(s)) map.set(s, { f, line: r.line }); }
      // and the ones inside a drawing's own text, which the reader above passes over; also every setting's label
      const plain = s => s.replace(/\\(n|.)/g, (m, c) => (c === 'n' ? '\n' : c)).trim();
      for (const m of src.slice(code).matchAll(/\bTX\('((?:[^'\\\n]|\\.)*)'/g)) { if (m[1].includes('\\u')) continue; const s = plain(m[1]); if (/\p{L}/u.test(s) && !map.has(s)) map.set(s, { f, line: 0 }); }
      for (const m of src.slice(0, code).matchAll(/\bp(?:Sel|Bool|Int|Num|Text)\('[^']*', '((?:[^'\\\n]|\\.)*)'/g)) { const s = plain(m[1]); if (/\p{L}{2}/u.test(s) && !map.has(s)) map.set(s, { f, line: 0 }); }
      src = src.slice(0, code);
    }
    for (const r of lexStrings(src)) {
      // HTML in a string: its text pieces count separately
      if (/<\/?[a-z][^>]*>/i.test(r.s)) { htmlStrings('>' + r.s + '<').forEach(t => add(t, f, r.line)); continue; }
      // a single word handed to TX('west') is text too, though it looks like a key
      if (r.at != null && src.slice(r.at - 3, r.at) === 'TX(' && /[A-Za-z]{2}/.test(r.s)) { const s = r.s.trim(); if (s && !map.has(s)) map.set(s, { f, line: r.line }); continue; }
      add(r.s, f, r.line);
    }
  }
  if (!only) htmlStrings(fs.readFileSync(path.join(SRC, 'body.part.html'), 'utf8')).forEach(t => add(t, 'body.part.html', 0));
  let ignore = [];
  try { ignore = JSON.parse(fs.readFileSync(path.join(SRC, 'i18n', 'ignore.json'), 'utf8')); } catch (e) { /* none */ }
  const ig = new Set(ignore);
  return [...map].filter(([s]) => !ig.has(s)).map(([s, o]) => ({ s, f: o.f, line: o.line }));
}
module.exports = { collect, isText };
if (require.main === module) {
  const list = collect();
  const out = (process.argv.find(a => a.startsWith('--out=')) || '').slice(6);
  if (out) fs.writeFileSync(out, JSON.stringify(list, null, 1));
  console.log(list.length, 'strings', list.reduce((n, x) => n + x.s.split(/\s+/).length, 0), 'words');
}
