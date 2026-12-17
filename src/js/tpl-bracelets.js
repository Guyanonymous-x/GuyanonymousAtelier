    /**
     * BRACELETS & BEADING (145–152) and WEAVING (94, 95, 153–155)
     * Every sheet can carry a "how to" diagram band drawn in vector cords.
     */
    const CORD_COLS = ['#d9534f', '#3a78c2', '#3c9a5a', '#e0a030', '#8a5ac8', '#2aa198'];
    const bez = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => { const t = i / (n || 16), u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; });
    // A cord with a paper-coloured halo so that drawing order shows what passes over what
    function cord(g, P, pts, col, w) {
      g.poly(pts, { c: P.paper || '#ffffff', w: (w || 1.2) + 1.1, cap: 'round', join: 'round', abs: true });
      g.poly(pts, { c: col, w: w || 1.2, cap: 'round', join: 'round', abs: true });
    }
    function arrow(g, x1, y1, x2, y2, col, size) {
      const a = Math.atan2(y2 - y1, x2 - x1), s = size || 1.8;
      g.line(x1, y1, x2, y2, { c: col || '#444444', w: 0.3, abs: true });
      g.poly([[x2, y2], [x2 - s * Math.cos(a - 0.4), y2 - s * Math.sin(a - 0.4)], [x2 - s * Math.cos(a + 0.4), y2 - s * Math.sin(a + 0.4)]], null, true, col || '#444444');
    }
    // Reserve a band at the bottom of A for diagrams; returns [chartArea, bandArea or null]
    function diagramBand(g, P, A, h, title) {
      if (!P.diagram) return [A, null];
      h = Math.min(h, A.h * 0.5);
      const D = { x: A.x, y: A.y + A.h - h, w: A.w, h };
      g.layer('How-to diagram', () => { g.rect(D.x, D.y, D.w, D.h, { c: '#999999', w: 0.25 }); g.text(title, D.x + 2, D.y + 4, { size: 2.8, bold: true }); });
      return [{ x: A.x, y: A.y, w: A.w, h: A.h - h - 5 }, { x: D.x + 2, y: D.y + 7, w: D.w - 4, h: D.h - 9 }];
    }
    // n equal step panels in D; fn(i, cx, cy, s) draws each with unit s (mm per diagram unit); captions under each
    function steps(g, D, captions, fn) {
      const n = captions.length, w = D.w / n, s = Math.min(w / 34, (D.h - 8) / 46);
      captions.forEach((cap, i) => {
        const cx = D.x + w * (i + 0.5), cy = D.y + (D.h - 8) / 2;
        g.layer('How-to diagram', () => {
          fn(i, cx, cy, s);
          // the caption is translated whole, then broken into lines; a longer translation gets smaller letters rather than a fourth line
          const words = TX(cap).split(' ');
          const wrapAt = maxC => { const lines = ['']; words.forEach(wd => { if ((lines[lines.length - 1] + ' ' + wd).trim().length > maxC) lines.push(wd); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + wd).trim(); }); return lines; };
          const maxC = Math.max(12, Math.floor(w / 1.35));
          let lines = wrapAt(maxC), sz = 2.1;
          if (lines.length > 3) { lines = wrapAt(Math.floor(maxC * 1.3)); sz = 2.1 / 1.3; }
          lines.slice(0, 3).forEach((ln, k) => g.text(I18N.mark(ln), cx, D.y + D.h - 7 + k * 2.6, { size: sz, align: 'center' }));
        });
      });
    }
    // Forward knot (mirror = backward knot) in 4 steps around centre (cx, cy), unit s
    function knotStep(g, P, i, cx, cy, s, mirror, cA, cB, quiet) {
      const m = mirror ? -1 : 1, X = v => cx + m * v * s, Y = v => cy + v * s, pt = (x, y) => [X(x), Y(y)];
      const B = [pt(5, -20), pt(5, 20)];
      if (i === 0) { // make a 4: A over B
        cord(g, P, bez(pt(12, -2), pt(14, 6), pt(4, 9), pt(-6, 7)), cA); cord(g, P, B, cB);
        cord(g, P, [pt(-5, -20)].concat(bez(pt(-5, -12), pt(-4, -6), pt(4, -6), pt(12, -2))), cA);
        g.text('A', X(-5) - m * 2, Y(-20), { size: 2.4, bold: true, align: 'center', c: cA }); g.text('B', X(5) + m * 2, Y(-20), { size: 2.4, bold: true, align: 'center', c: cB });
      } else if (i === 1) { // under B and up through the loop
        cord(g, P, bez(pt(12, -2), pt(14, 6), pt(4, 9), pt(-4, 6)), cA); cord(g, P, B, cB);
        cord(g, P, [pt(-5, -20)].concat(bez(pt(-5, -12), pt(-4, -6), pt(4, -6), pt(12, -2))), cA);
        cord(g, P, bez(pt(-4, 6), pt(-8, 2), pt(-2, -2), pt(1, -3)), cA);
        arrow(g, X(1), Y(-3), X(9), Y(-15), cA);
      } else if (i === 2) { // pull tight to the top; repeat
        cord(g, P, B, cB);
        cord(g, P, [pt(-5, -20)].concat(bez(pt(-5, -16), pt(-2, -13), pt(8, -13), pt(7, -10)), bez(pt(7, -10), pt(2, -8), pt(10, -6), pt(12, 18))), cA);
        arrow(g, X(14), Y(4), X(14), Y(-8), '#444444');
        g.text('× 2', X(-6), Y(2), { size: 3, bold: true, align: 'center' });
      } else { // result
        cord(g, P, [pt(-5, -20), pt(-5, -14)], cB); cord(g, P, [pt(5, -20), pt(5, -14)], cA);
        g.ellipse(X(0), Y(-10), 5 * s, 3.4 * s, 0, { c: '#333333', w: 0.3, abs: true }, cA);
        cord(g, P, [pt(-3, -7), pt(-5, 20)], cB); cord(g, P, [pt(3, -7), pt(5, 20)], cA);
        if (!quiet) g.text(mirror ? 'B ends on the left' : 'A ends on the right', X(0), Y(-17), { size: 2, align: 'center' });
      }
    }
    function knotSymbol(g, x, y, r, kind, col) { // forward ↘, backward ↙, fb >, bf <
      const o = { c: col || '#333333', w: 0.3, abs: true }, k = r * 0.6;
      if (kind === 'f') arrow(g, x - k, y - k, x + k, y + k, col, r * 0.5);
      else if (kind === 'b') arrow(g, x + k, y - k, x - k, y + k, col, r * 0.5);
      else if (kind === 'fb') { g.poly([[x - k, y - k], [x + k * 0.6, y], [x - k, y + k]], o); }
      else if (kind === 'bf') { g.poly([[x + k, y - k], [x - k * 0.6, y], [x + k, y + k]], o); }
    }

    /* ---------------- 145 friendship bracelet (normal / diagonal) ---------------- */
    defTemplate(145, 'friendship-normal', 'Friendship bracelet pattern (normal knots)', 'Bracelets & beading',
      'A chart for diagonal-knotted friendship bracelets: string letters along the top, offset rows of knots to colour in, an arrow in each knot for its direction, and step diagrams for the forward and backward knots.',
      [pInt('strings', 'Strings', 8, 3, 30), pInt('rows', 'Rows (0 = fill the page)', 0, 0, 300), pLen('knot', 'Knot size', 7, 3, 16),
        pSel('pattern', 'Arrows to pre-fill', 'none', [['none', 'None (blank chart)'], ['diag', 'Diagonal stripes (all forward)'], ['diagB', 'Diagonal stripes (all backward)'], ['chevron', 'Chevron (V)'], ['diamond', 'Diamonds'], ['fb', 'Forward-backward everywhere']]),
        pBool('threads', 'Show the string paths', true), pBool('letters', 'String letters', true), pBool('rowNums', 'Row numbers', true), pBool('legend', 'Knot-symbol key', true), pBool('diagram', 'How-to diagram', true)],
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 62, 'HOW TO TIE THE KNOTS  (A = the string that moves, B = the string it ties on)');
        const n = P.strings, s = P.knot, top = C.y + (P.letters ? 6 : 0) + (P.legend ? 8 : 0);
        const W = (n - 1) * s / 1, x0 = C.x + (C.w - (n - 1) * s * 0.75) / 2;
        const sx = s * 0.75; // horizontal distance between strings
        const vs = s * 0.75; // row height
        const maxRows = Math.max(1, Math.floor((C.y + C.h - top - 2) / vs));
        const rows = P.rows ? Math.min(P.rows, maxRows) : maxRows;
        void W;
        if (P.legend) [['f', 'forward'], ['b', 'backward'], ['fb', 'forward-backward'], ['bf', 'backward-forward']].forEach(([k, t], i) => { const x = C.x + i * C.w / 4 + 4; g.circle(x, C.y + 3, 2.6, { c: '#666666', w: 0.25 }); knotSymbol(g, x, C.y + 3, 2.6, k); g.text(t, x + 4, C.y + 4, { size: 2.4 }); });
        const ly = top - 2;
        if (P.letters) for (let i = 0; i < n; i++) g.text(String.fromCharCode(65 + (i % 26)), x0 + i * sx, ly, { size: 2.6, bold: true, align: 'center', c: CORD_COLS[i % CORD_COLS.length] });
        const knots = [], half = Math.floor(n / 2);
        for (let r = 0; r < rows; r++) {
          const off = r % 2, y = top + vs * (r + 0.5);
          for (let i = off; i + 1 < n; i += 2) knots.push({ r, i, x: x0 + (i + 0.5) * sx, y });
          if (P.rowNums) g.text(String(r + 1), x0 - sx, y, { size: 2, align: 'right', base: 'middle', c: '#888888' });
        }
        if (P.threads) { // zig-zag string paths between knot positions
          const segs = [];
          for (let r = 0; r < rows; r++) { const y0 = top + vs * r, y1 = y0 + vs; for (let i = 0; i < n; i++) segs.push([x0 + i * sx, y0, x0 + i * sx, y1]); }
          g.lines(segs, { c: '#dddddd', w: 0.2 });
        }
        const kindAt = (k) => {
          const pos = k.i + 0.5, mid = (n - 1) / 2;
          switch (P.pattern) {
            case 'diag': return 'f'; case 'diagB': return 'b'; case 'fb': return 'fb';
            case 'chevron': return pos <= mid ? 'f' : 'b'; // the two halves meet with a forward knot
            case 'diamond': { const band = Math.floor(k.r / (n - 1)) % 2; return (pos < mid) !== !!band ? 'f' : 'b'; }
            default: return null;
          }
        };
        g.layer('Knots', () => knots.forEach(k => { g.circle(k.x, k.y, s * 0.36, { c: '#555555', w: 0.25 }); const kind = kindAt(k); if (kind) knotSymbol(g, k.x, k.y, s * 0.36, kind, '#555555'); }));
        if (D) {
          const cap = ['1  Cross A over B to make a “4”', '2  Take A under B and up through the loop', '3  Pull A up to the top. Tie it twice', '4  The knot shows A’s colour', '5  Backward knot: the mirror image, tied to the left', '6  Forward-backward: a forward knot then a backward knot; A stays put'];
          steps(g, D, cap, (i, cx, cy, u) => {
            if (i < 4) knotStep(g, P, i, cx, cy, u, false, CORD_COLS[0], CORD_COLS[1]);
            else if (i === 4) knotStep(g, P, 1, cx, cy, u, true, CORD_COLS[0], CORD_COLS[1]);
            else { knotStep(g, P, 3, cx - 6 * u, cy, u * 0.7, false, CORD_COLS[0], CORD_COLS[1], true); arrow(g, cx - 1 * u, cy, cx + 3 * u, cy); knotStep(g, P, 3, cx + 9 * u, cy, u * 0.7, true, CORD_COLS[1], CORD_COLS[0], true); }
          });
        }
        return `${n} strings, ${rows} rows (${knots.length} knots) on this sheet. In embroidery floss each row adds about 3 mm, so a 16 cm bracelet takes about 55 rows. Cut each string about 4 × the finished length plus 30 cm for ties (about 95 cm for 16 cm).`;
      });

    /* ---------------- 146 alpha friendship bracelet ---------------- */
    defTemplate(146, 'friendship-alpha', 'Friendship bracelet pattern (alpha)', 'Bracelets & beading',
      'An alpha-pattern grid for letters and pictures: each square is one knot. Base strings run straight down; a working string ties across each row. Includes diagrams of an alpha row and of changing colour.',
      [pInt('cols', 'Knots across (base strings)', 14, 4, 40), pInt('rows', 'Rows (0 = fill the page)', 0, 0, 400), pLen('cell', 'Square size', 5, 2.5, 12), pNum('aspect', 'Knot shape (width ÷ height)', 1.2, 0.8, 1.6, 0.05),
        pInt('every', 'Heavier line every', 5, 0, 20), pBool('nums', 'Row and column numbers', true), pBool('diagram', 'How-to diagram', true)],
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 56, 'HOW ALPHA WORKS');
        const cw = P.cell * P.aspect, ch = P.cell, maxR = Math.max(1, Math.floor((C.h - 6) / ch)), rows = P.rows ? Math.min(P.rows, maxR) : maxR;
        const cols = Math.min(P.cols, Math.floor((C.w - 10) / cw));
        const x0 = C.x + (C.w - cols * cw) / 2, y0 = C.y + 5;
        const minor = [], major = [];
        for (let i = 0; i <= cols; i++) (P.every && i % P.every === 0 ? major : minor).push([x0 + i * cw, y0, x0 + i * cw, y0 + rows * ch]);
        for (let j = 0; j <= rows; j++) (P.every && j % P.every === 0 ? major : minor).push([x0, y0 + j * ch, x0 + cols * cw, y0 + j * ch]);
        g.layer('Grid', () => { g.lines(minor, { c: '#aaaaaa', w: 0.15 }); g.lines(major, { c: '#555555', w: 0.3 }); });
        if (P.nums) { for (let i = 0; i < cols; i += Math.max(1, P.every || 1)) g.text(String(i + 1), x0 + (i + 0.5) * cw, y0 - 1.2, { size: 1.8, align: 'center', c: '#888888' }); for (let j = 0; j < rows; j += Math.max(1, P.every || 1)) g.text(String(j + 1), x0 - 1.5, y0 + (j + 0.5) * ch, { size: 1.8, align: 'right', base: 'middle', c: '#888888' }); }
        if (D) steps(g, D, ['1  Base strings hang straight down and never move', '2  The working string ties a forward knot (twice) on each base string, left to right', '3  Next row: backward knots on each base string, right to left', '4  To change colour, swap in a different working string for that knot'], (i, cx, cy, u) => {
          const bases = [-12, -4, 4, 12].map(v => cx + v * u);
          if (i === 0) bases.forEach(x => cord(g, P, [[x, cy - 18 * u], [x, cy + 18 * u]], CORD_COLS[1]));
          else {
            bases.forEach(x => cord(g, P, [[x, cy - 18 * u], [x, cy + 18 * u]], CORD_COLS[1]));
            const rowsN = i === 1 ? 1 : 2;
            for (let r = 0; r < rowsN; r++) {
              const y = cy - 8 * u + r * 8 * u;
              bases.forEach((x, k) => { const col = i === 3 && k === 2 ? CORD_COLS[3] : CORD_COLS[0]; g.ellipse(x, y, 3.4 * u, 2.4 * u, 0, { c: '#333333', w: 0.25, abs: true }, col); });
            }
            if (i === 1) arrow(g, cx - 15 * u, cy - 1 * u, cx + 15 * u, cy - 1 * u, CORD_COLS[0]);
            if (i === 2) arrow(g, cx + 15 * u, cy + 7 * u, cx - 15 * u, cy + 7 * u, CORD_COLS[0]);
            if (i === 3) { cord(g, P, [[bases[2] - 2 * u, cy - 18 * u], [bases[2] - 2 * u, cy - 10 * u]], CORD_COLS[3], 0.9); g.text('new colour', bases[2], cy + 14 * u, { size: 2, align: 'center', c: CORD_COLS[3] }); }
          }
        });
        return `${cols} × ${rows} knots (${cols + 1} strings: ${cols} base strings + 1 working string, plus extra working colours). One square = one knot.`;
      });

    /* ---------------- 147 bead loom bracelet ---------------- */
    const BEADS = { delica11: ['Delica 11/0 cylinder', 1.6, 1.3], seed15: ['Seed bead 15/0', 1.5, 1.0], seed11: ['Seed bead 11/0', 2.0, 1.5], seed8: ['Seed bead 8/0', 3.0, 2.3], seed6: ['Seed bead 6/0', 4.0, 3.0] };
    function beadDims(P) { const b = BEADS[P.bead] || BEADS.delica11; return { name: b[0], w: b[1] * P.chartScale, h: b[2] * P.chartScale, rw: b[1], rh: b[2] }; }
    const BEAD_PARAMS = [pSel('bead', 'Bead', 'delica11', Object.keys(BEADS).map(k => [k, BEADS[k][0] + ` (${BEADS[k][1]} × ${BEADS[k][2]} mm)`])), pNum('chartScale', 'Chart scale (× real bead size)', 3, 1, 8, 0.25, '×'), pLen('wrist', 'Bracelet length (without clasp)', 160, 60, 250)];
    defTemplate(147, 'bead-loom', 'Bead loom bracelet chart', 'Bracelets & beading',
      'A loom-beading chart: one cell per bead, warp threads marked between the columns, the bracelet length worked out from the bead size, and a diagram of how the weft carries each row of beads.',
      [pInt('across', 'Beads across', 11, 3, 40)].concat(BEAD_PARAMS, [pBool('warps', 'Show warp threads', true), pInt('every', 'Heavier line every', 10, 0, 50), pBool('diagram', 'How-to diagram', true)]),
      (g, P, A, local, ctx) => {
        const [C, D] = diagramBand(g, P, A, 58, 'HOW LOOM BEADING WORKS');
        const b = beadDims(P), totalRows = Math.ceil(P.wrist / b.rh), perPage = Math.max(1, Math.floor((C.h - 6) / b.h));
        const cols = P.across, x0 = C.x + (C.w - cols * b.w) / 2, start = local * perPage, nRows = Math.min(perPage, totalRows - start), y0 = C.y + 5;
        const segs = [], maj = [];
        if (nRows <= 0) return `All ${totalRows} rows fit on the earlier pages; this page is spare.`;
        g.layer('Beads', () => {
          for (let r = 0; r < nRows; r++) for (let c = 0; c < cols; c++) g.poly(roundPoly([[x0 + c * b.w + 0.15, y0 + r * b.h + 0.15], [x0 + (c + 1) * b.w - 0.15, y0 + r * b.h + 0.15], [x0 + (c + 1) * b.w - 0.15, y0 + (r + 1) * b.h - 0.15], [x0 + c * b.w + 0.15, y0 + (r + 1) * b.h - 0.15]], Math.min(b.w, b.h) * 0.25), { c: '#888888', w: 0.15 });
          for (let r = 0; r <= nRows; r++) if (P.every && (start + r) % P.every === 0) maj.push([x0 - 2, y0 + r * b.h, x0 + cols * b.w + 2, y0 + r * b.h]);
          g.lines(maj, { c: '#333333', w: 0.3 });
        });
        if (P.warps) { for (let c = 0; c <= cols; c++) segs.push([x0 + c * b.w, y0 - 3, x0 + c * b.w, y0 + nRows * b.h + 3]); g.layer('Warps', () => g.lines(segs, { c: '#3a78c2', w: 0.15, dash: [0.8, 0.8] })); }
        for (let r = 0; r < nRows; r += 10) g.text(String(start + r + 1), x0 - 3, y0 + (r + 0.5) * b.h, { size: 1.9, align: 'right', base: 'middle', c: '#888888' });
        if (D) steps(g, D, ['1  Warp the loom with one more thread than beads across', '2  String a row of beads and push them up between the warps from underneath', '3  Pass the needle back through the beads, above the warps', '4  Repeat row by row; the chart reads one row per pass'], (i, cx, cy, u) => {
          const ws = [-12, -7, -2, 3, 8, 13].map(v => cx + v * u), bead = (x, y) => g.poly(roundPoly([[x - 2 * u, y - 1.6 * u], [x + 2 * u, y - 1.6 * u], [x + 2 * u, y + 1.6 * u], [x - 2 * u, y + 1.6 * u]], 0.8 * u), { c: '#555555', w: 0.25, abs: true }, true, '#f0c040');
          if (i === 0) ws.forEach(x => cord(g, P, [[x, cy - 18 * u], [x, cy + 18 * u]], CORD_COLS[1], 0.6));
          else {
            const y = cy;
            if (i >= 1) { cord(g, P, [[cx - 20 * u, y + 0.2 * u], [cx + 17 * u, y + 0.2 * u]], CORD_COLS[0], 0.6); }
            ws.forEach(x => cord(g, P, [[x, cy - 18 * u], [x, cy + 18 * u]], CORD_COLS[1], 0.6));
            for (let k = 0; k < 5; k++) bead((ws[k] + ws[k + 1]) / 2, y);
            if (i >= 2) { cord(g, P, [[cx + 17 * u, y + 0.2 * u]].concat(bez([cx + 17 * u, y], [cx + 20 * u, y - 1 * u], [cx + 20 * u, y - 3 * u], [cx + 16 * u, y - 0.5 * u], 8), [[cx - 20 * u, y - 0.5 * u]]), CORD_COLS[0], 0.5); arrow(g, cx + 2 * u, y - 5 * u, cx - 10 * u, y - 5 * u, CORD_COLS[0]); }
            if (i === 3) for (let r = 1; r <= 3; r++) for (let k = 0; k < 5; k++) bead((ws[k] + ws[k + 1]) / 2, y + r * 3.6 * u);
            if (i === 1) arrow(g, cx - 2 * u, y + 8 * u, cx - 2 * u, y + 2.5 * u, '#444444');
          }
        });
        return `${b.name}: ${cols} × ${totalRows} beads for ${fmtLen(P.wrist, P)} (${cols * totalRows} beads, ${cols + 1} warp threads). Real width ${fmtLen(cols * b.rw, P)}. Page ${local + 1} shows rows ${start + 1}–${start + nRows}.`;
      }, { pages: P => { const b = BEADS[P.bead] || BEADS.delica11; const h = b[2] * P.chartScale; const rows = Math.ceil(P.wrist / b[2]); const usable = pageDims(P)[1] - P.mt - P.mb - (P.diagram ? 75 : 20) - (P.header && P.header !== 'none' ? 25 : 0); return Math.ceil(rows / Math.max(1, Math.floor(usable / h))); } });

    /* ---------------- 148 peyote / brick bracelet ---------------- */
    defTemplate(148, 'peyote-bracelet', 'Peyote / brick stitch bracelet chart', 'Bracelets & beading',
      'Offset bead charts: peyote (columns shifted half a bead) or brick stitch (rows shifted half a bead), with a thread-path diagram for the stitch.',
      [pSel('stitch', 'Stitch', 'peyote', [['peyote', 'Peyote (even count)'], ['peyoteOdd', 'Peyote (odd count)'], ['brick', 'Brick stitch']]), pInt('across', 'Beads across', 10, 3, 40)].concat(BEAD_PARAMS, [pBool('diagram', 'How-to diagram', true)]),
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 58, P.stitch === 'brick' ? 'HOW BRICK STITCH WORKS' : 'HOW PEYOTE STITCH WORKS');
        const raw = BEADS[P.bead] || BEADS.delica11, k = P.chartScale;
        const brick = P.stitch === 'brick';
        // peyote: beads stand upright (hole vertical) in columns; brick: beads lie sideways in rows
        const bw = (brick ? raw[1] : raw[2]) * k, bh = (brick ? raw[2] : raw[1]) * k;
        const cols = P.across, x0 = C.x + (C.w - (cols + 0.5) * bw) / 2, y0 = C.y + 4;
        const rows = Math.max(1, Math.floor((C.h - 6) / bh) - 1);
        const cells = [];
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
          const x = x0 + c * bw + (brick && r % 2 ? bw / 2 : 0), y = y0 + r * bh + (!brick && c % 2 ? bh / 2 : 0);
          cells.push(roundPoly([[x + 0.15, y + 0.15], [x + bw - 0.15, y + 0.15], [x + bw - 0.15, y + bh - 0.15], [x + 0.15, y + bh - 0.15]], Math.min(bw, bh) * 0.25));
        }
        g.layer('Beads', () => cells.forEach(p => g.poly(p, { c: '#888888', w: 0.15 })));
        const realLen = brick ? rows * raw[2] : rows * raw[1];
        if (D) steps(g, D, brick ? ['1  Make a ladder of beads for the first row', '2  Pick up two beads; pass under the thread between ladder beads and back up the second bead', '3  Then one bead at a time: under the next thread loop, back up through the bead', '4  Each row sits half a bead over from the one below'] :
          ['1  String the first two rows together (one bead for each square across)', '2  Pick up a bead, skip a bead, go through the next “up” bead', '3  At the end of the row turn and work back the same way', '4  Beads lock together in columns, offset by half a bead'], (i, cx, cy, u) => {
          const bead = (x, y, up) => g.poly(roundPoly(brick ? [[x - 2.2 * u, y - 1.6 * u], [x + 2.2 * u, y - 1.6 * u], [x + 2.2 * u, y + 1.6 * u], [x - 2.2 * u, y + 1.6 * u]] : [[x - 1.6 * u, y - 2.2 * u], [x + 1.6 * u, y - 2.2 * u], [x + 1.6 * u, y + 2.2 * u], [x - 1.6 * u, y + 2.2 * u]], 0.7 * u), { c: '#555555', w: 0.25, abs: true }, true, up ? '#f0c040' : '#c8d8ec');
          if (!brick) {
            const xs = [-10, -6, -2, 2, 6, 10].map(v => cx + v * u);
            xs.forEach((x, k2) => bead(x, cy + (k2 % 2 ? 2.4 : 0) * u + 4 * u, false));
            if (i >= 1) { const path = []; xs.forEach((x, k2) => { if (k2 % 2 === 0) { bead(x, cy - 0.4 * u, true); } }); xs.forEach((x, k2) => { if (k2 % 2 === 0) path.push([x - 1.6 * u, cy - 0.4 * u], [x + 1.6 * u, cy - 0.4 * u]); else path.push([x, cy + 4 * u - 2.2 * u]); }); cord(g, P, path, CORD_COLS[0], 0.5); arrow(g, cx + 10 * u, cy - 6 * u, cx + 14 * u, cy - 6 * u, CORD_COLS[0]); }
            if (i >= 2) xs.forEach((x, k2) => { if (k2 % 2) bead(x, cy - 4 * u, true); });
            if (i === 3) { for (let r = 1; r <= 2; r++) xs.forEach((x, k2) => bead(x, cy - 4 * u - r * 4.4 * u + (k2 % 2 ? 2.2 : 0) * u, false)); }
          } else {
            const xs = [-9, -4.5, 0, 4.5, 9].map(v => cx + v * u);
            xs.forEach(x => bead(x, cy + 6 * u, false));
            if (i >= 1) { [xs[0] + 2.25 * u, xs[1] + 2.25 * u].forEach(x => bead(x, cy + 2.6 * u, true)); cord(g, P, bez([xs[1] + 2.25 * u, cy + 1 * u], [xs[1] + 2.25 * u, cy + 6 * u], [xs[1] + 3 * u, cy + 6 * u], [xs[1] + 2.3 * u, cy + 1 * u], 10), CORD_COLS[0], 0.5); }
            if (i >= 2) [xs[2] + 2.25 * u, xs[3] + 2.25 * u].forEach(x => bead(x, cy + 2.6 * u, true));
            if (i === 3) xs.slice(0, 4).forEach(x => bead(x, cy - 0.8 * u, false));
          }
        });
        return `${cols} beads across, ${rows} ${brick ? 'rows' : 'beads down each column'} on this page (about ${fmtLen(realLen, P)} of real beadwork; ${fmtLen(P.wrist, P)} needs ${Math.ceil(P.wrist / (brick ? raw[2] : raw[1] / 2))} ${brick ? 'rows' : 'peyote rows'}).`;
      });

    /* ---------------- 149 stretch / strung bracelet planner ---------------- */
    defTemplate(149, 'stretch-bracelet', 'Stretch / strung bead bracelet planner', 'Bracelets & beading',
      'Works out how many beads fit your wrist, then draws the bracelet at full size as a ring of bead circles to colour in, plus a straight strand for laying out, and a diagram of the surgeon’s knot.',
      [pLen('wrist', 'Wrist measurement', 160, 100, 240), pLen('ease', 'Ease (extra length for comfort)', 12, 0, 40), pLen('bead', 'Bead diameter', 8, 2, 20), pInt('extra', 'Spacer beads between main beads', 0, 0, 3), pLen('spacer', 'Spacer bead size', 3, 1, 8), pBool('strand', 'Straight strand too', true), pBool('diagram', 'How-to diagram', true)],
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 52, 'TIE A SURGEON’S KNOT');
        const unit = P.bead + P.extra * P.spacer, L = P.wrist + P.ease, n = Math.max(3, Math.round(L / unit)), real = n * unit;
        const R = real / TAU, cx = C.x + C.w / 2, cy = C.y + Math.min(C.h / 2, R + P.bead + 8);
        g.layer('Ring', () => {
          g.circle(cx, cy, R, { c: '#cccccc', w: 0.15, dash: [1, 1] });
          let ang = -Math.PI / 2;
          for (let i = 0; i < n; i++) {
            const step = (s2) => s2 / R;
            const a1 = ang + step(P.bead / 2); g.circle(cx + R * Math.cos(a1), cy + R * Math.sin(a1), P.bead / 2, { c: '#555555', w: 0.25 }); ang = a1 + step(P.bead / 2);
            for (let k = 0; k < P.extra; k++) { const a2 = ang + step(P.spacer / 2); g.circle(cx + R * Math.cos(a2), cy + R * Math.sin(a2), P.spacer / 2, { c: '#888888', w: 0.2 }); ang = a2 + step(P.spacer / 2); }
          }
        });
        g.text(`${n} beads`, cx, cy, { size: 4, bold: true, align: 'center', base: 'middle' });
        g.text(`full size: ${fmtLen(real, P)} round`, cx, cy + 5, { size: 2.4, align: 'center', base: 'middle' });
        if (P.strand) {
          const y = cy + R + P.bead + 6; let x = C.x + 4, row = 0;
          for (let i = 0; i < n; i++) {
            const need = unit; if (x + need > C.x + C.w - 2) { row++; x = C.x + 4; }
            const yy = y + row * (P.bead + 4); if (yy + P.bead / 2 > C.y + C.h) break;
            g.circle(x + P.bead / 2, yy, P.bead / 2, { c: '#555555', w: 0.25 }); x += P.bead;
            for (let k = 0; k < P.extra; k++) { g.circle(x + P.spacer / 2, yy, P.spacer / 2, { c: '#888888', w: 0.2 }); x += P.spacer; }
          }
        }
        if (D) steps(g, D, ['1  Cross the left end over the right', '2  Wrap it round twice (a double overhand)', '3  Then right over left, once', '4  Pull tight, add a drop of glue and hide the knot inside a bead'], (i, cx2, cy2, u) => {
          const twist = (turns, x0, x1, y) => { const pts1 = [], pts2 = []; for (let k = 0; k <= 40; k++) { const t = k / 40, x = x0 + (x1 - x0) * t, ph = t * turns * Math.PI; pts1.push([x, y + 3 * u * Math.sin(ph)]); pts2.push([x, y - 3 * u * Math.sin(ph)]); } return [pts1, pts2]; };
          if (i === 0) { cord(g, P, [[cx2 - 14 * u, cy2 + 12 * u], [cx2 + 8 * u, cy2 - 8 * u]], CORD_COLS[0]); cord(g, P, [[cx2 + 14 * u, cy2 + 12 * u], [cx2 - 8 * u, cy2 - 8 * u]], CORD_COLS[1]); }
          else {
            const turns = i === 1 ? 4 : 6, [p1, p2] = twist(turns, cx2 - 12 * u, cx2 + 12 * u, cy2);
            // draw alternating segments so the cords wrap over and under each other
            const seg = 40 / turns;
            for (let k = 0; k < turns; k++) { const a = Math.round(k * seg), b2 = Math.round((k + 1) * seg) + 1; const top = k % 2 ? p1 : p2, bot = k % 2 ? p2 : p1; cord(g, P, bot.slice(a, b2), bot === p1 ? CORD_COLS[0] : CORD_COLS[1]); cord(g, P, top.slice(a, b2), top === p1 ? CORD_COLS[0] : CORD_COLS[1]); }
            cord(g, P, [[cx2 - 12 * u, cy2], [cx2 - 18 * u, cy2 + 10 * u]], CORD_COLS[0]); cord(g, P, [[cx2 + 12 * u, cy2], [cx2 + 18 * u, cy2 + 10 * u]], CORD_COLS[1]);
            if (i === 3) { arrow(g, cx2 - 13 * u, cy2 - 8 * u, cx2 - 19 * u, cy2 - 8 * u); arrow(g, cx2 + 13 * u, cy2 - 8 * u, cx2 + 19 * u, cy2 - 8 * u); }
          }
        });
        return `${n} × ${fmtLen(P.bead, P)} beads${P.extra ? ` with ${P.extra} × ${fmtLen(P.spacer, P)} spacer${P.extra > 1 ? 's' : ''} after each` : ''} = ${fmtLen(real, P)} (wrist ${fmtLen(P.wrist, P)} + ${fmtLen(P.ease, P)} ease). Cut about ${fmtLen(real + 100, P)} of elastic cord.`;
      });

    /* ---------------- 150 kumihimo ---------------- */
    defTemplate(150, 'kumihimo', 'Kumihimo braid planner', 'Bracelets & beading',
      'A full-size foam disc layout with numbered slots and start positions for the round (kongo) braid, a braid chart to colour, and a diagram of the three-move sequence.',
      [pInt('slots', 'Slots on the disc', 32, 16, 64), pLen('disc', 'Disc diameter', 150, 80, 200), pSel('warps', 'Threads', '8', [['8', '8 threads'], ['16', '16 threads']]), pInt('chartRows', 'Braid chart rows', 40, 8, 120), pBool('diagram', 'How-to diagram', true)],
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 54, 'THE ROUND BRAID: REPEAT THESE MOVES');
        const R = Math.min(P.disc / 2, C.h / 2 - 2, C.w * 0.32), cx = C.x + R + 2, cy = C.y + R + 2, n = P.slots, nw = +P.warps;
        g.layer('Disc', () => {
          g.circle(cx, cy, R, { c: '#333333', w: 0.4 }); g.circle(cx, cy, R * 0.12, { c: '#333333', w: 0.3 });
          const segs = [];
          for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + 0.5) * TAU / n; segs.push([cx + R * 0.82 * Math.cos(a), cy + R * 0.82 * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a)]); g.text(String(i + 1), cx + R * 0.74 * Math.cos(a - TAU / n / 2), cy + R * 0.74 * Math.sin(a - TAU / n / 2), { size: Math.min(2.4, R / 20), align: 'center', base: 'middle', c: '#888888' }); }
          g.lines(segs, { c: '#333333', w: 0.3 });
          // start positions: pairs either side of N, E, S, W
          const per = nw / 4;
          [0, 1, 2, 3].forEach(q => { for (let k = 0; k < per; k++) { const off = k - per / 2 + 0.5, a = -Math.PI / 2 + q * Math.PI / 2 + off * TAU / n * 1; g.circle(cx + R * 0.9 * Math.cos(a), cy + R * 0.9 * Math.sin(a), Math.min(1.4, R / 40), null, CORD_COLS[(q * per + k) % 4]); } });
          ['N', 'E', 'S', 'W'].forEach((t, q) => { const a = -Math.PI / 2 + q * Math.PI / 2; g.text(t, cx + (R + 3) * Math.cos(a), cy + (R + 3) * Math.sin(a), { size: 2.6, bold: true, align: 'center', base: 'middle' }); });
        });
        // braid chart: a spiral grid of nw/2 columns, offset every row
        const cols = nw / 2, chartX = cx + R + 12, cw = Math.min(6, (C.x + C.w - chartX) / (cols + 1)), rows = Math.min(P.chartRows, Math.floor((C.h - 6) / (cw * 0.6)));
        g.layer('Braid chart', () => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g.ellipse(chartX + (c + (r % 2) * 0.5 + 0.5) * cw, C.y + 4 + r * cw * 0.6, cw * 0.48, cw * 0.36, 0.5, { c: '#888888', w: 0.15 }); });
        g.text('braid chart (colour each thread’s path)', chartX, C.y + 1, { size: 2.2, italic: true });
        if (D) steps(g, D, ['1  Bottom-right thread up to the top, to the right of the top pair', '2  Top-left thread down to the bottom, to the left of the bottom pair', '3  Turn the disc a quarter turn clockwise', '4  Repeat; the braid grows down through the centre hole'], (i, cx2, cy2, u) => {
          const r = 16 * u; g.circle(cx2, cy2, r, { c: '#333333', w: 0.3, abs: true }); g.circle(cx2, cy2, 2 * u, { c: '#333333', w: 0.25, abs: true });
          const dot = (ang, col) => g.circle(cx2 + r * 0.85 * Math.cos(ang), cy2 + r * 0.85 * Math.sin(ang), 1.2 * u, null, col);
          const N = -Math.PI / 2, S = Math.PI / 2, d = 0.18;
          [[N - d, 0], [N + d, 1], [S - d, 2], [S + d, 3], [0 - d, 1], [0 + d, 0], [Math.PI - d, 3], [Math.PI + d, 2]].forEach(([a, c]) => dot(a, CORD_COLS[c]));
          if (i === 0) arrow(g, cx2 + r * 0.85 * Math.cos(S - d), cy2 + r * 0.85 * Math.sin(S - d), cx2 + r * 0.85 * Math.cos(N + 2 * d), cy2 + r * 0.85 * Math.sin(N + 2 * d), '#c0504d');
          if (i === 1) arrow(g, cx2 + r * 0.85 * Math.cos(N - d), cy2 + r * 0.85 * Math.sin(N - d), cx2 + r * 0.85 * Math.cos(S + 2 * d), cy2 + r * 0.85 * Math.sin(S + 2 * d), '#c0504d');
          if (i === 2) { const pts = []; for (let k = 0; k <= 20; k++) { const a = -Math.PI / 4 + k / 20 * Math.PI / 2; pts.push([cx2 + (r + 3 * u) * Math.cos(a), cy2 + (r + 3 * u) * Math.sin(a)]); } g.poly(pts, { c: '#c0504d', w: 0.35, abs: true }); arrow(g, pts[18][0], pts[18][1], pts[20][0], pts[20][1], '#c0504d'); }
          if (i === 3) g.text('↓ braid', cx2, cy2 + r + 4 * u, { size: 2.2, align: 'center' });
        });
        return `${n}-slot disc, ${fmtLen(R * 2, P)} across; ${nw} threads start in pairs either side of N, E, S and W. Each thread needs about 3 × the finished length.`;
      });

    /* ---------------- 151 macramé / square-knot bracelet ---------------- */
    defTemplate(151, 'macrame-bracelet', 'Macramé square-knot bracelet planner', 'Bracelets & beading',
      'Full-size strips for planning square-knot (Shamballa-style) bracelets: knot boxes, bead positions and a sliding-clasp end, with a step diagram of the square knot.',
      [pLen('wrist', 'Bracelet length', 170, 100, 250), pLen('knotLen', 'Length of one square knot', 4, 2, 10), pLen('width', 'Bracelet width', 10, 4, 30), pInt('beadEvery', 'Bead after every n knots (0 = none)', 4, 0, 20), pLen('bead', 'Bead size', 8, 3, 16), pInt('strips', 'Planning strips', 3, 1, 6), pBool('diagram', 'How-to diagram', true)],
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 54, 'THE SQUARE KNOT (two half knots, left then right)');
        const gap = (C.h - 4) / P.strips;
        let knots = 0, beads = 0;
        for (let s = 0; s < P.strips; s++) {
          const y = C.y + 4 + s * gap + gap / 2, scale = Math.min(1, (C.w - 10) / P.wrist), x0 = C.x + 5;
          let x = 0; knots = 0; beads = 0; let k = 0;
          g.line(x0, y, x0 + P.wrist * scale, y, { c: '#cccccc', w: 0.2, dash: [1, 1] });
          while (x + P.knotLen <= P.wrist) {
            if (P.beadEvery && k && k % P.beadEvery === 0 && x + P.bead <= P.wrist) { g.circle(x0 + (x + P.bead / 2) * scale, y, P.bead / 2 * scale, { c: '#555555', w: 0.25 }); x += P.bead; beads++; k = 0; continue; }
            g.rect(x0 + x * scale, y - P.width / 2 * scale, P.knotLen * scale, P.width * scale, { c: '#888888', w: 0.2 }); x += P.knotLen; knots++; k++;
          }
          if (s === 0) g.text(scale < 1 ? `strip shown at ${Math.round(scale * 100)}%` : 'full size', x0, y - P.width / 2 - 2, { size: 2, italic: true, c: '#888888' });
        }
        if (D) steps(g, D, ['1  Left cord over the two core cords, making a “4”', '2  Right cord over the left tail, under the core and up through the loop', '3  Pull tight: that is a half knot', '4  Repeat starting from the right; together they make one square knot'], (i, cx, cy, u) => {
          const core = [[cx - 2 * u, cy - 18 * u, cx - 2 * u, cy + 18 * u], [cx + 2 * u, cy - 18 * u, cx + 2 * u, cy + 18 * u]];
          const m = i === 3 ? -1 : 1, X = v => cx + m * v * u, Y = v => cy + v * u;
          if (i === 0 || i === 3) { core.forEach(c => cord(g, P, [[c[0], c[1]], [c[2], c[3]]], '#999999')); cord(g, P, [[X(-8), Y(-18)]].concat(bez([X(-8), Y(-10)], [X(-6), Y(-2)], [X(6), Y(0)], [X(12), Y(8)])), CORD_COLS[0]); cord(g, P, [[X(8), Y(-18)], [X(8), Y(-6)]], CORD_COLS[1]); }
          else if (i === 1) {
            const red = [[X(-8), Y(-18)]].concat(bez([X(-8), Y(-10)], [X(-6), Y(-2)], [X(6), Y(0)], [X(12), Y(9)]));
            cord(g, P, [[X(9), Y(7)], [X(-9), Y(7)]], CORD_COLS[1]); // behind the core
            core.forEach(c => cord(g, P, [[c[0], c[1]], [c[2], c[3]]], '#999999'));
            cord(g, P, red, CORD_COLS[0]);
            cord(g, P, [[X(8), Y(-18)]].concat(bez([X(8), Y(-8)], [X(9), Y(0)], [X(13), Y(4)], [X(9), Y(7)])), CORD_COLS[1]); // over the red tail
            cord(g, P, bez([X(-9), Y(7)], [X(-13), Y(5)], [X(-9), Y(-1)], [X(-5), Y(-3)]), CORD_COLS[1]); // up through the loop
            arrow(g, X(-5), Y(-3), X(-11), Y(-12), CORD_COLS[1]);
          } else { core.forEach(c => cord(g, P, [[c[0], c[1]], [c[2], c[3]]], '#999999')); g.rect(X(-6), Y(-12), 12 * u, 5 * u, { c: '#333333', w: 0.25, abs: true }, CORD_COLS[0]); cord(g, P, [[X(-6), Y(-9)], [X(-10), Y(14)]], CORD_COLS[1]); cord(g, P, [[X(6), Y(-9)], [X(10), Y(14)]], CORD_COLS[0]); }
        });
        return `${knots} square knots${beads ? ` and ${beads} beads` : ''} for ${fmtLen(P.wrist, P)}. Working cords need about 4 × the length; core cords 1 × plus ties.`;
      });

    /* ---------------- 90 general beading grid ---------------- */
    defTemplate(90, 'bead-graph', 'Beading graph (loom, peyote, brick, square)', 'Bracelets & beading',
      'A whole page of bead cells for any project, in loom (square), peyote (offset columns), brick (offset rows) or herringbone (paired, angled) layouts, at true bead proportions.',
      [pSel('layout', 'Layout', 'loom', [['loom', 'Loom / square stitch'], ['peyote', 'Peyote'], ['brick', 'Brick'], ['herring', 'Herringbone']])].concat(BEAD_PARAMS.slice(0, 2), [pInt('every', 'Heavier guide every', 10, 0, 50)]),
      (g, P, A) => {
        const raw = BEADS[P.bead] || BEADS.delica11, k = P.chartScale, lay = P.layout;
        const bw = (lay === 'peyote' ? raw[2] : raw[1]) * k, bh = (lay === 'peyote' ? raw[1] : raw[2]) * k;
        const cols = Math.floor((A.w - bw) / bw), rows = Math.floor((A.h - bh) / bh), cells = [];
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
          let x = A.x + c * bw, y = A.y + r * bh, rot = 0;
          if (lay === 'peyote' && c % 2) y += bh / 2;
          if (lay === 'brick' && r % 2) x += bw / 2;
          if (lay === 'herring') rot = (c % 2 ? -1 : 1) * 0.35;
          if (rot) { const cx = x + bw / 2, cy = y + bh / 2; cells.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b2]) => { const px = a * bw * 0.4, py = b2 * bh * 0.45; return [cx + px * Math.cos(rot) - py * Math.sin(rot), cy + px * Math.sin(rot) + py * Math.cos(rot)]; }).concat([[0, 0]]).slice(0, 4)); }
          else cells.push([[x + 0.15, y + 0.15], [x + bw - 0.15, y + 0.15], [x + bw - 0.15, y + bh - 0.15], [x + 0.15, y + bh - 0.15]]);
        }
        g.layer('Beads', () => cells.forEach(p => g.poly(roundPoly(p, Math.min(bw, bh) * 0.22), { c: '#999999', w: 0.15 })));
        if (P.every) { const segs = []; for (let c = 0; c <= cols; c += P.every) segs.push([A.x + c * bw, A.y - 1, A.x + c * bw, A.y + rows * bh + 1]); for (let r = 0; r <= rows; r += P.every) segs.push([A.x - 1, A.y + r * bh, A.x + cols * bw + 1, A.y + r * bh]); g.lines(segs, { c: '#3a78c2', w: 0.2 }); }
        return `${cols} × ${rows} ${raw[0]} cells (${fmtLen(cols * raw[1], P)} × ${fmtLen(rows * raw[2], P)} of real beadwork).`;
      });

    /* ---------------- 94 weaving draft ---------------- */
    const DRAFTS = {
      none: null,
      plain: { thread: i => i % 2, tie: [[1, 0], [0, 1]], treadle: j => j % 2, shafts: 2, treadles: 2 },
      twill: { thread: i => i % 4, tie: [[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 0, 0, 1]], treadle: j => j % 4, shafts: 4, treadles: 4 },
      point: { thread: i => { const k = i % 6; return k < 4 ? k : 6 - k; }, tie: [[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 0, 0, 1]], treadle: j => { const k = j % 6; return k < 4 ? k : 6 - k; }, shafts: 4, treadles: 4 },
      basket: { thread: i => Math.floor(i / 2) % 2, tie: [[1, 0], [0, 1]], treadle: j => Math.floor(j / 2) % 2, shafts: 2, treadles: 2 },
      rosepath: { thread: i => [0, 1, 2, 3, 2, 1, 0, 3][i % 8], tie: [[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 0, 0, 1]], treadle: j => [0, 1, 2, 3, 2, 1, 0, 3][j % 8], shafts: 4, treadles: 4 }
    };
    defTemplate(94, 'weaving-draft', 'Weaving draft paper', 'Weaving',
      'A four-part loom draft: threading (top), tie-up (top corner), treadling (side) and the drawdown that shows the cloth. Choose an example to fill it in and see how the parts work together.',
      [pInt('shafts', 'Shafts', 4, 2, 16), pInt('treadles', 'Treadles', 4, 2, 16), pLen('cell', 'Square size', 4, 2, 8), pSel('example', 'Fill in an example', 'twill', [['none', 'None (blank draft)'], ['plain', 'Plain weave'], ['basket', 'Basket weave'], ['twill', '2/2 twill'], ['point', 'Point twill'], ['rosepath', 'Rosepath']]), pBool('labels', 'Part labels', true), pInt('every', 'Heavier line every', 4, 0, 16)],
      (g, P, A) => {
        const ex = DRAFTS[P.example], s = P.cell, sh = ex ? Math.max(P.shafts, ex.shafts) : P.shafts, tr = ex ? Math.max(P.treadles, ex.treadles) : P.treadles;
        const gap = s, ends = Math.floor((A.w - tr * s - gap - 2) / s), picks = Math.floor((A.h - sh * s - gap - 8) / s);
        const X0 = A.x, Y0 = A.y + 6, dX = X0, dY = Y0 + sh * s + gap, tX = X0 + ends * s + gap;
        const grid = (x, y, nx, ny) => { const mi = [], ma = []; for (let i = 0; i <= nx; i++) (P.every && i % P.every === 0 ? ma : mi).push([x + i * s, y, x + i * s, y + ny * s]); for (let j = 0; j <= ny; j++) (P.every && j % P.every === 0 ? ma : mi).push([x, y + j * s, x + nx * s, y + j * s]); g.lines(mi, { c: '#aaaaaa', w: 0.12 }); g.lines(ma, { c: '#555555', w: 0.25 }); };
        g.layer('Grids', () => { grid(X0, Y0, ends, sh); grid(tX, Y0, tr, sh); grid(dX, dY, ends, picks); grid(tX, dY, tr, picks); });
        if (P.labels) { g.text('THREADING', X0, Y0 - 1.5, { size: 2.4, bold: true }); g.text('TIE-UP', tX, Y0 - 1.5, { size: 2.4, bold: true }); g.text('DRAWDOWN (the cloth)', dX, dY + picks * s + 4, { size: 2.4, bold: true }); g.text('TREADLING', tX, dY + picks * s + 4, { size: 2.4, bold: true }); }
        if (ex) g.layer('Example', () => {
          const fill = (x, y) => g.fillRect(x + 0.3, y + 0.3, s - 0.6, s - 0.6, '#333333', 1);
          for (let i = 0; i < ends; i++) fill(X0 + (ends - 1 - i) * s, Y0 + (sh - 1 - ex.thread(i)) * s);
          for (let a = 0; a < ex.shafts; a++) for (let t = 0; t < ex.treadles; t++) if (ex.tie[a][t]) fill(tX + t * s, Y0 + (sh - 1 - a) * s);
          for (let j = 0; j < picks; j++) fill(tX + ex.treadle(j) * s, dY + j * s);
          for (let j = 0; j < picks; j++) for (let i = 0; i < ends; i++) if (ex.tie[ex.thread(i)][ex.treadle(j)]) g.fillRect(dX + (ends - 1 - i) * s + 0.3, dY + j * s + 0.3, s - 0.6, s - 0.6, '#3a78c2', 1);
        });
        return `${ends} warp ends × ${picks} picks; ${sh} shafts, ${tr} treadles.${ex ? ' Filled: black = threaded / tied / pressed; blue = warp on top in the cloth (rising shed). Ends are numbered from the right.' : ''}`;
      }, { page: { orient: 'landscape' } });

    /* ---------------- 95 tablet weaving ---------------- */
    defTemplate(95, 'tablet-weaving', 'Tablet (card) weaving chart', 'Weaving',
      'A threading chart with one column per card and one row per hole (A–D), an S / Z threading row, a turning-sequence grid, and a diagram of S and Z threaded cards.',
      [pInt('cards', 'Cards', 16, 4, 60), pInt('holes', 'Holes per card', 4, 3, 6), pLen('cell', 'Square size', 10, 3, 20), pInt('turns', 'Turning sequence rows', 24, 0, 100), pBool('diagram', 'How-to diagram', true)],
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 50, 'S AND Z THREADING, AND TURNING');
        const s = Math.min(P.cell, (C.w - 14) / P.cards), x0 = C.x + 10, y0 = C.y + 6, H = 'ABCDEF';
        for (let h = 0; h < P.holes; h++) { g.text(H[h], x0 - 3, y0 + (h + 0.5) * s, { size: 2.4, bold: true, align: 'center', base: 'middle' }); for (let c = 0; c < P.cards; c++) g.rect(x0 + c * s, y0 + h * s, s, s, { c: '#888888', w: 0.15 }); }
        for (let c = 0; c < P.cards; c++) g.text(String(c + 1), x0 + (c + 0.5) * s, y0 - 1.2, { size: 1.8, align: 'center', c: '#888888' });
        const zy = y0 + P.holes * s + 2;
        g.text('S/Z', x0 - 3, zy + s / 2, { size: 2, align: 'center', base: 'middle' });
        for (let c = 0; c < P.cards; c++) g.rect(x0 + c * s, zy, s, s, { c: '#333333', w: 0.25 });
        if (P.turns) {
          const ty = zy + s + 8, rows = Math.min(P.turns, Math.floor((C.y + C.h - ty) / (s * 0.7)));
          g.text('TURNING (F = forward, B = back, one row per pick)', x0, ty - 2, { size: 2.2, bold: true });
          for (let r = 0; r < rows; r++) { g.text(String(r + 1), x0 - 3, ty + (r + 0.5) * s * 0.7, { size: 1.6, align: 'center', base: 'middle', c: '#888888' }); for (let c = 0; c < P.cards; c++) g.rect(x0 + c * s, ty + r * s * 0.7, s, s * 0.7, { c: '#bbbbbb', w: 0.12 }); }
        }
        if (D) steps(g, D, ['A card with holes A, B, C, D, seen from the front', 'S-threaded: threads pass through from the front to the back; the card leans \\', 'Z-threaded: from the back to the front; the card leans /', 'Turn forward: the top edge (A, D) rolls away from you'], (i, cx, cy, u) => {
          const card = (x, y, lean) => { const sz = 9 * u; g.poly([[x - sz, y - sz + lean], [x + sz, y - sz - lean], [x + sz, y + sz - lean], [x - sz, y + sz + lean]], { c: '#333333', w: 0.35, abs: true }, true, '#f6efe0'); [[-1, -1, 'A'], [1, -1, 'B'], [1, 1, 'C'], [-1, 1, 'D']].forEach(([a, b2, t]) => { const hx = x + a * sz * 0.6, hy = y + b2 * sz * 0.6 - a * lean * 0.6; g.circle(hx, hy, 1.4 * u, { c: '#333333', w: 0.25, abs: true }, '#ffffff'); g.text(t, hx, hy - 2.6 * u, { size: 1.9, align: 'center' }); }); };
          if (i === 0) card(cx, cy, 0);
          if (i === 1 || i === 2) { const z = i === 2; for (let k = 0; k < 4; k++) cord(g, P, [[cx - 20 * u, cy - 6 * u + k * 4 * u], [cx + 20 * u, cy - 6 * u + k * 4 * u]], CORD_COLS[k], 0.6); g.poly([[cx + (z ? -4 : 4) * u, cy - 11 * u], [cx + (z ? 4 : -4) * u, cy + 11 * u]], { c: '#333333', w: 1.6, abs: true }); g.text(z ? 'Z' : 'S', cx, cy + 16 * u, { size: 3.2, bold: true, align: 'center' }); }
          if (i === 3) { card(cx, cy, 0); const pts = []; for (let k = 0; k <= 16; k++) { const a = -Math.PI * 0.8 + k / 16 * Math.PI * 0.6; pts.push([cx + 13 * u * Math.cos(a), cy + 13 * u * Math.sin(a)]); } g.poly(pts, { c: '#c0504d', w: 0.4, abs: true }); arrow(g, pts[14][0], pts[14][1], pts[16][0], pts[16][1], '#c0504d'); }
        });
        return `${P.cards} cards × ${P.holes} holes = ${P.cards * P.holes} warp threads. Mark S or Z under each card and colour the holes.`;
      }, { page: { orient: 'landscape' } });

    /* ---------------- 153 inkle loom draft ---------------- */
    defTemplate(153, 'inkle-draft', 'Inkle loom pattern draft', 'Weaving',
      'The standard inkle draft: two staggered rows of cells, heddled (H) threads on one row and open (O) threads on the other, with a diagram of the two sheds.',
      [pInt('threads', 'Warp threads', 41, 5, 120), pLen('cell', 'Cell size', 6, 3, 12), pInt('drafts', 'Drafts on the page', 4, 1, 10), pBool('diagram', 'How-to diagram', true)],
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 50, 'THE TWO SHEDS');
        const half = Math.ceil(P.threads / 2), s = Math.min(P.cell, (C.w - 12) / (half + 0.5)), draftH = 2 * s + 10, n = Math.min(P.drafts, Math.max(1, Math.floor(C.h / draftH)));
        for (let d = 0; d < n; d++) {
          const y = C.y + 4 + d * draftH, x0 = C.x + 10;
          g.text('H', x0 - 4, y + s / 2, { size: 2.4, bold: true, align: 'center', base: 'middle' }); g.text('O', x0 - 4, y + 1.5 * s, { size: 2.4, bold: true, align: 'center', base: 'middle' });
          for (let i = 0; i < P.threads; i++) { const row = i % 2, col = Math.floor(i / 2); g.rect(x0 + col * s + row * s / 2, y + row * s, s, s, { c: '#777777', w: 0.2 }); }
        }
        if (D) steps(g, D, ['Heddled threads (H) are held by string heddles and stay level', 'Up shed: lift the open threads (O) above the heddled threads', 'Down shed: push the open threads below; pass the weft through each shed in turn', 'The weft is hidden: you see the warp colours, in the draft’s pattern'], (i, cx, cy, u) => {
          const xs = [-12, -6, 0, 6, 12].map(v => cx + v * u);
          const lvl = i === 1 ? -5 : (i === 2 ? 5 : 0);
          xs.forEach((x, k) => g.circle(x, cy, 2 * u, { c: '#333333', w: 0.25, abs: true }, CORD_COLS[1]));
          xs.slice(0, 4).forEach(x => g.circle(x + 3 * u, cy + (i === 0 || i === 3 ? 0 : lvl), 2 * u, { c: '#333333', w: 0.25, abs: true }, CORD_COLS[0]));
          if (i === 1 || i === 2) { cord(g, P, [[cx - 18 * u, cy + lvl / 2], [cx + 18 * u, cy + lvl / 2]], '#999999', 0.6); }
          if (i === 0) g.text('H = blue   O = red', cx, cy + 9 * u, { size: 2, align: 'center' });
        });
        return `${P.threads} threads: ${half} heddled and ${P.threads - half} open per draft.`;
      }, { page: { orient: 'landscape' } });

    /* ---------------- 154 tapestry cartoon ---------------- */
    defTemplate(154, 'tapestry-cartoon', 'Tapestry weaving cartoon', 'Weaving',
      'A full-size cartoon for frame-loom tapestry: warp lines at your sett, measured edges and a weaving-height scale, plus diagrams of plain weave, a slit and an interlock join.',
      [pNum('epi', 'Sett (warp ends per inch)', 8, 2, 30, 0.5), pLen('wide', 'Tapestry width', 160, 30, 400), pLen('tall', 'Tapestry height', 200, 30, 500), pBool('warps', 'Warp lines', true), pBool('scale', 'Height scale', true), pBool('diagram', 'How-to diagram', true)],
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 48, 'WEAVING TECHNIQUES');
        const sc = Math.min(1, (C.w - 14) / P.wide, (C.h - 6) / P.tall), W = P.wide * sc, H = P.tall * sc, x0 = C.x + 10, y0 = C.y + 3;
        g.rect(x0, y0, W, H, { c: '#333333', w: 0.4 });
        const ends = Math.round(P.wide / IN_MM * P.epi), sp = W / ends;
        if (P.warps) { const segs = []; for (let i = 0; i <= ends; i++) segs.push([x0 + i * sp, y0, x0 + i * sp, y0 + H]); g.layer('Warps', () => g.lines(segs, { c: '#b8c8d8', w: 0.15 })); }
        if (P.scale) { const segs = []; for (let v = 0; v <= P.tall; v += 10) { segs.push([x0 - (v % 50 ? 1.5 : 3), y0 + H - v * sc, x0, y0 + H - v * sc]); if (v % 50 === 0) g.text(String(v / 10), x0 - 4, y0 + H - v * sc, { size: 2, align: 'right', base: 'middle' }); } g.lines(segs, { c: '#333333', w: 0.2 }); g.text('cm', x0 - 4, y0 - 1, { size: 2, align: 'right' }); }
        if (sc < 1) g.text(`drawn at ${Math.round(sc * 100)}%; print on a bigger page or tile it for full size`, x0, y0 + H + 3, { size: 2.2, italic: true });
        if (D) steps(g, D, ['Plain weave: the weft goes over one warp and under the next', 'Next row: under where it went over; beat it down', 'Slit: two colours turn back on neighbouring warps, leaving a slit', 'Interlock: the two wefts loop round each other between the warps'], (i, cx, cy, u) => {
          const xs = [-12, -7, -2, 3, 8, 13].map(v => cx + v * u);
          const weave = (y, col, phase, x0w, x1w, turn) => { // draw a weft row with over/under around warps
            const under = [], over = [];
            for (let k = 0; k < xs.length; k++) { if (xs[k] < x0w || xs[k] > x1w) continue; ((k + phase) % 2 ? under : over).push(xs[k]); }
            return { y, col, under, over, x0w, x1w, turn };
          };
          const rows = i === 0 ? [weave(cy, CORD_COLS[0], 0, -99, 99)] : i === 1 ? [weave(cy - 3 * u, CORD_COLS[0], 0, -99, 99), weave(cy + 3 * u, CORD_COLS[0], 1, -99, 99)] :
            [weave(cy - 4 * u, CORD_COLS[0], 0, -99, cx), weave(cy - 4 * u, CORD_COLS[3], 1, cx, 99), weave(cy + 2 * u, CORD_COLS[0], 1, -99, cx), weave(cy + 2 * u, CORD_COLS[3], 0, cx, 99)];
          rows.forEach(r => cord(g, P, [[Math.max(cx - 16 * u, r.x0w === -99 ? cx - 16 * u : r.x0w + 1.5 * u), r.y], [Math.min(cx + 16 * u, r.x1w === 99 ? cx + 16 * u : r.x1w - 1.5 * u), r.y]], r.col, 0.9));
          xs.forEach(x => { const covered = rows.some(r => r.over.includes(x)); cord(g, P, [[x, cy - 14 * u], [x, cy + 14 * u]], '#d8c8a8', 0.6); if (covered) rows.filter(r => r.over.includes(x)).forEach(r => cord(g, P, [[x - 1.6 * u, r.y], [x + 1.6 * u, r.y]], r.col, 0.9)); });
          if (i === 3) { cord(g, P, bez([cx - 4.5 * u, cy - 4 * u], [cx + 2 * u, cy - 4 * u], [cx + 2 * u, cy - 1 * u], [cx - 3 * u, cy - 1 * u], 8), CORD_COLS[0], 0.7); cord(g, P, bez([cx + 4.5 * u, cy - 1 * u], [cx - 2 * u, cy - 1 * u], [cx - 2 * u, cy + 2 * u], [cx + 3 * u, cy + 2 * u], 8), CORD_COLS[3], 0.7); }
        });
        return `${fmtLen(P.wide, P)} × ${fmtLen(P.tall, P)} at ${P.epi} e.p.i. = ${ends} warp ends${sc < 1 ? `; shown at ${Math.round(sc * 100)}%` : ' (full size)'}.`;
      });

    /* ---------------- 155 potholder / frame loom ---------------- */
    defTemplate(155, 'potholder-loom', 'Potholder / frame loom pattern', 'Weaving',
      'A square loom chart with the pegs drawn round the edge and a cell at every crossing to colour, for loop potholders and small frame weaving, with an over-under diagram and the finishing bind-off.',
      [pSel('loom', 'Loom', '7', [['7', 'Traditional 7 in (18 pegs a side)'], ['10', 'Pro 10 in (27 pegs a side)'], ['custom', 'Custom']]), pInt('pegs', 'Custom: pegs a side', 18, 6, 60), pLen('size', 'Chart size', 150, 60, 250), pBool('diagram', 'How-to diagram', true)],
      (g, P, A) => {
        const [C, D] = diagramBand(g, P, A, 48, 'WEAVING THE LOOPS');
        const n = P.loom === 'custom' ? P.pegs : (P.loom === '7' ? 18 : 27), S = Math.min(P.size, C.w - 12, C.h - 12), x0 = C.x + (C.w - S) / 2, y0 = C.y + 6, s = S / n;
        g.rect(x0 - 4, y0 - 4, S + 8, S + 8, { c: '#333333', w: 0.5 });
        const pegs = [];
        for (let i = 0; i < n; i++) { const c = (i + 0.5) * s; pegs.push([x0 + c, y0 - 2.5], [x0 + c, y0 + S + 2.5], [x0 - 2.5, y0 + c], [x0 + S + 2.5, y0 + c]); }
        g.dots(pegs, Math.min(1, s * 0.25), '#333333');
        g.grid({ x: x0, y: y0, w: S, h: S }, s, s, { minor: { c: '#999999', w: 0.15 }, every: 0, align: 'start' });
        if (D) steps(g, D, ['Stretch the warp loops peg to peg, all in one direction', 'Weave each weft loop over one, under one, across the warps', 'Alternate: the next loop goes under where the last went over', 'Bind off: hook each loop through the next round the edge'], (i, cx, cy, u) => {
          const xs = [-10, -5, 0, 5, 10].map(v => cx + v * u);
          xs.forEach((x, k) => cord(g, P, [[x, cy - 14 * u], [x, cy + 14 * u]], CORD_COLS[1], 1.4));
          if (i >= 1) [0, 1].slice(0, i === 1 ? 1 : 2).forEach(r => { const y = cy - 3 * u + r * 6 * u; cord(g, P, [[cx - 16 * u, y], [cx + 16 * u, y]], CORD_COLS[0], 1.4); xs.forEach((x, k) => { if ((k + r) % 2) cord(g, P, [[x, y - 2 * u], [x, y + 2 * u]], CORD_COLS[1], 1.4); }); });
          if (i === 3) { for (let k = 0; k < 4; k++) g.ellipse(cx - 9 * u + k * 6 * u, cy + 12 * u, 3.4 * u, 2 * u, 0, { c: CORD_COLS[3], w: 1, abs: true }); }
        });
        return `${n} × ${n} loops (${n} warp and ${n} weft loops); chart ${fmtLen(S, P)} square.`;
      });
