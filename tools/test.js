// Atelier self-test (recommendation R10).
// Usage: node tools/test.js <built.html> [--only=library|v41|i18n|paper|gen|plates] [--range=600-679 (paper and i18n: only those template numbers; i18n draws the plates in the range from 0)] [--lang=fr|es|spelling (i18n: only that part, so the three can run side by side)] [--part=2/8 (paper: every eighth setting of each template, from the second, so that a slow template can run in eight processes side by side; all parts together draw what one run draws)]
// Loads the app's script into a sandbox with a stub DOM, then draws every
// template (with every value of each choice control) and every plate through
// the VectorRecorder, and checks the SVG, PDF and DXF writers' output.
'use strict';
const fs = require('fs');
const vm = require('vm');
const zlib = require('zlib');

const file = process.argv[2];
if (!file) { console.error('usage: node tools/test.js <built.html>'); process.exit(2); }
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
const html = fs.readFileSync(file, 'utf8');
const m = /<script>\n([\s\S]*)\n  <\/script>\n<\/body>/.exec(html);
if (!m) { console.error('no inline script found'); process.exit(2); }

// ---- a permissive stub DOM ----
function stubCtx() {
  const target = { canvas: { width: 800, height: 600 }, measureText: s => ({ width: String(s).length * 6 }), getLineDash: () => [], createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), getImageData: () => ({ data: new Uint8ClampedArray(4) }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) };
  return new Proxy(target, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
}
function stubEl(tag) {
  const store = { tagName: (tag || 'div').toUpperCase(), style: {}, dataset: {}, children: [], childNodes: [], classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, value: '', checked: false, textContent: '', innerHTML: '', options: [], width: 800, height: 600, clientWidth: 800, clientHeight: 600, offsetWidth: 800, offsetHeight: 600 };
  let proxy;
  const fns = {
    getContext: () => stubCtx(), getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600, right: 800, bottom: 600 }),
    appendChild: c => { store.children.push(c); return c; }, append() {}, prepend() {}, insertBefore: c => c, removeChild: c => c, remove() {}, replaceChildren() {},
    querySelector: () => stubEl(), querySelectorAll: () => [], closest: () => null, setAttribute() {}, getAttribute: () => null, removeAttribute() {}, hasAttribute: () => false,
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, focus() {}, blur() {}, click() {}, setPointerCapture() {}, releasePointerCapture() {}, toDataURL: () => 'data:,', toBlob: f => f && f(null), scrollIntoView() {}, contains: () => false, cloneNode: () => stubEl(tag)
  };
  proxy = new Proxy(store, {
    get: (t, k) => (k in fns ? fns[k] : (k in t ? t[k] : (typeof k === 'string' && k.startsWith('on') ? null : undefined))),
    set: (t, k, v) => { t[k] = v; return true; }
  });
  return proxy;
}
const els = {};
const document = {
  getElementById: id => els[id] || (els[id] = stubEl()), querySelector: () => stubEl(), querySelectorAll: () => [], createElement: t => stubEl(t), createElementNS: (_, t) => stubEl(t), createTextNode: () => stubEl(),
  addEventListener() {}, removeEventListener() {}, body: stubEl('body'), documentElement: stubEl('html'), head: stubEl('head'), fonts: { ready: Promise.resolve() }, activeElement: null
};
const errors = [];
const sandbox = {
  document, console: { log() {}, warn() {}, info() {}, error: (...a) => errors.push(a.map(String).join(' ')) },
  window: null, navigator: { userAgent: 'node' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  requestAnimationFrame: () => 0, cancelAnimationFrame() {}, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
  devicePixelRatio: 1, innerWidth: 1400, innerHeight: 900, matchMedia: () => ({ matches: false, addEventListener() {} }),
  ResizeObserver: class { observe() {} disconnect() {} }, Blob: class { constructor(p) { this.parts = p; } }, URL: { createObjectURL: () => 'blob:', revokeObjectURL() {} },
  CompressionStream: undefined, TextEncoder, TextDecoder, Uint8Array, Uint8ClampedArray, Float32Array, Float64Array, Math, Date, JSON, Promise, Map, Set, Object, Array, String, Number, Boolean, Error, RegExp, Symbol, Proxy, Reflect, parseFloat, parseInt, isNaN, isFinite,
  btoa, atob, addEventListener() {}, removeEventListener() {}, alert() {}, confirm: () => true, prompt: () => null, location: { href: 'file:///test', search: '' }, history: { replaceState() {} }, performance: { now: () => Date.now() }, fetch: () => Promise.reject(new Error('offline'))
};
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);
try { vm.runInContext(m[1], ctx, { filename: 'app.js' }); }
catch (e) { console.error('script failed to load:', e.stack); process.exit(1); }
const run = src => vm.runInContext(src, ctx);

// ---- checks ----
let fails = 0, checks = 0;
function fail(what, why) { fails++; if (fails <= 60) console.log(`FAIL ${what}: ${why}`); }
function badNumber(v) { return typeof v === 'number' && !Number.isFinite(v); }
function checkOps(ops, what) {
  checks++;
  let drawn = 0, depth = 0, layers = 0;
  for (const op of ops) {
    if (op.t === 'save') depth++; else if (op.t === 'restore') depth--;
    else if (op.t === 'layer') layers++; else if (op.t === 'endlayer') layers--;
    else if (op.t === 'fill' || op.t === 'stroke' || op.t === 'text') drawn++;
    if (depth < 0 || layers < 0) return fail(what, 'save/restore or layer nesting goes negative');
    const pts = op.path ? op.path.flat(3) : [];
    if (pts.some(badNumber) || badNumber(op.x) || badNumber(op.y) || badNumber(op.size) || badNumber(op.w)) return fail(what, `NaN or Infinity in a ${op.t} op`);
  }
  if (depth !== 0) return fail(what, `unbalanced save/restore (${depth})`);
  if (layers !== 0) return fail(what, `unbalanced layers (${layers})`);
  if (!drawn) return fail(what, 'nothing drawn');
  return true;
}

