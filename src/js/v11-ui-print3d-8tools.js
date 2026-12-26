    /**
     * ============================================================================
     * V11 3D PRINT, STAMP, CUTTER AND MOSAIC: flat drawings as tools for clay and as a puzzle (see P3D_WAYS in v11-ui-print3d-0real.js)
     *
     * P3D_WAYS.tool, stamp    the drawing in relief, MIRRORED, on a grip that gets narrower downwards. It prints with the picture up, without supports.
     * P3D_WAYS.tool, cutter   the outline as a blade with a rim to press on, the inner lines a little lower: they only mark the dough. Mirrored on the bed too: it is
     *                         turned over to cut.
     * P3D_WAYS.mosaic         every closed piece as a tile of its own, and a tray in which they fit with the play that was asked for. Pieces that are too small stay part of
     *                         the tray or are left out. Tiles of one colour are one body, so that each colour gets its own filament.
     * It uses fpFlat, fpPieces, fpSheet and fpPiece of -8pieces, p3sStack and p3sSet of -0shape, and wvAround and wvSolid of -8woven. Names that start with tl are for this file.
     * ============================================================================
     */

    const TL_NONE = 'The lines of this drawing shut in no pieces that are large enough at this size. Make it larger, or choose the flat relief.';
    // The drawing as a mirror shows it. Whole circles stay circles, parts of them become lines of short pieces
    function tlMirror(cap) {
      const turn = pts => pts.map(p => [-p[0], p[1]]), line = ln => { const whole = ln.closed && ln.arc && Math.abs(Math.abs(ln.arc.a1 - ln.arc.a0) - TAU) < 1e-6; return Object.assign({}, ln, { pts: turn(ln.pts), arc: whole ? Object.assign({}, ln.arc, { cx: -ln.arc.cx, a0: 0, a1: TAU }) : null, kind: whole ? ln.kind : ln.kind === 'arc' ? 'curve' : ln.kind }); };
      return Object.assign({}, cap, { lines: cap.lines.map(line), fills: cap.fills.map(f => Object.assign({}, f, { pts: turn(f.pts), holes: (f.holes || []).map(turn) })), clip: cap.clip && { pts: turn(cap.clip.pts), circle: cap.clip.circle ? Object.assign({}, cap.clip.circle, { cx: -cap.clip.circle.cx }) : null } });
    }
    const tlLoops = (flat, ids) => ids.map(v => [flat.X[v] / P3D_UNIT, flat.Y[v] / P3D_UNIT]);
    // What p3dMake did by itself, in words
    function tlSaid(data, V, notes) {
      const warn = text => notes.push({ text, kind: 'warn' }); if (data.alone) notes.push(data.alone === 'round' ? 'By itself this drawing does not hold together as one piece, so a circle was put round it.' : 'By itself this drawing does not hold together as one piece, so a rectangle was put round it.');
      if (data.small) notes.push(`Spaces too narrow to stay open, now filled: ${data.small}`); if (data.followed) notes.push(`Too much detail for this precision: here curves are followed to about ${p3dMm(data.followed)} mm.`); return warn;
    }

    /* ======================== stamp ======================== */
    function tlStamp(P, V, width, ctx) {
      const notes = [], thick = Math.max(2, V.thin), deep = Math.max(0.3, +V.tl_deep), data = fpFlat(ctx, { kind: 'colours', line: V.tl_line, rim: V.tl_rim, plate: thick, rise: 0, fill: 0.4, edge: V.tl_edge, room: 0, least: 0.6, round: 0, reels: 2, hole: 0, tiles: 1, ink: true }, V, width, tlMirror); if (data.tooMany || data.none) return data.tooMany ? { tooMany: true } : { none: typeof data.none === 'string' ? data.none : TL_NONE };
      const { flat } = data, pieces = fpPieces(data); if (!pieces.length) return { none: TL_NONE }; const warn = tlSaid(data, V, notes), outer = flat.loops.filter(lp => lp.b === 0).map(lp => lp.ids); if (outer.length !== 1) return { none: P3S_FAIL };
      const grip = Math.max(+V.tl_grip, 5), rings = [tlLoops(flat, outer[0])], big = mkBiggest(rings).r, back = Math.min(grip, big * +V.tl_narrow / 100), low = grip, face = low + thick, lines = V.tl_what !== 'pieces', zl = face + (lines ? deep : 0), zp = face + (lines ? 0 : deep), net = fpSheet(flat, pieces, () => ({ stops: null, high: () => zp }), () => zl, data.tol); if (!net) return { none: P3S_FAIL };
      const body = fpBody(); fpSkin(body, net, l => (l ? zp : zl), () => null); const put = (v, z) => body.at(flat.X[v] / P3D_UNIT, flat.Y[v] / P3D_UNIT, z);
      outer[0].forEach((v, i) => { const w = outer[0][(i + 1) % outer[0].length], a = put(v, low), b = put(w, low), c = put(w, zl), d = put(v, zl); body.add(a, b, c); body.add(a, c, d); });
      // from the grip on the bed out to the edge of the plate: the longer the way inwards, the lower
      const under = fpPiece([outer[0].map(v => [flat.X[v], flat.Y[v]])], back > 0.3 ? [back] : null, data.tol); if (!under) return { none: P3S_FAIL };
      if (back <= 0.3) { const ring = outer[0], X = ring.map(v => flat.X[v]), Y = ring.map(v => flat.Y[v]), fill = p3dFill(X, Y, [ring.map((_, i) => i)]); if (!fill) return { none: P3S_FAIL }; ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length], a = put(v, 0), b = put(w, 0), c = put(w, low), d = put(v, low); body.add(a, b, c); body.add(a, c, d); }); for (let i = 0; i < fill.length; i += 3) body.add(put(ring[fill[i]], 0), put(ring[fill[i + 2]], 0), put(ring[fill[i + 1]], 0)); }
      else { const at = v => { const z = low * (1 - Math.min(1, under.D[v] / back)); return body.at(under.X[v] / P3D_UNIT, under.Y[v] / P3D_UNIT, under.D[v] > back - 0.002 ? 0 : z); }; for (let i = 0; i < under.tri.length; i += 3) body.add(at(under.tri[i]), at(under.tri[i + 2]), at(under.tri[i + 1])); }
      if (+V.tl_line < V.thin - 1e-9) warn(`Lines made ${p3dMm(Math.max(data.line, V.thin))} mm wide, your thinnest wall.`);
      notes.push('The picture is mirrored on purpose: what you print with it reads the right way round.', 'It stands on its grip and prints with the picture up, without supports.', 'For ink: rub the printing face level on fine sandpaper, or print it in soft filament (TPU). For clay: dust it with a little cornstarch, so that it lets go.');
      return fpDone([{ name: 'Stamp', col: P3D_BODY, mesh: body }], body, notes);
    }

    /* ======================== cutter ======================== */
    function tlCutter(P, V, width, ctx) {
      const notes = [], inner = V.tl_inner, edge = Math.max(+V.tl_blade, V.thin), line = Math.max(+V.tl_marks, V.thin), high = Math.max(+V.tl_high, 5), foot = Math.max(1.6, V.thin), wide = Math.max(+V.tl_foot, 0), tol = Math.max(V.tol, 0.004);
      const data = fpFlat(ctx, { kind: 'open', line, rim: line, thick: 2, plate: 1, rise: 0, fill: 0, edge: V.tl_edge, room: 0, least: 1.2, round: 0, ties: 4, reels: 2, hole: 0, tiles: 1, ink: true }, V, width, tlMirror); if (data.tooMany || data.none) return data.tooMany ? { tooMany: true } : { none: typeof data.none === 'string' ? data.none : TL_NONE };
      const { flat } = data, outs = flat.loops.filter(lp => lp.b === 0).map(lp => tlLoops(flat, lp.ids)), holes = flat.loops.filter(lp => lp.a === 2).map(lp => tlLoops(flat, lp.ids)); if (outs.length !== 1) return { none: 'The outline of this drawing is in several parts, so it would be several cutters. Choose a circle or a rectangle as the outline.' };
      const warn = tlSaid(data, V, notes), grow = (ring, d) => makeOffset(ring, -d, { round: true, tol, minArea: 0 }).filter(one => mkArea(one) > 0).sort((one, two) => mkArea(two) - mkArea(one))[0], soft = +V.tl_soft; let shape = outs[0];
      if (soft > 0) { const open = grow(shape, soft), back = open && grow(open, -2 * soft), again = back && grow(back, soft); if (again && mkArea(again) > 0.5 * mkArea(shape)) shape = again; }
      const blade = grow(shape, edge), step = grow(shape, edge + 0.8), rim = wide > 0.8 ? grow(shape, edge + wide) : null; if (!blade || !step) return { none: P3S_FAIL }; const less = inner === 'cut' ? 0 : Math.min(high - foot - 1, Math.max(0.4, +V.tl_less)), open = inner === 'none' || !holes.length ? [shape] : mkRegion([holes, [shape]], (one, two) => one > 0 && two > 0, 0.004).flatMap(part => [part.pts, ...part.holes]);
      const layers = []; if (rim) layers.push({ high: p3sWhole(foot), loops: [rim] }); layers.push({ high: p3sWhole(foot + 0.3 * (high - foot)), loops: [step] }, { high: p3sWhole(high), loops: [blade] }); if (inner !== 'none' && holes.length) layers.push({ high: p3sWhole(high - less), loops: [shape] }); layers.push({ high: 0, loops: open });
      let mesh = null; for (const snap of [0.004, 0.01, 0.02]) { mesh = tlStack(layers, snap); if (mesh) break; } if (!mesh) return { none: P3S_FAIL };
      if (inner !== 'none') { const narrow = holes.filter(ring => mkBiggest([ring]).r < 2).length; if (narrow) warn(`Small spaces in which dough or clay can stick: ${narrow}. A larger cutter or only the outline is easier to clean.`); }
      if (+V.tl_blade < V.thin - 1e-9) warn(`The blade was made ${p3dMm(edge)} mm thick, your thinnest wall.`);
      notes.push('The cutter is mirrored on the bed: turned over, with the rim on top, it cuts the shape as the sheet shows it.', 'Printed plastic is not safe with food for long: dough hides in the lines and the cutter is hard to clean. For cookies, lay cling film between, use it once, or keep it for clay.'); if (inner === 'mark') notes.push(`The inner lines end ${p3dMm(less)} mm below the blade: they press a mark into the dough and do not cut through.`);
      const done = fpDone([{ name: 'Cutter', col: '#e07b39', mesh }], mesh, notes); if (!done.none) { done.wall = Math.min(edge, inner === 'none' ? edge : line); done.info2 = { edge, less, high }; } return done;
    }
    // Layers over each other as one body: the last one round a place decides how high it is there (as p3sStack, for heights that go up and down again)
    function tlStack(layers, snap) {
      const segs = []; layers.forEach(one => wvEdges(one.loops, segs)); const net = wvNet(segs, (x, y) => { let at = null; layers.forEach((one, i) => { if (wvIn(one.loops, x, y)) at = i + 1; }); return at && layers[at - 1].high > 0 ? at : null; }, snap); if (!net || net.tooMany) return null; return wvSolid(net, l => layers[l - 1].high / P3D_UNIT);
    }
    P3D_WAYS.tool = {
      name: 'Stamp or cutter', size: (P, V) => (V && V.kind === 'cutter' ? 'Width of the shape it cuts (mm)' : 'Width of the picture (mm)'), wide: (P, V) => (V && V.kind === 'cutter' ? 80 : 50), kinds: [['stamp', 'Stamp for ink or clay'], ['cutter', 'Cutter for clay or dough']],
      settings: (P, kind) => fpOwn(kind, [
        { k: 'tl_what', label: 'What prints', t: 'sel', def: 'lines', opts: [['lines', 'The lines'], ['pieces', 'The pieces between them']], by: ['stamp'], tip: 'The part of the drawing that stands up and touches the paper or the clay.' },
        { k: 'tl_line', label: 'Width of the lines (mm)', t: 'range', def: 1.2, min: 0.1, max: 8, step: 0.1, by: ['stamp'], tip: 'How wide the lines of the picture are. Very thin ones break when they are pressed.' },
        { k: 'tl_deep', label: 'Depth of the picture (mm)', t: 'range', def: 1.6, min: 0.3, max: 8, step: 0.1, by: ['stamp'], tip: 'How far the raised parts stand out. 1 mm is enough for ink, clay takes 2 mm or more.' },
        { k: 'tl_grip', label: 'Height of the grip (mm)', t: 'range', def: 24, min: 5, max: 80, step: 1, by: ['stamp'], tip: 'How long the part is that you hold.' },
        { k: 'tl_narrow', label: 'Grip gets narrower (%)', t: 'range', def: 45, min: 0, max: 80, step: 5, adv: true, by: ['stamp'], tip: 'How much narrower the grip is at its end than the picture. At 0 it goes straight down.' },
        { k: 'tl_rim', label: 'Width of the outer line (mm)', t: 'range', def: 1.6, min: 0.4, max: 20, step: 0.1, adv: true, by: ['stamp'], tip: 'The line along the outer edge prints too. It is never narrower than the others.' },
        { k: 'tl_high', label: 'Height of the cutter (mm)', t: 'range', def: 14, min: 6, max: 40, step: 1, by: ['cutter'], tip: 'A little more than the dough or clay is thick.' },
        { k: 'tl_inner', label: 'Lines inside', t: 'sel', def: 'mark', opts: [['mark', 'Only press a mark'], ['cut', 'Cut through too'], ['none', 'No lines']], by: ['cutter'], tip: 'The lines inside the outline can mark the dough, cut it into its pieces, or be left out.' },
        { k: 'tl_blade', label: 'Thickness of the cutting edge (mm)', t: 'range', def: 0.8, min: 0.4, max: 2, step: 0.1, by: ['cutter'], tip: 'Two lines of the nozzle, 0.8 mm, cut well and hold. The wall is thicker near the rim.' },
        { k: 'tl_less', label: 'Inner lines lower by (mm)', t: 'range', def: 3, min: 0.4, max: 15, step: 0.2, by: ['cutter'], on: V => V.tl_inner === 'mark', tip: 'How far the inner lines stay above the table while the outline cuts through.' },
        { k: 'tl_marks', label: 'Width of the inner lines (mm)', t: 'range', def: 1, min: 0.4, max: 5, step: 0.1, adv: true, by: ['cutter'], on: V => V.tl_inner !== 'none', tip: 'How wide the lines inside the outline are.' },
        { k: 'tl_foot', label: 'Width of the rim (mm)', t: 'range', def: 4, min: 0, max: 15, step: 0.5, adv: true, by: ['cutter'], tip: 'The flat edge on which you press with your hand.' },
        { k: 'tl_soft', label: 'Smooth small corners (mm)', t: 'range', def: 0.4, min: 0, max: 5, step: 0.1, adv: true, by: ['cutter'], tip: 'Rounds corners and fills narrow gaps, where dough would stick or tear.' },
        { k: 'tl_edge', label: 'Outer shape', t: 'sel', def: 'own', opts: [['own', 'As the drawing ends'], ['rect', 'A rectangle round it'], ['round', 'A circle round it']], adv: true, tip: 'The outline of the print. A drawing that does not hold together by itself gets a circle or a rectangle.' }
      ]),
      make: (P, V, width, ctx) => (V.kind === 'cutter' ? tlCutter : tlStamp)(P, V, width, ctx)
    };

    /* ======================== mosaic tiles in a tray ======================== */
    // As wide as asked for, also where a frame that only held the drawing together falls away or the outline is not round
    function tlMosaic(P, V, width, ctx) {
      let ask = width, got = tlMosaicOf(P, V, ask, ctx); for (let i = 0; i < 2 && got.info2 && Math.abs(got.info2.real - width) > 0.002 * width; i++) { ask *= width / got.info2.real; const next = tlMosaicOf(P, V, ask, ctx); if (!next.info2) break; got = next; } return got;
    }
    function tlMosaicOf(P, V, width, ctx) {
      V = Object.assign(ctlDefaults(P3D_WAYS.mosaic.settings()), V);
      const notes = [], play = Math.max(0.05, +V.tm_play), high = Math.max(+V.tm_high, 1), wall = Math.max(+V.tm_wall, V.thin, 0.8), floor = Math.max(+V.tm_floor, V.thin), lip = Math.max(0, +V.tm_lip), least = Math.max(+V.tm_least, V.thin), bevel = Math.min(+V.tm_bevel, 0.4 * high, 0.3 * least), tray = V.kind !== 'tiles', side = tray ? wall + play : 0;
      // the lines of the drawing become the play between the tiles
      const data = fpFlat(ctx, { kind: 'colours', line: play, rim: play, plate: 1, rise: 0, fill: 0.4, edge: V.tm_edge, room: 0, least: 0.2, round: 0, reels: Math.max(2, +V.tm_reels), hole: 0, tiles: V.tm_tiles, ink: true }, Object.assign({}, V, { thin: Math.min(V.thin, play) }), Math.max(5, width - 2 * side)); if (data.tooMany || data.none) return data.tooMany ? { tooMany: true } : { none: typeof data.none === 'string' ? data.none : TL_NONE };
      const all = fpPieces(data).map(pc => Object.assign(pc, { mm: pc.loops.map(ring => ring.map(p => [p[0] / P3D_UNIT, p[1] / P3D_UNIT])) })); all.forEach(pc => { const big = mkBiggest(pc.mm); pc.r = big.r; pc.mid = big.p; }); // what lies between the drawing and a frame that was only put round it to hold it together is no tile
      const frame = data.alone && V.tm_edge === 'own' ? data.flat.loops.filter(lp => lp.b === 0).map(lp => tlLoops(data.flat, lp.ids)) : [], beside = pc => frame.some(ring => pc.mm[0].some(p => ring.some((q, i) => { const r = ring[(i + 1) % ring.length]; return mkSegDist(p[0], p[1], q[0], q[1], r[0], r[1]) < 1.4 * play + 0.02; }))); if (frame.length) for (let i = all.length - 1; i >= 0; i--) if (beside(all[i])) all.splice(i, 1);
      // a narrow piece with other tiles in its holes (tracery) holds them best as part of the tray
      const large = all.filter(pc => 2 * pc.r >= least), nets = tray && V.tm_tiny !== 'out' ? large.filter(pc => pc.mm.length > 1 && 2 * pc.r < 10 && large.some(two => two !== pc && pc.mm.slice(1).some(hole => wvIn([hole], two.mid[0], two.mid[1])))) : [], good = large.filter(pc => !nets.includes(pc)), tiny = all.length - large.length; if (good.length < 2) return { none: TL_NONE };
      if (good.length > 900) return { none: `That would be ${good.length} tiles. Make the smallest tile larger or choose a drawing with fewer pieces.` };
      const tones = [...new Set(good.map(pc => pc.tone))].sort((one, two) => one - two), sum = good.reduce((v, pc) => v + pc.loops.reduce((many, ring) => many + ring.length, 0), 0), bent = bevel > 0.05 && sum < 60000;
      const tile = pc => {
        const got = fpPiece(pc.loops, bent ? [bevel] : null, data.tol); if (!got) return null; const net = { X: got.X, Y: got.Y, tri: got.tri, lab: new Array(got.tri.length / 3).fill(1) }; const [x0, y0] = wvHome(net), mesh = wvSolid(net, (l, v) => high - (bent ? Math.max(0, bevel - got.D[v]) : 0)); if (!mesh) return null; pc.at = [x0, y0]; return mesh;
      };
      const made = []; for (const pc of good) { const mesh = tile(pc) || (() => { const plate = p3sPlate(pc.mm[0], pc.mm.slice(1), 0, high); if (!plate) return null; const { lo } = p3sBox([plate]); pc.at = [lo[0], lo[1]]; return p3sShift(plate, lo); })(); if (!mesh) return { none: P3S_FAIL }; made.push(mesh); }
      const parts = [], done = { play, high, floor, lip, pocket: null, tiles: good, real: mkBox(good.map(pc => pc.mm[0])).w };
      if (tray) {
        // the room for the tiles: all of them, wider by the play; narrow slits between them close
        const list = V.tm_tiny === 'out' ? all : good, more = 0.35, area = loops => mkRegion([loops], n => n > 0, 0.004), wide = area(list.flatMap(pc => makeOffset(pc.mm[0], -(play + more), { holes: pc.mm.slice(1), round: true, tol: data.tol, minArea: 0 }))), pocket = area(wide.flatMap(part => makeOffset(part.pts, more, { holes: part.holes, round: true, tol: data.tol, minArea: 0 }))); if (!pocket.length) return { none: P3S_FAIL };
        // what stays between them is as high as the tiles, but only where it is thick enough to print
        const islands = pocket.flatMap(part => part.holes).map(ring => ring.slice().reverse()).filter(ring => 2 * mkBiggest([ring]).r >= Math.max(V.thin, 0.8)), rooms = pocket.map(part => part.pts); let outer = wvAround(rooms, 'own', wall, data.tol); if (outer.length !== 1) outer = wvAround(rooms, 'rect', wall, data.tol);
        const mesh = tlStack([{ high: p3sWhole(floor + high + lip), loops: outer }, { high: p3sWhole(floor), loops: rooms }].concat(islands.length ? [{ high: p3sWhole(floor + high), loops: islands }] : []), 0.004); if (!mesh) return { none: P3S_FAIL }; done.pocket = { rooms, islands }; done.real = mkBox(outer).w;
        parts.push({ name: 'Tray', bodies: [{ name: 'Tray', col: '#7a5a3c', mesh }] }); const facts = p3dFacts(mesh); done.tray = facts;
      }
      // the tiles beside it: as in the picture with more space between them, or packed close together
      const space = Math.max(1, +V.tm_space); let set = null, pack = V.tm_lay === 'pack', spread = 1;
      const colourBody = (tone, i, meshes) => ({ name: `Tiles, colour ${i + 1}`, col: good.find(pc => pc.tone === tone).col, mesh: p3sJoin(meshes) });
      if (!pack) {      // every tile moves outwards from the middle, all by the same share, until the nearest two are far enough apart
        const boxes = good.map(pc => mkBox([pc.mm[0]])), order = good.map((_, i) => i).sort((one, two) => boxes[one].x0 - boxes[two].x0), near = []; good.forEach((pc, i) => { pc.c = [(boxes[i].x0 + boxes[i].x1) / 2, (boxes[i].y0 + boxes[i].y1) / 2]; });
        order.forEach((i, at) => { for (let k = at + 1; k < order.length; k++) { const j = order[k]; if (boxes[j].x0 > boxes[i].x1 + space) break; if (boxes[j].y0 > boxes[i].y1 + space || boxes[j].y1 < boxes[i].y0 - space) continue; near.push([i, j]); } });
        const gapOf = (i, j, more) => { const dx = (good[j].c[0] - good[i].c[0]) * more, dy = (good[j].c[1] - good[i].c[1]) * more, one = good[i].mm[0], two = good[j].mm[0]; let least2 = Infinity; const run = (from, to, x, y) => { for (const p of from) { const px = p[0] - x, py = p[1] - y; for (let q = 0, r = to.length - 1; q < to.length; r = q++) { const d = mkSegDist(px, py, to[r][0], to[r][1], to[q][0], to[q][1]); if (d < least2) least2 = d; } } }; run(one, two, dx, dy); run(two, one, -dx, -dy); return least2; };
        const enough = more => near.every(([i, j]) => gapOf(i, j, more) >= space - 0.01); spread = 1.02; while (spread < 1.6 && !enough(spread - 1)) spread += spread < 1.2 ? 0.03 : 0.08;
        // one tile lies inside another, or the rooms are too long and narrow for that
        if (!enough(spread - 1) || good.some((pc, i) => pc.mm.length > 1 && good.some((two, j) => j !== i && boxes[j].x0 > boxes[i].x0 && boxes[j].x1 < boxes[i].x1 && boxes[j].y0 > boxes[i].y0 && boxes[j].y1 < boxes[i].y1))) { pack = true; notes.push('In this drawing some tiles lie inside others, so they were packed close together on the bed.'); }
      }
      if (pack) { const laid = p3sSet(good.map((pc, i) => ({ name: 'Tile', bodies: [{ name: 'Tile', col: String(pc.tone), mesh: made[i] }] })), { gap: space }); if (laid.none) return laid; const by = tones.map((tone, i) => colourBody(tone, i, laid.bodies.filter(one => one.col === String(tone)).map(one => one.mesh))); parts.push({ name: 'Tiles', bodies: by, single: p3sJoin(by.map(one => one.mesh)) }); }
      else {
        const moved = made.map((mesh, i) => { const dx = good[i].c[0] * (spread - 1), dy = good[i].c[1] * (spread - 1); return p3sMove(mesh, good[i].at[0] / P3D_UNIT + dx, good[i].at[1] / P3D_UNIT + dy, 0); }); done.spread = spread;
        const by = tones.map((tone, i) => colourBody(tone, i, moved.filter((_, k) => good[k].tone === tone))); parts.push({ name: 'Tiles', bodies: by, single: p3sJoin(by.map(one => one.mesh)) });
      }
      notes.push(`Tiles: ${good.length}, colours: ${tones.length}`); if (tiny) notes.push(V.tm_tiny === 'out' || !tray ? `Pieces too small for a tile, left out: ${tiny}` : `Pieces too small for a tile, now part of the tray: ${tiny}`);
      if (nets.length) notes.push(`Pieces with tiles in their openings, now part of the tray: ${nets.length}`);
      notes.push(`Between the tiles and along the wall there are ${p3dMm(play)} mm of play. If they are too tight on your printer, make the play larger.`, 'For true colours, give each colour of tiles its own filament, or print the colours one after another.'); if (data.followed) notes.push(`Too much detail for this precision: here curves are followed to about ${p3dMm(data.followed)} mm.`);
      const small = Math.min(...good.map(pc => 2 * pc.r)); if (small < 5) notes.push('The smallest tiles are tiny. Keep them away from small children, and use a brim if they come off the bed.');
      set = p3sSet(parts, { gap: 5, notes }); if (!set.none) { set.info2 = done; set.wall = Math.min(wall, small); } return set;
    }
    P3D_WAYS.mosaic = {
      name: 'Mosaic tiles in a tray', size: (P, V) => (V && V.kind === 'tiles' ? 'Width of the finished mosaic (mm)' : 'Width of the tray (mm)'), wide: () => 110, kinds: [['tray', 'Tiles and their tray'], ['tiles', 'Only the tiles']],
      settings: (P, kind) => fpOwn(kind, [
        { k: 'tm_play', label: 'Play between the tiles (mm)', t: 'range', def: 0.3, min: 0.05, max: 1.5, step: 0.05, tip: 'The free space round every tile. 0.3 mm suits most printers, resin printers can do with 0.15.' },
        { k: 'tm_high', label: 'Thickness of the tiles (mm)', t: 'range', def: 3.6, min: 1, max: 15, step: 0.2, tip: 'How thick each tile is.' },
        { k: 'tm_least', label: 'Smallest tile (mm)', t: 'range', def: 2.4, min: 0.8, max: 15, step: 0.2, tip: 'Pieces narrower than this are no tiles of their own. They would get lost or be hard to pick up.' },
        { k: 'tm_tiny', label: 'Pieces that are too small', t: 'sel', def: 'tray', opts: [['tray', 'Become part of the tray'], ['out', 'Are left out']], by: ['tray'], tip: 'As part of the tray they stand up from its floor and hold the tiles round them in place.' },
        { k: 'tm_lay', label: 'The tiles lie', t: 'sel', def: 'own', opts: [['own', 'As in the picture'], ['pack', 'Packed close together']], tip: 'As in the picture they are easy to find again. Packed they take less room on the bed.' },
        { k: 'tm_reels', label: 'Colours at most', t: 'range', def: 8, min: 2, max: 16, step: 1, adv: true, tip: 'The colours that look most alike become one when there are more than this. One is kept for the tray.' },
        { k: 'tm_bevel', label: 'Slanting edges (mm)', t: 'range', def: 0.4, min: 0, max: 2, step: 0.1, adv: true, tip: 'Breaks the sharp upper edges of the tiles, so that they are pleasant to touch.' },
        { k: 'tm_space', label: 'Space between tiles on the bed (mm)', t: 'range', def: 1.2, min: 1, max: 10, step: 0.2, adv: true, tip: 'With less than 1 mm the tiles could stick to each other while they print.' },
        { k: 'tm_floor', label: 'Thickness of the floor (mm)', t: 'range', def: 1.6, min: 0.4, max: 8, step: 0.1, adv: true, by: ['tray'], tip: 'How thick the bottom of the tray is.' },
        { k: 'tm_wall', label: 'Thickness of the wall (mm)', t: 'range', def: 2.4, min: 0.8, max: 15, step: 0.1, adv: true, by: ['tray'], tip: 'How thick the wall round the tiles is.' },
        { k: 'tm_lip', label: 'Wall higher than the tiles (mm)', t: 'range', def: 0.8, min: 0, max: 10, step: 0.1, adv: true, by: ['tray'], tip: 'A little edge above the tiles. At 0 the wall and the tiles are level.' },
        { k: 'tm_edge', label: 'Outer shape', t: 'sel', def: 'own', opts: [['own', 'As the drawing ends'], ['rect', 'A rectangle round it'], ['round', 'A circle round it']], adv: true, tip: 'The outline of the mosaic. What lies between the drawing and that outline becomes tiles too.' },
        ...(lpMore() ? [lpMoreField({ k: 'tm_tiles', adv: true })] : [])
      ]),
      make: tlMosaic
    };
    ptWays();      // the twisted vase and the ball run, from -8paths, which is read before the files they build on
