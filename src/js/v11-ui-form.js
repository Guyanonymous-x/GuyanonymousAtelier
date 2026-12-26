    /**
     * ============================================================================
     * V11 THE FORM OF A DRAWING (ideas 8, 10 and 11): three effects, in this order
     *   formBend   Bend the drawing        round a ring, into an arch, a wave, a spiral, a rolled-up ribbon, onto a ball or a cylinder
     *   formVary   Change across the page  line thickness, size, turn and a wave that grow from one side to the other, or outwards
     *   formFit    Fit a shape             cut to a circle, star, heart, letters, a drawn outline, an outline from an SVG file ...
     *
     * 1. More pattern   fmCell() takes one repeat out of a drawing that truly repeats (the shifts come from mtRepeat in make-tile.js). It
     *                   can then be laid over any area, round a ring as well: a ring closes because its round is a whole shift of the pattern.
     *                   A drawing that does not repeat is used as it is; round a ring whole copies of it stand side by side.
     * 2. Bending        fmApply() sends every line through a map of the plane. A straight line becomes true curves (cubic, within 0.01 mm).
     *                   Lines that met still meet, for both ends go through the same map.
     * 3. Cutting        the same function cuts lines exactly on the edge of a region (fmRegion). Fills are cut by a clip.
     * All in mm, the centre of the page is (0, 0), y down. Names that start with fm are for this file only.
     * ============================================================================
     */
    const FM_TOL = 0.01;           // mm: how far a bent line may lie from the true curve
    const FM_MOST = 60000;         // not more pieces of line than about this
    const FM_WIDTH = Math.log(1.08);  // lines of changing thickness are drawn in steps of 8 %, broad ones in steps of about 0.05 mm
    const fmStep = lw => Math.max(0.012, Math.min(FM_WIDTH, 0.05 / Math.max(lw, 0.01)));
    const FM = { cell: null, wide: null, regions: new Map(), shapes: new Map(), letters: new Map(), mode: '', live: null, grab: null, undo: [] };

    /* ======================== 1. Paths ======================== */
    const fmAff = (d, m) => d.map(o => { const seg = [o[0]]; for (let i = 1; i < o.length; i += 2) seg.push(m[0] * o[i] + m[2] * o[i + 1] + m[4], m[1] * o[i] + m[3] * o[i + 1] + m[5]); return seg; });
    const fmTurned = (deg, k, dx, dy) => { const co = Math.cos(deg * DEG) * k, si = Math.sin(deg * DEG) * k; return [co, si, -si, co, dx || 0, dy || 0]; };
    const fmInverse = m => { const det = m[0] * m[3] - m[1] * m[2], a = m[3] / det, b = -m[1] / det, c = -m[2] / det, d = m[0] / det; return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])]; };
    const fmPut = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
    const fmPoly = (pts, open) => pts.map((p, i) => [i ? 'L' : 'M', p[0], p[1]]).concat(open ? [] : [['Z']]);
    // Part of a circle as curves; joins on to what is there already
    function fmArc(d, cx, cy, r, a0, a1) {
      const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 4) - 1e-9)), da = (a1 - a0) / n, k = 4 / 3 * Math.tan(da / 4) * r;
      d.push([d.length ? 'L' : 'M', cx + r * Math.cos(a0), cy + r * Math.sin(a0)]);
      for (let i = 0; i < n; i++) { const p = a0 + i * da, q = p + da; d.push(['C', cx + r * Math.cos(p) - k * Math.sin(p), cy + r * Math.sin(p) + k * Math.cos(p), cx + r * Math.cos(q) + k * Math.sin(q), cy + r * Math.sin(q) - k * Math.cos(q), cx + r * Math.cos(q), cy + r * Math.sin(q)]); }
      return d;
    }
    const fmCircle = (r, back) => fmArc([], 0, 0, r, 0, back ? -TAU : TAU).concat([['Z']]);
    const fmLoops = (d, tol) => mkLoops(d, tol || 0.003);

    /* ---------------- SVG path data: every command, as M, L, C and Z ---------------- */
    function fmReadPath(text) {
      const out = [], words = String(text || '').match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [], need = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
      let x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0, cmd = '', last = '', i = 0;
      // the two flags of an arc may be written without a space between them: 0 01 5 5
      const flag = () => { const word = words[i]; if (word === '0' || word === '1') { i++; return +word; } if (/^[01]/.test(word || '')) { words[i] = word.slice(1); return +word[0]; } i++; return +word ? 1 : 0; };
      while (i < words.length && out.length < 20000) {
        if (/[A-Za-z]/.test(words[i][0])) cmd = words[i++]; else if (!cmd || /[zZ]/.test(cmd)) { i++; continue; }
        const up = cmd.toUpperCase(), rel = cmd !== up, ox = rel ? x : 0, oy = rel ? y : 0;
        if (up === 'Z') { if (out.length) out.push(['Z']); x = sx; y = sy; last = up; continue; }
        const val = [];
        if (up === 'A') { for (let n = 0; n < 7; n++) val.push(n === 3 || n === 4 ? flag() : +words[i++]); } else for (let n = 0; n < need[up]; n++) val.push(+words[i++]);
        if (val.some(v => !Number.isFinite(v))) break;
        if (up === 'M') { x = sx = ox + val[0]; y = sy = oy + val[1]; out.push(['M', x, y]); cmd = rel ? 'l' : 'L'; }
        else if (up === 'L') { x = ox + val[0]; y = oy + val[1]; out.push(['L', x, y]); }
        else if (up === 'H') { x = ox + val[0]; out.push(['L', x, y]); }
        else if (up === 'V') { y = oy + val[0]; out.push(['L', x, y]); }
        else if (up === 'C' || up === 'S') {
          const first = up === 'C' ? [ox + val[0], oy + val[1]] : /[CS]/.test(last) ? [2 * x - cx, 2 * y - cy] : [x, y], more = up === 'C' ? val.slice(2) : val;
          cx = ox + more[0]; cy = oy + more[1]; x = ox + more[2]; y = oy + more[3]; out.push(['C', first[0], first[1], cx, cy, x, y]);
        } else if (up === 'Q' || up === 'T') {
          if (up === 'Q') { cx = ox + val[0]; cy = oy + val[1]; } else if (/[QT]/.test(last)) { cx = 2 * x - cx; cy = 2 * y - cy; } else { cx = x; cy = y; }
          const ex = ox + val[up === 'Q' ? 2 : 0], ey = oy + val[up === 'Q' ? 3 : 1];
          out.push(['C', x + 2 / 3 * (cx - x), y + 2 / 3 * (cy - y), ex + 2 / 3 * (cx - ex), ey + 2 / 3 * (cy - ey), ex, ey]); x = ex; y = ey;
        } else if (up === 'A') {
          const ex = ox + val[5], ey = oy + val[6]; let rx = Math.abs(val[0]), ry = Math.abs(val[1]);
          if (!(rx > 0) || !(ry > 0)) out.push(['L', ex, ey]);
          else if (Math.hypot(ex - x, ey - y) > 1e-9) {
            const co = Math.cos(val[2] * DEG), si = Math.sin(val[2] * DEG), hx = (x - ex) / 2, hy = (y - ey) / 2, px = co * hx + si * hy, py = -si * hx + co * hy, big = Math.sqrt(px * px / rx / rx + py * py / ry / ry);
            if (big > 1) { rx *= big; ry *= big; }
            const under = rx * rx * py * py + ry * ry * px * px, k = (val[3] === val[4] ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - under) / under)), qx = k * rx * py / ry, qy = -k * ry * px / rx;
            const a0 = Math.atan2((py - qy) / ry, (px - qx) / rx); let a1 = Math.atan2((-py - qy) / ry, (-px - qx) / rx);
            if (val[4] && a1 < a0) a1 += TAU; if (!val[4] && a1 > a0) a1 -= TAU;
            const arc = fmAff(fmArc([], 0, 0, 1, a0, a1), [rx * co, rx * si, -ry * si, ry * co, co * qx - si * qy + (x + ex) / 2, si * qx + co * qy + (y + ey) / 2]).slice(1);
            arc[arc.length - 1].splice(5, 2, ex, ey); out.push(...arc);
          }
          x = ex; y = ey;
        }
        last = up;
      }
      while (out.length && out[0][0] !== 'M') out.shift();
      return out;
    }

    /* ======================== 2. The region a drawing is cut to ======================== */
    // d: closed path. A grid tells quickly which places are clear of the edge
    function fmRegion(d) {
      const key = JSON.stringify(d); if (FM.regions.has(key)) return FM.regions.get(key);
      const loops = fmLoops(d); if (!loops.length) return null;
      const clip = mkClip(loops), box = clip.box, N = 72, step = Math.max(box.w, box.h) / N + 1e-6, nx = Math.floor(box.w / step) + 1, ny = Math.floor(box.h / step) + 1;
      const cells = Array.from({ length: nx * ny }, () => null), edges = [], flag = new Int8Array(nx * ny), near = new Uint8Array(nx * ny);
      const col = x => Math.max(0, Math.min(nx - 1, Math.floor((x - box.x0) / step))), row = y => Math.max(0, Math.min(ny - 1, Math.floor((y - box.y0) / step)));
      loops.forEach(pts => pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length], e = edges.length; edges.push([p[0], p[1], q[0] - p[0], q[1] - p[1]]);
        for (let j = row(Math.min(p[1], q[1]) - 1e-6); j <= row(Math.max(p[1], q[1]) + 1e-6); j++) for (let c = col(Math.min(p[0], q[0]) - 1e-6); c <= col(Math.max(p[0], q[0]) + 1e-6); c++) (cells[j * nx + c] = cells[j * nx + c] || []).push(e);
      }));
      const inside = (x, y) => mkWind(loops, x, y) !== 0;
      for (let j = 0; j < ny; j++) for (let c = 0; c < nx; c++) {
        const at = j * nx + c;
        if (cells[at]) { for (let v = Math.max(0, j - 1); v <= Math.min(ny - 1, j + 1); v++) for (let u = Math.max(0, c - 1); u <= Math.min(nx - 1, c + 1); u++) near[v * nx + u] = 1; continue; }
        flag[at] = c && !cells[at - 1] ? flag[at - 1] : inside(box.x0 + (c + 0.5) * step, box.y0 + (j + 0.5) * step) ? 1 : -1;
      }
      // -1: all of the box lies outside, 1: inside and clear of the edge, 0: the edge is near
      const look = b => {
        if (b[2] < box.x0 || b[0] > box.x1 || b[3] < box.y0 || b[1] > box.y1) return -1;
        const over = b[0] < box.x0 || b[2] > box.x1 || b[1] < box.y0 || b[3] > box.y1; let one = 0;
        for (let j = row(b[1]); j <= row(b[3]); j++) for (let c = col(b[0]); c <= col(b[2]); c++) { const at = j * nx + c; if (near[at] || (one && flag[at] !== one)) return 0; one = flag[at]; }
        return over && one > 0 ? 0 : one;
      };
      const reg = { d, loops, box, convex: clip.convex, inside, look, edgesNear: b => { const set = new Set(); for (let j = row(b[1]); j <= row(b[3]); j++) for (let c = col(b[0]); c <= col(b[2]); c++) (cells[j * nx + c] || []).forEach(e => set.add(e)); return [...set].map(e => edges[e]); } };
      FM.regions.set(key, reg); if (FM.regions.size > 12) FM.regions.delete(FM.regions.keys().next().value);
      return reg;
    }
    // The parts of a piece of line inside the region, as [t0, t1]. Every end lies exactly on the edge
    function fmInside(seg, reg, box) {
      const edges = reg.edgesNear(box), cuts = [0, 1], n = seg.length < 5 ? 1 : Math.max(4, Math.min(60, Math.ceil(Math.sqrt(Math.max(Math.hypot(seg[0] - 2 * seg[2] + seg[4], seg[1] - 2 * seg[3] + seg[5]), Math.hypot(seg[2] - 2 * seg[4] + seg[6], seg[3] - 2 * seg[5] + seg[7])) * 6 / 0.02))));
      let ax = seg[0], ay = seg[1];
      for (let k = 1; k <= n; k++) {
        const bx = mtAt(seg, 0, k / n), by = mtAt(seg, 1, k / n), rx = bx - ax, ry = by - ay;
        for (const [px, py, qx, qy] of edges) {
          const den = rx * qy - ry * qx; if (Math.abs(den) < 1e-14) continue;
          const t = ((px - ax) * qy - (py - ay) * qx) / den, u = ((px - ax) * ry - (py - ay) * rx) / den;
          if (t < 0 || t > 1 || u < -1e-9 || u > 1 + 1e-9) continue;
          let at = (k - 1 + t) / n;
          if (n > 1) { const off = v => (mtAt(seg, 0, v) - px) * qy - (mtAt(seg, 1, v) - py) * qx; let v0 = Math.max(0, at - 0.02 / n), v1 = Math.min(1, at + 0.02 / n), f0 = off(v0), f1 = off(v1); for (let i = 0; i < 8 && Math.abs(f1 - f0) > 1e-15; i++) { const v = v1 - f1 * (v1 - v0) / (f1 - f0); if (!(v >= 0 && v <= 1)) break; v0 = v1; f0 = f1; v1 = v; f1 = off(v); at = v; if (Math.abs(f1) < 1e-13) break; } }
          cuts.push(at);
        }
        ax = bx; ay = by;
      }
      cuts.sort((p, q) => p - q);
      const out = [];
      for (let i = 1; i < cuts.length; i++) {
        if (cuts[i] - cuts[i - 1] < 1e-9) continue;
        const mid = (cuts[i] + cuts[i - 1]) / 2; if (!reg.inside(mtAt(seg, 0, mid), mtAt(seg, 1, mid))) continue;
        if (out.length && cuts[i - 1] - out[out.length - 1][1] < 1e-9) out[out.length - 1][1] = cuts[i]; else out.push([cuts[i - 1], cuts[i]]);
      }
      return out;
    }

    /* ======================== 3. Bending and cutting ======================== */
    // One piece of line, moved by sh, through map(x, y) -> [x, y, ...]; wide(x, y, mapped) gives its thickness there. Puts { seg, lev } in out
    function fmCurve(seg, sh, map, wide, out, unit) {
      unit = unit || FM_WIDTH;
      const line = seg.length < 5, from = t => (line ? [seg[0] + (seg[2] - seg[0]) * t + sh[0], seg[1] + (seg[3] - seg[1]) * t + sh[1]] : [mtAt(seg, 0, t) + sh[0], mtAt(seg, 1, t) + sh[1]]);
      const at = t => { const p = from(t), q = map(p[0], p[1]); q.t = t; if (wide) q.w = wide(p[0], p[1], q); return q; };
      const slope = (p, dir, dt) => { const p1 = from(p.t + dir * dt), p2 = from(p.t + 2 * dir * dt), q1 = map(p1[0], p1[1]), q2 = map(p2[0], p2[1]), k = dir / (2 * dt); return [(4 * q1[0] - 3 * p[0] - q2[0]) * k, (4 * q1[1] - 3 * p[1] - q2[1]) * k]; };
      const go = (a, b, deep) => {
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]), dt = b.t - a.t, even = !wide || long < 0.25 || Math.abs(Math.log(a.w / b.w)) < unit * 1.2, lev = wide ? Math.round(Math.log(Math.sqrt(a.w * b.w)) / unit) : 0;
        if (long < 0.12 && deep > 0) { out.push({ seg: [a[0], a[1], b[0], b[1]], lev }); return; }
        const sa = slope(a, 1, dt * 1e-3), sb = slope(b, -1, dt * 1e-3), c1 = [a[0] + sa[0] * dt / 3, a[1] + sa[1] * dt / 3], c2 = [b[0] - sb[0] * dt / 3, b[1] - sb[1] * dt / 3];
        const mid = at((a.t + b.t) / 2);
        if (even || deep > 12) {
          const curve = [a[0], a[1], c1[0], c1[1], c2[0], c2[1], b[0], b[1]], off = (q, t) => Math.hypot(mtAt(curve, 0, t) - q[0], mtAt(curve, 1, t) - q[1]);
          if (deep > 12 || (off(mid, 0.5) < FM_TOL && off(at(a.t + dt * 0.23), 0.23) < FM_TOL && off(at(a.t + dt * 0.81), 0.81) < FM_TOL)) {
            const bow = p => Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / (long || 1);
            out.push({ seg: long < 0.02 || (bow(c1) < 0.004 && bow(c2) < 0.004) ? [a[0], a[1], b[0], b[1]] : curve, lev }); return;
          }
        }
        go(a, mid, deep + 1); go(mid, b, deep + 1);
      };
      go(at(0), at(1), 0);
    }
    const fmStyle = (s, lev) => (lev ? Object.assign({}, s, { lw: s.lw * Math.exp(lev * fmStep(s.lw)) }) : s);

    /**
     * fmApply(ops, { shifts, map, wide, region }) -> new ops
     * shifts  every path is drawn once for each [dx, dy] (for one repeat of a pattern); standard once
     * map     (x, y) -> [x, y]: where a point goes. wide: (x, y, mapped) -> how many times thicker a line is there
     * region  from fmRegion: all is cut to it. Of a region with hollow sides or holes only what touches the edge is put under
     *         a clip, as cutting thousands of coloured shapes to it again would keep the other tools waiting
     */
    function fmApply(ops, o) {
      const out = [], shifts = o.shifts || [[0, 0]], reg = o.region || null, split = !!reg && !reg.convex, map = o.map || (o.wide ? (x, y) => [x, y] : null), shut = { t: 'clip', d: reg ? reg.d : null };
      const away = (sub, sh) => {   // clearly outside, by the corners of the box round it?
        const b = sub.box || (sub.box = mtBox(sub.segs)), pts = [[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5]].map(p => map(b[0] + (b[2] - b[0]) * p[0] + sh[0], b[1] + (b[3] - b[1]) * p[1] + sh[1])), q = mkBox([pts]), pad = 0.35 * Math.max(q.w, q.h) + 0.5, r = reg.box;
        return q.x1 + pad < r.x0 || q.x0 - pad > r.x1 || q.y1 + pad < r.y0 || q.y0 - pad > r.y1;
      };
      const run = (sub, sh, wide, unit) => { const list = []; if (reg && map && away(sub, sh)) return list; sub.segs.forEach(seg => { if (map) fmCurve(seg, sh, map, wide, list, unit); else list.push({ seg: seg.map((v, i) => v + sh[i % 2]), lev: 0 }); }); return list; };
      const emit = (op, d, lev, edge) => { if (!d.length) return; const made = { t: op.t, d, s: fmStyle(op.s, lev) }; if (edge && split) out.push({ t: 'save' }, shut, made, { t: 'restore' }); else out.push(made); };
      if (reg && !split) out.push({ t: 'save' }, shut);
      ops.forEach(op => {
        if (op.t === 'clip') { out.push({ t: 'clip', d: map ? mtSubs(op.d).reduce((d, sub) => { const list = run(sub, shifts[0], null).map(x => x.seg); if (list.length) mtPath(list, true, d); return d; }, []) : op.d }); return; }
        if (op.t === 'text' || op.t === 'img') {
          const x = op.t === 'text' ? op.x : op.m[4] + (op.m[0] + op.m[2]) / 2, y = op.t === 'text' ? op.y : op.m[5] + (op.m[1] + op.m[3]) / 2;
          shifts.forEach(sh => {
            const p = map ? map(x + sh[0], y + sh[1]) : [x + sh[0], y + sh[1]]; if (reg && !reg.inside(p[0], p[1])) return;
            if (op.t === 'text') { out.push(Object.assign({}, op, { x: p[0], y: p[1] })); return; }
            const px = map ? map(x + sh[0] + 0.01, y + sh[1]) : [p[0] + 0.01, p[1]], py = map ? map(x + sh[0], y + sh[1] + 0.01) : [p[0], p[1] + 0.01], ja = [(px[0] - p[0]) * 100, (px[1] - p[1]) * 100, (py[0] - p[0]) * 100, (py[1] - p[1]) * 100];
            const mul = (vx, vy) => [ja[0] * vx + ja[2] * vy, ja[1] * vx + ja[3] * vy], u = mul(op.m[0], op.m[1]), v = mul(op.m[2], op.m[3]), pic = Object.assign({}, op, { m: [...u, ...v, p[0] - (u[0] + v[0]) / 2, p[1] - (u[1] + v[1]) / 2] });
            if (op.src) { delete pic.src; Object.defineProperty(pic, 'src', { value: op.src, enumerable: false }); }
            if (split) out.push({ t: 'save' }, shut, pic, { t: 'restore' }); else out.push(pic);
          });
          return;
        }
        if (op.t !== 'fill' && op.t !== 'stroke') { out.push(op); return; }
        // pieces of different thickness join without a gap only with round ends
        if (op.t === 'stroke' && o.wide && op.s.cap === 'butt' && !(op.s.dash && op.s.dash.length) && !fmBands()) op = Object.assign({}, op, { s: Object.assign({}, op.s, { cap: 'round', join: 'round' }) });
        const subs = op.subs || mtSubs(op.d);
        if (op.t === 'fill') {
          const done = [];
          shifts.forEach(sh => subs.forEach(sub => {
            const segs = run(sub, sh, null).map(x => x.seg), box = mtBox(segs), look = reg ? reg.look(box) : 1; if (look < 0 || !segs.length) return;
            done.push({ segs, box, edge: look === 0 });
          }));
          // a hole goes along with the shape it is in
          if (split) { const rim = done.filter(x => x.edge); done.forEach(x => { if (!x.edge && rim.some(r => r.box[0] <= x.box[0] && r.box[1] <= x.box[1] && r.box[2] >= x.box[2] && r.box[3] >= x.box[3])) x.edge = true; }); }
          [false, true].forEach(edge => emit(op, done.filter(x => x.edge === edge).reduce((d, x) => { mtPath(x.segs, true, d); return d; }, []), 0, edge));
          return;
        }
        // broad bands are cut by the clip alone, for a round end just at the edge would show; the short pieces that lie over a crossing keep one thickness
        const pots = new Map(), dashed = (op.s.dash && op.s.dash.length > 0) || (op.s.cap === 'butt' && fmBands()), broad = op.s.lw > 1.3, rim = broad ? op.s.lw : 0;
        shifts.forEach(sh => subs.forEach(sub => {
          let list = run(sub, sh, o.wide, fmStep(op.s.lw)); if (!list.length) return;
          if (dashed && o.wide) { const lev = list[list.length >> 1].lev; list = list.map(x => ({ seg: x.seg, lev })); }
          const chains = []; let chain = null, whole = true;
          const add = (seg, lev, edge) => {
            if (!chain || chain.lev !== lev) { chain = { segs: [], lev, edge: false, joined: !!chain }; chains.push(chain); }
            chain.segs.push(seg); if (edge) chain.edge = true;
          };
          list.forEach(({ seg, lev }) => {
            if (!reg) { add(seg, lev, false); return; }
            const box = mtBox([seg]); if (rim) { box[0] -= rim; box[1] -= rim; box[2] += rim; box[3] += rim; }
            const look = reg.look(box); if (look > 0) { add(seg, lev, false); return; }
            if (broad) { if (look < 0) { whole = false; chain = null; } else add(seg, lev, true); return; }
            const parts = look < 0 ? [] : fmInside(seg, reg, box); if (parts.length !== 1 || parts[0][0] > 0 || parts[0][1] < 1) whole = false;
            if (!parts.length) { chain = null; return; }
            parts.forEach(([t0, t1]) => { if (t0 > 0) chain = null; add(mtPart(seg, t0, t1), lev, true); if (t1 < 1) chain = null; });
          });
          const first = chains[0], last = chains[chains.length - 1], shutLoop = sub.closed && whole && chains.length === 1;
          // a closed line that was cut goes on through the point where it began
          if (sub.closed && chains.length > 1 && first.lev === last.lev && !mkFar(mtEnd(last.segs[last.segs.length - 1]), first.segs[0])) { last.segs = last.segs.concat(first.segs); last.edge = last.edge || first.edge; chains.shift(); }
          chains.forEach(c => {
            if (c.segs.length === 1 && c.segs[0].length < 5 && Math.hypot(c.segs[0][2] - c.segs[0][0], c.segs[0][3] - c.segs[0][1]) < 1e-3 && !whole) return;
            const key = c.lev * 2 + (c.edge && split ? 1 : 0); if (!pots.has(key)) pots.set(key, []);
            mtPath(c.segs, shutLoop, pots.get(key));
          });
        }));
        pots.forEach((d, key) => emit(op, d, Math.floor(key / 2), !!(key & 1) || key % 2 !== 0));
      });
      if (reg && !split) out.push({ t: 'restore' });
      return out;
    }
    const fmInk = (d, w) => ({ t: 'stroke', d, s: Object.assign(parseColour(state.inkColor), { lw: w, cap: 'round', join: 'round', dash: [] }) });

    /* ======================== 4. What is bent ======================== */
    // The frame round a plate goes, and lines are cut to their clip, so that they end where they are seen to end
    function fmTrim(ops, keepFrame) {
      const out = [], stack = []; let clips = [], rim = null, plain = true;
      ops.forEach(op => { if (op.t === 'clip') { const reg = fmRegion(op.d); if (!reg || !reg.convex) plain = false; } else if (op.t === 'img' || op.t === 'text') plain = false; });
      ops.forEach(op => {
        if (op.t === 'save') { stack.push(clips); if (plain) return; } else if (op.t === 'restore') { clips = stack.pop() || []; if (plain) return; }
        else if (op.t === 'clip') { const reg = fmRegion(op.d); if (reg) { clips = clips.concat(reg); rim = rim || mkClip(reg.loops); } if (plain) return; }
        else if (op.t === 'stroke') {
          if (!keepFrame && rim && !clips.length && mkOnEdge(mkPieces(op.d, MK_TOL), rim)) return;
          if (clips.length) { let list = [op]; clips.forEach(reg => { list = fmApply(list, { region: reg }).filter(x => x.t === 'stroke'); }); out.push(...list); return; }
        } else if (op.t === 'fill' && plain && clips.length) {
          const d = [], rest = []; mtSubs(op.d).forEach(sub => { const box = mtBox(sub.segs), looks = clips.map(reg => reg.look(box)); if (looks.some(v => v < 0)) return; const one = []; mtPath(sub.segs, true, one); if (looks.every(v => v > 0)) d.push(...one); else rest.push(...one); });
          fmLoops(rest, 0.01).forEach(loop => { let pts = loop; clips.forEach(reg => { pts = pts.length > 2 ? mkCutLoop(pts, reg.loops[0]) : pts; }); if (pts.length > 2) d.push(...fmPoly(pts)); });
          if (d.length) out.push({ t: 'fill', d, s: op.s });
          return;
        }
        out.push(op);
      });
      return out;
    }
    const fmLines = ops => ops.reduce((most, op) => (op.t === 'stroke' ? Math.max(most, op.s.lw) : most), 0);
    const fmSize = ops => ops.reduce((sum, op) => sum + (op.subs ? op.subs.reduce((n, sub) => n + sub.segs.length, 0) : op.d ? op.d.length : 0), 0);
    function fmBox(ops) {
      const box = [Infinity, Infinity, -Infinity, -Infinity];
      let clips = []; const stack = [];
      ops.forEach(op => {
        if (op.t === 'save') stack.push(clips); else if (op.t === 'restore') clips = stack.pop() || [];
        if (op.t !== 'clip' && op.t !== 'fill' && op.t !== 'stroke') return;
        let b = mtBox(mtSubs(op.d).flatMap(sub => sub.segs)); if (op.t === 'clip') { clips = clips.concat([b]); return; }
        clips.forEach(c => { b = [Math.max(b[0], c[0]), Math.max(b[1], c[1]), Math.min(b[2], c[2]), Math.min(b[3], c[3])]; });
        if (b[2] >= b[0] && b[3] >= b[1]) { box[0] = Math.min(box[0], b[0]); box[1] = Math.min(box[1], b[1]); box[2] = Math.max(box[2], b[2]); box[3] = Math.max(box[3], b[3]); }
      });
      return box[2] >= box[0] ? box : [-45, -45, 45, 45];
    }
    // The outline a drawing has now: what it is cut to, or the rectangle round it
    function fmOutline(ops) {
      const clip = ops.find(op => op.t === 'clip'); if (clip) return clip.d;
      const b = fmBox(ops); return fmPoly([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]);
    }

    // Has an effect before these changed the drawing? Then it may not repeat any more
    const fmTouched = () => { for (const s of FX.stages) { if (s.id === 'formBend') return false; if (state.fx[s.id] && state.fx[s.id].on) return true; } return false; };
    /**
     * One repeat of the drawing on screen: { A, B, ops } in mm; ops have subs (see mtSubs) in place of d. null when it does not repeat.
     * Every whole shape belongs to the repeat its middle lies in, so that no colour is cut; only long lines are cut.
     */
    function fmCell(info, ops) {
      if (!info.last || fmTouched() || gxAnimating()) return null;
      const key = fmStateKey(fmLines(ops));
      if (FM.cell && FM.cell.key === key && FM.cell.geom === currentGeom) return FM.cell.cell;
      let cell = null;
      try { cell = fmTakeCell(ops); } catch (err) { console.error(err); }
      FM.cell = { key, geom: currentGeom, cell };
      return cell;
    }
    function fmShort(T1, T2) {
      let A = T1, B = T2; const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
      for (let i = 0; i < 60; i++) { if (dot(A, A) > dot(B, B) * (1 + 1e-9)) [A, B] = [B, A]; const n = Math.round(dot(A, B) / dot(A, A)); if (!n) break; B = [B[0] - n * A[0], B[1] - n * A[1]]; }
      if (A[0] < -1e-9) A = [-A[0], -A[1]];
      if (A[0] * B[1] - A[1] * B[0] < 0) B = [-B[0], -B[1]];
      return [A, B];
    }
    function fmTakeCell(ops) {
      const rep = mtRepeat(); if (!rep) return null;
      const [A, B] = fmShort(rep.T1, rep.T2), det = A[0] * B[1] - A[1] * B[0]; if (!(det > 1)) return null;
      const reach = 1.65, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => [reach * (p[0] * A[0] + p[1] * B[0]), reach * (p[0] * A[1] + p[1] * B[1])]), need = Math.max(...corners.map(p => Math.hypot(p[0], p[1]))) + 1;
      const wasAdv = state.adv.plate, wasOwn = state.userStrokes, want = fmLines(ops); let cap = null;
      try {
        state.adv.plate = Object.assign({}, wasAdv, { frame: false }); state.userStrokes = [];
        const field = ppm => mtField(rep, need, corners, state.strapwork || (state.mode === 'generators' && state.generators.celtic.weave), opts => makeCapture(Object.assign(ppm ? { ppm } : {}, opts)));
        cap = field(0);
        const have = cap ? fmLines(cap.ops) : 0;
        // lines are as thick as on the screen, which can be zoomed
        if (have > 0 && want > 0 && state.mode === 'guided' && Math.abs(want / have - 1) > 0.01) cap = field(state.pxPerMM * have / want);
      } finally { state.adv.plate = wasAdv; state.userStrokes = wasOwn; }
      if (!cap || !mtCovers(cap, corners)) return null;
      const toL = [B[1] / det, -A[1] / det, -B[0] / det, A[0] / det, 0, 0], back = [A[0], A[1], B[0], B[1], 0, 0], list = [], marks = [[], []], stack = []; let hidden = false;
      for (const op of cap.ops) {
        if (op.t === 'save') stack.push(hidden); else if (op.t === 'restore') hidden = stack.pop() || false;
        else if (op.t === 'clip') {
          const loops = mkLoops(op.d, MK_TOL), b = mkBox(loops), far = Math.max(...corners.map(p => Math.abs(p[0]))), low = Math.max(...corners.map(p => Math.abs(p[1])));
          if (!loops.length || b.x1 < -far || b.x0 > far || b.y1 < -low || b.y0 > low) hidden = true; else if (!corners.every(p => mkWind(loops, p[0], p[1]))) return null;
        } else if (op.t === 'img') return null;
        else if (hidden) continue;
        else if (op.t === 'text') { const p = fmPut(toL, [op.x, op.y]); marks[0].push(p[0]); marks[1].push(p[1]); list.push({ op, at: p }); }
        else if (op.t === 'fill' || op.t === 'stroke') {
          const item = { op, small: [], large: [] };
          mtSubs(fmAff(op.d, toL)).forEach(sub => {
            const b = mtBox(sub.segs); if (b[2] < -2.4 || b[0] > 2.4 || b[3] < -2.4 || b[1] > 2.4) return;
            if (b[2] - b[0] <= 1.25 && b[3] - b[1] <= 1.25) { const mid = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; marks[0].push(mid[0]); marks[1].push(mid[1]); item.small.push([sub, mid]); }
            else { item.large.push([sub, b]); if (marks[0].length < 40000) sub.segs.forEach(seg => { marks[0].push(seg[0]); marks[1].push(seg[1]); }); }
          });
          if (item.small.length || item.large.length) list.push(item);
        }
      }
      if (!list.length) return null;
      // the repeat begins where the widest gap between the middles is, so that rounding decides nothing
      const [a0, b0] = marks.map(vals => { const all = vals.map(v => v - Math.floor(v)).sort((p, q) => p - q); let wide = -1, at = 0; all.forEach((v, i) => { const next = i + 1 < all.length ? all[i + 1] : all[0] + 1; if (next - v > wide) { wide = next - v; at = v + wide / 2; } }); return at % 1 - 1; });
      const mine = p => p[0] >= a0 && p[0] < a0 + 1 && p[1] >= b0 && p[1] < b0 + 1, square = [a0, b0, a0 + 1, b0 + 1], out = [];
      const mm = segs => segs.map(seg => { const row = []; for (let i = 0; i < seg.length; i += 2) row.push(...fmPut(back, [seg[i], seg[i + 1]])); return row; });
      list.forEach(item => {
        if (item.at) { if (mine(item.at)) out.push(item.op); return; }
        const subs = item.small.filter(x => mine(x[1])).map(x => ({ segs: mm(x[0].segs), closed: x[0].closed }));
        item.large.forEach(([sub, b]) => {
          if (b[2] < square[0] || b[0] > square[2] || b[3] < square[1] || b[1] > square[3]) return;
          if (item.op.t === 'fill') { const segs = mtCutFill(mkFar(mtEnd(sub.segs[sub.segs.length - 1]), sub.segs[0]) ? sub.segs.concat([[...mtEnd(sub.segs[sub.segs.length - 1]), sub.segs[0][0], sub.segs[0][1]]]) : sub.segs, square); if (segs) subs.push({ segs: mm(segs), closed: true }); }
          else mtRuns(sub, square).forEach(part => subs.push({ segs: mm(part.segs), closed: !!part.closed }));
        });
        if (subs.length) out.push({ t: item.op.t, s: item.op.s, subs });
      });
      if (!fmSize(out)) return null;
      return { A, B, det, ops: out, size: fmSize(out), box: fmCellBox(out) };
    }
    const fmCellBox = ops => mtBox(ops.flatMap(op => (op.subs || []).flatMap(sub => sub.segs)));

    // The places of the repeats that reach into the circle of radius reach round (cx, cy), after map. Spreads out from the middle
    function fmPlaces(cell, map, cx, cy, reach) {
      const b = cell.box, seen = new Set(), out = [], most = Math.max(1, Math.floor(FM_MOST / cell.size)), grid = [0, 0.25, 0.5, 0.75, 1];
      const place = (i, j) => [i * cell.A[0] + j * cell.B[0], i * cell.A[1] + j * cell.B[1]];
      const hits = (i, j) => {
        const sh = place(i, j), mid = map((b[0] + b[2]) / 2 + sh[0], (b[1] + b[3]) / 2 + sh[1]); let rad = 0;
        grid.forEach(u => grid.forEach(v => { const q = map(b[0] + (b[2] - b[0]) * u + sh[0], b[1] + (b[3] - b[1]) * v + sh[1]); rad = Math.max(rad, Math.hypot(q[0] - mid[0], q[1] - mid[1])); }));
        return Math.hypot(mid[0] - cx, mid[1] - cy) - rad * 1.05 - reach;
      };
      // walk towards the middle of the target first
      let at = [0, 0], best = hits(0, 0);
      for (let n = 0; n < 200 && best > 0; n++) { const next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(s => [at[0] + s[0], at[1] + s[1]]).map(p => [hits(p[0], p[1]), p]).sort((p, q) => p[0] - q[0])[0]; if (next[0] >= best) break; best = next[0]; at = next[1]; }
      const queue = [at]; seen.add(at.join());
      for (let n = 0; n < queue.length && out.length < most; n++) {
        const [i, j] = queue[n]; if (hits(i, j) > 0) continue;
        out.push([i, j]);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(s => { const p = [i + s[0], j + s[1]], name = p.join(); if (!seen.has(name)) { seen.add(name); queue.push(p); } });
      }
      return out.sort((p, q) => p[1] - q[1] || p[0] - q[0]).map(p => place(p[0], p[1]));
    }

    // More of a plate that never repeats (Penrose), without its frame; or the ops themselves, trimmed
    const fmStateKey = extra => JSON.stringify(state, (k, v) => (TRANSIENT_KEYS.has(k) || k === 'paper' || k === 'fx' || k === 'perspective' ? undefined : v)) + extra;
    // All of a drawing larger or smaller; the lines keep their thickness, but for woven bands
    const fmScaled = (ops, k, bands) => (Math.abs(k - 1) < 1e-6 ? ops : ops.map(op => (op.d ? Object.assign({}, op, { d: fmAff(op.d, [k, 0, 0, k, 0, 0]) }, bands && op.t === 'stroke' ? { s: Object.assign({}, op.s, { lw: op.s.lw * k }) } : {}) : op)));
    function fmWide(info, ops, need, keepFrame) {
      const pat = state.mode === 'guided' ? currentPattern() : null, R = info.R;
      if (info.last && pat && pat.islamic && !pat.single && !fmTouched() && need > R * 1.01) {
        const was = state.adv.plate, bands = !!state.strapwork, want = fmLines(ops), many = need > R * 2.9 ? 5 : 3, own = Object.getOwnPropertyDescriptor(pat, 'build'), build = pat.build, plain = currentGeom.info ? currentGeom.info.edgeMM : 0, take = ppm => makeCapture(Object.assign(ppm ? { ppm } : {}, { tileCount: many, strapwork: bands }));
        const key = fmStateKey(want + ' ' + many); if (FM.wide && FM.wide.key === key && FM.wide.geom === currentGeom) return FM.wide.ops;
        try {
          state.adv.plate = Object.assign({}, was, { frame: false });
          // a Penrose tiling is divided in whole steps, so its large field comes with tiles of another size: listen what size, and scale it back
          let edge = 0; pat.build = function (...args) { const made = build.apply(this, args); edge = made.info ? made.info.edgeMM : 0; return made; };
          let cap = take(0); const have = cap ? fmLines(cap.ops) : 0;
          if (have > 0 && want > 0 && Math.abs(want / have - 1) > 0.01) cap = take(state.pxPerMM * have / want);
          if (cap) { FM.wide = { key, geom: currentGeom, ops: fmTrim(fmScaled(cap.ops, edge > 0 && plain > 0 ? plain / edge : 1, bands), false).map(op => (op.d && op.t !== 'clip' ? Object.assign({}, op, { subs: mtSubs(op.d) }) : op)) }; return FM.wide.ops; }
        } finally { state.adv.plate = was; if (own) Object.defineProperty(pat, 'build', own); else delete pat.build; }
      }
      return fmTrim(ops.filter(op => !info.isGuide(op)), keepFrame);
    }

    /* ======================== 5. Bend the drawing ======================== */
    // A woven band is drawn as lines on top of each other: its thickness has to follow the size of the pattern
    const fmBands = () => (state.mode === 'guided' && !!state.strapwork) || (state.mode === 'generators' && state.generators.activeId === 'celtic-knots' && state.generators.celtic.weave);
    // How the thickness of lines follows the size of the pattern at a place
    const fmGrow = map => (x, y, p) => { const e = 1e-3, q = map(x + e, y), r = map(x, y + e); return Math.max(0.12, Math.min(3, Math.sqrt(Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]))) / e)); };
    function fmBend(ops, P, info) {
      if (!info.last) return ops;
      const R = info.R * P.size / 100, cell = fmCell(info, ops), kind = P.how, strip = ['ring', 'arch', 'spiral', 'coil'].includes(kind);
      const base = cell ? null : fmTrim(ops.filter(op => !info.isGuide(op)), false), box = cell ? null : fmBox(base);
      // the pattern as repeats E1, E2; a drawing that does not repeat stands in copies side by side
      let E1, E2, src = cell;
      if (cell) { const { A, B } = cell; [E1, E2] = P.way === 'b' ? [B, [-A[0], -A[1]]] : P.way === 'diag' ? [[A[0] + B[0], A[1] + B[1]], B] : [A, B]; }
      else { const w = box[2] - box[0], h = box[3] - box[1]; E1 = [w * 1.02, 0]; E2 = [0, h * 1.02]; src = { A: E1, B: E2, ops: base, size: fmSize(base), box }; }
      const lay = (map, places, region, lines) => {
        const wide = P.grow || fmBands() ? fmGrow(map) : null, o = { map, wide, region: region ? fmRegion(region) : null };
        let out;
        if (cell) out = fmApply(src.ops, Object.assign(o, { shifts: places }));
        else {   // a whole drawing with its own clip: copy by copy
          const inner = places.flatMap(sh => [{ t: 'save' }, ...fmApply(src.ops, { shifts: [sh], map, wide }), { t: 'restore' }]);
          out = o.region ? fmApply(inner, { region: o.region }) : inner;
        }
        return P.edge ? out.concat(lines.map(d => fmInk(d, P.edgeW))) : out;
      };
      const pathOf = (corners, map) => { const list = []; corners.forEach((p, i) => { const q = corners[(i + 1) % corners.length], n = 8; for (let k = 0; k < n; k++) fmCurve([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, p[0] + (q[0] - p[0]) * (k + 1) / n, p[1] + (q[1] - p[1]) * (k + 1) / n], [0, 0], map, null, list); }); const d = []; mtPath(list.map(x => x.seg), true, d); return d; };

      if (strip) {
        const mult = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
        const most = Math.max(1, (cell ? 1 : 0.4) * FM_MOST / src.size), slide = [P.sx / 100, P.sy / 100], n = Math.max(1, Math.min(P.n, cell ? P.n : Math.floor(most)));
        if (kind === 'coil') {
          // a ribbon of the pattern along r = a + pitch x (turn / full turn); s is measured along its middle
          const r0 = R * Math.min(0.9, P.inner / 100), rounds = Math.max(1, P.arms), pitch = (R - r0) / (rounds + 1), thick = pitch * (1 - P.gap / 100), a = r0 + pitch / 2, full = rounds * TAU, len = a * full + pitch * full * full / (2 * TAU);
          const e1 = Math.hypot(E1[0], E1[1]), high = Math.abs(E1[0] * E2[1] - E1[1] * E2[0]) / e1, k = thick / (high * P.rows), co = E1[0] / e1, si = E1[1] / e1;
          const roll = (s, v) => { const root = a * a + s * pitch * 2 / TAU, th = root > 0 ? (Math.sqrt(root) - a) * TAU / pitch : s / a, r = a + pitch * th / TAU - v, an = th + (P.turn - 90) * DEG; return [r * Math.cos(an), r * Math.sin(an)]; };
          const places = [];
          const b = src.box, along = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(p => [(p[0] * co + p[1] * si) * k, (-p[0] * si + p[1] * co) * k]), sLo = Math.min(...along.map(p => p[0])), sHi = Math.max(...along.map(p => p[0])), vLo = Math.min(...along.map(p => p[1])), vHi = Math.max(...along.map(p => p[1]));
          for (let j = -P.rows - 4; j <= P.rows + 4; j++) {
            const drift = (E2[0] * co + E2[1] * si) * j, v = high * Math.sign(E1[0] * E2[1] - E1[1] * E2[0]) * j; if ((v + slide[1] * high) * k + vHi < -thick / 2 || (v + slide[1] * high) * k + vLo > thick / 2) continue;
            for (let i = Math.ceil((-sHi / k - drift - slide[0] * e1) / e1), iEnd = Math.floor(((len - sLo) / k - drift - slide[0] * e1) / e1); i <= iEnd && places.length < most; i++) places.push([i * E1[0] + j * E2[0], i * E1[1] + j * E2[1]]);
          }
          const edge = []; { const list = []; for (const [s0, s1, v0, v1, m] of [[0, len, -thick / 2, -thick / 2, rounds * 16], [len, len, -thick / 2, thick / 2, 1], [len, 0, thick / 2, thick / 2, rounds * 16], [0, 0, thick / 2, -thick / 2, 1]]) for (let i = 0; i < m; i++) fmCurve([s0 + (s1 - s0) * i / m, v0 + (v1 - v0) * i / m, s0 + (s1 - s0) * (i + 1) / m, v0 + (v1 - v0) * (i + 1) / m], [0, 0], roll, null, list); mtPath(list.map(x => x.seg), true, edge); }
          // cut to the straight ribbon first: rolled up, what sticks out would lie on the next round
          const toStrip = [co * k, -si * k, si * k, co * k, slide[0] * e1 * k, slide[1] * high * k], box2 = [0, -thick / 2, len, thick / 2], flat = [], open = segs => (mkFar(mtEnd(segs[segs.length - 1]), segs[0]) ? segs.concat([[...mtEnd(segs[segs.length - 1]), segs[0][0], segs[0][1]]]) : segs);
          (cell ? [places] : places.map(sh => [sh])).forEach(list => src.ops.forEach(op => {
            if (op.t !== 'fill' && op.t !== 'stroke') { if (op.d) flat.push(Object.assign({}, op, { d: fmAff(op.d, [toStrip[0], toStrip[1], toStrip[2], toStrip[3], ...fmPut(toStrip, list[0])]) })); else if (op.t !== 'text' && op.t !== 'img') flat.push(op); return; }
            const d = [], subs = op.subs || (op.subs = mtSubs(op.d));
            list.forEach(sh => { const at = fmPut(toStrip, sh), m = [toStrip[0], toStrip[1], toStrip[2], toStrip[3], at[0], at[1]]; subs.forEach(sub => {
              const segs = sub.segs.map(seg => { const row = []; for (let i = 0; i < seg.length; i += 2) row.push(...fmPut(m, [seg[i], seg[i + 1]])); return row; }), b2 = mtBox(segs); if (b2[2] < box2[0] || b2[0] > box2[2] || b2[3] < box2[1] || b2[1] > box2[3]) return;
              if (op.t === 'fill') { const cut = mtCutFill(open(segs), box2); if (cut) mtPath(cut, true, d); } else mtRuns({ segs, closed: sub.closed }, box2).forEach(part => mtPath(part.segs, !!part.closed, d));
            }); });
            if (d.length) flat.push({ t: op.t, d, s: op.s });
          }));
          const wider = P.grow || fmBands() ? fmGrow(roll) : null, out = fmApply(flat, { map: roll, wide: wider ? (x, y, p) => wider(x, y, p) * Math.min(3, k) : null });
          return P.edge ? out.concat(fmInk(edge, P.edgeW)) : out;
        }
        // ring, arch and spiral: once round is the shift V, a whole number of repeats, so the ends meet. Angles stay as they are (w = e^z)
        const arms = kind === 'spiral' ? P.arms : 0, V = [n * E1[0] + arms * E2[0], n * E1[1] + arms * E2[1]], VV = V[0] * V[0] + V[1] * V[1], sweep = kind === 'arch' ? P.sweep * DEG : TAU;
        const u = (x, y) => mult([x, y], [V[0] / VV, -V[1] / VV]), row = u(E2[0], E2[1])[1], corners = [[src.box[0], src.box[1]], [src.box[2], src.box[1]], [src.box[2], src.box[3]], [src.box[0], src.box[3]]].map(p => u(p[0], p[1]));
        // very small rows in the middle would only be black: the hole then stays larger
        const rowsMost = Math.max(1, most / n - 1.5), inner = Math.min(0.95, Math.max(0.01, P.inner / 100)), even = P.keep === 'even' && kind !== 'spiral';
        let hole = even ? inner : Math.max(inner, Math.exp(-sweep * rowsMost * Math.abs(row)));
        const depth = even ? (1 - hole) / (sweep * (1 + hole) / 2) : -Math.log(hole) / sweep, shiftV = slide[1] * row - (cell ? 0 : Math.min(...corners.map(p => p[1])) - 0.012 / n), start = kind === 'arch' ? -Math.PI / 2 - sweep / 2 : -Math.PI / 2 + P.turn * DEG;
        let k = 1, oy = 0;
        if (kind === 'arch') {   // as large as fits, and in the middle of the page
          const ext = []; for (let i = 0; i <= 90; i++) [1, hole].forEach(r => { const an = start + sweep * i / 90; ext.push([r * Math.cos(an), r * Math.sin(an)]); });
          const b = mkBox([ext]); k = Math.min(1 / (b.w / 2), 1 / (b.h / 2), 3); oy = -(b.y0 + b.y1) / 2;
        }
        const rOut = R * k, dy = oy * rOut;
        const map = (x, y) => { const z = u(x, y), v = z[1] + shiftV, r = even ? rOut * (1 - v * sweep * (1 + hole) / 2) : rOut * Math.exp(-sweep * v), an = start + sweep * (z[0] + slide[0] / n); return [r * Math.cos(an), r * Math.sin(an) + dy]; };
        const places = [], im = corners.map(p => p[1]), re = corners.map(p => p[0]), lo = Math.min(...im), hi = Math.max(...im), left = Math.min(...re), right = Math.max(...re), step = u(E1[0], E1[1]);
        const jMax = Math.ceil((depth + 1) / Math.abs(row)) + arms + 4;
        const seen = v => v + hi + shiftV >= 1e-9 && v + lo + shiftV <= depth && (cell || slide[1] !== 0 || (v + lo + shiftV > -1e-9 && (Math.abs(v) < 1e-9 || v + hi + shiftV <= depth + 0.01)));
        if (kind === 'arch') { for (let j = -jMax; j <= jMax; j++) { const z = u(j * E2[0], j * E2[1]); if (!seen(z[1])) continue; const off = z[0] + slide[0] / n; for (let i = Math.ceil((-right - off) * n - 1e-7); i <= Math.floor((1 - left - off) * n + 1e-7); i++) places.push([i * E1[0] + j * E2[0], i * E1[1] + j * E2[1]]); } }
        else for (let j = -jMax - n * arms; j <= jMax + n * arms; j++) for (let i = 0, base2 = Math.floor(-u(j * E2[0], j * E2[1])[0] / (step[0] || 1)) - 1; i <= n * (arms ? 2 : 1) + 2; i++) {
          // each place once: those whose part of the round lies from 0 up to 1
          const m = base2 + i, z = u(m * E1[0] + j * E2[0], m * E1[1] + j * E2[1]); if (z[0] + 1e-7 < 0 || z[0] + 1e-7 >= 1 || !seen(z[1])) continue;
          places.push([m * E1[0] + j * E2[0], m * E1[1] + j * E2[1]]);
        }
        const r1 = rOut * hole;
        if (kind === 'arch') { const d = fmArc([], 0, dy, rOut, start, start + sweep); fmArc(d, 0, dy, r1, start + sweep, start); d.push(['Z']); return lay(map, places, d, [d]); }
        return lay(map, places, fmCircle(rOut).concat(fmCircle(r1, true)), [fmCircle(rOut), fmCircle(r1)]);
      }

      // the whole page bent: size, turn and place of the pattern first
      const first = fmTurned(P.turn, P.zoom / 100, 0, 0), e1 = Math.hypot(E1[0], E1[1]), depth = P.depth / 100 * Math.PI / 2;
      const mx = P.sx / 100 * (cell ? e1 : 2 * info.R), my = P.sy / 100 * (cell ? Math.hypot(E2[0], E2[1]) : 2 * info.R), pre = (x, y) => { const q = fmPut(first, [x + mx, y + my]); return q; };
      const half = cell ? 0 : Math.max(Math.hypot(box[2], box[3]), Math.hypot(box[0], box[1])), one = [[0, 0]];
      const clipRad = cell ? 0 : (() => { const c = base.find(op => op.t === 'clip'), circle = c && fmLoops(c.d).length === 1 ? Math.max(...fmLoops(c.d)[0].map(p => Math.hypot(p[0], p[1]))) : 0; return circle || Math.max(box[2], box[3], -box[0], -box[1]) || half; })();
      if (kind === 'wave') {
        const H = R * P.high / 100, f = TAU * P.waves / (2 * R), ph = P.phase * DEG, side = Math.min(P.amp2, 0.55 / (f * f * Math.max(P.amp, 0.01))), bend = (x, y) => [x + side * Math.sin(f * y), y + P.amp * Math.sin(f * x + ph)], map = (x, y) => { const p = pre(x, y); return bend(p[0], p[1]); };
        if (!cell) { const out = fmApply(fmTrim(ops.filter(op => !info.isGuide(op)), P.edge), { map, wide: P.grow || fmBands() ? fmGrow(map) : null }); return out; }
        const region = pathOf([[-R, -H], [R, -H], [R, H], [-R, H]], bend);
        return lay(map, fmPlaces(cell, map, 0, 0, Math.hypot(R, H) + P.amp + P.amp2), region, [region]);
      }
      if (kind === 'ball') {
        const k = cell ? 1 : R * depth / clipRad / (P.zoom / 100) * (P.zoom / 100), rim = R * Math.sin(depth);
        // beyond the edge the map goes on outwards, so that what crosses the edge can be cut there
        const over = a => (Math.abs(a) <= Math.PI / 2 ? Math.sin(a) : Math.sign(a) * (1 + Math.abs(a) - Math.PI / 2));
        const ball = P.wrap === 'globe'
          ? (x, y) => { const la = y / R, lo = x / R; if (Math.abs(la) >= Math.PI / 2) return [over(lo) * R * 0.0, over(la) * R]; return [R * Math.cos(la) * over(lo), R * Math.sin(la)]; }
          : (x, y) => { const r = Math.hypot(x, y); if (r < 1e-9) return [x, y]; const q = R * over(r / R) / r; return [x * q, y * q]; };
        const map = (x, y) => { const p = pre(x, y); return ball(p[0] * k, p[1] * k); };
        const region = P.wrap === 'globe' ? fmCircle(R) : fmCircle(rim), flat = P.wrap === 'globe' ? R * Math.PI / 2 : R * depth;
        const places = cell ? fmPlaces(cell, (x, y) => { const p = pre(x, y); return [p[0] * k, p[1] * k]; }, 0, 0, P.wrap === 'globe' ? flat * 1.05 : flat) : one;
        const good = P.wrap === 'globe' && cell ? places.filter(sh => { const b = cell.box, mid = pre((b[0] + b[2]) / 2 + sh[0], (b[1] + b[3]) / 2 + sh[1]); return Math.abs(mid[1] / R) < Math.PI / 2; }) : places;
        return lay(map, good, region, [region]);
      }
      // cylinder, seen from the front, or a little from above
      const c = R * 0.72, tilt = P.tilt * DEG, H = R * P.high / 100, ct = Math.cos(tilt), stl = Math.sin(tilt), k = cell ? 1 : c * depth / clipRad;
      const over = a => (Math.abs(a) <= Math.PI / 2 ? Math.sin(a) : Math.sign(a) * (1 + Math.abs(a) - Math.PI / 2)), front = a => (Math.abs(a) <= Math.PI / 2 ? Math.cos(a) : 0);
      const tube = (x, y) => [c * over(x / c), y * ct + c * stl * front(x / c)], map = (x, y) => { const p = pre(x, y); return tube(p[0] * k, p[1] * k); };
      const xEnd = c * depth, yEnd = cell ? H : Math.min(H, clipRad * k), region = pathOf([[-xEnd, -yEnd], [xEnd, -yEnd], [xEnd, yEnd], [-xEnd, yEnd]], tube), lines = [region];
      if (tilt > 0.02 && P.depth === 100) lines.push(fmAff(fmArc([], 0, 0, 1, Math.PI, TAU), [c, 0, 0, c * stl, 0, -yEnd * ct]));   // the far side of the open top
      return lay(map, cell ? fmPlaces(cell, (x, y) => { const p = pre(x, y); return [p[0] * k, p[1] * k]; }, 0, 0, Math.hypot(xEnd, yEnd)) : one, region, lines);
    }

    /* ======================== 6. Change across the page ======================== */
    // How a change grows from 0 to 1
    const fmEaseIn = (kind, v) => (kind === 'late' ? v * v : kind === 'early' ? 1 - (1 - v) * (1 - v) : kind === 'soft' ? v * v * (3 - 2 * v) : kind === 'back' ? 0.5 - 0.5 * Math.cos(TAU * v) : v);
    const fmEaseEnds = { late: [0, 2], early: [2, 0], soft: [0, 0], back: [0, 0], even: [1, 1] };
    // Outside 0 to 1 it goes on in a straight line for a while, so that nothing breaks at the edge of the page
    const fmEase = (kind, t) => (t < 0 ? fmEaseEnds[kind][0] * Math.max(-0.7, t) : t > 1 ? fmEaseIn(kind, 1) + fmEaseEnds[kind][1] * Math.min(0.7, t - 1) : fmEaseIn(kind, t));
    // { map, wide }: the map gives [x, y, how far the change has gone there, 0 to 1]
    function fmVaryMap(P, R) {
      const out = P.dir === 'out', axis = (P.dir === 'tb' ? 90 : P.dir === 'diag' ? 45 : P.dir === 'own' ? P.angle : 0) * DEG, ca = Math.cos(axis), sa = Math.sin(axis), cx = P.cx / 100 * R, cy = P.cy / 100 * R;
      const share = s => fmEase(P.ease, P.flip ? 1 - (out ? s / R : (s / R + 1) / 2) : (out ? s / R : (s / R + 1) / 2)), k = P.sizeTo / 100, zoom = P.zoom / 100, sigma = s => zoom * Math.pow(k, share(s) - 0.5);
      // tables along the way: where a place on the page comes from, and the bent middle line for a turn from side to side
      const N = 1200, L = out ? 4 * R : 6 * R, s0 = out ? 0 : -L / 2, step = L / N, from = new Float64Array(N + 1), way = [[0, 0]], most = 0.97 / (R * 1.02);
      const zero = out ? 0 : N / 2; for (let i = 1; i <= N; i++) { const mid = s0 + (i - 0.5) * step; from[i] = from[i - 1] + step / 6 * (1 / sigma(mid - step / 2) + 4 / sigma(mid) + 1 / sigma(mid + step / 2)); }
      const shift = from[zero]; for (let i = 0; i <= N; i++) from[i] -= shift;
      const sized = k !== 1 || zoom !== 1;
      const ahead = v => {
        if (!sized) return v; if (v <= from[0]) return s0 + (v - from[0]) * sigma(s0); if (v >= from[N]) return s0 + L + (v - from[N]) * sigma(s0 + L);
        let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (from[m] <= v) a = m; else b = m; }
        // cubic between two places of the table, with the slopes that are known
        const h = from[b] - from[a], t = (v - from[a]) / h, p = s0 + a * step, m0 = sigma(p) * h, m1 = sigma(p + step) * h; return p + t * t * (3 - 2 * t) * step + t * (1 - t) * (1 - t) * m0 - t * t * (1 - t) * m1;
      };
      let turn = P.turn * DEG;
      const bends = !out && Math.abs(turn) > 1e-6, slope = s => { const e = 0.01; return (share(s + e) - share(s - e)) / (2 * e); };
      if (bends) { let steep = 0; for (let i = 0; i <= 200; i++) steep = Math.max(steep, Math.abs(slope(-R + 2 * R * i / 200))); if (Math.abs(turn) * steep > most) turn = Math.sign(turn) * most / steep; }   // any more and the pattern would fold over itself
      const head = s => turn * (share(s) - share(0));
      if (bends) { for (let i = 1; i <= N; i++) { const p = s0 + (i - 1) * step, h0 = head(p), h1 = head(p + step / 2), h2 = head(p + step), last = way[i - 1]; way.push([last[0] + step / 6 * (Math.cos(h0) + 4 * Math.cos(h1) + Math.cos(h2)), last[1] + step / 6 * (Math.sin(h0) + 4 * Math.sin(h1) + Math.sin(h2))]); } const mid = way[zero]; way.forEach((p, i) => { way[i] = [p[0] - mid[0], p[1] - mid[1]]; }); }
      const along = s => { const f = Math.max(0, Math.min(N - 1, Math.floor((s - s0) / step))), p = s0 + f * step, d = s - p, h0 = head(p), h1 = head(p + d / 2), h2 = head(s); return [way[f][0] + d / 6 * (Math.cos(h0) + 4 * Math.cos(h1) + Math.cos(h2)), way[f][1] + d / 6 * (Math.sin(h0) + 4 * Math.sin(h1) + Math.sin(h2)), h2]; };
      const wave = P.wave, len = Math.max(4, P.waveL);
      const map = out ? (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy); if (r < 1e-9) return [cx, cy, share(0)];
        const q = ahead(r), e = share(q), an = turn * e + (wave ? wave * e * Math.sin(TAU * q / len) / (q + len / 4) : 0), co = Math.cos(an), si = Math.sin(an), f = q / r;
        return [cx + f * (dx * co - dy * si), cy + f * (dx * si + dy * co), e];
      } : (x, y) => {
        const s1 = x * ca + y * sa, q1 = -x * sa + y * ca, s = ahead(s1), e = share(s); let q = sized ? (P.both ? q1 * sigma(s) : q1 * zoom) : q1; if (wave) q += wave * e * Math.sin(TAU * s / len);
        let px = s, py = q; if (bends) { const c = along(s); px = c[0] - q * Math.sin(c[2]); py = c[1] + q * Math.cos(c[2]); }
        return [px * ca - py * sa, px * sa + py * ca, e];
      };
      const thin = Math.max(0.05, P.w0), thick = Math.max(0.05, P.w1);
      return { map, wide: thin === 1 && thick === 1 ? null : (x, y, p) => thin * Math.pow(thick / thin, Math.max(0, Math.min(1, p[2]))), moves: sized || bends || (out && Math.abs(turn) > 1e-6) || !!wave };
    }
    // How far from the middle the flat pattern is needed, so that it still covers the page when it is changed
    function fmNeed(map, R) { let far = R; for (let i = 0; i < 40; i++) { const co = Math.cos(i * TAU / 40), si = Math.sin(i * TAU / 40); for (let r = 4 * R; r > far; r -= 0.05 * R) { const p = map(r * co, r * si); if (Math.hypot(p[0], p[1]) < R * 1.02) { far = r; break; } } } return far; }
    function fmVary(ops, P, info) {
      if (!info.last) return ops;
      const made = fmVaryMap(P, info.R), { map, moves } = made, wide = !fmBands() ? made.wide : moves ? fmGrow(map) : null, bent = state.fx.formBend && state.fx.formBend.on, fit = state.fx.formFit && state.fx.formFit.on;
      if (!moves) return wide ? ops.flatMap(op => (op.t === 'stroke' && !info.isGuide(op) ? fmApply([op], { map, wide }) : [op])) : ops;
      const cell = !bent && (P.keep || fit) ? fmCell(info, ops) : null, edge = (P.keep || fit) && !bent;
      if (cell || (edge && state.mode === 'guided' && (currentPattern() || {}).islamic && !currentPattern().single)) {
        const outline = fmOutline(ops), region = fit ? null : fmRegion(outline), reach = fit ? fmFitReach(fxParams('formFit'), info.R) : Math.max(...region.loops.flat().map(p => Math.hypot(p[0], p[1])));
        const out = cell ? fmApply(cell.ops, { shifts: fmPlaces(cell, map, 0, 0, reach), map, wide, region }) : fmApply(fmWide(info, ops, Math.max(info.R * 1.02, fmNeed(map, reach)), false), { map, wide, region });
        return P.edge && !fit ? out.concat(fmInk(outline, P.edgeW)) : out;
      }
      const out = fmApply(fmTrim(ops.filter(op => !info.isGuide(op)), P.edge), { map, wide });
      if (!P.page) return out;
      // back into the page when it has grown out of it
      const b = fmBox(out), mid = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], k = Math.min(1, 2 * info.R * 1.02 / Math.max(b[2] - b[0], b[3] - b[1]));
      return k < 0.999 || Math.hypot(mid[0], mid[1]) > 0.5 ? out.map(op => (op.d ? Object.assign({}, op, { d: fmAff(op.d, [k, 0, 0, k, -mid[0] * k, -mid[1] * k]) }) : op.t === 'text' ? Object.assign({}, op, { x: (op.x - mid[0]) * k, y: (op.y - mid[1]) * k, size: op.size * k }) : op)) : out;
    }

    /* ======================== 7. Fit a shape ======================== */
    /* ---------------- letters: from centre lines of this app, or traced from a typeface of the computer ---------------- */
    // The outline where a field of values goes through 0 (inside is above 0), as closed loops
    function fmTrace(val, nx, ny) {
      const next = new Map(), at = new Map(), idOf = (x, y, down) => (y * nx + x) * 2 + (down ? 1 : 0), v = (x, y) => val[y * nx + x];
      const point = (x, y, down) => { const id = idOf(x, y, down); if (!at.has(id)) { const a = v(x, y), b = down ? v(x, y + 1) : v(x + 1, y), t = a / (a - b); at.set(id, down ? [x, y + t] : [x + t, y]); } return id; };
      for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
        const a = v(x, y) > 0, b = v(x + 1, y) > 0, c = v(x + 1, y + 1) > 0, d = v(x, y + 1) > 0; if (a === b && b === c && c === d) continue;
        const top = () => point(x, y, false), right = () => point(x + 1, y, true), low = () => point(x, y + 1, false), left = () => point(x, y, true), go = (p, q) => next.set(p, q);
        // walks with the inside on the same hand everywhere
        const turns = [[a, b, top], [b, c, right], [c, d, low], [d, a, left]].filter(e => e[0] !== e[1]);
        if (turns.length === 2) { const into = turns.find(e => e[0] && !e[1]), outof = turns.find(e => !e[0] && e[1]); go(into[2](), outof[2]()); }
        else { const full = v(x, y) + v(x + 1, y) + v(x + 1, y + 1) + v(x, y + 1) > 0; if (a) { if (full) { go(top(), right()); go(low(), left()); } else { go(top(), left()); go(low(), right()); } } else if (full) { go(right(), low()); go(left(), top()); } else { go(right(), top()); go(left(), low()); } }
      }
      const loops = [];
      while (next.size) { const start = next.keys().next().value, loop = []; let id = start; while (next.has(id)) { loop.push(at.get(id)); const to = next.get(id); next.delete(id); id = to; } if (loop.length > 5) loops.push(loop); }
      return loops;
    }
    const fmThin = (pts, tol) => { if (pts.length < 8) return pts; let far = 0, best = 0; pts.forEach((p, i) => { const d = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]); if (d > far) { far = d; best = i; } }); return mkThin(pts.slice(0, best + 1), tol).concat(mkThin(pts.slice(best).concat([pts[0]]), tol).slice(1, -1)); };
    // Letters as centre lines, 100 high, with their width: the ones of the sheet Display letters of this app
    const FM_GLYPHS = {A:[70,'M0 100L35 0L70 100M13 64H57'],B:[59,'M0 0V100H32A27 27 0 0 0 32 46H0M0 0H28A23 23 0 0 1 28 46'],C:[68,'M68 22C60 8 50 0 38 0C15 0 0 20 0 50C0 80 15 100 38 100C50 100 60 92 68 78'],D:[68,'M0 0V100H24C54 100 68 80 68 50C68 20 54 0 24 0Z'],E:[54,'M54 0H0V100H54M0 48H46'],F:[54,'M54 0H0V100M0 48H44'],G:[72,'M70 20C62 7 52 0 40 0C16 0 0 20 0 50C0 80 16 100 40 100C58 100 72 90 72 68V56H44'],H:[62,'M0 0V100M62 0V100M0 48H62'],I:[0,'M0 0V100'],J:[40,'M40 0V72C40 90 32 100 19 100C8 100 1 93 0 80'],K:[60,'M0 0V100M58 0L0 58M22 36L60 100'],L:[50,'M0 0V100H50'],M:[80,'M0 100V0L40 62L80 0V100'],N:[62,'M0 100V0L62 100V0'],O:[76,'M38 0C14 0 0 20 0 50C0 80 14 100 38 100C62 100 76 80 76 50C76 20 62 0 38 0Z'],P:[57,'M0 100V0H30A27 27 0 0 1 30 54H0'],Q:[76,'M38 0C14 0 0 20 0 50C0 80 14 100 38 100C62 100 76 80 76 50C76 20 62 0 38 0ZM46 70L74 102'],R:[58,'M0 100V0H30A27 27 0 0 1 30 54H0M28 54L58 100'],S:[56,'M54 17C48 6 40 0 28 0C12 0 2 9 2 24C2 52 56 42 56 73C56 90 45 100 28 100C13 100 4 92 0 80'],T:[64,'M0 0H64M32 0V100'],U:[62,'M0 0V66C0 90 12 100 31 100C50 100 62 90 62 66V0'],V:[68,'M0 0L34 100L68 0'],W:[96,'M0 0L24 100L48 22L72 100L96 0'],X:[62,'M0 0L62 100M62 0L0 100'],Y:[64,'M0 0L32 50L64 0M32 50V100'],Z:[62,'M2 0H60L0 100H62'],
      0:[64,'M32 0C12 0 0 20 0 50C0 80 12 100 32 100C52 100 64 80 64 50C64 20 52 0 32 0Z'],1:[26,'M0 20L26 0V100'],2:[57,'M1 25C2 9 13 0 28 0C44 0 55 10 55 26C55 48 26 62 0 100H57'],3:[57,'M2 14C8 5 16 0 27 0C43 0 53 9 53 23C53 38 42 46 26 46C45 46 57 56 57 73C57 90 44 100 27 100C14 100 5 94 0 84'],4:[62,'M46 100V0L0 68H62'],5:[57,'M52 0H8L4 44C12 38 20 36 28 36C46 36 57 49 57 68C57 88 44 100 27 100C14 100 5 94 0 84'],6:[58,'M48 2C20 12 0 40 0 68C0 88 12 100 29 100C46 100 58 87 58 68C58 50 46 37 29 37C14 37 3 48 0 64'],7:[56,'M0 0H56L20 100'],8:[58,'M29 46C13 46 4 36 4 23C4 10 13 0 29 0C45 0 54 10 54 23C54 36 45 46 29 46C11 46 0 58 0 73C0 88 11 100 29 100C47 100 58 88 58 73C58 58 47 46 29 46Z'],9:[58,'M10 98C38 88 58 60 58 32C58 12 46 0 29 0C12 0 0 13 0 32C0 50 12 63 29 63C44 63 55 52 58 36'],
      a:[52,'M52 62C52 45 42 34 26 34C10 34 0 48 0 67C0 86 10 100 26 100C42 100 52 89 52 72M52 34V100'],b:[52,'M0 0V100M0 62C0 45 10 34 26 34C42 34 52 48 52 67C52 86 42 100 26 100C10 100 0 89 0 72'],c:[48,'M48 46C43 38 36 34 27 34C10 34 0 48 0 67C0 86 10 100 27 100C36 100 43 96 48 88'],d:[52,'M52 0V100M52 62C52 45 42 34 26 34C10 34 0 48 0 67C0 86 10 100 26 100C42 100 52 89 52 72'],e:[57,'M2 64H57C57 45 46 34 29 34C11 34 0 48 0 67C0 86 11 100 30 100C40 100 47 97 52 93'],f:[36,'M36 3C32 1 28 0 25 0C16 0 12 7 12 18V100M0 36H32'],g:[52,'M52 62C52 45 42 34 26 34C10 34 0 48 0 67C0 86 10 100 26 100C42 100 52 89 52 72M52 34V108C52 124 42 132 27 132C17 132 9 128 4 121'],h:[46,'M0 0V100M0 62C0 44 10 34 24 34C38 34 46 43 46 60V100'],i:[0,'M0 34V100M0 6V6.1'],j:[20,'M20 34V112C20 125 14 132 2 132M20 6V6.1'],k:[45,'M0 0V100M42 34L0 74M17 58L45 100'],l:[0,'M0 0V100'],m:[80,'M0 34V100M0 60C0 43 8 34 20 34C32 34 40 43 40 58V100M40 60C40 43 48 34 60 34C72 34 80 43 80 58V100'],n:[46,'M0 34V100M0 62C0 44 10 34 24 34C38 34 46 43 46 60V100'],o:[54,'M27 34C10 34 0 48 0 67C0 86 10 100 27 100C44 100 54 86 54 67C54 48 44 34 27 34Z'],p:[52,'M0 34V132M0 62C0 45 10 34 26 34C42 34 52 48 52 67C52 86 42 100 26 100C10 100 0 89 0 72'],q:[52,'M52 34V132M52 62C52 45 42 34 26 34C10 34 0 48 0 67C0 86 10 100 26 100C42 100 52 89 52 72'],r:[33,'M0 34V100M0 64C0 46 10 34 26 34C29 34 31 34 33 35'],s:[44,'M42 45C38 38 31 34 22 34C10 34 2 41 2 51C2 72 44 61 44 82C44 93 35 100 22 100C11 100 4 95 0 87'],t:[37,'M12 8V80C12 94 18 100 27 100C31 100 34 99 37 97M0 36H34'],u:[46,'M0 34V72C0 91 9 100 22 100C36 100 46 90 46 72M46 34V100'],v:[48,'M0 34L24 100L48 34'],w:[76,'M0 34L19 100L38 46L57 100L76 34'],x:[46,'M0 34L46 100M46 34L0 100'],y:[50,'M0 34L25 98M50 34L22 108C17 124 10 131 0 132'],z:[46,'M1 34H44L0 100H46'],
      '!':[0,'M0 0V64M0 97V97.1'],'?':[52,'M0 22C2 8 12 0 26 0C42 0 52 9 52 24C52 44 26 44 26 66M26 97V97.1'],'.':[0,'M0 97V97.1'],'-':[28,'M0 58H28'],'+':[50,'M0 52H50M25 27V77'],'&':[70,'M70 100L16 26C8 12 14 0 28 0C40 0 46 8 46 18C46 38 2 42 2 72C2 90 14 100 30 100C52 100 64 82 68 58'],'#':[60,'M20 0L12 100M50 0L42 100M4 32H60M0 68H56']};
    const FM_ACCENTS = { '\u0301': [18, 'M0 0L18 -14'], '\u0300': [18, 'M0 -14L18 0'], '\u0302': [32, 'M0 0L16 -14L32 0'], '\u0308': [30, 'M0 -7V-7.1M30 -7V-7.1'], '\u0303': [40, 'M0 0C6 -14 14 -14 20 -7C26 0 34 0 40 -14'], '\u0327': [14, 'M8 0V8C16 8 16 22 4 20'] };
    const FM_FONTS = { serif: 'Georgia, "Times New Roman", serif', sans: 'Arial, Helvetica, sans-serif', script: '"Segoe Script", "Brush Script MT", "Snell Roundhand", cursive', mono: '"Courier New", Courier, monospace' };
    // A letter with a thick round line round its centre lines: { loops, wide }, 100 high plus the line
    function fmLetter(sign, heavy) {
      const key = sign + heavy; if (FM.letters.has(key)) return FM.letters.get(key);
      const parts = [...sign.normalize('NFD')], base = FM_GLYPHS[parts[0]]; if (!base) return null;
      const low = /[a-z]/.test(parts[0]), rad = heavy / 2 * (low ? 0.8 : 1), lines = [], add = (d, dx, dy, r) => mtSubs(d).forEach(sub => { const pts = [sub.segs[0].slice(0, 2)]; sub.segs.forEach(seg => { if (seg.length > 4) mkCurvePts(seg.slice(0, 2), ['C', ...seg.slice(2)], 0.05, pts); else pts.push(seg.slice(2)); }); lines.push({ pts: pts.map(p => [p[0] + dx, p[1] + dy]), r }); });
      const marks = parts.slice(1).filter(m => FM_ACCENTS[m]);
      add(fmReadPath(marks.some(m => m !== '\u0327') && /[ij]/.test(parts[0]) ? base[1].split(/(?=M)/)[0] : base[1]), 0, 0, rad);
      marks.forEach(m => { const accent = FM_ACCENTS[m], below = m === '\u0327'; add(fmReadPath(accent[1]), base[0] / 2 - accent[0] / 2, below ? 100 + rad * 0.5 : (low ? 34 : 0) - rad * 1.7 - 5, rad * 0.65); });
      const all = mkBox(lines.map(l => l.pts)), step = 1.25, pad = rad + 3 * step, x0 = all.x0 - pad, y0 = all.y0 - pad, nx = Math.ceil((all.w + 2 * pad) / step) + 1, ny = Math.ceil((all.h + 2 * pad) / step) + 1, val = new Float32Array(nx * ny);
      // how deep each place lies in the line; only near the line does it matter
      val.fill(-1);
      lines.forEach(({ pts, r }) => { for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], bx = pts[i][0] - ax, by = pts[i][1] - ay, q = bx * bx + by * by, far = r + 2.5 * step, xa = Math.max(0, Math.floor((Math.min(ax, ax + bx) - far - x0) / step)), xb = Math.min(nx - 1, Math.ceil((Math.max(ax, ax + bx) + far - x0) / step)), ya = Math.max(0, Math.floor((Math.min(ay, ay + by) - far - y0) / step)), yb = Math.min(ny - 1, Math.ceil((Math.max(ay, ay + by) + far - y0) / step));
        for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const px = x0 + x * step - ax, py = y0 + y * step - ay, t = q > 0 ? Math.max(0, Math.min(1, (px * bx + py * by) / q)) : 0, dx = px - t * bx, dy = py - t * by, v = r - Math.sqrt(dx * dx + dy * dy); if (v > val[y * nx + x] || (val[y * nx + x] === -1 && v > -2.5 * step)) val[y * nx + x] = v || 1e-6; }
      } });
      const made = { wide: base[0], loops: fmTrace(val, nx, ny).map(loop => fmThin(loop.map(p => [x0 + p[0] * step, y0 + p[1] * step]), 0.04)) };
      FM.letters.set(key, made); if (FM.letters.size > 200) FM.letters.delete(FM.letters.keys().next().value);
      return made;
    }
    // Loops as a short text in tenths of a mm, and back
    const fmPack = loops => loops.map(pts => pts.map(p => Math.round(p[0] * 20) + ',' + Math.round(p[1] * 20)).join(' ')).join(';');
    const fmUnpack = text => String(text || '').split(';').map(part => part.trim().split(/\s+/).map(pair => pair.split(',').map(v => +v / 20)).filter(p => p.length === 2 && p.every(Number.isFinite))).filter(pts => pts.length > 2);
    // Letters of a typeface, traced from a picture of them. In a page only
    function fmFontLoops(text, font) {
      if (typeof document === 'undefined' || !document.createElement) return [];
      const cv = document.createElement('canvas'), c = cv.getContext && cv.getContext('2d'), size = Math.max(110, Math.min(420, Math.round(1600 / text.length))); if (!c) return [];
      const face = `bold ${size}px ${FM_FONTS[font] || FM_FONTS.serif}`; c.font = face; const wide = c.measureText(text).width || 10, W = Math.min(4000, Math.ceil(wide + size)), H = Math.ceil(size * 1.8); cv.width = W; cv.height = H;
      c.font = face; c.fillStyle = '#000'; c.textBaseline = 'alphabetic'; c.fillText(text, size / 2, size * 1.25);
      const pix = c.getImageData(0, 0, W, H); if (!pix || !pix.data || pix.data.length < W * H * 4) return [];
      const val = new Float32Array(W * H); for (let i = 0; i < W * H; i++) val[i] = pix.data[i * 4 + 3] / 255 - 0.5 || 1e-6;
      return fmTrace(val, W, H).filter(pts => Math.abs(mkArea(pts)) > 4);
    }
    function fmText(P) {
      const text = String(P.text || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 14); if (!text) return null;
      if (P.font !== 'block') {
        // kept with the settings, so that a computer without this typeface shows the same letters
        const name = P.font + '|' + text + '|'; if (String(P.glyph).startsWith(name)) return fmUnpack(P.glyph.slice(name.length));
        const loops = fmFontLoops(text, P.font); if (!loops.length) return null;
        const b = mkBox(loops), k = 90 / Math.hypot(b.w, b.h), kept = fmPack(loops.map(pts => fmThin(pts.map(p => [(p[0] - (b.x0 + b.x1) / 2) * k, (p[1] - (b.y0 + b.y1) / 2) * k]), 0.05)));
        if (state.fx.formFit && state.fx.formFit.text === P.text && state.fx.formFit.font === P.font) state.fx.formFit = Object.assign({}, state.fx.formFit, { glyph: name + kept });
        return fmUnpack(kept);
      }
      const heavy = P.heavy, gap = heavy * 0.35 + 4, out = []; let x = 0;
      for (const sign of text) { if (sign === ' ') { x += 40; continue; } const made = fmLetter(sign, heavy); if (!made) continue; made.loops.forEach(pts => out.push(pts.map(p => [p[0] + x, p[1]]))); x += made.wide + heavy + gap; }
      return out.length ? out : null;
    }
    // Loops one inside the other: the first is filled, the next a hole, and so on
    function fmNest(loops) { return loops.map((pts, i) => { const p = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], deep = loops.reduce((n, other, j) => n + (j !== i && mkWind([other], p[0], p[1]) ? 1 : 0), 0); return (mkArea(pts) > 0) === (deep % 2 === 0) ? pts : pts.slice().reverse(); }); }

    /* ---------------- the shapes, as large as fits in a circle of radius 1 ---------------- */
    // A closed curve through points: corners of more than 50 degrees stay corners
    function fmSmooth(pts, look) {
      const n = pts.length; if (look === 'sharp' || n < 4) return fmPoly(pts);
      const sharp = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1]; return look !== 'round' && Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) > 50 * DEG; }), d = [['M', pts[0][0], pts[0][1]]];
      const lead = (i, to) => { if (sharp[i]) return [0, 0]; const a = pts[(i + n - 1) % n], p = pts[i], b = pts[(i + 1) % n], la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, w = to / (la + lb) / 3; return [(p[0] - a[0]) * lb / la * w + (b[0] - p[0]) * la / lb * w, (p[1] - a[1]) * lb / la * w + (b[1] - p[1]) * la / lb * w]; };
      pts.forEach((p, i) => { const j = (i + 1) % n, q = pts[j], long = Math.hypot(q[0] - p[0], q[1] - p[1]), u = lead(i, long), v = lead(j, long); if (sharp[i] && sharp[j]) { if (j) d.push(['L', q[0], q[1]]); } else d.push(['C', p[0] + u[0], p[1] + u[1], q[0] - v[0], q[1] - v[1], q[0], q[1]]); });
      return d.concat([['Z']]);
    }
    const fmRing = (n, r, a0) => Array.from({ length: n }, (_, i) => [r * Math.cos(a0 + i * TAU / n), r * Math.sin(a0 + i * TAU / n)]);
    function fmShape(P) {
      const n = Math.round(P.points), deep = P.deep / 100, up = -Math.PI / 2;
      switch (P.shape) {
        case 'square': return fmPoly(fmRing(4, 1, Math.PI / 4));
        case 'hex': return fmPoly(fmRing(6, 1, up));
        case 'poly': return fmPoly(fmRing(Math.max(3, n), 1, n % 2 ? up : up + Math.PI / n));
        case 'star': return fmPoly(Array.from({ length: 2 * n }, (_, i) => { const r = i % 2 ? Math.max(0.08, Math.cos(Math.PI / n) * (1 - 0.9 * deep)) : 1, a = up + i * Math.PI / n; return [r * Math.cos(a), r * Math.sin(a)]; }));
        case 'flower': {   // round petals: circles that stand in a ring, joined where they cross
          const half = Math.PI / n, s = Math.sin(half), rho = s * (1 + 1.6 * (1 - deep) * (1 - s) + 0.03), c = Math.cos(half) + Math.sqrt(Math.max(0, rho * rho - s * s)), d = [];
          for (let i = 0; i < n; i++) { const a = up + i * TAU / n, open = Math.atan2(c * s, c * Math.cos(half) - 1); fmArc(d, Math.cos(a), Math.sin(a), rho, a - open, a + open); }
          return d.concat([['Z']]);
        }
        case 'arch': { const a = 0.62, s = 0.2, d = [['M', -a, 1.27], ['L', -a, s]]; fmArc(d, a, s, 2 * a, Math.PI, Math.PI * 4 / 3); fmArc(d, -a, s, 2 * a, -Math.PI / 3, 0); return d.concat([['L', a, 1.27], ['Z']]); }
        case 'round': { const d = [['M', -0.6, 1]]; fmArc(d, 0, -0.3, 0.6, Math.PI, TAU); return d.concat([['L', 0.6, 1], ['Z']]); }
        case 'heart': return [['M', 0, -0.5], ['C', -0.12, -0.92, -0.98, -1.05, -1, -0.32], ['C', -1.01, 0.18, -0.42, 0.52, 0, 1], ['C', 0.42, 0.52, 1.01, 0.18, 1, -0.32], ['C', 0.98, -1.05, 0.12, -0.92, 0, -0.5], ['Z']];
        case 'drop': { const r = 0.6, y = 0.4, tip = -1, a = Math.asin(r / (y - tip)), d = [['M', 0, tip]]; fmArc(d, 0, y, r, -a, Math.PI + a); return d.concat([['Z']]); }
        case 'text': { const loops = fmText(P); return loops ? loops.flatMap(pts => fmPoly(pts)) : null; }
        case 'svg': {
          let loops = []; const typed = String(P.path || '').trim();
          if (typed) loops = fmLoops(fmUnit(fmReadPath(typed)), 0.0008); else loops = fmUnpack(P.svg);
          return loops.length ? fmNest(loops).flatMap(pts => fmPoly(pts)) : null;
        }
        default: return fmCircle(1);
      }
    }
    // Moved and scaled to fit the circle of radius 1 round the centre
    function fmUnit(d) {
      const subs = mtSubs(d).filter(sub => sub.segs.length); if (!subs.length) return [];
      const b = mtBox(subs.flatMap(sub => sub.segs)), rough = Math.max(b[2] - b[0], b[3] - b[1]) || 1, loops = mkLoops(fmAff(d, [100 / rough, 0, 0, 100 / rough, 0, 0]), 0.05); if (!loops.length) return [];
      const box = mkBox(loops), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, r = Math.max(...loops.flat().map(p => Math.hypot(p[0] - cx, p[1] - cy))) || 1, k = 100 / rough / r;
      return fmAff(d, [k, 0, 0, k, -cx / r, -cy / r]);
    }
    // The outline on the page in mm: { d, m } (m: what puts a drawn outline there), or null while there is none
    function fmFitShape(P, R) {
      const m = fmTurned(P.turn, P.size / 100, 0, 0); m[0] *= P.wide / 100; m[1] *= P.wide / 100;
      if (P.shape === 'own') { const pts = fmOwn(P.own); return pts.length > 2 ? { d: fmAff(fmSmooth(pts, P.soft), m), m } : null; }
      const key = JSON.stringify([P.shape, P.points, P.deep, P.text, P.font, P.heavy, P.path, P.svg, P.glyph]); let unit = FM.shapes.get(key);
      if (!unit) { const raw = fmShape(P); if (!raw || !raw.length) return null; unit = fmUnit(raw); if (!unit.length) return null; FM.shapes.set(key, unit); if (FM.shapes.size > 20) FM.shapes.delete(FM.shapes.keys().next().value); }
      const k = R * 0.999; return { d: fmAff(unit, [m[0] * k, m[1] * k, m[2] * k, m[3] * k, 0, 0]), m };
    }
    // A shape made smaller (d > 0) or larger, as a path
    function fmMove(path, by) {
      const loops = fmLoops(path, 0.01), flip = loops.length && mkArea(loops.slice().sort((p, q) => Math.abs(mkArea(q)) - Math.abs(mkArea(p)))[0]) < 0, outer = [], holes = [];
      loops.forEach(pts => ((mkArea(pts) < 0) === !!flip ? outer : holes).push(pts));
      return outer.flatMap(pts => makeOffset(pts, by, { holes: holes.filter(h => mkWind([pts], h[0][0], h[0][1])), round: by < 0 })).flatMap(pts => fmPoly(pts));
    }
    // How far from the middle of the page pattern is needed, before the pattern itself is moved and turned
    function fmFitReach(P, R) { const made = fmFitShape(P, R), back = fmInverse(fmTurned(P.pTurn, P.pSize / 100, P.pX, P.pY)); return P.out || !made ? R * 1.5 : Math.max(...fmLoops(made.d, 0.1).flat().map(p => { const q = fmPut(back, p); return Math.hypot(q[0], q[1]); })); }

    function fmFit(ops, P, info) {
      if (!info.last) return ops;
      const shape = fmFitShape(P, info.R); if (!shape) return ops;
      const m = fmTurned(P.pTurn, P.pSize / 100, P.pX, P.pY), before = (state.fx.formBend && state.fx.formBend.on) || (state.fx.formVary && state.fx.formVary.on), cell = P.cover && !before ? fmCell(info, ops) : null;
      const map = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], still = P.pTurn === 0 && P.pSize === 100 && P.pX === 0 && P.pY === 0, grow = (P.grow || fmBands()) && P.pSize !== 100 ? () => P.pSize / 100 : null;
      const reach = fmFitReach(P, info.R), outline = fmOutline(ops);
      let cut = P.gap > 0 ? fmMove(shape.d, P.gap) : shape.d; if (!cut.length) return P.edge ? [fmInk(shape.d, P.edgeW)] : [];
      if (P.out) {   // the shape is left open in the drawing
        const page = fmLoops(outline, 0.01), around = P.gap > 0 ? fmMove(shape.d, -P.gap) : shape.d, turnRound = (loops, plus) => (mkArea(loops.slice().sort((p, q) => Math.abs(mkArea(q)) - Math.abs(mkArea(p)))[0]) > 0) === plus ? loops : loops.map(pts => pts.slice().reverse());
        const net = mkRegion([turnRound(page, true), turnRound(fmLoops(around), true)], (a, b) => a !== 0 && b === 0, 0.002);
        cut = net.flatMap(s => [s.pts, ...s.holes]).flatMap(pts => fmPoly(pts)); if (!cut.length) return [];
      }
      const region = fmRegion(cut); if (!region) return ops;
      const src = cell ? null : fmWide(info, ops, P.cover && !before ? reach : 0, false), out = fmApply(cell ? cell.ops : src, { shifts: cell ? fmPlaces(cell, map, 0, 0, P.out ? info.R * 1.5 : Math.max(...region.loops.flat().map(p => Math.hypot(p[0], p[1])))) : null, map: still ? null : map, wide: grow, region });
      if (P.edge) {
        out.push(fmInk(shape.d, P.edgeW));
        if (P.out) out.push(fmInk(outline, P.edgeW));
        if (P.twice > 0) { const more = fmMove(shape.d, P.out ? P.twice : -P.twice); if (more.length) out.push(fmInk(more, P.edgeW)); }
      }
      return out;
    }

    /* ---------------- the outline drawn by hand ---------------- */
    const fmOwn = text => String(text || '').trim().split(/\s+/).map(pair => pair.split(',').map(v => +v / 10)).filter(p => p.length === 2 && p.every(Number.isFinite));
    const fmOwnText = pts => pts.map(p => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10)).join(' ');
    function fmKeep(text) { FM.undo.push(state.fx.formFit.own || ''); if (FM.undo.length > 60) FM.undo.shift(); fxSet('formFit', { own: text }); }
    canvasTool({
      id: 'formFit', active: () => !!FM.mode && FX.modes.includes(state.mode) && !!state.fx.formFit && state.fx.formFit.on, cursor: () => (FM.mode === 'move' ? 'move' : 'crosshair'),
      back() { const P = fxParams('formFit'), m = fmTurned(P.turn, P.size / 100, 0, 0); m[0] *= P.wide / 100; m[1] *= P.wide / 100; return m; },
      down(p, ev, view) {
        const P = fxParams('formFit');
        if (FM.mode === 'move') { FM.grab = { p, x: P.pX, y: P.pY }; return true; }
        const q = fmPut(fmInverse(this.back()), p), pts = fmOwn(P.own), near = 9 / view.scale; let hit = -1, best = near;
        pts.forEach((r, i) => { const d = Math.hypot(r[0] - q[0], r[1] - q[1]); if (d < best) { best = d; hit = i; } });
        FM.grab = { hit, was: P.own }; FM.live = hit >= 0 ? pts : [q]; return true;
      },
      move(p) {
        const P = fxParams('formFit'); if (!FM.grab) return;
        const lim = v => Math.max(-90, Math.min(90, Math.round(v * 2) / 2));
        if (FM.mode === 'move') { fxSet('formFit', { pX: lim(FM.grab.x + p[0] - FM.grab.p[0]), pY: lim(FM.grab.y + p[1] - FM.grab.p[1]) }); return; }
        const q = fmPut(fmInverse(this.back()), p);
        if (FM.grab.hit >= 0) FM.live[FM.grab.hit] = q; else { const last = FM.live[FM.live.length - 1]; if (Math.hypot(q[0] - last[0], q[1] - last[1]) > 0.4) FM.live.push(q); }
      },
      up() {
        const grab = FM.grab, live = FM.live; FM.grab = null; FM.live = null; if (FM.mode === 'move' || !grab || !live) return;
        const text = grab.hit >= 0 ? fmOwnText(live) : fmOwnText(fmOwn(grab.was).concat(live.length > 2 ? mkThin(live, 0.35) : live.slice(-1))); if (text !== grab.was) fmKeep(text);
      },
      overlay(c, view) {
        if (FM.mode !== 'draw') return;
        const m = this.back(), old = fmOwn(state.fx.formFit.own), pts = (FM.live && FM.grab && FM.grab.hit >= 0 ? FM.live : old.concat(FM.live || [])).map(p => fmPut(m, p)), k = view.scale; if (!pts.length) return;
        c.lineWidth = 1.5; c.strokeStyle = '#1f4e8c'; c.setLineDash([5, 4]); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0] * k, p[1] * k) : c.moveTo(p[0] * k, p[1] * k))); if (pts.length > 2) c.closePath(); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#fffaf0'; pts.forEach((p, i) => { if (pts.length > 80 && i % Math.ceil(pts.length / 80)) return; c.beginPath(); c.arc(p[0] * k, p[1] * k, 4, 0, TAU); c.fill(); c.stroke(); });
      }
    });

    /* ---------------- an outline from an SVG file ---------------- */
    function fmReadSVG(text) {
      const doc = new DOMParser().parseFromString(text, 'image/svg+xml'), out = [], num = (el, name) => parseFloat(el.getAttribute(name)) || 0;
      const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
      const matrix = str => { let m = [1, 0, 0, 1, 0, 0]; for (const [, name, args] of String(str || '').matchAll(/(\w+)\s*\(([^)]*)\)/g)) { const v = (args.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(Number); if (name === 'matrix' && v.length === 6) m = mul(m, v); else if (name === 'translate') m = mul(m, [1, 0, 0, 1, v[0] || 0, v[1] || 0]); else if (name === 'scale') m = mul(m, [v[0], 0, 0, v[1] == null ? v[0] : v[1], 0, 0]); else if (name === 'rotate') { const r = fmTurned(v[0] || 0, 1), x = v[1] || 0, y = v[2] || 0; m = mul(mul(mul(m, [1, 0, 0, 1, x, y]), r), [1, 0, 0, 1, -x, -y]); } else if (name === 'skewX') m = mul(m, [1, 0, Math.tan(v[0] * DEG), 1, 0, 0]); else if (name === 'skewY') m = mul(m, [1, Math.tan(v[0] * DEG), 0, 1, 0, 0]); } return m; };
      const walk = (el, m) => {
        const tag = (el.localName || '').toLowerCase(); if (['defs', 'clippath', 'mask', 'symbol', 'marker', 'pattern', 'metadata', 'text', 'style', 'script'].includes(tag)) return;
        const own = mul(m, matrix(el.getAttribute && el.getAttribute('transform'))); let d = null;
        if (tag === 'path') d = fmReadPath(el.getAttribute('d'));
        else if (tag === 'polygon' || tag === 'polyline') { const v = (el.getAttribute('points') || '').match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [], pts = []; for (let i = 0; i + 1 < v.length; i += 2) pts.push([+v[i], +v[i + 1]]); if (pts.length > 2) d = fmPoly(pts); }
        else if (tag === 'rect') { const x = num(el, 'x'), y = num(el, 'y'), w = num(el, 'width'), h = num(el, 'height'); if (w > 0 && h > 0 && !/%/.test((el.getAttribute('width') || '') + (el.getAttribute('height') || ''))) d = fmPoly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); }
        else if (tag === 'circle' || tag === 'ellipse') { const rx = num(el, tag === 'circle' ? 'r' : 'rx'), ry = num(el, tag === 'circle' ? 'r' : 'ry'); if (rx > 0 && ry > 0) d = fmAff(fmCircle(1), [rx, 0, 0, ry, num(el, 'cx'), num(el, 'cy')]); }
        if (d && d.length) out.push(...fmAff(d, own));
        [...(el.children || [])].forEach(child => walk(child, own));
      };
      if (doc.documentElement && !doc.querySelector('parsererror')) walk(doc.documentElement, [1, 0, 0, 1, 0, 0]);
      return out;
    }
    // Kept short enough for a link: loops within a circle of 45 mm, to 0.05 mm
    function fmPackPath(d) {
      const loops = fmLoops(fmAff(fmUnit(d), [45, 0, 0, 45, 0, 0]), 0.01).filter(pts => Math.abs(mkArea(pts)) > 0.05); let tol = 0.03, thin = loops;
      do { thin = loops.map(pts => fmThin(pts, tol)); tol *= 1.6; } while (thin.reduce((n, pts) => n + pts.length, 0) > 1200 && tol < 2);
      return fmPack(thin.filter(pts => pts.length > 2));
    }
    function fmFitPanel(host) {
      const box = document.createElement('div'); box.className = 'space-y-1'; box.id = 'form-fit-more';
      const note = document.createElement('p'); note.className = 'text-[11px] text-amber-100/70 leading-snug';
      const grid = document.createElement('div'); grid.className = 'grid grid-cols-2 gap-1 font-mono-tech text-[11px]';
      const button = (label, title, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn py-1 px-1 rounded'; b.textContent = label; b.title = title; b.addEventListener('click', run); grid.appendChild(b); return b; };
      const mode = name => { FM.mode = FM.mode === name ? '' : name; if (!FM.mode && canvas && canvas.style) { canvas.style.cursor = ''; canvas.style.touchAction = ''; } fxSet('formFit', Object.assign({ on: true }, name === 'draw' && FM.mode ? { shape: 'own' } : {})); };
      const drawB = button('Draw the outline', 'Drag on the drawing for a free line, click for a corner. Drag a white dot to move it. The outline closes by itself.', () => mode('draw'));
      const moveB = button('Move the pattern', 'Drag on the drawing to choose what part of the pattern shows in the shape.', () => mode('move'));
      const undoB = button('Undo', 'Takes back the last change to the drawn outline.', () => { if (FM.undo.length) fxSet('formFit', { own: FM.undo.pop() }); else fxSet('formFit', { own: fmOwnText(fmOwn(state.fx.formFit.own).slice(0, -1)) }); });
      const clearB = button('Rub out', 'Rubs out the drawn outline. Undo brings it back.', () => fmKeep(''));
      const file = document.createElement('input'); file.type = 'file'; file.accept = '.svg'; file.hidden = true;
      const fileB = button('Open an SVG file…', 'Takes the closed outlines of a drawing in an SVG file as the shape.', () => { file.value = ''; file.click(); });
      file.addEventListener('change', () => {
        const got = file.files && file.files[0]; if (!got) return;
        got.text().then(text => { const kept = fmPackPath(fmReadSVG(text)); if (!kept) { showToast('There is no closed outline in this file.'); return; } fxSet('formFit', { on: true, shape: 'svg', path: '', svg: kept }); }).catch(() => showToast('This file could not be read.'));
      });
      box.append(note, grid, file); host.appendChild(box);
      const show = () => {
        const P = fxParams('formFit'), own = P.shape === 'own', count = fmOwn(P.own).length; if (!P.on) FM.mode = ''; if (FM.mode === 'draw' && !own) FM.mode = '';
        drawB.textContent = FM.mode === 'draw' ? 'Stop drawing' : 'Draw the outline'; moveB.textContent = FM.mode === 'move' ? 'Stop moving' : 'Move the pattern';
        [[drawB, 'draw'], [moveB, 'move']].forEach(([b, name]) => b.setAttribute('aria-pressed', String(FM.mode === name)));
        undoB.disabled = !own || (!FM.undo.length && !count); clearB.disabled = !own || !count; [undoB, clearB].forEach(b => b.classList.toggle('hidden', !own));
        note.textContent = own && count < 3 ? 'No outline yet: press “Draw the outline” and draw round the part you want.' : P.shape === 'svg' && !P.svg && !String(P.path).trim() ? 'No outline yet: open an SVG file, or paste its path data under Advanced.' : '';
        note.classList.toggle('hidden', !note.textContent);
      };
      FX.sync.push(show); host.addEventListener('change', show); show();
    }

    /* ======================== 8. The settings ======================== */
    const fmNote = text => host => { const p = document.createElement('p'); p.className = 'text-[11px] text-amber-100/70 leading-snug'; p.textContent = text; host.insertBefore(p, host.children && host.children[1] ? host.children[1] : null); };
    const fmIs = (...kinds) => P => kinds.includes(P.how);
    fxStage({
      id: 'formBend', name: 'Bend the drawing', order: 31, tip: 'Bends the finished drawing round a ring, into an arch, a wave or a spiral, or onto a ball or a cylinder.',
      params: [
        gS('how', 'Bend it', 'ring', [['ring', 'Round a ring'], ['arch', 'Into an arch'], ['spiral', 'Into a spiral'], ['coil', 'As a rolled-up ribbon'], ['wave', 'Along a wave'], ['ball', 'Onto a ball'], ['cylinder', 'Onto a cylinder']], { tip: 'What the flat drawing is bent into. Straight lines become true curves, and lines that met still meet.' }),
        gR('n', 'Repeats round', 12, 3, 72, 1, { on: fmIs('ring', 'arch', 'spiral'), tip: 'How many times the pattern comes round. It is always a whole number, so that a ring closes without a seam. A very full drawing gets fewer.' }),
        gR('inner', 'Size of the hole (%)', 35, 1, 90, 1, { on: fmIs('ring', 'arch', 'spiral', 'coil'), tip: 'How wide the open middle is, compared with the outside. It stays larger when the pieces in it would become too many to draw.' }),
        gR('sweep', 'Width of the arch (°)', 180, 30, 330, 5, { on: fmIs('arch'), tip: 'How far the arch goes round. 180 is half a circle.' }),
        gR('arms', 'Arms, or rounds of the ribbon', 3, 1, 12, 1, { on: fmIs('spiral', 'coil'), tip: 'By how many rows the spiral climbs in one round, or how often the ribbon goes round.' }),
        gR('amp', 'Height of the wave (mm)', 8, 0, 30, 0.5, { on: fmIs('wave'), tip: 'How far the pattern is pushed up and down.' }),
        gR('waves', 'Number of waves', 2, 0.5, 8, 0.5, { on: fmIs('wave'), tip: 'How many full waves there are from left to right.' }),
        gR('depth', 'How far round (%)', 100, 20, 100, 1, { on: fmIs('ball', 'cylinder'), tip: 'How much of the front half is covered. At 100 the pattern reaches the edge, where it is seen from the side and looks narrow.' }),
        gR('size', 'Size (%)', 100, 30, 200, 1, { adv: true, tip: 'Makes the bent drawing smaller or larger on the page.' }),
        gR('sx', 'Slide the pattern along (%)', 0, -100, 100, 1, { adv: true, tip: 'Moves the pattern along the bend, measured in repeats of the pattern.' }),
        gR('sy', 'Slide the pattern across (%)', 0, -100, 100, 1, { adv: true, tip: 'Moves the pattern across the bend, so that the edges cut it in another place.' }),
        gR('turn', 'Turn (°)', 0, -180, 180, 1, { adv: true, on: P => P.how !== 'arch', tip: 'Turns the ring or the spiral. For a wave, a ball and a cylinder it turns the pattern before it is bent.' }),
        gS('way', 'Which way of the pattern goes round', 'a', [['a', 'The first'], ['b', 'The second'], ['diag', 'Slantwise']], { adv: true, on: fmIs('ring', 'arch', 'spiral', 'coil'), tip: 'A repeating pattern can be laid round in several directions. Each gives another ring.' }),
        gS('keep', 'Rows towards the middle', 'shrink', [['shrink', 'Grow smaller, stars keep their shape'], ['even', 'Stay equally high']], { adv: true, on: fmIs('ring', 'arch'), tip: 'Smaller rows keep every angle of the pattern. Equal rows are pressed together more and more towards the middle.' }),
        gR('rows', 'Rows of the pattern in the ribbon', 1, 1, 6, 1, { adv: true, on: fmIs('coil'), tip: 'How many rows of the pattern lie side by side in the ribbon. More rows make the pattern smaller.' }),
        gR('gap', 'Space between the rounds (%)', 18, 0, 70, 1, { adv: true, on: fmIs('coil'), tip: 'How much of the way from one round to the next is left open.' }),
        gR('high', 'Height (%)', 80, 10, 100, 1, { adv: true, on: fmIs('wave', 'cylinder'), tip: 'How high the waving strip or the cylinder is. A drawing that does not repeat keeps its own height in a wave.' }),
        gR('amp2', 'Second wave, sideways (mm)', 0, 0, 20, 0.5, { adv: true, on: fmIs('wave'), tip: 'Pushes the pattern to the left and right as well, which looks like cloth. It stops before the cloth would fold.' }),
        gR('phase', 'Where the wave begins (°)', 0, -180, 180, 5, { adv: true, on: fmIs('wave'), tip: 'Moves the tops of the wave to the left or right.' }),
        gR('tilt', 'Seen from above (°)', 15, 0, 60, 1, { adv: true, on: fmIs('cylinder'), tip: 'At 0 the cylinder is seen straight from the front and has a flat top. More shows the top as an oval.' }),
        gS('wrap', 'How it lies on the ball', 'middle', [['middle', 'Stretched from the middle'], ['globe', 'Like the map on a globe']], { adv: true, on: fmIs('ball'), tip: 'From the middle it bends the same way in every direction. As on a globe the sides draw together at the top and the bottom.' }),
        gR('zoom', 'Size of the pattern (%)', 100, 20, 300, 5, { adv: true, on: fmIs('wave', 'ball', 'cylinder'), tip: 'Makes the pattern smaller or larger before it is bent.' }),
        gB('grow', 'Lines as thick as the pattern is large', true, { adv: true, tip: 'Lines grow thinner where the pattern grows smaller. Switched off, they keep the same thickness everywhere.' }),
        gB('edge', 'Line round the edge', true, { adv: true, tip: 'Draws the outline of the bent drawing.' }),
        gR('edgeW', 'Thickness of that line (mm)', 0.5, 0.1, 3, 0.1, { adv: true, on: P => P.edge, tip: 'How thick the line round the edge is.' })
      ],
      run: fmBend, panel: fmNote('It shows on the finished drawing, the last step. A pattern that repeats fills the whole form; any other drawing stands round the ring in copies.')
    });
    const fmThis = P => P.sizeTo !== 100 || P.zoom !== 100 || P.turn !== 0 || P.wave !== 0;
    fxStage({
      id: 'formVary', name: 'Change across the page', order: 33, tip: 'Lets the line thickness, the size, a turn or a wave grow from one side of the drawing to the other, or from the middle outwards.',
      params: [
        gP('Try one', [
          { label: 'Thin to thick', title: 'Only the lines change', set: { w0: 0.4, w1: 2.6, sizeTo: 100, turn: 0, wave: 0, dir: 'lr', ease: 'even', flip: false } },
          { label: 'Small to large', title: 'The pattern grows, and its lines with it', set: { w0: 0.6, w1: 1.6, sizeTo: 350, turn: 0, wave: 0, dir: 'lr', ease: 'even', flip: false } },
          { label: 'Whirl', title: 'Turns more and more towards the edge', set: { w0: 1, w1: 1, sizeTo: 100, turn: 90, wave: 0, dir: 'out', ease: 'even', flip: false } },
          { label: 'Rising wave', title: 'Calm on one side, waves on the other', set: { w0: 1, w1: 1, sizeTo: 100, turn: 0, wave: 7, waveL: 30, dir: 'lr', ease: 'even', flip: false } }
        ], { tip: 'Sets the settings below to a good example. Change them from there.' }),
        gS('dir', 'It changes', 'lr', [['lr', 'From left to right'], ['tb', 'From top to bottom'], ['diag', 'From corner to corner'], ['own', 'In a direction of my own'], ['out', 'From the middle outwards']], { tip: 'Where the change begins and where it is complete.' }),
        gR('w0', 'Line thickness at the start (×)', 0.5, 0.1, 6, 0.05, { tip: 'How thick the lines are where the change begins. 1 is the line of the drawing.' }),
        gR('w1', 'Line thickness at the end (×)', 2.5, 0.1, 6, 0.05, { tip: 'How thick the lines are where the change is complete.' }),
        gR('sizeTo', 'Size at the end (% of the start)', 100, 20, 600, 5, { tip: 'How large the pattern is at the end, compared with the start. 100 leaves the size alone, 200 makes it twice as large.' }),
        gR('turn', 'Turn at the end (°)', 0, -360, 360, 1, { tip: 'By how much the pattern has turned at the end. Outwards it becomes a whirl. From side to side it stops at about 55°, before the pattern would fold.' }),
        gR('wave', 'Wave at the end (mm)', 0, 0, 25, 0.5, { tip: 'How high the wave is that starts from nothing and grows.' }),
        gS('ease', 'How it grows', 'even', [['even', 'Evenly'], ['late', 'Slowly at first'], ['early', 'Quickly at first'], ['soft', 'Slowly at both ends'], ['back', 'To the middle and back again']], { adv: true, tip: 'Whether the change comes evenly, early or late, or goes back again in the second half.' }),
        gB('flip', 'The other way round', false, { adv: true, tip: 'Swaps the start and the end.' }),
        gR('angle', 'My own direction (°)', 30, -180, 180, 1, { adv: true, on: P => P.dir === 'own', tip: '0 goes from left to right, 90 from top to bottom.' }),
        gR('waveL', 'Length of one wave (mm)', 30, 6, 120, 1, { adv: true, on: P => P.wave !== 0, tip: 'How far it is from one top of the wave to the next.' }),
        gB('both', 'Grow in both directions', true, { adv: true, on: P => P.sizeTo !== 100 && P.dir !== 'out', tip: 'Off, the pattern is only stretched along the direction of the change.' }),
        gR('zoom', 'Size of the pattern as a whole (%)', 100, 30, 300, 5, { adv: true, tip: 'Makes the whole pattern smaller or larger, besides the change.' }),
        gR('cx', 'Middle of the change, sideways (%)', 0, -100, 100, 1, { adv: true, on: P => P.dir === 'out', tip: 'Moves the place where the change starts to the left or right.' }),
        gR('cy', 'Middle of the change, up and down (%)', 0, -100, 100, 1, { adv: true, on: P => P.dir === 'out', tip: 'Moves the place where the change starts up or down.' }),
        gB('keep', 'Keep the outline of the drawing', true, { adv: true, on: fmThis, tip: 'The pattern changes inside the same frame, and more of it is drawn where needed. Works for patterns that can go on; other drawings bend with their outline.' }),
        gB('page', 'Bring it back onto the page', true, { adv: true, on: fmThis, tip: 'A drawing that bends with its outline is made smaller when it would grow out of the page.' }),
        gB('edge', 'Line round the edge', true, { adv: true, on: fmThis, tip: 'Draws the outline of the drawing.' }),
        gR('edgeW', 'Thickness of that line (mm)', 0.4, 0.1, 3, 0.1, { adv: true, on: P => fmThis(P) && P.edge, tip: 'How thick the line round the edge is.' })
      ],
      run: fmVary, panel: fmNote('It shows on the finished drawing, the last step. The generator “Star pattern with a changing angle” changes the contact angle in the same way.')
    });
    fxStage({
      id: 'formFit', name: 'Fit a shape', order: 37, tip: 'Cuts the finished drawing to a circle, star, heart, letter or an outline of your own.',
      params: [
        gS('shape', 'Shape', 'heart', [['circle', 'Circle'], ['square', 'Square'], ['hex', 'Hexagon'], ['poly', 'Regular polygon'], ['star', 'Star'], ['flower', 'Flower'], ['heart', 'Heart'], ['drop', 'Teardrop'], ['arch', 'Pointed arch'], ['round', 'Round arch'], ['text', 'Letters or numbers'], ['own', 'My own outline'], ['svg', 'Outline from an SVG file']], { tip: 'What the drawing is cut to. Every line ends exactly on the edge of the shape.' }),
        gT('text', 'Letters or numbers', 'A', { on: P => P.shape === 'text', tip: 'One letter, a number or a short word of up to 14 signs.' }),
        gR('size', 'Size of the shape (%)', 100, 20, 250, 1, { tip: 'At 100 the shape just fits in a circle as wide as the page of the drawing. Patterns that repeat fill larger ones too.' }),
        gR('pSize', 'Size of the pattern (%)', 100, 20, 400, 5, { tip: 'Makes the pattern in the shape smaller or larger.' }),
        gR('pX', 'Move the pattern sideways (mm)', 0, -90, 90, 0.5, { tip: 'Chooses what part of the pattern shows. The shape stays where it is.' }),
        gR('pY', 'Move the pattern up or down (mm)', 0, -90, 90, 0.5, { tip: 'Chooses what part of the pattern shows. A plus value moves it down.' }),
        gR('pTurn', 'Turn the pattern (°)', 0, -180, 180, 1, { tip: 'Turns the pattern while the shape stays as it is.' }),
        gB('edge', 'Line round the shape', true, { tip: 'Draws a line round the shape. It also closes the pieces at the edge, for glass, wood or fabric.' }),
        gR('points', 'Points, sides or petals', 5, 3, 24, 1, { adv: true, on: P => ['star', 'poly', 'flower'].includes(P.shape), tip: 'How many points the star has, or how many sides or petals.' }),
        gR('deep', 'Depth of the points or petals (%)', 50, 0, 100, 1, { adv: true, on: P => ['star', 'flower'].includes(P.shape), tip: 'How far the shape goes in between two points. 0 is nearly a polygon.' }),
        gS('font', 'Kind of letters', 'block', [['block', 'Round block letters'], ['serif', 'Serif, from this computer'], ['sans', 'Sans serif, from this computer'], ['script', 'Handwriting, from this computer'], ['mono', 'Typewriter, from this computer']], { adv: true, on: P => P.shape === 'text', tip: 'The block letters belong to this app. The others are traced from a typeface of your computer, and their outline is saved with the drawing.' }),
        gR('heavy', 'Thickness of the block letters', 26, 8, 44, 1, { adv: true, on: P => P.shape === 'text' && P.font === 'block', tip: 'How wide the lines of the letters are, compared with their height of 100. Wide letters show more of the pattern.' }),
        gR('wide', 'Width of the shape (%)', 100, 30, 250, 1, { adv: true, tip: 'Makes the shape narrower or wider without changing its height. A circle becomes an oval.' }),
        gR('turn', 'Turn the shape (°)', 0, -180, 180, 1, { adv: true, tip: 'Turns the shape while the pattern stays as it is.' }),
        gR('edgeW', 'Thickness of the outline (mm)', 0.8, 0.1, 5, 0.1, { adv: true, on: P => P.edge, tip: 'How thick the line round the shape is.' }),
        gR('gap', 'Margin inside the outline (mm)', 0, 0, 15, 0.5, { adv: true, tip: 'Leaves an empty band between the pattern and the outline.' }),
        gR('twice', 'Second outline at (mm, 0 = none)', 0, 0, 10, 0.5, { adv: true, on: P => P.edge, tip: 'Draws another line round the shape at this distance.' }),
        gB('out', 'Leave the shape open instead', false, { adv: true, tip: 'Turns it round: the pattern fills the drawing, and the shape is an empty window in it.' }),
        gB('cover', 'Draw more of the pattern where needed', true, { adv: true, tip: 'A pattern that repeats goes on until the shape is full. Switched off, only what the drawing shows now is cut.' }),
        gB('grow', 'Lines as thick as the pattern is large', true, { adv: true, on: P => P.pSize !== 100, tip: 'Lines grow and shrink with the size of the pattern.' }),
        gS('soft', 'Corners of my own outline', 'auto', [['auto', 'Clear corners stay, the rest is smooth'], ['sharp', 'Straight from point to point'], ['round', 'All smooth']], { adv: true, on: P => P.shape === 'own', tip: 'How the points of your own outline are joined.' }),
        gT('path', 'Path data (d="…" of an SVG path)', '', { adv: true, on: P => P.shape === 'svg', tip: 'Paste the path data of an SVG drawing, for example M0 0 L80 0 L40 60 Z. It is used in place of the file.' }),
        gD('own', ''), gD('svg', ''), gD('glyph', '')
      ],
      run: fmFit, panel: host => { fmNote('It shows on the finished drawing, the last step.')(host); fmFitPanel(host); }
    });
