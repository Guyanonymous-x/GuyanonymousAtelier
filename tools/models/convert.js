// Turns the working models (web pages that draw in millimetres) into sheets of the Atelier: src/js/mod-<name>.js
//   node --expose-internals tools/models/convert.js <folder of the models> [name name ...]
// Changes made in src/js/mod-*.js after a sheet was converted (dates through K.dated, own words of a sheet) are not in the models:
// do not convert a finished sheet again; mend its mod-*.js.
// tools/models/models.js says which models are sheets, with their number, section and grades, and the small repairs each needs.
// The model's own drawing code is kept; its controls become settings, and its words are handed to TX for translation.
// Each one is then drawn twice, the second time with every translated word marked: both must give the same page, and any
// word without the mark is reported (it would stay in English). See src/js/tpl-model10.js for the other half.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const ROOT = path.resolve(__dirname, '..', '..'), SRC = path.join(ROOT, 'src', 'js');
const { isText } = require('../i18n/extract.js');
const TABLE = require('./models.js');
const dir = process.argv[2], only = process.argv.slice(3).filter(a => !a.startsWith('--')), show = process.argv.includes('--show');
// the converted sheet against the model as it was written: in English every page must be the same
function against(B, name, T) {
  const { rt, params, R } = B, asWritten = wrapOf(convertCode(R.scripts, name, Object.assign({}, T, { lang: 'en' }), new Set(), new Set(), B.ids), T), out = [];
  const mk = wrap => ({ id: name, panel: B.panel, code: vm.runInContext('(' + wrap + ')', rt, { filename: name }), params: params.map(p => Object.assign({}, p, { at: p.at || p.k })) }), was = mk(asWritten), is = mk(B.wrap);
  const D = Object.fromEntries(params.map(p => [p.k, p.def])), sets = [D]; params.forEach(p => { if (p.type === 'sel') p.options.forEach(o => { if (o[0] !== p.def) sets.push(Object.assign({}, D, { [p.k]: o[0] })); }); else if (p.type === 'bool') sets.push(Object.assign({}, D, { [p.k]: !p.def })); else if (p.type === 'num') sets.push(Object.assign({}, D, { [p.k]: p.max })); });
  const since = Date.now(); rt.spies.mark = false;
  for (const P of sets) {
    if (Date.now() - since > 12000 && out.done > 4) break; out.done = (out.done || 0) + 1; let one, two; const read = M => { rt.again(); return rt.MODEL10.run(M, P).pages.map(p => p.body).join('\n'); };
    try { one = read(was); two = read(is); } catch (e) { was.live = is.live = null; out.push('failed: ' + e.message); continue; }
    if (one !== two) { let at = 0; while (at < one.length && one[at] === two[at]) at++; const near = s => s.slice(Math.max(0, at - 90), at + 60).replace(/<[^>]*>/g, ' ').replace(/^[^<>]*>/, '').replace(/\s+/g, ' ').trim(); out.push(near(one) + ' => ' + near(two)); }
  }
  return out;
}

const MARK = '\u2060', KIT_NAMES = new Set(['PW', 'PH', 'LEFT', 'RIGHT', 'WIDE', 'MID', 'INK', 'GREY', 'PALE', 'find', 'num', 'pen', 'FACE', 'safe', 'wideOf', 'say', 'draw1', 'line', 'box', 'round', 'place', 'fitSize', 'lines', 'flow', 'Page', 'table', 'clock', 'chance']);

