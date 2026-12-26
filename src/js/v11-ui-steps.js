    /**
     * ============================================================================
     * V11 HOW TO DRAW THIS (idea 25): a tab of the dialog Make real things
     * A lesson worked out from the finished drawing itself: how to draw it by hand with ruler, compass and protractor, with measurements.
     *
     * 1. The parts      stpParts(cap) reads the lines of the recording as straight lines, circles, arcs and curves. Lines that run on
     *                   straight through a crossing become one line, and arcs of one circle are joined. A drawing made of filled
     *                   shapes only gives their outlines.
     * 2. The symmetry   stpSymmetry(parts) finds the middle, how often the drawing fits on itself in one turn (2 to 36) and whether it
     *                   is mirrored, by turning the parts and looking whether they land on each other.
     * 3. The families   stpFamilies: parts that the symmetry carries into each other are drawn in one step, from one of them.
     * 4. The plan       stpPlan(cap, P): frame, division lines, circles, families (joined until there are few enough steps), ink, colour.
     *                   A step is { title, say, points, fresh }: say is a list of sentences { s, args } that stpSay translates.
     * 5. The pictures   stpPaint draws one step, for the preview and for the page. stpPages makes the pages of the PDF.
     * Everything is in mm of the drawing on screen, y down; plan.k turns that into mm on the paper of the person who draws.
     * Names that start with stp are for this file only.
     * ============================================================================
     */
    const STP_TOL = 0.12;         // mm: how exactly two parts must lie on each other to count as the same
    const STP_MOST = 9000;        // more parts than this are refused: no lesson for the hand
    const STP_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    /* ======================== 1. The parts ======================== */
    const stpRad = p => Math.hypot(p[0], p[1]);
    const stpGap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    function stpGrid(cell) {
      const map = new Map(), key = (i, j) => i * 1000003 + j;
      return {
        put(p, val) { const at = key(Math.round(p[0] / cell), Math.round(p[1] / cell)), list = map.get(at); if (list) list.push(val); else map.set(at, [val]); },
        near(p, fn) { const i = Math.round(p[0] / cell), j = Math.round(p[1] / cell); for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const list = map.get(key(i + di, j + dj)); if (list) for (const val of list) { const got = fn(val); if (got) return got; } } return null; }
      };
    }
    const stpArcAt = (e, a) => [e.c[0] + e.r * Math.cos(a), e.c[1] + e.r * Math.sin(a)];
    // One straight line from pieces that follow each other without a bend
    function stpStraight(segs) {
      const nodes = [], grid = stpGrid(0.1), seen = new Set(), list = [];
      const node = p => { let n = grid.near(p, i => (stpGap(nodes[i].p, p) < 0.06 ? i + 1 : 0)); if (!n) { nodes.push({ p, at: [] }); n = nodes.length; grid.put(p, n - 1); } return n - 1; };
      segs.forEach(s => {
        const a = node(s.a), b = node(s.b), key = (a < b ? a + ' ' + b : b + ' ' + a); if (a === b || seen.has(key)) return; seen.add(key);
        const len = stpGap(nodes[a].p, nodes[b].p), one = { a, b, len, col: s.col, u: [(nodes[b].p[0] - nodes[a].p[0]) / len, (nodes[b].p[1] - nodes[a].p[1]) / len], next: {} };
        nodes[a].at.push(one); nodes[b].at.push(one); list.push(one);
      });
      // at every meeting point the pieces that go straight on belong together, the straightest first
      nodes.forEach((nd, n) => {
        const pairs = [];
        for (let i = 0; i < nd.at.length; i++) for (let j = i + 1; j < nd.at.length; j++) {
          const p = nd.at[i], q = nd.at[j]; if (p.col !== q.col) continue;
          const sp = p.a === n ? 1 : -1, sq = q.a === n ? 1 : -1, cx = sp * p.u[0], cy = sp * p.u[1], dx = -sq * q.u[0], dy = -sq * q.u[1], bend = Math.abs(Math.atan2(cx * dy - cy * dx, cx * dx + cy * dy));
          if (bend < Math.min(3 * DEG, Math.max(0.35 * DEG, 0.05 / Math.min(p.len, q.len)))) pairs.push([bend, p, q]);
        }
        pairs.sort((one, two) => one[0] - two[0]).forEach(([, p, q]) => { if (p.next[n] || q.next[n]) return; p.next[n] = q; q.next[n] = p; });
      });
      const out = [], used = new Set();
      const run = first => {
        const chain = [first]; used.add(first);
        let ends = [first.a, first.b];
        [0, 1].forEach(side => { let now = first, at = ends[side]; for (;;) { const nx = now.next[at]; if (!nx || used.has(nx)) break; used.add(nx); at = nx.a === at ? nx.b : nx.a; if (side) chain.push(nx); else chain.unshift(nx); now = nx; } ends[side] = at; });
        const a = nodes[ends[0]].p, b = nodes[ends[1]].p, bent = ends[0] === ends[1] || chain.some(o => [o.a, o.b].some(n => mkSegDist(nodes[n].p[0], nodes[n].p[1], a[0], a[1], b[0], b[1]) > 0.08));
        if (bent) chain.forEach(o => out.push({ t: 'line', a: nodes[o.a].p, b: nodes[o.b].p, col: o.col })); else out.push({ t: 'line', a, b, col: first.col });
      };
      list.sort((one, two) => two.len - one.len).forEach(one => { if (!used.has(one)) run(one); });
      return out;
    }
    // Many short lines one after the other that bend only a little were meant as a curve
    function stpBends(lines) {
      const grid = stpGrid(0.1), nodes = [], ends = lines.map(l => [l.a, l.b].map(p => { let n = grid.near(p, i => (stpGap(nodes[i].p, p) < 0.06 ? i + 1 : 0)); if (!n) { nodes.push({ p, at: [] }); n = nodes.length; grid.put(p, n - 1); } return n - 1; }));
      ends.forEach(([a, b], i) => { nodes[a].at.push(i); nodes[b].at.push(i); });
      const small = i => stpGap(lines[i].a, lines[i].b) < 8, soft = nodes.map((nd, n) => {
        if (nd.at.length !== 2 || nd.at[0] === nd.at[1] || !nd.at.every(small) || lines[nd.at[0]].col !== lines[nd.at[1]].col) return false;
        const [p, q] = nd.at.map(i => nodes[ends[i][0] === n ? ends[i][1] : ends[i][0]].p), ux = nd.p[0] - p[0], uy = nd.p[1] - p[1], vx = q[0] - nd.p[0], vy = q[1] - nd.p[1];
        return Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) < 22 * DEG;
      });
      const used = new Array(lines.length).fill(false), out = [];
      lines.forEach((l, i) => {
        if (used[i]) return; used[i] = true;
        const chain = [ends[i][0], ends[i][1]]; let closed = false;
        [1, 0].forEach(side => { for (;;) { const n = side ? chain[chain.length - 1] : chain[0]; if (!soft[n] || closed) return; const nx = nodes[n].at.find(j => !used[j]); if (nx == null) { closed = chain.length > 3 && chain[0] === chain[chain.length - 1]; return; } used[nx] = true; const to = ends[nx][0] === n ? ends[nx][1] : ends[nx][0]; if (side) chain.push(to); else chain.unshift(to); } });
        if (chain.length < 6) for (let j = 1; j < chain.length; j++) out.push({ t: 'line', a: nodes[chain[j - 1]].p, b: nodes[chain[j]].p, col: l.col });
        else { if (chain[0] === chain[chain.length - 1]) { closed = true; chain.pop(); } out.push({ t: 'curve', pts: chain.map(n => nodes[n].p), closed, col: l.col }); }
      });
      return out;
    }
    function stpParts(cap) {
      let lines = cap.lines;
      if (!lines.length) lines = mkRead(cap.ops.map(op => (op.t === 'fill' ? { t: 'stroke', d: op.d, s: Object.assign({}, op.s, { lw: 0.3, dash: [], cap: 'round', join: 'round' }) } : op)), MK_TOL).lines;
      const segs = [], rings = [], ringAt = new Map(), out = [];
      lines.forEach(l => {
        if (l.kind === 'arc' && l.arc && l.arc.r > 0.05) {
          const a = l.arc, a0 = Math.min(a.a0, a.a1), a1 = Math.max(a.a0, a.a1), mark = v => Math.round(v * 5), i = mark(a.cx), j = mark(a.cy), m = mark(a.r); let ring = null;
          for (let d = 0; d < 27 && !ring; d++) ring = (ringAt.get([i + d % 3 - 1, j + Math.floor(d / 3) % 3 - 1, m + Math.floor(d / 9) - 1].join(' ')) || []).find(o => stpGap(o.c, [a.cx, a.cy]) < 0.06 && Math.abs(o.r - a.r) < 0.06);
          if (!ring) { ring = { c: [a.cx, a.cy], r: a.r, col: l.col, list: [] }; rings.push(ring); const key = [i, j, m].join(' '); if (!ringAt.has(key)) ringAt.set(key, []); ringAt.get(key).push(ring); }
          ring.list.push([a0, l.closed ? a0 + TAU : a1]);
        } else if (l.kind === 'curve') { const back = !l.closed && l.pts.length > 8 && stpGap(l.pts[0], l.pts[l.pts.length - 1]) < 0.08; out.push({ t: 'curve', pts: back ? l.pts.slice(0, -1) : l.pts, closed: !!l.closed || back, col: l.col }); }
        else for (let i = 0; i + (l.closed ? 0 : 1) < l.pts.length; i++) { const a = l.pts[i], b = l.pts[(i + 1) % l.pts.length]; if (stpGap(a, b) > 0.02) segs.push({ a, b, col: l.col }); }
      });
      rings.forEach(o => {
        // the arcs of one circle, joined where they touch
        const list = []; o.list.forEach(([a0, a1]) => { if (a1 - a0 > TAU - 0.01) { list.push([0, TAU]); return; } const from = ((a0 % TAU) + TAU) % TAU, to = from + a1 - a0; if (to > TAU) list.push([from, TAU], [0, to - TAU]); else list.push([from, to]); });
        list.sort((one, two) => one[0] - two[0]); const slack = 0.06 / o.r, runs = []; list.forEach(s => { const top = runs[runs.length - 1]; if (top && s[0] <= top[1] + slack) top[1] = Math.max(top[1], s[1]); else runs.push(s.slice()); });
        if (runs.length > 1 && runs[0][0] < slack && runs[runs.length - 1][1] > TAU - slack) { runs[0][0] = runs.pop()[0] - TAU; }
        runs.forEach(s => { if (s[1] - s[0] > TAU - 2 * slack) out.push({ t: 'circle', c: o.c, r: o.r, col: o.col }); else if ((s[1] - s[0]) * o.r > 0.1) out.push({ t: 'arc', c: o.c, r: o.r, a0: s[0], a1: s[1], col: o.col }); });
      });
      if (segs.length <= MK_MAX_SEGS) stpBends(stpStraight(segs)).forEach(l => out.push(l)); else return { tooMany: true, count: segs.length };
      if (out.length > STP_MOST) return { tooMany: true, count: out.length };
      out.forEach(stpMeasure);
      return out;
    }
    // The length of a part, and its middle: the point by which it is found again
    function stpMeasure(e) {
      if (e.t === 'line') { e.len = stpGap(e.a, e.b); e.mid = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; e.weigh = e.mid; }
      else if (e.t === 'circle') { e.len = TAU * e.r; e.mid = e.weigh = e.c; }
      else if (e.t === 'arc') {
        const half = (e.a1 - e.a0) / 2, m = (e.a0 + e.a1) / 2; e.len = 2 * half * e.r; e.mid = stpArcAt(e, m); e.a = stpArcAt(e, e.a0); e.b = stpArcAt(e, e.a1);
        const far = e.r * Math.sin(half) / half; e.weigh = [e.c[0] + far * Math.cos(m), e.c[1] + far * Math.sin(m)];
      } else {
        let len = 0, x = 0, y = 0; const n = e.pts.length; e.at = [0];
        for (let i = 1; i < n + (e.closed ? 1 : 0); i++) { const p = e.pts[i - 1], q = e.pts[i % n], d = stpGap(p, q); len += d; e.at.push(len); x += d * (p[0] + q[0]) / 2; y += d * (p[1] + q[1]) / 2; }
        e.len = len; e.mid = e.weigh = len > 0 ? [x / len, y / len] : e.pts[0]; e.a = e.pts[0]; e.b = e.closed ? e.pts[0] : e.pts[n - 1];
      }
      return e;
    }
    // The point of a curve at a length from its start
    function stpAlong(e, s) {
      if (e.closed) s = ((s % e.len) + e.len) % e.len; else s = Math.max(0, Math.min(e.len, s));
      let lo = 0, hi = e.at.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (e.at[m] <= s) lo = m; else hi = m; }
      const p = e.pts[lo % e.pts.length], q = e.pts[hi % e.pts.length], d = e.at[hi] - e.at[lo], t = d > 0 ? (s - e.at[lo]) / d : 0;
      return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    }
    // Points spread over a part, for comparing
    function stpDots(e, n) {
      if (e.t === 'line') return Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; return [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t]; });
      if (e.t === 'curve') return Array.from({ length: n }, (_, i) => stpAlong(e, e.len * (i + 0.5) / n));
      const from = e.t === 'circle' ? 0 : e.a0, all = e.t === 'circle' ? TAU : e.a1 - e.a0; return Array.from({ length: n }, (_, i) => stpArcAt(e, from + all * (i + 0.5) / n));
    }

    /* ======================== 2. The symmetry ======================== */
    // A move about the middle C: turned by ang, mirrored first when axis is a number (the direction of the mirror line)
    function stpMove(C, ang, axis) {
      const co = Math.cos(ang), si = Math.sin(ang), c2 = axis == null ? 1 : Math.cos(2 * axis), s2 = axis == null ? 0 : Math.sin(2 * axis);
      return p => { let x = p[0] - C[0], y = p[1] - C[1]; if (axis != null) [x, y] = [x * c2 + y * s2, x * s2 - y * c2]; return [C[0] + x * co - y * si, C[1] + x * si + y * co]; };
    }
    function stpSymmetry(parts) {
      let sum = 0, x = 0, y = 0; parts.forEach(e => { sum += e.len; x += e.len * e.weigh[0]; y += e.len * e.weigh[1]; });
      let C = sum > 0 ? [x / sum, y / sum] : [0, 0]; if (stpRad(C) < 0.2) C = [0, 0];
      // everything as short pieces in a grid, to ask whether a point lies on some line
      const cell = Math.max(0.6, sum / 60000), grid = stpGrid(cell);
      parts.forEach(e => {
        const put = (p, q) => { const n = Math.max(1, Math.ceil(stpGap(p, q) / cell)); for (let i = 0; i < n; i++) { const a = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n], b = [p[0] + (q[0] - p[0]) * (i + 1) / n, p[1] + (q[1] - p[1]) * (i + 1) / n]; grid.put([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [a, b]); } };
        if (e.t === 'line') put(e.a, e.b); else if (e.t === 'curve') e.pts.forEach((p, i) => { const q = e.pts[i + 1] || (e.closed ? e.pts[0] : null); if (q) put(p, q); });
        else { const list = mkArcPts({ cx: e.c[0], cy: e.c[1], r: e.r, a0: e.t === 'arc' ? e.a0 : 0, a1: e.t === 'arc' ? e.a1 : TAU }, 0.01).pts; list.forEach((p, i) => { const q = list[i + 1] || (e.t === 'circle' ? list[0] : null); if (q) put(p, q); }); }
      });
      const covered = p => !!grid.near(p, ([a, b]) => mkSegDist(p[0], p[1], a[0], a[1], b[0], b[1]) < STP_TOL);
      const each = Math.max(0.4, sum / 1500), dots = []; parts.forEach(e => stpDots(e, Math.max(1, Math.round(e.len / each))).forEach(p => dots.push(p)));
      // mixed, so that a wrong guess is given up early; always in the same order
      const rng = makeRng(7); for (let i = dots.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [dots[i], dots[j]] = [dots[j], dots[i]]; }
      const allowed = dots.length * 0.012, fits = move => { let miss = 0; for (const p of dots) if (!covered(move(p)) && ++miss > allowed) return false; return true; };
      const round = parts.every(e => e.t === 'circle' && stpGap(e.c, C) < STP_TOL);
      let n = 1; if (!round) for (let k = 36; k >= 2; k--) if (fits(stpMove(C, TAU / k))) { n = k; break; }
      // mirror lines: between the marked points of one distance, the fewest first
      let axis = null; const marks = [];
      const mark = p => { const r = stpGap(p, C); if (r > 0.5) marks.push({ r, a: Math.atan2(p[1] - C[1], p[0] - C[0]) }); };
      parts.forEach(e => { if (e.t === 'circle') mark(e.c); else { mark(e.mid); if (e.t !== 'curve' || !e.closed) { mark(e.a); mark(e.b); } } if (e.t === 'curve') stpTips(e, C).forEach(mark); });
      marks.sort((one, two) => one.r - two.r); const sets = []; marks.forEach(m => { const top = sets[sets.length - 1]; if (top && m.r - top[top.length - 1].r < 0.03 && m.r - top[0].r < 0.1) top.push(m); else sets.push([m]); });
      const set = sets.filter(s => s.length >= n).sort((one, two) => one.length - two.length || two[0].r - one[0].r)[0];
      if (!round && set) for (const m of set.slice(0, 160)) { const a = (set[0].a + m.a) / 2; for (const add of [0, Math.PI / 2]) if (axis == null && fits(stpMove(C, 0, a + add))) axis = a + add; if (axis != null) break; }
      return { C, n, axis, round };
    }
    // Where a curve is farthest from the middle or nearest to it
    function stpTips(e, C) {
      const out = [], n = e.pts.length; if (n > 4000) return out;
      for (let i = 0; i < n; i++) { if (!e.closed && (!i || i === n - 1)) continue; const p = stpGap(e.pts[(i + n - 1) % n], C), q = stpGap(e.pts[i], C), r = stpGap(e.pts[(i + 1) % n], C); if ((q > p && q >= r) || (q < p && q <= r)) out.push(e.pts[i]); }
      return out;
    }

    /* ======================== 3. The families ======================== */
    function stpFamilies(parts, sym) {
      const moves = []; for (let k = 0; k < sym.n; k++) { moves.push(stpMove(sym.C, TAU * k / sym.n)); if (sym.axis != null) moves.push(stpMove(sym.C, TAU * k / sym.n, sym.axis)); }
      const grid = stpGrid(0.4), out = []; parts.forEach((e, i) => grid.put(e.mid, i));
      const near = (p, q) => stpGap(p, q) < 0.25, home = new Array(parts.length).fill(-1);
      const same = (e, o, move) => {
        if (o.t !== e.t || Math.abs(o.len - e.len) > 0.3 + e.len * 0.01) return false;
        if (e.t === 'circle') return Math.abs(o.r - e.r) < 0.15;
        if (e.t !== 'curve') { const a = move(e.a), b = move(e.b); return (near(a, o.a) && near(b, o.b)) || (near(a, o.b) && near(b, o.a)); }
        return stpDots(e, 5).every(p => { const q = move(p); let ok = false; for (let i = 0; i < o.pts.length && !ok; i++) { const a = o.pts[i], b = o.pts[i + 1] || (o.closed ? o.pts[0] : a); ok = mkSegDist(q[0], q[1], a[0], a[1], b[0], b[1]) < 0.2; } return ok; });
      };
      parts.forEach((e, i) => {
        if (home[i] >= 0) return;
        const fam = { t: e.t, all: [e], rep: e }; home[i] = out.length; out.push(fam);
        if (moves.length > 1) moves.slice(1).forEach(move => { grid.near(move(e.mid), j => { if (home[j] >= 0 || !near(parts[j].mid, move(e.mid)) || !same(e, parts[j], move)) return false; home[j] = home[i]; fam.all.push(parts[j]); return true; }); });
      });
      // a curve that the turning carries onto itself: only its part of the round has to be plotted
      out.forEach(fam => {
        const e = fam.rep; if (e.t !== 'curve' || fam.all.length > 1 || sym.n < 2 || !e.closed) return;
        let m = 0; for (let k = 1; k < sym.n && !m; k++) if (sym.n % k === 0 && same(e, e, stpMove(sym.C, TAU * k / sym.n))) m = sym.n / k;
        if (m < 2) return;
        let from = 0, far = -1; e.at.forEach((s, i) => { const r = stpGap(e.pts[i % e.pts.length], sym.C); if (r > far + 0.01) { far = r; from = s; } });
        const steps = Math.max(12, Math.ceil(e.pts.length / m)), piece = stpMeasure({ t: 'curve', col: e.col, closed: false, pts: Array.from({ length: steps + 1 }, (_, i) => stpAlong(e, from + e.len / m * i / steps)) });
        // do its turned copies give the whole curve? else it stays whole
        const all = Array.from({ length: m }, (_, k) => { const move = stpMove(sym.C, TAU * k / m); return stpMeasure({ t: 'curve', col: e.col, closed: false, pts: piece.pts.map(move) }); });
        const near2 = stpGrid(0.6); all.forEach(o => stpDots(o, Math.ceil(o.len / 0.3)).forEach(p => near2.put(p, p)));
        if (stpDots(e, 60).every(p => near2.near(p, q => stpGap(p, q) < 0.3))) { fam.rep = all[0]; fam.all = all; }
      });
      return out;
    }

    /* ======================== 4. The plan ======================== */
    const stpS = (s, ...args) => ({ s, args });
    // A sentence in the language in force
    function stpSay(one) {
      if (one == null || typeof one !== 'object') return String(one);
      return I18N.mark(one.args.length ? I18N.T(one.s, ...one.args.map(a => (typeof a === 'object' ? stpSay(a) : a))) : I18N.T(one.s));
    }
    const stpText = list => I18N.mark(list.map(stpSay).join(' '));

    // Numbers as they are written: rounded as the settings say, with "about" when that changed them
    function stpUnits(P, k) {
      const inch = P.units === 'in', step = inch ? 1 / 16 : +P.round;
      const text = v => {
        if (!inch) return I18N.num(+(Math.round(v / step) * step).toFixed(1)) + ' mm';
        const n = Math.round(v / 25.4 * 16), whole = Math.floor(n / 16), part = n % 16, gcd = (p, q) => (q ? gcd(q, p % q) : p), g = gcd(part, 16);
        return `${whole || !part ? whole : ''}${whole && part ? ' ' : ''}${part ? part / g + '/' + 16 / g : ''} in`;
      };
      const off = v => (inch ? Math.abs(v / 25.4 / step - Math.round(v / 25.4 / step)) * step * 25.4 : Math.abs(v - Math.round(v / step) * step));
      return {
        text, bare: v => text(v * k).replace(/ (mm|in)$/, ''), len: v => (off(v * k) > 0.12 ? stpS('about {1}', text(v * k)) : text(v * k)), plain: v => text(v * k),
        ang: v => { const to = Math.round(v * 2) / 2; return Math.abs(to - v) > 0.06 ? stpS('about {1}°', I18N.num(to)) : stpS('{1}°', I18N.num(to)); }
      };
    }

    // P: { width, order, most, guides, round, units, from }. cap: from makeCapture. Gives the plan, or { why: a sentence }
    function stpPlan(cap, P) {
      const parts = stpParts(cap);
      if (parts.tooMany) return { why: 'This drawing has too many lines for a lesson by hand. Fewer repeats or a smaller number of lines in its settings help.' };
      if (!parts.length) return { why: 'There are no lines in this drawing to make a lesson from.' };
      const sym = stpSymmetry(parts), C = sym.C, fams = stpFamilies(parts, sym);
      // how far it reaches
      let R = 0; const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      const reach = p => { R = Math.max(R, stpGap(p, C)); box.x0 = Math.min(box.x0, p[0]); box.x1 = Math.max(box.x1, p[0]); box.y0 = Math.min(box.y0, p[1]); box.y1 = Math.max(box.y1, p[1]); };
      parts.forEach(e => { if (e.t === 'line') { reach(e.a); reach(e.b); } else if (e.t === 'curve') e.pts.forEach(reach); else { stpDots(e, 72).forEach(reach); if (e.t === 'arc') { reach(e.a); reach(e.b); } } });
      if (!(R > 0.1)) return { why: 'There are no lines in this drawing to make a lesson from.' };
      // a drawing with corners, such as a square, is easier to measure from its sides
      const corner = (x, y) => parts.some(e => e.t === 'line' && (stpGap(e.a, [x, y]) < R * 0.02 || stpGap(e.b, [x, y]) < R * 0.02)), square = (sym.n === 2 || sym.n === 4) && corner(box.x0, box.y0) && corner(box.x1, box.y1);
      const polar = P.from === 'centre' || (P.from !== 'edge' && (sym.round || (sym.n > 1 && !square)));
      const wide = polar ? 2 * R : box.x1 - box.x0, high = polar ? 2 * R : box.y1 - box.y0, k = P.width / Math.max(wide, polar ? 0 : high), U = stpUnits(P, k);
      // the lines of division, numbered clockwise from the top
      const mirror = sym.axis != null, rays = polar && !sym.round ? (sym.n < 2 ? 12 : mirror ? 2 * sym.n : sym.n) : 0, step = rays ? TAU / rays : TAU; let first = -Math.PI / 2;
      const ends = []; fams.forEach(f => { const e = f.rep; (e.t === 'circle' ? [e.c] : e.t === 'arc' ? [e.a, e.b, e.c] : e.t === 'line' ? [e.a, e.b] : []).forEach(p => { if (stpGap(p, C) > 0.3) ends.push(p); }); });
      const angle = p => Math.atan2(p[1] - C[1], p[0] - C[0]), wrap = (a, q) => a - q * Math.round(a / q);
      if (rays) {
        let base = sym.n < 2 ? -Math.PI / 2 : sym.axis;
        if (sym.n > 1 && !mirror) { let best = -1; ends.slice(0, 400).forEach(p => { const a = angle(p), votes = ends.reduce((n, q) => n + (Math.abs(wrap(angle(q) - a, step)) * stpGap(q, C) < 0.15 ? 1 : 0), 0); if (votes > best) { best = votes; base = a; } }); if (base == null) { let far = 0; fams.forEach(f => { if (f.rep.t === 'curve') f.rep.pts.forEach(p => { const r = stpGap(p, C); if (r > far + 0.01) { far = r; base = angle(p); } }); }); } if (base == null || (ends.length && best < 0.2 * Math.min(400, ends.length))) base = -Math.PI / 2; }
        first = -Math.PI / 2 + wrap(base + Math.PI / 2, step); if (Math.abs(first + Math.PI / 2) < 1e-3) first = -Math.PI / 2; else if (first < -Math.PI / 2 - 1e-6) first += step;
      }
      const rayOf = p => { const t = (angle(p) - first) / step, r = stpGap(p, C), on = Math.round(t); return Math.abs(t - on) * step * r < 0.2 ? { ray: ((on % rays) + rays) % rays + 1, off: 0 } : { ray: ((Math.floor(t) % rays) + rays) % rays + 1, off: (t - Math.floor(t)) * step / DEG }; };
      // where a point stands, in words: after its letter
      const place = (letter, p) => {
        if (!polar) return stpS('{1}: {2} from the left, {3} from the top.', letter, U.len(p[0] - box.x0), U.len(p[1] - box.y0));
        const r = stpGap(p, C); if (r < 0.15) return stpS('{1}: the centre.', letter);
        if (!rays) return stpS('{1}: {2} from the centre.', letter, U.len(r));
        const at = rayOf(p); return at.off ? stpS('{1}: {2} from the centre, {3} clockwise from line {4}.', letter, U.len(r), U.ang(at.off), at.ray) : stpS('{1}: {2} from the centre on line {3}.', letter, U.len(r), at.ray);
      };
      // the same in short, for a step with many of them; stpShort says how to read it
      const brief = (letter, p) => {
        if (!polar) return I18N.mark(`${letter} ${U.bare(p[0] - box.x0)} | ${U.bare(p[1] - box.y0)}`);
        const r = stpGap(p, C); if (r < 0.15) return I18N.mark(`${letter} ${U.bare(0)}`);
        const at = rays ? rayOf(p) : null; return I18N.mark(`${letter} ${U.bare(r)}${at ? ` | ${at.ray}${at.off ? ' + ' + I18N.num(Math.round(at.off * 2) / 2) + '°' : ''}` : ''}`);
      };
      const units = P.units === 'in' ? 'in' : 'mm', short = polar ? (rays ? stpS('Places, rounded: letter, {1} from the centre | number of the line, + degrees further clockwise.', units) : stpS('Places, rounded: letter, {1} from the centre.', units)) : stpS('Places, rounded: letter, {1} from the left | {1} from the top.', units);
      const earlier = p => { if (!polar || stpGap(p, C) < 0.15 || !rayOf(p).off) return 0; for (let i = 0; i < steps.length; i++) if (steps[i].fresh.some(e => e.t === 'line' && (stpGap(e.a, p) < 0.12 || stpGap(e.b, p) < 0.12))) return i + 1; return 0; };
      const places = points => (points.length > 3 ? [short, I18N.mark(points.map(o => brief(o.letter, o.p)).join('; ') + '.')]
        : points.map(o => { const was = rays ? earlier(o.p) : 0; return was ? stpS('{1}: where a line of step {2} ends, {3} from the centre.', o.letter, was, U.len(stpGap(o.p, C))) : place(o.letter, o.p); }));
      // the one of a family that is described: the first clockwise from line 1
      const turnOf = e => { const p = stpGap(e.mid, C) > 0.3 ? e.mid : e.a || e.mid; let a = (angle(p) - first) % TAU; if (a < -1e-4) a += TAU; return a; };
      fams.forEach(f => { if (polar) f.rep = f.all.reduce((best, e) => (turnOf(e) < turnOf(best) - 1e-6 ? e : best), f.all[0]); else f.rep = f.all.reduce((best, e) => (e.mid[0] + e.mid[1] < best.mid[0] + best.mid[1] - 1e-6 ? e : best), f.all[0]); });

      const steps = [], add = o => { steps.push(Object.assign({ say: [], points: [], fresh: [], guides: [], reps: [] }, o)); return steps[steps.length - 1]; };
      const plan = { cap, sym, C, R, box, k, U, polar, rays, step, first, steps, fams, mirror, wide: wide * k, high: high * k, grid: 0, traced: 0, joined: 0, rings: 0, parts: parts.length };
      // circles round the centre have their own step; measured from the sides they are circles like any other
      const round = polar ? fams.filter(f => f.t === 'circle' && stpGap(f.rep.c, C) < 0.1) : [], edge = round.find(f => f.rep.r > R * 0.985);
      if (polar) {
        const say = [stpS('Mark the centre. Open the compass to {1} and draw a circle round it.', U.len(edge ? edge.rep.r : R))];
        say.push(edge ? stpS('This circle is part of the drawing.') : stpS('Draw it lightly: it is only the edge, and is rubbed out at the end.'));
        add({ title: stpS('The outer circle'), say, frame: true, fresh: edge ? edge.all : [] });
      } else {
        add({ title: stpS('The frame'), say: [stpS('Draw lightly a rectangle {1} wide and {2} high.', U.len(wide), U.len(high)), stpS('Every place in this lesson is measured from its left side and its top.')], frame: true });
        // squares to find the way: about eight across
        const most = Math.max(wide, high), sizes = P.units === 'in' ? [0.25, 0.5, 1, 2, 3, 4].map(v => v * 25.4) : [5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100], size = sizes.reduce((best, v) => (Math.abs(most * k / v - 8) < Math.abs(most * k / best - 8) ? v : best), sizes[0]);
        plan.grid = size / k;
        add({ title: stpS('Squares to find your way'), say: [stpS('Rule light lines every {1}, from the left and from the top.', U.plain(plan.grid)), stpS('Compare square by square where a line enters and leaves.')], squares: true });
        if (mirror && sym.n < 2) steps[1].say.push(stpS('The two halves of this drawing mirror each other.'));
      }
      if (rays) {
        const say = [stpS('Draw {1} light lines from the centre to the circle, one every {2}, and number them clockwise.', rays, U.ang(step / DEG))], turn = (first + Math.PI / 2) / DEG;
        say.push(turn < 0.05 ? stpS('Line 1 points straight up.') : stpS('Line 1 points {1} clockwise from straight up.', U.ang(turn)));
        const pow = v => v >= 1 && (v & (v - 1)) === 0;
        if (rays % 6 === 0 && pow(rays / 6)) say.push(rays === 6 ? stpS('Without a protractor: the opening of the outer circle goes round it exactly 6 times.') : stpS('Without a protractor: the opening of the outer circle goes round it exactly 6 times; then halve the angles between.'));
        else if (rays === 3) say.push(stpS('Without a protractor: the opening of the outer circle goes round it exactly 6 times; take every second mark.'));
        else if (pow(rays) && rays > 2) say.push(rays === 4 ? stpS('Without a protractor: draw two lines at a right angle.') : stpS('Without a protractor: draw two lines at a right angle, then halve the angles between.'));
        else if (rays > 2) say.push(stpS('Use a protractor for this.'));
        add({ title: stpS('Divide the circle'), say, division: true });
      }
      const inner = round.filter(f => f !== edge).sort((one, two) => two.rep.r - one.rep.r);
      if (inner.length) {
        const list = inner.map(f => U.plain(f.rep.r)), some = list.length > 10 ? null : I18N.mark(list.join(', '));
        add({ title: stpS(inner.length > 1 ? 'Circles round the centre' : 'A circle round the centre'), say: [some ? stpS(inner.length > 1 ? 'With the needle in the centre, draw circles of these openings: {1}.' : 'With the needle in the centre, draw a circle with the compass open {1}.', some) : stpS('With the needle in the centre, draw {1} circles, the smallest open {2} and the largest {3}. The table at the end has them all.', inner.length, list[list.length - 1], list[0])], fresh: inner.flatMap(f => f.all), radii: inner.map(f => f.rep.r) });
      }
      const rest = fams.filter(f => !round.includes(f));
      // light circles through places that are used more than once
      if (rays && P.guides > 0) {
        const uses = []; ends.forEach(p => { const r = stpGap(p, C); if (rayOf(p).off || r > R * 0.985 || r < R * 0.03 || round.some(f => Math.abs(f.rep.r - r) < 0.2)) return; const u = uses.find(o => Math.abs(o.r - r) < 0.15); if (u) u.n++; else uses.push({ r, n: 1 }); });
        const list = uses.sort((one, two) => two.n - one.n || two.r - one.r).slice(0, P.guides).sort((one, two) => two.r - one.r);
        if (list.length) add({ title: stpS(list.length > 1 ? 'Light circles to help' : 'A light circle to help'), say: [stpS(list.length > 1 ? 'Draw light circles round the centre with these openings: {1}.' : 'Draw a light circle round the centre with the compass open {1}.', I18N.mark(list.map(o => U.plain(o.r)).join(', '))), stpS(list.length > 1 ? 'Where they cross the numbered lines you find places for the next steps.' : 'Where it crosses the numbered lines you find places for the next steps.')], guides: list.map(o => o.r) });
      }

      /* ---- the families, a few to a step ---- */
      const size = f => f.rep.len, mean = f => stpGap(f.rep.mid, C), key = P.order === 'in' ? f => -mean(f) : P.order === 'out' ? mean : f => -size(f);
      const spots = [], spotAt = stpGrid(0.3), spot = p => { const got = spotAt.near(p, i => (stpGap(spots[i], p) < 0.15 ? i + 1 : 0)); if (got) return got - 1; spots.push(p); spotAt.put(p, spots.length - 1); return spots.length - 1; };
      let groups = rest.sort((one, two) => key(one) - key(two) || two.all.length - one.all.length).map((f, i) => ({ fams: [f], at: i, own: new Set(stpPlots(f).map(spot)) }));
      const inked = 1, coloured = cap.fills.length ? 1 : 0, room = Math.max(1, P.most - steps.length - inked - coloured), was = groups.length;
      while (groups.length > room) {
        // the two that need the fewest places together; with very many families only neighbours in the order are compared
        let best = [0, 1], low = Infinity; const n = groups.length, span = n > 120 ? 1 : n;
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n && j <= i + span; j++) {
          const one = groups[i], two = groups[j]; let more = 0; two.own.forEach(v => { if (!one.own.has(v)) more++; });
          const all = one.own.size + more, cost = all + (all > STP_LETTERS.length ? 40 : 0) + (one.fams[0].t !== two.fams[0].t ? 1.5 : 0) + 0.2 * (one.fams.length + two.fams.length) + 1.5 * Math.abs(one.at - two.at) / was;
          if (cost < low) { low = cost; best = [i, j]; }
        }
        const [i, j] = best, two = groups.splice(j, 1)[0], one = groups[i]; groups[i] = { fams: one.fams.concat(two.fams), at: Math.min(one.at, two.at), own: new Set([...one.own, ...two.own]) };
      }
      groups.sort((one, two) => one.at - two.at);
      plan.joined = was - groups.length;
      groups.forEach(g => add(stpFamilyStep(g.fams, plan, places, place)));
      add({ title: stpS('Ink'), say: [stpS('Go over the lines of the drawing in ink or with a dark pencil. When it is dry, rub out the light lines.')], ink: true });
      if (coloured) { const n = new Set(cap.fills.map(f => f.col)).size; add({ title: stpS('Colour'), say: [n > 1 ? stpS('Colour the shapes as in the picture. It has {1} colours.', n) : stpS('Colour the shapes as in the picture. It has one colour.')], colour: true }); }
      return plan;
    }
    // The points that are needed to draw the described one of a family
    function stpPlots(f) {
      const e = f.rep; if (f.plots) return f.plots;
      if (e.t === 'line') return (f.plots = [e.a, e.b]);
      if (e.t === 'circle') return (f.plots = [e.c]);
      if (e.t === 'arc') return (f.plots = [e.c, e.a, e.b]);
      // a curve: enough points for its bends, evenly spread
      let turn = 0; const pts = e.pts, n = pts.length; for (let i = 1; i < n - 1 + (e.closed ? 2 : 0); i++) { const p = pts[i - 1], q = pts[i % n], r = pts[(i + 1) % n]; turn += Math.abs(Math.atan2((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]), (q[0] - p[0]) * (r[0] - q[0]) + (q[1] - p[1]) * (r[1] - q[1]))); }
      const want = Math.max(e.closed ? 6 : 3, Math.ceil(turn / (28 * DEG)) + 1); f.wild = want > 24;
      if (f.wild) return (f.plots = []);
      return (f.plots = Array.from({ length: want }, (_, i) => stpAlong(e, e.len * i / (e.closed ? want : want - 1))));
    }
    function stpFamilyStep(fams, plan, places, place) {
      const U = plan.U, C = plan.C, points = [], say = [], kinds = new Set(fams.map(f => f.t)), total = fams.reduce((n, f) => n + f.all.length, 0);
      const wild = fams.filter(f => { stpPlots(f); return f.wild; }), tame = fams.filter(f => !f.wild);
      const find = p => points.findIndex(o => stpGap(o.p, p) < 0.15), count = []; tame.forEach(f => stpPlots(f).forEach(p => { if (count.every(q => stpGap(q, p) >= 0.15)) count.push(p); }));
      const many = count.length > STP_LETTERS.length, name = p => { let at = find(p); if (at < 0) { points.push({ p, letter: STP_LETTERS[points.length] }); at = points.length - 1; } return points[at].letter; };
      let title;
      if (many) {
        let low = Infinity, high = 0; fams.forEach(f => stpDots(f.rep, 9).forEach(p => { const r = stpGap(p, C); low = Math.min(low, r); high = Math.max(high, r); }));
        say.push(stpS('This step has {1} separate parts, too many to give a letter each. Copy them from the picture.', fams.length)); plan.rings++;
        if (plan.polar) say.push(stpS('They lie between {1} and {2} from the centre.', U.len(low), U.len(high)));
      } else {
        const lines = [], after = [];
        tame.forEach(f => {
          const e = f.rep, own = stpPlots(f).map(name);
          if (e.t === 'line') { if (own[0] !== own[1]) lines.push(own.join('–')); }
          else if (e.t === 'circle') after.push(stpS('Needle in {1}, compass open {2}: draw the circle.', own[0], U.len(e.r)));
          else if (e.t === 'arc') after.push(stpS('Needle in {1}, compass open {2}: draw the arc from {3} to {4}.', own[0], U.len(e.r), own[1], own[2]));
          else after.push(stpS(e.closed ? 'Join {1} with a smooth closed curve.' : 'Join {1} with a smooth curve.', I18N.mark(own.join('–'))));
        });
        if (lines.length) after.unshift(stpS('With the ruler, draw {1}.', I18N.mark(lines.join(', '))));
        after.forEach(o => say.push(o));
      }
      if (wild.length) { say.push(stpS(wild.length > 1 ? '{1} curves here wind too much to be plotted by hand. Copy them from the picture, or trace them from the page in full size.' : 'A curve here winds too much to be plotted by hand. Copy it from the picture, or trace it from the page in full size.', wild.length)); plan.traced += wild.length; }
      const again = total > fams.length;
      if (again) say.push(plan.sym.n > 1 || plan.sym.round ? (plan.mirror && fams.some(f => f.all.length > plan.sym.n) ? stpS('Repeat this all the way round, also mirrored, as in the picture: {1} in all.', total) : stpS('Repeat this all the way round, as in the picture: {1} in all.', total)) : stpS('Repeat this mirrored on the other half: {1} in all.', total));
      // a name for what comes out
      const one = fams.length === 1 ? fams[0] : null, n = plan.sym.n;
      if (one && one.t === 'line' && plan.rays && one.all.length === n && n > 2) {
        const e = one.rep, ra = stpGap(e.a, C), rb = stpGap(e.b, C), apart = Math.abs(((Math.atan2(e.a[1] - C[1], e.a[0] - C[0]) - Math.atan2(e.b[1] - C[1], e.b[0] - C[0])) / TAU * n) % n), skip = Math.min(Math.round(apart), n - Math.round(apart));
        if (Math.abs(ra - rb) < 0.15 && Math.abs(apart - Math.round(apart)) < 0.02 && skip) title = skip === 1 ? stpS('A shape with {1} equal sides', n) : stpS('A star with {1} points', n);
      }
      if (!title && kinds.size === 1) title = { line: stpS(total > 1 ? 'Straight lines' : 'A straight line'), circle: stpS(total > 1 ? 'Circles' : 'A circle'), arc: stpS(total > 1 ? 'Arcs' : 'An arc'), curve: stpS(total > 1 ? 'Curves' : 'A curve') }[fams[0].t];
      if (!title) title = stpS(kinds.has('line') ? 'Lines and curves' : 'Circles and curves');
      return { title, say, places: places(points), full: points.map(o => place(o.letter, o.p)), points, fresh: fams.flatMap(f => f.all), reps: fams.map(f => f.rep) };
    }

    /* ======================== 5. The pictures ======================== */
    // A step in ctx c: the middle of the drawing at (0, 0), s target units per mm of the drawing, u target units per mm of paper
    function stpPaint(c, plan, i, s, u) {
      const { C, R, box, steps, first, step, rays } = plan, st = steps[i], X = p => p[0] * s, Y = p => p[1] * s;
      const trace = list => { c.beginPath(); list.forEach(e => {
        if (e.t === 'line') { c.moveTo(X(e.a), Y(e.a)); c.lineTo(X(e.b), Y(e.b)); }
        else if (e.t === 'curve') { e.pts.forEach((p, j) => (j ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p)))); if (e.closed) c.closePath(); }
        else { const a0 = e.t === 'arc' ? e.a0 : 0, a1 = e.t === 'arc' ? e.a1 : TAU, p = stpArcAt(e, a0); c.moveTo(X(p), Y(p)); c.arc(e.c[0] * s, e.c[1] * s, e.r * s, a0, a1); }
      }); c.stroke(); };
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([]); c.globalAlpha = 1;
      if (st.ink || st.colour) {
        // the finished drawing: its lines, then everything; the thinnest lines still to be seen at this size
        if (st.colour || plan.cap.lines.length) makeReplay(plan.cap.ops, c, s, 0, 0, { lineScale: Math.min(1.4, Math.max(1, 0.25 * u / s / Math.max(0.05, plan.thin))), only: st.colour ? undefined : op => op.t === 'stroke' });
        else { c.strokeStyle = state.inkColor; c.lineWidth = 0.3 * u; trace(plan.fams.flatMap(f => f.all)); }
        c.restore(); return;
      }
      const light = now => { c.strokeStyle = now ? HILITE_COLOR : GUIDE_COLOR; c.globalAlpha = now ? 0.9 : 0.5; c.lineWidth = (now ? 0.26 : 0.16) * u; };
      const ringOf = r => ({ t: 'circle', c: C, r });
      for (let j = 0; j <= i; j++) {
        const o = steps[j], now = j === i; light(now);
        if (o.frame && !o.fresh.length) { if (plan.polar) trace([ringOf(R)]); else { c.beginPath(); c.rect(box.x0 * s, box.y0 * s, (box.x1 - box.x0) * s, (box.y1 - box.y0) * s); c.stroke(); } }
        if (o.squares) { c.beginPath(); for (let x = box.x0 + plan.grid; x < box.x1 - 1e-6; x += plan.grid) { c.moveTo(x * s, box.y0 * s); c.lineTo(x * s, box.y1 * s); } for (let y = box.y0 + plan.grid; y < box.y1 - 1e-6; y += plan.grid) { c.moveTo(box.x0 * s, y * s); c.lineTo(box.x1 * s, y * s); } c.stroke(); }
        if (o.division) { c.beginPath(); for (let n = 0; n < rays; n++) { const a = first + n * step; c.moveTo(X(C), Y(C)); c.lineTo((C[0] + R * Math.cos(a)) * s, (C[1] + R * Math.sin(a)) * s); } c.stroke(); }
        if (o.guides.length) trace(o.guides.map(ringOf));
      }
      c.globalAlpha = 1;
      // the numbers of the lines, as many as fit
      if (rays && i >= steps.findIndex(o => o.division)) {
        const size = 2.3 * u, away = R * s + 2.1 * u, every = Math.max(1, Math.ceil(4 * u / (step * away)));
        c.fillStyle = st.division ? HILITE_COLOR : '#6b5a45'; c.font = `${size}px Georgia`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
        for (let n = 0; n < rays; n += every) { const a = first + n * step; c.fillText(String(n + 1), C[0] * s + away * Math.cos(a), C[1] * s + away * Math.sin(a) + size * 0.35); }
      }
      const before = steps.slice(0, i).flatMap(o => o.fresh);
      c.strokeStyle = '#5d564e'; c.lineWidth = 0.24 * u; if (before.length) trace(before);
      c.strokeStyle = HILITE_COLOR; c.lineWidth = 0.32 * u; if (st.fresh.length) trace(st.fresh);
      if (st.reps.length && st.points.length) { c.lineWidth = 0.62 * u; trace(st.reps); }
      if (st.frame && plan.polar) { c.fillStyle = HILITE_COLOR; c.beginPath(); c.arc(X(C), Y(C), 0.6 * u, 0, TAU); c.fill(); }
      // the letters, beside their points and away from each other
      const size = 2.7 * u, put = []; c.font = `bold ${size}px Georgia`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      st.points.forEach(o => {
        const x = X(o.p), y = Y(o.p), out = Math.atan2(o.p[1] - C[1], o.p[0] - C[0]), far = stpGap(o.p, C) > R * 0.93 && plan.polar;
        let best = null; for (let t = 0; t < 12; t++) { const a = out + (far ? Math.PI : 0) + (t % 2 ? 1 : -1) * Math.ceil(t / 2) * TAU / 12, lx = x + 2.5 * u * Math.cos(a), ly = y + 2.5 * u * Math.sin(a), gap = Math.min(...put.map(q => Math.hypot(q[0] - lx, q[1] - ly)), ...st.points.map(q => Math.hypot(X(q.p) - lx, Y(q.p) - ly) + 0.6 * u), 3.1 * u); if (!best || gap > best[2] + 0.05 * u) best = [lx, ly, gap]; }
        put.push(best);
        c.fillStyle = '#1f5f8b'; c.beginPath(); c.arc(x, y, 0.55 * u, 0, TAU); c.fill();
        c.globalAlpha = 0.8; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(best[0], best[1], 1.45 * u, 0, TAU); c.fill(); c.globalAlpha = 1;
        c.fillStyle = '#1f5f8b'; c.fillText(o.letter, best[0], best[1] + size * 0.35);
      });
      c.restore();
    }
    // The room a picture needs round the drawing, in mm of the drawing
    function stpView(plan) {
      if (plan.box && !plan.polar) { const pad = Math.max(plan.box.x1 - plan.box.x0, plan.box.y1 - plan.box.y0) * 0.09; return { x0: plan.box.x0 - pad, y0: plan.box.y0 - pad, x1: plan.box.x1 + pad, y1: plan.box.y1 + pad }; }
      const r = plan.R * 1.1; return { x0: plan.C[0] - r, y0: plan.C[1] - r, x1: plan.C[0] + r, y1: plan.C[1] + r };
    }

    /* ---------------- the lesson that the drawing has already ---------------- */
    // Its steps as { items: [{ title, desc, ops }], view }, or null. The plates have a lesson; the generators and harmonic figures five stages
    function stpOwn() {
      const mode = state.mode; if (mode !== 'guided' && mode !== 'generators' && mode !== 'lissajous') return null;
      const info = getActiveExportContext(), n = (info.steps || []).length, ppm = state.pxPerMM; if (n < 2) return null;
      const keep = { step: info.stepIndex, progress: state.stepProgress, playing: state.isPlaying }, items = [];
      try {
        for (let i = 0; i < n; i++) {
          const rec = new VectorRecorder(); info.setStep(i); state.stepProgress = 1;
          if (mode === 'guided') withPlateState({ mode: 'guided', currentStep: i, stepProgress: 1, geom: currentGeom, userStrokes: [] }, () => renderPlate(rec, 0, 0, ppm, { forExport: true }));
          else if (mode === 'generators') renderGeneratorsLab(rec, 0, 0, ppm); else renderLissajousLab(rec, 0, 0, ppm);
          items.push({ title: String(info.steps[i].title || '').replace(/^\d+\.\s*/, ''), desc: info.steps[i].desc || '', ops: rec.ops.map(op => mkMoveOp(op, 1 / ppm, 0, 0)) });
        }
      } finally { info.setStep(keep.step); state.stepProgress = keep.progress; state.isPlaying = keep.playing; }
      const e = mode === 'guided' ? plateExtent() : null, r = 1.14 * (state.baseRadiusMM || 45);
      return { items, view: e ? { x0: e.x0 * 1.05, y0: e.y0 * 1.05, x1: e.x1 * 1.05, y1: e.y1 * 1.05 } : { x0: -r, y0: -r, x1: r, y1: r }, plate: mode === 'guided' };
    }

    /* ======================== 6. The pages ======================== */
    // items: [{ title, text, places, paint(rec, s, u) }], all of it already in the language in force
    function stpPages(paper, o) {
      const ppm = state.pxPerMM, W = paper.w * ppm, H = paper.h * ppm, mg = 12 * ppm, foot = 8 * ppm, gap = 6 * ppm, per = +o.per || 6, cols = per === 2 ? 1 : 2, rows = per === 6 ? 3 : 2;
      const text = (per === 6 ? 2.45 : 3) * ppm, lead = text * 1.2, cw = (W - 2 * mg - gap * (cols - 1)) / cols, { view } = o, pages = [];
      const page = () => { const rec = new VectorRecorder(); rec.fillStyle = '#ffffff'; rec.fillRect(0, 0, W, H); rec.fillStyle = '#241f1c'; rec.textBaseline = 'alphabetic'; pages.push({ rec, wPx: W, hPx: H }); return rec; };
      const cells = o.items.map(it => ({ it, lines: wrapText(it.text, cw, text), at: it.places.length ? wrapText(it.places.join(' '), cw, text) : [] }));
      const facts = o.facts.flatMap(t => wrapText(t, W - 2 * mg - 20 * ppm, 2.6 * ppm)), head = Math.max(16 * ppm, (8 + facts.length * 3.3) * ppm);
      for (let pg = 0; pg * per < cells.length; pg++) {
        const rec = page(), top = mg + (pg ? 9 * ppm : head), ch = (H - top - mg - foot - gap * (rows - 1)) / rows;
        rec.textAlign = 'left'; rec.font = `bold ${4.2 * ppm}px Georgia`; rec.fillText(wrapText(o.title, W - 2 * mg - 18 * ppm, 4.2 * ppm)[0] || '', mg, mg + 4 * ppm);
        if (!pg) { rec.font = `${2.6 * ppm}px Georgia`; facts.forEach((t, j) => rec.fillText(t, mg, mg + (8.2 + j * 3.3) * ppm)); if (o.link) drawQR(rec, W - mg - 15 * ppm, mg - 1 * ppm, 15 * ppm, o.link); }
        for (let row = 0; row < rows; row++) {
          const mine = cells.slice(pg * per + row * cols, pg * per + row * cols + cols); if (!mine.length) break;
          // the pictures of a row are as large as its longest words leave room for
          const words = Math.max(...mine.map(m => m.lines.length + m.at.length)) * lead + 7.5 * ppm, dh = Math.max(ch * 0.45, ch - words), y = top + row * (ch + gap), fit = Math.max(4, Math.floor((ch - dh - 7 * ppm) / lead));
          mine.forEach((m, col) => {
            const x = mg + col * (cw + gap), s = Math.min((cw - 2 * ppm) / (view.x1 - view.x0), (dh - 2 * ppm) / (view.y1 - view.y0)), n = pg * per + row * cols + col;
            rec.save(); rec.strokeStyle = '#8b6c42'; rec.lineWidth = 0.25 * ppm; rec.strokeRect(x, y, cw, dh); rec.beginPath(); rec.rect(x, y, cw, dh); rec.clip();
            rec.translate(x + cw / 2 - (view.x0 + view.x1) / 2 * s, y + dh / 2 - (view.y0 + view.y1) / 2 * s); m.it.paint(rec, s, ppm); rec.restore();
            rec.fillStyle = '#241f1c'; rec.beginPath(); rec.arc(x + 2.8 * ppm, y + dh + 3.6 * ppm, 2.5 * ppm, 0, TAU); rec.fill();
            rec.fillStyle = '#ffffff'; rec.textAlign = 'center'; rec.font = `bold ${2.6 * ppm}px Georgia`; rec.fillText(String(n + 1), x + 2.8 * ppm, y + dh + 4.5 * ppm);
            rec.fillStyle = '#241f1c'; rec.textAlign = 'left'; rec.font = `bold ${3 * ppm}px Georgia`; rec.fillText(wrapText(m.it.title, cw - 7 * ppm, 3 * ppm)[0] || '', x + 6.4 * ppm, y + dh + 4.7 * ppm);
            const all = m.at.concat(m.lines), shown = all.length > fit ? all.slice(0, fit - 1).concat(['…']) : all; rec.font = `${text}px Georgia`;
            shown.forEach((t, j) => { rec.fillStyle = j < m.at.length ? '#1f4f73' : '#241f1c'; rec.fillText(t, x, y + dh + 7 * ppm + (j + 0.8) * lead); });
            if (all.length > fit) m.it.cut = true;
          });
        }
      }
      // the table of places
      if (o.table && o.table.length) {
        const row = 4.3 * ppm, space = Math.floor((H - 2 * mg - foot - 12 * ppm) / row), cols2 = 2, wide = (W - 2 * mg - gap) / cols2;
        for (let from = 0; from < o.table.length; from += space * cols2) {
          const rec = page(); rec.textAlign = 'left'; rec.font = `bold ${4.2 * ppm}px Georgia`; rec.fillText(I18N.T('Every place, step by step'), mg, mg + 4 * ppm);
          o.table.slice(from, from + space * cols2).forEach((t, j) => { const x = mg + Math.floor(j / space) * (wide + gap), y = mg + 12 * ppm + (j % space) * row; rec.font = t.head ? `bold ${2.7 * ppm}px Georgia` : `${2.7 * ppm}px Georgia`; rec.fillText(wrapText(t.text, wide, 2.7 * ppm)[0] || '', x + (t.head ? 0 : 3 * ppm), y); });
        }
      }
      if (o.full) {
        const rec = page(), s = o.full.k * ppm; rec.save(); rec.translate(W / 2 - (o.full.x0 + o.full.x1) / 2 * s, (H - 8 * ppm) / 2 - (o.full.y0 + o.full.y1) / 2 * s); o.full.paint(rec, s, ppm); rec.restore();
        rec.strokeStyle = '#241f1c'; rec.lineWidth = 0.3 * ppm; rec.beginPath(); rec.moveTo(mg, H - 11 * ppm); rec.lineTo(mg + 50 * ppm, H - 11 * ppm); [0, 50].forEach(v => { rec.moveTo(mg + v * ppm, H - 12.5 * ppm); rec.lineTo(mg + v * ppm, H - 9.5 * ppm); }); rec.stroke();
        rec.textAlign = 'left'; rec.font = `${2.6 * ppm}px Georgia`; rec.fillText(I18N.T('The finished drawing in full size, to check or trace. Print at 100 %: this line is then 50 mm long.'), mg + 53 * ppm, H - 10.2 * ppm);
      }
      pages.forEach((p, i) => { p.rec.fillStyle = '#6b5a45'; p.rec.textAlign = 'center'; p.rec.font = `${2.3 * ppm}px Georgia`; p.rec.fillText(I18N.T('Page {1} of {2} · Guy\'s Atelier V{3} · red marks what each step adds', i + 1, pages.length, APP_VERSION), W / 2, H - 5 * ppm); });
      return pages;
    }

    /* ======================== 7. The tab ======================== */
    const stpParams = own => [
      gS('lesson', 'Lesson', 'made', [['made', 'Worked out from the drawing']].concat(own ? [['own', own.plate ? 'The steps of this plate' : 'The five stages of this drawing']] : []), { tip: 'Worked out: every line with its measurements, from the finished drawing. The other choice is the lesson this drawing already has.' }),
      gR('width', 'Size of your drawing, mm', 160, 60, 600, 5, { tip: 'The longest side of the drawing you make on paper. Every measurement in the lesson is for this size.', on: P => P.lesson !== 'own' }),
      gR('most', 'Steps at most', 12, 6, 14, 1, { tip: 'With fewer steps, more lines are drawn in each.', on: P => P.lesson !== 'own' }),
      gS('per', 'Steps on a page', '6', [['6', 'Six, small'], ['4', 'Four, larger'], ['2', 'Two, largest']], { tip: 'Fewer steps on a page give larger pictures and larger letters.' , on: P => P.lesson !== 'own' || !own || !own.plate }),
      gS('order', 'Order', 'big', [['big', 'The longest lines first'], ['out', 'From the centre outwards'], ['in', 'From the edge inwards']], { adv: true, tip: 'In which order the lines are drawn, after the circles round the centre.', on: P => P.lesson !== 'own' }),
      gS('units', 'Measurements in', 'mm', [['mm', 'Millimetres'], ['in', 'Inches']], { adv: true, tip: 'Inches are given to the nearest sixteenth.', on: P => P.lesson !== 'own' }),
      gS('round', 'Round to', '0.5', [['0.1', '0.1 mm'], ['0.5', '0.5 mm'], ['1', '1 mm']], { adv: true, tip: 'How exactly the millimetres are given. Half a millimetre is about as well as a hand can draw.', on: P => P.lesson !== 'own' && P.units === 'mm' }),
      gR('guides', 'Light circles to help', 5, 0, 10, 1, { adv: true, tip: 'How many circles are drawn lightly through places that later lines need. 0 leaves them out.', on: P => P.lesson !== 'own' }),
      gS('from', 'Measure from', 'auto', [['auto', 'What suits the drawing'], ['centre', 'The centre'], ['edge', 'The left side and the top']], { adv: true, tip: 'From the centre you need a protractor; from the sides a ruler is enough.', on: P => P.lesson !== 'own' }),
      gB('table', 'A page with every place', false, { adv: true, tip: 'Adds a list of all the lettered points with their distances, step by step.', on: P => P.lesson !== 'own' }),
      gB('full', 'A page in full size', true, { adv: true, tip: 'Adds the finished drawing in the size you chose, to check yours or to trace. Only when it fits on one sheet.', on: P => P.lesson !== 'own' })
    ];
    const stpFits = (plan, paper) => plan.wide <= paper.w - 16 && plan.high <= paper.h - 34;
    // The pages for a plan, in the language in force
    function stpLesson(plan, P, paper, title, link) {
      const needTable = plan.steps.some(st => st.radii && st.radii.length > 10), table = [], view = stpView(plan);
      const items = plan.steps.map((st, i) => ({ title: stpSay(st.title), text: stpText(st.say), places: (st.places || []).map(stpSay), paint: (rec, s, u) => stpPaint(rec, plan, i, s, u) }));
      if (P.table || needTable) plan.steps.forEach((st, i) => { const list = st.radii ? st.radii.map(r => I18N.T('Circle round the centre: {1}', plan.U.plain(r))) : (st.full || []).map(stpSay); if (!list.length || (!P.table && !(st.radii && st.radii.length > 10))) return; table.push({ head: true, text: I18N.T('Step {1}: {2}', i + 1, items[i].title) }); list.forEach(text => table.push({ text })); });
      const full = P.full && stpFits(plan, paper) ? Object.assign({ k: plan.k, paint: (rec, s, u) => stpPaint(rec, plan, plan.steps.length - 1 - (plan.steps[plan.steps.length - 1].colour ? 1 : 0), s, u) }, plan.polar ? { x0: plan.C[0] - plan.R, x1: plan.C[0] + plan.R, y0: plan.C[1] - plan.R, y1: plan.C[1] + plan.R } : plan.box) : null;
      return stpPages(paper, { items, title: I18N.T('How to draw: {1}', I18N.T(title)), facts: stpFacts(plan, P), view, per: P.per, link, table, full });
    }
    function stpFacts(plan, P) {
      const n = plan.sym.n, out = [stpS('Size: {1} wide and {2} high.', plan.U.text(plan.wide), plan.U.text(plan.high))];
      out.push(plan.sym.round ? stpS('Every part is a circle round the centre.') : n > 1 ? stpS(plan.mirror ? 'The drawing fits on itself {1} times in one turn, and its halves mirror each other.' : 'The drawing fits on itself {1} times in one turn.', n) : plan.mirror ? stpS('The two halves of this drawing mirror each other.') : stpS('No symmetry was found in this drawing.'));
      out.push(P.units === 'in' ? stpS('Measurements are rounded to a sixteenth of an inch.') : stpS('Measurements are rounded to {1} mm.', I18N.num(+P.round)));
      return [stpText(out)];
    }
    const stpThin = cap => { let sum = 0, len = 0; cap.lines.slice(0, 3000).forEach(l => { sum += l.w; len++; }); return len ? sum / len : 0.3; };

    makeTab({
      id: 'steps', name: 'How to draw this', order: 25, needs: ['paper'],
      build(host, ctx) {
        const own = stpOwn(), cap = ctx.capture(); let plan = null, at = 0, vals = null;
        const count = () => (vals.lesson === 'own' ? own.items.length : plan && plan.steps ? plan.steps.length : 0);
        const row = document.createElement('div'); row.className = 'flex items-center gap-2'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Look at the steps');
        const nav = (text, label, by) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn px-2.5 py-1 rounded text-xs font-mono-tech'; b.textContent = text; b.setAttribute('aria-label', label); b.title = label; b.addEventListener('click', () => { at = Math.max(0, Math.min(count() - 1, at + by)); look(); }); return b; };
        const back = nav('‹', 'The step before', -1), on = nav('›', 'The next step', 1), where = document.createElement('span'); where.className = 'flex-1 text-center font-mono-tech text-amber-300'; where.dataset.notr = '';
        row.append(back, where, on); host.appendChild(row);
        const look = () => {
          const n = count(); at = Math.max(0, Math.min(n - 1, at)); where.textContent = n ? I18N.T('Step {1} of {2}', at + 1, n) : '–'; back.disabled = at <= 0; on.disabled = at >= n - 1;
          if (vals.lesson === 'own') {
            const it = own.items[at], v = own.view; ctx.show(v.x1 - v.x0, v.y1 - v.y0, c => makeReplay(it.ops, c, 1, -v.x0, -v.y0));
            ctx.setResult([I18N.T(it.title), it.desc, own.plate ? 'This is the lesson of the plate itself, as in Step sheets. It teaches the construction, not measurements.' : 'These are the stages that the drawing shows on screen.']);
          } else if (!plan || plan.why) { ctx.show(1, 1, () => {}); ctx.setResult({ text: plan ? plan.why : '', kind: 'warn' }); }
          else {
            const st = plan.steps[at], v = stpView(plan), now = plan;
            ctx.show(v.x1 - v.x0, v.y1 - v.y0, (c, k) => { c.translate(-v.x0, -v.y0); c.scale(1 / k, 1 / k); stpPaint(c, now, at, k, Math.max(3.4 * Math.min(3, window.devicePixelRatio || 1), (v.x1 - v.x0) * k / 95)); });
            const list = [I18N.mark(`${at + 1}. ${stpSay(st.title)}`)]; if ((st.places || []).length) list.push(stpText(st.places)); list.push(stpText(st.say));
            if (at === 0) stpFacts(plan, vals).forEach(t => list.push(t));
            if (at === 0 && own && own.plate) list.push('This plate also has its own lesson, with the construction itself: choose it under Lesson.');
            if (plan.rings) list.push({ text: 'This drawing is very detailed: some steps have too many parts to give their measurements.', kind: 'warn' });
            if (plan.traced) list.push({ text: 'Some of its curves cannot be plotted point by point: they are copied or traced.', kind: 'warn' });
            if (at === 0 && vals.full && !stpFits(plan, ctx.paper())) list.push('The page in full size is left out: the drawing is larger than one sheet.');
            ctx.setResult(list);
          }
          ctx.saves([{ label: 'Save PDF', title: 'The lesson as pages to print', off: !n, run: save }]);
        };
        const save = async () => {
          const paper = ctx.paper();
          if (vals.lesson === 'own' && own.plate) { await exportStepSheets(paper.key); return; }
          const link = state.mode === 'practice' ? '' : shareLink(), pages = vals.lesson === 'own'
            ? stpPages(paper, { items: own.items.map(it => ({ title: I18N.T(it.title), text: I18N.T(it.desc), places: [], paint: (rec, s) => makeReplay(it.ops, rec, s, 0, 0) })), title: I18N.T(ctx.title), facts: [], view: own.view, per: vals.per, link })
            : stpLesson(plan, vals, paper, ctx.title, link);
          await savePagesPDF(pages, { title: I18N.T('How to draw: {1}', I18N.T(ctx.title)), subtitle: '', params: '', stamp: new Date().toLocaleString() }, ctx.fileName('how-to-draw') + '.pdf');
          showToast(I18N.T('Saved a lesson of {1} pages.', pages.length));
        };
        const make = () => ctx.work(() => { plan = stpPlan(cap, vals); if (!plan.why) plan.thin = stpThin(cap); look(); });
        vals = ctx.panel(stpParams(own), keys => { if (keys.some(key => ['width', 'most', 'order', 'units', 'round', 'guides', 'from'].includes(key))) ctx.later(make); else if (keys.includes('lesson')) { at = 0; if (vals.lesson !== 'own' && !plan) make(); else look(); } else look(); });
        ctx.onPaper(look);
        if (vals.lesson === 'own') look(); else make();
      }
    });
