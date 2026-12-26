    /**
     * ============================================================================
     * V11: LATTICE SCREENS (idea 39): mashrabiya and jali. A panel of solid bars with openings, which stays in one piece when it is cut out.
     *
     * 1. The middle lines of the bars: a tiling, stars on a tiling, circles... They cut the inside of the frame into faces (makeFaces).
     * 2. A face with an island in it would let that island fall out: the island is tied to its surroundings with struts, and the lines
     *    are cut again. What still hangs loose after that is left out, and the note says so.
     * 3. Every face, made smaller by half a bar on all sides, is an opening. So no bar is thinner than was asked.
     * 4. jlCheck measures the result: openings that lie apart from each other, inside the panel and without anything in them leave the
     *    panel in one piece. The smallest distance between two of them, or to the edge, is the thinnest bar.
     * Turned bars (spindles) have a ball at each crossing and beads between; their thinnest place is the bar width.
     * ============================================================================
     */
    // tiling: its sides are the bars. turned: can have spindles. wide: how often it repeats across, in pitches
    const JL_NETS = {
      khatam: { name: 'Eight-point stars and crosses', wide: 1 },
      six: { name: 'Six-point stars', tiling: '3.6.3.6', turned: true, wide: 1 },
      octa: { name: 'Octagons and squares', tiling: '4.8.8', turned: true, wide: 1 },
      honey: { name: 'Honeycomb', tiling: '6.6.6', turned: true, wide: 1 },
      diag: { name: 'Slanting grid', tiling: '4.4.4.4', turned: true, turn: 45, wide: Math.SQRT2 },
      square: { name: 'Upright grid', tiling: '4.4.4.4', turned: true, wide: 1 },
      flower: { name: 'Six-petal flowers', wide: 1 },
      ogee: { name: 'Onion shapes', wide: 1 },
      stars: { name: 'Stars on the tiling chosen below', own: true, wide: 1 },
      tiles: { name: 'The tiling chosen below', own: true, turned: true, wide: 1 }
    };
    const JL_STUFF = { wood: '#a8713d', dark: '#5b3a24', stone: '#d8c7a6', red: '#b5654a', white: '#f7f2e6', brass: '#c79a3c' };
    const JL_BACK = { none: null, light: '#fff6d8', sky: '#b9d6e4', night: '#26324a' };

    const jlTurn = (p, a) => { const co = Math.cos(a), si = Math.sin(a); return [p[0] * co - p[1] * si, p[0] * si + p[1] * co]; };
    const jlArc = (cx, cy, r, from, to) => { const n = 2 * Math.max(2, Math.ceil(Math.abs(to - from) / Math.min(0.2, 2 * Math.acos(Math.max(0.5, 1 - 0.01 / r))) / 2)); return Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }); };

    // The outline of the panel. Its longer side is 2R; every shape is convex
    function jlPanel(P, R) {
      const k = P.wide / 100, even = P.shape === 'circle' || P.shape === 'octagon', wide = even || k >= 1 ? 2 * R : 2 * R * k, high = !even && k > 1 ? 2 * R / k : 2 * R, x = wide / 2, y = high / 2;
      const done = pts => ({ pts, wide, high });
      if (P.shape === 'circle') { const q = jlArc(0, 0, R, 0, TAU); q.pop(); return done(q); }
      if (P.shape === 'octagon') return done(Array.from({ length: 8 }, (_, i) => { const a = (22.5 + 45 * i) * DEG, r = R / Math.cos(22.5 * DEG); return [r * Math.cos(a), r * Math.sin(a)]; }));
      const foot = [[x, y], [-x, y]];
      if (P.shape === 'round') { const rise = Math.min(x, high * 0.6), r = (x * x + rise * rise) / (2 * rise), a = Math.asin(Math.min(1, x / r)); return done([...foot, ...jlArc(0, -y + r, r, -Math.PI / 2 - a, -Math.PI / 2 + a)]); }
      if (P.shape === 'pointed') {
        // two equal arcs. On a low arch their centres lie under the foot of the arch (by down), or they would swing up past the point
        const rise = Math.min(1.45 * x, high * 0.65), c = Math.max(0.15 * x, (rise * rise - x * x) / (2 * x)), down = Math.max(0, (x * x + 2 * x * c - rise * rise) / (2 * rise)), r = Math.hypot(x + c, down), cy = -y + rise + down, from = Math.atan2(down, x + c), to = Math.atan2(rise + down, c);
        return done([...foot, ...jlArc(c, cy, r, Math.PI + from, Math.PI + to), ...jlArc(-c, cy, r, -to, -from).slice(1)]);
      }
      return done([[-x, -y], [x, -y], [x, y], [-x, y]]);
    }

    // The middle lines of the bars round the centre, as far as reach: lines { pts, closed }, cells (closed outlines, where the net is a
    // tiling: for spindles) and guide (what they are made from)
    function jlNet(P, pitch, reach) {
      const N = JL_NETS[P.net], a0 = ((N.turn || 0) + P.turn) * DEG, lines = [], guide = []; let cells = null, step = [pitch / 2, pitch / 2];
      const put = p => jlTurn([p[0] + (P.shift ? step[0] : 0), p[1] + (P.shift ? step[1] : 0)], a0);
      const def = ISLAMIC.TILINGS[N.tiling || (N.own ? P.tiling : '')];
      if (def) {
        const e = pitch / Math.hypot(def.T1.x, def.T1.y); step = [(def.T1.x + def.T2.x) * e / 2, (def.T1.y + def.T2.y) * e / 2];
        let polys = ISLAMIC.latticeTiles(def, reach / e + 5); if (N.own && P.dual) polys = ISLAMIC.dualTiles(polys, reach / e + 3);
        const XY = p => put([p.x * e, p.y * e]), seen = new Set(), sides = [], name = p => Math.round(p.x * 1e4) + ',' + Math.round(p.y * 1e4);
        polys.forEach(poly => poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], k1 = name(p), k2 = name(q), key = k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1; if (!seen.has(key)) { seen.add(key); sides.push({ pts: [XY(p), XY(q)], closed: false }); } }));
        if (P.net === 'stars') { guide.push(...sides); ISLAMIC.hankin(polys.map(pts => ({ pts, cls: 0 })), P.angle, 0).rays.forEach(r => lines.push({ pts: [XY(r.s), XY(r.e)], closed: false })); }
        else { lines.push(...sides); cells = polys.map(poly => poly.map(XY)); }
        return { lines, guide, cells };
      }
      const n = Math.ceil(reach / pitch) + 2;
      if (P.net === 'khatam') {
        const r = pitch / 2, small = r * Math.SQRT1_2 / Math.cos(22.5 * DEG);
        for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
          lines.push({ pts: Array.from({ length: 16 }, (_, k) => { const a = k * 22.5 * DEG, q = k % 2 ? small : r; return put([i * pitch + q * Math.cos(a), j * pitch + q * Math.sin(a)]); }), closed: true });
          guide.push({ pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => put([(i + u / 2) * pitch, (j + v / 2) * pitch])), closed: true });
        }
      } else if (P.net === 'flower') {
        // circles whose radius is the distance of their centres: each goes through the centres of its six neighbours, and is cut there
        const row = pitch * Math.sqrt(3) / 2, m = Math.ceil(n * 1.2), tick = 0.06 * pitch; step = [pitch / 2, row / 3];
        for (let j = -m; j <= m; j++) for (let i = -n; i <= n; i++) {
          const c = [(i + (Math.abs(j) % 2) / 2) * pitch, j * row];
          for (let k = 0; k < 6; k++) lines.push({ pts: jlArc(c[0], c[1], pitch, k * Math.PI / 3, (k + 1) * Math.PI / 3).map(put), closed: false });
          guide.push({ pts: [put([c[0] - tick, c[1]]), put([c[0] + tick, c[1]])], closed: false }, { pts: [put([c[0], c[1] - tick]), put([c[0], c[1] + tick])], closed: false });
        }
      } else {
        // upright waves, each the mirror image of the next: they touch where they swing towards each other
        const gap = pitch / 2, high = pitch * 1.4, m = Math.ceil(reach / high) + 1; step = [gap, 0];
        for (let i = -2 * n; i <= 2 * n; i++) {
          const sg = Math.abs(i) % 2 ? -1 : 1, x = (i + 0.5) * gap;
          for (let j = -m; j < m; j++) for (let half = 0; half < 2; half++) lines.push({ pts: Array.from({ length: 13 }, (_, k) => { const t = (half + k / 12) / 2; return put([x + sg * gap / 2 * Math.cos(TAU * t), (j + t) * high]); }), closed: false });
          guide.push({ pts: [put([x, -m * high]), put([x, m * high])], closed: false });
        }
      }
      return { lines, guide, cells };
    }

    // How deep a point lies inside a convex outline (under 0: outside)
    function jlDeep(ring) {
      const clip = mkArea(ring) > 0 ? ring : ring.slice().reverse(), n = clip.length, sides = clip.map((a, i) => { const b = clip[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / len, (b[1] - a[1]) / len, a[0], a[1]]; });
      return p => { let d = Infinity; for (let i = 0; i < n; i++) { const s = sides[i], e = s[0] * (p[1] - s[3]) - s[1] * (p[0] - s[2]); if (e < d) d = e; } return d; };
    }
    // Is an opening nowhere as wide as least? Looks for a place where a circle that wide fits, in squares that are divided as long as one can still fit
    function jlSlit(ring, least) {
      const area = Math.abs(mkArea(ring)), need = least / 2; if (area < 0.05) return true;
      if (!(need > 0)) return false;
      let round = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; round += Math.hypot(q[0] - p[0], q[1] - p[1]); });
      if (area / round >= need) return false;                 // area = circle inside x length of the edge at most
      if (Math.PI * need * need > area) return true;
      const deep = (x, y) => { let d = Infinity, hit = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[j], b = ring[i]; if ((a[1] > y) !== (b[1] > y) && x < a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])) hit = !hit; d = Math.min(d, mkSegDist(x, y, a[0], a[1], b[0], b[1])); } return hit ? d : -d; };
      const box = mkBox([ring]), size = Math.min(box.w, box.h) / 2, todo = []; if (size < need) return true;
      for (let x = box.x0 + size / 2; x < box.x1 + size / 2; x += size) for (let y = box.y0 + size / 2; y < box.y1 + size / 2; y += size) todo.push([x, y, size / 2]);
      while (todo.length) { const [x, y, half] = todo.pop(), d = deep(x, y); if (d >= need) return false; if (half > 0.01 && d + half * Math.SQRT2 >= need) { const q = half / 2; todo.push([x - q, y - q, q], [x + q, y - q, q], [x - q, y + q, q], [x + q, y + q, q]); } }
      return true;
    }

    // An opening with a neck about as wide as a bar comes apart in two that almost touch: only the larger one is kept, and those a bar away from it
    function jlApart(rings, bar) {
      if (rings.length < 2) return rings;
      const list = rings.slice().sort((p, q) => Math.abs(mkArea(q)) - Math.abs(mkArea(p))), kept = [], near = (p, ring) => ring.some((a, i) => { const b = ring[(i + 1) % ring.length]; return mkSegDist(p[0], p[1], a[0], a[1], b[0], b[1]) < bar - 0.005; });
      list.forEach(ring => { if (!kept.some(k => ring.some(p => near(p, k)) || k.some(p => near(p, ring)))) kept.push(ring); });
      return kept;
    }

    // An island in a face gets struts in even directions round its middle, from its edge to what stands round it
    function jlTies(faces) {
      const out = []; let parts = 0;
      faces.forEach(f => f.holes.forEach(isle => {
        parts++; let x = 0, y = 0; isle.forEach(p => { x += p[0]; y += p[1]; }); x /= isle.length; y /= isle.length;
        const cross = (ring, a) => { const u = [Math.cos(a), Math.sin(a)], hits = []; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], ex = q[0] - p[0], ey = q[1] - p[1], den = u[0] * ey - u[1] * ex; if (Math.abs(den) < 1e-12) return; const t = ((p[0] - x) * ey - (p[1] - y) * ex) / den, s = ((p[0] - x) * u[1] - (p[1] - y) * u[0]) / den; if (t > 0 && s >= -1e-9 && s <= 1 + 1e-9) hits.push(t); }); return hits; };
        // one strut to each far corner of the island; four when it has none or very many, as a round one
        const far = isle.map(p => Math.hypot(p[0] - x, p[1] - y)), top = Math.max(...far), tips = isle.filter((p, i) => far[i] > top * 0.98).map(p => Math.atan2(p[1] - y, p[0] - x)), n = tips.length > 2 && tips.length < 13 ? tips.length : 4;
        for (let k = 0; k < n; k++) {
          const a = n === tips.length ? tips[k] : tips[0] + TAU * k / n, own = cross(isle, a), start = own.length ? Math.max(...own) : 0, rest = [f.pts, ...f.holes.filter(o => o !== isle)].flatMap(r => cross(r, a)).filter(t => t > start + 1e-6); if (!rest.length) continue;
          const end = Math.min(...rest) + 0.02, u = [Math.cos(a), Math.sin(a)]; out.push({ pts: [[x + u[0] * (start - 0.02), y + u[1] * (start - 0.02)], [x + u[0] * end, y + u[1] * end]], closed: false });
        }
      }));
      return { lines: out, parts };
    }

    // Half the width of a turned bar of length L, s from its end: a ball round the crossing, a ring and a long bead, never under half
    function jlTurned(L, half, bulb) {
      const most = Math.min(half * (1 + bulb), 0.2 * L), ball = Math.min(half * (1 + 1.15 * bulb), 0.24 * L), mid = L / 2, free = mid - ball, at = ball + free * 0.2, r = free * 0.11, from = ball + free * 0.4, up = Math.max(0, most - half);
      const bead = d => Math.sqrt(Math.max(0, 1 - d * d));
      return s => { const t = Math.min(s, L - s); let w = half; if (t < ball) w = Math.max(w, Math.sqrt(ball * ball - t * t)); w = Math.max(w, half + 0.55 * up * bead((t - at) / r)); if (t > from) w = Math.max(w, half + up * bead((mid - t) / (mid - from))); return w; };
    }
    // The opening in a convex cell between turned bars, or null when the bars leave none
    function jlTurnedHole(cell, half, bulb, fine) {
      const n = cell.length, up = mkArea(cell) > 0 ? 1 : -1, out = [], sides = cell.map((p, i) => { const q = cell[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, L, u: [(q[0] - p[0]) / L, (q[1] - p[1]) / L], w: jlTurned(L, half, bulb) }; });
      const slope = sides.map((s, i) => { const b = sides[(i + n - 1) % n], dot = -(b.u[0] * s.u[0] + b.u[1] * s.u[1]); return Math.tan(Math.acos(Math.max(-1, Math.min(1, dot))) / 2); });   // half the corner at the start of side i
      for (let i = 0; i < n; i++) {
        const { p, L, u, w } = sides[i], ta = slope[i], tb = slope[(i + 1) % n], nx = -u[1] * up, ny = u[0] * up;
        if (w(L / 2) >= L / 2 * Math.min(ta, tb)) return null;
        // from the middle towards each corner, until the bar reaches the line that halves the corner
        const find = (k, val) => { let hi = L / 2, lo = hi; while (lo > 0 && val(lo) < lo * k) { hi = lo; lo -= L / 120; } lo = Math.max(0, lo); for (let r = 0; r < 24; r++) { const m = (lo + hi) / 2; if (val(m) < m * k) hi = m; else lo = m; } return hi; };
        const a = find(ta, w), b = L - find(tb, s => w(L - s)); if (b - a < L * 0.1) return null;
        for (let k = 0; k < fine; k++) { const s = a + (b - a) * k / fine, d = w(s); out.push([p[0] + u[0] * s + nx * d, p[1] + u[1] * s + ny * d]); }
      }
      return out;
    }

    // Measures the finished panel, from its outlines only: { one, thin, open }. one: every opening lies inside, apart from all others and
    // with nothing standing free in it, so the bars hang together. thin: the narrowest place between two openings or to the edge, in mm
    function jlCheck(outer, holes, bar) {
      // the panel is convex, so the depth of a corner of an opening is its distance from the edge
      const depth = jlDeep(outer); let edge = Infinity, thin = Infinity, inside = true;
      holes.forEach(ring => { const o = ring[0]; if (depth(o) - Math.max(...ring.map(p => Math.hypot(p[0] - o[0], p[1] - o[1]))) >= edge) return; ring.forEach(p => { edge = Math.min(edge, depth(p)); }); }); if (!(edge > 0)) inside = false;
      const far = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], wx = p[0] - a[0], wy = p[1] - a[1], len = dx * dx + dy * dy; let t = len ? (wx * dx + wy * dy) / len : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ox = wx - t * dx, oy = wy - t * dy; return ox * ox + oy * oy; };
      // between two openings: only what is near is measured, in squares a little wider than a bar; with nothing found the squares grow
      for (let box = Math.max(0.3, bar * 1.25); holes.length > 1 && thin > box && box < 4 * edge + 40; box *= 2.5) {
        const grid = new Map(), at = v => Math.floor(v / box), cell = (x, y) => x * 100003 + y;
        holes.forEach((ring, r) => ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; for (let x = at(Math.min(p[0], q[0])); x <= at(Math.max(p[0], q[0])); x++) for (let y = at(Math.min(p[1], q[1])); y <= at(Math.max(p[1], q[1])); y++) { const k = cell(x, y); if (!grid.has(k)) grid.set(k, new Map()); const g = grid.get(k); if (!g.has(r)) g.set(r, []); g.get(r).push(p, q); } }));
        holes.forEach((ring, r) => ring.forEach(p => { const x = at(p[0]), y = at(p[1]); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const g = grid.get(cell(x + i, y + j)); if (g) g.forEach((list, o) => { if (o !== r) for (let k = 0; k < list.length; k += 2) { const d = far(p, list[k], list[k + 1]); if (d < thin * thin) thin = Math.sqrt(d); } }); } }));
      }
      thin = Math.min(thin, edge);
      // two outlines that lie apart can still be one in the other
      const boxes = holes.map(ring => mkBox([ring])), order = boxes.map((b, i) => i).sort((i, j) => boxes[i].x0 - boxes[j].x0);
      order.forEach((i, at) => { for (let k = at + 1; k < order.length; k++) { const j = order[k]; if (boxes[j].x0 > boxes[i].x1) break; if (boxes[j].y0 > boxes[i].y1 || boxes[j].y1 < boxes[i].y0) continue; if (mkWind([holes[i]], holes[j][0][0], holes[j][0][1]) || mkWind([holes[j]], holes[i][0][0], holes[i][0][1])) inside = false; } });
      const open = holes.reduce((s, ring) => s + Math.abs(mkArea(ring)), 0) / Math.abs(mkArea(outer));
      return { one: inside && thin > 1e-6, thin, open };
    }

    const jlName = pts => pts.map(p => Math.round((p[0] - pts[0][0]) * 100) + ',' + Math.round((p[1] - pts[0][1]) * 100)).join(';');   // the same for the same shape elsewhere
    const JL_KEEP = [], JL_SET = ['net', 'cell', 'bar', 'frame', 'shape', 'wide', 'round', 'bars', 'bulb', 'tiling', 'dual', 'angle', 'inner', 'innerSize', 'neat', 'shift', 'turn', 'least'];
    // The whole screen for these settings: { panel, rim, edge, net, pitch, holes, ties, parts, loose, shut, check, fail }
    function jlScreen(P, R) {
      const key = JSON.stringify([R, JL_SET.map(k => P[k])]), hit = JL_KEEP.find(k => k.key === key); if (hit) return hit;
      const N = JL_NETS[P.net], panel = jlPanel(P, R), half = P.bar / 2, frame = Math.max(P.frame, P.bar), S = { key, panel, holes: [], parts: 0, ties: [], loose: 0, shut: 0, frame };
      // the lines run as far as the middle of the bar beside the frame, so that the frame keeps its own width
      const rim = makeOffset(panel.pts, frame - half)[0], edge = makeOffset(panel.pts, frame)[0];
      JL_KEEP.unshift(S); JL_KEEP.length = Math.min(JL_KEEP.length, 4);
      if (!rim || !edge) { S.fail = 'frame'; return S; }
      const room = mkBox([rim]); let pitch = Math.max(P.cell, Math.sqrt(room.w * room.h / (P.net === 'stars' ? 250 : 420)));
      if (P.neat && !P.turn) pitch = room.w / Math.max(1, Math.round(room.w / (pitch * N.wide))) / N.wide;
      const net = jlNet(P, pitch, Math.hypot(room.w, room.h) / 2), near = l => { const b = mkBox([l.pts]); return b.x1 > room.x0 && b.x0 < room.x1 && b.y1 > room.y0 && b.y0 < room.y1; };
      net.lines = net.lines.filter(near); net.guide = net.guide.filter(near); if (net.cells) net.cells = net.cells.filter(pts => near({ pts }));
      Object.assign(S, { rim, edge, net, pitch });
      const turned = P.bars === 'turned' && N.turned && !!net.cells;
      if (turned) {
        const known = new Map(), bulb = P.bulb / 100, side = Math.max(14, Math.min(48, Math.floor(14000 / (net.cells.length * 4)))), deep = jlDeep(edge);
        net.cells.forEach(cell => {
          const d = cell.map(deep), o = cell[0]; if (d[0] < -Math.max(...cell.map(p => Math.hypot(p[0] - o[0], p[1] - o[1])))) return;   // far outside
          const name = jlName(cell); let k = known.get(name);
          if (!k) { const ring = jlTurnedHole(cell, half, bulb, side) || makeOffset(cell, half)[0]; k = { ring: ring && !jlSlit(ring, P.least) ? ring.map(p => [p[0] - o[0], p[1] - o[1]]) : null }; known.set(name, k); }
          if (!k.ring) { if (Math.min(...d) > 0) S.shut++; return; }
          const hole = k.ring.map(p => [p[0] + o[0], p[1] + o[1]]);
          if (Math.min(...d) > 0) { S.holes.push(hole); return; }                 // the opening lies in its cell
          const inn = hole.map(deep); if (Math.max(...inn) <= 0) return;
          if (Math.min(...inn) > 0) { S.holes.push(hole); return; }
          const list = mkRegion([[hole], [edge]], (a, b) => a !== 0 && b !== 0, 0.004).map(s => s.pts), good = jlApart(list.filter(ring => !jlSlit(ring, P.least)), P.bar);
          S.holes.push(...good); S.shut += list.length - good.length;
        });
      } else {
        const cut = more => makeFaces([...net.lines, ...more], { frame: rim, snap: 0.02, minArea: 0.02 }); let faces = cut([]);
        if (faces.tooMany) { S.fail = 'many'; return S; }
        const extra = [], k = P.innerSize / 100;
        const depth = jlDeep(rim);        // openings that the frame cuts get none
        if (P.inner) faces.forEach(f => {
          if (f.pts.some(p => depth(p) < 0.05)) return;
          if (f.inR * (1 - k) < P.bar * 1.6 || f.inR * k < P.bar) return;
          let x = 0, y = 0, sum = 0; f.pts.forEach((p, i) => { const q = f.pts[(i + 1) % f.pts.length], c = p[0] * q[1] - q[0] * p[1]; sum += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }); x /= 3 * sum; y /= 3 * sum;
          extra.push({ pts: f.pts.map(p => [x + (p[0] - x) * k, y + (p[1] - y) * k]), closed: true });
        });
        if (extra.length) faces = cut(extra);
        for (let turn = 0; turn < 3 && !faces.tooMany && faces.some(f => f.holes.length); turn++) { const t = jlTies(faces); if (!t.lines.length) break; if (!turn) S.parts = t.parts; S.ties.push(...t.lines); faces = cut([...extra, ...S.ties]); }
        if (faces.tooMany) { S.fail = 'many'; return S; }
        S.extra = extra;
        // equal faces are made smaller once and then only moved
        const known = new Map(), grow = P.round;
        faces.forEach(f => {
          S.loose += f.holes.length;
          const o = f.pts[0], name = jlName(f.pts); let list = known.get(name);
          if (!list) { list = grow > 0 ? makeOffset(f.pts, half + grow).flatMap(r => makeOffset(r, -grow, { round: true })) : makeOffset(f.pts, half); list = list.filter(r => !r.hole).map(r => r.map(p => [p[0] - o[0], p[1] - o[1]])); const all = list.length; list = jlApart(list.filter(r => !jlSlit(r, P.least)), P.bar); list.shut = Math.max(all - list.length, list.length ? 0 : 1); known.set(name, list); }
          S.shut += list.shut;
          list.forEach(r => S.holes.push(r.map(p => [p[0] + o[0], p[1] + o[1]])));
        });
      }
      if (!S.holes.length) { S.fail = 'shut'; return S; }
      S.check = jlCheck(panel.pts, S.holes, P.bar);
      if (!S.check.one) S.fail = 'apart';
      return S;
    }
    const jlFlat = P => !(P.bars === 'turned' && JL_NETS[P.net].turned);

    defGen({
      id: 'lattice-screen', group: 'Pattern generators', lib: 'Star patterns on tilings', name: 'Lattice Screens', subtitle: 'Mashrabiya and jali: a screen of bars that stays in one piece',
      blurb: 'A mashrabiya is a window screen of turned wood, a jali a pierced screen of stone. Here every bar holds on to the others: the screen is checked by calculation, and parts that would fall out are tied with struts. Cut it from wood, card, acrylic or paper.',
      params: [
        gS('net', 'Pattern of the bars', 'khatam', Object.keys(JL_NETS).map(k => [k, JL_NETS[k].name]), { tip: 'The lines that the bars follow. The last two use the tiling under Advanced.' }),
        gP('Ready screens', [
          ['Turned wood', 'A slanting grid of turned bars', { net: 'diag', bars: 'turned', cell: 9, bar: 1, bulb: 130, wide: 70, shape: 'rect', stuff: 'wood' }],
          ['Pierced stone', 'Six-point stars under a pointed arch', { net: 'six', bars: 'flat', cell: 14, bar: 1.8, round: 0.4, wide: 65, shape: 'pointed', stuff: 'stone' }],
          ['Star window', 'Twelve-point stars in an octagon', { net: 'stars', tiling: '3.12.12', angle: 60, bars: 'flat', cell: 26, bar: 1.4, wide: 100, shape: 'octagon', stuff: 'red' }],
          ['Flower screen', 'Six-petal flowers under a round arch', { net: 'flower', bars: 'flat', cell: 15, bar: 1.2, wide: 70, shape: 'round', stuff: 'white' }]
        ].map(([label, title, set]) => ({ label, title, set: Object.assign({ round: 0, frame: 5, inner: false, neat: true, shift: false, turn: 0, dual: false }, set) })), { tip: 'Finished screens to look at or to go on with.' }),
        gR('cell', 'Size of the pattern (mm)', 15, 5, 45, 0.5, { tip: 'How far it is from one star, flower or crossing to the next. Very small patterns on a large panel are made a little larger.' }),
        gR('bar', 'Width of the bars (mm)', 1.6, 0.4, 6, 0.1, { tip: 'No bar is narrower than this. How narrow you can go depends on the material: cut a small piece first.' }),
        gR('frame', 'Width of the frame (mm)', 5, 1, 20, 0.5, { tip: 'The solid edge round the screen. It is never narrower than a bar.' }),
        gS('shape', 'Shape of the panel', 'rect', [['rect', 'Rectangle'], ['round', 'Round arch'], ['pointed', 'Pointed arch'], ['octagon', 'Octagon'], ['circle', 'Circle']], { tip: 'The outline of the whole screen.' }),
        gR('wide', 'Width (% of the height)', 75, 30, 200, 5, { on: P => P.shape !== 'octagon' && P.shape !== 'circle', tip: 'Under 100 the panel stands, over 100 it lies. The longer side keeps its size.' }),
        gR('round', 'Rounded holes (mm)', 0.3, 0, 4, 0.1, { on: jlFlat, tip: 'Rounds the inner corners of the openings. Round corners crack less easily and suit a fretsaw or a router.' }),
        gS('stuff', 'Colour of the screen', 'wood', [['wood', 'Wood'], ['dark', 'Dark wood'], ['stone', 'Sandstone'], ['red', 'Red stone'], ['white', 'White'], ['brass', 'Brass'], ['page', 'The colour of the page'], ['none', 'Outlines only']], { tip: 'Only for the picture. Cutting uses the outlines.' }),
        gS('bars', 'Kind of bars', 'flat', [['flat', 'Flat'], ['turned', 'Turned (spindles)']], { adv: true, on: P => !!JL_NETS[P.net].turned, tip: 'Turned bars have a ball at each crossing and beads between, as in turned wood. Only for patterns whose bars are the sides of a tiling.' }),
        gR('bulb', 'Beads of the turned bars (%)', 120, 20, 300, 10, { adv: true, on: P => !jlFlat(P), tip: 'How much thicker than the bar the beads and balls are. Where they would close an opening they are made smaller.' }),
        gS('tiling', 'Tiling', '4.8.8', Object.keys(ISLAMIC.TILINGS).map(k => [k, ISLAMIC.TILINGS[k].name || k]), { adv: true, on: P => !!JL_NETS[P.net].own, tip: 'The polygons that the last two patterns are made from.' }),
        gB('dual', 'Use the dual tiling', false, { adv: true, on: P => !!JL_NETS[P.net].own, tip: 'Uses the tiling you get by joining the centres of neighbouring tiles.' }),
        gR('angle', 'Contact angle of the stars (°)', 60, 20, 80, 1, { adv: true, on: P => P.net === 'stars', tip: 'The angle at which the lines leave the edge of a tile. Low gives blunt stars, high gives sharp points.' }),
        gB('inner', 'A second ring in large openings', false, { adv: true, on: jlFlat, tip: 'Puts a smaller copy of its outline in each large opening and ties it with struts, since it would fall out otherwise.' }),
        gR('innerSize', 'Size of the second ring (%)', 50, 25, 75, 5, { adv: true, on: P => P.inner && jlFlat(P), tip: 'How large the inner ring is, compared with the opening round it.' }),
        gB('neat', 'Fit the pattern to the width', true, { adv: true, on: P => !P.turn, tip: 'Changes the size of the pattern a little so that it repeats a whole number of times between the sides of the frame.' }),
        gB('shift', 'Move the pattern by half a repeat', false, { adv: true, tip: 'Puts another point of the pattern in the middle of the panel.' }),
        gR('turn', 'Turn the pattern (°)', 0, 0, 90, 1, { adv: true, tip: 'Turns the bars inside the frame, which stays as it is.' }),
        gR('least', 'Close openings narrower than (mm)', 1.2, 0, 6, 0.1, { adv: true, tip: 'Narrow slits, mostly beside the frame, are hard to cut. An opening that is nowhere this wide stays solid.' }),
        gS('back', 'Behind the screen', 'none', [['none', 'Paper'], ['light', 'Lamplight'], ['sky', 'Daylight'], ['night', 'Night']], { adv: true, tip: 'The colour that shows through the openings, in the picture only.' })
      ],
      steps: stagesStd(['Panel', 'Draw the outline of the panel and the inner edge of the frame.'], ['Tiling or repeats', 'Lay the tiling or the repeats that carry the pattern.'], ['Middle lines', 'Draw the middle line of every bar as far as the frame.'], ['Width', 'Go half a bar to each side of every line. What is left between the bars are the openings.'], ['Finished screen', 'Rub out the middle lines: one solid piece with openings.']),
      summary: P => TX(JL_NETS[P.net].name),
      draw(h, P, st) {
        const S = jlScreen(P, h.R), c = h.c, outer = S.panel.pts, size = [S.panel.wide.toFixed(0), S.panel.high.toFixed(0)], big = JL_STUFF[P.stuff] || (P.stuff === 'page' ? h.fill(0) : null);
        const trace = ring => { ring.forEach((p, i) => (i ? c.lineTo(p[0] * h.s, p[1] * h.s) : c.moveTo(p[0] * h.s, p[1] * h.s))); c.closePath(); };
        const inside = fn => { c.save(); c.beginPath(); trace(S.rim); c.clip(); fn(); c.restore(); }, show = list => { const shut = list.filter(l => l.closed), open = list.filter(l => !l.closed); if (shut.length) h.polys(shut.map(l => l.pts), true); if (open.length) h.polys(open.map(l => l.pts), false); };
        if (S.fail === 'frame') { h.ink(1.2).poly(outer, true); return TX('The frame leaves no room for bars. Make it narrower or the panel wider.'); }
        if (S.fail === 'many') { h.ink(1.2).poly(outer, true); return TX('That is too fine a pattern to work out. Make it larger.'); }
        if (st < 4) {
          h.ink(1.2).poly(outer, true); h.guide(0.7).poly(S.edge, true);
          if (st === 0) return TX('Panel {1} × {2} mm, frame {3} mm.', size[0], size[1], +S.frame.toFixed(1));
          if (st === 1) { h.guide(0.7, [4, 0]); inside(() => show(S.net.guide.length ? S.net.guide : S.net.lines)); return TX('The pattern repeats every {1} mm.', S.pitch.toFixed(1)); }
          if (st === 2) h.colour('#1f4e8c', 1.2); else h.guide(0.7, [4, 3]);
          inside(() => { show(S.net.lines); if (S.extra && S.extra.length) show(S.extra); if (S.ties.length) { h.colour('#b03a24', 1.2); show(S.ties); } });
          if (st === 3) { h.ink(0.9).polys(S.holes, true); return TX('{1} openings between bars of {2} mm.', S.holes.length, P.bar); }
          return S.ties.length ? TX('{1} struts hold the loose parts.', S.ties.length) : TX('Every line meets another line or the frame.');
        }
        if (S.fail === 'shut') { if (big) h.fillPoly(outer, big); h.ink(1.2).poly(outer, true); return TX('The bars leave no opening. Make them narrower or the pattern larger.'); }
        const back = JL_BACK[P.back];
        if (back) S.holes.forEach(ring => h.fillPoly(ring, back));
        if (big) { const way = mkArea(outer) > 0; c.save(); c.globalAlpha = 1; c.fillStyle = big; c.beginPath(); trace(outer); S.holes.forEach(ring => trace((mkArea(ring) > 0) === way ? ring.slice().reverse() : ring)); c.fill(); c.restore(); }
        h.ink(1).poly(outer, true); h.ink(0.8).polys(S.holes, true);
        const C = S.check, says = [TX('Panel {1} × {2} mm with {3} openings; {4} % is open.', size[0], size[1], S.holes.length, Math.round(C.open * 100))];
        says.push(C.one ? TX('Checked: the bars are one piece, and the thinnest is {1} mm.', (Math.round(C.thin * 100) / 100).toFixed(2)) : TX('Take care: the bars are not one piece with these settings.'));
        if (S.ties.length) says.push(TX('Loose parts tied to the rest: {1}, with struts: {2}.', S.parts, S.ties.length));
        if (S.loose) says.push(TX('Parts that would fall out, left out: {1}.', S.loose));
        if (S.shut) says.push(TX('Openings too narrow to cut, left solid: {1}.', S.shut));
        return I18N.mark(says.join(' '));
      }
    });
