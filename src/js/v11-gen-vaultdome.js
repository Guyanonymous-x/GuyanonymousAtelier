    /**
     * ============================================================================
     * V11 DOME PATTERNS WITH PRINTABLE SECTIONS (idea 38)
     *
     * The dome is a curve turned round an upright axis. s is the length along that curve from the base, r(s) and z(s) the distance from the
     * axis and the height (base radius 1 inside, mm outside). A pattern that repeats in the flat plane is laid on it so that a small square
     * stays a square: one repeat takes the same angle round the axis everywhere, and as much height as it is wide there. That height is
     * v(s) = the sum of ds / r. So the repeats shrink towards the top by themselves, at the right rate, and a crown closes the rest.
     *   a point of the pattern is [U, s]: U counts repeats round the dome (from a seam), s is mm-free length up the curve
     * The flat section: its middle line has the true length of the curve. Its width is either the true distance round the dome ('round') or
     * that of a dome with flat sides ('flat'), which can be made from card without any error. VLTDOME.error(P) says how far each is off.
     * ============================================================================
     */
    const VLTDOME = (() => {
      const STEPS = 480;
      function curvePoints(P) {
        const h = P.high / 100, out = [];
        const arc = (cx, cz, R, a0, a1) => { for (let i = 0; i <= STEPS; i++) { const a = a0 + (a1 - a0) * i / STEPS; out.push([cx + R * Math.cos(a), cz + R * Math.sin(a)]); } };
        if (P.shape === 'pointed') { const H = Math.max(1.02, 1.35 * h), c = (H * H - 1) / 2; arc(-c, 0, 1 + c, 0, Math.acos(c / (1 + c))); }
        else if (P.shape === 'shallow') { const H = 0.35 * h, R = (1 + H * H) / (2 * H), a = Math.asin(1 / R); arc(0, H - R, R, Math.PI / 2 - a, Math.PI / 2); }
        else if (P.shape === 'onion') {
          const H = 1.75 * h, b = 1 + P.bulge / 100, zb = 0.3 * H, cub = (p, q, u, v) => { for (let i = out.length ? 1 : 0; i <= STEPS / 2; i++) { const t = i / (STEPS / 2), w = 1 - t; out.push([0, 1].map(n => w * w * w * p[n] + 3 * w * w * t * q[n] + 3 * w * t * t * u[n] + t * t * t * v[n])); } };
          cub([1, 0], [1 + (b - 1) * 0.75, zb * 0.3], [b, zb * 0.62], [b, zb]); cub([b, zb], [b, zb + 0.36 * H], [0.13, 0.7 * H], [0, H]);
        } else arc(0, 0, 1, 0, Math.PI / 2);
        out[out.length - 1][0] = 0;
        return out;
      }
      function profile(P) {
        return VLT.memo('dome' + [P.shape, P.high, P.bulge].join(), () => {
          const pts = curvePoints(P), n = pts.length, s = [0], v = [0];
          for (let i = 1; i < n; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); s.push(s[i - 1] + d); const a = pts[i - 1][0], b = pts[i][0]; v.push(v[i - 1] + (b < 1e-9 ? 9 : Math.abs(a - b) < 1e-9 ? d / a : d * Math.log(a / b) / (a - b))); }
          const find = (list, x) => { let a = 0, b = list.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (list[m] <= x) a = m; else b = m; } return a; };
          // where to begin looking for a length: 2000 equal steps along the curve
          const near = new Int32Array(2002); for (let i = 0, j = 0; i < 2002; i++) { while (j < n - 2 && s[j + 1] <= s[n - 1] * i / 2000) j++; near[i] = j; }
          const spot = x => { let i = near[Math.max(0, Math.min(2000, Math.floor(x / s[n - 1] * 2000 - 1e-9)))]; while (i < n - 2 && s[i + 1] <= x) i++; return i; };
          const at = x => { const i = spot(x), t = Math.max(0, Math.min(1, (x - s[i]) / (s[i + 1] - s[i] || 1))), p = pts[i], q = pts[i + 1], d = s[i + 1] - s[i] || 1; return { r: Math.max(0, p[0] + (q[0] - p[0]) * t), z: p[1] + (q[1] - p[1]) * t, nr: (q[1] - p[1]) / d, nz: (p[0] - q[0]) / d }; };
          // the direction outwards, smooth from one short piece to the next
          const out = x => { const a = at(Math.max(0, x - 0.004)), b = at(Math.min(s[n - 1], x + 0.004)); return [(a.nr + b.nr) / 2, (a.nz + b.nz) / 2]; };
          const z = pts.map(p => p[1]), rOfZ = h => { if (h >= z[n - 1]) return 0; const i = find(z, h), t = (h - z[i]) / (z[i + 1] - z[i] || 1); return pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t; };
          const sOfV = x => { const i = Math.min(n - 2, find(v, x)); if (i === n - 2) return s[n - 2]; const a = pts[i][0], b = pts[i + 1][0], t = (x - v[i]) / (v[i + 1] - v[i]), g = b / a; return s[i] + (s[i + 1] - s[i]) * (Math.abs(g - 1) < 1e-9 ? t : (Math.pow(g, t) - 1) / (g - 1)); };
          const wide = Math.max(...pts.map(p => p[0])); let open = 0; for (let i = n - 1; i > 0; i--) if (pts[i][0] <= 1 && pts[i - 1][0] > 1) { open = s[i - 1] + (s[i] - s[i - 1]) * (pts[i - 1][0] - 1) / (pts[i - 1][0] - pts[i][0]); break; }
          const vOfS = x => { const i = Math.min(n - 2, find(s, x)); return v[i] + (v[i + 1] - v[i]) * (x - s[i]) / (s[i + 1] - s[i] || 1); };
          return { pts, s, v, L: s[n - 1], at, out, rOfZ, sOfV, vOfS, wide, open, H: z[n - 1], bulged: wide > 1.0001 };
        });
      }

      /* ======================== patterns: one repeat, 1 wide and tall high, y upwards ======================== */
      const polar = (cx, cy, r, deg) => [cx + r * Math.cos(deg * DEG), cy + r * Math.sin(deg * DEG)];
      const small = (pts, c, k) => pts.map(p => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]);
      function starCell(P, petals) {
        const k = P.sharp / 100, polys = [], in8 = 0.38268 * k, star = [], quarter = [];
        const rim = petals ? 0.4 : in8;
        if (petals) {
          const V = n => polar(0.5, 0.5, 0.15 * k, 45 * n), S = n => polar(0.5, 0.5, 0.24, 45 * n + 22.5), Q = n => polar(0.5, 0.5, 0.4, 45 * n + 22.5), T = n => polar(0.5, 0.5, 0.5, 45 * n);
          for (let n = 0; n < 8; n++) { star.push(V(n), S(n)); polys.push({ role: 1, pts: [V(n), S(n), Q(n), T(n), Q(n - 1), S(n - 1)] }); }
          polys.push({ role: 0, pts: star });
        } else {
          for (let n = 0; n < 8; n++) star.push(polar(0.5, 0.5, 0.5, 45 * n), polar(0.5, 0.5, in8, 45 * n + 22.5));
          if (P.extra) { const inner = small(star, [0.5, 0.5], 0.52).map((p, i) => polar(0.5, 0.5, i % 2 ? 0.5 * in8 : 0.52 * 0.5, 22.5 * i + 22.5)); polys.push({ role: 0, pts: star }, { role: 2, pts: inner, top: true }); } else polys.push({ role: 0, pts: star });
        }
        [[0.5, 0.5, 180], [0.5, -0.5, 90], [-0.5, -0.5, 0], [-0.5, 0.5, 270]].forEach(([cx, cy, a]) => quarter.push(polar(cx, cy, 0.5, a), polar(cx, cy, rim, a + 22.5), polar(cx, cy, 0.5, a + 45), polar(cx, cy, rim, a + 67.5)));
        polys.push({ role: petals ? 2 : 1, pts: quarter });
        if (petals && P.extra) polys.push({ role: 0, pts: [0, 1, 2, 3, 4, 5, 6, 7].map(n => polar(0, 0, n % 2 ? 0.09 : 0.19, 45 * n)), top: true });
        return { tall: 1, polys };
      }
      function hexCell(P) {
        const tall = Math.sqrt(3), k = P.sharp / 100, rho = 0.288675 * k, polys = [], mids = [[0.5, tall / 4], [1, 3 * tall / 4]];
        mids.forEach(c => {
          const star = []; for (let n = 0; n < 6; n++) star.push(polar(c[0], c[1], 0.5, 60 * n), polar(c[0], c[1], rho, 60 * n + 30));
          polys.push({ role: 0, pts: star }); if (P.extra) polys.push({ role: 2, pts: star.map((p, i) => polar(c[0], c[1], i % 2 ? rho * 0.5 : 0.25, 30 * i + 30)), top: true });
          // the piece between three stars, above and below on the right
          [60, -60].forEach(a => { const up = a > 0, d = polar(c[0], c[1], 1, a), e = [c[0] + 1, c[1]], out = []; (up ? [[c, 0], [d, 240], [e, 120]] : [[c, -60], [e, 180], [d, 60]]).forEach(([m, from]) => out.push(polar(m[0], m[1], 0.5, from), polar(m[0], m[1], rho, from + 30), polar(m[0], m[1], 0.5, from + 60))); polys.push({ role: 1, pts: out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; }) }); });
        });
        return { tall, polys };
      }
      function netCell(P) {
        const tall = 1.5, one = (cx, cy) => [[cx, cy - tall / 2], [cx + 0.5, cy], [cx, cy + tall / 2], [cx - 0.5, cy]], polys = [{ role: 0, pts: one(0.5, tall / 2) }, { role: 1, pts: one(0, 0) }];
        if (P.extra) polys.push({ role: 2, pts: small(one(0.5, tall / 2), [0.5, tall / 2], 0.5), top: true }, { role: 2, pts: small(one(0, 0), [0, 0], 0.5), top: true });
        return { tall, polys };
      }
      function scaleCell(P) {
        const lean = Math.max(0, Math.min(1, (120 - P.sharp) / 60)), bow = (cx, cy, from, to) => [...Array(9)].map((_, i) => { const t = i / 8, a = polar(cx, cy, 0.5, from + (to - from) * t), p = polar(cx, cy, 0.5, from), q = polar(cx, cy, 0.5, to); return [a[0] + (p[0] + (q[0] - p[0]) * t - a[0]) * lean * 0.6, a[1] + (p[1] + (q[1] - p[1]) * t - a[1]) * lean * 0.6]; });
        const one = (x, y) => bow(x, y + 0.5, 180, 270).concat(bow(x, y + 0.5, 270, 360).slice(1), bow(x + 0.5, y + 1, 270, 180).slice(1), bow(x - 0.5, y + 1, 360, 270).slice(1, -1)), polys = [{ role: 0, pts: one(0.5, 0) }, { role: 1, pts: one(0, 0.5) }];
        if (P.extra) polys.slice().forEach((p, n) => { const c = n ? [0, 1.02] : [0.5, 0.52]; polys.push({ role: 2, pts: small(p.pts, c, 0.5), top: true }); });
        return { tall: 1, polys };
      }
      // the plates whose repeat fits a not too large rectangle
      const plates = () => PATTERNS.filter(p => p.islamic && !p.single && p.spec && p.spec.kind === 'periodic');
      function plateCell(P) {
        const pat = plates().find(p => p.id === P.plate) || plates()[0], th = P.angle > 0 ? P.angle : pat.presets[0].th;
        return VLT.memo(['cell', pat.id, th].join(), () => {
          const first = ISLAMIC.build(pat.spec, 45, th, 0, { type: 'circle', r: 5 }, { tile: 100, turn: 0 }), box = mtRect(first.lattice[0], first.lattice[1]);
          if (!box || box.count > 12) return null;
          const g = ISLAMIC.build(pat.spec, 45, th, 0, { type: 'rect', hw: box.w * 1.2, hh: box.h * 1.2 }, { tile: 100, turn: -box.angle / DEG }), k = 1 / box.w, roles = { primary: 0, secondary: 1, accent: 2 };
          const own = (x, y) => x >= -1e-6 && x < box.w - 1e-6 && y >= -1e-6 && y < box.h - 1e-6, polys = [], segs = [];
          g.polygons.forEach(p => { const c = p.points.reduce((sum, q) => [sum[0] + q.x / p.points.length, sum[1] + q.y / p.points.length], [0, 0]); if (own(c[0] + 0.0137, c[1] + 0.0091)) polys.push({ role: roles[p.role] || 0, pts: p.points.map(q => [q.x * k, -q.y * k]), noLine: true }); });
          g.primary.forEach(l => { if (own((l.x1 + l.x2) / 2 + 0.0137, (l.y1 + l.y2) / 2 + 0.0091)) segs.push([[l.x1 * k, -l.y1 * k], [l.x2 * k, -l.y2 * k]]); });
          return { tall: box.h / box.w, polys, segs, name: pat.name };
        });
      }
      function cellOf(P) {
        if (P.pat === 'plate') return plateCell(P) || starCell(P);
        return VLT.memo(['cell', P.pat, P.sharp, P.extra].join(), () => (P.pat === 'hex' ? hexCell(P) : P.pat === 'rose' ? starCell(P, true) : P.pat === 'net' ? netCell(P) : P.pat === 'scales' ? scaleCell(P) : starCell(P)));
      }

      /* ======================== the pattern in [U, s] ======================== */
      // cuts a shape where val(point) < 0; points are lists of numbers
      function cut(pts, val) { const out = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], a = val(p), b = val(q); if (a >= 0) out.push(p); if ((a > 0 && b < 0) || (a < 0 && b > 0)) { const t = a / (a - b); out.push(p.map((v, n) => v + (q[n] - v) * t)); } }); return out; }
      const cutLine = (l, val) => { const a = val(l[0]), b = val(l[1]); if (a < 0 && b < 0) return null; if (a >= 0 && b >= 0) return l; const t = a / (a - b), m = l[0].map((v, n) => v + (l[1][n] - v) * t); return a < 0 ? [m, l[1]] : [l[0], m]; };
      const finer = (pts, step, shut) => { const out = []; for (let i = 0; i < pts.length - (shut ? 0 : 1); i++) { const p = pts[i], q = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step - 1e-6)); for (let j = 0; j < n; j++) out.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); } if (!shut) out.push(pts[pts.length - 1]); return out; };
      function sizes(P) {
        const pro = profile(P), cell = cellOf(P), round = P.n * P.k, unit = TAU / round, vMost = pro.v[pro.v.length - 2];
        // (a repeat narrower than 1/33 of the half width would be a grey blur: the crown begins there at the latest)
        const stop = Math.max(P.crown / 100, Math.min(0.6, 1 / 33 / unit));
        let to = pro.L; for (let i = pro.pts.length - 1; i > 0; i--) if (pro.pts[i][0] >= stop) { to = pro.s[i]; break; }
        const rows = Math.max(1, Math.min(60, Math.floor(pro.vOfS(to) / (cell.tall * unit) + 1e-6))), v = Math.min(vMost, rows * cell.tall * unit);
        return { pro, cell, round, unit, rows, vTop: rows * cell.tall, sTop: pro.sOfV(v), fits: rows * cell.tall * unit <= vMost };
      }
      // from: first repeat, count: how many, edge: cut at the first and last one. Gives { polys: [{ pts, role }], lines: [pts], rings: [s] } with points [U, s]
      const lay = (P, from, count, edge) => VLT.memo(['lay', P.shape, P.high, P.bulge, P.n, P.pat, P.k, P.crown, P.plate, P.angle, P.sharp, P.extra, P.top, from, count, edge].join(), () => layNew(P, from, count, edge));
      // the whole dome: one section laid, the others are the same moved on
      function layAll(P) {
        const Z = lay(P, 0, P.k, false), move = (pts, by) => pts.map(p => [p[0] + by, p[1]]), polys = [], lines = [];
        for (let i = 0; i < P.n; i++) { Z.polys.forEach(p => polys.push({ role: p.role, top: p.top, pts: move(p.pts, i * P.k) })); Z.lines.forEach(l => lines.push(move(l, i * P.k))); }
        return Object.assign({}, Z, { polys, lines });
      }
      function layNew(P, from, count, edge) {
        const Z = sizes(P), { pro, cell, unit, rows } = Z, polys = [], lines = [], step = Z.round > 60 ? 0.6 : Z.round > 40 ? 0.34 : 0.17, toS = p => [p[0], pro.sOfV(p[1] * unit)];
        const own = cell.polys, segs = cell.segs ? cell.segs.slice() : [], most = p => [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0]))];
        if (!cell.segs) {   // every side of a shape once
          const seen = new Set(), key = p => { const x = Math.round(p[0] * 1e4), y = Math.round(p[1] * 1e4); return x + ',' + y; };
          own.forEach(p => p.pts.forEach((a, i) => { const b = p.pts[(i + 1) % p.pts.length], dx = Math.floor((a[0] + b[0]) / 2 + 1e-6), dy = Math.floor((a[1] + b[1]) / 2 / cell.tall + 1e-6) * cell.tall, m = q => [q[0] - dx, q[1] - dy], one = key(m(a)), two = key(m(b)), k = one < two ? one + ';' + two : two + ';' + one; if (!seen.has(k)) { seen.add(k); segs.push([m(a), m(b)]); } }));
        }
        const bounds = own.map(p => most(p.pts)), sides = edge ? [p => p[0] - from, p => from + count - p[0]] : [], ends = [p => p[1], p => Z.vTop - p[1]], all = ends.concat(sides);
        for (let j = -1; j <= rows; j++) for (let i = -2; i <= count + 1; i++) {
          const move = p => [p[0] + from + i, p[1] + j * cell.tall];
          own.forEach((p, n) => {
            if (!edge && (i < 0 || i >= count)) return;
            if (edge && (bounds[n][1] + i <= 1e-9 || bounds[n][0] + i >= count - 1e-9)) return;
            let pts = p.pts.map(move); all.forEach(fn => { if (pts.length) pts = cut(pts, fn); });
            if (pts.length > 2) polys.push({ role: p.role, top: !!p.top, pts: finer(pts, step, true).map(toS) });
          });
          segs.forEach(l => {
            if (!edge && (i < 0 || i >= count)) return;
            let now = l.map(move); all.forEach(fn => { if (now) now = cutLine(now, fn); });
            if (now && Math.hypot(now[0][0] - now[1][0], now[0][1] - now[1][1]) > 1e-6) lines.push(finer(now, step, false).map(toS));
          });
        }
        // the crown: a star whose points stand on the last ring
        const ring = Z.sTop, left = pro.L - ring;
        if (P.top !== 'none' && left > 1e-3) {
          const tips = Z.round <= 30 ? Z.round : P.n, wide = Z.round / tips, deep = 0.46;
          const flat = (a, b, n) => { const out = [], pa = a[0] / Z.round * TAU, pb = b[0] / Z.round * TAU, A = [a[1] * Math.cos(pa), a[1] * Math.sin(pa)], B = [b[1] * Math.cos(pb), b[1] * Math.sin(pb)]; for (let i = 0; i <= n; i++) { const x = A[0] + (B[0] - A[0]) * i / n, y = A[1] + (B[1] - A[1]) * i / n, ang = Math.atan2(y, x), turn = Math.round((pa + (pb - pa) * i / n - ang) / TAU) * TAU; out.push([(ang + turn) / TAU * Z.round, pro.L - Math.hypot(x, y) * left]); } return out; };
          for (let i = 0; i < tips; i++) {
            const a = i * wide, b = a + wide, m = a + wide / 2; if (m < from || m > from + count) continue;
            const up = flat([a, deep], [m, 1], 6), down = flat([m, 1], [b, deep], 6);
            if (P.top === 'star') {
              const spoke = n => [...Array(12)].map((_, q) => [n, pro.L + (up[0][1] - pro.L) * q / 12]); polys.push({ role: 0, pts: spoke(a).concat(up, down.slice(1), spoke(b).reverse()) });
              const arc = n => [...Array(7)].map((_, q) => [n + wide / 2 * q / 6, ring]);
              if (edge) polys.push({ role: 1, pts: up.concat(arc(a).reverse().slice(1)) }, { role: 1, pts: down.concat(arc(m).reverse().slice(1)) });
              else polys.push({ role: 1, pts: down.concat(up.slice(1).map(p => [p[0] + wide, p[1]]), arc(b).reverse().slice(1), arc(m).reverse().slice(1)) });
              lines.push(up, down, spoke(a).concat([up[0]])); if (edge) lines.push(spoke(b).concat([down[down.length - 1]]));
            } else { const spoke = n => [...Array(12)].map((_, q) => [n, pro.L + (ring - pro.L) * q / 12]); polys.push({ role: 0, pts: spoke(a).concat([...Array(9)].map((_, q) => [a + wide * q / 8, ring]), spoke(b).reverse()) }); }
          }
        }
        return Object.assign(Z, { polys, lines, rings: [0, ring] });
      }

      /* ======================== flat sections ======================== */
      const widthOf = (P, r) => r * (P.fit === 'flat' ? Math.tan(Math.PI / P.n) : Math.PI / P.n);
      function gore(P) {
        const a = P.dia / 2, pro = profile(P), N = 160, edge = [];
        for (let i = 0; i <= N; i++) { const s = pro.L * i / N; edge.push([widthOf(P, pro.at(s).r) * a, -s * a]); }
        edge[N][0] = 0;
        const right = edge.map(p => [p[0], p[1]]), leftSide = edge.map(p => [-p[0], p[1]]), tabs = [];
        if (P.tab > 0) {
          const long = pro.L * a, count = Math.max(5, Math.min(26, Math.round(long / (P.tab * 2.4)))), at = t => { const x = Math.max(0, Math.min(N, t * N)), i = Math.min(N - 1, Math.floor(x)); return VLT.lerp(right[i], right[i + 1], x - i); };
          for (let i = 0; i < count; i++) {
            const t0 = i / count, t1 = (i + 1) / count, p = at(t0), q = at(t1); if (Math.min(p[0], q[0]) < P.tab * 0.35) break;
            const l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-e[1], e[0]], d = Math.min(P.tab, Math.max(p[0], q[0]) * 0.9), c = Math.min(d * 0.7, l * 0.38), mid = []; for (let m = Math.ceil(t0 * N + 1e-6); m < t1 * N - 1e-6; m++) mid.push(right[m]);
            tabs.push({ root: [p].concat(mid, [q]), pts: [p, [p[0] + e[0] * c + n[0] * d, p[1] + e[1] * c + n[1] * d], [q[0] - e[0] * c + n[0] * d, q[1] - e[1] * c + n[1] * d], q] });
          }
          if (P.base) { const w = right[0][0], d = P.tab, c = Math.min(d * 0.7, w * 0.4); tabs.unshift({ base: true, root: [leftSide[0], right[0]], pts: [leftSide[0], [-w + c, d], [w - c, d], right[0]] }); }
        }
        const body = leftSide.concat(right.slice(0, -1).reverse()), all = body.concat(tabs.flatMap(t => t.pts)), box = [0, 1].map(n => [Math.min(...all.map(p => p[n])), Math.max(...all.map(p => p[n]))]);
        // the outline with the tabs, once round: up the left side, down the right side
        const round = leftSide.slice(), sideTabs = tabs.filter(t => !t.base), last = sideTabs.length ? sideTabs[sideTabs.length - 1].pts[3] : right[0];
        right.slice().reverse().forEach(p => { if (p[1] < last[1] - 1e-6 && p[0] > 0) round.push(p); }); round.push(last); sideTabs.slice().reverse().forEach(t => round.push(t.pts[2], t.pts[1], t.pts[0])); const under = tabs.find(t => t.base); if (under) round.push(under.pts[2], under.pts[1]);
        return { right, left: leftSide, body, tabs, round, box, w: box[0][1] - box[0][0], h: box[1][1] - box[1][0], a, pro };
      }
      // how far the section is off, in plain numbers
      function error(P) {
        const g = gore(P), len = pts => pts.reduce((sum, p, i) => sum + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), side = len(g.right), mid = g.pro.L * g.a;
        return { side, mid, more: side - mid, part: (side - mid) / mid, out: g.pro.wide * g.a * (1 / Math.cos(Math.PI / P.n) - 1), wide: 2 * Math.max(...g.right.map(p => p[0])), high: g.pro.H * g.a };
      }
      const flatAt = (P, g) => { const half = P.k / 2; return p => { const r = g.pro.at(p[1]).r; return [widthOf(P, r) * g.a * (p[0] - half) / half, -p[1] * g.a]; }; };
      function gorePaint(c, P, k, ox, oy, pen, o) {
        const got = o.once || (o.once = {}), g = got.g || (got.g = gore(P)), Z = lay(P, 0, P.k, true), put = flatAt(P, g), at = p => [ox + (p[0] - g.box[0][0]) * k, oy + (p[1] - g.box[1][0]) * k], path = (pts, shut) => { pts.forEach((p, i) => { const q = at(p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); if (shut) c.closePath(); };
        const fill = (pts, col) => { c.save(); c.globalAlpha = 1; c.fillStyle = col; c.beginPath(); path(pts, true); c.fill(); c.restore(); };
        if (o.tabs) g.tabs.forEach(t => fill(t.pts, '#ece4d2'));
        if (o.tint) (got.polys || (got.polys = Z.polys.slice().sort((p, q) => p.top - q.top).map(p => ({ role: p.role, pts: p.pts.map(put) })))).forEach(p => fill(p.pts, o.tint(p.role)));
        if (o.lines !== false) { pen('thin'); c.beginPath(); (got.lines || (got.lines = VLT.joinUp(Z.lines.map(l => l.map(put)).filter(l => l.length === 2)).concat(Z.lines.filter(l => l.length !== 2).map(l => ({ pts: l.map(put), shut: false }))))).forEach(l => path(l.pts, l.shut)); if (P.top !== 'none' || o.ring) path([...Array(9)].map((_, i) => put([P.k * i / 8, Z.sTop])), false); c.stroke(); }
        if (o.tabs && g.tabs.length) { pen('fold'); c.beginPath(); g.tabs.forEach(t => path(t.root, false)); c.stroke(); pen('cut'); c.beginPath(); path(g.round, true); c.stroke(); }
        else { pen('cut'); c.beginPath(); path(g.body, true); c.stroke(); }
        return g;
      }

      /* ======================== the dome in space ======================== */
      function space(P, yaw, tilt) {
        const pro = profile(P), E = tilt * DEG, ce = Math.cos(E), se = Math.sin(E), turn = yaw * DEG, round = P.n * P.k, limits = [];
        const limit = s => { const [nr, nz] = pro.out(s); if (E > 1.5707) return nz > 0 ? Math.PI : 0; if (nr < 1e-6) return nz * se >= 0 ? Math.PI : 0; const v = -se / ce * nz / nr; return v <= -1 ? Math.PI : v >= 1 ? 0 : Math.acos(v); };
        for (let i = 0; i <= 400; i++) limits.push(limit(pro.L * i / 400));
        const lim = s => { let x = s / pro.L * 400; x = x < 0 ? 0 : x > 400 ? 400 : x; const i = x > 399 ? 399 : x | 0; return limits[i] + (limits[i + 1] - limits[i]) * (x - i); };
        const ang = U => U / round * TAU + turn, near = a => a - Math.round(a / TAU) * TAU;
        const put = (a, s) => { const q = pro.at(s); return [q.r * Math.sin(a), q.r * Math.cos(a) * se - q.z * ce]; };
        const zWide = pro.pts.find(p => p[0] >= pro.wide - 1e-9)[1];
        const hidden = (a, s) => {   // does the bulge stand in the way?
          if (!pro.bulged || se < 1e-3) return false;
          const q = pro.at(s), x = q.r * Math.sin(a), y = q.r * Math.cos(a); if (y >= 0) return false;   // only the tip can hide something, and only what is behind it
          const far = 2.6 * pro.wide;
          for (let i = 1; i <= 60; i++) { const t = 0.03 + far * i / 60, z = q.z + t * se; if (z >= pro.H) return false; const y1 = y + t * ce; if (Math.abs(y1) > pro.wide && y1 > 0) return false; if (Math.hypot(x, y1) < pro.rOfZ(z) - 1e-3) return true; if (y1 > 0 && z > zWide) return false; }   // (past the axis the dome only draws back)
          return false;
        };
        const sees = p => { const a = near(ang(p[0])); return Math.abs(a) <= lim(p[1]) + 1e-9 && !hidden(a, p[1]); };
        const line = pts => {   // the parts that are seen
          const out = []; let now = null, was = null, on = false;
          const edge = (p, q) => { let a = p, b = q; for (let i = 0; i < 12; i++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (sees(m) === sees(p)) a = m; else b = m; } return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
          pts.forEach(p => { const ok = sees(p); if (was && ok !== on) { const m = edge(was, p); if (ok) now = [put(ang(m[0]), m[1])]; else { now.push(put(ang(m[0]), m[1])); out.push(now); now = null; } } if (ok) { if (!now) now = []; now.push(put(ang(p[0]), p[1])); } was = p; on = ok; });
          if (now && now.length > 1) out.push(now);
          return out;
        };
        const lit = (n, a) => Math.max(0, n[0] * Math.sin(a) * -0.45 + (n[0] * Math.cos(a) * se - n[1] * ce) * -0.62 + (n[0] * Math.cos(a) * ce + n[1] * se) * 0.64);
        const shape = pts => {   // a filled shape, cut at the edge of what faces you
          const mid = pts.reduce((sum, p) => sum + p[0], 0) / pts.length, back = Math.round(ang(mid) / TAU) * TAU; if (Math.abs(ang(mid) - back) > 2.4 && lim(pts[0][1]) < 1.8) return null;
          let list = pts.map(p => [ang(p[0]) - back, p[1]]);
          let some = false, whole = true; list.forEach(p => { const over = Math.abs(p[0]) - lim(p[1]); if (over <= 0) some = true; if (over > -3e-3) whole = false; });
          if (!some) return null;
          if (!whole) {
          list = cut(list, p => (lim(p[1]) > 3.1415 ? 1 : lim(p[1]) - p[0])); if (list.length > 2) list = cut(list, p => (lim(p[1]) > 3.1415 ? 1 : lim(p[1]) + p[0]));
          if (list.length < 3) return null;
          // along the edge of what is seen the shape follows the curve, not a straight line
          const rimmed = p => lim(p[1]) < 3.1415 && Math.abs(Math.abs(p[0]) - lim(p[1])) < 2e-3;
          list = list.flatMap((p, i) => { const q = list[(i + 1) % list.length]; if (!rimmed(p) || !rimmed(q) || p[0] * q[0] < 0) return [p]; return [...Array(6)].map((_, n) => { const s = p[1] + (q[1] - p[1]) * n / 6; return n ? [Math.sign(p[0]) * lim(s), s] : p; }); });
          }
          const c = list.reduce((sum, p) => [sum[0] + p[0] / list.length, sum[1] + p[1] / list.length], [0, 0]), n = pro.out(c[1]);
          return { pts: list.map(p => put(p[0], p[1])), z: pro.at(c[1]).z, light: lit(n, c[0]) };
        };
        const rim = [1, -1].map(side => { const list = []; let now = []; for (let i = 0; i <= 400; i++) { const s = pro.L * i / 400, t = limits[i], ok = t > 1e-3 && t < 3.1415 && !hidden(side * t, s); if (ok) now.push(put(side * t, s)); else { if (now.length > 1) list.push(now); now = []; } } if (now.length > 1) list.push(now); return list; }).flat();
        const box = [Infinity, -Infinity]; for (let i = 0; i <= 60; i++) for (let j = 0; j < 36; j++) { const y = put(j * TAU / 36, pro.L * i / 60)[1]; box[0] = Math.min(box[0], y); box[1] = Math.max(box[1], y); }
        // The same for one section and its n copies. What lies wholly in front is only turned; the rest takes the careful way above
        const ready = pts => pts.map(p => { const q = pro.at(p[1]); return { u: ang(p[0]), r: q.r, z: q.z, l: lim(p[1]) }; });
        const all = (pts, i) => { const by = i * TAU / P.n; let front = true, back = true; for (const p of pts) { const a = Math.abs(near(p.u + by)); if (a > p.l - 3e-3 || (pro.bulged && a > 1.57)) front = false; if (a <= p.l + 0.02) back = false; } return front ? 1 : back ? -1 : 0; };
        const turnPut = (pts, i) => pts.map(p => { const a = p.u + i * TAU / P.n; return [p.r * Math.sin(a), p.r * Math.cos(a) * se - p.z * ce]; });
        const lines = list => { const out = [], own = list.map(ready); for (let i = 0; i < P.n; i++) own.forEach((pts, m) => { const how = all(pts, i); if (how > 0) out.push(turnPut(pts, i)); else if (!how) out.push(...line(list[m].map(p => [p[0] + i * P.k, p[1]]))); }); return out; };
        const shapes = list => {
          const out = [], own = list.map(p => { const c = p.pts.reduce((sum, q) => [sum[0] + q[0] / p.pts.length, sum[1] + q[1] / p.pts.length], [0, 0]); return { pts: ready(p.pts), n: pro.out(c[1]), u: ang(c[0]), z: pro.at(c[1]).z }; });
          for (let i = 0; i < P.n; i++) own.forEach((o, m) => {
            const p = list[m], how = all(o.pts, i); if (how < 0) return;
            const got = how > 0 ? { pts: turnPut(o.pts, i), z: o.z, light: lit(o.n, o.u + i * TAU / P.n) } : shape(p.pts.map(q => [q[0] + i * P.k, q[1]])); if (got) out.push(Object.assign({ role: p.role, top: p.top }, got));
          });
          return out;
        };
        return { pro, line, shape, lines, shapes, rim, box, sees, put, ang };
      }
      return { profile, cellOf, sizes, lay, layAll, gore, gorePaint, error, space, plates, cut, widthOf, flatAt, plateCell };
    })();

    {
      const ID = 'vault-dome', PAPER = [253, 250, 242], mm = v => String(+v.toFixed(1));
      const SHAPES = [['ball', 'Half ball'], ['pointed', 'Pointed dome'], ['onion', 'Onion'], ['shallow', 'Shallow']];
      const side = P => P.view === 'side', own = P => P.pat !== 'plate';
      const pen = h => kind => { if (kind === 'fold') { h.ink(0.8); h.c.setLineDash([5, 3]); } else h.ink(kind === 'thin' ? 1 : 1.4); };
      const tintOf = (P, pal) => { if (P.colour === 'none') return null; const t = VLT.tints(pal), list = [0, 1, 2].map(i => (pal ? t(i) : [[47, 111, 134], [236, 214, 160], [181, 84, 58]][i])); return role => list[role % 3]; };
      const SEAM = '#9c2f1e';

      function drawSide(h, P, st) {
        const V = VLTDOME.space(P, P.yaw, P.tilt), rad = Math.max(V.pro.wide, (V.box[1] - V.box[0]) / 2), k = h.R / Math.hypot(rad, rad * 0.35) * 1.02, mid = (V.box[0] + V.box[1]) / 2, at = p => [p[0] * k, (p[1] - mid) * k], round = P.n * P.k, tint = tintOf(P, h.pal);
        const Z = st >= 3 ? VLTDOME.lay(P, 0, P.k, false) : VLTDOME.sizes(P);
        if (st >= 4 && tint) V.shapes(Z.polys).sort((p, q) => p.top - q.top || p.z - q.z).forEach(p => h.fillPoly(p.pts.map(at), VLT.hexOf(VLT.mix([30, 24, 34], tint(p.role), P.pat === 'plate' ? 0.9 : 0.6 + 0.4 * p.light))));
        const meridian = U => [...Array(61)].map((_, i) => [U, Z.pro.L * i / 60 * 0.9999]), circle = s => [...Array(145)].map((_, i) => [round * i / 144, s]), many = lists => lists.flatMap(l => V.line(l)).map(l => l.map(at));
        if (st >= 3) { h.ink(st === 3 ? 1.1 : 0.9).polys(V.lines(Z.lines).map(l => l.map(at)), false); if (P.top !== 'none') h.polys(many([circle(Z.sTop)]), false); }
        else {
          const cells = []; if (st === 2) { for (let i = 0; i < round; i++) cells.push(meridian(i).map(p => [p[0], Math.min(p[1], Z.sTop)])); for (let j = 1; j <= Z.rows; j++) cells.push(circle(Z.pro.sOfV(j * Z.cell.tall * Z.unit))); h.ink(1).polys(many(cells), false); }
        }
        if (st < 3 || P.seams) h.colour(SEAM, st < 3 ? 1.6 : 1.3, 1).polys(many([...Array(P.n)].map((_, i) => meridian(i * P.k))), false);
        h.ink(1.6).polys(V.rim.map(l => l.map(at)).concat(many([circle(0)])), false);
      }
      function drawBelow(h, P, st) {
        const Z = VLTDOME.layAll(P), pro = Z.pro, k = h.R, round = P.n * P.k, turn = P.yaw * DEG, at = p => { const a = p[0] / round * TAU + turn, r = pro.at(p[1]).r * k; return [r * Math.sin(a), r * Math.cos(a)]; }, tint = tintOf(P, h.pal), open = pro.open;
        if (st >= 4 && tint) Z.polys.slice().sort((p, q) => p.top - q.top).forEach(p => { const pts = open ? VLTDOME.cut(p.pts, q => q[1] - open) : p.pts; if (pts.length > 2) h.fillPoly(pts.map(at), VLT.hexOf(VLT.mix(tint(p.role), PAPER, 0.08))); });
        if (st >= 3) {
          const list = []; Z.lines.forEach(l => { let now = []; l.forEach((p, i) => { if (p[1] >= open) { if (!now.length && i && l[i - 1][1] < open) { const q = l[i - 1], t = (open - q[1]) / (p[1] - q[1]); now.push([q[0] + (p[0] - q[0]) * t, open]); } now.push(p); } else { if (now.length) { const q = l[i - 1], t = (open - q[1]) / (p[1] - q[1]); now.push([q[0] + (p[0] - q[0]) * t, open]); list.push(now); } now = []; } }); if (now.length > 1) list.push(now); });
          h.ink(1).polys(list.map(l => l.map(at)), false);
        } else { h.ink(1); for (let j = 1; j < Z.rows; j++) { const s = pro.sOfV(j * Z.cell.tall * Z.unit); if (s > open) h.circle(0, 0, pro.at(s).r * k); } for (let i = 0; i < round; i++) h.poly([at([i, Math.max(open, 0)]), at([i, Z.sTop])], false); }
        if (P.top !== 'none') h.ink(1).circle(0, 0, pro.at(Z.sTop).r * k);
        if (P.seams || st < 3) h.colour(SEAM, 1.3, 1).polys([...Array(P.n)].map((_, i) => [at([i * P.k, open]), [0, 0]]), false);
        h.ink(1.6).circle(0, 0, k);
      }
      function drawGore(h, P, st) {
        const Q = st >= 4 ? P : Object.assign({}, P, { tab: 0 }), g = VLTDOME.gore(Q), k = 2 * h.R / Math.hypot(g.h, g.w), tint = tintOf(P, h.pal);
        VLTDOME.gorePaint(h.c, Q, k * h.s, -g.w * k / 2 * h.s, -g.h * k / 2 * h.s, pen(h), { tabs: st >= 4, tint: st >= 4 && tint ? r => VLT.hexOf(VLT.mix(tint(r), PAPER, 0.1)) : null, lines: st >= 3 });
        const x = p => (p - g.box[0][0]) * k - g.w * k / 2, y = p => (p - g.box[1][0]) * k - g.h * k / 2;
        if (st < 4) { h.guide(0.6, [4, 3]).line(x(0), y(0), x(0), y(-g.pro.L * g.a)); for (let i = 1; i < 8; i++) { const p = g.right[i * 20]; h.line(x(-p[0]), y(p[1]), x(p[0]), y(p[1])); } }
        return k;
      }
      function drawAll(h, P, st) {
        const Q = Object.assign({}, P, { tab: 0 }), g = VLTDOME.gore(Q), rows = P.n > 12 ? 2 : 1, per = Math.ceil(P.n / rows), k = Math.min(2 * h.R / (per * g.w), 2 * h.R / (rows * g.h * 1.04)), tint = tintOf(P, h.pal), once = {};
        for (let i = 0; i < P.n; i++) { const row = Math.floor(i / per), col = i - row * per, here = Math.min(per, P.n - row * per); VLTDOME.gorePaint(h.c, Q, k * h.s, (col - here / 2) * g.w * k * h.s, ((row - rows / 2) * g.h * 1.04 + g.h * 0.02) * k * h.s, pen(h), { once, tabs: false, tint: st >= 4 && tint ? r => VLT.hexOf(VLT.mix(tint(r), PAPER, 0.1)) : null, lines: st >= 3 }); }
        return k;
      }
      function drawCurve(h, P) {   // the curve that makes the dome, with equal steps along it
        const pro = VLTDOME.profile(P), k = Math.min(h.R / pro.wide, 2 * h.R / pro.H) * 0.86, y0 = pro.H * k / 2, at = s => { const q = pro.at(s); return [q.r * k, y0 - q.z * k]; }, pts = [...Array(121)].map((_, i) => at(pro.L * i / 120));
        h.guide(0.6, [6, 4]).line(0, y0 + 4, 0, y0 - pro.H * k - 4).line(-pro.wide * k, y0, pro.wide * k, y0).poly(pts.map(p => [-p[0], p[1]]), false);
        h.ink(1.8).poly(pts, false); h.dots([...Array(13)].map((_, i) => at(pro.L * i / 12)), 0.8);
        for (let i = 0; i < 13; i++) { const p = at(pro.L * i / 12); h.guide(0.4, [2, 3]).line(0, p[1], p[0], p[1]); }
      }

      defGen({
        id: ID, group: 'Pattern generators', lib: 'Solids: plates, nets and domes', name: 'Dome Patterns & Sections', subtitle: 'A star or ring pattern on a dome, divided into flat sections to cut out and join',
        blurb: 'A pattern laid on a dome, whose repeats become smaller towards the top at exactly the rate at which the dome becomes narrower. The dome is divided into equal sections. See it from the side, from below, or as the flat section to print, cut out and glue. A round dome can never be laid quite flat: the line under the drawing says how large the error is, and more sections make it smaller. For large sheets use Make…, tab Fold it.',
        params: [
          gS('shape', 'Shape of the dome', 'pointed', SHAPES, { tip: 'The curve of the dome, from the base to the top.' }),
          gS('view', 'What to show', 'side', [['side', 'From the side'], ['below', 'From below, inside'], ['gore', 'One flat section, with tabs'], ['all', 'All sections side by side']], { tip: 'The dome as you see it, or its flat sections. The section has the true length of the curve.' }),
          gR('n', 'Sections', 12, 6, 24, 1, { tip: 'Into how many equal pieces the dome is divided. More sections come closer to a round dome, but there is more to cut and glue.' }),
          gS('pat', 'Pattern', 'star', [['star', 'Eight-pointed stars and crosses'], ['rose', 'Rosettes with eight petals'], ['hex', 'Six-pointed stars'], ['net', 'Net of diamonds'], ['scales', 'Fish scales'], ['plate', 'One of the pattern plates']], { tip: 'The first five were made for domes. The last lays the repeat of a pattern plate on the dome; choose the plate under Advanced.' }),
          gR('k', 'Repeats in each section', 1, 1, 4, 1, { tip: 'How often the pattern repeats across one section. More repeats make a finer pattern with more rows.' }),
          gR('crown', 'Size of the crown (%)', 16, 4, 60, 1, { tip: 'Where the rows stop and the star at the top begins. Only whole rows are laid, and none too small to see, so the crown is often larger than you ask.' }),
          gR('yaw', 'Turn (°)', 10, -180, 180, 1, { on: P => side(P) || P.view === 'below', tip: 'Turns the dome round its axis. From the side you can also drag the drawing.' }),
          gR('tilt', 'Look from above (°)', 18, 0, 90, 1, { on: side, tip: 'At 0 you look straight at the side, at 90 straight down on the top. You can also drag the drawing.' }),
          gS('colour', 'Colours', 'fill', [['fill', 'Filled'], ['none', 'Lines only']], { tip: 'Fills the shapes of the pattern, or leaves only the lines to colour in yourself.' }),
          gR('dia', 'Width of the dome at its base (mm)', 200, 40, 2000, 5, { adv: true, tip: 'The true size of the finished dome. It decides the size of the printed sections.' }),
          gR('high', 'Height (% of the usual)', 100, 80, 150, 1, { adv: true, on: P => P.shape !== 'ball', tip: 'Makes the dome lower or higher. A half ball always is as high as half its width.' }),
          gR('bulge', 'Bulge of the onion (%)', 14, 2, 35, 1, { adv: true, on: P => P.shape === 'onion', tip: 'How far the onion dome is wider than its base.' }),
          gS('fit', 'Width of a section', 'flat', [['flat', 'For card: exact, with flat sides'], ['round', 'For paper that gives: true width round the dome']], { adv: true, tip: 'With flat sides the sections meet exactly and the dome has corners. The other has the true distance round, but its sides come out too long.' }),
          gS('plate', 'Pattern plate', '', [], { adv: true, on: P => P.pat === 'plate', tip: 'The plate whose repeat is laid on the dome. Repeats that are very wide give few rows.' }),
          gR('angle', 'Angle of the lines in the plate (°, 0 = its own)', 0, 0, 80, 1, { adv: true, on: P => P.pat === 'plate', tip: 'The angle at which the lines leave the sides of the tiles. It makes the stars sharper or blunter.' }),
          gR('sharp', 'Size of the inner corners (%)', 100, 60, 120, 1, { adv: true, on: P => own(P) && P.pat !== 'net', tip: 'Smaller makes the points of the stars longer and sharper.' }),
          gB('extra', 'Smaller shapes inside', true, { adv: true, on: own, tip: 'Adds a small star or shape inside the larger ones.' }),
          gS('top', 'The crown', 'star', [['star', 'A star'], ['plain', 'Plain, without a star'], ['none', 'Left open']], { adv: true, tip: 'What closes the pattern at the top, where another whole row would be too small.' }),
          gB('seams', 'Show the seams', true, { adv: true, on: P => side(P) || P.view === 'below', tip: 'Draws a red line where two sections meet.' }),
          gR('tab', 'Width of the glue tabs (mm)', 7, 3, 20, 0.5, { adv: true, tip: 'How wide the tabs along one side of each section are.' }),
          gB('base', 'Tab along the base', false, { adv: true, tip: 'A tab to glue the dome to a base.' })
        ],
        steps: [
          ['The Curve', 'Draw half of the outline of the dome beside its axis. Turned round the axis, it makes the dome. The dots lie at equal distances along the curve.'],
          ['The Sections', 'Divide the base into equal parts and draw a line from every point to the top. All the sections are the same.'],
          ['Rows That Shrink', 'Lay rows of cells round the dome. Every cell keeps its shape: a row is as much lower as it is shorter than the one below. A crown closes the top.'],
          ['The Pattern', 'Draw the same piece of the pattern in every cell. Because all the cells have the same shape, the lines run on from cell to cell and across the seams.'],
          ['The Finished View', 'The dome in colour, or its flat section. The middle line of a section has the true length of the curve.']
        ],
        summary: P => { const E = VLTDOME.error(P); return TX('{1} sections, {2} mm wide, {3} mm high', P.n, mm(P.dia), mm(E.high)); },
        draw(h, P, st) {
          const E = VLTDOME.error(P), Z = VLTDOME.sizes(P), say = [TX('{1} rows. Section: {2} mm long along the curve, {3} mm wide.', Z.rows, mm(E.mid), mm(E.wide))];
          if (st === 0) { drawCurve(h, P); return TX('The curve is {1} mm long and {2} mm high.', mm(E.mid), mm(E.high)); }
          let k = 0;
          if (P.view === 'side' || st === 1) drawSide(h, P, st); else if (P.view === 'below') drawBelow(h, P, st); else k = (P.view === 'gore' ? drawGore : drawAll)(h, P, st);
          say.push(P.fit === 'flat' ? TX('The sections meet exactly. The finished dome has {1} flat sides: its corners stand up to {2} mm outside the round shape ({3}%).', P.n, mm(E.out), (100 * E.out / (VLTDOME.profile(P).wide * P.dia / 2)).toFixed(1)) : TX('The sides of a flat section are {1} mm ({2}%) longer than the curve they should follow: that much has to be eased in.', mm(E.more), (100 * E.part).toFixed(1)));
          if (P.pat === 'plate' && !VLTDOME.plateCell(P)) say.push(TX('The repeat of this plate is too wide for a dome; the stars are shown instead.'));
          if (k) say.push(TX('Shown at {1}% of the true size.', Math.round(k * 100)));
          if (P.view === 'gore') say.push(TX('Fold the tabs back and glue each one behind the next section.'));
          return say.join(' ');
        },
        pointer: {
          get cursor() { return side(gxParams(ID)) ? 'grab' : ''; },
          down(p, P) { if (!side(P) || state.generators.stepIndex < 1) return false; this.from = { p, yaw: P.yaw, tilt: P.tilt }; return true; },
          move(p) { if (this.from) { const got = VLT.turned(this.from, [2 * this.from.p[0] - p[0], p[1]]); Object.assign(state.generators.ext[ID], { yaw: got.yaw, tilt: Math.max(0, got.tilt) }); } },
          up() { if (this.from) { this.from = null; gxSet(ID, {}); } }
        }
      });
      VLTDOME.tintOf = tintOf;
    }
