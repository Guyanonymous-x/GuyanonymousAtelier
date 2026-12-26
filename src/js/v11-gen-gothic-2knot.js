    /**
     * ============================================================================
     * V11 CELTIC KNOTS IN ANY SHAPE (idea 46)
     *
     * 1. The net       gtkMesh(P): the shape as cells with any number of sides that lie edge to edge: { verts, cells }, in cells or units.
     * 2. The knot      gtkKnot(net, breaks): in the middle of every edge between two cells, two strands cross. At the rim they turn back.
     *                  A broken edge has no crossing: 1 = wall, the strands turn back along the edge; 2 = the strands turn back across it.
     *                  A strand walks inside a cell round one corner after the other. fam says on which side of the edge it comes in: it
     *                  changes at each crossing, also after a turn, so that "over when fam" alternates along every strand by itself.
     * 3. The lines     gtkLines: a smooth middle line for every strand.
     * 4. The bands     gtkBands: from one crossing where the strand is under to the next, one closed piece, cut off exactly at the edge of
     *                  the band that lies over it.
     * The breaks set by hand are kept as "edge.kind" with the shape they were made for in front, see gtkOwn.
     * Names that start with gtk are for this file only.
     * ============================================================================
     */
    const GTK_ID = 'knot-shapes', GTK_UNDO = [];
    // Letters and digits in 5 x 7 squares, every one in one piece that hangs together by the sides of its squares
    const GTK_LETTERS = {
      A: '01110 11011 10001 11111 10001 10001 10001', B: '11110 10011 10011 11110 10011 10011 11110', C: '01111 11001 10000 10000 10000 11001 01111', D: '11110 10011 10001 10001 10001 10011 11110',
      E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000', G: '01111 11000 10000 10011 10001 11001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
      I: '11111 00100 00100 00100 00100 00100 11111', J: '00111 00001 00001 00001 10001 11011 01110', K: '10001 10011 10110 11100 10110 10011 10001', L: '10000 10000 10000 10000 10000 10000 11111',
      M: '11011 11111 10101 10101 10001 10001 10001', N: '10001 11001 11101 10111 10011 10001 10001', O: '01110 11011 10001 10001 10001 11011 01110', P: '11110 10011 10001 10011 11110 10000 10000',
      Q: '01110 11011 10001 10001 10111 11011 01111', R: '11110 10011 10001 11111 10110 10011 10001', S: '01111 11000 10000 11111 00001 00011 11110', T: '11111 00100 00100 00100 00100 00100 00100',
      U: '10001 10001 10001 10001 10001 11011 01110', V: '10001 10001 10001 11011 01010 01110 00100', W: '10001 10001 10001 10101 10101 11111 11011', X: '10001 11011 01110 00100 01110 11011 10001',
      Y: '10001 10001 11011 01110 00100 00100 00100', Z: '11111 00011 00110 01100 11000 10000 11111',
      0: '01110 11011 10001 10001 10001 11011 01110', 1: '01100 11100 00100 00100 00100 00100 11111', 2: '11110 00011 00001 01111 11000 10000 11111', 3: '11111 00001 00001 01111 00001 00001 11111', 4: '10010 10010 10010 11111 00010 00010 00010',
      5: '11111 10000 10000 11111 00001 00011 11110', 6: '01111 11000 10000 11111 10001 10001 11111', 7: '11111 00001 00011 00110 00100 00100 00100', 8: '11111 10001 10001 11111 10001 10001 11111', 9: '11111 10001 10001 11111 00001 00011 11110'
    };
    // The cells of the user's own shape: one number (base 36) for each row, a bit for each column
    const GTK_OWN = 'c.u.1r.1r.u.c';
    function gtkCells(P) { const rows = String(P.cells || '').split('.').map(part => parseInt(part, 36) || 0); return (col, row) => !!((rows[row] || 0) & (1 << col)); }
    function gtkCellText(has, cols, rows) { const out = []; for (let row = 0; row < rows; row++) { let bits = 0; for (let col = 0; col < cols; col++) if (has(col, row)) bits |= 1 << col; out.push(bits.toString(36)); } return out.join('.'); }

    /* ---------------- 1. the net ---------------- */
    // Collects cells given by their corners; corners at the same place become one
    function gtkNet() {
      const verts = [], cells = [], at = new Map();
      const vert = p => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const hit = at.get((Math.round(p[0] * 1000) + dx) + ',' + (Math.round(p[1] * 1000) + dy)); if (hit !== undefined && Math.hypot(verts[hit][0] - p[0], verts[hit][1] - p[1]) < 0.0015) return hit; } verts.push(p); at.set(Math.round(p[0] * 1000) + ',' + Math.round(p[1] * 1000), verts.length - 1); return verts.length - 1; };
      return { verts, cells, cell(pts) { const list = gthArea(pts) > 0 ? pts : pts.slice().reverse(); cells.push(list.map(vert)); } };
    }
    function gtkSquares(net, has, cols, rows) { for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) if (has(col, row)) net.cell([[col, row], [col + 1, row], [col + 1, row + 1], [col, row + 1]]); }
    function gtkMesh(P) {
      const net = gtkNet(), shape = P.shape, cols = P.cols, rows = P.rows, thick = P.thick;
      if (shape === 'square') gtkSquares(net, () => true, cols, rows);
      else if (shape === 'frame') {
        const t = Math.min(thick, Math.floor((Math.min(cols, rows) - 1) / 2)) || 1, big = P.corners === 'large' ? 1 : 0;
        const has = (col, row) => { const x = col - big, y = row - big, inFrame = x >= 0 && y >= 0 && x < cols && y < rows && (x < t || y < t || x >= cols - t || y >= rows - t), edge = (v, n) => v < t + 2 * big || v >= n + 2 * big - t - 2 * big; return inFrame || (big && edge(col, cols) && edge(row, rows)); };
        gtkSquares(net, has, cols + 2 * big, rows + 2 * big);
        if (P.corners === 'own') net.walls = [t, cols - t].map(x => [0, x]).concat([t, rows - t].map(y => [1, y]));   // edges on these lines become walls
      } else if (shape === 'triangle') {
        const high = Math.sqrt(3) / 2, at = (i, j) => [j - i / 2, i * high];
        for (let i = 0; i < cols; i++) for (let j = 0; j <= i; j++) { net.cell([at(i, j), at(i + 1, j), at(i + 1, j + 1)]); if (j < i) net.cell([at(i, j), at(i, j + 1), at(i + 1, j + 1)]); }
      } else if (shape === 'cross') {
        const t = Math.min(thick, cols - 2), arm = Math.max(1, Math.round((cols - t) / 2)), low = P.latin ? Math.max(arm, rows - t - arm) : arm, wide = 2 * arm + t;
        gtkSquares(net, (col, row) => (col >= arm && col < arm + t) || (row >= arm && row < arm + t), wide, arm + t + low);
        if (P.wheel && arm >= 2) {   // the ring of a ringed cross: true circles round the middle, from arm to arm
          const h = t / 2, cx = arm + h, cy = arm + h, from = Math.max(1, Math.floor(arm * 0.45)), to = Math.max(from + 1, Math.min(arm - 1, from + Math.max(1, Math.round(t * 0.75)))), rad = j => Math.hypot(h, h + j), ang = j => Math.atan2(h, h + j);
          const parts = Math.max(1, Math.round((rad(from) + rad(to)) / 2 * (Math.PI / 2 - 2 * ang((from + to) / 2))));
          for (let q = 0; q < 4; q++) for (let j = from; j < to; j++) for (let i = 0; i < parts; i++) {
            const p = (r, k) => { const a = q * Math.PI / 2 + ang(r) + (Math.PI / 2 - 2 * ang(r)) * k / parts; return [cx + rad(r) * Math.cos(a), cy + rad(r) * Math.sin(a)]; };
            net.cell([p(j, i), p(j + 1, i), p(j + 1, i + 1), p(j, i + 1)]);
          }
        }
      } else if (shape === 'heart') {   // a square standing on its corner, with a half circle on each of its two upper sides
        const n = Math.max(2, Math.round(cols * 0.62)), high = Math.max(1, Math.round(n / 2)), co = Math.SQRT1_2, turn = (x, y) => [(x - y) * co, (x + y) * co];
        for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) net.cell([turn(x, y), turn(x + 1, y), turn(x + 1, y + 1), turn(x, y + 1)]);
        net.tight = 0.8;
        const half = (i, j) => { const v0 = j / high, v = v0 - 0.42 * v0 * (1 - v0), u0 = 2 * i / n - 1, u = u0 - 0.22 * u0 * v0 * (1 - Math.abs(u0)); return [n / 2 + n / 2 * u * Math.sqrt(1 - v * v / 2), -n / 2 * v * Math.sqrt(1 - u * u / 2)]; };
        for (let i = 0; i < n; i++) for (let j = 0; j < high; j++) { const four = [half(i, j), half(i + 1, j), half(i + 1, j + 1), half(i, j + 1)]; net.cell(four.map(p => turn(p[0], p[1]))); net.cell(four.map(p => turn(p[1], p[0]))); }
      } else if (shape === 'letter') {
        const sign = String(P.letter || 'A').normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '')[0] || 'A', bits = GTK_LETTERS[sign].split(' '), k = Math.max(1, Math.min(3, thick));
        gtkSquares(net, (col, row) => bits[Math.floor(row / k)][Math.floor(col / k)] === '1', 5 * k, 7 * k);
      } else if (shape === 'own') gtkSquares(net, gtkCells(P), cols, rows);
      else {   // circle and ring: circles divided evenly. A line lies at the top. Towards the middle every second line stops where the cells get too narrow
        const hole = shape === 'ring', rings = hole ? thick : Math.max(1, Math.round(cols / 2) - 1), R = hole ? Math.max(thick + 0.8, cols / 2) : rings + 0.62;
        let m = P.around > 2 ? P.around : Math.max(3, Math.round(TAU * (R - 0.5) * 0.92)); if (!(P.around > 2)) m = Math.max(4, 4 * Math.round(m / 4));
        const at = (r, k, n) => { const a = -Math.PI / 2 + TAU * k / n; return [r * Math.cos(a), r * Math.sin(a)]; };
        for (let j = 0; j < rings; j++) {
          const out = R - j, inn = out - 1, fine = m;
          if (!hole && m % 2 === 0 && m / 2 >= 3 && TAU * (inn + 0.3) / m < 0.6) m /= 2;
          const k = fine / m;   // 1, or 2 where lines stop
          for (let i = 0; i < m; i++) { const a = i / m, b = (i + 1) / m, p = (r, t) => [r * Math.sin(TAU * t), -r * Math.cos(TAU * t)]; net.cell([p(inn, a), p(out, a)].concat(k > 1 ? [p(out, (a + b) / 2)] : [], [p(out, b), p(inn, b)])); }
        }
        if (!hole) net.cell(Array.from({ length: m }, (_, i) => at(R - rings, i, m)));
      }
      return net;
    }
    // The net with its edges, made to fit in a square of half side R: { verts, cells, edges: [{ a, b, cells: [i, j], mid, len }], cross: edge numbers, unit }
    function gtkPlan(P, R) {
      return memo('gtknet', JSON.stringify([R, P.shape, P.cols, P.rows, P.thick, P.corners, P.latin, P.wheel, P.around, P.letter, P.shape === 'own' ? P.cells : '']), () => {
        const net = gtkMesh(P), raw = net.verts, edges = [], at = new Map();
        if (!net.cells.length) return { verts: [], cells: [], edges, cross: [], unit: 1, k: 1, off: [0, 0] };
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; raw.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
        let off = [(x0 + x1) / 2, (y0 + y1) / 2], k = 1.93 * R / Math.max(x1 - x0, y1 - y0);
        if (P.shape === 'own') { off = [P.cols / 2, P.rows / 2]; k = 1.93 * R / Math.max(P.cols, P.rows); }   // it stays where it is while cells are added
        const verts = raw.map(p => [(p[0] - off[0]) * k, (p[1] - off[1]) * k]), mids = net.cells.map(cell => { const sum = [0, 0]; cell.forEach(v => { sum[0] += verts[v][0]; sum[1] += verts[v][1]; }); return [sum[0] / cell.length, sum[1] / cell.length]; });
        net.cells.forEach((cell, i) => cell.forEach((a, n) => {
          const b = cell[(n + 1) % cell.length], key = a < b ? a + '_' + b : b + '_' + a; let e = at.get(key);
          if (e === undefined) { e = edges.length; at.set(key, e); edges.push({ a, b, cells: [], mid: [(verts[a][0] + verts[b][0]) / 2, (verts[a][1] + verts[b][1]) / 2], len: Math.hypot(verts[a][0] - verts[b][0], verts[a][1] - verts[b][1]) }); }
          edges[e].cells.push(i);
        }));
        const rim = net.cells.map(cell => cell.map((a, n) => { const b = cell[(n + 1) % cell.length]; return at.get(a < b ? a + '_' + b : b + '_' + a); }));
        const cross = []; edges.forEach((e, i) => { if (e.cells.length === 2) cross.push(i); });
        const sizes = edges.map(e => e.len).concat(net.cells.map((cell, i) => Math.sqrt(Math.abs(gthArea(cell.map(v => verts[v])))) * (cell.length === 3 ? 0.6 : 1))).sort((a, b) => a - b);
        const plan = { verts, cells: net.cells, mids, rim, edges, cross, unit: sizes[Math.floor(sizes.length * 0.12)] * (net.tight || 1), k, off };
        if (net.walls) plan.fixed = new Set(cross.filter(i => net.walls.some(([axis, v]) => { const want = (v - off[axis]) * k; return Math.abs(verts[edges[i].a][axis] - want) < 1e-6 && Math.abs(verts[edges[i].b][axis] - want) < 1e-6; })));
        return plan;
      });
    }

    /* ---------------- breaks ---------------- */
    const gtkTag = P => [P.shape, P.cols, P.rows, P.thick, P.corners, P.latin ? 1 : 0, P.wheel ? 1 : 0, P.around, P.shape === 'letter' ? P.letter : ''].join('-');
    // Breaks set by hand for this shape: Map edge -> 0 (a crossing), 1, 2
    function gtkOwn(P) { const [tag, list] = String(P.brk || '').split('|'), out = new Map(); if (tag === gtkTag(P) && list) list.split(',').forEach(item => { const [e, kind] = item.split('.'); out.set(+e, +kind); }); return out; }
    const gtkOwnText = (P, map) => (map.size ? gtkTag(P) + '|' + [...map].map(two => two.join('.')).join(',') : '');
    // Edges that lie alike: the turns or mirrorings that bring the shape onto itself put them together
    function gtkOrbits(plan, how) {
      const key = 'orb' + how; if (plan[key]) return plan[key];
      const link = new Map(plan.cross.map(e => [e, e])), find = e => { while (link.get(e) !== e) e = link.get(e); return e; }, cell = 0.4 * plan.unit, grid = new Map(), id = p => Math.round(p[0] / cell) + ',' + Math.round(p[1] / cell);
      plan.cross.forEach(e => { const key2 = id(plan.edges[e].mid); if (!grid.has(key2)) grid.set(key2, []); grid.get(key2).push(e); });
      const near = p => { const gx = Math.round(p[0] / cell), gy = Math.round(p[1] / cell); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const e of grid.get((gx + dx) + ',' + (gy + dy)) || []) if (Math.hypot(plan.edges[e].mid[0] - p[0], plan.edges[e].mid[1] - p[1]) < 0.02 * plan.unit) return e; return -1; };
      let box = [Infinity, Infinity, -Infinity, -Infinity], mean = [0, 0]; plan.cross.forEach(e => { const m = plan.edges[e].mid; mean[0] += m[0] / plan.cross.length; mean[1] += m[1] / plan.cross.length; box = [Math.min(box[0], m[0]), Math.min(box[1], m[1]), Math.max(box[2], m[0]), Math.max(box[3], m[1])]; });
      const mid = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], maps = [];
      const turn = (n, c) => p => { const a = TAU / n, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
      if (how === 'mirror') maps.push(p => [2 * mid[0] - p[0], p[1]], p => [p[0], 2 * mid[1] - p[1]], turn(3, mean));
      [8, 7, 6, 5, 4, 3, 11, 13, 17, 19, 23, 2].forEach(n => { if (how === 'turn' || n === 4) maps.push(turn(n, n === 3 ? mean : mid)); });
      let rich = false;
      maps.forEach(fn => { if (rich && how === 'turn') return; const to = plan.cross.map(e => near(fn(plan.edges[e].mid))); if (to.some(e => e < 0)) return; to.forEach((e, i) => link.set(find(plan.cross[i]), find(e))); if (how === 'turn') rich = true; });
      const groups = new Map(); plan.cross.forEach(e => { const top = find(e); if (!groups.has(top)) groups.set(top, []); groups.get(top).push(e); });
      return (plan[key] = [...groups.values()]);
    }
    // All breaks in force: those of the chosen arrangement, then those set by hand
    function gtkBreaks(plan, P, seed) {
      const out = new Map(); if (plan.fixed) plan.fixed.forEach(e => out.set(e, 1));
      if (P.scheme !== 'none' && plan.cross.length) {
        const rng = makeRng((seed == null ? P.seed : seed) * 7919 + 13), groups = P.scheme === 'free' ? plan.cross.map(e => [e]) : gtkOrbits(plan, P.scheme);
        groups.forEach(list => { const hit = rng() < P.amount / 100, kind = rng() < 0.5 ? 1 : 2; if (hit) list.forEach(e => { if (!out.has(e)) out.set(e, kind); }); });
      }
      gtkOwn(P).forEach((kind, e) => { if (kind) out.set(e, kind); else out.delete(e); });
      return out;
    }

    /* ---------------- 2. the knot ---------------- */
    // Walks all strands: [[{ t: 'X' crossing | 'W' turned back | 'A' turned across, e, from, to, cell, fam }]]. A break of kind 1 or 2 at edge e has no crossing.
    function gtkKnot(plan, breaks) {
      const strands = [], seen = new Set(), place = plan.cells.map(cell => { const m = new Map(); cell.forEach((v, i) => m.set(v, i)); return m; });
      const other = (e, v) => (plan.edges[e].a === v ? plan.edges[e].b : plan.edges[e].a);
      const walk = (cell, e, v) => {   // leaves edge e inside cell, round corner v
        const nodes = [], start = cell + ',' + e + ',' + v; let guard = 0;
        do {
          seen.add(cell + ',' + e + ',' + v);
          const n = plan.cells[cell].length, i = place[cell].get(v), one = plan.rim[cell][i], two = plan.rim[cell][(i + n - 1) % n], next = one === e ? two : one, far = other(next, v);
          const fam = plan.cells[cell][(i + 1) % n] === far && plan.rim[cell][i] === next, kind = breaks.get(next) || 0, edge = plan.edges[next];
          seen.add('in' + cell + ',' + next + ',' + v);
          if (edge.cells.length < 2 || kind === 1) { nodes.push({ t: 'W', e: next, cell, from: v, to: far, rim: edge.cells.length < 2 }); e = next; v = far; }
          else {
            const out = edge.cells[0] === cell ? edge.cells[1] : edge.cells[0];
            if (kind === 2) nodes.push({ t: 'A', e: next, cell, out, from: v, to: v }); else { nodes.push({ t: 'X', e: next, cell, out, from: v, to: far, fam }); v = far; }
            cell = out; e = next;
          }
        } while (cell + ',' + e + ',' + v !== start && guard++ < 100000);
        return nodes;
      };
      // a way that was walked is not walked again from its other end
      const done = (cell, e, v) => seen.has(cell + ',' + e + ',' + v) || seen.has('in' + cell + ',' + e + ',' + v);
      plan.cells.forEach((list, cell) => plan.rim[cell].forEach((e, i) => { [list[i], list[(i + 1) % list.length]].forEach(v => { if (!done(cell, e, v)) strands.push(walk(cell, e, v)); }); }));
      return strands;
    }

    /* ---------------- 3. the lines ---------------- */
    // The middle line of every strand: { pts, at: [index of the point of every crossing], nodes: the crossings }
    function gtkLines(plan, strands, P, half) {
      const V = plan.verts, unit = (x, y) => { const len = Math.hypot(x, y) || 1; return [x / len, y / len]; };
      const inward = (e, cell) => { const E = plan.edges[e], t = unit(V[E.b][0] - V[E.a][0], V[E.b][1] - V[E.a][1]), m = plan.mids[cell], side = (m[0] - E.mid[0]) * -t[1] + (m[1] - E.mid[1]) * t[0]; return side > 0 ? [-t[1], t[0]] : [t[1], -t[0]]; };
      return strands.map(nodes => {
        const n = nodes.length, marks = [];   // { p, d (direction in), o (direction out), x: the crossing }
        const tips = nodes.map((node, i) => {   // a corner between this turn and the next one, in the same cell
          const next = nodes[(i + 1) % n]; if (n < 2 || node.t !== 'W' || next.t !== 'W' || node.cell !== next.cell || node.to !== next.from) return null;
          const v = V[node.to], a = unit(V[node.from][0] - v[0], V[node.from][1] - v[1]), b = unit(V[next.to][0] - v[0], V[next.to][1] - v[1]), dot = a[0] * b[0] + a[1] * b[1]; 
          if (dot < -0.25) {   // a very wide corner, as on a round rim: one round turn there instead of two
            const s = unit(b[0] - a[0], b[1] - a[1]), m = plan.mids[node.cell], q = (m[0] - v[0]) * -s[1] + (m[1] - v[1]) * s[0] > 0 ? [-s[1], s[0]] : [s[1], -s[0]], k = half * 1.05;
            return dot > -0.995 || node.rim ? { p: [v[0] + q[0] * k, v[1] + q[1] * k], d: s, o: s, wide: true } : null;
          }
          if (P.turns === 'round') return null;
          const mid = unit(a[0] + b[0], a[1] + b[1]), sin = Math.sqrt((1 - dot) / 2), len = Math.min(plan.edges[node.e].len, plan.edges[next.e].len), in2 = (half * 1.02 + 0.02 * len) / Math.max(0.25, sin);
          return { p: [v[0] + mid[0] * in2, v[1] + mid[1] * in2], d: unit(-a[0] - 0.05 * mid[0], -a[1] - 0.05 * mid[1]), o: unit(b[0] + 0.05 * mid[0], b[1] + 0.05 * mid[1]), tip: true };
        });
        nodes.forEach((node, i) => {
          const E = plan.edges[node.e], len = Math.min(E.len, plan.unit * 1.6), t = unit(V[node.to][0] - V[node.from][0], V[node.to][1] - V[node.from][1]);
          if (node.t === 'X') {   // the way it goes from the edge before to the edge after
            const q = inward(node.e, node.out), m0 = plan.edges[nodes[(i + n - 1) % n].e].mid, m1 = plan.edges[nodes[(i + 1) % n].e].mid, u0 = unit(E.mid[0] - m0[0], E.mid[1] - m0[1]), u1 = unit(m1[0] - E.mid[0], m1[1] - E.mid[1]);
            let d = unit(u0[0] + u1[0], u0[1] + u1[1]); const through = d[0] * q[0] + d[1] * q[1], along = d[0] * t[0] + d[1] * t[1]; if (through < 0.35 || along < 0.3) d = unit(q[0] + t[0], q[1] + t[1]);
            marks.push({ p: E.mid, d, o: d, x: node }); }
          else if (node.t === 'A') { const q = inward(node.e, node.out), v = V[node.from], s = unit(v[0] - E.mid[0], v[1] - E.mid[1]), k = 0.25 * len; marks.push({ p: [E.mid[0] + s[0] * k, E.mid[1] + s[1] * k], d: q, o: q }); }
          else {
            const deep = Math.min(len, Math.sqrt(Math.abs(gthArea(plan.cells[node.cell].map(v => V[v]))))), corner = tips[i] || tips[(i + n - 1) % n]; if ((tips[i] && tips[i].wide) || (tips[(i + n - 1) % n] || {}).wide) { if (tips[i]) marks.push(tips[i]); return; }
            const q = inward(node.e, node.cell), k = Math.max(half * 1.02 + 0.02 * deep, corner ? 0 : (node.rim ? 0.2 : 0.25) * deep), p = [E.mid[0] + q[0] * k, E.mid[1] + q[1] * k];
            if (P.turns === 'all' && !corner) marks.push({ p, d: unit(t[0] - 0.55 * q[0], t[1] - 0.55 * q[1]), o: unit(t[0] + 0.55 * q[0], t[1] + 0.55 * q[1]), tip: true }); else marks.push({ p, d: t, o: t });
          }
          if (tips[i]) marks.push(tips[i]);
        });
        const pts = [], at = [], turns = [], m = marks.length;
        marks.forEach((from, i) => {
          const to = marks[(i + 1) % m]; if (from.x) at.push(pts.length); if (from.tip) turns.push(pts.length);
          const dist = Math.hypot(to.p[0] - from.p[0], to.p[1] - from.p[1]) || 0.001, k = (P.slack / 100) * dist, p1 = [from.p[0] + from.o[0] * k, from.p[1] + from.o[1] * k], p2 = [to.p[0] - to.d[0] * k, to.p[1] - to.d[1] * k];
          const bend = Math.hypot(p1[0] - from.p[0] - (to.p[0] - from.p[0]) / dist * k, p1[1] - from.p[1] - (to.p[1] - from.p[1]) / dist * k) + Math.hypot(p2[0] - to.p[0] + (to.p[0] - from.p[0]) / dist * k, p2[1] - to.p[1] + (to.p[1] - from.p[1]) / dist * k);
          const steps = Math.max(2, Math.min(18, Math.ceil(Math.sqrt(bend / 0.012))));
          for (let j = 0; j < steps; j++) { const s = j / steps, u = 1 - s; pts.push([u * u * u * from.p[0] + 3 * u * u * s * p1[0] + 3 * u * s * s * p2[0] + s * s * s * to.p[0], u * u * u * from.p[1] + 3 * u * u * s * p1[1] + 3 * u * s * s * p2[1] + s * s * s * to.p[1]]); }
        });
        return { pts, at, nodes: marks.filter(mark => mark.x).map(mark => mark.x) };
      });
    }

    /* ---------------- 4. the bands ---------------- */
    // A line moved to the side by d; where it would fold back on itself, the fold is cut off
    function gtkSide(pts, d, closed, most) {
      const n = pts.length, dirs = [], out = [];
      for (let i = 0; i < (closed ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; dirs.push([(b[0] - a[0]) / len, (b[1] - a[1]) / len]); }
      for (let i = 0; i < n; i++) {
        const u = closed ? dirs[(i + n - 1) % n] : dirs[Math.max(0, i - 1)], v = closed ? dirs[i] : dirs[Math.min(n - 2, i)], dot = u[0] * v[0] + u[1] * v[1], k = d / Math.max(0.16, 1 + dot);
        out.push([pts[i][0] - (u[1] + v[1]) * k, pts[i][1] + (u[0] + v[0]) * k, i]);
      }
      let folds = false;
      for (let i = 0; i < (closed ? n : n - 1) && !folds; i++) { const a = out[i], b = out[(i + 1) % n]; folds = (b[0] - a[0]) * dirs[i][0] + (b[1] - a[1]) * dirs[i][1] < 0; }
      if (!folds) return out;
      // a fold is short: a longer loop is the band that really comes back to itself, and must stay
      const far = [0]; for (let i = 1; i <= n; i++) far.push(far[i - 1] + Math.hypot(pts[i % n][0] - pts[i - 1][0], pts[i % n][1] - pts[i - 1][1]));
      let list = closed ? out.concat([[out[0][0], out[0][1], n]]) : out;
      for (let i = 0; i < list.length - 2; i++) for (let j = Math.min(list.length - 2, i + 64); j > i + 1; j--) {
        if (far[list[j][2]] - far[list[i + 1][2]] > (most || 4.2) * Math.abs(d)) continue;
        const hit = gtkMeet(list[i], list[i + 1], list[j], list[j + 1]);
        if (hit && !(closed && i === 0 && j === list.length - 2)) { list = list.slice(0, i + 1).concat([[hit[0], hit[1], list[i][2]]], list.slice(j + 1)); break; }
      }
      if (closed) list.pop();
      return list;
    }
    function gtkMeet(a, b, c, d) {
      const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], cross = rx * sy - ry * sx; if (Math.abs(cross) < 1e-12) return null;
      const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / cross, u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / cross;
      return t >= -1e-9 && t <= 1 + 1e-9 && u >= -1e-9 && u <= 1 + 1e-9 ? [a[0] + rx * t, a[1] + ry * t, t, u] : null;
    }
    const GTK_RAILS = { plain: [[-1, 1]], double: [[-1, -0.24], [0.24, 1]], triple: [[-1, -0.5], [-0.26, 0.26], [0.5, 1]], line: [[0, 0]] };
    /**
     * The bands: { pieces: [{ strand, loops: [points], open }], bad }. half: half the width of a band, gap: the space beside a band that lies over.
     * bad counts ends that did not meet the band above (0 when all is well).
     */
    function gtkBands(lines, P, half, gap) {
      const rails = GTK_RAILS[P.style] || GTK_RAILS.plain, pieces = [], parts = [], over = new Map(), all = []; let bad = 0;
      const isOver = node => node.fam !== !!P.flip;
      lines.forEach((line, strand) => {
        const n = line.pts.length;
        if (!line.at.length) {   // a loop that crosses nothing
          rails.forEach(([f0, f1]) => { if (f0 === f1) all.push({ strand, loops: [line.pts], open: false }); else { const one = gtkSide(line.pts, f0 * half, true), two = gtkSide(line.pts, f1 * half, true), big = Math.abs(gthArea(one)) > Math.abs(gthArea(two)) ? [one, two] : [two, one]; all.push({ strand, loops: [gthWay(big[0], true), gthWay(big[1], false)], open: false }); } });
          return;
        }
        const under = []; line.nodes.forEach((node, i) => { if (!isOver(node)) under.push(i); });
        under.forEach((i, k) => {
          const j = under[(k + 1) % under.length], from = line.at[i], to = line.at[j], count = ((to - from + n - 1) % n) + 1, pts = [];
          for (let s = 0; s <= count; s++) pts.push(line.pts[(from + s) % n]);
          const part = { strand, pts, from: line.nodes[i].e, to: line.nodes[j].e, edges: [gtkSide(pts, -(half + gap), false), gtkSide(pts, half + gap, false)] };
          for (let s = (i + 1) % line.nodes.length; s !== j; s = (s + 1) % line.nodes.length) over.set(line.nodes[s].e, { part, at: (line.at[s] - from + n) % n });
          parts.push(part);
        });
      });
      // where a side line, walked from the crossing outwards, first meets the edge of the band above
      const cut = (side, top) => {
        let best = null;
        for (let i = 0; i < Math.min(side.length - 1, 60) && !best; i++) top.part.edges.forEach((edge, which) => { for (let j = 0; j < edge.length - 1; j++) { if (Math.abs(edge[j][2] - top.at) > 25) continue; const hit = gtkMeet(side[i], side[i + 1], edge[j], edge[j + 1]); if (hit && (!best || i + hit[2] < best.i + best.t)) best = { i, t: hit[2], p: [hit[0], hit[1]], which, along: j + hit[3], edge }; } });
        return best;
      };
      // the points of the edge above between two cuts
      const cap = (one, two) => { if (!one || !two || one.which !== two.which) return []; const out = [], lo = Math.min(one.along, two.along), hi = Math.max(one.along, two.along); for (let j = Math.floor(lo) + 1; j < hi; j++) if (j > lo + 1e-6) out.push([one.edge[j][0], one.edge[j][1]]); return one.along < two.along ? out : out.reverse(); };
      parts.forEach(part => {
        const topA = over.get(part.from), topB = over.get(part.to);
        rails.forEach(([f0, f1]) => {
          const trimmed = f => {
            let side = f === 0 ? part.pts : gtkSide(part.pts, f * half, false); const a = topA && cut(side, topA); if (a) side = [a.p].concat(side.slice(a.i + 1)); else bad++;
            const back = side.slice().reverse(), b = topB && cut(back, topB); if (b) side = [b.p].concat(back.slice(b.i + 1)).reverse(); else bad++;
            return { side: side.map(p => [p[0], p[1]]), a, b };
          };
          const one = trimmed(f0); if (f0 === f1) { all.push({ strand: part.strand, loops: [one.side], open: true }); return; }
          const two = trimmed(f1);
          all.push({ strand: part.strand, loops: [gthJoin(one.side, cap(one.b, two.b), two.side.slice().reverse(), cap(two.a, one.a))], open: false });
        });
      });
      pieces.push(...all);
      return { pieces, bad };
    }

    // Everything for these settings
    function gtkMake(P, R) {
      return memo('gtknot', JSON.stringify([R, P.shape, P.cols, P.rows, P.thick, P.corners, P.latin, P.wheel, P.around, P.letter, P.cells, P.scheme, P.amount, P.seed, P.brk, P.turns, P.slack, P.band, P.style, P.gap, P.flip]), () => {
        const plan = gtkPlan(P, R), breaks = gtkBreaks(plan, P), strands = gtkKnot(plan, breaks); let half = plan.unit * P.band / 200, got = null;
        // where a turn is too tight for the space beside the bands, the space becomes smaller, then the bands
        for (const [wide, space] of [[1, 1], [1, 0.5], [1, 0], [0.9, 0], [0.8, 0], [0.7, 0], [0.55, 0]]) {
          if (space < 1 && !P.gap && wide === 1) continue;
          const h = half * wide, lines = gtkLines(plan, strands, P, h); got = Object.assign({ plan, breaks, strands, half: h, lines }, gtkBands(lines, P, h, h * P.gap / 100 * space)); if (!got.bad) break;
        }
        return got;
      });
    }

    /* ---------------- one single strand ---------------- */
    // Changes as few crossings as possible: a break where two different strands cross joins them, and so does a crossing where two different
    // strands turn back beside each other. Every change makes one strand less.
    function gtkJoin(P) {
      const plan = gtkPlan(P, state.baseRadiusMM || 45), breaks = gtkBreaks(plan, P), own = gtkOwn(P), rng = makeRng(P.seed * 31 + breaks.size * 7 + 3); let guard = 0;
      while (guard++ < 400) {
        const strands = gtkKnot(plan, breaks); if (strands.length < 2) break;
        const who = new Map(), back = new Map(); strands.forEach((nodes, i) => nodes.forEach(node => { if (node.rim) return; const map = node.t === 'X' ? who : back; if (!map.has(node.e)) map.set(node.e, new Set()); map.get(node.e).add(i); }));
        const list = [...who].filter(two => two[1].size > 1).map(two => two[0]); if (!list.length) { const shut = [...back].filter(two => two[1].size > 1).map(two => two[0]); if (!shut.length) break; breaks.delete(shut[0]); own.set(shut[0], 0); continue; }   // parts that never touch cannot be joined
        // as far as possible from the breaks that are there, and near the axis when several are alike
        const far = e => { const m = plan.edges[e].mid; let near = 4 * plan.unit; breaks.forEach((kind, b) => { near = Math.min(near, Math.hypot(plan.edges[b].mid[0] - m[0], plan.edges[b].mid[1] - m[1])); }); return near + rng() * 0.6 * plan.unit; };
        const best = list.map(e => [far(e), e]).sort((a, b) => b[0] - a[0])[0][1], kind = rng() < 0.5 ? 1 : 2;
        breaks.set(best, kind); own.set(best, kind);
      }
      return { brk: gtkOwnText(P, own) };
    }
    // The next number of the arrangement that gives one strand, without breaks set by hand; if there is none, breaks are added
    function gtkNext(P) {
      const scheme = P.scheme === 'none' ? 'mirror' : P.scheme, Q = Object.assign({}, P, { scheme, brk: '' }), plan = gtkPlan(Q, state.baseRadiusMM || 45), t0 = Date.now(), most = Math.min(600, Math.ceil(60000 / Math.max(1, plan.cross.length)));
      for (const amount of [P.amount, 30, 45]) for (let i = 1; i <= most && Date.now() - t0 < 1200; i++) { const seed = (P.seed + i - 1) % 999 + 1; Q.amount = amount; if (amount > 0 && gtkKnot(plan, gtkBreaks(plan, Q, seed)).length === 1) return { scheme, amount, seed, brk: '' }; }
      return Object.assign({ scheme }, gtkJoin(Object.assign(Q, { amount: P.amount })));
    }

    /* ---------------- clicking and buttons ---------------- */
    function gtkKeep(P) { GTK_UNDO.push({ brk: P.brk, cells: P.cells, shape: P.shape, cols: P.cols, rows: P.rows }); if (GTK_UNDO.length > 80) GTK_UNDO.shift(); }
    const gtkNow = () => gxParams(GTK_ID);
    // The next kind at a crossing: crossing, wall, turned across, crossing ...
    function gtkFlipAt(P, e) { const plan = gtkPlan(P, state.baseRadiusMM || 45), own = gtkOwn(P), kind = ((gtkBreaks(plan, P).get(e) || 0) + 1) % 3; own.set(e, kind); return { brk: gtkOwnText(P, own), cur: plan.cross.indexOf(e) }; }
    function gtkNear(p, plan) { let best = -1, far = 0.42 * plan.unit; plan.cross.forEach(e => { const m = plan.edges[e].mid, d = Math.hypot(m[0] - p[0], m[1] - p[1]); if (d < far) { far = d; best = e; } }); return best; }
    const gtkCellAt = (p, P) => { const k = 1.93 * (state.baseRadiusMM || 45) / Math.max(P.cols, P.rows); return [Math.floor(p[0] / k + P.cols / 2), Math.floor(p[1] / k + P.rows / 2)]; };
    let gtkDrag = null, gtkOver = -1;
    const gtkPointer = {
      down(p, P) {
        if (P.click === 'cells' && P.shape === 'own') {
          const [col, row] = gtkCellAt(p, P); if (col < 0 || row < 0 || col >= P.cols || row >= P.rows) return false;
          gtkKeep(P); gtkDrag = { on: !gtkCells(P)(col, row) }; gtkPointer.move(p, P); return true;
        }
        if (P.click !== 'breaks') return false;
        const e = gtkNear(p, gtkPlan(P, state.baseRadiusMM || 45)); if (e < 0) return false;
        gtkKeep(P); gxSet(GTK_ID, gtkFlipAt(P, e)); return true;
      },
      move(p, P) {
        if (!gtkDrag) return;
        const [col, row] = gtkCellAt(p, P), has = gtkCells(P); if (col < 0 || row < 0 || col >= P.cols || row >= P.rows || has(col, row) === gtkDrag.on) return;
        gxSet(GTK_ID, { cells: gtkCellText((c, r) => (c === col && r === row ? gtkDrag.on : has(c, r)), P.cols, P.rows) });
      },
      up() { gtkDrag = null; },
      hover(p, P) { const e = P.click === 'breaks' ? gtkNear(p, gtkPlan(P, state.baseRadiusMM || 45)) : -1; if (e !== gtkOver) { gtkOver = e; requestRedraw(); } },
      overlay(h, P) {
        const plan = gtkPlan(P, h.R);
        if (P.click === 'cells' && P.shape === 'own') { const k = 1.93 * h.R / Math.max(P.cols, P.rows), w = P.cols * k / 2, v = P.rows * k / 2, list = []; for (let i = 0; i <= P.cols; i++) list.push([i * k - w, -v, i * k - w, v]); for (let i = 0; i <= P.rows; i++) list.push([-w, i * k - v, w, i * k - v]); h.colour('#a8322b', 0.8, 0.45).lines(list); return; }
        if (P.click !== 'breaks') return;
        const breaks = gtkBreaks(plan, P), size = Math.max(0.35, 0.07 * plan.unit);
        h.dots(plan.cross.filter(e => !breaks.get(e)).map(e => plan.edges[e].mid), size, 'rgba(168, 50, 43, 0.6)'); h.dots(plan.cross.filter(e => breaks.get(e)).map(e => plan.edges[e].mid), size * 1.2, 'rgba(31, 95, 139, 0.8)');
        [gtkOver, P.cur >= 0 ? plan.cross[P.cur] : -1].forEach((e, i) => { if (plan.edges[e] && plan.edges[e].cells.length === 2) h.colour(i ? '#1f5f8b' : '#a8322b', 2, 0.95).circle(plan.edges[e].mid[0], plan.edges[e].mid[1], 0.24 * plan.unit); });
      },
      get cursor() { const P = gtkNow(); return P.click === 'breaks' ? 'pointer' : P.click === 'cells' && P.shape === 'own' ? 'crosshair' : ''; }
    };
    const gtkStep = by => { const P = gtkNow(), n = gtkPlan(P, state.baseRadiusMM || 45).cross.length; return { cur: n ? ((P.cur < 0 && by < 0 ? 0 : P.cur) + by + n) % n : -1, click: 'breaks' }; };
    const GTK_COLOURS = ['#4a86a8', '#c9563f', '#dcae4c', '#5f9c74', '#8a6aa6', '#d98a4e', '#6fb3b0', '#b86a86'];

    const gtkOnly = (...shapes) => P => shapes.includes(P.shape), gtkBase = { cols: 6, rows: 6, thick: 2, corners: 'through', latin: false, wheel: false, around: 0, scheme: 'mirror', amount: 25, seed: 4, brk: '', cur: -1, band: 40, style: 'plain', turns: 'corners' };
    defGen({
      id: GTK_ID, group: 'Pattern generators', lib: 'Knots, Gothic and labyrinths', name: 'Celtic Knots in Any Shape',
      subtitle: 'Woven bands that fill a square, circle, ring, triangle, cross, heart, frame, letter or your own cells',
      blurb: 'Two strands cross in the middle of every line between two cells and turn back at the rim, always over and under by turns. Click a crossing to break it: this is what changes a plain plait into a knot.',
      params: [
        gP('Ready beginnings', [
          { label: 'Square', set: Object.assign({}, gtkBase, { shape: 'square', seed: 12 }) }, { label: 'Ring', set: Object.assign({}, gtkBase, { shape: 'ring', cols: 10, thick: 2, scheme: 'turn', seed: 5, amount: 20 }) },
          { label: 'Ringed cross', set: Object.assign({}, gtkBase, { shape: 'cross', cols: 12, rows: 16, thick: 2, latin: true, wheel: true, scheme: 'none' }) }, { label: 'Heart', set: Object.assign({}, gtkBase, { shape: 'heart', cols: 7, seed: 10, amount: 15 }) },
          { label: 'Border frame', set: Object.assign({}, gtkBase, { shape: 'frame', cols: 14, rows: 10, thick: 2, corners: 'own', scheme: 'none' }) }, { label: 'Three corners', set: Object.assign({}, gtkBase, { shape: 'triangle', cols: 2, scheme: 'none', band: 36 }) }
        ], { tip: 'Sets a shape, its size and its breaks at once.' }),
        gS('shape', 'Shape', 'square', [['square', 'Square or rectangle'], ['circle', 'Circle'], ['ring', 'Ring'], ['triangle', 'Triangle'], ['cross', 'Cross'], ['heart', 'Heart'], ['frame', 'Border frame'], ['letter', 'Letter or digit'], ['own', 'Your own cells']], { tip: 'The outline that the knot fills. Your own cells are set by clicking in the drawing.' }),
        gR('cols', 'Cells across', 6, 2, 20, 1, { on: P => P.shape !== 'letter', tip: 'How many cells the shape has from side to side. More cells give a finer knot.' }),
        gR('rows', 'Cells down', 6, 2, 20, 1, { on: P => ['square', 'frame', 'own'].includes(P.shape) || (P.shape === 'cross' && P.latin), tip: 'How many cells the shape has from top to bottom.' }),
        gR('thick', 'Cells in the width of an arm or band', 2, 1, 5, 1, { on: gtkOnly('ring', 'cross', 'frame', 'letter'), tip: 'How wide the ring, the arms of the cross, the frame or the strokes of the letter are. Letters take at most 3.' }),
        gT('letter', 'Letter or digit', 'A', { on: gtkOnly('letter'), tip: 'One letter from A to Z, or a digit.' }),
        gS('scheme', 'Breaks', 'mirror', [['none', 'None: a plain plait'], ['mirror', 'Mirrored'], ['turn', 'Turned round the middle'], ['free', 'Without symmetry']], { tip: 'How the places are spread where the bands turn back instead of crossing. Breaks that you click are added to these.' }),
        gR('amount', 'Share of broken crossings (%)', 25, 0, 70, 1, { on: P => P.scheme !== 'none', tip: 'How many of the crossings are broken. Many breaks give open, simple shapes.' }),
        gR('seed', 'Number of the arrangement', 12, 1, 999, 1, { on: P => P.scheme !== 'none', tip: 'Another number breaks other crossings. The same number always gives the same knot.' }),
        gP('One single strand', [
          { label: 'Next knot of one strand', title: 'Tries other arrangements until all bands are one closed strand', get set() { const P = gtkNow(); return gtkNext(P); } },
          { label: 'Join the strands', title: 'Keeps this knot and changes as few crossings as it can to make it one strand', get set() { return gtkJoin(gtkNow()); } }
        ], { tip: 'Looks for breaks that make one endless strand of the whole knot. The first looks for another knot, the second changes this one as little as it can.' }),
        gS('click', 'A click in the drawing', 'breaks', [['breaks', 'Changes a crossing'], ['cells', 'Adds or takes away a cell'], ['off', 'Does nothing']], { tip: 'At a crossing, each click goes one further: crossing, bands turned back, bands turned back the other way. Cells need the shape "Your own cells".' }),
        gP('Changes by hand', [
          { label: 'Previous crossing', get set() { return gtkStep(-1); } }, { label: 'Next crossing', get set() { return gtkStep(1); } },
          { label: 'Change it', title: 'Changes the crossing with the blue circle', get set() { const P = gtkNow(), plan = gtkPlan(P, state.baseRadiusMM || 45), e = plan.cross[P.cur]; if (e === undefined) return {}; gtkKeep(P); return gtkFlipAt(P, e); } },
          { label: 'Undo', get set() { return GTK_UNDO.length ? GTK_UNDO.pop() : {}; } },
          { label: 'Clear the breaks', title: 'Takes away the breaks you clicked', get set() { const P = gtkNow(); if (P.brk) gtkKeep(P); return { brk: '' }; } },
          { label: 'Clear the cells', title: 'Leaves only the four cells in the middle of your own shape', get set() { const P = gtkNow(); if (P.shape !== 'own') return {}; gtkKeep(P); const x = P.cols >> 1, y = P.rows >> 1; return { cells: gtkCellText((c, r) => (c === x || c === x - 1) && (r === y || r === y - 1), P.cols, P.rows), brk: '' }; } }
        ], { adv: true, tip: 'The same as clicking, without a mouse: a blue circle shows the crossing that will be changed.' }),
        gS('style', 'Kind of band', 'plain', [['plain', 'Plain'], ['double', 'Double'], ['triple', 'Triple'], ['line', 'A single line']], { tip: 'One wide band, two or three narrow ones side by side that weave together, or one line with gaps.' }),
        gS('colour', 'Colour', 'strand', [['strand', 'One for each strand'], ['one', 'The same for all'], ['none', 'No colour']], { tip: 'With one colour for each strand you can follow where a strand goes.' }),
        gR('band', 'Width of the bands (%)', 40, 8, 50, 1, { adv: true, tip: 'How wide the bands are, compared with one cell. Where the turns are too tight for it, they are drawn a little narrower.' }),
        gS('turns', 'How the bands turn', 'corners', [['round', 'Rounded'], ['corners', 'Pointed in the corners'], ['all', 'Pointed everywhere']], { adv: true, tip: 'How the bands turn back at the rim and at breaks.' }),
        gR('slack', 'Softness of the curves (%)', 38, 20, 60, 1, { adv: true, tip: 'Low numbers give nearly straight pieces between the turns, high numbers wide, swinging curves.' }),
        gR('edge', 'Outline of the bands (×)', 1, 0.2, 4, 0.1, { adv: true, tip: 'How thick the ink line round the bands is.' }),
        gR('gap', 'Space beside the upper band (%)', 0, 0, 60, 2, { adv: true, tip: 'Leaves a space where a band goes under another one. At 0 the lines meet exactly. Wide bands leave less room for it.' }),
        gB('flip', 'Swap over and under', false, { adv: true, tip: 'Every band that went over a crossing now goes under it.' }),
        gS('corners', 'Corners of the frame', 'through', [['through', 'The bands run through'], ['own', 'A knot of its own in each corner'], ['large', 'Larger corners']], { adv: true, on: gtkOnly('frame'), tip: 'What happens in the four corners of a border frame.' }),
        gB('latin', 'Long lower arm', false, { adv: true, on: gtkOnly('cross'), tip: 'Makes the lower arm of the cross longer. Cells down sets how long.' }),
        gB('wheel', 'Ring round the cross', false, { adv: true, on: P => P.shape === 'cross', tip: 'Joins the arms of the cross with a ring, as on many stone crosses in Ireland and Scotland. The arms must be at least two cells long.' }),
        gR('around', 'Cells round the circle (0 = automatic)', 0, 0, 48, 1, { adv: true, on: gtkOnly('circle', 'ring'), tip: 'How many cells stand round the outside of a circle or ring. Automatic makes them nearly square. 1 and 2 count as automatic.' }),
        gB('rim', 'Show the outline of the shape', false, { adv: true, tip: 'Draws the rim that the knot fills.' }),
        gD('brk', ''), gD('cells', GTK_OWN), gD('cur', -1)
      ],
      steps: [
        ['The shape in cells', 'Divide the shape into cells that lie edge to edge. They need not be squares: triangles and the parts of a ring do as well.'],
        ['The crossings', 'Mark the middle of every line between two cells: two strands cross there. Join the marks inside each cell, going round its corners. At the rim the strands turn back.'],
        ['The breaks', 'Thick lines show the broken crossings. There the two strands do not cross, but turn back along the line.'],
        ['Follow the strands', 'Draw each strand as one smooth closed line, turning at the rim and at the breaks. Each colour is one strand.'],
        ['Weave the bands', 'Give the lines their width. Go along each strand and pass over, then under, then over again: in a knot made this way it always works out.']
      ],
      summary: P => { const made = gtkMake(P, state.baseRadiusMM || 45); const n = made.plan.cross.length - made.breaks.size; return made.strands.length === 1 ? I18N.T('One strand, {1} crossings', n) : I18N.T('{1} strands, {2} crossings', made.strands.length, n); },
      pointer: gtkPointer,
      draw(h, P, st) {
        const made = gtkMake(P, h.R), plan = made.plan, V = plan.verts, colour = i => (h.pal ? h.fill(i) : GTK_COLOURS[i % GTK_COLOURS.length]);
        if (!plan.cells.length) { h.square(h.R * 0.96); return I18N.T('No cells yet. Click in the drawing to add some.'); }
        const seg = e => [V[plan.edges[e].a][0], V[plan.edges[e].a][1], V[plan.edges[e].b][0], V[plan.edges[e].b][1]], rim = plan.edges.map((e, i) => i).filter(i => plan.edges[i].cells.length === 1);
        const count = made.strands.length, cross = plan.cross.length - made.breaks.size, note = I18N.mark([count === 1 ? I18N.T('One single strand, {1} crossings, {2} breaks.', cross, made.breaks.size) : I18N.T('{1} strands, {2} crossings, {3} breaks.', count, cross, made.breaks.size)].join(' '));
        if (st < 4) { h.guide(st === 0 ? 1 : 0.6, []).lines(plan.cross.map(seg)); if (st === 0) h.ink(1.4); h.lines(rim.map(seg)); }
        if (st === 0) return note;
        if (st === 1) {
          const list = []; plan.cells.forEach((cell, i) => plan.rim[i].forEach((e, j) => { const two = plan.rim[i][(j + 1) % cell.length]; list.push([plan.edges[e].mid[0], plan.edges[e].mid[1], plan.edges[two].mid[0], plan.edges[two].mid[1]]); }));
          h.thin(0.75).lines(list); h.dots(plan.cross.map(e => plan.edges[e].mid), Math.max(0.3, 0.06 * plan.unit)); return note;
        }
        if (st === 2) {
          h.thin(0.35); made.lines.forEach(line => h.poly(line.pts, true));
          h.ink(3).lines([...made.breaks].map(([e, kind]) => { const s = seg(e), m = plan.edges[e].mid; if (kind === 1) return s; const k = 0.5; return [m[0] - (s[1] - m[1]) * k, m[1] + (s[0] - m[0]) * k, m[0] + (s[1] - m[1]) * k, m[1] - (s[0] - m[0]) * k]; }));
          h.dots(plan.cross.filter(e => !made.breaks.has(e)).map(e => plan.edges[e].mid), Math.max(0.25, 0.05 * plan.unit)); return note;
        }
        if (st === 3) { made.lines.forEach((line, i) => { h.colour(colour(i), 2.2); h.poly(line.pts, true); }); return note; }
        const line = P.style === 'line';
        if (!line && P.colour !== 'none') made.pieces.forEach(piece => gthFill(h, piece.loops, P.colour === 'strand' ? colour(piece.strand) : h.pal ? h.fill(0) : '#e6d3a3'));
        if (line) made.pieces.forEach(piece => { if (P.colour === 'strand') h.colour(colour(piece.strand), 2.6 * P.edge); else h.ink(2.6 * P.edge); h.polys(piece.loops, !piece.open); });
        else h.ink(1.3 * P.edge).polys(made.pieces.flatMap(piece => piece.loops), true);
        if (P.rim) h.ink(1.6).lines(rim.map(seg));
        return note;
      }
    });