// v4.1: QR codes, share links, colouring pages, step sheets and the side-by-side view
if (!only || only === 'v41') {
  const vers = run(`[5, 100, 300, 600, 660].map(n => { const q = QR.encode('x'.repeat(n)); return q ? q.version : 0; })`);
  checks++;
  if (vers.some((v, i) => !v || (i && v < vers[i - 1]))) fail('qr', 'versions ' + vers.join(','));
  if (run(`QR.encode('x'.repeat(2000))`) !== null) fail('qr', 'a text too long for version 20 should give null');
  const n = run('PATTERNS.length');
  let pages = 0;
  for (let i = 0; i < n; i++) {
    const id = run(`PATTERNS[${i}].id`), nv = run(`PATTERNS[${i}].variations.length`);
    // share link round trip
    checks++;
    const back = run(`(() => {
      selectPattern(${i}); state.mode = 'guided'; state.variationIndex = ${nv - 1}; rebuildGeometry();
      const link = shareLink();
      selectPattern(0); rebuildGeometry();
      openLinkSettings('#' + link.split('#')[1]);
      return { link, p: currentPattern().id, v: state.variationIndex };
    })()`);
    if (back.p !== id || back.v !== nv - 1) fail('share ' + id, `came back as ${back.p} variation ${back.v}`);
    if (run(`QR.encode(${JSON.stringify(back.link)})`) === null) fail('share ' + id, `link too long for a QR code (${back.link.length})`);
    for (let v = 0; v < nv; v++) {
      const ops = run(`withPlateState({ patternIndex: ${i}, variationIndex: ${v}, mode: 'guided', currentStep: 999, stepProgress: 1, thetaOverride: null, deltaOverride: null, customFold: null }, (pat, g) => colouringPage(PAPERS.a4, pat, ${v}, g, 'x').rec.ops)`);
      if (checkOps(ops, `colouring ${id} v${v}`)) pages++;
    }
    // compare beside the next plate, and every step cell of the step sheet
    run(`selectPattern(${i}); rebuildGeometry(); state.mode = 'guided'; Object.assign(state.compare, { on: true, patternIndex: ${(i + 1) % n}, variationIndex: 0, theta: null });`);
    checkOps(run(`(() => { const r = new VectorRecorder(); drawScene(r, 1000, 700, { forExport: true }); return r.ops; })()`), `compare ${id}`);
    run(`state.compare.on = false`);
    const steps = run(`(currentPattern().steps || []).length`);
    for (let s = 0; s < steps; s++) {
      checkOps(run(`(() => { const r = new VectorRecorder(); withPlateState({ mode: 'guided', currentStep: ${s}, stepProgress: 1, geom: currentGeom, userStrokes: [] }, () => renderPlate(r, 100, 100, 1, { forExport: true })); return r.ops; })()`), `step sheet ${id} step ${s + 1}`);
    }
  }
  run('selectPattern(0); rebuildGeometry();');
  console.log(`v4.1: ${n} share links, ${pages} colouring pages, compare and step-sheet cells`);
}

