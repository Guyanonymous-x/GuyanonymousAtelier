    /**
     * ============================================================================
     * V11 3D PRINT: the vault of the Muqarnas Planner as a closed body (see v11-ui-print3d-0real.js for what a shape gives)
     *
     * The vault of VLT.model is a surface that has one height over every place of the plan, with upright walls between places of unequal
     * height. So a body is: every small area of the plan with a lowest and a highest height of the material above it.
     *
     *   niche  the material goes from the vault up to a flat back; turned over, the back lies on the bed: nothing hangs over
     *   shell  it goes from the vault up to the roof of its tier; each tier reaches one wall further out than its plan, so that tiers hold together
     *   block  as niche, but standing on its lowest tier
     *
     * 1. mqScene   the lines of the plan: tiles, the strips of their curves, walls between two cells, the outlines moved out by a wall
     * 2. mqPlan    all of them in ONE net (mkNet) of whole thousandths of a mm, in triangles, each with its heights
     * 3. mqMesh    a top, a bottom, and upright walls where neighbours differ; walls that meet over one point of the plan share all its heights,
     *              so each edge belongs to exactly two triangles. Where pieces would touch only along an upright line, mqBuild puts a small post
     * Colours by tier are slices at the heights of the tiers: what is seen inside a tier has its colour, and a printer changes filament only a few times.
     * Everything here has y UP and z up, seen from above as the plan in the drawing. Names that start with mq are for this file only.
     * ============================================================================
     */
    const MQ_SNAP = [0.004, 0.006, 0.0025, 0.009], MQ_STRIP = 0.014;      // mm: how near points are joined; the narrowest strip of a curve

    /**
     * The curve of a tier: { list: [[share of the way in, share of the height] ...], eps }. least: the narrowest strip, in mm; mark: a height at which it must have a point.
     * Strips narrower than that would vanish when the points are joined, so they go together with the next one. eps: a place this near to a point lies on it
     */
    function mqCurve(base, P, V, k, high, least, mark) {
      const { M } = base, side = P.side * k, slant = side * Math.min(1, ...M.tiles.map(t => Math.sin(t.deg * DEG))), size = Math.max(side, high * (1 - P.up / 100)), gap = least / slant;
      let list = V.mq_smooth && P.bends > 1 ? VLT.profile(Math.max(P.bends, Math.min(400, Math.ceil(Math.PI / 4 / Math.acos(1 - Math.min(0.2, V.tol / size))))), P.up) : M.prof;
      const thinned = [list[0]]; list.slice(1).forEach((p, i, rest) => { const was = thinned[thinned.length - 1]; if (p[0] > was[0] && p[0] - was[0] < gap && i + 1 < rest.length) return; if (i + 1 === rest.length && thinned.length > 2 && p[0] - was[0] < gap) thinned.pop(); thinned.push(p); });
      list = thinned; let at = mark;
      if (mark > 0) for (let i = 1; i < list.length; i++) {
        const q = list[i - 1], p = list[i]; if (!(mark > q[1] && mark < p[1])) continue;
        const s = q[0] + (p[0] - q[0]) * (mark - q[1]) / (p[1] - q[1]); if (p[0] > q[0] && s - q[0] < gap && q[1] > 0) at = q[1]; else if (p[0] > q[0] && p[0] - s < gap && p[1] < 1) at = p[1]; else list = [...list.slice(0, i), [s, mark], ...list.slice(i)]; break;
      }
      return { list, eps: 0.45 * gap, mark: at };
    }

    // The part of the line a b inside a shape without hollows (corners to the left round), or null
    function mqCut(a, b, poly) {
      let lo = 0, hi = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length], ex = q[0] - p[0], ey = q[1] - p[1], len = Math.hypot(ex, ey), at = (ex * (a[1] - p[1]) - ey * (a[0] - p[0])) / len, by = (ex * dy - ey * dx) / len;
        if (Math.abs(by) < 1e-12) { if (at < -1e-9) return null; continue; }
        const s = -at / by; if (by > 0) lo = Math.max(lo, s); else hi = Math.min(hi, s);
      }
      return hi - lo > 1e-9 ? [[a[0] + dx * lo, a[1] + dy * lo], [a[0] + dx * hi, a[1] + dy * hi]] : null;
    }
    // A loop cut off along the open side of a half or a quarter: walls = [[nx, ny] ...], what stays has x nx + y ny >= 0
    function mqTrim(ring, walls) {
      walls.forEach(([nx, ny]) => {
        const out = [], far = p => p[0] * nx + p[1] * ny;
        ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], a = far(p), b = far(q); if (a >= 0) out.push(p); if ((a > 0 && b < 0) || (a < 0 && b > 0)) out.push([p[0] + (q[0] - p[0]) * a / (a - b), p[1] + (q[1] - p[1]) * a / (a - b)]); });
        ring = out;
      });
      return ring;
    }
    const mqLeft = pts => (mkArea(pts) < 0 ? pts.slice().reverse() : pts);
    const mqIn = (loops, x, y) => mkWind(loops, x, y) !== 0;

    /**
     * Everything that does not depend on the size: the tiles with y up, the outline from each tier inwards, and which cells have a wall of their own.
     * A cell has two upright walls. Beside a between-piece the wall is the side of that piece; between two cells, or at the open side of a half
     * or a quarter, it is a thin wall by itself: fins: [{ from, to, half }]. half: the other half of its thickness belongs to the cell next to it
     */
    function mqTiles(P) {
      const M = VLT.model(P), all = M.open ? VLT.model(Object.assign({}, P, { open: 0 })) : M, walls = P.part === 'whole' ? [] : P.part === 'half' ? [[0, 1]] : [[0, 1], [-1, 0]];
      const tiles = all.tiles.map((t, i) => {
        const up = t.pts.map(p => [p[0], -p[1]]), fins = [];
        if (t.kind === 'C') (t.half ? [0] : [0, 3]).forEach(e => {
          const key = [t.pts[e], t.pts[(e + 1) % t.pts.length]].map(p => Math.round(p[0] * 1e4) + ',' + Math.round(p[1] * 1e4)).sort(), list = (all.edges.get(key.join(';')) || all.edges.get(key.reverse().join(';')) || []).filter(o => o.i !== i), next = list.length ? all.tiles[list[0].i] : null;
          if (!next || next.kind === 'C') fins.push({ from: up[0], to: e ? up[3] : up[1], half: !!next });
        });
        return { kind: t.kind, tier: t.tier, gap: t.ring < M.open, pts: up, ring: mqLeft(up), fins };
      });
      const top = M.count - M.open, loops = []; for (let m = 1; m <= top; m++) loops.push(mkRegion([tiles.filter(t => t.tier >= m).map(t => t.ring)], n => n > 0, 0.004).map(s => s.pts));
      return { M, tiles, loops, walls, top };
    }
    // The outlines moved out by far, in mm of the print
    function mqOut(loops, k, far, walls) {
      const out = loops.flatMap(ring => makeOffset(ring.map(p => [p[0] * k, p[1] * k]), -far, {}).filter(ring2 => !ring2.hole)), one = out.length > 1 ? mkRegion([out], n => n > 0, 0.004).map(s => s.pts) : out;
      return one.map(ring => mqTrim(ring, walls)).filter(ring => ring.length > 2);
    }
    function mqEdge(base, V, k, far, tol) {
      const own = mqOut(base.loops[0], k, far, base.walls), box = mkBox(own); if (V.kind === 'shell' || V.mq_edge === 'own') return { rings: own, box };
      let ring = [[box.x0, box.y0], [box.x1, box.y0], [box.x1, box.y1], [box.x0, box.y1]];
      if (V.mq_edge === 'round') { let r = 0; own.forEach(list => list.forEach(p => { r = Math.max(r, Math.hypot(p[0], p[1])); })); ring = mqTrim(mkArcPts({ cx: 0, cy: 0, r, a0: 0, a1: TAU }, tol).pts, base.walls); }
      return { rings: [ring], box: mkBox([ring]) };
    }

    /**
     * The lines of the plan in mm of the print, and at(x, y) -> { low, high } or null: what stands over a place. low: a function of x and y
     * marks: heights in the middle of a tier at which the body is cut into colours; fixed: heights that many places share
     */
    function mqScene(base, P, V, k, dims, marks) {
      const { M, tiles, walls, top } = base, { wall, far, cap } = dims, segs = [], line = (a, b) => segs.push(a[0], a[1], b[0], b[1]), round = ring => ring.forEach((p, i) => line(p, ring[(i + 1) % ring.length])), shell = V.kind === 'shell';
      const edge = mqEdge(base, V, k, far, V.tol), reach = shell ? base.loops.map((loops, i) => (i ? mqOut(loops, k, wall, walls) : edge.rings)) : [edge.rings], boxes = reach.map(mkBox), fixed = [0, cap].concat(marks);
      reach.forEach(rings => rings.forEach(round));
      const level = M.level.map(v => v * k);
      const curves = dims.curves.map(({ list, eps }, i) => {
        const high = level[i + 1] - level[i]; list.forEach(p => fixed.push(level[i] + high * p[1])); fixed.push(level[i + 1]); if (shell) fixed.push(level[i + 1] + wall);
        return { list, eps, first: list.find((p, j) => j + 1 === list.length || list[j + 1][0] > p[0])[1], low: level[i], high };
      });
      // the height over a place that lies the share s of the way in; band: the strip of the curve it belongs to (so that all corners of a strip use the same one)
      const strip = (curve, s) => { const { list } = curve; for (let i = 1; i < list.length; i++) if (list[i][0] > list[i - 1][0] && s <= list[i][0]) return i; return list.length - 1; };
      const rise = (curve, i, s) => { const [s0, z0] = curve.list[i - 1], [s1, z1] = curve.list[i]; return curve.low + curve.high * (Math.abs(s - s0) < curve.eps ? z0 : Math.abs(s - s1) < curve.eps ? z1 : z0 + (z1 - z0) * (s - s0) / (s1 - s0)); };
      const live = tiles.map(t => {
        const pts = t.pts.map(p => [p[0] * k, p[1] * k]), ring = t.ring.map(p => [p[0] * k, p[1] * k]), curve = curves[t.tier - 1], one = { t, ring, box: mkBox([ring]), curve }; round(ring); if (t.gap) return one;
        const stops = curve.list.filter((p, i, list) => p[0] > 0 && p[0] < 1 && (!i || list[i - 1][0] < p[0])).map(p => p[0]), mix = (p, q, s) => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
        if (t.kind === 'I') {
          const [W, X, Y, Z] = pts; line(Y, W); one.half = [];
          (Z ? [X, Z] : [X]).forEach(S => { stops.forEach(s => line(mix(S, W, s), mix(Y, W, s))); const ex = Y[0] - S[0], ey = Y[1] - S[1], full = ex * (W[1] - S[1]) - ey * (W[0] - S[0]); one.half.push({ way: (x, y) => (ex * (y - S[1]) - ey * (x - S[0])) / full, turn: (W[0] - Y[0]) * (S[1] - Y[1]) - (W[1] - Y[1]) * (S[0] - Y[0]) }); });
          one.cut = (x, y) => (W[0] - Y[0]) * (y - Y[1]) - (W[1] - Y[1]) * (x - Y[0]);
        } else {
          one.fins = t.fins.map(f => {
            const A = [f.from[0] * k, f.from[1] * k], B = [f.to[0] * k, f.to[1] * k], len = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / len, (B[1] - A[1]) / len], mid = VLT.cen(ring), way = e[0] * (mid[1] - A[1]) - e[1] * (mid[0] - A[0]) > 0 ? 1 : -1, n = [-e[1] * way, e[0] * way], thick = f.half ? wall / 2 : wall;
            const put = (a, b) => { const c = mqCut(a, b, ring); if (c) line(c[0], c[1]); }; put([A[0] + n[0] * thick - e[0] * 2 * len, A[1] + n[1] * thick - e[1] * 2 * len], [A[0] + n[0] * thick + e[0] * 2 * len, A[1] + n[1] * thick + e[1] * 2 * len]);
            [0, ...stops, 1].forEach(s => { const p = mix(A, B, s); put(p, [p[0] + n[0] * thick, p[1] + n[1] * thick]); });
            return { s: (x, y) => ((x - A[0]) * e[0] + (y - A[1]) * e[1]) / len, off: (x, y) => (x - A[0]) * n[0] + (y - A[1]) * n[1], thick };
          });
          if (one.fins.length > 1) line(pts[0], pts[2]);
        }
        return one;
      });
      const inside = (one, x, y) => { const { ring, box } = one; if (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1) return false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i][0] - ring[j][0]) * (y - ring[j][1]) - (ring[i][1] - ring[j][1]) * (x - ring[j][0]) < 0) return false; return true; };
      const at = (x, y) => {
        if (walls.some(([nx, ny]) => x * nx + y * ny < 0)) return null;
        const one = live.find(o => inside(o, x, y)); let low = null, high = cap;
        if (one) {
          const { curve } = one; if (one.t.gap) return null;
          if (one.t.kind === 'I') { const h = one.half.length > 1 && one.cut(x, y) * one.half[0].turn < 0 ? one.half[1] : one.half[0], i = strip(curve, h.way(x, y)); low = (px, py) => rise(curve, i, h.way(px, py)); }
          else {
            const fin = one.fins.filter(f => f.off(x, y) < f.thick && f.s(x, y) < 1).sort((f, g) => f.s(x, y) - g.s(x, y))[0], roof = curve.low + curve.high; low = () => roof;
            if (fin) { const s = fin.s(x, y), i = strip(curve, s); low = s < 0 ? () => curve.low + curve.high * curve.first : (px, py) => rise(curve, i, fin.s(px, py)); }
          }
        } else { if (!mqIn(edge.rings, x, y)) return null; low = () => 0; }
        if (shell) { let m = one ? one.t.tier : 1; for (let i = top; i > m; i--) { const b = boxes[i - 1]; if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1 && mqIn(reach[i - 1], x, y)) m = i; } high = level[m] + wall; }
        return { low, high };
      };
      return { segs, at, fixed, box: edge.box, out: (x, y) => walls.some(([nx, ny]) => x * nx + y * ny < 0) };
    }

    /**
     * The plan as triangles that share all their corners -> { X, Y (whole thousandths of a mm), tri, near, low, high }, or null when it does not come out clean
     * near[3t + j]: the triangle across the edge from corner j to the next one, -1 = nothing there; low, high: whole heights at every corner of every triangle
     * posts: [{ x, y, r, low, high }]: round these places everything is filled
     */
    function mqPlan(scene, posts, snap) {
      const segs = scene.segs.slice(); posts.forEach(p => { const ring = [...Array(8)].map((_, i) => [p.x + p.r * Math.cos((i + 0.5) * TAU / 8), p.y + p.r * Math.sin((i + 0.5) * TAU / 8)]); ring.forEach((a, i) => { const b = ring[(i + 1) % 8]; segs.push(a[0], a[1], b[0], b[1]); }); });
      const net = mkNet(segs, snap, null, null, 700000); if (net.tooMany) return null;
      const nE = net.A.length, nV = net.X.length, alive = new Uint8Array(nE).fill(1), deg = new Int32Array(nV), at = Array.from({ length: nV }, () => []); for (let e = 0; e < nE; e++) { deg[net.A[e]]++; deg[net.B[e]]++; at[net.A[e]].push(e); at[net.B[e]].push(e); }
      const ends = []; for (let v = 0; v < nV; v++) if (deg[v] === 1) ends.push(v);       // loose ends shut in nothing
      while (ends.length) { const v = ends.pop(), e = at[v].find(i => alive[i]); if (e === undefined) continue; alive[e] = 0; const w = net.A[e] === v ? net.B[e] : net.A[e]; deg[v]--; if (--deg[w] === 1) ends.push(w); }
      const { loops } = mkTrace(net, alive), X = Array.from(net.X, v => Math.round(v * P3D_UNIT)), Y = Array.from(net.Y, v => Math.round(v * P3D_UNIT)), ids = lp => lp.hs.map(h => (h & 1 ? net.B[h >> 1] : net.A[h >> 1])), holes = new Map();
      loops.forEach(lp => { if (lp.area <= 0 && lp.up >= 0) { if (!holes.has(lp.up)) holes.set(lp.up, []); holes.get(lp.up).push(ids(lp)); } });
      const fixed = [...new Set(scene.fixed.map(v => Math.round(v * P3D_UNIT)))].sort((a, b) => a - b), seen = Array.from({ length: nV }, () => []), tri = [], low = [], high = [];
      // heights at one place that differ only by rounding are one height
      const same = (v, z) => { let a = 0, b = fixed.length; while (a < b) { const m = (a + b) >> 1; if (fixed[m] < z - 2) a = m + 1; else b = m; } if (a < fixed.length && fixed[a] <= z + 2) return fixed[a]; const list = seen[v]; for (let i = 0; i < list.length; i++) if (Math.abs(list[i] - z) <= 2) return list[i]; list.push(z); return z; };
      for (let f = 0; f < loops.length; f++) {
        if (loops[f].area <= 0) continue;
        const made = p3dFill(X, Y, [ids(loops[f])].concat(holes.get(f) || [])); if (!made) return null;
        let best = 0, size = -1; for (let t = 0; t < made.length; t += 3) { const a = made[t], b = made[t + 1], c = made[t + 2], area = (X[b] - X[a]) * (Y[c] - Y[a]) - (Y[b] - Y[a]) * (X[c] - X[a]); if (area > size) { size = area; best = t; } }
        const x = (X[made[best]] + X[made[best + 1]] + X[made[best + 2]]) / 3 / P3D_UNIT, y = (Y[made[best]] + Y[made[best + 1]] + Y[made[best + 2]]) / 3 / P3D_UNIT, post = posts.find(p => Math.hypot(p.x - x, p.y - y) < p.r), over = post && !scene.out(x, y) ? post : null, what = over ? { low: () => over.low, high: over.high } : scene.at(x, y);
        if (!what) continue;
        for (let t = 0; t < made.length; t++) { const v = made[t]; tri.push(v); const h = same(v, Math.round(what.high * P3D_UNIT)); high.push(h); low.push(Math.min(h, same(v, Math.round(what.low(X[v] / P3D_UNIT, Y[v] / P3D_UNIT) * P3D_UNIT)))); }
      }
      const near = new Int32Array(tri.length).fill(-1), ways = new Map();
      for (let e = 0; e < tri.length; e++) { const a = tri[e], b = tri[e - e % 3 + (e + 1) % 3], o = ways.get(b * nV + a); if (o === undefined) ways.set(a * nV + b, e); else { near[e] = (o - o % 3) / 3; near[o] = (e - e % 3) / 3; ways.delete(b * nV + a); } }
      return { X, Y, tri, near, low, high };
    }

    // The body between the heights from and to -> { pts, tri, bad }. bad: places of the plan where an edge has not exactly two triangles, or two parts touch in a point
    function mqMesh(plan, from, to) {
      const { X, Y, tri, near } = plan, nT = tri.length / 3, nV = X.length, low = plan.low.map(z => Math.max(from, Math.min(to, z))), high = plan.high.map(z => Math.max(from, Math.min(to, z))), full = new Uint8Array(nT), steps = Array.from({ length: nV }, () => null), pts = [], out = [], home = [], name = new Map(), bad = new Set();
      for (let t = 0; t < nT; t++) if (low[3 * t] < high[3 * t] || low[3 * t + 1] < high[3 * t + 1] || low[3 * t + 2] < high[3 * t + 2]) full[t] = 1;
      for (let e = 0; e < tri.length; e++) { if (!full[(e - e % 3) / 3]) continue; const list = steps[tri[e]] || (steps[tri[e]] = []); if (!list.includes(low[e])) list.push(low[e]); if (!list.includes(high[e])) list.push(high[e]); }
      steps.forEach(list => { if (list) list.sort((a, b) => a - b); });
      const id = (v, z) => { const key = v * 8388608 + z; let n = name.get(key); if (n === undefined) { n = home.length; name.set(key, n); home.push(v); pts.push(X[v], Y[v], z); } return n; };
      // an upright wall from v to w, seen from outside with v on the left
      const wall = (v, w, dv, dw, uv, uw) => {
        if (dv === uv && dw === uw) return;
        const one = steps[v].filter(z => z >= dv && z <= uv), two = steps[w].filter(z => z >= dw && z <= uw); let i = 0, j = 0;
        while (i < one.length - 1 || j < two.length - 1) {
          if (j < two.length - 1 && (i === one.length - 1 || two[j + 1] - dw <= one[i + 1] - dv)) { out.push(id(v, one[i]), id(w, two[j]), id(w, two[j + 1])); j++; } else { out.push(id(v, one[i]), id(w, two[j]), id(v, one[i + 1])); i++; }
        }
      };
      for (let t = 0; t < nT; t++) {
        if (!full[t]) continue;
        const e = 3 * t, a = tri[e], b = tri[e + 1], c = tri[e + 2]; out.push(id(a, high[e]), id(b, high[e + 1]), id(c, high[e + 2]), id(a, low[e]), id(c, low[e + 2]), id(b, low[e + 1]));
        for (let j = 0; j < 3; j++) {
          const p = e + j, q = e + (j + 1) % 3, v = tri[p], w = tri[q], o = near[p]; if (o < 0 || !full[o]) { wall(v, w, low[p], low[q], high[p], high[q]); continue; }
          if (o < t) continue;
          const r = tri[3 * o] === v ? 3 * o : tri[3 * o + 1] === v ? 3 * o + 1 : 3 * o + 2, s = tri[3 * o] === w ? 3 * o : tri[3 * o + 1] === w ? 3 * o + 1 : 3 * o + 2, ov = Math.min(high[p], high[r]) - Math.max(low[p], low[r]), ow = Math.min(high[q], high[s]) - Math.max(low[q], low[s]);
          if (ov < 0 || ow < 0 || ov + ow === 0) { wall(v, w, low[p], low[q], high[p], high[q]); wall(w, v, low[s], low[r], high[s], high[r]); continue; }
          for (const [mine, his] of [[high, high], [low, low]]) {
            const top = mine === high, dv = (mine[p] - his[r]) * (top ? 1 : -1), dw = (mine[q] - his[s]) * (top ? 1 : -1); if ((dv > 0 && dw < 0) || (dv < 0 && dw > 0)) { bad.add(v); bad.add(w); continue; }
            if (dv > 0 || dw > 0) { if (top) wall(v, w, his[r], his[s], mine[p], mine[q]); else wall(v, w, mine[p], mine[q], his[r], his[s]); } else if (dv < 0 || dw < 0) { if (top) wall(w, v, mine[q], mine[p], his[s], his[r]); else wall(w, v, his[s], his[r], mine[q], mine[p]); }
          }
        }
      }
      // every edge once each way, and round every corner one closed fan of triangles
      const V = home.length, way = new Map(), count = new Int32Array(V), first = new Int32Array(V).fill(-1);
      for (let e = 0; e < out.length; e++) { const a = out[e], b = out[e - e % 3 + (e + 1) % 3], key = a * V + b; count[a]++; first[a] = e; if (way.has(key)) { bad.add(home[a]); bad.add(home[b]); } else way.set(key, e); }
      for (let e = 0; e < out.length; e++) { const a = out[e], b = out[e - e % 3 + (e + 1) % 3]; if (!way.has(b * V + a)) { bad.add(home[a]); bad.add(home[b]); } }
      if (!bad.size) for (let v = 0; v < V; v++) { let e = first[v], n = 0; do { const back = out[e - e % 3 + (e + 2) % 3]; e = way.get(v * V + back); n++; } while (e !== first[v] && n <= count[v]); if (n !== count[v]) bad.add(home[v]); }
      return { pts, tri: out, bad };
    }

    // The whole body and its slices, with a small post wherever two parts would touch only along a line or in a point; null when it stays unclean
    function mqBuild(scene, slices, post, snaps) {
      for (const snap of snaps) {
        const posts = [];
        for (let pass = 0; pass < 5; pass++) {
          const plan = mqPlan(scene, posts, snap); if (!plan || !plan.tri.length) break;
          const single = mqMesh(plan, 0, 8388607), parts = slices.map(list => list.map(([from, to]) => mqMesh(plan, from, to))), bad = new Set([single, ...parts.flat()].flatMap(one => [...one.bad])); if (!bad.size) return { single, parts, posts: posts.length };
          const reach = new Map(); plan.tri.forEach((v, e) => { if (!bad.has(v)) return; const was = reach.get(v); if (!was) reach.set(v, [plan.low[e], plan.high[e]]); else { was[0] = Math.min(was[0], plan.low[e]); was[1] = Math.max(was[1], plan.high[e]); } });
          let fresh = 0; reach.forEach(([low, high], v) => { const x = plan.X[v] / P3D_UNIT, y = plan.Y[v] / P3D_UNIT; if (posts.some(p => Math.hypot(p.x - x, p.y - y) < p.r * 0.7)) return; fresh++; posts.push({ x, y, r: post, low: low / P3D_UNIT, high: high / P3D_UNIT }); });
          if (!fresh) break;
        }
      }
      return null;
    }

    function mqMake(P, V, width) {
      const base = mqTiles(P), { M, top } = base, shell = V.kind === 'shell', thin = V.thin || 0.8, wall = Math.max(+V.mq_wall, thin), back = Math.max(+V.mq_back, thin), rim = Math.max(+V.mq_rim, thin), far = shell ? wall : rim, tol = V.tol || 0.02;
      if (!M.tiles.length) return { none: 'This vault has no pieces to print.' };
      // the scale: the outline with its rim is as wide as asked
      const wide = Math.max(M.box[0][1] - M.box[0][0], M.box[1][1] - M.box[1][0]); let k = Math.max(0.1 * width, width - 2 * far) / wide, box = null;
      for (let pass = 0; pass < 6; pass++) { box = mqEdge(base, V, k, far, tol).box; const now = Math.max(box.w, box.h); if (Math.abs(now - width) < 5e-4) break; k *= Math.max(0.2, (width - (now - k * wide)) / (k * wide)); }
      const side = P.side * k; if (!(side > 2.5 * wall) || !(width > 4 * far)) return { none: 'At this size the walls would fill the niches. Make the print wider or the walls thinner.' };
      const level = M.level.slice(0, top + 1).map(v => v * k), lid = shell ? wall : Math.min(1.2, back, 0.25 * Math.min(...level.slice(1).map((v, i) => v - level[i]))), cap = level[top] + (shell ? wall : back), apart = V.mq_cols === 'tier' && top > 1, W = Object.assign({}, V, { tol }), keen = tol < 0.004, least = keen ? 0.009 : MQ_STRIP;
      // where the colours change: just above each roof, at a bend of the next curve when there is one close by
      const curves = level.slice(1).map((v, i) => mqCurve(base, P, W, k, v - level[i], least, i && apart ? lid / (v - level[i]) : 0)), marks = curves.slice(1).map((curve, i) => (apart ? level[i + 1] + curve.mark * (level[i + 2] - level[i + 1]) : level[i + 1] + lid));
      // the tiers and their colours, as in the drawing
      const pal = PALETTES[state.illumination] || null, tint = VLT.tints(pal), slices = [];
      if (apart) {
        const own = level.slice(1).map((_, i) => VLT.hexOf(tint(i))), sizes = new Map(); own.forEach((col, i) => sizes.set(col, (sizes.get(col) || 0) + 1 / (i + 1)));
        const to = p3dTones(sizes, Math.max(1, +V.mq_reels || 8));
        own.forEach((was, i) => { const col = to.get(was), from = i ? Math.round(marks[i - 1] * P3D_UNIT) : 0, end = i + 1 < top ? Math.round(marks[i] * P3D_UNIT) : 8388607; let one = slices.find(s => s.col === col); if (!one) slices.push(one = { col, tiers: [], cuts: [] }); const last = one.cuts[one.cuts.length - 1]; if (last && last[1] === from) last[1] = end; else one.cuts.push([from, end]); one.tiers.push(i + 1); });
      }
      const scene = mqScene(base, P, W, k, { wall, far, cap, curves }, apart ? marks : []), made = mqBuild(scene, slices.map(s => s.cuts), Math.max(0.05, thin * 0.55), keen ? [0.0025, 0.0015, 0.0035] : MQ_SNAP); if (!made) return { none: 'This vault did not give a closed body at this size. A slightly different width often helps.' };
      let x0 = Infinity, y0 = Infinity, y1 = -Infinity; for (let i = 0; i < made.single.pts.length; i += 3) { x0 = Math.min(x0, made.single.pts[i]); y0 = Math.min(y0, made.single.pts[i + 1]); y1 = Math.max(y1, made.single.pts[i + 1]); }
      const T = Math.round(cap * P3D_UNIT), over = V.kind === 'niche', place = mesh => ({ pts: mesh.pts.map((v, i) => (i % 3 === 0 ? v - x0 : i % 3 === 1 ? (over ? y1 - v : v - y0) : over ? T - v : v)), tri: mesh.tri });
      const join = list => { if (list.length === 1) return place(list[0]); const pts = [], tri = []; list.forEach(mesh => { const n = pts.length / 3; mesh.pts.forEach(v => pts.push(v)); mesh.tri.forEach(v => tri.push(v + n)); }); return place({ pts, tri }); };
      const single = place(made.single), facts = p3dFacts(single), bodies = apart ? slices.map((s, i) => ({ name: s.tiers.length > 1 ? `Tiers ${s.tiers.join(', ')}` : `Tier ${s.tiers[0]}`, col: s.col, mesh: join(made.parts[i]) })) : [{ name: 'Muqarnas vault', col: P3D_BODY, mesh: single }];
      const notes = [], warn = text => notes.push({ text, kind: 'warn' }), squeeze = s => Math.min(s.x, s.y, s.z);
      if (over) notes.push('Prints without supports: it lies on its flat back, and every part stands on the layer below it.', 'You look up into the vault: the niches are open at the top. Turn it over, or hang it up, and it is a ceiling.');
      else warn('Needs supports inside, because the roofs of the niches hang over nothing. Let your slicer make them from the bed. The face-up kind prints without any.');
      if (shell && wall < 1.2) notes.push('It stands on its thin outer wall. A brim in the slicer holds it on the bed.');
      if (apart) notes.push(top > 2 ? `Every tier has its own colour, in layers: the filament changes only ${top - 1} times.` : 'Every tier has its own colour, in layers: the filament changes only once.');
      else if (top > 1) { const at = marks.map(z => (over ? cap - z : z)).sort((a, b) => a - b); notes.push(s => `For a colour for each tier, change the filament at these heights in mm: ${at.map(z => I18N.num(+(z * s.z).toFixed(1))).join(' · ')}`); }
      const fins = base.tiles.some(t => t.fins.length && !t.gap);
      if (wall > +V.mq_wall + 1e-9 && (shell || fins)) notes.push(s => `Walls made ${p3dMm(wall * squeeze(s))} mm thick, your thinnest wall.`);
      if (!shell && back > +V.mq_back + 1e-9) notes.push(s => `Back made ${p3dMm(back * s.z)} mm thick, your thinnest wall.`);
      if (!shell && rim > +V.mq_rim + 1e-9) notes.push(s => `Rim made ${p3dMm(rim * Math.min(s.x, s.y))} mm wide, your thinnest wall.`);
      if (M.count < P.tiers) notes.push(`This plan ends after ${M.count} tiers.`);
      if (side < 8) warn(`The squares of the plan are only ${p3dMm(side)} mm wide at this size. A larger print shows the niches better.`);
      return Object.assign(facts, { bodies, single, notes, wall: Math.min(shell || fins ? wall : Infinity, shell ? Infinity : back, shell ? Infinity : rim), k, level, cap, lid, marks, base, scene, posts: made.posts, dims: { wall, back, rim } });
    }

    P3D_REAL['muqarnas'] = {
      size: 'Finished width (mm)',
      wide: P => { const { box } = VLT.model(P); return Math.max(box[0][1] - box[0][0], box[1][1] - box[1][0]); },
      kinds: [['niche', 'Vault on a flat back, face up'], ['shell', 'Standing vault, hollow'], ['block', 'Standing vault, solid outside']],
      settings: [
        { k: 'mq_wall', label: 'Thickness of walls and roofs (mm)', t: 'range', def: 1.6, min: 0.2, max: 8, step: 0.1, tip: 'How thick the hollow vault is. In the other kinds it counts only for the upright walls between two cells.' },
        { k: 'mq_back', label: 'Thickness of the back (mm)', t: 'range', def: 2, min: 0.2, max: 20, step: 0.1, on: V => V.kind !== 'shell', hide: true, tip: 'How much material there is behind the highest niche, where the back is thinnest.' },
        { k: 'mq_rim', label: 'Rim round the vault (mm)', t: 'range', def: 2, min: 0.2, max: 30, step: 0.1, on: V => V.kind !== 'shell', hide: true, tip: 'A wall round the outline, as high as the lowest tier. It keeps the pointed corners of the plan from breaking off.' },
        { k: 'mq_edge', label: 'Outer shape', t: 'sel', def: 'own', opts: [['own', 'As the plan ends'], ['round', 'A circle round it'], ['rect', 'A rectangle round it']], on: V => V.kind !== 'shell', hide: true, tip: 'The outline of the print. A circle or a rectangle makes a tile or a panel with the vault sunk into it.' },
        { k: 'mq_cols', label: 'Colours', t: 'sel', def: 'one', opts: [['one', 'One colour'], ['tier', 'A colour for each tier']], tip: 'With a colour for each tier the 3MF has a part for every colour of the drawing. The STL is always one body.' },
        { k: 'mq_smooth', label: 'Round curves, without bends', t: 'bool', def: false, tip: 'The drawing bends its curves out of flat strips, for folding. This prints them truly round.' },
        { k: 'mq_reels', label: 'Filaments at most', t: 'range', def: 8, min: 2, max: 16, step: 1, adv: true, on: V => V.mq_cols === 'tier', tip: 'How many filaments your printer can hold. The colours that look most alike become one.' }
      ],
      make: mqMake
    };