// ---- the runtime, with stand-ins for the rest of the app ----
function runtime() {
  const made = [], maths = {}; let roll = 1; Object.getOwnPropertyNames(Math).forEach(k => { maths[k] = Math[k]; }); maths.random = () => (roll = roll * 16807 % 2147483647) / 2147483647;
  const ctx = { again() { roll = 1; }, console, Math: maths, JSON, Object, Array, String, Number, Set, Map, Date, RegExp, Error, parseFloat, parseInt, isNaN, Intl, Symbol, structuredClone, TEMPLATES: made, spies: { mark: false, dual: new Set() } };
  const marked = t => t.split(/(\{\d+\})/).map(p => (/^\{\d+\}$/.test(p) ? p : p.replace(/[\p{L}]+/gu, w => w + MARK))).join('');
  ctx.fill = (s, a) => s.replace(/\{(\d+)\}/g, (m, i) => { if (i > a.length) return m; const v = a[i - 1] == null ? '' : String(a[i - 1]); return ctx.spies.mark && ctx.spies.dual.has(v) ? marked(v) : v; });
  ctx.TX = (s, ...a) => { s = String(s); const t = !ctx.spies.mark ? s : marked(s); return a.length ? ctx.fill(t, a) : t; };
  ctx.I18N = { get cur() { return ctx.spies.mark ? 'xx' : 'en'; }, get menu() { return ctx.spies.mark ? 'xx' : 'en'; }, has: s => ctx.spies.mark && ctx.spies.dual.has(s), mark: s => s, withNumbers: (how, fn) => fn() };
  ctx.pdfTextWidth = s => { let t = 0; for (const c of String(s)) t += c === MARK ? 0 : /[ilj.,'’|!:;]/.test(c) ? 260 : /[mwMW@—]/.test(c) ? 860 : /[A-Z0-9]/.test(c) ? 640 : c === ' ' ? 278 : 530; return t; };
  ctx.METRIC = new Proxy({}, { get: () => () => '' }); ctx.pSel = ctx.pBool = ctx.pInt = ctx.pText = ctx.pNum = () => ({}); ctx.TAU = 2 * Math.PI; ctx.DEG = Math.PI / 180; ctx.SK = {}; ctx.templateDefaults = t => Object.fromEntries(t.params.map(p => [p.k, p.def])); ctx.defTemplate = (n, id, name, cat, desc, params, draw, extra) => made.push(Object.assign({ n, id, name, cat, desc, params, draw }, extra));
  const names = t => (ctx.spies.mark ? marked(t) : t), old = Date.prototype.toLocaleDateString; ctx.Intl = Object.assign(Object.create(Intl), { DateTimeFormat: class { constructor(...a) { this.f = new Intl.DateTimeFormat(...a); } format(d) { return names(this.f.format(d)); } formatToParts(d) { return this.f.formatToParts(d); } } });
  ctx.Date = class extends Date { toLocaleDateString(...a) { return names(old.apply(this, a)); } };
  vm.createContext(ctx); const base = fs.readFileSync(path.join(SRC, 'tpl-lessons10.js'), 'utf8'), kit = base.slice(0, base.indexOf('    })();') + 11).replace('const KIT =', 'KIT =') + '\n' + fs.readFileSync(path.join(SRC, 'tpl-kit10.js'), 'utf8').replace('const SK =', 'SK ='), model = fs.readFileSync(path.join(SRC, 'tpl-model10.js'), 'utf8').replace('const MODEL10 =', 'MODEL10 =');
  vm.runInContext(kit + '\n' + model, ctx); return ctx;
}

// ---- the page of the model ----
const strip = s => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (m, k) => String.fromCharCode(k)).replace(/\s+/g, ' ').trim();
// the picture library is one file of its own: a model gets that copy, whatever copy it came with, and its sheet leaves it out
const PICS = (text => text.slice(text.indexOf('const PICTURES = ')).trimEnd())(fs.readFileSync(path.join(SRC, 'pictures.js'), 'utf8').replace(/\r\n/g, '\n'));
const withPics = html => { const at = html.indexOf('const PICTURES = (() => {'), end = at < 0 ? -1 : html.indexOf('\n})();', at); return end < 0 ? html : html.slice(0, at) + PICS + html.slice(end + 6); };
const leavePics = code => { if (!code.includes('const PICTURES = (() => {')) return code; if (code.split(PICS).length !== 2) throw new Error('the picture library was changed by the conversion'); return code.replace(PICS, () => ''); };
function readModel(name, T) {
  let html = withPics(fs.readFileSync(path.join(dir, name + '.html'), 'utf8').replace(/\r\n/g, '\n'));
  for (const [from, to] of T.fix || []) { if (html.split(from).length !== 2) throw new Error(`${name}: a repair fits ${html.split(from).length - 1} places: ${from.slice(0, 80)}`); html = html.replace(from, () => to); }
  // answer pages are known by their title, in the three languages
  html = html.split('answers\\b/i').join('(?:answers|réponses|respuestas)(?![\\p{L}])/iu').split('/^Answer/').join('/^(?:Answer|Réponse|Respuesta)/');
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  const start = html.indexOf('<div class="controls">'), end = html.indexOf('<main'); let panel = html.slice(start, end);
  return { h1: strip((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html) || [])[1] || name), p: strip((/<p[^>]*>([\s\S]*?)<\/p>/.exec(panel) || [])[1] || ''), panel, scripts };
}
// the panel as the runtime needs it: its controls and what holds them, with no words of its own
function bare(panel) {
  return panel.replace(/^<div class="controls">/, '').replace(/<h1[\s\S]*?<\/h1>|<button[\s\S]*?<\/button>|<span id="state"[\s\S]*?<\/span>/g, '').replace(/<option(?![^>]*\bvalue=)([^>]*)>([^<]*)/g, (m, a, s) => `<option value="${s.trim()}"${a}>`)
    .replace(/>([^<]+)(?=<)/g, '>').replace(/ (class="(cols|pair|row|controls|controls [^"]*)"|for="[^"]*"|aria-[\w-]+="[^"]*"|placeholder="[^"]*"|title="[^"]*"|style="[^"]*"|role="[^"]*"|label="[^"]*")/g, '').replace(/<(p|legend|small|b|strong|em|span)>\s*<\/\1>/g, '').replace(/\n\s*/g, '').replace(/(<\/?div>)+$/g, m => m).trim();
}

