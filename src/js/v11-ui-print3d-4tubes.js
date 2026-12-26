    /**
     * ============================================================================
     * V11 3D PRINT, REAL SHAPES 4: the curves in space as tubes (P3D_REAL['torus-knots'], P3D_REAL['lissajous-3d'])
     *
     * tu3Curve    the curve of the generator from its own formula, as a function of 0 to 1 for each loop; y points UP here, z towards the
     *             viewer: so the print seen from above is the drawing, and what passes over there lies higher here
     * tu3Study    how near the curve comes to itself and how sharply it bends: from that follows how thick a tube may be
     * tu3Tube     a ring of corners round each place of the curve, led along it without turning (each frame is the last one mirrored twice);
     *             what is left at the end is less than one side of the ring and is spread over the whole length
     * tu3Flat     lying flat: the height is pressed together as far as the strands leave room for each other, and each strand reaches down
     *             to the bed like a wall with a round top, except where it passes over another one. So nothing hangs in the air but short bridges
     * tu3Cut      cuts a tube off at a height, for a flat foot or a base plate
     * Names that start with tu3 are for this file only. It uses so3Pack, so3Done and others of v11-ui-print3d-3solids.js.
     * ============================================================================
     */
    const TU3_MOST = 1.9e6;     // triangles at most
    const TU3_MEET = 0.003;     // nearer than this part of the width: the curve meets itself

    /* ======================== the curves ======================== */
    // { loops: [t => [x, y, z]], own: the loop of the drawing for each, round: is the base a disc? }, in units of the curve
    function tu3Curve(id, P) {
      if (id === 'torus-knots') {
        const r = P.tube / 100, q3 = P.point / 100, g = gcdI(P.p, P.q), many = P.strands > 1 ? P.strands : 1, drawn = (+state.baseRadiusMM || 45) * 0.92, half = (many - 1) / 2 * P.beside, unit = drawn / (1 + r) * (1 - half / drawn), loops = [], own = [];
        for (let c = 0; c < g; c++) {
          const at = t => { const s = t * TAU / g, phi = P.q * s - Math.PI / 2, th = P.p * s + c * TAU / P.q, rr = 1 + r * ((1 - q3) * Math.cos(th) + q3 * Math.cos(3 * th)); return [rr * Math.cos(phi), -rr * Math.sin(phi), (P.flip ? -r : r) * Math.sin(th)]; };
          for (let j = 0; j < many; j++) {
            const off = (j * P.beside - half) / unit; own.push(c);
            loops.push(!off ? at : t => { const p = at(t), a = at(t - 1e-5), b = at(t + 1e-5), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1; return [p[0] + dy / len * off, p[1] - dx / len * off, p[2]]; });
          }
        }
        return { loops, own, round: true, colours: P.colours === 'loop' && g > 1 };
      }
      const yaw = P.yaw * DEG, pit = P.pitch * DEG, g = gcdI(gcdI(P.a, P.b), P.cz), a = P.a / g, b = P.b / g, cz = P.cz / g, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
      // a shared factor only makes the pen run over the same line again: the phases are those of the whole swing, so the line stays the same
      return { loops: [t => { const s = t * TAU, x = Math.cos(a * s + P.px), y = Math.cos(b * s), z = Math.cos(cz * s + P.pz), z1 = -x * sy + z * cy; return [x * cy + z * sy, -(y * cp - z1 * sp), y * sp + z1 * cp]; }], own: [0], round: false, colours: false };
    }

    const TU3_KEEP = [];
    // Samples of the curve with its first and second derivative, its size, its sharpest bend; near(squeeze): the smallest distance from itself
    function tu3Study(id, P, few) {
      const key = few ? '' : [id, state.baseRadiusMM, ...Object.keys(P).sort().map(k => P[k])].join(), hit = !few && TU3_KEEP.find(one => one.key === key); if (hit) return hit;
      const curve = tu3Curve(id, P), nL = curve.loops.length, M = few || Math.max(96, Math.ceil(3000 / nL)), N = M * nL, X = new Float64Array(N), Y = new Float64Array(N), Z = new Float64Array(N), d1 = [], d2 = [], eps = 1e-4;
      curve.loops.forEach((at, L) => { for (let i = 0; i < M; i++) { const t = i / M, p = at(t), a = at(t - eps), b = at(t + eps), v = L * M + i; X[v] = p[0]; Y[v] = p[1]; Z[v] = p[2]; d1.push([0, 1, 2].map(j => (b[j] - a[j]) / 2 / eps)); d2.push([0, 1, 2].map(j => (b[j] - 2 * p[j] + a[j]) / eps / eps)); } });
      const ends = list => { let lo = Infinity, hi = -Infinity; list.forEach(v => { if (v < lo) lo = v; if (v > hi) hi = v; }); return [lo, hi]; }, bx = ends(X), by = ends(Y), bz = ends(Z); let far = 0; for (let i = 0; i < N; i++) far = Math.max(far, Math.hypot(X[i], Y[i]));
      const bend = squeeze => { let most = 0; for (let i = 0; i < N; i++) { const u = d1[i], w = d2[i], uz = u[2] * squeeze, wz = w[2] * squeeze, cx = u[1] * wz - uz * w[1], cy = uz * w[0] - u[0] * wz, c = u[0] * w[1] - u[1] * w[0], s = Math.hypot(u[0], u[1], uz); most = Math.max(most, Math.hypot(cx, cy, c) / Math.max(1e-12, s ** 3)); } return 1 / Math.max(1e-9, most) * 0.985; };
      const near = squeeze => {
        // places on one strand closer together than half a turn of the sharpest bend cannot be in each other's way as long as the tube is thinner than that bend
        const rho = bend(squeeze), skip = new Float64Array(N + nL), best = new Float64Array(N).fill(Infinity), mate = new Int32Array(N), total = [];
        for (let L = 0; L < nL; L++) { let sum = 0; for (let i = 0; i < M; i++) { const v = L * M + i; skip[v] = sum; sum += Math.hypot(d1[v][0], d1[v][1], d1[v][2] * squeeze) / M; } total[L] = sum; }
        const apart = Math.PI * rho, scan = (i, from, to) => { const x = X[i], y = Y[i], z = Z[i]; let low = best[i], at = -1; for (let j = from; j < to; j++) { const dx = X[j] - x, dy = Y[j] - y, dz = (Z[j] - z) * squeeze, d = dx * dx + dy * dy + dz * dz; if (d < low) { low = d; at = j; } if (d < best[j]) { best[j] = d; mate[j] = i; } } if (at >= 0) { best[i] = low; mate[i] = at; } };
        for (let L = 0; L < nL; L++) { const end = (L + 1) * M; let from = L * M, to = from; for (let i = L * M; i < end; i++) { while (from < end && (from <= i || skip[from] - skip[i] < apart)) from++; while (to < end && total[L] - (skip[to] - skip[i]) >= apart) to++; scan(i, from, to); scan(i, end, N); } }
        const lows = []; for (let i = 0; i < N; i++) { const L = Math.floor(i / M) * M, a = L + (i - L + M - 1) % M, b = L + (i - L + 1) % M; if (best[i] < Infinity && best[i] <= best[a] && best[i] <= best[b]) lows.push(i); } lows.sort((a, b) => best[a] - best[b]);
        let least = Infinity; for (let i = 0; i < N; i++) if (best[i] < least) least = best[i]; least = Math.sqrt(least); if (few) return least;
        // the exact place between the samples
        const press = p => [p[0], p[1], p[2] * squeeze], tan = (at, t) => { const a = at(t - 1e-5), b = at(t + 1e-5); return press([0, 1, 2].map(j => (b[j] - a[j]) / 2e-5)); };
        lows.slice(0, 24).forEach(i => {
          const j = mate[i], f = curve.loops[Math.floor(i / M)], h = curve.loops[Math.floor(j / M)], s0 = (i % M) / M, t0 = (j % M) / M; let s = s0, t = t0;
          for (let turn = 0; turn < 12; turn++) {
            const p = press(f(s)), q = press(h(t)), d = SLD.sub(p, q), len = SLD.len(d); if (Math.abs(s - s0) < 3 / M && Math.abs(t - t0) < 3 / M) least = Math.min(least, len); else break; if (len < 1e-9) break;
            const a = tan(f, s), b = tan(h, t), aa = SLD.dot(a, a) * (1 + 1e-6), bb = SLD.dot(b, b) * (1 + 1e-6), ab = SLD.dot(a, b), da = SLD.dot(d, a), db = SLD.dot(d, b), det = aa * bb - ab * ab; if (det < 1e-12) break;
            s -= (da * bb - db * ab) / det; t -= (da * ab - db * aa) / det;
          }
        });
        return least;
      };
      // the tightest bend, seen from above (high = 0) or in space (1): looked for between the samples too, since strands side by side can fold over in a very short piece
      const tightest = high => {
        const turn = (u, w) => { const uz = u[2] * high, wz = w[2] * high; return Math.hypot(u[1] * wz - uz * w[1], uz * w[0] - u[0] * wz, u[0] * w[1] - u[1] * w[0]) / Math.max(1e-12, Math.hypot(u[0], u[1], uz) ** 3); };
        const here = (at, t) => { const p = at(t), a = at(t - eps), b = at(t + eps); return turn([0, 1, 2].map(j => (b[j] - a[j]) / 2 / eps), [0, 1, 2].map(j => (b[j] - 2 * p[j] + a[j]) / eps / eps)); }, all = d1.map((u, i) => turn(u, d2[i])); let most = 1e-9;
        curve.loops.forEach((at, L) => { for (let i = 0; i < M; i++) { let best = all[L * M + i]; if (best < all[L * M + (i + 1) % M] || best < all[L * M + (i + M - 1) % M]) continue; let mid = i / M; for (let h = 1 / M / 4; h > 2e-6; h /= 4) { const from = mid; for (let j = -4; j <= 4; j++) { const v = j ? here(at, from + j * h) : 0; if (v > best) { best = v; mid = from + j * h; } } } most = Math.max(most, best); } });
        return 0.985 / most;
      };
      const out = { key, curve, M, box: [bx, by, bz], far, rho: few ? bend(1) : tightest(1), rhoFlat: few ? 0 : tightest(0), near, whole: near(1) };
      if (!few) { TU3_KEEP.unshift(out); TU3_KEEP.length = Math.min(TU3_KEEP.length, 4); }
      return out;
    }

    /* ======================== tubes ======================== */
    // Places along a loop in mm, closer together where it bends: [{ p, t }]. put: from the curve to mm, longest: mm between two at most
    function tu3Steps(at, put, outer, tol, longest) {
      const n = 2400, pts = []; for (let i = 0; i < n; i++) pts.push(put(at(i / n)));
      const cum = [0], len = pts.map((p, i) => SLD.len(SLD.sub(pts[(i + 1) % n], p)));
      for (let i = 0; i < n; i++) {
        const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], u = SLD.sub(b, a), w = SLD.sub(c, b), bend = SLD.len(SLD.cross(u, w)) / Math.max(1e-12, SLD.len(u) * SLD.len(w)) / ((len[i] + len[(i + n - 1) % n]) / 2);
        cum.push(cum[i] + len[i] / Math.min(longest, Math.sqrt(8 * tol / Math.max(1e-9, bend * (1 + bend * outer)))));
      }
      const N = Math.max(24, Math.ceil(cum[n])), out = []; let j = 0;
      for (let i = 0; i < N; i++) { const goal = cum[n] * i / N; while (cum[j + 1] < goal) j++; out.push((j + (goal - cum[j]) / (cum[j + 1] - cum[j])) / n); }
      return out;
    }
    const tu3Way = (at, put, t) => SLD.unit(SLD.sub(put(at(t + 1e-5)), put(at(t - 1e-5))));
    // A tube with n sides whose corners lie `wide` from the curve
    function tu3Tube(at, put, wide, n, tol, longest) {
      const ts = tu3Steps(at, put, wide, tol, longest), N = ts.length, P = ts.map(t => put(at(t))), T = ts.map(t => tu3Way(at, put, t)), U = [], pts = [], tri = [], side = TAU / n;
      U.push(SLD.unit(SLD.cross(T[0], Math.abs(T[0][2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
      const next = (i, j) => { const v = SLD.sub(P[j], P[i]), c = SLD.dot(v, v), u = SLD.sub(U[i], SLD.mul(v, 2 / c * SLD.dot(v, U[i]))), t = SLD.sub(T[i], SLD.mul(v, 2 / c * SLD.dot(v, T[i]))), w = SLD.sub(T[j], t), d = SLD.dot(w, w); return d < 1e-20 ? u : SLD.sub(u, SLD.mul(w, 2 / d * SLD.dot(w, u))); };
      for (let i = 1; i < N; i++) { const u = next(i - 1, i); U.push(SLD.unit(SLD.sub(u, SLD.mul(T[i], SLD.dot(u, T[i]))))); }
      const last = next(N - 1, 0), W0 = SLD.cross(T[0], U[0]), turn = Math.atan2(SLD.dot(last, W0), SLD.dot(last, U[0])), shift = Math.round(turn / side), rest = turn - shift * side;     // the frame comes back turned by this much
      for (let i = 0; i < N; i++) { const w = SLD.cross(T[i], U[i]), back = -rest * i / N; for (let j = 0; j < n; j++) { const a = back + j * side, c = wide * Math.cos(a), s = wide * Math.sin(a); pts.push([P[i][0] + U[i][0] * c + w[0] * s, P[i][1] + U[i][1] * c + w[1] * s, P[i][2] + U[i][2] * c + w[2] * s]); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) {
        const on = i + 1 < N ? i + 1 : 0, add = on ? 0 : shift, q = (j + 1) % n, a = i * n + j, b = i * n + q, c = on * n + (((q + add) % n) + n) % n, d = on * n + (((j + add) % n) + n) % n;
        tri.push(a, b, c, a, c, d);
      }
      return { pts, tri, N };
    }

    /* ======================== cutting it off below ======================== */
    /**
     * What of a body in whole thousandths lies above the height c, open below: { pts, tri, loops } or null
     * loops: lists of numbers of corners at the height c, each to the left round what is solid there. Corners within slack of c are put on it.
     */
    function tu3Cut(mesh, c, slack) {
      const pts = mesh.pts.map(p => (Math.abs(p[2] - c) <= slack ? [p[0], p[1], c] : p)), up = p => Math.sign(p[2] - c), out = [], tri = [], id = new Map(), flat = new Map();
      const put = (key, p) => { if (id.has(key)) return id.get(key); let at; if (p[2] === c) { const spot = p[0] * 4294967296 + p[1]; at = flat.get(spot); if (at === undefined) { at = out.length; out.push(p); flat.set(spot, at); } } else { at = out.length; out.push(p); } id.set(key, at); return at; };
      const own = v => put(v, pts[v]), big = pts.length, mid = (v, w) => { const [a, b] = v < w ? [v, w] : [w, v], p = pts[a], q = pts[b], t = (c - p[2]) / (q[2] - p[2]); return put(big + a * big + b, [Math.round(p[0] + (q[0] - p[0]) * t), Math.round(p[1] + (q[1] - p[1]) * t), c]); };
      const add = (a, b, d) => { if (a !== b && b !== d && d !== a) tri.push(a, b, d); };
      for (let i = 0; i < mesh.tri.length; i += 3) {
        const v = [mesh.tri[i], mesh.tri[i + 1], mesh.tri[i + 2]], s = v.map(one => up(pts[one])); if (!s.some(one => one > 0)) continue;
        if (!s.some(one => one < 0)) { add(own(v[0]), own(v[1]), own(v[2])); continue; }
        const ring = []; v.forEach((one, j) => { const q = (j + 1) % 3; if (s[j] >= 0) ring.push(own(one)); if (s[j] * s[q] < 0) ring.push(mid(one, v[q])); });
        for (let j = 1; j + 1 < ring.length; j++) add(ring[0], ring[j], ring[j + 1]);
      }
      const open = new Map(), V = out.length; for (let i = 0; i < tri.length; i += 3) for (let j = 0; j < 3; j++) { const a = tri[i + j], b = tri[i + (j + 1) % 3]; if (out[a][2] === c && out[b][2] === c && !open.delete(b * V + a)) open.set(a * V + b, [a, b]); }
      const next = new Map(); for (const [a, b] of open.values()) { if (next.has(a)) return null; next.set(a, b); }
      const loops = []; while (next.size) { const start = next.keys().next().value, loop = []; let at = start; while (next.has(at)) { loop.push(at); const to = next.get(at); next.delete(at); at = to; } if (at !== start || loop.length < 3) return null; loops.push(loop); }
      return { pts: out, tri, loops };
    }
    // Closed below with the loops of a cut. outline: null for a flat foot, or a ring of points for a plate from low to c under it
    function tu3Foot(cut, c, outline, low) {
      const pts = cut.pts.slice(), tri = cut.tri.slice(), up = [0, 0, 1]; if (!outline) return so3Fill(pts, cut.loops, up, tri, true, true) ? { pts, tri } : null;
      const top = outline.map(p => { pts.push([p[0], p[1], c]); return pts.length - 1; }), under = outline.map(p => { pts.push([p[0], p[1], low]); return pts.length - 1; }), n = top.length;
      if (!so3Fill(pts, [top].concat(cut.loops.map(loop => loop.slice().reverse())), up, tri, false, true) || !so3Fill(pts, [under], up, tri, true, true)) return null;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri.push(under[i], under[j], top[j], under[i], top[j], top[i]); }
      return { pts, tri };
    }

    /* ======================== lying flat ======================== */
    /**
     * All loops as strands that stand on the bed: [{ pts, tri }] in mm, and the longest bridge.
     * longest: mm between two places on a strand at most, wide: half the thickness (of the corners), deep: how high the middle of the lowest strand lies, room: free space between strands
     */
    function tu3Flat(curve, put, wide, n, tol, room, deep, longest) {
      const strands = curve.loops.map(at => {
        // on the inside of a tight bend the edge of a very thin strand hardly moves on: a place where it moves less than 0.004 mm is left out, or corners would fall together
        const all = tu3Steps(at, put, wide, tol, longest).map(t => { const p = put(at(t)), d = tu3Way(at, put, t), flat = Math.hypot(d[0], d[1]) || 1, x = d[0] / flat, y = d[1] / flat; return { t, p, x, y }; });
        const on = (a, b) => [-wide, wide].every(c => (b.p[0] - b.y * c - a.p[0] + a.y * c) * b.x + (b.p[1] + b.x * c - a.p[1] - a.x * c) * b.y > 0.004) || Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]) > wide, keep = [];
        all.forEach(one => { if (!keep.length || on(keep[keep.length - 1], one)) keep.push(one); }); while (keep.length > 24 && !on(keep[keep.length - 1], keep[0])) keep.pop();
        return { at, ts: keep.map(one => one.t), P: keep.map(one => one.p) };
      });
      const reach = 2 * wide + room, cells = new Map(), cell = (x, y) => Math.floor(x / reach) * 100003 + Math.floor(y / reach); let low = Infinity;
      strands.forEach((one, L) => { one.run = [0]; one.P.forEach((p, i) => { low = Math.min(low, p[2]); const q = one.P[(i + 1) % one.P.length], key = cell(p[0], p[1]); one.run.push(one.run[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); if (!cells.has(key)) cells.set(key, []); cells.get(key).push([L, i]); }); });
      const own = Math.min(2 * reach, 5.5 * wide); let bridge = 0;
      const meshes = strands.map((one, L) => {
        const N = one.P.length, all = one.run[N], pts = [], tri = [], over = one.P.map((p, i) => {
          for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [M, j] of cells.get(cell(p[0] + a * reach, p[1] + b * reach)) || []) {
            const q = strands[M].P[j]; if (p[2] - q[2] < 1e-6 || Math.hypot(p[0] - q[0], p[1] - q[1]) >= reach) continue;
            if (M === L) { const far = Math.abs(one.run[i] - one.run[j]); if (Math.min(far, all - far) < own) continue; }
            return true;
          }
          return false;
        });
        one.P.forEach((p, i) => {
          const d = tu3Way(one.at, put, one.ts[i]), flat = Math.hypot(d[0], d[1]), x = -d[1] / flat, y = d[0] / flat, high = wide / Math.max(0.25, flat), mid = p[2] - low + deep;
          for (let j = 0; j < n; j++) { const c = wide * Math.cos(TAU * j / n), s = Math.sin(TAU * j / n), z = j === 0 || 2 * j === n ? mid : 2 * j < n ? mid + high * s : over[i] ? Math.max(0, mid + high * s) : 0; pts.push([p[0] + x * c, p[1] + y * c, z]); }
          for (let j = 0; j < n; j++) { const q = (j + 1) % n, on = (i + 1) % N; tri.push(i * n + j, i * n + q, on * n + q, i * n + j, on * n + q, on * n + j); }
        });
        const from = over.indexOf(false); if (from >= 0) for (let i = 1, len = 0; i <= N; i++) { const at = (from + i) % N; if (over[at]) { len += one.run[at + 1] - one.run[at]; bridge = Math.max(bridge, len); } else len = 0; }
        return { pts, tri };
      });
      return { meshes, bridge };
    }

    /* ======================== what the tab asks for ======================== */
    // The curve meets itself with many phases, also with some that are close to a good knot. Then z starts a little later: { P, shift } or null
    function tu3Phase(P) {
      let best = null;
      for (let i = -31; i <= 31; i++) { const shift = i / 10, one = tu3Study('lissajous-3d', Object.assign({}, P, { pz: P.pz + shift }), 420), room = one.whole / Math.max(...one.box.map(([lo, hi]) => hi - lo)), worth = room * (1 - 0.7 * Math.abs(shift) / Math.PI); if (room > 0.012 && (!best || worth > best.worth)) best = { worth, shift }; }
      return best && { P: Object.assign({}, P, { pz: P.pz + best.shift }), pz: Math.round((((P.pz + best.shift) % TAU + TAU) % TAU) * 100) / 100 };
    }
    function tu3Make(id, P, V, width) {
      if (!(width > 0 && width < 1e5)) return { none: SO3_FAIL };
      const kind = V.kind || 'flat', thin = so3Limit(V), gap = Math.max(0.1, +V.tu_gap || 0.6), notes = [], warn = text => notes.push({ text, kind: 'warn' }); let study = tu3Study(id, P);
      if (id === 'lissajous-3d' && study.whole / Math.max(...study.box.slice(0, 2).map(([lo, hi]) => hi - lo)) < TU3_MEET) {
        const other = tu3Phase(P); if (!other) return { none: 'With these frequencies the curve always meets itself, so it cannot be made as a tube. Numbers that share no factor, such as 3, 2 and 7, give a knot.' };
        study = tu3Study(id, other.P); warn(`With these phases the curve meets itself. So that it makes a knot, Phase z was taken as ${I18N.num(other.pz)} for the print.`);
      }
      const { curve } = study;
      const sides = kind === 'flat' || !V.tu_form || V.tu_form === 'round' ? 0 : V.tu_form === 'six' ? 6 : 4, round = sides ? Math.cos(Math.PI / sides) : 1, plate = kind === 'base', more = plate ? 2 : 0;      // round: the thickness over the flats, in parts of that over the corners
      const span = plate && curve.round ? 2 * study.far : Math.max(study.box[0][1] - study.box[0][0], study.box[1][1] - study.box[1][0]), near = study.whole / span, bends = [study.rho].concat(kind === 'flat' ? [study.rhoFlat] : []).map(v => 1.9 * v / span);
      const cut = kind === 'foot' || plate ? Math.max(0.05, Math.min(0.5, (+V.tu_foot || 25) / 100)) : 0, least = kind === 'foot' ? thin / (1 - cut) : thin, wants = [(least / round * (1 + near) + gap) / near + more].concat(bends.map(v => least / round * (1 + v) / v + more)), needs = Math.max(...wants);
      if (P.strands > 1 && id === 'torus-knots' && Math.min(...bends) < 0.002) return { none: 'The strands side by side fold over in the tight bends. Put them closer together, or take one strand.' };
      if (near < TU3_MEET || needs > 3000) return { none: id === 'lissajous-3d' ? 'Seen from this side the curve comes too close to itself, or bends too sharply. Turn it a little, or change the phases.' : 'With these numbers the strands run into each other. Fewer turns or a thicker ring make room between them.' };
      if (width < needs) return { none: `At this size the strands would touch when they are as thick as the thinnest wall. It works from a width of ${so3Up(needs)} mm, or with a smaller thinnest wall.` };
      const room = width - more, most = Math.min((near * room - gap) / (1 + near), ...bends.map(v => v * room / (1 + v))) * round, asked = +V.tu_d > 0 ? +V.tu_d : Math.max(least, Math.min(0.8 * most, 0.09 * width)), thick = Math.max(least, Math.min(asked, most));
      if (asked > most + 1e-6) warn(`Strands of ${so3Num(asked)} mm would run into each other. They were made ${so3Num(thick)} mm thick.`); else if (asked < least - 1e-6) warn(`The strands were made as thick as the thinnest wall allows: ${so3Num(thick)} mm.`);
      const over = thick / round;                                             // over the corners
      // lying flat: the lowest height at which the strands still pass each other
      let press = 1; if (kind === 'flat') { const need = (over + gap) / (width - over) * span * 1.001; if (study.near(0) >= need) press = 0; else { let lo = 0, hi = 1; for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; if (study.near(mid) >= need) hi = mid; else lo = mid; } press = hi; } }
      let tol = so3Tol(V), coarse = false, scale = (width - more - over) / span, made = null, n = 0, wide = 0, bridge = 0, loose = 1; const stride = () => (kind === 'flat' ? Math.max(0.05, Math.min(wide / 3 * loose, gap * 0.8)) : 2 * wide);
      const shape = () => {
        for (;;) {      // a third of what is allowed goes to the corners across, a third to the steps along, a third to fitting the size
          n = sides || 2 * Math.max(6, Math.ceil(Math.PI / 2 / Math.acos(1 / (1 + tol / 1.5 / thick)))); wide = thick / 2 / Math.cos(Math.PI / n);
          const count = curve.loops.reduce((sum, at) => sum + tu3Steps(at, p => SLD.mul(p, scale), wide, tol / 3, stride()).length, 0) * n * 2; if (count < TU3_MOST || tol > 0.5) break;
          if (kind === 'flat' && loose < 3) loose *= 1.5; else { tol *= 1.5; coarse = true; }
        }
        const put = p => [p[0] * scale, p[1] * scale, p[2] * scale * press];
        if (kind !== 'flat') return curve.loops.map(at => tu3Tube(at, put, wide, n, tol / 3, 2 * wide));
        const flat = tu3Flat(curve, put, wide, n, tol / 3, gap, Math.max(thick / 4, thin - thick / 2), stride()); bridge = flat.bridge; return flat.meshes;
      };
      for (let turn = 0; turn < 3; turn++) { made = shape(); if (plate) break; const [w, d] = [0, 1].map(i => { let lo = Infinity, hi = -Infinity; made.forEach(one => one.pts.forEach(p => { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; })); return hi - lo; }), off = width - Math.max(w, d); if (Math.abs(off) < 0.0015) break; scale += off / span; }
      made.forEach(one => { one.pts = one.pts.map(p => p.map(v => Math.round(v * P3D_UNIT))); });
      const mm = one => ({ pts: one.pts.map(p => p.map(v => v / P3D_UNIT)), tri: one.tri }), join = list => { const pts = [], tri = []; list.forEach(one => { const from = pts.length; one.pts.forEach(p => pts.push(p)); one.tri.forEach(v => tri.push(v + from)); }); return { pts, tri }; };
      let low = Infinity, base = null, union = null, parts = made;
      if (cut) {
        made.forEach(one => one.pts.forEach(p => { if (p[2] < low) low = p[2]; }));
        const slack = Math.max(2, Math.round(300 * tol)), start = low + Math.round(cut * thick * P3D_UNIT), high = plate ? Math.round(Math.max(thin, +V.tu_plate || 2) * P3D_UNIT) : 0; let spots = 0, outline = null;
        if (plate) { const rim = over / 2 + more / 2, step = 2 * Math.acos(1 - Math.min(0.5, tol / 2 / width)); outline = [];
          if (curve.round) { const m = 4 * Math.ceil(TAU / step / 4), far = width / 2; for (let i = 0; i < m; i++) outline.push([far * Math.cos(TAU * i / m), far * Math.sin(TAU * i / m)]); }
          else { const [bx, by] = study.box, m = Math.ceil(Math.PI / 2 / step); [[1, 1], [0, 1], [0, 0], [1, 0]].forEach(([i, j], c) => { for (let q = 0; q <= m; q++) { const t = (c + q / m) * Math.PI / 2; outline.push([bx[i] * scale + rim * Math.cos(t), by[j] * scale + rim * Math.sin(t)]); } }); }
          outline = outline.map(p => p.map(v => Math.round(v * P3D_UNIT))); outline = outline.filter((p, i) => { const q = outline[(i + 1) % outline.length]; return p[0] !== q[0] || p[1] !== q[1]; }); }
        for (let turn = 0; turn < 12; turn++) {
          const at = start + (turn % 2 ? -1 : 1) * Math.ceil(turn / 2) * 7, cuts = made.map(one => tu3Cut(one, at, slack)); if (!cuts.every(one => one)) continue;
          parts = cuts.map(one => tu3Foot(one, at, null, 0)); if (!parts.every(one => one)) continue;
          if (plate) { const all = join(cuts), lift = []; let from = 0; cuts.forEach(one => { one.loops.forEach(loop => lift.push(loop.map(v => v + from))); from += one.pts.length; }); all.loops = lift; union = tu3Foot(all, at, outline, at - high); base = tu3Foot({ pts: [], tri: [], loops: [] }, at, outline, at - high); if (!union || !base) continue; }
          if (![...parts, ...(union ? [union] : [])].every(one => p3dClosed(one.pts.flat(), one.tri))) continue;
          spots = cuts.reduce((sum, one) => sum + one.loops.length, 0); low = null; break;
        }
        if (low !== null) return { none: SO3_FAIL };
        if (kind === 'foot') { notes.push(`It stands on ${spots} flat places. A brim in the slicer helps it to hold.`); }
      }
      const name = id === 'lissajous-3d' ? 'Curve as a tube' : 'Knot as a tube', bodies = []; let list = [[P3D_BODY, parts]];
      if (curve.colours) { const by = new Map(); parts.forEach((one, i) => { const col = GEN_COLS[curve.own[i] % GEN_COLS.length]; if (!by.has(col)) by.set(col, []); by.get(col).push(one); }); list = [...by]; }
      if (base) bodies.push(Object.assign(mm(base), { name: 'Base plate', col: '#8a6b41' }));
      list.forEach(([col, all]) => bodies.push(Object.assign(mm(join(all)), { name: list.length > 1 ? `Filament ${bodies.length + 1}, loops of the link` : name, col })));
      const single = union ? mm(union) : list.length > 1 ? mm(join(parts)) : null;
      notes.push(`The strand is ${so3Num(thick)} mm thick. At this size it can be up to ${so3Num(most)} mm; then ${so3Num(gap)} mm stay free where strands pass each other.`);
      if (kind === 'flat') { notes.push('It lies flat on the bed and needs no supports. The strands reach down to the bed, except where one passes over another.'); if (bridge > 0) notes.push(`The longest bridge over another strand is about ${so3Up(bridge)} mm.`); }
      else notes.push('Much of the strand hangs in the air: turn on supports in the slicer. Tree supports come off most easily.');
      if (kind === 'free') notes.push('Round all over, it touches the bed only in a few points. With a flat foot or a base plate it stands more firmly.');
      if (curve.loops.length > 1) notes.push(plate ? `Loops on the base plate: ${curve.loops.length}` : `Loops: ${curve.loops.length}. They do not touch each other, so each one moves by itself.`);
      if (coarse) notes.push(`The precision was set to ${I18N.num(+tol.toFixed(3))} mm, or the file would be too large.`);
      return so3Done(bodies, single, notes);
    }
    const TU3_KINDS = first => [['flat', first], ['foot', 'In space, with a flat foot'], ['base', 'In space, on a base plate'], ['free', 'In space, round all over']];
    const TU3_SETTINGS = [
      { k: 'tu_d', label: 'Thickness of the strand (mm, 0 = by itself)', t: 'range', def: 0, min: 0, max: 40, step: 0.05, tip: 'At 0 a thickness that suits the size is chosen. When strands would run into each other they are made thinner, and a line below says so.' },
      { k: 'tu_gap', label: 'Free space between strands (mm)', t: 'range', def: 0.6, min: 0.1, max: 10, step: 0.05, adv: true, tip: 'So much stays free at least where one strand passes another. Less than about 0.4 mm may melt together.' },
      { k: 'tu_foot', label: 'Cut off or sunk below (%)', t: 'range', def: 25, min: 5, max: 50, step: 1, on: V => V.kind === 'foot' || V.kind === 'base', tip: 'How much of the thickness is cut off below for a flat foot, or sunk into the base plate.' },
      { k: 'tu_plate', label: 'Thickness of the base plate (mm)', t: 'range', def: 2, min: 0.1, max: 20, step: 0.05, on: V => V.kind === 'base', tip: 'How thick the plate under the strands is.' },
      { k: 'tu_form', label: 'Shape of the strand', t: 'sel', def: 'round', opts: [['round', 'Round, like a cord'], ['six', 'Six-sided'], ['four', 'Four-sided']], adv: true, on: V => V.kind !== 'flat', tip: 'The strand cut across. With flat sides the light plays on it more; the thickness is measured from side to side.' }
    ];
    P3D_REAL['torus-knots'] = { size: 'Finished width (mm)', wide: () => null, kinds: TU3_KINDS('Knot lying flat, without supports'), settings: TU3_SETTINGS, make: (P, V, width) => tu3Make('torus-knots', P, V, width) };
    P3D_REAL['lissajous-3d'] = { size: 'Finished width (mm)', wide: () => null, kinds: TU3_KINDS('Curve lying flat, without supports'), settings: TU3_SETTINGS, make: (P, V, width) => tu3Make('lissajous-3d', P, V, width) };
