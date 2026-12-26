    /**
     * ============================================================================
     * V11 3D PRINT: a tab of the dialog Make real things. The drawing as a closed body, for a 3D printer (STL, 3MF) or for CAD (SVG)
     *
     * The model is one landscape of flat levels: every place of the drawing has a class, and every class one height.
     *   class 0  outside (and the hole for hanging): nothing     class 1  the lines and the frame     class 2 and up  the pieces, one class for each colour
     *
     * 1. Flat      p3dMake(cap, P, width)  the net of the middles of the lines gives the pieces between them (loose ends stay in it), each
     *              piece is made smaller by half a line, and p3dBorders puts everything in ONE net of borders, in whole thousandths of a mm.
     *              A border is a loop with one class on its left (a) and one on its right (b); no two loops touch.
     * 2. Solid     p3dSolid(flat, high, floor)  a flat cap for each class, a bottom, and a wall at each border, all from the same corners:
     *              so each edge belongs to exactly two triangles. p3dFill cuts the caps into triangles: a line sweeps down over them and
     *              cuts them into parts without hollows from above to below; then edges are turned over until no triangle is needlessly thin.
     *              All sums there are of whole numbers under 2^53: they are exact, nothing can end up on the wrong side.
     * 3. Files     p3dSTL, p3d3MF (with p3dZip), p3dSVG        4. Preview  p3dView
     * In the app y points down; here it points UP from the first step on, so that the print seen from above is the drawing.
     * Names that start with p3d are for this file only. It uses lzrMake (open screen), stgFine, and the settings of v11-ui-prints.js.
     * ============================================================================
     */
    const P3D_UNIT = 1000;           // steps in a mm
    const P3D_BED = 220;             // mm: the bed of many printers
    const P3D_PLA = 1.24;            // grams in a cm³
    const P3D_BODY = '#d9b46c';      // a body of one colour, in the preview and in the 3MF
    const P3D_BARE = '#f2ead8';      // pieces that have no colour in the drawing
    // i18n-skip-start
    const P3D_FILES = { head: "Binary STL in millimetres, made with Guy's Atelier", rels: '_rels/.rels', model: '3D/3dmodel.model', stl: 'model/stl', mf: 'model/3mf', parts: 'Metadata/model_settings.config' };
    // i18n-skip-end
    const P3D_MITRE = 101 * DEG;     // lines that turn more than this get a round corner instead of a pointed one (not 100: some patterns turn by exactly that)

    /* ======================== 1. The drawing as flat areas with heights ======================== */

    // Moves a loop to its left by d, into the area that lies on its left. The result may cross itself: where it still runs round the area
    // once is what is left. Sharp corners stay sharp on the outside of a bend, loose ends are walked round.
    function p3dShift(ring, d) {
      const n = ring.length, out = [], dir = ring.map((p, i) => { const q = ring[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-12; return [(q[0] - p[0]) / len, (q[1] - p[1]) / len, len]; });
      const step = Math.min(0.35, 2 * Math.acos(Math.max(0.5, 1 - 0.01 / d))); let simple = true;
      for (let i = 0; i < n; i++) {
        const p = ring[i], u = dir[(i + n - 1) % n], v = dir[i], cross = u[0] * v[1] - u[1] * v[0], dot = u[0] * v[0] + u[1] * v[1];
        const turn = dot < 0 && Math.abs(cross) < 1e-7 ? -Math.PI : Math.atan2(cross, dot), tip = () => { const k = d / (1 + dot); out.push([p[0] - (u[1] + v[1]) * k, p[1] + (u[0] + v[0]) * k]); };
        if (turn < 0) {
          if (turn < -1e-9) simple = false;
          if (turn > -P3D_MITRE) { tip(); continue; }
          const from = Math.atan2(u[0], -u[1]), m = Math.max(2, Math.ceil(-turn / step));
          for (let j = 0; j <= m; j++) out.push([p[0] + d * Math.cos(from + turn * j / m), p[1] + d * Math.sin(from + turn * j / m)]);
        } else if (d * cross / (1 + dot) < Math.min(u[2], v[2]) * 0.499) tip();
        else { simple = false; out.push([p[0] - u[1] * d, p[1] + u[0] * d], p, [p[0] - v[1] * d, p[1] + v[0] * d]); }
      }
      return { pts: out, simple };
    }
    // The area of the smallest outline without hollows round points
    function p3dHull(pts) {
      const list = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), half = way => { const out = []; way.forEach(p => { while (out.length > 1 && (out[out.length - 1][0] - out[out.length - 2][0]) * (p[1] - out[out.length - 2][1]) - (out[out.length - 1][1] - out[out.length - 2][1]) * (p[0] - out[out.length - 2][0]) <= 0) out.pop(); out.push(p); }); out.pop(); return out; };
      return list.length > 2 ? Math.abs(mkArea(half(list).concat(half(list.slice().reverse())))) : 0;
    }
    const p3dCircle = (x, y, r) => mkArcPts({ cx: x, cy: y, r, a0: 0, a1: TAU }, 0.01).pts;

    // A hole for hanging at the top: in the frame when that is wide enough, else in a round tab on it. Gives { outer, holes }
    function p3dHang(outer, hole, rim) {
      const box = mkBox(outer), cx = (box.x0 + box.x1) / 2; let x = cx, top = -Infinity;
      outer.forEach(ring => ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; if ((p[0] <= cx) !== (q[0] <= cx)) top = Math.max(top, p[1] + (q[1] - p[1]) * (cx - p[0]) / (q[0] - p[0])); }));
      if (!(top > box.y1 - box.h * 0.25)) outer.forEach(ring => ring.forEach(p => { if (p[1] > top) { top = p[1]; x = p[0]; } }));
      const inside = [x, top - rim / 2], room = Math.min(...outer.flatMap(ring => ring.map((p, i) => { const q = ring[(i + 1) % ring.length]; return mkSegDist(inside[0], inside[1], p[0], p[1], q[0], q[1]); })));
      if (rim >= hole + 2.4 && room >= hole / 2 + 1.1) return { outer, holes: [p3dCircle(inside[0], inside[1], hole / 2)], tab: false };
      const y = top + hole / 2 + 0.8;
      return { outer: mkRegion([outer.concat([p3dCircle(x, y, hole / 2 + 2.6)])], n => n > 0, 0.004).map(s => s.pts), holes: [p3dCircle(x, y, hole / 2)], tab: true };
    }

    // At most `most` colours: the two nearest ones (small areas first) become one until it fits. Gives a map from colour to colour
    function p3dTones(areas, most) {
      const list = [...areas].map(([col, area]) => ({ col, area, rgb: parseColour(col), all: [col] }));
      while (list.length > most) {
        let best = null;
        list.forEach((one, i) => { for (let j = i + 1; j < list.length; j++) { const two = list[j], far = Math.hypot(one.rgb.r - two.rgb.r, one.rgb.g - two.rgb.g, one.rgb.b - two.rgb.b) * Math.sqrt(Math.min(one.area, two.area)); if (!best || far < best.far) best = { far, i, j }; } });
        const one = list[best.i], two = list[best.j], big = one.area >= two.area ? one : two; list.splice(best.j, 1);
        list[best.i] = { col: big.col, rgb: big.rgb, area: one.area + two.area, all: one.all.concat(two.all) };
      }
      const to = new Map(); list.forEach(one => one.all.forEach(col => to.set(col, one.col))); return to;
    }

    /**
     * p3dBorders(pieces, outer, snap) -> { X, Y, loops } or { tooMany } or null when it does not come out clean
     * pieces: [{ loops, tone }], outlines to the left and holes to the right round (they may overlap); outer: the outlines of the whole, holes the other way round.
     * X, Y whole numbers; loops [{ ids, a, b }]: the area on the left has class a, on the right b, and a > b.
     */
    function p3dBorders(pieces, outer, snap) {
      const segs = [], wa = [], wb = [], own = [], put = (ring, one, two, id) => { for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { segs.push(ring[j][0], ring[j][1], ring[i][0], ring[i][1]); wa.push(one); wb.push(two); own.push(id); } };
      pieces.forEach((pc, id) => pc.loops.forEach(ring => put(ring, 1, 0, id))); outer.forEach(ring => put(ring, 0, 1, -1));
      const net = mkNet(segs, snap, wa, wb, 2 * MK_MAX_EDGES); if (net.tooMany) return net;
      const nE = net.A.length, alive = new Uint8Array(nE); for (let e = 0; e < nE; e++) if (net.WA[e] || net.WB[e]) alive[e] = 1;
      const { loops, loopOf } = mkTrace(net, alive), inside = loops.map(() => []), wind = loops.map(() => null), todo = [];
      loops.forEach((lp, i) => { if (lp.area <= 0) { if (lp.up >= 0) inside[lp.up].push(i); else { wind[i] = [0, 0]; todo.push(i); } } });
      while (todo.length) {
        const i = todo.pop(), w = wind[i]; inside[i].forEach(j => { if (!wind[j]) { wind[j] = w; todo.push(j); } });
        loops[i].hs.forEach(h => { const j = loopOf[h ^ 1], sg = h & 1 ? -1 : 1, e = h >> 1; if (!wind[j]) { wind[j] = [w[0] - sg * net.WA[e], w[1] - sg * net.WB[e]]; todo.push(j); } });
      }
      const kind = wind.map(w => (!w || w[1] <= 0 ? 0 : w[0] > 0 ? 2 : 1)), ok = new Uint8Array(nE); let any = false;
      for (let e = 0; e < nE; e++) if (alive[e] && kind[loopOf[2 * e]] !== kind[loopOf[2 * e + 1]]) { ok[e] = 1; any = true; }
      if (!any) return null;
      const rings = [], same = new Map(), org = h => (h & 1 ? net.B[h >> 1] : net.A[h >> 1]);
      for (const lp of mkTrace(net, ok).loops) {
        const a = kind[loopOf[lp.hs[0]]], b = kind[loopOf[lp.hs[0] ^ 1]]; if (a < b) continue;        // each border once, seen from its higher class
        if (lp.hs.some(h => kind[loopOf[h ^ 1]] !== b)) return null;
        let pts = lp.hs.map(h => [Math.round(net.X[org(h)] * P3D_UNIT), Math.round(net.Y[org(h)] * P3D_UNIT)]);
        for (let n = 0; n !== pts.length && pts.length > 2;) { n = pts.length; const out = []; pts.forEach((p, i) => { const q = out.length ? out[out.length - 1] : pts[n - 1], r = pts[(i + 1) % n]; if ((p[0] - q[0]) * (r[1] - p[1]) !== (p[1] - q[1]) * (r[0] - p[0]) || (p[0] - q[0]) * (r[0] - p[0]) + (p[1] - q[1]) * (r[1] - p[1]) < 0) out.push(p); }); pts = out; }
        if (pts.length < 3 || Math.abs(mkArea(pts)) < 0.02 * P3D_UNIT * P3D_UNIT) continue;
        const from = a === 2 ? lp.hs.map(h => own[net.S[h >> 1]]).find(id => id >= 0) : -1;
        rings.push({ pts, a: a === 2 ? 2 + (from >= 0 ? pieces[from].tone || 0 : 0) : a, b });
      }
      // a corner where two borders touch would be an edge of four walls: each moves a hair into its own area
      rings.forEach(ring => ring.pts.forEach((p, i) => { const key = p[0] * 16777216 + p[1]; if (!same.has(key)) same.set(key, []); same.get(key).push([ring, i]); }));
      const moved = [], all = new Set(same.keys());
      same.forEach(list => { if (list.length > 1) list.forEach(([ring, i]) => {
        const n = ring.pts.length, p = ring.pts[i], q = ring.pts[(i + 1) % n], r = ring.pts[(i + n - 1) % n], from = Math.atan2(q[1] - p[1], q[0] - p[0]); let wide = Math.atan2(r[1] - p[1], r[0] - p[0]) - from; if (wide <= 0) wide += TAU;
        for (let far = 3; far < 9; far++) { const x = p[0] + Math.round(far * Math.cos(from + wide / 2)), y = p[1] + Math.round(far * Math.sin(from + wide / 2)), key = x * 16777216 + y; if (all.has(key)) continue; all.add(key); moved.push([ring, i, [x, y]]); break; }
      }); });
      moved.forEach(([ring, i, p]) => { ring.pts[i] = p; });
      const X = [], Y = []; let x0 = Infinity, y0 = Infinity; rings.forEach(ring => ring.pts.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); }));
      return { X, Y, loops: rings.map(ring => ({ a: ring.a, b: ring.b, ids: ring.pts.map(p => { X.push(p[0] - x0); Y.push(p[1] - y0); return X.length - 1; }) })), x0: x0 / P3D_UNIT, y0: y0 / P3D_UNIT };
    }

    /**
     * p3dMake(cap, P, width) -> { flat, high, base, cols, areas, W, H, tall, ... } or { tooMany } or { none }
     * tied (its own): the open screen has parts that touch nothing: lzrMake of the laser tab gives them bars, and leaves out lines that shut in nothing.
     * high: the height of each class in mm; base: the thickness of the plate; cols: the colour of each class; areas: mm² of each class.
     */
    function p3dMake(cap, P, width, tied) {
      const kind = P.kind, open = kind === 'open', tiles = kind === 'tiles', wide = +P.line, half = wide / 2, rim = tiles ? +P.rim : Math.max(wide, +P.rim), side = tiles ? half + rim : rim - half;
      const inkCol = String(state.inkColor || '').toLowerCase(), isInk = f => (f.a == null || f.a > 0.5) && (f.col === inkCol || (cap.lines.length > 0 && f.col === cap.lines[0].col));
      let pieces = [], outer = [], groove = [], edge = P.edge, alone = '', small = 0, ties = 0, loose = 0, k = 1, tooThick = false;
      if (tied) {
        const Q = { bar: wide, kerf: 0, rim, room: P.room, edge, ties: P.ties, round: P.round, least: P.least }; let made = lzrMake(cap, Q, width);
        if (made.parts > 1 && edge === 'own') { const again = lzrMake(cap, Object.assign({}, Q, { edge: p3dRound(cap) }), width); if (!again.none && !again.tooMany && again.parts === 1) { made = again; alone = p3dRound(cap); } }
        if (made.tooMany || made.none) return made;
        k = made.k * (Math.abs(made.W - width) < 0.2 ? width / made.W : 1); const turn = pts => pts.map(p => [p[0] * k, -p[1] * k]).reverse();
        pieces = made.holes.map(h => ({ loops: [turn(h.pts)], tone: 0 })); outer = made.rims.map(turn); small = made.left; ties = made.ties.length; loose = made.loose;
      } else {
        // solid shapes in the colour of the ink have an edge too. Raised lines: it lies inside, so that the shape keeps its size
        const solid = cap.fills.filter(isInk), raise = kind === 'lines' && P.ink !== false, drawn = cap.lines.slice(), whole = mkBox(cap.lines.map(ln => ln.pts).concat(solid.map(f => f.pts), cap.clip ? [cap.clip.pts] : []));
        if (solid.length > 5000) return { tooMany: true, count: solid.length };
        if (!(whole.w > 0) && !(whole.h > 0)) return { none: true };
        const about = Math.max(1, width - 2 * side) / Math.max(whole.w, 1e-6);
        if (kind !== 'lines' || raise) solid.forEach(f => {
          const inner = raise ? makeOffset(f.pts, half / about, { holes: f.holes, minArea: 0 }) : [];
          (inner.length ? inner : [f.pts, ...f.holes]).forEach(pts => drawn.push({ pts, closed: true, kind: '' }));
        });
        if (cap.clip) drawn.push({ pts: cap.clip.pts, closed: true, kind: cap.clip.circle ? 'arc' : '' });
        const box = mkBox(drawn.map(ln => ln.pts)), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2; let net, trace, outs;
        const lay = () => {
          const room = edge === 'own' ? 0 : Math.max(alone && !open ? 2.5 * wide : 0, +P.room || 0), list = drawn.slice(), inner = Math.max(4, width - 2 * side - 2 * room); tooThick = inner > width - 2 * side - 2 * room; k = inner / (box.w || 1);
          if (edge === 'rect') { const d = room / k, tall = Math.max(0, 0.02 * box.w - box.h) / 2; list.push({ pts: [[box.x0 - d, box.y0 - d - tall], [box.x1 + d, box.y0 - d - tall], [box.x1 + d, box.y1 + d + tall], [box.x0 - d, box.y1 + d + tall]], closed: true, kind: '' }); }
          if (edge === 'round') { let far = 0; drawn.forEach(ln => ln.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0] - cx, p[1] - cy)); })); k = inner / (2 * far); list.push({ pts: mkArcPts({ cx, cy, r: far + room / k, a0: 0, a1: TAU }, 0.01 / k).pts, closed: true, kind: 'arc' }); }
          const segs = []; list.forEach(ln => { if (ln.pts.length < 2) return; const pts = mkThin(ln.closed ? ln.pts.concat([ln.pts[0]]) : ln.pts, 0.008 / k); for (let i = 1; i < pts.length; i++) segs.push(pts[i - 1][0] * k, -pts[i - 1][1] * k, pts[i][0] * k, -pts[i][1] * k); });
          if (segs.length / 4 > MK_MAX_SEGS) { net = { tooMany: true, count: segs.length / 4 }; return; }
          net = mkNet(segs, 0.02, null, null, MK_MAX_EDGES); if (net.tooMany) return;
          p3dBuds(net); trace = mkTrace(net, null); outs = trace.loops.filter(lp => lp.area <= 0 && lp.up < 0);
        };
        const ringOf = lp => lp.hs.map(h => { const n = h & 1 ? net.B[h >> 1] : net.A[h >> 1]; return [net.X[n], net.Y[n]]; });
        const reach = far => mkRegion([outs.map(lp => p3dShift(ringOf(lp), far).pts)], n => n < 0, 0.004).map(s => s.pts);
        lay(); if (net.tooMany) return net;
        outer = reach(side || 0.001);
        if (edge === 'own') {
          // an outline that is mostly open, or falls into parts, holds nothing together: then a frame of its own
          const shut = outs.reduce((sum, lp) => sum - lp.area, 0);
          if (outer.length !== 1 || shut < 0.3 * p3dHull(drawn.flatMap(ln => ln.pts)) * k * k) { edge = alone = p3dRound(cap, box); lay(); if (net.tooMany) return net; outer = reach(side || 0.001); }
        }
        if (open && trace.loops.some(lp => lp.area <= 0 && lp.up >= 0)) return p3dMake(cap, P, width, true);
        // pointed corners reach further out than the width of the frame: the drawing gets a little smaller for that
        for (let pass = 0; pass < 3; pass++) {
          const now = mkBox(outer).w, body = mkBox(outs.map(ringOf)).w, by = (width - (now - body)) / body; if (Math.abs(now - width) < 0.004 || !(by > 0.2) || tooThick) break;
          for (let n = 0; n < net.X.length; n++) { net.X[n] *= by; net.Y[n] *= by; } trace.loops.forEach(lp => { lp.area *= by * by; }); k *= by; outer = reach(side || 0.001);
        }
        if (tiles && rim > 0) groove = reach(half).map(ring => ring.slice().reverse());     // the raised frame begins one line further out
        const gap = Math.max(0, +P.least) / 2 + Math.max(0, +P.round), paint = kind === 'colours' || (raise && solid.length) ? mkPaint(cap.fills) : null, inner = new Map(), tones = new Map();
        trace.loops.forEach(lp => { if (lp.area <= 0 && lp.up >= 0) { if (!inner.has(lp.up)) inner.set(lp.up, []); inner.get(lp.up).push(lp); } });
        trace.loops.forEach((lp, at) => {
          if (lp.area <= 0) return;
          const inky = pts => { const big = mkBiggest([pts]), col = paint([big.p[0] / k, -big.p[1] / k], big.r / k); return !!col && isInk({ col }); };
          if (lp.area < Math.PI * (half + gap) ** 2) { if (lp.area > 0.02 && !(raise && paint && inky(ringOf(lp)))) small++; return; }       // no room for even a round hole
          const rings = [lp, ...(inner.get(at) || [])].map(one => p3dShift(ringOf(one), half + gap)), easy = rings.length === 1 && rings[0].simple;
          const shapes = easy ? [{ pts: rings[0].pts, holes: [] }] : mkRegion([rings.map(one => one.pts)], n => n > 0, 0.004); let any = false;
          shapes.forEach(s => {
            if (mkArea(s.pts) < 0.001) return;
            let col = paint ? p3dAsk(s, k, paint) : null;
            if (raise && col && isInk({ col })) { any = true; return; }
            const loops = gap > 0 ? makeOffset(s.pts, -gap, { holes: s.holes, round: +P.round > 0, minArea: 0 }) : [s.pts, ...s.holes]; if (!loops.length) return;
            any = true; col = col || P3D_BARE; if (kind === 'colours') tones.set(col, (tones.get(col) || 0) + Math.abs(mkArea(s.pts))); pieces.push({ loops, col, tone: 0 });
          });
          if (!any && !(raise && paint && inky(ringOf(lp)))) small++;
        });
        if (kind === 'colours') { const to = p3dTones(tones, Math.max(1, (+P.reels || 8) - 1)), names = [...new Set(to.values())]; pieces.forEach(pc => { pc.tone = names.indexOf(to.get(pc.col)); }); pieces.names = names; pieces.bare = tones.size === 1 && tones.has(P3D_BARE); }
      }
      const names = pieces.names || [], bare = !!pieces.bare; let hang = null;
      if (+P.hole > 0) { hang = p3dHang(outer, +P.hole, rim); outer = hang.outer; }
      if (tiles && rim > 0) pieces.push({ loops: outer.concat(groove), tone: 0 });
      const holes = hang ? hang.holes.map(ring => ring.slice().reverse()) : [], again = snap => p3dBorders(pieces, outer.concat(holes), snap), flat = again(0.006) || again(0.012) || again(0.025);
      if (!flat) return { none: true }; if (flat.tooMany) return flat;
      const plate = +P.plate, high = open ? [0, +P.thick, 0] : tiles ? [0, plate, plate + +P.rise] : kind === 'colours' ? [0, plate + +P.rise] : [0, plate + +P.rise, plate];
      const tally = new Map(); cap.lines.forEach(ln => tally.set(ln.col, (tally.get(ln.col) || 0) + ln.pts.length)); const lineCol = tally.size ? [...tally].reduce((best, one) => (one[1] > best[1] ? one : best))[0] : inkCol || '#241f1c';
      const cols = ['', kind === 'colours' ? lineCol : P3D_BODY, P3D_BODY]; if (kind === 'colours') { cols.length = 2; (names.length ? names : [P3D_BARE]).forEach(col => { cols.push(col); high.push(plate + +P.fill); }); }
      const areas = high.map(() => 0); flat.loops.forEach(lp => { const area = p3dArea(flat, lp.ids); areas[lp.a] += area; areas[lp.b] -= area; }); areas[0] = 0;
      const box = p3dBox(flat);
      return { kind, flat, high, base: open ? 0 : plate, cols, areas, W: box.w, H: box.h, tall: Math.max(...high), volume: areas.reduce((sum, area, i) => sum + area * high[i], 0), alone, small, ties, loose, k, line: wide, bare, tab: !!(hang && hang.tab), tooThick,
        parts: flat.loops.filter(lp => lp.b === 0 && p3dArea(flat, lp.ids) > 0).length, pieces: flat.loops.filter(lp => lp.a > 1 && p3dArea(flat, lp.ids) > 0).length - (tiles && rim > 0 ? 1 : 0), tones: names.length };
    }
    // The colour of a piece in the drawing. In its middle; a very large one (the ground round hundreds of dots) at several places along its edge
    function p3dAsk(s, k, paint) {
      if (s.pts.length + s.holes.reduce((sum, ring) => sum + ring.length, 0) < 1500) { const big = mkBiggest([s.pts, ...s.holes]); return paint([big.p[0] / k, -big.p[1] / k], big.r / k); }
      const seen = new Map(); let best = null;
      for (let i = 0; i < 9; i++) { const j = Math.floor(i * s.pts.length / 9), p = s.pts[j], q = s.pts[(j + 1) % s.pts.length], col = paint([(p[0] + q[0]) / 2 / k, -(p[1] + q[1]) / 2 / k], 1e-4), n = (seen.get(col) || 0) + 1; seen.set(col, n); if (n > (seen.get(best) || 0) || best === col) best = col; }
      return best;
    }
    // Lines that shut in nothing (a spiral, the walls of a maze) have the area 0, and by rounding perhaps a little more: then they would count
    // as a piece. A bud of a hundredth of a mm at one loose end gives the way round them a clear direction.
    function p3dBuds(net) {
      const { X, Y, A, B } = net, nN = X.length, nE = A.length, root = new Int32Array(nN).map((_, i) => i), deg = new Int32Array(nN), sum = new Int32Array(nN), end = new Int32Array(nN).fill(-1), find = v => { while (root[v] !== v) { root[v] = root[root[v]]; v = root[v]; } return v; };
      for (let e = 0; e < nE; e++) { root[find(A[e])] = find(B[e]); deg[A[e]]++; deg[B[e]]++; }
      for (let v = 0; v < nN; v++) if (deg[v]) sum[find(v)]--;
      for (let e = 0; e < nE; e++) { const r = find(A[e]); sum[r]++; if (deg[A[e]] === 1) end[r] = 2 * e; else if (deg[B[e]] === 1) end[r] = 2 * e + 1; }
      for (let r = 0; r < nN; r++) {
        if (sum[r] !== -1 || end[r] < 0) continue;                     // one line fewer than it has corners: nothing is shut in
        const e = end[r] >> 1, tip = end[r] & 1 ? B[e] : A[e], from = tip === A[e] ? B[e] : A[e], way = Math.atan2(Y[tip] - Y[from], X[tip] - X[from]), n = X.length;
        X.push(X[tip] + 0.01 * Math.cos(way - 0.5), X[tip] + 0.01 * Math.cos(way + 0.5)); Y.push(Y[tip] + 0.01 * Math.sin(way - 0.5), Y[tip] + 0.01 * Math.sin(way + 0.5));
        [[tip, n], [n, n + 1], [n + 1, tip]].forEach(([p, q]) => { A.push(p); B.push(q); net.S.push(0); net.WA.push(0); net.WB.push(0); });
      }
    }
    // Which frame suits a drawing that has no outline of its own
    function p3dRound(cap, given) {
      const box = given || mkBox(cap.lines.map(ln => ln.pts)), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2; let far = 0;
      cap.lines.concat(cap.fills).forEach(ln => ln.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0] - cx, p[1] - cy)); }));
      return far < 0.6 * Math.max(box.w, box.h) && Math.min(box.w, box.h) > 0.7 * Math.max(box.w, box.h) ? 'round' : 'rect';
    }
    const p3dArea = (flat, ids) => { let sum = 0; const { X, Y } = flat; for (let i = 0, j = ids.length - 1; i < ids.length; j = i++) sum += X[ids[j]] * Y[ids[i]] - X[ids[i]] * Y[ids[j]]; return sum / 2 / P3D_UNIT / P3D_UNIT; };
    function p3dBox(flat) { let w = 0, h = 0; flat.X.forEach(v => { if (v > w) w = v; }); flat.Y.forEach(v => { if (v > h) h = v; }); return { w: w / P3D_UNIT, h: h / P3D_UNIT }; }

    /* ======================== 2. The body ======================== */

    /**
     * p3dFill(X, Y, rings) -> [a, b, c, a, b, c ...]: the area on the left of all rings as triangles that turn to the left, or null
     * rings: lists of corners (numbers in X and Y); outlines and holes in any order, none touching another. Every corner is used, no new one is made.
     */
    function p3dFill(X, Y, rings) {
      let n = 0; rings.forEach(ring => { n += ring.length; });
      const id = new Int32Array(n), prev = new Int32Array(n), next = new Int32Array(n), rank = new Int32Array(n), helper = new Int32Array(n), merge = new Uint8Array(n); let at = 0;
      rings.forEach(ring => { const from = at, len = ring.length; ring.forEach((v, i) => { id[at] = v; prev[at] = from + (i + len - 1) % len; next[at] = from + (i + 1) % len; at++; }); });
      const x = new Float64Array(n), y = new Float64Array(n); for (let i = 0; i < n; i++) { x[i] = X[id[i]]; y[i] = Y[id[i]]; }
      const side = (i, j, m) => (x[j] - x[i]) * (y[m] - y[i]) - (y[j] - y[i]) * (x[m] - x[i]);
      const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => y[j] - y[i] || x[i] - x[j]); order.forEach((v, i) => { rank[v] = i; });
      // the sweep: edges holds the edges that run down with the area on their right hand side of the page, from left to right
      const edges = [], cuts = []; let bad = false;
      const find = v => { let lo = 0, hi = edges.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (side(edges[mid], next[edges[mid]], v) > 0) lo = mid + 1; else hi = mid; } return lo; };
      const place = v => { const pos = find(v); if (edges[pos] === prev[v]) return pos; const other = edges.indexOf(prev[v]); if (other < 0) bad = true; return other; };
      const left = v => { const pos = find(v) - 1; if (pos < 0) { bad = true; return -1; } return edges[pos]; };
      const join = (v, e) => { if (e >= 0 && merge[helper[e]]) cuts.push(v, helper[e]); };
      for (let i = 0; i < n && !bad; i++) {
        const v = order[i], before = rank[prev[v]] < i, after = rank[next[v]] < i;
        if (!before && !after) {
          if (side(prev[v], v, next[v]) > 0) edges.splice(find(v), 0, v);                                                      // a first corner
          else { const e = left(v); if (e >= 0) { cuts.push(v, helper[e]); helper[e] = v; } edges.splice(find(v), 0, v); }      // the area parts here
          helper[v] = v;
        } else if (before && after) {
          const pos = place(v), old = prev[v]; if (bad) break; join(v, old); edges.splice(pos, 1);
          if (side(prev[v], v, next[v]) <= 0) { merge[v] = 1; const e = left(v); join(v, e); if (e >= 0) helper[e] = v; }       // two parts meet here
        } else if (before) { const pos = place(v); if (bad) break; join(v, prev[v]); edges[pos] = v; helper[v] = v; }
        else { const e = left(v); join(v, e); if (e >= 0) helper[e] = v; }
      }
      if (bad || edges.length) return null;
      // round every part: at a corner with cuts the next way is the first one to the right of where we came from
      const around = new Map(), nCut = cuts.length / 2, out = [];
      const add = (v, to, way) => { if (!around.has(v)) around.set(v, [{ to: prev[v], way: -1 }, { to: next[v], way: v }]); around.get(v).push({ to, way }); };
      for (let i = 0; i < nCut; i++) { add(cuts[2 * i], cuts[2 * i + 1], n + 2 * i); add(cuts[2 * i + 1], cuts[2 * i], n + 2 * i + 1); }
      around.forEach((list, v) => { list.forEach(one => { one.x = x[one.to] - x[v]; one.y = y[one.to] - y[v]; one.low = one.y > 0 || (one.y === 0 && one.x > 0) ? 0 : 1; }); list.sort((p, q) => p.low - q.low || q.x * p.y - p.x * q.y); });
      const used = new Uint8Array(n + 2 * nCut), from = h => (h < n ? h : cuts[h - n]), to = h => (h < n ? next[h] : cuts[(h - n) ^ 1]);
      for (let h0 = 0; h0 < used.length; h0++) {
        if (used[h0]) continue;
        const face = []; let h = h0;
        while (!used[h]) { used[h] = 1; face.push(from(h)); const v = to(h), list = around.get(v); if (!list) { h = v; continue; } const u = from(h), i = list.findIndex(one => one.to === u); h = list[(i + list.length - 1) % list.length].way; if (h < 0) return null; }
        if (h !== h0 || face.length < 3) return null;
        p3dDown(face, rank, side, out);
      }
      const tri = p3dTurnEdges(X, Y, out.map(v => id[v]));
      for (let i = 0; i < tri.length; i += 3) { const a = tri[i], b = tri[i + 1], c = tri[i + 2]; if ((X[b] - X[a]) * (Y[c] - Y[a]) - (Y[b] - Y[a]) * (X[c] - X[a]) <= 0) return null; }
      return tri;
    }
    // One part without hollows from above to below, as triangles
    function p3dDown(face, rank, side, out) {
      const n = face.length; if (n === 3) { out.push(face[0], face[1], face[2]); return; }
      let top = 0, low = 0; for (let i = 1; i < n; i++) { if (rank[face[i]] < rank[face[top]]) top = i; if (rank[face[i]] > rank[face[low]]) low = i; }
      const list = [face[top]], chain = [0]; let i = (top + 1) % n, j = (top + n - 1) % n;
      while (list.length < n) {
        const one = i !== (low + 1) % n, two = j !== low;       // the left side down to the lowest corner, the right side to just above it
        if (one && (!two || rank[face[i]] < rank[face[j]])) { list.push(face[i]); chain.push(0); i = (i + 1) % n; } else if (two) { list.push(face[j]); chain.push(1); j = (j + n - 1) % n; } else break;
      }
      const put = (p, q, v, right) => { if (right) out.push(q, p, v); else out.push(p, q, v); };
      let stack = [0, 1];
      for (let m = 2; m < n; m++) {
        const v = list[m], last = stack[stack.length - 1];
        if (m === n - 1 || chain[m] !== chain[last]) { for (let s = 1; s < stack.length; s++) put(list[stack[s - 1]], list[stack[s]], v, chain[last]); stack = [last, m]; }
        else {
          let near = stack.pop();
          while (stack.length) { const turn = side(list[stack[stack.length - 1]], list[near], v); if (chain[m] ? turn >= 0 : turn <= 0) break; const far = stack.pop(); put(list[far], list[near], v, chain[m]); near = far; }
          stack.push(near, m);
        }
      }
    }
    // Turns the edge between two triangles over when that makes the smallest corners larger (the rule of Delaunay), until nothing changes
    function p3dTurnEdges(X, Y, tri) {
      const nT = tri.length / 3, V = X.length, near = new Int32Array(tri.length).fill(-1), seen = new Map();
      for (let e = 0; e < tri.length; e++) {        // edge e lies across from corner e
        const t = e - e % 3, a = tri[t + (e + 1) % 3], b = tri[t + (e + 2) % 3], back = b * V + a, o = seen.get(back);
        if (o === undefined) seen.set(a * V + b, e); else { near[e] = o; near[o] = e; seen.delete(back); }
      }
      const todo = []; for (let e = 0; e < tri.length; e++) if (near[e] > e) todo.push(e);
      const side = (i, j, m) => (X[j] - X[i]) * (Y[m] - Y[i]) - (Y[j] - Y[i]) * (X[m] - X[i]), dot = (i, j, m) => (X[j] - X[i]) * (X[m] - X[i]) + (Y[j] - Y[i]) * (Y[m] - Y[i]);
      const link = (e, o) => { near[e] = o; if (o >= 0) near[o] = e; };
      for (let left = 40 * nT + 100; todo.length && left > 0; left--) {
        const e = todo.pop(), o = near[e]; if (o < 0) continue;
        const t = e - e % 3, u = o - o % 3, e1 = t + (e + 1) % 3, e2 = t + (e + 2) % 3, o1 = u + (o + 1) % 3, o2 = u + (o + 2) % 3, a = tri[e], b = tri[e1], c = tri[e2], d = tri[o];
        const one = dot(a, b, c) * side(d, c, b), two = dot(d, c, b) * side(a, b, c); if (one + two >= -1e-9 * (Math.abs(one) + Math.abs(two)) || one + two === 0) continue;
        if (side(a, b, d) <= 0 || side(a, d, c) <= 0) continue;
        // a b c and d c b become a b d and a d c
        const ab = near[e2], ca = near[e1], bd = near[o1], dc = near[o2];
        tri[t] = a; tri[t + 1] = b; tri[t + 2] = d; tri[u] = a; tri[u + 1] = d; tri[u + 2] = c;
        link(t, bd); link(t + 2, ab); link(u, dc); link(u + 1, ca); link(t + 1, u + 2);
        todo.push(t, t + 2, u, u + 1);
      }
      return tri;
    }

    /**
     * p3dSolid(flat, high, floor) -> { pts: [x, y, z ...] in thousandths of a mm, tri: [a, b, c ...] }, or null when it is not closed
     * high: the height of the top of each class in mm; a class that is not above the floor is no part of the body.
     */
    function p3dSolid(flat, high, floor) {
      const { X, Y, loops } = flat, z = high.map(v => Math.round(v * P3D_UNIT)), low = Math.round(floor * P3D_UNIT), pts = [], tri = [], rows = new Map(), full = c => z[c] > low;
      const at = (v, h) => { let row = rows.get(h); if (!row) { row = new Int32Array(X.length).fill(-1); rows.set(h, row); } if (row[v] < 0) { row[v] = pts.length / 3; pts.push(X[v], Y[v], h); } return row[v]; };
      const cap = (rings, h, down) => { if (!rings.length) return true; const made = p3dFill(X, Y, rings); if (!made) return false; for (let i = 0; i < made.length; i += 3) tri.push(at(made[i], h), at(made[i + (down ? 2 : 1)], h), at(made[i + (down ? 1 : 2)], h)); return true; };
      const back = loops.map(lp => lp.ids.slice().reverse());
      for (let c = 1; c < z.length; c++) if (full(c) && !cap(loops.flatMap((lp, i) => (lp.a === c ? [lp.ids] : lp.b === c ? [back[i]] : [])), z[c], false)) return null;
      if (!cap(loops.flatMap((lp, i) => (full(lp.a) === full(lp.b) ? [] : [full(lp.a) ? lp.ids : back[i]])), low, true)) return null;
      loops.forEach((lp, i) => {
        const one = full(lp.a) ? z[lp.a] : low, two = full(lp.b) ? z[lp.b] : low; if (one === two) return;
        const ids = one > two ? lp.ids : back[i], up = Math.max(one, two), down = Math.min(one, two);
        ids.forEach((v, j) => { const w = ids[(j + 1) % ids.length], p = at(v, down), q = at(w, down), r = at(w, up), s = at(v, up); tri.push(p, q, r, p, r, s); });
      });
      return p3dClosed(pts, tri) ? { pts, tri } : null;
    }
    // Is every edge used once each way, does every triangle have an area, and is the inside inside?
    function p3dClosed(pts, tri) {
      const V = pts.length / 3, open = new Set(); let volume = 0; if (!tri.length) return false;
      for (let i = 0; i < tri.length; i += 3) {
        const a = tri[i], b = tri[i + 1], c = tri[i + 2]; if (a === b || b === c || a === c) return false;
        for (const [p, q] of [[a, b], [b, c], [c, a]]) { const key = p * V + q, back = q * V + p; if (open.has(key)) return false; if (open.has(back)) open.delete(back); else open.add(key); }
        const ux = pts[3 * b] - pts[3 * a], uy = pts[3 * b + 1] - pts[3 * a + 1], uz = pts[3 * b + 2] - pts[3 * a + 2], vx = pts[3 * c] - pts[3 * a], vy = pts[3 * c + 1] - pts[3 * a + 1], vz = pts[3 * c + 2] - pts[3 * a + 2], nz = ux * vy - uy * vx;
        if (uz === 0 && vz === 0 && nz === 0) return false;
        volume += nz * (pts[3 * a + 2] + pts[3 * b + 2] + pts[3 * c + 2]);
      }
      return open.size === 0 && volume > 0;
    }
    // Turned over for printing face down, or as a mirror image for a stamp
    function p3dLay(mesh, data, lie) {
      if (lie !== 'down' && lie !== 'mirror') return mesh;
      const W = Math.round(data.W * P3D_UNIT), T = Math.round(data.tall * P3D_UNIT), pts = mesh.pts.map((v, i) => (i % 3 === 0 ? W - v : i % 3 === 2 && lie === 'down' ? T - v : v)), tri = mesh.tri.slice();
      if (lie === 'mirror') for (let i = 0; i < tri.length; i += 3) { const keep = tri[i + 1]; tri[i + 1] = tri[i + 2]; tri[i + 2] = keep; }
      return { pts, tri };
    }
    // The bodies to save: [{ name, col, mesh }]. One for STL; for 3MF with coloured pieces the plate with its lines, and one for each colour
    function p3dBodies(data, P, apart) {
      const fail = mesh => { if (!mesh) throw new Error(I18N.T('This drawing did not give a closed body. A slightly different size or line width often helps.')); return p3dLay(mesh, data, P.lie); };
      if (!apart || data.kind !== 'colours') return [{ name: I18N.T(P3D_NAMES[data.kind]), col: data.kind === 'colours' ? data.cols[1] : P3D_BODY, mesh: fail(p3dSolid(data.flat, data.high, 0)) }];
      const list = [{ name: I18N.T('Plate with raised lines'), col: data.cols[1], mesh: fail(p3dSolid(data.flat, data.high.map((h, c) => (c > 1 ? data.base : h)), 0)) }];
      for (let c = 2; c < data.high.length; c++) if (data.areas[c] > 0) list.push({ name: I18N.T(`Filament ${list.length + 1}, pieces`) + ' ' + data.cols[c], col: data.cols[c], mesh: fail(p3dSolid(data.flat, data.high.map((h, i) => (i === c ? h : 0)), data.base)) });
      return list;
    }

    /* ======================== 3. The files ======================== */

    // STL as bytes: 80 for the heading, the number of triangles, and 50 for each
    function p3dSTL(mesh) {
      const { pts, tri } = mesh, n = tri.length / 3, buf = new ArrayBuffer(84 + 50 * n), view = new DataView(buf), { head } = P3D_FILES;
      for (let i = 0; i < head.length; i++) view.setUint8(i, head.charCodeAt(i));
      view.setUint32(80, n, true);
      for (let t = 0, at = 84; t < n; t++, at += 50) {
        const c = [0, 1, 2].map(j => { const v = 3 * tri[3 * t + j]; return [pts[v] / P3D_UNIT, pts[v + 1] / P3D_UNIT, pts[v + 2] / P3D_UNIT]; }), u = c[1].map((v, i) => v - c[0][i]), w = c[2].map((v, i) => v - c[0][i]);
        const norm = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], len = Math.hypot(...norm) || 1;
        [norm.map(v => v / len), ...c].forEach((row, j) => row.forEach((v, i) => view.setFloat32(at + 12 * j + 4 * i, v, true)));
      }
      return new Uint8Array(buf);
    }

    let p3dCrcTable = null;
    function p3dCrc(bytes) {
      if (!p3dCrcTable) p3dCrcTable = Uint32Array.from({ length: 256 }, (_, i) => { let c = i; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
      let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = p3dCrcTable[(c ^ bytes[i]) & 255] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    }
    async function p3dPress(bytes) {
      if (typeof CompressionStream === 'undefined') return null;
      try { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch (err) { return null; }   // an older browser: stored as it is
    }
    // A ZIP of [{ name, text }], made smaller where the browser can do that. The date is always the same: nothing about the maker goes in
    async function p3dZip(list) {
      const enc = new TextEncoder(), parts = [], heads = []; let at = 0;
      for (const file of list) {
        const name = enc.encode(file.name), raw = enc.encode(file.text), small = await p3dPress(raw), data = small && small.length < raw.length ? small : raw, crc = p3dCrc(raw);
        const fields = (view, from) => { [[0, 20], [2, 0], [4, data === raw ? 0 : 8], [6, 0], [8, 0x21]].forEach(([off, v]) => view.setUint16(from + off, v, true)); view.setUint32(from + 10, crc, true); view.setUint32(from + 14, data.length, true); view.setUint32(from + 18, raw.length, true); view.setUint16(from + 22, name.length, true); };
        const one = new Uint8Array(30 + name.length), v1 = new DataView(one.buffer); v1.setUint32(0, 0x04034b50, true); fields(v1, 4); one.set(name, 30);
        const two = new Uint8Array(46 + name.length), v2 = new DataView(two.buffer); v2.setUint32(0, 0x02014b50, true); v2.setUint16(4, 20, true); fields(v2, 6); v2.setUint32(42, at, true); two.set(name, 46);
        parts.push(one, data); heads.push(two); at += one.length + data.length;
      }
      const size = heads.reduce((sum, one) => sum + one.length, 0), end = new Uint8Array(22), v3 = new DataView(end.buffer);
      v3.setUint32(0, 0x06054b50, true); v3.setUint16(8, list.length, true); v3.setUint16(10, list.length, true); v3.setUint32(12, size, true); v3.setUint32(16, at, true);
      const all = [...parts, ...heads, end], out = new Uint8Array(all.reduce((sum, one) => sum + one.length, 0)); let pos = 0; all.forEach(one => { out.set(one, pos); pos += one.length; }); return out;
    }
    // The model file of a 3MF: several bodies are the parts of one object
    function p3dModel(bodies, title) {
      const mm = v => String(v / P3D_UNIT), out = ['<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n'];
      out.push(`<metadata name="Title">${escapeXML(title)}</metadata>\n<metadata name="Application">Guy's Atelier</metadata>\n<resources>\n<basematerials id="1">\n${bodies.map(one => `<base name="${escapeXML(one.name)}" displaycolor="${one.col.toUpperCase()}"/>`).join('\n')}\n</basematerials>\n`);
      bodies.forEach((one, i) => {
        const { pts, tri } = one.mesh, rows = [];
        for (let v = 0; v < pts.length; v += 3) rows.push(`<vertex x="${mm(pts[v])}" y="${mm(pts[v + 1])}" z="${mm(pts[v + 2])}"/>`);
        out.push(`<object id="${i + 2}" type="model" name="${escapeXML(one.name)}" pid="1" pindex="${i}">\n<mesh>\n<vertices>\n${rows.join('\n')}\n</vertices>\n<triangles>\n`); rows.length = 0;
        for (let t = 0; t < tri.length; t += 3) rows.push(`<triangle v1="${tri[t]}" v2="${tri[t + 1]}" v3="${tri[t + 2]}"/>`);
        out.push(rows.join('\n'), '\n</triangles>\n</mesh>\n</object>\n');
      });
      const top = bodies.length > 1 ? bodies.length + 2 : 2;
      if (bodies.length > 1) out.push(`<object id="${top}" type="model" name="${escapeXML(title)}">\n<components>\n${bodies.map((_, i) => `<component objectid="${i + 2}"/>`).join('\n')}\n</components>\n</object>\n`);
      out.push(`</resources>\n<build>\n<item objectid="${top}"/>\n</build>\n</model>\n`); return out.join('');
    }
    // Which filament each part gets. This file is not in the 3MF standard: Bambu Studio and OrcaSlicer read it (without it they print every
    // part with filament 1), other programs pass over it. The numbers of the parts are those of p3dModel.
    const p3dReels = (bodies, title) => `<?xml version="1.0" encoding="UTF-8"?>\n<config>\n<object id="${bodies.length + 2}">\n<metadata key="name" value="${escapeXML(title)}"/>\n<metadata key="extruder" value="1"/>\n${bodies.map((one, i) => `<part id="${i + 2}" subtype="normal_part">\n<metadata key="name" value="${escapeXML(one.name)}"/>\n<metadata key="extruder" value="${i + 1}"/>\n</part>`).join('\n')}\n</object>\n</config>\n`;
    const p3d3MF = (bodies, title) => p3dZip([
      { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>' + (bodies.length > 1 ? '<Default Extension="config" ContentType="application/xml"/>' : '') + '</Types>' },
      { name: P3D_FILES.rels, text: '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel" Target="/3D/3dmodel.model"/></Relationships>' },
      { name: P3D_FILES.model, text: p3dModel(bodies, title) }
    ].concat(bodies.length > 1 ? [{ name: P3D_FILES.parts, text: p3dReels(bodies, title) }] : []));
    // The flat shapes in true size, as the drawing lies: the whole plate, and on it what stands higher. Each piece is a path of its own
    function p3dSVG(data, title) {
      const { X, Y, loops } = data.flat, W = data.W, H = data.H, num = v => String(+v.toFixed(3)), trace = ids => 'M' + ids.map(v => num(X[v] / P3D_UNIT) + ' ' + num(H - Y[v] / P3D_UNIT)).join('L') + 'Z';
      const path = rings => `<path fill-rule="evenodd" d="${rings.map(trace).join('')}"/>`, group = (id, col, z0, z1, paths) => (paths.length ? `<g id="${id}" fill="${col}" stroke="none" data-from-mm="${num(z0)}" data-to-mm="${num(z1)}">\n${paths.join('\n')}\n</g>\n` : ''), of = c => loops.filter(lp => lp.a === c || lp.b === c).map(lp => lp.ids);
      const outline = loops.filter(lp => lp.b === 0).map(lp => lp.ids); let body = '';
      if (data.kind === 'open') body = group('bars', '#5a4a36', 0, data.high[1], [path(of(1))]);
      else {
        body = group('plate', '#e4d3ac', 0, data.base, [path(outline)]);
        if (data.kind !== 'tiles') body += group('lines', data.kind === 'colours' ? data.cols[1] : '#5a4a36', data.base, data.high[1], [path(of(1))]);
        for (let c = 2; c < data.high.length; c++) if (data.high[c] > data.base) body += group(data.kind === 'colours' ? 'pieces-' + data.cols[c].slice(1) : 'pieces', data.kind === 'colours' ? data.cols[c] : '#b98a54', data.base, data.high[c], p3dNested(data.flat, c).map(path));
      }
      return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${num(W)}mm" height="${num(H)}mm" viewBox="0 0 ${num(W)} ${num(H)}">\n<title>${escapeXML(title)}</title>\n${body}</svg>\n`;
    }
    // The pieces of a class, each with its own holes: [[outline, hole, hole ...] ...]
    function p3dNested(flat, c) {
      const { X, Y } = flat, ofs = flat.loops.filter(lp => lp.a === c), pts = lp => lp.ids.map(v => [X[v], Y[v]]), out = [];
      const all = ofs.map(lp => ({ ids: lp.ids, area: p3dArea(flat, lp.ids), pts: pts(lp) })), big = all.filter(one => one.area > 0).sort((one, two) => one.area - two.area); big.forEach(one => { one.box = mkBox([one.pts]); one.list = [one.ids]; out.push(one.list); });
      all.filter(one => one.area < 0).forEach(hole => { const [x, y] = hole.pts[0], home = big.find(one => one.area > -hole.area && x >= one.box.x0 && x <= one.box.x1 && y >= one.box.y0 && y <= one.box.y1 && mkWind([one.pts], x, y)); if (home) home.list.push(hole.ids); });
      return out;
    }

    /* ======================== 4. The preview ======================== */
    // The body as a picture. turn: degrees round the upright axis; lift: how high the eye stands (90 = straight from above). { w, h, paint } in mm
    function p3dView(data, turn, lift, mirror) {
      const { X, Y, loops } = data.flat, co = Math.cos(turn * DEG), si = Math.sin(turn * DEG), se = Math.sin(lift * DEG), ce = Math.cos(lift * DEG), cx = data.W / 2, cy = data.H / 2, flip = mirror ? -1 : 1, { high } = data;
      const px = v => { const x = (X[v] / P3D_UNIT - cx) * flip, y = Y[v] / P3D_UNIT - cy; return x * co - y * si; }, py = (v, h) => { const x = (X[v] / P3D_UNIT - cx) * flip, y = Y[v] / P3D_UNIT - cy; return -(x * si + y * co) * se - h * ce; };
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; loops.forEach(lp => { if (lp.b === 0) lp.ids.forEach(v => { const x = px(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, py(v, data.tall)); y1 = Math.max(y1, py(v, 0)); }); });
      const shade = (col, k) => { const c = parseColour(col), to = k > 1 ? 255 : 0, f = Math.abs(k - 1), mix = v => Math.round(v + (to - v) * f); return `rgb(${mix(c.r)},${mix(c.g)},${mix(c.b)})`; };
      return { w: x1 - x0, h: y1 - y0, paint(c, scale) {
        c.translate(-x0, -y0);
        const trace = (list, h, dx, dy) => { c.beginPath(); list.forEach(lp => { lp.ids.forEach((v, i) => { const x = px(v) + dx, y = py(v, h) + dy; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); }); };
        const of = one => loops.filter(lp => lp.a === one || lp.b === one), classes = high.map((_, i) => i).filter(i => i > 0 && high[i] > 0 && data.areas[i] > 0).sort((i, j) => high[i] - high[j]);
        const levels = [0, ...new Set(classes.map(i => high[i]))], top = levels[levels.length - 1], own = data.kind === 'colours', sx = 0.62, sy = 0.5 * se + 0.12;
        // from the bed upwards, level by level: the walls up to it, then the flat areas at this height. So what is nearer always comes later
        levels.forEach((level, at) => {
          if (!at) return;
          if (ce > 0.02) {
            const bins = new Map(), under = levels[at - 1];
            loops.forEach(lp => {
              const one = high[lp.a], two = high[lp.b]; if (Math.max(one, two) < level - 1e-6 || Math.min(one, two) > under + 1e-6) return;
              const sign = (one > two ? 1 : -1) * flip, col = own && level > data.base + 1e-6 && under >= data.base - 1e-6 ? data.cols[one > two ? lp.a : lp.b] : data.cols[1];
              lp.ids.forEach((v, i) => {
                const w = lp.ids[(i + 1) % lp.ids.length], ax = px(v), bx = px(w), ay = py(v, 0), by = py(w, 0), dx = (bx - ax) * sign; if (dx <= 1e-9) return;      // it faces away
                const slope = (by - ay) * sign / se / Math.hypot(dx, (by - ay) / se), key = col + '|' + Math.round((0.62 + 0.16 * slope) * 20) / 20; if (!bins.has(key)) bins.set(key, []); bins.get(key).push(...(ax < bx ? [ax, ay, bx, by] : [bx, by, ax, ay]));     // all one way round: walls that overlap must not cancel out
              });
            });
            const z0 = under * ce, z1 = level * ce;
            bins.forEach((list, key) => { const [col, k] = key.split('|'); c.beginPath(); for (let i = 0; i < list.length; i += 4) { c.moveTo(list[i], list[i + 1] - z0); c.lineTo(list[i + 2], list[i + 3] - z0); c.lineTo(list[i + 2], list[i + 3] - z1); c.lineTo(list[i], list[i + 1] - z1); c.closePath(); } c.fillStyle = c.strokeStyle = shade(col, +k); c.lineWidth = 0.6 / scale; c.fill('nonzero'); c.stroke(); });
          }
          classes.forEach(i => {
            if (high[i] !== level) return;
            trace(of(i), level, 0, 0);
            if (level < top) {
              c.fillStyle = shade(own ? data.cols[i] : data.cols[1], own ? 0.94 : 0.8); c.fill('evenodd');
              // the shadow of what stands higher
              c.save(); c.clip('evenodd'); classes.forEach(j => { if (high[j] <= level) return; const far = high[j] - level; trace(of(j), level, far * sx, far * sy); c.fillStyle = 'rgba(20, 10, 0, 0.3)'; c.fill('evenodd'); }); c.restore(); return;
            }
            const rgb = parseColour(data.cols[i]); c.fillStyle = shade(data.cols[i], 1.06); c.fill('evenodd'); c.lineWidth = 0.7 / scale; c.strokeStyle = shade(data.cols[i], rgb.r + rgb.g < 200 ? 1.35 : 0.55); c.stroke();
          });
        });
      } };
    }

    /* ======================== 5. The tab ======================== */
    const P3D_NAMES = { lines: 'Lines raised on a plate', tiles: 'Pieces raised like tiles', colours: 'Coloured pieces between raised lines', open: 'Open screen, without a plate' };
    const P3D_SETTINGS = (unit, more) => [
      { k: 'kind', label: 'What stands up', t: 'sel', def: 'lines', opts: Object.entries(P3D_NAMES), tip: 'Raised lines work for every drawing. The other three need lines that shut in pieces. Coloured pieces are for printers with several colours.' },
      ...lpSizeFields(unit, { mm: true, cm: 10, max: 60, tip: 'How wide the finished print is, over everything. The other side follows from the drawing.' }).map(one => (one.k === 'wcm' ? Object.assign(one, { min: 2, step: 0.1 }) : one.k === 'win' ? Object.assign(one, { min: 1, step: 0.05 }) : one)),
      { k: 'line', label: 'Width of the lines (mm)', t: 'range', def: 1.6, min: 0.4, max: 12, step: 0.1, tip: 'How wide the raised lines, the grooves or the bars are. A usual nozzle lays about 0.4 mm at a time.' },
      { k: 'plate', label: 'Thickness of the plate (mm)', t: 'range', def: 2, min: 0.4, max: 20, step: 0.2, on: P => P.kind !== 'open', tip: 'How thick the plate under the lines or pieces is.' },
      { k: 'thick', label: 'Thickness of the screen (mm)', t: 'range', def: 3, min: 0.6, max: 30, step: 0.2, on: P => P.kind === 'open', tip: 'How thick the bars are, from the bed upwards.' },
      { k: 'rise', label: 'Height above the plate (mm)', t: 'range', def: 1.2, min: 0.2, max: 20, step: 0.1, on: P => P.kind !== 'open', tip: 'How far the lines stand up from the plate, or the pieces when they are raised like tiles.' },
      { k: 'fill', label: 'Height of the coloured pieces (mm)', t: 'range', def: 0.8, min: 0.2, max: 20, step: 0.1, on: P => P.kind === 'colours', tip: 'How thick the coloured pieces on the plate are. Made as high as the lines, the top becomes flat.' },
      { k: 'edge', label: 'Outer shape', t: 'sel', def: 'own', opts: [['own', 'As the drawing ends'], ['rect', 'A rectangle round it'], ['round', 'A circle round it']], tip: 'The outline of the print. A drawing that does not hold together by itself gets a circle or a rectangle.' },
      { k: 'rim', label: 'Width of the outer frame (mm)', t: 'range', def: 3, min: 0, max: 40, step: 0.5, tip: 'The edge round the whole print. It is never narrower than the lines; round tiles it may be 0.' },
      { k: 'view', label: 'Preview shows', t: 'sel', def: 'slant', opts: [['slant', 'The print at an angle'], ['top', 'The print from above']], tip: 'Drag the picture sideways or up and down to turn it. This changes nothing in the files.' },
      ...(more ? [lpMoreField({ adv: true })] : []),
      { k: 'room', label: 'Space to the outer frame (mm)', t: 'range', def: 0, min: 0, max: 60, step: 0.5, adv: true, on: P => P.edge !== 'own', tip: 'How far the frame stays away from the drawing where they come closest.' },
      { k: 'least', label: 'Smallest space that stays open (mm)', t: 'range', def: 0.4, min: 0, max: 6, step: 0.1, adv: true, tip: 'Spaces between the lines that are narrower than this are filled, narrow corners too. For tiles: narrower pieces are left out.' },
      { k: 'round', label: 'Round the corners (mm)', t: 'range', def: 0, min: 0, max: 8, step: 0.1, adv: true, tip: 'Rounds the corners of the spaces between the lines. Spaces too small for the rounding disappear.' },
      { k: 'ink', label: 'Raise solid dark shapes too', t: 'bool', def: true, adv: true, on: P => P.kind === 'lines', tip: 'Dots, letters and other shapes that are filled with the colour of the ink stand up together with the lines.' },
      { k: 'reels', label: 'Filaments at most', t: 'range', def: 8, min: 2, max: 16, step: 1, adv: true, on: P => P.kind === 'colours', tip: 'How many filaments your printer can hold. The plate with its lines takes one, each colour of the pieces another. The colours that look most alike become one.' },
      { k: 'ties', label: 'Bars for each loose part', t: 'range', def: 4, min: 2, max: 12, step: 1, adv: true, on: P => P.kind === 'open', tip: 'A part that touches nothing would fall out. It gets at least this many bars to what is round it.' },
      { k: 'hole', label: 'Hole for hanging (mm, 0 = none)', t: 'range', def: 0, min: 0, max: 12, step: 0.5, adv: true, tip: 'A round hole at the top. When the frame is too narrow for it, a small round tab is added.' },
      { k: 'lie', label: 'How it lies on the printer', t: 'sel', def: 'base', opts: [['base', 'Base down, as you see it'], ['down', 'Turned over, face down'], ['mirror', 'Mirror image, for a stamp']], adv: true, tip: 'Face down gives flat work a smooth face. A mirror image is right for stamps and cookie presses. The SVG always stays as the drawing.' },
      { k: 'turn', label: 'Turn the preview (°)', t: 'range', def: -20, min: -180, max: 180, step: 5, adv: true, on: P => P.view !== 'top', tip: 'Turns the picture of the print, the same as dragging it. This changes nothing in the files.' }
    ];
    function p3dWords(data, P) {
      const num = v => I18N.num(+v.toFixed(1)), cm3 = data.volume / 1000, say = [`Finished size: ${lpSizeWords(data.W, data.H, P.unit)}`, `Height: ${num(data.tall)} mm`], warn = text => say.push({ text, kind: 'warn' }), body = data.high[1] - data.base;
      say.push(`Volume: ${num(cm3)} cm³. In PLA that is at most about ${num(cm3 * P3D_PLA)} g; printed partly hollow it is less.`);
      if (data.kind === 'colours') { say.push(`Filaments needed: ${data.tones + 1}. One is for the plate with its lines, the others for the colours of the pieces.`); say.push('In Bambu Studio and OrcaSlicer the 3MF gives each colour its own filament number. The STL is one body without colours.'); if (data.bare) say.push('The pieces have no colours in this drawing, so they all get the same one.'); }
      if (data.kind === 'lines' || data.kind === 'tiles') say.push(`For a second colour, let the printer pause at a height of ${num(data.base)} mm and change the filament.`);
      if (data.alone) say.push(data.alone === 'round' ? 'By itself this drawing does not hold together as one piece, so a circle was put round it.' : 'By itself this drawing does not hold together as one piece, so a rectangle was put round it.');
      if (data.ties) say.push(`Bars added so that no part falls out: ${data.ties}`);
      if (data.small) say.push(data.kind === 'tiles' ? `Pieces too small to print, left out: ${data.small}` : `Spaces too narrow to stay open, now filled: ${data.small}`);
      if (data.pieces && data.small > data.pieces) warn('Much of this drawing closes up at this size. Make the print larger or the lines narrower.');
      if (!data.pieces && data.kind !== 'lines') warn(data.kind === 'open' ? 'With bars this wide no hole is left. Make the piece larger or the bars narrower.' : 'With lines this wide no piece is left between them. Make the print larger or the lines narrower.');
      if (data.kind === 'lines' && !data.pieces) warn('With lines this wide no space is left between them. Make the print larger or the lines narrower.');
      if (data.line < 0.8) warn('Lines under about 0.8 mm are hard to print: that is two passes of a usual 0.4 mm nozzle.');
      if (data.W > P3D_BED || data.H > P3D_BED) warn(`This is larger than the bed of many printers (about ${P3D_BED} mm). Look up the size of yours.`);
      if (data.kind !== 'open' && data.base < 1) warn('A plate under 1 mm bends easily and may come loose from the bed.');
      if (data.kind === 'open' && data.high[1] < 1.6) warn('A screen under about 1.6 mm breaks easily.');
      if (data.kind === 'colours' && Math.abs(P.fill - P.rise) < 1e-6) say.push('The pieces are as high as the lines: the top is flat, and only the 3MF shows the pattern.');
      if (P.lie === 'down' && Math.max(...data.high.slice(1).filter((_, i) => data.areas[i + 1] > 0)) - Math.min(...data.high.slice(1).filter((_, i) => data.areas[i + 1] > 0)) > 1e-6 && data.kind !== 'open') warn('Face down, the lower parts hang over nothing and need supports. It works best when everything is equally high.');
      if (P.lie === 'mirror') say.push('The files hold the mirror image: what you press with it comes out as in the drawing.');
      if (data.loose) warn(`Holes with a loose part inside that would still fall out: ${data.loose}`);
      if (data.parts > 1) warn(`The print falls apart into ${data.parts} pieces. A rectangle or a circle round it holds them together.`);
      if (data.tooThick) warn('The frame is too wide for this size, so the print became wider than you asked.');
      if (body < 0.3 && data.kind !== 'open' && data.kind !== 'tiles') warn('Lines this low are only one or two layers of plastic.');
      say.push('Look at the file in your slicer before you print it.');
      return say;
    }
    makeTab({
      id: 'print3d', name: '3D print', order: 24.7,
      build(host, ctx) {
        const intro = document.createElement('p'); intro.className = 'text-xs text-amber-100/85'; intro.textContent = 'The drawing as a solid body for a 3D printer, as STL or 3MF, or its shapes as SVG for a CAD program.'; host.appendChild(intro);
        let data = null, drag = { turn: 0, lift: 0 }, held = null;
        const picture = () => { if (!data) return; const P = panel.vals, top = P.view === 'top', seen = p3dView(data, (top ? 0 : +P.turn) + drag.turn, Math.max(12, Math.min(90, (top ? 90 : 44) + drag.lift)), P.lie === 'mirror'); ctx.show(seen.w, seen.h, seen.paint, { back: 'white' }); };
        const make = () => ctx.work(() => {
          const P = panel.vals, width = lpWidth(P), cap = stgFine(ctx, +P.tiles || 1, width, 0.02);
          data = p3dMake(cap, P, width);
          if (data.tooMany || data.none) {
            ctx.setResult({ text: data.tooMany ? 'This drawing has too many lines to be taken apart. Larger tiles or fewer repeats in its settings help.' : P.kind === 'open' ? 'The lines of this drawing shut in no pieces, so they would not hold together. Choose raised lines on a plate.' : 'This could not be made from this drawing.', kind: 'warn' });
            data = null; ctx.show(1, 1, () => {}, { back: 'white' }); ctx.saves([]); return;
          }
          picture(); ctx.setResult(p3dWords(data, P));
          const name = ctx.fileName('3d'), title = I18N.T(ctx.title), made = data;
          ctx.saves([
            { label: 'Save STL', title: 'One closed body in millimetres, for every slicer', run: () => ctx.work(() => { triggerBlobDownload(new Blob([p3dSTL(p3dBodies(made, panel.vals, false)[0].mesh)], { type: P3D_FILES.stl }), name + '.stl'); showToast('Saved the body as STL.'); }) },
            { label: 'Save 3MF', title: 'In millimetres, with colours; coloured pieces are parts of their own', run: () => ctx.work(async () => { triggerBlobDownload(new Blob([await p3d3MF(p3dBodies(made, panel.vals, true), title)], { type: P3D_FILES.mf }), name + '.3mf'); showToast('Saved the body as 3MF.'); }) },
            { label: 'Save SVG', title: 'The flat shapes in true size, one group for each height, to give them a height in a CAD program', run() { triggerBlobDownload(new Blob([p3dSVG(made, title)], { type: 'image/svg+xml' }), name + '.svg'); showToast('Saved the flat shapes as SVG.'); } }
          ]);
        });
        const panel = lpPanel(ctx, host, 'print3d', unit => P3D_SETTINGS(unit, lpMore()), keys => {
          if (keys.includes('view') || keys.includes('turn')) drag = { turn: 0, lift: 0 };
          if (data && keys.every(key => key === 'view' || key === 'turn')) { picture(); return; }
          if (data && keys.every(key => key === 'lie')) { picture(); ctx.setResult(p3dWords(data, panel.vals)); return; }
          ctx.later(make);
        }, 'mm');
        // the picture turns when it is dragged
        const grid = host.closest('.mku-grid'), cv = grid && grid.querySelector('.mku-canvas'); let wait = 0;
        const down = e => { if (!data) return; held = { x: e.clientX, y: e.clientY, turn: drag.turn, lift: drag.lift }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* not everywhere */ } };
        const move = e => { if (!held) return; drag = { turn: held.turn + (e.clientX - held.x) * 0.5, lift: Math.max(-80, Math.min(80, held.lift + (e.clientY - held.y) * 0.4)) }; if (!wait) wait = requestAnimationFrame(() => { wait = 0; if (ctx.alive()) picture(); }); };
        const up = () => { held = null; }, on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];
        if (cv) { on.forEach(([name, fn]) => cv.addEventListener(name, fn)); cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab'; }
        make();
        return () => { if (cv) { on.forEach(([name, fn]) => cv.removeEventListener(name, fn)); cv.style.touchAction = ''; cv.style.cursor = ''; } };
      }
    });
