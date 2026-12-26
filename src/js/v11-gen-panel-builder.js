    /**
     * ============================================================================
     * V11 PANEL BUILDER (idea 35): borders whose corners match, a field, a medallion and its quarters. Names start with pbd.
     *
     * A border runs round a rectangle: four sides and four square corners as wide as the border. Each side gets a whole number of units,
     * so the units are stretched a little, never cut. How the corner is turned depends on the kind of border:
     *   cells     the unit looks the same from all four sides, so the corner is simply one more unit
     *   ribbons   (keys) one unbroken line round the whole panel, given a width at the end
     *   strands   (twist, plait, vine) threads that run at 45 degrees and are turned back by the edges, in the corners as everywhere
     * pbdBorder gives { shapes: [{ loops, tone }], lines, nx, ny, sx, sy, first }; in mm, y down.
     * ============================================================================
     */
    const PBD = {
      none: { name: 'None' },
      plain: { name: 'Plain band' },
      key: { name: 'Greek key', w: 4, h: 3, path: [[0, 0], [0, 3], [3, 3], [3, 1], [1, 1], [1, 0], [4, 0]] },
      key2: { name: 'Double Greek key', w: 6, h: 5, path: [[0, 0], [0, 5], [5, 5], [5, 1], [2, 1], [2, 3], [3, 3], [3, 2], [4, 2], [4, 4], [1, 4], [1, 0], [6, 0]] },
      twist: { name: 'Twist of two strands', rows: 1 },
      plait: { name: 'Wide plait', rows: 2 },
      vine: { name: 'Vine with leaves', rows: 1 },
      star: { name: 'Eight-pointed stars', cell: true },
      lozenge: { name: 'Lozenges', cell: true },
      petal: { name: 'Petals', cell: true },
      disc: { name: 'Discs', cell: true },
      triangle: { name: 'Triangles', cell: true }
    };
    // A closed line whose pieces all meet at right angles, d to its right hand (d < 0: left hand)
    function pbdBeside(pts, d) {
      const n = pts.length, dir = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
      return pts.map((p, i) => { const u = dir(pts[(i + n - 1) % n], p), v = dir(p, pts[(i + 1) % n]); return [p[0] + (u[1] + v[1]) * d, p[1] - (u[0] + v[0]) * d]; });
    }
    // The motifs of one square cell from -1 to 1: [loops, tone]. They look the same after a quarter turn
    const pbdCell = {
      star: () => { const out = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? Math.SQRT1_2 / Math.cos(Math.PI / 8) : 1, a = i * Math.PI / 8; out.push([r * Math.cos(a), r * Math.sin(a)]); } const eight = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; eight.push([0.42 * Math.cos(a), 0.42 * Math.sin(a)]); } return [[[out], 0], [[eight], 2]]; },
      lozenge: () => [[[[[1, 0], [0, 1], [-1, 0], [0, -1]]], 0], [[[[0.55, 0], [0, 0.55], [-0.55, 0], [0, -0.55]]], 2]],
      petal: () => {
        const arc = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i / 20); arc.push([1 + Math.cos(a), 1 + Math.sin(a)]); }
        const leaf = arc.concat(arc.slice(1, -1).reverse().map(p => [p[1], p[0]])), out = [];
        for (let q = 0; q < 4; q++) out.push([[leaf.map(p => [p, [-p[1], p[0]], [-p[0], -p[1]], [p[1], -p[0]]][q])], 0]);
        return out;
      },
      disc: () => { const inner = []; for (let i = 0; i < 48; i++) { const a = i * TAU / 48, r = 0.42 + 0.14 * Math.abs(Math.cos(4 * a)); inner.push([r * Math.cos(a), r * Math.sin(a)]); } return [[[pnlRing(0, 0, 0.8, 48)], 0], [[inner], 2], [[pnlRing(0, 0, 0.18, 20)], 1]]; },
      triangle: () => [[-1, -1, 1, -1, 0], [1, -1, 1, 1, 2], [1, 1, -1, 1, 0], [-1, 1, -1, -1, 2]].map(v => [[[[v[0], v[1]], [v[2], v[3]], [0, 0]]], v[4]])
    };

    // The threads of a plait in a ring of cells. xs, ys: the grid lines; rows: how many cells wide the ring is. Threads run through the
    // middle of every line between two cells, at 45 degrees, and are turned back where there is no cell
    function pbdStrands(xs, ys, rows, wide) {
      const nx = xs.length - 1, ny = ys.length - 1, is = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && (i < rows || j < rows || i >= nx - rows || j >= ny - rows);
      const nodes = new Map(), key = (v, i, j) => (v ? 'v' : 'h') + i + ',' + j;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (is(i, j)) { if (is(i + 1, j)) nodes.set(key(1, i, j), { v: 1, i, j, p: [xs[i + 1], (ys[j] + ys[j + 1]) / 2], used: {} }); if (is(i, j + 1)) nodes.set(key(0, i, j), { v: 0, i, j, p: [(xs[i] + xs[i + 1]) / 2, ys[j + 1]], used: {} }); }
      // from a crossing in the direction d to the next one: the curve, the crossing and the new direction
      const go = (node, d) => {
        const ci = node.v ? (d[0] > 0 ? node.i + 1 : node.i) : node.i, cj = node.v ? node.j : (d[1] > 0 ? node.j + 1 : node.j), w = xs[ci + 1] - xs[ci], h = ys[cj + 1] - ys[cj], mid = [(xs[ci] + xs[ci + 1]) / 2, (ys[cj] + ys[cj + 1]) / 2];
        let dir = d.slice(), side = node.v, walls = 0;   // side 1: the next line reached is a level one
        for (let k = 0; k < 4; k++) {
          const level = side; side = side ? 0 : 1;
          const ni = level ? ci : ci + (dir[0] > 0 ? 0 : -1), nj = level ? cj + (dir[1] > 0 ? 0 : -1) : cj, next = nodes.get(key(level ? 0 : 1, ni, nj));
          if (next) {
            const a = node.p, b = next.p, s = Math.min(w, h), pts = [], hand = (0.5 - wide / s * 0.5 - 0.1) / 0.75;
            const bez = (p0, p1, p2, p3, n) => { for (let i = pts.length ? 1 : 0; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([0, 1].map(m => u * u * u * p0[m] + 3 * u * u * t * p1[m] + 3 * u * t * t * p2[m] + t * t * t * p3[m])); } };
            if (walls === 2) {   // round a corner, in two halves
              const q = 0.27 - wide / s * 0.12, m = [mid[0] + d[0] * w * q, mid[1] + d[1] * h * q], t = node.v ? [d[0], -d[1]] : [-d[0], d[1]];
              bez(a, [a[0] + d[0] * w * 0.3, a[1] + d[1] * h * 0.3], [m[0] - t[0] * w * 0.2, m[1] - t[1] * h * 0.2], m, 8); bez(m, [m[0] + t[0] * w * 0.2, m[1] + t[1] * h * 0.2], [b[0] - dir[0] * w * 0.3, b[1] - dir[1] * h * 0.3], b, 8);
            }
            else { const k0 = walls ? hand : 0.17; bez(a, [a[0] + d[0] * s * k0, a[1] + d[1] * s * k0], [b[0] - dir[0] * s * k0, b[1] - dir[1] * s * k0], b, walls ? 10 : 5); }
            return { pts, next, dir, ci, cj, walls };
          }
          walls++; if (level) dir[1] *= -1; else dir[0] *= -1;
        }
        return null;
      };
      const strands = [], name = d => (d[0] * d[1] > 0 ? 'down' : 'up');
      nodes.forEach(first => ['up', 'down'].forEach(kind => {
        if (first.used[kind]) return;
        let node = first, d = kind === 'up' ? [1, -1] : [1, 1]; const pts = [], pass = [], cells = [];
        for (let k = 0; k < 20000; k++) {
          if (node.used[name(d)]) break;
          node.used[name(d)] = true; pass.push({ node, d, at: pts.length, over: node.v ? name(d) === 'up' : name(d) === 'down' });
          const step = go(node, d); if (!step) break;
          cells.push(step); pts.push(...step.pts.slice(0, -1)); node = step.next; d = step.dir;
        }
        strands.push({ pts, pass, cells });
      }));
      return strands;
    }
    // Threads as ribbons that go over and under: { shapes, lines }. Every visible piece is a closed shape between two crossings where it goes under
    function pbdWoven(strands, half) {
      const sides = strands.flatMap(o => { const stem = { pts: o.pts, w: o.pts.map(() => half), kids: [], closed: true }; return [1, -1].map(side => ({ pts: arbEdge(stem, side), closed: true })); });
      const cut = arbSplit(sides, sides).own, grid = new Map(), shapes = [], lines = []; let id = 0;
      strands.forEach(o => o.pass.forEach(q => { if (q.node.id == null) { q.node.id = id++; const k = Math.floor(q.node.p[0] / 4) * 4096 + Math.floor(q.node.p[1] / 4); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(q.node); } }));
      const near = p => { let best = null, far = Infinity; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) (grid.get((Math.floor(p[0] / 4) + x) * 4096 + Math.floor(p[1] / 4) + y) || []).forEach(n => { const d = Math.hypot(n.p[0] - p[0], n.p[1] - p[1]); if (d < far) { far = d; best = n; } }); return best && far < half * 2.2 ? best : null; };
      strands.forEach((o, m) => {
        const under = new Map(); o.pass.forEach(q => { if (!q.over) under.set(q.node.id, q); });
        const runs = [0, 1].map(k => {
          const parts = cut[2 * m + k], hidden = parts.map(pts => { const mid = arbMiddle(pts), n = near(mid), q = n && under.get(n.id); if (!q) return null; const over = q.d[0] * q.d[1] > 0 ? [1, -1] : [1, 1], off = Math.abs((mid[0] - n.p[0]) * over[1] - (mid[1] - n.p[1]) * over[0]) / Math.SQRT2; return off < half * 0.9 ? n.id : null; });
          const start = hidden.findIndex(v => v != null), out = new Map(); if (start < 0) return null;
          let now = null; for (let i = 0; i < parts.length; i++) { const j = (start + i) % parts.length; if (hidden[j] != null) { now = []; out.set(hidden[j], now); } else { lines.push(parts[j]); parts[j].forEach(p => { if (!now.length || Math.hypot(now[now.length - 1][0] - p[0], now[now.length - 1][1] - p[1]) > 1e-7) now.push(p); }); } }
          return out;
        });
        if (runs[0] && runs[1]) runs[0].forEach((pts, n) => { const back = runs[1].get(n); if (back && pts.length > 1 && back.length > 1) shapes.push({ loops: [pts.concat(back.slice().reverse())], tone: m % 2 ? 2 : 0, open: true }); });
        else { shapes.push({ loops: [sides[2 * m].pts, sides[2 * m + 1].pts].sort((a, b) => Math.abs(mkArea(b)) - Math.abs(mkArea(a))), tone: m % 2 ? 2 : 0 }); }
      });
      return { shapes, lines };
    }

    /**
     * A border of a kind round the rectangle with half sizes hw and hh, b wide, inwards. long: length of a unit in per cent of the usual one.
     */
    function pbdBorder(kind, hw, hh, b, long, odd) {
      const K = PBD[kind] || PBD.plain, Lx = 2 * (hw - b), Ly = 2 * (hh - b), shapes = [], lines = [], out = { shapes, lines, nx: 0, ny: 0, Lx, Ly, b, hw, hh };
      const at = (side, s, t) => (side === 0 ? [-hw + b + s, -hh + t] : side === 1 ? [hw - t, -hh + b + s] : side === 2 ? [hw - b - s, hh - t] : [-hw + t, hh - b - s]);
      let usual = b * long / 100;
      if (K.path) usual *= K.w / (K.h + 1.5);
      if (K.rows) usual /= K.rows;
      let nx = Math.max(1, Math.round(Lx / usual)), ny = Math.max(1, Math.round(Ly / usual));
      if (K.rows === 1 || (odd && K.cell)) { nx += nx % 2 ? 0 : 1; ny += ny % 2 ? 0 : 1; }   // an odd number, so that all corners are alike
      if (hw === hh) ny = nx;
      const sx = Lx / nx, sy = Ly / ny; Object.assign(out, { nx, ny, sx, sy, at });
      if (kind === 'plain' || kind === 'none') return out;
      if (K.cell) {
        const motif = pbdCell[kind](), put = (cx, cy, w, h) => motif.forEach(([loops, tone]) => shapes.push({ loops: loops.map(l => l.map(p => [cx + p[0] * w / 2, cy + p[1] * h / 2])), tone }));
        for (let i = 0; i < nx; i++) { const x = -hw + b + (i + 0.5) * sx; put(x, -hh + b / 2, sx, b); put(x, hh - b / 2, sx, b); }
        for (let i = 0; i < ny; i++) { const y = -hh + b + (i + 0.5) * sy; put(-hw + b / 2, y, b, sy); put(hw - b / 2, y, b, sy); }
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => put(x * (hw - b / 2), y * (hh - b / 2), b, b));
        return out;
      }
      if (K.path) {
        const g = b / (K.h + 1.5), p = 0.75 * g, line = [];
        for (let side = 0; side < 4; side++) {
          const n = side % 2 ? ny : nx, step = (side % 2 ? sy : sx) / K.w, len = side % 2 ? Ly : Lx;
          for (let i = 0; i < n; i++) K.path.slice(0, -1).forEach(q => line.push(at(side, (i * K.w + q[0]) * step, p + q[1] * g)));
          line.push(at(side, len, p), at(side, len + b - p, p));
        }
        // corners that lie on a straight run are not corners
        const clean = line.filter((q, i) => { const a = line[(i + line.length - 1) % line.length], c = line[(i + 1) % line.length]; return Math.abs((q[0] - a[0]) * (c[1] - q[1]) - (q[1] - a[1]) * (c[0] - q[0])) > 1e-9; });
        const loops = [pbdBeside(clean, 0.25 * g), pbdBeside(clean, -0.25 * g)].sort((a, c) => Math.abs(mkArea(c)) - Math.abs(mkArea(a)));
        shapes.push({ loops, tone: 0 });
        // a small square in the space inside each corner
        [0, 1, 2, 3].forEach(side => { const len = side % 2 ? Ly : Lx, q = 0.5 * g, lo = p + 0.25 * g + q, hi = b - q; [[lo, hi, 2], [lo + g * 0.75, hi - g * 0.75, 1]].forEach(([u, v, tone]) => { if (v - u > 0.15 * g) shapes.push({ loops: [[at(side, len + b - v, u), at(side, len + b - u, u), at(side, len + b - u, v), at(side, len + b - v, v)]], tone }); }); });
        return out;
      }
      // threads
      const m = K.rows, grid = (h, n, len) => { const list = []; for (let i = 0; i <= m; i++) list.push(-h + b * i / m); for (let i = 1; i <= n; i++) list.push(-h + b + len * i / n); for (let i = 1; i <= m; i++) list.push(h - b + b * i / m); return list; };
      const w = kind === 'vine' ? b * 0.05 : b / m * 0.17, all = pbdStrands(grid(hw, nx, Lx), grid(hh, ny, Ly), m, kind === 'vine' ? b * 0.22 : 2 * w);
      out.strands = all;
      if (kind !== 'vine') { const got = pbdWoven(all, w); shapes.push(...got.shapes); lines.push(...got.lines); return out; }
      // the vine is the thread that goes round the outside of the corners; the other one only shows where the leaves have room
      const corner = c => (c.ci === 0 || c.ci === nx + 1) && (c.cj === 0 || c.cj === ny + 1), stem = all.find(o => o.cells.some(c => corner(c) && c.walls === 2)) || all[0];
      out.strands = [stem];
      const ribbon = { pts: stem.pts, w: stem.pts.map(() => w), kids: [], closed: true }, loops = arbOutline(ribbon), space = new ArbSpace(1.6), air = b * 0.035;
      shapes.push({ loops, tone: 0 }); loops.forEach(l => space.line(l, true, 'stem', null));
      space.line(pnlRect(-hw, -hh, hw, hh), true, 'edge', null); space.line(pnlRect(-hw + b, -hh + b, hw - b, hh - b), true, 'edge', null);
      const seat = (form, p, ang, size, side, bend, tone) => { for (let L = size; L > size * 0.35; L *= 0.9) { const set = arbSet(form, p, ang, L, side, bend), fine = arbFine(set.out); if (space.clear(fine.out, air, (o, i) => o[2] === 'stem' && Math.hypot(o[0] - p[0], o[1] - p[1]) < 0.5 * L && (i < 0 || Math.hypot(fine.out[i][0] - p[0], fine.out[i][1] - p[1]) < 0.3 * L))) { shapes.push({ loops: [set.out], tone }); lines.push(...set.lines); space.line(set.out, true, 'leaf', null); return; } } };
      stem.cells.forEach((c, k) => {
        const from = stem.pass[k].at, n = c.pts.length - 1, walls = c.walls, dir = i => arbDir(stem.pts, (from + i) % stem.pts.length, true), pt = i => stem.pts[(from + i) % stem.pts.length], mid = Math.round(n / 2), a = c.pts[0], z = c.pts[n], q = c.pts[mid], bow = Math.sign((q[0] - a[0]) * (z[1] - a[1]) - (q[1] - a[1]) * (z[0] - a[0])) * -1 || 1;
        const side = -bow, edge = i => { const d = dir(i), p = pt(i); return [p[0] - d[1] * w * side, p[1] + d[0] * w * side]; };
        if (walls === 2) { const d = dir(mid), p = edge(mid), ang = Math.atan2(d[1], d[0]) + side * Math.PI / 2; seat(ARB_FORM.bud(), p, ang, b * 0.62, side, 0, 2); }
        else { const i = Math.max(1, Math.round(n * 0.12)), d = dir(i); seat(ARB_FORM.split(), edge(i), Math.atan2(d[1], d[0]) + side * 72 * DEG, b * 0.8, side, 0.75, 1); }
      });
      return out;
    }

    // Everything about a panel, worked out from the settings (also used by the test)
    function pbdPlan(P, R) {
      const k = 2 * R * 0.98 / Math.max(P.wide, P.high), W = P.wide * k / 2, H = P.high * k / 2, short = 2 * Math.min(W, H), rings = [];
      const bo = P.outer === 'none' ? 0 : short * P.outw / 100, bi = P.inner === 'none' ? 0 : short * P.inw / 100, line = short * P.fillet / 100;
      let x = W, y = H; const step = d => { x -= d; y -= d; };
      const add = (kind, b, long) => { if (!b) return; rings.push({ kind, hw: x, hh: y, b, long }); step(b); };
      add('plain', line); add(P.outer, bo, P.unit); if (bo) add('plain', line); add(P.inner, bi, P.unit); if (bi) add('plain', line);
      const F = [x, y], out = { k, W, H, short, rings, F, medal: null, corners: null, hang: [] };
      rings.forEach(r => { if (r.kind !== 'plain') r.border = pbdBorder(r.kind, r.hw, r.hh, r.b, r.long, true); });
      if (P.medal !== 'none') {
        const q = y / x, base = Math.min(x, y) * P.msize / 100, limit = 0.96; let rx = q >= 1 ? base : base * (1 + 0.6 * (1 / q - 1)), ry = q >= 1 ? base * (1 + 0.6 * (q - 1)) : base;
        if (P.mtall > 0) { rx = base; ry = rx * P.mtall / 100; } const shrink = Math.min(1, x * limit / rx, y * limit / ry); rx *= shrink; ry *= shrink;
        const make = (sx, sy) => (sy >= sx ? pnlShape(P.medal, sx, sy, 16) : pnlShape(P.medal, sy, sx, 16).map(p => [p[1], p[0]])), edge = Math.min(rx, ry) * P.medge / 100;
        const inner = l => { const got = edge > 0.01 ? makeOffset(l, edge) : []; return got.reduce((best, o) => (!best || Math.abs(mkArea(o)) > Math.abs(mkArea(best)) ? o : best), null); };
        const outline = make(rx, ry); out.medal = { rx, ry, outline, inner: inner(outline) || outline, edge };
        const half = (pts, i, sign) => { const res = []; pts.forEach((p, j) => { const n = pts[(j + 1) % pts.length], a = p[i] * sign, c = n[i] * sign; if (a >= -1e-9) res.push(p); if ((a > 1e-9 && c < -1e-9) || (a < -1e-9 && c > 1e-9)) { const t = a / (a - c), m = [p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]; m[i] = 0; res.push(m); } }); return res; };
        const quarter = (pts, sx, sy) => half(half(pts, 0, sx), 1, sy);
        if (P.csize > 0) {
          // the quarters stay clear of the medallion: smaller until they do
          let part = P.csize / 100; const gap = short * 0.015;
          for (let i = 0; i < 60; i++, part *= 0.96) {
            const q1 = make(rx * part, ry * part).map(p => [p[0] + x, p[1] + y]), grown = make(rx + gap, ry + gap), far = make(rx * part + gap, ry * part + gap).map(p => [p[0] + x, p[1] + y]);
            if (rx * part < x * 0.98 && ry * part < y * 0.98 && !q1.some(p => mkWind([grown], p[0], p[1]) !== 0) && !outline.some(p => mkWind([far], p[0], p[1]) !== 0)) break;
          }
          const o = make(rx * part, ry * part), n = inner(o) || o;
          out.corners = { part, list: [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sy]) => { const move = l => quarter(l, -sx, -sy).map(p => [p[0] + sx * x, p[1] + sy * y]); return { at: [sx * x, sy * y], outline: move(o), inner: move(n) }; }) };
        }
        if (P.hang) {
          // two small shapes over and under the medallion, or beside it when it lies down
          const up = ry >= rx, room = (up ? y - ry : x - rx), gap = room * 0.12, size = Math.min(room * 0.36, Math.max(rx, ry) * 0.24), thin = size * 0.62, c = up ? ry + gap + size : rx + gap + size;
          if (size > short * 0.018) [-1, 1].forEach(sign => {
            const l = (up ? pnlShape('ogee', thin, size) : pnlShape('ogee', thin, size).map(p => [p[1], p[0]])).map(p => (up ? [p[0], p[1] + sign * c] : [p[0] + sign * c, p[1]]));
            const free = !out.corners || out.corners.list.every(q => !l.some(p => mkWind([q.outline], p[0], p[1]) !== 0) && !q.outline.some(p => mkWind([l], p[0], p[1]) !== 0));
            if (free) out.hang.push(l);
          });
          if (out.hang.length < 2) out.hang = [];
        }
      }
      return out;
    }

    {
      const fields = [['none', 'Nothing'], ['P.islamic-periodic-4.8.8', '4.8.8']], medals = [['none', 'Nothing'], ['G.arabesque', 'Arabesque Maker']];
      PNL.lists.push(fields, medals);
      const kinds = Object.keys(PBD).map(k => [k, PBD[k].name]), cm = v => (v >= 100 ? v.toFixed(0) : v.toFixed(1).replace(/\.0$/, ''));
      const mine = (key, store) => [{ label: 'Take mine', title: 'Uses the settings you last made in that plate or generator', get set() { return { [store]: pnlTake(gxParams('panel')[key]) }; } }, { label: 'Standard', set: { [store]: '' } }];
      const plan = (P, R) => memo('panel', JSON.stringify([['wide', 'high', 'outer', 'outw', 'inner', 'inw', 'fillet', 'unit', 'medal', 'msize', 'mtall', 'medge', 'csize', 'hang'].map(k => P[k]), R]), () => pbdPlan(P, R));

      defGen({
        id: 'panel', group: 'Pattern generators', lib: 'Borders and frames', name: 'Panel Builder', subtitle: 'A whole panel: borders with corners that match, a field pattern, a medallion and its quarters',
        blurb: 'Tile panels, carpets and book covers are often built in the same way: borders all round, a field, a medallion in the middle and a quarter of it in each corner. Here every border has a whole number of units on each side, so it turns the corners without a break.',
        params: [
          gR('wide', 'Width (cm)', 60, 10, 400, 1, { tip: 'The real width of the panel. Only the proportion changes the drawing; the measurements under the drawing follow this number.' }),
          gR('high', 'Height (cm)', 90, 10, 400, 1, { tip: 'The real height of the panel.' }),
          gP('Proportion', [{ label: 'Square', set: { wide: 60, high: 60 } }, { label: '2 : 3', set: { wide: 60, high: 90 } }, { label: 'Golden, lying', set: { wide: 89, high: 55 } }, { label: 'Door, 2 : 5', set: { wide: 80, high: 200 } }], { tip: 'Sets width and height to a well-known proportion.' }),
          gS('outer', 'Outer border', 'star', kinds, { tip: 'The wide border. It has a whole number of units on every side and turns each corner without a break.' }),
          gS('inner', 'Inner border', 'twist', kinds, { tip: 'The narrower border next to the field.' }),
          gS('field', 'Field', 'P.islamic-periodic-4.8.8', fields, { tip: 'The pattern that fills the field: any plate or generator. Patterns that repeat fill it at any size.' }),
          gS('medal', 'Medallion', 'ogee', [['none', 'None']].concat(Object.keys(PNL_SHAPES).map(k => [k, PNL_SHAPES[k]])), { tip: 'The outline of the medallion in the middle. The quarters in the corners have the same outline.' }),
          gS('inside', 'In the medallion', 'G.arabesque', medals, { on: P => P.medal !== 'none', tip: 'What fills the medallion and its quarters: any plate or generator. The Arabesque Maker follows the outline by itself.' }),
          gB('colour', 'Colour', true, { tip: 'Tints borders, field and medallion. The colours come from Colours, or are four plain ones without it.' }),
          gR('outw', 'Width of the outer border (% of the short side)', 9, 2, 20, 0.5, { adv: true, on: P => P.outer !== 'none', tip: 'How wide the outer border is.' }),
          gR('inw', 'Width of the inner border (% of the short side)', 4.5, 1, 15, 0.5, { adv: true, on: P => P.inner !== 'none', tip: 'How wide the inner border is.' }),
          gR('fillet', 'Plain bands between (% of the short side)', 1, 0, 5, 0.25, { adv: true, tip: 'Narrow bands on both sides of each border. 0 leaves them out.' }),
          gR('unit', 'Length of the border units (%)', 100, 60, 200, 5, { adv: true, tip: 'Longer or shorter units along the borders. The number on each side stays whole, so the length is then adjusted a little.' }),
          gR('fsize', 'Size of the field pattern (%)', 60, 15, 300, 5, { adv: true, on: P => P.field !== 'none', tip: 'How large the field pattern is. A pattern that does not repeat starts by filling the field.' }),
          gR('fturn', 'Turn the field pattern (°)', 0, -90, 90, 1, { adv: true, on: P => P.field !== 'none', tip: 'Turns the pattern in the field. The borders stay as they are.' }),
          gR('msize', 'Size of the medallion (% of the field)', 58, 20, 96, 1, { adv: true, on: P => P.medal !== 'none', tip: 'How much of the field the medallion takes, across its narrow side.' }),
          gR('mtall', 'Height of the medallion (% of its width, 0 = as the panel)', 0, 0, 250, 5, { adv: true, on: P => P.medal !== 'none', tip: 'At 0 a tall panel gets a tall medallion and a wide panel a wide one.' }),
          gR('medge', 'Edge of the medallion (%)', 8, 0, 20, 1, { adv: true, on: P => P.medal !== 'none', tip: 'The width of the band round the medallion and its quarters.' }),
          gR('csize', 'Size of the corner quarters (% of the medallion)', 85, 0, 120, 5, { adv: true, on: P => P.medal !== 'none', tip: 'They become smaller by themselves when they would touch the medallion. 0 leaves them out.' }),
          gB('hang', 'Pendants on the medallion', true, { adv: true, on: P => P.medal !== 'none', tip: 'Small shapes at both ends of the medallion, where there is room.' }),
          gR('isize', 'Size of the pattern in the medallion (%)', 100, 20, 300, 5, { adv: true, on: P => P.medal !== 'none' && P.inside !== 'none', tip: 'At 100 it just fills the medallion.' }),
          gB('bands', 'Woven bands in plates', false, { adv: true, tip: 'Draws the plates in the field and the medallion with their woven bands.' }),
          gR('weight', 'Line thickness of the patterns (×)', 0.7, 0.2, 2, 0.1, { adv: true, tip: 'Thickness of the lines in the field and in the medallion only.' }),
          gP('Settings of the field pattern', mine('field', 'fieldSet'), { adv: true, on: P => P.field !== 'none', tip: 'Change that plate or generator on its own page first, come back here and press Take mine. A plate has to be the one you opened last.' }),
          gP('Settings of the medallion pattern', mine('inside', 'insideSet'), { adv: true, on: P => P.medal !== 'none' && P.inside !== 'none', tip: 'The same for the pattern in the medallion.' }),
          gD('fieldSet', ''), gD('insideSet', '')
        ],
        steps: [['The panel', 'Draw the panel with its middle lines and diagonals.'], ['Whole units', 'Draw the borders all round. Divide each side between its corner squares into a whole number of units.'], ['One unit and one corner', 'Draw one unit of each border and the corner next to it. Set out the medallion, and a quarter of it in each corner of the field.'], ['All round', 'Repeat the units on all four sides, and draw the bands round the medallion.'], ['Ink', 'Fill the field and the medallion with their patterns, and ink the panel.']],
        summary: P => `Panel ${P.wide} × ${P.high} cm`,
        draw(h, P, st) {
          const D = plan(P, h.R), tones = P.colour, [fx, fy] = D.F, rect = (x, y) => pnlRect(-x, -y, x, y), M = D.medal, borders = D.rings.filter(r => r.border), long = r => [r.border.sx / D.k, r.border.sy / D.k];
          const note = () => {
            if (!borders.length) return `The field is ${cm(2 * fx / D.k)} × ${cm(2 * fy / D.k)} cm.`;
            const r = borders[0], u = long(r), more = borders[1] ? long(borders[1]) : null;
            return more ? `Units on each side: ${r.border.nx} and ${r.border.ny} in the first border, ${cm(u[0])} and ${cm(u[1])} cm long; ${borders[1].border.nx} and ${borders[1].border.ny} in the second, ${cm(more[0])} and ${cm(more[1])} cm long.` : `Units on each side: ${r.border.nx} and ${r.border.ny}, ${cm(u[0])} and ${cm(u[1])} cm long, in a border ${cm(r.b / D.k)} cm wide.`;
          };
          if (st < 4) {
            h.guide(0.5, [4, 3]); h.lines([[0, -D.H, 0, D.H], [-D.W, 0, D.W, 0]]); if (st < 2) h.lines([[-D.W, -D.H, D.W, D.H], [D.W, -D.H, -D.W, D.H]]);
            h.thin(0.9); h.poly(rect(D.W, D.H), true);
            if (st === 0) { h.text(`${cm(P.wide)} cm`, 0, -D.H + 3, 3, '#8a3324'); h.text(`${cm(P.high)} cm`, -D.W + 1.5, -2.5, 3, '#8a3324', 'left'); return `The panel is ${cm(P.wide)} cm wide and ${cm(P.high)} cm high.`; }
            D.rings.forEach(r => { h.poly(rect(r.hw, r.hh), true); h.poly(rect(r.hw - r.b, r.hh - r.b), true); });
            if (st < 3) {
              h.guide(0.8, [2, 2]);
              borders.forEach(r => { const B = r.border, list = []; [0, 1, 2, 3].forEach(side => { const n = side % 2 ? B.ny : B.nx, s = side % 2 ? B.sy : B.sx; for (let i = 0; i <= n; i++) { const p = B.at(side, i * s, 0), q = B.at(side, i * s, B.b); list.push([p[0], p[1], q[0], q[1]]); } }); h.lines(list); });
            }
            if (st === 1) return note();
            // one unit and its corner, or everything
            h.colour('#1f4e8c', 1.1);
            borders.forEach(r => {
              const B = r.border, x0 = r.hw - r.b - B.sx, part = st === 2; h.c.save();
              if (part) { h.c.beginPath(); h.c.rect(x0 * h.s, -r.hh * h.s, (r.hw - x0) * h.s, r.b * h.s); h.c.clip(); }
              B.shapes.forEach(o => { if (!o.open) pnlLoops(h, o.loops); }); B.lines.forEach(l => h.poly(l)); h.c.restore();
            });
            h.colour('#8a3324', 1.1);
            if (M) { h.poly(M.outline, true); if (st === 3) h.poly(M.inner, true); D.hang.forEach(l => h.poly(l, true)); if (D.corners) D.corners.list.forEach(q => { h.poly(q.outline, true); if (st === 3) h.poly(q.inner, true); }); }
            return note();
          }

          // the borders
          const band = r => [rect(r.hw, r.hh), rect(r.hw - r.b, r.hh - r.b)], deep = [[0, 0.9], [2, 0.75], [1, 0.85]];
          D.rings.forEach((r, i) => {
            h.ink(i ? 1 : 1.5);
            if (!r.border) { pnlLoops(h, band(r), tones && pnlTone(h, 1, 0.75)); return; }
            const second = r !== borders[0]; pnlLoops(h, band(r), tones && (second ? pnlTone(h, 2, 0.3) : pnlTone(h, 1, 0.28)));
            const B = r.border; h.ink(0.95);
            B.shapes.forEach(o => { const [t, k] = deep[o.tone]; pnlLoops(h, o.loops, tones && pnlTone(h, t, k), !o.open); });
            h.ink(r.kind === 'vine' ? 0.7 : 0.95); B.lines.forEach(l => h.poly(l));
          });
          // the field, cut out round the medallion, its quarters and the pendants
          const field = rect(fx, fy), holes = M ? [M.outline].concat(D.corners ? D.corners.list.map(q => q.outline) : [], D.hang) : []; let missing = false;
          if (tones) pnlLoops(h, [field].concat(holes), pnlTone(h, 2, 0.22), false);
          const far = Math.hypot(fx, fy);
          if (P.field !== 'none' && !PNL.busy) { const cap = pnlCapture(P.field, P.fieldSet, far / (P.fsize / 100 * 0.5), P.bands); if (cap) pnlLay(h, cap, { loops: [field].concat(holes), k: cap.repeats ? P.fsize / 100 * 0.5 : far / 45 * P.fsize / 60, turn: P.fturn, weight: P.weight, fills: tones }); else missing = true; }
          h.ink(1.3); h.poly(field, true);
          if (M) {
            const own = P.inside === 'G.arabesque' && !(P.insideSet && P.insideSet.k === P.inside && P.insideSet.E), flat = M.rx > M.ry, set = own ? { k: P.inside, E: { layout: 'medallion', shape: P.medal, tall: Math.max(60, Math.min(250, Math.round(100 * Math.max(M.rx, M.ry) / Math.min(M.rx, M.ry)))), stem: 0.8, density: 50 } } : P.insideSet;
            const cap = P.inside !== 'none' && !PNL.busy ? pnlCapture(P.inside, set, 60, P.bands) : null; if (P.inside !== 'none' && !cap && !PNL.busy) missing = true;
            const put = (loop, at, part) => {
              if (tones) pnlLoops(h, [loop], pnlTone(h, 1, 0.16), false);
              if (cap) pnlLay(h, cap, { loops: [loop], more: null, x: at[0], y: at[1], turn: own && flat ? 90 : 0, k: part * (own ? (Math.max(M.rx, M.ry) - M.edge * 1.15) / 45 : cap.repeats ? 0.35 : Math.max(M.rx, M.ry) / 45) * P.isize / 100, weight: P.weight, fills: tones });
            };
            const ring = (outline, inner, at, part) => { if (tones) pnlLoops(h, [outline], pnlTone(h, 0, 0.7), false); put(inner, at, part); h.ink(1.3); h.poly(outline, true); if (inner !== outline) { h.ink(1); h.poly(inner, true); } };
            if (D.corners) D.corners.list.forEach(q => ring(q.outline, q.inner, q.at, D.corners.part));
            ring(M.outline, M.inner, [0, 0], 1);
            D.hang.forEach(l => { h.ink(1.2); pnlLoops(h, [l], tones && pnlTone(h, 0, 0.7)); const small = makeOffset(l, D.short * 0.008)[0]; if (small && small.length > 2) { h.ink(0.8); pnlLoops(h, [small], tones && pnlTone(h, 1, 0.5)); } });
          }
          return missing ? 'One of the chosen patterns could not be drawn here.' : note();
        }
      });
    }
