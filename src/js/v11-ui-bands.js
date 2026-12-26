    /**
     * ============================================================================
     * V11 BETTER BANDS (idea 16): the lines of a drawing as bands that pass over and under each other, as double lines, or as
     * outlined lines. An effect (see v11-base.js), and before it the finder of crossings and strands, for other files too:
     *
     *   bandStrands(lines, opts)     follows the lines through their crossings: strands, and who is over and who is under
     *   bandWidth(net)               a band width in mm that suits the spaces between the lines
     *   bandPieces(net, opts)        the bands as closed pieces, each cut where it goes under another
     *
     * Everything in mm, points [x, y], y down, as in make.js. Names that start with bn are for this file only.
     * ============================================================================
     */
    const BN_MOST = 24000;           // more short lines than this are left as they are
    const BN_SHARP = 100 * DEG;      // at a junction no strand turns more sharply than this, unless only two lines meet there

    /**
     * bandStrands(lines, opts) -> { strands, nodes, stats }, or { tooMany: true, count }
     * lines  as from makeCapture; { pts, closed } is enough. Lines that lie on top of each other count once.
     * opts (all optional)
     *   snap   mm, standard 0.05: closer together than this is one point
     *   join   mm, standard 0.3: crossings closer together than this are taken as one point where several lines meet
     *   swap   true: over and under changed round everywhere
     *
     * strands  { pts, closed, len, line, passes, start, end }
     *          line    the number of the line (in lines) that most of it comes from: for its colour
     *          passes  the places where it runs through a node, in order: { strand, node, at, dir, level }
     *                  at: mm along the strand; dir: its direction there in radians;
     *                  level: 1 over everything else there, -1 under everything, 0 in between (three or more bands), null no crossing
     *          start, end   the node where an open strand begins and ends, or null when that is a loose end
     * nodes    { x, y, passes, ends, cross, odd, broken }
     *          cross   the passes that really cross here, THE TOP ONE FIRST; empty where lines only touch or end
     *          ends    [{ strand, last }] strands that end here (last: with their last point)
     *          odd     an odd number of lines meets here, so one has to end
     *          broken  at this crossing over and under do not alternate with a neighbour. When the broken ones are left out, every
     *                  two crossings that follow each other on a strand alternate: over, under, over, under ...
     * stats    { strands, closed, crossings, multi, odd, ends, loose, touch, broken }: how many nodes of each kind. multi: crossings of three
     *          or more bands in one point; ends: a strand ends at another one; loose: loose ends; touch: strands only touch
     *
     * A drawing of closed curves that cross two at a time can always alternate. Lines that end at others, and points where three
     * lines meet, can make it impossible; then as few places as the finder can manage are left over (not proved to be the fewest).
     */
    function bandStrands(lines, opts) {
      opts = opts || {};
      const snap = opts.snap > 0 ? opts.snap : 0.05, join = opts.join != null ? opts.join : 0.3, segs = [], from = [];
      lines.forEach((l, n) => { if (l.pts.length < 2) return; const pts = mkThin(l.closed ? l.pts.concat([l.pts[0]]) : l.pts, snap / 5); for (let i = 1; i < pts.length; i++) { segs.push(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); from.push(n); } });
      const none = { strands: [], nodes: [], stats: { strands: 0, closed: 0, crossings: 0, multi: 0, odd: 0, ends: 0, loose: 0, touch: 0, broken: 0 } };
      if (from.length > BN_MOST) return { tooMany: true, count: from.length };
      if (!from.length) return none;
      const net = mkNet(segs, snap, from.map(() => 1), null, BN_MOST * 2); if (net.tooMany) return net;
      const { X, Y, A, B, S, WA } = net, nE = A.length, at = Array.from({ length: X.length }, () => []);
      for (let e = 0; e < nE; e++) { at[A[e]].push(e); at[B[e]].push(e); }
      /* chains: the lines from one junction to the next */
      const chains = [], used = new Uint8Array(nE), walk = (n0, e0) => {
        const ids = [n0], own = new Map(); let n = n0, e = e0, len = 0, shared = true, round = true;
        for (;;) {
          used[e] = 1; const m = A[e] === n ? B[e] : A[e], part = Math.hypot(X[m] - X[n], Y[m] - Y[n]), src = from[S[e]];
          len += part; own.set(src, (own.get(src) || 0) + part); if (Math.abs(WA[e]) === 1) shared = false; if (!lines[src].kind || lines[src].kind === 'line') round = false;
          ids.push(m); n = m; if (at[n].length !== 2 || n === n0) break;
          e = at[n][0] === e ? at[n][1] : at[n][0]; if (used[e]) break;
        }
        chains.push({ ids, len, own, slip: shared && round, a: n0, b: n, gone: false });
      };
      for (let n = 0; n < X.length; n++) if (at[n].length !== 2) at[n].forEach(e => { if (!used[e]) walk(n, e); });
      const rings = chains.length;
      for (let e = 0; e < nE; e++) if (!used[e]) walk(A[e], e);
      /* junctions that lie so close together that they are one point */
      const root = X.map((_, n) => n), find = n => { while (root[n] !== n) { root[n] = root[root[n]]; n = root[n]; } return n; };
      // a fork: three lines, two of which go on where the third one (the line e) points
      const fork = (n, m) => {
        if (at[n].length !== 3) return false;
        const far = e => { let last = n, k = e, len = 0, to = n; do { to = A[k] === last ? B[k] : A[k]; len += Math.hypot(X[to] - X[last], Y[to] - Y[last]); if (len > 1 || at[to].length !== 2) break; k = at[to][0] === k ? at[to][1] : at[to][0]; last = to; } while (to !== n); return [to, Math.atan2(Y[to] - Y[n], X[to] - X[n])]; };
        const stem = at[n].find(e => A[e] === m || B[e] === m), back = far(stem)[1]; return at[n].every(e => e === stem || Math.PI - Math.abs(mkTurn(back, far(e)[1])) < 32 * DEG);
      };
      chains.forEach((c, i) => {
        if (i >= rings) return;
        const p = at[c.a].length, q = at[c.b].length;
        if (c.len < join && (p === 1 || q === 1) && p + q > 2) { c.gone = true; return; }            // a line that sticks out a hair's breadth
        // two curves that touch run together for a moment: that is one point, not two junctions
        if (p > 2 && q > 2 && c.a !== c.b && (c.len < join || (c.slip && c.len < 6 && (fork(c.a, c.ids[1]) || fork(c.b, c.ids[c.ids.length - 2]))))) { root[find(c.a)] = find(c.b); c.gone = true; }
      });
      chains.forEach((c, i) => { if (i < rings && !c.gone && find(c.a) === find(c.b) && c.len < 2 * join) c.gone = true; });
      const nodes = [], nodeOf = new Map(), groups = new Map();
      for (let n = 0; n < X.length; n++) if (at[n].length !== 2) { const r = find(n); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(n); }
      groups.forEach((list, r) => { const node = { x: list.reduce((sum, n) => sum + X[n], 0) / list.length, y: list.reduce((sum, n) => sum + Y[n], 0) / list.length, passes: [], ends: [], cross: [], odd: false, broken: false, arms: [] }; nodeOf.set(r, node); });
      chains.forEach((c, i) => {
        if (c.gone) return;
        c.pts = c.ids.map(n => [X[n], Y[n]]);
        if (i >= rings) { c.ring = true; if (c.pts.length > 1 && !mkFar(c.pts[0], c.pts[c.pts.length - 1])) c.pts.pop(); return; }
        [c.a, c.b].forEach((n, side) => {
          const node = nodeOf.get(find(n)), pts = side ? c.pts.slice().reverse() : c.pts; c.pts[side ? c.pts.length - 1 : 0] = [node.x, node.y];
          // its direction: where it is about a millimetre away from the node
          const reach = Math.min(1, c.len / 2); let k = 1; while (k < pts.length - 1 && Math.hypot(pts[k][0] - node.x, pts[k][1] - node.y) < reach) k++;
          let p = pts[k]; const q = k > 1 ? pts[k - 1] : [node.x, node.y], dq = Math.hypot(q[0] - node.x, q[1] - node.y), dp = Math.hypot(p[0] - node.x, p[1] - node.y);
          if (dp > reach && dp > dq) { const u = (reach - dq) / (dp - dq); p = [q[0] + (p[0] - q[0]) * u, q[1] + (p[1] - q[1]) * u]; }
          node.arms.push({ chain: c, side, ang: Math.atan2(p[1] - node.y, p[0] - node.x), mate: null, node });
        });
      });
      /* at each node: which line goes on as which */
      nodeOf.forEach(node => {
        const arms = node.arms; if (!arms.length) return;
        nodes.push(node); arms.sort((p, q) => p.ang - q.ang); arms.forEach((arm, i) => { arm.i = i; arm.chain[arm.side ? 'armB' : 'armA'] = arm; });
        if (arms.length === 2) { arms[0].mate = arms[1]; arms[1].mate = arms[0]; return; }
        node.odd = arms.length > 2 && arms.length % 2 === 1;
        const pairs = [];
        for (let i = 0; i < arms.length; i++) for (let j = 0; j < i; j++) {
          const bend = Math.PI - Math.abs(mkTurn(arms[i].ang, arms[j].ang)); let same = false; arms[i].chain.own.forEach((_, src) => { if (arms[j].chain.own.has(src)) same = true; });
          if (bend <= BN_SHARP) pairs.push({ p: arms[i], q: arms[j], cost: bend - (same ? 8 * DEG : 0) });
        }
        pairs.sort((one, two) => one.cost - two.cost || one.p.i - two.p.i || one.q.i - two.q.i).forEach(({ p, q }) => { if (p.mate || q.mate) return; p.mate = q; q.mate = p; });
        // a line that turns back at another one without crossing it: both its parts end there, or its corner would lie on top
        const turns = arms.filter(arm => arm.mate && arm.i < arm.mate.i).map(arm => ({ i: arm.i, j: arm.mate.i, arm, bend: Math.PI - Math.abs(mkTurn(arm.ang, arm.mate.ang)) }));
        turns.forEach(p => { if (p.bend > 50 * DEG && turns.some(q => q !== p && q.bend < p.bend - 20 * DEG && !bnCross(p, q))) { p.arm.mate.mate = null; p.arm.mate = null; } });
      });
      /* strands: from arm to mate, from arm to mate */
      const strands = [], other = arm => (arm.side ? arm.chain.armA : arm.chain.armB);
      const pass = (st, arm, len) => { const one = { strand: st, node: arm.node, at: len, dir: Math.atan2(Math.sin(arm.mate.ang) - Math.sin(arm.ang), Math.cos(arm.mate.ang) - Math.cos(arm.ang)), level: null, i: Math.min(arm.i, arm.mate.i), j: Math.max(arm.i, arm.mate.i) }; st.passes.push(one); arm.node.passes.push(one); };
      const follow = first => {          // first: the arm by which the strand leaves its first node
        const st = { pts: [], closed: false, len: 0, line: 0, passes: [], start: null, end: null }, own = new Map(); let arm = first;
        for (;;) {
          const c = arm.chain; c.done = true;
          const pts = arm.side ? c.pts.slice().reverse() : c.pts; pts.forEach((p, i) => { if (i || !st.pts.length) st.pts.push(p); });
          c.own.forEach((v, src) => own.set(src, (own.get(src) || 0) + v)); for (let i = 1; i < pts.length; i++) st.len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          const far = other(arm); if (!far.mate) break;
          if (far.mate === first) { st.closed = true; if (st.pts.length > 1) st.pts.pop(); if (far.node.arms.length > 2) pass(st, far, st.len); break; }
          if (far.node.arms.length > 2) pass(st, far, st.len);
          arm = far.mate;
        }
        st.line = [...own].sort((p, q) => q[1] - p[1] || p[0] - q[0])[0][0]; strands.push(st); return { st, last: arm };
      };
      nodes.forEach(node => node.arms.forEach(arm => {
        if (arm.mate || arm.chain.done) return;
        const { st, last } = follow(arm), far = other(last).node;
        if (node.arms.length > 1) { st.start = node; node.ends.push({ strand: st, last: false }); } if (far.arms.length > 1) { st.end = far; far.ends.push({ strand: st, last: true }); }
      }));
      nodes.forEach(node => node.arms.forEach(arm => { if (!arm.chain.done) follow(arm); }));
      chains.forEach(c => { if (!c.ring || c.pts.length < 3) return; const p0 = c.pts[c.pts.length - 1]; let len = 0, was = p0; c.pts.forEach(p => { len += Math.hypot(p[0] - was[0], p[1] - was[1]); was = p; }); strands.push({ pts: c.pts, closed: true, len, line: [...c.own].sort((p, q) => q[1] - p[1])[0][0], passes: [], start: null, end: null }); });
      nodes.forEach(node => { node.cross = node.passes.filter(p => node.passes.some(q => bnCross(p, q))); });
      const broken = bnAlternate(strands, nodes, !!opts.swap), some = test => nodes.reduce((sum, n) => sum + (test(n) ? 1 : 0), 0);
      const stats = { strands: strands.length, closed: strands.filter(st => st.closed).length, crossings: some(n => n.cross.length > 1), multi: some(n => n.cross.length > 2), odd: some(n => n.odd), ends: some(n => n.ends.length > 0 && n.passes.length > 0), loose: some(n => n.arms.length === 1), touch: some(n => n.passes.length > 1 && n.cross.length < 2), broken };
      nodes.forEach(node => { delete node.arms; });
      return { strands, nodes, stats };
    }

    // Do two passes through one node really cross, or do they only touch? Seen round the node, their ends must take turns
    const bnCross = (p, q) => p !== q && (q.i > p.i && q.i < p.j) !== (q.j > p.i && q.j < p.j) && q.i !== p.i && q.j !== p.j;

    // Who is over: sets level of every pass and puts the top one first in node.cross. Gives back how many crossings do not alternate
    function bnAlternate(strands, nodes, swap) {
      const links = [], near = new Map(), flip = swap ? -1 : 1;
      nodes.forEach(node => node.cross.forEach(p => { p.level = 0; near.set(p, []); }));
      strands.forEach(st => {
        const list = st.passes.filter(p => p.level !== null), n = list.length;
        for (let i = 0; i < n - (st.closed && n > 2 ? 0 : 1); i++) { const p = list[i], q = list[(i + 1) % n]; links.push([p, q]); near.get(p).push(q); near.get(q).push(p); }
      });
      const simple = node => node.cross.length === 2, over = (p, level) => { p.level = level; p.node.cross.forEach(q => { if (q !== p) q.level = -level; }); };
      /* 1. from crossing to crossing: the next one is always the other way round */
      const parts = [], seen = new Set();
      const outer = bnOuter(strands);
      const grow = first => {
        const part = [], todo = [first.node]; over(first, 1); seen.add(first.node);
        while (todo.length) { const node = todo.shift(); part.push(node); node.cross.forEach(p => near.get(p).forEach(q => { if (seen.has(q.node) || !simple(q.node)) return; seen.add(q.node); over(q, -p.level); todo.push(q.node); })); }
        parts.push(part); return part;
      };
      nodes.forEach(node => {
        if (!simple(node) || seen.has(node)) return;
        const part = grow(node.cross[0]), hint = outer(node.cross[0].strand);
        // so that equal parts of a drawing come out equal: what counts is how the bands run along the outside
        const p = hint && simple(hint.pass.node) && part.includes(hint.pass.node) ? hint.pass : null;
        if (p && p.level !== hint.level) part.forEach(one => one.cross.forEach(q => { q.level = -q.level; }));
      });
      /* 2. three or more in one point: a pile in the order that suits the neighbours best */
      const wish = p => near.get(p).reduce((sum, q) => sum - (q.node === p.node ? 0 : q.level), 0);
      const lean = p => { const v = p.dir % Math.PI; return v < -1e-6 ? v + Math.PI : v; }, piles = nodes.filter(node => node.cross.length > 2);
      const pile = (node, value) => { node.cross.sort((p, q) => value(q) - value(p) || lean(p) - lean(q) || p.at - q.at); node.cross.forEach((p, i, all) => { p.level = i === 0 ? 1 : i === all.length - 1 ? -1 : 0; }); };
      piles.forEach(node => pile(node, () => 0));
      /* 3. small changes, as long as they make it better */
      const badness = node => { let sum = 0; node.cross.forEach(p => near.get(p).forEach(q => { if (q.node !== node) sum += p.level * q.level; })); return sum; };
      for (let round = 0; round < 24; round++) {
        let better = false;
        piles.forEach(node => { const was = badness(node), keep = node.cross.map(p => [p, p.level]); pile(node, wish); if (badness(node) < was) { better = true; return; } node.cross = keep.map(k => k[0]); keep.forEach(([p, level]) => { p.level = level; }); });
        if (piles.length) parts.forEach(part => { const mine = new Set(part); let sum = 0; part.forEach(node => node.cross.forEach(p => near.get(p).forEach(q => { if (!mine.has(q.node)) sum += p.level * q.level; }))); if (sum > 0) { better = true; part.forEach(node => node.cross.forEach(p => { p.level = -p.level; })); } });
        nodes.forEach(node => { if (simple(node) && badness(node) > 0) { better = true; node.cross.forEach(p => { p.level = -p.level; }); } });
        if (!better) break;
      }
      nodes.forEach(node => { node.cross.forEach(p => { p.level = p.level * flip || 0; }); if (swap && node.cross.length > 2) node.cross.reverse(); node.cross.sort((p, q) => q.level - p.level); });
      /* 4. what is left over: the crossings to leave out so that the rest alternates */
      const bad = links.filter(([p, q]) => p.level * q.level !== -1), count = new Map(), tell = (node, by) => count.set(node, (count.get(node) || 0) + by);
      bad.forEach(([p, q]) => { tell(p.node, 1); if (q.node !== p.node) tell(q.node, 1); });
      let open = bad, broken = 0;
      while (open.length) {
        let worst = null; count.forEach((v, node) => { if (v > 0 && (!worst || v > count.get(worst))) worst = node; });
        if (!worst) break;
        worst.broken = true; broken++;
        open = open.filter(([p, q]) => { if (p.node !== worst && q.node !== worst) return true; tell(p.node, -1); if (q.node !== p.node) tell(q.node, -1); return false; });
      }
      return broken;
    }
    // For a strand: the crossing nearest to the outermost place of everything that hangs together with it, and whether the strand should
    // be over there. The rule is the same for every part, wherever it lies and however it is turned: it depends on which side is outside.
    function bnOuter(strands) {
      const root = new Map(strands.map(st => [st, st])), find = st => { while (root.get(st) !== st) st = root.get(st); return st; }, best = new Map();
      strands.forEach(st => st.passes.forEach(p => { if (p.level !== null) p.node.cross.forEach(q => { const one = find(st), two = find(q.strand); if (one !== two) root.set(one, two); }); }));
      strands.forEach(st => { const key = find(st); st.pts.forEach((p, i) => { const b = best.get(key); if (!b || p[0] > b.x + 1e-6) best.set(key, { x: p[0], st, i }); }); });
      const known = new Map();
      return st => {
        const key = find(st); if (known.has(key)) return known.get(key);
        const { st: s, i } = best.get(key), n = s.pts.length, list = s.passes.filter(p => p.level !== null); let hint = null;
        if (list.length && n > 2) {
          let len = 0; for (let k = 1; k <= i; k++) len += Math.hypot(s.pts[k][0] - s.pts[k - 1][0], s.pts[k][1] - s.pts[k - 1][1]);
          const next = s.pts[i + 1] || (s.closed ? s.pts[0] : null), last = s.pts[i - 1] || (s.closed ? s.pts[n - 1] : null), turn = v => (v % TAU + TAU) % TAU, p = s.pts[i], a = next && Math.atan2(next[1] - p[1], next[0] - p[0]), b = last && Math.atan2(last[1] - p[1], last[0] - p[0]);
          const ahead = list.find(q => q.at > len + 1e-6) || (s.closed ? list[0] : null), back = [...list].reverse().find(q => q.at < len - 1e-6);
          // the outside is reached from the way ahead by turning one way (side 1) or the other; seen from the crossing it is the opposite way
          if (ahead && next) { const side = last ? (turn(-a) < turn(b - a) ? 1 : -1) : 1; hint = { pass: ahead, level: side > 0 ? -1 : 1 }; }
          else if (back && last) { const side = next ? (turn(-b) < turn(a - b) ? 1 : -1) : 1; hint = { pass: back, level: side > 0 ? -1 : 1 }; }
        }
        known.set(key, hint); return hint;
      };
    }

    // A width that leaves room between the bands: from the distance to the next line, asked at many places halfway between the crossings
    function bandWidth(net) {
      const segs = [], spots = [];
      net.strands.forEach(st => {
        const n = st.pts.length, all = st.closed ? n : n - 1, marks = [0, ...st.passes.map(p => p.at), st.len], stops = marks.slice(0, 1); let len = 0, k = 1;
        for (let i = 1; i < marks.length; i++) { const gap = marks[i] - marks[i - 1], parts = gap < 12 ? 1 : Math.round(gap / 4); for (let j = 1; j <= parts; j++) stops.push(marks[i - 1] + gap * j / parts); }
        for (let i = 0; i < all; i++) {
          const p = st.pts[i], q = st.pts[(i + 1) % n], part = Math.hypot(q[0] - p[0], q[1] - p[1]); segs.push(p[0], p[1], q[0], q[1]);
          for (; k < stops.length; k++) { const mid = (stops[k - 1] + stops[k]) / 2; if (mid > len + part) break; if (part > 0 && stops[k] - stops[k - 1] > 0.3) { const u = Math.max(0, (mid - len) / part); spots.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, -(q[1] - p[1]) / part, (q[0] - p[0]) / part, segs.length / 4 - 1]); } }
          len += part;
        }
      });
      const step = Math.max(1, Math.floor(spots.length / 300)), free = [];
      for (let k = 0; k < spots.length; k += step) {
        const [x, y, nx, ny, own] = spots[k]; let near = 16;
        for (let i = 0; i < segs.length; i += 4) {
          if (i / 4 === own) continue;
          const ax = segs[i] - x, ay = segs[i + 1] - y, bx = segs[i + 2] - x, by = segs[i + 3] - y, da = ax * ny - ay * nx, db = bx * ny - by * nx; if ((da > 0) === (db > 0)) continue;
          const u = da / (da - db), t = Math.abs((ax + (bx - ax) * u) * nx + (ay + (by - ay) * u) * ny); if (t > 0.06 && t < near) near = t;
        }
        free.push(near);
      }
      free.sort((p, q) => p - q);
      return Math.max(0.3, Math.min(3, 0.55 * (free.length ? free[Math.floor(free.length * 0.45)] : 3)));
    }

    /* ---------------- from strands to bands ---------------- */
    // The line d mm beside a strand, as { x, y, s }: s is how far along the strand that is. Where a tight bend leaves no room, it is left out
    function bnSide(st, d) {
      const n = st.pts.length, all = st.closed ? n : n - 1; let list = [], len = 0;
      for (let i = 0; i < all; i++) { const p = st.pts[i], q = st.pts[(i + 1) % n], part = Math.hypot(q[0] - p[0], q[1] - p[1]); if (part < 1e-7) continue; const ux = (q[0] - p[0]) / part, uy = (q[1] - p[1]) / part; list.push({ ux, uy, x0: p[0] - uy * d, y0: p[1] + ux * d, x1: q[0] - uy * d, y1: q[1] + ux * d, s0: len, s1: len + part, px: q[0], py: q[1] }); len += part; }
      const corner = (one, two) => {      // where the line beside one piece goes over into the line beside the next
        const cross = one.ux * two.uy - one.uy * two.ux, dot = one.ux * two.ux + one.uy * two.uy, s = one.s1 <= two.s0 + 1e-9 ? (one.s1 + two.s0) / 2 : one.s1;
        if (Math.abs(cross) < 1e-6 && dot > 0) return [{ x: (one.x1 + two.x0) / 2, y: (one.y1 + two.y0) / 2, s }];
        if (1 + dot < 0.125) { if (cross * d < 0) { const k = Math.abs(d); return [{ x: one.x1 + one.ux * k, y: one.y1 + one.uy * k, s }, { x: two.x0 - two.ux * k, y: two.y0 - two.uy * k, s }]; } if (Math.abs(cross) < 1e-3) return [{ x: one.x1, y: one.y1, s }, { x: two.x0, y: two.y0, s }]; }
        const t = ((two.x0 - one.x0) * two.uy - (two.y0 - one.y0) * two.ux) / cross; return [{ x: one.x0 + one.ux * t, y: one.y0 + one.uy * t, s }];
      };
      let joints = [];
      for (let round = 0; round < 80 && list.length; round++) {
        const m = list.length; joints = list.map((one, i) => (i < m - 1 || (st.closed && m > 2) ? corner(one, list[(i + 1) % m]) : null));
        const keep = list.filter((one, i) => {
          const p = i > 0 ? joints[i - 1] : st.closed && m > 2 ? joints[m - 1] : null, q = joints[i], a = p ? p[p.length - 1] : { x: one.x0, y: one.y0 }, b = q ? q[0] : { x: one.x1, y: one.y1 };
          one.back = (b.x - a.x) * one.ux + (b.y - a.y) * one.uy; return one.back >= -1e-9;
        });
        if (keep.length === m) break;
        // the piece that runs back the most goes first; its neighbours may be all right after that
        const drop = new Set(); list.forEach((one, i) => { if (one.back >= -1e-9) return; const p = list[(i + m - 1) % m], q = list[(i + 1) % m]; if (!(p.back < one.back) && !(q.back < one.back) && !drop.has(p)) drop.add(one); });
        const left = list.filter(one => !drop.has(one)); if (left.length < (st.closed ? 3 : 1)) break; list = left;
      }
      const out = [], m = list.length; if (!m) return out;
      if (!st.closed) out.push({ x: list[0].x0, y: list[0].y0, s: 0 });
      joints.forEach(j => { if (j) out.push(...j); });
      if (!st.closed) out.push({ x: list[m - 1].x1, y: list[m - 1].y1, s: st.len });
      if (st.closed && out.length) out.unshift(out.pop());
      out.forEach((p, i) => { if (st.closed && i === 0 && p.s > st.len / 2) p.s -= st.len; });
      return out;
    }
    // The part of such a side line from s0 to s1. Closed strands run on; an open one is made longer straight on at its ends
    function bnSlice(side, st, s0, s1) {
      const n = side.length, out = []; if (n < 2) return out;
      const at = (p, q, s) => { const u = q.s - p.s > 1e-9 ? (s - p.s) / (q.s - p.s) : 0; return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, s }; };
      const add = p => { const b = out[out.length - 1]; if (!b || Math.abs(b.x - p.x) > 1e-7 || Math.abs(b.y - p.y) > 1e-7) out.push(p); };
      const run = (list, off) => { for (let i = 1; i < list.length; i++) { const p = { x: list[i - 1].x, y: list[i - 1].y, s: list[i - 1].s + off }, q = { x: list[i].x, y: list[i].y, s: list[i].s + off }; if (q.s < s0 || p.s > s1) continue; add(p.s < s0 ? at(p, q, s0) : p); add(q.s > s1 ? at(p, q, s1) : q); } };
      if (st.closed) { const ring = side.concat([Object.assign({}, side[0], { s: side[0].s + st.len })]); for (let turn = Math.floor((s0 - ring[0].s) / st.len); turn * st.len + ring[0].s <= s1; turn++) run(ring, turn * st.len); return out; }
      const more = (p, q, s) => { const len = Math.hypot(q.x - p.x, q.y - p.y) || 1, k = Math.abs(s - p.s) / len; return { x: p.x + (p.x - q.x) * k, y: p.y + (p.y - q.y) * k, s }; };
      if (s0 < side[0].s - 1e-9) add(more(side[0], side[1], s0));
      run(side, 0);
      if (s1 > side[n - 1].s + 1e-9) add(more(side[n - 1], side[n - 2], s1));
      return out;
    }
    // Where two such lines meet: [{ x, y, s, o }], s on the first, o on the second
    function bnMeet(one, two) {
      const out = [];
      for (let i = 1; i < one.length; i++) for (let j = 1; j < two.length; j++) {
        const p = one[i - 1], q = one[i], a = two[j - 1], b = two[j], rx = q.x - p.x, ry = q.y - p.y, sx = b.x - a.x, sy = b.y - a.y, den = rx * sy - ry * sx; if (Math.abs(den) < 1e-12) continue;
        const t = ((a.x - p.x) * sy - (a.y - p.y) * sx) / den, u = ((a.x - p.x) * ry - (a.y - p.y) * rx) / den; if (t < -1e-7 || t > 1 + 1e-7 || u < -1e-7 || u > 1 + 1e-7) continue;
        out.push({ x: p.x + rx * t, y: p.y + ry * t, s: p.s + (q.s - p.s) * t, o: a.s + (b.s - a.s) * u });
      }
      return out;
    }

    /**
     * bandPieces(net, opts) -> { pieces, tight }
     * opts.w    the width of the bands in mm          opts.gap  mm that stay free on both sides of the upper band (standard 0)
     * opts.cut  false: no band is cut, every strand is one piece (for double lines and for bands that flow together)
     * opts.edge the outline of the drawing, a list of points: strands that end on it are made a little longer; cut the result to it
     *
     * pieces    { strand, loops, sides, ends, mid }
     *           loops  the outline: one list of points, or two for a closed band that nowhere goes under (its outside and its inside)
     *           sides  the two long edges as open lines [[x, y] ...] (closed: true on a list that runs round)
     *           ends   the short edges to draw as well: loose ends, and the cuts when there is a gap. Without a gap a cut lies exactly on
     *                  the edge of the upper band, so that edge closes the piece already
     *           mid    the middle line of the piece; from, to: how far along the strand it begins and ends (mm)
     * tight     how many pieces had no room left: the bands are too wide there
     */
    function bandPieces(net, opts) {
      const half = opts.w / 2, gap = Math.max(0, opts.gap || 0), h = half + gap, sides = new Map(), pieces = []; let tight = 0;
      const sideOf = (st, d) => { const key = d.toFixed(5); if (!sides.has(st)) sides.set(st, new Map()); const m = sides.get(st); if (!m.has(key)) m.set(key, bnSide(st, d)); return m.get(key); };
      const loop = opts.edge && opts.edge.length > 2 ? opts.edge : null, onEdge = p => !!loop && loop.some((q, i) => { const r = loop[(i + 1) % loop.length]; return mkSegDist(p[0], p[1], q[0], q[1], r[0], r[1]) < 0.12; });
      // Where the strand st, at mm a and running in direction dir, comes under the bands in overs. want: 1 coming, 2 going, 3 both.
      const cutAt = (st, a, dir, overs, want) => {
        const cut = { a, in: [null, null], out: [null, null] };
        overs.forEach(o => {
          const cross = Math.sin(dir - o.dir), sin = Math.max(0.12, Math.abs(cross)), reach = Math.min(12 * h, (h * (1 + Math.abs(Math.cos(dir - o.dir)))) / sin * 1.35 + 0.6 * opts.w), first = cross > 0 ? -1 : 1;
          const edges = [first, -first].map(sg => bnSlice(sideOf(o.strand, sg * h), o.strand, o.at - reach, o.at + reach));
          [half, -half].forEach((d, k) => {
            const mine = bnSlice(sideOf(st, d), st, a - reach, a + reach);
            [['in', 0, 1], ['out', 1, 2]].forEach(([key, n, bit]) => {
              if (!(want & bit)) return;
              const hits = bnMeet(mine, edges[n]).sort((p, q) => Math.abs(p.s - a) - Math.abs(q.s - a)); let hit = hits[0];
              if (hit) { hit.over = o; hit.sg = (n ? -first : first) * h; }
              else { const s = a + (n ? 1 : -1) * h / sin, p = bnSlice(sideOf(st, d), st, Math.min(s, a), Math.max(s, a)); hit = p.length ? Object.assign({ over: null }, n ? p[p.length - 1] : p[0]) : { x: 0, y: 0, s: a, over: null }; }
              if (!cut[key][k] || (n ? hit.s > cut[key][k].s : hit.s < cut[key][k].s)) cut[key][k] = hit;
            });
          });
        });
        return cut;
      };
      // The short edge between two points on the upper bands, without those points
      const across = (p, q) => {
        if (!p.over || !q.over) return [];
        if (p.over === q.over && p.sg === q.sg) { const lo = Math.min(p.o, q.o), hi = Math.max(p.o, q.o), list = sideOf(p.over.strand, p.sg), st = p.over.strand, out = bnSlice(list, st, lo, hi).slice(1, -1).map(v => [v.x, v.y]); return p.o > q.o ? out.reverse() : out; }
        const reach = 6 * h, one = bnSlice(sideOf(p.over.strand, p.sg), p.over.strand, p.o - reach, p.o + reach), two = bnSlice(sideOf(q.over.strand, q.sg), q.over.strand, q.o - reach, q.o + reach);
        const hit = bnMeet(one, two).sort((u, v) => Math.hypot(u.x - p.x, u.y - p.y) + Math.hypot(u.x - q.x, u.y - q.y) - Math.hypot(v.x - p.x, v.y - p.y) - Math.hypot(v.x - q.x, v.y - q.y))[0];
        return hit && Math.hypot(hit.x - p.x, hit.y - p.y) < 3 * h ? [[hit.x, hit.y]] : [];
      };
      const xy = list => list.map(p => [p.x, p.y]);
      net.strands.forEach(st => {
        const L = sideOf(st, half), R = sideOf(st, -half); if (L.length < 2 || R.length < 2) { tight++; return; }
        const mid = st.pts.reduce((out, p, i) => { const q = out[i - 1]; out.push({ x: p[0], y: p[1], s: q ? q.s + Math.hypot(p[0] - q.x, p[1] - q.y) : 0 }); return out; }, []);
        const cuts = [];
        if (opts.cut !== false) st.passes.forEach(p => { if (p.level === null || p === p.node.cross[0]) return; const overs = p.node.cross.slice(0, p.node.cross.indexOf(p)).filter(q => bnCross(p, q)); if (overs.length) cuts.push(cutAt(st, p.at, p.dir, overs, 3)); });
        cuts.sort((p, q) => p.a - q.a);
        if (st.closed && !cuts.length) {
          const one = Object.assign(xy(L), { closed: true }), two = Object.assign(xy(R), { closed: true }), line = Object.assign(st.pts.slice(), { closed: true });
          pieces.push({ strand: st, loops: [one.slice(), two.slice().reverse()], sides: [one, two], ends: [], mid: line, from: 0, to: st.len }); return;
        }
        // from one place to the next: { L, R } the points on both sides, or a plain end
        const stops = [];
        if (st.closed) cuts.forEach((c, i) => { const next = cuts[(i + 1) % cuts.length], off = i === cuts.length - 1 ? st.len : 0; stops.push([c.out, next.in.map(p => Object.assign({}, p, { s: p.s + off })), false, false]); });
        else {
          const end = last => {
            const node = last ? st.end : st.start, tip = st.pts[last ? st.pts.length - 1 : 0], two = st.pts[last ? st.pts.length - 2 : 1], s = last ? st.len : 0, dir = last ? Math.atan2(tip[1] - two[1], tip[0] - two[0]) : Math.atan2(two[1] - tip[1], two[0] - tip[0]);
            if (opts.cut !== false && node && node.passes.length) return { at: cutAt(st, s, dir, node.passes, last ? 1 : 2)[last ? 'in' : 'out'], cap: false };
            if (onEdge(tip)) { const far = last ? s + opts.w * 1.5 : s - opts.w * 1.5; return { at: [L, R].map(side => { const list = bnSlice(side, st, Math.min(s, far), Math.max(s, far)); return Object.assign({ over: null }, last ? list[list.length - 1] : list[0]); }), cap: false }; }
            return { at: [L, R].map(side => Object.assign({ over: null }, side[last ? side.length - 1 : 0])), cap: !node || opts.cut !== false };
          };
          let from = end(false); cuts.forEach(c => { stops.push([from.at, c.in, from.cap, false]); from = { at: c.out, cap: false }; });
          const to = end(true); stops.push([from.at, to.at, from.cap, to.cap]);
        }
        stops.forEach(([from, to, capA, capB]) => {
          const run = [L, R].map((side, k) => {
            const a = from[k], b = to[k]; if (b.s <= a.s + 1e-6) return null;
            const list = bnSlice(side, st, a.s, b.s).slice(1, -1).filter(p => p.s > a.s + 1e-6 && p.s < b.s - 1e-6); return [[a.x, a.y], ...list.map(p => [p.x, p.y]), [b.x, b.y]];
          });
          if (!run[0] || !run[1]) { tight++; if (!run[0] && !run[1]) return; run.forEach((one, k) => { if (!one) run[k] = [[(from[k].x + to[k].x) / 2, (from[k].y + to[k].y) / 2]]; }); }
          const head = across(to[0], to[1]), tail = across(from[1], from[0]), ends = [];
          if (capB || (gap > 0 && to[0].over)) ends.push([run[0][run[0].length - 1], ...head, run[1][run[1].length - 1]]);
          if (capA || (gap > 0 && from[0].over)) ends.push([run[1][0], ...tail, run[0][0]]);
          const a = (from[0].s + from[1].s) / 2, b = (to[0].s + to[1].s) / 2;
          pieces.push({ strand: st, loops: [[...run[0], ...head, ...run[1].slice().reverse(), ...tail]], sides: run.filter(one => one.length > 1), ends, mid: b > a ? xy(bnSlice(mid, st, a, b)) : [], from: a, to: b });
        });
      });
      return { pieces, tight };
    }

    /* ---------------- the effect ---------------- */
    const BN_SETS = {
      jewel: ['#1f4e8c', '#d9a93a', '#a5322b', '#1f7a5c', '#6b3f86', '#d97b35', '#2b8ca3', '#8c5a2b'],
      earth: ['#b5651d', '#e3c58b', '#7a4a2b', '#93a36b', '#c98a5b', '#5f6b52', '#d8b26e', '#8f3f2a'],
      pastel: ['#a9c4e0', '#f2d7a0', '#efb6b0', '#b9d9bf', '#cdbbe3', '#f5c9a5', '#aad9dc', '#d9cbb8'],
      grey: ['#f2f2f2', '#b8b8b8', '#7d7d7d', '#d6d6d6', '#989898', '#5c5c5c']
    };
    const BN = { notes: new Map(), host: null, shown: '' };
    const bnWeave = P => P.look === 'weave';
    const BN_PARAMS = [
      gS('look', 'What the lines become', 'weave', [['weave', 'Bands, over and under'], ['outline', 'Bands that flow together'], ['double', 'Double lines']], { tip: 'Bands that go over and under each other in turn, bands that run into each other like roads, or simply two lines instead of one.' }),
      gR('w', 'Width of the bands (%)', 100, 20, 250, 5, { on: P => !P.mm, tip: 'At 100 the width is chosen to suit the spaces in this drawing. Its size in mm stands below.' }),
      gR('edge', 'Outline (mm)', 0.35, 0, 2, 0.05, { tip: 'How thick the lines along both edges of the bands are. On very narrow bands they are made thinner. At 0 there is only the colour.' }),
      gR('gap', 'Gap at the crossings (%)', 0, 0, 60, 5, { on: bnWeave, tip: 'Leaves some space on both sides of the upper band, compared with the width of the bands.' }),
      gS('fill', 'Colour of the bands', 'paper', [['paper', 'Light, like paper'], ['line', 'Colour of the lines'], ['strand', 'Each strand another colour'], ['kind', 'Equal strands the same colour'], ['none', 'None: only the outlines']], { on: P => P.look !== 'double', tip: 'A strand is one band, followed through all its crossings. Equal strands have the same length and the same number of crossings.' }),
      gS('set', 'Set of colours', 'jewel', [['jewel', 'Jewel colours'], ['earth', 'Earth colours'], ['pastel', 'Pastel colours'], ['grey', 'Greys']], { on: P => bnWeave(P) && (P.fill === 'strand' || P.fill === 'kind'), tip: 'The colours that the strands take in turn.' }),
      gB('swap', 'Swap over and under', false, { on: bnWeave, tip: 'Every band that went over a crossing now goes under it.' }),
      gR('mm', 'Fixed width (mm, 0 = automatic)', 0, 0, 12, 0.1, { adv: true, tip: 'Gives the bands exactly this width, whatever the drawing. At 0 the setting in % above counts.' }),
      gS('ink', 'Colour of the outline', 'auto', [['auto', 'Automatic'], ['line', 'Colour of the lines'], ['dark', 'Dark brown'], ['light', 'Light, like paper']], { adv: true, tip: 'Automatic takes the colour of the lines, and a light one when the bands themselves have that colour.' }),
      gB('mid', 'A thin line along the middle', false, { adv: true, tip: 'Draws one more fine line in the middle of every band.' }),
      gS('frame', 'Line round the drawing', 'line', [['line', 'Stays a line'], ['band', 'Becomes a band too']], { adv: true, tip: 'The frame can stay as it is, or become a band under which the others end.' }),
      gB('faint', 'Leave faint lines as they are', true, { adv: true, tip: 'Thin, see-through helping lines are not made into bands.' }),
      gR('join', 'Crossings taken as one point (mm)', 0.3, 0.1, 2, 0.1, { adv: true, tip: 'When crossings lie closer together than this, they count as one point where several bands meet.' })
    ];
    const bnStyle = (col, a, lw) => { const c = parseColour(col); return { r: c.r, g: c.g, b: c.b, a: c.a * (a == null ? 1 : a), lw: lw || 1, cap: 'round', join: 'round', dash: [] }; };
    const bnPath = (lists, closed) => lists.flatMap(pts => (pts.length > 1 ? [...pts.map((p, i) => [i ? 'L' : 'M', p[0], p[1]]), ...(closed || pts.closed ? [['Z']] : [])] : []));
    // The words under the settings belong to a drawing: found again by everything that decides how it looks
    const bnKey = () => JSON.stringify(state, (k, v) => (TRANSIENT_KEYS.has(k) || k === 'paper' || k === 'guideOpacity' || k === 'showInstruments' || k === 'showDual' || k === 'pxPerMM' ? undefined : v));
    function bnRemember(list) { BN.notes.delete(bnKey()); BN.notes.set(bnKey(), list); if (BN.notes.size > 12) BN.notes.delete(BN.notes.keys().next().value); }
    function bnSay() {
      const list = state.fx.bands.on ? BN.notes.get(bnKey()) || [] : [], text = JSON.stringify(list);
      if (!BN.host || text === BN.shown) return;
      BN.shown = text; BN.host.innerHTML = '';
      list.forEach(one => { const p = document.createElement('p'); p.textContent = one; BN.host.appendChild(p); });
    }
    function bnWords(stats, w, tight, weave) {
      const list = [`The bands are ${+w.toFixed(2)} mm wide.`];
      if (weave) {
        if (!stats.crossings) list.push(`Bands: ${stats.strands}. Nothing crosses here, so there is nothing to go over or under.`);
        else if (!stats.broken) list.push(`Bands: ${stats.strands}, crossings: ${stats.crossings}. Over and under alternate all along every band.`);
        else list.push(`Bands: ${stats.strands}, crossings: ${stats.crossings}. Crossings where over and under could not alternate: ${stats.broken}.`);
        if (stats.multi) list.push(`Points where three or more bands cross: ${stats.multi}. They lie in a pile there.`);
        if (stats.ends) list.push(`Points where a band ends under another one: ${stats.ends}.`);
        if (tight) list.push(`Places where the bands are too wide for the space between two crossings: ${tight}. Make them narrower.`);
      }
      return list;
    }

    /**
     * bnRun(ops, P, info): the effect on recorded ops, as fxStage wants it
     * bnRead(ops, P, isGuide) -> { lines, clip, taken }: the lines that become bands, their common edge, and the ops they came from
     */
    function bnRead(ops, P, isGuide) {
      const frames = { save: 1, restore: 1, clip: 1 }, take = new Set(ops.filter(op => op.t === 'stroke' && !isGuide(op) && (!P.faint || op.s.a >= 0.6)));
      const read = () => mkRead(ops.filter(op => frames[op.t] || take.has(op)), 0.02);
      let got = read();
      const clip = got.clip ? mkClip([got.clip.pts]) : null;
      if (clip && P.frame === 'line') { let some = false; take.forEach(op => { const pieces = mkPieces(op.d, 0.02); if (pieces.length && mkOnEdge(pieces, clip)) { take.delete(op); some = true; } }); if (some) got = read(); }
      const whole = clip && P.frame === 'band' && got.lines.some(l => l.closed && mkOnEdge([l], clip));    // the frame is a band itself: the others end under it
      return { lines: got.lines, clip: clip && !whole ? clip.loops[0] : null, taken: take };
    }
    function bnRun(ops, P, info) {
      if (!info.last) return ops;
      if (mtWoven()) { bnRemember(['This drawing has woven bands of its own. Switch those off to use this effect.']); return ops; }
      const { lines, clip, taken } = bnRead(ops, P, info.isGuide); if (!lines.length) { bnRemember(['There are no lines here to make bands of.']); return ops; }
      const net = bandStrands(lines, { join: P.join, swap: P.swap });
      if (net.tooMany) { bnRemember(['This drawing has too many lines for bands. It stays as it is.']); return ops; }
      const w = P.mm > 0 ? P.mm : bandWidth(net) * P.w / 100, weave = P.look === 'weave', made = bandPieces(net, { w, gap: weave ? w * P.gap / 100 : 0, cut: weave, edge: clip }), out = [];
      const lineCol = st => lines[st.line].col, edge = Math.min(P.edge, w * 0.22), fill = P.look === 'double' ? 'none' : !weave && (P.fill === 'strand' || P.fill === 'kind') ? 'paper' : P.fill, pale = '#fbf3dd';
      const kinds = [], kindOf = new Map(), set = BN_SETS[P.set] || BN_SETS.jewel;
      if (fill === 'kind') [...net.strands].sort((p, q) => q.len - p.len).forEach(st => { const n = st.passes.filter(p => p.level !== null).length; let k = kinds.findIndex(o => o.closed === st.closed && o.n === n && Math.abs(o.len - st.len) < 0.012 * o.len + 0.05); if (k < 0) { k = kinds.length; kinds.push({ closed: st.closed, n, len: st.len }); } kindOf.set(st, k); });
      const number = new Map(net.strands.map((st, i) => [st, i])), colOf = st => (fill === 'paper' ? pale : fill === 'line' ? lineCol(st) : set[(fill === 'kind' ? kindOf.get(st) : number.get(st)) % set.length]);
      const inkOf = st => (P.ink === 'dark' ? '#3a2412' : P.ink === 'light' || (P.ink === 'auto' && fill === 'line') ? pale : lineCol(st));
      const put = (lists, col, lw, closed) => { const d = bnPath(lists, closed); if (d.length) out.push({ t: 'stroke', d, s: bnStyle(col, 1, lw) }); }, byInk = new Map(), ink = (st, lists) => { const col = inkOf(st); if (!byInk.has(col)) byInk.set(col, []); byInk.get(col).push(...lists.filter(one => one.length > 1)); };
      if (clip) out.push({ t: 'save' }, { t: 'clip', d: bnPath([clip], true) });
      if (P.look === 'outline') {
        // all bands of one colour as one shape: only its outer edge is drawn
        const loops = made.pieces.flatMap(pc => pc.loops); net.nodes.forEach(node => { if (node.ends.length > 1 && !node.passes.length) loops.push(Array.from({ length: 24 }, (_, i) => [node.x + w / 2 * Math.cos(i * TAU / 24), node.y + w / 2 * Math.sin(i * TAU / 24)])); });
        const shapes = mkRegion([loops.map(pts => mkThin(pts, 0.01)).filter(pts => pts.length > 2)], a => a !== 0, 0.004), rings = shapes.flatMap(s => [s.pts, ...s.holes]), col = lineCol(net.strands[0]);
        if (fill !== 'none') out.push({ t: 'fill', d: bnPath(rings, true), s: bnStyle(fill === 'line' ? col : pale) });
        if (edge > 0) put(rings, inkOf(net.strands[0]), edge, true);
      } else {
        if (fill !== 'none') made.pieces.forEach(pc => out.push({ t: 'fill', d: bnPath(pc.loops, true), s: bnStyle(colOf(pc.strand)) }));
        if (edge > 0) { made.pieces.forEach(pc => ink(pc.strand, pc.sides.concat(pc.ends))); byInk.forEach((lists, col) => put(lists, col, edge)); }
      }
      if (P.mid) { byInk.clear(); made.pieces.forEach(pc => ink(pc.strand, [pc.mid])); byInk.forEach((lists, col) => put(lists, col, Math.max(0.08, (edge || w * 0.15) * 0.5))); }
      if (clip) out.push({ t: 'restore' });
      bnRemember(bnWords(net.stats, w, made.tight, weave));
      // in the place of the last line that became a band, outside every clip, so that words and dots drawn later stay on top
      let depth = 0, spot = ops.length, seen = false;
      for (let i = 0; i < ops.length; i++) { const op = ops[i]; if (op.t === 'save') depth++; else if (op.t === 'restore') depth--; if (taken.has(op)) { seen = true; spot = -1; } if (seen && spot < 0 && depth === 0) spot = i + 1; }
      if (spot < 0) spot = ops.length;
      const res = []; ops.forEach((op, i) => { if (i === spot) res.push(...out); if (!taken.has(op)) res.push(op); }); if (spot === ops.length) res.push(...out);
      return res;
    }

    fxStage({
      id: 'bands', name: 'Bands, over and under', order: 70, params: BN_PARAMS, run: bnRun,
      tip: 'The lines of the finished drawing become bands that pass over and under each other, double lines, or outlined bands.',
      panel(body) { BN.host = document.createElement('div'); BN.host.className = 'text-xs text-amber-100/85'; BN.host.setAttribute('role', 'status'); body.appendChild(BN.host); BN.shown = ''; FX.sync.push(bnSay); }
    });
    // Takes no pointer: it only brings the words up to date after each drawing on the screen
    canvasTool({ id: 'bands', active: () => !!BN.host && FX.modes.includes(state.mode), overlay() { bnSay(); } });