// V10: the library: every item has one home and one kind, every item opens, search and tags find it, and whatever names a
// sheet or generator that was merged into another (links, settings files, favourites, saved pages, notes, old numbers) opens the other
if (!only || only === 'library') {
  const need = (what, ok, why) => { checks++; if (!ok) fail('library ' + what, why || 'not so'); };
  run('buildPaperControls = () => {}; saveFavs = () => {}');   // (the settings panel needs a real page; the browser checks cover it)
  run('LIB.problems').forEach(p => { checks++; fail('library', p); });
  // the notice stands in the page itself, on screen from the start, and says what it must say in all three languages
  const notice = (/<div id="notice"[\s\S]*?<button id="notice-ok"[^>]*>([^<]*)</.exec(html) || [])[0] || '';
  need('notice', /role="dialog" aria-modal="true"/.test(notice) && !/class="[^"]*\bhidden\b/.test(notice.slice(0, 120)), 'the opening notice is missing or hidden');
  ['mistakes', 'medical advice', 'emergency', 'French and Spanish', 'no warranty', 'not responsible'].forEach(word => need('notice', notice.includes(word), `the opening notice no longer says “${word}”`));
  const count = run(`({ items: LIB.items.length, all: TEMPLATES.length + PATTERNS.length + PERSPECTIVE_LESSONS.length + GENERATORS_LIST.length + 1, shelves: LIB.shelves.length, sections: LIB.sections.length, groups: LIB.groups.length })`);
  need('items', count.items === count.all, `${count.items} items listed, ${count.all} exist`);
  need('shelves', count.shelves === 4 && count.sections === 17, `${count.shelves} shelves and ${count.sections} sections`);
  const faults = run(`(() => {
    const out = [], kinds = KINDS.map(k => k[0]);
    LIB.items.forEach(it => {
      if (!kinds.includes(it.kind)) out.push(it.key + ' has no kind');
      if ([...it.tags].filter(t => t.startsWith('kind:')).length !== 1) out.push(it.key + ' does not have one kind');
      if (it.type === 'sheet' && it.shelf.id === 'school' && it.section.id !== 'reference' && ![...it.tags].some(t => t.startsWith('grade:') && t !== 'grade:any')) out.push(it.key + ' is on the School shelf without a grade');
      if (!DOORS.some(d => d.id !== 'all' && d.has(it))) out.push(it.key + ' is behind no door but Everything');
    });
    return out;
  })()`);
  need('item', !faults.length, faults.slice(0, 12).join('; '));
  // V10.1: the lists start folded, a heading folds and unfolds its group, and an item that is opened unfolds its own (the page itself is a stub here)
  const folds = run(`(() => {
    const out = [], name = LIB.groups[0].name, it = LIB.items.find(x => x.type === 'sheet' && x.group.name !== name);
    if (LIB_UI.spread.size) out.push('something is unfolded at the start: ' + [...LIB_UI.spread].join(', '));
    libFoldAt(name, null); if (!LIB_UI.spread.has(name)) out.push(name + ' does not unfold');
    libFoldAt(name, null); if (LIB_UI.spread.has(name)) out.push(name + ' does not fold');
    DOOR = 'all'; openLibItem(it.key); libReveal(); if (!LIB_UI.spread.has(it.group.name)) out.push('an opened sheet does not unfold its group');
    LIB_UI.spread.clear(); return out;
  })()`);
  need('folded', !folds.length, folds.slice(0, 12).join('; '));
  // each item opens and is then the one on screen; its number, typed in the search, finds it first
  const shut = run(`(() => {
    const out = []; DOOR = 'all'; LANGS_ON = null;
    LIB.items.forEach(it => {
      openLibItem(it.key); if (libCurrentKey() !== it.key) out.push(it.key + ' opened ' + libCurrentKey());
      libReveal(); if (state.lib.section !== it.section.id && !(libList(true) || []).includes(it)) out.push(it.key + ' is not in the list after opening');
      if (it.type === 'sheet') { state.lib.q = 'No. ' + it.n; const hit = libList(true)[0]; if (!hit || hit.key !== it.key) out.push('No. ' + it.n + ' finds ' + (hit && hit.key)); state.lib.q = ''; }
    });
    return out;
  })()`.replace(' LANGS_ON = null;', ''));
  need('opening', !shut.length, shut.slice(0, 12).join('; '));
  // a search for the topic of a word list finds the sheets that offer it, and opens them with that list
  const topics = run(`(() => {
    const out = [], sheets = LIB.items.filter(it => libTopics(it).length), all = new Set(sheets.flatMap(it => libTopics(it).map(t => t[1])));
    sheets.forEach(it => { if (libTopics(it).some(t => !it.src.params.find(p => p.k === 'list').options.some(o => o[0] === t[0]))) out.push(it.key + ' names a list it does not have'); });
    all.forEach(topic => { const q = libFold(topic).split(/\\s+/).filter(w => w.length > 2).join(' '); state.lib.q = q; if (!libList(true).some(it => libTopics(it).some(t => t[1] === topic))) out.push('nothing found for ' + topic); });
    ['dinosaurs', 'hockey', 'farm', 'phobias', 'horn-ashbaugh'].forEach(q => { state.lib.q = q; const hits = libList(true).filter(it => libFoundList(it)); if (hits.length < 20) out.push(q + ' finds ' + hits.length + ' sheets with a list'); });
    state.lib.q = 'dinosaurs'; const it = LIB.byKey.get('315'); openFound(it); const got = state.paper.vals[it.src.id].list; if (state.paper.id !== it.src.id || got !== 'wc-dinosaurs-all') out.push('315 opened with the list ' + got);
    state.lib.q = ''; state.paper.vals = {};
    return { out, sheets: sheets.length, topics: all.size };
  })()`);
  need('word lists', !topics.out.length, topics.out.slice(0, 12).join('; '));
  // every tag shows as many items as its count says
  const tags = run(`(() => {
    const out = []; Object.assign(state.lib, { shelf: '', section: '', group: '', q: '', tags: [] }); const n = libTagCounts();
    Object.keys(n).forEach(t => { state.lib.tags = [t]; const got = libList().length; if (got !== n[t] || !got) out.push(t + ': ' + n[t] + ' counted, ' + got + ' shown'); });
    state.lib.tags = []; return out;
  })()`);
  need('tags', !tags.length, tags.join('; '));
  // the merged ones, as v9.3 wrote them
  const old = {
    gens: [['chladni-nodal', 'chladni', { m: 4, n: 4, shape: 'octagon', sharpness: 0.12 }, 'chladni-lab', { m: 4, n: 4, shape: 'octagon', sharp: 0.12, mix: 'plus', view: 'bands' }],
      ['phyllotaxis', 'phyllo', { count: 246, angleDeg: 144, spirals: false }, 'phyllo-lab', { count: 246, angle: 144, arms: false, surface: 'disc' }],
      ['kaleidoscope', 'kaleido', { n: 5, mode: 'wallpaper', complexity: 7, showLines: true }, 'kaleido-studio', { n: 5, mode: 'wallpaper', strokes: 7, lines: true, motif: 'classic' }]],
    sheets: [[94, 'weaving-draft', { example: 'point', cell: 6 }, 'weaving-draft-pattern', { example: 'point', cell: 6, wdSheet: 'paper', orient: 'landscape' }],
      [192, 'loomis-heads', { heads: 6, view: 'side' }, 'loomis-any-angle', { heads: 6, view: 'side', pitch: 0, steps: false, example: false }],
      [235, 'snowflake-cut', { sfN: 4 }, 'paper-snowflake', { sfN: 4, sfMode: 'blank' }]]
  };
  ctx.__old = old;
  const lost = run(`(() => {
    const out = [], has = (what, got, want) => Object.keys(want).forEach(k => { if (!got || got[k] !== want[k]) out.push(what + ': ' + k + ' is ' + (got && got[k]) + ', not ' + want[k]); });
    const link = o => '#a=' + b64urlEncode(JSON.stringify(o)), copy = o => JSON.parse(JSON.stringify(o));
    const gen0 = { stepIndex: 4, chladni: { m: 3, n: 5, shape: 'square', sharpness: 0.08 }, phyllo: { count: 180, angleDeg: 137.508, spirals: true }, kaleido: { n: 8, mode: 'dihedral', complexity: 5, showLines: true }, ext: {} };
    __old.gens.forEach(([id, key, vals, to, want]) => {
      const G = Object.assign(copy(gen0), { activeId: id, [key]: vals });
      const check = how => { if (state.mode !== 'generators' || state.generators.activeId !== to) out.push(id + ' by ' + how + ' opened ' + state.generators.activeId); has(id + ' by ' + how, state.generators.ext[to], want); if (gen0[key] && state.generators[key]) out.push(key + ' left behind'); };
      const away = () => { setStudioMode('generators'); state.generators.activeId = 'rose-trochoid'; state.generators.ext[to] = gxDefaults(to); };
      away(); openLinkSettings(link({ m: 'generators', G: copy(G) })); check('link');
      const snap = copy(settingsSnapshot()); snap.state.mode = 'generators'; snap.state.generators = copy(G);
      away(); applySettings(copy(snap)); check('settings file');
      FAVS = []; importFavs(JSON.stringify({ favourites: 1, items: [{ id: 'fOld', kind: 'generators', ref: 'generators', label: 'old name', snap }] })); away(); openFav('fOld'); check('favourite');
      if (FAVS[0].label !== GX[to].name) out.push('the favourite kept the name ' + FAVS[0].label);
      // changed settings of an old generator that is not on screen are kept too
      snap.state.generators.activeId = 'quilt'; away(); applySettings(copy(snap)); has(id + ' off screen', state.generators.ext[to], want); if (state.generators.activeId !== 'quilt') out.push('quilt did not open');
      state.lib.q = GX[to].name; if (!libList(true).some(it => it.key === 'G.' + to)) out.push('search does not find ' + to);
      state.lib.q = MERGED_GENS[id].name; const hit = libList(true)[0]; if (!hit || hit.key !== 'G.' + to) out.push('the old name ' + state.lib.q + ' finds ' + (hit && hit.key)); state.lib.q = '';
    });
    __old.sheets.forEach(([n, id, vals, to, want]) => {
      const check = how => { if (state.mode !== 'paper' || state.paper.id !== to) out.push(id + ' by ' + how + ' opened ' + state.paper.id); has(id + ' by ' + how, state.paper.vals[to], want); if (state.paper.vals[id]) out.push(id + ' left behind'); };
      const away = () => { setStudioMode('paper'); state.paper.id = 'square-grid'; state.paper.vals = {}; };
      const paper = { id, zoom: 1, panX: 0, panY: 0, pageIdx: 0, vals: { [id]: vals } };
      away(); openLinkSettings(link({ m: 'paper', Pa: copy(paper) })); check('link');
      const snap = copy(settingsSnapshot()); snap.state.mode = 'paper'; snap.state.paper = copy(paper);
      away(); applySettings(copy(snap)); check('settings file');
      FAVS = []; importFavs(JSON.stringify({ favourites: 1, items: [{ id: 'fOld', kind: 'tpl', ref: id, vals: copy(vals), notes: { 0: [] } }] })); away(); openFav('fOld'); check('favourite'); if (!isTplFav(to)) out.push('the star of ' + to + ' is off');
      away(); importSetup({ tpl: id, vals: copy(vals), lists: {} }, true); check('saved page');
      snap.state.paper.id = 'square-grid'; away(); applySettings(copy(snap)); has(id + ' off screen', state.paper.vals[to], want);
      const pen = [{ k: 'pen' }], notes = { [id]: { 0: pen } }, saved = [{ id: 'nOld', tpl: id, pages: {} }]; upgradeNotes(notes, saved);
      if (!notes[to] || notes[to][0] !== pen || notes[id] || saved[0].tpl !== to) out.push('notes of ' + id + ' lost');
      const both = { [id]: { 0: pen }, [to]: { 0: [{ k: 'text' }] } }, kept = []; upgradeNotes(both, kept); if (kept.length !== 1 || kept[0].tpl !== to || both[to][0][0].k !== 'text') out.push('notes of ' + id + ' overwrote others');
      if (mergedInto(id) !== to) out.push('a notes file of ' + id + ' has no sheet');
      state.lib.q = String(n); const hit = libList(true)[0]; if (!hit || hit.src.id !== to) out.push('number ' + n + ' finds ' + (hit && hit.key)); state.lib.q = '';
      if (TEMPLATES.some(t => t.n === n || t.id === id)) out.push(n + ' is still a sheet of its own');
    });
    FAVS = []; state.paper.vals = {}; state.paper.id = 'square-grid'; Object.assign(state.lib, { shelf: '', section: '', group: '', q: '', tags: [] }); selectPattern(0); setStudioMode('guided'); hideLibPage();
    return out;
  })()`);
  need('merged', !lost.length, lost.slice(0, 20).join('; '));
  console.log(`library: ${count.items} items in ${count.shelves} shelves, ${count.sections} sections and ${count.groups} groups, each opened; 6 merged ones opened from links, files, favourites and pages; ${topics.topics} word list topics found in ${topics.sheets} sheets`);
}

