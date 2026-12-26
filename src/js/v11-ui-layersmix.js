    /**
     * ============================================================================
     * V11 MIX TWO DESIGNS (idea 21): from drawing A to drawing B with a slider, and a strip of 5 or 7 stages to print.
     * Uses the kept drawings of v11-ui-layers.js (lyTake, lyRecord, lyOpen, lyName).
     *
     * Two ways, and the panel always says which one is at work:
     *   settings   the same generator, plate or Lissajous figure twice: every number goes from the one to the other in the steps of its own
     *              slider, everything that is a choice changes half-way (seeds too: a number between two seeds means nothing). The
     *              in-between is a real drawing of that generator.
     *   lines      anything else: lines that meet are joined first; each line of A gets a partner in B by place, direction, length and kind, and glides to it; lines without
     *              a partner shrink away or grow. This is a picture of lines on their way, not a construction.
     *
     * state.fx.mix = { on, t: 0..100, a, b, how, join, reach, extra, areas }; a and b are [] (the drawing on the screen) or [a kept drawing]
     * mxBetween(A, B, t) -> { d, nums, jumps } the drawing in between by settings, or null when A and B are not of one kind
     * mxPlan(A, B, scale, P)    the partners; mxBlend(plan, t) the ops at t = 0..1
     * ============================================================================
     */
    const MX = { plans: new Map(), scale: 0, paint: null };
    const MX_MOST = 3e6;         // more comparisons than this (lines of A x lines of B) take too long: then A fades into B
    // The steps of the settings that the older generators and the Lissajous Lab have in the page itself; what is not here is a choice
    const MX_STEPS = { k: 0.5, dDeg: 1, loops: 1, rows: 1, cols: 1, grid: 1, iterations: 1, a: 1, b: 1, phaseDeg: 1, damping: 0.001, overtone: 0.01 };

    /* ---------------- by settings ---------------- */
    function mxBetween(A, B, t) {
      if (!lyKnown(A) || !lyKnown(B) || A.m !== B.m) return null;
      let nums = 0, jumps = 0;
      const half = (a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) return a; jumps++; return t < 0.5 ? a : b; };
      const glide = (a, b, step, from) => {
        if (a === b) return a;
        if (!Number.isFinite(a) || !Number.isFinite(b)) return half(a, b);
        nums++;
        const v = a + (b - a) * t, base = from || 0;
        return t <= 0 ? a : t >= 1 ? b : Math.round((base + Math.round((v - base) / step) * step) * 1e6) / 1e6;
      };
      const list = (params, a, b) => {
        const P = ctlFilled(params, a), Q = ctlFilled(params, b), out = {};
        params.forEach(p => { if (p.t === 'presets') return; out[p.k] = p.t === 'range' && !/seed/i.test(p.k) ? glide(P[p.k], Q[p.k], p.step || 1, p.min) : half(P[p.k], Q[p.k]); });
        return out;
      };
      const own = (std, a, b) => { const P = Object.assign({}, std, a), Q = Object.assign({}, std, b), out = {}; Object.keys(std).forEach(key => { out[key] = MX_STEPS[key] ? glide(P[key], Q[key], MX_STEPS[key]) : half(P[key], Q[key]); }); return out; };
      const d = { m: A.m };
      // colours: the ink goes from one to the other, a colouring is a choice
      const inkA = A.ik || '#241f1c', inkB = B.ik || '#241f1c';
      if (inkA !== inkB) { const p = parseColour(inkA), q = parseColour(inkB), mid = (a, b) => a + (b - a) * t; d.ik = mkHex({ r: mid(p.r, q.r), g: mid(p.g, q.g), b: mid(p.b, q.b) }); } else d.ik = inkA;
      d.il = half(A.il || 'none', B.il || 'none');
      const r = glide(A.r || 45, B.r || 45, 0.1); if (r !== 45) d.r = r;
      if (A.m === 'guided') {
        if (A.p !== B.p) return null;
        const pat = PATTERNS[lyPlate(A)], ready = o => (pat.presets ? pat.presets[Math.min(o.v || 0, pat.presets.length - 1)] : null);
        d.p = A.p;
        if (pat.islamic) {          // the versions of these plates are angles: they glide
          d.v = 0;
          d.t = glide(A.t != null ? A.t : ready(A).th, B.t != null ? B.t : ready(B).th, 0.1);
          d.d = glide(A.d != null ? A.d : ready(A).d, B.d != null ? B.d : ready(B).d, 0.005);
        } else d.v = half(A.v || 0, B.v || 0);
        if (pat.supportsFoldMorph) { const f = glide(A.f || pat.defaultFold, B.f || pat.defaultFold, 1); if (f !== pat.defaultFold) d.f = f; }
        d.sw = half(A.sw || 0, B.sw || 0); d.du = half(A.du || 0, B.du || 0);
        d.A = { plate: list(PLATE_ADV, A.A && A.A.plate, B.A && B.A.plate) };
      } else if (A.m === 'lissajous') {
        d.L = own(LY_LISS, A.L, B.L);
        d.A = { liss: list(LISS_ADV, A.A && A.A.liss, B.A && B.A.liss) };
      } else {
        const id = A.G.activeId;
        if (id !== B.G.activeId) return null;
        d.G = { activeId: id, ext: { [id]: list(GX[id] ? GX[id].params : CLASSIC_ADV[id] || [], (A.G.ext || {})[id], (B.G.ext || {})[id]) } };
        Object.keys(LY_OWN).forEach(key => { if (A.G[key] || B.G[key]) d.G[key] = own(LY_OWN[key], A.G[key], B.G[key]); });
        if (A.gt || B.gt) d.gt = (A.gt || 0) + ((B.gt || 0) - (A.gt || 0)) * t;
      }
      return { d, nums, jumps };
    }

    /* ---------------- by lines: what a line is like ---------------- */
    // A list of points with, for each, its place along the line from 0 to 1
    function mxLine(pts, closed) {
      const all = closed ? pts.concat([pts[0]]) : pts, at = [0]; let sum = 0, cx = 0, cy = 0;
      for (let i = 1; i < all.length; i++) { const p = all[i - 1], q = all[i], part = Math.hypot(q[0] - p[0], q[1] - p[1]); sum += part; at.push(sum); cx += (p[0] + q[0]) / 2 * part; cy += (p[1] + q[1]) / 2 * part; }
      const len = sum || 1e-9;
      for (let i = 0; i < at.length; i++) at[i] /= len;
      at[at.length - 1] = 1;
      const a = all[0], b = all[all.length - 1], chord = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return { pts: all, at, closed, len: sum, x: sum ? cx / sum : a[0], y: sum ? cy / sum : a[1], dir: !closed && chord > sum * 0.2 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : null };
    }
    // The point at each of the places us (rising)
    function mxPoints(line, us) {
      const out = new Array(us.length); let j = 1;
      us.forEach((u, i) => {
        while (j < line.at.length - 1 && line.at[j] < u) j++;
        const p = line.pts[j - 1], q = line.pts[j], a = line.at[j - 1], w = line.at[j] - a, f = w > 1e-12 ? Math.max(0, Math.min(1, (u - a) / w)) : 0;
        out[i] = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
      });
      return out;
    }
    const mxBack = line => Object.assign({}, line, { pts: line.pts.slice().reverse(), at: line.at.map(u => 1 - u).reverse(), dir: line.dir == null ? null : line.dir + Math.PI });
    // A closed line that starts at the place s instead
    function mxShift(line, s) {
      s = ((s % 1) + 1) % 1;
      if (s < 1e-9 || s > 1 - 1e-9) return line;
      const start = mxPoints(line, [s])[0], pts = [start], at = [0], n = line.at.length - 1;
      for (let i = 0; i < n; i++) if (line.at[i] > s + 1e-9) { pts.push(line.pts[i]); at.push(line.at[i] - s); }
      for (let i = 0; i < n; i++) if (line.at[i] < s - 1e-9) { pts.push(line.pts[i]); at.push(line.at[i] + 1 - s); }
      pts.push(start); at.push(1);
      return Object.assign({}, line, { pts, at });
    }
    // The places of real corners on a closed line
    function mxCorners(line) {
      const out = [], n = line.pts.length - 1;
      for (let i = 0; i < n; i++) { const p = line.pts[(i + n - 1) % n], q = line.pts[i], r = line.pts[(i + 1) % n], ux = q[0] - p[0], uy = q[1] - p[1], vx = r[0] - q[0], vy = r[1] - q[1]; if (Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) > 0.3) out.push(line.at[i]); }
      return out;
    }

    // Lays b along a: the same way round, and starting at the matching place, so that every point travels as little as possible
    function mxFit(a, b, tests) {
      if (!a.closed && !b.closed) {
        const gap = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, A0 = a.pts[0], A1 = a.pts[a.pts.length - 1], B0 = b.pts[0], B1 = b.pts[b.pts.length - 1];
        const straight = gap(A0, B0) + gap(A1, B1), crossed = gap(A0, B1) + gap(A1, B0);
        if (Math.abs(straight - crossed) > 1e-4 * (straight + crossed + 1e-6)) return [a, straight < crossed ? b : mxBack(b)];
        // both ways are as far (lines square to each other): always turn the same way, so that a symmetrical drawing stays symmetrical
        if (a.dir == null || b.dir == null) return [a, b];
        let turn = (b.dir - a.dir) % TAU; if (turn > Math.PI) turn -= TAU; if (turn <= -Math.PI) turn += TAU;
        return [a, turn > -Math.PI / 2 + 1e-3 && turn <= Math.PI / 2 + 1e-3 ? b : mxBack(b)];
      }
      if (!a.closed) { const r = mxFit(b, a, tests); return [r[1], r[0]]; }
      // a is closed. Compare at a number of places
      const us = Array.from({ length: tests }, (_, i) => i / tests), pa = mxPoints(a, us), ways = [b];
      if (b.closed) { const area = l => l.pts.reduce((s, p, i) => (i ? s + l.pts[i - 1][0] * p[1] - p[0] * l.pts[i - 1][1] : 0), 0), x = area(a), y = area(b), big = Math.min(a.len, b.len) ** 2 * 0.02; if (Math.abs(x) > big && Math.abs(y) > big) { if (x * y < 0) ways[0] = mxBack(b); } else ways.push(mxBack(b)); } else ways.push(mxBack(b));
      let best = Infinity, way = b, shift = 0;
      ways.forEach(line => {
        const pb = mxPoints(line, b.closed ? us : us.map((u, i) => i / (tests - 1)));
        for (let s = 0; s < tests; s++) {
          let sum = 0;
          for (let i = 0; i < tests && sum < best; i++) { const p = pa[(i + s) % tests], q = pb[i], dx = p[0] - a.x - q[0] + b.x, dy = p[1] - a.y - q[1] + b.y; sum += dx * dx + dy * dy; }
          if (sum < best - 1e-7) { best = sum; way = line; shift = s / tests; }
        }
      });
      if (!b.closed) return [mxShift(a, shift), way];
      // corner to corner where that is close by
      const ca = mxCorners(a), cb = mxCorners(way);
      if (ca.length && cb.length && ca.length * cb.length < 4000) {
        let off = ca.length === cb.length ? 0.5 / ca.length + 1e-6 : Math.max(1.01 / tests, 0.25 / Math.max(ca.length, cb.length)), hit = null;
        ca.forEach(u => cb.forEach(v => { let gap = (u - v - shift) % 1; if (gap > 0.5) gap -= 1; if (gap < -0.5) gap += 1; if (Math.abs(gap) < Math.abs(off) - 1e-9) { off = gap; hit = gap; } }));
        if (hit != null) shift += hit;
      }
      return [mxShift(a, shift), way];
    }
    // The two lines with the same number of points each: both keep every corner
    function mxPair(a, b, tests) {
      const [A, B] = mxFit(a, b, tests), us = []; let i = 0, j = 0;
      while (i < A.at.length || j < B.at.length) {
        const u = Math.min(i < A.at.length ? A.at[i] : 2, j < B.at.length ? B.at[j] : 2);
        if (!us.length || u - us[us.length - 1] > 1e-7) us.push(u);
        while (i < A.at.length && A.at[i] <= u + 1e-7) i++;
        while (j < B.at.length && B.at[j] <= u + 1e-7) j++;
      }
      return { a: mxPoints(A, us), b: mxPoints(B, us), closed: a.closed && b.closed };
    }

    // Lines that meet end to end become one line, so that they stay together on the way: 'corner' joins where only two meet, 'strand'
    // also goes through crossings, each line in the straightest direction, as a strand of a star pattern does. Only lines of the same
    // colour, thickness and style are joined.
    function mxJoin(lines, how) {
      if (how === 'none') return lines;
      const open = lines.filter(l => !l.closed && l.pts.length > 1), out = lines.filter(l => l.closed), cell = 0.05, spots = new Map(), ends = [];
      open.forEach((l, i) => [0, 1].forEach(side => {
        const n = l.pts.length, p = l.pts[side ? n - 1 : 0]; let j = 1, q;
        do { q = l.pts[side ? n - 1 - j : j]; j++; } while (j < n && Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.05);
        const cx = Math.round(p[0] / cell), cy = Math.round(p[1] / cell); let spot = null;
        for (let x = -1; x < 2 && !spot; x++) for (let y = -1; y < 2 && !spot; y++) spot = spots.get((cx + x) + ',' + (cy + y)) || null;
        if (!spot) { spot = []; spots.set(cx + ',' + cy, spot); }
        const end = { i, side, dir: Math.atan2(q[1] - p[1], q[0] - p[0]), look: [l.col, l.a, Math.round(l.w * 100), (l.dash || []).join()].join('|'), mate: null };
        ends.push(end); spot.push(end);
      }));
      spots.forEach(spot => {
        if (spot.length < 2 || spot.length > (how === 'strand' ? 60 : 2)) return;
        const pairs = [];
        spot.forEach((e, a) => { for (let b = a + 1; b < spot.length; b++) { const f = spot[b]; if (e.look !== f.look || e.i === f.i && spot.length > 2) continue; let bend = Math.abs(e.dir - f.dir) % TAU; if (bend > Math.PI) bend = TAU - bend; pairs.push([Math.round((Math.PI - bend) * 1e4), e, f]); } });
        pairs.sort((x, y) => x[0] - y[0]);
        pairs.forEach(([bend, e, f]) => { if (!e.mate && !f.mate && (spot.length === 2 || bend < 1.2e4)) { e.mate = f; f.mate = e; } });
      });
      const used = new Uint8Array(open.length), follow = (first, side) => {        // from the end that is not joined, or all the way round
        const pts = []; let i = first, from = side, round = false;
        for (;;) {
          used[i] = 1;
          const list = from ? open[i].pts.slice().reverse() : open[i].pts;
          list.forEach((p, n) => { if (n || !pts.length) pts.push(p); });
          const mate = ends[i * 2 + (from ? 0 : 1)].mate;
          if (!mate) break;
          if (used[mate.i]) { round = mate.i === first && mate.side === side; break; }
          i = mate.i; from = mate.side;
        }
        if (round && pts.length > 3) pts.pop();
        out.push(Object.assign({}, open[first], { pts, closed: round && pts.length > 2, kind: open[first].kind }));
      };
      open.forEach((l, i) => { if (!used[i]) { if (!ends[i * 2].mate) follow(i, 0); else if (!ends[i * 2 + 1].mate) follow(i, 1); } });
      open.forEach((l, i) => { if (!used[i]) follow(i, 0); });
      return out;
    }

    /* ---------------- by lines: who goes where ---------------- */
    // Partners for two lists of { line, kind, col, w }: [[i, j] ...]. The cheapest pairs first. Equal costs are settled by things that do
    // not change when the whole drawing turns, so that what is symmetrical stays symmetrical on the way.
    function mxPartners(from, to, reach) {
      const { sqrt, abs, round, hypot } = Math, HALF = Math.PI / 2, ENDLESS = Infinity;        // asked for millions of times
      const pairs = [], nA = from.length, nB = to.length, usedA = new Uint8Array(nA), usedB = new Uint8Array(nB), few = Math.min(nA, nB) <= 2, KEEP = 12, LIMIT = few ? ENDLESS : 1.2;
      // what is compared, as plain numbers: place, length, direction (9 = none), closed, kind, colour
      const nums = list => { const out = new Float64Array(list.length * 9); list.forEach((p, i) => { const l = p.line; let dir = l.dir == null ? 9 : l.dir % Math.PI; if (dir < 0) dir += Math.PI; out.set([l.x, l.y, 0.35 * Math.log(l.len + 1), dir, l.closed ? 1 : 0, p.kind === 'line' ? 1 : 0, p.col.r / 1500, p.col.g / 1500, p.col.b / 1500], i * 9); }); return out; };
      const A = nums(from), B = nums(to);
      // how unlike two lines are; anything above top is as good as endless
      const cost = (i, j, top) => {
        const a = i * 9, b = j * 9, dx = A[a] - B[b], dy = A[a + 1] - B[b + 1], gap = dx * dx + dy * dy;
        if (gap > reach * reach) return ENDLESS;
        let sum = sqrt(gap) / reach + abs(A[a + 2] - B[b + 2]);
        if (sum > top) return ENDLESS;
        if (A[a + 3] !== 9 && B[b + 3] !== 9) { let turn = abs(A[a + 3] - B[b + 3]); if (turn > HALF) turn = 2 * HALF - turn; sum += turn * 0.2; }
        if (A[a + 4] !== B[b + 4]) sum += 0.5; else if (A[a + 5] !== B[b + 5]) sum += 0.25;
        return round((sum + abs(A[a + 6] - B[b + 6]) + abs(A[a + 7] - B[b + 7]) + abs(A[a + 8] - B[b + 8])) * 1e4) / 1e4;
      };
      // which way round B lies from A, seen from the centre: the tie-breaker
      const side = (i, j) => { const a = i * 9, b = j * 9, ra = hypot(A[a], A[a + 1]), rb = hypot(B[b], B[b + 1]); return ra < 0.01 || rb < 0.01 ? 0 : round((A[a] * B[b + 1] - A[a + 1] * B[b]) / (ra * rb) * 1e4); };
      const put = (best, c, n) => { const full = best.length >= KEEP; if (full && c >= best[KEEP - 1][0]) return; let at = full ? KEEP - 1 : best.length; const item = [c, n]; while (at > 0 && best[at - 1][0] > c) { best[at] = best[at - 1]; at--; } best[at] = item; };
      const worst = best => (best.length >= KEEP ? best[KEEP - 1][0] : LIMIT);
      for (let turnNo = 0; turnNo < 6; turnNo++) {
        const list = [], seen = new Set(), freeB = [], near = []; for (let j = 0; j < nB; j++) if (!usedB[j]) { freeB.push(j); near[j] = []; }
        const add = (i, j, c) => { const key = i * nB + j; if (!seen.has(key)) { seen.add(key); list.push([c, side(i, j), i, j]); } };
        for (let i = 0; i < nA; i++) {
          if (usedA[i]) continue;
          const best = [];
          for (let n = 0; n < freeB.length; n++) {
            const j = freeB[n], top = Math.max(worst(best), worst(near[j])), c = cost(i, j, top);
            if (!(c <= LIMIT) || c === ENDLESS) continue;             // too unlike to be partners, unless there is hardly anything else
            put(best, c, j); put(near[j], c, i);
          }
          for (let n = 0; n < best.length; n++) add(i, best[n][1], best[n][0]);
        }
        freeB.forEach(j => near[j].forEach(([c, i]) => add(i, j, c)));
        if (!list.length) break;
        list.sort((p, q) => p[0] - q[0] || q[1] - p[1] || p[2] - q[2] || p[3] - q[3]);
        list.forEach(([, , i, j]) => { if (!usedA[i] && !usedB[j]) { usedA[i] = usedB[j] = 1; pairs.push([i, j]); } });
      }
      const rest = used => Array.from(used, (v, i) => (v ? -1 : i)).filter(i => i >= 0), left = rest(usedA), fresh = rest(usedB);
      // for each line without a partner the line of the other drawing that is most like it, or -1 when none is like it
      const like = (list, count, at) => list.map(n => { let best = 0.8, tie = -ENDLESS, hit = -1; for (let m = 0; m < count; m++) { const [i, j] = at(n, m), c = cost(i, j, best); if (c > best || A[i * 9 + 4] !== B[j * 9 + 4]) continue; const s = side(i, j); if (c < best || s > tie) { best = c; tie = s; hit = m; } } return hit; });
      return { pairs, left, fresh, leftLike: like(left, nB, (n, m) => [n, m]), freshLike: like(fresh, nA, (n, m) => [m, n]) };
    }

    function mxPlan(A, B, scale, P) {
      const key = JSON.stringify([A, B, scale, P.reach, P.join, I18N.menu]);
      return lyMem(MX.plans, key, 3, () => {
        const opsA = lyRecord(A, scale, null, true), opsB = lyRecord(B, scale, null, true), ra = mkRead(opsA, MK_TOL), rb = mkRead(opsB, MK_TOL);
        ra.lines = mxJoin(ra.lines, P.join); rb.lines = mxJoin(rb.lines, P.join);
        const words = ops => ops.filter(op => op.t === 'text' || op.t === 'img'), plan = { opsA, opsB, lines: [], areas: [], wordsA: words(opsA), wordsB: words(opsB), glide: 0, leave: 0, come: 0, tooMany: 0 };
        if (ra.lines.length * rb.lines.length > MX_MOST || ra.fills.length * rb.fills.length > MX_MOST) { plan.tooMany = Math.max(ra.lines.length + ra.fills.length, rb.lines.length + rb.fills.length); return plan; }
        const line = l => {
          let pts = l.pts, closed = l.closed;
          if (!closed && pts.length > 3 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.02) { closed = true; pts = pts.slice(0, -1); }
          return { line: mxLine(pts, closed), kind: l.kind === 'line' ? 'line' : 'curve', col: Object.assign(parseColour(l.col), { a: l.a }), w: l.w, dash: l.dash };
        };
        const right = (pts, sign) => (mkArea(pts) * sign < 0 ? pts.slice().reverse() : pts);     // outlines one way round, holes the other
        const area = f => ({ line: mxLine(right(f.pts, 1), true), holes: f.holes.map(pts => mxLine(right(pts, -1), true)), kind: 'area', col: Object.assign(parseColour(f.col), { a: f.a }) });
        const join = (from, to, out, holes) => {
          const M = mxPartners(from, to, P.reach), tests = M.pairs.length < 40 ? 240 : M.pairs.length < 400 ? 120 : 60, n = from.length || 1, m = to.length || 1;
          M.pairs.forEach(([i, j]) => {
            const item = Object.assign(mxPair(from[i].line, to[j].line, tests), { p: from[i], q: to[j], at: i / n, to: j / m });
            if (holes) { const H = from[i].holes, K = to[j].holes; item.holes = []; for (let h = 0; h < Math.max(H.length, K.length); h++) item.holes.push(H[h] && K[h] ? mxPair(H[h], K[h], tests) : mxAlone(H[h] || K[h], !K[h])); }
            out.push(item);
          });
          // the lines without a partner; near: the same line as a pair with the line most like it, to split off from it or melt into it
          const beside = (a, b) => Object.assign(mxPair(a.line, b.line, tests), { p: a, q: b });
          M.left.forEach((i, n1) => out.push({ gone: true, near: !holes && M.leftLike[n1] >= 0 ? beside(from[i], to[M.leftLike[n1]]) : null, line: from[i].line, holes: from[i].holes, closed: from[i].line.closed, p: from[i], q: from[i], at: i / n, to: i / n }));
          M.fresh.forEach((j, n1) => out.push({ fresh: true, near: !holes && M.freshLike[n1] >= 0 ? beside(from[M.freshLike[n1]], to[j]) : null, line: to[j].line, holes: to[j].holes, closed: to[j].line.closed, p: to[j], q: to[j], at: j / m, to: j / m }));
          return M;
        };
        const M = join(ra.lines.map(line), rb.lines.map(line), plan.lines, false);
        join(ra.fills.map(area), rb.fills.map(area), plan.areas, true);
        plan.glide = M.pairs.length; plan.leave = M.left.length; plan.come = M.fresh.length;
        plan.shapes = [ra.fills.length, rb.fills.length];
        return plan;
      });
    }
    // A hole that only one of the two has shrinks to its middle, or grows from it
    function mxAlone(line, leaves) { const mid = line.pts.map(() => [line.x, line.y]); return { a: leaves ? line.pts : mid, b: leaves ? mid : line.pts, closed: true }; }

    /* ---------------- by lines: the picture at t ---------------- */
    function mxBlend(plan, t, P) {
      const out = [], clear = (ops, k) => ops.forEach(op => { const o = Object.assign({}, op); if (o.s) o.s = Object.assign({}, op.s, { a: op.s.a * k }); if (o.t !== 'img' || k >= 0.5) out.push(o); });
      if (plan.tooMany) { clear(plan.opsA, 1 - t); clear(plan.opsB, t); return out; }
      const mid = (a, b) => a + (b - a) * t;
      const path = (pts, closed) => { const n = pts.length - (closed ? 1 : 0), d = []; for (let i = 0; i < n; i++) d.push([i ? 'L' : 'M', pts[i][0], pts[i][1]]); if (closed) d.push(['Z']); return d; };
      const both = item => path(item.a.map((p, i) => [mid(p[0], item.b[i][0]), mid(p[1], item.b[i][1])]), item.closed);
      const order = list => list.map((item, i) => [Math.round(mid(item.at, item.to) * 1e6), i, item]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(x => x[2]);
      const paint = item => { const p = item.p.col, q = item.q.col; return { r: mid(p.r, q.r), g: mid(p.g, q.g), b: mid(p.b, q.b), a: mid(p.a, q.a) }; };
      const draw = (item, fill) => {
        if (item.near && P.extra === 'split') item = Object.assign({}, item, item.near, { gone: false, fresh: false });
        const s = paint(item); let d, wide = 1;
        if (item.gone || item.fresh) {
          const k = item.gone ? 1 - t : t, L = item.line, size = P.extra === 'fade' ? 1 : k, X = p => [L.x + (p[0] - L.x) * size, L.y + (p[1] - L.y) * size];
          if (k <= 0.001) return;
          if (P.extra === 'fade') s.a *= k; else wide = Math.min(1, 3 * k);
          d = path(L.pts.map(X), item.closed);
          if (fill && item.holes) item.holes.forEach(H => { d = d.concat(path(H.pts.map(X), true)); });
        } else { d = both(item); if (fill) item.holes.forEach(H => { d = d.concat(both(H)); }); }
        if (d.length < 2) return;
        if (fill) out.push({ t: 'fill', d, s: Object.assign(s, { lw: 0, cap: 'round', join: 'round', dash: [] }) });
        else out.push({ t: 'stroke', d, s: Object.assign(s, { lw: mid(item.p.w, item.q.w) * wide, cap: 'round', join: 'round', dash: (t < 0.5 ? item.p.dash : item.q.dash) || [] }) });
      };
      if (P.areas === 'glide') order(plan.areas).forEach(item => draw(item, true));
      else if (P.areas === 'fade') { clear(plan.opsA.filter(op => op.t === 'fill' || op.t === 'clip' || op.t === 'save' || op.t === 'restore'), 1 - t); clear(plan.opsB.filter(op => op.t === 'fill' || op.t === 'clip' || op.t === 'save' || op.t === 'restore'), t); }
      order(plan.lines).forEach(item => draw(item, false));
      clear(plan.wordsA, 1 - t); clear(plan.wordsB, t);
      return out;
    }

    /* ---------------- the effect ---------------- */
    const mxEnd = list => (Array.isArray(list) && list[0] && typeof list[0] === 'object' ? list[0] : null);
    // The two drawings: one that is not chosen is the drawing on the screen. null when none is chosen
    function mxEnds(P) { const a = mxEnd(P.a), b = mxEnd(P.b), here = !a || !b ? lyTake() : null; return a || b ? { A: a || here, B: b || here } : null; }
    // Which way it goes: { way: 'settings' | 'lines' | 'fade' | 'none' | 'same', ... }
    function mxWay(P, E, scale) {
      if (!E) return { way: 'none' };
      if (!lyKnown(E.A) || !lyKnown(E.B)) return { way: 'unknown' };
      if (JSON.stringify(E.A) === JSON.stringify(E.B)) return { way: 'same' };
      const S = mxBetween(E.A, E.B, 0.5);
      if (S && S.nums && P.how === 'auto') return { way: 'settings', nums: S.nums, jumps: S.jumps };
      const plan = mxPlan(E.A, E.B, scale, P);
      return { way: plan.tooMany ? 'fade' : 'lines', plan, only: !!S };
    }
    function mxRun(ops, P, info) {
      lyStep(info.last);
      if (!info.last) return ops;
      const E = mxEnds(P), scale = info.scale || state.pxPerMM, W = mxWay(P, E, scale), t = lyNum(P.t, 50, 0, 100) / 100;
      MX.scale = scale;
      if (W.way === 'none' || W.way === 'unknown') return ops;
      if (W.way === 'same') return lyRecord(E.A, scale);
      if (W.way === 'settings') return t <= 0 ? lyRecord(E.A, scale) : t >= 1 ? lyRecord(E.B, scale) : lyRecord(mxBetween(E.A, E.B, t).d, scale, null, false, true);
      return t <= 0 ? W.plan.opsA : t >= 1 ? W.plan.opsB : mxBlend(W.plan, t, P);
    }

    fxStage({
      id: 'mix', name: 'Mix two designs', order: 10,
      tip: 'Shows a drawing between two others, from A to B. It takes the place of the drawing on the screen, at its last step.',
      params: [
        gR('t', 'From A to B (%)', 50, 0, 100, 1, { tip: '0 is drawing A, 100 is drawing B, and everything between them is on the way from one to the other.' }),
        gS('how', 'How to get from A to B', 'auto', [['auto', 'By settings where that is possible'], ['lines', 'Always by moving lines']], { tip: 'Two drawings of the same kind can go by their settings: a real in-between. Other pairs go line by line, which is only a blend.' }),
        gS('join', 'What travels as one line', 'corner', [['corner', 'Lines joined at a corner'], ['strand', 'Whole strands, through crossings'], ['none', 'Every short line by itself']], { adv: true, tip: 'Only when lines move. What is joined stays joined on the way. Strands suit tilings; corners suit rosettes and most other drawings.' }),
        gR('reach', 'How far a line may travel (mm)', 30, 2, 150, 1, { adv: true, tip: 'Only when lines move. A line without a partner within this distance shrinks away or grows instead.' }),
        gS('extra', 'Lines without a partner', 'split', [['split', 'Split off and melt together'], ['grow', 'Shrink and grow'], ['fade', 'Fade out and in']], { adv: true, tip: 'Only when lines move. Lines that one drawing has more split off from a line like them, shrink and grow, or fade. Without a line like them they shrink and grow.' }),
        gS('areas', 'Coloured areas on the way', 'glide', [['glide', 'Change their shape'], ['fade', 'Fade from one to the other'], ['none', 'Leave them out']], { adv: true, tip: 'Only when lines move. Coloured areas get partners as lines do; they may not follow the lines exactly.' }),
        gD('a', []), gD('b', [])
      ],
      run: mxRun, panel: mxPanel
    });

    /* ---------------- the panel ---------------- */
    // In plain words what the mix is: a true drawing in between, or a blend of lines
    function mxWords() {
      const P = fxParams('mix'), E = mxEnds(P);
      if (P.on && !LY.step) return LY_WAIT;
      if (!E) return 'Choose this drawing as A or as B, then open another drawing and move the slider. Until then nothing changes.';
      let W;
      try { W = mxWay(P, E, MX.scale || state.pxPerMM); } catch (e) { console.error('mix', e); return 'These two drawings could not be mixed.'; }
      if (W.way === 'unknown') return 'One of the two drawings does not exist in this version.';
      if (W.way === 'same') return 'A and B are the same drawing now. Open another drawing, or change its settings.';
      if (W.way === 'settings') return W.jumps ? TX('A real in-between: both are the same kind of drawing. Numbers that go from A to B: {1}. Choices that change half-way: {2}. Numbers move in the steps of their own sliders.', W.nums, W.jumps) : TX('A real in-between: both are the same kind of drawing. Numbers that go from A to B: {1}. They move in the steps of their own sliders.', W.nums);
      if (W.way === 'fade') return TX('A fade only: with up to {1} lines and areas there are too many to give each a partner, so A fades out while B fades in.', W.plan.tooMany);
      return TX('A blend of lines, not a construction: only at 0 and at 100 is it a true drawing. Lines that glide: {1}, that go: {2}, that come: {3}. Woven bands show as single lines.', W.plan.glide, W.plan.leave, W.plan.come);
    }
    function mxTake(which) {
      if (which === 'a') fxSet('mix', { a: [lyTake()], on: true }); else fxSet('mix', { b: [lyTake()], on: true });
      showToast(which === 'a' ? 'This drawing is A now.' : 'This drawing is B now.');
    }
    function mxPanel(body) {
      lyOneBox(body);
      lyStyle();
      const box = lyEl('div', 'lyr-box'); body.insertBefore(box, body.firstChild ? body.firstChild.nextSibling : null);
      const row = (which, letter, take, takeTip) => {
        const part = lyEl('div', ''), name = lyEl('div', ''), acts = lyEl('div', 'lyr-row'), sign = lyEl('strong', '', letter + ': '), what = lyEl('span', '');
        name.append(sign, what); name.style.overflowWrap = 'anywhere';
        const open = lyButton('', 'Open it', 'Puts this drawing on the screen, to change it. Then choose it again as A or B.', () => { const d = mxEnd(fxParams('mix')[which]); if (!d) return; if (!lyKnown(d)) { showToast('This version cannot open that drawing.'); return; } fxSet('mix', { [which]: [] }); if (lyOpen(d)) showToast('It is the drawing on the screen again, and the mix follows your changes.'); });
        const free = lyButton('', 'Let it go', 'From now on the drawing on the screen takes this place, and the mix follows it.', () => fxSet('mix', { [which]: [] }));
        acts.append(lyButton('', take, takeTip, () => mxTake(which)), open, free);
        part.append(name, acts); box.append(part);
        return () => { const d = mxEnd(fxParams('mix')[which]); what.textContent = d ? lyName(d) : 'the drawing on the screen'; open.disabled = free.disabled = !d; };
      };
      const showA = row('a', 'A', 'Use this drawing as A', 'Keeps the drawing on the screen, with its settings, as the start of the mix.');
      const showB = row('b', 'B', 'Use this drawing as B', 'Keeps the drawing on the screen, with its settings, as the end of the mix.');
      const tools = lyEl('div', 'lyr-row');
      tools.append(
        lyButton('', 'Swap A and B', 'The start becomes the end, and the end becomes the start.', () => { const P = fxParams('mix'); fxSet('mix', { a: P.b, b: P.a }); }),
        lyButton('', 'Print the stages…', 'A page with 5 or 7 drawings on the way from A to B, as a PDF.', mxStrip)
      );
      const say = lyEl('p', 'lyr-say'), here = lyEl('p', 'lyr-say'), foot = lyEl('div', 'lyr-box'), note = lyEl('p', 'lyr-note'); note.hidden = true;
      box.append(tools); foot.append(say, here, note); body.appendChild(foot);
      const linkNote = lyLinkNote(note, 'mix');
      let timer = 0;
      const words = () => { const text = state.fx.mix.on || mxEnd(state.fx.mix.a) || mxEnd(state.fx.mix.b) ? mxWords() : 'Keep one drawing as A and another as B, and the slider goes from the one to the other.'; if (say.textContent !== text) say.textContent = text; };
      const show = () => {
        showA(); showB();
        const P = fxParams('mix'), hid = P.on && mxEnd(P.a) && mxEnd(P.b);
        here.textContent = hid ? 'The mix stands in place of the drawing that you have open. Switch the effect off to see that drawing.' : ''; here.hidden = !hid;
        clearTimeout(timer); timer = setTimeout(words, 120);       // counting the partners can take a moment: not at every step of the slider
        linkNote();
      };
      MX.paint = show;
      FX.sync.push(show); body.addEventListener('change', show);
      I18N.onChange(() => { say.textContent = ''; show(); });
      // while A or B is the drawing on the screen, whatever changes that drawing changes the words
      ['input', 'click', 'change'].forEach(kind => document.addEventListener(kind, () => { if (state.fx.mix.on && !(mxEnd(state.fx.mix.a) && mxEnd(state.fx.mix.b))) { clearTimeout(timer); timer = setTimeout(words, 250); } }));
      show();
    }

    /* ---------------- the strip of stages ---------------- */
    // The drawings from A to B with everything else that is switched on: [{ part (0..1), ops }] and the box round all of them, in mm
    function mxStages(count) {
      const keep = state.fx, list = [], box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      try {
        for (let i = 0; i < count; i++) {
          const part = i / (count - 1);
          state.fx = Object.assign({}, keep, { mix: Object.assign({}, keep.mix, { on: true, t: Math.round(part * 1000) / 10 }) });
          const cap = makeCapture({ strapwork: true });
          if (!cap) return null;
          list.push({ part, ops: cap.ops });
          box.x0 = Math.min(box.x0, cap.box.x0); box.y0 = Math.min(box.y0, cap.box.y0); box.x1 = Math.max(box.x1, cap.box.x1); box.y1 = Math.max(box.y1, cap.box.y1);
        }
      } finally { state.fx = keep; }
      return box.x1 > box.x0 && box.y1 > box.y0 ? { list, box } : null;
    }
    // The page on a recorder. way: 'row' one row on a page on its side; 'large' as large as the page allows
    function mxPage(S, paper, way, names) {
      const ppm = state.pxPerMM, n = S.list.length, wide = S.box.x1 - S.box.x0, high = S.box.y1 - S.box.y0, mg = 12, head = 13, foot = 7, word = 6, gap = 5;
      // try both ways of holding the page, and every number of columns
      let best = null;
      [[Math.max(paper.w, paper.h), Math.min(paper.w, paper.h)], [Math.min(paper.w, paper.h), Math.max(paper.w, paper.h)]].forEach(([W, H], turned) => {
        if (way === 'row' && turned) return;
        for (let cols = way === 'row' ? n : 1; cols <= n; cols++) {
          const rows = Math.ceil(n / cols), k = Math.min((W - 2 * mg - gap * (cols - 1)) / cols / wide, ((H - 2 * mg - head - foot - gap * (rows - 1)) / rows - word) / high);
          if (!best || k > best.k + 1e-9) best = { W, H, cols, rows, k };
        }
      });
      const { W, H, cols, rows, k } = best, rec = new VectorRecorder(), cw = wide * k, ch = high * k + word;
      const put = (text, x, y, size, look, align) => { rec.fillStyle = '#241f1c'; rec.textAlign = align || 'center'; rec.textBaseline = 'alphabetic'; rec.font = (look ? look + ' ' : '') + `${size * ppm}px Georgia`; rec.fillText(text, x * ppm, y * ppm); };
      const fit = (text, size, room) => { rec.font = `${size * ppm}px Georgia`; return Math.min(size, size * room * ppm / Math.max(1, rec.measureText(text).width)); };
      const title = TX('From {1} to {2}', names[0], names[1]);
      put(title, W / 2, mg + 5, fit(title, 5, (W - 2 * mg) * 0.92), 'bold');
      put(names[2], W / 2, mg + 10, fit(names[2], 2.8, W - 2 * mg), 'italic');
      const top = mg + head, free = H - top - mg - foot, high1 = rows * ch + (rows - 1) * gap, y0 = top + (free - high1) / 2;
      S.list.forEach((stage, i) => {
        const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), x0 = (W - inRow * cw - (inRow - 1) * gap) / 2 + (i % cols) * (cw + gap), y = y0 + row * (ch + gap);
        makeReplay(stage.ops, rec, k * ppm, (x0 - S.box.x0 * k) * ppm, (y - S.box.y0 * k) * ppm);
        put(TX('{1}%', Math.round(stage.part * 1000) / 10), x0 + cw / 2, y + high * k + 4.6, 3.2, '');
      });
      put("Guy's Atelier", W / 2, H - mg + 2, 2.4, '');
      return { rec, wPx: W * ppm, hPx: H * ppm, W, H, k };
    }
    function mxStrip() {
      const P = fxParams('mix'), E = mxEnds(P), W = E ? mxWay(P, E, MX.scale || state.pxPerMM) : { way: 'none' };
      if (!E || W.way === 'same' || W.way === 'unknown' || W.way === 'none') { showToast('Choose two different drawings as A and B first.'); return; }
      const names = [lyName(E.A), lyName(E.B), W.way === 'settings' ? 'Real in-betweens: the settings go from the first to the last.' : W.way === 'fade' ? 'The first drawing fades into the last.' : 'The lines move from the first drawing to the last. Only the first and the last are true constructions.'];
      atelierDialog('Print the stages from A to B', (body, close) => {
        body.innerHTML = `<div class="flex flex-wrap gap-4"><div><div class="text-xs uppercase tracking-wider text-amber-300 mb-1">Drawings</div>${radioRow('mx-count', [['5', '5'], ['7', '7']], '5')}</div>
          <div><div class="text-xs uppercase tracking-wider text-amber-300 mb-1">How to fill the page</div>${radioRow('mx-way', [['row', 'A strip in one row'], ['large', 'As large as the page allows']], 'row')}</div>
          <div><div class="text-xs uppercase tracking-wider text-amber-300 mb-1">Paper</div>${radioRow('mx-paper', [['a4', 'A4'], ['letter', 'US Letter']], defaultPaper())}</div></div>
          <p class="text-amber-100/85">Every other effect that is switched on, layers too, shows in each of the drawings.</p>
          <canvas style="display:block;width:100%;border-radius:6px;background:#fff" role="img" aria-label="The page with the stages"></canvas>
          <p class="text-xs text-amber-200" id="mx-say" role="status"></p>
          <div class="flex justify-end"><button type="button" class="brass-btn px-3 py-1.5 rounded text-xs font-mono-tech" id="mx-go">Save PDF</button></div>`;
        const pick = name => body.querySelector(`input[name="${name}"]:checked`).value, cv = body.querySelector('canvas'), say = body.querySelector('#mx-say'), go = body.querySelector('#mx-go');
        const made = {}; let page = null;
        const paint = () => {
          const n = +pick('mx-count'), S = made[n] || (made[n] = mxStages(n));
          if (!S) { say.textContent = 'These drawings could not be put on a page.'; go.disabled = true; return; }
          page = mxPage(S, PAPERS[pick('mx-paper')] || PAPERS.a4, pick('mx-way'), names);
          const px = 1400 / Math.max(page.wPx, page.hPx); cv.width = Math.round(page.wPx * px); cv.height = Math.round(page.hPx * px);
          const c = cv.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, cv.width, cv.height);
          makeReplay(page.rec.ops, c, px, 0, 0);
          say.textContent = TX('Each drawing is {1} mm wide on the paper.', Math.round((S.box.x1 - S.box.x0) * page.k)); go.disabled = false;
        };
        const later = () => { say.textContent = 'Working…'; go.disabled = true; setTimeout(() => { if (!body.isConnected) return; try { paint(); } catch (e) { console.error('mix', e); say.textContent = 'These drawings could not be put on a page.'; } }, 30); };
        body.addEventListener('change', later);
        go.addEventListener('click', async () => {
          try { localStorage.setItem('atelier-paper-size', pick('mx-paper')); } catch (e) { /* storage may be blocked */ }
          try { await savePagesPDF([page], { title: TX('From {1} to {2}', names[0], names[1]), subtitle: '', params: '', stamp: new Date().toLocaleString() }, ['mix', pick('mx-count'), 'stages', pick('mx-paper'), slugTime()].join('-') + '.pdf'); close(); showToast('Saved the stages as a PDF.'); }
          catch (e) { console.error('mix', e); say.textContent = 'The PDF could not be saved.'; }
        });
        later();
      }, 56);
    }
