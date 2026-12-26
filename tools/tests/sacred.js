// V11: Flower of Life builder, Mandala builder (src/js/v11-gen-sacred.js) and the proportion overlay (src/js/v11-ui-sacred.js)
const path = require('path');
module.exports = ({ run, need, near, print }) => {
  run(`FX.stages.forEach(s => { state.fx[s.id].on = false; }); state.viewW = 900; state.viewH = 600; state.tileCount = 1; state.mode = 'generators';
    globalThis.__gen = (id, over) => { state.mode = 'generators'; state.generators.activeId = id; state.generators.stepIndex = 4; state.generators.ext[id] = Object.assign(ctlDefaults(GX[id].params), over || {}); };
    globalThis.__area = pts => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(a / 2); };`);

  /* ================= the flower ================= */
  for (let n = 1; n <= 7; n++) {
    const N = n + 1, r = run(`(() => { const o = sacFlower.net(${n}, 'complete', 'all'); return { petals: o.petals.length, areas: o.areas.length, circles: o.runs.filter(x => x[2] === 6).length, arcs: o.runs.filter(x => x[2] < 6).reduce((s, x) => s + x[2], 0) }; })()`);
    need(`flower, ${n} rings: petals`, r.petals === 9 * N * N + 3 * N, r.petals); need(`flower, ${n} rings: areas`, r.areas === 6 * N * N, r.areas); need(`flower, ${n} rings: circles`, r.circles === 3 * n * (n + 1) + 1, r.circles);
  }
  // every figure rests on true crossings: measured in the finished drawing, not in the numbers it was made from
  const figs = run('Object.keys(sacFlower.FIGS)');
  let rested = 0;
  for (const id of figs) for (const [edge, show] of [['complete', 'all'], ['complete', 'rosettes'], ['circles', 'all'], ['border', 'all']]) {
    const least = run(`sacFlower.ringsFor('${id}', 0, '${edge}', '${show}')`);
    need(`figure ${id}, ${edge}, ${show}: fits within 7 rings`, least > 0);
    for (const n of new Set([least, 5, 7].filter(v => v >= least))) {
      const got = run(`(() => {
        __gen('flower-builder', { n: ${n}, edge: '${edge}', show: '${show}', fig: 'none', border: 0 });
        const P = gxParams('flower-builder'), N = sacFlower.net(P.n, P.edge, P.show), f = sacFlower.figure('${id}', 0, N), R = 45, r = sacFlower.sizes(P, R).r, arcs = [];
        makeCapture().ops.forEach(op => { if (op.t !== 'stroke') return; const seen = new Set(); op.d.forEach(o => { if (o.arc && !seen.has(o.arc)) { seen.add(o.arc); arcs.push(o.arc); } }); });
        const on = (p, a) => { if (Math.abs(Math.hypot(p[0] - a.cx, p[1] - a.cy) - a.r) > 1e-4) return false; const w = Math.abs(a.a1 - a.a0); if (w > TAU - 1e-6) return true; let t = (Math.atan2(p[1] - a.cy, p[0] - a.cx) - Math.min(a.a0, a.a1)) % TAU; if (t < -1e-6) t += TAU; return t <= w + 1e-5 || t > TAU - 1e-5; };
        let bad = 0, lone = 0; const pts = sacFlower.restsOn(f).map(p => sacFlower.at(p).map(v => v * r));
        pts.forEach(p => { const c = new Set(arcs.filter(a => on(p, a)).map(a => Math.round(a.cx * 1e3) + ',' + Math.round(a.cy * 1e3))); if (c.size < 2) bad++; });
        (f.circles || []).forEach(q => { const o = sacFlower.at(q).map(v => v * r); for (let k = 0; k < 24; k++) { const a = (k + 0.3) / 24 * TAU, p = [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a)]; if (!arcs.some(x => Math.hypot(x.cx - o[0], x.cy - o[1]) < 1e-4 && on(p, x))) lone++; } });
        return { bad, lone, points: pts.length, circles: (f.circles || []).length, arcs: arcs.length };
      })()`);
      rested += got.points;
      need(`figure ${id}, ${edge}, ${show}, ${n} rings: every corner is a crossing`, got.bad === 0, `${got.bad} of ${got.points} are not`);
      need(`figure ${id}, ${edge}, ${show}, ${n} rings: its circles are in the drawing`, got.lone === 0, `${got.lone} points are not on one`);
    }
  }
  // every line of the triangle grid runs from crossing to crossing, along the grid
  need('triangle grid: 3 families of 2 k + 1 lines, all in the hexagon', run(`(() => { const f = sacFlower.FIGS.grid.make(3); return f.lines.length === 21 && f.lines.every(s => s.every(p => sacFlower.ring(p) <= 3)); })()`));
  // the thirteen points of Metatron's Cube: all 78 pairs are joined
  need("Metatron's Cube: all 78 pairs joined", run(`(() => { const f = sacFlower.FIGS.metatron.make(2), on = (p, s) => { const c = (s[1][0] - s[0][0]) * (p[1] - s[0][1]) - (s[1][1] - s[0][1]) * (p[0] - s[0][0]); return c === 0 && Math.min(s[0][0], s[1][0]) <= p[0] && p[0] <= Math.max(s[0][0], s[1][0]) && Math.min(s[0][1], s[1][1]) <= p[1] && p[1] <= Math.max(s[0][1], s[1][1]); }; let n = 0; f.pts.forEach((p, i) => f.pts.slice(i + 1).forEach(q => { if (f.lines.some(s => on(p, s) && on(q, s))) n++; })); return n; })()`) === 78);
  // the plans are true projections: the same lengths, up to one scale, as the solid seen along (1, 1, 1)
  const solids = {
    cube: [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z]))), octa: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
    tetra: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], cubocta: [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]]
  };
  solids.stella = solids.cube;
  for (const id of Object.keys(solids)) {
    const V = solids[id], u = v => [(v[0] - v[1]) / Math.SQRT2, (v[0] + v[1] - 2 * v[2]) / Math.sqrt(6)], edge = Math.min(...V.flatMap((a, i) => V.slice(i + 1).map(b => Math.hypot(...a.map((x, k) => x - b[k]))))) * (id === 'stella' ? Math.SQRT2 : 1), want = [];
    V.forEach((a, i) => V.slice(i + 1).forEach(b => { if (Math.abs(Math.hypot(...a.map((x, k) => x - b[k])) - edge) < 1e-9) { const p = u(a), q = u(b); want.push([p, q].map(o => Math.hypot(...o)).sort().concat(Math.hypot(p[0] - q[0], p[1] - q[1]))); } }));
    const got = run(`(() => { const f = sacFlower.FIGS['${id}'].make(1); return (f.lines || []).concat(f.back || []).map(s => s.map(sacFlower.at)); })()`).map(([p, q]) => [p, q].map(o => Math.hypot(...o)).sort().concat(Math.hypot(p[0] - q[0], p[1] - q[1])));
    // the spokes of the star of two tetrahedra run through the centre: one line for the two edges on either side
    const list = id === 'stella' ? got.flatMap(g => (g[2] > 3.4 && Math.abs(g[0] - g[1]) < 1e-9 && Math.abs(g[2] - 2 * g[0]) < 1e-9 ? [[0, g[0], g[0]], [0, g[0], g[0]]] : [g])) : got, kept = id === 'octa' || id === 'cube' || id === 'tetra' || id === 'cubocta' || id === 'stella';
    const norm = a => { const m = Math.max(...a.flat()); return a.map(x => x.map(v => (v / m).toFixed(6)).join()).sort().join(' '); };
    need(`plan of ${id}: a true projection with all ${want.length} edges`, kept && norm(list) === norm(want), `${list.length} lines, ${want.length} edges`);
  }
  // the pieces are closed, and the colour fills exactly one of them
  for (const [over, extra] of [[{ n: 1 }, 1], [{ n: 2 }, 1], [{ n: 3, border: 3 }, 2]]) {
    const o = run(`(() => { __gen('flower-builder', Object.assign({ fig: 'none' }, ${JSON.stringify(over)})); const P = gxParams('flower-builder'), N = sacFlower.net(P.n, P.edge, P.show); const m = new Map(); [N.petals[0], N.areas[0], sacFlower.code(5, [2, 0]), sacFlower.code(6, [0, 0])].forEach((key, i) => m.set(key, '1369'[i])); state.generators.ext['flower-builder'].paint = sacFlower.paintWrite(m);
      const cap = makeCapture(), F = makeFaces(cap.lines, { fills: cap.fills }); return { got: F.length, want: N.petals.length + N.areas.length + 6, cols: F.filter(f => f.col).length, areas: cap.fills.map(f => __area(f.pts) - (f.holes || []).reduce((s, q) => s + __area(q), 0)), faces: F.filter(f => f.col).map(f => f.area), box: cap.box, open: F.stats }; })()`);
    need(`flower ${JSON.stringify(over)}: closed pieces`, o.got === o.want + extra, `${o.got}, should be ${o.want + extra}`);
    need(`flower ${JSON.stringify(over)}: 4 pieces coloured`, o.cols === 4 && o.areas.length === 4, `${o.cols} pieces, ${o.areas.length} fills`);
    const s1 = o.areas.slice().sort((a, b) => a - b), s2 = o.faces.slice().sort((a, b) => a - b); s1.forEach((v, i) => near(`flower ${JSON.stringify(over)}: colour ${i + 1} covers its piece`, v, s2[i], 0.02 * v + 0.05));
    near(`flower ${JSON.stringify(over)}: fills the size`, Math.max(o.box.x1, -o.box.x0, o.box.y1, -o.box.y0), 45, 0.01);
  }
  // a click finds the piece under it, everywhere
  for (const over of [{ n: 2 }, { n: 3, edge: 'border' }, { n: 2, edge: 'circles' }, { n: 2, show: 'rosettes' }, { n: 2, show: 'apart', apart: 30 }]) {
    const bad = run(`(() => { __gen('flower-builder', ${JSON.stringify(over)}); const P = gxParams('flower-builder'), F = sacFlower, N = F.net(P.n, P.edge, P.show), r = F.sizes(P, 45).r; let bad = 0; N.petals.concat(N.areas).forEach(key => { const c = F.corners(key).map(F.at), m = [c.reduce((s, q) => s + q[0], 0) / c.length * r, c.reduce((s, q) => s + q[1], 0) / c.length * r]; if (P.edge === 'border' && Math.hypot(m[0], m[1]) > (P.n + 1) * r) return; if (F.pieceAt(m, P, 45, N) !== key) bad++; }); return bad; })()`);
    need(`flower ${JSON.stringify(over)}: the piece under a click`, bad === 0, `${bad} wrong`);
  }
  // petals set apart: closed, each on its own, and all of one shape
  for (const apart of [2, 12, 50]) { const o = run(`(() => { __gen('flower-builder', { show: 'apart', apart: ${apart}, fig: 'none', border: 0 }); const F = makeFaces(makeCapture().lines), a = F.map(f => f.area); return { count: F.length, low: Math.min(...a), high: Math.max(...a), r: sacFlower.sizes(gxParams('flower-builder'), 45).r }; })()`), k = 1 - apart / 100, whole = 2 * (Math.PI / 6 - Math.sqrt(3) / 4) * o.r * o.r * k * k; need(`petals ${apart} % apart: 90 pieces`, o.count === 90, o.count); near(`petals ${apart} % apart: their area`, o.low, whole, whole * 0.02); near(`petals ${apart} % apart: all alike`, o.high, whole, whole * 0.02); }
  const click = run(`(() => { __gen('flower-builder', { brush: '3', match: 'turn' }); const G = GX['flower-builder'].pointer, P = () => gxParams('flower-builder'), F = sacFlower, r = F.sizes(P(), 45).r, q = F.at([0.5, 0]).map(v => v * r); const tap = () => { const took = G.down(q, P()); G.up(q, P()); return took; }; const took = tap(), one = F.paintRead(P().paint).size; tap(); const none = P().paint; tap(); const link = '#a=' + shareLink().split('#a=')[1], had = P().paint; state.generators.ext['flower-builder'].paint = ''; openLinkSettings(link); return { took, one, none, had, back: P().paint, all: ['one', 'turn', 'mirror', 'all'].map(how => F.matching(F.code(3, [1, 0]), how, F.net(2, 'complete', 'all'), 2).length) }; })()`);
  need('a click colours the six petals round the centre', click.took && click.one === 6, click.one); need('a second click takes the colour away', click.none === ''); need('a link brings the colours back', click.had && click.back === click.had);
  need('matching pieces', click.all[0] === 1 && click.all[1] === 6 && (click.all[2] === 6 || click.all[2] === 12) && click.all[3] === 54, click.all.join());
  need('a figure that needs more rings says so', /at least 4/.test(run(`(() => { __gen('flower-builder', { n: 2, fig: 'fruit' }); drawScene(new VectorRecorder(), 900, 600, { forExport: true }); return GEN_CACHE.gxNote; })()`)));

  /* ================= the mandala ================= */
  run(`globalThis.__rings = text => __gen('mandala-builder', { rings: text });`);
  need('at least 10 ready beginnings', run('sacMandala.START.length') >= 10);
  for (const [name, text] of run('sacMandala.START')) {
    const o = run(`(() => { __rings(${JSON.stringify(text)}); const t = Date.now(), cap = makeCapture(), ms = Date.now() - t, M = sacMandala, again = M.ringsWrite(M.ringsRead(${JSON.stringify(text)})), P = gxParams('mandala-builder'); let far = 0; cap.lines.forEach(l => l.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0], p[1])); })); cap.fills.forEach(f => f.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0], p[1])); })); const F = makeFaces(cap.lines, { fills: cap.fills }); return { far, ms, again, sum: M.ringsRead(P.rings).reduce((s, q) => s + q.w, 0), faces: F.length, tooMany: !!F.tooMany }; })()`);
    need(`${name}: written as it was read`, o.again === text, o.again); near(`${name}: the rings fill the size`, o.sum, 100, 0.2); need(`${name}: nothing outside`, o.far <= 45.01, o.far); need(`${name}: closed pieces`, !o.tooMany && o.faces > 20, o.faces); need(`${name}: quick`, o.ms < 1000, o.ms + ' ms');
  }
  // no shape lies over another, unless see-through is chosen: points all over the ring are in one shape at most
  let looked = 0;
  for (const k of ['p', 'r', 'l', 'v', 's', 't', 'g', 'w', 'x']) for (const n of [3, 5, 12, 31]) for (const set of [{}, { z: 150 }, { z: 180, lap: 'm' }, { back: 1 }, { back: 1, z: 140, foot: 60 }, { foot: 100, z: 60, back: 1 }, { lean: 75 }, { lean: -20, belly: 85 }, { belly: 15, m: 1 }]) for (const inner of [0, 20]) {
    const o = run(`(() => { const M = sacMandala, o = Object.assign({}, M.STD, { k: '${k}', n: ${n}, c: '1', d: ${k === 'x' ? "'b'" : "'0'"} }, ${JSON.stringify(set)}), G = M.parts(o, ${inner}, 36, 0, true), rnd = makeRng(5); let twice = 0, hit = 0, far = 0, low = 99; G.shapes.forEach(s => s.forEach(p => { const d = Math.hypot(p[0], p[1]); far = Math.max(far, d); low = Math.min(low, d); }));
      const edge = p => G.shapes.some(s => s.some((a, i) => mkSegDist(p[0], p[1], a[0], a[1], s[(i + 1) % s.length][0], s[(i + 1) % s.length][1]) < 0.03));
      for (let i = 0; i < 220; i++) { const q = ${inner} + (36 - ${inner}) * Math.sqrt(rnd()), a = rnd() * TAU, p = [q * Math.cos(a), q * Math.sin(a)], m = G.shapes.filter(s => M.within(p, s)).length; if (m) hit++; if (m > 1 && !edge(p)) twice++; }
      return { twice, hit, far, low, count: G.shapes.length, bad: G.shapes.some(s => s.some(p => !Number.isFinite(p[0] + p[1]))) }; })()`);
    looked++;
    const what = `ring ${k}, ${n} times, ${JSON.stringify(set)}, inner ${inner}`;
    need(`${what}: no shape over another`, o.twice === 0, `${o.twice} of 220 points`); need(`${what}: inside its ring`, o.far <= 36.02 && (o.low >= inner - 0.02 || k === 'x' || k === 's') && !o.bad, `${o.low} to ${o.far}`);
    if ('prlvtg'.includes(k)) need(`${what}: how many`, o.count === n * (set.back && 'prl'.includes(k) ? 2 : 1), o.count);
  }
  // petals of 100 % touch: the widest point lies exactly on the line between two of them
  for (const k of ['p', 'r', 'l']) for (const inner of [0, 15]) near(`petals ${k} touch, inner ${inner}`, run(`Math.max(...sacMandala.side(Object.assign({}, sacMandala.STD, { k: '${k}', n: 9 }), ${inner}, 40, Math.PI / 9).pts.map(p => p[1]))`), Math.PI / 9, 1e-9);
  // the lines close: a ring between two circles falls into the pieces that it should have. Every piece comes n times
  const pieces = text => run(`(() => { __gen('mandala-builder', { rings: ${JSON.stringify(text)}, rim: 0 }); const cap = makeCapture(), F = makeFaces(cap.lines); return F.length; })()`);
  const ringOf = text => pieces('x,40;' + text) - 1;                        // without the disc in the middle
  for (const [what, text, want] of [['pointed petals', 'p10,60', 30], ['pointed petals with a middle line', 'p10,60,,,m', 40], ['petals that overlap, each on the one before', 'p10,60,,,,,,150', 30], ['petals that end where they meet', 'p10,60,,,,,,150,m', 30], ['see-through petals', 'p10,60,,,,,,150,n', 40], ['round petals with a foot', 'r10,60,,,,,,100,,,50', 30], ['a second row', 'l10,60,,,,,,110,,1', 50], ['star', 's10,60', 11], ['star in halves', 's10,60,,1,h,2', 30], ['triangles', 't10,60', 20], ['scallops', 'g10,60', 21], ['leaves', 'v10,60', 11], ['leaves with a middle line', 'v10,60,,,m', 21], ['double waves (20 lenses, and 20 gaps on each side)', 'w10,60', 60], ['a divided band', 'x10,60,,,b', 10], ['dots', 'o10,60', 12]]) {
    const got = ringOf(text);
    need(`ring of ${what}: ${want} closed pieces`, got === want, got);
  }
  // detail stays closed and inside: the same number of pieces for each of the shapes
  for (const k of ['p', 'r', 'l', 'v', 's', 't', 'g']) for (const d of ['c', 'm', 'v', 'h', 'd', 'b']) for (const z of k === 'p' || k === 't' ? [100, 150] : [100]) { const got = ringOf(`${k}7,60,,1,${d},2,,${z},,,,,2`); need(`${k} with detail ${d}, size ${z}: pieces in sevens`, got % 7 === 0 || (got - 1) % 7 === 0, got); }
  // the pointer: a click chooses the ring, dragging its edge changes the width, the outer rings give way
  const drag = run(`(() => { __gen('mandala-builder', { rings: 'x,30;p12,40;b24,30', ring: '0', rim: 0 }); const G = GX['mandala-builder'].pointer, P = () => gxParams('mandala-builder'), M = sacMandala; G.down([0, 25], P()); G.up([0, 25], P()); const picked = P().ring; G.down([0, 45 * 0.7], P()); G.move([0, 45 * 0.8], P()); G.up([0, 45 * 0.8], P()); const w = M.ringsRead(P().rings).map(o => o.w); const link = '#a=' + shareLink().split('#a=')[1], had = P().rings; state.generators.ext['mandala-builder'].rings = 'x'; openLinkSettings(link); return { picked, w, had, back: P().rings }; })()`);
  need('a click chooses the ring', drag.picked === '1', drag.picked); near('dragging the edge changes the width', drag.w[1], 50, 0.5); near('the rings inside stay', drag.w[0], 30, 0.01); near('the rings outside give way', drag.w[2], 20, 0.5); need('a link brings the rings back', drag.back === drag.had);
  need('many rings never take more than there is', run(`(() => { const M = sacMandala; let worst = 0; for (let n = 1; n <= 16; n++) for (const keep of [undefined, 0, n - 1]) { const list = Array.from({ length: n }, (v, i) => Object.assign({}, M.STD, { w: 3 + (i * 37) % 90 })); M.fit(list, keep); worst = Math.max(worst, list.reduce((s, o) => s + o.w, 0)); if (list.some(o => o.w < 1.9)) worst = 999; } return worst; })()`) <= 100.001);
  need('by chance: the same start gives the same mandala', run(`(() => { const a = sacMandala.byChance('p12,40;x'), b = sacMandala.byChance('p12,40;x'), c = sacMandala.byChance(a); return a === b && a !== c; })()`));
  const RP = run('sacMandala.RING.map(p => [p.label, p.tip])'); RP.forEach(([label, tip]) => need(`setting of a ring ${label}: explained`, tip && tip.length <= 190, tip && tip.length));

  /* ================= proportions ================= */
  for (const kind of ['golden', 'root2', 'root3', 'root5', 'silver']) {
    const o = run(`(() => { const S = sacProp, r = S.KINDS['${kind}'][1], F = p => S.inwards(p, r, 1), pts = S.spiral(r), d = q => Math.min(...pts.map(q)); const a = F([0, 0]), b = F([r, 0]), c = F([r, 1]); return { a: Math.hypot(a[0] - r, a[1]), b: Math.hypot(b[0] - r, b[1] - 1), c: Math.hypot(c[0] - (r - 1 / r), c[1] - 1), low: d(p => p[1]), right: d(p => r - p[0]), out: Math.min(d(p => p[1]), d(p => r - p[0]), d(p => p[0]), d(p => 1 - p[1])), cut: Math.min(...pts.map(p => Math.abs(p[1] - 1))), start: Math.min(Math.abs(pts[0][1] - 1), Math.abs(pts[0][0])), end: Math.hypot(pts[pts.length - 1][0] - S.pole(r)[0], pts[pts.length - 1][1] - S.pole(r)[1]) }; })()`);
    near(`${kind}: the first corner goes to the second`, o.a, 0, 1e-9); near(`${kind}: the second to the third`, o.b, 0, 1e-9); near(`${kind}: the third to the reciprocal line`, o.c, 0, 1e-9);
    near(`${kind}: the spiral touches the long side`, o.low, 0, 0.001); near(`${kind}: and the short side`, o.right, 0, 0.001); need(`${kind}: it stays inside`, o.out > -1e-5, o.out); near(`${kind}: it starts on the edge`, o.start, 0, 1e-6); need(`${kind}: it ends near the pole`, o.end < 0.02, o.end);
  }
  near('golden rectangle: without a square a golden rectangle is left', run('1 / (sacProp.KINDS.golden[1] - 1)'), run('sacProp.KINDS.golden[1]'), 1e-12);
  need('root rectangles fall into equal parts', run(`['root2', 'root3', 'root5'].every((k, i) => { const r = sacProp.KINDS[k][1]; return Math.abs([2, 3, 5][i] / r - r) < 1e-12; })`));
  const ms = run(`[[162, 100], [100, 141], [90, 90], [150, 100], [250, 100]].map(([w, h]) => { const m = sacProp.measure(w, h); return [m.best.name, +m.best.off.toFixed(2), +m.q.toFixed(3)]; })`);
  need('measured rectangles', JSON.stringify(ms) === JSON.stringify([['Golden ratio', 0.12, 1.62], ['Root 2', -0.3, 1.41], ['Square', 0, 1], ['Three to two', 0, 1.5], ['Silver ratio', 3.55, 2.5]]), JSON.stringify(ms));
  need('what the page says about chance is true', run(`(() => { for (let q = 1.41; q <= 2.42; q += 0.0005) if (Math.abs(sacProp.measure(q, 1).best.off) > 8) return false; return true; })()`));
  const fx = run(`(() => { state.mode = 'generators'; state.generators.activeId = 'spirals'; state.generators.stepIndex = 4; const S = sacProp, def = FX.stages.find(s => s.id === 'proportion'); state.fx.proportion = Object.assign({ on: false }, ctlDefaults(def.params));
    const count = () => { const r = new VectorRecorder(); drawScene(r, 900, 600, { forExport: true }); return r.ops.filter(o => o.t === 'stroke').length; }; const plain = count(); state.fx.proportion.on = true; const off = count(); state.fx.proportion.print = true; const on = count(); const seen = makeCapture().lines.length; state.fx.proportion.on = false; const before = makeCapture().lines.length; state.fx.proportion.on = true; state.fx.proportion.print = false;
    const view = { scale: 6 }, tool = FX.tools.find(t => t.id === 'proportion'), ev = { pointerType: 'mouse' }, box = () => S.geometry(fxParams('proportion')).box, pull = (p, q) => { const took = tool.down(p, ev, view); tool.move(q, ev, view); tool.up(q, ev, view); return took; };
    const far = tool.down([3, 9], ev, view), old = box(); const took = pull(old[2], [old[2][0] + 8, old[2][1] + 8 / S.KINDS.golden[1]]), now = box(), size = fxParams('proportion').w; pull([fxParams('proportion').x, fxParams('proportion').y], [5, -3]); const mid = [fxParams('proportion').x, fxParams('proportion').y];
    const t = S.handles(fxParams('proportion')).turn(6), P0 = fxParams('proportion'); pull(t, [P0.x, P0.y + 40]); const turn = fxParams('proportion').turn; fxSet('proportion', { turn: 0 });
    S.measuring = true; const free = tool.down([-10, -10], ev, view); tool.move([20, 11], ev, view); tool.up([22, 10], ev, view); const rect = fxParams('proportion').rect, stop = S.measuring; const link = '#a=' + shareLink().split('#a=')[1]; state.fx.proportion.rect = []; openLinkSettings(link); const back = fxParams('proportion').rect;
    const tall = S.onRect(fxParams('proportion'), [0, 0, 20, 40, 0], 'root3'); state.fx.proportion.on = false;
    return { plain, off, on, seen, before, far, took, keeps: Math.hypot(now[0][0] - old[0][0], now[0][1] - old[0][1]), size, mid, turn, free, rect, stop, back, tall, same: ['x', 'y', 'w', 'turn'].map(k => tall[k]) }; })()`);
  need('overlay: not in the drawing unless it is printed along', fx.off === fx.plain, `${fx.plain} and ${fx.off}`); need('overlay printed along: more lines, in the Make window too', fx.on > fx.off && fx.seen > fx.before, `${fx.off} ${fx.on} ${fx.before} ${fx.seen}`);
  need('overlay: a click beside its lines goes to the drawing', fx.far === false); need('overlay: a corner can be taken', fx.took); near('overlay: the opposite corner stays', fx.keeps, 0, 0.05); near('overlay: its size follows', fx.size, 88, 0.2); need('overlay: its middle moves with the drag', fx.mid[0] !== 0 && Math.abs(fx.mid[0] - 5) < 0.2 && Math.abs(fx.mid[1] + 3) < 0.2, fx.mid.join()); near('overlay: turned upright', fx.turn, 90, 0.01);
  need('measuring: one rectangle, then it stops', fx.free && fx.stop === false && JSON.stringify(fx.rect) === '[6,0,32,20,0]', JSON.stringify(fx.rect)); need('a link brings the measured rectangle back', JSON.stringify(fx.back) === JSON.stringify(fx.rect)); need('laid on an upright rectangle', JSON.stringify(fx.same) === '[0,0,40,90]', JSON.stringify(fx.same));

  /* ================= words: the list of the i18n test leaves out files found by name, so they are looked up here ================= */
  const collect = require(path.join(__dirname, '..', 'i18n', 'extract.js')).collect;
  const words = ['v11-gen-sacred.js', 'v11-ui-sacred.js'].flatMap(f => collect(f).map(x => x.s));
  for (const l of ['fr', 'es']) { const miss = words.filter(s => run(`I18N.table('${l}')[${JSON.stringify(s)}] == null`)); need(`words in ${l}`, miss.length === 0, `${miss.length} of ${words.length} missing: ${miss.slice(0, 200).map(s => JSON.stringify(s)).join('\n')}`); }
  // dragging over a photo changes the values themselves: many small steps must end where one big step ends
  const dragged = run(`(() => {
    const out = {};
    for (const [what, from, to] of [['move', [0, 0], [30, 12]], ['size', null, null], ['turn', null, [0, 60]]]) for (const steps of [1, 8]) {
      const P = Object.assign({}, fxParams('proportion'), { x: 0, y: 0, w: 60, turn: 0, rect: [] }), use = { inside: true, most: 200, get: () => P, rect: () => P.rect, measuring: () => false, set: o => Object.assign(P, o), setRect: () => {} };
      const high = 30 / sacProp.ratio(P), a = from || (what === 'size' ? [30, high] : [30 + 11.5, 0]), b = to || [15, high / 2];
      let held = null; for (let x = a[0]; x < a[0] + 30 && !held; x += 0.25) { const g = sacProp.grab([x, a[1]], use, 3, false); if (g && g.what === what) { held = g; a[0] = x; } }
      if (!held) { out[what + steps] = 'not held'; continue; }
      for (let k = 1; k <= steps; k++) sacProp.drag(held, [a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps], use, k === steps);
      out[what + steps] = [P.x, P.y, P.w, P.turn];
    }
    return out;
  })()`);
  for (const what of ['move', 'size', 'turn']) need(`dragging over a photo: ${what} in 1 step and in 8`, Array.isArray(dragged[what + 1]) && JSON.stringify(dragged[what + 1]) === JSON.stringify(dragged[what + 8]), JSON.stringify([dragged[what + 1], dragged[what + 8]]));
  need('dragging over a photo: moved by just as much as the pointer', JSON.stringify(dragged.move8) === '[30,12,60,0]', JSON.stringify(dragged.move8));
  // the numbers of the measurement as they are really shown, in the panel and beside the rectangle: 1.626 must never become 1 626
  for (const [l, sign] of [['en', '.'], ['fr', ','], ['es', '[.,]']]) {
    const said = run(`(() => {
      const was = I18N.menu, said = []; I18N.setLang('${l}', true);
      const host = { appendChild: e => { said.push(I18N.T(e.textContent)); return e; }, append: (...all) => all.forEach(e => said.push(I18N.T(e.textContent))) };
      const c = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'fillText' ? words => said.push(I18N.T(words)) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
      try { sacProp.tell(host, [0, 0, 32.52, 20, 0]); sacProp.drawHandles(c, { get: () => fxParams('proportion'), rect: () => [0, 0, 32.52, 20, 0], measuring: () => false }, 1); } finally { I18N.setLang(was, true); }
      return said;
    })()`);
    const all = said.join(' | '), dot = sign === '.' ? '\\.' : sign, has = (n, d) => new RegExp(n + dot + d).test(all), times = (all.match(new RegExp('1' + dot + '626', 'g')) || []).length;
    need(`measured numbers in ${l}`, times === 2 && has('1', '618') && has('1', '732') && has('0', '5') && !/1[\s\u00a0\u202f](626|618|732)/.test(all), all);
  }
  // a label that is also a Spanish or French word can come out as another word in English: 'Red' became 'Lattice'
  const turned = words.filter(s => !/\{\d/.test(s) && run(`I18N.setLang ? I18N.T(${JSON.stringify(s)}) : ''`) !== s);
  need('the English words stay as they are', turned.length === 0, turned.map(s => s + ' = ' + run(`I18N.T(${JSON.stringify(s)})`)).join(', '));
  run(`selectPattern(0); state.mode = 'guided';`);
  print(`sacred: ${rested} corners of figures found on true crossings; ${looked} kinds of rings looked at; ${words.length} texts`);
};