// Languages: every string the app shows has its French and Spanish; every template and plate drawn
// with the app in French and in Spanish leaves nothing in English; no translation is too long for its place.
if (!only || only === 'i18n') {
  const langPart = (process.argv.find(a => a.startsWith('--lang=')) || '').slice(7), langs = ['fr', 'es'].filter(l => !langPart || langPart === l);
  let list = null;
  try { list = require('./i18n/extract.js').collect().map(x => x.s); }
  catch (e) { fail('i18n', 'could not read the source strings: ' + e.message); }
  if (list) {
    ctx.__strings = list;
    for (const l of langs) {
      checks++;
      const missing = run(`(() => { const t = I18N.table('${l}'); return __strings.filter(s => t[s] == null); })()`);
      if (missing.length) fail(`i18n ${l}`, `${missing.length} strings have no translation, e.g. ${missing.slice(0, 8).map(s => JSON.stringify(s.slice(0, 60))).join(', ')}`);
    }
  }
  run(`globalThis.__i18nDraw = function (id) {
    const tpl = TEMPLATES.find(t => t.id === id);
    [tpl.name, tpl.desc].concat(tpl.params.flatMap(p => [p.label].concat((p.options || []).map(o => o[1])))).forEach(s => s && TX(s));
    const P = Object.assign(templateDefaults(tpl), { header: 'full', footer: true });
    if (tpl.lang === 'en') return; // a sheet about the English language keeps its pages in English
    drawPaperPage(new VectorRecorder(), tpl, P, 0, {});
    const n = pageCount(tpl, P);
    if (n > 1) drawPaperPage(new VectorRecorder(), tpl, P, n - 1, {});
  };
  globalThis.__i18nCut = function (l, misses) {
    const fold = s => ' ' + String(s).toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim() + ' ', cut = s => fold(String(s).replace(/[−$]*\\d[\\d\\u00a0.,]*/g, ' ')), t = I18N.table(l), own = [], english = [], asis = ['πab', 'mv', 'kx', 'ρgV', 'Maple Falls']; // formulas and a made-up town
    for (const k in t) { own.push(cut(t[k])); if (t[k] !== k) english.push(cut(k)); }
    const there = own.join('|'), here = english.join('|');
    return misses.filter(s => { if (/§\\{|\\^/.test(s) || asis.includes(s)) return false; return s.split(/[.:;] /).some(one => { const f = cut(one); return !there.includes(f) || (here.includes(f) && f.trim().includes(' ')); }); });
  };
  globalThis.__i18nPlates = function () {
    const out = [];
    PATTERNS.forEach((pat, i) => {
      for (let v = 0; v < pat.variations.length; v++) {
        try {
          selectPattern(i); state.mode = 'guided'; state.variationIndex = v; rebuildGeometry();
          const p = currentPattern();
          [p.name, p.subtitle, p.ratioText].forEach(s => s && TX(s));
          (p.steps || []).forEach(s => { TX(s.title); TX(s.desc); });
          const r = new VectorRecorder();
          withPlateState({ mode: 'guided', currentStep: 999, stepProgress: 1, geom: currentGeom, userStrokes: [] }, () => renderPlate(r, 1000, 700, 1, { forExport: true }));
        } catch (e) { out.push(pat.id + ' v' + v + ': ' + e.message); }
      }
    });
    (typeof PERSPECTIVE_LESSONS !== 'undefined' ? PERSPECTIVE_LESSONS : []).forEach(L => { TX(L.name || ''); (L.steps || []).forEach(s => { TX(s.title || ''); TX(s.desc || ''); }); });
    selectPattern(0); rebuildGeometry();
    return out;
  };`);
  const span = (process.argv.find(a => a.startsWith('--range=')) || '').slice(8).split('-').map(Number), part = span.length === 2, plates = !part || !span[0];
  const ids = run(part ? `TEMPLATES.filter(t => t.n >= ${span[0]} && t.n <= ${span[1]}).map(t => t.id)` : 'TEMPLATES.map(t => t.id)');
  for (const l of langs) {
    run(`I18N.setLang('${l}', true); I18N.track(true);`);
    for (const id of ids) {
      errors.length = 0;
      try { ctx.__i18nDraw(id); } catch (e) { fail(`i18n ${l} #${id}`, e.message); }
      if (errors.length) fail(`i18n ${l} #${id}`, errors[0].slice(0, 200));
    }
    if (plates) run(`__i18nPlates()`).forEach(e => fail(`i18n ${l} plate`, e));
    const misses = run(`__i18nCut('${l}', I18N.misses)`), overs = run('I18N.overflows');
    checks += 2;
    if (misses.length) fail(`i18n ${l}`, `${misses.length} pieces of text drawn in English: ${misses.slice(0, 12).map(s => JSON.stringify(s.slice(0, 70))).join(', ')}`);
    if (overs.length) fail(`i18n ${l}`, `${overs.length} translations too long for their place: ${overs.slice(0, 8).map(s => JSON.stringify(s.slice(0, 120))).join(', ')}`);
    if (process.env.I18N_DUMP) fs.writeFileSync(`${process.env.I18N_DUMP}-${l}.json`, JSON.stringify({ misses, overs }, null, 1));
    run(`I18N.track(false); I18N.setLang('en', true);`);
  }
  if (langs.length) console.log(`languages: ${list ? list.length : 0} strings in ${langs.map(l => ({ fr: 'French', es: 'Spanish' })[l]).join(' and ')}, ${ids.length} templates${plates ? ' and every plate' : ''} drawn in each`);

  // English spelling: every template and plate drawn in Canadian, US and UK English shows only that country's forms
  run(`globalThis.__spellDraw = function (id) {
    const tpl = TEMPLATES.find(t => t.id === id), out = [];
    if (tpl.lang && tpl.lang !== 'en') return out;
    [tpl.name, tpl.desc].concat(tpl.params.flatMap(p => [p.label].concat((p.options || []).map(o => o[1])))).forEach(s => s && out.push(TX(s)));
    const P = Object.assign(templateDefaults(tpl), { header: 'full', footer: true });
    const r = new VectorRecorder(); drawPaperPage(r, tpl, P, 0, {});
    r.ops.forEach(o => { if (o.t === 'text' && o.str) out.push(o.str); });
    return out;
  };
  globalThis.__spellPlates = function () {
    const out = [];
    PATTERNS.forEach((pat, i) => { try { selectPattern(i); state.mode = 'guided'; rebuildGeometry(); const p = currentPattern();
      [p.name, p.subtitle, p.ratioText].forEach(s => s && out.push(TX(s))); (p.steps || []).forEach(s => { out.push(TX(s.title)); out.push(TX(s.desc)); }); } catch (e) { /* drawn above */ } });
    selectPattern(0); rebuildGeometry();
    return out;
  };`);
  const WRONG = {
    en: /\b(maths|anticlockwise|center(s|ed|ing)?|catalog|gray|favorite|behavior|organis(?!m)\w*|idealis\w*|normalis\w*|stylis\w*|summaris\w*)\b/i,
    'en-US': /\b(\w*colour\w*|\w*centre[sd]?|grey\w*|neighbour\w*|favourite\w*|harbour\w*|behaviour\w*|labelled|labelling|\w*metres?|catalogue|chequer\w*|practis(e|ed|ing)|maths|anticlockwise)\b/i,
    'en-GB': /\b(\w*color(?!ado)\w*|center(s|ed|ing)?|gray|favorite|behavior|organiz\w*|initializ\w*|labeled|catalog|counterclockwise)\b/i,
  };
  for (const v of !langPart || langPart === 'spelling' ? ['en', 'en-US', 'en-GB'] : []) {
    run(`I18N.setLang('${v}', true); I18N.track(true);`);
    const bad = new Set();
    const look = arr => arr.forEach(s => { const m = WRONG[v].exec(s); if (m) bad.add(m[0] + ' in ' + JSON.stringify(s.slice(0, 60))); });
    for (const id of ids) { try { look(ctx.__spellDraw(id)); } catch (e) { fail(`spelling ${v} #${id}`, e.message); } }
    if (plates) look(run('__spellPlates()'));
    checks++;
    if (bad.size) fail(`spelling ${v}`, `${bad.size} words in another country's spelling: ${[...bad].slice(0, 12).join('; ')}`);
    if (process.env.I18N_DUMP) fs.writeFileSync(`${process.env.I18N_DUMP}-spell-${v}.json`, JSON.stringify([...bad], null, 1));
  }
  run(`I18N.track(false); I18N.setLang('en', true);`);
  if (!langPart || langPart === 'spelling') console.log(`spelling: ${ids.length} templates${plates ? ' and every plate' : ''} drawn in Canadian, US and UK English`);
}

