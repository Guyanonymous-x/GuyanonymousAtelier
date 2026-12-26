// Rosette Designer and Mixed Stars (src/js/v11-gen-rosette.js): lines that meet, closed pieces, symmetry, nets that repeat, the stated deviation
module.exports = ({ run, need, near, print }) => {
  const TAU = 2 * Math.PI, dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const toLine = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return dist(p, [a[0] + dx * t, a[1] + dy * t]); };
  const pieces = lines => lines.flatMap(l => l.slice(1).map((q, i) => [l[i], q]));
  // the largest distance from an end of a line to the nearest other line; ok(p): ends that count
  const loose = (lines, ok) => {
    let worst = 0;
    const segs = lines.map(l => pieces([l]));
    lines.forEach((l, i) => { if (dist(l[0], l[l.length - 1]) < 1e-9) return; [l[0], l[l.length - 1]].forEach(p => { if (ok && !ok(p)) return; let d = Infinity; segs.forEach((list, j) => { if (j !== i) list.forEach(([a, b]) => { d = Math.min(d, toLine(p, a, b)); }); }); worst = Math.max(worst, d); }); });
    return worst;
  };
  const plain = "state.fx && Object.keys(state.fx).forEach(id => { state.fx[id].on = false; }); state.tileCount = 1; state.illumination = 'none';";
  const open = (id, set) => run(`${plain} state.mode = 'generators'; state.generators.activeId = '${id}'; state.generators.stepIndex = 4; state.generators.ext['${id}'] = Object.assign(ctlDefaults(GX['${id}'].params), ${JSON.stringify(set || {})});`);
  const faces = () => run(`(() => { const cap = makeCapture(), F = makeFaces(cap.lines, { fills: cap.fills }); return F.tooMany ? null : F.map(f => ({ area: f.area, pts: f.pts, centre: f.centre, holes: (f.holes || []).length })); })()`);
  const note = () => run(`(() => { const rec = new VectorRecorder(); renderGeneratorsLab(rec, 0, 0, 3); return GEN_CACHE.gxNote; })()`);

  /* ---- which circles compass and ruler can divide ---- */
  const can = n => { while (n % 2 === 0) n /= 2; for (const prime of [3, 5, 17]) if (n % prime === 0) n /= prime; return n === 1; };
  need('numbers for compass and ruler', run('GX.rosette.exact.join()') === Array.from({ length: 28 }, (_, i) => i + 5).filter(can).join());
  open('rosette', { n: 9 }); need('9 points: the note says no', /cannot be divided exactly/.test(note())); open('rosette', { n: 17 }); need('17 points: the note says yes', /can be divided exactly/.test(note()));

  /* ---- the rosette: every line ends on another, the right number of closed pieces, the full symmetry ---- */
  const one = set => run(`(() => { const P = Object.assign(ctlDefaults(GX.rosette.params), ${JSON.stringify(set)}), D = GX.rosette, G = D.roGeo(P), o = D.roPut(G, P, 45, 0, 0, 0); return { G, lines: [o.star.concat([o.star[0]])].concat(o.cross, o.petals.map(p => p.line), o.kites.map(q => q.line), o.outer), reach: G.reach }; })()`);
  let shapes = 0;
  const shapesOf = [{}, { sides: 'free', wide: 60 }, { sides: 'free', wide: 300 }, { tip: 'blunt', blunt: 60 }, { star: 'cross', starK: 3 }, { star: 'flat' }, { rings: 2 }, { rings: 3, tip: 'blunt', sides: 'free', wide: 150 }, { outer: 'star', sh: 88 }, { outer: 'star', sh: 88, tip: 'blunt', blunt: 25 }, { outer: 'open' }, { len: 15, core: 75, sh: 15 }, { len: 85, core: 10, sh: 92, depth: 90 }];
  for (let n = 5; n <= 32; n++) for (const extra of shapesOf) {
    const set = Object.assign({ n }, extra), what = 'rosette ' + JSON.stringify(set), o = one(set), G = o.G; shapes++;
    if (loose(o.lines) > 1e-7) need(what + ': every line ends on another', false, loose(o.lines));
    // turned by one petal and mirrored it is the same drawing
    const key = p => p.map(v => Math.round(v * 1e4) / 1e4 + 0).join(), ends = new Set(o.lines.flat().map(key)), turn = TAU / n, co = Math.cos(turn), si = Math.sin(turn);
    const has = q => ends.has(key(q)) || o.lines.flat().some(p => dist(p, q) < 2e-4);
    const step = Math.max(1, Math.floor(o.lines.flat().length / 40));
    o.lines.flat().filter((p, i) => i % step === 0).forEach(p => { if (!has([p[0] * co - p[1] * si, p[0] * si + p[1] * co]) || !has([p[0], -p[1]])) need(what + ': symmetry', false, 'a corner without its image'); });
    G.rings.forEach((r, j) => {
      const across = Math.atan2(r.S[1], r.S[0]); if (across > Math.PI / n + 1e-9) need(what + ': petals do not overlap', false, `ring ${j + 1}`);
      if (Math.hypot(...r.X) < Math.hypot(...r.A) - 1e-9) need(what + ': the kites close outside the star points', false, `ring ${j + 1}`);
      if (Math.abs(Math.atan2(r.X[1], r.X[0]) - Math.PI / n) > 1e-9) need(what + ': kites close half-way', false, `ring ${j + 1}`);
    });
  }
  need('rosettes drawn and checked', shapes === 28 * shapesOf.length);
  const counts = [[{ n: 12 }, 1 + 12 + 12], [{ n: 7 }, 1 + 7 + 7], [{ n: 5, outer: 'open' }, 1 + 5], [{ n: 16, rings: 2 }, 1 + 4 * 16], [{ n: 9, outer: 'star', sh: 88 }, 1 + 9 * 3], [{ n: 11, star: 'cross', starK: 3 }, 1 + 22 + 22], [{ n: 12, star: 'cross', starK: 4 }, 1 + 36 + 24], [{ n: 32 }, 1 + 64], [{ n: 10, tip: 'blunt', outer: 'star', sh: 88, blunt: 25 }, 1 + 10 * 4]];
  for (const [set, want] of counts) { open('rosette', Object.assign({ frame: 'none' }, set)); const F = faces(); need(`closed pieces ${JSON.stringify(set)}`, F && F.length === want, `${F && F.length}, should be ${want}`); }
  // the frames: nothing outside, and the pieces next to the frame are closed as well
  for (const [frame, n] of [['circle', 12], ['poly', 7], ['poly', 12], ['square', 9], ['square', 16], ['square', 24]]) for (const extra of [{}, { line2: 3 }, { outer: 'star', sh: 85 }]) {
    open('rosette', Object.assign({ frame, n }, extra)); const R = run('state.baseRadiusMM || 45'), cap = run('(() => { const c = makeCapture(); return c.box; })()');
    need(`frame ${frame} ${n} ${JSON.stringify(extra)}: within the size`, Math.max(-cap.x0, cap.x1, -cap.y0, cap.y1) < R + 0.01, JSON.stringify(cap));
    if (frame === 'square') { const F = faces(), quarters = 4 * Math.max(8, Math.min(24, 4 * Math.round(n / 4))) / 4, inner = 1 + 2 * n + (extra.outer && run(`GX.rosette.roGeo(gxParams('rosette')).outer`) === 'star' ? n : 0); need(`square ${n} ${JSON.stringify(extra)}: corner pieces closed`, F && F.length >= inner + 4 + quarters + quarters - 4, `${F && F.length} pieces`); }
  }

  /* ---- the rosette in a net ---- */
  let nets = 0;
  for (const [net, by] of [['square', 4], ['hex', 6], ['tri', 3]]) for (let n = 5; n <= 32; n++) for (const extra of [{}, { rings: 2 }, { sh: 80 }, { tip: 'blunt' }, { sides: 'free', wide: 60 }]) {
    const set = Object.assign({ n, net }, extra), what = 'net ' + JSON.stringify(set); open('rosette', set);
    const rep = run(`(() => { const D = GX.rosette, q = D.repeat(gxParams('rosette'), 45); return q && { T1: q.T1, T2: q.T2 }; })()`);
    if ((n % by === 0) !== !!rep) need(what + ': allowed when the number fits', false, String(!!rep));
    if (!rep) { if (!extra.sh && !extra.rings && !extra.tip && !extra.sides) need(what + ': the note says why not', /net needs a number of points/.test(note())); continue; }
    nets++;
    const o = run(`(() => { const D = GX.rosette, P = gxParams('rosette'), G = Object.assign({}, D.roGeo(P), { outer: 'close' }), N = D.roNet(P, G), out = [], tips = [];
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const x = i * N.lat.T1[0] + j * N.lat.T2[0], y = i * N.lat.T1[1] + j * N.lat.T2[1]; N.lat.sites.forEach((s, si) => { const q = D.roPut(G, P, N.k, s[2], s[0] + x, s[1] + y); out.push(q.star.concat([q.star[0]]), ...q.cross, ...q.petals.map(p => p.line), ...q.kites.map(p => p.line)); q.tips.forEach(t => tips.push({ T: t.T, S: t.S, at: [i, j, si] })); }); N.gaps.forEach(g => g.lines.forEach(l => out.push(l.map(p => [p[0] + x, p[1] + y])))); }
      return { lines: out, tips, left: N.left, size: P.size }; })()`);
    // tips of neighbours meet, and a petal line runs straight on into the next petal
    const mine = o.tips.filter(t => t.at.join() === '0,0,0'); let met = 0, bend = 0;
    mine.forEach(t => o.tips.forEach(q => { if (q.at.join() === '0,0,0' || dist(t.T[0], q.T[1]) > 1e-6) return; met++; if (!extra.tip) { const a = Math.atan2(t.T[0][1] - t.S[0][1], t.T[0][0] - t.S[0][0]), hits = q.S.map(s => Math.abs(Math.atan2(Math.sin(Math.atan2(s[1] - q.T[0][1], s[0] - q.T[0][0]) - a), Math.cos(Math.atan2(s[1] - q.T[0][1], s[0] - q.T[0][0]) - a)))); bend = Math.max(bend, Math.min(...hits)); } }));
    if (met !== by || bend > 1e-7) need(what + ': tips meet and lines go straight on', false, `${met} tips met, bend ${bend}`);
    const away = loose(o.lines, p => Math.hypot(p[0], p[1]) < o.size * 0.75); if (away > 1e-6) need(what + ': every line ends on another', false, away);
    if (o.left && !extra.tip && !extra.sides && !extra.sh) need(what + ': every petal line finds a partner', false, o.left + ' left');
  }
  need('nets drawn and checked', nets === (7 + 5 + 9) * 5, String(nets));

  /* ---- handles ---- */
  for (const set of [{}, { n: 7, rings: 2 }, { n: 12, net: 'hex' }, { n: 9, frame: 'poly', _s: 120 }, { sides: 'free', wide: 120 }]) {
    open('rosette', set);
    for (const id of ['tip', 'sh', 'core', 'v']) {
      const r = run(`(() => { const D = GX.rosette.pointer, P = gxParams('rosette'), s = D.spots(P).find(q => q.id === '${id}'), p = [s.p[0] * 0.93 + (${id === 'sh'} ? 0.6 : 0), s.p[1] * 0.93], set = D.drag('${id}', p, P), Q = Object.assign({}, P, set), t = D.spots(Q).find(q => q.id === '${id}'); return { was: s.p, want: p, got: t.p, set }; })()`);
      // each value has whole steps, so the handle comes within a millimetre or so; the star point stays on its half-way line
      const gap = id === 'core' ? Math.abs(Math.hypot(...r.got) - Math.hypot(...r.want)) : dist(r.got, r.want);
      need(`handle ${id} ${JSON.stringify(set)}`, gap < 1.2 && gap < dist(r.was, r.want), `${gap.toFixed(2)} mm off, ${JSON.stringify(r.set)}`);
    }
  }
  open('rosette', {});
  const pulled = run(`(() => { const D = GX.rosette.pointer, s = D.spots(gxParams('rosette')).find(q => q.id === 'tip'); const took = D.down(s.p, gxParams('rosette'), {}); D.move([s.p[0] * 0.8, s.p[1] * 0.8], gxParams('rosette'), {}); D.up(); const off = D.down([30, 41], gxParams('rosette'), {}); D.up(); return [took, off, gxParams('rosette').len]; })()`);
  need('dragging the tip changes the length', pulled[0] === true && pulled[1] === false && Math.abs(pulled[2] - 42) <= 1, JSON.stringify(pulled));

  /* ---- mixed stars: the nets ---- */
  const D = "GX['mixed-stars']", names = run(`${D}.nets`), said = Object.fromEntries(run(`${D}.params[0].opts`));
  need('a choice for every net', names.slice().sort().join() === Object.keys(said).sort().join());
  let mostOff = 0;
  for (const name of names) {
    const N = run(`(() => { const m = ${D}.mixNet('${name}'); return { T1: m.T1, T2: m.T2, tiles: m.tiles, off: m.off, open: m.open, spare: m.spare, touch: m.touch }; })()`), what = 'net ' + name, [nA, nB] = name.split('-').map(Number);
    need(what + ': every side has a neighbour', N.open === 0, N.open); near(what + ': no gap and no overlap in area', N.spare, 0, 1e-6);
    need(what + ': both stars are there', N.tiles.some(t => t.kind === 0 && t.pts.length === nA) && N.tiles.some(t => t.kind === 1 && t.pts.length === nB) && N.tiles.every(t => t.kind === 2 || t.pts.length === (t.kind ? nB : nA)));
    // measured here once more: angles of the corners, and the stars regular in sides and angles
    let off = 0, star = 0;
    N.tiles.forEach(t => { const m = t.pts.length, reg = 180 - 360 / m, len = t.pts.map((p, i) => dist(p, t.pts[(i + 1) % m])); t.pts.forEach((p, i) => { const a = t.pts[(i + m - 1) % m], b = t.pts[(i + 1) % m], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], x = Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 360 / TAU; if (t.kind === 2) off = Math.max(off, Math.abs(x - reg)); else star = Math.max(star, Math.abs(x - reg), 100 * (Math.max(...len) / Math.min(...len) - 1)); }); });
    near(what + ': the stars are exact', star, 0, 1e-3); near(what + ': the stated deviation', N.off, off, 1e-6); mostOff = Math.max(mostOff, off);
    const label = /up to ([\d.]+)°/.exec(said[name]); need(what + ': the label tells the same', label ? Math.abs(+label[1] - off) <= 0.051 : off < 0.005 && /exact/.test(said[name]), `${said[name]}, measured ${off.toFixed(3)}`);
    // lines: two from every middle, straight on, for equal and for different angles, over the whole range
    for (const set of [{}, { angA: 54, angB: 54, angC: 54 }, { angA: 80, angB: 80, angC: 80 }, { angA: 70, angB: 60, angC: 66 }, { angA: 54, angB: 80, angC: 58 }, { inner: 'star', split: 12 }, { inner: 'cross', go: 6 }, { inner: 'cross', go: 3, split: 5 }, { sh: 90, depth: 85, split: 20 }]) {
      const o = run(`(() => { const P0 = Object.assign(ctlDefaults(${D}.params), ${JSON.stringify(Object.assign({ pair: name }, set))}), N = ${D}.mixNet('${name}'), P = ${D}.mixAngles(P0, N), out = []; let missed = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) N.tiles.forEach((t, ti) => { const m = ${D}.mixTile(t, 40, 40 * (i * N.T1[0] + j * N.T2[0]), 40 * (i * N.T1[1] + j * N.T2[1]), P); out.push({ mid: !i && !j, pts: m.pts, lines: m.lines }); if (!i && !j) missed += m.missed; }); return { out, missed }; })()`);
      const tag = `${what} ${JSON.stringify(set)}`, lines = o.out.flatMap(t => t.lines), inner = o.out.filter(t => t.mid), corner = inner.flatMap(t => t.pts), ok = p => corner.some(q => dist(p, q) < 12);
      const mine = inner.flatMap(t => t.lines.flatMap(l => [l[0], l[l.length - 1]])); let worst = 0;
      const segs = pieces(lines); mine.forEach(p => { const hits = segs.filter(([a, b]) => toLine(p, a, b) < 1e-5).length; if (hits < 2) worst++; });
      if (worst || !ok) need(tag + ': all lines meet', false, `${worst} loose ends`);
      if (o.missed) need(tag + ': every line meets its partner inside the polygon', false, o.missed + ' missed');
      if (!set.split) {
        // straight on at the middle of a side
        let bend = 0; const starts = lines.map(l => [l[0], l[1]]).concat(lines.map(l => [l[l.length - 1], l[l.length - 2]]));
        inner.forEach(t => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dirs = starts.filter(s => dist(s[0], m) < 1e-5).map(s => Math.atan2(s[1][1] - m[1], s[1][0] - m[0])); if (dirs.length !== 4) { bend = 9; return; } dirs.forEach(a => { bend = Math.max(bend, Math.min(...dirs.map(b => Math.abs(Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) - Math.PI)))); }); }));
        if (bend > 1e-5) need(tag + ': lines go straight on over every side', false, bend);
      }
    }
    // closed pieces in the finished drawing: one star for each polygon and one piece round each corner of the net; petals and kites in a rosette
    const cell = 34, V = N.tiles.reduce((s, t) => s + t.pts.length, 0) / 3, det = N.T1[0] * N.T2[1] - N.T1[1] * N.T2[0];
    for (const inside of ['star', 'rose']) {
      open('mixed-stars', { pair: name, cell, inner: inside, frame: false, shape: 'square' });
      const F = run(`(() => { const was = state.baseRadiusMM; state.baseRadiusMM = 45; const cap = makeCapture(), out = makeFaces(cap.lines, {}); state.baseRadiusMM = was; return out.tooMany ? null : out.map(f => (() => { let a = 0, x = 0, y = 0; f.pts.forEach((p, i) => { const q = f.pts[(i + 1) % f.pts.length], w = p[0] * q[1] - q[0] * p[1]; a += w; x += (p[0] + q[0]) * w; y += (p[1] + q[1]) * w; }); return { c: [x / a / 3, y / a / 3] }; })()); })()`);
      const want = N.tiles.length + V + (inside === 'rose' ? N.tiles.reduce((s, t) => s + (t.kind < 2 ? 2 * t.pts.length : 0), 0) : 0);
      const parts = p => [(p[0] * N.T2[1] - p[1] * N.T2[0]) / det / cell, (N.T1[0] * p[1] - N.T1[1] * p[0]) / det / cell];
      // more places for the cell: the count must be the same wherever it is put
      const got = [[0.0137, 0.0271], [0.111, -0.0673], [-0.087, 0.149]].map(([a, b]) => (F || []).filter(f => { const u = parts(f.c); return u[0] >= a - 0.5 && u[0] < a + 0.5 && u[1] >= b - 0.5 && u[1] < b + 0.5; }).length);
      need(`${what} ${inside}: closed pieces in one repeat`, got.every(g => g === want), `${got}, should be ${want}`);
    }
  }
  open('mixed-stars', { pair: '12-9' }); need('the note tells the deviation', /up to 8\.1° off/.test(note()), note()); open('mixed-stars', { pair: '12-6' }); need('the exact net says so', /^Exact/.test(note()), note());

  /* ---- repeats: the drawing moved by T1 or T2 is itself ---- */
  const same = (id, set) => {
    open(id, set);
    const r = run(`(() => { const D = GX['${id}'], q = D.repeat(gxParams('${id}'), 45), was = state.baseRadiusMM; const f = q.field(110); Object.assign(state.generators.ext['${id}'], { frame: false }, f.set); state.baseRadiusMM = f.R; const cap = makeCapture(); state.baseRadiusMM = was; const segs = []; cap.lines.forEach(l => { for (let i = 1; i < l.pts.length; i++) segs.push([(l.pts[i - 1][0] + l.pts[i][0]) / 2, (l.pts[i - 1][1] + l.pts[i][1]) / 2]); }); return { T1: q.T1, T2: q.T2, segs }; })()`);
    const grid = new Map(), cellOf = p => [Math.round(p[0] * 10), Math.round(p[1] * 10)]; r.segs.forEach(p => { const k = cellOf(p).join(); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); });
    let lost = 0, tried = 0;
    r.segs.filter(p => Math.hypot(...p) < 30).forEach(p => [r.T1, r.T2].forEach(t => { if (Math.hypot(...t) > 70) return; const q = [p[0] + t[0], p[1] + t[1]], [x, y] = cellOf(q); tried++; let hit = false; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if ((grid.get([x + i, y + j].join()) || []).some(s => dist(s, q) < 0.02)) hit = true; if (!hit) lost++; }));
    need(`repeat ${id} ${JSON.stringify(set)}`, tried > 50 && !lost, `${lost} of ${tried} lines not found again`);
  };
  names.forEach(pair => { same('mixed-stars', { pair, cell: 40 }); same('mixed-stars', { pair, cell: 30, inner: 'cross', mid: 'B', split: 8 }); });
  for (const [net, n] of [['square', 8], ['square', 12], ['hex', 12], ['hex', 18], ['tri', 9], ['tri', 12]]) same('rosette', { net, n });
  // the Make window cuts a tile by this repeat
  open('mixed-stars', { pair: '10-8', cell: 30 }); need('the Make window finds the repeat', run('!!mtRepeat()'));

  /* ---- a link brings everything back; the library shows both ---- */
  for (const [id, set] of [['rosette', { n: 17, len: 51, core: 33, sides: 'free', wide: 144, tip: 'blunt', blunt: 33, net: 'hex', rings: 2, line2: 2 }], ['mixed-stars', { pair: '24-12', angA: 61.5, angB: 72, angC: 58, inner: 'cross', go: 5, cell: 77, mid: 'C', frame: false }]]) {
    open(id, set);
    const back = run(`(() => { const link = '#a=' + shareLink().split('#a=')[1]; state.generators.ext['${id}'] = ctlDefaults(GX['${id}'].params); openLinkSettings(link); return gxParams('${id}'); })()`);
    need(`link ${id}`, Object.keys(set).every(k => back[k] === set[k]), JSON.stringify(back));
    need(`library ${id}`, run(`(() => { state.lib.q = GX['${id}'].name; const it = libList(true).find(x => x.key === 'G.${id}'); state.lib.q = ''; return it && it.group.name; })()`) === (id === 'rosette' ? 'Rosettes, by number of points' : 'Star patterns on tilings'));
    need(`tips ${id}`, run(`GX['${id}'].params.every(p => p.tip && p.tip.length <= 190)`));
  }
  run("state.generators.ext.rosette = ctlDefaults(GX.rosette.params); state.generators.ext['mixed-stars'] = ctlDefaults(GX['mixed-stars'].params); state.mode = 'guided';");
  print(`rosette: ${shapes} rosettes, ${nets} rosette nets, ${names.length} nets of mixed stars (small polygons up to ${mostOff.toFixed(1)}° off)`);
};
