// 3D print, the real shapes of the solids and of the curves in space (src/js/v11-ui-print3d-3solids.js, -4tubes.js)
// MANY=n in the environment: n more random settings of each kind
module.exports = async ({ run, need, near, print }) => {
  const js = src => JSON.parse(run(`JSON.stringify((() => { ${src} })())`)), many = +process.env.MANY || 6;
  let shapes = 0, triangles = 0, slow = [0, ''], none = 0;
  const make = (id, over, V, width) => {
    const from = Date.now(), got = js(`const def = P3D_REAL['${id}'], P = Object.assign(def.params ? def.params(${over.variation || 0}) : gxParams('${id}'), ${JSON.stringify(over)}), V = {}; def.settings.forEach(one => { V[one.k] = one.def; }); Object.assign(V, ${JSON.stringify(V)}); return def.make(P, V, ${width});`), ms = Date.now() - from;
    if (ms > slow[0]) slow = [ms, `${id} ${JSON.stringify(over)} ${JSON.stringify(V)}`]; return got;
  };
  const began = Date.now(), mark = what => { if (process.env.TIMES) print(`${what}: ${Date.now() - began} ms`); };
  const vec = (pts, v) => [pts[3 * v], pts[3 * v + 1], pts[3 * v + 2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a);

  // every edge once each way, no two corners in one place, every triangle with an area: after the numbers have become float32
  const measure = (name, mesh) => {
    const { pts, tri } = mesh, V = pts.length / 3, small = Float32Array.from(pts, v => v / 1000), key = new Set(), edges = new Map(), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; let flat = 0, volume = 0, bad = 0, foot = 0, turned = 0, whole = true;
    for (let v = 0; v < pts.length; v++) { if (!Number.isInteger(pts[v])) whole = false; lo[v % 3] = Math.min(lo[v % 3], pts[v] / 1000); hi[v % 3] = Math.max(hi[v % 3], pts[v] / 1000); }
    for (let v = 0; v < V; v++) key.add(small[3 * v] + ' ' + small[3 * v + 1] + ' ' + small[3 * v + 2]);
    for (let t = 0; t < tri.length; t += 3) {
      const p = [0, 1, 2].map(j => vec(small, tri[t + j])), n = cross(sub(p[1], p[0]), sub(p[2], p[0])); if (!(len(n) > 0)) flat++; volume += dot(p[0], n) / 6;
      if (p.every(one => one[2] === 0)) { if (n[2] >= 0) turned++; foot -= n[2] / 2; }
      for (let j = 0; j < 3; j++) { const one = tri[t + j] * V + tri[t + (j + 1) % 3]; edges.set(one, (edges.get(one) || 0) + 1); }
    }
    edges.forEach((n, one) => { if (n !== 1 || edges.get((one % V) * V + Math.floor(one / V)) !== 1) bad++; });
    need(`${name}: every edge belongs to two triangles, once each way`, bad === 0, `${bad} edges`); need(`${name}: no two corners in one place`, key.size === V, V - key.size); need(`${name}: no triangle without an area`, flat === 0 && turned === 0, `${flat} flat, ${turned} turned over on the bed`); need(`${name}: whole thousandths`, whole);
    need(`${name}: volume above 0`, volume > 0, volume); shapes++; triangles += tri.length / 3;
    return { volume, lo, hi, foot };
  };
  // does the surface go through itself? The edges of all triangles against all others near them (found with a tree of boxes)
  const crossings = mesh => {
    const { pts, tri } = mesh, n = tri.length / 3, box = new Float64Array(6 * n), mid = new Float64Array(3 * n), ids = Int32Array.from({ length: n }, (_, i) => i);
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const u = pts[3 * tri[3 * i] + a], v = pts[3 * tri[3 * i + 1] + a], w = pts[3 * tri[3 * i + 2] + a]; box[6 * i + a] = Math.min(u, v, w); box[6 * i + 3 + a] = Math.max(u, v, w); mid[3 * i + a] = u + v + w; }
    const build = (from, to) => {
      const own = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (let i = from; i < to; i++) for (let a = 0; a < 3; a++) { own[a] = Math.min(own[a], box[6 * ids[i] + a]); own[a + 3] = Math.max(own[a + 3], box[6 * ids[i] + a + 3]); }
      if (to - from < 5) return { own, from, to }; const wide = [0, 1, 2].map(a => own[a + 3] - own[a]), axis = wide.indexOf(Math.max(...wide)); ids.subarray(from, to).sort((p, q) => mid[3 * p + axis] - mid[3 * q + axis]); const half = (from + to) >> 1; return { own, one: build(from, half), two: build(half, to) };
    };
    const tree = build(0, n); let hits = 0;
    for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) {
      const v = tri[3 * k + j], w = tri[3 * k + (j + 1) % 3]; if (v > w) continue; const p = vec(pts, v), q = vec(pts, w), lo = [0, 1, 2].map(a => Math.min(p[a], q[a])), hi = [0, 1, 2].map(a => Math.max(p[a], q[a])), todo = [tree];
      while (todo.length) {
        const node = todo.pop(), o = node.own; if (o[0] > hi[0] || o[1] > hi[1] || o[2] > hi[2] || o[3] < lo[0] || o[4] < lo[1] || o[5] < lo[2]) continue; if (node.one) { todo.push(node.one, node.two); continue; }
        for (let s = node.from; s < node.to; s++) {
          const i = ids[s], t0 = tri[3 * i], t1 = tri[3 * i + 1], t2 = tri[3 * i + 2]; if (t0 === v || t1 === v || t2 === v || t0 === w || t1 === w || t2 === w) continue;
          const a = vec(pts, t0), b = vec(pts, t1), c = vec(pts, t2), m = cross(sub(b, a), sub(c, a)), long = len(m), dp = dot(m, sub(p, a)) / long, dq = dot(m, sub(q, a)) / long; if (!(dp * dq < 0) || Math.min(Math.abs(dp), Math.abs(dq)) < 2) continue;        // 2 thousandths: rounding
          const t = dp / (dp - dq), x = [0, 1, 2].map(e => p[e] + (q[e] - p[e]) * t); if ([[a, b], [b, c], [c, a]].every(([u, e]) => dot(cross(sub(e, u), sub(x, u)), m) / long / len(sub(e, u)) > 2)) hits++;
        }
      }
    }
    return hits;
  };
  // the parts of a mesh that hang together
  const parts = mesh => { const root = new Int32Array(mesh.pts.length / 3).map((_, i) => i), find = v => { while (root[v] !== v) { root[v] = root[root[v]]; v = root[v]; } return v; }; for (let i = 0; i < mesh.tri.length; i += 3) { root[find(mesh.tri[i])] = find(mesh.tri[i + 1]); root[find(mesh.tri[i + 1])] = find(mesh.tri[i + 2]); } return new Set([...root].map((_, i) => find(i))).size; };
  // the highest place of the surface above x, y (mm)
  const topAt = (mesh, x, y) => { const { pts, tri } = mesh; let best = -Infinity; x *= 1000; y *= 1000; for (let t = 0; t < tri.length; t += 3) { const a = 3 * tri[t], b = 3 * tri[t + 1], c = 3 * tri[t + 2], den = (pts[b] - pts[a]) * (pts[c + 1] - pts[a + 1]) - (pts[b + 1] - pts[a + 1]) * (pts[c] - pts[a]); if (den <= 0) continue; const u = ((x - pts[a]) * (pts[c + 1] - pts[a + 1]) - (y - pts[a + 1]) * (pts[c] - pts[a])) / den, w = ((pts[b] - pts[a]) * (y - pts[a + 1]) - (pts[b + 1] - pts[a + 1]) * (x - pts[a])) / den; if (u < 0 || w < 0 || u + w > 1) continue; best = Math.max(best, pts[a + 2] + u * (pts[b + 2] - pts[a + 2]) + w * (pts[c + 2] - pts[a + 2])); } return best / 1000; };
  const whole = (name, got, width) => {
    const m = measure(name, got.single); near(`${name}: largest measure`, Math.max(m.hi[0], m.hi[1]), width, 0.012); near(`${name}: box`, Math.max(Math.abs(m.hi[0] - got.W), Math.abs(m.hi[1] - got.D), Math.abs(m.hi[2] - got.H)), 0, 1e-9);
    need(`${name}: stands on 0`, m.lo.every(v => v === 0), m.lo.join()); need(`${name}: volume as said`, Math.abs(m.volume - got.volume) < 1e-4 * got.volume + 0.01, `${m.volume} for ${got.volume}`);
    let sum = 0; if (got.bodies.length > 1) { got.bodies.forEach((one, i) => { sum += measure(`${name}, body ${i + 1}`, one.mesh).volume; }); need(`${name}: the bodies fill the whole, none twice`, Math.abs(sum - m.volume) < 2e-4 * m.volume + 0.02, `${sum} for ${m.volume}`); }
    return m;
  };

  /* ======================== solids ======================== */
  const VOLUME = { tetra: 0.117851130, cube: 1, octa: 0.471404521, dodeca: 7.663118961, icosa: 2.181694991, ttetra: 2.710575995, cubocta: 2.357022604, tcube: 13.599663292, tocta: 11.313708499, rcubocta: 8.714045208, tcubocta: 41.798989873, snubcube: 7.889477400, icosidodeca: 13.835525936, tdodeca: 85.039664559, ticosa: 55.287730758, ricosidodeca: 41.615323782, ticosidodeca: 206.803398875, snubdodeca: 37.616649963 };
  const KINDS = ['raised', 'plain', 'frame', 'hollow', 'colours'], ringArea = pts => pts.reduce((sum, p, i) => { const q = pts[(i + 1) % pts.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  const stand = (P, width, reach) => js(`return so3Stand(Object.assign(gxParams('solids'), ${JSON.stringify(P)}), ${width}, ${reach || 0});`);
  // the smallest distance between the outlines of two fields, on the face (deep 0) and at another depth or on the inner side (shell)
  const apart = (P, V, plan, deep, shell) => run(`(() => { const P = Object.assign(gxParams('solids'), ${JSON.stringify(P)}), S = so3Stand(P, ${V.width}, 0), plan = so3Fields(S, P, ${JSON.stringify(V)}, ${JSON.stringify(plan)}), all = []; let least = Infinity;
    S.F.forEach((f, i) => plan.fields[i].forEach(field => all.push(field.loops.flatMap(loop => loop.map((p, j) => { const q = loop[(j + 1) % loop.length], up = [so3At(plan.frames[i], p, 0), so3At(plan.frames[i], q, 0)], low = ${shell ? `up.map(one => SLD.mul(one, ${shell}))` : `[so3At(plan.frames[i], p, ${deep}), so3At(plan.frames[i], q, ${deep})]`}; return [up, low]; })))));
    const ends = list => { const o = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; list.forEach(two => two.flat().forEach(p => p.forEach((v, a) => { o[a] = Math.min(o[a], v); o[a + 3] = Math.max(o[a + 3], v); }))); return o; }, box = all.map(ends);
    all.forEach((one, i) => { for (let j = i + 1; j < all.length; j++) { if ([0, 1, 2].some(a => box[i][a] - box[j][a + 3] > least || box[j][a] - box[i][a + 3] > least)) continue; one.forEach(a => all[j].forEach(b => { for (const s of [0, 1]) least = Math.min(least, so3Apart(a[s][0], a[s][1], b[s][0], b[s][1])); })); } }); return least; })()`);
  for (const solid of Object.keys(VOLUME)) for (const kind of KINDS) {
    const name = `${solid}, ${kind}`, width = 70, got = make('solids', { solid }, { kind }, width); if (!need(`${name}: a shape`, !got.none, got.none)) if (got.none) continue;
    const m = whole(name, got, width), S = stand({ solid }, width), a = S.short, plain = VOLUME[solid] * a ** 3;
    need(`${name}: stands on a face`, m.foot > (kind === 'plain' || kind === 'raised' || kind === 'colours' ? 0.9 : 0.02) * S.F[S.base].length * a * a / 4 / Math.tan(Math.PI / S.F[S.base].length), m.foot); need(`${name}: not higher than wide`, got.H <= width + 1e-6, got.H);
    if (kind === 'plain') near(`${name}: volume`, m.volume / plain, 1, 2e-4);
    if (kind === 'plain') { const at = js(`const P = Object.assign(gxParams('solids'), { solid: '${solid}' }), Q = SLD.solid('${solid}'), six = [0, 1, 2, 3].map(i => Math.floor(i * Q.V.length / 4)); return { ids: six, was: six.map(i => Q.V[i]) }; `), now = at.ids.map(i => vec(got.single.pts, i).map(v => v / 1000)), det = list => dot(sub(list[1], list[0]), cross(sub(list[2], list[0]), sub(list[3], list[0]))); need(`${name}: not mirrored`, Math.abs(det(at.was)) < 1e-6 || Math.abs(det(now) / det(at.was) / a ** 3 - 1) < 0.01, `${det(now)} for ${det(at.was) * a ** 3}`); }
    if (kind !== 'frame' || S.V.length < 40) need(`${name}: does not go through itself`, crossings(got.single) === 0, crossings(got.single));
    if (kind === 'hollow') {   // each opening is a cone towards the middle
      const shell = 1 - 2 / S.rmin, rim = run(`Math.max(so3Rim(so3Stand(Object.assign(gxParams('solids'), { solid: '${solid}' }), ${width}, 0), Math.max(4, 0.8 / ${shell}), Math.max(4, 0.8 / ${shell}), 0), 0.8)`), fields = js(`const P = Object.assign(gxParams('solids'), { solid: '${solid}' }), S = so3Stand(P, ${width}, 0); return so3Fields(S, P, {}, { rim: ${rim}, line: 1.6, lines: true, skip: -1, full: true }).fields;`);
      const open = fields.reduce((sum, list, i) => sum + list.reduce((all, one) => all + one.loops.reduce((v, loop) => v + ringArea(loop), 0), 0) / 1e6 * S.dist[i] / 3, 0); near(`${name}: volume`, m.volume / ((plain - open) * (1 - shell ** 3)), 1, 1e-3); need(`${name}: one piece`, parts(got.single) === 1, parts(got.single));
    }
    if (kind === 'raised') { const area = js(`const P = Object.assign(gxParams('solids'), { solid: '${solid}' }), S = so3Stand(P, ${width}, 0); return so3Fields(S, P, {}, { rim: Math.max(so3Rim(S, 1.6, 0.8, 0.6), 0.801), line: 1.6, lines: true, skip: S.base, full: false }).fields.flat().map(one => one.loops);`).reduce((sum, loops) => sum + loops.reduce((v, loop) => v + ringArea(loop), 0), 0) / 1e6; near(`${name}: volume`, m.volume / (plain - 0.6 * area), 1, 3e-4); }
    if (kind === 'frame') { const reach = js(`return so3Reach(so3Stand(Object.assign(gxParams('solids'), { solid: '${solid}' }), 70, 2));`), T = stand({ solid }, width, 2), r = Math.min(2, got.H), bars = T.edges.reduce((sum, e) => sum + Math.PI * 4 * (e.len - (reach[e.a] + reach[e.b]) * 2), 0) * 0.93; need(`${name}: volume between the bars alone and bars with balls`, got.notes.some(one => one.text) || (m.volume > bars && m.volume < bars / 0.93 + T.V.reduce((sum, _, i) => sum + 4 / 3 * Math.PI * (Math.hypot(reach[i], 1.05) * r) ** 3, 0)), `${m.volume}, ${bars}`); }
  }
  mark('solids');
  // thinner than the thinnest wall is not made
  for (const solid of ['cube', 'dodeca', 'tcubocta', 'octa']) for (const thin of [0.4, 0.8, 1.5]) {
    const P = { solid }, asked = { so_line: 0.1, so_bar: 0.1, so_wall: 0.1, thin }, S = stand(P, 90), say = got => got.notes.filter(one => one.text).length;
    const raised = make('solids', P, Object.assign({ kind: 'raised', so_rise: 0.8 }, asked), 90); whole(`${solid}, thin ${thin}`, raised, 90); need(`${solid}, lines thinner than ${thin}: it says so`, say(raised) === 1, JSON.stringify(raised.notes));
    const rim = run(`so3Rim(so3Stand(Object.assign(gxParams('solids'), ${JSON.stringify(P)}), 90, 0), ${thin}, ${thin}, 0.8)`), wide = apart(P, { width: 90 }, { rim: Math.max(rim, thin / 2 + 0.001), line: thin, lines: true, skip: S.base, full: false }, 0.8); need(`${solid}, lines at the limit of ${thin}`, wide > thin - 0.006 && wide < thin * 1.5 + 0.2, wide);
    const hollow = make('solids', P, Object.assign({ kind: 'hollow' }, asked), 90), shell = 1 - thin / S.rmin; whole(`${solid}, hollow, thin ${thin}`, hollow, 90); need(`${solid}, hollow, thinner than ${thin}: it says so`, say(hollow) === 3, JSON.stringify(hollow.notes));
    // the inner corners against the planes of the faces
    const mid = [0, 1, 2].map(a => { let lo = Infinity, hi = -Infinity; S.V.forEach(p => { lo = Math.min(lo, p[a]); hi = Math.max(hi, p[a]); }); return -lo; }); let wall = Infinity; const pts = hollow.single.pts; for (let v = 0; v < pts.length; v += 3) { const p = [0, 1, 2].map(a => pts[v + a] / 1000 - mid[a]), deep = Math.min(...S.N.map((n, i) => S.dist[i] - dot(n, p))); if (deep > 0.01) wall = Math.min(wall, deep); } need(`${solid}, hollow: walls of ${thin}`, Math.abs(wall - thin) < 0.01, wall);
    const real = run(`so3Rim(so3Stand(Object.assign(gxParams('solids'), ${JSON.stringify(P)}), 90, 0), ${thin / shell}, ${thin / shell}, 0)`), gap = apart(P, { width: 90 }, { rim: Math.max(real, thin / shell / 2 + 0.001), line: thin / shell, lines: true, skip: -1, full: true }, 0, shell); need(`${solid}, hollow: bars of ${thin} inside`, gap > thin - 0.008, gap);
    const frame = make('solids', P, Object.assign({ kind: 'frame' }, asked), 90), m = whole(`${solid}, frame, thin ${thin}`, frame, 90); need(`${solid}, frame, thinner than ${thin}: it says so`, say(frame) === 1); need(`${solid}, frame: bars as high as ${thin}`, Math.min(...(() => { const out = new Set(); for (let v = 2; v < pts.length; v += 3) if (frame.single.pts[v] !== undefined) out.add(frame.single.pts[v]); return [frame.single.pts.filter((z, i) => i % 3 === 2 && z < 3 * thin * 1000).reduce((a, b) => Math.max(a, b), 0) / 1000]; })()) > thin - 0.01, m.hi[2]);
  }
  { const got = make('solids', { solid: 'ticosidodeca' }, { kind: 'frame', thin: 5 }, 40), size = +/(\d+) mm/.exec(got.none || '')?.[1]; need('bars at a limit that leaves no room are refused, with a size', size > 40, got.none); need('at that size it works', !make('solids', { solid: 'ticosidodeca' }, { kind: 'frame', thin: 5 }, size).none && !!make('solids', { solid: 'ticosidodeca' }, { kind: 'frame', thin: 5 }, size - 2).none);
    const wall = make('solids', { solid: 'tetra' }, { kind: 'hollow', thin: 5 }, 40), more = +/(\d+) mm/.exec(wall.none || '')?.[1]; need('a wall at a limit that leaves no room is refused, with a size', more > 40, wall.none); need('at that size the wall fits', !/too small/.test(make('solids', { solid: 'tetra', pat: 'none' }, { kind: 'hollow', thin: 5, so_bar: 5 }, more).none || '')); }
  mark('limits');
  // all patterns, cut corners, mirror images, plates, odd values
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, pick = list => list[Math.floor(rnd() * list.length)], between = (a, b, step) => Math.round((a + rnd() * (b - a)) / step) * step;
  for (const pat of ['none', 'lines', 'star', 'rosette', 'arcs']) for (const kind of ['raised', 'hollow', 'colours']) { const got = make('solids', { solid: 'rcubocta', pat }, { kind }, 100), name = `rcubocta with ${pat}, ${kind}`; need(`${name}: a shape`, !got.none, got.none); whole(name, got, 100); need(`${name}: does not go through itself`, crossings(got.single) === 0); need(`${name}: one piece`, parts(got.single) === 1); }
  for (const cut of [1, 13, 25, 26, 49, 50, 61, 88, 99, 100]) for (const solid of ['tetra', 'cube', 'dodeca']) for (const kind of ['raised', 'plain', 'hollow', 'frame']) { const got = make('solids', { solid, cut }, { kind, thin: 0.2 }, 80), name = `${solid} cut ${cut}, ${kind}`; if (got.none) { none++; need(`${name}: only bars may fail, with a size`, kind === 'frame' && /\d+ mm/.test(got.none), got.none); continue; } whole(name, got, 80); need(`${name}: does not go through itself`, crossings(got.single) === 0); }
  for (const id of ['platonic-dodecahedron', 'platonic-icosahedron', 'archimedean-solids']) for (const variation of [0, 1, 2]) { const got = make(id, { variation }, { kind: 'raised' }, 90); need(`${id}, ${variation}: a shape`, !got.none); whole(`${id}, ${variation}`, got, 90); }
  for (let i = 0; i < many * 6; i++) {
    const P = { solid: pick(Object.keys(VOLUME)), cut: rnd() < 0.4 ? between(0, 100, 1) : 0, mirror: rnd() < 0.5, pat: pick(['none', 'lines', 'star', 'rosette', 'arcs']), angle: between(10, 80, 1), core: between(10, 90, 1), colour: pick(['both', 'faces', 'pattern', 'none']) }, V = { kind: pick(KINDS), so_line: between(0.1, 6, 0.05), so_rise: between(0, 5, 0.05), so_fill: between(0.1, 3, 0.05), so_bar: between(0.1, 14, 0.05), so_wall: between(0.1, 9, 0.05), so_open: pick(['pattern', 'window']), thin: pick([0.1, 0.2, 0.8, 2]), tol: pick([0.02, 0.005]) }, width = between(12, 260, 0.5), name = `random solid ${i} ${JSON.stringify(P)} ${JSON.stringify(V)} ${width}`, got = make('solids', P, V, width);
    if (got.none) { none++; need(`${name}: a clear reason`, /\d+ mm|no opening/.test(got.none), got.none); continue; }
    whole(name, got, width); if (got.single.tri.length < 60000) need(`${name}: does not go through itself`, crossings(got.single) === 0, crossings(got.single)); need(`${name}: one piece`, V.kind === 'hollow' ? true : parts(got.single) === 1, parts(got.single));
  }
  mark('patterns');
  // the three levels of precision: curves on faces and round bars against the true ones
  for (const tol of [0.02, 0.005, 0.002]) {
    const far = run(`(() => { const P = Object.assign(gxParams('solids'), { solid: 'cube', pat: 'arcs' }), S = so3Stand(P, 100, 0), plan = so3Fields(S, P, { tol: ${tol} }, { rim: 1.5, line: 2, lines: true, skip: S.base, full: false }); let most = 0, n = 0; plan.fields.flat().forEach(one => one.loops.forEach(loop => loop.forEach((p, i) => { const q = loop[(i + 1) % loop.length], m = [(p[0] + q[0]) / 2000, (p[1] + q[1]) / 2000], near = Math.min(...[[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([a, b]) => { const u = m[0] - m[1], w = m[0] + m[1]; return [Math.hypot(u - a * 0, w) , 0].slice(0, 0); }), ...[0, 1, 2, 3].flatMap(c => { const t = c * Math.PI / 2, r = Math.hypot(m[0] - 50 * Math.SQRT2 * Math.cos(t), m[1] - 50 * Math.SQRT2 * Math.sin(t)); return [Math.abs(r - 49), Math.abs(r - 51)]; })); if (near < 0.3) { n++; most = Math.max(most, near); } }))); return [most, n]; })()`);
    need(`arcs on a cube at ${tol}: ${far[0].toFixed(4)} from the true ones`, far[1] > 60 && far[0] <= tol + 0.0015, far.join());
    const got = make('solids', { solid: 'cube' }, { kind: 'frame', so_bar: 6, tol }, 100), { pts, tri } = got.single, ring = []; let most = 0, n = 0;
    whole(`frame at ${tol}`, got, 100); for (let t = 0; t < tri.length; t += 3) { const p = [0, 1, 2].map(j => vec(pts, tri[t + j]).map(v => v / 1000)), c = [0, 1, 2].map(a => (p[0][a] + p[1][a]) / 2), up = Math.min(p[0][2], p[1][2], p[2][2]) < 12 && Math.max(p[0][2], p[1][2], p[2][2]) > 80; if (up && c[0] < 50 && c[1] < 50) ring.push(c); }
    const lo = [0, 1].map(a => Math.min(...ring.map(c => c[a]))), hi = [0, 1].map(a => Math.max(...ring.map(c => c[a]))), axis = lo.map((v, a) => (v + hi[a]) / 2); ring.forEach(c => { n++; most = Math.max(most, Math.abs(Math.hypot(c[0] - axis[0], c[1] - axis[1]) - 3)); });
    need(`bars at ${tol}: ${most.toFixed(4)} from round`, n > 8 && most <= tol + 0.0015, `${most} at ${n} places`);
  }

  mark('precision');
  /* ======================== curves in space ======================== */
  // the curve once more, written here on its own: as on the screen, y down, z towards the eye
  const torus = P => { const gcd = (a, b) => (b ? gcd(b, a % b) : a), g = gcd(P.p, P.q), r = P.tube / 100, q3 = P.point / 100; return Array.from({ length: g }, (_, c) => t => { const s = t * 2 * Math.PI / g, phi = P.q * s - Math.PI / 2, th = P.p * s + c * 2 * Math.PI / P.q, rr = 1 + r * ((1 - q3) * Math.cos(th) + q3 * Math.cos(3 * th)); return [rr * Math.cos(phi), rr * Math.sin(phi), (P.flip ? -r : r) * Math.sin(th)]; }); };
  const sample = (loops, M) => loops.map(at => Array.from({ length: M }, (_, i) => at(i / M))), longOf = list => list.reduce((sum, p, i) => sum + len(sub(list[(i + 1) % list.length], p)), 0);
  const said = got => +/([\d.,]+) mm thick/.exec(got.notes.map(one => one.text || one).filter(one => /^The strand is/.test(one))[0])[1].replace(',', '.');
  const defaults = js(`return [gxParams('torus-knots'), gxParams('lissajous-3d')];`), TK = ['flat', 'foot', 'base', 'free'];
  const list = [[3, 2], [2, 3], [5, 2], [7, 2], [2, 5], [4, 3], [5, 3], [8, 3], [3, 4], [5, 4], [9, 4], [3, 1], [6, 1], [2, 2], [4, 2], [6, 2], [3, 3], [6, 3], [6, 4], [12, 5], [20, 3]];
  let tubes = 0;
  for (const [i, [p, q]] of list.entries()) for (const kind of i < 5 || many > 6 ? TK : ['flat', TK[1 + i % 3]]) {
    const P = Object.assign({}, defaults[0], { p, q, flip: (p + q) % 2 === 1 }), name = `(${p}, ${q}) ${kind}`, width = 120, got = make('torus-knots', P, { kind, thin: 0.4, tu_gap: 0.6 }, width); if (got.none) { none++; need(`${name}: refused only for its size, with a width`, /\d+ mm/.test(got.none), got.none); const size = +/(\d+) mm/.exec(got.none)[1]; need(`${name}: works at ${size} mm`, !make('torus-knots', P, { kind, thin: 0.4, tu_gap: 0.6 }, size).none); continue; }
    const m = whole(name, got, width), d = said(got), loops = torus(P), M = Math.ceil(1600 / loops.length), pts = sample(loops, M), g = loops.length; tubes++;
    need(`${name}: number of parts`, parts(got.single) === (kind === 'base' ? 1 : g), parts(got.single)); if (kind !== 'free') need(`${name}: stands flat`, m.foot > d, m.foot);
    if ((kind === 'flat' && (p * q < 17 || many > 6)) || got.single.tri.length < 150000) need(`${name}: does not go through itself`, crossings(got.single) === 0, crossings(got.single));
    if (kind === 'free') {
      const far = (width - d) / (2 * Math.max(...pts.flat().map(v => Math.hypot(v[0], v[1])))), span = [0, 1].map(a => { const all = pts.flat().map(v => v[a]); return Math.max(...all) - Math.min(...all); }), k = (width - d) / Math.max(...span), long = pts.reduce((sum, one) => sum + longOf(one), 0) * k; near(`${name}: volume = area times length`, m.volume / (Math.PI * d * d / 4 * long), 1, 0.012);
      // the smallest distance between strands: places of one strand at least half a turn of the curve apart
      let least = Infinity; pts.forEach((one, i) => pts.slice(i).forEach((two, jj) => one.forEach((a, s) => two.forEach((b, t) => { if (!jj) { const away = Math.min(Math.abs(s - t), M - Math.abs(s - t)); if (away < M / Math.max(p, q) * g * 0.35) return; } const v = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (v < least) least = v; })))); need(`${name}: strands stay apart`, least * k > d + 0.6 - 0.02, `${least * k} for ${d}`); need(`${name}: size`, far > 0);
    }
    // what is above on the screen is above in the print, at every crossing of the flat knot and the one in space
    if (kind === 'flat' && p * q < 40) {
      const all = pts.flat(), xs = all.map(v => v[0]), ys = all.map(v => -v[1]), lo = [Math.min(...xs), Math.min(...ys)], k = (width - d) / Math.max(Math.max(...xs) - lo[0], Math.max(...ys) - lo[1]), at = v => [(v[0] - lo[0]) * k + d / 2, (-v[1] - lo[1]) * k + d / 2]; let wrong = 0, seen = 0;
      const drawn = js(`state.mode = 'generators'; state.generators.activeId = 'torus-knots'; state.generators.ext['torus-knots'] = ${JSON.stringify(Object.assign({}, P, { frame: false }))}; state.generators.stepIndex = 4; const c = makeCapture(); delete state.generators.ext['torus-knots']; return c.lines.map(l => l.pts);`), drawR = Math.max(...drawn.flat().map(v => Math.hypot(v[0], v[1]))), curveR = Math.max(...all.map(v => Math.hypot(v[0], v[1])));
      const spots = []; pts.forEach((one, i) => pts.slice(i).forEach((two, jj) => { for (let s = 0; s < M; s++) for (let t = jj ? 0 : s + 2; t < M; t++) { if (!jj && s === 0 && t === M - 1) continue; const a = one[s], b = one[(s + 1) % M], c = two[t], e = two[(t + 1) % M]; if (Math.abs(a[0] - c[0]) > 0.05 || Math.abs(a[1] - c[1]) > 0.05) continue; const den = (b[0] - a[0]) * (e[1] - c[1]) - (b[1] - a[1]) * (e[0] - c[0]); if (Math.abs(den) < 1e-12) continue; const u = ((c[0] - a[0]) * (e[1] - c[1]) - (c[1] - a[1]) * (e[0] - c[0])) / den, w = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den; if (u < 0 || u >= 1 || w < 0 || w >= 1) continue; spots.push({ x: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], one: sub(b, a), two: sub(e, c) }); } }));
      need(`${name}: number of crossings`, spots.length === p * (q - 1), `${spots.length} for ${p * (q - 1)}`);
      spots.forEach(({ x, one, two }) => {
        // the line that is not broken here on the screen: the one that a drawn piece follows through this place
        const spot = x.map(v => v * drawR / curveR), follows = dir => { const n = Math.hypot(dir[0], dir[1]); return drawn.some(line => line.some((v, i) => { const w = line[i + 1]; if (!w) return false; const sx = w[0] - v[0], sy = w[1] - v[1], s = Math.hypot(sx, sy), t = ((spot[0] - v[0]) * sx + (spot[1] - v[1]) * sy) / (s * s); return t > -0.01 && t < 1.01 && Math.hypot(v[0] + sx * t - spot[0], v[1] + sy * t - spot[1]) < 0.05 && Math.abs(sx * dir[1] - sy * dir[0]) / s / n < 0.12; })); }, first = follows(one), second = follows(two); if (first === second) return;      // side by side, or no gap here
        const over = first ? one : two, under = first ? two : one, step = v => { const n = Math.hypot(v[0], v[1]), away = 0.62 * d; return [[1, 0], [-1, 0]].map(([sign]) => { const spotted = at([x[0], x[1]]); return topAt(got.single, spotted[0] + sign * v[0] / n * away, spotted[1] - sign * v[1] / n * away); }).reduce((a, b) => a + b, 0); }; seen++; if (!(step(over) > step(under) + 0.2)) wrong++;
      });
      if (p < 9) need(`${name}: over and under as on the screen`, wrong === 0 && seen >= Math.min(spots.length, Math.ceil(spots.length * 0.6)), `${wrong} wrong of ${seen} looked at, ${spots.length} crossings`);
    }
  }
  mark('knots');
  // the three levels of precision. In space: places on the surface against the curve itself; where the whole lies on the bed does not count, so it is first moved to fit
  for (const tol of [0.02, 0.005, 0.002]) {
    const got = make('torus-knots', {}, { kind: 'free', tol, tu_d: 6 }, 100), loops = torus(defaults[0]), M = 6000, pts = sample(loops, M)[0], { pts: X, tri } = got.single, span = [0, 1].map(a => Math.max(...pts.map(p => p[a])) - Math.min(...pts.map(p => p[a]))), k = 94 / Math.max(...span), own = pts.map(p => [p[0] * k, -p[1] * k, p[2] * k]), lo = [0, 1, 2].map(a => Math.min(...own.map(p => p[a]))), spots = [];
    own.forEach(p => { p[0] += 3 - lo[0]; p[1] += 3 - lo[1]; p[2] += 3 - lo[2]; }); const step = Math.max(3, Math.floor(tri.length / 3 / 1500) * 3 + 3);
    for (let t = 0; t < tri.length; t += step) for (const way of [[1, 1, 1], [1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 0, 0]]) { const sum = way[0] + way[1] + way[2], p = [0, 1, 2].map(j => vec(X, tri[t + j])); spots.push([0, 1, 2].map(a => (p[0][a] * way[0] + p[1][a] * way[1] + p[2][a] * way[2]) / sum / 1000)); }
    const move = [0, 0, 0]; let most = 0;
    for (let turn = 0; turn < 3; turn++) {
      most = 0; const pull = [0, 0, 0];
      for (const spot of spots) {
        const c = spot.map((v, a) => v - move[a]); let best = Infinity, at = 0; for (let i = 0; i < M; i++) { const v = own[i], e = (c[0] - v[0]) ** 2 + (c[1] - v[1]) ** 2 + (c[2] - v[2]) ** 2; if (e < best) { best = e; at = i; } }
        let near = null; for (const [v, w] of [[own[at], own[(at + 1) % M]], [own[(at + M - 1) % M], own[at]]]) { const s = sub(w, v), e = sub(c, v), q = Math.max(0, Math.min(1, dot(s, e) / dot(s, s))), off = [0, 1, 2].map(i => e[i] - s[i] * q); if (!near || len(off) < len(near)) near = off; }
        const r = len(near); most = Math.max(most, Math.abs(r - 3)); near.forEach((v, a) => { pull[a] += v / r * (r - 3); });
      }
      if (turn < 2) pull.forEach((v, a) => { move[a] += 3 * v / spots.length; });
    }
    measure(`(3, 2) free at ${tol}`, got.single); need(`(3, 2) free at ${tol}: ${most.toFixed(4)} from the true surface, moved by ${len(move).toFixed(4)}`, spots.length > 3000 && most <= tol + 0.0015 && len(move) <= 2 * tol + 0.002, `${most} at ${spots.length} places, ${tri.length / 3} triangles`);
  }
  // lying flat: against the same knot made as finely as it goes
  // (the last half per cent are the ends of the bridges: where a strand starts to reach down to the bed depends on the places along it, not on the precision of the round)
  { const fine = make('torus-knots', {}, { kind: 'flat', tol: 0.001, tu_d: 6 }, 100).single, cells = new Map(), F = fine.pts, G = fine.tri; for (let t = 0; t < G.length; t += 3) { const p = [0, 1, 2].map(j => vec(F, G[t + j])), lo = [0, 1].map(a => Math.floor((Math.min(p[0][a], p[1][a], p[2][a]) - 60) / 1000)), hi = [0, 1].map(a => Math.floor((Math.max(p[0][a], p[1][a], p[2][a]) + 60) / 1000)); for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) { const key = x * 1000 + y; if (!cells.has(key)) cells.set(key, []); cells.get(key).push(t); } }
    const away = (c, t, best) => { const a = vec(F, G[t]), b = vec(F, G[t + 1]), d = vec(F, G[t + 2]); for (let i = 0; i < 3; i++) if (Math.min(a[i], b[i], d[i]) - c[i] > best || c[i] - Math.max(a[i], b[i], d[i]) > best) return best; const n = cross(sub(b, a), sub(d, a)), l = len(n), high = dot(sub(c, a), n) / l; if (Math.abs(high) >= best) return best; if ([[a, b], [b, d], [d, a]].every(([u, w]) => dot(cross(sub(w, u), sub(c, u)), n) >= 0)) return Math.abs(high); return Math.min(best, ...[[a, b], [b, d], [d, a]].map(([u, w]) => { const s = sub(w, u), e = sub(c, u), q = Math.max(0, Math.min(1, dot(s, e) / dot(s, s))); return len(sub(e, s.map(v => v * q))); })); };
    for (const tol of [0.02, 0.005, 0.002]) { const got = make('torus-knots', {}, { kind: 'flat', tol, tu_d: 6 }, 100).single, tri = got.tri, step = Math.max(3, Math.floor(tri.length / 3 / 4000) * 3 + 3), all = []; for (let t = 0; t < tri.length; t += step) for (const way of [[1, 1, 1], [1, 1, 0], [0, 1, 1]]) { const sum = way[0] + way[1] + way[2], p = [0, 1, 2].map(j => vec(got.pts, tri[t + j])), c = [0, 1, 2].map(a => (p[0][a] * way[0] + p[1][a] * way[1] + p[2][a] * way[2]) / sum); let best = 60; for (const one of cells.get(Math.floor(c[0] / 1000) * 1000 + Math.floor(c[1] / 1000)) || []) best = away(c, one, best); all.push(best / 1000); }
      all.sort((a, b) => a - b); const part = all[Math.floor(all.length * 0.995)], most = all[all.length - 1]; measure(`(3, 2) flat at ${tol}`, got); need(`(3, 2) flat at ${tol}: ${most.toFixed(4)} from the finest, ${part.toFixed(4)} for 99.5 % of it`, all.length > 5000 && part <= tol + 0.0025, `${part}, at most ${most}, at ${all.length} places`); if (process.env.TIMES) print(`flat ${tol}: ${part.toFixed(4)}, at most ${most.toFixed(4)}`); } }
  mark('precision of tubes');
  // the limit for the thinnest wall, thicker than fits, side by side, colours
  { const got = make('torus-knots', {}, { kind: 'free', tu_d: 0.1, thin: 1.2 }, 80); near('a strand at the limit', said(got), 1.2, 1e-9); need('it says so', got.notes.some(one => one.text && one.text.includes('1.2'))); near('the limit measured', got.H, (() => { const k = (80 - 1.2) / (() => { const all = torus(defaults[0])[0]; let x0 = 9, x1 = -9; for (let i = 0; i < 9000; i++) { const v = all(i / 9000)[0]; x0 = Math.min(x0, v); x1 = Math.max(x1, v); } return x1 - x0; })(); return 2 * 0.55 * k + 1.2; })(), 0.03);
    const thick = make('torus-knots', {}, { kind: 'free', tu_d: 40 }, 80); need('too thick is made thinner, and said', said(thick) < 20 && thick.notes.some(one => one.text) && crossings(thick.single) === 0, said(thick));
    const small = make('torus-knots', { p: 13, q: 8 }, { kind: 'free', thin: 2 }, 40), size = +/(\d+) mm/.exec(small.none || '')?.[1]; need('too small for the limit is refused, with a width', size > 40, small.none); need('at that width it works, and not much below', !make('torus-knots', { p: 13, q: 8 }, { kind: 'free', thin: 2 }, size).none && !!make('torus-knots', { p: 13, q: 8 }, { kind: 'free', thin: 2 }, size - 2).none);
    const side = make('torus-knots', { strands: 3, beside: 3 }, { kind: 'flat', thin: 0.4 }, 150); need('three strands side by side', !side.none && parts(side.single) === 3 && crossings(side.single) === 0, side.none); whole('three strands side by side', side, 150);
    // strands side by side whose inner one would fold over in the bends are refused; closer together they are made, also very thin
    { const wideApart = { p: 10, q: 5, tube: 64, point: -2, strands: 2, beside: 3.8, colours: 'loop' }, fine = { kind: 'flat', tu_gap: 0.35, thin: 0.1, tol: 0.005 }; need('strands that fold over are refused, with advice', /fold over/.test(make('torus-knots', wideApart, fine, 147).none), make('torus-knots', wideApart, fine, 147).none);
      for (const width of [100, 147]) { const got = make('torus-knots', Object.assign({}, wideApart, { beside: 1.5 }), fine, width), name = `very thin strands side by side, ${width}`; need(`${name}: a shape`, !got.none, got.none); if (!got.none) whole(name, got, width); } }
    const loops = make('torus-knots', { p: 6, q: 3, colours: 'loop' }, { kind: 'base' }, 150); need('a colour for each loop, and the base', loops.bodies.length === 4 && new Set(loops.bodies.map(one => one.col)).size === 4, loops.none || loops.bodies.map(one => one.col).join()); whole('three loops in colours', loops, 150);
    for (const form of ['six', 'four']) for (const kind of ['foot', 'base', 'free']) { const got = make('torus-knots', { p: 5, q: 3 }, { kind, tu_form: form }, 100), name = `strand with flat sides, ${form}, ${kind}`; need(`${name}: a shape`, !got.none, got.none); whole(name, got, 100); need(`${name}: does not go through itself`, crossings(got.single) === 0); } }
  mark('limits of tubes');
  // Lissajous
  const curve = P => t => { const s = t * 2 * Math.PI, yaw = P.yaw * Math.PI / 180, pit = P.pitch * Math.PI / 180, x = Math.cos(P.a * s + P.px), y = Math.cos(P.b * s), z = Math.cos(P.cz * s + P.pz), x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = -x * Math.sin(yaw) + z * Math.cos(yaw); return [x1, y * Math.cos(pit) - z1 * Math.sin(pit), y * Math.sin(pit) + z1 * Math.cos(pit)]; };
  let knots = 0, refused = 0, moved = 0;
  const turns = [{}, { yaw: 30, pitch: 20 }, { yaw: 75, pitch: -40 }, { pitch: 90 }, { yaw: 200, pitch: 65 }], numbers = [[3, 2, 7, 0.7, 0], [3, 2, 5, 1.5, 0.2], [2, 3, 5, 0.2, 0.7], [3, 4, 7, 0.4, 1], [5, 3, 7, 0.6, 0.9], [2, 5, 9, 0.3, 0.8], [4, 2, 6, 0.7, 0.3], [6, 4, 14, 0.7, 0.4], [1, 1, 1, 0.5, 1], [2, 1, 3, 0.4, 0.9], [9, 8, 13, 0.3, 0.5]];
  for (const [i, [a, b, cz, px, pz]] of numbers.entries()) for (const [j, turn] of (i < 3 ? turns : [turns[i % 5]]).entries()) for (const kind of i + j < 1 || many > 6 ? TK : [TK[(i + j) % 4]].concat(i < 3 ? [] : ['free'])) {
    const P = Object.assign({}, defaults[1], { a, b, cz, px, pz }, turn), name = `Lissajous ${a}:${b}:${cz} ${JSON.stringify(turn)} ${kind}`, got = make('lissajous-3d', P, { kind, thin: 0.3 }, 140); if (got.none) { refused++; need(`${name}: a clear reason`, /always meets itself|too close to itself|\d+ mm/.test(got.none), got.none); continue; }
    knots++; const m = whole(name, got, 140), d = said(got), warned = got.notes.map(one => one.text || '').find(one => one.includes('Phase z')), P2 = Object.assign({}, P, warned ? { pz: +/as ([\d.,]+) for/.exec(warned)[1].replace(',', '.') } : {}); if (warned) moved++;
    need(`${name}: does not go through itself`, crossings(got.single) === 0, crossings(got.single)); need(`${name}: one piece`, parts(got.single) === 1, parts(got.single));
    if (kind === 'free') { const g = [a, b, cz].reduce((u, v) => { while (v) [u, v] = [v, u % v]; return u; }), one = Array.from({ length: 6000 }, (_, j) => curve(P2)(j / 6000 / g)), span = [0, 1].map(s => Math.max(...one.map(v => v[s])) - Math.min(...one.map(v => v[s]))), k = (140 - d) / Math.max(...span); near(`${name}: volume = area times length`, m.volume / (Math.PI * d * d / 4 * longOf(one) * k), 1, 0.02); near(`${name}: height`, got.H, (Math.max(...one.map(v => v[2])) - Math.min(...one.map(v => v[2]))) * k + d, 0.05);
      // seen from above it is the drawing: the lowest corner of the print in x and y against the curve
      let off = 0; const x0 = Math.min(...one.map(v => v[0])), y0 = Math.min(...one.map(v => -v[1])), z0 = Math.min(...one.map(v => v[2])); for (let v = 0; v < got.single.pts.length; v += 3 * 397) { const p = vec(got.single.pts, v / 3).map(x => x / 1000); let best = Infinity, at = 0; one.forEach((c, i) => { const e = (p[0] - (c[0] - x0) * k - d / 2) ** 2 + (p[1] - (-c[1] - y0) * k - d / 2) ** 2 + (p[2] - (c[2] - z0) * k - d / 2) ** 2; if (e < best) { best = e; at = i; } }); const put = i => { const c = one[(i + 6000) % 6000]; return [(c[0] - x0) * k + d / 2, (-c[1] - y0) * k + d / 2, (c[2] - z0) * k + d / 2]; }; best = Math.min(...[at - 1, at].map(i => { const u = put(i), s = sub(put(i + 1), u), e = sub(p, u), q = Math.max(0, Math.min(1, dot(s, e) / dot(s, s))); return len(sub(e, s.map(x => x * q))); })); off = Math.max(off, Math.abs(best - d / 2)); } need(`${name}: lies round the curve as on the screen`, off < 0.045, off); }
  }
  mark('Lissajous');
  need('most Lissajous curves can be made', knots > 3 * refused, `${knots} made, ${refused} refused`);
  for (const px of [0]) { const got = make('lissajous-3d', { a: 4, b: 2, cz: 2, px, pz: 0 }, { kind: 'free' }, 100); need('a curve that always meets itself is refused', !!got.none || got.notes.some(one => one.text), JSON.stringify(got).slice(0, 200)); }
  for (let i = 0; i < many * 5; i++) {
    const knot = rnd() < 0.5, P = knot ? { p: between(2, 20, 1), q: between(1, 15, 1), tube: between(10, 90, 1), flip: rnd() < 0.5, point: between(-12, 30, 1), strands: pick([1, 1, 2, 3]), beside: between(0.6, 4, 0.1), colours: pick(['one', 'loop']) } : { a: between(1, 9, 1), b: between(1, 9, 1), cz: between(1, 13, 1), px: between(0, 6.28, 0.01), pz: between(0, 6.28, 0.01), yaw: between(0, 360, 1), pitch: between(-90, 90, 1) }, id = knot ? 'torus-knots' : 'lissajous-3d', V = { kind: pick(TK), tu_d: rnd() < 0.5 ? 0 : between(0, 20, 0.05), tu_gap: between(0.1, 2, 0.05), tu_foot: between(5, 50, 1), tu_plate: between(0.1, 5, 0.05), tu_form: pick(['round', 'round', 'six', 'four']), thin: pick([0.1, 0.2, 0.4, 0.8]), tol: pick([0.02, 0.02, 0.005]) }, width = between(20, 400, 1), name = `random ${id} ${i} ${JSON.stringify(P)} ${JSON.stringify(V)} ${width}`, got = make(id, P, V, width);
    if (got.none) { none++; need(`${name}: a clear reason`, /\d+ mm|meets itself|too close|run into|fold over/.test(got.none), got.none); continue; }
    whole(name, got, width); if (got.single.tri.length < 400000) need(`${name}: does not go through itself`, crossings(got.single) === 0, crossings(got.single));
  }

  mark('random curves');
  /* ======================== settings and texts ======================== */
  for (const id of ['solids', 'torus-knots', 'lissajous-3d']) { const poor = js(`return P3D_REAL['${id}'].settings.filter(one => !one.tip || one.tip.length > 190 || !/[.!?]$/.test(one.tip) || !/^(so|tu)_/.test(one.k)).map(one => one.k);`); need(`${id}: every setting has a short explanation`, !poor.length, poor.join()); need(`${id}: a width of its own or none`, js(`const v = P3D_REAL['${id}'].wide(gxParams('${id}')); return v === null || v > 0;`)); }
  near('an edge length that was chosen gives the size', make('solids', { solid: 'cube', edge: 45 }, { kind: 'plain' }, js(`return P3D_REAL['solids'].wide(Object.assign(gxParams('solids'), { solid: 'cube', edge: 45 }));`)).W, 45, 0.01);
  const { collect } = require('../i18n/extract.js'), fs = require('fs'), path = require('path'), home = path.join(__dirname, '../../src/i18n'), mine = ['v11-ui-print3d-3solids.js', 'v11-ui-print3d-4tubes.js'].flatMap(file => collect(file).map(one => one.s)), spoken = new Map();
  for (const lang of ['fr', 'es']) {
    mine.forEach(s => need(`${lang}: translation of "${s}"`, run(`I18N.has(${JSON.stringify(s)}, '${lang}')`)));
    [path.join(home, lang + '.json'), ...fs.readdirSync(path.join(home, 'parts')).filter(file => file.endsWith(`.${lang}.json`)).map(file => path.join(home, 'parts', file))].forEach(file => Object.entries(JSON.parse(fs.readFileSync(file, 'utf8'))).forEach(([key, value]) => { if (value !== key.split('|')[0] && !spoken.has(value)) spoken.set(value, key); }));
  }
  mine.forEach(s => need(`"${s}" is no translation of another text`, !spoken.has(s), spoken.get(s)));
  print(`print3dsolids: ${shapes} bodies with ${triangles} triangles, ${tubes} torus knots, ${knots} Lissajous curves (${moved} with another phase, ${refused} refused), ${none} refused with a reason; slowest ${slow[1]} (${slow[0]} ms)`);
};
