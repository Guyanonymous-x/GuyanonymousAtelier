// Arabesque maker, panel builder, arches and doorways (src/js/v11-gen-panel-*.js, v11-ui-panel.js)
module.exports = ({ run, need, near, print }) => {
  const open = (id, set, st) => run(`state.mode = 'generators'; state.tileCount = 1; state.illumination = 'none'; state.generators.activeId = '${id}'; state.generators.stepIndex = ${st == null ? 4 : st}; state.generators.ext['${id}'] = Object.assign(ctlDefaults(GX['${id}'].params), ${JSON.stringify(set || {})});`);
  const time = { slow: 0, what: '' };
  const draw = what => {
    const began = Date.now(), got = run(`(() => { const rec = new VectorRecorder(); drawScene(rec, 900, 700, { forExport: true }); return { n: rec.ops.length, bad: rec.ops.some(o => (o.d || []).some(seg => seg.some((v, i) => i && !Number.isFinite(+v)))) }; })()`), ms = Date.now() - began;
    if (ms > time.slow) { time.slow = ms; time.what = what; }
    need(`${what}: something is drawn`, got.n > 3 && !got.bad, `${got.n} operations${got.bad ? ', not all numbers' : ''}`); need(`${what}: in time`, ms < 2000, `${ms} ms`);
  };

  /* ---- arches: smooth joints, joints of stones through the centres, both halves alike ---- */
  const sharp = ['trefoil', 'multifoil'], upright = ['round', 'basket', 'pointed', 'equilateral', 'lancet', 'four', 'ogee', 'keel'];
  for (const kind of run('Object.keys(ARX)')) {
    const got = run(`(() => {
      const P = Object.assign(ctlDefaults(GX.arches.params), { kind: '${kind}' }), D = arxPlan(P), segs = D.half.segs, ends = [], kinks = [];
      for (let i = 0; i + 1 < segs.length; i++) { const p = arxP(segs[i], 1), q = arxP(segs[i + 1], 0); ends.push(Math.hypot(p[0] - q[0], p[1] - q[1])); kinks.push(Math.abs(mkTurn(arxDir(segs[i], 1), arxDir(segs[i + 1], 0)))); }
      const foot = arxP(segs[0], 0), top = arxP(segs[segs.length - 1], 1), whole = D.whole, gaps = whole.slice(1).map((s, i) => { const p = arxP(whole[i], 1), q = arxP(s, 0); return Math.hypot(p[0] - q[0], p[1] - q[1]); });
      const inner = D.arcs(D.inside), outer = D.arcs(D.inside + D.V), foils = arxFoils(P.kind), stones = arxStones(inner, outer, P.stones, foils ? D.half.foils : 0);
      let off = 0; if (!foils) stones.forEach(list => { let k = 0; while (list[k]) k++; const o = list[k - 1], n = list[k + 1]; if (o.line || n.line || Math.hypot(o.c[0] - n.c[0], o.c[1] - n.c[1]) > 1e-9) return; const p = arxP(o, 1), q = arxP(n, 0), c = n.c; if (Math.abs(q[1]) < 1e-6 || Math.abs(p[1]) < 1e-6) return; off = Math.max(off, Math.abs((p[0] - c[0]) * (q[1] - c[1]) - (p[1] - c[1]) * (q[0] - c[0])) / (n.r * o.r)); });
      const pts = arxPts(inner), lop = Math.max(...pts.map(p => Math.min(...pts.map(q => Math.hypot(p[0] + q[0], p[1] - q[1])))));
      // every piece of a moulding has the centre of the piece it follows and a radius that differs by the width; pieces round a corner (n < 0) have the width as radius
      const far = D.arcs(D.inside).map(seg => { if (seg.n < 0) return seg.r / D.inside; const was = whole[seg.n]; if (!seg.line) return was.line || Math.hypot(seg.c[0] - was.c[0], seg.c[1] - was.c[1]) > 1e-9 ? 0 : Math.abs(seg.r - was.r) / D.inside; const [x0, y0, x1, y1] = was.line; return Math.max(...[[seg.line[0], seg.line[1]], [seg.line[2], seg.line[3]]].map(p => Math.abs((p[0] - x0) * (y1 - y0) - (p[1] - y0) * (x1 - x0)) / Math.hypot(x1 - x0, y1 - y0))) / D.inside; });
      return { a: D.a, ends: Math.max(0, ...ends), kinks: Math.max(0, ...kinks), foot, top, gaps: Math.max(...gaps), up: Math.abs(mkTurn(arxDir(segs[0], 0), Math.PI / 2)), stones: stones.length, want: P.stones, off, lop, band: [Math.min(...far), Math.max(...far)], rise: D.half.rise };
    })()`);
    need(`arch ${kind}: arcs meet`, got.ends < 1e-9 * got.a && got.gaps < 1e-9 * got.a, `${got.ends}, ${got.gaps}`);
    if (!sharp.includes(kind)) need(`arch ${kind}: arcs join smoothly`, got.kinks < 1e-7, `${got.kinks}`);
    if (upright.includes(kind)) need(`arch ${kind}: starts upright`, got.up < 1e-7, `${got.up}`);
    need(`arch ${kind}: from the springing to the middle line`, Math.abs(got.foot[0] - got.a) < 1e-9 * got.a && Math.abs(got.foot[1]) < 1e-9 * got.a && Math.abs(got.top[0]) < 1e-9 * got.a && Math.abs(got.top[1] - got.rise) < 1e-9 * got.a, JSON.stringify([got.foot, got.top]));
    need(`arch ${kind}: left and right alike`, got.lop < 0.02 * got.a, `${got.lop / got.a}`);
    need(`arch ${kind}: joints point to the centre`, got.off < 1e-9, `${got.off}`);
    need(`arch ${kind}: number of stones`, sharp.includes(kind) ? got.stones > 2 : got.stones === got.want, `${got.stones}`);
    need(`arch ${kind}: mouldings of even width`, got.band[0] > 1 - 1e-6 && got.band[1] < 1 + 1e-6, got.band.join(' to '));
    for (const st of [0, 1, 2, 3, 4]) { open('arches', { kind }, st); draw(`arch ${kind}, step ${st + 1}`); }
  }
  const archOf = kind => `arxPlan(Object.assign(ctlDefaults(GX.arches.params), { kind: '${kind}' }))`;
  near('equilateral arch: the radius is the width', run(`${archOf('equilateral')}.half.segs[0].r / ctlDefaults(GX.arches.params).span`), 1, 1e-12);
  need('basket arch: three centres; four-centred: four', run(`${archOf('basket')}.centres.length`) === 3 && run(`${archOf('four')}.centres.length`) === 4);

  /* ---- arabesque: nothing crosses, everything closed, all copies in place ---- */
  const look = set => run(`(() => {
    const P = Object.assign(ctlDefaults(GX.arabesque.params), ${JSON.stringify(set)}), B = arbBuild(P, 45), place = (g, l) => l.map(p => arbPut(g, p)), copies = B.clip ? B.copies.filter(g => Math.hypot(g[4], g[5]) < 50) : B.copies;
    const stems = (B.main ? (P.layout === 'border' ? B.copies : B.rowCopies ? B.rowCopies.filter(g => Math.abs(g[5]) < 45) : [ARB_ONE]) : B.copies).flatMap(g => B.roots.flatMap(arbOutline).map(l => place(g, l)));
    const leaves = copies.flatMap(g => B.leaves.map(o => place(g, o.out))).concat(B.extra.map(o => o.out), B.tops ? B.copies.slice(0, P.layout === 'corner' ? 1 : B.centre.fold).flatMap(g => B.tops.map(o => place(g, o.out))) : []);
    const all = stems.map(pts => ({ pts, stem: true })).concat(leaves.map(pts => ({ pts }))), size = 3, map = new Map(); let twice = 0, far = 0, self = 0;
    all.forEach((o, m) => { const n = o.pts.length; for (let i = 0; i < n; i++) { const a = o.pts[i], b = o.pts[(i + 1) % n]; for (let x = Math.floor(Math.min(a[0], b[0]) / size); x <= Math.floor(Math.max(a[0], b[0]) / size); x++) for (let y = Math.floor(Math.min(a[1], b[1]) / size); y <= Math.floor(Math.max(a[1], b[1]) / size); y++) { const k = x + ',' + y; if (!map.has(k)) map.set(k, []); map.get(k).push([m, i, a, b]); } } });
    const meets = new Map();
    map.forEach(list => { for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) {
      const e = list[i], f = list[j];
      if (e[0] === f[0]) { const n = all[e[0]].pts.length, d = Math.abs(e[1] - f[1]); if (d > 1 && d < n - 1 && arbCross(e[2], e[3], f[2], f[3])) self++; continue; }
      const hit = arbCross(e[2], e[3], f[2], f[3]); if (!hit) continue; const s1 = all[e[0]].stem, s2 = all[f[0]].stem;
      if (!s1 && !s2 || s1 && s2) { twice++; continue; } const leaf = s1 ? f[0] : e[0]; if (!meets.has(leaf)) meets.set(leaf, []); meets.get(leaf).push(hit.p);
    } });
    // a leaf may sink into the edge of its own stem, but only at its foot
    meets.forEach((list, m) => { const pts = all[m].pts, long = Math.max(...pts.map(p => Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]))), wide = Math.max(...list.map(p => Math.max(...list.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))))); if (wide > 0.75 * long + 0.5) far++; });
    const edge = B.clip ? 0 : leaves.concat(stems).reduce((out, l) => out + l.filter(p => mkWind([B.edge], p[0], p[1]) === 0).length, 0);
    let kink = 0; const walk = stem => { for (let i = 1; i + 1 < stem.pts.length; i++) { const a = stem.pts[i - 1], b = stem.pts[i], c = stem.pts[i + 1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-4 && Math.hypot(c[0] - b[0], c[1] - b[1]) > 1e-4) kink = Math.max(kink, Math.abs(mkTurn(Math.atan2(b[1] - a[1], b[0] - a[0]), Math.atan2(c[1] - b[1], c[0] - b[0])))); } stem.kids.forEach(kid => walk(kid.stem)); }; B.roots.forEach(walk);
    const kids = B.circles.filter(o => o.parent);
    return { twice, far, self, edge, kink: kink * 180 / Math.PI, leaves: B.leaves.length, circles: B.circles.length, strand: B.strand ? B.strand.min : 0, touch: Math.max(0, ...kids.map(o => Math.abs(Math.hypot(o.C[0] - o.parent.C[0], o.C[1] - o.parent.C[1]) - o.r - o.parent.r))), turns: kids.filter(o => o.parent.sigma === o.sigma).length };
  })()`);
  const sets = [];
  for (const layout of ['round', 'medallion', 'corner', 'border', 'ring', 'all']) for (const sym of ['mirror', 'turn']) for (const seed of [1, 5]) sets.push({ layout, sym, seed });
  sets.push({ density: 100 }, { density: 0, stem: 2.5, air: 2 }, { leaf: 'mix', ends: 'mix', fold: 3, sym: 'turn' }, { fold: 12 }, { layout: 'medallion', shape: 'star', tall: 60 }, { layout: 'border', count: 12 });
  for (const set of sets) {
    const what = `arabesque ${JSON.stringify(set)}`, got = look(set);
    need(`${what}: nothing crosses`, got.twice === 0 && got.self === 0 && got.far === 0, `${got.twice} crossings, ${got.self} in one shape, ${got.far} leaves across a stem`);
    need(`${what}: nothing outside`, got.edge === 0, `${got.edge} points`);
    need(`${what}: no kinks in the stems`, got.kink < 26, `${got.kink} degrees between two short pieces`);
    need(`${what}: leaves and circles`, got.leaves > 0 && got.circles > 0);
    need(`${what}: circles touch and turn the other way`, got.touch < 1e-6 && got.turns === 0, `${got.touch}, ${got.turns}`);
    open('arabesque', set); draw(what);
  }
  let woven = 0;
  for (const set of [{ sym: 'turn', fold: 5 }, { layout: 'medallion' }, { layout: 'corner' }, { layout: 'ring', count: 10 }, { layout: 'all', count: 5 }, {}]) {
    const all = Object.assign({ weave: true }, set), what = `woven ${JSON.stringify(set)}`, got = look(all); if (got.strand) woven++;
    need(`${what}: crosses squarely enough`, !got.strand || got.strand > 24, `${got.strand}`); open('arabesque', all); draw(what);
    if (got.strand) need(`${what}: over and under in turn`, run(`(() => {
      const P = gxParams('arabesque'), B = arbBuild(P, 45), shapes = B.roots.map(arbOutline), list = B.main ? shapes : B.copies.flatMap(g => shapes.map(l => l.map(q => q.map(p => arbPut(g, p))))), W = arbWeave(B.strand.line, B.strand.closed, P.stem * 0.4, list, null);
      return (!B.strand.closed || W.count % 2 === 0) && Math.abs(W.patches.length - W.count / 2) <= 0.5; })()`));
  }
  need('a second stem is found in most forms', woven >= 4, `${woven} of 6`);

  /* ---- panel: whole units, corners that match, nothing over anything else ---- */
  const kinds = run('Object.keys(PBD)').filter(k => k !== 'none' && k !== 'plain');
  for (const kind of kinds) for (const [wide, high] of [[30, 45], [45, 45], [45, 20]]) {
    const got = run(`(() => {
      const hw = ${wide}, hh = ${high}, b = 4, B = pbdBorder('${kind}', hw, hh, b, 100, true), loops = B.shapes.flatMap(o => o.loops), pts = loops.flat();
      const out = pts.filter(p => Math.abs(p[0]) > hw + 1e-6 || Math.abs(p[1]) > hh + 1e-6 || (Math.abs(p[0]) < hw - b - 1e-6 && Math.abs(p[1]) < hh - b - 1e-6)).length;
      // is every corner of a shape found again after half a turn?
      const has = new Set(), of = v => Math.round(v * 500); pts.forEach(p => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) has.add((of(p[0]) + i) + ',' + (of(p[1]) + j)); });
      const half = pts.filter(p => !has.has(of(-p[0]) + ',' + of(-p[1]))).length;
      return { nx: B.nx, ny: B.ny, whole: Math.abs(B.nx * B.sx - 2 * (hw - b)) + Math.abs(B.ny * B.sy - 2 * (hh - b)), out, half, n: pts.length, flat: B.shapes.filter(o => o.loops.some(l => Math.abs(mkArea(l)) < 1e-4)).length, shapes: B.shapes.length, open: B.strands ? Math.max(...B.strands.map(o => { const a = o.pts[0], z = o.pts[o.pts.length - 1]; return Math.hypot(a[0] - z[0], a[1] - z[1]); })) : 0, under: B.strands ? B.strands.reduce((sum, o) => sum + o.pass.filter(q => !q.over).length, 0) : 0 };
    })()`), what = `border ${kind} ${wide} x ${high}`;
    need(`${what}: whole units`, Number.isInteger(got.nx) && Number.isInteger(got.ny) && got.whole < 1e-9 && got.nx > 0, JSON.stringify([got.nx, got.ny, got.whole]));
    need(`${what}: inside its band`, got.out === 0, `${got.out} of ${got.n}`);
    need(`${what}: closed shapes`, got.shapes > 0 && got.flat === 0, `${got.flat} without area`);
    if (kind !== 'vine') need(`${what}: opposite corners match`, got.half === 0, `${got.half} of ${got.n} points`);
    if (kind === 'twist' || kind === 'plait') { need(`${what}: one piece between two crossings`, got.shapes === got.under, `${got.shapes} for ${got.under}`); need(`${what}: strands run round`, got.open < 2, `${got.open}`); }
  }
  for (const medal of run('Object.keys(PNL_SHAPES)')) for (const [wide, high] of [[60, 90], [60, 60], [89, 55], [80, 200]]) {
    const got = run(`(() => {
      const P = Object.assign(ctlDefaults(GX.panel.params), { medal: '${medal}', wide: ${wide}, high: ${high}, csize: 120, msize: 80 }), D = pbdPlan(P, 45), list = [D.medal.outline].concat(D.corners.list.map(q => q.outline), D.hang); let over = 0, out = 0;
      list.forEach((a, i) => { a.forEach(p => { if (Math.abs(p[0]) > D.F[0] + 1e-6 || Math.abs(p[1]) > D.F[1] + 1e-6) out++; }); list.forEach((b, j) => { if (i !== j && a.some(p => mkWind([b], p[0], p[1]) !== 0)) over++; }); });
      const area = Math.abs(mkArea(D.medal.outline)), quarters = D.corners.list.reduce((sum, q) => sum + Math.abs(mkArea(q.outline)), 0); return { over, out, share: quarters / area, part: D.corners.part }; })()`), what = `panel ${medal} ${wide} x ${high}`;
    need(`${what}: nothing overlaps`, got.over === 0 && got.out === 0, JSON.stringify(got));
    near(`${what}: four quarters are one medallion`, got.share / (got.part * got.part), 1, 1e-6);
    open('panel', { medal, wide, high }); draw(what);
  }
  for (const outer of kinds) { open('panel', { outer, inner: outer }); draw(`panel with ${outer}`); }
  for (const st of [0, 1, 2, 3]) { open('panel', {}, st); draw(`panel, step ${st + 1}`); }

  /* ---- a pattern inside another one leaves no trace ---- */
  const trace = `JSON.stringify([state, settingsSnapshot(), linkPayload(), currentGeom && currentGeom.info, PATTERNS.map(p => [p.steps && p.steps.length, p.variations && p.variations.length]), GEN_LOOK, GX_T]).replace(/"saved":"[^"]*"/g, '')`;
  const inside = [['panel', { field: 'P.islamic-periodic-4.8.8', inside: 'G.arabesque', bands: true }], ['panel', { field: 'G.wallpaper', inside: 'P.' + run('PATTERNS[0].id') }], ['panel', { field: 'G.celtic-knots', inside: 'G.maurer-star' }], ['arches', { fill: 'design', design: 'G.arabesque' }]];
  for (const [id, set] of inside) for (const from of ['generators', 'guided']) {
    if (from === 'guided') run(`state.mode = 'guided'; selectPattern(3); rebuildGeometry();`);
    open(id, set); run('PNL.cache.length = 0;');
    const before = run(trace); draw(`${id} with ${JSON.stringify(set)}`); const after = run(trace); let at = 0; while (at < before.length && before[at] === after[at]) at++;
    need(`${id} ${JSON.stringify(set)} from ${from}: no trace`, before === after, `${before.slice(Math.max(0, at - 60), at + 40)} // ${after.slice(Math.max(0, at - 60), at + 40)}`);
    need(`${id} ${JSON.stringify(set)}: the pattern is there`, run('PNL.cache.length > 0 && PNL.cache.every(e => e.cap && e.cap.ops.length > 0)'));
  }
  const lists = run('PNL.lists.map(l => l.length)'); need('the lists are filled', lists.length >= 3 && lists.every(n => n > 60), lists.join());
  need('no panel in a panel', run("PNL.lists.every(l => !l.some(o => o[0] === 'G.panel' || o[0] === 'G.arches'))"));

  /* ---- links ---- */
  const back = id => run(`(() => { const want = JSON.stringify(gxParams('${id}')), link = '#a=' + shareLink().split('#a=')[1]; state.generators.ext['${id}'] = ctlDefaults(GX['${id}'].params); openLinkSettings(link); return JSON.stringify(gxParams('${id}')) === want; })()`);
  open('wallpaper', { cell: 25 });
  open('panel', { outer: 'key2', wide: 80, medal: 'star', field: 'G.wallpaper' }); run(`state.generators.ext.panel.fieldSet = pnlTake('G.wallpaper');`);
  need('own settings of the field are taken', run('JSON.stringify(state.generators.ext.panel.fieldSet)').includes('"cell":25'), run('JSON.stringify(state.generators.ext.panel.fieldSet)')); need('a link brings the panel back', back('panel'));
  open('arches', { kind: 'ogee', bays: 2 }); need('a link brings the arch back', back('arches')); open('arabesque', { layout: 'corner', seed: 9 }); need('a link brings the arabesque back', back('arabesque'));

  /* ---- the same settings give the same drawing ---- */
  for (const [id, set] of [['arabesque', { weave: true }], ['panel', {}], ['arches', {}]]) {
    open(id, set); need(`${id}: the same drawing twice`, run(`(() => { const one = () => { const rec = new VectorRecorder(); Object.keys(GEN_CACHE).forEach(k => { delete GEN_CACHE[k]; }); PNL.cache.length = 0; drawScene(rec, 900, 700, { forExport: true }); return JSON.stringify(rec.ops); }; return one() === one(); })()`));
  }
  run(`['panel', 'arches', 'arabesque', 'wallpaper'].forEach(id => { state.generators.ext[id] = ctlDefaults(GX[id].params); }); PNL.cache.length = 0;`);
  print(`panel: ${run('Object.keys(ARX).length')} arches, ${sets.length} arabesques, ${kinds.length} borders and ${inside.length} panels with patterns inside checked; slowest ${time.what} (${time.slow} ms)`);
};
