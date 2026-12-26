    /**
     * ============================================================================
     * V11 3D PRINT, THE SHEETS THAT ARE FOLDED: boxes with lids, the litre cube, blocks, sundial, room, drum, stage (this file and v11-ui-print3d-6models.js)
     *
     * Each is built from its measures, not from the drawn net. The inside of a box keeps the measure of the paper box, the walls lie outside it.
     * All of them are made by one function, for bodies whose walls stand upright, on any ground plan and with flat or sloping tops:
     *
     *   p3bBuild(shapes, names, tol) -> { bodies: [{ mesh }], single, W, D, H, volume } or null when it does not close
     *     shapes  in the order in which they are laid down, each changes what is there: { rings, fill }
     *       rings   outlines [[x, y] ...] to the left, holes to the right (p3bHole); they may overlap. x to the right, y to the back, in mm
     *       fill    was => list: what stands on this place, as parts from bottom to top [low, high, no. of the body]. low and high: mm, or a plane [a, b, c] = a x + b y + c
     *     The ground plan becomes one net; every face of it has one such list. Caps at every end of a part, walls where two neighbours differ. All walls of
     *     one corner use the same heights there, so every edge belongs to two triangles.
     *   Names that start with p3b belong to these two files. P3D_SHEETS: see v11-ui-print3d-0real.js
     * ============================================================================
     */
    const p3bAt = (h, x, y) => (typeof h === 'number' ? h : h[0] * x + h[1] * y + h[2]);
    const p3bLift = (h, d) => (typeof h === 'number' ? h + d : [h[0], h[1], h[2] + d]);
    const p3bHole = ring => ring.slice().reverse();
    // A rectangle, with round corners when r > 0
    function p3bRect(x0, y0, w, h, r, tol) {
      const x1 = x0 + w, y1 = y0 + h, far = Math.min(r || 0, w / 2, h / 2); if (!(far > 0.01)) return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      const n = Math.max(2, Math.ceil(Math.PI / 2 / Math.min(0.6, 2 * Math.acos(Math.max(0.5, 1 - tol / far))))), out = [];
      [[x1 - far, y0 + far, -1], [x1 - far, y1 - far, 0], [x0 + far, y1 - far, 1], [x0 + far, y0 + far, 2]].forEach(([cx, cy, quarter]) => { for (let i = 0; i <= n; i++) { const a = (quarter + i / n) * Math.PI / 2; out.push([cx + far * Math.cos(a), cy + far * Math.sin(a)]); } });
      return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; });
    }
    // Part of a ring between two angles (radians)
    function p3bSector(cx, cy, r0, r1, a0, a1, tol) {
      const n = Math.max(1, Math.ceil((a1 - a0) / (2 * Math.acos(Math.max(0.5, 1 - tol / r1))))), arc = r => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
      return arc(r1).concat(arc(r0).reverse());
    }
    const p3bMove = (rings, x, y) => rings.map(ring => ring.map(p => [p[0] + x, p[1] + y]));
    // A line of width w with round ends along these points
    function p3bStroke(line, w, tol) {
      const list = line.filter((p, i) => !i || Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) > 1e-3); if (list.length < 2) return [p3dCircle(line[0][0], line[0][1], w / 2, tol)];
      const shut = Math.hypot(list[0][0] - list[list.length - 1][0], list[0][1] - list[list.length - 1][1]) < 1e-3;
      if (shut) { const ring = list.slice(0, -1), turn = mkArea(ring) > 0 ? ring : ring.slice().reverse(), side = d => turn.map((p, i) => { const a = turn[(i + turn.length - 1) % turn.length], b = turn[(i + 1) % turn.length], ux = b[0] - a[0], uy = b[1] - a[1], len = Math.hypot(ux, uy) || 1; return [p[0] + uy / len * d, p[1] - ux / len * d]; }); return [side(w / 2), p3bHole(side(-w / 2))]; }
      return [p3dShift(list.concat(list.slice(1, -1).reverse()), w / 2, tol).pts.reverse()];
    }

    /* Parts on one place. was: [[low, high, body] ...] from bottom to top; x, y: a place inside, to compare planes */
    const p3bFill = (...parts) => () => parts;
    // Takes away what lies between two heights
    const p3bCut = (low, high) => (was, x, y) => was.flatMap(([a, b, no]) => {
      const lo = p3bAt(low, x, y), hi = p3bAt(high, x, y), one = p3bAt(a, x, y), two = p3bAt(b, x, y); if (hi <= one || lo >= two) return [[a, b, no]];
      return [...(lo > one ? [[a, low, no]] : []), ...(hi < two ? [[high, b, no]] : [])];
    });
    // Sinks the top by d; with a body, what was taken away becomes a part of that one
    const p3bSink = (d, no) => was => { if (!was.length) return was; const last = was[was.length - 1], cut = p3bLift(last[1], -d); return was.slice(0, -1).concat([[last[0], cut, last[2]]], no == null ? [] : [[cut, last[1], no]]); };
    // The same from below, on the side that lies on the bed
    const p3bSinkLow = (d, no) => was => (was.length ? [...(no == null ? [] : [[was[0][0], d, no]]), [d, was[0][1], was[0][2]], ...was.slice(1)] : was);

    function p3bBuild(shapes, names, tol) {
      const U = P3D_UNIT, segs = []; shapes.forEach(one => { one.rings = one.rings.filter(ring => ring.length > 2); one.box = mkBox(one.rings); one.rings.forEach(ring => ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; segs.push(p[0], p[1], q[0], q[1]); })); });
      const net = mkNet(segs, Math.max(0.0015, Math.min(0.006, tol * 0.3)), null, null, 2 * MK_MAX_EDGES); if (net.tooMany) return null;
      const nE = net.A.length, X = net.X.map(v => Math.round(v * U)), Y = net.Y.map(v => Math.round(v * U)), from = h => (h & 1 ? net.B[h >> 1] : net.A[h >> 1]), first = mkTrace(net, null), inner = new Map(), classes = [[]], byKey = new Map([['[]', 0]]);
      first.loops.forEach(lp => { if (lp.area <= 0 && lp.up >= 0) { if (!inner.has(lp.up)) inner.set(lp.up, []); inner.get(lp.up).push(lp); } });
      const points = lp => lp.hs.map(h => [net.X[from(h)], net.Y[from(h)]]);
      const kind = first.loops.map((lp, i) => {
        if (lp.area <= 0) return 0; const [x, y] = mkBiggest([lp, ...(inner.get(i) || [])].map(points)).p; let list = [];
        shapes.forEach(one => { const b = one.box; if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && mkWind(one.rings, x, y) > 0) list = one.fill(list, x, y); });
        list = list.filter(part => p3bAt(part[1], x, y) - p3bAt(part[0], x, y) > 5e-4); const key = JSON.stringify(list); if (!byKey.has(key)) { byKey.set(key, classes.length); classes.push(list); } return byKey.get(key);
      });
      first.loops.forEach((lp, i) => { if (lp.area <= 0) { let up = lp.up; kind[i] = up < 0 ? 0 : kind[up]; } });
      // only the borders between places that differ
      const A = [], B = [], sides = []; for (let e = 0; e < nE; e++) { const a = kind[first.loopOf[2 * e]], b = kind[first.loopOf[2 * e + 1]]; if (a !== b) { A.push(net.A[e]); B.push(net.B[e]); sides.push(a, b); } }
      p3bPart(X, Y, A, B, sides, classes, names.length);
      const org = h => (h & 1 ? B[h >> 1] : A[h >> 1]), side = h => sides[h];
      const last = mkTrace({ X, Y, A, B }, null), near = new Map(); A.forEach((a, e) => [a, B[e]].forEach((v, i) => { if (!near.has(v)) near.set(v, []); near.get(v).push(i ? a : B[e]); }));
      // a corner on a straight border is none
      const drop = new Uint8Array(X.length); near.forEach((list, v) => { if (list.length !== 2) return; const [p, q] = list; if ((X[v] - X[p]) * (Y[q] - Y[v]) === (Y[v] - Y[p]) * (X[q] - X[v]) && (X[v] - X[p]) * (X[q] - X[v]) + (Y[v] - Y[p]) * (Y[q] - Y[v]) > 0) drop[v] = 1; });
      const loops = last.loops.map(lp => ({ no: side(lp.hs[0]), hs: lp.hs, up: lp.up, area: lp.area, ids: lp.hs.map(org).filter(v => !drop[v]) }));
      // each face with its holes
      const faces = []; loops.forEach((lp, i) => { if (lp.area > 0) faces[i] = { no: lp.no, rings: [lp.ids] }; }); loops.forEach(lp => { if (lp.area <= 0 && lp.up >= 0 && faces[lp.up]) faces[lp.up].rings.push(lp.ids); });
      const caps = faces.filter(one => one && classes[one.no].length).map(one => ({ no: one.no, tri: p3dFill(X, Y, one.rings) })); if (caps.some(one => !one.tri)) return null;
      // the straight pieces between faces, seen from the left
      const edges = []; loops.forEach(lp => { const list = []; let from = -1; lp.hs.forEach((h, i) => { if (!drop[org(h)]) { if (from < 0) from = i; list.push(i); } }); list.forEach((at, i) => { const h = lp.hs[at], v = org(h), w = org(lp.hs[list[(i + 1) % list.length]]), other = side(h ^ 1); if (v < w) edges.push([v, w, lp.no, other]); }); });
      // Heights at one corner that differ by less than 0.015 mm are the same one: planes that meet there are off by a hair, as x and y are rounded
      const raw = (h, v) => Math.round(p3bAt(h, X[v] / U, Y[v] / U) * U), same = new Map(), about = new Map(), hear = (v, no) => { if (!about.has(v)) about.set(v, new Set()); about.get(v).add(no); }; edges.forEach(([v, w, a, b]) => [v, w].forEach(p => { hear(p, a); hear(p, b); }));
      about.forEach((set, v) => { const all = []; set.forEach(no => classes[no].forEach(part => [part[0], part[1]].forEach(h => all.push([raw(h, v), typeof h === 'number' ? 0 : 1])))); all.sort((p, q) => p[0] - q[0]); const to = new Map(); for (let i = 0; i < all.length;) { let j = i + 1; while (j < all.length && all[j][0] - all[j - 1][0] < 15) j++; const group = all.slice(i, j), rep = (group.find(one => !one[1]) || group[0])[0]; group.forEach(one => to.set(one[0], rep)); i = j; } same.set(v, to); });
      const height = (h, v) => { const z = raw(h, v), to = same.get(v); return to && to.has(z) ? to.get(z) : z; };
      // mine: which bodies count; parts that touch become one
      const make = mine => {
        const sets = classes.map(list => { const out = []; list.forEach(([a, b, no]) => { if (mine >= 0 && (no || 0) !== mine) return; const was = out[out.length - 1]; if (was && JSON.stringify(was[1]) === JSON.stringify(a)) was[1] = b; else out.push([a, b]); }); return out; });
        const pts = [], tri = [], seen = new Map(), marks = new Map(), at = (v, z) => { const key = v + ' ' + z; if (!seen.has(key)) { seen.set(key, pts.length / 3); pts.push(X[v], Y[v], z); } return seen.get(key); };
        const note = (v, no) => { if (!marks.has(v)) marks.set(v, new Set()); sets[no].forEach(([a, b]) => { marks.get(v).add(height(a, v)); marks.get(v).add(height(b, v)); }); };
        edges.forEach(([v, w, a, b]) => [v, w].forEach(p => { note(p, a); note(p, b); }));
        caps.forEach(({ no, tri: list }) => sets[no].forEach(([a, b]) => { for (let i = 0; i < list.length; i += 3) { const [p, q, r] = [list[i], list[i + 1], list[i + 2]]; tri.push(at(p, height(b, p)), at(q, height(b, q)), at(r, height(b, r)), at(p, height(a, p)), at(r, height(a, r)), at(q, height(a, q))); } }));
        for (const [v, w, a, b] of edges) {      // a stands to the left of the way from v to w
          const ends = []; [a, b].forEach(no => sets[no].forEach(part => part.forEach(h => ends.push([height(h, v), height(h, w)])))); ends.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
          const full = (no, p, q) => sets[no].some(([lo, hi]) => height(lo, v) <= p[0] && height(lo, w) <= p[1] && height(hi, v) >= q[0] && height(hi, w) >= q[1]);
          for (let i = 1; i < ends.length; i++) {
            const p = ends[i - 1], q = ends[i]; if (p[0] === q[0] && p[1] === q[1]) continue; if (q[0] < p[0] || q[1] < p[1]) return null;      // two tops that cross on a border
            const one = full(a, p, q), two = full(b, p, q); if (one === two) continue;
            const L = [...marks.get(v)].filter(z => z >= p[0] && z <= q[0]).sort((s, t) => s - t), R = [...marks.get(w)].filter(z => z >= p[1] && z <= q[1]).sort((s, t) => s - t), put = (s, t, u) => (one ? tri.push(s, t, u) : tri.push(s, u, t));
            let l = 0, r = 0; while (l < L.length - 1 || r < R.length - 1) { if (r >= R.length - 1 || (l < L.length - 1 && L[l + 1] - L[0] < R[r + 1] - R[0])) { put(at(v, L[l]), at(w, R[r]), at(v, L[l + 1])); l++; } else { put(at(v, L[l]), at(w, R[r]), at(w, R[r + 1])); r++; } }
          }
        }
        return pts.length ? { pts, tri } : { none: true };
      };
      const single = make(-1), list = names.map((_, i) => (names.length > 1 ? make(i) : single)); if (!single || single.none || list.some(one => !one)) return null;
      const lo = [Infinity, Infinity, Infinity]; for (let i = 0; i < single.pts.length; i++) lo[i % 3] = Math.min(lo[i % 3], single.pts[i]);
      new Set([single, ...list]).forEach(one => { if (!one.none) for (let i = 0; i < one.pts.length; i++) one.pts[i] -= lo[i % 3]; });
      const bodies = list.map((mesh, i) => ({ name: names[i][0], col: names[i][1], mesh })).filter(one => !one.mesh.none); if ([single, ...bodies.map(one => one.mesh)].some(one => !p3dClosed(one.pts, one.tri) || !p3bOnce(one))) return null;
      const facts = p3dFacts(single); return { W: facts.W, D: facts.D, H: facts.H, volume: facts.volume, bodies, single, shift: lo.map(v => v / U) };
    }
    // Every edge once each way, however the triangles are ordered
    function p3bOnce({ pts, tri }) { const V = pts.length / 3, seen = new Set(); for (let i = 0; i < tri.length; i += 3) for (let j = 0; j < 3; j++) { const key = tri[i + j] * V + tri[i + (j + 1) % 3]; if (seen.has(key)) return false; seen.add(key); } return true; }
    /**
     * Where two bodies, or two hollows, touch at one corner of the plan, the upright edge there would belong to four walls. One of the hollows gets a corner of its own, a few
     * thousandths of a mm away, and a new short border between the two corners. A, B, sides: the borders and the class on their left and right; changed in place
     */
    function p3bPart(X, Y, A, B, sides, classes, count) {
      const at = new Map(); A.forEach((a, e) => [[a, 2 * e], [B[e], 2 * e + 1]].forEach(([v, h]) => { if (!at.has(v)) at.set(v, []); at.get(v).push(h); })); const todo = [...at].filter(one => one[1].length > 3).map(one => one[0]); let left = 4 * todo.length + 20;
      const end = h => (h & 1 ? A[h >> 1] : B[h >> 1]);
      while (todo.length && left-- > 0) {
        const v = todo.pop(), fan = at.get(v).map(h => ({ h, way: Math.atan2(Y[end(h)] - Y[v], X[end(h)] - X[v]) })).sort((p, q) => p.way - q.way), n = fan.length; if (n < 4) continue;
        const x = X[v] / P3D_UNIT, y = Y[v] / P3D_UNIT, set = fan.map(one => classes[sides[one.h]].map(([a, b, no]) => [p3bAt(a, x, y), p3bAt(b, x, y), no || 0])), marks = [...new Set(set.flatMap(list => list.flatMap(part => [part[0], part[1]])))].sort((p, q) => p - q); let run = null;      // sector i lies to the left of border i
        for (let mine = count > 1 ? -1 : 0; mine < count && !run; mine++) for (let i = 1; i < marks.length && !run; i++) {
          if (marks[i] - marks[i - 1] < 0.02) continue; const z = (marks[i] + marks[i - 1]) / 2, full = set.map(list => list.some(([a, b, no]) => a < z && b > z && (count === 1 || mine < 0 || no === mine))), turns = full.map((_, j) => j).filter(j => full[j] !== full[(j + n - 1) % n]); if (turns.length < 4) continue;
          const from = turns.find(j => !full[j]), to = turns[(turns.indexOf(from) + 1) % turns.length]; run = [from, (to - from + n) % n];
        }
        if (!run) continue;
        const mine = Array.from({ length: run[1] + 1 }, (_, i) => fan[(run[0] + i) % n]); let wide = mine[mine.length - 1].way - mine[0].way; if (wide <= 0) wide += TAU; const mid = mine[0].way + wide / 2, w = X.length, e = A.length, before = fan[(run[0] + n - 1) % n].h, after = mine[mine.length - 1].h;
        X.push(X[v] + Math.round(6 * Math.cos(mid))); Y.push(Y[v] + Math.round(6 * Math.sin(mid))); mine.forEach(one => { if (one.h & 1) B[one.h >> 1] = w; else A[one.h >> 1] = w; });
        A.push(v); B.push(w); sides.push(sides[after], sides[before]); at.set(w, mine.map(one => one.h).concat([2 * e + 1])); at.set(v, fan.map(one => one.h).filter(h => !mine.some(one => one.h === h)).concat([2 * e])); todo.push(v, w);
      }
    }
    // A body that is turned round an upright axis: line [[r, z] ...] from the axis below to the axis above; the first and last r are 0
    function p3bTurned(line, cx, cy, tol) {
      const U = P3D_UNIT, big = Math.max(...line.map(p => p[0])), n = Math.max(12, Math.ceil(TAU / (2 * Math.acos(Math.max(0.5, 1 - tol / big))))), pts = [], tri = [], rows = line.map(([r, z]) => { const from = pts.length / 3, many = r > 0 ? n : 1; for (let i = 0; i < many; i++) pts.push(Math.round((cx + r * Math.cos(TAU * i / n)) * U), Math.round((cy + r * Math.sin(TAU * i / n)) * U), Math.round(z * U)); return [from, many]; });
      rows.slice(1).forEach(([two, manyTwo], k) => { const [one, manyOne] = rows[k]; for (let i = 0; i < n; i++) { const a = one + i % manyOne, b = one + (i + 1) % manyOne, c = two + (i + 1) % manyTwo, d = two + i % manyTwo; if (manyOne > 1) tri.push(a, b, c); if (manyTwo > 1) tri.push(a, c, d); } });
      return { pts, tri };
    }
    // Several meshes that do not touch as one
    function p3bJoin(list) { const pts = [], tri = []; list.forEach(one => { const from = pts.length / 3; one.pts.forEach(v => pts.push(v)); one.tri.forEach(v => tri.push(from + v)); }); return { pts, tri }; }

    /* ---------------- figures as strokes, round at the ends: they print better than those of a typeface ---------------- */
    // on a field 0.6 wide and 1 high; a list of lines each: [x, y, x, y ...], or ['o', cx, cy, rx, ry, from, to] with degrees from the right, to the left round
    // i18n-skip-start
    const P3B_SIGNS = {
      0: [['o', 0.3, 0.5, 0.26, 0.45, 0, 360]], 1: [[0.12, 0.78, 0.34, 0.95, 0.34, 0.05]], 2: [['o', 0.3, 0.68, 0.24, 0.27, 165, -40], [0.484, 0.506, 0.06, 0.05, 0.56, 0.05]],
      3: [['o', 0.28, 0.72, 0.23, 0.23, 150, -90], ['o', 0.28, 0.27, 0.27, 0.22, 90, -150]], 4: [[0.44, 0.05, 0.44, 0.95, 0.04, 0.3, 0.58, 0.3]], 5: [[0.52, 0.95, 0.13, 0.95, 0.09, 0.53], ['o', 0.28, 0.33, 0.27, 0.28, 134, -150]],
      6: [['o', 0.3, 0.31, 0.25, 0.26, 0, 360], [0.05, 0.31, 0.09, 0.56, 0.22, 0.8, 0.42, 0.95]], 7: [[0.05, 0.95, 0.55, 0.95, 0.22, 0.05]], 8: [['o', 0.3, 0.735, 0.2, 0.215, 0, 360], ['o', 0.3, 0.285, 0.25, 0.235, 0, 360]], 9: [['o', 0.3, 0.69, 0.25, 0.26, 0, 360], [0.55, 0.69, 0.51, 0.44, 0.38, 0.2, 0.18, 0.05]],
      '.': [[0.3, 0.05]], ',': [[0.33, 0.09, 0.24, -0.08]], '°': [['o', 0.2, 0.8, 0.14, 0.14, 0, 360]], N: [[0.06, 0.05, 0.06, 0.95, 0.54, 0.05, 0.54, 0.95]], S: [['o', 0.3, 0.72, 0.24, 0.23, 30, 270], ['o', 0.3, 0.27, 0.25, 0.22, 90, -150]]
    };
    // i18n-skip-end
    const p3bWide = (text, high) => (String(text).length * 0.78 - 0.18) * high;
    // Rings of a text of this height with its middle at (x, y); turn: radians
    function p3bText(text, x, y, high, thick, turn, tol) {
      const co = Math.cos(turn || 0), si = Math.sin(turn || 0), wide = p3bWide(text, high), inset = thick / 2, k = high - thick, out = [];
      [...String(text)].forEach((sign, i) => (P3B_SIGNS[sign] || []).forEach(line => {
        let list; if (line[0] === 'o') { const [, cx, cy, rx, ry, from, to] = line, n = Math.max(6, Math.ceil(Math.abs(to - from) * DEG / (2 * Math.acos(Math.max(0.6, 1 - tol / (ry * high)))))); list = Array.from({ length: n + 1 }, (_, j) => { const a = (from + (to - from) * j / n) * DEG; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }); } else { list = []; for (let j = 0; j < line.length; j += 2) list.push([line[j], line[j + 1]]); }
        const own = list.map(([px, py]) => { const u = i * 0.78 * high + inset + px / 0.6 * (0.6 * high - thick) - wide / 2, v = inset + (py - 0.05) / 0.9 * k - high / 2; return [x + u * co - v * si, y + u * si + v * co]; }); if (line[0] === 'o' && Math.abs(line[6] - line[5]) === 360) own[own.length - 1] = own[0];
        out.push(...p3bStroke(own, thick, tol));
      }));
      return out;
    }

    /**
     * A flat figure on an upright wall: sunk into it, or as a part of another colour. rings: outlines on the wall [u along it, v upwards], none crossing another
     * from: the corner of the wall [x, y] at u = 0; way: its direction, into the wall is to the left of it when side is 1, to the right when -1; deep in mm
     * at(u, d): the place on the ground plan, when the wall has corners of its own. The figure is cut into columns with straight upper and lower ends
     */
    function p3bOnWall(rings, from, way, side, deep, no, at) {
      const cuts = [...new Set(rings.flatMap(ring => ring.map(p => Math.round(p[0] * 1000) / 1000)))].sort((a, b) => a - b), into = [-way[1] * side, way[0] * side], place = at || ((u, d) => [from[0] + way[0] * u + into[0] * d, from[1] + way[1] * u + into[1] * d]), out = [], lines = rings.flatMap(ring => ring.map((p, i) => { const q = ring[(i + 1) % ring.length], r = v => Math.round(v * 1000) / 1000; return p[0] < q[0] ? [r(p[0]), p[1], r(q[0]), q[1]] : [r(q[0]), q[1], r(p[0]), p[1]]; })).filter(l => l[2] > l[0]);
      for (let i = 1; i < cuts.length; i++) {
        const a = cuts[i - 1], b = cuts[i], mid = (a + b) / 2; if (b - a < 0.004) continue;
        const list = lines.filter(l => l[0] < mid && l[2] > mid).map(l => { const g = (l[3] - l[1]) / (l[2] - l[0]); return { v: l[1] + g * (mid - l[0]), plane: [g * way[0], g * way[1], l[1] - g * l[0] - g * (from[0] * way[0] + from[1] * way[1])] }; }).sort((p, q) => p.v - q.v);
        const pairs = []; for (let j = 1; j < list.length; j += 2) if (list[j].v - list[j - 1].v > 0.05) pairs.push([list[j - 1].plane, list[j].plane]); if (!pairs.length) continue;
        const ring = [place(a, 0), place(b, 0), place(b, deep), place(a, deep)]; out.push({ rings: [mkArea(ring) > 0 ? ring : p3bHole(ring)], fill: (was, x, y) => pairs.reduce((now, [lo, hi]) => { const left = p3bCut(lo, hi)(now, x, y); return no == null ? left : left.concat([[lo, hi, no]]).sort((p, q) => p3bAt(p[0], x, y) - p3bAt(q[0], x, y)); }, was) });
      }
      return out;
    }
    // Parts on the bed in rows, the deepest first: items { w, d }, they get x and y. Gives the size of it all
    function p3bShelf(items, most, gap) {
      let x = 0, y = 0, row = 0, wide = 0; items.slice().sort((p, q) => q.d - p.d || q.w - p.w).forEach(one => { if (x > 0 && x + one.w > most) { x = 0; y += row + gap; row = 0; } one.x = x; one.y = y; x += one.w + gap; row = Math.max(row, one.d); wide = Math.max(wide, x - gap); }); return { w: wide, d: y + row };
    }

    /* ---------------- shared by all entries ---------------- */
    const P3B_COL = '#c9a25c', P3B_COL2 = '#5b7f9b', P3B_FAIL = { none: 'This size did not give a closed body. A slightly different size or wall often helps.' };
    // Settings that several entries have
    const p3bWallSet = (def, tip) => ({ k: 'bx_wall', label: 'Thickness of the walls (mm)', t: 'range', def, min: 0.4, max: 6, step: 0.1, tip: tip || 'The walls lie outside the size of the paper box, so the inside keeps its measure. 1.6 mm is four lines of a usual nozzle.' });
    const p3bFloorSet = def => ({ k: 'bx_floor', label: 'Thickness of the bottom (mm)', t: 'range', def, min: 0.4, max: 6, step: 0.1, adv: true, tip: 'How thick the bottom is, and the top of the lid.' });
    const p3bPlaySet = on => ({ k: 'bx_play', label: 'Play between parts (mm)', t: 'range', def: 0.3, min: 0, max: 1, step: 0.05, on, tip: 'The gap on each side between parts that fit together. 0.3 mm suits most printers. Less is tighter, more is looser.' });
    // Not under the thinnest wall, with a word about it
    const p3bLeast = (V, notes) => v => { if (v >= V.thin - 1e-9) return v; notes.push(`Walls made ${p3dMm(V.thin)} mm thick, your thinnest wall.`); return V.thin; };
    // The finished answer. parts: for loose bodies, to which part each belongs, by its name
    const p3bDone = (made, more, parts) => { if (!made) return P3B_FAIL; if (parts) made.bodies.forEach(one => { one.part = parts[one.name]; }); more.info.shift = made.shift; return Object.assign(made, more); };
    const p3bPartSet = { k: 'bx_part', label: 'Which part', t: 'sel', def: 'all', opts: [['all', 'Box and lid together'], ['box', 'Only the box'], ['lid', 'Only the lid']], on: V => V.kind !== 'open', tip: 'For a box so large that it does not fit on the bed together with its lid.' };
    const P3B_NOFIT = { text: 'The box and its lid do not fit on a bed of 220 mm together. Print them one after the other: choose the part in the settings.', kind: 'warn' };
    // What is left when only one part is wanted, and a word when both together are too large
    function p3bOnly(got, V, lid, notes) {
      if (!lid) return got.shapes; const want = V.bx_part || 'all', { box, size, lid: lidAt, lidSize } = got.at, most = Math.max(Math.max(box[0] + size[0], lidAt[0] + lidSize[0]) - Math.min(box[0], lidAt[0]), Math.max(box[1] + size[1], lidAt[1] + lidSize[1]) - Math.min(box[1], lidAt[1]));
      if (want === 'all') { if (most > 220 && Math.max(size[0], size[1], lidSize[0], lidSize[1]) <= 220) notes.push(P3B_NOFIT); return got.shapes; }
      return got.shapes.filter(one => !!one.lid === (want === 'lid'));
    }

    /**
     * A box and its lid as shapes. inner: { w, d, h } the inside of the box in mm. opt: { wall, floor, play, round (inside corners), lid: '' | 'over' | 'in', lidHigh: how far an outer lid reaches down inside, notch }
     * The box stands open, the lid lies on its top beside it (behind it when that suits a square bed better). -> { shapes, at: { box, lid }, sizes }
     */
    function p3bBox(inner, opt, tol) {
      const { wall, floor, play, round, lid } = opt, shapes = [], W = inner.w + 2 * wall, D = inner.d + 2 * wall, H = inner.h + floor, tall = lid === 'in' ? H + floor : H, step = Math.max(wall, 1.2), at = { box: [0, 0], size: [W, D, tall] };
      const wide = (grow, high, x, y, rad) => ({ rings: [p3bRect(x - grow, y - grow, inner.w + 2 * grow, inner.d + 2 * grow, rad == null ? round + grow : rad, tol)], fill: high });
      const upon = (x, y) => shapes.push(wide(wall, p3bFill([0, tall, 0]), x, y), wide(0, p3bFill([0, floor, 0]), x, y));
      if (lid === 'in') {      // a step on the inside of the wall carries the lid: the wall is thicker there
        const out = wall + step; shapes.push(wide(out, p3bFill([0, tall, 0]), 0, 0), wide(step, p3bFill([0, H, 0]), 0, 0), wide(0, p3bFill([0, floor, 0]), 0, 0)); at.size = [inner.w + 2 * out, inner.d + 2 * out, tall]; at.box = [-out, -out];
      } else { upon(0, 0); at.box = [-wall, -wall]; }
      if (!lid) return { shapes, at }; const first = shapes.length;
      const lidIn = lid === 'over' ? [W + 2 * play, D + 2 * play] : [inner.w + 2 * step - 2 * play, inner.d + 2 * step - 2 * play], lidOut = lid === 'over' ? [lidIn[0] + 2 * wall, lidIn[1] + 2 * wall] : lidIn, gap = 5;
      const beside = Math.max(at.size[0] + gap + lidOut[0], Math.max(at.size[1], lidOut[1])), behind = Math.max(at.size[1] + gap + lidOut[1], Math.max(at.size[0], lidOut[0])), right = beside <= behind;
      const x = right ? at.box[0] + at.size[0] + gap : at.box[0] + (at.size[0] - lidOut[0]) / 2, y = right ? at.box[1] + (at.size[1] - lidOut[1]) / 2 : at.box[1] + at.size[1] + gap, high = lid === 'over' ? floor + opt.lidHigh : floor;
      const outer = lid === 'over' ? round + wall + play + wall : Math.max(0, round + step - play); shapes.push({ rings: [p3bRect(x, y, lidOut[0], lidOut[1], outer, tol)], fill: p3bFill([0, high, 1]) });
      if (lid === 'over') {
        if (opt.notch) { const across = Math.min(26, lidOut[0] * 0.45), deep = Math.min(opt.lidHigh * 0.5, 12); shapes.push({ rings: [p3bRect(x + (lidOut[0] - across) / 2, y - 1, across, lidOut[1] + 2)], fill: was => was.map(([a, b, no]) => [a, no === 1 ? Math.max(floor, high - deep) : b, no]) }); }
        shapes.push({ rings: [p3bRect(x + wall, y + wall, lidIn[0], lidIn[1], round + wall + play, tol)], fill: p3bFill([0, floor, 1]) });
      } else shapes.push({ rings: [p3dCircle(x + lidOut[0] / 2, y + lidOut[1] - Math.min(12, lidOut[1] / 4), Math.min(9, lidOut[1] / 6, lidOut[0] / 4), tol)], fill: p3bFill() });      // a hole for a finger
      at.lid = [x, y]; at.lidSize = [lidOut[0], lidOut[1], high]; at.lidIn = lidIn; shapes.slice(first).forEach(one => { one.lid = true; }); return { shapes, at };
    }
    const p3bBoxNotes = (lid, play) => {
      const notes = [lid ? 'Prints without supports: the box stands open, the lid lies on its top.' : 'Prints without supports: it stands on its bottom, open at the top.'];
      if (lid) notes.push(s => `The lid has ${p3dMm(play * Math.min(s.x, s.y))} mm of play on each side.`); return notes;
    };

    /* ======================== 280: box nets ======================== */
    P3D_SHEETS['box-nets'] = {
      size: 'Width inside (mm)', wide: P => +P.boxW || 60, keep: true, span: [10, 300], loose: true,
      kinds: [['sheet', 'As on the sheet: tuck-end box with a lid, or open tray'], ['over', 'Box with a lid that goes over it'], ['in', 'Box with a lid that lies in it'], ['open', 'Open box']],
      settings: [
        p3bWallSet(1.6), p3bPlaySet(V => V.kind !== 'open'), p3bPartSet,
        { k: 'bx_lid', label: 'How far the lid reaches down (mm)', t: 'range', def: 15, min: 3, max: 150, step: 1, on: V => V.kind === 'over' || V.kind === 'sheet', tip: 'The height of the sides of the lid inside. Never more than the box is high.' },
        { k: 'bx_round', label: 'Round corners inside (mm)', t: 'range', def: 0, min: 0, max: 20, step: 0.5, tip: '0 keeps the square corners of the paper box inside. Outside, the corners are always a little round.' },
        p3bFloorSet(1.6), { k: 'bx_notch', label: 'Gaps in the lid for your fingers', t: 'bool', def: true, adv: true, on: V => V.kind === 'over' || V.kind === 'sheet', tip: 'Two low places in the sides of the lid, so that you can hold the box when you take it off.' }
      ],
      make(P, V, width) {
        const k = width / this.wide(P), inner = { w: +P.boxW * k, d: +P.boxD * k, h: +P.boxH * k }, notes = [], least = p3bLeast(V, notes), wall = least(+V.bx_wall), floor = Math.max(V.thin, +V.bx_floor), lid = V.kind === 'open' || (V.kind === 'sheet' && P.boxKind === 'tray') ? '' : V.kind === 'in' ? 'in' : 'over', play = +V.bx_play;
        const got = p3bBox(inner, { wall, floor, play, round: Math.min(+V.bx_round, inner.w / 2 - 0.5, inner.d / 2 - 0.5), lid, lidHigh: Math.min(+V.bx_lid, inner.h), notch: V.bx_notch }, V.tol), made = p3bBuild(p3bOnly(got, V, lid, notes), [['Box', P3B_COL]].concat(lid ? [['Lid', P3B_COL2]] : []), V.tol);
        notes.unshift(s => `Inside the box: ${p3dMm(inner.w * s.x)} × ${p3dMm(inner.d * s.y)} × ${p3dMm(inner.h * s.z)} mm, as the paper box.`, ...p3bBoxNotes(lid, play));
        return p3bDone(made, { notes, loose: true, wall, info: Object.assign({ inner, wall, floor, play, way: lid }, got.at) }, { Box: 0, Lid: 1 });
      }
    };

    /* ======================== 950: gift box with a lid ======================== */
    // One tile of each pattern of the sheet, simple enough for a nozzle: [across, down, rings(line width) in tile units with y down]. Lines are strokes
    const P3B_TILES = (() => {
      const star = (cx, cy, far) => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? far * 0.7654 : far; return [cx + Math.sin(a) * r, cy - Math.cos(a) * r]; }), oval = (cx, cy, rx, ry, turn) => Array.from({ length: 20 }, (_, i) => { const a = i * TAU / 20, x = rx * Math.cos(a), y = ry * Math.sin(a); return [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)]; });
      const six = (cx, cy, far) => Array.from({ length: 6 }, (_, i) => [cx + Math.sin(i * Math.PI / 3) * far, cy - Math.cos(i * Math.PI / 3) * far]), bar = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      return {
        stripes: [10, 10, [], [[[-5, 5], [5, -5]], [[-5, 15], [15, -5]], [[5, 15], [15, 5]]], 3.2], dots: [12, 12, [oval(3, 3, 2.1, 2.1, 0), oval(9, 9, 2.1, 2.1, 0)], []], checks: [12, 12, [bar(0.25, 0.25, 5.75, 5.75), bar(6.25, 6.25, 11.75, 11.75)], []],
        scales: [12, 12, [], [[0, 0], [12, 0], [6, 6], [0, 12], [12, 12]].map(([cx, cy]) => Array.from({ length: 13 }, (_, i) => [cx + 6 * Math.cos(Math.PI * i / 12), cy + 6 * Math.sin(Math.PI * i / 12)])), 1],
        triangles: [12, 20.785, [[[1.2, 0.7], [10.8, 0.7], [6, 9]], [[1.2, 20.085], [6, 11.785], [10.8, 20.085]]], []], stars: [20, 20, [star(10, 10, 8.6), star(10, 10, 5).reverse()], []],
        hexagons: [15.588, 27, [[7.794, 4.5], [0, 18], [15.588, 18], [7.794, 31.5]].map(([cx, cy]) => six(cx, cy, 7.6)), []], waves: [16, 10, [], [0, 10].map(y => Array.from({ length: 33 }, (_, i) => [i / 2, y - 2 * Math.sin(i * Math.PI / 8)])), 2.2],
        flowers: [18, 18, [[4.5, 4.5], [13.5, 13.5]].flatMap(([cx, cy]) => [0, 1, 2, 3, 4].map(i => { const a = i * TAU / 5; return oval(cx + 2.5 * Math.sin(a), cy - 2.5 * Math.cos(a), 1.2, 1.7, a); })), []], bricks: [12, 12, [bar(7, 0.4, 8.2, 5.6), bar(9.8, 0.4, 11, 5.6), bar(1, 6.4, 2.2, 11.6), bar(3.8, 6.4, 5, 11.6), bar(0.4, 1, 5.6, 2.2), bar(0.4, 3.8, 5.6, 5), bar(6.4, 7, 11.6, 8.2), bar(6.4, 9.8, 11.6, 11)], []],
        confetti: [24, 24, [], [[3, 4, 20], [11, 3, -30], [19, 6, 60], [6, 12, 80], [14, 11, 10], [21, 15, -50], [3, 20, -20], [11, 20, 45], [18, 21, -75]].map(([x, y, turn]) => { const a = turn * DEG, dx = 1.3 * Math.cos(a), dy = 1.3 * Math.sin(a); return [[x - dx, y - dy], [x + dx, y + dy]]; }), 1.4],
        leaves: [14, 14, [[[1, 7], [2.6, 4.3], [5, 2.7], [8, 2.2], [11, 3], [10, 5.8], [7.6, 7.6], [4.4, 8]], oval(11, 10.8, 1.4, 1.4, 0)], []]
      };
    })();
    // The pattern of the sheet on the rectangle (x, y, w, h), cut off at its edge. The face is seen from below, as the outside of a lid that lies on its top: turned over
    function p3bPattern(P, x, y, w, h, tol, thin, size) {
      const [across, down, solid, lines, thick] = P3B_TILES[P.pattern] || P3B_TILES.dots, k = Math.max(0.7, (+P.scale || 1) * size), turn = (+P.turn || 0) * DEG, co = Math.cos(turn), si = Math.sin(turn), rings = [], half = Math.hypot(w, h) / 2 + Math.max(across, down) * k, cx = x + w / 2, cy = y + h / 2;
      const base = (P.pattern === 'stars' ? [{ r: solid }] : solid.map(r => ({ r: [r] }))).concat(lines.map(r => ({ r: [r], w: Math.max(thin, (thick || 1) * k) }))), put = (px, py, i, j) => { const u = (px + i * across - across / 2) * k, v = (py + j * down - down / 2) * k; return [cx - (u * co - v * si), cy - (u * si + v * co)]; };
      const ni = Math.ceil(half / across / k), nj = Math.ceil(half / down / k), area = p3bRect(x, y, w, h);
      for (let i = -ni; i <= ni; i++) for (let j = -nj; j <= nj; j++) base.forEach(one => {
        const list = one.r.map(ring => ring.map(([px, py]) => put(px, py, i, j))), b = mkBox(list), more = one.w || 0; if (b.x1 + more < x || b.x0 - more > x + w || b.y1 + more < y || b.y0 - more > y + h) return;
        // outlines to the left, the hole in a star to the right
        if (one.w) rings.push(...p3bStroke(list[0], one.w, tol)); else list.forEach((ring, at) => rings.push((mkArea(ring) > 0) === (at === 0) ? ring : p3bHole(ring)));
      });
      if (rings.length > 6000) return { rings: [], tooMany: true };
      return { rings: rings.length ? mkRegion([rings, [area]], (one, two) => one > 0 && two > 0, Math.min(0.004, tol)).filter(s => mkArea(s.pts) > 0.3).flatMap(s => [s.pts, ...s.holes]) : [] };
    }
    P3D_SHEETS['gift-wrap-bag'] = {
      size: 'Length inside (mm)', keep: true, span: [10, 700], loose: true,
      sizes(P) { const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, +v || lo)) * 10, two = [clamp(P.long, 2, 60), clamp(P.wide, 2, 45)].sort((a, b) => b - a), base = { w: two[0] + 4, d: two[1] + 4, h: clamp(P.high, 1, 45) + 3 }; return { base, lid: Math.max(15, Math.min(40, Math.round(base.h * 0.4))) }; },      // as boxSize of the sheet
      wide(P) { return this.sizes(P).base.w; },
      kinds: [['sunk', 'Box and lid, pattern sunk in the lid'], ['colours', 'Box and lid, pattern in a second colour'], ['plain', 'Box and lid without a pattern'], ['open', 'Box without a lid']],
      settings: [
        p3bWallSet(1.6), p3bPlaySet(V => V.kind !== 'open'), p3bPartSet,
        { k: 'bx_deep', label: 'Depth of the pattern (mm)', t: 'range', def: 0.6, min: 0.2, max: 2, step: 0.1, on: V => V.kind === 'sunk' || V.kind === 'colours', tip: 'How deep the pattern goes into the lid. In a second colour, the pattern is flush with the lid and this thick.' },
        { k: 'bx_round', label: 'Round corners inside (mm)', t: 'range', def: 0, min: 0, max: 20, step: 0.5, tip: '0 keeps the square corners of the paper box inside. Outside, the corners are always a little round.' },
        p3bFloorSet(1.6), { k: 'bx_notch', label: 'Gaps in the lid for your fingers', t: 'bool', def: true, adv: true, on: V => V.kind !== 'open', tip: 'Two low places in the sides of the lid, so that you can hold the box when you take it off.' }
      ],
      make(P, V, width) {
        const all = this.sizes(P), k = width / all.base.w, inner = { w: all.base.w * k, d: all.base.d * k, h: all.base.h * k }, notes = [], wall = p3bLeast(V, notes)(+V.bx_wall), art = V.kind === 'sunk' || V.kind === 'colours', deep = Math.max(0.2, Math.min(+V.bx_deep, 5)), floor = Math.max(V.thin + (art ? deep : 0), +V.bx_floor), play = +V.bx_play, lid = V.kind === 'open' ? '' : 'over';
        const got = p3bBox(inner, { wall, floor, play, round: Math.min(+V.bx_round, inner.w / 2 - 0.5, inner.d / 2 - 0.5), lid, lidHigh: Math.min(all.lid * k, inner.h), notch: V.bx_notch }, V.tol), names = [['Box', P3B_COL]].concat(lid ? [['Lid', P3B_COL2]] : []); let pattern = null;
        if (art) {
          const rim = Math.max(3, 2 * wall), [x, y] = got.at.lid, [w, d] = got.at.lidSize; pattern = p3bPattern(P, x + rim, y + rim, w - 2 * rim, d - 2 * rim, V.tol, Math.max(0.8, V.thin), k); if (pattern.tooMany) notes.push({ text: 'This pattern is too fine for a lid of this size, so it was left out. Choose a larger one on the sheet.', kind: 'warn' });
          if (pattern.rings.length) { const colour = V.kind === 'colours'; got.shapes.push({ rings: pattern.rings, fill: p3bSinkLow(deep, colour ? 2 : null), lid: true }); if (colour) names.push(['Pattern', '#b8443a']); }
        }
        const made = p3bBuild(p3bOnly(got, V, lid, notes), names, V.tol);
        notes.unshift(s => `Inside the box: ${p3dMm(inner.w * s.x)} × ${p3dMm(inner.d * s.y)} × ${p3dMm(inner.h * s.z)} mm, as the paper box.`, ...p3bBoxNotes(lid, play));
        if (V.kind === 'sunk') notes.push('The outside of the lid lies on the bed: the pattern shows when you turn it over.'); if (V.kind === 'colours') notes.push('The outside of the lid lies on the bed: only its first layers need the second filament.');
        notes.push('The wrapping paper and the bag stay paper.');
        return p3bDone(made, { notes, loose: true, wall, info: Object.assign({ inner, wall, floor, play, way: lid, deep, pattern }, got.at) }, { Box: 0, Lid: 1, Pattern: 1 });
      }
    };
