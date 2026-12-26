    /**
     * ============================================================================
     * V11 3D PRINT, TWISTED VASE AND BALL RUN: flat drawings that go up (see P3D_WAYS in v11-ui-print3d-0real.js)
     *
     * P3D_WAYS.round, twist   the outline of the drawing goes up and turns on its way: a vase. Round outlines would give a plain cup, so then the piece in the middle
     *                         of the drawing is taken, if it has corners.
     * P3D_WAYS.run            only for labyrinths, mazes and spirals (suits): the way is a lane that goes down all along, with walls beside it, for a marble.
     *                         ptTrack lays out lanes and walls from the geometry of the drawing itself, not from its lines. The height of the lane is its slope times
     *                         the distance to the end, measured inside the lanes for the middle of a ball (ptFar): so it goes down everywhere, in side paths and at forks too, and no marble is
     *                         caught in a hollow. The walls stand above the higher one of the lanes beside them.
     * This file is read before -8pieces, -8round, -8tools and -8woven. So it only uses them inside functions, and -8tools calls ptWays() to put both into the lists.
     * Names that start with pt are for this file.
     * ============================================================================
     */

    /* ======================== twisted vase ======================== */
    const ptRoundness = ring => { const b = mkBox([ring]), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; let lo = Infinity, hi = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], d = Math.hypot(p[0] - cx, p[1] - cy); hi = Math.max(hi, d); lo = Math.min(lo, mkSegDist(cx, cy, p[0], p[1], q[0], q[1])); }); return { cx, cy, lo, hi, round: hi - lo < 0.035 * hi }; };
    function ptTwist(P, V, width, ctx) {
      const notes = [], warn = text => notes.push({ text, kind: 'warn' }), none = { none: 'This drawing has no closed outline to make a vase from.' };
      const data = fpFlat(ctx, { kind: 'colours', line: 0.8, rim: 0.8, plate: 1, rise: 0, fill: 0.4, edge: 'own', room: 0, least: 0.6, round: 0, reels: 2, hole: 0, tiles: 1, ink: true }, V, width); if (data.tooMany) return { tooMany: true }; if (data.none) return typeof data.none === 'string' ? { none: data.none } : none;
      const outs = data.flat.loops.filter(lp => lp.b === 0).map(lp => tlLoops(data.flat, lp.ids)).sort((one, two) => mkArea(two) - mkArea(one)); if (!outs.length) return none; let ring = outs[0], how = V.tv_from, framed = !!data.alone;
      // a frame that was only put round the drawing to hold it together is not its outline: what lies inside it is
      if (framed) {
        const list = fpPieces(data).map(pc => pc.loops.map(one => one.map(p => [p[0] / P3D_UNIT, p[1] / P3D_UNIT]))).filter(rings => !rings[0].some(p => ring.some((q, i) => { const r = ring[(i + 1) % ring.length]; return mkSegDist(p[0], p[1], q[0], q[1], r[0], r[1]) < 1.15; }))), own = list.length ? wvAround(list.map(rings => rings[0]), 'own', 0.8, Math.max(V.tol, 0.01)) : [];
        const big = own.sort((one, two) => mkArea(two) - mkArea(one))[0]; if (big && mkArea(big) > 0.3 * mkArea(ring)) { ring = big; framed = false; }
      }
      const whole = ptRoundness(ring), middle = () => fpPieces(data).map(pc => ({ ring: pc.loops[0].map(p => [p[0] / P3D_UNIT, p[1] / P3D_UNIT]), area: pc.area })).map(one => Object.assign(one, ptRoundness(one.ring))).filter(one => !one.round && one.hi > 0.05 * whole.hi && Math.hypot(one.cx - whole.cx, one.cy - whole.cy) < 0.05 * whole.hi).sort((one, two) => two.hi - one.hi)[0];
      if (how !== 'own') { const best = how === 'mid' || whole.round || framed ? middle() : null; if (best) { ring = best.ring; framed = false; notes.push(how === 'mid' ? 'The form comes from the piece in the middle of the drawing.' : 'The outline of this drawing is plain, so the form comes from the piece in its middle.'); } else if (how === 'mid') warn('There is no piece with corners in the middle of this drawing, so the outline was taken.'); }
      const shape = ptRoundness(ring); if (shape.round) warn('The outline is a circle, and a circle turned stays a circle: this gives a plain vase.'); else if (framed) warn('By itself this drawing does not hold together as one piece, so its frame was taken as the outline.');
      // to a radius of 1 round its middle, with deeper folds if wanted, then as large as asked for
      const deep = +V.tv_deep / 100, polar = ring.map(p => { const x = (p[0] - shape.cx) / shape.hi, y = (p[1] - shape.cy) / shape.hi, d = Math.hypot(x, y) || 1e-9, k = Math.pow(d, deep) / d; return [x * k, y * k]; });
      const tall = +V.tv_tall, turn = +V.tv_turn * DEG, form = FR_SHAPES[V.tv_shape] || FR_SHAPES.straight, tol = Math.max(0.02, 2 * V.tol), rows = Math.min(400, Math.max(V.tv_shape === 'straight' ? 1 : 48, Math.ceil(Math.abs(turn) / Math.sqrt(8 * tol / (width / 2))), Math.ceil(Math.abs(turn) > 0 ? tall / 6 : 1)));
      const at = t => { const a = turn * t, s = form(t); return [Math.cos(a) * s, Math.sin(a) * s]; }; const across = list => { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= rows; i++) { const [co, si] = at(i / rows); list.forEach(p => { const x = p[0] * co - p[1] * si; lo = Math.min(lo, x); hi = Math.max(hi, x); }); } return hi - lo; };
      const size = width / across(polar), soft = Math.max(0, +V.tv_soft), clean = list => list.filter((p, i) => { const q = list[(i + 1) % list.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02; }), largest = list => list.filter(one => mkArea(one) > 0).sort((one, two) => mkArea(two) - mkArea(one))[0];
      let outer = polar.map(p => [p[0] * size, p[1] * size]); { const sound = largest(mkRegion([[outer]], n => n > 0, 0.004).map(part => part.pts)); if (!sound) return none; outer = sound; }
      if (soft > 0.05) { let one = outer; for (const d of [-soft, 2 * soft, -soft]) one = one && largest(makeOffset(one, d, { round: true, tol: Math.max(V.tol, 0.008), minArea: 0 })); if (one && mkArea(one) > 0.7 * mkArea(outer)) outer = one; }
      { const far = across(outer); outer = outer.map(p => [p[0] * width / far, p[1] * width / far]); }      // as wide as asked for, also with its corners rounded
      // longer edges get corners on their way, so that the turned faces stay smooth
      const least = Math.min(...Array.from({ length: rows + 1 }, (_, i) => form(i / rows))), lean = Math.atan(size * Math.abs(turn) / tall), split = list => { const step = 3, out = []; list.forEach((p, i) => { const q = list[(i + 1) % list.length], parts = turn ? Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step) : 1; for (let k = 0; k < parts; k++) out.push([p[0] + (q[0] - p[0]) * k / parts, p[1] + (q[1] - p[1]) * k / parts]); }); return out; };
      const solid = V.tv_inside === 'solid', wall = Math.max(+V.tv_wall, V.thin), floor = Math.min(Math.max(+V.tv_floor, V.thin), 0.5 * tall); outer = split(clean(outer)); let inner = null;
      if (!solid) { inner = largest(makeOffset(outer, wall / (least * Math.cos(Math.min(lean, 1.1))), { round: false, tol: Math.max(V.tol, 0.008), minArea: 4 })); if (!inner) return { none: 'The vase would have no room inside at this size. Make it larger or its wall thinner.' }; inner = split(clean(inner)); }
      if ((outer.length + (inner ? inner.length : 0)) * 2 * rows > FP_MOST) return { tooMany: true };
      const body = fpBody(), put = (p, z) => { const [co, si] = at(z / tall); return body.at(p[0] * co - p[1] * si, p[0] * si + p[1] * co, z); }, skin = (list, levels, out) => { for (let k = 1; k < levels.length; k++) { let a = put(list[0], levels[k - 1]), d = put(list[0], levels[k]); for (let i = 1; i <= list.length; i++) { const p = list[i % list.length], b = put(p, levels[k - 1]), c = put(p, levels[k]); if (out) { body.add(a, b, c); body.add(a, c, d); } else { body.add(a, c, b); body.add(a, d, c); } a = b; d = c; } } };
      const lid = (rings, z, up) => { const X = [], Y = [], pts = [], [co, si] = at(z / tall), ids = rings.map(list => list.map(p => { X.push(Math.round((p[0] * co - p[1] * si) * P3D_UNIT)); Y.push(Math.round((p[0] * si + p[1] * co) * P3D_UNIT)); return pts.push(p) - 1; })), fill = p3dFill(X, Y, ids); if (!fill) return false; for (let i = 0; i < fill.length; i += 3) { const one = put(pts[fill[i]], z), two = put(pts[fill[i + 1]], z), three = put(pts[fill[i + 2]], z); if (up) body.add(one, two, three); else body.add(one, three, two); } return true; };
      const levels = Array.from({ length: rows + 1 }, (_, i) => tall * i / rows); skin(outer, levels, true); let sound = lid([outer], 0, false);
      if (solid) sound = lid([outer], tall, true) && sound; else { const from = [floor].concat(levels.filter(z => z > floor + 0.2 * tall / rows)); skin(inner, from, false); sound = lid([inner], floor, true) && lid([outer, inner.slice().reverse()], tall, true) && sound; }
      if (!sound) return { none: P3S_FAIL };
      if (lean > 46 * DEG) warn(`The outermost corners lean ${Math.round(lean / DEG)}° from upright. Beyond about 45° they may sag: turn it less or make it higher.`);
      if (solid) notes.push('It is solid. In your slicer choose "Spiral vase": it then prints one thin wall all the way up, without a seam.'); else notes.push('It prints standing, without supports.', 'Printed walls are seldom watertight. For fresh flowers put a glass inside.');
      const done = fpDone([{ name: 'Vase', col: P3D_BODY, mesh: body }], body, notes); if (!done.none) { done.info2 = { rows, lean, wall, corners: outer.length }; if (!solid) done.wall = wall; } return done;
    }

    /* ======================== ball run ======================== */
    // The drawing as a way for a ball: { type, P }, or null
    function ptDrawing() {
      const lab = (circuits, mirror) => ({ type: 'labyrinth', P: { kind: 'classical', clac: String(circuits), outline: 'round', turn: 'round', side: 'bottom', mirror: !!mirror } });
      if (state.mode === 'guided') return (currentPattern() || {}).id === 'classical-labyrinth' ? lab(4 * ((state.variationIndex || 0) + 1) - 1) : null; if (state.mode !== 'generators') return null; const id = state.generators.activeId;
      if (id === 'labyrinth-designer') return { type: 'labyrinth', P: gxParams(id) }; if (id === 'spirals') return { type: 'spiral', P: gxParams(id) }; if (id !== 'mazes') return null; const P = gxParams(id); return P.kind === 'classical' ? lab(4 * +P.circuits - 1, P.mirror) : { type: 'maze', P };
    }
    const ptOuter = parts => parts.map(part => part.pts).sort((one, two) => mkArea(two) - mkArea(one))[0];
    const ptRoom = ball => ball + Math.max(0.6, 0.12 * ball);       // the lane that a ball needs
    // A line made wide, with round ends. pts in mm
    function ptBand(pts, half) {
      const side = d => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; return [p[0] - (b[1] - a[1]) / len * d, p[1] + (b[0] - a[0]) / len * d]; }), end = (p, q) => { const a = Math.atan2(p[1] - q[1], p[0] - q[0]); return Array.from({ length: 13 }, (_, i) => [p[0] + half * Math.cos(a + (i + 1) * Math.PI / 14 - Math.PI / 2), p[1] + half * Math.sin(a + (i + 1) * Math.PI / 14 - Math.PI / 2)]); }, n = pts.length;
      return side(-half).concat(end(pts[n - 1], pts[n - 2]), side(half).reverse(), end(pts[0], pts[1]));
    }
    /**
     * Lanes and walls in mm, y up: { lanes: rings (area on the left), outline: [ring], wide: clear width of the lane, wall, inner: [points inside], mouth: [points at the edge], notes } or { none }
     */
    function ptTrack(want, V, width) {
      const { type, P } = want, notes = [], wall = Math.max(+V.br_wall, V.thin, 0.8), ball = +V.br_ball, flat = parts => parts.flatMap(part => [part.pts, ...part.holes]), tight = 'The lanes would be too narrow at this size. Make the print larger, or choose fewer circuits, cells or turns.';
      if (type === 'labyrinth') {
        let share = 20, k = 1, lab, T, s, loops; const box = list => mkBox([list]);
        for (let i = 0; i < 5; i++) { lab = gtlMake(Object.assign({}, P, { wall: share })); const place = gtlPlace(lab, P, k * width / 1.94); ({ s, T } = place); loops = [lab.solid.map(T)]; const b = box(loops[0]); k *= width / b.w; share = Math.min(60, Math.max(4, 100 * wall / (lab.pitch * s))); }
        const up = list => { const out = list.map(p => { const q = T(p); return [q[0], -q[1]]; }); return mkArea(out) < 0 ? out.reverse() : out; }, corridor = up(lab.corridor), solid = up(lab.solid), outline = ptOuter(mkRegion([[solid, corridor]], n => n > 0, 0.004)), lanes = flat(mkRegion([[corridor], [outline]], (one, two) => one > 0 && two > 0, 0.004)), first = lab.path[0], last = lab.path[lab.path.length - 1], spot = p => { const q = T(p); return [q[0], -q[1]]; };
        const wide = lab.pitch * s * (1 - share / 100); return { lanes, outline: [outline], wide, wall: lab.pitch * s * share / 100, grow: true, inner: [spot(last)], mouth: [spot([first[0], lab.kind === 'classical' ? lab.g : gtlLevel(lab.shape, lab.Rout, first[0])])], notes, none: wide < 2.2 ? tight : null };
      }
      if (type === 'maze') {
        const { cells, open, start, goal, doorIn, box: [x0, y0, x1, y1] } = GP_TILES.mazeOf(P), k = (width - wall) / (x1 - x0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, T = p => [(p[0] - cx) * k, -(p[1] - cy) * k], half = wall / 2, square = P.kind === 'square';
        const stroke = pts => { const list = pts.map(T); if (list.length > 2) { const band = ptBand(list, half); return mkArea(band) < 0 ? band.reverse() : band; } const [a, b] = list, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len; if (!square) { const band = ptBand([a, b], half); return mkArea(band) < 0 ? band.reverse() : band; } const p = [a[0] - ux * half, a[1] - uy * half], q = [b[0] + ux * half, b[1] + uy * half], nx = -uy * half, ny = ux * half; return [[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]]; };
        const edge = [], walls = []; let shortest = Infinity; cells.forEach((cl, i) => cl.edges.forEach(e => { const n = e.pts.length, len = Math.hypot(e.pts[n - 1][0] - e.pts[0][0], e.pts[n - 1][1] - e.pts[0][1]) * k; if (e.n < 0) { edge.push(e.pts); if (e !== doorIn) walls.push(e.pts); } else if (e.n > i) { if (!open.has(i + ',' + e.n)) walls.push(e.pts); else shortest = Math.min(shortest, len); } }));
        const outline = ptOuter(mkRegion([edge.map(stroke)], n => n > 0, 0.004)), lanes = flat(mkRegion([[outline], walls.map(stroke)], (one, two) => one > 0 && two <= 0, 0.004).filter(part => mkArea(part.pts) > 1)), at = pts => { const m = pts.length >> 1, p = T(pts.length % 2 ? pts[m] : [(pts[m - 1][0] + pts[m][0]) / 2, (pts[m - 1][1] + pts[m][1]) / 2]); return p; };
        const across = P.kind === 'triangle' ? k * SQRT3 / 3 : P.kind === 'hex' ? k : Math.min(k, shortest), wide = across - wall; void start; return { lanes, outline: [outline], wide, wall, grow: true, inner: [T(cells[goal].c)], mouth: [at(doorIn.pts)], notes, none: wide < 2.2 ? tight : null };
      }
      // a spiral: its line is the middle of the lane
      if (P.kind === 'euler') return { none: 'An Euler spiral winds itself up round two points, so a marble would not find a way out. Choose one of the other spirals.' };
      const turns = P.turns, total = turns * TAU, per = 72, N = Math.max(24, Math.round(per * turns)), rf = th => P.kind === 'arch' ? Math.pow(th, P.power) : P.kind === 'log' ? Math.exp(Math.log(P.growth) / TAU * th) : P.kind === 'fermat' ? Math.sqrt(th) : P.kind === 'hyper' ? 1 / th : 1 / Math.sqrt(th), least = P.kind === 'hyper' || P.kind === 'lituus' ? total / 40 : 0, t0 = least + (total - least) * P.inner / 100;
      let one = Array.from({ length: N + 1 }, (_, i) => { const th = t0 + (total - t0) * i / N, r = rf(th) * (P.waves ? 1 + P.depth / 100 * Math.sin(P.waves * th) : 1); return [r * Math.cos(th), -r * Math.sin(th)]; }); if (Math.hypot(...one[0]) > Math.hypot(...one[N])) one.reverse(); const most = Math.max(...one.map(p => Math.hypot(p[0], p[1])));
      const arms = Math.max(1, Math.round(P.arms)) * (P.kind === 'fermat' && P.mirror && P.arms % 2 ? 2 : 1), R = width / 2, spin = (pts, a) => pts.map(p => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]), edge = Math.max(2 * wall, 0.03 * width);
      if (P.both) notes.push('Only the spirals that wind one way were taken: lanes cannot cross.');
      // how far each place is from the next turn, or from the next arm; near the middle a lane no longer fits
      const lay = lane => { const far = (R - edge - lane / 2) / most, mid = one.map(p => [p[0] * far, p[1] * far]), others = []; for (let a = 0; a < arms; a++) spin(mid, a * TAU / arms).forEach((p, i) => others.push([p[0], p[1], a, i])); let from = 0; const need = lane + wall, half = per / 2; for (let i = 0; i <= N; i++) { const p = mid[i]; if (others.some(q => (q[2] || Math.abs(q[3] - i) >= half) && q[3] >= from && Math.abs(q[0] - p[0]) < need && Math.hypot(q[0] - p[0], q[1] - p[1]) < need - 0.02)) from = i + 1; } const left = mid.slice(from); let long = 0; for (let i = 1; i < left.length; i++) long += Math.hypot(left[i][0] - left[i - 1][0], left[i][1] - left[i - 1][1]); return { left, long, from }; };
      let lane = 0, best = null; if (ball > 0) { lane = ptRoom(ball); best = lay(lane); } else { let score = 0; for (const mm of [18, 16, 14, 12, 10.5, 9, 8, 7, 6, 5, 4.2, 3.4, 2.8]) { const now = lay(mm), points = now.long * Math.sqrt(mm); if (now.left.length > per / 3 && points > 1.02 * score) { score = points; lane = mm; best = now; } } }
      if (!best || best.left.length < per / 3 || best.long < 6 * lane) return { none: ball > 0 ? `A ball of ${p3dMm(ball)} mm finds no way between the turns of this spiral at this size. Make the print larger, or take a smaller ball.` : tight }; if (best.from > 0.3 * per) notes.push('Near the middle the turns lie too close together for a lane, so it begins further out.');
      // out through the edge: a bend that turns outwards, so that the lane does not end in a long slit along the edge
      const { left } = best, m = left.length, line = left.slice(), step = lane / 12; let [x, y] = left[m - 1], head = Math.atan2(y - left[m - 2][1], x - left[m - 2][0]), exit = null;
      while (Math.hypot(x, y) < R + 1.2 * lane && line.length < m + 2000) { const off = Math.atan2(Math.sin(Math.atan2(y, x) - head), Math.cos(Math.atan2(y, x) - head)); if (Math.abs(off) > 25 * DEG) head += Math.sign(off) * step / (1.3 * lane); const from = [x, y]; x += step * Math.cos(head); y += step * Math.sin(head); line.push([x, y]); if (!exit && Math.hypot(x, y) >= R) { const a = Math.hypot(...from), t = (R - a) / (Math.hypot(x, y) - a); exit = [from[0] + (x - from[0]) * t, from[1] + (y - from[1]) * t]; } }
      const bands = Array.from({ length: arms }, (_, a) => { const band = ptBand(spin(line, a * TAU / arms), lane / 2); return mkArea(band) < 0 ? band.reverse() : band; }), outline = p3dCircle(0, 0, R, V.tol), lanes = flat(mkRegion([bands, [outline]], (n, two) => n > 0 && two > 0, 0.004).filter(part => mkArea(part.pts) > lane)), each = pt => Array.from({ length: arms }, (_, a) => spin([pt], a * TAU / arms)[0]);
      if (arms > 1) notes.push(`There are ${arms} lanes: a race for as many marbles.`); return { lanes, outline: [outline], wide: lane, wall, inner: each(left[0]), mouth: each(exit), notes };
    }
    // Fast marching on a grid W wide: from the seeds [place, distance] through all places where open is 1. -> distances, -1 where it does not get to
    function ptMarch(open, W, cell, seeds) {
      const D = new Float64Array(open.length).fill(Infinity), done = new Uint8Array(open.length), heap = [], up = (d, v) => { let i = heap.push([d, v]) - 1; while (i) { const m = (i - 1) >> 1; if (heap[m][0] <= d) break; heap[i] = heap[m]; i = m; } heap[i] = [d, v]; }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; for (;;) { let m = 2 * i + 1; if (m >= heap.length) break; if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++; if (heap[m][0] >= last[0]) break; heap[i] = heap[m]; i = m; } heap[i] = last; } return top; };
      seeds.forEach(([v, d]) => { if (open[v] && d < D[v]) { D[v] = d; up(d, v); } });
      while (heap.length) { const [d, v] = pop(); if (done[v] || d > D[v]) continue; done[v] = 1; for (const n of [v - 1, v + 1, v - W, v + W]) { if (!open[n] || done[n]) continue; const a = Math.min(D[n - 1], D[n + 1]), b = Math.min(D[n - W], D[n + W]), lo = Math.min(a, b), hi = Math.max(a, b), next = hi - lo >= cell ? lo + cell : (a + b + Math.sqrt(2 * cell * cell - (a - b) ** 2)) / 2; if (next < D[n] - 1e-9) { D[n] = next; up(next, n); } } }
      for (let i = 0; i < D.length; i++) if (D[i] === Infinity) D[i] = -1; return D;
    }
    /**
     * How far it is to the end from every place in the lanes, along the lanes: { cell, W, H, x0, y0, D (mm; -1 outside), most }
     * Measured for the middle of a ball, which keeps away from the walls: round the end of a wall the lane then goes down too. Measured for a point, the shortest way
     * would touch that end, and on its way round it a ball would find no slope. mouth: the places where the lane is open to the outside
     */
    function ptFar(lanes, ends, mouth, wide, wall) {
      const box = mkBox(lanes), cell = Math.max(Math.min(wide / 11, wall / 1.7), Math.max(box.w, box.h) / 900), x0 = box.x0 - 2.5 * cell, y0 = box.y0 - 2.5 * cell, W = Math.ceil(box.w / cell) + 6, H = Math.ceil(box.h / cell) + 6, open = new Uint8Array(W * H), rows = Array.from({ length: H }, () => []), place = (i, j) => [x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell];
      lanes.forEach(ring => ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], lo = Math.min(p[1], q[1]), hi = Math.max(p[1], q[1]); for (let j = Math.max(0, Math.ceil((lo - y0) / cell - 0.5)); j < H; j++) { const y = y0 + (j + 0.5) * cell; if (y >= hi) break; if (y >= lo) rows[j].push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); } }));
      rows.forEach((list, j) => { list.sort((a, b) => a - b); for (let i = 0; i + 1 < list.length; i += 2) for (let k = Math.max(0, Math.ceil((list[i] - x0) / cell - 0.5)); k < W && x0 + (k + 0.5) * cell < list[i + 1]; k++) open[j * W + k] = 1; });
      const edge = []; for (let v = W; v < open.length - W; v++) if (open[v] && [v - 1, v + 1, v - W, v + W].some(n => { if (open[n]) return false; const [x, y] = place(n % W, Math.floor(n / W)); return !mouth.some(p => Math.hypot(p[0] - x, p[1] - y) < 0.6 * wide); })) edge.push([v, 0.5 * cell]);
      const off = ptMarch(open, W, cell, edge), mid = open.map((one, v) => (one && (off[v] < 0 || off[v] >= 0.38 * wide) ? 1 : 0)), seeds = [];
      ends.forEach(([x, y]) => { for (let r = 0.3; r < 1.3 && !seeds.some(one => one[2] === x + y); r += 0.2) { const n = Math.ceil(r * wide / cell), a = Math.floor((x - x0) / cell), b = Math.floor((y - y0) / cell); for (let j = Math.max(1, b - n); j <= Math.min(H - 2, b + n); j++) for (let i = Math.max(1, a - n); i <= Math.min(W - 2, a + n); i++) if (mid[j * W + i] && Math.hypot(i - a, j - b) <= n) seeds.push([j * W + i, 0, x + y]); } });
      const D = ptMarch(mid, W, cell, seeds); let most = 0, layer = []; for (let v = 0; v < D.length; v++) if (D[v] >= 0) { most = Math.max(most, D[v]); layer.push(v); }
      // beside the walls it is as high as at the nearest place further in
      while (layer.length) { const next = new Set(); layer.forEach(v => { for (const n of [v - 1, v + 1, v - W, v + W]) if (open[n] && D[n] < 0) next.add(n); }); layer = [...next]; const values = layer.map(v => { let sum = 0, all = 0; for (const [n, w] of [[v - 1, 1], [v + 1, 1], [v - W, 1], [v + W, 1], [v - W - 1, 0.5], [v - W + 1, 0.5], [v + W - 1, 0.5], [v + W + 1, 0.5]]) if (D[n] >= 0) { sum += w * D[n]; all += w; } return sum / all; }); layer.forEach((v, i) => { D[v] = values[i]; }); }
      return { cell, W, H, x0, y0, D, most };
    }
    // The tops of the walls: as high as the highest lane beside them, softened along the wall. reach: across the wall
    function ptWalls(far, reach, soft) {
      const { cell, W, H, D } = far, disc = r => { const list = [], n = Math.ceil(r / cell); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (Math.hypot(i, j) * cell <= r) list.push([i, j]); return list; }, spots = disc(reach + soft), M = new Float64Array(W * H).fill(-1), next = [], free = [], lim = reach / cell;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let top = -1; let close = false; for (const [a, b] of spots) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= W || y >= H || D[y * W + x] < 0) continue; if (D[y * W + x] > top) top = D[y * W + x]; if (!close && Math.hypot(a, b) <= lim) close = true; } if (close) { M[j * W + i] = top; next.push(j * W + i); } else free.push(j * W + i); }
      for (let k = 0; k < next.length; k++) { const v = next[k], i = v % W; for (const n of [i ? v - 1 : -1, i < W - 1 ? v + 1 : -1, v - W, v + W]) if (n >= 0 && n < M.length && M[n] < 0) { M[n] = M[v]; next.push(n); } }
      // broad walls: an even slope from one lane to the other
      for (let pass = 0; pass < 160 && free.length; pass++) for (const v of free) { const i = v % W, j = (v - i) / W; let sum = 0, n = 0; if (i) { sum += M[v - 1]; n++; } if (i < W - 1) { sum += M[v + 1]; n++; } if (j) { sum += M[v - W]; n++; } if (j < H - 1) { sum += M[v + W]; n++; } M[v] += 1.75 * (sum / n - M[v]); }
      const near = disc(soft), out = new Float64Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let sum = 0, n = 0; for (const [a, b] of near) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < W && y < H) { sum += M[y * W + x]; n++; } } out[j * W + i] = sum / n; } return out;
    }
    function ptRun(P, V, width) {
      const want = ptDrawing(); if (!want) return { none: 'A ball run needs a drawing with a way through it: a labyrinth, a maze or a spiral.' }; const track = ptTrack(want, V, width); if (track.none) return { none: track.none };
      const { lanes, outline, wide, wall } = track, notes = track.notes, warn = text => notes.push({ text, kind: 'warn' }), ball = +V.br_ball, fits = Math.floor(10 * Math.min(wide - 0.6, wide / 1.12) + 1e-6) / 10;
      if (ball > fits + 0.05 && track.grow) return { none: `A ball of ${p3dMm(ball)} mm is too large: at this size the lane is ${p3dMm(Math.floor(wide * 10) / 10)} mm wide. Make the print about ${Math.ceil(width * (ptRoom(ball) + wall) / (wide + wall) + 1)} mm wide, or take a smaller ball.` };
      const out = V.kind !== 'in', ends = out ? track.mouth : track.inner, begins = out ? track.inner : track.mouth, far = ptFar(lanes, ends, track.mouth, wide, wall), { cell, W, H, x0, y0, D } = far; if (!(far.most > 2 * wide)) return { none: P3S_FAIL };
      const lane = (x, y) => { const a = (x - x0) / cell - 0.5, b = (y - y0) / cell - 0.5, i0 = Math.floor(a), j0 = Math.floor(b); let sum = 0, all = 0; for (let r = 1; r < 5 && !all; r++) for (let j = j0 - r; j <= j0 + r + 1; j++) for (let i = i0 - r; i <= i0 + r + 1; i++) { if (i < 0 || j < 0 || i >= W || j >= H || D[j * W + i] < 0) continue; const w = Math.exp(-((i - a) ** 2 + (j - b) ** 2)); sum += w * D[j * W + i]; all += w; } return all ? sum / all : 0; };
      const long = Math.max(...begins.map(p => lane(p[0], p[1]))), slope = Math.min(+V.br_slope / 100, +V.br_drop / far.most), base = Math.max(+V.br_base, V.thin), guard = Math.max(0.4, +V.br_guard), M = ptWalls(far, wall + cell, Math.min(2, wide / 2));
      const top = (x, y) => { const a = Math.max(0, Math.min(W - 1.001, (x - x0) / cell - 0.5)), b = Math.max(0, Math.min(H - 1.001, (y - y0) / cell - 0.5)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * W + i; return (M[k] * (1 - u) + M[k + 1] * u) * (1 - v) + (M[k + W] * (1 - u) + M[k + W + 1] * u) * v; };
      const rings = outline.concat(lanes), segs = wvEdges(rings, []), eps = Math.max(0.05, 3 * V.tol); let mesh = null;
      for (const [more, snap] of [[1, 0.01], [1.15, 0.02], [1.6, 0.006], [2, 0.03], [5, 0.015]]) {
        const net = wvNet(segs, (x, y) => (wvIn(lanes, x, y) ? 1 : wvIn(outline, x, y) ? 2 : null), snap, Math.max(1, wide / 2) * more); if (!net) continue; if (net.tooMany) return { tooMany: true };
        const { X, Y } = net, Z = [null, new Map(), new Map()], height = (l, x, y) => (l === 1 ? base + slope * lane(x, y) : base + slope * top(x, y) + guard), at = (l, v) => { let z = Z[l].get(v); if (z === undefined) { z = height(l, X[v] / P3D_UNIT, Y[v] / P3D_UNIT); Z[l].set(v, z); } return z; };
        if (net.tri.length / 3 > 0.42 * FP_MOST) continue; wvRefine(net, (l, a, b) => Math.abs(height(l, (X[a] + X[b]) / 2 / P3D_UNIT, (Y[a] + Y[b]) / 2 / P3D_UNIT) - (at(l, a) + at(l, b)) / 2) > eps * more, 0.42 * FP_MOST); mesh = wvSolid(net, at); if (mesh) break;
      }
      if (!mesh) return { none: P3S_FAIL }; const drop = slope * long;
      notes.push(`The lane is ${p3dMm(Math.round(wide * 10) / 10)} mm wide and ${p3dMm(Math.round(long / 10) / 100)} m long. On its way it goes down ${p3dMm(Math.round(drop * 10) / 10)} mm, a slope of ${p3dMm(Math.round(slope * 1000) / 10)} %.`, `Largest ball that rolls freely in it: ${p3dMm(fits)} mm`);
      if (slope < 0.03) warn('With so small a slope a marble may stop on the way. Allow a larger drop, or choose a drawing with a shorter way. Heavy steel balls roll best.'); else notes.push('Print it in thin layers (0.12 mm): each layer is a small step in the lane. Heavy steel balls roll best.');
      if (want.type === 'maze') notes.push('The side paths lead back down to the right way, so the marble finds its way from every place.'); notes.push('It prints flat on its back, without supports. Little infill (10 %) saves a lot of time and filament.', 'Small balls are not for small children: they can be swallowed.');
      const done = fpDone([{ name: 'Ball run', col: P3D_BODY, mesh }], mesh, notes); if (!done.none) { done.wall = Math.min(wall, base); done.info2 = { long, slope, drop, wide, fits, far, track, begins, ends, height: (x, y) => base + slope * lane(x, y) }; } return done;
    }

    /* ======================== into the lists ======================== */
    function ptWays() {
      const old = P3D_WAYS.round, { settings, make, wide, span } = old, twist = [
        { k: 'tv_tall', label: 'Height (mm)', t: 'range', def: 130, min: 20, max: 400, step: 1, tip: 'How high the finished print is.' },
        { k: 'tv_turn', label: 'Turn on the way up (°)', t: 'range', def: 90, min: -720, max: 720, step: 5, tip: 'How far the top is turned against the bottom. Below 0 it turns the other way.' },
        { k: 'tv_shape', label: 'Form', t: 'sel', def: 'belly', opts: [['straight', 'Straight'], ['wide', 'Wider above'], ['narrow', 'Narrower above'], ['belly', 'Round belly'], ['waist', 'Narrow waist']], tip: 'The outline seen from the side.' },
        { k: 'tv_from', label: 'What goes up', t: 'sel', def: 'auto', opts: [['auto', 'Automatic'], ['own', 'The outline of the drawing'], ['mid', 'The piece in the middle']], tip: 'By itself takes the outline. If that is only a circle, it takes the star or flower in the middle.' },
        { k: 'tv_deep', label: 'Depth of the folds (%)', t: 'range', def: 100, min: 40, max: 300, step: 10, tip: 'At 100 as in the drawing. More pulls the inner corners towards the middle, less makes it rounder.' },
        { k: 'tv_inside', label: 'Hollow or solid', t: 'sel', def: 'hollow', opts: [['hollow', 'Hollow, with a wall and a floor'], ['solid', 'Solid, for "Spiral vase" in the slicer']], tip: 'Solid is for the mode of your slicer that prints a single wall in one endless line.' },
        { k: 'tv_soft', label: 'Smooth the corners (mm)', t: 'range', def: 1, min: 0, max: 10, step: 0.1, adv: true, tip: 'Rounds the corners of the outline by this radius.' },
        { k: 'tv_wall', label: 'Thickness of the wall (mm)', t: 'range', def: 2, min: 0.4, max: 10, step: 0.1, adv: true, on: V => V.tv_inside !== 'solid', tip: 'How thick the wall is at its thinnest place.' },
        { k: 'tv_floor', label: 'Thickness of the floor (mm)', t: 'range', def: 2, min: 0.6, max: 10, step: 0.1, adv: true, on: V => V.tv_inside !== 'solid', tip: 'How thick the floor is.' }
      ].map(one => Object.assign(one, { by: ['twist'] }));
      FR_KINDS.push(['twist', 'Twisted vase']); old.settings = (P, kind) => (kind === 'twist' ? fpOwn(kind, twist) : settings(P, kind).concat(kind ? [] : twist)); old.wide = (P, V) => (V.kind === 'twist' ? 84 : wide(P, V)); old.span = V => (V.kind === 'twist' ? [20, 400] : span(V)); old.make = (P, V, width, ctx) => (V.kind === 'twist' ? ptTwist(P, V, width, ctx) : make(P, V, width, ctx));
      P3D_WAYS.run = {
        name: 'Ball run', size: 'Width of the ball run (mm)', wide: () => 180, span: () => [40, 500], suits: () => !!ptDrawing(), kinds: [['out', 'The marble rolls from the middle out'], ['in', 'The marble rolls in, to the goal']],
        settings: (P, kind) => fpOwn(kind, [
          { k: 'br_ball', label: 'Width of the ball (mm, 0 = by itself)', t: 'range', def: 0, min: 0, max: 40, step: 0.5, tip: 'At 0 the lanes are as wide as possible, and the notes say which ball fits. Many glass marbles are 16 mm wide.' },
          { k: 'br_slope', label: 'Slope of the lane (%)', t: 'range', def: 4, min: 0.5, max: 20, step: 0.5, tip: 'How far it goes down on each 100 mm of the way. A marble needs 3 % or more to keep rolling.' },
          { k: 'br_drop', label: 'Largest drop (mm)', t: 'range', def: 60, min: 5, max: 250, step: 5, tip: 'A long way with a steep slope gets very high. With this limit the slope becomes smaller instead.' },
          { k: 'br_guard', label: 'Walls above the lane (mm)', t: 'range', def: 3, min: 0.6, max: 25, step: 0.2, tip: 'How far the walls stand above the higher of the lanes beside them.' },
          { k: 'br_wall', label: 'Thickness of the walls (mm)', t: 'range', def: 1.6, min: 0.8, max: 12, step: 0.1, tip: 'Thinner walls leave more room for the ball.' },
          { k: 'br_base', label: 'Thickness under the lowest place (mm)', t: 'range', def: 2, min: 0.6, max: 20, step: 0.2, adv: true, tip: 'How thick the print is where the lane ends.' }
        ]),
        make: ptRun
      };
    }
