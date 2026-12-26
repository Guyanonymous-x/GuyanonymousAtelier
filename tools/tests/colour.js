// Colours, click to colour, palettes and textures (src/js/v11-ui-colour-*.js)
module.exports = ({ run, need, near, print }) => {
  run(`state.viewW = 900; state.viewH = 600; state.guideOpacity = 0; state.tileCount = 1; state.strapwork = false;
    var tcOff = () => FX.stages.forEach(s => { state.fx[s.id] = Object.assign({ on: false }, ctlDefaults(s.params || [])); if (s.id === 'paint') state.fx.paint.kept = []; });
    var tcPlate = (id, il) => { state.mode = 'guided'; selectPattern(PATTERNS.findIndex(p => p.id === id)); state.illumination = il || 'none'; rebuildGeometry(); state.currentStep = currentPattern().steps.length - 1; };
    var tcGen = (id, set) => { state.mode = 'generators'; state.generators.activeId = id; state.generators.stepIndex = 4; state.illumination = 'none'; Object.assign(state.generators.ext[id], set || {}); };
    var tcDraw = c => { const rec = c || new VectorRecorder(); if (state.mode === 'guided') renderPlate(rec, 0, 0, state.pxPerMM, { forExport: true }); else renderGeneratorsLab(rec, 0, 0, state.pxPerMM); return rec.ops; };
    var tcGot = () => { const ops = fxWithout(() => tcDraw()).map(op => mkMoveOp(op, 1 / state.pxPerMM, 0, 0)), info = { mode: state.mode, last: true, isGuide: op => !!op.s && mkGuideColours().some(g => clkClose(op.s, g.r, g.g, g.b)) }; return clkFaces(ops, info, 'colour'); };
    var tcScreen = () => { CLK.slow.set(clkDrawing(), 5); FX.cache = []; if (state.mode === 'guided') renderPlate(ctx, 0, 0, state.pxPerMM, {}); else renderGeneratorsLab(ctx, 0, 0, state.pxPerMM); };
    tcOff();`);

  // 1. the colouring itself, on nets whose answer is known
  const solve = (list, want) => run(`(() => { const near = ${JSON.stringify(list)}, r = clkSolve(near, near.map(() => 1), clkRng(3), ${want || 0}); return { count: r.count, sure: r.sure, shown: r.shown, bad: near.some((l, i) => l.some(j => r.of[i] === r.of[j])) }; })()`);
  const net = (size, pairs) => { const out = Array.from({ length: size }, () => []); pairs.forEach(([one, two]) => { out[one].push(two); out[two].push(one); }); return out; };
  const ring = size => Array.from({ length: size }, (_, i) => [i, (i + 1) % size]), wheel = size => ring(size).concat(ring(size).map(([i]) => [i, size]));
  const petersen = ring(5).concat(ring(5).map(([i]) => [i, i + 5]), ring(5).map(([i]) => [i + 5, (i + 2) % 5 + 5]));
  [['no edges', net(4, []), 1], ['an even ring', net(8, ring(8)), 2], ['an odd ring', net(9, ring(9)), 3], ['a wheel with 5', net(6, wheel(5)), 4], ['a wheel with 6', net(7, wheel(6)), 3], ['four that all touch', net(4, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]), 4], ['five that all touch', net(5, [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]), 5], ['the net of Petersen', net(10, petersen), 3]].forEach(([name, list, want]) => {
    const got = solve(list); need(`few colours: ${name}`, got.count === want && got.sure && !got.bad, `${got.count} colours, sure ${got.sure}, neighbours alike ${got.bad}; should be ${want}`);
  });
  need('few colours: at least 5 when asked', solve(net(8, ring(8)), 5).shown === 5);

  // 2. real drawings: no neighbours alike, four colours at most, the symmetry as it is known to be
  const drawings = [['tcPlate("metatrons-cube")'], ['tcPlate("islamic-rosette-12")', 12, true], ['tcPlate("islamic-rosette-7")', 7, true], ['tcPlate("islamic-periodic-4.4.4.4")', 4, true, true], ['tcPlate("islamic-periodic-3.3.4.3.4")', 4, false, true], ['tcPlate("islamic-penrose-P3")', 5, true], ['tcPlate("flower-of-life")', 6, true], ['tcGen("maurer-star")'], ['tcGen("apollonian")'], ['tcGen("wallpaper")'], ['tcGen("phyllo-lab")'], ['tcGen("quilt")']];
  let shapes = 0;
  for (const [set, turns, mirror, shifts] of drawings) {
    const res = run(`(() => { ${set}; const got = tcGot(), near = clkNear(got), pl = clkPlaces(got), out = [];
      for (const alike of ['each', 'kind', 'place']) for (const seed of [1, 2, 9]) { const f = clkFew(got, { alike, seed, least: 1 }); out.push({ alike, seed, count: f.count, used: new Set(f.of).size, bad: near.some((l, i) => l.some(j => f.of[i] === f.of[j])) }); }
      let odd = 0; near.forEach((l, i) => l.forEach(j => { if (!near[j].includes(i)) odd++; }));
      const split = clkPlaces(got).of.some((c, i, all) => got.faces[all.indexOf(c)] && Math.abs(got.faces[all.indexOf(c)].area - got.faces[i].area) > 0.06 * got.faces[i].area + 0.06);
      return { n: got.faces.length, out, odd, split, turns: pl.turns, mirror: pl.mirror, shifts: pl.shifts, sum: got.faces.reduce((a, f) => a + f.area, 0) }; })()`);
    shapes += res.n;
    res.out.forEach(r => { need(`${set} ${r.alike} ${r.seed}: neighbours differ`, !r.bad); need(`${set} ${r.alike} ${r.seed}: says how many colours it uses`, r.used === r.count, `${r.used} used, ${r.count} said`); if (r.alike === 'each') need(`${set}: four colours are enough`, r.count <= 4, String(r.count)); });
    need(`${set}: neighbours both ways`, res.odd === 0); need(`${set}: the same place means the same size`, !res.split);
    if (turns) need(`${set}: the symmetry`, res.turns === turns && res.mirror === mirror && !!shifts === res.shifts > 0, `${res.turns} turns, mirror ${res.mirror}, shifts ${res.shifts}`);
  }

  // 3. the effects in the drawing: under the lines, the same each time, every way of sharing out, no broken numbers
  const good = `(ops => ops.every(op => !op.d || op.d.every(o => o.slice(1).every(Number.isFinite))) && ops.reduce((n, op) => n + (op.t === 'save') - (op.t === 'restore'), 0) === 0 && ops.reduce((n, op) => n + (op.t === 'layer') - (op.t === 'endlayer'), 0) === 0)`;
  for (const by of ['few', 'kind', 'place', 'ring', 'round', 'size', 'mix', 'own']) {
    const res = run(`(() => { tcOff(); tcPlate('islamic-rosette-12', 'lapis'); Object.assign(state.fx.colour, { on: true, by: '${by}' }); FX.cache = []; const a = tcDraw(); FX.cache = []; CLK.memo = []; const b = tcDraw(), n = tcGot().faces.length;
      const last = a.map((op, i) => (op.t === 'fill' ? i : -1)).reduce((x, y) => Math.max(x, y), -1), first = a.findIndex(op => op.t === 'stroke'); return { ok: ${good}(a), same: JSON.stringify(a) === JSON.stringify(b), under: last < first, fills: a.filter(op => op.t === 'fill').length, n }; })()`);
    need(`colours by ${by}: whole`, res.ok); need(`colours by ${by}: the same each time`, res.same); need(`colours by ${by}: under the lines`, res.under); need(`colours by ${by}: every shape`, res.fills === res.n, `${res.fills} fills for ${res.n} shapes`);
  }
  const plain = run(`(() => { tcOff(); FX.cache = []; return tcDraw().filter(op => op.t === 'stroke').length; })()`), lines = run(`(() => { state.fx.colour.on = true; FX.cache = []; return tcDraw().filter(op => op.t === 'stroke').length; })()`);
  need('colours: every line is still there', plain === lines, `${plain} and ${lines}`);
  need('colours: a step on the way has none', run(`(() => { state.currentStep = 1; FX.cache = []; const n = tcDraw().filter(op => op.u || op.t === 'fill').length; state.currentStep = currentPattern().steps.length - 1; return n; })()`) < 3);

  // 4. textures: every line and dot inside its own shape, for every kind, straight and round shapes and one with a hole
  const kinds = run('CLK_TEX.map(t => t[0])');
  for (const set of ['tcPlate("islamic-rosette-8")', 'tcPlate("flower-of-life")', 'tcPlate("taiji-bagua")']) for (const kind of kinds) {
    const res = run(`(() => { tcOff(); ${set}; const got = tcGot(); let far = 0, count = 0, area = 0;
      const off = (f, p) => (clkInside(f, p) ? 0 : Math.min(...[f.pts, ...f.holes].flatMap(ring => ring.map((a, i) => { const b = ring[(i + 1) % ring.length]; return mkSegDist(p[0], p[1], a[0], a[1], b[0], b[1]); }))));
      got.faces.slice(0, 12).forEach((f, i) => { const specs = new Array(got.faces.length).fill(null); specs[i] = { kind: '${kind}', gap: 1.7, w: 0.3, ang: 25, turn: i % 2 === 1, edge: 0 };
        clkTexOps(got, specs, 'ink', null).ops.forEach(op => { if (!op.d) return; let was = null; op.d.forEach(o => { if (o[0] === 'Z') return; const p = [o[1], o[2]]; far = Math.max(far, off(f, p)); if (o[0] === 'L' && op.t === 'stroke') far = Math.max(far, off(f, [(p[0] + was[0]) / 2, (p[1] + was[1]) / 2])); was = p; count++; }); }); });
      return { far, count }; })()`);
    if (kind !== 'none') need(`texture ${kind} on ${set}: something is drawn`, res.count > 10, String(res.count));
    need(`texture ${kind} on ${set}: inside its shape`, res.far < 0.02, `${res.far} mm outside`);
  }
  const tex = run(`(() => { tcOff(); tcPlate('islamic-rosette-12', 'lapis'); const before = makeFaces(makeCapture().lines, {}).length; Object.assign(state.fx.texture, { on: true, strip: true }); FX.cache = []; const ops = tcDraw(), cap = makeCapture(), after = makeFaces(cap.lines, {}).length; return { ok: ${good}(ops), before, after, layer: ops.filter(op => op.t === 'layer' && op.name === 'Textures').length, svg: opsToSVGBody(ops, 'x').length }; })()`);
  need('textures: whole', tex.ok && tex.layer === 1 && tex.svg > 1000); need('textures: do not divide the shapes when something is made', tex.before === tex.after, `${tex.before} and ${tex.after}`);
  need('textures: a very fine one is set wider apart', run(`(() => { tcPlate('metatrons-cube'); const got = tcGot(), made = clkTexOps(got, got.faces.map(() => ({ kind: 'ring', gap: 0.5, w: 0.1, ang: 0 })), 'ink', null); return made.wide && made.ops.reduce((n, op) => n + (op.d ? op.d.length : 0), 0) < 400000; })()`));

  // one shape with thousands of points and many dots on its edge (a rose window took 6 s)
  const lace = run(`(() => { const pts = Array.from({ length: 3000 }, (_, i) => { const t = i * TAU / 3000, r = 38 + 5 * Math.sin(60 * t); return [r * Math.cos(t), r * Math.sin(t)]; }), f = { pts, holes: [], area: Math.abs(mkArea(pts)), centre: [0, 0], inR: 33 }, from = Date.now(); const made = clkTexOps({ faces: [f], memo: new Map(), reach: 43 }, [{ kind: 'dots', gap: 2.2, w: 0.3, ang: 45 }], 'ink', null); return { ms: Date.now() - from, n: made.ops.length }; })()`);
  need('dots along a very long edge are quick', lace.n > 0 && lace.ms < 1500, `${lace.ms} ms`);

  // 5. click to colour: the marks stay with their shapes
  const give = (list) => run(`(() => { state.fx.paint.on = true; CLK_PAINT.open = true; CLK_PAINT.undo = []; tcScreen(); ${list.map(([i, look, mode]) => `clkGive(${i}, '${look}', '${mode}'); tcScreen();`).join(' ')} CLK_PAINT.open = false; return state.fx.paint.marks; })()`);
  const where = change => run(`(() => { ${change || ''}; const got = tcGot(), res = clkResolve(got, state.fx.paint.marks), { k, turn } = clkUnit(), co = Math.cos(-turn), si = Math.sin(-turn); return { lost: res.lost, fit: res.fit, total: res.total, at: res.list.filter(m => m.i >= 0).map(m => { const p = got.faces[m.i].centre; return [(p[0] * co - p[1] * si) / k, (p[0] * si + p[1] * co) / k]; }) }; })()`);
  const same = (one, two) => one.at.length === two.at.length && one.at.every((p, i) => Math.hypot(p[0] - two.at[i][0], p[1] - two.at[i][1]) < 6);
  const places = [
    ['hankin', `tcOff(); tcGen('hankin')`, [[3, '#b5202a', 'o'], [20, '#1f4e79', 'o'], [40, '-', 'o'], [41, '#2f7d6b', 'o']], [['thicker lines', `state.generators.ext.hankin._w = 3`], ['smaller', `state.generators.ext.hankin._w = 1; state.generators.ext.hankin._s = 60`], ['turned', `state.generators.ext.hankin._s = 100; state.generators.ext.hankin._t = 40`], ], `state.generators.ext.hankin._t = 0`],
    ['penrose plate', `tcOff(); tcPlate('islamic-penrose-P3')`, [[10, '#b5202a', 'o'], [100, '#1f4e79', 'o'], [200, '#e3b23c', 'o']], [['larger radius', `state.baseRadiusMM = 70; rebuildGeometry()`], ['thicker lines', `state.baseRadiusMM = 45; state.adv.plate.w = 3; rebuildGeometry()`]], 'state.adv.plate.w = 1; rebuildGeometry()'],
    ['tiling with larger tiles', `tcOff(); tcPlate('islamic-periodic-4.4.4.4')`, [[0, '#b5202a', 'o']], [], ''],
    ['metatron', `tcOff(); tcPlate('metatrons-cube')`, [[60, '#b5202a', 'o'], [61, '#1f4e79', 'o'], [150, '#1f4e79', 'o']], [['smaller radius', `state.baseRadiusMM = 30; rebuildGeometry()`]], 'state.baseRadiusMM = 45; rebuildGeometry()'],
    ['maurer rose', `tcOff(); tcGen('maurer-star')`, [[100, '#b5202a', 'o'], [300, '#1f4e79', 'o']], [['smaller', `state.generators.ext['maurer-star']._s = 70`], ['turned', `state.generators.ext['maurer-star']._t = -33`]], `Object.assign(state.generators.ext['maurer-star'], { _s: 100, _t: 0 })`]
  ];
  for (const [name, set, marks, changes, back] of places) {
    run(set); give(marks); const first = where(); need(`${name}: every mark is found`, first.fit === marks.length && !first.lost, `${first.fit} of ${marks.length}`);
    for (const [what, change] of changes) { const now = where(change); need(`${name}, ${what}: the same shapes`, !now.lost && now.fit === first.fit && same(first, now), `${now.fit} of ${first.fit}, lost ${now.lost}`); }
    if (back) run(back);
  }
  // the tiles of this generator keep their size in mm: a larger frame shows more of them, and cuts other shapes. The place clicked must lie in the shape that has the colour
  run(`tcOff(); tcGen('hankin')`); give([[3, '#b5202a', 'o'], [20, '#1f4e79', 'o'], [40, '-', 'o'], [41, '#2f7d6b', 'o']]);
  const wider = run(`(() => { const old = tcGot(), at = [3, 20, 40, 41].map(i => old.faces[i].centre); state.baseRadiusMM = 60; const got = tcGot(), res = clkResolve(got, state.fx.paint.marks); state.baseRadiusMM = 45;
    return { lost: res.lost, right: res.list.filter((m, n) => m.i >= 0 && clkInside(got.faces[m.i], at[n])).length, more: got.faces.length > old.faces.length }; })()`);
  need('hankin, larger frame: the colours stay on the places clicked', !wider.lost && wider.right === 4 && wider.more, `${wider.right} of 4, lost ${wider.lost}`);
  run(`tcOff(); tcGen('hankin')`); give([[3, '#b5202a', 'o'], [20, '#1f4e79', 'o'], [30, '#1f4e79', 'o'], [35, '#e3b23c', 'o'], [42, '#e3b23c', 'o']]);
  const other = where(`const D = GX.hankin.params.find(p => p.k === 'tiling') || GX.hankin.params.find(p => p.t === 'sel'); state.generators.ext.hankin[D.k] = D.opts.find(o => o[0] !== state.generators.ext.hankin[D.k])[0]`);
  need('another pattern: the marks are taken off', other.lost, `${other.fit} of ${other.total} still seemed to fit`);
  run(`Object.assign(state.generators.ext.hankin, ctlDefaults(GX.hankin.params))`); need('the earlier pattern again: they are back', where().fit === 5);
  // rules, undo, links, other drawings
  const rule = run(`(() => { tcOff(); tcPlate('islamic-rosette-12'); CLK_PAINT.open = true; CLK_PAINT.undo = []; CLK_PAINT.redo = []; state.fx.paint.on = true; tcScreen(); const got = CLK.last.got, i = got.faces.map((f, n) => n).find(n => clkPlaces(got).of.filter(c => c === clkPlaces(got).of[n]).length === 12);
    clkGive(i, '#b5202a', 's'); tcScreen(); const twelve = CLK.last.clk.col.filter(c => c === '#b5202a').length; clkGive(i, '#1f4e79', 'm'); tcScreen(); const one = state.fx.paint.marks.split(';')[3].split(' ').length, blue = CLK.last.clk.col.filter(c => c === '#1f4e79').length;
    clkGive(i, '-', 'o'); tcScreen(); const eleven = CLK.last.clk.col.filter(c => c === '#1f4e79').length; clkUndo(true); tcScreen(); const again = CLK.last.clk.col.filter(c => c === '#1f4e79').length; clkUndo(true); clkUndo(true); const none = state.fx.paint.marks; clkUndo(false); clkUndo(false); clkUndo(false); tcScreen(); const redone = CLK.last.clk.col.filter(c => c === '#1f4e79').length;
    const marks = state.fx.paint.marks, link = '#a=' + shareLink().split('#a=')[1]; tcOff(); openLinkSettings(link); const came = state.fx.paint.on && state.fx.paint.marks === marks; state.fx.paint.kept = []; clkPut(marks, true);
    tcPlate('islamic-rosette-8'); clkSwap(); const away = state.fx.paint.marks; tcPlate('islamic-rosette-12'); clkSwap(); CLK_PAINT.open = false; return { twelve, one, blue, eleven, again, none, redone, came, away, home: state.fx.paint.marks === marks, size: link.length }; })()`);
  need('same place: twelve shapes', rule.twelve === 12, String(rule.twelve)); need('a rule that covers another takes its place', rule.one === 1 && rule.blue >= 12, `${rule.one} marks`); need('no colour on one of them', rule.eleven === rule.blue - 1); need('undo', rule.again === rule.blue && rule.none === ''); need('redo', rule.redone === rule.eleven);
  need('a link brings the colours back', rule.came); need('another drawing has its own colours, and the first ones come back', rule.away === '' && rule.home);
  need('settings file: the colours come back', run(`(() => { const file = JSON.parse(JSON.stringify(settingsSnapshot())), marks = state.fx.paint.marks; tcOff(); applySettings(file); return state.fx.paint.marks === marks && state.fx.paint.kept.length > 0; })()`));
  need('no colour cuts a hole in the drawing’s own colours', run(`(() => { tcOff(); tcPlate('islamic-rosette-12', 'lapis'); CLK_PAINT.open = true; state.fx.paint.on = true; tcScreen(); const got = CLK.last.got, i = got.faces.findIndex(f => f.col); clkGive(i, '-', 'o'); CLK_PAINT.open = false; FX.cache = []; const cap = makeCapture(), faces = makeFaces(cap.lines, { fills: cap.fills, frame: cap.clip }); const near = faces.reduce((a, f) => (Math.hypot(f.centre[0] - got.faces[i].centre[0], f.centre[1] - got.faces[i].centre[1]) < Math.hypot(a.centre[0] - got.faces[i].centre[0], a.centre[1] - got.faces[i].centre[1]) ? f : a)); return near.col === null && faces.some(f => f.col); })()`));
  need('the pointer finds the shape under it, on a turned and larger drawing', run(`(() => { tcOff(); tcGen('hankin', { _s: 120, _t: 25 }); CLK_PAINT.open = true; state.fx.paint.on = true; tcScreen(); const got = CLK.last.got, view = drawingView(); const ok = got.faces.every((f, i) => { if (f.inR < 0.3) return true; const k = state.pxPerMM, p = drawingPoint({ clientX: view.cx + f.centre[0] * k, clientY: view.cy + f.centre[1] * k }, view); return clkAt(got, clkPlace(p, view)) === i; }); CLK_PAINT.open = false; Object.assign(state.generators.ext.hankin, { _s: 100, _t: 0 }); return ok; })()`));

  // a generator in which one draws oneself, and layers that are moved by hand, leave the click to the bar while it is open
  const first = run(`(() => { const out = [], ids = GEN_IDS_WITH_POINTER; tcOff(); for (const id of ids) { tcGen(id); CLK_PAINT.open = true; state.fx.paint.on = true; tcScreen(); const before = JSON.stringify(state.generators.ext[id]), view = drawingView(), tool = FX.tools.filter(t => t.down && t.active()).find(t => t.down([0, 0], { pointerType: 'mouse' }, view)); CLK_PAINT.stroke = null; if (!tool || tool.id !== 'paint' || JSON.stringify(state.generators.ext[id]) !== before) out.push(id + ' ' + (tool && tool.id)); CLK_PAINT.open = false; } return { n: ids.length, out }; })()`.replace('GEN_IDS_WITH_POINTER', 'Object.keys(GX).filter(id => GX[id].pointer)'));
  need('the bar gets the click before a generator does', first.n > 0 && !first.out.length, `${first.n} generators, ${first.out.join('; ')}`);

  // 6. a slow drawing: first without its colours and not remembered so, and plain words when there is nothing to colour
  need('a slow drawing waits on the screen, but not in a file', run(`(() => { tcOff(); tcGen('maurer-star'); state.fx.colour.on = true; CLK.slow.set(clkDrawing(), 900); CLK.memo = []; FX.cache = []; renderGeneratorsLab(ctx, 0, 0, state.pxPerMM); const wait = CLK.notes.colour.kind === 'busy' && FX.cache.length === 0; return wait && tcDraw().some(op => op.t === 'fill'); })()`));
  need('too many lines: said in words', run(`(() => { tcOff(); tcGen('planet-dance'); state.fx.colour.on = true; tcScreen(); return CLK.notes.colour.kind === 'warn' && /too many lines/.test(CLK.notes.colour.text); })()`));

  // 7. palettes
  const pal = run(`(() => { const out = { bad: [], names: new Set(CLK_READY.map(p => p[0])).size, count: CLK_READY.length };
    CLK_READY.forEach(p => { const cols = clkSplit(p[1]); if (cols.map(h => h.slice(1)).join('') !== p[1] || cols.length < 2 || new Set(cols).size !== cols.length) out.bad.push(p[0]); });
    out.easy = clkSplit(CLK_READY.find(p => p[0] === 'Easy to tell apart')[1]); CLK.last = null; out.easy = clkCheck(out.easy).bad.length;
    out.har = CLK_HARMONY.filter(([id]) => ['#1f4e79', '#e3b23c', '#777777', '#b5202a'].some(hex => [2, 5, 8].some(n => { const list = clkHarmony(hex, id, n); return list.length !== n || list[0] !== hex || new Set(list).size !== n || !list.every(h => /^#[0-9a-f]{6}$/.test(h)); }))).map(h => h[0]);
    out.spread = ['b5202a2f7d6b', '1f4e79e3b23cb5452c2f7d6bf0e2c0', 'ff0000ee0000dd0000cc0000'].filter(t => clkCheck(clkSpread(clkSplit(t))).bad.length); out.red = clkPair('#c0392b', '#5f7a1f').fault; out.plain = clkPair('#1f4e79', '#1f4e7a').fault;
    out.own = clkReadPals(JSON.stringify({ items: [{ name: 'One', colours: ['#112233', '#445566'] }, { name: 'Two', cols: 'abcdef' }] }), 'a.json').map(p => p.name + p.cols).join(); out.gpl = clkReadPals(clkGpl({ name: 'Test', cols: '1f4e79e3b23c' }), 'x.gpl').map(p => p.name + p.cols).join(); out.text = clkReadPals('a: #1F4E79; b: #e3b23c', 'my colours.css').map(p => p.name + p.cols).join(); out.none = clkReadPals('nothing here', 'x.txt').length;
    out.round = ['#1f4e79', '#e3b23c', '#ffffff', '#000000', '#b5452c'].filter(h => clkHex(clkLab(h)) !== h); out.stored = STORE_KINDS.some(k => k.keys(CLK_PAL_KEY)) && CLK_PAL_KEY.indexOf('atelier-') === 0;
    tcOff(); tcPlate('islamic-rosette-12'); fxSet('colour', { on: true, cols: '112233445566', pname: 'Mine' }); const link = '#a=' + shareLink().split('#a=')[1]; tcOff(); openLinkSettings(link); out.link = state.fx.colour.cols + state.fx.colour.pname; return out; })()`);
  need('palettes: ready ones are whole', !pal.bad.length && pal.names === pal.count, pal.bad.join()); need('palettes: “Easy to tell apart” is', pal.easy === 0, `${pal.easy} pairs too much alike`); need('palettes: harmonies', !pal.har.length, pal.har.join()); need('palettes: spreading the lightness helps', !pal.spread.length, pal.spread.join());
  need('palettes: red and green are noticed', pal.red === 'eyes' && pal.plain === 'same', `${pal.red}, ${pal.plain}`); need('palettes: own file', pal.own === 'One112233445566,Twoabcdef', pal.own); need('palettes: gpl there and back', pal.gpl === 'Test1f4e79e3b23c', pal.gpl); need('palettes: a text with codes', pal.text === 'my colours1f4e79e3b23c' && pal.none === 0, pal.text);
  need('palettes: colours there and back', !pal.round.length, pal.round.join()); need('palettes: stand in “Stored in this browser”', pal.stored); need('palettes: travel with a link', pal.link === '112233445566Mine', pal.link);
  run(`tcOff(); state.mode = 'guided'; selectPattern(0); state.guideOpacity = 0.35;`);
  print(`colour: ${shapes} shapes in ${drawings.length} drawings, ${kinds.length} textures, ${pal.count} palettes`);
};
