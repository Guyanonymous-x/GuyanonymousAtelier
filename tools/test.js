// Atelier self-test (recommendation R10).
// Usage: node tools/test.js <built.html> [--only=library|v41|i18n|paper|gen|make|maketile|plates] [--range=600-679 (paper and i18n: only those template numbers; i18n draws the plates in the range from 0)] [--lang=fr|es|spelling (i18n: only that part, so the three can run side by side)] [--part=2/8 (paper: every eighth setting of each template, from the second, so that a slow template can run in eight processes side by side; all parts together draw what one run draws)]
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
// what a sheet that works on a picture gets to read here: a light picture with a dark ring and a dark corner
function picture(wide, tall) {
  const data = new Uint8ClampedArray(wide * tall * 4); for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) { const far = Math.hypot(x / wide - 0.5, y / tall - 0.5), dark = (far > 0.2 && far < 0.35) || (x > wide * 0.8 && y > tall * 0.8); data.set(dark ? [40, 60, 90, 255] : [240, 235, 200 + Math.round(40 * x / wide), 255], (y * wide + x) * 4); } return data;
}
function stubCtx() {
  const target = { canvas: { width: 800, height: 600 }, measureText: s => ({ width: String(s).length * 6 }), getLineDash: () => [], createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), fillText: () => { target.wrote = true; }, getImageData: (x, y, wide, tall) => ({ data: target.wrote ? new Uint8ClampedArray(4) : picture(wide || 1, tall || 1) }) /* a canvas with words on it has no picture: 3D letters then use their plain signs */, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) };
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
  CompressionStream: undefined, Path2D: class { addPath() {} }, TextEncoder, TextDecoder, Uint8Array, Uint8ClampedArray, Float32Array, Float64Array, Math, Date, JSON, Promise, Map, Set, Object, Array, String, Number, Boolean, Error, RegExp, Symbol, Proxy, Reflect, parseFloat, parseInt, isNaN, isFinite,
  btoa, atob, addEventListener() {}, removeEventListener() {}, alert() {}, confirm: () => true, prompt: () => null, location: { href: 'file:///test', search: '' }, history: { replaceState() {} }, performance: { now: () => Date.now() }, fetch: () => Promise.reject(new Error('offline'))
};
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);
// Names looked up in a sandbox take a slow detour that a browser does not have; as constants of the script they are found at once (the same objects)
vm.runInContext(['Math', 'Object', 'Array', 'Number', 'String', 'Map', 'Set', 'JSON', 'Int32Array', 'Uint8Array', 'Float32Array', 'Float64Array'].map(name => `const ${name} = globalThis.${name};`).join(' '), ctx);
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
  const second = (/<div id="notice-store"[\s\S]*?<\/div>\s*<button id="notice-store-ok"/.exec(html) || [])[0] || '';
  ['forgets everything', 'privacy risk', 'choose a folder', 'your responsibility', 'cannot control'].forEach(word => need('second notice', second.includes(word), `the second notice no longer says “${word}”`));
  need('second notice', /id="notice-forget" type="checkbox" checked/.test(second) && run('STORE_FORGET'), 'forgetting when the app closes is no longer the standard');
  const count = run(`({ items: LIB.items.length, all: TEMPLATES.length + PATTERNS.length + PERSPECTIVE_LESSONS.length + GENERATORS_LIST.length + 1, shelves: LIB.shelves.length, sections: LIB.sections.length, groups: LIB.groups.length })`);
  need('items', count.items === count.all, `${count.items} items listed, ${count.all} exist`);
  need('shelves', count.shelves === 10 && count.sections === 50, `${count.shelves} shelves and ${count.sections} sections`);
  const faults = run(`(() => {
    const out = [], kinds = KINDS.map(k => k[0]);
    LIB.items.forEach(it => {
      if (!kinds.includes(it.kind)) out.push(it.key + ' has no kind');
      if ([...it.tags].filter(t => t.startsWith('kind:')).length !== 1) out.push(it.key + ' does not have one kind');
      if (it.type === 'sheet' && it.shelf.id === "teach" && !/^(Braille|Sheets to feel|Staff, tab and chord paper|Notes, rhythm and practice)$/.test(it.group.name) && ![...it.tags].some(t => t.startsWith('grade:') && t !== 'grade:any')) out.push(it.key + ' is under Teach a subject without a grade');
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
  // V11.9: What's new names only sheets and places that exist, and begins with this version; hiding and reordering the library, and putting it back
  const news = run(`(() => { const out = WHATS_NEW.faults(); if (NEWS[0][0] !== APP_VERSION) out.push('What is new begins with ' + NEWS[0][0]); NEWS.forEach((one, at) => { if (at && NEWS[at - 1][1] < one[1]) out.push(one[0] + ' is newer than the one above it'); }); return out; })()`);
  need('news', !news.length, news.slice(0, 20).join('; '));
  const arranged = run(`(() => {
    const out = [], ok = (name, fine) => { if (!fine) out.push(name); }, keys = place => { Object.assign(state.lib, { shelf: '', section: '', group: '', q: '', tags: [] }, place); return libList().map(it => it.key); };
    const maths = LIB.sections[0], group = maths.groups[0], next = maths.groups[1], all = libCount(LIB.items), first = keys({ section: maths.id }), one = keys({ group: next.name })[0], number = LIB.byKey.get(one).n;
    ARRANGE.hide(['g:' + group.name], true); ok('a hidden group is still listed', !keys({ section: maths.id }).some(key => LIB.byKey.get(key).places.every(home => home === group))); ok('the count of a section with a hidden group', libCount(ARRANGE.itemsOf(maths)) === keys({ section: maths.id }).length);
    ARRANGE.hide(['i:' + one], true); ok('a hidden sheet is still listed', !keys({ group: next.name }).includes(one)); if (number) ok('a hidden sheet is still found', !keys({ q: String(number) }).includes(one));
    ARRANGE.hide(['h:draw'], true); ok('a hidden shelf is still there', !doorShelves().some(shelf => shelf.id === "draw"));
    const kept = JSON.parse(JSON.stringify(ARRANGE.now())); ARRANGE.take(null); ok('showing everything again', libCount(LIB.items) === all && keys({ section: maths.id }).join() === first.join());
    ARRANGE.take(kept); ok('what was kept comes back', ARRANGE.now().hidden.length === 3 && !doorShelves().some(shelf => shelf.id === "draw")); ARRANGE.take(null);
    ARRANGE.move(maths, next, 'top'); ok('a group moved to the top', LIB.byKey.get(keys({ section: maths.id })[0]).places.includes(next)); ok('moving loses nothing', keys({ section: maths.id }).sort().join() === first.slice().sort().join());
    ARRANGE.move(maths, next, 1); ok('moved back is the first order', !Object.keys(ARRANGE.now().order).length && keys({ section: maths.id }).join() === first.join());
    ARRANGE.take({ hidden: ['i:gone'], order: { 'h:school': ['s:gone', 's:maps'] } }); ok('an order from another version', ARRANGE.list(LIB.shelves[0]).length === LIB.shelves[0].sections.length && libCount(LIB.items) === all); ARRANGE.take({ hidden: 3, order: { a: 4 } }); ok('a damaged one', libCount(LIB.items) === all);
    ARRANGE.take(null); Object.assign(state.lib, { shelf: '', section: '', group: '', q: '', tags: [] }); return out;
  })()`);
  need('arrange', !arranged.length, arranged.join('; '));
  // V12.0: every card has its picture and says what it holds; every setting named in INSIDE is there, with a noun, and its choices can be opened
  const cards = run(`(() => { const out = []; LIB.items.forEach(it => { if (!thumbOf(it)) out.push('no picture: ' + it.key + ' (node tools/make-thumbs.js <page> --missing)'); });
    [...INSIDE].forEach(([number, [key, noun]]) => { const it = LIB.byKey.get(number), found = it && insideOf(it); if (!found) out.push('nothing inside ' + number + ' ' + key); else if (found.count < 2) out.push('fewer than two inside ' + number); if (!NOUNS[noun]) out.push('no noun ' + noun); });
    LIB.items.filter(it => it.bundle).forEach(it => it.bundle.forEach(one => { try { partName(one); } catch (fault) { out.push('no name for ' + one.key + ' inside ' + it.key); } })); return out; })()`);
  need('cards', !cards.length, cards.slice(0, 12).join('; '));
  // V12.1: every choice of the Output window has its button in the short menu, and every page and drawing can be laid out for the printer
  const outs = run(`(() => { const out = [], body = ${JSON.stringify(fs.readFileSync(require('path').join(__dirname, '..', 'src', 'body.part.html'), 'utf8'))}; OUTPUTS.LIST.forEach(row => { if (!body.includes('id="' + row[0] + '"')) out.push('no button: ' + row[0]); }); Object.keys(OUTPUTS.WHY).forEach(id => { if (!OUTPUTS.LIST.some(row => row[0] === id)) out.push('not in the window: ' + id); }); return out; })()`);
  need('outputs', !outs.length, outs.join('; '));
  // V12.2: "Update now" reads the version and the file from the front page of the website, and knows which of two versions is newer
  const front = run(`(() => { const out = [], got = INSTALL.readFront(${JSON.stringify(fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8'))}); if (!got || got.version !== APP_VERSION || !/^Releases.V[0-9]+.Guyanonymous_Atelier_v[0-9]+[.]html$/.test(got.file)) out.push('index.html cannot be read: ' + JSON.stringify(got));
    [['12.2', '12.1', true], ['12.10', '12.9', true], ['13.0', '12.10', true], ['12.2', '12.2', false], ['12.1', '12.2', false], ['12', '12.0', false], ['9.9', '12.0', false]].forEach(([one, two, want]) => { if (INSTALL.newer(one, two) !== want) out.push(one + ' against ' + two); }); if (INSTALL.readFront('<title>Not found</title>')) out.push('a wrong page is taken for the front page'); return out; })()`);
  need('update', !front.length, front.join('; '));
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
    return misses.filter(s => { if (/\\p{L}\\u2060/u.test(s)) return false; /* words marked to stay English (PUNCT.en) */ if (/§\\{|\\^/.test(s) || asis.includes(s)) return false; return s.split(/[.:;] /).some(one => { const f = cut(one); return !there.includes(f) || (here.includes(f) && f.trim().includes(' ')); }); });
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
    en: /\b(maths|anticlockwise|center(s|ed|ing)?|catalog|gray|favorite|behavior|organis(?!m)\w*|idealis\w*|normalis\w*|stylis(?!h|t)\w*|summaris\w*)\b/i,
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
      else if (p.type === 'wordmix') ['kitchen, castle, A', 'Q'].forEach(mix => ['full', '2'].forEach(mixFor => tries.push({ list: 'mix', mix, mixFor, mixMany: 0, mixLong: 60 })));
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
  const lists = run(`Object.keys(GX).map(id => [id, GX[id].params]).concat(Object.keys(CLASSIC_ADV).map(id => [id, CLASSIC_ADV[id]]), [['plates', PLATE_ADV], ['lissajous', LISS_ADV]], FX.stages.map(s => ['effect ' + s.id, s.params || []]))`);
  let tips = 0;
  for (const [id, params] of lists) {
    const keys = params.map(p => p.k);
    checks++;
    if (new Set(keys).size !== keys.length) fail(`settings of ${id}`, 'two settings share a key: ' + keys.filter((k, i) => keys.indexOf(k) !== i).join(', '));
    for (const p of params) { if (p.t === 'data') continue; checks++; tips++; if (!p.tip) fail(`setting ${id}: ${p.label}`, 'has no explanation (tip)'); else if (p.tip.length > 190) fail(`setting ${id}: ${p.label}`, `its explanation is ${p.tip.length} characters long`); }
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

// V11: the base for real things (src/js/make.js): shapes with known answers, then every design taken apart into faces.
// --detail prints a line for each design
if (!only || only === 'make') {
  const { makeCapture, makeFaces, makeOffset, makeGroups, makeReplay, mkArea, VectorRecorder, state } = run('({ makeCapture, makeFaces, makeOffset, makeGroups, makeReplay, mkArea, VectorRecorder, state })');
  const need = (what, ok, why) => { checks++; if (!ok) fail('make ' + what, why === undefined ? 'not so' : why); };
  const near = (what, got, want, tol) => need(what, Math.abs(got - want) <= tol, `${got}, should be ${want} (within ${tol})`);
  const sum = list => list.reduce((s, v) => s + v, 0), line = (...pts) => ({ pts, closed: false }), ring = (...pts) => ({ pts, closed: true });
  const box = (x0, y0, x1, y1) => ring([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
  // a circle as the drawing code makes it: recorded with arc(), then read as lines
  const drawn = fn => { const rec = run('new MakeRecorder()'); rec.strokeStyle = '#000000'; fn(rec); return run('mkRead')(rec.ops, 0.05).lines; };
  const circle = (x, y, r) => drawn(c => { c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.stroke(); })[0];
  const own = pts => { let s = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s / 2; };
  const inPoly = (p, pts) => { let inside = false; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1])) inside = !inside; }); return inside; };

  // The outer outlines and Euler's formula, worked out here from the bare net, without the code that makes the faces
  function audit(faces) {
    const { X, Y, A, B, alive } = faces.net, at = new Map(), comp = new Map(); let E = 0, C = 0;
    A.forEach((a, e) => { if (!alive[e]) return; E++; [[a, B[e]], [B[e], a]].forEach(([p, q]) => { if (!at.has(p)) at.set(p, []); at.get(p).push(q); }); });
    const outlines = [];
    for (const first of at.keys()) {
      if (comp.has(first)) continue;
      C++; const todo = [first]; comp.set(first, C); let left = first;
      while (todo.length) { const n = todo.pop(); if (X[n] < X[left] || (X[n] === X[left] && Y[n] < Y[left])) left = n; at.get(n).forEach(m => { if (!comp.has(m)) { comp.set(m, C); todo.push(m); } }); }
      // round the outside: at every node the first line, turning from the way back
      const pts = []; let n = left, from = Math.PI, first2 = null, guard = 0;
      while (guard++ < 1e6) {
        let best = null, turn = Infinity;
        at.get(n).forEach(m => { let t = (Math.atan2(Y[m] - Y[n], X[m] - X[n]) - from) % (2 * Math.PI); if (t <= 1e-12) t += 2 * Math.PI; if (t < turn) { turn = t; best = m; } });
        if (n === left && first2 === best) break; if (first2 === null) first2 = best;
        pts.push([X[n], Y[n]]); from = Math.atan2(Y[n] - Y[best], X[n] - X[best]); n = best;
      }
      outlines.push({ pts, area: Math.abs(own(pts)) });
    }
    const tops = outlines.filter(o => !outlines.some(k => k !== o && k.area > o.area && inPoly(o.pts[0], k.pts)));
    return { V: at.size, E, C, area: sum(tops.map(o => o.area)), tops };
  }
  // what must hold for every net of lines
  function sound(what, faces, points) {
    if (faces.tooMany) { need(what, false, `too many lines: ${faces.count}`); return null; }
    const a = audit(faces), F = faces.length + faces.stats.small, all = sum(faces.map(f => f.area));
    need(what + ': V - E + F = 1 + C', a.V - a.E + (F + 1) === 1 + a.C, `V ${a.V}, E ${a.E}, F ${F} and the outside, C ${a.C}`);
    need(what + ': areas', !faces.stats.small && Math.abs(all - a.area) <= 1e-6 * Math.max(1, a.area), `the faces have ${all.toFixed(4)} mm², the outlines ${a.area.toFixed(4)}, ${faces.stats.small} left out`);
    let wrong = 0, seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, xs = a.tops.flatMap(o => o.pts.map(p => p[0])), ys = a.tops.flatMap(o => o.pts.map(p => p[1])), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const boxes = faces.map(f => [Math.min(...f.pts.map(p => p[0])), Math.max(...f.pts.map(p => p[0])), Math.min(...f.pts.map(p => p[1])), Math.max(...f.pts.map(p => p[1]))]);
    for (let i = 0; i < points; i++) {
      const p = [x0 + (x1 - x0) * rnd(), y0 + (y1 - y0) * rnd()], inside = a.tops.some(o => inPoly(p, o.pts));
      const hits = faces.filter((f, k) => p[0] >= boxes[k][0] && p[0] <= boxes[k][1] && p[1] >= boxes[k][2] && p[1] <= boxes[k][3] && inPoly(p, f.pts) && !f.holes.some(h => inPoly(p, h))).length;
      if (hits !== (inside ? 1 : 0)) wrong++;
    }
    // (a point within 0.002 mm of a line may fall on the wrong side, since straight points are left out of the outlines)
    need(what + ': each place in one face', wrong <= points / 500, `${wrong} of ${points} places are in no face or in two`);
    faces.forEach((f, i) => { if (!(f.inR > 0) || !inPoly(f.centre, f.pts) || f.holes.some(h => inPoly(f.centre, h)) || Math.PI * f.inR * f.inR > f.area * 1.0001 || !(f.minAngle >= 0 && f.minAngle <= 180)) need(`${what}: face ${i}`, false, `inR ${f.inR}, area ${f.area}, corner ${f.minAngle}`); });
    return a;
  }
  const facesOf = (lines, opts) => makeFaces(lines, Object.assign({ net: true, minArea: 0 }, opts));

  /* ---- known answers ---- */
  let f = facesOf([box(-10, -10, 10, 10), line([-10, -10], [10, 10]), line([-10, 10], [10, -10])]);
  sound('square with diagonals', f, 200); need('square with diagonals', f.length === 4 && f.every(k => Math.abs(k.area - 100) < 1e-9 && Math.abs(k.minAngle - 45) < 1e-6 && !k.curved && k.pts.length === 3), `${f.length} faces`);
  near('square with diagonals: inner circle', f[0].inR, 10 / (1 + Math.SQRT2), 0.03);
  let g = makeGroups(f); need('square with diagonals: groups', g.length === 1 && g[0].count === 4 && g[0].name === 'A' && f.every(k => k.group === 'A'), JSON.stringify(g.map(k => k.count)));

  // two circles of radius 20, their middles 20 apart: the lens has an exact formula. Flattened circles lose at most 2/3 of 0.05 mm along the edge
  f = facesOf([circle(-10, 0, 20), circle(10, 0, 20)]); sound('two circles', f, 300);
  const lens = 2 * 400 * Math.acos(0.5) - 10 * Math.sqrt(1600 - 400), whole = Math.PI * 400, lose = r => 2 * Math.PI * r * 0.05 * 2 / 3;
  need('two circles', f.length === 3 && f.every(k => k.curved && !k.holes.length), `${f.length} faces`);
  const byArea = f.slice().sort((p, q) => p.area - q.area);
  near('two circles: lens', byArea.find(k => k.inR < 10.1 && Math.abs(k.centre[0]) < 0.1).area, lens, lose(20)); near('two circles: lens corner', byArea.find(k => Math.abs(k.centre[0]) < 0.1).minAngle, 120, 0.5);
  f.filter(k => Math.abs(k.centre[0]) > 1).forEach(k => { near('two circles: moon', k.area, whole - lens, lose(20)); near('two circles: moon corner', k.minAngle, 60, 0.5); });
  const fine = run('mkRead')((() => { const rec = run('new MakeRecorder()'); rec.strokeStyle = '#000'; [-10, 10].forEach(x => { rec.beginPath(); rec.arc(x, 0, 20, 0, 2 * Math.PI); rec.stroke(); }); return rec.ops; })(), 0.001).lines;
  near('two circles, finer curves', facesOf(fine, { snap: 0.002 }).find(k => Math.abs(k.centre[0]) < 0.1).area, lens, 0.12);

  f = facesOf([box(-20, -20, 20, 20), circle(0, 0, 10)]); sound('circle in a square', f, 200);
  const outer = f.find(k => k.holes.length === 1), disc = f.find(k => !k.holes.length);
  need('circle in a square', f.length === 2 && outer && disc && disc.curved && disc.minAngle === 180 && Math.abs(outer.minAngle - 90) < 1e-6 && outer.curved, `${f.length} faces, corners ${f.map(k => k.minAngle)}`);
  near('circle in a square: disc', disc.area, Math.PI * 100, lose(10)); near('circle in a square: rest', outer.area + disc.area, 1600, 1e-6); near('circle in a square: disc radius', disc.inR, 10, 0.06);
  near('circle in a square: place for a number', outer.inR, (20 * Math.SQRT2 - 10) / (1 + Math.SQRT2), 0.08);
  need('circle with corners: 180 only without corners', facesOf([circle(0, 0, 0.8)])[0].minAngle === 180);

  // squares inside squares, three deep, and two islands in one hole
  f = facesOf([box(-30, -30, 30, 30), box(-20, -20, 20, 20), box(-15, -5, -5, 5), box(5, -5, 15, 5), box(-12, -2, -8, 2)]); sound('nested islands', f, 300);
  need('nested islands', f.length === 5 && f.map(k => k.holes.length).sort().join() === '0,0,1,1,2' && f.map(k => Math.round(k.area)).sort((p, q) => p - q).join() === '16,84,100,1400,2000', f.map(k => `${k.area.toFixed(1)}/${k.holes.length}`).join(' '));

  // a grid of 5 x 5 drawn square by square (each inner line twice), with long lines over it in other pieces
  const grid = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) grid.push(box(i * 7, j * 7, i * 7 + 7, j * 7 + 7));
  grid.push(line([3, 7], [29, 7]), line([35, 14], [-0, 14]), line([14, 1], [14, 33.3]));
  f = facesOf(grid); sound('grid with overlaps', f, 300); need('grid with overlaps', f.length === 25 && f.every(k => Math.abs(k.area - 49) < 1e-6 && k.pts.length === 4) && f.stats.edges === 60 + 4, `${f.length} faces, ${f.stats.edges} edges`);
  need('grid: one group', makeGroups(f).length === 1);

  f = facesOf([box(0, 0, 20, 10), line([10, 0], [10, 10]), line([10, 5], [20, 5]), line([0, 5.02], [9.98, 5.02])]); sound('T-junctions', f, 200);
  need('T-junctions', f.length === 4 && f.every(k => Math.abs(k.area - 50) < 0.6 && k.pts.length === 4), f.map(k => k.area.toFixed(2) + '/' + k.pts.length).join(' '));

  f = facesOf([box(0, 0, 20, 20), line([10, -5], [10, 12]), line([5, 5], [15, 5]), line([-8, 3], [-3, 3])]); sound('loose ends', f, 200);
  need('loose ends', f.length === 1 && Math.abs(f[0].area - 400) < 1e-9 && f[0].pts.length === 4 && !f[0].holes.length, f.map(k => k.area).join(' '));
  f = facesOf([box(0, 0, 20, 20), box(8, 8, 12, 12), line([0, 10], [8, 10]), box(30, 0, 40, 10), line([20, 5], [30, 5])]); sound('lines between outlines', f, 200);
  need('lines between outlines', f.length === 3 && f.some(k => k.holes.length === 1 && Math.abs(k.area - 384) < 1e-9), f.map(k => `${k.area}/${k.holes.length}`).join(' '));

  // many lines through nearly one point
  const star = []; for (let i = 0; i < 24; i++) { const a = Math.PI * i / 24, e = 0.002 * Math.sin(i * 5); star.push(line([30 * Math.cos(a) - e, 30 * Math.sin(a) + e], [-30 * Math.cos(a) - e, -30 * Math.sin(a) + e])); }
  star.push(circle(0, 0, 25)); f = facesOf(star); sound('lines through one point', f, 300); need('lines through one point', f.length === 48 && makeGroups(f).length === 1, `${f.length} faces, ${makeGroups(f).length} groups`);

  f = makeFaces([line([-50, 0], [50, 0]), line([0, -50], [0, 50])], { frame: { pts: circle(0, 0, 20).pts } }); need('frame', f.length === 4 && f.every(k => Math.abs(k.area - whole / 4) < lose(20)), `${f.length} faces`);
  f = makeFaces([line([-5, 0], [5, 0])], { frame: [[-5, -5], [5, -5], [5, 5], [-5, 5]], fills: [{ pts: [[-9, -9], [9, -9], [9, 9], [-9, 9]], col: '#ff0000', a: 1 }, { pts: [[-9, 0], [9, 0], [9, 9], [-9, 9]], col: '#0000ff', a: 0.5 }] });
  need('colours', f.length === 2 && f.map(k => k.col).sort().join() === '#800080,#ff0000', f.map(k => k.col).join());
  f = makeFaces([], { fills: [{ pts: [[0, 0], [4, 0], [4, 4], [0, 4]], col: '#112233', a: 1 }], fillEdges: true }); need('edges of fills', f.length === 1 && f[0].col === '#112233' && Math.abs(f[0].area - 16) < 1e-9);

  // circles that touch from inside: the crescent has a cusp (0 degrees, less the last bit that is thinner than snap)
  f = facesOf([circle(0, 0, 20), circle(10, 0, 10)]); sound('touching circles', f, 200); need('touching circles', f.length === 2 && f.some(k => k.minAngle === 180) && f.some(k => k.minAngle < 5), f.map(k => k.minAngle).join());

  /* ---- offsets ---- */
  const loopArea = loops => sum(loops.map(own)), sq = [[0, 0], [20, 0], [20, 20], [0, 20]];
  let o = makeOffset(sq, 2); need('inset of a square', o.length === 1 && Math.abs(own(o[0]) - 256) < 1e-9 && o[0].length === 4, JSON.stringify(o));
  o = makeOffset(sq.slice().reverse(), 2); near('inset of a square the other way round', loopArea(o), 256, 1e-9);
  near('outset of a square', loopArea(makeOffset(sq, -2)), 576, 1e-9); near('rounded outset of a square', loopArea(makeOffset(sq, -2, { round: true })), 400 + 160 + 4 * Math.PI, 0.3);
  o = makeOffset([[0, 0], [40, -2], [40, 2]], -3); need('outset of a needle', o.length === 1 && Math.abs(Math.min(...o[0].map(p => p[0])) + 3) < 0.01, JSON.stringify(o));
  need('inset to nothing', makeOffset(sq, 10.01).length === 0 && makeOffset(sq, 30).length === 0);
  const bell = [[0, 0], [20, 0], [20, 8], [30, 8], [30, 0], [50, 0], [50, 20], [30, 20], [30, 12], [20, 12], [20, 20], [0, 20]];
  o = makeOffset(bell, 1); need('inset of a dumbbell', o.length === 1); near('inset of a dumbbell', loopArea(o), 2 * 18 * 18 + 12 * 2, 0.05);
  o = makeOffset(bell, 3); need('inset that splits in two', o.length === 2 && o.every(k => Math.abs(own(k) - 196) < 0.05), o.map(own).join(' '));
  // the teeth of a wall come off one by one; their feet stand at the same height but for rounding
  const wall = [[32.4, 32.4], [-32.4, 32.4], [-32.4, 33.48]]; for (let i = 0; i < 8; i++) { const x = -28.35 + 8.1 * i; wall.push([x, 33.48], [x, 40.32], [x + 4.05, 40.32], ...(i < 7 ? [[x + 4.05, 33.48]] : [])); }
  o = makeOffset(wall, 0.6); need('inset of a wall with teeth', o.length === 8 && o.every(k => !k.hole && Math.abs(own(k) - 2.85 * 6.72) < 0.02), o.map(k => own(k).toFixed(2)).join(' '));
  const cee = [[0, 0], [30, 0], [30, 13], [26, 13], [26, 4], [4, 4], [4, 26], [26, 26], [26, 17], [30, 17], [30, 30], [0, 30]];
  o = makeOffset(cee, -3); need('outset that closes a ring', o.length === 2 && !!o[1].hole && own(o[1]) < 0, o.map(own).join(' ')); near('outset that closes a ring', loopArea(o), 36 * 36 - 16 * 16, 0.1);
  o = makeOffset(sq, 2, { holes: [[[8, 8], [12, 8], [12, 12], [8, 12]]] }); near('inset with a hole', loopArea(o), 256 - 64, 0.02); need('inset with a hole', o.length === 2 && !!o[1].hole);
  o = makeOffset(sq, 3, { holes: [[[5, 5], [15, 5], [15, 15], [5, 15]]] }); need('inset with a hole that eats everything', o.length === 0, o.map(own).join(' '));
  near('inset of a circle', loopArea(makeOffset(circle(0, 0, 10).pts, 4)), Math.PI * 36, 1.6);
  const starPts = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 8 : 20, a = Math.PI * i / 5; return [r * Math.cos(a), r * Math.sin(a)]; });
  o = makeOffset(starPts, 1.5); need('inset of a star', o.length === 1 && o[0].length === 10);
  // every point of an inset lies the right distance from the edge, never closer
  const distTo = (p, pts) => Math.min(...pts.map((a, i) => { const b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }));
  [[bell, 3], [cee, 1.2], [starPts, 1.5], [starPts, 4]].forEach(([pts, d], i) => makeOffset(pts, d).forEach(lp => lp.forEach(p => { if (!inPoly(p, pts) || distTo(p, pts) < d - 0.01) need(`inset ${i} keeps its distance`, false, `${distTo(p, pts)} instead of ${d}`); })));

  // a square painted as four squares that meet in its middle
  f = makeFaces([box(0, 0, 10, 10)], { fills: [[0, 0], [5, 0], [0, 5], [5, 5]].map(([x, y]) => ({ pts: [[x, y], [x + 5, y], [x + 5, y + 5], [x, y + 5]], col: '#204060', a: 0.5 })) }); need('a piece painted in parts', f.length === 1 && f[0].col === '#90a0b0', f[0] && f[0].col);

  /* ---- groups ---- */
  const move = (pts, a, dx, dy, mir) => pts.map(([x, y]) => { const y2 = mir ? -y : y; return [Math.cos(a) * x - Math.sin(a) * y2 + dx, Math.sin(a) * x + Math.cos(a) * y2 + dy]; });
  const ell = [[0, 0], [9, 0], [9, 3], [3, 3], [3, 6], [0, 6]], tri = [[0, 0], [8, 0], [0, 6]];
  f = facesOf([ring(...ell), ring(...move(ell, 1, 30, 0)), ring(...move(ell, 2.3, 60, 0, true)), ring(...tri), ring(...move(tri, 4, 90, 0, true)), ring(...move(tri, 0.4, 120, 0)), ring(...move(tri.map(([x, y]) => [x * 1.05, y * 1.05]), 0.4, 150, 0)), circle(0, 60, 5), circle(33.3, 60, 5), box(200, 0, 206, 4)].map((l, i) => (i === 3 ? ring(...move(tri, 0, 0, 30)) : l)));
  g = makeGroups(f); need('groups', g.map(k => k.count).sort().join() === '1,1,2,3,3' && g.map(k => k.name).join('') === 'ABCDE', g.map(k => `${k.name} ${k.count} ${k.area.toFixed(1)}`).join(', '));
  need('groups: mirrored', g.filter(k => k.count === 3).every(k => k.mirrored.filter(Boolean).length >= 1) && g.find(k => k.curved).mirrored.every(v => !v), JSON.stringify(g.map(k => k.mirrored)));
  need('groups by colour', makeGroups([{ ...f[0], col: '#ff0000' }, { ...f[0], col: '#00ff00' }], { byColour: true }).length === 2);

  /* ---- recording and drawing again ---- */
  let lines = drawn(c => { c.save(); c.translate(3, 4); c.rotate(0.5); c.scale(-2, 2); c.lineWidth = 0.5; c.beginPath(); c.arc(1, 0, 5, 0.2, 1.4); c.stroke(); c.setLineDash([1, 2]); c.beginPath(); c.moveTo(0, 0); c.lineTo(5, 0); c.lineTo(5, 5); c.closePath(); c.stroke(); c.restore(); c.beginPath(); c.moveTo(0, 0); c.lineTo(1, 0); c.stroke(); });
  need('reading: transforms', lines.length === 3 && lines[0].kind === 'arc' && Math.abs(lines[0].arc.r - 10) < 1e-9 && Math.abs(lines[0].w - 1) < 1e-9 && lines[0].pts.every(p => Math.abs(Math.hypot(p[0] - lines[0].arc.cx, p[1] - lines[0].arc.cy) - 10) < 1e-9), JSON.stringify(lines[0]).slice(0, 300));
  const ar = lines[0].arc, last = lines[0].pts[lines[0].pts.length - 1]; near('reading: end of an arc', Math.hypot(ar.cx + ar.r * Math.cos(ar.a1) - last[0], ar.cy + ar.r * Math.sin(ar.a1) - last[1]), 0, 1e-6);
  need('reading: dashes and closed paths', lines[1].closed && lines[1].pts.length === 3 && lines[1].dash.join() === '2,4' && lines[2].dash === null && !lines[2].closed && lines[2].w === 1, JSON.stringify(lines.slice(1)));
  lines = drawn(c => { c.save(); c.beginPath(); c.arc(0, 0, 10, 0, 2 * Math.PI); c.clip(); c.beginPath(); c.moveTo(-20, 0); c.lineTo(20, 0); c.stroke(); c.save(); c.beginPath(); c.rect(0, -20, 40, 40); c.clip(); c.beginPath(); c.arc(0, 0, 5, 0, 2 * Math.PI); c.stroke(); c.restore(); c.beginPath(); c.arc(0, 0, 5, 0, 2 * Math.PI); c.stroke(); c.restore(); c.beginPath(); c.moveTo(-20, 1); c.lineTo(20, 1); c.stroke(); });
  need('reading: clips', lines.length === 4 && Math.abs(lines[0].pts[0][0] + 10) < 1e-6 && lines[0].pts.length === 2 && !lines[1].closed && Math.abs(Math.abs(lines[1].arc.a1 - lines[1].arc.a0) - Math.PI) < 1e-3 && lines[1].pts.every(p => p[0] > -1e-6) && lines[2].closed && lines[3].pts[0][0] === -20, JSON.stringify(lines.map(l => [l.pts.length, l.arc])));
  const fillsOf = fn => { const rec = run('new MakeRecorder()'); rec.fillStyle = '#336699'; fn(rec); return run('mkRead')(rec.ops, 0.05).fills; };
  let fl = fillsOf(c => { c.beginPath(); c.arc(0, 0, 10, 0, 2 * Math.PI); c.moveTo(5, 0); c.arc(0, 0, 5, 2 * Math.PI, 0, true); c.rect(20, 0, 5, 5); c.fill(); c.beginPath(); c.arc(0, 0, 10, 0, 2 * Math.PI); c.moveTo(5, 0); c.arc(0, 0, 5, 0, 2 * Math.PI); c.fill(); });
  need('reading: fills with holes', fl.length === 3 && fl[0].holes.length === 1 && !fl[1].holes.length && !fl[2].holes.length && fl[2].col === '#336699', JSON.stringify(fl.map(k => [k.pts.length, k.holes.length])));
  // a clip that is not convex cuts a fill exactly
  fl = fillsOf(c => { c.beginPath(); ell.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip(); c.fillRect(1, 1, 7, 4); }); near('reading: a clip with a notch', sum(fl.map(k => Math.abs(own(k.pts)))), 7 * 2 + 2 * 2, 0.02);

  const fresh = () => { run("selectPattern(0); state.mode = 'guided'; rebuildGeometry();"); };
  fresh();
  const same = (p, q) => { if (p.length !== q.length) return `${p.length} and ${q.length} ops`; const ofOp = op => (op.t === 'fill' || op.t === 'text' ? Object.assign({}, op, { s: [op.s.r, op.s.g, op.s.b, op.s.a], font: String(op.font).replace(/[\d.]+(e-?\d+)?px/, 'px') }) : op), flat = v => (typeof v === 'number' ? [v] : Array.isArray(v) ? v.flatMap(flat) : v && typeof v === 'object' ? Object.keys(v).sort().flatMap(key => [key, ...flat(v[key])]) : [String(v)]); for (let i = 0; i < p.length; i++) { const a = flat(ofOp(p[i])), b = flat(ofOp(q[i])); if (a.length !== b.length || a.some((v, k) => (typeof v === 'number' ? Math.abs(v - b[k]) > 1e-6 * Math.max(1, Math.abs(v)) : v !== b[k]))) return `op ${i} (${p[i].t}) differs`; } return ''; };
  const again = (ops, what) => {
    const one = new VectorRecorder(); makeReplay(ops, one, 1, 0, 0); let why = same(one.ops.slice(1, -1), ops); need(`${what}: drawn again`, !why, why);
    const two = new VectorRecorder(), three = new VectorRecorder(); makeReplay(ops, two, 4, 30, -20); makeReplay(two.ops.slice(1, -1), three, 0.25, -7.5, 5); why = same(three.ops.slice(1, -1), ops); need(`${what}: larger, moved and back`, !why, why);
    checkOps(one.ops, what + ' drawn again');
  };
  const thin = new VectorRecorder(); thin.lineWidth = 2; thin.strokeStyle = '#00ff00'; makeReplay(makeCapture().ops, thin, 10, 0, 0, { lineScale: 0.1, only: op => op.t === 'stroke', ink: '#ff0000' });
  need('replay options', thin.ops.filter(k => k.t === 'stroke').every(k => k.s.r === 255 && k.s.lw < 1.5) && !thin.ops.some(k => k.t === 'fill' || k.t === 'text') && thin.lineWidth === 2 && thin.strokeStyle === '#00ff00');

  /* ---- every design ---- */
  const print = () => JSON.stringify(run(`(() => { const r = new VectorRecorder(); drawScene(r, 900, 600, { forExport: true }); return [state, r.ops, GEN_CACHE.gxNote, currentPattern()._steps, currentPattern().subtitle, currentPattern().ratioText, currentPattern().angleText, currentPattern().defaultFold, perspHandles]; })()`));
  const geom = () => run('currentGeom'), detail = process.argv.includes('--detail'), over = [], none = []; let designs = 0, count = 0, slow = [0, ''];
  function design(what, opts) {
    designs++; errors.length = 0; const before = print(), was = geom(); let cap;
    try { cap = makeCapture(opts); } catch (e) { need(what, false, e.stack.slice(0, 300)); return null; }
    need(what + ': the screen as it was', print() === before && geom() === was, 'the state or the drawing on screen has changed');
    if (errors.length) need(what, false, errors[0].slice(0, 200));
    if (!cap) { need(what, false, 'nothing captured'); return null; }
    const flat = JSON.stringify([cap.ops, cap.lines, cap.fills, cap.clip, cap.box]); need(what + ': numbers', !/null,null|NaN/.test(flat) && cap.lines.every(l => l.pts.length > 1 && l.pts.every(p => Number.isFinite(p[0]) && Number.isFinite(p[1]))));
    need(what + ': something in it', cap.lines.length + cap.fills.length > 0); need(what + ': title', !!cap.title);
    if (cap.clip) { const lim = run('mkBox')([cap.clip.pts]); need(what + ': within its clip', cap.box.x0 > lim.x0 - 0.05 && cap.box.x1 < lim.x1 + 0.05 && cap.box.y0 > lim.y0 - 0.05 && cap.box.y1 < lim.y1 + 0.05, JSON.stringify([cap.box, lim])); }
    again(cap.ops, what);
    const t = Date.now(), faces = facesOf(cap.lines, { frame: cap.clip, fills: cap.fills }), ms = Date.now() - t;
    if (faces.tooMany) { over.push(`${what} (${faces.count})`); return cap; }
    if (faces.length) sound(what, faces, 400); else none.push(what);
    const t2 = Date.now(), groups = makeGroups(faces.filter(k => k.area >= 0.05)), ms2 = Date.now() - t2; count += faces.length;
    if (ms + ms2 > slow[0]) slow = [ms + ms2, what];
    if (detail) console.log(`  ${what}: ${cap.lines.length} lines, ${cap.fills.length} fills, ${faces.stats.segs} short lines, ${faces.stats.nodes} nodes, ${faces.length} faces in ${ms} ms, ${groups.tooMany ? 'too many' : groups.length} groups in ${ms2} ms${cap.clip ? ', clip' : ''}`);
    return cap;
  }
  for (let i = 0, n = run('PATTERNS.length'); i < n; i++) { run(`selectPattern(${i}); state.mode = 'guided'; state.illumination = 'lapis'; rebuildGeometry();`); design('plate ' + run(`PATTERNS[${i}].id`)); }
  for (const id of run('GENERATORS_LIST.map(k => k.id)')) { run(`state.mode = 'generators'; state.generators.activeId = '${id}'; state.generators.stepIndex = 2;`); design('generator ' + id); }
  // settings with many islands whose edges meet at one height
  for (const [id, set] of [['aperiodic', { inside: 'small' }], ['apollonian', { inside: 'rings' }], ['lissajous-table', { phase: 0 }], ['truchet-tiles', { _t: 17 }]]) { run(`state.mode = 'generators'; state.generators.activeId = '${id}'; globalThis.__keepExt = Object.assign({}, state.generators.ext['${id}']); Object.assign(state.generators.ext['${id}'], ${JSON.stringify(set)})`); design(`generator ${id} ${JSON.stringify(set)}`); run(`state.generators.ext['${id}'] = globalThis.__keepExt`); }
  run(`state.illumination = 'none'; state.mode = 'lissajous'; state.lissajous.stepIndex = 1;`); design('lissajous');
  run(`state.mode = 'perspective'`); for (let i = 0, n = run('PERSPECTIVE_LESSONS.length'); i < n; i++) { run(`state.perspective.lessonIndex = ${i}`); design(`perspective ${i + 1}`); }
  run('state.perspective.lessonIndex = 0');
  // an odd screen: practice mode, another step, bands, dual lines, comparison, instruments, ink in the colour of the guides, 3 x 3 tiles
  const tiling = run('PATTERNS.findIndex(p => p.islamic && !p.single)');
  run(`selectPattern(${tiling}); Object.assign(state, { mode: 'guided', currentStep: 1, stepProgress: 0.4, strapwork: true, showDual: true, inkColor: GUIDE_COLOR, tileCount: 3 }); state.compare.on = true; rebuildGeometry();`);
  const odd = design('odd screen'); need('odd screen', odd && odd.lines.length > 50 && odd.lines.every(l => l.col === '#8b6c42') && odd.tileCount === 1 && !!odd.clip.circle && Math.abs(odd.clip.circle.r - 45) < 1e-6, odd && JSON.stringify([odd.lines.length, odd.lines[0] && odd.lines[0].col, odd.clip && odd.clip.circle]));
  const wide = design('three tiles wide', { tileCount: 3 }); need('three tiles wide', wide && wide.tileCount === 3 && Math.abs(wide.box.w - 270) < 0.01 && Math.abs(wide.box.h - 270) < 0.01, wide && JSON.stringify(wide.box));
  const woven = design('woven bands', { strapwork: true }); need('woven bands', woven && woven.lines.some(l => l.w > 0.6));
  run(`Object.assign(state, { currentStep: 4, stepProgress: 1, strapwork: false, showDual: false, inkColor: '#241f1c', tileCount: 1, mode: 'practice', userStrokes: [{ type: 'line', x1: 0, y1: 0, x2: 9, y2: 9 }] }); state.compare.on = false; rebuildGeometry();`); design('practice');
  // a drawing that fails leaves nothing behind
  run(`state.userStrokes = []; state.mode = 'lissajous'; state.lissajous.stepIndex = 2; globalThis.__keepLiss = drawLissajousLab; drawLissajousLab = () => { throw new Error('broken'); };`);
  const was = run('JSON.stringify([state, GEN_LOOK])'); let thrown = false; try { makeCapture(); } catch (e) { thrown = /broken/.test(e.message); }
  run('drawLissajousLab = globalThis.__keepLiss'); need('a drawing that fails', thrown && run('JSON.stringify([state, GEN_LOOK])') === was, thrown ? 'the state has changed' : 'the error was lost');
  run(`state.mode = 'paper'`); need('paper', makeCapture() === null); fresh();

  /* ---- speed and the limit ---- */
  const many = []; for (let i = 0; i < 100; i++) for (let k = 0; k < 200; k++) { const x = i - 50, y = k / 2 - 50; many.push(line([x + 0.3 * Math.sin(k), y], [x + 0.3 * Math.sin(k + 1), y + 0.5]), line([y, x + 0.3 * Math.sin(k)], [y + 0.5, x + 0.3 * Math.sin(k + 1)])); }
  let t = Date.now(); f = facesOf(many); const long = Date.now() - t; sound('40000 short lines', f, 300); need('40000 short lines: time', long < 8000, `${long} ms`);
  const extra = many.concat(many.map(l => line(...l.pts.map(p => [p[0] + 0.21, p[1] + 0.17])))); t = Date.now(); f = makeFaces(extra); need('over the limit', f.tooMany === true && f.count === 80000 && Date.now() - t < 1000, JSON.stringify(f).slice(0, 80));
  console.log(`make: ${designs} designs taken apart into ${count} faces; slowest ${slow[1]} (${slow[0]} ms); 40000 short lines in ${long} ms${none.length ? '; without a closed piece: ' + none.join(', ') : ''}${over.length ? '; over the limit: ' + over.join(', ') : ''}`);
}

// Repeat tiles (idea 22): every drawing that repeats gives a tile whose edges match, a wrong shift is noticed, and the other ways fit too
if (!only || only === 'maketile') {
  const tool = run('({ mtRepeat, mtRect, mtPlan, mtCheck, mtField, mtSVG, mtPixels, mtCut })'), std = run('ctlDefaults(MT_SETTINGS(true, false))');
  const need = (what, ok, why) => { checks++; if (!ok) fail('maketile ' + what, why === undefined ? 'not so' : why); }, plans = { own: 0, laid: 0 }; let slow = [0, ''];
  const inPoly = (at, pts) => { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const p = pts[j], q = pts[i]; if ((p[1] > at[1]) !== (q[1] > at[1]) && at[0] < p[0] + (q[0] - p[0]) * (at[1] - p[1]) / (q[1] - p[1])) inside = !inside; } return inside; };
  const words = check => `sides ${check.sides.bad.toFixed(2)} mm, top and bottom ${check.ends.bad.toFixed(2)} mm are different`;
  const everything = () => run('JSON.stringify([state, linkPayload(), settingsSnapshot().state, GEN_LOOK])');
  const wish = set => Object.assign({}, std, set);
  // the edges of the tile, and that nothing of the screen has changed
  function judge(what, set, kind) {
    const before = everything(), start = Date.now(), plan = tool.mtPlan(wish(set)); plans[kind]++;
    if (plan.why) { need(what, false, 'no tile, ' + plan.why); return null; }
    const check = tool.mtCheck(plan), ms = Date.now() - start; if (ms > slow[0]) slow = [ms, what];
    need(what + ', edges', check.ok, words(check)); need(what + ', the screen', everything() === before, 'the settings have changed');
    return plan;
  }
  const own = (what, set) => judge(what, Object.assign({ way: 'own' }, set), 'own'), lay = (what, set) => judge(what, set, 'laid');
  // Checked without the code of the tile: the drawing moved by each shift must fall on itself in the middle of the field, line on line and colour on colour
  function moved(what, bands) {
    const rep = tool.mtRepeat(), long = v => Math.hypot(v[0], v[1]), far = Math.max(long(rep.T1), long(rep.T2)), mid = rep.origin, reach = Math.min(40, far * 1.2), edge = reach + far + 1;
    const cap = tool.mtField(rep, reach + 2 * far + long(mid) + 4, [[mid[0] + edge, mid[1]], [mid[0], mid[1] + edge]], bands), grid = new Map(), size = 4;
    const cell = v => Math.floor(v / size), limit = edge + long(mid) + 8;
    cap.lines.forEach(line => {
      const pts = line.closed ? line.pts.concat([line.pts[0]]) : line.pts;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], q = pts[i], x0 = Math.max(-limit, Math.min(p[0], q[0]) - 0.1), x1 = Math.min(limit, Math.max(p[0], q[0]) + 0.1), y0 = Math.max(-limit, Math.min(p[1], q[1]) - 0.1), y1 = Math.min(limit, Math.max(p[1], q[1]) + 0.1);
        for (let x = cell(x0); x <= cell(x1); x++) for (let y = cell(y0); y <= cell(y1); y++) { const key = x + ',' + y; if (!grid.has(key)) grid.set(key, []); grid.get(key).push({ p, q, line }); }
      }
    });
    const off = (at, p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], sq = dx * dx + dy * dy, part = sq ? Math.max(0, Math.min(1, ((at[0] - p[0]) * dx + (at[1] - p[1]) * dy) / sq)) : 0; return Math.hypot(at[0] - p[0] - part * dx, at[1] - p[1] - part * dy); };
    const shifts = [rep.T1, rep.T2, rep.T1.map(v => -v), rep.T2.map(v => -v)], points = [];
    grid.forEach(list => list.forEach(({ p, q, line }) => { const n = Math.min(200, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3) || 1); for (let i = 0; i < n; i++) { const part = (i + 0.37) / n, at = [p[0] + (q[0] - p[0]) * part, p[1] + (q[1] - p[1]) * part]; if (Math.hypot(at[0] - mid[0], at[1] - mid[1]) <= reach) points.push([at, line]); } }));
    const step = Math.max(1, Math.floor(points.length / 1200)); let bad = 0, asked = 0;
    for (let i = 0; i < points.length; i += step) shifts.forEach(v => { const [at, line] = points[i], to = [at[0] + v[0], at[1] + v[1]]; asked++; if (!(grid.get(cell(to[0]) + ',' + cell(to[1])) || []).some(seg => seg.line.col === line.col && Math.abs(seg.line.w - line.w) < 1e-6 && off(to, seg.p, seg.q) < 0.03)) bad++; });
    const colour = at => { for (let i = cap.fills.length - 1; i >= 0; i--) { const f = cap.fills[i]; if (inPoly(at, f.pts) && !f.holes.some(h => inPoly(at, h))) return f.col + f.a; } return ''; };
    let seed = 11, wrong = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    if (cap.fills.length) for (let i = 0; i < 60; i++) { const at = [mid[0] + (rnd() * 2 - 1) * reach * 0.7, mid[1] + (rnd() * 2 - 1) * reach * 0.7], first = colour(at); shifts.forEach(v => { if (colour([at[0] + v[0], at[1] + v[1]]) !== first) wrong++; }); }
    need(what + ', moved on itself', (asked > 0 || cap.fills.length > 0) && bad === 0 && wrong <= 1, `${bad} of ${asked} points of lines and ${wrong} of 240 colours do not fall on themselves`);
  }

  /* ---- the smallest rectangle, against numbers worked out by hand ---- */
  const r3 = Math.sqrt(3), rect = (one, two) => { const f = tool.mtRect(one, two); return f && [f.w, f.h, f.angle * 180 / Math.PI, f.count].map(v => +v.toFixed(6)).join(' '); };
  const same = (what, one, two, want) => { const got = rect(one, two); need('rectangle, ' + what, got === want, got + ', should be ' + want); };
  same('hexagonal', [10, 0], [5, 5 * r3], `10 ${+(10 * r3).toFixed(6)} 0 2`);
  same('other sides of the same lattice', [25, 5 * r3], [-15, -5 * r3], `10 ${+(10 * r3).toFixed(6)} 0 2`);
  same('turned square', [8, 6], [-6, 8], '10 10 36.869898 1');
  same('lies straight when it can', [5, 5], [5, -5], '10 10 0 2');
  same('slanted by a quarter', [8, 0], [2, 9], '8 36 0 4');
  same('none', [10, 0], [Math.PI, 9], null); same('no lattice', [10, 0], [10.001, 0], null);

  /* ---- plates ---- */
  const plain = "Object.assign(state, { mode: 'guided', illumination: 'none', strapwork: false, tileCount: 1, customFold: null, thetaOverride: null, deltaOverride: null, inkColor: '#241f1c' }); Object.assign(state.adv.plate, ctlDefaults(PLATE_ADV)); state.compare.on = false;";
  const tilings = run("PATTERNS.map((p, i) => (p.islamic && p.spec.kind === 'periodic' ? i : -1)).filter(i => i >= 0)"), others = run("PATTERNS.map((p, i) => (p.spec && p.spec.kind === 'periodic' ? -1 : i)).filter(i => i >= 0)");
  for (const i of tilings) {
    const name = 'plate ' + run(`PATTERNS[${i}].id`); run(`${plain} selectPattern(${i}); state.mode = 'guided'; state.illumination = 'lapis'; rebuildGeometry();`);
    own(name); moved(name);
    run('state.variationIndex = currentPattern().variations.length - 1; state.adv.plate.turn = 17; state.adv.plate.tile = 70; rebuildGeometry();'); own(name + ', turned, offset', { sx: 31, sy: -12 }); moved(name + ', turned, offset');
    run('state.strapwork = true; state.adv.plate.turn = 0; state.variationIndex = 0; rebuildGeometry();'); const band = own(name + ', woven', { bands: true }); need(name + ', woven, bands kept', band && band.tile.some(op => op.t === 'stroke' && op.s.lw > 0.6));
  }
  run(plain); for (const i of others) { run(`selectPattern(${i}); rebuildGeometry();`); need('plate without a repeat ' + run(`PATTERNS[${i}].id`), tool.mtRepeat() === null && tool.mtPlan(wish({ way: 'own' })).why === 'none'); }

  /* ---- generators ---- */
  const open = (id, set, extra) => run(`state.mode = 'generators'; state.generators.activeId = '${id}'; state.generators.stepIndex = 4; state.generators.ext['${id}'] = Object.assign(ctlDefaults(GX['${id}'] ? GX['${id}'].params : CLASSIC_ADV['${id}']), ${JSON.stringify(set || {})}); ${extra || ''}`);
  const tested = new Set();
  const both = (id, set, extra, how) => { tested.add(id); const name = `${id} ${JSON.stringify(set || {})}${extra ? ' ' + extra : ''}`; open(id, set, extra); if (!tool.mtRepeat()) { need(name, false, 'no repeat'); return; } own(name, how); moved(name, !!(how && how.bands)); };
  const lapis = "state.illumination = 'lapis';", bare = () => run("state.illumination = 'none'");
  for (const group of run('GX.wallpaper.params[0].opts.map(o => o[0])')) { both('wallpaper', { group }); both('wallpaper', { group, colour: false, msize: 45, spin: 40, motif: 'leaf', tall: 120, slant: 25, cell: 15, _t: 23, _s: 130 }); }
  for (const tiling of run('Object.keys(ISLAMIC.TILINGS)')) for (const dual of [false, true]) both('hankin', { tiling, dual, band: dual ? 1.5 : 0, colour: !dual, angle2: dual ? 0 : 35, delta: dual ? 0.1 : 0, edge: 9, mx: 40 });
  for (const set of run('TIL_STARTS').map(o => o.set).concat({ a12: 75, a4: 45, band: 1.5, weave: true }, { a12: 75, a4: 45, meet: 'straight', a3: 50, edge: 7 }, { tiles: '8,4.0.1', delta: 0.1, d8: 0.15, edge: 8 }, { tiles: '10', fill: 'tiles', _t: 25 })) both('build-tiling', set);
  both('hankin', { a8: 75, a4: 45, d8: 0.1, delta: 0.05, meet: 'straight', colour: true });
  for (const type of ['square', 'hex', 'rot4', 'glide']) { both('escher', { type }); both('escher', { type, mouth: true, _t: 30 }, lapis); bare(); both('escher', { type, colour: false, size: 14 }); }
  for (const motif of ['curves', 'petals', 'dots', 'classic', 'custom']) both('kaleido-studio', { mode: 'wallpaper', motif, fill: motif !== 'classic', lines: true, cell: 22 });
  for (const block of run('GX.quilt.params[0].opts.map(o => o[0])')) both('quilt', { block, repeat: '2' });
  for (const set of [{ repeat: '1', turn: 'four', swap: true, sash: 20 }, { repeat: '3', turn: 'quarter' }, { repeat: '3', turn: 'half', sash: 15, border: 12 }, { repeat: '2', turn: 'four', stitch: 'cross' }, { repeat: '4', swap: true, stitch: 'rings', sash: 8 }, { repeat: '4', stitch: 'cross', _d: 'dash', _t: 12 }]) both('quilt', Object.assign({ block: 'logcabin' }, set));
  for (const density of [0, 100]) { both('kolam', { density }); both('kolam', { density, shape: 'rect', n: 4, mirrors: true, style: 'sona', oneLine: false }); }
  for (const unit of run('GX.borders.params[0].opts.map(o => o[0])')) both('borders', { layout: 'band', unit });
  both('borders', { layout: 'band', rows: 1, alt: true, flip: true, colour: true }); both('borders', { layout: 'band', rows: 6, width: 17, gap: 200, colour: true, rules: false }, lapis); bare();
  for (const set of [{ kind: 'bulge', bulge: 0 }, { kind: 'bulge', bulge: 0, disc: true, colour: true, squares: 9 }, { kind: 'lines', angle: 90 }, { kind: 'lines', angle: 60, third: true, colour: true }, { kind: 'lines', angle: 0 }]) both('opart', set);
  for (const lean of [0, 100]) for (const mode of ['arcs', 'smith', 'multiscale']) both('truchet-tiles', { lean, split: 0 }, `state.generators.truchet.mode = '${mode}';`);
  run("state.generators.truchet.mode = 'arcs'");
  both('celtic-knots', {}, 'Object.assign(state.generators.celtic, { strands: 1, weave: false });'); both('celtic-knots', {}, 'Object.assign(state.generators.celtic, { strands: 1, weave: true, rows: 4 });', { bands: true });
  // cases of the V11 tools: tools/tests/repeats/<name>.json = [[id, settings, extra, how], ...]; a generator without any is tried as it opens
  { const dir = require('path').join(__dirname, 'tests', 'repeats'); for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => n.endsWith('.json')).sort() : []) for (const c of JSON.parse(fs.readFileSync(require('path').join(dir, f), 'utf8'))) both(...c); }
  for (const id of run('Object.keys(GX).filter(id => GX[id].repeat)')) if (!tested.has(id)) both(id, {});
  need('every generator with a repeat is tested', run('Object.keys(GX).filter(id => GX[id].repeat)').every(id => tested.has(id)) && run('Object.keys(MT_CLASSIC).sort().join()') === 'celtic-knots,truchet-tiles');
  for (const [id, set] of [['kolam', { density: 30 }], ['borders', { layout: 'ring' }], ['opart', { kind: 'circles' }], ['kaleido-studio', {}], ['aperiodic', {}], ['spirals', {}], ['truchet-tiles', { lean: 50 }]]) { open(id, set); need('no repeat claimed, ' + id, tool.mtRepeat() === null); }
  open('wallpaper', { group: 'p1', slant: 33, tall: 100 }); need('no rectangle fits', tool.mtPlan(wish({ way: 'own' })).why === 'far');

  // the number of lines that run on, counted by hand in the drawing: two at each star tip and two at the squares; p4g has two mirrors and two glide lines
  run(`${plain} selectPattern(PATTERNS.findIndex(p => p.id === 'islamic-periodic-4.8.8')); rebuildGeometry();`); const four = tool.mtCheck(tool.mtPlan(wish({ way: 'own' }))); need('lines counted, 4.8.8', four.sides.lines === 4 && four.ends.lines === 4, `${four.sides.lines} and ${four.ends.lines}`);
  open('wallpaper', { group: 'p4g' }); const glide = tool.mtCheck(tool.mtPlan(wish({ way: 'own' }))); need('lines counted, p4g', glide.sides.lines === 4 && glide.ends.lines === 4, `${glide.sides.lines} and ${glide.ends.lines}`);

  /* ---- a wrong shift must be noticed ---- */
  run('globalThis.__keepRepeat = mtRepeat;');
  const wrong = (what, how) => { run(`mtRepeat = () => { const rep = __keepRepeat(); rep.T1 = rep.T1.slice(); rep.T2 = rep.T2.slice(); (${how})(rep); return rep; }`); const plan = tool.mtPlan(wish({ way: 'own' })), check = plan.why ? null : tool.mtCheck(plan); run('mtRepeat = __keepRepeat'); need('noticed, ' + what, !!check && !check.ok, plan.why || 'the check says the edges match'); };
  const errorsMade = [['everything 1 % too large', 'rep => { rep.T1 = rep.T1.map(v => v * 1.01); rep.T2 = rep.T2.map(v => v * 1.01); }'], ['0.2 mm too tall', 'rep => { const part = 1 + 0.2 / Math.abs(rep.T2[1]); rep.T1[1] *= part; rep.T2[1] *= part; }'], ['half of T1', 'rep => { rep.T1 = rep.T1.map(v => v / 2); }']];
  for (const name of ['4.8.8', '3.12.12', '4.6.12']) { run(`${plain} selectPattern(PATTERNS.findIndex(p => p.id === 'islamic-periodic-${name}')); rebuildGeometry();`); for (const [what, how] of errorsMade) wrong(`${name}, ${what}`, how); }
  for (const group of ['pm', 'p4g', 'p31m']) { open('wallpaper', { group }); for (const [what, how] of errorsMade) wrong(`${group}, ${what}`, how); }
  open('escher', { type: 'square' }); wrong('colours that repeat only after two tiles', errorsMade[2][1]);

  /* ---- the other ways, from any drawing ---- */
  const scenes = [['rosette', () => run(`${plain} ${lapis} selectPattern(PATTERNS.findIndex(p => p.islamic && p.spec.kind === 'rosette' && p.spec.N === 8)); rebuildGeometry();`)], ['tiling in its circle', () => run(`${plain} selectPattern(${tilings[7]}); rebuildGeometry();`)], ['harmonograph', () => open('harmonograph')], ['border ring', () => open('borders', { layout: 'ring', _d: 'dash' })], ['quilt', () => open('quilt')], ['apollonian with words', () => open('apollonian')], ['wide kolam', () => open('kolam', { shape: 'rect', n: 4, extra: 5 })], ['lissajous', () => run("state.mode = 'lissajous'")]];
  for (const [name, show] of scenes) {
    show();
    for (const way of ['grid', 'brick', 'drop', 'hex']) for (const set of [{}, { gap: -25, alt: 'half', shift: '3', sx: 21, sy: 13 }, { gap: 15, alt: 'quarter', spin: 20, frame: false }, { gap: -10, alt: 'mirror', shift: '4' }]) lay(`${name}, ${way} ${JSON.stringify(set)}`, Object.assign({ way }, set));
    for (const set of [{}, { part: 60, mx: 25, my: -15, only: 'lines' }]) lay(`${name}, mirrored ${JSON.stringify(set)}`, Object.assign({ way: 'mirror' }, set));
  }
  scenes[0][1](); const grid2 = lay('sizes', { way: 'grid' }), hex2 = lay('sizes', { way: 'hex' }), brick2 = lay('sizes', { way: 'brick', gap: 10 }), dia = grid2 ? grid2.w : 0;
  if (grid2 && hex2 && brick2) {
    need('sizes, grid', Math.abs(grid2.w - grid2.h) < 0.05 && dia > 90 && dia < 91.5 && grid2.count === 1, `${grid2.w} x ${grid2.h}, ${grid2.count}`); need('sizes, hexagonal', Math.abs(hex2.w - dia) < 0.05 && Math.abs(hex2.h - hex2.w * r3) < 1e-6 && hex2.count === 2, `${hex2.w} x ${hex2.h}`); need('sizes, brick', Math.abs(brick2.w - dia * 1.1) < 1e-6 && Math.abs(brick2.h - grid2.h * 2.2) < 1e-6, `${brick2.w} x ${brick2.h}`);
  }

  /* ---- the files ---- */
  open('wallpaper', { group: 'p31m', _d: 'dash' }); const plan = own('files');
  if (plan) {
    const svg = tool.mtSVG(plan, 1.5, 'paper', 'A & B'), px = tool.mtPixels(plan, 2048), head = /width="([\d.]+)mm" height="([\d.]+)mm" viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
    need('SVG, size', head && Math.abs(head[1] - 33) < 1e-3 && Math.abs(head[2] - 33 * r3) < 1e-3 && Math.abs(head[3] / head[1] - 10) < 1e-3 && Math.abs(head[4] / head[2] - 10) < 1e-3, head && head[0]); need('SVG, sound', !/NaN|undefined|Infinity/.test(svg) && svg.includes('A &amp; B') && (svg.match(/<g/g) || []).length === (svg.match(/<\/g>/g) || []).length);
    need('PNG, whole pixels', px.H === 2048 && px.W === Math.round(2048 / r3), JSON.stringify(px));
    // nothing is left outside the tile but the thickness of a line, and the edge of the drawing itself is gone
    const out = plan.tile.flatMap(op => op.d || []).filter(seg => seg.length > 1).map(seg => { const end = seg.slice(-2); return Math.max(-end[0], end[0] - plan.w, -end[1], end[1] - plan.h); }); need('cut to the tile', Math.max(...out) <= 2.5, `something lies ${Math.max(...out)} mm outside`);
    need('no clip left', !plan.tile.some(op => op.t === 'clip'));
  }
  const evenPx = tool.mtPixels({ w: 90, h: 37.3, way: 'mirror' }, 1023); need('PNG, even with mirrors', evenPx.W % 2 === 0 && evenPx.H % 2 === 0, JSON.stringify(evenPx));
  // dashed lines get half a dash on each side of the edge
  const style = { r: 0, g: 0, b: 0, a: 1, lw: 1, cap: 'butt', join: 'round', dash: [2, 1] }, cutLine = tool.mtCut([{ t: 'stroke', d: [['M', -20, 5], ['L', 30, 5]], s: style }], [-2, -2, 12, 12], { cell: [0, 0, 10, 10] }), ds = cutLine[0].d.map(seg => seg[1]), dash = 10 / 3 * 2 / 3;
  need('dashes join at the edge', cutLine.length === 1 && !cutLine[0].s.dash.length && Math.abs(ds[0] + 1) < 1e-6 && Math.abs(ds[1] - dash / 2) < 1e-6 && Math.abs(ds[ds.length - 1] - 11) < 1e-6 && Math.abs(ds[ds.length - 2] - (10 - dash / 2)) < 1e-6, ds.map(v => v.toFixed(3)).join(' '));
  // the new fields stay out of links and saved settings
  run(`${plain} selectPattern(${tilings[0]}); rebuildGeometry();`); need('links and saved settings', !/"lattice":/i.test(run('JSON.stringify([linkPayload(), settingsSnapshot()])')) && run('!!currentGeom.info.lattice'));
  run(`${plain} Object.keys(GX).forEach(id => { state.generators.ext[id] = ctlDefaults(GX[id].params); }); Object.keys(CLASSIC_ADV).forEach(id => { state.generators.ext[id] = ctlDefaults(CLASSIC_ADV[id]); }); selectPattern(0); rebuildGeometry();`);
  console.log(`maketile: ${plans.own} tiles cut from their own repeat and ${plans.laid} laid from copies, all edges checked; slowest ${slow[1]} (${slow[0]} ms)`);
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
  // V11: one file per new tool in tools/tests/<name>.js, run by --only=<name>: module.exports = ({ run, need, near, fail, print }) => { ... }
  {
    const dir = require('path').join(__dirname, 'tests');
    const need = (what, ok, why) => { checks++; if (!ok) fail(what, why === undefined ? 'not so' : why); };
    const near = (what, got, want, tol) => need(what, Math.abs(got - want) <= tol, `${got}, should be ${want} (within ${tol})`);
    for (const name of fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => n.endsWith('.js')).sort() : []) {
      if (only && only !== name.slice(0, -3)) continue;
      await require(require('path').join(dir, name))({ run, need, near, fail, print: line => console.log(line), VectorRecorder: run('VectorRecorder') });
    }
  }
  console.log(fails ? `\n${fails} FAILED (${checks} checks)` : `\nALL PASS (${checks} checks)`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
