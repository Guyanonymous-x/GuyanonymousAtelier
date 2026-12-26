// The form of a drawing (src/js/v11-ui-form.js): bend, change across the page, fit a shape; and the star pattern with a changing angle (v11-gen-form.js)
module.exports = ({ run, need, near, print }) => {
  const js = JSON.stringify;
  run(`state.viewW = 900; state.viewH = 640; var FT = { errs: [], keep: console.error };
    console.error = (...a) => { FT.errs.push(a.map(String).join(' ')); };
    FT.off = () => FX.stages.forEach(s => { state.fx[s.id] = Object.assign({ on: false }, ctlDefaults(s.params || [])); });
    FT.set = (id, vals) => { state.fx[id] = Object.assign({ on: true }, ctlDefaults(FX.stages.find(s => s.id === id).params), vals); };
    FT.plate = id => { state.mode = 'guided'; selectPattern(PATTERNS.findIndex(p => p.id === id)); state.currentStep = currentPattern().steps.length - 1; state.stepProgress = 1; };
    FT.gen = (id, vals) => { state.mode = 'generators'; state.generators.activeId = id; state.generators.stepIndex = 4; const own = (GX[id] || {}).params || CLASSIC_ADV[id]; state.generators.ext[id] = Object.assign(ctlDefaults(own), vals || {}); };
    // what an effect gives, in mm
    FT.info = () => ({ mode: state.mode, last: true, exporting: true, clip: null, isGuide: () => false, R: 45 });
    FT.ops = () => { const rec = new VectorRecorder(), s = state.pxPerMM; if (state.mode === 'guided') renderPlate(rec, 0, 0, s, { forExport: true }); else if (state.mode === 'lissajous') renderLissajousLab(rec, 0, 0, s); else renderGeneratorsLab(rec, 0, 0, s); return rec.ops.map(op => mkMoveOp(op, 1 / s, 0, 0)); };
    // the ends of all pattern lines (not the outline, which is thicker), and how many of them stay loose: no other line there, and not on the edge
    FT.loose = (ops, edgePaths) => {
      const edge = edgePaths.flatMap(d => mkLoops(d, 0.001)), ends = [], segs = [];
      ops.forEach(op => { if (op.t !== 'stroke') return; mtSubs(op.d).forEach(sub => { const pts = [sub.segs[0].slice(0, 2)]; sub.segs.forEach(seg => { if (seg.length > 4) mkCurvePts(seg.slice(0, 2), ['C', ...seg.slice(2)], 0.002, pts); else pts.push(seg.slice(2)); }); const n = segs.length; for (let i = 1; i < pts.length; i++) segs.push([...pts[i - 1], ...pts[i], ends.length]); if (!sub.closed) { ends.push([...pts[0], n, segs.length], [...pts[pts.length - 1], n, segs.length]); } }); });
      const cells = new Map(), key = (x, y) => Math.floor(x) + ',' + Math.floor(y);
      segs.forEach((s, i) => { for (let x = Math.floor(Math.min(s[0], s[2]) - 0.05); x <= Math.floor(Math.max(s[0], s[2]) + 0.05); x++) for (let y = Math.floor(Math.min(s[1], s[3]) - 0.05); y <= Math.floor(Math.max(s[1], s[3]) + 0.05); y++) { const k = x + ',' + y; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); } });
      let loose = 0, onEdge = 0, out = 0; const inside = edge.length ? (x, y) => mkWind(edge, x, y) !== 0 : () => true;
      ends.forEach(e => {
        const gap = edge.length ? Math.min(...edge.map(pts => pts.reduce((m, p, i) => { const q = pts[(i + 1) % pts.length]; return Math.min(m, mkSegDist(e[0], e[1], p[0], p[1], q[0], q[1])); }, 1e9))) : 1e9;
        if (gap < 0.012) { onEdge++; return; } if (!inside(e[0], e[1])) { out++; return; }
        const meets = (cells.get(key(e[0], e[1])) || []).some(i => (i < e[2] || i >= e[3]) && mkSegDist(e[0], e[1], segs[i][0], segs[i][1], segs[i][2], segs[i][3]) < 0.025);
        if (!meets) loose++;
      });
      return { ends: ends.length, loose, onEdge, out };
    };
    FT.faces = () => { const cap = makeCapture(), list = makeFaces(cap.lines, {}); return list.tooMany ? { tooMany: true } : { n: list.length, area: list.reduce((s, f) => s + f.area, 0) }; };
    FT.off();`);

  /* one repeat of a pattern, laid out again, is the pattern. Only what lies inside the edge counts: broad lines are cut there by a clip */
  const same = (name, set) => {
    const got = run(`(() => { FT.off(); ${set}; FT.ring = mkLoops(fmCircle(45 * 0.999 * 0.8), 0.003)[0];
      const sum = cover => { FM.cell = null; FT.set('formFit', { shape: 'circle', size: 80, edge: false, cover }); let line = 0, fill = 0; FT.ops().forEach(op => { if (op.t === 'stroke') mtSubs(op.d).forEach(sub => sub.segs.forEach(seg => { let x = seg[0], y = seg[1]; for (let i = 1; i <= 40; i++) { const u = mtAt(seg, 0, i / 40), v = mtAt(seg, 1, i / 40); if (Math.hypot(u + x, v + y) / 2 < 45 * 0.999 * 0.8) line += Math.hypot(u - x, v - y); x = u; y = v; } }));
        if (op.t === 'fill') mkLoops(op.d, 0.02).forEach(pts => { const cut = mkCutLoop(pts, FT.ring); if (cut.length > 2) fill += Math.abs(mkArea(cut)); }); }); return [line, fill, !!(FM.cell && (FM.cell.cell || FM.cell.A))]; };
      const one = sum(true), two = sum(false); return one[2] ? [one, two] : null; })()`);
    need(`${name}: gives one repeat`, !!got); if (!got) return;
    near(`${name}: as much line as the drawing itself`, got[0][0] / (got[1][0] || 1), 1, 0.004);
    near(`${name}: as much colour`, got[1][1] ? got[0][1] / got[1][1] : 1, 1, 0.004);
  };
  const plates = run(`PATTERNS.filter(p => p.islamic && !p.single && /periodic/.test(p.id)).map(p => p.id)`), pal = `state.illumination = Object.keys(PALETTES).find(k => PALETTES[k])`;
  run(pal); plates.forEach(id => same(id, `FT.plate(${js(id)})`));
  same('hankin generator', `FT.gen('hankin', { frame: false, colour: true })`);
  same('truchet arcs, all one way', `FT.gen('truchet-tiles', { lean: 100, frame: false })`);
  same('quilt', `FT.gen('quilt', { repeat: '4', border: 0 })`);
  print(`form: one repeat checked on ${plates.length} plates and 3 generators`);

  /* bent patterns: every line that met still meets, and what is cut ends on the edge */
  const meet = (name, id, vals, plate) => {
    const got = run(`(() => { FT.off(); FT.plate(${js(plate || 'islamic-periodic-4.8.8')}); const P = Object.assign(ctlDefaults(FX.stages.find(s => s.id === ${js(id)}).params), { edge: true }, ${js(vals)}), all = FX.stages.find(s => s.id === ${js(id)}).run(FT.ops(), P, FT.info());
      let edge = [], last = all.length; while (last && all[last - 1].t === 'stroke' && Math.abs(all[last - 1].s.lw - P.edgeW) < 1e-9 && edge.length < 3) edge.push(all[--last].d);
      return Object.assign(FT.loose(all.slice(0, last), edge), { edges: edge.length }); })()`);
    need(`${name}: has an outline and lines`, got.edges > 0 && got.ends > 40, js(got));
    need(`${name}: no loose end, nothing outside`, got.loose === 0 && got.out === 0, js(got));
    need(`${name}: lines end on the edge`, got.onEdge > 6, js(got));
  };
  for (const plate of ['islamic-periodic-4.8.8', 'islamic-periodic-3.6.3.6', 'islamic-periodic-4.6.12']) {
    meet(`ring ${plate}`, 'formBend', { how: 'ring', n: 9 }, plate); meet(`spiral ${plate}`, 'formBend', { how: 'spiral', n: 7, arms: 3, inner: 20 }, plate); meet(`ribbon ${plate}`, 'formBend', { how: 'coil' }, plate);
  }
  meet('ring of equal rows', 'formBend', { how: 'ring', keep: 'even', way: 'b', sy: 30 }); meet('ring, slantwise', 'formBend', { how: 'ring', way: 'diag', n: 6 }); meet('arch', 'formBend', { how: 'arch' }); meet('wave', 'formBend', { how: 'wave', amp2: 5 });
  meet('ball', 'formBend', { how: 'ball' }); meet('globe', 'formBend', { how: 'ball', wrap: 'globe' }); meet('cylinder', 'formBend', { how: 'cylinder', turn: 20 });
  meet('size', 'formVary', { sizeTo: 350, edgeW: 1 }); meet('size outwards', 'formVary', { dir: 'out', sizeTo: 30, edgeW: 1 }); meet('whirl', 'formVary', { dir: 'out', turn: 120, edgeW: 1 }); meet('fan', 'formVary', { turn: 300, edgeW: 1 }); meet('growing wave', 'formVary', { wave: 9, w0: 1, w1: 1, edgeW: 1 });

  /* a ring closes: its pieces come in whole sets, and together they fill it */
  for (const [n, plate] of [[7, 'islamic-periodic-4.8.8'], [12, 'islamic-periodic-3.6.3.6']]) {
    const f = run(`(() => { FT.off(); FT.plate(${js(plate)}); FT.set('formBend', { how: 'ring', n: ${n} }); return FT.faces(); })()`);
    // the hole in the middle has a line all round, so it is one closed piece more
    need(`ring of ${n}: whole sets of pieces`, f.n > n && (f.n - 1) % n === 0, js(f)); near(`ring of ${n}: no gap`, f.area / (Math.PI * 45 * 45), 1, 0.003);
  }
  /* an outline drawn round the shape: all of it is closed pieces */
  for (const shape of ['circle', 'square', 'hex', 'poly', 'star', 'flower', 'heart', 'drop', 'arch', 'round']) {
    const f = run(`(() => { FT.off(); FT.plate('islamic-periodic-4.8.8'); FT.set('formFit', { shape: ${js(shape)}, points: 7, pSize: 70, pTurn: 11, pX: 3 }); const made = fmFitShape(fxParams('formFit'), 45), loops = mkLoops(made.d, 0.01), far = Math.max(...loops.flat().map(p => Math.hypot(p[0], p[1]))); return Object.assign(FT.faces(), { want: Math.abs(loops.reduce((s, pts) => s + mkArea(pts), 0)), far, loops: loops.length }); })()`);
    need(`${shape}: one outline, in the page`, f.loops === 1 && f.far < 45.01 && f.far > 44.5, js(f)); near(`${shape}: filled with closed pieces`, f.area / f.want, 1, 0.004);
    meet(`cut to ${shape}`, 'formFit', { shape, points: 7, pSize: 70, pTurn: 11, pX: 3 });
  }
  /* change and fit together: colour reaches every corner of the shape */
  for (const plate of ['islamic-penrose-P3', 'islamic-ammann-beenker', 'islamic-hat', 'islamic-periodic-4.8.8']) for (const [vary, fit] of [[{ sizeTo: 300 }, { shape: 'heart' }], [{ dir: 'out', sizeTo: 40, turn: 60 }, { shape: 'square', wide: 130 }], [null, { shape: 'star', pSize: 50, pX: 10 }]]) {
    const got = run(`(() => { FT.off(); FT.plate(${js(plate)}); ${vary ? `FT.set('formVary', ${js(vary)});` : ''} FT.set('formFit', ${js(fit)}); const fills = FT.ops().filter(op => op.t === 'fill').map(op => mkLoops(op.d, 0.02)).map(loops => ({ loops, box: mkBox(loops) })), shape = mkLoops(fmFitShape(fxParams('formFit'), 45).d, 0.02); let spots = 0, bare = 0;
      for (let x = -70; x <= 70; x += 1.7) for (let y = -70; y <= 70; y += 1.7) { if (!mkWind(shape, x, y)) continue; spots++; if (!fills.some(f => x >= f.box.x0 && x <= f.box.x1 && y >= f.box.y0 && y <= f.box.y1 && mkWind(f.loops, x, y))) bare++; } return [spots, bare]; })()`);
    need(`${plate} ${js(vary)} ${js(fit)}: no bare place in the shape`, got[0] > 300 && got[1] <= got[0] * 0.004, js(got));
  }
  /* and a shape that needs more of the pattern keeps what the other effects did */
  for (const plate of ['islamic-penrose-P3', 'islamic-periodic-4.8.8']) for (const [other, vals] of [['formVary', { dir: 'out', sizeTo: 40, turn: 60 }], ['formBend', { how: 'wave' }], ['formBend', { how: 'ring' }]]) for (const fit of [{ shape: 'square', wide: 130 }, { shape: 'heart', pSize: 50 }]) {
    const curved = run(`(() => { FT.off(); FT.plate(${js(plate)}); FT.set(${js(other)}, ${js(vals)}); FT.set('formFit', Object.assign({ edge: false }, ${js(fit)})); return FT.ops().filter(op => op.t === 'stroke').reduce((sum, op) => sum + op.d.filter(o => o[0] === 'C').length, 0); })()`);
    need(`${plate} ${js(vals)} ${js(fit)}: its lines are still bent`, curved > 50, curved);
  }
  /* letters, drawn and read outlines */
  for (const [text, loops] of [['A', 2], ['8', 3], ['Guy', 3], ['Ñé', 5]]) {
    const f = run(`(() => { FT.off(); FT.plate('islamic-periodic-4.8.8'); FT.set('formFit', { shape: 'text', text: ${js(text)}, pSize: 60 }); const made = fmFitShape(fxParams('formFit'), 45), all = mkLoops(made.d, 0.01); return Object.assign(FT.faces(), { loops: all.length, want: all.reduce((s, pts) => s + Math.max(0, mkArea(pts)), 0) }); })()`);   // with the holes, which are closed pieces too
    need(`letters ${text}: outlines and holes`, f.loops === loops, js(f)); near(`letters ${text}: filled`, f.area / Math.abs(f.want), 1, 0.006);
  }
  meet('cut to letters', 'formFit', { shape: 'text', text: 'B4', pSize: 50 });
  const area = d => run(`Math.abs(mkLoops(fmReadPath(${js(d)}), 0.0005).reduce((s, pts) => s + mkArea(pts), 0))`);
  near('path: lines, relative', area('m10,10 h20v10 H10z'), 200, 1e-6); near('path: arc with flags run together', area('M0 10A10 10 0 0120 10 10 10 0 01 0 10Z'), Math.PI * 100, 0.05); near('path: smooth curves', area('M0 0 q10 -10 20 0 t20 0 l0 -20 h-40z'), 800, 0.05);
  near('path: numbers without spaces', area('M.5.5L10.5.5 10.5-9.5.5-9.5z'), 100, 1e-6);
  meet('cut to an SVG path with a hole', 'formFit', { shape: 'svg', path: 'M0 0h50v50h-50z M20 20h10v10h-10z', pSize: 50 });
  need('an outline drawn by hand is packed and read back', run(`(() => { const pts = [[-30.2, 4], [0, -41.7], [25.5, 12.3]]; return JSON.stringify(fmOwn(fmOwnText(pts))) === JSON.stringify(pts); })()`));
  meet('cut to a drawn outline', 'formFit', { shape: 'own', own: '-300,-200 0,-350 280,-180 200,0 330,250 0,180 -320,300 -200,20', pSize: 60 });
  need('no outline yet: the drawing stays as it is', run(`(() => { FT.off(); FT.plate('islamic-periodic-4.8.8'); const ops = FT.ops(); return fmFit(ops, Object.assign(ctlDefaults(FX.stages.find(s => s.id === 'formFit').params), { shape: 'own' }), FT.info()) === ops; })()`));
  meet('window in the pattern', 'formFit', { shape: 'star', out: true, size: 60 });

  /* thickness */
  const w = run(`(() => { FT.off(); FT.plate('islamic-periodic-4.8.8'); const ops = FT.ops(), P = Object.assign(ctlDefaults(FX.stages.find(s => s.id === 'formVary').params), { w0: 0.5, w1: 3 }), one = fmLines(ops.filter(op => op.t === 'stroke').slice(0, 1)), out = fmVary(ops, P, FT.info()).filter(op => op.t === 'stroke'), side = x => out.filter(op => op.d.some(o => o[0] !== 'Z' && Math.abs(o[o.length - 2] - x) < 6)).map(op => op.s.lw / one); return { left: Math.min(...side(-38)), right: Math.max(...side(38)), count: out.length }; })()`);
  need('lines grow from left to right', w.left < 0.75 && w.right > 2.3 && w.count > 8, js(w));

  for (const [name, set] of [['a Lissajous figure', `state.mode = 'lissajous'; state.lissajous.stepIndex = 4; state.lissajous.drift = false`], ['a spiral', `FT.gen('spirals')`]]) {
    const got = run(`(() => { FT.off(); ${set}; const count = () => new Set(FT.ops().filter(op => op.t === 'stroke').map(op => op.s.lw.toFixed(3))).size, plain = count(); FT.set('formVary', { w0: 0.4, w1: 5 }); return [plain, count()]; })()`);
    need(`${name}: one curve gets many thicknesses`, got[1] > got[0] + 5, js(got));
  }

  /* a larger field of a pattern that never repeats has the same size as the drawing */
  for (const id of run(`PATTERNS.filter(p => p.islamic && !p.single && !/periodic/.test(p.id)).map(p => p.id)`)) {
    const got = run(`(() => { FT.off(); FT.plate(${js(id)}); const ops = FT.ops(), mean = list => { let sum = 0, n = 0; list.forEach(op => { if (op.t === 'stroke') mtSubs(op.d).forEach(sub => sub.segs.forEach(s => { if (s.length > 4 || Math.hypot(s[0], s[1]) > 38 || Math.hypot(s[2], s[3]) > 38) return; const len = Math.hypot(s[2] - s[0], s[3] - s[1]); if (len > 0.3) { sum += len; n++; } })); }); return sum / n; };
      if (fmCell(FT.info(), ops)) return null; return [mean(ops), mean(fmWide(FT.info(), ops, 60, false)), mean(fmWide(FT.info(), ops, 150, false))]; })()`);
    if (!got) continue; near(`${id}: size of the field of 3`, got[1] / got[0], 1, 0.06); near(`${id}: size of the field of 5`, got[2] / got[0], 1, 0.06);
  }

  /* links bring everything back, and steps on the way stay plain */
  const back = run(`(() => { FT.off(); FT.plate('islamic-periodic-4.8.8'); FT.set('formFit', { shape: 'own', own: '-300,-200 0,-350 280,-180', pX: 7.5, glyph: 'serif|A|1,2 3,4 5,6', out: true }); FT.set('formBend', { how: 'spiral', arms: 4 }); FT.set('formVary', { sizeTo: 250, ease: 'soft' }); const was = JSON.stringify([state.fx.formFit, state.fx.formBend, state.fx.formVary]), link = '#a=' + shareLink().split('#a=')[1]; FT.off(); openLinkSettings(link); const now = JSON.stringify([state.fx.formFit, state.fx.formBend, state.fx.formVary]); return [was === now, link.length]; })()`);
  need('a link brings the three effects back', back[0]); need('and stays short', back[1] < 900, back[1]);
  need('a step on the way is not changed', run(`(() => { FT.off(); FT.plate('islamic-periodic-4.8.8'); FT.set('formBend', {}); state.currentStep = 2; const a = JSON.stringify(FT.ops().filter(op => op.d).length); FT.off(); const b = JSON.stringify(FT.ops().filter(op => op.d).length); return a === b; })()`));
  need('settings stay as they were', run(`(() => { FT.off(); FT.plate('islamic-periodic-4.8.8'); FT.set('formFit', { size: 150 }); const was = JSON.stringify(state), geom = currentGeom; FM.cell = null; FT.ops(); return was === JSON.stringify(state) && geom === currentGeom; })()`));
  need('every setting has a short explanation', run(`FX.stages.filter(s => /^form/.test(s.id)).flatMap(s => s.params.concat(GX['star-drift'].params)).filter(p => p.t !== 'data' && !(p.tip && p.tip.length <= 190)).map(p => p.k).join()`) === '');

  /* the generator: with one angle it is the plain pattern; with a changing one all lines meet */
  for (const tiling of run('Object.keys(ISLAMIC.TILINGS)')) for (const [angle, delta] of [[54, 0], [67.5, 0.12]]) {
    const diff = run(`(() => { const tiles = ISLAMIC.latticeTiles(ISLAMIC.TILINGS[${js(tiling)}], 6).map(pts => ({ pts, cls: 0 })), a = ISLAMIC.hankin(tiles, ${angle}, ${delta}), b = formRays(tiles, () => ({ angle: ${angle}, delta: ${delta} })); if (a.rays.length !== b.rays.length || a.failed !== b.failed) return 1e9; let worst = 0; a.rays.forEach((r, i) => { const q = b.rays[i]; worst = Math.max(worst, Math.hypot(r.s.x - q[0], r.s.y - q[1]), Math.hypot(r.e.x - q[2], r.e.y - q[3])); }); return worst; })()`);
    near(`changing angle, ${tiling} at ${angle}: as islamic.js`, diff, 0, 1e-6);
    const loose = run(`(() => { const tiles = ISLAMIC.latticeTiles(ISLAMIC.TILINGS[${js(tiling)}], 7).map(pts => ({ pts })), made = formRays(tiles, (x, y) => ({ angle: 50 + 5 * x, delta: 0 })), count = new Map(), key = (x, y) => Math.round(x * 1e4) + ',' + Math.round(y * 1e4); made.rays.forEach(r => { [[r[0], r[1]], [r[2], r[3]]].forEach(p => { const k = key(...p); count.set(k, (count.get(k) || 0) + 1); }); }); let bad = 0; made.rays.forEach(r => { [[r[0], r[1]], [r[2], r[3]]].forEach(p => { if (Math.hypot(...p) < 5 && count.get(key(...p)) < 2) bad++; }); }); return bad; })()`);
    need(`changing angle, ${tiling}: no loose end`, loose === 0, loose);
  }
  const drift = run(`(() => { FT.off(); FT.gen('star-drift'); return FT.faces(); })()`); near('changing angle: closed pieces fill the circle', drift.area / (Math.PI * 45 * 45), 1, 0.004);

  /* every plate, generator and Lissajous figure goes through, in good time */
  const jobs = [['formBend', { how: 'ring' }], ['formBend', { how: 'ball' }], ['formBend', { how: 'coil' }], ['formVary', { sizeTo: 250 }], ['formFit', { shape: 'heart' }]]; let slow = ['', 0], count = 0;
  const all = run(`GENERATORS_LIST.map(g => g.id)`).map(id => [id, `FT.gen(${js(id)})`]).concat(run(`PATTERNS.map(p => p.id)`).filter((id, i) => i % 3 === 0 || !/^islamic/.test(id)).map(id => [id, `FT.plate(${js(id)})`]), [['lissajous', `state.mode = 'lissajous'; state.lissajous.stepIndex = 4; state.lissajous.drift = false`]]);
  for (const [at, [id, set]] of all.entries()) for (const [fx, vals] of jobs.filter((job, i) => i === at % 5 || i === (at + 2) % 5)) {
    const got = run(`(() => { FT.off(); ${set}; const plain = (() => { const t = Date.now(); FT.ops(); return Date.now() - t; })(); FT.set(${js(fx)}, ${js(vals)}); const t = Date.now(), ops = FT.ops(), ms = Date.now() - t - plain; let bad = 0; ops.forEach(op => { if (op.d) op.d.forEach(o => { for (let i = 1; i < o.length; i++) if (!Number.isFinite(o[i])) bad++; }); }); return { n: ops.length, bad, ms }; })()`); count++;
    need(`${id} with ${fx} ${js(vals)}`, got.n > 0 && got.bad === 0, js(got)); if (got.ms > slow[1]) slow = [`${id} ${js(vals)}`, got.ms];
  }
  const errs = run('FT.errs'); need('no error on the way', errs.length === 0, errs.slice(0, 3).join(' | '));
  run(`FT.off(); console.error = FT.keep; state.mode = 'guided'; state.illumination = 'none'; selectPattern(0);`);
  need('no effect takes longer than 4 seconds', slow[1] < 4000, slow.join());
  print(`form: ${count} drawings with an effect; the slowest added ${slow[1]} ms (${slow[0]})`);
};
