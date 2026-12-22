    /**
     * ============================================================================
     * V4 HARMONIC & PARAMETRIC LABS (built on gen-ext.js)
     * ============================================================================
     */
    const LAB = 'Harmonic & parametric labs';
    const gcdI = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a || 1; };
    const stagesStd = (a, b, c, d, e) => [a, b, c, d, e];

    // Marching squares: segments where f(x, y) = level, on a res × res grid over [-H, H]²
    function gxContour(f, H, res, level, mask) {
      const n = res, d = 2 * H / n, v = [];
      for (let i = 0; i <= n; i++) { const row = []; for (let j = 0; j <= n; j++) { const x = -H + i * d, y = -H + j * d; row.push(mask && !mask(x, y) ? NaN : f(x, y) - level); } v.push(row); }
      const segs = [];
      const lerp = (a, b, va, vb) => a + (b - a) * va / (va - vb);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const a = v[i][j], b = v[i + 1][j], c = v[i + 1][j + 1], e = v[i][j + 1];
        if ([a, b, c, e].some(Number.isNaN)) continue;
        const x0 = -H + i * d, y0 = -H + j * d, x1 = x0 + d, y1 = y0 + d, pts = [];
        if ((a > 0) !== (b > 0)) pts.push([lerp(x0, x1, a, b), y0]);
        if ((b > 0) !== (c > 0)) pts.push([x1, lerp(y0, y1, b, c)]);
        if ((c > 0) !== (e > 0)) pts.push([lerp(x1, x0, c, e), y1]);
        if ((e > 0) !== (a > 0)) pts.push([x0, lerp(y1, y0, e, a)]);
        if (pts.length === 2) segs.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]);
        else if (pts.length === 4) { segs.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]); segs.push([pts[2][0], pts[2][1], pts[3][0], pts[3][1]]); }
      }
      return segs;
    }
    // Shared five stages for a curve: frame, construction, start of the trace, whole trace thin, ink
    function gxCurveStages(h, st, pts, opts) {
      opts = opts || {};
      if (st >= 0 && opts.frame !== false) (opts.square ? h.square(opts.frameR) : h.frame(opts.frameR));
      if (st >= 1 && opts.construct) opts.construct();
      if (st === 2) h.thin(0.85).poly(pts.slice(0, Math.max(2, Math.floor(pts.length * (opts.part || 0.25)))), false);
      if (st === 3) h.thin(0.8).poly(pts, opts.closed);
      if (st >= 4) { if (opts.fill) h.fillPoly(pts, h.fill(0), 0.35); h.ink(opts.w || 1.3).poly(pts, opts.closed); }
    }

    /* ---------------- Harmonograph ---------------- */
    const INTERVALS = [['1:1', 'Unison 1:1', 1, 1], ['1:2', 'Octave 1:2', 1, 2], ['2:3', 'Fifth 2:3', 2, 3], ['3:4', 'Fourth 3:4', 3, 4], ['4:5', 'Major third 4:5', 4, 5], ['5:6', 'Minor third 5:6', 5, 6], ['3:5', 'Major sixth 3:5', 3, 5], ['5:8', 'Minor sixth 5:8', 5, 8], ['8:9', 'Whole tone 8:9', 8, 9]];
    defGen({
      id: 'harmonograph', group: LAB, name: 'Harmonograph', subtitle: 'Two to four damped pendulums, lateral or rotary',
      blurb: 'A harmonograph is a pen moved by swinging pendulums. Each one swings at its own frequency and slowly dies away, so the figure spirals inwards. Whole-number ratios (musical intervals) give the clearest figures; a small detune makes them turn.',
      params: [
        gS('kind', 'Machine', 'lateral', [['lateral', 'Lateral (pendulums move the pen side to side and up and down)'], ['rotary', 'Rotary (the table also swings in a circle)']]),
        gS('count', 'Pendulums', 2, [[2, 'Two'], [3, 'Three'], [4, 'Four']]),
        gP('Musical interval (x : y)', INTERVALS.map(([k, label, a, b]) => ({ label, set: { fx: a, fy: b } }))),
        gR('fx', 'Frequency x', 2, 1, 12, 1), gR('fy', 'Frequency y', 3, 1, 12, 1),
        gR('detune', 'Detune (makes the figure turn)', 0.006, 0, 0.05, 0.001),
        gR('phase', 'Phase between x and y (°)', 90, 0, 360, 1),
        gR('f3', 'Third pendulum frequency', 3, 1, 12, 1, { on: P => P.count >= 3 }), gR('a3', 'Third pendulum size (%)', 35, 0, 100, 1, { on: P => P.count >= 3 }),
        gR('f4', 'Fourth pendulum frequency', 2, 1, 12, 1, { on: P => P.count >= 4 }), gR('a4', 'Fourth pendulum size (%)', 35, 0, 100, 1, { on: P => P.count >= 4 }),
        gR('fr', 'Table frequency (rotary)', 1, 1, 12, 1, { on: P => P.kind === 'rotary' }), gR('ar', 'Table swing (%)', 40, 0, 100, 1, { on: P => P.kind === 'rotary' }),
        gR('damp', 'Damping (how fast it dies away)', 0.012, 0, 0.08, 0.001),
        gR('dur', 'Drawing time (swings)', 60, 5, 250, 1),
        gB('play', 'Animate: draw it as it swings', false)
      ],
      steps: stagesStd(['Frame and axes', 'Draw the square frame and the two axes the pendulums swing along.'], ['Undamped figure', 'Without damping the pendulums trace a closed Lissajous figure at the frequency ratio x : y.'], ['First swings', 'Start the pen: the first swings follow the closed figure almost exactly.'], ['Decay', 'Damping shrinks every swing a little, so the figure spirals in towards the centre.'], ['Ink', 'Ink the finished trace.']),
      summary: P => `${P.kind} ${P.fx}:${P.fy}${P.count > 2 ? ` + ${P.count - 2} more` : ''}, detune ${P.detune}, damping ${P.damp}`,
      animate: P => !!P.play,
      draw(h, P, st) {
        const R = h.R * 0.95, ph = P.phase * DEG, d = P.damp, dt = 1 / (40 * Math.max(P.fx, P.fy, P.f3, P.f4, P.fr));
        const T = P.dur * TAU / Math.max(1, Math.min(P.fx, P.fy));
        const shown = P.play ? Math.min(T, (h.t * T / 8) % (T * 1.15)) : T;
        const a3 = P.count >= 3 ? P.a3 / 100 : 0, a4 = P.count >= 4 ? P.a4 / 100 : 0, ar = P.kind === 'rotary' ? P.ar / 100 : 0;
        const norm = 1 + Math.max(a3, a4) + ar;
        const at = (t, damp) => {
          const e = Math.exp(-damp * t);
          let x = Math.sin(P.fx * (1 + P.detune) * t + ph) + a3 * Math.sin(P.f3 * t + 0.7);
          let y = Math.sin(P.fy * t) + a4 * Math.sin(P.f4 * (1 - P.detune) * t + 1.3);
          x += ar * Math.cos(P.fr * t); y += ar * Math.sin(P.fr * t);
          return [R * x * e / norm, R * y * e / norm];
        };
        const pts = []; const step = Math.max(dt, T / 24000);
        for (let t = 0; t <= shown; t += step) pts.push(at(t, d));
        h.square(R);
        if (st >= 0) h.guide(0.35, [2, 3]).line(-R, 0, R, 0).line(0, -R, 0, R);
        if (st === 1 || st === 2) { const cl = []; const per = TAU / gcdI(P.fx, P.fy) * Math.max(P.fx, P.fy); for (let t = 0; t <= per * 1.01; t += per / 1500) cl.push(at(t, 0)); h.guide(0.6, [4, 3]).poly(cl); }
        if (st === 2) h.thin(0.85).poly(pts.slice(0, Math.floor(pts.length * 0.12)));
        if (st === 3) h.thin(0.75).poly(pts);
        if (st >= 4) h.ink(0.9).poly(pts);
        const iv = INTERVALS.find(i => i[2] * P.fy === i[3] * P.fx || i[3] * P.fy === i[2] * P.fx);
        return `${P.fx}:${P.fy}${iv ? ` is the ${iv[1].replace(/ [0-9:]+$/, '').toLowerCase()}` : ''}; ${pts.length} points over ${P.dur} swings.`;
      }
    });

    /* ---------------- Guilloché and spirograph studio ---------------- */
    defGen({
      id: 'guilloche', group: LAB, name: 'Guilloché & Spirograph Studio', subtitle: 'Gear-and-ring curves, layered rosettes and engine-turned bands',
      blurb: 'Banknote and watch-dial rosettes are drawn by a pen on a gear rolling in a ring, repeated in layers that are each turned a little. Band mode draws the wavy engine-turned border lines instead.',
      params: [
        gS('style', 'Style', 'spiro', [['spiro', 'Spirograph rosette (gear in or on a ring)'], ['band', 'Guilloché band (waves round a ring)']]),
        gS('side', 'Gear rolls', 'in', [['in', 'Inside the ring (hypotrochoid)'], ['out', 'Outside the ring (epitrochoid)']], { on: P => P.style === 'spiro' }),
        gR('ring', 'Ring teeth', 96, 20, 160, 1, { on: P => P.style === 'spiro' }), gR('gear', 'Gear teeth', 52, 8, 150, 1, { on: P => P.style === 'spiro' }),
        gR('hole', 'Pen hole (% of the gear radius)', 80, 0, 160, 1, { on: P => P.style === 'spiro' }),
        gR('layers', 'Layers', 1, 1, 36, 1), gR('turn', 'Turn between layers (°, 0 = spread evenly)', 0, 0, 90, 0.5),
        gR('shrink', 'Each layer smaller by (%)', 0, 0, 15, 0.5),
        gR('waves', 'Waves round the ring', 24, 0, 120, 1), gR('amp', 'Wave depth (%)', 6, 0, 40, 0.5),
        gR('inner', 'Band inner radius (%)', 55, 10, 95, 1, { on: P => P.style === 'band' }), gR('lines', 'Band lines', 18, 2, 80, 1, { on: P => P.style === 'band' }),
        gR('lobes', 'Band lobes', 7, 1, 60, 1, { on: P => P.style === 'band' }),
        gB('colours', 'A colour for each layer', false)
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Ring and gear', 'Show the fixed ring and the rolling gear with its pen hole (band mode: the inner and outer radius of the band).'], ['One layer', 'Trace a single layer until the pen returns to its start.'], ['All layers', 'Turn the drawing a little and trace again for every layer.'], ['Ink', 'Ink the finished rosette.']),
      summary: P => P.style === 'band' ? `band, ${P.lines} lines × ${P.lobes} lobes` : `${P.side === 'in' ? 'hypo' : 'epi'}trochoid ${P.ring}/${P.gear}, pen ${P.hole}%, ${P.layers} layer${P.layers > 1 ? 's' : ''}`,
      draw(h, P, st) {
        const R = h.R * 0.95, layers = [];
        const wave = (x, y) => { if (!P.waves || !P.amp) return [x, y]; const r = Math.hypot(x, y), a = Math.atan2(y, x), k = 1 + P.amp / 100 * Math.sin(P.waves * a); return [r * k * Math.cos(a), r * k * Math.sin(a)]; };
        let base = [], info = '';
        if (P.style === 'spiro') {
          const Rr = P.ring, r = P.gear, d = P.hole / 100 * r, inn = P.side === 'in';
          const g = gcdI(Rr, r), turns = r / g, k = inn ? (Rr - r) / r : (Rr + r) / r, N = Math.min(20000, Math.max(800, Math.round(turns * 360)));
          for (let i = 0; i <= N; i++) { const t = i / N * TAU * turns; base.push(inn ? [(Rr - r) * Math.cos(t) + d * Math.cos(k * t), (Rr - r) * Math.sin(t) - d * Math.sin(k * t)] : [(Rr + r) * Math.cos(t) - d * Math.cos(k * t), (Rr + r) * Math.sin(t) - d * Math.sin(k * t)]); }
          const ext = Math.max(...base.map(p => Math.hypot(p[0], p[1]))) || 1;
          base = base.map(p => wave(p[0] * R / ext / (1 + P.amp / 100), p[1] * R / ext / (1 + P.amp / 100)));
          info = `${Rr / g} : ${r / g} gives ${Rr / g} loops after ${turns} trip${turns > 1 ? 's' : ''} round the ring.`;
          if (st >= 1 && st <= 3) { const sc = R / ext; h.guide(0.45, [4, 3]).circle(0, 0, Rr * sc); const gx = (inn ? Rr - r : Rr + r) * sc; h.guide(0.6).circle(gx, 0, r * sc); h.dots([[gx + d * sc * (inn ? 1 : -1), 0]], 0.9, '#b03a2e'); }
        } else {
          const r0 = R * P.inner / 100, lines = [];
          for (let j = 0; j < P.lines; j++) { const pl = []; for (let i = 0; i <= 1440; i++) { const a = i / 1440 * TAU, rr = r0 + (R - r0) * (0.5 + 0.5 * Math.sin(P.lobes * a + j * TAU / P.lines)); pl.push(wave(rr * Math.cos(a), rr * Math.sin(a))); } lines.push(pl); }
          base = lines; info = `${P.lines} phase-shifted waves of ${P.lobes} lobes between ${formatMMCM(r0)} and ${formatMMCM(R)}.`;
          if (st >= 1 && st <= 3) { h.guide(0.45, [4, 3]).circle(0, 0, r0).circle(0, 0, R); }
        }
        const turn = P.turn > 0 ? P.turn * DEG : TAU / P.layers / (P.style === 'band' ? 1 : Math.max(1, P.ring / gcdI(P.ring, P.gear)));
        for (let L = 0; L < P.layers; L++) {
          const a = L * turn, k = Math.pow(1 - P.shrink / 100, L), ca = Math.cos(a) * k, sa = Math.sin(a) * k;
          const rot = pl => pl.map(p => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]);
          layers.push(P.style === 'band' ? base.map(rot) : [rot(base)]);
        }
        h.frame(R);
        const draw = (lst, how) => lst.forEach((grp, L) => { if (how === 'ink') { if (P.colours) h.colour(h.fill(L), 0.9); else h.ink(0.8); } else h.thin(0.7); h.polys(grp, false); });
        if (st === 2) draw(layers.slice(0, 1), 'thin');
        if (st === 3) draw(layers, 'thin');
        if (st >= 4) draw(layers, 'ink');
        return info;
      }
    });

    /* ---------------- Superformula ---------------- */
    defGen({
      id: 'superformula', group: LAB, name: 'Superformula (Gielis)', subtitle: 'One formula for stars, flowers, shells and polygons',
      blurb: 'r(φ) = ( |cos(mφ/4)/a|^n2 + |sin(mφ/4)/b|^n3 )^(−1/n1). m sets the number of points; n1, n2 and n3 make them sharp, round or pinched.',
      params: [
        gP('Shapes', [{ label: 'Star', set: { m: 5, n1: 2, n2: 7, n3: 7 } }, { label: 'Spiky starfish', set: { m: 5, n1: 0.3, n2: 0.3, n3: 0.3 } }, { label: 'Flower', set: { m: 6, n1: 1, n2: 7, n3: 8 } }, { label: 'Square', set: { m: 4, n1: 100, n2: 100, n3: 100 } }, { label: 'Triangle', set: { m: 3, n1: 4.5, n2: 10, n3: 10 } }, { label: 'Circle', set: { m: 0, n1: 1, n2: 1, n3: 1 } }, { label: 'Shell', set: { m: 1, n1: 0.5, n2: 0.5, n3: 0.5, turns: 1 } }]),
        gR('m', 'm (symmetry)', 5, 0, 40, 0.5), gR('n1', 'n1 (puffiness)', 2, 0.05, 100, 0.05), gR('n2', 'n2', 7, 0.05, 100, 0.05), gR('n3', 'n3', 7, 0.05, 100, 0.05),
        gR('a', 'a', 1, 0.2, 3, 0.01), gR('b', 'b', 1, 0.2, 3, 0.01), gR('turns', 'Turns (for fractional m)', 1, 1, 12, 1),
        gR('copies', 'Nested copies', 1, 1, 30, 1), gR('scaleStep', 'Each copy smaller by (%)', 8, 0, 30, 0.5), gR('rotStep', 'Each copy turned by (°)', 0, -45, 45, 0.5)
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Sectors', 'Divide the circle into m equal sectors: one point of the shape falls in each.'], ['First copy', 'Trace r(φ) once round.'], ['Nested copies', 'Repeat it smaller and turned for each copy.'], ['Ink', 'Ink and colour the shape.']),
      summary: P => `m ${P.m}, n1 ${P.n1}, n2 ${P.n2}, n3 ${P.n3}${P.copies > 1 ? `, ${P.copies} copies` : ''}`,
      draw(h, P, st) {
        const R = h.R * 0.95, N = 1800 * P.turns, raw = [];
        for (let i = 0; i <= N; i++) {
          const f = i / N * TAU * P.turns, t1 = Math.pow(Math.abs(Math.cos(P.m * f / 4) / P.a), P.n2), t2 = Math.pow(Math.abs(Math.sin(P.m * f / 4) / P.b), P.n3);
          let r = Math.pow(t1 + t2, -1 / P.n1); if (!Number.isFinite(r)) r = 0;
          raw.push([r * Math.cos(f), r * Math.sin(f)]);
        }
        const ext = Math.max(1e-9, ...raw.map(p => Math.hypot(p[0], p[1])));
        const one = raw.map(p => [p[0] / ext * R, p[1] / ext * R]);
        const copies = [];
        for (let k = 0; k < P.copies; k++) { const sc = Math.pow(1 - P.scaleStep / 100, k), a = k * P.rotStep * DEG, c = Math.cos(a) * sc, s = Math.sin(a) * sc; copies.push(one.map(p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c])); }
        h.frame(R);
        if (st >= 1 && st <= 3 && P.m >= 1) { h.guide(0.35, [2, 3]); for (let i = 0; i < Math.round(P.m * P.turns) && i < 80; i++) { const a = i * TAU / P.m; h.line(0, 0, R * Math.cos(a), R * Math.sin(a)); } }
        if (st === 2) h.thin(0.85).poly(copies[0], true);
        if (st === 3) { h.thin(0.75); copies.forEach(c => h.poly(c, true)); }
        if (st >= 4) copies.forEach((c, k) => { h.fillPoly(c, h.fill(k), 0.3); h.ink(1.1).poly(c, true); });
        return `Largest radius scaled to ${formatMMCM(R)}.`;
      }
    });

    /* ---------------- Planetary dance and epicycles ---------------- */
    const PLANETS = { Mercury: [87.969, 0.387], Venus: [224.701, 0.723], Earth: [365.256, 1], Mars: [686.98, 1.524], Jupiter: [4332.59, 5.203], Saturn: [10759.22, 9.537], Uranus: [30688.5, 19.19], Neptune: [60182, 30.07] };
    const PL_OPTS = Object.keys(PLANETS).map(k => [k, k]);
    defGen({
      id: 'planet-dance', group: LAB, name: 'Planetary Dance & Epicycles', subtitle: 'Venus–Earth pentagram, geocentric loops, deferent and epicycle',
      blurb: 'Join two planets with a line every few days: Venus and Earth make a five-petalled rose because 8 Earth years are almost exactly 13 Venus years. The geocentric path shows the loops seen from Earth; epicycle mode is Ptolemy’s circle on a circle.',
      params: [
        gS('mode', 'Drawing', 'dance', [['dance', 'Dance: lines between the two planets'], ['geo', 'Path of the outer planet seen from the inner one'], ['epi', 'Deferent and epicycle (choose your own)']]),
        gS('p1', 'First planet', 'Venus', PL_OPTS, { on: P => P.mode !== 'epi' }), gS('p2', 'Second planet', 'Earth', PL_OPTS, { on: P => P.mode !== 'epi' }),
        gR('years', 'Years drawn', 8, 1, 120, 1, { on: P => P.mode !== 'epi' }), gR('every', 'A line every (days)', 4, 1, 60, 1, { on: P => P.mode === 'dance' }),
        gR('defR', 'Deferent radius (%)', 70, 10, 100, 1, { on: P => P.mode === 'epi' }), gR('epiR', 'Epicycle radius (%)', 30, 1, 100, 1, { on: P => P.mode === 'epi' }),
        gR('ratio', 'Epicycle turns per deferent turn', 7, -30, 30, 0.5, { on: P => P.mode === 'epi' }), gR('loops', 'Deferent turns drawn', 2, 1, 40, 1, { on: P => P.mode === 'epi' })
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Orbits', 'Draw the two circular orbits to scale (or the deferent and epicycle).'], ['First years', 'Draw the first part: lines or path.'], ['All years', 'Carry on for the whole time chosen.'], ['Ink', 'Ink the figure.']),
      summary: P => P.mode === 'epi' ? `epicycle ${P.epiR}% on deferent ${P.defR}%, ratio ${P.ratio}` : `${P.p1}–${P.p2}, ${P.years} years`,
      draw(h, P, st) {
        const R = h.R * 0.95;
        if (P.mode === 'epi') {
          const D = R * P.defR / (P.defR + P.epiR), E = R * P.epiR / (P.defR + P.epiR), pts = [], N = 4000;
          for (let i = 0; i <= N; i++) { const t = i / N * TAU * P.loops; pts.push([D * Math.cos(t) + E * Math.cos(P.ratio * t), D * Math.sin(t) + E * Math.sin(P.ratio * t)]); }
          gxCurveStages(h, st, pts, { frameR: R, construct: () => { if (st <= 3) { h.guide(0.5, [4, 3]).circle(0, 0, D).circle(D, 0, E); } } });
          return `The planet rides a circle of ${formatMMCM(E)} whose centre goes round a circle of ${formatMMCM(D)}.`;
        }
        const [T1, a1] = PLANETS[P.p1], [T2, a2] = PLANETS[P.p2], k = R / Math.max(a1, a2), days = P.years * 365.256;
        const pos = (T, a, d) => [a * k * Math.cos(TAU * d / T), a * k * Math.sin(TAU * d / T)];
        h.frame(R);
        if (st >= 1 && st <= 3) h.guide(0.55, [4, 3]).circle(0, 0, a1 * k).circle(0, 0, a2 * k);
        const part = st === 2 ? 0.2 : 1;
        if (P.mode === 'dance') {
          const segs = []; for (let d = 0; d <= days * part; d += P.every) { const p = pos(T1, a1, d), q = pos(T2, a2, d); segs.push([p[0], p[1], q[0], q[1]]); }
          if (st >= 2) { if (st >= 4) h.ink(0.35); else h.thin(0.55); h.lines(segs); }
          const syn = 1 / Math.abs(1 / T1 - 1 / T2);
          return `${segs.length} lines. The planets line up every ${syn.toFixed(1)} days (${(syn / 365.256).toFixed(3)} years).`;
        }
        const inner = a1 < a2 ? [T1, a1] : [T2, a2], outer = a1 < a2 ? [T2, a2] : [T1, a1], pts = [];
        for (let d = 0; d <= days * part; d += 1) { const p = pos(outer[0], outer[1], d), q = pos(inner[0], inner[1], d); pts.push([(p[0] - q[0]) / 2, (p[1] - q[1]) / 2]); }
        if (st >= 2) { if (st >= 4) h.ink(1); else h.thin(0.8); h.poly(pts); }
        return `Path seen from the ${a1 < a2 ? P.p1 : P.p2}: the loops are the retrograde motions.`;
      }
    });

    /* ---------------- Times-table circle ---------------- */
    defGen({
      id: 'times-table', group: LAB, name: 'Times-Table Circle', subtitle: 'Join n to k·n round a circle: cardioid, nephroid and beyond',
      blurb: 'Put N points round a circle and join point n to point k × n. Times 2 draws a cardioid, times 3 a nephroid, times 4 a three-cusped curve. Fractional k and the animation show the shapes melting into each other.',
      params: [
        gR('N', 'Points round the circle', 200, 10, 720, 1), gR('k', 'Multiplier k', 2, 0, 100, 0.01),
        gP('Shapes', [{ label: 'Cardioid ×2', set: { k: 2 } }, { label: 'Nephroid ×3', set: { k: 3 } }, { label: '×4', set: { k: 4 } }, { label: '×21 (N 200)', set: { k: 21, N: 200 } }, { label: '×34', set: { k: 34 } }, { label: '×51 (N 200)', set: { k: 51, N: 200 } }]),
        gB('colour', 'Colour each line by its length', true), gB('labels', 'Number the points (up to 72)', false),
        gB('play', 'Animate k', false), gR('speed', 'Animation speed (k per second)', 0.15, 0.01, 2, 0.01, { on: P => P.play })
      ],
      steps: stagesStd(['Circle', 'Draw the circle.'], ['Points', 'Mark N equal points, numbered 0 to N − 1.'], ['First lines', 'Join each point n to point k·n (mod N), starting from 0.'], ['All lines', 'Join every point: the envelope of the lines is the curve.'], ['Ink and colour', 'Ink the lines, coloured by length.']),
      summary: P => `N ${P.N}, ×${(P.k).toFixed(2)}`,
      animate: P => !!P.play,
      draw(h, P, st) {
        const R = h.R * 0.95, N = P.N, k = P.play ? P.k + h.t * P.speed : P.k, pt = i => { const a = i / N * TAU - Math.PI; return [R * Math.cos(a), R * Math.sin(a)]; };
        h.guide(0.6, []).circle(0, 0, R);
        if (st >= 1 && st <= 3) { const ds = []; for (let i = 0; i < N; i++) ds.push(pt(i)); h.dots(ds, Math.min(0.6, 60 / N), '#6b5a3a'); }
        if (P.labels && N <= 72 && st >= 1) for (let i = 0; i < N; i++) { const a = i / N * TAU - Math.PI; h.text(i, (R + 3.5) * Math.cos(a), (R + 3.5) * Math.sin(a), 2.2, '#7a6a4a'); }
        const lim = st === 2 ? Math.ceil(N / 4) : N;
        if (st >= 2) {
          const groups = [[], [], [], []];
          for (let i = 0; i < lim; i++) { const p = pt(i), q = pt(i * k), L = Math.hypot(p[0] - q[0], p[1] - q[1]) / (2 * R); groups[Math.min(3, Math.floor(L * 4))].push([p[0], p[1], q[0], q[1]]); }
          groups.forEach((g, i) => { if (!g.length) return; if (st >= 4 && P.colour) h.colour(['#1f4e8c', '#2a7f62', '#c08a1e', '#a8322a'][i], 0.4); else if (st >= 4) h.ink(0.4); else h.thin(0.6); h.lines(g); });
        }
        const names = { 2: 'a cardioid', 3: 'a nephroid', 4: 'an epicycloid with 3 cusps', 5: 'an epicycloid with 4 cusps' };
        return Math.abs(k - Math.round(k)) < 1e-9 && names[Math.round(k)] ? `×${Math.round(k)} draws ${names[Math.round(k)]} (k − 1 cusps).` : `×${k.toFixed(2)}: an envelope with about ${Math.max(0, Math.round(k - 1))} cusps.`;
      }
    });

    /* ---------------- String art ---------------- */
    defGen({
      id: 'string-art', group: LAB, name: 'String Art & Envelope Curves', subtitle: 'Straight threads whose envelope is a curve',
      blurb: 'Every thread is straight, yet together they outline a curve: a parabola in an angle, a cardioid or nephroid in a circle, a star in a polygon. Tick “Pins” to print a pinning template.',
      params: [
        gS('shape', 'Shape', 'angle', [['angle', 'Angle (two arms: parabola)'], ['poly', 'Polygon (every corner)'], ['circle', 'Circle (chords)'], ['star', 'Star (arms from the centre)']]),
        gR('pins', 'Pins per side', 20, 4, 80, 1), gR('angleDeg', 'Angle between the arms (°)', 90, 20, 160, 1, { on: P => P.shape === 'angle' }),
        gR('sides', 'Sides or arms', 5, 3, 12, 1, { on: P => P.shape === 'poly' || P.shape === 'star' }),
        gR('skip', 'Circle: join pin n to pin n × this', 2, 1, 12, 1, { on: P => P.shape === 'circle' }), gR('circlePins', 'Circle: pins', 72, 12, 240, 1, { on: P => P.shape === 'circle' }),
        gB('showPins', 'Pins (for a pinning template)', true), gB('numbers', 'Number the pins', false)
      ],
      steps: stagesStd(['Frame', 'Draw the outline the pins go on.'], ['Pins', 'Mark the pins equally spaced along each side.'], ['First threads', 'Join pin 1 of one arm to the last pin of the next, pin 2 to the one before, and so on.'], ['All threads', 'Repeat at every corner.'], ['Ink', 'Ink the threads.']),
      summary: P => `${P.shape}, ${P.shape === 'circle' ? P.circlePins : P.pins} pins`,
      draw(h, P, st) {
        const R = h.R * 0.92, segs = [], pins = [], outline = [];
        const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const angle = (V, A, B) => { const n = P.pins; for (let i = 1; i <= n; i++) { const p = lerp(V, A, i / n), q = lerp(V, B, (n + 1 - i) / n); segs.push([p[0], p[1], q[0], q[1]]); pins.push(p, q); } outline.push([A, V, B]); };
        if (P.shape === 'angle') { const a = P.angleDeg * DEG / 2, L = Math.min(R / Math.sin(a), 1.9 * R / Math.max(0.05, Math.cos(a))), V = [0, L * Math.cos(a) / 2]; angle(V, [V[0] - L * Math.sin(a), V[1] - L * Math.cos(a)], [V[0] + L * Math.sin(a), V[1] - L * Math.cos(a)]); }
        else if (P.shape === 'poly') { const n = P.sides, C = i => [R * Math.cos(i * TAU / n - Math.PI / 2), R * Math.sin(i * TAU / n - Math.PI / 2)]; for (let i = 0; i < n; i++) angle(C(i), lerp(C(i), C(i - 1 + n), 1), lerp(C(i), C(i + 1), 1)); }
        else if (P.shape === 'star') { const n = P.sides, C = i => [R * Math.cos(i * TAU / n - Math.PI / 2), R * Math.sin(i * TAU / n - Math.PI / 2)]; for (let i = 0; i < n; i++) angle([0, 0], C(i), C(i + 1)); }
        else { const n = P.circlePins, C = i => [R * Math.cos(i * TAU / n - Math.PI / 2), R * Math.sin(i * TAU / n - Math.PI / 2)]; for (let i = 0; i < n; i++) { pins.push(C(i)); const q = C((i * P.skip) % n); if (i !== (i * P.skip) % n) segs.push([C(i)[0], C(i)[1], q[0], q[1]]); } }
        if (P.shape === 'circle') h.guide(0.6, [4, 3]).circle(0, 0, R); else { h.guide(0.6, [4, 3]); outline.forEach(o => h.poly(o)); }
        const uniq = []; pins.forEach(p => { if (!uniq.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6)) uniq.push(p); });
        if (st >= 1 && P.showPins) h.dots(uniq, 0.55, '#3b2f20');
        if (P.numbers && st >= 1) uniq.forEach((p, i) => h.text(i + 1, p[0] * 1.05 + 1.2, p[1] * 1.05, 1.6, '#7a6a4a'));
        if (st === 2) h.thin(0.7).lines(segs.slice(0, Math.max(1, Math.floor(segs.length / (P.shape === 'circle' ? 4 : Math.max(2, outline.length))))));
        if (st === 3) h.thin(0.6).lines(segs);
        if (st >= 4) h.ink(0.45).lines(segs);
        return `${segs.length} threads on ${uniq.length} pins.`;
      }
    });

    /* ---------------- Farris wheels ---------------- */
    defGen({
      id: 'farris-wheels', group: LAB, name: 'Farris Wheels (Mystery Curves)', subtitle: 'Three turning circles; the speeds set the symmetry',
      blurb: 'z(t) = r₁e^{i f₁ t} + r₂e^{i f₂ t} + r₃e^{i f₃ t}. If every speed leaves the same remainder when divided by m, the curve has m-fold turning symmetry.',
      params: [
        gP('Examples', [{ label: '5-fold (1, 6, −14)', set: { f1: 1, f2: 6, f3: -14, r1: 1, r2: 0.5, r3: 0.33 } }, { label: '4-fold (1, 5, −7)', set: { f1: 1, f2: 5, f3: -7, r1: 1, r2: 0.5, r3: 0.4 } }, { label: '3-fold (1, 7, −17)', set: { f1: 1, f2: 7, f3: -17, r1: 1, r2: 0.6, r3: 0.3 } }, { label: '7-fold (2, 9, −19)', set: { f1: 2, f2: 9, f3: -19, r1: 1, r2: 0.45, r3: 0.35 } }]),
        gR('f1', 'Speed 1', 1, -30, 30, 1), gR('r1', 'Radius 1', 1, 0, 1, 0.01), gR('f2', 'Speed 2', 6, -30, 30, 1), gR('r2', 'Radius 2', 0.5, 0, 1, 0.01),
        gR('f3', 'Speed 3', -14, -30, 30, 1), gR('r3', 'Radius 3', 0.33, 0, 1, 0.01), gR('phase', 'Phase of circle 3 (°)', 90, 0, 360, 1)
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Three circles', 'Show the three circles, each riding on the last.'], ['Start', 'Trace the first part of the curve.'], ['Whole curve', 'Trace one full turn.'], ['Ink', 'Ink and colour.']),
      summary: P => `speeds ${P.f1}, ${P.f2}, ${P.f3}`,
      draw(h, P, st) {
        const R = h.R * 0.95, s = P.r1 + P.r2 + P.r3 || 1, k = R / s, ph = P.phase * DEG, pts = [];
        for (let i = 0; i <= 3000; i++) { const t = i / 3000 * TAU; pts.push([k * (P.r1 * Math.cos(P.f1 * t) + P.r2 * Math.cos(P.f2 * t) + P.r3 * Math.cos(P.f3 * t + ph)), k * (P.r1 * Math.sin(P.f1 * t) + P.r2 * Math.sin(P.f2 * t) + P.r3 * Math.sin(P.f3 * t + ph))]); }
        const m = gcdI(gcdI(P.f2 - P.f1, P.f3 - P.f1), 0) || 0;
        gxCurveStages(h, st, pts, { frameR: R, closed: true, fill: true, construct: () => { if (st <= 3) { h.guide(0.55, [3, 3]).circle(0, 0, P.r1 * k).circle(P.r1 * k, 0, P.r2 * k).circle((P.r1 + P.r2) * k, 0, P.r3 * k); } } });
        return m > 1 ? `Speeds differ by multiples of ${m}: ${m}-fold symmetry.` : 'No common remainder: no turning symmetry.';
      }
    });

    /* ---------------- Spiral family ---------------- */
    function fresnelPts(n, L) { const pts = [[0, 0]]; let x = 0, y = 0; const ds = L / n; for (let i = 1; i <= n; i++) { const s = (i - 0.5) * ds; x += Math.cos(s * s) * ds; y += Math.sin(s * s) * ds; pts.push([x, y]); } return pts; }
    defGen({
      id: 'spirals', group: LAB, name: 'Spiral Family', subtitle: 'Archimedean, logarithmic, Fermat, hyperbolic, lituus and Euler spirals',
      blurb: 'Archimedes: equal steps between turns. Logarithmic: every turn grows by the same factor (the nautilus and golden spiral). Fermat: equal area between turns (the sunflower). Euler: the curve bends more the further you go (road and rail transitions).',
      params: [
        gS('kind', 'Spiral', 'log', [['arch', 'Archimedean r = aθ'], ['log', 'Logarithmic r = e^{bθ}'], ['fermat', 'Fermat r = √θ'], ['hyper', 'Hyperbolic r = 1/θ'], ['lituus', 'Lituus r = 1/√θ'], ['euler', 'Euler (clothoid)']]),
        gR('turns', 'Turns', 4, 0.5, 20, 0.5), gR('growth', 'Growth per turn (log spiral, ×)', 1.618, 1.05, 4, 0.001, { on: P => P.kind === 'log' }),
        gR('arms', 'Arms', 1, 1, 16, 1), gB('both', 'Both directions (counter-spirals)', false), gB('mirror', 'Fermat and Euler: draw both branches', true, { on: P => P.kind === 'fermat' || P.kind === 'euler' })
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Polar grid', 'Draw rays every 30° and circles to measure the turns.'], ['First turn', 'Trace the first turn.'], ['All turns', 'Trace every turn and arm.'], ['Ink', 'Ink.']),
      summary: P => `${P.kind}, ${P.turns} turns${P.arms > 1 ? `, ${P.arms} arms` : ''}`,
      draw(h, P, st) {
        const R = h.R * 0.95, T = P.turns * TAU, N = Math.round(400 * P.turns);
        let curves = [];
        if (P.kind === 'euler') { const one = fresnelPts(2000, Math.sqrt(T)); curves.push(one); if (P.mirror) curves.push(one.map(p => [-p[0], -p[1]])); }
        else {
          const rf = th => P.kind === 'arch' ? th : P.kind === 'log' ? Math.exp(Math.log(P.growth) / TAU * th) : P.kind === 'fermat' ? Math.sqrt(th) : P.kind === 'hyper' ? 1 / th : 1 / Math.sqrt(th);
          const t0 = (P.kind === 'hyper' || P.kind === 'lituus') ? T / 40 : 0, one = [];
          for (let i = 0; i <= N; i++) { const th = t0 + (T - t0) * i / N; const r = rf(th); one.push([r * Math.cos(th), r * Math.sin(th)]); }
          curves.push(one); if (P.kind === 'fermat' && P.mirror) curves.push(one.map(p => [-p[0], -p[1]]));
        }
        const arms = []; curves.forEach(c => { for (let a = 0; a < P.arms; a++) { const an = a * TAU / P.arms, ca = Math.cos(an), sa = Math.sin(an); arms.push(c.map(p => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca])); if (P.both) arms.push(c.map(p => [p[0] * ca + p[1] * sa, p[0] * sa - p[1] * ca])); } });
        let fitted = h.fitAll(arms, P.kind === 'euler' ? R * 0.72 : R);
        if (P.kind !== 'euler') { const ext = Math.max(...arms.flat().map(p => Math.hypot(p[0], p[1]))) || 1; fitted = arms.map(l => l.map(p => [p[0] / ext * R, p[1] / ext * R])); }
        h.frame(R);
        if (st >= 1 && st <= 3) { h.guide(0.3, [2, 3]); for (let i = 0; i < 12; i++) h.line(0, 0, R * Math.cos(i * TAU / 12), R * Math.sin(i * TAU / 12)); for (let i = 1; i <= 4; i++) h.circle(0, 0, R * i / 4); }
        if (st === 2) h.thin(0.85).poly(fitted[0].slice(0, Math.ceil(fitted[0].length / Math.max(1, P.turns))));
        if (st === 3) { h.thin(0.75); fitted.forEach(c => h.poly(c)); }
        if (st >= 4) { h.ink(1.1); fitted.forEach(c => h.poly(c)); }
        return P.kind === 'log' ? `Each turn is ${P.growth}× wider than the last (the golden spiral of the plates grows ${(Math.pow(1.618034, 4)).toFixed(2)}× per turn).` : '';
      }
    });

    /* ---------------- Torus knots and Turk's head ---------------- */
    function knotDiagram(loops, gap) {
      // loops: closed lists of [x, y, z]; returns 2-D polylines broken where a strand passes under another
      const segs = [];
      loops.forEach((pts, L) => { const n = pts.length; for (let i = 0; i < n; i++) segs.push({ a: pts[i], b: pts[(i + 1) % n], L, i, n }); });
      const cuts = segs.map(() => []);
      const ix = (p, q, r, s2) => { const d = (q[0] - p[0]) * (s2[1] - r[1]) - (q[1] - p[1]) * (s2[0] - r[0]); if (Math.abs(d) < 1e-12) return null; const t = ((r[0] - p[0]) * (s2[1] - r[1]) - (r[1] - p[1]) * (s2[0] - r[0])) / d, u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d; return t > 0 && t < 1 && u > 0 && u < 1 ? [t, u] : null; };
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; segs.forEach(({ a }) => { x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]); });
      const B = 48, cw = (x1 - x0) / B || 1, ch = (y1 - y0) / B || 1, buckets = new Map();
      segs.forEach(({ a, b }, k) => { const i0 = Math.floor((Math.min(a[0], b[0]) - x0) / cw), i1 = Math.floor((Math.max(a[0], b[0]) - x0) / cw), j0 = Math.floor((Math.min(a[1], b[1]) - y0) / ch), j1 = Math.floor((Math.max(a[1], b[1]) - y0) / ch); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const kk = i * 1000 + j; if (!buckets.has(kk)) buckets.set(kk, []); buckets.get(kk).push(k); } });
      const seen = new Set(), near = (s1, s2) => s1.L === s2.L && (Math.abs(s1.i - s2.i) <= 1 || Math.abs(s1.i - s2.i) >= s1.n - 1);
      buckets.forEach(list => { for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
        const i = list[x], j = list[y]; if (near(segs[i], segs[j])) continue; const pk = i < j ? i * segs.length + j : j * segs.length + i; if (seen.has(pk)) continue; seen.add(pk);
        const r = ix(segs[i].a, segs[i].b, segs[j].a, segs[j].b); if (!r) continue;
        const zi = segs[i].a[2] + (segs[i].b[2] - segs[i].a[2]) * r[0], zj = segs[j].a[2] + (segs[j].b[2] - segs[j].a[2]) * r[1];
        if (zi < zj) cuts[i].push(r[0]); else cuts[j].push(r[1]);
      } });
      const lines = [];
      loops.forEach((pts, L) => {
        // arc length along the loop; each cut opens a gap of ±gap measured along the curve
        const n = pts.length, cum = [0];
        for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
        const T = cum[n], holes = [];
        segs.forEach((sg, k) => { if (sg.L === L) cuts[k].forEach(c => holes.push(cum[sg.i] + c * (cum[sg.i + 1] - cum[sg.i]))); });
        const at = u => { u = ((u % T) + T) % T; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= u) lo = m; else hi = m; } const a = pts[lo], b = pts[(lo + 1) % n], f = (u - cum[lo]) / ((cum[lo + 1] - cum[lo]) || 1e-9); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
        const piece = (u0, u1) => { const out = [at(u0)]; const base = Math.floor(u0 / T) * T; for (let r = 0; r < 2; r++) for (let i = 0; i <= n; i++) { const u = base + r * T + cum[i]; if (u > u0 && u < u1) out.push(at(u)); } out.push(at(u1)); return out; };
        if (!holes.length) { lines.push(pts.map(p => [p[0], p[1]]).concat([[pts[0][0], pts[0][1]]])); return; }
        holes.sort((u, v) => u - v);
        for (let j = 0; j < holes.length; j++) {
          const u0 = holes[j] + gap, u1 = holes[(j + 1) % holes.length] + (j + 1 === holes.length ? T : 0) - gap;
          if (u1 > u0) lines.push(piece(u0, u1));
        }
      });
      return { lines, crossings: cuts.reduce((sum, c) => sum + c.length, 0) };
    }
    defGen({
      id: 'torus-knots', group: LAB, name: "Torus Knots & Turk's Heads", subtitle: 'A (p, q) knot wound round a ring, drawn over and under',
      blurb: 'The strand goes p times round the ring and q times through its hole. When p and q share no factor it is one closed knot; a Turk’s head is the same weave seen flat, with p bights and q leads.',
      params: [
        gR('p', 'Lobes: turns through the hole (p, the bights of a Turk’s head)', 3, 2, 20, 1), gR('q', 'Turns round the centre (q, the leads)', 2, 1, 15, 1),
        gR('tube', 'Ring thickness (%)', 55, 10, 90, 1), gS('style', 'Drawing', 'knot', [['knot', 'Knot diagram (gaps at under-crossings)'], ['band', 'Band (double line)'], ['plain', 'Plain line (no over-under)']]),
        gR('gapW', 'Gap at crossings (mm)', 1.6, 0.4, 5, 0.1)
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['The ring', 'Draw the ring (torus) the strand is wound on: its inner and outer edges.'], ['First turn', 'Wind the first turn of the strand.'], ['Whole knot', 'Wind every turn until the strand meets its start.'], ['Over and under', 'Ink with a gap wherever a strand passes under another.']),
      summary: P => `(${P.p}, ${P.q}) torus ${gcdI(P.p, P.q) === 1 ? 'knot' : 'link'}, ${P.p * (P.q - 1)} crossings`,
      draw(h, P, st) {
        const R = h.R * 0.92, r = P.tube / 100, Rc = 1, N = 240 * Math.max(P.p, P.q), pts3 = [];
        const g = gcdI(P.p, P.q);
        const k = R / (Rc + r);
        const strands = [];
        // a link of g loops: each loop is a (p/g, q/g) knot, the next one turned 2π/g further round the tube
        for (let c = 0; c < g; c++) { const s = []; for (let i = 0; i < N; i++) { const sv = i / N * TAU / g, phi = P.q * sv - Math.PI / 2, th = P.p * sv + c * TAU / g; const rr = Rc + r * Math.cos(th); s.push([k * rr * Math.cos(phi), k * rr * Math.sin(phi), r * Math.sin(th)]); } strands.push(s); }
        h.frame(R);
        if (st >= 1 && st <= 3) h.guide(0.5, [4, 3]).circle(0, 0, k * (Rc + r)).circle(0, 0, k * (Rc - r));
        if (st === 2) h.thin(0.85).poly(strands[0].slice(0, Math.ceil(N / Math.max(P.p, 1))).map(p => [p[0], p[1]]));
        if (st === 3) { h.thin(0.75); strands.forEach(s => h.poly(s.map(p => [p[0], p[1]]), true)); }
        if (st >= 4) {
          if (P.style === 'plain') { h.ink(1.2); strands.forEach(s => h.poly(s.map(p => [p[0], p[1]]), true)); return `${g === 1 ? 'One closed knot' : `${g} separate loops (a link)`}.`; }
          // join the components into one list for the crossing search, keeping each closed
          const D = knotDiagram(strands, P.gapW);
          if (P.style === 'band') { h.ink(3.2); D.lines.forEach(l => h.poly(l)); h.colour('#ffffff', 1.8); D.lines.forEach(l => h.poly(l)); }
          else { h.ink(1.3); D.lines.forEach(l => h.poly(l)); }
          return `${D.crossings} crossings; ${g === 1 ? 'one closed knot' : `${g} loops (p and q share the factor ${g})`}.`;
        }
        return g === 1 ? 'p and q share no factor: one knot.' : `p and q share ${g}: ${g} loops.`;
      }
    });

    /* ---------------- Wave interference (ripple tank) ---------------- */
    defGen({
      id: 'ripple-tank', group: LAB, name: 'Wave Interference (Ripple Tank)', subtitle: 'Point sources, wavelength and phase; crests and still lines',
      blurb: 'Several sources send out circular waves. Where crests meet crests the water rises twice as high; where a crest meets a trough it stays still. Those still (nodal) lines form hyperbolas between two sources.',
      params: [
        gR('n', 'Sources', 2, 1, 8, 1), gS('layout', 'Sources placed', 'line', [['line', 'In a line'], ['circle', 'Round a circle']]),
        gR('lambda', 'Wavelength (mm)', 8, 2, 30, 0.5), gR('gap', 'Distance between sources (mm)', 20, 2, 80, 0.5),
        gR('phase', 'Phase step between sources (°)', 0, 0, 360, 1), gS('show', 'Show', 'both', [['nodes', 'Still lines only'], ['crests', 'Wavefronts only'], ['both', 'Wavefronts and still lines']]),
        gR('res', 'Detail', 160, 60, 260, 10)
      ],
      steps: stagesStd(['Tank', 'Draw the square tank.'], ['Sources', 'Mark the sources and their first wave circles.'], ['Wavefronts', 'Draw the wavefronts: the lines where the combined water level crosses zero.'], ['Still lines', 'Draw the nodal lines where the waves cancel.'], ['Ink', 'Ink the pattern.']),
      summary: P => `${P.n} sources, λ ${P.lambda} mm, gap ${P.gap} mm`,
      draw(h, P, st) {
        const H = h.R * 0.95, src = [];
        for (let i = 0; i < P.n; i++) src.push(P.layout === 'line' ? [(i - (P.n - 1) / 2) * P.gap, 0] : [P.n === 1 ? 0 : P.gap / 2 * Math.cos(i * TAU / P.n), P.n === 1 ? 0 : P.gap / 2 * Math.sin(i * TAU / P.n)]);
        const kw = TAU / P.lambda, ph = P.phase * DEG;
        const amp = (x, y) => { let re = 0, im = 0; src.forEach((s, i) => { const d = Math.hypot(x - s[0], y - s[1]), a = kw * d - i * ph; re += Math.cos(a); im += Math.sin(a); }); return Math.hypot(re, im); };
        const wave = (x, y) => { let v = 0; src.forEach((s, i) => { v += Math.cos(kw * Math.hypot(x - s[0], y - s[1]) - i * ph); }); return v; };
        h.square(H);
        h.c.save(); h.clipRect(H, H);
        if (st >= 1) { h.dots(src, 1, '#a8322a'); if (st <= 2) { h.guide(0.4, [2, 2]); src.forEach(s => { for (let r = P.lambda; r < P.lambda * 3.1; r += P.lambda) h.circle(s[0], s[1], r); }); } }
        if (st >= 2 && P.show !== 'nodes') { const segs = gxContour(wave, H, P.res, 0); if (st >= 4) h.colour('#5b84b1', 0.45); else h.thin(0.45); h.lines(segs); }
        if (st >= 3 && P.show !== 'crests' && P.n > 1) { const still = P.n === 2 ? (x, y) => Math.cos((kw * (Math.hypot(x - src[1][0], y - src[1][1]) - Math.hypot(x - src[0][0], y - src[0][1])) - ph) / 2) : amp; const segs = gxContour(still, H, P.res, P.n === 2 ? 0 : 0.35); if (st >= 4) h.ink(0.9); else h.thin(0.8); h.lines(segs); }
        h.c.restore();
        return P.n === 2 ? `Still lines are hyperbolas: path difference = (k + ½)λ. About ${Math.floor(2 * P.gap / P.lambda)} of them between the sources.` : '';
      }
    });

    /* ---------------- Harmonic series and monochord ---------------- */
    const HS_NOTES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    defGen({
      id: 'harmonic-series', group: LAB, name: 'Harmonic Series & Monochord', subtitle: 'A string’s overtones: nodes, ratios and note names',
      blurb: 'A string vibrates in halves, thirds, quarters… at the same time. Harmonic n sounds n times the fundamental; its note name and how far it is from the piano note (in cents) are printed beside it.',
      params: [gR('n', 'Harmonics shown', 8, 2, 16, 1), gS('root', 'Fundamental note', 0, HS_NOTES.map((x, i) => [i, x])), gB('cents', 'Show cents from equal temperament', true), gB('bridges', 'Monochord bridges (where to stop the string)', true)],
      steps: stagesStd(['String', 'Draw the open string between its two bridges.'], ['Divisions', 'Divide the string into 2, 3, 4… equal parts.'], ['Standing waves', 'Draw each harmonic as a standing wave with its nodes.'], ['Ratios', 'Label each harmonic with its ratio n:1.'], ['Note names', 'Add the note name and cents.']),
      summary: P => `${P.n} harmonics on ${HS_NOTES[P.root]}`,
      draw(h, P, st) {
        const W = h.R * 1.7, x0 = -W / 2 + 8, x1 = W / 2 - 18, top = -h.R * 0.9, rowH = (h.R * 1.8) / P.n, L = x1 - x0;
        for (let k = 1; k <= P.n; k++) {
          const y = top + (k - 0.5) * rowH, A = rowH * 0.32;
          h.guide(0.6, []).line(x0, y, x1, y);
          if (st >= 1) { h.guide(0.5, [1, 2]); for (let j = 1; j < k; j++) h.line(x0 + L * j / k, y - A, x0 + L * j / k, y + A); }
          if (st >= 2) { const up = [], dn = []; for (let i = 0; i <= 200; i++) { const x = x0 + L * i / 200, v = A * Math.sin(Math.PI * k * i / 200); up.push([x, y - v]); dn.push([x, y + v]); } if (st >= 4) h.ink(0.9); else h.thin(0.75); h.poly(up).poly(dn); const nodes = []; for (let j = 0; j <= k; j++) nodes.push([x0 + L * j / k, y]); h.dots(nodes, 0.7, '#a8322a'); }
          if (st >= 3) h.text(`${k}:1`, x0 - 4, y, 2.4, '#3b2f20', 'right');
          if (st >= 4) { const c = 1200 * Math.log2(k), semis = Math.round(c / 100), dev = Math.round(c - semis * 100); h.text(`${HS_NOTES[(P.root + semis) % 12]}${P.cents && dev ? ` ${dev > 0 ? '+' : ''}${dev}¢` : ''}`, x1 + 3, y, 2.4, '#3b2f20', 'left'); }
        }
        if (P.bridges && st >= 1) { h.ink(1.4); h.line(x0, top - 2, x0, top + P.n * rowH + 2).line(x1, top - 2, x1, top + P.n * rowH + 2); }
        return 'Harmonics 7, 11, 13 and 14 sit well away from piano notes (see the cents).';
      }
    });

    /* ---------------- Pintograph ---------------- */
    defGen({
      id: 'pintograph', group: LAB, name: 'Pintograph (Drawing Machine)', subtitle: 'Two turning discs push two arms that hold the pen',
      blurb: 'Two discs turn at their own speeds. An arm is pinned to each disc; the arms meet at the pen. A slowly turning paper (third speed) wraps the figure round into a rosette.',
      params: [
        gR('w1', 'Left disc speed', 3, 1, 12, 0.01), gR('w2', 'Right disc speed', 2, 1, 12, 0.01), gR('r1', 'Left crank radius (mm)', 10, 2, 30, 0.5), gR('r2', 'Right crank radius (mm)', 10, 2, 30, 0.5),
        gR('dist', 'Distance between the discs (mm)', 60, 30, 100, 1), gR('arm', 'Arm length (mm)', 55, 30, 100, 0.5), gR('paper', 'Paper turns per 100 disc turns', 2, 0, 30, 0.1), gR('turns', 'Disc turns drawn', 60, 2, 300, 1)
      ],
      steps: stagesStd(['Frame', 'Draw the paper circle.'], ['The machine', 'Show the two discs, their crank pins and the two arms meeting at the pen.'], ['First turns', 'Run the machine for a few turns.'], ['Whole drawing', 'Run it for every turn while the paper turns slowly.'], ['Ink', 'Ink the drawing.']),
      summary: P => `${P.w1}:${P.w2}, paper ${P.paper}%`,
      draw(h, P, st) {
        const R = h.R * 0.95, cy = -P.arm * 0.95, A = [-P.dist / 2, cy], B = [P.dist / 2, cy];
        const pen = t => {
          const p = [A[0] + P.r1 * Math.cos(P.w1 * t), A[1] + P.r1 * Math.sin(P.w1 * t)], q = [B[0] + P.r2 * Math.cos(P.w2 * t + 1), B[1] + P.r2 * Math.sin(P.w2 * t + 1)];
          const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > 2 * P.arm || d < 1e-9) return null;
          const a = d / 2, hh = Math.sqrt(P.arm * P.arm - a * a), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
          const x = mx - hh * (q[1] - p[1]) / d, y = my + hh * (q[0] - p[0]) / d, rot = -P.paper / 100 * t;
          return { p, q, pt: [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)], raw: [x, y] };
        };
        const T = P.turns * TAU, pts = []; let miss = 0;
        for (let t = 0; t <= T; t += T / 12000) { const r = pen(t); if (r) pts.push(r.pt); else miss++; }
        const ext = Math.max(1e-9, ...pts.map(p => Math.hypot(p[0], p[1]))), fit = pts.map(p => [p[0] / ext * R, p[1] / ext * R]);
        h.frame(R);
        if (st >= 1 && st <= 2) { const m = pen(0); h.guide(0.6, []).circle(A[0], A[1], P.r1).circle(B[0], B[1], P.r2); if (m) { h.ink(0.8).line(m.p[0], m.p[1], m.raw[0], m.raw[1]).line(m.q[0], m.q[1], m.raw[0], m.raw[1]); h.dots([m.raw], 0.9, '#a8322a'); } }
        if (st === 2) h.thin(0.8).poly(fit.slice(0, Math.floor(fit.length * 0.08)));
        if (st === 3) h.thin(0.6).poly(fit);
        if (st >= 4) h.ink(0.6).poly(fit);
        return miss ? 'The arms are too short for part of the motion: lengthen them.' : `${pts.length} pen positions.`;
      }
    });

    /* ---------------- Strange attractors ---------------- */
    defGen({
      id: 'attractors', group: LAB, name: 'Strange Attractors', subtitle: 'Clifford, De Jong, Lorenz and Rössler',
      blurb: 'A simple rule applied again and again never repeats, yet always stays on the same shape. Clifford and De Jong are maps (drawn as dots); Lorenz and Rössler are flows (drawn as a thinned line). Dense drawings make big files.',
      params: [
        gS('kind', 'Attractor', 'clifford', [['clifford', 'Clifford'], ['dejong', 'Peter de Jong'], ['lorenz', 'Lorenz (butterfly)'], ['rossler', 'Rössler']]),
        gR('a', 'a', -1.4, -3, 3, 0.01, { on: P => P.kind === 'clifford' || P.kind === 'dejong' }), gR('b', 'b', 1.6, -3, 3, 0.01, { on: P => P.kind === 'clifford' || P.kind === 'dejong' }),
        gR('cc', 'c', 1.0, -3, 3, 0.01, { on: P => P.kind === 'clifford' || P.kind === 'dejong' }), gR('d', 'd', 0.7, -3, 3, 0.01, { on: P => P.kind === 'clifford' || P.kind === 'dejong' }),
        gR('count', 'Points', 12000, 1000, 40000, 500), gR('dot', 'Dot size (mm)', 0.12, 0.03, 0.5, 0.01, { on: P => P.kind === 'clifford' || P.kind === 'dejong' }),
        gR('yaw', 'Turn the 3-D view (°)', 30, 0, 360, 1, { on: P => P.kind === 'lorenz' || P.kind === 'rossler' })
      ],
      steps: stagesStd(['Frame', 'Draw the square frame.'], ['Start point', 'Start from one point.'], ['First steps', 'Apply the rule a few hundred times: the points jump about.'], ['The attractor', 'After thousands of steps the shape appears.'], ['Ink', 'Ink.']),
      summary: P => P.kind === 'lorenz' || P.kind === 'rossler' ? P.kind : `${P.kind} a ${P.a} b ${P.b} c ${P.cc} d ${P.d}`,
      draw(h, P, st) {
        const H = h.R * 0.95, n = st === 2 ? Math.floor(P.count / 20) : P.count, raw = [];
        if (P.kind === 'clifford' || P.kind === 'dejong') {
          let x = 0.1, y = 0.1;
          for (let i = 0; i < n + 20; i++) { const nx = P.kind === 'clifford' ? Math.sin(P.a * y) + P.cc * Math.cos(P.a * x) : Math.sin(P.a * y) - Math.cos(P.b * x), ny = P.kind === 'clifford' ? Math.sin(P.b * x) + P.d * Math.cos(P.b * y) : Math.sin(P.cc * x) - Math.cos(P.d * y); x = nx; y = ny; if (i >= 20) raw.push([x, y]); }
        } else {
          let x = 0.1, y = 0, z = 0; const dt = P.kind === 'lorenz' ? 0.005 : 0.02, yaw = P.yaw * DEG;
          for (let i = 0; i < n * 2 + 500; i++) {
            let dx, dy, dz; if (P.kind === 'lorenz') { dx = 10 * (y - x); dy = x * (28 - z) - y; dz = x * y - 8 / 3 * z; } else { dx = -y - z; dy = x + 0.2 * y; dz = 0.2 + z * (x - 5.7); }
            x += dx * dt; y += dy * dt; z += dz * dt;
            if (i > 500 && i % 2 === 0) raw.push([x * Math.cos(yaw) - y * Math.sin(yaw), -(P.kind === 'lorenz' ? z : z * 0.5 + (x * Math.sin(yaw) + y * Math.cos(yaw)) * 0.3)]);
          }
        }
        const pts = h.fit(raw, H * 0.95);
        h.square(H);
        if (st >= 1) h.dots([pts[0] || [0, 0]], 0.9, '#a8322a');
        if (st >= 2) {
          if (P.kind === 'lorenz' || P.kind === 'rossler') { if (st >= 4) h.ink(0.35); else h.thin(0.6); h.poly(pts); }
          else h.dots(pts, P.dot, st >= 4 ? state.inkColor : '#8a7a5a');
        }
        return `${pts.length} points.`;
      }
    });

    /* ---------------- Chladni plate lab (rectangular plates, mode mixes, sand) ---------------- */
    defGen({
      id: 'chladni-lab', group: LAB, name: 'Chladni Plate Lab', subtitle: 'Rectangular, circular and octagonal plates, + and − mode mixes, sand',
      blurb: 'On a square plate two modes (m, n) and (n, m) sound at the same pitch, so the plate shows their sum or their difference: that is why one pair of numbers makes two different figures. A rectangular plate stretches them. A round plate has circles and diameters instead.',
      params: [
        gR('m', 'Mode m', 3, 1, 12, 1), gR('n', 'Mode n', 5, 1, 12, 1), gS('shape', 'Plate', 'rect', [['rect', 'Square or rectangle'], ['circle', 'Circle (m rings, n − 1 diameters)'], ['octagon', 'Octagon']]),
        gS('mix', 'Mix', 'minus', [['plus', 'Sum (+)'], ['minus', 'Difference (−)'], ['single', 'Single mode only']], { on: P => P.shape !== 'circle' }),
        gR('aspect', 'Plate width ÷ height', 1, 0.4, 2.5, 0.01, { on: P => P.shape === 'rect' }), gS('view', 'View', 'lines', [['lines', 'Nodal lines'], ['sand', 'Sand grains'], ['both', 'Both'], ['bands', 'Shaded bands and lines']]),
        gR('sharp', 'Width of the shaded bands', 0.08, 0.02, 0.22, 0.01, { on: P => P.view === 'bands' }),
        gR('grains', 'Sand grains', 9000, 1000, 30000, 500, { on: P => P.view === 'sand' || P.view === 'both' }), gR('res', 'Detail', 180, 80, 280, 10)
      ],
      steps: stagesStd(['Plate', 'Draw the plate outline.'], ['Modes', 'The plate bends in m half-waves one way and n the other.'], ['Mix', 'Add or subtract the (n, m) mode of the same pitch.'], ['Sand settles', 'Sand runs to where the plate stays still.'], ['Ink', 'Ink the nodal lines.']),
      summary: P => (P.shape === 'circle' ? `(${P.m}, ${P.n}) round plate` : P.shape === 'octagon' ? `(${P.m}, ${P.n}) ${P.mix}, octagon` : `(${P.m}, ${P.n}) ${P.mix}, plate ${P.aspect}:1`),
      draw(h, P, st) {
        const H = h.R * 0.95, c = h.c, round = P.shape === 'circle', oct = P.shape === 'octagon', wh = P.shape !== 'rect' ? [H, H] : P.aspect >= 1 ? [H, H / P.aspect] : [H * P.aspect, H];
        const order = P.n - 1;
        // a round plate: J of order n − 1, scaled so that its m-th zero is the edge (a table, from the centre to just past the edge)
        const bes = round ? memo('chladniJ', `${order}|${P.m}`, () => { const z = besselZero(order, P.m), t = []; for (let i = 0; i <= 880; i++) t.push(besselJ(order, z * i / 800)); return { z, t }; }) : null;
        const Jr = r => { const q = Math.min(879.99, r * 800), i = Math.floor(q); return bes.t[i] + (bes.t[i + 1] - bes.t[i]) * (q - i); };
        // the plate runs from −1 to 1 both ways
        const sq = (x, y) => { const u = (x + 1) / 2, v = (y + 1) / 2, A = Math.cos(P.m * Math.PI * u) * Math.cos(P.n * Math.PI * v), B = Math.cos(P.n * Math.PI * u) * Math.cos(P.m * Math.PI * v); return P.mix === 'single' ? A : P.mix === 'plus' ? A + B : A - B; };
        const fu = round ? (x, y) => Jr(Math.hypot(x, y)) * Math.cos(order * Math.atan2(y, x)) : oct ? (x, y) => sq(x, y) + sq(Math.SQRT1_2 * (x - y), Math.SQRT1_2 * (x + y)) : sq;
        const inU = (x, y, e) => (round ? Math.hypot(x, y) <= 1 + e : Math.abs(x) <= 1 + e && Math.abs(y) <= 1 + e && (!oct || Math.abs(x) + Math.abs(y) <= Math.SQRT2 + e));
        const f = (x, y) => fu(x / wh[0], y / wh[1]), plain = P.shape === 'rect';
        const inside = (x, y) => (plain ? Math.abs(x) <= wh[0] && Math.abs(y) <= wh[1] : inU(x / wh[0], y / wh[1], 0.03));
        const edge = oct ? ISLAMIC.regPoly(0, 0, 8, H / Math.cos(Math.PI / 8), 22.5).map(p => [p.x, p.y]) : [[-wh[0], -wh[1]], [wh[0], -wh[1]], [wh[0], wh[1]], [-wh[0], wh[1]]];
        const outline = () => (round ? h.circle(0, 0, H) : h.poly(edge, true));
        const N = 160, field = () => memo('chladniF', JSON.stringify([P.m, P.n, P.shape, P.mix]), () => {
          const v = new Float64Array((N + 1) * (N + 1)); let mx = 1e-12;
          for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = -1 + 2 * i / N, y = -1 + 2 * j / N, q = fu(x, y); v[j * (N + 1) + i] = q; if (inU(x, y, 0)) mx = Math.max(mx, Math.abs(q)); }
          return { v, mx };
        });
        // fills the cells of a grid, row by row: key(i, j) is the colour of a cell, or null
        const cells = (n, key) => { const sx = 2 * wh[0] * h.s / n, sy = 2 * wh[1] * h.s / n, x0 = -wh[0] * h.s, y0 = -wh[1] * h.s; for (let j = 0; j < n; j++) { let a = 0, k = null; for (let i = 0; i <= n; i++) { const q = i < n ? key(i, j) : null; if (q !== k) { if (k) { c.fillStyle = k; c.fillRect(x0 + a * sx, y0 + j * sy, (i - a) * sx + 0.4, sy + 0.4); } a = i; k = q; } } } };
        h.guide(0.7, []); outline();
        if (st >= 1 && st <= 2 && plain) { h.guide(0.3, [2, 3]); for (let i = 1; i < P.m; i++) h.line(-wh[0] + 2 * wh[0] * i / P.m, -wh[1], -wh[0] + 2 * wh[0] * i / P.m, wh[1]); for (let j = 1; j < P.n; j++) h.line(-wh[0], -wh[1] + 2 * wh[1] * j / P.n, wh[0], -wh[1] + 2 * wh[1] * j / P.n); }
        if (st >= 1 && st <= 2 && round) { h.guide(0.3, [2, 3]); for (let i = 1; i < P.m; i++) h.circle(0, 0, H * i / P.m); for (let j = 0; j < order; j++) { const a = Math.PI * (j + 0.5) / order; h.line(-H * Math.cos(a), -H * Math.sin(a), H * Math.cos(a), H * Math.sin(a)); } }
        c.save();
        if (!plain) { c.beginPath(); if (round) c.arc(0, 0, H * h.s, 0, TAU); else { edge.forEach((p, i) => (i ? c.lineTo(p[0] * h.s, p[1] * h.s) : c.moveTo(p[0] * h.s, p[1] * h.s))); c.closePath(); } c.clip(); }
        if (P.view === 'bands' && st >= 2) {
          const F = field(); c.globalAlpha = 1;
          if (st === 2) cells(64, (i, j) => { const q = F.v[Math.round((j + 0.5) / 64 * N) * (N + 1) + Math.round((i + 0.5) / 64 * N)] / F.mx, l = Math.min(5, Math.ceil(Math.abs(q) * 5)); return l ? (q > 0 ? `rgba(168, 50, 43, ${(0.12 * l).toFixed(2)})` : `rgba(31, 95, 139, ${(0.12 * l).toFixed(2)})`) : null; });
          else { const col = st >= 4 ? 'rgba(122, 88, 40, 0.55)' : 'rgba(122, 88, 40, 0.85)', thr = P.sharp * F.mx; cells(N, (i, j) => (Math.abs(F.v[j * (N + 1) + i]) < thr ? col : null)); }
        }
        if (st >= 3 && (P.view === 'sand' || P.view === 'both')) { const near = plain ? 0.08 : 0.04 * field().mx, rng = h.rng(P.m * 131 + P.n * 17 + 7), g = []; let tries = 0; while (g.length < P.grains && tries++ < P.grains * 30) { const x = (rng() * 2 - 1) * wh[0], y = (rng() * 2 - 1) * wh[1]; if (inside(x, y) && Math.abs(f(x, y)) < near * (1 + rng())) g.push([x, y]); } h.dots(g, 0.13, '#8a6a3a'); }
        if ((st >= 3 && P.view !== 'sand' && !(P.view === 'bands' && st === 3)) || (st === 2 && P.view !== 'bands')) { const segs = gxContour(f, Math.max(wh[0], wh[1]), P.res, 0, inside); if (st >= 4) h.ink(1.2); else h.thin(0.8); h.lines(segs); }
        c.restore();
        if ((!plain || P.view === 'bands') && st >= 4) { h.ink(1.2); outline(); }
        if (round) return `Round plate: J${order}(${bes.z.toFixed(3)}·r)·cos(${order}θ), diameters: ${order}, rings: ${P.m}.`;
        if (P.m === P.n && P.mix === 'minus') return 'With m = n the difference is zero everywhere: choose different numbers.';
        return oct ? 'Octagon: two square modes at 45° added together, close to the real plate but not exact.' : '';
      }
    });

    /* ---------------- Phyllotaxis lab (angle presets, cone and sphere) ---------------- */
    defGen({
      id: 'phyllo-lab', group: LAB, name: 'Phyllotaxis Lab', subtitle: 'Golden, silver and Lucas angles, coloured spiral arms; a disc, cone or sphere',
      blurb: 'Each new seed turns by the same angle from the last. The golden angle (137.5°) packs them best; the silver (or noble) and Lucas angles give other spiral counts. On a sphere the same rule spreads points almost evenly (a pine cone or a golf ball).',
      params: [
        gP('Angle', [{ label: 'Golden 137.508°', set: { angle: 137.508 } }, { label: 'Silver 105.442°', set: { angle: 105.442 } }, { label: 'Lucas 99.502°', set: { angle: 99.502 } }, { label: 'Rational 137.143°', set: { angle: 137.143 } }, { label: 'Star 144°', set: { angle: 144 } }]),
        gR('angle', 'Divergence angle (°)', 137.508, 90, 180, 0.001), gR('count', 'Seeds', 400, 20, 2000, 1),
        gS('surface', 'Surface', 'disc', [['disc', 'Flat disc (sunflower)'], ['cone', 'Cone (pine cone, seen from the side)'], ['sphere', 'Sphere (seen at an angle)']]),
        gR('tilt', 'Tilt of the view (°)', 35, 0, 90, 1, { on: P => P.surface !== 'disc' }), gR('size', 'Seed size (%)', 60, 10, 100, 1),
        gB('arms', 'Coloured spiral arms', false, { on: P => P.surface === 'disc' })
      ],
      steps: stagesStd(['Frame', 'Draw the frame.'], ['Angle', 'Show the divergence angle between seed 1 and seed 2.'], ['First seeds', 'Place the first seeds, each turned by the angle from the last.'], ['All seeds', 'Place every seed: spiral families appear.'], ['Ink', 'Ink the seeds.']),
      summary: P => `${P.count} seeds at ${P.angle}° on a ${P.surface}`,
      draw(h, P, st) {
        const R = h.R * 0.95, a = P.angle * DEG, n = st === 2 ? Math.ceil(P.count / 10) : P.count, tilt = P.tilt * DEG, pts = [];
        // the cone: its tip at z = 1, its rim (radius 1) at z = −0.6, turned by the tilt, then centred and sized to fill the circle
        let coneY = 0, coneK = 1;
        if (P.surface === 'cone') {
          const rim = [[0, -Math.sin(tilt)]]; for (let i = 0; i < 72; i++) rim.push([Math.cos(i * TAU / 72), Math.sin(i * TAU / 72) * Math.cos(tilt) + 0.6 * Math.sin(tilt)]);
          coneY = (Math.min(...rim.map(p => p[1])) + Math.max(...rim.map(p => p[1]))) / 2;
          coneK = 0.95 / Math.max(...rim.map(p => Math.hypot(p[0], p[1] - coneY)));
        }
        for (let i = 0; i < n; i++) {
          if (P.surface === 'disc') { const r = R * Math.sqrt((i + 0.5) / P.count); pts.push([r * Math.cos(i * a), r * Math.sin(i * a), 1]); }
          else if (P.surface === 'sphere') { const z = 1 - 2 * (i + 0.5) / P.count, rr = Math.sqrt(1 - z * z), x = rr * Math.cos(i * a), y = rr * Math.sin(i * a); const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt); if (z2 > -0.05) pts.push([R * x, R * y2, z2]); }
          else { const tt = (i + 0.5) / P.count, rr = tt, x = rr * Math.cos(i * a), y = rr * Math.sin(i * a), z = 1 - tt * 1.6; const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt); if (1.6 * Math.sin(i * a) * Math.sin(tilt) + Math.cos(tilt) > -0.05) pts.push([R * x * coneK, R * (y2 - coneY) * coneK, z2]); }
        }
        h.frame(R);
        if (st >= 1 && st <= 3) { h.guide(0.6, []).line(0, 0, R * 0.6, 0).line(0, 0, R * 0.6 * Math.cos(a), R * 0.6 * Math.sin(a)); h.text(`${P.angle}°`, R * 0.25 * Math.cos(a / 2), R * 0.25 * Math.sin(a / 2), 2.6, '#7a6a4a'); }
        // the two families of spirals: every seed joined to its two nearest neighbours' places in the order
        let fam = [];
        if (P.arms && P.surface === 'disc' && st >= 3) {
          fam = memo('phyllo', `${n}|${P.angle}`, () => {
            const tally = {}, q = pts.map(p => [p[0], p[1]]);
            for (let i = Math.floor(n * 0.6); i < n; i++) { const ds = []; for (let d = 1; d <= Math.min(240, i); d++) ds.push([Math.hypot(q[i][0] - q[i - d][0], q[i][1] - q[i - d][1]), d]); ds.sort((u, v) => u[0] - v[0]); ds.slice(0, 2).forEach(([, d]) => { tally[d] = (tally[d] || 0) + 1; }); }
            return Object.entries(tally).sort((u, v) => v[1] - u[1]).slice(0, 2).map(e => +e[0]).sort((u, v) => u - v);
          });
          fam.forEach((d, k) => { h.colour(k ? '#a8322b' : '#1f5f8b', 1, 0.75); const segs = []; for (let i = d; i < n; i++) segs.push([pts[i][0], pts[i][1], pts[i - d][0], pts[i - d][1]]); h.lines(segs); });
        }
        if (st >= 2) { const base = (P.size / 100) * R * Math.sqrt(1 / P.count) * 1.1; pts.sort((p, q) => p[2] - q[2]); pts.forEach(p => { const r = base * (P.surface === 'disc' ? 1 : 0.6 + 0.4 * Math.max(0, p[2])); if (st >= 4) h.fillCircle(p[0], p[1], r, state.inkColor, 0.85); else { h.thin(0.7).circle(p[0], p[1], r); } }); }
        if (fam.length === 2) return `Spiral arms: ${fam[0]} and ${fam[1]}.`;
        return Math.abs(P.angle - 137.508) < 0.01 ? 'Golden angle: spiral counts are consecutive Fibonacci numbers.' : '';
      }
    });

    /* ---------------- Lissajous table and 3-D Lissajous ---------------- */
    defGen({
      id: 'lissajous-table', group: LAB, name: 'Lissajous Table', subtitle: 'Every frequency pair a : b in one grid',
      blurb: 'Row a, column b: the curve x = sin(a t + δ), y = sin(b t). Musical intervals sit on simple ratios: 1:2 octave, 2:3 fifth, 3:4 fourth.',
      params: [gR('size', 'Frequencies 1 to', 6, 2, 10, 1), gR('phase', 'Phase δ (°)', 90, 0, 180, 1), gB('labels', 'Label rows and columns', true), gB('reduce', 'Grey out repeats (a:b not in lowest terms)', true)],
      steps: stagesStd(['Grid', 'Draw the grid of cells.'], ['Labels', 'Number the rows (a) and columns (b).'], ['Diagonal', 'Fill the diagonal: equal frequencies give lines or ellipses.'], ['All cells', 'Fill every cell.'], ['Ink', 'Ink.']),
      summary: P => `${P.size} × ${P.size}, δ ${P.phase}°`,
      draw(h, P, st) {
        const n = P.size, H = h.R * 0.95, lab = P.labels ? 7 : 0, cell = (2 * H - lab) / n, x0 = -H + lab, y0 = -H + lab, ph = P.phase * DEG;
        h.guide(0.5, []); for (let i = 0; i <= n; i++) { h.line(x0 + i * cell, y0, x0 + i * cell, y0 + n * cell).line(x0, y0 + i * cell, x0 + n * cell, y0 + i * cell); }
        if (P.labels && st >= 1) for (let i = 0; i < n; i++) { h.text(i + 1, x0 + (i + 0.5) * cell, -H + 3, 3, '#3b2f20'); h.text(i + 1, -H + 3, y0 + (i + 0.5) * cell, 3, '#3b2f20'); }
        for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) {
          if (st < 2 || (st === 2 && a !== b)) continue;
          const cx = x0 + (b - 0.5) * cell, cy = y0 + (a - 0.5) * cell, r = cell * 0.4, pts = [];
          for (let i = 0; i <= 600; i++) { const t = i / 600 * TAU; pts.push([cx + r * Math.sin(a * t + ph), cy + r * Math.sin(b * t)]); }
          if (P.reduce && gcdI(a, b) > 1) h.thin(0.3); else if (st >= 4) h.ink(0.8); else h.thin(0.75);
          h.poly(pts, true);
        }
        return '';
      }
    });
    defGen({
      id: 'lissajous-3d', group: LAB, name: '3-D Lissajous & Lissajous Knots', subtitle: 'A third frequency in depth, turned in space',
      blurb: 'Add z = sin(c t + δz) and turn the curve in space. When a, b and c share no factor and the phases are chosen well, the curve never meets itself: a Lissajous knot, drawn here with over and under.',
      params: [
        gP('Knots', [{ label: '3, 2, 7 knot', set: { a: 3, b: 2, cz: 7, px: 0.7, pz: 0 } }, { label: '3, 2, 5 knot', set: { a: 3, b: 2, cz: 5, px: 1.5, pz: 0.2 } }, { label: '2, 3, 5 knot', set: { a: 2, b: 3, cz: 5, px: 0.2, pz: 0.7 } }]),
        gR('a', 'Frequency x (a)', 3, 1, 9, 1), gR('b', 'Frequency y (b)', 2, 1, 9, 1), gR('cz', 'Frequency z (c)', 7, 1, 13, 1),
        gR('px', 'Phase x (radians)', 0.7, 0, 6.28, 0.01), gR('pz', 'Phase z (radians)', 0, 0, 6.28, 0.01),
        gR('yaw', 'Turn round the vertical (°)', 0, 0, 360, 1), gR('pitch', 'Tilt (°)', 0, -90, 90, 1),
        gB('knot', 'Draw over and under', true), gB('play', 'Animate the turn', false)
      ],
      steps: stagesStd(['Frame', 'Draw the frame.'], ['Box', 'Draw the cube the curve lives in.'], ['Start', 'Trace the first part.'], ['Whole curve', 'Trace the closed curve.'], ['Ink', 'Ink with over and under.']),
      summary: P => `${P.a}:${P.b}:${P.cz}`,
      animate: P => !!P.play,
      draw(h, P, st) {
        const R = h.R * 0.62, yaw = (P.yaw + (P.play ? h.t * 20 : 0)) * DEG, pit = P.pitch * DEG;
        const proj = (x, y, z) => { const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = -x * Math.sin(yaw) + z * Math.cos(yaw); const y2 = y * Math.cos(pit) - z1 * Math.sin(pit), z2 = y * Math.sin(pit) + z1 * Math.cos(pit); return [x1 * R, y2 * R, z2]; };
        const pts = []; for (let i = 0; i < 1600; i++) { const t = i / 1600 * TAU; pts.push(proj(Math.cos(P.a * t + P.px), Math.cos(P.b * t), Math.cos(P.cz * t + P.pz))); }
        h.frame(h.R * 0.95);
        if (st >= 1 && st <= 3) { const cube = []; [-1, 1].forEach(x => [-1, 1].forEach(y => [-1, 1].forEach(z => cube.push(proj(x, y, z))))); h.guide(0.45, [3, 3]); [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]].forEach(([i, j]) => h.line(cube[i][0], cube[i][1], cube[j][0], cube[j][1])); }
        if (st === 2) h.thin(0.85).poly(pts.slice(0, 400).map(p => [p[0], p[1]]));
        if (st === 3) h.thin(0.75).poly(pts.map(p => [p[0], p[1]]), true);
        if (st >= 4) { if (P.knot) { const D = knotDiagram([pts], 1.4); h.ink(1.2); D.lines.forEach(l => h.poly(l)); } else h.ink(1.2).poly(pts.map(p => [p[0], p[1]]), true); }
        return gcdI(gcdI(P.a, P.b), P.cz) > 1 ? 'The frequencies share a factor: the curve retraces itself.' : '';
      }
    });
