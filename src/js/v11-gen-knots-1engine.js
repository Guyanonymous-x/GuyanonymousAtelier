    /**
     * ============================================================================
     * V11 CELTIC KNOT DESIGNER, the engine: Guy's own app Celtic Knots (C#) in JavaScript, rule for rule
     *
     * Places are counted in half squares: square (c, r) has its middle at (2c+1, 2r+1). Strands cross in the middle of each side between two
     * squares, so at places where x + y is odd. All lengths in the engine are in these units; mm come in v11-gen-knots-2design.js.
     *
     * 1. A design    ckdDesign(W, H): { W, H, sq, me, ri, co, cuts, extras, corners, width, gap, line, weave, size }
     *      sq    [c + r * W]             1: this square is part of the knot
     *      me    [x + y * (2W + 1)]      what two strands do there: 0 cross, 1 turn away sideways, like )(  2 turn away up and down
     *      ri    the same places         1: the strand that rises to the right is on top
     *      co    [(c + r * W) * 8 + piece * 2 + half]   the colour, 0 = none of its own, else 0x1000000 + rgb
     *      cuts  [(c + r * W) * 4 + piece]              1 = cut in the middle, 2 and 4 = the first or second half is gone
     *      extras  ropes laid by hand { pts, flips, freed, closed, first, col, from, to }: never changed, only replaced
     *      size  mm: the width of the whole knot, only for the tools that must keep a millimetre a millimetre
     *    Pieces of a square: 0 top-right, 1 right-bottom, 2 bottom-left, 3 left-top. A half as one number: ckdKey.
     * 2. Strands     ckdTrace(d): every strand from end to end, or round until it meets itself
     * 3. Lines       ckdCourses(d, strands, corners): the middle line of each strand, and everywhere that they cross
     * 4. The figure  ckdFigure(d): the bands that stop where they go under, and all that the tools need (find, cut, add, turn, make longer)
     * 5. Patterns    CKD_PATTERNS, chance (ckdChance), symmetry (ckdImages, ckdMoves, ckdMatch)
     * 6. Text        ckdWrite, ckdRead: the text that the app puts in its SVG files, so that both open the same files
     * Names that start with ckd are for the files v11-gen-knots-*.js and v11-ui-knots.js. For others: ckdStrands(P), see v11-gen-knots-2design.js.
     * ============================================================================
     */
    const CKD_PALETTE = [0x1F8A5B, 0xC9922E, 0xB23A34, 0x2C6FB0, 0x7B4EA3, 0x2BA3A0, 0xD9652B, 0x8A9A2F, 0xC0568D, 0x6B4A2F, 0x8C949C, 0xEFE6CF];
    const CKD_LEAST = 2, CKD_MOST = 40, CKD_OWN = 0x1000000;

    /* ======================== small sums with points [x, y] ======================== */
    const ckdFar = (p, q) => Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]));
    const ckdFar2 = (p, q) => (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]);
    const ckdOn = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];     // from p towards q
    const ckdUnit = (x, y) => { const len = Math.sqrt(x * x + y * y) || 1e-300; return [x / len, y / len]; };
    const ckdX = (u, v) => u[0] * v[1] - u[1] * v[0], ckdDot = (u, v) => u[0] * v[0] + u[1] * v[1];
    // Turns a point clockwise (y points down) round another one
    function ckdTurn(p, round, degrees) {
      if (!degrees) return p;
      const c = Math.cos(degrees * Math.PI / 180), s = Math.sin(degrees * Math.PI / 180), x = p[0] - round[0], y = p[1] - round[1];
      return [round[0] + x * c - y * s, round[1] + x * s + y * c];
    }
    const ckdBend = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.abs(Math.atan2(ckdX(u, v), ckdDot(u, v))) * 180 / Math.PI; };
    const ckdWay = line => { let sum = 0; for (let i = 1; i < line.length; i++) sum += ckdFar(line[i], line[i - 1]); return sum; };
    // The one with the smallest value, the first of equals
    function ckdLeast(list, value) { let best = null, low = Infinity; list.forEach(one => { const v = value(one); if (v < low) { low = v; best = one; } }); return best; }
    function ckdBoxOf(points, box) { const b = box || [Infinity, Infinity, -Infinity, -Infinity]; points.forEach(p => { if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; }); return b; }

    /* ======================== 1. the design ======================== */
    function ckdDesign(W, H) {
      const d = { W, H, sq: new Uint8Array(W * H).fill(1), me: new Uint8Array((2 * W + 1) * (2 * H + 1)), ri: new Uint8Array((2 * W + 1) * (2 * H + 1)), co: new Int32Array(W * H * 8), cuts: new Uint8Array(W * H * 4), extras: [], corners: 0, width: 0.62, gap: 0.04, line: 0.05, weave: 0, size: 100 };
      ckdWeave(d, 0); return d;
    }
    function ckdCopy(d) { return Object.assign({}, d, { sq: d.sq.slice(), me: d.me.slice(), ri: d.ri.slice(), co: d.co.slice(), cuts: d.cuts.slice(), extras: d.extras.slice() }); }
    // Every place inside the grid where strands can meet, row by row
    function ckdPlaces(d) { const out = []; for (let y = 1; y < 2 * d.H; y++) for (let x = 1 + y % 2; x < 2 * d.W; x += 2) out.push([x, y]); return out; }
    const ckdAt = (d, x, y) => x + y * (2 * d.W + 1);
    const ckdHas = (d, c, r) => c >= 0 && r >= 0 && c < d.W && r < d.H && d.sq[c + r * d.W] === 1;
    // Both squares beside this place are part of the knot, so two strands meet here
    function ckdOpen(d, x, y) { return y % 2 === 0 ? ckdHas(d, (x - 1) / 2, y / 2 - 1) && ckdHas(d, (x - 1) / 2, y / 2) : ckdHas(d, x / 2 - 1, (y - 1) / 2) && ckdHas(d, x / 2, (y - 1) / 2); }
    const ckdMeets = (d, x, y) => (ckdOpen(d, x, y) ? d.me[ckdAt(d, x, y)] : y % 2 === 0 ? 2 : 1);
    function ckdWoven(weave, x, y) {
      const up = (x + y - 1) / 2, down = (x - y - 1) / 2, mod = (a, b) => ((a % b) + b) % b;   // which rising and which falling strand this is
      switch (weave) {
        case 0: return mod(up + down, 2) === 0;
        case 1: return mod(up + down, 4) < 2;
        case 2: return mod(up + down, 3) !== 0;
        case 3: return ((mod(up, 4) >> 1) + (mod(down, 4) >> 1)) % 2 === 0;
        case 4: return mod(up + 2 * down, 5) !== 0;
        default: return true;
      }
    }
    function ckdWeave(d, weave) { d.weave = weave; for (let y = 1; y < 2 * d.H; y++) for (let x = 1 + y % 2; x < 2 * d.W; x += 2) d.ri[ckdAt(d, x, y)] = ckdWoven(weave, x, y) ? 1 : 0; }
    // The same knot on a larger or smaller grid, changed at the right and the bottom
    function ckdResized(from, W, H) {
      const d = Object.assign(ckdDesign(W, H), { corners: from.corners, width: from.width, gap: from.gap, line: from.line, size: from.size, extras: from.extras.slice() }); ckdWeave(d, from.weave);
      for (let r = 0; r < Math.min(H, from.H); r++) for (let c = 0; c < Math.min(W, from.W); c++) {
        const a = c + r * W, b = c + r * from.W; d.sq[a] = from.sq[b];
        for (let i = 0; i < 8; i++) d.co[8 * a + i] = from.co[8 * b + i];
        for (let i = 0; i < 4; i++) d.cuts[4 * a + i] = from.cuts[4 * b + i];
      }
      ckdPlaces(from).forEach(([x, y]) => { if (x < 2 * W && y < 2 * H && ckdOpen(from, x, y)) { d.me[ckdAt(d, x, y)] = from.me[ckdAt(from, x, y)]; d.ri[ckdAt(d, x, y)] = from.ri[ckdAt(from, x, y)]; } });
      // an added rope that hung on a cut which is gone now has a loose end there
      const kept = key => (key >= 0 && ((key >> 9) >= W || ((key >> 3) & 63) >= H) ? -1 : key);
      d.extras = d.extras.map(e => (kept(e.from) === e.from && kept(e.to) === e.to ? e : Object.assign({}, e, { from: kept(e.from), to: kept(e.to) })));
      return d;
    }

    /* ---------------- pieces and halves ---------------- */
    const CKD_STARTS = [[0, -1, 1, 1], [1, 0, -1, 1], [0, 1, -1, -1], [-1, 0, 1, -1]];   // per piece: from the middle of the square, then the direction
    const ckdKey = (c, r, p, h) => (((c << 6 | r) << 2 | p) << 1) | h;
    // The half that leaves place (x, y) in a direction
    function ckdHalf(x, y, dx, dy) {
      const mx = y % 2 === 0 ? x : x + dx, my = y % 2 === 0 ? y + dy : y, c = (mx - 1) >> 1, r = (my - 1) >> 1;
      const sx = 2 * x + dx - 2 * mx, sy = 2 * y + dy - 2 * my, p = sx > 0 ? (sy < 0 ? 0 : 1) : sy > 0 ? 2 : 3;   // the corner of the square that this piece cuts off
      return ckdKey(c, r, p, x === 2 * c + 1 + CKD_STARTS[p][0] && y === 2 * r + 1 + CKD_STARTS[p][1] ? 0 : 1);
    }
    const ckdCell = (d, key) => (key >> 9) + (key >> 3 & 63) * d.W;
    const ckdGone = (d, key) => (d.cuts[4 * ckdCell(d, key) + (key >> 1 & 3)] & (2 << (key & 1))) !== 0;
    const ckdTake = (d, key) => { d.cuts[4 * ckdCell(d, key) + (key >> 1 & 3)] |= 2 << (key & 1); };
    // Two ropes of the grid cross here, and none of them was taken away
    const ckdCrosses = (d, x, y) => ckdOpen(d, x, y) && d.me[ckdAt(d, x, y)] === 0 && !ckdGone(d, ckdHalf(x, y, 1, 1)) && !ckdGone(d, ckdHalf(x, y, 1, -1)) && !ckdGone(d, ckdHalf(x, y, -1, 1)) && !ckdGone(d, ckdHalf(x, y, -1, -1));
    // The half that a rope runs on into at the place beside this half
    function ckdPartner(d, key) {
      const c = key >> 9, r = key >> 3 & 63, s = CKD_STARTS[key >> 1 & 3], h = key & 1, x = 2 * c + 1 + s[0] + h * s[2], y = 2 * r + 1 + s[1] + h * s[3];
      let dx = h === 0 ? -s[2] : s[2], dy = h === 0 ? -s[3] : s[3]; const m = ckdMeets(d, x, y); if (m === 2) dy = -dy; else if (m === 1) dx = -dx;
      return ckdHalf(x, y, dx, dy);
    }

    /* ======================== 2. the strands ======================== */
    /**
     * Every strand: { closed, col, parts: [part] }. A part is a stretch on the grid, or an added rope:
     *   { steps: [{ x, y, dx, dy, m, over }], last (what happens at the place after the last step), from, to (the halves where it ends), extra: -1, closed, back }
     */
    function ckdTrace(d) {
      const W = d.W, H = d.H, cut = d.cuts.slice(), seen = new Uint8Array(W * H * 8), strands = [], open = [];
      const step = (x, y, dx, dy) => ({ x, y, dx, dy, m: ckdMeets(d, x, y), over: (dx * dy < 0) === (d.ri[ckdAt(d, x, y)] === 1) });
      // a half needs the one it runs into: where that is gone, this one is too
      if (d.cuts.some(v => v > 1)) for (let c = 0; c < W; c++) for (let r = 0; r < H; r++) for (let p = 0; p < 4; p++) for (let h = 0; h < 2; h++) {
        const at = c + r * W; if (!d.sq[at] || !(d.cuts[4 * at + p] & (2 << h))) continue;
        const o = ckdPartner(d, ckdKey(c, r, p, h)); cut[4 * ckdCell(d, o) + (o >> 1 & 3)] |= 2 << (o & 1);
      }
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (let p = 0; p < 4; p++) for (let h = 0; h < 2; h++) {
        const at = c + r * W; if (!d.sq[at] || cut[4 * at + p] === 0 || (cut[4 * at + p] & (2 << h)) || seen[8 * at + p * 2 + h]) continue;
        seen[8 * at + p * 2 + h] = 1;
        const s = CKD_STARTS[p]; let dx = s[2], dy = s[3], x = 2 * c + 1 + s[0], y = 2 * r + 1 + s[1]; if (h === 0) { x += dx; y += dy; dx = -dx; dy = -dy; }
        const part = { from: ckdKey(c, r, p, h), to: -1, last: 0, extra: -1, closed: false, back: false, steps: [step(x, y, dx, dy)] };
        while (part.to < 0) {
          x += dx; y += dy; const m = ckdMeets(d, x, y); if (m === 2) dy = -dy; else if (m === 1) dx = -dx;
          part.steps.push(step(x, y, dx, dy));
          const k = ckdHalf(x, y, dx, dy), cell = ckdCell(d, k), piece = k >> 1 & 3; seen[8 * cell + piece * 2 + (k & 1)] = 1;
          if (cut[4 * cell + piece] !== 0) { part.to = k; part.last = ckdMeets(d, x + dx, y + dy); } else seen[8 * cell + piece * 2 + 1 - (k & 1)] = 1;
        }
        open.push(part);
      }
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (let p = 0; p < 4; p++) {
        const at = c + r * W; if (!d.sq[at] || cut[4 * at + p] !== 0 || seen[8 * at + p * 2]) continue;
        const s = CKD_STARTS[p], part = { from: -1, to: -1, last: 0, extra: -1, closed: true, back: false, steps: [] }; let x = 2 * c + 1 + s[0], y = 2 * r + 1 + s[1], dx = s[2], dy = s[3];
        for (;;) {
          const k = ckdHalf(x, y, dx, dy), cell = 8 * ckdCell(d, k) + (k >> 1 & 3) * 2; if (seen[cell]) break;
          seen[cell] = seen[cell + 1] = 1; part.steps.push(step(x, y, dx, dy));
          x += dx; y += dy; const m = ckdMeets(d, x, y); if (m === 2) dy = -dy; else if (m === 1) dx = -dx;
        }
        strands.push({ closed: true, col: d.co[8 * at + p * 2], parts: [part] });
      }
      // cut ropes and added ones are joined end to end
      const ends = new Map(); open.forEach((part, i) => { ends.set(part.from, 2 * i); ends.set(part.to, 2 * i + 1); });
      d.extras.forEach((e, i) => { if (e.closed) strands.push({ closed: true, col: e.col, parts: [{ from: -1, to: -1, extra: i, closed: true, back: false }] }); else open.push({ from: e.from, to: e.to, extra: i, closed: false, back: false }); });
      const link = new Int32Array(2 * open.length).fill(-1), used = new Uint8Array(open.length);
      open.forEach((part, i) => { for (let end = 0; end < 2 && part.extra >= 0; end++) { const key = end === 0 ? part.from : part.to, at = key < 0 ? undefined : ends.get(key); if (at === undefined || link[at] >= 0) continue; link[at] = 2 * i + end; link[2 * i + end] = at; } });
      for (let i = 0; i < open.length; i++) {
        if (used[i]) continue;
        let start = 2 * i; while (link[start] >= 0) { start = link[start] ^ 1; if (start === 2 * i) break; }
        const strand = { closed: link[start] >= 0, col: 0, parts: [] }; let now = start;
        do { const part = open[now >> 1]; used[now >> 1] = 1; part.back = now % 2 === 1; strand.parts.push(part); now = link[now ^ 1]; } while (now >= 0 && now !== start);
        const own = strand.parts[0]; strand.col = own.extra >= 0 ? d.extras[own.extra].col : d.co[8 * ckdCell(d, own.from) + (own.from & 7)];
        strands.push(strand);
      }
      return strands;
    }
    // How many places of the grid a strand passes
    const ckdSteps = strand => strand.parts.reduce((sum, part) => sum + (part.steps ? part.steps.length - (part.closed ? 0 : 1) : 0), 0);
    function ckdHalves(strand) {
      const out = [];
      strand.parts.forEach(part => { if (part.steps) part.steps.forEach((s, i) => { const near = ckdHalf(s.x, s.y, s.dx, s.dy); if (part.closed || i > 0) out.push(near); if (part.closed || i < part.steps.length - 1) out.push(near ^ 1); }); });
      return out;
    }
    function ckdPaint(d, strand, col) {
      ckdHalves(strand).forEach(k => { d.co[8 * ckdCell(d, k) + (k & 7)] = col; });
      strand.parts.forEach(part => { if (part.extra >= 0 && d.extras[part.extra].col !== col) d.extras[part.extra] = Object.assign({}, d.extras[part.extra], { col }); });
      strand.col = col;
    }
    // After a change every strand gets one colour: the one most of it already had
    function ckdSettle(d) {
      const strands = ckdTrace(d);
      strands.forEach(strand => {
        const had = new Map(), add = col => { if (col) had.set(col, (had.get(col) || 0) + 1); }; ckdHalves(strand).forEach(k => add(d.co[8 * ckdCell(d, k) + (k & 7)])); strand.parts.forEach(part => { if (part.extra >= 0) add(d.extras[part.extra].col); });
        let most = 0, best = 0; had.forEach((n, col) => { if (n > most) { most = n; best = col; } }); ckdPaint(d, strand, best);
      });
      return strands;
    }
    // Makes a piece whole again, with what it runs into on both sides
    function ckdMend(d, c, r, p) { d.cuts[4 * (c + r * d.W) + p] = 0; for (let h = 0; h < 2; h++) { const o = ckdPartner(d, ckdKey(c, r, p, h)); d.cuts[4 * ckdCell(d, o) + (o >> 1 & 3)] &= ~(2 << (o & 1)); } }
    function ckdMendAll(d) { d.cuts.fill(0); d.extras = d.extras.filter(e => !e.freed); }
    function ckdRemove(d, strand) { ckdHalves(strand).forEach(k => ckdTake(d, k)); const gone = new Set(strand.parts.map(part => part.extra)); d.extras = d.extras.filter((e, i) => !gone.has(i)); }
    // Takes away the rest of a part, from the middle of one step on (or all of it: step -1). ahead: in its own direction. Gives the half that is the new end
    function ckdCutOff(d, part, step, ahead) {
      let kept = -1; const n = part.steps.length;
      part.steps.forEach((s, i) => {
        const near = ckdHalf(s.x, s.y, s.dx, s.dy);
        if (i === step) { kept = ahead ? near : near ^ 1; ckdTake(d, kept ^ 1); } else if (step < 0 || ahead === i > step) { if (i > 0) ckdTake(d, near); if (i < n - 1) ckdTake(d, near ^ 1); }
      });
      return kept;
    }

    /* ======================== 3. the lines ======================== */
    const CKD_FINE = 16;       // points for each bend
    const ckdFromEdge = d => d.width / 2 + d.line / 2 + 0.06;
    function ckdCurve(points, a, p, q, b) { for (let i = 1; i < CKD_FINE; i++) { const t = i / CKD_FINE, u = 1 - t, k0 = u * u * u, k1 = 3 * u * u * t, k2 = 3 * u * t * t, k3 = t * t * t; points.push([a[0] * k0 + p[0] * k1 + q[0] * k2 + b[0] * k3, a[1] * k0 + p[1] * k1 + q[1] * k2 + b[1] * k3]); } }
    const ckdBeside = (x, y, dx, dy, m, far) => [x + (m === 1 ? dx * far : 0), y + (m === 2 ? dy * far : 0)];
    const ckdHeading = (dx, dy, m) => (m === 2 ? [dx, 0] : m === 1 ? [0, dy] : [dx / Math.SQRT2, dy / Math.SQRT2]);
    // From one place to the next, both included. corners: 0 round, 1 square outside, 2 straight lines and angles
    function ckdPiece(s, next, corners, fromEdge) {
      const a = ckdBeside(s.x, s.y, s.dx, s.dy, s.m, fromEdge), b = ckdBeside(s.x + s.dx, s.y + s.dy, -s.dx, -s.dy, next, fromEdge), u = ckdHeading(s.dx, s.dy, s.m), v = ckdHeading(s.dx, s.dy, next), points = [a], ab = [b[0] - a[0], b[1] - a[1]];
      if (s.m === 0 && next === 0) { points.push(b); return points; }   // straight on
      if (s.m === next) {   // out and back, like an S
        const along = ckdDot(ab, u), across = Math.abs(ckdX(ab, u));
        if (corners === 2) { const lead = (along - across) / 2; if (across > 1e-6) points.push([a[0] + u[0] * lead, a[1] + u[1] * lead], [b[0] - u[0] * lead, b[1] - u[1] * lead]); }
        else ckdCurve(points, a, [a[0] + u[0] * along * 0.5, a[1] + u[1] * along * 0.5], [b[0] - v[0] * along * 0.5, b[1] - v[1] * along * 0.5], b);
      } else {   // both directions meet in one point: turn there, sharply or in a curve
        const t = ckdX(ab, v) / ckdX(u, v), corner = [a[0] + u[0] * t, a[1] + u[1] * t], right = s.m !== 0 && next !== 0;
        if (corners === 2 || (corners === 1 && right)) points.push(corner); else { const k = right ? 0.5523 : 0.64; ckdCurve(points, a, ckdOn(a, corner, k), ckdOn(b, corner, k), b); }
      }
      points.push(b); return points;
    }
    // What is left of a piece that is cut in the middle: a little less than half
    function ckdLess(piece, second) {
      if (second) piece.reverse();
      let left = ckdWay(piece) / 2 - 0.07; const kept = [piece[0]];
      for (let i = 1; i < piece.length; i++) { const len = ckdFar(piece[i], piece[i - 1]); if (len >= left - 1e-9) { kept.push(ckdOn(piece[i - 1], piece[i], left / len)); break; } kept.push(piece[i]); left -= len; }
      if (second) kept.reverse(); return kept;
    }
    // A stretch on the grid: { pts, places: the points where it passes a place (if not closed, from its second step on), middles }
    function ckdStretch(part, corners, fromEdge) {
      const pts = [], places = [], middles = [], n = part.steps.length;
      part.steps.forEach((s, i) => {
        let piece = ckdPiece(s, i + 1 < n ? part.steps[i + 1].m : part.closed ? part.steps[0].m : part.last, corners, fromEdge);
        if (!part.closed && i > 0 && i < n - 1) { let left = ckdWay(piece) / 2, at = 1; while (at < piece.length - 1 && ckdFar(piece[at], piece[at - 1]) < left) { left -= ckdFar(piece[at], piece[at - 1]); at++; } middles.push({ step: i, at: ckdOn(piece[at - 1], piece[at], left / ckdFar(piece[at], piece[at - 1])) }); }
        if (!part.closed && i === 0) piece = ckdLess(piece, true); else places.push(pts.length);
        if (!part.closed && i === n - 1) piece = ckdLess(piece, false); else piece.pop();
        for (const p of piece) pts.push(p);
      });
      if (!part.back) return { pts, places, middles };
      return { pts: pts.reverse(), places: places.reverse().map(i => pts.length - 1 - i), middles };
    }
    // A smooth line through all points (Catmull-Rom, spaced by distance so that it makes no loops of its own)
    function ckdSmooth(p, closed, lead, trail) {
      const n = p.length, line = [], past = (u, v) => [2 * u[0] - v[0], 2 * u[1] - v[1]];
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const b = p[i], c = p[(i + 1) % n], a = i > 0 ? p[i - 1] : closed ? p[n - 1] : lead || past(b, c), e = i + 2 < n ? p[i + 2] : closed ? p[(i + 2) % n] : trail || past(c, b);
        const t1 = Math.sqrt(Math.max(1e-4, ckdFar(b, a))), t2 = t1 + Math.sqrt(Math.max(1e-4, ckdFar(c, b))), t3 = t2 + Math.sqrt(Math.max(1e-4, ckdFar(e, c))), count = Math.max(1, Math.ceil(ckdFar(c, b) / 0.1));
        for (let k = 0; k < count; k++) {
          const t = t1 + (t2 - t1) * k / count, mix = (x, y, s0, s1) => ckdOn(x, y, (t - s0) / (s1 - s0)), ab = mix(a, b, 0, t1), bc = mix(b, c, t1, t2), ce = mix(c, e, t2, t3);
          line.push(mix(mix(ab, bc, 0, t2), mix(bc, ce, t1, t3), t1, t2));
        }
      }
      if (!closed) line.push(p[n - 1]); return line;
    }
    /**
     * The middle line of a strand: { strand, closed, pts, own (the added rope that the line after each point belongs to, or -1), half (how wide it is there:
     * 1, less at a rounded end), cross: [crossing], at (how far each point is from the first; one more than there are points if closed), len, middles }
     * A crossing is one strand's side of it: { course, index (the point on the line), over, flipped (by hand, on an added rope), x, y (its place, -1 for added
     * ropes), extra, at, reach (how far along the lines the two can touch), twin (the other strand's side), part (the added rope this side runs on), natural }
     */
    function ckdCourse(d, strand, corners, number) {
      const c = { strand, closed: strand.closed, pts: [], own: [], half: [], cross: [], at: null, len: 0, middles: [] }, fromEdge = ckdFromEdge(d), rows = strand.parts.map(p => (p.extra < 0 ? ckdStretch(p, corners, fromEdge) : null)), n = rows.length;
      // added ropes next: they begin where the others end, in the same direction
      strand.parts.forEach((part, i) => {
        if (rows[i]) return;
        const e = d.extras[part.extra], points = part.back ? e.pts.slice().reverse() : e.pts.slice(), beside = k => (k >= 0 && k < n ? rows[k] : c.closed && n > 1 ? rows[(k + n) % n] : null), before = part.closed ? null : beside(i - 1), after = part.closed ? null : beside(i + 1); let lead = null, trail = null;
        if (before) { const q = before.pts, p0 = points[0] = q[q.length - 1], u = ckdUnit(q[q.length - 2][0] - p0[0], q[q.length - 2][1] - p0[1]), k = Math.min(0.8, ckdFar(points[1], p0)); lead = [p0[0] + u[0] * k, p0[1] + u[1] * k]; }
        if (after) { const q = after.pts, last = points.length - 1, p1 = points[last] = q[0], u = ckdUnit(q[1][0] - p1[0], q[1][1] - p1[1]), k = Math.min(0.8, ckdFar(points[last - 1], p1)); trail = [p1[0] + u[0] * k, p1[1] + u[1] * k]; }
        rows[i] = { pts: ckdSmooth(points, part.closed, lead, trail), places: [], middles: [] };
      });
      rows.forEach((row, i) => {
        const part = strand.parts[i]; row.middles.forEach(m => c.middles.push({ part: i, step: m.step, at: m.at }));
        const skip = c.pts.length > 0 ? 1 : 0, from = c.pts.length - skip;   // it begins at the point where the last one ended
        if (skip) c.own[c.own.length - 1] = part.extra;
        for (let k = skip; k < row.pts.length; k++) { c.pts.push(row.pts[k]); c.own.push(part.extra); }
        row.places.forEach((place, k) => { const s = part.steps[part.closed ? k : part.back ? row.places.length - k : k + 1]; if (s.m === 0) c.cross.push({ course: number, index: 0, along: from + place, x: s.x, y: s.y, over: s.over, flipped: false, extra: -1, at: [s.x, s.y], reach: 1.5, twin: null, part: -1, natural: null }); });
      });
      if (c.closed && n > 1) { c.pts.pop(); c.own.pop(); }   // the last point is the first one
      c.half = c.pts.map(() => 1); if (!c.closed) ckdRoundEnds(c, 0.4 * d.width / 2);
      return c;
    }
    const ckdLines = c => (c.closed ? c.pts.length : c.pts.length - 1), ckdNext = (c, i) => c.pts[i + 1 < c.pts.length ? i + 1 : 0];
    // Narrows both ends to a round tip, with enough points to look round
    function ckdRoundEnds(c, deep) {
      const at = [0]; for (let i = 1; i < c.pts.length; i++) at.push(at[i - 1] + ckdFar(c.pts[i], c.pts[i - 1])); const length = at[at.length - 1]; deep = Math.min(deep, length / 2.1);
      const want = [];   // where, how wide, which point it was
      for (let k = 0; k <= 8; k++) { const f = k * Math.PI / 16; want.push([deep * (1 - Math.cos(f)), Math.sin(f), -1], [length - deep * (1 - Math.cos(f)), Math.sin(f), -1]); }
      at.forEach((v, i) => { if (v > deep * 1.001 && v < length - deep * 1.001) want.push([v, 1, i]); }); want.sort((a, b) => a[0] - b[0]);
      const pts = [], own = [], half = [], moved = new Map(); let s = 0;
      want.forEach(w => { while (s < at.length - 2 && at[s + 1] <= w[0]) s++; if (w[2] >= 0) moved.set(w[2], pts.length); pts.push(ckdOn(c.pts[s], c.pts[s + 1], Math.max(0, Math.min(1, (w[0] - at[s]) / (at[s + 1] - at[s]))))); own.push(c.own[s]); half.push(w[1]); });
      c.pts = pts; c.own = own; c.half = half; c.cross = c.cross.filter(k => moved.has(k.along)); c.cross.forEach(k => { k.along = moved.get(k.along); });
    }
    // Puts a point at every crossing, and measures
    function ckdMeasure(c) {
      c.cross.sort((a, b) => a.along - b.along); const pts = [], own = [], half = [], n = c.pts.length; let next = 0;
      for (let i = 0; i < n; i++) {
        pts.push(c.pts[i]); own.push(c.own[i]); half.push(c.half[i]);
        for (; next < c.cross.length && c.cross[next].along < i + 1; next++) {
          const k = c.cross[next]; if (k.along > i && ckdFar(k.at, ckdNext(c, i)) <= 1e-6 && ckdFar(k.at, c.pts[i]) > 1e-6) { k.index = i + 1 < n ? pts.length : 0; continue; }   // it is the next point
          if (ckdFar(k.at, pts[pts.length - 1]) > 1e-6 && k.along > i) { pts.push(k.at); own.push(c.own[i]); half.push(c.half[i] + (c.half[(i + 1) % n] - c.half[i]) * (k.along - i)); }
          k.index = pts.length - 1;
        }
      }
      c.pts = pts; c.own = own; c.half = half; c.at = [0]; for (let i = 0; i < ckdLines(c); i++) c.at.push(c.at[i] + ckdFar(ckdNext(c, i), pts[i])); c.len = c.at[c.at.length - 1];
    }
    // Finds where added ropes cross anything, and decides who is on top
    function ckdMeet(d, all) {
      const cells = new Map(), round = (c, i, act) => { const a = all[c].pts[i], b = ckdNext(all[c], i), x1 = Math.floor(Math.max(a[0], b[0])), y1 = Math.floor(Math.max(a[1], b[1])); for (let x = Math.floor(Math.min(a[0], b[0])); x <= x1; x++) for (let y = Math.floor(Math.min(a[1], b[1])); y <= y1; y++) act(x * 100003 + y); };
      all.forEach((course, c) => { for (let i = 0; i < ckdLines(course); i++) round(c, i, key => { const cell = cells.get(key); if (cell) cell.push([c, i]); else cells.set(key, [[c, i]]); }); });
      all.forEach((course, c) => {
        for (let i = 0; i < ckdLines(course); i++) {
          if (course.own[i] < 0) continue;
          const a = course.pts[i], b = ckdNext(course, i), u = [b[0] - a[0], b[1] - a[1]], seen = new Set();
          round(c, i, key => cells.get(key).forEach(([o, j]) => {
            const other = all[o], name = o * 10000000 + j; if ((other.own[j] >= 0 && (o < c || (o === c && j <= i))) || seen.has(name)) return; seen.add(name);   // found from the other side
            if (o === c && (Math.abs(i - j) < 2 || (course.closed && Math.abs(i - j) > ckdLines(course) - 2))) return;
            const p = other.pts[j], q = ckdNext(other, j), v = [q[0] - p[0], q[1] - p[1]], w = [p[0] - a[0], p[1] - a[1]], cross = ckdX(u, v); if (Math.abs(cross) < 1e-9) return;
            let t = ckdX(w, v) / cross, r = ckdX(w, u) / cross; if (t < -1e-9 || t > 1 + 1e-9 || r < -1e-9 || r > 1 + 1e-9) return;
            t = Math.max(0, Math.min(1, t)); r = Math.max(0, Math.min(1, r)); let here = i + t, there = j + r;   // a crossing right on a point of a line is found from the lines on both sides of it
            if (course.closed && here >= course.pts.length) here = 0; if (other.closed && there >= other.pts.length) there = 0;
            const same = (x, y) => Math.abs(x - y) < 1e-6; if (course.cross.some(k => k.extra >= 0 && k.twin.course === o && ((same(k.along, here) && same(k.twin.along, there)) || (o === c && same(k.along, there) && same(k.twin.along, here))))) return;
            const reach = Math.min(4, 1.2 / Math.max(0.3, Math.abs(cross) / Math.hypot(u[0], u[1]) / Math.hypot(v[0], v[1]))), at = [a[0] + u[0] * t, a[1] + u[1] * t];
            const one = { course: c, index: 0, along: here, x: -1, y: 0, over: false, flipped: false, extra: -1, at, reach, twin: null, part: course.own[i], natural: null }, two = Object.assign({}, one, { course: o, along: there, part: other.own[j], twin: one });
            one.twin = two; one.extra = two.extra = two.part < 0 ? one.part : Math.min(one.part, two.part); course.cross.push(one); other.cross.push(two);
          }));
        }
      });
      // along each added rope: over, under, over, under, as far as earlier ones leave the choice
      const home = new Map(); all.forEach(c => c.strand.parts.forEach(part => { if (part.extra >= 0) home.set(part.extra, { course: c, back: part.back }); }));
      d.extras.forEach((rope, e) => {
        const mine = home.get(e).course.cross.filter(k => k.part === e).sort((a, b) => a.along - b.along); if (home.get(e).back) mine.reverse(); let last = !rope.first;
        mine.forEach(k => { if (k.natural === null) { k.natural = !last; k.twin.natural = last; } last = k.natural; });
        const own = mine.filter(k => k.extra === e); rope.flips.forEach(flip => { const k = ckdLeast(own, q => ckdFar2(q.at, flip)); if (k && ckdFar(k.at, flip) < 0.5) k.flipped = k.twin.flipped = !k.flipped; });
      });
      all.forEach(c => c.cross.forEach(k => { if (k.extra >= 0) k.over = k.natural !== k.flipped; }));
    }
    // The lines of all strands, and everywhere that they cross
    function ckdCourses(d, strands, corners) {
      const all = strands.map((s, i) => ckdCourse(d, s, corners, i)), waiting = new Map();
      all.forEach(c => c.cross.forEach(k => { const place = k.x * 1000 + k.y, other = waiting.get(place); if (other) { k.twin = other; other.twin = k; } else waiting.set(place, k); }));
      all.forEach(c => { c.cross = c.cross.filter(k => k.twin); });   // the other rope was taken away
      if (d.extras.length) ckdMeet(d, all); all.forEach(ckdMeasure); return all;
    }
    // The direction of the line at one of its points
    function ckdAlong(c, i) { const n = c.pts.length, a = c.closed ? c.pts[(i + 1) % n] : c.pts[Math.min(n - 1, i + 1)], b = c.closed ? c.pts[(i + n - 1) % n] : c.pts[Math.max(0, i - 1)]; return ckdUnit(a[0] - b[0], a[1] - b[1]); }
    // The line at a fixed distance to one side, point for point
    function ckdSide(c, distance) {
      const n = c.pts.length, P = c.pts, side = new Array(n);
      for (let i = 0; i < n; i++) {
        const back = P[(i + n - 1) % n], on = P[(i + 1) % n], before = i > 0 || c.closed ? ckdUnit(P[i][0] - back[0], P[i][1] - back[1]) : ckdUnit(P[1][0] - P[0][0], P[1][1] - P[0][1]), after = i < n - 1 || c.closed ? ckdUnit(on[0] - P[i][0], on[1] - P[i][1]) : before, k = distance * c.half[i] / Math.max(0.2, 1 + ckdDot(before, after));
        side[i] = [P[i][0] + (before[1] + after[1]) * k, P[i][1] - (before[0] + after[0]) * k];
      }
      return side;
    }
    // How far a point is from this line, looking only near one of its points
    function ckdDistance(c, p, index, reach) {
      const P = c.pts, n = P.length; let best = Infinity;
      for (let way = -1; way <= 1; way += 2) {
        let gone = 0;
        for (let i = index, count = 0; gone < reach && count < n; count++) {
          let j = i + way; if (j < 0 || j >= n) { if (!c.closed) break; j = (j + n) % n; }
          const ax = P[j][0] - P[i][0], ay = P[j][1] - P[i][1], px = p[0] - P[i][0], py = p[1] - P[i][1], len2 = ax * ax + ay * ay, t = Math.max(0, Math.min(1, (px * ax + py * ay) / len2)), ex = px - ax * t, ey = py - ay * t, far = ex * ex + ey * ey;
          if (far < best) best = far; gone += Math.sqrt(len2); i = j;
        }
      }
      return Math.sqrt(best);
    }
    // The nearest point on this line, how far it is, and the number of the point before it
    function ckdNearest(c, p) {
      let best = Infinity, at = c.pts[0], index = 0;
      for (let i = 0; i < ckdLines(c); i++) { const a = c.pts[i], b = ckdNext(c, i), ax = b[0] - a[0], ay = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ax + (p[1] - a[1]) * ay) / (ax * ax + ay * ay))), q = [a[0] + ax * t, a[1] + ay * t], far = ckdFar2(p, q); if (far < best) { best = far; at = q; index = i; } }
      return { far: Math.sqrt(best), at, index };
    }

    /* ======================== 4. the figure ======================== */
    const CKD_SNAP = 0.55, CKD_SHORT = 0.6;
    // Drops the beginning of a line, up to where it comes out from under the strand on top
    function ckdTrim(line, over, at, clear) {
      let i = 0; while (i < line.length && ckdDistance(over, line[i], at.twin.index, at.reach) < clear) i++;
      if (i === 0) return; if (i === line.length) { line.length = 0; return; }
      let inside = line[i - 1], outside = line[i];
      for (let k = 0; k < 24; k++) { const half = ckdOn(inside, outside, 0.5); if (ckdDistance(over, half, at.twin.index, at.reach) < clear) inside = half; else outside = half; }
      line.splice(0, i); if (!line.length || ckdFar(line[0], outside) > 1e-6) line.unshift(outside);
    }
    /**
     * { d, strands, courses, bands, area } and the tools. area: [x0, y0, x1, y1], the grid and what hangs over its edge.
     * A band is a visible stretch of a strand, from where it comes out to where it goes under: { strand, closed (it never goes under), left, right, start, end }
     */
    function ckdFigure(d, strands) {
      strands = strands || ckdTrace(d);
      const f = { d, strands, courses: ckdCourses(d, strands, d.corners), bands: [], area: [0, 0, 2 * d.W, 2 * d.H] }, room = d.width / 2 + d.line + 0.06, clear = d.width / 2 + (d.gap > 0 ? d.line / 2 + d.gap : 0);
      f.courses.forEach((c, s) => {
        if (c.own.some(o => o >= 0)) { const b = ckdBoxOf(c.pts); f.area = [Math.min(f.area[0], b[0] - room), Math.min(f.area[1], b[1] - room), Math.max(f.area[2], b[2] + room), Math.max(f.area[3], b[3] + room)]; }
        const left = ckdSide(c, d.width / 2), right = ckdSide(c, -d.width / 2), n = c.pts.length, under = c.cross.filter(k => !k.over);
        if (!under.length && c.closed) { f.bands.push({ strand: s, closed: true, left, right }); return; }
        for (let k = c.closed ? 0 : -1; k < under.length; k++) {
          const a = k < 0 ? null : under[k], b = k + 1 < under.length ? under[k + 1] : c.closed ? under[0] : null, from = a ? a.index : 0; let to = b ? b.index : n - 1; if (to <= from && c.closed) to += n;   // null: a loose end
          const cut = line => { const part = []; for (let i = from; i <= to; i++) part.push(line[i % n]); if (a) ckdTrim(part, f.courses[a.twin.course], a, clear); part.reverse(); if (b) ckdTrim(part, f.courses[b.twin.course], b, clear); return part.reverse(); };
          const middle = cut(c.pts), band = { strand: s, closed: false, left: cut(left), right: cut(right) }; if (middle.length < 2 || band.left.length < 2 || band.right.length < 2) continue;
          band.start = middle[0]; band.end = middle[middle.length - 1]; f.bands.push(band);
        }
      });
      return f;
    }
    // The lines for the 3D rope and for sizes: always round, whatever the corners of the flat drawing
    const ckdRound = f => f.round || (f.round = f.d.corners === 0 ? f.courses : ckdCourses(f.d, f.strands, 0));
    // The width and height that the ropes have, in units, with the knot turned by angle
    function ckdExtent(f, angle) { const b = [Infinity, Infinity, -Infinity, -Infinity]; ckdRound(f).forEach(c => ckdBoxOf(angle ? c.pts.map(p => ckdTurn(p, [0, 0], angle)) : c.pts, b)); return b[0] > b[2] ? [2 * f.d.W, 2 * f.d.H] : [b[2] - b[0] + f.d.width, b[3] - b[1] + f.d.width]; }
    const ckdUnitMM = (f, angle) => f.d.size / ckdExtent(f, angle || 0)[0];   // mm for one unit

    /* ---------------- finding things ---------------- */
    // The nearest strand { s, at, index }, or null if none is under the point
    function ckdStrandAt(f, p) { let best = f.d.width / 2 + 0.2, found = null; f.courses.forEach((c, s) => { const q = ckdNearest(c, p); if (q.far < best) { best = q.far; found = { s, at: q.at, index: q.index }; } }); return found; }
    // The nearest crossing of an added rope
    function ckdCrossingAt(f, p, near) { if (!f.d.extras.length) return null; const list = []; f.courses.forEach(c => c.cross.forEach(k => { if (k.extra >= 0 && ckdFar(k.at, p) < near) list.push(k); })); return ckdLeast(list, k => ckdFar2(k.at, p)); }
    // Loose ends, where more can be added: { at, half (the cut half of the grid that ends here), extra (or the added rope), last (its last point, not its first), over, course }
    function ckdEnds(f) {
      const ends = [];
      f.courses.forEach((c, course) => { if (c.closed) return; for (let side = 0; side < 2; side++) { const part = side === 0 ? c.strand.parts[0] : c.strand.parts[c.strand.parts.length - 1], last = (side === 1) !== part.back, near = side === 0 ? c.cross[0] : c.cross[c.cross.length - 1]; ends.push({ at: c.pts[side === 0 ? 0 : c.pts.length - 1], extra: part.extra, half: part.extra >= 0 ? -1 : last ? part.to : part.from, last, over: !!near && near.over, course }); } });
      return ends;
    }
    const ckdEndAt = (f, p) => ckdLeast(ckdEnds(f).filter(e => ckdFar(e.at, p) < CKD_SNAP), e => ckdFar2(e.at, p));
    const ckdPieceAt = p => { const c = Math.floor(p[0] / 2), r = Math.floor(p[1] / 2), right = p[0] - 2 * c >= 1, low = p[1] - 2 * r >= 1; return [c, r, right ? (low ? 1 : 0) : low ? 2 : 3]; };
    const ckdIsCut = (d, c, r, p) => ckdHas(d, c, r) && d.cuts[4 * (c + r * d.W) + p] !== 0;
    // Where a click would cut or mend: a point, or null
    function ckdCutAt(f, p) {
      const hit = ckdStrandAt(f, p); if (hit && f.courses[hit.s].own[hit.index] >= 0) return hit.at;
      let q = ckdPieceAt(p); if (!ckdIsCut(f.d, q[0], q[1], q[2])) { if (!hit) return null; q = ckdPieceAt(hit.at); }
      return ckdHas(f.d, q[0], q[1]) ? [2 * q[0] + (q[2] < 2 ? 1.5 : 0.5), 2 * q[1] + (q[2] === 1 || q[2] === 2 ? 1.5 : 0.5)] : null;
    }

    /* ---------------- over and under ---------------- */
    function ckdSwap(d, k) {
      if (k.x >= 0) { d.ri[ckdAt(d, k.x, k.y)] ^= 1; return; }
      const e = d.extras[k.extra]; let flips = e.flips; if (k.flipped) { const near = ckdLeast(flips, q => ckdFar2(q, k.at)); flips = flips.filter(q => q !== near); } else flips = flips.concat([k.at]);
      d.extras[k.extra] = Object.assign({}, e, { flips });
    }
    // Puts one strand on top, or underneath, wherever it crosses another
    function ckdLift(f, d, strand, over) { f.courses[strand].cross.forEach(k => { if (k.twin.course !== strand && k.over !== over) ckdSwap(d, k); }); }
    // Weaves one strand in again, as the rule says
    function ckdReset(f, d, strand) { f.courses[strand].cross.forEach(k => { if (k.x >= 0) d.ri[ckdAt(d, k.x, k.y)] = ckdWoven(d.weave, k.x, k.y) ? 1 : 0; else if (k.flipped && (k.twin.course !== strand || k.index < k.twin.index)) ckdSwap(d, k); }); }
    // Crossings, and how many of them were changed by hand
    function ckdCount(f) { let all = 0, odd = 0; f.courses.forEach(c => c.cross.forEach(k => { if (!k.over) return; all++; if (k.x >= 0 ? (f.d.ri[ckdAt(f.d, k.x, k.y)] === 1) !== ckdWoven(f.d.weave, k.x, k.y) : k.flipped) odd++; })); return { all, odd, loose: f.courses.filter(c => !c.closed).length }; }

    /* ---------------- cutting and adding ---------------- */
    // Cuts the rope at a point, or mends it there. cut: true, false, or null for the other one. false if there is nothing to do
    function ckdCut(f, d, p, cut) {
      const hit = ckdStrandAt(f, p); if (hit && f.courses[hit.s].own[hit.index] >= 0) return cut !== false && ckdCutExtra(d, f.courses[hit.s], hit.index, hit.at);
      const [c, r, piece] = ckdPieceAt(p); if (!ckdHas(d, c, r)) return false;
      const at = 4 * (c + r * d.W) + piece, now = d.cuts[at] === 0; if (cut !== null && cut !== now) return false;
      if (now) d.cuts[at] = 1; else ckdMend(d, c, r, piece); return true;
    }
    function ckdCutExtra(d, course, index, at) {
      const e = course.own[index], old = d.extras[e], back = course.strand.parts.find(p => p.extra === e).back, n = course.pts.length; let before = [], after = [];   // its points as drawn, before and after the cut
      course.pts.forEach((p, i) => { if (course.own[i] === e || (i > 0 && course.own[i - 1] === e) || (i === 0 && course.closed && course.own[n - 1] === e)) (i <= index ? before : after).push(p); });
      const shorten = line => { while (line.length > 1 && ckdFar(line[line.length - 1], at) < 0.07) line.pop(); return line; };
      before = shorten(before); after = shorten(after.reverse()).reverse(); if (old.closed) { after = after.concat(before); before = []; }
      if (back) { const swap = before; before = after.reverse(); after = swap.reverse(); }
      const enough = line => ckdWay(line) > 0.35, list = course.cross.filter(k => k.part === e).sort((a, b) => (back ? b.index - a.index : a.index - b.index)), next = list.find(k => (back ? k.index <= index : k.index > index)), put = [];
      if (enough(before)) put.push(Object.assign({}, old, { closed: false, pts: ckdSimple(before, 0.01), to: -1 }));
      if (enough(after)) put.push(Object.assign({}, old, { closed: false, pts: ckdSimple(after, 0.01), from: -1, first: !next || next.natural }));
      d.extras.splice(e, 1, ...put); return true;
    }
    // Takes the shake out of a line drawn by hand
    function ckdEven(line) { for (let round = 0; round < 3; round++) line = line.map((p, i) => (i === 0 || i === line.length - 1 ? p : [p[0] + ((line[i - 1][0] - p[0]) + (line[i + 1][0] - p[0])) / 4, p[1] + ((line[i - 1][1] - p[1]) + (line[i + 1][1] - p[1])) / 4])); return line; }
    // As few points as describe the same line (Douglas-Peucker)
    function ckdSimple(line, off) {
      const keep = new Uint8Array(line.length), todo = [[0, line.length - 1]]; keep[0] = keep[line.length - 1] = 1;
      while (todo.length) {
        const [from, to] = todo.pop(), a = line[from], ax = line[to][0] - a[0], ay = line[to][1] - a[1], len2 = ax * ax + ay * ay; let worst = 0, gone = 0, at = -1;
        for (let i = from + 1; i < to; i++) { gone += ckdFar(line[i], line[i - 1]); const px = line[i][0] - a[0], py = line[i][1] - a[1], s = len2 < 1e-12 ? 0 : Math.max(0, Math.min(1, (px * ax + py * ay) / len2)), far = Math.hypot(px - ax * s, py - ay * s); if (far > worst) { worst = far; at = i; } }
        if (worst <= off && gone > 1.2) { at = (from + to) >> 1; worst = off + 1; }   // not too far apart, so that the curve stays put
        if (at > from && at < to && worst > off) { keep[at] = 1; todo.push([from, at], [at, to]); }
      }
      return line.filter((p, i) => keep[i]);
    }
    // Lays a rope along a path. Begun or ended at a loose end, it goes on from there. false: too short
    function ckdLay(f, d, path, col) {
      let line = path.slice(); const length = ckdWay(line); if (line.length < 2 || length < 0.4) return false;
      const tail = line[line.length - 1], a = ckdEndAt(f, line[0]), b = ckdLeast(ckdEnds(f).filter(e => (!a || e.course !== a.course || ckdFar(e.at, a.at) > 1e-9) && ckdFar(e.at, tail) < CKD_SNAP), e => ckdFar2(e.at, tail));
      if (a) line[0] = a.at; if (b) line[line.length - 1] = b.at;
      let points = ckdSimple(ckdEven(line), 0.04), rope = { pts: points, flips: [], freed: false, closed: false, first: !a || !a.over, col, from: -1, to: -1 };
      if (!a && !b && length > 3 && ckdFar(line[0], line[line.length - 1]) < CKD_SNAP) { points.pop(); rope.closed = points.length > 2; }
      if (a && a.half >= 0) rope.from = a.half; if (b && b.half >= 0) rope.to = b.half;
      if (a && a.extra >= 0 && b && b.extra === a.extra) {   // both ends of the same one: a ring
        const own = d.extras[a.extra]; points = points.slice(1, -1); if (!a.last) points.reverse(); d.extras[a.extra] = Object.assign({}, own, { closed: true, pts: own.pts.concat(points) }); return true;
      }
      [a, b].forEach((end, i) => {
        if (!end || end.extra < 0) return;
        const own = d.extras[end.extra], front = i === 0, old = end.last === front ? own.pts.slice() : own.pts.slice().reverse(), far = end.last ? own.from : own.to; rope.col = own.col; rope.freed = rope.freed || own.freed; rope.flips = rope.flips.concat(own.flips);   // front: it comes before the new piece
        if (front) {
          points = old.concat(points.slice(1)); rope.from = far; const c = f.courses[end.course], first = c.cross.filter(k => k.part === end.extra).sort((x, y) => x.index - y.index), turned = c.strand.parts.find(p => p.extra === end.extra).back !== !end.last;
          rope.first = end.last ? own.first : first.length ? (turned ? first[first.length - 1] : first[0]).natural : rope.first;
        } else { points = points.slice(0, -1).concat(old); rope.to = far; }
      });
      rope.pts = points; const gone = new Set([a, b].filter(e => e && e.extra >= 0).map(e => e.extra)); d.extras = d.extras.filter((e, i) => !gone.has(i)); d.extras.push(rope); return true;
    }

    /* ---------------- turning a whole piece ---------------- */
    const CKD_WHY = { none: 'There is no rope here.', joined: 'Both ends of this rope are joined. Cut it first, then turn the piece.', woven: 'This rope is woven into the grid. Cut it first, then turn a loose end, or turn the whole knot.', closed: 'This rope has no loose end. Cut it first.', short: 'This rope can\'t be any shorter. To take it away, use "Choose a strand".' };
    // Turns an added rope, or a loose end of the grid's rope, clockwise. Gives '' or the reason why not
    function ckdSpin(f, d, p, degrees) {
      const hit = ckdStrandAt(f, p), course = hit && f.courses[hit.s];
      if (hit && course.own[hit.index] >= 0) {
        const n = course.own[hit.index], parts = course.strand.parts, k = parts.findIndex(q => q.extra === n), part = parts[k];
        const from = !part.closed && (course.closed || (part.back ? k < parts.length - 1 : k > 0)), to = !part.closed && (course.closed || (part.back ? k > 0 : k < parts.length - 1)); if (from && to) return CKD_WHY.joined;
        const e = d.extras[n], b = ckdBoxOf(e.pts), middle = from ? e.pts[0] : to ? e.pts[e.pts.length - 1] : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
        d.extras[n] = Object.assign({}, e, { pts: e.pts.map(q => ckdTurn(q, middle, degrees)), flips: e.flips.map(q => ckdTurn(q, middle, degrees)) }); return '';
      }
      const end = ckdEndAt(f, p); if (!end || end.half < 0) return hit ? CKD_WHY.woven : CKD_WHY.none;
      // a loose end of the grid's rope gets a tail, which can be turned
      const line = f.courses[end.course].pts, last = line.length - 1, first = ckdFar(line[0], end.at) < 1e-9, one = first ? line[0] : line[last], two = first ? line[Math.min(last, 9)] : line[Math.max(0, last - 9)], ahead = ckdUnit(one[0] - two[0], one[1] - two[1]);
      d.extras.push({ pts: [0, 0.5, 1, 1.5].map(far => ckdTurn([end.at[0] + ahead[0] * far, end.at[1] + ahead[1] * far], end.at, degrees)), flips: [], freed: false, closed: false, first: !end.over, col: f.strands[end.course].col, from: end.half, to: -1 }); return '';
    }

    /* ---------------- the end of a rope: everything from one point to a loose end ---------------- */
    // { course, last (the end of the line, not its beginning), from (how far from the other end it begins), length (of the whole rope), tip, other }, or { why }
    function ckdTailAt(f, p, tips) {
      const hit = ckdStrandAt(f, p), end = tips || !hit ? ckdEndAt(f, p) : null; if (!end && !hit) return { why: CKD_WHY.none };
      const s = end ? end.course : hit.s, c = f.courses[s], at = end ? end.at : hit.at, index = end ? (ckdFar(c.pts[0], at) < 1e-9 ? 0 : c.pts.length - 1) : hit.index; if (c.closed) return { why: CKD_WHY.closed };
      const far = c.at[index] + ckdFar(at, c.pts[index]), last = far >= c.len / 2, a = c.pts[0], b = c.pts[c.pts.length - 1]; return { course: s, last, from: last ? far : c.len - far, length: c.len, tip: last ? b : a, other: last ? a : b };
    }
    // The same, beginning so far from the tip that there is something to turn
    function ckdTurningAt(f, p) { const t = ckdTailAt(f, p, false); if (!t.why) t.from = Math.min(t.from, Math.max(t.length / 2, t.length - 1)); return t; }
    // A rope's line from its other end to the tip, with points close together
    function ckdFollow(f, t) {
      const c = f.courses[t.course], n = c.pts.length, line = [], owner = [], at = [];
      for (let i = 0; i < n; i++) {
        const j = t.last ? i : n - 1 - i, p = c.pts[j];
        if (i > 0) { const a = line[line.length - 1], from = at[at.length - 1], length = ckdFar(p, a), own = owner[owner.length - 1], pieces = Math.max(1, Math.ceil(length / 0.1)); for (let k = 1; k < pieces; k++) { line.push(ckdOn(a, p, k / pieces)); owner.push(own); at.push(from + length * k / pieces); } at.push(from + length); } else at.push(0);
        line.push(p); owner.push(i === n - 1 ? owner[owner.length - 1] : c.own[t.last ? j : j - 1]);
      }
      return { line, owner, at };
    }
    // Puts a point exactly this far along the line, if there is none, and gives its number
    function ckdDivide({ line, owner, at }, far) {
      let k = at.length - 1; while (k > 0 && at[k] > far + 1e-6) k--; if (k === line.length - 1 || far - at[k] < 1e-6) return k;
      line.splice(k + 1, 0, ckdOn(line[k], line[k + 1], (far - at[k]) / (at[k + 1] - at[k]))); owner.splice(k + 1, 0, owner[k]); at.splice(k + 1, 0, far); return k + 1;
    }
    // The line from where the tail begins to its tip
    function ckdTailLine(f, t) { const got = ckdFollow(f, t), k = ckdDivide(got, t.from); return got.line.slice(k); }
    // Points 0.1 to 0.2 apart along the line, and every sharp corner: close enough that a change further on doesn't move the curve here
    function ckdClose(line) {
      const kept = [line[0]]; let gone = 0; for (let i = 1; i < line.length; i++) { gone += ckdFar(line[i], line[i - 1]); if (i < line.length - 1 && (gone >= 0.1 - 1e-9 || (gone > 0.01 && ckdBend(line[i - 1], line[i], line[i + 1]) > 12))) { kept.push(line[i]); gone = 0; } }
      if (kept.length > 1 && gone < 0.03) kept.pop(); kept.push(line[line.length - 1]); return kept;
    }
    // Changes what lies beyond t.from, and leaves the rest where it is. The end becomes one added rope, joined to what stays on the grid
    function ckdEdit(f, d, t, change) {
      const c = f.courses[t.course], got = ckdFollow(f, t), k = ckdDivide(got, t.from), { line, owner, at } = got, parts = t.last ? c.strand.parts.slice() : c.strand.parts.slice().reverse(), first = [0], unit = ckdUnitMM(f, d.angle);   // first: where each part begins
      for (let i = 1; i < line.length - 1; i++) if (owner[i] !== owner[i - 1]) first.push(i);
      let r = first.length - 1; while (r > 0 && first[r] > k) r--; r = Math.min(parts.length - 1, r); let start, join = -1, own = null, ahead;
      for (;;) {
        const part = parts[r]; ahead = t.last !== part.back; start = first[r];
        if (part.extra >= 0) { own = d.extras[part.extra]; join = ahead ? own.from : own.to; break; }
        const end = r + 1 < first.length ? first[r + 1] : line.length - 1; let step = -1, best = -1;
        c.middles.forEach(m => { if (m.part !== (t.last ? r : parts.length - 1 - r)) return; let near = start, low = Infinity; for (let i = start; i <= end; i++) { const far = ckdFar2(line[i], m.at); if (far < low) { low = far; near = i; } } if (at[near] <= t.from - 0.35 && near > best) { best = near; step = m.step; } });
        join = ckdCutOff(d, part, step, ahead); if (step >= 0) { start = best; break; } if (r === 0) break; r--;
      }
      let freed = !own || own.freed; const gone = new Set(); for (let q = r + 1; q < parts.length; q++) if (parts[q].extra >= 0) gone.add(parts[q].extra); else { ckdCutOff(d, parts[q], -1, true); freed = true; }
      let points = [], from = start;
      if (own && own.pts.every((p, i) => i === 0 || ckdFar(p, own.pts[i - 1]) < 0.26)) for (const p of ahead ? own.pts : own.pts.slice().reverse()) {   // it keeps its own points, as far as they lie well before the change
        let j = from;
        if (points.length) { while (j < k && ckdFar(line[j], p) > 0.02) j++; while (j < k && ckdFar(line[j + 1], p) < ckdFar(line[j], p)) j++; if (at[j] > t.from - 0.3) break; }
        points.push(p); from = j;
      }
      if (k > from) points = points.concat(ckdClose(line.slice(from, k + 1)).slice(points.length ? 1 : 0)); if (!points.length) points.push(line[k]);
      const rest = change(line.slice(k)); if (rest.length > 1) points = points.concat(ckdClose(rest).slice(1));
      const next = ckdLeast(c.cross.filter(q => (t.last ? c.at[q.index] : c.len - c.at[q.index]) > at[start]), q => (t.last ? c.at[q.index] : c.len - c.at[q.index]));
      const rope = { pts: points, flips: own ? own.flips : [], freed, closed: false, first: !next || (next.natural === null ? next.over : next.natural), col: f.strands[t.course].col, from: join, to: -1 };
      if (own) d.extras[parts[r].extra] = rope; else d.extras.push(rope); d.extras = d.extras.filter((e, i) => !gone.has(i)); ckdKeep(f, d, unit);
    }
    // After a change: wherever ropes still cross as before, the same one is on top. And a millimetre stays a millimetre
    function ckdKeep(was, d, unit) {
      let f = ckdFigure(d); const all = []; f.courses.forEach(c => c.cross.forEach(k => { if (k.extra >= 0) all.push(k); }));
      d.extras.forEach((e, i) => { if (e.flips.length) d.extras[i] = Object.assign({}, e, { flips: e.flips.filter(p => all.some(k => k.extra === i && ckdFar(k.at, p) < 0.02)) }); });
      f = ckdFigure(d); const old = []; was.courses.forEach(c => c.cross.forEach(k => { if (k.over) old.push(k); }));
      f.courses.forEach(c => c.cross.forEach(k => {
        if (k.extra < 0 || !k.over) return; const one = ckdLeast(old.filter(o => ckdFar(o.at, k.at) < 0.05), o => ckdFar2(o.at, k.at)); if (!one) return;
        const top = ckdAlong(was.courses[one.course], one.index); if (Math.abs(ckdX(top, ckdAlong(f.courses[k.course], k.index))) > Math.abs(ckdX(top, ckdAlong(f.courses[k.twin.course], k.twin.index)))) ckdSwap(d, k);
      }));
      d.size = ckdExtent(f, d.angle)[0] * unit;
    }
    // Turns only the end of a rope, from a point on it to its nearer loose end. Gives '' or the reason why not
    function ckdTurnEnd(f, d, p, degrees) {
      const t = ckdTurningAt(f, p); if (t.why) return t.why; const bend = Math.min(1.2, 0.6 * (t.length - t.from));   // it turns in a curve, as rope does
      ckdEdit(f, d, t, line => { const turned = [line[0]]; let far = 0; for (let i = 1; i < line.length; i++) { const v = [line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]], len = Math.hypot(v[0], v[1]), w = ckdTurn(v, [0, 0], degrees * Math.min(1, (far + len / 2) / bend)); turned.push([turned[i - 1][0] + w[0], turned[i - 1][1] + w[1]]); far += len; } return turned; }); return '';
    }
    function ckdAhead(f, t) { const line = f.courses[t.course].pts, list = t.last ? line.slice().reverse() : line, back = list.find(q => ckdFar(q, t.tip) > 0.1) || list[list.length - 1]; return ckdUnit(t.tip[0] - back[0], t.tip[1] - back[1]); }
    // Makes a rope longer at a loose end, straight on, or shorter (by below 0). Gives '' or the reason why not
    function ckdLengthen(f, d, p, by) {
      const t = ckdTailAt(f, p, true); if (t.why) return t.why; if (by < 0 && t.length < CKD_SHORT + 1e-3) return CKD_WHY.short;
      if (by < 0) { t.from = Math.max(CKD_SHORT, t.length + by); ckdEdit(f, d, t, line => line.slice(0, 1)); return ''; }
      t.from = t.length - Math.min(0.5, t.length / 2); const ahead = ckdAhead(f, t), n = Math.ceil(by / 0.5); ckdEdit(f, d, t, line => line.concat(Array.from({ length: n }, (_, i) => [t.tip[0] + ahead[0] * by * (i + 1) / n, t.tip[1] + ahead[1] * by * (i + 1) / n]))); return '';
    }
    // How much longer or shorter (below 0) a rope gets when its end is dragged to a point
    function ckdPulled(f, t, p) {
      const ahead = ckdAhead(f, t), v = [p[0] - t.tip[0], p[1] - t.tip[1]], on = Math.max(0, ckdDot(v, ahead)), near = ckdNearest(f.courses[t.course], p), far = f.courses[t.course].at[near.index] + ckdFar(near.at, f.courses[t.course].pts[near.index]);
      return Math.hypot(v[0] - ahead[0] * on, v[1] - ahead[1] * on) <= near.far + 1e-6 ? on : Math.max(CKD_SHORT, t.last ? far : t.length - far) - t.length;
    }
    // What would be added or taken away, from the old or new tip on
    function ckdPulledLine(f, t, by) { if (by < 0) return ckdTailLine(f, Object.assign({}, t, { from: t.length + by })); const a = ckdAhead(f, t); return [t.tip, [t.tip[0] + a[0] * by, t.tip[1] + a[1] * by]]; }

    /* ======================== 5. patterns, chance and symmetry ======================== */
    const ckdMidX = (d, x) => Math.abs(x - d.W), ckdMidY = (d, y) => Math.abs(y - d.H), ckdRim = (d, c, r) => Math.min(c, d.W - 1 - c, r, d.H - 1 - r);
    // A rule that repeats every few places, counted from the middle. One letter per place: x cross, s sideways, u up and down
    function ckdRepeat(rule) { const rows = rule.split('/'); return (d, x, y) => { const sign = rows[ckdMidY(d, y) % rows.length][(ckdMidX(d, x) + (d.W + d.H) % 2) % rows[0].length]; return sign === 's' ? 1 : sign === 'u' ? 2 : 0; }; }   // moved by one where the middle isn't between squares
    const ckdStraight = (from, to) => { const n = Math.max(2, Math.floor(ckdFar(from, to) / 0.25)); return Array.from({ length: n + 1 }, (_, i) => ckdOn(from, to, i / n)); };
    const ckdRope = (pts, col, closed) => ({ pts, flips: [], freed: false, closed: !!closed, first: true, col: CKD_OWN + CKD_PALETTE[col], from: -1, to: -1 });
    const ckdHeart = (x, y) => { const k = x * x + y * y - 1; return k * k * k - x * x * y * y * y <= 0.02; };
    // name; me: what happens at a place; sq: which squares; ropes: laid freely; next and tool: a simple beginning, what to do with it. The order is that of the app: saved knots hold the number
    const CKD_PATTERNS = [
      { name: 'Plain plait' },
      { name: 'Little knots', me: ckdRepeat('.x.x/x.s./.u.x/s.x.') },
      { name: 'Chained knots', me: ckdRepeat('.x.x/s.x./.x.u/x.x.') },
      { name: 'Links', me: ckdRepeat('.u.x/x.x./.s.x/x.s.') },
      { name: 'Loops', me: ckdRepeat('.x.x/x.s./.s.x/u.x.') },
      { name: 'Ovals', me: ckdRepeat('.u.x/x.x./.x.x/x.s./.x.s/x.s.') },
      { name: 'Crossroads', me: ckdRepeat('.x.u.x.x/x.x.s.x./.x.x.x.x/x.x.x.x./.x.x.x.u/u.u.x.x.') },
      { name: 'Maze', me: ckdRepeat('.x.u.u.u/s.x.x.u./.x.s.u.x/x.u.s.x.') },
      { name: 'Braids', me: ckdRepeat('.u.u/x.x./.x.x/x.x.') },
      { name: 'Four panels', me: (d, x, y) => (ckdMidX(d, x) === 0 && ckdMidY(d, y) > 1 ? 1 : ckdMidY(d, y) === 0 && ckdMidX(d, x) > 1 ? 2 : 0) },
      { name: 'Panel in a border', me: (d, x, y) => (d.W < 6 || d.H < 6 ? 0 : ckdMidX(d, x) === d.W - 4 && ckdMidY(d, y) < d.H - 4 && ckdMidY(d, y) > 1 ? 1 : ckdMidY(d, y) === d.H - 4 && ckdMidX(d, x) < d.W - 4 && ckdMidX(d, x) > 1 ? 2 : 0) },
      { name: 'Frame', sq: (d, c, r) => ckdRim(d, c, r) < Math.max(1, Math.min(d.W, d.H) >> 2) },
      { name: 'Cross', sq: (d, c, r) => Math.abs(2 * c + 1 - d.W) <= Math.max(1, Math.floor(d.W / 3)) || Math.abs(2 * r + 1 - d.H) <= Math.max(1, Math.floor(d.H / 3)) },
      { name: 'Diamond', sq: (d, c, r) => Math.abs(2 * c + 1 - d.W) / d.W + Math.abs(2 * r + 1 - d.H) / d.H <= 1.01 },
      { name: 'Circle', sq: (d, c, r) => Math.pow((2 * c + 1 - d.W) / d.W, 2) + Math.pow((2 * r + 1 - d.H) / d.H, 2) <= 1.01 },
      { name: 'Heart', sq: (d, c, r) => ckdHeart(1.2 * (2 * c + 1 - d.W) / d.W, 1.28 - 2.4 * (2 * r + 1) / (2 * d.H)) },
      { name: 'Twill weave', weave: 1 },
      { name: 'Basket weave', weave: 3 },
      { name: 'Empty grid', sq: () => false, tool: 'shape', next: 'An empty grid. Click squares, or drag over them, to fill them with rope that weaves itself together. Or choose "Add rope" and draw it by hand.' },
      { name: 'One ring', sq: () => false, tool: 'add', next: 'Drag to lay more rope across the ring.', ropes: d => [ckdRope(Array.from({ length: 48 }, (_, i) => [d.W + Math.min(d.W, d.H) * 0.62 * Math.sin(i * Math.PI / 24), d.H - Math.min(d.W, d.H) * 0.62 * Math.cos(i * Math.PI / 24)]), 0, true)] },
      { name: 'Two crossed ropes', sq: () => false, tool: 'add', next: 'Drag from a circle to make a rope longer, or anywhere else to lay another one.', ropes: d => [ckdRope(ckdStraight([0.4, d.H], [2 * d.W - 0.4, d.H]), 0), ckdRope(ckdStraight([d.W, 0.4], [d.W, 2 * d.H - 0.4]), 1)] },
      { name: 'Braid', sq: (d, c, r) => Math.abs(2 * r + 1 - d.H) <= 1, tool: 'shape', next: 'Click squares beside the braid to let it grow, or squares of the braid to take them out.' },
      { name: 'Small knot', sq: (d, c, r) => Math.abs(2 * c + 1 - d.W) <= 2 && Math.abs(2 * r + 1 - d.H) <= 2, tool: 'shape', next: 'Click squares around the knot to let it grow.' },
      { name: 'Separate rings', me: (d, x, y) => (y % 2 === 0 ? 2 : 1), tool: 'turn', next: 'Click where two rings meet to join them, until they cross.' }
    ];
    // A pattern on a grid of any size. The order of the rows of extras in the app: colours of its own only where ropes were laid
    function ckdPattern(number, W, H) {
      const one = CKD_PATTERNS[number] || CKD_PATTERNS[0], d = ckdDesign(W, H);
      if (one.sq) for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) d.sq[c + r * W] = one.sq(d, c, r) ? 1 : 0;
      ckdWeave(d, one.weave || 0); if (one.me) ckdPlaces(d).forEach(([x, y]) => { d.me[ckdAt(d, x, y)] = one.me(d, x, y); }); if (one.ropes) d.extras = one.ropes(d); return d;
    }
    // A new knot by chance on the squares of this one: symmetric, without tiny loops, and with as few strands as it can find. rng: numbers from 0 to 1
    function ckdChance(start, symmetry, rng) {
      let best = null, least = Infinity; const tries = Math.max(6, Math.min(80, Math.floor(12000 / (start.W * start.H)))), base = ckdCopy(start), places = ckdPlaces(base); base.cuts.fill(0); base.co.fill(0); base.extras = []; if (!base.sq.some(v => v)) base.sq.fill(1); ckdWeave(base, base.weave);
      const groups = [], done = new Set(); places.forEach(([x, y]) => { if (done.has(x * 1000 + y)) return; const list = ckdImages(symmetry, x, y, 2 * base.W, 2 * base.H); list.forEach(i => done.add(i.x * 1000 + i.y)); groups.push(list); });
      for (let i = 0; i < tries; i++) {
        const d = ckdCopy(base), often = 0.12 + rng() * 0.3; groups.forEach(list => { const m = rng() >= often ? 0 : rng() < 0.5 ? 1 : 2; list.forEach(at => { d.me[ckdAt(d, at.x, at.y)] = ckdOther(m, at.turned); }); });
        const strands = ckdTrace(d), score = strands.length + 4 * strands.filter(s => ckdSteps(s) <= 4).length + rng(); if (score < least) { least = score; best = d; }
      }
      return best;
    }
    const CKD_SYMMETRY = ['None', 'Left and right', 'Top and bottom', 'Both ways', 'Half turn', 'Quarter turns', 'Every way (8 parts)'];
    const ckdFits = (kind, d) => kind < 5 || d.W === d.H, ckdOther = (m, turned) => (!turned || m === 0 ? m : 3 - m);
    // The place itself first, then its images, each once: [{ x, y, turned }]. turned: sideways and up-and-down trade places. w and h: the whole size in the same units
    function ckdImages(kind, x, y, w, h) {
      const all = [{ x, y, turned: false }]; if (!(kind < 5 || w === h)) return all;
      const also = fn => all.slice().forEach(i => { const n = fn(i); if (!all.some(a => a.x === n.x && a.y === n.y)) all.push(n); });
      if (kind === 1 || kind === 3 || kind === 6) also(i => ({ x: w - i.x, y: i.y, turned: i.turned })); if (kind === 2 || kind === 3 || kind === 6) also(i => ({ x: i.x, y: h - i.y, turned: i.turned }));
      if (kind === 4 || kind === 5) also(i => ({ x: w - i.x, y: h - i.y, turned: i.turned })); if (kind === 5) also(i => ({ x: w - i.y, y: i.x, turned: !i.turned })); if (kind === 6) also(i => ({ x: i.y, y: i.x, turned: !i.turned })); return all;
    }
    // The same for any point: what each image does to it. The first changes nothing
    function ckdMoves(kind, d) {
      const w = 2 * d.W, h = 2 * d.H, all = [p => p]; if (!ckdFits(kind, d)) return all; const also = fn => all.slice().forEach(g => all.push(p => fn(g(p))));
      if (kind === 1 || kind === 3 || kind === 6) also(p => [w - p[0], p[1]]); if (kind === 2 || kind === 3 || kind === 6) also(p => [p[0], h - p[1]]);
      if (kind === 4 || kind === 5) also(p => [w - p[0], h - p[1]]); if (kind === 5) also(p => [w - p[1], p[0]]); if (kind === 6) also(p => [p[1], p[0]]); return all;
    }
    // Copies one part of the knot to all the others: squares, turns, cuts, and which crossings differ from the weave
    const CKD_EIGHTHS = [[5, 1], [7, 3], [7, 5], [5, 7], [3, 7], [1, 5], [1, 3], [3, 1]];
    function ckdMatch(kind, d) {
      const W = d.W, H = d.H; let done = new Set();
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { if (done.has(c * 1000 + r)) continue; ckdImages(kind, c, r, W - 1, H - 1).forEach(i => { d.sq[i.x + i.y * W] = d.sq[c + r * W]; done.add(i.x * 1000 + i.y); }); }
      const cuts = new Uint8Array(W * H * 4); done = new Set();   // halves of pieces, in eighths of a square
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (let k = 0; k < 8; k++) {
        const x = 8 * c + CKD_EIGHTHS[k][0], y = 8 * r + CKD_EIGHTHS[k][1]; if (done.has(x * 1000 + y)) continue; const cut = d.cuts[4 * (c + r * W) + (k >> 1)], gone = (cut & (2 << k % 2)) !== 0;
        ckdImages(kind, x, y, 8 * W, 8 * H).forEach(i => { done.add(i.x * 1000 + i.y); const o = CKD_EIGHTHS.findIndex(at => at[0] === i.x % 8 && at[1] === i.y % 8); cuts[4 * ((i.x >> 3) + (i.y >> 3) * W) + (o >> 1)] |= (cut & 1) | (gone ? 2 << o % 2 : 0); });
      }
      d.cuts = cuts; done = new Set();
      ckdPlaces(d).forEach(([x, y]) => { if (done.has(x * 1000 + y)) return; const odd = (d.ri[ckdAt(d, x, y)] === 1) !== ckdWoven(d.weave, x, y), m = d.me[ckdAt(d, x, y)]; ckdImages(kind, x, y, 2 * W, 2 * H).forEach(i => { d.me[ckdAt(d, i.x, i.y)] = ckdOther(m, i.turned); d.ri[ckdAt(d, i.x, i.y)] = ckdWoven(d.weave, i.x, i.y) !== odd ? 1 : 0; done.add(i.x * 1000 + i.y); }); });
    }

    /* ======================== 6. the text in the app's own SVG files ======================== */
    const CKD_LAY = [0.35, 0.5, 0.4, 0.6, 0.3, 2, 24, 72, 100, 1, 0, 0, 0.4, 1, 0, 0, 0];   // the app's 3D settings: give, loose, stiff, twist, natural, kind, pieces, sides, size, flat, still, ground, depth, wide, solid, angle, tall
    const ckdHex6 = rgb => (rgb & 0xFFFFFF).toString(16).toUpperCase().padStart(6, '0'), ckdNum = (v, n) => String(+(+v).toFixed(n) || 0);
    // look: { lineCol, back (rgb, or -1 for none), cols: a colour for each strand in the order of ckdTrace, lay: 17 numbers, pattern: its number or -1 }
    function ckdWrite(d, look) {
      const t = ['1', d.W, d.H, d.corners, ckdNum(d.width, 6), ckdNum(d.gap, 6), ckdNum(d.line, 6), ckdHex6(look.lineCol), look.back < 0 ? 'none' : ckdHex6(look.back), d.weave, look.pattern == null ? -1 : look.pattern];
      t.push(Array.from(d.sq).join('')); t.push(ckdPlaces(d).map(([x, y]) => d.me[ckdAt(d, x, y)] * 2 + d.ri[ckdAt(d, x, y)]).join('')); t.push(look.cols.length ? look.cols.map(ckdHex6).join(',') : '-'); t.push((look.lay || CKD_LAY).map(v => ckdNum(v, 6)).join(','));
      t.push(d.cuts.some(v => v) ? Array.from(d.cuts).join('') : '-'); const row = pts => pts.map(p => ckdNum(p[0], 3) + ',' + ckdNum(p[1], 3)).join(',');
      t.push(d.extras.length ? d.extras.map(e => [ckdHex6(e.col), e.closed ? 1 : 0, (e.first ? 1 : 0) + (e.freed ? 2 : 0), e.from, e.to].join(',') + ';' + row(e.pts) + ';' + row(e.flips)).join('_') : '-'); return t.join(' ');
    }
    // { d, lineCol, back, pattern, lay }, or an error with the word damaged
    function ckdRead(text) {
      const bad = () => { throw new Error('damaged'); }, p = String(text).split(' ').filter(Boolean), W = +p[1], H = +p[2], num = (s, low, high) => { const v = parseFloat(s); if (!Number.isFinite(v)) bad(); return Math.max(low, Math.min(high, v)); }, colour = s => { const v = parseInt(s, 16); if (!/^[0-9a-f]{1,8}$/i.test(s || '')) bad(); return v & 0xFFFFFF; };
      if (p[0] !== '1' || p.length < 17 || !Number.isInteger(W) || !Number.isInteger(H) || W < CKD_LEAST || H < CKD_LEAST || W > CKD_MOST || H > CKD_MOST || p[11].length < W * H) bad();
      const d = Object.assign(ckdDesign(W, H), { corners: Math.trunc(num(p[3], 0, 2)), width: num(p[4], 0.2, 0.9), gap: num(p[5], 0, 0.15), line: num(p[6], 0, 0.12), weave: Math.trunc(num(p[9], 0, 5)) }), places = ckdPlaces(d); if (p[12].length < places.length) bad();
      for (let i = 0; i < W * H; i++) d.sq[i] = p[11][i] === '1' ? 1 : 0; places.forEach(([x, y], i) => { const v = p[12].charCodeAt(i) - 48; d.me[ckdAt(d, x, y)] = Math.max(0, Math.min(2, v >> 1)); d.ri[ckdAt(d, x, y)] = v & 1; });
      const lay = p[14].split(',').map(s => num(s, -1, 1000)); if (lay.length < 17) bad(); d.size = Math.max(5, Math.min(230, lay[8]));
      if (p[15] !== '-') { if (p[15].length < W * H * 4) bad(); for (let i = 0; i < W * H * 4; i++) d.cuts[i] = (p[15].charCodeAt(i) - 48) & 7; }
      const row = s => { const v = s.split(',').filter(Boolean).map(n => num(n, -50, 150)), out = []; for (let i = 0; i + 1 < v.length; i += 2) out.push([v[i], v[i + 1]]); return out; };
      if (p[16] !== '-') d.extras = p[16].split('_').map(s => { const q = s.split(';'), h = q[0].split(','); if (q.length < 3 || h.length < 5) bad(); const e = { col: CKD_OWN + colour(h[0]), closed: h[1] === '1', first: h[2] === '1' || h[2] === '3', freed: h[2] === '2' || h[2] === '3', from: Math.trunc(num(h[3], -1, 40000)), to: Math.trunc(num(h[4], -1, 40000)), pts: row(q[1]), flips: row(q[2]) }; if (e.pts.length < (e.closed ? 3 : 2)) bad(); return e; });
      if (p[13] !== '-') { const cols = p[13].split(',').map(colour); ckdTrace(d).forEach((s, i) => { if (i < cols.length) ckdPaint(d, s, CKD_OWN + cols[i]); }); }
      return { d, lineCol: colour(p[7]), back: p[8] === 'none' ? -1 : colour(p[8]), pattern: Math.trunc(num(p[10], -1, CKD_PATTERNS.length - 1)), lay };
    }

    /* ======================== a row of points as few straight lines and smooth curves ======================== */
    // Easier to change in a drawing program than hundreds of points: [[x, y] a line to | [x1, y1, x2, y2, x, y] a curve to], the first is where it begins
    function ckdPath(points, close) {
      let p = []; points.forEach(q => { if (!p.length || ckdFar(q, p[p.length - 1]) > 1e-5) p.push(q); });
      if (close) { const n = p.length; let sharp = 0, most = -1; for (let i = 0; i < n; i++) { const bend = ckdBend(p[(i + n - 1) % n], p[i], p[(i + 1) % n]); if (bend > most) { most = bend; sharp = i; } } p = p.slice(sharp).concat(p.slice(0, sharp + 1)); }   // begin at a sharp corner if there is one
      const out = [p[0]], way = (a, b) => ckdUnit(p[b][0] - p[a][0], p[b][1] - p[a][1]); let from = 0;
      for (let i = 1; i < p.length; i++) if (i === p.length - 1 || ckdBend(p[i - 1], p[i], p[i + 1]) > 20) {
        let first = way(from, from + 1), last = way(i, i - 1); if (close && from === 0 && i === p.length - 1) { first = way(i - 1, 1); last = [-first[0], -first[1]]; }   // a smooth ring has one direction where it closes
        ckdFit(out, p, from, i, first, last); from = i;
      }
      return out;
    }
    // One cubic curve, or two where it is off the most (Schneider's method)
    function ckdFit(out, p, a, b, start, end) {
      const A = p[a], B = p[b], cx = B[0] - A[0], cy = B[1] - A[1], chord = Math.hypot(cx, cy); let flat = true; for (let i = a + 1; i < b && flat; i++) flat = chord > 1e-9 && Math.abs((p[i][0] - A[0]) * cy - (p[i][1] - A[1]) * cx) / chord < 0.0005; if (flat) { out.push(B); return; }
      const n = b - a + 1, u = new Float64Array(n); for (let i = 1; i < n; i++) u[i] = u[i - 1] + ckdFar(p[a + i], p[a + i - 1]); const length = u[n - 1]; for (let i = 0; i < n; i++) u[i] /= length; let worst = (a + b) >> 1;
      for (let round = 0; round < 4; round++) {
        let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0; const se = ckdDot(start, end);
        for (let i = 0; i < n; i++) { const s = u[i], r = 1 - s, b1 = 3 * s * r * r, b2 = 3 * s * s * r, k0 = r * r * r + b1, k3 = b2 + s * s * s, rx = p[a + i][0] - A[0] * k0 - B[0] * k3, ry = p[a + i][1] - A[1] * k0 - B[1] * k3; c00 += b1 * b1; c01 += b1 * b2 * se; c11 += b2 * b2; x0 += b1 * (start[0] * rx + start[1] * ry); x1 += b2 * (end[0] * rx + end[1] * ry); }
        const det = c00 * c11 - c01 * c01; let m1 = (x0 * c11 - x1 * c01) / det, m2 = (c00 * x1 - c01 * x0) / det; if (!(m1 > length * 0.01 && m2 > length * 0.01 && m1 < length * 3 && m2 < length * 3)) m1 = m2 = length / 3;
        const q1 = [A[0] + start[0] * m1, A[1] + start[1] * m1], q2 = [B[0] + end[0] * m2, B[1] + end[1] * m2]; let off = 0;
        for (let i = 1; i < n - 1; i++) {
          const s = u[i], r = 1 - s, k0 = r * r * r, k1 = 3 * s * r * r, k2 = 3 * s * s * r, k3 = s * s * s, ax = A[0] * k0 + q1[0] * k1 + q2[0] * k2 + B[0] * k3 - p[a + i][0], ay = A[1] * k0 + q1[1] * k1 + q2[1] * k2 + B[1] * k3 - p[a + i][1], far = Math.hypot(ax, ay); if (far > off) { off = far; worst = a + i; }
          const e0 = 3 * r * r, e1 = 6 * s * r, e2 = 3 * s * s, dx = (q1[0] - A[0]) * e0 + (q2[0] - q1[0]) * e1 + (B[0] - q2[0]) * e2, dy = (q1[1] - A[1]) * e0 + (q2[1] - q1[1]) * e1 + (B[1] - q2[1]) * e2, len2 = dx * dx + dy * dy; if (len2 > 1e-12) u[i] = Math.max(0, Math.min(1, s - (ax * dx + ay * dy) / len2));   // to the nearest place on the curve, for the next round
        }
        if (off < 0.003) { out.push([q1[0], q1[1], q2[0], q2[1], B[0], B[1]]); return; }
      }
      const through = ckdUnit(p[worst + 1][0] - p[worst - 1][0], p[worst + 1][1] - p[worst - 1][1]); ckdFit(out, p, a, worst, start, [-through[0], -through[1]]); ckdFit(out, p, worst, b, through, end);
    }
