    /**
     * ============================================================================
     * V11 3D PRINT, THE DOME: the dome of "Dome Patterns & Sections" as a body that stands on its base, with its own curve and pattern
     *
     * Two flat pictures of the dome are used, both in mm:
     *   band    x = angle round the axis, y = v (VLTDOME: the sum of ds / r), times the radius of the base. A small circle on the dome is a circle
     *           here, 1 / r times as large. So the pieces are made here: a line that is w wide on the dome is w / r wide in the band.
     *   plate   distance to the middle = length of the curve up to the top, angle = angle round the axis. The whole dome is one round plate
     *           without a seam, and lengths are nearly right everywhere. So the plate is cut into triangles, by p3dFill, in whole 1/8000 mm.
     *
     * 1. pieces()   the lines of ONE section give a net; every piece between them is made smaller by half a line (shift), narrow parts go
     * 2. flat()     the pieces are laid on the plate, once for each section, with corners so near together that they follow the dome
     * 3. fine()     more corners inside the areas, until no edge is further than the limit from the true surface
     * 4. body()     each corner gets its place at a level: 0 = the dome itself, above 0 = raised, IN = the inside. Levels never cross
     * One section to print is the same plate with two straight sides instead of all round; it lies on one of its flat sides.
     * Everything in here is private; from outside only P3D_REAL['vault-dome'] is used, see v11-ui-print3d-0real.js.
     * ============================================================================
     */
    const P3DDOME = (() => {
      const GRID = 8000, IN = -1, BARE = '#f2ead8', BODY = '#d9b46c', TABLE = 4096;

      /* ======================== the curve ======================== */
      function curveOf(P) {
        const pro = VLTDOME.profile(P), { pts, s, v } = pro, n = pts.length, seg = pts.slice(1).map((q, i) => { const p = pts[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-12; return [(q[1] - p[1]) / d, (p[0] - q[0]) / d]; });
        const unit2 = (x, y) => { const d = Math.hypot(x, y); return [x / d, y / d]; };
        const norm = pts.map((_, i) => (i === 0 ? unit2(1.5 * seg[0][0] - 0.5 * seg[1][0], 1.5 * seg[0][1] - 0.5 * seg[1][1]) : i === n - 1 ? unit2(1.5 * seg[n - 2][0] - 0.5 * seg[n - 3][0], 1.5 * seg[n - 2][1] - 0.5 * seg[n - 3][1]) : unit2(seg[i - 1][0] + seg[i][0], seg[i - 1][1] + seg[i][1])));
        const find = (list, x) => { let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (list[m] <= x) a = m; else b = m; } return a; };
        // the point at the length x: [r, z, outwards r, outwards z]
        const at = x => { const i = find(s, x), t = Math.max(0, Math.min(1, (x - s[i]) / (s[i + 1] - s[i]))), mid = (a, b) => a + (b - a) * t, m = unit2(mid(norm[i][0], norm[i + 1][0]), mid(norm[i][1], norm[i + 1][1])); return [Math.max(0, mid(pts[i][0], pts[i + 1][0])), mid(pts[i][1], pts[i + 1][1]), m[0], m[1]]; };
        const vOf = x => { const i = find(s, x), a = pts[i][0], b = pts[i + 1][0], d = s[i + 1] - s[i], r = a + (b - a) * (x - s[i]) / d; return v[i] + (Math.abs(b - a) < 1e-9 ? (x - s[i]) / a : d * Math.log(a / Math.max(r, 1e-9)) / (a - b)); };
        const sOf = y => { const i = find(v, y), a = pts[i][0], b = pts[i + 1][0], d = s[i + 1] - s[i], r = Math.abs(b - a) < 1e-9 ? 0 : a * Math.exp(-(y - v[i]) * (a - b) / d); return Math.min(s[n - 1], s[i] + (Math.abs(b - a) < 1e-9 ? (y - v[i]) * a : d * (r - a) / (b - a))); };
        const sOfR = r => { for (let i = n - 1; i > 0; i--) if (pts[i - 1][0] >= r) return s[i - 1] + (s[i] - s[i - 1]) * (r - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0] || 1); return 0; };   // the last place that is as wide as this
        return { pro, at, vOf, sOf, sOfR, L: s[n - 1], H: pro.H, wide: pro.wide, base: norm[0] };
      }
      /**
       * The curve moved outwards by d mm (inwards when below 0), for a dome of a mm at the base, from the base to `end` (mm along the curve).
       * It is made longer or shorter so that it ends on the ground and, when the top is closed, on the axis. Near those two ends the places are
       * spread evenly, elsewhere every place lies straight outwards. { rz: TABLE + 1 pairs [r, z], ok: false when it would fold over itself }
       */
      function moved(C, a, d, end, open) {
        const pt = x => { const q = C.at(Math.max(0, Math.min(end, x)) / a); return [q[0] * a + d * q[2], q[1] * a + d * q[3]]; }, first = C.at(0), last = C.at(end / a), z0 = d * first[3], r1 = d * last[2];
        const cross = (lo, hi, bad) => { for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (bad(m)) lo = m; else hi = m; } return (lo + hi) / 2; };
        let from = 0, to = end, tip = null, ok = true;
        if (z0 > 1e-9) from = -z0 / first[2]; else if (z0 < -1e-9) { from = cross(0, end * 0.45, x => pt(x)[1] < 0); if (from > end * 0.44) ok = false; }
        if (!open) {
          if (r1 > 1e-9) { const q = pt(end); tip = [0, C.H * a + Math.min(d / Math.max(last[3], 0.05), 2.2 * d)]; to = end + Math.hypot(q[0], tip[1] - q[1]); }
          else if (r1 < -1e-9) { to = end - cross(0, end * 0.45, x => pt(end - x)[0] < 0); if (to < end * 0.56) ok = false; }
        }
        const go = x => { if (x < 0) { const p = pt(0); return [p[0] - first[3] * x, p[1] + first[2] * x]; } if (x > end) { const q = pt(end), t = (x - end) / (to - end); return [q[0] * (1 - t), q[1] + (tip[1] - q[1]) * t]; } return pt(x); };
        const m1 = Math.min(0.45 * end, 2.5 * Math.abs(from)), m2 = Math.min(0.45 * end, 2.5 * Math.abs(to - end)), rz = new Float64Array(2 * TABLE + 2); if (m1 < from * 1.1 || m2 < (end - to) * 1.1) ok = false;
        for (let i = 0; i <= TABLE; i++) {
          const x = end * i / TABLE, y = x < m1 ? from + x * (m1 - from) / m1 : x > end - m2 ? to - (end - x) * (to - end + m2) / m2 : x, q = go(y); rz[2 * i] = Math.max(0, q[0]); rz[2 * i + 1] = Math.max(0, q[1]);
          if (i && i % 16 === 0) { const j = 2 * (i - 16), u = C.at((x - 8 * end / TABLE) / a), step = 16 * end / TABLE; if ((rz[2 * i] - rz[j]) * -u[3] + (rz[2 * i + 1] - rz[j + 1]) * u[2] < 0.04 * step) ok = false; }
        }
        rz[1] = 0; if (!open) rz[2 * TABLE] = 0;
        return { rz, end, ok };
      }

      /* ======================== 1. the pieces of one section, in the band ======================== */
      // Moves a loop to its left by far(x, y), which may differ from place to place. The same as p3dShift
      function shift(ring, far, tol, pick) {
        const n = ring.length, out = [], d = ring.map(p => far(p[1])), dir = ring.map((p, i) => { const q = ring[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-12; return [(q[0] - p[0]) / len, (q[1] - p[1]) / len, len]; }); let simple = true;
        // the place it is moved to counts as well: a corner may come out where the dome is narrower
        ring.forEach((p, i) => { const u = dir[(i + n - 1) % n], v = dir[i], dot = Math.max(-0.5, u[0] * v[0] + u[1] * v[1]); d[i] = pick(d[i], far(p[1] + (u[0] + v[0]) * d[i] / (1 + dot))); });
        for (let i = 0; i < n; i++) {
          const p = ring[i], u = dir[(i + n - 1) % n], v = dir[i], cr = u[0] * v[1] - u[1] * v[0], dot = u[0] * v[0] + u[1] * v[1], turn = dot < 0 && Math.abs(cr) < 1e-7 ? -Math.PI : Math.atan2(cr, dot), tip = () => { const k = d[i] / (1 + dot); out.push([p[0] - (u[1] + v[1]) * k, p[1] + (u[0] + v[0]) * k]); };
          if (turn < 0) {
            if (turn < -1e-9) simple = false;
            if (turn > -P3D_MITRE) { tip(); continue; }
            const from = Math.atan2(u[0], -u[1]), m = Math.max(3, Math.ceil(-turn / (2 * Math.acos(Math.max(0.5, 1 - tol(p[1]) / d[i]))))); for (let j = 0; j <= m; j++) out.push([p[0] + d[i] * Math.cos(from + turn * j / m), p[1] + d[i] * Math.sin(from + turn * j / m)]);
          } else if (d[i] * cr / (1 + dot) < Math.min(u[2], v[2]) * 0.499) tip();
          else { simple = false; out.push([p[0] - u[1] * d[i], p[1] + u[0] * d[i]], p, [p[0] - v[1] * d[i], p[1] + v[0] * d[i]]); }
        }
        return { pts: out, simple };
      }
      // Where two edges come nearer together than far(y), with a line between them (two pieces that were one before it was made smaller), the
      // line gets that width: round spots are taken away from both
      function clear(shapes, far, snap) {
        for (let round = 0; round < 5 && shapes.length; round++) {
          const loops = shapes.flatMap(one => [one.pts, ...one.holes]), spots = [], runs = loops.map(ring => { const run = [0]; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; run.push(run[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); return run; }), boxes = loops.map(ring => mkBox([ring]));
          loops.forEach((ring, one) => ring.forEach((p, i) => {
            const need = far(p[1]), all = runs[one][ring.length], seen = spots.some(s => Math.hypot(p[0] - s[0], p[1] - s[1]) < 0.2 * need); if (seen) return;
            loops.forEach((other, two) => { const b = boxes[two]; if (p[0] < b.x0 - need || p[0] > b.x1 + need || p[1] < b.y0 - need || p[1] > b.y1 + need) return; let best = need * 0.998, spot = null;
              other.forEach((q, j) => { const w = other[(j + 1) % other.length], ux = w[0] - q[0], uy = w[1] - q[1], t = Math.max(0, Math.min(1, ((p[0] - q[0]) * ux + (p[1] - q[1]) * uy) / (ux * ux + uy * uy || 1))), x = q[0] + ux * t, y = q[1] + uy * t, d = Math.hypot(p[0] - x, p[1] - y); if (d >= best) return; if (one === two) { const way = Math.abs(runs[one][i] - runs[one][j] - t * (runs[one][j + 1] - runs[one][j])); if (Math.min(way, all - way) < 3 * need) return; } if (mkWind(loops, (p[0] + x) / 2, (p[1] + y) / 2) > 0) return; best = d; spot = [(p[0] + x) / 2, (p[1] + y) / 2]; });
              if (spot) spots.push([...spot, need * 0.52]); });
          }));
          if (!spots.length) break;
          shapes = mkRegion([loops, spots.map(s => [...Array(16)].map((_, i) => [s[0] + s[2] * 1.02 * Math.cos(i * TAU / 16), s[1] + s[2] * 1.02 * Math.sin(i * TAU / 16)]))], (n, m) => n > 0 && m === 0, snap);
        }
        return shapes;
      }
      const cut = (pts, many) => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], n = many(p, q), out = [p]; for (let j = 1; j < n; j++) out.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); return out; });

      /**
       * -> { list: [{ loops, col }] (outline first, all with the piece on their left), drops, loose, ties, rims } or { none } or { tooMany }
       * g: see make(). In the band x runs from 0 to g.span for one section.
       */
      function pieces(P, g) {
        const { C, a, half, kind, span, part } = g, y = s => C.vOf(s) * a, sOf = v => C.sOf(v / a), r = v => Math.max(1e-6, C.at(sOf(v))[0]), Z = VLTDOME.lay(P, 0, P.k, part), step = span / P.k, y0 = y(g.low), y1 = y(g.high), lines = [], pt = p => [p[0] * step, C.vOf(Math.min(p[1], C.L - 1e-7)) * a];
        const crown = Z.lines.some(l => l.some(p => p[1] > Z.sTop + 1e-7)), sTop = Z.sTop, tall = y(sTop);
        const add = (p, q) => { let u = p, v = q; if (u[1] > v[1]) { u = q; v = p; } if (v[1] < y0 - 1e-9 && u[1] < y0 - 1e-9) return; if (u[1] > y1) return; const at = h => [u[0] + (v[0] - u[0]) * (h - u[1]) / (v[1] - u[1]), h]; if (u[1] < y0 - 1e-9) u = at(y0); if (v[1] > y1) v = at(y1); if (Math.hypot(u[0] - v[0], u[1] - v[1]) > 1e-7) lines.push([u, v]); };
        const copies = part ? [0] : [-2, -1, 0, 1, 2], near = l => part || (l.some(p => p[0] > -1.3 * step - 1e-6) && l.some(p => p[0] < span + 1.3 * step + 1e-6)), lay = l => copies.forEach(i => { const own = l.map(p => [p[0] + i * span, p[1]]); if (near(own)) for (let j = 1; j < own.length; j++) add(own[j - 1], own[j]); });
        Z.lines.forEach(l => { if (!l.some(p => p[1] > sTop + 1e-7)) lay(l.map(pt)); });
        if (crown && g.high > sTop) {     // the star at the top: the same as in VLTDOME.layNew, but with more points on its lines, which are straight when seen from above
          const tips = Z.round <= 30 ? Z.round : P.n, wide = Z.round / tips, left = C.L - sTop, M = 32, turn = U => U / Z.round * TAU, spot = (U, far) => [far * Math.cos(turn(U)), far * Math.sin(turn(U))];
          const flat = (U0, d0, U1, d1) => { const p = spot(U0, d0), q = spot(U1, d1), out = []; for (let i = 0; i <= M; i++) { const x = p[0] + (q[0] - p[0]) * i / M, z = p[1] + (q[1] - p[1]) * i / M; let ang = Math.atan2(z, x); ang += Math.round((turn(U0) - ang) / TAU) * TAU; out.push([ang / TAU * Z.round, C.L - Math.hypot(x, z) * left]); } out[0] = [U0, C.L - d0 * left]; out[M] = [U1, C.L - d1 * left]; return out; };
          for (let i = 0; i * wide < P.k - 1e-6; i++) { const U = i * wide, m = U + wide / 2, deep = 0.46; lay(flat(U, deep, m, 1).map(pt)); lay(flat(U + wide, deep, m, 1).map(pt)); if (g.high > C.L - deep * left) { lay([pt([U, C.L - deep * left]), [U * step, y1]]); if (part && (i + 1) * wide > P.k - 1e-6) lay([pt([U + wide, C.L - deep * left]), [span, y1]]); } }
        }
        const x0 = part ? 0 : -1.35 * step, x1 = part ? span : span + 1.35 * step, sideAt = v => g.side(sOf(v)) / r(v), sides = [];
        [y0, y1].concat(g.high > sTop + 1e-9 ? [tall] : []).forEach(v => lines.push([[x0, v], [x1, v]]));
        if (part) { const M = Math.max(24, Math.ceil(2 * (y1 - y0) / (a * g.smooth))), left = [...Array(M + 1)].map((_, i) => { const v = y0 + (y1 - y0) * i / M; return [Math.min(sideAt(v), span * 0.51), v]; }); for (let i = 1; i <= M; i++) { sides.push([left[i - 1], left[i]], [left[i - 1], left[i]].map(p => [span - p[0], p[1]])); } }
        const snap = Math.min(0.02, a * 0.0003), netOf = list => mkNet(list.flatMap(l => [l[0][0], l[0][1], l[1][0], l[1][1]]), snap, null, null, MK_MAX_EDGES);
        let net = netOf(lines.concat(sides)), ties = 0, loose = 0; if (net.tooMany) return net;
        if (kind === 'open') {
          // what is not joined to the ring at the base would fall out: it gets bars, from its corners straight outwards from its middle
          const parts = own => { const nN = own.X.length, root = new Int32Array(nN).map((_, i) => i), find = v => { while (root[v] !== v) { root[v] = root[root[v]]; v = root[v]; } return v; }; for (let e = 0; e < own.A.length; e++) root[find(own.A[e])] = find(own.B[e]); let base = -1; for (let n = 0; n < nN; n++) if (Math.abs(own.Y[n] - y0) < snap && own.X[n] > 0 && own.X[n] < span) { base = find(n); break; } if (base < 0) for (let n = 0; n < nN; n++) if (Math.abs(own.Y[n] - y0) < snap) base = find(n); return { find, base }; };
          const loosen = own => { const { find, base } = parts(own), sets = new Map(); for (let e = 0; e < own.A.length; e++) { const f = find(own.A[e]); if (f === base) continue; if (!sets.has(f)) sets.set(f, []); sets.get(f).push(e); } return { sets, find, base }; };
          const got = loosen(net), { X, Y, A, B } = net, more = [];
          got.sets.forEach((es, id) => {
            const nodes = new Map(); es.forEach(e => [[A[e], B[e]], [B[e], A[e]]].forEach(([p, q]) => { if (!nodes.has(p)) nodes.set(p, []); nodes.get(p).push(q); })); let cx = 0, cy = 0; nodes.forEach((_, n) => { cx += X[n] / nodes.size; cy += Y[n] / nodes.size; });
            if (cx < x0 + 0.4 * step && !part) return; if (cx > x1 - 0.4 * step && !part) return;
            const rays = []; nodes.forEach((to, n) => {
              if (to.length === 2) { const [p, q] = to, ux = X[n] - X[p], uy = Y[n] - Y[p], vx = X[q] - X[n], vy = Y[q] - Y[n]; if (Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) < 20 * DEG) return; }
              const dx = X[n] - cx, dy = Y[n] - cy, len = Math.hypot(dx, dy); if (len < snap) return; let best = null;
              for (let e = 0; e < A.length; e++) { if (got.find(A[e]) === id) continue; const px = X[A[e]] - X[n], py = Y[A[e]] - Y[n], sx = X[B[e]] - X[A[e]], sy = Y[B[e]] - Y[A[e]], den = dx * sy - dy * sx; if (Math.abs(den) < 1e-12) continue; const t = (px * sy - py * sx) / den, u = (px * dy - py * dx) / den; if (t > 1e-9 && u > -1e-6 && u < 1 + 1e-6 && (best === null || t < best)) best = t; }
              if (best !== null) rays.push({ far: best * len, seg: [[X[n], Y[n]], [X[n] + dx * (best + 1e-6), Y[n] + dy * (best + 1e-6)]] });
            });
            rays.sort((p, q) => p.far - q.far); let use = rays.filter(one => one.far <= rays[0].far * 1.25); if (use.length < 3) use = rays.filter(one => one.far <= rays[0].far * 1.6); use.slice(0, 12).forEach(one => { more.push(one.seg); if (cx >= -1e-6 && cx < span - 1e-6) ties++; });
          });
          if (more.length) { net = netOf(lines.concat(sides, more)); if (net.tooMany) return net; }
          const end = loosen(net); let topOn = false; for (let n = 0; n < net.X.length; n++) if (Math.abs(net.Y[n] - y1) < snap && end.find(n) === end.base) topOn = true;
          if (!topOn) return { none: 'The lines of this pattern do not hold together, so an open dome would fall apart. Choose raised lines.' };
          if (end.sets.size) { const gone = new Set(); end.sets.forEach(es => { const mid = es.reduce((sum, e) => sum + net.X[net.A[e]] / es.length, 0); if (mid >= 0 && mid < span) loose++; es.forEach(e => gone.add(e)); }); Object.keys(net).forEach(key => { if (key !== 'X' && key !== 'Y') net[key] = net[key].filter((_, e) => !gone.has(e)); }); }
        }
        p3dBuds(net);
        const { loops } = mkTrace(net, null), ringOf = lp => lp.hs.map(h => { const n = h & 1 ? net.B[h >> 1] : net.A[h >> 1]; return [net.X[n], net.Y[n]]; }), inner = new Map(); loops.forEach(lp => { if (lp.area <= 0 && lp.up >= 0) { if (!inner.has(lp.up)) inner.set(lp.up, []); inner.get(lp.up).push(lp); } });
        // a width straight across: near the top the way along the bend is a little longer than that
        const over = (w, v) => a * Math.asin(Math.min(0.95, w / r(v) / a)), hw = v => over(half(sOf(v)), v), gw = v => g.gap / 2 / r(v), arc = v => 0.2 * g.tol / r(v), fineSnap = Math.max(0.0008, Math.min(0.004, g.tol * 0.4, a * 0.0002)), list = []; let drops = 0;
        // half a line is not the same everywhere: long sides get points in between, where it changes
        const bend = (p, q) => { const one = hw(p[1]), two = hw(q[1]), mid = hw((p[1] + q[1]) / 2); return Math.abs(one - two) < 1e-3 * one && Math.abs(mid - one) < 1e-3 * one ? 1 : Math.max(2, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / (0.06 * a))); };
        const roles = g.colour ? (() => { const all = Z.polys.map(p => ({ role: p.role, top: !!p.top, pts: p.pts.map(pt) })).sort((p, q) => q.top - p.top); all.forEach(p => { p.box = mkBox([p.pts]); }); return (x, v) => { for (const p of all) for (const by of [0, span, -span]) if (x + by >= p.box.x0 && x + by <= p.box.x1 && v >= p.box.y0 && v <= p.box.y1 && mkWind([p.pts], x + by, v)) return p.role; return -1; }; })() : null;
        loops.forEach((lp, at) => {
          if (lp.area <= 1e-6) return;
          const rings = [lp, ...(inner.get(at) || [])].map(ringOf), out = rings[0]; let cx = 0, sum = 0, y2 = Infinity, y3 = -Infinity; out.forEach((p, i) => { const q = out[(i + 1) % out.length], c = (p[0] - out[0][0]) * (q[1] - out[0][1]) - (q[0] - out[0][0]) * (p[1] - out[0][1]); sum += c; cx += (p[0] + q[0] + out[0][0]) / 3 * c; y2 = Math.min(y2, p[1]); y3 = Math.max(y3, p[1]); });
          cx /= sum; if (y2 < y0 - 2 * snap || y3 > y1 + 2 * snap) return;
          if (part ? cx < sideAt((y2 + y3) / 2) || cx > span - sideAt((y2 + y3) / 2) : cx + 0.0137 * step < 0 || cx + 0.0137 * step >= span) return;
          const mids = rings.map(ring => shift(cut(ring, bend), v => hw(v) + gw(v), arc, Math.max)); let shapes = mids.length === 1 && mids[0].simple ? [{ pts: mids[0].pts, holes: [] }] : mkRegion([mids.map(one => one.pts)], n => n > 0, fineSnap);
          // made smaller by more than there is, a shape turns inside out twice and looks whole again: what is left must keep its distance to the lines
          const keeps = p => { const need = 0.93 * (hw(p[1]) + gw(p[1])); return mkWind(rings, p[0], p[1]) > 0 && rings.every(ring => ring.every((q, i) => { const w = ring[(i + 1) % ring.length]; return mkSegDist(p[0], p[1], q[0], q[1], w[0], w[1]) >= need; })); };
          shapes = shapes.filter(one => { const n = one.pts.length; return [0, 1, 2, 3, 4].filter(i => keeps(one.pts[Math.floor(i * n / 5)])).length > 2; });
          if (g.gap > 0 && shapes.length) shapes = mkRegion([shapes.flatMap(one => [one.pts, ...one.holes].map(pts => shift(pts.slice().reverse(), gw, arc, Math.min).pts.reverse()))], n => n > 0, fineSnap);
          shapes = clear(shapes, v => 2 * over(g.thin / 2, v), fineSnap);
          shapes = shapes.filter(one => mkArea(one.pts) * r((y2 + y3) / 2) ** 2 > Math.max(0.01, 0.5 * g.gap * g.gap)); if (!shapes.length) { drops++; return; }
          shapes.forEach(one => { let role = -1; if (roles) { const big = mkBiggest([one.pts, ...one.holes]); role = roles(big.p[0], big.p[1]); } list.push({ loops: [one.pts, ...one.holes], role }); });
        });
        return { list, drops, loose, ties, r, sOf };
      }

      /* ======================== 3. more corners, where the dome is curved ======================== */
      // far(i, j): how far the straight edge between two corners is from the surface, in mm. Edges of the areas stay as they are. Null when it would be more than `most` triangles
      function fine(X, Y, tri, far, limit, pole, most) {
        const near = new Array(tri.length).fill(-1), seen = new Map(), V0 = 67108864;
        for (let e = 0; e < tri.length; e++) { const t = e - e % 3, p = tri[t + (e + 1) % 3], q = tri[t + (e + 2) % 3], o = seen.get(q * V0 + p); if (o === undefined) seen.set(p * V0 + q, e); else { near[e] = o; near[o] = e; seen.delete(q * V0 + p); } }
        const side = (i, j, m) => (X[j] - X[i]) * (Y[m] - Y[i]) - (Y[j] - Y[i]) * (X[m] - X[i]), dot = (i, j, m) => (X[j] - X[i]) * (X[m] - X[i]) + (Y[j] - Y[i]) * (Y[m] - Y[i]), link = (e, o) => { near[e] = o; if (o >= 0) near[o] = e; };
        const turn = [], split = [], asked = new Array(tri.length).fill(-1);      // asked: the edge that was last found near enough at this place in tri
        const divide = (e, x, y) => {
          const o = near[e], t = e - e % 3, u = o - o % 3, e1 = t + (e + 1) % 3, e2 = t + (e + 2) % 3, o1 = u + (o + 1) % 3, o2 = u + (o + 2) % 3, a = tri[e], b = tri[e1], c = tri[e2], d = tri[o], ab = near[e2], ca = near[e1], bd = near[o1], dc = near[o2], m = X.length, n = tri.length; X.push(x); Y.push(y);
          tri[t] = a; tri[t + 1] = b; tri[t + 2] = m; tri[u] = d; tri[u + 1] = c; tri[u + 2] = m; tri.push(a, m, c, d, m, b); near.push(-1, -1, -1, -1, -1, -1); asked.push(-1, -1, -1, -1, -1, -1);
          link(t + 2, ab); link(n + 1, ca); link(u + 2, dc); link(n + 4, bd); link(t, n + 3); link(n, u); link(t + 1, n + 2); link(u + 1, n + 5);
          turn.push(t, t + 1, t + 2, u, u + 1, u + 2, n + 1, n + 4);
        };
        if (pole) for (let t = 0; t < tri.length; t += 3) {      // a corner at the very top
          const c = [0, 1, 2].map(i => { const p = tri[t + (i + 1) % 3], q = tri[t + (i + 2) % 3]; return X[p] * Y[q] - X[q] * Y[p]; }); if (c.some(v => v < 0)) continue;
          const zero = [0, 1, 2].filter(i => c[i] === 0); if (zero.length > 1) break;
          if (zero.length) { if (near[t + zero[0]] >= 0) divide(t + zero[0], 0, 0); break; }
          const [p, q, w] = [tri[t], tri[t + 1], tri[t + 2]], n = tri.length, m = X.length, o0 = near[t], o1 = near[t + 1], o2 = near[t + 2]; X.push(0); Y.push(0); tri[t + 2] = m; tri.push(q, w, m, w, p, m); near.push(-1, -1, -1, -1, -1, -1); asked.push(-1, -1, -1, -1, -1, -1); link(t + 2, o2); link(n + 2, o0); link(n + 5, o1); link(t, n + 1); link(n, n + 4); link(n + 3, t + 1); turn.push(t, t + 1, t + 2, n, n + 2, n + 5); break;
        }
        for (let e = 0; e < tri.length; e++) if (near[e] > e) turn.push(e);
        for (let head = 0; ;) {
          if (turn.length) {
            const e = turn.pop(), o = near[e]; if (o < 0) continue;
            const t = e - e % 3, u = o - o % 3, e1 = t + (e + 1) % 3, e2 = t + (e + 2) % 3, o1 = u + (o + 1) % 3, o2 = u + (o + 2) % 3, a = tri[e], b = tri[e1], c = tri[e2], d = tri[o], one = dot(a, b, c) * side(d, c, b), two = dot(d, c, b) * side(a, b, c);
            if (one + two >= -1e-9 * (Math.abs(one) + Math.abs(two)) || side(a, b, d) < 1e-3 || side(a, d, c) < 1e-3) { split.push(e); continue; }      // (corners in one straight line: what is left of such an area is only rounding)
            const ab = near[e2], ca = near[e1], bd = near[o1], dc = near[o2]; tri[t] = a; tri[t + 1] = b; tri[t + 2] = d; tri[u] = a; tri[u + 1] = d; tri[u + 2] = c; link(t, bd); link(t + 2, ab); link(u, dc); link(u + 1, ca); link(t + 1, u + 2); turn.push(t, t + 1, t + 2, u, u + 1); continue;
          }
          if (head >= split.length) break;
          const e = split[head++]; if (head > 1e6) { split.splice(0, head); head = 0; }
          if (near[e] < 0) continue; const t = e - e % 3, p = tri[t + (e + 1) % 3], q = tri[t + (e + 2) % 3]; const key = p < q ? p * V0 + q : q * V0 + p; if (asked[e] === key || asked[near[e]] === key) continue; if (!(far(p, q, limit) > limit)) { asked[e] = key; continue; }
          // between corners in nearly one straight line (areas under a thousandth of a mm wide) more corners change nothing; it is asked again when an area beside it changes
          if (Math.max(side(p, q, tri[e]), side(q, p, tri[near[e]])) < GRID / 1000 * Math.hypot(X[q] - X[p], Y[q] - Y[p])) continue;
          let t2 = 0.5; const mx = (X[p] + X[q]) / 2, my = (Y[p] + Y[q]) / 2, a = tri[e], d = tri[near[e]], room = 0.01 * ((X[q] - X[p]) ** 2 + (Y[q] - Y[p]) ** 2); if ((X[a] - mx) ** 2 + (Y[a] - my) ** 2 < room || (X[d] - mx) ** 2 + (Y[d] - my) ** 2 < room) t2 = 0.35;      // (not on top of a corner that is there already)
          divide(e, X[p] + (X[q] - X[p]) * t2, Y[p] + (Y[q] - Y[p]) * t2); if (tri.length > 3 * most) return null;
        }
        return tri;
      }

      /* ======================== 2 and 4. the plate and the body ======================== */
      // A curve (see moved) seen from the plate; rho: the radius of the plate at the base. at(x, y, out): the place, and the direction outwards.
      // far(from, to): how far a straight edge between two places is from the surface
      function surface(tab, rho) {
        const { rz, end } = tab, p = new Float64Array(6), q = new Float64Array(6), m = new Float64Array(6);
        const at = (x, y, out) => { const d = Math.sqrt(x * x + y * y); let t = (rho - d) / end * TABLE; t = t < 0 ? 0 : t > TABLE ? TABLE : t; const i = t >= TABLE ? TABLE - 1 : t | 0, f = t - i, r = rz[2 * i] + (rz[2 * i + 2] - rz[2 * i]) * f; out[2] = rz[2 * i + 1] + (rz[2 * i + 3] - rz[2 * i + 1]) * f; const x1 = d > 0 ? x / d : 1, y1 = d > 0 ? y / d : 0; out[0] = r * x1; out[1] = r * y1;
          if (out.length > 3) { let dr = rz[2 * i + 2] - rz[2 * i], dz = rz[2 * i + 3] - rz[2 * i + 1]; const l = Math.sqrt(dr * dr + dz * dz) || 1; dr /= l; dz /= l; out[3] = dz * x1; out[4] = dz * y1; out[5] = -dr; } };
        const far = (x0, y0, x1, y1, all) => {
          at(x0, y0, p); at(x1, y1, q); return apart(p, q, x0, y0, x1, y1, all);
        };
        const apart = (p, q, x0, y0, x1, y1, all) => {
          const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], len = ux * ux + uy * uy + uz * uz; let most = 0; if (len < 1e-8) return 0;
          // only what lies off the surface counts (straight up from it), sliding along it changes nothing; but it moves the side of a line (all)
          const few = all ? 0.5 : 1;        // (never in the middle only: where the surface bends one way and then the other, the middle may be right and the rest not)
          for (let i = few; i < 4; i += few) { const t = i / 4; at(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, m); const wx = m[0] - p[0], wy = m[1] - p[1], wz = m[2] - p[2], k = (wx * ux + wy * uy + wz * uz) / len, d = all ? Math.hypot(wx - k * ux, wy - k * uy, wz - k * uz) : Math.abs((wx - k * ux) * m[3] + (wy - k * uy) * m[4] + (wz - k * uz) * m[5]); if (d > most) most = d; }
          return most;
        };
        // the same for corners of a plate by their numbers; each corner's place is worked out once