// Templates: defaults, then each choice option and each true/false, then min and max of numbers
if (!only || only === 'paper') {
  const ids = run('TEMPLATES.map(t => t.id)');
  const numbers = run('TEMPLATES.map(t => t.n)');
  const dupes = numbers.filter((n, i) => numbers.indexOf(n) !== i);
  if (dupes.length) fail('templates', 'duplicate numbers ' + dupes.join(', '));
  if (new Set(ids).size !== ids.length) fail('templates', 'duplicate ids');
  const clashes = run(`TEMPLATES.flatMap(t => t.params.filter(p => COMMON_PARAMS.some(c => c.k === p.k)).map(p => t.n + ':' + p.k))`);
  if (clashes.length) fail('templates', 'settings that overwrite a page setting: ' + clashes.join(', '));
  const dups = run(`TEMPLATES.flatMap(t => t.params.map(p => p.k).filter((k, i, a) => a.indexOf(k) !== i).map(k => t.n + ':' + k))`);
  if (dups.length) fail('templates', 'a setting name used twice in one template: ' + dups.join(', '));
  ctx.__ids = ids;
  run(`globalThis.__drawTpl = function (id, over, pageIdx) {
    const tpl = TEMPLATES.find(t => t.id === id);
    const P = Object.assign(templateDefaults(tpl), over || {});
    const rec = new VectorRecorder();
    const info = drawPaperPage(rec, tpl, P, pageIdx || 0, {});
    return { ops: rec.ops, info, pages: pageCount(tpl, P), dims: pageDims(P) };
  };`);
  let variants = 0;
  // V7: --range=600-679 draws only the templates numbered in that range (helpers test their own work quickly)
  const range = (process.argv.find(a => a.startsWith('--range=')) || '').slice(8).split('-').map(Number);
  const share = (process.argv.find(a => a.startsWith('--part=')) || '--part=1/1').slice(7).split('/').map(Number);
  if (!(share[0] >= 1 && share[0] <= share[1])) { console.error('--part must be like 2/8'); process.exit(2); }
  const drawIds = range.length === 2 ? ids.filter((id, i) => numbers[i] >= range[0] && numbers[i] <= range[1]) : ids;
  for (const id of drawIds) {
    const params = run(`TEMPLATES.find(t => t.id === ${JSON.stringify(id)}).params`);
    const tries = [{}];
    for (const p of params) {
      if (p.type === 'sel') p.options.forEach(o => tries.push({ [p.k]: o[0] }));
      else if (p.type === 'bool') tries.push({ [p.k]: !p.def });
      else if (p.type === 'num' || p.type === 'len') tries.push({ [p.k]: p.min }, { [p.k]: p.max });
      // V6.1 word picker: a ready-made list with every word unticked, and with only its first word unticked
      else if (p.type === 'wordpick') {
        const lp = params.find(q => q.k === 'list'), L = lp && (lp.options.find(o => o[0] !== 'custom' && !/^my:/.test(o[0])) || [])[0];
        // a template with its own lists (the spelling book) gives the picker's words itself
        const over = L ? { list: L } : {};
        const all = run(`(() => { const t = TEMPLATES.find(t => t.id === ${JSON.stringify(id)}), P = Object.assign(templateDefaults(t), ${JSON.stringify(over)}); return t.params.find(q => q.k === ${JSON.stringify(p.k)}).words(P); })()`);
        if (all.length) tries.push(Object.assign({ [p.k]: all.join(', ') }, over), Object.assign({ [p.k]: all.slice(0, 1).join(', ') }, over));
      }
    }
    tries.push({ orient: 'landscape' }, { page: 'A6' }, { header: 'full', ruler: true, footer: true }, { units: 'in' });
    for (const over of tries.filter((_, i) => i % share[1] === share[0] - 1)) {
      variants++;
      const what = `#${id} ${JSON.stringify(over)}`;
      errors.length = 0;
      let r;
      try { r = ctx.__drawTpl(id, over, 0); } catch (e) { fail(what, e.message); continue; }
      if (errors.length) { fail(what, errors[0].slice(0, 200)); continue; }
      if (/could not be drawn/.test(r.info)) { fail(what, r.info); continue; }
      const big = r.ops.length > 600000;
      if (big) fail(what, `${r.ops.length} ops: far too many for a page`);
      checkOps(r.ops, what);
      if (r.pages > 1) { try { const r2 = ctx.__drawTpl(id, over, r.pages - 1); checkOps(r2.ops, what + ' last page'); } catch (e) { fail(what + ' last page', e.message); } }
    }
  }
  console.log(`templates: ${ids.length} templates, ${variants} settings drawn`);

  // writers, on one rich template
  run(`globalThis.__writers = async function () {
    const tpl = TEMPLATES.find(t => t.id === 'polar');
    const P = Object.assign(templateDefaults(tpl), { header: 'full', ruler: true });
    const rec = new VectorRecorder();
    drawPaperPage(rec, tpl, P, 0, {});
    const svg = opsToSVGBody(rec.ops, 't');
    const gs = new Map(), lt = new Map();
    const content = opsToPDFContent(rec.ops, MM_TO_PT, pageDims(P)[1], gs, lt);
    const dxf = opsToDXF(rec.ops, 1, pageDims(P)[1]);
    const tiles = paperTiles(TEMPLATES.find(t => t.id === 'square-grid'), Object.assign(templateDefaults(TEMPLATES.find(t => t.id === 'square-grid')), { page: 'A2', tile: 'A4', overlap: 10 }), 0);
    const tileOps = tiles.map(t => t.rec.ops);
    const pdf = await pagesToPDFBlob(tiles, { title: 'test' });
    return { svg, content, layers: [...lt.keys()], dxf: dxf.text, dxfEnt: dxf.entities, tiles: tiles.length, tileOps, pdfCount: pdf.count };
  };`);
}

