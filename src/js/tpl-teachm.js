    /**
     * V6.1 Teaching batch M: maths tools for students without them (Dave's two lists of teacher printables, 17 December
     * 2026; the plan is Releases/V5/planning/teaching/TEACHING-PLAN.md). Templates 425–439. Pieces are drawn at true
     * size where size matters (base-ten blocks, protractors, benchmark areas), so print at 100% (Actual size).
     */
    const TEACHM = (() => {
      const CAT = 'Maths, science & technical';
      const M = METRIC, fit = M.fit, para = M.para, head = M.head, tint = M.tint;
      const R3 = Math.sqrt(3), D2R = Math.PI / 180;
      const pCut = () => pSel('tmCut', 'Cut lines', 'solid', [['solid', 'Solid'], ['dashed', 'Dashed']]);
      const pLook = () => pSel('tmLook', 'Look', 'colour', [['colour', 'Colour'], ['blank', 'Black and white, to colour in']]);
      const cutO = P => ({ c: '#7a7a7a', w: 0.25, dash: P.tmCut === 'dashed' ? [1.6, 1.1] : null, abs: true });
      const fillOf = (P, c) => (P.tmLook === 'blank' ? '#ffffff' : c);
      // a small note at the foot of the page; returns the area above it
      function foot(g, P, A, s) {
        fit(g, s, A.x + A.w / 2, A.y + A.h - 1, A.w, { size: 2.6, italic: true, align: 'center', c: '#777777' });
        return { x: A.x, y: A.y, w: A.w, h: A.h - 6 };
      }
      // the print check: a 10 cm line, with the advice to print at 100%; returns the area above it
      function checkLine(g, P, A) {
        const y = A.y + A.h - 3;
        g.line(A.x, y, A.x + 100, y, { c: '#000000', w: 0.35, abs: true });
        g.lines([[A.x, y - 1.6, A.x, y + 1.6], [A.x + 100, y - 1.6, A.x + 100, y + 1.6]], { c: '#000000', w: 0.3, abs: true });
        fit(g, 'Print at 100% (Actual size), then check: this line must be exactly 10 cm long.', A.x + 103, y + 1, A.w - 103, { size: 2.7, c: P.textCol });
        return { x: A.x, y: A.y, w: A.w, h: A.h - 9 };
      }
      // cells: n items in a grid of cols x rows filling B; fn(x, y, w, h, i)
      function cells(B, cols, rows, gap, fn) {
        const w = (B.w - gap * (cols - 1)) / cols, h = (B.h - gap * (rows - 1)) / rows;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) fn(B.x + c * (w + gap), B.y + r * (h + gap), w, h, r * cols + c);
      }
      const GRID = { 1: [1, 1], 2: [1, 2], 4: [2, 2], 6: [2, 3], 8: [2, 4], 9: [3, 3], 12: [3, 4] };
      function arc(cx, cy, r, a0, a1, n) { const o = []; n = n || 24; for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * D2R; o.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); } return o; }
      function arrowHead(g, x, y, ang, s, c) { // tip at (x, y), pointing along ang (degrees, maths direction)
        const a = ang * D2R, bx = x - s * Math.cos(a), by = y + s * Math.sin(a), nx = Math.sin(a) * s * 0.45, ny = Math.cos(a) * s * 0.45;
        g.poly([[x, y], [bx + nx, by + ny], [bx - nx, by - ny]], null, true, c);
      }

      /* ================= 425 base-ten blocks ================= */
      function drawBlocks(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'pieces');
        const B = foot(g, P, A, 'Base-ten blocks: a unit is 1, a rod is 10, a flat is 100. Cut on the lines.');
        const gap = 3, kind = P.btPieces, W = B.w, bottom = B.y + B.h;
        let s = +P.btSize || 10;
        const flatFits = 10 * s <= W && 10 * s <= B.h;
        if (kind === 'flats' && !flatFits) s = Math.min(W, B.h) / 10;
        const withFlat = kind === 'flats' || (kind === 'mix' && 10 * s + gap + s <= W);
        const col = P.btCol || '#5dade2', cellO = { c: P.tmLook === 'blank' ? '#9a9a9a' : '#2c3e50', w: 0.15, a: 0.55, abs: true };
        function piece(x, y, c, r) {
          const w = c * s, h = r * s;
          g.rect(x, y, w, h, null, fillOf(P, tint(col, c * r === 1 ? 0.25 : c * r === 10 ? 0.45 : 0.62)));
          if (P.btCells !== false && c * r > 1) {
            const segs = [];
            for (let i = 1; i < c; i++) segs.push([x + i * s, y, x + i * s, y + h]);
            for (let j = 1; j < r; j++) segs.push([x, y + j * s, x + w, y + j * s]);
            g.lines(segs, cellO);
          }
          g.rect(x, y, w, h, cutO(P));
        }
        const rodsDown = (x0, y0) => { for (let x = x0; x + s <= B.x + W + 1e-6; x += s + gap) piece(x, y0, 1, 10); };
        const units = y0 => { for (let y = y0; y + s <= bottom + 1e-6; y += s + gap) for (let x = B.x; x + s <= B.x + W + 1e-6; x += s + gap) piece(x, y, 1, 1); };
        let y = B.y;
        if (kind === 'flats') { for (; y + 10 * s <= bottom + 1e-6; y += 10 * s + gap) for (let x = B.x; x + 10 * s <= B.x + W + 1e-6; x += 10 * s + gap) piece(x, y, 10, 10); }
        else if (kind === 'units') units(y);
        else if (kind === 'rods') {
          for (; y + 10 * s <= bottom + 1e-6; y += 10 * s + gap) rodsDown(B.x, y);
          if (10 * s <= W) for (; y + s <= bottom + 1e-6; y += s + gap) piece(B.x, y, 10, 1); // rods lying down in the space left
        } else {
          if (withFlat) { piece(B.x, y, 10, 10); rodsDown(B.x + 10 * s + gap, y); } else rodsDown(B.x, y);
          units(y + 10 * s + gap);
        }
      }
      defTemplate(425, 'base-ten-blocks', 'Base-ten blocks to cut out (units, rods and flats)', CAT,
        'Paper base-ten blocks for place value, trading and regrouping: units (1), rods (10) and flats (100), with the unit squares marked. 1 cm units are true size, the same as most plastic sets. Print on card stock and keep a set in an envelope for each student.',
        [pSel('btPieces', 'Pieces', 'mix', [['mix', 'A mix: a flat, rods and units'], ['flats', 'Flats (hundreds)'], ['rods', 'Rods (tens)'], ['units', 'Units (ones)']]),
          pSel('btSize', 'Size of a unit', '10', [['10', '1 cm (true size)'], ['15', '1.5 cm'], ['20', '2 cm (large)']]),
          pLook(), pCol('btCol', 'Colour', '#5dade2'), pBool('btCells', 'Show the unit squares on rods and flats', true), pCut(), PRINT_TIPS.param()],
        (g, P, A) => drawBlocks(g, P, A));

      /* ================= 426 pattern blocks ================= */
      const PB = { hex: ['Hexagon', '#f4d03f'], trap: ['Trapezoid', '#e74c3c'], blue: ['Blue rhombus', '#2e86c1'], tan: ['Tan rhombus', '#e3cfa0'], tri: ['Triangle', '#27ae60'], sq: ['Square', '#f39c12'] };
      // one row of a shape: its height, the width of n pieces, and the corners of piece k with the row's top left at (x, y)
      function pbRow(kind, s, joined) {
        const h3 = s * R3 / 2, G = joined ? 0 : 2.5;
        const para4 = (h, o) => ({ h, w: n => n * s + o + (n - 1) * G, pts: (k, x, y) => { const X = x + k * (s + G); return [[X, y + h], [X + s, y + h], [X + s + o, y], [X + o, y]]; } });
        if (kind === 'tri') return joined
          ? { h: h3, w: n => (n + 1) * s / 2, pts: (k, x, y) => { const X = x + k * s / 2; return k % 2 ? [[X, y], [X + s, y], [X + s / 2, y + h3]] : [[X, y + h3], [X + s, y + h3], [X + s / 2, y]]; } }
          : { h: h3, w: n => n * s + (n - 1) * G, pts: (k, x, y) => { const X = x + k * (s + G); return [[X, y + h3], [X + s, y + h3], [X + s / 2, y]]; } };
        if (kind === 'trap') return joined
          ? { h: h3, w: n => n * 1.5 * s + 0.5 * s, pts: (k, x, y) => { const X = x + k * 1.5 * s; return k % 2 ? [[X, y], [X + 2 * s, y], [X + 1.5 * s, y + h3], [X + 0.5 * s, y + h3]] : [[X, y + h3], [X + 2 * s, y + h3], [X + 1.5 * s, y], [X + 0.5 * s, y]]; } }
          : { h: h3, w: n => n * 2 * s + (n - 1) * G, pts: (k, x, y) => { const X = x + k * (2 * s + G); return [[X, y + h3], [X + 2 * s, y + h3], [X + 1.5 * s, y], [X + 0.5 * s, y]]; } };
        if (kind === 'blue') return para4(h3, s / 2);
        if (kind === 'tan') return para4(s / 2, s * R3 / 2);
        if (kind === 'sq') return { h: s, w: n => n * s + (n - 1) * G, pts: (k, x, y) => { const X = x + k * (s + G); return [[X, y], [X + s, y], [X + s, y + s], [X, y + s]]; } };
        const hw = s * R3; // hexagon, pointed at the top: neighbours share an upright side
        return { h: 2 * s, w: n => n * hw + (n - 1) * G, pts: (k, x, y) => { const cx = x + k * (hw + G) + hw / 2, cy = y + s, o = []; for (let i = 0; i < 6; i++) { const a = (-90 + 60 * i) * D2R; o.push([cx + s * Math.cos(a), cy + s * Math.sin(a)]); } return o; } };
      }
      function drawPattern(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'pieces');
        const B = foot(g, P, A, 'Pattern blocks: every side is the same length, except the long side of the trapezoid (two sides). Cut on the lines.');
        const s = +P.pbSide || 25.4, joined = P.pbJoin !== false, bottom = B.y + B.h;
        const order = P.pbShapes === 'mix' ? ['hex', 'tri', 'trap', 'blue', 'sq', 'tri', 'tan', 'trap', 'blue', 'tri', 'sq', 'tan'] : [P.pbShapes];
        let y = B.y, i = 0, miss = 0;
        while (miss < order.length) {
          const kind = order[i % order.length]; i++;
          const R = pbRow(kind, s, joined);
          if (y + R.h > bottom + 1e-6) { miss++; continue; }
          miss = 0;
          let n = 1; while (R.w(n + 1) <= B.w + 1e-6) n++;
          if (R.w(n) > B.w + 1e-6) { miss = order.length; break; }
          for (let k = 0; k < n; k++) g.poly(R.pts(k, B.x, y), cutO(P), true, fillOf(P, PB[kind][1]));
          y += R.h + 3;
        }
      }
      defTemplate(426, 'pattern-blocks', 'Pattern blocks to cut out', CAT,
        'Paper pattern blocks in the usual colours and sizes: hexagons, trapezoids, blue and tan rhombuses, triangles and squares, all with sides of one length (2.54 cm, as in most plastic sets). Pieces in a row share their edges, so one cut separates two pieces. For fractions of a hexagon, symmetry, angles and tiling.',
        [pSel('pbShapes', 'Shapes', 'mix', [['mix', 'A mix of all six'], ['hex', 'Hexagons'], ['trap', 'Trapezoids'], ['blue', 'Blue rhombuses'], ['tan', 'Tan rhombuses'], ['tri', 'Triangles'], ['sq', 'Squares']]),
          pSel('pbSide', 'Side length', '25.4', [['25.4', '2.54 cm (the usual size)'], ['20', '2 cm'], ['30', '3 cm'], ['40', '4 cm']]),
          pLook(), pBool('pbJoin', 'Pieces in a row share edges (fewer cuts)', true), pCut(), PRINT_TIPS.param()],
        (g, P, A) => drawPattern(g, P, A));

      /* ================= 427 algebra tiles ================= */
      const AT = { x2: '#2e86c1', x: '#27ae60', one: '#f1c40f', neg: '#e74c3c' };
      function drawAlgebra(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'pieces');
        const B = foot(g, P, A, 'Algebra tiles: x² (a square x by x), x (a strip x by 1) and 1 (a unit square). Cut on the lines.');
        const big = P.atSize === 'big', u = big ? 18 : 14, X = big ? 64 : 50, gap = 3;
        const label = (x, y, w, h, t) => g.text(t, x + w / 2, y + h / 2 + Math.min(w, h) * 0.13, { size: Math.min(6, Math.min(w, h) * 0.38), bold: true, align: 'center', c: P.tmLook === 'blank' ? '#333333' : '#ffffff', free: true });
        function tile(x, y, w, h, kind, neg) {
          g.rect(x, y, w, h, null, fillOf(P, neg ? AT.neg : AT[kind]));
          g.rect(x, y, w, h, cutO(P));
          if (P.atLabels !== false || (neg && P.tmLook === 'blank')) label(x, y, w, h, (neg ? '−' : '') + (kind === 'x2' ? 'x²' : kind === 'x' ? 'x' : '1'));
        }
        function region(R, neg) {
          let y = R.y; const bottom = R.y + R.h, right = R.x + R.w;
          if (y + X <= bottom + 1e-6) {
            let x = R.x;
            for (let k = 0; k < 2 && x + X <= right + 1e-6; k++, x += X + gap) tile(x, y, X, X, 'x2', neg);
            for (; x + u <= right + 1e-6; x += u + gap) tile(x, y, u, X, 'x', neg);
            y += X + gap;
          }
          if (y + X + u + 2 * gap <= bottom + 1e-6) { for (let x = R.x; x + u <= right + 1e-6; x += u + gap) tile(x, y, u, X, 'x', neg); y += X + gap; }
          for (; y + u <= bottom + 1e-6; y += u + gap) for (let x = R.x; x + u <= right + 1e-6; x += u + gap) tile(x, y, u, u, 'one', neg);
        }
        if (P.atSet === 'pos') region(B, false);
        else if (P.atSet === 'neg') region(B, true);
        else { const h = (B.h - 4) / 2; region({ x: B.x, y: B.y, w: B.w, h }, false); g.line(B.x, B.y + h + 2, B.x + B.w, B.y + h + 2, { c: '#bbbbbb', w: 0.2, dash: [0.6, 1.2], abs: true }); region({ x: B.x, y: B.y + h + 4, w: B.w, h }, true); }
      }
      defTemplate(427, 'algebra-tiles', 'Algebra tiles to cut out (positive and negative)', CAT,
        'Paper algebra tiles for modelling expressions, equations and factoring: x² squares, x strips and unit squares, positive in blue, green and yellow and negative in red (or black and white with the signs printed). The x length is not a whole number of units, as in plastic sets, so students cannot measure x with the units.',
        [pSel('atSet', 'Tiles', 'mix', [['mix', 'Positive and negative on one page'], ['pos', 'Positive only'], ['neg', 'Negative only']]),
          pSel('atSize', 'Size', 'std', [['std', 'Standard (unit 1.4 cm)'], ['big', 'Large (unit 1.8 cm)']]),
          pLook(), pBool('atLabels', 'Write x², x and 1 on the tiles', true), pCut(), PRINT_TIPS.param()],
        (g, P, A) => drawAlgebra(g, P, A));

      /* ================= 428 spinners ================= */
      const SPC = [['Red', '#e74c3c'], ['Blue', '#3498db'], ['Yellow', '#f4d03f'], ['Green', '#2ecc71'], ['Purple', '#9b59b6'], ['Orange', '#e67e22'],
        ['Teal', '#1abc9c'], ['Pink', '#f78fb3'], ['Grey', '#aab7b8'], ['Brown', '#a0785a'], ['Navy', '#34495e'], ['Lime', '#c0ca33']];
      function drawSpinners(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'spinner');
        const B = foot(g, P, A, 'Hold a pencil point on the centre dot with a paper clip round it, then flick the clip.');
        const n = Math.max(2, Math.min(12, P.spN | 0)), [cols, rows] = GRID[P.spPer] || [1, 1];
        const sizes = P.spKind === 'half' && n > 2 ? [180].concat(Array(n - 1).fill(180 / (n - 1))) : Array(n).fill(360 / n);
        cells(B, cols, rows, 4, (x, y, w, h) => {
          const r = Math.min(w, h) / 2 - 3, cx = x + w / 2, cy = y + h / 2, fs = Math.min(7, Math.max(2.4, r * (n > 8 ? 0.11 : 0.15)));
          let a = 90;
          sizes.forEach((d, i) => {
            const pts = [[cx, cy]].concat(arc(cx, cy, r, a, a - d, Math.max(4, Math.ceil(d / 4))));
            const col = P.spLabel === 'colours' || P.tmLook !== 'blank' ? SPC[i % 12][1] : '#ffffff';
            g.poly(pts, { c: '#333333', w: 0.3, abs: true }, true, P.tmLook === 'blank' ? '#ffffff' : tint(col, P.spLabel === 'colours' ? 0.05 : 0.55));
            const m = (a - d / 2) * D2R, lx = cx + r * 0.64 * Math.cos(m), ly = cy - r * 0.64 * Math.sin(m) + fs * 0.35;
            if (P.spLabel === 'numbers') g.text(String(i + 1), lx, ly, { size: fs, bold: true, align: 'center', c: '#222222', free: true });
            else if (P.spLabel === 'letters') g.text(String.fromCharCode(65 + i), lx, ly, { size: fs, bold: true, align: 'center', c: '#222222', free: true });
            else if (P.spLabel === 'colours') fit(g, SPC[i % 12][0], lx, ly, Math.max(8, r * d * D2R * 0.5), { size: fs * 0.7, bold: true, align: 'center', c: '#222222' });
            a -= d;
          });
          g.circle(cx, cy, r, cutO(P));
          g.circle(cx, cy, 1.3, null, '#000000');
        });
      }
      defTemplate(428, 'spinners', 'Spinners (equal or unequal parts)', CAT,
        'Spinners for games and probability: 2 to 12 equal parts, or one half and the rest shared equally, numbered, lettered, coloured with the colour names, or blank. Spin with a paper clip and a pencil, no brad needed.',
        [pInt('spN', 'Parts', 4, 2, 12), pSel('spKind', 'Parts are', 'equal', [['equal', 'All equal'], ['half', 'One half, the rest equal (for probability)']]),
          pSel('spLabel', 'Labels', 'numbers', [['numbers', 'Numbers'], ['letters', 'Letters'], ['colours', 'Colours, with their names'], ['blank', 'Blank, to fill in']]),
          pSel('spPer', 'Spinners per page', '4', [['1', '1'], ['2', '2'], ['4', '4'], ['6', '6']]), pLook(), pCut(), PRINT_TIPS.param()],
        (g, P, A) => drawSpinners(g, P, A));

      /* ================= 429 geoboard dot paper ================= */
      function drawGeoboard(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'mat');
        const top = head(g, P, A, 'Geoboard dot paper', null, P.gbName !== false);
        const B = { x: A.x, y: top, w: A.w, h: A.y + A.h - top }, [cols, rows] = GRID[P.gbPer] || [2, 2], under = P.gbUnder === 'none' ? 0 : 9;
        cells(B, cols, rows, 5, (x, y, w, h) => {
          const side = Math.min(w - 2, h - under - 2), bx = x + (w - side) / 2, by = y + (h - under - side) / 2, m = side * 0.08;
          g.rect(bx, by, side, side, { c: '#b9a27a', w: 0.35, abs: true }, '#fbf6ec');
          const pts = [], segs = [];
          if (P.gbKind === 'circle') {
            const cx = bx + side / 2, cy = by + side / 2, rr = side / 2 - m;
            for (let k = 0; k < 12; k++) { const a = k * 30 * D2R; pts.push([cx + rr * Math.cos(a), cy - rr * Math.sin(a)]); }
            pts.push([cx, cy]);
            if (P.gbLines) g.circle(cx, cy, rr, { c: '#cccccc', w: 0.15, abs: true });
          } else if (P.gbKind === 'iso') {
            const d = (side - 2 * m) / 6, dy = d * R3 / 2, nr = Math.floor((side - 2 * m) / dy + 1e-6) + 1;
            for (let r = 0; r < nr; r++) { const off = r % 2 ? d / 2 : 0; for (let c = 0; c * d + off <= side - 2 * m + 1e-6; c++) pts.push([bx + m + off + c * d, by + m + r * dy]); }
          } else {
            const n = P.gbKind === 'sq11' ? 11 : 5, d = (side - 2 * m) / (n - 1);
            for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) pts.push([bx + m + c * d, by + m + r * d]);
            if (P.gbLines) for (let k = 0; k < n; k++) segs.push([bx + m + k * d, by + m, bx + m + k * d, by + side - m], [bx + m, by + m + k * d, bx + side - m, by + m + k * d]);
          }
          if (segs.length) g.lines(segs, { c: '#d5d5d5', w: 0.15, abs: true });
          g.dots(pts, P.gbKind === 'sq11' ? Math.min(0.8, side / 150) : Math.min(1.3, side / 80), '#333333');
          if (under) {
            const ly = by + side + 6.5, lw = side;
            if (P.gbUnder === 'name') { g.text('Shape:', bx, ly, { size: 2.9, c: P.textCol }); g.line(bx + 13, ly + 0.5, bx + lw, ly + 0.5, { c: '#888888', w: 0.2 }); }
            else { const half = lw / 2; g.text('Area:', bx, ly, { size: 2.9, c: P.textCol }); g.line(bx + 11, ly + 0.5, bx + half - 3, ly + 0.5, { c: '#888888', w: 0.2 }); g.text('Perimeter:', bx + half, ly, { size: 2.9, c: P.textCol }); g.line(bx + half + 18, ly + 0.5, bx + lw, ly + 0.5, { c: '#888888', w: 0.2 }); }
          }
        });
      }
      defTemplate(429, 'geoboard-dots', 'Geoboard dot paper', CAT,
        'Geoboard recording paper for when there are no geoboards or elastic bands: 5 by 5 or 11 by 11 square boards, an isometric (triangle) board, or a circle of 12 pegs with a centre peg. Students join the dots to make shapes, then find the area and perimeter.',
        [pSel('gbKind', 'Kind of geoboard', 'sq5', [['sq5', 'Square, 5 by 5 pegs'], ['sq11', 'Square, 11 by 11 pegs'], ['iso', 'Isometric (triangles)'], ['circle', 'Circle of 12 pegs and a centre']]),
          pSel('gbPer', 'Boards per page', '4', [['1', '1'], ['2', '2'], ['4', '4'], ['6', '6'], ['9', '9']]),
          pSel('gbUnder', 'Under each board', 'area', [['none', 'Nothing'], ['name', 'A line to name the shape'], ['area', 'Lines for area and perimeter']]),
          pBool('gbLines', 'Faint lines between the pegs', false), pBool('gbName', 'Name and date line', true), PRINT_TIPS.param()],
        (g, P, A) => drawGeoboard(g, P, A));

      /* ================= 430 a clock to make ================= */
      function hand(g, P, x, y, L, w, col, word) { // lying along x, its pivot hole at (x, y), pointing right
        const t = w * 1.6, ah = w * 1.5, o = [[x - t, y - w / 2], [x + L - ah, y - w / 2], [x + L - ah, y - w * 0.85], [x + L, y], [x + L - ah, y + w * 0.85], [x + L - ah, y + w / 2], [x - t, y + w / 2]];
        g.poly(o, cutO(P), true, P.ckColour === false ? '#ffffff' : col);
        g.circle(x, y, 1.1, { c: '#333333', w: 0.25, abs: true }, '#ffffff');
        fit(g, word, x + 3.5, y + Math.min(1.2, w * 0.28), L - ah - 5, { size: Math.min(3.2, w * 0.72), bold: true, c: P.ckColour === false ? '#333333' : '#ffffff' });
      }
      function drawClock(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'clock');
        const two = P.ckPer === '2', e = P.ckMin !== false ? 9 : 3, cw = two ? A.w / 2 : A.w;
        const r = Math.max(20, Math.min(cw / 2 - e - 2, (A.h - 24 - 2 * e) / 2.24));
        const col = P.ckCol || '#2e86c1';
        for (let k = 0; k < (two ? 2 : 1); k++) {
          const cx = A.x + cw * k + cw / 2, cy = A.y + e + r + 1, R = r + e;
          g.circle(cx, cy, R, cutO(P), '#ffffff');
          if (P.ckWords) {
            g.poly([[cx, cy]].concat(arc(cx, cy, r * 0.97, 90, -90, 30)), null, true, tint(col, 0.88));
            g.poly([[cx, cy]].concat(arc(cx, cy, r * 0.97, 90, 270, 30)), null, true, tint('#e67e22', 0.88));
          }
          g.circle(cx, cy, r, { c: '#222222', w: 0.6, abs: true });
          const segs = [];
          for (let i = 0; i < 60; i++) { const a = (90 - i * 6) * D2R, l = i % 5 ? r * 0.04 : r * 0.085; segs.push([cx + r * Math.cos(a), cy - r * Math.sin(a), cx + (r - l) * Math.cos(a), cy - (r - l) * Math.sin(a)]); }
          g.lines(segs, { c: '#222222', w: 0.25, abs: true });
          const hs = r * 0.15;
          for (let h = 1; h <= 12; h++) {
            const a = (90 - h * 30) * D2R;
            g.text(String(h), cx + r * 0.76 * Math.cos(a), cy - r * 0.76 * Math.sin(a) + hs * 0.36, { size: hs, bold: true, align: 'center', c: '#222222', free: true });
            if (P.ck24) g.text(String(h + 12), cx + r * 0.58 * Math.cos(a), cy - r * 0.58 * Math.sin(a) + hs * 0.2, { size: hs * 0.5, align: 'center', c: '#c0392b', free: true });
            if (P.ckMin !== false) g.text(String(h === 12 ? 0 : h * 5), cx + (r + e * 0.52) * Math.cos(a), cy - (r + e * 0.52) * Math.sin(a) + 1.1, { size: Math.min(3.4, e * 0.38), bold: true, align: 'center', c: col, free: true });
          }
          if (P.ckWords) {
            const wr = r * 0.3, ww = r * 0.42, ws = Math.max(2.2, Math.min(3.6, r * 0.06));
            [["o'clock", 0, -1], ['quarter past', 1, 0], ['half past', 0, 1], ['quarter to', -1, 0]].forEach(([t, dx, dy]) => fit(g, t, cx + dx * wr, cy + dy * wr + 1, ww, { size: ws, bold: true, align: 'center', c: '#333333' }));
            fit(g, 'past', cx + r * 0.2, cy - r * 0.2, r * 0.25, { size: ws * 0.85, italic: true, align: 'center', c: col });
            fit(g, 'to', cx - r * 0.2, cy - r * 0.2, r * 0.25, { size: ws * 0.85, italic: true, align: 'center', c: '#c0631a' });
          }
          g.circle(cx, cy, 1.4, { c: '#222222', w: 0.3, abs: true }, '#ffffff');
          g.lines([[cx - 0.9, cy, cx + 0.9, cy], [cx, cy - 0.9, cx, cy + 0.9]], { c: '#222222', w: 0.2, abs: true });
          // the hands, under the face
          const wm = Math.max(3.2, r * 0.045), wh = Math.max(4, r * 0.06), Lm = r * 0.86, Lh = r * 0.56;
          const y1 = cy + R + 4 + wh, x1 = cx - (Lm + Lh + 10) / 2 + wh * 1.6;
          hand(g, P, x1, y1, Lh, wh, '#c0392b', 'hour');
          hand(g, P, x1 + Lh + wm * 1.6 + 6, y1, Lm, wm, '#1f618d', 'minute');
        }
      }
      defTemplate(430, 'clock-to-make', 'A clock to make, with hands that turn', CAT,
        'A clock face with an hour hand and a minute hand to cut out and join with a paper fastener (brad), for telling time and elapsed time. Choose minute numbers round the outside, 24-hour times inside, and the words o\'clock, quarter past, half past and quarter to.',
        [pSel('ckPer', 'Clocks per page', '1', [['1', '1 (large)'], ['2', '2']]), pBool('ckMin', 'Minute numbers round the outside (0, 5, 10 …)', true),
          pBool('ck24', '24-hour numbers inside (13 to 24)', false), pBool('ckWords', 'Past and to: o\'clock, quarter past, half past, quarter to', false),
          pBool('ckColour', 'Colour', true), pCol('ckCol', 'Minute colour', '#2e86c1'), pCut(), PRINT_TIPS.param()],
        (g, P, A) => drawClock(g, P, A));

      /* ================= 431 angle and area benchmark cards ================= */
      const ANG = [[30, 'acute angle', 'a third of a right angle'], [45, 'acute angle', 'half a right angle'], [60, 'acute angle', 'two thirds of a right angle'],
        [90, 'right angle', 'a square corner'], [120, 'obtuse angle', 'a right angle and a third'], [135, 'obtuse angle', 'a right angle and a half'],
        [180, 'straight angle', 'two right angles: a straight line'], [360, 'full turn', 'four right angles']];
      function drawAngle(g, P, vx, vy, deg, L, rot, col, label) {
        const a0 = rot, a1 = rot + deg, P1 = [vx + L * Math.cos(a0 * D2R), vy - L * Math.sin(a0 * D2R)], P2 = [vx + L * Math.cos(a1 * D2R), vy - L * Math.sin(a1 * D2R)];
        const arm = { c: '#222222', w: 0.6, cap: 'round', abs: true };
        g.line(vx, vy, P1[0], P1[1], arm); if (deg < 360) g.line(vx, vy, P2[0], P2[1], arm);
        const ra = L * (deg > 180 ? 0.5 : 0.3);
        if (deg === 90) { const q = ra * 0.6, u = [Math.cos(a0 * D2R), -Math.sin(a0 * D2R)], v = [Math.cos(a1 * D2R), -Math.sin(a1 * D2R)]; g.poly([[vx + u[0] * q, vy + u[1] * q], [vx + (u[0] + v[0]) * q, vy + (u[1] + v[1]) * q], [vx + v[0] * q, vy + v[1] * q]], { c: col, w: 0.45, abs: true }, false); }
        else { g.poly(arc(vx, vy, ra, a0, a1 - (deg === 360 ? 8 : 0), 40), { c: col, w: 0.45, abs: true }, false); if (deg === 360) arrowHead(g, vx + ra * Math.cos((a1 - 8) * D2R), vy - ra * Math.sin((a1 - 8) * D2R), a1 - 8 + 90, 1.8, col); }
        g.dots([[vx, vy]], 0.7, '#222222');
        if (label != null) { const m = (a0 + Math.min(deg, 300) / 2) * D2R, lr = ra + (deg === 90 ? 3 : deg <= 60 ? 7 : 4.5); g.text(label, vx + lr * Math.cos(m), vy - lr * Math.sin(m) + 1.2, { size: 3.4, bold: true, align: 'center', c: col, free: true }); }
      }
      function drawBench(g, P, A, local, info) {
        const kind = P.aaKind, page = (info && info.pageIdx) || 0;
        A = PRINT_TIPS.reserve(g, P, A, kind === 'areas' ? 'measure' : 'cards');
        const col = P.aaColour === false ? '#333333' : '#1f618d';
        if (kind === 'areas') {
          const B0 = checkLine(g, P, A), top = head(g, P, B0, 'Benchmark areas', 'True size. Each small square is 1 cm by 1 cm: 1 square centimetre (1 cm²).', false);
          const items = [[10, 10, '100 cm² = 1 dm²'], [5, 10, '50 cm²'], [5, 5, '25 cm²'], [2, 5, '10 cm²'], [2, 2, '4 cm²'], [1, 1, '1 cm²']];
          const place = (x, y, c, r, lab) => {
            const w = c * 10, h = r * 10, segs = [];
            g.rect(x, y, w, h, null, P.aaColour === false ? '#ffffff' : '#eaf2f8');
            for (let i = 1; i < c; i++) segs.push([x + i * 10, y, x + i * 10, y + h]); for (let j = 1; j < r; j++) segs.push([x, y + j * 10, x + w, y + j * 10]);
            g.lines(segs, { c: '#9ab', w: 0.15, abs: true }); g.rect(x, y, w, h, cutO(P));
            g.text(lab, x, y + h + 4.2, { size: 3.1, bold: true, c: col, free: true });
            g.text(c + ' cm × ' + r + ' cm', x, y + h + 8, { size: 2.6, c: '#555555', free: true });
          };
          let x = B0.x, y = top + 2;
          place(x, y, 10, 10, items[0][2]); x += 100 + 8; if (x + 50 <= B0.x + B0.w) place(x, y, 5, 10, items[1][2]);
          y += 100 + 13; x = B0.x;
          [items[2], items[3], items[4], items[5]].forEach(([c, r, lab]) => { place(x, y, c, r, lab); x += Math.max(c * 10, 26) + 8; });
          y += 50 + 14;
          if (y + 40 < B0.y + B0.h) {
            g.text('Find something with an area of about …', B0.x, y, { size: 3.4, bold: true, c: P.textCol }); y += 4;
            const rowH = Math.min(11, (B0.y + B0.h - y) / 4);
            ['1 cm²', '10 cm²', '100 cm²', '1 m²'].forEach((t, i) => { const yy = y + (i + 1) * rowH; g.text(t, B0.x, yy - 1, { size: 3.2, bold: true, c: col, free: true }); g.line(B0.x + 20, yy, B0.x + B0.w, yy, { c: '#999999', w: 0.2 }); });
          }
          return;
        }
        const top = head(g, P, A, kind === 'estimate' ? (page ? 'Angle estimates: answers' : 'Estimate the angle') : 'Benchmark angles', kind === 'estimate' ? 'Estimate first, then measure with a protractor.' : null, kind === 'estimate' && !page);
        const B = { x: A.x, y: top, w: A.w, h: A.y + A.h - top }, rng = makeRng((P.seed | 0) * 131 + 7);
        const est = kind === 'estimate' ? Array.from({ length: 6 }, () => ({ d: 10 + Math.floor(rng() * 161), rot: Math.floor(rng() * 360) })) : null;
        cells(B, 2, est ? 3 : 4, 3, (x, y, w, h, i) => {
          g.rect(x, y, w, h, cutO(P), '#ffffff');
          if (est) {
            const L = Math.min(w * 0.42, h * 0.38), { d, rot } = est[i]; // long arms, so a protractor reaches
            g.text(String(i + 1), x + 3, y + 5, { size: 3.2, bold: true, c: '#888888', free: true });
            drawAngle(g, P, x + w / 2, y + h * 0.46, d, L, rot - d / 2, col, page ? d + '°' : null);
            if (!page) { const ly = y + h - 4; g.text('Estimate:', x + 3, ly, { size: 2.8, c: P.textCol }); g.line(x + 20, ly + 0.4, x + w / 2 - 3, ly + 0.4, { c: '#888888', w: 0.2 }); g.text('Measured:', x + w / 2, ly, { size: 2.8, c: P.textCol }); g.line(x + w / 2 + 18, ly + 0.4, x + w - 3, ly + 0.4, { c: '#888888', w: 0.2 }); }
            return;
          }
          const [d, name, hint] = ANG[i], L = Math.min(w * (d >= 180 ? 0.4 : 0.5), h * 0.48);
          fit(g, name, x + w / 2, y + 6, w - 6, { size: 3.6, bold: true, align: 'center', c: P.textCol });
          const vx = d >= 180 ? x + w / 2 : x + w * 0.32, vy = d === 360 ? y + h * 0.55 : y + h * 0.72;
          drawAngle(g, P, vx, vy, d, d === 360 ? Math.min(L, h * 0.3) : L, 0, col, d + '°');
          fit(g, hint, x + w / 2, y + h - 3, w - 6, { size: 2.8, italic: true, align: 'center', c: '#555555' });
        });
      }
      defTemplate(431, 'benchmark-cards', 'Benchmark angles and areas, and angle estimation cards', CAT,
        'Cards for estimating: benchmark angles (30°, 45°, 60°, 90°, 120°, 135°, 180° and a full turn) with what each is compared with a right angle; true-size benchmark areas from 1 cm² to 100 cm² on a centimetre grid; or six angles to estimate and then measure, with an answer page.',
        [pSel('aaKind', 'Cards', 'angles', [['angles', 'Benchmark angles'], ['areas', 'Benchmark areas (true size)'], ['estimate', 'Angles to estimate and measure']]),
          pBool('aaColour', 'Colour', true), pBool('key', 'Add an answer-key page (estimation cards)', true), pInt('seed', 'Shuffle number (new angles)', 1, 1, 9999), pCut(), PRINT_TIPS.param()],
        (g, P, A, local, info) => drawBench(g, P, A, local, info),
        { pages: P => (P.aaKind === 'estimate' && P.key ? 2 : 1) });

      /* ================= 437 protractors ================= */
      // Dave, 17 December 2026: versions marked every 1, 5, 10, 15, 30 and 45 degrees, half and full circles, and
      // guidelines that run in to the centre point; advice to print them on transparency film.
      function drawProtractors(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'protractor');
        const B0 = checkLine(g, P, A);
        const step = +P.prStep || 1, full = P.prKind === '360', R = +P.prR || 70, film = !!P.prFilm, dbl = P.prScale === 'double';
        const top = head(g, P, B0, full ? 'Full-circle protractors' : 'Protractors',
          I18N.T('Marked every {1}°. Put the centre point on the vertex and the 0 line on one arm of the angle.', step), false);
        const base = full ? 0 : 8, iw = 2 * R + 6, ih = full ? 2 * R + 6 : R + base + 6;
        const B = { x: B0.x, y: top + 1, w: B0.w, h: B0.y + B0.h - top - 1 };
        const cols = Math.max(1, Math.floor((B.w + 4) / (iw + 4))), rows = Math.max(1, Math.floor((B.h + 4) / (ih + 4)));
        const gx = (B.w - cols * iw) / Math.max(1, cols), gy = (B.h - rows * ih) / Math.max(1, rows);
        const ink = '#1b2631', red = film ? '#1b2631' : '#c0392b';
        const lab = R >= 70 ? 2.8 : 2.4, tickL = a => (a % 10 === 0 ? R * 0.11 : a % 5 === 0 ? R * 0.075 : R * 0.045);
        const labEvery = step >= 10 ? step : 10, guideEvery = step < 10 ? 10 : step; // numbers and guidelines every 10° on the fine scales
        for (let rr = 0; rr < rows; rr++) for (let cc = 0; cc < cols; cc++) {
          const cx = B.x + gx / 2 + cc * (iw + gx) + iw / 2, cy = B.y + gy / 2 + rr * (ih + gy) + 3 + R;
          const span = full ? 360 : 180;
          // the outline to cut: the outer arc and, for a half circle, a straight base below the centre
          const outline = full ? arc(cx, cy, R, 0, 360, 120) : arc(cx, cy, R, 0, 180, 60).concat([[cx - R, cy + base], [cx + R, cy + base]]);
          g.poly(outline, { c: film ? '#000000' : '#5d6d7e', w: 0.3, dash: P.tmCut === 'dashed' ? [1.6, 1.1] : null, abs: true }, true, film ? null : '#eef4f8');
          const inner = R - (dbl ? R * 0.3 : R * 0.2);
          // guidelines from the centre point (its ring) out to the marks
          const gl = [];
          for (let a = 0; a < span + 1e-6; a += guideEvery) { if (full && a >= 360) break; gl.push([cx + 1.25 * Math.cos(a * D2R), cy - 1.25 * Math.sin(a * D2R), cx + inner * Math.cos(a * D2R), cy - inner * Math.sin(a * D2R)]); }
          g.lines(gl, { c: film ? '#555555' : '#7f9fb5', w: 0.12, abs: true });
          // ticks
          const tk = [];
          for (let a = 0; a <= span; a += step) { if (full && a >= 360) break; const l = step >= 10 ? R * 0.1 : tickL(a); tk.push([cx + R * Math.cos(a * D2R), cy - R * Math.sin(a * D2R), cx + (R - l) * Math.cos(a * D2R), cy - (R - l) * Math.sin(a * D2R)]); }
          g.lines(tk, { c: ink, w: 0.2, abs: true });
          // numbers: the outer scale counts anticlockwise from the right; the inner scale (double) counts from the left
          // the end numbers sit just above the 0 line
          const num = (a, v, rad, c) => { const sh = lab * 0.95 / rad / D2R; if (a === 0) a += sh; else if (!full && a === 180) a -= sh; const x = cx + rad * Math.cos(a * D2R), y = cy - rad * Math.sin(a * D2R); g.text(String(v), x, y, { size: lab, bold: true, align: 'center', base: 'middle', rot: 90 - a, c, free: true }); };
          for (let a = 0; a <= span; a += labEvery) {
            if (full && a >= 360) break;
            const outerV = P.prScale === 'left' ? (full ? (360 - a) % 360 : 180 - a) : a;
            num(a, outerV, R - R * 0.11 - lab * 0.85, ink);
            if (dbl) num(a, full ? (360 - a) % 360 : 180 - a, R - R * 0.11 - lab * 2.3, red);
          }
          // the 0 line and the centre point
          if (!full) g.line(cx - R, cy, cx + R, cy, { c: ink, w: 0.3, abs: true });
          else g.line(cx, cy, cx + R, cy, { c: ink, w: 0.3, abs: true });
          g.circle(cx, cy, 1.2, { c: ink, w: 0.25, abs: true }, film ? null : '#ffffff');
          g.lines([[cx - 2.4, cy, cx + 2.4, cy], [cx, cy - 2.4, cx, cy + 2.4]], { c: ink, w: 0.2, abs: true });
        }
      }
      defTemplate(437, 'protractors', 'Protractors to print (half and full circle, on film or card)', CAT,
        'True-size protractors marked every 1°, 5°, 10°, 15°, 30° or 45°, as half circles (0° to 180°) or full circles (0° to 360°), with guidelines running in to the centre point. One scale or two (one from each side). Best printed on transparency film, so the angle shows through; on card, cut along the edge and the base.',
        [pSel('prKind', 'Shape', '180', [['180', 'Half circle (0° to 180°)'], ['360', 'Full circle (0° to 360°)']]),
          pSel('prStep', 'Marked every', '1', [['1', '1°'], ['5', '5°'], ['10', '10°'], ['15', '15°'], ['30', '30°'], ['45', '45°']]),
          pSel('prScale', 'Scales', 'double', [['double', 'Two scales, one from each side'], ['right', 'One scale, 0 on the right'], ['left', 'One scale, 0 on the left']]),
          pSel('prR', 'Size', '70', [['50', 'Small (10 cm across)'], ['70', 'Medium (14 cm across)'], ['90', 'Large (18 cm across)']]),
          pBool('prFilm', 'For transparency film (black lines, no fill)', false), pCut(), PRINT_TIPS.param()],
        (g, P, A) => drawProtractors(g, P, A));

      return { CAT, pCut, pLook, cutO, fillOf, foot, checkLine, cells, GRID, arc, arrowHead };
    })();

    /* Teaching batch M, part 2: tape diagrams, factors and primes, hundred grids, statistics graphs, scale bars (432–436) */
    (() => {
      const { CAT, cells, GRID, cutO, pCut } = TEACHM;
      const M = METRIC, fit = M.fit, fitFree = M.fitFree, para = M.para, head = M.head, tint = M.tint, num = M.num, tw = M.tw, NB = M.NB;
      const LINE = { c: '#9a9a9a', w: 0.2 }, RED = '#c0392b';
      const wline = (g, x1, y, x2) => g.line(x1, y, x2, y, LINE);
      const pct = k => k + (M.lang() === 'en' ? '' : NB) + '%';
      const pageOf = info => (info && info.pageIdx) || 0;
      const keyPages = P => (P.key ? 2 : 1);
      function label(g, P, s, x, y, w) { // "Answer:" and a line to write on; returns where the line starts
        const sz = 3; g.text(s, x, y, { size: sz, c: P.textCol }); const x1 = x + g.textWidth(s, sz) + 2; wline(g, x1, y + 0.6, x + w); return x1;
      }
      // a bracket over (or under) x1..x2 at y, with a label in the middle
      function bracket(g, x1, x2, y, s, under, c) {
        const d = under ? -1.6 : 1.6, o = { c: '#555555', w: 0.3 };
        g.lines([[x1, y, x2, y], [x1, y, x1, y + d], [x2, y, x2, y + d]], o);
        const lw = tw(s, 3.4) + 3, mx = (x1 + x2) / 2;
        g.fillRect(mx - lw / 2, y - 2.2, lw, 4.4, '#ffffff', 1);
        g.text(s, mx, y + 1.2, { size: 3.4, bold: true, align: 'center', c: c || '#222222', free: true });
      }
      function box(g, x, y, w, h, s, fill, c) {
        g.rect(x, y, w, h, { c: '#333333', w: 0.35 }, fill || '#ffffff');
        if (s != null && s !== '') g.text(String(s), x + w / 2, y + h / 2 + 1.25, { size: Math.min(3.6, h * 0.42), bold: true, align: 'center', c: c || '#222222', free: true });
      }

      /* ================= 432 tape diagrams ================= */
      const TD_TITLE = { blank: 'Tape diagrams', partwhole: 'Tape diagrams: parts and whole', equal: 'Tape diagrams: equal parts', compare: 'Tape diagrams: compare two amounts', fraction: 'Tape diagrams: a fraction of an amount' };
      const TD_SUB = { blank: 'Read the problem. Draw a tape, label what you know, and put ? on what you need to find.', partwhole: 'Find the number that goes where the ? is. Write a number sentence.',
        equal: 'Each tape is cut into equal parts. Find the number that goes where the ? is.', compare: 'Find how many more B is than A.', fraction: 'The shaded parts are the fraction. Find how much they are worth.' };
      function tapeProblems(P) {
        const rng = makeRng((P.seed | 0) * 97 + 13), ri = (a, b) => a + Math.floor(rng() * (b - a + 1)), n = +P.tdN || 6, out = [];
        for (let i = 0; i < n; i++) {
          if (P.tdKind === 'partwhole') { const T = ri(20, 100), a = ri(5, T - 5); out.push({ T, a, b: T - a, hide: rng() < 0.5 ? 'whole' : 'part' }); }
          else if (P.tdKind === 'equal') { const k = ri(2, 8), p = ri(2, 12); out.push({ k, p, hide: rng() < 0.5 ? 'whole' : 'part' }); }
          else if (P.tdKind === 'compare') out.push({ a: ri(10, 60), d: ri(3, 30) });
          else if (P.tdKind === 'fraction') { const nd = [2, 3, 4, 5, 6, 8, 10][ri(0, 6)]; let m = ri(1, nd - 1); while (gcd(m, nd) > 1) m = ri(1, nd - 1); out.push({ nd, m, u: ri(2, 12) }); } // fractions in lowest terms
          else out.push({});
        }
        return out;
      }
      function drawTape(g, P, A, local, info) {
        const page = pageOf(info), kind = P.tdKind, probs = tapeProblems(P);
        const top = head(g, P, A, page ? 'Tape diagrams: answers' : TD_TITLE[kind], page ? null : TD_SUB[kind], !page);
        const B = { x: A.x, y: top + 1, w: A.w, h: A.y + A.h - top - 1 };
        cells(B, 1, probs.length, 3, (x, y, w, h, i) => {
          const pr = probs[i], ans = v => (page ? String(v) : '?'), ac = page ? RED : '#222222';
          g.rect(x, y, w, h, { c: '#cccccc', w: 0.25 });
          g.text(String(i + 1), x + 2.5, y + 5.5, { size: 3.4, bold: true, c: '#888888', free: true });
          const dx = x + 10, W = w * 0.66, th = Math.min(9, h * 0.24), ty = y + h / 2 - th / 2 + 1, ax = dx + W + 8, aw = x + w - 3 - ax;
          if (kind === 'blank') {
            let ly = y + 7;
            g.text('Problem:', dx, ly, { size: 3, bold: true, c: P.textCol }); wline(g, dx + 18, ly + 0.6, x + w - 3); ly += 7; wline(g, dx, ly + 0.6, x + w - 3); ly += 7;
            g.rect(dx, ly - 2, w - 13, Math.max(8, h - (ly - y) - 9), { c: '#dddddd', w: 0.25, dash: [1, 1] });
            const by = y + h - 3.5; label(g, P, 'Number sentence:', dx, by, w * 0.55); label(g, P, 'Answer:', dx + w * 0.6, by, w * 0.4 - 13);
            return;
          }
          let answer;
          if (kind === 'partwhole') {
            const wa = W * pr.a / pr.T; answer = pr.hide === 'whole' ? pr.T : pr.b;
            box(g, dx, ty, wa, th, pr.a, tint('#5dade2', 0.6)); box(g, dx + wa, ty, W - wa, th, pr.hide === 'part' ? ans(pr.b) : pr.b, tint('#f5b041', 0.6), pr.hide === 'part' ? ac : null);
            bracket(g, dx, dx + W, ty - 3.5, pr.hide === 'whole' ? ans(pr.T) : String(pr.T), false, pr.hide === 'whole' ? ac : null);
          } else if (kind === 'equal') {
            const pw = W / pr.k; answer = pr.hide === 'whole' ? pr.k * pr.p : pr.p;
            for (let k = 0; k < pr.k; k++) box(g, dx + k * pw, ty, pw, th, pr.hide === 'part' ? (k === 0 ? ans(pr.p) : '') : pr.p, tint('#58d68d', 0.6), pr.hide === 'part' ? ac : null);
            bracket(g, dx, dx + W, ty - 3.5, pr.hide === 'whole' ? ans(pr.k * pr.p) : String(pr.k * pr.p), false, pr.hide === 'whole' ? ac : null);
          } else if (kind === 'compare') {
            const big = pr.a + pr.d, wa = W * pr.a / big, h2 = Math.min(th, h * 0.2), y1 = y + h * 0.22, y2 = y1 + h2 + 2.5; answer = pr.d;
            g.text('A', dx - 4, y1 + h2 / 2 + 1.2, { size: 3.4, bold: true, c: '#555555', free: true }); g.text('B', dx - 4, y2 + h2 / 2 + 1.2, { size: 3.4, bold: true, c: '#555555', free: true });
            box(g, dx, y1, wa, h2, pr.a, tint('#5dade2', 0.6));
            box(g, dx, y2, wa, h2, '', tint('#af7ac5', 0.6)); box(g, dx + wa, y2, W - wa, h2, ans(pr.d), tint('#af7ac5', 0.35), ac);
            g.line(dx + wa, y1, dx + wa, y2 + h2, { c: '#888888', w: 0.25, dash: [0.8, 0.8] });
            bracket(g, dx, dx + W, y2 + h2 + 3.5, String(big), true);
          } else {
            const pw = W / pr.nd; answer = pr.m * pr.u;
            for (let k = 0; k < pr.nd; k++) box(g, dx + k * pw, ty, pw, th, '', k < pr.m ? tint('#ec7063', 0.45) : '#ffffff');
            bracket(g, dx, dx + W, ty - 3.5, String(pr.nd * pr.u));
            bracket(g, dx, dx + pr.m * pw, ty + th + 3.5, ans(pr.m * pr.u), true, ac);
            fitFree(g, pr.m + '/' + pr.nd + ' × ' + pr.nd * pr.u + ' = ?', ax, y + 7, aw, { size: 3.4, bold: true, c: '#333333' });
          }
          label(g, P, 'Number sentence:', dx, y + h - 5, W);
          const x1 = label(g, P, 'Answer:', ax, y + h - 5, aw);
          if (page) g.text(String(answer), x1 + 2, y + h - 5.4, { size: 3.6, bold: true, c: RED, free: true });
        });
      }
      defTemplate(432, 'tape-diagrams', 'Tape diagrams (bar models)', CAT,
        'Tape diagrams, or bar models, for word problems: blank frames to draw your own, parts and a whole, equal parts (multiplication and division), comparing two amounts, and a fraction of an amount. New numbers with the shuffle number, and an answer page.',
        [pSel('tdKind', 'Kind', 'partwhole', [['blank', 'Blank frames to draw your own'], ['partwhole', 'Parts and whole (add and subtract)'], ['equal', 'Equal parts (multiply and divide)'], ['compare', 'Compare two amounts'], ['fraction', 'A fraction of an amount']]),
          pSel('tdN', 'Problems', '6', [['4', '4'], ['6', '6'], ['8', '8']]),
          pBool('key', 'Add an answer-key page', true), pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999)],
        (g, P, A, local, info) => drawTape(g, P, A, local, info),
        { pages: P => (P.tdKind === 'blank' ? 1 : keyPages(P)) });

      /* ================= 433 factors and primes ================= */
      const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
      const primeFactors = n => { const o = []; for (let d = 2; n > 1; d++) while (n % d === 0) { o.push(d); n /= d; } return o; };
      const gcd = (a, b) => (b ? gcd(b, a % b) : a);
      const SUPER = { 2: '²', 3: '³' };
      function factorString(n) { // 2³ × 3; powers above 3 are written out in full (2 × 2 × 2 × 2)
        const cnt = {}; primeFactors(n).forEach(p => { cnt[p] = (cnt[p] || 0) + 1; });
        return Object.keys(cnt).map(Number).sort((a, b) => a - b).map(p => (cnt[p] === 1 ? String(p) : SUPER[cnt[p]] ? p + SUPER[cnt[p]] : Array(cnt[p]).fill(p).join(' × '))).join(' × ');
      }
      const PRIMES = [13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
      function drawFactors(g, P, A, local, info) {
        const page = pageOf(info), kind = P.fsKind, rng = makeRng((P.seed | 0) * 53 + 5), ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
        const tc = s => ({ size: s, bold: true, align: 'center', free: true });
        if (kind === 'sieve') {
          const N = +P.fsMax || 100, rows = N / 10;
          const top = head(g, P, A, page ? 'Prime numbers: answers' : 'Find the prime numbers (the sieve of Eratosthenes)', null, !page);
          let y = top + 1;
          if (!page) y = para(g, N > 121 ? 'Cross out 1. Circle 2, then cross out every multiple of 2. Do the same with 3, 5, 7, 11 and 13: circle the number, then cross out its multiples. Every number left is prime: circle them all.'
            : 'Cross out 1. Circle 2, then cross out every multiple of 2. Do the same with 3, 5 and 7: circle the number, then cross out its multiples. Every number left is prime: circle them all.', A.x, y + 2, A.w, { size: 3.2, c: P.textCol }) + 1;
          const foot = page ? 9 : 0, cs = Math.min(A.w / 10, (A.y + A.h - y - foot) / rows), x0 = A.x + (A.w - cs * 10) / 2;
          let count = 0;
          for (let i = 1; i <= N; i++) {
            const r = Math.floor((i - 1) / 10), cc = (i - 1) % 10, x = x0 + cc * cs, yy = y + r * cs, pr = isPrime(i);
            g.rect(x, yy, cs, cs, { c: '#999999', w: 0.25 });
            if (page && pr) { count++; g.circle(x + cs / 2, yy + cs / 2, cs * 0.4, { c: RED, w: 0.4 }, tint(RED, 0.85)); }
            g.text(String(i), x + cs / 2, yy + cs / 2 + cs * 0.13, Object.assign(tc(cs * 0.36), { bold: page && pr, c: page && !pr ? '#aaaaaa' : '#222222' }));
            if (page && !pr) g.line(x + cs * 0.22, yy + cs * 0.78, x + cs * 0.78, yy + cs * 0.22, { c: '#aaaaaa', w: 0.3 });
          }
          if (page) fit(g, I18N.T('There are {1} prime numbers from 1 to {2}.', count, N), A.x + A.w / 2, y + rows * cs + 6, A.w, { size: 3.4, bold: true, align: 'center', c: P.textCol });
          return;
        }
        const B = top => ({ x: A.x, y: top + 1, w: A.w, h: A.y + A.h - top - 1 });
        if (kind === 'pairs') {
          const top = head(g, P, A, page ? 'Factor pairs: answers' : 'Factor pairs', page ? null : 'List every pair of factors. Then say if the number is prime or composite.', !page);
          const list = []; while (list.length < 10) { const n = rng() < 0.2 ? PRIMES[ri(0, PRIMES.length - 1)] : ri(12, 100); if (!list.includes(n)) list.push(n); }
          cells(B(top), 2, 5, 3, (x, y, w, h, i) => {
            const n = list[i]; g.rect(x, y, w, h, { c: '#cccccc', w: 0.25 });
            box(g, x + 3, y + 3, 16, 10, n, tint('#5dade2', 0.75));
            const pairs = []; for (let d = 1; d * d <= n; d++) if (n % d === 0) pairs.push(d + ' × ' + n / d);
            label(g, P, 'Factor pairs:', x + 22, y + 9, w - 25);
            if (page) fitFree(g, pairs.join(',  '), x + 22, y + 15.5, w - 25, { size: 3.3, bold: true, c: RED });
            else { wline(g, x + 22, y + 16, x + w - 3); wline(g, x + 22, y + 23, x + w - 3); }
            const x1 = label(g, P, 'Prime or composite?', x + 3, y + h - 4, w - 6);
            if (page) fit(g, isPrime(n) ? 'prime' : 'composite', x1 + 2, y + h - 4.4, w - (x1 - x) - 5, { size: 3.4, bold: true, c: RED });
          });
          return;
        }
        if (kind === 'trees') {
          const top = head(g, P, A, page ? 'Factor trees: answers' : 'Factor trees', page ? null : 'Split each number into two factors, and keep going until every branch ends in a prime. Circle the primes.', !page);
          const list = []; while (list.length < 6) { const n = ri(24, 180), k = primeFactors(n).length; if (k >= 3 && k <= 5 && !list.includes(n)) list.push(n); }
          cells(B(top), 2, 3, 3, (x, y, w, h, i) => {
            const n = list[i], cx = x + w * 0.35, st = Math.min(11, (h - 20) / 4.4), sx = Math.min(9, w / 9), o = { c: '#666666', w: 0.3 };
            g.rect(x, y, w, h, { c: '#cccccc', w: 0.25 });
            g.text(String(n), cx, y + 8, Object.assign(tc(5), { c: '#222222' }));
            if (!page) { g.line(cx - 2, y + 10, cx - sx, y + 10 + st * 0.8, o); g.line(cx + 2, y + 10, cx + sx, y + 10 + st * 0.8, o); }
            else {
              let v = n, px = cx, py = y + 8; const f = primeFactors(n);
              f.slice(0, -1).forEach((p, k) => {
                const ny = py + st, lx = px - sx, rx = px + sx; v /= p;
                g.line(px - 1.5, py + 2, lx, ny - 4.5, o); g.line(px + 1.5, py + 2, rx, ny - 4.5, o);
                g.circle(lx, ny - 1.2, 3.2, { c: RED, w: 0.35 }); g.text(String(p), lx, ny, Object.assign(tc(3.6), { c: RED }));
                const last = k === f.length - 2;
                if (last) g.circle(rx, ny - 1.2, 3.2, { c: RED, w: 0.35 });
                g.text(String(v), rx, ny, Object.assign(tc(3.6), { c: last ? RED : '#222222' }));
                px = rx; py = ny;
              });
            }
            const x1 = label(g, P, 'Prime factors:', x + 3, y + h - 4, w - 6);
            if (page) fitFree(g, n + ' = ' + factorString(n), x1 + 2, y + h - 4.4, w - (x1 - x) - 5, { size: 3.4, bold: true, c: RED });
          });
          return;
        }
        // greatest common factor and least common multiple
        const top = head(g, P, A, page ? 'GCF and LCM: answers' : 'Greatest common factor and least common multiple', page ? null : 'For each pair, find the greatest common factor (GCF) and the least common multiple (LCM).', !page);
        const rows = []; while (rows.length < 10) { const f = ri(2, 12), a = f * ri(2, 9), b = f * ri(2, 9); if (a !== b && a <= 120 && b <= 120 && !rows.some(r => r[0] === a && r[1] === b)) rows.push([a, b]); }
        const y0 = top + 3, rh = Math.min(19, (A.y + A.h - y0 - 10) / rows.length), cw = [A.w * 0.3, A.w * 0.35, A.w * 0.35];
        let x = A.x; ['Numbers', 'GCF', 'LCM'].forEach((s, k) => { g.rect(x, y0, cw[k], 8, { c: '#888888', w: 0.3 }, '#eaf2f8'); fit(g, s, x + cw[k] / 2, y0 + 5.4, cw[k] - 3, { size: 3.4, bold: true, align: 'center', c: P.textCol }); x += cw[k]; });
        rows.forEach(([a, b], r) => {
          const y = y0 + 8 + r * rh, cy = y + rh / 2 + 1.3; let xx = A.x;
          cw.forEach(w => { g.rect(xx, y, w, rh, { c: '#888888', w: 0.25 }); xx += w; });
          g.text(a + ',  ' + b, A.x + cw[0] / 2, cy, Object.assign(tc(3.8), { c: '#222222' }));
          if (page) { const G = gcd(a, b); g.text(String(G), A.x + cw[0] + cw[1] / 2, cy, Object.assign(tc(3.8), { c: RED })); g.text(String(a * b / G), A.x + cw[0] + cw[1] + cw[2] / 2, cy, Object.assign(tc(3.8), { c: RED })); }
        });
      }
      defTemplate(433, 'factors-primes', 'Factors and primes: sieve, factor pairs, factor trees, GCF and LCM', CAT,
        'Factor and prime number practice: the sieve of Eratosthenes on a 100, 120 or 200 chart, factor pairs with prime or composite, factor trees to prime factors, and the greatest common factor and least common multiple of pairs. New numbers with the shuffle number, and an answer page.',
        [pSel('fsKind', 'Kind', 'sieve', [['sieve', 'Find the primes (sieve)'], ['pairs', 'Factor pairs'], ['trees', 'Factor trees'], ['gcf', 'GCF and LCM']]),
          pSel('fsMax', 'Sieve up to', '100', [['100', '100'], ['120', '120'], ['200', '200']]),
          pBool('key', 'Add an answer-key page', true), pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999)],
        (g, P, A, local, info) => drawFactors(g, P, A, local, info), { pages: keyPages });

      /* ================= 434 hundred grids ================= */
      function drawHundred(g, P, A, local, info) {
        const page = pageOf(info), mode = P.hgMode, [cols, rows] = GRID[P.hgPer] || [2, 3], rng = makeRng((P.seed | 0) * 71 + 3);
        const T = { blank: 'Hundred grids', read: 'Hundredths: fraction, decimal and percent', shade: 'Shade the amount' };
        const top = head(g, P, A, page ? 'Hundred grids: answers' : T[mode], page || mode === 'blank' ? null : mode === 'read' ? 'Write the shaded part as a fraction, a decimal and a percent.' : 'Shade each amount on its grid.', !page && mode !== 'blank');
        const col = P.hgCol || '#5dade2';
        cells({ x: A.x, y: top + 1, w: A.w, h: A.y + A.h - top - 1 }, cols, rows, 5, (x, y, w, h) => {
          const k = 1 + Math.floor(rng() * 99), form = Math.floor(rng() * 3), under = mode === 'read' ? 10 : 0, over = mode === 'shade' ? 7 : 0;
          const s = Math.min(w, h - under - over), gx = x + (w - s) / 2, gy = y + over, c = s / 10;
          if (mode === 'shade') fit(g, I18N.T('Shade {1}', form === 0 ? pct(k) : form === 1 ? num(k / 100) : k + '/100'), gx + s / 2, y + 5, s, { size: Math.min(4.2, s * 0.06), bold: true, align: 'center', c: P.textCol });
          if (mode === 'read' || (mode === 'shade' && page)) for (let j = 0; j < k; j++) g.rect(gx + (j % 10) * c, gy + Math.floor(j / 10) * c, c, c, null, tint(page && mode === 'shade' ? RED : col, 0.35));
          const segs = []; for (let j = 1; j < 10; j++) segs.push([gx + j * c, gy, gx + j * c, gy + s], [gx, gy + j * c, gx + s, gy + j * c]);
          g.lines(segs, { c: '#888888', w: 0.18 });
          if (P.hgFive !== false) g.lines([[gx + 5 * c, gy, gx + 5 * c, gy + s], [gx, gy + 5 * c, gx + s, gy + 5 * c]], { c: '#555555', w: 0.35 });
          g.rect(gx, gy, s, s, { c: '#333333', w: 0.4 });
          if (mode === 'read') {
            const ly = gy + s + 7, fs = Math.min(3.6, s * 0.06), seg = s / 3, parts = [k + '/100', num(k / 100), pct(k)];
            ['/100', '', '%'].forEach((sfx, j) => {
              const x0 = gx + j * seg, x1 = x0 + seg - 4 - (sfx ? tw(sfx, fs) + 1 : 0);
              if (page) g.text(parts[j], x0 + (seg - 4) / 2, ly - 0.6, { size: fs, bold: true, align: 'center', c: RED, free: true });
              else { g.line(x0, ly, x1, ly, LINE); if (sfx) g.text(sfx, x1 + 0.8, ly - 0.2, { size: fs, c: '#333333', free: true }); }
              if (j < 2) g.text('=', x0 + seg - 2, ly - 0.2, { size: fs, align: 'center', c: '#333333', free: true });
            });
          }
        });
      }
      defTemplate(434, 'hundred-grids', 'Hundred grids for decimals and percents', CAT,
        'Ten-by-ten grids for hundredths, decimals and percents: blank grids, shaded grids to write as a fraction, a decimal and a percent, or amounts to shade. Decimals are written the way your language writes them. New amounts with the shuffle number, and an answer page.',
        [pSel('hgMode', 'Kind', 'read', [['blank', 'Blank grids'], ['read', 'Read the shaded part'], ['shade', 'Shade the amount']]),
          pSel('hgPer', 'Grids per page', '6', [['1', '1'], ['2', '2'], ['4', '4'], ['6', '6'], ['9', '9'], ['12', '12']]),
          pBool('hgFive', 'Darker lines at the halves (fives)', true), pCol('hgCol', 'Shading colour', '#5dade2'),
          pBool('key', 'Add an answer-key page', true), pInt('seed', 'Shuffle number (new amounts)', 1, 1, 9999)],
        (g, P, A, local, info) => drawHundred(g, P, A, local, info), { pages: P => (P.hgMode === 'blank' ? 1 : keyPages(P)) });

      /* ================= 435 statistics graphs ================= */
      function quart(v) { // five-number summary; the quartiles are the medians of the lower and upper halves, the median left out
        const med = a => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2), n = v.length, h = Math.floor(n / 2);
        return [v[0], med(v.slice(0, h)), med(v), med(v.slice(n - h)), v[n - 1]];
      }
      function tally(g, x, y, k, s, c) { // tally marks in fives
        const o = { c, w: 0.35 }; let xx = x;
        for (let f = 0; f < Math.floor(k / 5); f++) { for (let j = 0; j < 4; j++) g.line(xx + j * s, y - s * 2.4, xx + j * s, y, o); g.line(xx - s * 0.4, y - s * 0.5, xx + 3.4 * s, y - s * 1.9, o); xx += 5.2 * s; }
        for (let j = 0; j < k % 5; j++) g.line(xx + j * s, y - s * 2.4, xx + j * s, y, o);
      }
      const SG = { dot: [0, 12], histogram: [10, 59], freq: [10, 59], stem: [12, 98], box: [5, 45], bar: [0, 0] };
      const SG_T = { dot: 'Dot plot', histogram: 'Histogram', freq: 'Frequency table', stem: 'Stem-and-leaf plot', box: 'Box plot', bar: 'Bar graph' };
      const SG_K = { dot: 'Dot plot: answers', histogram: 'Histogram: answers', freq: 'Frequency table: answers', stem: 'Stem-and-leaf plot: answers', box: 'Box plot: answers', bar: 'Bar graph' };
      function drawStats(g, P, A, local, info) {
        const page = pageOf(info), kind = P.sgKind, withData = P.sgData !== false && kind !== 'bar', rng = makeRng((P.seed | 0) * 37 + 11);
        const [lo, hi] = SG[kind], raw = withData ? Array.from({ length: 20 }, () => Math.round((2 * lo + (rng() + rng()) * (hi - lo)) / 2)) : null, data = raw && raw.slice().sort((a, b) => a - b);
        const top = head(g, P, A, page ? SG_K[kind] : SG_T[kind], null, !page);
        let y = top + 1;
        if (withData) {
          g.rect(A.x, y, A.w, 13, { c: '#bbbbbb', w: 0.25 }, '#f7f9fb');
          fit(g, page ? 'The data in order:' : 'The data:', A.x + 3, y + 5, A.w - 6, { size: 3.1, bold: true, c: P.textCol });
          fitFree(g, (page ? data : raw).join(',  '), A.x + 3, y + 10.5, A.w - 6, { size: 3.6, c: '#222222' });
          y += 17;
        }
        label(g, P, 'Title:', A.x, y + 4, A.w); y += 10;
        const B = { x: A.x + 14, y, w: A.w - 16, h: A.y + A.h - y - 12 };
        if (kind === 'dot' || kind === 'box') {
          const a = kind === 'dot' ? lo : Math.floor(lo / 5) * 5, b = kind === 'dot' ? hi : Math.ceil(hi / 5) * 5;
          const ly = kind === 'dot' ? B.y + B.h - 10 : B.y + Math.min(B.h * 0.45, 60), sx = v => B.x + 4 + (v - a) / (b - a) * (B.w - 8);
          g.line(B.x, ly, B.x + B.w, ly, { c: '#222222', w: 0.45 });
          for (let v = a; v <= b; v++) {
            const major = kind === 'dot' || v % 5 === 0; g.line(sx(v), ly - (major ? 2 : 1.2), sx(v), ly + (major ? 2 : 1.2), { c: '#222222', w: 0.3 });
            if (withData && major) g.text(String(v), sx(v), ly + 6, { size: 3.2, align: 'center', c: '#333333', free: true });
            else if (major) wline(g, sx(v) - 2.5, ly + 7, sx(v) + 2.5);
          }
          if (kind === 'dot' && page) { const cnt = {}; data.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; g.circle(sx(v), ly - 3.5 - (cnt[v] - 1) * 4, 1.6, null, RED); }); }
          if (kind === 'box') {
            const f = data ? quart(data) : null, names = ['Minimum', 'Lower quartile (Q1)', 'Median', 'Upper quartile (Q3)', 'Maximum'];
            if (page && f) {
              const by = ly - 16, bh = 10, o = { c: RED, w: 0.5 };
              g.line(sx(f[0]), by + bh / 2, sx(f[1]), by + bh / 2, o); g.line(sx(f[3]), by + bh / 2, sx(f[4]), by + bh / 2, o);
              g.rect(sx(f[1]), by, sx(f[3]) - sx(f[1]), bh, o, tint(RED, 0.88)); g.line(sx(f[2]), by, sx(f[2]), by + bh, o);
              g.lines([[sx(f[0]), by + 2, sx(f[0]), by + bh - 2], [sx(f[4]), by + 2, sx(f[4]), by + bh - 2]], o);
            }
            const ty = ly + 16, cw = B.w / 5;
            names.forEach((s, k) => {
              g.rect(B.x + k * cw, ty, cw, 9, { c: '#888888', w: 0.25 }, '#eaf2f8'); g.rect(B.x + k * cw, ty + 9, cw, 11, { c: '#888888', w: 0.25 });
              fit(g, s, B.x + k * cw + cw / 2, ty + 5.8, cw - 2, { size: 2.9, bold: true, align: 'center', c: P.textCol });
              if (page && f) g.text(num(f[k]), B.x + k * cw + cw / 2, ty + 16, { size: 3.8, bold: true, align: 'center', c: RED, free: true });
            });
          }
          return;
        }
        if (kind === 'stem' || kind === 'freq') {
          const groups = kind === 'stem' ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [10, 20, 30, 40, 50];
          const used = withData ? groups.filter(s => kind === 'freq' || data.some(v => Math.floor(v / 10) === s)) : groups;
          const rowsN = withData ? used.length : (kind === 'stem' ? 9 : 6), rh = Math.min(13, (B.h - 16) / rowsN), cw = kind === 'stem' ? [B.w * 0.22, B.w * 0.78] : [B.w * 0.3, B.w * 0.45, B.w * 0.25];
          const X = [A.x]; cw.forEach(w => X.push(X[X.length - 1] + w + 14 / cw.length));
          const CW = cw.map((w, k) => X[k + 1] - X[k]);
          (kind === 'stem' ? ['Stem (tens)', 'Leaf (ones)'] : ['Interval', 'Tally', 'Frequency']).forEach((s, k) => { g.rect(X[k], B.y, CW[k], 9, { c: '#888888', w: 0.3 }, '#eaf2f8'); fit(g, s, X[k] + CW[k] / 2, B.y + 6, CW[k] - 3, { size: 3.3, bold: true, align: 'center', c: P.textCol }); });
          for (let r = 0; r < rowsN; r++) {
            const yy = B.y + 9 + r * rh; CW.forEach((w, k) => g.rect(X[k], yy, w, rh, { c: '#888888', w: 0.25 }));
            if (!withData) continue;
            const s = used[r], cy = yy + rh / 2 + 1.3;
            if (kind === 'stem') { g.text(String(s), X[0] + CW[0] / 2, cy, { size: 4, bold: true, align: 'center', c: '#222222', free: true }); if (page) g.text(data.filter(v => Math.floor(v / 10) === s).map(v => v % 10).join('  '), X[1] + 4, cy, { size: 4, bold: true, c: RED, free: true }); }
            else {
              g.text(s + '–' + (s + 9), X[0] + CW[0] / 2, cy, { size: 3.8, bold: true, align: 'center', c: '#222222', free: true });
              if (page) { const k = data.filter(v => v >= s && v <= s + 9).length; tally(g, X[1] + 4, yy + rh / 2 + 2, k, 1.3, RED); g.text(String(k), X[2] + CW[2] / 2, cy, { size: 4, bold: true, align: 'center', c: RED, free: true }); }
            }
          }
          if (kind === 'stem') fit(g, I18N.T('Key: {1} means {2}', '3 | 4', '34'), A.x, B.y + 9 + rowsN * rh + 6, A.w, { size: 3.2, italic: true, c: '#555555' });
          return;
        }
        // histogram and bar graph: axes on a light grid
        const nb = kind === 'bar' ? 6 : 5, maxY = 10, gw = B.w / nb, gh = (B.h - 14) / maxY, base = B.y + B.h - 14;
        const segs = []; for (let j = 1; j <= maxY; j++) segs.push([B.x, base - j * gh, B.x + B.w, base - j * gh]); g.lines(segs, { c: '#dddddd', w: 0.18 });
        g.line(B.x, B.y, B.x, base, { c: '#222222', w: 0.45 }); g.line(B.x, base, B.x + B.w, base, { c: '#222222', w: 0.45 });
        for (let j = 0; j <= maxY; j++) { if (withData) g.text(String(j), B.x - 2, base - j * gh + 1.1, { size: 3, align: 'right', c: '#333333', free: true }); else g.line(B.x - 1.5, base - j * gh, B.x, base - j * gh, { c: '#222222', w: 0.3 }); }
        g.text(kind === 'bar' ? 'Number' : 'Frequency', B.x - 9, base - (maxY * gh) / 2, { size: 3.2, bold: true, align: 'center', rot: -90, c: P.textCol });
        for (let k = 0; k < nb; k++) {
          const x = B.x + k * gw, s = 10 + k * 10;
          if (kind === 'histogram' && withData) {
            g.text(s + '–' + (s + 9), x + gw / 2, base + 5.5, { size: 3.2, align: 'center', c: '#333333', free: true });
            if (page) { const n = data.filter(v => v >= s && v <= s + 9).length; if (n) g.rect(x, base - n * gh, gw, n * gh, { c: RED, w: 0.4 }, tint(RED, 0.75)); }
          } else wline(g, x + gw * 0.15, base + 7, x + gw * 0.85);
        }
        fit(g, kind === 'bar' ? 'Category' : 'Interval', B.x + B.w / 2, base + 12.5, B.w, { size: 3.2, bold: true, align: 'center', c: P.textCol });
      }
      defTemplate(435, 'stats-graphs', 'Statistics graphs: dot plot, histogram, box plot, stem-and-leaf, frequency table', CAT,
        'Blank statistics graphs and tables to fill in, or with a set of 20 numbers to sort and graph: dot plots, histograms, box plots with the five-number summary, stem-and-leaf plots, frequency tables with tally marks, and a blank bar graph. New data with the shuffle number, and an answer page.',
        [pSel('sgKind', 'Graph', 'dot', [['dot', 'Dot plot'], ['histogram', 'Histogram'], ['box', 'Box plot'], ['stem', 'Stem-and-leaf plot'], ['freq', 'Frequency table'], ['bar', 'Bar graph (blank)']]),
          pBool('sgData', 'Include a set of data to graph', true), pBool('key', 'Add an answer-key page', true), pInt('seed', 'Shuffle number (new data)', 1, 1, 9999)],
        (g, P, A, local, info) => drawStats(g, P, A, local, info), { pages: P => (P.sgKind === 'bar' || P.sgData === false ? 1 : keyPages(P)) });

      /* ================= 436 scale bars, map grids and scale drawings ================= */
      // [ratio, mm on the paper for one segment, what one segment stands for, unit]
      const SCALES = [[10, 10, 10, 'cm'], [20, 10, 20, 'cm'], [50, 20, 1, 'm'], [100, 10, 1, 'm'], [200, 10, 2, 'm'], [500, 10, 5, 'm'], [1000, 10, 10, 'm'], [2500, 20, 50, 'm'],
        [10000, 10, 100, 'm'], [25000, 40, 1, 'km'], [50000, 20, 1, 'km'], [100000, 10, 1, 'km'], [250000, 20, 5, 'km'], [1000000, 10, 10, 'km']];
      const ratioText = r => '1' + NB + ':' + NB + (r >= 10000 ? String(r).replace(/\B(?=(\d{3})+(?!\d))/g, NB) : String(r));
      function drawScale(g, P, A) {
        const kind = P.sbKind;
        if (kind === 'strips') {
          A = PRINT_TIPS.reserve(g, P, A, 'measure');
          const top = head(g, P, A, 'Scale bars', 'Cut out a strip and lay it on a map or plan to read real distances.', false);
          const sh = 16, L = Math.min(150, A.w - 40);
          let y = top + 1;
          SCALES.forEach(([r, seg, val, unit]) => {
            if (y + sh - 2 > A.y + A.h) return;
            const x0 = A.x + 4, n = Math.floor(L / seg);
            g.rect(A.x, y, A.w, sh - 2, cutO(P));
            g.text(ratioText(r), x0, y + 4.5, { size: 3.4, bold: true, c: '#222222', free: true });
            fitFree(g, '1 cm = ' + num(val / seg * 10) + NB + unit, x0 + 34, y + 4.5, 50, { size: 3, c: '#555555' });
            const by = y + 6;
            for (let k = 0; k < n; k++) g.rect(x0 + k * seg, by, seg, 2.4, { c: '#222222', w: 0.25 }, k % 2 ? '#ffffff' : '#222222');
            for (let k = 0; k <= n; k++) g.text(num(k * val), x0 + k * seg, by + 6, { size: 2.6, align: 'center', c: '#222222', free: true });
            g.text(unit, x0 + n * seg + 5, by + 2.3, { size: 3, bold: true, c: '#222222', free: true });
            y += sh;
          });
          return;
        }
        if (kind === 'map') {
          const top = head(g, P, A, 'Map grid', null, P.sbName !== false);
          let y = top; label(g, P, 'Title:', A.x, y + 4, A.w); y += 9;
          const n = +P.sbCells || 10, foot = 30, cs = Math.min((A.w - 8) / n, (A.y + A.h - y - foot - 6) / n), gx = A.x + 6 + (A.w - 6 - cs * n) / 2, gy = y + 6;
          const segs = []; for (let k = 0; k <= n; k++) segs.push([gx + k * cs, gy, gx + k * cs, gy + n * cs], [gx, gy + k * cs, gx + n * cs, gy + k * cs]);
          g.lines(segs, { c: '#9ab3c9', w: 0.25 }); g.rect(gx, gy, n * cs, n * cs, { c: '#2c3e50', w: 0.5 });
          for (let k = 0; k < n; k++) {
            g.text(String.fromCharCode(65 + k), gx + (k + 0.5) * cs, gy - 1.8, { size: 3.4, bold: true, align: 'center', c: '#2c3e50', free: true });
            g.text(String(k + 1), gx - 2.5, gy + (k + 0.5) * cs + 1.2, { size: 3.4, bold: true, align: 'right', c: '#2c3e50', free: true });
          }
          const ny = gy + n * cs + 9, nx = A.x + 8; // the north arrow; N is the same letter in French and Spanish
          g.poly([[nx, ny], [nx + 3, ny + 9], [nx, ny + 7], [nx - 3, ny + 9]], { c: '#222222', w: 0.3 }, true, '#222222');
          g.text('N', nx, ny - 1.2, { size: 3.6, bold: true, align: 'center', c: '#222222', free: true });
          const sx = A.x + 20, sw = Math.min(80, A.w * 0.45);
          g.text('Scale:', sx, ny + 2, { size: 3.1, bold: true, c: P.textCol });
          for (let k = 0; k < 5; k++) g.rect(sx + k * (sw / 5), ny + 5, sw / 5, 2.4, { c: '#222222', w: 0.25 }, k % 2 ? '#ffffff' : '#222222');
          for (let k = 0; k <= 5; k++) wline(g, sx + k * (sw / 5) - 2.5, ny + 13, sx + k * (sw / 5) + 2.5);
          const lx = sx + sw + 10; g.rect(lx, ny - 3, A.x + A.w - lx, 22, { c: '#bbbbbb', w: 0.25 });
          g.text('Legend', lx + 3, ny + 2, { size: 3.1, bold: true, c: P.textCol });
          for (let k = 0; k < 3; k++) { g.rect(lx + 3, ny + 5 + k * 5, 4, 3, { c: '#888888', w: 0.2 }); wline(g, lx + 9, ny + 8 + k * 5, A.x + A.w - 3); }
          return;
        }
        // a scale drawing on a centimetre grid
        A = PRINT_TIPS.reserve(g, P, A, 'measure');
        const top = head(g, P, A, 'Scale drawing', null, P.sbName !== false);
        let y = top; label(g, P, 'Title:', A.x, y + 4, A.w * 0.55); label(g, P, 'Scale: 1 cm =', A.x + A.w * 0.6, y + 4, A.w * 0.4);
        y += 9; label(g, P, 'Real size:', A.x, y + 4, A.w * 0.48); label(g, P, 'Drawing size:', A.x + A.w * 0.52, y + 4, A.w * 0.48); y += 9;
        const cols = Math.floor(A.w / 10), rows = Math.floor((A.y + A.h - y) / 10), gx = A.x + (A.w - cols * 10) / 2, segs = [], bold = [];
        for (let k = 0; k <= cols; k++) (k % 5 ? segs : bold).push([gx + k * 10, y, gx + k * 10, y + rows * 10]);
        for (let k = 0; k <= rows; k++) (k % 5 ? segs : bold).push([gx, y + k * 10, gx + cols * 10, y + k * 10]);
        g.lines(segs, { c: '#c5d5e4', w: 0.2 }); g.lines(bold, { c: '#7f9fb5', w: 0.35 });
      }
      defTemplate(436, 'scale-maps', 'Scale bars, map grids and scale drawings', CAT,
        'Map and scale tools: scale bars to cut out, from 1 : 10 to 1 : 1 000 000, in centimetres, metres and kilometres; a lettered and numbered map grid with a north arrow, a scale bar to label and a legend; and a centimetre grid for scale drawings. Print at 100% so 1 cm on the paper is 1 cm.',
        [pSel('sbKind', 'Kind', 'strips', [['strips', 'Scale bars to cut out'], ['map', 'Map grid'], ['drawing', 'Scale drawing grid (1 cm)']]),
          pSel('sbCells', 'Map grid squares', '10', [['6', '6 by 6'], ['8', '8 by 8'], ['10', '10 by 10'], ['12', '12 by 12']]),
          pBool('sbName', 'Name and date line', true), pCut(), PRINT_TIPS.param()],
        (g, P, A) => drawScale(g, P, A));
    })();

    /* Teaching batch M, part 3: the formula sheet (438) and its small formula drawer */
    (() => {
      const { CAT } = TEACHM, M = METRIC, fit = M.fit, para = M.para, head = M.head, tint = M.tint, tw = M.tw;
      // The PDF font (Helvetica, WinAnsi) has no π, √, subscripts or stacked fractions, so formulas are drawn here.
      // Markup: x_1 or x_{12} below, r^2 or a^{m+n} above, √{...} a root, §{top}{bottom} a stacked fraction,
      // «word» a word to translate, π drawn as a shape, − a minus sign (printed as an en dash).
      function parseF(s) {
        let i = 0;
        const atom = () => { if (s[i] === '{') { i++; const o = seq('}'); i++; return o; } const ch = s[i++]; return ch === 'π' ? [{ pi: 1 }] : [{ t: ch === '−' ? '–' : ch }]; };
        function seq(end) {
          const out = [];
          while (i < s.length && s[i] !== end) {
            const ch = s[i];
            if (ch === '_') { i++; out.push({ sub: atom() }); }
            else if (ch === '^') { i++; out.push({ sup: atom() }); }
            else if (ch === '√') { i++; out.push({ sqrt: atom() }); }
            else if (ch === '§') { i++; const n = atom(), d = atom(); out.push({ frac: [n, d] }); }
            else if (ch === 'π') { i++; out.push({ pi: 1 }); }
            else if (ch === '{') { i++; out.push(...seq('}')); i++; }
            else if (ch === '«') { const j = s.indexOf('»', i); out.push({ t: I18N.T(s.slice(i + 1, j)) }); i = j + 1; }
            else { let j = i; while (j < s.length && !'_^√§π{}«'.includes(s[j])) j++; out.push({ t: s.slice(i, j).replace(/−/g, '–') }); i = j; }
          }
          return out;
        }
        return seq(null);
      }
      function measure(nodes, z) {
        let w = 0, up = 0.72 * z, dn = 0.22 * z;
        nodes.forEach(n => {
          let m;
          if (n.t != null) m = { w: tw(n.t, z), up: 0.72 * z, dn: 0.22 * z };
          else if (n.pi) m = { w: 0.62 * z, up: 0.52 * z, dn: 0 };
          else if (n.sub) { const k = measure(n.sub, z * 0.7); m = { w: k.w + 0.05 * z, up: k.up - 0.25 * z, dn: k.dn + 0.25 * z }; }
          else if (n.sup) { const k = measure(n.sup, z * 0.7); m = { w: k.w + 0.05 * z, up: k.up + 0.4 * z, dn: Math.max(0, k.dn - 0.4 * z) }; }
          else if (n.sqrt) { const k = measure(n.sqrt, z); m = { w: k.w + 0.65 * z, up: k.up + 0.2 * z, dn: k.dn }; }
          else { const a = 0.28 * z, t = measure(n.frac[0], z * 0.85), b = measure(n.frac[1], z * 0.85); m = { w: Math.max(t.w, b.w) + 0.4 * z, up: a + 0.14 * z + t.dn + t.up, dn: b.up + b.dn + 0.14 * z - a }; }
          w += m.w; up = Math.max(up, m.up); dn = Math.max(dn, m.dn);
        });
        return { w, up, dn };
      }
      function drawF(g, nodes, x, y, z, col) {
        const o = { c: col, w: Math.max(0.2, 0.07 * z) };
        nodes.forEach(n => {
          if (n.t != null) { g.text(n.t, x, y, { size: z, c: col, free: true }); x += tw(n.t, z); }
          else if (n.pi) {
            g.line(x + 0.04 * z, y - 0.45 * z, x + 0.6 * z, y - 0.5 * z, o);
            g.line(x + 0.2 * z, y - 0.47 * z, x + 0.14 * z, y, o); g.line(x + 0.44 * z, y - 0.48 * z, x + 0.47 * z, y - 0.04 * z, o);
            x += 0.62 * z;
          }
          else if (n.sub) { drawF(g, n.sub, x, y + 0.25 * z, z * 0.7, col); x += measure(n.sub, z * 0.7).w + 0.05 * z; }
          else if (n.sup) { drawF(g, n.sup, x, y - 0.4 * z, z * 0.7, col); x += measure(n.sup, z * 0.7).w + 0.05 * z; }
          else if (n.sqrt) {
            const k = measure(n.sqrt, z), top = y - k.up - 0.12 * z;
            g.poly([[x, y - 0.25 * z], [x + 0.12 * z, y - 0.32 * z], [x + 0.3 * z, y + 0.12 * z], [x + 0.5 * z, top], [x + 0.6 * z + k.w, top]], o, false);
            drawF(g, n.sqrt, x + 0.58 * z, y, z, col); x += k.w + 0.65 * z;
          } else {
            const a = 0.28 * z, zz = z * 0.85, t = measure(n.frac[0], zz), b = measure(n.frac[1], zz), w = Math.max(t.w, b.w) + 0.4 * z, by = y - a;
            g.line(x + 0.1 * z, by, x + w - 0.1 * z, by, o);
            drawF(g, n.frac[0], x + (w - t.w) / 2, by - 0.14 * z - t.dn, zz, col);
            drawF(g, n.frac[1], x + (w - b.w) / 2, by + 0.14 * z + b.up, zz, col);
            x += w;
          }
        });
        return x;
      }

      // [section, [[name, formula], ...]]; a row with no formula is a sentence across the panel
      const S = {
        area: ['Perimeter and area', [['Rectangle', 'P = 2l + 2w     A = l × w'], ['Parallelogram', 'A = b × h'], ['Triangle', 'A = §{b × h}{2}'], ['Trapezoid', 'A = §{(a + b) × h}{2}'],
          ['Circle: circumference', 'C = π × d = 2 × π × r'], ['Circle: area', 'A = π × r²']]],
        vol: ['Volume', [['Rectangular prism', 'V = l × w × h'], ['Any prism (B is the area of the base)', 'V = B × h'], ['Cylinder', 'V = π × r² × h']]],
        sa: ['Surface area', [['Rectangular prism', 'SA = 2lw + 2lh + 2wh'], ['Cylinder', 'SA = 2πr² + 2πrh']]],
        vol2: ['Volume and surface area', [['Prism (B is the area of the base)', 'V = B × h'], ['Cylinder', 'V = πr²h     SA = 2πr² + 2πrh'], ['Pyramid', 'V = §{1}{3} × B × h'],
          ['Cone (s is the slant height)', 'V = §{1}{3}πr²h     SA = πr² + πrs'], ['Sphere', 'V = §{4}{3}πr³     SA = 4πr²']]],
        pyth: ['Right triangles', [['Pythagorean theorem (c is the hypotenuse)', 'a² + b² = c²']]],
        trig: ['Right triangles', [['Pythagorean theorem (c is the hypotenuse)', 'a² + b² = c²'], ['Sine', 'sin A = §{«opposite»}{«hypotenuse»}'],
          ['Cosine', 'cos A = §{«adjacent»}{«hypotenuse»}'], ['Tangent', 'tan A = §{«opposite»}{«adjacent»}'],
          ['Special triangle: angles 45°, 45° and 90°', '«sides» 1 : 1 : √{2}'], ['Special triangle: angles 30°, 60° and 90° (the short side is opposite 30°)', '«sides» 1 : √{3} : 2']]],
        data: ['Data and probability', [['Mean: the sum of the values divided by how many values there are.'], ['Median: the middle value when the values are in order.'],
          ['Probability of an event', 'P = §{«favourable outcomes»}{«possible outcomes»}'], ['Percent', '% = §{«part»}{«whole»} × 100']]],
        lines: ['Lines and points', [['Slope', 'm = §{y_2 − y_1}{x_2 − x_1}'], ['Slope and y-intercept form', 'y = mx + b'], ['Standard form', 'Ax + By + C = 0'],
          ['Distance between two points', 'd = √{(x_2 − x_1)² + (y_2 − y_1)²}'], ['Midpoint', 'M = (§{x_1 + x_2}{2}, §{y_1 + y_2}{2})']]],
        exp: ['Exponent laws', [['Product', 'a^m × a^n = a^{m+n}'], ['Quotient', 'a^m ÷ a^n = a^{m−n}'], ['Power of a power', '(a^m)^n = a^{mn}'],
          ['Zero and negative exponents', 'a^0 = 1     a^{−n} = §{1}{a^n}']]],
        fin1: ['Money', [['Simple interest (r is the rate per year, t is in years)', 'I = Prt']]],
        quad: ['Quadratic functions', [['Standard form', 'y = ax² + bx + c'], ['Vertex form; the vertex is (h, k)', 'y = a(x − h)² + k'],
          ['Quadratic formula', 'x = §{−b ± √{b² − 4ac}}{2a}'], ['Axis of symmetry', 'x = −§{b}{2a}']]],
        anytri: ['Any triangle', [['Sine law', '§{a}{sin A} = §{b}{sin B} = §{c}{sin C}'], ['Cosine law', 'c² = a² + b² − 2ab cos C'], ['Area', 'A = §{1}{2}ab sin C']]],
        trig2: ['Trigonometry', [['Identities', 'sin² x + cos² x = 1     tan x = §{sin x}{cos x}'], ['Radians', 'π rad = 180°']]],
        seq: ['Sequences and series', [['Arithmetic: the nth term', 't_n = a + (n − 1)d'], ['Arithmetic series', 'S_n = §{n}{2}(2a + (n − 1)d)'],
          ['Geometric: the nth term', 't_n = ar^{n−1}'], ['Geometric series (r is not 1)', 'S_n = §{a(r^n − 1)}{r − 1}']]],
        fin2: ['Money', [['Simple interest', 'I = Prt'], ['Compound interest (i is the rate per period, n the number of periods)', 'A = P(1 + i)^n']]],
        log: ['Logarithms', [['Product', 'log_b(xy) = log_b x + log_b y'], ['Quotient', 'log_b§{x}{y} = log_b x − log_b y'], ['Power', 'log_b(x^n) = n log_b x'],
          ['Change of base', 'log_b x = §{log x}{log b}']]],
        units: ['Metric units', [['Length', '1 cm = 10 mm     1 m = 100 cm'], ['', '1 km = 1000 m'], ['Mass', '1 t = 1000 kg     1 kg = 1000 g'],
          ['Capacity and volume', '1 L = 1000 mL     1 mL = 1 cm³'], ['Area', '1 m² = 10 000 cm²'], ['', '1 ha = 10 000 m²'], ['Pi', 'π = 3.14159…']]]
      };
      const LEVEL = { '68': ['area', 'vol', 'sa', 'pyth', 'data', 'units'], '910': ['area', 'vol2', 'trig', 'lines', 'exp', 'fin1', 'units'], '1112': ['lines', 'exp', 'quad', 'trig', 'anytri', 'trig2', 'seq', 'fin2', 'log'] };
      const TITLE = { '68': 'Formula sheet: grades 6 to 8', '910': 'Formula sheet: grades 9 and 10', '1112': 'Formula sheet: grades 11 and 12' };
      function drawFormulas(g, P, A) {
        const lv = LEVEL[P.fmLevel] ? P.fmLevel : '68', col = P.fmCol || '#1f618d', ink = '#1b2631';
        const top = head(g, P, A, TITLE[lv], 'All units are metric.', false);
        const secs = LEVEL[lv].map(k => S[k]), gap = 4, cw = (A.w - gap) / 2, B = { y: top + 1, h: A.y + A.h - top - 1 };
        const NAME = 0.42;
        const rowH = (z, r) => (r[1] ? (() => { const m = measure(parseF(I18N.T(r[1])), z); const nl = r[0] ? M.wrapLines(g, r[0], cw * NAME - 4, z * 0.74).length : 1; return Math.max(z * 2.1, m.up + m.dn + z * 0.9, nl * z * 0.95 + z * 0.9); })() : M.wrapLines(g, r[0], cw - 5, z * 0.82).length * z * 1.25 + z * 0.7);
        const secH = (z, s) => 7 + s[1].reduce((h, r) => h + rowH(z, r), 0) + 2;
        // the largest size at which the sections, kept in order and split where the two columns are most even, fit
        let z = 4.6, cols;
        for (; z > 2.3; z -= 0.1) {
          const hs = secs.map(s => secH(z, s) + gap), tot = hs.reduce((a, b) => a + b, 0);
          let best = 1, bm = 1e9, run = 0;
          for (let k = 1; k <= secs.length; k++) { run += hs[k - 1]; const m = Math.max(run, tot - run); if (m < bm) { bm = m; best = k; } }
          cols = [secs.slice(0, best), secs.slice(best)];
          if (bm - gap <= B.h) break;
        }
        cols.forEach((cl, ci) => {
          let y = B.y; const x = A.x + ci * (cw + gap);
          cl.forEach(([title, rows]) => {
            const h = secH(z, [title, rows]);
            g.rect(x, y, cw, h, { c: col, w: 0.35 }, tint(col, 0.96)); g.rect(x, y, cw, 7, null, col);
            fit(g, title, x + 2.5, y + 5, cw - 5, { size: 3.6, bold: true, c: '#ffffff' });
            let yy = y + 7;
            rows.forEach(r => {
              const rh = rowH(z, r);
              if (!r[1]) { para(g, r[0], x + 2.5, yy + z * 1.15, cw - 5, { size: z * 0.82, lh: z * 1.25, c: ink }); }
              else {
                const nodes = parseF(I18N.T(r[1])), m = measure(nodes, z), fx = x + cw * NAME, fwid = cw - cw * NAME - 2, zz = m.w > fwid ? z * fwid / m.w : z, mm = zz === z ? m : measure(nodes, zz);
                if (r[0]) para(g, r[0], x + 2.5, yy + rh / 2 + z * 0.25 - (M.wrapLines(g, r[0], cw * NAME - 4, z * 0.74).length - 1) * z * 0.475, cw * NAME - 4, { size: z * 0.74, lh: z * 0.95, c: '#4d5656' });
                drawF(g, nodes, fx, yy + rh / 2 + (mm.up - mm.dn) / 2, zz, ink);
              }
              yy += rh;
              g.line(x + 1.5, yy, x + cw - 1.5, yy, { c: tint(col, 0.75), w: 0.15 });
            });
            y += h + gap;
          });
        });
      }
      defTemplate(438, 'formula-sheet', 'Formula reference sheet (grades 6 to 12, metric)', CAT,
        'A one-page formula reference, in metric units: area, perimeter, volume and surface area, the Pythagorean theorem, data and probability for grades 6 to 8; adds cones, spheres and pyramids, trigonometric ratios, slope, distance, midpoint, exponent laws and simple interest for grades 9 and 10; and quadratics, the sine and cosine laws, sequences and series, compound interest and logarithms for grades 11 and 12.',
        [pSel('fmLevel', 'Grades', '68', [['68', 'Grades 6 to 8'], ['910', 'Grades 9 and 10'], ['1112', 'Grades 11 and 12']]), pCol('fmCol', 'Colour', '#1f618d')],
        (g, P, A) => drawFormulas(g, P, A));
    })();