// Most edges are answered without a look at the surface: over an edge of length l where the profile turns by u and the way round by w, it is at most l * u / 4 + r * w * w / 8 off
        const bent = new Float64Array(TABLE + 2); for (let i = 1; i < TABLE; i++) { const r1 = rz[2 * i] - rz[2 * i - 2], z1 = rz[2 * i + 1] - rz[2 * i - 1], r2 = rz[2 * i + 2] - rz[2 * i], z2 = rz[2 * i + 3] - rz[2 * i + 1]; bent[i + 1] = bent[i] + Math.abs(Math.atan2(r1 * z2 - z1 * r2, r1 * r2 + z1 * z2)); } bent[TABLE + 1] = bent[TABLE];
        const byNumber = (X, Y) => {
          let known = new Float64Array(4 * Math.max(1024, X.length)).fill(-1); const u = new Float64Array(6), v = new Float64Array(6);
          const place = i => { if (4 * i + 4 > known.length) { const more = new Float64Array(Math.max(4 * i + 4, 2 * known.length)).fill(-1); more.set(known); known = more; } const at4 = 4 * i; if (known[at4 + 3] < 0) { const x = X[i] / GRID, y = Y[i] / GRID; at(x, y, u); known[at4] = u[0]; known[at4 + 1] = u[1]; known[at4 + 2] = u[2]; known[at4 + 3] = Math.sqrt(x * x + y * y); } return at4; };
          return (i, j, limit) => {
            const a = place(i), b = place(j), d1 = known[a + 3], d2 = known[b + 3], x0 = X[i] / GRID, y0 = Y[i] / GRID, x1 = X[j] / GRID, y1 = Y[j] / GRID, turn = Math.abs(x0 * y1 - y0 * x1) / (d1 * d2);
            if (turn < 0.4 && x0 * x1 + y0 * y1 > 0) {
              const far = d1 > d2 ? d1 : d2, less = (d1 > d2 ? d2 : d1) - far * turn * turn / 6, from = Math.max(0, Math.floor((rho - far) / end * TABLE)), to = Math.min(TABLE + 1, Math.ceil((rho - less) / end * TABLE) + 1), dx = known[b] - known[a], dy = known[b + 1] - known[a + 1], dz = known[b + 2] - known[a + 2], r = Math.sqrt(Math.max(known[a] * known[a] + known[a + 1] * known[a + 1], known[b] * known[b] + known[b + 1] * known[b + 1]));
              if (Math.sqrt(dx * dx + dy * dy + dz * dz) * (bent[to] - bent[from]) / 4 + r * turn * turn / 7.5 <= limit) return 0;
            }
            for (let k = 0; k < 3; k++) { u[k] = known[a + k]; v[k] = known[b + k]; } return apart(u, v, x0, y0, x1, y1);
          };
        };
        return { at, far, byNumber };
      }
      // The hollow inside that prints without supports: from the top down the wall draws back no faster than 1 to 1. Gives the points from the base to the top
      function tent(tab, open) {
        const { rz } = tab, out = []; let r = open ? rz[2 * TABLE] : 0, z = rz[2 * TABLE + 1]; out.push([r, z]);
        for (let i = TABLE - 1; i >= 0; i--) { const z1 = rz[2 * i + 1], drop = z - z1; if (drop <= 0) continue; r = Math.min(rz[2 * i], r + drop); z = z1; out.push([r, z]); }
        return out.reverse();
      }
      // A list of points from the base to the top as a table with even steps along it
      function tableOf(pts) {
        const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const end = len[len.length - 1], rz = new Float64Array(2 * TABLE + 2); for (let i = 0, j = 0; i <= TABLE; i++) { const x = end * i / TABLE; while (j < len.length - 2 && len[j + 1] < x) j++; const t = Math.max(0, Math.min(1, (x - len[j]) / (len[j + 1] - len[j] || 1))); rz[2 * i] = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t; rz[2 * i + 1] = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t; }
        return { rz, end, ok: true };
      }
      // The stronger of the two bends of a round surface, summed over its area, in mm: what the number of triangles for a given precision depends on
      function bendOf({ rz }) {
        let sum = 0, old = null; for (let i = 1; i <= TABLE; i++) { const dr = rz[2 * i] - rz[2 * i - 2], dz = rz[2 * i + 1] - rz[2 * i - 1], len = Math.hypot(dr, dz), r = (rz[2 * i] + rz[2 * i - 2]) / 2; if (!(len > 1e-9)) continue; const way = Math.atan2(dr, dz), turn = old === null ? 0 : Math.abs(way - old); old = way; sum += TAU * Math.max(r * Math.min(turn, 1), len * Math.abs(dz) / len); }
        return sum;
      }
      // From which heights on the surface is flatter than 45 degrees: [[from, to] ...] in mm. way 1: as seen from inside (the ceiling), -1: outside, below a bulge
      function flatParts(tab, way) {
        const { rz } = tab, out = []; let now = null; const step = 8;
        for (let i = step; i <= TABLE; i += step) { const dr = rz[2 * i] - rz[2 * (i - step)], dz = rz[2 * i + 1] - rz[2 * (i - step) + 1], len = Math.hypot(dr, dz); if (len < 1e-9) continue; const bad = -way * dr / len > 0.7121; if (bad) { if (!now) out.push(now = [rz[2 * (i - step) + 1], 0]); now[1] = rz[2 * i + 1]; } else now = null; }
        return out.filter(one => one[1] - one[0] > 0.4 || tab.end < 40);
      }
      // Is every edge used once each way, and has every triangle an area?
      function whole(mesh) {
        const { pts, tri } = mesh, n = tri.length, V = pts.length / 3; if (!n) return false;
        // the edges of each corner to corners with a higher number, as a short list: other end, and which ways the edge was used (1 up, 2 down)
        const first = new Int32Array(V).fill(-1), next = new Int32Array(n), other = new Int32Array(n), ways = new Uint8Array(n); let count = 0;
        for (let t = 0; t < n; t += 3) {
          const a = tri[t], b = tri[t + 1], c = tri[t + 2]; if (a === b || b === c || a === c || flatTri(pts, a, b, c)) return false;
          for (let j = 0; j < 3; j++) {
            const p = j === 0 ? a : j === 1 ? b : c, q = j === 0 ? b : j === 1 ? c : a, up = p < q, lo = up ? p : q, hi = up ? q : p, way = up ? 1 : 2; let e = first[lo]; while (e >= 0 && other[e] !== hi) e = next[e];
            if (e < 0) { e = count++; other[e] = hi; ways[e] = way; next[e] = first[lo]; first[lo] = e; } else { if (ways[e] & way) return false; ways[e] |= way; }
          }
        }
        for (let e = 0; e < count; e++) if (ways[e] !== 3) return false;
        return true;
      }
      const flatTri = (pts, i, j, m) => { const a = 3 * i, b = 3 * j, c = 3 * m, ux = pts[b] - pts[a], uy = pts[b + 1] - pts[a + 1], uz = pts[b + 2] - pts[a + 2], vx = pts[c] - pts[a], vy = pts[c + 1] - pts[a + 1], vz = pts[c + 2] - pts[a + 2]; return ux * vy === uy * vx && uz * vx === ux * vz && uy * vz === uz * vy; };
      // Three corners that fall in one straight line on the whole thousandths: the middle one goes into the edge of the triangle beside it. The shape stays exactly the same
      function mend(mesh) {
        const { pts, tri } = mesh, long = (i, j) => (pts[3 * i] - pts[3 * j]) ** 2 + (pts[3 * i + 1] - pts[3 * j + 1]) ** 2 + (pts[3 * i + 2] - pts[3 * j + 2]) ** 2;
        for (let round = 0; round < 4; round++) {
          const flat = new Map(), V = pts.length / 3; for (let t = 0; t < tri.length; t += 3) if (flatTri(pts, tri[t], tri[t + 1], tri[t + 2])) { const len = [0, 1, 2].map(i => long(tri[t + (i + 1) % 3], tri[t + (i + 2) % 3])), i = len.indexOf(Math.max(...len)); flat.set(tri[t + (i + 2) % 3] * V + tri[t + (i + 1) % 3], [t, i]); }
          if (!flat.size) return; const done = new Set();
          for (let u = 0; u < tri.length; u += 3) for (let j = 0; j < 3; j++) { const hit = flat.get(tri[u + (j + 1) % 3] * V + tri[u + (j + 2) % 3]); if (!hit || done.has(u) || done.has(hit[0]) || hit[0] === u) continue; const [t, i] = hit, a = tri[t + i], b = tri[t + (i + 1) % 3], c = tri[t + (i + 2) % 3], d = tri[u + j]; if (a === d) continue; tri[t] = a; tri[t + 1] = b; tri[t + 2] = d; tri[u] = a; tri[u + 1] = d; tri[u + 2] = c; done.add(u); done.add(t); }
        }
      }
      const volumeOf = ({ pts, tri }) => { let sum = 0; for (let t = 0; t < tri.length; t += 3) { const a = 3 * tri[t], b = 3 * tri[t + 1], c = 3 * tri[t + 2]; sum += pts[a] * (pts[b + 1] * pts[c + 2] - pts[c + 1] * pts[b + 2]) - pts[a + 1] * (pts[b] * pts[c + 2] - pts[c] * pts[b + 2]) + pts[a + 2] * (pts[b] * pts[c + 1] - pts[c] * pts[b + 1]); } return sum / 6 / P3D_UNIT ** 3; };

      const neat = v => (v < 0.01 ? Math.ceil(v * 2000 - 1e-6) / 2000 : Math.ceil(v * 200 - 1e-6) / 200);      // 0.0025, 0.003 ... 0.015, 0.02
      function make(P, V, width) {
        // About a million triangles (in colours, with a body for each, seven tenths of it) take ten seconds and are what a browser and a slicer still handle well. How many there will be is known before they are made (see `load`),
        // so that a precision that is too fine gives way to the finest one that fits. A pattern so dense that its outlines alone are too many gets the usual precision
        const asked = V.tol > 0 ? +V.tol : 0.02, goal = asked >= 0.012 ? 4e5 : V.kind === 'colours' ? 7e5 : 1e6, worst = Math.max(asked, 0.02), top = asked < 0.012 ? worst : 2 * asked, keep = {}; let last = null, tol = asked;
        const tries = (tol, most, goal) => { const got = build(P, V, width, tol, most, goal, keep); if (got.again) { last = got; return null; } if (tol > asked * 1.01 && !got.none) got.notes.push(s => `This precision is too fine for this drawing. The curves are now at most ${I18N.num(+(tol * Math.max(s.x, s.y, s.z)).toFixed(4))} mm off.`); return got; };
        for (let i = 0; i < 6 && tol <= top * 1.001; i++) { const got = tries(tol, 1.5 * goal, goal); if (got) return got; tol = neat(last.tol || 1.5 * tol); }
        for (const tol of [worst, 2 * worst, 4 * worst]) { const got = tries(tol, 2e6, Infinity); if (got) return got; }
        return { none: last && last.lines ? 'This pattern has too many lines for this size. Fewer repeats in each section help.' : 'This drawing did not give a closed body. A slightly different size or line width often helps.' };
      }

      function build(P, V, width, tol, most, goal, keep) {
        const num = v => I18N.num(+v.toFixed(1)), exact = v => I18N.num(+v.toFixed(2)), kind = V.kind || 'lines', open = kind === 'open', tiles = kind === 'tiles', colour = kind === 'colours', part = V.do_part === 'part', limit = V.thin > 0 ? +V.thin : 0.8, thin = limit + 0.7 * tol, notes = [], warn = text => notes.push(typeof text === 'function' ? s => ({ text: text(s), kind: 'warn' }) : { text, kind: 'warn' }), raised = [], least3 = s => Math.min(s.x, s.y, s.z);      // (notes with a measure in them follow the output size s)
        // what is asked thinner than the limit gets the limit, and a hair more, so that it also holds after the curves have become straight edges
        const least = (key, name) => { const v = +V[key]; if (v < limit - 1e-9) raised.push(name); return Math.max(v, thin); };
        const C = curveOf(P), line = least('do_line', 'lines'), lower = Math.min(line, Math.max(thin, +V.do_low || 0)), rise = open ? 0 : Math.max(0.05, +V.do_rise), fill = colour ? Math.max(0.05, +V.do_fill) : 0, D = Math.max(rise, fill), foot = Math.max(0, +V.do_foot || 0), way = open ? 'shell' : part && V.do_in === 'solid' ? 'tent' : V.do_in || 'tent';
        let wall = way === 'solid' ? thin : least('do_wall', 'wall');
        // the width is that of everything: the relief stands outside the dome
        const a = (width / 2 - Math.max(D, C.base[1] >= 0 ? D / C.base[0] - (C.wide - 1) * width / 2 : 0)) / C.wide; if (!(a > 2.5 * thin) || !(a > 3)) return { none: 'This is too small for walls and lines this thick. Make the print larger.' };
        const Z = VLTDOME.sizes(P), hole = P.top === 'none' || (open && P.top === 'plain'), round = P.n * P.k, span = P.k * Z.unit * a, end = (hole && way !== 'solid' ? Z.sTop : C.L) * a, shut = hole && way === 'solid';
        const topOpen = hole && !shut; let outer = null, inner = null, base = moved(C, a, 0, end, topOpen);
        if (D > 0) { outer = moved(C, a, D, end, topOpen); if (!outer.ok) return { none: 'The relief is too high for the bend of this dome. Make it lower or the print larger.' }; } else outer = base;
        if (way !== 'solid') { const wish = wall; for (let i = 0; i < 60; i++) { inner = wall < 0.7 * a ? moved(C, a, -wall, end, topOpen) : { ok: false }; if (inner.ok && inner.rz[0] > 0.3 * wall && (!topOpen || inner.rz[2 * TABLE] > 0.3 * outer.rz[2 * TABLE])) break; inner.ok = false; wall *= 0.93; } if (!inner.ok || wall < limit) return { none: 'This is too small for walls and lines this thick. Make the print larger.' }; if (wall < wish - 1e-9) { const made = wall; warn(s => `The wall is ${exact(made * least3(s))} mm thick: a thicker one would not fit inside this dome.`); } }
        if (way === 'tent') inner = tableOf(tent(inner, topOpen));
        const edge = tol * 0.55, rho = C.L * a, top3 = surface(outer, rho), turn = part ? 0 : P.yaw * DEG - Math.PI / 2, angle = TAU / P.n;

        // where the pieces may begin and end. true: mm on the dome
        const wide = s => Math.max(lower, line * Math.min(1, C.at(s)[0] / C.wide)), half = s => wide(s) / 2, rim = s => Math.max(wide(s) / 2, thin), tips = Z.round <= 30 ? Z.round : P.n;
        const w0 = wide(0), w1 = wide(Z.sTop), band0 = Math.max(w0, thin), low = (tiles ? band0 + w0 / 2 : w0 / 2) / a, star = P.top === 'star' || (part && P.top === 'plain' && !hole) || (part && shut);
        const knob = Math.max(1.25 * lower, star && P.top === 'star' ? 1.2 * tips * lower / TAU : 0, part ? 1.25 * 2 * (thin + (tiles ? lower : 0)) / angle : 0), sKnob = star ? C.sOfR(knob / a) : C.L;
        let frame1 = null, high;      // high: the last line; frame1: where the solid middle or the upper ring begins
        if (topOpen) { frame1 = Z.sTop - w1 / a; high = tiles ? frame1 - w1 / 2 / a : Z.sTop - w1 / 2 / a; }
        else if (star && sKnob > Z.sTop + 1.2 * w1 / a) { frame1 = sKnob; high = tiles ? sKnob - lower / 2 / a : sKnob + lower / 2 / a; if (high >= C.L - 1e-6) high = C.L - 1e-6; }
        else { frame1 = star ? Z.sTop + (tiles ? w1 / 2 / a : -w1 / 2 / a) : null; high = Z.sTop; }
        if (high <= low) return { none: 'This is too small for walls and lines this thick. Make the print larger.' };
        const g = { C, a, half, kind, span, part, low, high, tol, gap: Math.max(+V.do_gap || 0, tiles || colour ? thin : 0), thin, smooth: 0.05, side: s => (tiles ? rim(s) + half(s) : rim(s) - half(s)), colour };
        if (tol > 2.5 * keep.tol) keep.made = null; if (!keep.made) { keep.made = pieces(P, g); keep.tol = tol; keep.cut = false; } const made = keep.made;      // (the same for every try with about this precision)
        if (made.tooMany) return { again: true, lines: true }; if (made.none) return made;
        if (part && !keep.cut) made.list.forEach(one => { one.loops.forEach(ring => ring.forEach(p => { p[0] = Math.max(1e-6, Math.min(span - 1e-6, p[0])); })); });

        /* ---- the plate ---- */
        const X = [], Y = [], put = (x, y) => { X.push(Math.round(x * GRID)); Y.push(Math.round(y * GRID)); return X.length - 1; }, toPlate = p => { const d = (C.L - C.sOf(p[1] / a)) * a, t = p[0] / a + turn; return [d * Math.cos(t), d * Math.sin(t)]; };
        const close = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.012;
        const settle = ring => {      // a loop of the band as corners in the plate
          const dense = cut(ring, (p, q) => { const rr = Math.max(0.3, made.r((p[1] + q[1]) / 2) * a); return Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) * rr / a / Math.sqrt(2 * tol * rr))); }).map(toPlate); let far = 0, at = 0; dense.forEach((p, i) => { const d = Math.hypot(p[0] - dense[0][0], p[1] - dense[0][1]); if (d > far) { far = d; at = i; } }); if (!at) return null;
          let pts = mkThin(dense.slice(0, at + 1), tol * 0.2).slice(0, -1).concat(mkThin(dense.slice(at).concat([dense[0]]), tol * 0.2).slice(0, -1)); pts = pts.filter((p, i) => !close(p, pts[(i + 1) % pts.length])); if (pts.length < 3) return null;
          const out = [], add = (p, q, deep) => { if (deep < 14 && Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05 && top3.far(p[0], p[1], q[0], q[1], true) > edge * 0.8) { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; add(p, m, deep + 1); add(m, q, deep + 1); } else out.push(p); }; pts.forEach((p, i) => add(p, pts[(i + 1) % pts.length], 0)); return out;
        };
        const areas = new Map(), roleCol = new Map(), pal = PALETTES[state.illumination] || null, tint = colour ? VLTDOME.tintOf(P, pal) : null, colOf = role => { if (!roleCol.has(role)) roleCol.set(role, role >= 0 && tint ? VLT.hexOf(tint(role)) : BARE); return roleCol.get(role); };
        const flat = []; made.list.forEach(one => { const rings = one.loops.map(settle); if (!rings[0]) return; const area = rings.reduce((sum, ring) => sum + (ring ? mkArea(ring) : 0), 0), col = colOf(one.role); if (area <= 0.002) return; areas.set(col, (areas.get(col) || 0) + area); flat.push({ rings: rings.filter(Boolean), col }); });
        // rings round the whole dome have their corners at the same angles, four of them on the axes of the box
        const steps = (r, off) => { let n = 8; while (r * (1 - Math.cos(Math.PI / n)) > (off || edge)) n += 4; return n; }, big = steps(Math.max(outer.rz[0], base.rz[0])), circle = (d, n) => [...Array(part ? n + 1 : n)].map((_, i) => { const t = part ? angle * i / n : TAU * i / n; return put(d * Math.cos(t), d * Math.sin(t)); });
        const nBase = part ? Math.max(3, Math.ceil(big / P.n)) : big, nTop = topOpen ? (part ? Math.max(3, Math.ceil(steps(outer.rz[2 * TABLE]) / P.n)) : steps(outer.rz[2 * TABLE])) : 0;
        // a side of a section: lengths from the base to the top, near enough together for the curve in this table
        const along = (tab, scale, off) => { const q = i => [tab.rz[2 * i], tab.rz[2 * i + 1]], out = [], add = (i, j) => { const p = q(i), w = q(j); let far = 0; for (let m = 1; m < 4; m++) { const o = q(Math.round(i + (j - i) * m / 4)); far = Math.max(far, mkSegDist(o[0], o[1], p[0], p[1], w[0], w[1])); } if (j - i > 4 && (far > off || j - i > TABLE / 4)) { const mid = (i + j) >> 1; add(i, mid); add(mid, j); } else out.push(i); }; add(0, TABLE); out.push(TABLE); return out.map(i => scale - tab.end * i / TABLE); };
        const rings = {}, border = (tab, scale, off) => {      // the edge of the plate: { base, top, one, two: corners along both sides, from the base to the top, edge: loops }
          const b = circle(scale, nBase), t = nTop ? circle(scale - tab.end, nTop) : []; if (!part) return { base: b, top: t, edge: nTop ? [b, t.slice().reverse()] : [b] };
          const list = along(tab, scale, off || edge).slice(1, -1), one = list.map(d => put(d, 0)), two = list.map(d => put(d * Math.cos(angle), d * Math.sin(angle))), tip = nTop ? null : put(0, 0); return { base: b, top: nTop ? t : [tip], one: [b[0], ...one, nTop ? t[0] : tip], two: [b[nBase], ...two, nTop ? t[nTop] : tip], edge: [[...b, ...two, ...(nTop ? t.slice().reverse() : [tip]), ...one.slice().reverse()]] };
        };
        rings.out = border(outer, rho);
        // the inside has no pattern: rings with triangles between them, from the base to the top
        const hoops = (tab, scale, sides) => {
          const off = tol * 0.45, own = surface(tab, scale), list = along(tab, scale, off), last = list.length - 1, tri = [], o = new Float64Array(3); let from = part ? sides.base : [...sides.base, sides.base[0]];
          for (let i = 1; i <= last; i++) {
            let to; if (i === last) to = part ? (nTop ? sides.top : [sides.one[i]]) : nTop ? [...sides.top, sides.top[0]] : [put(0, 0)];
            else { own.at(list[i], 0, o); let n = steps(o[0], off); if (part) { n = Math.max(1, Math.ceil(n / P.n)); to = [sides.one[i]]; for (let k = 1; k < n; k++) to.push(put(list[i] * Math.cos(angle * k / n), list[i] * Math.sin(angle * k / n))); to.push(sides.two[i]); } else { to = circle(list[i], n); to.push(to[0]); } }
            const n = from.length - 1, m = to.length - 1; for (let j = 0, k = 0; j < n || k < m;) { if (j < n && (k >= m || (j + 1) * m <= (k + 1) * n)) { tri.push(from[j], from[j + 1], to[k]); j++; } else { tri.push(from[j], to[k + 1], to[k]); k++; } }
            from = to;
          }
          return tri;
        };
        // what is raised without being a piece: the ring at the base, the middle of the crown, the sides of a section
        const frame = []; let lineEdge = rings.out.edge;
        if (tiles) {
          const inset = part ? (() => {
            const M = 160, v0 = C.vOf(band0 / a) * a, v1 = C.vOf(Math.min(frame1, C.L - 1e-6)) * a, left = [...Array(M + 1)].map((_, i) => { const v = v0 + (v1 - v0) * i / M; return [Math.min(rim(made.sOf(v)) / made.r(v), span * 0.49), v]; }), ring = left.map(p => [span - p[0], p[1]]).concat(left.slice().reverse()); return [settle(ring)];
          })() : null;
          if (inset) { if (!inset[0]) return { again: true }; lineEdge = [inset[0].map(p => put(p[0], p[1]))]; }
          else { lineEdge = [circle(rho - band0, nBase)]; if (frame1 !== null) { const d = (C.L - frame1) * a; lineEdge.push(circle(d, topOpen ? nTop : steps(Math.max(d, 0.5))).reverse()); } }
        }
        // the pieces, once for each section
        const tones = colour ? p3dTones(areas, Math.max(1, (+V.do_reels || 8) - 1)) : null, names = colour ? [...new Set(tones.values())] : [''], todo = [];
        if (hole ? shut : P.top === 'plain' && !part) { const d = (C.L - Z.sTop) * a - w1 / 2; if (d > thin) { todo.push({ ids: [circle(d, steps(d))], tone: 0, col: colOf(shut ? -1 : 0), whole: true }); if (colour && !tones.has(todo[0].col)) { tones.set(todo[0].col, todo[0].col); names.push(todo[0].col); } } }
        flat.forEach(one => { for (let i = 0; i < (part ? 1 : P.n); i++) { const c = Math.cos(angle * i), s = Math.sin(angle * i); todo.push({ col: one.col, ids: one.rings.map(ring => ring.map(p => put(p[0] * c - p[1] * s, p[0] * s + p[1] * c))) }); } });
        todo.forEach(one => { one.tone = colour ? names.indexOf(tones.get(one.col)) : 0; });

        /* ---- triangles ---- */
        const x2 = i => X[i] / GRID, y2 = i => Y[i] / GRID, farTop = top3.byNumber(X, Y); let count = 2 * X.length;       // (the walls are two triangles for each corner)
        const area = loops => { let tri = p3dFill(X, Y, loops); if (!tri) return null; tri = fine(X, Y, tri, farTop, edge, !part && !topOpen, most - count); if (tri) count += tri.length / 3; return tri; }, back = ids => ids.slice().reverse();
        // how many triangles this will be, before they are made: four for each corner of an outline, and more the stronger the surface bends
        // (0.55, 2 and 0.45 were found from many domes: the count is right to about a quarter)
        const load = { rims: X.length, bend: bendOf(outer) / (part ? P.n : 1) }, guess = t => { const rims = 4 * load.rims * (tol / t) ** 0.4, bend = load.bend / t / 0.55; return rims + (open ? 0.45 : 1) * 0.55 * bend * bend / (bend + 2 * rims); }; load.guess = guess(tol);
        if (load.guess > goal) { let t = tol; while (t < 0.5 && guess(t) > goal) t *= 1.04; keep.cut = true; return { again: true, tol: Math.max(t, tol * 1.02) }; }
        keep.cut = true; if (4 * X.length > most) return { again: true };
        const lineTri = area(lineEdge.concat(todo.flatMap(one => one.ids.map(back)))); if (!lineTri) return { again: true };
        const frameTri = tiles ? area(rings.out.edge.concat(lineEdge.map(back))) : null; if (tiles && !frameTri) return { again: true };
        const toneTri = open ? [] : names.map((_, tone) => { const own = todo.filter(one => one.tone === tone).flatMap(one => one.ids); return own.length ? area(own) : []; }); if (toneTri.some(one => !one)) return { again: true };
        let inTri = null; const rhoIn = inner && !open ? inner.end + (topOpen ? Math.max(0.5, inner.rz[2 * TABLE]) : 0) : rho, in3 = inner ? surface(inner, rhoIn) : null;
        if (inner && !open) { rings.in = border(inner, rhoIn, tol * 0.45); inTri = hoops(inner, rhoIn, rings.in); } else rings.in = rings.out;

        /* ---- the body ---- */
        const base3 = surface(base, rho), s0 = new Float64Array(3), s1 = new Float64Array(3), lift = Math.round(foot * P3D_UNIT);
        const body = () => {
          const pts = [], tri = [], rows = new Map(), corner = (x, y, z) => { pts.push(Math.round(x * P3D_UNIT), Math.round(y * P3D_UNIT), Math.round(z * P3D_UNIT) + lift); return pts.length / 3 - 1; };
          const at = (v, level) => { let row = rows.get(level); if (!row) { row = new Int32Array(X.length).fill(-1); rows.set(level, row); } if (row[v] < 0) { const x = x2(v), y = y2(v); if (level === IN) { in3.at(x, y, s0); row[v] = corner(s0[0], s0[1], s0[2]); } else { base3.at(x, y, s0); if (level > 0) { top3.at(x, y, s1); const t = level / D; for (let i = 0; i < 3; i++) s0[i] += (s1[i] - s0[i]) * t; } row[v] = corner(s0[0], s0[1], s0[2]); } } return row[v]; };
          const face = (list, level, down) => { for (let i = 0; i < list.length; i += 3) tri.push(at(list[i], level), at(list[i + (down ? 2 : 1)], level), at(list[i + (down ? 1 : 2)], level)); };
          const quad = (p, q, r, s, flip) => { if (flip) tri.push(p, q, s, q, r, s); else tri.push(p, q, r, p, r, s); };       // p q below, r s above, seen from outside
          // walls along loops with the higher level on their left
          const walls = (ids, lo, hi, between) => { const lev = [lo, ...(between || []).filter(v => v > lo + 1e-9 && v < hi - 1e-9), hi]; ids.forEach((v, i) => { const w = ids[(i + 1) % ids.length]; for (let m = 1; m < lev.length; m++) quad(at(v, lev[m - 1]), at(w, lev[m - 1]), at(w, lev[m]), at(v, lev[m]), v > w); }); };
          return { pts, tri, at, face, quad, walls, corner, raw: (x, y, z) => { pts.push(x, y, z); return pts.length / 3 - 1; } };
        };
        const lineLevel = open || tiles ? 0 : rise, pieceLevel = tiles ? rise : colour ? fill : 0, edgeLevel = open ? 0 : tiles ? rise : rise;
        // the shell with everything on it. pieceAt: the level of the pieces, or null: left open
        const shell = (pieceAt, between) => {
          const B = body(), { pts } = B; B.face(lineTri, lineLevel); if (frameTri) { B.face(frameTri, rise); lineEdge.forEach(ids => B.walls(back(ids), 0, rise)); }
          if (pieceAt === null) B.face(lineTri, IN, true); else toneTri.forEach(list => B.face(list, pieceAt));
          todo.forEach(one => one.ids.forEach(ids => { if (pieceAt === null) B.walls(back(ids), IN, 0); else if (pieceAt > lineLevel) B.walls(ids, lineLevel, pieceAt, between); else if (pieceAt < lineLevel) B.walls(back(ids), pieceAt, lineLevel, between); }));
          if (inTri) B.face(inTri, IN, true);
          const O = rings.out, I = rings.in, n = nBase, m = part ? n : n + 0, next = i => (part ? i + 1 : (i + 1) % n), oTop = O.base.map(v => B.at(v, edgeLevel));
          const low = foot > 0 ? oTop.map(v => B.raw(pts[3 * v], pts[3 * v + 1], 0)) : oTop; let foots = [];
          if (foot > 0) for (let i = 0; i < m; i++) B.quad(low[i], low[next(i)], oTop[next(i)], oTop[i], false);
          if (way === 'solid') { const mid = B.raw(0, 0, 0); for (let i = 0; i < n; i++) B.tri.push(low[next(i)], low[i], mid); }
          else {
            const iTop = I.base.map(v => B.at(v, IN)), r0 = inner.rz[0], r1 = outer.rz[0], rf = foot > 0 ? Math.max(0.3 * r1, Math.min(r0, r1 - Math.max(+V.do_footw || 0, thin))) : r0; let ledge = iTop;
            if (foot > 0) {
              if (rf < r0 - 0.02) { ledge = iTop.map((_, i) => { const t = part ? angle * i / n : TAU * i / n; return B.raw(Math.round(rf * Math.cos(t) * P3D_UNIT), Math.round(rf * Math.sin(t) * P3D_UNIT), lift); }); for (let i = 0; i < m; i++) B.quad(ledge[i], iTop[i], iTop[next(i)], ledge[next(i)], false); foots.push(ledge); }
              const under = ledge.map(v => B.raw(pts[3 * v], pts[3 * v + 1], 0)); for (let i = 0; i < m; i++) { B.quad(under[next(i)], under[i], ledge[i], ledge[next(i)], false); B.quad(low[i], under[i], under[next(i)], low[next(i)], true); } foots.push(under);
            } else for (let i = 0; i < m; i++) B.quad(oTop[i], iTop[i], iTop[next(i)], oTop[next(i)], true);
            if (topOpen) { const k = nTop, on = i => (part ? i + 1 : (i + 1) % k), up = O.top.map(v => B.at(v, edgeLevel)), down = I.top.map(v => B.at(v, IN)); for (let i = 0; i < k; i++) B.quad(down[on(i)], down[i], up[i], up[on(i)], false); }
            if (part) for (const [key, far] of [['one', 0], ['two', 1]]) {      // the two flat sides, as one shape in [r, z]
              const spin = far ? n : 0, ids = O[key].map(v => B.at(v, edgeLevel)).concat(I[key].slice().reverse().map(v => B.at(v, IN)), foots.map(list => list[spin]), foot > 0 ? [low[spin]] : []), rr = ids.map(v => (far ? pts[3 * v] * Math.cos(angle) + pts[3 * v + 1] * Math.sin(angle) : pts[3 * v])).map(Math.round), zz = ids.map(v => pts[3 * v + 2]), made2 = p3dFill(rr, zz, [ids.map((_, i) => i)]); if (!made2) return null;
              for (let i = 0; i < made2.length; i += 3) B.tri.push(ids[made2[i]], ids[made2[i + (far ? 2 : 1)]], ids[made2[i + (far ? 1 : 2)]]);
            }
          }
          return { pts, tri: B.tri };
        };
        const colourBody = tone => { const B = body(); B.face(toneTri[tone], fill); B.face(toneTri[tone], 0, true); todo.forEach(one => { if (one.tone === tone) one.ids.forEach(ids => B.walls(ids, 0, fill, [rise])); }); return { pts: B.pts, tri: B.tri }; };
        const single = shell(open ? null : pieceLevel, null); if (!single) return { again: true };
        const bodies = colour ? [{ name: 'Dome with raised lines', col: BODY, mesh: shell(0, [fill]) }] : [{ name: open ? 'Open dome' : 'Dome', col: BODY, mesh: single }];
        if (colour) names.forEach((col, tone) => { if (toneTri[tone].length) bodies.push({ name: 'Coloured pieces', col, mesh: colourBody(tone) }); });
        const all = [...new Set([single, ...bodies.map(one => one.mesh)])]; all.forEach(one => { if (one) mend(one); }); if (all.some(one => !one || !whole(one))) return { again: true, open: true };
        // a section lies on its flat side: the axis along the bed, the way round the dome upwards
        if (part) all.forEach(({ pts }) => { for (let i = 0; i < pts.length; i += 3) { const x = pts[i], y = pts[i + 1]; pts[i] = pts[i + 2]; pts[i + 1] = x; pts[i + 2] = y; } });
        const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < single.pts.length; i++) { const v = single.pts[i], j = i % 3; if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v; }
        all.forEach(({ pts }) => { for (let i = 0; i < pts.length; i++) pts[i] -= lo[i % 3]; });
        const size = hi.map((v, i) => (v - lo[i]) / P3D_UNIT);

        /* ---- the words ---- */
        if (part) { const high = outer.rz[2 * TABLE + 1] + foot; notes.unshift(s => (Math.abs(s.y / s.z - 1) > 0.002 ? { text: 'Stretched more one way than the other, the sides of the sections no longer meet. Keep the proportions.', kind: 'warn' } : `Print this section ${P.n} times and glue the sides together: the dome becomes ${num(width * s.y)} mm wide and ${num(high * s.x)} mm high.`)); if (P.n < 8) warn('The section lies on one of its flat sides. With fewer than 8 sections its upper part leans over more than 45 degrees and needs supports.'); else notes.push('The section lies on one of its flat sides and needs no supports.'); }
        else if (way === 'solid') notes.push('Solid inside, so the inside needs no supports. In the slicer, 10 to 15% infill is enough.');
        else if (way === 'tent') notes.push(s => (s.z < 0.98 * Math.max(s.x, s.y) ? { text: 'Made lower in proportion, the inside is now flatter than 45 degrees and may need supports.', kind: 'warn' } : 'The wall becomes thicker towards the top, so that the inside needs no supports. In the slicer, 10 to 15% infill is enough.'));
        else { const hang = flatParts(inner, 1); hang.forEach(one => { if (one[0] < 0.6) warn('This dome is flatter than 45 degrees all over: it needs supports inside, from the bed up.'); else if (one[1] > inner.rz[2 * TABLE + 1] - 1) warn(s => `From a height of ${num((one[0] + foot) * s.z)} mm up the inside is flatter than 45 degrees. Switch on supports for it.`); else warn(s => `Between ${num((one[0] + foot) * s.z)} and ${num((one[1] + foot) * s.z)} mm the inside is flatter than 45 degrees. Switch on supports for it.`); }); if (!hang.length) notes.push('The inside is steep enough everywhere: no supports are needed.'); }
        if (!part && C.wide > 1.0001) { const under = flatParts(outer, -1); if (under.length) warn(s => `Below its widest place the outside leans out by more than 45 degrees, up to a height of ${num((under[under.length - 1][1] + foot) * s.z)} mm. It needs supports there.`); else notes.push('Below its widest place the outside leans out, but not so much that it needs supports.'); }
        if (raised.includes('lines')) warn(s => `The lines are made ${exact(limit * least3(s))} mm wide, the thinnest wall you allow.`);
        if (raised.includes('wall')) warn(s => `The wall is made ${exact(limit * least3(s))} mm thick, the thinnest wall you allow.`);
        if (lower < line - 1e-9 && line * C.at(Z.sTop)[0] / C.wide < lower) notes.push(s => `Towards the top the lines become narrower with the pattern, down to ${exact(lower * least3(s))} mm.`);
        const times = part ? 1 : P.n; if (made.drops) notes.push(open ? `Openings too narrow to stay open, now filled: ${made.drops * times}` : tiles || colour ? `Pieces too narrow to print, left out: ${made.drops * times}` : `Spaces too narrow to stay open, now filled: ${made.drops * times}`);
        if (!todo.length) warn('With lines this wide no space is left between them. Make the print larger or the lines narrower.');
        if (made.ties) notes.push(`Bars added so that no part falls out: ${made.ties * times}`); if (made.loose) warn(`Small parts that touch nothing, left out: ${made.loose * times}`);
        if (topOpen) notes.push('The crown is left open: a round opening with a ring round it.');
        if (colour) notes.push(`Filaments needed: ${bodies.length}. One is for the dome with its lines, the others for the colours of the pieces.`);
        return { W: size[0], D: size[1], H: size[2], volume: volumeOf(single), bodies, single, notes, info: { load, a, tol, wall, foot, lower, line, rise, fill, D, C, pieces: todo.length, times, outer, inner, base, way, topOpen, lineTri: lineTri.length / 3, turn, angle, thin: limit, axis: part ? null : [-lo[0] / P3D_UNIT, -lo[1] / P3D_UNIT], X, Y, todo, rho } };
      }
      return { make, curveOf, moved, whole, volumeOf };
    })();

    P3D_REAL['vault-dome'] = {
      size: 'Width of the dome (mm)',
      wide: P => Math.round(P.dia * VLTDOME.profile(P).wide),
      kinds: [['lines', 'Dome with raised lines'], ['tiles', 'Dome with raised pieces'], ['colours', 'Coloured dome'], ['open', 'Open dome, only the lines']],
      settings: [
        { k: 'do_part', label: 'What is printed', t: 'sel', def: 'whole', opts: [['whole', 'The whole dome'], ['part', 'One section, to glue together']], tip: 'For a dome larger than your printer: print one section as often as the dome has sections, and glue them together. The width stays that of the whole dome.' },
        { k: 'do_in', label: 'Inside of the dome', t: 'sel', def: 'tent', opts: [['tent', 'Hollow, thicker at the top'], ['shell', 'Hollow, the same thickness everywhere'], ['solid', 'Solid inside']], on: V => V.kind !== 'open', tip: 'Thicker at the top prints without supports. The same thickness everywhere is lighter, but the ceiling needs supports. Solid is the simplest.' },
        { k: 'do_wall', label: 'Thickness of the wall (mm)', t: 'range', def: 2, min: 0.1, max: 20, step: 0.05, on: V => V.kind === 'open' || V.do_in !== 'solid' || V.do_part === 'part', tip: 'How thick the dome is, without the relief. In an open dome: how thick the bars are, from outside to inside.' },
        { k: 'do_line', label: 'Width of the lines (mm)', t: 'range', def: 1.6, min: 0.1, max: 12, step: 0.05, tip: 'How wide the lines, grooves or bars are at the widest place of the dome. Towards the top they become narrower with the pattern.' },
        { k: 'do_rise', label: 'Height of the relief (mm)', t: 'range', def: 1, min: 0.1, max: 10, step: 0.05, on: V => V.kind !== 'open', tip: 'How far the lines, or the pieces, stand out from the dome.' },
        { k: 'do_fill', label: 'Height of the coloured pieces (mm)', t: 'range', def: 0.6, min: 0.1, max: 10, step: 0.05, on: V => V.kind === 'colours', tip: 'How thick the coloured pieces on the dome are. Made as high as the lines, the dome becomes smooth.' },
        { k: 'do_foot', label: 'Height of the foot ring (mm)', t: 'range', def: 2, min: 0, max: 40, step: 0.1, tip: 'A straight ring under the dome, to stand on. At 0 the dome begins at the bed.' },
        { k: 'do_footw', label: 'Width of the foot ring (mm)', t: 'range', def: 4, min: 0.1, max: 40, step: 0.1, adv: true, on: V => V.do_foot > 0 && (V.kind === 'open' || V.do_in !== 'solid'), tip: 'How wide the ring is under the dome. It grows inwards and is never narrower than the wall. A wide ring holds better on the bed.' },
        { k: 'do_low', label: 'Narrowest line near the top (mm)', t: 'range', def: 0.8, min: 0.1, max: 12, step: 0.05, adv: true, tip: 'The lines never become narrower than this. Where they run together at the top, the dome becomes solid.' },
        { k: 'do_gap', label: 'Smallest space that stays open (mm)', t: 'range', def: 0.4, min: 0, max: 6, step: 0.05, adv: true, tip: 'Spaces between the lines that are narrower than this are filled, narrow corners too. For raised pieces: narrower pieces are left out.' },
        { k: 'do_reels', label: 'Filaments at most', t: 'range', def: 8, min: 2, max: 16, step: 1, adv: true, on: V => V.kind === 'colours', tip: 'How many filaments your printer can hold. The dome with its lines takes one, each colour of the pieces another. The colours that look most alike become one.' }
      ],
      make: (P, V, width) => P3DDOME.make(P, V, width)
    };
