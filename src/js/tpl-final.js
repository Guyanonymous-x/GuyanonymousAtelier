    /**
     * TEMPLATES 110–119 mandala, 120–122 building & home, 123–126 maps & worldbuilding,
     * 127–137 planning & organising, 138–144 games & puzzles
     */
    const centreOf = A => [A.x + A.w / 2, A.y + A.h / 2, Math.min(A.w, A.h) / 2];
    const MANDALA_R = [pLen('radius', 'Radius (0 = fill the page)', 0, 0, 400)];
    const radiusOf = (P, A) => P.radius ? Math.min(P.radius, Math.min(A.w, A.h) / 2) : Math.min(A.w, A.h) / 2;
    function spokes(g, cx, cy, r0, r1, n, rot, o) { const segs = []; for (let i = 0; i < n; i++) { const a = (rot + i * 360 / n - 90) * DEG; segs.push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]); } g.lines(segs, o); }

    defTemplate(110, 'radial-segments', 'Radial segment paper', 'Mandala',
      'A circle cut into equal slices for symmetric drawing, with optional half-slice guides and rings.',
      MANDALA_R.concat([pSel('slices', 'Slices', '12', ['4', '6', '8', '10', '12', '16', '18', '24', '32'].map(v => [v, v])), pBool('halves', 'Faint half-slice lines', true), pInt('rings', 'Rings', 4, 0, 30), pDeg('rot', 'Turn', 0, 0, 360, 0.5)]),
      (g, P, A) => {
        const [cx, cy] = centreOf(A), R = radiusOf(P, A), n = +P.slices;
        if (P.halves) spokes(g, cx, cy, 0, R, n, P.rot + 180 / n, { c: '#dddddd', w: 0.12, dash: [1, 1] });
        for (let k = 1; k <= P.rings; k++) g.circle(cx, cy, R * k / (P.rings + 1), { c: '#cccccc', w: 0.15 });
        spokes(g, cx, cy, 0, R, n, P.rot, { c: P.ink2, w: 0.3 }); g.circle(cx, cy, R, { c: P.ink2, w: 0.4 });
        return `${n} slices of ${(360 / n).toFixed(1)}°.`;
      });
    defTemplate(111, 'polar-grid', 'Polar mandala grid', 'Mandala',
      'Concentric rings crossed by radial lines, with heavier rings and spokes at intervals.',
      MANDALA_R.concat([pLen('ringSp', 'Ring spacing', 5, 1, 40), pInt('spk', 'Radial lines', 36, 4, 360), pInt('everyR', 'Heavier ring every', 5, 0, 20), pInt('everyS', 'Heavier spoke every', 3, 0, 30), pBool('degLabels', 'Degree labels round the edge', true)]),
      (g, P, A) => {
        const [cx, cy] = centreOf(A), R = radiusOf(P, A) - (P.degLabels ? 5 : 0);
        for (let r = P.ringSp, k = 1; r <= R + 1e-6; r += P.ringSp, k++) g.circle(cx, cy, r, { c: P.everyR && k % P.everyR === 0 ? P.ink2 : '#cccccc', w: P.everyR && k % P.everyR === 0 ? 0.3 : 0.12 });
        const maj = [], min = [];
        for (let i = 0; i < P.spk; i++) { const a = (i * 360 / P.spk - 90) * DEG; (P.everyS && i % P.everyS === 0 ? maj : min).push([cx + P.ringSp * Math.cos(a), cy + P.ringSp * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a)]); if (P.degLabels && P.everyS && i % P.everyS === 0) g.text(String(Math.round(i * 360 / P.spk)), cx + (R + 2.5) * Math.cos(a), cy + (R + 2.5) * Math.sin(a), { size: 2, align: 'center', base: 'middle', c: '#888888' }); }
        g.lines(min, { c: '#cccccc', w: 0.12 }); g.lines(maj, { c: P.ink2, w: 0.25 });
        return `${Math.floor(R / P.ringSp)} rings × ${P.spk} spokes (${(360 / P.spk).toFixed(2)}° apart).`;
      });
    defTemplate(112, 'mandala-dots', 'Mandala dot grid', 'Mandala',
      'Dots where each ring meets each slice line, for dot mandalas and symmetric dot painting.',
      MANDALA_R.concat([pLen('ringSp', 'Ring spacing', 6, 2, 30), pInt('spk', 'Dots per ring', 24, 3, 144), pBool('grow', 'More dots on outer rings', true), pNum('dot', 'Dot size', 0.7, 0.2, 3, 0.1, 'mm'), pBool('faint', 'Faint guide lines', false)]),
      (g, P, A) => {
        const [cx, cy] = centreOf(A), R = radiusOf(P, A), pts = [[cx, cy]];
        for (let r = P.ringSp, k = 1; r <= R + 1e-6; r += P.ringSp, k++) { const n = P.grow ? P.spk * Math.max(1, Math.round(k / 3)) : P.spk; for (let i = 0; i < n; i++) { const a = (i * 360 / n - 90) * DEG; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } if (P.faint) g.circle(cx, cy, r, { c: '#eeeeee', w: 0.1 }); }
        g.dots(pts, P.dot / 2, P.ink);
        return `${pts.length} dots.`;
      });
    defTemplate(113, 'mirror-wedge', 'Mirror-wedge template', 'Mandala',
      'One slice of a mandala drawn large, with its centre fold line and faint arcs, to design in and then trace round the circle.',
      [pSel('slices', 'Slices in the full circle', '8', ['4', '6', '8', '12', '16'].map(v => [v, v])), pInt('arcs', 'Faint arcs', 8, 0, 40), pBool('fold', 'Centre fold line', true), pBool('ghost', 'Show the full circle faintly', true)],
      (g, P, A) => {
        const n = +P.slices, half = Math.PI / n, R = Math.min(A.h * 0.95, A.w / 2 / Math.sin(Math.min(half, Math.PI / 2)) * 0.95), cx = A.x + A.w / 2, cy = A.y + A.h - (A.h - R) / 2;
        if (P.ghost) { g.circle(cx, cy, R, { c: '#eeeeee', w: 0.1 }); spokes(g, cx, cy, 0, R, n, 180 / n, { c: '#eeeeee', w: 0.1 }); }
        const a0 = -Math.PI / 2 - half, a1 = -Math.PI / 2 + half;
        g.clip(A.x, A.y, A.w, A.h, () => { for (let k = 1; k <= P.arcs; k++) g.arc(cx, cy, R * k / (P.arcs + 1), a0, a1, { c: '#cccccc', w: 0.15 }); });
        const pts = [[cx, cy]]; for (let k = 0; k <= 40; k++) { const a = a0 + (a1 - a0) * k / 40; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } pts.push([cx, cy]);
        g.poly(pts, { c: P.ink2, w: 0.4 });
        if (P.fold) g.line(cx, cy, cx, cy - R, { c: '#c0504d', w: 0.2, dash: [2, 1.2] });
        return `One ${(360 / n).toFixed(1)}° slice of a ${n}-part mandala, radius ${fmtLen(R, P)}.`;
      });
    function flowerCircles(cx, cy, r, rings) { const out = [[cx, cy]]; for (let k = 1; k <= rings; k++) for (let s = 0; s < 6; s++) for (let i = 0; i < k; i++) { const a = s * 60 * DEG, b = (s + 2) * 60 * DEG; out.push([cx + r * (k * Math.cos(a) + i * Math.cos(b)), cy + r * (k * Math.sin(a) + i * Math.sin(b))]); } return out; }
    defTemplate(114, 'flower-of-life', 'Flower of Life grid', 'Mandala',
      'Overlapping circles of equal size on a hexagonal lattice, each passing through its neighbours’ centres; clipped to a bounding circle or filling the page.',
      [pLen('r', 'Circle radius (0 = fit the page)', 0, 0, 80), pInt('rings', 'Rings of circles round the centre', 2, 1, 12), pSel('bound', 'Edge', 'circle', [['circle', 'Bounding circle (classic)'], ['page', 'Fill the page']]), pBool('centres', 'Mark centres', false)],
      (g, P, A) => {
        const [cx, cy] = centreOf(A); P = Object.assign({}, P, { r: P.r || (P.bound === 'page' ? 15 : Math.min(A.w, A.h) / 2 / (P.rings + 1)) });
        if (P.bound === 'page') { const cs = []; const nx = Math.ceil(A.w / P.r) + 2, ny = Math.ceil(A.h / (P.r * SQRT3 / 2)) + 2; for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) cs.push([cx + (i + (j % 2 ? 0.5 : 0)) * P.r, cy + j * P.r * SQRT3 / 2]); g.clip(A.x, A.y, A.w, A.h, () => g.circles(cs.map(c => [c[0], c[1], P.r]), { c: P.ink2, w: 0.2 })); return `${cs.length} circles of radius ${fmtLen(P.r, P)} filling the page.`; }
        const cs = flowerCircles(cx, cy, P.r, P.rings), R = P.r * (P.rings + 1);
        g.circles(cs.map(c => [c[0], c[1], P.r]), { c: P.ink2, w: 0.25 });
        g.circle(cx, cy, R, { c: P.ink2, w: 0.45 });
        if (P.centres) g.dots(cs, 0.4, '#c0504d');
        return `${cs.length} circles; bounding circle radius ${fmtLen(R, P)}.`;
      });
    defTemplate(115, 'seed-of-life', 'Seed of Life starter sheet', 'Mandala',
      'Seven circles in six-fold symmetry (or the Egg / Fruit of Life), with construction centres and the hexagram that grows from it.',
      [pLen('r', 'Circle radius', 35, 5, 100), pSel('form', 'Figure', 'seed', [['seed', 'Seed of Life (7 circles)'], ['egg', 'Egg of Life (8 circles)'], ['fruit', 'Fruit of Life (13 circles)']]), pBool('hex', 'Hexagram guide', true), pBool('outer', 'Outer circle', true)],
      (g, P, A) => {
        const [cx, cy] = centreOf(A); let cs;
        if (P.form === 'seed') cs = flowerCircles(cx, cy, P.r, 1);
        else if (P.form === 'egg') { const r = P.r * 0.6; cs = [[cx, cy]]; for (let i = 0; i < 6; i++) cs.push([cx + 2 * r * Math.cos(i * 60 * DEG), cy + 2 * r * Math.sin(i * 60 * DEG)]); cs = cs.map(c => [c[0], c[1], r]); }
        else { const r = P.r * 0.45; cs = [[cx, cy]]; [2, 4].forEach(k => { for (let i = 0; i < 6; i++) cs.push([cx + k * r * Math.cos((i * 60 + 90) * DEG), cy + k * r * Math.sin((i * 60 + 90) * DEG)]); }); cs = cs.map(c => [c[0], c[1], r]); }
        if (cs[0].length === 2) cs = cs.map(c => [c[0], c[1], P.r]);
        g.circles(cs, { c: P.ink2, w: 0.3 });
        const R = P.form === 'seed' ? P.r * 2 : Math.max(...cs.map(c => Math.hypot(c[0] - cx, c[1] - cy) + c[2]));
        if (P.outer) g.circle(cx, cy, R, { c: P.ink2, w: 0.45 });
        if (P.hex) { const t = k => Array.from({ length: 4 }, (_, i) => [cx + R * Math.cos((k + i * 120 - 90) * DEG), cy + R * Math.sin((k + i * 120 - 90) * DEG)]); g.poly(t(0), { c: '#c0504d', w: 0.15, dash: [1.5, 1] }); g.poly(t(60), { c: '#c0504d', w: 0.15, dash: [1.5, 1] }); }
        g.dots(cs.map(c => [c[0], c[1]]), 0.45, '#555555');
        return `${cs.length} circles.`;
      });
    defTemplate(116, 'yantra-grid', 'Triangular yantra grid', 'Mandala',
      'Nested up- and down-pointing triangles inside concentric circles, with lotus-petal rings and a square gate border (bhupura).',
      MANDALA_R.concat([pInt('tris', 'Triangle pairs', 4, 1, 9), pInt('petals', 'Lotus petals (0 = none)', 8, 0, 32), pBool('gate', 'Square gate border', true), pBool('bindu', 'Centre point (bindu)', true)]),
      (g, P, A) => {
        const [cx, cy] = centreOf(A), R0 = radiusOf(P, A), R = P.gate ? R0 * 0.78 : R0;
        if (P.gate) { const s = R0 * 0.98, gw = s * 0.25; [0, 1, 2].forEach(k => { const d = s - k * 2.2; g.rect(cx - d, cy - d, 2 * d, 2 * d, { c: P.ink2, w: 0.25 }); }); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => g.rect(cx + dx * s - (dy ? gw / 2 : 3), cy + dy * s - (dx ? gw / 2 : 3), dy ? gw : 6, dx ? gw : 6, { c: P.ink2, w: 0.25 }, '#ffffff')); }
        g.circle(cx, cy, R, { c: P.ink2, w: 0.35 });
        const ri = P.petals ? R * 0.78 : R;
        if (P.petals) { g.circle(cx, cy, ri, { c: P.ink2, w: 0.25 }); for (let i = 0; i < P.petals; i++) { const a = (i + 0.5) * 360 / P.petals * DEG - Math.PI / 2, a0 = i * 360 / P.petals * DEG - Math.PI / 2, a1 = (i + 1) * 360 / P.petals * DEG - Math.PI / 2; const tip = [cx + R * Math.cos(a), cy + R * Math.sin(a)], p0 = [cx + ri * Math.cos(a0), cy + ri * Math.sin(a0)], p1 = [cx + ri * Math.cos(a1), cy + ri * Math.sin(a1)]; g.poly(bez(p0, [p0[0] + (tip[0] - cx) * 0.25, p0[1] + (tip[1] - cy) * 0.25], [tip[0] - (tip[0] - p0[0]) * 0.2, tip[1] - (tip[1] - p0[1]) * 0.2], tip).concat(bez(tip, [tip[0] - (tip[0] - p1[0]) * 0.2, tip[1] - (tip[1] - p1[1]) * 0.2], [p1[0] + (tip[0] - cx) * 0.25, p1[1] + (tip[1] - cy) * 0.25], p1)), { c: P.ink2, w: 0.25 }); } }
        const rt = ri * 0.95;
        for (let k = 0; k < P.tris; k++) { const r = rt * (1 - k / (P.tris + 0.6)); [-90, 90].forEach(a0 => { const pts = [0, 120, 240, 0].map(d => [cx + r * Math.cos((a0 + d) * DEG), cy + r * Math.sin((a0 + d) * DEG) + (a0 < 0 ? 1 : -1) * r * 0.08 * k]); g.poly(pts, { c: k % 2 ? '#c0504d' : P.ink2, w: 0.25 }); }); }
        if (P.bindu) g.circle(cx, cy, 0.8, null, P.ink);
        return `${P.tris * 2} triangles, ${P.petals} petals.`;
      });
    defTemplate(117, 'phyllotaxis', 'Phyllotaxis (sunflower) spiral dot paper', 'Mandala',
      'Dots placed at the golden angle (137.5°) with r ∝ √n, the pattern of sunflower seeds; optionally showing the 13, 21 and 34 parastichy spirals.',
      MANDALA_R.concat([pInt('nDots', 'Dots', 600, 50, 5000), pDeg('ga', 'Turn between dots', 137.508, 120, 160, 0.001), pNum('dot', 'Dot size', 1, 0.2, 4, 0.1, 'mm'), pBool('growDots', 'Dots grow outward', true), pSel('spirals', 'Show spirals', 'none', [['none', 'None'], ['13', '13'], ['21', '21'], ['34', '34'], ['55', '55']])]),
      (g, P, A) => {
        const [cx, cy] = centreOf(A), R = radiusOf(P, A), c = R / Math.sqrt(P.nDots), pts = [];
        for (let n = 0; n < P.nDots; n++) { const r = c * Math.sqrt(n), a = n * P.ga * DEG; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), n]); }
        if (P.spirals !== 'none') { const m = +P.spirals; for (let s = 0; s < m; s++) { const line = pts.filter(p => p[2] % m === s).map(p => [p[0], p[1]]); if (line.length > 1) g.poly(line, { c: '#c0504d', w: 0.15 }); } }
        pts.forEach(p => g.circle(p[0], p[1], P.dot / 2 * (P.growDots ? 0.4 + 0.6 * Math.sqrt(p[2] / P.nDots) : 1), null, P.ink));
        return `${P.nDots} dots at ${P.ga}°.`;
      });
    defTemplate(118, 'compass-guide', 'Compass-construction guide sheet', 'Mandala',
      'A marked centre with radius ticks along eight directions, a protractor ring with degree marks, and faint concentric guides for compass work.',
      MANDALA_R.concat([pLen('tick', 'Radius tick spacing', 5, 1, 20), pInt('every', 'Label every', 2, 1, 10), pSel('ring', 'Degree ring', '5', [['1', '1° ticks'], ['5', '5° ticks'], ['15', '15° ticks']]), pBool('guides', 'Faint circles', true)]),
      (g, P, A) => {
        const [cx, cy] = centreOf(A), R = radiusOf(P, A) - 6, step = +P.ring;
        if (P.guides) for (let r = P.tick * 2; r < R; r += P.tick * 2) g.circle(cx, cy, r, { c: '#eeeeee', w: 0.1 });
        for (let d = 0; d < 360; d++) { if (d % step && d % 5) continue; if (d % step) continue; const a = (d - 90) * DEG, L = d % 45 === 0 ? 5 : d % 15 === 0 ? 3.5 : d % 5 === 0 ? 2.2 : 1.2; g.line(cx + R * Math.cos(a), cy + R * Math.sin(a), cx + (R - L) * Math.cos(a), cy + (R - L) * Math.sin(a), { c: P.ink2, w: 0.15 }); if (d % 15 === 0) g.text(String(d), cx + (R + 3) * Math.cos(a), cy + (R + 3) * Math.sin(a), { size: 2, align: 'center', base: 'middle', c: '#666666' }); }
        g.circle(cx, cy, R, { c: P.ink2, w: 0.3 });
        for (let k = 0; k < 8; k++) { const a = k * 45 * DEG, ux = Math.cos(a), uy = Math.sin(a); g.line(cx, cy, cx + (R - 6) * ux, cy + (R - 6) * uy, { c: '#cccccc', w: 0.12 }); for (let i = 1; i * P.tick < R - 6; i++) { const x = cx + i * P.tick * ux, y = cy + i * P.tick * uy; g.line(x - uy * 1, y + ux * 1, x + uy * 1, y - ux * 1, { c: P.ink2, w: 0.15 }); if (k === 0 && i % P.every === 0) g.text(fmtLen(i * P.tick, P).replace(/\.00?/, ''), x, y + 3, { size: 1.8, align: 'center', c: '#888888' }); } }
        g.line(cx - 3, cy, cx + 3, cy, { c: '#c0504d', w: 0.3 }); g.line(cx, cy - 3, cx, cy + 3, { c: '#c0504d', w: 0.3 });
        return `Radius ticks every ${fmtLen(P.tick, P)}; degree ring at ${step}°.`;
      });
    defTemplate(119, 'rangoli-grid', 'Square mandala / rangoli dot grid', 'Mandala',
      'A square (or diamond) dot grid for kolam and rangoli, with optional diagonal guides and centre cross.',
      [pInt('dotsN', 'Dots across the middle', 13, 3, 41), pLen('sp', 'Dot spacing', 13, 3, 30), pSel('shape', 'Shape', 'square', [['square', 'Square'], ['diamond', 'Diamond (kolam, rows shrink to a point)'], ['all', 'Fill the page']]), pBool('diags', 'Diagonal guides', true), pNum('dot', 'Dot size', 1.4, 0.3, 4, 0.1, 'mm')],
      (g, P, A) => {
        const [cx, cy] = centreOf(A), s = P.sp, h = Math.floor(P.dotsN / 2), pts = [];
        if (P.shape === 'all') { for (let y = cy - Math.floor(A.h / 2 / s) * s; y <= A.y + A.h; y += s) for (let x = cx - Math.floor(A.w / 2 / s) * s; x <= A.x + A.w; x += s) pts.push([x, y]); }
        else for (let j = -h; j <= h; j++) for (let i = -h; i <= h; i++) if (P.shape === 'square' || Math.abs(i) + Math.abs(j) <= h) pts.push([cx + i * s, cy + j * s]);
        if (P.diags) g.clip(A.x, A.y, A.w, A.h, () => g.lines(angledLines(A, 45, s * SQRT2 / 2 * 2, cx, cy).concat(angledLines(A, -45, s * SQRT2, cx, cy)), { c: '#eeeeee', w: 0.12 }));
        g.dots(pts, P.dot / 2, P.ink);
        return `${pts.length} dots ${fmtLen(s, P)} apart.`;
      });

    /* ---------------- 120–122 building & home ---------------- */
    defTemplate(120, 'cut-list', 'Woodworking cut-list sheet', 'Building & home',
      'A cut list (part, quantity, length, width, thickness, material, notes) above stock-board strips scaled to fit, for laying out cuts with the kerf.',
      [pInt('cutRows', 'Cut-list rows', 14, 4, 40), pInt('boards', 'Board strips', 4, 0, 10), pLen('stockL', 'Board length', 2440, 300, 5000), pLen('stockW', 'Board width', 140, 20, 1220), pLen('kerf', 'Saw kerf', 3, 0, 6), pText('project', 'Project', '')],
      (g, P, A) => {
        g.field(A.x, A.y + 5, A.w * 0.6, 'Project', { size: 3.4 }); if (P.project) g.text(P.project, A.x + 16, A.y + 4.4, { size: 3.4 });
        const rowH = 7, tH = 8 + P.cutRows * rowH;
        g.table({ x: A.x, y: A.y + 9, w: A.w, h: tH }, [{ label: 'Part', w: 2.2 }, { label: 'Qty', w: 0.6 }, { label: 'Length', w: 1 }, { label: 'Width', w: 1 }, { label: 'Thick', w: 0.8 }, { label: 'Material', w: 1.4 }, { label: 'Notes', w: 2 }], rowH, 8, { rows: P.cutRows, headFill: '#eeeeee' });
        if (P.boards) {
          const y0 = A.y + 9 + tH + 8, bh = Math.min(22, (A.y + A.h - y0) / P.boards - 4), sc = A.w / P.stockL, segs = [];
          g.text(`Stock boards ${fmtLen(P.stockL, P)} × ${fmtLen(P.stockW, P)} (scale 1:${Math.round(1 / sc)}); ticks every 100 mm; kerf ${fmtLen(P.kerf, P)}`, A.x, y0 - 2, { size: 2.4, italic: true });
          for (let b = 0; b < P.boards; b++) { const y = y0 + b * (bh + 4); g.rect(A.x, y, A.w, bh, { c: P.ink2, w: 0.3 }); for (let m = 100; m < P.stockL; m += 100) segs.push([A.x + m * sc, y + bh - (m % 500 ? 1.2 : 2.5), A.x + m * sc, y + bh]); }
          g.lines(segs, { c: '#999999', w: 0.12 });
        }
        return `${P.cutRows} parts; ${P.boards} board diagrams.`;
      });
    defTemplate(121, 'garden-plan', 'Garden planning grid', 'Building & home',
      'Raised-bed or plot grid in square-foot (or 30 cm) sections, each subdivided for 1, 4, 9 or 16 plants, with a compass and a planting key.',
      [pLen('bedW', 'Bed width', 1219.2, 300, 10000), pLen('bedL', 'Bed length', 2438.4, 300, 20000), pSel('sq', 'Section size', 'ft', [['ft', '1 foot'], ['30', '30 cm']]), pSel('sub', 'Plants per square guide', '4', [['1', '1'], ['4', '4 (2 × 2)'], ['9', '9 (3 × 3)'], ['16', '16 (4 × 4)']]), pBool('key', 'Planting key', true)],
      (g, P, A) => {
        const sq = P.sq === 'ft' ? 304.8 : 300, nx = Math.max(1, Math.round(P.bedW / sq)), ny = Math.max(1, Math.round(P.bedL / sq)), keyH = P.key ? 40 : 0;
        const cell = Math.min((A.w - 12) / nx, (A.h - keyH - 12) / ny), x0 = A.x + (A.w - nx * cell) / 2, y0 = A.y + 8, k = Math.sqrt(+P.sub);
        if (k > 1) g.grid({ x: x0, y: y0, w: nx * cell, h: ny * cell }, cell / k, cell / k, { minor: { c: '#e2e2e2', w: 0.1, dash: [0.6, 0.6] }, align: 'start' });
        g.grid({ x: x0, y: y0, w: nx * cell, h: ny * cell }, cell, cell, { minor: { c: '#5b8c3a', w: 0.35 }, border: true, align: 'start' });
        g.text('N ↑', x0 + nx * cell + 3, y0 + 4, { size: 3, bold: true });
        if (P.key) { const ky = A.y + A.h - keyH + 4; g.text('Key', A.x, ky, { size: 3, bold: true }); for (let i = 0; i < 8; i++) { const x = A.x + (i % 4) * A.w / 4, y = ky + 4 + Math.floor(i / 4) * 12; g.rect(x, y, 8, 8, { c: '#999999', w: 0.2 }); g.hline(x + 10, x + A.w / 4 - 4, y + 7, { c: P.ink, w: 0.15 }); } }
        return `${nx} × ${ny} sections of ${P.sq === 'ft' ? '1 ft' : '30 cm'}; each square shown ${fmtLen(cell, P)}.`;
      });
    const FURN = [['Bed (queen)', 1524, 2032, 'rect'], ['Bed (single)', 914, 1905, 'rect'], ['Sofa', 2134, 914, 'rect'], ['Armchair', 813, 813, 'rect'], ['Dining table', 1829, 914, 'rect'], ['Round table', 1067, 1067, 'circle'], ['Chair', 457, 457, 'rect'], ['Desk', 1524, 762, 'rect'], ['Bath', 1524, 762, 'rect'], ['Toilet', 457, 711, 'rect'], ['Fridge', 762, 762, 'rect'], ['Wardrobe', 1219, 610, 'rect'], ['Door swing', 813, 813, 'door']];
    defTemplate(122, 'floor-plan', 'Floor plan graph paper', 'Building & home',
      'Architect’s graph paper at ¼ inch = 1 foot (or 1:50 / 1:100), with heavier lines every 5 feet (or metre) and a strip of common furniture outlines at the same scale to trace.',
      [pSel('scale', 'Scale', 'q', [['q', '¼ in = 1 ft (1:48)'], ['e', '⅛ in = 1 ft (1:96)'], ['50', '1:50'], ['100', '1:100']]), pBool('furn', 'Furniture outlines strip', true), pBool('bar', 'Scale bar', true)],
      (g, P, A) => {
        const imp = P.scale === 'q' || P.scale === 'e', ratio = P.scale === 'q' ? 48 : P.scale === 'e' ? 96 : +P.scale, unit = imp ? 304.8 / ratio : 1000 / ratio / (P.scale === '50' ? 2 : 1), every = imp ? 5 : (P.scale === '50' ? 2 : 1);
        const furnH = P.furn ? 42 : 0, G = { x: A.x, y: A.y, w: A.w, h: A.h - furnH - (P.bar ? 8 : 0) };
        const r = g.grid(G, unit, unit, { minor: { c: '#cfe0f0', w: 0.12 }, major: { c: '#7aa6d8', w: 0.3 }, every, border: true });
        if (P.bar) { const by = G.y + G.h + 5, L = unit * every * 2; g.rect(A.x, by - 1.5, L / 2, 1.5, null, P.ink); g.rect(A.x + L / 2, by - 1.5, L / 2, 1.5, { c: P.ink, w: 0.2 }); g.text(`0       ${imp ? every + ' ft' : every * (P.scale === '50' ? 0.5 : 1) + ' m'}       ${imp ? every * 2 + ' ft' : every * 2 * (P.scale === '50' ? 0.5 : 1) + ' m'}   (scale ${imp ? (P.scale === 'q' ? '¼ in = 1 ft' : '⅛ in = 1 ft') : '1:' + ratio})`, A.x, by + 3.5, { size: 2.2 }); }
        if (P.furn) {
          const fy = A.y + A.h - furnH + 3, sc = 1 / ratio; let x = A.x;
          g.text('Furniture at the same scale (trace or cut out)', A.x, fy, { size: 2.4, bold: true });
          FURN.forEach(([nm, w, d, kind]) => { const fw = w * sc, fd = d * sc; if (x + fw > A.x + A.w) return; const y = fy + 4; if (kind === 'circle') g.circle(x + fw / 2, y + fd / 2, fw / 2, { c: P.ink, w: 0.25 }); else if (kind === 'door') { g.line(x, y + fd, x, y, { c: P.ink, w: 0.3 }); g.arc(x, y + fd, fw, -Math.PI / 2, 0, { c: P.ink, w: 0.15, dash: [0.8, 0.6] }); } else g.rect(x, y, fw, fd, { c: P.ink, w: 0.25 }); g.text(nm, x, y + Math.max(fd, 6) + 3, { size: 1.6 }); x += Math.max(fw, g.textWidth(nm, 1.6)) + 3; });
        }
        return `${r.nx} × ${r.ny} squares; one square = ${imp ? '1 ft' : (P.scale === '50' ? '0.5 m' : '1 m')}; room area up to ${imp ? r.nx + ' × ' + r.ny + ' ft' : ''}.`;
      });

    /* ---------------- 123–126 maps & worldbuilding ---------------- */
    defTemplate(123, 'topo-paper', 'Topographic contour paper', 'Maps & worldbuilding',
      'Faint random contour lines (index contour every fifth) to draw terrain over, with a grid and a north arrow.',
      [pInt('seed', 'Terrain seed', 11, 1, 9999), pNum('scaleT', 'Terrain size', 1, 0.3, 4, 0.05, '×'), pInt('levels', 'Contour lines', 18, 4, 60), pLen('gridSp', 'Map grid', 20, 0, 100), pBool('north', 'North arrow', true), pNum('fade', 'Contour strength', 0.5, 0.1, 1, 0.05)],
      (g, P, A) => {
        const nz = makeNoise(P.seed), f = (x, y) => nz((x - A.x) / (60 * P.scaleT), (y - A.y) / (60 * P.scaleT), 5);
        const lv = Array.from({ length: P.levels }, (_, i) => 0.2 + 0.6 * (i + 0.5) / P.levels), segs = contourSegs(f, A, Math.round(A.w / 1.5), Math.round(A.h / 1.5), lv);
        segs.forEach((s, i) => g.lines(s, { c: '#a0704a', w: i % 5 === 4 ? 0.3 : 0.13, a: P.fade }));
        if (P.gridSp) g.grid(A, P.gridSp, P.gridSp, { minor: { c: '#9bbbd8', w: 0.12 }, border: true, align: 'start' });
        if (P.north) { const x = A.x + A.w - 10, y = A.y + 14; g.poly([[x, y - 9], [x + 3, y], [x, y - 2.5], [x - 3, y]], null, true, P.ink); g.text('N', x, y - 11, { size: 3.4, bold: true, align: 'center' }); }
        return `${P.levels} contour levels (seed ${P.seed}).`;
      });
    defTemplate(124, 'hex-atlas', 'Hex atlas (big hexes with sub-hexes)', 'Maps & worldbuilding',
      'Large numbered hexes, each divided into smaller hexes for a nested-scale map (for example 30-mile hexes of 5 × 6-mile hexes), with a scale note.',
      [pLen('big', 'Large hex size (across the flats)', 50, 15, 200), pInt('subs', 'Small hexes across each large hex', 5, 2, 12), pBool('pointy', 'Pointy-top', false), pBool('numbers', 'Number the large hexes', true), pText('scaleNote', 'Scale note', 'Large hex = 30 miles; small hex = 6 miles')],
      (g, P, A) => {
        const Rb = P.big / SQRT3, rs = Rb / P.subs, small = hexCentres(A, rs, P.pointy, false);
        g.clip(A.x, A.y, A.w, A.h - 6, () => {
          g.layer('Small hexes', () => small.forEach(c => { const p = hexPoints(c.x, c.y, rs, P.pointy); g.poly(p.concat([p[0]]), { c: '#d6d6d6', w: 0.1 }); }));
          const big = hexCentres(A, Rb, !P.pointy, false);
          g.layer('Large hexes', () => big.forEach((c, i) => { const p = hexPoints(c.x, c.y, Rb * 1.0, !P.pointy); g.poly(p.concat([p[0]]), { c: P.ink2, w: 0.4 }); if (P.numbers) g.text(String(i + 1).padStart(3, '0'), c.x, c.y - Rb * 0.7, { size: 2.2, align: 'center', c: '#888888' }); }));
        });
        g.text(P.scaleNote, A.x, A.y + A.h - 1, { size: 2.6, italic: true });
        return `Large hexes ${fmtLen(P.big, P)}; ${P.subs} small hexes across each.`;
      });
    defTemplate(125, 'family-tree', 'Family tree / genealogy chart', 'Maps & worldbuilding',
      'A pedigree chart (you, parents, grandparents… with birth, marriage and death lines) or a semicircular fan chart.',
      [pSel('form', 'Chart', 'pedigree', [['pedigree', 'Pedigree (boxes left to right)'], ['fan', 'Fan chart (half circle)']]), pInt('gens', 'Generations', 4, 2, 7), pBool('dates', 'Born / married / died lines', true)],
      (g, P, A) => {
        const G = P.gens;
        if (P.form === 'fan') {
          const cx = A.x + A.w / 2, R = Math.min(A.w / 2, A.h * 0.9), cy = A.y + A.h * 0.05 + R, r0 = R / (G + 0.5);
          g.circle(cx, cy, r0 * 0.5, { c: P.ink2, w: 0.3 });
          for (let k = 1; k < G; k++) { const ri = r0 * (k - 0.5), ro = r0 * (k + 0.5); g.arc(cx, cy, ro, Math.PI, 2 * Math.PI, { c: P.ink2, w: 0.3 }); const n = 2 ** k; for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; g.line(cx + ri * Math.cos(a), cy + ri * Math.sin(a), cx + ro * Math.cos(a), cy + ro * Math.sin(a), { c: P.ink2, w: 0.25 }); } }
          g.line(cx - R, cy, cx + R, cy, { c: P.ink2, w: 0.3 });
          return `Fan chart, ${G} generations (${2 ** G - 1} people).`;
        }
        const colW = A.w / G;
        for (let k = 0; k < G; k++) { const n = 2 ** k, slotH = A.h / n, bh = Math.min(slotH * 0.86, P.dates ? 22 : 9), bw = colW - 6; for (let i = 0; i < n; i++) { const x = A.x + k * colW, yc = A.y + (i + 0.5) * slotH, y = yc - bh / 2; g.rect(x, y, bw, bh, { c: P.ink2, w: 0.3 }); if (bh > 8) g.text(k === 0 ? 'Name' : (i % 2 ? 'Mother' : 'Father'), x + 1, y + 2.6, { size: Math.min(2, bh / 5), c: '#999999' }); if (P.dates && bh >= 14) ['b.', 'm.', 'd.'].forEach((t, j) => { const ly = y + bh * (0.45 + j * 0.2); g.text(t, x + 1, ly, { size: 1.8, c: '#999999' }); g.hline(x + 4, x + bw - 1, ly, { c: '#cccccc', w: 0.12 }); }); if (k < G - 1) { const nx = A.x + (k + 1) * colW, y1 = A.y + (2 * i + 0.5) * slotH / 2, y2 = A.y + (2 * i + 1.5) * slotH / 2; g.lines([[x + bw, yc, nx - 3, yc], [nx - 3, y1, nx - 3, y2], [nx - 3, y1, nx, y1], [nx - 3, y2, nx, y2]], { c: P.ink2, w: 0.2 }); } } }
        return `Pedigree chart, ${G} generations (${2 ** G - 1} boxes).`;
      }, { page: { orient: 'landscape' } });
    defTemplate(126, 'timeline', 'Timeline paper', 'Maps & worldbuilding',
      'A long horizontal axis with major and minor ticks and labels from a start year, with event stems above and below.',
      [pInt('startY', 'Start (year or number)', 1900, -100000, 100000), pInt('step', 'Step per major tick', 10, 1, 100000), pInt('majors', 'Major ticks', 12, 2, 60), pInt('minors', 'Minor ticks between', 9, 0, 19), pInt('stems', 'Event stems above and below each major', 1, 0, 4), pInt('bands', 'Era bands', 2, 0, 6)],
      (g, P, A) => {
        const y = A.y + A.h / 2, dx = A.w / P.majors, segs = [];
        for (let b = 0; b < P.bands; b++) { const by = A.y + 4 + b * 9; g.rect(A.x, by, A.w, 7, { c: '#cccccc', w: 0.15 }); g.text('Era', A.x + 1, by + 4.8, { size: 2, c: '#aaaaaa' }); }
        g.line(A.x, y, A.x + A.w, y, { c: P.ink, w: 0.6 });
        for (let i = 0; i <= P.majors; i++) { const x = A.x + i * dx; segs.push([x, y - 4, x, y + 4]); g.text(String(P.startY + i * P.step), x, y + 8, { size: 2.6, align: 'center' }); for (let m = 1; m <= P.minors && i < P.majors; m++) { const xm = x + dx * m / (P.minors + 1); g.line(xm, y - 1.5, xm, y + 1.5, { c: P.ink, w: 0.15 }); } for (let s = 0; s < P.stems && i < P.majors; s++) { const xs = x + dx * (s + 0.5) / P.stems, up = (i + s) % 2 === 0, L = A.h * 0.3; g.line(xs, y, xs, up ? y - L : y + L, { c: '#bbbbbb', w: 0.15, dash: [1, 1] }); g.rect(xs - dx * 0.4, up ? y - L - 12 : y + L, dx * 0.8, 12, { c: '#bbbbbb', w: 0.15 }); } }
        g.lines(segs, { c: P.ink, w: 0.4 });
        return `${P.startY} to ${P.startY + P.majors * P.step}.`;
      }, { page: { orient: 'landscape' } });

    /* ---------------- 127–137 planning & organising ---------------- */
    function plainTable(g, P, A, cols, rowH, o) { return g.table(A, cols.map(c => typeof c === 'string' ? { label: c, w: 1 } : { label: c[0], w: c[1] }), rowH, 8, Object.assign({ headFill: '#eeeeee', zebra: P.zebra ? '#f6f6f6' : null }, o || {})); }
    const ZEBRA = pBool('zebra', 'Shade alternate rows', true);
    defTemplate(127, 'ledger', 'Ledger / accounting paper', 'Planning & organising',
      'Columns for date, description, reference, debit, credit and balance, with the money columns split for cents.',
      [pLen('rowH', 'Row height', 6.35, 4, 12), ZEBRA, pBool('cents', 'Cents divider in money columns', true), pText('acct', 'Account', '')],
      (g, P, A) => {
        g.field(A.x, A.y + 5, A.w * 0.55, 'Account', { size: 3.2 }); g.field(A.x + A.w * 0.6, A.y + 5, A.w * 0.4, 'Period', { size: 3.2 });
        const B = { x: A.x, y: A.y + 9, w: A.w, h: A.h - 9 }, t = plainTable(g, P, B, [['Date', 1], ['Description', 3.2], ['Ref', 0.8], ['Debit', 1.4], ['Credit', 1.4], ['Balance', 1.4]], P.rowH);
        if (P.cents) { const segs = []; [3, 4, 5].forEach(i => { const x = t.xs[i + 1] - (t.xs[i + 1] - t.xs[i]) * 0.28; segs.push([x, B.y + 8, x, B.y + t.h]); }); g.lines(segs, { c: '#c0504d', w: 0.12 }); }
        return `${t.nRows} rows.`;
      }, { page: { orient: 'landscape' } });
    function monthGrid(g, P, A, y, m, startMon) {
      const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), off = (first - (startMon ? 1 : 0) + 7) % 7, rows = Math.ceil((off + days) / 7);
      const names = DAY_NAMES.slice(startMon ? 1 : 0).concat(startMon ? [DAY_NAMES[0]] : []), cw = A.w / 7, hh = 7, rh = (A.h - hh) / rows;
      g.fillRect(A.x, A.y, A.w, hh, '#eeeeee', 1); names.forEach((d, i) => g.text(A.w > 120 ? d : d.slice(0, 3), A.x + (i + 0.5) * cw, A.y + 4.8, { size: Math.min(3, cw / 7), align: 'center', bold: true }));
      g.grid({ x: A.x, y: A.y + hh, w: A.w, h: rows * rh }, cw, rh, { minor: { c: P.ink2, w: 0.25 }, border: true, align: 'start' });
      g.rect(A.x, A.y, A.w, hh + rows * rh, { c: P.ink2, w: 0.35 });
      for (let d = 1; d <= days; d++) { const k = off + d - 1; g.text(String(d), A.x + (k % 7) * cw + 1.5, A.y + hh + Math.floor(k / 7) * rh + Math.min(4.5, rh * 0.3), { size: Math.min(3.4, rh * 0.25, cw * 0.25), bold: true }); }
    }
    defTemplate(128, 'calendar', 'Calendar and planner pages', 'Planning & organising',
      'A month grid for any month and year (one page per month for a whole year if you like), a year at a glance, a week planner, or a day planner with hours.',
      [pSel('calKind', 'Layout', 'month', [['month', 'Month'], ['year', 'Year at a glance'], ['week', 'Week'], ['day', 'Day (hours)']]), pInt('year', 'Year', 2027, 1900, 2200), pSel('month', 'Month', '0', MONTH_NAMES.map((m, i) => [String(i), m])), pInt('monthsN', 'Months to print (one per page)', 1, 1, 12), pBool('startMon', 'Weeks start on Monday', false), pInt('hourFrom', 'Day: first hour', 7, 0, 23), pInt('hourTo', 'Day: last hour', 21, 1, 24), pBool('notes', 'Notes box', true)],
      (g, P, A, lp, { pageIdx }) => {
        if (P.calKind === 'year') {
          g.text(String(P.year), A.x + A.w / 2, A.y + 8, { size: 9, bold: true, align: 'center' });
          fillCells({ x: A.x, y: A.y + 14, w: A.w, h: A.h - 14 }, 12, A.w > A.h ? 4 : 3, 5).forEach((c, i) => { g.text(MONTH_NAMES[i], c.x, c.y + 3.5, { size: 3.2, bold: true }); monthGrid(g, P, { x: c.x, y: c.y + 5, w: c.w, h: c.h - 5 }, P.year, i, P.startMon); });
          return `Year at a glance ${P.year}.`;
        }
        if (P.calKind === 'month') {
          const mi = (+P.month + pageIdx) % 12, yr = P.year + Math.floor((+P.month + pageIdx) / 12);
          g.text(`${MONTH_NAMES[mi]} ${yr}`, A.x, A.y + 9, { size: 9, bold: true });
          const nb = P.notes ? 30 : 0; monthGrid(g, P, { x: A.x, y: A.y + 14, w: A.w, h: A.h - 14 - nb }, yr, mi, P.startMon);
          if (P.notes) g.box(A.x, A.y + A.h - nb + 4, A.w, nb - 4, 'Notes', { lines: 6.5 });
          return `${MONTH_NAMES[mi]} ${yr}${P.monthsN > 1 ? ` (page ${pageIdx + 1} of ${P.monthsN})` : ''}.`;
        }
        if (P.calKind === 'week') {
          g.field(A.x, A.y + 6, A.w * 0.5, 'Week of', { size: 3.6 });
          const names = DAY_NAMES.slice(P.startMon ? 1 : 0).concat(P.startMon ? [DAY_NAMES[0]] : []), cells = fillCells({ x: A.x, y: A.y + 11, w: A.w, h: A.h - 11 }, P.notes ? 8 : 7, 2, 3);
          cells.forEach((c, i) => g.box(c.x, c.y, c.w, c.h, i < 7 ? names[i] : 'Notes', { lines: 7, bold: true, size: 3 }));
          return 'Week planner.';
        }
        g.field(A.x, A.y + 6, A.w * 0.5, 'Date', { size: 3.6 });
        const hours = Math.max(1, P.hourTo - P.hourFrom), sideW = P.notes ? A.w * 0.34 : 0, B = { x: A.x, y: A.y + 12, w: A.w - sideW - (sideW ? 4 : 0), h: A.h - 12 }, rh = B.h / (hours * 2);
        for (let k = 0; k <= hours * 2; k++) { const y = B.y + k * rh; g.hline(B.x + 12, B.x + B.w, y, { c: k % 2 ? '#cccccc' : P.ink2, w: k % 2 ? 0.12 : 0.25, dash: k % 2 ? [1, 1] : null }); if (k % 2 === 0 && k < hours * 2) { const h = P.hourFrom + k / 2; g.text(`${((h + 11) % 12) + 1} ${h < 12 || h === 24 ? 'am' : 'pm'}`, B.x + 10, y + 3.5, { size: 2.6, align: 'right' }); } }
        if (sideW) { g.box(A.x + A.w - sideW, B.y, sideW, B.h * 0.45, 'Top priorities', { lines: 8, bold: true }); g.box(A.x + A.w - sideW, B.y + B.h * 0.48, sideW, B.h * 0.52, 'Notes', { lines: 8, bold: true }); }
        return `Day planner ${P.hourFrom}:00–${P.hourTo}:00.`;
      }, { pages: P => P.calKind === 'month' ? P.monthsN : 1 });
    defTemplate(129, 'gantt', 'Gantt chart paper', 'Planning & organising',
      'Task rows against a time grid of days, weeks or months, with a column for the owner and a heavier line at each period.',
      [pInt('tasks', 'Task rows', 20, 4, 60), pInt('periods', 'Time columns', 26, 4, 120), pSel('unitT', 'Time unit', 'week', [['day', 'Days'], ['week', 'Weeks'], ['month', 'Months']]), pInt('groupT', 'Heavier line every', 4, 0, 31), ZEBRA],
      (g, P, A) => {
        const lw = A.w * 0.28, ow = A.w * 0.08, gx = A.x + lw + ow, gw = A.w - lw - ow, hh = 10, rh = (A.h - hh) / P.tasks, cw = gw / P.periods;
        if (P.zebra) for (let r = 1; r < P.tasks; r += 2) g.fillRect(A.x, A.y + hh + r * rh, A.w, rh, '#f6f6f6', 1);
        g.fillRect(A.x, A.y, A.w, hh, '#eeeeee', 1); g.text('Task', A.x + 2, A.y + 6.5, { size: 3, bold: true }); g.text('Who', A.x + lw + 1.5, A.y + 6.5, { size: 3, bold: true });
        for (let c = 0; c < P.periods; c++) g.text(String(c + 1), gx + (c + 0.5) * cw, A.y + 6.5, { size: Math.min(2.6, cw * 0.5), align: 'center' });
        const segs = [], maj = [];
        for (let r = 0; r <= P.tasks; r++) segs.push([A.x, A.y + hh + r * rh, A.x + A.w, A.y + hh + r * rh]);
        for (let c = 0; c <= P.periods; c++) (P.groupT && c % P.groupT === 0 ? maj : segs).push([gx + c * cw, A.y, gx + c * cw, A.y + A.h]);
        g.lines(segs, { c: '#cccccc', w: 0.12 }); g.lines(maj, { c: P.ink2, w: 0.3 }); g.lines([[A.x + lw, A.y, A.x + lw, A.y + A.h], [gx, A.y, gx, A.y + A.h]], { c: P.ink2, w: 0.35 });
        g.rect(A.x, A.y, A.w, A.h, { c: P.ink2, w: 0.4 });
        return `${P.tasks} tasks × ${P.periods} ${P.unitT}s.`;
      }, { page: { orient: 'landscape' } });
    defTemplate(130, 'habit-tracker', 'Habit tracker', 'Planning & organising',
      'Habits down the side and the days of the month across the top, with weekend shading and a total column.',
      [pInt('habits', 'Habits', 12, 3, 40), pInt('daysN', 'Days', 31, 7, 31), pInt('year', 'Year (for weekends; 0 = none)', 2027, 0, 2200), pSel('month', 'Month', '0', MONTH_NAMES.map((m, i) => [String(i), m])), pSel('cellShape', 'Cells', 'square', [['square', 'Squares'], ['circle', 'Circles']])],
      (g, P, A) => {
        g.text(P.year ? `${MONTH_NAMES[+P.month]} ${P.year}` : 'Month: __________', A.x, A.y + 6, { size: 5, bold: true });
        const lw = A.w * 0.25, tw = 12, B = { x: A.x, y: A.y + 10, w: A.w, h: A.h - 10 }, cw = (B.w - lw - tw) / P.daysN, rh = (B.h - 8) / P.habits, bx = Math.min(cw, rh) * 0.76;
        for (let d = 0; d < P.daysN; d++) { const x = B.x + lw + d * cw, wd = P.year ? new Date(P.year, +P.month, d + 1).getDay() : -1; if (wd === 0 || wd === 6) g.fillRect(x, B.y, cw, 8 + P.habits * rh, '#f0f0f0', 1); g.text(String(d + 1), x + cw / 2, B.y + 5.5, { size: Math.min(2.6, cw * 0.55), align: 'center' }); }
        g.text('Total', B.x + B.w - tw / 2, B.y + 5.5, { size: 2.4, align: 'center', bold: true });
        for (let h = 0; h < P.habits; h++) { const y = B.y + 8 + h * rh; g.hline(B.x, B.x + B.w, y + rh, { c: '#bbbbbb', w: 0.15 }); for (let d = 0; d < P.daysN; d++) { const x = B.x + lw + d * cw; if (P.cellShape === 'circle') g.circle(x + cw / 2, y + rh / 2, Math.min(cw, rh) * 0.35, { c: '#999999', w: 0.15 }); else g.rect(x + (cw - bx) / 2, y + (rh - bx) / 2, bx, bx, { c: '#999999', w: 0.15 }); } }
        g.lines([[B.x + lw, B.y, B.x + lw, B.y + 8 + P.habits * rh], [B.x + B.w - tw, B.y, B.x + B.w - tw, B.y + 8 + P.habits * rh]], { c: P.ink2, w: 0.3 });
        return `${P.habits} habits × ${P.daysN} days.`;
      }, { page: { orient: 'landscape' } });
    defTemplate(131, 'checklist', 'Checklist / to-do paper', 'Planning & organising',
      'Tick boxes with writing lines, in one or two columns, with an optional priority / due column and a title.',
      [pLen('rowH', 'Line spacing', 9, 5, 20), pInt('cols', 'Columns', 1, 1, 3), pBool('due', 'Due-date column', true), pSel('box', 'Box', 'square', [['square', 'Square'], ['circle', 'Circle'], ['bullet', 'Bullet-journal dot']]), pText('heading', 'Heading', 'To do')],
      (g, P, A) => {
        if (P.heading) g.text(P.heading, A.x, A.y + 7, { size: 6, bold: true });
        const B = { x: A.x, y: A.y + (P.heading ? 12 : 0), w: A.w, h: A.h - (P.heading ? 12 : 0) }, cw = (B.w - (P.cols - 1) * 8) / P.cols, n = Math.floor(B.h / P.rowH);
        for (let c = 0; c < P.cols; c++) for (let r = 0; r < n; r++) { const x = B.x + c * (cw + 8), y = B.y + (r + 1) * P.rowH, s = Math.min(4.5, P.rowH * 0.5); if (P.box === 'circle') g.circle(x + s / 2, y - s / 2 - 1, s / 2, { c: P.ink2, w: 0.25 }); else if (P.box === 'bullet') g.circle(x + s / 2, y - s / 2 - 1, 0.6, null, P.ink2); else g.rect(x, y - s - 1, s, s, { c: P.ink2, w: 0.25 }); g.hline(x + s + 2, x + cw, y, { c: P.ink, w: 0.15 }); if (P.due) g.line(x + cw - 18, y - P.rowH * 0.6, x + cw - 18, y, { c: '#cccccc', w: 0.12 }); }
        return `${n * P.cols} items.`;
      });
    defTemplate(132, 'mind-map', 'Mind map paper', 'Planning & organising',
      'A central circle with branches radiating to secondary bubbles, and faint radial guides beyond for further ideas.',
      [pInt('branches', 'Main branches', 6, 2, 12), pLen('core', 'Centre circle radius', 22, 8, 60), pBool('bubbles', 'Draw the branch bubbles', true), pBool('guides', 'Faint radial guides', true)],
      (g, P, A) => {
        const [cx, cy, R] = centreOf(A);
        if (P.guides) { for (let k = 1; k <= 4; k++) g.circle(cx, cy, P.core + (R - P.core) * k / 4, { c: '#eeeeee', w: 0.1 }); spokes(g, cx, cy, P.core, R, P.branches * 3, 0, { c: '#f0f0f0', w: 0.1 }); }
        g.circle(cx, cy, P.core, { c: P.ink2, w: 0.5 });
        for (let i = 0; i < P.branches; i++) { const a = (i * 360 / P.branches - 90) * DEG, d = (R - P.core) * 0.55 + P.core, bx = cx + d * Math.cos(a), by = cy + d * Math.sin(a), br = Math.min(16, R * 0.17); g.line(cx + P.core * Math.cos(a), cy + P.core * Math.sin(a), bx - br * Math.cos(a), by - br * Math.sin(a), { c: P.ink2, w: 0.35 }); if (P.bubbles) g.ellipse(bx, by, br * 1.35, br * 0.85, 0, { c: P.ink2, w: 0.3 }); }
        return `${P.branches} branches.`;
      }, { page: { orient: 'landscape' } });
    defTemplate(133, 'kanban', 'Kanban sheet', 'Planning & organising',
      'Columns with headings (To do, Doing, Done or your own) and card outlines to fill in or stick notes on.',
      [pText('colsT', 'Column headings', 'To do, Doing, Done'), pInt('cards', 'Card outlines per column', 5, 0, 12), pBool('wip', 'Work-in-progress limit box', true)],
      (g, P, A) => {
        const names = P.colsT.split(',').map(s => s.trim()).filter(Boolean), n = Math.max(1, names.length), cw = (A.w - (n - 1) * 4) / n;
        names.forEach((nm, i) => { const x = A.x + i * (cw + 4); g.rect(x, A.y, cw, A.h, { c: P.ink2, w: 0.35 }); g.fillRect(x, A.y, cw, 10, '#eeeeee', 1); g.text(nm, x + 2, A.y + 7, { size: 4, bold: true }); if (P.wip) { g.rect(x + cw - 12, A.y + 2, 10, 6, { c: '#999999', w: 0.2 }); g.text('limit', x + cw - 7, A.y + 9.6, { size: 1.6, align: 'center', c: '#999999' }); } const ch = P.cards ? Math.min(30, (A.h - 14) / P.cards - 3) : 0; for (let k = 0; k < P.cards; k++) g.rect(x + 3, A.y + 13 + k * (ch + 3), cw - 6, ch, { c: '#bbbbbb', w: 0.2, dash: [1.5, 1] }); });
        return `${n} columns.`;
      }, { page: { orient: 'landscape' } });
    defTemplate(134, 'meeting-minutes', 'Meeting minutes template', 'Planning & organising',
      'Meeting details, attendees, agenda, notes, decisions and an action-item table (action, owner, due).',
      [pInt('actions', 'Action rows', 6, 2, 20), pLen('ls', 'Line spacing', 7, 5, 12)],
      (g, P, A) => {
        const w3 = A.w / 3; g.field(A.x, A.y + 5, A.w * 0.6, 'Meeting', { size: 3.2 }); g.field(A.x + A.w * 0.64, A.y + 5, A.w * 0.36, 'Date', { size: 3.2 }); g.field(A.x, A.y + 12, w3 - 3, 'Time', { size: 3.2 }); g.field(A.x + w3, A.y + 12, w3 - 3, 'Place', { size: 3.2 }); g.field(A.x + 2 * w3, A.y + 12, w3, 'Chair', { size: 3.2 });
        let y = A.y + 17; const at = P.actions * 7 + 8, rest = A.h - (y - A.y) - at - 6;
        g.box(A.x, y, A.w * 0.4 - 2, rest * 0.35, 'Attendees', { lines: P.ls, bold: true }); g.box(A.x + A.w * 0.4 + 2, y, A.w * 0.6 - 2, rest * 0.35, 'Agenda', { lines: P.ls, bold: true });
        y += rest * 0.35 + 3; g.box(A.x, y, A.w, rest * 0.45, 'Notes', { lines: P.ls, bold: true }); y += rest * 0.45 + 3; g.box(A.x, y, A.w, rest * 0.2 - 3, 'Decisions', { lines: P.ls, bold: true });
        g.table({ x: A.x, y: A.y + A.h - at, w: A.w, h: at }, [{ label: 'Action', w: 4 }, { label: 'Owner', w: 1.4 }, { label: 'Due', w: 1 }, { label: 'Done', w: 0.6 }], 7, 8, { rows: P.actions, headFill: '#eeeeee' });
        return `${P.actions} action rows.`;
      });
    defTemplate(135, 'budget-envelope', 'Budget envelope sheets', 'Planning & organising',
      'Cards for cash-envelope budgeting: category, amount budgeted, and a running-balance table (date, description, amount, balance).',
      [pText('cats', 'Categories', 'Groceries, Fuel, Eating out, Household, Gifts, Fun'), pInt('perPage', 'Envelopes per page', 2, 1, 6), pInt('rowsB', 'Rows on each', 14, 4, 40)],
      (g, P, A, lp, { pageIdx }) => {
        const cats = P.cats.split(',').map(s => s.trim()).filter(Boolean), mine = cats.slice(pageIdx * P.perPage, (pageIdx + 1) * P.perPage);
        fillCells(A, P.perPage, P.perPage > 3 ? 2 : 1, 5).forEach((c, i) => { const nm = mine[i]; if (nm === undefined && i >= mine.length && cats.length) return; g.rect(c.x, c.y, c.w, c.h, { c: P.ink2, w: 0.4 }); g.text(nm || '__________', c.x + 2, c.y + 6, { size: 4.2, bold: true }); g.field(c.x + c.w * 0.55, c.y + 6, c.w * 0.43, 'Budget', { size: 3 }); const rh = (c.h - 20) / P.rowsB; g.table({ x: c.x + 2, y: c.y + 10, w: c.w - 4, h: c.h - 12 }, [{ label: 'Date', w: 1 }, { label: 'Description', w: 2.6 }, { label: 'Amount', w: 1.2 }, { label: 'Balance', w: 1.2 }], rh, 7, { rows: P.rowsB, headFill: '#eeeeee' }); });
        return `${cats.length} envelopes.`;
      }, { pages: P => Math.max(1, Math.ceil(P.cats.split(',').filter(s => s.trim()).length / P.perPage)) });
    defTemplate(136, 'reading-log', 'Reading log', 'Planning & organising',
      'A table of books read: title, author, start and finish dates, pages and a star rating.',
      [pLen('rowH', 'Row height', 10, 6, 20), ZEBRA, pBool('stars', 'Star rating outlines', true), pText('heading', 'Heading', 'Reading log')],
      (g, P, A) => {
        if (P.heading) g.text(P.heading, A.x, A.y + 7, { size: 6, bold: true });
        const B = { x: A.x, y: A.y + 11, w: A.w, h: A.h - 11 }, t = plainTable(g, P, B, [['Title', 3], ['Author', 2], ['Started', 1], ['Finished', 1], ['Pages', 0.7], ['Rating', 1.4]], P.rowH);
        if (P.stars) { const x0 = t.xs[5], cw = t.xs[6] - x0, s = Math.min(cw / 6, P.rowH * 0.3); for (let r = 0; r < t.nRows; r++) for (let k = 0; k < 5; k++) { const cx = x0 + cw * (k + 0.5) / 5, cy = t.y0 + (r + 0.5) * P.rowH, pts = []; for (let i = 0; i <= 10; i++) { const a = (i * 36 - 90) * DEG, rr = i % 2 ? s * 0.45 : s; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } g.poly(pts, { c: '#aaaaaa', w: 0.15 }); } }
        return `${t.nRows} books.`;
      });
    defTemplate(137, 'recipe-card', 'Recipe cards', 'Planning & organising',
      'Recipe cards (3 × 5 in, 4 × 6 in or a full page) with title, serves, prep and cook times, ingredients and method lines; cut marks between cards.',
      [pSel('card', 'Card size', '4x6', [['3x5', '3 × 5 in'], ['4x6', '4 × 6 in'], ['5x7', '5 × 7 in'], ['page', 'Full page']]), pLen('ls', 'Line spacing', 6, 4, 10), pBool('split', 'Ingredients beside the method', true)],
      (g, P, A) => {
        const sz = { '3x5': [127, 76.2], '4x6': [152.4, 101.6], '5x7': [177.8, 127] }[P.card];
        const cells = sz ? (() => { const cols = Math.max(1, Math.floor((A.w + 4) / (sz[0] + 4))), rows = Math.max(1, Math.floor((A.h + 4) / (sz[1] + 4))); const out = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({ x: A.x + c * (sz[0] + 4), y: A.y + r * (sz[1] + 4), w: Math.min(sz[0], A.w), h: Math.min(sz[1], A.h) }); return out; })() : [{ x: A.x, y: A.y, w: A.w, h: A.h }];
        cells.forEach(c => { g.rect(c.x, c.y, c.w, c.h, { c: '#888888', w: 0.25, dash: sz ? [2, 1.5] : null }); g.field(c.x + 2, c.y + 6, c.w * 0.62, 'Recipe', { size: 3.2 }); g.field(c.x + c.w * 0.67, c.y + 6, c.w * 0.31, 'Serves', { size: 2.6 }); g.field(c.x + 2, c.y + 12, c.w * 0.45, 'Prep', { size: 2.6 }); g.field(c.x + c.w * 0.5, c.y + 12, c.w * 0.48, 'Cook', { size: 2.6 }); const y = c.y + 15; if (P.split) { g.box(c.x + 2, y, c.w * 0.38, c.h - (y - c.y) - 2, 'Ingredients', { lines: P.ls, bold: true }); g.box(c.x + c.w * 0.4 + 2, y, c.w * 0.6 - 4, c.h - (y - c.y) - 2, 'Method', { lines: P.ls, bold: true }); } else { const h1 = (c.h - (y - c.y) - 4) * 0.4; g.box(c.x + 2, y, c.w - 4, h1, 'Ingredients', { lines: P.ls, bold: true }); g.box(c.x + 2, y + h1 + 2, c.w - 4, c.h - (y - c.y) - h1 - 4, 'Method', { lines: P.ls, bold: true }); } });
        return `${cells.length} card${cells.length > 1 ? 's' : ''}.`;
      });

    /* ---------------- 138–144 games & puzzles ---------------- */
    defTemplate(138, 'wargame-hex', 'War-game hex map', 'Games & puzzles',
      'A hex grid with every hex numbered by column and row (0101, 0102 …) for board war-games, plus a terrain key.',
      [pLen('hexW', 'Hex size (across the flats)', 16, 6, 60), pBool('pointy', 'Pointy-top', false), pBool('nums', 'Number every hex', true), pBool('key', 'Terrain key strip', true)],
      (g, P, A) => {
        const keyH = P.key ? 14 : 0, B = { x: A.x, y: A.y, w: A.w, h: A.h - keyH }, r = P.hexW / SQRT3, cs = hexCentres(B, r, P.pointy, true);
        const xs = [...new Set(cs.map(c => Math.round(c.x * 10)))].sort((a, b) => a - b), ys = [...new Set(cs.map(c => Math.round(c.y * 10)))].sort((a, b) => a - b);
        cs.forEach(c => { const p = hexPoints(c.x, c.y, r, P.pointy); g.poly(p.concat([p[0]]), { c: P.ink2, w: 0.25 }); if (P.nums) { const col = xs.indexOf(Math.round(c.x * 10)) + 1, row = P.pointy ? ys.indexOf(Math.round(c.y * 10)) + 1 : Math.floor((c.y - B.y) / P.hexW) + 1; g.text(String(col).padStart(2, '0') + String(row).padStart(2, '0'), c.x, c.y - r * 0.55, { size: Math.min(1.8, r * 0.28), align: 'center', c: '#888888' }); } });
        if (P.key) { const ky = A.y + A.h - keyH + 3; ['Clear', 'Forest', 'Hills', 'Mountain', 'Water', 'Town', 'Road', 'River'].forEach((t, i) => { const x = A.x + i * A.w / 8; g.rect(x, ky, 7, 7, { c: '#999999', w: 0.2 }); g.text(t, x + 8.5, ky + 5, { size: 2.2 }); }); }
        return `${cs.length} hexes of ${fmtLen(P.hexW, P)}.`;
      }, { page: { orient: 'landscape' } });
    defTemplate(139, 'dungeon-map', 'Dungeon-mapping paper', 'Games & puzzles',
      'Square grid with heavier lines every 5 squares, a scale key (1 square = 5 ft / 1.5 m), compass and a legend box for doors, stairs and traps.',
      [pLen('sq', 'Square size', 6.35, 3, 15), pInt('every', 'Heavier line every', 5, 0, 10), pSel('dots', 'Grid style', 'lines', [['lines', 'Lines'], ['dots', 'Dots at the corners']]), pText('scaleNote', 'Scale', '1 square = 5 feet'), pBool('legend', 'Legend box', true)],
      (g, P, A) => {
        const legH = P.legend ? 22 : 0, B = { x: A.x, y: A.y, w: A.w, h: A.h - legH };
        let r;
        if (P.dots === 'dots') { const nx = Math.floor(B.w / P.sq), ny = Math.floor(B.h / P.sq), pts = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pts.push([B.x + i * P.sq, B.y + j * P.sq]); g.dots(pts, 0.35, '#888888'); r = { nx, ny }; }
        else r = g.grid(B, P.sq, P.sq, { minor: { c: '#c8d6e5', w: 0.12 }, major: { c: '#7a9cc0', w: 0.3 }, every: P.every, border: true });
        if (P.legend) { const ly = A.y + A.h - legH + 3; g.rect(A.x, ly, A.w, legH - 3, { c: P.ink2, w: 0.3 }); g.text(P.scaleNote, A.x + 2, ly + 5, { size: 2.8, bold: true }); const items = ['Door', 'Secret door', 'Stairs', 'Trap', 'Pillar', 'Chest']; items.forEach((t, i) => { const x = A.x + 2 + i * (A.w - 4) / items.length, y = ly + 9; g.rect(x, y, 6, 6, { c: '#999999', w: 0.2 }); g.text(t, x + 7.5, y + 4.4, { size: 2.2 }); }); }
        return `${r.nx} × ${r.ny} squares; ${P.scaleNote}.`;
      });
    defTemplate(140, 'board-diagrams', 'Chess / Go / draughts diagram paper', 'Games & puzzles',
      'Blank boards with coordinates for recording positions: chess and draughts (8 × 8), Go (9, 13 or 19 lines with star points), with move lines beside each.',
      [pSel('game', 'Game board', 'chess', [['chess', 'Chess (8 × 8, a–h, 1–8)'], ['drafts10', 'International draughts (10 × 10)'], ['go9', 'Go 9 × 9'], ['go13', 'Go 13 × 13'], ['go19', 'Go 19 × 19']]), pInt('boards', 'Boards per page', 6, 1, 12), pBool('shade', 'Shade dark squares', true), pBool('moveLines', 'Lines for notes beside each board', true)],
      (g, P, A) => {
        const go = /^go/.test(P.game), n = go ? +P.game.slice(2) : P.game === 'chess' ? 8 : 10;
        fillCells(A, P.boards, P.boards <= 2 ? 1 : 2, 6).forEach(c => {
          const notes = P.moveLines ? c.w * 0.35 : 0, s = Math.min(c.w - notes - 8, c.h - 8), x0 = c.x + 5, y0 = c.y + 2;
          if (go) { const d = s / (n - 1); const segs = []; for (let i = 0; i < n; i++) segs.push([x0, y0 + i * d, x0 + s, y0 + i * d], [x0 + i * d, y0, x0 + i * d, y0 + s]); g.lines(segs, { c: P.ink, w: 0.2 }); g.rect(x0, y0, s, s, { c: P.ink, w: 0.45 }); const st = n === 19 ? [3, 9, 15] : n === 13 ? [3, 6, 9] : [2, 4, 6]; st.forEach(a => st.forEach(b => { if (n !== 9 || (a === b) || (a !== 4 && b !== 4)) g.circle(x0 + a * d, y0 + b * d, Math.max(0.4, d * 0.1), null, P.ink); })); const letters = 'ABCDEFGHJKLMNOPQRST'; for (let i = 0; i < n; i++) { g.text(letters[i], x0 + i * d, y0 + s + 3, { size: Math.min(2, d * 0.6), align: 'center', c: '#666666' }); g.text(String(n - i), x0 - 1.5, y0 + i * d + 0.6, { size: Math.min(2, d * 0.6), align: 'right', c: '#666666' }); } }
          else { const d = s / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (P.shade && (i + j) % 2 === 1) g.fillRect(x0 + i * d, y0 + j * d, d, d, '#c8c8c8', 1); g.grid({ x: x0, y: y0, w: s, h: s }, d, d, { minor: { c: '#888888', w: 0.1 }, border: true, align: 'start' }); g.rect(x0, y0, s, s, { c: P.ink, w: 0.45 }); for (let i = 0; i < n; i++) { g.text(P.game === 'chess' ? 'abcdefgh'[i] : String(i + 1), x0 + (i + 0.5) * d, y0 + s + 3, { size: Math.min(2.2, d * 0.4), align: 'center', c: '#666666' }); g.text(String(n - i), x0 - 1.5, y0 + (i + 0.6) * d, { size: Math.min(2.2, d * 0.4), align: 'right', c: '#666666' }); } }
          if (notes) { for (let y = y0 + 6; y < y0 + s; y += 6) g.hline(c.x + c.w - notes + 2, c.x + c.w, y, { c: '#bbbbbb', w: 0.12 }); g.text(P.game === 'chess' ? 'White to move  □  Black  □' : 'Notes', c.x + c.w - notes + 2, y0 + 3, { size: 2, c: '#888888' }); }
        });
        return `${P.boards} ${go ? 'Go' : P.game === 'chess' ? 'chess' : 'draughts'} boards.`;
      });
    const SCORE_KINDS = [['bowling', 'Ten-pin bowling (10 frames)'], ['golf', 'Golf (18 holes, par, players)'], ['baseball', 'Baseball / softball line score'], ['cribbage', 'Cribbage (121-point track)'], ['yahtzee', 'Dice game (upper and lower section)'], ['general', 'General rounds × players']];
    defTemplate(141, 'score-sheets', 'Score sheets', 'Games & puzzles',
      'Score sheets for ten-pin bowling, golf, baseball, cribbage, a five-dice game, or any game with rounds and players.',
      [pSel('kind', 'Game', 'bowling', SCORE_KINDS), pInt('players', 'Players', 4, 1, 12), pInt('rounds', 'Rounds (general)', 10, 2, 40), pInt('copies2', 'Score blocks per page', 2, 1, 4)],
      (g, P, A) => {
        const blocks = fillCells(A, P.copies2, 1, 8);
        blocks.forEach(B => {
          if (P.kind === 'bowling') { const rh = Math.min(16, (B.h - 6) / P.players), nw = B.w * 0.16, fw = (B.w - nw - B.w * 0.08) / 10; for (let p = 0; p < P.players; p++) { const y = B.y + 6 + p * rh; g.rect(B.x, y, nw, rh, { c: P.ink2, w: 0.3 }); for (let f = 0; f < 10; f++) { const x = B.x + nw + f * fw; g.rect(x, y, fw, rh, { c: P.ink2, w: 0.3 }); const boxes = f === 9 ? 3 : 2, bw = fw / (f === 9 ? 3 : 2.6); for (let b = 0; b < boxes; b++) g.rect(x + fw - (boxes - b) * bw, y, bw, rh * 0.4, { c: P.ink2, w: 0.15 }); if (p === 0) g.text(String(f + 1), x + fw / 2, B.y + 4.5, { size: 2.6, align: 'center', bold: true }); } g.rect(B.x + nw + 10 * fw, y, B.w * 0.08, rh, { c: P.ink2, w: 0.35 }); } g.text('Name', B.x + 1, B.y + 4.5, { size: 2.6, bold: true }); g.text('Total', B.x + nw + 10 * fw + 1, B.y + 4.5, { size: 2.6, bold: true }); return; }
          if (P.kind === 'golf') { const cols = [{ label: 'Hole', w: 1.4 }].concat(Array.from({ length: 9 }, (_, i) => ({ label: String(i + 1), w: 0.7 })), [{ label: 'Out', w: 0.9 }], Array.from({ length: 9 }, (_, i) => ({ label: String(i + 10), w: 0.7 })), [{ label: 'In', w: 0.9 }, { label: 'Total', w: 1 }]); const t = g.table(B, cols, Math.min(9, (B.h - 8) / (P.players + 2)), 8, { rows: P.players + 2, headFill: '#e8f0e0' }); ['Yards', 'Par'].forEach((s, i) => g.text(s, B.x + 1.5, t.y0 + (i + 0.65) * Math.min(9, (B.h - 8) / (P.players + 2)), { size: 2.4, italic: true })); return; }
          if (P.kind === 'baseball') { const cols = [{ label: 'Team', w: 2.4 }].concat(Array.from({ length: 9 }, (_, i) => ({ label: String(i + 1), w: 0.7 })), [{ label: 'R', w: 0.8 }, { label: 'H', w: 0.8 }, { label: 'E', w: 0.8 }]); g.table({ x: B.x, y: B.y, w: B.w, h: Math.min(B.h, 30) }, cols, 10, 8, { rows: 2, headFill: '#eeeeee' }); return; }
          if (P.kind === 'cribbage') { const rows = 3, cols = 40, hx = B.w / (cols + 2), hy = Math.min(4, B.h / (P.players * (rows + 1) + 2)); for (let p = 0; p < Math.min(P.players, 3); p++) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g.circle(B.x + (c + 1 + Math.floor(c / 5) * 0.2) * hx * 0.97, B.y + 4 + (p * (rows + 1) + r) * hy, Math.min(0.7, hx * 0.18), { c: P.ink, w: 0.15 }); g.text('Peg 120 holes (3 × 40) plus the game hole', B.x, B.y + B.h - 1, { size: 2.2, italic: true }); return; }
          if (P.kind === 'yahtzee') { const rowsL = ['Ones', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Upper total', 'Bonus (63+ = 35)', 'Three of a kind', 'Four of a kind', 'Full house (25)', 'Small straight (30)', 'Large straight (40)', 'Five of a kind (50)', 'Chance', 'Grand total']; const rh = (B.h - 8) / rowsL.length, t = g.table(B, [{ label: 'Category', w: 3 }].concat(Array.from({ length: P.players }, (_, i) => ({ label: 'Player ' + (i + 1), w: 1 }))), rh, 8, { rows: rowsL.length, headFill: '#eeeeee' }); rowsL.forEach((s, i) => g.text(s, B.x + 1.5, t.y0 + (i + 0.68) * rh, { size: Math.min(2.6, rh * 0.5), bold: /total/i.test(s) })); return; }
          const rh = (B.h - 8) / (P.rounds + 1), t = g.table(B, [{ label: 'Round', w: 0.8 }].concat(Array.from({ length: P.players }, (_, i) => ({ label: 'Player ' + (i + 1), w: 1 }))), rh, 8, { rows: P.rounds + 1, headFill: '#eeeeee', zebra: '#f6f6f6' }); for (let r = 0; r <= P.rounds; r++) g.text(r < P.rounds ? String(r + 1) : 'Total', B.x + 1.5, t.y0 + (r + 0.68) * rh, { size: Math.min(2.6, rh * 0.5), bold: r === P.rounds });
        });
        return `${SCORE_KINDS.find(k => k[0] === P.kind)[1]}; ${P.copies2} per page.`;
      }, { page: { orient: 'landscape' } });
    defTemplate(142, 'crossword-grid', 'Crossword grid paper', 'Games & puzzles',
      'Blank crossword grids (15 × 15, 21 × 21 or your size) with clue-number corners guides and lines for Across and Down clues.',
      [pInt('size', 'Grid size', 15, 5, 25), pBool('clues', 'Clue lines (Across / Down)', true), pBool('symmetry', 'Faint centre marks for symmetry', true)],
      (g, P, A) => {
        const clueH = P.clues ? A.h * 0.3 : 0, s = Math.min(A.w, A.h - clueH - 4) / P.size, B = { x: A.x + (A.w - s * P.size) / 2, y: A.y, w: s * P.size, h: s * P.size };
        g.grid(B, s, s, { minor: { c: P.ink, w: 0.2 }, border: true, align: 'start' }); g.rect(B.x, B.y, B.w, B.h, { c: P.ink, w: 0.5 });
        if (P.symmetry) { const c = B.x + B.w / 2, m = B.y + B.h / 2; g.lines([[c, B.y - 2, c, B.y], [c, B.y + B.h, c, B.y + B.h + 2], [B.x - 2, m, B.x, m], [B.x + B.w, m, B.x + B.w + 2, m]], { c: '#c0504d', w: 0.25 }); }
        if (P.clues) { const y0 = A.y + A.h - clueH + 4; ['Across', 'Down'].forEach((t, i) => { const x = A.x + i * A.w / 2; g.text(t, x, y0, { size: 3.4, bold: true }); for (let y = y0 + 6; y < A.y + A.h; y += 6) g.hline(x, x + A.w / 2 - 5, y, { c: '#bbbbbb', w: 0.12 }); }); }
        return `${P.size} × ${P.size} grid of ${fmtLen(s, P)} squares.`;
      });
    defTemplate(143, 'sudoku-grids', 'Sudoku / KenKen blank grids', 'Games & puzzles',
      'Blank 9 × 9 sudoku grids with heavy 3 × 3 box borders (or 4 × 4 / 6 × 6 for children), several per page; KenKen style leaves the boxes plain for drawing cages.',
      [pSel('size', 'Grid', '9', [['4', '4 × 4 (2 × 2 boxes)'], ['6', '6 × 6 (2 × 3 boxes)'], ['9', '9 × 9 (3 × 3 boxes)'], ['16', '16 × 16 (4 × 4 boxes)']]), pInt('grids', 'Grids per page', 6, 1, 12), pBool('kenken', 'KenKen style (no box borders)', false)],
      (g, P, A) => {
        const n = +P.size, bw = n === 6 ? 3 : Math.sqrt(n), bh = n === 6 ? 2 : Math.sqrt(n);
        fillCells(A, P.grids, P.grids <= 2 ? 1 : 2, 8).forEach(c => { const s = Math.min(c.w, c.h) / n, x0 = c.x + (c.w - s * n) / 2, y0 = c.y + (c.h - s * n) / 2; g.grid({ x: x0, y: y0, w: s * n, h: s * n }, s, s, { minor: { c: '#999999', w: 0.15 }, align: 'start' }); if (!P.kenken) { const segs = []; for (let i = bw; i < n; i += bw) segs.push([x0 + i * s, y0, x0 + i * s, y0 + n * s]); for (let j = bh; j < n; j += bh) segs.push([x0, y0 + j * s, x0 + n * s, y0 + j * s]); g.lines(segs, { c: P.ink, w: 0.6 }); } g.rect(x0, y0, n * s, n * s, { c: P.ink, w: 0.7 }); });
        return `${P.grids} grids of ${n} × ${n}.`;
      });
    defTemplate(144, 'maze-paper', 'Maze-design paper', 'Games & puzzles',
      'A fine square-cell grid or a circular (theta) cell grid for designing mazes, with entrance and exit marks.',
      [pSel('form', 'Grid', 'square', [['square', 'Square cells'], ['circle', 'Circular (rings and sectors)'], ['hex', 'Hexagonal cells']]), pLen('cell', 'Cell size', 5, 2, 20), pBool('marks', 'Entrance and exit marks', true)],
      (g, P, A) => {
        if (P.form === 'circle') { const [cx, cy, R] = centreOf(A); let n = 0; for (let k = 1; k * P.cell <= R + 1e-6; k++) { const r0 = (k - 1) * P.cell, r1 = k * P.cell, sec = Math.max(6, 6 * Math.pow(2, Math.floor(Math.log2(Math.max(1, (TAU * r1 / 6) / P.cell))))); g.circle(cx, cy, r1, { c: '#aaaaaa', w: 0.15 }); if (k > 1) spokes(g, cx, cy, r0, r1, sec, 0, { c: '#aaaaaa', w: 0.15 }); n += k > 1 ? sec : 1; } if (P.marks) g.text('▼ start', cx, cy - Math.floor(R / P.cell) * P.cell - 2, { size: 2.6, align: 'center', c: '#c0504d' }); return `${n} cells in ${Math.floor(R / P.cell)} rings.`; }
        if (P.form === 'hex') { const cs = hexCentres(A, P.cell / SQRT3, true, true); cs.forEach(c => { const p = hexPoints(c.x, c.y, P.cell / SQRT3, true); g.poly(p.concat([p[0]]), { c: '#aaaaaa', w: 0.15 }); }); return `${cs.length} hex cells.`; }
        const r = g.grid(A, P.cell, P.cell, { minor: { c: '#bbbbbb', w: 0.12 }, border: true });
        if (P.marks && r.nx) { g.fillRect(r.x0, r.y0 - 0.5, P.cell, 1, '#2e9e4f', 1); g.fillRect(r.x0 + (r.nx - 1) * P.cell, r.y0 + r.ny * P.cell - 0.5, P.cell, 1, '#c0504d', 1); g.text('in', r.x0 + P.cell / 2, r.y0 - 1.5, { size: 2.2, align: 'center', c: '#2e9e4f' }); g.text('out', r.x0 + (r.nx - 0.5) * P.cell, r.y0 + r.ny * P.cell + 3, { size: 2.2, align: 'center', c: '#c0504d' }); }
        return `${r.nx} × ${r.ny} cells.`;
      });
