    /**
     * ============================================================================
     * V11 ROSE WINDOW DESIGNER (idea 45), and small helpers for the three gothic generators
     *
     * The window is planned with the middle lines of its stone bars. A ring lies between two circles, b outside and a inside, and
     * is divided into n equal parts (half a part = q = 180 degrees / n):
     *   round lights, foils   circles that touch the outer circle and each other: r = b sin q / (1 + sin q). The ring ends where they end.
     *   pointed arches        straight sides on the lines of the division, then two arcs that go on smoothly and meet on the outer circle
     *   petals                two arcs through a and b that touch the lines of the division, at the distance sqrt(a b) from the centre
     *   flowing tears         a round head as for round lights; from the two touching points one arc each to a common point on the inner circle
     * The parts between the lights are planned too, so nothing is left open. Every opening is then made smaller by half a bar all round:
     * what remains between the openings is the stone.
     * Everything in a part is planned with [u, v]: u outwards along the middle of the part, v to the side.
     * Names that start with gth (helpers) and gtr (rose window) are for these files only.
     * ============================================================================
     */
    /* ---------------- helpers ---------------- */
    let gthTol = 0.012;   // mm: how far a drawn arc may lie from the true one (the labyrinths work in other units and change it while they do)
    // Points of an arc, both ends included
    function gthArc(cx, cy, r, a0, a1) {
      const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / Math.min(0.3, 2 * Math.acos(Math.max(0, 1 - gthTol / Math.max(r, gthTol)))))), out = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
      return out;
    }
    const gthRing = (cx, cy, r) => gthArc(cx, cy, r, 0, TAU).slice(0, -1);
    // The arc that leaves p in the direction d (a unit vector) and ends in q
    function gthTangentArc(p, d, q) {
      const wx = q[0] - p[0], wy = q[1] - p[1], side = d[0] * wy - d[1] * wx, len2 = wx * wx + wy * wy;
      if (Math.abs(side) < 1e-6 * Math.sqrt(len2) || !(len2 > 0)) return [p, q];
      const r = len2 / (2 * side), cx = p[0] - d[1] * r, cy = p[1] + d[0] * r, a0 = Math.atan2(p[1] - cy, p[0] - cx);
      let turn = Math.atan2(q[1] - cy, q[0] - cx) - a0;
      if (r > 0) while (turn < 0) turn += TAU; else while (turn > 0) turn -= TAU;
      const pts = gthArc(cx, cy, Math.abs(r), a0, a0 + turn); pts[0] = p; pts[pts.length - 1] = q;
      return pts;
    }
    const gthTurn = (pts, angle) => { const co = Math.cos(angle), si = Math.sin(angle); return pts.map(p => [p[0] * co - p[1] * si, p[0] * si + p[1] * co]); };
    const gthMirror = pts => pts.map(p => [p[0], -p[1]]).reverse();
    // Points behind one another without the double ones
    function gthJoin(...lists) { const out = []; lists.forEach(list => list.forEach(p => { const last = out[out.length - 1]; if (!last || Math.hypot(last[0] - p[0], last[1] - p[1]) > 1e-6) out.push(p); })); while (out.length > 1 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 1e-6) out.pop(); return out; }
    function gthArea(pts) { let sum = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }); return sum / 2; }
    function gthInside(pts, p) { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; }
    // Closed outlines as one path: filled together, a hole must run the other way round
    function gthFill(h, loops, col, alpha) {
      const c = h.c, s = h.s; c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = col; c.beginPath();
      loops.forEach(pts => { pts.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s))); c.closePath(); });
      c.fill(); c.restore();
    }
    const gthWay = (pts, plus) => ((gthArea(pts) > 0) === plus ? pts : pts.slice().reverse());

    /* ---------------- the parts of the window ---------------- */
    // A foil: k round lobes inside a circle of radius r round [cx, 0]. cusp 0 = nearly a circle, 100 = the lobes only just meet
    function gtrFoil(cx, r, k, cusp, turn) {
      const half = Math.PI / k, touch = r * Math.sin(half) / (1 + Math.sin(half)), q = r - (r - touch) * (0.12 + 0.76 * cusp / 100), d = r - q, e = d * Math.cos(half) + Math.sqrt(Math.max(0, q * q - d * d * Math.sin(half) ** 2));
      const open = Math.atan2(e * Math.sin(half), e * Math.cos(half) - d), lobes = [];
      for (let i = 0; i < k; i++) { const a = turn + TAU * i / k; lobes.push(gthArc(cx + d * Math.cos(a), d * Math.sin(a), q, a - open, a + open)); }
      return { pts: gthJoin(...lobes), lobes, q, d };
    }
    // The arc of an opening from angle t0 to t1 with a stone point (cusp) in its middle, deep mm high
    function gtrCusped(cx, cy, r, t0, t1, deep) {
      const at = (t, less) => [cx + (r - (less || 0)) * Math.cos(t0 + (t1 - t0) * t), cy + (r - (less || 0)) * Math.sin(t0 + (t1 - t0) * t)], way = Math.sign(t1 - t0), dir = (t, back) => { const a = t0 + (t1 - t0) * t; return [-Math.sin(a) * way * back, Math.cos(a) * way * back]; };
      const tip = at(0.5, deep), from = 0.14, to = 0.86;
      return gthJoin(gthArc(cx, cy, r, t0, t0 + (t1 - t0) * from), gthTangentArc(at(from), dir(from, 1), tip), gthTangentArc(at(to), dir(to, -1), tip).reverse(), gthArc(cx, cy, r, t0 + (t1 - t0) * to, t1));
    }
    // Puts cusps on the arc round [cx, cy] of an opening that was made smaller; both the arc and its mirror image
    function gtrPutCusps(pts, cx, cy, r, deep) {
      let list = pts;
      [1, -1].forEach(side => {   // the centre lies on the axis or beyond it, on the other side of its arc
        const y = cy * side, on = list.map(p => Math.abs(Math.hypot(p[0] - cx, p[1] - y) - r) < 0.004 && p[1] * side > -1e-6), n = list.length;
        let start = on.findIndex((v, i) => v && !on[(i + n - 1) % n]); if (start < 0) return;
        const run = []; let i = start; while (on[i % n] && run.length < n) { run.push(list[i % n]); i++; }
        if (run.length < 4) return;
        const ang = p => Math.atan2(p[1] - y, p[0] - cx), a0 = ang(run[0]); let sweep = 0; run.forEach((p, j) => { if (!j) return; let d = ang(p) - ang(run[j - 1]); if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; sweep += d; });   // summed up: it may be a whole half circle
        const rest = []; for (let j = i; j % n !== start; j++) rest.push(list[j % n]);
        list = gthJoin(gtrCusped(cx, y, r, a0, a0 + sweep, deep), rest);
      });
      return list;
    }
    const GTR_FOILS = { tre: 3, quatre: 4, cinque: 5 };
    /**
     * One ring between the circles b and (found here) a: { a, q, r, light, gaps, how }
     *   light   the middle line round one light, gaps: the parts between it and the next one (their angles count from the middle of the light)
     *   glass(w)  the opening of the light for bars of w mm
     *   how     what the first two steps show: { circles: [[u, v, r]], points: [[u, v]] }
     */
    function gtrRing(kind, n, b, opt) {
      const q = Math.PI / n, sq = Math.sin(q), cq = Math.cos(q), touch = b * sq / (1 + sq), deep = opt.depth > 0 ? b * opt.depth / 100 : 0;
      const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)], next = pts => gthTurn(pts, 2 * q), circleOf = kind === 'round' || GTR_FOILS[kind];
      const shrink = (pts, w) => (w > 0 ? makeOffset(pts, w / 2, { minArea: 0.02 }) : [pts]);
      // the three-sided part between two touching circles and the outer (out) or inner circle
      const between = (R, r, edge, out) => {
        const t = [R * cq, R * sq], a0 = out ? 0 : Math.PI, a1 = Math.atan2(t[1], t[0] - R), side = gthArc(R, 0, r, a0, a1);
        return gthJoin(side, gthTurn(gthMirror(side), 2 * q), gthArc(0, 0, edge, 2 * q, 0));
      };
      if (circleOf) {
        const r = deep > 0 ? Math.min(touch, deep / 2) : touch, R = b - r, a = b - 2 * r, k = GTR_FOILS[kind], line = gthRing(R, 0, r), gaps = [];
        if (r > touch - 1e-9) gaps.push(between(R, r, b, true), between(R, r, a, false));
        else gaps.push(gthJoin(gthArc(R, 0, r, 0, Math.PI), gthArc(0, 0, a, 0, 2 * q), next(gthArc(R, 0, r, -Math.PI, 0)), gthArc(0, 0, b, 2 * q, 0)));
        const foil = w => gtrFoil(R, r - w / 2, k, opt.cusp, opt.lobe ? Math.PI / k : 0);
        const slips = () => { const f = foil(0), out = []; f.lobes.forEach((lobe, i) => { const two = f.lobes[(i + 1) % k], mid = lobe.length >> 1, a0 = (opt.lobe ? Math.PI / k : 0) + TAU * i / k; out.push(gthJoin(lobe.slice(mid), two.slice(0, (two.length >> 1) + 1), gthArc(R, 0, r, a0 + TAU / k, a0))); }); return out; };
        return { a, q, r, kind, n, b, light: line, gaps, slips: k ? slips : null, glass: w => (r - w / 2 < 0.25 ? [] : [k ? foil(w).pts : gthRing(R, 0, r - w / 2)]), how: { circles: [[R, 0, r]].concat(k ? Array.from({ length: k }, (_, i) => { const f = foil(0), t = (opt.lobe ? Math.PI / k : 0) + TAU * i / k; return [R + f.d * Math.cos(t), f.d * Math.sin(t), f.q]; }) : []), points: [[R, 0], [R * cq, R * sq]] } };
      }
      if (kind === 'tear') {
        const R = b - touch, t = [R * cq, R * sq], far = R * cq;
        let a = b - (deep > 0 ? Math.max(deep, 2.15 * touch) : 3.1 * touch); a = Math.max(a, b * 0.04);
        const steep = d => { const wide = q + Math.abs(d); return a * Math.sin(Math.min(wide, 1.5)) <= Math.tan(38 * DEG) * (far - a * Math.cos(wide)); };
        while (!steep(0) && a > b * 0.04) a *= 0.97;
        let lo = 0, hi = Math.min(3 * q, 1.2); for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (steep(mid)) lo = mid; else hi = mid; }
        const shift = lo * opt.flow / 100, tip = polar(a, shift), right = gthTangentArc(t, [-cq, -sq], tip), left = gthTangentArc([t[0], -t[1]], [-cq, sq], tip);
        const head = gthArc(R, 0, touch, -Math.atan2(t[1], t[0] - R), Math.atan2(t[1], t[0] - R));
        const light = gthJoin(head, right, left.slice().reverse());
        return { a, q, r: touch, kind, n, b, light, shift, gaps: [between(R, touch, b, true), gthJoin(right.slice().reverse(), next(left), gthArc(0, 0, a, shift + 2 * q, shift))], glass: w => shrink(light, w), how: { circles: [[R, 0, touch]], points: [[R, 0], t, tip] } };
      }
      if (kind === 'petal') {
        const a = opt.centre ? 0 : Math.max(b * 0.04, b - (deep > 0 ? deep : Math.min(b * 0.8, 5.2 * b * sq / (1 + 2.6 * sq)))), m = (a + b) / 2, half = (b - a) / 2;
        const free = (m * cq - Math.sqrt(a * b)) / sq, c = Math.max(0, free), r = Math.hypot(half, c), top = Math.atan2(c, half), side = gthArc(m, -c, r, top, Math.PI - top), light = gthJoin(side, gthMirror(side)), gaps = [];
        const other = gthTurn(gthMirror(side), 2 * q);   // the near side of the next petal, from its inner to its outer end
        if (free >= 0 && a >= 0) {
          const t = Math.sqrt(a * b), foot = polar(t, q), at = Math.atan2(foot[1] + c, foot[0] - m), outer = gthArc(m, -c, r, top, at), inner = gthArc(m, -c, r, at, Math.PI - top), mir = pts => gthTurn(gthMirror(pts), 2 * q);
          if (a > 0) gaps.push(gthJoin(outer, mir(outer), gthArc(0, 0, b, 2 * q, 0)), gthJoin(inner, gthArc(0, 0, a, 0, 2 * q), mir(inner)));
          else gaps.push(gthJoin(side, other, gthArc(0, 0, b, 2 * q, 0)));
        } else gaps.push(gthJoin(side, a > 0 ? gthArc(0, 0, a, 0, 2 * q) : [], other, gthArc(0, 0, b, 2 * q, 0)));
        const wide = r - c;
        return { a, q, r, kind, n, b, light, gaps, glass: w => { const list = shrink(light, w); return opt.cusp > 0 && list.length === 1 && opt.points ? [gtrPutCusps(list[0], m, -c, r - w / 2, Math.max(0, wide - w / 2) * 0.55 * opt.cusp / 100)] : list; }, how: { circles: [[m, -c, r], [m, c, r]], points: [[m, -c], [m, c], polar(Math.sqrt(a * b), q)] } };
      }
      // pointed arches, the points outwards ('arch') or towards the centre ('archin')
      const inwards = kind === 'archin', Rs = opt.sharp * Math.tan(q), v1 = sq - Rs * cq, root = Math.sqrt(Math.max(0, Rs * Rs - v1 * v1)), K = cq + Rs * sq + (inwards ? -root : root);
      const wideAt = Math.min(0.8, 2 * sq * 2.1 / (1 + sq * 1.4)), a = Math.max(b * 0.04, b - (deep > 0 ? deep : b * Math.max(0.2, wideAt)));
      let s = inwards ? a / K : b / K; const C = [s * (cq + Rs * sq), s * v1], r = s * Rs, foot = inwards ? b : a, whole = inwards ? s <= foot : s >= foot, tip = [inwards ? a : b, 0];
      let S = [s * cq, s * sq];
      if (!whole) {   // the arc already begins below the ring: it starts on the circle at the foot
        const d2 = C[0] * C[0] + C[1] * C[1], d = Math.sqrt(d2), k = (foot * foot - r * r + d2) / (2 * d), hh = Math.sqrt(Math.max(0, foot * foot - k * k)), ux = C[0] / d, uy = C[1] / d;
        const one = [ux * k - uy * hh, uy * k + ux * hh], two = [ux * k + uy * hh, uy * k - ux * hh]; S = one[1] > two[1] ? one : two;
      }
      const g0 = Math.atan2(S[1] - C[1], S[0] - C[0]); let g1 = Math.atan2(tip[1] - C[1], tip[0] - C[0]); while (g1 - g0 > Math.PI) g1 -= TAU; while (g1 - g0 < -Math.PI) g1 += TAU;
      const arc = gthArc(C[0], C[1], r, g0, g1); arc[0] = S; arc[arc.length - 1] = tip;
      const base = whole ? [foot * cq, foot * sq] : S, angle = Math.atan2(base[1], base[0]), up = gthJoin([base], arc);
      const light = gthJoin(gthArc(0, 0, foot, -angle, angle), up, gthMirror(up));
      const over = gthTurn(gthMirror(arc), 2 * q), gap = gthJoin(arc, gthArc(0, 0, inwards ? a : b, 0, 2 * q), over, whole ? [] : gthArc(0, 0, foot, 2 * q - angle, angle));
      const wide = Math.max(0, S[1]);
      return { a, q, r, kind, n, b, light, gaps: [gap], glass: w => { const list = shrink(light, w); return opt.cusp > 0 && opt.points && list.length === 1 ? [gtrPutCusps(list[0], C[0], C[1], r - w / 2, Math.max(0, wide - w / 2) * 0.5 * opt.cusp / 100)] : list; }, how: { circles: [[C[0], C[1], r], [C[0], -C[1], r]], points: [C, [C[0], -C[1]], S] } };
    }

    // The whole window, in mm: { edge, b, w, mould, rings: [{ ...ring, turn }], pieces: [{ key, role, ring, pts }], centre, left }
    function gtrPlan(P, R) {
      return memo('gtrose', JSON.stringify([R, P.rings, P.show, P.bar, P.mould, P.mwide, P.orn, P.ornn, P.centre, P.cn, P.cusp, P.points, P.lobe, P.sharp, P.flow, P.eye, [1, 2, 3, 4].map(i => [P['k' + i], P['n' + i], P['d' + i], P['t' + i]])]), () => {
        const lines = P.show === 'lines', w = lines ? 0 : R * P.bar / 100, edge = R * 0.985, each = edge * P.mwide / 100, band = P.orn === 'none' ? 0 : each * 1.7, mould = [];
        for (let i = 0; i <= P.mould; i++) mould.push(edge - i * each);
        const inner = edge - P.mould * each - band, plan = { edge, w, mould, band: band ? { from: inner, to: edge - P.mould * each } : null, rings: [], pieces: [], left: 0, orn: [] };
        if (band) mould.push(inner);
        let b = inner - w / 2; plan.b = b;
        const opt = i => ({ depth: P['d' + i], cusp: P.cusp, points: P.points && !lines, lobe: P.lobe, sharp: P.sharp, flow: P.flow });
        const add = (ring, no) => {
          const near = ring.glass(w), gaps = ring.gaps.map(g => (w > 0 ? makeOffset(g, w / 2, { minArea: 0.02 }) : [g])), slips = lines && ring.slips ? ring.slips() : [];
          for (let i = 0; i < ring.n; i++) {
            const turn = ring.turn + TAU * i / ring.n, put = (list, role) => list.forEach((pts, j) => plan.pieces.push({ key: `${no}${role}${j}.${i}`, role, ring: no, i, pts: gthTurn(pts, turn) }));
            put(near, 'a'); gaps.forEach((list, j) => put(list, j ? 'c' : 'b')); put(slips, 'd');
          }
        };
        for (let i = 1; i <= P.rings; i++) {
          const n = P['n' + i], ring = gtrRing(P['k' + i], n, b, opt(i));
          // a light must keep some glass, and the ring some room inside
          if (b < R * 0.09 || b * Math.sin(Math.PI / n) < w * 0.75 + 0.25) { plan.left = P.rings - i + 1; break; }
          ring.turn = -Math.PI / 2 + P['t' + i] / 100 * TAU / n; plan.rings.push(ring); add(ring, i); b = ring.a;
        }
        plan.a = b;
        // the centre
        const c = b - w / 2, k = P.cn, up = -Math.PI / 2; plan.centre = { r: b, kind: P.centre, k };
        if (c > 0.3) {
          if (P.centre === 'round') plan.pieces.push({ key: '0a0.0', role: 'a', ring: 0, i: 0, pts: gthRing(0, 0, c) });
          else if (P.centre === 'foil') {
            const f = gtrFoil(0, c, k, P.cusp, up); plan.pieces.push({ key: '0a0.0', role: 'a', ring: 0, i: 0, pts: f.pts });
            if (lines) f.lobes.forEach((lobe, i) => { const two = f.lobes[(i + 1) % k]; plan.pieces.push({ key: `0d0.${i}`, role: 'd', ring: 0, i, pts: gthJoin(lobe.slice(lobe.length >> 1), two.slice(0, (two.length >> 1) + 1), gthArc(0, 0, c, up + TAU * (i + 1) / k, up + TAU * i / k)) }); });
          } else {   // small lights round an eye, or petals from the middle
            const eye = P.centre === 'eye', ring = gtrRing(eye ? 'round' : 'petal', k, b, { depth: 0, cusp: 0, centre: !eye });
            ring.turn = up; plan.inner = ring; add(ring, 0);
            if (eye && ring.a - w / 2 > 0.3) plan.pieces.push({ key: '0e0.0', role: 'e', ring: 0, i: 0, pts: gthRing(0, 0, ring.a - w / 2) });
          }
        }
        // the ornament of the moulding
        if (band) {
          const mid = (plan.band.from + plan.band.to) / 2, n = P.ornn;
          for (let i = 0; i < n; i++) {
            const a = up + TAU * i / n;
            if (P.orn === 'balls') plan.orn.push(gthRing(mid * Math.cos(a), mid * Math.sin(a), Math.min(band * 0.4, mid * Math.sin(Math.PI / n) * 0.92)));
            else if (P.orn === 'teeth') { const half = Math.PI / n; plan.orn.push([[plan.band.from, a - half], [plan.band.to, a], [plan.band.from, a + half]].map(p => [p[0] * Math.cos(p[1]), p[0] * Math.sin(p[1])])); }
            else { const half = 0.55 * Math.PI / n, top = plan.band.to - band * 0.18, low = plan.band.from + band * 0.18; plan.orn.push(gthJoin(gthArc(0, 0, top, a - half, a + half), gthArc(0, 0, low, a + half, a - half))); }
          }
        }
        return plan;
      });
    }

    /* ---------------- colours ---------------- */
    // lights, second lights, parts between, small parts, centre
    const GTR_GLASS = {
      deep: ['#2f5fa8', '#b3352f', '#e0b04a', '#4d8f6b', '#c9512f'], ruby: ['#a82f35', '#d9773c', '#e8c25a', '#7a2c52', '#f0dca0'], sea: ['#3f8fa6', '#6fb7a8', '#cfe3c4', '#2c5f86', '#f1e3a8'],
      amber: ['#d99a35', '#e8c46b', '#b5602e', '#f2e2b0', '#8a4a2b'], pale: ['#cfe0ea', '#f0dccb', '#e6ebcf', '#dcd3e6', '#f6ecc4']
    };
    const GTR_BRUSH = [['0', 'Blue', '#2f5fa8'], ['1', 'Red', '#b3352f'], ['2', 'Gold', '#e0b04a'], ['3', 'Green', '#4d8f6b'], ['4', 'Purple', '#6d4a8c'], ['5', 'Orange', '#d9773c'], ['6', 'Sky blue', '#9cc7dd'], ['7', 'Clear', '#f4efe0']];
    const GTR_ROLE = { a: 0, b: 2, c: 3, d: 3, e: 4 };
    function gtrColour(piece, P, h, painted) {
      const own = painted.get(piece.key); if (own !== undefined) return GTR_BRUSH[own][2];
      const spot = piece.role === 'a' && piece.ring === 0 ? 4 : piece.role === 'a' && ((P.mix && piece.i % 2) || (!P.mix && piece.ring % 2 === 0)) ? 1 : GTR_ROLE[piece.role];
      if (P.glass === 'none') return null;
      if (P.glass === 'page' && h.pal) return h.fill(spot);
      return (GTR_GLASS[P.glass] || GTR_GLASS.deep)[spot];
    }
    // painted lights: ['1a0.3=2', ...] -> Map
    const gtrPainted = P => new Map((Array.isArray(P.paint) ? P.paint : []).map(item => String(item).split('=')).filter(two => GTR_BRUSH[+two[1]]).map(two => [two[0], +two[1]]));
    function gtrPaint(p, P) {
      if (P.brush === 'off') return false;
      const plan = gtrPlan(P, state.baseRadiusMM || 45), hit = plan.pieces.find(piece => gthInside(piece.pts, p));
      if (!hit) return true;
      const map = gtrPainted(P), all = P.reach === 'all' ? plan.pieces.filter(one => one.ring === hit.ring && one.key.split('.')[0] === hit.key.split('.')[0]) : [hit], same = all.every(one => map.get(one.key) === +P.brush);
      all.forEach(one => { if (same) map.delete(one.key); else map.set(one.key, +P.brush); });
      GTR_UNDO.push(P.paint); if (GTR_UNDO.length > 60) GTR_UNDO.shift();
      gxSet('rose-window', { paint: [...map].map(two => two[0] + '=' + two[1]) });
      return true;
    }
    const GTR_UNDO = [];

    const GTR_KINDS = [['round', 'Round lights'], ['arch', 'Pointed arches'], ['archin', 'Pointed arches, points inward'], ['tre', 'Trefoils'], ['quatre', 'Quatrefoils'], ['cinque', 'Cinquefoils'], ['petal', 'Petals'], ['tear', 'Flowing tears']];
    const gtrSet = (rings, more) => Object.assign({ rings: rings.length, bar: 2.4, mould: 2, mwide: 3, orn: 'none', ornn: 48, centre: 'foil', cn: 6, cusp: 80, points: true, lobe: false, sharp: 2, flow: 70, mix: false, show: 'stone', paint: [] }, ...[1, 2, 3, 4].map(i => { const ring = rings[i - 1] || ['round', 12]; return { ['k' + i]: ring[0], ['n' + i]: ring[1], ['d' + i]: ring[2] || 0, ['t' + i]: ring[3] || 0 }; }), more || {});
    const gtrOn = i => P => P.rings >= i;
    const GTR_NOW = {};   // the settings that the buttons work on
    defGen({
      id: 'rose-window', group: 'Pattern generators', lib: 'Knots, Gothic and labyrinths', name: 'Rose Window Designer',
      subtitle: 'Rings of round lights, arches, foils, petals and tears that touch exactly, with bars of real width',
      blurb: 'A round window of stone and glass, built from the outside to the centre. The size of the round lights is not guessed: it follows from how many of them stand in the ring. Every light is a closed shape, so that the window can also be made in stained glass.',
      params: [
        gP('Ready beginnings', [
          { label: 'Arches and foils', set: gtrSet([['quatre', 16], ['arch', 12]], { centre: 'foil', cn: 6 }) },
          { label: 'Wheel window', set: gtrSet([['arch', 16, 52]], { centre: 'eye', cn: 8, orn: 'balls', ornn: 48 }) },
          { label: 'Round lights', set: gtrSet([['round', 24], ['round', 12, 0, 50], ['cinque', 8]], { centre: 'round', points: false }) },
          { label: 'Flowing tears', set: gtrSet([['tear', 14], ['tear', 8]], { centre: 'petal', cn: 8, glass: 'ruby' }) },
          { label: 'Petals', set: gtrSet([['tre', 20], ['petal', 12, 62]], { centre: 'petal', cn: 10, glass: 'sea' }) },
          { label: 'Four rings', set: gtrSet([['tre', 32], ['round', 16, 0, 50], ['arch', 16, 34], ['quatre', 8]], { centre: 'foil', cn: 8, orn: 'teeth', ornn: 64 }) }
        ], { tip: 'Sets everything at once, as a start for your own window.' }),
        gR('rings', 'Rings round the centre', 2, 1, 4, 1, { tip: 'How many rings of lights stand round the centre. Ring 1 is the outermost. Rings 3 and 4 are set under Advanced.' }),
        gS('k1', 'Ring 1 (outermost)', 'quatre', GTR_KINDS, { tip: 'The kind of lights in the outermost ring. A light is an opening for glass.' }),
        gR('n1', 'Lights in ring 1', 16, 4, 32, 1, { tip: 'How many lights stand in this ring. More of them are smaller, so more room is left inside.' }),
        gS('k2', 'Ring 2', 'arch', GTR_KINDS, { on: gtrOn(2), tip: 'The kind of lights in the second ring.' }),
        gR('n2', 'Lights in ring 2', 12, 4, 32, 1, { on: gtrOn(2), tip: 'How many lights stand in the second ring.' }),
        gS('centre', 'Centre', 'foil', [['round', 'One round light'], ['foil', 'A foil'], ['eye', 'Round lights about an eye'], ['petal', 'Petals from the middle']], { tip: 'What fills the space inside the innermost ring.' }),
        gR('bar', 'Width of the stone bars (%)', 2.4, 0.8, 7, 0.1, { on: P => P.show === 'stone', tip: 'How wide the bars between the lights are, compared with the radius of the window. Lights become smaller as bars grow.' }),
        gS('glass', 'Colours of the glass', 'deep', [['deep', 'Blue, red and gold'], ['ruby', 'Reds and gold'], ['sea', 'Sea colours'], ['amber', 'Ambers'], ['pale', 'Pale tints'], ['page', 'As chosen under Illumination'], ['none', 'No colour']], { tip: 'The colours of the lights. Single lights can be painted in another colour under Advanced.' }),
        gS('show', 'Draw the tracery as', 'stone', [['stone', 'Stone bars with real width'], ['lines', 'Single lines (for stained glass)']], { adv: true, tip: 'Single lines show only the middle of each bar, so that all pieces of glass lie directly against each other.' }),
        gS('stone', 'Colour of the stone', 'sand', [['sand', 'Light stone'], ['grey', 'Grey stone'], ['dark', 'Dark'], ['none', 'No colour']], { adv: true, on: P => P.show === 'stone', tip: 'Fills the bars and the moulding.' }),
        gS('k3', 'Ring 3', 'round', GTR_KINDS, { adv: true, on: gtrOn(3), tip: 'The kind of lights in the third ring.' }),
        gR('n3', 'Lights in ring 3', 12, 4, 32, 1, { adv: true, on: gtrOn(3), tip: 'How many lights stand in the third ring.' }),
        gS('k4', 'Ring 4', 'round', GTR_KINDS, { adv: true, on: gtrOn(4), tip: 'The kind of lights in the fourth ring.' }),
        gR('n4', 'Lights in ring 4', 12, 4, 32, 1, { adv: true, on: gtrOn(4), tip: 'How many lights stand in the fourth ring.' }),
        ...[1, 2, 3, 4].map(i => gR('d' + i, ['Depth of ring 1 (%, 0 = automatic)', 'Depth of ring 2 (%, 0 = automatic)', 'Depth of ring 3 (%, 0 = automatic)', 'Depth of ring 4 (%, 0 = automatic)'][i - 1], 0, 0, 80, 1, { adv: true, on: gtrOn(i), tip: 'How far the ring reaches inward, compared with its outer radius. Round lights and foils only become smaller by it, and then no longer touch.' })),
        ...[1, 2, 3, 4].map(i => gR('t' + i, ['Shift of ring 1 (%)', 'Shift of ring 2 (%)', 'Shift of ring 3 (%)', 'Shift of ring 4 (%)'][i - 1], 0, 0, 100, 5, { adv: true, on: gtrOn(i), tip: 'Turns the ring by a part of one light. At 0 a light stands at the top, at 50 a bar does.' })),
        gR('cn', 'Parts of the centre', 6, 3, 16, 1, { adv: true, on: P => P.centre !== 'round', tip: 'How many lobes, petals or round lights the centre has.' }),
        gR('cusp', 'Depth of the cusps (%)', 80, 0, 100, 5, { adv: true, tip: 'How far the stone points between the lobes of a foil, and in arches and petals, reach into the light.' }),
        gB('points', 'Cusps in arches and petals', true, { adv: true, tip: 'Puts a stone point on both sides of every arch and petal.' }),
        gB('lobe', 'Foils turned by half a lobe', false, { adv: true, tip: 'Turns the foils in the rings, so that a stone point and not a lobe looks outward.' }),
        gR('sharp', 'Sharpness of the arches', 2, 1, 5, 0.1, { adv: true, tip: '1 gives round arches. About 2 comes near the arch on an equilateral triangle, higher numbers are more pointed.' }),
        gR('flow', 'Flow of the tears (%)', 70, -100, 100, 5, { adv: true, tip: 'How far the points of the tears swing to the side. Minus numbers swing the other way, at 0 they hang straight.' }),
        gR('mould', 'Mouldings round the window', 2, 0, 5, 1, { adv: true, tip: 'How many plain rings of stone frame the window.' }),
        gR('mwide', 'Width of one moulding (%)', 3, 1, 6, 0.5, { adv: true, tip: 'The width of one ring of the frame, compared with the radius of the window.' }),
        gS('orn', 'Ornament of the frame', 'none', [['none', 'None'], ['balls', 'Balls'], ['teeth', 'Zigzag'], ['blocks', 'Blocks']], { adv: true, tip: 'A row of small shapes inside the mouldings.' }),
        gR('ornn', 'Number of ornaments', 48, 12, 96, 1, { adv: true, on: P => P.orn !== 'none', tip: 'How many small shapes stand in the row.' }),
        gB('mix', 'Two colours by turns', false, { adv: true, tip: 'Colours the lights of a ring by turns in two colours. With an odd number of lights, two of the same colour meet.' }),
        gS('brush', 'Paint the lights by clicking', 'off', [['off', 'Off']].concat(GTR_BRUSH.map(b => [b[0], b[1]])), { adv: true, tip: 'Choose a colour, then click or tap lights in the drawing. A second click with the same colour takes it away.' }),
        gS('reach', 'A click paints', 'one', [['one', 'One light'], ['all', 'All equal lights of the ring']], { adv: true, on: P => P.brush !== 'off', tip: 'Paints one light, or all lights of the same kind in that ring.' }),
        gP('Painted lights', [
          { label: 'Undo', get set() { return { paint: GTR_UNDO.length ? GTR_UNDO.pop() : gxParams('rose-window').paint }; } },
          { label: 'Clear', get set() { const was = gxParams('rose-window').paint; if (was.length) GTR_UNDO.push(was); return { paint: [] }; } }
        ], { adv: true, tip: 'Takes back the last click, or all painted colours.' }),
        gD('paint', [])
      ],
      steps: [
        { title: 'Circles and parts', desc: 'Draw the outer circle and divide it into as many equal parts as the first ring has lights. Each further ring is divided in its own way.' },
        { title: 'The touching circles', desc: 'Find the size of the round lights. For n lights in a circle of radius R, each has the radius r = R × sin(180°/n) ÷ (1 + sin(180°/n)): then it touches the circle and both its neighbours. Arches, petals and tears are drawn with compass arcs from the small centres shown.' },
        { title: 'Middle lines of the bars', desc: 'Ink the outline of every light and of the parts between them. These are the middle lines of the stone bars, and they all meet.' },
        { title: 'Bars with real width', desc: 'Give the bars their width: every opening becomes smaller by half a bar all round. What remains between the openings is the stone.' },
        { title: 'Cusps, frame and glass', desc: 'Add the cusps, the stone points that make a circle into a foil, then the mouldings of the frame and the colours of the glass.' }
      ],
      summary: P => I18N.T('{1} rings: {2} lights', P.rings, Array.from({ length: P.rings }, (_, i) => P['n' + (i + 1)]).join(' + ')),
      pointer: { down: (p, P) => gtrPaint(p, P), get cursor() { return gxParams('rose-window').brush === 'off' ? '' : 'crosshair'; } },
      draw(h, P, st) {
        const plan = gtrPlan(P, h.R), all = plan.rings.concat(plan.inner ? [plan.inner] : []), seen = plan.rings[0], turned = (ring, pts, i) => gthTurn(pts, ring.turn + TAU * (i || 0) / ring.n);
        const words = () => {
          if (!seen) return I18N.T('No ring fits with bars this wide.');
          const say = [], r = seen.r.toFixed(1);
          if (seen.kind === 'round' || GTR_FOILS[seen.kind] || seen.kind === 'tear') say.push(seen.r > seen.b * Math.sin(seen.q) / (1 + Math.sin(seen.q)) - 1e-6 ? I18N.T('Ring 1: {1} touching circles of radius {2} mm in a circle of radius {3} mm.', seen.n, r, seen.b.toFixed(1)) : I18N.T('Ring 1: {1} circles of radius {2} mm that stand apart.', seen.n, r));
          else say.push(I18N.T('Ring 1: {1} lights, drawn with arcs of radius {2} mm.', seen.n, r));
          say.push(I18N.T('{1} pieces of glass.', plan.pieces.length));
          if (plan.left) say.push(I18N.T('Left out, because there is no room for them: {1} of the inner rings.', plan.left));
          return I18N.mark(say.join(' '));
        };
        if (st < 4 || !seen) {
          h.guide(0.7).circle(0, 0, plan.b);
          all.forEach(ring => { h.guide(0.55); if (ring.a > 0) h.circle(0, 0, ring.a); h.lines(Array.from({ length: ring.n }, (_, i) => { const a = ring.turn + (2 * i + 1) * ring.q; return [ring.a * Math.cos(a), ring.a * Math.sin(a), ring.b * Math.cos(a), ring.b * Math.sin(a)]; })); });
        }
        if (st === 0 || !seen) { h.ink(1.4).circle(0, 0, plan.b); h.dots([[0, 0]], 0.5); return words(); }
        if (st >= 1 && st < 4) {
          all.forEach(ring => { for (let i = 0; i < ring.n; i++) { const few = i < 2 || ring.how.circles.length < 2; if (few) { h.guide(0.75, [2, 2]); ring.how.circles.forEach(o => { const p = turned(ring, [[o[0], o[1]]], i)[0]; h.circle(p[0], p[1], o[2]); }); } if (i < 2) h.dots(turned(ring, ring.how.points, i), 0.35, GUIDE_COLOR); } });
          if (st === 1) {
            const c = seen.how.circles[0], a = turned(seen, [[c[0], c[1]], [c[0] + c[2] * Math.cos(0.9), c[1] + c[2] * Math.sin(0.9)]], 0);
            h.ink(1.3).line(a[0][0], a[0][1], a[1][0], a[1][1]); h.text('r', (a[0][0] + a[1][0]) / 2 - 1, (a[0][1] + a[1][1]) / 2 - 1, 3);
            h.ink(1.2); all.forEach(ring => { const o = ring.how.circles[0]; for (let i = 0; i < 2; i++) { const p = turned(ring, [[o[0], o[1]]], i)[0]; h.circle(p[0], p[1], o[2]); } });
            return words();
          }
        }
        if (st === 2) {
          h.ink(1.2).circle(0, 0, plan.b); all.forEach(ring => { const list = []; for (let i = 0; i < ring.n; i++) list.push(turned(ring, ring.light, i)); h.polys(list, true); if (ring.a > 0) h.circle(0, 0, ring.a); });
          return words();
        }
        const stone = P.show === 'lines' ? null : { sand: '#e4d5b0', grey: '#c3c2bd', dark: '#4a443e' }[P.stone], painted = gtrPainted(P);
        if (st >= 4) {
          if (stone) gthFill(h, [gthWay(gthRing(0, 0, plan.edge), true)].concat(plan.pieces.map(piece => gthWay(piece.pts, false))), stone);
          plan.pieces.forEach(piece => { const col = gtrColour(piece, P, h, painted); if (col) gthFill(h, [piece.pts], col, 0.92); });
        }
        if (P.show === 'lines') {   // every line once: circles of the rings, then the lights
          h.ink(1.5).circle(0, 0, plan.b);
          all.forEach(ring => { const list = []; for (let i = 0; i < ring.n; i++) { list.push(turned(ring, ring.light, i)); if (ring.slips) list.push(turned(ring, ring.glass(0)[0], i)); } h.polys(list, true); if (ring.a > 0) h.circle(0, 0, ring.a); });
          if (P.centre === 'foil') h.poly((plan.pieces.find(piece => piece.key === '0a0.0') || { pts: [] }).pts, true);
        } else h.ink(st === 3 ? 1.2 : 1.1).polys(plan.pieces.map(piece => piece.pts), true);
        if (st === 3) { h.ink(1.4).circle(0, 0, plan.b + plan.w / 2); return words(); }
        h.ink(1.4); plan.mould.forEach(r => h.circle(0, 0, r)); if (P.show === 'lines' && plan.mould.length < 2) h.circle(0, 0, plan.edge);
        if (plan.orn.length) h.ink(1).polys(plan.orn, true);
        return words();
      }
    });
