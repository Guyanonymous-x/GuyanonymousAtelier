    /**
     * ============================================================================
     * V11 3D PRINT, WOVEN BANDS, HILLS AND WAVES: three more ways to give a flat drawing depth (see P3D_WAYS in v11-ui-print3d-0real.js)
     *
     * P3D_WAYS.woven          the lines as flat bands that really go over and under each other. The strands of the Celtic generators are known (rpDesigner, rpPlait, rpShapes);
     *                         of every other drawing bandStrands follows the lines. Where more than two cross in one spot it is refused.
     * P3D_WAYS.pieces, hill   "Hills": high where many lines lie close together. It needs no closed pieces, so it suits loose lines too.
     * P3D_WAYS.pieces, wave   "Waves": the surface that a drawing of waves is a picture of, from the formula of its generator. Only offered where there is one (wvFormula).
     *
     * What is written here serves the files -8tools and -8paths too:
     *   wvNet(segs, label, snap, step)   a plane net of triangles from lines (mm, y up): { X, Y (whole thousandths of a mm), tri, lab }. label(x, y) in mm -> a number, or null where nothing is.
     *                                 step: no longer edges than this many mm in parts with a label above 0
     *   wvRefine(net, bad, most)      halves the edges for which bad(label, corner, corner) is true
     *   wvSolid(net, top)             the body: top(label, corner) -> mm above the bed. Other than fpSkin it may have any number of heights round one corner: the walls
     *                                 get a corner at each of them. Null when it is not closed (two parts that touch in one line only)
     * Names that start with wv are for this file and those two.
     * ============================================================================
     */

    /* ======================== a net of triangles from lines ======================== */
    function wvNet(segs, label, snap, step) {
      const net = mkNet(segs, snap || 0.01, null, null, 4 * MK_MAX_EDGES); if (net.tooMany) return { tooMany: true };
      if (step > 0) for (let e = 0, n = net.A.length; e < n; e++) {      // long lines get corners on their way, the same for both sides
        const a = net.A[e], b = net.B[e], parts = Math.ceil(Math.hypot(net.X[b] - net.X[a], net.Y[b] - net.Y[a]) / step); if (parts < 2) continue; let last = a;
        for (let i = 1; i < parts; i++) { const v = net.X.length; net.X.push(net.X[a] + (net.X[b] - net.X[a]) * i / parts); net.Y.push(net.Y[a] + (net.Y[b] - net.Y[a]) * i / parts); if (i === 1) net.B[e] = v; else { net.A.push(last); net.B.push(v); } last = v; } net.A.push(last); net.B.push(b);
      }
      const { loops } = mkTrace(net, null), inner = loops.map(() => []), X = net.X.map(p3sWhole), Y = net.Y.map(p3sWhole), tri = [], lab = [], idsOf = lp => lp.hs.map(h => (h & 1 ? net.B[h >> 1] : net.A[h >> 1])); loops.forEach((lp, i) => { if (lp.area <= 0 && lp.up >= 0) inner[lp.up].push(i); });
      for (let i = 0; i < loops.length; i++) {
        if (loops[i].area <= 1e-6) continue; const rings = [idsOf(loops[i]), ...inner[i].map(j => idsOf(loops[j]))], ids = [], x = [], y = [], net2 = fpMesh(x, y, rings.map(ring => ring.map(v => { x.push(X[v]); y.push(Y[v]); return ids.push(v) - 1; }))); if (!net2) return null; const made = net2.tri; if (!made.length) continue;
        let best = -1, big = 0; for (let j = 0; j < made.length; j += 3) { const [a, b, c] = [made[j], made[j + 1], made[j + 2]], size = (x[b] - x[a]) * (y[c] - y[a]) - (y[b] - y[a]) * (x[c] - x[a]); if (size > big) { big = size; best = j; } }
        if (best < 0) continue; const three = [made[best], made[best + 1], made[best + 2]], own = label(three.reduce((sum, v) => sum + x[v], 0) / 3 / P3D_UNIT, three.reduce((sum, v) => sum + y[v], 0) / 3 / P3D_UNIT); if (own == null) continue; net2.smooth();
        if (step > 0 && own > 0) wvFill(net2, x, y, rings, X, Y, step * P3D_UNIT); while (ids.length < x.length) { ids.push(X.length); X.push(x[ids.length - 1]); Y.push(y[ids.length - 1]); }
        for (let j = 0; j < made.length; j += 3) { tri.push(ids[made[j]], ids[made[j + 1]], ids[made[j + 2]]); lab.push(own); }
      }
      const all = { X, Y, tri, lab }; wvMerge(all); wvApart(all); return all.tri.length ? all : null;
    }
    // Corners inside a part, evenly, but none close to its edge: without them it would have long thin triangles
    function wvFill(net, x, y, rings, X, Y, step) {
      let x0 = Infinity, y0 = Infinity, y1 = -Infinity; rings[0].forEach(v => { x0 = Math.min(x0, X[v]); y0 = Math.min(y0, Y[v]); y1 = Math.max(y1, Y[v]); });
      const cells = new Map(), cell = (px, py) => Math.floor(px / step) * 4194304 + Math.floor(py / step); rings.forEach(ring => ring.forEach(v => { const key = cell(X[v], Y[v]); if (!cells.has(key)) cells.set(key, []); cells.get(key).push(v); }));
      const near = (px, py) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const list = cells.get(cell(px + i * step, py + j * step)); if (list && list.some(v => (X[v] - px) ** 2 + (Y[v] - py) ** 2 < 0.36 * step * step)) return true; } return false; };
      let row = 0, last = 0; for (let py = y0 + 0.5 * step + 0.5; py < y1; py += 0.87 * step, row++) {
        const cut = []; rings.forEach(ring => ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length]; if ((Y[v] > py) !== (Y[w] > py)) cut.push(X[v] + (X[w] - X[v]) * (py - Y[v]) / (Y[w] - Y[v])); })); cut.sort((a, b) => a - b);
        for (let k = 0; k + 1 < cut.length; k += 2) for (let i = Math.ceil((cut[k] - x0) / step - (row % 2 ? 0.25 : 0.75)), px = 0; (px = x0 + (i + (row % 2 ? 0.25 : 0.75)) * step) < cut[k + 1]; i++) { if (near(px, py)) continue; const v = net.put(Math.round(px), Math.round(py), last); if (v >= 0) last = v; }
      }
    }
    function wvHome(net) { let x0 = Infinity, y0 = Infinity; net.tri.forEach(v => { if (net.X[v] < x0) x0 = net.X[v]; if (net.Y[v] < y0) y0 = net.Y[v]; }); return [x0, y0]; }
    // Where two parts of the outline touch in one point only, each keeps a corner of its own there, a hair apart
    function wvApart(net) {
      const { X, Y, tri } = net, V = X.length, seen = new Set(), ends = new Map(); for (let e = 0; e < tri.length; e++) seen.add(tri[e] * V + tri[e % 3 === 2 ? e - 2 : e + 1]);
      for (let e = 0; e < tri.length; e++) { const a = tri[e], b = tri[e % 3 === 2 ? e - 2 : e + 1]; if (!seen.has(b * V + a)) ends.set(a, (ends.get(a) || 0) + 1); } const twice = new Set([...ends].filter(one => one[1] > 1).map(one => one[0])); if (!twice.size) return;
      const at = new Map(); tri.forEach((v, e) => { if (twice.has(v)) { if (!at.has(v)) at.set(v, []); at.get(v).push(e); } });
      at.forEach((list, v) => {
        const nx = e => tri[e % 3 === 2 ? e - 2 : e + 1], pv = e => tri[e % 3 === 0 ? e + 2 : e - 1], left = new Set(list); let first = true;
        while (left.size) {
          const fan = [left.values().next().value]; left.delete(fan[0]); for (let i = 0; i < fan.length; i++) left.forEach(e => { if (nx(e) === pv(fan[i]) || pv(e) === nx(fan[i])) { fan.push(e); left.delete(e); } });
          if (first) { first = false; continue; } let dx = 0, dy = 0; fan.forEach(e => [nx(e), pv(e)].forEach(w => { const len = Math.hypot(X[w] - X[v], Y[w] - Y[v]) || 1; dx += (X[w] - X[v]) / len; dy += (Y[w] - Y[v]) / len; })); const len = Math.hypot(dx, dy) || 1, id = X.length; X.push(X[v] + Math.round(6 * dx / len)); Y.push(Y[v] + Math.round(6 * dy / len)); fan.forEach(e => { tri[e] = id; });
        }
      });
    }
    // Edges between two triangles of one part are turned over where that makes the smallest corners larger (the rule of Delaunay)
    function wvTurn(X, Y, T, L) {
      const twin = new Int32Array(T.length).fill(-1), seen = new Map(), S = 16777216, nx = e => (e % 3 === 2 ? e - 2 : e + 1), pv = e => (e % 3 === 0 ? e + 2 : e - 1), side = (a, b, c) => (X[b] - X[a]) * (Y[c] - Y[a]) - (Y[b] - Y[a]) * (X[c] - X[a]), dot = (i, j, m) => (X[j] - X[i]) * (X[m] - X[i]) + (Y[j] - Y[i]) * (Y[m] - Y[i]);
      for (let e = 0; e < T.length; e++) { const a = T[e], b = T[nx(e)], back = seen.get(b * S + a); if (back === undefined) seen.set(a * S + b, e); else { seen.delete(b * S + a); if (L[Math.floor(e / 3)] === L[Math.floor(back / 3)]) { twin[e] = back; twin[back] = e; } } }
      const todo = []; for (let e = 0; e < T.length; e++) if (twin[e] > e) todo.push(e); const link = (e, o) => { twin[e] = o; if (o >= 0) twin[o] = e; };
      for (let left = 8 * T.length; todo.length && left > 0; left--) {
        const e = todo.pop(), f = twin[e]; if (f < 0) continue; const a = T[e], b = T[f], c = T[pv(e)], d = T[pv(f)], up = side(a, b, c), low = side(b, a, d); if (up + low <= 0) continue; const one = dot(c, a, b) * low, two = dot(d, b, a) * up; if (one + two >= -1e-9 * (Math.abs(one) + Math.abs(two))) continue; if (side(a, d, c) <= 0 || side(d, b, c) <= 0) continue;
        const o = [nx(e), pv(e), nx(f), pv(f)].map(v => twin[v]), t = e - e % 3, u = f - f % 3; T[t] = a; T[t + 1] = d; T[t + 2] = c; T[u] = d; T[u + 1] = b; T[u + 2] = c; link(t, o[2]); link(t + 2, o[1]); link(u, o[3]); link(u + 1, o[0]); link(t + 1, u + 2); todo.push(t, t + 2, u, u + 1);
      }
    }
    // False: that would be too many triangles; then the net is as it was before
    function wvRefine(net, bad, most) {
      const { X, Y } = net, before = X.length, known = new Map(); let T = net.tri, L = net.lab;
      for (let round = 0; round < 16; round++) {
        const mids = new Map(), key = (a, b) => (a < b ? a * 16777216 + b : b * 16777216 + a), out = [], labs = [];
        // two sides of a needle would get corners in the same place: they stay whole
        const needle = new Set(); for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [T[i], T[i + 1], T[i + 2]], near = (p, q) => Math.abs(X[p] - X[q]) + Math.abs(Y[p] - Y[q]) < 16; if (near(a, b) || near(b, c) || near(c, a)) needle.add(key(a, b)).add(key(b, c)).add(key(c, a)); else { const size = Math.abs((X[b] - X[a]) * (Y[c] - Y[a]) - (Y[b] - Y[a]) * (X[c] - X[a])); [[a, b], [b, c], [c, a]].forEach(([p, q]) => { if (size < 12 * Math.hypot(X[q] - X[p], Y[q] - Y[p])) needle.add(key(p, q)); }); } }
        for (let i = 0; i < T.length; i += 3) for (let k = 0; k < 3; k++) {
          const a = T[i + k], b = T[i + (k + 1) % 3], name = key(a, b); if (mids.has(name) || needle.has(name)) continue; const lab = L[i / 3], was = known.get(name); if (was === lab || was === -9) continue;
          if (Math.abs(X[a] - X[b]) + Math.abs(Y[a] - Y[b]) > 120 && bad(lab, Math.min(a, b), Math.max(a, b))) { mids.set(name, X.length); X.push(Math.floor((X[a] + X[b]) / 2)); Y.push(Math.floor((Y[a] + Y[b]) / 2)); } else known.set(name, was === undefined ? lab : -9);
        }
        if (!mids.size) break;
        for (let i = 0; i < T.length; i += 3) {
          const t = [T[i], T[i + 1], T[i + 2]], m = [0, 1, 2].map(k => { const v = mids.get(key(t[k], t[(k + 1) % 3])); return v === undefined ? -1 : v; }), many = m.filter(v => v >= 0).length, lab = L[i / 3], add = (...list) => { for (let j = 0; j < list.length; j += 3) { out.push(list[j], list[j + 1], list[j + 2]); labs.push(lab); } }, far = (a, b) => Math.hypot(X[b] - X[a], Y[b] - Y[a]);
          if (!many) add(...t); else if (many === 3) add(t[0], m[0], m[2], t[1], m[1], m[0], t[2], m[2], m[1], m[0], m[1], m[2]);
          else if (many === 1) { const s = m.findIndex(v => v >= 0), [a, b, c] = [t[s], t[(s + 1) % 3], t[(s + 2) % 3]]; add(a, m[s], c, m[s], b, c); }
          else { const s = m.findIndex(v => v < 0), [a, b, c] = [t[s], t[(s + 1) % 3], t[(s + 2) % 3]], bc = m[(s + 1) % 3], ca = m[(s + 2) % 3]; if (far(a, bc) < far(b, ca)) add(bc, c, ca, a, b, bc, a, bc, ca); else add(bc, c, ca, a, b, ca, b, bc, ca); }
        }
        T = out; L = labs; wvTurn(X, Y, T, L); if (T.length / 3 > (most || 0.42 * FP_MOST)) { X.length = before; Y.length = before; return false; }
      }
      net.tri = T; net.lab = L; return true;
    }
    // Two lines that part at a very sharp angle may have corners in the same place: these become one corner
    function wvMerge(net) {
      const { X, Y } = net, first = new Map(), own = new Int32Array(X.length); let same = false; for (let v = 0; v < X.length; v++) { const key = (X[v] + 33554432) * 67108864 + Y[v] + 33554432, was = first.get(key); if (was === undefined) { first.set(key, v); own[v] = v; } else { own[v] = was; same = true; } } if (!same) return;
      const T = [], L = []; for (let i = 0; i < net.tri.length; i += 3) { const a = own[net.tri[i]], b = own[net.tri[i + 1]], c = own[net.tri[i + 2]]; if (a !== b && b !== c && a !== c) { T.push(a, b, c); L.push(net.lab[i / 3]); } } net.tri = T; net.lab = L;
    }
    function wvSolid(net, top) {
      const level = new Map();      // corners where high and low parts take turns: there all get the height of the highest
      for (let tries = 0; tries < 4; tries++) { const touch = [], got = wvShell(net, level.size ? (l, v) => { const z = level.get(v); return z === undefined ? top(l, v) : z; } : top, touch); if (got || !touch.length) return got; const of = new Set(touch); touch.forEach(v => level.set(v, 0)); net.tri.forEach((v, i) => { if (of.has(v)) level.set(v, Math.max(level.get(v), top(net.lab[Math.floor(i / 3)], v))); }); }
      return null;
    }
    function wvShell(net, top, touch) {
      const { X, Y, tri, lab } = net, V = X.length, [x0, y0] = wvHome(net), levels = new Array(V), ids = new Map(), pts = [], out = [], Z = new Array(tri.length), edges = new Map();
      for (let i = 0; i < tri.length; i++) { const v = tri[i], z = p3sWhole(top(lab[Math.floor(i / 3)], v)), list = levels[v] || (levels[v] = [0]); Z[i] = z; if (!list.includes(z)) list.push(z); }
      levels.forEach(list => list.sort((a, b) => a - b));
      const at = (v, z) => { const list = levels[v], name = v * 64 + list.indexOf(z); let id = ids.get(name); if (id === undefined) { id = pts.length / 3; ids.set(name, id); pts.push(X[v] - x0, Y[v] - y0, z); } return id; }, chain = (v, from, to) => { const list = levels[v].filter(z => z >= Math.min(from, to) && z <= Math.max(from, to)); return from > to ? list.reverse() : list; };
      const wall = (a, b, lowA, lowB, highA, highB) => {      // seen from the part on the left of a -> b
        const A = chain(a, lowA, highA), B = chain(b, lowB, highB); let i = 0, j = 0;
        while (i < A.length - 1 || j < B.length - 1) { if (j < B.length - 1 && (i >= A.length - 1 || (j + 1) / (B.length - 1) <= (i + 1) / (A.length - 1))) { out.push(at(a, A[i]), at(b, B[j]), at(b, B[j + 1])); j++; } else { out.push(at(a, A[i]), at(b, B[j]), at(a, A[i + 1])); i++; } }
      };
      for (let i = 0; i < tri.length; i += 3) {
        if (Z[i] <= 0 || Z[i + 1] <= 0 || Z[i + 2] <= 0) return null; out.push(at(tri[i], Z[i]), at(tri[i + 1], Z[i + 1]), at(tri[i + 2], Z[i + 2]));
        for (let k = 0; k < 3; k++) { const m = (k + 1) % 3, a = tri[i + k], b = tri[i + m], back = b * V + a, other = edges.get(back); if (other === undefined) { if (edges.has(a * V + b)) return null; edges.set(a * V + b, i + k); } else { edges.delete(back); const oa = Z[other - other % 3 + (other % 3 + 1) % 3], ob = Z[other]; if (oa !== Z[i + k] || ob !== Z[i + m]) wall(a, b, oa, ob, Z[i + k], Z[i + m]); } }
      }
      // round the outside, and the underside from its corners only
      const next = new Map(), rings = []; for (const e of edges.values()) { const m = e - e % 3 + (e % 3 + 1) % 3; wall(tri[e], tri[m], 0, 0, Z[e], Z[m]); if (next.has(tri[e])) return null; next.set(tri[e], tri[m]); }
      while (next.size) { const start = next.keys().next().value, ring = []; let v = start; do { ring.push(v); const w = next.get(v); next.delete(v); v = w; } while (v !== start && v !== undefined); if (v !== start) return null; rings.push(ring); }
      const bed = p3dFill(X, Y, rings); if (!bed) return null; for (let i = 0; i < bed.length; i += 3) out.push(at(bed[i], 0), at(bed[i + 2], 0), at(bed[i + 1], 0));
      const got = fpHeal({ pts, tri: out }); if (got) return got;
      const seen = new Set(), where = new Map(); ids.forEach((id, name) => where.set(id, Math.floor(name / 64))); for (let i = 0; i < out.length; i++) { const a = out[i], b = out[i % 3 === 2 ? i - 2 : i + 1], key = a * 16777216 + b; if (seen.has(key)) { if (where.get(a) === where.get(b)) touch.push(where.get(a)); } else seen.add(key); } return null;
    }
    // The sides of closed loops as short lines for wvNet
    const wvEdges = (rings, segs) => { rings.forEach(ring => { for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) segs.push(ring[j][0], ring[j][1], ring[i][0], ring[i][1]); }); return segs; };
    const wvIn = (rings, x, y) => mkWind(rings, x, y) !== 0;
    // How far along a line each of its corners lies; of a closed one also the end
    const wvFar = (pts, closed) => { const far = [0]; for (let i = 1; i < pts.length + (closed ? 1 : 0); i++) { const p = pts[i - 1], q = pts[i % pts.length]; far.push(far[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); } return far; };

    /* ======================== woven bands ======================== */
    const WV_KINDS = [['weave', 'Bands that hold by themselves'], ['plate', 'Bands on a plate']];
    const WV_KNOWN = { 'celtic-designer': P => rpDesigner(P, 0), 'celtic-knots': () => rpPlait(classicAdv('celtic-knots'), 0), 'knot-shapes': P => rpShapes(P, 0) };
    // The strands in mm of the drawing, y down, in the form of bandStrands: { strands, nodes, stats, band: how wide they are drawn, or 0, clip }
    function wvStrands(ctx, V, width) {
      const id = state.mode === 'generators' ? state.generators.activeId : '';
      if (WV_KNOWN[id]) {
        const G = WV_KNOWN[id](GX[id] ? gxParams(id) : null); if (!G || !G.strands.some(one => one.pts.length > 1)) return { none: 'There is no rope in this drawing yet.' };
        const turn = (G.turn || 0) * DEG, co = Math.cos(turn), si = Math.sin(turn), nodes = [], made = new Map(), swap = V.wv_swap === true, strands = G.strands.map(one => { const pts = one.pts.map(p => [p[0] * co - p[1] * si, p[0] * si + p[1] * co]); return { pts, closed: !!one.closed, len: 0, line: 0, passes: [], start: null, end: null }; }), thin = 0.4 * V.tol * mkBox(strands.map(st => st.pts)).w / width;
        G.strands.forEach((one, no) => {
          const st = strands[no], n = st.pts.length, far = wvFar(st.pts, st.closed); st.len = far[far.length - 1];
          one.cross.forEach(k => {
            const p = st.pts[k.at], a = st.pts[st.closed ? (k.at + n - 1) % n : Math.max(0, k.at - 1)], b = st.pts[st.closed ? (k.at + 1) % n : Math.min(n - 1, k.at + 1)], pass = { strand: st, node: null, at: far[k.at], dir: Math.atan2(b[1] - a[1], b[0] - a[0]), level: !!k.over !== swap ? 1 : -1 }, was = made.get(k.other + ' ' + k.otherAt);
            if (was) { pass.node = was.node; was.node.passes.push(pass); was.node.cross.push(pass); was.node.cross.sort((x, y) => y.level - x.level); [was, pass].forEach((q, i) => { q.i = i; q.j = i + 2; }); } else { pass.node = { x: p[0], y: p[1], passes: [pass], ends: [], cross: [pass], odd: false, broken: false }; nodes.push(pass.node); made.set(no + ' ' + k.at, pass); } st.passes.push(pass);
          });
          st.passes.sort((x, y) => x.at - y.at);
        });
        strands.forEach(st => { st.pts = st.closed ? p3sThin(st.pts, thin) : mkThin(st.pts, thin); const far = wvFar(st.pts, st.closed), less = far[far.length - 1] / st.len; st.len *= less; st.passes.forEach(p => { p.at *= less; }); });
        return { strands, nodes, stats: { crossings: nodes.length, multi: 0, broken: 0 }, band: G.width, clip: null };
      }
      let last = null;
      for (const tol of [V.tol, 0.02, 0.06].filter((one, i) => !i || one > V.tol * 1.01)) {
        const cap = tol < 0.05 ? p3dCapture(ctx, 1, width, tol) : ctx.capture({}); if (cap.rich) continue; if (!cap.lines.length) return { none: 'There are no lines in this drawing to make bands of.' };
        const lines = cap.lines.slice(); if (V.wv_frame !== false && cap.clip) lines.push({ pts: cap.clip.pts, closed: true, kind: 'curve' });
        last = bandStrands(lines, { swap: V.wv_swap === true }); if (last.tooMany) continue; return Object.assign(last, { band: 0, clip: cap.clip && V.wv_frame === false ? cap.clip.pts : null, cap });
      }
      return last || { tooMany: true };
    }
    // The strands k times as large with bands of this width, and their pieces (bandPieces)
    function wvPieces(net, k, wide) {
      const strands = new Map(net.strands.map(st => [st, { pts: st.pts.map(p => [p[0] * k, p[1] * k]), closed: st.closed, len: st.len * k, passes: [], start: null, end: null }])), nodes = new Map(net.nodes.map(node => [node, { passes: [], cross: [], ends: node.ends }])), pass = new Map();
      net.strands.forEach(st => { const own = strands.get(st); own.start = st.start && nodes.get(st.start); own.end = st.end && nodes.get(st.end); own.passes = st.passes.map(p => { const one = Object.assign({}, p, { strand: own, node: nodes.get(p.node), at: p.at * k }); pass.set(p, one); return one; }); });
      net.nodes.forEach(node => { const own = nodes.get(node); own.passes = node.passes.map(p => pass.get(p)); own.cross = node.cross.map(p => pass.get(p)); }); const list = [...strands.values()];
      return Object.assign(bandPieces({ strands: list }, { w: wide, edge: net.clip ? net.clip.map(p => [p[0] * k, p[1] * k]) : null }), { strands: list, wide, k });
    }
    // How high a strand lies at s, from 0 to 1: up over every crossing where it is on top. slope: how long it goes down after that
    function wvRise(st, half, slope) {
      const marks = st.passes.filter(p => p.level !== null).map(p => { const other = p.node.cross.find(q => q !== p), sin = other ? Math.max(0.2, Math.abs(Math.sin(p.dir - other.dir))) : 1, cos = other ? Math.abs(Math.cos(p.dir - other.dir)) : 0; return { s: p.at, over: p.level > 0, wide: Math.min(6 * half, half * (1 + cos) / sin) }; }), n = marks.length, ups = [];
      marks.forEach((one, i) => {
        if (!one.over) return;
        const side = way => { let next = marks[i + way], gap = Infinity; if (next) gap = Math.abs(next.s - one.s); else if (st.closed && n > 1) { next = marks[(i + way + n) % n]; gap = st.len - Math.abs(next.s - one.s); } if (!next) return [one.wide, slope]; if (next.over) return [one.wide, Math.min(slope, Math.max(0.2, gap - one.wide))]; const room = gap - one.wide - next.wide, least = Math.min(slope, 0.3 * gap); return room >= least ? [one.wide, Math.min(slope, room)] : [Math.max(0.2 * gap, one.wide - (least - room)), least]; };
        const [a, ra] = side(-1), [b, rb] = side(1); ups.push({ s: one.s, a, b, ra, rb });
      });
      const turns = st.closed ? [0, st.len, -st.len] : [0];
      return s => { let most = 0; for (const up of ups) for (const turn of turns) { const d = s + turn - up.s, over = d < 0 ? -d - up.a : d - up.b, long = d < 0 ? up.ra : up.rb; if (over <= 0) return 1; if (over < long) most = Math.max(most, (1 + Math.cos(Math.PI * over / long)) / 2); } return most; };
    }
    // The outline of a plate that is grow wider than what lies on it (loops, outlines and holes): 'own', 'round' or 'rect'. 'own' only where that is one piece
    function wvAround(loops, edge, grow, tol) {
      const all = mkBox(loops), cx = (all.x0 + all.x1) / 2, cy = (all.y0 + all.y1) / 2;
      if (edge === 'own') { const union = mkRegion([loops], n => n > 0, 0.004).map(one => one.pts), wide = union.flatMap(ring => makeOffset(ring, -grow, { round: true, tol, minArea: 0 }).filter(two => mkArea(two) > 0)), again = mkRegion([wide], n => n > 0, 0.004).map(one => one.pts); if (again.length === 1) return again; }
      if (edge === 'round') { let far = 0; loops.forEach(ring => ring.forEach(p => { far = Math.max(far, Math.hypot(p[0] - cx, p[1] - cy)); })); return [p3dCircle(cx, cy, far + grow, tol)]; }
      return [[[all.x0 - grow, all.y0 - grow], [all.x1 + grow, all.y0 - grow], [all.x1 + grow, all.y1 + grow], [all.x0 - grow, all.y1 + grow]]];
    }
    function wvWoven(P, V, width, ctx) {
      V = Object.assign(ctlDefaults(P3D_WAYS.woven.settings()), V);      // bands that do not hang together get a plate: its settings are not in the list then
      const net = wvStrands(ctx, V, width), notes = [], warn = text => notes.push({ text, kind: 'warn' }); if (net.none || net.tooMany) return net.none ? { none: net.none } : { tooMany: true };
      const { stats } = net; if (!stats.crossings) return { none: 'The lines of this drawing do not cross each other, or they already have gaps there, so there is nothing to weave. The flat relief or the hills suit it better.' };
      if (stats.multi) return { none: `Three or more lines cross in one spot here (places: ${stats.multi}), so no band can go over or under. The shaped pieces suit this drawing better.` };
      const T = Math.max(+V.wv_high, V.thin), mid = mkBox(net.strands.map(st => st.pts)), rim = Math.max(+V.wv_rim, 0.05), base = Math.max(+V.wv_plate, V.thin), want = net.band || bandWidth(net), asked = +V.wv_wide, slope = Math.max(+V.wv_slope, 0.2); let plate = V.kind === 'plate', got = null;
      // the width of the print is that from edge to edge: pointed corners reach further than half a band
      const lay = less => {
        const side = plate ? 2 * rim : 0; let k = (width - side) / (mid.w + (asked > 0 ? 0 : want * less)), one = null; if (asked > 0) k = (width - side - asked) / mid.w; if (!(k > 0)) return null;
        for (let i = 0; i < 5; i++) { one = wvPieces(net, k, Math.max(V.thin, asked > 0 ? asked * less : want * less * k)); if (!one.pieces.length) return null; const off = net.clip ? 0 : width - side - mkBox(one.pieces.flatMap(pc => pc.loops)).w; if (Math.abs(off) < 0.002) break; k *= 1 + off / (mid.w * k); if (!(k > 0)) return null; }
        return one;
      };
      const make = less => {
        const one = lay(less); if (!one) return null; const { wide, strands, k, pieces } = one, half = wide / 2, round = V.wv_top === 'flat' ? 0 : Math.min(0.55 * T, 0.8 * half) * Math.min(1, +V.wv_round / 100), clip = net.clip ? [net.clip.map(p => [p[0] * k, -p[1] * k])] : null, floor = plate ? base : 0, info = new Map(strands.map(st => [st, { far: wvFar(st.pts, st.closed), rise: wvRise(st, half, slope) }]));
        // the lines near a piece: only those of its own part of the strand, so that a band that crosses itself is not confused
        const near = pieces.map(pc => { const st = pc.strand, { far } = info.get(st), n = st.pts.length, list = [], from = pc.from - 1.5 * wide, to = pc.to + 1.5 * wide; for (const turn of st.closed ? [-st.len, 0, st.len] : [0]) for (let i = 0; i < far.length - 1; i++) { const s0 = far[i] + turn, s1 = far[i + 1] + turn; if (s1 < from || s0 > to || s1 - s0 < 1e-7) continue; const p = st.pts[i], q = st.pts[(i + 1) % n]; list.push([p[0], p[1], q[0] - p[0], q[1] - p[1], s0, s1 - s0]); } const groups = []; for (let i = 0; i < list.length; i += 6) { const part = list.slice(i, i + 6), box = mkBox([part.flatMap(one2 => [[one2[0], one2[1]], [one2[0] + one2[2], one2[1] + one2[3]]])]); groups.push([box.x0, box.y0, box.x1, box.y1, part]); } groups.last = 0; return groups; });
        const height = (no, x, up) => {
          const y = -up; let best = Infinity, s = 0, found = 0; const groups = near[no]; for (let g = -1; g < groups.length; g++) { const at = g < 0 ? groups.last : g, group = groups[at]; if (!group || (g >= 0 && at === groups.last)) continue; const gx = Math.max(group[0] - x, 0, x - group[2]), gy = Math.max(group[1] - y, 0, y - group[3]); if (gx * gx + gy * gy >= best) continue; for (const [px, py, dx, dy, s0, len] of group[4]) { const t = Math.max(0, Math.min(1, ((x - px) * dx + (y - py) * dy) / (len * len))), ex = px + dx * t - x, ey = py + dy * t - y, d = ex * ex + ey * ey; if (d < best) { best = d; s = s0 + t * len; found = at; } } } groups.last = found;
          const z = floor + T * (1 + info.get(pieces[no].strand).rise(s)); return round ? z - round * Math.min(1, best / half / half) : z;
        };
        const loops = pieces.map(pc => pc.loops.map(ring => ring.map(p => [p[0], -p[1]]))), boxes = loops.map(list => mkBox(list)), segs = []; loops.forEach(list => wvEdges(list, segs)); if (clip) wvEdges(clip, segs);
        const outer = plate ? wvAround(loops.flatMap(list => (mkArea(list[0]) > 0 ? list : list.map(ring => ring.slice().reverse()))), V.wv_edge === 'auto' ? (net.cap ? p3dRound(net.cap) : 'own') : V.wv_edge, rim, V.tol) : null; if (outer) wvEdges(outer, segs);
        const label = (x, y) => { if (clip && !wvIn(clip, x, y)) return null; let best = null, most = -Infinity; for (let i = 0; i < loops.length; i++) { const b = boxes[i]; if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1 || !wvIn(loops[i], x, y)) continue; const z = height(i, x, y); if (z > most) { most = z; best = i + 1; } } return best != null ? best : outer && wvIn(outer, x, y) ? 0 : null; };
        const far = round ? Math.min(0.5 * slope, half) : 0.5 * slope; let plane = null; for (const snap of [0.02, 0.035, 0.012].map(v => (V.tol < 0.01 ? 0.4 * v : v))) { plane = wvNet(segs, label, snap, far); if (plane) break; } if (!plane || plane.tooMany) return plane;
        const { X, Y } = plane, Z = new Map(), top = (l, v) => { if (!l) return base; const key = l * 16777216 + v; let z = Z.get(key); if (z === undefined) { z = height(l - 1, X[v] / P3D_UNIT, Y[v] / P3D_UNIT); Z.set(key, z); } return z; };
        for (const eps of [1, 2, 5, 12].map(v => 2.5 * V.tol * v)) {
          if (wvRefine(plane, (l, a, b) => { if (!l) return false; const z = height(l - 1, (X[a] + X[b]) / 2 / P3D_UNIT, (Y[a] + Y[b]) / 2 / P3D_UNIT); return Math.abs(z - (top(l, a) + top(l, b)) / 2) > eps; })) break; Z.clear(); one.coarse = true;
        }
        const mesh = wvSolid(plane, top); if (!mesh) return null; return Object.assign(one, { mesh, parts: fpParts(mesh) });
      };
      // as wide as wanted, unless narrower bands leave clearly more room between crossings that lie close together
      const widths = [1, 0.9, 0.8, 0.7, 0.6], narrow = widths.map(less => { const one = lay(less); return one ? one.tight : Infinity; }), least = Math.min(...narrow), from = widths[Math.max(0, narrow.findIndex(tight => tight <= 1.3 * least + 1))];
      const began = Date.now(); for (const more of [1, 0.985, 0.96, 0.92, 0.85]) {
        if (Date.now() - began > 12000) break;
        let one = make(from * more); if (one && one.tooMany) return { tooMany: true };
        if (one && one.mesh && one.parts > 1 && !plate) { plate = true; notes.push('These bands do not all hang together, so they were put on a plate.'); one = make(from * more); }
        if (one && one.mesh) { got = one; break; }
      }
      if (!got) return { none: P3S_FAIL }; const { wide } = got;
      if (got.tight > 0.2 * got.pieces.length) return { none: 'At this size the bands lie so close that nothing is left between them. Make the print larger or the bands narrower.' };
      notes.push(`Crossings: ${stats.crossings}`, `The bands are ${p3dMm(wide)} mm wide and ${p3dMm(T)} mm thick.`);
      if (wide <= V.thin + 1e-6 && (!asked || asked < V.thin - 1e-6)) warn(`The bands were made as wide as your thinnest wall: ${p3dMm(V.thin)} mm.`); else if (asked > 0 && wide < asked - 0.02) warn('The bands were made narrower, or they would lie on each other between the crossings.');
      if (stats.broken) notes.push(`Places where a band goes over or under twice in a row: ${stats.broken}`); if (got.tight) warn(`Places where two crossings lie too close for a band between them: ${got.tight}`);
      notes.push('It needs no supports: every band reaches down to the bed, except where it lies on another one.'); if (got.coarse) notes.push('So many bands would make too large a file at this precision, so their slopes were made a little coarser.');
      const data = fpDone([{ name: 'Woven flat bands', col: P3D_BODY, mesh: got.mesh }], got.mesh, notes); if (!data.none) { data.wall = Math.min(wide, T); data.info2 = { wide, high: T, tight: got.tight, crossings: stats.crossings }; } return data;
    }
    P3D_WAYS.woven = {
      name: 'Woven bands', size: 'Finished width (mm)', wide: () => null, kinds: WV_KINDS,
      settings: (P, kind) => fpOwn(kind, [
        { k: 'wv_wide', label: 'Width of the bands (mm, 0 = by itself)', t: 'range', def: 0, min: 0, max: 20, step: 0.1, tip: 'By itself it is chosen so that some space stays between the bands.' },
        { k: 'wv_high', label: 'Thickness of a band (mm)', t: 'range', def: 1.6, min: 0.4, max: 10, step: 0.1, tip: 'Where one band lies on another, the print is twice as high.' },
        { k: 'wv_top', label: 'Top of the bands', t: 'sel', def: 'round', opts: [['round', 'Rounded'], ['flat', 'Flat']], tip: 'Rounded bands look like cord, flat ones like strips of paper or leather.' },
        { k: 'wv_swap', label: 'Swap over and under', t: 'bool', def: false, tip: 'Every band that went over a crossing now goes under it.' },
        { k: 'wv_slope', label: 'Length of the slopes (mm)', t: 'range', def: 3, min: 0.3, max: 20, step: 0.1, adv: true, tip: 'How gently a band climbs over the next one. Where two crossings lie close, the slope is shorter.' },
        { k: 'wv_round', label: 'Rounding (%)', t: 'range', def: 100, min: 10, max: 100, step: 5, adv: true, on: V => V.wv_top !== 'flat', tip: 'How much lower the edges of a band are than its middle.' },
        { k: 'wv_frame', label: 'A band round the edge', t: 'bool', def: true, adv: true, tip: 'Where the drawing is cut off, a band along that edge holds the loose ends. A drawing without such an edge stays as it is.' },
        { k: 'wv_plate', label: 'Thickness of the plate (mm)', t: 'range', def: 1.6, min: 0.4, max: 12, step: 0.1, by: ['plate'], tip: 'How thick the plate under the lines or pieces is.' },
        { k: 'wv_edge', label: 'Shape of the plate', t: 'sel', def: 'auto', opts: [['auto', 'Automatic'], ['own', 'Along the bands'], ['rect', 'A rectangle round it'], ['round', 'A circle round it']], by: ['plate'], tip: 'Along the bands it follows their outline, without the spaces between them.' },
        { k: 'wv_rim', label: 'Plate wider than the bands (mm)', t: 'range', def: 2, min: 0, max: 40, step: 0.5, by: ['plate'], tip: 'How far the plate reaches past the outermost bands on every side.' }
      ]),
      make: wvWoven
    };

    /* ======================== hills and waves: one surface ======================== */
    // A body with an uneven top. outline: loops in mm, y up; high(x, y) -> mm above the bed; step: how close together its corners lie at least; eps: how far it may be off
    function wvSurface(outline, high, step, eps) {
      const segs = wvEdges(outline, []), Z = new Map(); let coarse = false;
      for (const more of [1, 1.6, 3, 6]) {
        const net = wvNet(segs, (x, y) => (wvIn(outline, x, y) ? 1 : null), 0.01, step * Math.sqrt(more)); if (!net || net.tooMany) return null; const { X, Y } = net; Z.clear();
        const top = (l, v) => { let z = Z.get(v); if (z === undefined) { z = high(X[v] / P3D_UNIT, Y[v] / P3D_UNIT); Z.set(v, z); } return z; };
        if (net.tri.length / 3 < 0.42 * FP_MOST && wvRefine(net, (l, a, b) => Math.abs(high((X[a] + X[b]) / 2 / P3D_UNIT, (Y[a] + Y[b]) / 2 / P3D_UNIT) - (top(1, a) + top(1, b)) / 2) > eps * more)) { const mesh = wvSolid(net, top); return mesh && { mesh, coarse }; } coarse = true;
      }
      return null;
    }
    // How much line there is round every place: laid on a grid, each line spread out over soft mm. lines in mm, y up; at(x, y) -> 0 to 1
    function wvCrowd(lines, box, soft) {
      const cell = Math.max(0.35 * soft, Math.max(box.w, box.h) / 900), W = Math.ceil(box.w / cell) + 9, H = Math.ceil(box.h / cell) + 9; let A = new Float64Array(W * H);
      lines.forEach(ln => { const pts = ln.closed ? ln.pts.concat([ln.pts[0]]) : ln.pts; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(2 * len / cell)); for (let s = 0; s < n; s++) { const t = (s + 0.5) / n, x = (p[0] + (q[0] - p[0]) * t - box.x0) / cell + 4, y = (p[1] + (q[1] - p[1]) * t - box.y0) / cell + 4, a = Math.floor(x), b = Math.floor(y), fx = x - a, fy = y - b, w = len / n; if (a < 0 || b < 0 || a > W - 2 || b > H - 2) continue; A[b * W + a] += w * (1 - fx) * (1 - fy); A[b * W + a + 1] += w * fx * (1 - fy); A[(b + 1) * W + a] += w * (1 - fx) * fy; A[(b + 1) * W + a + 1] += w * fx * fy; } } });
      const r = Math.ceil(2.6 * soft / cell), g = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-0.5 * ((i - r) * cell / soft) ** 2)), sum = g.reduce((a, b) => a + b, 0);
      [[1, W, H], [W, H, W]].forEach(([step, n, rows]) => { const out = new Float64Array(W * H), next = step === 1 ? W : 1; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { let v = 0; for (let k = Math.max(-r, -i); k <= r && i + k < n; k++) v += A[j * next + (i + k) * step] * g[k + r]; out[j * next + i * step] = v / sum; } A = out; });
      const some = Array.from(A).filter(v => v > 0).sort((a, b) => a - b), most = some.length ? some[Math.floor(0.985 * (some.length - 1))] : 1;
      return (x, y) => { const u = Math.max(0, Math.min(W - 1.001, (x - box.x0) / cell + 4)), v = Math.max(0, Math.min(H - 1.001, (y - box.y0) / cell + 4)), a = Math.floor(u), b = Math.floor(v), fx = u - a, fy = v - b, i = b * W + a; return ((A[i] * (1 - fx) + A[i + 1] * fx) * (1 - fy) + (A[i + W] * (1 - fx) + A[i + W + 1] * fx) * fy) / most; };
    }
    function wvHills(P, V, width, ctx) {
      const notes = [], cap = V.tol < 0.05 ? p3dCapture(ctx, 1, width, 0.03) : null, got = cap && !cap.rich ? cap : ctx.capture({}); if (!got.lines.length && !got.fills.length) return { none: 'There is nothing in this drawing to make it from.' };
      const lines = got.lines.length ? got.lines : got.fills.map(f => ({ pts: f.pts, closed: true })), box = mkBox(lines.map(ln => ln.pts)), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, edge = V.wl_edge === 'auto' ? (got.clip && got.clip.circle ? 'round' : p3dRound(got)) : V.wl_edge, rim = Math.max(0, +V.wl_rim); let far = 0; lines.forEach(ln => ln.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0] - cx, p[1] - cy)); }));
      const size = edge === 'round' ? 2 * far : box.w, k = (width - 2 * rim) / size; if (!(k > 0)) return { none: 'There is nothing in this drawing to make it from.' }; const laid = lines.map(ln => ({ pts: ln.pts.map(p => [(p[0] - cx) * k, -(p[1] - cy) * k]), closed: ln.closed })), tall = Math.max(box.h * k / 2, 0.05 * width) + rim, outline = edge === 'round' ? [p3dCircle(0, 0, width / 2, V.tol)] : [[[-width / 2, -tall], [width / 2, -tall], [width / 2, tall], [-width / 2, tall]]];
      const base = Math.max(+V.wl_base, V.thin), high = +V.wl_high, soft = Math.max(+V.wl_soft, 0.2), crowd = wvCrowd(laid, mkBox(laid.map(ln => ln.pts)), soft), curve = 0.55 + 0.9 * (+V.wl_sharp / 100), bend = v => { const w = Math.pow(Math.max(0, v), curve); return w < 0.8 ? w : 0.8 + 0.2 * (1 - Math.exp(-(w - 0.8) / 0.2)); }, down = V.wl_way === 'down';
      const made = wvSurface(outline, (x, y) => { const v = high * bend(crowd(x, y)); return base + (down ? high - v : v); }, Math.min(6, 1.6 * soft), Math.max(1.5 * V.tol, 0.012)); if (!made) return { none: P3S_FAIL };
      if (made.coarse) notes.push('So much detail would make too large a file at this precision, so the surface was made a little coarser. A softer spread helps.');
      notes.push('Every line adds a little height round it: where many lie close together, the ground rises.', 'Nothing hangs over: it prints flat on its back, without supports.', 'The slopes are smooth curves. Thin layers (0.1 mm) or variable layer height make them smooth.');
      return fpDone([{ name: 'Hills', col: P3D_BODY, mesh: made.mesh }], made.mesh, notes);
    }

    // The formula behind the drawing: { f(x, y) (mm of the drawing, y down), outline, short: the shortest distance from crest to crest in mm }, or null
    function wvFormula() {
      if (state.mode !== 'generators') return null; const id = state.generators.activeId; if (id !== 'ripple-tank' && id !== 'chladni-lab') return null; const P = gxParams(id), H = (state.baseRadiusMM || 45) * 0.95, turn = (P._t || 0) * DEG, co = Math.cos(turn), si = Math.sin(turn), square = (w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]]; let f = null, outline = null, short = 0;
      if (id === 'ripple-tank') {      // as in gen-labs.js: every source sends out rings
        const src = [], lean = P.lean * DEG, kw = TAU / P.lambda, ph = P.phase * DEG;
        for (let i = 0; i < P.n; i++) { const x = P.layout === 'line' ? (i - (P.n - 1) / 2) * P.gap : P.n === 1 ? 0 : P.gap / 2 * Math.cos(i * TAU / P.n), y = P.layout === 'line' || P.n === 1 ? 0 : P.gap / 2 * Math.sin(i * TAU / P.n); src.push([x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean) + H * P.move / 100]); }
        f = (x, y) => { let v = 0; src.forEach((s, i) => { v += Math.cos(kw * Math.hypot(x - s[0], y - s[1]) - i * ph); }); return v; }; outline = square(H, H); short = P.lambda;
      } else {      // the plate runs from -1 to 1 both ways
        const round = P.shape === 'circle', oct = P.shape === 'octagon', [w, h] = P.shape !== 'rect' ? [H, H] : P.aspect >= 1 ? [H, H / P.aspect] : [H * P.aspect, H], bend = P.edge === 'held' && P.shape === 'rect' ? Math.sin : Math.cos, share = P.share / 100, order = P.n - 1;
        const zero = round ? besselZero(order, P.m) : 0, table = round ? Array.from({ length: 1001 }, (_, i) => besselJ(order, zero * i / 1000)) : null, ring = r => { const q = Math.min(999.99, r * 1000), i = Math.floor(q); return table[i] + (table[i + 1] - table[i]) * (q - i); };
        const sq = (x, y) => { const u = (x + 1) / 2, v = (y + 1) / 2, A = bend(P.m * Math.PI * u) * bend(P.n * Math.PI * v), B = bend(P.n * Math.PI * u) * bend(P.m * Math.PI * v) * share; return P.mix === 'single' ? A : P.mix === 'plus' ? A + B : A - B; };
        f = round ? (x, y) => ring(Math.hypot(x, y) / H) * Math.cos(order * Math.atan2(y, x)) : oct ? (x, y) => sq(x / H, y / H) + sq(Math.SQRT1_2 * (x - y) / H, Math.SQRT1_2 * (x + y) / H) : (x, y) => sq(x / w, y / h); short = round ? 2 * H / Math.max(P.m, order / 2, 1) : 4 * Math.min(w, h) / Math.max(P.m, P.n);
        outline = round ? p3dCircle(0, 0, H, 0.01) : oct ? Array.from({ length: 8 }, (_, i) => { const a = (22.5 + 45 * i) * DEG, r = H / Math.cos(Math.PI / 8); return [r * Math.cos(a), r * Math.sin(a)]; }) : square(w, h);
      }
      return { f: turn ? (x, y) => f(x * co + y * si, y * co - x * si) : f, outline: turn ? outline.map(p => [p[0] * co - p[1] * si, p[0] * si + p[1] * co]) : outline, short };
    }
    function wvWaves(P, V, width) {
      const wave = wvFormula(), notes = []; if (!wave) return { none: 'This drawing is not made from a wave, so there is no surface to print. The hills suit it.' };
      const box = mkBox([wave.outline]), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, k = width / box.w, outline = [wave.outline.map(p => [(p[0] - cx) * k, -(p[1] - cy) * k]).reverse()], value = (x, y) => wave.f(x / k + cx, -y / k + cy); let most = 0;
      for (let i = 0; i <= 240; i++) for (let j = 0; j <= 240; j++) { const x = (i / 120 - 1) * width / 2, y = (j / 120 - 1) * box.h * k / 2; if (wvIn(outline, x, y)) most = Math.max(most, Math.abs(value(x, y))); }
      if (most < 1e-6) return { none: 'With these settings the two waves cancel out everywhere, so the plate stays flat. Choose two different modes or another mix.' };
      const base = Math.max(+V.wl_base, V.thin), half = Math.max(0.2, +V.wl_tall) / 2, sign = V.wl_flip === true ? -1 : 1, ridge = V.wl_shape === 'still', high = (x, y) => { const v = Math.max(-1, Math.min(1, value(x, y) / most)); return base + (ridge ? 2 * half * (1 - Math.abs(v)) ** 2 : half * (1 + sign * v)); };
      const made = wvSurface(outline, high, Math.max(0.5, Math.min(6, wave.short * k / 8)), Math.max(1.5 * V.tol, 0.012)); if (!made) return { none: P3S_FAIL }; if (made.coarse) notes.push('So much detail would make too large a file at this precision, so the surface was made a little coarser. A softer spread helps.');
      notes.push(ridge ? 'The ridges are the places that stay still: there the sand gathers on a real plate.' : 'This is the surface at one moment, with its crests and troughs. Halfway up lies the level of rest.', 'Nothing hangs over: it prints flat on its back, without supports.', 'The slopes are smooth curves. Thin layers (0.1 mm) or variable layer height make them smooth.');
      return fpDone([{ name: 'Waves', col: P3D_BODY, mesh: made.mesh }], made.mesh, notes);
    }
    // Two more kinds of shaped pieces. The waves are only in the list where the drawing has a formula
    {
      const old = P3D_WAYS.pieces, { settings, make } = old, HILL = ['hill', 'Hills: high where lines crowd'], WAVE = ['wave', 'Waves: the real moving surface'], base = { k: 'wl_base', label: 'Thickness at the lowest place (mm)', t: 'range', def: 1.6, min: 0.4, max: 20, step: 0.1, adv: true, by: ['hill', 'wave'], tip: 'How thick the print still is in its deepest hollow.' };
      FP_KINDS.push(HILL);
      Object.defineProperty(old, 'kinds', { get: () => (wvFormula() ? FP_KINDS.concat([WAVE]) : FP_KINDS), enumerable: true, configurable: true });
      const own = [
        { k: 'wl_high', label: 'Height of the hills (mm)', t: 'range', def: 6, min: 0.6, max: 60, step: 0.2, by: ['hill'], tip: 'How high the ground rises where the most lines lie together.' },
        { k: 'wl_soft', label: 'How far a line spreads (mm)', t: 'range', def: 0.8, min: 0.2, max: 15, step: 0.1, by: ['hill'], tip: 'Small values show every line as a ridge. Large ones melt the lines into soft hills.' },
        { k: 'wl_sharp', label: 'Difference between high and low (%)', t: 'range', def: 30, min: 0, max: 100, step: 5, by: ['hill'], tip: 'Low values also lift places with few lines. At high ones only the thickest crowds stand out.' },
        { k: 'wl_way', label: 'Where lines crowd', t: 'sel', def: 'up', opts: [['up', 'Hills'], ['down', 'Valleys']], adv: true, by: ['hill'], tip: 'Valleys turn the same surface over: the more lines, the deeper.' },
        { k: 'wl_edge', label: 'Outline of the print', t: 'sel', def: 'auto', opts: [['auto', 'Automatic'], ['rect', 'A rectangle round it'], ['round', 'A circle round it']], adv: true, by: ['hill'], tip: 'Round drawings get a circle by themselves, all others a rectangle.' },
        { k: 'wl_rim', label: 'Free edge (mm)', t: 'range', def: 2, min: 0, max: 40, step: 0.5, adv: true, by: ['hill'], tip: 'How much flat ground lies between the drawing and the edge of the print.' },
        { k: 'wl_tall', label: 'From trough to crest (mm)', t: 'range', def: 8, min: 0.4, max: 80, step: 0.2, by: ['wave'], tip: 'How far the highest and the lowest places of the wave lie apart.' },
        { k: 'wl_shape', label: 'What stands up', t: 'sel', def: 'wave', opts: [['wave', 'The wave itself'], ['still', 'Ridges where nothing moves']], by: ['wave'], tip: 'The ridges are the lines of the drawing: there the surface stays at rest.' },
        { k: 'wl_flip', label: 'Half a swing later', t: 'bool', def: false, adv: true, by: ['wave'], on: V => V.wl_shape !== 'still', tip: 'Every crest becomes a trough and every trough a crest.' }, base
      ];
      old.settings = (P, kind) => (kind === 'hill' || kind === 'wave' ? fpOwn(kind, own) : settings(P, kind).concat(kind ? [] : wvFormula() ? own : own.filter(one => one.by.includes('hill'))));
      old.make = (P, V, width, ctx) => (V.kind === 'hill' ? wvHills(P, V, width, ctx) : V.kind === 'wave' ? wvWaves(P, V, width) : make(P, V, width, ctx));
    }
