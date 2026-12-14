    /**
     * TEMPLATES 1–14: general grids, geometric and drawing grids
     */
    const GRID_STYLE = (P, wMinor, wMajor) => ({ minor: { c: P.ink, w: wMinor }, major: { c: P.ink2, w: wMajor } });

    defTemplate(1, 'square-grid', 'Square grid (quad-ruled)', 'General grids',
      'Even squares. Quad-ruled paper is usually 4 or 5 squares per inch; metric graph paper is usually 5 mm.',
      [pLen('cell', 'Square size', 5, 1, 60), pInt('every', 'Heavy line every (0 = none)', 0, 0, 20), pW('wMinor', 'Line weight', 0.15), pW('wMajor', 'Heavy line weight', 0.35),
        pBool('border', 'Heavy border', true), pBool('whole', 'Whole heavy blocks only', false), pSel('align', 'Position', 'centre', [['centre', 'Centred'], ['start', 'Top left']])],
      (g, P, A) => {
        const r = g.grid(A, P.cell, P.cell, Object.assign(GRID_STYLE(P, P.wMinor, P.wMajor), { every: P.every, border: P.border, wholeMajor: P.whole, align: P.align === 'start' ? 'start' : 'c' }));
        return `${r.nx} × ${r.ny} squares of ${fmtLen(P.cell, P)} (${(IN_MM / P.cell).toFixed(2)} per inch). Grid ${fmtLen(r.w, P)} × ${fmtLen(r.h, P)}.`;
      });

    defTemplate(2, 'engineering', 'Engineering paper', 'General grids',
      'A fine grid, traditionally printed on the back of light green paper so it shows through faintly, with heavier lines every inch and a header block.',
      [pLen('cell', 'Square size', 5.08, 1, 20), pInt('every', 'Heavy line every', 5, 0, 20), pW('wMinor', 'Line weight', 0.14), pW('wMajor', 'Heavy line weight', 0.3),
        pBool('block', 'Header block', true), pText('f1', 'Header box 1', 'NAME'), pText('f2', 'Header box 2', 'DATE'), pText('f3', 'Header box 3', 'SUBJECT'), pText('f4', 'Header box 4', 'SHEET ___ OF ___'),
        pBool('marginLine', 'Left margin line', true)],
      (g, P, A) => {
        let B = A;
        if (P.block) {
          const bh = 12, cols = [P.f1, P.f2, P.f3, P.f4], w = A.w / 4;
          g.layer('Header block', () => {
            g.rect(A.x, A.y, A.w, bh, { c: P.ink2, w: 0.35 });
            cols.forEach((t, i) => { if (i) g.vline(A.x + i * w, A.y, A.y + bh, { c: P.ink2, w: 0.25 }); g.text(t, A.x + i * w + 1.5, A.y + 3.3, { size: 2.3, c: P.ink2, bold: true }); });
          });
          B = { x: A.x, y: A.y + bh + 3, w: A.w, h: A.h - bh - 3 };
        }
        const r = g.grid(B, P.cell, P.cell, Object.assign(GRID_STYLE(P, P.wMinor, P.wMajor), { every: P.every, border: true, wholeMajor: true }));
        if (P.marginLine && r.nx > P.every) g.layer('Margin', () => g.vline(r.x0 + P.every * P.cell, r.y0, r.y0 + r.h, { c: P.ink2, w: P.wMajor * 1.6 }));
        return `${r.nx} × ${r.ny} squares of ${fmtLen(P.cell, P)}; heavy lines every ${P.every} squares (${fmtLen(P.cell * P.every, P)}).`;
      }, { page: { page: 'Letter', units: 'in', paper: '#eaf4dc', ink: '#8fbf8f', ink2: '#4f8f5f', fillPaper: true, ml: 12.7, mr: 12.7, mt: 12.7, mb: 12.7 } });

    defTemplate(3, 'millimetre', 'Millimetre (metric graph) paper', 'General grids',
      'A 1 mm grid with heavier lines every 5 mm and heaviest every 10 mm.',
      [pLen('cell', 'Cell size', 1, 0.5, 10), pInt('mid', 'Medium line every', 5, 0, 20), pInt('every', 'Heavy line every', 10, 0, 40), pW('w1', 'Fine line', 0.08), pW('w2', 'Medium line', 0.18), pW('w3', 'Heavy line', 0.35),
        pCol('cFine', 'Fine line colour', '#f0a77a'), pBool('labels', 'Number the centimetres', false)],
      (g, P, A) => {
        const d = P.cell, big = Math.max(1, P.every || 10);
        let nx = Math.floor(A.w / d + 1e-6), ny = Math.floor(A.h / d + 1e-6);
        nx -= nx % big; ny -= ny % big;
        if (nx < 1 || ny < 1) return 'The area is too small for one heavy block.';
        const x0 = A.x + (A.w - nx * d) / 2, y0 = A.y + (A.h - ny * d) / 2;
        const L = [[], [], []];
        const cls = i => (P.every && i % P.every === 0 ? 2 : (P.mid && i % P.mid === 0 ? 1 : 0));
        for (let i = 0; i <= nx; i++) L[cls(i)].push([x0 + i * d, y0, x0 + i * d, y0 + ny * d]);
        for (let j = 0; j <= ny; j++) L[cls(j)].push([x0, y0 + j * d, x0 + nx * d, y0 + j * d]);
        g.layer('Fine lines', () => g.lines(L[0], { c: P.cFine, w: P.w1 }));
        g.layer('Medium lines', () => g.lines(L[1], { c: P.ink, w: P.w2 }));
        g.layer('Heavy lines', () => g.lines(L[2], { c: P.ink2, w: P.w3 }));
        if (P.labels) g.layer('Labels', () => {
          for (let i = 0; i <= nx; i += big) g.text(String(i * d / 10), x0 + i * d, y0 - 1, { size: 2, align: 'center', c: P.ink2 });
          for (let j = 0; j <= ny; j += big) g.text(String(j * d / 10), x0 - 1, y0 + j * d, { size: 2, align: 'right', base: 'middle', c: P.ink2 });
        });
        return `${nx} × ${ny} cells of ${fmtLen(d, P)} (${(nx * d / 10).toFixed(1)} × ${(ny * d / 10).toFixed(1)} cm).`;
      }, { page: { ink: '#e9875a', ink2: '#c4502a' } });

    defTemplate(4, 'dot-grid', 'Dot grid', 'General grids',
      'Evenly spaced dots instead of lines: a light guide that disappears under the drawing.',
      [pLen('dx', 'Horizontal spacing', 5, 1, 40), pLen('dy', 'Vertical spacing', 5, 1, 40), pNum('r', 'Dot diameter', 0.5, 0.1, 3, 0.05, 'mm'), pInt('every', 'Bigger dot every (0 = none)', 0, 0, 20), pNum('rBig', 'Bigger dot diameter', 0.9, 0.1, 4, 0.05, 'mm')],
      (g, P, A) => {
        const r = g.dotGrid(A, P.dx, P.dy, P.r / 2, P.ink, { every: P.every, bigR: P.rBig / 2, bigCol: P.ink2 });
        return `${(r.nx + 1) * (r.ny + 1)} dots, ${r.nx + 1} × ${r.ny + 1}, spaced ${fmtLen(P.dx, P)} × ${fmtLen(P.dy, P)}.`;
      }, { page: { ink: '#9aa0a8', ink2: '#5b6270' } });

    defTemplate(5, 'dot-dash', 'Dot/dash hybrid grid', 'General grids',
      'Faint lines with a dot where the lines cross.',
      [pLen('cell', 'Spacing', 5, 2, 30), pSel('lineStyle', 'Line style', 'dashed', [['solid', 'Solid faint'], ['dashed', 'Dashed'], ['dotted', 'Dotted']]), pW('w', 'Line weight', 0.1), pNum('a', 'Line strength', 0.55, 0.1, 1, 0.05),
        pNum('r', 'Dot diameter', 0.55, 0.1, 3, 0.05, 'mm')],
      (g, P, A) => {
        const dash = P.lineStyle === 'dashed' ? [P.cell * 0.18, P.cell * 0.12] : (P.lineStyle === 'dotted' ? [0.2, 0.8] : null);
        const r = g.grid(A, P.cell, P.cell, { minor: { c: P.ink, w: P.w, dash, a: P.a, cap: P.lineStyle === 'dotted' ? 'round' : 'butt' } });
        const pts = [];
        for (let j = 0; j <= r.ny; j++) for (let i = 0; i <= r.nx; i++) pts.push([r.x0 + i * P.cell, r.y0 + j * P.cell]);
        g.layer('Dots', () => g.dots(pts, P.r / 2, P.ink2));
        return `${r.nx} × ${r.ny} cells of ${fmtLen(P.cell, P)} with ${pts.length} dots at the crossings.`;
      }, { page: { ink: '#a8b3c2', ink2: '#56657a' } });

    defTemplate(6, 'axes-graph', 'Graph paper with axes', 'General grids',
      'A grid with the x and y axes and number scales already printed.',
      [pLen('cell', 'Square size', 5, 2, 20), pInt('every', 'Heavy line every', 5, 1, 20), pSel('origin', 'Origin', 'centre', [['centre', 'Centre'], ['bl', 'Bottom left'], ['lm', 'Left, middle'], ['bm', 'Bottom, middle']]),
        pNum('step', 'Value per heavy line', 1, 0.001, 1000, 0.001), pInt('labelEvery', 'Number every (heavy lines)', 1, 1, 10), pBool('arrows', 'Arrowheads', true), pText('xLabel', 'x-axis label', 'x'), pText('yLabel', 'y-axis label', 'y'),
        pW('wMinor', 'Line weight', 0.12), pW('wMajor', 'Heavy line weight', 0.3), pW('wAxis', 'Axis weight', 0.5)],
      (g, P, A) => {
        const B = { x: A.x + 6, y: A.y + 2, w: A.w - 8, h: A.h - 8 };
        const r = g.grid(B, P.cell, P.cell, Object.assign(GRID_STYLE(P, P.wMinor, P.wMajor), { every: P.every, wholeMajor: true, border: true }));
        if (!r.nx) return 'Area too small.';
        const bx = r.nx / P.every, by = r.ny / P.every, M = P.cell * P.every;
        const oi = P.origin === 'bl' || P.origin === 'lm' ? 0 : Math.floor(bx / 2), oj = P.origin === 'bl' || P.origin === 'bm' ? by : Math.floor(by / 2);
        const ox = r.x0 + oi * M, oy = r.y0 + oj * M;
        g.layer('Axes', () => {
          const ax = { c: P.textCol, w: P.wAxis };
          g.line(r.x0, oy, r.x0 + r.w, oy, ax); g.line(ox, r.y0, ox, r.y0 + r.h, ax);
          if (P.arrows) {
            const a = 2.2;
            g.poly([[r.x0 + r.w + a * 1.6, oy], [r.x0 + r.w, oy - a / 2], [r.x0 + r.w, oy + a / 2]], null, true, P.textCol);
            g.poly([[ox, r.y0 - a * 1.6], [ox - a / 2, r.y0], [ox + a / 2, r.y0]], null, true, P.textCol);
          }
          g.text(P.xLabel, r.x0 + r.w + 1, oy - 2, { size: 3, italic: true, serif: true });
          g.text(P.yLabel, ox + 2, r.y0 - 1, { size: 3, italic: true, serif: true });
          const fmt = v => String(+v.toFixed(6));
          for (let i = 0; i <= bx; i++) { if (i === oi || (i - oi) % P.labelEvery) continue; g.text(fmt((i - oi) * P.step), r.x0 + i * M, oy + 3.3, { size: 2.2, align: 'center' }); }
          for (let j = 0; j <= by; j++) { if (j === oj || (j - oj) % P.labelEvery) continue; g.text(fmt((oj - j) * P.step), ox - 1.2, r.y0 + j * M, { size: 2.2, align: 'right', base: 'middle' }); }
          g.text('0', ox - 1.2, oy + 3.3, { size: 2.2, align: 'right' });
        });
        return `x from ${(-oi * P.step).toPrecision(3)} to ${((bx - oi) * P.step).toPrecision(3)}, y from ${((oj - by) * P.step).toPrecision(3)} to ${(oj * P.step).toPrecision(3)}; one square = ${+(P.step / P.every).toPrecision(4)} units.`;
      });

    defTemplate(7, 'diamond-grid', 'Diamond (rhombus) grid', 'General grids',
      'Squares turned 45°, or any rhombus: two families of parallel lines at an adjustable angle.',
      [pLen('s', 'Line spacing', 6, 2, 40), pDeg('ang', 'Angle of the lines from horizontal', 45, 10, 80, 0.5), pInt('every', 'Heavy line every (0 = none)', 0, 0, 20), pW('w', 'Line weight', 0.15), pW('wMajor', 'Heavy line weight', 0.35), pBool('frame', 'Frame', true)],
      (g, P, A) => {
        const fam = [P.ang, 180 - P.ang];
        const ox = A.x + A.w / 2, oy = A.y + A.h / 2;
        fam.forEach((a, fi) => {
          const segs = angledLines(A, a, P.s, ox, oy), minor = [], major = [];
          const n = (segs.length - 1) / 2;
          segs.forEach((sg, i) => ((P.every && (i - n) % P.every === 0) ? major : minor).push(sg));
          g.layer(`Lines ${fi ? 'B' : 'A'}`, () => { g.lines(minor, { c: P.ink, w: P.w }); g.lines(major, { c: P.ink2, w: P.wMajor }); });
        });
        if (P.frame) g.rect(A.x, A.y, A.w, A.h, { c: P.ink2, w: 0.3 });
        const side = P.s / Math.sin(2 * P.ang * DEG);
        return `Rhombus side ${fmtLen(Math.abs(side), P)}, angles ${(2 * P.ang).toFixed(1)}° and ${(180 - 2 * P.ang).toFixed(1)}°.`;
      });

    // ---------------- Geometric and drawing grids ----------------
    defTemplate(8, 'isometric', 'Isometric grid', 'Geometric & drawing grids',
      'Lines or dots on a 60° lattice for drawing objects in isometric projection (three axes 120° apart).',
      [pLen('s', 'Triangle side', 5, 2, 30), pSel('style', 'Style', 'lines', [['lines', 'Lines'], ['dots', 'Dots'], ['both', 'Faint lines and dots']]), pBool('verticals', 'Vertical lines', true),
        pInt('every', 'Heavy line every (0 = none)', 0, 0, 20), pW('w', 'Line weight', 0.13), pW('wMajor', 'Heavy line weight', 0.3), pNum('r', 'Dot diameter', 0.6, 0.1, 3, 0.05, 'mm'), pBool('rotate', 'Turn 90° (horizontal lines)', false)],
      (g, P, A) => {
        const h = P.s * SQRT3 / 2, ox = A.x + A.w / 2, oy = A.y + A.h / 2;
        const base = P.rotate ? 0 : 90;
        const fams = P.verticals ? [base, base + 60, base + 120] : [base + 60, base + 120];
        const a = P.style === 'both' ? 0.45 : 1;
        if (P.style !== 'dots') g.clip(A.x, A.y, A.w, A.h, () => fams.forEach((ang, fi) => {
          const segs = angledLines(A, ang, h, ox, oy), n = (segs.length - 1) / 2, minor = [], major = [];
          segs.forEach((sg, i) => ((P.every && (i - n) % P.every === 0) ? major : minor).push(sg));
          g.layer(`Axis ${fi + 1}`, () => { g.lines(minor, { c: P.ink, w: P.w, a }); g.lines(major, { c: P.ink2, w: P.wMajor, a }); });
        }));
        let count = 0;
        if (P.style !== 'lines') {
          const pts = [];
          const ni = Math.ceil(A.w / (P.rotate ? P.s : h)) + 2, nj = Math.ceil(A.h / (P.rotate ? h : P.s)) + 2;
          for (let i = -ni; i <= ni; i++) for (let j = -nj; j <= nj; j++) {
            const x = P.rotate ? ox + (j + (i % 2 ? 0.5 : 0)) * P.s : ox + i * h;
            const y = P.rotate ? oy + i * h : oy + (j + (i % 2 ? 0.5 : 0)) * P.s;
            if (x >= A.x - 1e-6 && x <= A.x + A.w + 1e-6 && y >= A.y - 1e-6 && y <= A.y + A.h + 1e-6) pts.push([x, y]);
          }
          count = pts.length;
          g.layer('Dots', () => g.dots(pts, P.r / 2, P.ink2));
        }
        return `Triangle side ${fmtLen(P.s, P)}, row height ${fmtLen(h, P)} (side × √3/2).${count ? ` ${count} dots.` : ''}`;
      }, { page: { ink: '#8fb0d0', ink2: '#4b78a8' } });

    defTemplate(9, 'hex-grid', 'Hexagonal grid', 'Geometric & drawing grids',
      'Tiled regular hexagons.',
      [pLen('size', 'Hexagon width across flats', 10, 2, 80), pSel('cellOrient', 'Orientation', 'pointy', [['pointy', 'Pointy top'], ['flat', 'Flat top']]), pBool('whole', 'Whole hexagons only', true),
        pW('w', 'Line weight', 0.2), pBool('dots', 'Centre dots', false), pBool('numbers', 'Number the cells (column.row)', false)],
      (g, P, A) => {
        const r = P.size / SQRT3, pointy = P.cellOrient === 'pointy';
        const cs = hexCentres(A, r, pointy, P.whole);
        g.layer('Hexagons', () => g.polys(cs.map(q => { const pts = hexPoints(q.x, q.y, r, pointy); pts.push(pts[0]); return pts; }), { c: P.ink, w: P.w, join: 'round' }));
        if (P.dots) g.layer('Centres', () => g.dots(cs.map(q => [q.x, q.y]), 0.35, P.ink2));
        if (P.numbers) g.layer('Numbers', () => cs.forEach(q => g.text(`${String(q.col + 1).padStart(2, '0')}${String(q.row + 1).padStart(2, '0')}`, q.x, q.y - r * 0.55, { size: Math.min(2.2, r * 0.35), align: 'center', base: 'middle', c: P.ink2 })));
        return `${cs.length} hexagons: ${fmtLen(P.size, P)} across flats, ${fmtLen(2 * r, P)} across corners, side ${fmtLen(r, P)}.`;
      });

    defTemplate(10, 'triangle-grid', 'Triangular grid', 'Geometric & drawing grids',
      'A tessellation of equilateral triangles.',
      [pLen('s', 'Triangle side', 8, 2, 50), pSel('cellOrient', 'Base lines', 'horizontal', [['horizontal', 'Horizontal'], ['vertical', 'Vertical']]), pInt('every', 'Heavy line every (0 = none)', 0, 0, 20),
        pW('w', 'Line weight', 0.15), pW('wMajor', 'Heavy line weight', 0.35), pBool('frame', 'Frame', true)],
      (g, P, A) => {
        const h = P.s * SQRT3 / 2, base = P.cellOrient === 'horizontal' ? 0 : 90;
        [base, base + 60, base + 120].forEach((ang, fi) => {
          const segs = angledLines(A, ang, h, A.x + A.w / 2, A.y + A.h / 2), n = (segs.length - 1) / 2, minor = [], major = [];
          segs.forEach((sg, i) => ((P.every && (i - n) % P.every === 0) ? major : minor).push(sg));
          g.layer(`Direction ${fi + 1}`, () => { g.lines(minor, { c: P.ink, w: P.w }); g.lines(major, { c: P.ink2, w: P.wMajor }); });
        });
        if (P.frame) g.rect(A.x, A.y, A.w, A.h, { c: P.ink2, w: 0.3 });
        return `Equilateral triangles of side ${fmtLen(P.s, P)}, height ${fmtLen(h, P)}, area ${(SQRT3 / 4 * P.s * P.s).toFixed(1)} mm².`;
      });

    defTemplate(11, 'perspective-grid', 'Perspective grid', 'Geometric & drawing grids',
      'One-, two- or three-point perspective guidelines radiating from vanishing points on the horizon.',
      [pSel('points', 'Vanishing points', '2', [['1', 'One-point'], ['2', 'Two-point'], ['3', 'Three-point']]), pNum('horizon', 'Horizon height (% from top)', 40, 0, 100, 1, '%'),
        pLen('spread', 'Distance between the two vanishing points', 260, 20, 2000, 1), pNum('vpShift', 'Shift of the vanishing points (% of width)', 0, -100, 100, 1, '%'),
        pLen('third', 'Third vanishing point below horizon', 380, 50, 3000, 1), pBool('thirdUp', 'Third point above (worm’s-eye)', false),
        pLen('ray', 'Ray spacing along the edges', 10, 2, 60), pBool('floor', 'One-point: floor grid (distance-point method)', true), pLen('vertSpace', 'Two-point: vertical line spacing (0 = none)', 15, 0, 80),
        pW('w', 'Ray weight', 0.13), pW('wH', 'Horizon weight', 0.4)],
      (g, P, A) => {
        const hy = A.y + A.h * P.horizon / 100, cx = A.x + A.w / 2 + A.w * P.vpShift / 100;
        const vps = P.points === '1' ? [[cx, hy]] : [[cx - P.spread / 2, hy], [cx + P.spread / 2, hy]];
        if (P.points === '3') vps.push([cx, P.thirdUp ? hy - P.third : hy + P.third]);
        const per = [];
        for (let x = A.x; x <= A.x + A.w + 1e-6; x += P.ray) per.push([x, A.y], [x, A.y + A.h]);
        for (let y = A.y + P.ray; y < A.y + A.h - 1e-6; y += P.ray) per.push([A.x, y], [A.x + A.w, y]);
        const BIG = 1e5;
        vps.forEach((vp, vi) => {
          const segs = [];
          per.forEach(p => {
            const dx = p[0] - vp[0], dy = p[1] - vp[1], L = Math.hypot(dx, dy);
            if (L < 1) return;
            const sg = clipSeg(vp[0], vp[1], vp[0] + dx / L * BIG, vp[1] + dy / L * BIG, A);
            if (sg) segs.push(sg);
          });
          g.layer(`Rays from VP ${vi + 1}`, () => g.lines(segs, { c: vi === 2 ? P.ink2 : P.ink, w: P.w, a: 0.85 }));
        });
        if (P.points === '1' && P.floor && hy < A.y + A.h) {
          // Floor grid: transversals found where the diagonal from a distance point crosses the rays to the bottom edge
          const D = P.spread / 2, dp = [cx + D, hy], segs = [];
          const yb = A.y + A.h;
          const footX = A.x;
          for (let k = 0; k < 400; k++) {
            const xk = footX + k * P.ray;
            // diagonal from (A.x, yb) toward the distance point meets the ray from (xk, yb) to the VP
            const q = lineIntersection({ x: A.x, y: yb }, { x: dp[0], y: dp[1] }, { x: xk, y: yb }, { x: cx, y: hy });
            if (!q || !Number.isFinite(q.y) || q.y <= hy + 0.3) break;
            if (q.y < yb - 0.01) { const sg = clipSeg(A.x, q.y, A.x + A.w, q.y, A); if (sg) segs.push(sg); }
          }
          g.layer('Floor transversals', () => g.lines(segs, { c: P.ink2, w: P.w * 0.9 }));
        }
        if (P.points === '2' && P.vertSpace > 0) {
          const segs = [];
          for (let x = cx; x <= A.x + A.w; x += P.vertSpace) segs.push([x, A.y, x, A.y + A.h]);
          for (let x = cx - P.vertSpace; x >= A.x; x -= P.vertSpace) segs.push([x, A.y, x, A.y + A.h]);
          g.layer('Verticals', () => g.lines(segs, { c: P.ink, w: P.w * 0.8, dash: [1.5, 1.5] }));
        }
        g.layer('Horizon & vanishing points', () => {
          if (hy >= A.y && hy <= A.y + A.h) { g.line(A.x, hy, A.x + A.w, hy, { c: P.ink2, w: P.wH }); g.text('HORIZON LINE (EYE LEVEL)', A.x + 1, hy - 1.2, { size: 2.2, c: P.ink2 }); }
          vps.forEach((vp, i) => { if (vp[0] >= A.x && vp[0] <= A.x + A.w && vp[1] >= A.y && vp[1] <= A.y + A.h) { g.circle(vp[0], vp[1], 1.2, { c: '#b03030', w: 0.3 }); g.text(`VP${i + 1}`, vp[0] + 1.6, vp[1] - 1.6, { size: 2.4, c: '#b03030', bold: true }); } });
        });
        const off = vps.filter(vp => vp[0] < A.x || vp[0] > A.x + A.w || vp[1] < A.y || vp[1] > A.y + A.h).length;
        return `${P.points}-point grid; vanishing points ${fmtLen(P.spread, P)} apart${off ? `, ${off} of them off the page (rays still aim at them)` : ''}.`;
      }, { page: { orient: 'landscape', ink: '#9cb4cc', ink2: '#3f6a94' } });

    defTemplate(12, 'radial-rings', 'Circular / radial grid (rings)', 'Geometric & drawing grids',
      'Concentric rings only, for circular layouts, targets and wheel designs.',
      [pLen('ring', 'Ring spacing', 5, 1, 50), pInt('every', 'Heavy ring every (0 = none)', 5, 0, 20), pLen('rMax', 'Outer radius (0 = fill)', 0, 0, 600), pSel('centre', 'Centre', 'middle', [['middle', 'Middle of the page'], ['topleft', 'Top left corner'], ['bottom', 'Bottom middle']]),
        pBool('cross', 'Centre cross', true), pBool('labels', 'Label the heavy rings', true), pW('w', 'Ring weight', 0.15), pW('wMajor', 'Heavy ring weight', 0.35)],
      (g, P, A) => {
        const cx = P.centre === 'topleft' ? A.x : A.x + A.w / 2, cy = P.centre === 'middle' ? A.y + A.h / 2 : (P.centre === 'topleft' ? A.y : A.y + A.h);
        const maxR = P.rMax > 0 ? P.rMax : (P.centre === 'middle' ? Math.min(A.w, A.h) / 2 : Math.hypot(A.w, A.h));
        const minor = [], major = [];
        let n = 0;
        for (let r = P.ring, i = 1; r <= maxR + 1e-6 && i < 2000; r += P.ring, i++) { ((P.every && i % P.every === 0) ? major : minor).push([cx, cy, r]); n = i; }
        g.clip(A.x, A.y, A.w, A.h, () => {
          g.layer('Rings', () => { g.circles(minor, { c: P.ink, w: P.w }); g.circles(major, { c: P.ink2, w: P.wMajor }); });
          if (P.cross) g.layer('Centre', () => g.crosses([[cx, cy]], Math.min(6, P.ring), { c: P.ink2, w: 0.25 }));
          if (P.labels) g.layer('Labels', () => major.forEach(q => g.text(fmtLen(q[2], P), cx + q[2] + 0.6, cy - 0.8, { size: 2, c: P.ink2 })));
        });
        return `${n} rings, ${fmtLen(P.ring, P)} apart, out to ${fmtLen(n * P.ring, P)}.`;
      });

    defTemplate(13, 'ellipse-guide', 'Ellipse guide sheet', 'Geometric & drawing grids',
      'Circles seen in perspective: ellipses at chosen degrees (the ellipse degree is the angle of view; minor axis = major axis × sin(degree)).',
      [pText('degrees', 'Degrees (comma separated)', '15, 30, 45, 60, 75'), pLen('major', 'Major axis', 40, 5, 300), pInt('per', 'Ellipses per row (0 = fit)', 0, 0, 20), pSel('dir', 'Major axis', 'horizontal', [['horizontal', 'Horizontal'], ['vertical', 'Vertical']]),
        pBool('axes', 'Draw the axes', true), pBool('box', 'Draw the enclosing box', true), pW('w', 'Ellipse weight', 0.3)],
      (g, P, A) => {
        const degs = String(P.degrees).split(/[,\s]+/).map(Number).filter(v => v > 0 && v <= 90).slice(0, 12);
        if (!degs.length) return 'Enter at least one degree between 1 and 90.';
        const rowH = A.h / degs.length, a = P.major / 2;
        let total = 0;
        degs.forEach((dg, i) => {
          const b = a * Math.sin(dg * DEG);
          const ew = P.dir === 'horizontal' ? 2 * a : 2 * b, eh = P.dir === 'horizontal' ? 2 * b : 2 * a;
          const yc = A.y + rowH * (i + 0.5);
          const n = P.per > 0 ? P.per : Math.max(1, Math.floor((A.w - 14) / (ew + 6)));
          const gap = (A.w - 14 - n * ew) / Math.max(1, n);
          g.text(`${dg}°`, A.x, yc, { size: 3, bold: true, base: 'middle', c: P.ink2 });
          for (let k = 0; k < n; k++) {
            const xc = A.x + 14 + gap / 2 + k * (ew + gap) + ew / 2;
            if (eh > rowH * 0.98) continue;
            g.ellipse(xc, yc, ew / 2, eh / 2, 0, { c: P.ink2, w: P.w });
            if (P.box) g.rect(xc - ew / 2, yc - eh / 2, ew, eh, { c: P.ink, w: 0.1, dash: [1, 1] });
            if (P.axes) g.lines([[xc - ew / 2 - 2, yc, xc + ew / 2 + 2, yc], [xc, yc - eh / 2 - 2, xc, yc + eh / 2 + 2]], { c: P.ink, w: 0.12 });
            total++;
          }
        });
        return `${total} ellipses; major axis ${fmtLen(P.major, P)}; minor axes ${degs.map(d => fmtLen(P.major * Math.sin(d * DEG), P)).join(', ')}.`;
      }, { page: { orient: 'landscape', ink: '#a0a0a0', ink2: '#333333' } });

    defTemplate(14, 'grid-transfer', 'Grid-transfer (scaling) paper', 'Geometric & drawing grids',
      'A numbered and lettered grid for enlarging a reference picture square by square: draw the same grid, smaller, over the reference.',
      [pLen('cell', 'Square size', 25, 5, 100), pSel('numbering', 'Labels', 'numLet', [['numLet', 'Numbers across, letters down'], ['numNum', 'Numbers both ways'], ['none', 'No labels']]), pBool('both', 'Labels on all four sides', false),
        pBool('diag', 'Diagonals in each square', false), pW('w', 'Line weight', 0.25), pNum('refScale', 'Enlargement factor (for the note)', 4, 1, 50, 0.5, '×')],
      (g, P, A) => {
        const B = { x: A.x + 6, y: A.y + 6, w: A.w - 12, h: A.h - 12 };
        const r = g.grid(B, P.cell, P.cell, { minor: { c: P.ink, w: P.w } });
        if (P.diag) {
          const d = [];
          for (let i = 0; i < r.nx; i++) for (let j = 0; j < r.ny; j++) { const x = r.x0 + i * P.cell, y = r.y0 + j * P.cell; d.push([x, y, x + P.cell, y + P.cell], [x + P.cell, y, x, y + P.cell]); }
          g.layer('Diagonals', () => g.lines(d, { c: P.ink, w: P.w * 0.5, dash: [1, 1.2] }));
        }
        const letter = n => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
        if (P.numbering !== 'none') g.layer('Labels', () => {
          for (let i = 0; i < r.nx; i++) { const t = String(i + 1); g.text(t, r.x0 + (i + 0.5) * P.cell, r.y0 - 1.5, { size: 3, align: 'center', c: P.ink2, bold: true }); if (P.both) g.text(t, r.x0 + (i + 0.5) * P.cell, r.y0 + r.h + 4, { size: 3, align: 'center', c: P.ink2, bold: true }); }
          for (let j = 0; j < r.ny; j++) { const t = P.numbering === 'numLet' ? letter(j) : String(j + 1); g.text(t, r.x0 - 1.5, r.y0 + (j + 0.5) * P.cell, { size: 3, align: 'right', base: 'middle', c: P.ink2, bold: true }); if (P.both) g.text(t, r.x0 + r.w + 1.5, r.y0 + (j + 0.5) * P.cell, { size: 3, base: 'middle', c: P.ink2, bold: true }); }
        });
        return `${r.nx} × ${r.ny} squares of ${fmtLen(P.cell, P)}. For a ${P.refScale}× enlargement draw ${fmtLen(P.cell / P.refScale, P)} squares on the reference.`;
      }, { page: { ink: '#888888', ink2: '#333333' } });
