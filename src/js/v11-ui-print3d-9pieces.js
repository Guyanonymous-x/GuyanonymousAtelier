    /**
     * ============================================================================
     * V11 3D PRINT, PIECES TO CUT OUT: puzzles, blocks, tiles, counters, fractions, Penrose tiles, jigsaw. Also what the boards (-9boards.js) and the tools (-9tools.js) share
     *
     * Each piece has the measures of the paper one (keep: true). All in mm, y up; the sheets draw with y down, so their shapes are turned over by lp3Up.
     *
     *   lp3Slab(rings, o)     a flat piece with a finished upper edge and with letters: { bodies: [{ name, col, mesh }], single, w, d, h } or null
     *     rings   outline to the left, holes to the right round
     *     o       high; edge 'bevel' | 'round' | 'sharp'; tol; name, col; under { high, name, col } = the lower part in a colour of its own
     *             marks [{ loops, mode 'sunk' | 'two' | 'raised', deep, name, col }]   letters on the top, away from the edge
     *             dips [{ x, y, line: [[r, depth] ...], tall }]   round hollows from the top: r of the rim first; tall: how much longer they are in y; the last r is 0 (a point) or the edge of a flat floor
     *   lp3Lay(parts, o)      data for make(): parts laid out on the bed, turned by 90 degrees where that saves room, on more than one bed when needed (o.which)
     *   lp3Own(id, R)         adds the entry of a sheet, with setting keys of its own
     *   lp3Page(id, P, page)  the drawing of a sheet as lines and fills
     * Names that start with lp3 belong to these three files.
     * ============================================================================
     */
    /* ======================== shared by the three files ======================== */
    // The window keeps every setting by its key, also when another sheet is opened: so each sheet has keys of its own
    function lp3Own(id, R) {
      const own = key => `${key}_${id.replace(/-/g, '_')}`, list = P => p3dOf(R.settings, P), plain = (P, V) => { const out = Object.assign({}, V); list(P).forEach(one => { if (V[own(one.k)] !== undefined) out[one.k] = V[own(one.k)]; }); return out; };
      P3D_SHEETS[id] = Object.assign({}, R, {
        keep: true, settings: P => list(P).map(one => Object.assign({}, one, { k: own(one.k) }, one.on ? { on: V => one.on(plain(P, V)) } : {})),
        wide: (P, V) => R.wide(P, plain(P, V || {})), make: (P, V, width) => { const mine = plain(P, V), notes = []; const got = R.make(P, mine, width, notes); return got.none ? got : Object.assign(got, { notes: notes.concat((got.notes || []).filter(one => !notes.includes(one))) }); }
      });
    }
    // The settings that many of these sheets have
    function lp3Set(what, def, min, max) {
      const own = more => Object.assign(more, def === undefined ? {} : { def }, min === undefined ? {} : { min, max });
      if (what === 'high') return own({ k: 'lp_high', label: 'Thickness (mm)', t: 'range', def: 4, min: 1.2, max: 15, step: 0.2, tip: 'How thick the pieces are. Thicker ones are easier to pick up, thinner ones print faster.' });
      if (what === 'edge') return own({ k: 'lp_edge', label: 'Upper edge', t: 'sel', def: 'bevel', opts: [['bevel', 'Small bevel'], ['round', 'Rounded'], ['sharp', 'Sharp edge']], tip: 'A bevel or a round edge feels better in the hand. A sharp edge shows the exact shape.' });
      if (what === 'mark') return own({ k: 'lp_mark', label: 'Letters and numbers', t: 'sel', def: 'sunk', opts: [['sunk', 'Sunk into the top'], ['raised', 'Raised'], ['two', 'Level with the top, in a second colour'], ['none', 'None']], tip: 'Sunk ones need one filament. Raised ones can have a second colour, from the 3MF or with a pause.' });
      if (what === 'deep') return own({ k: 'lp_deep', label: 'Depth or height of the letters (mm)', t: 'range', def: 0.6, min: 0.2, max: 1.6, step: 0.1, adv: true, on: V => V.lp_mark !== 'none', tip: 'How far the letters go into the top or stand above it. A second colour needs at least two layers.' });
      if (what === 'play') return own({ k: 'lp_play', label: 'Play between parts (mm)', t: 'range', def: 0.3, min: 0, max: 1, step: 0.05, tip: 'The gap between parts that fit together. 0.3 mm suits most printers. Less is tighter, more is looser.' });
      if (what === 'many') return own({ k: 'lp_many', label: 'How many of each', t: 'range', def: 4, min: 1, max: 24, step: 1, tip: 'How many pieces of each kind are made.' });
      return own({ k: 'lp_bed', label: 'Which bed', t: 'range', def: 1, min: 1, max: 12, step: 1, tip: 'When the pieces do not all fit on one bed of 220 mm, this chooses which part of them is made. Save one file for each bed.' });
    }
    // Loops of a sheet (y down) as seen from above; the first one becomes an outline, the others its holes
    const lp3Up = (rings, alone) => rings.map((ring, i) => { const up = ring.map(p => [p[0], -p[1]]), left = mkArea(up) > 0; return left === (alone || i === 0) ? up : up.reverse(); });
    const lp3Union = (rings, tol) => mkRegion([rings], n => n > 0, Math.min(0.004, (tol || 0.02) / 4)).map(one => [one.pts, ...one.holes]);
    const lp3Rows = new Map();
    function lp3Page(id, P, page) {
      const key = [id, page || 0, P.lang || '', JSON.stringify(P)].join('|'); if (lp3Rows.has(key)) return lp3Rows.get(key); const tpl = TEMPLATES.find(one => one.id === id), rec = new MakeRecorder(); let got = { lines: [], fills: [] };
      try { drawPaperPage(rec, tpl, P, page || 0, {}); got = mkRead(rec.ops, 0.01); } catch (err) { console.error(err); }
      if (lp3Rows.size > 24) lp3Rows.clear(); lp3Rows.set(key, got); return got;
    }

    // A ring moved into the piece by d with as many corners as before, or null when a corner would turn over or come too near to another edge. In whole thousandths
    function lp3Inset(ring, d) {
      const n = ring.length, way = ring.map((p, i) => { const q = ring[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / len, (q[1] - p[1]) / len]; });
      const out = ring.map((p, i) => { const u = way[(i + n - 1) % n], v = way[i], den = 1 + u[0] * v[0] + u[1] * v[1]; return den < 0.03 ? null : [p[0] - (u[1] + v[1]) / den * d, p[1] + (u[0] + v[0]) / den * d]; }); if (out.some(p => !p)) return null;
      for (let i = 0; i < n; i++) { const p = out[i], q = out[(i + 1) % n]; if ((q[0] - p[0]) * way[i][0] + (q[1] - p[1]) * way[i][1] < 2) return null; }
      return out;
    }
    function lp3Clear(rings, inner, d) {       // no corner of the inner rings is nearer than d to an outer edge
      const segs = rings.flatMap(ring => ring.map((p, i) => [p, ring[(i + 1) % ring.length]])), least = (0.985 * d - 2) ** 2;
      return inner.every(ring => ring.every(p => segs.every(([a, b]) => { const ux = b[0] - a[0], uy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy))); return (p[0] - a[0] - t * ux) ** 2 + (p[1] - a[1] - t * uy) ** 2 >= least; })));
    }
    // With a true slope where every corner allows one, else with steps, else with a sharp edge: narrow places between two strokes of a letter can need that
    const lp3Slab = (rings, o) => lp3SlabOnce(rings, o, 0) || (o.edge === 'sharp' ? null : lp3SlabOnce(rings, o, 1) || lp3SlabOnce(rings, Object.assign({}, o, { edge: 'sharp' }), 0));
    function lp3SlabOnce(rings, o, plain) {
      const U = P3D_UNIT, base = rings.map(p3sRing); if (!base[0]) return null; const outer = base.filter(Boolean), high = o.high, tol = o.tol || 0.02, want = o.edge === 'sharp' ? 0 : Math.min(o.edge === 'round' ? 1.2 : 0.6, high / 3), size = mkBox(outer), mm = Math.min(size.w, size.h) / U, b = Math.min(want, mm / 12);
      // the levels of the upper edge: [loops, height, sloping from the level before]
      let levels = [[outer, 0], [outer, high - b, true], [outer, high, true]];
      if (b < 0.1) levels = [[outer, 0], [outer, high, true]];
      else {
        const steps = o.edge === 'round' ? [15, 35, 60, 90].map(a => [b * (1 - Math.cos(a * DEG)), high - b + b * Math.sin(a * DEG)]) : [[b, high]], all = steps.map(([d]) => outer.map(ring => lp3Inset(ring, d * U)));
        if (!plain && all.every(list => list.every(Boolean)) && lp3Clear(outer, all[all.length - 1], b * U)) levels = [[outer, 0], [outer, high - b, true], ...steps.map(([, z], i) => [all[i].map(ring => ring.map(p => p.map(Math.round))), z, true])];
        else {          // steps of about one layer: what a printer makes of a slope anyway
          const n = Math.max(2, Math.round(b / 0.2)), flat = outer.map(ring => ring.map(p => [p[0] / U, p[1] / U])); levels = [[outer, 0], [outer, high - b, true]];
          for (let i = 1; i <= n; i++) { const d = o.edge === 'round' ? b * (1 - Math.cos(Math.PI / 2 * i / n)) : b * i / n, z = high - b + b * (o.edge === 'round' ? Math.sin(Math.PI / 2 * i / n) : i / n), loops = makeOffset(flat[0], d, { holes: flat.slice(1), minArea: 0.2, tol }).map(p3sRing).filter(Boolean); if (!loops.length) break; levels.push([loops, z, false]); }
          if (levels[levels.length - 1][1] < high) levels[levels.length - 1][1] = high;
        }
      }
      const lid = levels[levels.length - 1][0], marks = (o.marks || []).filter(one => one.loops && one.loops.length && one.mode !== 'none').map(one => Object.assign({}, one, { rings: one.loops.map(p3sRing).filter(Boolean) })).filter(one => one.rings.length && one.rings.every(ring => ring.every(p => mkWind(lid, p[0], p[1]) > 0)) && lp3Clear(lid, one.rings, 0.12 * U));
      const lost = (o.marks || []).filter(one => one.loops && one.loops.length && one.mode !== 'none').length - marks.length, dips = o.dips || [];
      const build = (from, what) => {      // what(mark): 'pit', 'up' or '' for each mark
        const pts = [], tri = []; let ok = true; const put = (loops, z) => loops.map(ring => { const at = pts.length / 3; ring.forEach(p => pts.push(p[0], p[1], Math.round(z * U))); return ring.map((_, i) => at + i); });
        const face = (loops, up) => { if (!p3sFill(pts, up ? loops : loops.map(ring => ring.slice().reverse()), [0, 0, up ? 1 : -1], tri)) ok = false; }, wall = (low, top) => low.forEach((ring, k) => ring.forEach((v, i) => { const j = (i + 1) % ring.length, w = ring[j], t = top[k]; tri.push(v, w, t[j], v, t[j], t[i]); })), back = loops => loops.map(ring => ring.slice().reverse());
        let now = put(levels[0][0], from); face(now, false);
        for (let i = 1; i < levels.length; i++) {
          const [loops, z, slope] = levels[i]; if (slope) { const next = put(loops, z); wall(now, next); now = next; continue; }
          const foot = put(loops, levels[i - 1][1]), next = put(loops, z); face([...now, ...back(foot)], true); wall(foot, next); now = next;
        }
        const top = now.slice();
        marks.forEach(one => { const how = what(one); if (!how) return; const rim = put(one.rings, high), end = put(one.rings, high + (how === 'up' ? one.deep : -one.deep)); top.push(...back(rim)); if (how === 'up') wall(rim, end); else wall(back(end), back(rim)); face(end, true); });
        dips.forEach(({ x, y, line, tall = 1 }) => {
          const n = Math.max(12, Math.ceil(TAU / (2 * Math.acos(Math.max(0.5, 1 - tol / line[0][0] / Math.max(1, tall)))))), ring = (r, z) => { const at = pts.length / 3; for (let i = 0; i < n; i++) pts.push(Math.round((x + r * Math.cos(TAU * i / n)) * U), Math.round((y - tall * r * Math.sin(TAU * i / n)) * U), Math.round(z * U)); return Array.from({ length: n }, (_, i) => at + i); };
          let rim = ring(line[0][0], high); top.push(rim);
          line.slice(1).forEach(([r, d]) => { if (r > 0) { const low = ring(r, high - d); wall([low], [rim]); rim = low; } else { const tip = pts.length / 3; pts.push(Math.round(x * U), Math.round(y * U), Math.round((high - d) * U)); rim.forEach((v, i) => tri.push(tip, rim[(i + 1) % n], v)); rim = null; } });
          if (rim) face([rim.slice().reverse()], true);
        });
        face(top, true); return ok ? p3sGood({ pts, tri }) : null;
      };
      const flat = (loops, z0, z1) => { const pts = [], tri = []; let ok = true; const ids = [z0, z1].map(z => loops.map(ring => { const at = pts.length / 3; ring.forEach(p => pts.push(p[0], p[1], Math.round(z * U))); return ring.map((_, i) => at + i); })); if (!p3sFill(pts, ids[1], [0, 0, 1], tri) || !p3sFill(pts, ids[0].map(ring => ring.slice().reverse()), [0, 0, -1], tri)) ok = false; ids[0].forEach((ring, k) => ring.forEach((v, i) => { const j = (i + 1) % ring.length; tri.push(v, ring[j], ids[1][k][j], v, ids[1][k][j], ids[1][k][i]); })); return ok ? p3sGood({ pts, tri }) : null; };
      const zs = o.under ? o.under.high : 0, inks = marks.filter(one => one.mode !== 'sunk'), bodies = [{ name: o.name || 'Pieces', col: o.col || P3D_BODY, mesh: build(zs, one => (one.mode === 'raised' ? '' : 'pit')) }];
      inks.forEach(one => bodies.push({ name: one.name || 'Letters', col: one.col || lp3Ink(o.col), mesh: one.mode === 'raised' ? flat(one.rings, high, high + one.deep) : flat(one.rings, high - one.deep, high) }));
      if (o.under) bodies.push({ name: o.under.name || 'Underside', col: o.under.col, mesh: flat(outer, 0, zs) });
      const single = bodies.length > 1 ? build(0, one => (one.mode === 'raised' ? 'up' : one.mode === 'two' ? '' : 'pit')) : bodies[0].mesh; if (!single || bodies.some(one => !one.mesh)) return null;
      return { bodies, single, w: size.w / U, d: size.h / U, h: high + Math.max(0, ...inks.map(one => (one.mode === 'raised' ? one.deep : 0))), lost };
    }
    // A colour that reads well on this one
    function lp3Ink(col) { const v = parseInt((col || '#ffffff').slice(1), 16), light = 0.3 * (v >> 16) + 0.59 * ((v >> 8) & 255) + 0.11 * (v & 255); return light > 120 ? '#222222' : '#ffffff'; }
    // The colours of the sheet: only a full #rrggbb will do
    const lp3Col = (col, other) => (/^#[0-9a-f]{6}$/i.test(col || '') ? col : other);

    // Letters in a box of w x h with its middle at (x, y). Nothing when they would be too small to print or to read
    function lp3Word(text, x, y, w, h, V, more) {
      const thin = Math.max(0.5, Math.min(0.8, V.thin)), got = p3sText(text, h, Object.assign({ thin, tol: V.tol, x, y, most: w }, more)); return got.h < 2 || !got.loops.length || (got.closed > 0 && got.h < 4) ? [] : got.loops;
    }
    // One part of n, as two numbers with a line between them, in a box with its middle at (x, y)
    function lp3Part(den, x, y, w, h, V) {
      if (den === 1) return lp3Word('1', x, y, w, Math.min(h, 12), V); const bar = Math.max(0.6, h * 0.07), tall = (h - bar) / 2 - Math.max(0.5, h * 0.09), low = lp3Word(String(den), x, y - h / 2 + tall / 2, w, tall, V), one = lp3Word('1', x, y + h / 2 - tall / 2, w, tall, V); if (!low.length || !one.length) return [];
      const xs = low.flat().map(p => p[0]), half = Math.min(w, Math.max(...xs) - Math.min(...xs) + 1) / 2; return [...low, ...one, p3bRect(x - half, y - bar / 2, 2 * half, bar)];
    }

    /* ---------------- laying out ---------------- */
    const lp3Quarter = mesh => ({ pts: mesh.pts.map((v, i, all) => (i % 3 === 0 ? -all[i + 1] : i % 3 === 1 ? all[i - 1] : v)), tri: mesh.tri });
    // parts: [{ name, bodies, single }], or { list: [...] } for parts that stay as they lie to each other. The lowest place wins, then the one to the left
    function lp3Lay(parts, o) {
      const { gap = 3, bed = P3D_BED, notes = [] } = o || {}, U = P3D_UNIT, space = gap * U, most = bed * U; if (!parts.length || parts.some(one => !one || (one.list && one.list.some(part => !part)))) return { none: P3S_FAIL };
      const items = parts.map((one, no) => { const list = one.list || [one], box = p3sBox(list.map(part => part.single)); return { no, list, lo: box.lo, w: box.size[0], d: box.size[1], turned: false }; }), order = items.slice().sort((p, q) => Math.max(q.w, q.d) - Math.max(p.w, p.d) || q.w * q.d - p.w * p.d || p.no - q.no);
      const pack = (list, wide, deep) => {
        const line = [{ x: 0, y: 0, w: wide + space }], placed = [], left = []; let W = 0, D = 0;
        list.forEach(one => {
          let best = null; [[one.w, one.d, false], [one.d, one.w, true]].forEach(([w, d, turned]) => { if (turned && Math.abs(w - d) < 10) return; line.forEach((node, i) => { if (node.x + w > wide) return; let y = 0, need = w + space, k = i; while (need > 0 && k < line.length) { y = Math.max(y, line[k].y); need -= line[k].w; k++; } if (y + d > deep) return; const score = y + d + (turned ? 0.5 : 0); if (!best || score < best.score || (score === best.score && node.x < best.x)) best = { score, x: node.x, y, w, d, turned }; }); });
          if (!best) { left.push(one); return; } placed.push(Object.assign({ one }, best)); W = Math.max(W, best.x + best.w); D = Math.max(D, best.y + best.d);
          const x1 = best.x + best.w + space, next = []; line.forEach(node => { const end = node.x + node.w; if (end <= best.x || node.x >= x1) { next.push(node); return; } if (node.x < best.x) next.push({ x: node.x, y: node.y, w: best.x - node.x }); if (end > x1) next.push({ x: x1, y: node.y, w: end - x1 }); }); next.push({ x: best.x, y: best.y + best.d + space, w: best.w + space }); next.sort((p, q) => p.x - q.x); line.length = 0; next.forEach(node => { const last = line[line.length - 1]; if (last && last.y === node.y && last.x + last.w === node.x) last.w += node.w; else line.push(node); });
        });
        return { placed, left, W, D };
      };
      const beds = []; let rest = order, one = null;
      // the most compact layout on one bed, else as many beds as it takes
      const first = Math.max(...order.map(item => Math.min(item.w, item.d))); if (order.length > 1) for (let i = 0; i <= 14; i++) { const got = pack(order, Math.round(first + (most - first) * i / 14), most); if (got.left.length || !(first <= most)) continue; const score = Math.max(got.W, got.D) + (got.W + got.D) / 50; if (!one || score < one.score) one = Object.assign(got, { score }); }
      if (one) beds.push(one.placed); else while (rest.length && beds.length < 60) { const got = pack(rest, most, most); if (!got.placed.length) { const big = rest[0]; beds.push([{ one: big, x: 0, y: 0, turned: false }]); rest = rest.slice(1); } else { beds.push(got.placed); rest = got.left; } }
      const no = Math.max(1, Math.min(beds.length, Math.round((o && o.which) || 1))), mine = beds[no - 1].slice().sort((p, q) => p.one.no - q.one.no), bodies = [], whole = []; let part = 0;
      mine.forEach(({ one: item, x, y, turned }) => { const lo = turned ? [-(item.lo[1] + item.d), item.lo[0]] : item.lo, by = [lo[0] - x, lo[1] - y, item.lo[2]], set = mesh => p3sShift(turned ? lp3Quarter(mesh) : mesh, by); item.list.forEach(piece => { piece.bodies.forEach(body => bodies.push({ name: body.name, col: body.col, part, group: piece.name || piece.bodies[0].name, mesh: set(body.mesh) })); whole.push(set(piece.single)); part++; }); });
      if (beds.length > 1) notes.push({ text: `This is bed ${no} of ${beds.length}. Choose the next one in the settings for the other pieces.`, kind: 'warn' });
      const single = whole.length > 1 ? p3sJoin(whole) : whole[0], facts = p3dFacts(single), small = mine.some(({ one: item }) => item.list.some(piece => { const size = p3sBox([piece.single]).size.map(v => v / U); return p3bIsSmall(...size); }));
      if (small && !(o && o.quiet)) notes.push(P3B_SMALL);
      return Object.assign({ W: facts.W, D: facts.D, H: facts.H, volume: facts.volume, bodies: part > 1 ? bodies : bodies.map(body => ({ name: body.name, col: body.col, mesh: body.mesh })), single, notes, info: { beds: beds.length, bed: no, parts: part } }, part > 1 ? { loose: true } : {});
    }
    // A part made by p3bBuild
    const lp3Built = (made, name) => made && { name, bodies: made.bodies, single: made.single };
    // Copies of a part share its mesh
    const lp3Many = (part, n) => Array.from({ length: Math.max(0, Math.round(n)) }, () => part);
    // Pieces that lie as in the finished thing, moved apart from a middle until 3 mm are between them
    const lp3Shift = (part, x, y) => part && Object.assign({}, part, { bodies: part.bodies.map(one => Object.assign({}, one, { mesh: p3sMove(one.mesh, x, y, 0) })), single: p3sMove(part.single, x, y, 0) });
    // A tray for pieces: the opening (rings), a floor and a rim. ground: what is drawn on the floor, sunk
    function lp3Tray(open, V, o) {
      const wall = Math.max(V.thin, o.wall || 3), floor = Math.max(V.thin, o.floor || 1.6), out = makeOffset(open, -wall, { round: true, tol: V.tol })[0], shapes = [{ rings: [out], fill: p3bFill([0, floor + o.deep, 0]) }, { rings: [open], fill: p3bFill([0, floor, 0]) }]; (o.ground || []).forEach(rings => shapes.push({ rings, fill: p3bSink(Math.min(0.4, floor - V.thin)) }));
      if (o.notch) shapes.push(...o.notch.map(ring => ({ rings: [ring], fill: was => (was.length ? [[0, floor, 0]] : was) })));
      return lp3Built(p3bBuild(shapes, [[o.name || 'Tray', o.col || P3B_COL]], V.tol), o.name || 'Tray');
    }
    // A piece made smaller by d all round
    const lp3Less = (ring, d, tol) => (d > 0 ? makeOffset(ring, d, { tol })[0] : ring);
    const lp3Lost = (parts, notes) => { if (parts.some(one => one && one.lost)) notes.push('Some letters or numbers have no room at this size, so they were left out.'); };

    /* ======================== puzzles ======================== */
    const LP3_TANGRAM = [[[0, 0], [4, 0], [2, 2]], [[0, 0], [2, 2], [0, 4]], [[4, 4], [2, 4], [4, 2]], [[4, 0], [4, 2], [3, 1]], [[3, 1], [4, 2], [3, 3], [2, 2]], [[2, 2], [3, 3], [1, 3]], [[1, 3], [3, 3], [2, 4], [0, 4]]];
    const LP3_COLS = ['#e06666', '#f6b26b', '#ffd966', '#93c47d', '#6fa8dc', '#8e7cc3', '#c27ba0', '#76a5af', '#b6d7a8', '#f9cb9c', '#a4c2f4', '#d5a6bd'];
    // The pentominoes as the sheet has them, y down: the places of their squares; the third one has the letter
    const LP3_PENTS = { F: '1020011112', I: '0001020304', L: '0001020313', N: '1011021203', P: '0010011102', T: '0010201112', U: '0020011121', V: '0001021222', W: '0001111222', X: '1001112112', Y: '1001111213', Z: '0010111222' };
    const lp3Cells = code => code.match(/\d\d/g).map(two => [+two[0], +two[1]]);
    const lp3TraySet = { k: 'lp_deep2', label: 'Depth of the tray (mm)', t: 'range', def: 3, min: 1, max: 12, step: 0.5, on: V => V.kind !== 'pieces', tip: 'How high the rim stands above the floor. Lower than the pieces, so that they are easy to take out.' };
    lp3Own('tangram-pentomino', {
      size: P => (P.puz === 'pento' ? 'Side of one small square (mm)' : 'Side of the finished square (mm)'), kinds: P => { const list = [['all', 'Pieces and tray'], ['pieces', 'Only the pieces'], ['tray', 'Only the tray']]; return P.puz === 'pento' ? list : [list[1], list[2], list[0]]; },
      span: [4, 200], wide: P => { const w = pageDims(P)[0] - P.ml - P.mr, h = pageDims(P)[1] - P.mt - P.mb; return P.puz === 'pento' ? Math.min(P.puzU / 10, (w - 10) / 19, (h - 10) / 13) : Math.min(P.puzU, w - 4, h - 4); },
      settings: P => [lp3Set('high'), lp3Set('edge'), lp3Set('play'), lp3TraySet, ...(P.puz === 'pento' ? [lp3Set('mark'), lp3Set('deep')] : [])],
      make(P, V, width, notes) {
        const pento = P.puz === 'pento', play = V.lp_play, high = Math.max(V.lp_high, V.thin), parts = [], tan = []; if (!pento && width < 40) return { none: 'The pieces would be too small. Make the finished square at least 40 mm wide.' };
        if (V.kind !== 'tray') {
          if (pento) Object.keys(LP3_PENTS).forEach((name, i) => {
            const cells = lp3Cells(LP3_PENTS[name]), ring = mkRegion([cells.map(([x, y]) => p3bRect(x * width, -(y + 1) * width, width, width))], n => n > 0, 0.001)[0].pts, [x, y] = cells[2], col = P.puzCol ? LP3_COLS[i] : P3D_BODY;
            parts.push(Object.assign(lp3Slab([lp3Less(ring, play / 2, V.tol)], { high, edge: V.lp_edge, tol: V.tol, name, col, marks: [{ loops: lp3Word(name, (x + 0.5) * width, -(y + 0.5) * width, width * 0.6, width * 0.45, V), mode: V.lp_mark, deep: Math.min(V.lp_deep, high - V.thin) }] }) || {}, { name }));
          });
          else { LP3_TANGRAM.forEach((ring, i) => tan.push(lp3Slab([lp3Less(lp3Up([ring.map(p => [p[0] * width / 4, p[1] * width / 4])])[0], play / 2, V.tol)], { high, edge: V.lp_edge, tol: V.tol, name: ['Large triangle', 'Large triangle', 'Middle triangle', 'Small triangle', 'Square', 'Small triangle', 'Parallelogram'][i], col: P.puzCol ? LP3_COLS[i] : P3D_BODY }))); parts.push(...tan); }
        }
        if (V.kind !== 'pieces') { const [w, d] = pento ? [10 * width, 6 * width] : [width, width], line = 0.6, ground = pento ? [...Array.from({ length: 9 }, (_, i) => [p3bRect((i + 1) * width - line / 2, 0.02, line, d - 0.04)]), ...Array.from({ length: 5 }, (_, i) => [p3bRect(0.02, (i + 1) * width - line / 2, w - 0.04, line)])] : []; parts.push(lp3Tray(p3bRect(-play / 2, -play / 2, w + play, d + play), V, { deep: V.lp_deep2, ground, notch: [p3bRect(w / 2 - Math.min(9, w / 6), -play / 2 - 20, 2 * Math.min(9, w / 6), 20 + play / 2 + 0.1)] })); notes.push('The notch in the rim lets a fingertip lift the first piece.'); }
        lp3Lost(parts, notes); if (play > 0) notes.push(`Each piece is ${p3dMm(play)} mm narrower than on paper, so that all of them fit into the tray together.`); if (!pento) notes.push('The parallelogram has two different sides: in some figures you have to turn it over. The bevel then lies underneath.');
        return lp3Lay(parts, { notes });
      }
    });

    /* ---------------- pattern blocks ---------------- */
    const LP3_PB = { hex: ['Hexagon', '#f4d03f'], trap: ['Trapezoid', '#e74c3c'], blue: ['Blue rhombus', '#2e86c1'], tan: ['Tan rhombus', '#e3cfa0'], tri: ['Triangle', '#27ae60'], sq: ['Square', '#f39c12'] };
    function lp3Block(kind, s) { const h = s * Math.sqrt(3) / 2; return { hex: [[s / 2, 0], [1.5 * s, 0], [2 * s, h], [1.5 * s, 2 * h], [s / 2, 2 * h], [0, h]], trap: [[0, 0], [2 * s, 0], [1.5 * s, h], [0.5 * s, h]], blue: [[0, 0], [s, 0], [1.5 * s, h], [0.5 * s, h]], tan: [[0, 0], [s, 0], [s + h, s / 2], [h, s / 2]], tri: [[0, 0], [s, 0], [s / 2, h]], sq: [[0, 0], [s, 0], [s, s], [0, s]] }[kind]; }
    lp3Own('pattern-blocks', {
      size: 'Side of the blocks (mm)', span: [10, 60], wide: P => +P.pbSide || 25.4, kinds: [['blocks', 'Blocks']], settings: [lp3Set('high', 6), lp3Set('edge'), lp3Set('many', 4), lp3Set('bed')],
      make(P, V, width, notes) {
        const order = P.pbShapes === 'mix' || !LP3_PB[P.pbShapes] ? Object.keys(LP3_PB) : [P.pbShapes], parts = order.flatMap(kind => lp3Many(lp3Slab([lp3Block(kind, width)], { high: Math.max(V.lp_high, V.thin), edge: V.lp_edge, tol: V.tol, name: LP3_PB[kind][0], col: P.tmLook === 'blank' ? P3D_BODY : LP3_PB[kind][1] }), V.lp_many));
        notes.push('Every side is the same length, except the long side of the trapezoid, which is twice as long. So the blocks fit together with the usual plastic ones when the side is 25.4 mm.'); return lp3Lay(parts, { notes, which: V.lp_bed });
      }
    });

    /* ---------------- algebra tiles ---------------- */
    lp3Own('algebra-tiles', {
      size: 'Side of the unit tile (mm)', span: [8, 30], wide: P => (P.atSize === 'big' ? 18 : 14), kinds: [['tiles', 'Tiles']],
      settings: [lp3Set('high', 3), { k: 'lp_big', label: 'Number of x² tiles', t: 'range', def: 2, min: 0, max: 12, step: 1, tip: 'Of each colour, when the sheet has positive and negative ones.' }, { k: 'lp_bar', label: 'Number of x tiles', t: 'range', def: 6, min: 0, max: 24, step: 1, tip: 'Of each colour, when the sheet has positive and negative ones.' }, { k: 'lp_one', label: 'Number of unit tiles', t: 'range', def: 12, min: 0, max: 60, step: 1, tip: 'Of each colour, when the sheet has positive and negative ones.' },
        { k: 'lp_back', label: 'Red underside', t: 'bool', def: false, on: () => true, tip: 'Positive tiles become red when they are turned over, as in many plastic sets. They get two colours and no negative tiles are added.' }, lp3Set('edge'), lp3Set('mark'), lp3Set('deep'), lp3Set('bed')],
      make(P, V, width, notes) {
        const X = width * (P.atSize === 'big' ? 64 / 18 : 50 / 14), high = Math.max(V.lp_high, V.thin), plain = P.tmLook === 'blank', parts = [], back = V.lp_back && P.atSet !== 'neg', signs = back ? [false] : P.atSet === 'pos' ? [false] : P.atSet === 'neg' ? [true] : [false, true];
        signs.forEach(neg => [['x²', X, X, V.lp_big, '#2e86c1'], ['x', width, X, V.lp_bar, '#27ae60'], ['1', width, width, V.lp_one, '#f1c40f']].forEach(([word, w, d, many, col]) => {
          if (!many) return; const h = Math.min(8, Math.min(w, d) * 0.4), say = (neg ? '−' : '') + word, own = plain ? P3D_BODY : neg ? '#e74c3c' : col;
          const loops = P.atLabels === false && !(neg && plain) ? [] : word === 'x²' ? [...lp3Word((neg ? '−' : '') + 'x', w / 2 - h * 0.25, d / 2, w * 0.6, h, V), ...lp3Word('2', w / 2 + h * (neg ? 0.95 : 0.55), d / 2 + h * 0.45, w * 0.3, Math.max(3, h * 0.6), V)] : lp3Word(say, w / 2, d / 2, w * 0.8, h, V);
          parts.push(...lp3Many(lp3Slab([p3bRect(0, 0, w, d)], { high, edge: V.lp_edge, tol: V.tol, name: say, col: own, marks: [{ loops, mode: V.lp_mark, deep: Math.min(V.lp_deep, high - V.thin) }], under: back ? { high: high / 2, col: '#e74c3c' } : null }), many));
        }));
        if (!parts.length) return { none: 'With no tiles there is nothing to print. Choose a number above 0.' };
        notes.push(`The x tile is ${p3dMm(X)} mm long. That is no whole number of units, as in plastic sets, so nobody can measure x with the units.`); if (back) notes.push(`For the red underside, let the printer change the filament at a height of ${p3dMm(high / 2)} mm, or use the 3MF.`); lp3Lost(parts, notes);
        return lp3Lay(parts, { notes, which: V.lp_bed });
      }
    });

    /* ---------------- counters ---------------- */
    function lp3Shape(kind, s, tol) {
      if (kind === 'square') return p3bRect(0, 0, s, s, Math.min(1.5, s / 8), tol); if (kind === 'star') return Array.from({ length: 10 }, (_, i) => { const r = 0.52 * s * (i % 2 ? 0.45 : 1), a = (90 + 36 * i) * DEG; return [r * Math.cos(a), r * Math.sin(a)]; });
      if (kind === 'heart') { const n = 60, out = Array.from({ length: n }, (_, i) => { const t = TAU * i / n; return [-16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)]; }), by = s * 0.96 / 32; return out.map(p => [p[0] * by, p[1] * by]); }
      return p3dCircle(0, 0, s / 2 - 1, tol);
    }
    lp3Own('counters-tokens', {
      size: 'Size of the counters on the sheet (mm)', span: [10, 80], wide: P => +P.tSize || 20, kinds: [['counters', 'Counters']],
      settings: P => [lp3Set('high', 3), Object.assign(lp3Set('many', P.tShape === 'num' ? 1 : 24, 1, 100), { label: P.tShape === 'num' ? 'How many sets' : 'How many' , max: P.tShape === 'num' ? 6 : 100, tip: P.tShape === 'num' ? 'One set has every number of the sheet once.' : 'How many counters are made. With mixed colours the colours take turns.' }), lp3Set('edge', 'round'), ...(P.tShape === 'num' ? [lp3Set('mark'), lp3Set('deep')] : []), lp3Set('bed')],
      make(P, V, width, notes) {
        const high = Math.max(V.lp_high, V.thin), MIX = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22'], one = lp3Col(P.tCol, '#e74c3c'), two = lp3Col(P.tCol2, '#f1c40f'), kind = P.tShape, ring = lp3Shape(kind, width, V.tol), made = new Map(), parts = [];
        const piece = (col, word) => { const key = col + word; if (!made.has(key)) made.set(key, lp3Slab([ring], { high, edge: V.lp_edge, tol: V.tol, name: word || 'Counter', col, marks: word ? [{ loops: lp3Word(word, 0, 0, width * 0.62, width * 0.42, V), mode: V.lp_mark, deep: Math.min(V.lp_deep, high - V.thin) }] : [], under: kind === 'two' ? { high: high / 2, col: two } : null })); return made.get(key); };
        const colour = i => (P.tMix && kind !== 'two' ? MIX[i % MIX.length] : one);
        if (kind === 'num') for (let set = 0; set < V.lp_many; set++) for (let i = 1; i <= (+P.tNum || 10); i++) parts.push(piece(colour(i - 1), String(i))); else for (let i = 0; i < V.lp_many; i++) parts.push(piece(colour(i), ''));
        if (kind === 'two') notes.push(`One side of each counter is in the first colour, the other in the second. Without the 3MF, let the printer change the filament at a height of ${p3dMm(high / 2)} mm.`); lp3Lost(parts, notes);
        return lp3Lay(parts, { notes, which: V.lp_bed });
      }
    });

    /* ======================== fractions ======================== */
    const LP3_RAIN = ['#d64541', '#e8832e', '#f2c037', '#7fb53c', '#2f9e6b', '#2aa3b5', '#3b7fc4', '#5a5fc0', '#8d52b5', '#c04f96', '#9a6b43', '#6f7a86', '#b8443a', '#4d8b31', '#2b6ea8', '#7a4f9c'];
    lp3Own('fraction-strips', {
      size: 'Length of the whole strip (mm)', span: [80, 214], wide: P => Math.min(214, pageDims(P)[0] - P.ml - P.mr), kinds: [['pieces', 'Strips'], ['tray', 'Tray for the strips']],
      settings: P => [lp3Set('high', 4), { k: 'lp_row', label: 'Width of the strips (mm)', t: 'range', def: 14, min: 8, max: 30, step: 0.5, tip: 'How deep each row is. On the sheet a row is 14 mm, or less when there are many.' }, { k: 'lp_deno', label: 'Which strips', t: 'sel', def: 'all', opts: [['all', 'All of the sheet'], ['even', 'Only 1, 2, 4, 8 and 16 parts'], ['three', 'Only 1, 3, 6, 9 and 12 parts'], ['five', 'Only 1, 2, 5 and 10 parts']], tip: 'A smaller set prints faster and is easier to keep in order.' }, lp3Set('edge'), lp3Set('play'), Object.assign({}, lp3TraySet, { on: V => V.kind === 'tray' }), ...(P.fracLabels ? [lp3Set('mark'), lp3Set('deep')] : []), lp3Set('bed')],
      list: (P, V) => Array.from({ length: Math.round(P.maxDen) || 12 }, (_, i) => i + 1).filter(d => V.lp_deno === 'all' || { even: [1, 2, 4, 8, 16], three: [1, 3, 6, 9, 12], five: [1, 2, 5, 10] }[V.lp_deno].includes(d)),
      make(P, V, width, notes) {
        const list = this.list(P, V), row = V.lp_row, play = V.lp_play, high = Math.max(V.lp_high, V.thin), parts = [];
        if (V.kind === 'tray') {
          const rows = Math.max(1, Math.min(list.length, Math.floor((P3D_BED - 6) / row))); if (rows < list.length) notes.push(`The tray has room for ${rows} rows on a bed of ${P3D_BED} mm. Choose fewer strips or narrower ones.`); const w = width + play, d = rows * row + play;
          parts.push(lp3Tray(p3bRect(0, 0, w, d), V, { deep: V.lp_deep2, notch: [p3bRect(-20, d / 2 - 9, 20.1, 18)] })); notes.push('Lay the rows under each other, the whole one at the top. The notch lets a fingertip lift the first piece.'); return lp3Lay(parts, { notes });
        }
        list.forEach((den, k) => { const w = width / den, box = Math.min(w - 2.4, row), piece = lp3Slab([p3bRect(play / 2, play / 2, w - play, row - play)], { high, edge: V.lp_edge, tol: V.tol, name: den === 1 ? '1' : `1/${den}`, col: LP3_RAIN[k % 16], marks: P.fracLabels ? [{ loops: lp3Part(den, w / 2, row / 2, box, row - 3, V), mode: V.lp_mark, deep: Math.min(V.lp_deep, high - V.thin) }] : [] }); parts.push(...lp3Many(piece, den)); });
        if (play > 0) notes.push(`Each piece is ${p3dMm(play)} mm shorter than its share of the whole, so that a full row is never longer than the whole strip.`); if (P.decimal) notes.push('The decimals of the sheet would be too small on the pieces, so they are left out.'); lp3Lost(parts, notes);
        return lp3Lay(parts, { notes, which: V.lp_bed });
      }
    });
    lp3Own('fraction-circles', {
      size: 'Width of the circles (mm)', span: [40, 160], kinds: [['pieces', 'Pieces'], ['dish', 'Dish for one circle']],
      wide: P => { const w = pageDims(P)[0] - P.ml - P.mr, h = pageDims(P)[1] - P.mt - P.mb, n = P.dens === 'one' ? 6 : 9; let best = 0; for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols); best = Math.max(best, Math.min((w - 6 * (cols - 1)) / cols, (h - 6 * (rows - 1)) / rows)); } return Math.max(40, +(best - 2).toFixed(1)); },
      settings: P => [lp3Set('high', 4), ...(P.dens === 'one' ? [lp3Set('many', 2, 1, 12)] : []), lp3Set('edge'), lp3Set('play'), Object.assign({}, lp3TraySet, { on: V => V.kind === 'dish', label: 'Depth of the dish (mm)' }), ...(P.labelsF ? [lp3Set('mark'), lp3Set('deep')] : []), lp3Set('bed')],
      make(P, V, width, notes) {
        const R = width / 2, play = V.lp_play, high = Math.max(V.lp_high, V.thin), one = P.dens === 'one', list = one ? Array(Math.round(V.lp_many || 1)).fill(Math.round(P.den) || 8) : [1, 2, 3, 4, 5, 6, 8, 10, 12], parts = [];
        if (V.kind === 'dish') { parts.push(lp3Tray(p3dCircle(0, 0, R + play / 2, V.tol), V, { deep: V.lp_deep2, name: 'Dish', notch: [p3bRect(R - 1, -9, 20, 18)] })); notes.push('Every circle of the set fits into this dish, one at a time. Print one for each pupil, or one for each circle.'); return lp3Lay(parts, { notes }); }
        list.forEach((den, k) => {
          const col = LP3_RAIN[one ? k % 16 : k], half = Math.PI / den, piece = []; if (den === 1) { parts.push(lp3Slab([p3dCircle(0, 0, R - play / 2, V.tol)], { high, edge: V.lp_edge, tol: V.tol, name: '1', col, marks: P.labelsF ? [{ loops: lp3Part(1, 0, 0, R, R * 0.5, V), mode: V.lp_mark, deep: Math.min(V.lp_deep, high - V.thin) }] : [] })); return; }
          const room = Math.min(2 * R * 0.62 * Math.sin(half) * 0.9 - play - 1, R * 0.5), away = (1.5 - play / 2) / Math.sin(half) + 0.02;
          for (let i = 0; i < den; i++) {
            const mid = Math.PI / 2 - (2 * i + 1) * half, ring = p3bSector(0, 0, 0, R, mid - half, mid + half, V.tol).slice(0, -1), tip = [[0, 0]], arc = ring.filter(p => Math.hypot(p[0], p[1]) > R / 2), less = lp3Less(tip.concat(arc), play / 2, V.tol), at = den === 2 ? 0.45 : 0.64;
            piece.push(lp3Shift(lp3Slab([less], { high, edge: V.lp_edge, tol: V.tol, name: `1/${den}`, col, marks: P.labelsF ? [{ loops: lp3Part(den, at * R * Math.cos(mid), at * R * Math.sin(mid), room, Math.min(room * 1.25, R * 0.42), V), mode: V.lp_mark, deep: Math.min(V.lp_deep, high - V.thin) }] : [] }), away * Math.cos(mid), away * Math.sin(mid)));
          }
          parts.push({ list: piece });
        });
        lp3Lost(parts.flatMap(item => item.list || [item]), notes); if (play > 0) notes.push(`Each piece is ${p3dMm(play)} mm narrower than its share, so that a full circle always closes.`);
        return lp3Lay(parts, { notes, which: V.lp_bed });
      }
    });

    /* ======================== tiles ======================== */
    function lp3Zellij() {
      const at = (r, a) => [r * Math.cos(a * DEG), r * Math.sin(a * DEG)], star = inner => Array.from({ length: 16 }, (_, i) => at(i % 2 ? inner : 1, 22.5 * i - 90)), many = (n, turn) => Array.from({ length: n }, (_, i) => at(1, turn + 360 * i / n));
      return [['Eight-point star', star(Math.cos(45 * DEG) / Math.cos(22.5 * DEG))], ['Sharp eight-point star', star(0.55)], ['Octagon', many(8, 22.5)], ['Square', many(4, 45)], ['Cross', [[-0.35, -1], [0.35, -1], [0.35, -0.35], [1, -0.35], [1, 0.35], [0.35, 0.35], [0.35, 1], [-0.35, 1], [-0.35, 0.35], [-1, 0.35], [-1, -0.35], [-0.35, -0.35]]], ['Lozenge', [[-1, 0], [-0.59, -0.41], [0.59, -0.41], [1, 0], [0.59, 0.41], [-0.59, 0.41]]], ['Kite', [[0, -1], [0.38, -0.08], [0, 0.6], [-0.38, -0.08]]], ['Bow tie', [[-1, -0.6], [-0.3, -0.18], [0.3, -0.18], [1, -0.6], [1, 0.6], [0.3, 0.18], [-0.3, 0.18], [-1, 0.6]]]];
    }
    lp3Own('zellij-shapes', {
      size: 'From the middle to the point (mm)', span: [8, 60], wide: P => +P.zSize || 18, kinds: [['pieces', 'Pieces']], settings: [lp3Set('high', 5), lp3Set('many', 3), lp3Set('edge'), lp3Set('bed')],
      make(P, V, width, notes) {
        const cols = ['#2b6ea8', '#1f8a5b', '#e7c14b', '#b8433b'], parts = lp3Zellij().flatMap(([name, ring], i) => lp3Many(lp3Slab(lp3Up([ring.map(p => [p[0] * width, p[1] * width])]), { high: Math.max(V.lp_high, V.thin), edge: V.lp_edge, tol: V.tol, name, col: cols[i % 4] }), V.lp_many));
        notes.push('Pieces to lay patterns with, or models to draw round on clay or tile.'); return lp3Lay(parts, { notes, which: V.lp_bed });
      }
    });
    lp3Own('epp-shapes', {
      size: 'Side of the finished shape (mm)', span: [8, 90], wide: P => +P.eSide || 25.4, kinds: P => (P.eSeam > 0 ? [['both', 'Both templates'], ['paper', 'Template for the papers'], ['window', 'Window template for the fabric']] : [['paper', 'Template for the papers']]),
      settings: [lp3Set('high', 2, 0.8, 5), { k: 'lp_grip', label: 'Hole in the middle (mm, 0 = none)', t: 'range', def: 6, min: 0, max: 20, step: 0.5, tip: 'To hold the template down with a finger, or to push the paper out again.' }],
      ring(P, s) { const n = { hex: 6, tri: 3, oct: 8, sq: 4, pent: 5 }[P.eShape], h = s * Math.sqrt(3) / 2; if (P.eShape === 'diamond') return [[0, 0], [s, 0], [1.5 * s, h], [0.5 * s, h]]; if (P.eShape === 'half' || !n) return [[0, 0], [2 * s, 0], [1.5 * s, h], [0.5 * s, h]]; const r = s / (2 * Math.sin(Math.PI / n)), from = -90 - 180 / n; return Array.from({ length: n }, (_, i) => [r * Math.cos((from + 360 * i / n) * DEG), r * Math.sin((from + 360 * i / n) * DEG)]); },
      make(P, V, width, notes) {
        const base = this.ring(P, width), high = Math.max(V.lp_high, V.thin), seam = +P.eSeam || 0, parts = [], { r, p } = mkBiggest([base]), hole = Math.min(V.lp_grip / 2, r - 4), kind = seam > 0 ? V.kind : 'paper';
        if (kind !== 'window') parts.push(lp3Slab([base].concat(hole > 1 ? [p3bHole(p3dCircle(p[0], p[1], hole, V.tol))] : []), { high, edge: 'sharp', tol: V.tol, name: 'Template for the papers', col: P3B_COL }));
        if (kind !== 'paper') { const out = makeOffset(base, -seam, { tol: V.tol })[0]; if (seam < V.thin) return { none: 'The seam allowance is narrower than your thinnest wall.' }; parts.push(lp3Slab([out, p3bHole(base)], { high, edge: 'sharp', tol: V.tol, name: 'Window template for the fabric', col: P3B_COL2 })); notes.push(`Through the window you see the finished patch. Cut the fabric round the outside: that adds the seam of ${p3dMm(seam)} mm.`); }
        notes.push('Do not print these smaller or larger afterwards: the size is that of the finished patch. Keep them away from a hot iron.'); return lp3Lay(parts, { notes });
      }
    });

    /* ======================== Penrose tiles ======================== */
    const LP3_PNCOLS = { redblue: ['#b8443a', '#2b6ea8'], copper: ['#c0601e', '#2f6b4f'], gold: ['#d9a23a', '#7a4f9c'], ink: ['#222222', '#8a8a8a'] }, LP3_PHI = (1 + Math.sqrt(5)) / 2;
    // The four tiles, y up. arcs: [corner, radius in edges, colour]
    function lp3Penrose(kind, s) {
      const tile = (half, a, b) => { const way = half * DEG, side = [a * Math.sin(way), a * Math.cos(way)]; return [[0, 0], [side[0], side[1]], [0, b], [-side[0], side[1]]]; };
      if (kind === 'thick' || kind === 'thin') { const thick = kind === 'thick', half = thick ? 36 : 72; return { ring: tile(half, s, 2 * s * Math.cos(half * DEG)), arcs: [[0, s * (thick ? 1 / LP3_PHI : 1 / LP3_PHI ** 2), 0], [2, s / LP3_PHI ** 3, 1]] }; }
      const e = s / LP3_PHI; if (kind === 'kite') return { ring: tile(36, s, s), arcs: [[0, e, 0], [2, e / LP3_PHI, 1]] };
      return { ring: tile(36, s, e), arcs: [[0, e / LP3_PHI, 0], [2, e / LP3_PHI ** 2, 1]] };
    }
    // The band of an arc round a corner, from edge to edge of the tile
    function lp3Band(ring, no, r, w, tol) {
      const n = ring.length, c = ring[no], p = ring[(no + n - 1) % n], q = ring[(no + 1) % n], a0 = Math.atan2(q[1] - c[1], q[0] - c[0]); let a1 = Math.atan2(p[1] - c[1], p[0] - c[0]); while (a1 < a0) a1 += TAU; return p3bSector(c[0], c[1], Math.max(0.05, r - w / 2), r + w / 2, a0, a1, tol);
    }
    function lp3Curved(ids, title) {
      lp3Own(ids[0], {
        size: 'Longest edge of the tiles (mm)', span: [10, 80], wide: P => +P.pnSize || 20, kinds: [['two', 'Curves in their colours, level with the top'], ['raised', 'Curves raised'], ['sunk', 'Curves sunk into the tiles']],
        settings: [lp3Set('high', 4), Object.assign(lp3Set('many', 13, 1, 60), { label: title[2], tip: 'The other kind follows by itself. In an endless Penrose tiling there are about 1.6 times as many of the first kind.' }), { k: 'lp_line', label: 'Width of the curves (mm)', t: 'range', def: 2, min: 0.8, max: 6, step: 0.1, tip: 'On the sheet it may be thinner. Under 1 mm a second colour hardly shows.' }, { k: 'lp_deep', label: 'Depth or height of the curves (mm)', t: 'range', def: 0.6, min: 0.2, max: 2, step: 0.1, tip: 'How far they go into the tiles or stand above them.' }, lp3Set('play', 0.2), lp3Set('bed')],
        make(P, V, width, notes) {
          const high = Math.max(V.lp_high, V.thin), cols = LP3_PNCOLS[P.pnArcCol] || LP3_PNCOLS.redblue, less = V.lp_play / 2, deep = Math.min(V.lp_deep, high - V.thin), w = Math.max(V.lp_line, V.thin), parts = [], first = Math.round(V.lp_many), counts = [first, Math.max(1, Math.round(first / LP3_PHI))];
          title[0].forEach((kind, i) => {
            const { ring, arcs } = lp3Penrose(kind, width), own = makeOffset(ring, less, { tol: V.tol })[0] || ring, shapes = [{ rings: [own], fill: p3bFill([0, high, 0]) }], names = [[title[1][i], i ? '#dce8e6' : '#f1e2c2']];
            arcs.forEach(([no, r, col]) => { const band = lp3Band(ring, no, r, Math.min(w, r * 0.9), V.tol), clip = mkRegion([[band], [own]], (one, two) => one > 0 && two > 0, 0.002).flatMap(piece => [piece.pts, ...piece.holes]), number = V.kind === 'sunk' ? null : col + 1; if (number && !names[number]) names[number] = [col ? 'Second curve' : 'First curve', cols[col]]; shapes.push({ rings: clip, fill: was => (was.length !== 1 || was[0][1] !== high ? was : V.kind === 'raised' ? was.concat([[high, high + deep, number]]) : p3bSink(deep, number)(was)) }); });      // the two curves of a kite touch: the first one keeps that place
            parts.push(...lp3Many(lp3Built(p3bBuild(shapes, names, V.tol), title[1][i]), counts[i]));
          });
          notes.push('Lay the tiles so that curves of one colour meet at every edge. Then the pattern never repeats.', title[3]); if (less > 0) notes.push(`Each tile is ${p3dMm(2 * less)} mm narrower than on paper, so that a large pattern stays flat.`);
          return lp3Lay(parts, { notes, which: V.lp_bed });
        }
      });
    }
    lp3Curved(['penrose-arcs-rhombs'], [['thick', 'thin'], ['Thick rhomb', 'Thin rhomb'], 'Number of thick rhombs', 'The thick rhomb has corners of 72 and 108 degrees, the thin one of 36 and 144.']);
    lp3Curved(['penrose-arcs-kites'], [['kite', 'dart'], ['Kite', 'Dart'], 'Number of kites', 'Kite and dart have the same long edge; the short one is 1.618 times shorter.']);
    lp3Own('penrose-birds', {
      size: 'Longest edge of the tiles (mm)', span: [20, 90], wide: P => +P.bfSize || 34, kinds: [['pieces', 'Birds and fish']], settings: [lp3Set('high', 4), Object.assign(lp3Set('many', 13, 1, 60), { label: 'Number of birds', tip: 'The fish follow by themselves: in an endless pattern there are about 1.6 birds for every fish.' }), lp3Set('edge'), lp3Set('play'), lp3Set('bed')],
      make(P, V, width, notes) {
        const [ampL, ampS] = { gentle: [0.09, 0.14], wavy: [0.13, 0.2], bold: [0.17, 0.26] }[P.bfCurve] || [0.13, 0.2], [KC, DC] = { classic: [['#e9b949', '#d98b3a', '#f0cf7a'], ['#5f93b8', '#3f6f9a', '#8fb8d4']], autumn: [['#c0601e', '#9c2f1e', '#e0a13a'], ['#4f7a43', '#2f5a3a', '#8fae6a']], pastel: [['#f8c8d4', '#fde2b8', '#f6d1c1'], ['#c4dcf4', '#c8ecd4', '#dccdf2']] }[P.bfCol] || [['#e9b949', '#d98b3a', '#f0cf7a'], ['#5f93b8', '#3f6f9a', '#8fb8d4']];
        const high = Math.max(V.lp_high, V.thin), first = Math.round(V.lp_many), counts = [first, Math.max(1, Math.round(first / LP3_PHI))], parts = [], n = Math.max(12, Math.ceil(width / 1.5));
        ['kite', 'dart'].forEach((kind, i) => {
          // the sheet's own bending, with its y down: an edge runs from its corner of the first colour to that of the second
          const ring = lp3Penrose(kind, width).ring.map(p => [p[0], -p[1]]), CC = i ? [1, 0, 1, 0] : [0, 1, 0, 1], bent = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); return Array.from({ length: n }, (_, k) => { const t = (k + 1) / n, off = L > 0.8 * width ? ampL * L * Math.sin(TAU * t) : ampS * L * Math.sin(Math.PI * t); return [p[0] + dx * t - dy / L * off, p[1] + dy * t + dx / L * off]; }); }, tile = i ? [ring[2], ring[3], ring[0], ring[1]] : ring;
          const out = [tile[0]]; tile.forEach((a, k) => { const b = tile[(k + 1) % 4]; if (CC[k] === 0) out.push(...bent(a, b)); else out.push(...bent(b, a).reverse().slice(1), b); }); out.pop();
          const up = lp3Up([out])[0], less = lp3Less(up, V.lp_play / 2, V.tol), nose = i ? tile[2] : tile[0], m = [0, 1].map(a => tile.reduce((sum, p) => sum + p[a], 0) / 4), far = Math.hypot(nose[0] - m[0], nose[1] - m[1]), u = [(nose[0] - m[0]) / far, (nose[1] - m[1]) / far], e = Math.hypot(tile[0][0] - tile[2][0], tile[0][1] - tile[2][1]); let v = [-u[1], u[0]]; if ((tile[1][0] - m[0]) * v[0] + (tile[1][1] - m[1]) * v[1] < 0) v = [-v[0], -v[1]];
          const at = (back, side) => [nose[0] - u[0] * back * e + v[0] * side * e, -(nose[1] - u[1] * back * e + v[1] * side * e)], body = i ? mkBiggest([less]) : null, on = (back, side) => [body.p[0] + (u[0] * -back + v[0] * side) * body.r, body.p[1] - (u[1] * -back + v[1] * side) * body.r], eye = i ? on(-0.45, 0.1) : at(0.37, 0.065), size = Math.max(0.7, e * 0.045), line = Math.max(0.8, V.thin), marks = P.bfFaces === false ? [] : [p3dCircle(eye[0], eye[1], size, V.tol)];
          if (P.bfFaces !== false) { const mid = [m[0], -m[1]], tail = [tile[i ? 0 : 2][0], -tile[i ? 0 : 2][1]], side = [tile[3][0], -tile[3][1]], mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], from = i ? on(0.35, 0.6) : mix(mid, [nose[0], -nose[1]], 0.1), to = i ? on(0.35, -0.6) : mix(mix(mid, tail, 0.55), side, 0.25), knee = i ? on(-0.2, 0) : mix(mix(mid, side, 0.45), tail, 0.15); marks.push(...p3bStroke(Array.from({ length: 13 }, (_, k) => { const t = k / 12; return [0, 1].map(a => (1 - t) ** 2 * from[a] + 2 * t * (1 - t) * knee[a] + t * t * to[a]); }), line, V.tol)); }
          const made = [0, 1, 2].map(k => lp3Slab([less], { high, edge: V.lp_edge, tol: V.tol, name: i ? 'Fish' : 'Bird', col: P.mono ? P3D_BODY : (i ? DC : KC)[k], marks: marks.map(loop => ({ loops: [loop], mode: 'sunk', deep: Math.min(0.6, high - V.thin) })) })); for (let k = 0; k < counts[i]; k++) parts.push(made[k % 3]);
        });
        notes.push('The bent edges only fit in the ways that Penrose allows, so the pattern never repeats.', 'All faces look up. The pieces are not for turning over.'); return lp3Lay(parts, { notes, which: V.lp_bed });
      }
    });

    /* ======================== jigsaw ======================== */
    function lp3Knob(from, to, knob, tab, tol) {          // one side of a piece, as the sheet draws it; y down
      const long = Math.hypot(to[0] - from[0], to[1] - from[1]), ux = (to[0] - from[0]) / long, uy = (to[1] - from[1]) / long, mid = long / 2, at = (a, b) => [from[0] + ux * a - uy * b * knob, from[1] + uy * a + ux * b * knob]; if (!knob) return [to];
      const out = [at(mid - 0.34 * tab, 0)], n = Math.max(5, Math.ceil(Math.sqrt(tab / tol) / 2.2)); let last = [-0.34, 0]; [[[-0.12, 0], [-0.1, 0.2], [-0.24, 0.36]], [[-0.5, 0.66], [-0.3, 1], [0, 1]], [[0.3, 1], [0.5, 0.66], [0.24, 0.36]], [[0.1, 0.2], [0.12, 0], [0.34, 0]]].forEach(([p, q, r]) => { for (let i = 1; i <= n; i++) { const t = i / n, s = 1 - t, c = [0, 1].map(a => s ** 3 * last[a] + 3 * s * s * t * p[a] + 3 * s * t * t * q[a] + t ** 3 * r[a]); out.push(at(mid + c[0] * tab, c[1] * tab)); } last = r; });
      out.push(to); return out;
    }
    // The sheet's own row of random numbers (tpl-model10.js), so that the knobs are where the sheet has them
    function lp3Luck(start) { let now = (start * 2654435761 + 12345) >>> 0; return () => { now = (now + 0x6D2B79F5) >>> 0; let mix = Math.imul(now ^ now >>> 15, 1 | now); mix ^= mix + Math.imul(mix ^ mix >>> 7, 61 | mix); return ((mix ^ mix >>> 14) >>> 0) / 4294967296; }; }
    function lp3Piece(x, y, w, h, knobs, tab, tol) { const c = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; return c.flatMap((p, i) => lp3Knob(p, c[(i + 1) % 4], knobs[i], tab, tol)); }
    lp3Own('piece-puzzle', {
      size: P => (P.kind === 'same' ? 'Side of one piece (mm)' : 'Width of the finished puzzle (mm)'), span: [20, 214], wide: P => (P.kind === 'same' ? { 1: 134, 2: 92, 4: 68 }[P.per] || 68 : P.kind === 'whole' ? 155 : 190), kinds: [['pieces', 'Pieces'], ['tray', 'Tray for the puzzle']],
      settings: P => [lp3Set('high', 3), ...(P.kind === 'same' ? [lp3Set('many', 6, 1, 60)] : []), Object.assign(lp3Set('edge'), { def: 'bevel' }), lp3Set('play', 0.3, 0, 0.8), ...(P.kind === 'same' ? [] : [{ k: 'lp_num', label: 'Number each piece underneath', t: 'bool', def: false, adv: true, tip: 'Sinks a number into the underside of each piece, so that a mixed box is easy to sort. Row by row, from the top left.' }]), Object.assign({}, lp3TraySet, { on: V => V.kind === 'tray', def: 2 }), lp3Set('bed')],
      cut(P) { const found = /(\d+)\D+(\d+)/.exec(P.cut || '') || [0, 3, 4], many = Math.max(4, Math.min(40, Math.round(P.many) || 24)); if (P.kind === 'whole') return [+found[1], +found[2]]; let best = null; for (let down = 2; down <= 8; down++) { const across = Math.ceil(many / down); if (across < down || across > 10) continue; const score = (across * down - many) * 1.3 + Math.abs(across / down - 1.35) * 3; if (!best || score < best[2]) best = [across, down, score]; } return best; },
      make(P, V, width, notes) {
        const same = P.kind === 'same', [across, down] = same ? [1, 1] : this.cut(P), cw = same ? width : width / across, ch = same ? width : P.kind === 'whole' ? width * 253.4 / 189.9 / down : cw, tab = Math.min(cw, ch) * 0.2, play = V.lp_play, high = Math.max(V.lp_high, V.thin), parts = [], tol = Math.max(V.tol, 0.01);
        if (tab < 3) return { none: 'The knobs of the pieces would be too small. Make the puzzle larger, or choose fewer pieces on the sheet.' };
        if (V.kind === 'tray') { if (same) return { none: 'These pieces go on in every direction, so they have no tray. Print the pieces.' }; const w = cw * across, d = ch * down; parts.push(lp3Tray(p3bRect(0, 0, w + play, d + play), V, { deep: V.lp_deep2, notch: [p3bRect(w / 2 - 9, -20, 18, 20.1)] })); return lp3Lay(parts, { notes }); }
        if (same) { parts.push(...lp3Many(lp3Slab([lp3Less(lp3Up([lp3Piece(0, 0, cw, ch, [-1, 1, -1, 1], tab, tol)])[0], play / 2, V.tol)], { high, edge: V.lp_edge, tol: V.tol, name: 'Pieces', col: '#5b93c7' }), V.lp_many)); notes.push('All pieces are the same. Turn every second one by a quarter, and they go on in every direction.'); return lp3Lay(parts, { notes, which: V.lp_bed }); }
        const luck = lp3Luck(+P.seed || 1), flip = () => (luck() < 0.5 ? 1 : -1), uprights = Array.from({ length: down }, () => Array.from({ length: across - 1 }, flip)), levels = Array.from({ length: down - 1 }, () => Array.from({ length: across }, flip)), tints = ['#8fb8de', '#f2c66d', '#9ccf9f', '#eba79e', '#bba6dd', '#8fd0cd'];
        for (let row = 0; row < down; row++) for (let col = 0; col < across; col++) {
          const knobs = [row ? -levels[row - 1][col] : 0, col < across - 1 ? uprights[row][col] : 0, row < down - 1 ? levels[row][col] : 0, col ? -uprights[row][col - 1] : 0], ring = lp3Less(lp3Up([lp3Piece(col * cw, row * ch, cw, ch, knobs, tab, tol)])[0], play / 2, V.tol), no = row * across + col + 1; let part = lp3Slab([ring], { high, edge: V.lp_edge, tol: V.tol, name: `Piece ${no}`, col: tints[(col + row * 2) % 6] });
          if (part && V.lp_num) { const word = lp3Word(String(no), 0, 0, cw * 0.4, Math.min(ch * 0.3, 8), V), under = lp3Under(part.single, word, (col + 0.5) * cw, -(row + 0.5) * ch, Math.min(0.6, high - V.thin)); if (under) part = Object.assign({}, part, { single: under, bodies: [Object.assign({}, part.bodies[0], { mesh: under })] }); }
          parts.push(part);
        }
        if (P.kind === 'whole') notes.push('On the sheet the puzzle is 190 mm wide. As it opens here it is smaller, so that its tray fits on a bed of 220 mm too.');
        notes.push(`${across} × ${down} pieces. Draw or paint on them once the puzzle is together, or glue a picture on it and cut along the gaps.`, 'With 0.3 mm of play the pieces go together easily. Printers that lay down too much plastic need more.'); return lp3Lay(parts, { notes, which: V.lp_bed });
      }
    });
    // Letters sunk into the underside, readable from below: the lower face is opened round them
    function lp3Under(mesh, loops, x, y, deep) {
      if (!loops.length) return null; const U = P3D_UNIT, pts = mesh.pts.slice(), tri = [], next = new Map(); let sum = 0;
      for (let t = 0; t < mesh.tri.length; t += 3) { const ids = [mesh.tri[t], mesh.tri[t + 1], mesh.tri[t + 2]]; if (ids.every(v => pts[3 * v + 2] === 0)) { sum++; ids.forEach((v, i) => { const w = ids[(i + 1) % 3], back = w + ' ' + v; if (next.has(back)) next.delete(back); else next.set(v + ' ' + w, [v, w]); }); } else tri.push(...ids); }
      const go = new Map([...next.values()]), rings = [], roofs = []; while (go.size) { const start = go.keys().next().value, ring = []; let v = start; do { ring.push(v); const w = go.get(v); go.delete(v); v = w; } while (v !== start && v !== undefined); rings.push(ring); } if (!sum || !rings.length) return null;
      loops.map(ring => ring.map(p => [x - p[0], y + p[1]])).map(ring => p3sRing(ring)).filter(Boolean).forEach(ring => { const at = pts.length / 3; [0, deep].forEach(z => ring.forEach(p => pts.push(p[0], p[1], Math.round(z * U)))); const n = ring.length, low = ring.map((_, i) => at + i), top = low.map(v => v + n); rings.push(low.slice().reverse()); low.forEach((v, i) => { const j = (i + 1) % n; tri.push(v, low[j], top[j], v, top[j], top[i]); }); roofs.push(top); });
      const down = [0, 0, -1]; if (!p3sFill(pts, rings, down, tri) || !p3sFill(pts, roofs, down, tri)) return null; return p3sGood({ pts, tri });
    }
