// V11: layers (idea 9) and the mix of two designs (idea 21), src/js/v11-ui-layers.js and v11-ui-layersmix.js
module.exports = ({ run, need, near, fail, print }) => {
  const paths = ops => ops.filter(op => op.t === 'stroke' || op.t === 'fill');
  const worst = (one, two) => { let most = 0; if (one.length !== two.length) return Infinity; one.forEach((op, i) => { if (!op.d) return; if (op.d.length !== two[i].d.length) { most = Infinity; return; } op.d.forEach((o, j) => o.forEach((v, n) => { if (n) most = Math.max(most, Math.abs(v - two[i].d[j][n])); })); }); return most; };
  run(`state.viewW = 900; state.viewH = 600; state.pxPerMM = 3.4; state.tileCount = 1; state.guideOpacity = 0.75; state.inkColor = '#241f1c'; state.illumination = 'none'; state.strapwork = false;
    FX.stages.forEach(s => { state.fx[s.id] = Object.assign({ on: false }, ctlDefaults(s.params || [])); });
    globalThis.__ly = {
      plate(name, set) { state.mode = 'guided'; selectPattern(PATTERNS.findIndex(p => p.name === name)); Object.assign(state, set || {}); rebuildGeometry(); state.currentStep = currentPattern().steps.length - 1; },
      gen(id, set, own) { state.mode = 'generators'; state.generators.activeId = id; state.generators.stepIndex = 4; Object.assign(state.generators.ext[id], set || {}); Object.keys(own || {}).forEach(key => Object.assign(state.generators[key], own[key])); },
      liss(set) { state.mode = 'lissajous'; Object.assign(state.lissajous, LY_LISS, set || {}); },
      scene(more) { const rec = new VectorRecorder(); FX.cache.length = 0; drawScene(rec, 900, 600, Object.assign({ forExport: true }, more)); return rec.ops; },
      all() { return JSON.stringify(state) + '|' + Object.keys(GEN_CACHE).sort().join() + '|' + JSON.stringify(currentPattern().steps) + JSON.stringify(currentPattern().subtitle) + JSON.stringify(GX_T) + FX.busy; },
      off() { FX.stages.forEach(s => { state.fx[s.id] = Object.assign({ on: false }, ctlDefaults(s.params || [])); }); }
    };`);

  /* ---- 1. a kept drawing is drawn exactly as on the screen, and nothing is left behind ---- */
  const kinds = run(`(() => {
    const out = [], names = PATTERNS.map(p => p.name), pick = [PATTERNS.find(p => !p.islamic), PATTERNS.find(p => p.islamic && !p.single), PATTERNS.find(p => p.single), PATTERNS[PATTERNS.length - 1]].map(p => p.name);
    pick.forEach(name => out.push(['plate ' + name, () => __ly.plate(name, { illumination: 'lapis', inkColor: '#16355c' })]));
    out.push(['plate with bands, angle and turn', () => { __ly.plate(PATTERNS.find(p => p.islamic && !p.single).name, { thetaOverride: 47, strapwork: true, illumination: 'none', inkColor: '#241f1c' }); state.adv.plate.turn = 12; rebuildGeometry(); }]);
    GENERATORS_LIST.forEach(g => out.push(['generator ' + g.id, () => __ly.gen(g.id)]));
    out.push(['lissajous', () => { state.strapwork = false; __ly.liss({ a: 5, b: 8, damping: 0.02 }); }]);
    globalThis.__kinds = out; return out.map(k => k[0]);
  })()`);
  let slow = ['', 0];
  kinds.forEach((name, i) => {
    run(`__kinds[${i}][1]()`);
    const S = run(`(() => {
      const was = __ly.all(), geom = currentGeom, d = lyTake(), k = state.mode === 'guided' ? plateView(true).scale : state.pxPerMM;
      const cap = makeCapture({ strapwork: true, ppm: k }), mid = __ly.all();
      // somewhere else entirely, so that everything has to come from the kept settings
      const start = Date.now(), ops = lyRecord(d, k), ms = Date.now() - start, same = mid === __ly.all() && was === mid && geom === currentGeom;
      return { d: JSON.stringify(d), cap: cap.ops, ops, same, ms, undrawn: !ops.some(op => op.t === 'stroke' || op.t === 'fill'), good: lyName(d) };
    })()`);
    need(`${name}: kept and drawn, no trace`, S.same);
    need(`${name}: the same lines as on the screen`, worst(paths(S.cap), paths(S.ops)) < 1e-6, `${paths(S.cap).length} and ${paths(S.ops).length}, off by ${worst(paths(S.cap), paths(S.ops))}`);
    need(`${name}: short`, S.d.length < 900 && !S.undrawn, `${S.d.length} characters`);
    if (S.ms > slow[1]) slow = [name, S.ms];
  });
  // from another place: the settings alone must be enough
  const far = run(`(() => {
    const bad = [];
    __kinds.forEach(([name, set]) => {
      state.adv = ctlFillAdv(null); state.strapwork = false; state.illumination = 'none'; state.inkColor = '#241f1c'; set();
      const d = lyTake(), k = 3.4, one = lyRecord(d, k); LY.mem.clear();
      state.adv = ctlFillAdv({ plate: { w: 2, turn: 5 }, liss: { wide: 30 } }); state.inkColor = '#731d22'; state.illumination = 'royal'; state.strapwork = true; state.tileCount = 3; __ly.gen('celtic-knots', {}, { celtic: { rows: 7, weave: false }, rose: { k: 9, dDeg: 33 } }); __ly.liss({ a: 9 }); state.mode = 'lissajous';
      const two = lyRecord(d, k); LY.mem.clear(); state.tileCount = 1; Object.keys(LY_OWN).forEach(key => Object.assign(state.generators[key], LY_OWN[key]));
      if (JSON.stringify(one.map(op => [op.d, op.s])) !== JSON.stringify(two.map(op => [op.d, op.s]))) bad.push(name);
    });
    state.adv = ctlFillAdv(null); state.strapwork = false; state.illumination = 'none'; state.inkColor = '#241f1c';
    return bad;
  })()`);
  need('the settings alone give the same drawing from anywhere', !far.length, far.join(', '));

  /* ---- 2. layers in the drawing ---- */
  run(`__ly.off(); __ly.gen('spirals'); globalThis.__one = lyTake(); __ly.plate(PATTERNS.find(p => p.islamic && !p.single).name, {});`);
  const plain = run(`__ly.scene()`), layer = run(`lyRecord(__one, plateView(true).scale)`);
  run(`state.fx.layers = Object.assign({}, state.fx.layers, { on: true, list: [{ d: __one, x: 10, y: -5, s: 50, t: 90 }] })`);
  const both = run(`__ly.scene()`);
  need('a layer adds its lines and leaves the others', paths(both).length > paths(plain).length && worst(paths(plain), paths(both).slice(0, paths(plain).length)) < 1e-6);
  {
    const v = run(`plateView(true)`), op = paths(layer)[0].d[0], got = paths(both)[paths(plain).length].d[0];
    near('size, turn and move: x', (got[1] - v.cx) / v.scale, 10 - op[2] * 0.5, 1e-6); near('size, turn and move: y', (got[2] - v.cy) / v.scale, -5 + op[1] * 0.5, 1e-6);
  }
  run(`state.fx.layers.list = [{ d: __one, b: 1 }]`);
  const under = run(`__ly.scene()`);
  need('a layer below comes first', worst(paths(plain), paths(under).slice(-paths(plain).length)) < 1e-6);
  run(`state.fx.layers.list = [{ d: __one, c: '#ff0000', w: 2, a: 50 }]`);
  const red = paths(run(`__ly.scene()`)).slice(paths(plain).length), src = paths(layer);
  need('colour, thickness and see-through', red.length === src.length && red.every((op, i) => op.s.r === 255 && op.s.g === 0 && Math.abs(op.s.a - src[i].s.a / 2) < 1e-9 && (op.t !== 'stroke' || Math.abs(op.s.lw / run(`plateView(true).scale`) - src[i].s.lw * 2) < 1e-6)));
  need('hidden layers and steps on the way', run(`(() => { state.fx.layers.list = [{ d: __one, h: 1 }]; const hid = __ly.scene().length; state.fx.layers.list = [{ d: __one }]; state.currentStep = 1; const step = __ly.scene().length, off = fxWithout(() => __ly.scene().length); state.currentStep = currentPattern().steps.length - 1; return [hid, step, off]; })()`).every((n, i, all) => (i === 0 ? n === plain.length + 2 || n === plain.length : i === 1 ? Math.abs(n - all[2]) <= 2 : true)), 'see the counts');
  need('only the layers', run(`(() => { state.fx.layers.base = false; const n = __ly.scene().filter(op => op.t === 'stroke' || op.t === 'fill').length; state.fx.layers.base = true; return n; })()`) === src.length);
  // the mirror and the marks for circles
  need('turned and mirrored circles stay circles', run(`(() => {
    const rec = new MakeRecorder(); rec.arc(10, 4, 6, 0.3, 2.1); rec.stroke();
    return [[1, 0.7, false], [0.5, -2, true]].every(([k, turn, mirror]) => { const o = lyMoveOp(rec.ops[0], k, turn, mirror, 3, -8), at = o.d[1].arc, end = o.d[o.d.length - 1].slice(-2), a = [at.cx + at.r * Math.cos(at.a0), at.cy + at.r * Math.sin(at.a0)], b = [at.cx + at.r * Math.cos(at.a1), at.cy + at.r * Math.sin(at.a1)]; return Math.hypot(a[0] - o.d[0][1], a[1] - o.d[0][2]) < 1e-9 && Math.hypot(b[0] - end[0], b[1] - end[1]) < 1e-9; });
  })()`));
  // the cut
  need('the cut keeps layers inside', run(`(() => { state.fx.layers.list = [{ d: __one, x: 60 }]; state.fx.layers.cut = 'circle'; state.fx.layers.cutR = 30; state.fx.layers.base = false; const cap = makeCapture(); state.fx.layers.cut = 'none'; state.fx.layers.base = true; return Math.max(...cap.lines.flatMap(l => l.pts.map(p => Math.hypot(p[0], p[1])))); })()`) < 30.05);
  // the buttons: keep, copy, order, undo, edit
  const did = run(`(() => {
    const bad = [], need = (what, ok) => { if (!ok) bad.push(what); }, names = () => lyNow().list.map(L => (L.b ? '_' : '') + (L.d.p || L.d.m) + (L.x || ''));
    __ly.off(); LY.undo.length = 0; LY.sel = -1; const tiling = PATTERNS.find(p => p.islamic && !p.single);
    __ly.plate(tiling.name, { thetaOverride: 50 }); lyKeep(); __ly.gen('spirals', { }); lyKeep(); lySet(1, { x: 7 });
    need('two kept', lyNow().list.length === 2 && state.fx.layers.on && LY.sel === 1);
    lyMoveInList(1, false); need('moved down', names()[0] === 'generators7' && LY.sel === 0);
    lyMoveInList(0, false); need('and below the present drawing', names()[0] === '_generators7' && LY.sel === 0);
    lyMoveInList(0, true); need('and above it again', names()[0] === 'generators7');
    lyDouble(0); need('copied', names().join() === 'generators7,generators7,' + tiling.id);
    lyRemove(2); need('removed', lyNow().list.length === 2); lyUndo(); need('undone', lyNow().list.length === 3);
    lySet(1, { x: 0 }); need('standard values are left out', !('x' in lyNow().list[1]));
    // open for editing, and back
    __ly.liss({ a: 5, b: 7 }); const before = JSON.stringify(lyTake(true)); lyEdit(2);
    need('the layer is open', state.mode === 'guided' && currentPattern().id === tiling.id && state.thetaOverride === 50 && lyNow().edit.length === 2);
    state.thetaOverride = 62; rebuildGeometry(); lyEditEnd(true);
    need('changed', lyNow().list[2].d.t === 62 && !lyNow().edit.length); need('and the earlier drawing is back', JSON.stringify(lyTake(true)) === before);
    lyEdit(2); state.thetaOverride = 33; lyEditEnd(false); need('left as it was', lyNow().list[2].d.t === 62 && JSON.stringify(lyTake(true)) === before);
    for (let i = 0; i < 20; i++) lyKeep(); need('no more than the limit', lyNow().list.length === LY_MOST);
    return bad;
  })()`);
  did.forEach(what => fail('layers', what)); need('the buttons of the list', !did.length);
  // links, settings files; and rubbish in a link does no harm
  const back = run(`(() => {
    __ly.off(); __ly.plate(PATTERNS.find(p => p.islamic && !p.single).name, { thetaOverride: 50, illumination: 'lapis' }); const A = lyTake(); __ly.gen('spirals'); const B = lyTake(); __ly.liss({ a: 5, b: 7 });
    state.fx.layers = Object.assign({}, state.fx.layers, { on: true, list: [{ d: A, b: 1, s: 80 }, { d: B, t: 30, c: '#16355c', X: { mix: { on: true, t: 30, a: [A], b: [B] } } }] });
    state.fx.mix = Object.assign({}, state.fx.mix, { on: true, t: 25, a: [B] });
    const want = JSON.stringify(state.fx), snap = settingsSnapshot(), link = '#a=' + shareLink().split('#a=')[1], ops = JSON.stringify(__ly.scene().map(op => op.d)); __ly.off(); __ly.plate(PATTERNS[0].name, {});
    openLinkSettings(link); const byLink = JSON.stringify(state.fx) === want, drawn = JSON.stringify(__ly.scene().map(op => op.d)) === ops; __ly.off(); applySettings(snap); const byFile = JSON.stringify(state.fx) === want;
    state.fx.layers.list = [null, 5, {}, { d: 7 }, { d: { m: 'guided', p: 'no-such' } }, { d: { m: 'generators' } }, { d: { m: 'generators', G: { activeId: 'spirals', ext: 'x' } }, s: 'a', x: {}, c: 'url(x)' }, { d: { m: 'guided', p: PATTERNS[0].id, v: 99, r: -4, ik: '"><b>' } }]; state.fx.mix = Object.assign({}, state.fx.mix, { a: 'zz', b: [{ m: 'paper' }], t: 'q' });
    const odd = __ly.scene().length, own = lyNow().list.map(L => lyName(L.d)); __ly.off();
    return { byLink, byFile, drawn, odd, own: own.length, length: link.length };
  })()`);
  need('a link brings layers and mix back', back.byLink && back.drawn); need('a settings file as well', back.byFile); need('nonsense in a link is passed over', back.odd > 0 && back.own === 4, JSON.stringify(back));
  need('long links are named', run(`(() => { __ly.plate(PATTERNS[0].name, {}); const short = lyLinkWords(); state.fx.layers = Object.assign({}, state.fx.layers, { on: true, list: Array.from({ length: 12 }, (_, i) => ({ d: __one, X: { mix: { on: true, a: [__one] } }, x: i, y: 2, c: '#123456', s: 50 + i })) }); const long = lyLinkWords(), size = shareLink().length; __ly.off(); return [short, long, size]; })()`).every((x, i) => (i === 0 ? x === '' : i === 1 ? /cut off/.test(x) : x > 2000)));
  // nesting ends: a layer with its own effects has no layers inside it
  need('no endless nesting', run(`(() => { const d = JSON.parse(JSON.stringify(__one)); const L = { d, X: { layers: { on: true, list: [] } } }; L.X.layers.list.push({ d, X: { layers: { on: true, list: [{ d }] } } }); __ly.plate(PATTERNS[0].name, {}); const k = 3.4; return lyRecord(d, k, L.X).filter(op => op.d).length === lyRecord(d, k).filter(op => op.d).length; })()`));

  /* ---- 3. the mix by settings ---- */
  const mid = run(`(() => {
    const out = {}, tiling = PATTERNS.find(p => p.islamic && !p.single); __ly.off();
    __ly.plate(tiling.name, { thetaOverride: 40, inkColor: '#000000' }); const A = lyTake(); __ly.plate(tiling.name, { thetaOverride: 60, inkColor: '#ffffff' }); const B = lyTake(); state.inkColor = '#241f1c';
    const M = mxBetween(A, B, 0.25); out.t = M.d.t; out.ik = M.d.ik;
    __ly.plate(tiling.name, { thetaOverride: 45, inkColor: '#404040' }); const want = lyRecord(lyTake(), 3.4); state.inkColor = '#241f1c';
    out.same = JSON.stringify(want.map(op => op.d)) === JSON.stringify(lyRecord(M.d, 3.4).map(op => op.d));
    const ros = PATTERNS.find(p => p.single && p.supportsFoldMorph); __ly.plate(ros.name, { customFold: 8 }); const C = lyTake(); __ly.plate(ros.name, { customFold: 16 }); out.fold = mxBetween(C, lyTake(), 0.5).d.f || ros.defaultFold;
    __ly.gen('rose-trochoid', {}, { rose: { kind: 'rose', k: 3 } }); const D = lyTake(); __ly.gen('rose-trochoid', {}, { rose: { kind: 'rose', k: 8 } }); const E = lyTake(); out.k = [0.1, 0.5, 0.9].map(t => mxBetween(D, E, t).d.G.rose.k); Object.assign(state.generators.rose, LY_OWN.rose);
    out.other = mxBetween(A, D, 0.5); out.apart = mxBetween(A, C, 0.5);
    // every generator: all numbers from one end of their range to the other stay on the steps of their sliders
    out.off = []; Object.keys(GX).forEach(id => { const lo = {}, hi = {}; GX[id].params.forEach(p => { if (p.t === 'range') { lo[p.k] = p.min; hi[p.k] = p.max; } }); const got = mxBetween({ m: 'generators', G: { activeId: id, ext: { [id]: lo } } }, { m: 'generators', G: { activeId: id, ext: { [id]: hi } } }, 0.37).d.G.ext[id]; GX[id].params.forEach(p => { if (p.t !== 'range') return; const n = (got[p.k] - p.min) / (p.step || 1); if (Math.abs(n - Math.round(n)) > 1e-4 || got[p.k] < p.min || got[p.k] > p.max) out.off.push(id + '.' + p.k + '=' + got[p.k]); }); });
    return out;
  })()`);
  need('angle and ink go from one to the other', mid.t === 45 && mid.ik === '#404040', JSON.stringify([mid.t, mid.ik])); need('the in-between is the drawing with that angle', mid.same); need('the fold of a rosette', mid.fold === 12, mid.fold);
  need('petals in the steps of their slider', mid.k.join() === '3.5,5.5,7.5', mid.k.join()); need('two kinds have no settings between them', mid.other === null && mid.apart === null); need('numbers stay on their steps', !mid.off.length, mid.off.slice(0, 5).join(', '));

  /* ---- 4. the mix by lines ---- */
  const pairs = [['Seed', 'islamic'], ['islamic', 'rosette'], ['rosette', 'spirals'], ['maurer-star', 'liss'], ['truchet-tiles', 'islamic']];
  const times = [];
  pairs.forEach(([one, two]) => {
    const got = run(`(() => {
      const make = what => { __ly.off(); if (what === 'liss') __ly.liss({}); else if (GENERATORS_LIST.some(g => g.id === what)) __ly.gen(what); else __ly.plate((what === 'islamic' ? PATTERNS.find(p => p.islamic && !p.single) : what === 'rosette' ? PATTERNS.find(p => p.single) : PATTERNS[0]).name, { illumination: 'lapis' }); const d = lyTake(); state.illumination = 'none'; return d; };
      const A = make(${JSON.stringify(one)}), B = make(${JSON.stringify(two)}), P = fxParams('mix'), begin = Date.now(), plan = mxPlan(A, B, 3.4, P), ms = Date.now() - begin, ra = mkRead(plan.opsA, MK_TOL), rb = mkRead(plan.opsB, MK_TOL); ra.lines = mxJoin(ra.lines, P.join); rb.lines = mxJoin(rb.lines, P.join); P.extra = 'grow';
      const len = (pts, closed) => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (closed) s += Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]); return s; }, sum = list => list.reduce((s, l) => s + len(l.pts, l.closed), 0);
      const total = t => mkRead(mxBlend(plan, t, P), MK_TOL), near0 = total(1e-6), near1 = total(1 - 1e-6), half = total(0.5); P.extra = 'split'; const split0 = total(1e-6), segs = ra.lines.flatMap(l => l.pts.map((p, i) => (i || l.closed ? [l.pts[(i || l.pts.length) - 1], p] : null)).filter(Boolean)); let stray = 0; split0.lines.forEach(l => { if (l.kind === 'line') l.pts.forEach(p => { if (!segs.some(s => mkSegDist(p[0], p[1], s[0][0], s[0][1], s[1][0], s[1][1]) < 0.03)) stray++; }); });
      const reach = Math.max(...half.lines.concat(half.fills).flatMap(l => l.pts.map(p => Math.hypot(p[0], p[1])))), most = Math.max(...ra.lines.concat(rb.lines, ra.fills, rb.fills).flatMap(l => l.pts.map(p => Math.hypot(p[0], p[1]))));
      return { ms, stray, counts: [plan.glide, plan.leave, plan.come, ra.lines.length, rb.lines.length], start: [sum(near0.lines), sum(ra.lines)], end: [sum(near1.lines), sum(rb.lines)], reach, most, nan: mxBlend(plan, 0.5, P).some(op => op.d && op.d.some(o => o.some((v, i) => i && !Number.isFinite(v)))) };
    })()`), name = `${one} to ${two}`, [glide, leave, come, a, b] = got.counts;
    times.push(`${name} ${a}+${b} lines ${got.ms} ms`);
    need(`${name}: every line is counted once`, glide + leave === a && glide + come === b, got.counts.join());
    near(`${name}: starts as A`, got.start[0] / got.start[1], 1, 0.002); near(`${name}: ends as B`, got.end[0] / got.end[1], 1, 0.002);
    need(`${name}: lines that split off lie on A at first`, got.stray === 0, got.stray); need(`${name}: nothing outside both`, got.reach <= got.most + 0.1, `${got.reach} and ${got.most}`); need(`${name}: only numbers`, !got.nan);
  });
  // joining: a square of four lines and a line that crosses it, a corner of three
  const joined = run(`(() => { const l = (...pts) => ({ pts, closed: false, col: '#000000', a: 1, w: 0.4, dash: null, kind: 'line' }), sq = [l([0, 0], [9, 0]), l([9, 9], [9, 0]), l([9, 9], [0, 9]), l([0, 0], [0, 9])], star = [l([0, 0], [5, 0]), l([0, 0], [-5, 0.1]), l([0, 0], [0, 5])];
    const one = mxJoin(sq, 'corner'), two = mxJoin(star, 'corner'), three = mxJoin(star, 'strand'), all = PATTERNS.map((p, i) => i).filter(i => i % 7 === 0).every(i => { state.mode = 'guided'; selectPattern(i); const lines = makeCapture().lines, len = list => list.reduce((s, x) => s + mxLine(x.pts, x.closed).len, 0), whole = len(lines); return ['corner', 'strand'].every(how => Math.abs(len(mxJoin(lines, how)) - whole) < 0.002 * whole + 0.1); });
    return [one.length, one[0].closed, one[0].pts.length, two.length, three.length, all]; })()`);
  need('lines that meet are joined', joined.join() === '1,true,4,3,2,true', joined.join());
  // two regular shapes: half-way between a square and the same square turned by 90 / 4 the corners stay corners
  const turnTest = run(`(() => {
    const ngon = (n, r, a0) => Array.from({ length: n }, (_, i) => [r * Math.cos(a0 + TAU * i / n), r * Math.sin(a0 + TAU * i / n)]), pr = mxPair(mxLine(ngon(6, 20, 0), true), mxLine(ngon(6, 30, 0.2).reverse(), true), 60), far = pr.a.map((p, i) => Math.hypot((p[0] + pr.b[i][0]) / 2, (p[1] + pr.b[i][1]) / 2));
    return { n: pr.a.length, spread: Math.max(...far) - Math.min(...far), apart: Math.max(...pr.a.map((p, i) => Math.hypot(p[0] - pr.b[i][0], p[1] - pr.b[i][1]))) };
  })()`);
  need('a hexagon to a turned one keeps six corners', turnTest.n === 7 && turnTest.spread < 1e-6 && turnTest.apart < 12, JSON.stringify(turnTest));
  // what is symmetrical in both stays so on the way: 8 and 12 rays share a quarter turn
  const even = run(`(() => {
    const rays = (n, r) => Array.from({ length: n }, (_, i) => { const a = TAU * i / n + 0.1; return { line: mxLine([[5 * Math.cos(a), 5 * Math.sin(a)], [r * Math.cos(a), r * Math.sin(a)]], false), kind: 'line', col: { r: 0, g: 0, b: 0 }, w: 1 }; }), A = rays(8, 30), B = rays(12, 44), M = mxPartners(A, B, 60), set = new Set(M.pairs.map(([i, j]) => i + '-' + j));
    return M.pairs.length === 8 && M.pairs.every(([i, j]) => set.has((i + 2) % 8 + '-' + (j + 3) % 12));
  })()`);
  need('partners keep the symmetry both have', even);
  const whole = run(`(() => {
    const bad = []; __ly.off(); const make = (name, set) => { __ly.plate(name, set); return lyTake(); }, eight = PATTERNS.find(p => p.single && p.defaultFold === 8), twelve = PATTERNS.find(p => p.single && p.defaultFold === 12); if (!eight || !twelve) return ['no plates'];
    const plan = mxPlan(make(eight.name, {}), make(twelve.name, {}), 3.4, fxParams('mix')), key = (x, y) => Math.round(x * 5) + ',' + Math.round(y * 5), dots = new Set(), list = [];
    mkRead(mxBlend(plan, 0.5, fxParams('mix')), MK_TOL).lines.forEach(l => { if (l.kind !== 'line' || l.pts.length > 12) return; l.pts.forEach(p => { list.push(p); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) dots.add(key(p[0] + i * 0.2, p[1] + j * 0.2)); }); });
    const lost = list.filter(p => !dots.has(key(-p[1], p[0]))).length; if (list.length < 100) bad.push('only ' + list.length + ' ends'); if (lost) bad.push(lost + ' of ' + list.length + ' ends have no partner after a quarter turn'); return bad;
  })()`);
  need('an 8-fold and a 12-fold rosette: 4-fold half-way', !whole.length, whole.join());

  /* ---- 5. the mix as an effect, and the strip ---- */
  const fx = run(`(() => {
    const out = {}; __ly.off(); __ly.plate(PATTERNS[0].name, {}); const A = lyTake(), count = ops => ops.filter(op => op.t === 'stroke' || op.t === 'fill').length;
    __ly.gen('spirals'); state.fx.mix = Object.assign({}, state.fx.mix, { on: true, a: [A], t: 100 }); const end = __ly.scene(); state.fx.mix.on = false; const bare = makeCapture({ strapwork: true }).ops; out.end = count(end) === count(bare);
    state.fx.mix.on = true; state.fx.mix.t = 0; out.begin = count(__ly.scene()) === count(lyRecord(A, 3.4, null, true));
    state.fx.mix.t = 50; const keep = JSON.stringify(state), S5 = mxStages(5), S7 = mxStages(7); out.kept = keep === JSON.stringify(state); out.n = [S5.list.length, S7.list.length]; out.parts = S5.list.map(s => s.part).join();
    out.pages = []; [['row', S5], ['row', S7], ['large', S5], ['large', S7]].forEach(([way, S]) => Object.values(PAPERS).forEach(paper => { const page = mxPage(S, paper, way, ['One', 'Two', 'Words']), box = mkRead(page.rec.ops, 0.2).box; out.pages.push([way, S.list.length, Math.round(page.k * 100) / 100, box.x0 >= 0 && box.y0 >= 0 && box.x1 <= page.wPx && box.y1 <= page.hPx && page.rec.ops.every(op => op.t !== 'text' || (op.x > 0 && op.x < page.wPx && op.y > 0 && op.y < page.hPx))]); }));
    out.way = mxWords(); state.fx.mix.a = []; const none = count(__ly.scene()); __ly.off(); out.none = none === count(__ly.scene()); __ly.off(); return out;
  })()`);
  need('100 % is B, 0 % is A', fx.end && fx.begin); need('nothing chosen: nothing changes', fx.none); need('the strip leaves everything as it was', fx.kept); need('5 and 7 stages', fx.n.join() === '5,7' && fx.parts === '0,0.25,0.5,0.75,1'); need('the page holds them all', fx.pages.every(p => p[3]), JSON.stringify(fx.pages)); need('a blend of lines says so', /not a construction/.test(fx.way), fx.way);
  run(`__ly.off(); state.mode = 'guided'; selectPattern(0); delete globalThis.__ly; delete globalThis.__kinds; delete globalThis.__one;`);
  print(`layers: ${kinds.length} kinds of drawing kept and drawn again, slowest ${slow[0]} ${slow[1]} ms; mix: ${times.join('; ')}`);
};
