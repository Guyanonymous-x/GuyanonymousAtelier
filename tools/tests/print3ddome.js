// The dome as a 3D print (src/js/v11-ui-print3d-2dome.js): closed bodies, size, volume, precision and thinnest wall, all measured on the finished
// mesh against sums that do not use the code of the tool: the circles of the curve, and the lines of VLTDOME.layAll as they stand on the screen
module.exports = async ({ run, need, near, print }) => {
  const ID = 'vault-dome', TAU = Math.PI * 2, DEG = Math.PI / 180;
  const params = over => `Object.assign((() => { const P = {}; GX['${ID}'].params.forEach(p => { if (p.t !== 'presets') P[p.k] = p.def; }); return P; })(), ${JSON.stringify(over || {})})`;
  const vals = over => `Object.assign((() => { const V = { tol: 0.02, thin: 0.8, kind: 'lines' }; P3D_REAL['${ID}'].settings.forEach(p => { V[p.k] = p.def; }); return V; })(), ${JSON.stringify(over || {})})`;
  const make = (over, how, width) => run(`P3D_REAL['${ID}'].make(${params(over)}, ${vals(how)}, ${width})`);
  const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let bodies = 0, triangles = 0, slow = [0, ''];

  /* ---------------- one mesh: closed, clean after float32, in one part ---------------- */
  const measure = (name, { pts, tri }) => {
    const V = pts.length / 3, small = Float32Array.from(pts, v => v / 1000), key = new Map(), root = new Int32Array(V).map((_, i) => i), find = v => { while (root[v] !== v) { root[v] = root[root[v]]; v = root[v]; } return v; }; let twins = 0, whole = true;
    for (let v = 0; v < V; v++) { const at = small[3 * v] + ' ' + small[3 * v + 1] + ' ' + small[3 * v + 2]; if (key.has(at)) twins++; else key.set(at, v); for (let i = 0; i < 3; i++) if (!Number.isInteger(pts[3 * v + i])) whole = false; }
    const edges = new Map(); let flat = 0, volume = 0, bad = 0;
    for (let t = 0; t < tri.length; t += 3) {
      const c = [tri[t], tri[t + 1], tri[t + 2]], p = c.map(v => [small[3 * v], small[3 * v + 1], small[3 * v + 2]]), n = cross(minus(p[1], p[0]), minus(p[2], p[0])); if (!(Math.hypot(...n) > 0)) flat++; volume += dot(p[0], n) / 6; root[find(c[0])] = find(c[1]); root[find(c[1])] = find(c[2]);
      for (let j = 0; j < 3; j++) { const one = c[j] * V + c[(j + 1) % 3]; edges.set(one, (edges.get(one) || 0) + 1); }
    }
    edges.forEach((n, one) => { const a = Math.floor(one / V), b = one % V; if (n !== 1 || edges.get(b * V + a) !== 1) bad++; });
    need(`${name}: every edge belongs to two triangles, once each way`, bad === 0, `${bad} edges`); need(`${name}: no two corners in one place`, twins === 0, twins); need(`${name}: no triangle without an area`, flat === 0, flat); need(`${name}: whole numbers`, whole); need(`${name}: the volume is positive`, volume > 0, volume);
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < pts.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pts[i] / 1000); hi[i % 3] = Math.max(hi[i % 3], pts[i] / 1000); }
    const parts = new Set(); for (let v = 0; v < V; v++) parts.add(find(v)); bodies++; triangles += tri.length / 3; return { volume, lo, hi, parts: parts.size };
  };

  /* ---------------- where a ray meets the body ---------------- */
  const caster = ({ pts, tri }) => {
    const N = 90, hi = [0, 0, 0]; for (let i = 0; i < pts.length; i++) hi[i % 3] = Math.max(hi[i % 3], pts[i] / 1000); const cell = Math.max(...hi) / N * 1.0001, grid = new Map(), P = v => [pts[3 * v] / 1000, pts[3 * v + 1] / 1000, pts[3 * v + 2] / 1000];
    for (let t = 0; t < tri.length; t += 3) { const c = [P(tri[t]), P(tri[t + 1]), P(tri[t + 2])], a = [0, 1, 2].map(i => Math.floor(Math.min(c[0][i], c[1][i], c[2][i]) / cell)), b = [0, 1, 2].map(i => Math.floor(Math.max(c[0][i], c[1][i], c[2][i]) / cell)); for (let i = a[0]; i <= b[0]; i++) for (let j = a[1]; j <= b[1]; j++) for (let m = a[2]; m <= b[2]; m++) { const key = (i * 200 + j) * 200 + m; if (!grid.has(key)) grid.set(key, []); grid.get(key).push(t); } }
    return (from, dir, far) => {      // distances along dir at which the surface is crossed
      const seen = new Set(), out = [], step = cell * 0.4; let last = -1;
      for (let d = 0; d <= far + step; d += step) { const q = from.map((v, i) => Math.floor((v + dir[i] * d) / cell)); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let m = -1; m < 2; m++) { const key = ((q[0] + i) * 200 + q[1] + j) * 200 + q[2] + m; if (key === last) continue; (grid.get(key) || []).forEach(t => {
        if (seen.has(t)) return; seen.add(t); const a = P(tri[t]), u = minus(P(tri[t + 1]), a), w = minus(P(tri[t + 2]), a), h = cross(dir, w), det = dot(u, h); if (Math.abs(det) < 1e-12) return; const s = minus(from, a), x = dot(s, h) / det; if (x < 0 || x > 1) return; const g = cross(s, u), y = dot(dir, g) / det; if (y < 0 || x + y > 1) return; const e = dot(w, g) / det; if (e >= 0 && e <= far) out.push(e); }); } }
      return out.sort((a, b) => a - b);
    };
  };

  /* ---------------- the lines as the screen shows them ---------------- */
  // for places [U, s] on the dome: the distance to the nearest line in mm, the lines being those of VLTDOME.layAll
  const pattern = over => {
    const got = run(`(() => { const P = ${params(over)}, Z = VLTDOME.layAll(P), C = P3DDOME.curveOf(P); return { lines: Z.lines, round: Z.round, sTop: Z.sTop, L: C.L, H: C.H, wide: C.wide, at: C.at, yaw: P.yaw, tall: Z.cell.tall, unit: Z.unit }; })()`), { at } = got;
    const rows = got.lines.flatMap(l => l.slice(1).map((q, i) => [l[i], q])).concat([...Array(got.round)].flatMap((_, i) => [[[i, 0], [i + 1, 0]], [[i, got.sTop], [i + 1, got.sTop]]]));
    const dist = (U, s) => {      // in the flat picture round the place itself: across r times the angle, up along the curve; lines shrink with r on the way, so long ones are cut up
      const r0 = at(s)[0]; let best = Infinity;
      rows.forEach(([p, q]) => {
        let du = p[0] - U; const turn = Math.round((du + (q[0] - p[0]) / 2) / got.round) * got.round; du -= turn; if (Math.min(p[1], q[1]) - s > 0.5 * Math.max(0.05, best) || s - Math.max(p[1], q[1]) > 0.5 * Math.max(0.05, best) || Math.abs(du) * r0 / got.round * TAU > 1.2 * Math.max(0.1, best)) return;
        const n = Math.max(1, Math.ceil(Math.hypot((q[0] - p[0]) * r0 / got.round * TAU, q[1] - p[1]) / 0.03)); let was = null;
        for (let i = 0; i <= n; i++) { const y = p[1] + (q[1] - p[1]) * i / n, x = (du + (q[0] - p[0]) * i / n) / got.round * TAU, rr = at(y)[0], now = [x * (rr + r0) / 2, y - s]; if (was) { const ex = now[0] - was[0], ey = now[1] - was[1], t = Math.max(0, Math.min(1, -(was[0] * ex + was[1] * ey) / (ex * ex + ey * ey || 1))); best = Math.min(best, Math.hypot(was[0] + ex * t, was[1] + ey * t)); } was = now; }
      });
      return best;
    };
    return Object.assign(got, { dist });
  };
  let seed = 11; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

  /* ---------------- every shape, pattern and kind ---------------- */
  const shapes = ['pointed', 'ball', 'onion', 'shallow'], pats = ['star', 'rose', 'hex', 'net', 'scales', 'plate'], kinds = ['lines', 'tiles', 'open', 'colours'], insides = ['tent', 'shell', 'solid'], plates = run('VLTDOME.plates().map(p => p.id)'); let count = 0;
  const check = (name, over, how, width) => {
    const from = Date.now(), got = make(over, how, width), ms = Date.now() - from; if (ms > slow[0]) slow = [ms, name]; need(`${name}: a body`, !got.none, got.none); if (got.none) return null; const told = got.notes; got.say = (x, y, z) => told.map(one => (typeof one === 'function' ? one({ x, y, z }) : one)); got.notes = got.say(1, 1, 1);
    const m = measure(name, got.single), part = how.do_part === 'part', width2 = part ? null : width; need(`${name}: stands on 0`, m.lo.every(v => Math.abs(v) < 1e-9), m.lo.join()); need(`${name}: box as said`, [got.W, got.D, got.H].every((v, i) => Math.abs(v - m.hi[i]) < 1e-6), [got.W, got.D, got.H, ...m.hi].join()); near(`${name}: volume as said`, got.volume, m.volume, m.volume * 2e-5 + 0.02);
    if (width2) { const slack = 2.2 * got.info.tol + 0.003, round = over.shape === 'onion' ? (how.kind === 'open' ? 0.03 * width : 2 * got.info.D + 0.1) : 0;      // (an onion is widest where a line or a piece may just be missing; the others at their ring)
      [['width', got.W], ['as deep as wide', got.D]].forEach(([what, v]) => need(`${name}: ${what}`, v <= width + slack && v >= width - slack - round, `${v} for ${width}`)); }
    need(`${name}: in one part`, m.parts === 1, m.parts);
    if (how.kind === 'colours') { const all = got.bodies.map((one, i) => measure(`${name}, body ${i + 1}`, one.mesh)), sum = all.reduce((total, one) => total + one.volume, 0); near(`${name}: the coloured bodies fill the whole`, sum, m.volume, m.volume * 2e-5 + 0.05); need(`${name}: the dome with its lines is one part`, all[0].parts === 1, all[0].parts); need(`${name}: a colour for each body`, got.bodies.every(one => /^#[0-9a-f]{6}$/.test(one.col)) && got.bodies.length <= (how.do_reels || 8), got.bodies.map(one => one.col).join()); }
    else need(`${name}: one body`, got.bodies.length === 1 && got.bodies[0].mesh === got.single);
    return got;
  };
  shapes.forEach((shape, i) => pats.forEach((pat, j) => kinds.forEach((kind, k) => {
    if ((i + j + k) % 2) return; const n = count++; check(`${shape}, ${pat}, ${kind}`, { shape, pat, plate: plates[n % plates.length], top: ['star', 'plain', 'none'][n % 3], k: 1 + (n % 4 === 3), extra: n % 5 < 3 }, { kind, do_in: insides[(n >> 1) % 3], do_foot: n % 4 ? 2 : 0, do_part: n % 7 === 6 ? 'part' : 'whole' }, [100, 60, 140][n % 3]);
  })));

  /* ---------------- the height of the relief, looked at from outside at some hundred places ---------------- */
  const sample = (name, over, how, width, many) => {
    const got = check(name, over, Object.assign({ do_gap: 0, thin: 0.1, do_low: 0.4 }, how), width); if (!got) return; const Z = pattern(over), { a, line, lower, rise, fill, foot } = got.info, ray = caster(got.single), yaw = Z.yaw * DEG, open = how.kind === 'open'; let asked = 0; const wrong = [];
    for (let i = 0; i < many * 6 && asked < many; i++) {
      const s = 0.03 + rnd() * (Z.sTop - 0.05), U = rnd() * Z.round, q = Z.at(s), half = Math.max(lower, line * Math.min(1, q[0] / Z.wide)) / 2, far = Z.dist(U, s) * a; if (s * a < 3 * line || (Z.sTop - s) * a < 2 * line || Math.abs(far - half) < 0.2 || (far > half && far < 1.7 * half)) continue;      // (just beside a corner the line reaches further than its half width)
      asked++; const ang = U / Z.round * TAU + yaw, dir = [q[2] * Math.sin(ang), -q[2] * Math.cos(ang), q[3]], on = [q[0] * a * Math.sin(ang) + got.info.axis[0], -q[0] * a * Math.cos(ang) + got.info.axis[1], q[1] * a + foot], start = on.map((v, n) => v + dir[n] * (rise + 1.5)), hit = ray(start, dir.map(v => -v), rise + 1.5 + 0.6 * got.info.wall), top = hit.length ? rise + 1.5 - hit[0] : null;
      const want = far < half ? (how.kind === 'tiles' || open ? 0 : rise) : how.kind === 'tiles' ? rise : how.kind === 'colours' ? fill : open ? null : 0; if (want === null ? top !== null : top === null || Math.abs(top - want) > 0.03) wrong.push([U.toFixed(2), s.toFixed(3), far.toFixed(2), half.toFixed(2), top, want].join(' '));
    }
    need(`${name}: the pattern lies where the screen shows it (${asked} places)`, asked > many * 0.5 && wrong.length <= asked * 0.015, `${wrong.length} of ${asked} wrong: ${wrong.slice(0, 4).join(' | ')}`);
  };
  sample('places, pointed star', { extra: false }, {}, 160, 260); sample('places, ball with rosettes, tiles', { shape: 'ball', pat: 'rose', extra: false, n: 9, yaw: 33 }, { kind: 'tiles' }, 160, 200); sample('places, onion, open', { shape: 'onion', pat: 'hex', extra: false, n: 7 }, { kind: 'open' }, 160, 200); sample('places, shallow scales, colours', { shape: 'shallow', pat: 'scales', extra: false, k: 2, n: 6 }, { kind: 'colours', do_fill: 0.5 }, 160, 200);
  // a pattern that is not its own mirror image must not come out mirrored
  { const turned = plates.find(id => /3\.3\.3\.3\.6$/.test(id)) || plates[0]; sample('places, a plate that turns one way', { shape: 'ball', pat: 'plate', plate: turned, n: 10 }, {}, 200, 260); }

  /* ---------------- precision: against the true circles, and the lines against their true width ---------------- */
  const worst = {};
  for (const tol of [0.02, 0.005, 0.002]) for (const [shape, how] of [['ball', { do_in: 'shell' }], ['pointed', { kind: 'open' }]]) {
    const name = `precision ${tol}, ${shape}`, width = tol < 0.004 ? 60 : 100, got = check(name, { shape, extra: false, pat: shape === 'ball' ? 'star' : 'rose' }, Object.assign({ tol, thin: 0.2 }, how), width); if (!got) continue;
    need(`${name}: kept`, got.info.tol === tol, got.info.tol); need(`${name}: not too many triangles`, got.single.tri.length / 3 < 2e6, got.single.tri.length / 3);
    const { a, D, wall, foot } = got.info, H = shape === 'ball' ? 1 : 1.35, c = (H * H - 1) / 2, big = (1 + c) * a, { pts, tri } = got.single, [X, Y] = got.info.axis, radii = shape === 'ball' ? [big, big + D, big - wall] : [big, big - wall];
    const off = p => { const r = Math.hypot(p[0] - X, p[1] - Y); return Math.hypot(r + c * a, p[2] - foot); }; let most = 0, seen = 0;
    for (let t = 0; t < tri.length; t += 3) {
      const p = [0, 1, 2].map(i => [0, 1, 2].map(j => pts[3 * tri[t + i] + j] / 1000)); if (p.some(v => v[2] < foot + 4 || Math.hypot(v[0] - X, v[1] - Y) < 0.12 * a)) continue; const R = radii.find(v => p.every(q => Math.abs(off(q) - v) < 0.003)); if (!R) continue; seen++;
      [[1 / 3, 1 / 3, 1 / 3], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]].forEach(w => { const q = [0, 1, 2].map(j => w[0] * p[0][j] + w[1] * p[1][j] + w[2] * p[2][j]); most = Math.max(most, Math.abs(off(q) - R)); });
    }
    worst[tol] = Math.max(worst[tol] || 0, most); need(`${name}: distance from the true curve`, seen > 500 && most <= tol + 0.0009, `${most} mm, ${seen} triangles`);      // (corners lie on whole thousandths of a mm)
  }

  { const got = check('precision, onion', { shape: 'onion', extra: false, pat: 'net' }, { kind: 'open', tol: 0.005, thin: 0.2 }, 100), { a, foot, axis } = got.info, curve = run(`VLTDOME.profile(${params({ shape: 'onion' })}).pts`), { pts, tri } = got.single; let most = 0, seen = 0;
    const off = p => { const r = Math.hypot(p[0] - axis[0], p[1] - axis[1]) / a, z = (p[2] - foot) / a; let best = Infinity; for (let i = 1; i < curve.length; i++) { const [x0, z0] = curve[i - 1], x = curve[i][0] - x0, y = curve[i][1] - z0; if (Math.abs(z - z0) > 0.1) continue; const t = Math.max(0, Math.min(1, ((r - x0) * x + (z - z0) * y) / (x * x + y * y))); best = Math.min(best, Math.hypot(x0 + x * t - r, z0 + y * t - z)); } return best * a; };
    for (let t = 0; t < tri.length; t += 3) { const p = [0, 1, 2].map(i => [0, 1, 2].map(j => pts[3 * tri[t + i] + j] / 1000)); if (p.some(q => q[2] < foot + 3) || p.some(q => off(q) > 0.003)) continue; seen++; most = Math.max(most, off([0, 1, 2].map(j => (p[0][j] + p[1][j] + p[2][j]) / 3))); }
    need('precision, onion: distance from the curve of the drawing', seen > 500 && most < 0.006, `${most} mm, ${seen} triangles`); }

  // high relief round the neck of an onion: the outlines bend one way and then the other there, and must follow the raised surface all along
  { const name = 'precision, neck of an onion', got = check(name, { shape: 'onion', pat: 'net', n: 6, crown: 39, yaw: 115, bulge: 29, sharp: 82, high: 94, extra: true, top: 'star' }, { kind: 'tiles', do_in: 'solid', do_line: 0.4, do_rise: 3, do_low: 0.3, thin: 0.4, tol: 0.02 }, 100);
    if (got) { const { X, Y, todo, rho, outer, tol } = got.info, table = outer.rz, at = (x, y) => { const d = Math.hypot(x, y), t = Math.min(4095.999, (rho - d) / outer.end * 4096), i = Math.floor(t), f = t - i, r = table[2 * i] * (1 - f) + table[2 * i + 2] * f; return [r * x / d, r * y / d, table[2 * i + 1] * (1 - f) + table[2 * i + 3] * f]; }; let most = 0;
      todo.forEach(one => one.ids.forEach(ids => ids.forEach((v, i) => { const w = ids[(i + 1) % ids.length], p = [X[v] / 8000, Y[v] / 8000], q = [X[w] / 8000, Y[w] / 8000], from = at(...p), way = minus(at(...q), from), len = dot(way, way); for (let k = 1; k < 16; k++) { const off = minus(at(p[0] + (q[0] - p[0]) * k / 16, p[1] + (q[1] - p[1]) * k / 16), from), t = dot(off, way) / len; most = Math.max(most, Math.hypot(...off.map((one2, j) => one2 - way[j] * t))); } })));
      need(`${name}: made as asked`, tol === 0.02, tol); need(`${name}: the outlines follow the raised surface`, most <= 0.02, most); } }

  /* ---------------- how many triangles is known beforehand, and a precision that is too fine gives way at once ---------------- */
  for (const [name, over, how, width, keeps] of [['large, extreme', {}, { tol: 0.002, thin: 0.2 }, 200, true], ['large and dense, extreme', { shape: 'onion', pat: 'rose', k: 2 }, { kind: 'colours', tol: 0.002, thin: 0.2 }, 300, false], ['large, usual', { shape: 'onion', pat: 'net' }, { kind: 'tiles' }, 300, true]]) {
    const got = check(name, over, how, width); if (!got) continue; const { load, tol } = got.info, n = got.single.tri.length / 3, asked = how.tol || 0.02, inside = 0.35;
    need(`${name}: the number of triangles was foreseen`, n < load.guess * 1.35 + 1.2e5 && n > load.guess * (1 - inside), `${n} for ${load.guess}`); need(`${name}: ${keeps ? 'kept as asked' : 'a coarser precision, and a note'}`, keeps ? tol === asked : tol > asked && tol <= 0.02 && got.notes.some(one => typeof one === 'string' && one.includes(`at most ${tol} mm off`)), `${tol} ${JSON.stringify(got.notes)}`); need(`${name}: not more than a browser holds`, n < 1.3e6, n);
  }

  /* ---------------- the thinnest wall is a true limit ---------------- */
  const spaces = {};
  for (const [name, over, how, width] of [['thin 1.5, lines', {}, { thin: 1.5, do_line: 0.3, do_wall: 0.4, do_in: 'shell' }, 120], ['thin 0.8, open', { pat: 'rose' }, { kind: 'open', do_line: 0.4, do_wall: 0.3, do_footw: 0.1 }, 90], ['thin 1, tiles', { shape: 'ball', k: 2 }, { kind: 'tiles', thin: 1, do_line: 0.5, do_gap: 0 }, 110], ['thin 0.4, colours', { pat: 'hex' }, { kind: 'colours', thin: 0.4, do_line: 0.1, do_gap: 0 }, 70], ['thin 1.2, one section', { n: 8 }, { do_part: 'part', kind: 'open', thin: 1.2, do_line: 0.4 }, 150], ['thin 0.8, onion', { shape: 'onion', pat: 'net' }, { do_low: 0.1, do_line: 1 }, 100]]) {
    const got = check(name, over, how, width); if (!got) continue; const { thin, X, Y, todo, rho, outer, times } = Object.assign({ thin: 0.8 }, got.info), table = outer.rz, slack = 0.004; need(`${name}: a note about it`, got.notes.some(one => one.text && /thinnest wall you allow/.test(one.text)) || name.includes('onion'), JSON.stringify(got.notes));
    // the borders of the pieces as they are in the body; pieces of the first section against all
    const place = v => { const x = X[v] / 8000, y = Y[v] / 8000, d = Math.hypot(x, y), t = Math.min(4095.999, (rho - d) / outer.end * 4096), i = Math.floor(t), f = t - i, r = table[2 * i] * (1 - f) + table[2 * i + 2] * f; return [r * x / d, r * y / d, table[2 * i + 1] * (1 - f) + table[2 * i + 3] * f]; };
    const loops = todo.map(one => one.ids.map(ids => ids.map(place))), segs = [], cell = Math.max(2, 2 * thin), grid = new Map(), keyOf = p => p.map(v => Math.floor(v / cell)).join(); loops.forEach((rings, id) => rings.forEach(ring => ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], n = segs.push([p, q, id]) - 1, m = Math.ceil(Math.hypot(...minus(q, p)) / cell) + 1, keys = new Set(); for (let j = 0; j <= m; j++) keys.add(keyOf(p.map((v, c) => v + (q[c] - v) * j / m))); keys.forEach(key => { if (!grid.has(key)) grid.set(key, []); grid.get(key).push(n); }); })));
    const segDist = (p, a, b) => { const u = minus(b, a), t = Math.max(0, Math.min(1, dot(minus(p, a), u) / (dot(u, u) || 1))); return Math.hypot(...a.map((v, i) => v + u[i] * t - p[i])); }; let least = Infinity, narrow = Infinity;
    loops.forEach((rings, id) => { if (id % times && todo.length > 200) return; rings.forEach(ring => ring.forEach(p => { const c = p.map(v => Math.floor(v / cell)); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let m = -1; m < 2; m++) (grid.get([c[0] + i, c[1] + j, c[2] + m].join()) || []).forEach(n => { const [a, b, other] = segs[n]; if (other !== id) least = Math.min(least, segDist(p, a, b)); }); })); });
    if (least < Infinity) need(`${name}: no line is thinner`, least >= thin - slack, least); spaces[name] = least;
    if (how.kind === 'tiles' || how.kind === 'colours') loops.forEach((rings, id) => {      // the largest circle in each piece, on the flat plane that touches the dome there
      if (id % times || (todo[id].whole)) return; const mid = [0, 1, 2].map(i => rings[0].reduce((sum, p) => sum + p[i] / rings[0].length, 0)), up = rings[0].reduce((sum, p, i, all) => { const n = cross(minus(p, mid), minus(all[(i + 1) % all.length], mid)); return sum.map((v, j) => v + n[j]); }, [0, 0, 0]), len = Math.hypot(...up), n = up.map(v => v / len), e = (v => { const l = Math.hypot(...v); return v.map(w => w / l); })(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), f = cross(n, e);
      narrow = Math.min(narrow, 2 * run(`mkBiggest`)(rings.map(ring => ring.map(p => [dot(minus(p, mid), e), dot(minus(p, mid), f)]))).r); });
    if (narrow < Infinity) need(`${name}: no piece is narrower`, narrow >= thin * 0.97 - slack, narrow);
    // straight through the wall, at some hundred places
    if (!how.do_part && got.info.way !== 'solid') { const Z = pattern(over), ray = caster(got.single), { a, foot } = got.info; let wall = Infinity; for (let i = 0; i < 300; i++) { const s = 0.02 + rnd() * (Z.sTop - 0.02), ang = rnd() * TAU, q = Z.at(s), dir = [q[2] * Math.sin(ang), -q[2] * Math.cos(ang), q[3]], from = [q[0] * a * Math.sin(ang) + got.info.axis[0], -q[0] * a * Math.cos(ang) + got.info.axis[1], q[1] * a + foot].map((v, n2) => v + dir[n2] * 3), hit = ray(from, dir.map(v => -v), 3 + 4 * thin); if (hit.length > 1) wall = Math.min(wall, hit[1] - hit[0]); } need(`${name}: the wall is not thinner`, wall >= Math.min(thin, got.info.wall) - slack, wall); }
  }

  /* ---------------- volume against a sum of its own ---------------- */
  for (const [name, over, how, width] of [['volume, ball', { shape: 'ball', top: 'none' }, { do_in: 'shell' }, 120], ['volume, ball, solid', { shape: 'ball', pat: 'net', top: 'plain' }, { do_in: 'solid', kind: 'tiles' }, 120], ['volume, ball, open', { shape: 'ball', pat: 'rose', extra: false, top: 'none' }, { kind: 'open', do_foot: 0 }, 150]]) {
    const got = check(name, over, Object.assign({ do_gap: 0, thin: 0.2, do_low: 0.4 }, how), width); if (!got) continue; const { a, line, lower, rise, wall, foot } = got.info, Z = pattern(over), ball = r => 2 / 3 * Math.PI * r ** 3, closed = how.do_in === 'solid'; let lines = 0, all = 0, up = 0; const N = 6000;
    for (let i = 0; i < N; i++) {      // equal steps in height are equal areas on a ball
      const s = Math.asin((i + 0.5) / N), U = ((i * 0.6180339887) % 1) * Z.round, wide = Math.max(lower, line * Math.cos(s)), in2 = s < Z.sTop; if (in2 || closed) all++; if (!in2 && !closed) continue;
      const at = s * a, end = (Z.sTop - s) * a, on = how.kind === 'tiles' ? at > wide && (at < 2 * wide || (in2 ? Z.dist(U, s) * a < wide / 2 : -end < wide / 2)) : at < wide || end < wide || Z.dist(U, s) * a < wide / 2; if (on) lines++; else up++;
    }
    const share = (how.kind === 'tiles' ? up : lines) / N, ring = Math.PI * foot * ((a + rise) ** 2 - (closed ? 0 : Math.min(a - wall, a + rise - 4) ** 2)), want = how.kind === 'open' ? share * (ball(a) - ball(a - wall)) : ball(a) - (closed ? 0 : ball(a) * (1 - all / N) + all / N * ball(a - wall)) + ring + share * (ball(a + rise) - ball(a));
    near(`${name}: by hand`, got.volume, want, want * 0.02);
  }
  // the words follow the output size
  { const words = (got, ...by) => got.say(...by).map(one => one.text || one).join(' | '), one = check('words, one section', {}, { do_part: 'part' }, 180), dome = check('words, hollow', {}, { do_in: 'tent' }, 100), even = check('words, even wall', {}, { do_in: 'shell' }, 100);
    if (one) { need('words: half a section makes half a dome', /12 times .* becomes 90 mm wide and 61\.6 mm high/.test(words(one, 0.5, 0.5, 0.5)), words(one, 0.5, 0.5, 0.5)); need('words: a taller section still fits', /becomes 180 mm wide and 246\.4 mm high/.test(words(one, 2, 1, 1)), words(one, 2, 1, 1)); need('words: a section stretched one way no longer fits', /no longer meet/.test(words(one, 1, 1.2, 1)) && !/no longer meet/.test(words(one, 1, 1, 1))); }
    if (dome) need('words: a dome made lower may need supports', /may need supports/.test(words(dome, 1, 1, 0.7)) && !/may need supports/.test(words(dome, 1, 1, 1.4)) && !/may need supports/.test(words(dome, 2, 2, 2)));
    if (even) { const high = by => +(/From a height of ([\d.]+) mm/.exec(words(even, 1, 1, by)) || [])[1]; near('words: heights follow the size', high(2), 2 * high(1), 0.11); } }
  // the hollow that needs no supports: seen from below no place is flatter than 45 degrees
  for (const shape of shapes) { const got = check(`no supports, ${shape}`, { shape }, { do_in: 'tent', do_rise: 0.1 }, 100); if (!got) continue; const { pts, tri } = got.single, { a, foot, wall } = got.info; let flat = 0, area = 0;
    for (let t = 0; t < tri.length; t += 3) { const p = [0, 1, 2].map(i => [0, 1, 2].map(j => pts[3 * tri[t + i] + j] / 1000)), n = cross(minus(p[1], p[0]), minus(p[2], p[0])), len = Math.hypot(...n), r = Math.max(...p.map(q => Math.hypot(q[0] - got.W / 2, q[1] - got.D / 2))); if (Math.min(...p.map(q => q[2])) < foot + 0.01 || r > got.W / 2 - wall * 0.5) continue; const mid = [0, 1, 2].map(j => (p[0][j] + p[1][j] + p[2][j]) / 3), inward = n[0] * (mid[0] - got.W / 2) + n[1] * (mid[1] - got.D / 2) < 0; if (!inward) continue; area += len / 2; if (-n[2] / len > 0.7071 + 0.03) flat += len / 2; }
    need(`no supports, ${shape}: the inside is steep enough`, area > 100 && flat < area * 0.004, `${flat} of ${area} mm²`); need(`no supports, ${shape}: said so`, got.notes.some(one => typeof one === 'string' && /needs no supports/.test(one)) && a > 0); }
  { // a section: as many of them as said fill the round, and its two sides are flat
    const got = check('one section', { n: 9 }, { do_part: 'part', do_in: 'shell' }, 200), whole = check('its dome', { n: 9 }, { do_in: 'shell' }, 200); if (got && whole) { need('one section: 9 of them', got.notes.some(one => /Print this section 9 times/.test(one.text || one))); let low = 0, side = 0; const { pts, tri } = got.single, { angle } = got.info; for (let t = 0; t < tri.length; t += 3) { const p = [0, 1, 2].map(i => [0, 1, 2].map(j => pts[3 * tri[t + i] + j] / 1000)), area = Math.hypot(...cross(minus(p[1], p[0]), minus(p[2], p[0]))) / 2; if (p.every(q => q[2] === 0)) low += area; if (p.every(q => Math.abs(q[2] * Math.cos(angle) - q[1] * Math.sin(angle)) < 0.002)) side += area; } near('one section: both sides are alike and flat', side, low, low * 1e-3); need('one section: it lies on its side', low > 100, low); near('one section: 9 make the dome', got.volume * 9, whole.volume, whole.volume * 0.03); } }

  /* ---------------- settings, limits, words ---------------- */
  const none = make({}, { do_line: 3, do_wall: 5, thin: 5 }, 20); need('too small is said in words', typeof none.none === 'string' && none.none.length > 20, JSON.stringify(none.none));
  const plain = make({ colour: 'none' }, { kind: 'colours' }, 80), few = make({}, { kind: 'colours', do_reels: 2 }, 80); need('lines only: one colour for the pieces', plain.bodies.length === 2, plain.bodies.length); need('at most two filaments', few.bodies.length === 2, few.bodies.length);
  const wide = run(`[P3D_REAL['${ID}'].wide(${params({})}), P3D_REAL['${ID}'].wide(${params({ shape: 'onion', dia: 300, bulge: 20 })})]`); near('the width of the drawing', wide[0], 200, 0); near('an onion is wider than its base', wide[1], 360, 1);
  { const one = make({}, {}, 100), two = make({}, {}, 100), same = (p, q) => p.length === q.length && p.every((v, i) => v === q[i]); need('the same settings give the same body', same(one.single.pts, two.single.pts) && same(one.single.tri, two.single.tri)); }
  const poor = JSON.parse(run(`JSON.stringify(P3D_REAL['${ID}'].settings.filter(p => !p.tip || p.tip.length > 190 || !/[.!?]$/.test(p.tip) || !p.k.startsWith('do_')).map(p => p.k))`)); need('every setting has a short explanation', !poor.length, poor.join());
  const { collect } = require('../i18n/extract.js'), fs = require('fs'), path = require('path'), home = path.join(__dirname, '../../src/i18n'), mine = collect('v11-ui-print3d-2dome.js').map(one => one.s), spoken = new Map(); need('texts are found', mine.length > 40, mine.length);
  for (const lang of ['fr', 'es']) {
    mine.forEach(s => need(`${lang}: translation of "${s}"`, run(`I18N.has(${JSON.stringify(s)}, '${lang}')`)));
    [path.join(home, lang + '.json'), ...fs.readdirSync(path.join(home, 'parts')).filter(file => file.endsWith(`.${lang}.json`)).map(file => path.join(home, 'parts', file))].forEach(file => Object.entries(JSON.parse(fs.readFileSync(file, 'utf8'))).forEach(([key, value]) => { if (value !== key.split('|')[0] && !spoken.has(value)) spoken.set(value, key); }));
  }
  mine.forEach(s => need(`"${s}" is no translation of another text`, !spoken.has(s), spoken.get(s)));
  print(`print3ddome: ${bodies} bodies with ${triangles} triangles; slowest ${slow[1]} (${slow[0]} ms); furthest from the true curve ${Object.entries(worst).map(([tol, v]) => `${v.toFixed(4)} at ${tol}`).join(', ')}; thinnest line ${Object.entries(spaces).map(([name, v]) => `${v.toFixed(3)} (${name})`).join(', ')}`);
};
