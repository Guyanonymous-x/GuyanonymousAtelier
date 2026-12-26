    /**
     * ============================================================================
     * V11 SEAMLESS REPEAT TILE (idea 22): a tab of the dialog Make real things
     * One rectangle that can be laid side by side for ever: for fabric, wallpaper, wrapping paper and backgrounds.
     *
     * 1. The shifts     mtRepeat() gives the two shifts T1 and T2 that bring the drawing on screen onto itself: from
     *                   currentGeom.info.lattice (plates, islamic.js), def.repeat (generators, gen-ext.js) or MT_CLASSIC (here).
     *                   mtRect(T1, T2) finds the smallest rectangle whose sides are whole-number combinations of the two.
     * 2. The plan       mtPlan(P) draws a field that is large enough, or lays copies of the drawing in rows, and cuts all of it
     *                   to the rectangle and a narrow strip round it. Everything is then in mm, (0, 0) in the top left corner of the tile.
     * 3. The check      mtCheck(plan) looks just beside every edge, on both sides of it, and compares what is painted there with
     *                   what is painted beside the opposite edge: every line and every colour, at every height.
     * 4. The files      mtSVG and mtPNG.
     * Names that start with mt are for this file only.
     * ============================================================================
     */
    const MT_MOST = 40;        // a rectangle may hold at most this many of the smallest repeats
    const MT_LONGEST = 1200;   // mm: and no side longer than this
    const MT_GAP = 0.02;       // mm: smaller differences beside an edge are only rounding

    /* ======================== 1. The shifts ======================== */
    // The first five generators have no def. Each gives the same as def.repeat (see gen-ext.js); gen holds other state to change
    const MT_CLASSIC = {
      // all tiles lying the same way
      'truchet-tiles': A => {
        const T = state.generators.truchet, step = 90 / T.grid, arcs = T.mode === 'arcs' || T.mode === 'smith' || (T.mode === 'multiscale' && !A.split);
        if (!arcs || (A.lean > 0 && A.lean < 100)) return null;
        const two = T.mode === 'smith';   // its colours change place from tile to tile
        return { T1: two ? [step, step] : [step, 0], T2: two ? [step, -step] : [0, step], field: need => { const times = 2 * Math.ceil((need / 45 - 1) / 2) + 1; return { set: { _s: A._s * times }, gen: { truchet: { grid: T.grid * times } } }; } };
      },
      // the plain plait, without the places where bands turn back
      'celtic-knots': A => {
        const C = state.generators.celtic, most = Math.max(C.cols, C.rows), step = 88 / most;
        if (C.strands !== 1 || (C.weave && PALETTES[state.illumination])) return null;
        return { T1: [step, 0], T2: [0, step], field: need => { const n = most + 2 * Math.max(1, Math.ceil(need / step + 1 - most / 2)); return { set: { _s: A._s * n / most }, gen: { celtic: { cols: n, rows: n } } }; } };
      }
    };

    // The repeat of the drawing on screen: { T1, T2, origin, field }, in mm with its size and turn, or null when it does not repeat (or nobody knows)
    function mtRepeat() {
      if (state.mode === 'guided' || state.mode === 'practice') {
        const lattice = currentGeom && (currentGeom.lattice || (currentGeom.info || {}).lattice);
        return lattice && !currentPattern().single ? { T1: lattice[0], T2: lattice[1], origin: [0, 0], field: null } : null;
      }
      if (state.mode !== 'generators') return null;
      const id = state.generators.activeId, def = GX[id], P = def ? gxParams(id) : MT_CLASSIC[id] ? classicAdv(id) : null, R = state.baseRadiusMM || 45;
      const found = P && (def ? def.repeat && def.repeat(P, R) : MT_CLASSIC[id](P));
      if (!found) return null;
      const k = (P._s || 100) / 100, turn = (P._t || 0) * DEG, put = p => [(p[0] * Math.cos(turn) - p[1] * Math.sin(turn)) * k, (p[0] * Math.sin(turn) + p[1] * Math.cos(turn)) * k];
      const field = need => { const got = found.field ? found.field(need / k) : { R: need / k }; return { R: got.R || R, set: Object.assign('frame' in P ? { frame: false } : {}, got.set), gen: got.gen || {} }; };
      return { T1: put(found.T1), T2: put(found.T2), origin: put(found.origin || [0, 0]), field };
    }

    // The smallest rectangle with whole-number combinations of T1 and T2 as its sides: { w, h, angle, count } or null.
    // angle: how the wider-lying side is turned (radians); one that lies straight is taken when it is not much larger.
    function mtRect(T1, T2) {
      let A = T1, B = T2; const dot = (p, q) => p[0] * q[0] + p[1] * q[1], len = p => Math.hypot(p[0], p[1]), unit = Math.abs(A[0] * B[1] - A[1] * B[0]);
      if (!(unit > 1e-6)) return null;
      for (let i = 0; i < 100; i++) { if (len(A) > len(B)) [A, B] = [B, A]; const n = Math.round(dot(A, B) / dot(A, A)); if (!n) break; B = [B[0] - n * A[0], B[1] - n * A[1]]; }
      const list = []; const common = (p, q) => (q ? common(q, p % q) : p);
      for (let m = 0; m <= MT_MOST + 5; m++) for (let n = -MT_MOST - 5; n <= MT_MOST + 5; n++) if (common(m, Math.abs(n)) === 1 && (m || n > 0)) { const p = [m * A[0] + n * B[0], m * A[1] + n * B[1]]; list.push({ p, long: len(p) }); }
      list.sort((one, two) => one.long - two.long);
      const most = MT_MOST * unit * 1.0001, short = list[0].long; let best = null, level = null;
      for (const one of list) {
        if (one.long * short > most || one.long > MT_LONGEST) break;
        for (const two of list) {
          if (one.long * two.long > most || two.long > MT_LONGEST) break;
          if (Math.abs(dot(one.p, two.p)) > 1e-8 * one.long * two.long) continue;
          const size = one.long * two.long, lie = Math.abs(one.p[0]) >= Math.abs(one.p[1]) ? one : two, up = lie === one ? two : one;
          const found = { w: lie.long, h: up.long, angle: Math.atan2(lie.p[1], lie.p[0]), count: Math.round(size / unit) };
          if (found.angle > Math.PI / 2) found.angle -= Math.PI; else if (found.angle <= -Math.PI / 2) found.angle += Math.PI;
          if (Math.abs(found.angle) < 1e-7) { found.angle = 0; if (!level || size < level.w * level.h * 0.9999) level = found; }
          if (!best || size < best.w * best.h * 0.9999) best = found;
          break;
        }
      }
      return level && level.w * level.h <= best.w * best.h * 4.001 ? level : best;
    }

    // Records the repeating drawing at least need mm to every side of the centre, whatever the screen shows. corners: those of the tile in it.
    // tol: how far a curve of a generator may be off, mm (a plate: say it in take)
    function mtField(rep, need, corners, bands, take, tol) {
      take = take || makeCapture;
      if (!rep.field) { const three = take({ tileCount: 3, strapwork: bands }); return mtCovers(three, corners) ? three : take({ tileCount: 5, strapwork: bands }); }
      const G = state.generators, id = G.activeId, want = rep.field(need), was = { R: state.baseRadiusMM, ext: G.ext[id], gen: {} };
      Object.keys(want.gen).forEach(key => { was.gen[key] = G[key]; });
      try {
        state.baseRadiusMM = want.R; G.ext[id] = Object.assign({}, G.ext[id], want.set);
        Object.keys(want.gen).forEach(key => { G[key] = Object.assign({}, G[key], want.gen[key]); });
        return makeCapture(tol ? { strapwork: bands, tol } : { strapwork: bands });
      } finally { state.baseRadiusMM = was.R; G.ext[id] = was.ext; Object.assign(G, was.gen); }
    }
    const mtCovers = (cap, corners) => !!cap && (!cap.clip || corners.every(p => mkWind([cap.clip.pts], p[0], p[1]) !== 0));

    /* ======================== 2. Cutting to a rectangle ======================== */
    // A path as subpaths { segs, closed }: a piece is [x0, y0, x1, y1] or, for a curve, the eight numbers of its four points
    function mtSubs(d) {
      const subs = []; let cur = null, at = null, start = null;
      const open = () => { if (!cur) { cur = { segs: [], closed: false }; subs.push(cur); start = at; } return cur.segs; };
      d.forEach(o => {
        if (o[0] === 'M') { cur = null; at = [o[1], o[2]]; }
        else if (o[0] === 'L') { open().push([at[0], at[1], o[1], o[2]]); at = [o[1], o[2]]; }
        else if (o[0] === 'C') { open().push([at[0], at[1], o[1], o[2], o[3], o[4], o[5], o[6]]); at = [o[5], o[6]]; }
        else if (cur) { cur.closed = true; if (mkFar(at, start)) cur.segs.push([at[0], at[1], start[0], start[1]]); at = start; cur = null; }
      });
      return subs;
    }
    const mtEnd = seg => seg.slice(-2);
    function mtPath(segs, closed, out) {
      out.push(['M', segs[0][0], segs[0][1]]);
      segs.forEach((seg, i) => { if (seg.length > 4) out.push(['C', ...seg.slice(2)]); else if (!closed || i < segs.length - 1 || mkFar(mtEnd(seg), segs[0])) out.push(['L', seg[2], seg[3]]); });
      if (closed) out.push(['Z']);
    }
    function mtBox(segs) {
      const box = [Infinity, Infinity, -Infinity, -Infinity];
      segs.forEach(seg => { for (let i = 0; i < seg.length; i += 2) { if (seg[i] < box[0]) box[0] = seg[i]; if (seg[i] > box[2]) box[2] = seg[i]; if (seg[i + 1] < box[1]) box[1] = seg[i + 1]; if (seg[i + 1] > box[3]) box[3] = seg[i + 1]; } });
      return box;
    }
    // x (axis 0) or y (axis 1) of a piece at t, and the places where it has the value v
    const mtAt = (seg, axis, t) => { const u = 1 - t; return seg.length < 5 ? seg[axis] * u + seg[axis + 2] * t : u * u * u * seg[axis] + 3 * u * u * t * seg[axis + 2] + 3 * u * t * t * seg[axis + 4] + t * t * t * seg[axis + 6]; };
    function mtMeets(seg, axis, v, out) {
      const stops = [0, 1];
      if (seg.length > 4) {
        const [p, q, r, s] = [seg[axis], seg[axis + 2], seg[axis + 4], seg[axis + 6]], a = 3 * (s - 3 * r + 3 * q - p), b = 6 * (p - 2 * q + r), c = 3 * (q - p);
        if (Math.abs(a) < 1e-12) { if (Math.abs(b) > 1e-12) stops.push(-c / b); } else { const root = b * b - 4 * a * c; if (root > 0) stops.push((-b + Math.sqrt(root)) / (2 * a), (-b - Math.sqrt(root)) / (2 * a)); }
      }
      const inside = stops.filter(t => t >= 0 && t <= 1).sort((p, q) => p - q);
      for (let i = 1; i < inside.length; i++) {
        let lo = inside[i - 1], hi = inside[i]; const from = mtAt(seg, axis, lo) - v, to = mtAt(seg, axis, hi) - v;
        if ((from < 0) === (to < 0)) continue;
        if (seg.length < 5) { out.push(from / (from - to)); continue; }
        for (let n = 0; n < 50; n++) { const mid = (lo + hi) / 2; if ((mtAt(seg, axis, mid) - v < 0) === (from < 0)) lo = mid; else hi = mid; }
        out.push((lo + hi) / 2);
      }
    }
    // The part of a piece between t0 and t1
    function mtPart(seg, t0, t1) {
      if (t0 === 0 && t1 === 1) return seg;
      if (seg.length < 5) return [mtAt(seg, 0, t0), mtAt(seg, 1, t0), mtAt(seg, 0, t1), mtAt(seg, 1, t1)];
      const mix = (p, q, t) => p + (q - p) * t, out = [];
      const bloom = (axis, a, b, c) => { const [p, q, r, s] = [seg[axis], seg[axis + 2], seg[axis + 4], seg[axis + 6]]; return mix(mix(mix(p, q, a), mix(q, r, a), b), mix(mix(q, r, a), mix(r, s, a), b), c); };
      [[t0, t0, t0], [t0, t0, t1], [t0, t1, t1], [t1, t1, t1]].forEach(abc => out.push(bloom(0, ...abc), bloom(1, ...abc)));
      return out;
    }
    // A subpath cut to box = [x0, y0, x1, y1] as open runs { segs, from, to }: from and to say whether that end was cut
    function mtRuns(sub, box) {
      const runs = []; let run = null;
      const inside = (x, y) => x >= box[0] - 1e-6 && x <= box[2] + 1e-6 && y >= box[1] - 1e-6 && y <= box[3] + 1e-6;
      sub.segs.forEach((seg, i) => {
        const ts = [0, 1]; mtMeets(seg, 0, box[0], ts); mtMeets(seg, 0, box[2], ts); mtMeets(seg, 1, box[1], ts); mtMeets(seg, 1, box[3], ts);
        ts.sort((p, q) => p - q);
        for (let n = 1; n < ts.length; n++) {
          if (ts[n] - ts[n - 1] < 1e-9) continue;
          const mid = (ts[n] + ts[n - 1]) / 2;
          if (!inside(mtAt(seg, 0, mid), mtAt(seg, 1, mid))) { if (run) { run.to = true; run = null; } continue; }
          if (!run) { run = { segs: [], from: i > 0 || ts[n - 1] > 0, to: false }; runs.push(run); if (i === 0 && ts[n - 1] === 0) run.first = true; }
          const last = run.segs[run.segs.length - 1], part = mtPart(seg, ts[n - 1], ts[n]);
          if (last && run.part === i) run.segs[run.segs.length - 1] = mtPart(seg, run.t0, ts[n]); else { run.segs.push(part); run.part = i; run.t0 = ts[n - 1]; }
        }
      });
      // a closed line that was cut somewhere else goes on through the point where it began
      if (sub.closed && run && !run.to && runs.length > 1 && runs[0].first) { const head = runs.shift(); run.segs = run.segs.concat(head.segs); run.to = head.to; }
      else if (sub.closed && run && !run.to && runs.length === 1 && run.first) run.closed = true;   // nothing was cut
      return runs;
    }
    // A closed subpath cut to the box, as one closed list of pieces (it may run along the edges of the box, which paints nothing)
    function mtCutFill(segs, box) {
      for (const [axis, v, low] of [[0, box[0], true], [0, box[2], false], [1, box[1], true], [1, box[3], false]]) {
        const out = [];
        const add = part => { const last = out[out.length - 1]; if (last && mkFar(mtEnd(last), part)) out.push([...mtEnd(last), part[0], part[1]]); out.push(part); };
        segs.forEach(seg => {
          const ts = [0, 1]; mtMeets(seg, axis, v, ts); ts.sort((p, q) => p - q);
          for (let n = 1; n < ts.length; n++) { if (ts[n] - ts[n - 1] < 1e-12) continue; const at = mtAt(seg, axis, (ts[n] + ts[n - 1]) / 2); if (low ? at >= v : at <= v) add(mtPart(seg, ts[n - 1], ts[n])); }
        });
        if (!out.length) return null;
        if (mkFar(mtEnd(out[out.length - 1]), out[0])) out.push([...mtEnd(out[out.length - 1]), out[0][0], out[0][1]]);
        segs = out;
      }
      return segs;
    }

    // Splits a dashed run into its dashes. An end that lies on the edge of the tile gets the middle of a dash, so that the
    // other half, on the opposite edge, completes it; the dashes are stretched a little to make that come out.
    function mtDashes(run, dash, over, out) {
      const pts = []; run.segs.forEach((seg, i) => { if (!i) pts.push([seg[0], seg[1]]); if (seg.length > 4) mkCurvePts([seg[0], seg[1]], ['C', ...seg.slice(2)], 0.02, pts); else pts.push([seg[2], seg[3]]); });
      const far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const all = far[far.length - 1], on = dash[0], per = on + (dash[1] == null ? on : dash[1]), share = on / per, odd = run.from === run.to ? 0 : share / 2;
      if (!(all > 1e-6)) return;
      const step = all / (Math.max(1, Math.round(all / per - odd)) + (run.from || run.to ? odd : 0)), shift = run.from ? -share / 2 : 0;
      const at = s => { let i = 1; while (i < far.length - 1 && far[i] < s) i++; const t = (s - far[i - 1]) / (far[i] - far[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; };
      for (let n = 0; (n + shift) * step < all - 1e-9; n++) {
        let a = (n + shift) * step, b = a + share * step;
        if (a < 0) a = -over; else a = Math.max(0, a);
        if (b > all - 1e-9) b = run.to ? all + over : all;
        const list = [at(a)]; far.forEach((s, i) => { if (s > Math.max(a, 0) + 1e-9 && s < Math.min(b, all) - 1e-9) list.push(pts[i]); }); list.push(at(b));
        list.forEach((p, i) => out.push([i ? 'L' : 'M', p[0], p[1]]));
      }
    }

    /**
     * mtCut(ops, box, opts) -> ops: everything outside box is taken away. The caller gives a box that is wider than the tile, so
     * that a line just outside still paints its half inside. opts.fills: another box for the fills. opts.cell: dashed lines
     * are cut exactly here and split into dashes. opts.whole: keeps whole subpaths that reach into the box, uncut. A clip that leaves the whole box free is dropped; layers and empty groups go too.
     */
    function mtCut(ops, box, opts) {
      opts = opts || {};
      const out = [], stack = [], none = { t: '' }, fillBox = opts.fills || box, corners = [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]];
      const top = () => stack[stack.length - 1], paint = op => { stack.forEach(f => { f.used = true; }); out.push(op); };
      const away = (b, r) => b[2] < r[0] || b[0] > r[2] || b[3] < r[1] || b[1] > r[3], within = (b, r) => b[0] >= r[0] && b[2] <= r[2] && b[1] >= r[1] && b[3] <= r[3];
      ops.forEach(op => {
        if (op.t === 'save') { stack.push({ at: out.length, used: false, clip: false, shut: !!top() && top().shut }); out.push(op); return; }
        if (op.t === 'restore') { const f = stack.pop(); if (!f) return; if (!f.used) out.length = f.at; else if (!f.clip) out[f.at] = none; else out.push(op); return; }
        if (stack.length && top().shut) return;
        if (op.t === 'clip') {
          const loops = mkLoops(op.d, MK_TOL), clip = loops.length ? mkClip(loops) : null, f = top();
          if (!clip || away([clip.box.x0, clip.box.y0, clip.box.x1, clip.box.y1], box)) { if (f) f.shut = true; return; }
          if (clip.convex && corners.every(p => mkWind(loops, p[0], p[1]))) return;
          if (f) f.clip = true;
          out.push(op);
        } else if (op.t === 'fill') {
          const d = [];
          mtSubs(op.d).forEach(sub => { const b = mtBox(sub.segs); if (away(b, fillBox)) return; const segs = opts.whole || within(b, fillBox) ? sub.segs : mtCutFill(mkFar(mtEnd(sub.segs[sub.segs.length - 1]), sub.segs[0]) ? sub.segs.concat([[...mtEnd(sub.segs[sub.segs.length - 1]), sub.segs[0][0], sub.segs[0][1]]]) : sub.segs, fillBox); if (segs) mtPath(segs, true, d); });
          if (d.length) paint({ t: 'fill', d, s: op.s });
        } else if (op.t === 'stroke') {
          const dashed = op.s.dash.length > 0 && opts.cell, edge = dashed ? opts.cell : box, d = [], split = [];
          mtSubs(op.d).forEach(sub => {
            const b = mtBox(sub.segs); if (away(b, edge)) return;
            if (opts.whole || within(b, edge)) { mtPath(sub.segs, sub.closed, d); return; }
            mtRuns(sub, edge).forEach(run => { if (dashed && (run.from || run.to)) mtDashes(run, op.s.dash, op.s.lw, split); else mtPath(run.segs, !!run.closed, d); });
          });
          if (d.length) paint({ t: 'stroke', d, s: op.s });
          if (split.length) paint({ t: 'stroke', d: split, s: Object.assign({}, op.s, { dash: [] }) });
        } else if (op.t === 'text') { const r = op.size * (0.6 * op.str.length + 1); if (!away([op.x - r, op.y - r, op.x + r, op.y + r], box)) paint(op); }
        else if (op.t === 'img') { const xs = [0, op.m[0], op.m[2], op.m[0] + op.m[2]].map(v => v + op.m[4]), ys = [0, op.m[1], op.m[3], op.m[1] + op.m[3]].map(v => v + op.m[5]); if (!away([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], box)) paint(op); }
      });
      return out.filter(op => op !== none);
    }

    /* ======================== The plan ======================== */
    const mtWidest = ops => ops.reduce((most, op) => (op.t === 'stroke' ? Math.max(most, op.s.lw) : most), 0);

    // Lays copies of ops (each with its matrix [a, b, c, d, e, f]) and keeps what lies in the box. win: a rectangle [x0, y0, x1, y1] of the drawing that alone is used
    function mtLay(ops, copies, box, win) {
      const out = [];
      copies.forEach(m => {
        const rec = new VectorRecorder();
        rec.save(); rec.transform(...m);
        if (win) { rec.beginPath(); rec.rect(win[0], win[1], win[2] - win[0], win[3] - win[1]); rec.clip(); }
        makeReplay(ops, rec, 1, 0, 0);
        rec.restore();
        mtCut(rec.ops, box, { whole: true }).forEach(op => out.push(op));
      });
      return out;
    }

    /**
     * mtPlan(P, take) -> { w, h, ops, tile, count, angle, way } or { why: 'none' | 'far' | 'empty' }
     *   P       the settings of the tab (see MT_SETTINGS); take: makeCapture or one that remembers
     *   w, h    the tile in mm, before the size in % is applied
     *   ops     everything that reaches into the tile or a strip round it, for the check
     *   tile    the same cut to the tile and the strip, with the dashes of lines that cross an edge set so that they join: for the files and the preview
     *   why     'none': the shifts are not known, 'far': no rectangle of a sensible size, 'empty': nothing is drawn there
     */
    function mtPlan(P, take) {
      take = take || makeCapture;
      const bands = !!P.bands, plain = ops => (P.only === 'lines' ? ops.filter(op => op.t !== 'fill' && op.t !== 'img') : ops);
      let w, h, ops, count = 1, angle = 0, strip = 0;
      if (P.way === 'own') {
        const rep = mtRepeat(); if (!rep) return { why: 'none' };
        const rect = mtRect(rep.T1, rep.T2); if (!rect) return { why: 'far' };
        ({ w, h, count, angle } = rect);
        const ca = Math.cos(angle), sa = Math.sin(angle), sx = P.sx / 100 * w, sy = P.sy / 100 * h, mid = [rep.origin[0] + sx * ca - sy * sa, rep.origin[1] + sx * sa + sy * ca];
        // a broad strip round the tile is checked too: a wrong shift can leave the edges alone and still spoil the pattern
        strip = 0.45 * Math.min(w, h);
        const need = Math.hypot(w / 2 + strip, h / 2 + strip) + Math.hypot(mid[0], mid[1]) + 4, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => [p[0] * (w / 2 + strip + 2), p[1] * (h / 2 + strip + 2)]).map(p => [mid[0] + p[0] * ca - p[1] * sa, mid[1] + p[0] * sa + p[1] * ca]);
        const cap = mtField(rep, need, corners, bands, take);
        if (!mtCovers(cap, corners)) return { why: 'far' };
        const pad = mtWidest(cap.ops) + 1 + strip;
        ops = mtLay(plain(cap.ops), [[ca, -sa, sa, ca, w / 2 - mid[0] * ca - mid[1] * sa, h / 2 + mid[0] * sa - mid[1] * ca]], [-pad, -pad, w + pad, h + pad]);
      } else {
        const cap = take({ strapwork: bands }); if (!cap || !cap.ops.length) return { why: 'empty' };
        const rim = cap.clip ? mkClip([cap.clip.pts]) : null, onRim = op => !!rim && op.t === 'stroke' && (list => list.length > 0 && mkOnEdge(list, rim))(mkPieces(op.d, MK_TOL));
        const mine = plain(P.way === 'mirror' || !P.frame ? cap.ops.filter(op => !onRim(op)) : cap.ops), pad = mtWidest(mine) + 1;
        if (P.way === 'mirror') {
          // a rectangle out of the middle of the drawing, and its mirror images: what reaches an edge meets itself there
          const box = cap.clip ? mkBox([cap.clip.pts]) : cap.box, share = (rim && !cap.clip.circle ? 0.98 : 0.7) * P.part / 100, a = box.w * share, b = box.h * share;
          const cx = (box.x0 + box.x1) / 2 + P.mx / 200 * box.w, cy = (box.y0 + box.y1) / 2 + P.my / 200 * box.h, x0 = cx - a / 2, y0 = cy - b / 2, copies = [];
          if (!(a > 0.5 && b > 0.5)) return { why: 'empty' };
          for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) { const fx = i % 2 ? -1 : 1, fy = j % 2 ? -1 : 1; copies.push([fx, 0, 0, fy, fx > 0 ? i * a - x0 : (i + 1) * a + x0, fy > 0 ? j * b - y0 : (j + 1) * b + y0]); }
          w = 2 * a; h = 2 * b; count = 4;
          ops = mtLay(mine, copies, [-pad, -pad, w + pad, h + pad], [x0 - 0.02, y0 - 0.02, x0 + a + 0.02, y0 + b + 0.02]);
        } else {
          // the drawing as a motif: its size with the lines, turned as asked
          const spin = P.spin * DEG, mirror = P.alt === 'mirror', pts = []; let rad = 0;
          const turned = p => [p[0] * Math.cos(spin) - p[1] * Math.sin(spin), p[0] * Math.sin(spin) + p[1] * Math.cos(spin)];
          const base = cap.box, c0 = [(base.x0 + base.x1) / 2, (base.y0 + base.y1) / 2];
          cap.lines.forEach(l => l.pts.forEach(p => { pts.push([turned(p)]); rad = Math.max(rad, Math.hypot(p[0] - c0[0], p[1] - c0[1])); })); cap.fills.forEach(f => f.pts.forEach(p => { pts.push([turned(p)]); rad = Math.max(rad, Math.hypot(p[0] - c0[0], p[1] - c0[1])); }));
          const lines = cap.lines.reduce((most, l) => Math.max(most, l.w), 0), all = mkBox(pts), wide = Math.max(1, all.w + lines), high = Math.max(1, all.h + lines), more = 1 + P.gap / 100, round = rad <= 1.02 * Math.max(base.w, base.h) / 2;
          const mid = [(all.x0 + all.x1) / 2, (all.y0 + all.y1) / 2]; let W = wide * more, H = high * more, A, B, odd, pair;
          if (P.alt === 'quarter' || P.way === 'hex') W = H = Math.max(W, H);
          const part = 1 / +P.shift;
          if (P.way === 'brick') { A = [W, 0]; B = [W * part, H]; odd = (i, j) => j; } else if (P.way === 'drop') { A = [W, H * part]; B = [0, H]; odd = i => i; }
          else if (P.way === 'hex') { if (!round) W = Math.max(W, H * 2 / Math.sqrt(3)); A = [W, 0]; B = [W / 2, W * Math.sqrt(3) / 2]; odd = (i, j) => j; } else { A = [W, 0]; B = [0, H]; odd = (i, j) => i + j; }
          // when every second copy differs, only the shifts between equal copies count
          const plus = (p, q, m, n) => [m * p[0] + n * q[0], m * p[1] + n * q[1]];
          pair = P.alt === 'none' ? [A, B] : P.way === 'grid' ? [plus(A, B, 1, 1), plus(A, B, 1, -1)] : P.way === 'drop' ? [plus(A, B, 2, 0), B] : [A, plus(A, B, 0, 2)];
          const rect = mtRect(...pair); if (!rect || rect.angle) return { why: 'far' };
          w = rect.w; h = rect.h; count = rect.count * (P.alt === 'none' ? 1 : 2);
          const reach = Math.hypot(wide, high) / 2 + pad, sx = P.sx / 100 * w, sy = P.sy / 100 * h, copies = [], det = A[0] * B[1] - A[1] * B[0];
          // all places whose copy can reach the tile, always in the same order: so copies that overlap do it everywhere in the same way
          const near = [[-reach, -reach], [w + reach, -reach], [w + reach, h + reach], [-reach, h + reach]].map(p => [p[0] - w / 2 + sx, p[1] - h / 2 + sy]).map(p => [(p[0] * B[1] - p[1] * B[0]) / det, (A[0] * p[1] - A[1] * p[0]) / det]);
          const span = k => [Math.floor(Math.min(...near.map(p => p[k]))), Math.ceil(Math.max(...near.map(p => p[k])))], [i0, i1] = span(0), [j0, j1] = span(1);
          for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
            const x = i * A[0] + j * B[0] + w / 2 - sx, y = i * A[1] + j * B[1] + h / 2 - sy; if (x < -reach || x > w + reach || y < -reach || y > h + reach) continue;
            const other = P.alt !== 'none' && ((odd(i, j) % 2) + 2) % 2, a = spin + (other && !mirror ? (P.alt === 'half' ? Math.PI : Math.PI / 2) : 0), f = other && mirror ? -1 : 1, ca = Math.cos(a), sa = Math.sin(a);
            // turned about the middle of the motif; a mirror image is flipped after that
            const extra = a - spin, mx = f * (mid[0] * Math.cos(extra) - mid[1] * Math.sin(extra)), my = mid[0] * Math.sin(extra) + mid[1] * Math.cos(extra);
            copies.push([f * ca, sa, f * -sa, ca, x - mx, y - my]);
          }
          ops = mtLay(mine, copies, [-pad, -pad, w + pad, h + pad]);
        }
      }
      if (!ops.some(op => op.t === 'fill' || op.t === 'stroke' || op.t === 'text' || op.t === 'img')) return { why: 'empty' };
      const pad = mtWidest(ops) + 1;
      return { w, h, count, angle, strip, way: P.way, ops, tile: mtCut(ops, [-pad, -pad, w + pad, h + pad], { cell: [0, 0, w, h] }) };
    }

    /* ======================== 3. The check ======================== */
    // A subpath as points. Equal curves get equally many, wherever they lie (a rounding error must not decide): so they can be compared
    function mtFlat(segs) {
      const pts = [[segs[0][0], segs[0][1]]];
      segs.forEach(seg => {
        if (seg.length < 5) { pts.push([seg[2], seg[3]]); return; }
        const bend = 6 * Math.max(Math.hypot(seg[0] - 2 * seg[2] + seg[4], seg[1] - 2 * seg[3] + seg[5]), Math.hypot(seg[2] - 2 * seg[4] + seg[6], seg[3] - 2 * seg[5] + seg[7])), n = Math.max(1, Math.min(200, Math.ceil(Math.sqrt(bend / 0.08) - 1e-4)));
        for (let i = 1; i <= n; i++) pts.push([mtAt(seg, 0, i / n), mtAt(seg, 1, i / n)]);
      });
      return pts;
    }
    const mtLoops = d => mtSubs(d).map(sub => mtFlat(sub.segs)).filter(pts => pts.length > 2);
    // The recording made ready to be asked what is painted along a straight line: every curve as short lines
    function mtReady(ops) {
      const list = [], stack = []; let clips = [];
      ops.forEach(op => {
        if (op.t === 'save') stack.push(clips); else if (op.t === 'restore') clips = stack.pop() || [];
        else if (op.t === 'clip') clips = clips.concat([mtLoops(op.d)]);
        else if (op.t === 'fill') { const loops = mtLoops(op.d); if (loops.length) list.push({ kind: 'fill', loops, box: mkBox(loops), s: op.s, clips }); }
        else if (op.t === 'stroke') {
          const segs = []; mtSubs(op.d).forEach(sub => { const pts = mtFlat(sub.segs); for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]]); });
          list.push({ kind: 'line', segs, s: op.s, clips });
        } else if (op.t === 'text') list.push({ kind: 'text', op, clips });
      });
      return list;
    }
    // Where the inside of loops lies along the line x = at (axis 0) or y = at (axis 1): [[from, to] ...]
    function mtSpans(loops, axis, at) {
      const hits = [], other = 1 - axis;
      loops.forEach(pts => { for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const p = pts[j], q = pts[i]; if ((p[axis] <= at) !== (q[axis] <= at)) hits.push([p[other] + (q[other] - p[other]) * (at - p[axis]) / (q[axis] - p[axis]), q[axis] > p[axis] ? 1 : -1]); } });
      hits.sort((one, two) => one[0] - two[0]);
      const out = []; let wind = 0;
      hits.forEach(([v, way]) => { const was = wind; wind += way; if (!was && wind) out.push([v, v]); else if (was && !wind) out[out.length - 1][1] = v; });
      return out;
    }
    // Everything painted along one line, from the bottom layer to the top one, and how many lines cross it between 0 and long. A stroke that only
    // runs beside the line counts too, as far as its thickness reaches (its ends are taken as round).
    function mtLook(list, axis, at, long) {
      const other = 1 - axis, lo = axis ? 'y0' : 'x0', hi = axis ? 'y1' : 'x1', known = new Map(), paint = [], lines = new Set();
      const clipSpans = loops => { if (!known.has(loops)) known.set(loops, mtSpans(loops, axis, at)); return known.get(loops); };
      list.forEach(one => {
        let spans = [];
        if (one.kind === 'fill') { if (one.box[lo] <= at && one.box[hi] >= at) spans = mtSpans(one.loops, axis, at); }
        else if (one.kind === 'line') {
          const r = one.s.lw / 2;
          one.segs.forEach(seg => {
            const p = seg[axis] - at, q = seg[axis + 2] - at; if ((p > r && q > r) || (p < -r && q < -r)) return;
            const u = seg[other], v = seg[other + 2], reach = Math.hypot(q - p, v - u); let from = Infinity, to = -Infinity;
            const add = (mid, half) => { if (mid - half < from) from = mid - half; if (mid + half > to) to = mid + half; };
            if (Math.abs(p) < r) add(u, Math.sqrt(r * r - p * p)); if (Math.abs(q) < r) add(v, Math.sqrt(r * r - q * q));
            if (reach > 1e-9) for (const side of [r, -r]) { const dx = -(v - u) / reach * side, dy = (q - p) / reach * side, a = p + dx, b = q + dx; if ((a <= 0) !== (b <= 0)) add(u + dy + (v - u) * a / (a - b), 0); }
            if ((p <= 0) !== (q <= 0)) { const hit = u + (v - u) * p / (p - q); if (hit > 0 && hit < long) lines.add(Math.round(hit * 20)); }
            if (to > from) spans.push([from, to]);
          });
        }
        if (spans.length) paint.push({ spans, s: one.s, clips: one.clips.map(clipSpans) });
      });
      return { paint, lines: lines.size };
    }
    const mtIn = (spans, v) => spans.some(p => v > p[0] && v < p[1]);
    function mtColour(paint, v) {
      let r = 0, g = 0, b = 0, a = 0;
      paint.forEach(one => { if (!mtIn(one.spans, v) || !one.clips.every(spans => mtIn(spans, v))) return; const t = one.s.a, sum = t + a * (1 - t); if (!(sum > 0)) return; r = (one.s.r * t + r * a * (1 - t)) / sum; g = (one.s.g * t + g * a * (1 - t)) / sum; b = (one.s.b * t + b * a * (1 - t)) / sum; a = sum; });
      return [r * a, g * a, b * a, a * 255];
    }
    /**
     * mtCheck(plan) -> { ok, sides: { ok, lines, bad }, ends: { ok, lines, bad } }
     * It looks at four places close to each edge, and for the drawing's own repeat at more places in the broad strip round the tile.
     * sides: the left and the right edge, ends: the top and the bottom. lines: how many lines cross that edge.
     * bad: over how many mm the colours beside the two edges differ, all places taken together.
     */
    function mtCheck(plan) {
      const list = mtReady(plan.ops), size = [plan.w, plan.h], out = [], strip = plan.strip;
      // over how many mm two rows of colours differ, from 0 to long; the second one is read from its place shift on
      const differ = (one, two, from, to, shift) => {
        const cuts = [from, to]; let bad = 0;
        [[one, 0], [two, shift]].forEach(([side, less]) => side.paint.forEach(p => [p.spans].concat(p.clips).forEach(spans => spans.forEach(s => s.forEach(v => { if (v - less > from && v - less < to) cuts.push(v - less); })))));
        cuts.sort((p, q) => p - q);
        for (let i = 1; i < cuts.length; i++) {
          if (cuts[i] - cuts[i - 1] < MT_GAP) continue;
          const mid = (cuts[i] + cuts[i - 1]) / 2, c1 = mtColour(one.paint, mid), c2 = mtColour(two.paint, mid + shift);
          if (c1.some((v, k) => Math.abs(v - c2[k]) > 2)) bad += cuts[i] - cuts[i - 1];
        }
        return bad;
      };
      [0, 1].forEach(axis => {
        const other = 1 - axis, long = size[other], less = Math.min(1, size[axis] / 10); let bad = 0, lines = 0;
        [-0.413 * less, -0.127 * less, 0.171 * less, 0.389 * less].concat(strip ? [-0.97, -0.61, -0.29, 0.23, 0.53, 0.89].map(part => part * strip) : []).forEach((off, n) => {
          const one = mtLook(list, axis, off, long), two = mtLook(list, axis, size[axis] + off, long);
          if (n === 1) lines = one.lines;
          bad += differ(one, two, 0, long, 0);
        });
        // the strip once more, now along the shift: this notices a shift that is a little too long or too short
        if (strip) for (let n = 0; n < 12; n++) { const row = mtLook(list, other, long * (n + 0.417) / 12); bad += differ(row, row, -strip, strip, size[axis]); }
        // words that stand across an edge must stand across the other one too
        const words = at => list.filter(one => one.kind === 'text').map(one => ({ v: (axis ? one.op.y : one.op.x) - at, u: axis ? one.op.x : one.op.y, r: one.op.size * (0.6 * one.op.str.length + 1), str: one.op.str })).filter(t => Math.abs(t.v) < t.r * 0.8 && t.u > 0 && t.u < long);
        const w1 = words(0), w2 = words(size[axis]), alone = (from, to) => from.filter(t => !to.some(q => q.str === t.str && Math.abs(q.u - t.u) < 0.05 && Math.abs(q.v - t.v) < 0.05)).length;
        bad += alone(w1, w2) + alone(w2, w1);
        out.push({ ok: bad === 0, lines, bad });
      });
      return { ok: out[0].ok && out[1].ok, sides: out[0], ends: out[1] };
    }

    /* ======================== 4. The files ======================== */
    const MT_BACK = { none: null, paper: PARCHMENT, white: '#ffffff' };
    // Width and height in whole pixels, side: the longer one. Even numbers when the tile has mirrored halves, so that these meet between two pixels
    function mtPixels(plan, side) {
      const k = side / Math.max(plan.w, plan.h), even = plan.way === 'mirror', fit = v => (even ? 2 * Math.max(1, Math.round(v * k / 2)) : Math.max(1, Math.round(v * k)));
      return { W: fit(plan.w), H: fit(plan.h) };
    }
    // Paints the tile on W x H pixels of a canvas from (0, 0). The tile fills whole pixels exactly, so copies side by side show no seam
    function mtPaint(c, plan, W, H, back) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, 0, W, H); c.clip();
      if (MT_BACK[back]) { c.fillStyle = MT_BACK[back]; c.fillRect(0, 0, W, H); }
      c.scale(W / plan.w, H / plan.h);
      makeReplay(plan.tile, c, 1, 0, 0);
      c.restore();
    }
    function mtPNG(plan, side, back) {
      const { W, H } = mtPixels(plan, side), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      mtPaint(cv.getContext('2d'), plan, W, H, back);
      return new Promise((done, not) => cv.toBlob(blob => (blob ? done(blob) : not(new Error('PNG'))), 'image/png'));
    }
    // The vector file: the fills end exactly on the edges, a line a little outside them (else a slanting line would lack a corner), and one clip closes it off
    function mtSVG(plan, scale, back, title) {
      const k = 10, w = plan.w * scale, h = plan.h * scale, W = w * k, H = h * k, rec = new VectorRecorder(), n = v => (+v.toFixed(4)).toString(), pad = mtWidest(plan.tile);
      if (MT_BACK[back]) { rec.fillStyle = MT_BACK[back]; rec.beginPath(); rec.rect(0, 0, W, H); rec.fill(); }
      makeReplay(mtCut(plan.tile, [-pad, -pad, plan.w + pad, plan.h + pad], { fills: [0, 0, plan.w, plan.h] }), rec, k * scale, 0, 0);
      return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${n(w)}mm" height="${n(h)}mm" viewBox="0 0 ${n(W)} ${n(H)}">\n<title>${escapeXML(title)}</title>\n<clipPath id="tile"><rect width="${n(W)}" height="${n(H)}"/></clipPath>\n<g clip-path="url(#tile)">\n${opsToSVGBody(rec.ops, 'm')}</g>\n</svg>\n`;
    }

    /* ======================== The tab ======================== */
    const mtWoven = () => (isPlateMode() && !!state.strapwork) || (state.mode === 'generators' && state.generators.activeId === 'celtic-knots' && state.generators.celtic.weave);
    const mtMotif = P => P.way !== 'own' && P.way !== 'mirror';
    // own: whether the drawing has a repeat of its own; bands: whether woven bands are on the screen
    const MT_SETTINGS = (own, bands) => [
      { k: 'way', label: 'How it repeats', t: 'sel', def: own ? 'own' : 'grid', opts: (own ? [['own', 'Its own repeat (exact)']] : []).concat([['grid', 'Square grid'], ['brick', 'Brick (rows shifted)'], ['drop', 'Half-drop (columns shifted)'], ['hex', 'Hexagonal'], ['mirror', 'Mirrored']]), tip: 'Its own repeat cuts one tile out of the pattern itself. The other ways lay copies of the whole drawing side by side, or mirror a part of it.' },
      { k: 'scale', label: 'Size of the tile (%)', t: 'range', def: 100, min: 10, max: 400, step: 1, tip: 'At 100 everything has the size it has in the drawing. The lines grow and shrink with it.' },
      { k: 'gap', label: 'Space between the copies (%)', t: 'range', def: 0, min: -40, max: 100, step: 1, on: mtMotif, tip: 'How far the copies stand apart, compared with their size. A minus number lets them overlap.' },
      { k: 'part', label: 'Part of the drawing that is used (%)', t: 'range', def: 100, min: 20, max: 140, step: 1, on: P => P.way === 'mirror', tip: 'At 100 the largest square that fits in the drawing is mirrored. Smaller takes less of it, larger can leave empty corners.' },
      { k: 'back', label: 'Background', t: 'sel', def: 'none', opts: [['none', 'Transparent'], ['paper', 'Paper colour'], ['white', 'White']], tip: 'What lies behind the drawing. Where it is transparent, the colour of the fabric or the page shows through.' },
      { k: 'px', label: 'Picture size for PNG (pixels)', t: 'sel', def: 2048, opts: [[1024, '1024'], [2048, '2048'], [4096, '4096']], tip: 'The longer side of the picture. More pixels print sharper and make a larger file.' },
      { k: 'line', label: 'Show the edge of one tile', t: 'bool', def: true, tip: 'Draws a dashed line round the middle tile in the preview. It is not in the files.' },
      { k: 'shift', label: 'Shift of each row or column', t: 'sel', def: '2', opts: [['2', 'Half'], ['3', 'A third'], ['4', 'A quarter']], adv: true, on: P => P.way === 'brick' || P.way === 'drop', tip: 'How far each row (or column) is moved along from the one before.' },
      { k: 'alt', label: 'Every second copy', t: 'sel', def: 'none', opts: [['none', 'The same'], ['half', 'Turned by half a turn'], ['quarter', 'Turned by a quarter turn'], ['mirror', 'Mirrored']], adv: true, on: mtMotif, tip: 'Turns or mirrors every second copy, so that the repeat is less easy to see.' },
      { k: 'spin', label: 'Turn the copies (°)', t: 'range', def: 0, min: -180, max: 180, step: 1, adv: true, on: mtMotif, tip: 'Turns the drawing in its place, while the rows stay straight.' },
      { k: 'frame', label: 'Keep the frame of the drawing', t: 'bool', def: true, adv: true, on: mtMotif, tip: 'Keeps the line round the drawing, where it has one.' },
      { k: 'mx', label: 'Mirrored part: to the side (%)', t: 'range', def: 0, min: -60, max: 60, step: 1, adv: true, on: P => P.way === 'mirror', tip: 'Takes the mirrored part further left or right in the drawing.' },
      { k: 'my', label: 'Mirrored part: up or down (%)', t: 'range', def: 0, min: -60, max: 60, step: 1, adv: true, on: P => P.way === 'mirror', tip: 'Takes the mirrored part higher or lower in the drawing. A minus number is higher.' },
      { k: 'sx', label: 'Start of the tile: to the side (%)', t: 'range', def: 0, min: -50, max: 50, step: 1, adv: true, on: P => P.way !== 'mirror', tip: 'Cuts the tile at another place, so that something else stands in its middle. The finished pattern stays the same.' },
      { k: 'sy', label: 'Start of the tile: up or down (%)', t: 'range', def: 0, min: -50, max: 50, step: 1, adv: true, on: P => P.way !== 'mirror', tip: 'Cuts the tile at another height. The finished pattern stays the same.' },
      { k: 'only', label: 'What is drawn', t: 'sel', def: 'all', opts: [['all', 'Lines and colours'], ['lines', 'Lines only']], adv: true, tip: 'Lines only leaves the filled shapes out, for colouring in or for printing in one colour.' },
      { k: 'bands', label: 'Keep the woven bands', t: 'bool', def: true, adv: true, on: () => bands, tip: 'Keeps bands that pass over and under each other. Without it there is one line in the middle of each band.' }
    ];

    makeTab({
      id: 'tile', name: 'Repeat tile', order: 22,
      build(host, ctx) {
        const rep = mtRepeat(), bands = mtWoven();
        const intro = document.createElement('p'); intro.className = 'text-xs text-amber-100/85';
        intro.textContent = 'One tile that can be laid side by side without a seam, for fabric, wallpaper, wrapping paper or a background.';
        host.appendChild(intro);
        let plan = null, check = null;
        const files = () => {
          const off = !plan || !!plan.why || !check.ok, P = vals, name = ctx.fileName('tile');
          ctx.saves([
            { label: 'Save SVG', title: 'A vector file in its true size, for printing on demand and for drawing programs', off, run() { triggerBlobDownload(new Blob([mtSVG(plan, P.scale / 100, P.back, I18N.T(ctx.title))], { type: 'image/svg+xml' }), name + '.svg'); showToast('Saved the tile as SVG.'); } },
            { label: 'Save PNG', title: 'A picture whose edges fall exactly between two pixels', off, async run() { const blob = await mtPNG(plan, +P.px, P.back); triggerBlobDownload(blob, name + '-' + P.px + '.png'); showToast('Saved the tile as PNG.'); } }
          ]);
        };
        const words = () => {
          const P = vals, say = [], mm = v => String(+v.toFixed(1)), inch = v => (v / 25.4).toFixed(2);
          if (plan.why) {
            say.push(plan.why === 'far' ? { text: 'This pattern repeats, but no rectangle of a sensible size fits its repeat exactly. Choose another way, or change the angle, slant or height in the settings of the drawing.', kind: 'warn' } : { text: 'Nothing is drawn in this part. Choose another part or another way.', kind: 'warn' });
            return say;
          }
          const w = plan.w * P.scale / 100, h = plan.h * P.scale / 100, { W, H } = mtPixels(plan, +P.px);
          if (check.ok) say.push({ text: 'Edges match', kind: 'good' }, !check.sides.lines && !check.ends.lines ? 'Lines and colours were compared beside all four edges. No line runs across them.' : `Lines and colours were compared beside all four edges. ${check.sides.lines} lines run on from side to side and ${check.ends.lines} from top to bottom.`);
          else say.push({ text: `The edges do not match: beside them the drawing differs over ${mm(Math.max(0.1, check.sides.bad + check.ends.bad))} mm. This tile would show a seam, so it cannot be saved. Choose another way.`, kind: 'warn' });
          say.push(`Tile: ${mm(w)} × ${mm(h)} mm (${inch(w)} × ${inch(h)} in)`, `PNG: ${W} × ${H} pixels, ${Math.round(W / (w / 25.4))} to the inch at this size`);
          if (plan.way === 'own' && plan.count > 1) say.push(`It holds ${plan.count} of the smallest repeats: that is the smallest rectangle that fits.`);
          const deg = Math.abs(plan.angle / DEG); if (deg > 0.01) say.push(`The pattern stands turned by ${mm(deg)}° in the tile, so that its edges are straight.`);
          return say;
        };
        const picture = () => {
          if (!plan || plan.why) { ctx.show(1, 1, () => {}, { back: vals.back }); return; }
          ctx.show(3 * plan.w, 3 * plan.h, (c, k, place) => {   // whole pixels for each tile, as in the PNG
            const W = Math.max(1, Math.round(place.w / 3)), H = Math.max(1, Math.round(place.h / 3)), one = document.createElement('canvas'); one.width = W; one.height = H;
            mtPaint(one.getContext('2d'), plan, W, H, vals.back);
            c.setTransform(1, 0, 0, 1, place.x, place.y);
            for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) c.drawImage(one, col * W, row * H);
            if (vals.line) { const thick = Math.max(1, Math.round((window.devicePixelRatio || 1) * 1.5)); c.lineWidth = thick * 2; c.strokeStyle = 'rgba(255, 255, 255, 0.75)'; c.setLineDash([]); c.strokeRect(W, H, W, H); c.lineWidth = thick; c.strokeStyle = '#c0261d'; c.setLineDash([6 * thick, 4 * thick]); c.strokeRect(W, H, W, H); c.setLineDash([]); }
          }, { back: vals.back });
        };
        const make = () => ctx.work(() => { plan = mtPlan(Object.assign({}, vals, { bands: vals.bands && bands }), ctx.capture); check = plan.why ? null : mtCheck(plan); picture(); ctx.setResult(words()); files(); });
        const vals = ctx.panel(MT_SETTINGS(!!rep, bands), keys => {
          if (keys.every(key => key === 'line' || key === 'back')) { picture(); files(); return; }
          if (plan && keys.every(key => key === 'scale' || key === 'px')) { ctx.setResult(words()); files(); return; }
          ctx.later(make);
        }, host);
        if (!rep) { const note = document.createElement('p'); note.className = 'text-xs text-amber-100/85'; note.textContent = 'No repeat of its own is known for this drawing, so the copies are laid side by side.'; intro.after(note); }
        make();
      }
    });
