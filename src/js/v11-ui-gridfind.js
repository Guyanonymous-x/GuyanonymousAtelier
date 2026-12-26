    /**
     * ============================================================================
     * V11 FIND THE HIDDEN GRID (idea 49): the button "Find the grid"
     * A photo of a pattern is straightened by its four corners. Equal points are marked by hand; the grid that fits them best is worked out by
     * least squares and laid over the photo. Nothing is recognised by itself, and the photo never leaves the computer.
     *
     * gfdLattice(points, 'square' | 'tri' | 'free')   { o, a, b, rel, rms, idx, ... } the coarsest grid that fits equal points
     * gfdRosette(centre, tips)                        fits for 3 to 36 points round a centre, the simplest that fits first
     * gfdSuggest(points)                              the fits of a repeating pattern, and which kind is suggested
     * gfdHomography(from, to), gfdWarp(...)           the straightening
     * gfdShapes(G, look, box)                         a grid as lines, rings and dots inside a box
     * Points are [x, y] with y down. Names that start with gfd are for this file.
     * ============================================================================
     */
    const GFD_FIT = 0.06;                                                 // a grid fits when the mean error is under this part of its spacing
    const gfdMul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
    const gfdDiv = (p, q) => { const d = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d]; };
    const gfdLen = p => Math.hypot(p[0], p[1]);
    const gfdCross = (p, q) => p[0] * q[1] - p[1] * q[0];
    const gfdOmega = [0.5, Math.sqrt(3) / 2];                             // one step at 60 degrees

    /* ======================== Fitting ======================== */
    // Least squares for p = o + z q (all complex): a shift, a turn and a size
    function gfdSimilar(P, Q) {
      const n = P.length, pm = [0, 0], qm = [0, 0]; P.forEach((p, i) => { pm[0] += p[0] / n; pm[1] += p[1] / n; qm[0] += Q[i][0] / n; qm[1] += Q[i][1] / n; });
      let zx = 0, zy = 0, w = 0; P.forEach((p, i) => { const u = [p[0] - pm[0], p[1] - pm[1]], v = [Q[i][0] - qm[0], Q[i][1] - qm[1]]; zx += u[0] * v[0] + u[1] * v[1]; zy += u[1] * v[0] - u[0] * v[1]; w += v[0] * v[0] + v[1] * v[1]; });
      if (w < 1e-12) return null;
      const z = [zx / w, zy / w], s = gfdMul(z, qm), o = [pm[0] - s[0], pm[1] - s[1]];
      const off = P.map((p, i) => { const g = gfdMul(z, Q[i]); return [p[0] - o[0] - g[0], p[1] - o[1] - g[1]]; });
      return { o, z, off, rms: Math.sqrt(off.reduce((t, e) => t + e[0] * e[0] + e[1] * e[1], 0) / n) };
    }
    // Least squares for p = o + m a + n b
    function gfdAffine(P, N) {
      const n = P.length, mm = [0, 0], pm = [0, 0]; P.forEach((p, i) => { pm[0] += p[0] / n; pm[1] += p[1] / n; mm[0] += N[i][0] / n; mm[1] += N[i][1] / n; });
      let A = 0, B = 0, C = 0, ux = 0, uy = 0, vx = 0, vy = 0;
      P.forEach((p, i) => { const s = N[i][0] - mm[0], t = N[i][1] - mm[1], x = p[0] - pm[0], y = p[1] - pm[1]; A += s * s; B += s * t; C += t * t; ux += s * x; uy += s * y; vx += t * x; vy += t * y; });
      const D = A * C - B * B; if (D < 1e-9) return null;
      const a = [(C * ux - B * vx) / D, (C * uy - B * vy) / D], b = [(A * vx - B * ux) / D, (A * vy - B * uy) / D], o = [pm[0] - mm[0] * a[0] - mm[1] * b[0], pm[1] - mm[0] * a[1] - mm[1] * b[1]];
      const off = P.map((p, i) => [p[0] - o[0] - N[i][0] * a[0] - N[i][1] * b[0], p[1] - o[1] - N[i][0] * a[1] - N[i][1] * b[1]]);
      return { o, a, b, off, rms: Math.sqrt(off.reduce((t, e) => t + e[0] * e[0] + e[1] * e[1], 0) / n) };
    }
    const gfdWhole = (p, o, a, b) => { const d = gfdCross(a, b), v = [p[0] - o[0], p[1] - o[1]]; return [Math.round(gfdCross(v, b) / d), Math.round(gfdCross(a, v) / d)]; };
    // whole steps for a grid of equilateral triangles: rounding both numbers can miss the nearest point, so its neighbours are tried as well
    function gfdNear(p, o, a, b) {
      const c = gfdWhole(p, o, a, b); let best = c, bd = Infinity;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const m = c[0] + i, n = c[1] + j, d = Math.hypot(p[0] - o[0] - m * a[0] - n * b[0], p[1] - o[1] - m * a[1] - n * b[1]); if (d < bd - 1e-12) { bd = d; best = [m, n]; } }
      return best;
    }
    const gfdTwice = N => new Set(N.map(v => v.join())).size < N.length;
    // The short differences between the points: one of them is a step of the grid when neighbours have been marked
    function gfdSteps(P, most) {
      const out = []; P.forEach((p, i) => P.forEach((q, j) => { if (j > i) { const d = [q[0] - p[0], q[1] - p[1]]; if (gfdLen(d) > 1e-6) out.push(d); } }));
      return out.sort((p, q) => gfdLen(p) - gfdLen(q)).slice(0, most);
    }
    function gfdLattice(P, type) {
      if (P.length < 3) return null;
      let best = null;
      const take = f => { if (!f) return; const fits = f.rel < GFD_FIT, was = best && best.rel < GFD_FIT; if (!best || (fits && !was) || (fits === was && (fits ? f.size > best.size * 1.02 || (f.size > best.size * 0.98 && f.rel < best.rel) : f.rel < best.rel))) best = f; };
      if (type === 'free') {
        const D = gfdSteps(P, 14);
        D.forEach((d, i) => D.slice(i + 1).forEach(e => {
          if (Math.abs(gfdCross(d, e)) < 0.17 * gfdLen(d) * gfdLen(e)) return;
          let a = d, b = e, o = P[0], f = null, N = null;
          for (let turn = 0; turn < 4; turn++) { N = P.map(p => gfdNear(p, o, a, b)); if (gfdTwice(N)) return; f = gfdAffine(P, N); if (!f || Math.abs(gfdCross(f.a, f.b)) < 1e-9) return; ({ o, a, b } = f); }
          const size = Math.sqrt(Math.abs(gfdCross(a, b))); take({ o, a, b, idx: N, off: f.off, rms: f.rms, size, rel: f.rms / size });
        }));
        if (!best) return null;
        // the two shortest steps, at an angle of 60 to 90 degrees where that is possible
        let { a, b } = best; for (let turn = 0; turn < 40; turn++) { if (gfdLen(b) < gfdLen(a)) [a, b] = [b, a]; const k = Math.round((a[0] * b[0] + a[1] * b[1]) / (a[0] * a[0] + a[1] * a[1])); if (!k) break; b = [b[0] - k * a[0], b[1] - k * a[1]]; }
        if (a[0] * b[0] + a[1] * b[1] < 0) b = [-b[0], -b[1]];
        return Object.assign(best, { type, a, b, idx: P.map(p => gfdNear(p, best.o, a, b)) });
      }
      const unit = type === 'square' ? [0, 1] : gfdOmega, steps = [[1, 0], [1 + unit[0], unit[1]], [2, 0], [2 + unit[0], unit[1]]];
      gfdSteps(P, 14).forEach(d => steps.forEach(s => {
        let z = gfdDiv(d, s), o = P[0], f = null, N = null;
        for (let turn = 0; turn < 4; turn++) { N = P.map(p => gfdNear(p, o, z, gfdMul(z, unit))); if (gfdTwice(N)) return; f = gfdSimilar(P, N.map(v => [v[0] + v[1] * unit[0], v[1] * unit[1]])); if (!f || gfdLen(f.z) < 1e-9) return; ({ o, z } = f); }
        const size = gfdLen(z); take({ type, o, a: z, b: gfdMul(z, unit), idx: N, off: f.off, rms: f.rms, size, rel: f.rms / size });
      }));
      return best;
    }
    // { square, tri, free, kind }: kind is the simplest grid that fits, or 'free'
    function gfdSuggest(P) {
      const square = gfdLattice(P, 'square'), tri = gfdLattice(P, 'tri'), free = gfdLattice(P, 'free'), both = [square, tri].filter(Boolean).sort((f, g) => f.rms / (f.size * f.size) - g.rms / (g.size * g.size));
      // a much finer grid than the free one fits by chance only
      const top = both.find(f => !free || f.size > 0.88 * free.size); let kind = top ? top.type : 'free';
      if (top && free && top.rel >= GFD_FIT && free.rel < GFD_FIT) kind = 'free';
      // many points on a grid that is nearly, but not quite, regular: the free grid then fits far better
      if (top && free && P.length >= 6 && top.rel < GFD_FIT && top.rel > 0.02 && free.rel < top.rel / 3 && free.size > top.size * 0.9) kind = 'free';
      return { square, tri, free, kind };
    }
    // Every n from lo to hi fitted to a centre and equal tips. rel: the mean error as a part of what marks set at random would give (about 1)
    function gfdRosette(centre, tips, lo, hi) {
      const out = []; if (tips.length < 2) return out;
      const at = tips.map(p => Math.atan2(p[1] - centre[1], p[0] - centre[0])), P = [centre].concat(tips);
      for (let n = lo || 3; n <= (hi || 36); n++) {
        let o = centre, base = at[0], f = null, K = null, bad = false;
        for (let turn = 0; turn < 4 && !bad; turn++) {
          K = tips.map(p => { const k = Math.round((Math.atan2(p[1] - o[1], p[0] - o[0]) - base) * n / TAU); return ((k % n) + n) % n; });
          if (new Set(K).size < K.length) { bad = true; break; }
          f = gfdSimilar(P, [[0, 0]].concat(K.map(k => [Math.cos(k * TAU / n), Math.sin(k * TAU / n)]))); if (!f || gfdLen(f.z) < 1e-9) { bad = true; break; } o = f.o; base = Math.atan2(f.z[1], f.z[0]);
        }
        if (bad) continue;
        const r = gfdLen(f.z); out.push({ type: 'rosette', n, o: f.o, a: f.z, r, size: r, idx: K, off: f.off, rms: f.rms, rel: f.rms / (r * Math.PI / n / Math.sqrt(3)), part: f.rms / r });
      }
      // the smallest number whose error is no more than careful marking gives; larger numbers can always come closer by chance
      const least = Math.min(...out.map(f => f.part)), most = Math.min(0.08, Math.max(0.012, 1.7 * least)); out.forEach(f => { f.fits = f.part <= most && f.rel < 0.35; });
      const good = out.filter(f => f.fits);
      return good.length ? good.concat(out.filter(f => !f.fits).sort((f, g) => f.rel - g.rel)) : out.sort((f, g) => f.part * Math.sqrt(f.n) - g.part * Math.sqrt(g.n));
    }
    // The angle at p between the edge through q and the line through r, 0 to 90 degrees
    const gfdAngle = (p, q, r) => { const u = [q[0] - p[0], q[1] - p[1]], v = [r[0] - p[0], r[1] - p[1]]; return Math.atan2(Math.abs(gfdCross(u, v)), Math.abs(u[0] * v[0] + u[1] * v[1])) / DEG; };

    /* ======================== Straightening ======================== */
    // The 3 × 3 numbers that carry four points to four others, as a perspective view does
    function gfdHomography(from, to) {
      const M = [], col = 8; from.forEach((p, i) => { const [x, y] = p, [u, v] = to[i]; M.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
      for (let i = 0; i < col; i++) {
        let top = i; for (let j = i + 1; j < col; j++) if (Math.abs(M[j][i]) > Math.abs(M[top][i])) top = j; if (Math.abs(M[top][i]) < 1e-12) return null; [M[i], M[top]] = [M[top], M[i]];
        for (let j = 0; j < col; j++) if (j !== i) { const t = M[j][i] / M[i][i]; for (let k = i; k <= col; k++) M[j][k] -= t * M[i][k]; }
      }
      return M.map((row, i) => row[col] / row[i]).concat(1);
    }
    const gfdMap = (H, p) => { const w = H[6] * p[0] + H[7] * p[1] + H[8]; return [(H[0] * p[0] + H[1] * p[1] + H[2]) / w, (H[3] * p[0] + H[4] * p[1] + H[5]) / w]; };
    const gfdConvex = q => { const s = q.map((p, i) => { const a = q[(i + 1) % 4], b = q[(i + 2) % 4]; return gfdCross([a[0] - p[0], a[1] - p[1]], [b[0] - a[0], b[1] - a[1]]); }); return s.every(v => v > 1) || s.every(v => v < -1); };
    // { w, h, H, back }: the size of the straight picture, H from it to the photo and back. ratio: width ÷ height of the marked rectangle, 0 = from its sides
    function gfdStraight(corners, ratio, around, most) {
      const side = (i, j) => gfdLen([corners[i][0] - corners[j][0], corners[i][1] - corners[j][1]]), wide = (side(0, 1) + side(3, 2)) / 2, tall = (side(0, 3) + side(1, 2)) / 2;
      const q = ratio || wide / tall; let w = Math.max(wide, tall * q), h = w / q; const m = around / 100, k = Math.min(1, most / (Math.max(w, h) * (1 + 2 * m))); w *= k; h *= k;
      const mx = m * Math.max(w, h), rect = [[mx, mx], [mx + w, mx], [mx + w, mx + h], [mx, mx + h]], H = gfdHomography(rect, corners), back = gfdHomography(corners, rect);
      return H && back ? { w: Math.round(w + 2 * mx), h: Math.round(h + 2 * mx), H, back } : null;
    }
    // src and out: { width, height, data } as a canvas gives them. Every point of out is fetched from src, mixed from its four nearest points
    function gfdWarp(src, out, H) {
      const { width: sw, height: sh, data: from } = src, { width: w, height: h, data: to } = out, side = H[6] * w / 2 + H[7] * h / 2 + H[8] < 0 ? -1 : 1;
      for (let y = 0, at = 0; y < h; y++) for (let x = 0; x < w; x++, at += 4) {
        const X = x + 0.5, Y = y + 0.5, d = H[6] * X + H[7] * Y + H[8], u = (H[0] * X + H[1] * Y + H[2]) / d - 0.5, v = (H[3] * X + H[4] * Y + H[5]) / d - 0.5;
        if (!(d * side > 0) || u < 0 || v < 0 || u > sw - 1 || v > sh - 1) { to[at] = 226; to[at + 1] = 214; to[at + 2] = 186; to[at + 3] = 255; continue; }
        const x0 = Math.min(sw - 2, u | 0), y0 = Math.min(sh - 2, v | 0), fx = u - x0, fy = v - y0, i = (y0 * sw + x0) * 4, j = i + sw * 4;
        for (let c = 0; c < 3; c++) to[at + c] = (from[i + c] * (1 - fx) + from[i + 4 + c] * fx) * (1 - fy) + (from[j + c] * (1 - fx) + from[j + 4 + c] * fx) * fy;
        to[at + 3] = 255;
      }
      return out;
    }

    /* ======================== The grid as lines ======================== */
    const GFD_TILES = { square: ['4.4.4.4', '4.8.8', '3.3.4.3.4'], tri: ['6.6.6', '3.3.3.3.3.3', '3.6.3.6', '3.12.12', '3.4.6.4', '4.6.12', '3.3.3.3.6'] };
    const gfdEdge = (G, tiling) => { const T = ISLAMIC.TILINGS[tiling].T1; return gfdLen(G.a) / Math.hypot(T.x, T.y); };
    // look: 'grid' (squares, triangles or slanted boxes), 'hex', a tiling, 'rays' or 'star'. box: { x0, y0, x1, y1 }. angle > 0 adds the star lines of a tiling
    function gfdShapes(G, look, box, angle) {
      const lines = [], stars = [], rings = [], dots = [], far = Math.hypot(box.x1 - box.x0, box.y1 - box.y0), mid = [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2], P = (m, n) => [G.o[0] + m * G.a[0] + n * G.b[0], G.o[1] + m * G.a[1] + n * G.b[1]];
      const out = { lines, stars, rings, dots, tooFine: false };
      if (G.type === 'rosette') {
        const r = gfdLen(G.a), a0 = Math.atan2(G.a[1], G.a[0]), tip = (k, rad) => [G.o[0] + rad * Math.cos(a0 + k * TAU / G.n), G.o[1] + rad * Math.sin(a0 + k * TAU / G.n)];
        rings.push([G.o[0], G.o[1], r]); for (let k = 0; k < G.n; k++) { lines.push([G.o, tip(k, r * 1.12)]); dots.push(tip(k, r)); } dots.push(G.o);
        if (look === 'star') { const s = Math.max(1, Math.min(Math.floor((G.n - 1) / 2), Math.round(G.n * 3 / 8))); for (let k = 0; k < G.n; k++) stars.push([tip(k, r), tip(k + s, r)]); }
        return out;
      }
      const cell = Math.abs(gfdCross(G.a, G.b)), corners = [[box.x0, box.y0], [box.x1, box.y0], [box.x1, box.y1], [box.x0, box.y1]];
      if (far * far / cell > 12000) { out.tooFine = true; return out; }
      const home = gfdNear(mid, G.o, G.a, G.b);
      const inside = p => p[0] >= box.x0 && p[0] <= box.x1 && p[1] >= box.y0 && p[1] <= box.y1;
      const span = (a, b) => { const d = gfdCross(a, b), U = corners.map(p => gfdCross([p[0] - G.o[0], p[1] - G.o[1]], b) / d), W = corners.map(p => gfdCross(a, [p[0] - G.o[0], p[1] - G.o[1]]) / d); return [Math.floor(Math.min(...U)), Math.ceil(Math.max(...U)), Math.floor(Math.min(...W)), Math.ceil(Math.max(...W))]; };
      const [m0, m1, n0, n1] = span(G.a, G.b); for (let m = m0; m <= m1; m++) for (let n = n0; n <= n1; n++) { const p = P(m, n); if (inside(p)) dots.push(p); }
      const family = (a, b) => { const [s0, s1, t0, t1] = span(a, b); for (let t = t0; t <= t1; t++) lines.push([s0, s1].map(s => [G.o[0] + s * a[0] + t * b[0], G.o[1] + s * a[1] + t * b[1]])); };
      if (look === 'grid') { family(G.a, G.b); family(G.b, G.a); if (G.type === 'tri') family([G.b[0] - G.a[0], G.b[1] - G.a[1]], G.a); }
      else if (look === 'hex') {
        const R = 1 / Math.sqrt(3), turn = k => gfdMul(G.a, [R * Math.cos((30 + 60 * k) * DEG), R * Math.sin((30 + 60 * k) * DEG)]), V = [0, 1, 2, 3].map(turn);
        for (let m = m0 - 1; m <= m1 + 1; m++) for (let n = n0 - 1; n <= n1 + 1; n++) { const p = P(m, n); lines.push(V.map(v => [p[0] + v[0], p[1] + v[1]])); }   // three edges of each cell; the others belong to its neighbours
      } else {
        const def = ISLAMIC.TILINGS[look], u = gfdDiv(G.a, [def.T1.x, def.T1.y]), c0 = P(home[0], home[1]), tiles = ISLAMIC.latticeTiles(def, far / 2 / gfdLen(u) + 3), XY = p => { const q = gfdMul(u, [p.x, p.y]); return [c0[0] + q[0], c0[1] + q[1]]; };
        const seen = new Set(), key = p => Math.round(p[0] * 50) + ',' + Math.round(p[1] * 50);
        tiles.forEach(t => t.forEach((p, i) => { const A = XY(p), B = XY(t[(i + 1) % t.length]), id = key([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]); if (!seen.has(id)) { seen.add(id); lines.push([A, B]); } }));
        if (angle > 0) ISLAMIC.hankin(tiles.map(pts => ({ pts, cls: 0 })), angle, 0).rays.forEach(r => stars.push([XY(r.s), XY(r.e)]));
      }
      const near = l => { const xs = l.map(p => p[0]), ys = l.map(p => p[1]); return Math.max(...xs) >= box.x0 && Math.min(...xs) <= box.x1 && Math.max(...ys) >= box.y0 && Math.min(...ys) <= box.y1; };
      out.lines = lines.filter(near); out.stars = stars.filter(near); return out;
    }
    function gfdInk(c, S, w, col, starCol) {
      c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([]);
      const all = (L, ink, wide) => { if (!L.length) return; c.strokeStyle = ink; c.lineWidth = wide; c.beginPath(); L.forEach(l => l.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])))); c.stroke(); };
      all(S.lines, col, w); all(S.stars, starCol, w * 1.5);
      S.rings.forEach(r => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(r[0], r[1], r[2], 0, TAU); c.stroke(); });
      c.fillStyle = col; S.dots.forEach(p => { c.beginPath(); c.arc(p[0], p[1], w * 1.7, 0, TAU); c.fill(); });
    }
    // The fitted grid after the corrections by hand: moved by dx, dy, turned and made larger about its own start
    function gfdMoved(G, A) {
      const t = (A.turn || 0) * DEG, s = (A.size || 100) / 100, z = [s * Math.cos(t), s * Math.sin(t)];
      return Object.assign({}, G, { o: [G.o[0] + (A.dx || 0), G.o[1] + (A.dy || 0)], a: gfdMul(G.a, z), b: G.b ? gfdMul(G.b, z) : undefined });
    }
    // A grid drawn in a page of w × h mm; k mm for one point of the picture. Returns the recorder with 10 units for one mm
    function gfdRecord(G, look, angle, w, h, k, at, colours) {
      const rec = new VectorRecorder(), T = Object.assign({}, G, { o: at || [G.o[0] * k, G.o[1] * k], a: [G.a[0] * k, G.a[1] * k], b: G.b ? [G.b[0] * k, G.b[1] * k] : undefined });
      rec.scale(10, 10); rec.save(); rec.beginPath(); rec.rect(0, 0, w, h); rec.clip(); const S = gfdShapes(T, look, { x0: 0, y0: 0, x1: w, y1: h }, angle); gfdInk(rec, S, 0.2, colours[0], colours[1]); rec.restore(); return rec;
    }
    const gfdSVG = (rec, w, h, title) => `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${w.toFixed(2)}mm" height="${h.toFixed(2)}mm" viewBox="0 0 ${(w * 10).toFixed(1)} ${(h * 10).toFixed(1)}">\n<title>${escapeXML(title)}</title>\n${opsToSVGBody(rec.ops, 'gfd')}\n</svg>`;

    /* ======================== A made-up photo to try it with ======================== */
    // kind 'square' (4.8.8 stars), 'tri' (3.6.3.6 stars) or 'rosette' (seven points). A tilted, turned pattern on a wall, seen from the side
    function gfdSample(kind) {
      const w = 1000, h = 750, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), rng = makeRng(11);
      const quad = [[170, 95], [845, 160], [800, 660], [120, 610]], H = gfdHomography([[0, 0], [100, 0], [100, 75], [0, 75]], quad), at = p => gfdMap(H, p);
      c.fillStyle = '#b9ab92'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = i % 2 ? 'rgba(80,60,40,0.10)' : 'rgba(255,250,235,0.14)'; c.fillRect(rng() * w, rng() * h, 3 + rng() * 40, 2 + rng() * 5); }
      const path = pts => { c.beginPath(); pts.forEach((p, i) => { const q = at(p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); };
      path([[0, 0], [100, 0], [100, 75], [0, 75]]); c.closePath(); c.fillStyle = '#efe4cb'; c.fill(); c.strokeStyle = '#4a3a28'; c.lineWidth = 5; c.stroke(); c.save(); c.clip();
      const turn = 7 * DEG, G = kind === 'rosette' ? { type: 'rosette', n: 7, o: [50, 37.5], a: [30 * Math.cos(turn), 30 * Math.sin(turn)] } : { type: kind, o: [48, 36], a: [19 * Math.cos(turn), 19 * Math.sin(turn)] };
      if (G.type !== 'rosette') G.b = gfdMul(G.a, kind === 'square' ? [0, 1] : gfdOmega);
      const S = kind === 'rosette' ? null : gfdShapes(G, kind === 'square' ? '4.8.8' : '3.6.3.6', { x0: -5, y0: -5, x1: 105, y1: 80 }, kind === 'square' ? 67.5 : 60);
      c.strokeStyle = '#1d4f6e'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round';
      if (S) S.stars.forEach(l => { path(l); c.stroke(); });
      else { const r = 30, tip = (k, q) => [50 + q * Math.cos(turn + k * TAU / 14), 37.5 + q * Math.sin(turn + k * TAU / 14)], star = []; for (let k = 0; k < 14; k++) star.push(tip(k, k % 2 ? r * 0.5 : r)); star.push(star[0]); path(star); c.fillStyle = '#c98a3a'; c.fill(); c.stroke(); const ring = []; for (let k = 0; k <= 72; k++) ring.push([50 + r * Math.cos(k * 5 * DEG), 37.5 + r * Math.sin(k * 5 * DEG)]); path(ring); c.stroke(); }
      c.restore(); return { canvas: cv, quad, ratio: 100 / 75, G };
    }

    /* ======================== The dialog ======================== */
    // stays while the app is open, never saved: the photo, the four corners and the marks (all in points of the photo)
    const GFD = { photo: null, name: '', step: 0, corners: null, straight: false, ratio: { shape: 'sides', w: 1, h: 1, around: 10 }, kind: 'repeat', tool: 'points', marks: [], rose: [], angle: [], back: [], fix: {}, G: null, made: null, set: null };
    const GFD_COLOURS = { red: ['#d3202f', '#1746b0'], blue: ['#1746b0', '#d3202f'], yellow: ['#ffd400', '#ff5a2a'], white: ['#ffffff', '#ffd400'], black: ['#111111', '#b3162a'] };
    const gfdTidy = v => { const near = [15, 18, 22.5, 30, 36, 45, 54, 60, 67.5, 72, 75, 80].find(x => Math.abs(x - v) < 1.6); return near || Math.round(v * 2) / 2; };
    function gfdMarks() { return GFD.kind === 'rosette' ? GFD.rose : GFD.marks; }
    // the picture that is marked: the straightened one, or the photo as it is. to: photo -> picture, from: the other way
    function gfdPicture() {
      const F = GFD.photo; if (!F) return null;
      if (!GFD.straight || !GFD.corners || !gfdConvex(GFD.corners)) return { canvas: F, w: F.width, h: F.height, to: p => p, from: p => p };
      const R = GFD.ratio, ratio = R.shape === 'square' ? 1 : R.shape === 'own' ? R.w / R.h : 0, id = JSON.stringify([GFD.corners, ratio, R.around]);
      if (GFD.made && GFD.made.id === id && GFD.made.photo === F) return GFD.made;
      const S = gfdStraight(GFD.corners, ratio, R.around, 1100); if (!S || S.w < 4 || S.h < 4) return { canvas: F, w: F.width, h: F.height, to: p => p, from: p => p };
      const cv = document.createElement('canvas'); cv.width = S.w; cv.height = S.h; const c = cv.getContext('2d'), out = c.createImageData(S.w, S.h);
      gfdWarp(F.getContext('2d').getImageData(0, 0, F.width, F.height), out, S.H); c.putImageData(out, 0, 0);
      return (GFD.made = { id, photo: F, canvas: cv, w: S.w, h: S.h, to: p => gfdMap(S.back, p), from: p => gfdMap(S.H, p) });
    }
    // the fits for the marks as they are now: { list: [{ id, name, G }], best } or { need: text }
    function gfdFits(pic) {
      if (GFD.kind === 'rosette') {
        const P = GFD.rose.map(pic.to); if (P.length < 3) return { need: 'Mark the centre first, then at least two equal tips.' };
        const all = gfdRosette(P[0], P.slice(1)); if (!all.length) return { need: 'Two marks lie on top of each other. Move or delete one.' };
        return { rose: all, best: 'n', n: all[0].n };
      }
      const P = GFD.marks.map(pic.to); if (P.length < 3) return { need: 'Mark at least three equal points that do not lie on one line.' };
      const S = gfdSuggest(P); if (!S.square && !S.tri && !S.free) return { need: 'The marks lie on one line, or on top of each other. Mark a point beside that line.' };
      return Object.assign(S, { best: S.kind });
    }
    function gfdOpen(canvasOrImage, name, w, h) {
      const k = Math.min(1, 1400 / Math.max(w, h)), cv = document.createElement('canvas'); cv.width = Math.max(2, Math.round(w * k)); cv.height = Math.max(2, Math.round(h * k)); cv.getContext('2d', { willReadFrequently: true }).drawImage(canvasOrImage, 0, 0, cv.width, cv.height);
      const x = cv.width, y = cv.height; Object.assign(GFD, { photo: cv, name, corners: [[x * 0.12, y * 0.12], [x * 0.88, y * 0.12], [x * 0.88, y * 0.88], [x * 0.12, y * 0.88]], straight: false, ratio: { shape: 'sides', w: 1, h: 1, around: 10 }, marks: [], rose: [], angle: [], back: [], fix: {}, made: null, tool: 'points', set: null });
    }
    // Opens the pattern that belongs to the grid. mm: the length of one repeat, or the radius of the rosette
    function gfdHandOn(G, look, angle, mm) {
      hideLibPage();                                                      // the button can be used while the library lies over the drawing
      if (G.type === 'rosette') {
        const at = PATTERNS.findIndex(p => p.id === 'islamic-rosette-' + G.n);
        if (at >= 0) { setStudioMode('guided'); selectPattern(at); if (angle >= 15 && angle <= 85) state.thetaOverride = Math.round(angle * 2) / 2; rebuildGeometry(); ctlSyncFixed(); updateHUD(); return 'plate'; }
        state.generators.activeId = 'kaleido-studio'; state.generators.stepIndex = 4; setStudioMode('generators'); gxSet('kaleido-studio', { mode: 'dihedral', n: G.n }); return 'kaleido';
      }
      const tiling = ISLAMIC.TILINGS[look] ? look : (G.type !== 'tri' ? '4.4.4.4' : look === 'grid' ? '3.3.3.3.3.3' : '6.6.6'), T = ISLAMIC.TILINGS[tiling].T1, edge = Math.max(5, Math.min(40, Math.round(2 * mm / Math.hypot(T.x, T.y)) / 2));
      state.generators.activeId = 'hankin'; state.generators.stepIndex = 4; setStudioMode('generators'); gxSet('hankin', Object.assign({ tiling, dual: false, edge, mx: 0, my: 0 }, angle >= 10 ? { angle: Math.min(85, Math.round(angle * 2) / 2) } : {})); return 'hankin';
    }

    function openGridDialog() {
      const T = I18N.T, el = (tag, text, css, cls) => { const node = document.createElement(tag); if (text) node.textContent = text; if (typeof css === 'number') node.style.marginTop = css + 'px'; else if (css && css[0] === '#') node.style.color = css; else if (css) node.style.cssText = css; if (cls) node.className = cls; return node; };
      const button = (text, title, fn, big) => { const b = el('button', text, '', 'brass-btn rounded text-xs ' + (big ? 'px-3 py-1.5' : 'px-2 py-0.5')); b.type = 'button'; if (title) b.title = title; b.addEventListener('click', fn); return b; };
      return atelierDialog('Find the grid in a photo', (body, close) => {
        const steps = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px;'), say = el('p', '', 'font-size:13px;line-height:1.45;'), main = el('div', '', 'display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;'), left = el('div', '', 'flex:3 1 22rem;min-width:0;'), side = el('div', '', 'flex:1 1 15rem;min-width:0;'); side.className = 'space-y-2';
        const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:20rem;border-radius:7px;background:#1b130c;cursor:crosshair;outline-offset:2px;'; cv.tabIndex = 0;
        left.appendChild(cv); main.append(left, side); body.append(steps, say, main);
        const c = cv.getContext('2d'); let pic = null, fit = null, view = { k: 1, x: 0, y: 0 }, held = null, chosen = -1, dpr = 1, panel = null, sync = () => {};
        const names = ['1 Photo', '2 Straighten', '3 Mark points', '4 Grid'];
        names.forEach((name, i) => { const b = button(name, '', () => go(i), true); b.dataset.step = i; steps.appendChild(b); });
        const list = () => (GFD.step === 1 ? GFD.corners : GFD.step === 2 ? (GFD.tool === 'angle' ? GFD.angle : gfdMarks()) : []);
        const keep = () => { GFD.back.push(JSON.stringify([GFD.corners, GFD.marks, GFD.rose, GFD.angle, GFD.fix])); if (GFD.back.length > 60) GFD.back.shift(); };
        const undo = () => { const was = GFD.back.pop(); if (!was) return; [GFD.corners, GFD.marks, GFD.rose, GFD.angle, GFD.fix] = JSON.parse(was); chosen = Math.min(chosen, list().length - 1); redo(); };

        /* ---------------- the picture ---------------- */
        const toView = p => { const q = GFD.step === 1 ? p : pic.to(p); return [view.x + q[0] * view.k, view.y + q[1] * view.k]; };
        const toPhoto = v => { const q = [(v[0] - view.x) / view.k, (v[1] - view.y) / view.k]; return GFD.step === 1 ? q : pic.from(q); };
        const inPhoto = p => { const m = 0.02 * Math.max(GFD.photo.width, GFD.photo.height); return p.every(Number.isFinite) && p[0] >= -m && p[1] >= -m && p[0] <= GFD.photo.width + m && p[1] <= GFD.photo.height + m; };
        const mark = (v, text, col, on) => { const r = (on ? 9 : 7) * dpr; c.lineWidth = 3.4 * dpr; c.strokeStyle = 'rgba(0,0,0,0.65)'; const cross = () => { c.beginPath(); c.arc(v[0], v[1], r, 0, TAU); c.moveTo(v[0] - r * 1.5, v[1]); c.lineTo(v[0] - r * 0.4, v[1]); c.moveTo(v[0] + r * 0.4, v[1]); c.lineTo(v[0] + r * 1.5, v[1]); c.moveTo(v[0], v[1] - r * 1.5); c.lineTo(v[0], v[1] - r * 0.4); c.moveTo(v[0], v[1] + r * 0.4); c.lineTo(v[0], v[1] + r * 1.5); c.stroke(); }; c.setLineDash([]); cross(); c.lineWidth = 1.6 * dpr; c.strokeStyle = col; cross(); if (text) { c.font = 'bold ' + `${12 * dpr}px Arial, Helvetica, sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 3 * dpr; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.strokeText(text, v[0] + r * 1.5, v[1] - r * 1.2); c.fillStyle = '#fff'; c.fillText(text, v[0] + r * 1.5, v[1] - r * 1.2); } };
        function overlay() { const S = GFD.set, G = GFD.G; if (!G || !S) return null; return { G: gfdMoved(G, GFD.fix), S }; }
        function paint() {
          dpr = Math.min(2.5, window.devicePixelRatio || 1); const F = GFD.photo, src = GFD.step === 1 || GFD.step === 0 ? F : pic && pic.canvas; if (GFD.step > 1 && !src) return;
          const wide = left.clientWidth || 560, tall = src ? Math.min(Math.max(220, wide * src.height / src.width), Math.max(260, (window.innerHeight || 800) * 0.62)) : 220; cv.style.height = Math.round(tall) + 'px';
          const W = cv.width = Math.round(wide * dpr), H = cv.height = Math.round(tall * dpr); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1b130c'; c.fillRect(0, 0, W, H);
          if (!src) { c.fillStyle = '#d9c69a'; c.font = `${14 * dpr}px Arial, Helvetica, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(T('Drop a photo here, or choose one below.'), W / 2, H / 2, W * 0.94); return; }
          const k = Math.min(W / src.width, H / src.height); view = { k, x: (W - src.width * k) / 2, y: (H - src.height * k) / 2 }; c.imageSmoothingQuality = 'high'; c.drawImage(src, view.x, view.y, src.width * k, src.height * k);
          if (GFD.step === 1) {
            const Q = GFD.corners.map(toView), ok = gfdConvex(GFD.corners); c.save(); c.fillStyle = 'rgba(20,12,6,0.45)'; c.beginPath(); c.rect(0, 0, W, H); Q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill('evenodd'); c.restore();
            c.strokeStyle = ok ? '#ffd400' : '#ff4030'; c.lineWidth = 2 * dpr; c.setLineDash([]); c.beginPath(); Q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.stroke();
            if (ok) { const Hq = gfdHomography([[0, 0], [1, 0], [1, 1], [0, 1]], Q); c.lineWidth = dpr; c.strokeStyle = 'rgba(255,212,0,0.6)'; c.beginPath(); [0.25, 0.5, 0.75].forEach(t => { [[[t, 0], [t, 1]], [[0, t], [1, t]]].forEach(l => { const a = gfdMap(Hq, l[0]), b = gfdMap(Hq, l[1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }); }); c.stroke(); }
            Q.forEach((p, i) => mark(p, String(i + 1), i === chosen ? '#ffffff' : '#ffd400', i === chosen));
          }
          if (GFD.step === 3) { const o = overlay(); if (o) { const col = GFD_COLOURS[o.S.colour]; c.save(); c.beginPath(); c.rect(view.x, view.y, src.width * k, src.height * k); c.clip(); c.globalAlpha = o.S.strong / 100; c.translate(view.x, view.y); c.scale(k, k); gfdInk(c, gfdShapes(o.G, o.S.look, { x0: 0, y0: 0, x1: src.width, y1: src.height }, o.S.angle), o.S.wide * dpr / k, col[0], col[1]); c.restore(); if (o.S.marks) gfdMarks().forEach(p => { const v = toView(p); c.strokeStyle = '#000'; c.lineWidth = 3 * dpr; c.beginPath(); c.arc(v[0], v[1], 5 * dpr, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.4 * dpr; c.stroke(); }); } }
          if (GFD.step === 2) {
            const on = GFD.tool === 'angle', L = gfdMarks(); L.forEach((p, i) => mark(toView(p), i ? String(i) : T('Centre'), !on && i === chosen ? '#ffffff' : i ? '#4fd1ff' : '#ff6a4d', !on && i === chosen));
            const A = GFD.angle.map(toView); if (A.length > 1) { c.strokeStyle = '#7dff6a'; c.lineWidth = 2 * dpr; c.setLineDash([]); c.beginPath(); c.moveTo(A[0][0], A[0][1]); c.lineTo(A[1][0], A[1][1]); if (A[2]) { c.moveTo(A[0][0], A[0][1]); c.lineTo(A[2][0], A[2][1]); } c.stroke(); } A.forEach((v, i) => mark(v, 'ABC'[i], on && i === chosen ? '#ffffff' : '#7dff6a', on && i === chosen));
          }
          if (held && held.v && GFD.step < 3) {                          // a magnifying glass, away from the finger
            const r = Math.min(62 * dpr, W * 0.2), v = held.v, x = v[0] < W / 2 ? W - r - 8 * dpr : r + 8 * dpr, y = r + 8 * dpr, q = [(v[0] - view.x) / k, (v[1] - view.y) / k], part = r / (3.5 * k);
            c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#1b130c'; c.fill(); c.clip(); c.drawImage(src, q[0] - part, q[1] - part, 2 * part, 2 * part, x - r, y - r, 2 * r, 2 * r); c.strokeStyle = '#ff3020'; c.lineWidth = 1.2 * dpr; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); c.restore(); c.strokeStyle = '#ffd98a'; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
          }
        }
        const where = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
        cv.addEventListener('pointerdown', e => {
          if (!GFD.photo || GFD.step === 0 || (e.button && e.button !== 0)) return; const v = where(e), L = list(); cv.focus({ preventScroll: true });
          if (GFD.step === 3) { if (!GFD.G) return; keep(); held = { from: v, dx: GFD.fix.dx || 0, dy: GFD.fix.dy || 0 }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* a made-up event */ } e.preventDefault(); return; }
          let at = -1, bd = 20 * dpr; L.forEach((p, i) => { const q = toView(p), d = Math.hypot(q[0] - v[0], q[1] - v[1]); if (d < bd) { bd = d; at = i; } });
          if (at < 0 && GFD.step === 1) return; const p = toPhoto(v); if (at < 0 && !inPhoto(p)) return;
          keep(); let grip = [0, 0]; if (at < 0) { if (GFD.tool === 'angle' && L.length >= 3) L.length = 0; if (L.length >= 60) return; L.push(p); at = L.length - 1; } else { const q = toView(L[at]); grip = [q[0] - v[0], q[1] - v[1]]; }
          chosen = at; held = { at, grip, v: [v[0] + grip[0], v[1] + grip[1]] }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* a made-up event */ } e.preventDefault(); paint();
        });
        cv.addEventListener('pointermove', e => {
          if (!held) return; const v = where(e);
          if (GFD.step === 3) { GFD.fix.dx = held.dx + (v[0] - held.from[0]) / view.k; GFD.fix.dy = held.dy + (v[1] - held.from[1]) / view.k; paint(); return; }
          held.v = [v[0] + held.grip[0], v[1] + held.grip[1]]; const p = toPhoto(held.v); if (inPhoto(p)) list()[held.at] = p; paint();
        });
        const drop = () => { if (!held) return; held = null; if (GFD.step === 3) sync(); if (GFD.step === 1) GFD.straight = true; redo(); };
        cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
        cv.addEventListener('keydown', e => {
          const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!GFD.photo || GFD.step === 0) return;
          if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopPropagation(); undo(); return; }
          if ((e.key === 'Delete' || e.key === 'Backspace') && GFD.step === 2 && chosen >= 0) { e.preventDefault(); e.stopPropagation(); remove(); return; }
          if (!way) return; e.preventDefault(); e.stopPropagation(); const s = (e.shiftKey ? 10 : 1) * dpr;
          if (GFD.step === 3) { if (!GFD.G) return; keep(); GFD.fix.dx = (GFD.fix.dx || 0) + way[0] * s / view.k; GFD.fix.dy = (GFD.fix.dy || 0) + way[1] * s / view.k; sync(); redo(); return; }
          const L = list(); if (chosen < 0 || !L[chosen]) return; keep(); const v = toView(L[chosen]), p = toPhoto([v[0] + way[0] * s, v[1] + way[1] * s]); if (inPhoto(p)) L[chosen] = p; if (GFD.step === 1) GFD.straight = true; redo();
        });
        const remove = () => { const L = list(); if (GFD.step !== 2 || !L[chosen]) return; keep(); L.splice(chosen, 1); chosen = Math.min(chosen, L.length - 1); redo(); };

        /* ---------------- opening a photo ---------------- */
        const load = file => {
          if (!file || !/^image\//.test(file.type)) { showToast('Choose a picture file, such as JPG or PNG.'); return; }
          const url = URL.createObjectURL(file), img = new Image(); img.onload = () => { URL.revokeObjectURL(url); if (!body.isConnected) return; gfdOpen(img, file.name, img.naturalWidth, img.naturalHeight); go(1); }; img.onerror = () => { URL.revokeObjectURL(url); showToast('This picture cannot be read here. Save it as JPG or PNG first.'); }; img.src = url;
        };
        body.addEventListener('dragover', e => e.preventDefault()); body.addEventListener('drop', e => { e.preventDefault(); load(e.dataTransfer && e.dataTransfer.files[0]); });
        const onPaste = e => { if (!body.isConnected) { document.removeEventListener('paste', onPaste); return; } const f = [...((e.clipboardData && e.clipboardData.files) || [])].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); load(f); } }; document.addEventListener('paste', onPaste);

        /* ---------------- the settings beside the picture ---------------- */
        const row = (...items) => { const r = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;'); r.append(...items); return r; };
        const tools = () => [button('Undo', 'Takes back the last change', undo), button('Clear the marks', 'Takes all marks away', () => { keep(); if (GFD.step === 2) list().length = 0; chosen = -1; redo(); })];
        const says = [
          'Choose a photo of a pattern. It stays on this computer: it is opened here and sent nowhere, and it is gone when you close or reload the app.',
          'Drag the four corners to something that is a true rectangle: a tile, a panel, a window, a door. If the photo was taken straight from the front, skip this step.',
          '', ''];
        const kinds = { square: 'Equal squares', tri: 'Equilateral triangles', hex: 'Regular hexagons', free: 'Slanted or long boxes' };
        function sidePanel() {
          side.innerHTML = ''; panel = null; while (left.children.length > 1) left.lastChild.remove();
          if (GFD.step === 0) {
            const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.className = 'hidden'; inp.addEventListener('change', () => load(inp.files[0]));
            side.append(inp, button('Open a photo…', 'JPG, PNG or another picture. It is not uploaded.', () => inp.click(), true), el('p', 'You can also drop a photo on this window or paste one.', 'font-size:12px;'), el('p', 'No photo at hand? Try a made-up one:', 'font-size:12px;margin-top:10px;'));
            side.append(row(...[['square', 'Stars on squares'], ['tri', 'Stars on triangles'], ['rosette', 'A star with a centre']].map(([kind, name]) => button(name, 'A drawing that looks like a photo taken from the side, of a sheet 4 wide and 3 high', () => { const S = gfdSample(kind); gfdOpen(S.canvas, 'example', S.canvas.width, S.canvas.height); Object.assign(GFD.ratio, { shape: 'own', w: 4, h: 3 }); GFD.kind = kind === 'rosette' ? 'rosette' : 'repeat'; go(1); }))));
            side.append(el('p', 'This tool does not recognise a pattern by itself. You mark the points, it does the arithmetic.', 'font-size:12px;color:#e2d3b2;margin-top:10px;'));
          } else if (GFD.step === 1) {
            panel = ctlPanel(side, [
              gS('shape', 'The rectangle is', 'sides', [['sides', 'As its sides look'], ['square', 'A square'], ['own', 'Of a size that I know']], { tip: 'Knowing the true shape makes the result better. From the side a square looks narrower than it is.' }),
              gR('w', 'True width', 1, 0.1, 100, 0.1, { on: P => P.shape === 'own', tip: 'Width and height in the same measure. Only their proportion counts.' }), gR('h', 'True height', 1, 0.1, 100, 0.1, { on: P => P.shape === 'own', tip: 'Width and height in the same measure. Only their proportion counts.' }),
              gR('around', 'Keep round the rectangle (%)', 10, 0, 100, 5, { tip: 'How much of the photo outside the four corners is kept in the straight picture.' })
            ], { get: () => GFD.ratio, set: o => { Object.assign(GFD.ratio, o); GFD.straight = true; redo(); } });
            side.append(row(button('Next corner', 'Chooses the next corner, to move it with the arrow keys', () => { chosen = (chosen + 1) % 4; cv.focus(); paint(); }), tools()[0]), el('p', 'Arrow keys move the chosen corner; with Shift in larger steps.', 'font-size:12px;'), row(button('Straighten', 'Makes the four corners a true rectangle', () => { if (!gfdConvex(GFD.corners)) { showToast('The sides cross. Put the corners in order: top left, top right, bottom right, bottom left.'); return; } GFD.straight = true; go(2); }, true), button('Skip: leave the photo as it is', 'For a photo taken straight from the front', () => { GFD.straight = false; go(2); }, true)));
          } else if (GFD.step === 2) {
            const pick = (name, now, opts, fn) => { const f = document.createElement('fieldset'); ['border', 'padding', 'margin'].forEach(k => { f.style[k] = '0'; }); const l = el('legend', name, 'font-size:12px;font-weight:700;color:#ffdd94;'); f.appendChild(l); opts.forEach(([v, text, tip]) => { const lab = el('label', '', 'display:flex;gap:7px;align-items:flex-start;font-size:12px;margin-top:3px;cursor:pointer;'), i = document.createElement('input'); i.type = 'radio'; i.name = 'gfd-' + name; i.checked = v === now; i.addEventListener('change', () => { fn(v); chosen = -1; sidePanel(); redo(); }); lab.title = tip; lab.append(i, el('span', text)); f.appendChild(lab); }); return f; };
            side.append(pick('Pattern', GFD.kind, [['repeat', 'It repeats in all directions', 'A wall or a floor with the same figure again and again'], ['rosette', 'It turns round one centre', 'A star, a rosette, a window']], v => { GFD.kind = v; GFD.tool = 'points'; }));
            side.append(pick('Now mark', GFD.tool, [['points', 'Equal points', 'The points that give the grid'], ['angle', 'The angle of a line (if you like)', 'For star patterns: the angle between an edge of the grid and a line of the star']], v => { GFD.tool = v; }));
            side.append(row(button('Add a point', 'Puts a point in the middle, to be moved with the arrow keys', () => { const L = list(); if (GFD.tool === 'angle' && L.length >= 3) return; keep(); L.push(toPhoto([cv.width / 2, cv.height / 2])); chosen = L.length - 1; cv.focus(); redo(); }), button('Next point', 'Chooses the next point, to move it with the arrow keys', () => { const L = list(); if (L.length) { chosen = (chosen + 1) % L.length; cv.focus(); paint(); } }), button('Delete point', 'Takes the chosen point away', remove), ...tools()));
            side.append(el('p', '', 'font-size:12px;line-height:1.45;'), button('Fit the grid', 'Works out the grid that fits your marks best', () => go(3), true)); panel = { note: side.children[side.children.length - 2] };
          } else gridPanel();
        }
        function markWords() {
          if (GFD.tool === 'angle') return 'Mark A where a line of the star leaves an edge of the grid, B further along that edge, and C further along the line.';
          return GFD.kind === 'rosette' ? 'Click the centre first, then equal tips: at least two, better all of them. Hold and drag to place a mark exactly.' : 'Click the middle of one figure, then the same place in its nearest neighbours: at least three marks, not on one line. More marks, also further away, make the grid better.';
        }
        function gridPanel() {
          fit = pic ? gfdFits(pic) : null; GFD.G = null; if (!fit || fit.need) { say.textContent = fit ? fit.need : ''; side.append(button('Back to the marks', '', () => go(2), true)); return; }
          const rose = GFD.kind === 'rosette', best = rose ? 'rosette' : fit.best, was = GFD.set, found = GFD.angle.length === 3 ? gfdAngle(...GFD.angle.map(pic.to)) : 0;
          const S = GFD.set = Object.assign({ kind: best, n: rose ? fit.n : 0, look: rose ? 'rays' : best === 'free' ? 'grid' : 'grid', angle: found ? gfdTidy(found) : 0, colour: 'red', strong: 90, wide: 1.6, marks: true, mm: rose ? 60 : 30 }, was || {});
          if (rose !== (S.kind === 'rosette')) Object.assign(S, { kind: best, n: fit.n || 0, look: rose ? 'rays' : 'grid', mm: rose ? 60 : 30 }); if (rose && !S.n) S.n = fit.n; if (found && !S.angle) S.angle = gfdTidy(found);
          const looks = () => (S.kind === 'rosette' ? [['rays', 'Circle and rays'], ['star', 'Circle, rays and star']] : S.kind === 'free' ? [['grid', 'The boxes']] : [['grid', S.kind === 'tri' ? 'The triangles' : 'The squares']].concat(S.kind === 'tri' ? [['hex', 'Hexagons round the marks']] : [], GFD_TILES[S.kind].map(k => [k, ISLAMIC.TILINGS[k].name])));
          const take = () => { GFD.G = S.kind === 'rosette' ? fit.rose.find(f => f.n === S.n) || fit.rose[0] : fit[S.kind] || fit[fit.best]; if (S.kind === 'rosette') S.n = GFD.G.n; };
          take(); const out = el('div', '', 'font-size:12px;line-height:1.5;'); out.setAttribute('role', 'status'); side.appendChild(out);
          const box = el('div'); box.className = 'space-y-2'; side.appendChild(box);
          const build = () => {
            box.innerHTML = ''; const fine = GFD.G.size; if (!looks().some(l => l[0] === S.look)) S.look = looks()[0][0];
            const Q = () => Object.assign({}, S, { n: String(S.n), side: 100 * (GFD.fix.dx || 0) / fine, down: 100 * (GFD.fix.dy || 0) / fine, turn: GFD.fix.turn || 0, size: GFD.fix.size || 100 });
            const nName = f => f.fits ? T('{1} points (it fits)', f.n) : T('{1} points', f.n);
            const top = rose ? gS('n', 'Number of points', String(S.n), fit.rose.slice().sort((f, g) => f.n - g.n).map(f => [String(f.n), nName(f)]), { tip: 'If 7 fits, 14 and 21 fit as well. The smallest number that fits is suggested.' }) : gS('kind', 'Kind of grid', S.kind, ['square', 'tri', 'free'].filter(k => fit[k]).map(k => [k, k === fit.best ? T('{1} (suggested)', T(kinds[k])) : T(kinds[k])]), { tip: 'The simplest grid that fits is suggested. Triangles and hexagons share one grid.' });
            const ctl = ctlPanel(box, [top, gS('look', 'Draw over the photo', S.look, looks(), { tip: 'What is laid over the photo. A tiling is one of several that have this grid; try which one belongs to the pattern.' }),
              gR('angle', 'Star lines at an angle of (°, 0 = none)', 0, 0, 85, 0.5, { on: P => !rose && P.look !== 'grid' && P.look !== 'hex', tip: 'Draws star lines from the middle of every edge of the tiling. Starts with the angle that you marked.' }),
              gR('side', 'Move to the side (%)', 0, -100, 100, 0.5, { tip: 'Slides the grid over the photo, in parts of one step. You can also drag it.' }), gR('down', 'Move down (%)', 0, -100, 100, 0.5, { tip: 'Slides the grid over the photo, in parts of one step. You can also drag it.' }),
              gR('turn', 'Turn (°)', 0, -45, 45, 0.1, { tip: 'Turns the grid a little, to correct it by eye.' }), gR('size', 'Size (%)', 100, 50, 200, 0.1, { tip: 'Makes the grid a little larger or smaller, to correct it by eye.' }),
              gR('mm', rose ? 'True radius (mm)' : 'True length of one step (mm)', rose ? 60 : 30, 5, 2000, 1, { tip: 'Measured on the real thing. It gives the error in mm and the size of the files. Any number will do if you do not know it.' }),
              gS('colour', 'Colour', 'red', [['red', 'Red'], ['blue', 'Blue'], ['yellow', 'Yellow'], ['white', 'White'], ['black', 'Black']], { adv: true, tip: 'The colour of the grid. Choose one that stands out from the photo.' }), gR('strong', 'Strength (%)', 90, 10, 100, 5, { adv: true, tip: 'Lower lets the photo show through the lines.' }), gR('wide', 'Thickness of the lines', 1.6, 0.5, 6, 0.1, { adv: true, tip: 'How thick the lines are on the screen.' }), gB('marks', 'Show my marks', true, { adv: true, tip: 'Small rings where you set the marks, to compare them with the grid.' })
            ], { get: Q, set: o => { o = Object.assign({}, o); const again = 'kind' in o || 'n' in o; if ('n' in o) o.n = +o.n; if ('side' in o) { GFD.fix.dx = o.side * fine / 100; delete o.side; } if ('down' in o) { GFD.fix.dy = o.down * fine / 100; delete o.down; } ['turn', 'size'].forEach(k => { if (k in o) { GFD.fix[k] = o[k]; delete o[k]; } }); Object.assign(S, o); if (again) { take(); setTimeout(() => { if (body.isConnected) { build(); redo(); } }, 0); } redo(); } });
            sync = ctl.sync;
          };
          build();
          const acts = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;'), now = () => gfdMoved(GFD.G, GFD.fix), name = () => String(GFD.name || 'photo').replace(/\.[a-z0-9]+$/i, '').replace(/[^\w-]+/g, '-').slice(0, 40) + '-' + 'grid', mmPer = () => S.mm / gfdLen(GFD.G.a) / ((GFD.fix.size || 100) / 100);
          acts.append(button('Open the pattern', 'Closes this window and opens the star pattern or the rosette with this grid and this angle', () => { if (S.kind === 'free') { showToast('No pattern in the app has such a grid. Save it as SVG or PDF instead.'); return; } const G = now(), at = S.angle || (found ? gfdTidy(found) : 0), r = gfdHandOn(G, S.look, at, S.mm); close(); showToast(r === 'hankin' ? 'Opened in the Hankin Playground.' : r === 'plate' ? 'Opened the star rosette with this number of points.' : 'Opened in the Kaleidoscope Studio.'); }, true));
          acts.append(button('SVG over the photo', 'The grid as lines, the same size and place as the straight picture', () => { const k = mmPer(), w = pic.w * k, h = pic.h * k, rec = gfdRecord(now(), S.look, S.angle, w, h, k, null, GFD_COLOURS[S.colour]); if (!rec.ops.length) { showToast('This grid is too fine to be drawn.'); return; } triggerBlobDownload(new Blob([gfdSVG(rec, w, h, T('Grid from a photo'))], { type: 'image/svg+xml' }), name() + '.svg'); showToast('Saved the grid as SVG.'); }, true));
          acts.append(button('PDF, one sheet', 'The grid in its true size, upright, on one sheet of your paper size', async () => {
            const paper = PAPERS[defaultPaper()], m = 10, w = paper.w - 2 * m, h = paper.h - 2 * m, G = now(), k = mmPer(), straight = Object.assign({}, G, { a: [gfdLen(G.a), 0] }); if (G.b) straight.b = gfdDiv(gfdMul(G.b, [gfdLen(G.a), 0]), G.a); if (S.kind === 'rosette') straight.a = [0, -gfdLen(G.a)];
            const S1 = gfdShapes(Object.assign({}, straight, { o: [paper.w / 2, paper.h / 2], a: straight.a.map(v => v * k), b: straight.b && straight.b.map(v => v * k) }), S.look, { x0: m, y0: m, x1: paper.w - m, y1: paper.h - m }, S.angle); if (S1.tooFine) { showToast('This grid is too fine to be drawn.'); return; }
            const page = new VectorRecorder(); page.scale(10, 10); page.save(); page.beginPath(); page.rect(m, m, w, h); page.clip(); gfdInk(page, S1, 0.2, ...GFD_COLOURS[S.colour]); page.restore();
            const gs = new Map(), layers = new Map(), content = opsToPDFContent(page.ops, MM_TO_PT / 10, paper.h * MM_TO_PT, gs, layers); triggerBlobDownload(await buildPDF([{ wPt: paper.w * MM_TO_PT, hPt: paper.h * MM_TO_PT, content }], gs, { title: T('Grid from a photo') }, layers), name() + '.pdf'); showToast('Saved the grid as PDF. Print it at 100 %.');
          }, true));
          acts.append(button('Picture with the grid', 'The straight photo with the grid on it, as PNG', () => { const o = document.createElement('canvas'); o.width = pic.w; o.height = pic.h; const x = o.getContext('2d'), col = GFD_COLOURS[S.colour]; x.drawImage(pic.canvas, 0, 0); x.globalAlpha = S.strong / 100; gfdInk(x, gfdShapes(now(), S.look, { x0: 0, y0: 0, x1: pic.w, y1: pic.h }, S.angle), S.wide * Math.max(1, pic.w / 700), col[0], col[1]); o.toBlob(b => { triggerBlobDownload(b, name() + '.png'); showToast('Saved the photo with its grid.'); }, 'image/png'); }, true));
          acts.append(button('Back to the best fit', 'Takes back all that was moved, turned or resized by hand', () => { keep(); GFD.fix = {}; build(); redo(); }), button('Undo', 'Takes back the last change', () => { undo(); build(); }));
          left.appendChild(acts); panel = { out, found };
        }
        function resultWords() {
          const G = GFD.G, S = GFD.set, out = panel && panel.out; if (!G || !out) return; out.innerHTML = '';
          const line = (text, col) => out.appendChild(el('div', text, col || '')), mm = S.mm / gfdLen(G.a) * G.rms, share = 100 * G.rms / G.size, now = gfdMoved(G, GFD.fix), lean = Math.atan2(now.a[1], now.a[0]) / DEG;
          if (S.kind === 'rosette') { const fits = G.fits; line(T('{1} points round the centre, one every {2}°.', G.n, +(360 / G.n).toFixed(3)), '#ffe2a0'); line(T(fits ? 'This grid fits your marks.' : 'It does not fit well. Check the marks, or choose another number.'), fits ? '#bfe3b4' : '#ffb4a2'); }
          else { const q = Math.min(...[0, 60, 90, 120, 180, -60, -90, -120, -180].map(v => Math.abs(lean - v))); line(T('Kind of grid: {1}.', T(kinds[S.kind])) + (S.kind === 'free' ? ' ' + T('Sides {1} : {2}, angle {3}°.', 1, (gfdLen(now.b) / gfdLen(now.a)).toFixed(3), gfdAngle([0, 0], now.a, now.b).toFixed(1)) : ''), '#ffe2a0'); if (q > 0.05 && S.kind !== 'free') line(T('It lies {1}° from upright or level.', q.toFixed(1))); line(T(G.rel < GFD_FIT ? 'This grid fits your marks.' : 'It does not fit well. Check the marks, or choose another kind of grid.'), G.rel < GFD_FIT ? '#bfe3b4' : '#ffb4a2'); }
          line(T('Mean error of your marks: {1} points of the picture, {2} % of one step, {3} mm.', G.rms.toFixed(1), share.toFixed(1), mm.toFixed(2)));
          const marks = gfdMarks().length; if (S.kind === 'free' && marks === 3) line(T('Three marks always fit such a grid. A fourth one tests it.'), '#ffd38a'); else if (marks < 5) line(T('With so few marks another grid may fit as well. More marks make it surer.'), '#ffd38a');
          if (panel.found) line(T('Angle that you marked: {1}°. Nearest usual angle: {2}°.', panel.found.toFixed(1), gfdTidy(panel.found)));
          const o = overlay(); if (o && gfdShapes(o.G, S.look, { x0: 0, y0: 0, x1: pic.w, y1: pic.h }, 0).tooFine) line(T('This grid is too fine to be drawn.'), '#ffb4a2');
        }
        // after every change
        function redo() {
          if (!body.isConnected) return; [...steps.children].forEach((b, i) => { b.classList.toggle('active', i === GFD.step); b.setAttribute('aria-current', i === GFD.step ? 'step' : 'false'); b.disabled = i > 0 && !GFD.photo; });
          if (GFD.step > 1) pic = gfdPicture();
          if (GFD.step < 2) say.textContent = says[GFD.step]; else if (GFD.step === 2) { say.textContent = markWords(); const L = gfdMarks(); if (panel && panel.note) panel.note.textContent = T('{1} marks.', L.length) + (GFD.angle.length === 3 ? ' ' + T('Marked angle: {1}°.', gfdAngle(...GFD.angle.map(pic.to)).toFixed(1)) : '') + ' ' + T('The arrow keys move the chosen mark, Delete takes it away.'); }
          else if (GFD.G) { say.textContent = 'The grid lies over the photo. Correct it by dragging or with the settings, and try which tiling belongs to it.'; resultWords(); }
          cv.style.touchAction = GFD.step ? 'none' : 'auto'; cv.setAttribute('aria-label', T(['The photo', 'The photo with four corners', 'The picture with your marks', 'The picture with the grid'][GFD.step])); paint();
        }
        function go(step) {
          if (step && !GFD.photo) step = 0; if (step !== 3 && GFD.step === 3) GFD.fix = Object.assign({}, GFD.fix); GFD.step = step; chosen = -1; held = null; pic = step > 1 ? gfdPicture() : null;
          if (step === 2) { GFD.set = null; GFD.fix = {}; } sidePanel(); redo();
        }
        go(GFD.photo ? GFD.step : 0);
        requestAnimationFrame(redo);
        if (window.ResizeObserver) { let last = 0; new ResizeObserver(() => { const w = left.clientWidth; if (Math.abs(w - last) > 1) { last = w; requestAnimationFrame(redo); } }).observe(left); }
      }, 68);
    }
    toolButton({ id: 'btn-gridfind', label: 'Find the grid', title: 'Open a photo of a pattern, mark equal points, and find the grid under it', modes: ['guided', 'practice', 'generators'], run: openGridDialog });
