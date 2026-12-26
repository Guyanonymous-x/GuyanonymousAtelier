    /**
     * ============================================================================
     * V11 PANELS, ARCHES AND ARABESQUES: what the three share (names start with pnl)
     *
     *   pnlTone(h, i, k)          an opaque tint: colour i of the palette mixed with paper, so that overlapping shapes do not show through
     *   pnlLoops(h, loops, ...)   one shape with holes: filled, outlined or both
     *   pnlCapture(key, set, need, bands)   another plate or generator, drawn again from its own settings and recorded in mm.
     *                             The screen, the settings and the plates are exactly as before afterwards
     *   pnlLay(h, cap, opts)      puts such a recording into a shape
     *   pnlTake(key)              the settings a person made in that plate or generator, short enough for a link
     * ============================================================================
     */
    const PNL = {
      busy: 0,                  // above 0 while a design is drawn inside another one: nothing is put inside that one again
      cache: [],                // the last designs drawn
      lists: [],                // the lists of designs in the settings, filled when all plates and generators are known (v11-ui-panel.js)
      no: ['panel', 'arches'],  // these take designs themselves
      own: { 'rose-trochoid': 'rose', 'maurer-star': 'rose', 'celtic-knots': 'celtic', 'truchet-tiles': 'truchet', 'penrose-girih': 'penrose' },
      first: JSON.parse(JSON.stringify({ rose: state.generators.rose, celtic: state.generators.celtic, truchet: state.generators.truchet, penrose: state.generators.penrose })),
      paper: { r: 253, g: 250, b: 242 },
      plain: ['#c9a24a', '#5f8fa3', '#c9785a', '#7fa06a']
    };

    function pnlTone(h, i, k) {
      const cols = h.pal ? [h.pal.primary, h.pal.secondary, h.pal.accent] : PNL.plain, from = parseColour(cols[((i % cols.length) + cols.length) % cols.length]), part = Math.max(0, Math.min(1, from.a * (k == null ? 1 : k)));
      return '#' + ['r', 'g', 'b'].map(key => Math.round(PNL.paper[key] + (from[key] - PNL.paper[key]) * part).toString(16).padStart(2, '0')).join('');
    }
    const PNL_PAPER = '#fdfaf2';

    // loops: lists of points; the first is the outside, the others are holes. fill: a colour or null; stroke: draw the outline with the pen in force
    function pnlLoops(h, loops, fill, stroke) {
      const c = h.c, s = h.s, turned = loops.filter(pts => pts.length > 2).map((pts, i) => ((mkArea(pts) > 0) === (i === 0) ? pts : pts.slice().reverse()));
      if (!turned.length) return;
      c.beginPath();
      turned.forEach(pts => { pts.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s))); c.closePath(); });
      if (fill) { const alpha = c.globalAlpha; c.globalAlpha = 1; c.fillStyle = fill; c.fill(); c.globalAlpha = alpha; }
      if (stroke !== false) c.stroke();
    }
    // Everything drawn afterwards is cut to the first loop, without the others
    function pnlClip(h, loops) {
      const c = h.c, s = h.s;
      c.beginPath();
      loops.filter(pts => pts.length > 2).map((pts, i) => ((mkArea(pts) > 0) === (i === 0) ? pts : pts.slice().reverse())).forEach(pts => { pts.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s))); c.closePath(); });
      c.clip();
    }
    const pnlRect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const pnlRing = (x, y, r, n) => Array.from({ length: n || 72 }, (_, i) => [x + r * Math.cos(i * TAU / (n || 72)), y + r * Math.sin(i * TAU / (n || 72))]);

    // Closed outlines round 0,0 with half width rx and half height ry
    const PNL_SHAPES = { circle: 'Circle or oval', almond: 'Almond (two arcs)', ogee: 'Ogee, with drawn-out points', lobed: 'Lobed', star: 'Eight-pointed star', octagon: 'Octagon' };
    function pnlShape(kind, rx, ry, lobes) {
      const out = [], N = 96;
      if (kind === 'almond' && ry > rx * 1.02) {
        const r = (rx * rx + ry * ry) / (2 * rx), half = Math.asin(Math.min(1, ry / r));
        for (let i = 0; i < 40; i++) { const ang = -half + 2 * half * i / 40; out.push([rx - r + r * Math.cos(ang), r * Math.sin(ang)]); }
        return out.concat(out.map(p => [-p[0], -p[1]]));
      }
      if (kind === 'ogee') {
        const quarter = []; for (let i = 0; i < 24; i++) { const t = i / 24, u = 1 - t, b0 = u * u * u, b1 = 3 * u * u * t, b2 = 3 * u * t * t, b3 = t * t * t; quarter.push([rx * (b0 + b1 + b2 * 0.12), ry * (b1 * 0.6 + b2 * 0.62 + b3)]); }
        const back = quarter.slice(1).reverse(); return quarter.concat([[0, ry]], back.map(p => [-p[0], p[1]]), quarter.map(p => [-p[0], -p[1]]), [[0, -ry]], back.map(p => [p[0], -p[1]]));
      }
      if (kind === 'lobed') {
        const n = lobes || 12, deep = 1 - 0.55 * Math.PI / n;
        for (let i = 0; i < n; i++) {
          const a0 = (i - 0.5) * TAU / n - Math.PI / 2, a1 = a0 + TAU / n, mid = (a0 + a1) / 2, base = deep * Math.cos(Math.PI / n), half = deep * Math.sin(Math.PI / n), sag = 1 - base, r = (half * half + sag * sag) / (2 * sag), c = 1 - r, turn = Math.asin(Math.min(1, half / r)), wide = sag > r ? Math.PI - turn : turn;
          for (let j = 0; j < 10; j++) { const ang = mid - wide + 2 * wide * j / 10; out.push([rx * (c * Math.cos(mid) + r * Math.cos(ang)), ry * (c * Math.sin(mid) + r * Math.sin(ang))]); }
        }
        return out;
      }
      if (kind === 'star') { const low = Math.SQRT1_2 / Math.cos(Math.PI / 8); for (let i = 0; i < 16; i++) { const r = i % 2 ? low : 1, ang = i * Math.PI / 8 - Math.PI / 2; out.push([rx * r * Math.cos(ang), ry * r * Math.sin(ang)]); } return out; }
      if (kind === 'octagon') { const r = 1 / Math.cos(Math.PI / 8); for (let i = 0; i < 8; i++) { const ang = (i + 0.5) * Math.PI / 4; out.push([rx * r * Math.cos(ang), ry * r * Math.sin(ang)]); } return out; }
      for (let i = 0; i < N; i++) out.push([rx * Math.cos(i * TAU / N), ry * Math.sin(i * TAU / N)]);
      return out;
    }

    /* ---------------- another design, drawn again ---------------- */
    // 'P.' and the id of a plate, 'G.' and the id of a generator
    function pnlDesigns() {
      return PATTERNS.map(p => ['P.' + p.id, p.name]).concat(GENERATORS_LIST.filter(g => !PNL.no.includes(g.id) && (GX[g.id] || CLASSIC_ADV[g.id]) && !(GX[g.id] || {}).nested).map(g => ['G.' + g.id, g.name]));
    }
    // The settings of that design as they are now (a plate: only while it is the plate last opened)
    function pnlTake(key) {
      const id = String(key).slice(2), out = { k: key };
      if (key[0] === 'P') {
        const pat = PATTERNS[state.patternIndex];
        if (!pat || pat.id !== id) return out;
        if (state.variationIndex) out.v = state.variationIndex;
        if (state.customFold != null) out.f = state.customFold;
        if (state.thetaOverride != null) out.t = state.thetaOverride;
        if (state.deltaOverride != null) out.d = state.deltaOverride;
        const adv = ctlChanged(PLATE_ADV, state.adv.plate); if (adv) out.A = adv;
      } else if (key[0] === 'G') {
        const params = GX[id] ? GX[id].params : CLASSIC_ADV[id], own = PNL.own[id];
        const adv = params && ctlChanged(params, state.generators.ext[id] || {}); if (adv) out.E = JSON.parse(JSON.stringify(adv));
        if (own && JSON.stringify(state.generators[own]) !== JSON.stringify(PNL.first[own])) out.O = Object.assign({}, state.generators[own]);
      }
      return out;
    }
    /**
     * pnlCapture(key, set, need, bands) -> { ops, repeats, R } or null
     * set    settings from pnlTake, for this key only (others are ignored); a number v for the variation of a plate may be added
     * need   mm that a repeating design has to reach to every side of its centre
     * bands  woven bands for a plate that has them
     */
    function pnlCapture(key, set, need, bands) {
      if (!key || key === 'none' || PNL.busy) return null;
      set = set && set.k === key ? set : {};
      const id = key.slice(2), plate = key[0] === 'P', reach = Math.ceil(Math.max(20, need || 0) / 15) * 15;
      const sig = JSON.stringify([key, set, reach, !!bands, state.illumination, state.inkColor, state.pxPerMM, I18N.menu]);
      const had = PNL.cache.find(e => e.sig === sig);
      if (had) return had.cap;
      const G = state.generators, index = plate ? PATTERNS.findIndex(p => p.id === id) : -1, pat = PATTERNS[index];
      if (plate ? !pat : !(GX[id] || CLASSIC_ADV[id])) return null;
      const keys = ['mode', 'strapwork', 'baseRadiusMM', 'tileCount', 'showDual', 'patternIndex', 'variationIndex', 'customFold', 'thetaOverride', 'deltaOverride', 'currentStep', 'stepProgress', 'userStrokes'];
      const was = { geom: currentGeom, adv: state.adv.plate, activeId: G.activeId, stepIndex: G.stepIndex, ext: G.ext[id], own: G[PNL.own[id]], clock: GX_T[id], gen: Object.assign({}, GEN_CACHE), look: Object.assign({}, GEN_LOOK) };
      const had2 = {}; keys.forEach(k => { had2[k] = state[k]; });
      const props = pat ? Object.entries(Object.getOwnPropertyDescriptors(pat)).filter(([, d]) => 'value' in d && d.writable) : [];
      let cap = null; PNL.busy++;
      try {
        Object.assign(state, { baseRadiusMM: 45, tileCount: 1, showDual: false });
        Object.assign(GEN_LOOK, { w: 1, dash: null });
        cap = fxWithout(() => {
          let repeats = false, got = null;
          if (plate) {
            state.adv.plate = Object.assign(ctlDefaults(PLATE_ADV), set.A, { frame: false });
            if (pat.islamic && !pat.single) state.adv.plate.tile = Math.max(50, Math.min(state.adv.plate.tile, 60));   // more tiles in the same frame
            const v = Math.max(0, Math.min((pat.variations || []).length - 1, set.v || 0));
            Object.assign(state, { strapwork: !!bands, mode: 'guided', patternIndex: index, variationIndex: v, customFold: set.f != null ? set.f : null, thetaOverride: set.t != null ? set.t : null, deltaOverride: set.d != null ? set.d : null, currentStep: 999, stepProgress: 1, userStrokes: [] });
            currentGeom = pat.build(45, v, activeFoldFor(pat));
            const rep = mtRepeat(); repeats = !!rep;
            got = rep ? mtField(rep, reach, [[reach, reach], [-reach, reach], [reach, -reach], [-reach, -reach]], bands) : makeCapture({ strapwork: bands });
          } else {
            const params = GX[id] ? GX[id].params : CLASSIC_ADV[id];
            state.mode = 'generators'; G.activeId = id; G.stepIndex = 4; GX_T[id] = 0;
            G.ext[id] = Object.assign(ctlDefaults(params), JSON.parse(JSON.stringify(set.E || {})), params.some(p => p.k === 'frame') ? { frame: false } : {});
            if (PNL.own[id]) G[PNL.own[id]] = Object.assign({}, PNL.first[PNL.own[id]], set.O);
            const rep = mtRepeat(); repeats = !!rep;
            got = rep ? mtField(rep, reach, [], bands) : makeCapture({ strapwork: bands });
          }
          if (!got) return null;
          return { ops: got.ops, box: got.box, repeats, R: 45, clip: got.clip };
        });
      } catch (e) { console.error('A design could not be drawn inside another one', key, e); cap = null; } finally {
        PNL.busy--;
        Object.assign(state, had2); state.adv.plate = was.adv; currentGeom = was.geom;
        G.activeId = was.activeId; G.stepIndex = was.stepIndex; if (was.ext) G.ext[id] = was.ext; if (PNL.own[id]) G[PNL.own[id]] = was.own;
        if (was.clock === undefined) delete GX_T[id]; else GX_T[id] = was.clock;
        Object.keys(GEN_CACHE).forEach(k => { delete GEN_CACHE[k]; }); Object.assign(GEN_CACHE, was.gen); Object.assign(GEN_LOOK, was.look);
        props.forEach(([k, d]) => { pat[k] = d.value; });
      }
      PNL.cache.unshift({ sig, cap }); PNL.cache.length = Math.min(PNL.cache.length, 8);
      return cap;
    }
    /**
     * pnlLay(h, cap, { loops, more, x, y, k, turn, weight, fills })
     * Puts a recording into the first of the loops (the others are holes). x, y: where its centre goes; k: its scale; turn in degrees.
     * weight: thickness of its lines, 1 as in the drawing it comes from; fills false: lines only
     */
    function pnlLay(h, cap, o) {
      const c = h.c, k = o.k || 1, px = state.pxPerMM, weight = (o.weight == null ? 0.7 : o.weight) * GEN_LOOK.w;
      c.save();
      pnlClip(h, o.loops);
      if (o.more) pnlClip(h, o.more);
      c.translate((o.x || 0) * h.s, (o.y || 0) * h.s);
      if (o.turn) c.rotate(o.turn * DEG);
      if (o.mirror) c.scale(-1, 1);
      // thin lines keep their thickness on paper, broad bands grow with the drawing
      const ops = cap.ops.map(op => (op.t !== 'stroke' ? op : Object.assign({}, op, { s: Object.assign({}, op.s, { lw: op.s.lw * px > 4 ? op.s.lw : op.s.lw * px * weight / (k * h.s) }) })));
      makeReplay(ops, c, k * h.s, 0, 0, o.fills === false ? { only: op => op.t !== 'fill' } : {});
      c.restore();
    }
