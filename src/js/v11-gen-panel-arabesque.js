    /**
     * ============================================================================
     * V11 ARABESQUE MAKER (idea 33): spiral stems that branch, with leaves and flowers. Names start with arb.
     *
     * 1. THE CIRCLES. Every stem lives in a circle of its own: it comes in along the rim, runs round and winds inwards. A branch leaves
     *    where another circle touches from outside, and turns the other way round there, as one gear drives the next. At the touching
     *    point both have the same direction, so a branch leaves smoothly; and because the circles do not overlap, stems never cross.
     *    Rows, rings and repeats are chains of equal circles; the other layouts grow, always taking the largest circle that still fits.
     * 2. THE OUTLINE. arbOutline walks round a stem with all its branches: one closed shape without lines inside it.
     * 3. THE LEAVES. A leaf starts on the edge of the stem and bends away from it in its direction. It is made smaller until nothing is
     *    nearer than the space asked for, and left out when it would become too small. Copies (turned, mirrored, moved) count as well.
     * All in mm, y down. side +1 is the side of (-dy, dx) for the direction (dx, dy). A copy is [a, b, c, d, e, f]: x' = ax + cy + e, y' = bx + dy + f.
     * ============================================================================
     */
    const arbPut = (g, p) => [g[0] * p[0] + g[2] * p[1] + g[4], g[1] * p[0] + g[3] * p[1] + g[5]];
    const arbTurn = ang => [Math.cos(ang), Math.sin(ang), -Math.sin(ang), Math.cos(ang), 0, 0];
    const arbMirror = ang => [Math.cos(2 * ang), Math.sin(2 * ang), Math.sin(2 * ang), -Math.cos(2 * ang), 0, 0];
    const arbBoth = (g, f) => { const e = arbPut(g, [f[4], f[5]]); return [g[0] * f[0] + g[2] * f[1], g[1] * f[0] + g[3] * f[1], g[0] * f[2] + g[2] * f[3], g[1] * f[2] + g[3] * f[3], e[0], e[1]]; };
    const ARB_ONE = [1, 0, 0, 1, 0, 0];

    /* ---------------- leaves and flowers: base at 0,0, about 1 long, along +x; y > 0 is the side away from the stem ---------------- */
    function arbCurve(from, list) {
      const out = [from]; let p = from;
      list.forEach(o => {
        if (o.length === 2) { out.push(o); p = o; return; }
        for (let i = 1; i <= 9; i++) { const t = i / 9, u = 1 - t, b0 = u * u * u, b1 = 3 * u * u * t, b2 = 3 * u * t * t, b3 = t * t * t; out.push([b0 * p[0] + b1 * o[0] + b2 * o[2] + b3 * o[4], b0 * p[1] + b1 * o[1] + b2 * o[3] + b3 * o[5]]); }
        p = [o[4], o[5]];
      });
      return out;
    }
    const arbShut = pts => (Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-9 ? pts.slice(0, -1) : pts);
    const arbTwin = half => half.concat(half.slice(1, -1).reverse().map(p => [p[0], -p[1]]));   // half from the base to the tip
    const ARB_FORM = (() => {
      const memo = {}, form = (key, make) => memo[key] || (memo[key] = make());
      return {
        // the split leaf (rumi): one long tip in the direction of the stem, one short one away from it
        split: () => form('split', () => ({ out: arbShut(arbCurve([0, 0], [[0.1, 0.0, 0.2, 0.05, 0.26, 0.17], [0.3, 0.26, 0.27, 0.37, 0.36, 0.45], [0.39, 0.36, 0.42, 0.28, 0.52, 0.245], [0.7, 0.18, 0.84, 0.1, 1, -0.07], [0.82, -0.02, 0.66, -0.03, 0.5, -0.085], [0.33, -0.11, 0.14, -0.07, 0, 0]])), inside: [pnlRing(0.33, 0.045, 0.062, 14)], lines: [arbCurve([0.42, 0.07], [[0.56, 0.07, 0.7, 0.05, 0.84, 0.01]])] })),
        plain: () => form('plain', () => ({ out: arbShut(arbCurve([0, 0], [[0.12, 0.13, 0.32, 0.24, 0.55, 0.17], [0.74, 0.11, 0.88, 0.03, 1, -0.03], [0.84, -0.06, 0.7, -0.13, 0.5, -0.15], [0.28, -0.17, 0.1, -0.08, 0, 0]])), inside: [], lines: [arbCurve([0.1, 0.012], [[0.35, 0.05, 0.6, 0.03, 0.86, -0.01]])] })),
        // half a palmette: lobes on the outer side
        half: () => form('half', () => {
          const tips = [[0.2, 0.27], [0.4, 0.37], [0.62, 0.33], [0.82, 0.2]], dips = [[0.26, 0.15], [0.46, 0.2], [0.67, 0.17]], pieces = [];
          tips.forEach((tip, i) => { const from = i ? dips[i - 1] : [0, 0], to = dips[i] || [1, -0.06]; pieces.push([from[0] + (i ? 0.02 : -0.02), from[1] + 0.1, tip[0] - 0.09, tip[1] - 0.01, tip[0], tip[1]], [tip[0] + 0.075, tip[1] + 0.005, to[0] + (i < 3 ? -0.005 : -0.05), to[1] + (i < 3 ? 0.07 : 0.02), to[0], to[1]]); });
          return { out: arbShut(arbCurve([0, 0], pieces.concat([[0.8, -0.05, 0.6, -0.08, 0.45, -0.09], [0.28, -0.1, 0.1, -0.07, 0, 0]]))), inside: [], lines: dips.map(p => arbCurve(p, [[p[0] - 0.03, p[1] - 0.07, p[0] - 0.09, 0.03, p[0] - 0.2, 0.012]])) };
        }),
        bud: () => form('bud', () => ({ out: arbTwin(arbCurve([0, 0], [[0.06, 0.12, 0.16, 0.24, 0.34, 0.33], [0.33, 0.27, 0.36, 0.22, 0.4, 0.2], [0.55, 0.28, 0.78, 0.17, 1, 0]])), inside: [], lines: [arbCurve([0.4, 0.2], [[0.32, 0.14, 0.26, 0.07, 0.22, 0]]), arbCurve([0.4, -0.2], [[0.32, -0.14, 0.26, -0.07, 0.22, 0]])] })),
        palmette: () => form('palmette', () => {
          const n = 7, far = 118 * DEG, F = 0.3, half = [[0, 0]], ribs = [], at = (ang, r) => [F + r * Math.cos(ang), r * Math.sin(ang)], long = ang => 0.7 - 0.34 * Math.pow(Math.abs(ang) / far, 1.5);
          for (let i = 0; i < n; i++) { const a0 = far - 2 * far * i / n, a1 = far - 2 * far * (i + 1) / n; if (i) ribs.push([at(a0, long(a0) * 0.62), at(a0, 0.1)]); for (let j = i ? 0 : 1; j <= 12; j++) { const t = j / 12, ang = a0 + (a1 - a0) * t, lift = Math.pow(Math.sin(Math.PI * t), 0.62); half.push(at(ang, long(ang) * (0.62 + 0.38 * lift))); } }
          return { out: half, inside: [pnlRing(F, 0, 0.1, 16)], lines: ribs };
        }),
        flower: n => form('flower' + n, () => {
          const c = 0.42, out = [], ribs = [], at = (ang, r) => [c - r * Math.cos(ang), r * Math.sin(ang)];
          for (let i = 0; i < n; i++) { ribs.push([at(i * TAU / n, 0.42), at(i * TAU / n, 0.15)]); for (let j = 0; j < 12; j++) { const t = j / 12; out.push(at((i + t) * TAU / n, 0.42 + 0.13 * Math.pow(Math.sin(Math.PI * t), 0.6))); } }
          return { out, inside: [pnlRing(c, 0, 0.15, 24)], lines: ribs, round: true };
        })
      };
    })();
    // Puts a form at base p, direction ang, size L; bend: turn along its length in radians, towards the stem when positive
    function arbPlace(p, ang, L, side, bend) {
      const ca = Math.cos(ang), sa = Math.sin(ang), k = bend / L, bent = Math.abs(bend) > 1e-6;
      return q => {
        const u = q[0] * L, v = q[1] * L; let x = u, y = 0, sd = 0, cd = 1;
        if (bent) { const t = k * u; sd = -Math.sin(t); cd = Math.cos(t); x = -sd / k; y = (cd - 1) / k; }
        const X = x - v * sd, Y = (y + v * cd) * side;
        return [p[0] + X * ca - Y * sa, p[1] + X * sa + Y * ca];
      };
    }
    function arbSet(form, p, ang, L, side, bend) { const put = arbPlace(p, ang, L, side, bend); return { out: form.out.map(put), inside: form.inside.map(l => l.map(put)), lines: form.lines.map(l => l.map(put)) }; }

    /* ---------------- stems ---------------- */
    // A stem: { pts, w (half width at each point), kids: [{ at, side, stem }], closed }
    const arbDir = (pts, i, closed) => { const n = pts.length, a = pts[i > 0 ? i - 1 : closed ? n - 1 : 0], b = pts[i < n - 1 ? i + 1 : closed ? 0 : n - 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; };
    const arbEdge = (stem, side) => stem.pts.map((p, i) => { const d = arbDir(stem.pts, i, stem.closed), w = stem.w[i] * side; return [p[0] - d[1] * w, p[1] + d[0] * w]; });
    function arbCross(p, q, a, b) {
      const dx = q[0] - p[0], dy = q[1] - p[1], ex = b[0] - a[0], ey = b[1] - a[1], det = dx * ey - dy * ex; if (Math.abs(det) < 1e-12) return null;
      const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / det, u = ((a[0] - p[0]) * dy - (a[1] - p[1]) * dx) / det;
      return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { t, u, p: [p[0] + dx * t, p[1] + dy * t] } : null;
    }
    // The first place where the line walk meets the edge between its points lo and hi
    function arbFirst(walk, edge, lo, hi) {
      const n = edge.length;
      for (let i = 0; i + 1 < Math.min(walk.length, 400); i++) for (let j = lo; j < hi; j++) { const a = edge[((j % n) + n) % n], b = edge[(((j + 1) % n) + n) % n], hit = arbCross(walk[i], walk[i + 1], a, b); if (hit) return { i, j, at: j + hit.u, p: hit.p }; }
      return null;
    }
    // One side of a stem, with the branches on that side worked into it
    function arbSide(stem, side) {
      const edge = arbEdge(stem, side), n = edge.length, cuts = [];
      stem.kids.filter(kid => kid.side === side).forEach(kid => {
        const loop = arbOpen(kid.stem), lo = kid.at - 2, hi = Math.min(stem.closed ? kid.at + n - 3 : n - 1, kid.at + 160), back = loop.slice().reverse();
        const one = arbFirst(loop, edge, stem.closed ? lo : Math.max(0, lo), hi), two = arbFirst(back, edge, stem.closed ? lo : Math.max(0, lo), hi);
        if (!one || !two) return;
        const piece = [one.p].concat(loop.slice(one.i + 1, loop.length - 1 - two.i), [two.p]), first = one.at < two.at;
        cuts.push({ a: Math.min(one.at, two.at), b: Math.max(one.at, two.at), piece: first ? piece : piece.reverse() });
      });
      cuts.sort((x, y) => x.a - y.a);
      const out = []; let from = 0;
      cuts.forEach(cut => { if (cut.a < from - 1e-9 && out.length) return; for (let i = Math.ceil(from); i <= Math.floor(cut.a) && i < n; i++) if (i >= 0) out.push(edge[i]); out.push(...cut.piece); from = cut.b + 1e-9; });
      const last = stem.closed && cuts.length && cuts[0].a < 0 ? n + Math.floor(cuts[0].a) : n - 1;
      for (let i = Math.ceil(from); i <= last; i++) out.push(edge[i]);
      return out;
    }
    // Round an open stem: out along the side +1, back along the side -1
    const arbOpen = stem => arbSide(stem, 1).concat(arbSide(stem, -1).reverse());
    const arbOutline = stem => (stem.closed ? [arbSide(stem, 1), arbSide(stem, -1)].sort((a, b) => Math.abs(mkArea(b)) - Math.abs(mkArea(a))) : [arbOpen(stem)]);

    // The line of a stem in its circle: along the rim to the angle rim, then inwards over the angle spin, to the radius end
    const arbWind = t => 1.15 * t * t / (t + 0.15);
    function arbSpiral(C, R, sigma, phi, rim, spin, end, start) {
      const all = rim + spin, pts = [], step = Math.min(0.11, 0.5 / R * 1.2), n = Math.max(12, Math.ceil((all - (start || 0)) / step));
      for (let i = 0; i <= n; i++) { const th = (start || 0) + (all - (start || 0)) * i / n, r = th <= rim ? R : R - (R - end) * arbWind((th - rim) / spin), ang = phi + sigma * th; pts.push([C[0] + r * Math.cos(ang), C[1] + r * Math.sin(ang)]); }
      return pts;
    }

    /* ---------------- the space that is taken ---------------- */
    class ArbSpace {
      constructor(size) { this.size = size; this.map = new Map(); }
      add(p, tag, s) { const key = Math.floor(p[0] / this.size) * 4096 + Math.floor(p[1] / this.size), list = this.map.get(key); const o = [p[0], p[1], tag, s]; if (list) list.push(o); else this.map.set(key, [o]); }
      line(pts, closed, tag, copies, s0) {
        let way = s0 || 0;
        for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) { const p = pts[i], q = pts[(i + 1) % pts.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(len / 0.4)); for (let j = 0; j < n; j++) { const at = [p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]; (copies || [ARB_ONE]).forEach((g, m) => this.add(m ? arbPut(g, at) : at, m ? tag + '/' + m : tag, way + len * j / n)); } way += len; }
      }
      // is one point too near to something?
      hit(p, gap, skip) { const size = this.size, [x, y] = p; for (let cx = Math.floor((x - gap) / size); cx <= Math.floor((x + gap) / size); cx++) for (let cy = Math.floor((y - gap) / size); cy <= Math.floor((y + gap) / size); cy++) { const list = this.map.get(cx * 4096 + cy); if (list) for (const o of list) if ((o[0] - x) ** 2 + (o[1] - y) ** 2 < gap * gap && !skip(o)) return true; } return false; }
      // is a shape clear of everything? skip(o, i) says which neighbours of its point i do not count
      clear(pts, gap, skip) {
        const size = this.size; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let i = 0; i < pts.length; i++) {
          const [x, y] = pts[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          for (let cx = Math.floor((x - gap) / size); cx <= Math.floor((x + gap) / size); cx++) for (let cy = Math.floor((y - gap) / size); cy <= Math.floor((y + gap) / size); cy++) { const list = this.map.get(cx * 4096 + cy); if (list) for (const o of list) if ((o[0] - x) ** 2 + (o[1] - y) ** 2 < gap * gap && !skip(o, i)) return false; }
        }
        for (let cx = Math.floor(x0 / size); cx <= Math.floor(x1 / size); cx++) for (let cy = Math.floor(y0 / size); cy <= Math.floor(y1 / size); cy++) { const list = this.map.get(cx * 4096 + cy); if (list) for (const o of list) if (o[0] > x0 && o[0] < x1 && o[1] > y0 && o[1] < y1 && !skip(o, -1) && mkWind([pts], o[0], o[1])) return false; }
        return true;
      }
    }
    // points close together along a shape, for the check; from: the number of the corner each belongs to
    function arbFine(pts) { const out = [], from = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.45)); for (let j = 0; j < n; j++) { out.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); from.push(i); } }); return { out, from }; }

    /* ---------------- a second stem, woven through the others ---------------- */
    // Where a line crosses the stems: { min: the flattest crossing in degrees, count }, or null when it comes too near to a fork or an end
    function arbScore(line, closed, stems, keepOff) {
      let least = 90, count = 0; const n = line.length - (closed ? 0 : 1), dirs = [];
      for (let i = 0; i < n; i++) { const p = line[i], q = line[(i + 1) % line.length]; dirs.push([Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), Math.atan2(q[1] - p[1], q[0] - p[0])]); }
      for (const [x, y, far] of keepOff) for (let i = 0; i < line.length; i++) if ((line[i][0] - x) ** 2 + (line[i][1] - y) ** 2 < far * far) return null;
      for (const pts of stems) for (let j = 0; j + 1 < pts.length; j++) {
        const a = pts[j], b = pts[j + 1], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
        for (let i = 0; i < n; i++) { const d = dirs[i]; if (d[1] < x0 || d[0] > x1 || d[3] < y0 || d[2] > y1) continue; if (!arbCross(line[i], line[(i + 1) % line.length], a, b)) continue; let turn = Math.abs(mkTurn(d[4], Math.atan2(b[1] - a[1], b[0] - a[0]))) / DEG; if (turn > 90) turn = 180 - turn; count++; if (turn < least) least = turn; }
      }
      return { min: least, count };
    }
    // Cuts lines where they meet others; both sides get the very same point. lists: [{ pts, closed }], returns the parts of each
    function arbSplit(lists, others) {
      const size = 2, map = new Map(), cuts = others.map(() => []);
      others.forEach((o, m) => { for (let j = 0; j < o.pts.length - (o.closed ? 0 : 1); j++) { const a = o.pts[j], b = o.pts[(j + 1) % o.pts.length]; for (let x = Math.floor(Math.min(a[0], b[0]) / size); x <= Math.floor(Math.max(a[0], b[0]) / size); x++) for (let y = Math.floor(Math.min(a[1], b[1]) / size); y <= Math.floor(Math.max(a[1], b[1]) / size); y++) { const k = x * 4096 + y; if (!map.has(k)) map.set(k, []); map.get(k).push([m, j, a, b]); } } });
      const own = lists.map(o => {
        const found = [];
        for (let i = 0; i < o.pts.length - (o.closed ? 0 : 1); i++) {
          const p = o.pts[i], q = o.pts[(i + 1) % o.pts.length], seen = new Set();
          for (let x = Math.floor(Math.min(p[0], q[0]) / size); x <= Math.floor(Math.max(p[0], q[0]) / size); x++) for (let y = Math.floor(Math.min(p[1], q[1]) / size); y <= Math.floor(Math.max(p[1], q[1]) / size); y++) (map.get(x * 4096 + y) || []).forEach(e => { if (seen.has(e)) return; seen.add(e); if (e[2] === p || e[2] === q || e[3] === p || e[3] === q) return; const hit = arbCross(p, q, e[2], e[3]); if (hit) { found.push({ at: i + hit.t, p: hit.p }); cuts[e[0]].push({ at: e[1] + hit.u, p: hit.p }); } });
        }
        return found;
      });
      const parts = (o, found) => {
        found.sort((a, b) => a.at - b.at); const out = [], n = o.pts.length;
        // a meeting exactly on a corner is found twice
        const same = (a, b) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) < 1e-7; found = found.filter((f, i) => !i || !same(f, found[i - 1])); if (o.closed && found.length > 1 && same(found[0], found[found.length - 1])) found.pop();
        if (!found.length) return [o.closed ? o.pts.concat([o.pts[0]]) : o.pts];
        const run = (from, to) => { const list = []; if (from) list.push(from.p); let i = from ? Math.floor(from.at) + 1 : 0, end = to ? to.at : n - 1 + 1e-9; if (from && to && to.at <= from.at) end += n; for (; i < end - 1e-12 || (!to && i <= n - 1); i++) list.push(o.pts[i % n]); if (to) list.push(to.p); return list; };
        for (let i = 0; i + 1 < found.length; i++) out.push(run(found[i], found[i + 1]));
        if (o.closed) out.push(run(found[found.length - 1], found[0])); else { out.unshift(run(null, found[0])); out.push(run(found[found.length - 1], null)); }
        return out.filter(list => list.length > 1);
      };
      return { own: lists.map((o, i) => parts(o, own[i])), others: others.map((o, i) => parts(o, cuts[i])) };
    }
    const arbMiddle = pts => { let all = 0; for (let i = 1; i < pts.length; i++) all += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); let way = all / 2; for (let i = 1; i < pts.length; i++) { const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (len >= way) { const t = len ? way / len : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; } way -= len; } return pts[0]; };
    /**
     * Takes the second stem over and under the others in turn. line: its middle, w: half its width, shapes: the outlines of the stems, each a list of loops (outside, hole).
     * Gives { body, under: lines of the stems that are seen, over: lines of the second stem that are seen, patches: where it lies on top }
     */
    function arbWeave(line, closed, w, shapes, edge) {
      const loops = shapes.flat();
      const stem = { pts: line, w: line.map(() => w), kids: [], closed }, sides = [1, -1].map(side => ({ pts: arbEdge(stem, side), closed })), cut = arbSplit(sides, loops.map(pts => ({ pts, closed: true })));
      const inStem = p => shapes.some(list => list.filter(pts => mkWind([pts], p[0], p[1]) !== 0).length % 2 === 1), way = p => { let best = Infinity, at = 0; for (let i = 0; i < line.length; i++) { const d = (line[i][0] - p[0]) ** 2 + (line[i][1] - p[1]) ** 2; if (d < best) { best = d; at = i; } } return { off: Math.sqrt(best), at }; };
      // the crossings in their order: parts of the left side that lie inside a stem
      const left = cut.own[0].map(pts => ({ pts, mid: arbMiddle(pts) })), marks = left.filter(o => inStem(o.mid)).map(o => ({ at: way(o.mid).at })).sort((a, b) => a.at - b.at);
      const n = line.length, over = p => { const at = way(p).at; let best = 0, far = Infinity; marks.forEach((m, i) => { let d = Math.abs(m.at - at); if (closed) d = Math.min(d, n - d); if (d < far) { far = d; best = i; } }); return best % 2 === 0; };
      let own = []; cut.own.forEach(parts => parts.forEach(pts => { const mid = arbMiddle(pts); if (!inStem(mid) || over(mid)) own.push(pts); }));
      // an open one ends on the outline of the whole
      if (edge && !closed) own = arbSplit(own.map(pts => ({ pts, closed: false })), [{ pts: edge, closed: true }]).own.flat().filter(pts => { const mid = arbMiddle(pts); return mkWind([edge], mid[0], mid[1]) !== 0; });
      const seen = []; cut.others.forEach(parts => parts.forEach(pts => { const mid = arbMiddle(pts); if (way(mid).off > w + 1.5 || !inRibbon(mid) || !over(mid)) seen.push(pts); }));
      function inRibbon(p) { const at = way(p).at, a = line[Math.max(0, at - 1)], b = line[Math.min(n - 1, at + 1)]; return mkSegDist(p[0], p[1], a[0], a[1], line[at][0], line[at][1]) < w || mkSegDist(p[0], p[1], b[0], b[1], line[at][0], line[at][1]) < w; }
      // the parts on top, to be coloured again over the stems
      const right = cut.own[1].map(pts => ({ pts, mid: arbMiddle(pts) })).filter(o => inStem(o.mid)), patches = [];
      left.filter(o => inStem(o.mid) && over(o.mid)).forEach(o => { let best = null, far = Infinity; right.forEach(q => { const d = Math.hypot(q.mid[0] - o.mid[0], q.mid[1] - o.mid[1]); if (d < far) { far = d; best = q; } }); if (best && far < 6 * w + 2) patches.push(o.pts.concat(best.pts.slice().reverse())); });
      return { body: closed ? [sides[0].pts, sides[1].pts].sort((a, b) => Math.abs(mkArea(b)) - Math.abs(mkArea(a))) : [sides[0].pts.concat(sides[1].pts.slice().reverse())], over: own, under: seen, patches, count: marks.length };
    }

    /**
     * arbBuild(P, R) works everything out: { stems (whole outlines are made from them), leaves, copies, circles, edge, clip, seeds, centre }
     * stems    in the first copy; leaves { out, inside, lines, kind, end } too; copies: where they are repeated
     * edge     the outline the arabesque fills (or null), clip: the drawing is cut to it
     */
    function arbBuild(P, R) {
      const rng = (() => { let a = (P.seed * 7919 + 13) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
      const layout = P.layout, half = P.stem / 2, air = P.air, turnOf = P.curl, chain = layout === 'border' || layout === 'ring' || layout === 'all', mirror = P.sym === 'mirror';
      const out = { circles: [], roots: [], leaves: [], copies: [ARB_ONE], edge: null, clip: false, centre: null, extra: [] };
      let near = [ARB_ONE], all = [];                       // near: copies close enough to be in the way; all: every circle [x, y, r, gap]
      const widthOf = r => half * Math.min(1, Math.pow(r / out.big, 0.45));
      const spiralEnd = 0.36;
      // how far a stem winds: less when it would come too near to its own rim
      const windOf = (r, w, rim) => { let spin = turnOf * TAU; const full = th => (th <= rim ? r : r - (r - r * spiralEnd) * arbWind(Math.min(1, (th - rim) / spin))); for (let i = 0; i < 12 && rim + spin > TAU && full(TAU) > r - 2 * w - air * 1.2; i++) spin *= 0.88; return Math.max(spin, 0.35 * TAU); };
      const taper = (n, w, from) => Array.from({ length: n }, (_, i) => w * (1 - 0.62 * Math.pow(Math.max(0, i / Math.max(1, n - 1) - (from || 0)) / (1 - (from || 0)), 1.4)));

      if (chain) {
        /* ---- rows, rings and repeats: equal circles, each touching the next ---- */
        const N = P.count, two = 2, cols = layout === 'ring' ? Math.max(4, 2 * Math.round(N / 2)) : N;
        let r, spot, sigma = i => (i % 2 ? -1 : 1), first, last, touch;
        if (layout === 'ring') {
          const sn = Math.sin(Math.PI / cols), rm = (R - half - air) / (1 + sn); r = rm * sn; spot = i => [rm * Math.cos(TAU * i / cols), rm * Math.sin(TAU * i / cols)]; first = 0; last = cols - 1;
          out.copies = Array.from({ length: cols / two }, (_, i) => arbTurn(TAU * i * two / cols)); near = [0, 1, -1].slice(0, Math.min(3, cols / two)).map(i => arbTurn(TAU * i * two / cols));
          out.edge = pnlRing(0, 0, R, 120); out.hole = rm - r - half - air; out.holePts = out.hole > 1.5 ? pnlRing(0, 0, out.hole, 72) : null;
        } else {
          r = R / N; const pitch = 2 * r * (P.rowgap / 100), shift = r;
          if (layout === 'border') {
            // mirrored: half as many circles on each side, and room for a palmette in the middle
            const n = mirror ? Math.max(1, Math.round(N / 2)) : N, room = R - half - air; r = mirror ? room / (2 * n + 0.42) : room / N;
            const c0 = mirror ? 0.42 * r : -room; spot = i => [c0 + (2 * i + 1) * r, 0];
            first = 0; last = n - 1; out.copies = mirror ? [ARB_ONE, arbMirror(Math.PI / 2)] : [ARB_ONE]; near = out.copies;
            const tall = r + half + air * 1.5; out.edge = pnlRect(-R, -tall, R, tall); out.rows = Math.max(1, Math.min(P.rows, Math.floor(R / tall)));
          } else {
            const count = Math.ceil(N / 2) + 3; spot = i => [(2 * i + 1) * r, 0]; first = -2 * count; last = 2 * count - 1;
            const T1 = [4 * r, 0], T2 = mirror ? [2 * shift, 2 * pitch] : [shift, pitch], flip = [1, 0, 0, -1, shift, pitch];
            const base = mirror ? [ARB_ONE, flip] : [ARB_ONE], list = [], reach = 4;
            const rows = Math.ceil(R / Math.abs(T2[1])) + 1;
            for (let j = -rows; j <= rows; j++) base.forEach(g => { const back = Math.round((j * T2[0]) / T1[0]); for (let i = -Math.ceil(N / 4) - 2; i <= Math.ceil(N / 4) + 2; i++) list.push(arbBoth([1, 0, 0, 1, (i - back) * T1[0] + j * T2[0], j * T2[1]], g)); });
            out.copies = [ARB_ONE].concat(list.filter(g => Math.abs(g[0] - 1) + Math.abs(g[3] - 1) + Math.abs(g[4]) + Math.abs(g[5]) > 1e-6));
            near = out.copies.filter(g => Math.abs(g[4]) < reach * 2.2 * r && Math.abs(g[5]) < 2.6 * pitch); near = [ARB_ONE].concat(near.filter(g => g !== ARB_ONE));
            out.rowCopies = []; for (let j = -rows; j <= rows; j++) base.forEach(g => { const back = Math.round((j * T2[0]) / T1[0]); out.rowCopies.push(arbBoth([1, 0, 0, 1, j * T2[0] - back * T1[0], j * T2[1]], g)); });
            out.edge = pnlRect(-R, -R, R, R); out.clip = true; out.T1 = T1; out.T2 = T2;
          }
        }
        out.big = r; const w = widthOf(r), end = spiralEnd * r;
        // the wave: over one circle, under the next; the first and the last end freely
        const main = { pts: [], w: [], kids: [], closed: layout === 'ring' }, between = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], joints = [];
        for (let i = first; i <= last; i++) {
          const C = spot(i), sg = sigma(((i % 2) + 2) % 2), prev = i > first || main.closed ? between(spot(i - 1), C) : null, next = i < last || main.closed ? between(C, spot(i + 1)) : null;
          const phi0 = prev ? Math.atan2(prev[1] - C[1], prev[0] - C[0]) : Math.PI, phi1 = next ? Math.atan2(next[1] - C[1], next[0] - C[0]) : 0;
          let sweep = (sg * (phi1 - phi0)) % TAU; if (sweep <= 1e-9) sweep += TAU;
          out.circles.push({ C, r, sigma: sg, phi: phi0 });
          if (!next) { const spin = windOf(r, w, Math.PI * 0.4); const pts = arbSpiral(C, r, sg, phi0, Math.PI * 0.4, spin, end); pts.slice(main.pts.length ? 1 : 0).forEach(p => main.pts.push(p)); main.tail = pts.length; main.end = { C, sg, r }; continue; }
          const n = Math.max(8, Math.ceil(sweep * r / 0.45)); for (let j = main.pts.length ? 1 : 0; j < n + (main.closed && i === last ? 0 : 1); j++) { const ang = phi0 + sg * sweep * j / n; main.pts.push([C[0] + r * Math.cos(ang), C[1] + r * Math.sin(ang)]); }
          joints.push({ i, at: main.closed && i === last ? 0 : main.pts.length - 1, C, sg, phi0, sweep });
        }
        const n = main.pts.length, tail = main.tail || 0; main.w = main.pts.map((_, i) => { let k = 1; if (!main.closed && i < 14) k = Math.min(k, 0.35 + 0.65 * i / 14); if (tail && i > n - tail) k = Math.min(k, 1 - 0.62 * Math.pow((i - n + tail) / tail, 1.4)); return w * k; });
        const spin = windOf(r, w, 0);
        joints.forEach(o => { let spin1 = Math.max(0.5 * TAU, spin + 0.2 * TAU - (o.sweep > Math.PI ? o.sweep - Math.PI : 0));
          // back where the main stem enters the circle, the branch must have turned in far enough to pass it
          for (const way = TAU - o.sweep; spin1 > way && (r - end) * arbWind(way / spin1) < 1.9 * w + air;) spin1 *= 0.95;
          const pts = arbSpiral(o.C, r, o.sg, o.phi0, o.sweep, spin1, end, o.sweep), kid = { pts, w: taper(pts.length, w * 0.85), kids: [], end: { C: o.C, sg: o.sg, r } }; main.kids.push({ at: o.at, side: o.sg, stem: kid }); });
        out.roots = [main]; out.main = main;
      } else {
        /* ---- round, medallion and corner: circles that grow into the free space ---- */
        const fold = layout === 'round' ? Math.max(2, P.fold) : layout === 'medallion' ? 2 : 1, seeds = [], gap = 2 * half + air;
        let edge, axes = [];
        if (layout === 'corner') {
          // a right corner at the lower left, cut off by a hollow curve
          const a = -R, b = R, n = 40, hollow = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, q = 0.5 - 0.42 * P.hollow / 100; hollow.push([a + 2 * R * (u * u + 2 * u * t * q), b - 2 * R * (t * t + 2 * u * t * q)]); }
          edge = [[a, b]].concat(hollow); out.copies = mirror ? [ARB_ONE, arbMirror(-Math.PI / 4)] : [ARB_ONE]; if (mirror) axes = [-Math.PI / 4];
        } else {
          edge = layout === 'round' ? pnlShape(P.rim, R, R, fold * (P.rim === 'lobed' && fold < 6 ? 2 : 1)) : pnlShape(P.shape, R * Math.min(1, 100 / P.tall), R * Math.min(1, P.tall / 100), 12);
          const turns = Array.from({ length: fold }, (_, i) => arbTurn(i * TAU / fold)), up = -Math.PI / 2;
          out.copies = turns.concat(mirror ? turns.map(g => arbBoth(g, arbMirror(up))) : []);
          if (mirror) axes = [up, up + Math.PI / fold];
          out.centre = { r: R * P.heart / 100, fold };
        }
        near = layout === 'corner' || fold < 4 ? out.copies : out.copies.filter((g, i) => [0, 1, fold - 1].includes(i % fold)); out.edge = edge; out.big = R * 0.4;
        const wall = []; edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (R * 0.03))); for (let j = 0; j < n; j++) wall.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n, 0, half + air]); });
        // the mirror lines are walls too, so that a stem and its mirror image keep apart
        axes.forEach(ang => { for (let j = 0; j <= 90; j++) { const far = 2.9 * R * j / 90, o = layout === 'corner' ? edge[0] : [0, 0]; wall.push([o[0] + far * Math.cos(ang), o[1] + far * Math.sin(ang), 0, half + air / 2]); } });
        if (out.centre && out.centre.r > 0) pnlRing(0, 0, out.centre.r, 40).forEach(p => wall.push([p[0], p[1], 0, half + air]));
        out.wall = wall;
        // the largest circle that touches at p, with its centre in the direction u, against a list of circles
        const most = (p, u, list) => { let best = Infinity; for (const [x, y, r, g] of list) { const qx = p[0] - x, qy = p[1] - y, k = r + g, along = qx * u[0] + qy * u[1], sq = qx * qx + qy * qy; if (sq <= k * k) { if (along <= 0 || sq < k * k * 0.9) return 0; } if (k > along) best = Math.min(best, (sq - k * k) / (2 * (k - along))); if (best <= 0) return 0; } return best; };
        const inside = p => mkWind([edge], p[0], p[1]) !== 0, clash = (C, r) => near.some((g, i) => { if (!i) return false; const q = arbPut(g, C); return Math.hypot(q[0] - C[0], q[1] - C[1]) < 2 * r + gap - 1e-6; });
        const place = (parent, th, C, r, sigma, phi) => { const disc = { C, r, sigma, phi, kids: [], parent, th, depth: parent ? parent.depth + 1 : 0 }; seeds.push(disc); if (parent) parent.kids.push(disc); near.forEach(g => { const q = arbPut(g, C); all.push([q[0], q[1], r, gap]); }); return disc; };
        // the first stem: straight from o in the direction ang, as far as it takes to reach a large circle
        const start = (o, ang, sigma, far) => {
          const u = [-Math.sin(ang) * sigma, Math.cos(ang) * sigma], d = [Math.cos(ang), Math.sin(ang)], tries = [];
          for (let i = 0; i <= 24; i++) { const way = far * i / 24, p = [o[0] + d[0] * way, o[1] + d[1] * way]; if (!inside(p)) break; let r = Math.min(R * 0.5, most(p, u, wall.filter(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > half * 1.02 + air / 2 + 0.01))); for (let k = 0; k < 60 && clash([p[0] + u[0] * r, p[1] + u[1] * r], r); k++) r *= 0.95; tries.push({ way, p, r }); }
          const top = Math.max(...tries.map(t => t.r)), pick = tries.find(t => t.r >= top * 0.86); if (!pick || pick.r < 1.5) return;
          const { p, r, way } = pick, disc = place(null, 0, [p[0] + u[0] * r, p[1] + u[1] * r], r, sigma, Math.atan2(-u[1], -u[0])); disc.lead = [];
          for (let i = 0; i < Math.ceil(way / 0.6); i++) { const q = [o[0] + d[0] * way * i / Math.ceil(way / 0.6), o[1] + d[1] * way * i / Math.ceil(way / 0.6)]; disc.lead.push(q); near.forEach(g => { const m = arbPut(g, q); all.push([m[0], m[1], 0, gap]); }); }
        };
        if (layout === 'corner') { const off = mirror ? half + air / 2 : 0, at = R * 0.27, d = [Math.SQRT1_2, -Math.SQRT1_2]; start([edge[0][0] + d[0] * at - d[1] * off, edge[0][1] + d[1] * at + d[0] * off], -Math.PI / 4, 1, R * 0.9); }
        else { const off = mirror ? half + air / 2 : 0, at = Math.max(out.centre.r + air, half); start([off, -at], -Math.PI / 2, 1, R * 0.5); }
        out.big = seeds.length ? seeds[0].r : R * 0.3;
        const least = Math.max(1.3, R * (0.16 - 0.115 * P.density / 100)), M = 26, lo = 48 * DEG, hi = 205 * DEG, most2 = 60;
        const tries = disc => { disc.free = []; for (let i = 0; i <= M; i++) { const th = lo + (hi - lo) * i / M, ang = disc.phi + disc.sigma * th, u = [Math.cos(ang), Math.sin(ang)], p = [disc.C[0] + u[0] * disc.r, disc.C[1] + u[1] * disc.r]; if (!inside(p)) continue; disc.free.push({ th, u, p, r: Math.min(disc.r * 1.15, most(p, u, wall.concat(all.filter(o => Math.hypot(o[0] - disc.C[0], o[1] - disc.C[1]) > 1e-6)))), pick: 0.78 + 0.44 * rng() }); } };
        seeds.forEach(tries);
        while (seeds.length < most2) {
          let best = null;
          seeds.forEach(disc => disc.free.forEach(o => { if (o.r >= least && (!best || o.r * o.pick > best.o.r * best.o.pick)) best = { disc, o }; }));
          if (!best) break;
          const { disc, o } = best; let r = o.r; const C = () => [o.p[0] + o.u[0] * r, o.p[1] + o.u[1] * r];
          for (let i = 0; i < 24 && r >= least && clash(C(), r); i++) r *= 0.94;
          if (r < least || clash(C(), r)) { o.r = 0; continue; }
          const from = all.length, kid = place(disc, o.th, C(), r, -disc.sigma, Math.atan2(-o.u[1], -o.u[0])), fresh = all.slice(from);
          seeds.forEach(d => { if (d !== kid) d.free.forEach(q => { const list = fresh.filter(f => Math.hypot(f[0] - d.C[0], f[1] - d.C[1]) > 1e-6); q.r = Math.min(q.r, most(q.p, q.u, list)); }); });
          tries(kid);
        }
        const grow = disc => {
          const w = Math.min(widthOf(disc.r), disc.parent ? disc.parent.w * 0.86 : half), rim = disc.kids.reduce((far, kid) => Math.max(far, kid.th + 0.12), 0.35); disc.w = w;
          const spin = windOf(disc.r, w, rim), ring = arbSpiral(disc.C, disc.r, disc.sigma, disc.phi, rim, spin, spiralEnd * disc.r), lead = disc.lead || [], pts = lead.concat(ring), stem = { pts, w: taper(pts.length, w, 0.15), kids: [], end: { C: disc.C, sg: disc.sigma, r: disc.r } };
          disc.kids.forEach(kid => { stem.kids.push({ at: lead.length + Math.round(kid.th / (rim + spin) * (ring.length - 1)), side: -disc.sigma, stem: grow(kid) }); });
          return stem;
        };
        seeds.filter(d => !d.parent).forEach(d => out.roots.push(grow(d))); out.circles = seeds;
      }

      /* ---- flowers at the ends, then leaves along the stems ---- */
      const space = new ArbSpace(1.6), list = [], ways = []; let tag = 0;
      const walk = (stem, depth) => { stem.tag = tag++; stem.depth = depth; stem.way = [0]; for (let i = 1; i < stem.pts.length; i++) stem.way.push(stem.way[i - 1] + Math.hypot(stem.pts[i][0] - stem.pts[i - 1][0], stem.pts[i][1] - stem.pts[i - 1][1])); list.push(stem); stem.kids.forEach(kid => walk(kid.stem, depth + 1)); };
      out.roots.forEach(root => walk(root, 0));
      // in an endless row only the two circles in the middle are worked out; everything else is a copy of them
      const mid = out.main && layout === 'all' ? out.main.kids.filter(kid => { const x = kid.stem.end.C[0]; return x > 0 && x < 4 * out.big; }).map(kid => kid.stem) : null;
      const own = mid ? [out.main].concat(mid) : layout === 'ring' ? [out.main].concat(out.main.kids.slice(0, 2).map(kid => kid.stem)) : list;
      own.forEach(stem => { const inMid = p => (layout === 'all' ? p[0] >= -0.01 && p[0] < 4 * out.big : layout === 'ring' && stem === out.main ? (() => { let a = Math.atan2(p[1], p[0]) + Math.PI / (out.circles.length); a = ((a % TAU) + TAU) % TAU; return a < TAU * 2 / out.circles.length + 1e-6; })() : true); stem.mine = stem.pts.map(inMid); });
      own.forEach(stem => { [1, -1].forEach(side => { const edge = arbEdge(stem, side); for (let i = 0; i + 1 < edge.length; i++) if (stem.mine[i] || stem !== out.main) space.line([edge[i], edge[i + 1]], false, 's' + stem.tag, near, stem.way[i]); }); });
      if (out.edge && !out.clip) space.line(out.edge, true, 'edge', null);
      if (out.holePts) space.line(out.holePts, true, 'edge', null);
      if (out.wall) (layout === 'corner' || layout === 'round' || layout === 'medallion') && mirror && out.wall.slice().forEach(q => { if (q[3] < half + air * 0.75) space.add(q, 'axis', 0); });
      if (layout === 'border' && mirror) { for (let y = -out.big * 1.3; y <= out.big * 1.3; y += 0.4) space.add([0, y], 'axis', 0); }

      // the second stem: of a number of lines that keep the symmetry, the one that crosses the stems most squarely
      if (P.weave && !P.line && !(layout === 'border' && mirror)) {
        const r = out.big, keepOff = [], some = [], ringWay = layout === 'ring';
        const take = stem => { if (stem.end && !(stem === out.main)) { const q = stem.pts[stem.pts.length - 1]; keepOff.push([q[0], q[1], Math.min(0.2 * stem.end.r, 2)]); } stem.kids.forEach(kid => { const q = stem.pts[Math.min(stem.pts.length - 1, kid.at)]; keepOff.push([q[0], q[1], 2.4 * half + 0.8]); take(kid.stem); }); some.push(stem.pts); };
        if (layout === 'all') { const x0 = -0.01, x1 = 4 * r + 0.01; out.main.kids.forEach(kid => { const c = kid.stem.end.C[0]; if (c > x0 - 2 * r && c < x1 + 2 * r) take(kid.stem); }); some.push(out.main.pts.filter(p => p[0] > x0 && p[0] < x1)); keepOff.push([0, 0, 2.4 * half + 0.8]); } else out.roots.forEach(take);
        let best = null; const judge = (line, closed) => {
          const got = arbScore(line, closed, some, keepOff); if (!got || !got.count || (best && got.min <= best.min)) return;
          // over and under in turn only comes out even with an even number of crossings all round, or in one repeat
          const round = layout === 'all' ? arbScore(line.filter(p => p[0] > 0.013 * r && p[0] < 4.013 * r), false, some, []).count : closed ? got.count * (chain ? 1 : out.copies.length) : 0; if (round % 2) return;
          // both edges must cross the same stems, else it only grazes one
          const wide = { pts: line, w: line.map(() => half * 2 + air * 0.6), kids: [], closed }; if ([1, -1].some(side => arbScore(arbEdge(wide, side), closed, some, []).count !== got.count)) return;
          best = { min: got.min, line, closed };
        };
        if (chain) {
          const rm = ringWay ? Math.hypot(out.circles[0].C[0], out.circles[0].C[1]) : 0, x0 = layout === 'all' ? out.main.pts[0][0] : -R - 2, x1 = -x0, c0 = ringWay ? 0 : out.circles[0].C[0];
          for (const A of [0.3, 0.4, 0.5, 0.6, 0.7]) for (let j = 0; j < 12; j++) {
            const off = j * TAU / 12, wave = x => r * A * Math.cos(Math.PI * (x - c0) / (2 * r) + off), line = [];
            if (ringWay) { const n = out.circles.length * 24; for (let i = 0; i < n; i++) { const t = i / n, y = r * A * Math.cos(t * out.circles.length * Math.PI + off); line.push([(rm + y) * Math.cos(t * TAU), (rm + y) * Math.sin(t * TAU)]); } judge(line, true); continue; }
            const n = Math.ceil((x1 - x0) / (r / 10)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; line.push([x, wave(x)]); }
            judge(line, false);
          }
        } else for (let f = 0.3; f <= 0.92; f += 0.02) {
          if (layout === 'corner') { const o = out.edge[0], pts = out.edge.slice(1).map(p => [o[0] + (p[0] - o[0]) * f, o[1] + (p[1] - o[1]) * f]), fine = []; pts.forEach((p, i) => { if (i) fine.push([(p[0] + pts[i - 1][0]) / 2, (p[1] + pts[i - 1][1]) / 2]); fine.push(p); }); const n = fine.length, more = (a, b) => { const len = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + (a[0] - b[0]) / len * 2.5, a[1] + (a[1] - b[1]) / len * 2.5]; }; judge([more(fine[0], fine[1])].concat(fine, [more(fine[n - 1], fine[n - 2])]), false); }
          else { const base = P.layout === 'round' ? pnlRing(0, 0, R * f, 180) : out.edge.map(p => [p[0] * f, p[1] * f]), fine = []; base.forEach((p, i) => { const q = base[(i + 1) % base.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.2)); for (let j = 0; j < n; j++) fine.push([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); }); judge(fine, true); }
        }
        out.strand = best && best.min > 24 ? best : null;
        if (out.strand) { const stem = { pts: best.line, w: best.line.map(() => half * 0.8), kids: [], closed: best.closed }; [1, -1].forEach(side => space.line(arbEdge(stem, side), best.closed, 'strand', null)); if (layout === 'all') near.slice(1).forEach((g, m) => [1, -1].forEach(side => space.line(arbEdge(stem, side).map(p => arbPut(g, p)), false, 'strand' + m, null))); }
      }

      // ornaments on the mirror line or in the middle
      const still = (form, p, ang, L, side, bend, kind, copies) => { const set = arbSet(form, p, ang, L, side, bend); set.kind = kind; set.once = copies; out.extra.push(set); space.line(set.out, true, 'x', null); };
      if (out.centre && out.centre.r > 1) { const r = out.centre.r, f = ARB_FORM.flower(Math.max(5, out.centre.fold < 4 ? 8 : out.centre.fold)), L = r / 0.55; const n = f.lines.length, ang = -Math.PI / 2 + Math.PI / n; still(f, [-0.42 * L * Math.cos(ang), -0.42 * L * Math.sin(ang)], ang, L, 1, 0, 'flower', true); }
      if (layout === 'corner') { const p = arbPut([1, 0, 0, 1, out.edge[0][0], out.edge[0][1]], [R * 0.05, -R * 0.05]); still(ARB_FORM.palmette(), p, -Math.PI / 4, R * 0.24, 1, 0, 'palmette', true); }
      if (layout === 'border' && mirror) { const form = ARB_FORM.palmette(), foot = [0, out.big * 0.8]; let L = out.big * 1.5; for (; L > out.big * 0.5; L *= 0.95) if (space.clear(arbFine(arbSet(form, foot, -Math.PI / 2, L, 1, 0).out).out, air * 0.5, o => o[2] === 'axis')) break; still(form, foot, -Math.PI / 2, L, 1, 0, 'palmette', true); }

      const ends = { flower: () => ARB_FORM.flower(P.petals), palmette: () => ARB_FORM.palmette(), bud: () => ARB_FORM.bud(), split: () => ARB_FORM.split() }, endKinds = P.ends === 'mix' ? ['flower', 'palmette', 'bud'] : [P.ends];
      const seat = (form, p, ang, sizes, side, bend, gap, skip) => { for (const L of sizes) { const put = arbPlace(p, ang, L, side, bend); let bad = false; for (let i = 0; i < form.out.length && !bad; i += 5) { const q = put(form.out[i]); bad = space.hit(q, gap, o => skip(o, q, L)); } if (bad) continue; const set = arbSet(form, p, ang, L, side, bend), fine = arbFine(set.out); if (space.clear(fine.out, gap, (o, i) => skip(o, i < 0 ? null : fine.out[i], L))) return { set, L, fine }; } return null; };
      const keep = (got, kind, end) => { got.set.kind = kind; got.set.end = end; out.leaves.push(got.set); space.line(got.set.out, true, 'l' + out.leaves.length, near); };
      if (P.ends !== 'none') own.forEach(stem => {
        if (!stem.end || (stem === out.main && layout !== 'border')) return;
        const n = stem.pts.length, p = stem.pts[n - 1], d = arbDir(stem.pts, n - 1), sg = stem.end.sg, room = stem.end.r * spiralEnd, kind = endKinds[P.ends === 'mix' ? Math.floor(rng() * 3) : 0], long = room * 2.1;
        const got = seat(ends[kind](), p, Math.atan2(d[1], d[0]) + sg * (kind === 'flower' ? 62 : 30) * DEG, [1.12, 1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.42].map(k => k * long), -sg, kind === 'flower' ? 0 : 0.5, air * 0.8, (o, q) => o[2] === 's' + stem.tag && o[3] > stem.way[n - 1] - Math.max(1.5, room * 0.5) && (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) < room * 0.5));
        if (got) keep(got, kind, true);
      });
      // where two mirrored stems part, an ornament grows out between them
      if (mirror && !chain && P.ends !== 'none') { const disc = out.circles[0], ang = layout === 'corner' ? -Math.PI / 4 : -Math.PI / 2, d = [Math.cos(ang), Math.sin(ang)], o = layout === 'corner' ? out.edge[0] : [0, 0], foot = [disc.C[0] - disc.sigma * -d[1] * disc.r, disc.C[1] - disc.sigma * d[0] * disc.r], way = (foot[0] - o[0]) * d[0] + (foot[1] - o[1]) * d[1], open = Math.sqrt(2 * disc.r * (half + air));
        for (const shift of [0.75, 1, 1.3]) { const p = [o[0] + d[0] * (way + open * shift), o[1] + d[1] * (way + open * shift)], got = seat(ARB_FORM[P.ends === 'bud' ? 'bud' : 'palmette'](), p, ang, [1.3, 1.15, 1, 0.85, 0.7, 0.55, 0.45, 0.36].map(k => k * disc.r), 1, 0, air, o2 => o2[2] === 'axis'); if (got) { got.set.kind = P.ends === 'bud' ? 'bud' : 'palmette'; out.tops = [got.set]; near.forEach((g, m) => { if (layout !== 'corner' || !m) space.line(got.set.out.map(q => arbPut(g, q)), true, 'top', null); }); break; } } }
      // and one more points into each tip of a medallion
      if (mirror && layout === 'medallion' && P.ends !== 'none') { const kind = P.ends === 'bud' ? 'bud' : 'palmette', tall = Math.max(...out.edge.map(p => -p[1])); let best = null;
        for (let f = 0.5; f < 0.93; f += 0.03) { const got = seat(ARB_FORM[kind](), [0, -tall * f], -Math.PI / 2, [0.45, 0.39, 0.33, 0.28, 0.24, 0.2, 0.17, 0.14, 0.11].map(k => k * tall), 1, 0, air, o => o[2] === 'axis'); if (got && (!best || got.L > best.L + 1e-6)) best = got; }
        if (best) { best.set.kind = kind; out.tops = (out.tops || []).concat([best.set]); near.forEach(g => space.line(best.set.out.map(q => arbPut(g, q)), true, 'top', null)); } }
      const kinds = P.leaf === 'mix' ? ['split', 'half', 'plain'] : [P.leaf], thick = P.density / 100, size = P.leafsize / 100;
      if (P.leaf !== 'none') {
        const passes = [{ long: 1.15, least: 0.7, step: 0.6 - 0.2 * thick }, { long: 0.8, least: 0.45, step: 0.4 - 0.15 * thick }].concat(thick > 0.7 ? [{ long: 0.45, least: 0.28, step: 0.25 }] : []);
        passes.forEach((pass, turn) => own.forEach(stem => {
          const n = stem.pts.length, r = (stem.end || { r: out.big }).r, step = Math.max(0.9, pass.step * r), base = Math.max(pass.least * r * size * 0.8, 1.7 + 1.2 * (1 - thick)); let next = step * (stem === out.main || !stem.depth ? 0.6 : 0.9), nth = turn;
          for (let i = 2; i < n - 3; i++) {
            if (stem.way[i] < next || !stem.mine[i]) { if (!stem.mine[i]) next = Math.max(next, stem.way[i]); continue; }
            const p = stem.pts[i], d = arbDir(stem.pts, i, stem.closed), a = stem.pts[Math.max(0, i - 2)], b = stem.pts[Math.min(n - 1, i + 2)], bow = Math.sign((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) || 1, w = stem.w[i];
            let placed = false;
            for (const side of nth % 2 ? [1, -1] : [-1, 1]) {
              const inner = side === bow, kind = kinds[P.leaf === 'mix' ? (nth + stem.tag) % 3 : 0], long = r * pass.long * size * (inner ? 0.85 : 1), at = [p[0] - d[1] * w * side, p[1] + d[0] * w * side], lean = (inner ? 40 : 34) * DEG * (0.6 + P.lean / 125);
              const sizes = []; for (let L = long; L >= base; L *= 0.84) sizes.push(L);
              const got = seat(ARB_FORM[kind](), at, Math.atan2(d[1], d[0]) + side * lean, sizes, side, inner ? -Math.min(1.1, 0.5 * long / r) : Math.min(0.9, 0.45 + 0.2 * long / r), air, (o, q, L) => o[2] === 's' + stem.tag && Math.abs(o[3] - stem.way[i]) < 0.6 * L && (!q || Math.hypot(q[0] - at[0], q[1] - at[1]) < Math.max(0.3 * L, 2.2 * air)));
              if (got) { keep(got, kind, false); placed = true; if (turn) break; if (nth % 2 === 0) break; }
            }
            nth++; next = stem.way[i] + (placed ? step : step * 0.4);
          }
        }));
      }
      return out;
    }

    {
      const chainOnly = P => ['border', 'ring', 'all'].includes(P.layout);
      const plan = (P, R) => { const Q = Object.assign({}, P); ['_w', '_d', '_s', '_t', 'colour', 'veins', 'frame', 'line'].forEach(k => delete Q[k]); return memo('arabesque', JSON.stringify([Q, R]), () => arbBuild(P, R)); };
      defGen({
        id: 'arabesque', group: 'Pattern generators', lib: 'Borders and frames', name: 'Arabesque Maker', subtitle: 'Spiral stems with split leaves, palmettes, buds and flowers, as a border, a ring, a round, a medallion, a corner or an endless repeat',
        blurb: 'An arabesque is built on circles that touch. A stem runs round the rim of one circle and winds inwards; where the next circle touches, a branch goes over to it and turns the other way. That is why the branches leave so smoothly, and why no stem ever crosses another.',
        params: [
          gS('layout', 'Form', 'round', [['round', 'Round piece'], ['medallion', 'Medallion'], ['corner', 'Corner piece'], ['border', 'Straight border'], ['ring', 'Ring'], ['all', 'All-over repeat']], { tip: 'What the arabesque is for. An all-over repeat can be saved as a seamless tile under Make.' }),
          gS('sym', 'Symmetry', 'mirror', [['mirror', 'Mirrored'], ['turn', 'Turning one way']], { on: P => P.layout !== 'ring', tip: 'Mirrored makes the left side the mirror image of the right. Otherwise all stems turn the same way round.' }),
          gR('fold', 'Parts of the round', 6, 2, 16, 1, { on: P => P.layout === 'round', tip: 'How often the same part is repeated round the middle.' }),
          gR('count', 'Spirals in a row', 8, 3, 24, 1, { on: chainOnly, tip: 'How many spirals stand side by side. A ring always takes an even number.' }),
          gR('density', 'Density (%)', 60, 0, 100, 5, { tip: 'More puts in smaller branches and leaves until little space is left. Less keeps the drawing open.' }),
          gS('leaf', 'Leaves', 'split', [['split', 'Split leaves (rumi)'], ['half', 'Half palmettes'], ['plain', 'Plain leaves'], ['mix', 'All three'], ['none', 'None']], { tip: 'The leaves along the stems. Each starts on the stem and leaves it in the direction in which the stem grows.' }),
          gS('ends', 'At the end of a stem', 'flower', [['flower', 'Flowers'], ['palmette', 'Palmettes'], ['bud', 'Buds'], ['split', 'Split leaves'], ['mix', 'Flowers, palmettes and buds'], ['none', 'Nothing']], { tip: 'What sits in the middle of each spiral.' }),
          gR('seed', 'Variation', 1, 1, 999, 1, { on: P => !chainOnly(P) || P.ends === 'mix', tip: 'Another number grows other branches. The same number always gives the same drawing.' }),
          gB('colour', 'Colour', true, { tip: 'Colours stems, leaves and flowers. The colours come from Colours, or are four plain ones without it.' }),
          gR('curl', 'Turns of a spiral', 1.1, 0.5, 2, 0.05, { adv: true, tip: 'How far a stem winds inwards. More turns leave less room for leaves.' }),
          gR('stem', 'Stem thickness (mm)', 0.9, 0.3, 2.5, 0.1, { adv: true, tip: 'Thickness of the main stem. Branches are thinner, and all stems become thinner towards their end.' }),
          gB('line', 'Stems as single lines', false, { adv: true, tip: 'Draws each stem as one line in place of a shape with two edges.' }),
          gB('weave', 'Weave a second stem through', false, { adv: true, on: P => !P.line && !(P.layout === 'border' && P.sym === 'mirror'), tip: 'Adds one more stem that goes over and under the others in turn. It is left out where it would only graze them.' }),
          gR('leafsize', 'Size of the leaves (%)', 100, 40, 160, 5, { adv: true, on: P => P.leaf !== 'none', tip: 'The size a leaf starts with. It becomes smaller where there is not enough room.' }),
          gR('lean', 'Angle of the leaves (%)', 50, 0, 100, 5, { adv: true, on: P => P.leaf !== 'none', tip: 'Low: the leaves lie close along the stem. High: they stand out from it.' }),
          gR('air', 'Space between the shapes (mm)', 0.5, 0.2, 2, 0.1, { adv: true, tip: 'The least distance between leaves, stems and edge. More is easier to cut out or to paint.' }),
          gR('petals', 'Petals of the flowers', 6, 4, 10, 1, { adv: true, on: P => P.ends === 'flower' || P.ends === 'mix', tip: 'How many petals each flower at the end of a stem has.' }),
          gB('veins', 'Lines inside leaves and flowers', true, { adv: true, tip: 'Draws veins, petals and eyes inside the shapes.' }),
          gS('shape', 'Outline of the medallion', 'almond', Object.keys(PNL_SHAPES).map(k => [k, PNL_SHAPES[k]]), { adv: true, on: P => P.layout === 'medallion', tip: 'The outline that the medallion fills.' }),
          gR('tall', 'Height of the medallion (% of its width)', 145, 60, 250, 5, { adv: true, on: P => P.layout === 'medallion', tip: 'Over 100 the medallion stands upright, under 100 it lies down.' }),
          gS('rim', 'Outline of the round', 'circle', [['circle', 'Circle'], ['lobed', 'Lobed']], { adv: true, on: P => P.layout === 'round', tip: 'The edge of the round: a plain circle, or a lobe for each part.' }),
          gR('heart', 'Flower in the middle (% of the size)', 14, 0, 40, 1, { adv: true, on: P => P.layout === 'round' || P.layout === 'medallion', tip: 'The size of the flower that the stems grow from. 0 leaves it out.' }),
          gR('hollow', 'Hollow side of the corner (%)', 50, 0, 100, 5, { adv: true, on: P => P.layout === 'corner', tip: 'How deep the long side of the corner piece curves in.' }),
          gR('rows', 'Borders one above the other', 3, 1, 8, 1, { adv: true, on: P => P.layout === 'border', tip: 'Repeats the straight border as often as there is room for it.' }),
          gR('rowgap', 'Distance between rows (%)', 98, 90, 140, 1, { adv: true, on: P => P.layout === 'all', tip: 'How far the rows of an all-over repeat are apart. At 100 it is the width of a spiral.' }),
          gB('frame', 'Outline round the arabesque', true, { adv: true, tip: 'Draws the edge that the arabesque fills.' })
        ],
        steps: [['The form', 'Draw the outline that the arabesque has to fill, and the lines of symmetry.'], ['Circles that touch', 'Fill it with circles. Each touches the one before it, and two that touch will turn opposite ways.'], ['The stems', 'Run round each rim and wind inwards. Where circles touch, the branch goes over to the next one.'], ['Leaves', 'Give the stems their thickness. Set each leaf on the edge of the stem, leaving in its direction.'], ['Ink', 'Repeat or mirror the part all round, and ink it.']],
        summary: P => ({ round: 'Arabesque round', medallion: 'Arabesque medallion', corner: 'Arabesque corner piece', border: 'Arabesque border', ring: 'Arabesque ring', all: 'Arabesque repeat' })[P.layout],
        repeat(P, R) {
          if (P.layout !== 'all') return null;
          const r = R / P.count, pitch = 2 * r * P.rowgap / 100, down = P.sym === 'mirror' ? [2 * r, 2 * pitch] : [r, pitch];
          return { T1: [4 * r, 0], T2: down, field: need => { const times = Math.max(1, Math.ceil(need / R)); return { R: R * times, set: { count: P.count * times } }; } };
        },
        draw(h, P, st) {
          const R = h.R, B = plan(P, R), s = h.s, tones = P.colour;
          const each = (list, fn) => list.forEach(g => { h.c.save(); h.c.transform(g[0], g[1], g[2], g[3], g[4] * s, g[5] * s); fn(g); h.c.restore(); });
          const rows = B.rows || 1, tall = B.edge && P.layout === 'border' ? B.edge[2][1] * 2 : 0, shifts = Array.from({ length: rows }, (_, i) => (i - (rows - 1) / 2) * tall);
          const outline = pts => shifts.forEach(y => h.poly(pts.map(p => [p[0], p[1] + y]), true));
          if (st < 4) {
            h.guide(0.7, [5, 3]); if (B.edge) outline(B.edge); if (B.holePts) h.poly(B.holePts, true);
            h.guide(0.5, [2, 3]);
            if (P.layout === 'round' || P.layout === 'medallion') { const n = B.centre.fold * (P.sym === 'mirror' ? 2 : 1); for (let i = 0; i < n; i++) { const ang = -Math.PI / 2 + i * TAU / n; h.line(0, 0, 1.02 * R * Math.cos(ang), 1.02 * R * Math.sin(ang)); } }
            if (P.layout === 'corner' && P.sym === 'mirror') h.line(-R, R, 0.3 * R, -0.3 * R);
            if (P.layout === 'border' || P.layout === 'all') h.line(-R, 0, R, 0);
            if (st === 0) return '';
          }
          if (st === 1 || st === 2) {
            const chain = !!B.main;
            if (B.clip) { h.c.save(); h.clipRect(R, R); }
            const circles = () => { B.circles.forEach(o => { h.colour(o.sigma > 0 ? '#1f4e8c' : '#8a3324', 0.9, st === 1 ? 0.9 : 0.35); h.circle(o.C[0], o.C[1], o.r); if (st === 1) { const at = o.phi + o.sigma * 0.9, tip = [o.C[0] + o.r * 0.62 * Math.cos(at), o.C[1] + o.r * 0.62 * Math.sin(at)]; if (o.r > 2.5) { h.arc(o.C[0], o.C[1], o.r * 0.62, o.phi, at, o.sigma < 0); const dir = at + o.sigma * Math.PI / 2, q = o.r * 0.18; h.poly([[tip[0] - q * Math.cos(dir - 0.5), tip[1] - q * Math.sin(dir - 0.5)], tip, [tip[0] - q * Math.cos(dir + 0.5), tip[1] - q * Math.sin(dir + 0.5)]]); } } }); };
            const lines = stem => { h.poly(stem.pts, stem.closed); stem.kids.forEach(kid => lines(kid.stem)); };
            circles();
            if (st === 2) { h.colour('#1f4e8c', 1.5); B.roots.forEach(lines); }
            if (st === 2 && B.strand) { h.colour('#8a3324', 1.3); h.poly(B.strand.line, B.strand.closed); }
            if (!chain) { const some = B.copies.slice(1); h.thin(0.25); each(some, () => { B.circles.forEach(o => h.circle(o.C[0], o.C[1], o.r)); }); }
            if (B.clip) h.c.restore();
            return `${B.circles.length} circles in one part, the largest ${(2 * B.big).toFixed(1)} mm across.`;
          }
          // the finished shapes
          const loops = B.roots.map(arbOutline), stemTone = tones && pnlTone(h, 0, 0.9), leafTone = { split: tones && pnlTone(h, 1, 0.85), half: tones && pnlTone(h, 1, 0.65), plain: tones && pnlTone(h, 2, 0.75), bud: tones && pnlTone(h, 2, 0.8), palmette: tones && pnlTone(h, 2, 0.8), flower: tones && pnlTone(h, 2, 0.8) };
          const inkOf = w => (st < 4 ? h.colour('#1f4e8c', w) : h.ink(w));
          const stems = () => { const lines = stem => { h.poly(stem.pts, stem.closed); stem.kids.forEach(kid => lines(kid.stem)); }; inkOf(P.line ? 1.7 : 1); if (P.line) B.roots.forEach(lines); else loops.forEach(list => pnlLoops(h, list, st >= 4 && stemTone)); };
          const weave = B.strand && !P.line ? memo('arabesque-weave', JSON.stringify([P.stem, B.strand.min, loops.length, B.copies.length, P.seed, P.density, P.fold, P.count, P.layout, P.sym, P.curl, P.air, P.shape, P.tall, P.rim, P.heart, P.hollow, P.rowgap, R]), () => arbWeave(B.strand.line, B.strand.closed, P.stem * 0.4, B.main ? loops : B.copies.flatMap(g => loops.map(list => list.map(l => l.map(p => arbPut(g, p))))), P.layout === 'corner' || P.layout === 'border' ? B.edge : null)) : null;
          const strandTone = tones && pnlTone(h, 1, 0.5);
          // the woven stems, all copies of a row at once
          const woven = () => {
            const list = B.main ? (P.layout === 'border' ? B.copies : [ARB_ONE]) : B.copies;
            if (tones && st >= 4) { h.c.save(); if (!B.strand.closed && !B.clip) pnlClip(h, [B.edge]); pnlLoops(h, weave.body, strandTone, false); h.c.restore(); each(list, () => loops.forEach(l => pnlLoops(h, l, stemTone, false))); weave.patches.forEach(p => pnlLoops(h, [p], strandTone, false)); }
            inkOf(1); weave.under.forEach(p => h.poly(p)); weave.over.forEach(p => h.poly(p));
          };
          const leaf = o => { inkOf(1.05); pnlLoops(h, [o.out], st >= 4 && leafTone[o.kind]); if (P.veins && st >= 4) { h.ink(0.7); if (o.lines.length) h.polys(o.lines); o.inside.forEach(l => pnlLoops(h, [l], tones && PNL_PAPER)); } };
          const copies = st < 4 ? [ARB_ONE] : B.copies;
          h.c.save(); if (B.clip) h.clipRect(R, R);
          shifts.forEach((y, i) => {
            if (st < 4 && i) return;
            h.c.save(); h.c.translate(0, y * s);
            const rowsOf = B.rowCopies && st >= 4 ? B.rowCopies : B.main && B.main.closed ? [ARB_ONE] : copies;
            if (weave && st >= 4) { if (B.rowCopies) each(rowsOf, woven); else woven(); } else each(rowsOf, stems);
            each(copies, () => B.leaves.forEach(leaf));
            B.extra.forEach(leaf); if (B.tops) each(P.layout === 'corner' || st < 4 ? [ARB_ONE] : B.copies.slice(0, B.centre.fold), () => B.tops.forEach(leaf));
            h.c.restore();
          });
          h.c.restore();
          if (st >= 4 && P.frame && B.edge) { h.ink(1.3); if (B.clip) h.square(R).ink(1.3); if (B.clip) h.poly(B.edge, true); else outline(B.edge); if (B.holePts) h.poly(B.holePts, true); }
          const many = B.leaves.filter(o => !o.end).length * (B.clip ? 1 : B.copies.length) * rows;
          if (P.weave && !P.line && !B.strand && !(P.layout === 'border' && P.sym === 'mirror')) return 'A second stem would only graze the others here, so it is left out. Another variation or density may have room for it.';
          return B.clip ? `${B.leaves.length} leaves and flowers in each repeat, which is ${B.T1[0].toFixed(1)} mm wide.` : `${B.circles.length * (B.main ? rows * (P.layout === 'border' ? B.copies.length : 1) : B.copies.length)} spirals and ${many} leaves.`;
        }
      });
    }
