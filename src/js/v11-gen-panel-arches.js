    /**
     * ============================================================================
     * V11 ARCHES AND DOORWAYS (idea 36): arches from compass arcs, with their real centres
     * Inside this file y runs UP and the springing line is y = 0; everything is in cm of the real doorway. The drawing turns it over.
     * An outline is a list of pieces, from the left foot over the top to the right foot:
     *   { line: [x, y, x, y] }   or   { c: [x, y], r, a0, a1 }  (angles in radians, a1 < a0 runs clockwise)
     * A parallel line is drawn from the same centres with a wider compass (arxOffset), so joints that were smooth stay smooth.
     * ============================================================================
     */
    // Heights in half spans: [lowest, standard, highest], or one number where the arch leaves no choice
    const ARX = {
      round: { name: 'Round (semicircle)', rise: [1, 1, 1] },
      segmental: { name: 'Segmental (part of a circle)', rise: [0.15, 0.5, 0.95] },
      basket: { name: 'Basket (three centres)', rise: [0.5, 0.7, 0.95], side: 0.25 },
      pointed: { name: 'Pointed, low (drop arch)', rise: [1.03, 1.4, 1.7] },
      equilateral: { name: 'Pointed, equilateral', rise: [Math.sqrt(3), Math.sqrt(3), Math.sqrt(3)] },
      lancet: { name: 'Pointed, tall (lancet)', rise: [1.76, 2.3, 3.6] },
      four: { name: 'Four-centred (Tudor)', rise: [0.55, 0.8, 1.25], side: 0.22 },
      ogee: { name: 'Ogee (S-curves)', rise: [1.2, 1.6, 2.6], side: 0.5 },
      keel: { name: 'Keel (arcs and straight lines)', rise: [1.05, 1.3, 2], side: 0.35 },
      horseshoe: { name: 'Horseshoe, round', rise: [1.1, 1.72, 2.4] },
      horsepoint: { name: 'Horseshoe, pointed', rise: [1.35, 1.95, 2.6] },
      trefoil: { name: 'Trefoil (three foils)', rise: null },
      multifoil: { name: 'Multifoil (many foils)', rise: null }
    };
    const arxFoils = kind => kind === 'trefoil' || kind === 'multifoil';

    // The right half, from the springing (a, 0) up to the top on the middle line. Gives { segs, rise, centres }
    function arxHalf(P, a) {
      const kind = ARX[P.kind] ? P.kind : 'round', K = ARX[kind], at = (p, c) => Math.atan2(p[1] - c[1], p[0] - c[0]);
      let H = 0;
      if (K.rise) H = a * Math.max(K.rise[0], Math.min(K.rise[2], P.rise > 0 && K.rise[0] < K.rise[2] ? P.rise / 50 : K.rise[1]));
      const top = [0, H], foot = [a, 0], arc = (c, r, p, q, back) => { const a0 = at(p, c); let a1 = at(q, c); while (!back && a1 < a0 - 1e-9) a1 += TAU; while (back && a1 > a0 + 1e-9) a1 -= TAU; return { c, r, a0, a1 }; };
      if (arxFoils(kind)) {
        const n = kind === 'trefoil' ? 3 : Math.max(3, P.foils | 1), half = Math.PI / (2 * n), q = a * Math.sin(half), open = (50 + (40 + 87 / n) * P.round / 100) * DEG, r = q / Math.sin(open), m = a * Math.cos(half) - r * Math.cos(open), segs = [];
        for (let i = 0; i < (n - 1) / 2; i++) { const mid = (2 * i + 1) * half; segs.push({ c: [m * Math.cos(mid), m * Math.sin(mid)], r, a0: mid - open, a1: mid + open }); }
        const yq = a * Math.cos(half);
        if (P.tip) { const R = 2 * q; segs.push({ c: [-q, yq], r: R, a0: 0, a1: Math.PI / 3 }); H = yq + R * Math.sin(Math.PI / 3); }
        else { segs.push({ c: [0, m], r, a0: Math.PI / 2 - open, a1: Math.PI / 2 }); H = m + r; }
        return { segs, rise: H, foils: n };
      }
      // the arcs at the sides
      const r1 = K.side ? 2 * a * Math.max(0.08, Math.min(0.5, P.side > 0 ? P.side / 100 : K.side)) : 0, c1 = [a - r1, 0], v = [-c1[0], H], vv = v[0] * v[0] + v[1] * v[1];
      const near = [];                                       // angles to try, from the usual one outwards
      if (kind === 'four' || kind === 'ogee') { const from = kind === 'four' ? 60 : 56; for (let i = 0; i <= 34; i++) near.push(from - i, from + i); }
      if (kind === 'segmental') { const r = (a * a + H * H) / (2 * H); return { segs: [arc([0, H - r], r, foot, top)], rise: H }; }
      if (kind === 'basket') { const r = Math.min(r1, H * 0.92), s = a - r, k = (s * s - (H - r) * (H - r)) / (2 * (H - r)), c = [s, 0], big = H + k, far = Math.hypot(s, k), j = [s + r * s / far, r * k / far]; return { segs: [arc(c, r, foot, j), arc([0, -k], big, j, top)], rise: H }; }
      if (kind === 'pointed' || kind === 'equilateral' || kind === 'lancet') { const e = (H * H - a * a) / (2 * a); return { segs: [arc([-e, 0], a + e, foot, top)], rise: H }; }
      if (kind === 'horseshoe' || kind === 'horsepoint') { const e = kind === 'horsepoint' ? 0.2 * a : 0, d = (H * H - a * a - 2 * a * e) / (2 * H); return { segs: [arc([-e, d], Math.hypot(a + e, d), foot, top)], rise: H }; }
      if (kind === 'four') {
        let best = null;                                      // of the pairs that fit, the one whose large radius is nearest to 1.2 times the width
        for (const deg of near) {
          const u = [Math.cos(deg * DEG), Math.sin(deg * DEG)], low = r1 - (v[0] * u[0] + v[1] * u[1]), D = (vv - r1 * r1) / (2 * low);
          if (deg < 20 || deg > 84 || low <= 1e-6 || D <= 0.05 * a) continue;
          const c2 = [c1[0] - D * u[0], c1[1] - D * u[1]], j = [c1[0] + r1 * u[0], c1[1] + r1 * u[1]];
          if (c2[0] > -0.03 * a || D > 40 * a) continue;      // the top must stay a point
          const off = Math.abs(Math.log((D + r1) / (2.4 * a)));
          if (!best || off < best.off) best = { off, segs: [arc(c1, r1, foot, j), arc(c2, D + r1, j, top)] };
        }
        if (best) return { segs: best.segs, rise: H };
      }
      if (kind === 'ogee') {
        const need = P._thick || 0;
        for (const deg of near) {
          const u = [Math.cos(deg * DEG), Math.sin(deg * DEG)], low = v[0] * u[0] + v[1] * u[1] - r1, D = (vv - r1 * r1) / (2 * low);
          if (deg < 25 || deg > 88 || low <= 1e-6 || D <= r1 * 1.1) continue;
          const c2 = [c1[0] + D * u[0], c1[1] + D * u[1]], r2 = D - r1, j = [c1[0] + r1 * u[0], c1[1] + r1 * u[1]];
          if (c2[1] < H || r2 - need < c2[0] * 1.02 || D > 60 * a) continue;   // the outermost line must still reach the middle
          return { segs: [arc(c1, r1, foot, j), arc(c2, r2, j, top, true)], rise: H };
        }
      }
      if (kind === 'keel') { const far = Math.sqrt(vv), turn = Math.atan2(v[1], v[0]) - Math.acos(Math.min(1, r1 / far)), j = [c1[0] + r1 * Math.cos(turn), c1[1] + r1 * Math.sin(turn)]; return { segs: [arc(c1, r1, foot, j), { line: [j[0], j[1], 0, H] }], rise: H }; }
      return { segs: [{ c: [0, 0], r: a, a0: 0, a1: Math.PI / 2 }], rise: a };
    }
    const arxFlip = seg => (seg.line ? { line: [-seg.line[0], seg.line[1], -seg.line[2], seg.line[3]] } : { c: [-seg.c[0], seg.c[1]], r: seg.r, a0: Math.PI - seg.a0, a1: Math.PI - seg.a1 });
    const arxBack = seg => (seg.line ? { line: [seg.line[2], seg.line[3], seg.line[0], seg.line[1]] } : { c: seg.c, r: seg.r, a0: seg.a1, a1: seg.a0 });
    const arxP = (seg, t) => { if (seg.line) return [seg.line[0] + (seg.line[2] - seg.line[0]) * t, seg.line[1] + (seg.line[3] - seg.line[1]) * t]; const ang = seg.a0 + (seg.a1 - seg.a0) * t; return [seg.c[0] + seg.r * Math.cos(ang), seg.c[1] + seg.r * Math.sin(ang)]; };
    const arxLen = seg => (seg.line ? Math.hypot(seg.line[2] - seg.line[0], seg.line[3] - seg.line[1]) : seg.r * Math.abs(seg.a1 - seg.a0));
    const arxDir = (seg, t) => { if (seg.line) return Math.atan2(seg.line[3] - seg.line[1], seg.line[2] - seg.line[0]); return seg.a0 + (seg.a1 - seg.a0) * t + (seg.a1 > seg.a0 ? 1 : -1) * Math.PI / 2; };
    // The whole outline; a round top is one arc, not two
    function arxWhole(half, a, legs) {
      const up = half.segs.map(arxFlip), down = half.segs.slice().reverse().map(arxBack), last = up[up.length - 1], first = down[0];
      if (!last.line && !first.line && Math.abs(last.c[0]) < 1e-9 * a) { up.pop(); down[0] = { c: [0, last.c[1]], r: last.r, a0: last.a0, a1: last.a0 - 2 * Math.abs(last.a1 - last.a0) }; }
      return [{ line: [-a, -legs, -a, 0] }].concat(up, down, [{ line: [a, 0, a, -legs] }]);
    }
    // Where two whole circles or lines meet: up to two points
    function arxMeet(one, two) {
      if (one.line && two.line) {
        const [x0, y0, x1, y1] = one.line, [x2, y2, x3, y3] = two.line, det = (x1 - x0) * (y3 - y2) - (y1 - y0) * (x3 - x2);
        if (Math.abs(det) < 1e-9) return [];
        const t = ((x2 - x0) * (y3 - y2) - (y2 - y0) * (x3 - x2)) / det; return [[x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]];
      }
      if (one.line) return arxMeet(two, one);
      const [x, y] = one.c, r = one.r;
      if (two.line) {
        const [x0, y0, x1, y1] = two.line, len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len, along = (x - x0) * ux + (y - y0) * uy, px = x0 + ux * along, py = y0 + uy * along, off = r * r - (px - x) ** 2 - (py - y) ** 2;
        if (off < 0) return []; const w = Math.sqrt(off); return [[px + ux * w, py + uy * w], [px - ux * w, py - uy * w]];
      }
      const dx = two.c[0] - x, dy = two.c[1] - y, d = Math.hypot(dx, dy), l = (d * d + r * r - two.r * two.r) / (2 * d), off = r * r - l * l;
      if (d < 1e-9 || off < 0) return []; const w = Math.sqrt(off); return [[x + (dx * l - dy * w) / d, y + (dy * l + dx * w) / d], [x + (dx * l + dy * w) / d, y + (dy * l - dx * w) / d]];
    }
    const arxNear = (list, p) => list.reduce((best, q) => (!best || Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(best[0] - p[0], best[1] - p[1]) ? q : best), null);
    /**
     * The same outline d further out (d < 0: further in), from the same centres.
     * cut: without the straight sides, the arcs run to the springing line. Pieces keep their number in .n; a corner that opens on the
     * inside gets a small arc round the corner itself.
     */
    function arxOffset(whole, d, cut) {
      const flat = { line: [-1, 0, 1, 0] }, wide = whole.map((seg, n) => {
        if (seg.line) { const [x0, y0, x1, y1] = seg.line, len = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / len * d, ny = (x1 - x0) / len * d; return { line: [x0 + nx, y0 + ny, x1 + nx, y1 + ny], n }; }
        return { c: seg.c, r: Math.max(1e-6, seg.a1 < seg.a0 ? seg.r + d : seg.r - d), a0: seg.a0, a1: seg.a1, n };
      });
      const put = (seg, end, p) => {
        if (seg.line) { seg.line[end ? 2 : 0] = p[0]; seg.line[end ? 3 : 1] = p[1]; return; }
        const key = end ? 'a1' : 'a0', was = seg[key]; let ang = Math.atan2(p[1] - seg.c[1], p[0] - seg.c[0]); ang += Math.round((was - ang) / TAU) * TAU; seg[key] = ang;
      };
      const out = [];
      wide.forEach((seg, i) => {
        if (i) {
          const from = wide[i - 1], end = arxP(from, 1), start = arxP(seg, 0), corner = arxP(whole[i], 0);
          if (cut && (i === 1 || i === wide.length - 1)) { const arc = i === 1 ? seg : from, side = i === 1 ? -1 : 1, p = arxMeet(arc, flat).filter(q => q[0] * side > 0).sort((q, w) => side * (w[0] - q[0]))[0]; if (p) { if (i === 1) put(seg, 0, p); else put(from, 1, p); } }
          else if (Math.hypot(end[0] - start[0], end[1] - start[1]) > 1e-7 * (1 + Math.abs(d))) {
            const turn = mkTurn(arxDir(whole[i - 1], 1), arxDir(whole[i], 0)), opens = turn * d < 0, p = opens && d < 0 ? null : arxNear(arxMeet(from, seg), corner);
            if (p) { put(from, 1, p); put(seg, 0, p); }
            else { const b0 = Math.atan2(end[1] - corner[1], end[0] - corner[0]); out.push({ c: corner, r: Math.abs(d), a0: b0, a1: b0 + mkTurn(b0, Math.atan2(start[1] - corner[1], start[0] - corner[0])), n: -1 }); }
          }
        }
        out.push(seg);
      });
      return cut ? out.filter(seg => seg.n !== 0 && seg.n !== wide.length - 1) : out;
    }
    // Part of an outline between two places u = number of the piece + share of it
    function arxPart(segs, u0, u1) {
      const out = [];
      segs.forEach((seg, i) => {
        const t0 = Math.max(0, u0 - i), t1 = Math.min(1, u1 - i);
        if (t1 - t0 < 1e-9) return;
        if (seg.line) { const p = arxP(seg, t0), q = arxP(seg, t1); out.push({ line: [p[0], p[1], q[0], q[1]] }); } else out.push({ c: seg.c, r: seg.r, a0: seg.a0 + (seg.a1 - seg.a0) * t0, a1: seg.a0 + (seg.a1 - seg.a0) * t1 });
      });
      return out;
    }
    const arxTurnBack = segs => segs.slice().reverse().map(arxBack);
    function arxPts(segs, deg) {
      const out = [];
      segs.forEach((seg, i) => { const n = seg.line ? 1 : Math.max(2, Math.ceil(Math.abs(seg.a1 - seg.a0) / ((deg || 2) * DEG))); for (let j = i ? 1 : 0; j <= n; j++) out.push(arxP(seg, j / n)); });
      return out;
    }
    // The arch stones between two outlines. Every joint points to the centre of its arc; where the outer arc is too short for that
    // (next to the points between foils) the joints are spread evenly over it
    function arxStones(inner, outer, count, foils) {
      const lens = inner.map(arxLen), all = lens.reduce((sum, v) => sum + v, 0), cuts = [];
      if (foils) {                                   // the same odd number on every foil; a pointed foil is two pieces
        const each = 2 * Math.max(0, Math.round((count / foils - 1) / 2)) + 1, tip = inner.length > foils ? inner.length / 2 : -1;
        inner.forEach((seg, i) => { const n = i === tip || i === tip - 1 ? Math.max(1, Math.ceil(each / 2)) : each; for (let j = 0; j < n; j++) cuts.push(i + j / n); });
        cuts.push(inner.length);
      }
      else for (let k = 0; k <= count; k++) { let way = all * k / count, i = 0; while (i < inner.length - 1 && way > lens[i] - 1e-9) { way -= lens[i]; i++; } cuts.push(i + Math.min(1, way / lens[i])); }
      const across = u => {
        const i = Math.min(inner.length - 1, Math.floor(u + 1e-9)), t = u - i, p = arxP(inner[i], t), o = outer[i];
        if (u < 1e-9 || u > inner.length - 1e-9) return u;
        let share;
        if (o.line) { const [x0, y0, x1, y1] = o.line, len2 = (x1 - x0) ** 2 + (y1 - y0) ** 2; share = ((p[0] - x0) * (x1 - x0) + (p[1] - y0) * (y1 - y0)) / len2; }
        else share = (inner[i].a0 + (inner[i].a1 - inner[i].a0) * t - o.a0) / (o.a1 - o.a0);
        if (foils) share = t;
        return i + Math.max(0, Math.min(1, share));
      };
      const over = cuts.map(across), out = [];
      for (let k = 0; k + 1 < cuts.length; k++) out.push(arxPart(outer, over[k], over[k + 1]).concat([null], arxTurnBack(arxPart(inner, cuts[k], cuts[k + 1]))));
      return out;
    }
    // Draws outlines on the page: M puts cm with y up into mm with y down
    function arxTrace(h, M, segs, close) {
      const c = h.c, s = h.s; let fresh = true;
      segs.forEach(seg => {
        if (!seg) return;
        if (seg.line) { const p = M.p(seg.line[0], seg.line[1]), q = M.p(seg.line[2], seg.line[3]); if (fresh) c.moveTo(p[0] * s, p[1] * s); else c.lineTo(p[0] * s, p[1] * s); c.lineTo(q[0] * s, q[1] * s); }
        else { const o = M.p(seg.c[0], seg.c[1]), r = seg.r * M.k; if (fresh) { const p = arxP(seg, 0), q = M.p(p[0], p[1]); c.moveTo(q[0] * s, q[1] * s); } c.arc(o[0] * s, o[1] * s, r * s, -seg.a0, -seg.a1, seg.a1 > seg.a0); }
        fresh = false;
      });
      if (close) c.closePath();
    }
    function arxDraw(h, M, segs, o) {
      const c = h.c; o = o || {};
      c.beginPath(); arxTrace(h, M, segs, o.close);
      if (o.fill) { const alpha = c.globalAlpha; c.globalAlpha = 1; c.fillStyle = o.fill; c.fill(); c.globalAlpha = alpha; }
      if (o.stroke !== false) c.stroke();
    }

    // Everything about one doorway, worked out from the settings (also used by the test)
    function arxPlan(P) {
      const S = P.span, a = S / 2, legs = S * P.legs / 100, line = S * P.mw / 100, inside = P.mould * line, V = S * P.ring / 100, thick = inside + V + P.hood * line;
      const half = arxHalf(Object.assign({}, P, { _thick: thick }), a), whole = arxWhole(half, a, legs), cols = P.sides === 'columns';
      const at = d => arxOffset(whole, d, cols), arcs = d => arxOffset(whole, d, true);
      const outer = arcs(thick), pts = arxPts(outer), right = Math.max(...pts.map(p => p[0]), a + thick), top = Math.max(...pts.map(p => p[1])), edge = S * P.wall / 100, fw = P.box ? S * 0.045 : 0;
      const X = right + (P.box ? edge : 0), T = top + (P.box ? edge : 0), stairH = S * 0.09, stairW = S * 0.12;
      const centres = [];
      whole.forEach(seg => { if (!seg.line && !centres.some(o => Math.hypot(o.p[0] - seg.c[0], o.p[1] - seg.c[1]) < 1e-6 * S)) centres.push({ p: seg.c, r: seg.r }); });
      const rings = []; for (let i = 0; i <= P.mould; i++) rings.push(i * line); if (V > 0) for (let i = 0; i <= P.hood; i++) rings.push(inside + V + i * line);
      return { S, a, legs, line, inside, V, thick, half, whole, cols, at, arcs, outer, X, T, fw, stairH, stairW, centres, rings, wide: 2 * (X + fw), foot: arxP(outer[outer.length - 1], 1)[0], high: legs + half.rise };
    }

    {
      const isKind = (...list) => P => list.includes(P.kind);
      const cm = v => (v >= 100 ? v.toFixed(0) : v.toFixed(1).replace(/\.0$/, ''));
      const free = P => !!(ARX[P.kind] || {}).rise && ARX[P.kind].rise[0] < ARX[P.kind].rise[2];
      const designs = [['P.islamic-periodic-4.8.8', 'P.islamic-periodic-4.8.8']]; PNL.lists.push(designs);

      const column = (h, M, D, side, P, st, tones) => {
        const W = D.thick, x0 = D.a, x1 = D.a + W, mid = (x0 + x1) / 2, deal = [0.26, 0.85, 0.1, 0.16, 0.26].map(v => v * W * Math.min(1, D.legs / (2.4 * W))), sh = W * 0.31, line = side < 0 ? -1 : 1;
        const X = x => line * x, R = (l, y0, r, y1) => [M.p(X(l), y0), M.p(X(r), y0), M.p(X(r), y1), M.p(X(l), y1)];
        let y = 0; const yA = y - deal[0], yC = yA - deal[1], yN = yC - deal[2], yB = -D.legs + deal[4], yT = yB + deal[3];
        // the capital: a bell between shaft and top plate
        const bell = []; for (let i = 0; i <= 14; i++) { const t = i / 14; bell.push([sh * 1.05 + (W * 0.47 - sh * 1.05) * Math.pow(1 - t, 2.2), yA - deal[1] * t]); }
        const cap = bell.map(p => M.p(X(mid + p[0]), p[1])).concat(bell.slice().reverse().map(p => M.p(X(mid - p[0]), p[1])));
        const roll = []; for (let i = 0; i <= 10; i++) { const ang = -Math.PI / 2 + Math.PI * i / 10; roll.push([W * 0.36 + deal[3] / 2 * Math.cos(ang), yB + deal[3] / 2 + deal[3] / 2 * Math.sin(ang)]); }
        const torus = roll.map(p => M.p(X(mid + p[0]), p[1])).concat(roll.slice().reverse().map(p => M.p(X(mid - p[0]), p[1])));
        const parts = [[R(x0, 0, x1, yA), 1], [cap, 2], [R(mid - sh * 1.18, yC, mid + sh * 1.18, yN), 1], [R(mid - sh, yN, mid + sh, yT), 0], [torus, 1], [R(x0 + W * 0.03, yB, x1 - W * 0.03, -D.legs), 2]];
        parts.forEach(([pts, i]) => { pnlLoops(h, [pts], tones && [pnlTone(h, 1, 0.35), pnlTone(h, 1, 0.75), pnlTone(h, 0, 0.45)][i]); });
        if (st < 4) return;
        h.ink(0.9);
        // a leaf on the capital
        const leaf = []; for (let i = 0; i <= 16; i++) { const t = i / 16; leaf.push([W * 0.17 * Math.sin(Math.PI * Math.pow(t, 0.8)), yC + deal[1] * 0.86 * t]); }
        h.poly(leaf.map(p => M.p(X(mid + p[0]), p[1])).concat(leaf.slice(1, -1).reverse().map(p => M.p(X(mid - p[0]), p[1]))), true);
        const tall = yN - yT;
        if (P.shaft === 'fluted') h.lines([-0.5, 0, 0.5].map(v => { const p = M.p(X(mid + sh * v), yN), q = M.p(X(mid + sh * v), yT); return [p[0], p[1], q[0], q[1]]; }));
        if (P.shaft === 'spiral') {
          const step = sh * 1.1, rise = sh * 1.3, list = [];
          for (let k = -2; k * step < tall; k++) { const y0 = yT + k * step, y1 = y0 + rise, from = Math.max(yT, y0), to = Math.min(yN, y1); if (to - from < 1e-6) continue; const xx = v => mid - line * sh + line * 2 * sh * (v - y0) / rise, p = M.p(X(xx(from)), from), q = M.p(X(xx(to)), to); list.push([p[0], p[1], q[0], q[1]]); }
          h.lines(list);
        }
      };
      // the largest circle that touches the top, the side and the arch, a little inside them
      const roundel = D => {
        const pts = arxPts(D.outer, 1).filter(p => p[0] >= 0), gap = D.S * 0.025; let lo = 0, hi = D.X;
        for (let i = 0; i < 40; i++) { const r = (lo + hi) / 2, x = D.X - gap - r, y = D.T - gap - r; if (y - r > gap * 0.5 && x - r > gap * 0.2 && pts.every(p => Math.hypot(p[0] - x, p[1] - y) >= r + gap)) lo = r; else hi = r; }
        return lo > D.S * 0.02 ? [D.X - gap - lo, D.T - gap - lo, lo] : null;
      };
      const doorLeaves = (h, M, D, P, tones) => {
        const inner = arxOffset(D.whole, 0), pts = arxPts(inner, 2), right = pts.filter((p, i) => i >= pts.length / 2 - 0.5 && p[0] > 1e-9), one = P.leaves === 1;
        const shape = one ? pts : [[0, -D.legs], [0, D.half.rise]].concat(right), gap = D.S * 0.012, stile = D.S * (one ? 0.1 : 0.075);
        const below = (list, y, keep) => { const out = []; list.forEach((p, i) => { const q = list[(i + 1) % list.length], inP = keep * (p[1] - y) >= 0, inQ = keep * (q[1] - y) >= 0; if (inP) out.push(p); if (inP !== inQ) out.push([p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]), y]); }); return out; };
        const big = list => list.reduce((best, l) => (!best || Math.abs(mkArea(l)) > Math.abs(mkArea(best)) ? l : best), null);
        (one ? [1] : [1, -1]).forEach(side => {
          const put = list => list.map(p => M.p(side * p[0], p[1])), leaf = big(makeOffset(shape, gap));
          if (!leaf) return;
          h.ink(1.3); pnlLoops(h, [put(leaf)], tones && pnlTone(h, 1, 0.3));
          const x0 = (one ? -D.a : 0) + gap + stile, x1 = D.a - gap - stile, y0 = -D.legs + gap + stile, y1 = -stile * 0.5, rail = stile * 0.7, rows = P.panels;
          h.ink(1);
          const panel = list => { pnlLoops(h, [put(list)], tones && pnlTone(h, 1, 0.65)); const next = big(makeOffset(list, stile * 0.32)); if (next && Math.abs(mkArea(next)) > D.S * D.S * 0.0006) { h.ink(0.8); pnlLoops(h, [put(next)], tones && pnlTone(h, 0, 0.35)); h.ink(1); } };
          if (x1 - x0 > D.S * 0.04 && y1 - y0 > rows * D.S * 0.05) for (let i = 0; i < rows; i++) { const tall = (y1 - y0 - (rows - 1) * rail) / rows, b = y0 + i * (tall + rail); panel(pnlRect(x0, b, x1, b + tall)); }
          const frame = big(makeOffset(leaf, stile)), head = frame && below(frame, D.half.foils || D.half.segs[0].a0 < -0.01 ? stile * 1.02 : stile * 0.5, 1);
          if (head && head.length > 2 && Math.abs(mkArea(head)) > D.S * D.S * 0.003) panel(head);
          // a ring to pull
          const ring = [one ? D.a - gap - stile / 2 : gap + stile / 2, -D.legs * 0.5], o = M.p(side * ring[0], ring[1]); h.ink(1); h.circle(o[0], o[1], stile * 0.3 * M.k);
        });
      };

      defGen({
        id: 'arches', group: 'Pattern generators', lib: 'Knots, Gothic and labyrinths', name: 'Arches & Doorways', subtitle: 'Round, pointed, horseshoe, ogee, Tudor and foiled arches from compass arcs, with stones, columns and doors',
        blurb: 'Every arch here is made of compass arcs, and the steps show where the needle stands. Arcs join smoothly when the point where they meet and both centres lie on one line. The stones, the mouldings and the outer edge come from the same centres, with a wider compass.',
        params: [
          gS('kind', 'Arch', 'equilateral', Object.keys(ARX).map(k => [k, ARX[k].name]), { tip: 'The form of the arch. Each has its own centres for the compass, shown in the steps.' }),
          gR('rise', 'Height of the arch (% of the width, 0 = usual)', 0, 0, 180, 1, { on: free, tip: 'From the springing line, where the curve begins, to the top. Heights that this arch cannot have are brought to the nearest one that it can.' }),
          gR('legs', 'Height of the straight sides (% of the width)', 90, 5, 250, 5, { tip: 'How high the sides stand before the curve begins.' }),
          gR('ring', 'Arch stones, depth (% of the width)', 14, 0, 40, 1, { tip: 'How deep the ring of stones round the arch is. 0 leaves the stones out.' }),
          gR('stones', 'Number of arch stones', 17, 3, 61, 1, { on: P => P.ring > 0, tip: 'An odd number puts one stone at the very top, the keystone. An even number puts a joint there. With foils they are shared out evenly.' }),
          gS('sides', 'Sides', 'columns', [['columns', 'Columns'], ['stones', 'Blocks of stone'], ['plain', 'Mouldings down to the ground']], { tip: 'What carries the arch at the left and at the right.' }),
          gS('fill', 'In the opening', 'door', [['none', 'Nothing'], ['door', 'A door'], ['diamond', 'Diamond panes'], ['bars', 'Square panes'], ['design', 'A pattern']], { tip: 'What is seen in the doorway. A pattern can be any plate or generator, chosen below.' }),
          gS('design', 'Pattern in the opening', 'P.islamic-periodic-4.8.8', designs, { on: P => P.fill === 'design' || P.spand === 'design', tip: 'The plate or generator that fills the opening, or the corners over the arch.' }),
          gB('colour', 'Colour', true, { tip: 'Tints the stones, the columns and the door. The colours come from Colours, or are four plain ones without it.' }),
          gR('span', 'Real width of the opening (cm)', 100, 10, 1000, 1, { adv: true, tip: 'Only the measurements in the steps and below the drawing follow it: the drawing itself always fills the page.' }),
          gR('side', 'Small arcs at the sides: radius (% of the width, 0 = usual)', 0, 0, 50, 1, { adv: true, on: isKind('basket', 'four', 'ogee', 'keel'), tip: 'The radius of the arcs that start at the sides. Small ones make hard shoulders, large ones a soft curve.' }),
          gR('foils', 'Number of foils', 7, 5, 15, 2, { adv: true, on: isKind('multifoil'), tip: 'How many small arcs the arch has.' }),
          gR('round', 'Roundness of the foils (%)', 75, 0, 100, 5, { adv: true, on: isKind('multifoil', 'trefoil'), tip: 'At 0 the foils are shallow. At 100 two neighbours touch in a sharp point.' }),
          gB('tip', 'Pointed foil at the top', false, { adv: true, on: isKind('multifoil', 'trefoil'), tip: 'Makes the foil at the top a small pointed arch.' }),
          gR('mould', 'Mouldings inside the stones', 2, 0, 6, 1, { adv: true, tip: 'How many thin bands follow the edge of the opening.' }),
          gR('hood', 'Mouldings outside the stones', 1, 0, 4, 1, { adv: true, on: P => P.ring > 0, tip: 'How many thin bands lie round the outside of the stones.' }),
          gR('mw', 'Width of a moulding (% of the width)', 2.5, 1, 6, 0.5, { adv: true, tip: 'How wide each thin band is.' }),
          gB('two', 'Stones in two colours', true, { adv: true, on: P => P.ring > 0 && P.colour, tip: 'Colours the stones in turn light and dark.' }),
          gS('shaft', 'Shafts of the columns', 'plain', [['plain', 'Smooth'], ['fluted', 'Fluted'], ['spiral', 'Twisted']], { adv: true, on: P => P.sides === 'columns', tip: 'How the round middle part of the columns is worked.' }),
          gB('box', 'Rectangle round the arch', true, { adv: true, tip: 'Frames the arch. The two corners between the arch and the frame are the spandrels.' }),
          gR('wall', 'Space between arch and rectangle (% of the width)', 6, 1, 40, 1, { adv: true, on: P => P.box, tip: 'How far the rectangle stays from the arch at the top and at the sides.' }),
          gS('spand', 'Corners over the arch', 'roundel', [['none', 'Empty'], ['roundel', 'Roundels'], ['design', 'A pattern']], { adv: true, on: P => P.box, tip: 'What fills the spandrels, the corners between the arch and its rectangle. A roundel touches the top, the side and the arch.' }),
          gS('leaves', 'Door leaves', 2, [[2, 'Two'], [1, 'One']], { adv: true, on: P => P.fill === 'door', tip: 'A door of two halves that meet in the middle, or one large door.' }),
          gR('panels', 'Panels on the door', 3, 1, 8, 1, { adv: true, on: P => P.fill === 'door', tip: 'How many panels lie one above the other under the curve.' }),
          gR('mesh', 'Size of the panes (% of the width)', 16, 6, 40, 1, { adv: true, on: P => P.fill === 'diamond' || P.fill === 'bars', tip: 'How wide a pane is.' }),
          gR('size', 'Size of the pattern (%)', 100, 20, 300, 5, { adv: true, on: P => P.fill === 'design' || P.spand === 'design', tip: 'How large the pattern is drawn. Patterns that do not repeat always start by filling the opening.' }),
          gR('bays', 'Doorways side by side', 1, 1, 5, 1, { adv: true, tip: 'Repeats the whole doorway to make an arcade.' }),
          gR('stairs', 'Steps in front', 1, 0, 5, 1, { adv: true, tip: 'How many steps lead up to the doorway.' }),
          gB('marks', 'Show the centres in the finished drawing', false, { adv: true, tip: 'Keeps the compass points and the springing line, with their measurements.' }),
          gP('Settings of the pattern', [{ label: 'Take mine', title: 'Uses the settings you last made in that plate or generator', get set() { return { designSet: pnlTake(gxParams('arches').design) }; } }, { label: 'Standard', set: { designSet: '' } }], { adv: true, on: P => P.fill === 'design' || P.spand === 'design', tip: 'Change the plate or generator on its own page first, come back here and press Take mine. A plate has to be the one you opened last.' }),
          gD('designSet', '')
        ],
        steps: [['The opening', 'Draw the ground, the two sides and the middle line. The springing line is where the sides end and the curve begins.'], ['The centres', 'Mark the points where the needle of the compass will stand, and the radius for each.'], ['The arcs', 'Swing the arcs. Where two arcs join smoothly, their two centres and the joint lie on one line.'], ['Parallel lines', 'From the same centres, open the compass wider for the mouldings and the stones. The joints point to the centres.'], ['Ink', 'Ink the doorway and fill the opening.']],
        summary: P => (ARX[P.kind] || ARX.round).name,
        draw(h, P, st) {
          const D = arxPlan(P), bays = P.bays, extra = P.stairs * D.stairW, full = bays * D.wide + 2 * extra, highest = D.T + D.fw, lowest = -D.legs - P.stairs * D.stairH, R = h.R;
          let k = 2 * R * 0.97 / Math.max(full, highest - lowest), my = (highest + lowest) / 2; const tones = P.colour;
          if ((st === 1 || st === 2) && bays === 1) {         // centres beside the page: these two steps are drawn smaller to show them
            const near = D.centres.filter(o => o.r < 5 * D.S), up = Math.max(highest, ...near.map(o => o.p[1] + D.S * 0.05)), down = Math.min(lowest, ...near.map(o => o.p[1] - D.S * 0.05)), wide = Math.max(full, ...near.map(o => 2.1 * Math.abs(o.p[0])));
            k = Math.min(k, 2 * R * 0.97 / Math.max(wide, up - down)); my = (up + down) / 2;
          }
          const text = (words, p, size, align, col) => h.text(words, p[0], p[1], size, col || '#8a3324', align);
          const each = fn => { for (let b = 0; b < bays; b++) { const mx = (b - (bays - 1) / 2) * D.wide; fn({ k, p: (x, y) => [(x + mx) * k, (my - y) * k] }, b); } };
          const arcsOnly = D.whole.slice(1, -1), rmax = Math.max(...D.centres.map(o => o.r));
          const blue = w => h.colour('#1f4e8c', w || 1.2), letter = i => String.fromCharCode(65 + i);
          const seen = o => Math.abs(o.p[0]) * k < R * 1.02 && Math.abs((my - o.p[1]) * k) < R * 1.02;
          const setting = M => {   // springing line, middle line and the measurements
            const A = M.p(-D.X, 0), B = M.p(D.X, 0), top = M.p(0, D.half.rise), low = M.p(0, -D.legs);
            h.guide(0.8, [4, 3]); h.line(A[0], A[1], B[0], B[1]); h.line(top[0], top[1] - 2, low[0], low[1]);
          };
          const compass = (M, words) => {
            D.centres.forEach((o, i) => { if (!seen(o)) return; const p = M.p(o.p[0], o.p[1]); h.dots([p], 0.7, '#8a3324'); if (words) text(letter(i), [p[0] + 1.6, p[1] - 1.6], 3, 'left'); });
          };
          if (st < 4) {
            each((M, b) => {
              setting(M);
              const g0 = M.p(-D.X - D.fw, -D.legs), g1 = M.p(D.X + D.fw, -D.legs);
              h.thin(0.8); h.line(g0[0], g0[1], g1[0], g1[1]);
              if (st < 3) { blue(); [-1, 1].forEach(side => { const p = M.p(side * D.a, -D.legs), q = M.p(side * D.a, 0); h.line(p[0], p[1], q[0], q[1]); }); }
              if (b === 0 && st === 0) {
                const mid = M.p(0, -D.legs * 0.45), up = M.p(0, D.half.rise / 2), top = M.p(0, D.half.rise);
                h.dots([top], 0.7, '#8a3324'); text(`${cm(D.S)} cm`, [mid[0], M.p(0, -D.legs)[1] - 2.5], 3.2); text(`${cm(D.legs)} cm`, [M.p(-D.a, 0)[0] + 1.5, mid[1]], 3.2, 'left'); text(`${cm(D.half.rise)} cm`, [up[0] + 1.5, up[1]], 3.2, 'left');
              }
              if (st === 1 || st === 2) {
                compass(M, b === 0);
                h.guide(0.35, [2, 3]);
                D.centres.forEach(o => { if (o.r < 12 * D.S) { const p = M.p(o.p[0], o.p[1]); if (st === 2 && o.r * k < 2.2 * R) h.circle(p[0], p[1], o.r * k); } });
                h.guide(0.7, [3, 2]);
                arcsOnly.forEach(seg => { if (seg.line) return; const o = M.p(seg.c[0], seg.c[1]); if (!seen({ p: seg.c })) return; [0, 1].forEach(t => { const p = arxP(seg, t), q = M.p(p[0], p[1]); h.line(o[0], o[1], q[0], q[1]); }); });
                if (b === 0) { const list = D.centres.slice(0, 8), size = 2.8, low = D.centres.some(o => o.p[0] * k < -R * 0.45 && (my - o.p[1]) * k < -R * 0.5); list.forEach((o, i) => text(`${letter(i)}: r = ${cm(o.r)} cm`, [-R * 0.98, low ? R * 0.96 - (list.length - 1 - i) * size * 1.25 : -R * 0.96 + i * size * 1.25], size, 'left')); }
              }
              if (st === 2) { blue(1.6); arxDraw(h, M, arcsOnly); }
              if (st === 3) {
                compass(M, false); blue(1.1);
                D.rings.forEach(d => arxDraw(h, M, D.at(d)));
                if (D.V > 0) arxStones(D.arcs(D.inside), D.arcs(D.inside + D.V), P.stones, D.half.foils).forEach(seg => { const from = arxP(seg[0], 0), back = seg.slice(seg.indexOf(null) + 1), to = arxP(back[back.length - 1], 1), p = M.p(from[0], from[1]), q = M.p(to[0], to[1]); h.line(p[0], p[1], q[0], q[1]); });
                if (P.box) { h.thin(0.8); h.poly([M.p(-D.X, -D.legs), M.p(-D.X, D.T), M.p(D.X, D.T), M.p(D.X, -D.legs)]); }
                if (D.cols) { h.thin(0.9); [-1, 1].forEach(side => column(h, M, D, side, P, st, false)); }
              }
            });
            if (st === 1) return D.centres.length === 1 ? `One compass point. The radius is ${cm(rmax)} cm.` : `${D.centres.length} compass points. The largest radius is ${cm(rmax)} cm.`;
            return `The opening is ${cm(D.S)} cm wide and ${cm(D.high)} cm high; the curve begins at ${cm(D.legs)} cm.`;
          }

          let missing = false;
          const cap = P.fill === 'design' || (P.spand === 'design' && P.box) ? (() => { const need = Math.hypot(D.wide, highest - lowest) * k, got = pnlCapture(P.design, P.designSet, need / (P.size / 100 * 0.5), false); missing = !got && !PNL.busy; return got; })() : null;
          const lay = (loops, box) => { const w = box[2] - box[0], tall = box[3] - box[1]; pnlLay(h, cap, { loops, x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, k: (cap.repeats ? 0.5 : Math.hypot(w, tall) / 90) * P.size / 100, fills: true }); };
          const boxOf = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
          each(M => {
            const inner = arxOffset(D.whole, 0), closed = inner.concat([{ line: [D.a, -D.legs, -D.a, -D.legs] }]), place = arxPts(inner, 2).map(p => M.p(p[0], p[1]));
            // the wall: frame and spandrels
            if (P.box) {
              const F = D.X + D.fw, b = -D.legs, frame = [[-F, b], [-F, D.T + D.fw], [F, D.T + D.fw], [F, b], [D.X, b], [D.X, D.T], [-D.X, D.T], [-D.X, b]].map(p => M.p(p[0], p[1]));
              h.ink(1.3); pnlLoops(h, [frame], tones && pnlTone(h, 1, 0.75));
              const spandrel = [{ line: [-D.foot, 0, -D.X, 0] }, { line: [-D.X, 0, -D.X, D.T] }, { line: [-D.X, D.T, D.X, D.T] }, { line: [D.X, D.T, D.X, 0] }, { line: [D.X, 0, D.foot, 0] }].concat(arxTurnBack(D.outer));
              h.ink(1); arxDraw(h, M, spandrel, { close: true, fill: tones && pnlTone(h, 2, 0.45), stroke: false });
              if (P.spand === 'design' && cap) { const pts = arxPts(spandrel, 2).map(p => M.p(p[0], p[1])); lay([pts], boxOf(pts)); }
              h.ink(1); arxDraw(h, M, spandrel, { close: true });
              const spot = P.spand === 'roundel' ? roundel(D) : null;
              if (spot) [-1, 1].forEach(side => {
                const o = M.p(side * spot[0], spot[1]), r = spot[2] * k, petal = [];
                h.ink(1.1); pnlLoops(h, [pnlRing(o[0], o[1], r)], tones && pnlTone(h, 0, 0.75)); pnlLoops(h, [pnlRing(o[0], o[1], r * 0.86)], tones && PNL_PAPER);
                // six petals, each between two arcs of the radius of their own circle
                for (let i = 0; i < 6; i++) { const q = r * 0.78, ang = i * Math.PI / 3 + Math.PI / 6, pts = [], c1 = [o[0] + q * Math.cos(ang - Math.PI / 3), o[1] + q * Math.sin(ang - Math.PI / 3)], c2 = [o[0] + q * Math.cos(ang + Math.PI / 3), o[1] + q * Math.sin(ang + Math.PI / 3)]; for (let j = 0; j <= 12; j++) { const w = ang - Math.PI / 3 + Math.PI - Math.PI / 3 * j / 12; pts.push([c1[0] + q * Math.cos(w), c1[1] + q * Math.sin(w)]); } for (let j = 1; j < 12; j++) { const w = ang + Math.PI / 3 + Math.PI + Math.PI / 3 - Math.PI / 3 * j / 12; pts.push([c2[0] + q * Math.cos(w), c2[1] + q * Math.sin(w)]); } petal.push(pts); }
                h.ink(0.9); petal.forEach((pts, i) => pnlLoops(h, [pts], tones && pnlTone(h, i % 2, 0.6)));
              });
            }
            // the opening
            if (P.fill === 'design' && cap) { arxDraw(h, M, closed, { close: true, stroke: false, fill: PNL_PAPER }); lay([place], boxOf(place)); }
            else if (tones) arxDraw(h, M, closed, { close: true, stroke: false, fill: P.fill === 'none' ? PNL_PAPER : P.fill === 'door' ? pnlTone(h, 0, 0.6) : pnlTone(h, 2, 0.3) });
            if (P.fill === 'door') doorLeaves(h, M, D, P, tones);
            if (P.fill === 'diamond' || P.fill === 'bars') {
              const w = D.S * P.mesh / 100, list = [], tall = D.high, far = D.S + tall, n = Math.ceil(far / w) + 1; h.c.save(); pnlClip(h, [place]); h.ink(0.9);
              const add = (x0, y0, x1, y1) => { const p = M.p(x0, y0), q = M.p(x1, y1); list.push([p[0], p[1], q[0], q[1]]); };
              // panes of whole number across the opening
              const across = Math.max(1, Math.round(D.S / w)), pane = D.S / across, lean = pane * 0.7;
              if (P.fill === 'bars') { for (let i = -2 * across; i <= 2 * across; i++) { const x = -D.a + i * pane; if (Math.abs(x) < D.S && Math.abs(Math.abs(x) - D.a) > 1e-6) add(x, -D.legs, x, D.half.rise); } for (let y = -D.legs + pane; y < D.half.rise; y += pane) add(-D.S, y, D.S, y); }
              else for (let i = -2 * n; i <= 2 * n; i++) { const x = -D.a + i * pane, run = tall / (2 * lean) * pane; add(x, -D.legs, x + run, D.half.rise); add(x, -D.legs, x - run, D.half.rise); }
              h.lines(list); h.c.restore();
            }
            // mouldings, from the outside to the inside
            const bands = D.rings.length;
            for (let i = bands - 1; i > 0; i--) {
              const out = D.at(D.rings[i]), ins = D.at(D.rings[i - 1]), stone = D.V > 0 && i === P.mould + 1;
              if (stone) continue;
              h.ink(i === bands - 1 ? 1.4 : 0.9); arxDraw(h, M, out.concat(arxTurnBack(ins)), { close: true, fill: tones && pnlTone(h, i % 2 ? 1 : 0, i % 2 ? 0.8 : 0.35) });
            }
            // the stones
            if (D.V > 0) {
              const ins = D.arcs(D.inside), out = D.arcs(D.inside + D.V), list = arxStones(ins, out, P.stones, D.half.foils), mid = (list.length - 1) / 2;
              h.ink(1.1);
              list.forEach((seg, i) => arxDraw(h, M, seg, { close: true, fill: tones && (P.two && Math.round(Math.abs(i - mid) + (mid % 1 ? 0.5 : 0)) % 2 === 0 ? pnlTone(h, 0, 0.7) : pnlTone(h, 1, 0.4)) }));
              if (!D.cols) {
                // the ring goes down to the ground: blocks, or one long stone on each side
                const x0 = D.a + D.inside, x1 = x0 + D.V, n = P.sides === 'stones' ? Math.max(1, Math.round(D.legs / (D.V * 1.15))) : 1;
                // below the springing line the parallel arcs of some arches still run on a little, down to the straight side
                const tail = d => { const all = D.at(d), arc = all[all.length - 2], from = arxP(D.arcs(d).slice(-1)[0], 1), rest = arxPts([arc], 1).filter(p => p[1] < Math.min(from[1], 0) - 1e-9 && p[0] > 0); return [from].concat(arc.a0 === undefined ? [] : rest); };
                const near = tail(D.inside), far = tail(D.inside + D.V), dark = i => P.two && P.sides === 'stones' && (i + (list.length % 4 === 1 || list.length % 4 === 2 ? 1 : 0)) % 2 === 0;
                [-1, 1].forEach(side => { for (let i = 0; i < n; i++) {
                  const y0 = -D.legs * i / n, y1 = -D.legs * (i + 1) / n, pts = i ? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] : far.filter(p => p[1] > y1).concat([[x1, y1], [x0, y1]], near.filter(p => p[1] > y1).reverse());
                  h.ink(1.1); pnlLoops(h, [pts.map(p => M.p(side * p[0], p[1]))], tones && (dark(i) ? pnlTone(h, 0, 0.7) : pnlTone(h, 1, 0.4)));
                } });
              }
            }
            h.ink(1.6); arxDraw(h, M, closed, { close: true });
            if (D.cols) { h.ink(1.2); [-1, 1].forEach(side => column(h, M, D, side, P, st, tones)); }
            if (P.marks) { setting(M); compass(M, true); }
          });
          // ground and steps
          const M0 = { p: (x, y) => [x * k, (my - y) * k] }; h.ink(1.3);
          for (let i = 0; i < P.stairs; i++) { const w = bays * D.wide / 2 + (i + 1) * D.stairW, y = -D.legs - i * D.stairH, a0 = M0.p(-w, y), a1 = M0.p(w, y - D.stairH); pnlLoops(h, [pnlRect(a0[0], a0[1], a1[0], a1[1])], tones && pnlTone(h, 1, 0.25 + 0.1 * (i % 2))); }
          if (!P.stairs) { const p = M0.p(-bays * D.wide / 2, -D.legs), q = M0.p(bays * D.wide / 2, -D.legs); h.line(p[0], p[1], q[0], q[1]); }
          if (missing) return 'The chosen pattern could not be drawn here.';
          return D.centres.length === 1 ? `The opening is ${cm(D.S)} cm wide and ${cm(D.high)} cm high; one compass point, radius ${cm(rmax)} cm.` : `The opening is ${cm(D.S)} cm wide and ${cm(D.high)} cm high; ${D.centres.length} compass points, the largest radius ${cm(rmax)} cm.`;
        }
      });
    }
