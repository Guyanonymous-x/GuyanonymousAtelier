    /**
     * ============================================================================
     * V11 DRAWING BY HAND: two generators you draw in with a mouse, a finger or a pen.
     *   draw-motif  Draw your own motif: one cell, repeated live in one of the 17 wallpaper groups, along a border or round a ring
     *   draw-sym    Free drawing with symmetry: every line turned or mirrored 2 to 24 times round the centre
     * The toolbar on the drawing, the keyboard and the pictures that are brought in are in v11-ui-draw.js.
     *
     * 1. The drawing    one string, the setting "ink": strokes with a dot between them, see drwEncode. Points are whole numbers of units:
     *                   a unit is 1/400 of the cell, or 1/450 of the page radius (0.1 mm at the usual size).
     * 2. The space      drwSpace(id, P, R): which copies there are. "Flat" is the plane in mm in which the group works; only for a ring
     *                   it is then bent round (drwPage, drwFlat). ops: matrices from the first copy to the others; A, B: the two shifts.
     * 3. Copies back    drwBack finds, for a point on the page, where it lies in every copy: so any copy can be drawn on, erased or moved.
     * 4. Undo           DRW.hist, only while the page is open. What changes the drawing from elsewhere can be undone as well.
     * A stroke: { k: 0 straight | 1 curves | 2 oval, shut, w (tenths of a mm, 0 = no line), col, fill (null = none), join (belongs with
     * the next one: holes), p: [x, y, x, y ...] }. k 1: a start, then three points for each curve. k 2: the middle and two half axes.
     * Names that start with drw are for the drawing tools only.
     * ============================================================================
     */
    const DRW = { live: null, hover: null, hist: {}, cache: [], keep: { lines: 500, chars: 60000, work: 260000 } };

    /* ======================== 1. The drawing as a string ======================== */
    const DRW_ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const DRW_AT = {}; [...DRW_ABC].forEach((ch, i) => { DRW_AT[ch] = i; });
    // The pen colours. Never change their order: drawings and links hold their numbers
    const DRW_COLS = [
      ['ink', 'The ink colour of the page', ''], ['black', 'Black', '#241f1c'], ['white', 'White', '#ffffff'], ['blue', 'Blue', '#1f4e8c'], ['red', 'Red', '#9c2f1e'],
      ['green', 'Green', '#2f6b3a'], ['purple', 'Purple', '#7a4fa0'], ['orange', 'Orange', '#b5651d'], ['teal', 'Teal', '#1d7a7a'], ['gold', 'Gold', '#c9a227'],
      ['pink', 'Pink', '#c0567a'], ['sky', 'Sky blue', '#7fa7d1'], ['leaf', 'Leaf green', '#a9c48f'], ['sand', 'Sand', '#e6d3a3'], ['stone', 'Grey', '#8a8a8a'], ['brown', 'Brown', '#6b3a1f'],
      ['pal1', 'First colour of the set', ''], ['pal2', 'Second colour of the set', ''], ['pal3', 'Third colour of the set', '']
    ];
    // Signed whole numbers, five bits in each letter, the smallest first
    function drwNum(v) {
      let n = v < 0 ? (-v << 1) | 1 : v << 1, out = '';
      do { const five = n & 31; n >>>= 5; out += DRW_ABC[n ? five | 32 : five]; } while (n);
      return out;
    }
    const drwColour = c => (typeof c === 'string' ? '_' + DRW_ABC[parseInt(c.slice(1), 16) >> 18] + [12, 6, 0].map(b => DRW_ABC[(parseInt(c.slice(1), 16) >> b) & 63]).join('') : DRW_ABC[c || 0]);
    function drwEncode(strokes) {
      return strokes.map(s => {
        const none = s.fill == null;
        let out = DRW_ABC[(s.k & 3) | (s.shut ? 4 : 0) | (none ? 0 : 8) | (s.join ? 16 : 0)] + DRW_ABC[Math.max(0, Math.min(63, Math.round(s.w)))] + drwColour(s.col) + (none ? '' : drwColour(s.fill)), x = 0, y = 0;
        for (let i = 0; i < s.p.length; i += 2) { const px = Math.round(s.p[i]), py = Math.round(s.p[i + 1]); out += drwNum(px - x) + drwNum(py - y); x = px; y = py; }
        return out;
      }).join('.');
    }
    // Reads the string; whatever cannot be read (a damaged link) is left out
    function drwDecode(ink) {
      if (typeof ink !== 'string' || !ink) return [];
      const was = DRW.cache.find(e => e.ink === ink);
      if (was) return was.list;
      const list = [];
      ink.slice(0, DRW.keep.chars).split('.').slice(0, DRW.keep.lines).forEach(txt => {
        let i = 0; const next = () => { const v = DRW_AT[txt[i++]]; return v === undefined ? NaN : v; };
        const colour = () => { const v = next(); if (v !== 63) return DRW_COLS[v] ? v : 0; let n = 0; for (let q = 0; q < 4; q++) n = n * 64 + next(); return Number.isFinite(n) ? '#' + n.toString(16).padStart(6, '0') : 0; };
        const head = next(), w = next(), col = colour(), s = { k: head & 3, shut: !!(head & 4), w, col, fill: head & 8 ? colour() : null, join: !!(head & 16), p: [] };
        let at = [0, 0], axis = 0;
        while (i < txt.length) {
          let n = 0, shift = 0, v; do { v = next(); n |= (v & 31) << shift; shift += 5; } while (v & 32 && shift < 30);
          if (!Number.isFinite(v)) return;
          at[axis] += n & 1 ? -(n >> 1) : n >> 1; if (Math.abs(at[axis]) > 20000) return;
          s.p.push(at[axis]); axis = 1 - axis;
        }
        const n = s.p.length / 2;
        if (!Number.isFinite(head) || !Number.isFinite(w) || head > 31 || s.k > 2 || n % 1 || (s.k === 2 ? n !== 3 : s.k === 1 ? n < 4 || (n - 1) % 3 : n < 2)) return;
        list.push(s);
      });
      DRW.cache.unshift({ ink, list }); DRW.cache.length = Math.min(DRW.cache.length, 6);
      return list;
    }
    // A stroke as { x, y, segs, shut }: every piece the six numbers of a curve, or two for a straight line
    function drwGeo(s) {
      if (s.geo) return s.geo;
      const p = s.p, segs = [];
      if (s.k === 2) {
        const k = 4 / 3 * Math.tan(Math.PI / 16), at = (a, q) => [p[0] + (p[2] - p[0]) * a + (p[4] - p[0]) * q, p[1] + (p[3] - p[1]) * a + (p[5] - p[1]) * q];
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = i === 7 ? 0 : a + Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); segs.push([...at(ca - k * sa, sa + k * ca), ...at(cb + k * sb, sb - k * cb), ...at(cb, sb)]); }
        s.geo = { x: p[2], y: p[3], segs, shut: true };
      } else {
        if (s.k === 1) for (let i = 2; i < p.length; i += 6) segs.push(p.slice(i, i + 6)); else for (let i = 2; i < p.length; i += 2) segs.push([p[i], p[i + 1]]);
        s.geo = { x: p[0], y: p[1], segs, shut: s.shut };
      }
      return s.geo;
    }
    const drwOn = (x, y, seg, t) => { if (seg.length < 3) return [x + (seg[0] - x) * t, y + (seg[1] - y) * t]; const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * x + b * seg[0] + c * seg[2] + d * seg[4], a * y + b * seg[1] + c * seg[3] + d * seg[5]]; };
    // The stroke as points close together, for measuring
    function drwPts(s) {
      if (s.pts) return s.pts;
      const g = drwGeo(s), out = [[g.x, g.y]]; let x = g.x, y = g.y;
      g.segs.forEach(seg => { const n = seg.length < 3 ? 1 : 10; for (let i = 1; i <= n; i++) out.push(drwOn(x, y, seg, i / n)); x = seg[seg.length - 2]; y = seg[seg.length - 1]; });
      if (g.shut) out.push([g.x, g.y]);
      s.pts = out; return out;
    }
    function drwBox(s) { if (!s.box) { const b = [Infinity, Infinity, -Infinity, -Infinity]; drwPts(s).forEach(([x, y]) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }); s.box = b; } return s.box; }

    /* ======================== hand-drawn points to curves ======================== */
    const drwGap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    // Leaves out the points that lie within tol of the straight line between those that stay
    function drwThin(pts, tol) {
      if (pts.length < 3) return pts.slice();
      const keep = new Uint8Array(pts.length), todo = [[0, pts.length - 1]]; keep[0] = keep[pts.length - 1] = 1;
      while (todo.length) {
        const [lo, hi] = todo.pop(), a = pts[lo], b = pts[hi], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; let far = tol, at = -1;
        for (let i = lo + 1; i < hi; i++) { const t = L ? Math.max(0, Math.min(1, ((pts[i][0] - a[0]) * dx + (pts[i][1] - a[1]) * dy) / L)) : 0, d = Math.hypot(pts[i][0] - a[0] - t * dx, pts[i][1] - a[1] - t * dy); if (d > far) { far = d; at = i; } }
        if (at > 0) { keep[at] = 1; todo.push([lo, at], [at, hi]); }
      }
      return pts.filter((p, i) => keep[i]);
    }
    // Points at even distances along the line
    function drwEven(pts, step) {
      const out = [pts[0]]; let left = step;
      for (let i = 1; i < pts.length; i++) { let a = pts[i - 1]; const b = pts[i]; let d = drwGap(a, b); while (d >= left) { const t = left / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); d -= left; left = step; } left -= d; }
      if (drwGap(out[out.length - 1], pts[pts.length - 1]) > step * 0.3) out.push(pts[pts.length - 1]); else out[out.length - 1] = pts[pts.length - 1];
      return out;
    }
    // Rubs out the trembling: each point becomes the weighted mean of its neighbours. The ends of an open line stay where they are
    function drwSmooth(pts, wide, shut) {
      const n = pts.length; if (wide < 0.3 || n < 4) return pts;
      const reach = Math.min(Math.ceil(wide * 2.5), shut ? n >> 1 : n), weight = []; for (let i = 0; i <= reach; i++) weight.push(Math.exp(-i * i / (2 * wide * wide)));
      return pts.map((p, i) => {
        const most = shut ? reach : Math.min(reach, i, n - 1 - i); let x = p[0], y = p[1], sum = 1;
        for (let j = 1; j <= most; j++) { const a = pts[(i - j + n) % n], b = pts[(i + j) % n], w = weight[j]; x += w * (a[0] + b[0]); y += w * (a[1] + b[1]); sum += 2 * w; }
        return [x / sum, y / sum];
      });
    }
    // The places where a line really has a corner: more than deg degrees between what lies arm before and arm after
    function drwCorners(pts, arm, deg, shut) {
      const n = pts.length, turn = new Array(n).fill(0), out = [];
      if (deg >= 180) return out;
      const away = (i, dir) => { let d = 0, j = i; for (let q = 0; q < n; q++) { const k = shut ? (j + dir + n) % n : j + dir; if (k < 0 || k >= n) break; d += drwGap(pts[j], pts[k]); j = k; if (d >= arm) break; } return pts[j]; };
      for (let i = shut ? 0 : 1; i < (shut ? n : n - 1); i++) { const a = away(i, -1), b = away(i, 1), p = pts[i], u = Math.atan2(p[1] - a[1], p[0] - a[0]), v = Math.atan2(b[1] - p[1], b[0] - p[0]); turn[i] = Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))); }
      for (let i = 0; i < n; i++) {
        if (turn[i] < deg * DEG) continue;
        let top = true, d = 0; for (const dir of [-1, 1]) { d = 0; for (let j = i, q = 0; q < n && d < arm; q++) { const k = shut ? (j + dir + n) % n : j + dir; if (k < 0 || k >= n) break; d += drwGap(pts[j], pts[k]); if (turn[k] > turn[i] || (turn[k] === turn[i] && k < i)) { top = false; break; } j = k; } if (!top) break; }
        if (top) out.push(i);
      }
      return out;
    }
    // Curves through a run of points, at most tol away from them: least squares for the two handles, and in two parts where that is not enough
    function drwFit(pts, tol, from, to, out) {
      const n = pts.length, a = pts[0], b = pts[n - 1], far = drwGap(a, b) / 3;
      const unit = (p, q) => { const d = drwGap(p, q) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
      if (n < 3) { out.push([a[0] + (from || unit(a, b))[0] * far, a[1] + (from || unit(a, b))[1] * far, b[0] + (to || unit(b, a))[0] * far, b[1] + (to || unit(b, a))[1] * far, b[0], b[1]]); return out; }
      const look = (i, dir) => { let d = 0, j = i; while (j + dir >= 0 && j + dir < n && d < tol * 4) { d += drwGap(pts[j], pts[j + dir]); j += dir; } return unit(pts[i], pts[j]); };
      from = from || look(0, 1); to = to || look(n - 1, -1);
      const u = [0]; for (let i = 1; i < n; i++) u.push(u[i - 1] + drwGap(pts[i - 1], pts[i])); const long = u[n - 1] || 1; for (let i = 0; i < n; i++) u[i] /= long;
      let worst = 0, at = n >> 1, seg = null;
      for (let round = 0; round < 6; round++) {
        let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
        for (let i = 0; i < n; i++) {
          const t = u[i], v = 1 - t, b1 = 3 * t * v * v, b2 = 3 * t * t * v, b0 = v * v * v + b1, b3 = t * t * t + b2, ax = from[0] * b1, ay = from[1] * b1, bx = to[0] * b2, by = to[1] * b2, dx = pts[i][0] - a[0] * b0 - b[0] * b3, dy = pts[i][1] - a[1] * b0 - b[1] * b3;
          c00 += ax * ax + ay * ay; c01 += ax * bx + ay * by; c11 += bx * bx + by * by; x0 += ax * dx + ay * dy; x1 += bx * dx + by * dy;
        }
        const det = c00 * c11 - c01 * c01; let l = det ? (x0 * c11 - x1 * c01) / det : 0, r = det ? (c00 * x1 - c01 * x0) / det : 0;
        if (!(l > far * 0.02 && r > far * 0.02 && l < long * 1.5 && r < long * 1.5)) l = r = far;
        seg = [a[0] + from[0] * l, a[1] + from[1] * l, b[0] + to[0] * r, b[1] + to[1] * r, b[0], b[1]];
        worst = 0; for (let i = 1; i < n - 1; i++) { const q = drwOn(a[0], a[1], seg, u[i]), d = drwGap(q, pts[i]); if (d > worst) { worst = d; at = i; } }
        if (worst <= tol) { out.push(seg); return out; }
        if (worst > tol * 6) break;
        // move each point's place along the curve to where the curve comes nearest
        for (let i = 1; i < n - 1; i++) {
          const t = u[i], v = 1 - t, q = drwOn(a[0], a[1], seg, t), d1 = [], d2 = [];
          [a[0], a[1]].forEach((s0, k) => { const s1 = seg[k], s2 = seg[k + 2], s3 = seg[k + 4]; d1.push(3 * (v * v * (s1 - s0) + 2 * v * t * (s2 - s1) + t * t * (s3 - s2))); d2.push(6 * (v * (s2 - 2 * s1 + s0) + t * (s3 - 2 * s2 + s1))); });
          const ex = q[0] - pts[i][0], ey = q[1] - pts[i][1], down = d1[0] * d1[0] + d1[1] * d1[1] + ex * d2[0] + ey * d2[1];
          if (down) u[i] = Math.max(0, Math.min(1, t - (ex * d1[0] + ey * d1[1]) / down));
        }
      }
      at = Math.max(1, Math.min(n - 2, at));
      let p = at, q = at, d = 0; while (d < tol * 3 && (p > 0 || q < n - 1)) { if (p > 0) p--; if (q < n - 1) q++; d = drwGap(pts[p], pts[q]) / 2; }
      const side = unit(pts[q], pts[p]);
      drwFit(pts.slice(0, at + 1), tol, from, side, out);
      return drwFit(pts.slice(at), tol, [-side[0], -side[1]], to, out);
    }
    // A line of points as a stroke: straight pieces where that is shorter, else curves with its corners kept. Returns { k, p }
    function drwCurve(pts, tol, corner, shut) {
      const flat = drwThin(shut ? pts.concat([pts[0]]) : pts, tol), n = pts.length;
      const straight = { k: 0, p: (shut ? flat.slice(0, -1) : flat).flat() };
      if (flat.length < 4 || n < 5) return straight;
      const turns = drwCorners(pts, tol * 6, corner, shut), out = [];
      let line, start;
      if (shut) {
        start = turns.length ? turns[0] : 0; line = pts.slice(start).concat(pts.slice(0, start + 1));
        const at = turns.map(i => i - start).concat([n]);
        if (!turns.length) { const u = [line[1][0] - line[n - 1][0], line[1][1] - line[n - 1][1]], d = Math.hypot(u[0], u[1]) || 1; drwFit(line, tol, [u[0] / d, u[1] / d], [-u[0] / d, -u[1] / d], out); }
        else for (let i = 1; i < at.length; i++) drwFit(line.slice(at[i - 1], at[i] + 1), tol, null, null, out);
      } else { line = pts; const at = [0].concat(turns, [n - 1]); for (let i = 1; i < at.length; i++) if (at[i] > at[i - 1]) drwFit(line.slice(at[i - 1], at[i] + 1), tol, null, null, out); }
      const curve = { k: 1, p: [line[0][0], line[0][1]].concat(out.flat()) };
      // straight pieces only when they follow the line far better than they have to: a round line must not get corners
      const close = drwThin(shut ? pts.concat([pts[0]]) : pts, tol * 0.4);
      return (close.length - (shut ? 1 : 0)) * 2 <= curve.p.length * 0.8 ? { k: 0, p: (shut ? close.slice(0, -1) : close).flat() } : curve;
    }

    /* ======================== 2. The space: which copies there are ======================== */
    // A matrix [a, b, c, d, e, f]: x' = a x + c y + e, y' = b x + d y + f
    const drwMul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    const drwDo = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    const drwInv = m => { const det = m[0] * m[3] - m[1] * m[2]; return [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det, (m[2] * m[5] - m[3] * m[4]) / det, (m[1] * m[4] - m[0] * m[5]) / det]; };
    const drwTurn = (a, k) => [k * Math.cos(a), k * Math.sin(a), -k * Math.sin(a), k * Math.cos(a), 0, 0];
    const DRW_FRIEZE = {
      p1: { ops: () => [[1, 0, 0, 1, 0, 0]] },
      p11g: { ops: S => [[1, 0, 0, 1, 0, 0], [1, 0, 0, -1, S / 2, 0]], glide: true },
      p1m1: { ops: () => [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 0, 0]], up: 0 },
      p11m: { ops: () => [[1, 0, 0, 1, 0, 0], [1, 0, 0, -1, 0, 0]], along: true },
      p2: { ops: () => [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0]], turns: [0, 0.5] },
      p2mg: { ops: S => [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0], [-1, 0, 0, 1, S / 2, 0], [1, 0, 0, -1, S / 2, 0]], up: 0.25, turns: [0, 0.5], glide: true },
      p2mm: { ops: () => [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 0, 0], [1, 0, 0, -1, 0, 0], [-1, 0, 0, -1, 0, 0]], up: 0, along: true, turns: [0, 0.5] }
    };
    const DRW_ID = [1, 0, 0, 1, 0, 0];

    // { ops, A, B, m: [from, to] | null, n: [from, to] | null, off, bend: radius | 0, home: corners, unit, place, mirrors: [[deg, spacing, offset]], centres: [[x, y, order]], strip }
    function drwSpace(id, P, R) {
      const place = (unit, S) => { const turn = drwTurn((P.mturn || 0) * DEG, (P.msize || 100) / 100 * unit); turn[4] = (P.mx || 0) / 100 * S; turn[5] = (P.my || 0) / 100 * S; return turn; };
      if (id === 'draw-sym') {
        const n = Math.max(2, Math.round(P.n)), mir = P.kind !== 'turn', step = TAU / n, ops = [], mirrors = [];
        for (let e = 0; e < P.echo; e++) { const k = Math.pow(1 - P.echoS / 100, e), more = e * P.echoT * DEG; for (let i = 0; i < n; i++) { ops.push(drwTurn(i * step + more, k)); if (mir) { const a = 2 * (-Math.PI / 2 + i * step / 2) + more; ops.push([k * Math.cos(a), k * Math.sin(a), k * Math.sin(a), -k * Math.cos(a), 0, 0]); } } }
        if (mir) for (let i = 0; i < n; i++) mirrors.push([-90 + i * 180 / n, 0, 0]);
        const wide = mir ? step / 2 : step, home = [[0, 0]]; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + wide * i / 12; home.push([R * Math.cos(a), R * Math.sin(a)]); }
        return { id, ops, first: mir ? 2 * n : n, A: null, B: null, m: [0, 0], n: [0, 0], off: [0, 0], bend: 0, home, wide, unit: R / 450, S: R, place: place(R / 450, R), mirrors, centres: [[0, 0, n]] };
      }
      const layout = P.layout, out = { id, off: [0, 0], bend: 0, m: null, n: null, mirrors: [], glides: [], centres: [] };
      if (layout === 'wall') {
        const W = GX.wallpaper.wall, name = W.WG[P.group] ? P.group : 'p4m', G = W.WG[name], [A, B] = W.cell(Object.assign({}, P, { group: name })), det = A[0] * B[1] - A[1] * B[0], S = P.cell;
        const toC = (u, v) => [u * A[0] + v * B[0], u * A[1] + v * B[1]], shift = toC(-0.5, -0.5), ops = [];
        // the group works from a corner of the cell; here everything is measured from its middle, and every copy is brought into the same cell
        const add = m => { const q = drwDo(m, -shift[0], -shift[1]), x = q[0] + shift[0], y = q[1] + shift[1], u = Math.round((x * B[1] - y * B[0]) / det - 1e-9), v = Math.round((A[0] * y - A[1] * x) / det - 1e-9); ops.push([m[0], m[1], m[2], m[3], x - u * A[0] - v * B[0], y - u * A[1] - v * B[1]]); };
        if (G.cops) G.cops.forEach(f => { const x = f([1, 0]), y = f([0, 1]); add([x[0], x[1], y[0], y[1], 0, 0]); });
        else G.ops.forEach(f => {
          const o = f(0, 0), x = f(1, 0), y = f(0, 1), lin = (u, v) => toC(u * (x[0] - o[0]) + v * (y[0] - o[0]), u * (x[1] - o[1]) + v * (y[1] - o[1])), ex = lin(B[1] / det, -A[1] / det), ey = lin(-B[0] / det, A[0] / det), at = toC(o[0], o[1]);
          add([ex[0], ex[1], ey[0], ey[1], at[0], at[1]]);
          if (G.centred) { const half = toC(0.5, 0.5); add([ex[0], ex[1], ey[0], ey[1], at[0] + half[0], at[1] + half[1]]); }
        });
        const args = G.lat === 'sq' || G.lat === 'hex' ? [S] : [A[0], B[1]], fam = list => list.map(([deg, sp, off]) => [deg, sp, off - Math.sin(deg * DEG) * shift[0] + Math.cos(deg * DEG) * shift[1]]);
        Object.assign(out, { ops, A, B, S, G, group: name, mirrors: G.mir ? fam(G.mir(...args)) : [], glides: G.gl ? fam(G.gl(...args)) : [], centres: G.rots.map(([u, v, o]) => { const q = toC(u, v); return [q[0] + shift[0], q[1] + shift[1], o]; }), home: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(q => toC(q[0], q[1])) });
      } else {
        const ring = layout === 'ring', reps = Math.max(ring ? 3 : 1, Math.round(P.reps)), tall = P.tall / 100, wide = 0.96 * R, F = DRW_FRIEZE[P.frieze] || DRW_FRIEZE.p1;
        const rho = ring ? wide * Math.exp(-Math.PI * tall / reps) : 0, S = ring ? TAU * rho / reps : 2 * wide / reps, H = S * tall, pitch = H * (1 + P.gap / 100);
        const most = ring ? Math.floor(rho * Math.log(rho / Math.max(2, 0.04 * R)) / pitch) + 1 : Math.floor((2 * R + pitch - H) / pitch), rows = Math.max(1, Math.min(P.rows, most));
        const i0 = ring ? 0 : (reps - 1) >> 1, j0 = ring ? 0 : (rows - 1) >> 1;
        Object.assign(out, { ops: F.ops(S), A: [S, 0], B: [0, pitch], S, H, reps, rows, m: [-i0, reps - 1 - i0], n: [-j0, rows - 1 - j0], off: ring ? [S / 2, 0] : [(i0 - (reps - 1) / 2) * S, (j0 - (rows - 1) / 2) * pitch], bend: rho,
          home: [[-S / 2, -H / 2], [S / 2, -H / 2], [S / 2, H / 2], [-S / 2, H / 2]], mirrors: (F.up != null ? [[90, S / 2, -F.up * S]] : []).concat(F.along ? [[0, 0, 0]] : []), centres: (F.turns || []).map(u => [u * S, 0, 2]) });
      }
      out.unit = out.S / 400; out.place = place(out.unit, out.S);
      return out;
    }
    // From the flat plane to the page and back. A ring keeps all angles; what lies further in becomes smaller
    const drwPage = (sp, x, y) => { x += sp.off[0]; y += sp.off[1]; if (!sp.bend) return [x, y]; const r = sp.bend * Math.exp(-y / sp.bend), a = x / sp.bend - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; };
    function drwFlat(sp, x, y) {
      if (!sp.bend) return [x - sp.off[0], y - sp.off[1]];
      const r = Math.max(0.5, Math.hypot(x, y)); let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += TAU;
      return [a * sp.bend - sp.off[0], -Math.log(r / sp.bend) * sp.bend - sp.off[1]];
    }
    // The whole numbers m, n of the cell in which a flat point lies
    function drwCell(sp, x, y) {
      if (!sp.A) return [0, 0];
      const det = sp.A[0] * sp.B[1] - sp.A[1] * sp.B[0], u = Math.round((x * sp.B[1] - y * sp.B[0]) / det), v = Math.round((sp.A[0] * y - sp.A[1] * x) / det), hold = (w, span) => (span ? Math.max(span[0], Math.min(span[1], w)) : w);
      return [sp.bend ? u : hold(u, sp.m), hold(v, sp.n)];
    }
    const drwShift = (sp, m, n) => (sp.A ? [m * sp.A[0] + n * sp.B[0], m * sp.A[1] + n * sp.B[1]] : [0, 0]);
    // Every copy near a point of the page: fn(where the point lies in the first copy, in units; the matrix from units to this copy; its number)
    function drwBack(sp, page, fn) {
      const p = drwFlat(sp, page[0], page[1]), [cm, cn] = drwCell(sp, p[0], p[1]), near = sp.A ? [-2, -1, 0, 1, 2] : [0];
      const seen = new Set();
      sp.ops.forEach((op, i) => {
        const inv = drwInv(op);
        near.forEach(dm => near.forEach(dn => {
          // the cells round the point seen from this copy
          let m = cm + dm, n = cn + dn;
          if (sp.n && (n < sp.n[0] || n > sp.n[1])) return;
          if (sp.m && !sp.bend && (m < sp.m[0] - 1 || m > sp.m[1] + 1)) return;
          const s = drwShift(sp, m, n), key = i + '|' + m + '|' + n; if (seen.has(key)) return; seen.add(key);
          const X = drwMul([1, 0, 0, 1, s[0], s[1]], drwMul(op, sp.place)), q = drwDo(inv, p[0] - s[0], p[1] - s[1]), L = drwDo(drwInv(sp.place), q[0], q[1]);
          fn(L, X, i);
        }));
      });
    }
    // The copy a new line belongs to: the cell or the wedge in which it starts. Returns the matrix from units to the flat plane
    function drwStart(sp, page) {
      const p = drwFlat(sp, page[0], page[1]);
      if (sp.A) { const [m, n] = drwCell(sp, p[0], p[1]), s = drwShift(sp, m, n); return drwMul([1, 0, 0, 1, s[0], s[1]], sp.place); }
      for (let i = 0; i < sp.first; i++) { const q = drwDo(drwInv(sp.ops[i]), p[0], p[1]); let a = Math.atan2(q[1], q[0]) + Math.PI / 2; if (a < -1e-6) a += TAU; if (a <= sp.wide + 1e-6) return drwMul(sp.ops[i], sp.place); }
      return sp.place;
    }
    // Where to draw: every matrix with its copy number, for a box of the first copy (flat, mm) that touches the page
    function drwCopies(sp, box, half, extra) {
      const out = [], grow = extra ? 2 : 0;
      let ms = sp.m, ns = sp.n;
      if (sp.A && !ms) { const h = sp.G.lat === 'hex' || sp.G.lat === 'obl' ? Math.abs(sp.B[1]) : sp.B[1], reach = half + Math.max(...box.map(Math.abs)) + sp.S, N = Math.ceil(reach / h), M = Math.ceil((reach + Math.abs(sp.B[0]) * N) / sp.A[0]); ms = [-M, M]; ns = [-N, N]; }
      const from = ms[0] - (sp.bend || sp.G ? 0 : grow), to = ms[1] + (sp.bend || sp.G ? 0 : grow);
      sp.ops.forEach((op, i) => {
        const c = [drwDo(op, box[0], box[1]), drwDo(op, box[2], box[1]), drwDo(op, box[2], box[3]), drwDo(op, box[0], box[3])], x0 = Math.min(...c.map(q => q[0])), x1 = Math.max(...c.map(q => q[0])), y0 = Math.min(...c.map(q => q[1])), y1 = Math.max(...c.map(q => q[1]));
        for (let n = ns[0]; n <= ns[1]; n++) for (let m = from; m <= to; m++) {
          const s = drwShift(sp, m, n);
          if (sp.G && (x0 + s[0] > half || x1 + s[0] < -half || y0 + s[1] > half || y1 + s[1] < -half)) continue;
          out.push({ i, m: s[0] || s[1] ? drwMul([1, 0, 0, 1, s[0], s[1]], op) : op });
        }
      });
      return out;
    }

    /* ---------------- putting a stroke on a canvas or a recorder ---------------- */
    // Adds the path of a stroke. X: from units to flat mm; k: pixels in a mm
    function drwPath(c, geo, X, k, sp) {
      const go = (x, y) => drwDo(X, x, y);
      if (!sp.bend) {
        const ox = sp.off[0], oy = sp.off[1], at = (x, y) => { const q = go(x, y); return [(q[0] + ox) * k, (q[1] + oy) * k]; };
        c.moveTo(...at(geo.x, geo.y));
        geo.segs.forEach(s => (s.length < 3 ? c.lineTo(...at(s[0], s[1])) : c.bezierCurveTo(...at(s[0], s[1]), ...at(s[2], s[3]), ...at(s[4], s[5]))));
        if (geo.shut) c.closePath();
        return;
      }
      // round a ring: every piece in short curves, with the direction the bend gives them
      let x = geo.x, y = geo.y;
      const segs = geo.shut && (() => { const l = geo.segs[geo.segs.length - 1]; return Math.abs(l[l.length - 2] - geo.x) + Math.abs(l[l.length - 1] - geo.y) > 1e-9; })() ? geo.segs.concat([[geo.x, geo.y]]) : geo.segs;
      const first = drwPage(sp, ...go(x, y)); c.moveTo(first[0] * k, first[1] * k);
      segs.forEach(s => {
        const cub = s.length > 2 ? [x, y, ...s] : [x, y, x + (s[0] - x) / 3, y + (s[1] - y) / 3, x + (s[0] - x) * 2 / 3, y + (s[1] - y) * 2 / 3, s[0], s[1]], f = [0, 2, 4, 6].map(i => go(cub[i], cub[i + 1]));
        const long = drwGap(f[0], f[1]) + drwGap(f[1], f[2]) + drwGap(f[2], f[3]), n = Math.max(1, Math.min(12, Math.ceil(long / (sp.bend * 0.25))));
        const slope = t => { const u = 1 - t; return [0, 1].map(d => 3 * (u * u * (f[1][d] - f[0][d]) + 2 * u * t * (f[2][d] - f[1][d]) + t * t * (f[3][d] - f[2][d]))); };
        const flat = t => { const u = 1 - t; return [0, 1].map(d => u * u * u * f[0][d] + 3 * u * u * t * f[1][d] + 3 * u * t * t * f[2][d] + t * t * t * f[3][d]); };
        const bent = t => { const q = flat(t), v = slope(t), p = drwPage(sp, q[0], q[1]), a = (q[0] + sp.off[0]) / sp.bend - Math.PI / 2, g = Math.exp(-(q[1] + sp.off[1]) / sp.bend); return { p, d: [g * (-Math.sin(a) * v[0] - Math.cos(a) * v[1]), g * (Math.cos(a) * v[0] - Math.sin(a) * v[1])] }; };
        let a = bent(0);
        for (let i = 1; i <= n; i++) { const b = bent(i / n), w = 1 / (3 * n); c.bezierCurveTo((a.p[0] + a.d[0] * w) * k, (a.p[1] + a.d[1] * w) * k, (b.p[0] - b.d[0] * w) * k, (b.p[1] - b.d[1] * w) * k, b.p[0] * k, b.p[1] * k); a = b; }
        x = s[s.length - 2]; y = s[s.length - 1];
      });
      if (geo.shut) c.closePath();
    }
    const DRW_COPY = ['#1f4e8c', '#9c2f1e', '#2f6b3a', '#7a4fa0', '#b5651d', '#1d7a7a', '#8a6d1d', '#5a5a5a', '#c0567a', '#3f7fae', '#6b3a1f', '#77902f'];
    const drwHex = (h, col) => (typeof col === 'string' ? col : col === 0 ? state.inkColor : col >= 16 ? h.fill(col - 16) : (DRW_COLS[col] || DRW_COLS[1])[2]);
    // Strokes that belong together (a shape and its holes)
    function drwGroups(strokes) { const out = []; let cur = []; strokes.forEach((s, i) => { cur.push(s); if (!s.join || i === strokes.length - 1) { out.push(cur); cur = []; } }); return out; }
    // Draws groups of strokes in the copies given by the number of an op (null: all). Returns false when it would be too much
    function drwPaint(h, sp, P, strokes, pick, half, cutEnds) {
      const c = h.c, k = h.s, groups = drwGroups(strokes), jobs = []; let work = 0;
      const reach = Math.max(0, ...strokes.map(s => s.w / 20));
      groups.forEach(g => {
        const b = [Infinity, Infinity, -Infinity, -Infinity];
        g.forEach(s => { const q = drwBox(s); [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]].forEach(([x, y]) => { const f = drwDo(sp.place, x, y); b[0] = Math.min(b[0], f[0]); b[1] = Math.min(b[1], f[1]); b[2] = Math.max(b[2], f[0]); b[3] = Math.max(b[3], f[1]); }); });
        const copies = pick ? pick.map(i => ({ i, m: sp.ops[i] })) : drwCopies(sp, b, half + reach, cutEnds);
        const segs = g.reduce((n, s) => n + drwGeo(s).segs.length, 0) * (sp.bend ? 2 : 1); work += copies.length * segs;
        jobs.push({ g, copies: copies.map(o => ({ i: o.i, m: drwMul(o.m, sp.place) })) });
      });
      if (work > DRW.keep.work) return false;
      jobs.forEach(({ g, copies }) => {
        const s0 = g[0], geos = g.map(drwGeo), own = P.tint !== 'copy', col = P.tint === 'one' ? state.inkColor : drwHex(h, s0.col);
        const tone = i => DRW_COPY[(sp.first ? i % sp.first : i) % DRW_COPY.length];
        if (s0.fill != null) {
          c.globalAlpha = (P.alpha || 100) / 100 * (own ? 1 : 0.4);
          const inside = P.tint === 'one' ? state.inkColor : drwHex(h, s0.fill);
          copies.forEach(o => { c.fillStyle = own ? inside : tone(o.i); c.beginPath(); geos.forEach(geo => drwPath(c, geo, o.m, k, sp)); c.fill(); });
          c.globalAlpha = 1;
        }
        if (!s0.w) return;
        const pen = colour => { c.globalAlpha = 1; c.strokeStyle = colour; c.lineWidth = s0.w / 10 * k * GEN_LOOK.w; c.lineJoin = 'round'; c.lineCap = 'round'; c.setLineDash(GEN_LOOK.dash ? GEN_LOOK.dash.map(d => d * s0.w / 10 * k * GEN_LOOK.w / 1.6) : []); };
        if (own) { pen(col); c.beginPath(); copies.forEach(o => geos.forEach(geo => drwPath(c, geo, o.m, k, sp))); c.stroke(); }
        else { const sets = {}; copies.forEach(o => { const t = tone(o.i); (sets[t] = sets[t] || []).push(o); }); Object.keys(sets).forEach(t => { pen(t); c.beginPath(); sets[t].forEach(o => geos.forEach(geo => drwPath(c, geo, o.m, k, sp))); c.stroke(); }); }
      });
      c.setLineDash([]);
      return true;
    }

    /* ======================== 3. Snapping, picking, rubbing out ======================== */
    // The point to use instead of page: the end of a line, a turning point, a corner, a mirror or the grid. Returns { p, on: true when it moved }
    function drwSnap(sp, P, page, extra) {
      if (P.snap === 'off') return { p: page, on: false };
      const view = drawingView(), tol = view ? Math.max(0.5, Math.min(sp.S * (sp.A ? 0.07 : 0.05), 11 / view.scale)) : 1.2;
      let best = null, far = tol; const take = (q, bonus) => { const d = drwGap(q, page) - (bonus || 0); if (d < far) { far = d; best = q; } };
      (extra || []).forEach(q => take(q, tol * 0.2));
      const strokes = drwDecode(P.ink), unit = Math.abs(sp.place[0] * sp.place[3] - sp.place[1] * sp.place[2]) ** 0.5, near = tol * 1.6 / unit * (sp.bend ? 2 : 1);
      if (strokes.length < 250) drwBack(sp, page, (L, X, i) => { const wide = near / (sp.first ? Math.hypot(sp.ops[i][0], sp.ops[i][1]) : 1); strokes.forEach(s => { if (s.k === 2) return; const p = s.p, n = p.length, step = s.k === 1 ? n - 2 : 2; for (let j = 0; j < n; j += step) if (Math.abs(p[j] - L[0]) < wide && Math.abs(p[j + 1] - L[1]) < wide) take(drwPage(sp, ...drwDo(X, p[j], p[j + 1])), tol * 0.2); }); });
      const f = drwFlat(sp, page[0], page[1]), [m, n] = drwCell(sp, f[0], f[1]);
      if (P.snap === 'grid') {
        if (best) return { p: best, on: true };
        const g = Math.max(2, Math.round(P.grid));
        if (!sp.A) { const r = Math.round(Math.hypot(page[0], page[1]) / sp.S * g) / g * sp.S, part = TAU / (P.n * 4), a = Math.round((Math.atan2(page[1], page[0]) + Math.PI / 2) / part) * part - Math.PI / 2; return { p: [r * Math.cos(a), r * Math.sin(a)], on: true }; }
        const B = sp.G ? sp.B : [0, sp.H], s = drwShift(sp, m, n), x = f[0] - s[0], y = f[1] - s[1], det = sp.A[0] * B[1] - sp.A[1] * B[0], u = Math.round((x * B[1] - y * B[0]) / det * g + g / 2) / g - 0.5, v = Math.round((sp.A[0] * y - sp.A[1] * x) / det * g + g / 2) / g - 0.5;
        return { p: drwPage(sp, s[0] + u * sp.A[0] + v * B[0], s[1] + u * sp.A[1] + v * B[1]), on: true };
      }
      const spots = sp.centres.map(q => [q[0], q[1]]).concat(sp.A ? sp.home : [], sp.A ? sp.home.map((q, i) => { const r = sp.home[(i + 1) % 4]; return [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; }) : [], [[0, 0]]);
      for (let dm = -1; dm <= 1; dm++) for (let dn = -1; dn <= 1; dn++) { if (!sp.A && (dm || dn)) continue; const s = drwShift(sp, m + dm, n + dn); spots.forEach(q => take(drwPage(sp, q[0] + s[0], q[1] + s[1]))); }
      if (best) return { p: best, on: true };
      far = tol * 0.7;
      const s = drwShift(sp, 0, n);
      sp.mirrors.forEach(([deg, gap, off]) => { const nx = -Math.sin(deg * DEG), ny = Math.cos(deg * DEG), t = f[0] * nx + (f[1] - (sp.G ? 0 : s[1])) * ny - off, d = gap ? t - Math.round(t / gap) * gap : t; take(drwPage(sp, f[0] - nx * d, f[1] - ny * d)); });
      return best ? { p: best, on: true } : { p: page, on: false };
    }
    // The line under a point of the page: { at: its number, X: the matrix of the copy that was touched } or null
    function drwPick(sp, P, page, reach) {
      const strokes = drwDecode(P.ink), unit = Math.abs(sp.place[0] * sp.place[3] - sp.place[1] * sp.place[2]) ** 0.5; let best = null, far = Infinity;
      drwBack(sp, page, (L, X, i) => {
        const own = unit * (sp.first ? Math.hypot(sp.ops[i][0], sp.ops[i][1]) : 1) * (sp.bend ? Math.hypot(page[0], page[1]) / sp.bend : 1);
        strokes.forEach((s, at) => {
          const wide = reach / own + s.w / 20 / own, b = drwBox(s);
          if (L[0] < b[0] - wide || L[0] > b[2] + wide || L[1] < b[1] - wide || L[1] > b[3] + wide) return;
          const pts = drwPts(s); let d = Infinity, inside = false;
          for (let j = 1; j < pts.length; j++) { const a = pts[j - 1], q = pts[j], dx = q[0] - a[0], dy = q[1] - a[1], LL = dx * dx + dy * dy, t = LL ? Math.max(0, Math.min(1, ((L[0] - a[0]) * dx + (L[1] - a[1]) * dy) / LL)) : 0; d = Math.min(d, Math.hypot(L[0] - a[0] - t * dx, L[1] - a[1] - t * dy)); if (s.fill != null && (a[1] > L[1]) !== (q[1] > L[1]) && L[0] < a[0] + (L[1] - a[1]) / (q[1] - a[1]) * dx) inside = !inside; }
          if (d > wide && !inside) return;
          const score = (d <= wide ? d * own : reach) - at * 1e-4; if (score < far) { far = score; best = { at, X, i }; }
        });
      });
      return best;
    }
    // The first and last stroke of the shape a stroke belongs to
    function drwSpan(strokes, at) { let a = at, b = at; while (a > 0 && strokes[a - 1].join) a--; while (strokes[b].join && b < strokes.length - 1) b++; return [a, b]; }
    // The part of a piece between two places
    function drwPart(x, y, seg, t0, t1) {
      const a = drwOn(x, y, seg, t0), b = drwOn(x, y, seg, t1);
      if (seg.length < 3) return { a, seg: b };
      const slope = t => { const u = 1 - t; return [0, 1].map(d => { const p = [d ? y : x, seg[d], seg[d + 2], seg[d + 4]]; return 3 * (u * u * (p[1] - p[0]) + 2 * u * t * (p[2] - p[1]) + t * t * (p[3] - p[2])); }); }, s0 = slope(t0), s1 = slope(t1), w = (t1 - t0) / 3;
      return { a, seg: [a[0] + s0[0] * w, a[1] + s0[1] * w, b[0] - s1[0] * w, b[1] - s1[1] * w, b[0], b[1]] };
    }
    // Rubs out what lies within r of L (both in units). Returns the strokes that are left of s, or null when nothing was touched
    function drwRub(s, L, r) {
      const b = drwBox(s); if (L[0] < b[0] - r || L[0] > b[2] + r || L[1] < b[1] - r || L[1] > b[3] + r) return null;
      const g = drwGeo(s), segs = g.shut ? g.segs.concat([[g.x, g.y]]) : g.segs, runs = []; let x = g.x, y = g.y, run = null, hit = false;
      const near = (sx, sy, seg, t) => { const q = drwOn(sx, sy, seg, t); return Math.hypot(q[0] - L[0], q[1] - L[1]) <= r; };
      segs.forEach(seg => {
        const long = seg.length < 3 ? Math.hypot(seg[0] - x, seg[1] - y) : Math.hypot(seg[0] - x, seg[1] - y) + Math.hypot(seg[2] - seg[0], seg[3] - seg[1]) + Math.hypot(seg[4] - seg[2], seg[5] - seg[3]), n = Math.max(2, Math.min(80, Math.ceil(long / r * 2)));
        let t0 = 0, on = near(x, y, seg, 0); const add = (from, to) => { if (to - from < 1e-6) return; const q = drwPart(x, y, seg, from, to); if (!run) { run = { p: [q.a[0], q.a[1]], segs: [] }; runs.push(run); } run.segs.push(q.seg); };
        if (on) { run = null; hit = true; }
        for (let i = 1; i <= n; i++) {
          const t = i / n, now = near(x, y, seg, t); if (now === on) continue;
          let lo = (i - 1) / n, hi = t; for (let q = 0; q < 20; q++) { const mid = (lo + hi) / 2; if (near(x, y, seg, mid) === on) lo = mid; else hi = mid; }
          if (now) { add(t0, lo); run = null; hit = true; } else t0 = hi;
          on = now;
        }
        if (!on) add(t0, 1);
        x = seg[seg.length - 2]; y = seg[seg.length - 1];
      });
      if (!hit) return null;
      // a closed line that was opened: its last part runs on into its first
      if (g.shut && runs.length > 1 && runs[0].p[0] === g.x && runs[0].p[1] === g.y && run) { const first = runs.shift(); run.segs.push(...first.segs); }
      return runs.map(o => { const curve = o.segs.some(q => q.length > 2); let px = o.p[0], py = o.p[1]; const p = [px, py]; o.segs.forEach(q => { if (curve && q.length < 3) p.push(px + (q[0] - px) / 3, py + (q[1] - py) / 3, px + (q[0] - px) * 2 / 3, py + (q[1] - py) * 2 / 3, q[0], q[1]); else p.push(...q); px = q[q.length - 2]; py = q[q.length - 1]; }); return { k: curve ? 1 : 0, shut: false, w: s.w, col: s.col, fill: null, join: false, p: p.map(Math.round) }; })
        .filter(o => { const q = drwBox(o); return Math.max(q[2] - q[0], q[3] - q[1]) > 3; });
    }
    // The eraser at a point of the page: the new list of strokes, or null when nothing was touched
    function drwErase(sp, P, page) {
      const reach = P.rub / 2, unit = Math.abs(sp.place[0] * sp.place[3] - sp.place[1] * sp.place[2]) ** 0.5;
      let strokes = drwDecode(P.ink), changed = false;
      if (P.rubw === 'whole') { const hit = drwPick(sp, P, page, reach); if (!hit) return null; const [a, b] = drwSpan(strokes, hit.at); return strokes.filter((s, i) => i < a || i > b); }
      const spots = [];
      drwBack(sp, page, (L, X, i) => { const own = unit * (sp.first ? Math.hypot(sp.ops[i][0], sp.ops[i][1]) : 1) * (sp.bend ? Math.max(0.05, Math.hypot(page[0], page[1]) / sp.bend) : 1); spots.push([L, reach / own]); });
      // a filled shape has no part that could be left: it goes as a whole
      const filled = strokes.some(s => s.fill != null) ? drwPick(sp, Object.assign({}, P, { ink: P.ink }), page, reach) : null;
      if (filled && strokes[filled.at].fill != null) { const [a, b] = drwSpan(strokes, filled.at); strokes = strokes.filter((s, i) => i < a || i > b); changed = true; }
      const touch = strokes.filter(s => s.fill == null);
      if (touch.length) spots.forEach(([L, r]) => { const next = []; let any = false; strokes.forEach(s => { const left = s.fill == null ? drwRub(s, L, r) : null; if (left) { any = true; next.push(...left); } else next.push(s); }); if (any) { strokes = next; changed = true; } });
      return changed ? strokes : null;
    }

    /* ======================== 4. Changing the drawing, undo and redo ======================== */
    const drwHist = id => (DRW.hist[id] = DRW.hist[id] || { back: [], fwd: [], now: null });
    const drwIs = id => id === 'draw-motif' || id === 'draw-sym';
    const drwNowId = () => (state.mode === 'generators' && drwIs(state.generators.activeId) ? state.generators.activeId : null);
    // Notes a drawing that came from elsewhere (a favourite, a link, a ready example), so that it can be undone as well
    function drwNote(id) {
      const H = drwHist(id), ink = gxParams(id).ink;
      if (H.now === null) H.now = ink;
      if (H.now !== ink && !(DRW.live && DRW.live.id === id)) { H.back.push(H.now); H.fwd = []; H.now = ink; }
      if (H.back.length > 200) H.back.splice(0, H.back.length - 200);
      return H;
    }
    // Puts a new drawing in place. Returns false (and says so) when it is too large to keep
    function drwCommit(id, strokes) {
      const ink = typeof strokes === 'string' ? strokes : drwEncode(strokes), H = drwNote(id);
      if (ink.length > DRW.keep.chars || (typeof strokes !== 'string' && strokes.length > DRW.keep.lines)) { showToast(TX('The drawing is full: it can hold {1} lines. Rub something out first.', DRW.keep.lines)); requestRedraw(); return false; }
      if (ink !== H.now) { H.back.push(H.now); H.fwd = []; H.now = ink; }
      gxSet(id, { ink });
      return true;
    }
    function drwUndo(id, redo) {
      const H = drwNote(id), from = redo ? H.fwd : H.back, to = redo ? H.back : H.fwd;
      if (!from.length) return false;
      to.push(H.now); H.now = from.pop(); gxSet(id, { ink: H.now });
      return true;
    }
    const drwPenCol = P => (P.col === 'own' ? drwOwn(P.own) : Math.max(0, DRW_COLS.findIndex(c => c[0] === P.col)));
    const drwPenFill = P => (P.fill === 'none' ? null : P.fill === 'line' ? drwPenCol(P) : P.fill === 'own' ? drwOwn(P.ownf) : Math.max(0, DRW_COLS.findIndex(c => c[0] === P.fill)));
    function drwOwn(txt) { const m = /^\s*#?([0-9a-f]{3}|[0-9a-f]{6})\s*$/i.exec(String(txt)); if (!m) return 1; const v = m[1].length === 3 ? [...m[1]].map(ch => ch + ch).join('') : m[1]; return '#' + v.toLowerCase(); }
    const drwPen = P => { const fill = drwPenFill(P); return { w: Math.round(P.pw * 10), col: drwPenCol(P), fill, shut: P.shut || fill != null, join: false }; };
    // What is on the page before a line is added: nothing, when it is still one of the ready examples
    const drwBase = P => (!P.keep && DRW_READY.has(P.ink) ? [] : drwDecode(P.ink));
    function drwAdd(id, strokes) {
      const P = gxParams(id), out = drwBase(P).concat(strokes);
      if (state.generators.stepIndex < 3) state.generators.stepIndex = 4;   // the new line would not be seen in the first steps
      return drwCommit(id, out);
    }

    // Points of the page in units of the copy that is drawn on. Round a ring they run on past the place where the angle starts again
    function drwUnits(L, sp, pts) {
      const inv = drwInv(L.X), span = TAU * sp.bend; let x = L.near;
      return pts.map(q => { const f = drwFlat(sp, q[0], q[1]); if (span) { f[0] += Math.round((x - f[0]) / span) * span; x = f[0]; } return drwDo(inv, f[0], f[1]); });
    }
    // The line being drawn as a stroke
    function drwMake(L, P, sp) {
      const inv = drwInv(L.X), units = drwUnits(L, sp, L.pts), pen = drwPen(P);
      const a = units[0], b = units[units.length - 1], tool = L.tool;
      if (tool === 'line') return drwGap(a, b) < 2 ? null : Object.assign(pen, { k: 0, shut: false, fill: null, p: [...a, ...b] });
      if (tool === 'box' || tool === 'oval') {
        // straight on the page, whatever turn its copy has
        const c = [[L.pts[0][0], L.pts[0][1]], [b2(L)[0], L.pts[0][1]], b2(L), [L.pts[0][0], b2(L)[1]]].map(q => { if (sp.bend) return null; const f = drwFlat(sp, q[0], q[1]); return drwDo(inv, f[0], f[1]); }), q = sp.bend ? [a, [b[0], a[1]], b, [a[0], b[1]]] : c;
        if (drwGap(q[0], q[1]) < 3 || drwGap(q[1], q[2]) < 3) return null;
        if (tool === 'box') return Object.assign(pen, { k: 0, shut: true, p: q.flat() });
        const mid = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
        return Object.assign(pen, { k: 2, shut: true, p: [...mid, (q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2, (q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2] });
      }
      if (tool === 'circle' || tool === 'poly') {
        const r = drwGap(a, b), dx = b[0] - a[0], dy = b[1] - a[1]; if (r < 3) return null;
        if (tool === 'circle') return Object.assign(pen, { k: 2, shut: true, p: [...a, ...b, a[0] - dy, a[1] + dx] });
        const n = Math.max(3, Math.round(P.sides)), p = []; for (let i = 0; i < n; i++) { const t = i * TAU / n, co = Math.cos(t), si = Math.sin(t); p.push(a[0] + dx * co - dy * si, a[1] + dx * si + dy * co); }
        return Object.assign(pen, { k: 0, shut: true, p });
      }
      let long = 0; for (let i = 1; i < units.length; i++) long += drwGap(units[i - 1], units[i]);
      const mm = Math.hypot(sp.place[0], sp.place[1]);
      // a tap is a dot
      if (long < 4) { const r = Math.max(P.pw, 0.4) * 0.9 / mm; return { k: 2, shut: true, w: 0, col: pen.col, fill: pen.col, join: false, p: [a[0], a[1], a[0] + r, a[1], a[0], a[1] + r] }; }
      const shut = pen.shut || L.meets, tol = 0.1 / mm;
      let pts = units; if (shut && pts.length > 3 && drwGap(pts[0], pts[pts.length - 1]) < 2) pts = pts.slice(0, -1);
      if (pts.length < 3) return Object.assign(pen, { k: 0, shut: false, fill: null, p: [...a, ...b] });
      if (P.smooth > 0) {
        const step = 0.4 / mm, deg = P.smooth >= 95 ? 180 : 45 + P.smooth * 1.1, ring = shut ? drwEven(pts.concat([pts[0]]), step).slice(0, -1) : drwEven(pts, step), wide = P.smooth / 100 * 7;
        // between corners the line is smoothed; the corners stay
        const turns = drwCorners(ring, 1.6 / mm, deg, shut);
        if (shut && !turns.length) pts = drwSmooth(ring, wide, true);
        else { const n = ring.length, start = shut ? turns[0] : 0, line = shut ? ring.slice(start).concat(ring.slice(0, start + 1)) : ring, cut = shut ? turns.map(i => i - start).concat([n]) : [0].concat(turns, [n - 1]); pts = [line[0]]; for (let i = 1; i < cut.length; i++) pts.push(...drwSmooth(line.slice(cut[i - 1], cut[i] + 1), wide, false).slice(1)); if (shut) pts.pop(); }
        const got = drwCurve(pts, tol * 1.2, deg, shut); return Object.assign(pen, { shut }, got);
      }
      const flat = drwThin(shut ? pts.concat([pts[0]]) : pts, tol); if (shut) flat.pop();
      return flat.length < 2 ? null : Object.assign(pen, { k: 0, shut: shut && flat.length > 2, fill: flat.length > 2 ? pen.fill : null, p: flat.flat() });
      function b2(live) { return live.pts[live.pts.length - 1]; }
    }

    const drwPointer = id => {
      const space = P => drwSpace(id, P, state.baseRadiusMM || 45);
      const free = tool => tool === 'free';
      return {
        cursor: 'crosshair',
        down(p, P) {
          const sp = space(P), tool = P.tool;
          if (Math.hypot(p[0], p[1]) > (state.baseRadiusMM || 45) * 1.5) return false;
          drwNote(id); DRW.hover = null;
          if (tool === 'erase') { DRW.live = { id, tool, at: p, was: P.ink }; this.move(p, P); return true; }
          if (tool === 'move' || tool === 'dress') {
            const hit = drwPick(sp, P, p, 1.5); if (!hit) return true;
            const strokes = drwDecode(P.ink), [a, b] = drwSpan(strokes, hit.at);
            if (tool === 'dress') { const pen = drwPen(P); drwCommit(id, strokes.map((s, i) => (i < a || i > b ? s : Object.assign({}, s, { w: pen.w, col: pen.col, fill: s.shut || s.k === 2 ? pen.fill : null, geo: s.geo, pts: s.pts, box: s.box })))); return true; }
            const X = hit.X, f = drwFlat(sp, p[0], p[1]); DRW.live = { id, tool, was: P.ink, strokes, a, b, inv: drwInv(X), from: drwDo(drwInv(X), f[0], f[1]), x: f[0] };
            return true;
          }
          const s = drwSnap(sp, P, p), X = drwStart(sp, s.p), f = drwFlat(sp, s.p[0], s.p[1]);
          DRW.live = { id, tool, X, pts: [s.p], near: f[0], snap: s.on ? s.p : null };
          return true;
        },
        move(p, P, ev) {
          const L = DRW.live; if (!L || L.id !== id) return;
          const sp = space(P);
          if (L.tool === 'erase') {
            // rub along the way from the last place, so that a quick move leaves no gaps
            const n = Math.max(1, Math.min(12, Math.ceil(drwGap(L.at, p) / Math.max(0.4, P.rub * 0.4)))); let ink = P.ink;
            for (let i = 1; i <= n; i++) { const left = drwErase(sp, Object.assign({}, P, { ink }), [L.at[0] + (p[0] - L.at[0]) * i / n, L.at[1] + (p[1] - L.at[1]) * i / n]); if (left) ink = drwEncode(left); }
            L.at = p; if (ink !== P.ink) state.generators.ext[id].ink = ink;
          } else if (L.tool === 'move') {
            const f = drwFlat(sp, p[0], p[1]); if (sp.bend) f[0] += Math.round((L.x - f[0]) / (TAU * sp.bend)) * TAU * sp.bend;
            const q = drwDo(L.inv, f[0], f[1]), dx = Math.round(q[0] - L.from[0]), dy = Math.round(q[1] - L.from[1]);
            state.generators.ext[id].ink = drwEncode(L.strokes.map((s, i) => (i < L.a || i > L.b ? s : Object.assign({}, s, { p: s.p.map((v, j) => v + (j % 2 ? dy : dx)) }))));
          } else if (free(L.tool)) {
            const view = drawingView(), more = view && ev && ev.getCoalescedEvents ? ev.getCoalescedEvents().map(e => drawingPoint(e, view)) : [];
            (more.length ? more : [p]).forEach(q => { if (drwGap(q, L.pts[L.pts.length - 1]) > 0.12 && L.pts.length < 6000) L.pts.push(q); });
            const s = L.pts.length > 8 ? drwSnap(sp, P, p, [L.pts[0]]) : { on: false }; L.snap = s.on && P.snap !== 'grid' ? s.p : null;
          } else {
            const s = drwSnap(sp, P, p); let q = s.p;
            if (ev && ev.shiftKey && !s.on) { const a = L.pts[0], d = drwGap(a, q), part = Math.PI / 12, t = Math.round(Math.atan2(q[1] - a[1], q[0] - a[0]) / part) * part; if (L.tool === 'box' || L.tool === 'oval') { const m = Math.max(Math.abs(q[0] - a[0]), Math.abs(q[1] - a[1])); q = [a[0] + m * (Math.sign(q[0] - a[0]) || 1), a[1] + m * (Math.sign(q[1] - a[1]) || 1)]; } else q = [a[0] + d * Math.cos(t), a[1] + d * Math.sin(t)]; }
            L.pts = [L.pts[0], q]; L.snap = s.on ? s.p : null;
          }
          requestRedraw();
        },
        up(p, P, ev) {
          const L = DRW.live; if (!L || L.id !== id) return;
          if (ev && ev.type === 'pointercancel') { DRW.live = null; if (L.was !== undefined) gxSet(id, { ink: L.was }); requestRedraw(); return; }
          if (L.tool === 'erase' || L.tool === 'move') {
            const now = gxParams(id).ink; state.generators.ext[id].ink = L.was; DRW.live = null;
            if (now !== L.was) drwCommit(id, now); requestRedraw(); return;
          }
          const sp = space(P);
          if (free(L.tool) && L.pts.length > 1) {
            const last = L.pts[L.pts.length - 1], s = drwSnap(sp, P, last, L.pts.length > 8 ? [L.pts[0]] : []);
            if (s.on && drwGap(s.p, last) < 4) { L.meets = L.pts.length > 8 && drwGap(s.p, L.pts[0]) < 1e-6; L.pts.push(s.p); }
          }
          const made = drwMake(L, P, sp); DRW.live = null;
          if (made) { made.p = made.p.map(Math.round); drwAdd(id, [made]); }
          requestRedraw();
        },
        hover(p, P) {
          const show = P.tool === 'erase' ? { p, rub: P.rub / 2 } : P.tool === 'move' || P.tool === 'dress' ? null : (() => { const s = drwSnap(space(P), P, p); return s.on ? { p: s.p } : null; })();
          const same = (!show && !DRW.hover) || (show && DRW.hover && show.p[0] === DRW.hover.p[0] && show.p[1] === DRW.hover.p[1]);
          DRW.hover = show ? Object.assign({ id }, show) : null;
          if (!same) requestRedraw();
        },
        // on the screen only: the cell and its mirrors, the line being drawn in all its copies, the snapping point, the eraser
        overlay(h, P) {
          const c = h.c, k = h.s, R = h.R, sp = space(P), L = DRW.live && DRW.live.id === id ? DRW.live : null;
          drwNote(id);
          if (P.help && h.st >= 4) {
            c.save(); if (id === 'draw-motif' && P.layout === 'wall') h.clipRect(R, R);
            drwGuides(h, sp, P, 0.55, true); c.restore();
          }
          if (L && L.pts) {
            const made = L.pts.length > 1 ? (free(L.tool) ? Object.assign(drwPen(P), { k: 0, p: drwUnits(L, sp, drwThin(L.pts, 0.04)).flat() }) : drwMake(L, P, sp)) : null;
            if (made && made.p.length > 3) { c.save(); if (id === 'draw-motif' && P.layout === 'wall' && P.edge !== 'none') { if (P.edge === 'circle') h.clipCircle(R); else h.clipRect(R, R); } drwPaint(h, sp, P, [made], null, R, false); c.restore(); }
          }
          const mark = L ? (L.snap ? { p: L.snap } : L.tool === 'erase' ? { p: L.at, rub: P.rub / 2 } : null) : DRW.hover && DRW.hover.id === id ? DRW.hover : null;
          if (mark) { c.globalAlpha = 1; c.setLineDash([]); c.lineWidth = 1.5; c.strokeStyle = '#c0392b'; c.beginPath(); c.arc(mark.p[0] * k, mark.p[1] * k, mark.rub ? mark.rub * k : 6, 0, TAU); c.stroke(); }
          if (DRW.key && DRW.key.id === id) { const q = DRW.key.p, x = q[0] * k, y = q[1] * k; c.globalAlpha = 1; c.setLineDash([]); c.lineWidth = 2; c.strokeStyle = DRW.key.from ? '#c0392b' : '#1f4e8c'; c.beginPath(); c.moveTo(x - 11, y); c.lineTo(x + 11, y); c.moveTo(x, y - 11); c.lineTo(x, y + 11); c.stroke(); }
        }
      };
    };

    /* ======================== 5. The guides and the drawing itself ======================== */
    // A flat line on the page (bent for a ring)
    function drwRule(h, sp, x0, y0, x1, y1) { const n = sp.bend ? Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (sp.bend * 0.08))) : 1, pts = []; for (let i = 0; i <= n; i++) pts.push(drwPage(sp, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)); h.poly(pts); }
    // The cell, the mirrors, the glide lines and the turning points
    function drwGuides(h, sp, P, strong, soft) {
      const R = h.R, c = h.c;
      if (!sp.A) {
        h.guide(strong, [3, 3]); const n = Math.round(P.n);
        for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * TAU / n; h.line(0, 0, R * Math.cos(a), R * Math.sin(a)); }
        if (sp.mirrors.length) { h.colour('#c0392b', 0.8, strong * 0.7); sp.mirrors.forEach(([deg]) => { const a = deg * DEG; h.line(-R * Math.cos(a), -R * Math.sin(a), R * Math.cos(a), R * Math.sin(a)); }); }
        c.globalAlpha = 1; c.setLineDash([]); return;
      }
      if (sp.G) {
        const W = GX.wallpaper.wall;
        if (sp.mirrors.length) { h.colour('#c0392b', 0.8, strong * 0.7); sp.mirrors.forEach(f => h.lines(W.lineFamily(f[0], f[1], f[2], R))); }
        if (sp.glides.length) { h.colour('#c0392b', 0.8, strong * 0.7); c.setLineDash([2.2 * h.s, 1.6 * h.s]); sp.glides.forEach(f => h.lines(W.lineFamily(f[0], f[1], f[2], R))); }
        c.setLineDash([]); c.globalAlpha = 1;
        const N = soft ? 0 : Math.ceil(2 * R / Math.min(sp.S, sp.B[1])) + 1; c.save(); c.globalAlpha = soft ? 0.6 : 1;
        for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) { const s = drwShift(sp, m, n); sp.centres.forEach(q => { if (Math.abs(q[0] + s[0]) <= R && Math.abs(q[1] + s[1]) <= R) W.rotSymbol(h, [q[0] + s[0], q[1] + s[1]], q[2], Math.min(1.4, sp.S * 0.05)); }); }
        c.restore();
      } else {
        const x0 = sp.m[0] * sp.S - sp.S / 2, x1 = sp.m[1] * sp.S + sp.S / 2;
        for (let n = sp.n[0]; n <= sp.n[1]; n++) {
          const y = n * sp.B[1];
          h.guide(strong, [3, 3]); drwRule(h, sp, x0, y - sp.H / 2, x1, y - sp.H / 2); drwRule(h, sp, x0, y + sp.H / 2, x1, y + sp.H / 2);
          for (let m = sp.m[0]; m <= sp.m[1] + (sp.bend ? 0 : 1); m++) drwRule(h, sp, (m - 0.5) * sp.S, y - sp.H / 2, (m - 0.5) * sp.S, y + sp.H / 2);
          h.colour('#c0392b', 0.8, strong * 0.7);
          sp.mirrors.forEach(([deg, gap, off]) => { if (!gap) { drwRule(h, sp, x0, y, x1, y); return; } for (let i = Math.ceil((x0 + off) / gap - 1e-6); i * gap - off < x1 - 1e-6; i++) drwRule(h, sp, i * gap - off, y - sp.H / 2, i * gap - off, y + sp.H / 2); });
          if (n === 0 || !soft) for (let m = soft ? 0 : sp.m[0]; m <= (soft ? 0 : sp.m[1]); m++) sp.centres.forEach(q => GX.wallpaper.wall.rotSymbol(h, drwPage(sp, q[0] + m * sp.S, y), q[2], Math.min(1.2, sp.S * 0.05)));
        }
      }
      h.colour('#1f4e8c', 1.3, Math.min(1, strong + 0.25)); const n = sp.home.length; sp.home.forEach((q, i) => { const r = sp.home[(i + 1) % n]; drwRule(h, sp, q[0], q[1], r[0], r[1]); });
      c.globalAlpha = 1; c.setLineDash([]);
    }
    const drwTooMuch = () => TX('This drawing has too many lines for so many copies. Make the cell larger, choose fewer copies, or rub something out.');

    /* ---------------- the settings both tools have ---------------- */
    const drwColOpts = more => more.concat(DRW_COLS.map(c => [c[0], c[1]]), [['own', 'My own colour']]);
    const drwPens = () => [
      gS('tool', 'Tool', 'free', [['free', 'Pen: draw freely'], ['line', 'Straight line'], ['circle', 'Circle from its middle'], ['oval', 'Oval from corner to corner'], ['box', 'Rectangle'], ['poly', 'Regular polygon'], ['erase', 'Eraser'], ['move', 'Move a line'], ['dress', 'Give a line this pen']], { tip: 'What happens when you press and drag on the drawing. The same tools are on the bar at its edge. A tap with the pen makes a dot.' }),
      gR('pw', 'Pen thickness (mm, 0 = no line)', 0.5, 0, 6, 0.1, { fmt: v => (+v).toFixed(1), tip: 'How thick the next line is. At 0 a filled shape has no outline.' }),
      gS('col', 'Colour of the line', 'ink', drwColOpts([]), { tip: 'The colour of the next line. The colours of the set follow the Colours buttons further down.' }),
      gS('fill', 'Fill', 'none', drwColOpts([['none', 'No fill'], ['line', 'The colour of the line']]), { tip: 'Fills the next shape. A line that is drawn freely is then closed by itself.' })
    ];
    const drwPensMore = () => [
      gR('smooth', 'Smoothing of the pen (%)', 40, 0, 100, 5, { adv: true, tip: 'Takes the trembling out of a line drawn by hand. Clear corners stay; at 100 they are rounded. At 0 the line stays as you drew it.' }),
      gB('shut', 'Close every line into a shape', false, { adv: true, tip: 'Joins the end of a line drawn with the pen to its start.' }),
      gS('snap', 'Snap to', 'marks', [['off', 'Nothing'], ['marks', 'Ends of lines, mirrors and corners'], ['grid', 'A grid']], { adv: true, tip: 'Pulls the start and the end of a line to a useful place when they are close to it, so that lines and their copies meet.' }),
      gR('grid', 'Grid: parts along the cell or radius', 8, 2, 24, 1, { adv: true, on: P => P.snap === 'grid', tip: 'How fine the grid is that lines snap to.' }),
      gR('sides', 'Sides of the polygon', 6, 3, 16, 1, { adv: true, on: P => P.tool === 'poly', tip: 'How many sides the tool for regular polygons gives them.' }),
      gR('rub', 'Width of the eraser (mm)', 2.5, 0.5, 12, 0.5, { adv: true, tip: 'How wide the eraser is.' }),
      gS('rubw', 'The eraser takes', 'part', [['part', 'What it touches'], ['whole', 'The whole line']], { adv: true, tip: 'Rubs out part of a line, or all of it at once. A filled shape always goes as a whole.' }),
      gT('own', 'My own line colour', '#3366cc', { adv: true, on: P => P.col === 'own', tip: 'A colour as six figures and letters, such as #3366cc. The bar on the drawing has a colour picker for it.' }),
      gT('ownf', 'My own fill colour', '#f2c14e', { adv: true, on: P => P.fill === 'own', tip: 'A colour as six figures and letters, such as #f2c14e. The bar on the drawing has a colour picker for it.' }),
      gS('tint', 'Colours of the drawing', 'own', [['own', 'As drawn'], ['copy', 'Each copy its own colour'], ['one', 'All in the ink colour']], { adv: true, tip: 'Shows the drawing as you coloured it, shows which copy is which, or makes it all one colour.' }),
      gR('alpha', 'How solid the fills are (%)', 100, 10, 100, 5, { adv: true, tip: 'Lower lets what lies under a filled shape show through.' })
    ];
    const drwPensLast = () => [
      gB('keep', 'Draw on top of the ready example', false, { adv: true, tip: 'Off: a ready example disappears as soon as you draw your first line. On: your lines are added to it.' }),
      gB('help', 'Show the cell and the mirrors on the screen', true, { adv: true, tip: 'Shows where the copies lie while you draw. They are never in a print or a file.' })
    ];

    /* ---------------- the ready examples ---------------- */
    const DRW_READY = new Set(['']);
    // dir: a leaf shape from a to b, bulging by w to both sides (a part of b - a); in units
    const drwLeaf = (ax, ay, bx, by, wide, more) => { const dx = bx - ax, dy = by - ay, at = (u, v) => [ax + dx * u - dy * v, ay + dy * u + dx * v]; return Object.assign({ k: 1, shut: true, w: 4, col: 0, fill: null, join: false, p: [ax, ay, ...at(0.28, wide), ...at(0.72, wide * 0.9), bx, by, ...at(0.72, -wide * 0.9), ...at(0.28, -wide), ax, ay] }, more); };
    const drwDot = (x, y, r, col, more) => Object.assign({ k: 2, shut: true, w: 0, col, fill: col, join: false, p: [x, y, x + r, y, x, y + r] }, more);
    const drwReady = strokes => { const ink = drwEncode(strokes); DRW_READY.add(ink); return ink; };
    const drwPoly = (p, more) => Object.assign({ k: 0, shut: true, w: 4, col: 0, fill: null, join: false, p }, more);
    const drwLine = (p, more) => Object.assign({ k: 1, shut: false, w: 5, col: 0, fill: null, join: false, p }, more);
    const DRW_MOTIFS = {
      spray: drwReady([
        drwLine([-200, 200, -150, 120, -110, 60, -20, 0], { w: 6, col: 5 }),
        drwLeaf(-20, 0, 0, -135, 0.24, { fill: 12, col: 5 }), drwLeaf(-20, 0, 128, -22, 0.24, { fill: 12, col: 5 }), drwLeaf(-118, 76, -160, -20, 0.26, { fill: 11, col: 3 }), drwLeaf(-118, 76, -20, 118, 0.26, { fill: 11, col: 3 }),
        drwDot(62, -88, 26, 4, { w: 4, col: 4, fill: 10 }), drwDot(62, -88, 9, 9), drwDot(-68, -68, 9, 7), drwDot(70, 70, 9, 7)
      ]),
      wave: drwReady([
        drwLine([-200, 60, -120, 60, -110, -90, 0, -90, 80, -90, 90, 20, 20, 20, -20, 20, -30, -35, 5, -40], { w: 7, col: 3 }),
        drwLine([-200, 60, -100, 110, 100, 110, 200, 60], { w: 7, col: 3 }), drwLeaf(60, 60, 170, -60, 0.22, { fill: 11, col: 3 }), drwDot(-130, -80, 16, 7)
      ]),
      steps: drwReady([
        drwPoly([-200, -200, 0, -200, 0, -100, -100, -100, -100, 0, -200, 0], { fill: 3, w: 3 }), drwPoly([0, -200, 100, -200, 100, -100, 0, -100], { fill: 13, w: 3 }), drwPoly([0, 0, 0, -100, 100, -100], { fill: 4, w: 3 })
      ])
    };
    const DRW_FREE = {
      flower: drwReady([
        drwLeaf(0, -70, 0, -300, 0.3, { fill: 11, col: 3, w: 5 }), drwLeaf(0, -110, 0, -245, 0.2, { fill: 2, col: 3, w: 3 }),
        drwLeaf(66, -160, 158, -382, 0.2, { fill: 12, col: 5, w: 5 }), drwLine([66, -160, 95, -230, 120, -290, 158, -382], { w: 3, col: 5 }),
        drwLine([0, -300, 10, -380, 80, -430, 158, -382], { w: 5, col: 4 }), drwDot(0, -372, 17, 4, { fill: 10, w: 4 }), drwDot(28, -66, 11, 7), drwDot(62, -330, 7, 9)
      ]),
      star: drwReady([
        drwPoly([0, -170, 65, -157, 0, -400, -65, -157], { fill: 13, col: 15, w: 4 }), drwPoly([65, -157, 153, -370, 0, -400], { fill: 8, col: 15, w: 4 }), drwLine([0, -170, 25, -170, 45, -166, 65, -157], { col: 15, w: 4 }), drwDot(46, -111, 14, 4)
      ]),
      swirl: drwReady([
        drwLine([0, -40, 120, -60, 200, -180, 120, -290, 60, -370, -60, -340, -50, -260, -44, -210, 20, -200, 40, -240], { w: 7, col: 6 }), drwLeaf(168, -210, 262, -330, 0.25, { fill: 10, col: 6 }), drwDot(-20, -120, 12, 9), drwDot(60, -415, 10, 9)
      ])
    };

    /* ---------------- idea 1: draw your own motif ---------------- */
    {
      const wall = P => P.layout === 'wall', line = P => P.layout !== 'wall', lat = P => ((GX.wallpaper.wall.WG[P.group] || {}).lat);
      const say = P => (wall(P) ? P.group : P.frieze);
      defGen({
        id: 'draw-motif', group: 'Pattern generators', lib: 'Tilings and symmetry', name: 'Draw Your Own Motif', subtitle: 'Draw in one cell and see it repeat over the page, along a border or round a ring',
        blurb: 'Press and drag on the drawing with a mouse, a finger or a pen. What you draw is copied at once into every other cell, and you may draw on any copy. The bar at the edge of the drawing has the pens, the eraser, undo, and a button to bring in an SVG or a photo. The ready example disappears when you draw your first line.',
        params: [
          gS('layout', 'How it repeats', 'wall', [['wall', 'Over the page (17 groups)'], ['band', 'Along a border'], ['ring', 'Round a ring']], { tip: 'Fills the page with your motif, or repeats it along straight borders or round a circle.' }),
          gS('group', 'Group (crystallographic name and orbifold)', 'p4m', GX.wallpaper.params.find(p => p.k === 'group').opts, { on: wall, tip: 'The set of turns, mirrors and slides that copies the motif over the page.' }),
          gS('frieze', 'Symmetry along the border', 'p1m1', [['p1', 'Slides only (p1)'], ['p11g', 'Slide and flip, like footprints (p11g)'], ['p1m1', 'Upright mirrors (p1m1)'], ['p11m', 'A mirror along the middle (p11m)'], ['p2', 'Half turns (p2)'], ['p2mg', 'Half turns and upright mirrors (p2mg)'], ['p2mm', 'Mirrors both ways (p2mm)']], { on: line, tip: 'The seven ways in which a border can repeat. Round a ring they are bent with it.' }),
          gR('cell', 'Cell size (mm)', 30, 12, 60, 1, { on: wall, tip: 'The size of the part that repeats. Your drawing grows and shrinks with it.' }),
          gR('reps', 'Copies along the border or the ring', 8, 2, 40, 1, { on: line, tip: 'How many cells there are. More makes each one smaller. A ring has at least 3.' })
        ].concat(drwPens(), [
          gP('Ready examples', [{ label: 'Leaf spray', set: { ink: DRW_MOTIFS.spray } }, { label: 'Wave', set: { ink: DRW_MOTIFS.wave } }, { label: 'Stepped squares', set: { ink: DRW_MOTIFS.steps } }, { label: 'Empty', set: { ink: '' } }], { tip: 'Puts a ready motif in the cell, to try the groups with, or makes the cell empty. Undo brings your own drawing back.' }),
          gD('ink', DRW_MOTIFS.spray)
        ], drwPensMore(), [
          gR('msize', 'Size of the motif (%)', 100, 10, 300, 1, { adv: true, tip: 'Makes everything you drew smaller or larger inside the cell.' }),
          gR('mturn', 'Turn the motif (°)', 0, -180, 180, 1, { adv: true, tip: 'Turns the motif in its place. All copies turn with it, and mirrored copies turn the other way.' }),
          gR('mx', 'Move the motif sideways (%)', 0, -50, 50, 1, { adv: true, tip: 'Slides everything you drew to the side. Near a mirror the copies join up.' }),
          gR('my', 'Move the motif up or down (%)', 0, -50, 50, 1, { adv: true, tip: 'Slides everything you drew. A plus value moves it down.' }),
          gR('tall', 'Height of the cell (%)', 100, 60, 200, 1, { adv: true, on: P => line(P) || ['obl', 'rect', 'crect'].includes(lat(P)), tip: 'Stretches or flattens the cell, not the drawing in it. Groups with square or hexagonal cells cannot do this.' }),
          gR('slant', 'Slant of the cell (%)', 32, -50, 50, 1, { adv: true, on: P => wall(P) && lat(P) === 'obl', tip: 'Leans the cell to one side. Only the groups p1 and p2 allow it.' }),
          gR('rows', 'Borders or rings', 3, 1, 6, 1, { adv: true, on: line, tip: 'How many borders lie one below the other, or how many rings inside each other, as long as there is room.' }),
          gR('gap', 'Space between them (%)', 10, 0, 100, 5, { adv: true, on: P => line(P) && P.rows > 1, tip: 'How far apart the borders or rings are, compared with their height.' }),
          gB('rules', 'Lines along the border', true, { adv: true, on: line, tip: 'Draws a line along both edges of each border or ring.' }),
          gS('edge', 'Edge of the page', 'square', [['square', 'Cut to a square'], ['circle', 'Cut to a circle'], ['none', 'Whole copies, nothing is cut']], { adv: true, tip: 'Cuts the pattern off along a square or a circle, or keeps only copies that are complete. A border is cut at its two ends.' }),
          gFrame()
        ], drwPensLast()),
        steps: stagesStd(['The cell', 'Divide the page into equal cells and choose one to draw in.'], ['Your motif', 'Draw the motif in that cell.'], ['Copies in the cell', 'Copy it by every turn, mirror and glide of the group, inside one cell.'], ['Repeat', 'Repeat the cell. Mirrors are red lines, glide lines are dashed, and the small marks are the points the pattern turns about.'], ['Ink', 'Take the guides away. You can draw in every step.']),
        summary: P => TX('Own motif, {1}', say(P)),
        pointer: drwPointer('draw-motif'),
        repeat(P, R) {
          if (P.layout === 'ring') return null;
          const sp = drwSpace('draw-motif', P, R);
          if (sp.G) return { T1: sp.A, T2: sp.G.centred && P.tint !== 'copy' ? [(sp.A[0] + sp.B[0]) / 2, (sp.A[1] + sp.B[1]) / 2] : sp.B, field: need => ({ R: need, set: { edge: 'square' } }) };
          return { T1: [sp.S, 0], T2: [0, sp.B[1]], origin: [sp.off[0], sp.off[1]], field: need => {
            const rows = sp.rows + 2 * Math.ceil(need / sp.B[1] + 1), times = 2 * Math.ceil(Math.max(need, rows * sp.B[1] / 2 + R) / R / 0.96 / 2) + 1;
            return { R: R * times, set: { reps: sp.reps * times, rows, edge: 'none' } };
          } };
        },
        draw(h, P, st) {
          const R = h.R, c = h.c, sp = drwSpace('draw-motif', P, R), strokes = drwDecode(P.ink), cut = P.edge !== 'none'; let whole = true;
          c.save();
          if (sp.G && (cut || st < 4)) { if (P.edge === 'circle') h.clipCircle(R); else h.clipRect(R, R); }
          else if (!sp.G && cut && !sp.bend && st >= 3) h.clipRect(0.96 * R, R * 1.2);
          if (st < 4 && sp.G) { h.guide(0.4, [3, 3]); const N = Math.ceil(2 * R / Math.min(sp.S, sp.B[1])) + 1; for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) { const s = drwShift(sp, m, n); h.poly(sp.home.map(q => [q[0] + s[0], q[1] + s[1]]), true); } }
          if (st < 3) { if (sp.G) { h.colour('#1f4e8c', 1.3); h.poly(sp.home, true); } else drwGuides(h, Object.assign({}, sp, { mirrors: [], centres: [] }), P, 0.5); }
          if (st === 1) whole = drwPaint(h, sp, P, strokes, [0], R);
          if (st === 2) whole = drwPaint(h, sp, P, strokes, sp.ops.map((op, i) => i), R);
          if (st >= 3) {
            if (sp.G && !cut && st >= 4) whole = drwWhole(h, sp, P, strokes, R); else whole = drwPaint(h, sp, P, strokes, null, sp.G ? R : R * 40, cut);
            if (st === 3) drwGuides(h, sp, P, 0.9);
            if (st >= 4 && P.rules && !sp.G) { h.ink(1.25); const x0 = (sp.m[0] - 0.5) * sp.S, x1 = (sp.m[1] + 0.5) * sp.S; for (let n = sp.n[0]; n <= sp.n[1]; n++) [-0.5, 0.5].forEach(e => { const y = n * sp.B[1] + e * sp.H; if (sp.bend) h.circle(0, 0, sp.bend * Math.exp(-y / sp.bend)); else drwRule(h, sp, x0, y, x1, y); }); }
          }
          c.restore();
          if (st < 4 || P.frame) { if (sp.G) { if (P.edge === 'circle') h.guide(0.5, [6, 4]).circle(0, 0, R); else if (cut || st < 4) h.square(R); } }
          if (!whole) return drwTooMuch();
          if (!strokes.length) return TX('Nothing is drawn yet. Press and drag on the drawing.');
          if (sp.G) return sp.ops.length < 2 ? TX('{1}: one copy in each cell of {2} mm.', sp.group, P.cell) : TX('{1}: {2} copies in each cell of {3} mm.', sp.group, sp.ops.length, P.cell);
          return sp.bend ? TX('{1} cells round the ring. The bend keeps the angles; what lies further out is larger.', sp.reps) : TX('{1} cells along the border, each {2} mm wide and {3} mm high.', sp.reps, sp.S.toFixed(1), sp.H.toFixed(1));
        }
      });
      // Only the copies that lie on the page as a whole
      function drwWhole(h, sp, P, strokes, R) {
        const b = [Infinity, Infinity, -Infinity, -Infinity];
        strokes.forEach(s => drwPts(s).forEach(([x, y]) => { const f = drwDo(sp.place, x, y), w = s.w / 20; b[0] = Math.min(b[0], f[0] - w); b[1] = Math.min(b[1], f[1] - w); b[2] = Math.max(b[2], f[0] + w); b[3] = Math.max(b[3], f[1] + w); }));
        if (!strokes.length) return true;
        const good = drwCopies(sp, b, R).filter(o => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].every(q => { const f = drwDo(o.m, q[0], q[1]); return Math.abs(f[0]) <= R + 1e-6 && Math.abs(f[1]) <= R + 1e-6; }));
        const list = good.length ? good : drwCopies(sp, b, R).slice(0, 1);
        return drwPaint(h, Object.assign({}, sp, { ops: list.map(o => o.m), first: 0 }), P.tint === 'copy' ? Object.assign({}, P, { tint: 'copy' }) : P, strokes, list.map((o, i) => i), R);
      }
    }

    /* ---------------- idea 2: free drawing with symmetry ---------------- */
    defGen({
      id: 'draw-sym', group: 'Pattern generators', lib: 'Tilings and symmetry', name: 'Free Drawing with Symmetry', subtitle: 'Every line you draw is turned or mirrored round the centre, 2 to 24 times',
      blurb: 'Press and drag on the drawing with a mouse, a finger or a pen. Every line appears at once in all the other parts of the circle. The bar at the edge of the drawing has the pens, the eraser, undo, and a button to bring in an SVG or a photo. The ready example disappears when you draw your first line.',
      params: [
        gR('n', 'Parts of the circle', 8, 2, 24, 1, { tip: 'How many times every line is turned round the centre. You can change it at any time; the lines follow.' }),
        gS('kind', 'Symmetry', 'mirror', [['mirror', 'Turned and mirrored'], ['turn', 'Turned only']], { tip: 'With mirrors every line also gets its mirror image, so it appears twice in each part. Without them the drawing can swirl one way.' })
      ].concat(drwPens(), [
        gP('Ready examples', [{ label: 'Flower', set: { ink: DRW_FREE.flower } }, { label: 'Star', set: { ink: DRW_FREE.star } }, { label: 'Curls', set: { ink: DRW_FREE.swirl } }, { label: 'Empty', set: { ink: '' } }], { tip: 'Puts a ready drawing on the page, to try the settings with, or makes the page empty. Undo brings your own drawing back.' }),
        gD('ink', DRW_FREE.flower)
      ], drwPensMore(), [
        gR('msize', 'Size of the drawing (%)', 100, 20, 200, 1, { adv: true, tip: 'Makes everything you drew smaller or larger, seen from the centre.' }),
        gR('mturn', 'Turn the lines in their part (°)', 0, -180, 180, 1, { adv: true, tip: 'Turns what you drew before it is copied. With mirrors the two halves of each part then open or close.' }),
        gR('echo', 'Repeats towards the centre', 1, 1, 6, 1, { adv: true, tip: 'Draws everything again inside itself, each time smaller.' }),
        gR('echoS', 'Each repeat smaller by (%)', 45, 10, 80, 1, { adv: true, on: P => P.echo > 1, tip: 'How much smaller every repeat is than the one before.' }),
        gR('echoT', 'Each repeat turned by (°)', 0, -90, 90, 0.5, { adv: true, on: P => P.echo > 1, tip: 'Turns every repeat a little further than the one before.' }),
        gS('edge', 'Edge of the page', 'none', [['none', 'Nothing is cut'], ['circle', 'Cut to a circle'], ['square', 'Cut to a square']], { adv: true, tip: 'Cuts off what you draw outside the page, along a circle or a square.' }),
        gFrame()
      ], drwPensLast()),
      steps: stagesStd(['The parts', 'Divide the circle into equal parts.'], ['Your lines', 'Draw in one part.'], ['The first copy', 'Mirror the lines, or turn them into the next part.'], ['All round', 'Copy them into every part of the circle.'], ['Ink', 'Take the guides away. You can draw in every step.']),
      summary: P => (P.kind === 'turn' ? TX('{1} parts, turned', P.n) : TX('{1} parts, mirrored', P.n)),
      pointer: drwPointer('draw-sym'),
      draw(h, P, st) {
        const R = h.R, c = h.c, sp = drwSpace('draw-sym', P, R), strokes = drwDecode(P.ink); let whole = true;
        c.save();
        if (P.edge === 'circle') h.clipCircle(R); else if (P.edge === 'square') h.clipRect(R, R);
        if (st < 4) { drwGuides(h, sp, P, 0.5); h.colour('#1f4e8c', 1.3).poly(sp.home, true); }
        if (st === 1) whole = drwPaint(h, sp, P, strokes, [0], R);
        if (st === 2) whole = drwPaint(h, sp, P, strokes, sp.mirrors.length ? [0, 3] : [0, 1], R);   // the mirror image in the same part, or the next part
        if (st >= 3) whole = drwPaint(h, sp, P, strokes, sp.ops.map((op, i) => i), R);
        c.restore();
        if (st < 4 || P.frame) h.frame(R);
        if (!whole) return drwTooMuch();
        if (!strokes.length) return TX('Nothing is drawn yet. Press and drag on the drawing.');
        return TX('Every line appears {1} times.', sp.ops.length);
      }
    });
