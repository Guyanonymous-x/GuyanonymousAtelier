// Undo and history, Surprise me, Variation sheet (src/js/v11-ui-explore.js)
module.exports = ({ run, need, near, print, VectorRecorder }) => {
  run(`if (typeof Event === 'undefined') globalThis.Event = function (type) { this.type = type; };   // the stand-in page has none
    state.viewW = 900; state.viewH = 600; state.tileCount = 1; state.userStrokes = []; Object.assign(XPL, { list: [], at: -1, hold: 0, down: false }); XPL.locks.clear();
    globalThis.__open = name => { const id = name.slice(2); if (name[0] === 'G') { state.mode = 'generators'; state.generators.activeId = id; state.generators.stepIndex = 4; } else if (name[0] === 'L') state.mode = 'lissajous'; else { state.mode = 'guided'; selectPattern(PATTERNS.findIndex(p => p.id === id)); } };
    globalThis.__all = () => JSON.stringify(state);
    globalThis.__hunt = (base, o) => { const hunt = xplHunt(base, o); let step, tries = 0; do { step = hunt.next(); tries++; } while (!step.done); return { got: step.value, tries: tries - 1 }; };`);

  // ---- trying other settings leaves everything as it was
  const kinds = ['P egg-of-life', 'P islamic-periodic-4.8.8', 'P islamic-rosette-12', 'L', 'G celtic-knots', 'G rose-trochoid', 'G spirals', 'G quilt'];
  for (const name of kinds) {
    const same = run(`(() => { __open(${JSON.stringify(name)}); const before = __all(), geom = currentGeom, ext = state.generators.ext, words = JSON.stringify(PATTERNS.map(p => p.steps)), parts = xplTake();
      xplWith(parts, () => { xplVary(1, makeRng(3)); xplLook(); }); xplWith(parts, () => { xplOther('any', makeRng(8)); xplLook(); });
      return [before === __all(), geom === currentGeom, ext === state.generators.ext, words === JSON.stringify(PATTERNS.map(p => p.steps)), xplSame(parts, xplTake())]; })()`);
    need(`trying: ${name} is untouched`, same.every(Boolean), same.join(', '));
  }

  // ---- undo and redo
  const hist = run(`(() => {
    const out = {}; __open('G spirals'); XPL.list = []; XPL.at = -1; xplNote(); const start = __all();
    const seen = [xplTake()], step = fn => { fn(); out.added = (out.added || 0) + (xplNote() ? 1 : 0); seen.push(xplTake()); };
    step(() => { state.generators.ext.spirals = Object.assign({}, state.generators.ext.spirals, { turns: 7, arms: 3 }); });
    step(() => { state.inkColor = '#16355c'; });
    step(() => { __open('P islamic-periodic-4.8.8'); });
    step(() => { state.thetaOverride = 48; state.strapwork = true; rebuildGeometry(); });
    step(() => { state.adv.plate.tile = 140; rebuildGeometry(); });
    step(() => { __open('L'); state.lissajous.a = 5; });
    step(() => { __open('G truchet-tiles'); state.generators.truchet.mode = 'smith'; state.generators.truchet.seed = 77; });
    out.steps = XPL.list.length; out.bad = [];
    for (let i = seen.length - 2; i >= 0; i--) { if (!xplUndo()) out.bad.push('no undo to ' + i); if (!xplSame(xplTake(), seen[i])) out.bad.push('undo to ' + i + ' differs: ' + Object.keys(seen[i]).filter(k => seen[i][k] !== xplTake()[k])); if (xplNote()) out.bad.push('a step appeared after undo to ' + i); }
    out.first = xplUndo();
    // the library list goes along to the drawing on purpose; all else is as at first
    const then = JSON.parse(start), now = JSON.parse(__all()); out.back = Object.keys(Object.assign({}, then, now)).filter(key => key !== 'lib' && JSON.stringify(then[key]) !== JSON.stringify(now[key]));
    for (let i = 1; i < seen.length; i++) { xplRedo(); if (!xplSame(xplTake(), seen[i])) out.bad.push('redo to ' + i + ' differs'); }
    out.last = xplRedo();
    out.theta = (() => { while (XPL.at > 4) xplUndo(); return [currentPattern().id, currentGeom.theta, state.strapwork]; })();
    // a change after an undo starts a new way: what was undone is gone
    state.inkColor = '#731d22'; xplNote(); out.branch = [XPL.list.length, XPL.at];
    return out;
  })()`);
  need('undo: every change is one step', hist.added === 7 && hist.steps === 8, JSON.stringify([hist.added, hist.steps]));
  need('undo and redo bring back exactly what was there', !hist.bad.length, hist.bad.join('; '));
  need('undo stops at the start, redo at the end', hist.first === false && hist.last === false);
  need('back at the start everything is as at first', !hist.back.length, hist.back.join(', '));
  need('undo builds the plate again', hist.theta[0] === 'islamic-periodic-4.8.8' && hist.theta[1] === 48 && hist.theta[2] === true, hist.theta.join(', '));
  need('a change after an undo drops what was undone', hist.branch[0] === 6 && hist.branch[1] === 5, hist.branch.join(', '));

  const quiet = run(`(() => {
    const out = []; __open('P islamic-periodic-4.8.8'); xplNote(); const n = () => XPL.list.length; let at = n();
    state.currentStep = 1; xplNote(); if (n() !== at) out.push('a step of the lesson counts as a change');
    state.inkColor = '#5c3818'; xplNote(); state.thetaOverride = 50; rebuildGeometry(); xplNote(); state.currentStep = 2; xplUndo(); if (state.currentStep !== 2) out.push('undo moves the lesson to step ' + state.currentStep);
    at = n(); state.mode = 'practice'; state.userStrokes = [{ type: 'line', x1: 0, y1: 0, x2: 9, y2: 9 }]; if (xplNote() || xplUndo() || n() !== at) out.push('practice mode is in the history');
    state.mode = 'guided'; if (xplNote()) out.push('coming back from practice counts as a change');
    xplUndo(); if (state.userStrokes.length !== 1) out.push('undo wiped the practice strokes'); state.userStrokes = [];
    state.mode = 'paper'; if (xplNote()) out.push('a paper sheet is in the history'); state.mode = 'guided';
    // one drag is one step, whatever it passes on the way
    at = XPL.at; XPL.down = true; for (let i = 0; i < 9; i++) { state.adv.plate.w = 1 + i / 10; xplTick(); xplTick(); } XPL.down = false; xplTick(); xplTick(); if (XPL.at !== at + 1) out.push('a drag made ' + (XPL.at - at) + ' steps');
    // keys on a slider, one after another without a rest, too
    at = XPL.at; for (let i = 0; i < 9; i++) { state.adv.plate.w = 2 + i / 10; xplTick(); } xplTick(); xplTick(); if (XPL.at !== at + 1) out.push('nine key presses made ' + (XPL.at - at) + ' steps');
    return out;
  })()`);
  need('undo: what is and is not a step', !quiet.length, quiet.join('; '));

  const from = run(`(() => {
    const out = []; __open('G spirals'); state.generators.ext.spirals = gxDefaults('spirals'); xplNote(); const before = xplTake();
    state.generators.ext.spirals = Object.assign(gxDefaults('spirals'), { arms: 6 }); const link = '#a=' + shareLink().split('#a=')[1]; state.generators.ext.spirals = JSON.parse(before['generators__ext__spirals']);
    let at = XPL.at; openLinkSettings(link); if (XPL.at !== at + 1 || state.generators.ext.spirals.arms !== 6) out.push('a link made ' + (XPL.at - at) + ' steps'); xplUndo(); if (state.generators.ext.spirals.arms !== 1) out.push('undo after a link gives ' + state.generators.ext.spirals.arms + ' arms');
    const snap = JSON.parse(JSON.stringify(settingsSnapshot())); snap.state.mode = 'lissajous'; snap.state.lissajous.a = 9; delete snap.lang; at = XPL.at; applySettings(snap); if (XPL.at !== at + 1) out.push('a favourite or file made ' + (XPL.at - at) + ' steps'); xplUndo(); if (state.mode !== 'generators') out.push('undo after a favourite stays in ' + state.mode);
    return out;
  })()`);
  need('undo: links, favourites and files are steps', !from.length, from.join('; '));

  const size = run(`(() => { XPL.list = []; XPL.at = -1; __open('G spirals'); xplNote(); const one = xplWeight(); for (let i = 0; i < 200; i++) { state.generators.ext.spirals = Object.assign({}, state.generators.ext.spirals, { turns: 1 + (i % 30) / 2 }); xplNote(); } return [one, xplWeight(), XPL.list.length, XPL.at]; })()`);
  need('history: at most 80 steps', size[2] === 80 && size[3] === 79, size.join(', '));
  need('history: a step costs only what it changed', size[1] < size[0] + 80 * 600, `${size[0]} characters for one, ${size[1]} for eighty`);

  // ---- chance: what it must never touch, and what it gives
  run(`defGen({ id: '_xpl', name: 'Test', subtitle: '', group: '', steps: [['a', ''], ['b', ''], ['c', ''], ['d', ''], ['e', '']], animate: P => P.play,
      params: [gR('size', 'Size', 30, 1, 45, 1), gR('off', 'Off', 0, 0, 10, 1, { on: P => P.kind === 'b' }), gS('kind', 'Kind', 'a', [['a', 'A'], ['b', 'B'], ['none', 'Nothing'], ['black', 'Black'], ['slow', 'Slow']]), gT('text', 'Text', 'mine'), gD('strokes', [[1, 2]]), gB('play', 'Play', false), gB('frame', 'Frame', true)],
      draw(h, P) { if (P.kind === 'none') return ''; if (P.kind === 'black') { h.fillPoly([[-45, -45], [45, -45], [45, 45], [-45, 45]], '#000000'); return ''; } if (P.kind === 'slow') { const end = performance.now() + 800; while (performance.now() < end); } h.ink(1.6); for (let i = 1; i <= 8; i++) h.circle(0, 0, P.size * i / 8); return ''; } });`);
  const chance = run(`(() => {
    const out = { kinds: {}, sizes: new Set(), bad: [], off: 0 }; __open('G _xpl'); const base = xplTake(), rnd = makeRng(21);
    for (let i = 0; i < 40; i++) {
      const { got } = __hunt(base, { wild: 0.9, rnd }); if (!got) { out.bad.push('none'); continue; }
      const P = JSON.parse(got.parts['generators__ext___xpl']); out.kinds[P.kind] = (out.kinds[P.kind] || 0) + 1; out.sizes.add(P.size);
      if (P.text !== 'mine' || JSON.stringify(P.strokes) !== '[[1,2]]') out.bad.push('text or strokes changed'); if (P.play) out.bad.push('animation on'); if (!P.frame) out.bad.push('the frame is off, though locked'); if (P.off && P.kind !== 'b') out.bad.push('a setting without effect was changed'); if (P.size < 1 || P.size > 45 || P.size % 1) out.bad.push('size ' + P.size);
    }
    out.sizes = out.sizes.size;
    XPL.locks.set('_xpl__size', true); for (let i = 0; i < 10; i++) { const { got } = __hunt(base, { wild: 1, rnd, apart: 0 }); if (got && JSON.parse(got.parts['generators__ext___xpl']).size !== 30) out.bad.push('a locked setting changed'); }
    xplWith(base, () => xplItems().forEach(it => XPL.locks.set(it.id, true))); const none = __hunt(base, { wild: 1, rnd }); if (none.got || none.tries > 1) out.bad.push('something changed with every lock closed'); XPL.locks.clear();
    out.near = 0; out.far = 0; for (let i = 0; i < 30; i++) { for (const [key, wild] of [['near', 0.08], ['far', 1]]) xplWith(base, () => { XPL.locks.set('_xpl__kind', true); xplVary(wild, rnd); out[key] += Math.abs(state.generators.ext._xpl.size - 30) / 30; }); } XPL.locks.clear();
    return out;
  })()`);
  need('chance: only sensible changes', !chance.bad.length, [...new Set(chance.bad)].join('; '));
  need('chance: no empty, black or slow drawing', !chance.kinds.none && !chance.kinds.black && !chance.kinds.slow && chance.kinds.b > 0, JSON.stringify(chance.kinds));
  need('chance: many different ones', chance.sizes > 10, String(chance.sizes));
  need('chance: near is nearer than far', chance.near < 4 && chance.far > 2 * chance.near, `${chance.near.toFixed(1)} mm and ${chance.far.toFixed(1)} mm on average`);
  run(`delete GX._xpl; delete state.generators.ext._xpl; delete GENERATOR_STEPS._xpl; GENERATORS_LIST.splice(GENERATORS_LIST.findIndex(g => g.id === '_xpl'), 1);`);

  // a range is drawn on a scale whose middle is the standard value, and comes back exactly
  let worst = 0, middle = 0;
  for (const [def, min, max, step] of [[5, 0, 40, 0.5], [0, 0, 10, 1], [100, 20, 100, 1], [12000, 1000, 40000, 500], [0, -180, 180, 1]]) {
    const got = run(`(() => { const p = { def: ${def}, min: ${min}, max: ${max}, step: ${step} }, s = xplScale(p); let off = 0; for (let v = p.min; v <= p.max; v += p.step) off = Math.max(off, Math.abs(xplRound(p, s.val(s.pos(v))) - v)); return [off, Math.abs(s.val(s.def) - p.def) / (p.max - p.min)]; })()`);
    worst = Math.max(worst, got[0]); middle = Math.max(middle, got[1]);
  }
  near('scale: every value comes back', worst, 0, 1e-6);
  near('scale: the standard value has its place', middle, 0, 1e-6);

  // every drawing of the app gives a good one near by and a wild one, within its ranges, and passes its own check
  const names = run(`GENERATORS_LIST.map(g => 'G ' + g.id).concat(['L'], PATTERNS.map(p => 'P ' + p.id))`);
  let found = 0, tries = 0;
  for (const name of names) for (const wild of [0.3, 1]) {
    const r = run(`(() => { __open(${JSON.stringify(name)}); state.illumination = 'none'; state.strapwork = false; const base = xplTake(), was = xplWith(base, xplLook), { got, tries } = __hunt(base, { wild: ${wild}, was, rnd: makeRng(${name.length * 7 + wild * 10}), tries: 18 }); if (!got) return { tries };
      const off = xplWith(got.parts, () => xplItems().filter(it => { const v = xplGet(it), p = it.p; return p.t === 'range' ? !(v >= p.min - 1e-9 && v <= p.max + 1e-9) : p.t === 'sel' ? !p.opts.some(o => o[0] === v) : typeof v !== 'boolean'; }).map(it => it.id + ' ' + xplGet(it)));
      const extra = Object.keys(got.parts).filter(key => got.parts[key] !== base[key] && XPL_WORDS[key]);
      return { tries, extra, off, fault: xplFault(got.look, was) === 'slow' ? '' : xplFault(got.look, was), said: xplDiff(base, got.parts).map(d => d.label + ' ' + d.now).join('; ') }; })()`);
    tries += r.tries;
    need(`surprise for ${name} at ${wild}`, !!r.said, `nothing good in ${r.tries} tries`);
    if (!r.said) continue;
    found++;
    need(`surprise for ${name} keeps to the ranges`, !r.off.length, r.off.join(', '));
    need(`surprise for ${name} leaves guides, repeat and speed alone`, !r.extra.length, r.extra.join(', '));
    need(`surprise for ${name} is good to look at`, !r.fault, r.fault);
    need(`surprise for ${name} says what it changed`, !/undefined|NaN|\[object|Other settings/.test(r.said), r.said);
  }
  const others = run(`(() => { __open('G spirals'); const base = xplTake(), rnd = makeRng(5), out = new Set(); let none = 0; for (let i = 0; i < 25; i++) { const { got } = __hunt(base, { wild: 0.5, other: i % 2 ? 'any' : 'group', rnd }); if (got) out.add(xplWhich(got.parts)); else none++; } return { n: out.size, none, own: out.has(xplWhich(base)) }; })()`);
  need('another drawing as well', others.n > 8 && !others.none && !others.own, JSON.stringify(others));

  const fills = run(`(() => { __open('G guilloche'); const base = xplTake(), rnd = makeRng(6); let named = 0; for (let i = 0; i < 12; i++) { const { got } = __hunt(base, { wild: 0.9, rnd }); if (got && got.parts.illumination !== base.illumination) named++; } return named; })()`);
  need('fill colours are left alone where nothing is filled', fills === 0, `${fills} of 12 changed them`);

  // ---- effects that are on are varied too; with "try an effect" one is switched on
  const fx = run(`(() => {
    const were = FX.stages.map(s => [s, state.fx[s.id].on]); were.forEach(([s]) => { state.fx[s.id].on = false; });
    fxStage({ id: '_xfx', name: 'Test effect', order: 1, params: [gR('move', 'Move', 0, 0, 10, 1), gD('list', [])], run: (ops, P) => ops.map(op => mkMoveOp(op, 1, P.move, 0)) });
    __open('G spirals'); const base = xplTake(), rnd = makeRng(4), hidden = FX.stages.filter(s => s.id !== '_xfx' && !s.hidden); hidden.forEach(s => { s.hidden = true; });
    let on = 0; for (let i = 0; i < 12; i++) { const { got } = __hunt(base, { wild: 0.5, fx: true, rnd }); if (got && JSON.parse(got.parts['fx___xfx']).on) on++; }
    hidden.forEach(s => { s.hidden = false; });
    state.fx._xfx = { on: true, move: 2, list: ['kept'] }; const ids = xplItems().map(it => it.id); let moved = 0, kept = true; const at = xplTake();
    for (let i = 0; i < 30; i++) xplWith(at, () => { xplVary(1, rnd); if (state.fx._xfx.move !== 2) moved++; if (state.fx._xfx.list[0] !== 'kept' || !state.fx._xfx.on) kept = false; });
    FX.stages.splice(FX.stages.findIndex(s => s.id === '_xfx'), 1); delete state.fx._xfx; were.forEach(([s, was]) => { state.fx[s.id].on = was; });
    return { on, ids: ids.includes('fx-_xfx__move') && !ids.includes('fx-_xfx__list'), moved, kept };
  })()`);
  need('effects: listed, varied, their data left alone', fx.ids && fx.moved > 3 && fx.kept, JSON.stringify(fx));
  need('effects: one is tried when asked', fx.on > 3, JSON.stringify(fx));

  // ---- the sheet to print
  for (const paper of ['a4', 'letter']) {
    const page = run(`(() => { __open('G guilloche'); const parts = xplTake(), look = xplWith(parts, xplLook), rnd = makeRng(9), cells = []; while (cells.length < 12) { const { got } = __hunt(parts, { wild: 0.5, was: look, rnd, avoid: cells.map(c => c.look), apart: 0.2 }); if (!got) break; cells.push({ parts: got.parts, look: got.look, words: xplDiff(parts, got.parts) }); }
      const page = xplPage({ parts, look, cells }, PAPERS.${paper}), ppm = state.pxPerMM; return { n: cells.length, same: cells.filter((one, i) => cells.some((two, j) => j < i && xplSame(one.parts, two.parts))).length, w: page.wPx / ppm, h: page.hPx / ppm, texts: page.rec.ops.filter(op => op.t === 'text').map(op => [op.str || op.text || op.s0 || '', op.x / ppm, op.y / ppm, op.size / ppm, Object.keys(op).join()]), clips: page.rec.ops.filter(op => op.t === 'clip').length, bad: page.rec.ops.some(op => op.d && op.d.some(o => o.some((v, i) => i && !Number.isFinite(v)))) }; })()`);
    need(`sheet ${paper}: twelve different ones`, page.n === 12 && !page.same && page.clips >= 12, JSON.stringify([page.n, page.same, page.clips]));
    need(`sheet ${paper}: the size of the paper`, Math.abs(page.w - (paper === 'a4' ? 210 : 215.9)) < 1e-6 && !page.bad, `${page.w} x ${page.h}`);
    const outside = page.texts.filter(t => t[1] < 5 || t[1] > page.w - 5 || t[2] < 5 || t[2] > page.h - 5);
    need(`sheet ${paper}: all words on the page`, page.texts.length > 30 && !outside.length, `${page.texts.length} texts, outside: ${outside.slice(0, 3).join(' | ')}`);
    const rows = page.texts.map(t => t.slice(1, 3)).sort((one, two) => one[0] - two[0] || one[1] - two[1]);
    need(`sheet ${paper}: no two lines on top of each other`, rows.every((row, i) => !i || Math.abs(row[0] - rows[i - 1][0]) > 0.01 || row[1] - rows[i - 1][1] > 2.2), 'two lines of words are too close');
  }
  run(`XPL.list = []; XPL.at = -1; XPL.locks.clear(); state.mode = 'guided'; selectPattern(0); rebuildGeometry();`);
  print(`explore: undo and redo, links and favourites, ${found} surprises for ${names.length} drawings in ${tries} tries, the variation sheet on both papers`);
};
