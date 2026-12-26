// 3D print, rope that settles and flat bands (src/js/v11-ui-print3d-7rope-*.js)
// print3drope-ref.json: 20 knots by chance as the engine of the app Celtic Knots (C#) lays, settles and skins them: every 40th place of the rope before and after, some
// corners of its skin, the triangles, the volume of each rope and the box. MANY=n in the environment: n more random settings
const fs = require('fs'), path = require('path');
module.exports = ({ run, need, near, print }) => {
  const J = JSON.stringify, js = src => JSON.parse(run(`JSON.stringify((() => { ${src} })())`)), many = +process.env.MANY || 24;
  let seed = 11; const luck = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, pick = list => list[Math.floor(luck() * list.length)], whole = (low, high) => low + Math.floor(luck() * (high - low + 1));

  /* ---------------- the same rope as in the app ---------------- */
  const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'print3drope-ref.json'), 'utf8')), step = 40; let worst = 0;
  run(`globalThis.rpTry = (text, step, begin, rest, skin) => {
    const got = ckdRead(text), f = ckdFigure(got.d), v = got.lay, lay = { give: v[0], loose: v[1], stiff: v[2], twist: v[3], natural: v[4], kind: v[5], flat: v[9] === 1, still: v[10] === 1, ground: v[11], depth: v[12], wide: v[13], solid: v[14] === 1 };
    const strands = ckdRound(f).map(c => ({ pts: c.pts, closed: c.closed, col: '#123456', cross: c.cross.map(k => ({ at: k.index, over: k.over, other: k.twin.course, otherAt: k.twin.index })) }));
    const knot = rpKnot({ strands, width: got.d.width, unit: 1, mid: [got.d.W, got.d.H], grid: [got.d.W, got.d.H], turn: v[15] }), S = rpSettle(knot, lay, rpSizes(knot, lay, v[8], v[16]));
    const off = rows => { let far = 0; rows.forEach((x, i) => { far = Math.max(far, Math.abs([S.X(), S.Y(), S.Z()][i % 3][Math.floor(i / 3) * step] - x)); }); return far; }, a = off(begin); while (!S.step()) {} const b = off(rest);
    const look = { kind: lay.kind, twist: lay.twist, natural: lay.natural, give: lay.give, flat: lay.flat, pieces: v[6], around: Math.max(v[7], 4 * RP_PLIES[lay.kind]) }, cubes = rpCubes(S.X(), S.Y(), S.Z(), 2.4 * S.radius), parts = knot.courses.map((_, i) => { const one = rpSkin(S, i, cubes, look); one.run(Infinity); return one; });
    const built = rpBuild(S, parts, { solid: lay.solid, name: 'x' }), P = built.single.pts, T = built.single.tri, hi = [0, 0, 0]; let c = 0, volume = 0; skin.forEach((x, i) => { c = Math.max(c, Math.abs(parts[0].pts[3 * Math.floor(i / 3) * 37 * step + i % 3] - x)); }); P.forEach((x, i) => { if (x > hi[i % 3]) hi[i % 3] = x; });
    for (let q = 0; q < T.length; q += 3) { const [i, j, k] = [3 * T[q], 3 * T[q + 1], 3 * T[q + 2]]; volume += P[i] * (P[j + 1] * P[k + 2] - P[j + 2] * P[k + 1]) - P[i + 1] * (P[j] * P[k + 2] - P[j + 2] * P[k]) + P[i + 2] * (P[j] * P[k + 1] - P[j + 1] * P[k]); }
    return { a, b, c, n: S.count, tri: T.length / 3, box: hi.map(x => x / 1000), volume: volume / 6e9, fine: built.fine };
  };`);
  ref.forEach((one, i) => {
    const got = js(`return rpTry(${J(one.text)}, ${step}, ${J(one.begin)}, ${J(one.rest)}, ${J(one.skin)});`), name = `as in the app, knot ${i}`, sum = one.volumes.reduce((s, v) => s + v, 0); worst = Math.max(worst, got.b);
    need(`${name}: as many places and triangles`, got.n === one.count && got.tri === one.triangles, `${got.n} for ${one.count}, ${got.tri} for ${one.triangles}`); need(`${name}: laid the same`, got.a < 2e-5, got.a); need(`${name}: settled the same`, got.b < 3e-3 && got.c < 3e-3, `${got.b}, skin ${got.c} of a half square`);
    near(`${name}: volume`, got.volume, sum, sum * 1e-4); got.box.forEach((v, k) => near(`${name}: ${'XYZ'[k]}`, v, one.box[k], 2e-3)); need(`${name}: tidy`, got.fine);
  });

  /* ---------------- every kind, at the size asked for ---------------- */
  const measure = (name, mesh) => {
    const { pts, tri } = mesh, V = pts.length / 3, ways = new Set(), seen = new Set(), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; let volume = 0, flat = 0, bad = 0, whole = true;
    for (let i = 0; i < pts.length; i++) { if (!Number.isInteger(pts[i])) whole = false; const v = pts[i] / 1000; if (v < lo[i % 3]) lo[i % 3] = v; if (v > hi[i % 3]) hi[i % 3] = v; } for (let v = 0; v < V; v++) seen.add(pts[3 * v] + ' ' + pts[3 * v + 1] + ' ' + pts[3 * v + 2]);
    for (let t = 0; t < tri.length; t += 3) {
      const [a, b, c] = [3 * tri[t], 3 * tri[t + 1], 3 * tri[t + 2]], ux = pts[b] - pts[a], uy = pts[b + 1] - pts[a + 1], uz = pts[b + 2] - pts[a + 2], vx = pts[c] - pts[a], vy = pts[c + 1] - pts[a + 1], vz = pts[c + 2] - pts[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (!nx && !ny && !nz) flat++; volume += pts[a] * nx + pts[a + 1] * ny + pts[a + 2] * nz; for (let j = 0; j < 3; j++) { const key = tri[t + j] * V + tri[t + (j + 1) % 3]; if (ways.has(key)) bad++; ways.add(key); }
    }
    ways.forEach(key => { if (!ways.has((key % V) * V + Math.floor(key / V))) bad++; }); need(`${name}: closed, nothing flat, corners apart, whole numbers`, !bad && !flat && seen.size === V && whole && tri.length > 0, `${bad} edges, ${flat} flat, ${V - seen.size} twins`); return { lo, hi, volume: volume / 6e9 };
  };
  const ids = { 'celtic-designer': 'rp_', 'celtic-knots': 'rk_', 'knot-shapes': 'rs_' }; let shapes = 0, slow = [0, ''];
  run(`globalThis.rpPut = (id, P, V) => { const R = P3D_REAL[id], pre = { 'celtic-designer': 'rp_', 'celtic-knots': 'rk_', 'knot-shapes': 'rs_' }[id], own = {}; Object.entries(V).forEach(([k, v]) => { own[['kind', 'tol', 'thin'].includes(k) ? k : pre + k] = v; }); return [Object.assign(R.params ? R.params() : gxParams(id), P), Object.assign(ctlDefaults(R.settings), { kind: 'rope', tol: 0.02, thin: 0.8 }, own)]; };`);
  const make = (id, P, V, width) => {
    const from = Date.now(), d = js(`const [P, V] = rpPut('${id}', ${J(P)}, ${J(V)}), d = P3D_REAL['${id}'].make(P, V, ${width}); return d.none ? d : { W: d.W, D: d.D, H: d.H, volume: d.volume, wall: d.wall, shells: d.shells, show: d.show.length, single: d.single, bodies: d.bodies.length > 1 ? d.bodies : [], names: d.bodies.map(b => b.name), notes: d.notes.map(n => n.text || n) };`), ms = Date.now() - from, name = `${id} ${J(P)} ${J(V)} ${width}`; if (ms > slow[0]) slow = [ms, name]; if (d.none) return d;
    const m = measure(name, d.single), low = Math.min(...m.lo); shapes++; near(`${name}: width`, m.hi[0], width, 2e-3); [d.W, d.D, d.H].forEach((v, i) => near(`${name}: ${'XYZ'[i]} as said`, m.hi[i], v, 2e-3)); near(`${name}: volume as said`, d.volume, m.volume, m.volume * 1e-4 + 0.02); need(`${name}: stands on 0`, m.lo.every(v => Math.abs(v) < 1e-9), low);
    if (d.bodies.length) { const sum = d.bodies.reduce((s, b, i) => { const one = measure(`${name}, body ${i + 1}`, b.mesh).volume; need(`${name}, body ${i + 1}: volume above 0`, one > 0, one); return s + one; }, 0); near(`${name}: the bodies together`, sum, m.volume, m.volume * 1e-3 + 0.1); }
    need(`${name}: says how thick`, /mm thick/.test(d.notes.join(' '))); d.name = name; return d;
  };
  for (const id of Object.keys(ids)) for (const kind of ['rope', 'base', 'band', 'bandbase']) { const d = make(id, {}, { kind, ground: kind === 'rope' || kind === 'band' ? '0' : '1' }, 100); need(`${id}, ${kind}: made`, !d.none, d.none); if (d.none) continue; need(`${id}, ${kind}: at most 400000 triangles`, d.single.tri.length / 3 <= 400000); need(`${id}, ${kind}: a shape underneath only when asked`, d.names.includes('Shape underneath') === /base/.test(kind)); }
  let none = 0; for (let i = 0; i < many; i++) {
    const id = pick(Object.keys(ids)), P = id === 'celtic-designer' ? { cols: whole(2, 7), rows: whole(2, 7), colour: pick(['one', 'each']), band: whole(25, 85), angle: pick([0, 0, 30, 45]) } : id === 'celtic-knots' ? { band: whole(25, 60) } : {};
    const V = { kind: pick(['rope', 'rope', 'base', 'band', 'bandbase']), rope: String(whole(0, 5)), twist: whole(0, 100), uneven: whole(0, 100), ground: String(whole(0, 8)), depth: whole(-95, 95), wide: whole(50, 250), sim: luck() < 0.8, stiff: whole(0, 100), give: whole(0, 100), loose: whole(0, 100), flat: luck() < 0.6, tall: luck() < 0.2 ? whole(60, 180) : 0, tol: pick([0.02, 0.02, 0.05]) };
    const d = make(id, P, V, whole(60, 200)); if (d.none) none++; else if (V.tall) near(`${d.name}: length`, d.D, V.tall, 2e-3);
  }
  need('most knots by chance can be made', none <= many / 4, none);

  /* ---------------- over and under, touching, thickness, depth ---------------- */
  // at each crossing the rope that goes over lies higher, and the two touch: their middles are nearer than twice the radius
  for (const [ground, loose] of [[0, 50], [0, 100], [1, 30], [4, 50], [8, 80]]) {
    const got = js(`RP_REST.length = 0; const [P, V] = rpPut('celtic-designer', { cols: 5, rows: 4 }, { ground: '${ground}', loose: ${loose}, pieces: 4 }); P3D_REAL['celtic-designer'].make(P, V, 100); const S = RP_REST[0].S, X = S.X(), Y = S.Y(), Z = S.Z(), spots = []; S.rows.forEach((row, i) => S.knot.courses[i].cross.forEach(k => { if (!k.over) return; const find = (line, no, at) => line.from + Math.round(at / line.space) % line.count, a = find(row, i, row.course.at[k.index]), b = find(S.rows[k.other], k.other, S.rows[k.other].course.at[k.otherIndex]); let far = Infinity; for (let u = -3; u <= 3; u++) for (let v = -3; v <= 3; v++) { const p = Math.max(0, Math.min(S.count - 1, a + u)), q = Math.max(0, Math.min(S.count - 1, b + v)); far = Math.min(far, Math.hypot(X[p] - X[q], Y[p] - Y[q], Z[p] - Z[q])); } spots.push([Z[a] - Z[b], far / S.radius]); })); return spots;`);
    need(`rope on shape ${ground}: crossings`, got.length > 10, got.length); need(`rope on shape ${ground}: over is over`, got.every(one => one[0] > 0), J(got.map(one => one[0].toFixed(2)))); need(`rope on shape ${ground}: every crossing touches`, got.every(one => one[1] < 2 && one[1] > 1), J(got.map(one => one[1].toFixed(2))));
  }
  for (const [thick, width] of [[3, 100], [6, 100], [5, 200]]) { const d = make('celtic-designer', { cols: 5, rows: 5 }, { thick, flat: false }, width); need(`rope of ${thick} mm: said`, d.notes.some(text => text.includes(`The rope is ${thick} mm thick.`)), J(d.notes)); near(`rope of ${thick} mm: thinnest place`, d.wall, thick, 0.01); }
  for (const high of [1, 2.4]) { const d = make('celtic-designer', { cols: 5, rows: 5 }, { kind: 'band', high }, 100); near(`band of ${high} mm: twice as high where one lies on another`, d.H, 2 * high, 0.16 * high); need(`band of ${high} mm: needs no supports`, d.notes.some(text => /needs no supports/.test(text))); }
  { const d = make('celtic-designer', { cols: 5, rows: 5 }, { kind: 'base', ground: '1', deepmm: 25, widemm: 140 }, 100); need('depth and width of the shape underneath in mm', d.notes.some(text => text.includes('25 mm deep and 140 mm wide')), J(d.notes)); need('a shape underneath as a picture only', make('celtic-designer', {}, { ground: '1' }, 100).show === 1); }
  need('too thin for the thinnest wall', /thinner than your thinnest wall/.test(make('celtic-designer', { cols: 12, rows: 12 }, { thin: 3 }, 60).none || ''));

  /* ---------------- in small steps, and once settled not again ---------------- */
  { const got = js(`RP_REST.length = 0; const R = P3D_REAL['celtic-designer'], [P, V] = rpPut('celtic-designer', { cols: 6, rows: 6 }, {}), job = R.begin(P, V, 100); let data = null, steps = 0, looks = 0, last = 0, back = false; while (!data) { data = job.step(1); steps++; if (job.part < last) back = true; last = job.part; if (steps === 3) { const seen = job.look(); looks = seen ? seen.length : 0; } }
      const S = RP_REST[0].S, once = R.make(P, V, 100), same = J3(once) === J3(data); function J3(d) { return d.volume.toFixed(6) + ' ' + d.single.pts.length + ' ' + d.single.pts.slice(0, 3000).join(); }
      const turned = R.make(P, Object.assign({}, V, { rp_twist: 20, rp_rope: '4' }), 100), kept = RP_REST.length === 1 && RP_REST[0].S === S, other = R.make(P, Object.assign({}, V, { rp_loose: 90 }), 100); return { steps, looks, back, part: job.part, same, kept, more: RP_REST.length };`);
    need('made in many small steps', got.steps > 5, got.steps); need('a picture of the rope on its way', got.looks > 0); need('the share done only grows', !got.back && got.part <= 1.0001, J(got)); need('in small steps the same as at once', got.same); need('another twist does not settle it again', got.kept); need('another looseness does', got.more === 2, got.more); }

  /* ---------------- the settings of a knot from the app and back ---------------- */
  for (let i = 0; i < 40; i++) {
    const cent = () => +(whole(0, 100) / 100).toFixed(2), row = [cent(), cent(), cent(), cent(), cent(), whole(0, 5), pick([24, 4, 9, 40]), pick([72, 12, 36, 60]), 100, whole(0, 1), whole(0, 1), whole(0, 8), +(whole(-95, 95) / 100).toFixed(2), +(whole(10, 500) / 100).toFixed(2), whole(0, 1), 0, pick([0, 0, 80, 120.5])], text = row.join(',');
    const back = js(`const P = { lay: '${text}' }, V = Object.assign(ctlDefaults(P3D_REAL['celtic-designer'].settings), { kind: 'rope' }); rpSeen = null; rpLoad(P, V, 'kind'); const own = state.generators.ext[CKD_ID]; state.generators.ext[CKD_ID] = Object.assign({}, own, P); rpSeen = null; rpSave({ lay: 'other' }, V); const now = state.generators.ext[CKD_ID].lay; state.generators.ext[CKD_ID] = own; return now;`); need(`settings of the app and back: ${text}`, back === text || (back === '' && text === js('return CKD_LAY.join();')), back);
  }

  /* ---------------- any woven pattern ---------------- */
  { const got = js(`const ring = x => Array.from({ length: 120 }, (_, i) => [x + 20 * Math.cos(i * TAU / 120), 20 * Math.sin(i * TAU / 120)]), a = ring(-10), b = ring(10), strands = [{ pts: a, closed: true, col: '#aa3333', cross: [{ at: 20, over: true, other: 1, otherAt: 40 }, { at: 100, over: false, other: 1, otherAt: 80 }] }, { pts: b, closed: true, col: '#3333aa', cross: [{ at: 40, over: false, other: 0, otherAt: 20 }, { at: 80, over: true, other: 0, otherAt: 100 }] }];
      const R = rpEntry('zz_', (P, band) => ({ strands, width: band ? band / 20 : 4 })), V = Object.assign(ctlDefaults(R.settings), { kind: 'rope', tol: 0.02, thin: 0.8 }), d = R.make({}, V, 80), e = R.make({}, Object.assign({}, V, { kind: 'band' }), 80); return { d: d.none || { single: d.single, n: d.bodies.length, W: d.W }, e: e.none || { single: e.single, n: e.bodies.length, W: e.W } };`);
    for (const key of ['d', 'e']) { need(`two rings by hand, ${key}: made`, typeof got[key] === 'object', got[key]); if (typeof got[key] !== 'object') continue; measure(`two rings by hand, ${key}`, got[key].single); near('two rings by hand: width', got[key].W, 80, 2e-3); need('two rings by hand: two bodies', got[key].n === 2); } }

  print(`print3drope: ${ref.length} knots as in the app (settled within ${worst.toExponential(1)} of a half square), ${shapes} ropes and bands closed and at size, ${none} of ${many} by chance too thin; slowest ${slow[1].slice(0, 60)} (${slow[0]} ms)`);
};
