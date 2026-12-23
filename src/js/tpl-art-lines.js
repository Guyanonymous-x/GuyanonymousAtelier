    /**
     * TEMPLATES 15–24 (art & design) and 46–76 (lined, calligraphy, writing, storytelling)
     */
    const ASPECTS = [['1:1', 'Square 1:1', 1], ['4:3', '4:3', 4 / 3], ['3:2', '3:2 (35 mm)', 1.5], ['16:9', '16:9 (screen)', 16 / 9], ['2.39:1', '2.39:1 (cinema)', 2.39],
      ['3:4', '3:4 portrait', 0.75], ['2:3', '2:3 portrait', 2 / 3], ['9:16', '9:16 (phone)', 9 / 16], ['phi', 'Golden 1.618:1', PHI], ['iso', 'A-series 1.414:1', SQRT2]];
    const aspectOf = k => (ASPECTS.find(a => a[0] === k) || ASPECTS[0])[2];

    // A body outline in head units, front view, standing. heads: total height in heads. slim: width factor.
    function drawBody(g, cx, top, H, heads, o) {
      o = o || {};
      const u = H / heads, slim = o.slim || 1;
      const legY = y => (y <= 4 ? y : 4 + (y - 4) * (heads - 4) / 4); // stretch the legs for longer figures
      const Y = y => top + legY(y) * u, X = (s, w) => cx + s * w * u * slim;
      const st = o.st || { c: o.c || '#999999', w: 0.25, join: 'round', cap: 'round' };
      g.ellipse(cx, top + 0.5 * u, 0.36 * u * slim, 0.5 * u, 0, st);
      const side = s => [[X(s, 0.17), Y(1)], [X(s, 0.2), Y(1.25)], [X(s, 0.95), Y(1.45)], [X(s, 1.02), Y(1.65)], [X(s, 0.86), Y(2.15)], [X(s, 0.62), Y(2.95)],
        [X(s, 0.8), Y(3.55)], [X(s, 0.82), Y(4.0)], [X(s, 0.66), Y(5.0)], [X(s, 0.48), Y(5.8)], [X(s, 0.42), Y(6.6)], [X(s, 0.26), Y(7.6)], [X(s, 0.34), Y(7.95)], [X(s, 0.06), Y(8)]];
      const inner = s => [[X(s, 0.06), Y(8)], [X(s, 0.1), Y(7.6)], [X(s, 0.12), Y(6.6)], [X(s, 0.14), Y(5.8)], [X(s, 0.08), Y(4.6)], [0 + cx, Y(4.05)]];
      const arm = s => [[X(s, 1.02), Y(1.65)], [X(s, 1.12), Y(2.4)], [X(s, 1.18), Y(3.0)], [X(s, 1.22), Y(3.7)], [X(s, 1.2), Y(4.25)], [X(s, 1.08), Y(4.55)], [X(s, 1.0), Y(4.2)], [X(s, 0.98), Y(3.7)], [X(s, 0.9), Y(3.0)], [X(s, 0.86), Y(2.2)]];
      [-1, 1].forEach(s => { g.poly(side(s), st); g.poly(inner(s), st); g.poly(arm(s), st); });
      if (o.centre) g.line(cx, top, cx, Y(8), { c: o.c || '#999999', w: 0.15, dash: [2, 1.5] });
      return { u, Y, X, bottom: Y(8) };
    }
    // n cells filling A in the given number of columns (cells stretch to fill)
    function fillCells(A, n, cols, gap) {
      cols = Math.max(1, Math.min(cols, n)); const rows = Math.ceil(n / cols);
      const w = (A.w - gap * (cols - 1)) / cols, h = (A.h - gap * (rows - 1)) / rows;
      return Array.from({ length: n }, (_, i) => ({ x: A.x + (i % cols) * (w + gap), y: A.y + Math.floor(i / cols) * (h + gap), w, h, i }));
    }
    function ruledLines(g, P, A, s, o) {
      o = o || {};
      const ys = [];
      for (let y = A.y + (o.first != null ? o.first : s); y <= A.y + A.h + 1e-6; y += s) ys.push(y);
      g.layer('Rules', () => g.lines(ys.map(y => [A.x + (o.inset || 0), y, A.x + A.w, y]), { c: o.c || P.ink, w: o.w || 0.2 }));
      return ys;
    }
    function marginLine(g, P, A, x, o) { g.layer('Margin', () => g.vline(x, A.y - (o && o.up || 0), A.y + A.h, { c: (o && o.c) || '#d9534f', w: (o && o.w) || 0.3 })); }
    function punchHoles(g, P, W, H, n) {
      if (!n) return;
      const ys = n === 3 ? [H / 2 - 108, H / 2, H / 2 + 108] : (n === 2 ? [H / 2 - 40, H / 2 + 40] : Array.from({ length: n }, (_, i) => H * (i + 0.5) / n));
      g.layer('Punch holes', () => ys.forEach(y => g.circle(9.5, y, 3, { c: '#bbbbbb', w: 0.2 })));
    }

    /* ---------------- 15–24 art & design ---------------- */
    defTemplate(15, 'colour-wheel', 'Colour wheel / swatch template', 'Art & design',
      'Blank colour wheels with tint and shade rings, plus value-scale strips and swatch boxes for mixing exercises.',
      [pInt('wheels', 'Wheels per page', 1, 1, 6), pSel('segments', 'Segments', '12', [['3', '3 (primaries)'], ['6', '6'], ['12', '12'], ['24', '24']]), pInt('rings', 'Rings (tints and shades)', 3, 1, 7),
        pNum('hole', 'Centre hole', 0.25, 0, 0.7, 0.05, '×'), pBool('labels', 'Hue names (12 segments)', true), pBool('strips', 'Value-scale strips', true), pInt('steps', 'Steps in each strip', 9, 3, 15), pInt('nStrips', 'Number of strips', 3, 1, 8),
        pW('w', 'Line weight', 0.3)],
      (g, P, A) => {
        const stripH = P.strips ? Math.min(A.h * 0.35, P.nStrips * 14) : 0;
        const WA = { x: A.x, y: A.y, w: A.w, h: A.h - stripH - (stripH ? 6 : 0) };
        const n = +P.segments, names = ['Yellow', 'Yellow-orange', 'Orange', 'Red-orange', 'Red', 'Red-violet', 'Violet', 'Blue-violet', 'Blue', 'Blue-green', 'Green', 'Yellow-green'];
        fitCells(WA, P.wheels, 1, 8).forEach(cl => {
          const cx = cl.x + cl.w / 2, cy = cl.y + cl.h / 2, R = cl.w / 2 - (P.labels && n === 12 ? 9 : 1), r0 = R * P.hole;
          const rs = Array.from({ length: P.rings + 1 }, (_, i) => r0 + (R - r0) * i / P.rings);
          g.circles(rs.filter(r => r > 0).map(r => [cx, cy, r]), { c: P.textCol, w: P.w });
          const segs = [];
          for (let i = 0; i < n; i++) { const a = (-90 - 180 / n + 360 * i / n) * DEG; segs.push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
          g.lines(segs, { c: P.textCol, w: P.w });
          if (P.labels && n === 12) names.forEach((nm, i) => { const a = (-90 + 30 * i) * DEG; g.text(nm, cx + (R + 4.5) * Math.cos(a), cy + (R + 4.5) * Math.sin(a), { size: Math.min(2.4, R / 14), align: 'center', base: 'middle' }); });
        });
        if (P.strips) g.layer('Value strips', () => {
          const sh = Math.min(10, (stripH - 2) / P.nStrips - 3), y0 = A.y + A.h - stripH, bw = Math.min(16, (A.w - 30) / P.steps);
          for (let k = 0; k < P.nStrips; k++) {
            const y = y0 + k * (sh + 4);
            for (let i = 0; i < P.steps; i++) g.rect(A.x + 28 + i * bw, y, bw, sh, { c: P.textCol, w: P.w });
            g.text(k === 0 ? 'Value scale' : `Strip ${k + 1}`, A.x, y + sh / 2, { size: 2.6, base: 'middle' });
            g.text('white', A.x + 28 + bw / 2, y + sh + 2.6, { size: 1.9, align: 'center' }); g.text('black', A.x + 28 + (P.steps - 0.5) * bw, y + sh + 2.6, { size: 1.9, align: 'center' });
          }
        });
        return `${P.wheels} wheel${P.wheels > 1 ? 's' : ''} of ${n} hues × ${P.rings} rings (${n * P.rings} cells each)${P.strips ? `; ${P.nStrips} value strips of ${P.steps} steps` : ''}.`;
      }, { page: { ink: '#555555', ink2: '#222222' } });

    defTemplate(16, 'thumbnails', 'Thumbnail sketch sheet', 'Art & design',
      'Rows of small frames in a chosen aspect ratio for planning compositions, with optional thirds or golden-section guides.',
      [pSel('aspect', 'Aspect ratio', '3:2', ASPECTS.map(a => [a[0], a[1]])), pInt('count', 'Frames per page', 12, 1, 60), pLen('gap', 'Gap between frames', 8, 2, 30),
        pSel('guide', 'Guides inside', 'thirds', [['none', 'None'], ['thirds', 'Rule of thirds'], ['phi', 'Golden section'], ['diag', 'Diagonals'], ['cross', 'Centre cross']]), pBool('numbers', 'Number the frames', true), pInt('noteLines', 'Note lines under each frame', 1, 0, 4), pW('w', 'Frame weight', 0.35)],
      (g, P, A) => {
        const asp = aspectOf(P.aspect), nl = P.noteLines;
        const cells = fitCells(A, P.count, asp, P.gap);
        cells.forEach((cl, i) => {
          const noteH = nl ? Math.min(cl.h * 0.4, nl * 5) : 0;
          const f = centredBox({ x: cl.x, y: cl.y, w: cl.w, h: cl.h - noteH }, Math.min(cl.w, (cl.h - noteH) * asp), Math.min(cl.w, (cl.h - noteH) * asp) / asp);
          g.rect(f.x, f.y, f.w, f.h, { c: P.textCol, w: P.w });
          const gs = { c: P.ink, w: 0.12, dash: [1, 1] };
          if (P.guide === 'thirds' || P.guide === 'phi') { const t = P.guide === 'thirds' ? 1 / 3 : 1 - 1 / PHI; g.lines([[f.x + f.w * t, f.y, f.x + f.w * t, f.y + f.h], [f.x + f.w * (1 - t), f.y, f.x + f.w * (1 - t), f.y + f.h], [f.x, f.y + f.h * t, f.x + f.w, f.y + f.h * t], [f.x, f.y + f.h * (1 - t), f.x + f.w, f.y + f.h * (1 - t)]], gs); }
          if (P.guide === 'diag') g.lines([[f.x, f.y, f.x + f.w, f.y + f.h], [f.x + f.w, f.y, f.x, f.y + f.h]], gs);
          if (P.guide === 'cross') g.lines([[f.x + f.w / 2, f.y, f.x + f.w / 2, f.y + f.h], [f.x, f.y + f.h / 2, f.x + f.w, f.y + f.h / 2]], gs);
          if (P.numbers) g.text(String(i + 1), f.x + 1, f.y - 1, { size: 2.2 });
          for (let k = 0; k < nl; k++) g.hline(f.x, f.x + f.w, f.y + f.h + 5 * (k + 1), { c: P.ink, w: 0.15 });
        });
        const c0 = cells[0];
        return c0 ? `${cells.length} frames, about ${fmtLen(Math.min(c0.w, c0.h * asp), P)} wide, ratio ${P.aspect === 'phi' ? '1.618' : (P.aspect === 'iso' ? '1.414' : P.aspect)}.` : '';
      }, { page: { orient: 'landscape', ink: '#999999' } });

    defTemplate(17, 'figure-proportion', 'Figure proportion guide', 'Art & design',
      'Horizontal head-unit lines with numbered markers and a standing figure outline, for drawing people in proportion.',
      [pSel('heads', 'Figure height in heads', '8', [['7', '7 heads (realistic)'], ['7.5', '7.5 heads (average adult)'], ['8', '8 heads (idealised)'], ['9', '9 heads (fashion)'], ['6', '6 heads (teen)'], ['4', '4 heads (child)']]),
        pInt('figures', 'Figures per page', 2, 1, 4), pBool('outline', 'Body outline', true), pBool('landmarks', 'Landmark labels', true), pBool('width', 'Shoulder-width marks (2 heads)', true), pNum('a', 'Outline strength', 0.7, 0.1, 1, 0.05)],
      (g, P, A) => {
        const heads = +P.heads, n = P.figures;
        const H = A.h - 8, u = H / heads, top = A.y + 4;
        const segs = [];
        for (let i = 0; i <= Math.ceil(heads); i++) { const y = top + Math.min(i, heads) * u; segs.push([A.x + 8, y, A.x + A.w, y]); g.text(String(i), A.x + 4, y, { size: 2.6, align: 'center', base: 'middle', c: P.ink2 }); }
        g.layer('Head lines', () => g.lines(segs, { c: P.ink, w: 0.2, dash: [2, 1.5] }));
        const marks = [[1, 'chin'], [2, 'chest'], [3, 'navel'], [4, 'crotch'], [6, 'knees'], [8, 'feet']];
        for (let f = 0; f < n; f++) {
          const cx = A.x + 8 + (A.w - 8) * (f + 0.5) / n;
          if (P.outline) g.layer('Figure', () => drawBody(g, cx, top, H, heads, { st: { c: P.textCol, w: 0.3, a: P.a, join: 'round' }, centre: true, slim: heads >= 9 ? 0.85 : 1 }));
          if (P.width) g.lines([[cx - u, top + 1.5 * u - 3, cx - u, top + 1.5 * u + 3], [cx + u, top + 1.5 * u - 3, cx + u, top + 1.5 * u + 3]], { c: P.ink2, w: 0.25 });
        }
        if (P.landmarks && heads >= 6) g.layer('Landmarks', () => marks.forEach(([h, t]) => { const y = top + (h <= 4 ? h : 4 + (h - 4) * (heads - 4) / 4) * u; g.text(t, A.x + A.w, y - 0.8, { size: 2.2, align: 'right', italic: true, c: P.ink2 }); }));
        return `${heads} heads over ${fmtLen(H, P)}: one head = ${fmtLen(u, P)}. Shoulders are about 2 heads wide; the crotch sits near half height.`;
      }, { page: { ink: '#9ab0c8', ink2: '#3f5f80' } });

    defTemplate(18, 'lettering-grid', 'Typeface / lettering design grid', 'Art & design',
      'Rows of type guides: ascender, cap height, x-height, baseline and descender, with em boxes and side-bearing lines for drawing letters.',
      [pLen('cap', 'Cap height', 30, 5, 120), pNum('xRatio', 'x-height ÷ cap height', 0.68, 0.4, 0.9, 0.01), pNum('ascRatio', 'Ascender ÷ cap height', 1.08, 1, 1.3, 0.01), pNum('descRatio', 'Descender ÷ cap height', 0.32, 0.1, 0.6, 0.01),
        pNum('overshoot', 'Overshoot (% of cap)', 1.5, 0, 5, 0.1, '%'), pLen('gap', 'Gap between rows', 10, 0, 60), pNum('emW', 'Em box width (× cap height)', 1.4, 0, 3, 0.05), pNum('bearing', 'Side bearing (% of em)', 6, 0, 20, 0.5, '%'),
        pDeg('slant', 'Italic slant', 0, 0, 30, 0.5), pLen('slantStep', 'Slant line spacing', 10, 2, 50), pBool('labels', 'Line labels', true)],
      (g, P, A) => {
        const cap = P.cap, asc = cap * P.ascRatio, x = cap * P.xRatio, desc = cap * P.descRatio, ov = cap * P.overshoot / 100;
        const rowH = asc + desc, step = rowH + P.gap;
        const rows = Math.max(1, Math.floor((A.h + P.gap) / step + 1e-6));
        for (let r = 0; r < rows; r++) {
          const base = A.y + r * step + asc, R = { x: A.x, y: base - asc, w: A.w, h: rowH };
          const lines = [[asc, 'ascender', 0.15], [cap, 'cap height', 0.25], [x, 'x-height', 0.25], [0, 'baseline', 0.45], [-desc, 'descender', 0.15]];
          lines.forEach(([h, t, w]) => { g.hline(A.x, A.x + A.w, base - h, { c: h === 0 ? P.ink2 : P.ink, w }); if (P.labels) g.text(t, A.x + 0.5, base - h - 0.8, { size: 1.8, c: P.ink2 }); });
          if (ov > 0) g.lines([[A.x, base + ov, A.x + A.w, base + ov], [A.x, base - x - ov, A.x + A.w, base - x - ov], [A.x, base - cap - ov, A.x + A.w, base - cap - ov]], { c: P.ink, w: 0.1, dash: [0.6, 0.8] });
          if (P.emW > 0) { const em = cap * P.emW, sb = em * P.bearing / 100, segs = []; for (let xx = A.x; xx + em <= A.x + A.w + 1e-6; xx += em) { segs.push([xx, R.y, xx, R.y + rowH]); if (sb > 0) segs.push([xx + sb, base - cap, xx + sb, base], [xx + em - sb, base - cap, xx + em - sb, base]); } g.lines(segs, { c: P.ink, w: 0.12, dash: [1, 1] }); }
          if (P.slant > 0) g.clip(R.x, R.y, R.w, R.h, () => g.lines(angledLines(R, -90 + P.slant, P.slantStep * Math.cos(P.slant * DEG)), { c: P.ink, w: 0.1, a: 0.7 }));
        }
        return `${rows} rows: cap ${fmtLen(cap, P)}, x-height ${fmtLen(x, P)}, ascender ${fmtLen(asc, P)}, descender ${fmtLen(desc, P)}; em box ${fmtLen(cap * P.emW, P)}.`;
      }, { page: { orient: 'landscape', ink: '#9fb4c8', ink2: '#c0504d' } });

    defTemplate(19, 'logo-grid', 'Logo construction grid', 'Art & design',
      'A square field with concentric circles, a fine grid, diagonals and golden-ratio circles and rectangles for constructing marks and icons.',
      [pLen('size', 'Field size', 150, 30, 400), pInt('grid', 'Grid divisions', 24, 0, 96), pInt('rings', 'Concentric circles', 6, 0, 24), pBool('diags', 'Diagonals and 45° lines', true),
        pBool('phiCircles', 'Golden-ratio circles (Fibonacci sizes)', true), pBool('phiRect', 'Golden rectangle and spiral', true), pBool('keyline', 'Keyline shapes (circle, square, upright and wide rectangles)', true)],
      (g, P, A) => {
        const s = Math.min(P.size, A.w, A.h), B = centredBox(A, s, s), cx = B.x + s / 2, cy = B.y + s / 2;
        if (P.grid) g.grid(B, s / P.grid, s / P.grid, { minor: { c: P.ink, w: 0.08 }, major: { c: P.ink, w: 0.2 }, every: Math.max(1, Math.round(P.grid / 4)), border: true });
        if (P.rings) g.layer('Circles', () => g.circles(Array.from({ length: P.rings }, (_, i) => [cx, cy, s / 2 * (i + 1) / P.rings]), { c: P.ink2, w: 0.15 }));
        if (P.diags) g.layer('Diagonals', () => g.lines([[B.x, B.y, B.x + s, B.y + s], [B.x + s, B.y, B.x, B.y + s], [cx, B.y, cx, B.y + s], [B.x, cy, B.x + s, cy]], { c: P.ink2, w: 0.15 }));
        if (P.keyline) g.layer('Keylines', () => { const k = s * 0.4; g.circle(cx, cy, k, { c: '#c0504d', w: 0.25 }); g.rect(cx - k * 0.89, cy - k * 0.89, k * 1.78, k * 1.78, { c: '#c0504d', w: 0.25 }); g.rect(cx - k * 0.8, cy - k, k * 1.6, k * 2, { c: '#c0504d', w: 0.2, dash: [1.5, 1] }); g.rect(cx - k, cy - k * 0.8, k * 2, k * 1.6, { c: '#c0504d', w: 0.2, dash: [1.5, 1] }); });
        if (P.phiCircles) g.layer('Golden circles', () => { const fib = [1, 1, 2, 3, 5, 8, 13]; const unit = s / 2 / 13; g.circles(fib.slice(1).map((f, i) => [B.x + s - f * unit, B.y + f * unit, f * unit]), { c: '#4f8a4f', w: 0.18 }); });
        if (P.phiRect) g.layer('Golden rectangle', () => {
          let x = B.x, y = B.y + (s - s / PHI) / 2, w = s, h = s / PHI;
          g.rect(x, y, w, h, { c: '#a0742f', w: 0.25 });
          const arcs = [];
          for (let i = 0; i < 9; i++) {
            const q = Math.min(w, h), d = i % 4;
            if (d === 0) { g.vline(x + q, y, y + h, { c: '#a0742f', w: 0.15 }); arcs.push([x + q, y + q, q, Math.PI, 1.5 * Math.PI]); x += q; w -= q; }
            else if (d === 1) { g.hline(x, x + w, y + q, { c: '#a0742f', w: 0.15 }); arcs.push([x + w - q, y + q, q, 1.5 * Math.PI, 2 * Math.PI]); y += q; h -= q; }
            else if (d === 2) { g.vline(x + w - q, y, y + h, { c: '#a0742f', w: 0.15 }); arcs.push([x + w - q, y + h - q, q, 0, 0.5 * Math.PI]); w -= q; }
            else { g.hline(x, x + w, y + h - q, { c: '#a0742f', w: 0.15 }); arcs.push([x + q, y + h - q, q, 0.5 * Math.PI, Math.PI]); h -= q; }
          }
          g.arcs(arcs, { c: '#a0742f', w: 0.3 });
        });
        return `Field ${fmtLen(s, P)} square${P.grid ? `, grid ${fmtLen(s / P.grid, P)}` : ''}. Golden ratio φ = 1.618…; Fibonacci circles 1, 2, 3, 5, 8, 13 units.`;
      }, { page: { ink: '#b8c4d0', ink2: '#5a7590' } });

    defTemplate(20, 'zentangle', 'Zentangle tile template', 'Art & design',
      'Square tiles (3.5 in by default) with pencil corner dots and an optional string, laid out with cut lines.',
      [pLen('tileSize', 'Tile size', 88.9, 30, 200), pLen('gap', 'Gap between tiles', 6, 0, 30), pBool('dots', 'Corner dots', true), pLen('inset', 'Dot inset', 6, 2, 20), pBool('border', 'Pencil border joining the dots', true),
        pSel('string', 'String', 'none', [['none', 'None'], ['z', 'Z-shaped'], ['s', 'S-curve'], ['x', 'Cross'], ['loop', 'Loop']]), pBool('round', 'Rounded corners', true), pBool('cut', 'Dashed cut lines', true)],
      (g, P, A) => {
        const t = P.tileSize, cols = Math.max(1, Math.floor((A.w + P.gap) / (t + P.gap))), rows = Math.max(1, Math.floor((A.h + P.gap) / (t + P.gap)));
        const x0 = A.x + (A.w - cols * t - (cols - 1) * P.gap) / 2, y0 = A.y + (A.h - rows * t - (rows - 1) * P.gap) / 2;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const x = x0 + c * (t + P.gap), y = y0 + r * (t + P.gap), k = P.inset, rr = P.round ? Math.min(6, t * 0.07) : 0;
          if (P.cut) { if (rr) { const pts = []; [[x + t - rr, y + rr, -90], [x + t - rr, y + t - rr, 0], [x + rr, y + t - rr, 90], [x + rr, y + rr, 180]].forEach(([qx, qy, a0]) => { for (let i = 0; i <= 6; i++) { const a = (a0 + 15 * i) * DEG; pts.push([qx + rr * Math.cos(a), qy + rr * Math.sin(a)]); } }); pts.push(pts[0]); g.poly(pts, { c: '#888888', w: 0.2, dash: [1.5, 1] }); } else g.rect(x, y, t, t, { c: '#888888', w: 0.2, dash: [1.5, 1] }); }
          const d = [[x + k, y + k], [x + t - k, y + k], [x + t - k, y + t - k], [x + k, y + t - k]];
          if (P.dots) g.dots(d, 0.8, '#777777');
          if (P.border) { const wob = []; d.concat([d[0]]).forEach((p, i, arr) => { if (!i) return; const q = arr[i - 1]; for (let j = 0; j <= 8; j++) { const f = j / 8, bulge = Math.sin(f * Math.PI) * t * 0.025; const nx = -(p[1] - q[1]) / t, ny = (p[0] - q[0]) / t; wob.push([q[0] + (p[0] - q[0]) * f + nx * bulge, q[1] + (p[1] - q[1]) * f + ny * bulge]); } }); g.poly(wob, { c: '#aaaaaa', w: 0.2, join: 'round' }); }
          const S = { c: '#aaaaaa', w: 0.25, join: 'round' };
          if (P.string === 'z') g.poly([d[0], d[1], d[3], d[2]], S);
          if (P.string === 'x') g.lines([[...d[0], ...d[2]], [...d[1], ...d[3]]], S);
          if (P.string === 's') { const pts = []; for (let i = 0; i <= 40; i++) { const f = i / 40; pts.push([x + k + (t - 2 * k) * (0.5 + 0.35 * Math.sin(f * TAU)), y + k + (t - 2 * k) * f]); } g.poly(pts, S); }
          if (P.string === 'loop') { const pts = []; for (let i = 0; i <= 60; i++) { const f = i / 60 * TAU; pts.push([x + t / 2 + (t / 2 - k) * 0.8 * Math.sin(f), y + t / 2 + (t / 2 - k) * 0.6 * Math.sin(2 * f)]); } g.poly(pts, S); }
        }
        return `${cols * rows} tiles of ${fmtLen(t, P)} (${(t / IN_MM).toFixed(2)} in).`;
      });

    defTemplate(21, 'croquis', 'Fashion croquis template', 'Art & design',
      'Faint, elongated (9-head) figure outlines to sketch clothes over, front and back, with balance and centre lines.',
      [pInt('figures', 'Figures per page', 3, 1, 5), pSel('heads', 'Proportion', '9', [['8', '8 heads'], ['9', '9 heads (classic croquis)'], ['10', '10 heads (stylised)']]), pSel('views', 'Views', 'front', [['front', 'Front'], ['frontback', 'Front and back, alternating']]),
        pNum('slim', 'Slimness', 0.82, 0.6, 1.1, 0.01, '×'), pNum('a', 'Outline strength', 0.45, 0.1, 1, 0.05), pBool('centre', 'Centre (balance) line', true), pBool('headTicks', 'Head ticks at the side', true)],
      (g, P, A) => {
        const heads = +P.heads, H = A.h - 10, u = H / heads;
        for (let f = 0; f < P.figures; f++) {
          const cx = A.x + A.w * (f + 0.5) / P.figures;
          g.layer('Figures', () => drawBody(g, cx, A.y + 2, H, heads, { st: { c: '#888888', w: 0.25, a: P.a, join: 'round' }, centre: P.centre, slim: P.slim }));
          if (P.views === 'frontback') g.text(f % 2 ? 'BACK' : 'FRONT', cx, A.y + A.h - 2, { size: 2.4, align: 'center', c: '#888888' });
        }
        if (P.headTicks) for (let i = 0; i <= heads; i++) g.line(A.x, A.y + 2 + i * u, A.x + 3, A.y + 2 + i * u, { c: '#aaaaaa', w: 0.2 });
        return `${P.figures} figures ${fmtLen(H, P)} tall, ${heads} heads of ${fmtLen(u, P)}.`;
      }, { page: { orient: 'landscape' } });

    defTemplate(22, 'animation', 'Animation / flipbook paper', 'Art & design',
      'Animation sheets with peg-bar registration holes, a field guide and a frame-number box; or a flipbook sheet of numbered frames to cut and bind.',
      [pSel('kind', 'Sheet', 'sheet', [['sheet', 'Animation sheet (pegs + field)'], ['flip', 'Flipbook frames']]), pSel('pegs', 'Peg holes', 'acme', [['acme', 'Acme (round + 2 slots)'], ['round3', '3 round holes'], ['none', 'None']]),
        pSel('field', 'Field size', '12', [['10', '10 field (10 in wide)'], ['12', '12 field (12 in wide)'], ['16', '16 field']]), pSel('fieldAspect', 'Field shape', '16:9', [['4:3', '4:3'], ['16:9', '16:9'], ['1.85:1', '1.85:1']]), pBool('fieldGuide', 'Field guide lines (1-field steps)', true),
        pInt('frames', 'Flipbook: total frames', 48, 4, 400), pInt('perPage', 'Flipbook: frames per page', 8, 2, 24), pLen('bind', 'Flipbook: binding strip', 15, 5, 40)],
      (g, P, A, local, ctx) => {
        const [W, H] = [ctx.W, ctx.H];
        if (P.kind === 'flip') {
          const cells = fitCells(A, P.perPage, 1.5, 0);
          const first = local * P.perPage;
          cells.forEach((cl, i) => {
            const n = first + i + 1; if (n > P.frames) return;
            g.rect(cl.x, cl.y, cl.w, cl.h, { c: '#888888', w: 0.2, dash: [1.5, 1] });
            g.vline(cl.x + P.bind, cl.y, cl.y + cl.h, { c: '#bbbbbb', w: 0.2 });
            g.text('glue / staple', cl.x + P.bind / 2, cl.y + cl.h / 2, { size: 2, rot: -90, align: 'center', c: '#bbbbbb' });
            g.text(String(n), cl.x + P.bind + 2, cl.y + cl.h - 2, { size: 3, bold: true, c: '#888888' });
          });
          return `${P.frames} frames over ${Math.ceil(P.frames / P.perPage)} pages; cut on the dashed lines and stack in order with frame 1 on the bottom.`;
        }
        g.layer('Pegs', () => {
          const py = A.y + A.h - 8;
          if (P.pegs === 'acme') { g.circle(W / 2, py, 3.2, { c: '#555555', w: 0.3 }); [-1, 1].forEach(s => g.rect(W / 2 + s * 101.6 - 7, py - 1.6, 14, 3.2, { c: '#555555', w: 0.3 })); }
          if (P.pegs === 'round3') [-1, 0, 1].forEach(s => g.circle(W / 2 + s * 76.2, py, 3.2, { c: '#555555', w: 0.3 }));
        });
        const fw = +P.field * IN_MM, ar = P.fieldAspect === '4:3' ? 4 / 3 : (P.fieldAspect === '16:9' ? 16 / 9 : 1.85);
        const scale = Math.min(1, (A.w - 4) / fw, (A.h - 24) / (fw / ar));
        const F = centredBox({ x: A.x, y: A.y, w: A.w, h: A.h - 18 }, fw * scale, fw / ar * scale);
        g.layer('Field', () => {
          g.rect(F.x, F.y, F.w, F.h, { c: P.ink2, w: 0.35 });
          if (P.fieldGuide) { const n = +P.field, cx = F.x + F.w / 2, cy = F.y + F.h / 2; for (let i = 1; i < n; i++) { const w2 = F.w * i / n / 2, h2 = F.h * i / n / 2; g.rect(cx - w2, cy - h2, 2 * w2, 2 * h2, { c: P.ink, w: 0.1 }); } g.lines([[F.x, cy, F.x + F.w, cy], [cx, F.y, cx, F.y + F.h]], { c: P.ink, w: 0.15 }); }
        });
        g.box(A.x + A.w - 50, A.y + A.h - 16, 50, 10, 'SCENE        CUT        FRAME', { size: 2 });
        return `${P.field}-field guide ${P.fieldAspect}${scale < 1 ? `, drawn at ${Math.round(scale * 100)}% to fit this page (use Tabloid or A3 for full size)` : ''}. Acme pegs are 4 in apart from the centre peg.`;
      }, { page: { page: 'Letter', orient: 'landscape', ink: '#9fb4c8', ink2: '#3f6a94' }, pages: P => (P.kind === 'flip' ? Math.ceil(P.frames / P.perPage) : 1) });

    defTemplate(23, 'tattoo-layout', 'Tattoo stencil layout sheet', 'Art & design',
      'Front and back body outlines with common placement zones marked, beside a design box with centre lines and a size scale.',
      [pBool('zones', 'Placement zones', true), pBool('labels', 'Zone names', true), pLen('box', 'Design box size', 100, 30, 180), pBool('centreLines', 'Centre lines in the box', true), pBool('scale', 'Size scale (cm)', true), pNum('a', 'Outline strength', 0.6, 0.1, 1, 0.05)],
      (g, P, A) => {
        const H = A.h - 12, bodyW = Math.min(A.w * 0.55, H * 0.55), heads = 8, u = H / heads;
        const st = { c: '#777777', w: 0.25, a: P.a, join: 'round' };
        const views = [[A.x + bodyW * 0.25, 'FRONT'], [A.x + bodyW * 0.75, 'BACK']];
        views.forEach(([cx, name], vi) => {
          const b = drawBody(g, cx, A.y + 2, H, heads, { st, slim: 0.9 });
          g.text(name, cx, A.y + A.h - 2, { size: 2.6, align: 'center', bold: true, c: '#777777' });
          if (P.zones) g.layer('Zones', () => {
            const Z = (x0, y0, w, h, lab) => { g.rect(cx + x0 * u, A.y + 2 + y0 * u, w * u, h * u, { c: '#c0504d', w: 0.2, dash: [1, 1] }); if (P.labels) g.text(lab, cx + (x0 + w / 2) * u, A.y + 2 + (y0 + h / 2) * u, { size: 1.8, align: 'center', base: 'middle', c: '#c0504d' }); };
            if (!vi) { Z(-0.75, 1.6, 1.5, 0.8, 'chest'); Z(-0.85, 2.5, 0.5, 0.9, 'ribs'); Z(-0.55, 5.0, 0.4, 1.4, 'shin'); Z(0.88, 2.9, 0.4, 1.1, 'forearm'); }
            else { Z(-0.6, 1.5, 1.2, 0.8, 'upper back'); Z(-0.45, 3.2, 0.9, 0.5, 'lower back'); Z(0.2, 4.4, 0.45, 1.2, 'thigh'); Z(-0.6, 6.3, 0.4, 1.0, 'calf'); Z(-1.2, 1.7, 0.35, 0.9, 'upper arm'); }
          });
          void b;
        });
        const bx = A.x + bodyW + 10, s = Math.min(P.box, A.w - bodyW - 12, A.h - 20), by = A.y + 4;
        g.rect(bx, by, s, s, { c: P.textCol, w: 0.35 });
        if (P.centreLines) g.lines([[bx + s / 2, by, bx + s / 2, by + s], [bx, by + s / 2, bx + s, by + s / 2]], { c: '#aaaaaa', w: 0.15, dash: [2, 1.5] });
        if (P.scale) { const y = by + s + 6, segs = []; for (let i = 0; i <= Math.floor(s / 10); i++) segs.push([bx + i * 10, y, bx + i * 10, y + (i % 5 ? 1.5 : 3)]); g.lines(segs.concat([[bx, y, bx + Math.floor(s / 10) * 10, y]]), { c: '#333333', w: 0.2, abs: true }); g.text('cm', bx + Math.floor(s / 10) * 10 + 2, y + 2, { size: 2.2 }); }
        g.field(bx, by + s + 20, s, 'Client', { size: 2.8 }); g.field(bx, by + s + 28, s, 'Placement', { size: 2.8 }); g.field(bx, by + s + 36, s, 'Size', { size: 2.8 });
        return `Body outlines ${fmtLen(H, P)} tall (head ${fmtLen(u, P)}); design box ${fmtLen(s, P)}.`;
      }, { page: { orient: 'landscape' } });

    defTemplate(24, 'botanical', 'Botanical illustration sheet', 'Art & design',
      'A specimen box with a fine border, a herbarium-style label block with fields and a scale bar.',
      [pLen('scaleLen', 'Scale bar length', 50, 10, 200), pSel('mag', 'Drawn at', '1:1', [['1:1', 'Life size (1:1)'], ['2:1', 'Twice life size (2:1)'], ['1:2', 'Half life size (1:2)'], ['5:1', '5 × (5:1)']]),
        pBool('grid', 'Faint grid in the box', false), pLen('cell', 'Grid square', 10, 2, 30), pText('fields', 'Label fields', 'Species, Common name, Family, Locality, Habitat, Date, Collector, Notes'), pBool('detailBoxes', 'Small detail boxes (flower, seed, leaf)', true)],
      (g, P, A) => {
        const fields = String(P.fields).split(',').map(s => s.trim()).filter(Boolean);
        const labH = Math.min(A.h * 0.3, 10 + fields.length * 7), Bx = { x: A.x, y: A.y, w: A.w, h: A.h - labH - 6 };
        g.rect(Bx.x, Bx.y, Bx.w, Bx.h, { c: P.textCol, w: 0.5 }); g.rect(Bx.x + 1.5, Bx.y + 1.5, Bx.w - 3, Bx.h - 3, { c: P.textCol, w: 0.15 });
        if (P.grid) g.grid({ x: Bx.x + 1.5, y: Bx.y + 1.5, w: Bx.w - 3, h: Bx.h - 3 }, P.cell, P.cell, { minor: { c: '#dddddd', w: 0.1 } });
        if (P.detailBoxes) ['flower', 'seed', 'leaf'].forEach((t, i) => { const s = Math.min(32, Bx.w * 0.18), x = Bx.x + Bx.w - s - 5, y = Bx.y + 5 + i * (s + 6); if (y + s < Bx.y + Bx.h - 5) { g.rect(x, y, s, s, { c: P.textCol, w: 0.2 }); g.text(t, x + 1, y + s + 3, { size: 2, italic: true, serif: true }); } });
        const ly = A.y + A.h - labH, lw = A.w * 0.6;
        g.rect(A.x + A.w - lw, ly, lw, labH, { c: P.textCol, w: 0.35 });
        fields.forEach((f, i) => g.field(A.x + A.w - lw + 3, ly + 8 + i * 7, lw - 6, f, { size: 2.8 }));
        const m = { '1:1': 1, '2:1': 2, '1:2': 0.5, '5:1': 5 }[P.mag], L = P.scaleLen, y = ly + 6;
        for (let i = 0; i < 5; i++) g.rect(A.x + i * L / 5, y, L / 5, 2, { c: '#222222', w: 0.15 }, i % 2 ? '#ffffff' : '#222222');
        g.text('0', A.x, y + 5.5, { size: 2.2, align: 'center' }); g.text(`${+(L / m).toFixed(1)} mm`, A.x + L, y + 5.5, { size: 2.2, align: 'center' });
        g.text(`Drawn at ${P.mag}`, A.x, y + 11, { size: 2.6, italic: true, serif: true });
        return `Scale bar ${fmtLen(L, P)} on paper = ${+(L / m).toFixed(1)} mm of the specimen.`;
      }, { page: { ink2: '#333333' } });

    /* ---------------- 46–55 lined writing ---------------- */
    const RULED_COMMON = [pLen('topSpace', 'Space above the first line', 25, 0, 80), pBool('margin', 'Left margin line', true), pLen('marginX', 'Margin from the left edge', 32, 5, 80),
      pSel('holes', 'Punch-hole marks', '0', [['0', 'None'], ['2', '2 holes'], ['3', '3 holes'], ['4', '4 holes']]), pW('w', 'Line weight', 0.2), pCol('marginCol', 'Margin colour', '#e06060')];
    function drawRuled(g, P, A, ctx, s, o) {
      o = o || {};
      const R = { x: 0, y: P.topSpace, w: ctx.W, h: ctx.H - P.topSpace - 8 };
      const ys = ruledLines(g, P, R, s, { w: P.w, first: 0 });
      if (P.margin) marginLine(g, P, { x: 0, y: 0, w: 0, h: ctx.H }, P.marginX, { c: P.marginCol, w: 0.3 });
      if (o.double && P.margin) marginLine(g, P, { x: 0, y: 0, w: 0, h: ctx.H }, P.marginX + 1.6, { c: P.marginCol, w: 0.3 });
      if (o.headLine) g.hline(0, ctx.W, P.topSpace - s * 0.4, { c: P.marginCol, w: 0.3 });
      punchHoles(g, P, ctx.W, ctx.H, +P.holes);
      return ys.length;
    }
    [[46, 'wide-ruled', 'Wide-ruled (legal-ruled)', 'Lines 11/32 in (8.7 mm) apart: roomy lines for younger writers and large handwriting.', 8.73],
      [47, 'college-ruled', 'College-ruled', 'Lines 9/32 in (7.1 mm) apart with a left margin, the usual school and university notebook ruling.', 7.14],
      [48, 'narrow-ruled', 'Narrow-ruled', 'Lines 1/4 in (6.35 mm) apart for small, dense handwriting.', 6.35]].forEach(([n, id, name, desc, sp]) => {
      defTemplate(n, id, name, 'Lined writing', desc, [pLen('s', 'Line spacing', sp, 3, 20)].concat(RULED_COMMON),
        (g, P, A, i, ctx) => `${drawRuled(g, P, A, ctx, P.s)} lines ${fmtLen(P.s, P)} apart.`,
        { page: { page: 'Letter', ink: '#8fb3d9', mt: 0, mb: 0, ml: 0, mr: 0, holes: '3' }, noHeader: true });
    });
    defTemplate(49, 'foolscap', 'Foolscap', 'Lined writing',
      'The long British foolscap sheet (8 × 13 in), feint-ruled with a ruled margin and a heading line.',
      [pLen('s', 'Line spacing', 8, 5, 12)].concat(RULED_COMMON),
      (g, P, A, i, ctx) => `${drawRuled(g, P, A, ctx, P.s, { headLine: true })} lines ${fmtLen(P.s, P)} apart on ${fmtLen(ctx.W, P)} × ${fmtLen(ctx.H, P)}.`,
      { page: { page: 'Foolscap', ink: '#9ec0dc', mt: 0, mb: 0, ml: 0, mr: 0, marginX: 30 }, noHeader: true });
    defTemplate(50, 'legal-pad', 'Legal pad', 'Lined writing',
      'Yellow paper with a red double margin and wide ruling, 8.5 × 14 in, with the perforated head strip.',
      [pLen('s', 'Line spacing', 8.73, 5, 12), pLen('strip', 'Head strip', 22, 10, 40)].concat(RULED_COMMON),
      (g, P, A, i, ctx) => {
        P.topSpace = P.strip + P.s * 2;
        const n = drawRuled(g, P, A, ctx, P.s, { double: true });
        g.hline(0, ctx.W, P.strip, { c: '#999999', w: 0.2, dash: [0.6, 0.9] });
        g.hline(0, ctx.W, P.strip + P.s * 1.4, { c: P.marginCol, w: 0.3 });
        return `${n} lines ${fmtLen(P.s, P)} apart; double red margin at ${fmtLen(P.marginX, P)}.`;
      }, { page: { page: 'Legal', paper: '#fbf3a0', fillPaper: true, ink: '#7fa8cf', mt: 0, mb: 0, ml: 0, mr: 0, marginX: 32 }, noHeader: true });
    defTemplate(51, 'primary-lines', 'Handwriting / primary lines', 'Lined writing',
      'Writing lines for learning to print: solid headline and baseline with a dashed midline, a descender space and an optional picture box.',
      [pLen('h', 'Letter height (headline to baseline)', 18, 6, 40), pNum('mid', 'Midline position', 0.5, 0.3, 0.7, 0.01), pBool('desc', 'Dotted descender line', true), pLen('gap', 'Gap between rows', 8, 0, 30),
        pCol('baseCol', 'Baseline colour', '#d9534f'), pSel('picture', 'Picture box', 'none', [['none', 'None'], ['top', 'Top half (story paper)'], ['top3', 'Top third']]), pBool('slantGuide', 'Slant guides', false), pDeg('slant', 'Slant', 10, 0, 30, 1)],
      (g, P, A) => {
        let B = A;
        if (P.picture !== 'none') { const ph = A.h * (P.picture === 'top' ? 0.5 : 0.33); g.rect(A.x, A.y, A.w, ph - 4, { c: P.ink2, w: 0.35 }); B = { x: A.x, y: A.y + ph, w: A.w, h: A.h - ph }; }
        const rowH = P.h * (P.desc ? 1.5 : 1) + P.gap, n = Math.max(1, Math.floor((B.h + P.gap) / rowH));
        for (let r = 0; r < n; r++) {
          const top = B.y + r * rowH, base = top + P.h;
          g.hline(B.x, B.x + B.w, top, { c: P.ink2, w: 0.35 });
          g.hline(B.x, B.x + B.w, top + P.h * (1 - P.mid), { c: P.ink, w: 0.25, dash: [2, 1.5] });
          g.hline(B.x, B.x + B.w, base, { c: P.baseCol, w: 0.4 });
          if (P.desc) g.hline(B.x, B.x + B.w, base + P.h * 0.5, { c: P.ink, w: 0.2, dash: [0.4, 1.2] });
          if (P.slantGuide) g.clip(B.x, top, B.w, P.h, () => g.lines(angledLines({ x: B.x, y: top, w: B.w, h: P.h }, -90 + P.slant, P.h * 0.6), { c: P.ink, w: 0.1, a: 0.6 }));
        }
        return `${n} rows: letters ${fmtLen(P.h, P)} tall, x-height (midline) ${fmtLen(P.h * P.mid, P)}.`;
      }, { page: { ink: '#7fa8d8', ink2: '#3a6ea5' } });
    defTemplate(52, 'seyes', 'Seyès (French-ruled)', 'Lined writing',
      'The French school grid: heavy lines every 8 mm, three fine lines between them at 2 mm, verticals every 8 mm and a red margin.',
      [pLen('big', 'Heavy line spacing', 8, 4, 12), pInt('fine', 'Fine lines between', 3, 1, 5), pLen('marginX', 'Margin from the left', 40, 0, 80), pW('w', 'Fine weight', 0.12), pW('wMajor', 'Heavy weight', 0.3)],
      (g, P, A) => {
        const fineS = P.big / (P.fine + 1), fine = [], heavy = [], vert = [];
        const ny = Math.floor(A.h / P.big), nx = Math.floor(A.w / P.big);
        for (let j = 0; j <= ny; j++) { const y = A.y + j * P.big; heavy.push([A.x, y, A.x + A.w, y]); if (j < ny) for (let k = 1; k <= P.fine; k++) fine.push([A.x, y + k * fineS, A.x + A.w, y + k * fineS]); }
        for (let i = 0; i <= nx; i++) vert.push([A.x + i * P.big, A.y, A.x + i * P.big, A.y + ny * P.big]);
        g.layer('Fine lines', () => g.lines(fine, { c: P.ink, w: P.w }));
        g.layer('Heavy lines', () => g.lines(heavy.concat(vert), { c: P.ink2, w: P.wMajor }));
        if (P.marginX > 0) marginLine(g, P, { x: A.x, y: A.y, w: 0, h: ny * P.big }, A.x + P.marginX, { c: '#e05a7a', w: 0.35 });
        return `${ny} heavy lines ${fmtLen(P.big, P)} apart with fine lines every ${fmtLen(fineS, P)}.`;
      }, { page: { ink: '#b9a6d8', ink2: '#7d66b5', ml: 0, mr: 0 } });
    defTemplate(53, 'steno', 'Shorthand (steno) pad', 'Lined writing',
      'A 6 × 9 in steno pad: ruled lines split into two columns by a centre rule, with a head band.',
      [pLen('s', 'Line spacing', 8.47, 5, 12), pLen('head', 'Head band', 18, 0, 40), pCol('ruleCol', 'Centre rule colour', '#d9534f'), pBool('topBind', 'Spiral binding marks at the top', true)],
      (g, P, A, i, ctx) => {
        const R = { x: A.x, y: A.y + P.head, w: A.w, h: A.h - P.head };
        const ys = ruledLines(g, P, R, P.s, { first: 0, w: 0.2 });
        g.vline(A.x + A.w / 2, A.y + P.head - 6, A.y + A.h, { c: P.ruleCol, w: 0.35 });
        if (P.topBind) { const segs = []; for (let x = 8; x < ctx.W - 4; x += 6.35) segs.push([x, 3, x, 6]); g.lines(segs, { c: '#bbbbbb', w: 0.6, cap: 'round' }); }
        return `${ys.length} lines ${fmtLen(P.s, P)} apart in two columns.`;
      }, { page: { page: 'Custom', cw: 152.4, ch: 228.6, units: 'in', ink: '#7fb49a', mt: 6, mb: 6, ml: 6, mr: 6, paper: '#f4f7e6', fillPaper: true } });
    defTemplate(54, 'shorthand', 'Gregg- or Pitman-ruled', 'Lined writing',
      'Line spacing set for a shorthand system; Pitman sheets can show faint position lines above and below each line.',
      [pSel('system', 'System', 'gregg', [['gregg', 'Gregg (≈ 8.5 mm)'], ['pitman', 'Pitman (≈ 9 mm, position lines)'], ['teeline', 'Teeline (≈ 8 mm)']]), pBool('centre', 'Centre rule', true), pBool('positions', 'Position lines (Pitman)', true), pNum('scale', 'Spacing adjustment', 1, 0.7, 1.5, 0.01, '×')],
      (g, P, A) => {
        const s = { gregg: 8.5, pitman: 9, teeline: 8 }[P.system] * P.scale;
        const ys = ruledLines(g, P, A, s, { first: s * 0.6, w: 0.22 });
        if (P.system === 'pitman' && P.positions) g.lines(ys.flatMap(y => [[A.x, y - s / 3, A.x + A.w, y - s / 3]]), { c: P.ink, w: 0.08, dash: [0.5, 1] });
        if (P.centre) g.vline(A.x + A.w / 2, A.y, A.y + A.h, { c: '#d9534f', w: 0.3 });
        return `${P.system[0].toUpperCase() + P.system.slice(1)} ruling: ${ys.length} lines ${fmtLen(s, P)} apart.`;
      }, { page: { page: 'Custom', cw: 152.4, ch: 228.6, ink: '#88aa88' } });
    defTemplate(55, 'cornell', 'Cornell notes', 'Lined writing',
      'A narrow cue column on the left, a wide notes area, and a summary box at the foot, with a topic and date line.',
      [pNum('cue', 'Cue column (share of width)', 0.3, 0.15, 0.45, 0.01), pNum('summary', 'Summary box (share of height)', 0.2, 0.1, 0.35, 0.01), pLen('s', 'Line spacing', 7.1, 4, 12), pBool('cueLines', 'Lines in the cue column', false), pBool('sumLines', 'Lines in the summary', true)],
      (g, P, A) => {
        const top = A.y + 12, sumH = (A.h - 12) * P.summary, cueW = A.w * P.cue, notesB = A.y + A.h - sumH;
        g.field(A.x, A.y + 5, A.w * 0.6, 'Topic', { size: 3 }); g.field(A.x + A.w * 0.65, A.y + 5, A.w * 0.35, 'Date', { size: 3 });
        g.hline(A.x, A.x + A.w, top, { c: P.ink2, w: 0.5 });
        g.vline(A.x + cueW, top, notesB, { c: P.ink2, w: 0.5 });
        g.hline(A.x, A.x + A.w, notesB, { c: P.ink2, w: 0.5 });
        const N = { x: A.x + (P.cueLines ? 0 : cueW), y: top, w: A.w - (P.cueLines ? 0 : cueW), h: notesB - top - 1 };
        const ys = ruledLines(g, P, N, P.s, { w: 0.15 });
        if (P.sumLines) ruledLines(g, P, { x: A.x, y: notesB + 6, w: A.w, h: sumH - 7 }, P.s, { w: 0.15 });
        g.text('Cues / questions', A.x + 1, top + 4, { size: 2.4, italic: true, c: P.ink2 }); g.text('Notes', A.x + cueW + 2, top + 4, { size: 2.4, italic: true, c: P.ink2 }); g.text('Summary', A.x + 1, notesB + 4, { size: 2.4, italic: true, c: P.ink2 });
        return `Cue column ${fmtLen(cueW, P)}; ${ys.length} note lines; summary ${fmtLen(sumH, P)} deep.`;
      }, { page: { page: 'Letter', ink: '#9fbad6', ink2: '#3a5f8a' } });

    /* ---------------- 56–65 calligraphy ---------------- */
    // Rows of guide lines from nib widths: returns rows [{top, base}]
    function nibRows(g, P, A, nib, asc, x, desc, gapNib, o) {
      o = o || {};
      const ladderW = nib * 2.5, L = o.rtl ? { x: A.x, y: A.y, w: A.w - ladderW, h: A.h } : { x: A.x + ladderW, y: A.y, w: A.w - ladderW, h: A.h };
      const rowH = (asc + x + desc + gapNib) * nib, n = Math.max(1, Math.floor((A.h + gapNib * nib) / rowH));
      const rows = [];
      for (let r = 0; r < n; r++) {
        const top = A.y + r * rowH, xl = top + asc * nib, base = xl + x * nib, dl = base + desc * nib;
        g.hline(L.x, L.x + L.w, top, { c: P.ink, w: 0.15 }); g.hline(L.x, L.x + L.w, xl, { c: P.ink2, w: 0.25 });
        g.hline(L.x, L.x + L.w, base, { c: P.ink2, w: 0.4 }); g.hline(L.x, L.x + L.w, dl, { c: P.ink, w: 0.15 });
        if (o.capNib) g.hline(L.x, L.x + L.w, base - o.capNib * nib, { c: P.ink, w: 0.12, dash: [1, 1] });
        // nib ladder: alternating squares, as made by stepping the pen
        const lx = o.rtl ? A.x + A.w - ladderW + nib * 0.6 : A.x + nib * 0.2, total = asc + x + desc;
        for (let k = 0; k < total; k++) g.fillRect(lx + (k % 2) * nib * 0.9, top + k * nib, nib, nib, '#555555', 0.85);
        if (o.angle != null && o.slantStep) g.clip(L.x, top, L.w, dl - top, () => g.lines(angledLines({ x: L.x, y: top, w: L.w, h: dl - top }, -90 + o.angle, o.slantStep * Math.cos(o.angle * DEG)), { c: P.ink, w: 0.1, a: 0.6 }));
        if (o.penAngle != null) { const a = -o.penAngle * DEG, cx = L.x + 8, cy = base - x * nib / 2; g.line(cx - 4 * Math.cos(a), cy - 4 * Math.sin(a), cx + 4 * Math.cos(a), cy + 4 * Math.sin(a), { c: '#c0504d', w: 0.3 }); }
        rows.push({ top, base, xl, dl });
      }
      return rows;
    }
    const NIB_COMMON = [pLen('nib', 'Nib width', 3.8, 0.5, 15), pNum('gapNib', 'Gap between rows (nib widths)', 2, 0, 10, 0.5), pDeg('slant', 'Slant', 5, 0, 60, 0.5), pLen('slantStep', 'Slant line spacing', 12, 3, 40)];
    defTemplate(56, 'calligraphy', 'Calligraphy guide paper', 'Calligraphy',
      'Guidelines measured in nib widths: ascender, x-height, baseline and descender, a nib ladder, slant lines and a pen-angle mark.',
      [pNum('x', 'x-height (nib widths)', 5, 2, 12, 0.5), pNum('asc', 'Ascender (nib widths)', 3, 0, 8, 0.5), pNum('desc', 'Descender (nib widths)', 3, 0, 8, 0.5), pNum('cap', 'Cap height (nib widths)', 7, 0, 12, 0.5), pDeg('penAngle', 'Pen angle mark', 30, 0, 90, 1)].concat(NIB_COMMON),
      (g, P, A) => { const rows = nibRows(g, P, A, P.nib, P.asc, P.x, P.desc, P.gapNib, { capNib: P.cap, angle: P.slant, slantStep: P.slantStep, penAngle: P.penAngle }); return `${rows.length} rows; x-height ${P.x} nibs = ${fmtLen(P.x * P.nib, P)} with a ${fmtLen(P.nib, P)} nib.`; },
      { page: { ink: '#9fb4c8', ink2: '#4a6a8a' } });
    defTemplate(57, 'copperplate', 'Copperplate / Spencerian practice', 'Calligraphy',
      'Pointed-pen guides in the classic 3 : 2 : 3 ratio with slant lines at 55° from the baseline.',
      [pLen('x', 'x-height', 7, 2, 20), pNum('ratioA', 'Ascender ÷ x-height', 1.5, 0.5, 4, 0.1), pNum('ratioD', 'Descender ÷ x-height', 1.5, 0.5, 4, 0.1), pDeg('angle', 'Slant angle from the baseline', 55, 45, 90, 0.5), pLen('slantStep', 'Slant line spacing', 6, 2, 20), pLen('gap', 'Gap between rows', 0, 0, 20)],
      (g, P, A) => {
        const a = P.x * P.ratioA, d = P.x * P.ratioD, rowH = a + P.x + d + P.gap, n = Math.max(1, Math.floor((A.h + P.gap) / rowH));
        for (let r = 0; r < n; r++) {
          const top = A.y + r * rowH, R = { x: A.x, y: top, w: A.w, h: a + P.x + d };
          g.hline(A.x, A.x + A.w, top, { c: P.ink, w: 0.15 }); g.hline(A.x, A.x + A.w, top + a, { c: P.ink2, w: 0.3 }); g.hline(A.x, A.x + A.w, top + a + P.x, { c: P.ink2, w: 0.4 }); g.hline(A.x, A.x + A.w, top + a + P.x + d, { c: P.ink, w: 0.15 });
          g.clip(R.x, R.y, R.w, R.h, () => g.lines(angledLines(R, -P.angle, P.slantStep * Math.sin(P.angle * DEG)), { c: P.ink, w: 0.1 }));
        }
        return `${n} rows; ratio ${P.ratioA} : 1 : ${P.ratioD}; slant lines at ${P.angle}° (${90 - P.angle}° from upright).`;
      }, { page: { ink: '#a8bccf', ink2: '#4b6a8c' } });
    defTemplate(58, 'genko-yoshi', 'Genkō yōshi', 'Calligraphy',
      'The Japanese manuscript sheet: columns of squares written top to bottom, right to left, with narrow furigana columns and a centre fold band.',
      [pInt('cols', 'Columns', 20, 5, 40), pInt('rows', 'Squares per column', 20, 5, 40), pNum('ruby', 'Furigana column (× square)', 0.35, 0, 0.8, 0.05), pBool('fold', 'Centre fold band', true), pBool('counts', 'Count marks every 10 squares', true), pCol('gCol', 'Grid colour', '#d0605a')],
      (g, P, A) => {
        const foldW = P.fold ? 1.2 : 0, unitsW = P.cols * (1 + P.ruby) + foldW, s = Math.min(A.w / unitsW, A.h / P.rows);
        const W = s * unitsW, H = s * P.rows, x0 = A.x + (A.w - W) / 2, y0 = A.y + (A.h - H) / 2, st = { c: P.gCol, w: 0.2 };
        g.rect(x0, y0, W, H, { c: P.gCol, w: 0.5 });
        let x = x0 + W;
        for (let c = 0; c < P.cols; c++) {
          if (P.fold && c === P.cols / 2) { x -= foldW * s; g.vline(x, y0, y0 + H, st); g.circle(x + foldW * s / 2, y0 + H / 2, s * 0.2, st); }
          x -= s; const segs = [[x, y0, x, y0 + H]];
          for (let r = 1; r < P.rows; r++) segs.push([x, y0 + r * s, x + s, y0 + r * s]);
          g.lines(segs, st);
          x -= s * P.ruby; if (P.ruby) g.vline(x, y0, y0 + H, st);
          if (P.counts && (c + 1) % 10 === 0) g.text(String((c + 1) * P.rows), x + s * (P.ruby + 0.5), y0 + H + 3.5, { size: 2, align: 'center', c: P.gCol });
        }
        return `${P.cols} × ${P.rows} = ${P.cols * P.rows} squares of ${fmtLen(s, P)}.`;
      }, { page: { orient: 'landscape', page: 'B4' } });
    function drawCharSquares(g, P, A, diag) {
      const pin = P.pinyin ? P.s * 0.6 : 0, rowH = P.s + pin + P.gap;
      const cols = Math.max(1, Math.floor(A.w / P.s)), rows = Math.max(1, Math.floor((A.h + P.gap) / rowH));
      const x0 = A.x + (A.w - cols * P.s) / 2, guide = { c: P.gCol, w: 0.15, dash: [1, 1] }, outer = { c: P.gCol, w: 0.4 };
      for (let r = 0; r < rows; r++) {
        const y = A.y + r * rowH + pin;
        if (pin) { const q = pin / 3; for (let k = 0; k <= 3; k++) g.hline(x0, x0 + cols * P.s, y - pin + k * q, { c: P.gCol, w: k === 2 ? 0.25 : 0.12 }); }
        const segs = [], gl = [];
        for (let c = 0; c <= cols; c++) segs.push([x0 + c * P.s, y, x0 + c * P.s, y + P.s]);
        segs.push([x0, y, x0 + cols * P.s, y], [x0, y + P.s, x0 + cols * P.s, y + P.s]);
        for (let c = 0; c < cols; c++) { const x = x0 + c * P.s; gl.push([x + P.s / 2, y, x + P.s / 2, y + P.s], [x, y + P.s / 2, x + P.s, y + P.s / 2]); if (diag) gl.push([x, y, x + P.s, y + P.s], [x + P.s, y, x, y + P.s]); }
        g.lines(gl, guide); g.lines(segs, outer);
      }
      return `${rows} rows × ${cols} squares of ${fmtLen(P.s, P)}.`;
    }
    const CHAR_PARAMS = [pLen('s', 'Square size', 18, 6, 60), pLen('gap', 'Gap between rows', 0, 0, 20), pBool('pinyin', 'Four-line pinyin band above each row', false), pCol('gCol', 'Grid colour', '#3c9a5a')];
    defTemplate(59, 'tianzige', 'Tianzige (田字格)', 'Calligraphy', 'Squares for Chinese characters, each divided into quarters by dashed centre lines.', CHAR_PARAMS, (g, P, A) => drawCharSquares(g, P, A, false));
    defTemplate(60, 'mizige', 'Mi-zi-ge (米字格)', 'Calligraphy', 'Like Tianzige, with diagonal guides added so each square shows the 米 shape.', CHAR_PARAMS, (g, P, A) => drawCharSquares(g, P, A, true), { page: { gCol: '#c0504d' } });
    defTemplate(61, 'arabic-hebrew', 'Arabic / Hebrew calligraphy paper', 'Calligraphy',
      'Guides ruled for right-to-left writing, measured with rhombic pen dots (nuqta) stacked at the right edge. Teachers and old masters differ by a dot or more, so you can set the alif height yourself.',
      [pSel('script', 'Script', 'naskh', [['naskh', 'Arabic Naskh (alif 5 dots)'], ['thuluth', 'Arabic Thuluth (alif 8 dots)'], ['ruqah', "Arabic Ruq'ah (alif 3 dots)"], ['hebrew', 'Hebrew square script (4 nib widths)']]), pLen('nib', 'Pen (nib) width', 3, 0.8, 12), pNum('gapNib', 'Gap between rows (dots)', 3, 0, 10, 0.5), pInt('alif', 'Alif height in dots (0 = the number beside the script)', 0, 0, 12)],
      (g, P, A) => {
        const spec = { naskh: [2, 3, 3], thuluth: [4, 4, 4], ruqah: [1, 2, 2], hebrew: [1, 4, 1] }[P.script]; // the same heights as sheet 215
        if (P.alif && P.script !== 'hebrew') { spec[0] = Math.max(0, P.alif - spec[1]); spec[1] = Math.min(spec[1], P.alif); }
        const rows = nibRows(g, P, A, P.nib, spec[0], spec[1], spec[2], P.gapNib, { rtl: true });
        return `${rows.length} rows; ${P.script === 'hebrew' ? 'letter body' : 'alif'} height ${spec[0] + spec[1]} dots = ${fmtLen((spec[0] + spec[1]) * P.nib, P)}. Write from the right; the dot ladder is on the right edge.`;
      }, { page: { ink: '#b6a58a', ink2: '#7a5a2a' } });
    defTemplate(62, 'blackletter', 'Blackletter (Gothic) guide paper', 'Calligraphy',
      'Compact Textura guides: x-height of about 5 nib widths, short ascenders and descenders, steep pen angle and an upright slant.',
      [pNum('x', 'x-height (nib widths)', 5, 3, 8, 0.5), pNum('asc', 'Ascender (nib widths)', 2, 0, 5, 0.5), pNum('desc', 'Descender (nib widths)', 2, 0, 5, 0.5), pDeg('penAngle', 'Pen angle', 40, 20, 60, 1)].concat(NIB_COMMON.map(p => (p.k === 'slant' ? pDeg('slant', 'Slant', 0, 0, 15, 0.5) : p))),
      (g, P, A) => { const rows = nibRows(g, P, A, P.nib, P.asc, P.x, P.desc, P.gapNib, { angle: P.slant, slantStep: P.slantStep, penAngle: P.penAngle }); return `${rows.length} rows; x-height ${fmtLen(P.x * P.nib, P)}; pen at ${P.penAngle}°.`; },
      { page: { ink: '#b0a0a0', ink2: '#6a3a3a', nib: 4 } });
    defTemplate(63, 'brush-drills', 'Brush lettering drills', 'Calligraphy',
      'Guide rows with faint drill shapes to trace: thin upstrokes, heavy downstrokes, ovals, compound curves and loops.',
      [pLen('x', 'x-height', 12, 5, 30), pNum('ratioA', 'Ascender ÷ x-height', 1, 0, 2, 0.1), pDeg('angle', 'Slant from the baseline', 75, 55, 90, 1), pSel('drill', 'Drill', 'mix', [['mix', 'A row of each'], ['under', 'Underturns'], ['over', 'Overturns'], ['oval', 'Ovals'], ['compound', 'Compound curves'], ['loop', 'Ascending loops']]),
        pNum('a', 'Drill shape strength', 0.35, 0.05, 1, 0.05), pLen('pitch', 'Shape spacing', 10, 4, 30)],
      (g, P, A) => {
        const a = P.x * P.ratioA, rowH = a + P.x * 1.6 + 4, n = Math.max(1, Math.floor(A.h / rowH)), kinds = ['under', 'over', 'oval', 'compound', 'loop'];
        const sl = Math.tan((90 - P.angle) * DEG);
        for (let r = 0; r < n; r++) {
          const top = A.y + r * rowH, xl = top + a, base = xl + P.x;
          g.hline(A.x, A.x + A.w, top, { c: P.ink, w: 0.12 }); g.hline(A.x, A.x + A.w, xl, { c: P.ink2, w: 0.25 }); g.hline(A.x, A.x + A.w, base, { c: P.ink2, w: 0.4 });
          const kind = P.drill === 'mix' ? kinds[r % 5] : P.drill, X = P.x, shapes = [];
          for (let x = A.x + 4; x + P.pitch < A.x + A.w - 2; x += P.pitch) {
            const pts = [], sk = (px, py) => [px + (base - py) * sl, py];
            const w = P.pitch * 0.62, U = t => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)); // half-ellipse profile
            if (kind === 'oval') for (let i = 0; i <= 36; i++) { const t = i / 36 * TAU; pts.push(sk(x + w / 2 + w / 2 * Math.cos(t), xl + X / 2 - X / 2 * Math.sin(t))); }
            else if (kind === 'loop') for (let i = 0; i <= 48; i++) { const th = i / 48 * TAU; pts.push(sk(x + w * th / TAU - w * 0.3 * Math.sin(th), base - (a + X) * (1 - Math.cos(th)) / 2)); }
            else if (kind === 'compound') { for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(sk(x + w / 2 * t, base - X * U(t))); } for (let i = 1; i <= 24; i++) { const t = 0.5 + i / 48; pts.push(sk(x + w / 2 + w / 2 * (i / 24), xl + X * U(t))); } } // overturn, then the rising half of an underturn
            else for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(sk(x + w * t, kind === 'under' ? xl + X * U(t) : base - X * U(t))); }
            shapes.push(pts);
          }
          g.polys(shapes, { c: '#777777', w: 0.9, a: P.a, cap: 'round', join: 'round' });
          g.text(kind, A.x + A.w, top + 2.5, { size: 2, align: 'right', italic: true, c: P.ink2 });
        }
        return `${n} rows; x-height ${fmtLen(P.x, P)}, slant ${P.angle}°. Press down for thick strokes, lighten for thin upstrokes.`;
      }, { page: { orient: 'landscape', ink: '#b8c4d0', ink2: '#5a7590' } });
    defTemplate(64, 'celtic-grid', 'Celtic knotwork grid', 'Calligraphy',
      'The construction-dot method: a primary dot grid, secondary dots at cell centres, and faint diagonals along which the cords run.',
      [pLen('cell', 'Primary grid spacing', 12, 4, 40), pBool('secondary', 'Secondary (centre) dots', true), pBool('diagonals', 'Faint diagonal guides', true), pBool('border', 'Border line', true), pNum('dot', 'Primary dot size', 1, 0.3, 3, 0.1, 'mm')],
      (g, P, A) => {
        const nx = Math.floor(A.w / P.cell), ny = Math.floor(A.h / P.cell), x0 = A.x + (A.w - nx * P.cell) / 2, y0 = A.y + (A.h - ny * P.cell) / 2;
        const B = { x: x0, y: y0, w: nx * P.cell, h: ny * P.cell };
        if (P.diagonals) g.clip(B.x, B.y, B.w, B.h, () => g.lines(angledLines(B, 45, P.cell / SQRT2 , x0, y0).concat(angledLines(B, -45, P.cell / SQRT2, x0, y0)), { c: P.ink, w: 0.1, a: 0.6 }));
        const prim = [], sec = [];
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) prim.push([x0 + i * P.cell, y0 + j * P.cell]);
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) sec.push([x0 + (i + 0.5) * P.cell, y0 + (j + 0.5) * P.cell]);
        g.dots(prim, P.dot / 2, P.ink2); if (P.secondary) g.dots(sec, P.dot / 3.5, P.ink);
        if (P.border) g.rect(B.x - P.cell / 2, B.y - P.cell / 2, B.w + P.cell, B.h + P.cell, { c: P.ink2, w: 0.25 });
        return `${nx} × ${ny} cells of ${fmtLen(P.cell, P)}; cords cross at the secondary dots on 45° lines.`;
      }, { page: { ink: '#9ab79a', ink2: '#3d6b3d' } });
    defTemplate(65, 'islamic-grid', 'Islamic geometric pattern grid', 'Calligraphy',
      'Repeating construction cells for 8-, 10- or 12-fold star patterns: circle, radial divisions, polygons and the star lines that the pattern is drawn from.',
      [pSel('fold', 'Symmetry', '8', [['8', '8-fold'], ['10', '10-fold'], ['12', '12-fold'], ['6', '6-fold']]), pLen('cell', 'Repeat cell size', 60, 20, 200), pBool('radials', 'Radial lines', true), pBool('polygon', 'Inscribed polygons', true),
        pBool('stars', 'Star lines {n/k}', true), pInt('skip', 'Star skip k', 3, 2, 5), pBool('cellBox', 'Cell boundaries', true), pNum('a', 'Line strength', 0.7, 0.1, 1, 0.05)],
      (g, P, A) => {
        const n = +P.fold, s = P.cell, nx = Math.max(1, Math.floor(A.w / s)), ny = Math.max(1, Math.floor(A.h / s));
        const x0 = A.x + (A.w - nx * s) / 2, y0 = A.y + (A.h - ny * s) / 2, k = Math.min(P.skip, Math.floor((n - 1) / 2));
        const circles = [], rad = [], poly = [], star = [];
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const cx = x0 + (i + 0.5) * s, cy = y0 + (j + 0.5) * s, R = s / 2;
          circles.push([cx, cy, R]);
          const pts = Array.from({ length: n }, (_, q) => { const a = (-90 + 180 / n + 360 * q / n) * DEG; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
          pts.forEach((p, q) => { rad.push([cx, cy, cx + R * Math.cos((-90 + 360 * q / n) * DEG), cy + R * Math.sin((-90 + 360 * q / n) * DEG)]); poly.push([...p, ...pts[(q + 1) % n]]); star.push([...p, ...pts[(q + k) % n]]); });
        }
        const o = { c: P.ink, w: 0.12, a: P.a };
        if (P.cellBox) g.grid({ x: x0, y: y0, w: nx * s, h: ny * s }, s, s, { minor: { c: P.ink2, w: 0.2, a: P.a }, align: 'start' });
        g.layer('Circles', () => g.circles(circles, o));
        if (P.radials) g.layer('Radials', () => g.lines(rad, { c: P.ink, w: 0.08, a: P.a, dash: [1, 1] }));
        if (P.polygon) g.layer('Polygons', () => g.lines(poly, o));
        if (P.stars) g.layer('Star lines', () => g.lines(star, { c: P.ink2, w: 0.2, a: P.a }));
        return `${nx * ny} cells of ${fmtLen(s, P)}; ${n}-fold, star {${n}/${k}} with points ${(360 / n).toFixed(1)}° apart.`;
      }, { page: { ink: '#a8b8c8', ink2: '#5a7590' } });

    /* ---------------- 66–74 writing, stories, stage ---------------- */
    const STRUCTURES = {
      three: ['Opening image', 'Inciting incident', 'Turn into Act II', 'Midpoint', 'All is lost', 'Climax', 'Resolution'],
      hero: ['Ordinary world', 'Call to adventure', 'Refusal', 'Meeting the mentor', 'Crossing the threshold', 'Tests, allies, enemies', 'Approach', 'Ordeal', 'Reward', 'The road back', 'Resurrection', 'Return with the elixir'],
      cat: ['Opening image', 'Theme stated', 'Set-up', 'Catalyst', 'Debate', 'Break into two', 'B story', 'Fun and games', 'Midpoint', 'Bad guys close in', 'All is lost', 'Dark night of the soul', 'Break into three', 'Finale', 'Final image'],
      seven: ['Hook', 'Plot turn 1', 'Pinch 1', 'Midpoint', 'Pinch 2', 'Plot turn 2', 'Resolution'],
      five: ['Exposition', 'Rising action', 'Climax', 'Falling action', 'Denouement']
    };
    defTemplate(66, 'novel-plot', 'Novel plotting sheet', 'Writing & stories',
      'A timeline of acts with turning points marked, and a box for each beat of the chosen story structure.',
      [pSel('structure', 'Structure', 'three', [['three', 'Three acts'], ['five', 'Five-part (Freytag)'], ['seven', 'Seven-point'], ['hero', "Hero's journey (12)"], ['cat', 'Fifteen beats']]), pText('custom', 'Or your own beats (comma separated)', ''), pInt('lines', 'Lines in each box', 3, 0, 10), pBool('timeline', 'Timeline with percentages', true)],
      (g, P, A) => {
        const beats = P.custom.trim() ? P.custom.split(',').map(s => s.trim()).filter(Boolean) : STRUCTURES[P.structure];
        let top = A.y;
        if (P.timeline) {
          const y = A.y + 8; g.line(A.x, y, A.x + A.w, y, { c: P.textCol, w: 0.5 });
          const acts = P.structure === 'five' ? [0, 0.2, 0.45, 0.55, 0.8, 1] : [0, 0.25, 0.5, 0.75, 1];
          acts.forEach(f => { g.vline(A.x + f * A.w, y - 2.5, y + 2.5, { c: P.textCol, w: 0.4 }); g.text(`${Math.round(f * 100)}%`, A.x + f * A.w, y + 6, { size: 2.2, align: 'center' }); });
          beats.forEach((b, i) => { const x = A.x + A.w * i / Math.max(1, beats.length - 1); g.circle(x, y, 1.2, { c: P.ink2, w: 0.3 }, '#ffffff'); g.text(String(i + 1), x, y - 2.5, { size: 2, align: 'center', c: P.ink2 }); });
          top = A.y + 16;
        }
        const cells = fillCells({ x: A.x, y: top, w: A.w, h: A.y + A.h - top }, beats.length, beats.length > 8 ? 3 : 2, 3);
        cells.forEach((cl, i) => g.box(cl.x, cl.y, cl.w, cl.h, `${i + 1}. ${beats[i]}`, { size: 2.6, bold: true, lines: P.lines ? (cl.h - 6) / (P.lines + 0.5) : 0, first: 8 }));
        return `${beats.length} beats.`;
      }, { page: { orient: 'landscape', ink2: '#7a4a2a' } });
    defTemplate(67, 'character-profile', 'Character profile template', 'Writing & stories',
      'A portrait box, name fields and labelled boxes for appearance, history, goals, fears and voice.',
      [pText('boxes', 'Boxes (comma separated)', 'Appearance, Personality, History, Goals, Fears, Strengths & flaws, Relationships, Voice & speech, Arc'), pBool('portrait', 'Portrait box', true), pLen('s', 'Line spacing in boxes', 6.5, 0, 12), pText('quick', 'Quick fields (comma separated)', 'Name, Age, Role, Home')],
      (g, P, A) => {
        const quick = P.quick.split(',').map(s => s.trim()).filter(Boolean), names = P.boxes.split(',').map(s => s.trim()).filter(Boolean);
        const ph = P.portrait ? Math.min(55, A.h * 0.25) : 0;
        if (P.portrait) g.box(A.x, A.y, ph * 0.8, ph, 'Portrait', { size: 2.4 });
        quick.forEach((q, i) => g.field(A.x + (P.portrait ? ph * 0.8 + 5 : 0), A.y + 6 + i * 8, A.w - (P.portrait ? ph * 0.8 + 5 : 0), q, { size: 3 }));
        const top = A.y + Math.max(ph, quick.length * 8 + 4) + 5;
        fillCells({ x: A.x, y: top, w: A.w, h: A.y + A.h - top }, names.length, 2, 3).forEach((cl, i) => g.box(cl.x, cl.y, cl.w, cl.h, names[i], { size: 2.8, bold: true, lines: P.s, first: 9 }));
        return `${names.length} boxes and ${quick.length} quick fields.`;
      }, { page: { ink2: '#5a3a2a' } });
    const FEET = { iamb: 'ua', trochee: 'au', anapest: 'uua', dactyl: 'auu', spondee: 'aa', amphibrach: 'uau' };
    defTemplate(68, 'poetry-metre', 'Poetry metre paper', 'Writing & stories',
      'Writing lines with syllable ticks and stress marks above (˘ unstressed, ¯ stressed), set by foot and number of feet.',
      [pSel('foot', 'Foot', 'iamb', Object.keys(FEET).map(k => [k, k[0].toUpperCase() + k.slice(1) + ` (${FEET[k].replace(/u/g, '˘').replace(/a/g, '¯')})`])), pInt('feet', 'Feet per line', 5, 1, 8), pLen('s', 'Line spacing', 14, 8, 30), pBool('marks', 'Stress marks', true), pBool('bars', 'Foot dividers', true), pBool('numbers', 'Line numbers', true), pInt('stanza', 'Gap after every n lines (0 = none)', 4, 0, 14)],
      (g, P, A) => {
        const pat = FEET[P.foot].repeat(P.feet), n = pat.length, x0 = A.x + (P.numbers ? 8 : 0), W = A.x + A.w - x0;
        let y = A.y + P.s, line = 0;
        while (y <= A.y + A.h) {
          line++;
          g.hline(x0, x0 + W, y, { c: P.ink, w: 0.25 });
          if (P.numbers) g.text(String(line), A.x + 5, y, { size: 2.4, align: 'right', c: P.ink2 });
          for (let i = 0; i < n; i++) {
            const cx = x0 + (i + 0.5) * W / n, my = y - P.s * 0.62;
            g.vline(cx, y - 1.2, y, { c: P.ink, w: 0.15 });
            if (P.marks) { if (pat[i] === 'u') g.arc(cx, my - 1, 1.1, 0.15 * Math.PI, 0.85 * Math.PI, { c: P.ink2, w: 0.25 }); else g.hline(cx - 1.2, cx + 1.2, my, { c: P.ink2, w: 0.35 }); }
            if (P.bars && i && i % FEET[P.foot].length === 0) g.vline(x0 + i * W / n, my - 2, my + 1, { c: P.ink2, w: 0.2 });
          }
          y += P.s + (P.stanza && line % P.stanza === 0 ? P.s * 0.6 : 0);
        }
        const names = ['', 'monometer', 'dimeter', 'trimeter', 'tetrameter', 'pentameter', 'hexameter', 'heptameter', 'octameter'];
        return `${P.foot[0].toUpperCase() + P.foot.slice(1)} ${names[P.feet]}: ${n} syllables per line, ${line} lines.`;
      }, { page: { ink: '#9fb4c8', ink2: '#7a4a6a' } });
    defTemplate(69, 'book-dummy', 'Book dummy / imposition sheet', 'Writing & stories',
      'Thumbnail page spreads numbered in reading order, or printer spreads imposed for a saddle-stitched booklet.',
      [pInt('pages', 'Pages in the book', 32, 4, 96), pSel('kind', 'Layout', 'reading', [['reading', 'Reading spreads (as the reader sees them)'], ['printer', 'Printer spreads (saddle stitch)']]), pSel('aspect', 'Page shape', '2:3', ASPECTS.map(a => [a[0], a[1]])), pInt('perRow', 'Spreads per row', 3, 1, 6)],
      (g, P, A) => {
        const N = Math.ceil(P.pages / 4) * 4, asp = aspectOf(P.aspect);
        let spreads = [];
        if (P.kind === 'reading') { spreads.push([null, 1]); for (let p = 2; p <= N; p += 2) spreads.push([p, p + 1 <= N ? p + 1 : null]); }
        else for (let i = 0; i < N / 2; i++) spreads.push(i % 2 === 0 ? [N - i, i + 1] : [i + 1, N - i]);
        spreads = spreads.filter(s => s[0] || s[1]);
        const cells = fitCells(A, spreads.length, asp * 2, 5, Math.min(P.perRow, spreads.length));
        cells.forEach((cl, i) => {
          const [l, r] = spreads[i], w = cl.w / 2;
          [[l, cl.x], [r, cl.x + w]].forEach(([pg, x]) => { if (pg == null) return; g.rect(x, cl.y, w, cl.h, { c: P.textCol, w: 0.3 }); g.text(String(pg), x + w / 2, cl.y + cl.h - 2, { size: 2.4, align: 'center' }); });
          g.vline(cl.x + w, cl.y, cl.y + cl.h, { c: P.ink2, w: 0.5 });
          if (P.kind === 'printer') g.text(`sheet ${Math.floor(i / 2) + 1} ${i % 2 ? 'back' : 'front'}`, cl.x, cl.y - 1, { size: 2, c: P.ink2 });
        });
        return `${N} pages${N !== P.pages ? ` (rounded up from ${P.pages} to a multiple of 4)` : ''} on ${N / 4} folded sheets.`;
      }, { page: { orient: 'landscape', ink2: '#8a5a2a' } });
    defTemplate(70, 'haiku', 'Haiku / tanka grid', 'Writing & stories',
      'Poems laid out as rows of syllable boxes: 5-7-5 for haiku, 5-7-5-7-7 for tanka, or your own pattern.',
      [pSel('form', 'Form', 'haiku', [['haiku', 'Haiku 5-7-5'], ['tanka', 'Tanka 5-7-5-7-7'], ['cinquain', 'Cinquain 2-4-6-8-2'], ['custom', 'Custom']]), pText('pattern', 'Custom pattern (dash separated)', '5-7-5'), pInt('count', 'Poems per page', 4, 1, 12), pLen('box', 'Syllable box size', 8, 4, 16), pBool('titleLine', 'Title line', true)],
      (g, P, A) => {
        const pat = (P.form === 'custom' ? P.pattern : { haiku: '5-7-5', tanka: '5-7-5-7-7', cinquain: '2-4-6-8-2' }[P.form]).split('-').map(Number).filter(n => n > 0 && n < 40);
        const maxS = Math.max(...pat), b = P.box, pw = maxS * b + 10, ph = (pat.length + (P.titleLine ? 1.4 : 0)) * (b + 2) + 6;
        const cells = fitCells(A, P.count, pw / ph, 8);
        cells.forEach(cl => {
          const k = Math.min(1, cl.w / pw), bb = b * k; let y = cl.y;
          if (P.titleLine) { g.field(cl.x, y + bb, maxS * bb, 'Title', { size: Math.max(2.2, 3 * k) }); y += bb * 1.6; }
          pat.forEach(n => { for (let i = 0; i < n; i++) g.rect(cl.x + i * bb, y, bb, bb, { c: P.ink, w: 0.2 }); g.text(String(n), cl.x + maxS * bb + 2, y + bb / 2, { size: 2.2, base: 'middle', c: P.ink2 }); y += bb + 2 * k; });
        });
        return `${pat.join('-')}: ${pat.reduce((a, b2) => a + b2, 0)} syllables per poem.`;
      }, { page: { ink: '#8fa9c4', ink2: '#5a6a8a' } });
    defTemplate(71, 'beat-cards', 'Story beat cards', 'Writing & stories',
      'Index-card-sized boxes on one sheet with cut lines, each with a scene number, title and lines.',
      [pSel('card', 'Card size', '3x5', [['3x5', '3 × 5 in'], ['4x6', '4 × 6 in'], ['2.5x3.5', '2.5 × 3.5 in (trading card)'], ['A7', 'A7 (74 × 105 mm)']]), pLen('s', 'Line spacing', 6.35, 0, 12), pText('fields', 'Top fields', 'Scene #, POV, Location'), pBool('cut', 'Dashed cut lines', true)],
      (g, P, A) => {
        const [cw, ch] = { '3x5': [127, 76.2], '4x6': [152.4, 101.6], '2.5x3.5': [63.5, 88.9], A7: [105, 74] }[P.card];
        const cols = Math.max(1, Math.floor(A.w / cw)), rows = Math.max(1, Math.floor(A.h / ch)), x0 = A.x + (A.w - cols * cw) / 2, y0 = A.y + (A.h - rows * ch) / 2;
        const f = P.fields.split(',').map(s => s.trim()).filter(Boolean);
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const x = x0 + c * cw, y = y0 + r * ch;
          g.rect(x, y, cw, ch, P.cut ? { c: '#999999', w: 0.2, dash: [1.5, 1] } : { c: P.textCol, w: 0.3 });
          f.forEach((t, i) => g.field(x + 3 + i * (cw - 6) / f.length, y + 6, (cw - 6) / f.length - 3, t, { size: 2.4 }));
          g.field(x + 3, y + 13, cw - 6, 'Beat', { size: 2.8 });
          if (P.s) for (let yy = y + 13 + P.s; yy < y + ch - 3; yy += P.s) g.hline(x + 3, x + cw - 3, yy, { c: P.ink, w: 0.15 });
        }
        return `${cols * rows} cards of ${P.card.replace('x', ' × ')}${P.card === 'A7' ? '' : ' in'}.`;
      }, { page: { orient: 'landscape', ink: '#9fbad6' } });
    defTemplate(72, 'dialogue-script', 'Dialogue-only script paper', 'Writing & stories',
      'Two columns for practising dialogue: the speaker on the left, the line on the right.',
      [pNum('nameCol', 'Name column (share of width)', 0.22, 0.1, 0.4, 0.01), pLen('s', 'Line spacing', 8, 5, 14), pBool('numbers', 'Number the lines', true), pBool('direction', 'Narrow column for stage directions', false)],
      (g, P, A) => {
        const nx = A.x + A.w * P.nameCol, dx = P.direction ? A.x + A.w * 0.78 : null;
        const ys = ruledLines(g, P, { x: A.x, y: A.y + 8, w: A.w, h: A.h - 8 }, P.s, { w: 0.15 });
        g.vline(nx, A.y, A.y + A.h, { c: P.ink2, w: 0.35 }); if (dx) g.vline(dx, A.y, A.y + A.h, { c: P.ink2, w: 0.25 });
        g.text('CHARACTER', A.x + 1, A.y + 5, { size: 2.4, bold: true }); g.text('LINE', nx + 2, A.y + 5, { size: 2.4, bold: true }); if (dx) g.text('DIRECTION', dx + 2, A.y + 5, { size: 2.4, bold: true });
        if (P.numbers) ys.forEach((y, i) => g.text(String(i + 1), A.x - 1.5, y - 1, { size: 1.8, align: 'right', c: P.ink2 }));
        return `${ys.length} lines ${fmtLen(P.s, P)} apart.`;
      }, { page: { ink: '#a6b8cc', ink2: '#3f5f80' } });
    defTemplate(73, 'screenplay', 'Screenplay format paper', 'Writing & stories',
      'US Letter with the standard screenplay indents marked: scene headings and action at 1.5 in, dialogue 2.5–6 in, parentheticals at 3.1 in and character cues at 3.7 in, on a 6-lines-per-inch grid.',
      [pBool('grid', 'Faint 12-point line grid (6 per inch)', true), pBool('guides', 'Indent guide lines', true), pBool('labels', 'Labels at the top', true), pBool('pageNo', 'Page number position', true)],
      (g, P, A, i, ctx) => {
        const I = v => v * IN_MM, top = I(1), bottom = ctx.H - I(1);
        if (P.grid) { const segs = []; for (let y = top; y <= bottom + 1e-6; y += IN_MM / 6) segs.push([I(1.5), y, ctx.W - I(1), y]); g.lines(segs, { c: '#e2e8ef', w: 0.12 }); }
        const guides = [[1.5, 'SCENE HEADING / ACTION'], [2.5, 'DIALOGUE'], [3.1, '(parenthetical)'], [3.7, 'CHARACTER'], [6.0, 'dialogue ends'], [7.5, 'action ends']];
        if (P.guides) guides.forEach(([x, t], k) => { g.vline(I(x), top, bottom, { c: k === 0 || k === 5 ? '#8fa9c4' : '#c8d4e0', w: 0.2, dash: k === 0 || k === 5 ? null : [1.5, 1.5] }); if (P.labels) g.text(t, I(x) + 0.8, top - 2 - (k % 2) * 3, { size: 2, c: '#5a7590' }); });
        if (P.pageNo) g.text('1.', ctx.W - I(1), I(0.5), { size: 3.5, align: 'right', c: '#8fa9c4' });
        return 'Courier 12 pt gives 6 lines per inch and about 55 lines a page; one page runs about one minute of screen time.';
      }, { page: { page: 'Letter', units: 'in', mt: 0, mb: 0, ml: 0, mr: 0 }, noHeader: true });
    defTemplate(74, 'stage-blocking', 'Stage blocking diagram', 'Writing & stories',
      'A stage plan with the nine acting areas named (upstage, centre, downstage; stage left and right), wings and the audience.',
      [pSel('stage', 'Stage', 'proscenium', [['proscenium', 'Proscenium'], ['thrust', 'Thrust'], ['round', 'In the round'], ['traverse', 'Traverse']]), pInt('perPage', 'Diagrams per page', 2, 1, 6), pBool('areas', 'Area names', true), pBool('grid', 'Faint grid', false), pText('scene', 'Scene label', 'Scene')],
      (g, P, A) => {
        const cells = fitCells(A, P.perPage, 1.45, 8);
        const names = [['USR', 'USC', 'USL'], ['SR', 'C', 'SL'], ['DSR', 'DSC', 'DSL']];
        cells.forEach(cl => {
          const S = { x: cl.x + cl.w * 0.12, y: cl.y + cl.h * 0.08, w: cl.w * 0.76, h: cl.h * 0.62 };
          if (P.stage === 'round') { const r = Math.min(cl.w, cl.h) * 0.36; g.circle(cl.x + cl.w / 2, cl.y + cl.h * 0.45, r, { c: P.textCol, w: 0.4 }); g.text('audience on all sides', cl.x + cl.w / 2, cl.y + cl.h - 3, { size: 2.2, align: 'center', italic: true }); }
          else {
            g.rect(S.x, S.y, S.w, S.h, { c: P.textCol, w: 0.45 });
            if (P.stage === 'proscenium') { g.lines([[S.x - 4, S.y + S.h, S.x + S.w + 4, S.y + S.h]], { c: P.textCol, w: 0.9 }); g.text('apron', cl.x + cl.w / 2, S.y + S.h + 4, { size: 2, align: 'center', italic: true }); }
            if (P.stage === 'thrust') g.rect(S.x + S.w * 0.2, S.y + S.h, S.w * 0.6, cl.h * 0.15, { c: P.textCol, w: 0.45 });
            ['wing', 'wing'].forEach((w, k) => g.text(w, k ? S.x + S.w + 2 : S.x - 2, S.y + S.h / 2, { size: 2, rot: k ? 90 : -90, align: 'center', italic: true }));
            if (P.grid) g.grid(S, S.w / 9, S.h / 6, { minor: { c: '#dddddd', w: 0.1 }, align: 'start' });
            const sw = S.w / 3, sh = S.h / 3; g.lines([[S.x + sw, S.y, S.x + sw, S.y + S.h], [S.x + 2 * sw, S.y, S.x + 2 * sw, S.y + S.h], [S.x, S.y + sh, S.x + S.w, S.y + sh], [S.x, S.y + 2 * sh, S.x + S.w, S.y + 2 * sh]], { c: P.ink, w: 0.15, dash: [1.5, 1.5] });
            if (P.areas) names.forEach((row, r) => row.forEach((t, c) => g.text(t, S.x + (c + 0.5) * sw, S.y + (r + 0.5) * sh, { size: 2.4, align: 'center', base: 'middle', c: P.ink2 })));
            g.text(P.stage === 'traverse' ? 'AUDIENCE (both long sides)' : 'AUDIENCE', cl.x + cl.w / 2, cl.y + cl.h - 3, { size: 2.6, align: 'center', bold: true });
          }
          g.text(P.scene, cl.x, cl.y + 3, { size: 2.6, bold: true });
        });
        return 'Stage left and right are the actor’s left and right facing the audience; upstage is away from the audience.';
      }, { page: { orient: 'landscape', ink: '#9a9a9a', ink2: '#7a4a2a' } });

    /* ---------------- 75–76 visual storytelling ---------------- */
    defTemplate(75, 'storyboard', 'Storyboard paper', 'Writing & stories',
      'Screen-shaped frames with shot numbers, timing and lines for action, dialogue and camera notes.',
      [pSel('aspect', 'Screen shape', '16:9', ASPECTS.map(a => [a[0], a[1]])), pInt('cols', 'Frames across', 3, 1, 5), pInt('rows', 'Rows', 3, 1, 6), pInt('noteLines', 'Note lines per frame', 3, 0, 6), pBool('safe', 'Title-safe area (90%)', false), pBool('fields', 'Shot and time fields', true)],
      (g, P, A) => {
        const asp = aspectOf(P.aspect), noteH = P.noteLines * 5 + (P.fields ? 6 : 0);
        const cw = (A.w - (P.cols - 1) * 6) / P.cols, chAvail = (A.h - (P.rows - 1) * 6) / P.rows - noteH;
        const fw = Math.min(cw, chAvail * asp), fh = fw / asp, x0 = A.x + (A.w - P.cols * fw - (P.cols - 1) * 6) / 2;
        let k = 0;
        for (let r = 0; r < P.rows; r++) for (let c = 0; c < P.cols; c++) {
          const x = x0 + c * (fw + 6), y = A.y + r * ((A.h + 6) / P.rows); k++;
          g.rect(x, y, fw, fh, { c: P.textCol, w: 0.4 });
          if (P.safe) g.rect(x + fw * 0.05, y + fh * 0.05, fw * 0.9, fh * 0.9, { c: '#bbbbbb', w: 0.15, dash: [1, 1] });
          let ny = y + fh;
          if (P.fields) { g.text(`SHOT ${k}`, x, ny + 4, { size: 2.2, bold: true }); g.field(x + fw * 0.5, ny + 4, fw * 0.5, 'Time', { size: 2.2 }); ny += 6; }
          for (let i = 1; i <= P.noteLines; i++) g.hline(x, x + fw, ny + i * 5, { c: P.ink, w: 0.15 });
        }
        return `${P.cols * P.rows} frames of ${fmtLen(fw, P)} × ${fmtLen(fh, P)}.`;
      }, { page: { orient: 'landscape', ink: '#a0a0a0' } });
    // Comic layouts. spec: tiers separated by '/', panels in a tier by '-', each number a width weight.
    // dir 'cols' reads the spec as columns of stacked panels. h: tier (or column) size weights.
    const COMIC_LAYOUTS = {
      splash: { name: 'Full-page splash', spec: '1' },
      splashBleed: { name: 'Full-page splash, bleeding off the page', spec: '1', bleed: 'all' },
      two: { name: '2 tiers (half-page panels)', spec: '1/1' },
      strip3: { name: '3 widescreen tiers', spec: '1/1/1' },
      strip: { name: '4 wide tiers', spec: '1/1/1/1' },
      four: { name: '4-panel grid (2 × 2)', spec: '1-1/1-1' },
      six: { name: '6-panel grid (2 × 3)', spec: '1-1/1-1/1-1' },
      nine: { name: '9-panel grid (3 × 3)', spec: '1-1-1/1-1-1/1-1-1' },
      twelve: { name: '12-panel grid (3 × 4)', spec: '1-1-1/1-1-1/1-1-1/1-1-1' },
      tiers: { name: 'Mixed tiers (2 / 1 / 3)', spec: '1.5-1/1/1-1-1', h: '1,1.2,1' },
      brick: { name: 'Staggered tiers (2 / 3 / 2)', spec: '1-1/1-1-1/1-1' },
      splashTop: { name: 'Big panel on top, 3 below', spec: '1/1-1-1', h: '2,1' },
      splashBottom: { name: '3 on top, big panel below', spec: '1-1-1/1', h: '1,2' },
      bigMiddle: { name: 'Wide centre panel (2 / 1 / 2)', spec: '1-1/1/1-1', h: '1,1.4,1' },
      establishing: { name: 'Establishing shot + close-ups (1 / 4 small / 2)', spec: '1/1-1-1-1/1-1', h: '1.6,0.8,1.2' },
      columns2: { name: '2 tall columns', spec: '1/1', dir: 'cols' },
      columns3: { name: '3 tall columns', spec: '1/1/1', dir: 'cols' },
      feature: { name: 'Tall panel beside 3 stacked', spec: '1/1-1-1', dir: 'cols', h: '1.2,1' },
      featureR: { name: '3 stacked beside a tall panel', spec: '1-1-1/1', dir: 'cols', h: '1,1.2' },
      yonkoma: { name: '4-koma (two columns of 4, right to left)', spec: '1-1-1-1/1-1-1-1', dir: 'cols', rtl: true },
      yonkoma1: { name: '4-koma strip (one column of 4)', spec: '1-1-1-1', dir: 'cols' },
      manga: { name: 'Manga, dynamic (right to left, slanted)', spec: '1/1.4-1/1-1.3', h: '0.9,1.3,1', rtl: true, slant: 8 },
      action: { name: 'Action (slanted gutters)', spec: '1-1/1/1-1-1', slant: 10, tierSlant: 3 },
      insetGrid: { name: '2 × 2 with a centre inset', spec: '1-1/1-1', inset: 'c' },
      splashInset: { name: 'Splash with an inset panel', spec: '1', inset: 'br', bleed: 'all' },
      tiersInset: { name: 'Big top panel with inset, 3 below', spec: '1/1-1-1', h: '2,1', inset: 'tl' },
      custom: { name: 'Custom (type the layout below)', spec: '' }
    };
    const lineX = (L1, L2) => { // intersection of two lines {p, d}
      const den = L1.d[0] * L2.d[1] - L1.d[1] * L2.d[0];
      if (Math.abs(den) < 1e-9) return L1.p.slice();
      const t = ((L2.p[0] - L1.p[0]) * L2.d[1] - (L2.p[1] - L1.p[1]) * L2.d[0]) / den;
      return [L1.p[0] + t * L1.d[0], L1.p[1] + t * L1.d[1]];
    };
    const shiftLine = (L, off, toward) => { // move line by off towards the point 'toward'
      if (!off) return L;
      const len = Math.hypot(L.d[0], L.d[1]); let n = [-L.d[1] / len, L.d[0] / len];
      if ((toward[0] - L.p[0]) * n[0] + (toward[1] - L.p[1]) * n[1] < 0) n = [-n[0], -n[1]];
      return { p: [L.p[0] + n[0] * off, L.p[1] + n[1] * off], d: L.d };
    };
    function roundPoly(pts, r) {
      if (!(r > 0)) return pts.concat([pts[0]]);
      const out = [], n = pts.length;
      for (let i = 0; i < n; i++) {
        const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
        const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), rr = Math.min(r, la / 2, lb / 2);
        const s = [p[0] + (a[0] - p[0]) / la * rr, p[1] + (a[1] - p[1]) / la * rr], e = [p[0] + (b[0] - p[0]) / lb * rr, p[1] + (b[1] - p[1]) / lb * rr];
        for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); }
      }
      out.push(out[0]);
      return out;
    }
    function parseComicSpec(spec) {
      return String(spec).split('/').map(t => t.split('-').map(Number).filter(v => v > 0)).filter(t => t.length).slice(0, 12).map(t => t.slice(0, 12));
    }
    defTemplate(76, 'comic-panels', 'Comic panel template', 'Writing & stories',
      'Comic and manga page layouts inside the live area, with trim, safe and bleed lines: splash pages, tiers, grids, columns, 4-koma, slanted action gutters, inset panels and panels that bleed off the page, or a layout you type in.',
      [pSel('layout', 'Layout', 'six', Object.keys(COMIC_LAYOUTS).map(k => [k, COMIC_LAYOUTS[k].name])),
        pText('spec', 'Custom layout: tiers split by /, panels by - (numbers are widths)', '1-2/1/1-1-1'),
        pSel('dir', 'Custom layout reads as', 'rows', [['rows', 'Tiers (rows), top to bottom'], ['cols', 'Columns, panels stacked']]),
        pText('heights', 'Tier (or column) sizes, comma separated; blank = equal', ''),
        pLen('gutter', 'Gutter between panels', 4, 0, 20), pLen('tierGap', 'Gap between tiers', 5, 0, 25),
        pDeg('slant', 'Slant of panel gutters', 0, -25, 25, 0.5), pDeg('tierSlant', 'Slant of tier gaps', 0, -10, 10, 0.25),
        pSel('bleedPanels', 'Panels that bleed off the page', 'preset', [['preset', 'As the layout suggests'], ['none', 'None'], ['all', 'Every panel on the page edge'], ['top', 'Top tier'], ['bottom', 'Bottom tier'], ['first', 'First panel'], ['last', 'Last panel']]),
        pSel('inset', 'Inset panel', 'preset', [['preset', 'As the layout suggests'], ['none', 'None'], ['tl', 'Top left'], ['tr', 'Top right'], ['bl', 'Bottom left'], ['br', 'Bottom right'], ['c', 'Centre of the page']]),
        pInt('insetOn', 'Inset sits on panel number', 1, 1, 40), pNum('insetSize', 'Inset size', 0.35, 0.15, 0.7, 0.01, '×'),
        pSel('read', 'Reading direction', 'preset', [['preset', 'As the layout suggests'], ['ltr', 'Left to right (Western)'], ['rtl', 'Right to left (manga)']]),
        pLen('round', 'Rounded panel corners', 0, 0, 12), pBool('numbers', 'Number the panels in reading order', true),
        pLen('bleed', 'Bleed', 3.175, 0, 10), pLen('safe', 'Safe margin inside the trim', 12.7, 0, 30), pW('wPanel', 'Panel border weight', 0.6), pBool('marks', 'Trim and safe lines', true)],
      (g, P, A, i, ctx) => {
        const L = COMIC_LAYOUTS[P.layout] || COMIC_LAYOUTS.six, custom = P.layout === 'custom';
        let tiers = parseComicSpec(custom ? P.spec : L.spec);
        if (!tiers.length) tiers = [[1]];
        const dir = custom ? P.dir : (L.dir || 'rows');
        const hTxt = P.heights.trim() || (custom ? '' : (L.h || ''));
        const hw = tiers.map((_, j) => { const v = Number(hTxt.split(',')[j]); return v > 0 ? v : 1; });
        const rtl = P.read === 'preset' ? !!L.rtl : P.read === 'rtl';
        const slant = P.slant + (L.slant || 0), tierSlant = P.tierSlant + (L.tierSlant || 0);
        const bleedSel = P.bleedPanels === 'preset' ? (L.bleed || 'none') : P.bleedPanels;
        const insetSel = P.inset === 'preset' ? (L.inset || 'none') : P.inset;
        const T = { x: P.bleed, y: P.bleed, w: ctx.W - 2 * P.bleed, h: ctx.H - 2 * P.bleed };
        const S = { x: T.x + P.safe, y: T.y + P.safe, w: T.w - 2 * P.safe, h: T.h - 2 * P.safe };
        if (P.marks) { g.rect(T.x, T.y, T.w, T.h, { c: '#4a90d9', w: 0.25 }); g.rect(S.x, S.y, S.w, S.h, { c: '#4a90d9', w: 0.15, dash: [2, 1.5] }); g.text('trim', T.x + 1, T.y - 0.8, { size: 1.8, c: '#4a90d9' }); g.text('safe area', S.x + 1, S.y - 0.8, { size: 1.8, c: '#4a90d9' }); }
        // work in "tier space": tiers run down the u axis; for columns, swap x and y
        const sw = dir === 'cols';
        const toT = R => (sw ? { x: R.y, y: R.x, w: R.h, h: R.w } : R);
        const F = toT(S), B = toT({ x: 0, y: 0, w: ctx.W, h: ctx.H });
        const out = ([u, v]) => { let x = sw ? v : u, y = sw ? u : v; if (rtl) x = ctx.W - x; return [x, y]; };
        const tH = Math.tan(tierSlant * DEG), tV = Math.tan(slant * DEG), cx = F.x + F.w / 2;
        const totH = hw.reduce((a, b) => a + b, 0);
        const Yb = [F.y]; hw.forEach(h => Yb.push(Yb[Yb.length - 1] + F.h * h / totH));
        const tierLine = j => (j === 0 || j === tiers.length ? null : { p: [cx, Yb[j]], d: [1, tH * (j % 2 ? 1 : -1)] });
        const nT = tiers.length, panels = [];
        tiers.forEach((row, j) => {
          const tw = row.reduce((a, b) => a + b, 0), midY = (Yb[j] + Yb[j + 1]) / 2, sgn = j % 2 ? -1 : 1;
          let acc = 0;
          row.forEach((wgt, k) => {
            const x0 = F.x + F.w * acc / tw; acc += wgt; const x1 = F.x + F.w * acc / tw;
            const idx = panels.length, last = k === row.length - 1;
            const isB = bleedSel === 'all' || (bleedSel === 'top' && j === 0) || (bleedSel === 'bottom' && j === nT - 1);
            const bleedThis = isB || (bleedSel === 'first' && idx === 0);
            const centre = [(x0 + x1) / 2, midY];
            const vLine = x => ({ p: [x, midY], d: [tV * sgn * (Yb[j + 1] - Yb[j]) / (Yb[j + 1] - Yb[j]), 1] });
            const top = tierLine(j) ? shiftLine(tierLine(j), P.tierGap / 2, centre) : { p: [0, bleedThis && j === 0 ? B.y : F.y], d: [1, 0] };
            const bot = tierLine(j + 1) ? shiftLine(tierLine(j + 1), P.tierGap / 2, centre) : { p: [0, bleedThis && j === nT - 1 ? B.y + B.h : F.y + F.h], d: [1, 0] };
            const left = k ? shiftLine(vLine(x0), P.gutter / 2, centre) : { p: [bleedThis ? B.x : F.x, 0], d: [0, 1] };
            const right = !last ? shiftLine(vLine(x1), P.gutter / 2, centre) : { p: [bleedThis ? B.x + B.w : F.x + F.w, 0], d: [0, 1] };
            panels.push({ pts: [lineX(top, left), lineX(top, right), lineX(bot, right), lineX(bot, left)], tier: j, k, edge: { j0: j === 0, j1: j === nT - 1, k0: k === 0, k1: last }, tL: top, bL: bot, lL: left, rL: right, centre });
          });
        });
        if (bleedSel === 'last' && panels.length) { // rebuild the last panel's outer edges to the bleed edge
          const p = panels[panels.length - 1], e = p.edge;
          const top = e.j0 ? { p: [0, B.y], d: [1, 0] } : p.tL, bot = e.j1 ? { p: [0, B.y + B.h], d: [1, 0] } : p.bL;
          const left = e.k0 ? { p: [B.x, 0], d: [0, 1] } : p.lL, right = e.k1 ? { p: [B.x + B.w, 0], d: [0, 1] } : p.rL;
          p.pts = [lineX(top, left), lineX(top, right), lineX(bot, right), lineX(bot, left)];
        }
        const st = { c: '#222222', w: P.wPanel, join: 'round' };
        g.layer('Panels', () => panels.forEach(p => g.poly(roundPoly(p.pts.map(out), P.round), st)));
        let insetInfo = '';
        if (insetSel !== 'none' && panels.length) {
          const host = panels[Math.min(P.insetOn, panels.length) - 1], hp = host.pts.map(out);
          let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
          hp.forEach(([x, y]) => { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); });
          const Hb = insetSel === 'c' ? { x: S.x, y: S.y, w: S.w, h: S.h } : { x: Math.max(bx0, S.x), y: Math.max(by0, S.y), w: Math.min(bx1, S.x + S.w) - Math.max(bx0, S.x), h: Math.min(by1, S.y + S.h) - Math.max(by0, S.y) };
          const iw = Hb.w * P.insetSize, ih = Hb.h * P.insetSize, m = 5;
          const pos = { tl: [Hb.x + m, Hb.y + m], tr: [Hb.x + Hb.w - iw - m, Hb.y + m], bl: [Hb.x + m, Hb.y + Hb.h - ih - m], br: [Hb.x + Hb.w - iw - m, Hb.y + Hb.h - ih - m], c: [Hb.x + (Hb.w - iw) / 2, Hb.y + (Hb.h - ih) / 2] }[insetSel];
          const gp = Math.max(1.5, P.gutter / 2);
          g.layer('Inset panel', () => { g.fillRect(pos[0] - gp, pos[1] - gp, iw + 2 * gp, ih + 2 * gp, P.paper, 1); g.poly(roundPoly([[pos[0], pos[1]], [pos[0] + iw, pos[1]], [pos[0] + iw, pos[1] + ih], [pos[0], pos[1] + ih]], P.round), st); });
          insetInfo = `; inset ${fmtLen(iw, P)} × ${fmtLen(ih, P)}${insetSel === 'c' ? ' at the centre of the page' : ` on panel ${Math.min(P.insetOn, panels.length)}`}`;
          if (P.numbers) g.text(String(panels.length + 1), pos[0] + 1.5, pos[1] + 3.5, { size: 2.6, bold: true, c: '#c0504d' });
        }
        if (P.numbers) panels.forEach((p, n) => { const q = p.pts.map(out); const cxp = q.reduce((a, b) => a + b[0], 0) / 4, cyp = q.reduce((a, b) => a + b[1], 0) / 4; g.text(String(n + 1), cxp, cyp, { size: 4, bold: true, align: 'center', base: 'middle', c: '#d8d8d8' }); });
        return `${panels.length} panel${panels.length > 1 ? 's' : ''}${insetSel !== 'none' ? ' + 1 inset' : ''} in ${nT} ${dir === 'cols' ? 'column' : 'tier'}${nT > 1 ? 's' : ''}, read ${rtl ? 'right to left' : 'left to right'}${insetInfo}. Trim ${fmtLen(T.w, P)} × ${fmtLen(T.h, P)}, bleed ${fmtLen(P.bleed, P)}.`;
      }, { page: { page: 'Custom', cw: 174.6, ch: 266.7, units: 'in', mt: 0, mb: 0, ml: 0, mr: 0 }, noHeader: true });
