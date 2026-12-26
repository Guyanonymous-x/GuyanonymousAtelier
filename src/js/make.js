    /**
     * ============================================================================
     * V11 MAKE REAL THINGS, THE SHARED BASE
     * The drawing on screen as plain geometry, for everything that is made from it (repeat tiles, large prints, stained
     * glass, quilts, mosaic, laser cutting, automatic steps ...). There is no user text in this file.
     *
     *   makeCapture(opts)                       the drawing as { ops, lines, fills, clip, box, title }, or null
     *   makeFaces(lines, opts)                  the closed pieces between the lines
     *   makeOffset(pts, d, opts)                a shape made smaller (d > 0) or larger (d < 0) all round
     *   makeGroups(faces, opts)                 equal pieces together: A, B, C ...
     *   makeReplay(ops, target, k, dx, dy, opts)  draws the recording again, on a recorder or a canvas
     *
     * Everything is in mm, the centre of the drawing is (0, 0), x to the right, y DOWN, and a point is [x, y].
     * A closed list of points does not repeat its first point at the end. Names that start with mk are for this file only.
     * ============================================================================
     */
    const MK_TOL = 0.05;             // mm: how far a flattened curve may lie from the true curve
    const MK_BEND = 15 * DEG;        // a flattened curve never turns more than this from one short line to the next
    const MK_MAX_SEGS = 60000;       // makeFaces: more short lines than this (counted after straight runs are joined) are refused
    const MK_MAX_EDGES = 90000;      // makeFaces: more pieces of line between meeting points are refused too (some hundred long lines can cross that often)
    const MK_MAX_WORK = 3e7;         // makeGroups: gives up after about this many small comparisons (about 2 seconds)

    /* ======================== 1. The recording ======================== */

    // A recorder that remembers which curves are true circles, and the canvas behind a picture (for makeReplay on a canvas)
    class MakeRecorder extends VectorRecorder {
      arc(cx, cy, r, a0, a1, ccw) {
        const from = this.path.length, m = this.m;
        super.arc(cx, cy, r, a0, a1, ccw);
        const sf = this._scaleFactor(), same = Math.abs(m[0] * m[0] + m[1] * m[1] - m[2] * m[2] - m[3] * m[3]) < 1e-6 * sf * sf && Math.abs(m[0] * m[2] + m[1] * m[3]) < 1e-6 * sf * sf;
        if (!same || !(r > 0)) return;                       // stretched: an ellipse, kept as a plain curve
        const first = this.path.slice(from).filter(o => o[0] === 'C'), o = this._apply(cx, cy), flip = m[0] * m[3] - m[1] * m[2] < 0 ? -1 : 1;
        let sweep = a1 - a0;                                 // the same rule as in VectorRecorder.arc
        if (!ccw) { if (a1 - a0 >= TAU) sweep = TAU; else if (sweep < 0) sweep = sweep % TAU + (sweep % TAU < 0 ? TAU : 0); }
        else if (a0 - a1 >= TAU) sweep = -TAU; else if (sweep > 0) sweep = sweep % TAU - (sweep % TAU > 0 ? TAU : 0);
        const start = Math.atan2(m[1], m[0]) + flip * a0, arc = { cx: o[0], cy: o[1], r: r * sf, a0: start, a1: start + flip * sweep };
        first.forEach(seg => { seg.arc = arc; });
      }
      drawImage(img, ...rest) {
        const n = this.ops.length;
        super.drawImage(img, ...rest);
        if (this.ops.length > n) this.ops[n].src = img;
      }
    }

    // The colours of construction lines that a generator or lesson still draws on its last stage (GUIDE_COLOR counts everywhere).
    // Only there: other generators use the same red and blue for their ink.
    function mkGuideColours() {
      const id = state.generators.activeId, list = [GUIDE_COLOR];
      if (state.mode === 'perspective') list.push('#a8322b', '#1f5f8b');
      if (state.mode === 'generators' && !GX[id]) list.push('#a8322b', 'rgba(176, 132, 48, 0.9)', 'rgba(168, 50, 43, 0.6)');
      return list.map(parseColour);
    }
    const mkHex = s => '#' + [s.r, s.g, s.b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

    /**
     * makeCapture(opts) -> { ops, lines, fills, clip, box, title, tileCount }
     * Records the finished drawing (last step, without guides, instruments, labels of steps, wheels or comparison) in the modes
     * guided, practice, generators, lissajous and perspective. Returns null in paper mode, or when there is no drawing.
     * The screen, the settings and the plate stay exactly as they were, also when a drawing fails.
     *
     * opts (all optional)
     *   strapwork  true keeps woven bands as they are set on screen (bands are then very wide lines with a pale line on top).
     *              Without it plates and Celtic knots give the single line in the middle of each band.
     *   tileCount  1 (standard), 3 or 5: a tiling plate is built for a square of tileCount x the normal width instead of its circle.
     *              Rosettes, sacred plates, generators and Lissajous figures have no more to show and stay as they are.
     *   ppm        px per mm while recording (standard state.pxPerMM, as the SVG export). It only decides how thick lines are.
     *   tol        mm, how exactly curves are followed (standard 0.05)
     *
     * ops    the recording in mm: { t: 'save' | 'restore' | 'clip' | 'fill' | 'stroke' | 'text' | 'img' | 'layer' | 'endlayer' } with paths d of
     *        ['M', x, y], ['L', x, y], ['C', x1, y1, x2, y2, x, y], ['Z'] and styles s = { r, g, b, a, lw, cap, join, dash }.
     *        Guides are left out, and in perspective lessons the words too (they name the guides). For makeReplay.
     * lines  every stroke, cut to its clips: { pts, closed, col, a, w, kind, arc, dash, path }
     *          pts     [[x, y] ...], curves flattened       closed  true: the last point joins the first
     *          col     '#rrggbb'    a  opacity 0..1         w       width of the line in mm
     *          kind    'line' (straight pieces, also with corners), 'arc' (part of a circle, or a whole one), 'curve'
     *          arc     for kind 'arc' { cx, cy, r, a0, a1 }, angles in radians, x = cx + r cos a, y = cy + r sin a; a1 < a0 runs back. Else null
     *          dash    the dash pattern in mm, or null: a dashed line is given as one whole line
     *          path    a number: pieces with the same number come from one path, in order (a path of lines and arcs gives several)
     * fills  the filled shapes in drawing order, cut to their clips: { pts, holes, col, a }, holes = lists of points
     * clip   the outline that everything painted is cut to, { pts, circle: { cx, cy, r } or null }, or null when there is none
     * box    { x0, y0, x1, y1, w, h } round the middles of the lines and round the fills
     * title  the name of the drawing, in English as everywhere in the code
     * tileCount  what was really used
     */
    function makeCapture(opts) {
      opts = opts || {};
      const mode = state.mode, plate = mode === 'guided' || mode === 'practice';
      if (!plate && mode !== 'generators' && mode !== 'lissajous' && mode !== 'perspective') return null;
      const pat = plate ? currentPattern() : null, G = state.generators, L = state.lissajous;
      if (plate && (!pat || !currentGeom)) return null;
      const back = [], put = (obj, key, val) => { const had = Object.prototype.hasOwnProperty.call(obj, key), was = obj[key]; back.push(() => { if (had) obj[key] = was; else delete obj[key]; }); obj[key] = val; };
      const tiles = pat && pat.islamic && !pat.single && (opts.tileCount === 3 || opts.tileCount === 5) ? opts.tileCount : 1;
      const keepGeom = currentGeom, keepHandles = perspHandles, keepCache = Object.assign({}, GEN_CACHE), title = getActiveExportContext().title;
      const own = pat ? Object.entries(Object.getOwnPropertyDescriptors(pat)).filter(([, d]) => 'value' in d && d.writable) : []; // a build renews the plate's own steps and words
      const rec = new MakeRecorder(), guides = mkGuideColours();
      let ppm = state.pxPerMM;
      try {
        put(state, 'guideOpacity', 0); put(state, 'showInstruments', false); put(state, 'showDual', false); put(state, 'stepProgress', 1);
        if (state.compare) put(state.compare, 'on', false);
        if (!opts.strapwork) { put(state, 'strapwork', false); put(G.celtic, 'weave', false); }
        if (opts.ppm > 0) { ppm = opts.ppm; put(state, 'pxPerMM', ppm); }
        // ink in the very colour of the guides would be thrown away with them: draw it one shade off
        const ink = parseColour(state.inkColor), swap = guides.some(g => g.a === 1 && g.r === ink.r && g.g === ink.g && g.b === ink.b) ? Object.assign({}, ink, { g: ink.g > 0 ? ink.g - 1 : 1 }) : null;
        if (swap) put(state, 'inkColor', mkHex(swap));
        if (plate) {
          if (tiles > 1 || tiles !== state.tileCount) {
            const share = tiles === 3 ? 0.5 : 0.3, half = tiles * state.baseRadiusMM * ppm * share;
            put(state, 'tileCount', tiles);
            put(state, 'viewW', 2 * (half + 22)); put(state, 'viewH', 2 * (half + 10) + 115);   // islamicView then gives a square of half-side tiles x R
            currentGeom = pat.build(state.baseRadiusMM, state.variationIndex, activeFoldFor(pat));
          }
          put(state, 'currentStep', Math.max(0, (pat.steps || []).length - 1));
          renderPlate(rec, 0, 0, ppm, { forExport: true });
        } else if (mode === 'generators') { put(G, 'stepIndex', 4); renderGeneratorsLab(rec, 0, 0, ppm); }
        else if (mode === 'lissajous') { put(L, 'stepIndex', 4); put(L, 'showWheels', false); put(L, 'drift', false); renderLissajousLab(rec, 0, 0, ppm); }
        else {
          put(state.perspective, 'showGuides', false); put(state.perspective, 'stepIndex', 99);   // past the last step: no line is "new" any more
          renderPerspectiveAtelier(rec, state.viewW, state.viewH, state.viewW / 2, Math.max(70, (state.viewH - 54) / 2), ppm);
          const cx = state.viewW / 2, cy = Math.max(70, (state.viewH - 54) / 2);
          rec.ops = rec.ops.map(op => mkMoveOp(op, 1, -cx, -cy));
        }
        const isGuide = s => guides.some(g => Math.abs(g.r - s.r) < 0.5 && Math.abs(g.g - s.g) < 0.5 && Math.abs(g.b - s.b) < 0.5 && (g.a === 1 || Math.abs(g.a - s.a) < 0.02));
        const ops = rec.ops.filter(op => !((op.t === 'stroke' || op.t === 'fill') && isGuide(op.s)) && !(op.t === 'text' && mode === 'perspective')).map(op => {
          const out = mkMoveOp(op, 1 / ppm, 0, 0);
          if (swap && out.s && out.s.r === swap.r && out.s.g === swap.g && out.s.b === swap.b) { out.s.r = ink.r; out.s.g = ink.g; out.s.b = ink.b; }
          return out;
        });
        return Object.assign({ ops }, mkRead(ops, opts.tol > 0 ? opts.tol : MK_TOL), { title, tileCount: tiles });
      } finally {
        back.reverse().forEach(fn => fn());
        currentGeom = keepGeom; perspHandles = keepHandles;
        Object.keys(GEN_CACHE).forEach(key => { delete GEN_CACHE[key]; }); Object.assign(GEN_CACHE, keepCache);
        own.forEach(([key, d]) => { pat[key] = d.value; });
      }
    }

    // One recorded op scaled by k and then moved; a copy, the marks for circles and pictures go along
    function mkMoveOp(op, k, dx, dy) {
      const out = Object.assign({}, op);
      if (op.d) {
        const arcs = new Map();
        out.d = op.d.map(o => {
          const seg = o.map((v, i) => (i ? v * k + (i % 2 ? dx : dy) : v));
          if (o.arc) { if (!arcs.has(o.arc)) arcs.set(o.arc, Object.assign({}, o.arc, { cx: o.arc.cx * k + dx, cy: o.arc.cy * k + dy, r: o.arc.r * k })); Object.defineProperty(seg, 'arc', { value: arcs.get(o.arc), enumerable: false }); }
          return seg;
        });
      }
      if (op.s) { out.s = Object.assign({}, op.s); if (op.s.lw != null) { out.s.lw = op.s.lw * k; out.s.dash = (op.s.dash || []).map(v => v * k); } }
      if (op.t === 'text') { out.x = op.x * k + dx; out.y = op.y * k + dy; out.size = op.size * k; out.font = op.font.replace(/[\d.]+px/, out.size + 'px'); }
      if (op.t === 'img') {
        out.m = op.m.map((v, i) => v * k + (i === 4 ? dx : i === 5 ? dy : 0));
        if (op.src) { delete out.src; Object.defineProperty(out, 'src', { value: op.src, enumerable: false }); }
      }
      return out;
    }

    /* ---------------- paths to points ---------------- */
    const mkArea = pts => { let sum = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) sum += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1]; return sum / 2; };
    function mkBox(lists) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      lists.forEach(pts => pts.forEach(p => { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }));
      return x0 <= x1 ? { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 } : { x0: 0, y0: 0, x1: 0, y1: 0, w: 0, h: 0 };
    }
    // How often the loops run round a point (0 = outside)
    function mkWind(loops, x, y) {
      let wn = 0;
      for (const pts of loops) for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if (a[1] <= y ? b[1] > y : b[1] <= y) { const side = (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]); if (b[1] > a[1]) { if (side > 0) wn++; } else if (side < 0) wn--; }
      }
      return wn;
    }
    // The points of an arc. They lie at fixed angles of the circle, so that arcs of one circle that overlap have the same points.
    function mkArcPts(arc, tol) {
      const sweep = arc.a1 - arc.a0, full = Math.abs(sweep) > TAU - 1e-6;
      const step = Math.min(MK_BEND, 2 * Math.acos(Math.max(0.5, 1 - tol / arc.r))), n = Math.ceil(TAU / step / 24 - 1e-9) * 24, dir = sweep < 0 ? -1 : 1, angs = [];
      const at = a => [arc.cx + arc.r * Math.cos(a), arc.cy + arc.r * Math.sin(a)];
      if (full) { const from = Math.round(arc.a0 / TAU * n); for (let i = 0; i < n; i++) angs.push((from + dir * i) * TAU / n); }
      else {
        angs.push(arc.a0);
        const u0 = arc.a0 / TAU * n, u1 = arc.a1 / TAU * n, eps = 0.02;
        for (let i = dir > 0 ? Math.ceil(u0 + eps) : Math.floor(u0 - eps); dir > 0 ? i < u1 - eps : i > u1 + eps; i += dir) angs.push(i * TAU / n);
        angs.push(arc.a1);
      }
      return { pts: angs.map(at), angs, full };
    }
    function mkCurvePts(p0, o, tol, out) {
      const [, x1, y1, x2, y2, x3, y3] = o;
      const bend = Math.max(Math.hypot(p0[0] - 2 * x1 + x2, p0[1] - 2 * y1 + y2), Math.hypot(x1 - 2 * x2 + x3, y1 - 2 * y2 + y3)) * 6;
      const turn = (ax, ay, bx, by) => (Math.hypot(ax, ay) > 1e-9 && Math.hypot(bx, by) > 1e-9 ? Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)) : 0);
      const turns = turn(x1 - p0[0], y1 - p0[1], x2 - x1, y2 - y1) + turn(x2 - x1, y2 - y1, x3 - x2, y3 - y2);
      const n = Math.max(1, Math.min(400, Math.ceil(Math.max(Math.sqrt(bend / (8 * tol)), turns / MK_BEND))));
      for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; out.push(i === n ? [x3, y3] : [a * p0[0] + b * x1 + c * x2 + d * x3, a * p0[1] + b * y1 + c * y2 + d * y3]); }
    }
    const mkFar = (a, b) => Math.abs(a[0] - b[0]) > 1e-7 || Math.abs(a[1] - b[1]) > 1e-7;

    // A path as pieces { sub, pts, closed, kind, arc, angs }: a new piece begins wherever straight, round and other curves change. sub counts the subpaths.
    function mkPieces(d, tol) {
      const out = []; let sub = -1, start = null, cur = null, piece = null, first = 0;
      const open = kind => { if (!piece || piece.kind !== kind || kind === 'arc') { piece = { sub, pts: [cur], closed: false, kind, arc: null, angs: null }; out.push(piece); } return piece; };
      const lineTo = p => { if (!mkFar(cur, p)) return; open('line').pts.push(p); cur = p; };
      for (let i = 0; i < d.length; i++) {
        const o = d[i];
        if (o[0] === 'M') { sub++; start = cur = [o[1], o[2]]; piece = null; first = out.length; }
        else if (o[0] === 'L') lineTo([o[1], o[2]]);
        else if (o[0] === 'C') {
          if (o.arc) {
            const arc = o.arc; while (i + 1 < d.length && d[i + 1].arc === arc) i++;
            const end = d[i].slice(5), made = mkArcPts(arc, tol);
            piece = { sub, pts: made.pts, closed: made.full, kind: 'arc', arc: { cx: arc.cx, cy: arc.cy, r: arc.r, a0: arc.a0, a1: arc.a1 }, angs: made.angs };
            if (!made.full) { made.pts[0] = cur; made.pts[made.pts.length - 1] = end; }
            out.push(piece); cur = end; piece = null;
          } else { mkCurvePts(cur, o, tol, open('curve').pts); cur = [o[5], o[6]]; }
        } else if (o[0] === 'Z' && cur) {
          if (mkFar(cur, start)) lineTo(start);
          if (out.length === first + 1 && !out[first].closed && out[first].pts.length > 3) { const pc = out[first]; pc.closed = true; if (!mkFar(pc.pts[0], pc.pts[pc.pts.length - 1])) pc.pts.pop(); }
          cur = start; piece = null; first = out.length;    // what follows starts again from here
        }
      }
      // a path of short straight lines that bends gently is a curve that was given by points
      out.forEach(pc => {
        if (pc.kind !== 'line' || pc.pts.length < 6) return;
        let soft = 0, all = 0;
        for (let i = 1; i < pc.pts.length - 1; i++) { all++; if (mkSoft(pc.pts[i - 1], pc.pts[i], pc.pts[i + 1])) soft++; }
        if (soft >= 4 && soft > all * 0.6) pc.kind = 'curve';
      });
      return out.filter(pc => pc.pts.length > 1);
    }
    // Is the bend at b only a joint of a flattened curve? Yes when a round line through the points would hardly leave them
    function mkSoft(a, b, c) {
      const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1], turn = Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy));
      return turn > 1e-5 && turn < 35 * DEG && turn * Math.min(Math.hypot(ux, uy), Math.hypot(vx, vy)) / 8 < 0.06;
    }
    // The closed loops of a path, for fills and clips (an open subpath is closed)
    function mkLoops(d, tol) {
      const loops = []; let sub = -1;
      mkPieces(d, tol).forEach(pc => {
        if (pc.sub !== sub || pc.kind === 'arc' && pc.closed) { loops.push(pc.pts.slice()); sub = pc.kind === 'arc' && pc.closed ? -1 : pc.sub; if (loops.length && pc.kind === 'arc' && pc.closed) loops[loops.length - 1].circle = pc.arc; return; }
        const loop = loops[loops.length - 1];
        pc.pts.forEach(p => { if (mkFar(loop[loop.length - 1], p)) loop.push(p); });
      });
      return loops.filter(pts => { while (pts.length > 1 && !mkFar(pts[0], pts[pts.length - 1])) pts.pop(); return pts.length > 2; });
    }

    /* ---------------- clips ---------------- */
    // A clip ready for use: its loops, and a circle inside it in which nothing has to be cut
    function mkClip(loops) {
      const box = mkBox(loops), c = [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2];
      let safe = Infinity, convex = loops.length === 1, sign = 0;
      loops.forEach(pts => pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length], n = pts[(i + 2) % pts.length];
        safe = Math.min(safe, mkSegDist(c[0], c[1], p[0], p[1], q[0], q[1]));
        const turn = (q[0] - p[0]) * (n[1] - q[1]) - (q[1] - p[1]) * (n[0] - q[0]);
        if (Math.abs(turn) > 1e-9) { if (sign && turn * sign < 0) convex = false; sign = sign || Math.sign(turn); }
      }));
      if (convex && loops[0].length > 3) { let round = 0; loops[0].forEach((p, i, all) => { const q = all[(i + 1) % all.length], n = all[(i + 2) % all.length]; round += Math.atan2((q[0] - p[0]) * (n[1] - q[1]) - (q[1] - p[1]) * (n[0] - q[0]), (q[0] - p[0]) * (n[0] - q[0]) + (q[1] - p[1]) * (n[1] - q[1])); }); if (Math.abs(Math.abs(round) - TAU) > 0.01) convex = false; }
      return { loops, box, c, safe: mkWind(loops, c[0], c[1]) ? safe : 0, convex };
    }
    function mkSegDist(x, y, ax, ay, bx, by) {
      const dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy, t = q > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / q)) : 0;
      return Math.hypot(x - ax - t * dx, y - ay - t * dy);
    }
    // The parts [t0, t1] of the line from a to b inside a clip; a line that runs along the edge counts as inside
    function mkInside(clip, a, b) {
      const { box, c, safe, loops } = clip, near2 = safe * safe;
      if ((a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2 <= near2 && (b[0] - c[0]) ** 2 + (b[1] - c[1]) ** 2 <= near2) return [[0, 1]];
      const pad = 1e-3;
      if (Math.max(a[0], b[0]) < box.x0 - pad || Math.min(a[0], b[0]) > box.x1 + pad || Math.max(a[1], b[1]) < box.y0 - pad || Math.min(a[1], b[1]) > box.y1 + pad) return [];
      const rx = b[0] - a[0], ry = b[1] - a[1], cuts = [0, 1];
      loops.forEach(pts => { for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const p = pts[j], sx = pts[i][0] - p[0], sy = pts[i][1] - p[1], den = rx * sy - ry * sx; if (Math.abs(den) < 1e-12) continue;
        const t = ((p[0] - a[0]) * sy - (p[1] - a[1]) * sx) / den, u = ((p[0] - a[0]) * ry - (p[1] - a[1]) * rx) / den;
        if (t > 0 && t < 1 && u >= -1e-9 && u <= 1 + 1e-9) cuts.push(t);
      } });
      cuts.sort((p, q) => p - q);
      const out = [];
      for (let i = 1; i < cuts.length; i++) {
        const t0 = cuts[i - 1], t1 = cuts[i]; if (t1 - t0 < 1e-9) continue;
        const x = a[0] + rx * (t0 + t1) / 2, y = a[1] + ry * (t0 + t1) / 2;
        if (!mkWind(loops, x, y) && !loops.some(pts => pts.some((p, k) => { const q = pts[(k + 1) % pts.length]; return mkSegDist(x, y, p[0], p[1], q[0], q[1]) < 0.01; }))) continue;
        if (out.length && t0 - out[out.length - 1][1] < 1e-9) out[out.length - 1][1] = t1; else out.push([t0, t1]);
      }
      return out;
    }
    // Pieces (with pts, closed and perhaps arc and angs) cut to a clip
    function mkCut(pieces, clip) {
      const out = [];
      pieces.forEach(pc => {
        const n = pc.pts.length, last = pc.closed ? n : n - 1, runs = []; let run = null, whole = true;
        const angAt = (i, t) => { const a = pc.angs[i], b = i + 1 < n ? pc.angs[i + 1] : a + Math.sign(pc.arc.a1 - pc.arc.a0) * TAU / n; return a + (b - a) * t; };
        for (let i = 0; i < last; i++) {
          const a = pc.pts[i], b = pc.pts[(i + 1) % n], parts = mkInside(clip, a, b);
          if (parts.length !== 1 || parts[0][0] > 0 || parts[0][1] < 1) whole = false;
          if (!parts.length) { run = null; continue; }
          parts.forEach(([t0, t1]) => {
            const at = t => (t === 0 ? a : t === 1 ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
            if (!(run && t0 === 0)) { run = { pts: [at(t0)], angs: pc.angs ? [angAt(i, t0)] : null, from: t0 === 0 ? i : -1 }; runs.push(run); }
            run.pts.push(at(t1)); if (pc.angs) run.angs.push(angAt(i, t1));
            run.end = t1 === 1 ? i + 1 : -1; if (t1 < 1) run = null;
          });
        }
        if (whole) { out.push(pc); return; }
        // a closed line that is cut elsewhere stays in one piece where it began
        const tail = runs[runs.length - 1], head = runs[0];
        if (pc.closed && runs.length > 1 && head.from === 0 && tail.end === n) {
          runs.pop(); const shift = pc.angs ? tail.angs[tail.angs.length - 1] - head.angs[0] : 0;
          head.pts = tail.pts.concat(head.pts.slice(1)); if (pc.angs) head.angs = tail.angs.concat(head.angs.slice(1).map(v => v + shift));
        }
        runs.forEach(r => {
          let long = 0; for (let i = 1; i < r.pts.length; i++) long += Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]);
          if (long < 1e-4) return;
          out.push(Object.assign({}, pc, { pts: r.pts, closed: false, angs: r.angs, arc: pc.arc ? Object.assign({}, pc.arc, { a0: r.angs[0], a1: r.angs[r.angs.length - 1] }) : null }));
        });
      });
      return out;
    }
    // One loop cut to a convex loop (Sutherland and Hodgman): enough for painting and for asking what colour a place has
    function mkCutLoop(pts, edge) {
      const sign = mkArea(edge) < 0 ? -1 : 1;
      for (let i = 0; i < edge.length && pts.length; i++) {
        const a = edge[i], b = edge[(i + 1) % edge.length], side = p => sign * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])), out = [];
        for (let j = 0; j < pts.length; j++) {
          const p = pts[j], q = pts[(j + 1) % pts.length], sp = side(p), sq = side(q);
          if (sp >= 0) out.push(p);
          if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
        }
        pts = out;
      }
      return pts;
    }

    // Loops of one fill as shapes { pts, holes } by the nonzero rule (the only one the app uses). Shapes that partly overlap stay separate.
    function mkShapes(loops) {
      const list = loops.map(pts => ({ pts, area: mkArea(pts), box: mkBox([pts]), up: null, wind: 0, holes: [] })).filter(s => Math.abs(s.area) > 1e-6);
      if (list.length > 1 && list.length < 5000) {
        const big = list.slice().sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
        big.forEach((s, i) => {
          s.wind = Math.sign(s.area);
          for (let j = 0; j < i; j++) {
            const o = big[j]; if (s.box.x0 < o.box.x0 || s.box.x1 > o.box.x1 || s.box.y0 < o.box.y0 || s.box.y1 > o.box.y1) continue;
            const mid = [(s.pts[0][0] + s.pts[1][0]) / 2, (s.pts[0][1] + s.pts[1][1]) / 2];
            if (mkWind([o.pts], mid[0], mid[1]) && s.pts.every(p => mkWind([o.pts], p[0], p[1]) || o.pts.some((q, k) => { const r = o.pts[(k + 1) % o.pts.length]; return mkSegDist(p[0], p[1], q[0], q[1], r[0], r[1]) < 1e-3; }))) { s.wind += Math.sign(o.area); s.up = o; }
          }
        });
      }
      const out = [];
      list.forEach(s => {
        if (s.up && s.wind === 0) { if (s.up.wind !== 0) s.up.holes.push(s.pts); s.gone = true; }
        else if (s.up && s.up.wind !== 0) s.gone = true;       // the same colour again on top of itself
      });
      list.forEach(s => { if (!s.gone) out.push({ pts: s.pts, holes: s.holes }); });
      return out;
    }

    // Reads the recording (in mm): lines, fills, the common clip and the box
    function mkRead(ops, tol) {
      const lines = [], fills = [], stack = []; let clips = [], path = 0, common, decor = 0;
      ops.forEach(op => {
        if (op.t === 'layer' && (decor || op.name === 'Textures')) decor++; else if (op.t === 'endlayer' && decor) decor--; else if (decor) return;   // V11: hatching is printed, but does not divide the shapes
        if (op.t === 'save') stack.push(clips);
        else if (op.t === 'restore') { if (stack.length) clips = stack.pop(); }
        else if (op.t === 'clip') { const loops = mkLoops(op.d, tol); clips = clips.concat([loops.length ? mkClip(loops) : { loops: [], box: { x0: 0, y0: 0, x1: -1, y1: -1 }, c: [0, 0], safe: 0, convex: false }]); }
        else if (op.t === 'stroke') {
          let pieces = mkPieces(op.d, tol).map(pc => Object.assign(pc, { path: path + pc.sub })); path += pieces.length ? pieces[pieces.length - 1].sub + 1 : 1;
          clips.forEach(clip => { pieces = mkCut(pieces, clip); });
          if (pieces.length) common = common === undefined ? clips[0] || null : common === (clips[0] || null) || mkOnEdge(pieces, common) ? common : null;
          pieces.forEach(pc => lines.push({ pts: pc.pts, closed: pc.closed, col: mkHex(op.s), a: op.s.a, w: op.s.lw, kind: pc.kind, arc: pc.arc, dash: op.s.dash && op.s.dash.length ? op.s.dash.slice() : null, path: pc.path }));
        } else if (op.t === 'fill') {
          let shapes = mkShapes(mkLoops(op.d, tol));
          clips.forEach(clip => {
            if (clip.convex) shapes = shapes.map(s => ({ pts: mkCutLoop(s.pts, clip.loops[0]), holes: s.holes.map(pts => mkCutLoop(pts, clip.loops[0])).filter(pts => pts.length > 2) }));
            else shapes = shapes.flatMap(s => (clip.loops.length ? mkRegion([[s.pts, ...s.holes.map(pts => (mkArea(pts) * mkArea(s.pts) > 0 ? pts.slice().reverse() : pts))], clip.loops], (a, b) => a !== 0 && b !== 0, 0.002) : []));
            shapes = shapes.filter(s => s.pts.length > 2 && Math.abs(mkArea(s.pts)) > 1e-6);
          });
          if (shapes.length) common = common === undefined ? clips[0] || null : common === (clips[0] || null) ? common : null;
          shapes.forEach(s => fills.push({ pts: s.pts, holes: s.holes, col: mkHex(op.s), a: op.s.a }));
        }
      });
      const loop = common && common.loops.length === 1 ? common.loops[0] : null;
      return { lines, fills, clip: loop ? { pts: loop.map(p => p.slice()), circle: loop.circle ? { cx: loop.circle.cx, cy: loop.circle.cy, r: loop.circle.r } : null } : null, box: mkBox(lines.map(l => l.pts).concat(fills.map(f => f.pts))) };
    }
    // The frame drawn on the edge of a clip, after the clip has ended, does not count as something outside it
    function mkOnEdge(pieces, clip) {
      return !!clip && clip.loops.length > 0 && pieces.every(pc => pc.pts.every(p => clip.loops.some(pts => pts.some((q, i) => { const r = pts[(i + 1) % pts.length]; return mkSegDist(p[0], p[1], q[0], q[1], r[0], r[1]) < 0.02; }))));
    }

    /* ======================== 2. The net of lines ======================== */

    /**
     * Straight pieces to a net in which lines meet only at nodes. Points closer than snap become one node, a line that passes a node
     * closer than snap is led through it, and this is repeated until nothing changes: so nodes end up at least snap apart, and
     * crossings, T-junctions, overlaps and several lines through nearly one point all come out clean.
     * segs: flat list x1, y1, x2, y2, ...; wa, wb: how often each piece counts for the winding numbers (see mkRegion), or null.
     * -> { X, Y, A, B, S, WA, WB }: nodes, and for each edge its two nodes, the piece it came from and its counts; or { tooMany, count } above most edges
     */
    function mkNet(segs, snap, wa, wb, most) {
      const X = [], Y = [], hash = new Map(), chain = [], nSeg = segs.length / 4, snap2 = snap * snap;
      const cellOf = v => Math.floor(v / snap), keyOf = (i, j) => (i + 4194304) * 8388608 + (j + 4194304);
      const nodeAt = (x, y) => {
        const ci = cellOf(x), cj = cellOf(y); let best = -1, bd = snap2;
        for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
          let n = hash.get(keyOf(i, j)); if (n === undefined) continue;
          for (; n >= 0; n = chain[n]) { const d = (X[n] - x) ** 2 + (Y[n] - y) ** 2; if (d <= bd) { bd = d; best = n; } }
        }
        if (best >= 0) return best;
        const key = keyOf(ci, cj), was = hash.get(key); chain.push(was === undefined ? -1 : was); hash.set(key, X.length); X.push(x); Y.push(y);
        return X.length - 1;
      };
      let A = [], B = [], S = [], WA = [], WB = [], hot = [], seen = new Map();
      const add = (a, b, s, p, q, fresh) => {
        if (a === b) return;
        const key = a < b ? a * 16777216 + b : b * 16777216 + a, e = seen.get(key);
        if (e === undefined) { seen.set(key, A.length); A.push(a); B.push(b); S.push(s); WA.push(p); WB.push(q); hot.push(fresh); }
        else { const sg = A[e] === a ? 1 : -1; WA[e] += sg * p; WB[e] += sg * q; if (fresh) hot[e] = 1; }
      };
      for (let i = 0; i < nSeg; i++) add(nodeAt(segs[4 * i], segs[4 * i + 1]), nodeAt(segs[4 * i + 2], segs[4 * i + 3]), i, wa ? wa[i] : 0, wb ? wb[i] : 0, 1);
      // Two nodes a little more than snap apart, side by side in front of a third, can send a line round and round between them.
      // So after a few rounds only true crossings and nodes that lie on a line are still seen to (strict), until none is left.
      let cuts = -1;
      for (let round = 0, strict = false; round < 40; round++) {
        const nE = A.length, nOld = X.length; if (!nE) break;
        if (nE > most) return { tooMany: true, count: nE };
        // a grid over the drawing: which edges come near each cell
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, sum = 0;
        for (let n = 0; n < nOld; n++) { if (X[n] < x0) x0 = X[n]; if (X[n] > x1) x1 = X[n]; if (Y[n] < y0) y0 = Y[n]; if (Y[n] > y1) y1 = Y[n]; }
        for (let e = 0; e < nE; e++) { const dx = X[B[e]] - X[A[e]], dy = Y[B[e]] - Y[A[e]]; sum += Math.sqrt(dx * dx + dy * dy); }
        const pad = snap * 1.01; x0 -= 2 * pad; y0 -= 2 * pad; x1 += 2 * pad; y1 += 2 * pad;
        const cell = Math.max(6 * snap, Math.min(Math.sqrt((x1 - x0) * (y1 - y0) / nE), sum / nE), Math.sqrt((x1 - x0) * (y1 - y0) / 4e6), Math.max(x1 - x0, y1 - y0) / 4000), nx = Math.ceil((x1 - x0) / cell) + 1, ny = Math.ceil((y1 - y0) / cell) + 1;
        // cellsOf[from[e] .. from[e + 1]] are the cells within pad of edge e, inCell[start[c] .. start[c + 1]] the edges of cell c
        const start = new Int32Array(nx * ny + 1), from = new Int32Array(nE + 1); let cellsOf = new Int32Array(nE * 4 + 64), nC = 0;
        for (let e = 0; e < nE; e++) {
          let ax = X[A[e]], ay = Y[A[e]], bx = X[B[e]], by = Y[B[e]]; if (ay > by) { let t = ax; ax = bx; bx = t; t = ay; ay = by; by = t; }
          const j0 = Math.floor((ay - pad - y0) / cell), j1 = Math.floor((by + pad - y0) / cell), slope = by - ay > 1e-12 ? (bx - ax) / (by - ay) : 0;
          for (let j = j0; j <= j1; j++) {
            let xa = ax, xb = bx;
            if (j1 > j0 && slope !== 0) { const ya = Math.max(ay, y0 + j * cell - pad), yb = Math.min(by, y0 + (j + 1) * cell + pad); xa = ax + slope * (ya - ay); xb = ax + slope * (yb - ay); }
            if (xa > xb) { const t = xa; xa = xb; xb = t; }
            const i0 = Math.max(0, Math.floor((xa - pad - x0) / cell)), i1 = Math.min(nx - 1, Math.floor((xb + pad - x0) / cell));
            if (nC + i1 - i0 + 1 > cellsOf.length) { const more = new Int32Array(cellsOf.length * 2 + nx); more.set(cellsOf); cellsOf = more; }
            for (let i = i0; i <= i1; i++) { cellsOf[nC++] = j * nx + i; start[j * nx + i + 1]++; }
          }
          from[e + 1] = nC;
        }
        for (let c = 0; c < nx * ny; c++) start[c + 1] += start[c];
        const inCell = new Int32Array(nC), at = start.slice(0, nx * ny);
        for (let e = 0; e < nE; e++) for (let k = from[e]; k < from[e + 1]; k++) inCell[at[cellsOf[k]]++] = e;
        const nStart = new Int32Array(nx * ny + 1), cellN = n => Math.floor((Y[n] - y0) / cell) * nx + Math.floor((X[n] - x0) / cell);
        for (let n = 0; n < nOld; n++) nStart[cellN(n) + 1]++;
        for (let c = 0; c < nx * ny; c++) nStart[c + 1] += nStart[c];
        const nIn = new Int32Array(nOld), nAt = nStart.slice(0, nx * ny);
        for (let n = 0; n < nOld; n++) nIn[nAt[cellN(n)]++] = n;
        // crossings become nodes
        const met = [];
        for (let e = 0; e < nE; e++) {
          if (!hot[e]) continue;
          const a = A[e], b = B[e], ax = X[a], ay = Y[a], rx = X[b] - ax, ry = Y[b] - ay, lo = Math.min(ax, X[b]), hi = Math.max(ax, X[b]), top = Math.min(ay, Y[b]), low = Math.max(ay, Y[b]);
          for (let i = from[e]; i < from[e + 1]; i++) {
            const c = cellsOf[i];
            for (let k = start[c]; k < start[c + 1]; k++) {
              const f = inCell[k]; if (f === e || (hot[f] && f < e)) continue;
              const p = A[f], q = B[f]; if (p === a || p === b || q === a || q === b) continue;
              const px = X[p], py = Y[p], qx = X[q], qy = Y[q];
              if ((px < lo && qx < lo) || (px > hi && qx > hi) || (py < top && qy < top) || (py > low && qy > low)) continue;
              const sx = qx - px, sy = qy - py, den = rx * sy - ry * sx; if (den === 0) continue;
              const t = ((px - ax) * sy - (py - ay) * sx) / den, u = ((px - ax) * ry - (py - ay) * rx) / den;
              if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) continue;
              const x = ax + rx * t, y = ay + ry * t; if (Math.floor((y - y0) / cell) * nx + Math.floor((x - x0) / cell) !== c) continue;
              const n = nodeAt(x, y); if (strict) met.push(e, n, f, n);
            }
          }
          if (X.length > most) return { tooMany: true, count: X.length };
        }
        // every edge is led through the nodes it passes
        const cutE = [], cutT = [], cutN = [], bent = new Uint8Array(nE);
        const test = (e, n, lim) => {
          const a = A[e], b = B[e]; if (n === a || n === b) return;
          const rx = X[b] - X[a], ry = Y[b] - Y[a], q = rx * rx + ry * ry, wx = X[n] - X[a], wy = Y[n] - Y[a], t = (wx * rx + wy * ry) / q; if (t <= 0 || t >= 1) return;
          const off = (wx * ry - wy * rx) ** 2 / q; if (off > lim) return;
          cutE.push(e); cutT.push(t); cutN.push(n); if (off > 1e-12) bent[e] = 1;
        };
        const lim = strict ? 1e-12 : snap2; for (let i = 0; i < met.length; i += 2) test(met[i], met[i + 1], snap2);
        {
          for (let e = 0; e < nE; e++) if (hot[e]) for (let i = from[e]; i < from[e + 1]; i++) { const c = cellsOf[i]; for (let k = nStart[c]; k < nStart[c + 1]; k++) test(e, nIn[k], lim); }
          for (let n = nOld; n < X.length; n++) { const c = cellN(n); for (let k = start[c]; k < start[c + 1]; k++) test(inCell[k], n, lim); }
        }
        if (!cutE.length) { if (strict || round === 0) break; }
        if (!strict && round > 0 && (cutE.length === cuts || cutE.length < 3 || round > 5)) { strict = true; hot = hot.map(() => 1); cuts = -1; continue; }
        if (!cutE.length) break;
        cuts = cutE.length;
        const order = cutE.map((_, i) => i).sort((i, j) => cutE[i] - cutE[j] || cutT[i] - cutT[j]), a0 = A, b0 = B, s0 = S, p0 = WA, q0 = WB;
        A = []; B = []; S = []; WA = []; WB = []; hot = []; seen = new Map();
        for (let e = 0, k = 0; e < nE; e++) {
          let last = a0[e];
          for (; k < order.length && cutE[order[k]] === e; k++) { const n = cutN[order[k]]; add(last, n, s0[e], p0[e], q0[e], bent[e]); last = n; }
          add(last, b0[e], s0[e], p0[e], q0[e], bent[e]);
        }
      }
      return { X, Y, A, B, S, WA, WB };
    }

    /**
     * Walks round every face of a net. Half-edge 2e runs from A[e] to B[e], 2e + 1 back; each has its face on its left (as seen with y up).
     * alive: which edges count (or null for all). -> { loops: [{ hs, area, up, comp }], loopOf } where hs are the half-edges, area > 0 is a
     * face, area <= 0 the outside of a connected part, and up of such an outside is the face around that part (-1 = nothing around it).
     */
    function mkTrace(net, alive) {
      const { X, Y, A, B } = net, nE = A.length, nN = X.length, deg = new Int32Array(nN + 1), org = h => (h & 1 ? B[h >> 1] : A[h >> 1]);
      for (let e = 0; e < nE; e++) if (!alive || alive[e]) { deg[A[e] + 1]++; deg[B[e] + 1]++; }
      for (let n = 0; n < nN; n++) deg[n + 1] += deg[n];
      const fan = new Int32Array(deg[nN]), at = deg.slice(0, nN), ang = new Float64Array(2 * nE), pos = new Int32Array(2 * nE);
      for (let e = 0; e < nE; e++) if (!alive || alive[e]) { const v = Math.atan2(Y[B[e]] - Y[A[e]], X[B[e]] - X[A[e]]); ang[2 * e] = v; ang[2 * e + 1] = v > 0 ? v - Math.PI : v + Math.PI; fan[at[A[e]]++] = 2 * e; fan[at[B[e]]++] = 2 * e + 1; }
      for (let n = 0; n < nN; n++) {
        const s = deg[n], t = deg[n + 1];
        for (let i = s + 1; i < t; i++) { const h = fan[i]; let j = i - 1; while (j >= s && ang[fan[j]] > ang[h]) { fan[j + 1] = fan[j]; j--; } fan[j + 1] = h; }
        for (let i = s; i < t; i++) pos[fan[i]] = i;
      }
      const next = h => { const back = h ^ 1, n = org(back), i = pos[back]; return fan[i === deg[n] ? deg[n + 1] - 1 : i - 1]; };
      const loopOf = new Int32Array(2 * nE).fill(-1), loops = [];
      for (let h0 = 0; h0 < 2 * nE; h0++) {
        if (loopOf[h0] >= 0 || (alive && !alive[h0 >> 1])) continue;
        const hs = [], ox = X[org(h0)], oy = Y[org(h0)]; let area = 0, h = h0;
        do { loopOf[h] = loops.length; hs.push(h); const p = org(h), q = org(h ^ 1); area += (X[p] - ox) * (Y[q] - oy) - (X[q] - ox) * (Y[p] - oy); h = next(h); } while (h !== h0);
        loops.push({ hs, area: area / 2, up: -1, comp: -1 });
      }
      // connected parts
      const root = new Int32Array(nN).map((_, i) => i), find = n => { while (root[n] !== n) { root[n] = root[root[n]]; n = root[n]; } return n; };
      for (let e = 0; e < nE; e++) if (!alive || alive[e]) root[find(A[e])] = find(B[e]);
      loops.forEach(lp => { lp.comp = find(org(lp.hs[0])); });
      const outs = loops.filter(lp => lp.area <= 0);
      if (outs.length > 1) {
        // the face around a part: the nearest line to the left of its leftmost point tells
        let y0 = Infinity, y1 = -Infinity; for (let n = 0; n < nN; n++) { if (Y[n] < y0) y0 = Y[n]; if (Y[n] > y1) y1 = Y[n]; }
        const rows = Math.max(1, Math.min(1500, Math.ceil(Math.sqrt(nE) * 2))), step = (y1 - y0) / rows || 1, band = Array.from({ length: rows }, () => []), row = y => Math.max(0, Math.min(rows - 1, Math.floor((y - y0) / step)));
        for (let e = 0; e < nE; e++) if (!alive || alive[e]) { const a = row(Math.min(Y[A[e]], Y[B[e]])), b = row(Math.max(Y[A[e]], Y[B[e]])); for (let j = a; j <= b; j++) band[j].push(e); }
        outs.forEach(lp => { lp.left = lp.hs.map(org).reduce((m, n) => (X[n] < X[m] || (X[n] === X[m] && Y[n] < Y[m]) ? n : m)); });
        const outOf = new Map(outs.map(lp => [lp.comp, lp]));
        outs.sort((p, q) => X[p.left] - X[q.left]).forEach(lp => {
          const x = X[lp.left], y = Y[lp.left]; let best = -1, bx = -Infinity, ba = 0, bb = 0; const xAt = (a, b, v) => X[a] + (X[b] - X[a]) * (v - Y[a]) / (Y[b] - Y[a]);
          band[row(y)].forEach(e => {
            const a = Y[A[e]] < Y[B[e]] ? A[e] : B[e], b = a === A[e] ? B[e] : A[e]; if (!(Y[a] <= y && y < Y[b]) || find(a) === lp.comp) return;
            const hit = xAt(a, b, y); if (hit > x || hit < bx - 1e-6) return;
            let nearer = hit > bx + 1e-6;       // two lines that meet just here are compared at both ends of the height they share (it can be next to nothing)
            if (!nearer) { const lo = Math.max(Y[a], Y[ba]), hi = Math.min(Y[b], Y[bb]); nearer = xAt(a, b, lo) + xAt(a, b, hi) > xAt(ba, bb, lo) + xAt(ba, bb, hi); }
            if (nearer) { bx = hit; ba = a; bb = b; best = 2 * e + (b === A[e] ? 0 : 1); }   // the half-edge that runs down in y has its face on the right
          });
          if (best < 0) return;
          const lp2 = loops[loopOf[best]]; lp.up = lp2.area > 0 ? loopOf[best] : outOf.get(lp2.comp) ? outOf.get(lp2.comp).up : -1;
        });
      }
      return { loops, loopOf };
    }

    /**
     * The area that a rule picks out of closed loops: joins, cuts and cleans shapes.
     * sets: one or two lists of loops. test(windA, windB) says whether a place belongs to the result, from the number of times
     * each set runs round it. -> [{ pts, holes }], outlines with area > 0, holes with area < 0 (mkArea)
     */
    function mkRegion(sets, test, snap) {
      const segs = [], wa = [], wb = [];
      sets.forEach((loops, si) => loops.forEach(pts => { for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { segs.push(pts[j][0], pts[j][1], pts[i][0], pts[i][1]); wa.push(si ? 0 : 1); wb.push(si ? 1 : 0); } }));
      const net = mkNet(segs, snap, wa, wb, Infinity), nE = net.A.length, alive = new Uint8Array(nE); let any = false;
      for (let e = 0; e < nE; e++) if (net.WA[e] || net.WB[e]) { alive[e] = 1; any = true; }
      if (!any) return [];
      let { loops, loopOf } = mkTrace(net, alive);
      const inside = loops.map(lp => (lp.area > 0 ? [] : null)), wind = loops.map(() => null), todo = [];
      loops.forEach((lp, i) => { if (lp.area <= 0) { if (lp.up >= 0) inside[lp.up].push(i); else { wind[i] = [0, 0]; todo.push(i); } } });
      while (todo.length) {
        const i = todo.pop(), w = wind[i];
        if (inside[i]) inside[i].forEach(j => { if (!wind[j]) { wind[j] = w; todo.push(j); } });
        loops[i].hs.forEach(h => { const j = loopOf[h ^ 1], sg = h & 1 ? -1 : 1, e = h >> 1; if (!wind[j]) { wind[j] = [w[0] - sg * net.WA[e], w[1] - sg * net.WB[e]]; todo.push(j); } });
      }
      const good = wind.map(w => !!w && test(w[0], w[1])), ok = new Uint8Array(nE); any = false;
      for (let e = 0; e < nE; e++) if (alive[e] && good[loopOf[2 * e]] !== good[loopOf[2 * e + 1]]) { ok[e] = 1; any = true; }
      if (!any) return [];
      const two = mkTrace(net, ok), ptsOf = lp => mkTidy(lp.hs.map(h => { const n = h & 1 ? net.B[h >> 1] : net.A[h >> 1]; return [net.X[n], net.Y[n]]; }), snap / 2);
      const shape = new Map();
      two.loops.forEach((lp, i) => { if (lp.area > 0 && good[loopOf[lp.hs[0]]]) shape.set(i, { pts: ptsOf(lp), holes: [] }); });
      two.loops.forEach(lp => { if (lp.area <= 0 && shape.has(lp.up)) shape.get(lp.up).holes.push(ptsOf(lp)); });
      return [...shape.values()].filter(s => s.pts.length > 2).map(s => ({ pts: s.pts, holes: s.holes.filter(pts => pts.length > 2) }));
    }
    // Leaves out points that lie on the straight line between their neighbours
    function mkTidy(pts, tol) {
      if (pts.length < 4) return pts;
      const out = [];
      pts.forEach((p, i) => { const a = out.length ? out[out.length - 1] : pts[pts.length - 1], b = pts[(i + 1) % pts.length]; if (mkSegDist(p[0], p[1], a[0], a[1], b[0], b[1]) > tol) out.push(p); });
      return out.length > 2 ? out : pts;
    }
    // The points of a line that matter: the others lie within tol of the short cut (Douglas and Peucker)
    function mkThin(pts, tol) {
      if (pts.length < 3) return pts;
      const keep = new Uint8Array(pts.length), todo = [[0, pts.length - 1]]; keep[0] = keep[pts.length - 1] = 1;
      while (todo.length) {
        const [i, j] = todo.pop(); let far = tol, at = -1; const a = pts[i], b = pts[j];
        for (let k = i + 1; k < j; k++) { const d = mkSegDist(pts[k][0], pts[k][1], a[0], a[1], b[0], b[1]); if (d > far) { far = d; at = k; } }
        if (at > 0) { keep[at] = 1; todo.push([i, at], [at, j]); }
      }
      return pts.filter((_, i) => keep[i]);
    }

    /**
     * makeFaces(lines, opts) -> a list of faces, the closed pieces between the lines
     * lines  as from makeCapture; { pts, closed } is enough.
     *
     * opts (all optional)
     *   frame     an outline to cut the drawing to and to close the pieces at its edge: a list of points, { pts } such as the clip of
     *             makeCapture, or true for the rectangle round the lines. Lines outside it are left out.
     *             Many drawings have no line of their own on that edge: pass frame: cap.clip, or the pieces there stay open and are lost.
     *   fills     the fills of makeCapture: gives the faces their colours
     *   fillEdges true: the edges of the fills count as lines too (some drawings are made of coloured shapes only)
     *   snap      mm, standard 0.05: what lies closer together than this is one point. Finer detail disappears.
     *   minArea   mm², standard 0.05: smaller faces are left out
     *
     * Each face
     *   pts       the outline, area > 0 by mkArea (seen on the page it runs clockwise)
     *   holes     lists of points, one for each island (or group of islands) inside; the islands are faces of their own
     *   area      mm², the holes taken off
     *   inR       mm, the radius of the biggest circle that fits in (to 0.01 mm, for large pieces 0.05), and centre: its middle, always inside: the place for a number
     *   col       '#rrggbb' of the topmost fill round centre (one that is see-through is mixed with what is under it, on white), or null
     *   minAngle  degrees, the sharpest corner, 180 when there is none. The joints of a flattened curve are not corners, and
     *             where a curve meets a corner its own direction counts, not that of the short line. A cusp, where two curves
     *             touch, gives a few degrees instead of 0, because its last bit is thinner than snap
     *   curved    true when some part of the edge is round
     * The list also has stats: { segs, nodes, edges, parts, small, outside }: short lines used, meeting points, edges between them, connected
     * parts, faces left out as too small, and the mm² inside the outer outlines (= all faces together, the small ones included).
     *
     * Loose ends, and lines that only join two outlines, bound nothing and are left out. So is the outside.
     * More than MK_MAX_SEGS short lines, or MK_MAX_EDGES after cutting them at their crossings: { tooMany: true, count } comes back instead,
     * so always ask  if (faces.tooMany)  first.
     */
    function makeFaces(lines, opts) {
      opts = opts || {};
      const snap = opts.snap > 0 ? opts.snap : 0.05, minArea = opts.minArea != null ? opts.minArea : 0.05, fills = opts.fills || [];
      let list = lines.map(l => ({ pts: l.pts, closed: !!l.closed, kind: l.kind || '' }));
      if (opts.fillEdges) fills.forEach(f => [f.pts, ...(f.holes || [])].forEach(pts => list.push({ pts, closed: true, kind: '' })));
      let frame = opts.frame;
      if (frame === true) { const b = mkBox(list.map(l => l.pts)); frame = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]]; }
      if (frame && frame.pts) frame = frame.pts;
      if (frame && frame.length > 2) { list = mkCut(list, mkClip([frame])); list.push({ pts: frame, closed: true, kind: '' }); }
      // short straight pieces, each with its direction at both ends (a curve turns along the piece)
      const segs = [], t0 = [], t1 = [], round = [];
      list.forEach(l => {
        let pts = l.pts; if (pts.length < 2) return;
        if (l.kind !== 'arc') pts = mkThin(l.closed ? pts.concat([pts[0]]) : pts, snap / 5); else if (l.closed) pts = pts.concat([pts[0]]);
        const n = pts.length - 1, dir = [], len = [];
        for (let i = 0; i < n; i++) { const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1]; dir.push(Math.atan2(dy, dx)); len.push(Math.hypot(dx, dy)); segs.push(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); }
        const joint = [];                                         // the direction of the curve at point i, or null at a corner
        for (let i = 0; i <= n; i++) {
          const p = i > 0 ? i - 1 : l.closed ? n - 1 : -1, q = i < n ? i : l.closed ? 0 : -1;
          const soft = p >= 0 && q >= 0 && p !== q && l.kind !== 'line' && (l.kind === 'arc' || mkSoft(pts[p], pts[i], pts[q + 1]));
          joint.push(soft ? dir[p] + mkTurn(dir[p], dir[q]) * len[p] / (len[p] + len[q]) : null);
        }
        for (let i = 0; i < n; i++) {
          const a = joint[i], b = joint[i + 1];
          t0.push(a != null ? a : b != null ? dir[i] - mkTurn(dir[i], b) : dir[i]); t1.push(b != null ? b : a != null ? dir[i] + mkTurn(a, dir[i]) : dir[i]);
          round.push(l.kind === 'arc' || l.kind === 'curve' || a != null || b != null ? 1 : 0);
        }
      });
      const nSeg = segs.length / 4;
      if (nSeg > MK_MAX_SEGS) return { tooMany: true, count: nSeg };
      const net = mkNet(segs, snap, null, null, MK_MAX_EDGES); if (net.tooMany) return net;
      const { X, Y, A, B, S } = net, nE = A.length, alive = new Uint8Array(nE).fill(1), deg = new Int32Array(X.length), at = Array.from({ length: X.length }, () => []);
      for (let e = 0; e < nE; e++) { deg[A[e]]++; deg[B[e]]++; at[A[e]].push(e); at[B[e]].push(e); }
      const loose = []; deg.forEach((d, n) => { if (d === 1) loose.push(n); });
      while (loose.length) { const n = loose.pop(); if (deg[n] !== 1) continue; const e = at[n].find(k => alive[k]), m = A[e] === n ? B[e] : A[e]; alive[e] = 0; deg[n]--; if (--deg[m] === 1) loose.push(m); }
      let tr = mkTrace(net, alive), bridge = false;
      for (let e = 0; e < nE; e++) if (alive[e] && tr.loopOf[2 * e] === tr.loopOf[2 * e + 1]) { alive[e] = 0; bridge = true; }
      if (bridge) tr = mkTrace(net, alive);
      const org = h => (h & 1 ? B[h >> 1] : A[h >> 1]), kids = new Map(), faces = [], used = new Set(); let small = 0, outside = 0, parts = 0, edges = 0;
      for (let e = 0; e < nE; e++) if (alive[e]) { edges++; used.add(A[e]); used.add(B[e]); }
      tr.loops.forEach(lp => { if (lp.area > 0) return; parts++; if (lp.up < 0) outside -= lp.area; else { if (!kids.has(lp.up)) kids.set(lp.up, []); kids.get(lp.up).push(lp); } });
      const paint = mkPaint(fills);
      tr.loops.forEach((lp, i) => {
        if (lp.area <= 0) return;
        const inner = kids.get(i) || [], area = inner.reduce((sum, k) => sum + k.area, lp.area);
        if (area < minArea) { small++; return; }
        const rings = [lp, ...inner].map(k => k.hs.map(h => [X[org(h)], Y[org(h)]])), look = mkCorners([lp, ...inner], net, { segs, t0, t1, round }, snap);
        const pts = rings[0].length > 3 ? mkTidy(rings[0], 0.002) : rings[0], holes = rings.slice(1).map(r => mkTidy(r, 0.002)), big = mkBiggest([pts, ...holes]);
        faces.push({ pts, holes, area, inR: big.r, centre: big.p, col: paint(big.p, big.r), minAngle: look.minAngle, curved: look.curved });
      });
      if (opts.net) faces.net = { X, Y, A, B, alive };                 // the bare net, for the self-test
      faces.stats = { segs: nSeg, nodes: used.size, edges, parts, small, outside };
      return faces;
    }
    const mkTurn = (a, b) => { let t = (b - a) % TAU; if (t > Math.PI) t -= TAU; else if (t <= -Math.PI) t += TAU; return t; };

    // The sharpest real corner of a face, and whether it has a round side
    function mkCorners(loops, net, src, snap) {
      const { X, Y, A, B, S } = net, org = h => (h & 1 ? B[h >> 1] : A[h >> 1]); let least = Math.PI, curved = false;
      loops.forEach(lp => {
        const n = lp.hs.length, inn = new Array(n), out = new Array(n), len = new Array(n), way = new Array(n); let soft = 0;
        lp.hs.forEach((h, i) => {
          const s = S[h >> 1], p = org(h), q = org(h ^ 1), dx = X[q] - X[p], dy = Y[q] - Y[p], real = Math.atan2(dy, dx), ax = src.segs[4 * s], ay = src.segs[4 * s + 1], bx = src.segs[4 * s + 2] - ax, by = src.segs[4 * s + 3] - ay, q2 = bx * bx + by * by;
          const along = k => Math.max(0, Math.min(1, ((X[k] - ax) * bx + (Y[k] - ay) * by) / q2)), flip = dx * bx + dy * by < 0 ? Math.PI : 0, turn = mkTurn(src.t0[s], src.t1[s]);
          len[i] = Math.hypot(dx, dy); way[i] = real;
          // the direction the piece had before it was led through nodes; one that was turned a lot by that has only its new direction
          const a = src.t0[s] + turn * along(p) + flip, b = src.t0[s] + turn * along(q) + flip, own = Math.abs(mkTurn(Math.atan2(by, bx) + flip, real)) > 0.5 && len[i] < 6 * snap;
          out[i] = own ? real : a; inn[i] = own ? real : b;
          if (src.round[s] && len[i] > 4 * snap && Math.abs(turn) > 0.002) curved = true;
        });
        for (let i = 0; i < n; i++) {
          // stubs shorter than twice snap come from joining points: the corner is measured between the lines on both sides of them
          let j = i, k = (i + 1) % n, steps = 0; if (len[i] < 2 * snap) continue;
          while (len[k] < 2 * snap && steps++ < n) k = (k + 1) % n;
          if (j === k) continue;
          // the turn between the lines as they lie now says which way round it goes: at a cusp the two directions alone (180° or -180°) do not
          const real = mkTurn(way[j], way[k]), turn = real + mkTurn(real, mkTurn(inn[j], out[k])), p = org(lp.hs[j]), m = org(lp.hs[k]), q = org(lp.hs[k] ^ 1);
          if (Math.abs(turn) < 0.02) continue;                          // straight on
          if (steps === 0 && mkSoft([X[p], Y[p]], [X[m], Y[m]], [X[q], Y[q]])) { if (Math.abs(turn) > 0.004) soft++; continue; }
          least = Math.min(least, Math.PI - turn);
        }
        if (soft > 3) curved = true;
      });
      return { minAngle: Math.max(0, least / DEG), curved };
    }

    // The biggest circle inside rings (outline first, then holes): squares are cut into four as long as one could hold a better middle
    function mkBiggest(rings) {
      if (rings.length === 1 && rings[0].length === 3) {       // a triangle: known at once
        const [p, q, r] = rings[0], a = Math.hypot(q[0] - r[0], q[1] - r[1]), b = Math.hypot(p[0] - r[0], p[1] - r[1]), c = Math.hypot(p[0] - q[0], p[1] - q[1]), sum = a + b + c;
        return { r: 2 * Math.abs(mkArea(rings[0])) / sum, p: [(a * p[0] + b * q[0] + c * r[0]) / sum, (a * p[1] + b * q[1] + c * r[1]) / sum] };
      }
      const flat = []; rings.forEach(pts => { for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) flat.push(pts[j][0], pts[j][1], pts[i][0] - pts[j][0], pts[i][1] - pts[j][1], pts[i][1]); });
      const inv = []; for (let i = 0; i < flat.length; i += 5) inv.push(1 / Math.max(1e-18, flat[i + 2] ** 2 + flat[i + 3] ** 2));
      const depth = (x, y, dull) => {      // distance to the edge, below 0 outside; null as soon as it is known to be under dull
        let least = Infinity, inside = false; const stop = dull > 0 ? dull * dull : -1;
        for (let i = 0, k = 0; i < flat.length; i += 5, k++) {
          const wx = x - flat[i], wy = y - flat[i + 1], dx = flat[i + 2], dy = flat[i + 3]; let t = (wx * dx + wy * dy) * inv[k]; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const d = (wx - t * dx) ** 2 + (wy - t * dy) ** 2; if (d < least) { if (d < stop) return null; least = d; }
          if ((y < flat[i + 1]) !== (y < flat[i + 4]) && wx < dx * wy / dy) inside = !inside;
        }
        return inside ? Math.sqrt(least) : -Math.sqrt(least);
      };
      const b = mkBox([rings[0]]), side = Math.max(1e-6, Math.min(b.w, b.h)), heap = [];
      const push = o => { let i = heap.push(o) - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p].max >= o.max) break; heap[i] = heap[p]; i = p; } heap[i] = o; };
      const pop = () => { const top = heap[0], o = heap.pop(), n = heap.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && heap[c + 1].max > heap[c].max) c++; if (heap[c].max <= o.max) break; heap[i] = heap[c]; i = c; } heap[i] = o; } return top; };
      let bx = 0, by = 0, br = -Infinity;
      const fine = Math.max(0.01, Math.min(0.05, side * 0.005)), cell = (x, y, h) => { const d = depth(x, y, br + fine - h * Math.SQRT2); if (d === null) return; if (d > br) { br = d; bx = x; by = y; } push({ x, y, h, max: d + h * Math.SQRT2 }); };
      // the middle of the area is often the answer already
      let sum = 0, cx = 0, cy = 0; rings[0].forEach((p, i, all) => { const q = all[(i + 1) % all.length], c = (p[0] - b.x0) * (q[1] - b.y0) - (q[0] - b.x0) * (p[1] - b.y0); sum += c; cx += (p[0] + q[0] - 2 * b.x0) * c; cy += (p[1] + q[1] - 2 * b.y0) * c; });
      if (sum > 1e-12) { bx = b.x0 + cx / sum / 3; by = b.y0 + cy / sum / 3; br = depth(bx, by, 0); }
      const nx = Math.max(1, Math.min(40, Math.ceil(b.w / side))), ny = Math.max(1, Math.min(40, Math.ceil(b.h / side))), h = Math.max(b.w / nx, b.h / ny) / 2;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) cell(b.x0 + b.w * (i + 0.5) / nx, b.y0 + b.h * (j + 0.5) / ny, h);
      for (let turns = 0; heap.length && turns < 2000; turns++) {
        const c = pop(); if (c.max - br <= fine) break;
        const q = c.h / 2; cell(c.x - q, c.y - q, q); cell(c.x + q, c.y - q, q); cell(c.x - q, c.y + q, q); cell(c.x + q, c.y + q, q);
      }
      return { r: Math.max(0, br), p: [bx, by] };
    }

    // Asks what colour a round place has: paint(middle, radius) -> '#rrggbb' or null. One piece is often painted in several parts that meet
    // in its very middle, so seven points round the middle are asked and most of them decide.
    function mkPaint(fills) {
      if (!fills.length) return () => null;
      const box = mkBox(fills.map(f => f.pts)), n = Math.max(1, Math.min(80, Math.ceil(Math.sqrt(fills.length)))), grid = Array.from({ length: n * n }, () => []), kx = n / (box.w || 1), ky = n / (box.h || 1), cl = v => Math.max(0, Math.min(n - 1, Math.floor(v)));
      fills.forEach((f, i) => { const b = mkBox([f.pts]); for (let y = cl((b.y0 - box.y0) * ky); y <= cl((b.y1 - box.y0) * ky); y++) for (let x = cl((b.x0 - box.x0) * kx); x <= cl((b.x1 - box.x0) * kx); x++) grid[y * n + x].push(i); });
      const colourAt = p => {
        if (p[0] < box.x0 || p[0] > box.x1 || p[1] < box.y0 || p[1] > box.y1) return null;
        const list = grid[cl((p[1] - box.y0) * ky) * n + cl((p[0] - box.x0) * kx)], over = []; let left = 1;
        for (let k = list.length - 1; k >= 0 && left > 0.004; k--) {
          const f = fills[list[k]]; if (!mkWind([f.pts], p[0], p[1]) || (f.holes || []).some(pts => mkWind([pts], p[0], p[1]))) continue;
          const c = parseColour(f.col), a = f.a == null ? 1 : f.a; over.push([c, left * a]); left *= 1 - a;
        }
        if (!over.length) return null;
        const mix = key => over.reduce((sum, [c, share]) => sum + c[key] * share, 255 * left);
        return mkHex({ r: mix('r'), g: mix('g'), b: mix('b') });
      };
      return (p, r) => {
        const seen = new Map(); let best = null, most = 0;
        for (let i = 0; i < 7; i++) { const a = 0.4 + 2.4 * i, k = r * (0.2 + 0.07 * i), col = colourAt([p[0] + k * Math.cos(a), p[1] + k * Math.sin(a)]), n = (seen.get(col) || 0) + 1; seen.set(col, n); if (n > most) { most = n; best = col; } }
        return best;
      };
    }

    /**
     * makeOffset(pts, d, opts) -> a list of loops
     * The shape with its edge moved by d mm: d > 0 INWARDS (smaller, for lead, joints and bars), d < 0 OUTWARDS (larger, for a seam).
     * No loops when nothing is left, several when a narrow place closes. Never crosses itself.
     * opts.holes  the holes of the shape (as in a face): they grow while the shape shrinks, and the other way round
     * opts.round  true: corners that open up are rounded, so that every place on the edge is exactly d away.
     *             Without it they stay sharp corners; one that would stick out more than 4 x d is cut off straight, d in front of the old corner
     * opts.tol    mm, standard 0.02: how far such a round corner may be off. When it is given, the joints of a flattened curve stay single points
     * opts.minArea  mm², standard 0.01: smaller loops are left out
     * Each loop is a list of points. A hole of the result is a loop too, with loop.hole = true; it follows its outline and runs the
     * other way round (mkArea < 0), so that all loops together can be filled as one path.
     */
    function makeOffset(pts, d, opts) {
      opts = opts || {};
      const least = opts.minArea != null ? opts.minArea : 0.01, clean = list => { const out = []; list.forEach(p => { if (!out.length || Math.hypot(p[0] - out[out.length - 1][0], p[1] - out[out.length - 1][1]) > 1e-6) out.push(p); }); while (out.length > 1 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) <= 1e-6) out.pop(); return out; };
      const rings = [pts, ...(opts.holes || [])].map((ring, i) => { const c = clean(ring); return c.length > 2 && (mkArea(c) > 0) !== (i === 0) ? c.reverse() : c; }).filter(ring => ring.length > 2);
      if (!rings.length || Math.abs(mkArea(rings[0])) < 1e-9) return [];
      if (!d) return rings.map((ring, i) => Object.assign(ring, i ? { hole: true } : {}));
      let simple = rings.length === 1;
      const raw = rings.map(ring => {
        const n = ring.length, dir = ring.map((p, i) => { const q = ring[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / len, (q[1] - p[1]) / len, len]; }), out = [];
        ring.forEach((p, i) => {
          const u = dir[(i + n - 1) % n], v = dir[i], cross = u[0] * v[1] - u[1] * v[0], dot = u[0] * v[0] + u[1] * v[1], opens = cross * d < 0;
          const a = [p[0] - u[1] * d, p[1] + u[0] * d], b = [p[0] - v[1] * d, p[1] + v[0] * d], tip = () => { const k = d / (1 + dot); return [p[0] - (u[1] + v[1]) * k, p[1] + (u[0] + v[0]) * k]; };
          if (cross < 0) simple = false;                                    // not convex
          if (opens) {
            if (opts.round && Math.abs(cross) > 0.02 && !(opts.tol && dot > 0.5 && Math.abs(d) * (Math.sqrt(2 / (1 + dot)) - 1) < opts.tol)) { const from = Math.atan2(a[1] - p[1], a[0] - p[0]), turn = mkTurn(from, Math.atan2(b[1] - p[1], b[0] - p[0])), m = Math.max(1, Math.ceil(Math.abs(turn) / Math.min(MK_BEND, 2 * Math.acos(Math.max(0.5, 1 - (opts.tol || 0.02) / Math.abs(d)))))); for (let k = 0; k <= m; k++) out.push([p[0] + Math.abs(d) * Math.cos(from + turn * k / m), p[1] + Math.abs(d) * Math.sin(from + turn * k / m)]); }
            else if (1 + dot > 0.125) out.push(tip());                        // 0.125 is a corner that sticks out 4 x d
            else {                                                            // a very sharp one is cut off straight, d in front of the corner
              simple = false; const mx = u[0] - v[0], my = u[1] - v[1], m = Math.hypot(mx, my), run = (Math.abs(d) - ((a[0] - p[0]) * mx + (a[1] - p[1]) * my) / m) / ((u[0] * mx + u[1] * my) / m);
              out.push([a[0] + u[0] * run, a[1] + u[1] * run], [b[0] - v[0] * run, b[1] - v[1] * run]);
            }
          } else if (Math.abs(d * cross) / (1 + dot) < Math.min(u[2], v[2]) / 2) out.push(tip());   // both sides are long enough: just a shorter corner
          else { simple = false; out.push(a, p, b); }
        });
        return out;
      });
      if (simple) return Math.abs(mkArea(raw[0])) >= least ? [raw[0]] : [];
      const shapes = mkRegion([raw], a => a > 0, Math.max(0.0005, Math.min(0.004, Math.abs(d) / 25))), out = [];
      shapes.forEach(s => { if (mkArea(s.pts) < least) return; out.push(s.pts); s.holes.forEach(h => { if (-mkArea(h) >= least) { h.hole = true; out.push(h); } }); });
      return out;
    }

    /* ======================== 3. Equal pieces ======================== */

    /**
     * makeGroups(faces, opts) -> [{ name, count, faces, mirrored, area, inR, curved, minAngle, col }], the largest pieces first
     * Puts pieces of the same shape and size together, also when they are turned or mirrored. Holes count too.
     *   name      'A', 'B' ... 'Z', 'AA', 'AB' ...; every face also gets it as face.group
     *   faces     numbers of the faces in the list, in order; the first one is the example of the group
     *   mirrored  for each of them: true when it is the mirror image of the example (and not also the same turned)
     *   area, inR, curved, minAngle, col   of the example
     * opts.tol       mm, how far two outlines may differ (standard 0.12; less for very small pieces)
     * opts.byColour  true: pieces of another colour are another group
     * Very many small pieces that are all a little different: { tooMany: true, count } instead of a list, as in makeFaces.
     */
    function makeGroups(faces, opts) {
      opts = opts || {};
      const groups = [], infos = faces.map(f => ({ f, tol: Math.max(0.02, Math.min(opts.tol > 0 ? opts.tol : 0.12, 0.05 * Math.sqrt(f.area))), key: null })), bands = new Map(), work = { n: 0 };
      const order = faces.map((_, i) => i).sort((i, j) => faces[j].area - faces[i].area || i - j);
      const about = inf => inf.key || (inf.key = mkShapeKey(inf.f));
      for (const i of order) {
        if (work.n > MK_MAX_WORK) return { tooMany: true, count: faces.length };
        const inf = infos[i], band = Math.round(Math.log(Math.max(1e-9, inf.f.area)) * 20); let found = null, flip = false;
        const mine = about(inf), reach = Math.min(12, Math.ceil(20 * Math.log(1 + 0.8 * inf.tol * mine.round / inf.f.area)) + 1);
        for (let b = band - reach; b <= band + reach && !found; b++) for (const g of bands.get(b) || []) {
          work.n += 8;
          const other = infos[g.faces[0]], a = other.f; if (a.holes.length !== inf.f.holes.length || (opts.byColour && a.col !== inf.f.col)) continue;
          if (Math.abs(a.inR - inf.f.inR) > 2 * inf.tol + 0.03) continue;
          const p = about(other), q = mine; if (Math.abs(a.area - inf.f.area) > inf.tol * Math.max(p.round, q.round) * 0.6 || Math.abs(p.reach - q.reach) > 2 * inf.tol || Math.abs(p.round - q.round) > 12 * inf.tol + 0.01 * p.round) continue;
          const fit = mkFit(p, q, inf.tol, work); if (fit) { found = g; flip = fit < 0; break; }
        }
        if (!found) { found = { name: '', count: 0, faces: [], mirrored: [], area: inf.f.area, inR: inf.f.inR, curved: inf.f.curved, minAngle: inf.f.minAngle, col: inf.f.col }; groups.push(found); if (!bands.has(band)) bands.set(band, []); bands.get(band).push(found); }
        found.faces.push(i); found.mirrored.push(flip); found.count++;
      }
      groups.forEach((g, n) => {
        let name = ''; for (let k = n + 1; k > 0; k = Math.floor((k - 1) / 26)) name = String.fromCharCode(65 + (k - 1) % 26) + name;
        g.name = name; const pairs = g.faces.map((i, k) => [i, g.mirrored[k]]), first = pairs.shift(); pairs.sort((a, b) => a[0] - b[0]); pairs.unshift(first);
        g.faces = pairs.map(p => p[0]); g.mirrored = pairs.map(p => p[1]); g.faces.forEach(i => { faces[i].group = name; });
      });
      return groups;
    }
    // What mkFit needs of a shape: its rings from the middle of its area, points at even steps along the edge, and how the edge swings
    // round the middle: wave[k] is large when the shape looks the same k times in a turn, and its angle tells how it is turned
    function mkShapeKey(f) {
      let sum = 0, cx = 0, cy = 0; const o = f.pts[0], rings0 = [f.pts, ...f.holes];
      rings0.forEach(pts => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], c = (p[0] - o[0]) * (q[1] - o[1]) - (q[0] - o[0]) * (p[1] - o[1]); sum += c; cx += (p[0] + q[0] - 2 * o[0]) * c; cy += (p[1] + q[1] - 2 * o[1]) * c; }));
      cx = o[0] + cx / sum / 3; cy = o[1] + cy / sum / 3;
      const rings = rings0.map(pts => pts.map(p => [p[0] - cx, p[1] - cy])), even = []; let round = 0, reach = 0;
      rings.forEach(pts => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; round += Math.hypot(q[0] - p[0], q[1] - p[1]); reach = Math.max(reach, Math.hypot(p[0], p[1])); }));
      const wave = Array.from({ length: 41 }, () => [0, 0]), step = round / 360;
      rings.forEach(pts => { let rest = step / 2; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]); for (; rest < len; rest += step) even.push([p[0] + (q[0] - p[0]) * rest / len, p[1] + (q[1] - p[1]) * rest / len]); rest -= len; }); });
      even.forEach(p => { const r = Math.hypot(p[0], p[1]) || 1e-9, c = p[0] / r, s = p[1] / r, w = r * r / (reach * reach) / even.length; let a = 1, b = 0; for (let k = 1; k <= 40; k++) { const n = a * c - b * s; b = a * s + b * c; a = n; wave[k][0] += w * a; wave[k][1] += w * b; } });
      wave.forEach(w => { w[2] = Math.sqrt(w[0] * w[0] + w[1] * w[1]); });
      // edges: for each side its start, its direction and 1 / length²; dots: the corners first, then some points between them
      const edges = [], dots = []; rings.forEach(pts => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1]; edges.push(p[0], p[1], dx, dy, 1 / Math.max(1e-18, dx * dx + dy * dy)); dots.push(p[0], p[1]); }));
      even.forEach((p, i) => { if (i % 5 === 0) dots.push(p[0], p[1]); });
      return { edges: Float64Array.from(edges), dots: Float64Array.from(dots), round, reach, wave };
    }
    // Lies every dot, mirrored (mir -1) and turned by (ca, sa), within tol of a side?
    function mkLies(dots, edges, ca, sa, mir, tol, work) {
      const least = tol * tol;
      for (let i = 0; i < dots.length; i += 2) {
        const y0 = mir * dots[i + 1], x = ca * dots[i] - sa * y0, y = sa * dots[i] + ca * y0; let hit = false;
        for (let j = 0; j < edges.length; j += 5) {
          const wx = x - edges[j], wy = y - edges[j + 1], dx = edges[j + 2], dy = edges[j + 3]; let t = (wx * dx + wy * dy) * edges[j + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = wx - t * dx, oy = wy - t * dy; if (ox * ox + oy * oy <= least) { hit = true; work.n += j / 5; break; }
        }
        if (!hit) { work.n += edges.length / 5; return false; }
      }
      return true;
    }
    // 1: q is p turned, -1: q is p mirrored and turned, 0: another shape. Tries the turns that the waves allow and lays one on the other
    function mkFit(p, q, tol, work) {
      let k = 0; const share = 0.6 * tol / p.reach, sp = p.wave, sq = q.wave; work.n += 60;
      for (let i = 1; i <= 40; i++) if (Math.abs(sp[i][2] - sq[i][2]) > 0.02 + (1 + i / 2) * share) return 0;
      const floor = Math.max(0.02, 0.15 * tol / p.reach); for (let i = 1; i <= 40 && !k; i++) if (sp[i][2] > floor * (i < 3 ? 1 : 0.6)) k = i;
      if (!k) { let top = 0.004; for (let i = 1; i <= 40; i++) if (sp[i][2] > top) { top = sp[i][2]; k = i; } }
      for (const mir of [1, -1]) {
        const from = k ? mir * Math.atan2(sp[k][1], sp[k][0]) : 0, to = k ? Math.atan2(sq[k][1], sq[k][0]) : 0;
        for (let i = 0; i < Math.max(1, k); i++) {
          const turn = k ? (to - from + TAU * i) / k : 0, ca = Math.cos(turn), sa = Math.sin(turn);
          // q = turn(mirror(p)); back again: mirror(turn back(q))
          if (mkLies(p.dots, q.edges, ca, sa, mir, tol, work) && mkLies(q.dots, p.edges, ca, mir > 0 ? -sa : sa, mir, tol, work)) return mir;
        }
      }
      return 0;
    }

    /* ======================== 4. Drawing the recording again ======================== */

    /**
     * makeReplay(ops, target, k, dx, dy, opts)
     * Draws recorded ops (in mm, from makeCapture) on target, a VectorRecorder or a canvas context, scaled by k (target units per mm) with
     * the centre of the drawing at (dx, dy). Whatever transform the target has already counts as well. Returns target, its state as before.
     * opts.lineScale  lines k x lineScale times as thick as recorded (standard 1: they grow with the drawing; 1 / k keeps their mm number)
     * opts.only       op => true for the ops to draw (clips are always kept), such as op => op.t === 'stroke' for lines without colours
     * opts.ink        a colour for all lines
     */
    function makeReplay(ops, target, k, dx, dy, opts) {
      opts = opts || {}; k = k == null ? 1 : k; dx = dx || 0; dy = dy || 0;
      const wide = k * (opts.lineScale == null ? 1 : opts.lineScale), frame = { save: 1, restore: 1, clip: 1, layer: 1, endlayer: 1 };
      const css = s => `rgba(${s.r}, ${s.g}, ${s.b}, ${s.a})`, X = v => v * k + dx, Y = v => v * k + dy;
      const trace = d => { target.beginPath(); d.forEach(o => { if (o[0] === 'M') target.moveTo(X(o[1]), Y(o[2])); else if (o[0] === 'L') target.lineTo(X(o[1]), Y(o[2])); else if (o[0] === 'C') target.bezierCurveTo(X(o[1]), Y(o[2]), X(o[3]), Y(o[4]), X(o[5]), Y(o[6])); else target.closePath(); }); };
      let depth = 0;
      target.save(); target.globalAlpha = 1;
      try {
        ops.forEach(op => {
          if (!frame[op.t] && opts.only && !opts.only(op)) return;
          if (op.t === 'save') { depth++; target.save(); }
          else if (op.t === 'restore') { if (depth > 0) { depth--; target.restore(); } }
          else if (op.t === 'layer') { if (target.beginLayer) target.beginLayer(op.name); }
          else if (op.t === 'endlayer') { if (target.endLayer) target.endLayer(); }
          else if (op.t === 'clip') { trace(op.d); target.clip(); }
          else if (op.t === 'fill') { trace(op.d); target.fillStyle = css(op.s); target.fill(); }
          else if (op.t === 'stroke') {
            trace(op.d); target.strokeStyle = opts.ink || css(op.s); target.lineWidth = op.s.lw * wide; target.lineCap = op.s.cap; target.lineJoin = op.s.join;
            target.setLineDash(op.s.dash.map(v => v * wide)); target.stroke();
          } else if (op.t === 'text') {
            const r = op.rot || [1, 0, 0, 1], x = X(op.x), y = Y(op.y), plain = Math.abs(r[0] - 1) < 1e-9 && Math.abs(r[1]) < 1e-9 && Math.abs(r[2]) < 1e-9 && Math.abs(r[3] - 1) < 1e-9, det = r[0] * r[3] - r[1] * r[2];
            target.fillStyle = css(op.s); target.font = op.font.replace(/[\d.]+px/, op.size * k + 'px'); target.textAlign = op.align; target.textBaseline = op.base;
            I18N.rawRun(() => {        // the recording holds the words as they are shown: not translated again
              if (plain) { target.fillText(op.str, x, y); return; }
              target.translate(x, y); target.transform(r[0], r[1], r[2], r[3], 0, 0);
              target.fillText(op.str, 0, 0);
              target.transform(r[3] / det, -r[1] / det, -r[2] / det, r[0] / det, 0, 0); target.translate(-x, -y);
            });
          } else if (op.t === 'img') {
            const m = [op.m[0] * k, op.m[1] * k, op.m[2] * k, op.m[3] * k, X(op.m[4]), Y(op.m[5])];
            if (target.ops) {          // a recorder: the picture is there already, only its place changes
              const o = target._apply(m[4], m[5]), t = target.m, put = { t: 'img', url: op.url, pw: op.pw, ph: op.ph, m: [t[0] * m[0] + t[2] * m[1], t[1] * m[0] + t[3] * m[1], t[0] * m[2] + t[2] * m[3], t[1] * m[2] + t[3] * m[3], o[0], o[1]] };
              if (op.src) Object.defineProperty(put, 'src', { value: op.src, enumerable: false });
              target.ops.push(put);
            } else if (op.src) { target.save(); target.transform(...m); target.drawImage(op.src, 0, 0, 1, 1); target.restore(); }
          }
        });
      } finally { while (depth-- > 0) target.restore(); target.restore(); }
      return target;
    }