// V4 generators: every stage with defaults, then every choice, true/false, slider end and preset at the last stage
if (!only || only === 'gen') {
  run(`globalThis.__drawGen = function (id, over, st) {
    state.mode = 'generators'; state.generators.activeId = id; state.generators.stepIndex = st;
    const keep = Object.assign({}, state.generators.ext[id]);
    Object.assign(state.generators.ext[id], over || {});
    const rec = new VectorRecorder();
    try { renderGeneratorsLab(rec, 400, 300, 3); } finally { state.generators.ext[id] = keep; }
    return { ops: rec.ops, note: GEN_CACHE.gxNote || '' };
  };`);
  const gens = run('Object.keys(GX)');
  let gv = 0;
  for (const id of gens) {
    const params = run(`GX[${JSON.stringify(id)}].params`);
    const tries = [0, 1, 2, 3].map(st => [{}, st]);
    tries.push([{}, 4]);
    for (const p of params) {
      if (p.t === 'sel') p.opts.forEach(o => tries.push([{ [p.k]: o[0] }, 4]));
      else if (p.t === 'bool') tries.push([{ [p.k]: !p.def }, 4]);
      else if (p.t === 'range') tries.push([{ [p.k]: p.min }, 4], [{ [p.k]: p.max }, 4]);
      else if (p.t === 'presets') p.presets.forEach(pr => tries.push([pr.set, 4]));
    }
    for (const [over, st] of tries) {
      gv++;
      const what = `generator ${id} stage ${st + 1} ${JSON.stringify(over)}`;
      errors.length = 0;
      let r;
      try { r = ctx.__drawGen(id, over, st); } catch (e) { fail(what, e.message); continue; }
      if (errors.length) { fail(what, errors[0].slice(0, 200)); continue; }
      if (/could not be drawn/.test(r.note)) { fail(what, r.note); continue; }
      if (r.ops.length > 400000) fail(what, `${r.ops.length} ops: far too many`);
      checkOps(r.ops, what);
    }
  }
  console.log(`generators: ${gens.length} V4 generators, ${gv} settings drawn`);

  // colours written as hsl() reach the SVG and PDF writers as they are on screen
  for (const [str, want] of [['hsl(0, 100%, 50%)', '255,0,0,1'], ['hsl(120,100%,25%)', '0,128,0,1'], ['hsl(210, 50%, 40%)', '51,102,153,1'], ['hsla(-60, 100%, 50%, 0.5)', '255,0,255,0.5'], ['hsl(48 100% 50% / 25%)', '255,204,0,0.25']]) {
    checks++;
    const c = run(`parseColour(${JSON.stringify(str)})`), got = [c.r, c.g, c.b, c.a].join(',');
    if (got !== want) fail(`colour ${str}`, `read as ${got}, not ${want}`);
  }

  // V11: every setting explains itself (the i18n test checks that the words have their French and Spanish)
  const lists = run(`Object.keys(GX).map(id => [id, GX[id].params]).concat(Object.keys(CLASSIC_ADV).map(id => [id, CLASSIC_ADV[id]]), [['plates', PLATE_ADV], ['lissajous', LISS_ADV]])`);
  let tips = 0;
  for (const [id, params] of lists) {
    const keys = params.map(p => p.k);
    checks++;
    if (new Set(keys).size !== keys.length) fail(`settings of ${id}`, 'two settings share a key: ' + keys.filter((k, i) => keys.indexOf(k) !== i).join(', '));
    for (const p of params) { checks++; tips++; if (!p.tip) fail(`setting ${id}: ${p.label}`, 'has no explanation (tip)'); else if (p.tip.length > 190) fail(`setting ${id}: ${p.label}`, `its explanation is ${p.tip.length} characters long`); }
  }
  // the settings in body.part.html: every slider, box and list of the pattern panels is named in PAGE_TIPS
  const page = fs.readFileSync(require('path').join(__dirname, '..', 'src', 'body.part.html'), 'utf8'), named = run('PAGE_TIPS.map(x => x[0])');
  const right = page.slice(page.indexOf('id="perspective-controls-panel"'), page.indexOf('id="mobile-guide-slider"'));
  for (const m of right.matchAll(/<(?:input|select)[^>]* id="([\w-]+)"/g)) { checks++; tips++; if (m[1] !== 'mobile-guide-slider' && !named.includes('#' + m[1])) fail(`setting #${m[1]}`, 'has no explanation in PAGE_TIPS'); }
  for (const m of right.matchAll(/class="([a-z]+(?:-[a-z]+)*-btn) brass-btn/g)) { checks++; if (!named.includes('.' + m[1])) fail(`buttons .${m[1]}`, 'have no explanation in PAGE_TIPS'); }
  // the advanced settings of the first five generators, the plates and the Lissajous Lab at both ends
  run(`globalThis.__drawAdv = function (kind, id, over) {
    const box = kind === 'gen' ? state.generators.ext[id] : state.adv[kind], keep = Object.assign({}, box), rec = new VectorRecorder(), G = state.generators, own = JSON.stringify([G.rose, G.celtic, G.truchet, G.penrose, state.lissajous]);
    Object.assign(box, over);
    try {
      if (kind === 'gen') { G.activeId = id; G.stepIndex = 4; G.rose.loops = 3; if ('joins' in over && id === 'rose-trochoid') G.rose.kind = 'maurer'; if ('breaks' in over || 'seed' in over) G.celtic.strands = 4; if ('split' in over) G.truchet.mode = 'multiscale'; renderGeneratorsLab(rec, 400, 300, 3); }
      else if (kind === 'liss') { state.lissajous.stepIndex = 4; state.lissajous.overtone = 0.3; state.lissajous.damping = 0.02; renderLissajousLab(rec, 400, 300, 3); }
      else { state.mode = 'guided'; state.strapwork = !!('band' in over || 'edge' in over); rebuildGeometry(); state.currentStep = 999; state.currentStep = PATTERNS[state.patternIndex].steps.length - 1; renderPlate(rec, 400, 300, 3, { forExport: true }); }
    } finally {
      Object.keys(box).forEach(k => { box[k] = keep[k]; });
      const o = JSON.parse(own); [G.rose, G.celtic, G.truchet, G.penrose, state.lissajous].forEach((x, i) => Object.assign(x, o[i])); state.strapwork = false;
    }
    return rec.ops;
  };`);
  const ends = p => (p.t === 'range' ? [p.min, p.max] : p.t === 'bool' ? [!p.def] : p.t === 'sel' ? p.opts.map(o => o[0]) : []);
  let av = 0;
  const tryAdv = (kind, id, params, name) => params.forEach(p => ends(p).forEach(v => { av++; errors.length = 0; let ops; const what = `advanced ${name} ${p.k} = ${v}`; try { ops = ctx.__drawAdv(kind, id, { [p.k]: v }); } catch (e) { return fail(what, e.message); } if (errors.length) return fail(what, errors[0].slice(0, 200)); checkOps(ops, what); }));
  for (const id of run('Object.keys(CLASSIC_ADV)')) tryAdv('gen', id, run(`CLASSIC_ADV[${JSON.stringify(id)}]`), id);
  tryAdv('liss', '', run('LISS_ADV'), 'lissajous');
  for (const i of run(`[PATTERNS.findIndex(p => !p.islamic), PATTERNS.findIndex(p => p.islamic && !p.single), PATTERNS.length - 1]`)) { run(`selectPattern(${i})`); tryAdv('plate', '', run('PLATE_ADV'), 'plate ' + run(`PATTERNS[${i}].id`)); }
  run('selectPattern(0)');
  // old settings open with the standard values, whatever is on screen; a link brings the changed ones back
  checks++;
  const kept = run(`(() => {
    const out = [], G = state.generators;
    state.mode = 'generators'; G.activeId = 'celtic-knots';
    const old = settingsSnapshot(); delete old.state.adv; Object.keys(CLASSIC_ADV).forEach(id => delete old.state.generators.ext[id]);
    G.ext['celtic-knots'].band = 55; state.adv.plate.w = 3; state.adv.liss.wide = 40;
    const link = '#a=' + shareLink().split('#a=')[1];
    applySettings(old);
    if (G.ext['celtic-knots'].band !== 38 || state.adv.plate.w !== 1 || state.adv.liss.wide !== 100) out.push('settings from before V11 keep the advanced settings on screen');
    openLinkSettings(link);
    if (G.ext['celtic-knots'].band !== 55 || G.activeId !== 'celtic-knots') out.push('a link loses an advanced setting');
    G.ext['celtic-knots'].band = 38; state.mode = 'guided';
    return out;
  })()`);
  kept.forEach(e => fail('advanced settings', e));
  console.log(`settings: ${tips} explained, ${av} advanced values drawn`);
}

// Plates: every plate and every variation is built and drawn
if (!only || only === 'plates') {
  run(`globalThis.__drawPlate = function (i, v) {
    state.mode = 'guided'; selectPattern(i); state.variationIndex = v; state.currentStep = PATTERNS[i].steps.length - 1; state.stepProgress = 1; rebuildGeometry();
    const rec = new VectorRecorder();
    drawScene(rec, 800, 600, { forExport: true });
    return { ops: rec.ops, vars: (PATTERNS[i].variations || []).length };
  };`);
  const nPlates = run('PATTERNS.length');
  let pv = 0;
  for (let i = 0; i < nPlates; i++) {
    const nv = Math.max(1, run(`(PATTERNS[${i}].variations || []).length`));
    for (let v = 0; v < nv; v++) {
      pv++;
      const what = `plate ${i + 1} (${run(`PATTERNS[${i}].name`)}) variation ${v + 1}`;
      errors.length = 0;
      let r;
      try { r = ctx.__drawPlate(i, v); } catch (e) { fail(what, e.message); continue; }
      if (errors.length) { fail(what, errors[0].slice(0, 200)); continue; }
      checkOps(r.ops, what);
    }
  }
  console.log(`plates: ${nPlates} plates, ${pv} variations drawn`);
}

(async () => {
  if (!only || only === 'paper') {
    const w = await ctx.__writers();
    checks++;
    const open = (w.svg.match(/<g\b/g) || []).length, close = (w.svg.match(/<\/g>/g) || []).length;
    if (open !== close) fail('svg', `${open} <g> but ${close} </g>`);
    if (/NaN|undefined/.test(w.svg)) fail('svg', 'NaN or undefined in the SVG');
    if (!/inkscape:groupmode="layer"/.test(w.svg)) fail('svg', 'no layers');
    const c = Array.isArray(w.content) ? w.content.join('\n') : String(w.content);
    const bdc = (c.match(/ BDC/g) || []).length, emc = (c.match(/\bEMC\b/g) || []).length;
    if (bdc !== emc) fail('pdf', `${bdc} BDC but ${emc} EMC`);
    if (/NaN|undefined/.test(c)) fail('pdf', 'NaN or undefined in the content stream');
    const q = (c.match(/(^|\s)q(\s|$)/g) || []).length, Q = (c.match(/(^|\s)Q(\s|$)/g) || []).length;
    if (q !== Q) fail('pdf', `${q} q but ${Q} Q`);
    if (!w.layers.length) fail('pdf', 'no optional content layers');
    checks++;
    const d = w.dxf.split('\r\n');
    if (d[d.length - 2] !== 'EOF') fail('dxf', 'does not end with EOF');
    if (d.length % 2 !== 1) fail('dxf', 'odd number of code/value lines');
    for (let i = 0; i < d.length - 1; i += 2) if (!/^\s*-?\d+$/.test(d[i])) { fail('dxf', `bad group code at line ${i + 1}: ${d[i]}`); break; }
    if (/NaN|undefined/.test(w.dxf)) fail('dxf', 'NaN or undefined');
    const polys = (w.dxf.match(/\r\nPOLYLINE\r\n/g) || []).length, seqs = (w.dxf.match(/\r\nSEQEND\r\n/g) || []).length;
    if (polys !== seqs) fail('dxf', `${polys} POLYLINE but ${seqs} SEQEND`);
    if (w.tiles !== 8) fail('tiles', `A2 on A4 (10 mm overlap) should make 8 tiles, made ${w.tiles}`);
    w.tileOps.forEach((o, i) => checkOps(o, `tile ${i + 1}`));
    if (w.pdfCount !== w.tiles) fail('tiles', 'PDF page count differs from tile count');
    console.log(`dxf: ${w.dxfEnt} entities; tiling: A2 onto A4 = ${w.tiles} sheets`);
    console.log(`writers: SVG ${w.svg.length} chars, PDF content ${c.length} chars, ${w.layers.length} layers`);
  }
  console.log(fails ? `\n${fails} FAILED (${checks} checks)` : `\nALL PASS (${checks} checks)`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
