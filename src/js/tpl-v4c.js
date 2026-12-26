    /**
     * V4 TEMPLATES (part C): building & home, maps, planning, games, handwriting, braille,
     * and paper models & nets (with an automatic net unfolder). Numbers 250–281.
     */
    // A list of code words (circle, zig) as the sheet knows them. They may be typed in any language of the app: the page shows the first list translated
    const plainWord = s => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}]/gu, '');
    const codeWords = (id, key, text) => {
      const { def } = TEMPLATES.find(one => one.id === id).params.find(one => one.k === key), list = s => String(s || '').split(/\s*[,\n]\s*/).filter(Boolean), codes = list(def), known = new Map();
      ['es', 'fr', 'en'].forEach(lang => { const own = lang === 'en' ? codes : I18N.withLang(lang, () => list(I18N.asTyped(def))); if (own.length === codes.length) own.forEach((word, i) => known.set(plainWord(word), codes[i])); });
      return list(text).map(word => known.get(plainWord(word))).filter(Boolean);
    };
    {
      const thin = P => ({ c: P.ink, w: 0.15 }), heavy = P => ({ c: P.ink2, w: 0.3 }), grey = { c: '#bbbbbb', w: 0.12 }, RED = '#c0504d';
      const PHI = (1 + Math.sqrt(5)) / 2;
      function cellsFor(A, n, aspect, gap) {
        gap = gap == null ? 6 : gap; let best = null;
        for (let cols = 1; cols <= n; cols++) {
          const rows = Math.ceil(n / cols), cw = (A.w - gap * (cols - 1)) / cols, chh = (A.h - gap * (rows - 1)) / rows;
          if (cw <= 0 || chh <= 0) continue;
          let w = cw, h = cw / aspect; if (h > chh) { h = chh; w = h * aspect; }
          if (!best || w * h > best.w * best.h) best = { cols, rows, w, h };
        }
        if (!best) return [];
        const out = [], tw = best.cols * best.w + gap * (best.cols - 1), th = best.rows * best.h + gap * (best.rows - 1);
        const x0 = A.x + (A.w - tw) / 2, y0 = A.y + (A.h - th) / 2;
        for (let i = 0; i < n; i++) { const c = i % best.cols, r = Math.floor(i / best.cols); out.push({ x: x0 + c * (best.w + gap), y: y0 + r * (best.h + gap), w: best.w, h: best.h }); }
        return out;
      }
      const regPoly = (cx, cy, r, n, rotDeg) => Array.from({ length: n }, (_, i) => { const a = (rotDeg + i * 360 / n) * DEG; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
      const list = s => String(s || '').split(/\s*[,\n]\s*/).filter(Boolean);
      function fieldBoxes(g, P, A, items, cols, lineSp, gap) {
        gap = gap == null ? 4 : gap; const per = Math.ceil(items.length / cols), cw = (A.w - gap * (cols - 1)) / cols;
        for (let c = 0; c < cols; c++) {
          const mine = items.slice(c * per, (c + 1) * per), tot = mine.reduce((s, it) => s + (it[1] || 1), 0); let y = A.y;
          mine.forEach(([label, wt]) => {
            const h = (A.h - gap * (mine.length - 1)) * (wt || 1) / tot, x = A.x + c * (cw + gap);
            g.rect(x, y, cw, h, heavy(P)); g.fillRect(x, y, cw, 6, '#f0f0f0', 1); g.text(label, x + 2, y + 4.2, { size: 2.8, bold: true });
            if (lineSp) { const s = []; for (let yy = y + 6 + lineSp; yy < y + h - 1; yy += lineSp) s.push([x + 2, yy, x + cw - 2, yy]); g.lines(s, grey); }
            y += h + gap;
          });
        }
      }
      const tbl = (g, A, cols, rows, o) => g.table(A, cols.map(c => typeof c === 'string' ? { label: c, w: 1 } : { label: c[0], w: c[1] }), (A.h - 8) / rows, 8, Object.assign({ rows, headFill: '#eeeeee', zebra: '#f7f7f7' }, o || {}));
      function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

      /* ------------------------------- BUILDING & HOME ------------------------------- */
      defTemplate(250, 'facade-elevation', 'Facade and elevation sheet', 'Building & home',
        'Paper for drawing a building’s elevation to scale: a ground line, storey lines at floor height, a scale grid and a title block.',
        [pSel('fScale', 'Scale', '50', [['20', '1 : 20'], ['50', '1 : 50'], ['100', '1 : 100'], ['200', '1 : 200']]), pNum('storeyH', 'Storey height', 2.8, 2.2, 5, 0.1, 'm'), pInt('storeys', 'Storeys', 2, 1, 12), pNum('gridM', 'Grid every', 1, 0.25, 5, 0.25, 'm'), pBool('titleBlock', 'Title block', true)],
        (g, P, A) => {
          const k = 1000 / +P.fScale, tb = P.titleBlock ? 22 : 0, B = { x: A.x, y: A.y, w: A.w, h: A.h - tb - (tb ? 3 : 0) }, gy = B.y + B.h - 8, sp = P.gridM * k;
          g.clip(B.x, B.y, B.w, B.h, () => g.grid({ x: B.x, y: B.y, w: B.w, h: gy - B.y }, sp, sp, { minor: { c: '#e6e6e6', w: 0.1 }, align: 'start' }));
          g.line(B.x, gy, B.x + B.w, gy, { c: '#000000', w: 0.6 }); g.text('ground level ±0.00', B.x + 1, gy + 4, { size: 2.4 });
          for (let s = 1; s <= P.storeys; s++) { const y = gy - s * P.storeyH * k; if (y < B.y) break; g.line(B.x, y, B.x + B.w, y, { c: RED, w: 0.2, dash: [3, 1, 0.5, 1] }); g.text(`+${(s * P.storeyH).toFixed(2)}`, B.x + 1, y - 1, { size: 2.4, c: RED }); }
          if (tb) { const y = A.y + A.h - tb; g.rect(A.x, y, A.w, tb, heavy(P)); [['Project', 0.4], ['Elevation', 0.25], ['Scale 1 : ' + P.fScale, 0.15], ['Date', 0.2]].reduce((x, [t, f]) => { g.vline(x, y, y + tb, thin(P)); g.text(t, x + 2, y + 4, { size: 2.6, c: '#666666' }); return x + A.w * f; }, A.x); }
          return `1 : ${P.fScale}: 1 m = ${fmtLen(k, P)}; page width = ${(B.w / k).toFixed(1)} m.`;
        });
      const SFG = [['Large: 1 per square (tomato, pepper, cabbage, broccoli)', 1], ['Medium: 4 (lettuce, chard, marigold)', 4], ['Small: 9 (beans, spinach, beet)', 9], ['Tiny: 16 (carrot, radish, onion)', 16]];
      defTemplate(251, 'sq-foot-garden', 'Square-foot garden planner and planting calendar', 'Building & home',
        'A raised bed in one-foot squares with the 1-4-9-16 plant spacings shown, or a month-by-month planting calendar for sowing, planting out and harvest.',
        [pSel('sfgKind', 'Sheet', 'bed', [['bed', 'Bed plan'], ['cal', 'Planting calendar']]), pInt('bedW', 'Bed width (feet)', 4, 1, 12), pInt('bedL', 'Bed length (feet)', 8, 1, 16), pInt('crops', 'Crops on the calendar', 16, 6, 30)],
        (g, P, A) => {
          if (P.sfgKind === 'cal') {
            const M = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], T = tbl(g, { x: A.x, y: A.y, w: A.w, h: A.h - 12 }, [['Crop', 4]].concat(M.map(m => [m, 1])), P.crops);
            [['Sow indoors', '#c9daf8'], ['Sow or plant out', '#d9ead3'], ['Harvest', '#fce5cd']].forEach(([t, c], i) => { const x = A.x + i * 50; g.rect(x, A.y + A.h - 7, 5, 5, thin(P), c); g.text(t, x + 7, A.y + A.h - 3.5, { size: 2.6 }); }); void T;
            return `${P.crops} crops by month.`;
          }
          const key = 34, s = Math.min((A.w) / P.bedW, (A.h - key) / P.bedL), x0 = A.x + (A.w - s * P.bedW) / 2, y0 = A.y;
          g.grid({ x: x0, y: y0, w: s * P.bedW, h: s * P.bedL }, s, s, { minor: heavy(P), align: 'start', border: true }); g.rect(x0, y0, s * P.bedW, s * P.bedL, { c: '#7a5230', w: 1.2 });
          const ky = y0 + s * P.bedL + 6, kw = Math.min(26, A.w / 4 - 4);
          SFG.forEach(([t, n], i) => { const x = A.x + i * (A.w / 4), m = Math.sqrt(n); g.rect(x, ky, kw * 0.6, kw * 0.6, thin(P)); const pts = []; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) pts.push([x + (a + 0.5) * kw * 0.6 / m, ky + (b + 0.5) * kw * 0.6 / m]); g.dots(pts, Math.max(0.4, kw * 0.12 / m), '#3a7d44'); g.text(t.split(':')[0] + ': ' + n, x, ky + kw * 0.6 + 4, { size: 2.3 }); });
          return `${P.bedW} × ${P.bedL} ft bed = ${P.bedW * P.bedL} squares.`;
        });
      defTemplate(252, 'room-measure', 'Room measurement sheet', 'Building & home',
        'A grid for a sketch of the room with a table for each wall, door and window, and boxes for floor area, wall area and paint or flooring needed.',
        [pLen('rmGrid', 'Grid size', 5, 3, 10), pInt('walls', 'Wall rows', 8, 4, 16)],
        (g, P, A) => {
          const gh = A.h * 0.5; g.grid({ x: A.x, y: A.y, w: A.w, h: gh }, P.rmGrid, P.rmGrid, { minor: thin(P), major: heavy(P), every: 5, align: 'start', border: true });
          g.field(A.x, A.y + gh + 8, A.w * 0.48, 'Room', { size: 3 }); g.field(A.x + A.w * 0.52, A.y + gh + 8, A.w * 0.48, 'Ceiling height', { size: 3 });
          tbl(g, { x: A.x, y: A.y + gh + 13, w: A.w, h: A.h - gh - 33 }, [['Wall / opening', 2], 'Length', 'Height', 'Area', ['Notes', 2]], P.walls);
          ['Floor area', 'Wall area (less openings)', 'Paint / flooring needed'].forEach((t, i) => g.field(A.x + i * A.w / 3, A.y + A.h - 3, A.w / 3 - 4, t, { size: 2.8 }));
          return `${P.walls} rows.`;
        });
      defTemplate(253, 'home-maintenance', 'Home maintenance log', 'Building & home',
        'A log of jobs done round the house: date, task, room or system, who did it, cost and when it is next due.',
        [pInt('hmRows', 'Rows', 22, 8, 40)],
        (g, P, A) => { tbl(g, A, ['Date', ['Task', 3], ['Room / system', 1.6], ['Done by', 1.3], 'Cost', ['Next due', 1.1]], P.hmRows); return `${P.hmRows} rows.`; });

      /* ----------------------------- MAPS & WORLDBUILDING ----------------------------- */
      defTemplate(254, 'fan-tree', 'Fan family tree (pedigree fan chart)', 'Maps & worldbuilding',
        'A half-circle fan chart: you at the centre, parents in the first ring, then grandparents and so on, each ring cut into twice as many places.',
        [pInt('gens', 'Generations (including you)', 5, 3, 7), pSel('fanArc', 'Fan', '180', [['180', 'Half circle'], ['270', 'Three-quarter circle'], ['360', 'Full circle']]), pBool('fanLines', 'Lines in each place for name and dates', true)],
        (g, P, A) => {
          const sweep = +P.fanArc, full = sweep === 360, cx = A.x + A.w / 2, R = full ? Math.min(A.w, A.h) / 2 - 2 : Math.min(A.w / 2, sweep === 180 ? A.h - 4 : A.h / 1.72) - 2, cy = full ? A.y + A.h / 2 : sweep === 180 ? A.y + A.h - 2 - (A.h - 2 - R) / 2 * 0 - (A.h - R - 4) / 2 + R - R + R : A.y + R + 2;
          const yc = sweep === 180 ? A.y + (A.h + R) / 2 : cy, a0 = -90 - sweep / 2, r0 = R / (P.gens + 0.2), o = { c: P.ink2, w: 0.35 };
          g.circle(cx, yc, r0, o);
          for (let k = 1; k < P.gens; k++) {
            const ri = r0 + (k - 1) * (R - r0) / (P.gens - 1), ro = r0 + k * (R - r0) / (P.gens - 1), n = 2 ** k;
            g.arc(cx, yc, ro, a0 * DEG, (a0 + sweep) * DEG, o);
            const s = []; for (let i = 0; i <= n; i++) { if (full && i === n) continue; const a = (a0 + i * sweep / n) * DEG; s.push([cx + ri * Math.cos(a), yc + ri * Math.sin(a), cx + ro * Math.cos(a), yc + ro * Math.sin(a)]); } g.lines(s, o);
            if (P.fanLines && k < 5) for (let j = 1; j <= 2; j++) { const r = ri + (ro - ri) * j / 3; for (let i = 0; i < n; i++) g.arc(cx, yc, r, (a0 + i * sweep / n) * DEG + 1.5 / r, (a0 + (i + 1) * sweep / n) * DEG - 1.5 / r, grey); }
          }
          if (!full) g.line(cx - R, yc, cx + R, yc, sweep === 180 ? o : grey);
          void cy; return `${P.gens} generations: ${2 ** P.gens - 1} places.`;
        });
      function icosaNet(x0, y0, e) { const h = e * Math.sqrt(3) / 2, T = []; for (let i = 0; i < 5; i++) { const x = x0 + i * e; T.push([[x, y0 + h], [x + e, y0 + h], [x + e / 2, y0]], [[x, y0 + h], [x + e, y0 + h], [x + e / 2, y0 + 2 * h]], [[x + e / 2, y0 + 2 * h], [x + 1.5 * e, y0 + 2 * h], [x + e, y0 + h]], [[x + e / 2, y0 + 2 * h], [x + 1.5 * e, y0 + 2 * h], [x + e, y0 + 3 * h]]); } return T; }
      defTemplate(255, 'world-graticule', 'World map graticules (equirectangular, Mercator, icosahedral)', 'Maps & worldbuilding',
        'Blank latitude and longitude grids for drawing invented worlds: equirectangular (2 : 1), Mercator (latitudes spread towards the poles) or an icosahedral net like Fuller’s Dymaxion map, to fold into a globe-like solid.',
        [pSel('proj', 'Projection', 'equi', [['equi', 'Equirectangular'], ['merc', 'Mercator (to 80°)'], ['ico', 'Icosahedral net (Dymaxion-style)']]), pSel('gStep', 'Lines every', '15', [['10', '10°'], ['15', '15°'], ['30', '30°']])],
        (g, P, A) => {
          const st = +P.gStep;
          if (P.proj === 'ico') { const e = Math.min(A.w / 5.5, A.h / (3 * Math.sqrt(3) / 2)), T = icosaNet(A.x + (A.w - 5.5 * e) / 2, A.y + (A.h - 3 * e * Math.sqrt(3) / 2) / 2, e); T.forEach(t => { g.poly(t, heavy(P), true); const c = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3]; t.forEach(p => g.line(c[0], c[1], (p[0] + c[0]) / 2 * 0 + p[0], p[1], { c: '#e2e2e2', w: 0.1 })); }); return `20 triangles, edge ${fmtLen(e, P)}.`; }
          const merc = P.proj === 'merc', yOf = lat => merc ? Math.log(Math.tan(Math.PI / 4 + lat * DEG / 2)) : lat * DEG, ymax = yOf(merc ? 80 : 90);
          let W = A.w - 8, H = W * 2 * ymax / (2 * Math.PI); if (H > A.h - 8) { H = A.h - 8; W = H * 2 * Math.PI / (2 * ymax); }
          const x0 = A.x + (A.w - W) / 2, yc = A.y + A.h / 2, X = lon => x0 + (lon + 180) / 360 * W, Y = lat => yc - yOf(lat) / ymax * H / 2, s = [];
          for (let lon = -180; lon <= 180; lon += st) s.push([X(lon), Y(merc ? 80 : 90), X(lon), Y(merc ? -80 : -90)]);
          for (let lat = 0; lat <= (merc ? 75 : 90); lat += st) { s.push([x0, Y(lat), x0 + W, Y(lat)]); if (lat) s.push([x0, Y(-lat), x0 + W, Y(-lat)]); }
          g.lines(s, thin(P)); g.rect(x0, Y(merc ? 80 : 90), W, H, heavy(P)); g.hline(x0, x0 + W, Y(0), { c: RED, w: 0.35 });
          [23.44, -23.44, 66.56, -66.56].forEach(l => g.hline(x0, x0 + W, Y(l), { c: RED, w: 0.15, dash: [1.5, 1] }));
          for (let lat = st; lat <= (merc ? 75 : 89); lat += st) { g.text(`${lat}°`, x0 - 1, Y(lat), { size: 2, align: 'right', base: 'middle', c: '#888888' }); g.text(`${lat}°`, x0 - 1, Y(-lat), { size: 2, align: 'right', base: 'middle', c: '#888888' }); }
          return `${merc ? 'Mercator' : 'Equirectangular'} grid, ${fmtLen(W, P)} wide.`;
        });
      defTemplate(256, 'globe-gores', 'Globe gores', 'Maps & worldbuilding',
        'The pointed strips (gores) that cover a ball to make a globe: draw a world across them, cut them out and glue them round a ball of the chosen diameter.',
        [pLen('globeD', 'Ball diameter', 60, 30, 200), pInt('nGores', 'Gores', 12, 6, 24), pSel('goreStep', 'Graticule every', '15', [['10', '10°'], ['15', '15°'], ['30', '30°']])],
        (g, P, A) => {
          const R = P.globeD / 2, len = Math.PI * R, half = Math.PI * R / P.nGores; let sc = Math.min(1, A.h / len, A.w / (2 * half * P.nGores));
          const L = len * sc, hw = half * sc, x0 = A.x + (A.w - 2 * hw * P.nGores) / 2, y0 = A.y + (A.h - L) / 2, st = +P.goreStep;
          for (let k = 0; k < P.nGores; k++) {
            const cx = x0 + (2 * k + 1) * hw, left = [], right = [];
            for (let i = 0; i <= 90; i++) { const lat = -90 + i * 2, y = y0 + L / 2 - lat / 180 * L, w = hw * Math.cos(lat * DEG); left.push([cx - w, y]); right.push([cx + w, y]); }
            g.poly(left.concat(right.reverse()), { c: P.ink2, w: 0.3 }, true); g.vline(cx, y0, y0 + L, grey);
            for (let lat = -90 + st; lat < 90; lat += st) { const y = y0 + L / 2 - lat / 180 * L, w = hw * Math.cos(lat * DEG); g.hline(cx - w, cx + w, y, lat ? grey : { c: RED, w: 0.2 }); }
          }
          return `${P.nGores} gores for a ${fmtLen(P.globeD, P)} ball${sc < 1 ? ` (shrunk to ${Math.round(sc * 100)} %: the page is too small)` : ''}.`;
        });
      function rose(g, P, cx, cy, R, pts) {
        const o = { c: P.ink2, w: 0.3 }, tiers = pts === 32 ? [[0, 1, 0.16], [45, 0.78, 0.13], [22.5, 0.6, 0.1], [11.25, 0.45, 0.07]] : pts === 16 ? [[0, 1, 0.16], [45, 0.78, 0.13], [22.5, 0.6, 0.1]] : pts === 8 ? [[0, 1, 0.16], [45, 0.72, 0.13]] : [[0, 1, 0.18]];
        g.circle(cx, cy, R * 1.08, o); g.circle(cx, cy, R * 1.16, o);
        const s = []; for (let d = 0; d < 360; d += 5) { const a = (d - 90) * DEG, t = d % 10 ? 0.03 : 0.07; s.push([cx + R * 1.08 * Math.cos(a), cy + R * 1.08 * Math.sin(a), cx + R * (1.08 + t) * Math.cos(a), cy + R * (1.08 + t) * Math.sin(a)]); } g.lines(s, thin(P));
        tiers.slice().reverse().forEach(([off, len, wid]) => { const step = off === 0 ? 90 : off === 45 ? 90 : off === 22.5 ? 45 : 22.5; for (let d = off; d < 360 + off - 1e-6; d += step) { const a = (d - 90) * DEG, tip = [cx + R * len * Math.cos(a), cy + R * len * Math.sin(a)], l = [cx + R * wid * Math.cos(a - Math.PI / 4), cy + R * wid * Math.sin(a - Math.PI / 4)], r = [cx + R * wid * Math.cos(a + Math.PI / 4), cy + R * wid * Math.sin(a + Math.PI / 4)]; g.poly([[cx, cy], l, tip], o, true, '#ffffff'); g.poly([[cx, cy], tip, r], o, true, '#d6d6d6'); } });
        ['N', 'E', 'S', 'W'].forEach((t, i) => { const a = (i * 90 - 90) * DEG; g.text(t, cx + R * 1.26 * Math.cos(a), cy + R * 1.26 * Math.sin(a), { size: R * 0.12, bold: true, align: 'center', base: 'middle' }); });
      }
      defTemplate(257, 'compass-roses', 'Compass-rose sheet', 'Maps & worldbuilding',
        'Compass roses with 4, 8, 16 or 32 points and a degree ring, to trace onto maps or colour.',
        [pSel('rosePts', 'Points', '16', [['4', '4'], ['8', '8'], ['16', '16'], ['32', '32']]), pInt('roseN', 'Roses per page', 1, 1, 9)],
        (g, P, A) => { const R = cellsFor(A, P.roseN, 1, 6); R.forEach(c => rose(g, P, c.x + c.w / 2, c.y + c.h / 2, c.w / 2 / 1.34, +P.rosePts)); return `${R.length} rose${R.length > 1 ? 's' : ''} of ${P.rosePts} points.`; });
      defTemplate(258, 'battle-map', 'Square battle map (1-inch grid)', 'Maps & worldbuilding',
        'One-inch squares for tabletop miniatures (5 ft each), with optional coordinates and a heavier line every 5 squares. Print several and tape them together.',
        [pLen('bmSq', 'Square size', 25.4, 15, 40), pBool('bmCoords', 'Coordinates along the edges', true), pSel('bmStyle', 'Lines', 'solid', [['solid', 'Solid'], ['dash', 'Dashed'], ['dots', 'Dots at the corners only']])],
        (g, P, A) => {
          const s = P.bmSq, m = P.bmCoords ? 5 : 0, nx = Math.floor((A.w - m) / s), ny = Math.floor((A.h - m) / s), x0 = A.x + m + (A.w - m - nx * s) / 2, y0 = A.y + m + (A.h - m - ny * s) / 2;
          if (P.bmStyle === 'dots') { const pts = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pts.push([x0 + i * s, y0 + j * s]); g.dots(pts, 0.5, P.ink2); g.rect(x0, y0, nx * s, ny * s, thin(P)); }
          else g.grid({ x: x0, y: y0, w: nx * s, h: ny * s }, s, s, { minor: { c: P.ink2, w: 0.2, dash: P.bmStyle === 'dash' ? [1.5, 1.5] : null }, major: { c: P.ink2, w: 0.45 }, every: 5, align: 'start', border: true });
          if (m) { for (let i = 0; i < nx; i++) g.text(String.fromCharCode(65 + (i % 26)), x0 + (i + 0.5) * s, y0 - 1.5, { size: 3, align: 'center', c: '#888888' }); for (let j = 0; j < ny; j++) g.text(String(j + 1), x0 - 1.5, y0 + (j + 0.5) * s, { size: 3, align: 'right', base: 'middle', c: '#888888' }); }
          return `${nx} × ${ny} squares (${nx * 5} × ${ny * 5} ft).`;
        });

      /* ----------------------------- PLANNING & ORGANISING ----------------------------- */
      const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      defTemplate(259, 'meal-planner', 'Weekly meal planner and shopping list', 'Planning & organising',
        'A week of meals by day with a shopping list sorted by aisle beside it.',
        [pText('mealCols', 'Meals (commas)', 'Breakfast, Lunch, Dinner, Snacks'), pBool('shopList', 'Shopping list', true), pBool('monFirst', 'Week starts on Monday', true)],
        (g, P, A) => {
          const sw = P.shopList ? A.w * 0.32 : 0, days = P.monFirst ? DAYS : [DAYS[6]].concat(DAYS.slice(0, 6)), meals = list(P.mealCols).slice(0, 6);
          const T = g.table({ x: A.x, y: A.y, w: A.w - sw - (sw ? 4 : 0), h: A.h }, [{ label: '', w: 0.8 }].concat(meals.map(m => ({ label: m, w: 1 }))), (A.h - 8) / 7, 8, { rows: 7, headFill: '#eeeeee' });
          days.forEach((d, i) => g.text(d.slice(0, 3), T.xs[0] + 2, A.y + 8 + (i + 0.5) * (A.h - 8) / 7, { size: 3, bold: true, base: 'middle' }));
          if (sw) fieldBoxes(g, P, { x: A.x + A.w - sw, y: A.y, w: sw, h: A.h }, [['Fruit and vegetables', 2], ['Dairy and eggs', 1.2], ['Meat and fish', 1.2], ['Bakery', 1], ['Cupboard', 1.6], ['Frozen', 1], ['Other', 1.2]], 1, 5.5, 2);
          return `7 days × ${meals.length} meals.`;
        });
      defTemplate(260, 'year-in-pixels', 'Year in pixels', 'Planning & organising',
        'One small square for every day of the year (months across, days down) to colour by mood, weather, sleep or anything you track, with a colour key.',
        [pInt('yipYear', 'Year', 2027, 1900, 2200), pInt('keyN', 'Colours in the key', 6, 2, 10), pText('yipTitle', 'What you track', 'Mood')],
        (g, P, A) => {
          const key = 14, s = Math.min((A.w - 10) / 12, (A.h - key - 18) / 31), x0 = A.x + (A.w - 10 - 12 * s) / 2 + 10, y0 = A.y + 12, M = 'JFMAMJJASOND';
          g.text(`${P.yipTitle} ${P.yipYear}`, A.x + A.w / 2, A.y + 5, { size: 4.5, bold: true, align: 'center' });
          for (let m = 0; m < 12; m++) { g.text(M[m], x0 + (m + 0.5) * s, y0 - 1.5, { size: Math.min(3, s * 0.5), align: 'center', bold: true }); const dim = new Date(P.yipYear, m + 1, 0).getDate(); for (let d = 0; d < 31; d++) g.rect(x0 + m * s, y0 + d * s, s, s, thin(P), d < dim ? null : '#d9d9d9'); }
          for (let d = 0; d < 31; d++) g.text(String(d + 1), x0 - 1.2, y0 + (d + 0.5) * s, { size: Math.min(2.4, s * 0.5), align: 'right', base: 'middle', c: '#888888' });
          const ky = y0 + 31 * s + 5, kw = A.w / P.keyN; for (let k = 0; k < P.keyN; k++) { g.rect(A.x + k * kw, ky, 5, 5, heavy(P)); g.hline(A.x + k * kw + 7, A.x + (k + 1) * kw - 3, ky + 5, grey); }
          return `${P.yipYear}: ${(new Date(P.yipYear, 1, 29).getMonth() === 1) ? 366 : 365} days.`;
        });
      defTemplate(261, 'timetable', 'School or class timetable', 'Planning & organising',
        'A week of lessons: periods down the side with their times, days across the top.',
        [pInt('periods', 'Periods', 7, 3, 12), pSel('ttDays', 'Days', '5', [['5', 'Monday to Friday'], ['6', 'Monday to Saturday'], ['7', 'Whole week']]), pBool('ttBreaks', 'Rows for break and lunch', true)],
        (g, P, A) => {
          const nd = +P.ttDays, rows = P.periods + (P.ttBreaks ? 2 : 0), T = g.table(A, [{ label: 'Time', w: 0.9 }].concat(DAYS.slice(0, nd).map(d => ({ label: d, w: 1.4 }))), (A.h - 8) / rows, 8, { rows, headFill: '#eeeeee' });
          const rh = (A.h - 8) / rows, br = P.ttBreaks ? [Math.floor(P.periods / 3), Math.floor(2 * P.periods / 3) + 1] : []; let p = 1;
          for (let r = 0; r < rows; r++) { const y = A.y + 8 + r * rh; if (br.includes(r)) { g.fillRect(T.xs[1], y, A.x + A.w - T.xs[1], rh, '#f3f3f3', 1); g.text(r === br[0] ? 'Break' : 'Lunch', (T.xs[1] + A.x + A.w) / 2, y + rh / 2, { size: 3, align: 'center', base: 'middle', c: '#999999' }); } else g.text(String(p++), A.x + 2, y + 3.5, { size: 2.6, c: '#888888' }); }
          return `${P.periods} periods, ${nd} days.`;
        });
      defTemplate(262, 'goal-tracker', 'Goal tracker', 'Planning & organising',
        'Goals broken into steps: the goal, why it matters, a deadline, steps to tick off and a ten-box progress bar.',
        [pInt('goals', 'Goals per page', 3, 1, 5), pInt('gSteps', 'Steps per goal', 5, 3, 10)],
        (g, P, A) => {
          const h = A.h / P.goals;
          for (let k = 0; k < P.goals; k++) {
            const y = A.y + k * h, o = heavy(P); g.rect(A.x, y + 1, A.w, h - 3, o);
            g.field(A.x + 3, y + 8, A.w * 0.62, 'Goal', { size: 3 }); g.field(A.x + A.w * 0.68, y + 8, A.w * 0.3, 'By', { size: 3 }); g.field(A.x + 3, y + 15, A.w - 6, 'Why', { size: 3 });
            const sh = (h - 30) / P.gSteps; for (let s = 0; s < P.gSteps; s++) { const yy = y + 19 + s * sh; g.rect(A.x + 4, yy + sh * 0.2, Math.min(4, sh * 0.6), Math.min(4, sh * 0.6), thin(P)); g.hline(A.x + 10, A.x + A.w * 0.7, yy + sh * 0.2 + Math.min(4, sh * 0.6), grey); }
            const bw = (A.w * 0.26) / 10; for (let i = 0; i < 10; i++) g.rect(A.x + A.w * 0.72 + i * bw, y + h - 9, bw, 5, thin(P)); g.text('Progress', A.x + A.w * 0.72, y + h - 10.5, { size: 2.4, c: '#888888' });
          }
          return `${P.goals} goals.`;
        });

      /* -------------------------------- GAMES & PUZZLES -------------------------------- */
      function gameBox(g, P, c, kind, i) {
        const o = { c: P.ink2, w: 0.45 }, s = Math.min(c.w, c.h), x = c.x + (c.w - s) / 2, y = c.y + (c.h - s) / 2;
        if (kind === 'ttt') { const t = s / 3; g.lines([[x + t, y + 2, x + t, y + s - 2], [x + 2 * t, y + 2, x + 2 * t, y + s - 2], [x + 2, y + t, x + s - 2, y + t], [x + 2, y + 2 * t, x + s - 2, y + 2 * t]], o); }
        else if (kind === 'dots') { const n = 8, st = (s - 4) / (n - 1), pts = []; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) pts.push([x + 2 + a * st, y + 2 + b * st]); g.dots(pts, 0.7, P.ink2); }
        else if (kind === 'sos') { g.grid({ x: x + 1, y: y + 1, w: s - 2, h: s - 2 }, (s - 2) / 8, (s - 2) / 8, { minor: thin(P), align: 'start', border: true }); }
        else { g.lines([[x + 4, y + s * 0.7, x + s * 0.4, y + s * 0.7], [x + s * 0.12, y + s * 0.7, x + s * 0.12, y + 4], [x + s * 0.12, y + 4, x + s * 0.32, y + 4], [x + s * 0.32, y + 4, x + s * 0.32, y + 8]], o); for (let k = 0; k < 7; k++) g.hline(x + s * 0.45 + k * s * 0.075, x + s * 0.45 + k * s * 0.075 + s * 0.055, y + s * 0.45, o); g.text('ABCDEFGHIJKLM', x + s * 0.45, y + s * 0.62, { size: s * 0.04 }); g.text('NOPQRSTUVWXYZ', x + s * 0.45, y + s * 0.7, { size: s * 0.04 }); }
        void i;
      }
      defTemplate(263, 'paper-games', 'Pencil-and-paper games pack', 'Games & puzzles',
        'Ready-to-play sheets: noughts and crosses, dots and boxes, SOS and hangman, or a mixture.',
        [pSel('pgKind', 'Game', 'mix', [['mix', 'A mixture'], ['ttt', 'Noughts and crosses'], ['dots', 'Dots and boxes'], ['sos', 'SOS'], ['hang', 'Hangman']]), pInt('pgN', 'Games per page', 6, 1, 16)],
        (g, P, A) => { const kinds = ['ttt', 'dots', 'sos', 'hang'], R = cellsFor(A, P.pgN, 1, 8); R.forEach((c, i) => gameBox(g, P, c, P.pgKind === 'mix' ? kinds[i % 4] : P.pgKind, i)); return `${R.length} games.`; });
      function hexCell(cx, cy, r) { return regPoly(cx, cy, r, 6, 30); }
      defTemplate(264, 'game-boards', 'Traditional game boards', 'Games & puzzles',
        'Boards for old games: Nine Men’s Morris, Alquerque, Mancala, Hnefatafl (Viking Chess, 11 × 11), Hex (11 × 11) and Fox and Geese.',
        [pSel('board', 'Game board', 'morris', [['morris', 'Nine Men’s Morris'], ['alq', 'Alquerque'], ['mancala', 'Mancala (2 × 6 pits)'], ['tafl', 'Hnefatafl (Viking Chess, 11 × 11)'], ['hex', 'Hex (11 × 11)'], ['fox', 'Fox and Geese']])],
        (g, P, A) => {
          const S = Math.min(A.w, A.h) - 6, x0 = A.x + (A.w - S) / 2, y0 = A.y + (A.h - S) / 2, o = { c: P.ink2, w: 0.6 }, cx = x0 + S / 2, cy = y0 + S / 2;
          if (P.board === 'morris') { const pts = []; [1, 2 / 3, 1 / 3].forEach(f => { const h = S / 2 * f; g.rect(cx - h, cy - h, 2 * h, 2 * h, o); [-1, 0, 1].forEach(a => [-1, 0, 1].forEach(b => { if (a || b) pts.push([cx + a * h, cy + b * h]); })); }); g.lines([[cx, y0, cx, cy - S / 6], [cx, cy + S / 6, cx, y0 + S], [x0, cy, cx - S / 6, cy], [cx + S / 6, cy, x0 + S, cy]], o); g.dots(pts, 1.6, P.ink2); return '24 points.'; }
          if (P.board === 'alq') { const t = S / 4, s = [], pts = []; for (let i = 0; i <= 4; i++) { s.push([x0 + i * t, y0, x0 + i * t, y0 + S], [x0, y0 + i * t, x0 + S, y0 + i * t]); for (let j = 0; j <= 4; j++) pts.push([x0 + i * t, y0 + j * t]); } s.push([x0, y0, x0 + S, y0 + S], [x0 + S, y0, x0, y0 + S], [cx, y0, x0 + S, cy], [x0 + S, cy, cx, y0 + S], [cx, y0 + S, x0, cy], [x0, cy, cx, y0]); g.lines(s, o); g.dots(pts, 1.2, P.ink2); return '5 × 5 points.'; }
          if (P.board === 'mancala') { const W = A.w - 6, pw = W / 8, H = Math.min(A.h - 6, pw * 2.6), yy = A.y + (A.h - H) / 2, xx = A.x + 3; g.rect(xx, yy, W, H, o); for (let i = 1; i <= 6; i++) [0.27, 0.73].forEach(f => g.circle(xx + (i + 0.5) * pw, yy + H * f, pw * 0.4, o)); g.ellipse(xx + pw / 2, yy + H / 2, pw * 0.38, H * 0.42, 0, o); g.ellipse(xx + 7.5 * pw, yy + H / 2, pw * 0.38, H * 0.42, 0, o); return '12 pits and 2 stores.'; }
          if (P.board === 'tafl') { const t = S / 11; g.grid({ x: x0, y: y0, w: S, h: S }, t, t, { minor: { c: P.ink2, w: 0.3 }, align: 'start', border: true }); [[0, 0], [10, 0], [0, 10], [10, 10], [5, 5]].forEach(([i, j]) => { g.fillRect(x0 + i * t, y0 + j * t, t, t, '#d9d9d9', 1); g.line(x0 + i * t, y0 + j * t, x0 + (i + 1) * t, y0 + (j + 1) * t, thin(P)); g.line(x0 + (i + 1) * t, y0 + j * t, x0 + i * t, y0 + (j + 1) * t, thin(P)); }); return '11 × 11 with the throne and corners marked.'; }
          if (P.board === 'hex') { const n = 11, r = S / (n * 1.5 * Math.sqrt(3) + 2), dx = r * Math.sqrt(3), sx = x0 + r * 2, sy = cy - (n - 1) * r * 0.75; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const hx = sx + i * dx + j * dx / 2, hy = sy + j * r * 1.5; g.poly(hexCell(hx, hy, r), thin(P), true, (j === 0 || j === n - 1) ? '#f4d6d4' : (i === 0 || i === n - 1) ? '#d6e2f4' : null); } return '11 × 11 rhombus; red joins top and bottom, blue joins the sides.'; }
          const t = S / 6, pts = [], s = [], inB = (i, j) => (i >= 2 && i <= 4) || (j >= 2 && j <= 4);
          for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) if (inB(i, j)) { pts.push([x0 + i * t, y0 + j * t]); if (i < 6 && inB(i + 1, j)) s.push([x0 + i * t, y0 + j * t, x0 + (i + 1) * t, y0 + j * t]); if (j < 6 && inB(i, j + 1)) s.push([x0 + i * t, y0 + j * t, x0 + i * t, y0 + (j + 1) * t]); if ((i + j) % 2 === 0) { if (i < 6 && j < 6 && inB(i + 1, j + 1)) s.push([x0 + i * t, y0 + j * t, x0 + (i + 1) * t, y0 + (j + 1) * t]); if (i > 0 && j < 6 && inB(i - 1, j + 1)) s.push([x0 + i * t, y0 + j * t, x0 + (i - 1) * t, y0 + (j + 1) * t]); } }
          g.lines(s, o); g.dots(pts, 1.3, P.ink2); return '33 points.';
        });
      const PENTS = { F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], I: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], L: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], N: [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]], P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], T: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], U: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], V: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], W: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]], X: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], Y: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]], Z: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]] };
      const TANGRAM = [[[0, 0], [4, 0], [2, 2]], [[0, 0], [2, 2], [0, 4]], [[4, 4], [2, 4], [4, 2]], [[4, 0], [4, 2], [3, 1]], [[3, 1], [4, 2], [3, 3], [2, 2]], [[2, 2], [3, 3], [1, 3]], [[1, 3], [3, 3], [2, 4], [0, 4]]];
      defTemplate(265, 'tangram-pentomino', 'Tangram and pentomino sets', 'Games & puzzles',
        'Cut-out puzzle sets: the seven tangram pieces from one square, or the twelve pentominoes on a grid, with an empty board to solve on.',
        [pSel('puz', 'Set', 'tangram', [['tangram', 'Tangram'], ['pento', 'Pentominoes (with a 6 × 10 board)']]), pLen('puzU', 'Size (tangram side or pentomino square)', 120, 10, 180), pBool('puzCol', 'Colour the pieces', true)],
        (g, P, A) => {
          const cols = ['#e06666', '#f6b26b', '#ffd966', '#93c47d', '#6fa8dc', '#8e7cc3', '#c27ba0', '#76a5af', '#b6d7a8', '#f9cb9c', '#a4c2f4', '#d5a6bd'];
          if (P.puz === 'tangram') { const S = Math.min(P.puzU, A.w - 4, A.h - 4), k = S / 4, x0 = A.x + (A.w - S) / 2, y0 = A.y + (A.h - S) / 2; TANGRAM.forEach((t, i) => g.poly(t.map(p => [x0 + p[0] * k, y0 + p[1] * k]), { c: '#000000', w: 0.5 }, true, P.puzCol ? cols[i] : null)); return `Seven pieces from a ${fmtLen(S, P)} square.`; }
          const u = Math.min(P.puzU / 10, (A.w - 10) / 19, (A.h - 10) / 13), names = Object.keys(PENTS);
          names.forEach((nm, i) => {
            const bx = A.x + (i % 6) * 3.2 * u, by = A.y + Math.floor(i / 6) * 4.4 * u, cells = PENTS[nm], key = new Set(cells.map(c => c.join(',')));
            cells.forEach(([a, b]) => { const x = bx + a * u, y = by + b * u; g.fillRect(x, y, u, u, P.puzCol ? cols[i] : '#ffffff', 1); [[0, -1, x, y, x + u, y], [0, 1, x, y + u, x + u, y + u], [-1, 0, x, y, x, y + u], [1, 0, x + u, y, x + u, y + u]].forEach(([dx, dy, a1, b1, a2, b2]) => g.line(a1, b1, a2, b2, key.has(`${a + dx},${b + dy}`) ? { c: '#999999', w: 0.1 } : { c: '#000000', w: 0.45 })); });
            g.text(nm, bx + cells[2][0] * u + u / 2, by + cells[2][1] * u + u / 2, { size: u * 0.45, bold: true, align: 'center', base: 'middle' });
          });
          const by = A.y + 9 * u; g.grid({ x: A.x, y: by, w: 10 * u, h: 6 * u }, u, u, { minor: thin(P), align: 'start', border: true }); g.text('Board: 6 × 10', A.x, by - 1.5, { size: 2.6 });
          return `12 pentominoes, squares ${fmtLen(u, P)}.`;
        });
      defTemplate(267, 'bingo-cards', 'Bingo cards', 'Games & puzzles',
        'Five-by-five bingo cards with B-I-N-G-O columns and a free centre: numbered at random (B 1–15, I 16–30 …), different on every card, or blank to fill with words.',
        [pInt('bingoN', 'Cards per page', 4, 1, 6), pBool('bingoBlank', 'Blank squares (for words or pictures)', false), pInt('bingoSeed', 'Shuffle number (change for new cards)', 1, 1, 9999), pText('bingoFree', 'Centre square', 'FREE')],
        (g, P, A, local, { pageIdx }) => {
          const R = cellsFor(A, P.bingoN, 5 / 6, 8);
          R.forEach((c, k) => {
            const r = rng(P.bingoSeed * 1000 + pageIdx * 10 + k + 1), s = c.w / 5, hh = c.h - 5 * s, o = { c: P.ink2, w: 0.4 };
            'BINGO'.split('').forEach((L, i) => { g.fillRect(c.x + i * s, c.y, s, hh, '#e8eef7', 1); g.text(L, c.x + (i + 0.5) * s, c.y + hh / 2, { size: Math.min(hh * 0.6, s * 0.5), bold: true, align: 'center', base: 'middle' }); });
            g.grid({ x: c.x, y: c.y + hh, w: c.w, h: 5 * s }, s, s, { minor: o, align: 'start', border: true }); g.rect(c.x, c.y, c.w, c.h, o);
            for (let i = 0; i < 5; i++) {
              const pool = Array.from({ length: 15 }, (_, k2) => i * 15 + k2 + 1); for (let k2 = pool.length - 1; k2 > 0; k2--) { const j = Math.floor(r() * (k2 + 1)); [pool[k2], pool[j]] = [pool[j], pool[k2]]; }
              for (let j = 0; j < 5; j++) { const x = c.x + (i + 0.5) * s, y = c.y + hh + (j + 0.5) * s; if (i === 2 && j === 2) g.text(P.bingoFree, x, y, { size: s * 0.2, bold: true, align: 'center', base: 'middle', c: RED }); else if (!P.bingoBlank) g.text(String(pool[j]), x, y, { size: s * 0.38, align: 'center', base: 'middle' }); }
            }
          });
          return `${R.length} cards (shuffle ${P.bingoSeed}, page ${pageIdx + 1}).`;
        }, { pages: P => 1 });

      /* ---------------------------------- HANDWRITING ---------------------------------- */
      const PRE = [['Straight down', 'down'], ['Straight across', 'across'], ['Slants', 'slant'], ['Zigzags', 'zig'], ['Waves', 'wave'], ['Bumps (arches)', 'arch'], ['Cups', 'cup'], ['Loops', 'loop'], ['Castles', 'castle'], ['Circles', 'circ'], ['Spirals', 'spiral']];
      function prePath(kind, x0, x1, yc, h) {
        const out = [], a = h / 2, spread = (from, to, step) => { const n = Math.max(1, Math.floor((to - from) / step + 1e-6)); return Array.from({ length: n + 1 }, (_, i) => from + i * (to - from) / n); }; // whole pieces only, from edge to edge
        if (kind === 'down') return spread(x0, x1, a * 1.2).map(x => [[x, yc - a], [x, yc + a]]);
        if (kind === 'across') { out.push([[x0, yc - a * 0.5], [x1, yc - a * 0.5]], [[x0, yc + a * 0.5], [x1, yc + a * 0.5]]); return out; }
        if (kind === 'slant') { return spread(x0, x1 - a, a * 1.2).map(x => [[x, yc + a], [x + a, yc - a]]); }
        if (kind === 'loop') { const n = Math.max(1, Math.floor((x1 - x0) / (a * 0.9 * Math.PI))), c = (x1 - x0) / (n * 2 * Math.PI), p = []; for (let k = 0; k <= n * 126; k++) { const th = k / 126 * 2 * Math.PI, x = x0 + c * th - a * Math.sin(th); p.push([x, yc - a * Math.cos(th)]); } out.push(p); return out; }
        if (kind === 'circ') { for (const x of spread(x0 + a, x1 - a, a * 2.4)) { const p = []; for (let i = 0; i <= 40; i++) { const t = -Math.PI / 2 - i / 40 * 2 * Math.PI; p.push([x + a * Math.cos(t), yc + a * Math.sin(t)]); } out.push(p); } return out; }
        if (kind === 'spiral') { for (const x of spread(x0 + a, x1 - a, a * 2.4)) { const p = []; for (let i = 0; i <= 80; i++) { const t = i / 80 * 4 * Math.PI, r = a * i / 80; p.push([x + r * Math.cos(t), yc + r * Math.sin(t)]); } out.push(p); } return out; }
        const p = [], whole = Math.max(1, Math.floor((x1 - x0) / (2 * a) + 1e-6)), many = whole * 40;
        for (let k = 0; k <= many; k++) {
          const x = x0 + (x1 - x0) * k / many, t = k / 40; let y;
          if (kind === 'zig') { const f = t % 1; y = yc + a * (f < 0.5 ? 1 - 4 * f : -3 + 4 * f); }
          else if (kind === 'wave') y = yc + a * Math.sin(t * 2 * Math.PI);
          else if (kind === 'arch') y = yc + a - 2 * a * Math.abs(Math.sin(t * Math.PI));
          else if (kind === 'cup') y = yc - a + 2 * a * Math.abs(Math.sin(t * Math.PI));
          else if (kind === 'castle') { const f = t % 1; y = k === many ? yc + a : f < 0.5 ? yc - a : yc + a; if (p.length && Math.abs(p[p.length - 1][1] - y) > 1e-6) p.push([x, p[p.length - 1][1]]); }
          else { const ph = t * 2 * Math.PI; p.push([x + a * 0.55 * Math.sin(ph) - 0, yc - a * 0.55 * Math.cos(ph) + a * 0.2]); continue; }
          p.push([x, y]);
        }
        out.push(p); return out;
      }
      defTemplate(268, 'pre-writing', 'Pre-writing patterns to trace', 'Handwriting',
        'Rows of dashed lines, zigzags, waves, bumps, cups, loops, castles, circles and spirals to trace before letters, each with a green starting dot.',
        [pText('preKinds', 'Patterns (commas, from: down, across, slant, zig, wave, arch, cup, loop, castle, circ, spiral)', 'down, across, slant, zig, wave, arch, cup, loop, castle, circ, spiral'), pLen('preH', 'Pattern height', 12, 6, 30), pBool('preNames', 'Name of each pattern', true), pBool('preDots', 'Green starting dots', true)],
        (g, P, A) => {
          const kinds = codeWords('pre-writing', 'preKinds', P.preKinds), rowH = P.preH * 1.8, n = Math.min(kinds.length, Math.floor(A.h / rowH)), o = { c: '#555555', w: 0.5, dash: [1.4, 1.1], cap: 'round' };
          for (let i = 0; i < n; i++) {
            const yc = A.y + (i + 0.5) * rowH + (P.preNames ? 1.5 : 0), x0 = A.x + 4;
            if (P.preNames) g.text(PRE.find(p => p[1] === kinds[i])[0], A.x, yc - P.preH * 0.75, { size: 2.6, c: '#888888' });
            prePath(kinds[i], x0, A.x + A.w - 4, yc, P.preH).forEach(path => { g.poly(path, o, false); if (P.preDots) g.circle(path[0][0], path[0][1], 1, null, '#2e9e4f'); });
          }
          return `${n} rows${kinds.length > n ? ` (${kinds.length - n} did not fit)` : ''}.`;
        });
      const SHAPES = { circle: (c, r) => regPoly(c[0], c[1], r, 48, -90), square: (c, r) => regPoly(c[0], c[1], r, 4, -135).map(p => p), triangle: (c, r) => regPoly(c[0], c[1] + r * 0.2, r, 3, -90), rectangle: (c, r) => [[c[0] - r * 1.3, c[1] - r * 0.7], [c[0] + r * 1.3, c[1] - r * 0.7], [c[0] + r * 1.3, c[1] + r * 0.7], [c[0] - r * 1.3, c[1] + r * 0.7]], oval: (c, r) => Array.from({ length: 48 }, (_, i) => { const t = -Math.PI / 2 + i / 48 * 2 * Math.PI; return [c[0] + r * 0.7 * Math.cos(t), c[1] + r * Math.sin(t)]; }), diamond: (c, r) => regPoly(c[0], c[1], r, 4, -90).map(p => [c[0] + (p[0] - c[0]) * 0.7, p[1]]), star: (c, r) => Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * DEG, rr = i % 2 ? r * 0.42 : r; return [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)]; }), heart: (c, r) => Array.from({ length: 60 }, (_, i) => { const t = i / 60 * 2 * Math.PI; return [c[0] + r * 0.06 * 16 * Math.pow(Math.sin(t), 3), c[1] - r * 0.06 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - r * 0.1]; }).filter((_, i) => i < 1 || (i > 2 && i < 58)) }; // without the four points in the notch, which drew a spike
      defTemplate(270, 'shape-tracing', 'Shape tracing', 'Handwriting',
        'Rows of shapes to trace (circle, square, triangle, rectangle, oval, diamond, star, heart): one solid model with a starting dot, then dashed copies.',
        [pText('shapeList', 'Shapes (commas)', 'circle, square, triangle, rectangle, oval, diamond, star, heart'), pLen('shapeSize', 'Shape height', 18, 8, 40), pBool('shapeNames', 'Shape names', true)],
        (g, P, A) => {
          const L = codeWords('shape-tracing', 'shapeList', P.shapeList), r = P.shapeSize / 2, rowH = P.shapeSize + (P.shapeNames ? 8 : 5), n = Math.min(L.length, Math.floor(A.h / rowH));
          for (let i = 0; i < n; i++) {
            const yc = A.y + i * rowH + (P.shapeNames ? 5 : 2) + r, fn = SHAPES[L[i]], half = (L[i] === 'rectangle' ? 1.3 : 1) * r + 1, room = A.w - 2 * half, many = Math.max(1, Math.floor(room / ((L[i] === 'rectangle' ? 3 : 2.4) * r)));
            if (P.shapeNames) g.text(L[i], A.x, yc - r - 1.5, { size: 2.8, c: '#888888' });
            for (let k = 0; k <= many; k++) { const x = A.x + half + room * k / many, pts = fn([x, yc], r); g.poly(pts, k ? { c: '#555555', w: 0.45, dash: [1.4, 1.1] } : { c: '#3d6fa8', w: 0.6 }, true); g.circle(pts[0][0], pts[0][1], 0.9, null, '#2e9e4f'); }
          }
          return `${n} shapes.`;
        });
      if (typeof hwDef === 'function') {
        const numRows = P => { const a = Math.min(P.numFrom, P.numTo), b = Math.max(P.numFrom, P.numTo), out = []; for (let n = a; n <= b; n++) out.push(n); return out; };
        const numLayout = (P, h) => { const style = hwStyleOf(P, 'print'), u = P.xh, rowH = (1 + (style.asc || 1) + (style.desc || 1)) * u + u * 0.5 + (P.countDots ? u * 1.4 : 0); return { style, u, rowH, rows: Math.max(1, Math.floor(h / rowH)) }; };
        hwDef(269, 'number-tracing', 'Number tracing 0 to 20 (with counting dots)', 'Handwriting',
          'Each number written once as a model with stroke arrows, then in dashed figures to trace, with that many dots underneath to count.',
          [P_STYLE, pInt('numFrom', 'From', 0, 0, 100), pInt('numTo', 'To', 20, 0, 100), pLen('xh', 'Figure size (baseline to midline)', 9, 4, 25), pInt('traces', 'Tracing copies (0 = fill the row)', 4, 0, 20), pBool('countDots', 'Counting dots under each row', true)].concat(HW_LOOK),
          (g, P, A0, lp, { pageIdx }) => {
            const A = hwNameLine(g, P, A0), L = numLayout(P, A.h), all = numRows(P), mine = all.slice(pageIdx * L.rows, (pageIdx + 1) * L.rows), { style, u } = L;
            mine.forEach((n, i) => {
              const base = A.y + i * L.rowH + (1 + (style.asc || 1)) * u + u * 0.25; hwGuides(g, P, A.x, A.x + A.w, base, u, style, P.guides);
              const lay = hwWord(String(n), 'print', style), ww = lay.w * u, gap = u * 0.9; let x = A.x + u * 0.3, k = 0;
              lay.items.forEach(it => hwDraw(g, P, it.glyph, style, x + it.x * u, base, u, 'model', { arrows: true, starts: false })); x += ww + gap * 1.4;
              while (x + ww <= A.x + A.w && (P.traces === 0 || k < P.traces)) { lay.items.forEach(it => hwTraceDraw(g, P, it.glyph, style, x + it.x * u, base, u)); x += ww + gap; k++; }
              if (P.countDots && n > 0) { const dy = base + (style.desc || 1) * u + u * 0.7, r = Math.min(u * 0.3, 2.2), st = Math.min(r * 2.6, (A.w - 4) / n); for (let d = 0; d < n; d++) g.circle(A.x + 2 + r + d * st + Math.floor(d / 5) * r, dy, r, { c: P.ink2, w: 0.25 }); }
            });
            return `Numbers ${all[0]} to ${all[all.length - 1]}; ${mine.length} on this page.`;
          }, { pages: P => { const L = numLayout(P, hwAreaH(P)); return Math.max(1, Math.ceil(numRows(P).length / L.rows)); } });
        const nameLayout = (P, h) => { const fam = P.nameFam, style = hwStyleOf(P, fam), u = P.xh, rowH = (1 + (style.asc || 1) + (style.desc || 1)) * u + u * 0.5; return { fam, style, u, rowH, rows: Math.max(1, Math.floor(h / rowH)) }; };
        hwDef(271, 'name-tracing', 'Name tracing', 'Handwriting',
          'A child’s name (or any word) to trace: the first row with a model and stroke arrows, then rows of dashed copies, then rows to write it alone.',
          [pText('nameText', 'Name', 'Sam'), pSel('nameFam', 'Writing', 'print', [['print', 'Printing'], ['cursive', 'Cursive']]), P_STYLE, C_STYLE, pLen('xh', 'Letter size (baseline to midline)', 10, 4, 25), pInt('nameTraceRows', 'Rows to trace', 4, 1, 12), pInt('nameEmptyRows', 'Empty rows to write alone', 2, 0, 8)].concat(HW_LOOK),
          (g, P, A0) => {
            const A = hwNameLine(g, P, A0), L = nameLayout(P, A.h), { fam, style, u } = L, lay = hwWord(P.nameText || ' ', fam, style), ww = lay.w * u, gap = u * 1.4, slantW = Math.tan((style.slant || 0) * DEG) * (1 + (style.asc || 1)) * u;
            const rows = Math.min(L.rows, 1 + P.nameTraceRows + P.nameEmptyRows);
            for (let r = 0; r < rows; r++) {
              const base = A.y + r * L.rowH + (1 + (style.asc || 1)) * u + u * 0.25; hwGuides(g, P, A.x, A.x + A.w, base, u, style, P.guides);
              if (r > P.nameTraceRows) continue; let x = A.x + u * 0.3;
              if (r === 0) { lay.items.forEach(it => hwDraw(g, P, it.glyph, style, x + it.x * u, base, u, 'model', { arrows: true, starts: false })); x += ww + gap + slantW; }
              while (ww > 0 && x + ww + slantW <= A.x + A.w + 1e-6) { lay.items.forEach(it => hwTraceDraw(g, P, it.glyph, style, x + it.x * u, base, u)); x += ww + gap + slantW; }
            }
            return `“${P.nameText}”: ${rows} rows.`;
          });
        const copyLines = (P, u, style, width) => { const words = String(P.copyText || '').split(/\s+/).filter(Boolean), out = []; let cur = ''; words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (hwWord(t, P.copyFam, style).w * u > width && cur) { out.push(cur); cur = w; } else cur = t; }); if (cur) out.push(cur); return out; };
        const copyLayout = (P, h) => { const style = hwStyleOf(P, P.copyFam), u = P.xh, lineH = (1 + (style.asc || 1) + (style.desc || 1)) * u + u * 0.5, blockH = lineH * (1 + P.copyRows); return { style, u, lineH, blockH, per: Math.max(1, Math.floor(h / blockH)) }; };
        hwDef(272, 'copywork', 'Copywork (model sentence, then lines to copy)', 'Handwriting',
          'A passage you type, set in model handwriting a line at a time, each line followed by empty guide lines to copy it underneath.',
          [pText('copyText', 'Passage', 'The quick brown fox jumps over the lazy dog. A journey of a thousand miles begins with a single step.'), pSel('copyFam', 'Writing', 'print', [['print', 'Printing'], ['cursive', 'Cursive']]), P_STYLE, C_STYLE, pLen('xh', 'Letter size (baseline to midline)', 6, 3, 15), pInt('copyRows', 'Copy lines under each model line', 1, 1, 3), pBool('copyTrace', 'Model in dashed letters (to trace) instead of solid', false)].concat(HW_LOOK),
          (g, P, A0, lp, { pageIdx }) => {
            const A = hwNameLine(g, P, A0), L = copyLayout(P, A.h), { style, u } = L, lines = copyLines(P, u, style, A.w - u), mine = lines.slice(pageIdx * L.per, (pageIdx + 1) * L.per);
            mine.forEach((ln, i) => {
              for (let r = 0; r <= P.copyRows; r++) {
                const base = A.y + i * L.blockH + r * L.lineH + (1 + (style.asc || 1)) * u + u * 0.25; hwGuides(g, P, A.x, A.x + A.w, base, u, style, P.guides);
                if (r === 0) hwWord(ln, P.copyFam, style).items.forEach(it => P.copyTrace ? hwTraceDraw(g, P, it.glyph, style, A.x + u * 0.3 + it.x * u, base, u) : hwDraw(g, P, it.glyph, style, A.x + u * 0.3 + it.x * u, base, u, 'model', { arrows: false, starts: false }));
              }
            });
            return `${lines.length} model lines; ${mine.length} on this page.`;
          }, { pages: P => { const L = copyLayout(P, hwAreaH(P)); return Math.max(1, Math.ceil(copyLines(P, L.u, L.style, pageDims(P)[0] - P.ml - P.mr - L.u).length / L.per)); } });
      }

      /* ------------------------------------ BRAILLE ------------------------------------ */
      const NEMETH = [['Numeric indicator', '3456'], ['1', '2'], ['2', '23'], ['3', '25'], ['4', '256'], ['5', '26'], ['6', '235'], ['7', '2356'], ['8', '236'], ['9', '35'], ['0', '356'], ['plus +', '346'], ['minus −', '36'], ['times × (cross)', '4 16'], ['times · (dot)', '16'], ['divided by ÷', '46 34'], ['equals =', '46 13'], ['greater than >', '46 2'], ['less than <', '5 13'], ['decimal point', '46'], ['fraction opens', '1456'], ['fraction line /', '34'], ['fraction closes', '3456'], ['dollar $', '4 234'], ['percent %', '46 356']];
      const brLook = P => ({ p: 2.5 * P.nmScale, r: 0.72 * P.nmScale, ink: '#000000', empty: P.nmEmpty, emptyCol: '#9a9a9a' });
      defTemplate(273, 'nemeth-chart', 'Nemeth code chart (braille maths)', 'Braille',
        'The Nemeth code digits (written in the lower part of the cell after the numeric indicator) and common maths signs, each with its dot numbers. Check with your braille teacher: Nemeth signs need spaces round some of them.',
        [pNum('nmScale', 'Braille size (1 = real size)', 2, 1, 4, 0.1, '×'), pBool('nmEmpty', 'Show the empty dot positions', true), pBool('nmDots', 'Dot numbers in words', true)],
        (g, P, A) => {
          const o = brLook(P), cell = 6.2 * P.nmScale, rowH = Math.max(8, 3 * o.p + 2), cols = A.w > 150 ? 2 : 1, per = Math.ceil(NEMETH.length / cols), cw = A.w / cols;
          NEMETH.forEach(([label, dots], i) => {
            const c = Math.floor(i / per), r = i % per, x = A.x + c * cw, y = A.y + r * rowH; if (y + rowH > A.y + A.h) return;
            const cells = dots.split(' ').map(brMask); cells.forEach((m, k) => brCell(g, x + 2 + o.r + k * cell, y + o.r + 1, m, o));
            g.text(label, x + cells.length * cell + 6, y + o.p, { size: 3, base: 'middle', bold: true }); if (P.nmDots) g.text('dots ' + dots.split(' ').map(s => s.split('').join('-')).join(', '), x + cw - 3, y + o.p, { size: 2.4, align: 'right', base: 'middle', c: '#777777' });
            g.hline(x, x + cw - 2, y + rowH - 1, grey);
          });
          return `${NEMETH.length} signs.`;
        });
      defTemplate(274, 'tactile-grid', 'Tactile drawing grid (for swell paper)', 'Braille',
        'A bold grid with thick lines for raised-line drawing on swell (microcapsule) paper or a drawing film, with braille letters and numbers on the edges so a blind student can find each square.',
        [pLen('tgSq', 'Square size', 20, 12, 40), pNum('tgLine', 'Line weight', 1, 0.4, 2, 0.1, 'mm'), pBool('tgBraille', 'Braille labels on the edges', true), ...BR_CODE],
        (g, P, A) => {
          const m = P.tgBraille ? 12 : 0, s = P.tgSq, ny = Math.floor((A.h - m) / s), side = m && ny > 9 ? 18 : m, nx = Math.floor((A.w - side) / s), x0 = A.x + side, y0 = A.y + m, o = { ink: '#000000', p: 2.5, r: 0.72 };
          g.grid({ x: x0, y: y0, w: nx * s, h: ny * s }, s, s, { minor: { c: '#000000', w: P.tgLine }, align: 'start', border: true });
          if (m) { for (let i = 0; i < nx; i++) brTranslate(String.fromCharCode(97 + (i % 26)), false)[0].cells.forEach((c, k) => brCell(g, x0 + i * s + s / 2 - 1.25 + k * 6.2, A.y + 2, c, o)); for (let j = 0; j < ny; j++) brNumber(P, j + 1).forEach((c, k) => brCell(g, x0 - 17 + (side > 12 ? 0 : 6) + k * 6.2, y0 + j * s + s / 2 - 2.5, c, o)); }
          return `${nx} × ${ny} squares of ${fmtLen(s, P)}.`;
        });
      const LABELS = { l1: ['Label 63.5 × 38.1 (21 per A4)', 63.5, 38.1], l2: ['Label 99.1 × 38.1 (14 per A4)', 99.1, 38.1], l3: ['Label 2 × 1 in', 50.8, 25.4], l4: ['Label 4 × 1.33 in', 101.6, 33.8], strip: ['Strip 100 × 15', 100, 15] };
      const LABEL_FIRST = 'Salt, Pepper, Sugar, Flour, Rice, Tea, Coffee, Pasta', brLabelWords = P => { const all = list(brFirst(P, 'labelWords', LABEL_FIRST)); brKeep(P, all.map(print => ({ print }))); return all; };
      defTemplate(275, 'braille-labels', 'Braille label sheets', 'Braille',
        'Labels with your words in real-size braille and in print, for jars, files and shelves: print onto clear sticker sheets as a guide for a slate or brailler, or onto swell paper.',
        [pText('labelWords', 'Labels (commas or new lines)', LABEL_FIRST), pSel('labelSize', 'Label size', 'l1', Object.keys(LABELS).map(k => [k, LABELS[k][0]])), ...BR_CODE, Object.assign(pBool('labelG2', 'UEB grade 2 (contractions)', false), { on: P => brLangOf(P) === 'en' }), pBool('labelPrint', 'Print the word under the braille', true)],
        (g, P, A) => {
          const [, w, h] = LABELS[P.labelSize], nx = Math.max(1, Math.floor(A.w / w)), ny = Math.max(1, Math.floor(A.h / h)), words = brLabelWords(P), x0 = A.x + (A.w - nx * w) / 2, y0 = A.y + (A.h - ny * h) / 2, o = { ink: '#000000', p: 2.5, r: 0.72, empty: false };
          let k = 0;
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
            const x = x0 + i * w, y = y0 + j * h; g.rect(x, y, w, h, { c: '#aaaaaa', w: 0.15, dash: [1, 1] });
            if (!words.length) continue; const word = words[k % words.length], cells = brTranslate(word, P.labelG2 && brLangOf(P) === 'en', brHow(P)).flatMap((wd, wi) => (wi ? [0] : []).concat(wd.cells)), cw = cells.length * 6.2, sx = x + Math.max(2, (w - cw) / 2);
            cells.forEach((m, c) => { if (sx + (c + 1) * 6.2 <= x + w - 1) brCell(g, sx + 1.25 + c * 6.2, y + h / 2 - (P.labelPrint ? 5 : 2.5), m, o); });
            if (P.labelPrint) g.text(word, x + w / 2, y + h / 2 + 7, { size: Math.min(4, h * 0.18), align: 'center' });
          }
          return `${nx * ny} labels; real-size braille (2.5 mm dot spacing).` + brLacks(P, words.map(print => ({ print })));
        });

      /* ----------------------------- PAPER MODELS & NETS ----------------------------- */
      const CAT_NET = 'Paper models & nets';
      const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(a[0], a[1], a[2]) };
      v3.norm = a => v3.mul(a, 1 / v3.len(a));
      function signs(p) { let out = [p]; for (let i = 0; i < 3; i++) out = out.flatMap(q => q[i] ? [q, q.map((v, k) => k === i ? -v : v)] : [q]); return out; }
      const cyc = p => [p, [p[1], p[2], p[0]], [p[2], p[0], p[1]]], allP = p => [[p[0], p[1], p[2]], [p[0], p[2], p[1]], [p[1], p[0], p[2]], [p[1], p[2], p[0]], [p[2], p[0], p[1]], [p[2], p[1], p[0]]];
      function uniq(V) { const s = new Map(); V.forEach(v => s.set(v.map(x => Math.round(x * 1e6)).join(','), v)); return [...s.values()]; }
      const P2_ = 1 / PHI, SOLIDS3 = {
        tetra: () => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
        cube: () => signs([1, 1, 1]),
        octa: () => allP([1, 0, 0]).flatMap(signs),
        dodeca: () => signs([1, 1, 1]).concat(cyc([0, P2_, PHI]).flatMap(signs)),
        icosa: () => cyc([0, 1, PHI]).flatMap(signs),
        tTetra: () => allP([3, 1, 1]).flatMap(signs).filter(p => p.filter(x => x < 0).length % 2 === 0),
        cubocta: () => allP([1, 1, 0]).flatMap(signs),
        tCube: () => allP([Math.SQRT2 - 1, 1, 1]).flatMap(signs),
        tOcta: () => allP([0, 1, 2]).flatMap(signs),
        rCubocta: () => allP([1, 1, 1 + Math.SQRT2]).flatMap(signs),
        icosidodeca: () => cyc([0, 0, PHI]).flatMap(signs).concat(cyc([0.5, PHI / 2, PHI * PHI / 2]).flatMap(signs)),
        tIcosa: () => cyc([0, 1, 3 * PHI]).flatMap(signs).concat(cyc([1, 2 + PHI, 2 * PHI]).flatMap(signs), cyc([PHI, 2, PHI ** 3]).flatMap(signs)),
        d10: () => { const z = 0.1, H = z * (1 + Math.cos(36 * DEG)) / (1 - Math.cos(36 * DEG)), V = [[0, 0, H], [0, 0, -H]]; for (let k = 0; k < 5; k++) { const a = k * 72 * DEG, b = a + 36 * DEG; V.push([Math.cos(a), Math.sin(a), z], [Math.cos(b), Math.sin(b), -z]); } return V; },
      };
      const hullCache = {};
      function hullOf(key) {
        if (hullCache[key]) return hullCache[key];
        let V = uniq(SOLIDS3[key]()); const n = V.length;
        let dmin = Infinity; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) dmin = Math.min(dmin, v3.len(v3.sub(V[i], V[j])));
        V = V.map(v => v3.mul(v, 1 / dmin));
        const faces = [], seen = new Set(), eps = 1e-6;
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
          let nr = v3.cross(v3.sub(V[j], V[i]), v3.sub(V[k], V[i])); const l = v3.len(nr); if (l < 1e-9) continue; nr = v3.mul(nr, 1 / l); let d = v3.dot(nr, V[i]);
          let pos = 0, neg = 0; for (let m = 0; m < n; m++) { const s = v3.dot(nr, V[m]) - d; if (s > eps) pos++; else if (s < -eps) neg++; if (pos && neg) break; }
          if (pos && neg) continue; if (pos) { nr = v3.mul(nr, -1); d = -d; }
          const key2 = nr.map(x => Math.round(x * 1e5)).join(','); if (seen.has(key2)) continue; seen.add(key2);
          const idx = []; for (let m = 0; m < n; m++) if (Math.abs(v3.dot(nr, V[m]) - d) < 1e-5) idx.push(m);
          const c = v3.mul(idx.reduce((s, m) => v3.add(s, V[m]), [0, 0, 0]), 1 / idx.length), u = v3.norm(v3.sub(V[idx[0]], c)), w = v3.cross(nr, u);
          idx.sort((a, b) => Math.atan2(v3.dot(v3.sub(V[a], c), w), v3.dot(v3.sub(V[a], c), u)) - Math.atan2(v3.dot(v3.sub(V[b], c), w), v3.dot(v3.sub(V[b], c), u)));
          faces.push({ idx, n: nr, c });
        }
        return (hullCache[key] = { V, faces });
      }
      function planar(H, f) { const F = H.faces[f], u = v3.norm(v3.sub(H.V[F.idx[0]], F.c)), w = v3.cross(F.n, u); return F.idx.map(m => { const d = v3.sub(H.V[m], F.c); return [v3.dot(d, u), v3.dot(d, w)]; }); }
      function convexOverlap(a, b) {
        const shrink = (p, k) => { const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]); return p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]); };
        a = shrink(a, 0.995); b = shrink(b, 0.995);
        for (const poly of [a, b]) for (let i = 0; i < poly.length; i++) {
          const p = poly[i], q = poly[(i + 1) % poly.length], nx = q[1] - p[1], ny = p[0] - q[0];
          const pa = a.map(v => v[0] * nx + v[1] * ny), pb = b.map(v => v[0] * nx + v[1] * ny);
          if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
        }
        return true;
      }
      const netCache = {};
      function unfold(key) {
        if (netCache[key]) return netCache[key];
        const H = hullOf(key), F = H.faces.length, edgeFaces = new Map(), ek = (a, b) => a < b ? a + '_' + b : b + '_' + a;
        H.faces.forEach((f, fi) => f.idx.forEach((a, i) => { const b = f.idx[(i + 1) % f.idx.length], k = ek(a, b); if (!edgeFaces.has(k)) edgeFaces.set(k, []); edgeFaces.get(k).push(fi); }));
        const nbr = H.V.map(() => new Set()); edgeFaces.forEach((_, k) => { const [a, b] = k.split('_').map(Number); nbr[a].add(b); nbr[b].add(a); });
        let best = null;
        for (let t = 0; t < 300; t++) {
          const zz = 1 - 2 * (t + 0.5) / 300, rr = Math.sqrt(1 - zz * zz), dir = [rr * Math.cos(t * 2.399963), rr * Math.sin(t * 2.399963), zz], cut = new Set();
          H.V.forEach((v, a) => { let bb = -1, bv = 1e-9; nbr[a].forEach(b => { const d = v3.sub(H.V[b], v), s = v3.dot(d, dir) / v3.len(d); if (s > bv) { bv = s; bb = b; } }); if (bb >= 0) cut.add(ek(a, bb)); });
          const pos = new Array(F), parent = new Array(F).fill(-1), q = [0]; pos[0] = planar(H, 0); const seenF = new Set([0]);
          while (q.length) {
            const f = q.shift(), fi = H.faces[f];
            fi.idx.forEach((a, i) => {
              const b = fi.idx[(i + 1) % fi.idx.length], k = ek(a, b); if (cut.has(k)) return;
              const g2 = edgeFaces.get(k).find(x => x !== f); if (g2 == null || seenF.has(g2)) return; seenF.add(g2); parent[g2] = f;
              const A2 = pos[f][i], B2 = pos[f][(i + 1) % fi.idx.length], gi = H.faces[g2].idx, pl = planar(H, g2), ia = gi.indexOf(a), ib = gi.indexOf(b);
              const ang = Math.atan2(B2[1] - A2[1], B2[0] - A2[0]) - Math.atan2(pl[ib][1] - pl[ia][1], pl[ib][0] - pl[ia][0]), cs = Math.cos(ang), sn = Math.sin(ang);
              pos[g2] = pl.map(p => { const x = p[0] - pl[ia][0], y = p[1] - pl[ia][1]; return [A2[0] + x * cs - y * sn, A2[1] + x * sn + y * cs]; });
              q.push(g2);
            });
          }
          if (seenF.size < F) continue;
          let bad = false; for (let i = 0; i < F && !bad; i++) for (let j = i + 1; j < F; j++) if (convexOverlap(pos[i], pos[j])) { bad = true; break; }
          if (bad) continue;
          const xs = pos.flat().map(p => p[0]), ys = pos.flat().map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), score = Math.max(w, h * 297 / 210) + 0.01 * t;
          if (!best || score < best.score) best = { pos, cut, score, t };
          if (t > 40 && best) break;
        }
        return (netCache[key] = best ? { H, pos: best.pos, cut: best.cut, edgeFaces, ek } : null);
      }
      function tabPoly(p, q, t, inset) { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = uy, ny = -ux, k = Math.min(inset, l * 0.35); return [p, [p[0] + ux * k + nx * t, p[1] + uy * k + ny * t], [q[0] - ux * k + nx * t, q[1] - uy * k + ny * t], q]; }
      // Draws an unfolded net fitted into A; returns the edge length used
      function drawNet(g, P, A, key, opts) {
        const N = unfold(key); if (!N) { g.text('No net found for this solid.', A.x, A.y + 5, { size: 3 }); return 0; }
        const { H, pos, cut } = N, tab = opts.tabs ? 0.22 : 0;
        const segs = []; const outer = [], tabs = [];
        const tabFor = new Map();
        H.faces.forEach((f, fi) => f.idx.forEach((a, i) => { const b = f.idx[(i + 1) % f.idx.length], k = N.ek(a, b); if (!cut.has(k)) return; if (!tabFor.has(k)) tabFor.set(k, [fi, i]); }));
        const allPts = pos.flat().slice();
        if (tab) tabFor.forEach(([fi, i], k) => {
          const f = H.faces[fi], p = pos[fi][i], q = pos[fi][(i + 1) % f.idx.length], c = pos[fi].reduce((s, v) => [s[0] + v[0] / pos[fi].length, s[1] + v[1] / pos[fi].length], [0, 0]);
          let tp = tabPoly(p, q, tab, tab * 0.7); const cross = (tp[1][0] - p[0]) * (q[1] - p[1]) - (tp[1][1] - p[1]) * (q[0] - p[0]), side = (c[0] - p[0]) * (q[1] - p[1]) - (c[1] - p[1]) * (q[0] - p[0]); if (cross * side > 0) tp = tabPoly(q, p, tab, tab * 0.7);
          const hits = pos.some((pp, j) => j !== fi && convexOverlap(pp, tp));
          if (hits) { const other = N.edgeFaces.get(k).find(x => x !== fi), g2 = H.faces[other], j = g2.idx.indexOf(f.idx[(i + 1) % f.idx.length]), p2 = pos[other][j], q2 = pos[other][(j + 1) % g2.idx.length], c2 = pos[other].reduce((s, v) => [s[0] + v[0] / pos[other].length, s[1] + v[1] / pos[other].length], [0, 0]); let t2 = tabPoly(p2, q2, tab, tab * 0.7); const cr = (t2[1][0] - p2[0]) * (q2[1] - p2[1]) - (t2[1][1] - p2[1]) * (q2[0] - p2[0]), sd = (c2[0] - p2[0]) * (q2[1] - p2[1]) - (c2[1] - p2[1]) * (q2[0] - p2[0]); if (cr * sd > 0) t2 = tabPoly(q2, p2, tab, tab * 0.7); tp = pos.some((pp, jj) => jj !== other && convexOverlap(pp, t2)) ? tabPoly(p, q, tab * 0.5, tab * 0.5).map((v, ii) => ii % 3 ? v : v) : t2; if (tp === t2) { tabs.push(t2); allPts.push(...t2); return; } }
          tabs.push(tp); allPts.push(...tp);
        });
        const xs = allPts.map(p => p[0]), ys = allPts.map(p => p[1]), minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs) - minX, h = Math.max(...ys) - minY;
        let e = opts.edge, rot = false; if (opts.fit) { const s1 = Math.min(A.w / w, A.h / h), s2 = Math.min(A.w / h, A.h / w); rot = s2 > s1 * 1.05; e = Math.min(opts.edge, rot ? s2 : s1); }
        const W = (rot ? h : w) * e, Hh = (rot ? w : h) * e, ox = A.x + (A.w - W) / 2, oy = A.y + (A.h - Hh) / 2;
        const T = p => rot ? [ox + (p[1] - minY) * e, oy + (w - (p[0] - minX)) * e] : [ox + (p[0] - minX) * e, oy + (p[1] - minY) * e];
        tabs.forEach(tp => g.poly(tp.map(T), { c: P.ink2, w: 0.3 }, false, '#f1f1f1'));
        pos.forEach((pp, fi) => { if (opts.fill) g.poly(pp.map(T), null, true, opts.fill(fi)); });
        H.faces.forEach((f, fi) => f.idx.forEach((a, i) => { const b = f.idx[(i + 1) % f.idx.length], k = N.ek(a, b), p = T(pos[fi][i]), q = T(pos[fi][(i + 1) % f.idx.length]); if (cut.has(k)) outer.push([p[0], p[1], q[0], q[1]]); else if (a < b) segs.push([p[0], p[1], q[0], q[1]]); }));
        g.lines(segs, { c: P.ink2, w: 0.25, dash: [1.6, 1] }); g.lines(outer, { c: '#000000', w: 0.4 });
        if (opts.label) pos.forEach((pp, fi) => { const c = T(pp.reduce((s, v) => [s[0] + v[0] / pp.length, s[1] + v[1] / pp.length], [0, 0])); const t = opts.label(fi); if (t) g.text(t, c[0], c[1], { size: e * opts.labelSize, align: 'center', base: 'middle', bold: true, rot: opts.labelRot ? opts.labelRot(fi) : 0 }); });
        return e;
      }
      const NET_OPTS = P => ({ tabs: P.glueTabs, fit: P.fitPage, edge: P.netEdge });
      const NET_PARAMS = [pLen('netEdge', 'Edge length', 40, 10, 150), pBool('fitPage', 'Shrink to fit the page if needed', true), pBool('glueTabs', 'Glue tabs', true)];
      const PLATONIC = { tetra: 'Tetrahedron (4 triangles)', cube: 'Cube (6 squares)', octa: 'Octahedron (8 triangles)', dodeca: 'Dodecahedron (12 pentagons)', icosa: 'Icosahedron (20 triangles)' };
      const FACECOL = ['#f4cccc', '#fce5cd', '#fff2cc', '#d9ead3', '#d0e0e3', '#cfe2f3', '#d9d2e9', '#ead1dc'];
      defTemplate(276, 'platonic-nets', 'Platonic solid nets with glue tabs', CAT_NET,
        'Fold-up nets of the five Platonic solids. Cut on the solid lines, fold on the dashed lines, glue each tab under the edge it meets.',
        [pSel('plat', 'Solid', 'icosa', Object.keys(PLATONIC).map(k => [k, PLATONIC[k]])), pBool('netCol', 'Colour the faces', false)].concat(NET_PARAMS),
        (g, P, A) => { const e = drawNet(g, P, A, P.plat, Object.assign(NET_OPTS(P), { fill: P.netCol ? fi => FACECOL[fi % FACECOL.length] : null })); return `${PLATONIC[P.plat]}; edge ${fmtLen(e, P)}.`; });
      const ARCH = { tTetra: 'Truncated tetrahedron', cubocta: 'Cuboctahedron', tCube: 'Truncated cube', tOcta: 'Truncated octahedron', rCubocta: 'Rhombicuboctahedron', icosidodeca: 'Icosidodecahedron', tIcosa: 'Truncated icosahedron (football)' };
      const shadeBySides = (key, fi) => ({ 3: '#fff2cc', 4: '#d9ead3', 5: '#f4cccc', 6: '#cfe2f3', 8: '#d9d2e9', 10: '#ead1dc' }[hullOf(key).faces[fi].idx.length] || '#eeeeee');
      defTemplate(277, 'archimedean-nets', 'Archimedean solid nets', CAT_NET,
        'Nets of Archimedean solids, unfolded automatically so no faces overlap, with faces shaded by their number of sides.',
        [pSel('arch', 'Solid', 'cubocta', Object.keys(ARCH).map(k => [k, ARCH[k]])), pBool('netCol', 'Shade faces by number of sides', true)].concat(NET_PARAMS.map(p => p.k === 'netEdge' ? pLen('netEdge', 'Edge length', 25, 8, 100) : p)),
        (g, P, A) => { const e = drawNet(g, P, A, P.arch, Object.assign(NET_OPTS(P), { fill: P.netCol ? fi => shadeBySides(P.arch, fi) : null })); return `${ARCH[P.arch]}: ${hullOf(P.arch).faces.length} faces; edge ${fmtLen(e, P)}.`; });
      const KP = { ssd: ['Small stellated dodecahedron', 'dodeca', 5, 12], gsd: ['Great stellated dodecahedron', 'icosa', 3, 20] };
      function spikeFan(g, P, cx, cy, e, k, tabs) {
        const L = e * PHI, a0 = -90 - 18 * k, pts = []; for (let i = 0; i <= k; i++) { const a = (a0 + 36 * i) * DEG; pts.push([cx + L * Math.cos(a), cy + L * Math.sin(a)]); }
        const tp = (p, q) => g.poly(tabPoly(p, q, e * 0.2, e * 0.15), { c: P.ink2, w: 0.3 }, false, '#f1f1f1');
        if (tabs) { for (let i = 0; i < k; i++) tp(pts[i], pts[i + 1]); tp([cx, cy], pts[0]); }
        for (let i = 0; i < k; i++) g.poly([[cx, cy], pts[i], pts[i + 1]], null, true, '#fff2cc');
        const fold = []; for (let i = 1; i < k; i++) fold.push([cx, cy, pts[i][0], pts[i][1]]); g.lines(fold, { c: P.ink2, w: 0.25, dash: [1.6, 1] });
        const out = [[cx, cy, pts[0][0], pts[0][1]], [cx, cy, pts[k][0], pts[k][1]]]; for (let i = 0; i < k; i++) out.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]]); g.lines(out, { c: '#000000', w: 0.4 });
      }
      defTemplate(278, 'kepler-nets', 'Kepler–Poinsot star solid nets', CAT_NET,
        'The two stellated dodecahedra built the paper-craft way: a core solid (page 1) and a spike for every face (the following pages), each spike made of golden triangles (36° at the tip).',
        [pSel('kp', 'Solid', 'ssd', Object.keys(KP).map(k => [k, KP[k][0]])), pLen('netEdge', 'Core edge length', 20, 10, 80), pBool('glueTabs', 'Glue tabs', true), pBool('fitPage', 'Shrink the core to fit the page', true)],
        (g, P, A, local) => {
          const [nm, core, k, count] = KP[P.kp];
          if (local === 0) { const e = drawNet(g, P, A, core, NET_OPTS(P)); g.text(`Core: glue ${count} spikes, one on every face.`, A.x, A.y + A.h - 2, { size: 2.8 }); return `${nm}: core edge ${fmtLen(e, P)}.`; }
          const e = P.netEdge, L = e * PHI, cellW = 2 * L * Math.sin(Math.min(90, 18 * k) * DEG) + e * 0.6, cellH = L * 1.2 + e * 0.5, nx = Math.max(1, Math.floor(A.w / cellW)), ny = Math.max(1, Math.floor(A.h / cellH)), per = nx * ny, start = (local - 1) * per;
          for (let s = 0; s < per && start + s < count; s++) { const i = s % nx, j = Math.floor(s / nx); spikeFan(g, P, A.x + (i + 0.5) * cellW, A.y + j * cellH + L + e * 0.25, e, k, P.glueTabs); }
          return `Spikes ${start + 1}–${Math.min(count, start + per)} of ${count}.`;
        }, { pages: P => { const [, , k, count] = KP[P.kp], e = P.netEdge, L = e * PHI, A = { w: pageDims(P)[0] - P.ml - P.mr, h: pageDims(P)[1] - P.mt - P.mb - 20 }, cellW = 2 * L * Math.sin(Math.min(90, 18 * k) * DEG) + e * 0.6, cellH = L * 1.2 + e * 0.5, per = Math.max(1, Math.floor(A.w / cellW)) * Math.max(1, Math.floor(A.h / cellH)); return 1 + Math.ceil(count / per); } });
      const DICE = { d4: ['d4 (tetrahedron)', 'tetra', 4], d6: ['d6 (cube)', 'cube', 6], d8: ['d8 (octahedron)', 'octa', 8], d10: ['d10 (pentagonal trapezohedron)', 'd10', 10], d12: ['d12 (dodecahedron)', 'dodeca', 12], d20: ['d20 (icosahedron)', 'icosa', 20] };
      // Opposite faces sum as on real dice: d6 7, d8 9, d10 9 (0-9), d12 13, d20 21; d4 has no opposite faces
      function diceNumbers(key, n) {
        const H = hullOf(key), F = H.faces.length; if (n === 4) return H.faces.map((_, i) => i + 1);
        const lo0 = n === 10 ? 0 : 1, S = n === 10 ? 9 : n + 1, num = new Array(F).fill(null); let lo = lo0;
        for (let i = 0; i < F; i++) { if (num[i] != null) continue; let opp = -1, best = 2; for (let j = 0; j < F; j++) if (j !== i && num[j] == null) { const d = v3.dot(H.faces[i].n, H.faces[j].n); if (d < best) { best = d; opp = j; } } num[i] = lo; if (opp >= 0) num[opp] = S - lo; lo++; }
        return num;
      }
      defTemplate(279, 'dice-nets', 'Dice nets (d4 to d20)', CAT_NET,
        'Fold-up dice with the numbers on: d4, d6, d8, d10, d12 and d20, opposite faces adding up as on real dice (7 on a d6, 21 on a d20).',
        [pSel('die', 'Die', 'd6', Object.keys(DICE).map(k => [k, DICE[k][0]]))].concat(NET_PARAMS.map(p => p.k === 'netEdge' ? pLen('netEdge', 'Edge length', 30, 10, 80) : p)),
        (g, P, A) => {
          const [nm, key, n] = DICE[P.die], nums = diceNumbers(key, n), H = hullOf(key), sizeF = { 3: 0.3, 4: 0.45, 5: 0.4 }[H.faces[0].idx.length] || 0.3;
          const e = drawNet(g, P, A, key, Object.assign(NET_OPTS(P), { label: fi => { const v = nums[fi]; return (v === 6 || v === 9) && n > 8 ? v + '.' : String(v); }, labelSize: sizeF }));
          return `${nm}; edge ${fmtLen(e, P)}.`;
        });
      // Rectangles and polygons sharing exact edges: shared edges become folds, the rest the cut line
      function foldNet(g, P, polys) {
        const cnt = new Map(), key = (a, b) => { const k1 = a.map(v => Math.round(v * 100)).join(','), k2 = b.map(v => Math.round(v * 100)).join(','); return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1; };
        polys.forEach(p => p.forEach((a, i) => { const k = key(a, p[(i + 1) % p.length]); cnt.set(k, (cnt.get(k) || 0) + 1); }));
        const cut = [], fold = [], done = new Set();
        polys.forEach(p => p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = key(a, b); if (done.has(k)) return; done.add(k); (cnt.get(k) > 1 ? fold : cut).push([a[0], a[1], b[0], b[1]]); }));
        g.lines(fold, { c: P.ink2, w: 0.25, dash: [1.6, 1] }); g.lines(cut, { c: '#000000', w: 0.4 });
      }
      const R4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
      defTemplate(280, 'box-nets', 'Box nets (tuck-end box and tray)', CAT_NET,
        'A tuck-end box (like a tea or soap box) or an open tray with corner flaps, for your own width, depth and height.',
        [pSel('boxKind', 'Box', 'tuck', [['tuck', 'Tuck-end box'], ['tray', 'Open tray']]), pLen('boxW', 'Width', 60, 20, 200), pLen('boxD', 'Depth', 30, 10, 150), pLen('boxH', 'Height', 90, 10, 200), pBool('fitPage', 'Shrink to fit the page if needed', true)],
        (g, P, A) => {
          let W = P.boxW, D = P.boxD, Hh = P.boxH, polys = [];
          const build = () => {
            polys = [];
            if (P.boxKind === 'tray') { const tw = W + 2 * Hh, th = D + 2 * Hh; polys.push(R4(Hh, Hh, W, D), R4(Hh, 0, W, Hh), R4(Hh, Hh + D, W, Hh), R4(0, Hh, Hh, D), R4(Hh + W, Hh, Hh, D)); [[Hh, 0, -1], [Hh + W, 0, 1]].forEach(([x, , s]) => { polys.push([[x, 0], [x, Hh], [x + s * Hh * 0.9, Hh * 0.15]]); polys.push([[x, Hh + D], [x, Hh + D + Hh], [x + s * Hh * 0.9, Hh + D + Hh * 0.85]]); }); return [tw, th]; }
            const gl = Math.min(D * 0.8, 12), tuck = Math.min(15, D * 0.6), x0 = gl, top = D + tuck, y0 = top;
            polys.push([[0, y0 + 4], [gl, y0], [gl, y0 + Hh], [0, y0 + Hh - 4]]);
            [[D, 'side'], [W, 'front'], [D, 'side'], [W, 'back']].reduce((x, [w, kind], i) => { polys.push(R4(x, y0, w, Hh)); if (kind === 'side') { polys.push([[x, y0], [x + w, y0], [x + w - w * 0.15, y0 - D * 0.7], [x + w * 0.05, y0 - D * 0.7]]); polys.push([[x, y0 + Hh], [x + w * 0.05, y0 + Hh + D * 0.7], [x + w - w * 0.15, y0 + Hh + D * 0.7], [x + w, y0 + Hh]]); } if (i === 1) { polys.push(R4(x, y0 - D, w, D)); polys.push([[x, y0 - D], [x + w, y0 - D], [x + w - 3, y0 - D - tuck], [x + 3, y0 - D - tuck]]); } if (i === 3) { polys.push(R4(x, y0 + Hh, w, D)); polys.push([[x, y0 + Hh + D], [x + 3, y0 + Hh + D + tuck], [x + w - 3, y0 + Hh + D + tuck], [x + w, y0 + Hh + D]]); } return x + w; }, x0);
            return [gl + 2 * W + 2 * D, Hh + 2 * (D + tuck)];
          };
          let [tw, th] = build(), s = 1; if (P.fitPage) s = Math.min(1, A.w / tw, A.h / th);
          const ox = A.x + (A.w - tw * s) / 2, oy = A.y + (A.h - th * s) / 2; foldNet(g, P, polys.map(p => p.map(([x, y]) => [ox + x * s, oy + y * s])));
          return `${P.boxKind === 'tray' ? 'Tray' : 'Tuck-end box'} ${fmtLen(W, P)} × ${fmtLen(D, P)} × ${fmtLen(Hh, P)}${s < 1 ? ` at ${Math.round(s * 100)} %` : ''}.`;
        });
      defTemplate(281, 'envelopes-tags', 'Envelope and gift-tag templates', CAT_NET,
        'An envelope folded round a card of your size (side flaps, bottom flap and a pointed top flap), or a sheet of gift tags with a hole for the string.',
        [pSel('envKind', 'Make', 'env', [['env', 'Envelope'], ['tags', 'Gift tags']]), pLen('cardW', 'Card or tag width', 105, 30, 180), pLen('cardH', 'Card or tag height', 148, 20, 180)],
        (g, P, A) => {
          if (P.envKind === 'tags') {
            const w = P.cardW * 0.6 > 70 ? 70 : Math.max(30, P.cardW * 0.6), h = Math.max(20, Math.min(110, P.cardH * 0.6)), nx = Math.max(1, Math.floor(A.w / (w + 4))), ny = Math.max(1, Math.floor(A.h / (h + 4))), c = Math.min(w, h) * 0.22;
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = A.x + i * (w + 4), y = A.y + j * (h + 4); g.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y + c]], { c: '#000000', w: 0.35 }, true); g.circle(x + w / 2, y + c * 0.9, Math.min(2.5, c * 0.3), { c: '#000000', w: 0.3 }); }
            return `${nx * ny} tags of ${fmtLen(w, P)} × ${fmtLen(h, P)}.`;
          }
          const W = P.cardW + 4, H = P.cardH + 4, side = W * 0.32, bot = H * 0.62, top = H * 0.5, tw = W + 2 * side, th = H + bot + top, s = Math.min(1, A.w / tw, A.h / th), ox = A.x + (A.w - tw * s) / 2, oy = A.y + (A.h - th * s) / 2, T = p => p.map(([x, y]) => [ox + x * s, oy + y * s]);
          const x0 = side, y0 = top, polys = [R4(x0, y0, W, H), [[x0, y0], [x0, y0 + H], [x0 - side, y0 + H * 0.85], [x0 - side, y0 + H * 0.15]], [[x0 + W, y0], [x0 + W + side, y0 + H * 0.15], [x0 + W + side, y0 + H * 0.85], [x0 + W, y0 + H]], [[x0, y0 + H], [x0 + W, y0 + H], [x0 + W * 0.85, y0 + H + bot], [x0 + W * 0.15, y0 + H + bot]], [[x0, y0], [x0 + W / 2, 0], [x0 + W, y0]]];
          foldNet(g, P, polys.map(T));
          return `Envelope for a ${fmtLen(P.cardW, P)} × ${fmtLen(P.cardH, P)} card${s < 1 ? ` at ${Math.round(s * 100)} %` : ''}.`;
        });
    }
