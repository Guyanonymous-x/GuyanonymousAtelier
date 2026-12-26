// 3D print, the real shapes (src/js/v11-ui-print3d-0real.js, -1muqarnas.js and the shapes of other files), precision, thinnest wall and output size
const fs = require('fs'), path = require('path');
module.exports = ({ run, need, near, print }) => {
  const J = JSON.stringify, js = src => JSON.parse(run(`JSON.stringify((() => { ${src} })())`));
  const RAD = Math.PI / 180, dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], take = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let seed = 7; const luck = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, pick = list => list[Math.floor(luck() * list.length)];

  // closed (every edge once each way), nothing flat, corners apart, also as float32 -> the box, the volume, the triangles with their directions
  const check = (name, mesh) => {
    const unit = mesh.unit || 1000, P = mesh.pts.map(v => Math.fround(v / unit)), T = mesh.tri, V = P.length / 3, seen = new Set(), ways = new Set(); let bad = 0, flat = 0, twins = 0, volume = 0; const faces = [];
    for (let v = 0; v < V; v++) { const at = P[3 * v] + ' ' + P[3 * v + 1] + ' ' + P[3 * v + 2]; if (seen.has(at)) twins++; seen.add(at); }
    for (let t = 0; t < T.length; t += 3) {
      const [a, b, c] = [T[t], T[t + 1], T[t + 2]].map(v => [P[3 * v], P[3 * v + 1], P[3 * v + 2]]), n = cross(take(b, a), take(c, a)), len = Math.hypot(...n); if (!(len > 0)) flat++; volume += dot(a, n) / 6; faces.push({ a, b, c, n: n.map(v => v / (len || 1)), size: len / 2 });
      for (let j = 0; j < 3; j++) { const key = T[t + j] * V + T[t + (j + 1) % 3]; if (ways.has(key)) bad++; ways.add(key); }
    }
    ways.forEach(key => { if (!ways.has((key % V) * V + Math.floor(key / V))) bad++; });
    need(`${name}: closed`, bad === 0 && T.length > 0, `${bad} edges`); need(`${name}: nothing flat, no corners in one place`, !flat && !twins, `${flat} flat, ${twins} twins`); need(`${name}: whole numbers`, mesh.pts.every(Number.isInteger));
    const lo = [0, 1, 2].map(i => P.reduce((m, v, at) => (at % 3 === i && v < m ? v : m), Infinity)), hi = [0, 1, 2].map(i => P.reduce((m, v, at) => (at % 3 === i && v > m ? v : m), -Infinity));
    return { lo, hi, volume, faces, n: faces.length };
  };
  // where a line from p along d runs through the faces: distances, each with its face
  const hits = (faces, p, d) => {
    const out = []; faces.forEach(f => {
      const e1 = take(f.b, f.a), e2 = take(f.c, f.a), h = cross(d, e2), det = dot(e1, h); if (Math.abs(det) < 1e-12) return;
      const s = take(p, f.a), u = dot(s, h) / det; if (u < 0 || u > 1) return; const q = cross(s, e1), v = dot(d, q) / det; if (v < 0 || u + v > 1) return; out.push([dot(e2, q) / det, f]);
    });
    return out.sort((p1, p2) => p1[0] - p2[0]);
  };
  // the material over many places of the plan, for the volume: heights at which an upright line passes a face
  const columns = (faces, hi, N) => {
    const w = hi[0] / N, h = hi[1] / N, got = Array.from({ length: N * N }, () => []); let sum = 0;
    faces.forEach(({ a, b, c }) => {
      const full = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(full) < 1e-9) return; const cell = (v, size) => Math.max(0, Math.min(N - 1, Math.floor(v / size)));
      for (let i = cell(Math.min(a[0], b[0], c[0]), w); i <= cell(Math.max(a[0], b[0], c[0]), w); i++) for (let j = cell(Math.min(a[1], b[1], c[1]), h); j <= cell(Math.max(a[1], b[1], c[1]), h); j++) {
        const x = (i + 0.5137) * w, y = (j + 0.4871) * h, u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / full, v = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / full; if (u >= 0 && v >= 0 && u + v < 1) got[i * N + j].push([a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]), full > 0 ? 1 : -1]);
      }
    });
    got.forEach(list => list.forEach(([z, way]) => { sum += z * way; })); return sum * w * h;
  };
  // the thinnest place between two faces that run alongside each other (at most 10 degrees apart), at places by chance on the surface
  const thinnest = (faces, tries, upright) => {
    if (upright) faces = faces.filter(f => Math.abs(f.n[2]) < 0.5);
    const total = faces.reduce((s, f) => s + f.size, 0); let least = Infinity;
    for (let i = 0; i < tries; i++) {
      let left = luck() * total, f = faces[0]; if (i % 2) f = pick(faces); else for (const one of faces) { left -= one.size; if (left <= 0) { f = one; break; } }
      let u = luck(), v = luck(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const p = f.a.map((w, j) => w + u * (f.b[j] - w) + v * (f.c[j] - w)), d = f.n.map(w => -w), far = hits(faces, p, d).find(one => one[0] > 1e-3); if (far && dot(far[1].n, f.n) < -Math.cos(10 * RAD)) least = Math.min(least, far[0]);
    }
    return least;
  };
  const whole = (name, d, width) => {
    const m = check(name, d.single); need(`${name}: stands on 0`, m.lo.every(v => Math.abs(v) < 1e-9), m.lo.join()); [d.W, d.D, d.H].forEach((v, i) => near(`${name}: box as said, ${'XYZ'[i]}`, m.hi[i], v, 2e-3)); near(`${name}: volume as said`, d.volume, m.volume, m.volume * 1e-4 + 0.02);
    if (width) near(`${name}: as wide as asked`, Math.max(m.hi[0], m.hi[1]), width, 0.02);
    if (d.bodies.length > 1) { const sum = d.bodies.reduce((all, one, i) => all + check(`${name}, body ${i + 1}`, one.mesh).volume, 0); near(`${name}: the bodies together`, sum, m.volume, m.volume * 1e-3 + 0.1); }
    need(`${name}: words`, d.notes.every(note => (typeof note === 'string' ? note : note && note.text)) && d.bodies.every(one => one.name && /^#[0-9a-f]{6}$/i.test(one.col)), J(d.notes));
    return m;
  };
  const slim = `const slim = d => (d.none ? { none: d.none } : { W: d.W, D: d.D, H: d.H, volume: d.volume, wall: d.wall, single: d.single, bodies: d.bodies.length > 1 ? d.bodies : d.bodies.map(b => ({ name: b.name, col: b.col })), notes: d.notes.map(n => (typeof n === 'function' ? n({ x: 1, y: 1, z: 1 }) : n)), k: d.k, level: d.level, cap: d.cap, dims: d.dims, box: d.scene && d.scene.box });`;
  const make = (id, P, V, width, extra) => js(`${slim} return slim(P3D_REAL['${id}'].make(Object.assign(P3D_REAL['${id}'].params ? P3D_REAL['${id}'].params() : ctlDefaults(GX['${id}'].params), ${J(P)}), Object.assign(ctlDefaults(P3D_REAL['${id}'].settings), { kind: P3D_REAL['${id}'].kinds[0][0], tol: 0.02, thin: 0.8 }, ${J(V)}), ${width}${extra || ''}));`);

  /* ---------------- every shape there is ---------------- */
  const ids = js("return Object.keys(P3D_REAL).filter(id => !P3D_REAL[id].plate);"); let bodies = 0, slow = [0, ''], most = 0;
  for (const id of ids) {
    const R = js(`const R = P3D_REAL['${id}']; return { size: R.size, wide: R.wide(R.params ? R.params() : ctlDefaults(GX['${id}'].params)), kinds: R.kinds, set: R.settings };`), keys = R.set.map(one => one.k);
    need(`${id}: what the width is called`, /\(mm\)/.test(R.size), R.size); need(`${id}: a width`, R.wide === null || R.wide > 0, R.wide); need(`${id}: settings with an own name and a tip`, new Set(keys).size === keys.length && R.set.every(one => /^[a-z]{2}_/.test(one.k) && one.tip && one.tip.length <= 190 && /[.!?]$/.test(one.tip)), keys.join());
    for (const [kind] of R.kinds) for (const fine of ['normal', 'extreme']) {
      const lvl = js(`return P3D_FINE['${fine}'];`), width = Math.max(20, Math.min(R.wide || 100, 180)), from = Date.now(), name = `${id}, ${kind}, ${fine}`, d = make(id, {}, { kind, tol: lvl.tol, thin: lvl.thin }, width), ms = Date.now() - from; if (ms > slow[0]) slow = [ms, name];
      need(`${name}: a body`, !d.none, d.none); if (d.none) continue; const m = whole(name, d, width); bodies++; most = Math.max(most, m.n); need(`${name}: quick enough`, ms < 15000 && m.n <= (fine === 'extreme' ? 2000000 : 400000), `${ms} ms, ${m.n} triangles`);
      const half = js(`const m = p3dStretch(${J(d.single)}, [0.5, 0.75, 1.3]); return m && Object.assign(m, { say: p3dFacts(m) });`); need(`${name}: stretches`, !!half);
      if (half) { const s = check(`${name}, stretched`, half); [0.5, 0.75, 1.3].forEach((v, i) => near(`${name}, stretched: ${'XYZ'[i]}`, s.hi[i], m.hi[i] * v, 1e-3)); near(`${name}, stretched: volume`, s.volume, m.volume * 0.5 * 0.75 * 1.3, m.volume * 1e-3 + 0.1); near(`${name}, stretched: volume as said`, half.say.volume, s.volume, s.volume * 1e-4 + 0.02); }
      if (fine === 'normal') need(`${name}: a picture from every side`, js(`const look = p3dLook([{ col: '#c0a060', mesh: ${J(d.single)} }], [1, 1, 1]); return [[0, 90], [-20, 40], [170, -30], [40, -90]].map(([turn, lift]) => { const f = p3dFrame(look, lift), k = 200 / f.w, H = Math.round(f.h * k), got = p3dRaster(look, 200, H, k, turn, lift, 1); let n = 0; for (let i = 3; i < got.length; i += 4) if (got[i]) n++; let rim = 0; for (let x = 0; x < 200; x++) if (got[4 * x + 3] === 255) rim++; return n / (200 * H); });`).every(share => share > 0.05 && share <= 1));
    }
  }

  /* ---------------- the muqarnas vault ---------------- */
  // the height of the vault over a place of the plan, from the faces that the generator itself draws; edge: how near an upright wall between two cells
  const facesOf = P => js(`const P = Object.assign(ctlDefaults(GX['muqarnas'].params), ${J(P)}), M = VLT.model(P); return { level: M.level, count: M.count, open: M.open, tiles: M.tiles.map(t => ({ kind: t.kind, tier: t.tier, pts: t.pts, faces: VLT.facesOf(t, M.prof).filter(f => f.role !== 'wall').map(f => f.pts) })) };`);
  const heightAt = (M, x, y) => {
    for (const t of M.tiles) {
      let hit = false; t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length]; if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) hit = !hit; }); if (!hit) continue;
      let edge = Infinity; if (t.kind === 'C') [0, t.pts.length - 1].forEach(i => { if (t.pts.length === 3 && i) return; const p = t.pts[i], q = t.pts[(i + 1) % t.pts.length]; edge = Math.min(edge, Math.abs((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / Math.hypot(q[0] - p[0], q[1] - p[1])); });
      for (const f of t.faces) for (let i = 1; i + 1 < f.length; i++) { const [a, b, c] = [f[0], f[i], f[i + 1]], full = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / full, v = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / full; if (u >= -1e-9 && v >= -1e-9 && u + v <= 1 + 1e-9) return { z: a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]), edge, tier: t.tier }; }
    }
    return null;
  };
  const vault = (name, P, V, width) => {
    const from = Date.now(), d = make('muqarnas', P, V, width), ms = Date.now() - from; if (ms > slow[0]) slow = [ms, name]; if (d.none) return d;
    const m = whole(name, d, width), M = facesOf(P), { k, box, cap, dims } = d, kind = V.kind || 'niche', up = kind !== 'niche'; bodies++; most = Math.max(most, m.n); d.m = m;
    // the drawing has y down. Standing, the print seen from above is the plan as drawn; lying on its back it is the vault looked into from below, turned over away from you
    const at = (x, y) => [(x + box.x0) / k, (up ? -(y + box.y0) : y - box.y1) / k];
    let off = 0, seen = 0; const N = 26, cell = [m.hi[0] / N, m.hi[1] / N];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = (i + 0.2 + 0.6 * luck()) * cell[0], y = (j + 0.2 + 0.6 * luck()) * cell[1], [px, py] = at(x, y), h = heightAt(M, px, py), ray = hits(m.faces, [x, y, -5], [0, 0, 1]).map(one => one[0] - 5); if (ray.length % 2) continue;
      if (!h) continue; seen++; const z = h.z * k, low = ray[0], high = ray[ray.length - 1], free = h.edge * k > dims.wall + 0.02, near3 = (p, q) => Math.abs(p - q) < 0.012;
      const fine = kind === 'niche' ? ray.length === 2 && near3(low, 0) && (free ? near3(high, cap - z) : high >= cap - z - 0.012) : (free ? near3(low, z) : low <= z + 0.012) && (kind === 'block' ? ray.length === 2 && near3(high, cap) : high >= M.level[h.tier] * k + dims.wall - 0.012 && near3(high, M.level.map(v => v * k + dims.wall).reduce((b, v) => (Math.abs(v - high) < Math.abs(b - high) ? v : b), 0)));
      if (!fine) off++;
    }
    if (!V.mq_smooth) need(`${name}: the heights of the vault in the drawing, not mirrored`, off === 0 && seen > 60, `${off} of ${seen}`);
    near(`${name}: volume from the heights over the plan`, columns(m.faces, m.hi, 700), m.volume, m.volume * 0.025);
    // whole tiers: their roofs lie at the levels of the model
    if (kind !== 'shell') { const flat = new Set(m.faces.filter(f => Math.abs(Math.abs(f.n[2]) - 1) < 1e-9).map(f => f.a[2].toFixed(2))); M.level.slice(1, M.count - M.open + 1).forEach((v, i) => !M.tiles.some(t => t.tier === i + 1 && t.kind === 'C') || need(`${name}: roof of tier ${i + 1}`, [...flat].some(z => Math.abs(z - (up ? v * k : cap - v * k)) < 0.011), [...flat].join())); }
    if (kind === 'niche') { const over = m.faces.filter(f => f.n[2] < -1e-6 && Math.max(f.a[2], f.b[2], f.c[2]) > 1e-6).length; need(`${name}: nothing hangs over`, over === 0, over); }
    return d;
  };
  // the generator's own eye, straight below and straight above: right is right, and down on the screen is what the prints above have
  need('the drawing from below and from above', js('return [VLT.eyeOf(0, -90).put([1, 2, 0]), VLT.eyeOf(0, 90).put([1, 2, 0])];').map(p => [Math.round(p[0]), Math.round(p[1])].join()).join(' ') === '1,-2 1,2');
  const plans = js('return Object.keys(VLT.PLANS);');
  for (const plan of plans) for (const kind of ['niche', 'shell', 'block']) { const d = vault(`${plan}, ${kind}`, { plan }, { kind, mq_cols: kind === 'shell' ? 'one' : 'tier' }, 180); need(`${plan}, ${kind}: a body`, !d.none, d.none); }
  for (const part of ['half', 'quarter']) for (const kind of ['niche', 'shell', 'block']) for (const plan of ['star', 'cross', 'ten']) { const d = vault(`${plan}, ${part}, ${kind}`, { plan, part }, { kind, mq_cols: 'tier' }, 150); need(`${plan}, ${part}, ${kind}: a body`, !d.none, d.none); }
  for (const tiers of [2, 3, 5, 6]) { const d = vault(`${tiers} tiers`, { plan: 'number', tiers, number: 3 + tiers }, { kind: pick(['niche', 'shell', 'block']) }, 160); need(`${tiers} tiers: a body`, !d.none, d.none); }
  for (const [bends, up] of [[1, 0], [1, 70], [3, 0], [6, 40], [4, 25]]) for (const kind of ['niche', 'shell']) { const d = vault(`${bends} bends, ${up}% upright, ${kind}`, { bends, up, plan: 'court' }, { kind, mq_cols: 'tier' }, 140); need(`${bends} bends, ${up}%, ${kind}: a body`, !d.none, d.none); }
  let none = 0; const odd = [];
  for (let i = 0; i < 60; i++) {
    const P = { plan: pick([...plans, 'number', 'number']), number: 1 + Math.floor(luck() * 400), system: pick(['4', '5', '6']), tiers: 2 + Math.floor(luck() * 5), part: pick(['whole', 'half', 'quarter']), high: 30 + 5 * Math.floor(luck() * 44), grow: Math.floor(luck() * 70) - 30, bends: 1 + Math.floor(luck() * 6), up: 5 * Math.floor(luck() * 15), open: pick([0, 0, 0, 1, 2]) };
    const V = { kind: pick(['niche', 'shell', 'block']), mq_wall: 0.8 + 0.1 * Math.floor(luck() * 12), mq_back: 0.8 + 0.2 * Math.floor(luck() * 20), mq_rim: 0.8 + 0.2 * Math.floor(luck() * 20), mq_edge: pick(['own', 'own', 'round', 'rect']), mq_cols: pick(['one', 'tier']), mq_smooth: luck() < 0.3, mq_reels: 2 + Math.floor(luck() * 6) }, width = 100 + 10 * Math.floor(luck() * 20);
    const name = `by chance ${i} (${J(P)} ${J(V)} ${width})`, d = vault(name, P, V, width); if (d.none) { none++; if (/closed/.test(d.none)) odd.push(name); }
  }
  need('by chance: every vault gives a closed body', odd.length === 0, odd.join('\n')); need('by chance: most have room for their walls', none < 10, none);
  // walls, roofs and back are nowhere thinner than asked, also when the output size halves them; then the model is made with thicker walls
  let checked = 0;
  for (const fine of ['normal', 'fine', 'extreme']) for (const scale of [[1, 1, 1], [0.5, 0.5, 0.5], [1, 0.8, 0.5]]) for (const kind of ['niche', 'shell', 'block']) {
    const lim = js(`return p3dLimits({ fine: '${fine}', thin: P3D_FINE['${fine}'].thin }, ${J(scale)});`), name = `thinnest wall, ${fine}, ${scale}, ${kind}`, d = make('muqarnas', { plan: 'star' }, { kind, mq_wall: 0.2, mq_back: 0.2, mq_rim: 0.2, tol: lim.tol, thin: lim.all }, 160); need(`${name}: a body`, !d.none, d.none); if (d.none) continue;
    const m = check(name, js(`return p3dStretch(${J(d.single)}, ${J(scale)});`)), least = thinnest(m.faces, 300); checked++; need(`${name}: measured`, least >= lim.thin - 0.004, `${least} for ${lim.thin}`); need(`${name}: said`, lim.all < 0.21 || d.notes.some(note => /your thinnest wall/.test(note.text || note)), J(d.notes));
  }

  /* ---------------- precision, thinnest wall and output size of the flat drawing ---------------- */
  // circles of a known size: how far the finished outline is from the true one
  const circles = (kind, fine, width, scale, over) => js(`const ring = (x, r, tol) => ({ pts: mkArcPts({ cx: x, cy: 0, r, a0: 0, a1: TAU }, tol).pts, arc: { cx: x, cy: 0, r, a0: 0, a1: TAU }, closed: true, kind: 'arc', col: '#241f1c', a: 1, w: 0.4 });
    const ctx = { capture: o => { const tol = (o && o.tol) || 0.05, lines = [ring(0, 40, tol), ring(18, 3, tol), ring(-14, 9, tol)]; return { lines, fills: [], clip: null, box: mkBox(lines.map(l => l.pts)), ops: [], title: 'x' }; } }, P = {};
    P3D_SETTINGS('mm', false, '${fine}').forEach(p => { P[p.k] = p.def; }); Object.assign(P, { kind: '${kind}', fine: '${fine}', thin: P3D_FINE['${fine}'].thin, least: 0 }, ${J(over || {})}); const d = p3dFinest(ctx, P, ${width}, ${J(scale)}); if (d.none || d.tooMany) return { none: true };
    return { k: d.k, line: d.line, followed: d.followed, mid: [d.W / 2, d.H / 2], mesh: p3dStretch(p3dSolid(d.flat, d.high, 0), ${J(scale)}), loops: d.flat.loops.map(l => l.ids.map(v => [d.flat.X[v] / 1000 - d.W / 2, d.flat.Y[v] / 1000 - d.H / 2])) };`);
  for (const kind of ['lines', 'tiles', 'colours', 'open']) for (const [fine, tol] of [['normal', 0.02], ['fine', 0.005], ['extreme', 0.002]]) for (const [width, size] of [[100, 1], [300, 1], [100, 3]]) {
    const name = `circles, ${kind}, ${fine}, ${width} mm x ${size}`, got = circles(kind, fine, width, [size, size, size]); need(`${name}: made as precisely as asked`, !got.none && !got.followed, J(got).slice(0, 80)); if (got.none) continue; let worst = 0, rings = 0;
    const line = got.line, known = [40, 3, 9].flatMap((r, i) => (i ? [-1, 1] : [-1, 1]).map(side => r * got.k + side * line / 2)).concat(40 * got.k + line / 2 + 3, 40 * got.k - line / 2 - 3, width / 2, width / 2 - 3, [40, 3, 9].flatMap(r => [-1, 1].map(side => r * got.k + side * 1.5)));
    got.loops.forEach(ring => { const all = [0, 18, -14].map(x => ring.map((p, i) => { const q = ring[(i + 1) % ring.length]; return [Math.hypot(p[0] - x * got.k, p[1]), Math.hypot((p[0] + q[0]) / 2 - x * got.k, (p[1] + q[1]) / 2)]; }).flat()).sort((a, b) => Math.max(...a) - Math.min(...a) - Math.max(...b) + Math.min(...b))[0], want = known.reduce((b, r) => (Math.abs(r - all[0]) < Math.abs(b - all[0]) ? r : b)); if (kind === 'open' && Math.max(...all) - Math.min(...all) > 0.3) return; rings++; worst = Math.max(worst, ...all.map(v => Math.abs(v - want) * size)); });
    need(`${name}: every circle is round`, rings >= 3 && worst <= tol + 0.001 * size, `${worst.toFixed(4)} mm off for ${tol}`); check(name, got.mesh);
  }
  // real drawings: nothing thinner than the limit at any precision, also with an output size of 50%
  const gen = id => `state.mode = 'generators'; state.generators.activeId = '${id}';`, plate = i => `state.mode = 'guided'; selectPattern(${i});`;
  for (const [id, set] of [['plate 27', plate(27)], ['rosette', gen('rosette')], ['zellij', gen('zellij')], ['hankin', gen('hankin')]]) for (const kind of ['lines', 'tiles', 'colours', 'open']) for (const [fine, thin] of [['normal', 0], ['fine', 0], ['extreme', 0], ['normal', 1.5]]) for (const scale of [[1, 1, 1], [0.5, 0.5, 0.5]]) {
    run(set); const name = `${id}, ${kind}, ${fine}${thin ? ', at least ' + thin : ''}, ${scale[0] * 100}%`, from = Date.now();
    const got = js(`const P = {}; P3D_SETTINGS('mm', false, '${fine}').forEach(p => { P[p.k] = p.def; }); const thin = ${thin} || P3D_FINE['${fine}'].thin; Object.assign(P, { kind: '${kind}', fine: '${fine}', thin, line: 0.1, rim: ${kind === 'tiles' ? 0 : 0.1}, plate: 0.1, thick: 0.2, least: 0, hole: 3 }); const d = p3dFinest({ capture: makeCapture }, P, 120, ${J(scale)}); if (d.none || d.tooMany) return { none: 1 }; const seen = p3dScaled(d, ${J(scale)}); return { thin, meshes: p3dBodies(d, P, true).map(one => p3dStretch(one.mesh, ${J(scale)})), say: { W: seen.W, H: seen.H, tall: seen.tall, volume: seen.volume }, words: p3dWords(seen, P).map(one => one.text || one), svg: /width="([\\d.]+)mm" height="([\\d.]+)mm"/.exec(p3dSVG(seen, 'x')).slice(1).map(Number) };`), ms = Date.now() - from; if (ms > slow[0]) slow = [ms, name];
    if (got.none) { need(`${name}: a body`, kind === 'open'); continue; } need(`${name}: bodies`, got.meshes.every(Boolean)); if (!got.meshes.every(Boolean)) continue;
    let volume = 0, hi = [0, 0, 0]; got.meshes.forEach((mesh, i) => { const m = check(`${name}, body ${i + 1}`, mesh); volume += m.volume; hi = hi.map((v, j) => Math.max(v, m.hi[j])); const least = thinnest(m.faces, i ? 120 : 260, i > 0); checked++; need(`${name}, body ${i + 1}: nothing thinner`, least >= got.thin - 0.012, `${least} for ${got.thin}`); });
    near(`${name}: X as said`, got.say.W, hi[0], 0.002); near(`${name}: Y as said`, got.say.H, hi[1], 0.002); near(`${name}: Z as said`, got.say.tall, hi[2], 0.002); near(`${name}: volume as said`, got.say.volume, volume, volume * 1e-3 + 0.1); near(`${name}: X of the SVG`, got.svg[0], hi[0], 0.002); near(`${name}: Y of the SVG`, got.svg[1], hi[1], 0.002); near(`${name}: X is the output size`, hi[0], 120 * scale[0], 0.04);
    need(`${name}: said`, got.words.some(text => /your thinnest wall\.$/.test(text)), got.words.join(' '));
  }
  need('the output size refuses when corners fall together', js(`const m = { pts: [0, 0, 0, 1000, 0, 0, 0, 1000, 0, 0, 0, 1000, 1, 0, 1000], tri: [0, 2, 1, 0, 1, 4, 0, 4, 3, 1, 2, 4, 2, 3, 4, 0, 3, 2] }; return p3dStretch(m, [1, 1, 0.999]) !== null && p3dStretch(m, [0.001, 1, 1]) === null;`));
  { const got = js(`return [p3dLimits({ fine: 'extreme', thin: 0.2 }, [2, 1, 1]), p3dLimits({ fine: 'fine' }), p3dLimits({ fine: 'normal', thin: 1 }, [1, 0.5, 0.25])];`); need('limits before the stretching', got[0].tol === 0.001 && got[0].xy === 0.2 && got[1].thin === 0.4 && got[1].tol === 0.005 && got[2].xy === 2 && got[2].z === 4 && got[2].all === 4, J(got)); }

  /* ---------------- words ---------------- */
  const { collect } = require('../i18n/extract.js'), home = path.join(__dirname, '../../src/i18n'), spoken = new Map(), mine = [...new Set(fs.readdirSync(path.join(__dirname, '../../src/js')).filter(file => /^v11-ui-print3d-/.test(file)).flatMap(file => collect(file).map(one => one.s)))];
  for (const lang of ['fr', 'es']) { mine.forEach(s => need(`${lang}: translation of "${s}"`, run(`I18N.has(${J(s)}, '${lang}')`))); [path.join(home, lang + '.json'), ...fs.readdirSync(path.join(home, 'parts')).filter(file => file.endsWith(`.${lang}.json`)).map(file => path.join(home, 'parts', file))].forEach(file => Object.entries(JSON.parse(fs.readFileSync(file, 'utf8'))).forEach(([key, value]) => { if (value !== key.split('|')[0] && !spoken.has(value) && mine.includes(value) && run(`I18N.withLang('${lang}', () => I18N.T(${J(value)}))`).replace(/[\u200b-\u200f\u2060-\u206f]/g, '') !== value) spoken.set(value, `${key} (${lang})`); })); }   // a word that is itself in that language does no harm
  mine.forEach(s => need(`"${s}" is no translation of another text`, !spoken.has(s), spoken.get(s)));
  print(`print3dreal: ${ids.length} shapes (${ids.join(', ')}), ${bodies} bodies, at most ${most} triangles; ${none} of 60 vaults by chance had no room; ${checked} bodies measured for thin places; slowest ${slow[1].slice(0, 60)} (${slow[0]} ms)`);
};
