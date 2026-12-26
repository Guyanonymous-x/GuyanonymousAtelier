    /**
     * ============================================================================
     * V11 3D PRINT, ROUND THINGS: a flat drawing bent round to a lampshade, a vase, a ring, a bracelet, a roller, a half ball, an egg or a bowl
     *
     * The entry P3D_WAYS.round. The pieces, their forms and the bodies come from v11-ui-print3d-8pieces.js (names with fp).
     *
     * 1. What goes round     frUnit(way): a rectangle of the drawing that can be repeated without a seam: its own repeat (make-tile.js), the middle of it with its
     *                        mirror images, or the whole drawing as a panel. That a repeat holds is measured on the drawing itself: an effect may have broken it.
     *                        frBand: that rectangle so many times round and upwards, cut at the two rims, made to pieces by p3dMake. Whole thousandths of a mm:
     *                        every copy is exactly like the first, so the seam closes exactly.
     * 2. The net             frNet: one repeat as a plane net (lines cut open along one upright, pieces never cut), then its copies
     * 3. Openings            frPointed: where something would hang in the air at the upper edge of an opening, its corners are cut off with slants of 50 degrees, like a
     *                        pointed arch. frWindow: those corners become thin panes behind the lines, so the pattern stays as it was
     * 4. The plain sides     frShell: inside, floor and foot, as rings of corners joined to the two ends of the net
     * 5. The things          frRound (all that stands upright) and frDish (half ball, egg, bowl)
     * Height 0 is the level of the lines; raised pieces lie above it, sunk ones below. Seen from outside the drawing is as on screen, only on the roller it is
     * mirrored, so that it reads right in the clay.
     * ============================================================================
     */
    const FR_KINDS = [['lamp', 'Lampshade'], ['vase', 'Vase or plant pot'], ['ring', 'Finger ring'], ['cuff', 'Bracelet'], ['roller', 'Roller for clay'], ['ball', 'Half ball or egg'], ['bowl', 'Bowl']];
    const FR_LEAN = Math.tan(45 * DEG);      // nothing leans out more than this
    const frGcd = (a, b) => (b ? frGcd(b, a % b) : a);

    /* ======================== 1. What goes round ======================== */
    // A capture made plain: every line a list of points as fine as asked, a solid shape in ink also as its outline. k: how much larger it will be
    function frPlain(cap, tol, k) {
      const ink = String(state.inkColor || '').toLowerCase(), first = cap.lines.length ? cap.lines[0].col : '', inky = f => (f.a == null || f.a > 0.5) && (f.col === ink || (cap.lines.length > 0 && f.col === first));
      const lines = cap.lines.map(ln => ({ pts: p3dRing(ln, 0.5 * tol, k, 2), closed: !!ln.closed })), fills = cap.fills.map(f => { const own = inky(f), c = parseColour(f.col); if (own) [f.pts, ...(f.holes || [])].forEach(pts => lines.push({ pts, closed: true })); return { pts: f.pts, holes: f.holes || [], a: f.a, col: own ? mkHex({ r: c.r, g: c.g, b: c.b > 250 ? c.b - 3 : c.b + 3 }) : f.col }; });
      return { lines: lines.filter(ln => ln.pts.length > 1), fills, col: first || ink };
    }
    const frBox = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const frLong = lines => lines.reduce((sum, ln) => { const { pts } = ln; for (let i = ln.closed ? 0 : 1; i < pts.length; i++) { const p = pts[i ? i - 1 : pts.length - 1], q = pts[i]; sum += Math.hypot(q[0] - p[0], q[1] - p[1]); } return sum; }, 0);
    // What lies in the rectangle from (x0, y0), w wide and h high, moved so that this corner is (0, 0)
    function frCrop(plain, x0, y0, w, h) {
      const edge = frBox(x0, y0, x0 + w, y0 + h), put = p => [p[0] - x0, p[1] - y0], lines = mkCut(plain.lines, mkClip([edge])).map(ln => ({ pts: ln.pts.map(put), closed: ln.closed }));
      return { lines, fills: plain.fills.map(f => ({ pts: mkCutLoop(f.pts, edge).map(put), holes: f.holes.map(ring => mkCutLoop(ring, edge).map(put)).filter(ring => ring.length > 2), a: f.a, col: f.col })).filter(f => f.pts.length > 2) };
    }
    // way: 'own', 'mirror' or 'panel'. tol: how far a curve may be off in the drawing. -> { w, h, lines, fills, ox, oy (its corner, seen from the middle of the band), rows } or { why }
    function frUnit(way, take, V, tol, k) {
      const bands = false;
      if (way === 'own') {
        const rep = mtRepeat(), rect = rep && mtRect(rep.T1, rep.T2); if (!rect) return { why: 'none' };
        const { w, h, angle } = rect, ca = Math.cos(angle), sa = Math.sin(angle), mid = rep.origin, reach = Math.hypot(1.62 * w, 1.62 * h), need = reach + Math.hypot(mid[0], mid[1]) + 4, corners = frBox(-0.52 * w, -0.52 * h, 1.6 * w, 1.6 * h).map(p => [mid[0] + p[0] * ca - p[1] * sa, mid[1] + p[0] * sa + p[1] * ca]);
        const cap = mtField(rep, need, corners, bands, opts => take(Object.assign({ tol }, opts)), tol); if (!cap || !mtCovers(cap, corners)) return { why: 'none' };
        const turn = pts => pts.map(p => { const x = p[0] - mid[0], y = p[1] - mid[1]; return [x * ca + y * sa, -x * sa + y * ca]; }), raw = frPlain(cap, tol * k, k), plain = { lines: raw.lines.map(ln => ({ pts: turn(ln.pts), closed: ln.closed })), fills: raw.fills.map(f => Object.assign({}, f, { pts: turn(f.pts), holes: f.holes.map(turn) })), col: raw.col };
        // the cut lies a little beside the middle: there it never runs along a line of the drawing
        const ox = -0.4629 * w, oy = -0.4787 * h, unit = frCrop(plain, ox, oy, w, h), mark = one => { let x = 0, y = 0, turned = 0; const long = frLong(one.lines) || 1; one.lines.forEach(ln => ln.pts.forEach((p, i) => { const q = ln.pts[i + 1] || (ln.closed ? ln.pts[0] : null); if (!q) return; const d = Math.hypot(q[0] - p[0], q[1] - p[1]); x += d * Math.cos(TAU * (p[0] + q[0]) / 2 / w); y += d * Math.cos(TAU * (p[1] + q[1]) / 2 / h); turned += d * Math.sin(TAU * ((p[0] + q[0]) / w + (p[1] + q[1]) / h) / 2); })); return [long / (w + h), x / long, y / long, turned / long]; };
        if (!unit.lines.length) return { why: 'none' }; const one = mark(unit); for (const [i, j] of [[1, 0], [0, 1]]) if (mark(frCrop(plain, ox + i * w, oy + j * h, w, h)).some((v, n) => Math.abs(v - one[n]) > 0.004)) return { why: 'broken' };
        return Object.assign(unit, { w, h, ox, oy, col: plain.col });
      }
      const cap = take({ tileCount: 1, tol }); if (!cap || (!cap.lines.length && !cap.fills.length)) return { why: 'empty' };
      const plain = frPlain(cap, tol * k, k), all = cap.clip ? mkBox([cap.clip.pts]) : cap.box;
      if (way === 'mirror') {
        const s = 0.68 * V.fr_part / 100 * Math.min(all.w, all.h), part = frCrop(plain, (all.x0 + all.x1 - s) / 2, (all.y0 + all.y1 - s) / 2, s, s), flip = (pts, fx, fy) => pts.map(p => [fx ? 2 * s - p[0] : p[0], fy ? 2 * s - p[1] : p[1]]), lines = [], fills = []; if (!part.lines.length) return { why: 'empty' };
        for (const [fx, fy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { part.lines.forEach(ln => lines.push({ pts: flip(ln.pts, fx, fy), closed: ln.closed })); part.fills.forEach(f => fills.push(Object.assign({}, f, { pts: flip(f.pts, fx, fy), holes: f.holes.map(ring => flip(ring, fx, fy)) }))); }
        return { lines, fills, w: 2 * s, h: 2 * s, ox: -s / 2, oy: -s / 2, col: plain.col };
      }
      if (cap.clip) plain.lines.push({ pts: p3dRing({ pts: cap.clip.pts, closed: true, arc: cap.clip.circle ? Object.assign({ a0: 0, a1: TAU }, cap.clip.circle) : null }, 0.5 * tol * k, k, 2), closed: true });
      const box = mkBox(plain.lines.map(ln => ln.pts)), put = pts => pts.map(p => [p[0] - box.x0, p[1] - box.y0]); if (!(box.w > 1 && box.h > 1)) return { why: 'empty' };
      return { lines: plain.lines.map(ln => ({ pts: put(ln.pts), closed: ln.closed })).concat([{ pts: frBox(0, 0, box.w, box.h), closed: true }]), fills: plain.fills.map(f => Object.assign({}, f, { pts: put(f.pts), holes: f.holes.map(put) })), w: box.w, h: box.h, ox: -box.w / 2, oy: -box.h / 2, rows: true, col: plain.col };
    }
    // The band: o = { around, tall (mm), line, rim, space (mm between the lines, for the number of repeats), times, flip }.
    // -> { c (one repeat, whole thousandths), times, H, pieces: [{ loops, tone, col }] of one repeat, cols, line } or { none }, { tooMany }, { lost: true }
    function frBand(way, take, V, o, tol) {
      const rough = frUnit(way, take, V, MK_TOL, 1); if (rough.why) return { none: rough.why };
      const { w, h } = rough, space = 2 * w * h / Math.max(1e-6, frLong(rough.lines)), rimSide = Math.max(V.thin / 2, o.rim - o.line / 2); let side = rimSide, room = o.tall - 2 * side; if (room < 4 * o.line) return { none: 'low' };
      let times = o.times || Math.max(1, Math.min(90, Math.round(o.around * space / (o.space * w)))); const high = n => o.around / n * h / w;
      if (rough.rows) {       // panels stay whole: as many round as fill the height best
        if (!o.times) { let best = null; for (let n = 1; n <= 40; n++) { const rows = Math.floor(room / high(n) + 1e-6); if (rows < 1) continue; const size = o.around / n * space / w, miss = 1.5 * (1 - rows * high(n) / room) + 0.35 * Math.abs(Math.log(size / o.space)); if (!best || miss < best.miss) best = { miss, n }; } if (!best) return { none: 'low' }; times = best.n; } else if (high(times) > room + 1e-6) return { none: 'panels' };
      }
      const c = Math.round(o.around / times * P3D_UNIT), W = c / P3D_UNIT, k = W / w, fine = Math.max(1e-4, Math.min(MK_TOL, 0.5 * tol / k)); if (space * k < 0.5 * o.line) return { none: 'shut' };       // the lines lie closer than half their width
      const unit = frUnit(way, take, V, fine, k); if (unit.why) return { none: unit.why };
      unit.lines.forEach(ln => { if (ln.pts.length > 3) ln.pts = ln.closed ? mkThin(ln.pts.concat([ln.pts[0]]), 0.25 * tol / k).slice(0, -1) : mkThin(ln.pts, 0.25 * tol / k); });
      let count = 0; unit.lines.forEach(ln => { count += ln.pts.length; }); const tall = unit.h * k, rows = rough.rows ? Math.floor(room / tall + 1e-6) : 0; if (rows) { room = rows * tall; side = (o.tall - room) / 2; }       // what is left over makes the rims wider
      const from = rough.rows ? -rows * tall / 2 : unit.oy * k + Math.floor((-room / 2 - unit.oy * k) / tall) * tall - V.fr_shift / 100 * tall, many = rough.rows ? rows : Math.ceil((room / 2 - from) / tall) + 1, start = rough.rows ? 0 : -1;
      if (count * 3 * (many + 1) > 1.5 * MK_MAX_SEGS) return { tooMany: true };
      const left = -W, right = 2 * W, low = -room / 2, clip = mkClip([frBox(left, low, right, room / 2)]), lines = [], fills = [], sign = o.flip ? -1 : 1, ox = o.flip ? W - unit.ox * k : unit.ox * k;
      for (let j = start; j < many; j++) for (let i = -3; i <= 4; i++) {
        const dx = ox + i * W, dy = from + j * tall, x0 = o.flip ? dx - W : dx; if (x0 > right || x0 + W < left || dy > room / 2 || dy + tall < low) continue;
        const put = pts => pts.map(p => [dx + sign * p[0] * k, dy + p[1] * k]); unit.lines.forEach(ln => lines.push({ pts: put(ln.pts), closed: ln.closed })); unit.fills.forEach(f => fills.push(Object.assign({}, f, { pts: put(f.pts), holes: f.holes.map(put) })));
      }
      const edge = frBox(left, low, right, room / 2), cap = { lines: mkCut(lines, clip).concat([{ pts: edge, closed: true }]).map(ln => ({ pts: ln.pts, closed: ln.closed, kind: '', col: unit.col })), fills: fills.map(f => ({ pts: mkCutLoop(f.pts, edge), holes: f.holes.map(ring => mkCutLoop(ring, edge)).filter(ring => ring.length > 2), a: f.a, col: f.col })).filter(f => f.pts.length > 2), clip: null, box: mkBox([edge]) };
      const data = p3dMake(cap, { kind: 'colours', line: o.line, rim: side + o.line / 2, plate: 1, rise: 0, fill: 0.4, edge: 'own', room: 0, least: 0.4, round: 0, reels: V.fr_reels || 8, hole: 0, tiles: 1, ink: true }, 3 * W + 2 * side, false, { tol: Math.min(tol, 0.02), xy: V.thin, z: V.thin, all: V.thin, thin: V.thin }); if (data.tooMany || data.none) return data.tooMany ? { tooMany: true } : { none: 'empty' };
      const { flat } = data, sx = Math.round(flat.x0 * P3D_UNIT), sy = Math.round((flat.y0 + o.tall / 2) * P3D_UNIT), H = Math.round(o.tall * P3D_UNIT); let lost = 0;
      let pieces = fpPieces(data).map(pc => { const loops = pc.loops.map(ring => ring.map(p => [p[0] + sx, p[1] + sy])), box = mkBox([loops[0]]); return Object.assign(pc, { loops, box, mid: (box.x0 + box.x1) / 2 }); });
      pieces = pieces.filter(pc => { if (pc.box.w > 1.9 * c && times < 3 ? pc.box.w > 0.98 * times * c : pc.box.w > 1.9 * c) { lost += pc.area / 3; return false; } return true; });
      // each piece once: its middle in a window whose edge lies beside no middle
      const mids = pieces.map(pc => ((pc.mid % c) + c) % c).sort((one, two) => one - two); let cut = 0, gap = -1; mids.forEach((m, i) => { const next = i + 1 < mids.length ? mids[i + 1] : mids[0] + c; if (next - m > gap) { gap = next - m; cut = (m + next) / 2; } }); cut = ((cut % c) + c) % c - (cut % c > c / 2 ? c : 0); if (gap < 0) cut = 0;
      pieces = pieces.filter(pc => pc.mid >= cut && pc.mid < cut + c); if (lost > 0.02 * W * o.tall) return { lost: true }; if (!pieces.length) return { none: 'shut' };
      return { c, times, H, pieces, cols: data.cols, line: data.line, small: Math.round(data.small / 3), k, size: W };
    }

    /* ======================== 2. The net of one repeat, and its copies ======================== */
    // forms(piece) as in fpSheet. floor: whole thousandths: what lies below has only an outside
    function frNet(band, forms, tol, floor) {
      const { c, H, pieces } = band, xs = [], made = pieces.map(forms); pieces.forEach(pc => pc.loops.forEach(ring => ring.forEach(p => xs.push(((p[0] % c) + c) % c)))); xs.sort((a, b) => a - b);
      let s = 0, gap = -1; xs.forEach((x, i) => { const next = i + 1 < xs.length ? xs[i + 1] : xs[0] + c; if (next - x > gap) { gap = next - x; s = Math.floor((x + next) / 2) % c; } }); if (xs.length && gap < 4) return null;
      const X = [], Y = [], rings = [], arcs = [], base = floor || 0, spot = (x, y) => { X.push(x); Y.push(y); return X.length - 1; }, place = p => (p[0] === s + c ? p[1] - base : 2 * (H - base) + 1 - (p[1] - base));
      pieces.forEach(pc => {
        // corners where an outline crosses the cut
        pc.loops = pc.loops.map(ring => { const out = []; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; out.push(p); const lo = Math.min(p[0], q[0]), hi = Math.max(p[0], q[0]), list = []; for (let m = Math.ceil((lo - s) / c); s + m * c <= hi; m++) { const x = s + m * c; if (x > lo && x < hi) list.push([x, Math.round(p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]))]); } if (q[0] < p[0]) list.reverse(); out.push(...list); }); return out; });
        const box = mkBox(pc.loops);
        for (let m = Math.floor((box.x0 - s) / c); s + m * c < box.x1; m++) pc.loops.forEach(ring => {
          const pts = ring.map(p => [p[0] - m * c, p[1]]).reverse(), on = pts.map(p => p[0] === s || p[0] === s + c), n = pts.length, from = on.indexOf(true);
          if (from < 0) { if (pts[0][0] > s && pts[0][0] < s + c) rings.push(pts.map(p => spot(p[0], p[1]))); return; }
          let run = [pts[from]]; for (let i = 1; i <= n; i++) { const j = (from + i) % n; run.push(pts[j]); if (on[j]) { const mid = run.length > 2 ? run[1][0] : (run[0][0] + run[1][0]) / 2; if (mid > s && mid < s + c) arcs.push(run); run = [pts[j]]; } }
        });
      });
      const stops = [[0, null, [s + c, base]], [H - base, null, [s + c, H]], [H - base + 1, null, [s, H]], [2 * (H - base) + 1, null, [s, base]]]; arcs.forEach(run => { stops.push([place(run[0]), run, run[0]]); }); stops.sort((a, b) => a[0] - b[0]);
      const used = new Set(), walk = first => { const ring = []; let run = first; for (let guard = 0; guard < 2 * arcs.length + 4; guard++) { used.add(run); run.forEach(p => ring.push(spot(p[0], p[1]))); const at = place(run[run.length - 1]); let i = stops.findIndex(one => one[0] > at); for (let steps = 0; steps < 6; steps++, i++) { if (i < 0 || i >= stops.length) i = 0; if (stops[i][1]) break; ring.push(spot(...stops[i][2])); } run = stops[i][1]; if (!run) return null; if (run === first) return ring; if (used.has(run)) return null; } return null; };
      if (!arcs.length) rings.push(stops.map(one => spot(...one[2]))); for (const run of arcs) if (!used.has(run)) { const ring = walk(run); if (!ring) return null; rings.push(ring); }
      const tri = p3dFill(X, Y, rings); if (!tri) return null; const net = { X, Y, tri: Array.from(tri), lab: new Array(tri.length / 3).fill(0), Zl: X.map(() => 0), Zp: X.map(() => 0), W: c };
      if (floor) { const v = [spot(s, 0), spot(s + c, 0), spot(s + c, floor), spot(s, floor)]; v.forEach(() => { net.Zl.push(0); net.Zp.push(0); }); net.tri.push(v[0], v[1], v[2], v[0], v[2], v[3]); net.lab.push(-1, -1); }
      for (let i = 0; i < pieces.length; i++) { const own = pieces[i].loops.flat().map(p => { net.Zl.push(0); net.Zp.push(0); return spot(p[0], p[1]); }); if (!fpLay(net, pieces[i], i, own, made[i], 0, tol)) return null; }
      return net;
    }
    function frCopies(net, times) {
      const n = net.X.length, { W } = net, out = { X: [], Y: [], Zl: [], Zp: [], tri: [], lab: [], W: W * times };
      for (let i = 0; i < times; i++) { for (let v = 0; v < n; v++) { out.X.push(net.X[v] + i * W); out.Y.push(net.Y[v]); out.Zl.push(net.Zl[v]); out.Zp.push(net.Zp[v]); } net.tri.forEach(v => out.tri.push(v + i * n)); net.lab.forEach(l => out.lab.push(l)); }
      return out;
    }

    /* ======================== 3. Openings that need no supports ======================== */
    // ring: mm, to the left round, up is +y. bridge: a flat upper edge no wider than this may stay. -> the ring with slants of 50 degrees where something would hang
    function frPointed(ring, bridge) {
      let L = ring.slice(); const steep = Math.tan(48 * DEG), dir = [Math.cos(50 * DEG), -Math.sin(50 * DEG)];
      // the way from L[at] slanting down on one side, and all that lies above it cut off
      const cut = (list, at, side) => {
        const n = list.length, p = list[at], dx = side * dir[0], dy = dir[1]; let best = Infinity, edge = -1;
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (i === at || j === at) continue; const a = list[i], b = list[j], sx = b[0] - a[0], sy = b[1] - a[1], den = dx * sy - dy * sx; if (Math.abs(den) < 1e-12) continue; const h = ((a[0] - p[0]) * sy - (a[1] - p[1]) * sx) / den, u = ((a[0] - p[0]) * dy - (a[1] - p[1]) * dx) / den; if (h > 1e-6 && u >= -1e-9 && u <= 1 + 1e-9 && h < best) { best = h; edge = i; } }
        if (edge < 0) return null; const q = [p[0] + dx * best, p[1] + dy * best], out = [p];
        if (side < 0) { out.push(q); for (let i = (edge + 1) % n; i !== at; i = (i + 1) % n) out.push(list[i]); } else { for (let i = (at + 1) % n; ; i = (i + 1) % n) { out.push(list[i]); if (i === edge) break; } out.push(q); }
        return out.filter((one, i) => { const w = out[(i + 1) % out.length]; return Math.hypot(w[0] - one[0], w[1] - one[1]) > 0.004; });
      };
      for (let guard = 0; guard < 60 && L.length > 2; guard++) {
        const n = L.length, flat = i => { const a = L[i], b = L[(i + 1) % n]; return b[0] - a[0] < -1e-9 && Math.abs(b[1] - a[1]) < steep * (a[0] - b[0]); }; let done = true;
        // a tip that hangs down into the opening
        for (let i = 0; i < n && done; i++) {
          const p = L[i], a = L[(i + n - 1) % n], b = L[(i + 1) % n], turn = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]); if (turn > -1e-9 || a[1] < p[1] - 1e-9 || b[1] <= p[1] + 1e-9) continue;
          let r = 0, l = 0, high = p[1]; for (let s = 1; s < n; s++) { const y = L[(i + n - s) % n][1]; if (y < high - 1e-9) break; high = y; r = y - p[1]; } high = p[1]; for (let s = 1; s < n; s++) { const y = L[(i + s) % n][1]; if (y < high - 1e-9) break; high = y; l = y - p[1]; }
          if (Math.min(r, l) < 0.5) continue; const one = cut(L, i, -1), two = cut(L, i, 1), best = !one ? two : !two ? one : mkArea(one) > mkArea(two) ? one : two; if (!best || best.length < 3 || !(mkArea(best) < mkArea(L) - 1e-6)) continue; L = best; done = false;
        }
        if (!done) continue;
        const first = L.findIndex((_, i) => !flat(i)); if (first < 0) return [];
        for (let s = 1; s <= n && done; s++) {
          const i = (first + s) % n; if (!flat(i)) continue; let long = 1; while (flat((i + long) % n)) long++; const ids = Array.from({ length: long + 1 }, (_, j) => (i + j) % n); s += long;
          if (L[ids[0]][0] - L[ids[long]][0] <= bridge + 0.02) continue;
          const top = Math.max(...ids.map(v => L[v][1])), tops = ids.filter(v => L[v][1] > top - 0.02); let at = tops[0], list = L;
          if (tops.length > 1) { const x = (L[tops[0]][0] + L[tops[tops.length - 1]][0]) / 2, before = [...tops].reverse().find(v => L[v][0] > x + 0.004); if (before !== undefined) { list = L.slice(); list.splice(before + 1, 0, [x, top]); at = before + 1; } }
          const mark = list[at]; let got = at === ids[long] && list === L ? list : cut(list, at, -1) || list; const now = got.indexOf(mark); if (!(at === ids[0] && list === L) && now >= 0) got = cut(got, now, 1) || got;
          if (got.length < 3 || !(mkArea(got) < mkArea(L) - 1e-6)) continue; L = got; done = false;
        }
        if (done) break;
      }
      return L.length > 2 && mkArea(L) > 1.2 ? L : [];
    }

    // A piece as an opening: after = its outline as it may stay open, whole thousandths of a mm, to the left round. The rest becomes a pane with edges as in pane { stops, high }
    function frWindow(pc, after, pane) {
      const ring = pc.loops[0], n = after.length, dist = (x, y) => { let best = Infinity; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; best = Math.min(best, mkSegDist(x, y, p[0], p[1], q[0], q[1])); }); return best; };
      if (n < 3) return pane; const cuts = [], known = new Set(ring.map(p => p.join())), add = ring.map(() => []);
      after.forEach(p => { if (known.has(p.join())) return; let best = 3, at = -1; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], d = mkSegDist(p[0], p[1], a[0], a[1], b[0], b[1]); if (d < best) { best = d; at = i; } }); if (at >= 0) add[at].push(p); });
      after.forEach((p, i) => { const q = after[(i + 1) % n], long = Math.hypot(q[0] - p[0], q[1] - p[1]), parts = Math.max(1, Math.ceil(long / 700)); if (long < 8 || dist((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) < 3) return; cuts.push(Array.from({ length: parts + 1 }, (_, j) => { const x = Math.round(p[0] + (q[0] - p[0]) * j / parts), y = Math.round(p[1] + (q[1] - p[1]) * j / parts); return [x, y, dist(x, y) / P3D_UNIT]; })); });
      if (!cuts.length) return { stops: null, high: () => 0, hole: () => true };
      pc.loops = [ring.flatMap((p, i) => [p].concat(add[i].sort((a, b) => Math.hypot(a[0] - p[0], a[1] - p[1]) - Math.hypot(b[0] - p[0], b[1] - p[1]))))];
      return Object.assign({}, pane, { cuts, hole: (x, y) => mkWind([after], x, y) !== 0 });
    }

    /* ======================== 4. The plain sides ======================== */
    // ends: the open edges of the net, each a list of corners of the body to the left round (seen from above). path: [radius, height] in mm from the lower end to the upper one
    // outside: the path goes round the outside of the thing, and the edge high lies inside it
    function frShell(body, low, high, path, n, outside) {
      const { pts } = body, fill = (rings, up) => { const X = [], Y = [], ids = [], loops = rings.map(ring => ring.map(v => { X.push(pts[3 * v]); Y.push(pts[3 * v + 1]); ids.push(v); return ids.length - 1; })), tri = p3dFill(X, Y, loops); if (!tri) return false; for (let i = 0; i < tri.length; i += 3) if (up) body.add(ids[tri[i]], ids[tri[i + 1]], ids[tri[i + 2]]); else body.add(ids[tri[i]], ids[tri[i + 2]], ids[tri[i + 1]]); return true; };
      const ring = (r, z) => (r < 1e-6 ? [body.at(0, 0, z)] : Array.from({ length: n }, (_, i) => body.at(r * Math.cos(TAU * (i + 0.5) / n), r * Math.sin(TAU * (i + 0.5) / n), z))), list = path.map(p => ring(p[0], p[1]));
      for (let j = 1; j < list.length; j++) { const a = list[j - 1], b = list[j]; for (let i = 0; i < n; i++) { const i2 = (i + 1) % n; if (a.length === 1) body.add(a[0], b[i], b[i2]); else if (b.length === 1) body.add(a[i], b[0], a[i2]); else { if (outside) { body.add(a[i], b[i2], b[i]); body.add(a[i], a[i2], b[i2]); } else { body.add(a[i], b[i], b[i2]); body.add(a[i], b[i2], a[i2]); } } } }
      if (!path.length) return fill([low], false); const from = list[0], to = list[list.length - 1]; let fine = true; if (outside) return fill([from], false) && fill([to, high.slice().reverse()], true);
      if (low) fine = fill(from.length > 1 ? [low, from.slice().reverse()] : [low], false) && fine; if (high) fine = fill(to.length > 1 ? [high, to.slice().reverse()] : [high], true) && fine; return fine;
    }
    // The corners of a net at the height y, in order round, as corners of the body
    function frRow(net, y, put) { const seen = new Map(); net.X.forEach((x, v) => { if (net.Y[v] === y) seen.set(((x % net.W) + net.W) % net.W, v); }); return [...seen.keys()].sort((a, b) => a - b).map(x => put(x, y)); }
    const frSides = (r, tol) => Math.max(24, Math.ceil(Math.PI / Math.acos(Math.max(0.5, 1 - tol / Math.max(r, tol)))));

    /* ======================== 5. Everything that stands upright ======================== */
    // The form of a piece: { stops, high(distance, deep) }, never steeper than slope at its edge
    function frForm(look, pc, rise, slope, tol) {
      const last = rise / slope;
      if (look === 'pillow') { const deep = mkBiggest(pc.loops.map(ring => ring.map(p => [p[0] / P3D_UNIT, p[1] / P3D_UNIT]))).r, form = fpDome(deep, Math.min(rise, 0.75 * deep), slope, tol); return { stops: form.stops, high: form.high }; }
      if (look === 'roof') return { stops: [last], high: d => Math.min(d, last) * slope };
      if (look === 'sunk') return { stops: [last], high: d => -Math.min(d, last) * slope };
      return { stops: [last], high: d => Math.min(d, last) * slope };      // flat with slanting edges: the same with a low rise
    }
    const FR_WHY = {
      none: 'This drawing has no repeat of its own that goes round. Choose "Mirrored" or "In panels" under "How it goes round".',
      broken: 'The repeat of this drawing does not hold, perhaps because of an effect. Choose "Mirrored" or "In panels" under "How it goes round".',
      empty: 'There is nothing in this drawing to make it from.', low: 'There is no room for the drawing between the two rims. Make it higher or the rims narrower.',
      shut: 'At this size all spaces between the lines close up. Make it larger or higher, or the lines narrower.',
      panels: 'So few panels are higher than the thing itself. Take more of them round, or 0.',
      lost: 'In this drawing a piece runs all the way round, so it does not close up in this way. Choose "In panels" under "How it goes round".'
    };
    // How wide it is at each height: part of the widest place, 0 to 1 upwards
    const FR_SHAPES = {
      straight: () => 1, wide: t => 0.74 + 0.26 * t, narrow: t => 1 - 0.34 * t,
      belly: t => 0.66 + 0.34 * Math.sin(Math.PI * (0.13 + 0.72 * t)), waist: t => 1 - 0.24 * Math.sin(Math.PI * t) ** 2
    };
    // Ring sizes: inside width in mm = 11.63 + 0.8128 x the size of the USA and Canada; the European size (ISO 8653) is the way round inside in mm
    const frKey = (kind, key) => ['fr', kind, key].join('_');       // each kind has settings of its own
    const frInside = size => 11.63 + 0.8128 * size;
    function frRound(P, V, width, ctx) {
      const { kind } = V, S = key => V[frKey(kind, key)], num = key => +S(key), small = kind === 'ring' || kind === 'cuff', notes = [], warn = text => notes.push({ text, kind: 'warn' }), look = S('look'), open = look === 'open', pane = look === 'pane', thinnest = V.thin;
      const line = Math.max(num('line'), thinnest), wall = Math.max(num('wall') || 0, thinnest), rim = Math.max(num('rim'), line), H = num('tall'), relief = open ? 0 : pane ? wall - Math.max(thinnest, Math.min(num('pane'), wall - 0.2)) : num('rise'); let own = width; if (kind === 'ring' && S('size') !== 'own') own = frInside(+S('size'));
      const down = look === 'sunk' || pane ? relief : 0, up = look === 'sunk' || pane || open ? 0 : relief, shape = FR_SHAPES[S('shape')] || FR_SHAPES.straight;
      // base(t): the level of the lines. most: how fast it leans outwards at most
      const outer = small ? own / 2 + wall + down : own / 2 - up; let tallest = 0, flattest = 1, most = 0, mean = 0; for (let i = 0; i <= 200; i++) { const f = shape(i / 200); tallest = Math.max(tallest, f); flattest = Math.min(flattest, f); mean += f / 201; if (i) most = Math.max(most, (f - shape((i - 1) / 200)) * 200); }
      const R = z => outer * shape(z / H) / tallest, lean = most * outer / tallest / H, Rmean = outer * mean / tallest, Rmin = outer * flattest / tallest, slope = Math.max(0.12, Math.min(look === 'roof' ? Math.tan(38 * DEG) : 0.95, FR_LEAN - lean)), inner = z => R(z) - down - (pane || open ? wall - down : wall);
      if (lean > 0.8) return { none: 'So wide and so low it would lean out too far. Make it higher, or choose a straight form.' }; if (inner(0) < 1 || inner(H) < 1 || (kind === 'roller' && num('bore') / 2 > outer - down - Math.max(1.2, thinnest))) return { none: 'There is no room left inside. Make it wider or the wall thinner.' };
      const used = S('line') < thinnest - 1e-9, lineAt = Math.max(line, thinnest * Rmean / Rmin), ways = V.fr_way === 'auto' ? ['own', 'mirror', 'panel'] : [V.fr_way], floor = kind === 'lamp' && num('hole') > 0 ? Math.max(num('floor'), thinnest) : 0; let result = null, why = 'none', skip = 0;
      const rimAt = Math.max(rim, floor ? floor + 0.6 : 0);
      for (const way of ways) {
        for (const tol of [V.tol].concat([0.005, 0.02, 0.05].filter(one => one > V.tol * 1.01))) {
          if (tol < skip) continue;
          const band = frBand(way, ctx.capture, V, { around: TAU * Rmean, tall: H, line: lineAt, rim: rimAt, space: num('space'), times: Math.round(V.fr_times), flip: kind === 'roller' }, tol); if (band.tooMany) { why = 'many'; continue; } if (band.none || band.lost) { why = band.lost ? 'lost' : band.none; break; }
          const got = make(band, tol); if (!got) { why = 'many'; skip = 4 * tol; continue; } if (got.fail) { why = 'fail'; if (band.pieces.length > 300) break; continue; } result = got; result.way = way; if (tol > V.tol * 1.01) result.followed = tol; break;
        }
        if (result) break; if (why === 'low') break;
      }
      function make(band, tol) {
        const n = band.pieces.length; let shut = 0, filled = 0, total = 0;
        if (open) {
          band.pieces.forEach(pc => {
            pc.open = pc.loops.length === 1; if (!pc.open) { shut++; return; } if (V.fr_arch === 'own') { pc.after = pc.loops[0]; return; } const before = pc.loops[0].map(p => [p[0] / P3D_UNIT, p[1] / P3D_UNIT]), after = frPointed(before, V.fr_bridge), was = mkArea(before), now = after.length ? mkArea(after) : 0; filled += was - now; total += was; if (!after.length) { pc.open = false; return; }
            const ring = []; after.forEach(p => { const q = [Math.round(p[0] * P3D_UNIT), Math.round(p[1] * P3D_UNIT)], last = ring[ring.length - 1]; if (!last || Math.hypot(last[0] - q[0], last[1] - q[1]) > 3) ring.push(q); }); pc.after = ring;
          }); if (!band.pieces.some(pc => pc.open)) return { fail: true };
        }
        const paneLow = Math.max(thinnest, 0.45 * wall) - wall, paneForm = { stops: [-paneLow / slope], high: d => Math.max(paneLow, -d * slope) }, net0 = frNet(band, pc => (open ? (pc.open ? frWindow(pc, pc.after, paneForm) : paneForm) : frForm(pane ? 'sunk' : look, pc, relief, slope, tol)), tol, Math.round(floor * P3D_UNIT)); if (!net0) return { fail: true };
        const bend = Rmean * (Math.PI ** 2) * 0.35 / H / H / 8, far = (a, b) => { const dx = (net0.X[a] - net0.X[b]) / P3D_UNIT, dy = (net0.Y[a] - net0.Y[b]) / P3D_UNIT; return dx * dx / (8 * Rmean) + (S('shape') && S('shape') !== 'straight' ? dy * dy * bend : 0) > Math.max(tol, 0.004); }; if (!fpRefine(net0, far, FP_MOST * (open || pane ? 0.45 : 0.9) / band.times)) return null;
        const net = frCopies(net0, band.times), full = net.W, spare = small ? 0 : own / 2 - net0.Zp.reduce((far2, z, v) => Math.max(far2, R(net0.Y[v] / P3D_UNIT) + z), 0), map = (x, y, z) => { const turn = TAU * ((((Math.round(x * P3D_UNIT) % full) + full) % full) / full), r = R(y) + spare + z; return [r * Math.cos(turn), r * Math.sin(turn), y]; }, thick = pane || open;
        const top = (l, v) => (l > 0 ? net.Zp[v] : 0), low = (l, v) => (thick && l >= 0 ? -wall : null), at = z => (body => (x, y) => body.at(...map(x / P3D_UNIT, y / P3D_UNIT, z))), sides = frSides(inner(0) + 1, tol), h = band.H;
        const close = body => {
          if (thick) { if (floor) { const f = Math.round(floor * P3D_UNIT), hole = Math.min(num('hole') / 2, inner(0) - 1); frShell(body, frRow(net, 0, at(0)(body)), frRow(net, f, at(-wall)(body)), [[hole, 0], [hole, floor]], Math.max(48, frSides(hole, tol))); } return; }
          let path; const turns = kind === 'roller' ? Math.max(48, frSides(num('bore') / 2, tol)) : sides; if (kind === 'vase') { const f = Math.max(num('floor'), thinnest), steps = S('shape') === 'straight' ? 1 : Math.max(12, Math.min(120, Math.ceil(H * Math.sqrt(bend / tol)))), hole = num('drain') / 2; path = hole > 0 ? [[hole, 0], [hole, f]] : [[0, f]]; for (let i = 0; i <= steps; i++) { const z = f + (H - f) * i / steps; path.push([inner(z) + spare, z]); } } else { const r = kind === 'roller' ? num('bore') / 2 : inner(0), out = r / Math.cos(Math.PI / turns); path = [[out, 0], [out, H]]; }
          const lowRing = frRow(net, 0, at(0)(body)), highRing = frRow(net, h, at(0)(body)); if (kind === 'vase' && !(num('drain') > 0)) { frShell(body, null, highRing, path, sides); frShell(body, lowRing, null, [], sides); } else frShell(body, lowRing, highRing, path, turns);
        };
        const skin = Math.min(0.8, wall * 0.6), one = V.fr_colour === 'one' || open || pane, made = fpColours(net, Array.from({ length: band.times }, () => band.pieces).flat(), { top: (l, v) => top(l, v), low, map, close, apart: !one, base: (l, v) => Math.min(0, net.Zp[v]) - skin, name: 'Wall with its lines', col: band.cols[1] });
        const data = fpDone(made.bodies, made.whole, notes); if (data.none) return data.parts ? { fail: true } : { fail: true }; if (data.single.tri.length / 3 > 1.2 * FP_MOST) return null; return { data, band, shut, filled: total ? filled / total : 0, n };
      }
      // no opening holds: then something shut
      if (!result && open && why === 'fail') { const less = kind === 'lamp' ? 'pane' : 'sunk', got = frRound(P, Object.assign({}, V, { [frKey(kind, 'look')]: less }), width, ctx); if (!got.none && !got.tooMany) got.notes.unshift({ text: kind === 'lamp' ? 'As openwork this drawing would fall apart, so it has thin panes between its lines.' : 'As openwork this drawing would fall apart, so it has raised lines on a wall.', kind: 'warn' }); return got; }
      if (!result && V.fr_way === 'auto' && ['none', 'broken', 'lost'].includes(why)) return { none: 'This drawing does not close up round this shape, neither mirrored nor in panels. Another height or width can help, or another drawing.' };
      if (!result) return why === 'many' ? { tooMany: true } : { none: why === 'fail' ? P3S_FAIL : FR_WHY[why] || FR_WHY.none };
      const { data, band } = result; data.way = result.way; data.times = band.times; data.band = band; const add = [];
      add.push(band.times === 1 ? 'The pattern goes round once.' : `The pattern repeats ${band.times} times round, without a seam.`); if (V.fr_way === 'auto' && result.way !== 'own') add.push(result.way === 'mirror' ? 'This drawing has no repeat that goes round, so its middle was mirrored.' : 'This drawing goes round in panels, side by side.');
      if (kind === 'ring') { const size = (own - frInside(0)) / 0.8128; add.push(`Inside ${p3dMm(own)} mm: ring size ${p3dMm(Math.round(size * 4) / 4)} in Canada and the USA, ${p3dMm(Math.round(Math.PI * own))} in Europe.`); if (size < 0 || size > 16) add.push({ text: 'This is no usual size for a finger.', kind: 'warn' }); }
      if (kind === 'cuff') add.push('The bracelet is closed: the inside must fit over the hand.');
      if (kind === 'roller') add.push('The drawing is mirrored here, so that it reads right in the clay.');
      if (kind === 'vase') add.push({ text: 'Printed walls often leak: seal the inside or put a glass in it. It is not safe for food.', kind: 'warn' });
      if (kind === 'lamp') { add.push({ text: 'Only for LED lamps: printed plastic goes soft in heat.', kind: 'warn' }); if (!floor) add.push('It is open below and above, to stand round a lamp or hang from a ring.'); }
      if (result.shut) add.push('Openings with something loose in them got a thin pane, so that nothing falls out.'); if (open && V.fr_arch !== 'own' && result.filled > 0.01) add.push(`Where an upper edge would hang in the air, the corners beside it got a thin pane: ${Math.round(100 * result.filled)} % of the openings.`);
      const steep = fpSteep(data.single), all = data.single.tri.length / 3; data.steep = steep; if (open) add.push(V.fr_arch === 'own' ? { text: 'Openings as in the drawing have edges that hang in the air: print it with supports, or choose the pointed ones.', kind: 'warn' } : `Prints without supports when your printer can bridge ${p3dMm(V.fr_bridge)} mm. Not proven by a test print yet.`); else add.push(steep > 1 + 0.0005 * all ? { text: 'Some places lean out more than 45 degrees and may need supports.', kind: 'warn' } : 'Nothing leans out more than about 45 degrees: it prints upright, without supports.');
      if (kind === 'ring') add.push('Fine work: print it in resin, or with a nozzle of 0.2 mm.'); if (used) add.push({ text: `Lines made ${p3dMm(lineAt)} mm wide, your thinnest wall.`, kind: 'warn' }); if (num('wall') && num('wall') < thinnest - 1e-9) add.push({ text: `Wall made ${p3dMm(wall)} mm thick, your thinnest wall.`, kind: 'warn' });
      if (band.small > band.pieces.length) add.push({ text: 'Much of this drawing closes up at this size. Let it go round fewer times or make the lines narrower.', kind: 'warn' }); if (result.followed) add.push(`Too much detail for this precision: here curves are followed to about ${p3dMm(result.followed)} mm.`);
      data.notes.push(...add); return data;
    }

    /* ======================== 6. Half ball, egg and bowl ======================== */
    // A drawing with corners is cut to the largest circle in it; hole: part of that radius that stays empty, with a line round it
    function frDisc(cap, tol, k, hole) {
      const box = cap.clip ? mkBox([cap.clip.pts]) : cap.box, cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, half = Math.min(box.w, box.h) / 2; let far = 0; cap.lines.forEach(ln => ln.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0] - cx, p[1] - cy)); })); const square = !(cap.clip && cap.clip.circle) && far > 1.2 * half && far < 1.5 * half && Math.max(box.w, box.h) < 1.25 * 2 * half;
      if (!square && !hole) return cap; const r = square ? half : cap.clip && cap.clip.circle ? cap.clip.circle.r : far, ring = (rad, n) => Array.from({ length: n }, (_, i) => [cx + rad * Math.cos(TAU * i / n), cy + rad * Math.sin(TAU * i / n)]), round = rad => ({ pts: ring(rad, 360), closed: true, kind: 'arc', col: (cap.lines[0] || {}).col, arc: { cx, cy, r: rad, a0: 0, a1: TAU } });
      let lines = cap.lines.map(ln => Object.assign({}, ln, { pts: p3dRing(ln, 0.5 * tol, k, 2), arc: null, angs: null, kind: '' })), { fills } = cap;
      if (square) { const edge = ring(half, 360); lines = mkCut(lines, mkClip([edge])).concat([round(half)]); fills = fills.map(f => Object.assign({}, f, { pts: mkCutLoop(f.pts, edge), holes: (f.holes || []).map(one => mkCutLoop(one, edge)).filter(one => one.length > 2) })).filter(f => f.pts.length > 2); }
      if (hole) { const rim = hole * r, out = []; lines.forEach(ln => { const { pts } = ln, n = pts.length; let run = []; const end = () => { if (run.length > 1) out.push(Object.assign({}, ln, { pts: run, closed: false })); run = []; }; for (let i = 0; i < (ln.closed ? n : n - 1); i++) { const p = pts[i], q = pts[(i + 1) % n], ax = p[0] - cx, ay = p[1] - cy, dx = q[0] - p[0], dy = q[1] - p[1], A = dx * dx + dy * dy, B = ax * dx + ay * dy, C = ax * ax + ay * ay - rim * rim, D = B * B - A * C, cuts = [0]; if (A > 0 && D > 0) [(-B - Math.sqrt(D)) / A, (-B + Math.sqrt(D)) / A].forEach(h => { if (h > 1e-9 && h < 1 - 1e-9) cuts.push(h); }); cuts.push(1); for (let j = 1; j < cuts.length; j++) { const m = (cuts[j] + cuts[j - 1]) / 2, a = [p[0] + dx * cuts[j - 1], p[1] + dy * cuts[j - 1]], b = [p[0] + dx * cuts[j], p[1] + dy * cuts[j]]; if (Math.hypot(ax + dx * m, ay + dy * m) > rim) { if (!run.length) run.push(a); run.push(b); } else end(); } } end(); }); lines = out.concat([round(rim)]); if (!cap.clip && !square) lines.push(round(r)); fills = fills.map(f => ({ pts: f.pts, holes: (f.holes || []), a: f.a, col: f.col })); }
      return Object.assign({}, cap, { lines, fills, clip: square ? null : cap.clip });
    }
    function frDish(P, V, width, ctx) {
      const { kind } = V, S = key => V[frKey(kind, key)], num = key => +S(key), ball = kind === 'ball', look = S('look'), open = look === 'open', notes = [], warn = text => notes.push({ text, kind: 'warn' }), thinnest = V.thin, relief = open ? 0 : num('rise'), down = look === 'sunk' ? relief : 0, up = look === 'sunk' ? 0 : relief, slope = look === 'roof' ? Math.tan(38 * DEG) : 0.95;
      const wall = Math.max(ball ? 0 : num('wall'), thinnest), H = num('tall'), e = ball ? +S('form') : 1, half = width / 2; let R, reach, spare = 0, foot = 0, lean = 50 * DEG, bottom = 0, most = Math.PI / 2, path = null, rise = 0; const t = wall + down;
      if (ball) { R = half - up; if (R - down < 4) return { none: 'This is too small for so high a relief.' }; reach = R * Math.PI / 2 * (1 + e) / 2; }
      else {
        rise = Math.max(num('floor'), thinnest) + down; const deep = H - rise; if (!(deep > 3)) return { none: 'So low there is no room for the bowl above its floor.' };
        const outside = a => { const Rs = (a * a + deep * deep) / (2 * deep); return open ? (Rs + t) * a / Rs : Math.sqrt((Rs + t) ** 2 - (Rs - deep) ** 2); }; let lo = 1, hi = half; for (let i = 0; i < 60; i++) { const a = (lo + hi) / 2; if (outside(a) > half) hi = a; else lo = a; } const a = (lo + hi) / 2; if (a < 1.03 * deep) return { none: 'A bowl can be no deeper than half its width. Make it wider or lower.' };
        R = (a * a + deep * deep) / (2 * deep); most = Math.atan2(a, R - deep); reach = R * most; const mid = rise + R, least = 0.32 * half, tall = f => mid - (R + t) * Math.cos(f), wide = f => (R + t) * Math.sin(f), topAt = open ? most : Math.acos(Math.max(-1, (R - deep) / (R + t)));
        if (topAt <= lean) { if (open) return { none: 'Such a flat bowl leans out too far for openings. Make it higher, or choose another form of the pieces.' }; foot = Math.max(least, half - H / Math.tan(lean)); path = [[foot, 0], [half, H]]; }
        else { for (; lean < topAt - 0.01; lean += 0.002) { foot = wide(lean) - tall(lean) / Math.tan(lean); if (tall(lean) <= 0 || foot >= least) break; } if (tall(lean) <= 0) { lean = Math.acos(mid / (R + t)); foot = wide(lean); } bottom = Math.atan2(foot, mid); if (!open) { const n = Math.max(6, Math.ceil((topAt - lean) / (2 * Math.acos(1 - Math.max(V.tol, 0.004) / (R + t))))); path = [[foot, 0]]; for (let i = tall(lean) > 0.05 ? 0 : 1; i < n; i++) path.push([wide(lean + (topAt - lean) * i / n), tall(lean + (topAt - lean) * i / n)]); path.push([half, H]); } }
      }
      const line = Math.max(num('line'), thinnest * (ball ? 1.57 : most / Math.sin(most))), rim = Math.max(num('rim'), line), centre = open ? Math.min(0.9, (R * lean + 0.8 * line) / (reach - rim + line / 2)) : 0; let result = null, why = P3S_FAIL, skip = 0;
      if (open && R * lean + 4 * line > reach - rim) return { none: 'Such a flat bowl leans out too far for openings. Make it higher, or choose another form of the pieces.' };
      for (const tol of [V.tol].concat([0.005, 0.02, 0.05].filter(one => one > V.tol * 1.01))) {
        if (tol < skip) continue;       // far too much at the last precision: not the next one, but the one after it
        const data = fpFlat(ctx, { kind: 'colours', line, rim, plate: 1, rise: 0, fill: 0.4, edge: 'round', room: 0, least: 0.4, round: 0, reels: V.fr_reels || 8, hole: 0, tiles: V.fr_tiles, ink: true }, Object.assign({}, V, { tol }), 2 * reach, cap => frDisc(cap, tol, 2 * reach / Math.max(cap.box.w, 1), centre)); if (data.none) return { none: typeof data.none === 'string' ? data.none : FR_WHY.empty }; if (data.tooMany) { why = ''; break; }
        const got = make(data, Math.max(tol, data.tol)); if (!got) { why = ''; skip = 4 * tol; continue; } if (got.none) { why = got.none; continue; } result = got; if (Math.max(tol, data.tol) > V.tol * 1.01) result.followed = Math.max(tol, data.tol); break;
      }
      function make(data, tol) {
        const { flat } = data; let pieces = fpPieces(data), rad = 0, filled = 0, total = 0, shut = 0; const outer = flat.loops.find(lp => lp.b === 0 && lp.a === 1) || flat.loops[0], box = mkBox([outer.ids.map(v => [flat.X[v], flat.Y[v]])]), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2; outer.ids.forEach(v => { rad = Math.max(rad, Math.hypot(flat.X[v] - cx, flat.Y[v] - cy)); });
        const turnOf = (x, y) => Math.hypot(x - cx, y - cy) / rad * most;
        if (open) {
          pieces.forEach(pc => { const ring = pc.loops[0]; pc.heart = mkWind([ring], cx, cy) !== 0 && fpMean(ring, cx, cy) < 0.95 * rad; pc.open = !pc.heart && pc.loops.length === 1; if (!pc.heart && !pc.open) shut++; });
          // seen so that a slant of 50 degrees stays one: round and outwards at the same scale everywhere
          if (V.fr_arch !== 'own') pieces.forEach(pc => {
            if (!pc.open) return; const big = mkBiggest(pc.loops).p, mid = Math.atan2(big[1] - cy, big[0] - cx), scale = R * Math.sin(turnOf(big[0], big[1])), to = p => { let a = mid - Math.atan2(p[1] - cy, p[0] - cx); a -= TAU * Math.round(a / TAU); return [a * scale, Math.log(Math.tan(turnOf(p[0], p[1]) / 2)) * scale]; }, back = p => { const a = mid - p[0] / scale, r = 2 * Math.atan(Math.exp(p[1] / scale)) / most * rad; return [Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))]; };
            const were = new Map(), before = pc.loops[0].map(p => { const q = to(p); were.set(q, p); return q; }), after = frPointed(before, V.fr_bridge), was = mkArea(before), now = after.length ? mkArea(after) : 0; total += was; filled += was - now; if (!after.length) { pc.open = false; return; }
            const ring = []; after.forEach(p => { const q = were.get(p) || back(p), last = ring[ring.length - 1]; if (!last || Math.hypot(last[0] - q[0], last[1] - q[1]) > 3) ring.push(q); }); pc.after = ring;
          }); else pieces.forEach(pc => { pc.after = pc.loops[0]; });
          if (!pieces.some(pc => pc.open)) return { none: 'At this size no opening is left. Make it larger, the lines narrower or the bridges longer.' };
        }
        const paneLow = Math.max(thinnest, 0.45 * wall) - wall, paneForm = { stops: [-paneLow / slope], high: d => Math.max(paneLow, -d * slope) }, footAt = bottom / most * rad, formOf = pc => { if (!open) return frForm(look, pc, relief, slope, tol); if (pc.heart) { const d = (fpMean(pc.loops[0], cx, cy) - footAt) / P3D_UNIT; return { stops: d > 0.1 ? [d] : null, high: () => 0 }; } return pc.open ? frWindow(pc, pc.after, paneForm) : paneForm; }, made = new Map(pieces.map(pc => [pc, formOf(pc)]));
        // corners that were added to an outline belong to the lines beside it too
        if (open) { const place = new Map(flat.X.map((x, v) => [x + ' ' + flat.Y[v], v])), at = p => { const key = p[0] + ' ' + p[1]; if (!place.has(key)) { place.set(key, flat.X.length); flat.X.push(p[0]); flat.Y.push(p[1]); } return place.get(key); }; pieces.forEach(pc => { if (pc.loops[0].length === pc.ids[0].length) return; const i = flat.loops.findIndex(lp => lp.ids === pc.ids[0]), ids = pc.loops[0].map(at); flat.loops[i] = Object.assign({}, flat.loops[i], { ids }); pc.ids = [ids].concat(pc.ids.slice(1)); }); }
        const net = fpSheet(flat, pieces, pc => made.get(pc), () => 0, tol); if (!net) return { none: P3S_FAIL };
        const span = Math.sqrt(8 * R * (ball ? 1 / Math.max(1, e * e) : 1) * Math.max(tol, 0.004)); if (!fpRefine(net, (a, b) => Math.hypot(net.X[a] - net.X[b], net.Y[a] - net.Y[b]) / P3D_UNIT > span, open ? FP_MOST / 2 : FP_MOST)) return null;
        // the outer edge lies on its circle again
        const n = net.X.length, edges = new Set(); for (let i = 0; i < net.tri.length; i++) { const a = net.tri[i], b = net.tri[i % 3 === 2 ? i - 2 : i + 1]; if (edges.has(b * n + a)) edges.delete(b * n + a); else edges.add(a * n + b); } const ends = [...new Set([...edges].map(key => key % n))].filter(v => Math.hypot(net.X[v] - cx, net.Y[v] - cy) > rad - 90).map(v => [Math.atan2(net.Y[v] - cy, net.X[v] - cx), v]).sort((a, b) => a[0] - b[0]).map(one => one[1]); ends.forEach(v => { const x = net.X[v] - cx, y = net.Y[v] - cy, d = Math.hypot(x, y); net.X[v] = cx + x / d * rad; net.Y[v] = cy + y / d * rad; });
                const map = (x, y, z) => {
          const dx = x * P3D_UNIT - cx, dy = y * P3D_UNIT - cy, d = Math.hypot(dx, dy) || 1; let part = d / rad; const last = part > 1 - 3 / rad; if (last) part = 1; else if (open && Math.abs(d - footAt) < 40) part = footAt / rad; const f = part * most, sin = Math.sin(f), cos = last && ball ? 0 : Math.cos(f); let r, h;
          if (ball) { const len = Math.hypot(e * sin, cos); r = (R + spare) * sin + z * e * sin / len; h = (R + spare) * e * cos + z * cos / len; } else { r = (R - z) * sin; h = last && z === 0 ? H : rise + R - (R - z) * cos; } return [r * dx / d, r * dy / d, h];
        };
        // the widest place lies as far out as asked: where no piece comes up so high, the ball itself is larger
        if (ball) for (let i = 0; i < 4; i++) { let far = 0; for (let v = 0; v < n; v++) { const p = map(net.X[v] / P3D_UNIT, net.Y[v] / P3D_UNIT, net.Zp[v]), d = p[0] * p[0] + p[1] * p[1]; if (d > far) far = d; } spare += half - Math.sqrt(far); }
        const under = v => { const d = Math.hypot(net.X[v] - cx, net.Y[v] - cy), f = (Math.abs(d - footAt) < 40 ? footAt : d) / rad * most, mid = rise + R; if (f <= bottom + 1e-9) return R - mid / Math.cos(f); if (f < lean) return R - (foot * Math.sin(lean) + mid * Math.cos(lean)) / (Math.sin(f) * Math.sin(lean) + Math.cos(f) * Math.cos(lean)); return -t; };
        const top = (l, v) => (l ? net.Zp[v] : 0), low = (l, v) => (open ? under(v) : null), skin = ball ? 0.8 : Math.min(0.8, wall * 0.6), one = V.fr_colour === 'one' || open;
        const close = body => { if (open) return; const ring = ends.map(v => body.at(...map(net.X[v] / P3D_UNIT, net.Y[v] / P3D_UNIT, 0))); if (ball) frShell(body, ring, null, [], 3); else frShell(body, null, ring, path, frSides(half, tol), true); };
        const all = fpColours(net, pieces, { top, low, map, close, apart: !one, base: (l, v) => Math.min(0, net.Zp[v]) - skin, name: 'Body with its lines', col: data.cols[1] }), done = fpDone(all.bodies, all.whole, notes); if (done.none) return done; return { data: done, filled: total ? filled / total : 0, shut, small: data.small, count: pieces.length };
      }
      if (!result) return why ? { none: why } : { tooMany: true }; const { data } = result, steep = fpSteep(data.single, 4); data.steep = steep;
      if (ball) { warn2(steep > 1 + 0.0005 * data.single.tri.length / 3 ? 'Some places lean out more than 45 degrees and may need supports.' : '', 'It stands on its flat side and prints without supports.'); notes.push('Print it twice and glue the flat sides together for a whole one.'); }
      else { warn('Printed walls often leak: seal the inside or put a glass in it. It is not safe for food.'); if (open) { if (result.filled > 0.01 && V.fr_arch !== 'own') notes.push(`Where an upper edge would hang in the air, the corners beside it got a thin pane: ${Math.round(100 * result.filled)} % of the openings.`); if (result.shut) notes.push('Openings with something loose in them got a thin pane, so that nothing falls out.'); if (V.fr_arch === 'own') warn('Openings as in the drawing have edges that hang in the air: print it with supports, or choose the pointed ones.'); else notes.push(`Prints without supports when your printer can bridge ${p3dMm(V.fr_bridge)} mm. Not proven by a test print yet.`); } else warn2(steep > 1 + 0.0005 * data.single.tri.length / 3 ? 'Some places lean out more than 45 degrees and may need supports.' : '', 'Nothing leans out more than about 45 degrees: it prints upright, without supports.'); }
      function warn2(bad, good) { if (bad) warn(bad); else notes.push(good); }
      if (num('line') < thinnest - 1e-9) warn(`Lines made ${p3dMm(line)} mm wide, your thinnest wall.`); if (result.small > result.count) warn('Much of this drawing closes up at this size. Make the print larger or the lines narrower.'); if (result.followed) notes.push(`Too much detail for this precision: here curves are followed to about ${p3dMm(result.followed)} mm.`);
      data.notes = notes; return data;
    }

    /* ======================== 7. The entry ======================== */
    const FR_LOOKS = { roof: ['roof', 'Roofs'], pillow: ['pillow', 'Pillows'], flat: ['flat', 'Flat with slanting edges'], sunk: ['sunk', 'Raised lines'], open: ['open', 'Openings between the lines'], pane: ['pane', 'Thin panes between the lines'] };
    const FR_WIDE = { lamp: 84, vase: 84, ring: 18, cuff: 65, roller: 40, ball: 80, bowl: 120 };
    const FR_SPAN = { lamp: [30, 400], vase: [25, 400], ring: [10, 30], cuff: [35, 120], roller: [15, 150], ball: [15, 300], bowl: [40, 400] };
    function frSettings(P0, only) {
      const list = [], put = (kind, key, field) => list.push(Object.assign({}, field, { k: frKey(kind, key), by: [kind] })), range = (label, def, min, max, step, tip, more) => Object.assign({ label, t: 'range', def, min, max, step, tip }, more), adv = { adv: true };
      const look = (kind, def, keys) => put(kind, 'look', { label: 'The pieces', t: 'sel', def, opts: keys.map(key => FR_LOOKS[key]), tip: 'What becomes of the closed pieces between the lines: a raised form, a hollow, a thin pane or an opening.' });
      const rise = (kind, def, most) => put(kind, 'rise', range('Height of the relief (mm)', def, 0.2, most, 0.1, 'How far the pieces stand out from the lines, or lie below them.', { on: V => !['open', 'pane'].includes(V[frKey(kind, 'look')]) }));
      const line = (kind, def) => put(kind, 'line', range('Width of the lines (mm)', def, 0.2, 8, 0.05, 'How wide the lines between the pieces are. In openwork they carry everything.'));
      const tall = (kind, def, min, most, step) => put(kind, 'tall', range('Height (mm)', def, min, most, step, 'How high the finished print is.'));
      const rim = (kind, def, most) => put(kind, 'rim', range('Width of the rims (mm)', def, 0.4, most, 0.1, 'The plain edge above and below the pattern.', adv)), wall = (kind, def) => put(kind, 'wall', range('Thickness of the wall (mm)', def, 0.4, 10, 0.1, 'How thick the wall is without the relief.', adv)), space = (kind, def, most) => put(kind, 'space', range('Space between the lines (mm)', def, 0.6, most, 0.1, 'About how far apart the lines lie. From this it works out how often the pattern goes round.', Object.assign({ on: V => !Math.round(V.fr_times) }, adv)));
      const shapes = (kind, def) => put(kind, 'shape', { label: 'Form', t: 'sel', def, opts: [['straight', 'Straight'], ['wide', 'Wider above'], ['narrow', 'Narrower above'], ['belly', 'Round belly'], ['waist', 'Narrow waist']], tip: 'The outline seen from the side.' });
      put('ring', 'size', { label: 'Ring size', t: 'sel', def: 'own', opts: [['own', 'By the inside width above']].concat(Array.from({ length: 25 }, (_, i) => { const size = 2 + i / 2; return [String(size), `US/CA ${size} = EU ${Math.round(Math.PI * frInside(size))}`]; })), tip: 'Sizes of Canada and the USA, with the European size (the way round inside in mm). It replaces the inside width.' });
      put('ball', 'form', { label: 'Form', t: 'sel', def: '1', opts: [['1', 'Half a ball'], ['1.4', 'Pointed half of an egg'], ['1.12', 'Blunt half of an egg'], ['0.5', 'Flat dome']], tip: 'How high it is for its width. The two halves of an egg fit on each other at the same width.' });
      shapes('lamp', 'straight'); shapes('vase', 'belly'); tall('lamp', 110, 20, 400, 1); tall('vase', 130, 20, 400, 1); tall('ring', 9, 2, 30, 0.5); tall('cuff', 26, 4, 80, 1); tall('roller', 70, 15, 250, 1); tall('bowl', 45, 10, 200, 1);
      look('lamp', 'open', ['open', 'pane']); look('vase', 'roof', ['roof', 'pillow', 'flat', 'sunk']); look('ring', 'sunk', ['roof', 'pillow', 'flat', 'sunk', 'open']); look('cuff', 'sunk', ['roof', 'pillow', 'flat', 'sunk', 'open']); look('roller', 'flat', ['roof', 'pillow', 'flat', 'sunk']); look('ball', 'roof', ['roof', 'pillow', 'flat', 'sunk']); look('bowl', 'pillow', ['roof', 'pillow', 'flat', 'sunk', 'open']);
      line('lamp', 2.4); line('vase', 1.4); line('ring', 0.8); line('cuff', 1.4); line('roller', 1.6); line('ball', 1.2); line('bowl', 1.6); rise('vase', 2, 12); rise('ring', 0.5, 2); rise('cuff', 1, 5); rise('roller', 1.2, 6); rise('ball', 2.5, 12); rise('bowl', 1.4, 8);
      put('roller', 'bore', range('Hole for the axle (mm)', 10, 2, 60, 0.5, 'The hole right through, for a rod to roll it with.')); put('vase', 'drain', range('Hole in the floor (mm, 0 = none)', 0, 0, 40, 1, 'For a plant pot: a hole that lets the water out.'));
      put('lamp', 'hole', range('Floor with a hole for the lamp holder (mm, 0 = none)', 0, 0, 120, 0.5, 'A floor inside the lower rim, with this hole. Many holders are about 40 mm wide: measure yours.'));
      list.push({ k: 'fr_colour', by: ['vase', 'ring', 'cuff', 'roller', 'ball', 'bowl'], label: 'Colours', t: 'sel', def: 'own', opts: [['own', 'As in the drawing'], ['one', 'All in one colour']], on: V => !['open', 'pane'].includes(V[frKey(V.kind, 'look')]), tip: 'With the colours of the drawing each colour is a part of its own in the 3MF, for its own filament.' });
      const by = ['lamp', 'vase', 'ring', 'cuff', 'roller'], open = ['lamp', 'ring', 'cuff', 'bowl'], holes = V => V[frKey(V.kind, 'look')] === 'open';
      list.push({ k: 'fr_way', label: 'How it goes round', t: 'sel', def: 'auto', opts: [['auto', 'By itself'], ['own', 'With its own repeat'], ['mirror', 'Mirrored'], ['panel', 'In panels']], adv: true, by, tip: 'By itself takes the repeat of the drawing. Without one it mirrors the middle, or sets the whole drawing side by side in panels.' });
      list.push({ k: 'fr_times', label: 'Times round (0 = by itself)', t: 'range', def: 0, min: 0, max: 60, step: 1, adv: true, by, tip: 'How often the pattern repeats on its way round. More makes it finer.' });
      list.push({ k: 'fr_shift', label: 'Pattern moved up (%)', t: 'range', def: 0, min: 0, max: 100, step: 5, adv: true, by, on: V => V.fr_way !== 'panel', tip: 'Moves the pattern upwards by a part of its repeat, so that it is cut elsewhere at the rims.' });
      list.push({ k: 'fr_part', label: 'Part that is mirrored (%)', t: 'range', def: 100, min: 30, max: 100, step: 5, adv: true, by, on: V => V.fr_way !== 'own' && V.fr_way !== 'panel', tip: 'How much of the middle of the drawing is taken for the mirror images.' });
      list.push({ k: 'fr_arch', label: 'Edges of the openings', t: 'sel', def: 'arch', opts: [['arch', 'Pointed at the top'], ['own', 'As in the drawing']], adv: true, by: open, on: holes, tip: 'Pointed: corners that would hang in the air become thin panes. As in the drawing: everything stays open, but it may need supports.' });
      list.push({ k: 'fr_bridge', label: 'Longest bridge (mm)', t: 'range', def: 6, min: 1, max: 20, step: 0.5, adv: true, by: open, on: V => holes(V) && V.fr_arch !== 'own', tip: 'Flat upper edges up to this width stay as they are. Most printers bridge 5 to 10 mm without supports.' });
      space('lamp', 11, 80); space('vase', 13, 80); space('ring', 3.6, 20); space('cuff', 6.5, 40); space('roller', 9, 50); wall('lamp', 2.2); wall('vase', 2); wall('ring', 1.2); wall('cuff', 1.8); wall('bowl', 2.4); put('lamp', 'pane', range('Thickness of the panes (mm)', 0.8, 0.3, 4, 0.1, 'Thin panes let the light through. White or clear filament suits them best.', Object.assign({ on: V => V.fr_lamp_look === 'pane' }, adv)));
      put('vase', 'floor', range('Thickness of the floor (mm)', 2, 0.6, 10, 0.1, 'How thick the floor is.', adv)); put('bowl', 'floor', range('Thickness of the floor (mm)', 3, 0.6, 12, 0.1, 'How thick the floor is.', adv)); put('lamp', 'floor', range('Thickness of the floor (mm)', 2.4, 0.6, 10, 0.1, 'How thick the floor is.', Object.assign({ on: V => V.fr_lamp_hole > 0 }, adv)));
      rim('lamp', 4, 40); rim('vase', 4, 40); rim('ring', 0.8, 6); rim('cuff', 2, 15); rim('roller', 3, 30); rim('ball', 1.5, 20); rim('bowl', 3, 30);
      list.push({ k: 'fr_reels', by: ['vase', 'ring', 'cuff', 'roller', 'ball', 'bowl'], label: 'Filaments at most', t: 'range', def: 8, min: 2, max: 16, step: 1, adv: true, on: V => V.fr_colour !== 'one' && !['open', 'pane'].includes(V[frKey(V.kind, 'look')]), tip: 'How many filaments your printer can hold. The body with its lines takes one, each colour of the pieces another. The colours that look most alike become one.' });
      if (lpMore()) { list.push(Object.assign(lpMoreField({ k: 'fr_tiles', adv: true }), { by: ['ball', 'bowl'] })); }
      return fpOwn(only, list);
    }
    P3D_WAYS.round = {
      name: 'Round things', kinds: FR_KINDS, settings: frSettings, wide: (P, V) => FR_WIDE[V.kind], span: V => FR_SPAN[V.kind],
      size: (P, V) => (V.kind === 'ring' || V.kind === 'cuff' ? 'Inside width (mm)' : V.kind === 'roller' ? 'Width across (mm)' : 'Finished width (mm)'),
      make: (P, V, width, ctx) => (V.kind === 'ball' || V.kind === 'bowl' ? frDish : frRound)(P, V, width, ctx)
    };
