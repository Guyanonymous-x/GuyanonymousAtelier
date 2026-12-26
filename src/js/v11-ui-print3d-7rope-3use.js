    /**
     * ============================================================================
     * V11 3D PRINT, REAL SHAPES 7: rope and flat bands in the tab 3D print, for P3D_REAL['celtic-designer'], ['celtic-knots'] and ['knot-shapes']
     *
     *   rpEntry(pre, source, more)   an entry of P3D_REAL. pre: how its settings begin, two letters and _, so that each generator keeps its own. source: (P, band) => what
     *                                rpKnot wants (see -7rope-1settle.js), or null; band: how wide the rope is to be, in % of a unit, or 0 as drawn.
     *                                Another woven pattern needs only this: P3D_REAL['its id'] = rpEntry('xx_', P => ({ strands, width }), { wide: P => null })
     *   rpJob(source, P, V, width, pre)   makes it in small pieces of time: { step(ms) -> data or null, part (0 to 1), look() -> bodies on their way }. A rope that has come
     *                                to rest is remembered: another colour, twist or precision does not settle it again
     * The width is that of the finished knot from side to side (X), as in the app Celtic Knots, also when the knot is longer than wide.
     * The settings of the designer are kept in its own text for them (P.lay), as the app keeps them in its files: rpLoad and rpSave.
     * ============================================================================
     */
    const RP_KINDS = [['rope', 'Rope that has settled'], ['base', 'Rope on the shape underneath'], ['band', 'Flat bands, over and under'], ['bandbase', 'Flat bands on the shape underneath']];
    const RP_ROPES = ['Smooth cord or wire', 'Thread or string (2 strands)', 'Classic rope (3 strands)', 'Rope (4 strands)', 'Cable (6 strands)', 'Fine cord (12 strands)'];
    const RP_GROUNDS = ['Flat surface', 'Dome (part of a ball)', 'Oval dome', 'Cushion', 'Arch (part of a cylinder)', 'Cone', 'Bell', 'Ring', 'Waves'];
    const RP_MOST = [400000, 1200000, 2000000];      // triangles at most: at the usual precision, at a finer one, when the pieces were set by hand
    const rpIsRope = V => V.kind !== 'band' && V.kind !== 'bandbase', rpHasBase = V => V.kind === 'base' || V.kind === 'bandbase';
    function rpSettings(pre) {
      const opts = list => list.map((name, i) => [String(i), name]), bent = V => +V[pre + 'ground'] > 0, sim = V => rpIsRope(V) && V[pre + 'sim'] !== false, one = (k, rest) => Object.assign({ k: pre + k }, rest), share = (k, label, def, min, max, rest) => one(k, Object.assign({ label, t: 'range', def, min, max, step: 1 }, rest));
      return [
        one('rope', { label: 'Kind of rope', t: 'sel', def: '2', opts: opts(RP_ROPES), on: rpIsRope, tip: 'How many plies are twisted together. Where two ropes cross, a ply of each faces the other one.' }),
        one('thick', { label: 'Thickness of the rope (mm, 0 = as drawn)', t: 'range', def: 0, min: 0, max: 40, step: 0.1, tip: 'How thick the rope is, or how wide a flat band. The whole piece keeps its size. The drawing does not change.' }),
        one('high', { label: 'Thickness of the band (mm, 0 = by itself)', t: 'range', def: 0, min: 0, max: 20, step: 0.05, on: V => !rpIsRope(V), tip: 'How thick a band is. Where one lies on another, the print is twice as high.' }),
        share('twist', 'Twist (%)', 60, 0, 100, { on: V => rpIsRope(V) && +V[pre + 'rope'] > 0, tip: 'How tightly the plies are laid round each other.' }),
        share('uneven', 'Natural unevenness (%)', 30, 0, 100, { on: rpIsRope, tip: 'Small differences in thickness and place, as in real rope. At 0 it is perfectly even.' }),
        one('ground', { label: 'Shape underneath', t: 'sel', def: '0', opts: opts(RP_GROUNDS), tip: 'What the knot lies on. It can be printed too: choose that above, under How it is made.' }),
        share('depth', 'Depth of that shape (%, below 0 = hollow)', 40, -95, 95, { on: bent, tip: 'How far it bulges outwards, or inwards below 0. The words below say how much that is in mm.' }),
        share('wide', 'Size of that shape (% of the knot)', 100, 10, 500, { on: bent, tip: 'At 100 it is as large as the knot. Larger shapes bend less under it.' }),
        one('deepmm', { label: 'Depth of that shape in mm (0 = as in %)', t: 'range', def: 0, min: 0, max: 230, step: 0.1, adv: true, on: bent, tip: 'The depth as a measure. It goes before the depth in percent; that still says whether it is hollow.' }),
        one('widemm', { label: 'Width of that shape in mm (0 = as in %)', t: 'range', def: 0, min: 0, max: 1000, step: 0.1, adv: true, on: bent, tip: 'The width as a measure. It goes before the size in percent.' }),
        one('sim', { label: 'Let the rope settle', t: 'bool', def: true, on: rpIsRope, tip: 'Its weight pulls the rope down onto what lies underneath, until it rests. Without this it is only laid up and down by rule.' }),
        share('stiff', 'Stiffness (%)', 40, 0, 100, { on: sim, tip: 'Stiff rope swings in wide curves over what it crosses. Soft rope follows every shape.' }),
        share('give', 'Presses into other rope (%)', 35, 0, 100, { on: rpIsRope, tip: 'How far two ropes flatten each other where they touch. More makes the knot lower and joins it more firmly.' }),
        share('loose', 'Looseness (%)', 50, 0, 100, { on: sim, tip: 'How much slack the rope has. Loose rope sinks deeper between its crossings.' }),
        one('flat', { label: 'Flat underside', t: 'bool', def: true, on: rpIsRope, tip: 'Presses the rope flat where it lies, so that it holds on the bed of the printer.' }),
        one('show', { label: 'Show the shape underneath in the picture', t: 'bool', def: true, adv: true, on: V => bent(V) && !rpHasBase(V), tip: 'Only the picture shows it. It is not in the files.' }),
        one('tall', { label: 'Length of the knot (mm, 0 = as drawn)', t: 'range', def: 0, min: 0, max: 600, step: 0.1, adv: true, tip: 'The measure from top to bottom of the drawing, set by itself. The rope stays round; only the space between the ropes changes.' }),
        one('pieces', { label: 'Pieces along each stretch (0 = by the precision)', t: 'range', def: 0, min: 0, max: 64, step: 1, adv: true, on: rpIsRope, tip: 'How many rings of corners the skin has between two crossings of a plain knot. More is smoother and makes a larger file.' }),
        one('sides', { label: 'Sides around the rope (0 = by the precision)', t: 'range', def: 0, min: 0, max: 120, step: 12, adv: true, on: rpIsRope, tip: 'How many corners the rope has all round. More is smoother and makes a larger file.' })
      ];
    }
    // The settings of the tab as those of the engine
    function rpLay(V, pre) {
      const num = (k, low, high) => Math.max(low, Math.min(high, Number.isFinite(+V[pre + k]) ? +V[pre + k] : low)), rope = rpIsRope(V);
      return { give: num('give', 0, 100) / 100, loose: num('loose', 0, 100) / 100, stiff: num('stiff', 0, 100) / 100, twist: num('twist', 0, 100) / 100, natural: rope ? num('uneven', 0, 100) / 100 : 0, kind: num('rope', 0, 5), flat: rope ? V[pre + 'flat'] !== false : true, still: !rope || V[pre + 'sim'] === false, ground: num('ground', 0, 8), depth: num('depth', -95, 95) / 100, wide: num('wide', 10, 500) / 100, solid: rpHasBase(V) };
    }

    const RP_REST = [];      // the last ropes that came to rest: { key, S }
    const rpMm = v => I18N.num(+v.toFixed(2)), rpMany = v => I18N.num(Math.round(v / 100) * 100);
    // How many pieces hold together by themselves: ropes that cross each other are one
    function rpPieces(knot) { const own = knot.courses.map((_, i) => i), top = i => { while (own[i] !== i) i = own[i]; return i; }; knot.courses.forEach((one, i) => one.cross.forEach(k => { own[top(i)] = top(k.other); })); return new Set(own.map((_, i) => top(i))).size; }

    function rpJob(source, P, V, width, pre) {
      const job = { part: 0, step: null, look: () => null }, stop = text => { job.part = 1; job.step = () => ({ none: text }); return job; }, rope = rpIsRope(V), solid = rpHasBase(V), thin = V.thin > 0 ? V.thin : 0.8, tol = V.tol > 0 ? V.tol : 0.02, lay = rpLay(V, pre), tall = Math.max(0, +V[pre + 'tall'] || 0), notes = [], warn = text => notes.push({ text, kind: 'warn' });
      if (!(width > 0 && width < 1e5)) return stop('This could not be made from this drawing.');
      const get = band => { const G = source(P, band); return G && G.strands.some(one => one.pts.length > 1) ? rpKnot(G) : null; }; let knot = get(0); if (!knot) return stop('There is no rope in this drawing yet.');
      // Another thickness changes how near the rope comes to the rim, and so the size: this takes a few tries, as in the app
      let sizes = rpSizes(knot, lay, width, tall); const asked = Math.max(0, +V[pre + 'thick'] || 0), body = rope && lay.flat ? 0.86 : 1, goal = Math.max(asked || sizes.rope, thin / body);
      if (Math.abs(goal - sizes.rope) > 1e-4) {
        let band = knot.width; for (let i = 0; i < 12; i++) { band = Math.max(0.2, Math.min(0.9, band * goal / sizes.rope)); knot = get(100 * band); sizes = rpSizes(knot, lay, width, tall); if (Math.abs(sizes.rope - goal) < 1e-4) break; }
        if (sizes.rope * body < thin - 1e-3) return stop(`At this size the rope would be thinner than your thinnest wall. It works from a width of ${rpMm(Math.ceil(width * thin / body / sizes.rope * 1.02))} mm, or with a smaller thinnest wall.`);
        if (asked && Math.abs(sizes.rope - asked) > 0.01) warn(`Here the rope can be neither thinner nor thicker than this. It was made ${rpMm(sizes.rope)} mm thick.`); else if (!asked) warn(`The rope was made as thick as the thinnest wall allows: ${rpMm(sizes.rope)} mm.`);
      }
      const { scale } = sizes, deepmm = +V[pre + 'deepmm'] || 0, widemm = +V[pre + 'widemm'] || 0;
      if (lay.ground && (deepmm > 0 || widemm > 0)) {
        const sign = lay.depth < 0 ? -1 : 1, probe = () => rpGround(Object.assign({}, lay, { depth: 0.5 }), knot, sizes);
        if (widemm > 0) { const wide = Math.max(0.1, Math.min(5, lay.wide * widemm / scale / probe().broad)); lay.depth = Math.max(-0.95, Math.min(0.95, lay.depth * lay.wide / wide)); lay.wide = wide; }      // just as deep as before
        if (deepmm > 0) lay.depth = sign * Math.min(0.95, deepmm / scale / probe().highest);
      }
      const key = JSON.stringify([knot.key, knot.width, knot.turn, sizes.X, sizes.Y, knot.w, knot.h, lay.give, lay.loose, lay.stiff, lay.natural, lay.flat, lay.still, lay.ground, lay.depth, lay.wide]), kept = RP_REST.find(one => one.key === key), S = kept ? Object.assign({}, kept.S, { sizes }) : rpSettle(knot, lay, sizes), resting = !!kept || S.total === 0;
      const twist = { kind: lay.kind, twist: lay.twist, natural: lay.natural, give: lay.give, flat: lay.flat }, bent = !S.ground.flat, thick = rope ? 0 : Math.max(thin, +V[pre + 'high'] > 0 ? +V[pre + 'high'] : 0.4 * sizes.rope), show = bent && !solid && V[pre + 'show'] !== false, name = rope ? 'Rope' : 'Woven flat bands';
      if (!rope && +V[pre + 'high'] > 0 && +V[pre + 'high'] < thin - 1e-6) warn(`The band was made as thick as the thinnest wall allows: ${rpMm(thin)} mm.`);
      const parts = []; let look = null, made = 0, stage = resting ? 'skin' : 'rest', coarse = false;

      const skins = (S2, one) => { const cubes = rpCubes(S2.X(), S2.Y(), S2.Z(), 2.4 * S2.radius); return knot.courses.map((_, i) => rpSkin(S2, i, cubes, one)); };
      job.look = () => {      // where the rope is now, quickly made
        if (!rope || stage !== 'rest') return null; const points = knot.courses.reduce((sum, one) => sum + rpRings(one, 7), 0), around = Math.max(12, 4 * RP_PLIES[lay.kind]), less = Math.min(1, 45000 / (points * around)), list = skins(S, Object.assign({}, twist, { pieces: Math.max(3, Math.floor(7 * less)), around })); list.forEach(one => one.run(Infinity)); const built = rpBuild(S, list, { solid, show, quick: true, soft: true, name }); return built.bodies.concat(built.show);
      };
      const begin = () => {
        const hand = rope && (+V[pre + 'pieces'] > 0 || +V[pre + 'sides'] > 0);
        if (rope) {
          const auto = rpFine(S, twist, tol), most = RP_MOST[hand ? 2 : tol >= 0.015 ? 0 : 1]; look = Object.assign({}, twist, { pieces: +V[pre + 'pieces'] > 0 ? Math.max(4, Math.round(+V[pre + 'pieces'])) : auto.pieces, around: Math.max(4 * RP_PLIES[lay.kind], +V[pre + 'sides'] > 0 ? Math.max(12, Math.round(+V[pre + 'sides'] / 12) * 12) : auto.around) });
          for (;;) { const count = knot.courses.reduce((sum, one) => sum + rpRings(one, look.pieces) * look.around * 2, 0); if (count <= most || look.pieces <= 4) break; const less = Math.sqrt(most / count); look.pieces = Math.max(4, Math.min(look.pieces - 1, Math.round(look.pieces * less))); look.around = Math.max(12, 4 * RP_PLIES[lay.kind], Math.ceil(look.around * less / 12) * 12); coarse = true; }
          parts.push(...skins(S, look));
        } else {
          const rise = thick / scale, bend = 1.5 + 0.5 * rise * (Math.PI / 0.6) ** 2, one = { thick: rise, hair: Math.max(0.012, Math.min(0.03, 0.03 * sizes.rope)) / scale, sink: solid, pieces: Math.max(8, Math.min(64, Math.ceil(Math.SQRT2 / Math.sqrt(8 * tol / scale / bend)))) };
          for (;;) { const count = knot.courses.reduce((sum, c) => sum + c.len / Math.SQRT2 * one.pieces * 36, 0); if (count <= RP_MOST[tol >= 0.015 ? 0 : 1] || one.pieces <= 6) break; one.pieces--; coarse = true; }
          knot.courses.forEach((_, i) => parts.push(rpBand(S, i, one)));
        }
      };
      const finish = () => {
        const built = rpBuild(S, parts, { solid, show, soft: rope, name }), data = p3sDone(built.bodies, notes, built.bodies.length > 1 ? built.single : null); if (data.none) return data; const { ground } = S, say = text => notes.push(text), pieces = solid ? 1 : rpPieces(knot), n = built.single.tri.length / 3;
        data.shells = true; data.show = built.show; data.wall = rope ? sizes.rope * body : Math.min(thick, sizes.rope); if (!built.fine) return { none: P3S_FAIL };
        say(rope ? `The rope is ${rpMm(sizes.rope)} mm thick.` : `The bands are ${rpMm(sizes.rope)} mm wide and ${rpMm(thick)} mm thick.`);
        if (bent) say(`The shape underneath is ${rpMm(ground.highest * Math.min(0.95, Math.abs(lay.depth)) * scale)} mm deep and ${rpMm(ground.broad * scale)} mm wide.`);
        if (solid) say('The shape underneath is part of the print and carries everything. It needs supports only where the rope climbs over another one on a steep side.');
        else if (bent) warn('By itself this arches over nothing: turn on supports in the slicer, or print it on the shape underneath.');
        else if (!rope) say('It needs no supports: every band reaches down to the bed, except where it lies on another one.');
        else if (lay.flat) say('It lies on the bed with a flat underside. Where a rope climbs over another one, a short piece hangs in the air. Most printers can do that without supports.');
        else say('The rope is round below too, so it touches the bed only in thin lines. With a flat underside it holds much better.');
        if (pieces > 1) warn(`Some ropes do not touch the others: the print comes off the bed in ${pieces} pieces. On the shape underneath they stay together.`);
        say('Where ropes touch, they run a hair into each other, so that the print holds together. Slicers make one piece of that; a CAD program shows each rope as a body of its own.');
        if (coarse) say('So much rope would make too large a file at this precision, so the skin was made a little coarser.');
        say(`Triangles: ${rpMany(n)}. The STL takes about ${I18N.num(+((84 + 50 * n) / 1048576).toFixed(1))} MB.`);
        return data;
      };
      job.step = ms => {
        const until = Date.now() + ms;
        if (stage === 'rest') {
          for (;;) { if (S.step()) { stage = 'skin'; RP_REST.unshift({ key, S }); RP_REST.length = Math.min(RP_REST.length, 3); break; } if (Date.now() > until) break; }
          job.part = 0.8 * S.done / Math.max(1, S.total); if (stage === 'rest') return null; if (Date.now() > until) return null;
        }
        if (!parts.length) begin();
        while (made < parts.length) { if (!parts[made].run(until)) return null; made++; job.part = 0.8 + 0.2 * made / parts.length; if (Date.now() > until && made < parts.length) return null; }
        return finish();
      };
      return job;
    }

    function rpEntry(pre, source, more) {
      const begin = (P, V, width) => rpJob(source, P, V, width, pre);
      return Object.assign({ size: 'Finished width (mm)', wide: () => null, kinds: RP_KINDS, settings: rpSettings(pre), begin, make(P, V, width) { const job = begin(P, V, width); for (;;) { const data = job.step(1e9); if (data) return data; } } }, more);
    }

    /* ======================== the three generators ======================== */
    function rpDesigner(P, band) {
      const Q = band ? Object.assign({}, P, { band }) : P, G = ckdStrands(Q), v = ckdView(Q, state.baseRadiusMM || 45); return Object.assign(G, { mid: [(G.grid[0] - v.cx) * v.u, (G.grid[1] - v.cy) * v.u] });
    }
    function rpPlait(P, band) {
      const D = celticData(), u = 88 / Math.max(D.W, D.H), pal = PALETTES[state.illumination], cols = pal ? [pal.primary, pal.secondary, pal.accent] : [P3D_BODY], put = p => [(p.x - D.W / 2) * u, (p.y - D.H / 2) * u], mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], first = new Map();
      const strands = D.strands.map((line, no) => {
        const row = line.map(put), n = row.length, pts = [], cross = [];
        line.forEach((one, i) => {
          const p = row[i]; if (one.t === 'X') { const k = { at: pts.length, over: (one.fam === 'A') === ((one.x % 2 === 1) !== !!P.flip), other: -1, otherAt: -1 }, name = one.x + ',' + one.y, was = first.get(name); if (was) { k.other = was.no; k.otherAt = was.k.at; was.k.other = no; was.k.otherAt = k.at; } else first.set(name, { no, k }); cross.push(k); pts.push(p); return; }
          const a = mid(row[(i + n - 1) % n], p), b = mid(p, row[(i + 1) % n]); for (let j = line[(i + n - 1) % n].t === 'X' ? 0 : 1; j <= 14; j++) { const t = j / 14, s = 1 - t; pts.push([s * s * a[0] + 2 * s * t * p[0] + t * t * b[0], s * s * a[1] + 2 * s * t * p[1] + t * t * b[1]]); }
        });
        return { pts, closed: true, col: cols[no % cols.length], cross };
      });
      return { strands, width: u * (band || Math.max(20, Math.min(90, +P.band || 38))) / 100, unit: u, mid: [0, 0], grid: [D.W / 2, D.H / 2], turn: P._t || 0 };
    }
    function rpShapes(P, band) {
      const made = gtkMake(P, state.baseRadiusMM || 45), pal = PALETTES[state.illumination], fill = pal ? [pal.primary, pal.secondary, pal.accent] : GTK_COLOURS, at = new Map(); if (!made.plan.cells.length) return null;
      const strands = made.lines.map((line, no) => ({ pts: line.pts, closed: true, col: P.colour === 'strand' ? fill[no % fill.length] : pal && P.colour === 'one' ? pal.primary : P3D_BODY, cross: line.nodes.map((node, i) => { const k = { at: line.at[i], over: node.fam !== !!P.flip, other: -1, otherAt: -1 }, was = at.get(node.e); if (was) { k.other = was.no; k.otherAt = was.k.at; was.k.other = no; was.k.otherAt = k.at; } else at.set(node.e, { no, k }); return k; }).filter(k => k) }));
      const G = { strands, width: 2 * made.half, turn: P._t || 0 }; if (band) { G.unit = rpKnot(G).unit; G.width = G.unit * band / 100; } return G;
    }

    // The settings of a knot from the app Celtic Knots, or of an earlier visit, into those of the tab, once: vals are the kept ones of the tab, kindKey the name of its kind
    let rpSeen = null;
    function rpLoad(P, vals, kindKey) {
      const text = String(P.lay || ''); if (rpSeen === text || (rpSeen === null && !text)) { rpSeen = text; return; } rpSeen = text; const row = text ? text.split(',').map(Number) : CKD_LAY, lay = row.length === 17 && row.every(Number.isFinite) ? row : CKD_LAY, part = v => +(100 * v).toFixed(2), rope = !/^band/.test(vals[kindKey] || '');
      Object.assign(vals, { rp_give: part(lay[0]), rp_loose: part(lay[1]), rp_stiff: part(lay[2]), rp_twist: part(lay[3]), rp_uneven: part(lay[4]), rp_rope: String(Math.max(0, Math.min(5, Math.trunc(lay[5])))), rp_pieces: lay[6] === CKD_LAY[6] ? 0 : Math.trunc(lay[6]), rp_sides: lay[7] === CKD_LAY[7] ? 0 : Math.trunc(lay[7]), rp_flat: lay[9] === 1, rp_sim: lay[10] !== 1, rp_ground: String(Math.max(0, Math.min(8, Math.trunc(lay[11])))), rp_depth: part(lay[12]), rp_wide: part(lay[13]), rp_tall: lay[16], rp_deepmm: 0, rp_widemm: 0, rp_thick: 0 });
      vals[kindKey] = lay[14] === 1 ? (rope ? 'base' : 'bandbase') : rope ? 'rope' : 'band';
    }
    function rpSave(P, V) {
      const lay = rpLay(Object.assign({}, V, { kind: rpHasBase(V) ? 'base' : 'rope' }), 'rp_'), row = [lay.give, lay.loose, lay.stiff, lay.twist, lay.natural, lay.kind, V.rp_pieces > 0 ? Math.max(4, V.rp_pieces) : CKD_LAY[6], V.rp_sides > 0 ? Math.max(12, V.rp_sides) : CKD_LAY[7], CKD_LAY[8], lay.flat ? 1 : 0, lay.still ? 1 : 0, lay.ground, lay.depth, lay.wide, lay.solid ? 1 : 0, 0, V.rp_tall > 0 ? Math.max(5, V.rp_tall) : 0].map(v => +(+v).toFixed(6));
      const text = row.every((v, i) => v === CKD_LAY[i]) ? '' : row.join(','); if (text === String(P.lay || '')) return; rpSeen = text; state.generators.ext[CKD_ID] = Object.assign({}, state.generators.ext[CKD_ID], { lay: text });
    }
    P3D_REAL['celtic-designer'] = rpEntry('rp_', rpDesigner, { wide: P => (P.mm > 0 ? P.mm : null), load: rpLoad, save: rpSave });
    P3D_REAL['celtic-knots'] = rpEntry('rk_', rpPlait, { params: () => classicAdv('celtic-knots') });
    P3D_REAL['knot-shapes'] = rpEntry('rs_', rpShapes);
