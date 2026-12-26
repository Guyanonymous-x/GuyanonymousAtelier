// The girih tile table and girih on two levels (src/js/v11-gen-girih.js): exact places, closed shapes, bands, divisions, the hand, links
const path = require('path');
module.exports = ({ run, need, near, print }) => {
  const json = src => JSON.parse(run(`JSON.stringify((() => { ${src} })())`));
  run(`globalThis.__giOver = list => { let n = 0; list.forEach((t, i) => { for (let j = 0; j < i; j++) if (GIRIH.over(t, list[j])) n++; }); return n; };
    // a second, separate way to find overlaps: points well inside one tile that lie in another
    globalThis.__giDots = list => { let n = 0; list.forEach((t, i) => { const at = [t.c].concat(t.v.map(p => [p[0] * 0.9 + t.c[0] * 0.1, p[1] * 0.9 + t.c[1] * 0.1])).filter(p => girihIn(t, p)); list.forEach((o, j) => { if (i !== j && at.some(p => girihIn(o, p))) n++; }); }); return n; };
    globalThis.__giSum = list => list.reduce((a, t) => a + GIRIH.areaOf(t.v), 0);`);

  /* ---- the five tiles ---- */
  const tiles = json(`return GIRIH.KINDS.map(k => { const t = GIRIH.make(k, 0, [0, 0, 0, 0]), n = t.v.length;
    const ang = t.v.map((p, i) => { const a = t.v[(i + n - 1) % n], b = t.v[(i + 1) % n]; let d = Math.atan2(a[1] - p[1], a[0] - p[0]) - Math.atan2(b[1] - p[1], b[0] - p[0]); while (d < 0) d += 2 * Math.PI; return d * 180 / Math.PI; });
    const S = GIRIH.strap(t), rays = []; S.links.forEach(l => { [[l.i, l.u], [l.j, l.w]].forEach(([e, u]) => { const p = t.v[e], q = t.v[(e + 1) % n], c = (q[0] - p[0]) * u[0] + (q[1] - p[1]) * u[1]; rays.push([e, Math.acos(Math.abs(c)) * 180 / Math.PI]); }); });
    return { k, sides: t.v.map((p, i) => Math.hypot(t.v[(i + 1) % n][0] - p[0], t.v[(i + 1) % n][1] - p[1])), ang, rays, back: GIRIH.write(GIRIH.read(GIRIH.write([t]))) === GIRIH.write([t]) }; });`);
  const want = { D: [144, 10], P: [108, 5], H: [72, 144, 144, 72, 144, 144], B: [72, 72, 216, 72, 72, 216], R: [72, 108, 72, 108] };
  tiles.forEach(t => {
    const w = want[t.k].length === 2 ? Array(want[t.k][1]).fill(want[t.k][0]) : want[t.k];
    need(`tile ${t.k}: corners`, t.ang.length === w.length && t.ang.every((a, i) => Math.abs(a - w[i]) < 1e-9), t.ang.join(' '));
    need(`tile ${t.k}: every edge 1 long`, t.sides.every(s => Math.abs(s - 1) < 1e-12), t.sides.join(' '));
    need(`tile ${t.k}: two lines at every middle, all at 54°`, t.rays.length === 2 * w.length && t.rays.every(r => Math.abs(r[1] - 54) < 1e-9) && w.every((a, i) => t.rays.filter(r => r[0] === i).length === 2));
    need(`tile ${t.k}: short text and back`, t.back);
  });
  need('a tile is the same tile however it is laid', json(`let bad = 0; GIRIH.KINDS.forEach(k => { for (let d = 0; d < 10; d++) for (let s = 0; s < GIRIH.ANG[k].length; s++) { const t = GIRIH.tile(k, s, d, [3, -2, 1, 5]), u = GIRIH.make(k, t.dir, t.pts[0]); if (t.key !== u.key || t.dir >= GIRIH.TURNS[k] || !t.pts.some(p => String(p) === '3,-2,1,5')) bad++; } }); return bad;`) === 0);

  /* ---- patches: no overlaps, closed shapes that fill them, lines that meet, bands in turn ---- */
  const names = json('return Object.keys(GIRIH_PATCH)');
  const check = (what, listSrc) => {
    const r = json(`const list = ${listSrc}, B = GIRIH.build(list), W = GIRIH.bands(B, 0.16), key = p => Math.round(p[0] * 1e5) + ',' + Math.round(p[1] * 1e5);
      const middles = new Map(); list.forEach(t => GIRIH.strap(t).mid.forEach(p => middles.set(key(p), (middles.get(key(p)) || 0) + 1)));
      let turns = 0, ends = 0; const at = new Map(); B.links.forEach(l => [l.l.i, l.l.j].forEach(e => { const k = key(GIRIH.strap(list[l.t]).mid[e]); at.set(k, (at.get(k) || 0) + 1); }));
      at.forEach((n, k) => { if (n !== 2 * middles.get(k)) ends++; });
      // over and under: at a middle with two tiles, the two pieces that go on top run in one straight line, and the two below stop at them
      const gaps = []; B.links.forEach((l, i) => { const A = GIRIH.strap(list[l.t]).mid[l.l.i], w = W[i]; if (!l.rimA) { const m = [(w[0][0][0] + w[1][0][0]) / 2, (w[0][0][1] + w[1][0][1]) / 2]; gaps.push(Math.hypot(m[0] - A[0], m[1] - A[1])); } });
      const rimLen = B.rim.length, loops = girihOutline(B);
      return { n: list.length, over: __giOver(list), dots: __giDots(list), shapes: __giSum([]) + B.shapes.reduce((a, s) => a + s.area, 0), tiles: __giSum(list), many: Math.max(...middles.values()), ends, gap: Math.max(0, ...gaps), stars: B.shapes.filter(s => s.kind.length === 1).length, starWant: list.length + list.filter(t => t.kind === 'B').length,
        ground: [...new Set(B.shapes.filter(s => s.kind === 'ground').map(s => s.corners + ' ' + s.area.toFixed(3)))], loops: B.loops.length, length: B.loops.reduce((a, l) => a + l.reduce((b, p, i) => { const q = l[(i + 1) % l.length]; return b + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0), 0),
        inTiles: B.links.reduce((a, l) => { const S = GIRIH.strap(list[l.t]), p = S.mid[l.l.i], q = S.mid[l.l.j], b = l.l.bend; return a + (b ? Math.hypot(b[0] - p[0], b[1] - p[1]) + Math.hypot(q[0] - b[0], q[1] - b[1]) : Math.hypot(q[0] - p[0], q[1] - p[1])); }, 0), rimLen, outline: loops.reduce((a, l) => a + l.length, 0),
        range: list.every(t => t.pts.every(GIRIH.fits64)) };`);
    need(`${what}: no tile over another`, r.over === 0 && r.dots === 0, `${r.over} and ${r.dots}`);
    need(`${what}: at most two tiles at an edge, two lines of each tile at every middle`, r.many <= 2 && r.ends === 0, `${r.many}, ${r.ends}`);
    near(`${what}: the shapes fill the tiles exactly`, r.shapes, r.tiles, 1e-6 * r.tiles);
    need(`${what}: one star for each tile, two for a bow tie`, r.stars === r.starWant, `${r.stars}, should be ${r.starWant}`);
    near(`${what}: the closed lines hold every piece once`, r.length, r.inTiles, 1e-6 * r.inTiles);
    near(`${what}: bands on top run through the middle of the edge`, r.gap, 0, 1e-9);
    need(`${what}: the outside line holds every open edge`, r.outline === r.rimLen);
    return r;
  };
  let laid = 0; const ground = new Set();
  names.forEach(n => { const r = check(`patch ${n}`, `GIRIH.read(GIRIH_PATCH.${n})`); laid += r.n; r.ground.forEach(g => ground.add(g)); need(`patch ${n}: fits the short text`, r.range); });
  need('three shapes between the stars, with 5, 6 and 8 corners', [...ground].map(g => g[0]).sort().join('') === '568', [...ground].join('; '));
  // over and under in turn: along each closed line the ends lie on top and below by turns
  need('bands: every piece leaves on top and arrives below', json(`let bad = 0; const B = GIRIH.build(GIRIH.read(GIRIH_PATCH.ring10)), tops = new Map(); B.links.forEach(l => { const S = GIRIH.strap(B.tiles[l.t]), k = p => p.map(n => Math.round(n * 1e5)).join(); if (!l.rimA) { const u = l.l.u; (tops.get(k(S.mid[l.l.i])) || tops.set(k(S.mid[l.l.i]), []).get(k(S.mid[l.l.i]))).push(u); } }); tops.forEach(u => { if (u.length !== 2 || Math.abs(u[0][0] + u[1][0]) > 1e-9 || Math.abs(u[0][1] + u[1][1]) > 1e-9) bad++; }); return tops.size ? bad : -1;`) === 0);
  // turning symmetry of the patches that promise it
  for (const [n, fold] of [['deca', 10], ['ring10', 10], ['rays10', 10], ['pentaring', 10], ['penta', 5], ['penta5', 5], ['star5d', 5], ['star5', 5], ['hex5', 5], ['few5', 5]]) {
    need(`patch ${n}: ${fold}-fold`, json(`const list = GIRIH.read(GIRIH_PATCH.${n}), c = GIRIH.middle(list).c, k = (t, a) => { const x = t.c[0] - c[0], y = t.c[1] - c[1], p = Math.round(1e4 * (x * Math.cos(a) - y * Math.sin(a))), q = Math.round(1e4 * (x * Math.sin(a) + y * Math.cos(a))); return t.kind + (p || 0) + ',' + (q || 0); }; const near = (t, a) => { const x = t.c[0] - c[0], y = t.c[1] - c[1], p = x * Math.cos(a) - y * Math.sin(a), q = x * Math.sin(a) + y * Math.cos(a); return list.some(o => o.kind === t.kind && Math.hypot(o.c[0] - c[0] - p, o.c[1] - c[1] - q) < 1e-6); }; return list.every(t => near(t, 2 * Math.PI / ${fold}));`));
  }

  /* ---- the divisions, with whole numbers ---- */
  let small = 0, turned = 0;
  for (const id of ['few', 'mid', 'dec', 'all']) {
    const kinds = json(`return Object.keys(GIRIH_RULES.${id}.tiles)`);
    need(`division ${id}: the tiles it fills`, kinds.join('') === (id === 'all' ? 'DPHBR' : 'DPHR'), kinds.join(''));
    let edgeWant = null;
    for (const k of kinds) {
      const r = json(`const rule = GIRIH_RULES.${id}, big = GIRIH.make('${k}', 0, [0, 0, 0, 0]), S = GIRIH.divide([big], rule), K = S.k, n = big.pts.length, corners = big.pts.map(p => GIRIH.scale(p, rule.a, rule.b)), V = corners.map(GIRIH.xy), list = S.list;
        const scaled = corners.every((p, i) => Math.hypot(V[i][0] - big.v[i][0] * K, V[i][1] - big.v[i][1] * K) < 1e-9);
        // area inside the large tile: small tiles wholly inside count whole; one that lies across an edge must have that edge as a mirror line (half), one on a corner is a decagon with its middle there
        let inside = 0, wrong = 0; const cut = [];
        const side = (p, i) => { const a = V[i], b = V[(i + 1) % n]; return ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / K; };
        const poly = { v: V }, onLine = (p, i) => { const a = V[i], b = V[(i + 1) % n], u = [(b[0] - a[0]) / K, (b[1] - a[1]) / K], t = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]; return Math.abs(side(p, i)) < 1e-6 && t > -1e-6 && t < K + 1e-6; };
        list.forEach(t => {
          const area = GIRIH.areaOf(t.v), at = corners.findIndex((p, i) => Math.hypot(V[i][0] - t.c[0], V[i][1] - t.c[1]) < 1e-6);
          if (at >= 0) { if (t.kind !== 'D') wrong++; inside += area * GIRIH.ANG['${k}'][at] / 10; return; }
          const e = V.findIndex((p, i) => onLine(t.c, i));
          if (e >= 0) { // mirrored across the edge
            const a = V[e], b = V[(e + 1) % n], u = [(b[0] - a[0]) / K, (b[1] - a[1]) / K];
            const ok = t.v.every(p => { const s = side(p, e), m = [p[0] + 2 * s * u[1], p[1] - 2 * s * u[0]]; return t.v.some(q => Math.hypot(q[0] - m[0], q[1] - m[1]) < 1e-6); });
            if (!ok) wrong++; inside += area / 2; cut.push([e, t.kind, +((t.c[0] - a[0]) * u[0] + (t.c[1] - a[1]) * u[1]).toFixed(6)]); return;
          }
          if (!t.v.every(p => girihIn(poly, p) || V.some((q, i) => onLine(p, i))) || !girihIn(poly, t.c)) wrong++;
          inside += area;
        });
        // every small edge that does not stand out over the large tile has a tile on both sides
        const open = GIRIH.rim(list).out.filter(e => { const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; return girihIn(poly, m) && !V.some((q, i) => onLine(m, i)); }).length;
        const layout = V.map((q, i) => cut.filter(x => x[0] === i).map(x => x[1] + x[2]).sort().join(' ')), back = V.map((q, i) => cut.filter(x => x[0] === i).map(x => x[1] + +(K - x[2]).toFixed(6)).sort().join(' '));
        // where the large lines cross: the middle of a small tile or of a small edge
        const mids = V.map((p, i) => { const q = V[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const t = list.find(o => Math.hypot(o.c[0] - m[0], o.c[1] - m[1]) < 1e-6); return t ? t.kind : list.some(o => GIRIH.strap(o).mid.some(x => Math.hypot(x[0] - m[0], x[1] - m[1]) < 1e-6)) ? 'edge' : 'none'; });
        return { n: list.length, over: __giOver(list), dots: __giDots(list), inside, want: GIRIH.areaOf(big.v) * K * K, wrong, open, layout, back, mids, scaled, K };`);
      small += r.n;
      const what = `division ${id}, tile ${k}`;
      need(`${what}: no small tile over another`, r.over === 0 && r.dots === 0, `${r.over} and ${r.dots}`);
      near(`${what}: the area is exactly that of the large tile`, r.inside, r.want, 1e-7 * r.want);
      need(`${what}: inside, mirrored across an edge, or a decagon on a corner`, r.wrong === 0, `${r.wrong} are not`);
      need(`${what}: no gap inside`, r.open === 0, `${r.open} open edges`);
      need(`${what}: the large tile is scaled exactly`, r.scaled);
      edgeWant = edgeWant || r.layout[0];
      need(`${what}: all edges alike, and the same from both ends`, r.layout.every(l => l === edgeWant) && r.back.every(l => l === edgeWant), r.layout.join(' | '));
      const mid = { few: 'B', mid: 'H', dec: 'D', all: 'edge' }[id];
      need(`${what}: the large lines cross in the middle of a small tile or edge`, r.mids.every(x => x === mid), r.mids.join(' '));
      // the same in every direction
      need(`${what}: turned it stays exact`, json(`const rule = GIRIH_RULES.${id}, a = GIRIH.divide([GIRIH.make('${k}', 0, [0, 0, 0, 0])], rule).list, b = GIRIH.divide([GIRIH.tile('${k}', 0, 1, [0, 0, 0, 0])], rule).list, keys = new Set(b.map(t => t.key)); return a.length === b.length && a.every(t => keys.has(GIRIH.make(t.kind, t.dir + 1, GIRIH.turn(t.pts[0], 1)).key));`)); turned++;
    }
  }
  // whole patches divided: what the tool offers
  const offered = json(`return GX['girih-two'].params.find(p => p.k === 'patch').opts.map(o => o[0]).filter(o => o !== 'own')`);
  offered.forEach(p => ['few', 'mid', 'dec', 'all'].forEach(id => {
    const r = json(`const L = girihLevels(Object.assign(gxParams('girih-two'), { patch: '${p}', rule: '${id}' })), S = L.sets[0]; if (!S) return null; const B = GIRIH.build(S.list); let bad = 0; const g = new Map(); S.list.forEach(t => { const k = [Math.floor(t.c[0] / 4), Math.floor(t.c[1] / 4)]; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) (g.get((k[0] + x) + '/' + (k[1] + y)) || []).forEach(o => { if (GIRIH.over(o, t)) bad++; }); const n = k.join('/'); g.set(n, (g.get(n) || []).concat(t)); }); return { n: S.list.length, bad, rule: L.rule, shapes: B.shapes.reduce((a, s) => a + s.area, 0), tiles: __giSum(S.list), empty: S.empty.length, bow: L.list.some(t => t.kind === 'B') };`);
    if (!r) { need(`${p} by ${id}: drawn`, false, 'too many tiles'); return; }
    need(`${p} by ${id}: nothing over each other, nothing empty`, r.bad === 0 && r.empty === 0, `${r.bad}, ${r.empty}`);
    need(`${p} by ${id}: bow ties only with the division that fills them`, r.rule === (r.bow ? 'all' : id));
    near(`${p} by ${id}: closed shapes fill it`, r.shapes, r.tiles, 1e-6 * r.tiles);
  }));
  need('three levels: the second division as well', json(`const L = girihLevels(Object.assign(gxParams('girih-two'), { patch: 'penta', rule: 'few', levels: 3 })); return L.sets.length === 2 && L.sets[1].empty.length === 0 && L.cut === 0;`));
  need('a patch with a narrow gap: small tiles that would meet over it are left out', json(`const own = GIRIH.write([GIRIH.tile('B', 0, 0, [0, 0, 0, 0])]), b = GIRIH.read(own)[0], list = GIRIH.rim([b]).out.map(e => GIRIH.ways('P', { d: (e.d + 5) % 10, q: e.p })[0]), gap = []; list.forEach(t => { if (gap.every(o => !GIRIH.over(o, t)) && !GIRIH.over(b, t)) gap.push(t); }); const D = GIRIH.divide(gap, GIRIH_RULES.few), before = D.list.length, n = GIRIH.untangle(D); return [n >= 0, before - D.list.length === n, __giOver(D.list) === 0].every(Boolean);`));

  /* ---- the table: buttons, hand, undo, link ---- */
  run(`state.mode = 'generators'; state.tileCount = 1; state.viewW = 900; state.viewH = 640; state.generators.activeId = 'girih-table'; state.generators.stepIndex = 4;
    globalThis.__giSet = v => { Object.assign(state.generators.ext['girih-table'], v); return girihList(girihP()); }; globalThis.__giKeep = Object.assign({}, state.generators.ext['girih-table']);`);
  const seq = json(`__giSet(girihDo.clear()); const out = [girihList(girihP()).length]; 'DPPHBRDPHRBDHPDDPRHB'.split('').forEach(k => { const v = girihDo.put(k); if (!v.tiles) girihDo.edge(1); __giSet(v); out.push(girihList(girihP()).length); }); const l = girihList(girihP()); return { out, over: __giOver(l), joined: l.length > 1 ? GIRIH.rim(l).out.length < l.reduce((a, t) => a + t.v.length, 0) : false };`);
  need('table: the buttons put tiles edge to edge, never over each other', seq.over === 0 && seq.joined && seq.out[0] === 0 && seq.out[1] === 1 && seq.out[seq.out.length - 1] >= 12, seq.out.join(' '));
  need('table: undo goes all the way back, redo forwards', json(`const last = girihP().tiles; let n = 0; while (girihP().tiles && n < 100) { __giSet(girihDo.back('undo', 'redo')); n++; } const empty = girihP().tiles === ''; while (GIRIH_T.redo.length) __giSet(girihDo.back('redo', 'undo')); return empty;`));
  need('table: turn gives another way at the same edge', json(`__giSet(girihDo.clear()); __giSet(girihDo.put('D')); __giSet(girihDo.put('B')); const seen = new Set([girihP().tiles]); for (let i = 0; i < 5; i++) { __giSet(girihDo.turn(1)); seen.add(girihP().tiles); } const l = girihList(girihP()); return seen.size === 3 && l.length === 2 && __giOver(l) === 0;`));
  need('table: remove, clear, and an empty table', json(`__giSet(girihDo.remove()); const one = girihList(girihP()).length; __giSet(girihDo.clear()); return one === 1 && girihList(girihP()).length === 0 && Object.keys(girihDo.turn(1)).length === 0 && Object.keys(girihDo.remove()).length === 0;`));
  // the hand: from the tray to the table, next to another tile; then a place where it would lie over it; then away from all
  const hand = json(`__giSet(girihDo.clear()); __giSet(girihDo.put('D')); __giSet({ size: 100 }); const P = () => girihP(), view = drawingView(), tray = girihTray(view), pick = id => { const it = tray.items.find(o => o.id === id); return [(it.x + tray.cell / 2) / view.scale, (it.y + tray.cell / 2) / view.scale]; }, k = girihMM(P(), 45), put = c => [(c[0] + P().at[0]) * k, (c[1] + P().at[1]) * k];
    const drag = (from, to) => { girihHand.down(from, P(), {}); girihHand.move([from[0] + (to[0] - from[0]) / 2, from[1] + (to[1] - from[1]) / 2], P(), {}); girihHand.move(to, P(), {}); girihHand.up(to, P(), {}); return girihList(P()).length; };
    const d = girihList(P())[0], out = {}; const e = GIRIH.rim([d]).out[2], t = GIRIH.ways('P', e)[0];
    out.near = drag(pick('P'), put([t.c[0] + 0.3, t.c[1] - 0.2])); out.exact = girihList(P()).some(o => o.key === t.key);
    out.over = drag(pick('H'), put(d.c));
    out.far = drag(pick('R'), put([d.c[0] + 5.4, d.c[1] + 0.3]));
    const r = girihList(P())[2]; out.kind = r && r.kind; out.apart = r && GIRIH.rim(girihList(P())).out.length === girihList(P()).reduce((a, o) => a + o.v.length, 0) - 2;
    // the loose tile taken up again and laid at the decagon
    const e2 = GIRIH.rim([d]).out[7], t2 = GIRIH.ways('R', e2)[0]; out.moved = r ? drag(put(r.c), put([t2.c[0] + 0.1, t2.c[1] + 0.2])) : 0; out.joined = GIRIH.rim(girihList(P())).out.length === girihList(P()).reduce((a, o) => a + o.v.length, 0) - 4;
    out.tray = drag(put(girihList(P())[2].c), pick('D')); out.tap = drag(pick('P'), pick('P')); out.bad = __giOver(girihList(P())); return out;`);
  need('hand: a tile snaps edge to edge', hand.near === 2 && hand.exact, JSON.stringify(hand));
  need('hand: over another tile it is refused', hand.over === 2, JSON.stringify(hand));
  need('hand: away from the others it lies loose', hand.far === 3 && hand.kind === 'R' && hand.apart, JSON.stringify(hand));
  need('hand: a laid tile can be moved', hand.moved === 3 && hand.joined, JSON.stringify(hand));
  need('hand: back into the tray takes it away, a tap in the tray lays one', hand.tray === 2 && hand.tap === 3 && hand.bad === 0, JSON.stringify(hand));
  need('hand: the full table and its edge are respected', json(`const P = girihP(), was = GIRIH_T.max; GIRIH_T.max = 3; const full = girihDo.put('P'); GIRIH_T.max = was; const far = girihLay(P, [], GIRIH.make('D', 0, [30, 0, 0, 0])); return !full.tiles && !far.tiles;`));
  need('link: the tiles come back', run(`(() => { const tiles = girihP().tiles, link = '#a=' + shareLink().split('#a=')[1]; __giSet({ tiles: '', at: [0, 0] }); openLinkSettings(link); return girihP().tiles === tiles && tiles.length === 15; })()`));
  need('link: the patch taken from the table comes back', run(`(() => { state.generators.activeId = 'girih-two'; const G = state.generators.ext['girih-two'], keep = Object.assign({}, G), v = GX['girih-two'].params.find(p => p.t === 'presets').presets[0].set; Object.assign(G, v); const link = '#a=' + shareLink().split('#a=')[1]; Object.assign(G, keep); openLinkSettings(link); const now = state.generators.ext['girih-two'], ok = now.patch === 'own' && now.own === girihP().tiles && now.own.length === 15; Object.assign(now, keep); return ok; })()`));
  need('damaged text does no harm', run(`GIRIH.read('Ag!gg?????AgggA').length + GIRIH.read(null).length + GIRIH.read('Ag').length`) === 1);

  /* ---- the drawing ---- */
  run(`Object.assign(state.generators.ext['girih-table'], __giKeep);`);
  for (const [id, set, high] of [['girih-table', {}, 45], ['girih-table', { strap: 'line' }, 45], ['girih-two', {}, 45], ['girih-two', { patch: 'few5', rule: 'all', strap: 'band' }, 45], ['girih-two', { patch: 'penta', levels: 3, rule: 'few' }, 45]]) {
    const r = json(`state.generators.activeId = '${id}'; const G = state.generators.ext['${id}'], keep = Object.assign({}, G); Object.assign(G, ${JSON.stringify(set)}); const t0 = Date.now(), c = makeCapture(), ms = Date.now() - t0; let far = 0; c.lines.forEach(l => l.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0], p[1])); })); c.fills.forEach(f => f.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0], p[1])); })); state.generators.ext['${id}'] = keep; return { far, ms, fills: c.fills.length, lines: c.lines.length };`);
    need(`${id} ${JSON.stringify(set)}: inside its circle`, r.far <= high + 1.2, `${r.far} mm`);
    need(`${id} ${JSON.stringify(set)}: fast enough`, r.ms < 2000, `${r.ms} ms`);
  }
  // other tools cut the drawing into pieces: single lines with the outside line give every shape once
  const cut = json(`state.generators.activeId = 'girih-table'; const G = state.generators.ext['girih-table']; Object.assign(G, { strap: 'line' }); const c = makeCapture(), F = makeFaces(c.lines, { fills: c.fills }), P = gxParams('girih-table'), B = GIRIH.build(GIRIH.read(P.tiles)), k = girihMM(P, 45); Object.assign(G, __giKeep); return { faces: F.length, shapes: B.shapes.length, area: F.reduce((a, f) => a + f.area, 0), want: B.shapes.reduce((a, s) => a + s.area, 0) * k * k };`);
  need('pieces: as many as there are shapes', cut.faces === cut.shapes, `${cut.faces} and ${cut.shapes}`);
  near('pieces: their area', cut.area, cut.want, 0.002 * cut.want);

  /* ---- the words ---- */
  const words = require(path.join(__dirname, '..', 'i18n', 'extract.js')).collect('v11-gen-girih.js').map(x => x.s);
  for (const l of ['fr', 'es']) { const t = run(`I18N.table('${l}')`), missing = words.filter(w => t[w] == null); need(`words in ${l}`, !missing.length, missing.slice(0, 6).join(' | ')); }
  print(`girih: ${names.length} patches with ${laid} tiles, 4 divisions of ${turned} tiles into ${small} small ones, buttons, hand, links and ${words.length} texts checked`);
};
