    /**
     * ============================================================================
     * V11 LABYRINTH DESIGNER (idea 47)
     * One path, no branches. gtlMake(P, R) gives everything in mm from the middle (0, 0) of the circles, before it is placed on the page:
     *   path     the middle line of the path from outside to the goal, runs: which circuit every point belongs to (0 = on the way)
     *   walls    the middle lines of the walls, each as parts: { arc: [cx, cy, r, a0, a1] } or { line: [x0, y0, x1, y1] }, with pts
     *   solid    the walls with their real width, as one closed outline: the disc with the path cut out. That is one piece, because the
     *            path begins outside and ends inside.
     *
     * THE MEDIEVAL KIND lies on circles, cut by four axes. GTL_WAYS lists the pieces of the path: circuit (1 is the outermost), direction
     *   (+ clockwise from the entrance, - back) and length in quarters. The path turns back at the end of each piece.
     *   The order of eleven circuits is that of the labyrinth in the floor of Chartres Cathedral: 5-6-11-10-9-8-7-8-9-10-11-10-9-8-7-6-5-4-3-2-1-2-3-4-5-4-3-2-1-6-7.
     *   With pieces of one or two quarters it fits into the four quarters in exactly one way (searched by computer). The ones with
     *   3, 5 and 7 circuits were found by the same search and follow the same rules; they are not copies of old ones.
     *   At the entrance axis a turn may lie round another one: the outer lies nearer to the axis (lane 0), the inner in lane 1.
     * THE CLASSICAL KIND grows from a seed: a cross, angles and four dots (g = 1, 2, 3, 4 angles deep: 3, 7, 11, 15 circuits). The
     *   ends of the seed are joined in turn, from the top outwards. Laid out with compass arcs round five fixed points.
     * Names that start with gtl are for this file only.
     * ============================================================================
     */
    const GTL_ID = 'labyrinth-designer';
    const GTL_WAYS = {
      3: '3+1 2-1 1+2 2-1 3+2 2-1 1+2 2-1 3+1',
      5: '5+2 4-2 3+1 2-1 1+2 2-1 3+2 4-1 5+2 4-1 3+1 2-2 1+2',
      7: '7+2 6-2 5+1 4-1 3+1 2-1 1+2 2-1 3+2 4-2 5+2 6-1 7+2 6-1 5+1 4-1 3+1 2-2 1+2',
      11: '5+1 6-1 11+2 10-2 9+1 8-1 7+2 8-1 9+2 10-1 11+2 10-1 9+1 8-2 7+1 6-2 5+1 4-2 3+1 2-1 1+2 2-1 3+2 4-1 5+2 4-1 3+1 2-2 1+2 6-1 7+1'
    };
    const gtlWay = n => GTL_WAYS[n].split(' ').map(word => { const m = /(\d+)([+-])(\d)/.exec(word); return [+m[1], m[2] === '+' ? +m[3] : -m[3]]; });
    const gtlMod = v => ((v % 4) + 4) % 4;

    /* ---------------- corners and shapes ---------------- */
    // Rounds the marked corners (p[2] = radius) of an open line: the same length is taken off on both sides, then an arc
    function gtlRound(pts) {
      const n = pts.length, far = [0]; for (let i = 1; i < n; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      // two corners close together share the length between them
      const bends = []; pts.forEach((p, i) => { if (p[2] && i && i < n - 1) bends.push({ i, r: p[2] }); });
      bends.forEach((one, i) => { const before = far[one.i] - (i ? far[bends[i - 1].i] : 0), after = (i + 1 < bends.length ? far[bends[i + 1].i] : far[n - 1]) - far[one.i], share = (room, other) => (other ? Math.min(1, room * 0.999 / (one.r + other.r)) : Math.min(1, room / one.r)); one.k = Math.min(share(before, bends[i - 1]), share(after, bends[i + 1])); });
      const size = new Map(bends.map(one => [one.i, one.r * one.k]));
      const at = s => { let lo = 0, hi = n - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (far[mid] <= s) lo = mid; else hi = mid; } const t = (s - far[lo]) / (far[hi] - far[lo] || 1); return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t]; };
      const out = []; let last = -1;
      const upTo = s => { for (let i = 0; i < n; i++) if (far[i] > last + 1e-7 && far[i] < s - 1e-7) out.push([pts[i][0], pts[i][1], pts[i][3] || 0]); last = Math.max(last, s); };
      out.push([pts[0][0], pts[0][1], pts[0][3] || 0]); last = 0;
      for (let i = 1; i < n - 1; i++) {
        const r = size.get(i); if (!r) continue;
        const a = at(far[i] - r), b = at(far[i] + r), c = at(far[i] - r * 0.98), len = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
        upTo(far[i] - r); gthTangentArc(a, [(c[0] - a[0]) / len, (c[1] - a[1]) / len], b).forEach(p => out.push([p[0], p[1], pts[i][3] || 0])); last = far[i] + r;
      }
      upTo(far[n - 1]); out.push([pts[n - 1][0], pts[n - 1][1], pts[n - 1][3] || 0]);
      return out.filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-6);
    }
    // Round r about the middle, clockwise from angle a0 to a1 (0 = the entrance, below): a circle, or a polygon with that inner radius
    function gtlRim(shape, r, a0, a1) {
      const put = (a, k) => [-k * Math.sin(a), k * Math.cos(a)];
      if (shape === 'round') return gthArc(0, 0, r, Math.PI / 2 + a0, Math.PI / 2 + a1);
      const m = shape === 'square' ? 4 : 8, step = TAU / m, far = a => { const off = a - Math.round(a / step) * step; return r / Math.cos(off); }, out = [put(a0, far(a0))], way = a1 >= a0 ? 1 : -1;
      const corners = []; for (let k = Math.ceil(Math.min(a0, a1) / step - 0.5 + 1e-9); (k + 0.5) * step < Math.max(a0, a1) - 1e-9; k++) corners.push((k + 0.5) * step);
      if (way < 0) corners.reverse(); corners.forEach(a => out.push(put(a, r / Math.cos(step / 2)))); out.push(put(a1, far(a1)));
      return out;
    }
    // The angle at which the rim r is side away from axis k (clockwise is plus)
    const gtlAngle = (shape, r, k, side) => k * Math.PI / 2 + (shape === 'round' ? Math.asin(Math.max(-1, Math.min(1, side / r))) : Math.atan2(side, r));
    // Radius along the axis, side away from it
    const gtlOn = (k, r, side) => { const a = k * Math.PI / 2; return [-r * Math.sin(a) - side * Math.cos(a), r * Math.cos(a) - side * Math.sin(a)]; };
    const gtlLevel = (shape, r, side) => (shape === 'round' ? Math.sqrt(Math.max(0, r * r - side * side)) : r);   // where the rim r lies on a line beside the axis

    /* ---------------- the medieval kind ---------------- */
    // The turns: every one on axis k, on its side s (+1 the clockwise side), from circuit lo to hi (0 = outside, n + 1 = the middle), in lane
    function gtlTurns(way, n) {
      const turns = [{ k: 0, s: 1, lo: 0, hi: way[0][0], at: -1 }]; let axis = 0;
      way.forEach(([ring, len], i) => { axis += len; const next = i + 1 < way.length ? way[i + 1][0] : n + 1; turns.push({ k: gtlMod(axis), s: len > 0 ? -1 : 1, lo: Math.min(ring, next), hi: Math.max(ring, next), at: i }); });
      turns.forEach(one => { one.lane = turns.filter(two => two !== one && two.k === one.k && two.s === one.s && two.lo < one.lo && two.hi > one.hi).length; });
      return turns;
    }
    function gtlMedieval(P, Rout) {
      const n = +P.medc, way = gtlWay(n), turns = gtlTurns(way, n), shape = P.outline, wall = P.wall / 100, Rc = Rout * Math.max(P.centre / 100, 1.7 / (n + 1.7)), pitch = (Rout - Rc) / (n + wall / 2), w = wall * pitch, rim = m => Rc + (n - m) * pitch, mid = i => Rc + (n - i + 0.5) * pitch;
      const soft = P.turn === 'round' ? pitch / 2 * 0.999 : 0, side = t => t.s * (t.lane + 0.5) * pitch, pts = [];
      const add = (p, r, ring) => pts.push([p[0], p[1], r || 0, ring || 0]);
      // the path
      add(gtlOn(0, rim(0) + pitch * 0.7, side(turns[0]))); let axis = 0;
      way.forEach(([ring, len], i) => {
        const from = turns[i], to = turns[i + 1], r = mid(ring), a0 = gtlAngle(shape, r, 0, side(from)) + axis * Math.PI / 2, a1 = gtlAngle(shape, r, 0, side(to)) + (axis + len) * Math.PI / 2, line = gtlRim(shape, r, a0, a1);
        line.forEach((p, j) => { const end = j === 0 || j === line.length - 1; add(p, end ? soft : shape !== 'round' && P.turn === 'round' ? pitch * 0.3 : 0, ring); });
        axis += len;
      });
      add(gtlOn(0, Math.max(0, Rc * 0.55), side(turns[turns.length - 1])));
      const path = gtlRound(pts);
      // the circles of the walls, open where a turn passes through them
      const walls = [];
      for (let m = 0; m <= n; m++) {
        const r = rim(m), gaps = [];
        for (let k = 0; k < 4; k++) { const cut = s => Math.max(-1, ...turns.filter(t => t.k === k && t.s === s && t.lo <= m && t.hi > m).map(t => t.lane)); const plus = cut(1), minus = cut(-1); if (plus >= 0 || minus >= 0) gaps.push({ k, a: minus >= 0 ? -((minus + 1) * pitch - w / 2) : 0, b: plus >= 0 ? (plus + 1) * pitch - w / 2 : 0 }); }
        if (!gaps.length) { walls.push({ kind: 'ring', m, r, a0: 0, a1: TAU, pts: gtlRim(shape, r, 0, TAU), whole: true }); continue; }
        gaps.forEach((gap, i) => {
          const next = gaps[(i + 1) % gaps.length], a0 = gtlAngle(shape, r, gap.k, gap.b), a1 = gtlAngle(shape, r, next.k + (i + 1 === gaps.length ? 4 : 0), next.a);
          walls.push({ kind: 'ring', m, r, a0, a1, off0: gap.b, off1: next.a, k0: gap.k, k1: next.k, pts: gtlRim(shape, r, a0, a1) });
        });
      }
      // the straight walls along the axes: one line may serve several turns
      const lines = new Map();
      turns.forEach(t => { const key = t.k + ',' + t.s * t.lane, out = rim(t.lo >= 1 ? t.lo - 1 : 0), inn = rim(Math.min(n, t.hi)); if (!lines.has(key)) lines.set(key, { k: t.k, off: t.s * t.lane * pitch, list: [] }); lines.get(key).list.push([inn, out]); });
      lines.forEach(line => {
        const list = line.list.sort((a, b) => a[0] - b[0]), done = []; list.forEach(one => { const last = done[done.length - 1]; if (last && one[0] <= last[1] + 1e-6) last[1] = Math.max(last[1], one[1]); else done.push(one.slice()); });
        done.forEach(([inn, out]) => walls.push({ kind: 'line', k: line.k, off: line.off, r0: inn, r1: out, pts: [gtlOn(line.k, gtlLevel(shape, inn, line.off), line.off), gtlOn(line.k, gtlLevel(shape, out, line.off), line.off)] }));
      });
      const rings = []; for (let m = 0; m <= n; m++) rings.push(rim(m));
      return { kind: 'medieval', n, way, turns, pitch, w, Rc, Rout, path, walls, rings, mids: Array.from({ length: n }, (_, i) => mid(i + 1)), shape, goalSide: side(turns[turns.length - 1]), rim: gtlRim(shape, Rout, 0, TAU).slice(0, -1) };
    }

    /* ---------------- the classical kind ---------------- */
    // A quarter turn round c from direction a0 to a1 (steps of 90 degrees), as an arc or along a square or an octagon round it
    function gtlQuarter(shape, cx, cy, r, a0, a1) {
      if (r < 1e-9) return [[cx, cy]];
      if (shape === 'round') return gthArc(cx, cy, r, a0, a1);
      const m = shape === 'square' ? 1 : 2, step = (a1 - a0) / m, out = [[cx + r * Math.cos(a0), cy + r * Math.sin(a0)]];
      for (let i = 0; i < m; i++) { const a = a0 + (i + 0.5) * step; out.push([cx + r / Math.cos(step / 2) * Math.cos(a), cy + r / Math.cos(step / 2) * Math.sin(a)]); }
      out.push([cx + r * Math.cos(a1), cy + r * Math.sin(a1)]); return out;
    }
    // Line number k of the seed (walls: whole numbers; the path between wall k and k + 1: k + 0.5), y down, from its left end to its right end.
    function gtlCurve(shape, g, k) {
      const H = Math.PI / 2, parts = [], half = (s) => {   // s: -1 the left side, +1 the right side; from the half circle at the top down to the end in the seed
        const x = s < 0 ? k - 1 : k, list = [];            // how far from the middle of the seed the line comes down
        if (x > g) { const i = x - g, away = s < 0 ? Math.PI : 0; list.push({ c: [s * g, -g], r: i, a0: away, a1: H }); if (i > 2 * g + 1e-9) list.push({ c: [s * g, g], r: i - 2 * g, a0: H, a1: s < 0 ? 0 : Math.PI }); }
        return list;
      };
      const left = half(-1), right = half(1), top = { c: [0.5, -g], r: k - 0.5, a0: Math.PI, a1: TAU };
      left.slice().reverse().forEach(p => parts.push({ c: p.c, r: p.r, a0: p.a1, a1: p.a0 })); parts.push(top); right.forEach(p => parts.push(p));
      const pts = [];
      parts.forEach(p => { const turn = p.a1 - p.a0, two = Math.abs(turn) > H + 0.01, list = two ? gtlQuarter(shape, p.c[0], p.c[1], p.r, p.a0, p.a0 + turn / 2).concat(gtlQuarter(shape, p.c[0], p.c[1], p.r, p.a0 + turn / 2, p.a1)) : gtlQuarter(shape, p.c[0], p.c[1], p.r, p.a0, p.a1); list.forEach(q => pts.push(q)); });
      if (!pts.length) pts.push([1 - k, -g], [k, -g]);
      return { parts, pts: pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-7) };
    }
    function gtlClassical(P) {
      const g = (+P.clac + 1) / 4, n = 4 * g - 1, shape = P.outline, w = P.wall / 100, seed = [[[0, -g], [0, g]], [[-g, 0], [g, 0]]], walls = [];
      const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      corners.forEach(([sx, sy]) => { for (let j = 1; j < g; j++) seed.push([[sx * g, sy * j], [sx * j, sy * j], [sx * j, sy * g]]); });
      seed.forEach(pts => walls.push({ kind: 'seed', pts }));
      for (let k = 1; k <= 4 * g; k++) { const line = gtlCurve(shape, g, k); walls.push({ kind: 'curve', k, parts: line.parts, pts: line.pts }); }
      // the path: circuits and the ways through the seed by turns. Gaps between the ends are counted from the top outwards on both sides
      const soft = P.turn === 'round' ? 0.4995 : 0, pts = [[-0.5, g + 0.7, 0, 0]], order = [];
      // gap i on side s: between end i and i + 1. In a quarter of the seed the gap at distance j + 0.5 from one arm leads to the gap at the same distance from the other
      const where = (s, i) => { const x = s < 0 ? i - 1 + 0.5 : i + 0.5; return x < g ? { x: s * x, y: -g, top: true } : x < 3 * g ? { x: s * g, y: -g + (x - g) } : { x: s * (g - (x - 3 * g)), y: g, low: true }; };
      const through = spot => {   // the corner in the seed, then the gap where the way comes out
        const j = spot.top || spot.low ? Math.abs(spot.x) : Math.abs(spot.y), sx = Math.sign(spot.x), sy = spot.top ? -1 : spot.low ? 1 : Math.sign(spot.y), out = spot.top || spot.low ? { x: sx * g, y: sy * j } : { x: sx * j, y: sy * g };
        return { corner: [sx * j, sy * j], out };
      };
      const gapOf = (x, y) => { const s = Math.sign(x), d = Math.abs(y + g) < 1e-9 && Math.abs(x) < g ? Math.abs(x) : Math.abs(y - g) < 1e-9 && Math.abs(x) < g ? 3 * g + (g - Math.abs(x)) : y + g + g; return [s, s < 0 ? d + 0.5 : d - 0.5]; };
      let spot = { x: -0.5, y: g, low: true }, guard = 0;
      while (guard++ < 200) {
        const pass = through(spot); pts.push([spot.x, spot.y, 0, 0], [pass.corner[0], pass.corner[1], soft, 0], [pass.out.x, pass.out.y, 0, 0]);
        const [s, i] = gapOf(pass.out.x, pass.out.y), ring = Math.round(i); if (ring === 0) break;   // the goal lies under the innermost wall
        const line = gtlCurve(shape, g, ring + 0.5).pts, way = s < 0 ? line : line.slice().reverse(); way.forEach((p, j) => pts.push([p[0], p[1], j && j < way.length - 1 && shape !== 'round' && P.turn === 'round' ? 0.3 : 0, ring])); order.push(ring);
        spot = where(-s, ring);
      }
      pts.push([0.5, -g - 0.02, 0, 0]);
      return { kind: 'classical', n, g, w, pitch: 1, seed, dots: corners.map(c => [c[0] * g, c[1] * g]), walls, path: gtlRound(pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-7)), order, shape, centres: [['T', 0.5, -g], ['A', -g, -g], ['B', g, -g], ['C', -g, g], ['D', g, g]] };
    }

    /* ---------------- walls with their real width ---------------- */
    // A line moved to the side; square corners stay square
    function gtlSide(pts, d) {
      const n = pts.length, dirs = []; for (let i = 0; i < n - 1; i++) { const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) || 1e-9; dirs.push([(pts[i + 1][0] - pts[i][0]) / len, (pts[i + 1][1] - pts[i][1]) / len]); }
      return pts.map((p, i) => { const u = dirs[Math.max(0, i - 1)], v = dirs[Math.min(n - 2, i)], k = d / Math.max(0.2, 1 + u[0] * v[0] + u[1] * v[1]); return [p[0] - (u[1] + v[1]) * k, p[1] + (u[0] + v[0]) * k]; });
    }
    function gtlSolid(lab, P) {
      const half = (lab.pitch - lab.w) / 2, clean = list => list.map(p => [p[0], p[1]]), one = clean(gtkSide(lab.path, half, false, Infinity)), two = clean(gtkSide(lab.path, -half, false, Infinity));   // one: on the left hand seen on the page with y down
      if (lab.kind === 'classical') {
        const outer = gtlSide(lab.walls[lab.walls.length - 1].pts, -lab.w / 2), g = lab.g, cut = list => { let i = 1; while (i < list.length - 1 && list[i][1] >= g) i++; return [[list[0][0], g]].concat(list.slice(i)); };
        const c = [0.5, -g], cap = gthArc(c[0], c[1], half, 0, -Math.PI);   // the goal ends round
        const a = cut(one), b = cut(two), right = a[0][0] > b[0][0] ? a : b, left = right === a ? b : a;
        lab.corridor = gthJoin(right.slice(0, -1), cap, left.slice(0, -1).reverse()); lab.outer = outer;
        return gthJoin(outer, right.slice(0, -1), cap, left.slice(0, -1).reverse());
      }
      // the middle: a circle, a polygon or petals, less half a wall
      const r = lab.Rc - lab.w / 2, k = P.petals, inner = k >= 3 ? gtrFoil(0, r, k, P.depth, Math.PI / 2 + Math.PI / k).pts : gtlRim(lab.shape, r, 0, TAU).slice(0, -1);
      lab.middle = inner;
      const x0 = -lab.goalSide - half, x1 = -lab.goalSide + half, hits = [];   // the last lane comes in from below between x0 and x1
      [x0, x1].forEach(x => { let best = null; inner.forEach((p, i) => { const q = inner[(i + 1) % inner.length]; if ((p[0] - x) * (q[0] - x) > 0 || p[0] === q[0]) return; const t = (x - p[0]) / (q[0] - p[0]), y = p[1] + (q[1] - p[1]) * t; if (!best || y > best.y) best = { y, i, t }; }); hits.push(best || { y: 0, i: 0, t: 0 }); });
      const low = x => gtlLevel(lab.shape, lab.Rout, x);
      const trim = (list, x, hit) => { const body = list.slice(1, -1); return [[list[0][0], low(list[0][0])]].concat(body, [[x, hit.y]]); };
      const leftList = one[0][0] < two[0][0] ? one : two, rightList = leftList === one ? two : one, endLeft = leftList[leftList.length - 1][0], L = trim(leftList, endLeft, Math.abs(endLeft - x0) < Math.abs(endLeft - x1) ? hits[0] : hits[1]), R2 = trim(rightList, rightList[rightList.length - 1][0], Math.abs(endLeft - x0) < Math.abs(endLeft - x1) ? hits[1] : hits[0]);
      // round the middle, from the end of L to the end of R2, the long way
      const from = Math.abs(endLeft - x0) < Math.abs(endLeft - x1) ? hits[0] : hits[1], to = from === hits[0] ? hits[1] : hits[0], len = inner.length, round = [], ways = [1, -1].map(step => { const list = []; let i = step > 0 ? (from.i + 1) % len : from.i, guard = 0; const stop = step > 0 ? to.i : (to.i + 1) % len; while (guard++ <= len) { list.push(inner[i]); if (i === stop) break; i = (i + step + len) % len; } return list; });
      const longer = ways[0].length >= ways[1].length ? ways[0] : ways[1]; longer.forEach(p => round.push(p));
      // the outside, from the mouth round to the mouth
      const aL = Math.atan2(-L[0][0], L[0][1]), aR = Math.atan2(-R2[0][0], R2[0][1]), outside = gtlRim(lab.shape, lab.Rout, aL, aR > aL ? aR : aR + TAU);
      lab.corridor = gthJoin(L, round, R2.slice().reverse());
      return gthJoin(outside.slice().reverse(), L, round, R2.slice().reverse());
    }

    /**
     * The labyrinth for these settings, in units: medieval ones with an outer radius of 1, classical ones with a path of 1.
     * box: its size with the walls; long: the length of the path from the outside to the edge of the middle (or the goal)
     */
    function gtlMake(P) {
      return memo('gtlab' + P.kind, JSON.stringify([P.kind, P.medc, P.clac, P.outline, P.wall, P.centre, P.turn, P.petals, P.depth]), () => {
        const was = gthTol; let lab;
        gthTol = 0.012 * (P.kind === 'classical' ? 8 * (+P.clac + 1) / 4 / 90 : 1 / 45);
        try { lab = P.kind === 'classical' ? gtlClassical(P) : gtlMedieval(P, 1); lab.solid = gtlSolid(lab, P); } finally { gthTol = was; }
        const box = [Infinity, Infinity, -Infinity, -Infinity], put = p => { box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]); };
        lab.solid.forEach(put); lab.box = box;
        // measured from the outer edge to the edge of the middle
        let long = 0;
        for (let i = 1; i < lab.path.length; i++) {
          let a = lab.path[i - 1], b = lab.path[i];
          if (i === 1) a = [a[0], lab.kind === 'classical' ? lab.g : gtlLevel(lab.shape, lab.Rout, a[0])];
          if (i === lab.path.length - 1 && lab.kind !== 'classical') b = [b[0], gtlLevel(lab.shape, lab.Rc, b[0])];
          long += Math.hypot(a[0] - b[0], a[1] - b[1]);
        }
        lab.long = long;
        return lab;
      });
    }
    // The drawing on the page: { s, T(p) }: units to mm, turned to the entrance side, mirrored
    function gtlPlace(lab, P, R) {
      const [x0, y0, x1, y1] = lab.box, round = lab.kind !== 'classical', c = round ? [0, 0] : [(x0 + x1) / 2, (y0 + y1) / 2], s = 1.94 * R / Math.max(x1 - x0, y1 - y0), turn = { bottom: 0, left: 1, top: 2, right: 3 }[P.side] || 0, flip = P.mirror ? -1 : 1;
      const co = [1, 0, -1, 0][turn], si = [0, 1, 0, -1][turn];
      return { s, T: p => { const x = (p[0] - c[0]) * s * flip, y = (p[1] - c[1]) * s; return [x * co - y * si, x * si + y * co]; } };
    }
    const gtlMed = P => P.kind !== 'classical';

    defGen({
      id: GTL_ID, group: 'Pattern generators', lib: 'Knots, Gothic and labyrinths', name: 'Labyrinth Designer',
      subtitle: 'The classical labyrinth from its seed, and the medieval one of four quarters as at Chartres, with real walls',
      blurb: 'A labyrinth is not a maze: it has one path, without a choice, that leads through every part to the middle. The classical form with seven circuits is found on coins of Knossos in Crete. The one with eleven circuits in the floor of Chartres Cathedral in France is from the Middle Ages. For the measurements to lay one out, see "Make…".',
      params: [
        gP('Ready beginnings', [
          { label: 'As at Chartres', set: { kind: 'medieval', medc: '11', outline: 'round', centre: 24, petals: 6, depth: 85, wall: 22, turn: 'round' } }, { label: 'Classical, 7', set: { kind: 'classical', clac: '7', outline: 'round', wall: 18, turn: 'round' } },
          { label: 'Eight sides', set: { kind: 'medieval', medc: '11', outline: 'octagon', centre: 22, petals: 0, wall: 20, turn: 'square' } }, { label: 'Small garden', set: { kind: 'medieval', medc: '5', outline: 'round', centre: 30, petals: 0, wall: 20, turn: 'round' } }
        ], { tip: 'Sets the kind, the number of circuits, the outline and the middle at once.' }),
        gS('kind', 'Kind', 'medieval', [['medieval', 'Medieval, in four quarters'], ['classical', 'Classical, from the seed']], { tip: 'The medieval kind lies on circles and turns back at four axes. The classical kind grows from a small cross with angles and dots.' }),
        gS('medc', 'Circuits (medieval)', '11', [['11', '11, the order of Chartres'], ['7', '7, in the same manner'], ['5', '5, in the same manner'], ['3', '3, in the same manner']], { on: gtlMed, tip: 'How many times the path lies round the middle. Only the eleven follow an old labyrinth; the others were worked out for this app.' }),
        gS('clac', 'Circuits (classical)', '7', [['3', '3 circuits'], ['7', '7 circuits'], ['11', '11 circuits'], ['15', '15 circuits']], { on: P => !gtlMed(P), tip: 'More angles in the seed give more circuits. Seven is the best known.' }),
        gS('show', 'Show', 'solid', [['solid', 'Walls with their real width'], ['walls', 'Walls as lines'], ['band', 'The path as a band'], ['line', 'The path as a line']], { tip: 'The walls and the path are two ways to see the same labyrinth. The walls with their real width and the band are closed shapes.' }),
        gR('wall', 'Width of the walls (%)', 22, 4, 60, 1, { tip: 'How wide the walls are, compared with the distance from one path to the next. The rest is the path.' }),
        gR('centre', 'Size of the middle (%)', 24, 8, 50, 1, { on: gtlMed, tip: 'How large the space in the middle is, compared with the whole. At Chartres it is about a quarter. It is never smaller than the last turns need.' }),
        gS('outline', 'Outline', 'round', [['round', 'Circular'], ['octagon', 'Eight sides'], ['square', 'Square']], { tip: 'Walls on circles, or on squares or octagons that lie round each other at the same distances.' }),
        gR('petals', 'Petals in the middle (0 = none)', 6, 0, 12, 1, { adv: true, on: gtlMed, tip: 'Rounds the middle into petals, as at Chartres, where there are six. 1 and 2 give none.' }),
        gR('depth', 'Depth of the petals (%)', 85, 0, 100, 5, { adv: true, on: P => gtlMed(P) && P.petals > 2, tip: 'How far the points between the petals reach into the middle.' }),
        gS('side', 'Entrance', 'bottom', [['bottom', 'At the bottom'], ['left', 'On the left'], ['top', 'At the top'], ['right', 'On the right']], { adv: true, tip: 'The side where the path begins.' }),
        gB('mirror', 'Mirrored', false, { adv: true, tip: 'Swaps left and right, so that the first turn goes the other way.' }),
        gS('turn', 'Turns of the path', 'round', [['round', 'Rounded'], ['square', 'With square corners']], { adv: true, tip: 'How the path turns at the ends of the walls. Round turns leave thicker walls there.' }),
        gB('thread', 'Show the path in the walls', false, { adv: true, on: P => P.show !== 'line', tip: 'Draws the middle line of the path as well, from the entrance to the middle.' }),
        gS('fill', 'Colour', 'stone', [['stone', 'Stone'], ['grass', 'Grass'], ['page', 'As chosen under Illumination'], ['along', 'Changing along the path'], ['none', 'No colour']], { adv: true, tip: 'Colours the walls, or the path when it is shown as a band. The changing colours show how far you have come.' })
      ],
      steps: [
        { title: 'Circles or seed points', desc: 'Medieval: draw the circles of the walls, all the same distance apart. Classical: mark the points of the seed in a small square grid.' },
        { title: 'Axes or seed', desc: 'Medieval: draw the four axes, and beside them the narrow lanes in which the path turns. Classical: draw the cross, the angles between its arms and the four dots.' },
        { title: 'The first walls', desc: 'Medieval: draw the straight walls on the axes, where the path turns back. Classical: join the first ends of the seed with half circles, beginning at the top.' },
        { title: 'All walls and the path', desc: 'Medieval: draw the circles, but leave them open where the path passes. Classical: join all further ends in turn, always the next one on the left with the next one on the right. Then follow the path.' },
        { title: 'The finished labyrinth', desc: 'Give the walls their width. There is one way in, and it leads through every circuit to the middle without a branch.' }
      ],
      summary: P => (gtlMed(P) ? I18N.T('Medieval kind, {1} circuits', P.medc) : I18N.T('Classical kind, {1} circuits', P.clac)),
      draw(h, P, st) {
        const lab = gtlMake(P), { s, T } = gtlPlace(lab, P, h.R), med = lab.kind === 'medieval', put = pts => pts.map(T);
        const note = med ? I18N.T('{1} circuits in four quarters. The path is {2} times as long as the labyrinth is wide.', lab.n, (lab.long / 2).toFixed(1)) : I18N.T('{1} circuits from a seed with {2} ends. The path is {3} times as long as the labyrinth is wide.', lab.n, 8 * lab.g, (lab.long / Math.max(lab.box[2] - lab.box[0], lab.box[3] - lab.box[1])).toFixed(1));
        const dots = size => { if (!med) h.dots(put(lab.dots), size); };
        if (st < 4) {
          if (med) {
            h.guide(st === 0 ? 0.9 : 0.45, st === 0 ? [] : null); lab.rings.forEach(r => h.poly(put(gtlRim(lab.shape, r * s, 0, TAU).map(p => [p[0] / s, p[1] / s])), true));
            if (st >= 1) { h.guide(0.8, []); for (let k = 0; k < 4; k++) h.poly(put([gtlOn(k, lab.Rc, 0), gtlOn(k, 1.02, 0)])); h.guide(0.6, [2, 2]); for (let k = 0; k < 4; k++) [-1, 1].forEach(side => { for (let j = 1; j <= (k ? 1 : 2); j++) h.poly(put([gtlOn(k, gtlLevel(lab.shape, lab.Rc, 0), side * j * lab.pitch), gtlOn(k, 0.99, side * j * lab.pitch)])); }); h.dots([T([0, 0])], 0.6); }
            if (st >= 2) { h.ink(1.7); lab.walls.filter(wall => wall.kind === 'line' || st > 2).forEach(wall => h.poly(put(wall.pts))); }
          } else {
            const grid = []; for (let x = -lab.g; x <= lab.g; x++) for (let y = -lab.g; y <= lab.g; y++) grid.push([x, y]);
            h.dots(put(grid), 0.45, GUIDE_COLOR);
            if (st === 0) { h.guide(0.5); h.poly(put([[-lab.g, -lab.g], [lab.g, -lab.g], [lab.g, lab.g], [-lab.g, lab.g]]), true); }
            if (st >= 1) { h.ink(1.7); lab.walls.filter(wall => wall.kind === 'seed' || (wall.k && (st > 2 || wall.k <= Math.max(2, lab.g + 1)))).filter(wall => st > 1 || wall.kind === 'seed').forEach(wall => h.poly(put(wall.pts))); dots(0.7); }
          }
          if (st === 3) h.colour('#a8322b', 1.3, 0.85).poly(put(lab.path));
          return note;
        }
        const tone = P.fill === 'none' ? null : P.fill === 'page' && h.pal ? h.fill(0) : P.fill === 'grass' ? '#93b574' : '#c9b78e';
        const along = () => {   // the band in short pieces, from blue to red
          const half = (lab.pitch - lab.w) / 2, line = [[lab.path[0][0], med ? gtlLevel(lab.shape, lab.Rout, lab.path[0][0]) : lab.g]].concat(lab.path.slice(1)), one = gtlSide(line, half), two = gtlSide(line, -half), n = line.length, far = [0]; for (let i = 1; i < n; i++) far.push(far[i - 1] + Math.hypot(lab.path[i][0] - lab.path[i - 1][0], lab.path[i][1] - lab.path[i - 1][1]));
          const parts = 60; let i = 0; for (let part = 0; part < parts; part++) { const from = i; while (i < n - 1 && far[i] < far[n - 1] * (part + 1) / parts) i++; if (i > from) h.fillPoly(put(one.slice(from, i + 1).concat(two.slice(from, i + 1).reverse())), `hsl(${Math.round(210 - 210 * part / parts)}, 55%, 62%)`); }
        };
        const thread = () => h.colour('#a8322b', P.show === 'line' ? 2.4 : 1.4).poly(put(lab.path));
        if (P.fill === 'along' && P.show !== 'line') along();
        if (P.show === 'solid') { if (tone && P.fill !== 'along') gthFill(h, [put(lab.solid)], tone); h.ink(1.2).poly(put(lab.solid), true); }
        else if (P.show === 'walls') { h.ink(1.8); lab.walls.forEach(wall => h.poly(put(wall.pts), wall.whole)); dots(0.8); if (med && P.petals > 2) h.ink(1.2).poly(put(lab.corridor.filter(p => Math.hypot(p[0], p[1]) < lab.Rc - lab.w / 2 + 1e-6))); }
        else if (P.show === 'band') { if (tone && P.fill !== 'along') gthFill(h, [put(lab.corridor)], tone); h.ink(1.2).poly(put(lab.corridor), true); }
        else if (P.fill === 'along') { const n = lab.path.length, step = Math.max(1, Math.ceil(n / 80)); for (let i = 0; i < n - 1; i += step) h.colour(`hsl(${Math.round(210 - 210 * i / n)}, 60%, 45%)`, 2.6).poly(put(lab.path.slice(i, i + step + 1))); }
        else h.ink(2.2).poly(put(lab.path));
        if (P.thread && P.show !== 'line') thread();
        return note;
      }
    });
