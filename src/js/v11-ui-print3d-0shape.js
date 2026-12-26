    /**
     * ============================================================================
     * V11 3D PRINT, SHARED SHAPES: what the entries of P3D_REAL and P3D_SHEETS build their bodies from
     *
     * Everything is in mm, z up, seen from above as the thing itself (y up). A mesh is { pts, tri } in whole thousandths of a mm, closed, normals outwards. What
     * cannot be made closed is null. Parts may lie anywhere: p3sSet and p3sDone put them on the bed.
     *
     *   p3sFaces(points, faces)        body from corners [x, y, z] and flat faces, each a list of numbers of corners that runs to the left round seen from outside;
     *                                  a face with holes is a list of such lists (holes the other way round)
     *   p3sHull(points)                the smallest body without dents round points: good for rounded and cut edges
     *   p3sPlate(outline, holes, z0, z1)   a flat piece between two heights. holes: a list of outlines, or null
     *   p3sStack(regions, snap)        flat levels painted over each other: [{ loops, high }]. loops: outlines to the left, holes to the right round (p3sText gives them
     *                                  so). Later ones cover earlier ones; high: height of the top above the bed, 0 = a hole right through. Areas of different height
     *                                  may lie inside each other, but not touch along an edge (leave 0.02 mm). At most 16 changes of height
     *   p3sText(text, height, opts)    letters and digits as { loops, w, h, closed }, height = that of a capital. See there
     *   p3sLoops(loops, move)          loops turned, made larger and moved: { by, turn (degrees), x, y }
     *   p3sCut(mesh, z, opts)          what lies above (opts.under: below, turned over) a level, with a flat base there; opts.holes: outlines sunk into the base by opts.deep
     *   p3sMove(mesh, x, y, z)         the mesh moved by mm         p3sJoin(meshes)   several that do not touch as one
     *   p3sDone(bodies, notes, single) data for make() from one thing: bodies [{ name, col, mesh }]; single only when there are several
     *   p3sSet(parts, opts)            data for make() from loose parts, laid out on the bed: [{ name, col, mesh }] or [{ name, bodies: [...], single }];
     *                                  opts { gap 3, bed 220, notes, keep: in the given order }
     *   P3S_FAIL                       the words when a body does not close
     * Names that start with p3s are for all files of the tab 3D print.
     * ============================================================================
     */
    const P3S_FAIL = 'This did not give a closed body. A slightly different size or thickness often helps.';
    const p3sWhole = v => Math.round(v * P3D_UNIT);

    /* ======================== bodies ======================== */
    // The triangles of a flat face that looks along n, from the corners as they are saved: so rounding never turns one over. rings: lists of corners, the face on their left
    function p3sFill(pts, rings, n, tri) {
      const main = [0, 1, 2].reduce((best, i) => (Math.abs(n[i]) > Math.abs(n[best]) ? i : best), 0), one = n[main] > 0 ? (main + 1) % 3 : (main + 2) % 3, two = 3 - main - one, X = [], Y = [], id = [];
      const made = p3dFill(X, Y, rings.map(ring => ring.map(v => { X.push(pts[3 * v + one]); Y.push(pts[3 * v + two]); id.push(v); return id.length - 1; }))); if (!made) return false;
      for (let i = 0; i < made.length; i++) tri.push(id[made[i]]);
      return true;
    }
    const p3sGood = mesh => (mesh && p3dClosed(mesh.pts, mesh.tri) ? mesh : null);
    function p3sFaces(points, faces) {
      const pts = points.flatMap(p => p.map(p3sWhole)), tri = []; let ok = true;
      faces.forEach(face => {
        const rings = Array.isArray(face[0]) ? face : [face], n = [0, 0, 0]; rings[0].forEach((v, i, ring) => { const p = points[v], q = points[ring[(i + 1) % ring.length]]; for (let a = 0; a < 3; a++) n[a] += (p[(a + 1) % 3] - q[(a + 1) % 3]) * (p[(a + 2) % 3] + q[(a + 2) % 3]); });
        if (rings.length === 1 && rings[0].length === 3) tri.push(...rings[0]); else if (!p3sFill(pts, rings, n, tri)) ok = false;
      });
      return ok ? p3sGood({ pts, tri }) : null;
    }
    /**
     * p3sHull(points) -> mesh. Points are added one by one: the triangles that see the new one go, and the rim of that gap is joined to it. Which side a point is on is
     * worked out exactly: in ordinary numbers where these are sure, else in whole numbers of any length.
     */
    function p3sHull(points) {
      const seen = new Set(), P = []; points.forEach(p => { const q = p.map(p3sWhole), key = q.join(); if (!seen.has(key)) { seen.add(key); P.push(q); } }); const n = P.length;
      const side = (f, p) => {        // above 0: p lies outside the triangle f
        const x = p[0] - f.o[0], y = p[1] - f.o[1], z = p[2] - f.o[2], v = f.m[0] * x + f.m[1] * y + f.m[2] * z, sure = 1e-15 * 8 * (f.big[0] * Math.abs(x) + f.big[1] * Math.abs(y) + f.big[2] * Math.abs(z)); if (Math.abs(v) > sure) return v;
        const [ux, uy, uz, wx, wy, wz] = f.e.map(BigInt), s = (uy * wz - uz * wy) * BigInt(x) + (uz * wx - ux * wz) * BigInt(y) + (ux * wy - uy * wx) * BigInt(z); return s > 0n ? 1 : s < 0n ? -1 : 0;
      };
      const face = (a, b, c) => { const o = P[a], u = [0, 1, 2].map(i => P[b][i] - o[i]), w = [0, 1, 2].map(i => P[c][i] - o[i]), at = (i, j) => [u[i] * w[j] - u[j] * w[i], Math.abs(u[i] * w[j]) + Math.abs(u[j] * w[i])], parts = [at(1, 2), at(2, 0), at(0, 1)]; return { a, b, c, o, e: [...u, ...w], m: parts.map(v => v[0]), big: parts.map(v => v[1]), gone: false }; };
      const far = score => { let best = 0, at = -1; for (let i = 0; i < n; i++) { const v = Math.abs(score(P[i])); if (v > best) { best = v; at = i; } } return at; };
      if (n < 4) return null; const i1 = far(p => Math.hypot(...p.map((v, i) => v - P[0][i]))), line = P[i1].map((v, i) => v - P[0][i]), i2 = far(p => { const d = p.map((v, i) => v - P[0][i]); return Math.hypot(line[1] * d[2] - line[2] * d[1], line[2] * d[0] - line[0] * d[2], line[0] * d[1] - line[1] * d[0]); }); if (i2 < 0) return null;
      const plane = face(0, i1, i2), i3 = far(p => side(plane, p)); if (i3 < 0 || side(plane, P[i3]) === 0) return null;
      const [a, b, c, d] = side(plane, P[i3]) < 0 ? [0, i1, i2, i3] : [0, i2, i1, i3], first = new Set([a, b, c, d]); let live = [face(a, b, c), face(a, d, b), face(b, d, c), face(c, d, a)];
      for (let i = 0; i < n; i++) {
        if (first.has(i)) continue;
        const sees = live.filter(f => side(f, P[i]) > 0); if (!sees.length) continue;
        const rim = new Map(); sees.forEach(f => { f.gone = true; [[f.a, f.b], [f.b, f.c], [f.c, f.a]].forEach(([u, v]) => { if (!rim.delete(v * n + u)) rim.set(u * n + v, [u, v]); }); });
        live = live.filter(f => !f.gone); rim.forEach(([u, v]) => live.push(face(u, v, i)));
      }
      const used = new Map(), pts = [], tri = live.flatMap(f => [f.a, f.b, f.c]).map(v => { if (!used.has(v)) { used.set(v, used.size); pts.push(...P[v]); } return used.get(v); });
      return p3sGood({ pts, tri });
    }
    // A loop in whole thousandths without corners on top of each other or on a straight line; null when nothing is left
    function p3sRing(loop) {
      let ring = loop.map(p => [p3sWhole(p[0]), p3sWhole(p[1])]);
      for (let n = 0; n !== ring.length && ring.length > 2;) { n = ring.length; const out = []; ring.forEach((p, i) => { const q = out.length ? out[out.length - 1] : ring[n - 1], r = ring[(i + 1) % n], ux = p[0] - q[0], uy = p[1] - q[1], wx = r[0] - p[0], wy = r[1] - p[1]; if (ux * wy !== uy * wx || ux * wx + uy * wy < 0) out.push(p); }); ring = out; }
      return ring.length > 2 ? ring : null;
    }
    function p3sPlate(outline, holes, z0, z1) {
      const rings = [outline, ...(holes || [])].map(p3sRing), low = p3sWhole(z0), high = p3sWhole(z1), X = [], Y = []; if (rings.some(ring => !ring) || high <= low) return null;
      const ids = rings.map((ring, i) => ((mkArea(ring) > 0) === (i === 0) ? ring : ring.slice().reverse()).map(p => { X.push(p[0]); Y.push(p[1]); return X.length - 1; })), n = X.length, flat = p3dFill(X, Y, ids); if (!flat) return null;
      const pts = [], tri = []; [low, high].forEach(z => X.forEach((x, i) => pts.push(x, Y[i], z)));
      for (let i = 0; i < flat.length; i += 3) tri.push(flat[i] + n, flat[i + 1] + n, flat[i + 2] + n, flat[i], flat[i + 2], flat[i + 1]);
      ids.forEach(ring => ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length]; tri.push(v, w, w + n, v, w + n, v + n); }));
      return p3sGood({ pts, tri });
    }
    function p3sStack(regions, snap) {
      const levels = []; regions.forEach(one => { const last = levels[levels.length - 1]; if (last && last.high === one.high) last.loops = last.loops.concat(one.loops); else levels.push({ high: one.high, loops: one.loops }); });
      if (!levels.length || levels.length > 16) return null;
      // how often each level lies round a place is one digit (to the base 64) of a large number: eight digits in each of the two numbers that the net keeps for an edge
      const segs = [], wa = [], wb = []; levels.forEach((one, i) => { const by = 64 ** (i % 8); one.loops.forEach(ring => { for (let k = 0, j = ring.length - 1; k < ring.length; j = k++) { segs.push(ring[j][0], ring[j][1], ring[k][0], ring[k][1]); wa.push(i < 8 ? by : 0); wb.push(i < 8 ? 0 : by); } }); });
      const net = mkNet(segs, snap || 0.004, wa, wb, 4 * MK_MAX_EDGES); if (net.tooMany) return null;
      const nE = net.A.length, alive = new Uint8Array(nE); for (let e = 0; e < nE; e++) if (net.WA[e] || net.WB[e]) alive[e] = 1;
      const { loops, loopOf } = mkTrace(net, alive), inside = loops.map(() => []), wind = loops.map(() => null), todo = [];
      loops.forEach((lp, i) => { if (lp.area <= 0) { if (lp.up >= 0) inside[lp.up].push(i); else { wind[i] = [0, 0]; todo.push(i); } } });
      while (todo.length) {
        const i = todo.pop(), w = wind[i]; inside[i].forEach(j => { if (!wind[j]) { wind[j] = w; todo.push(j); } });
        loops[i].hs.forEach(h => { const j = loopOf[h ^ 1], sg = h & 1 ? -1 : 1, e = h >> 1; if (!wind[j]) { wind[j] = [w[0] - sg * net.WA[e], w[1] - sg * net.WB[e]]; todo.push(j); } });
      }
      const highs = [0, ...new Set(levels.map(one => one.high).filter(v => v > 0))], top = w => {
        let found = -1; if (w) w.forEach((v, half) => { for (let i = 0; i < 8 && v; i++) { const digit = ((v % 64) + 96) % 64 - 32; if (digit > 0) found = Math.max(found, 8 * half + i); v = (v - digit) / 64; } });
        return found < 0 || !(levels[found].high > 0) ? 0 : highs.indexOf(levels[found].high);
      };
      const flat = p3dRings(net, alive, loopOf, wind.map(top)); if (!flat) return null;
      const mesh = p3dSolid(flat, highs, 0); return mesh && p3sMove(mesh, flat.x0, flat.y0, 0);
    }
    // Several bodies that do not touch, as one
    function p3sJoin(meshes) { const pts = [], tri = []; meshes.forEach(one => { const from = pts.length / 3; one.pts.forEach(v => pts.push(v)); one.tri.forEach(v => tri.push(v + from)); }); return { pts, tri }; }
    function p3sMove(mesh, x, y, z) { const by = [x, y, z].map(p3sWhole); return { pts: mesh.pts.map((v, i) => v + by[i % 3]), tri: mesh.tri }; }

    function p3sCut(mesh, z, opts) {
      const { under, holes = [], deep = 0 } = opts || {}, from = under ? mesh.pts.map((v, i) => (i % 3 ? -v : v)) : mesh.pts, V = from.length / 3, pts = [], tri = [], own = new Map(), spot = new Map(), rim = []; let level = p3sWhole(under ? -z : z);
      const taken = new Set(); for (let i = 2; i < from.length; i += 3) taken.add(from[i]); for (let i = 0; i < 40 && taken.has(level); i++) level++;      // never through a corner
      const put = (x, y, h) => { const key = x + ' ' + y + ' ' + h; if (!spot.has(key)) { spot.set(key, pts.length / 3); pts.push(x, y, h); } return spot.get(key); };
      const corner = v => { if (!own.has(v)) own.set(v, put(from[3 * v], from[3 * v + 1], from[3 * v + 2])); return own.get(v); };
      const cross = (p, q) => { const a = Math.min(p, q), b = Math.max(p, q), key = a * V + b + V; if (!own.has(key)) { const t = (level - from[3 * a + 2]) / (from[3 * b + 2] - from[3 * a + 2]); own.set(key, put(Math.round(from[3 * a] + (from[3 * b] - from[3 * a]) * t), Math.round(from[3 * a + 1] + (from[3 * b + 1] - from[3 * a + 1]) * t), level)); } return own.get(key); };
      for (let t = 0; t < mesh.tri.length; t += 3) {
        const c = [mesh.tri[t], mesh.tri[t + 1], mesh.tri[t + 2]], up = c.map(v => from[3 * v + 2] > level), many = up.filter(Boolean).length; if (!many) continue; if (many === 3) { tri.push(...c.map(corner)); continue; }
        const i = up.indexOf(many === 1), [p, q, r] = [c[i], c[(i + 1) % 3], c[(i + 2) % 3]], one = cross(p, q), two = cross(p, r), add = (...ids) => { if (new Set(ids).size === 3) tri.push(...ids); };
        if (many === 1) { add(corner(p), one, two); if (one !== two) rim.push([one, two]); } else { const qi = corner(q), ri = corner(r); add(qi, ri, two); add(qi, two, one); if (one !== two) rim.push([two, one]); }
      }
      // the edges of the cut as loops
      const next = new Map(); for (const [a, b] of rim) { if (next.has(a)) return null; next.set(a, b); }
      const X = [], Y = [], ids = [], rings = []; const node = v => { X.push(pts[3 * v]); Y.push(pts[3 * v + 1]); ids.push(v); return ids.length - 1; };
      while (next.size) { const start = next.keys().next().value, ring = []; let v = start; do { ring.push(v); const w = next.get(v); next.delete(v); v = w; } while (v !== start && v !== undefined); if (v !== start || ring.length < 3) return null; rings.push(ring.map(node)); }
      const high = level + p3sWhole(deep);
      if (deep > 0) for (const loop of holes) {
        const ring = p3sRing(loop.map(p => [p[0], under ? -p[1] : p[1]])); if (!ring) continue; if (mkArea(ring) > 0) ring.reverse(); const low = ring.map(p => put(p[0], p[1], level)), lid = ring.map(p => put(p[0], p[1], high)); rings.push(low.map(node));
        low.forEach((v, i) => { const j = (i + 1) % low.length; tri.push(v, low[j], lid[j], v, lid[j], lid[i]); });
        const x2 = ring.map(p => p[0]).reverse(), y2 = ring.map(p => p[1]).reverse(), back = lid.slice().reverse(), roof = p3dFill(x2, y2, [x2.map((_, i) => i)]); if (!roof) return null; for (let i = 0; i < roof.length; i += 3) tri.push(back[roof[i]], back[roof[i + 2]], back[roof[i + 1]]);
      }
      const base = p3dFill(X, Y, rings); if (!base) return null; for (let i = 0; i < base.length; i += 3) tri.push(ids[base[i]], ids[base[i + 2]], ids[base[i + 1]]);
      return p3sGood({ pts: pts.map((v, i) => (i % 3 === 2 ? v - level : v)), tri });
    }

    /* ======================== what make() gives back ======================== */
    function p3sBox(meshes) { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; meshes.forEach(({ pts }) => { for (let i = 0; i < pts.length; i++) { const a = i % 3, v = pts[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } }); return { lo, hi, size: lo.map((v, i) => hi[i] - v) }; }
    const p3sShift = (mesh, by) => ({ pts: mesh.pts.map((v, i) => v - by[i % 3]), tri: mesh.tri });
    function p3sDone(bodies, notes, single) {
      if (!bodies.length || bodies.some(one => !one.mesh) || (bodies.length > 1 && !single)) return { none: P3S_FAIL };
      const whole = single || bodies[0].mesh, { lo } = p3sBox(bodies.map(one => one.mesh)), list = bodies.map(one => Object.assign({}, one, { mesh: p3sShift(one.mesh, lo) })), one = single ? p3sShift(whole, lo) : list[0].mesh, facts = p3dFacts(one);
      return { W: facts.W, D: facts.D, H: facts.H, volume: facts.volume, bodies: list, single: one, notes: notes || [] };
    }
    function p3sSet(parts, opts) {
      const { gap = 3, bed = P3D_BED, notes = [], keep = false } = opts || {}, space = p3sWhole(gap), most = p3sWhole(bed);
      const list = parts.map((part, no) => { const bodies = part.bodies || [part]; if (bodies.some(one => !one.mesh) || (bodies.length > 1 && !part.single)) return null; const box = p3sBox(bodies.map(one => one.mesh)); return { no, name: part.name, bodies, single: part.single || bodies[0].mesh, lo: box.lo, w: box.size[0], d: box.size[1] }; });
      if (!list.length || list.some(one => !one)) return { none: P3S_FAIL };
      const order = keep ? list : list.slice().sort((one, two) => two.d - one.d || two.w - one.w), widest = Math.max(...list.map(one => one.w)); let best = null;
      // in rows, for every width at which another part would fit in the first one: the most compact layout wins, one that fits on the bed before all others
      const rows = wide => { let x = 0, y = 0, deep = 0, W = 0; const at = order.map(one => { if (x && x + one.w > wide) { x = 0; y += deep + space; deep = 0; } const spot = [x, y]; x += one.w + space; W = Math.max(W, x - space); deep = Math.max(deep, one.d); return spot; }); return { at, W, D: y + deep }; };
      const widths = new Set([widest]); let sum = 0; order.forEach(one => { sum += one.w + space; if (sum - space >= widest) widths.add(sum - space); }); for (let w = widest; w <= Math.max(widest, most); w += Math.max(1000, (most - widest) / 60)) widths.add(Math.round(w));
      widths.forEach(wide => { const got = rows(wide), score = Math.max(got.W, got.D) + (got.W + got.D) / 100 + (got.W > most || got.D > most ? 1e9 : 0); if (!best || score < best.score) best = Object.assign(got, { score }); });
      const bodies = [], whole = []; order.forEach((one, i) => { const by = [one.lo[0] - best.at[i][0], one.lo[1] - best.at[i][1], one.lo[2]]; one.bodies.forEach(body => bodies.push({ name: body.name, col: body.col || P3D_BODY, part: one.no, group: one.name, mesh: p3sShift(body.mesh, by) })); whole.push(p3sShift(one.single, by)); });
      bodies.sort((one, two) => one.part - two.part); const single = p3sJoin(whole), facts = p3dFacts(single);
      return { W: facts.W, D: facts.D, H: facts.H, volume: facts.volume, bodies, single, notes, loose: true };
    }

    /* ======================== letters and digits ======================== */
    // Where there is no canvas, or a font without the sign: letters of straight strokes on a grid of 4 x 6. Pairs of digits are places, '|' begins a new stroke
    const P3S_PLAIN = {
      A: '002640|1333', B: '000636454433303|0333|33424130 00', C: '46061000 40', D: '0006364541301000', E: '46060040|0333', F: '460600|0333', G: '4606004043 23', H: '0006|4046|0343', I: '2026', J: '46411001', K: '0006|0346|0340', L: '060040', M: '0006234640', N: '00064046',
      O: '0006464000', P: '000646430 3', Q: '0006464000|2240', R: '00064643 03|2340', S: '460603434000', T: '0646|2620', U: '06004046', V: '062046', W: '0610233046', X: '0046|0640', Y: '062346|2320', Z: '06460040',
      0: '0006464000', 1: '152620', 2: '06464303 0040', 3: '06464000|1343', 4: '36034 3|3630', 5: '46060343400 0', 6: '46060040430 3', 7: '064610', 8: '0006464000|0343', 9: '4303064640 00',
      '-': '1333', '+': '1333|2224', '=': '0242|0444', '/': '0046', '.': '2021', ',': '2110', ':': '2122|2425', '!': '2021|2326', '?': '0646432322|2021', '%': '0046|0506|4041', '(': '36143230', ')': '16341210', "'": '2526', '×': '1135|1531', '÷': '0343|2122|2425', '°': '1416363414', '*': '1335|1533|2236', '#': '1016|3036|0242|0444'
    };
    const p3sPlainBox = '0006464000';
    function p3sPlainGlyph(sign) {
      const key = sign.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toUpperCase(), code = (P3S_PLAIN[key] || (key.trim() ? p3sPlainBox : '')).replace(/ /g, ''), half = 0.075, rings = []; if (!code) return { loops: [], left: 0, right: 0, wide: 0.35 };
      code.split('|').forEach(way => { const pts = (way.match(/\d\d/g) || []).map(two => [half + (+two[0]) * (0.6 - 2 * half) / 4, half + (+two[1]) * (1 - 2 * half) / 6]); for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (q[0] - p[0]) / len * half, y = (q[1] - p[1]) / len * half; rings.push([[p[0] - x + y, p[1] - y - x], [q[0] + x + y, q[1] + y - x], [q[0] + x - y, q[1] + y + x], [p[0] - x - y, p[1] - y + x]]); } });
      const loops = mkRegion([rings], n => n > 0, 1e-4).flatMap(one => [one.pts, ...one.holes]), xs = loops.flat().map(p => p[0]); return { loops, left: Math.min(...xs), right: Math.max(...xs), wide: 0.75 };
    }
    // The edge of what is dark in a picture, between the pixels where it is half dark: loops with the dark on their left, y up, in pixels
    function p3sTrace(alpha, W, H) {
      const v = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : alpha[y * W + x]), next = new Map(), at = new Map(), S = 2 * (W + 2), half = 127.5;
      const key = (x, y, down) => (((y + 1) * (W + 2) + x + 1) * 2 + down), spot = (x, y, down) => { const k = key(x, y, down); if (!at.has(k)) { const a = v(x, y), b = down ? v(x, y + 1) : v(x + 1, y), t = (half - a) / (b - a); at.set(k, down ? [x, -(y + t)] : [x + t, -y]); } return k; };
      for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) {
        const a = v(x, y) > half, b = v(x + 1, y) > half, c = v(x + 1, y + 1) > half, d = v(x, y + 1) > half, code = (a ? 8 : 0) + (b ? 4 : 0) + (c ? 2 : 0) + (d ? 1 : 0); if (!code || code === 15) continue;
        const top = () => spot(x, y, 0), right = () => spot(x + 1, y, 1), low = () => spot(x, y + 1, 0), left = () => spot(x, y, 1), go = (p, q) => next.set(p, q);
        if (code === 1) go(left(), low()); else if (code === 2) go(low(), right()); else if (code === 3) go(left(), right()); else if (code === 4) go(right(), top()); else if (code === 6) go(low(), top()); else if (code === 7) go(left(), top()); else if (code === 8) go(top(), left()); else if (code === 9) go(top(), low()); else if (code === 11) go(top(), right()); else if (code === 12) go(right(), left()); else if (code === 13) go(right(), low()); else if (code === 14) go(low(), left());
        else if (code === 5) { go(right(), top()); go(left(), low()); } else { go(top(), left()); go(low(), right()); }
      }
      const loops = []; while (next.size) { const start = next.keys().next().value, ring = []; let k = start; do { ring.push(at.get(k)); const to = next.get(k); next.delete(k); k = to; } while (k !== undefined && k !== start); loops.push(ring.reverse()); }
      return loops;
    }
    // A closed loop with as few points as tol allows
    function p3sThin(ring, tol) { let far = 0, best = -1; ring.forEach((p, i) => { const d = Math.hypot(p[0] - ring[0][0], p[1] - ring[0][1]); if (d > best) { best = d; far = i; } }); return mkThin(ring.slice(0, far + 1), tol).slice(0, -1).concat(mkThin(ring.slice(far).concat([ring[0]]), tol).slice(0, -1)); }
    const P3S_GLYPHS = new Map();
    // One sign, a capital being 1 high: { loops, left, right, wide: how far to the next one }. px: the height of a capital in pixels when it is traced
    function p3sGlyph(sign, px, font) {
      const key = px + '|' + font + '|' + sign; if (P3S_GLYPHS.has(key)) return P3S_GLYPHS.get(key); let got = null;
      try {
        const cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true }), draw = (text, em) => {
          c.font = font.replace('{1}', String(em)); const wide = Math.ceil(c.measureText(text).width), pad = Math.ceil(em * 0.3), W = wide + 2 * pad, H = Math.ceil(em * 1.7); cv.width = W; cv.height = H; c.font = font.replace('{1}', String(em)); c.fillStyle = '#000'; c.textBaseline = 'alphabetic'; c.fillText(text, pad, Math.round(em * 1.2));
          const bytes = c.getImageData(0, 0, W, H).data; if (bytes.length !== 4 * W * H) return null; const alpha = new Uint8Array(W * H); let any = false; for (let i = 0; i < alpha.length; i++) if ((alpha[i] = bytes[4 * i + 3]) > 127) any = true;
          return { any, wide: c.measureText(text).width, loops: any ? p3sTrace(alpha, W, H).map(ring => ring.map(p => [p[0] + 0.5 - pad, p[1] - 0.5 + Math.round(em * 1.2)])) : [] };
        };
        const cap = draw('H', 200), high = cap && cap.any ? Math.max(...cap.loops.flat().map(p => p[1])) / 200 : 0;
        if (high > 0.4) {
          const em = Math.round(px / high), one = draw(sign, em), size = em * high;
          if (one && (one.any || !sign.trim())) { const loops = one.loops.map(ring => p3sThin(ring, 0.2)).filter(ring => ring.length > 2 && Math.abs(mkArea(ring)) > 4).map(ring => ring.map(p => [p[0] / size, p[1] / size])), xs = loops.flat().map(p => p[0]); got = { loops, left: xs.length ? Math.min(...xs) : 0, right: xs.length ? Math.max(...xs) : 0, wide: one.wide / size }; }
        }
      } catch (err) { /* no canvas here */ }
      if (P3S_GLYPHS.size > 600) P3S_GLYPHS.clear(); P3S_GLYPHS.set(key, got = got || p3sPlainGlyph(sign)); return got;
    }
    // Outlines with their holes: [[outline, hole ...] ...]
    function p3sNest(loops) { const out = loops.filter(ring => mkArea(ring) > 0).map(ring => ({ size: mkArea(ring), list: [ring] })).sort((one, two) => one.size - two.size); loops.filter(ring => mkArea(ring) < 0).forEach(ring => { const home = out.find(one => one.size > -mkArea(ring) && mkWind([one.list[0]], ring[0][0], ring[0][1])); if (home) home.list.push(ring); }); return out.map(one => one.list); }
    // How thick the thinnest stroke is: from places on the edge straight across to the edge that runs alongside
    function p3sStroke(loops) {
      const all = []; loops.forEach(ring => ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len > 1e-9) all.push({ p, q, len, x: (q[0] - p[0]) / len, y: (q[1] - p[1]) / len }); })); let least = Infinity;
      all.forEach(one => { [0.25, 0.75].forEach(part => { const mx = one.p[0] + (one.q[0] - one.p[0]) * part, my = one.p[1] + (one.q[1] - one.p[1]) * part, nx = -one.y, ny = one.x; let near = Infinity, turn = 0; all.forEach(two => { if (two === one) return; const den = nx * two.y - ny * two.x; if (Math.abs(den) < 1e-9) return; const wx = two.p[0] - mx, wy = two.p[1] - my, t = (wx * two.y - wy * two.x) / den, u = (wx * ny - wy * nx) / den; if (t > 1e-6 && u >= 0 && u <= two.len && t < near) { near = t; turn = one.x * two.x + one.y * two.y; } }); if (turn < -0.85) least = Math.min(least, near); }); });
      return least;
    }
    /**
     * p3sText(text, height, opts) -> { loops, w, h, closed }: outlines to the left and holes to the right round, in mm, y up. height: of a capital letter or a digit
     *   thin    no stroke and no space inside a letter is narrower than this (0 = as the font is). Thin strokes are made thicker, narrow spaces are filled
     *   closed  how many holes of letters were filled for that: above 0 the letters are too small to read well
     *   tol     how closely the curves follow the font, 0.02     font   'sans' (standard), 'serif' or 'mono'     bold    true (standard) or false
     *   align   'centre' (standard), 'left' or 'right' of x      middle true (standard): the middle of a capital lies on y, else its foot
     *   x, y    where, 0, 0      turn   degrees, to the left round      most    at most this wide: made smaller when it would be wider
     * The letters come from the page's own fonts, traced on a canvas; in the tests, where there is none, straight strokes stand for them.
     */
    // i18n-skip-start
    const P3S_FONTS = { sans: 'Arial, Helvetica, "Liberation Sans", sans-serif', serif: 'Georgia, "Times New Roman", "Liberation Serif", serif', mono: '"JetBrains Mono", Consolas, "Courier New", monospace' };
    // i18n-skip-end
    function p3sText(text, height, opts) {
      const o = Object.assign({ thin: 0, tol: 0.02, font: 'sans', bold: true, align: 'centre', middle: true, x: 0, y: 0, turn: 0, most: 0 }, opts), px = Math.round(Math.max(120, Math.min(500, 0.3 * height / Math.max(0.0005, o.tol)))), font = `${o.bold ? 'bold ' : ''}{1}px ${P3S_FONTS[o.font] || P3S_FONTS.sans}`, signs = Array.from(String(text).normalize('NFC')), loops = [], fine = Math.max(5e-4, Math.min(0.004, o.tol / 4)); let x = 0, edge = -Infinity, closed = 0, h = height;
      if (o.most > 0) { const wide = signs.reduce((sum, sign) => sum + p3sGlyph(sign, px, font).wide, 0) * height + (signs.length - 1) * o.thin * 0.4; if (wide > o.most) h = height * o.most / wide; }
      signs.forEach(sign => {
        const glyph = p3sGlyph(sign, px, font); let own = glyph.loops.map(ring => ring.map(p => [p[0] * h, p[1] * h])), more = 0;
        if (own.length && o.thin > 0) {
          const stroke = p3sStroke(own), before = own.filter(ring => mkArea(ring) < 0).length; more = Math.max(0, (o.thin - stroke) / 2); const wide = more + o.thin / 2, union = sets => mkRegion([sets], n => n > 0, fine).map(one => [one.pts, ...one.holes]);
          // out by more than is needed and back again: what was narrower than thin between two edges is filled
          const grown = union(p3sNest(own).flatMap(list => makeOffset(list[0], -wide, { holes: list.slice(1), minArea: 0, tol: o.tol / 2 }))); own = grown.flatMap(list => makeOffset(list[0], o.thin / 2, { holes: list.slice(1), minArea: 0, tol: o.tol / 2 })); own = union(own).flat(); closed += Math.max(0, before - own.filter(ring => mkArea(ring) < 0).length);
        }
        if (own.length) { const left = Math.min(...own.flat().map(p => p[0])), right = Math.max(...own.flat().map(p => p[0])), room = Math.max(o.thin * 1.05, 0); if (edge > -Infinity) x = Math.max(x, edge + room - left); own.forEach(ring => loops.push(ring.map(p => [p[0] + x, p[1]]))); edge = right + x; }
        x += glyph.wide * h + 2 * more;
      });
      if (!loops.length) return { loops, w: 0, h: 0, closed: 0 };
      const x0 = Math.min(...loops.flat().map(p => p[0])), shift = o.align === 'left' ? -x0 : o.align === 'right' ? -edge : -(x0 + edge) / 2;
      return { loops: p3sLoops(loops.map(ring => ring.map(p => [p[0] + shift, p[1] - (o.middle ? h / 2 : 0)])), { turn: o.turn, x: o.x, y: o.y }), w: edge - x0, h, closed };
    }
    function p3sLoops(loops, move) { const { by = 1, turn = 0, x = 0, y = 0 } = move, co = Math.cos(turn * DEG) * by, si = Math.sin(turn * DEG) * by; return loops.map(ring => ring.map(p => [x + p[0] * co - p[1] * si, y + p[0] * si + p[1] * co])); }
