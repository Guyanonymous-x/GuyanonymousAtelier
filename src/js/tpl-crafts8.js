    /**
     * LEARN A CRAFT: paper folding (891-895). The same rules as tpl-crafts2.js.
     * Every flat picture is computed by a small folding engine: the paper is a stack of flat layers, and a fold reflects the
     * layers on one side of the crease and lays them on top (valley) or underneath (mountain), in reverse order. So each
     * picture follows from the one before. The paper has a coloured front and a white back.
     */
    (() => {
      const { craft } = CRAFTS;

      // ---------------------------------------------------------------------------------------------------------------
      // ---- the folding engine. A layer: { p: its outline in paper units, M: paper to table (affine), g: times folded }
      // ---- A state: { L: layers from the bottom up, cr: creases in paper units, W, H: the sheet, up: coloured side up }
      // ---------------------------------------------------------------------------------------------------------------
      const F = (() => {
        const ap = (M, q) => [M[0] * q[0] + M[1] * q[1] + M[4], M[2] * q[0] + M[3] * q[1] + M[5]];
        const comp = (P, Q) => [P[0] * Q[0] + P[1] * Q[2], P[0] * Q[1] + P[1] * Q[3], P[2] * Q[0] + P[3] * Q[2], P[2] * Q[1] + P[3] * Q[3], P[0] * Q[4] + P[1] * Q[5] + P[4], P[2] * Q[4] + P[3] * Q[5] + P[5]];
        const inv = M => { const d = M[0] * M[3] - M[1] * M[2], a = M[3] / d, b = -M[1] / d, c = -M[2] / d, e = M[0] / d; return [a, b, c, e, -(a * M[4] + b * M[5]), -(c * M[4] + e * M[5])]; };
        const det = M => M[0] * M[3] - M[1] * M[2];
        // the reflection in the line A-B
        const ref = (A, B) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy, c = (dx * dx - dy * dy) / L, s = 2 * dx * dy / L; return [c, s, s, -c, A[0] - (c * A[0] + s * A[1]), A[1] - (s * A[0] - c * A[1])]; };
        const crs = (A, B, p) => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]);
        const area = p => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
        // keep the part of a polygon on side sg of the line A-B
        const clip = (p, A, B, sg) => {
          const out = [], n = p.length;
          for (let i = 0; i < n; i++) {
            const a = p[i], b = p[(i + 1) % n], da = sg * crs(A, B, a), db = sg * crs(A, B, b);
            if (da >= -1e-9) out.push(a);
            if ((da > 1e-9 && db < -1e-9) || (da < -1e-9 && db > 1e-9)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
          }
          return out.filter((q, i) => { const r = out[(i + 1) % out.length]; return Math.hypot(q[0] - r[0], q[1] - r[1]) > 1e-7; });
        };
        // where the line A-B crosses a convex polygon: [t0, t1] along A-B, or null
        const span = (p, A, B) => {
          let t0 = Infinity, t1 = -Infinity; const dx = B[0] - A[0], dy = B[1] - A[1];
          p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = crs(A, B, a), db = crs(A, B, b);
            if (Math.abs(da) < 1e-9) { const t = ((a[0] - A[0]) * dx + (a[1] - A[1]) * dy) / (dx * dx + dy * dy); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
            if ((da > 1e-9 && db < -1e-9) || (da < -1e-9 && db > 1e-9)) { const u = da / (da - db), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, t = ((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy); t0 = Math.min(t0, t); t1 = Math.max(t1, t); } });
          return t1 - t0 > 1e-6 ? [t0, t1] : null;
        };
        const world = l => l.p.map(q => ap(l.M, q));
        const sheet = (W, H, up) => ({ L: [{ p: [[0, 0], [W, 0], [W, H], [0, H]], M: [1, 0, 0, 1, 0, 0], g: 0 }], cr: [], W, H, up: !!up });
        // fold along A-B (table units). o.side: a point on the side that moves (default: left of A-B); o.mountain: it goes
        // underneath; o.only(layer, i): only these layers move
        const fold = (st, A, B, o) => {
          o = o || {}; const sg = o.side ? Math.sign(crs(A, B, o.side)) : 1, R = ref(A, B), stay = [], moved = [], cr = st.cr.slice();
          st.L.forEach((l, i) => {
            if (o.only && !o.only(l, i)) { stay.push(l); return; }
            const w = world(l), Mi = inv(l.M), keep = clip(w, A, B, -sg), mv = clip(w, A, B, sg);
            if (keep.length > 2 && Math.abs(area(keep)) > 1e-7) stay.push(Object.assign({}, l, { p: keep.map(q => ap(Mi, q)) }));
            if (mv.length > 2 && Math.abs(area(mv)) > 1e-7) {
              moved.push(Object.assign({}, l, { p: mv.map(q => ap(Mi, q)), M: comp(R, l.M), g: l.g + 1 }));
              const s = keep.length > 2 && Math.abs(area(keep)) > 1e-7 ? span(w, A, B) : null;
              if (s) { const P = t => ap(Mi, [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); cr.push([P(s[0]), P(s[1])]); }
            }
          });
          moved.reverse();
          return Object.assign({}, st, { L: o.mountain ? moved.concat(stay) : stay.concat(moved), cr });
        };
        // the same layers as an earlier state, but with all the creases made since: unfolding
        const unfold = (earlier, now) => Object.assign({}, earlier, { cr: now.cr });
        // turn over like a page: left and right swap
        const turn = st => Object.assign({}, st, { L: st.L.map(l => Object.assign({}, l, { M: comp([-1, 0, 0, 1, 0, 0], l.M) })).reverse() });
        const rot = (st, deg) => { const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); return Object.assign({}, st, { L: st.L.map(l => Object.assign({}, l, { M: comp([c, -s, s, c, 0, 0], l.M) })) }); };
        const box = st => { let a = [Infinity, Infinity], b = [-Infinity, -Infinity]; st.L.forEach(l => world(l).forEach(q => { a = [Math.min(a[0], q[0]), Math.min(a[1], q[1])]; b = [Math.max(b[0], q[0]), Math.max(b[1], q[1])]; })); return [a, b]; };
        // a raw edge of the sheet (not a fold): it is drawn a little inside, so that the layers under it show
        const raw = (st, a, b) => [[0, 0], [1, 0]].some(([k]) => false) || [0, st.W].some(x => Math.abs(a[0] - x) < 1e-6 && Math.abs(b[0] - x) < 1e-6) || [0, st.H].some(y => Math.abs(a[1] - y) < 1e-6 && Math.abs(b[1] - y) < 1e-6) || (st.cut || []).some(c => Math.abs(crs(c[0], c[1], a)) < 1e-6 && Math.abs(crs(c[0], c[1], b)) < 1e-6);
        // move some edges of a convex polygon inward by d[i]
        const inset = (p, d) => {
          const sg = area(p) > 0 ? 1 : -1, n = p.length, ln = p.map((a, i) => { const b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -sg * (b[1] - a[1]) / L, ny = sg * (b[0] - a[0]) / L; return [[a[0] + nx * d[i], a[1] + ny * d[i]], [b[0] + nx * d[i], b[1] + ny * d[i]]]; });
          return p.map((q, i) => { const A = ln[(i + n - 1) % n], B = ln[i], r = [A[1][0] - A[0][0], A[1][1] - A[0][1]], s = [B[1][0] - B[0][0], B[1][1] - B[0][1]], D = r[0] * s[1] - r[1] * s[0];
            if (Math.abs(D) < 1e-9) return B[0]; const t = ((B[0][0] - A[0][0]) * s[1] - (B[0][1] - A[0][1]) * s[0]) / D; return [A[0][0] + r[0] * t, A[0][1] + r[1] * t]; });
        };
        // a segment cut to a convex polygon
        const segIn = (a, b, p) => {
          const sg = area(p) > 0 ? 1 : -1; let t0 = 0, t1 = 1;
          for (let i = 0; i < p.length; i++) { const e = p[i], f = p[(i + 1) % p.length], nx = -sg * (f[1] - e[1]), ny = sg * (f[0] - e[0]), num = nx * (a[0] - e[0]) + ny * (a[1] - e[1]), den = nx * (b[0] - a[0]) + ny * (b[1] - a[1]);
            if (Math.abs(den) < 1e-12) { if (num < 0) return null; continue; } const t = -num / den; if (den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); }
          return t1 - t0 > 1e-4 ? [[a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1]] : null;
        };
        // draw a state, fitted into a box w x h about (x, y) of the picture. o.k: a fixed size; o.paint(layer, world, front): a fill
        // o.next: [A, B, 'v' | 'm'] the fold to make now; returns m, which turns table units into picture units
        const draw = (K, st, o) => {
          o = o || {}; const [a, b] = box(st), k = o.k || Math.min((o.w || 36) / (b[0] - a[0]), (o.h || 32) / (b[1] - a[1]), o.max || 99);
          const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, x0 = o.x || 0, y0 = o.y || 0, m = q => [x0 + (q[0] - cx) * k, y0 + (q[1] - cy) * k];
          const front = K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a;
          st.L.forEach((l, li) => {
            const w = world(l), up = (det(l.M) > 0) === st.up, pic = w.map(m);
            const d = l.p.map((q, i) => raw(st, q, l.p[(i + 1) % l.p.length]) ? Math.min(l.g, 3) * (o.gap || 0.45) : 0), sh = inset(pic, d);
            const fill = (o.paint && o.paint(l, w, up, li)) || (up ? front : '#ffffff');
            K.area(sh, fill, { w: 0.4 });
            const Mi = inv(l.M);
            st.cr.forEach(c => {
              const s = segIn(c[0], c[1], l.p); if (!s) return;
              if (l.p.some((e, i) => { const f = l.p[(i + 1) % l.p.length]; return Math.abs(crs(e, f, s[0])) < 1e-6 * Math.hypot(f[0] - e[0], f[1] - e[1]) && Math.abs(crs(e, f, s[1])) < 1e-6 * Math.hypot(f[0] - e[0], f[1] - e[1]); })) return;
              const t = segIn(m(ap(l.M, s[0])), m(ap(l.M, s[1])), inset(sh, sh.map(() => 0.15))); if (t) K.line(t, { w: 0.22 });
            });
            if (o.on) o.on(l, w, m, li);
          });
          if (o.next) [].concat(Array.isArray(o.next[0][0]) ? o.next : [o.next]).forEach(n => foldLine(K, st, m, n[0], n[1], n[2]));
          return m;
        };
        // the fold to make: dashed (valley) or dash-dot (mountain), a little longer than the paper it crosses
        const foldLine = (K, st, m, A, B, t) => {
          let t0 = Infinity, t1 = -Infinity; st.L.forEach(l => { const s = span(world(l), A, B); if (s) { t0 = Math.min(t0, s[0]); t1 = Math.max(t1, s[1]); } });
          if (t0 > t1) return; const P = t => m([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]), p = P(t0), q = P(t1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
          const e = [[p[0] - ux * 1.6, p[1] - uy * 1.6], [q[0] + ux * 1.6, q[1] + uy * 1.6]];
          K.line(e, { w: 1.3, c: '#ffffff' }); K.line(e, { w: 0.55, dash: t === 'm' ? [2.2, 0.9, 0.4, 0.9] : [1.8, 1.1] });
        };
        // a red arrow from P to Q (table units) that bows to one side
        const arrow = (K, m, P, Q, bow, o) => { const p = m(P), q = m(Q), n = [-(q[1] - p[1]), q[0] - p[0]], b = bow == null ? 0.3 : bow; K.arrow([p, [(p[0] + q[0]) / 2 + n[0] * b, (p[1] + q[1]) / 2 + n[1] * b], q], o); };
        return { sheet, fold, unfold, turn, rot, draw, arrow, box, world, ap, foldLine, inset, area };
      })();

      // ---- signs ----
      // turn over: a looped arrow
      const turnSign = (K, x, y, t) => {
        const p = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.95 + 1.15 * i / 14); p.push([x + 5 * Math.cos(a), y + 3.4 * Math.sin(a)]); }
        K.arrow(p, { size: 2.4 }); K.line([[x + 4.3, y + 2.3], [x + 1, y + 3.6], [x - 3.6, y + 2.6]], { smooth: true, w: 0.8, c: K.C.arrow, dash: [1, 0.8] });
        K.label(t || 'turn over', x, y + 8.4, { size: 2.6 });
      };
      CRAFTS.fold = { F, turnSign };
      const pencil = (K, x, y, deg) => { const q = K.move([[0, 0], [3.2, -1.1], [3.2, 1.1]], x, y, deg); K.area(q, K.C.wood); K.area(K.move([[0, 0], [1.1, -0.38], [1.1, 0.38]], x, y, deg), '#555555'); const r = K.move([[3.2, -1.1], [18, -1.1], [18, 1.1], [3.2, 1.1]], x, y, deg); K.area(r, K.C.d); K.area(K.move([[18, -1.1], [20.4, -1.1], [20.4, 1.1], [18, 1.1]], x, y, deg), K.C.red); };
      // some lines of writing
      const scribble = (K, pts, c) => pts.forEach(q => K.line([[q[0], q[1]], [q[0] + q[2] * 0.3, q[1] - 0.3], [q[0] + q[2] * 0.55, q[1] + 0.2], [q[0] + q[2], q[1] - 0.2]], { smooth: true, w: 0.35, c: c || '#555555' }));

      // ---------------------------------------------------------------------------------------------------------------
      // ---- 831 the fortune teller ----
      // ---------------------------------------------------------------------------------------------------------------
      const LET = 27.9 / 21.6;
      const ft = (() => {
        const s = {};
        s.letter = F.fold(F.sheet(1, LET, false), [1, 0], [0, 1], { side: [0, 0] });
        s.sq = Object.assign(F.sheet(1, 1, false), { cr: [[[1, 0], [0, 1]]] });                 // cut: coloured side down, one diagonal
        s.diag = F.unfold(s.sq, F.fold(s.sq, [0, 0], [1, 1], { side: [0, 1] }));                  // both diagonals
        const four = (st, c, h) => [[0, -1], [1, 0], [0, 1], [-1, 0]].reduce((t, d) => { const n = [-d[1], d[0]], P = [c[0] + d[0] * h, c[1] + d[1] * h]; return F.fold(t, [P[0] - n[0] * h, P[1] - n[1] * h], [P[0] + n[0] * h, P[1] + n[1] * h], { side: [c[0] + d[0] * 2 * h, c[1] + d[1] * 2 * h] }); }, st);
        s.c1 = [[0.5, 0], [0.5, 0.5]]; // (unused names keep the corner order clear)
        s.corners = [[0, 0], [1, 0], [1, 1], [0, 1]].reduce((t, c) => F.fold(t, [c[0] === 0 ? 0.5 : 0.5, c[1]], [c[0], 0.5], { side: c }), s.diag);
        s.turned = F.turn(s.corners);                                                               // coloured side up, x from -1 to 0
        s.C = [-0.5, 0.5];
        s.small = four(s.turned, s.C, 0.25);
        const half = F.fold(s.small, [-0.5, 0], [-0.5, 1], { side: [-0.7, 0.5] });
        const half2 = F.fold(F.unfold(s.small, half), [-1, 0.5], [0, 0.5], { side: [-0.5, 0.3] });
        s.flaps = F.unfold(s.small, half2);                                                         // the four white flaps, with both middle creases
        s.pockets = F.turn(s.flaps);                                                                // the four coloured squares
        // the top flap open again: the other three folded
        const three = [[1, 0], [0, 1], [-1, 0]].reduce((t, d) => { const n = [-d[1], d[0]], P = [s.C[0] + d[0] * 0.25, s.C[1] + d[1] * 0.25]; return F.fold(t, [P[0] - n[0] * 0.25, P[1] - n[1] * 0.25], [P[0] + n[0] * 0.25, P[1] + n[1] * 0.25], { side: [s.C[0] + d[0] * 0.5, s.C[1] + d[1] * 0.5] }); }, s.turned);
        s.open1 = F.unfold(three, s.flaps);
        return s;
      })();
      // the eight numbers on the flap side, clockwise from the top left; centroids of the eight small triangles
      const NUMS = (C, h) => { const out = []; for (let j = 0; j < 8; j++) { const a = (-112.5 + 45 * j) * DEG, r = h * 0.62; out.push([C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]); } return out; };
      const COLS = K => [K.C.a, K.C.b, K.C.c, K.C.d], CNAMES = ['blue', 'orange', 'green', 'yellow'];

      // ---- the fortune teller standing up, seen from the front and above. op: [left-right, front-back] opening, 0..1 ----
      // point k stands in the direction 45 + 90k degrees (x right, y away from you, z up). Its outside is one coloured square,
      // folded along its diagonal; its two inside faces are the halves of two number flaps.
      const FT3 = (V, o) => {
        o = o || {}; const ox = o.ox || 0, oy = o.oy || 0, S = o.s || 1, X0 = o.x || 0, Y0 = o.y || 0, t = (o.tilt || 58) * DEG, yaw = (o.yaw == null ? 0 : o.yaw) * DEG;
        const cols = COLS(V), H = 7, Rs = 8, Rb = 8 * Math.SQRT2, Zs = 2.2, Rt = 0.25;
        const P = (r, deg, z) => [r * Math.cos(deg * DEG), r * Math.sin(deg * DEG), z];
        // group shift: left/right halves move apart by ox, front/back halves by oy, the tips spreading most
        const mv = (v, k, side) => { const phi = 45 + 90 * k, sx = Math.sign(Math.cos(phi * DEG)), sy = Math.sign(Math.sin(phi * DEG)), f = v[2] / H; return [v[0] + sx * ox * (0.6 + 4.6 * f), v[1] + sy * oy * (0.6 + 4.6 * f), v[2]]; };
        const faces = [];
        for (let k = 0; k < 4; k++) {
          const phi = 45 + 90 * k, T = P(Rt, phi, H), B = P(Rb, phi, 0), I = [0, 0, -1.5], col = cols[[1, 0, 3, 2][k]];
          [-45, 45].forEach(d => {
            const Sd = P(Rs, phi + d, Zs), j = Math.round((((-(phi + d / 2) + 112.5) % 360) + 360) % 360 / 45) % 8;
            faces.push({ v: [T, Sd, B].map(q => mv(q, k)), ref: mv([0, 0, -6], k), c: col, k });
            faces.push({ v: [T, Sd, I].map(q => mv(q, k)), ref: mv(B, k), c: 'paper', n: j + 1, inner: true, k });
          });
        }
        const rz = v => [v[0] * Math.cos(yaw) - v[1] * Math.sin(yaw), v[0] * Math.sin(yaw) + v[1] * Math.cos(yaw), v[2]];
        const pr = v => { const r = rz(v); return [X0 + S * r[0], Y0 - S * (r[2] * Math.cos(t) + r[1] * Math.sin(t))]; };
        const dep = v => { const r = rz(v); return r[1] * Math.cos(t) - r[2] * Math.sin(t); };
        const cam = [0, Math.cos(t), -Math.sin(t)];
        // each face's normal points away from its ref point: the outside of a point, or the number side of a flap
        faces.forEach(f => { f.d = f.v.reduce((s, q) => s + dep(q), 0) / 3; const a = rz(f.v[0]), b = rz(f.v[1]), c = rz(f.v[2]), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const g = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3], r = rz(f.ref);
          if (n[0] * (g[0] - r[0]) + n[1] * (g[1] - r[1]) + n[2] * (g[2] - r[2]) < 0) n = n.map(x => -x);
          const L = Math.hypot(...n); f.n3 = n.map(x => x / L); f.vis = f.n3[0] * cam[0] + f.n3[1] * cam[1] + f.n3[2] * cam[2] < 0; });
        if (o.under) o.under(pr, [0, 1, 2, 3].map(k => mv(P(Rb * 0.6, 45 + 90 * k, 0), k)));
        faces.sort((a, b) => b.d - a.d).forEach(f => {
          const p = f.v.map(pr), light = 0.78 + 0.22 * Math.max(0, f.n3[0] * -0.4 + f.n3[2] * 0.8 - f.n3[1] * 0.3);
          const pc = V.C.a === '#ffffff' ? '#cfcfcf' : V.C.a, fill = f.vis ? V.shade(f.c === 'paper' ? pc : f.c, light) : '#f4f4f4';
          V.area(p, fill, { w: 0.4 });
          if (f.inner && f.vis && f.n && (ox > 0.2 || oy > 0.2)) { const c = [(p[0][0] + p[1][0] * 1.2 + p[2][0] * 0.8) / 3, (p[0][1] + p[1][1] * 1.2 + p[2][1] * 0.8) / 3]; V.label(I18N.mark(String(f.n)), c[0], c[1] + 1, { size: 2.4 }); }
          if (!f.inner && f.vis) V.line([p[0], p[2]], { w: 0.22 });
        });
        return pr;
      };
      // the fortune teller seen from above, no hands (Dave: hands only where they really help). ox, oy: how far it is open.
      // Gives back the four pockets in picture units: back right, back left, front left, front right.
      const held = (K, ox, oy, o) => {
        o = o || {}; const V = K.view(1, 0, o.dy == null ? -4 : o.dy); let pk = [];
        FT3(V, { s: o.s || 1.25, ox, oy, tilt: o.tilt, under: (pr, B) => { pk = B.map(q => pr(q)); } });
        return pk.map(q => [q[0], q[1] - (o.dy == null ? -4 : o.dy)]);
      };
      // a finger going up into a pocket from below: a short arrow that stops at the paper
      const push = (K, x, y0, y1) => K.arrow([[x, y0], [x, y1]]);

      craft(891, 'learn-fortune-teller', 'Paper fortune teller', 'Two pages of pictures: fold a square of paper into a fortune teller (cootie catcher), number it, write the fortunes and play.', {
        subs: ['Fold one square of paper into a game that opens two ways. Coloured paper looks best, but any paper works.',
          'Write on it, then play with a friend. Keep the fortunes short and kind.'],
        need: [['card', 'A square of thin paper, about 20 cm, coloured on one side'], ['scissors', 'Scissors, or fold and tear'], ['pencil', 'A pencil or felt pens']],
        home: ['A square from Letter paper (21.6 x 27.9 cm): fold the top corner down to the side, cut off the strip. It is 21.6 cm.', 'Any thin paper works: printer paper, a magazine page, wrapping paper. Card is too stiff.', 'Plain white paper? Colour the four squares at step 10.'],
        make: ['A sums teller: write sums on the flaps and the answers under them.', 'A tiny one from a sticky note, and a giant one from a sheet of newspaper.'],
        wrong: ['Corners will not meet? Leave a hair of space in the middle: it folds more easily.', 'It will not open? Press every crease hard with a fingernail and fold step 6 again.', 'Numbers on the squares? They go on the triangle side, the inside.'],
        pages: [[
          ['Letter paper, coloured side down: fold the top corner to the right edge. Cut off the strip below.', K => {
            const m = F.draw(K, ft.letter, { x: -5, y: 0, h: 34, w: 30 }), L = (a, b) => K.line([m(a), m(b)], { w: 0.4, dash: [0.6, 0.8] });
            L([0, 0], [1, 0]); L([0, 0], [0, 1]);
            F.foldLine(K, ft.letter, m, [-0.1, 1], [1.1, 1], 'v');
            F.arrow(K, m, [0.08, 0.06], [0.93, 0.9], -0.25);
            const c = m([1, 1]); K.scissors(c[0] + 6.8, c[1], 180, 0.62);
            const b = m([0, LET]), r = m([1, LET]); K.label('21.6 cm', (b[0] + r[0]) / 2, b[1] + 4);
            K.label('cut', c[0] + 10, c[1] - 4.6); K.label('strip', (b[0] + r[0]) / 2, (c[1] + b[1]) / 2 + 1, { size: 2.4 });
          }],
          ['Open it out: a square. Fold the other diagonal, corner to corner, and open it again.', K => {
            const m = F.draw(K, ft.sq, { x: 0, y: 0, h: 33, next: [[0, 0], [1, 1], 'v'] });
            F.arrow(K, m, [0.06, 0.94], [0.93, 0.07], 0.22); K.label('white side up', 0, 19.6, { size: 2.4 });
          }],
          ['Fold all four corners in to the middle, where the creases cross.', K => {
            const C = [0.5, 0.5], m = F.draw(K, ft.diag, { x: 0, y: 0, h: 33, next: [[[0.5, 0], [0, 0.5], 'v'], [[0.5, 0], [1, 0.5], 'v'], [[1, 0.5], [0.5, 1], 'v'], [[0.5, 1], [0, 0.5], 'v']] });
            [[0, 0], [1, 0], [1, 1], [0, 1]].forEach((c, i) => F.arrow(K, m, [c[0] * 0.92 + 0.04, c[1] * 0.92 + 0.04], [C[0] + (c[0] - 0.5) * 0.12, C[1] + (c[1] - 0.5) * 0.12], 0.14));
          }],
          ['Turn it over, like a page. The folded corners are now underneath.', K => {
            F.draw(K, ft.turned, { x: 8, y: 0, h: 30 }); turnSign(K, -19, -4);
          }],
          ['Fold the four new corners in to the middle again.', K => {
            const C = ft.C, m = F.draw(K, ft.turned, { x: 0, y: 0, h: 33, next: [[[-0.75, 0.25], [-0.25, 0.25], 'v'], [[-0.25, 0.25], [-0.25, 0.75], 'v'], [[-0.25, 0.75], [-0.75, 0.75], 'v'], [[-0.75, 0.75], [-0.75, 0.25], 'v']] });
            [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(d => F.arrow(K, m, [C[0] + d[0] * 0.45, C[1] + d[1] * 0.45], [C[0] + d[0] * 0.06, C[1] + d[1] * 0.06], 0.16));
          }],
          ['Fold it in half, flaps inside, and open it again. Do the same the other way.', K => {
            const m = F.draw(K, ft.small, { x: 0, y: 0, h: 30, next: [[[-0.5, 0.2], [-0.5, 0.8], 'v'], [[-0.8, 0.5], [-0.2, 0.5], 'v']] });
            F.arrow(K, m, [-0.7, 0.27], [-0.3, 0.27], -0.32); const a = m([-0.5, 0.2]), b = m([-0.8, 0.5]); K.num(1, a[0], a[1] - 2.4); K.num(2, b[0] - 2.4, b[1]);
          }],
          ['Turn it over. Four small squares: under each one is a pocket for a finger.', K => {
            const m = F.draw(K, ft.pockets, { x: 7, y: 0, h: 30 }); turnSign(K, -20, -4);
            const c = m([0.5, 0.5]); K.arrow([[c[0] + 9, c[1] + 15], [c[0] + 4, c[1] + 6], [c[0] + 1.8, c[1] + 1.8]]); K.label('pocket', c[0] + 12, c[1] + 18.4, { size: 2.6 });
          }]
        ], [
          ['Triangle side up: write the numbers 1 to 8, one in each small triangle.', K => {
            const m = F.draw(K, ft.flaps, { x: -4, y: 0, h: 33 }); NUMS(ft.C, 0.25).forEach((q, i) => { const p = m(q); K.label(I18N.mark(String(i + 1)), p[0], p[1] + 1.1, { size: 3.2 }); });
            pencil(K, 15, -8, -35);
          }],
          ['Lift each flap. Under it, write a short, kind fortune behind each number: eight in all.', K => {
            const m = F.draw(K, ft.open1, { x: 0, y: 0, h: 34 }); NUMS(ft.C, 0.25).forEach((q, i) => { if (i > 1) { const p = m(q); K.label(I18N.mark(String(i + 1)), p[0], p[1] + 1.1, { size: 3 }); } });
            const a = m([-0.585, 0.315]), b = m([-0.415, 0.315]); scribble(K, [[a[0] - 2.4, a[1] - 1, 4], [a[0] - 1.6, a[1] + 1.2, 3], [b[0] - 1.6, b[1] - 1, 4], [b[0] - 1.4, b[1] + 1.2, 3]]);
            const l = m([-0.75, 0.3]); K.label('fortunes', l[0] - 9, l[1] + 1, { size: 2.5 }); K.line([[l[0] - 4.4, l[1]], [a[0] - 3, a[1]]], { w: 0.3 }); pencil(K, b[0] + 2.4, b[1] + 0.6, -40);
            const f = m([-0.5, 0.06]); K.label('flap', f[0] + 9, f[1], { size: 2.5 });
          }],
          ['Close the flap. Turn it over and colour each square a different colour. Write its name on it.', K => {
            const cols = COLS(K), m = F.draw(K, ft.pockets, { x: 7, y: 0, h: 30, paint: (l, w, up) => { if (!up) return null; const c = w.reduce((s, q) => [s[0] + q[0] / w.length, s[1] + q[1] / w.length], [0, 0]); return cols[(c[1] < 0.5 ? 0 : 2) + ((c[0] < 0.5) === (c[1] < 0.5) ? 0 : 1)]; } });
            turnSign(K, -20, -4); [[0.33, 0.33], [0.67, 0.33], [0.67, 0.67], [0.33, 0.67]].forEach((q, i) => { const p = m(q); K.label(CNAMES[i], p[0], p[1] + 1, { size: 2.5 }); });
          }],
          ['Push your thumbs and first fingers up into the four pockets. Pinch the points together.', K => {
            const p = held(K, 0, 0); push(K, p[2][0] + 1, 16, 4.8); push(K, p[1][0] - 5, 16, 4.8); push(K, p[3][0] - 1, 16, 4.8); push(K, p[0][0] + 5, 16, 4.8);
            K.label('thumbs', 0, 19, { size: 2.5 }); K.label('first', -20, 10, { size: 2.5 }); K.label('fingers', -20, 13, { size: 2.5 }); K.label('first', 20, 10, { size: 2.5 }); K.label('fingers', 20, 13, { size: 2.5 });
          }],
          ['Pull your hands apart: it opens one way, and 4 numbers show inside.', K => {
            held(K, 1, 0); K.arrow([[-13, 13], [-22, 13]]); K.arrow([[13, 13], [22, 13]]); K.label('pull apart', 0, 15, { size: 2.5 });
          }],
          ['Hands together, then spread your first fingers away from your thumbs: it opens the other way.', K => {
            held(K, 0, 1, { tilt: 78 }); K.arrow([[-14, -2], [-14, -11]]); K.arrow([[-14, 2], [-14, 11]]); K.arrow([[14, -2], [14, -11]]); K.arrow([[14, 2], [14, 11]]);
          }],
          ['Play: a friend picks a colour. Spell it out, opening one way, then the other, for each letter.', K => {
            const V = K.view(1, -5, 0); FT3(V, { oy: 1, s: 1.4, tilt: 78 });
            [...I18N.T('green').toUpperCase()].forEach((c, i) => { K.circ(21, -14 + i * 6.2, 2.4, i < 3 ? '#ffffff' : '#ffffff', { w: 0.35 }); K.label(I18N.mark(c), 21, -13 + i * 6.2, { size: 2.8 }); });
            K.label('1 letter,', 21, 18, { size: 2.3 }); K.label('1 move', 21, 21, { size: 2.3 });
          }],
          ['The friend picks a number they can see. Lift that flap and read the fortune under it.', K => {
            const m = F.draw(K, ft.open1, { x: 0, y: 0, h: 34 }); NUMS(ft.C, 0.25).forEach((q, i) => { if (i > 1) { const p = m(q); K.label(I18N.mark(String(i + 1)), p[0], p[1] + 1.1, { size: 3 }); } });
            const a = m([-0.575, 0.3]), b = m([-0.425, 0.3]); K.label('You will', a[0] - 0.6, a[1] - 0.3, { size: 1.7 }); K.label('find a coin', a[0] - 0.6, a[1] + 1.8, { size: 1.7 }); K.label('Sing a', b[0] + 0.6, b[1] - 0.3, { size: 1.7 }); K.label('song!', b[0] + 0.6, b[1] + 1.8, { size: 1.7 });
            const f = m([-0.5, 0.06]); K.label('lift', f[0] + 8, f[1] + 1, { size: 2.5 }); F.arrow(K, m, [-0.5, 0.25], [-0.5, 0.03], 0.3);
          }]
        ]]
      });

      // ---------------------------------------------------------------------------------------------------------------
      // ---- 832 the paper boat: the hat, the boat, the snapping mouth ----
      // ---------------------------------------------------------------------------------------------------------------
      const bt = (() => {
        const s = {}, h = LET, y0 = h / 2, yb = y0 + 0.5;
        s.sheet = F.sheet(1, h, false);                                                              // Letter, coloured side down
        s.half = F.fold(s.sheet, [0, y0], [1, y0], { side: [0.5, 0] });                                // top edge down to the bottom
        s.mid = F.unfold(s.half, F.fold(s.half, [0.5, 0], [0.5, 2], { side: [0, 1] }));                // the middle creased
        s.corn = F.fold(F.fold(s.mid, [0.5, y0], [0, yb], { side: [0, y0] }), [0.5, y0], [1, yb], { side: [1, y0] });
        s.brim = F.fold(s.corn, [0, yb], [1, yb], { side: [0.5, h], only: l => l.g >= 1 });          // the front strip up
        s.back = F.turn(s.brim);                                                                       // x now from -1 to 0
        s.hat = F.fold(s.back, [-1, yb], [0, yb], { side: [-0.5, h], only: l => l.g === 0 });         // the back strip up
        s.y0 = y0; s.yb = yb;
        // the brim's ends tucked behind, along the hat's slanted edges
        s.tuck = F.fold(F.fold(s.hat, [-0.5, y0], [-1, yb], { side: [-0.99, yb - 0.05], mountain: true }), [-0.5, y0], [0, yb], { side: [-0.01, yb - 0.05], mountain: true });
        return s;
      })();
      // the hat opened and flattened the other way: a square on its corner, top T(0,0), r its half-width. Front and back each
      // have the two brim halves on their lower half, meeting in the middle. k marks the front (f) and back (b) layers.
      const dia = r => {
        const D = [[0, 0], [r, r], [0, 2 * r], [-r, r]], id = [1, 0, 0, 1, 0, 0], L = (p, k) => ({ p, M: id, g: 1, k });
        return { L: [L([[-r, r], [0, 2 * r], [0, r]], 'b'), L([[0, r], [0, 2 * r], [r, r]], 'b'), L(D, 'b'), L(D, 'f'), L([[-r, r], [0, r], [0, 2 * r]], 'f'), L([[0, r], [r, r], [0, 2 * r]], 'f')], cr: [], W: 99, H: 99, up: true };
      };
      const bd = (() => {
        const s = {}, r = 0.354;
        s.sq = dia(r);
        s.one = F.fold(s.sq, [-1, r], [1, r], { side: [0, 2 * r], only: l => l.k === 'f' });          // front point up to the top
        s.two = F.fold(F.turn(s.one), [-1, r], [1, r], { side: [0, 2 * r], only: l => l.k === 'b' });
        s.small = dia(0.25);
        return s;
      })();
      // the boat, seen from the side and a little above. Its outside is coloured, its inside white. (X, Y): the middle of its bottom
      const BOAT = (K, X, Y, sz, o) => {
        o = o || {}; const pr = v => [X + sz * (v[0] + 0.22 * v[1]), Y - sz * (v[2] + 0.5 * v[1])], pc = K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a;
        const w = 0.15, wb = 0.09, E1 = [-0.5, 0, 0.27], E2 = [0.5, 0, 0.27], Mn = [0, -w, 0.15], Mf = [0, w, 0.15];
        const Bn1 = [-0.21, -wb, 0], Bn2 = [0.21, -wb, 0], Bf1 = [-0.21, wb, 0], Bf2 = [0.21, wb, 0];
        K.area([E1, Mf, E2, Bf2, Bf1].map(pr), '#ffffff', { w: 0.4 });                                   // the far side, seen from inside
        K.area([[0, 0, 0.42], [0.2, 0, 0.08], [-0.2, 0, 0.08]].map(pr), K.shade(pc, 0.9), { w: 0.4 });   // the sail
        K.line([[0, 0, 0.42], [0, 0, 0.08]].map(pr), { w: 0.22 });
        K.area([E1, Mn, E2, Bn2, Bn1].map(pr), pc, { w: 0.45 });                                       // the near side
                return pr;
      };
      // water: a few waves
      const waves = (K, x0, x1, y, n) => { for (let j = 0; j < (n || 2); j++) { const p = []; for (let x = x0 + j * 3; x <= x1 - (1 - j) * 3; x += 0.5) p.push([x, y + j * 3 + 0.7 * Math.sin((x - x0) * 0.9)]); K.line(p, { w: 0.5, c: K.C.a === '#ffffff' ? '#777777' : K.C.a }); } };
      // the snapping mouth from the side: hinge at (X, Y) on the right, the tips sz to the left; open: how far apart, in degrees
      const SNAP = (K, X, Y, sz, open) => {
        const pc = K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a, a = (open || 0) * DEG / 2, R = (q, b) => [X + sz * (q[0] * Math.cos(b) - q[1] * Math.sin(b)), Y + sz * (q[0] * Math.sin(b) + q[1] * Math.cos(b))];
        const up = q => R(q, a), dn = q => R(q, -a);
        if (open) K.area([[0, 0], [-1, 0]].map(up).concat([dn([-1, 0])]), '#ffffff', { w: 0.4 });     // the inside of the mouth
        K.area([[0, 0], [-1, 0], [-0.5, 0.5]].map(dn), K.shade(pc, 0.85), { w: 0.45 }); K.line([[-0.5, 0.5], [-0.5, 0]].map(dn), { w: 0.22 });
        K.area([[0, 0], [-1, 0], [-0.5, -0.5]].map(up), pc, { w: 0.45 }); K.line([[-0.5, -0.5], [-0.5, 0]].map(up), { w: 0.22 });
        const e = up([-0.28, -0.16]); K.circ(e[0], e[1], 0.9, '#ffffff', { w: 0.35 }); K.circ(e[0], e[1], 0.35, '#333333', { w: 0.1 });
        return { up, dn };
      };

      craft(892, 'learn-paper-boat', 'Paper hat, boat and snapper', 'Two pages of pictures: fold one sheet of paper into a hat, change the hat into a boat that floats, then the boat into a snapping mouth.', {
        subs: ['One sheet of paper becomes a hat. Keep going and the hat becomes a boat.', 'From the hat to the boat, then the boat to a snapping mouth.'],
        need: [['paper', 'A sheet of Letter paper (21.6 x 27.9 cm) or other thin paper'], ['paper', 'A hat to wear: a big sheet, 28 x 43 cm, or a double sheet of newspaper']],
        home: ['Letter paper gives a hat for a doll and a boat about 21 cm long.', 'Newspaper, wrapping paper or a magazine page all work.', 'Rub wax crayon on the outside of the boat to slow the leaks.'],
        make: ['How many coins will your boat carry before it sinks?', 'Make a fleet in different sizes and race them in a tub of water. An adult stays near the water.'],
        wrong: ['The ends stick out at step 8? Fold the brim corners behind first (step 7).', 'The boat will not open? Pull the two top points, not the bottom ones, and pull slowly.', 'It tears in the middle? Thinner paper, and press the creases flat before you pull.'],
        pages: [[
          ['Letter paper, coloured side down. Fold the top edge down to the bottom edge.', K => {
            const m = F.draw(K, bt.sheet, { x: 0, y: 0, h: 34, next: [[0, bt.y0], [1, bt.y0], 'v'] });
            F.arrow(K, m, [0.3, 0.03], [0.3, LET - 0.04], 0.22);
          }],
          ['Fold it in half the other way and open it again: a crease down the middle.', K => {
            const m = F.draw(K, bt.half, { x: 0, y: 0, w: 38, h: 26, next: [[0.5, 0], [0.5, 2], 'v'] }); F.arrow(K, m, [0.05, bt.y0 + 0.5], [0.95, bt.y0 + 0.5], -0.3);
            K.label('folded edge', 0, -17, { size: 2.4 });
          }],
          ['Fold the two top corners down to the middle crease.', K => {
            const y0 = bt.y0, m = F.draw(K, bt.mid, { x: 0, y: 0, w: 38, h: 26, next: [[[0.5, y0], [0, y0 + 0.5], 'v'], [[0.5, y0], [1, y0 + 0.5], 'v']] });
            F.arrow(K, m, [0.03, y0 + 0.03], [0.45, y0 + 0.4], -0.25); F.arrow(K, m, [0.97, y0 + 0.03], [0.55, y0 + 0.4], 0.25);
          }],
          ['Fold the top layer of the bottom strip up, over the triangle.', K => {
            const yb = bt.yb, m = F.draw(K, bt.corn, { x: 0, y: 0, w: 38, h: 26, next: [[0, yb], [1, yb], 'v'] }); F.arrow(K, m, [0.8, LET - 0.03], [0.8, yb - 0.12], 0.3);
            K.label('top layer only', 0, 18.4, { size: 2.4 });
          }],
          ['Turn it over. Fold the other strip up the same way.', K => {
            const yb = bt.yb, m = F.draw(K, bt.back, { x: 6, y: 0, w: 36, h: 26, next: [[-1, yb], [0, yb], 'v'] }); F.arrow(K, m, [-0.2, LET - 0.03], [-0.2, yb - 0.12], -0.3);
            turnSign(K, -22, -6);
          }],
          ['A hat! Open it at the bottom to wear it. From Letter paper it fits a doll; from newspaper, you.', K => {
            const m = F.draw(K, bt.hat, { x: -8, y: 0, w: 34, h: 26 }); const a = m([-0.5, LET]); K.arrow([[a[0] - 7, a[1] + 5], [a[0] - 3, a[1] + 1.2]]); K.arrow([[a[0] + 7, a[1] + 5], [a[0] + 3, a[1] + 1.2]]);
            K.label('open', a[0], a[1] + 5.6, { size: 2.5 });
          }],
          ['For the boat: fold the ends of the brim behind, on both sides, along the hat\'s edges.', K => {
            const y0 = bt.y0, yb = bt.yb, m = F.draw(K, bt.hat, { x: 0, y: 0, w: 40, h: 28, next: [[[-0.5, y0], [-1, yb], 'm'], [[-0.5, y0], [0, yb], 'm']] });
            const L = m([-1, yb - 0.07]), R = m([0, yb - 0.07]); K.arrow([[L[0] + 1, L[1] - 3.2], [L[0] - 3.4, L[1] - 1.6], [L[0] - 2.4, L[1] + 3]]); K.arrow([[R[0] - 1, R[1] - 3.2], [R[0] + 3.4, R[1] - 1.6], [R[0] + 2.4, R[1] + 3]]);
            K.label('behind', L[0] - 7.4, L[1] - 3.4, { size: 2.4 }); K.label('behind', R[0] + 7.4, R[1] - 3.4, { size: 2.4 });
          }]
        ], [
          ['Open it at the bottom. Push the two ends together and flatten it: a square.', K => {
            const m = F.draw(K, bt.tuck, { x: -16, y: 2, w: 22, h: 18 }), b = m([-0.5, bt.yb]);
            K.arrow([[b[0] - 9, b[1] - 1], [b[0] - 5, b[1] + 3], [b[0] - 1.6, b[1] + 3.4]]); K.arrow([[b[0] + 9, b[1] - 1], [b[0] + 5, b[1] + 3], [b[0] + 1.6, b[1] + 3.4]]);
            K.arrow([[-2, 0], [3, 0]], { size: 2.2 }); F.draw(K, bd.sq, { x: 17, y: 0, h: 26 });
          }],
          ['Fold the front bottom point up to the top. Turn it over and do the same.', K => {
            const m = F.draw(K, bd.sq, { x: -12, y: 0, h: 30, next: [[-1, 0.354], [1, 0.354], 'v'] }); F.arrow(K, m, [0.05, 0.66], [0.05, 0.05], 0.12);
            turnSign(K, 15, -11); K.arrow([[8, 8], [13, 8]], { size: 2.2 }); F.draw(K, bd.two, { x: 22, y: 6, h: 10 });
          }],
          ['Open it at the bottom again. Push the ends together and flatten it: a smaller square.', K => {
            const m = F.draw(K, bd.two, { x: -16, y: 2, w: 28, h: 15 }), b = m([0, 0.354]);
            K.arrow([[b[0] - 11, b[1] + 1], [b[0] - 6, b[1] + 5], [b[0] - 1.6, b[1] + 5]]); K.arrow([[b[0] + 11, b[1] + 1], [b[0] + 6, b[1] + 5], [b[0] + 1.6, b[1] + 5]]);
            K.arrow([[-1, 0], [4, 0]], { size: 2.2 }); F.draw(K, bd.small, { x: 18, y: 0, h: 24 });
          }],
          ['Take the two loose points at the top and pull them gently apart. The boat opens out.', K => {
            const m = F.draw(K, bd.small, { x: -14, y: 2, h: 26 }), t = m([0, 0]); K.arrow([[t[0] - 1, t[1] + 1], [t[0] - 6, t[1] - 1], [t[0] - 10, t[1] + 1]]); K.arrow([[t[0] + 1, t[1] + 1], [t[0] + 6, t[1] - 1], [t[0] + 10, t[1] + 1]]);
            K.label('pull', t[0], t[1] - 2.6, { size: 2.5 }); K.arrow([[1, 4], [5, 4]], { size: 2.2 }); BOAT(K, 18, 12, 24);
          }],
          ['Shape the bottom flat with a finger, so that it stands up. Float it!', K => {
            waves(K, -26, 26, 9, 2); const pr = BOAT(K, 0, 9, 40); waves(K, -24, 24, 13, 1);
            const q = pr([0.05, 0, 0.3]); K.label('sail', 18, -12, { size: 2.5 }); K.line([[15, -11.6], [q[0] + 0.6, q[1]]], { w: 0.3 });
          }],
          ['Snapper: push the sail flat inside the boat. Then push the two ends of the boat toward you.', K => {
            // the boat from above: its rim, the sail pushed flat to one side
            const sx = 34, P = q => [q[0] * sx, q[1] * sx - 4], rim = [[-0.5, 0], [-0.25, -0.13], [0, -0.16], [0.25, -0.13], [0.5, 0], [0.25, 0.13], [0, 0.16], [-0.25, 0.13]];
            const pc = K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a; K.area(rim.map(P), pc, { w: 0.45 }); K.area([[-0.42, 0], [-0.2, -0.09], [0, -0.11], [0.2, -0.09], [0.42, 0], [0.2, 0.09], [0, 0.11], [-0.2, 0.09]].map(P), '#ffffff', { w: 0.35 });
            K.area([[-0.22, 0.02], [0.22, 0.02], [0, 0.1]].map(P), K.shade(pc, 0.9), { w: 0.35 }); K.arrow([P([0, -0.07]), P([0, 0.0])], { size: 1.8 });
            const a = P([-0.5, 0]), b = P([0.5, 0]); K.arrow([[a[0] - 1, a[1] + 1.4], [a[0] + 2, a[1] + 11], [a[0] + 12, a[1] + 15]]); K.arrow([[b[0] + 1, b[1] + 1.4], [b[0] - 2, b[1] + 11], [b[0] - 12, b[1] + 15]]);
            K.label('seen from above', 0, -16.4, { size: 2.4 }); K.label('sail', 0, 6.6, { size: 2.4 });
          }],
          ['The two halves of the rim turn into jaws: a mouth. Hold it by the back corners.', K => {
            SNAP(K, -5, 0, 22, 0); K.arrow([[-1, 0], [4, 0]], { size: 2.2 }); K.label('closed', -16, -15, { size: 2.5 });
            SNAP(K, 29, 0, 22, 44); K.label('open', 17, -17, { size: 2.5 });
          }],
          ['Push the back corners together and apart: it snaps! It can pick up a scrap of paper.', K => {
            const o = SNAP(K, 14, 0, 22, 34), u = o.up([-0.5, -0.5]), d = o.dn([-0.5, 0.5]);
            K.arrow([[u[0] + 1, u[1] - 6], [u[0] + 0.4, u[1] - 1]]); K.arrow([[d[0] + 1, d[1] + 6], [d[0] + 0.4, d[1] + 1]]);
            K.label('snap!', -19, -8, { size: 3.2 }); const t = o.dn([-1, 0]); K.area([[t[0] - 5, t[1] + 6], [t[0] + 1, t[1] + 4.6], [t[0] + 2, t[1] + 7.4], [t[0] - 4, t[1] + 8.6]], '#ffffff', { w: 0.35 });
          }]
        ]]
      });

      // ---------------------------------------------------------------------------------------------------------------
      // ---- 833 the water balloon ----
      // ---------------------------------------------------------------------------------------------------------------
      const wb = (() => {
        const s = {}, X0 = q => q, MX = q => [-q[0], q[1]];
        s.sq = F.sheet(1, 1, true);                                                                    // coloured side up
        s.h = F.unfold(s.sq, F.fold(F.unfold(s.sq, F.fold(s.sq, [0.5, 0], [0.5, 1], { side: [0, 0.5] })), [0, 0.5], [1, 0.5], { side: [0.5, 0] }));
        s.t = F.turn(s.h);                                                                              // white side up, x from -1 to 0
        s.d = F.unfold(s.t, F.fold(F.unfold(s.t, F.fold(s.t, [-1, 0], [0, 1], { side: [-1, 1] })), [0, 0], [-1, 1], { side: [0, 1] }));
        // the waterbomb base: a triangle, closed top A(.5,0), base L(0,.5) to R(1,.5), C(.5,.5) the middle of the base.
        // Two flaps (two layers each) on each side, front (f) and back (b); coloured outside, white inside the flaps.
        const A = [0.5, 0], L = [0, 0.5], R = [1, 0.5], C = [0.5, 0.5];
        const tri = (w, flip, k) => ({ p: flip ? w.map(q => [1 - q[0], q[1]]) : w, M: flip ? [-1, 0, 0, 1, 1, 0] : [1, 0, 0, 1, 0, 0], g: 1, k });
        s.base = { L: [tri([A, L, C], true, 'b'), tri([A, C, R], true, 'b'), tri([A, L, C], false, 'b'), tri([A, C, R], false, 'b'), tri([A, L, C], true, 'f'), tri([A, C, R], true, 'f'), tri([A, L, C], false, 'f'), tri([A, C, R], false, 'f')], cr: [], W: 99, H: 99, up: true, cut: [[[-5, 0.5], [5, 0.5]]] };
        // do the same folds on the front, then (turned over) on the back
        const both = (st, fn) => F.turn(fn(F.turn(fn(st, 'f', X0)), 'b', MX));
        const cx = l => { const w = F.world(l); return w.reduce((a, q) => a + q[0], 0) / w.length; };
        s.up1 = (st, k, X) => F.fold(F.fold(st, X(C), X([0.25, 0.25]), { side: X(L), only: l => l.k === k }), X(C), X([0.75, 0.25]), { side: X(R), only: l => l.k === k });
        s.side2 = (st, k, X) => F.fold(F.fold(st, X([0.375, 0]), X([0.375, 1]), { side: X([0.3, 0.25]), only: l => l.k === k }), X([0.625, 0]), X([0.625, 1]), { side: X([0.7, 0.25]), only: l => l.k === k });
        s.down3 = (st, k, X) => F.fold(st, X([0, 0.125]), X([1, 0.125]), { side: X([0.5, 0]), only: l => l.k === k && l.g >= 2 });
        // the small triangle slides into the pocket: it ends up under the front layers, out of sight
        const tuck = (st, k, A2, B2, side, only) => {
          const t = Object.assign({}, st, { L: st.L.map(l => Object.assign({}, l, { tk: only(l), og: l.g })) }), f = F.fold(t, A2, B2, { side, only: l => l.tk });
          const mv = f.L.filter(l => l.tk && l.g === l.og + 1), rest = f.L.filter(l => !(l.tk && l.g === l.og + 1)), i = rest.findIndex(l => l.k === k);
          return Object.assign({}, f, { L: rest.slice(0, i).concat(mv, rest.slice(i)) });
        };
        s.tuck4 = (st, k, X) => { const sg = X([1, 0])[0]; return tuck(tuck(st, k, X([0.375, 0.125]), X([0.5, 0.25]), X([0.5, 0.125]), l => l.k === k && l.g >= 3 && cx(l) * sg < 0.5 * sg * sg + 0 * sg && (sg > 0 ? cx(l) < 0.5 : cx(l) > -0.5)), k, X([0.625, 0.125]), X([0.5, 0.25]), X([0.5, 0.125]), l => l.k === k && l.g >= 3 && (sg > 0 ? cx(l) > 0.5 : cx(l) < -0.5)); };
        s.b1 = both(s.base, s.up1);
        s.b2 = both(s.b1, s.side2);
        s.f3 = s.down3(s.b2, 'f', X0);
        s.f4 = s.tuck4(s.f3, 'f', X0);
        s.b4 = F.turn(s.tuck4(s.down3(F.turn(s.f4), 'b', MX), 'b', MX));
        return s;
      })();
      // the blown-up balloon: a cube seen from above and one side. (x, y): the middle of its top face; e: its edge
      const CUBE = (K, x, y, e, o) => {
        o = o || {}; const pc = K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a, u = [e * 0.62, e * 0.3], v = [-e * 0.62, e * 0.3], h = e * 0.82;
        const P = (a, b, c) => [x + a * u[0] + b * v[0], y + a * u[1] + b * v[1] + c * h];       // a, b across the top from -.5 to .5; c down
        const top = [P(-0.5, -0.5, 0), P(0.5, -0.5, 0), P(0.5, 0.5, 0), P(-0.5, 0.5, 0)];
        const lf = [P(-0.5, 0.5, 0), P(0.5, 0.5, 0), P(0.5, 0.5, 1), P(-0.5, 0.5, 1)], rf = [P(0.5, -0.5, 0), P(0.5, 0.5, 0), P(0.5, 0.5, 1), P(0.5, -0.5, 1)];
        K.area(lf, K.shade(pc, 0.86), { w: 0.45 }); K.area(rf, K.shade(pc, 0.72), { w: 0.45 }); K.area(top, pc, { w: 0.45 });
        // the creases: an X on the top, a cross and a diagonal on the sides
        K.line([top[0], top[2]], { w: 0.22 }); K.line([top[1], top[3]], { w: 0.22 });
        [lf, rf].forEach(f => { K.line([[(f[0][0] + f[1][0]) / 2, (f[0][1] + f[1][1]) / 2], [(f[2][0] + f[3][0]) / 2, (f[2][1] + f[3][1]) / 2]], { w: 0.22 }); });
        if (o.hole !== false) K.circ(x, y + 0.02 * e, e * 0.07, '#ffffff', { w: 0.35 });
        return P;
      };

      craft(893, 'learn-water-balloon', 'Paper water balloon', 'Two pages of pictures: fold a square of paper into a balloon, blow it up into a cube, then fill it with water outdoors.', {
        subs: ['Fold a square into a flat triangle with flaps, then lock the flaps into pockets.', 'Blow it up into a cube. It is a ball, a lantern, or a water balloon.'],
        need: [['paper', 'A square of thin, crisp paper, 15 to 22 cm, coloured on one side'], ['scissors', 'Scissors, to cut a square from Letter paper']],
        home: ['A square from Letter paper (21.6 x 27.9 cm): fold the top corner down to the side, cut off the strip.', 'Printer paper works. A 21.6 cm square gives a cube about 5.5 cm wide.', 'Thin paper fills well with air; for water, a stronger paper lasts longer.'],
        make: ['Hang a few on a string: a row of paper lanterns.', 'Toss one up and keep it in the air by tapping it with your fingers.'],
        wrong: ['It springs open? Tuck the little triangles right into the pockets (step 7).', 'It will not blow up? Blow into the small hole at the end away from the point, and press the creases hard first.', 'It leaks at once? A tear at a corner: make a new one with fresh paper.'],
        pages: [[
          ['Make a square: cut Letter paper as on the fortune teller sheet. Coloured side up: fold it in half both ways and open.', K => {
            const m = F.draw(K, wb.sq, { x: 0, y: 0, h: 33, next: [[[0.5, 0], [0.5, 1], 'v'], [[0, 0.5], [1, 0.5], 'v']] });
            F.arrow(K, m, [0.06, 0.25], [0.94, 0.25], -0.3); const a = m([0.5, 1]), b = m([1, 0.5]); K.num(1, a[0], a[1] + 2.6); K.num(2, b[0] + 2.6, b[1]);
          }],
          ['Turn it over, white side up. Fold both diagonals, corner to corner, and open.', K => {
            const m = F.draw(K, wb.t, { x: 7, y: 0, h: 32, next: [[[-1, 0], [0, 1], 'v'], [[0, 0], [-1, 1], 'v']] });
            F.arrow(K, m, [-0.95, 0.93], [-0.07, 0.07], 0.14); turnSign(K, -21, -5);
          }],
          ['Push the middles of the two sides in and down to the middle of the bottom edge. The top comes down by itself.', K => {
            const m = F.draw(K, wb.d, { x: -9, y: 0, h: 30 }), a = m([-1, 0.5]), b = m([0, 0.5]), c = m([-0.5, 1]);
            K.arrow([[a[0] + 0.6, a[1]], [a[0] + 5, a[1] + 6.4], [c[0] - 2, c[1] - 1.6]]); K.arrow([[b[0] - 0.6, b[1]], [b[0] - 5, b[1] + 6.4], [c[0] + 2, c[1] - 1.6]]);
            const t = m([-0.5, 0]); K.arrow([[t[0], t[1] + 0.6], [t[0], t[1] + 8]], { size: 2 });
            K.arrow([[7.4, 2], [12, 2]], { size: 2.2 }); F.draw(K, wb.base, { x: 21, y: 2, w: 15, h: 9 });
          }],
          ['Fold the two front flaps up: their tips meet at the top. Turn over and do the same.', K => {
            const m = F.draw(K, wb.base, { x: -9, y: 0, w: 34, h: 30, next: [[[0.5, 0.5], [0.25, 0.25], 'v'], [[0.5, 0.5], [0.75, 0.25], 'v']] });
            F.arrow(K, m, [0.06, 0.47], [0.45, 0.08], 0.08); F.arrow(K, m, [0.94, 0.47], [0.55, 0.08], -0.08);
            turnSign(K, 17, -12); K.arrow([[10, 9], [14, 9]], { size: 2.2 }); F.draw(K, wb.b1, { x: 21, y: 9, h: 11 });
          }],
          ['Fold the side corners of the front to the middle line. Turn over and do the same.', K => {
            const m = F.draw(K, wb.b1, { x: -9, y: 0, h: 33, next: [[[0.375, 0], [0.375, 1], 'v'], [[0.625, 0], [0.625, 1], 'v']] });
            F.arrow(K, m, [0.27, 0.25], [0.48, 0.25], -0.4); F.arrow(K, m, [0.73, 0.25], [0.52, 0.25], 0.4);
            turnSign(K, 17, -12); K.arrow([[10, 9], [14, 9]], { size: 2.2 }); F.draw(K, wb.b2, { x: 21, y: 9, h: 12 });
          }],
          ['On the front, fold the two loose top points down to the middle.', K => {
            const m = F.draw(K, wb.b2, { x: 0, y: 0, h: 34, next: [[0, 0.125], [1, 0.125], 'v'] });
            F.arrow(K, m, [0.47, 0.02], [0.47, 0.23], 0.5); K.label('loose points', 16, -14, { size: 2.4 }); const a = m([0.52, 0.04]); K.line([[9.6, -14.4], [a[0] + 0.6, a[1]]], { w: 0.3 });
          }],
        ], [
          ['Each point is now a small triangle. Fold it over and slide it into the pocket beside it.', K => {
            const m = F.draw(K, wb.f3, { x: 0, y: 0, h: 34, next: [[[0.375, 0.125], [0.5, 0.25], 'v'], [[0.625, 0.125], [0.5, 0.25], 'v']] });
            F.arrow(K, m, [0.48, 0.15], [0.4, 0.22], 0.6); F.arrow(K, m, [0.52, 0.15], [0.6, 0.22], -0.6);
            const pk = m([0.39, 0.3]); K.label('pocket', pk[0] - 11, pk[1] + 3, { size: 2.4 }); K.line([[pk[0] - 7, pk[1] + 2.2], [pk[0], pk[1]]], { w: 0.3 });
          }],
          ['Both triangles tucked in. Turn it over and do the last two steps on the back.', K => {
            F.draw(K, wb.f4, { x: 8, y: 0, h: 34 }); turnSign(K, -18, -5);
          }],
          ['Done folding. The hole is at the end away from the point.', K => {
            const m = F.draw(K, wb.b4, { x: 0, y: -3, h: 31 }), c = m([0.5, 0.5]); K.label('hole', c[0] + 9, c[1] + 4, { size: 2.5 }); K.line([[c[0] + 6, c[1] + 3], [c[0] + 0.8, c[1] + 0.6]], { w: 0.3 });
            const a = m([0.5, 0]); K.label('point', a[0] + 9, a[1] + 1, { size: 2.5 });
          }],
          ['Hold it by the side flaps and spread them a little. Blow hard into the hole.', K => {
            CUBE(K, 0, -4, 17, { hole: true }); K.arrow([[0, -18], [0, -5.2]], { size: 2.4 }); K.label('blow', 6, -15, { size: 2.6 });
            K.label('a cube', 20, 8, { size: 2.6 });
          }],
          ['Press the corners into shape. It is a ball you can toss and tap.', K => {
            CUBE(K, -4, 0, 15, { hole: false }); K.arrow([[10, 6], [15, -4], [11, -14]], { size: 2.2 }); K.label('toss', 20, -6, { size: 2.6 }); K.label('tap', 20, -2.6, { size: 2.6 });
          }],
          ['Water balloon: fill it at a slow tap just before you throw it. Outdoors only, never at faces.', K => {
            K.area([[-14, -20], [6, -20], [6, -16], [-6, -16], [-6, -13], [-10, -13], [-10, -16], [-14, -16]], K.C.metal, { w: 0.45 });
            const drop = (x, y) => K.area([[x, y - 1.6], [x + 0.9, y], [x + 0.6, y + 0.8], [x, y + 1.1], [x - 0.6, y + 0.8], [x - 0.9, y]], K.C.a === '#ffffff' ? '#e8e8e8' : '#bcd9f2', { w: 0.3 });
            drop(-8, -10); drop(-8, -5.6);
            CUBE(K, -8, 0, 15, { hole: true }); K.label('Pick up the', 17, 2, { size: 2.4 }); K.label('wet paper after.', 17, 5.4, { size: 2.4 });
          }]
        ]]
      });

      // ---------------------------------------------------------------------------------------------------------------
      // ---- 834 the paper banger ----
      // ---------------------------------------------------------------------------------------------------------------
      const pb = (() => {
        const s = {}, r = LET, h = r / 2;
        s.r = r; s.h = h;
        s.sheet = F.sheet(r, 1, false);                                                                 // Letter on its side, coloured down
        s.c1 = F.unfold(s.sheet, F.fold(s.sheet, [0, 0.5], [r, 0.5], { side: [0.5, 0] }));
        s.c2 = [[[0.5, 0], [0, 0.5], [0, 0]], [[0.5, 1], [0, 0.5], [0, 1]], [[r - 0.5, 0], [r, 0.5], [r, 0]], [[r - 0.5, 1], [r, 0.5], [r, 1]]].reduce((t, c) => F.fold(t, c[0], c[1], { side: c[2] }), s.c1);
        s.c3 = F.fold(s.c2, [0, 0.5], [r, 0.5], { side: [0.6, 0.2] });                                 // in half, flaps inside, the long fold on top
        s.c4 = F.unfold(s.c3, F.fold(s.c3, [h, 0], [h, 2], { side: [0.1, 0.7] }));
        s.c5 = F.fold(F.fold(s.c4, [h, 0.5], [h - 0.4, 0.9], { side: [0.05, 0.52] }), [h, 0.5], [h + 0.4, 0.9], { side: [r - 0.05, 0.52] });
        s.c6 = F.fold(s.c5, [h, 0], [h, 2], { side: [0.3, 0.8], mountain: true });
        return s;
      })();

      craft(894, 'learn-paper-banger', 'Paper banger', 'Two pages of pictures: fold a sheet of paper into a banger that goes off with a loud crack when you flick it down.', {
        subs: ['Six folds turn one sheet of paper into a banger. Thin paper is loudest.', 'Hold it by the two long points, flick it down hard: crack!'],
        need: [['paper', 'A sheet of Letter paper (21.6 x 27.9 cm), or thin paper of about that size'], ['paper', 'Louder: a sheet of newspaper, 28 x 43 cm or bigger']],
        home: ['Printer paper works. Newspaper and big, thin sheets are louder.', 'Card and small sheets stay quiet.', 'Fold it again and again: push the folds back in after each bang.'],
        make: ['Which paper is loudest? Try three kinds, and the same size of each.', 'A tiny one from a sticky note: how quiet can it be?'],
        wrong: ['No bang? You held the loose inside folds too: hold only the two long points.', 'Still quiet? Loosen the folds with a finger so that they swing out freely.', 'Never near ears or faces. Tell people first, and skip it where a bang could frighten someone.'],
        pages: [[
          ['Letter paper on its side, coloured side down. Fold it in half, long edge to long edge, and open.', K => {
            const m = F.draw(K, pb.sheet, { x: 0, y: 0, w: 40, h: 30, next: [[0, 0.5], [pb.r, 0.5], 'v'] }); F.arrow(K, m, [0.3, 0.03], [0.3, 0.97], 0.25);
          }],
          ['Fold all four corners in to the middle crease.', K => {
            const r = pb.r, m = F.draw(K, pb.c1, { x: 0, y: 0, w: 42, h: 32, next: [[[0.5, 0], [0, 0.5], 'v'], [[0.5, 1], [0, 0.5], 'v'], [[r - 0.5, 0], [r, 0.5], 'v'], [[r - 0.5, 1], [r, 0.5], 'v']] });
            [[0, 0, 1], [0, 1, -1], [r, 0, -1], [r, 1, 1]].forEach(c => F.arrow(K, m, [c[0] + (c[0] ? -0.04 : 0.04), c[1] + (c[1] ? -0.04 : 0.04)], [c[0] + (c[0] ? -0.22 : 0.22), c[1] + (c[1] ? -0.3 : 0.3)], 0.25 * c[2]));
          }],
          ['Fold it in half along the middle crease: the top half down, the corners inside.', K => {
            const m = F.draw(K, pb.c2, { x: 0, y: 0, w: 42, h: 32, next: [[0, 0.5], [pb.r, 0.5], 'v'] }); F.arrow(K, m, [pb.h, 0.04], [pb.h, 0.95], -0.25);
          }],
          ['Fold it in half the other way and open: a crease down the middle.', K => {
            const m = F.draw(K, pb.c3, { x: 0, y: 2, w: 44, h: 24, next: [[pb.h, 0], [pb.h, 2], 'v'] }); F.arrow(K, m, [0.12, 0.56], [pb.r - 0.12, 0.56], 0.25);
            const t = m([pb.h, 0.5]); K.label('the long fold on top', t[0], t[1] - 3.2, { size: 2.4 });
          }],
          ['Fold each half of the top edge down along the middle crease. The two long points hang down.', K => {
            const h = pb.h, m = F.draw(K, pb.c4, { x: 0, y: 0, w: 44, h: 26, next: [[[h, 0.5], [h - 0.4, 0.9], 'v'], [[h, 0.5], [h + 0.4, 0.9], 'v']] });
            F.arrow(K, m, [0.04, 0.53], [h - 0.06, 0.95], 0.25); F.arrow(K, m, [pb.r - 0.04, 0.53], [h + 0.06, 0.95], -0.25);
          }],
          ['Fold it in half behind you, down the middle crease. The banger is ready.', K => {
            const h = pb.h, m = F.draw(K, pb.c5, { x: -9, y: 0, h: 32, next: [[h, 0], [h, 2], 'm'] }); F.arrow(K, m, [h - 0.3, 0.62], [h + 0.3, 0.62], -0.25);
            K.arrow([[10, 2], [15, 2]], { size: 2.2 }); F.draw(K, pb.c6, { x: 21, y: 2, h: 22 }); K.label('fold behind', -9, 19, { size: 2.4 });
          }]
        ], [
          ['Hold it by the two long points only, the fold at the top. Let the inside folds swing free.', K => {
            const m = F.draw(K, pb.c6, { x: -4, y: -3, h: 32 });
            const p = m([pb.h, 0.5 + 0.648]); K.circ(p[0], p[1] - 1.4, 3.2, null, { w: 0.6, c: K.C.arrow });
            K.label('hold here', p[0] + 13.5, p[1] - 1, { size: 2.6 }); K.line([[p[0] + 6.2, p[1] - 1.2], [p[0] + 3.4, p[1] - 1.3]], { w: 0.3 });
          }],
          ['Raise it high, then flick your arm down hard, like cracking a whip.', K => {
            F.draw(K, pb.c6, { x: -16, y: -8, h: 18, paint: () => '#eeeeee' }); F.draw(K, pb.c6, { x: 14, y: 6, h: 18 });
            K.arrow([[-9, -16], [6, -16], [16, -9], [17, -4]], { size: 2.6 }); K.label('fast!', 2, -19.4, { size: 2.6 });
          }],
          ['Crack! The inside folds burst out with a bang. Never near ears or faces.', K => {
            const m = F.draw(K, pb.c6, { x: -6, y: 3, h: 26 }), a = m([pb.h, 0.5]), b = m([pb.h, 0.5 + 0.648]);
            const c = m([pb.h + 0.324, 0.5 + 0.324]), t = [a[0] + 20, a[1] - 9];
            K.area([a, t, c], '#ffffff', { w: 0.45 }); K.line([[(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], t], { w: 0.22 });
            [[0, -1], [0.6, -0.8], [1, -0.2], [0.8, 0.5]].forEach(d => K.line([[t[0] + d[0] * 2, t[1] + d[1] * 2], [t[0] + d[0] * 5, t[1] + d[1] * 5]], { w: 0.6 }));
            K.label('CRACK!', -6, -17, { size: 3.6 }); K.label('the inside fold', 20, 9, { size: 2.4 }); K.line([[13, 7.4], [8, 2]], { w: 0.3 });
          }],
          ['To use it again, push the burst folds back inside and close it.', K => {
            const m = F.draw(K, pb.c6, { x: 0, y: 0, h: 30 }), a = m([pb.h, 0.5]);
            K.arrow([[a[0] + 16, a[1] - 2], [a[0] + 9, a[1] + 2], [a[0] + 2.4, a[1] + 4]], { size: 2.4 }); K.label('push in', a[0] + 18, a[1] - 5, { size: 2.6 });
          }]
        ]]
      });

      // ---------------------------------------------------------------------------------------------------------------
      // ---- 835 paper planes: the dart, the hoop glider and the stunt plane ----
      // ---------------------------------------------------------------------------------------------------------------
      const pp = (() => {
        const s = {}, h = LET, SV = -90, R = q => F.ap([Math.cos(SV * DEG), -Math.sin(SV * DEG), Math.sin(SV * DEG), Math.cos(SV * DEG), 0, 0], q);
        s.h = h; s.R = R; s.side = st => F.rot(st, SV);
        s.sheet = F.sheet(1, h, false);                                                                    // Letter, coloured side down
        s.c1 = F.unfold(s.sheet, F.fold(s.sheet, [0.5, 0], [0.5, h], { side: [0, 0.5] }));
        s.d2 = F.fold(F.fold(s.c1, [0.5, 0], [0, 0.5], { side: [0, 0] }), [0.5, 0], [1, 0.5], { side: [1, 0] });
        const e = 0.5 + 0.5 * Math.SQRT2;                                                                  // 1.207: where the slanted edge lands
        s.e = e;
        s.d3 = F.fold(F.fold(s.d2, [0.5, 0], [0, e], { side: [0, 0.7] }), [0.5, 0], [1, e], { side: [1, 0.7] });
        s.d4 = F.fold(s.d3, [0.5, 0], [0.5, h], { side: [0.2, 1], mountain: true });
        s.dw = [0.5 + (h - 0) * Math.tan(Math.atan2(0.5, e) / 2) * 0 + 0.257, h];                              // wing crease ends here
        s.d5 = F.fold(s.d4, [0.5, 0], s.dw, { side: [0.99, h - 0.01] });
        // the stunt plane
        s.t2 = F.fold(s.d2, [0, 0.5], [1, 0.5], { side: [0.5, 0.1] });
        s.t3 = F.fold(F.fold(s.t2, [0.35, 0.5], [0, 0.85], { side: [0, 0.52] }), [0.65, 0.5], [1, 0.85], { side: [1, 0.52] });
        s.t4 = F.fold(s.t3, [0.5, 0], [0.5, h], { side: [0.2, 1], mountain: true });
        s.t5 = F.fold(s.t4, [0.62, 0], [0.62, h], { side: [0.99, h - 0.05] });
        return s;
      })();
      // a ring of card seen from the side, a little turned: a closed band
      const ring = (K, x, y, rx, ry, c) => {
        const pts = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * 2 * Math.PI; pts.push([x + rx * Math.cos(t), y + ry * Math.sin(t)]); }
        K.line(pts, { w: 2.4 }); K.line(pts, { w: 1.5, c });
      };
      // the opened dart and stunt plane from above, drawn by hand
      const dartTop = (K, x, y, k, c) => {
        const P = q => [x + q[0] * k, y + q[1] * k];
        K.area([[0, -14], [-13, 12], [-1.2, 12], [0, 9]].map(P), c, { w: 0.4 }); K.area([[0, -14], [13, 12], [1.2, 12], [0, 9]].map(P), c, { w: 0.4 });
        K.line([[0, -14], [0, 12]].map(P), { w: 0.25 }); K.line([[0, -14], [-5.6, 12]].map(P), { w: 0.22 }); K.line([[0, -14], [5.6, 12]].map(P), { w: 0.22 });
      };
      const stuntTop = (K, x, y, k, c, tabs) => {
        const P = q => [x + q[0] * k, y + q[1] * k];
        K.area([[-2.4, -14], [2.4, -14], [17, -1], [17, 12], [-17, 12], [-17, -1]].map(P), c, { w: 0.4 });
        K.line([[0, -14], [0, 12]].map(P), { w: 0.25 }); K.line([[-2.4, -14], [-8, -1]].map(P), { w: 0.22 }); K.line([[2.4, -14], [8, -1]].map(P), { w: 0.22 });
        if (tabs) [-1, 1].forEach(sg => {
          const a = 6.5 * sg, b = 13 * sg;
          K.area([[a, 12], [a, 9.6], [b, 9.6], [b, 12]].map(P), K.shade(c, 0.8), { w: 0.4 });
          K.line([[a, 12], [a, 9.6]].map(P), { w: 0.5 }); K.line([[b, 12], [b, 9.6]].map(P), { w: 0.5 });
        });
      };

      craft(895, 'learn-paper-planes', 'Paper planes', 'Two pages of pictures: fold a fast dart, make a hoop glider from a straw, then fold a stunt plane that loops.', {
        subs: ['A dart that flies fast and straight, and a hoop glider made from a straw and two rings.', 'A stunt plane with small tabs that make it loop, and how to throw each one.'],
        need: [['paper', 'Letter paper (21.6 x 27.9 cm): one sheet for each plane'], ['card', 'Thin card, for the rings of the hoop glider'], ['tube', 'A straight drinking straw'], ['tape', 'Clear tape'], ['scissors', 'Scissors']],
        home: ['Printer paper is just right. Thick paper is hard to fold sharply.', 'An old cereal box gives the card for the rings.', 'Press every fold hard with a fingernail.'],
        make: ['Hold a contest: whose plane flies farthest? Whose stays up longest?', 'Bend the tabs of the stunt plane different ways and see what each does.', 'Make the hoop glider rings bigger or smaller and test it again.'],
        wrong: ['It turns to one side? The wings are not the same size: refold them to match.', 'It dives? Bend the back edges of the wings up a little. It climbs and drops? Flatten them.', 'Never throw a plane at anyone. A pointed nose can hurt an eye.'],
        pages: [[
          ['Dart: Letter paper, coloured side down. Crease it in half the long way. Fold the top corners in.', K => {
            const m = F.draw(K, pp.c1, { x: 0, y: 0, h: 34, next: [[[0.5, 0], [0, 0.5], 'v'], [[0.5, 0], [1, 0.5], 'v']] });
            F.arrow(K, m, [0.04, 0.04], [0.42, 0.42], 0.3); F.arrow(K, m, [0.96, 0.04], [0.58, 0.42], -0.3);
          }],
          ['Fold the new slanted edges in to the middle crease.', K => {
            const e = pp.e, m = F.draw(K, pp.d2, { x: 0, y: 0, h: 34, next: [[[0.5, 0], [0, e], 'v'], [[0.5, 0], [1, e], 'v']] });
            F.arrow(K, m, [0.03, 0.75], [0.46, 0.75], -0.3); F.arrow(K, m, [0.97, 0.75], [0.54, 0.75], 0.3);
          }],
          ['Fold it in half behind you, down the middle crease. Lay it on its side, nose to the left.', K => {
            const m = F.draw(K, pp.d3, { x: -12, y: -2, h: 32, next: [[0.5, 0], [0.5, pp.h], 'm'] });
            F.arrow(K, m, [0.25, 0.95], [0.75, 0.95], -0.3); K.label('fold behind', -12, 18.6, { size: 2.4 });
            K.arrow([[1, 0], [6, 0]], { size: 2.2 }); F.draw(K, pp.side(pp.d4), { x: 18, y: 0, w: 22 });
          }],
          ['Fold the wing down so that its slanted edge lies on the bottom edge. Turn over: same again.', K => {
            const st = pp.side(pp.d4), m = F.draw(K, st, { x: -9, y: -6, w: 34, next: [pp.R([0.5, 0]), pp.R(pp.dw), 'v'] });
            F.arrow(K, m, pp.R([0.97, 0.9]), pp.R([0.62, 1.15]), 0.3);
            turnSign(K, 22, -14); K.arrow([[-4, 7], [-4, 10.5]], { size: 2 }); F.draw(K, pp.side(pp.d5), { x: -4, y: 15, w: 26 });
          }],
          ['Hoop glider: cut two strips of card, 2.5 x 12.5 cm and 2.5 x 25 cm. Tape each into a ring.', K => {
            const c = K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a;
            K.area([[-20, -16], [0, -16], [0, -12], [-20, -12]], c, { w: 0.4 }); K.label('12.5 cm', -10, -19, { size: 2.3 });
            K.area([[-20, -6], [20, -6], [20, -2], [-20, -2]], c, { w: 0.4 }); K.label('25 cm', 0, -9, { size: 2.3 });
            K.label('2.5 cm', 26, -4, { size: 2.3 });
            K.arrow([[-10, 0], [-10, 4.5]], { size: 2 }); K.arrow([[10, 0], [10, 3]], { size: 2 });
            ring(K, -10, 11, 4.2, 4.2, c); ring(K, 10, 13, 8.4, 8.4, c);
            [[-10, 6.8], [10, 4.6]].forEach(q => K.area([[q[0] - 1.6, q[1] - 0.9], [q[0] + 1.6, q[1] - 0.9], [q[0] + 1.6, q[1] + 0.9], [q[0] - 1.6, q[1] + 0.9]], '#f4ecc8', { w: 0.3 }));
          }],
          ['Tape a ring to each end of the straw, the straw inside. Throw it gently, small ring first.', K => {
            const c = K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a, y = 6;
            ring(K, 14, y - 7.6, 3, 8, c);
            K.area([[-14, y - 0.6], [14, y - 0.6], [14, y + 0.6], [-14, y + 0.6]], '#ffffff', { w: 0.4 });
            ring(K, -14, y - 3.4, 1.6, 4, c);
            K.area([[13, y - 1.4], [15.6, y - 1.4], [15.6, y + 0.4], [13, y + 0.4]], '#f4ecc8', { w: 0.3 }); K.area([[-15, y - 1.4], [-12.6, y - 1.4], [-12.6, y + 0.4], [-15, y + 0.4]], '#f4ecc8', { w: 0.3 });
            K.label('straw', 0, y + 4, { size: 2.4 }); K.label('small ring', -14, y + 4, { size: 2.3 }); K.label('big ring', 14, y + 6.2, { size: 2.3 });
            K.arrow([[-6, -14], [-24, -14]], { size: 2.4 }); K.label('throw this way', -6, -18, { size: 2.4 });
          }]
        ], [
          ['Stunt plane: start as for the dart, step 1. Fold the top triangle down along its bottom edge.', K => {
            const m = F.draw(K, pp.d2, { x: 0, y: 0, h: 34, next: [[0, 0.5], [1, 0.5], 'v'] }); F.arrow(K, m, [0.5, 0.06], [0.5, 0.92], 0.3);
          }],
          ['Fold the new top corners in to the middle, leaving a blunt nose. Tape them down.', K => {
            const m = F.draw(K, pp.t2, { x: -10, y: 0, w: 34, h: 30, next: [[[0.35, 0.5], [0, 0.85], 'v'], [[0.65, 0.5], [1, 0.85], 'v']] });
            F.arrow(K, m, [0.03, 0.53], [0.33, 0.83], 0.35); F.arrow(K, m, [0.97, 0.53], [0.67, 0.83], -0.35);
            K.arrow([[9, 0], [13, 0]], { size: 2 }); const n = F.draw(K, pp.t3, { x: 21.5, y: 0, w: 16 });
            const a = n([0.42, 0.74]), b = n([0.58, 0.82]); K.area([a, [b[0], a[1]], b, [a[0], b[1]]], '#f4ecc8', { w: 0.3 }); K.label('tape', 21.5, 9.6, { size: 2.3 });
          }],
          ['Fold it in half behind you, down the middle crease. Lay it on its side, nose to the left.', K => {
            const m = F.draw(K, pp.t3, { x: -12, y: 0, h: 30, next: [[0.5, 0], [0.5, pp.h], 'm'] });
            F.arrow(K, m, [0.25, 1], [0.75, 1], -0.3); K.label('fold behind', -12, 18, { size: 2.4 });
            K.arrow([[3, 0], [7, 0]], { size: 2.2 }); F.draw(K, pp.side(pp.t4), { x: 19, y: 0, w: 20 });
          }],
          ['Fold the wing down about 2.5 cm above the bottom edge. Turn over: same again. Open them level.', K => {
            const st = pp.side(pp.t4), m = F.draw(K, st, { x: -9, y: -7, w: 30, next: [pp.R([0.62, 0]), pp.R([0.62, pp.h]), 'v'] });
            F.arrow(K, m, pp.R([0.97, 1]), pp.R([0.56, 1]), 0.4);
            turnSign(K, 22, -14); K.arrow([[16, 0], [16, 4.5]], { size: 2 }); F.draw(K, pp.side(pp.t5), { x: 2, y: 12, w: 24 });
          }],
          ['Cut two small slits, 1 cm deep and 4 cm apart, at the back of each wing. Bend the tabs up.', K => {
            const c = K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a;
            stuntTop(K, -2, 0, 1.25, c, true); K.label('cut', -27, 17, { size: 2.4 }); K.line([[-24, 16.4], [-18.6, 14.4]], { w: 0.3 });
            K.label('bend up', 25, 20, { size: 2.4 }); K.line([[19, 19], [15.5, 14.6]], { w: 0.3 }); K.label('top view', -2, -20, { size: 2.3 });
          }],
          ['Dart: throw it hard and level. Stunt plane: throw it up, gently, and it loops. Watch for people.', K => {
            const c = K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a;
            F.draw(K, F.turn(pp.side(pp.d5)), { x: -18, y: -12, w: 14 }); K.arrow([[-9, -12], [24, -12]], { size: 2.4 }); K.label('dart', -18, -18, { size: 2.4 });
            F.draw(K, F.turn(pp.side(pp.t5)), { x: -18, y: 12, w: 14 });
            const L = [[-9, 12]]; for (let i = 0; i <= 28; i++) { const t = -Math.PI / 2 + i / 28 * 2 * Math.PI * 0.95; L.push([10 + 9 * Math.cos(t + Math.PI), 4 + 8 * Math.sin(t) * -1]); }
            K.arrow(L, { size: 2.4 }); K.label('stunt plane', -18, 19.5, { size: 2.4 });
          }]
        ]]
      });
    })();
