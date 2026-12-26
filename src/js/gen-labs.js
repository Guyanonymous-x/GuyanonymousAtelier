    /**
     * ============================================================================
     * V4 HARMONIC & PARAMETRIC LABS (built on gen-ext.js)
     * ============================================================================
     */
    const LAB = 'Harmonic & parametric labs';
    const gcdI = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a || 1; };
    const stagesStd = (a, b, c, d, e) => [a, b, c, d, e];
    // V11, for the labs and the pattern generators: the frame as a setting, line colours in turn, a twist that grows outwards
    const gFrame = () => gB('frame', 'Frame', true, { adv: true, tip: 'Keeps the faint line round the finished drawing.' });
    const GEN_COLS = ['#1f4e8c', '#9c2f1e', '#2f6b3a', '#7a4fa0', '#b5651d', '#1d7a7a'];
    const gxTwist = (pts, R, deg) => (deg ? pts.map(p => { const a = deg * DEG * Math.hypot(p[0], p[1]) / R, ca = Math.cos(a), sa = Math.sin(a); return [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]; }) : pts);
    // a long line in pieces, the colour going from blue through green to red
    // blue to red as #rrggbb: the SVG and PDF files only know that form
    const gxHue = deg => '#' + [0, 8, 4].map(n => { const k = (n + deg / 30) % 12, v = 0.38 - 0.228 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(v * 255).toString(16).padStart(2, '0'); }).join('');
    function gxRainbow(h, pts, w, parts) {
      const n = pts.length - 1, m = Math.min(parts || 48, n);
      for (let i = 0; i < m; i++) h.colour(gxHue(220 - 220 * i / Math.max(1, m - 1)), w).poly(pts.slice(Math.floor(i * n / m), Math.floor((i + 1) * n / m) + 1));
    }
    // fills an n × n grid over [-H, H]², row by row: col(x, y) is the colour of a cell, or null
    function gxShade(h, H, n, col) {
      const c = h.c, d = 2 * H / n; c.save(); c.globalAlpha = 1;
      for (let j = 0; j < n; j++) { let a = 0, k = null; for (let i = 0; i <= n; i++) { const q = i < n ? col(-H + (i + 0.5) * d, -H + (j + 0.5) * d) : null; if (q !== k) { if (k) { c.fillStyle = k; c.fillRect((-H + a * d) * h.s, (-H + j * d) * h.s, (i - a) * d * h.s + 0.4, d * h.s + 0.4); } a = i; k = q; } } }
      c.restore();
    }

    // The values of f on that grid, to draw several levels without working them out again
    const gxGrid = (f, H, n, mask) => { const d = 2 * H / n; return Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const x = -H + i * d, y = -H + j * d; return mask && !mask(x, y) ? NaN : f(x, y); })); };
    // Marching squares: segments where f(x, y) = level, on a res × res grid over [-H, H]²; f may also be the values from gxGrid
    function gxContour(f, H, res, level, mask) {
      const n = res, d = 2 * H / n, v = [];
      if (Array.isArray(f)) f.forEach(row => v.push(row.map(q => q - level)));
      else for (let i = 0; i <= n; i++) { const row = []; for (let j = 0; j <= n; j++) { const x = -H + i * d, y = -H + j * d; row.push(mask && !mask(x, y) ? NaN : f(x, y) - level); } v.push(row); }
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
      if (st >= 4) { if (opts.fill) h.fillPoly(pts, h.fill(opts.tone || 0), opts.tint == null ? 0.35 : opts.tint); h.ink(opts.w || 1.3).poly(pts, opts.closed); }
    }

    /* ---------------- Harmonograph ---------------- */
    const INTERVALS = [['1:1', 'Unison 1:1', 1, 1], ['1:2', 'Octave 1:2', 1, 2], ['2:3', 'Fifth 2:3', 2, 3], ['3:4', 'Fourth 3:4', 3, 4], ['4:5', 'Major third 4:5', 4, 5], ['5:6', 'Minor third 5:6', 5, 6], ['3:5', 'Major sixth 3:5', 3, 5], ['5:8', 'Minor sixth 5:8', 5, 8], ['8:9', 'Whole tone 8:9', 8, 9]];
    defGen({
      id: 'harmonograph', group: LAB, name: 'Harmonograph', subtitle: 'Two to four damped pendulums, lateral or rotary',
      blurb: 'A harmonograph is a pen moved by swinging pendulums. Each one swings at its own frequency and slowly dies away, so the figure spirals inwards. Whole-number ratios (musical intervals) give the clearest figures; a small detune makes them turn.',
      params: [
        gS('kind', 'Machine', 'lateral', [['lateral', 'Lateral (pendulums move the pen side to side and up and down)'], ['rotary', 'Rotary (the table also swings in a circle)']], { tip: 'Lateral pendulums swing in straight lines. With rotary the table swings in a circle as well, which adds loops.' }),
        gS('count', 'Pendulums', 2, [[2, 'Two'], [3, 'Three'], [4, 'Four']], { tip: 'A third or fourth pendulum adds its own swing to the movement, so the figure gets more tangled.' }),
        gP('Musical interval (x : y)', INTERVALS.map(([k, label, a, b]) => ({ label, set: { fx: a, fy: b } })), { tip: 'Sets both frequencies to a ratio known from music. Small numbers give simple figures.' }),
        gR('fx', 'Frequency x', 2, 1, 12, 1, { tip: 'How often the pen swings from side to side, compared with the up and down swing.' }),
        gR('fy', 'Frequency y', 3, 1, 12, 1, { tip: 'How often the pen swings up and down, compared with the side to side swing.' }),
        gR('phase', 'Phase between x and y (°)', 90, 0, 360, 1, { tip: 'How far one swing is ahead of the other. It opens, closes and tilts the figure.' }),
        gR('damp', 'Damping (how fast it dies away)', 0.012, 0, 0.08, 0.001, { tip: 'At 0 the swing never gets smaller. Higher makes the line spiral inwards sooner.' }),
        gB('play', 'Animate: draw it as it swings', false, { tip: 'Draws the line on the screen bit by bit, again and again.' }),
        gR('detune', 'Detune (makes the figure turn)', 0.006, 0, 0.05, 0.001, { adv: true, tip: 'Puts the swings a little out of step, so that each round lands beside the last one. At 0 the lines stay together.' }),
        gR('dur', 'Drawing time (swings)', 60, 5, 250, 1, { adv: true, tip: 'How long the pen stays on the paper. More swings give more lines.' }),
        gR('f3', 'Third pendulum frequency', 3, 1, 12, 1, { adv: true, on: P => P.count >= 3, tip: 'How often the third pendulum swings. It is added to the side to side swing.' }),
        gR('a3', 'Third pendulum size (%)', 35, 0, 100, 1, { adv: true, on: P => P.count >= 3, tip: 'How strongly the third pendulum moves the pen. At 0 it does nothing.' }),
        gR('p3', 'Third pendulum: later start (°)', 0, -180, 180, 1, { adv: true, on: P => P.count >= 3, tip: 'Lets the third pendulum start at another point of its swing, which changes the shape of the figure.' }),
        gR('f4', 'Fourth pendulum frequency', 2, 1, 12, 1, { adv: true, on: P => P.count >= 4, tip: 'How often the fourth pendulum swings. It is added to the up and down swing.' }),
        gR('a4', 'Fourth pendulum size (%)', 35, 0, 100, 1, { adv: true, on: P => P.count >= 4, tip: 'How strongly the fourth pendulum moves the pen. At 0 it does nothing.' }),
        gR('p4', 'Fourth pendulum: later start (°)', 0, -180, 180, 1, { adv: true, on: P => P.count >= 4, tip: 'Lets the fourth pendulum start at another point of its swing, which changes the shape of the figure.' }),
        gR('fr', 'Table frequency (rotary)', 1, 1, 12, 1, { adv: true, on: P => P.kind === 'rotary', tip: 'How often the table goes round. Higher adds more loops.' }),
        gR('ar', 'Table swing (%)', 40, 0, 100, 1, { adv: true, on: P => P.kind === 'rotary', tip: 'How wide the circle of the table is. At 0 the table stands still.' }),
        gR('high', 'Height (%)', 100, 10, 100, 1, { adv: true, tip: 'How far the figure swings up and down. Lower makes it flatter.' }),
        gR('dx', 'Fading of the side to side swing (×)', 1, 0, 4, 0.1, { adv: true, on: P => P.damp > 0, tip: 'Above 1 the side to side swing dies away faster and the figure ends narrow. Below 1 it ends flat.' }),
        gFrame()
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
          const e = Math.exp(-damp * t), ex = P.dx === 1 ? e : Math.exp(-damp * P.dx * t);
          let x = Math.sin(P.fx * (1 + P.detune) * t + ph) + a3 * Math.sin(P.f3 * t + 0.7 + P.p3 * DEG);
          let y = Math.sin(P.fy * t) + a4 * Math.sin(P.f4 * (1 - P.detune) * t + 1.3 + P.p4 * DEG);
          x += ar * Math.cos(P.fr * t); y += ar * Math.sin(P.fr * t);
          return [R * x * ex / norm, R * y * e / norm * (P.high / 100)];
        };
        const pts = []; const step = Math.max(dt, T / 24000);
        for (let t = 0; t <= shown; t += step) pts.push(at(t, d));
        if (P.frame || st < 4) h.square(R).guide(0.35, [2, 3]).line(-R, 0, R, 0).line(0, -R, 0, R);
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
        gS('style', 'Style', 'spiro', [['spiro', 'Spirograph rosette (gear in or on a ring)'], ['band', 'Guilloché band (waves round a ring)']], { tip: 'A rosette drawn by a rolling gear, or a ring filled with many wavy lines.' }),
        gS('side', 'Gear rolls', 'in', [['in', 'Inside the ring (hypotrochoid)'], ['out', 'Outside the ring (epitrochoid)']], { on: P => P.style === 'spiro', tip: 'Whether the gear rolls inside the ring or round the outside of it. The points of the figure turn the other way.' }),
        gR('ring', 'Ring teeth', 96, 20, 160, 1, { on: P => P.style === 'spiro', tip: 'The size of the fixed ring. Together with the gear it decides how many points the figure has.' }),
        gR('gear', 'Gear teeth', 52, 8, 150, 1, { on: P => P.style === 'spiro', tip: 'The size of the rolling gear. When no number divides both gear and ring, the figure gets the most lines.' }),
        gR('hole', 'Pen hole (% of the gear radius)', 80, 0, 160, 1, { on: P => P.style === 'spiro', tip: 'How far the pen is from the middle of the gear. Small gives soft waves, above 100 gives loops.' }),
        gR('lines', 'Band lines', 18, 2, 80, 1, { on: P => P.style === 'band', tip: 'How many wavy lines fill the band. More lines make a finer net.' }),
        gR('lobes', 'Band lobes', 7, 1, 60, 1, { on: P => P.style === 'band', tip: 'How many times each line swings out and in on its way round.' }),
        gR('layers', 'Layers', 1, 1, 36, 1, { tip: 'Draws the figure several times, each time turned a little.' }),
        gB('colours', 'A colour for each layer', false, { adv: true, on: P => P.layers > 1, tip: 'Gives the layers different colours in turn, so that you can tell them apart.' }),
        gR('turn', 'Turn between layers (°, 0 = spread evenly)', 0, 0, 90, 0.5, { adv: true, on: P => P.layers > 1, tip: 'Turns each layer by this angle from the one before. At 0 the layers are spread evenly.' }),
        gR('shrink', 'Each layer smaller by (%)', 0, 0, 15, 0.5, { adv: true, on: P => P.layers > 1, tip: 'Makes every layer a little smaller than the one before, so that they nest.' }),
        gR('waves', 'Waves round the ring', 24, 0, 120, 1, { adv: true, on: P => P.amp > 0, tip: 'Adds small waves to the lines. This is how many there are in one round.' }),
        gR('amp', 'Wave depth (%)', 6, 0, 40, 0.5, { adv: true, on: P => P.waves > 0, tip: 'How high the small waves are. At 0 the lines run smooth.' }),
        gR('inner', 'Band inner radius (%)', 55, 10, 95, 1, { adv: true, on: P => P.style === 'band', tip: 'How large the empty circle inside the band is. Higher makes the band narrower.' }),
        gR('spread', 'Spread of the lines (%)', 100, 5, 100, 1, { adv: true, on: P => P.style === 'band', tip: 'At 100 the lines are spread over the whole band. Lower gathers them into one wavy ribbon.' }),
        gR('ripple', 'Second wave in the lines (%)', 0, 0, 80, 1, { adv: true, on: P => P.style === 'band', tip: 'Mixes in a wave three times as fast, which gives every lobe extra bumps.' }),
        gR('hollow', 'Empty centre (%)', 0, 0, 80, 1, { adv: true, on: P => P.style === 'spiro', tip: 'Pushes the lines outwards and leaves a round hole in the middle.' }),
        gR('oval', 'Height of each layer (%)', 100, 20, 100, 1, { adv: true, tip: 'Below 100 each layer is flattened to an oval. Several turned ovals make a new rosette.' }),
        gR('swirl', 'Twist (°)', 0, -180, 180, 1, { adv: true, tip: 'Turns the outside further than the middle, so that the lines swirl.' }),
        gFrame()
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Ring and gear', 'Show the fixed ring and the rolling gear with its pen hole (band mode: the inner and outer radius of the band).'], ['One layer', 'Trace a single layer until the pen returns to its start.'], ['All layers', 'Turn the drawing a little and trace again for every layer.'], ['Ink', 'Ink the finished rosette.']),
      summary: P => P.style === 'band' ? `band, ${P.lines} lines × ${P.lobes} lobes` : `${P.side === 'in' ? 'hypo' : 'epi'}trochoid ${P.ring}/${P.gear}, pen ${P.hole}%, ${P.layers} layer${P.layers > 1 ? 's' : ''}`,
      draw(h, P, st) {
        const R = h.R * 0.95, layers = [];
        const wave = (x, y) => { if (!P.waves || !P.amp) return [x, y]; const r = Math.hypot(x, y), a = Math.atan2(y, x), k = 1 + P.amp / 100 * Math.sin(P.waves * a); return [r * k * Math.cos(a), r * k * Math.sin(a)]; };
        let base = [], info = '';
        const hol = P.style === 'spiro' ? P.hollow / 100 : 0, oval = P.oval / 100;
        const bent = pl => { let q = pl; if (hol) q = q.map(p => { const r = Math.hypot(p[0], p[1]) || 1e-9, k = (hol * R + (1 - hol) * r) / r; return [p[0] * k, p[1] * k]; }); if (oval !== 1) q = q.map(p => [p[0], p[1] * oval]); return gxTwist(q, R, P.swirl); };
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
          for (let j = 0; j < P.lines; j++) { const pl = []; for (let i = 0; i <= 1440; i++) { const a = i / 1440 * TAU, at = P.lobes * a + j * TAU / P.lines * (P.spread / 100), rr = r0 + (R - r0) * (0.5 + 0.5 * (P.ripple ? (1 - P.ripple / 100) * Math.sin(at) + P.ripple / 100 * Math.sin(3 * at) : Math.sin(at))); pl.push(wave(rr * Math.cos(a), rr * Math.sin(a))); } lines.push(pl); }
          base = lines; info = `${P.lines} phase-shifted waves of ${P.lobes} lobes between ${formatMMCM(r0)} and ${formatMMCM(R)}.`;
          if (st >= 1 && st <= 3) { h.guide(0.45, [4, 3]).circle(0, 0, r0).circle(0, 0, R); }
        }
        base = P.style === 'band' ? base.map(bent) : bent(base);
        const turn = P.turn > 0 ? P.turn * DEG : TAU / P.layers / (P.style === 'band' ? 1 : Math.max(1, P.ring / gcdI(P.ring, P.gear)));
        for (let L = 0; L < P.layers; L++) {
          const a = L * turn, k = Math.pow(1 - P.shrink / 100, L), ca = Math.cos(a) * k, sa = Math.sin(a) * k;
          const rot = pl => pl.map(p => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]);
          layers.push(P.style === 'band' ? base.map(rot) : [rot(base)]);
        }
        if (P.frame || st < 4) h.frame(R);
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
        gP('Shapes', [{ label: 'Star', set: { m: 5, n1: 2, n2: 7, n3: 7 } }, { label: 'Spiky starfish', set: { m: 5, n1: 0.3, n2: 0.3, n3: 0.3 } }, { label: 'Flower', set: { m: 6, n1: 1, n2: 7, n3: 8 } }, { label: 'Square', set: { m: 4, n1: 100, n2: 100, n3: 100 } }, { label: 'Triangle', set: { m: 3, n1: 4.5, n2: 10, n3: 10 } }, { label: 'Circle', set: { m: 0, n1: 1, n2: 1, n3: 1 } }, { label: 'Shell', set: { m: 1, n1: 0.5, n2: 0.5, n3: 0.5, turns: 1 } }], { tip: 'Fills in the numbers for a known shape. Change them afterwards to see what they do.' }),
        gR('m', 'm (symmetry)', 5, 0, 40, 0.5, { tip: 'How many points or petals the shape has. At 0 it is a circle.' }),
        gR('n1', 'n1 (puffiness)', 2, 0.05, 100, 0.05, { tip: 'Low pulls the sides in and gives spikes, high fills the shape out.' }),
        gR('n2', 'n2', 7, 0.05, 100, 0.05, { tip: 'Bends every second side of the shape. Keep n2 and n3 the same for an even shape.' }),
        gR('n3', 'n3', 7, 0.05, 100, 0.05, { tip: 'Bends the other sides. When it differs from n2, two kinds of sides take turns.' }),
        gR('copies', 'Nested copies', 1, 1, 30, 1, { tip: 'Draws the shape again inside itself, each time smaller.' }),
        gR('scaleStep', 'Each copy smaller by (%)', 8, 0, 30, 0.5, { adv: true, on: P => P.copies > 1, tip: 'How much smaller every copy is than the one before.' }),
        gR('rotStep', 'Each copy turned by (°)', 0, -45, 45, 0.5, { adv: true, on: P => P.copies > 1, tip: 'Turns each copy a little further, so that the nested shapes swirl.' }),
        gR('a', 'a', 1, 0.2, 3, 0.01, { adv: true, tip: 'Pushes every second side of the shape in or out.' }),
        gR('b', 'b', 1, 0.2, 3, 0.01, { adv: true, tip: 'Pushes the other sides in or out. When a and b are the same, all sides are alike.' }),
        gR('turns', 'Turns (for fractional m)', 1, 1, 12, 1, { adv: true, on: P => P.m % 2 !== 0, tip: 'How many times the line goes round. When m is not a whole number, more turns close the shape.' }),
        gR('rip', 'Ripples round the shape', 0, 0, 60, 1, { adv: true, tip: 'Adds this many small waves to the outline. At 0 the outline stays smooth.' }),
        gR('ripA', 'Depth of the ripples (%)', 10, 1, 50, 1, { adv: true, on: P => P.rip > 0, tip: 'How deep the small waves in the outline are.' }),
        gR('swirl', 'Twist (°)', 0, -180, 180, 1, { adv: true, tip: 'Turns the outside further than the middle, so that the points bend to one side.' }),
        gR('tint', 'Strength of the colours (%)', 30, 0, 100, 1, { adv: true, tip: 'How strong the colour inside the shapes is. At 0 there are only lines.' }),
        gFrame()
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Sectors', 'Divide the circle into m equal sectors: one point of the shape falls in each.'], ['First copy', 'Trace r(φ) once round.'], ['Nested copies', 'Repeat it smaller and turned for each copy.'], ['Ink', 'Ink and colour the shape.']),
      summary: P => `m ${P.m}, n1 ${P.n1}, n2 ${P.n2}, n3 ${P.n3}${P.copies > 1 ? `, ${P.copies} copies` : ''}`,
      draw(h, P, st) {
        const R = h.R * 0.95, N = 1800 * P.turns, raw = [];
        for (let i = 0; i <= N; i++) {
          const f = i / N * TAU * P.turns, t1 = Math.pow(Math.abs(Math.cos(P.m * f / 4) / P.a), P.n2), t2 = Math.pow(Math.abs(Math.sin(P.m * f / 4) / P.b), P.n3);
          let r = Math.pow(t1 + t2, -1 / P.n1); if (!Number.isFinite(r)) r = 0;
          if (P.rip) r *= 1 + P.ripA / 100 * Math.sin(P.rip * f);
          raw.push([r * Math.cos(f), r * Math.sin(f)]);
        }
        const ext = Math.max(1e-9, ...raw.map(p => Math.hypot(p[0], p[1])));
        const one = gxTwist(raw.map(p => [p[0] / ext * R, p[1] / ext * R]), R, P.swirl);
        const copies = [];
        for (let k = 0; k < P.copies; k++) { const sc = Math.pow(1 - P.scaleStep / 100, k), a = k * P.rotStep * DEG, c = Math.cos(a) * sc, s = Math.sin(a) * sc; copies.push(one.map(p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c])); }
        if (P.frame || st < 4) h.frame(R);
        if (st >= 1 && st <= 3 && P.m >= 1) { h.guide(0.35, [2, 3]); for (let i = 0; i < Math.round(P.m * P.turns) && i < 80; i++) { const a = i * TAU / P.m; h.line(0, 0, R * Math.cos(a), R * Math.sin(a)); } }
        if (st === 2) h.thin(0.85).poly(copies[0], true);
        if (st === 3) { h.thin(0.75); copies.forEach(c => h.poly(c, true)); }
        if (st >= 4) copies.forEach((c, k) => { if (P.tint) h.fillPoly(c, h.fill(k), P.tint / 100); h.ink(1.1).poly(c, true); });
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
        gS('mode', 'Drawing', 'dance', [['dance', 'Dance: lines between the two planets'], ['geo', 'Path of the outer planet seen from the inner one'], ['epi', 'Deferent and epicycle (choose your own)']], { tip: 'Lines from planet to planet, the path of one planet seen from the other, or a circle riding on a circle.' }),
        gS('p1', 'First planet', 'Venus', PL_OPTS, { on: P => P.mode !== 'epi', tip: 'One of the two planets. Its year and its distance from the Sun are used.' }),
        gS('p2', 'Second planet', 'Earth', PL_OPTS, { on: P => P.mode !== 'epi', tip: 'The other planet. Every pair makes its own figure.' }),
        gR('years', 'Years drawn', 8, 1, 120, 1, { on: P => P.mode !== 'epi', tip: 'How many Earth years are drawn. Slow outer planets need more years to finish a figure.' }),
        gR('every', 'A line every (days)', 4, 1, 60, 1, { on: P => P.mode === 'dance', tip: 'How many days pass between two lines. Fewer days give a denser figure.' }),
        gR('epiR', 'Epicycle radius (%)', 30, 1, 100, 1, { on: P => P.mode === 'epi', tip: 'The size of the small circle. Larger makes bigger loops.' }),
        gR('ratio', 'Epicycle turns per deferent turn', 7, -30, 30, 0.5, { on: P => P.mode === 'epi', tip: 'How often the small circle turns in one round of the large one. It sets the number of loops.' }),
        gR('defR', 'Deferent radius (%)', 70, 10, 100, 1, { adv: true, on: P => P.mode === 'epi', tip: 'The size of the large circle, compared with the small one.' }),
        gR('loops', 'Deferent turns drawn', 2, 1, 40, 1, { adv: true, on: P => P.mode === 'epi', tip: 'How many rounds of the large circle are drawn. It matters when the number of epicycle turns is not whole.' }),
        gR('epi2', 'Second epicycle radius (%)', 0, 0, 60, 1, { adv: true, on: P => P.mode === 'epi', tip: 'Puts a third circle on the small one, which adds little loops. At 0 it is left out.' }),
        gR('ratio2', 'Second epicycle turns', -13, -40, 40, 0.5, { adv: true, on: P => P.mode === 'epi' && P.epi2 > 0, tip: 'How often the third circle turns in one round of the large one.' }),
        gR('scale', 'Orbits true to scale (%)', 100, 10, 100, 1, { adv: true, on: P => P.mode !== 'epi', tip: 'At 100 the distances from the Sun are true. Lower makes the two orbits more alike, so that a small one stays visible.' }),
        gR('reach', 'Length of the lines (%)', 100, 5, 100, 1, { adv: true, on: P => P.mode === 'dance', tip: 'Draws only the part of each line that starts at the first planet, which opens up the figure.' }),
        gB('orbits', 'Keep the orbits', false, { adv: true, tip: 'Leaves the circles of the construction in the finished drawing.' }),
        gFrame()
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Orbits', 'Draw the two circular orbits to scale (or the deferent and epicycle).'], ['First years', 'Draw the first part: lines or path.'], ['All years', 'Carry on for the whole time chosen.'], ['Ink', 'Ink the figure.']),
      summary: P => P.mode === 'epi' ? `epicycle ${P.epiR}% on deferent ${P.defR}%, ratio ${P.ratio}` : `${P.p1}–${P.p2}, ${P.years} years`,
      draw(h, P, st) {
        const R = h.R * 0.95;
        if (P.mode === 'epi') {
          const sum = P.defR + P.epiR + P.epi2, D = R * P.defR / sum, E = R * P.epiR / sum, F = R * P.epi2 / sum, pts = [], N = F ? 8000 : 4000;
          for (let i = 0; i <= N; i++) { const t = i / N * TAU * P.loops; pts.push([D * Math.cos(t) + E * Math.cos(P.ratio * t) + F * Math.cos(P.ratio2 * t), D * Math.sin(t) + E * Math.sin(P.ratio * t) + F * Math.sin(P.ratio2 * t)]); }
          gxCurveStages(h, st, pts, { frameR: R, frame: P.frame || st < 4, construct: () => { if (st <= 3 || P.orbits) { h.guide(0.5, [4, 3]).circle(0, 0, D).circle(D, 0, E); if (F) h.circle(D + E, 0, F); } } });
          return `The planet rides a circle of ${formatMMCM(E)} whose centre goes round a circle of ${formatMMCM(D)}.`;
        }
        const [T1, d1] = PLANETS[P.p1], [T2, d2] = PLANETS[P.p2], a1 = Math.pow(d1, P.scale / 100), a2 = Math.pow(d2, P.scale / 100), k = R / Math.max(a1, a2), days = P.years * 365.256;
        const pos = (T, a, d) => [a * k * Math.cos(TAU * d / T), a * k * Math.sin(TAU * d / T)];
        if (P.frame || st < 4) h.frame(R);
        if (st >= 1 && (st <= 3 || P.orbits)) h.guide(0.55, [4, 3]).circle(0, 0, a1 * k).circle(0, 0, a2 * k);
        const part = st === 2 ? 0.2 : 1;
        if (P.mode === 'dance') {
          const segs = []; for (let d = 0; d <= days * part; d += P.every) { const p = pos(T1, a1, d), q = pos(T2, a2, d), L = P.reach / 100; segs.push(P.reach === 100 ? [p[0], p[1], q[0], q[1]] : [p[0], p[1], p[0] + (q[0] - p[0]) * L, p[1] + (q[1] - p[1]) * L]); }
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
        gR('N', 'Points round the circle', 200, 10, 720, 1, { tip: 'How many points lie round the circle. More points give more lines and a smoother curve.' }),
        gR('k', 'Multiplier k', 2, 0, 100, 0.01, { tip: 'Point n is joined to point k × n. This number decides which curve appears.' }),
        gP('Shapes', [{ label: 'Cardioid ×2', set: { k: 2 } }, { label: 'Nephroid ×3', set: { k: 3 } }, { label: '×4', set: { k: 4 } }, { label: '×21 (N 200)', set: { k: 21, N: 200 } }, { label: '×34', set: { k: 34 } }, { label: '×51 (N 200)', set: { k: 51, N: 200 } }], { tip: 'Multipliers that give a clear figure.' }),
        gB('colour', 'Colour each line by its length', true, { tip: 'Short lines are blue, long lines are red. Without it all lines have the colour of the ink.' }),
        gB('play', 'Animate k', false, { tip: 'Lets the multiplier grow slowly, so that one figure changes into the next.' }),
        gR('speed', 'Animation speed (k per second)', 0.15, 0.01, 2, 0.01, { adv: true, on: P => P.play, tip: 'How quickly the multiplier grows while the animation runs.' }),
        gB('labels', 'Number the points (up to 72)', false, { adv: true, on: P => P.N <= 72, tip: 'Writes the number beside every point. There is room for it up to 72 points.' }),
        gS('shape', 'Points placed on', 'circle', [['circle', 'Circle'], [3, 'Triangle'], [4, 'Square'], [5, 'Pentagon'], [6, 'Hexagon']], { adv: true, tip: 'The outline that carries the points. On a shape with corners the curves break up in new ways.' }),
        gR('rounds', 'Rounds (for a k that is not whole)', 1, 1, 10, 1, { adv: true, on: P => P.play || P.k % 1 !== 0, tip: 'Keeps counting past the last point. When k is not whole, more rounds add the missing lines.' }),
        gR('every', 'Draw one line in', 1, 1, 12, 1, { adv: true, tip: 'At 2 every second line is drawn, at 3 every third. The figure becomes lighter.' }),
        gB('frame', 'Outline', true, { adv: true, tip: 'Keeps the line that carries the points in the finished drawing.' })
      ],
      steps: stagesStd(['Circle', 'Draw the circle.'], ['Points', 'Mark N equal points, numbered 0 to N − 1.'], ['First lines', 'Join each point n to point k·n (mod N), starting from 0.'], ['All lines', 'Join every point: the envelope of the lines is the curve.'], ['Ink and colour', 'Ink the lines, coloured by length.']),
      summary: P => `N ${P.N}, ×${(P.k).toFixed(2)}`,
      animate: P => !!P.play,
      draw(h, P, st) {
        const R = h.R * 0.95, N = P.N, k = P.play ? P.k + h.t * P.speed : P.k, sides = +P.shape || 0;
        const corner = i => [R * Math.cos(i * TAU / sides - Math.PI / 2 - (sides === 4 ? Math.PI / 4 : 0)), R * Math.sin(i * TAU / sides - Math.PI / 2 - (sides === 4 ? Math.PI / 4 : 0))];
        const pt = !sides ? i => { const a = i / N * TAU - Math.PI; return [R * Math.cos(a), R * Math.sin(a)]; } : i => { const u = ((i / N) % 1) * sides, j = Math.floor(u), p = corner(j), q = corner(j + 1); return [p[0] + (q[0] - p[0]) * (u - j), p[1] + (q[1] - p[1]) * (u - j)]; };
        if (P.frame || st < 4) { h.guide(0.6, []); if (!sides) h.circle(0, 0, R); else h.poly(Array.from({ length: sides }, (_, i) => corner(i)), true); }
        if (st >= 1 && st <= 3) { const ds = []; for (let i = 0; i < N; i++) ds.push(pt(i)); h.dots(ds, Math.min(0.6, 60 / N), '#6b5a3a'); }
        if (P.labels && N <= 72 && st >= 1) for (let i = 0; i < N; i++) { const a = i / N * TAU - Math.PI; if (!sides) h.text(i, (R + 3.5) * Math.cos(a), (R + 3.5) * Math.sin(a), 2.2, '#7a6a4a'); else { const p = pt(i), r = Math.hypot(p[0], p[1]); h.text(i, p[0] * (1 + 3.5 / r), p[1] * (1 + 3.5 / r), 2.2, '#7a6a4a'); } }
        const lim = st === 2 ? Math.ceil(N / 4) : N * (P.play || k % 1 ? P.rounds : 1);
        if (st >= 2) {
          const groups = [[], [], [], []];
          for (let i = 0; i < lim; i += P.every) { const p = pt(i), q = pt(i * k), L = Math.hypot(p[0] - q[0], p[1] - q[1]) / (2 * R); groups[Math.min(3, Math.floor(L * 4))].push([p[0], p[1], q[0], q[1]]); }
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
        gS('shape', 'Shape', 'angle', [['angle', 'Angle (two arms: parabola)'], ['poly', 'Polygon (every corner)'], ['circle', 'Circle (chords)'], ['star', 'Star (arms from the centre)']], { tip: 'The outline the pins stand on.' }),
        gR('pins', 'Pins per side', 20, 4, 80, 1, { on: P => P.shape !== 'circle', tip: 'How many pins each side has. More pins give more threads and a smoother curve.' }),
        gR('angleDeg', 'Angle between the arms (°)', 90, 20, 160, 1, { on: P => P.shape === 'angle', tip: 'How far the two arms open. A small angle gives a deep, narrow curve.' }),
        gR('sides', 'Sides or arms', 5, 3, 12, 1, { on: P => P.shape === 'poly' || P.shape === 'star', tip: 'How many corners the polygon has, or how many arms the star has.' }),
        gR('skip', 'Circle: join pin n to pin n × this', 2, 1, 12, 1, { on: P => P.shape === 'circle', tip: 'The number each pin is multiplied by to find its partner. Higher gives a curve with more points.' }),
        gR('circlePins', 'Circle: pins', 72, 12, 240, 1, { on: P => P.shape === 'circle', tip: 'How many pins stand round the circle. More pins give more threads.' }),
        gB('showPins', 'Pins (for a pinning template)', true, { tip: 'Draws a dot where every pin goes.' }),
        gB('numbers', 'Number the pins', false, { adv: true, tip: 'Writes a number beside every pin, which helps when you thread it by hand.' }),
        gR('free', 'Pins left out at each corner', 0, 0, 20, 1, { adv: true, on: P => P.shape !== 'circle', tip: 'Starts the pins away from the corner, or from the middle of a star, so that an open space is left there.' }),
        gR('reach', 'Threaded part of each side (%)', 100, 20, 100, 1, { adv: true, on: P => P.shape === 'poly', tip: 'Uses only this part of the side from each corner. Lower leaves a large open middle.' }),
        gR('arm2', 'Every second arm: length (%)', 100, 20, 100, 1, { adv: true, on: P => P.shape === 'angle' || P.shape === 'star', tip: 'Makes one arm of the angle, or every second arm of the star, shorter than the others.' }),
        gR('shift', 'Circle × 1: join to the pin this many further on', 0, 0, 120, 1, { adv: true, on: P => P.shape === 'circle' && P.skip === 1, tip: 'With the multiplier at 1, every thread skips the same number of pins and a round hole stays open.' }),
        gB('colours', 'A colour for each corner', false, { adv: true, on: P => P.shape === 'poly' || P.shape === 'star', tip: 'Gives the threads of each corner their own colour.' }),
        gB('frame', 'Outline', true, { adv: true, tip: 'Keeps the faint line the pins stand on in the finished drawing.' })
      ],
      steps: stagesStd(['Frame', 'Draw the outline the pins go on.'], ['Pins', 'Mark the pins equally spaced along each side.'], ['First threads', 'Join pin 1 of one arm to the last pin of the next, pin 2 to the one before, and so on.'], ['All threads', 'Repeat at every corner.'], ['Ink', 'Ink the threads.']),
      summary: P => `${P.shape}, ${P.shape === 'circle' ? P.circlePins : P.pins} pins`,
      draw(h, P, st) {
        const R = h.R * 0.92, segs = [], pins = [], outline = [];
        const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const angle = (V, A, B) => { const n = P.pins, f = P.free; for (let i = 1; i <= n; i++) { const p = lerp(V, A, (i + f) / (n + f)), q = lerp(V, B, (n + 1 - i + f) / (n + f)); segs.push([p[0], p[1], q[0], q[1]]); pins.push(p, q); } outline.push([A, V, B]); };
        if (P.shape === 'angle') { const a = P.angleDeg * DEG / 2, L = Math.min(R / Math.sin(a), 1.9 * R / Math.max(0.05, Math.cos(a))), V = [0, L * Math.cos(a) / 2], L2 = L * (P.arm2 / 100); angle(V, [V[0] - L * Math.sin(a), V[1] - L * Math.cos(a)], [V[0] + L2 * Math.sin(a), V[1] - L2 * Math.cos(a)]); }
        else if (P.shape === 'poly') { const n = P.sides, C = i => [R * Math.cos(i * TAU / n - Math.PI / 2), R * Math.sin(i * TAU / n - Math.PI / 2)]; for (let i = 0; i < n; i++) angle(C(i), lerp(C(i), C(i - 1 + n), P.reach / 100), lerp(C(i), C(i + 1), P.reach / 100)); }
        else if (P.shape === 'star') { const n = P.sides, Ri = i => ((i % n) % 2 ? R * (P.arm2 / 100) : R), C = i => [Ri(i) * Math.cos(i * TAU / n - Math.PI / 2), Ri(i) * Math.sin(i * TAU / n - Math.PI / 2)]; for (let i = 0; i < n; i++) angle([0, 0], C(i), C(i + 1)); }
        else { const n = P.circlePins, C = i => [R * Math.cos(i * TAU / n - Math.PI / 2), R * Math.sin(i * TAU / n - Math.PI / 2)]; const on = P.skip === 1 ? P.shift : 0; for (let i = 0; i < n; i++) { pins.push(C(i)); const j = (i * P.skip + on) % n, q = C(j); if (i !== j) segs.push([C(i)[0], C(i)[1], q[0], q[1]]); } }
        if (P.frame || st < 4) { if (P.shape === 'circle') h.guide(0.6, [4, 3]).circle(0, 0, R); else { h.guide(0.6, [4, 3]); outline.forEach(o => h.poly(o)); } }
        const uniq = []; pins.forEach(p => { if (!uniq.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6)) uniq.push(p); });
        if (st >= 1 && P.showPins) h.dots(uniq, 0.55, '#3b2f20');
        if (P.numbers && st >= 1) uniq.forEach((p, i) => h.text(i + 1, p[0] * 1.05 + 1.2, p[1] * 1.05, 1.6, '#7a6a4a'));
        if (st === 2) h.thin(0.7).lines(segs.slice(0, Math.max(1, Math.floor(segs.length / (P.shape === 'circle' ? 4 : Math.max(2, outline.length))))));
        if (st === 3) h.thin(0.6).lines(segs);
        if (st >= 4) { if (P.colours && outline.length > 1) outline.forEach((o, i) => h.colour(GEN_COLS[i % GEN_COLS.length], 0.45).lines(segs.slice(i * P.pins, (i + 1) * P.pins))); else h.ink(0.45).lines(segs); }
        return `${segs.length} threads on ${uniq.length} pins.`;
      }
    });

    /* ---------------- Farris wheels ---------------- */
    defGen({
      id: 'farris-wheels', group: LAB, name: 'Farris Wheels (Mystery Curves)', subtitle: 'Three turning circles; the speeds set the symmetry',
      blurb: 'z(t) = r₁e^{i f₁ t} + r₂e^{i f₂ t} + r₃e^{i f₃ t}. If every speed leaves the same remainder when divided by m, the curve has m-fold turning symmetry.',
      params: [
        gP('Examples', [{ label: '5-fold (1, 6, −14)', set: { f1: 1, f2: 6, f3: -14, r1: 1, r2: 0.5, r3: 0.33 } }, { label: '4-fold (1, 5, −7)', set: { f1: 1, f2: 5, f3: -7, r1: 1, r2: 0.5, r3: 0.4 } }, { label: '3-fold (1, 7, −17)', set: { f1: 1, f2: 7, f3: -17, r1: 1, r2: 0.6, r3: 0.3 } }, { label: '7-fold (2, 9, −19)', set: { f1: 2, f2: 9, f3: -19, r1: 1, r2: 0.45, r3: 0.35 } }], { tip: 'Speeds and sizes that give a figure with 3, 4, 5 or 7 equal parts.' }),
        gR('f1', 'Speed 1', 1, -30, 30, 1, { tip: 'How often the first circle turns while the curve is drawn. A minus number turns it the other way.' }),
        gR('r1', 'Radius 1', 1, 0, 1, 0.01, { tip: 'The size of the first circle, compared with the others.' }),
        gR('f2', 'Speed 2', 6, -30, 30, 1, { tip: 'How often the second circle turns. The steps between the speeds set the number of equal parts.' }),
        gR('r2', 'Radius 2', 0.5, 0, 1, 0.01, { tip: 'The size of the second circle. Larger gives bigger loops.' }),
        gR('f3', 'Speed 3', -14, -30, 30, 1, { tip: 'How often the third circle turns. A high number adds many small loops.' }),
        gR('r3', 'Radius 3', 0.33, 0, 1, 0.01, { tip: 'The size of the third circle. At 0 its loops disappear.' }),
        gR('phase', 'Phase of circle 3 (°)', 90, 0, 360, 1, { adv: true, tip: 'Where the third circle starts. It changes the shape of the loops and can make them lean to one side.' }),
        gR('r4', 'Radius 4', 0, 0, 1, 0.01, { adv: true, tip: 'Adds a fourth circle on the third one. At 0 there is none.' }),
        gR('f4', 'Speed 4', 21, -40, 40, 1, { adv: true, on: P => P.r4 > 0, tip: 'How often the fourth circle turns. Keep the same step between the speeds and the equal parts stay.' }),
        gR('copies', 'Nested copies', 1, 1, 12, 1, { adv: true, tip: 'Draws the figure again inside itself, each time smaller.' }),
        gR('shrink', 'Each copy smaller by (%)', 15, 1, 40, 1, { adv: true, on: P => P.copies > 1, tip: 'How much smaller every copy is than the one before.' }),
        gR('tint', 'Strength of the colours (%)', 35, 0, 100, 1, { adv: true, tip: 'How strong the colour inside the figure is. At 0 there are only lines.' }),
        gFrame()
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Three circles', 'Show the three circles, each riding on the last.'], ['Start', 'Trace the first part of the curve.'], ['Whole curve', 'Trace one full turn.'], ['Ink', 'Ink and colour.']),
      summary: P => `speeds ${P.f1}, ${P.f2}, ${P.f3}`,
      draw(h, P, st) {
        const R = h.R * 0.95, s = P.r1 + P.r2 + P.r3 + P.r4 || 1, k = R / s, ph = P.phase * DEG, pts = [];
        for (let i = 0; i <= 3000; i++) { const t = i / 3000 * TAU; pts.push([k * (P.r1 * Math.cos(P.f1 * t) + P.r2 * Math.cos(P.f2 * t) + P.r3 * Math.cos(P.f3 * t + ph) + P.r4 * Math.cos(P.f4 * t)), k * (P.r1 * Math.sin(P.f1 * t) + P.r2 * Math.sin(P.f2 * t) + P.r3 * Math.sin(P.f3 * t + ph) + P.r4 * Math.sin(P.f4 * t))]); }
        const m = gcdI(gcdI(P.f2 - P.f1, P.f3 - P.f1), P.r4 ? P.f4 - P.f1 : 0) || 0;
        const look = { frameR: R, frame: P.frame || st < 4, closed: true, fill: P.tint > 0, tint: P.tint / 100, construct: () => { if (st <= 3) { h.guide(0.55, [3, 3]).circle(0, 0, P.r1 * k).circle(P.r1 * k, 0, P.r2 * k).circle((P.r1 + P.r2) * k, 0, P.r3 * k); if (P.r4) h.circle((P.r1 + P.r2 + P.r3) * k, 0, P.r4 * k); } } };
        gxCurveStages(h, st, pts, look);
        for (let j = 1; j < P.copies && st >= 3; j++) { const f = Math.pow(1 - P.shrink / 100, j); gxCurveStages(h, st, pts.map(p => [p[0] * f, p[1] * f]), Object.assign({}, look, { frame: false, construct: null, tone: j })); }
        return m > 1 ? `Speeds differ by multiples of ${m}: ${m}-fold symmetry.` : 'No common remainder: no turning symmetry.';
      }
    });

    /* ---------------- Spiral family ---------------- */
    function fresnelPts(n, L) { const pts = [[0, 0]]; let x = 0, y = 0; const ds = L / n; for (let i = 1; i <= n; i++) { const s = (i - 0.5) * ds; x += Math.cos(s * s) * ds; y += Math.sin(s * s) * ds; pts.push([x, y]); } return pts; }
    defGen({
      id: 'spirals', group: LAB, name: 'Spiral Family', subtitle: 'Archimedean, logarithmic, Fermat, hyperbolic, lituus and Euler spirals',
      blurb: 'Archimedes: equal steps between turns. Logarithmic: every turn grows by the same factor (the nautilus and golden spiral). Fermat: equal area between turns (the sunflower). Euler: the curve bends more the further you go (road and rail transitions).',
      params: [
        gS('kind', 'Spiral', 'log', [['arch', 'Archimedean r = aθ'], ['log', 'Logarithmic r = e^{bθ}'], ['fermat', 'Fermat r = √θ'], ['hyper', 'Hyperbolic r = 1/θ'], ['lituus', 'Lituus r = 1/√θ'], ['euler', 'Euler (clothoid)']], { tip: 'The rule for how the line moves away from the centre as it turns.' }),
        gR('turns', 'Turns', 4, 0.5, 20, 0.5, { tip: 'How many times the line goes round.' }),
        gR('growth', 'Growth per turn (log spiral, ×)', 1.618, 1.05, 4, 0.001, { on: P => P.kind === 'log', tip: 'How many times wider the spiral gets in one turn. Low keeps the turns close together.' }),
        gR('arms', 'Arms', 1, 1, 16, 1, { tip: 'How many equal spirals start from the centre.' }),
        gB('both', 'Both directions (counter-spirals)', false, { tip: 'Draws every arm a second time as its mirror image, so that the lines cross in a net.' }),
        gB('mirror', 'Fermat and Euler: draw both branches', true, { adv: true, on: P => P.kind === 'fermat' || P.kind === 'euler', tip: 'Draws the second half of the curve, which starts at the centre and runs the opposite way.' }),
        gR('power', 'Opening of the turns', 1, 0.3, 4, 0.05, { adv: true, on: P => P.kind === 'arch', tip: 'At 1 the turns are equally far apart. Higher makes the gaps grow towards the outside, lower makes them shrink.' }),
        gR('inner', 'Start of the line left out (%)', 0, 0, 90, 1, { adv: true, on: P => P.kind !== 'euler', tip: 'Leaves out the first part of the line. With most spirals that opens the centre.' }),
        gR('waves', 'Waves in each turn', 0, 0, 24, 1, { adv: true, on: P => P.kind !== 'euler', tip: 'Lets the line wave in and out this many times in every turn. At 0 it runs smooth.' }),
        gR('depth', 'Depth of the waves (%)', 6, 1, 30, 1, { adv: true, on: P => P.waves > 0 && P.kind !== 'euler', tip: 'How far the waves swing in and out.' }),
        gR('ribbon', 'Ribbon (°, 0 = one line)', 0, 0, 90, 1, { adv: true, tip: 'Draws a second line beside each arm, turned by this angle, and joins the ends. The arm becomes a ribbon.' }),
        gB('colours', 'Colour the ribbons', true, { adv: true, on: P => P.ribbon > 0, tip: 'Fills the ribbons with colour.' }),
        gFrame()
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['Polar grid', 'Draw rays every 30° and circles to measure the turns.'], ['First turn', 'Trace the first turn.'], ['All turns', 'Trace every turn and arm.'], ['Ink', 'Ink.']),
      summary: P => `${P.kind}, ${P.turns} turns${P.arms > 1 ? `, ${P.arms} arms` : ''}`,
      draw(h, P, st) {
        const R = h.R * 0.95, T = P.turns * TAU, N = Math.round(400 * P.turns) * (P.waves > 10 ? 2 : 1);
        let curves = [];
        if (P.kind === 'euler') { const one = fresnelPts(2000, Math.sqrt(T)); curves.push(one); if (P.mirror) curves.push(one.map(p => [-p[0], -p[1]])); }
        else {
          const rf = th => P.kind === 'arch' ? Math.pow(th, P.power) : P.kind === 'log' ? Math.exp(Math.log(P.growth) / TAU * th) : P.kind === 'fermat' ? Math.sqrt(th) : P.kind === 'hyper' ? 1 / th : 1 / Math.sqrt(th);
          const least = (P.kind === 'hyper' || P.kind === 'lituus') ? T / 40 : 0, t0 = least + (T - least) * P.inner / 100, one = [];
          for (let i = 0; i <= N; i++) { const th = t0 + (T - t0) * i / N; const r = P.waves ? rf(th) * (1 + P.depth / 100 * Math.sin(P.waves * th)) : rf(th); one.push([r * Math.cos(th), r * Math.sin(th)]); }
          curves.push(one); if (P.kind === 'fermat' && P.mirror) curves.push(one.map(p => [-p[0], -p[1]]));
        }
        const arms = []; curves.forEach(c => { for (let a = 0; a < P.arms; a++) { const an = a * TAU / P.arms, ca = Math.cos(an), sa = Math.sin(an); arms.push(c.map(p => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca])); if (P.both) arms.push(c.map(p => [p[0] * ca + p[1] * sa, p[0] * sa - p[1] * ca])); } });
        let fitted = h.fitAll(arms, P.kind === 'euler' ? R * 0.72 : R);
        if (P.kind !== 'euler') { const ext = Math.max(...arms.flat().map(p => Math.hypot(p[0], p[1]))) || 1; fitted = arms.map(l => l.map(p => [p[0] / ext * R, p[1] / ext * R])); }
        // ribbons: the same arm turned by the angle (the mirrored arms the other way), closed at both ends with an arc
        const turned = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
        const ribbons = P.ribbon ? fitted.map((l, i) => { const a = (P.both && i % 2 ? -1 : 1) * P.ribbon * DEG, k = Math.ceil(P.ribbon / 3), arc = (p, from, to) => Array.from({ length: k - 1 }, (_, j) => turned(p, from + (to - from) * (j + 1) / k)); return l.concat(arc(l[l.length - 1], 0, a), l.map(p => turned(p, a)).reverse(), arc(l[0], a, 0)); }) : null;
        if (P.frame || st < 4) h.frame(R);
        if (st >= 1 && st <= 3) { h.guide(0.3, [2, 3]); for (let i = 0; i < 12; i++) h.line(0, 0, R * Math.cos(i * TAU / 12), R * Math.sin(i * TAU / 12)); for (let i = 1; i <= 4; i++) h.circle(0, 0, R * i / 4); }
        if (st === 2) h.thin(0.85).poly(fitted[0].slice(0, Math.ceil(fitted[0].length / Math.max(1, P.turns))));
        if (st === 3) { h.thin(0.75); fitted.forEach(c => h.poly(c)); }
        if (st >= 4 && ribbons) { if (P.colours) ribbons.forEach((c, i) => h.fillPoly(c, h.fill(i), 0.45)); h.ink(1.1); ribbons.forEach(c => h.poly(c, true)); }
        else if (st >= 4) { h.ink(1.1); fitted.forEach(c => h.poly(c)); }
        return P.kind === 'log' ? `Each turn is ${P.growth}× wider than the last (the golden spiral of the plates grows ${(Math.pow(1.618034, 4)).toFixed(2)}× per turn).` : '';
      }
    });

    /* ---------------- Torus knots and Turk's head ---------------- */
    function knotDiagram(loops, gap) {
      // loops: closed lists of [x, y, z]; returns the lines ([x, y, z] too) broken where a strand passes under another, and the loop each belongs to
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
      const lines = [], own = [];
      loops.forEach((pts, L) => {
        // arc length along the loop; each cut opens a gap of ±gap measured along the curve
        const n = pts.length, cum = [0];
        for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
        const T = cum[n], holes = [];
        segs.forEach((sg, k) => { if (sg.L === L) cuts[k].forEach(c => holes.push(cum[sg.i] + c * (cum[sg.i + 1] - cum[sg.i]))); });
        const at = u => { u = ((u % T) + T) % T; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= u) lo = m; else hi = m; } const a = pts[lo], b = pts[(lo + 1) % n], f = (u - cum[lo]) / ((cum[lo + 1] - cum[lo]) || 1e-9); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
        const piece = (u0, u1) => {
          const out = [at(u0)], base = Math.floor(u0 / T) * T;
          for (let r = 0; r < 2; r++) { let i = 0, hi = n; while (i < hi) { const m = (i + hi) >> 1; if (base + r * T + cum[m] > u0) hi = m; else i = m + 1; } for (; i <= n; i++) { const u = base + r * T + cum[i]; if (u >= u1) break; if (u > u0) out.push(at(u)); } }
          out.push(at(u1)); return out;
        };
        if (!holes.length) { lines.push(pts.concat([pts[0]])); own.push(L); return; }
        holes.sort((u, v) => u - v);
        for (let j = 0; j < holes.length; j++) {
          const u0 = holes[j] + gap, u1 = holes[(j + 1) % holes.length] + (j + 1 === holes.length ? T : 0) - gap;
          if (u1 > u0) { lines.push(piece(u0, u1)); own.push(L); }
        }
      });
      return { lines, own, crossings: cuts.reduce((sum, c) => sum + c.length, 0) };
    }
    defGen({
      id: 'torus-knots', group: LAB, name: "Torus Knots & Turk's Heads", subtitle: 'A (p, q) knot wound round a ring, drawn over and under',
      blurb: 'The strand goes p times round the ring and q times through its hole. When p and q share no factor it is one closed knot; a Turk’s head is the same weave seen flat, with p bights and q leads.',
      params: [
        gR('p', 'Lobes: turns through the hole (p, the bights of a Turk’s head)', 3, 2, 20, 1, { tip: 'How many loops the knot has round its edge.' }),
        gR('q', 'Turns round the centre (q, the leads)', 2, 1, 15, 1, { tip: 'How many times the strand goes round before it closes. Higher makes a denser weave.' }),
        gR('tube', 'Ring thickness (%)', 55, 10, 90, 1, { tip: 'How wide the woven ring is. Higher makes the hole in the middle smaller.' }),
        gS('style', 'Drawing', 'knot', [['knot', 'Knot diagram (gaps at under-crossings)'], ['band', 'Band (double line)'], ['plain', 'Plain line (no over-under)']], { tip: 'Draws the strand as a line with gaps, as a band with two edges, or as a plain line.' }),
        gR('gapW', 'Gap at crossings (mm)', 1.6, 0.4, 5, 0.1, { adv: true, on: P => P.style !== 'plain', tip: 'How much of the lower strand is left out on each side of a crossing.' }),
        gB('flip', 'Swap over and under', false, { adv: true, on: P => P.style !== 'plain', tip: 'Every strand that went over a crossing now goes under it.' }),
        gR('point', 'Shape of the lobes (%)', 0, -12, 30, 1, { adv: true, tip: 'Above 0 the lobes become narrow and pointed, below 0 they become broad and full.' }),
        gR('strands', 'Strands side by side', 1, 1, 3, 1, { adv: true, tip: 'Follows the same path with two or three strands next to each other.' }),
        gR('beside', 'Distance between the strands (mm)', 1.6, 0.6, 4, 0.1, { adv: true, on: P => P.strands > 1, tip: 'How far apart the strands that run side by side are.' }),
        gR('bandW', 'Width of the band (×)', 1, 0.7, 5, 0.1, { adv: true, on: P => P.style === 'band', tip: 'How wide the double line is. 1 is the standard band.' }),
        gS('colours', 'Colours', 'one', [['one', 'One colour'], ['loop', 'A colour for each loop'], ['piece', 'A colour for each piece between two gaps']], { adv: true, on: P => P.style !== 'plain', tip: 'Colours the loops or the pieces. When p and q share no factor there is only one loop.' }),
        gFrame()
      ],
      steps: stagesStd(['Frame', 'Draw the frame circle.'], ['The ring', 'Draw the ring (torus) the strand is wound on: its inner and outer edges.'], ['First turn', 'Wind the first turn of the strand.'], ['Whole knot', 'Wind every turn until the strand meets its start.'], ['Over and under', 'Ink with a gap wherever a strand passes under another.']),
      summary: P => `(${P.p}, ${P.q}) torus ${gcdI(P.p, P.q) === 1 ? 'knot' : 'link'}, ${P.p * (P.q - 1)} crossings`,
      draw(h, P, st) {
        const R = h.R * 0.92, r = P.tube / 100, Rc = 1, most = Math.max(P.p, P.q), N = P.strands > 1 ? Math.min(240 * most, Math.max(1200, 90 * most)) : 240 * most, q3 = P.point / 100;
        const g = gcdI(P.p, P.q);
        const k = R / (Rc + r);
        const strands = [];
        // a link of g loops: each loop is a (p/g, q/g) knot, the next one turned 2π/q further round the tube, so that it lies between the turns of the first
        for (let c = 0; c < g; c++) { const s = []; for (let i = 0; i < N; i++) { const sv = i / N * TAU / g, phi = P.q * sv - Math.PI / 2, th = P.p * sv + c * TAU / P.q; const rr = Rc + r * (q3 ? (1 - q3) * Math.cos(th) + q3 * Math.cos(3 * th) : Math.cos(th)); s.push([k * rr * Math.cos(phi), k * rr * Math.sin(phi), (P.flip ? -r : r) * Math.sin(th)]); } strands.push(s); }
        // two or three strands side by side: the path moved sideways, and all of it a little smaller so that it stays in the frame
        const many = P.strands, half = (many - 1) / 2 * P.beside, small = 1 - half / R, cords = many < 2 ? strands : [];
        if (many > 1) strands.forEach(s => { for (let j = 0; j < many; j++) { const off = j * P.beside - half; cords.push(s.map((p, i) => { const a = s[(i + N - 1) % N], b = s[(i + 1) % N], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1; return [p[0] * small - ty / L * off, p[1] * small + tx / L * off, p[2]]; })); } });
        if (P.frame || st < 4) h.frame(R);
        if (st >= 1 && st <= 3) h.guide(0.5, [4, 3]).circle(0, 0, k * (Rc + r)).circle(0, 0, k * (Rc - r));
        if (st === 2) h.thin(0.85).poly(strands[0].slice(0, Math.ceil(N / Math.max(P.p, 1))).map(p => [p[0], p[1]]));
        if (st === 3) { h.thin(0.75); cords.forEach(s => h.poly(s, true)); }
        if (st >= 4) {
          if (P.style === 'plain') { h.ink(1.2); cords.forEach(s => h.poly(s, true)); return `${g === 1 ? 'One closed knot' : `${g} separate loops (a link)`}.`; }
          // join the components into one list for the crossing search, keeping each closed
          const D = knotDiagram(cords, many > 1 ? Math.max(P.gapW, P.beside * 0.8) : P.gapW), outer = 3.2 * P.bandW, inner = 1.8 + 3.2 * (P.bandW - 1);
          const drawn = w => { if (P.colours === 'one') h.ink(w); D.lines.forEach((l, i) => { if (P.colours !== 'one') h.colour(GEN_COLS[(P.colours === 'loop' ? Math.floor(D.own[i] / many) : i) % GEN_COLS.length], w); h.poly(l); }); };
          if (P.style === 'band') { drawn(outer); h.colour('#ffffff', inner); D.lines.forEach(l => h.poly(l)); }
          else drawn(1.3);
          return `${Math.round(D.crossings / (many * many))} crossings; ${g === 1 ? 'one closed knot' : `${g} loops (p and q share the factor ${g})`}.`;
        }
        return g === 1 ? 'p and q share no factor: one knot.' : `p and q share ${g}: ${g} loops.`;
      }
    });

    /* ---------------- Wave interference (ripple tank) ---------------- */
    defGen({
      id: 'ripple-tank', group: LAB, name: 'Wave Interference (Ripple Tank)', subtitle: 'Point sources, wavelength and phase; crests and still lines',
      blurb: 'Several sources send out circular waves. Where crests meet crests the water rises twice as high; where a crest meets a trough it stays still. Those still (nodal) lines form hyperbolas between two sources.',
      params: [
        gR('n', 'Sources', 2, 1, 8, 1, { tip: 'How many points send out waves.' }),
        gS('layout', 'Sources placed', 'line', [['line', 'In a line'], ['circle', 'Round a circle']], { on: P => P.n > 1, tip: 'Puts the sources side by side, or in a ring.' }),
        gR('lambda', 'Wavelength (mm)', 8, 2, 30, 0.5, { tip: 'The distance from one wave crest to the next. Shorter waves give more lines.' }),
        gR('gap', 'Distance between sources (mm)', 20, 2, 80, 0.5, { on: P => P.n > 1, tip: 'How far apart the sources are, or how wide their ring is. Further apart gives more still lines.' }),
        gR('phase', 'Phase step between sources (°)', 0, 0, 360, 1, { on: P => P.n > 1, tip: 'Lets each source swing a little later than the last, which bends the pattern to one side.' }),
        gS('show', 'Show', 'both', [['nodes', 'Still lines only'], ['crests', 'Wavefronts only'], ['both', 'Wavefronts and still lines']], { tip: 'Which lines are drawn: the waves, the lines where the water stays still, or both.' }),
        gR('res', 'Detail', 160, 60, 260, 10, { adv: true, tip: 'How finely the lines are worked out. Higher is smoother but takes longer.' }),
        gR('levels', 'Height lines', 1, 1, 4, 1, { adv: true, on: P => P.show !== 'nodes', tip: 'At 1 only the level of still water is drawn. More adds lines at other heights, like contour lines on a map.' }),
        gR('still', 'Width of the still zones', 0.35, 0.05, 1, 0.05, { adv: true, on: P => P.n > 2 && P.show !== 'crests', tip: 'With three or more sources, how much the water may still move inside the lines. Higher makes the zones larger.' }),
        gR('move', 'Move the sources up or down (%)', 0, -100, 100, 1, { adv: true, tip: 'Slides the sources towards an edge of the tank. A minus number moves them up.' }),
        gR('lean', 'Turn the sources (°)', 0, 0, 180, 1, { adv: true, on: P => P.n > 1, tip: 'Turns the row or the ring of sources, while the tank stays where it is.' }),
        gB('shade', 'Shade crests and troughs', false, { adv: true, tip: 'Colours high water blue and low water brown.' }),
        gB('dots', 'Show the sources', true, { adv: true, tip: 'Marks every source with a red dot.' }),
        gFrame()
      ],
      steps: stagesStd(['Tank', 'Draw the square tank.'], ['Sources', 'Mark the sources and their first wave circles.'], ['Wavefronts', 'Draw the wavefronts: the lines where the combined water level crosses zero.'], ['Still lines', 'Draw the nodal lines where the waves cancel.'], ['Ink', 'Ink the pattern.']),
      summary: P => `${P.n} sources, λ ${P.lambda} mm, gap ${P.gap} mm`,
      draw(h, P, st) {
        const H = h.R * 0.95, src = [];
        for (let i = 0; i < P.n; i++) src.push(P.layout === 'line' ? [(i - (P.n - 1) / 2) * P.gap, 0] : [P.n === 1 ? 0 : P.gap / 2 * Math.cos(i * TAU / P.n), P.n === 1 ? 0 : P.gap / 2 * Math.sin(i * TAU / P.n)]);
        if (P.lean) { const ca = Math.cos(P.lean * DEG), sa = Math.sin(P.lean * DEG); src.forEach(s => { const x = s[0]; s[0] = x * ca - s[1] * sa; s[1] = x * sa + s[1] * ca; }); }
        if (P.move) src.forEach(s => { s[1] += H * P.move / 100; });
        const kw = TAU / P.lambda, ph = P.phase * DEG;
        const amp = (x, y) => { let re = 0, im = 0; src.forEach((s, i) => { const d = Math.hypot(x - s[0], y - s[1]), a = kw * d - i * ph; re += Math.cos(a); im += Math.sin(a); }); return Math.hypot(re, im); };
        const wave = (x, y) => { let v = 0; src.forEach((s, i) => { v += Math.cos(kw * Math.hypot(x - s[0], y - s[1]) - i * ph); }); return v; };
        if (P.frame || st < 4) h.square(H);
        h.c.save(); h.clipRect(H, H);
        if (P.shade && st >= 2) gxShade(h, H, 96, (x, y) => { const v = wave(x, y) / P.n, l = Math.min(4, Math.round(Math.abs(v) * 4)); return l ? (v > 0 ? `rgba(31, 95, 139, ${(0.13 * l).toFixed(2)})` : `rgba(150, 105, 50, ${(0.11 * l).toFixed(2)})`) : null; });
        if (st >= 1) { if (P.dots || st < 4) h.dots(src, 1, '#a8322a'); if (st <= 2) { h.guide(0.4, [2, 2]); src.forEach(s => { for (let r = P.lambda; r < P.lambda * 3.1; r += P.lambda) h.circle(s[0], s[1], r); }); } }
        if (st >= 2 && P.show !== 'nodes') { const segs = gxContour(wave, H, P.res, 0); if (st >= 4) h.colour('#5b84b1', 0.45); else h.thin(0.45); h.lines(segs); const grid = P.levels > 1 && st >= 4 ? gxGrid(wave, H, P.res) : null; for (let j = 1; j < P.levels && grid; j++) [-1, 1].forEach(sg => { h.colour(sg > 0 ? '#1f5f8b' : '#96692f', 0.4, 0.7).lines(gxContour(grid, H, P.res, sg * j * P.n / P.levels)); }); }
        if (st >= 3 && P.show !== 'crests' && P.n > 1) { const still = P.n === 2 ? (x, y) => Math.cos((kw * (Math.hypot(x - src[1][0], y - src[1][1]) - Math.hypot(x - src[0][0], y - src[0][1])) - ph) / 2) : amp; const segs = gxContour(still, H, P.res, P.n === 2 ? 0 : P.still); if (st >= 4) h.ink(0.9); else h.thin(0.8); h.lines(segs); }
        h.c.restore();
        return P.n === 2 ? `Still lines are hyperbolas: path difference = (k + ½)λ. About ${Math.floor(2 * P.gap / P.lambda)} of them between the sources.` : '';
      }
    });

    /* ---------------- Harmonic series and monochord ---------------- */
    const HS_NOTES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    defGen({
      id: 'harmonic-series', group: LAB, name: 'Harmonic Series & Monochord', subtitle: 'A string’s overtones: nodes, ratios and note names',
      blurb: 'A string vibrates in halves, thirds, quarters… at the same time. Harmonic n sounds n times the fundamental; its note name and how far it is from the piano note (in cents) are printed beside it.',
      params: [
        gR('n', 'Harmonics shown', 8, 2, 16, 1, { tip: 'How many rows are drawn, one for each harmonic.' }),
        gS('root', 'Fundamental note', 0, HS_NOTES.map((x, i) => [i, x]), { tip: 'The note of the whole string. The names of all the other notes follow from it.' }),
        gB('cents', 'Show cents from equal temperament', true, { tip: 'Writes how far each harmonic is above or below the piano note, in hundredths of a semitone.' }),
        gB('bridges', 'Monochord bridges (where to stop the string)', true, { adv: true, tip: 'Draws the two upright lines at the ends of the strings.' }),
        gR('high', 'Height of the waves (%)', 32, 5, 48, 1, { adv: true, tip: 'How far the strings swing, compared with the space of a row.' }),
        gR('less', 'Each harmonic weaker by (%)', 0, 0, 40, 1, { adv: true, tip: 'Makes the swing of every row smaller than the one above it.' }),
        gR('first', 'First harmonic', 1, 1, 16, 1, { adv: true, tip: 'The number of the top row. Raise it to see higher harmonics.' }),
        gB('odd', 'Only every second harmonic', false, { adv: true, tip: 'Counts 1, 3, 5 and so on, instead of 1, 2, 3.' }),
        gB('both', 'Both sides of the swing', true, { adv: true, tip: 'Draws the string at both ends of its swing. Without it there is one wave in each row.' }),
        gB('nodes', 'Mark the still points', true, { adv: true, tip: 'Puts a red dot where the string does not move.' })
      ],
      steps: stagesStd(['String', 'Draw the open string between its two bridges.'], ['Divisions', 'Divide the string into 2, 3, 4… equal parts.'], ['Standing waves', 'Draw each harmonic as a standing wave with its nodes.'], ['Ratios', 'Label each harmonic with its ratio n:1.'], ['Note names', 'Add the note name and cents.']),
      summary: P => `${P.n} harmonics on ${HS_NOTES[P.root]}`,
      draw(h, P, st) {
        const W = h.R * 1.7, x0 = -W / 2 + 8, x1 = W / 2 - 18, top = -h.R * 0.9, rowH = (h.R * 1.8) / P.n, L = x1 - x0;
        for (let row = 1; row <= P.n; row++) {
          const k = P.first + (row - 1) * (P.odd ? 2 : 1), y = top + (row - 0.5) * rowH, A = rowH * (P.high / 100) * Math.pow(1 - P.less / 100, row - 1);
          h.guide(0.6, []).line(x0, y, x1, y);
          if (st >= 1) { h.guide(0.5, [1, 2]); for (let j = 1; j < k; j++) h.line(x0 + L * j / k, y - A, x0 + L * j / k, y + A); }
          if (st >= 2) { const up = [], dn = []; const m = k > 16 ? 600 : 200; for (let i = 0; i <= m; i++) { const x = x0 + L * i / m, v = A * Math.sin(Math.PI * k * i / m); up.push([x, y - v]); dn.push([x, y + v]); } if (st >= 4) h.ink(0.9); else h.thin(0.75); h.poly(up); if (P.both) h.poly(dn); const nodes = []; for (let j = 0; j <= k; j++) nodes.push([x0 + L * j / k, y]); if (P.nodes) h.dots(nodes, 0.7, '#a8322a'); }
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
        gR('w1', 'Left disc speed', 3, 1, 12, 0.01, { tip: 'How fast the left disc turns, compared with the right one. The ratio of the speeds shapes the figure.' }),
        gR('w2', 'Right disc speed', 2, 1, 12, 0.01, { tip: 'How fast the right disc turns. A number just beside a whole one makes the figure drift.' }),
        gR('r1', 'Left crank radius (mm)', 10, 2, 30, 0.5, { tip: 'How far the arm is pinned from the middle of the left disc. Larger gives wider swings.' }),
        gR('r2', 'Right crank radius (mm)', 10, 2, 30, 0.5, { tip: 'How far the arm is pinned from the middle of the right disc. Larger gives wider swings.' }),
        gR('paper', 'Paper turns per 100 disc turns', 2, 0, 30, 0.1, { tip: 'How fast the paper turns under the pen. At 0 the figure stays in one place, higher spreads it round.' }),
        gR('turns', 'Disc turns drawn', 60, 2, 300, 1, { tip: 'How long the machine runs. More turns give more lines.' }),
        gR('dist', 'Distance between the discs (mm)', 60, 30, 100, 1, { adv: true, tip: 'How far apart the two discs stand. It changes the angle between the arms.' }),
        gR('arm', 'Arm length (mm)', 55, 30, 100, 0.5, { adv: true, tip: 'The length of both arms. Arms that are too short cannot meet all the time.' }),
        gR('arm2', 'Right arm longer by (mm)', 0, -20, 40, 0.5, { adv: true, tip: 'Makes the two arms unequal, so that the figure leans to one side.' }),
        gR('beyond', 'Pen beyond the joint (mm)', 0, 0, 60, 0.5, { adv: true, tip: 'Puts the pen on a longer left arm, past the place where the arms meet. The swings change shape.' }),
        gR('start', 'Later start of the right disc (°)', 0, -180, 180, 1, { adv: true, tip: 'Turns the right disc before the machine starts, which opens or closes the loops.' }),
        gR('fade', 'Smaller towards the end (%)', 0, 0, 95, 1, { adv: true, tip: 'Lets the drawing shrink slowly while it is made, so that it winds inwards.' }),
        gB('colours', 'Colour along the line', false, { adv: true, tip: 'Changes the colour step by step from the start of the line to its end.' }),
        gFrame()
      ],
      steps: stagesStd(['Frame', 'Draw the paper circle.'], ['The machine', 'Show the two discs, their crank pins and the two arms meeting at the pen.'], ['First turns', 'Run the machine for a few turns.'], ['Whole drawing', 'Run it for every turn while the paper turns slowly.'], ['Ink', 'Ink the drawing.']),
      summary: P => `${P.w1}:${P.w2}, paper ${P.paper}%`,
      draw(h, P, st) {
        const R = h.R * 0.95, cy = -P.arm * 0.95, A = [-P.dist / 2, cy], B = [P.dist / 2, cy];
        const pen = t => {
          const p = [A[0] + P.r1 * Math.cos(P.w1 * t), A[1] + P.r1 * Math.sin(P.w1 * t)], q = [B[0] + P.r2 * Math.cos(P.w2 * t + 1 + P.start * DEG), B[1] + P.r2 * Math.sin(P.w2 * t + 1 + P.start * DEG)];
          const d = Math.hypot(q[0] - p[0], q[1] - p[1]), arm2 = Math.max(5, P.arm + P.arm2); if (d > P.arm + arm2 || d < 1e-9 || d < Math.abs(P.arm - arm2)) return null;
          // the place where the arms meet lies beside the line from pin to pin, a along it from the left pin
          const a = P.arm2 ? (d * d + P.arm * P.arm - arm2 * arm2) / (2 * d) : d / 2, hh = Math.sqrt(Math.max(0, P.arm * P.arm - a * a)), mx = P.arm2 ? p[0] + (q[0] - p[0]) * a / d : (p[0] + q[0]) / 2, my = P.arm2 ? p[1] + (q[1] - p[1]) * a / d : (p[1] + q[1]) / 2;
          let x = mx - hh * (q[1] - p[1]) / d, y = my + hh * (q[0] - p[0]) / d; const rot = -P.paper / 100 * t;
          if (P.beyond) { x += (x - p[0]) / P.arm * P.beyond; y += (y - p[1]) / P.arm * P.beyond; }
          return { p, q, pt: [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)], raw: [x, y] };
        };
        const T = P.turns * TAU, pts = []; let miss = 0;
        for (let t = 0; t <= T; t += T / 12000) { const r = pen(t); if (r) pts.push(r.pt); else miss++; }
        const ext = Math.max(1e-9, ...pts.map(p => Math.hypot(p[0], p[1]))), fit = pts.map((p, i) => { const f = P.fade ? 1 - P.fade / 100 * i / pts.length : 1; return [p[0] / ext * R * f, p[1] / ext * R * f]; });
        if (P.frame || st < 4) h.frame(R);
        if (st >= 1 && st <= 2) { const m = pen(0); h.guide(0.6, []).circle(A[0], A[1], P.r1).circle(B[0], B[1], P.r2); if (m) { h.ink(0.8).line(m.p[0], m.p[1], m.raw[0], m.raw[1]).line(m.q[0], m.q[1], m.raw[0], m.raw[1]); h.dots([m.raw], 0.9, '#a8322a'); } }
        if (st === 2) h.thin(0.8).poly(fit.slice(0, Math.floor(fit.length * 0.08)));
        if (st === 3) h.thin(0.6).poly(fit);
        if (st >= 4) { if (P.colours && fit.length > 2) gxRainbow(h, fit, 0.6); else h.ink(0.6).poly(fit); }
        return miss ? 'The arms are too short for part of the motion: lengthen them.' : `${pts.length} pen positions.`;
      }
    });

    /* ---------------- Strange attractors ---------------- */
    defGen({
      id: 'attractors', group: LAB, name: 'Strange Attractors', subtitle: 'Clifford, De Jong, Lorenz and Rössler',
      blurb: 'A simple rule applied again and again never repeats, yet always stays on the same shape. Clifford and De Jong are maps (drawn as dots); Lorenz and Rössler are flows (drawn as a thinned line). Dense drawings make big files.',
      params: [
        gS('kind', 'Attractor', 'clifford', [['clifford', 'Clifford'], ['dejong', 'Peter de Jong'], ['lorenz', 'Lorenz (butterfly)'], ['rossler', 'Rössler']], { tip: 'The rule that is used. The first two give clouds of dots, the last two give one long line.' }),
        gR('a', 'a', -1.4, -3, 3, 0.01, { on: P => P.kind === 'clifford' || P.kind === 'dejong', tip: 'One of the four numbers in the rule. A small change can give a completely different cloud.' }),
        gR('b', 'b', 1.6, -3, 3, 0.01, { on: P => P.kind === 'clifford' || P.kind === 'dejong', tip: 'The second number in the rule. Some values leave only a few dots.' }),
        gR('cc', 'c', 1.0, -3, 3, 0.01, { on: P => P.kind === 'clifford' || P.kind === 'dejong', tip: 'The third number in the rule. Try small steps.' }),
        gR('d', 'd', 0.7, -3, 3, 0.01, { on: P => P.kind === 'clifford' || P.kind === 'dejong', tip: 'The fourth number in the rule. Try small steps.' }),
        gR('count', 'Points', 12000, 1000, 40000, 500, { tip: 'How many steps are drawn. More show finer detail but make a bigger file.' }),
        gR('yaw', 'Turn the 3-D view (°)', 30, 0, 360, 1, { on: P => P.kind === 'lorenz' || P.kind === 'rossler', tip: 'Walks round the shape, so that you see it from another side.' }),
        gR('dot', 'Dot size (mm)', 0.12, 0.03, 0.5, 0.01, { adv: true, on: P => P.kind === 'clifford' || P.kind === 'dejong', tip: 'How large each dot is. Small dots show more detail, large ones make a darker cloud.' }),
        gR('fold', 'Copies round the centre', 1, 1, 8, 1, { adv: true, on: P => P.kind === 'clifford' || P.kind === 'dejong', tip: 'Shares the dots over this many turned copies, which makes a figure with equal parts.' }),
        gR('tilt', 'Tilt of the view (°)', 0, -90, 90, 1, { adv: true, on: P => P.kind === 'lorenz' || P.kind === 'rossler', tip: 'Looks at the shape more from above or from below.' }),
        gR('rho', 'Lorenz: number ρ', 28, 25, 60, 0.5, { adv: true, on: P => P.kind === 'lorenz', tip: 'One of the numbers in the Lorenz rule. Higher makes the path swing more wildly.' }),
        gR('rc', 'Rössler: number c', 5.7, 2.5, 12, 0.1, { adv: true, on: P => P.kind === 'rossler', tip: 'One of the numbers in the Rössler rule. Low gives a few clean rings, high gives a wide, tangled band.' }),
        gB('colours', 'Colour by movement', false, { adv: true, tip: 'Colours the dots by the length of their jump, or the line from its start to its end.' }),
        gFrame()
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
          // the picture is up × z + near × depth: the tilt moves from the side view to the view from above or below
          const near0 = P.kind === 'lorenz' ? 0 : 0.3, up = (P.kind === 'lorenz' ? 1 : 0.5) * Math.cos(P.tilt * DEG), near = near0 + ((P.tilt < 0 ? -1 : 1) - near0) * Math.abs(Math.sin(P.tilt * DEG));
          for (let i = 0; i < n * 2 + 500; i++) {
            let dx, dy, dz; if (P.kind === 'lorenz') { dx = 10 * (y - x); dy = x * (P.rho - z) - y; dz = x * y - 8 / 3 * z; } else { dx = -y - z; dy = x + 0.2 * y; dz = 0.2 + z * (x - P.rc); }
            x += dx * dt; y += dy * dt; z += dz * dt;
            if (i > 500 && i % 2 === 0) raw.push([x * Math.cos(yaw) - y * Math.sin(yaw), -(P.kind === 'lorenz' && !P.tilt ? z : z * up + (x * Math.sin(yaw) + y * Math.cos(yaw)) * near)]);
          }
        }
        let pts = h.fit(raw, H * 0.95);
        const flow = P.kind === 'lorenz' || P.kind === 'rossler', jump = P.colours && !flow ? pts.map((p, i) => (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0)) : null;
        if (P.fold > 1 && !flow) { const far = pts.reduce((m, p) => Math.max(m, Math.hypot(p[0], p[1])), 1e-9), f = H * 0.95 / far; pts = pts.map((p, i) => { const a = (i % P.fold) * TAU / P.fold, ca = Math.cos(a) * f, sa = Math.sin(a) * f; return [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]; }); }
        if (P.frame || st < 4) h.square(H);
        if (st >= 1) h.dots([pts[0] || [0, 0]], 0.9, '#a8322a');
        if (st >= 2) {
          if (flow) { if (st >= 4 && P.colours) gxRainbow(h, pts, 0.35); else { if (st >= 4) h.ink(0.35); else h.thin(0.6); h.poly(pts); } }
          else if (jump && st >= 4) { const top = jump.reduce((m, v) => Math.max(m, v), 1e-9), groups = [[], [], [], []]; pts.forEach((p, i) => groups[Math.min(3, Math.floor(jump[i] / top * 4))].push(p)); groups.forEach((g, i) => { if (g.length) h.dots(g, P.dot, ['#1f4e8c', '#2a7f62', '#c08a1e', '#a8322a'][i]); }); }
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
        gR('m', 'Mode m', 3, 1, 12, 1, { tip: 'How many half waves the plate bends into one way, or how many rings a round plate has. Higher gives a finer figure.' }),
        gR('n', 'Mode n', 5, 1, 12, 1, { tip: 'How many half waves the plate bends into the other way. On a round plate it sets the lines through the centre.' }),
        gS('shape', 'Plate', 'rect', [['rect', 'Square or rectangle'], ['circle', 'Circle (m rings, n − 1 diameters)'], ['octagon', 'Octagon']], { tip: 'The outline of the plate.' }),
        gS('mix', 'Mix', 'minus', [['plus', 'Sum (+)'], ['minus', 'Difference (−)'], ['single', 'Single mode only']], { on: P => P.shape !== 'circle', tip: 'How the two waves are put together. The sum and the difference give two different figures.' }),
        gR('aspect', 'Plate width ÷ height', 1, 0.4, 2.5, 0.01, { on: P => P.shape === 'rect', tip: 'At 1 the plate is square. Higher makes it wide, lower makes it tall.' }),
        gS('view', 'View', 'lines', [['lines', 'Nodal lines'], ['sand', 'Sand grains'], ['both', 'Both'], ['bands', 'Shaded bands and lines']], { tip: 'Shows the still places as lines, as grains of sand, as both, or as wide shaded bands.' }),
        gR('share', 'Share of the second wave (%)', 100, 0, 100, 1, { adv: true, on: P => P.shape !== 'circle' && P.mix !== 'single', tip: 'At 100 both waves are equally strong. Lower changes the figure slowly into that of a single wave.' }),
        gS('edge', 'Edge of the plate', 'free', [['free', 'Free'], ['held', 'Held still']], { adv: true, on: P => P.shape === 'rect', tip: 'With a free edge the waves are full at the edge. When it is held, the edge itself does not move.' }),
        gR('levels', 'Extra height lines', 0, 0, 4, 1, { adv: true, tip: 'Adds thin lines at other heights of the wave, like contour lines on a map.' }),
        gR('sharp', 'Width of the shaded bands', 0.08, 0.02, 0.22, 0.01, { adv: true, on: P => P.view === 'bands', tip: 'How wide the shaded band along each still line is.' }),
        gR('grains', 'Sand grains', 9000, 1000, 30000, 500, { adv: true, on: P => P.view === 'sand' || P.view === 'both', tip: 'How many grains of sand are drawn. More makes the lines denser.' }),
        gR('grain', 'Size of a grain (mm)', 0.13, 0.05, 0.5, 0.01, { adv: true, on: P => P.view === 'sand' || P.view === 'both', tip: 'How large each grain of sand is.' }),
        gR('loose', 'Spread of the sand (%)', 100, 20, 300, 5, { adv: true, on: P => P.view === 'sand' || P.view === 'both', tip: 'Low keeps the sand close to the still lines, high scatters it over a wider strip.' }),
        gR('res', 'Detail', 180, 80, 280, 10, { adv: true, on: P => P.view !== 'sand' || P.levels > 0, tip: 'How finely the lines are worked out. Higher is smoother but takes longer.' })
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
        const held = P.edge === 'held' && P.shape === 'rect', bend = held ? Math.sin : Math.cos, share = P.share / 100;
        const sq = (x, y) => { const u = (x + 1) / 2, v = (y + 1) / 2, A = bend(P.m * Math.PI * u) * bend(P.n * Math.PI * v), B = bend(P.n * Math.PI * u) * bend(P.m * Math.PI * v) * share; return P.mix === 'single' ? A : P.mix === 'plus' ? A + B : A - B; };
        const fu = round ? (x, y) => Jr(Math.hypot(x, y)) * Math.cos(order * Math.atan2(y, x)) : oct ? (x, y) => sq(x, y) + sq(Math.SQRT1_2 * (x - y), Math.SQRT1_2 * (x + y)) : sq;
        const inU = (x, y, e) => (round ? Math.hypot(x, y) <= 1 + e : Math.abs(x) <= 1 + e && Math.abs(y) <= 1 + e && (!oct || Math.abs(x) + Math.abs(y) <= Math.SQRT2 + e));
        const f = (x, y) => fu(x / wh[0], y / wh[1]), plain = P.shape === 'rect';
        const inside = (x, y) => (plain ? Math.abs(x) <= wh[0] && Math.abs(y) <= wh[1] : inU(x / wh[0], y / wh[1], 0.03));
        const edge = oct ? ISLAMIC.regPoly(0, 0, 8, H / Math.cos(Math.PI / 8), 22.5).map(p => [p.x, p.y]) : [[-wh[0], -wh[1]], [wh[0], -wh[1]], [wh[0], wh[1]], [-wh[0], wh[1]]];
        const outline = () => (round ? h.circle(0, 0, H) : h.poly(edge, true));
        const N = 160, field = () => memo('chladniF', JSON.stringify([P.m, P.n, P.shape, P.mix, P.share, P.edge]), () => {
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
        if (P.levels && st >= 4) { const top = field().mx, ext = Math.max(wh[0], wh[1]), grid = gxGrid(f, ext, P.res, inside); for (let j = 1; j <= P.levels; j++) [-1, 1].forEach(sg => h.colour(sg > 0 ? '#1f5f8b' : '#96692f', 0.5, 0.8).lines(gxContour(grid, ext, P.res, sg * top * j / (P.levels + 1)))); }
        if (st >= 3 && (P.view === 'sand' || P.view === 'both')) { const near = (plain ? 0.08 : 0.04 * field().mx) * (P.loose / 100), rng = h.rng(P.m * 131 + P.n * 17 + 7), g = []; let tries = 0; while (g.length < P.grains && tries++ < P.grains * 30) { const x = (rng() * 2 - 1) * wh[0], y = (rng() * 2 - 1) * wh[1]; if (inside(x, y) && Math.abs(f(x, y)) < near * (1 + rng())) g.push([x, y]); } h.dots(g, P.grain, '#8a6a3a'); }
        if ((st >= 3 && P.view !== 'sand' && !(P.view === 'bands' && st === 3)) || (st === 2 && P.view !== 'bands')) { const segs = gxContour(f, Math.max(wh[0], wh[1]), P.res, 0, inside); if (st >= 4) h.ink(1.2); else h.thin(0.8); h.lines(segs); if (held) outline(); }
        c.restore();
        if ((!plain || P.view === 'bands') && st >= 4) { h.ink(1.2); outline(); }
        if (round) return `Round plate: J${order}(${bes.z.toFixed(3)}·r)·cos(${order}θ), diameters: ${order}, rings: ${P.m}.`;
        if (P.m === P.n && P.mix === 'minus' && P.share === 100) return 'With m = n the difference is zero everywhere: choose different numbers.';
        return oct ? 'Octagon: two square modes at 45° added together, close to the real plate but not exact.' : '';
      }
    });

    /* ---------------- Phyllotaxis lab (angle presets, cone and sphere) ---------------- */
    // shapes for the seeds: round 0, the point towards +x (outwards), about as large as a circle of radius 1
    const SEED_FORMS = {
      petal: Array.from({ length: 24 }, (_, i) => { const t = i / 24 * TAU; return [Math.cos(t), 0.62 * Math.sin(t) * (1 - 0.45 * Math.cos(t))]; }),
      diamond: [[1.1, 0], [0, 0.65], [-1.1, 0], [0, -0.65]],
      tri: [[1.05, 0], [-0.55, 0.85], [-0.55, -0.85]],
      star: Array.from({ length: 10 }, (_, i) => { const t = i / 10 * TAU, r = i % 2 ? 0.45 : 1.05; return [r * Math.cos(t), r * Math.sin(t)]; })
    };
    defGen({
      id: 'phyllo-lab', group: LAB, name: 'Phyllotaxis Lab', subtitle: 'Golden, silver and Lucas angles, coloured spiral arms; a disc, cone or sphere',
      blurb: 'Each new seed turns by the same angle from the last. The golden angle (137.5°) packs them best; the silver (or noble) and Lucas angles give other spiral counts. On a sphere the same rule spreads points almost evenly (a pine cone or a golf ball).',
      params: [
        gP('Angle', [{ label: 'Golden 137.508°', set: { angle: 137.508 } }, { label: 'Silver 105.442°', set: { angle: 105.442 } }, { label: 'Lucas 99.502°', set: { angle: 99.502 } }, { label: 'Rational 137.143°', set: { angle: 137.143 } }, { label: 'Star 144°', set: { angle: 144 } }], { tip: 'Angles with a clear result. The golden angle fills the disc evenly, 144° puts all seeds on five rays.' }),
        gR('angle', 'Divergence angle (°)', 137.508, 90, 180, 0.001, { tip: 'How far each seed is turned from the one before. Even a tenth of a degree changes the spirals.' }),
        gR('count', 'Seeds', 400, 20, 2000, 1, { tip: 'How many seeds are placed. The whole drawing stays the same size, so more seeds are smaller.' }),
        gS('surface', 'Surface', 'disc', [['disc', 'Flat disc (sunflower)'], ['cone', 'Cone (pine cone, seen from the side)'], ['sphere', 'Sphere (seen at an angle)']], { tip: 'Where the seeds sit: on a flat disc, on a cone or on a ball.' }),
        gR('tilt', 'Tilt of the view (°)', 35, 0, 90, 1, { on: P => P.surface !== 'disc', tip: 'How far the cone or the ball is tipped.' }),
        gR('size', 'Seed size (%)', 60, 10, 100, 1, { tip: 'How large the seeds are, compared with the space they have.' }),
        gB('arms', 'Coloured spiral arms', false, { on: P => P.surface === 'disc', tip: 'Draws the two clearest sets of spirals through the seeds, one in blue and one in red.' }),
        gS('form', 'Shape of the seeds', 'dot', [['dot', 'Circle'], ['petal', 'Petal'], ['diamond', 'Diamond'], ['tri', 'Triangle'], ['star', 'Star']], { adv: true, tip: 'Draws each seed as another shape that points away from the centre.' }),
        gB('filled', 'Filled seeds', true, { adv: true, tip: 'Without it the seeds are only outlined, ready to be coloured in.' }),
        gR('tones', 'Colours in turn (0 = one colour)', 0, 0, 34, 1, { adv: true, tip: 'Repeats the colours after this many seeds. With the golden angle, 8, 13 and 21 give coloured spirals.' }),
        gR('grow', 'Outer seeds larger by (%)', 0, -80, 100, 5, { adv: true, on: P => P.surface === 'disc', tip: 'Makes the seeds grow towards the edge. A minus number makes them shrink.' }),
        gR('hollow', 'Empty centre (%)', 0, 0, 90, 1, { adv: true, on: P => P.surface === 'disc', tip: 'Leaves a round space without seeds in the middle.' }),
        gR('pack', 'Crowding', 50, 25, 120, 5, { adv: true, on: P => P.surface === 'disc', tip: 'At 50 the seeds are spread evenly. Higher crowds them in the middle, lower crowds them at the edge.' }),
        gFrame()
      ],
      steps: stagesStd(['Frame', 'Draw the frame.'], ['Angle', 'Show the divergence angle between seed 1 and seed 2.'], ['First seeds', 'Place the first seeds, each turned by the angle from the last.'], ['All seeds', 'Place every seed: spiral families appear.'], ['Ink', 'Ink the seeds.']),
      summary: P => `${P.count} seeds at ${P.angle}° on a ${P.surface}`,
      draw(h, P, st) {
        const R = h.R * 0.95, a = P.angle * DEG, n = st === 2 ? Math.ceil(P.count / 10) : P.count, tilt = P.tilt * DEG, hol = P.hollow / 100, pts = [];
        // the cone: its tip at z = 1, its rim (radius 1) at z = −0.6, turned by the tilt, then centred and sized to fill the circle
        let coneY = 0, coneK = 1;
        if (P.surface === 'cone') {
          const rim = [[0, -Math.sin(tilt)]]; for (let i = 0; i < 72; i++) rim.push([Math.cos(i * TAU / 72), Math.sin(i * TAU / 72) * Math.cos(tilt) + 0.6 * Math.sin(tilt)]);
          coneY = (Math.min(...rim.map(p => p[1])) + Math.max(...rim.map(p => p[1]))) / 2;
          coneK = 0.95 / Math.max(...rim.map(p => Math.hypot(p[0], p[1] - coneY)));
        }
        for (let i = 0; i < n; i++) {
          if (P.surface === 'disc') { const x = (i + 0.5) / P.count, w = P.pack === 50 ? Math.sqrt(hol * hol + (1 - hol * hol) * x) : hol + (1 - hol) * Math.pow(x, P.pack / 100), r = R * w; pts.push([r * Math.cos(i * a), r * Math.sin(i * a), 1]); }
          else if (P.surface === 'sphere') { const z = 1 - 2 * (i + 0.5) / P.count, rr = Math.sqrt(1 - z * z), x = rr * Math.cos(i * a), y = rr * Math.sin(i * a); const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt); if (z2 > -0.05) pts.push([R * x, R * y2, z2]); }
          else { const tt = (i + 0.5) / P.count, rr = tt, x = rr * Math.cos(i * a), y = rr * Math.sin(i * a), z = 1 - tt * 1.6; const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt); if (1.6 * Math.sin(i * a) * Math.sin(tilt) + Math.cos(tilt) > -0.05) pts.push([R * x * coneK, R * (y2 - coneY) * coneK, z2]); }
        }
        if (P.frame || st < 4) h.frame(R);
        if (st >= 1 && st <= 3) { h.guide(0.6, []).line(0, 0, R * 0.6, 0).line(0, 0, R * 0.6 * Math.cos(a), R * 0.6 * Math.sin(a)); h.text(`${P.angle}°`, R * 0.25 * Math.cos(a / 2), R * 0.25 * Math.sin(a / 2), 2.6, '#7a6a4a'); }
        // the two families of spirals: every seed joined to its two nearest neighbours' places in the order
        let fam = [];
        if (P.arms && P.surface === 'disc' && st >= 3) {
          fam = memo('phyllo', `${n}|${P.angle}|${P.hollow}|${P.pack}`, () => {
            const tally = {}, q = pts.map(p => [p[0], p[1]]);
            for (let i = Math.floor(n * 0.6); i < n; i++) { const ds = []; for (let d = 1; d <= Math.min(240, i); d++) ds.push([Math.hypot(q[i][0] - q[i - d][0], q[i][1] - q[i - d][1]), d]); ds.sort((u, v) => u[0] - v[0]); ds.slice(0, 2).forEach(([, d]) => { tally[d] = (tally[d] || 0) + 1; }); }
            return Object.entries(tally).sort((u, v) => v[1] - u[1]).slice(0, 2).map(e => +e[0]).sort((u, v) => u - v);
          });
          fam.forEach((d, k) => { h.colour(k ? '#a8322b' : '#1f5f8b', 1, 0.75); const segs = []; for (let i = d; i < n; i++) segs.push([pts[i][0], pts[i][1], pts[i - d][0], pts[i - d][1]]); h.lines(segs); });
        }
        if (st >= 2) { const base = (P.size / 100) * R * Math.sqrt(1 / P.count) * 1.1 * Math.sqrt(1 - (P.surface === 'disc' ? hol * hol : 0)); if (P.tones) pts.forEach((p, i) => { p[3] = GEN_COLS[(i % P.tones) % GEN_COLS.length]; });
          pts.sort((p, q) => p[2] - q[2]); pts.forEach(p => {
            const far = Math.hypot(p[0], p[1]), r = base * (P.surface === 'disc' ? 1 + P.grow / 100 * far / R : 0.6 + 0.4 * Math.max(0, p[2]));
            if (st < 4) { h.thin(0.7).circle(p[0], p[1], r); return; }
            const col = p[3] || state.inkColor;
            if (P.form === 'dot') { if (P.filled) h.fillCircle(p[0], p[1], r, col, 0.85); else h.colour(col, 0.8).circle(p[0], p[1], r); return; }
            const a0 = Math.atan2(p[1], p[0]), ca = Math.cos(a0) * r * 1.25, sa = Math.sin(a0) * r * 1.25, shape = SEED_FORMS[P.form].map(([x, y]) => [p[0] + x * ca - y * sa, p[1] + x * sa + y * ca]);
            if (P.filled) h.fillPoly(shape, col, 0.85); else h.colour(col, 0.8).poly(shape, true);
          }); }
        if (fam.length === 2) return `Spiral arms: ${fam[0]} and ${fam[1]}.`;
        return Math.abs(P.angle - 137.508) < 0.01 ? 'Golden angle: spiral counts are consecutive Fibonacci numbers.' : '';
      }
    });

    /* ---------------- Lissajous table and 3-D Lissajous ---------------- */
    defGen({
      id: 'lissajous-table', group: LAB, name: 'Lissajous Table', subtitle: 'Every frequency pair a : b in one grid',
      blurb: 'Row a, column b: the curve x = sin(a t + δ), y = sin(b t). Musical intervals sit on simple ratios: 1:2 octave, 2:3 fifth, 3:4 fourth.',
      params: [
        gR('size', 'Frequencies 1 to', 6, 2, 10, 1, { tip: 'How many rows and columns the table has.' }),
        gR('phase', 'Phase δ (°)', 90, 0, 180, 1, { tip: 'How far one swing is ahead of the other. It opens, closes and tilts all the figures.' }),
        gB('reduce', 'Grey out repeats (a:b not in lowest terms)', true, { tip: 'Draws pairs such as 2:4 faintly, because the simpler pair 1:2 has the same ratio.' }),
        gB('labels', 'Label rows and columns', true, { adv: true, tip: 'Writes the frequencies along the top and the left side.' }),
        gR('from', 'First frequency', 1, 1, 6, 1, { adv: true, tip: 'The number at which the rows and columns start. Higher shows more tangled figures.' }),
        gR('step', 'Phase step from column to column (°)', 0, 0, 90, 1, { adv: true, tip: 'Changes the phase a little in every column, so that the figures open and close along a row.' }),
        gR('fill', 'Size of the figures (% of a cell)', 40, 15, 50, 1, { adv: true, tip: 'How much of its cell each figure takes up. At 50 the figures touch the lines.' }),
        gB('colours', 'The same colour for the same ratio', false, { adv: true, tip: 'Colours the figures by their ratio, so that 1:2, 2:4 and 3:6 match.' }),
        gB('grid', 'Lines of the table', true, { adv: true, tip: 'Keeps the lines between the cells in the finished drawing.' })
      ],
      steps: stagesStd(['Grid', 'Draw the grid of cells.'], ['Labels', 'Number the rows (a) and columns (b).'], ['Diagonal', 'Fill the diagonal: equal frequencies give lines or ellipses.'], ['All cells', 'Fill every cell.'], ['Ink', 'Ink.']),
      summary: P => `${P.size} × ${P.size}, δ ${P.phase}°`,
      draw(h, P, st) {
        const n = P.size, H = h.R * 0.95, lab = P.labels ? 7 : 0, cell = (2 * H - lab) / n, x0 = -H + lab, y0 = -H + lab, ph = P.phase * DEG;
        if (P.grid || st < 4) { h.guide(0.5, []); for (let i = 0; i <= n; i++) { h.line(x0 + i * cell, y0, x0 + i * cell, y0 + n * cell).line(x0, y0 + i * cell, x0 + n * cell, y0 + i * cell); } }
        if (P.labels && st >= 1) for (let i = 0; i < n; i++) { h.text(i + P.from, x0 + (i + 0.5) * cell, -H + 3, 3, '#3b2f20'); h.text(i + P.from, -H + 3, y0 + (i + 0.5) * cell, 3, '#3b2f20'); }
        for (let row = 1; row <= n; row++) for (let col = 1; col <= n; col++) {
          const a = row + P.from - 1, b = col + P.from - 1, g = gcdI(a, b), pc = ph + (col - 1) * P.step * DEG;
          if (st < 2 || (st === 2 && a !== b)) continue;
          const cx = x0 + (col - 0.5) * cell, cy = y0 + (row - 0.5) * cell, r = cell * (P.fill / 100), pts = [];
          for (let i = 0; i <= 600; i++) { const t = i / 600 * TAU; pts.push([cx + r * Math.sin(a * t + pc), cy + r * Math.sin(b * t)]); }
          if (st >= 4 && P.colours) h.colour(GEN_COLS[(a / g + 2 * b / g) % GEN_COLS.length], 0.8, P.reduce && g > 1 ? 0.45 : 1); else if (P.reduce && g > 1) h.thin(0.3); else if (st >= 4) h.ink(0.8); else h.thin(0.75);
          h.poly(pts, true);
        }
        return '';
      }
    });
    defGen({
      id: 'lissajous-3d', group: LAB, name: '3-D Lissajous & Lissajous Knots', subtitle: 'A third frequency in depth, turned in space',
      blurb: 'Add z = sin(c t + δz) and turn the curve in space. When a, b and c share no factor and the phases are chosen well, the curve never meets itself: a Lissajous knot, drawn here with over and under.',
      params: [
        gP('Knots', [{ label: '3, 2, 7 knot', set: { a: 3, b: 2, cz: 7, px: 0.7, pz: 0 } }, { label: '3, 2, 5 knot', set: { a: 3, b: 2, cz: 5, px: 1.5, pz: 0.2 } }, { label: '2, 3, 5 knot', set: { a: 2, b: 3, cz: 5, px: 0.2, pz: 0.7 } }], { tip: 'Numbers for a curve that never meets itself, so that it makes a knot.' }),
        gR('a', 'Frequency x (a)', 3, 1, 9, 1, { tip: 'How often the curve swings from left to right in one round.' }),
        gR('b', 'Frequency y (b)', 2, 1, 9, 1, { tip: 'How often the curve swings up and down in one round.' }),
        gR('cz', 'Frequency z (c)', 7, 1, 13, 1, { tip: 'How often the curve swings to the front and back. It decides what passes over and what passes under.' }),
        gR('yaw', 'Turn round the vertical (°)', 0, 0, 360, 1, { tip: 'Turns the curve like a door, so that you see it from another side.' }),
        gR('pitch', 'Tilt (°)', 0, -90, 90, 1, { tip: 'Tips the curve forwards or backwards.' }),
        gB('knot', 'Draw over and under', true, { tip: 'Leaves a gap in the line wherever it passes behind another part.' }),
        gB('play', 'Animate the turn', false, { tip: 'Turns the curve slowly on the screen.' }),
        gR('px', 'Phase x (radians)', 0.7, 0, 6.28, 0.01, { adv: true, tip: 'Where the swing from left to right starts. It changes the outline of the curve.' }),
        gR('pz', 'Phase z (radians)', 0, 0, 6.28, 0.01, { adv: true, tip: 'Where the swing to the front and back starts. It changes which parts pass over.' }),
        gR('gap', 'Gap at crossings (mm)', 1.4, 0.4, 4, 0.1, { adv: true, on: P => P.knot, tip: 'How much of the lower part is left out on each side of a crossing.' }),
        gB('near', 'Thicker in front', false, { adv: true, tip: 'Draws the near parts of the curve thick and the far parts thin.' }),
        gR('persp', 'Depth effect (%)', 0, 0, 100, 1, { adv: true, tip: 'Makes near parts larger and far parts smaller, as your eye would see them.' }),
        gR('speed', 'Turning speed (° per second)', 20, 2, 90, 1, { adv: true, on: P => P.play, tip: 'How fast the curve turns while the animation runs.' }),
        gB('box', 'Keep the cube', false, { adv: true, tip: 'Leaves the cube round the curve in the finished drawing.' }),
        gFrame()
      ],
      steps: stagesStd(['Frame', 'Draw the frame.'], ['Box', 'Draw the cube the curve lives in.'], ['Start', 'Trace the first part.'], ['Whole curve', 'Trace the closed curve.'], ['Ink', 'Ink with over and under.']),
      summary: P => `${P.a}:${P.b}:${P.cz}`,
      animate: P => !!P.play,
      draw(h, P, st) {
        const R = h.R * 0.62, yaw = (P.yaw + (P.play ? h.t * P.speed : 0)) * DEG, pit = P.pitch * DEG;
        const proj = (x, y, z) => { const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = -x * Math.sin(yaw) + z * Math.cos(yaw); const y2 = y * Math.cos(pit) - z1 * Math.sin(pit), z2 = y * Math.sin(pit) + z1 * Math.cos(pit); if (P.persp) { const f = R / (1 - P.persp / 100 * 0.3 * z2) * (1 - 0.12 * P.persp / 100); return [x1 * f, y2 * f, z2]; } return [x1 * R, y2 * R, z2]; };
        const pts = []; for (let i = 0; i < 1600; i++) { const t = i / 1600 * TAU; pts.push(proj(Math.cos(P.a * t + P.px), Math.cos(P.b * t), Math.cos(P.cz * t + P.pz))); }
        if (P.frame || st < 4) h.frame(h.R * 0.95);
        if (st >= 1 && (st <= 3 || P.box)) { const cube = []; [-1, 1].forEach(x => [-1, 1].forEach(y => [-1, 1].forEach(z => cube.push(proj(x, y, z))))); h.guide(0.45, [3, 3]); [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]].forEach(([i, j]) => h.line(cube[i][0], cube[i][1], cube[j][0], cube[j][1])); }
        if (st === 2) h.thin(0.85).poly(pts.slice(0, 400).map(p => [p[0], p[1]]));
        if (st === 3) h.thin(0.75).poly(pts.map(p => [p[0], p[1]]), true);
        if (st >= 4) {
          const lines = P.knot ? knotDiagram([pts], P.gap).lines : [pts.concat([pts[0]])];
          if (P.near) { // runs of the line at about the same depth, thin at the back and thick in front, the back ones first
            const far = Math.max(1e-9, ...pts.map(p => Math.abs(p[2]))), step = p => Math.min(7, Math.max(0, Math.floor((p[2] / far + 1) * 4))), runs = Array.from({ length: 8 }, () => []);
            lines.forEach(l => { let from = 0; for (let i = 1; i <= l.length; i++) if (i === l.length || step(l[i]) !== step(l[from])) { runs[step(l[from])].push(l.slice(from, i + 1)); from = i; } });
            runs.forEach((list, i) => { h.ink(0.5 + 0.38 * i); list.forEach(l => h.poly(l)); });
          } else if (P.knot) { h.ink(1.2); lines.forEach(l => h.poly(l)); } else h.ink(1.2).poly(pts.map(p => [p[0], p[1]]), true);
        }
        return gcdI(gcdI(P.a, P.b), P.cz) > 1 ? 'The frequencies share a factor: the curve retraces itself.' : '';
      }
    });
