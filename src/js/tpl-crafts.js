    /**
     * LEARN A CRAFT (878-902, after the language copies of tpl-lang.js), V8.2. Dave, 18 December 2026: "Add a one to two page sets of instructions with images teaching
     * someone how to do the most basic: knitting, crochet, finger knitting, etc. lists of what they need in the most basic or
     * even homemakeable of ways." and "add friendship bracelets in a few styles to that."
     * Every sheet: what you need, how to make or find it at home, numbered pictures with a line or two under each, a first
     * thing to make, and what to do when it goes wrong. Pictures are drawn in a box 60 wide and 40 high, centre (0, 0).
     * This file is the drawing kit and the page; the sheets themselves are in tpl-crafts2.js.
     */
    const CRAFTS = (() => {
      const CAT = 'Learn a craft';
      const INK = '#3b3b3b';
      const COL = { a: '#5b9bd5', b: '#f0934a', c: '#6fb97a', d: '#e2c044', wood: '#e8c48c', metal: '#c3ccd4', cloth: '#f6ead2', cloth2: '#dfeaf3', card: '#d2a772', arrow: '#c8372d', red: '#d9534f' };
      const BW = { a: '#ffffff', b: '#b4b4b4', c: '#dcdcdc', d: '#8c8c8c', wood: '#f2f2f2', metal: '#e6e6e6', cloth: '#fafafa', cloth2: '#ececec', card: '#dedede', arrow: '#000000', red: '#6a6a6a' };

      // ---- the hand model (V9.0; Dave, 21 December 2026: "check that every hand is anatomically accurate") ----
      // Bones with an adult's proportions (1 unit is about 4 mm), bent only at real joints. Hand coordinates: the first
      // finger's knuckle at (0, 0), a straight finger points to -x, the palm faces +y. L: the bones from the knuckle out
      // (for the thumb: from its root at the wrist); W: the width at each joint and at the tip; at: where the chain starts.
      const HB = {
        i: { L: [10.3, 6.0, 4.6], W: [4.4, 4.3, 4.1, 3.8], at: [0, 0] },
        m: { L: [11.2, 7.0, 4.8], W: [4.6, 4.5, 4.3, 3.9], at: [-0.6, 0.5] },
        r: { L: [10.5, 6.6, 4.6], W: [4.4, 4.2, 4.0, 3.7], at: [1.3, 1.4] },
        l: { L: [8.3, 4.8, 4.2], W: [3.9, 3.8, 3.6, 3.3], at: [3.1, 2.6] },
        t: { L: [10.4, 6.0, 4.6], W: [7.0, 4.7, 4.5, 4.2], at: [13.5, 8.0] }
      };
      const HD = Math.PI / 180, HSZ = 1.25;              // HSZ: hands are drawn this much larger, to suit the thick yarn and tools
      const hdir = a => [-Math.cos(a * HD), Math.sin(a * HD)];        // along a bone at angle a (0: straight, more: bent towards the palm)
      const hnorm = a => [Math.sin(a * HD), Math.cos(a * HD)];        // across that bone, towards its palm side
      const hrot = (p, a0) => [p[0] * Math.cos(a0 * HD) + p[1] * Math.sin(a0 * HD), -p[0] * Math.sin(a0 * HD) + p[1] * Math.cos(a0 * HD)];
      // a finger or the thumb: k (i, m, r, l, t), the hand's tilt a0, the bend at each joint, the start (default: its place in the hand)
      const hchain = (k, a0, flex, at, start) => {
        const b = HB[k], J = [at || hrot(b.at, a0)], A = []; let a = start == null ? a0 : start;
        b.L.forEach((l, i) => { a += flex[i]; A.push(a); const d = hdir(a); J.push([J[i][0] + d[0] * l, J[i][1] + d[1] * l]); });
        return { J, A, W: b.W, L: b.L };
      };
      // a point on bone i, t of the way out, on its palm side (side 1), its back (-1) or its middle (0)
      const halong = (c, i, t, side) => {
        const p = c.J[i], q = c.J[i + 1], w = c.W[i] + (c.W[i + 1] - c.W[i]) * t, n = hnorm(c.A[i]);
        return [p[0] + (q[0] - p[0]) * t + n[0] * w / 2 * side, p[1] + (q[1] - p[1]) * t + n[1] * w / 2 * side];
      };
      // the bends at two joints (vary: [[joint, lowest, highest], [joint, lowest, highest]]) that bring the side of the end bone,
      // near its tip, to the point aim
      const hreach = (k, a0, flex, vary, aim, side, at, start) => {
        let best = null; const f = flex.slice(), [u, v] = vary, n = HB[k].L.length - 1;
        for (let x1 = u[1]; x1 <= u[2]; x1 += 2) for (let x2 = v[1]; x2 <= v[2]; x2 += 2) {
          f[u[0]] = x1; f[v[0]] = x2; const c = hchain(k, a0, f, at, start);
          for (let t = 0.5; t < 1.001; t += 0.1) {
            const p = halong(c, n, t, side), e = Math.hypot(p[0] - aim[0], p[1] - aim[1]) + 0.0001 * (x1 * x1 + x2 * x2) + 0.4 * Math.abs(t - 0.75);
            if (!best || e < best.e) best = { e, f: f.slice() };
          }
        }
        return best.f;
      };
      // a chain cut into short pieces that taper, a little narrower between the joints so the knuckles show;
      // from: start that far along the first bone (the thumb's root is hidden in the palm)
      const hwid = (c, i, t) => (c.W[i] + (c.W[i + 1] - c.W[i]) * t) * (1 - 0.06 * Math.sin(Math.PI * t));
      const hparts = (c, from, closed) => {
        const L = [], Rt = [], n = c.L.length, f0 = from || 0;
        for (let i = 0; i < n; i++) for (let k = 0; k <= 5; k++) {
          if (k === 0 && i > 0) continue;
          const t = i === 0 ? f0 + (1 - f0) * k / 5 : k / 5, p = c.J[i], q = c.J[i + 1];
          // at a joint the outline turns half way between the two bones
          const ang = k === 0 && i > 0 ? (c.A[i - 1] + c.A[i]) / 2 : k === 5 && i < n - 1 ? (c.A[i] + c.A[i + 1]) / 2 : c.A[i];
          const nn = hnorm(ang), w = hwid(c, i, t) / 2, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t;
          L.push([x + nn[0] * w, y + nn[1] * w]); Rt.push([x - nn[0] * w, y - nn[1] * w]);
        }
        // a round fingertip, and a round knuckle at the root (none where the root is hidden)
        const cap = (o, a, r, from, to) => Array.from({ length: 7 }, (_, j) => { const u = (from + (to - from) * (j + 1) / 8) * HD; const d = hdir(a), nn = hnorm(a); return [o[0] + r * (d[0] * Math.cos(u) + nn[0] * Math.sin(u)), o[1] + r * (d[1] * Math.cos(u) + nn[1] * Math.sin(u))]; });
        const e = c.J[n], ra = c.A[0], r0 = hwid(c, 0, f0) / 2, o0 = [c.J[0][0] + (c.J[1][0] - c.J[0][0]) * f0, c.J[0][1] + (c.J[1][1] - c.J[0][1]) * f0];
        return [{ area: L.concat(cap(e, c.A[n - 1], c.W[n] / 2, 90, -90), Rt.reverse(), from && !closed ? [] : cap(o0, ra, r0, -90, -270)), open: !!from && !closed }];
      };
      // the thumb with the mound at its root: one closed outline from 0.35 along its root bone (Dave, 21 December 2026: "make
      // sure each hand/finger/thumb outline is complete")
      const hthumb = c => hparts(c, 0.04, true);
      // the palm's outline: the back of the hand, the first knuckle, the web of skin from A (first finger) to W (thumb), then
      // under the thumb along the mound at its root to the wrist
      const hpalm = (a0, I, T, A, W, web) => {
        const R = p => hrot(p, a0);
        return [R([120, -2.2]), R([70, -2.4]), R([24, -2.8]), R([12, -3.1]), R([4, -2.7]), R([0.6, -1.8]), I.J[0], A].concat(hcurve(A, web, W).slice(1),
          [T.J[1], halong(T, 0, 0.6, 0.9), halong(T, 0, 0.3, 1.05), halong(T, 0, 0.05, 1.1), R([24, 10.4]), R([34, 9.8]), R([70, 9.4]), R([120, 9.2])]);
      };
      // a quadratic curve from a to b, pulled towards c
      const hcurve = (a, c, b, n) => Array.from({ length: (n || 8) + 1 }, (_, i) => { const t = i / (n || 8), r = 1 - t; return [0, 1].map(j => r * r * a[j] + 2 * r * t * c[j] + t * t * b[j]); });

      // ---- the hand in 3D (V9.0; Dave, 21 December 2026: "view each hand - consider if it look anatomically correct and
      // possible"). A right hand: x towards the fingertips, y towards the thumb, z out of the back of the hand; 1 unit is
      // about 4 mm, the middle of the wrist at (0, 0, 0). k: the knuckle (for the thumb: its root joint near the wrist); s: how
      // far the finger turns towards the thumb; L: the bones from the knuckle out; R: the radius at each joint and at the tip.
      const H3 = {
        i: { k: [24, 6.3, 0.2], s: 3, L: [10.3, 6.0, 4.6], R: [2.25, 2.15, 2.05, 1.85] },
        m: { k: [24.6, 2.1, 0.5], s: 0, L: [11.2, 7.0, 4.8], R: [2.35, 2.25, 2.1, 1.9] },
        r: { k: [23.3, -2.2, 0.2], s: -3, L: [10.5, 6.6, 4.6], R: [2.2, 2.1, 2.0, 1.8] },
        l: { k: [21.1, -6.0, -0.4], s: -7, L: [8.3, 4.8, 4.2], R: [1.95, 1.85, 1.75, 1.6] },
        t: { k: [8, 5.2, -2.4], L: [11.2, 7.8, 6.0], R: [2.85, 2.45, 2.3, 2.05] }
      };
      const va = (a, b, k) => { const f = k == null ? 1 : k; return [a[0] + b[0] * f, a[1] + b[1] * f, a[2] + b[2] * f]; };
      const vd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const vn = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
      const vr = (v, u, deg) => { const c = Math.cos(deg * HD), sn = Math.sin(deg * HD); return va(va(v.map(x => x * c), vx(u, v), sn), u, vd(u, v) * (1 - c)); };
      // a finger: the bend at each of its three joints (more: towards the palm) and an extra turn towards the thumb.
      // J: the joints and the tip; D: each bone's direction; N: the way the back of each bone faces
      const h3f = (k, f, sp) => {
        const b = H3[k], a = (b.s + (sp || 0)) * HD; let d = [Math.cos(a), Math.sin(a), 0], n = [0, 0, 1];
        const J = [b.k], D = [], N = [];
        f.forEach((x, i) => { const ax = vn(vx(n, d)); d = vr(d, ax, x); n = vr(n, ax, x); D.push(d); N.push(n); J.push(va(J[i], d, b.L[i])); });
        return { J, D, N, R: b.R, L: b.L };
      };
      // the thumb: its root bone tilted a degrees out of the palm's plane and turned b towards the thumb side, rolled r about
      // itself, then bent f[0] and f[1] at its other two joints
      const h3t = p => {
        const b = H3.t, ca = Math.cos(p.a * HD), ref = [0, 0.85, 0.5]; let d = vn([Math.cos(p.b * HD) * ca, Math.sin(p.b * HD) * ca, -Math.sin(p.a * HD)]);
        let n = vr(vn(va(ref, d, -vd(ref, d))), d, p.r);
        const J = [b.k, va(b.k, d, b.L[0])], D = [d], N = [n];
        p.f.forEach((x, i) => { const ax = vn(vx(n, d)); d = vr(d, ax, x); n = vr(n, ax, x); D.push(d); N.push(n); J.push(va(J[i + 1], d, b.L[i + 1])); });
        return { J, D, N, R: b.R, L: b.L, p };
      };
      // a point on bone i of chain c, t of the way out: on its pad side (side 1), its back (-1) or its middle (0)
      const h3at = (c, i, t, side) => va(va(c.J[i], c.D[i], c.L[i] * t), c.N[i], -(c.R[i] + (c.R[i + 1] - c.R[i]) * t) * (side || 0));
      // the thumb whose pad (on its last bone) comes to the point aim, facing the way face points (and, given along, its last
      // bone pointing that way)
      const h3reach = (aim, face, p0, along) => {
        const lim = { a: [0, 85], b: [-15, 75], r: [-100, 100], f0: [-10, 60], f1: [-20, 80] }, key = Object.keys(lim);
        let x = Object.assign({ a: 35, b: 35, r: 20, f0: 10, f1: 15 }, p0 || {});
        const mk = q => h3t({ a: q.a, b: q.b, r: q.r, f: [q.f0, q.f1] });
        const cost = q => { const T = mk(q), pp = h3at(T, 2, 0.6, 1), pn = T.N[2].map(v => -v);
          return Math.hypot(pp[0] - aim[0], pp[1] - aim[1], pp[2] - aim[2]) ** 2 + (face ? 10 * (1 - vd(pn, face)) : 0) + (along ? 8 * (1 - vd(T.D[2], along)) : 0) + 0.0004 * (q.f0 * q.f0 + q.f1 * q.f1 + (q.r - 20) ** 2); };
        let best = cost(x);
        for (let st = 16; st >= 0.5; st /= 2) for (let it = 0; it < 40; it++) {
          let moved = false;
          key.forEach(k => [st, -st].forEach(dv => { const y = Object.assign({}, x); y[k] = Math.max(lim[k][0], Math.min(lim[k][1], y[k] + dv)); const c = cost(y); if (c < best - 1e-9) { best = c; x = y; moved = true; } }));
          if (!moved) break;
        }
        return mk(x);
      };
      const h3wrap = (k, c, d, tr, sp) => {
        const dl = p => { const w = va(p, c, -1); return Math.hypot(...va(w, d, -vd(w, d))); }; let best = null;
        for (let a = 0; a <= 90; a += 3) for (let b = 0; b <= 110; b += 3) {
          const f = h3f(k, [a, b, b * 0.6], sp), R = f.R, e = (p, r) => (dl(p) - r - tr) ** 2, pen = (p, r) => Math.max(0, r + tr - dl(p)) ** 2 * 20;
          const v = e(h3at(f, 0, 0.8, 0), R[1]) + e(h3at(f, 1, 0.5, 0), R[1]) + pen(f.J[3], R[3]) + pen(h3at(f, 2, 0.5, 0), R[2]) + 0.0002 * (a * a + b * b);
          if (!best || v < best.v) best = { v, f };
        }
        return best.f;
      };
      // the 2D outline of a bone with round ends (radius r1 at a, r2 at b); open: no round end at a (its edge lines stop there)
      const h3cap = (a, r1, b, r2, open) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        if (L <= Math.abs(r1 - r2) + 0.05) { const c = r1 > r2 ? a : b, r = Math.max(r1, r2), o = Array.from({ length: 24 }, (_, i) => [c[0] + r * Math.cos(i * Math.PI / 12), c[1] + r * Math.sin(i * Math.PI / 12)]); return { fill: o, line: o, closed: true }; }
        const ux = dx / L, uy = dy / L, ph = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / L)));
        const at = (c, r, t) => [c[0] + r * (ux * Math.cos(t) - uy * Math.sin(t)), c[1] + r * (uy * Math.cos(t) + ux * Math.sin(t))];
        const side = [at(a, r1, ph)].concat(Array.from({ length: 13 }, (_, k) => at(b, r2, ph - 2 * ph * k / 12)), [at(a, r1, -ph)]);
        if (open) return { fill: side, line: side, closed: false };
        const o = side.concat(Array.from({ length: 11 }, (_, k) => at(a, r1, -ph - (2 * Math.PI - 2 * ph) * (k + 1) / 12)));
        return { fill: o, line: o, closed: true };
      };
      const h3hull = pts => {
        const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
        p.forEach(q => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
        p.slice().reverse().forEach(q => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
        return lo.slice(0, -1).concat(up.slice(0, -1));
      };
      // the hand (fingers F = { i, m, r, l }, thumb T) seen from the direction eye, with up pointing up: its parts in 2D
      // (x to the right, y down), far to near. Each part: k (i, m, r, l, t, or p for the palm with the wrist and the mound at
      // the thumb's root), outline pieces, nails and creases
      const h3view = (F, T, eye, up) => {
        const E = vn(eye), U = vn(va(up, E, -vd(up, E))), Rt = vx(U, E), P = p => [vd(p, Rt), -vd(p, U)], Z = p => vd(p, E);
        const circ = (c, r) => { const q = P(c); return Array.from({ length: 20 }, (_, i) => [q[0] + r * Math.cos(i * Math.PI / 10), q[1] + r * Math.sin(i * Math.PI / 10)]); };
        const ring = (c, ay, az) => Array.from({ length: 24 }, (_, i) => P(va(c, [0, ay * Math.cos(i * Math.PI / 12), az * Math.sin(i * Math.PI / 12)])));
        // a nail: a piece of the back of the last bone and the tip, as much of it as faces the viewer
        const nail = c => {
          const p = c.J[2], d = c.D[2], n = c.N[2], l = vx(d, n), L = c.L[2], r0 = c.R[2], r1 = c.R[3], A = vd(n, E), B = vd(l, E);
          if (Math.hypot(A, B) < 0.15) return null;
          const t0 = Math.atan2(B, A) / HD, lo = Math.max(-50, t0 - 84), hi = Math.min(50, t0 + 84); if (hi - lo < 12) return null;
          const at = (sv, th) => { const S = 0.46 + sv * 0.74, rad = va(n.map(v => v * Math.cos(th * HD)), l, Math.sin(th * HD));
            if (S <= 1) return P(va(va(p, d, S * L), rad, (r0 + (r1 - r0) * S) * 1.01));
            const b = (S - 1) * L / r1; return P(va(va(va(p, d, L), rad, r1 * 1.01 * Math.cos(b)), d, r1 * Math.sin(b))); };
          const e = th => (th / 50) ** 2, s0 = th => 0.3 * e(th), s1 = th => 1 - 0.32 * e(th), q = [], N = 10;
          for (let i = 0; i <= N; i++) { const th = lo + (hi - lo) * i / N; q.push(at(s0(th), th)); }
          for (let i = 1; i < N; i++) q.push(at(s0(hi) + (s1(hi) - s0(hi)) * i / N, hi));
          for (let i = 0; i <= N; i++) { const th = hi - (hi - lo) * i / N; q.push(at(s1(th), th)); }
          for (let i = 1; i < N; i++) q.push(at(s1(lo) - (s1(lo) - s0(lo)) * i / N, lo));
          return q;
        };
        // the crease across the pad side of joint j, as much of it as faces the viewer
        const crease = (c, j) => {
          const n = vn(va(c.N[j - 1], c.N[j])), d = vn(va(c.D[j - 1], c.D[j])), l = vx(d, n), q = []; if (vd(n, E) > -0.25) return null;
          for (let th = 140; th <= 220; th += 5) { const rad = va(n.map(v => v * Math.cos(th * HD)), l, Math.sin(th * HD)); if (vd(rad, E) > 0.12) q.push(P(va(c.J[j], rad, c.R[j] * 1.01))); else if (q.length) break; }
          return q.length > 2 ? q : null;
        };
        const fg = (c, k, from) => {
          const parts = []; for (let b = from; b < 3; b++) parts.push(h3cap(P(c.J[b]), c.R[b], P(c.J[b + 1]), c.R[b + 1], b === from));
          return { k, c, parts, nails: [nail(c)].filter(Boolean), lines: [1, 2].filter(j => j > from).map(j => crease(c, j)).filter(Boolean), z: c.J.slice(from).reduce((a, q) => a + Z(q), 0) / (4 - from) };
        };
        // the palm, the wrist, the mound at the thumb's root and the web of skin between the first finger and the thumb
        const ti = T.J[1], md = va(T.J[0], T.J[1]).map(v => v / 2), pad = T.N[0].map(v => -v), I = F.i;
        const palm = h3hull([].concat(ring([0, 0, -0.6], 6.2, 3.4), ring([10, 0.3, -1], 8.6, 3.5), ring([18.5, 0.2, -0.8], 9.4, 2.8), circ([9, -5.4, -1.6], 3.3), ...['i', 'm', 'r', 'l'].map(k => circ(F[k].J[0], F[k].R[0] - 0.25))));
        const then = h3hull([].concat(circ(va(T.J[0], [0, 0, -0.4]), 3.3), circ(va(md, pad, 1.1), 3.3), circ(ti, T.R[1] + 0.15), circ([11, 2.5, -1.4], 3.3)));
        const arm = h3hull(ring([0, 0, -0.6], 6.2, 3.4).concat(ring([-70, 0, -0.8], 7.6, 5)));
        const side = (c, i, t, to) => { const p = va(c.J[i], c.D[i], c.L[i] * t), w = va(to, p, -1), u = vn(va(w, c.D[i], -vd(w, c.D[i]))); return va(p, u, c.R[i] + (c.R[i + 1] - c.R[i]) * t); };
        const wi = side(I, 0, 0.34, ti), wt = side(T, 1, 0.4, I.J[0]), half = (a, b) => [0, 1, 2].map(j => (a[j] + b[j]) / 2), cm = half(wi, wt), cn = half(I.J[0], ti), ctl = va(cm, va(cn, cm, -1), 0.4);
        const web = Array.from({ length: 11 }, (_, i) => { const t = i / 10, r = 1 - t; return P([0, 1, 2].map(j => r * r * wi[j] + 2 * r * t * ctl[j] + t * t * wt[j])); });
        const webs = [['i', 'm'], ['m', 'r'], ['r', 'l']].map(([a, b]) => ({ fill: [P(F[a].J[0]), P(side(F[a], 0, 0.28, F[b].J[1])), P(side(F[b], 0, 0.28, F[a].J[1])), P(F[b].J[0])], line: [], closed: false }));
        const inside = (poly, p) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
        const out = p => !inside(palm, p) && !inside(arm, p), thenLines = []; let run = [];
        then.forEach((p, i) => { const q = then[(i + 1) % then.length], dense = [0, 0.25, 0.5, 0.75].map(t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
          dense.forEach(r => { if (out(r)) run.push(r); else { if (run.length > 1) thenLines.push(run); run = []; } }); });
        if (run.length > 1) { if (thenLines.length && out(then[0])) thenLines[0] = run.concat(thenLines[0]); else thenLines.push(run); }
        const pal = { k: 'p', parts: [palm, arm].map(o => ({ fill: o, line: o, closed: true })).concat(webs, [{ fill: web.concat([P(ti), P(I.J[0])]), line: web, closed: false }]), nails: [], lines: [], z: Z([12, 0, -1]) };
        const tg = fg(T, 't', 1); tg.parts.unshift({ fill: then, line: [], closed: false }, ...thenLines.map(l => ({ fill: [], line: l, closed: false })));
        // skin behind everything between the palm and the curled fingers, so no gap shows through the hand
        const fist = { k: 'f', parts: ['m', 'r', 'l'].map(k => ({ fill: h3hull([].concat(...F[k].J.map((q, j) => circ(q, F[k].R[j] * 0.9)), circ(va(F[k].J[0], [-6, 0, -2.6]), 2))), line: [], closed: true })).concat(['i', 'm', 'r', 'l'].map(k => { const c = F[k]; return { fill: h3hull([].concat(circ(c.J[0], c.R[0] * 0.95), circ(va(c.J[0], c.D[0], c.L[0] * 0.4), c.R[1] * 0.95), circ(va(c.J[0], [-3.5, 0, -1.6]), c.R[0]))), line: [], closed: true }; })), nails: [], lines: [], z: -1e9 };
        const groups = [fist, pal, fg(F.i, 'i', 0), fg(F.m, 'm', 0), fg(F.r, 'r', 0), fg(F.l, 'l', 0), tg].sort((a, b) => a.z - b.z);
        return { groups, P, Z, E, F, T };
      };

      // ---- the picture kit: everything in picture units, turned into mm by (cx, cy, s) ----
      function kit(g, P, cx, cy, s, ls) {
        ls = ls || s;                                                // the size of labels: a wider view keeps them easy to read
        const C = Object.assign({}, P.look === 'bw' ? BW : COL, { skin: P.look === 'bw' ? '#ffffff' : P.skin });
        const X = x => cx + x * s, Y = y => cy + y * s, pt = p => [X(p[0]), Y(p[1])];
        const st = (c, w, cap) => ({ c, w: w * s, abs: true, cap: cap || 'butt', join: 'round' });
        // a smooth line through the points
        function smooth(p) {
          if (p.length < 3) return p;
          const out = [];
          for (let i = 0; i < p.length - 1; i++) {
            const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
            for (let k = 0; k < 10; k++) {
              const t = k / 10, t2 = t * t, t3 = t2 * t;
              out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
            }
          }
          out.push(p[p.length - 1]);
          return out;
        }
        const K = {
          g, C, s, X, Y,
          // thick line with a dark edge: yarn, string, a rod, a finger
          tube(pts, col, w, cap) { const q = pts.map(pt); g.poly(q, st(INK, w + 0.8, cap)); g.poly(q, st(col, w, cap)); },
          // yarn through the points; from/to (point numbers) draw only a part of the same curve, so that part can pass over or under
          yarn(p, o) {
            o = o || {};
            let q = smooth(p);
            if (o.from != null || o.to != null) q = q.slice(Math.round((o.from || 0) * 10), Math.round((o.to != null ? o.to : p.length - 1) * 10) + 1);
            K.tube(q, o.c || C.a, o.w || 2, o.cap);
          },
          thread(p, o) { o = o || {}; g.poly(smooth(p).map(pt), st(o.c || C.red, o.w || 0.9, 'round')); },
          line(p, o) { o = o || {}; g.poly((o.smooth ? smooth(p) : p).map(pt), Object.assign(st(o.c || INK, o.w || 0.4, 'round'), o.dash ? { dash: o.dash.map(v => v * s) } : {})); },
          area(p, fill, o) { o = o || {}; g.poly((o.smooth ? smooth(p.concat([p[0]])) : p).map(pt), o.none ? null : st(o.c || INK, o.w || 0.4), true, fill); },
          box(x, y, w, h, fill, o) { K.area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, o); },
          circ(x, y, r, fill, o) { g.circle(X(x), Y(y), r * s, st((o && o.c) || INK, (o && o.w) || 0.4), fill); },
          oval(x, y, rx, ry, fill, o) { g.ellipse(X(x), Y(y), rx * s, ry * s, (o && o.rot) || 0, st((o && o.c) || INK, (o && o.w) || 0.4), fill); },
          arrow(p, o) {
            o = o || {};
            const q = smooth(p), n = q.length, e = q[n - 1], f = q[Math.max(0, n - (p.length > 2 ? 4 : 2))], a = Math.atan2(e[1] - f[1], e[0] - f[0]), L = o.size || 3, c = o.c || C.arrow;
            const back = [e[0] - L * 0.7 * Math.cos(a), e[1] - L * 0.7 * Math.sin(a)], cut = q.filter(v => Math.hypot(v[0] - e[0], v[1] - e[1]) > L * 0.7).concat([back]);
            g.poly(cut.map(pt), st('#ffffff', 1.9)); g.poly(cut.map(pt), st(c, 0.8));
            g.poly([e, [e[0] - L * Math.cos(a - 0.45), e[1] - L * Math.sin(a - 0.45)], [e[0] - L * Math.cos(a + 0.45), e[1] - L * Math.sin(a + 0.45)]].map(pt), null, true, c);
          },
          label(t, x, y, o) { o = o || {}; g.text(t, X(x), Y(y), { size: (o.size || 2.9) * ls, align: o.align || 'center', c: o.c || INK, bold: o.bold !== false, halo: '#ffffff' }); },
          num(n, x, y) { g.circle(X(x), Y(y), 2.2 * ls, st(INK, 0.35), '#ffffff'); g.text(I18N.mark(String(n)), X(x), Y(y), { size: 2.8 * ls, align: 'center', base: 'middle', bold: true, c: INK }); },
          // a knitting needle from its end (x1, y1) to its point (x2, y2); from/to 0..1 draw part of it, to pass over or under
          needle(x1, y1, x2, y2, o) {
            o = o || {}; const w = o.w || 2.8, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, tip = 7, a = (o.from || 0) * L, b = (o.to != null ? o.to : 1) * L;
            const at = (d, n) => [x1 + ux * d - uy * n, y1 + uy * d + ux * n], h = w / 2;
            const side = q => g.poly(q.map(pt), st(INK, 0.4));
            const hw = d => d <= L - tip ? h : d >= L - 1 ? 0.5 * Math.max(0, L - d) : 0.5 + (h - 0.5) * (L - 1 - d) / (tip - 1), ds = [a].concat([L - tip, L - 1].filter(d => d > a && d < b), [b]);
            const poly = ds.map(d => at(d, hw(d))).concat(ds.slice().reverse().map(d => at(d, -hw(d)))), half = ds.length;
            g.poly(poly.map(pt), null, true, o.c || C.wood);
            side(poly.slice(0, half)); side(poly.slice(half));
            if (o.knob) K.circ(x1, y1, 2.5, C.b);
          },
          // a crochet hook: its head at (x, y), its shaft running at angle deg; the throat faces down. from: only the shaft past that length
          hook(x, y, deg, len, o) {
            o = o || {}; const ca = Math.cos(deg * DEG), sa = Math.sin(deg * DEG), m = q => [x + q[0] * ca - q[1] * sa, y + q[0] * sa + q[1] * ca];
            const top = [[0, 0.3], [0.6, -0.9], [2.4, -1.5], [6, -1.6], [len, -1.6]], bot = [[len, 1.6], [10.5, 1.6], [8, 0.9], [6, -0.1], [4.9, 0.1], [4.4, 1.9], [2, 1.7], [0.5, 1.2]];
            if (o.from) { const b = o.to || len; K.area([m([o.from, -1.6]), m([b, -1.6]), m([b, 1.6]), m([o.from, 1.6])], o.c || C.metal, { none: true }); K.line([m([o.from, -1.6]), m([b, -1.6])]); K.line([m([o.from, 1.6]), m([b, 1.6])]); } else K.area(top.concat(bot).map(m), o.c || C.metal);
          },
          // a loop round a level rod at height y: its back half, then (after the rod) its front half.
          // k = how wide; tail = points before the back leg, lead = points after the front leg
          loopPts(x, y, h, o) { const k = o.k || 1; return (o.tail || [[x - 2 * k, y + h]]).concat([[x - 2.6 * k, y + 2], [x - 1.5 * k, y - 2.4], [x, y - 3.3], [x + 1.5 * k, y - 2.4], [x + 2.6 * k, y + 2]], o.lead || [[x + 2 * k, y + h]]); },
          loopBack(x, y, h, o) { o = o || {}; const p = K.loopPts(x, y, h, o), m = (o.tail || [0]).length + 2; K.yarn(p, Object.assign({}, o, { to: m + 0.3 })); },
          loopFront(x, y, h, o) { o = o || {}; const p = K.loopPts(x, y, h, o), m = (o.tail || [0]).length + 2; K.yarn(p, Object.assign({}, o, { from: m - 0.2 })); },
          // a row of cast-on loops on a level rod, made of one piece of yarn; mid() draws the rod
          castOn(xs, y, mid, tail, lead, o) {
            const p = tail.slice(), f = [];
            xs.forEach((x, i) => { p.push([x - 1.7, y + 4.6], [x - 2.1, y + 1], [x, y - 3.2]); f.push(p.length - 1); p.push([x + 2.1, y + 1], [x + 1.7, y + 4.6]); if (i < xs.length - 1) p.push([(x + xs[i + 1]) / 2, y + 6.4]); });
            const q = p.concat(lead); K.yarn(q, o); mid(); f.forEach(i => K.yarn(q, Object.assign({}, o, { from: i - 0.3, to: i + 1.8 })));
          },
          // a thumb or finger pointing up, its tip at (x, y), cut off at the foot of the picture
          digit(x, y, w) {
            const q = [], r = w / 2; for (let i = 0; i <= 16; i++) { const t = Math.PI + Math.PI * i / 16; q.push([x + r * Math.cos(t), y + r + r * Math.sin(t)]); }
            const e = [[x - r, 20]].concat(q, [[x + r, 20]]); K.area(e, C.skin, { none: true }); K.line(e, { w: 0.45 });
            K.area([[x - r * 0.62, y + r * 0.95], [x - r * 0.5, y + r * 0.4], [x, y + r * 0.22], [x + r * 0.5, y + r * 0.4], [x + r * 0.62, y + r * 0.95], [x + r * 0.5, y + r * 1.7], [x, y + r * 1.85], [x - r * 0.5, y + r * 1.7]], '#ffffff', { smooth: true, w: 0.3 });
          },
          // a piece of plain knitting
          knitFab(x, y, w, h, c) {
            K.box(x, y, w, h, c || C.a);
            const seg = [];
            for (let r = 0, yy = y + 1.6; yy < y + h - 0.4; yy += 2.2, r++) for (let xx = x + 1 + (r % 2) * 1.3; xx < x + w - 1.5; xx += 2.6) seg.push([X(xx), Y(yy), X(xx + 1.3), Y(yy)]);
            g.lines(seg, st(INK, 0.35, 'round'));
          },
          // a crochet chain lying along a row: n V shapes from (x, y) to the right, each d long
          chain(x, y, n, d, o) {
            const c = (o && o.c) || C.a;
            // the last one is closed at the right, as a real loop is
            for (let i = 0; i < n; i++) { const q = x + i * d; if (i === n - 1 && !(o && o.open)) { K.yarn([[q, y], [q + d * 0.6, y - 1.7], [q + d * 1.1, y - 1.8], [q + d * 1.1 + 1.5, y], [q + d * 1.1, y + 1.8], [q + d * 0.6, y + 1.7], [q, y]], { c, w: 1.5, cap: 'round' }); continue; } [1, -1].forEach(f => K.yarn([[q + d * 1.25, y + 1.9 * f], [q + d * 0.6, y + 1.7 * f], [q, y]], { c, w: 1.5, cap: 'round' })); }
          },
          // a row of n single crochet stitches from (x, y), each d wide and h high
          scRow(x, y, n, d, h, o) {
            const w = (o && o.w) || 1.5;
            for (let i = 0; i < n; i++) { const q = x + i * d; K.yarn([[q + d * 0.16, y + h], [q + d * 0.3, y + h * 0.5], [q + d * 0.62, y + h * 0.1]], { w, cap: 'round' }); K.yarn([[q + d * 0.84, y + h], [q + d * 0.7, y + h * 0.5], [q + d * 0.38, y + h * 0.1]], { w, cap: 'round' }); }
          },
          // the smooth side of knitting: columns of V shapes
          knitV(x, y, cols, rows, d, c) {
            for (let r = rows - 1; r >= 0; r--) for (let i = 0; i < cols; i++) { const q = x + i * d, t = y + r * d * 0.86, w = d * 0.36; [0, 1].forEach(m => K.tube([[q + d * (m ? 0.92 : 0.08), t], [q + d * 0.5, t + d * 0.95]], c || C.a, w, 'round')); }
          },
          // a left hand, palm towards you, fingers up: thumb on the left
          FX: [-9.6, -3.2, 3.2, 9.4], FT: [-14, -17.5, -15.5, -9.5],
          hand() { g.clip(X(-30), Y(-21), 60 * s, 41 * s, () => K.handIn()); },
          handIn() {
            const w = 5.2, parts = K.FX.map((x, i) => [[[x, 8], [x, K.FT[i]]], w]);
            parts.push([[[-7, 15], [-14, 8], [-18.5, 1]], 5.4], [[[-9, 10], [-9, 16], [9, 16], [9, 10], [-9, 10]], 6], [[[-5, 16], [-5, 22]], 8], [[[5, 16], [5, 22]], 8]);
            parts.forEach(p => g.poly(p[0].map(pt), st(INK, p[1] + 0.8, 'round')));
            g.poly([[-9, 8], [9, 8], [9, 20], [-9, 20]].map(pt), null, true, C.skin);
            parts.forEach(p => g.poly(p[0].map(pt), st(C.skin, p[1], 'round')));
            K.line([[-6, 9], [-9, 13], [-8, 18]], { smooth: true, w: 0.3 }); K.line([[8, 9.5], [0, 11], [-4, 9.5]], { smooth: true, w: 0.3 });
          },
          finger(i, y0, y1) { K.tube([[K.FX[i], y0], [K.FX[i], y1]], C.skin, 5.2); },
          // yarn woven across the four fingers and back: in front of fingers 0 and 2 going, 1 and 3 coming back
          weave(y, c, o) {
            o = o || {};
            const go = [[-16, y + 3.5], [-12, y + 1], [-9.6, y + 0.4], [-3.2, y + 0.4], [3.2, y + 0.4], [9.4, y + 0.4], [13, y - 0.2]], back = [[12.2, y + 0.3], [13.6, y - 1], [12.6, y - 2.4], [9.4, y - 2.6], [3.2, y - 2.6], [-3.2, y - 2.6], [-9.6, y - 2.6], [-14, y - 2.2], [-20, y - 5]];
            K.yarn(go, { c, w: 1.7 }); [1, 3].forEach(i => K.finger(i, y - 1.1, y + 2.2));
            if (!o.half) { K.yarn(back, { c, w: 1.7 }); [0, 2].forEach(i => K.finger(i, y - 4.2, y - 0.9)); }
          },
          // a sewing needle, eye at (x1, y1), point at (x2, y2)
          pin(x1, y1, x2, y2, o) {
            o = o || {}; const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, at = (d, n) => [x1 + ux * d - uy * n, y1 + uy * d + ux * n], w = o.w || 0.9;
            K.area([at(0, -0.6 * w), at(0, 0.6 * w), at(1.5, w), at(L * 0.6, w * 0.8), at(L, 0), at(L * 0.6, -w * 0.8), at(1.5, -w)], C.metal, { w: 0.35 });
            K.line([at(1.2, 0), at(3.4, 0)], { w: 0.5 });
          },
          scissors(x, y, deg, k) {
            const ca = Math.cos(deg * DEG), sa = Math.sin(deg * DEG), m = q => [x + (q[0] * ca - q[1] * sa) * k, y + (q[0] * sa + q[1] * ca) * k];
            [1, -1].forEach(f => { K.area([[-1.5, 0.6 * f], [0.6, -1.6 * f], [14, -4.4 * f], [2.6, 1.1 * f]].map(m), C.metal); const o = m([-5.6, 3.2 * f]); K.line([m([0, 0]), m([-3.2, 1.8 * f])], { w: 1.5 * k }); g.ellipse(X(o[0]), Y(o[1]), 2.9 * k * s, 1.9 * k * s, (deg + 28 * f) * DEG, st(C.b, 1.3 * k)); });
            K.circ(x, y, 0.6 * k, '#ffffff');
          },
          // ---- whole strands: every strand is drawn from end to end, and at each crossing the higher one is drawn again on top ----
          // items: { p: [[x, y, z], ...], c, w, cols: [[point number, colour], ...], cut: [start, end] } a piece of yarn
          //        { rod: [x1, y1, x2, y2], z or zs: [[0..1, z], ...], w, c, knob, kind: 'needle' | 'stick' }
          //        { thumb: [x, yBottom, yTip], w, z } a finger or thumb pointing up
          scene(items) {
            const its = items.filter(Boolean).map(it => K.prep(it)), cell = new Map(), cross = [];
            its.forEach((it, i) => { for (let a = 0; a < it.q.length - 1; a++) {
              const u = it.q[a], v = it.q[a + 1], x0 = Math.floor(Math.min(u[0], v[0]) / 3), x1 = Math.floor(Math.max(u[0], v[0]) / 3), y0 = Math.floor(Math.min(u[1], v[1]) / 3), y1 = Math.floor(Math.max(u[1], v[1]) / 3);
              const seen = new Set();
              for (let cx0 = x0; cx0 <= x1; cx0++) for (let cy0 = y0; cy0 <= y1; cy0++) {
                const key = cx0 * 4096 + cy0, L = cell.get(key) || []; if (!L.length) cell.set(key, L);
                L.forEach(([j, b]) => {
                  if (seen.has(j * 100000 + b) || (i === j && Math.abs(a - b) < 3)) return; seen.add(j * 100000 + b);
                  const m = its[j].q[b], n = its[j].q[b + 1], dx = v[0] - u[0], dy = v[1] - u[1], ex = n[0] - m[0], ey = n[1] - m[1], D = dx * ey - dy * ex; if (Math.abs(D) < 1e-9) return;
                  const t = ((m[0] - u[0]) * ey - (m[1] - u[1]) * ex) / D, r = ((m[0] - u[0]) * dy - (m[1] - u[1]) * dx) / D; if (t < 0 || t >= 1 || r < 0 || r >= 1) return;
                  const A1 = { it, s: it.s[a] + t * (it.s[a + 1] - it.s[a]), z: u[2] + t * (v[2] - u[2]) }, B1 = { it: its[j], s: its[j].s[b] + r * (its[j].s[b + 1] - its[j].s[b]), z: m[2] + r * (n[2] - m[2]) };
                  const sn = Math.max(0.3, Math.abs(D) / (Math.hypot(dx, dy) * Math.hypot(ex, ey))), up = A1.z >= B1.z ? A1 : B1, lo = up === A1 ? B1 : A1;
                  const c = { up, lo, half: (lo.it.w / 2 + 0.5) / sn + (up.it.w / 2 + 0.4) * Math.sqrt(1 - sn * sn) / sn + 0.4 }; cross.push(c); up.it.X.push([up.s, 1, up.z]); lo.it.X.push([lo.s, 0, up.z]);
                });
              }
              for (let cx0 = x0; cx0 <= x1; cx0++) for (let cy0 = y0; cy0 <= y1; cy0++) { const key = cx0 * 4096 + cy0; if (!cell.has(key)) cell.set(key, []); cell.get(key).push([i, a]); }
            } });
            its.slice().sort((a, b) => a.mz - b.mz).forEach(it => it.draw(0, it.S));
            cross.sort((a, b) => a.up.z - b.up.z).forEach(c => {
              let a = c.up.s - c.half, b = c.up.s + c.half;
              c.up.it.X.forEach(([s0, over, z]) => { if (over || z > c.up.z) return; if (s0 < c.up.s && s0 > a - 2) a = Math.max(a, (s0 + c.up.s) / 2); if (s0 > c.up.s && s0 < b + 2) b = Math.min(b, (s0 + c.up.s) / 2); });
              c.up.it.draw(Math.max(0, a), Math.min(c.up.it.S, b));
            });
          },
          prep(it) {
            const o = { X: [], w: it.w || (it.rod ? 2.8 : it.thumb ? 8 : 2) };
            if (it.rod) {
              const [x1, y1, x2, y2] = it.rod, L = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(L), zs = it.zs || [[0, it.z || 0], [1, it.z || 0]];
              const zAt = t => { for (let i = 1; i < zs.length; i++) if (t <= zs[i][0]) return zs[i - 1][1] + (zs[i][1] - zs[i - 1][1]) * (t - zs[i - 1][0]) / ((zs[i][0] - zs[i - 1][0]) || 1); return zs[zs.length - 1][1]; };
              o.q = Array.from({ length: n + 1 }, (_, i) => [x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, zAt(i / n)]);
              o.draw = (a, b) => K.needle(x1, y1, x2, y2, { w: o.w, c: it.c, from: a / L, to: Math.min(1, b / L), knob: it.knob && a === 0 });
            } else if (it.hook) {
              const [x, y, deg, L] = it.hook, zs = it.zs || [[0, it.z || 0], [1, it.z || 0]], n = Math.ceil(L), ca = Math.cos(deg * DEG), sa = Math.sin(deg * DEG), m = (d, v) => [x + d * ca - v * sa, y + d * sa + v * ca];
              const prof = (t, d) => { for (let i = 1; i < t.length; i++) if (d <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (d - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[t.length - 1][1]; }, top = [[0, 0.3], [0.6, -0.9], [2.4, -1.5], [6, -1.6]], bot = [[0, 0.3], [0.5, 1.2], [2, 1.7], [4.4, 1.9], [4.9, 0.1], [6, -0.1], [8, 0.9], [10.5, 1.6]], k = it.k || 1;
              o.q = Array.from({ length: n + 1 }, (_, i) => { const d = L - L * i / n, p0 = m(d, 0), t = d / L; let z = zs[zs.length - 1][1]; for (let j = 1; j < zs.length; j++) if (t <= zs[j][0]) { z = zs[j - 1][1] + (zs[j][1] - zs[j - 1][1]) * (t - zs[j - 1][0]) / ((zs[j][0] - zs[j - 1][0]) || 1); break; } return [p0[0], p0[1], z]; });
              o.draw = (a, b) => {
                const d1 = L - a, d0 = L - b, ds = [d0].concat([0.5, 0.6, 2, 2.4, 4.4, 4.9, 6, 8, 10.5].map(v => v * k).filter(v => v > d0 && v < d1), [d1]), T1 = ds.map(d => m(d, k * prof(top, d / k))), B1 = ds.map(d => m(d, k * prof(bot, d / k)));
                K.area(T1.concat(B1.slice().reverse()), it.c || C.metal, { none: true }); K.line(T1, { w: 0.45 }); K.line(B1, { w: 0.45 });
              };
            } else if (it.thumb) {
              const [x, yb, yt] = it.thumb, r = o.w / 2, n = Math.ceil(yb - yt), z = it.z || 0;
              o.q = Array.from({ length: n + 1 }, (_, i) => [x, yb + (yt - yb) * i / n, z]);
              o.draw = (a, b) => {
                const y0 = yb - a, y1 = yb - b, tip = y1 < yt + r, R = y => r * (1 + 0.1 * Math.max(0, Math.min(1, (y - yt - 3 * r) / (2.4 * r)))), yk = yt + 2.5 * r, e = [[x - R(y0), y0]];
                if (tip) { e.push([x - r * 0.97, yt + r * 1.6]); for (let i = 1; i < 16; i++) { const t = Math.PI + Math.PI * i / 16; e.push([x + r * 0.96 * Math.cos(t), yt + r * 0.9 + r * 0.9 * Math.sin(t)]); } e.push([x + r * 0.97, yt + r * 1.6], [x + R(y0), y0]); } else e.push([x - R(y1), y1], [x + R(y1), y1], [x + R(y0), y0]);
                K.area(e, C.skin, { none: true }); if (tip) { K.line(e, { smooth: true, w: 0.45 }); if (it.nail) { const sd = it.nail === true ? 0 : it.nail; K.nail(x + sd * r * 0.66, yt + r * 1.1, r * (0.5 - 0.3 * Math.abs(sd)), r * 0.62, 0); } } else { K.line([e[0], e[1]], { w: 0.45 }); K.line([e[2], e[3]], { w: 0.45 }); }
                if (yk > y1 && yk < y0) { K.line([[x - r * 0.42, yk + 0.2], [x, yk - 0.3], [x + r * 0.42, yk + 0.2]], { smooth: true, w: 0.28 }); K.line([[x - r * 0.26, yk + 1], [x + r * 0.26, yk + 1]], { smooth: true, w: 0.22 }); }
              };
            } else {
              const p = it.p || it.fing, q = [], T = [];
              for (let i = 0; i < p.length - 1; i++) { // a centripetal curve: no bumps where the points are close together
                const b = p[i], c = p[i + 1], a = p[i - 1] || [2 * b[0] - c[0], 2 * b[1] - c[1]], d = p[i + 2] || [2 * c[0] - b[0], 2 * c[1] - b[1]];
                const k = (u, v) => Math.max(1e-3, Math.sqrt(Math.hypot(u[0] - v[0], u[1] - v[1]))), t1 = k(a, b), t2 = t1 + k(b, c), t3 = t2 + k(c, d), n = it.n || 9;
                for (let j = 0; j < n + (i === p.length - 2 ? 1 : 0); j++) {
                  const f = j / n, t = t1 + (t2 - t1) * f, mix = (u, v, s0, s1) => [0, 1].map(m => u[m] + (v[m] - u[m]) * (t - s0) / (s1 - s0));
                  const A1 = mix(a, b, 0, t1), A2 = mix(b, c, t1, t2), A3 = mix(c, d, t2, t3), B1 = mix(A1, A2, 0, t2), B2 = mix(A2, A3, t1, t3), Q = mix(B1, B2, t1, t2);
                  q.push([Q[0], Q[1], (b[2] || 0) + ((c[2] || 0) - (b[2] || 0)) * f]); T.push(i + f);
                }
              }
              o.q = q; const cols = it.cols || [[0, it.c || C.a]], cut = it.cut || [];
              const at = d => { const s0 = o.s; if (d <= 0) return q[0]; if (d >= o.S) return q[q.length - 1]; let lo = 0, hi = s0.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s0[m] <= d) lo = m; else hi = m; } const f = (d - s0[lo]) / ((s0[hi] - s0[lo]) || 1); return [q[lo][0] + (q[hi][0] - q[lo][0]) * f, q[lo][1] + (q[hi][1] - q[lo][1]) * f]; };
              const part = (a, b) => { a = Math.max(0, a); b = Math.min(o.S, b); const r = [at(a)]; o.s.forEach((v, i) => { if (v > a + 1e-6 && v < b - 1e-6) r.push(q[i]); }); r.push(at(b)); return r; };
              const sOf = t => { if (t <= 0) return 0; const i = T.findIndex(v => v >= t); return i < 0 ? o.S : o.s[i]; };
              if (it.fing) {
                const w0 = it.w0 || 6.2, w1 = it.w1 || 4.8; o.w = Math.max(w0, w1);
                const W = d => { const t = d / o.S, j = (c, h, r) => h * Math.exp(-(((t - c) / r) ** 2)); return w0 + (w1 - w0) * t + j(it.j1 || 0.45, 0.4, 0.09) + j(it.j2 || 0.78, 0.3, 0.07) - j(0.62, 0.2, 0.06); };
                const dir = d => { const u = at(Math.max(0, d - 0.8)), v = at(Math.min(o.S, d + 0.8)), l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[0] - u[0]) / l, (v[1] - u[1]) / l]; };
                const off = (d, h) => { const c = at(d), n = dir(d); return [c[0] - n[1] * h, c[1] + n[0] * h]; };
                o.edge = (t, f) => off(t * o.S, f * W(t * o.S) / 2);
                o.draw = (a, b) => {
                  a = Math.max(0, a); b = Math.min(o.S, b); if (b - a < 0.05) return;
                  const side = f => { const r = []; for (let d = a; d < b - 0.2; d += 0.7) r.push(off(d, f * W(d) / 2)); r.push(off(b, f * W(b) / 2)); return r; }, A1 = side(-1), B1 = side(1), tip = b >= o.S - 1e-6, arc = [];
                  if (tip) { const c = at(o.S), n = dir(o.S), r = W(o.S) / 2; for (let i = 1; i < 14; i++) { const t = Math.PI * i / 14, u = -Math.cos(t) * r, v = Math.sin(t) * r * 1.08; arc.push([c[0] - n[1] * u + n[0] * v, c[1] + n[0] * u + n[1] * v]); } }
                  K.area(A1.concat(arc, B1.slice().reverse()), C.skin, { none: true });
                  const k = Math.max(0, Math.round(((it.bare || 0) * o.S - a) / 0.7)), k2 = Math.max(0, Math.round(((it.bare2 == null ? it.bare || 0 : it.bare2) * o.S - a) / 0.7));
                  if (tip) K.line(A1.slice(k).concat(arc, B1.slice(k2).reverse()), { w: 0.45 }); else { if (k < A1.length - 1) K.line(A1.slice(k), { w: 0.45 }); if (k2 < B1.length - 1) K.line(B1.slice(k2), { w: 0.45 }); }
                  (it.cr || []).forEach(c => { const d = Math.abs(c) * o.S, f = c < 0 ? -1 : 1; if (d > a && d < b) K.line([off(d - 0.5, f * W(d) * 0.46), off(d + 0.1, f * W(d) * 0.26), off(d, f * W(d) * 0.04)], { smooth: true, w: 0.25 }); });
                  if (tip && it.nailSide) { const d = o.S - w1 * 0.5, c = off(d, it.nailSide * W(d) * 0.3), n = dir(o.S); K.nail(c[0], c[1], w1 * 0.13, w1 * 0.34, Math.atan2(n[1], n[0]) / DEG + 90); }
                  if (tip && it.nail != null) { const c = off(o.S - w1 * 0.02, it.nail * w1), n = dir(o.S); K.nail(c[0], c[1], w1 * 0.3 * (1 - Math.abs(it.nail) * 0.7), w1 * 0.36, Math.atan2(n[1], n[0]) / DEG + 90); }
                };
              } else o.draw = (a, b) => {
                const end0 = a <= 0, end1 = b >= o.S, full = part(a, b); if (full.length < 2) return;
                const dark = full.slice(), push = (u, v) => { const l = Math.hypot(u[0] - v[0], u[1] - v[1]) || 1; return [u[0] + (u[0] - v[0]) / l * 0.4, u[1] + (u[1] - v[1]) / l * 0.4]; };
                if (end0 && cut[0]) dark.unshift(push(dark[0], dark[1])); if (end1 && cut[1]) dark.push(push(dark[dark.length - 1], dark[dark.length - 2]));
                if (it.tip && end1) { const e = part(o.S - 0.3, o.S).map(pt); g.poly(e, st(INK, o.w + 0.8, 'round')); g.poly(dark.map(pt), st(INK, o.w + 0.8)); g.poly(e, st(cols[0][1], o.w, 'round')); } else g.poly(dark.map(pt), st(INK, o.w + 0.8));
                cols.forEach((cc, i) => {
                  const u = Math.max(i ? sOf(cc[0]) - 0.15 : 0, end0 ? 0 : a - 0.3), v = Math.min(cols[i + 1] ? sOf(cols[i + 1][0]) + 0.15 : o.S, end1 ? o.S : b + 0.3); if (v - u < 0.05) return;
                  g.poly(part(u, v).map(pt), st(cc[1], o.w));
                  const marks = [], gap = o.w * 1.15; for (let d = Math.ceil((u + 0.3) / gap) * gap; d < v - 0.3; d += gap) { const m0 = at(d - o.w * 0.28), m1 = at(d + o.w * 0.28), l = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) || 1, nx = -(m1[1] - m0[1]) / l * o.w * 0.36, ny = (m1[0] - m0[0]) / l * o.w * 0.36; marks.push([X(m0[0] + nx), Y(m0[1] + ny), X(m1[0] - nx), Y(m1[1] - ny)]); }
                  if (it.plain !== true && marks.length) g.lines(marks, st(K.shade(cc[1]), 0.28, 'round'));
                });
              };
            }
            o.s = [0]; for (let i = 1; i < o.q.length; i++) o.s.push(o.s[i - 1] + Math.hypot(o.q[i][0] - o.q[i - 1][0], o.q[i][1] - o.q[i - 1][1]));
            o.S = o.s[o.s.length - 1]; o.mz = o.q.reduce((n, v) => n + v[2], 0) / o.q.length;
            return o;
          },
          shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = k || 0.72; return '#' + [16, 8, 0].map(b => Math.round(((n >> b) & 255) * f).toString(16).padStart(2, '0')).join(''); },
          // the same kit at another size and place inside the picture: a wider view or a close-up
          view(k, dx, dy) { return kit(g, P, X(dx || 0), Y(dy || 0), s * k, ls); },
          // turn and move points (with height): about (0, 0) by deg, then by (dx, dy)
          move(p, dx, dy, deg, k) { const ca = Math.cos((deg || 0) * DEG) * (k || 1), sa = Math.sin((deg || 0) * DEG) * (k || 1); return p.map(q => [dx + q[0] * ca - q[1] * sa, dy + q[0] * sa + q[1] * ca, q[2]]); },
          nail(x, y, rx, ry, deg) { const q = [[-1, 0.5], [-0.9, -0.5], [0, -1], [0.9, -0.5], [1, 0.5], [0.6, 1], [-0.6, 1]].map(v => [v[0] * rx, v[1] * ry]); K.area(K.move(q, x, y, deg), P.look === 'bw' ? '#ffffff' : '#fbe9dd', { smooth: true, w: 0.3 }); },
          // shapes that join into one skin-coloured shape: [points, width] or { area: points }
          flesh(parts, m) {
            m = m || (q => q);
            parts.forEach(p => p.area ? g.poly(smooth(p.area.concat([p.area[0]])).map(m).map(pt), st(INK, 0.9), true, null) : g.poly(p[0].map(m).map(pt), st(INK, p[1] + 0.9, 'round')));
            parts.forEach(p => p.area ? g.poly(smooth(p.area.concat([p.area[0]])).map(m).map(pt), null, true, C.skin) : g.poly(p[0].map(m).map(pt), st(C.skin, p[1], 'round')));
          },
          // one finger on its own: points from the knuckle to the tip. w0, w1: width at each end; nail: 0 in the middle, up to
          // 0.35 to one side; cr: where the creases are (a minus sign: on the other side); bare: the part next to the palm that has no edge line
          fing(p, o, m) {
            const it = Object.assign({ fing: (m ? p.map(m) : p).map(q => [q[0], q[1], 0]) }, o || {});
            if (m) { const a = m([0, 0]), b = m([1, 0]), c = m([0, 1]); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) { const t = it.bare2 == null ? it.bare || 0 : it.bare2; it.bare2 = it.bare || 0; it.bare = t; } }
            const f = K.prep(it); f.draw(0, f.S); return f;
          },
          // the skin between the first finger and the thumb: one smooth U from the finger's lower edge (at ti) to the thumb's upper edge (at tt)
          webU(ei, ti, et, tt) {
            const a = ei.edge(ti, -1), b = et.edge(tt, 1), a1 = ei.edge(ti + 0.04, -1), b1 = et.edge(tt + 0.04, 1);
            const un = (p, q) => { const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [(p[0] - q[0]) / l, (p[1] - q[1]) / l]; };
            const u = un(a, a1), v = un(b, b1), k = Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.5, P1 = [a[0] + u[0] * k, a[1] + u[1] * k], P2 = [b[0] + v[0] * k, b[1] + v[1] * k], c = [];
            for (let i = 0; i <= 16; i++) { const t = i / 16, r = 1 - t; c.push([0, 1].map(j => r * r * r * a[j] + 3 * r * r * t * P1[j] + 3 * r * t * t * P2[j] + t * t * t * b[j])); }
            return { line: [a1].concat(c, [b1]), fill: c.concat([[b[0] + v[0] * 6, b[1] + v[1] * 6], [a[0] + u[0] * 6, a[1] + u[1] * 6]]), apex: c.reduce((r, q) => q[0] > r[0] ? q : r) };
          },
          rawFing(p, w0, w1) { return K.prep({ fing: p.map(q => [q[0], q[1], 0]), w0, w1 }); },
          // skin without an edge, then the edge lines that show
          palm(shape, edges, m) { m = m || (q => q); K.area(smooth(shape.concat([shape[0]])).map(m), C.skin, { none: true }); (edges || []).forEach(e => K.line(e.map(m), { smooth: true, w: 0.45 })); },
          sleeve(x, m, top, bot) { const t = top == null ? -9.4 : top, b = bot == null ? 12 : bot; K.area([[x, t], [x + 60, t - 4], [x + 60, b + 5], [x, b]].map(m), C.cloth2, { w: 0.45 }); K.line([m([x + 3, t - 0.2]), m([x + 3, b + 0.25])], { w: 0.3 }); },
          // (x, y): where the finger and the thumb meet. The hand lies towards the right, turned by deg; left: the other hand, from the left.
          handMap(x, y, deg, left) { const m = q => K.move([left ? [-q[0], q[1]] : q], x, y, deg || 0)[0]; m.deg = deg || 0; return m; },
          // V9.0 hands (Dave, 21 December 2026: "fingers and hands in learn a craft templates are still terrible"): each hand is one
          // smooth outline with a few joint lines and nails, the thumb drawn on top. A skin shape: o.open = [i, j] gives an edge
          // line to points i..j only (the rest joins another skin shape)
          skin(m, p, o) {
            o = o || {};
            if (!o.open) return K.area(p.map(m), C.skin, { smooth: true, w: 0.45 });
            K.area(p.map(m), C.skin, { smooth: true, none: true });
            K.line(p.slice(o.open[0], o.open[1] + 1).map(m), { smooth: true, w: 0.45 });
          },
          crease(m, p, w) { K.line(p.map(m), { smooth: true, w: w || 0.3 }); },
          nailAt(m, q, rx, ry, deg, d) { const c = m(q); K.nail(c[0], c[1], rx, ry, deg * d + (m.deg || 0)); },
          // ---- hands drawn from the hand model (HB, hchain, ... above the kit) ----
          // skin shapes that join into one outline: [points, width, cap] pieces, or { area: points }
          hflesh(parts, m) {
            const q = p => p.map(m).map(pt);
            parts.forEach(p => p.fill ? 0 : p.line ? g.poly(q(smooth(p.line)), st(INK, 0.9, 'round'), false, null) : p.area ? g.poly(q(smooth(p.open ? p.area.slice(2, -2) : p.area.concat([p.area[0]]))), st(INK, 0.9, 'round'), !p.open, null) : g.poly(q(p[0]), st(INK, p[1] + 0.9, p[2] || 'round')));
            parts.forEach(p => p.line ? 0 : p.fill ? g.poly(q(smooth(p.fill.concat([p.fill[0]]))), null, true, C.skin) : p.area ? g.poly(q(smooth(p.area.concat([p.area[0]]))), null, true, C.skin) : g.poly(q(p[0]), st(C.skin, p[1], p[2] || 'round')));
          },
          // a finger's nail seen from the side: a thin shell on the back of the last bone, to the tip. back: which side the back
          // of the finger is on (-1 for the fingers, +1 for the thumb, whose pad faces the fingers)
          hnailSide(m, c, back) {
            const i = c.L.length - 1, d = hdir(c.A[i]), n = hnorm(c.A[i]).map(v => v * -(back || -1)), w = c.W[i + 1], e = c.J[i + 1];
            const o = (t, k) => { const p = halong(c, i, t, 0), h = (c.W[i] + (c.W[i + 1] - c.W[i]) * t) / 2 - k; return [p[0] - n[0] * h, p[1] - n[1] * h]; };
            K.area([o(0.42, 0), o(0.75, -0.08), [e[0] + d[0] * w * 0.27 - n[0] * w * 0.39, e[1] + d[1] * w * 0.27 - n[1] * w * 0.39], o(0.8, 0.72), o(0.48, 0.62)].map(m),
              P.look === 'bw' ? '#ffffff' : '#fbe9dd', { smooth: true, w: 0.3 });
          },
          // a nail seen from above, on the last bone; off: towards the palm side (+) or the back (-)
          hnailFace(m, c, off) {
            const i = c.L.length - 1, a = m(halong(c, i, 0.6, off || 0)), b = m(halong(c, i, 0.95, off || 0)), u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(u[0], u[1]) || 1;
            K.nail(a[0], a[1], c.W[i + 1] * 0.3 * (m.k || 1), c.L[i] * 0.3 * (m.k || 1), Math.atan2(u[0] / l, -u[1] / l) / HD);
          },
          // the skin crease at joint j, on the palm side (side 1) or the back (-1)
          hcrease(m, c, j, side, len) {
            const a = (c.A[j - 1] + c.A[j]) / 2, n = hnorm(a), w = c.W[j] / 2 * (side || 1), p = c.J[j], k = 1 - (len || 0.3);
            K.line([[p[0] + n[0] * w * 0.9, p[1] + n[1] * w * 0.9], [p[0] + n[0] * w * k, p[1] + n[1] * w * k]].map(m), { w: 0.25 });
          },
          // ---- hands from the 3D hand model (H3, h3view, ... above the kit) ----
          // one part of a hand: all its outlines first, then all its skin, so its pieces join into one shape; then nails, creases
          h3draw(G, m) {
            const q = p => p.map(m).map(pt), nc = P.look === 'bw' ? '#ffffff' : '#fbe9dd';
            G.parts.forEach(p => p.line.length > 1 && g.poly(q(p.line), st(INK, 0.9, 'round'), p.closed, null));
            G.parts.forEach(p => p.fill.length > 2 && g.poly(q(p.fill), null, true, C.skin));
            G.lines.forEach(l => g.poly(q(l), st(INK, 0.25, 'round'), false, null));
            G.nails.forEach(n => g.poly(q(n), st(INK, 0.3), true, nc));
          },
          // a whole hand, far to near; o.mid(): the thing held, drawn just before the thumb; o.skip: parts left out (their k)
          h3hand(V, m, o) { o = o || {}; V.groups.forEach(G => { if (o.skip && o.skip.indexOf(G.k) >= 0) return; if (G.k === 't' && o.mid) o.mid(); K.h3draw(G, m); }); },
          // from the 3D hand to the picture: the point anchor goes to (x, y); the hand lies to the right, turned by deg; left: the
          // other hand (a mirror image)
          h3map(V, anchor, x, y, deg, left, dx) { const a = V.P(anchor), m0 = K.handMap(x, y, deg, left), m = q => m0([(q[0] - a[0]) * HSZ + (dx || 0), (q[1] - a[1]) * HSZ]).slice(0, 2); m.deg = m0.deg; m.k = HSZ; return m; },
          // the hand seen from its thumb side, tipped a little to show the back of the hand; tilt turns it about the viewer's line
          h3side(F, T, tilt, show) { return h3view(F, T, [0, 1, show == null ? 0.3 : show], vr([0, 0, 1], [0, 1, 0], tilt || 0)); },
          // a hand holding a needle or a hook, which runs through (x, y) along the hand (to the right): the first finger along
          // the top of the tool, the thumb against its near side, the other fingers curled round it from below
          grip(x, y, deg, left) {
            const I = h3f('i', [16, 18, 8]), c0 = va(h3at(I, 1, 0.5, 1), I.N[1], -1.4), t = vn(va(c0, [8, -4.5, -5.6], -1)), sv = vn(va([0, 1, 0], t, -t[1]));
            const F = { i: I, m: h3wrap('m', c0, t, 1.4), r: h3wrap('r', c0, t, 1.4), l: h3wrap('l', c0, t, 1.4) };
            const T = h3reach(va(va(c0, t, -4), sv, 1.6), sv.map(v => -v), { a: 20, b: 30, r: 10 }, t);
            const E0 = [0, 1, 0.3], E = vn(va(E0, t, -vd(E0, t))), V = h3view(F, T, E, vx(E, t.map(v => -v)));
            const tip = va(c0, t, vd(va(I.J[3], c0, -1), t) + 2.2);
            K.h3hand(V, K.h3map(V, tip, x, y, deg, left));
          },
          // the thumb and first finger pinching the yarn at (x, y); the hand lies to the right, turned by deg; left: the other hand.
          // o.mid(): draws the thing held, between the finger (behind it) and the thumb (in front of it)
          pinch(x, y, deg, left, o) {
            const F = { i: h3f('i', [36, 62, 16]), m: h3f('m', [40, 64, 18]), r: h3f('r', [44, 66, 20]), l: h3f('l', [48, 68, 22]) };
            const ip = h3at(F.i, 2, 0.8, 1), pn = vn(va(F.i.N[2].map(v => -v), F.i.D[2])), T = h3reach(va(ip, pn, 1.0), pn.map(v => -v));
            const V = K.h3side(F, T, 10);
            K.h3hand(V, K.h3map(V, va(ip, pn, 0.5), x, y, deg, left), o);
          },
          // the crochet hand, seen from its thumb side: the first finger up (the yarn runs over it), the middle finger and the
          // thumb holding the work at (x, y). crochetHand(x, y, deg, left) gives the pose; draw hookBack(h), then the scene with
          // hookFinger(h) in it (so the yarn can pass over and under the finger), then hookFront(h, mid)
          crochetHand(x, y, deg, left) {
            const F = { i: h3f('i', [-12, 8, 4], 4), m: h3f('m', [50, 70, 25]), r: h3f('r', [76, 84, 44]), l: h3f('l', [80, 84, 44]) };
            const p = h3at(F.m, 2, 0.8, 1), pn = vn(va(F.m.N[2].map(v => -v), F.m.D[2])), T = h3reach(va(p, pn, 1.6), pn.map(v => -v));
            const V = K.h3side(F, T, 30), m = K.h3map(V, va(p, pn, 0.8), x, y, deg, left);
            return K.h3pose(V, m, { At: 0.2, under: m(V.P(h3at(T, 0, 0.75, 0))).concat([2]) });
          },
          // the right hand pointing to the left, seen from its thumb side, its first finger straight (finger crochet uses it as
          // the hook), fingertip at (x, y), turned by deg; the other fingers curled under it and the thumb resting on the middle
          // finger. Draw hookBack(h), then the scene with hookFinger(h, z) in it, then hookFront(h)
          pointHand(x, y, deg, left) {
            const F = { i: h3f('i', [2, 4, 2]), m: h3f('m', [74, 96, 50]), r: h3f('r', [80, 96, 50]), l: h3f('l', [84, 96, 50]) };
            const q = h3at(F.m, 1, 0.45, 0), T = h3reach(va(q, [0, 1, 0], F.m.R[1] + 0.4), [0, -1, 0], { a: 25, b: 20 });
            const V = K.h3side(F, T, 0), m = K.h3map(V, F.i.J[3], x, y, deg, left, 2.6);
            return K.h3pose(V, m, { At: 0.2 });
          },
          // what hookBack, hookFinger and hookFront need: the first finger in 2D (J, W, L) and points on it for the yarn
          h3pose(V, m, o) {
            const F = V.F, I = F.i, J = I.J.map(V.P), L = [0, 1, 2].map(i => Math.hypot(J[i + 1][0] - J[i][0], J[i + 1][1] - J[i][1]));
            // on the first finger: bone i, t of the way out, f half-widths from its middle (+: pad side); z for the scene
            const on = (i, t, f, z) => m(V.P(va(va(I.J[i], I.D[i], I.L[i] * t), I.N[i], -(I.R[i] + (I.R[i + 1] - I.R[i]) * t) * f))).concat(z == null ? [] : [z]);
            return Object.assign({ V, m, I: { J, W: I.R.map(r => 2 * r), L }, on, tip: m(J[3]), thumbSide: true }, o);
          },
          hookBack(h) { K.h3hand(h.V, h.m, { skip: ['i', 't'] }); },
          // the first finger as a scene item; z: how near the viewer (the yarn's z decides what passes in front)
          hookFinger(h, z) {
            const I = h.I, n = I.L.reduce((a, b) => a + b, 0), left = h.m([1, 0])[0] < h.m([0, 0])[0], bare = Math.max(0.02, (h.At || 0.2) * I.L[0] / n - 0.02);
            // the nail goes on the side of the finger its back faces, and only if the back faces the viewer at all; the creases on the other side
            const F3 = h.V.F.i, c3 = va(F3.J[2], F3.D[2], F3.L[2] * 0.6), u = h.m(h.V.P(c3)), v = h.m(h.V.P(va(c3, F3.N[2], F3.R[2]))), a2 = h.m(I.J[2]), b2 = h.m(I.J[3]);
            const side = ((a2[1] - b2[1]) * (v[0] - u[0]) + (b2[0] - a2[0]) * (v[1] - u[1])) >= 0 ? 1 : -1, face = vd(F3.N[2], h.V.E);
            return { fing: I.J.map((q, i) => h.m(q).concat([Array.isArray(z) ? z[Math.max(0, i - 1)] : (z || 0)])), w0: I.W[0] * 0.96 * h.m.k, w1: I.W[3] * 1.04 * h.m.k, j1: I.L[0] / n, j2: (I.L[0] + I.L[1]) / n, bare: left ? 0.02 : bare, bare2: left ? bare : 0.02, nailSide: face < -0.35 ? 0 : side * (1.45 - 0.8 * Math.max(0, face)), n: 12,
              cr: [(I.L[0] / n), ((I.L[0] + I.L[1]) / n)].map(t => -side * t) };
          },
          // the thumb, in front of the work
          hookFront(h, mid) { if (mid) mid(); h.V.groups.forEach(G => G.k === 't' && K.h3draw(G, h.m)); },
          // the left hand with its thumb up and its fingers curled, seen by the person whose hand it is; thumb centre at x. Draw back first, then the scene, then front.
          fistBack(x, y) {
            const m = q => [x + q[0], y + q[1]];
            K.palm([[-4.4, -1], [3.4, -1], [4.6, 3], [5, 12], [4, 20], [-4, 24], [-16, 24], [-30, 28], [-46, 32], [-46, 14], [-30, 11], [-18, 8], [-9, 3.6]], [[[-4.4, -1], [-9, 3.6], [-18, 8], [-30, 11], [-46, 14]], [[4.6, 22], [-4, 24], [-16, 24.4], [-30, 28], [-46, 32]]], m);
            K.area([[-34, 8], [-90, 18], [-90, 46], [-33, 30.4]].map(m), C.cloth2, { w: 0.45 }); K.line([m([-37, 8.7]), m([-36, 31])], { w: 0.3 });
          },
          fistFront(x, y) {
            const m = q => [x + q[0], y + q[1]];
            // the four curled fingers as one shape: their middle joints make the bumps on the right, their tips are tucked into the palm on the left
            const F = [[-4.3, -1.6], [-1, 1.2], [3.6, 1.6], [7.4, 2], [9.6, 3.6], [10.2, 6], [9, 7.8], [10.4, 9.8], [10.6, 12.2], [9.2, 13.8], [10, 15.8], [9.8, 18], [8.2, 19.4],
              [8.4, 21], [7, 23], [3.4, 24.2], [-2, 24.2], [-6, 23.6], [-10, 22.4], [-11.4, 16], [-11, 9], [-9, 3.6]];
            K.area(F.map(m), C.skin, { smooth: true, none: true });
            K.line([[3.6, 1.6], [7.4, 2], [9.6, 3.6], [10.2, 6], [9, 7.8], [10.4, 9.8], [10.6, 12.2], [9.2, 13.8], [10, 15.8], [9.8, 18], [8.2, 19.4], [8.4, 21], [7, 23], [3.4, 24.2], [-2, 24.2], [-6, 23.6]].map(m), { smooth: true, w: 0.45 });
            // the gaps between the fingers, fading out towards the palm
            [[[9, 7.8], [5, 8.2], [0, 8.4], [-4.4, 8.6]], [[9.2, 13.8], [5, 14], [0, 14.2], [-5, 14.6]], [[8.2, 19.4], [4, 19.6], [-1, 19.8], [-5.4, 20.4]]].forEach(q => K.line(q.map(m), { smooth: true, w: 0.4 }));
            // the fingertips, pressed into the palm
            [[[-4.4, 8.6], [-6.4, 7], [-6.6, 4.6]], [[-5, 14.6], [-7.2, 12.8], [-7.4, 10.4]], [[-5.4, 20.4], [-7.6, 18.8], [-7.8, 16.6]], [[-6, 23.6], [-8, 22.6], [-8.4, 21]]].forEach(q => K.line(q.map(m), { smooth: true, w: 0.3 }));
            // the middle joints
            [[[6.4, 3.4], [7.2, 5.2]], [[6.8, 9.4], [7.6, 11.6]], [[6.6, 15.2], [7.2, 17.4]], [[5.6, 20.6], [6, 22.2]]].forEach(q => K.line(q.map(m), { smooth: true, w: 0.28 }));
          },
          // a hand holding the end of a standing sheet, seen from the thumb side: the thumb lies on the front of the sheet and the
          // fingers are curled behind it. (x, y): the middle of the sheet's end edge; the hand lies to the right (left: to the left); s: size
          hold(x, y, left, s) {
            s = s || 1; const f = left ? -1 : 1, m = q => [x + f * q[0] * s, y + q[1] * s];
            K.sleeve(36, m, -11.6, 12.4);
            K.palm([[-0.6, -6.6], [1.2, -9.6], [4.6, -11.2], [9.6, -12], [14.4, -12.6], [19, -12], [27, -11.2], [34, -11.4], [52, -11.4], [52, 12.4], [34, 12.2], [27, 11.4], [19, 11.8], [12, 12], [6.4, 11.2], [2.4, 9], [-0.6, 6.4]],
              [[[-0.3, -6.9], [1.2, -9.6], [4.6, -11.2], [9.6, -12], [14.4, -12.6], [19, -12], [27, -11.2], [34, -11.4], [37, -11.5]],
               [[-0.3, 6.6], [2.4, 9], [6.4, 11.2], [12, 12], [19, 11.8], [27, 11.4], [34, 12.2], [37, 12.3]],
               [[0.2, -3.6], [4.4, -5.6], [10, -6.4], [15.6, -7.6]],
               [[13.6, -12.2], [14.6, -10.6]], [[4.4, -10.8], [5.2, -9.4]]], m);
            K.sleeve(36, m, -11.6, 12.4);
            K.fing([[22, 5.6], [12, 4], [2, 1.8], [-6, 0.4]], { w0: 9.6, w1: 5.4, bare: 0.36, nail: 0, cr: [0.56 * f] }, m);
          },
          ball(x, y, r, c) {
            K.circ(x, y, r, c || C.a);
            [[-0.5, 0.75], [0, 0.95], [0.45, 0.8]].forEach(q => K.line([[x - r * q[1], y + r * (q[0] * 0.6 - 0.1)], [x + r * 0.05, y + r * (q[0] - 0.35)], [x + r * q[1] * 0.95, y + r * q[0] * 0.5]], { smooth: true, w: 0.35 }));
            K.line([[x - r * 0.35, y - r * 0.9], [x + r * 0.35, y - r * 0.1], [x + r * 0.1, y + r * 0.95]], { smooth: true, w: 0.35 });
            K.line([[x - r * 0.75, y - r * 0.6], [x - r * 0.15, y + r * 0.1], [x - r * 0.4, y + r * 0.88]], { smooth: true, w: 0.35 });
          }
        };
        return K;
      }

      // ---- small pictures for the lists: about 14 by 10 units ----
      const ICON = {
        yarn: K => { K.yarn([[1, 4], [5, 5], [7.5, 3]], { w: 0.8 }); K.ball(-1.5, 0, 4.4); },
        needles: K => { K.needle(-6, 4, 6, -4, { w: 1.4 }); K.needle(6, 4, -6, -4, { w: 1.4 }); K.circ(-6, 4, 1.3, K.C.b); K.circ(6, 4, 1.3, K.C.b); },
        hook: K => K.hook(-7, 0, 0, 14.5),
        scissors: K => K.scissors(-1.5, 0, 0, 0.62),
        blunt: K => { K.thread([[-6, 1], [-8, 4], [-3, 4]]); K.pin(-6, 1, 7, -2, { w: 1 }); },
        hand: K => { K.FX.forEach((x, i) => K.tube([[x * 0.32, 1], [x * 0.32, K.FT[i] * 0.3]], K.C.skin, 1.6, 'round')); K.tube([[-2.4, 3.4], [-5.6, 0.6]], K.C.skin, 1.7, 'round'); K.area([[-3.6, 0], [3.7, 0], [3.2, 5], [-2.8, 5]], K.C.skin); },
        tube: K => { K.oval(0, 4, 3, 1, K.C.card); K.box(-3, -4, 6, 8, K.C.card, { none: true }); K.line([[-3, -4], [-3, 4]]); K.line([[3, -4], [3, 4]]); K.oval(0, -4, 3, 1, '#ffffff'); },
        sticks: K => [-4, -1.4, 1.2, 3.8].forEach((x, i) => K.tube([[x, 4], [x + 0.4, -4 + (i % 2) * 0.6]], K.C.wood, 1.5, 'round')),
        tape: K => { K.area([[-1, 4.2], [7, 4.2], [7, 2.6], [2, 2.6]], K.C.d); K.circ(-1, 0, 4.2, K.C.d); K.circ(-1, 0, 2.2, '#ffffff'); },
        card: K => K.box(-5.5, -4, 11, 8, K.C.card),
        cloth: K => K.area([[-6, -3.4], [-1, -4], [6, -3.2], [5.6, 3.6], [0, 4.2], [-5.6, 3.4]], K.C.cloth, { smooth: true }),
        thread: K => { K.box(-2.6, -3, 5.2, 6, K.C.red); [-1.5, 0, 1.5].forEach(y => K.line([[-2.6, y - 0.4], [2.6, y + 0.4]], { w: 0.3 })); K.box(-3.6, -4.6, 7.2, 1.6, K.C.wood); K.box(-3.6, 3, 7.2, 1.6, K.C.wood); },
        needle: K => K.pin(-7, 2, 7, -2, { w: 0.9 }),
        button: K => { K.circ(0, 0, 4.2, K.C.b); K.circ(0, 0, 3, K.C.b, { w: 0.25 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => K.circ(p[0], p[1], 0.5, '#ffffff', { w: 0.25 })); },
        clips: K => K.line([[-5, 1], [-5, -2.6], [4.6, -2.6], [4.6, 2.2], [-3.4, 2.2], [-3.4, -1], [3, -1]], { w: 0.7 }),
        hoop: K => { K.circ(0, 0.4, 4.6, K.C.wood); K.circ(0, 0.4, 3.7, K.C.cloth); K.box(-0.9, -5.6, 1.8, 1.6, K.C.metal); },
        fork: K => { K.tube([[7, 0], [-1, 0]], K.C.metal, 1.1, 'round'); [-1.6, -0.55, 0.55, 1.6].forEach(y => K.tube([[-1, y], [-6.5, y]], K.C.metal, 0.5, 'round')); K.area([[-1.4, -2], [-1.4, 2], [1.2, 1], [1.2, -1]], K.C.metal); },
        ruler: K => { K.box(-7, -1.8, 14, 3.6, K.C.d); for (let i = -6; i <= 6; i++) K.line([[i, -1.8], [i, i % 2 ? -0.8 : 0]], { w: 0.25 }); },
        ring: K => { K.circ(0, 0, 4, null, { w: 1.8 }); K.circ(0, 0, 4, null, { w: 1.1, c: K.C.metal }); },
        string: K => [-3, -1, 1, 3].forEach((x, i) => K.yarn([[x, -5], [x + 0.7, 0], [x - 0.2, 5]], { w: 1.1, c: [K.C.a, K.C.b, K.C.c, K.C.d][i] })),
        pencil: K => { K.area([[-2.7, 2.2], [-3.4, 0.3], [-6.4, 2.4]], K.C.wood); K.tube([[6, -2], [-3, 1.2]], K.C.d, 1.9); },
        glue: K => { K.box(-2, -0.6, 4, 5, K.C.a); K.box(-2.3, -4.4, 4.6, 3.8, K.C.red); K.line([[-2, 3], [2, 3]], { w: 0.3 }); },
        pin: K => { K.line([[0, 1.4], [0, 5.6]], { w: 0.6 }); K.area([[-1.2, 1.4], [1.2, 1.4], [0.9, -2.4], [2.6, -3.4], [2.6, -4.8], [-2.6, -4.8], [-2.6, -3.4], [-0.9, -2.4]], K.C.a); },
        paper: K => { K.area([[-4, -5], [2, -5], [4, -3], [4, 5], [-4, 5]], '#ffffff'); K.line([[2, -5], [2, -3], [4, -3]], { w: 0.3 }); [-1.5, 0.5, 2.5].forEach(y => K.line([[-2.4, y], [2.4, y]], { w: 0.25 })); }
      };

      // ---- the page ----
      const para = (g, t, x, y, w, size, o) => METRIC.para(g, t, x, y, w, Object.assign({ size, lh: size * 1.28 }, o || {}));
      const nLines = (g, t, w, size) => METRIC.wrapLines(g, t, w, size).length;
      // list items: text, or [icon, text] when ic is on
      const itemH = (g, it, w, z, ic) => Math.max(ic ? 5.6 * z / 3 : 0, nLines(g, ic ? it[1] : it, w - (ic ? 12 : 3) * z / 3, z) * z * 1.28 + z * 0.35);
      function drawList(g, P, items, x, y, w, z, ic) {
        items.forEach(it => {
          const h = itemH(g, it, w, z, ic);
          if (ic) { const n = nLines(g, it[1], w - 12 * z / 3, z); ICON[it[0]](kit(g, P, x + 4.6 * z / 3, y + h / 2, 0.5 * z / 3)); para(g, it[1], x + 11 * z / 3, y + h / 2 - n * z * 1.28 / 2 + z * 0.98, w - 12 * z / 3, z, { c: INK }); }
          else { g.circle(x + 0.9 * z / 3, y + z * 0.66, 0.5 * z / 3, null, INK); para(g, it, x + 2.8 * z / 3, y + z * 0.98, w - 3 * z / 3, z, { c: INK }); }
          y += h;
        });
      }
      // two lists side by side in a tinted box at y (or only its height)
      function twoLists(g, P, A, y, z, B, measure) {
        const pad = 2.4 * z / 3, gap = 5 * z / 3, w = (A.w - 2 * pad - gap) / 2, head = z * 1.75;
        const h = head + pad * 1.6 + Math.max(...B.lists.map(L => L[1].reduce((q, it) => q + itemH(g, it, w, z, L[2]), 0)));
        if (measure) return h;
        g.rect(A.x, y, A.w, h, { c: '#9aa5b1', w: 0.3 }, P.look === 'bw' ? '#ffffff' : B.fill);
        B.lists.forEach((L, i) => {
          const x = A.x + pad + i * (w + gap);
          METRIC.fit(g, L[0], x, y + pad + z * 1.05, w, { size: z * 1.2, bold: true, c: '#2f4a63' });
          drawList(g, P, L[1], x, y + pad + head, w, z, L[2]);
        });
        g.line(A.x + pad + w + gap / 2, y + pad, A.x + pad + w + gap / 2, y + h - pad, { c: '#c4ccd4', w: 0.2 });
        return h;
      }
      function page(g, P, A, idx, D) {
        const f = Math.max(0.35, Math.min(2.6, Math.sqrt(A.w * A.h / (190 * 277)))), many = D.pages.length > 1, last = idx === D.pages.length - 1, steps = D.pages[idx];
        const first = D.pages.slice(0, idx).reduce((n, p) => n + p.length, 0);
        let y = A.y;
        g.layer('Title', () => {
          METRIC.fit(g, D.title, A.x, y + 6.4 * f, A.w - (many ? 26 * f : 0), { size: 7.4 * f, bold: true, c: '#2f4a63' });
          if (many) g.text(TX('Page {1} of {2}', idx + 1, D.pages.length), A.x + A.w, y + 6.4 * f, { size: 3.2 * f, align: 'right', c: INK, free: true });
          y = para(g, D.subs[idx], A.x, y + 11.6 * f, A.w, 3.5 * f, { c: INK }) - 1.6 * f;
        });
        let z = 3.05 * f;
        const need = idx === 0 ? { lists: [['What you need', D.need, true], ['Make it or find it at home', D.home, false]], fill: '#eef5fb' } : null;
        const foot = last ? { lists: [['Make this first', D.make, false], ['If it goes wrong', D.wrong, false]], fill: '#fdf5e6' } : null;
        const hOf = zz => [need, foot].reduce((h, B) => h + (B ? twoLists(g, P, A, 0, zz, B, true) + 3 * f : 0), 0);
        while (hOf(z) > A.h * 0.42 && z > 1.2) z *= 0.95;
        if (need) { const top = y; g.layer('What you need', () => twoLists(g, P, A, top, z, need)); y += twoLists(g, P, A, 0, z, need, true) + 3 * f; }
        let bottom = A.y + A.h;
        if (foot) { const at = bottom - twoLists(g, P, A, 0, z, foot, true); g.layer('First project and help', () => twoLists(g, P, A, at, z, foot)); bottom = at - 3 * f; }
        // the steps: the number of columns and the letter size that give the best pictures
        const H = bottom - y, gap = 3 * f, n = steps.length;
        let best = null;
        for (let cols = 1; cols <= Math.min(6, n); cols++) {
          const rows = Math.ceil(n / cols), w = (A.w - gap * (cols - 1)) / cols, h = (H - gap * (rows - 1)) / rows;
          for (let t = 3.2 * f; t > 1.1 * f; t -= 0.15 * f) {
            const cap = Math.max(...steps.map(q => nLines(g, q[0], w - 10 * f, t))) * t * 1.28 + 2.2 * f, s = Math.min((w - 2 * f) / 62, (h - cap - 1.5 * f) / 42);
            const score = s * (0.55 + 0.45 * t / (3.2 * f));
            if (s > 0 && (!best || score > best.score)) best = { cols, w, h, t, cap, s, score };
          }
        }
        if (!best) return;
        g.layer('Steps', () => steps.forEach((q, i) => {
          const x = A.x + (i % best.cols) * (best.w + gap), yy = y + Math.floor(i / best.cols) * (best.h + gap), ph = best.h - best.cap, r = 2.9 * f, cy = yy + ph + 1.2 * f;
          g.rect(x, yy, best.w, best.h, { c: '#b8c1ca', w: 0.25 }, '#ffffff');
          g.clip(x + 0.2, yy + 0.2, best.w - 0.4, ph + 0.6 * f, () => q[1](kit(g, P, x + best.w / 2, yy + 0.8 * f + ph / 2, best.s)));
          g.circle(x + r + 1.2 * f, cy + r * 0.72, r, null, P.look === 'bw' ? '#333333' : '#2f6ea5');
          g.text(I18N.mark(String(first + i + 1)), x + r + 1.2 * f, cy + r * 0.76, { size: 3.6 * f, bold: true, align: 'center', base: 'middle', c: '#ffffff' });
          para(g, q[0], x + 8.4 * f, cy + best.t * 0.98, best.w - 10 * f, best.t, { c: INK });
        }));
      }
      // D: { title, subs (a line under the title, one per page), need, home, make, wrong, pages: [[[caption, K => picture], ...], ...] }
      function craft(n, id, name, desc, D) {
        D.title = D.title || name;
        defTemplate(n, id, name, CAT, desc,
          [pSel('look', 'Pictures', 'colour', [['colour', 'Colour'], ['bw', 'Black and white']]), pCol('skin', 'Hand colour', '#f0cfae')],
          (g, P, A, i) => { page(g, P, A, i, D); return D.pages.length === 1 ? 'One page: keep it beside you while you work.' : 'Two pages: print them on both sides of one sheet, or lay them side by side.'; },
          { pages: () => D.pages.length });
      }
      return { CAT, kit, craft };
    })();