// ---- the model's code ----
const SKIP_CALL = new Set(['find', 'getElementById', 'querySelector', 'querySelectorAll', 'addEventListener', 'createElement', 'getAttribute', 'setAttribute', 'removeAttribute', 'hasAttribute', 'includes', 'indexOf', 'lastIndexOf', 'startsWith', 'endsWith', 'split', 'join', 'replace', 'replaceAll', 'match', 'matchAll', 'test', 'closest', 'matches', 'getContext', 'padStart', 'padEnd', 'localeCompare', 'has', 'get', 'toLocaleString', 'toLocaleDateString', 'on', 'val', 'int', 'typed', 'RegExp', 'TX', 'insertAdjacentHTML', 'normalize', 'getPropertyValue', 'raw']);
function walk(node, fn, trail) {
  if (!node || typeof node.type !== 'string') return; if (fn(node, trail) === false) return; const down = trail.concat(node);
  for (const k in node) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = node[k]; if (Array.isArray(v)) v.forEach(x => x && walk(x, fn, down)); else if (v && typeof v.type === 'string') walk(v, fn, down); }
}
const calleeName = c => (c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' && !c.computed ? c.property.name : '');
const MARKUP = /<\/?[a-zA-Z]|\/>/;
const q = s => '\'' + s.replace(/\\/g, '\\\\').replace(/'/g, '\\\'').replace(/\n/g, '\\n').replace(/\u00a0/g, '\\u00a0') + '\'';
function convertCode(code, name, T, words, dual, ids) {
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' }), edits = [], texts = new Set(), loose = new Set(), keyish = new Set(), keep = new Set([...(T.keep || []), ...dual]), force = words || new Set(); let entry = '', seeded = false, freshDoes = '';
  const cut = (a, b, s) => edits.push([a, b, s]);
  // the names of drawings and choices, however they are written: { fish() {} }, ART.fish = ..., 'hot dog': ...
  ast.body.forEach(st => walk(st, n => { if (n.type === 'Property' && !n.computed) keyish.add(String(n.key.name || n.key.value)); if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed) keyish.add(n.left.property.name); }, []));
  const listed = t => { const w = t.split(' '); return w.length > 2 && w.every(x => /^[a-z][\w-]*$/i.test(x) && keyish.has(x)); }; // 'apple pear corn': the names of drawings, to be split
  for (const st of ast.body) {
    const src = code.slice(st.start, st.end);
    if (st.type === 'VariableDeclaration' && st.declarations.every(d => d.id.type === 'Identifier' && KIT_NAMES.has(d.id.name))) { cut(st.start, st.end, ''); st.gone = true; continue; }
    if ((st.type === 'FunctionDeclaration' || st.type === 'ClassDeclaration') && KIT_NAMES.has(st.id.name) && st.start < 14000) { cut(st.start, st.end, ''); st.gone = true; continue; }
    if (st.type === 'FunctionDeclaration' && (st.id.name === 'draw' || (st.id.name === 'show' && entry !== 'draw'))) entry = st.id.name;
    if (st.type === 'VariableDeclaration' && st.declarations.some(d => d.id.name === 'seed')) seeded = true;
    // the model's own checks (window.recheck, window.ends) and its print button stay behind
    if (st.type === 'ExpressionStatement' && st.expression.type === 'AssignmentExpression' && /^window\.\w+$/.test(code.slice(st.expression.left.start, st.expression.left.end))) { const w = code.slice(st.expression.left.start + 7, st.expression.left.end); if (/^(recheck|ends|check\w*)$/.test(w) || !new RegExp('window\\.' + w + '\\b(?!\\s*=[^=])').test(code.replace(/window\.recheck=[\s\S]*$/, ''))) { cut(st.start, st.end, ''); st.gone = true; } }
    if (/^find\('(print|go)'\)\.onclick/.test(src)) { cut(st.start, st.end, ''); st.gone = true; }
    const f = /^find\('(fresh|again)'\)\.onclick\s*=\s*\(\)\s*=>\s*\{?([^]*)/.exec(src); if (f) { freshDoes = f[2]; cut(st.start, st.end, ''); st.gone = true; }
  }
  if (!entry) throw new Error('no draw() or show()');
  const live = ast.body.filter(s => !s.gone);
  const partOf = (node, parent, trail) => { // where a word is a key, a value to compare or an address, it is not text
    if (!parent) return true; const key = () => { if (typeof node.value === 'string') keyish.add(node.value.trim()); return true; };
    if (parent.type === 'BinaryExpression' && parent.operator !== '+') return key(); if (parent.type === 'SwitchCase' && parent.test === node) return key();
    if (parent.type === 'Property' && parent.key === node && !parent.computed) return key(); if (parent.type === 'MemberExpression' && (parent.property === node || parent.object === node)) return true;
    if (parent.type === 'CallExpression' && parent.callee !== node) { const c = calleeName(parent.callee); if (SKIP_CALL.has(c)) return key(); }
    if (parent.type === 'NewExpression' && calleeName(parent.callee) === 'RegExp') return true; if (parent.type === 'ExpressionStatement' && /^use /.test(node.value || '')) return true;
    if (parent.type === 'AssignmentExpression' && /\.(value|className|id|type|lang)$/.test(code.slice(parent.left.start, parent.left.end))) return true;
    if (ids.has(node.value) && !force.has(node.value) || (ids.has(node.value) && parent.type === 'ArrayExpression')) return true;
    return trail.some(t => t.type === 'TaggedTemplateExpression' || (t.type === 'CallExpression' && calleeName(t.callee) === 'raw') || /* a formula */ (t.type === 'VariableDeclarator' && t.id.name && (T.foreign || []).includes(t.id.name)) || (t.type === 'FunctionDeclaration' && (T.foreign || []).includes(t.id.name)));
  };
  const wanted = (s, plainOnly) => { // s: the text with {1} for what is filled in
    const t = s.trim(); if (T.lang === 'en' || keep.has(t) || (T.keys && new RegExp(T.keys, 'u').test(t)) || listed(t) || !/\p{L}/u.test(t.replace(/\{\d+\}/g, ''))) return false; if (force.has(t)) return true;
    if (/^(rotate|translate|scale|matrix|url|rgb|hsl)\(/.test(t) || /^[MLHVCSQTAZmlhvcsqtaz\d\s.,{}-]+$/.test(t) || MARKUP.test(t) || /["=]\{?\d|="/.test(t)) return false;
    if (plainOnly) return isText(t); const bareT = t.replace(/\{\d+\}/g, ' ').trim(); if (!/\p{L}{2,}/u.test(bareT) && !/^\{\d+\} ?\p{L}$/u.test(t)) return false;
    if (/^[\w-]*(\{\d+\}[\w-]*)+$/.test(t) && !/\s/.test(t) && !force.has(t)) return false; if (/^[.#]/.test(t)) return false; return isText(t) || /\s/.test(t) || isText(bareT);
  };
  const emit = (node, text, args) => { const lead = /^\s*/.exec(text)[0], tail = text.length > lead.length ? /\s*$/.exec(text)[0] : '', core = text.slice(lead.length, text.length - tail.length); texts.add(core); const call = `${/[\w$]/.test(code[node.start - 1] || '') ? ' ' : ''}TX(${q(core)}${args.map(a => ', ' + a).join('')})`; return lead || tail ? `(${lead ? q(lead) + ' + ' : ''}${call}${tail ? ' + ' + q(tail) : ''})` : call; };
  // rewritten source of a node: its own edits applied
  const rewrite = node => { const mine = []; visit(node, [{ type: 'ArrowFunctionExpression' }], mine); return apply(code.slice(node.start, node.end), mine, node.start); };
  const apply = (src, list, base) => { list.sort((a, b) => a[0] - b[0] || b[1] - a[1]); let out = '', at = base; for (const [a, b, s] of list) { if (a < at) continue; out += src.slice(at - base, a - base) + s; at = b; } return out + src.slice(at - base); };
  // a table written as one text, 'Sun|1391400|A star.' with a row on each line: each cell that is words is translated in its place
  const cells = (n, raw) => {
    const parts = raw.split(/([|\n])/); let any = false; const out = []; let run = '';
    parts.forEach(x => { const t = x.trim(); if (/^[|\n]$/.test(x) || !t) { run += x; return; } if (!keep.has(t) && !/^[\d\s.,:/+-]*$/.test(t) && (force.has(t) || wanted(t, true) || (/ /.test(t) && /\p{Ll}{3,}/u.test(t) && !listed(t) && wanted(t)))) { any = true; if (run) out.push(q(run)); run = ''; out.push(emit(n, x, []).trim()); } else { if (/\p{L}{2,}/u.test(t)) loose.add(t); run += x; } });
    if (run) out.push(q(run)); return any ? '(' + out.join(' + ') + ')' : null;
  };
  // the parts of a joined text; a sum with no text in it, 'page ' + (index + 1), stays one part
  const texty = n => (n.type === 'Literal' && typeof n.value === 'string') || n.type === 'TemplateLiteral' || (n.type === 'BinaryExpression' && n.operator === '+' && (texty(n.left) || texty(n.right)));
  const chain = n => (n.type === 'BinaryExpression' && n.operator === '+' && texty(n) ? chain(n.left).concat(chain(n.right)) : [n]);
  function visit(root, trail0, list) {
    walk(root, (n, trail) => {
      const parent = trail[trail.length - 1] || trail0[0];
      if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && !n.callee.computed && n.callee.property.name === 'split' && n.arguments.length === 1) {
        if (n.arguments[0].regex && n.arguments[0].regex.pattern === '\\s+') list.push([n.arguments[0].start, n.arguments[0].end, '/[ \\n\\t]+/']); // a fixed space of a translation is not a place to break a line
        const o = n.callee.object, by = n.arguments[0].value; if (o.type === 'Literal' && typeof o.value === 'string' && typeof by === 'string' && by) { const parts = o.value.split(by); if (parts.some(x => force.has(x.trim()) || (isText(x) && by !== ' '))) { list.push([n.start, n.end, '[' + parts.map(x => (wanted(x, true) || force.has(x.trim()) ? emit(n, x, []) : q(x))).join(', ') + ']']); return false; } }
      }
      if (n.type === 'Property' && !n.computed && n.key.type === 'Identifier') { loose.add(n.key.name); keyish.add(n.key.name); }
      // the first three letters of a month or a day are its short name, which other languages make in their own way
      if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && !n.callee.computed && n.callee.property.name === 'slice' && n.arguments.length === 2 && n.arguments[0].value === 0 && n.arguments[1].value === 3 && /MONTHS|WEEKDAYS|dayName|month\.name|^name$|^one$/.test(code.slice(n.callee.object.start, n.callee.object.end)) && /MONTHS=/.test(code)) { list.push([n.start, n.start, 'short10(']); list.push([n.callee.object.end, n.end, ')']); }
      if (n.type === 'CallExpression' && /^toLocale(Date|Time)?String$/.test(calleeName(n.callee)) && n.arguments[0]) list.push([n.arguments[0].start, n.arguments[0].end, 'locale10']);
      if (n.type === 'CallExpression' && /^(join|replaceAll)$/.test(calleeName(n.callee)) && n.arguments.length) { const last = n.arguments[n.arguments.length - 1], m = typeof last.value === 'string' && /^(,? )(and|or) $/.exec(last.value); if (m && T.lang !== 'en') { texts.add(m[2]); list.push([last.start, last.end, `' ' + TX('${m[2]}') + ' '`]); } }
      // a helper that breaks a line of words into rows gets the words in the page's language first
      if (/Function/.test(n.type) && n.body.type === 'BlockStatement' && n.params.some(p => p.type === 'Identifier' && p.name === 'words') && /\.split\(/.test(code.slice(n.start, n.end))) list.push([n.body.start + 1, n.body.start + 1, 'const say=typeof words===\'string\'?K.said:K.say;if(typeof words===\'string\')words=inLang(words);']);
      const flat = n.type === 'Literal' && typeof n.value === 'string' ? n.value : n.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis[0].value.cooked : '';
      if (T.book && /(^|\n)@[a-z]/.test(flat)) return false; // the book's own text is cut by the model
      if (/[|\n]/.test(flat.trim()) && !MARKUP.test(flat) && !(parent && parent.type === 'TaggedTemplateExpression') && !partOf(n, parent && parent.type === 'MemberExpression' && parent.object === n ? { type: 'x' } : parent, trail)) { const made = cells(n, flat); if (made) list.push([n.start, n.end, made]); return false; }
      if (n.type === 'Literal' && typeof n.value === 'string') { if (!partOf(n, parent, trail) && wanted(n.value, true)) list.push([n.start, n.end, emit(n, n.value, [])]); else if (/\p{L}{2,}/u.test(n.value) && !ids.has(n.value)) loose.add(n.value.trim()); return; }
      if (n.type === 'TemplateLiteral') {
        const raw = n.quasis.map(x => x.value.cooked); if (raw.some(x => MARKUP.test(x)) || MARKUP.test(raw.join('x')) || partOf(n, parent, trail)) return;
        const s = raw.reduce((t, x, i) => t + `{${i}}` + x); if (!wanted(s)) return; list.push([n.start, n.end, emit(n, s, n.expressions.map(rewrite))]); return false;
      }
      if (n.type === 'BinaryExpression' && n.operator === '+' && !(parent && parent.type === 'BinaryExpression' && parent.operator === '+')) {
        const parts = chain(n), lit = parts.map(x => (x.type === 'Literal' && typeof x.value === 'string' ? x.value : x.type === 'TemplateLiteral' ? x.quasis.map(y => y.value.cooked).join('x') : null)); if (lit.every(x => x == null) || lit.some(x => x != null && MARKUP.test(x)) || partOf(n, parent, trail)) return;
        if (parts.some(x => x.type === 'CallExpression' && /^(say|line|box|round|place|lines|draw1|put|slab|disc|egg|limb|tick|field|band|cutBox|arrow|centred|both|clock)$/.test(calleeName(x.callee)))) return;
        const args = []; let s = ''; parts.forEach((x, i) => { if (x.type === 'Literal' && typeof x.value === 'string') s += x.value; else if (x.type === 'TemplateLiteral') x.quasis.forEach((y, j) => { s += y.value.cooked; if (j < x.expressions.length) { args.push(rewrite(x.expressions[j])); s += `{${args.length}}`; } }); else { args.push(rewrite(x)); s += `{${args.length}}`; } });
        if (!args.length || !wanted(s)) return; if (!isText(s.replace(/\{\d+\}/g, ' ').trim()) && !/\s/.test(s.trim()) && !force.has(s.trim())) return; list.push([n.start, n.end, emit(n, s, args)]); return false;
      }
    }, []);
  }
  live.forEach(st => visit(st, [null], edits));
  // while the panel is being set, nothing is drawn
  live.forEach(st => { if (st.type === 'FunctionDeclaration' && st.id.name === entry) cut(st.body.start + 1, st.body.start + 1, 'if(held10())return;'); });
  const body = apply(code, edits, 0).split('split(/(\\s+)/)').join('split(/([ \\n\\t]+)/)').replace(/\n{3,}/g, '\n\n').replace(/^\s*;+\s*$/gm, '').trim();
  return { body, entry, seeded, texts, freshDoes, loose, keyish };
}

// ---- the settings, read from the panel once the model has filled it ----
const COMMON = new Set(['page', 'orient', 'cw', 'ch', 'units', 'mt', 'mb', 'ml', 'mr', 'ink', 'ink2', 'textCol', 'wScale', 'paper', 'fillPaper', 'header', 'title', 'footer', 'ruler', 'copies', 'tile', 'overlap']);
const camel = s => s.replace(/-(\w)/g, (m, c) => c.toUpperCase());
function settings(rt, name, M, words, T) {
  const L = M.live, out = [], used = new Set(), labels = [...words];
  const take = k => { let x = COMMON.has(k) ? k + 'Set' : k, i = 2; while (used.has(x)) x = k + i++; used.add(x); return x; };
  const nodes = L.root.all.filter(n => ['input', 'select', 'textarea'].includes(n.tag) && !['file', 'button', 'color'].includes(n.type)), seen = {};
  for (const n of nodes) {
    const lab = labels.length ? labels.shift() : '', at = n.at.id || (() => { const c = '.' + (n.className.split(' ')[0] || ''); if (n.className) { const i = L.root.querySelectorAll(c).indexOf(n); return `${c}:${i}`; } const holder = n.closest('[id]') || n.root; return `#${holder.at.id} input:${holder.querySelectorAll('input').indexOf(n)}`; })();
    const k = take(camel(n.at.id || (n.className.split(' ')[0] || (n.closest('[id]') || { at: { id: 'tick' } }).at.id) + '-' + (/^[\w-]+$/.test(n.at.value || '') ? n.at.value : (seen[n.className] = (seen[n.className] || 0) + 1)))), p = { k, at: at === k ? null : at, label: (T.labels && T.labels[k]) || lab };
    if (n.type === 'checkbox' || n.type === 'radio') Object.assign(p, { type: 'bool', def: n.checked });
    else if (n.tag === 'select') Object.assign(p, { type: 'sel', def: n.value, options: n.options.map(o => [o.value, (o.textContent || o.value).replace(/\s+/g, ' ').trim()]) });
    else if (n.type === 'number' && n.value === '') Object.assign(p, { type: 'text', def: '' }); /* a number that is left blank stays blank */ else if (n.type === 'number' || n.type === 'range') Object.assign(p, { type: 'num', def: +n.value, min: n.at.min != null ? +n.at.min : 0, max: n.at.max != null ? +n.at.max : 100, step: +n.at.step || 1 });
    else Object.assign(p, { type: 'text', def: n.value, multi: n.tag === 'textarea' });
    p.node = n; out.push(p);
  }
  return out;
}
// the words beside each control, in the order of the controls
function labelsOf(root) {
  const text = n => (n.words + n.kids.map(k => (['select', 'input', 'textarea', 'option', 'button'].includes(k.tag) ? '' : text(k))).join(' ')).replace(/\s+/g, ' ').trim();
  return root.all.filter(n => ['input', 'select', 'textarea'].includes(n.tag) && !['file', 'button', 'color'].includes(n.type)).map(n => {
    let l = n.closest('label') || (n.at.id && root.all.find(x => x.tag === 'label' && x.at.for === n.at.id)), s = l ? text(l) : n.at['aria-label'] || ''; if (!s) { const f = n.closest('fieldset'), g = f && f.kids.find(x => x.tag === 'legend'); s = g ? text(g) : ''; } return s.replace(/:$/, '');
  });
}

function again(B, name, T, words, dual) {
  const C = convertCode(B.R.scripts, name, T, words, dual, B.ids), wrap = wrapOf(C, T); B.rt.spies.dual = dual; return Object.assign({}, B, { C, wrap, dual });
}
const wrapOf = (C, T) => `function (K) {\n'use strict'; const { ${[...KIT_NAMES].join(', ')}, document, window, print, setTimeout, clearTimeout, addEventListener, held10, inLang, TX, locale10, short10, dots10 } = K;\n${C.body}\nreturn { draw: ${C.entry}${C.seeded ? ', seed: v => { seed = v; }' : ''}${T.photo ? `, photo: (id, pic) => { ${T.photo} }` : ''} };\n}`;
function build(name, T, words, dual) {
  const R = readModel(name, T), ids = new Set([...R.panel.matchAll(/\bid="([^"]*)"/g)].map(m => m[1])), C = convertCode(R.scripts, name, T, words, dual, ids), rt = runtime(), tag = `mod-${name}`;
  const wrap = wrapOf(C, T);
  // first run: with the panel's words, to read the settings
  rt.spies.dual = dual; const factory = vm.runInContext('(' + wrap.replace('\'use strict\'; ', '') + ')', rt, { filename: tag + '.js' });
  const panelFull = R.panel.replace(/^<div class="controls">/, '').replace(/<option(?![^>]*\bvalue=)([^>]*)>([^<]*)/g, (m, a, s) => `<option value="${s.trim()}"${a}>${s}`);
  const M0 = { id: name, panel: panelFull, code: factory, params: [] }; rt.MODEL10.wake(M0); const params = settings(rt, name, M0, labelsOf(M0.live.root), T).filter(p => !(T.drop || []).includes(p.k));
  if (T.photo) params.push({ k: 'photo', type: 'photo', def: '', label: T.photoLabel || 'A picture from this computer' });
  if (C.seeded || T.seed) params.push({ k: params.some(p => p.k === 'seed') ? 'version' : 'seed', type: 'num', def: 1, min: 1, max: 9999, step: 1, label: 'Version (another number gives a new one)', seed: true });
  // which controls change others, or show and hide them
  const Mx = { id: name, panel: panelFull, code: factory, params: params.map(p => Object.assign({}, p, { at: p.at || p.k })) }, L = rt.MODEL10.wake(Mx), root = L.root, val = n => (n.type === 'checkbox' || n.type === 'radio' ? n.checked : n.value), hid = n => { for (; n; n = n.parentElement) if (n.hidden || n.style.display === 'none') return true; return false; };
  const nodes = L.nodes, base = nodes.map(n => n && val(n)), hidden0 = nodes.map(n => n && hid(n)), opts = nodes.map(n => (n && n.tag === 'select' ? n.options.map(o => [o.value, (o.textContent || o.value).trim()]) : null));
  const reset = () => { nodes.forEach((n, i) => { if (n && !params[i].seed) { if (n.type === 'checkbox' || n.type === 'radio') n.checked = base[i]; else n.value = base[i]; } }); };
  const errs = [], nameOf = n => (n.tag === 'select' ? n.options.map(o => o.value + '=' + o.textContent).join('|') : n.type === 'checkbox' && n.nextSibling ? n.nextSibling.data : ''), names0 = nodes.map(n => n && nameOf(n));
  params.forEach((p, i) => {
    const n = nodes[i]; if (!n || p.seed || p.type === 'photo') return; const tries = p.type === 'sel' ? opts[i].map(o => o[0]) : p.type === 'bool' ? [!p.def, p.def] : p.type === 'num' ? [p.min, p.max, p.def] : [p.def + ' x', p.def];
    for (const v of tries) {
      reset(); if (p.type === 'bool') n.checked = v; else n.value = v; const before = nodes.map(x => x && val(x)); L.hold = true; try { n.fire('input'); n.fire('change'); } catch (e) { errs.push(`${p.k}=${v}: ${e.message}`); } L.hold = false;
      nodes.forEach((x, j) => { if (x && j !== i && val(x) !== before[j]) p.moves = true; });
      try { L.api.draw(); } catch (e) { errs.push(`${p.k}=${v}: ${e.message}`); }
      nodes.forEach((x, j) => { if (!x) return; if (hid(x) !== hidden0[j]) params[j].hides = p.rebuild = true; if (names0[j] && !p.moves && nameOf(x) !== names0[j]) params[j].renames = p.rebuild = true; if (x.tag === 'select') x.options.forEach(o => { if (!opts[j].some(q1 => q1[0] === o.value)) { opts[j].push([o.value, (o.textContent || o.value).trim()]); if (j !== i) p.moves = true; } }); });
      reset(); if (p.moves) { L.hold = true; if (p.type === 'bool') n.checked = base[i]; else n.value = base[i]; n.fire('input'); L.hold = false; reset(); }
    }
  });
  params.forEach((p, i) => { if (p.type === 'sel') p.options = opts[i]; if (hidden0[i]) p.hides = true; if (p.type !== 'sel') delete p.moves; });
  return { R, C, params, wrap, rt, errs, ids, dual, panel: bare(R.panel) };
}
// ---- drawing it twice: as it is, and with every translated word marked ----
const UNIT = /^[\s\d.,/×x()+=−-]*(mm|cm|km|kg|mL|in|ft|Hz|°[CF])?[²³]?[\s\d.,/×x()+=−-]*$/;
const UNITS = new Set('mm cm dm km kg mg mL ml cL dL kL in ft yd mi oz lb lbs pt qt gal Hz kHz kPa kWh amp min sec am pm th st nd rd'.split(' '));
const unsafe = s => s.replace(/&(amp|lt|gt|quot);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"' }[k]));
function trial(B, name, most, first) {
  const T1 = TABLE[name] || {};
  const { rt, params } = B, factory = vm.runInContext('(' + B.wrap + ')', rt, { filename: name }), report = { unmarked: new Map(), words: new Map(), differs: [], errors: [], sizes: new Map(), tags: new Set() };
  const mk = () => ({ id: name, panel: B.panel, code: factory, params: params.map(p => Object.assign({}, p, { at: p.at || p.k })) }), plainM = mk(), markM = mk(), D = Object.fromEntries(params.map(p => [p.k, p.def])), sets = [D];
  params.forEach(p => { if (p.type === 'sel') p.options.forEach(o => { if (o[0] !== p.def) sets.push(Object.assign({}, D, { [p.k]: o[0] })); }); else if (p.type === 'bool') sets.push(Object.assign({}, D, { [p.k]: !p.def })); else if (p.type === 'num') [p.min, p.max].forEach(v => sets.push(Object.assign({}, D, { [p.k]: v }))); });
  // all the ticks on, and every pair of the first two choices
  sets.push(Object.assign({}, D, Object.fromEntries(params.filter(p => p.type === 'bool').map(p => [p.k, true])))); const S = params.filter(p => p.type === 'sel' && p.options.length > 1); for (let a = 0; a < Math.min(3, S.length); a++) for (let b = a + 1; b < Math.min(5, S.length); b++) S[a].options.forEach(x => S[b].options.forEach(y => { if (sets.length < 420 && x[0] !== S[a].def && y[0] !== S[b].def) sets.push(Object.assign({}, D, { [S[a].k]: x[0], [S[b].k]: y[0] })); }));
  let list = first ? first : sets; if (!first && most && sets.length > most) { const step = sets.length / most; list = Array.from({ length: most }, (_, i) => sets[Math.floor(i * step)]); } report.bad = [];
  const since = Date.now(); let done = 0;
  for (const P of list) {
    if (Date.now() - since > (most > 100 ? 25000 : 8000) && done >= 6) break; done++;
    if (first && report.bad.length) break; // only whether they agree is asked
    const what = params.filter(p => P[p.k] !== p.def).map(p => p.k + '=' + P[p.k]).join(' ') || 'as it opens'; let one, two;
    try { rt.spies.mark = false; rt.again(); one = rt.MODEL10.run(plainM, P); rt.spies.mark = true; rt.again(); two = rt.MODEL10.run(markM, P); } catch (e) { report.bad.push(P); report.errors.push(what + ': ' + (e.stack || e.message).split('\n').slice(0, 3).join(' ')); plainM.live = markM.live = null; continue; } finally { rt.spies.mark = false; }
    one.pages.forEach(p => { const z = p.w + ' x ' + p.h; if (!report.sizes.has(z)) report.sizes.set(z, what); (p.body.match(/<(\w+)[ >]/g) || []).forEach(t => report.tags.add(t.slice(1, -1))); (p.body.match(/NaN|undefined/g) || []).slice(0, 1).forEach(t => report.errors.push(what + ': ' + t + ' on a page')); });
    const clean = r => r.pages.map(p => p.body.split(MARK).join('')).join('\n') + r.says.split(MARK).join(''); if (clean(one) !== clean(two)) { report.pair = report.pair || [clean(one), clean(two)]; report.differs.push(what); report.bad.push(P); }
    const typed = new Set(params.filter(p => p.type === 'text').flatMap(p => String(P[p.k]).split(/[^\p{L}’']+/u)));
    two.pages.forEach(p => { for (const m of p.body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)) if (/\p{L}{2,}(?!\u2060)(?!\p{L})/u.test(m[1]) && !m[1].split(/[^\p{L}’'\u2060]+/u).every(w => !w || w.includes(MARK) || typed.has(w) || w.length < 2)) { const s = unsafe(m[1].split(MARK).join('')); const rest = unsafe(m[1]).split(/[^\p{L}’'\u2060]+/u).filter(w => w.length > 1 && !w.includes(MARK) && !typed.has(w) && !UNITS.has(w)); if (!rest.length) continue; if (UNIT.test(s) || (T1.fine && new RegExp(T1.fine, 'u').test(s))) continue; report.unmarked.set(s, (report.unmarked.get(s) || 0) + 1); report.words.set(s, rest.join(' ')); } });
  }
  report.first = (() => { try { return rt.MODEL10.run(plainM, D).pages; } catch (e) { return []; } })(); report.many = done; return report;
}

// ---- the file ----
const js = v => (typeof v === 'string' ? q(v) : JSON.stringify(v));
function paramSource(p) {
  const s = p.type === 'bool' ? `pBool(${q(p.k)}, ${q(p.label)}, ${p.def})` : p.type === 'sel' ? `pSel(${q(p.k)}, ${q(p.label)}, ${q(p.def)}, [${p.options.map(o => (o[0] === o[1] ? q(o[0]) : `[${q(o[0])}, ${q(o[1])}]`)).join(', ')}])` : p.type === 'photo' ? `pPhoto(${q(p.k)}, ${q(p.label)})` : p.type === 'num' ? `pNum(${q(p.k)}, ${q(p.label)}, ${p.def}, ${p.min}, ${p.max}, ${p.step})` : `pText(${q(p.k)}, ${q(p.label)}, ${q(p.def)})`;
  const more = []; if (p.at) more.push(`at: ${q(p.at)}`); if (p.moves) more.push('moves: true'); if (p.hides) more.push('hides: true'); if (p.renames) more.push('renames: true'); if (p.rebuild) more.push('rebuild: true'); if (p.seed) more.push('seed: true'); if (p.multi) more.push('multi: true');
  return more.length ? `Object.assign(${s}, { ${more.join(', ')} })` : s;
}
function write(name, T, B, rep) {
  const wide = rep.first.filter(p => p.w > p.h).length > rep.first.length / 2, extra = []; if (wide) extra.push('page: { orient: \'landscape\' }'); if (T.lang) extra.push(`lang: ${q(T.lang)}`);
  const title = T.name || B.R.h1, desc = T.desc || B.R.p;
  fs.writeFileSync(path.join(SRC, `mod-${name}.js`), `    // V10: ${title}. Made by tools/models/convert.js from its working model: change the model or tools/models/models.js, then convert again.\n    MODEL10.make(${T.n}, ${q(T.id || name)}, ${q(title)}, ${q(T.cat || 'Teaching')},\n      ${q(desc)},\n      [${B.params.map(paramSource).join(',\n        ')}],\n      { ${extra.join(', ')} },\n      /* i18n-words: ${JSON.stringify([...B.dual].filter(s => /\p{L}/u.test(s)).sort()).replace(/\*\//g, '')} */\n      // i18n-model-code\n      ${q(B.panel)},\n      ${leavePics(B.wrap)});\n`);
}

const todo = Object.keys(TABLE).filter(k => !only.length || only.includes(k)), sum = [];
for (const name of todo) {
  const T = Object.assign({}, TABLE[name]), began = Date.now(); if (T.book) T.dual = (T.dual || []).concat(require('./book.js')(fs.readFileSync(path.join(dir, name + '.html'), 'utf8').replace(/\r\n/g, '\n'))); // a text in its own layout language: its pieces
  try {
    const words = new Set(T.words || []), dual = new Set(T.dual || []); let B = build(name, T, words, dual), rep; const make = d => again(B, name, T, words, d);
    const wrong = r => r.errors.length + r.differs.length;
    if (T.lang !== 'en') [...B.C.texts].filter(s => B.C.keyish.has(s) && !/[ {]/.test(s)).forEach(s => dual.add(s)); // a word that also names a drawing or a choice is a key from the start
    const turned = new Set(T.dual || []); let wide = false, last = [];
    for (let round = 0; round < (T.lang === 'en' ? 1 : 14); round++) {
      if (Date.now() - began > 40000) break;
      B = make(dual); rep = trial(B, name, wide ? 150 : 36);
      if (T.loosely) { rep.differs = []; rep.bad = []; } if (wrong(rep) && last.length) { last.forEach(s => { words.delete(s); dual.add(s); }); last = []; continue; } last = [];
      if (wrong(rep)) { // a word that is also a key or a value to compare must stay as it is in the code: find the few that matter
        const bad = [...new Set(rep.bad.slice(0, 2).concat(rep.bad.slice(-1)))], fits = set => { try { return !wrong(trial(make(new Set([...dual, ...set])), name, 0, bad)); } catch (e) { return false; } };
        let list = [...B.C.texts].filter(s => !/\{\d+\}/.test(s)); const likely = list.filter(s => B.C.keyish.has(s) || !/ /.test(s)); if (likely.length && fits(likely)) list = likely; if (list === likely || fits(list)) { let size = Math.ceil(list.length / 2); while (size >= 1) { for (let i = 0; i < list.length;) { const less = list.slice(0, i).concat(list.slice(i + size)); if (fits(less)) list = less; else i += size; } if (size === 1) break; size = Math.ceil(size / 2); } if (list.length) { list.forEach(s => dual.add(s)); continue; } }
      }
      // a drawn word with no mark is looked for in the code as it stands, and marked there; if it is a key, it is translated where it is drawn
      if (T.lang === 'en') break; const left = [...rep.unmarked.keys()]; let more = false; const now = new Set(), add = (set, s) => { if (!set.has(s)) { set.add(s); more = true; } };
      for (const s of left) { if ((T.keep || []).includes(s)) continue; for (const v of B.C.loose) if (!MARKUP.test(v)) if (v === s || (v.length > 2 && new RegExp('(^|[^\\p{L}])' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}])', 'u').test(s)) || (s.length > 2 && v.length > s.length && / /.test(v) && v.includes(s))) { if (now.has(v)) continue; now.add(v); if (dual.has(v)) { if (!turned.has(v)) { turned.add(v); last.push(v); dual.delete(v); add(words, v); more = true; } } else if (words.has(v) || B.C.keyish.has(v)) add(dual, v); else add(words, v); } /* a key that is joined into a longer text is tried as text once */ }
      if (!more) { if (wide) break; wide = true; } /* settled on a few settings: look at all of them */
    }
    B = build(name, T, words, dual); rep = trial(B, name, 150); if (T.loosely) { rep.differs = []; rep.bad = []; }
    if (process.argv.includes('--why') && rep.bad.length) { // the first place where the marked page is another
      const w = trial(B, name, 0, rep.bad.slice(0, 1)).pair || [], a = w[0] || '', b = w[1] || ''; let i = 0; while (i < a.length && a[i] === b[i]) i++; console.log('   ' + a.slice(Math.max(0, i - 160), i + 160) + '\n   ----\n   ' + b.slice(Math.max(0, i - 160), i + 160));
    }
    const changed = T.lang === 'en' ? [] : against(B, name, T); write(name, T, B, rep); const left = T.lang === 'en' ? [] : [...rep.unmarked.keys()];
    const line = `${T.n} ${name}: ${B.params.length} settings, ${rep.first.length} pages, ${rep.many} trials, ${B.C.texts.size} texts${dual.size ? ', ' + dual.size + ' keys' : ''}${rep.errors.length ? `, ${rep.errors.length} ERRORS` : ''}${B.errs.length ? `, ${B.errs.length} panel errors` : ''}${changed.length ? `, ${changed.length} CHANGED` : ''}${rep.differs.length ? `, ${rep.differs.length} DIFFER` : ''}${left.length ? `, ${left.length} in English` : ''}`;
    sum.push(line); console.log(line + ` (${Math.round((Date.now() - began) / 1000)} s)`);
    const say = (h, l) => l.length && console.log('   ' + h + ': ' + l.slice(0, show ? 60 : 4).map(s => String(s).slice(0, show ? 300 : 170)).join(show ? '\n      ' : ' | ')); say('errors', rep.errors); say('changed', [...new Set(changed)]); say('panel', B.errs); say('differ', rep.differs); if (left.length) console.log('   in English: ' + [...new Set(left.map(s => rep.words.get(s)))].slice(0, show ? 400 : 14).join(' | ') + '\n      as in: ' + left.slice(0, 2).join(' | ').slice(0, 200)); if (!B.params.every(p => p.label)) say('no label', B.params.filter(p => !p.label).map(p => p.k)); const odd = [...rep.sizes.keys()].filter(z => !/^(215.9 x 279.4|279.4 x 215.9)$/.test(z)); say('page sizes', odd.map(z => z + ' (' + rep.sizes.get(z) + ')')); const tags = [...rep.tags].filter(t => !['text', 'path', 'rect', 'circle', 'g', 'ellipse', 'clipPath', 'defs', 'use'].includes(t)); say('tags', tags); if (B.C.freshDoes && !B.C.seeded) say('fresh button does', [B.C.freshDoes]);
  } catch (e) { console.log(`${T.n} ${name}: FAILED ${(e.stack || String(e)).split('\n').slice(0, 5).join(' ')}`); sum.push(name + ' FAILED'); }
}
console.log(sum.length, 'models;', sum.filter(s => /FAILED|ERRORS|CHANGED|DIFFER|in English/.test(s)).length, 'to look at');
