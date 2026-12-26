// Curved strapwork and regional styles (src/js/v11-gen-styles.js): smooth lines, closed shapes, colours, repeats, limits, links
module.exports = ({ run, need, near, print }) => {
  const tilings = run('CST.TILINGS.map(t => t[0])'), ids = ['curved-strapwork', 'regional-styles'];
  const show = (id, set) => run(`state.mode = 'generators'; state.inkColor = '#1c1917'; state.illumination = 'none'; state.tileCount = 1; state.generators.activeId = ${JSON.stringify(id)}; state.generators.stepIndex = 4; state.generators.ext[${JSON.stringify(id)}] = Object.assign(ctlDefaults(GX[${JSON.stringify(id)}].params), ${JSON.stringify(set || {})});`);
  const big = { '3.12.12': 10, '4.6.12': 8, x10: 9, x12: 9, x16: 7 }, edgeOf = t => big[t] || 13;
  const full = { cStar: 'blue', cStar2: 'red', cPetal: 'gold', cSmall: 'green', cGap: 'cream', cGap2: 'sand', cBack: 'none' };

  /* ---- 1. the lines: they leave every edge at the contact angle, and run on without a break or a bend ---- */
  let joints = 0;
  run(`globalThis.__cstSmooth = P => {
    P = Object.assign(ctlDefaults(GX['curved-strapwork'].params), P);
    const F = CST.cstField(P, 45, 45), out = { angle: 0, gap: 0, bend: 0, joints: 0, open: 0, given: F.angle, unpaired: 0 }, deg = r => r / DEG;
    F.protos.forEach(pr => {
      const used = {};
      pr.strands.forEach(st => [['from', 0], ['to', 1]].forEach(([k, last]) => {
        const s = last ? st.segs[st.segs.length - 1] : st.segs[0], p = pr.pts[st[k].e], q = pr.pts[(st[k].e + 1) % pr.n], d = last ? CST.endDir(s).map(v => -v) : CST.startDir(s), w = Math.atan2(q[1] - p[1], q[0] - p[0]);
        let a = deg(Math.atan2(d[1], d[0]) - w); a = ((a % 360) + 360) % 360; if (st[k].side === 'P') a = 180 - a;
        out.angle = Math.max(out.angle, Math.abs(a - F.angle)); const key = st[k].e + st[k].side; if (used[key]) out.unpaired++; used[key] = 1;
      }));
      if (Object.keys(used).length !== 2 * pr.n) out.unpaired++;
    });
    const mids = new Set(); const id = p => Math.round(p[0] * 20) + ',' + Math.round(p[1] * 20);
    F.tiles.forEach(t => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length], x = Math.round((p[0] + q[0]) * 10), y = Math.round((p[1] + q[1]) * 10); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) mids.add((x + a) + ',' + (y + b)); }));
    F.chains.forEach(ch => ch.segs.forEach((s, i) => {
      if (!i && !ch.closed) return; const r = ch.segs[(i + ch.segs.length - 1) % ch.segs.length];
      out.gap = Math.max(out.gap, Math.hypot(r[6] - s[0], r[7] - s[1]));
      if (mids.has(id(s))) { const u = CST.endDir(r), v = CST.startDir(s); out.joints++; out.bend = Math.max(out.bend, deg(Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])))); }
    }));
    return out;
  };`);
  for (const tiling of tilings) for (const set of [{ bend: 0, angle: 60, motif: 'star' }, { bend: -60, angle: 50, motif: 'rosette' }, { bend: 70, angle: 65, motif: 'deep', depth: 3, ends: 'round' }, { bend: -30, angle: 55, motif: 'star', ends: 'loop', round: 70 }, { bend: 45, angle: 58, mix: 'large' }, { bend: 45, angle: 58, mix: 'turns', motif: 'star' }]) {
    const got = run(`__cstSmooth(${JSON.stringify(Object.assign({ tiling, edge: edgeOf(tiling) }, set))})`), what = `${tiling} ${JSON.stringify(set)}`;
    joints += got.joints;
    near(what + ', angle at the edges', got.angle, 0, 0.05); near(what + ', lines join', got.gap, 0, 0.01); near(what + ', no bend at an edge', got.bend, 0, 0.1);
    need(what + ', two lines at every edge', got.unpaired === 0, `${got.unpaired} edges`); need(what + ', joints found', got.joints > 10, got.joints);
  }

  /* ---- 2. closed shapes: the pieces together fill the frame, and each has a colour ---- */
  const pieces = (what, id, set, minCol) => {
    show(id, set);
    const got = run(`(() => { const cap = makeCapture(), P = gxParams('${id}'), f = CST.frameOf(P, 45), faces = makeFaces(cap.lines, { fills: cap.fills, minArea: 0 }); if (faces.tooMany) return { many: faces.count };
      const area = pts => Math.abs(mkArea(pts)), want = f.round ? Math.PI * 45 * 45 : area(f.outer); return { sum: faces.reduce((s, o) => s + o.area, 0), want, count: faces.length, bare: faces.filter(o => !o.col && o.area > 0.6).length, box: cap.box, worst: Math.max(...f.outer.flat().map(Math.abs)) }; })()`);
    if (got.many) { need(what + ', pieces', false, `${got.many}: too many`); return; }
    near(what + ', the pieces fill the frame', got.sum / got.want, 1, 0.004); need(what + ', pieces', got.count > 8, got.count);
    if (minCol) need(what + ', every piece has a colour', got.bare === 0, `${got.bare} of ${got.count} without`);
    need(what + ', nothing outside the frame', got.box.x0 > -got.worst - 0.05 && got.box.x1 < got.worst + 0.05 && got.box.y0 > -got.worst - 0.05 && got.box.y1 < got.worst + 0.05, JSON.stringify(got.box));
  };
  for (const tiling of tilings) {
    const base = Object.assign({ tiling, edge: edgeOf(tiling) }, full, tiling === 'ros' ? { cBack: 'white' } : {});
    pieces(tiling + ', curved', 'curved-strapwork', Object.assign({}, base, { bend: -50, angle: 50 }), true);
    pieces(tiling + ', double line', 'curved-strapwork', Object.assign({}, base, { bend: 25, angle: 58, band: 1.6, motif: 'star', shape: 'square' }), true);
    pieces(tiling + ', loops', 'curved-strapwork', Object.assign({}, base, { bend: -30, angle: 55, ends: 'loop', motif: 'star' }), true);
  }
  for (const shape of ['circle', 'square', 'eight', 'six', 'panel', 'wide', 'arch']) for (const border of ['line', 'band', 'diamonds', 'zigzag', 'steps', 'checks']) pieces(`${shape}, ${border}`, 'regional-styles', { shape, border, bw: 5, cSpan: 'blue', cEdge: 'sand', cEdge2: 'brick' }, true);

  /* ---- 3. the designs ---- */
  const rows = run(`GX['regional-styles'].params.filter(p => p.t === 'presets' && p.label !== 'Colours').map(p => [p.label, p.tip, p.presets])`), own = run(`GX['regional-styles'].params.filter(p => p.t !== 'presets' && p.k[0] !== '_').map(p => p.k)`);
  need('six regions', rows.map(r => r[0]).join() === 'Moroccan,Andalusian,Persian,Mamluk,Ottoman,Mughal', rows.map(r => r[0]).join());
  let slow = [0, '']; const seen = new Set();
  for (const [name, tip, list] of rows) {
    need(name + ', three to five designs', list.length >= 3 && list.length <= 5, list.length); need(name + ', in the manner of', /^In the manner of /.test(tip));
    for (const pr of list) {
      need(`${name}, ${pr.label}: sets everything`, own.every(k => k in pr.set), own.filter(k => !(k in pr.set)).join()); seen.add(JSON.stringify(Object.assign({}, pr.set, { design: '' })));
      const from = Date.now(); show('regional-styles', pr.set); run(`GEN_CACHE.cst = null; renderGeneratorsLab(new VectorRecorder(), 0, 0, 4)`); const ms = Date.now() - from; if (ms > slow[0]) slow = [ms, pr.label];
      pieces(`${name}, ${pr.label}`, 'regional-styles', pr.set, true);
      need(`${name}, ${pr.label}: its text`, run('GEN_CACHE.gxNote') === tip, run('GEN_CACHE.gxNote'));
    }
  }
  need('no two designs are the same', seen.size === rows.reduce((n, r) => n + r[2].length, 0));
  for (const pr of run(`GX['curved-strapwork'].params.find(p => p.label === 'Ready designs').presets`)) pieces('curved, ' + pr.label, 'curved-strapwork', pr.set, pr.label !== 'Large rosette');

  /* ---- 4. repeats: the tile of the Make window fits its own copies; a rosette has no repeat ---- */
  const tool = run('({ mtRepeat, mtPlan, mtCheck })'), std = run('ctlDefaults(MT_SETTINGS(true, false))');
  for (const tiling of tilings) for (const set of [{ bend: -50, angle: 50, mid: 'far' }, { bend: 20, band: 1.2, motif: 'star', angle: 58, turn: 17, mix: 'turns', _s: 80, _t: 12 }]) {
    show('curved-strapwork', Object.assign({ tiling, edge: edgeOf(tiling), shape: 'arch', border: 'diamonds' }, full, set));
    if (tiling === 'ros') { need('ros claims no repeat', tool.mtRepeat() === null); continue; }
    const plan = tool.mtPlan(Object.assign({}, std, { way: 'own' })), check = plan.why ? null : tool.mtCheck(plan);
    need(`repeat ${tiling} ${JSON.stringify(set)}`, !!check && check.ok, plan.why || JSON.stringify(check && [check.sides, check.ends]).slice(0, 160));
  }

  /* ---- 5. limits: the heaviest settings, the same drawing twice, and a link that brings all of it back ---- */
  for (const [what, set] of [['smallest triangles', { tiling: '3.3.3.3.3.3', edge: 5, shape: 'square', ends: 'loop', band: 2 }], ['smallest dodecagons', { tiling: '4.6.12', edge: 5, shape: 'square', inner: 4, small: true, band: 1 }], ['smallest kites', { tiling: 'd:3.4.6.4', edge: 5, shape: 'square', ends: 'loop' }], ['24 points', { tiling: 'ros', points: 24, inner: 4, ends: 'loop' }]]) {
    show('curved-strapwork', Object.assign({}, full, set)); const from = Date.now(), one = run(`(() => { GEN_CACHE.cst = null; const r = new VectorRecorder(); renderGeneratorsLab(r, 0, 0, 4); return JSON.stringify(r.ops); })()`), ms = Date.now() - from; if (ms > slow[0]) slow = [ms, what];
    need(`${what}: under 2 seconds`, ms < 2000, ms + ' ms'); need(`${what}: twice the same`, one === run(`(() => { GEN_CACHE.cst = null; const r = new VectorRecorder(); renderGeneratorsLab(r, 0, 0, 4); return JSON.stringify(r.ops); })()`)); need(`${what}: numbers`, !/null|NaN/.test(one.replace(/"\w+":null/g, '')));
  }
  for (const id of ids) {
    show(id, { tiling: 'x16', bend: -37, ends: 'loop', round: 61, band: 1.3, cStar: 'plum', shape: 'arch', border: 'checks', design: 'pe2', turn: 11.5 });
    const back = run(`(() => { const was = JSON.stringify(gxParams('${id}')), link = '#a=' + shareLink().split('#a=')[1]; state.generators.ext['${id}'] = ctlDefaults(GX['${id}'].params); openLinkSettings(link); return [was, JSON.stringify(gxParams('${id}')), state.generators.activeId]; })()`);
    need(id + ': a link brings everything back', JSON.stringify(Object.entries(JSON.parse(back[0])).sort()) === JSON.stringify(Object.entries(JSON.parse(back[1])).sort()) && back[2] === id, back[1].slice(0, 200));
    need(id + ' stands with the star patterns', run(`libList(true).concat().length >= 0 && LIB.byKey.get('G.${id}').group.name`) === 'Star patterns on tilings');
  }
  print(`styles: ${tilings.length} tilings, ${joints} places where a line passes an edge, ${rows.reduce((n, r) => n + r[2].length, 0)} regional designs; slowest drawing ${slow[0]} ms (${slow[1]})`);
};
