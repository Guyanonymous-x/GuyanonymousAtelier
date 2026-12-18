    /**
     * V6.1 Teaching batch S: science, arts and health (templates 460 to 473; plan in
     * Releases/V5/planning/teaching/TEACHING-PLAN.md). The data table and graph builder, circuit symbols, lab safety,
     * the design process, orthographic projection, recipe scaling, nutrition comparison, the fitness log, the code
     * trace table, chemical equation balancing, free-body diagrams, the food web and energy pyramid, the rhythm grid
     * and the cause, consequence and continuity organizers. Facts are for children: the reactions are standard ones,
     * checked atom by atom when the file loads; the food webs show only who-eats-whom links that are well recorded.
     */
    const TEACHS = (() => {
      const SCI = 'Maths, science & technical', ORG = 'Organizers, planning & forms', PLAN = 'Planning & organising', MUSIC = 'Music';
      const M = METRIC;
      const fit = (g, s, x, y, w, o) => M.fit(g, s, x, y, Math.max(1, w), o);
      const fitFree = (g, s, x, y, w, o) => M.fitFree(g, s, x, y, Math.max(1, w), o);
      const para = (g, s, x, y, w, o) => M.para(g, s, x, y, Math.max(2, w), o);
      const nLines = (g, s, w, size) => M.wrapLines(g, s, Math.max(2, w), size).length;
      const tint = M.tint;
      const ink = P => P.ink2 || '#3f75a6';
      const GREY = '#777777', KEYC = '#c0392b', DARK = '#222222';
      const COLS = ['#1f618d', '#1e8449', '#6c3483', '#c0392b', '#d35400', '#148f77', '#7d6608'];
      const listOf = s => String(s || '').split(/[,;\n]+/).map(t => t.trim()).filter(Boolean);
      const NAME = pBool('nameLine', 'Name and date line', true);
      const KEY = () => pBool('key', 'Add an answer-key page', true);
      const SEED = () => pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999);
      const CUT = () => pSel('cutLine', 'Cut lines', 'dashed', [['dashed', 'Dashed'], ['solid', 'Solid'], ['none', 'None']]);
      const cutStyle = P => (P.cutLine === 'solid' ? { c: '#999999', w: 0.25 } : { c: '#999999', w: 0.25, dash: [2, 1.5] });
      const on = (p, f) => Object.assign(p, { on: f });
      const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
      const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

      // ---- small drawing pieces ----
      function rule(g, P, x0, x1, y) { if (x1 - x0 > 2) g.line(x0, y, x1, y, { c: P.ink, w: 0.2 }); }
      function field(g, P, label, x0, x1, y, s, o) {
        s = s || 3; o = o || {}; const room = (x1 - x0) * 0.6;
        const used = Math.min(o.free ? M.tw(label, s * 1.07) : g.textWidth(label, s) * 1.07, room);
        (o.free ? fitFree : fit)(g, label, x0, y, room, Object.assign({ size: s, bold: true, c: P.textCol }, o));
        rule(g, P, x0 + used + 1.5, x1, y + 0.6);
      }
      function writeLines(g, P, x, y, w, h, gap) {
        gap = gap || 7; const segs = [];
        for (let yy = y + gap; yy <= y + h - 1; yy += gap) segs.push([x, yy, x + w, yy]);
        if (segs.length && w > 3) g.lines(segs, { c: P.ink, w: 0.15 });
      }
      // name line and a title (with "Answer key" on a key page); returns the area below
      function top(g, P, A, title, key) {
        let y = A.y;
        if (P.nameLine) { field(g, P, 'Name:', A.x, A.x + A.w * 0.62, y + 4.5, 3.2); field(g, P, 'Date:', A.x + A.w * 0.66, A.x + A.w, y + 4.5, 3.2); y += 9; }
        if (title) {
          const kw = key ? 32 : 0;
          fit(g, title, A.x + A.w / 2, y + 6, A.w - 2 * kw, { size: 5.5, bold: true, align: 'center', c: P.textCol });
          if (key) fit(g, 'Answer key', A.x + A.w, y + 6, kw - 2, { size: 3.6, bold: true, align: 'right', c: KEYC });
          y += 10;
        }
        return { x: A.x, y, w: A.w, h: A.y + A.h - y };
      }
      // a labelled box with writing lines
      function lbox(g, P, x, y, w, h, label, sub, o) {
        o = o || {};
        g.rect(x, y, w, h, { c: o.c || ink(P), w: 0.35 }, o.fill || null);
        let yy = y + 1.5;
        const s = Math.min(o.size || 3.4, Math.max(1.8, h * 0.28));
        if (label) { fit(g, label, x + 2, yy + s * 1.15, w - 4, { size: s, bold: true, c: o.lc || P.textCol }); yy += s * 1.5; }
        if (sub && h > 14) { const ss = o.subSize || 2.6; yy = para(g, sub, x + 2, yy + ss, w - 4, { size: ss, lh: ss * 1.3, italic: true, c: GREY }) - ss * 0.6; }
        if (o.lines !== false) writeLines(g, P, x + 2, yy - (o.gap || 7) + 5, w - 4, y + h - yy + (o.gap || 7) - 5, o.gap || 7);
      }
      function tickBox(g, P, x, y, s) { g.rect(x, y - s * 0.85, s, s, { c: ink(P), w: 0.3 }, '#ffffff'); }
      function roundPts(x, y, w, h, r) {
        const pts = [], arc = (cx, cy, a0) => { for (let k = 0; k <= 6; k++) { const a = (a0 + k * 15) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
        r = Math.max(0.1, Math.min(r, w / 2, h / 2));
        arc(x + w - r, y + r, -90); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90); arc(x + r, y + r, 180); return pts;
      }
      function arrow(g, x1, y1, x2, y2, c, w, hs) {
        hs = hs || 2; const a = Math.atan2(y2 - y1, x2 - x1);
        g.line(x1, y1, x2 - hs * 0.7 * Math.cos(a), y2 - hs * 0.7 * Math.sin(a), { c, w: w || 0.4 });
        g.poly([[x2, y2], [x2 - hs * Math.cos(a - 0.38), y2 - hs * Math.sin(a - 0.38)], [x2 - hs * Math.cos(a + 0.38), y2 - hs * Math.sin(a + 0.38)]], null, true, c);
      }
      // cells of a cols × rows grid with gap, cut lines down the middle of each gap
      function cutGrid(g, P, A, cols, rows, gap) {
        const cw = (A.w - gap * (cols - 1)) / cols, ch = (A.h - gap * (rows - 1)) / rows, cells = [], segs = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ x: A.x + c * (cw + gap), y: A.y + r * (ch + gap), w: cw, h: ch });
        for (let c = 1; c < cols; c++) { const x = A.x + c * (cw + gap) - gap / 2; segs.push([x, A.y, x, A.y + A.h]); }
        for (let r = 1; r < rows; r++) { const y = A.y + r * (ch + gap) - gap / 2; segs.push([A.x, y, A.x + A.w, y]); }
        if (P.cutLine !== 'none' && segs.length) g.layer('Cut lines', () => g.lines(segs, cutStyle(P)));
        return cells;
      }
      // text centred on up to n lines in a box
      function centred(g, s, cx, cy, w, size, o, n) {
        n = n || 2; let z = size, L = M.wrapLines(g, s, w, z);
        while (L.length > n && z > 1.6) { z -= 0.1; L = M.wrapLines(g, s, w, z); }
        L.forEach((t, i) => fit(g, t, cx, cy + (i - (L.length - 1) / 2) * z * 1.2 + z * 0.35, w, Object.assign({ size: z, align: 'center' }, o)));
      }

      /* ======================================================================
         460 Data table and graph builder
         ====================================================================== */
      const DG_HEADS = 'Independent variable, Trial 1, Trial 2, Trial 3, Average';
      function dataTable(g, P, B, heads, nCols, nRows, units) {
        const hh = 11, uh = units ? 5.5 : 0, rh = Math.max(4, Math.min(9, (B.h - hh - uh) / nRows));
        const H = hh + uh + rh * nRows, cw = B.w / nCols;
        g.fillRect(B.x, B.y, B.w, hh, '#e8ecef', 1);
        if (units) g.fillRect(B.x, B.y + hh, B.w, uh, '#f6f7f9', 1);
        for (let c = 0; c < nCols; c++) {
          const x = B.x + c * cw;
          if (heads[c]) centred(g, heads[c], x + cw / 2, B.y + hh / 2, cw - 2, 3, { bold: true, c: P.textCol }, 2);
          if (units) fit(g, 'Unit:', x + 1.2, B.y + hh + uh * 0.68, cw - 2, { size: 2.2, italic: true, c: GREY });
        }
        const segs = [];
        for (let r = 1; r < nRows; r++) segs.push([B.x, B.y + hh + uh + r * rh, B.x + B.w, B.y + hh + uh + r * rh]);
        g.lines(segs, { c: P.ink, w: 0.18 });
        g.line(B.x, B.y + hh, B.x + B.w, B.y + hh, { c: ink(P), w: 0.35 });
        if (units) g.line(B.x, B.y + hh + uh, B.x + B.w, B.y + hh + uh, { c: ink(P), w: 0.35 });
        const cl = []; for (let c = 1; c < nCols; c++) cl.push([B.x + c * cw, B.y, B.x + c * cw, B.y + H]);
        g.lines(cl, { c: ink(P), w: 0.25 });
        g.rect(B.x, B.y, B.w, H, { c: ink(P), w: 0.45 });
        return H;
      }
      function graphArea(g, P, B, kind, sq, nCat) {
        field(g, P, 'Graph title:', B.x, B.x + B.w, B.y + 4, 3.2);
        const padL = 15, padB = 19, gy = B.y + 10;
        const G = { x: B.x + padL, y: gy, w: B.w - padL - 4, h: B.y + B.h - gy - padB };
        const nx = Math.floor(G.w / sq + 1e-6), ny = Math.floor(G.h / sq + 1e-6);
        if (nx < 2 || ny < 2) return;
        const x0 = G.x, y0 = G.y + G.h - ny * sq, x1 = x0 + nx * sq, y1 = G.y + G.h, ev = sq < 4 ? 10 : 5, minor = [], major = [];
        for (let i = 0; i <= nx; i++) (i % ev === 0 ? major : minor).push([x0 + i * sq, y0, x0 + i * sq, y1]);
        for (let j = 0; j <= ny; j++) (j % ev === 0 ? major : minor).push([x0, y1 - j * sq, x1, y1 - j * sq]);
        g.layer('Grid', () => { g.lines(minor, { c: tint(P.ink, 0.35), w: 0.1 }); g.lines(major, { c: P.ink, w: 0.22 }); });
        arrow(g, x0, y1, x1 + 3.5, y1, DARK, 0.5, 2.2); arrow(g, x0, y1, x0, y0 - 3.5, DARK, 0.5, 2.2);
        const bar = kind === 'bar';
        if (bar && nCat > 0) {
          const slot = Math.floor(nx / nCat);
          if (slot >= 1) for (let k = 0; k < nCat; k++) {
            const xa = x0 + k * slot * sq, xb = xa + slot * sq;
            g.line(xb, y1, xb, y1 + 1.5, { c: DARK, w: 0.3 });
            rule(g, P, xa + 1, xb - 1, y1 + 6.5);
          }
        }
        fit(g, bar ? 'x-axis: the categories' : 'x-axis label (unit)', x0, y1 + 10.5, x1 - x0, { size: 2.4, italic: true, c: GREY });
        rule(g, P, x0, x1, y1 + 13.5);
        g.line(B.x + 5, y1, B.x + 5, y0, { c: P.ink, w: 0.2 });
        g.text('y-axis label (unit)', B.x + 3.6, y1, { size: 2.4, italic: true, c: GREY, rot: -90 });
        const hw = (x1 - x0) / 2 - 3;
        if (bar) field(g, P, 'y-axis: 1 square =', x0, x0 + hw, y1 + 18.5, 2.8);
        else { field(g, P, 'x-axis: 1 square =', x0, x0 + hw, y1 + 18.5, 2.8); field(g, P, 'y-axis: 1 square =', x0 + hw + 6, x1, y1 + 18.5, 2.8); }
      }
      defTemplate(460, 'data-table-graph', 'Data table and graph builder', SCI,
        'A blank data table with your own column headings and a row for units, and matching axes on squared paper for a line graph or a bar graph, with lines for the graph title, the axis labels and the scale. Table and graph together, or either one alone.',
        [pSel('dgLayout', 'Sheet', 'both', [['both', 'Table and graph'], ['table', 'Table only'], ['graph', 'Graph only']]),
          on(pSel('dgGraph', 'Graph', 'line', [['line', 'Line graph'], ['bar', 'Bar graph']]), P => P.dgLayout !== 'table'),
          on(pText('dgHeads', 'Column headings (comma-separated)', DG_HEADS), P => P.dgLayout !== 'graph'),
          on(pInt('dgCols', 'Columns', 5, 2, 8), P => P.dgLayout !== 'graph'),
          pInt('dgRows', 'Rows (and bars on a bar graph)', 8, 3, 25),
          on(pBool('dgUnits', 'Row for units under the headings', true), P => P.dgLayout !== 'graph'),
          on(pLen('dgSq', 'Graph square size', 5, 2, 10), P => P.dgLayout !== 'table'), NAME],
        (g, P, A0) => {
          const lay = P.dgLayout, A = top(g, P, A0, lay === 'graph' ? 'Graph' : lay === 'table' ? 'Data table' : 'Data table and graph');
          field(g, P, 'Investigation:', A.x, A.x + A.w, A.y + 4, 3.2);
          const B = { x: A.x, y: A.y + 9, w: A.w, h: A.h - 9 }, heads = listOf(P.dgHeads), land = B.w > B.h * 1.15;
          if (lay === 'table') { dataTable(g, P, B, heads, P.dgCols, P.dgRows, P.dgUnits); return 'A blank data table.'; }
          if (lay === 'graph') { graphArea(g, P, B, P.dgGraph, P.dgSq, P.dgRows); return 'Blank axes for a graph.'; }
          if (land) {
            const tw = B.w * 0.42;
            dataTable(g, P, { x: B.x, y: B.y, w: tw, h: B.h }, heads, P.dgCols, P.dgRows, P.dgUnits);
            graphArea(g, P, { x: B.x + tw + 6, y: B.y, w: B.w - tw - 6, h: B.h }, P.dgGraph, P.dgSq, P.dgRows);
          } else {
            const want = 11 + (P.dgUnits ? 5.5 : 0) + P.dgRows * 8, th = Math.min(want, B.h * 0.45);
            const H = dataTable(g, P, { x: B.x, y: B.y, w: B.w, h: th }, heads, P.dgCols, P.dgRows, P.dgUnits);
            graphArea(g, P, { x: B.x, y: B.y + H + 6, w: B.w, h: B.h - H - 6 }, P.dgGraph, P.dgSq, P.dgRows);
          }
          return 'A data table and a graph.';
        });

      /* ======================================================================
         461 Circuit symbols
         ====================================================================== */
      const CS = [
        ['cell', 'Cell', 'The long line is the positive (+) side.'],
        ['battery', 'Battery', 'Two or more cells joined together.'],
        ['bulb', 'Lamp (bulb)', 'Gives off light when a current flows.'],
        ['switchOpen', 'Switch (open)', 'There is a gap, so no current can flow.'],
        ['switchClosed', 'Switch (closed)', 'The circuit is complete, so a current flows.'],
        ['resistor', 'Resistor', 'Reduces (resists) the current.'],
        ['motor', 'Motor', 'Turns electrical energy into motion.'],
        ['buzzer', 'Buzzer', 'Makes a sound when a current flows.'],
        ['wire', 'Wire', 'Joins the parts. Draw wires straight, with square corners.'],
        ['junction', 'Junction (joined wires)', 'A dot shows that the wires are joined.'],
        ['cross', 'Wires crossing (not joined)', 'No dot: the wires cross but are not joined.'],
        ['ammeter', 'Ammeter', 'Measures the current in amperes (A). Connect it in series.'],
        ['voltmeter', 'Voltmeter', 'Measures the voltage in volts (V). Connect it in parallel.'],
        ['fuse', 'Fuse', 'Melts and breaks the circuit if the current is too big.'],
        ['diode', 'Diode', 'Lets the current flow in one direction only.'],
        ['led', 'LED', 'A diode that gives off light (light-emitting diode).']
      ];
      // one symbol on a horizontal wire from cx - L/2 to cx + L/2; s is the symbol size
      function csym(g, kind, cx, cy, L, s, c, zig) {
        const o = { c, w: 0.35, cap: 'round', join: 'round' }, x0 = cx - L / 2, x1 = cx + L / 2;
        const lead = (a, b) => { if (a > x0 + 0.01) g.line(x0, cy, a, cy, o); if (b < x1 - 0.01) g.line(b, cy, x1, cy, o); };
        const ring = (r, t) => { lead(cx - r, cx + r); g.circle(cx, cy, r, o, '#ffffff'); if (t) g.text(t, cx, cy + r * 0.4, { size: r * 1.15, bold: true, align: 'center', c, free: true }); };
        const plates = xs => xs.forEach((x, i) => (i % 2 ? g.line(x, cy - s * 0.2, x, cy + s * 0.2, { c, w: Math.max(0.8, s * 0.07) }) : g.line(x, cy - s * 0.42, x, cy + s * 0.42, o)));
        if (kind === 'wire') g.line(x0, cy, x1, cy, o);
        else if (kind === 'cell') { const d = s * 0.12; lead(cx - d, cx + d); plates([cx - d, cx + d]); g.text('+', cx - d - s * 0.2, cy - s * 0.25, { size: s * 0.32, bold: true, align: 'center', c, free: true }); }
        else if (kind === 'battery') { const d = s * 0.12; lead(cx - 3 * d, cx + 3 * d); plates([cx - 3 * d, cx - d, cx + d, cx + 3 * d]); g.line(cx - d, cy, cx + d, cy, o); g.text('+', cx - 3 * d - s * 0.2, cy - s * 0.25, { size: s * 0.32, bold: true, align: 'center', c, free: true }); }
        else if (kind === 'bulb') { const r = s * 0.36, k = r * Math.SQRT1_2; ring(r); g.line(cx - k, cy - k, cx + k, cy + k, o); g.line(cx - k, cy + k, cx + k, cy - k, o); }
        else if (kind === 'switchOpen' || kind === 'switchClosed') {
          const t = s * 0.42, rr = Math.max(0.45, s * 0.05); lead(cx - t - rr, cx + t + rr);
          const a = kind === 'switchOpen' ? 28 * Math.PI / 180 : 0;
          g.line(cx - t, cy, cx - t + 2 * t * Math.cos(a), cy - 2 * t * Math.sin(a), o);
          g.circle(cx - t, cy, rr, o, '#ffffff'); g.circle(cx + t, cy, rr, o, '#ffffff');
        }
        else if (kind === 'resistor') {
          const w = s * 0.9;
          if (zig) { lead(cx - w / 2, cx + w / 2); const pts = [[cx - w / 2, cy]]; for (let k = 0; k < 6; k++) pts.push([cx - w / 2 + w * (k + 0.5) / 6, cy + (k % 2 ? s * 0.18 : -s * 0.18)]); pts.push([cx + w / 2, cy]); g.poly(pts, o, false); }
          else { lead(cx - w / 2, cx + w / 2); g.rect(cx - w / 2, cy - s * 0.17, w, s * 0.34, o, '#ffffff'); }
        }
        else if (kind === 'motor') ring(s * 0.36, 'M');
        else if (kind === 'ammeter') ring(s * 0.36, 'A');
        else if (kind === 'voltmeter') ring(s * 0.36, 'V');
        else if (kind === 'buzzer') {
          const r = s * 0.34, yb = cy - s * 0.32, lx = cx - r * 0.5, rx = cx + r * 0.5;
          g.line(x0, cy, lx, cy, o); g.line(rx, cy, x1, cy, o); g.line(lx, cy, lx, yb, o); g.line(rx, cy, rx, yb, o);
          g.line(cx - r, yb, cx + r, yb, o); g.arc(cx, yb, r, Math.PI, 2 * Math.PI, o);
        }
        else if (kind === 'junction') { g.line(x0, cy, x1, cy, o); g.line(cx, cy, cx, cy + s * 0.5, o); g.circle(cx, cy, Math.max(0.7, s * 0.07), null, c); }
        else if (kind === 'cross') { g.line(x0, cy, x1, cy, o); g.line(cx, cy - s * 0.45, cx, cy + s * 0.45, o); }
        else if (kind === 'fuse') { g.line(x0, cy, x1, cy, o); g.rect(cx - s * 0.42, cy - s * 0.15, s * 0.84, s * 0.3, o); }
        else if (kind === 'diode' || kind === 'led') {
          const t = s * 0.22, hh = s * 0.25; lead(cx - t, cx + t);
          g.poly([[cx - t, cy - hh], [cx + t, cy], [cx - t, cy + hh]], o, true, '#ffffff'); g.line(cx + t, cy - hh, cx + t, cy + hh, o);
          if (kind === 'led') [0, 1].forEach(k => { const bx = cx - s * 0.02 + k * s * 0.17, by = cy - hh - s * 0.02; arrow(g, bx, by, bx + s * 0.16, by - s * 0.2, c, 0.3, Math.max(0.8, s * 0.08)); });
        }
      }
      // symbols spread along a horizontal side
      function cside(g, xa, xb, y, kinds, s, c, zig) {
        const seg = (xb - xa) / kinds.length;
        kinds.forEach((k, i) => csym(g, k, xa + seg * (i + 0.5), y, seg, s, c, zig));
      }
      function circuitSeries(g, x, y, w, h, s, c, zig, amm) {
        const o = { c, w: 0.35, cap: 'round' };
        cside(g, x, x + w, y, ['cell', 'switchClosed'], s, c, zig);
        cside(g, x, x + w, y + h, amm ? ['bulb', 'bulb', 'ammeter'] : ['bulb', 'bulb'], s, c, zig);
        g.line(x, y, x, y + h, o); g.line(x + w, y, x + w, y + h, o);
      }
      function circuitParallel(g, x, y, w, h, s, c, zig) {
        const o = { c, w: 0.35, cap: 'round' };
        cside(g, x, x + w, y, ['battery', 'switchClosed'], s, c, zig);
        cside(g, x, x + w, y + h / 2, ['bulb'], s, c, zig);
        cside(g, x, x + w, y + h, ['bulb'], s, c, zig);
        g.line(x, y, x, y + h, o); g.line(x + w, y, x + w, y + h, o);
        [x, x + w].forEach(xx => g.circle(xx, y + h / 2, Math.max(0.7, s * 0.07), null, c));
      }
      // a series (par 0) or parallel (par 1) circuit centred in a box, never much taller than it is wide
      function drawCircuit(g, par, x, y, w, h, c, zig, amm) {
        const hh = Math.min(h, w * 0.62), s = Math.min(hh * 0.3, w * 0.16, 12), yy = y + (h - hh) / 2 + s * 0.4;
        if (hh < 8) return;
        if (par) circuitParallel(g, x, yy, w, hh - s * 0.8, s, c, zig); else circuitSeries(g, x, yy, w, hh - s * 0.8, s, c, zig, amm);
      }
      function circuitCard(g, P, x, y, w, h, kind, zig) {
        const sh = Math.min(h * 0.55, 22), s = Math.min(sh * 0.75, w * 0.4);
        g.rect(x, y, w, h, { c: ink(P), w: 0.3 }, '#ffffff');
        const it = CS.find(c => c[0] === kind);
        csym(g, kind, x + w / 2, y + sh * 0.55, Math.min(w * 0.75, s * 2.2), s, DARK, zig);
        const ts = Math.min(3.4, h * 0.1);
        centred(g, it[1], x + w / 2, y + sh + ts * 0.5, w - 3, ts, { bold: true, c: ink(P) }, 1);
        const ns = Math.min(2.7, h * 0.085);
        para(g, it[2], x + 2, y + sh + ts * 1.1 + ns * 1.5, w - 4, { size: ns, lh: ns * 1.28, c: P.textCol });
      }
      defTemplate(461, 'circuit-symbols', 'Circuit symbols', SCI,
        'A reference sheet of the circuit symbols taught in school (cell, battery, lamp, open and closed switch, resistor, motor, buzzer, wire, junction, crossing wires, ammeter, voltmeter, fuse, diode, LED) with a series and a parallel circuit, and a practice sheet: name the symbols, draw the symbols and draw two circuits, with an answer key.',
        [pSel('csSheet', 'Sheet', 'ref', [['ref', 'Reference sheet'], ['practice', 'Practice sheet']]),
          pSel('csRes', 'Resistor symbol', 'zig', [['zig', 'Zigzag (North America)'], ['box', 'Rectangle (international)']]),
          on(SEED(), P => P.csSheet === 'practice'), on(KEY(), P => P.csSheet === 'practice'), NAME, on(PRINT_TIPS.param(), P => P.csSheet === 'ref')],
        (g, P, A0, local) => {
          const zig = P.csRes === 'zig';
          if (P.csSheet === 'ref') {
            const A1 = PRINT_TIPS.reserve(g, P, A0, 'mat'), A = top(g, P, A1, 'Circuit symbols');
            const exH = Math.min(78, A.h * 0.36), cols = A.w > A.h ? 6 : 4, rows = Math.ceil(CS.length / cols), gap = 2.5;
            const cw = (A.w - gap * (cols - 1)) / cols, ch = (A.h - exH - 4 - gap * (rows - 1)) / rows;
            CS.forEach((it, i) => circuitCard(g, P, A.x + (i % cols) * (cw + gap), A.y + Math.floor(i / cols) * (ch + gap), cw, ch, it[0], zig));
            const ey = A.y + A.h - exH, ew = (A.w - 6) / 2;
            [['Series circuit', 'One path for the current. Open the switch or take out a lamp, and everything stops.'],
              ['Parallel circuit', 'More than one path. Take out one lamp, and the other stays lit.']].forEach((t, k) => {
              const x = A.x + k * (ew + 6);
              g.rect(x, ey, ew, exH, { c: ink(P), w: 0.35 }, tint(ink(P), 0.96));
              fit(g, t[0], x + 3, ey + 5.5, ew - 6, { size: 3.8, bold: true, c: ink(P) });
              const ny = para(g, t[1], x + 3, ey + 10, ew - 6, { size: 2.7, lh: 3.5, c: P.textCol });
              const bx = x + ew * 0.14, bw = ew * 0.72, by = ny + 3, bh = ey + exH - by - 6, s = Math.min(bh * 0.36, bw * 0.2, 12);
              drawCircuit(g, k, bx, by, bw, bh, DARK, zig, true);
            });
            return 'Circuit symbols with a series and a parallel circuit.';
          }
          const key = isKeyOf(P, local), A = top(g, P, A0, 'Circuit symbols practice', key), r = makeRng(P.seed * 613 + 29);
          const pool = shuffle(r, CS.filter(c => c[0] !== 'wire')), nameIt = pool.slice(0, 6), drawIt = pool.slice(6, 12);
          const kc = key ? KEYC : DARK, secH = (A.h - 26) * 0.29, gap = 3;
          let y = A.y;
          fit(g, '1. Write the name of each symbol.', A.x, y + 4, A.w, { size: 3.6, bold: true, c: P.textCol }); y += 7;
          const cw = (A.w - 2 * gap) / 3, ch = (secH - gap) / 2;
          nameIt.forEach((it, i) => {
            const x = A.x + (i % 3) * (cw + gap), yy = y + Math.floor(i / 3) * (ch + gap), s = Math.min(ch * 0.45, cw * 0.3, 14);
            g.rect(x, yy, cw, ch, { c: ink(P), w: 0.3 });
            csym(g, it[0], x + cw / 2, yy + ch * 0.4, Math.min(cw * 0.7, s * 2.4), s, DARK, zig);
            rule(g, P, x + 3, x + cw - 3, yy + ch - 4);
            if (key) fit(g, it[1], x + cw / 2, yy + ch - 5.2, cw - 6, { size: 3.2, bold: true, align: 'center', c: KEYC });
          });
          y += secH + 3;
          fit(g, '2. Draw the symbol for each name.', A.x, y + 4, A.w, { size: 3.6, bold: true, c: P.textCol }); y += 7;
          drawIt.forEach((it, i) => {
            const x = A.x + (i % 3) * (cw + gap), yy = y + Math.floor(i / 3) * (ch + gap), s = Math.min(ch * 0.45, cw * 0.3, 14);
            g.rect(x, yy, cw, ch, { c: ink(P), w: 0.3 });
            fit(g, it[1], x + cw / 2, yy + 5, cw - 4, { size: 3.2, bold: true, align: 'center', c: P.textCol });
            if (key) csym(g, it[0], x + cw / 2, yy + 5 + (ch - 5) * 0.5, Math.min(cw * 0.7, s * 2.4), s, KEYC, zig);
          });
          y += secH + 3;
          fit(g, '3. Draw each circuit with the correct symbols.', A.x, y + 4, A.w, { size: 3.6, bold: true, c: P.textCol }); y += 7;
          const bw = (A.w - gap) / 2, bh = A.y + A.h - y;
          [['A series circuit: a cell, a closed switch and two lamps.', 0], ['A parallel circuit: a battery, a closed switch and two lamps, each lamp on its own branch.', 1]].forEach((t, k) => {
            const x = A.x + k * (bw + gap);
            g.rect(x, y, bw, bh, { c: ink(P), w: 0.3 });
            const ny = para(g, t[0], x + 2.5, y + 5, bw - 5, { size: 3, lh: 3.9, c: P.textCol });
            if (key) drawCircuit(g, t[1], x + bw * 0.12, ny + 4, bw * 0.76, y + bh - ny - 10, kc, zig, false);
          });
          return key ? 'The answer key.' : 'A circuit symbols practice sheet.';
        }, { pages: P => (P.csSheet === 'practice' && P.key ? 2 : 1) });
      function isKeyOf(P, i) { return !!P.key && i === 1; }

      /* ======================================================================
         462 Lab safety
         ====================================================================== */
      // the frame of each sign: do (blue circle), warn (yellow triangle), no (red circle and bar), safe (green square), fire (red square)
      const PICTO = { read: 'do', goggles: 'do', gloves: 'do', apron: 'do', hair: 'do', wash: 'do', tell: 'do', waste: 'do', heat: 'warn', flame: 'warn', sharp: 'warn',
        glass: 'warn', electric: 'warn', chemical: 'warn', fumes: 'warn', nofood: 'no', extinguisher: 'fire', eyewash: 'safe', firstaid: 'safe' };
      const SIGN_COL = { do: '#1f5fa8', warn: '#f4c20d', no: '#c0392b', safe: '#1e8449', fire: '#c0392b' };
      // the picture inside a sign, in the colour col on the background bg, centred at (cx, cy), r its half size
      function pictoArt(g, kind, cx, cy, r, col, bg) {
        const X = u => cx + u * r, Y = v => cy + v * r, pt = (u, v) => [X(u), Y(v)];
        const fill = (pts, c) => g.poly(pts.map(p => pt(p[0], p[1])), null, true, c || col);
        const thick = (pts, w, c) => g.poly(pts.map(p => pt(p[0], p[1])), { c: c || col, w: w * r, cap: 'round', join: 'round', abs: true }, false);
        const wave = (u, v0, v1, amp) => { const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([u + amp * Math.sin(t * Math.PI * 2), v0 + (v1 - v0) * t]); } thick(pts, 0.09); };
        if (kind === 'goggles') {
          thick([[-0.95, -0.05], [0.95, -0.05]], 0.12);
          [-1, 1].forEach(sd => { g.ellipse(X(sd * 0.42), Y(0), r * 0.42, r * 0.32, 0, null, col); g.ellipse(X(sd * 0.42), Y(0.02), r * 0.27, r * 0.18, 0, null, bg); });
        } else if (kind === 'gloves') {
          [[-0.3, -0.72], [-0.1, -0.88], [0.1, -0.85], [0.29, -0.66]].forEach(([u, v]) => thick([[u, -0.05], [u, v]], 0.19));
          thick([[-0.36, 0.25], [-0.74, -0.18]], 0.19);
          g.poly(roundPts(X(-0.42), Y(-0.12), r * 0.82, r * 0.7, r * 0.18), null, true, col);
          fill([[-0.42, 0.62], [0.4, 0.62], [0.4, 0.95], [-0.42, 0.95]]);
        } else if (kind === 'apron') {
          fill([[-0.27, -0.62], [0.27, -0.62], [0.3, -0.12], [0.55, 0.92], [-0.55, 0.92], [-0.3, -0.12]]);
          g.arc(X(0), Y(-0.62), r * 0.27, Math.PI, 2 * Math.PI, { c: col, w: r * 0.09, abs: true });
          thick([[-0.3, -0.12], [-0.78, -0.02]], 0.09); thick([[0.3, -0.12], [0.78, -0.02]], 0.09);
          g.rect(X(-0.22), Y(0.3), r * 0.44, r * 0.25, { c: bg, w: r * 0.06, abs: true });
        } else if (kind === 'hair') {
          g.circle(X(-0.12), Y(-0.22), r * 0.45, null, col);
          g.ellipse(X(0.48), Y(0.12), r * 0.17, r * 0.42, -0.35, null, col);
          thick([[0.28, -0.12], [0.44, -0.24]], 0.12, bg);
          fill([[-0.7, 0.95], [0.5, 0.95], [0.32, 0.42], [-0.52, 0.42]]);
        } else if (kind === 'wash') {
          thick([[-0.75, -0.72], [0.08, -0.72], [0.08, -0.5]], 0.18);
          [[0.08, -0.28], [-0.06, -0.08], [0.2, -0.06]].forEach(([u, v]) => g.circle(X(u), Y(v), r * 0.07, null, col));
          const bowl = []; for (let k = 0; k <= 16; k++) { const a = Math.PI * k / 16; bowl.push(pt(0.68 * Math.cos(a), 0.22 + 0.55 * Math.sin(a))); }
          g.poly(bowl, null, true, col);
          thick([[-0.68, 0.22], [-0.85, 0.02]], 0.14); thick([[0.68, 0.22], [0.85, 0.02]], 0.14);
        } else if (kind === 'tell') {
          g.poly(roundPts(X(-0.78), Y(-0.62), r * 1.56, r * 1.05, r * 0.25), null, true, col);
          fill([[-0.4, 0.4], [-0.6, 0.88], [-0.05, 0.4]]);
          g.text('!', X(0), Y(0.2), { size: r * 0.95, bold: true, align: 'center', c: bg, free: true });
        } else if (kind === 'waste') {
          fill([[-0.5, -0.38], [0.5, -0.38], [0.4, 0.9], [-0.4, 0.9]]);
          fill([[-0.62, -0.64], [0.62, -0.64], [0.62, -0.47], [-0.62, -0.47]]);
          fill([[-0.16, -0.8], [0.16, -0.8], [0.16, -0.64], [-0.16, -0.64]]);
          [-0.2, 0, 0.2].forEach(u => thick([[u, -0.2], [u * 0.85, 0.72]], 0.06, bg));
        } else if (kind === 'read') {
          fill([[-0.85, -0.5], [-0.05, -0.35], [-0.05, 0.7], [-0.85, 0.55]]); fill([[0.85, -0.5], [0.05, -0.35], [0.05, 0.7], [0.85, 0.55]]);
          [-0.15, 0.05, 0.25].forEach(v => { thick([[-0.72, v - 0.12], [-0.18, v]], 0.05, bg); thick([[0.72, v - 0.12], [0.18, v]], 0.05, bg); });
        } else if (kind === 'heat') {
          fill([[-0.8, 0.5], [0.8, 0.5], [0.8, 0.72], [-0.8, 0.72]]);
          [-0.42, 0, 0.42].forEach(u => wave(u, 0.32, -0.62, 0.09));
        } else if (kind === 'flame') {
          const pts = []; for (let k = 0; k <= 32; k++) { const t = 2 * Math.PI * k / 32; pts.push(pt(0.58 * Math.sin(t) * Math.sin(t / 2), 0.12 - 0.85 * Math.cos(t) * (Math.cos(t) > 0 ? 1 : 0.85))); }
          g.poly(pts, null, true, col);
          const inner = pts.map(p => [cx + (p[0] - cx) * 0.42, cy + 0.38 * r + (p[1] - cy) * 0.42]);
          g.poly(inner, null, true, bg);
        } else if (kind === 'sharp') {
          thick([[-0.78, 0.72], [-0.22, 0.2]], 0.28);
          fill([[-0.28, 0.06], [0.8, -0.72], [0.06, 0.34]]);
        } else if (kind === 'glass') {
          thick([[-0.62, -0.82], [-0.45, -0.7], [-0.45, 0.78], [0.45, 0.78], [0.45, -0.7]], 0.12);
          thick([[0.45, -0.38], [0.05, -0.15], [0.22, 0.08], [-0.18, 0.38]], 0.07);
        } else if (kind === 'electric') {
          fill([[0.18, -0.95], [-0.45, 0.12], [-0.02, 0.12], [-0.22, 0.95], [0.45, -0.18], [0.03, -0.18]]);
        } else if (kind === 'chemical') {
          thick([[-0.78, -0.72], [0.05, -0.05]], 0.3);
          [[0.28, 0.12], [0.28, 0.48]].forEach(([u, v]) => { g.circle(X(u), Y(v), r * 0.1, null, col); fill([[u - 0.07, v - 0.06], [u, v - 0.22], [u + 0.07, v - 0.06]]); });
          fill([[-0.85, 0.72], [0.85, 0.72], [0.85, 0.9], [-0.85, 0.9]]);
        } else if (kind === 'fumes') {
          fill([[-0.15, -0.25], [-0.15, 0.05], [-0.55, 0.85], [0.55, 0.85], [0.15, 0.05], [0.15, -0.25]]);
          [-0.32, 0, 0.32].forEach(u => wave(u, -0.38, -0.95, 0.07));
        } else if (kind === 'nofood') {
          fill([[-0.42, -0.45], [0.32, -0.45], [0.22, 0.6], [-0.32, 0.6]]);
          g.arc(X(0.36), Y(0.04), r * 0.2, -Math.PI / 2, Math.PI / 2, { c: col, w: r * 0.1, abs: true });
        } else if (kind === 'extinguisher') {
          g.poly(roundPts(X(-0.3), Y(-0.38), r * 0.6, r * 1.28, r * 0.18), null, true, col);
          fill([[-0.12, -0.62], [0.12, -0.62], [0.12, -0.38], [-0.12, -0.38]]);
          thick([[-0.05, -0.62], [-0.48, -0.78]], 0.1);
          thick([[0.12, -0.55], [0.55, -0.5], [0.66, 0.25]], 0.08);
        } else if (kind === 'eyewash') {
          const eye = []; for (let k = 0; k <= 16; k++) { const u = -0.7 + 1.4 * k / 16; eye.push(pt(u, -0.3 - 0.36 * (1 - (u / 0.7) ** 2))); }
          for (let k = 16; k >= 0; k--) { const u = -0.7 + 1.4 * k / 16; eye.push(pt(u, -0.3 + 0.36 * (1 - (u / 0.7) ** 2))); }
          g.poly(eye, null, true, col); g.circle(X(0), Y(-0.3), r * 0.22, null, bg); g.circle(X(0), Y(-0.3), r * 0.1, null, col);
          [[-0.35, 0.5], [0, 0.38], [0.35, 0.5]].forEach(([u, v]) => { g.circle(X(u), Y(v), r * 0.08, null, col); fill([[u - 0.06, v - 0.04], [u, v - 0.2], [u + 0.06, v - 0.04]]); });
          fill([[-0.16, 0.72], [0.16, 0.72], [0.16, 0.92], [-0.16, 0.92]]);
        } else if (kind === 'firstaid') {
          fill([[-0.2, -0.65], [0.2, -0.65], [0.2, 0.65], [-0.2, 0.65]]); fill([[-0.65, -0.2], [0.65, -0.2], [0.65, 0.2], [-0.65, 0.2]]);
        }
      }
      function picto(g, kind, cx, cy, R) {
        const fr = PICTO[kind] || 'do', c = SIGN_COL[fr];
        if (fr === 'do') { g.circle(cx, cy, R, null, c); pictoArt(g, kind, cx, cy, R * 0.62, '#ffffff', c); }
        else if (fr === 'warn') {
          const tri = [[cx, cy - R * 0.98], [cx + R * 1.04, cy + R * 0.82], [cx - R * 1.04, cy + R * 0.82]];
          g.poly(tri, { c: DARK, w: R * 0.09, join: 'round', abs: true }, true, c);
          pictoArt(g, kind, cx, cy + R * 0.26, R * 0.46, DARK, c);
        } else if (fr === 'no') {
          g.circle(cx, cy, R * 0.92, { c, w: R * 0.16, abs: true }, '#ffffff');
          pictoArt(g, kind, cx, cy, R * 0.56, DARK, '#ffffff');
          const k = R * 0.65; g.line(cx - k, cy - k, cx + k, cy + k, { c, w: R * 0.16, abs: true });
        } else { g.poly(roundPts(cx - R * 0.95, cy - R * 0.95, R * 1.9, R * 1.9, R * 0.15), null, true, c); pictoArt(g, kind, cx, cy, R * 0.7, '#ffffff', c); }
      }
      const SIGNS = [
        ['goggles', 'Wear safety goggles', 'Protect your eyes from splashes, flying bits and heat.'],
        ['gloves', 'Wear gloves', 'Protect your hands from chemicals, heat and living things.'],
        ['apron', 'Wear a lab coat or apron', 'Protect your skin and your clothes.'],
        ['hair', 'Tie back long hair', 'Keep hair and loose clothing away from flames and equipment.'],
        ['wash', 'Wash your hands', 'Use soap and water after every lab.'],
        ['tell', 'Tell your teacher', 'Report every spill, breakage, cut or burn right away.'],
        ['waste', 'Dispose of waste properly', 'Put waste only where your teacher tells you.'],
        ['heat', 'Hot surface', 'Hot plates and hot glass can burn. Hot glass looks like cold glass.'],
        ['flame', 'Open flame', 'Keep paper, hair and sleeves away from flames.'],
        ['sharp', 'Sharp objects', 'Cut away from your body. Carry scissors and blades pointing down.'],
        ['glass', 'Breakable glass', 'Handle glassware with care. Never pick up broken glass with bare hands.'],
        ['electric', 'Electrical hazard', 'Keep water away from electrical equipment. Unplug by the plug, not the cord.'],
        ['chemical', 'Chemical hazard', 'Never touch, taste or smell a chemical unless your teacher says how.'],
        ['fumes', 'Fumes', 'Work where there is fresh air. Waft a smell toward you with your hand.'],
        ['nofood', 'No eating or drinking', 'Never eat, drink or chew gum in the lab.'],
        ['extinguisher', 'Fire extinguisher', 'Know where it is. In a fire, leave and tell an adult.'],
        ['eyewash', 'Eyewash station', 'If something gets in your eyes, rinse them with water for at least 15 minutes.'],
        ['firstaid', 'First-aid kit', 'Know where it is. Tell your teacher about every injury.']
      ];
      const RULES = [
        ['read', 'Follow your teacher’s instructions. Read all the steps before you start, and ask if you are not sure.'],
        ['goggles', 'Wear safety goggles whenever your teacher tells you to, and keep them on until everyone has finished.'],
        ['hair', 'Tie back long hair, roll up loose sleeves and take off dangling jewellery. Wear closed-toe shoes.'],
        ['nofood', 'Never eat, drink or chew gum in the lab, and never taste anything.'],
        ['fumes', 'Smell something only when you are told to, by gently wafting the air toward your nose with your hand.'],
        ['tell', 'Tell your teacher right away about any spill, breakage, cut or burn, however small.'],
        ['extinguisher', 'Know where the eyewash station, fire extinguisher, fire blanket and first-aid kit are.'],
        ['heat', 'Hot glass and hot plates look the same as cold ones. Let them cool, and use tongs or a holder.'],
        ['flame', 'When you heat a test tube, point its open end away from yourself and others.'],
        ['glass', 'Never pick up broken glass with bare hands. Tell your teacher; it goes in a special container.'],
        ['electric', 'Keep water away from electrical equipment, and unplug a cord by pulling the plug, not the cord.'],
        ['waste', 'Dispose of chemicals and materials only as your teacher tells you. Pour nothing down the drain unless told to.'],
        ['gloves', 'Handle chemicals, living things and specimens only as your teacher shows you, with gloves if told to.'],
        ['wash', 'Clean up your work area, then wash your hands with soap and water before you leave.']
      ];
      const PROMISES = ['I will follow all the safety rules and my teacher’s instructions.', 'I will wear safety goggles and other protection when I am told to.',
        'I will never eat, drink or taste anything in the lab.', 'I will tell my teacher right away about any accident, spill or breakage.',
        'I will know where the safety equipment is.', 'I will keep my work area clean and clean up when I finish.', 'I will act responsibly and never fool around in the lab.'];
      function signLegend(g, P, x, y, w) {
        const items = [['do', 'Blue circle: something you must do'], ['warn', 'Yellow triangle: a warning'], ['no', 'Red circle with a bar: something you must not do'],
          ['safe', 'Green square: safety equipment'], ['fire', 'Red square: fire equipment']], cols = w > 230 ? 5 : 3, cw = w / cols, rh = 6.5;
        items.forEach(([fr, t], i) => {
          const xx = x + (i % cols) * cw, yy = y + Math.floor(i / cols) * rh + 3, R = 2.2, c = SIGN_COL[fr];
          if (fr === 'do') g.circle(xx + R, yy, R, null, c);
          else if (fr === 'warn') g.poly([[xx + R, yy - R], [xx + 2 * R, yy + R * 0.8], [xx, yy + R * 0.8]], { c: DARK, w: 0.2 }, true, c);
          else if (fr === 'no') { g.circle(xx + R, yy, R * 0.85, { c, w: 0.5 }, '#ffffff'); g.line(xx + R * 0.4, yy - R * 0.6, xx + R * 1.6, yy + R * 0.6, { c, w: 0.5 }); }
          else g.rect(xx, yy - R, 2 * R, 2 * R, null, c);
          fit(g, t, xx + 2 * R + 1.5, yy + 1, cw - 2 * R - 3, { size: 2.6, c: P.textCol });
        });
        return Math.ceil(items.length / cols) * rh + 1;
      }
      defTemplate(462, 'lab-safety', 'Lab safety rules, signs and contract', SCI,
        'Science lab safety: a rules sheet with a sign beside each rule, a sheet of safety signs drawn in the usual colours (blue circle: must do; yellow triangle: warning; red circle: must not; green square: safety equipment; red square: fire equipment), each with what it means, and a safety contract with signature lines for the student and a parent or guardian.',
        [pSel('lsSheet', 'Sheet', 'rules', [['rules', 'Safety rules'], ['signs', 'Safety signs and what they mean'], ['contract', 'Safety contract']]),
          on(pText('lsSchool', 'School or class (contract)', ''), P => P.lsSheet === 'contract'), NAME, on(PRINT_TIPS.param(), P => P.lsSheet !== 'contract')],
        (g, P, A0) => {
          if (P.lsSheet === 'contract') {
            const A = top(g, P, A0, 'Science safety contract');
            let y = A.y;
            if (P.lsSchool) { fitFree(g, P.lsSchool, A.x + A.w / 2, y + 2, A.w, { size: 3.6, align: 'center', c: P.textCol }); y += 7; }
            y = para(g, 'Science is hands-on, and safety comes first. Read each promise, tick the box, and sign at the bottom with a parent or guardian.', A.x, y + 4, A.w, { size: 3.3, lh: 4.6, c: P.textCol }) + 3;
            const rh = Math.min(13, (A.h * 0.42) / PROMISES.length);
            PROMISES.forEach((t, i) => { tickBox(g, P, A.x + 1, y + rh / 2 + 1.8, 4.2); fit(g, t, A.x + 8, y + rh / 2 + 1.2, A.w - 9, { size: 3.3, c: P.textCol }); y += rh; });
            y += 3;
            fit(g, 'Questions for home', A.x, y + 4, A.w, { size: 3.6, bold: true, c: ink(P) }); y += 8;
            fit(g, 'Do you wear contact lenses?', A.x, y + 3, A.w * 0.6, { size: 3.2, c: P.textCol });
            ['Yes', 'No'].forEach((t, k) => { const x = A.x + A.w * 0.66 + k * 22; tickBox(g, P, x, y + 3.6, 4); fit(g, t, x + 6, y + 3, 14, { size: 3.2, c: P.textCol }); }); y += 8;
            y = para(g, 'Is there anything (an allergy, for example to latex, foods or animals) your teacher should know about for science activities?', A.x, y + 3, A.w, { size: 3.2, lh: 4.4, c: P.textCol });
            const sh = Math.min(20, (A.y + A.h - y) / 6), ySig = A.y + A.h - 3 * sh - 2;
            writeLines(g, P, A.x, y - 4, A.w, Math.min(40, ySig - y - 2), 9); y = ySig;
            const sigs = [['Student signature', 'Date'], ['Parent or guardian signature', 'Date'], ['Teacher signature', 'Date']];
            sigs.forEach((sg, k) => { const yy = y + (k + 1) * sh - 3; rule(g, P, A.x, A.x + A.w * 0.62, yy); rule(g, P, A.x + A.w * 0.68, A.x + A.w, yy);
              fit(g, sg[0], A.x, yy + 3.5, A.w * 0.6, { size: 2.7, italic: true, c: GREY }); fit(g, sg[1], A.x + A.w * 0.68, yy + 3.5, A.w * 0.3, { size: 2.7, italic: true, c: GREY }); });
            return 'A safety contract.';
          }
          const A1 = PRINT_TIPS.reserve(g, P, A0, 'mat');
          if (P.lsSheet === 'signs') {
            const A = top(g, P, A1, 'Lab safety signs');
            const lh = signLegend(g, P, A.x, A.y, A.w), cols = A.w > A.h ? 3 : 2, rows = Math.ceil(SIGNS.length / cols), gap = 2.2, y0 = A.y + lh + 2;
            const cw = (A.w - gap * (cols - 1)) / cols, ch = (A.y + A.h - y0 - gap * (rows - 1)) / rows;
            SIGNS.forEach((s, i) => {
              const x = A.x + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + gap), R = Math.min(ch * 0.4, 11), tx = x + 2 * R + 6, tw = x + cw - tx - 2;
              g.rect(x, y, cw, ch, { c: '#c8ced4', w: 0.25 });
              picto(g, s[0], x + R + 3, y + ch / 2, R);
              const ts = Math.min(3.5, ch * 0.17), ns = Math.min(2.8, ch * 0.13), n = nLines(g, s[2], tw, ns), th = ts * 1.4 + n * ns * 1.28;
              let yy = y + (ch - th) / 2 + ts;
              fit(g, s[1], tx, yy, tw, { size: ts, bold: true, c: P.textCol }); yy += ts * 0.5 + ns * 1.2;
              para(g, s[2], tx, yy, tw, { size: ns, lh: ns * 1.28, c: P.textCol });
            });
            return 'Lab safety signs with what each one means.';
          }
          const A = top(g, P, A1, 'Lab safety rules'), n = RULES.length, gap = 1.6, rh = (A.h - gap * (n - 1)) / n;
          RULES.forEach((ru, i) => {
            const y = A.y + i * (rh + gap), R = Math.min(rh * 0.38, 6), tx = A.x + 2 * R + 14, tw = A.x + A.w - tx - 2;
            g.rect(A.x, y, A.w, rh, null, i % 2 ? '#ffffff' : '#f3f5f7');
            fitFree(g, String(i + 1), A.x + 4, y + rh / 2 + 1.4, 6, { size: 4, bold: true, align: 'center', c: ink(P) });
            picto(g, ru[0], A.x + 9 + R, y + rh / 2, R);
            const s = Math.min(3.5, rh * 0.3), L = nLines(g, ru[1], tw, s);
            para(g, ru[1], tx, y + rh / 2 - (L - 1) * s * 0.66 + s * 0.35, tw, { size: s, lh: s * 1.32, c: P.textCol });
          });
          return 'Lab safety rules.';
        });

      /* ======================================================================
         463 Design process
         ====================================================================== */
      const DSTEPS = [
        ['Ask', 'What is the problem? Who is it for? What must it do, and what are the limits?', '#1f618d'],
        ['Imagine', 'Brainstorm many ideas. Then choose the most promising one.', '#6c3483'],
        ['Plan', 'Draw a labelled diagram. List the materials and the steps.', '#148f77'],
        ['Create', 'Build it by following your plan.', '#1e8449'],
        ['Test', 'Try it out. Does it solve the problem? Record what happens.', '#d35400'],
        ['Improve', 'What could work better? Change it, then test it again.', '#c0392b']
      ];
      function dIcon(g, k, cx, cy, r, c) {
        const o = { c, w: Math.max(0.35, r * 0.12), cap: 'round', join: 'round', abs: true };
        if (k === 0) g.text('?', cx, cy + r * 0.55, { size: r * 1.7, bold: true, align: 'center', c, free: true });
        else if (k === 1) { g.circle(cx, cy - r * 0.2, r * 0.5, o); g.rect(cx - r * 0.24, cy + r * 0.36, r * 0.48, r * 0.36, o); [-60, -30, -90, -120, -150].forEach(a => { const t = a * Math.PI / 180; g.line(cx + Math.cos(t) * r * 0.68, cy - r * 0.2 + Math.sin(t) * r * 0.68, cx + Math.cos(t) * r * 0.9, cy - r * 0.2 + Math.sin(t) * r * 0.9, o); }); }
        else if (k === 2) { g.line(cx - r * 0.6, cy + r * 0.6, cx + r * 0.35, cy - r * 0.35, { c, w: r * 0.34, abs: true }); g.poly([[cx + r * 0.23, cy - r * 0.47], [cx + r * 0.47, cy - r * 0.23], [cx + r * 0.7, cy - r * 0.7]], null, true, c); g.line(cx - r * 0.8, cy + r * 0.85, cx + r * 0.8, cy + r * 0.85, o); }
        else if (k === 3) { const pts = []; for (let i = 0; i < 32; i++) { const a = (i + 0.5) * Math.PI / 16, rr = (Math.floor(i / 2) % 2) ? r * 0.55 : r * 0.78; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } g.poly(pts, null, true, c); g.circle(cx, cy, r * 0.24, null, '#ffffff'); }
        else if (k === 4) { g.rect(cx - r * 0.55, cy - r * 0.7, r * 1.1, r * 1.45, o); M.tick(g, cx, cy + r * 0.05, r * 0.8, c); }
        else { g.arc(cx, cy, r * 0.6, -0.3 * Math.PI, 1.35 * Math.PI, o); const a = -0.3 * Math.PI, ex = cx + r * 0.6 * Math.cos(a), ey = cy + r * 0.6 * Math.sin(a); g.poly([[ex + r * 0.28, ey - r * 0.12], [ex - r * 0.15, ey - r * 0.3], [ex - r * 0.02, ey + r * 0.2]], null, true, c); }
      }
      // the six steps round a circle; prompts outside each step if there is room
      function dCycle(g, P, B, prompts) {
        const cx = B.x + B.w / 2, cy = B.y + B.h / 2, R = prompts ? Math.min(B.h * 0.34, B.w * 0.33) : Math.min(B.h * 0.36, B.w * 0.36), rn = R * (prompts ? 0.42 : 0.38);
        const hole = (R - rn) * 1.8;
        fit(g, 'The design process', cx, cy - 1, hole, { size: Math.min(5, R * 0.12), bold: true, align: 'center', c: P.textCol });
        centred(g, 'Go round as many times as you need.', cx, cy + Math.min(5, R * 0.12) + 1, hole, Math.min(3, R * 0.07), { italic: true, c: GREY }, 2);
        const ang = k => (-90 + k * 60) * Math.PI / 180;
        DSTEPS.forEach((st, k) => {
          const a0 = ang(k) + rn / R * 1.06, a1 = ang(k + 1) - rn / R * 1.06, pts = [];
          for (let i = 0; i <= 16; i++) { const a = a0 + (a1 - a0) * i / 16; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
          g.poly(pts.slice(0, -1), { c: '#999999', w: 0.6 }, false);
          const p = pts[pts.length - 2], q = pts[pts.length - 1];
          arrow(g, p[0], p[1], q[0], q[1], '#999999', 0.6, 2.6);
        });
        DSTEPS.forEach((st, k) => {
          const a = ang(k), x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), c = st[2];
          g.circle(x, y, rn, { c, w: 0.6 }, tint(c, 0.9));
          if (!prompts) {
            dIcon(g, k, x, y - rn * 0.22, rn * 0.42, c);
            fit(g, st[0], x, y + rn * 0.62, rn * 1.7, { size: Math.min(5, rn * 0.3), bold: true, align: 'center', c });
            return;
          }
          dIcon(g, k, x, y - rn * 0.56, rn * 0.22, c);
          fit(g, st[0], x, y - rn * 0.08, rn * 1.6, { size: Math.min(6, rn * 0.2), bold: true, align: 'center', c });
          centred(g, st[1], x, y + rn * 0.4, rn * 1.55, Math.min(3.4, rn * 0.12), { c: P.textCol }, 4);
        });
      }
      defTemplate(463, 'design-process', 'Design process cycle and planning sheet', SCI,
        'The engineering design process as a cycle (ask, imagine, plan, create, test, improve) with a picture and a question for each step: a poster, the cycle with a writing box for each step, or a two-page planning sheet (problem, criteria and constraints, three idea sketches, the chosen design, materials, steps, test results and improvements).',
        [pSel('dpSheet', 'Sheet', 'poster', [['poster', 'Cycle poster'], ['boxes', 'Cycle with a box for each step'], ['plan', 'Planning sheet (two pages)']]), NAME,
          on(PRINT_TIPS.param(), P => P.dpSheet === 'poster')],
        (g, P, A0, local) => {
          if (P.dpSheet === 'poster') {
            const A = top(g, P, PRINT_TIPS.reserve(g, P, A0, 'mat'), 'Design process');
            dCycle(g, P, A, true);
            return 'The design process as a cycle.';
          }
          if (P.dpSheet === 'boxes') {
            const A = top(g, P, A0, 'Design process'), ch = Math.min(A.h * 0.36, 95);
            dCycle(g, P, { x: A.x, y: A.y, w: A.w, h: ch }, false);
            const gap = 3, cols = A.w > A.h ? 3 : 2, rows = 6 / cols, bw = (A.w - gap * (cols - 1)) / cols, y0 = A.y + ch + 3, bh = (A.y + A.h - y0 - gap * (rows - 1)) / rows;
            DSTEPS.forEach((st, k) => lbox(g, P, A.x + (k % cols) * (bw + gap), y0 + Math.floor(k / cols) * (bh + gap), bw, bh, st[0], st[1], { c: st[2], lc: st[2], fill: '#ffffff' }));
            return 'The design process with a box for each step.';
          }
          const A = top(g, P, A0, local ? 'Design plan (continued)' : 'Design plan'), gap = 3;
          if (!local) {
            let y = A.y;
            field(g, P, 'Project:', A.x, A.x + A.w, y + 4, 3.4); y += 9;
            lbox(g, P, A.x, y, A.w, 34, 'Ask: what is the problem?', 'Who is it for? Why does it matter?', { c: DSTEPS[0][2], lc: DSTEPS[0][2] }); y += 34 + gap;
            const hw = (A.w - gap) / 2;
            lbox(g, P, A.x, y, hw, 42, 'Criteria', 'What must the design do to succeed?', { c: DSTEPS[0][2] });
            lbox(g, P, A.x + hw + gap, y, hw, 42, 'Constraints', 'The limits: time, materials, size, cost.', { c: DSTEPS[0][2] }); y += 42 + gap;
            fit(g, 'Imagine: sketch three different ideas.', A.x, y + 4.5, A.w, { size: 3.6, bold: true, c: DSTEPS[1][2] }); y += 7;
            const tw = (A.w - 2 * gap) / 3, bh = A.y + A.h - y - 16;
            ['Idea 1', 'Idea 2', 'Idea 3'].forEach((t, k) => lbox(g, P, A.x + k * (tw + gap), y, tw, bh, t, null, { lines: false, c: DSTEPS[1][2] }));
            y += bh + 4;
            field(g, P, 'The idea I chose, and why:', A.x, A.x + A.w, y + 4, 3.2); rule(g, P, A.x, A.x + A.w, y + 11);
            return 'Page 1 of the design plan.';
          }
          let y = A.y;
          const hw = (A.w - gap) / 2, dh = A.h * 0.36;
          lbox(g, P, A.x, y, A.w * 0.64, dh, 'Plan: my design', 'Draw it and label the parts and sizes.', { lines: false, c: DSTEPS[2][2], lc: DSTEPS[2][2] });
          lbox(g, P, A.x + A.w * 0.64 + gap, y, A.w * 0.36 - gap, dh, 'Materials', null, { c: DSTEPS[2][2] }); y += dh + gap;
          lbox(g, P, A.x, y, A.w, 36, 'Create: the steps I will follow', null, { c: DSTEPS[3][2], lc: DSTEPS[3][2] }); y += 36 + gap;
          fit(g, 'Test: what happened?', A.x, y + 4.5, A.w, { size: 3.6, bold: true, c: DSTEPS[4][2] }); y += 7;
          const th = Math.min(52, (A.y + A.h - y) * 0.55);
          g.table({ x: A.x, y, w: A.w, h: th }, [{ label: 'Test', w: 0.5 }, { label: 'What I tested', w: 2 }, { label: 'What happened', w: 2.5 }, { label: 'Change to make', w: 2.5 }], 9, 7, { rows: Math.floor((th - 7) / 9), headFill: '#eef1f4' });
          y += th + gap;
          lbox(g, P, A.x, y, A.w, A.y + A.h - y, 'Improve: what I changed, and how well it worked', null, { c: DSTEPS[5][2], lc: DSTEPS[5][2] });
          return 'Page 2 of the design plan.';
        }, { pages: P => (P.dpSheet === 'plan' ? 2 : 1) });

      /* ======================================================================
         464 Orthographic projection
         ====================================================================== */
      // a block shape: h[i][j] cubes high; i runs across the front (left to right), j from the front to the back
      function orthoShape(r, n, hmax) {
        let best = null;
        for (let tries = 0; tries < 60; tries++) {
          const target = ri(r, 3, Math.min(n * n, 6)), cells = [[ri(r, 0, n - 1), ri(r, 0, n - 1)]];
          for (let guard = 0; cells.length < target && guard < 300; guard++) {
            const c = cells[Math.floor(r() * cells.length)], d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(r() * 4)], a = c[0] + d[0], b = c[1] + d[1];
            if (a < 0 || b < 0 || a >= n || b >= n || cells.some(e => e[0] === a && e[1] === b)) continue;
            cells.push([a, b]);
          }
          const hs = cells.map(() => ri(r, 1, hmax)), tot = hs.reduce((s, v) => s + v, 0);
          const i0 = Math.min(...cells.map(c => c[0])), j0 = Math.min(...cells.map(c => c[1])), ni = Math.max(...cells.map(c => c[0])) - i0 + 1, nj = Math.max(...cells.map(c => c[1])) - j0 + 1;
          const h = Array.from({ length: ni }, () => Array(nj).fill(0));
          cells.forEach((c, k) => { h[c[0] - i0][c[1] - j0] = hs[k]; });
          const S = { h, ni, nj, hm: Math.max(...hs), tot };
          if (tot >= 4 && tot <= 12 && new Set(hs).size > 1 && ni > 1 && nj > 1) return S;
          if (!best && tot >= 3) best = S;
        }
        return best;
      }
      // each view as a function (column, row from the bottom) → the depth of what is seen there, or null
      function orthoViews(S) {
        const { h, ni, nj, hm } = S;
        const front = (i, k) => { if (i < 0 || i >= ni || k < 0 || k >= hm) return null; for (let j = 0; j < nj; j++) if (h[i][j] > k) return j; return null; };
        const side = (j, k) => { if (j < 0 || j >= nj || k < 0 || k >= hm) return null; for (let i = ni - 1; i >= 0; i--) if (h[i][j] > k) return i; return null; };
        const topv = (i, j) => (i < 0 || i >= ni || j < 0 || j >= nj || !h[i][j] ? null : h[i][j]);
        return { front: [front, ni, hm], top: [topv, ni, nj], side: [side, nj, hm] };
      }
      // a view drawn on squares from (gx, gyB) up: filled squares, heavy lines at the outline and wherever the depth changes
      function drawView(g, gx, gyB, cs, view, c) {
        const [val, cols, rows] = view, segs = [];
        for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) if (val(a, b) != null) g.fillRect(gx + a * cs, gyB - (b + 1) * cs, cs, cs, tint(c, 0.8), 1);
        const edge = (p, q) => (p == null) !== (q == null) || (p != null && q != null && p !== q);
        for (let a = 0; a <= cols; a++) for (let b = 0; b < rows; b++) if (edge(val(a - 1, b), val(a, b))) segs.push([gx + a * cs, gyB - b * cs, gx + a * cs, gyB - (b + 1) * cs]);
        for (let b = 0; b <= rows; b++) for (let a = 0; a < cols; a++) if (edge(val(a, b - 1), val(a, b))) segs.push([gx + a * cs, gyB - b * cs, gx + (a + 1) * cs, gyB - b * cs]);
        g.lines(segs, { c, w: 0.6, cap: 'round' });
      }
      const C30 = Math.cos(Math.PI / 6);
      // isometric lattice dots in B, through the point (ox, oy), spacing d
      function isoDots(g, B, ox, oy, d, col, rad) {
        const pts = [], dx = C30 * d, m0 = Math.ceil((B.x - ox) / dx), m1 = Math.floor((B.x + B.w - ox) / dx);
        for (let m = m0; m <= m1; m++) {
          const t0 = Math.ceil((B.y - oy) / (d / 2)), t1 = Math.floor((B.y + B.h - oy) / (d / 2));
          for (let t = t0; t <= t1; t++) if (((t - m) % 2 + 2) % 2 === 0) pts.push([ox + m * dx, oy + t * d / 2]);
        }
        if (pts.length < 60000) g.dots(pts, rad || 0.3, col || '#888888');
      }
      function isoShape(g, P, S, B, dots) {
        const { h, ni, nj, hm } = S, X = (i, j) => (i + j) * C30, Y = (i, j, k) => (i - j) * 0.5 - k;
        const xs = [0, X(ni, nj)], ys = [Y(0, nj, hm), Y(ni, 0, 0)];
        const room = { w: B.w, h: B.h - 6 }, d = Math.min(room.w / (xs[1] - xs[0] + 2.2), room.h / (ys[1] - ys[0] + 1.2), 12);
        const ox = B.x + (B.w - (xs[1] - xs[0]) * d) / 2 + d * 0.6, oy = B.y + 2 + (room.h - (ys[1] - ys[0]) * d) / 2 - ys[0] * d;
        const pt = (i, j, k) => [ox + X(i, j) * d, oy + Y(i, j, k) * d];
        if (dots) isoDots(g, B, ox, oy, d, '#b0b0b0', 0.28);
        const cubes = [];
        for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) for (let k = 0; k < h[i][j]; k++) cubes.push([i, j, k]);
        cubes.sort((a, b) => (a[0] - a[1] + a[2]) - (b[0] - b[1] + b[2]));
        const o = { c: '#333333', w: 0.3, join: 'round' }, ct = '#ffffff', cf = tint(ink(P), 0.72), cr = tint(ink(P), 0.45);
        cubes.forEach(([i, j, k]) => {
          g.poly([pt(i, j, k + 1), pt(i + 1, j, k + 1), pt(i + 1, j + 1, k + 1), pt(i, j + 1, k + 1)], o, true, ct);
          g.poly([pt(i, j, k), pt(i + 1, j, k), pt(i + 1, j, k + 1), pt(i, j, k + 1)], o, true, cf);
          g.poly([pt(i + 1, j, k), pt(i + 1, j + 1, k), pt(i + 1, j + 1, k + 1), pt(i + 1, j, k + 1)], o, true, cr);
        });
        const f = pt(ni / 2, 0, 0), ux = -C30, uy = 0.5, L = Math.min(d * 1.3, 9), t0 = [f[0] + ux * (L + 1.5), f[1] + uy * (L + 1.5)];
        arrow(g, t0[0], t0[1], f[0] + ux * 1.2, f[1] + uy * 1.2, KEYC, 0.45, 2);
        fit(g, 'Front', t0[0], t0[1] + 3.2, 16, { size: 2.8, bold: true, align: 'right', c: KEYC });
      }
      defTemplate(464, 'orthographic', 'Orthographic projection: isometric and three views', SCI,
        'Isometric dot paper with front, top and right side view grids set out in third-angle projection (the North American way), and a practice sheet of block shapes drawn in isometric: draw the top, front and right side views of each. The answer key shows the views, with heavy lines at the outline and wherever the depth changes.',
        [pSel('oSheet', 'Sheet', 'practice', [['practice', 'Block shapes: draw the three views'], ['blank', 'Isometric dot paper and view grids']]),
          on(pInt('oCount', 'Shapes per page', 4, 2, 5), P => P.oSheet === 'practice'), on(pSel('oSize', 'Size of the shapes', '3', [['2', 'Small (up to 2 × 2 cubes)'], ['3', 'Medium (up to 3 × 3)'], ['4', 'Large (up to 4 × 4)']]), P => P.oSheet === 'practice'),
          on(pBool('oDots', 'Dots behind the shapes', true), P => P.oSheet === 'practice'),
          on(pLen('oDot', 'Dot spacing', 6, 4, 12), P => P.oSheet === 'blank'), on(SEED(), P => P.oSheet === 'practice'), on(KEY(), P => P.oSheet === 'practice'), NAME],
        (g, P, A0, local) => {
          const col = ink(P);
          if (P.oSheet === 'blank') {
            const A = top(g, P, A0, 'Isometric drawing and orthographic views'), ih = A.h * 0.5;
            fit(g, 'Isometric drawing', A.x, A.y + 3.5, A.w, { size: 3.4, bold: true, c: P.textCol });
            const I = { x: A.x, y: A.y + 6, w: A.w, h: ih - 8 };
            g.rect(I.x, I.y, I.w, I.h, { c: '#c8ced4', w: 0.25 });
            isoDots(g, { x: I.x + 2, y: I.y + 2, w: I.w - 4, h: I.h - 4 }, I.x + I.w / 2, I.y + I.h / 2, P.oDot, '#555555', 0.35);
            const y0 = A.y + ih + 2, Hb = A.y + A.h - y0, cs = 5, gx = Math.max(3, Math.floor((A.w - 12) / (2 * cs))), gyN = Math.max(3, Math.floor((Hb - 14) / (2 * cs)));
            const gw = gx * cs, gh = gyN * cs, x1 = A.x, x2 = A.x + gw + 12, yTop = y0 + 4, yFront = yTop + gh + 9;
            const grid = (x, y, label) => { fit(g, label, x, y - 1.2, gw, { size: 3.2, bold: true, c: P.textCol }); g.grid({ x, y, w: gw, h: gh }, cs, cs, { align: 'start', minor: { c: P.ink, w: 0.15 }, border: true, major: { c: col, w: 0.35 } }); };
            grid(x1, yTop, 'Top view'); grid(x1, yFront, 'Front view'); grid(x2, yFront, 'Right side view');
            para(g, 'Third-angle projection, the way it is done in North America: the top view goes above the front view, and the right side view goes to the right of the front view. Line the views up with each other.', x2, yTop + 3, gw, { size: 3, lh: 4.1, c: P.textCol });
            return 'Isometric dot paper and view grids.';
          }
          const key = isKeyOf(P, local), A = top(g, P, A0, 'Draw the three views', key), r = makeRng(P.seed * 487 + 13), n = P.oCount, N = +P.oSize, hmax = N >= 3 ? 3 : 2;
          const shapes = []; for (let k = 0; k < n; k++) shapes.push(orthoShape(r, N, hmax));
          const intro = 'For each shape, draw the top, front and right side views on the grids. The arrow shows the front. Use heavy lines for the outline and wherever the depth changes.';
          const iy = para(g, intro, A.x, A.y + 3, A.w, { size: 3, lh: 4, italic: true, c: '#555555' });
          const B = { x: A.x, y: iy + 1, w: A.w, h: A.y + A.h - iy - 1 }, rh = B.h / n, G = N + 1;
          const iw = B.w * 0.3, cs = Math.max(3, Math.min(7, (rh - 9) / G, (B.w - iw - 16) / (3 * G))), gw = G * cs;
          shapes.forEach((S, k) => {
            const y = B.y + k * rh;
            if (k) g.line(B.x, y, B.x + B.w, y, { c: '#cccccc', w: 0.2 });
            fitFree(g, (k + 1) + '.', B.x, y + 5, 8, { size: 3.6, bold: true, c: P.textCol });
            if (!S) return;
            isoShape(g, P, S, { x: B.x + 6, y: y + 1, w: iw - 6, h: rh - 2 }, P.oDots);
            const V = orthoViews(S), gy = y + 6.5, gb = gy + gw, sp = (B.w - iw - 3 * gw) / 3;
            [['Top', V.top], ['Front', V.front], ['Right side', V.side]].forEach(([t, view], i) => {
              const gx = B.x + iw + sp * (i + 0.5) + i * gw;
              fit(g, t, gx + gw / 2, gy - 1.5, gw + sp * 0.8, { size: 3, bold: true, align: 'center', c: P.textCol });
              g.grid({ x: gx, y: gy, w: gw, h: gw }, cs, cs, { align: 'start', minor: { c: tint(P.ink, 0.3), w: 0.12 } });
              if (key) drawView(g, gx, gb, cs, view, KEYC);
            });
          });
          return key ? 'The answer key.' : 'Block shapes to draw in three views.';
        }, { pages: P => (P.oSheet === 'practice' && P.key ? 2 : 1) });

      /* ======================================================================
         465 Recipe scaling
         ====================================================================== */
      const RECIPES = {
        pancakes: ['Pancakes', 8, '{1} pancakes', [['All-purpose flour', 250, 'mL'], ['Sugar', 15, 'mL'], ['Baking powder', 10, 'mL'], ['Salt', 1, 'mL'], ['Milk', 250, 'mL'], ['Eggs', 1, ''], ['Vegetable oil', 30, 'mL']]],
        trail: ['Trail mix', 6, '{1} servings', [['Oat cereal', 180, 'g'], ['Raisins', 120, 'g'], ['Sunflower seeds', 90, 'g'], ['Pumpkin seeds', 60, 'g'], ['Dried cranberries', 60, 'g'], ['Chocolate chips', 30, 'g']]],
        lemonade: ['Lemonade', 6, '{1} glasses', [['Water', 1500, 'mL'], ['Lemon juice', 250, 'mL'], ['Sugar', 125, 'mL']]],
        smoothie: ['Berry smoothie', 2, '{1} glasses', [['Frozen berries', 250, 'mL'], ['Bananas', 1, ''], ['Plain yogurt', 175, 'mL'], ['Milk', 125, 'mL']]]
      };
      const FACTOR_SHOW = { '0.25': '×¼', '0.5': '×½', '1.5': '×1½', '2': '×2', '3': '×3', '4': '×4' };
      function recipeCard(g, P, C, key) {
        const R = RECIPES[P.rsRecipe], f = P.rsFactor === 'any' ? null : +P.rsFactor, kc = KEYC;
        g.rect(C.x, C.y, C.w, C.h, { c: ink(P), w: 0.4 });
        const x = C.x + 3, w = C.w - 6, s = Math.max(2.6, Math.min(3.4, C.h / 42));
        let y = C.y + 3;
        fit(g, 'Recipe scaling', x + w / 2, y + 5, w - (key ? 60 : 0), { size: 5, bold: true, align: 'center', c: P.textCol });
        if (key) fit(g, 'Answer key', x + w - 1, y + 5, 28, { size: 3.4, bold: true, align: 'right', c: KEYC });
        y += 9;
        if (P.nameLine) { field(g, P, 'Name:', x, x + w * 0.6, y + s, s); field(g, P, 'Date:', x + w * 0.64, x + w, y + s, s); y += s * 2.4; }
        const half = w / 2 - 2;
        if (R) { fit(g, 'Recipe:', x, y + s, half * 0.4, { size: s, bold: true, c: P.textCol }); fit(g, R[0], x + g.textWidth('Recipe:', s) * 1.1 + 2, y + s, half * 0.7, { size: s, c: P.textCol }); }
        else field(g, P, 'Recipe:', x, x + half, y + s, s);
        fit(g, 'Multiply by:', x + w / 2 + 2, y + s, half * 0.6, { size: s, bold: true, c: P.textCol });
        const fx = x + w / 2 + 2 + Math.min(g.textWidth('Multiply by:', s) * 1.1, half * 0.6) + 2;
        if (f) fitFree(g, FACTOR_SHOW[P.rsFactor], fx, y + s, x + w - fx, { size: s * 1.3, bold: true, c: ink(P) }); else rule(g, P, fx, x + w, y + s + 0.6);
        y += s * 2.4;
        const mk = R ? I18N.T(R[2], R[1]) : '';
        if (R) { fit(g, 'Original recipe makes:', x, y + s, half * 0.62, { size: s, bold: true, c: P.textCol }); fit(g, mk, x + Math.min(g.textWidth('Original recipe makes:', s) * 1.1, half * 0.62) + 2, y + s, half * 0.4, { size: s, c: P.textCol }); }
        else field(g, P, 'Original recipe makes:', x, x + half, y + s, s);
        field(g, P, 'New recipe makes:', x + w / 2 + 2, x + w, y + s, s);
        if (key && R && f) fit(g, I18N.T(R[2], M.num(R[1] * f)), x + w / 2 + 2 + Math.min(g.textWidth('New recipe makes:', s) * 1.1, half * 0.6) + 3, y + s - 0.4, half * 0.45, { size: s, bold: true, c: kc });
        y += s * 2.8;
        const items = R ? R[3] : [], nRows = Math.max(items.length, R ? 0 : P.rsRows), qh = P.rsThink ? s * 9 : 0, hh = 8;
        const rh = Math.min(C.h > 200 ? 12 : 9, (C.y + C.h - 3 - y - hh - qh) / Math.max(1, nRows));
        const tb = g.table({ x, y, w, h: hh + rh * nRows }, [{ label: 'Ingredient', w: 2.4 }, { label: 'Original amount', w: 1.5 }, { label: '× factor', w: 0.9 }, { label: 'New amount', w: 1.5 }], rh, hh, { rows: nRows, headFill: '#eef1f4', size: Math.min(3, s * 0.95) });
        const xs = tb.xs, ts = Math.min(3.3, rh * 0.48);
        for (let i = 0; i < nRows; i++) {
          const yy = y + hh + i * rh + rh / 2 + ts * 0.36, it = items[i];
          if (f) fitFree(g, FACTOR_SHOW[P.rsFactor], (xs[2] + xs[3]) / 2, yy, xs[3] - xs[2] - 2, { size: ts, align: 'center', c: ink(P) });
          if (!it) continue;
          fit(g, it[0], xs[0] + 2, yy, xs[1] - xs[0] - 3, { size: ts, c: P.textCol });
          fitFree(g, it[2] ? M.q(it[1], it[2]) : M.num(it[1]), xs[2] - 2, yy, xs[2] - xs[1] - 3, { size: ts, align: 'right', c: P.textCol });
          if (key && f) fitFree(g, it[2] ? M.q(it[1] * f, it[2]) : M.num(it[1] * f), xs[4] - 2, yy, xs[4] - xs[3] - 3, { size: ts, bold: true, align: 'right', c: kc });
        }
        y += tb.h + 2;
        if (P.rsThink) {
          y = para(g, 'Multiply every amount by the same number and keep the same units. Which new amounts would be hard to measure? How would you round them?', x, y + s, w, { size: s * 0.92, lh: s * 1.25, italic: true, c: '#555555' });
          const lh = Math.min(C.y + C.h - y + 2, 4 * 7.5 + 2);
          writeLines(g, P, x, y - 4, w, lh, 7.5); y += lh - 2;
        }
        if (C.y + C.h - 3 - y > 35) lbox(g, P, x, y + 2, w, C.y + C.h - 3 - y - 2, 'Show your work', null, { lines: false, c: '#9aa5b1' });
      }
      defTemplate(465, 'recipe-scaling', 'Recipe scaling card', PLAN,
        'A recipe card with the original amounts and a column for the new amounts after multiplying by ½, 2, 3 and so on, in metric units (mL, g). Use a sample recipe (pancakes, trail mix, lemonade or a berry smoothie) with an answer key, or leave it blank for any recipe. One or two cards to a page.',
        [pSel('rsRecipe', 'Recipe', 'pancakes', [['pancakes', 'Pancakes (makes 8)'], ['trail', 'Trail mix (6 servings)'], ['lemonade', 'Lemonade (6 glasses)'], ['smoothie', 'Berry smoothie (2 glasses)'], ['blank', 'Blank: write in any recipe']]),
          pSel('rsFactor', 'Multiply by', '2', [['0.5', '×½'], ['2', '×2'], ['3', '×3'], ['4', '×4'], ['1.5', '×1½'], ['0.25', '×¼'], ['any', 'Leave it blank']]),
          on(pInt('rsRows', 'Ingredient rows', 8, 3, 14), P => P.rsRecipe === 'blank'), pBool('rsThink', 'Question about rounding', true),
          pSel('rsPer', 'Cards per page', '1', [['1', '1'], ['2', '2']]), on(CUT(), P => P.rsPer === '2'), on(KEY(), P => P.rsRecipe !== 'blank' && P.rsFactor !== 'any'), NAME],
        (g, P, A, local) => {
          const key = isKeyOf(P, local) && P.rsRecipe !== 'blank' && P.rsFactor !== 'any', per = +P.rsPer;
          const cells = per === 2 ? cutGrid(g, P, A, A.w > A.h ? 2 : 1, A.w > A.h ? 1 : 2, 6) : [A];
          cells.forEach(C => recipeCard(g, P, C, key));
          return key ? 'The answer key.' : 'A recipe scaling card.';
        }, { pages: P => (P.key && P.rsRecipe !== 'blank' && P.rsFactor !== 'any' ? 2 : 1) });

      /* ======================================================================
         466 Nutrition comparison
         ====================================================================== */
      const NUTR = [['Serving size', '', 0], ['Calories', '', 0], ['Fat', 'g', 0], ['Saturated and trans fat', 'g', 1], ['Carbohydrate', 'g', 0], ['Fibre', 'g', 1], ['Sugars', 'g', 1],
        ['Protein', 'g', 0], ['Cholesterol', 'mg', 0], ['Sodium', 'mg', 0], ['Potassium', 'mg', 0], ['Calcium', 'mg', 0], ['Iron', 'mg', 0]];
      defTemplate(466, 'nutrition-compare', 'Nutrition comparison', PLAN,
        'Compare two or three foods from their Nutrition Facts tables: a blank table of the amount and % Daily Value of each nutrient per serving, a column for which has more, the % Daily Value guide (5% or less is a little, 15% or more is a lot) and questions to think about. Write in any foods; no brands or real label data are printed.',
        [pText('ncNames', 'Foods (comma-separated, 2 or 3)', 'Food A, Food B'), pBool('ncQs', 'Questions to think about', true), NAME],
        (g, P, A0) => {
          const A = top(g, P, A0, 'Compare the Nutrition Facts'), names = listOf(P.ncNames).slice(0, 3);
          while (names.length < 2) names.push(names.length ? 'Food B' : 'Food A');
          const nf = names.length;
          let y = para(g, 'Copy each amount and % Daily Value (% DV) from the Nutrition Facts table. Leave a box empty if the label does not show it.', A.x, A.y + 3, A.w, { size: 3, lh: 4, italic: true, c: '#555555' });
          const qh = P.ncQs ? 62 : 0, rows = NUTR.length, hh = 14, nw = A.w * 0.27, mw = A.w * 0.13, fw = (A.w - nw - mw) / nf;
          const rh = Math.min(10, (A.y + A.h - y - qh - hh - 18) / rows), T = { x: A.x, y, w: A.w, h: hh + rows * rh };
          g.fillRect(T.x, T.y, T.w, hh, '#eef1f4', 1);
          fit(g, 'Nutrient', T.x + 2, T.y + hh / 2 + 1.2, nw - 4, { size: 3.2, bold: true, c: P.textCol });
          names.forEach((nm, k) => {
            const x = T.x + nw + k * fw;
            fit(g, nm, x + fw / 2, T.y + 5, fw - 3, { size: 3.4, bold: true, align: 'center', c: COLS[k] });
            fit(g, 'Quantity', x + fw * 0.3, T.y + hh - 2.2, fw * 0.55, { size: 2.6, align: 'center', c: GREY });
            fit(g, '% DV', x + fw * 0.8, T.y + hh - 2.2, fw * 0.38, { size: 2.6, align: 'center', c: GREY });
          });
          centred(g, 'Which has more?', T.x + T.w - mw / 2, T.y + hh / 2, mw - 4, 2.8, { bold: true, c: P.textCol }, 2);
          NUTR.forEach((n, i) => {
            const yy = T.y + hh + i * rh;
            if (i % 2) g.fillRect(T.x, yy, T.w, rh, '#f7f8fa', 1);
            const s = Math.min(3.2, rh * 0.42), ind = n[2] ? 4 : 0;
            fit(g, n[0], T.x + 2 + ind, yy + rh / 2 + s * 0.36, nw - 4 - ind - (n[1] ? 7 : 0), { size: s, bold: !n[2], c: P.textCol });
            if (n[1]) fitFree(g, n[1], T.x + nw - 1.5, yy + rh / 2 + s * 0.36, 6, { size: s * 0.85, align: 'right', c: GREY });
            if (i === 0) names.forEach((_, k) => g.fillRect(T.x + nw + k * fw + fw * 0.6, yy + 0.3, fw * 0.4 - 0.3, rh - 0.6, '#e4e7eb', 1));
          });
          const segs = [];
          for (let i = 0; i <= rows; i++) segs.push([T.x, T.y + hh + i * rh, T.x + T.w, T.y + hh + i * rh]);
          g.lines(segs, { c: P.ink, w: 0.18 });
          const vl = [[T.x + nw, T.y, T.x + nw, T.y + T.h]];
          names.forEach((_, k) => { const x = T.x + nw + k * fw; vl.push([x + fw * 0.6, T.y + hh - 5, x + fw * 0.6, T.y + T.h], [x + fw, T.y, x + fw, T.y + T.h]); });
          g.lines(vl, { c: ink(P), w: 0.25 }); g.rect(T.x, T.y, T.w, T.h, { c: ink(P), w: 0.45 });
          y = T.y + T.h + 4;
          g.rect(A.x, y, A.w, 11, { c: '#9aa5b1', w: 0.3 }, '#f4f6f8');
          fit(g, '% Daily Value guide: 5% DV or less is a little; 15% DV or more is a lot.', A.x + 3, y + 4.6, A.w - 6, { size: 3.2, bold: true, c: '#34495e' });
          fit(g, 'Check the serving sizes first: the numbers compare fairly only when the servings are the same.', A.x + 3, y + 8.8, A.w - 6, { size: 2.8, c: '#34495e' });
          y += 15;
          if (P.ncQs) {
            const Q = ['Are the serving sizes the same? If not, how could you compare the foods fairly?', 'Which food has more fibre? Which has less sodium?', 'Which food would you choose for a snack, and why? There is no wrong answer if you can explain it.'];
            const qhh = (A.y + A.h - y) / Q.length;
            Q.forEach((q, i) => { const yy = y + i * qhh, e = para(g, I18N.mark((i + 1) + '. ' + TX(q)), A.x, yy + 3.5, A.w, { size: 3.2, lh: 4.3, c: P.textCol }); writeLines(g, P, A.x + 4, e - 6, A.w - 4, yy + qhh - e + 5, 7); });
          }
          return 'A nutrition comparison table.';
        });

      /* ======================================================================
         467 Fitness log
         ====================================================================== */
      function face(g, cx, cy, r, kind, c) {
        const o = { c, w: Math.max(0.3, r * 0.12), cap: 'round', abs: true };
        g.circle(cx, cy, r, o, '#ffffff');
        g.circle(cx - r * 0.35, cy - r * 0.25, r * 0.1, null, c); g.circle(cx + r * 0.35, cy - r * 0.25, r * 0.1, null, c);
        if (kind === 2) g.arc(cx, cy, r * 0.52, 0.2 * Math.PI, 0.8 * Math.PI, o);
        else if (kind === 1) g.arc(cx, cy - r * 0.2, r * 0.55, 0.32 * Math.PI, 0.68 * Math.PI, o);
        else g.line(cx - r * 0.35, cy + r * 0.35, cx + r * 0.35, cy + r * 0.35, o);
      }
      const DAYS_MON = [1, 2, 3, 4, 5, 6, 0];
      defTemplate(467, 'fitness-log', 'Fitness log and heart-rate check', PLAN,
        'A weekly activity log (activity, minutes, effort by the talk test and how it felt) with the Canadian guideline of at least 60 minutes of moderate to vigorous activity a day for ages 5 to 17, and a heart-rate check sheet: find your pulse, count for 15 seconds, multiply by 4, and graph how it rises and comes back down.',
        [pSel('flSheet', 'Sheet', 'week', [['week', 'Weekly activity log'], ['heart', 'Heart-rate check']]), on(pText('flGoal', 'Goal line', ''), P => P.flSheet === 'week'), NAME],
        (g, P, A0) => {
          if (P.flSheet === 'heart') {
            const A = top(g, P, A0, 'Heart-rate check');
            let y = A.y;
            g.rect(A.x, y, A.w, 34, { c: '#9aa5b1', w: 0.3 }, '#f4f6f8');
            fit(g, 'How to find your pulse', A.x + 3, y + 5, A.w - 6, { size: 3.4, bold: true, c: '#34495e' });
            ['Put two fingers (not your thumb) on the inside of your wrist, on the thumb side. Press gently until you feel a beat.', 'Count the beats for 15 seconds while your teacher times you.', 'Multiply by 4 to get your heart rate in beats per minute.'].forEach((t, i) => {
              fitFree(g, (i + 1) + '.', A.x + 4, y + 10.5 + i * 6.5, 5, { size: 3, bold: true, c: '#34495e' }); fit(g, t, A.x + 9, y + 10.5 + i * 6.5, A.w - 12, { size: 3, c: '#34495e' });
            });
            fit(g, 'Every heart is different: compare your numbers with your own resting rate, not with other people’s.', A.x + 4, y + 30, A.w - 8, { size: 2.9, italic: true, c: '#34495e' });
            y += 38;
            const rows = ['Resting (after sitting quietly for 2 minutes)', 'After a warm-up', 'Right after the activity', 'After 1 minute of rest', 'After 2 minutes of rest', 'After 5 minutes of rest'];
            const hh = 10, rh = 10, cols = [{ label: '#', w: 0.35 }, { label: 'When', w: 2.6 }, { label: 'What I did', w: 2 }, { label: 'Beats in 15 seconds', w: 1.2 }, { label: '× 4 = beats per minute', w: 1.4 }];
            const tb = g.table({ x: A.x, y, w: A.w, h: hh + rh * rows.length }, cols, rh, hh, { rows: rows.length, headFill: '#eef1f4', size: 2.8 });
            rows.forEach((t, i) => { const yy = y + hh + i * rh + rh / 2 + 1.1; fitFree(g, String(i + 1), (tb.xs[0] + tb.xs[1]) / 2, yy, 5, { size: 3.2, bold: true, align: 'center', c: P.textCol }); fit(g, t, tb.xs[1] + 2, yy, tb.xs[2] - tb.xs[1] - 4, { size: 3, c: P.textCol }); });
            y += tb.h + 6;
            const qh = 46, gh = A.y + A.h - y - qh;
            fit(g, 'Graph your heart rate: draw a bar for each row of the table.', A.x, y + 3, A.w, { size: 3.4, bold: true, c: P.textCol });
            const gx = A.x + 16, gy = y + 7, gw = A.w - 20, gH = gh - 16, max = 200, step = 20, n = max / step;
            if (gH > 20) {
              const segs = []; for (let i = 0; i <= n; i++) { const yy = gy + gH - gH * i / n; segs.push([gx, yy, gx + gw, yy]); fitFree(g, String(i * step), gx - 1.5, yy + 1, 8, { size: 2.6, align: 'right', c: P.textCol }); }
              g.lines(segs, { c: tint(P.ink, 0.3), w: 0.15 });
              arrow(g, gx, gy + gH, gx + gw, gy + gH, DARK, 0.45, 2); arrow(g, gx, gy + gH, gx, gy - 3, DARK, 0.45, 2);
              const sw = gw / 6; rows.forEach((_, i) => fitFree(g, String(i + 1), gx + sw * (i + 0.5), gy + gH + 4, 6, { size: 3, bold: true, align: 'center', c: P.textCol }));
              g.text('Beats per minute', A.x + 3, gy + gH / 2, { size: 2.8, italic: true, c: GREY, rot: -90, align: 'center' });
              fit(g, 'Row number from the table', gx + gw / 2, gy + gH + 8.5, gw, { size: 2.8, italic: true, align: 'center', c: GREY });
            }
            y = A.y + A.h - qh + 2;
            ['What happened to your heart rate during the activity? Why do you think it changed?', 'How long did it take to come back close to your resting rate?'].forEach((q, i) => {
              const e = para(g, (i + 1) + '. ' + TX(q), A.x, y + 3, A.w, { size: 3, lh: 4, c: P.textCol }); writeLines(g, P, A.x + 4, e - 6, A.w - 4, 17, 7.5); y += 22;
            });
            return 'A heart-rate check sheet.';
          }
          const A = top(g, P, A0, 'My weekly activity log');
          let y = A.y;
          if (P.flGoal) { fitFree(g, P.flGoal, A.x, y + 4, A.w, { size: 3.4, bold: true, c: P.textCol }); y += 7; } else { field(g, P, 'My goal this week:', A.x, A.x + A.w, y + 4, 3.3); y += 8; }
          const hh = 12, foot = 58, rh = Math.min(26, (A.y + A.h - y - hh - foot) / 7);
          const cols = [['Day', 1.1], ['Activity', 2.6], ['Minutes', 0.9], ['Effort', 2], ['How I felt', 1.5]], tot = cols.reduce((s, c) => s + c[1], 0), xs = [A.x];
          cols.forEach(c => xs.push(xs[xs.length - 1] + A.w * c[1] / tot));
          g.fillRect(A.x, y, A.w, hh, '#eef1f4', 1);
          cols.forEach((c, k) => fit(g, c[0], (xs[k] + xs[k + 1]) / 2, y + (k === 3 ? 4.5 : hh / 2 + 1.2), xs[k + 1] - xs[k] - 2, { size: 3.2, bold: true, align: 'center', c: P.textCol }));
          const ew = (xs[4] - xs[3]) / 3;
          ['Light', 'Moderate', 'Vigorous'].forEach((t, k) => fit(g, t, xs[3] + ew * (k + 0.5), y + hh - 2, ew - 1, { size: 2.5, align: 'center', c: GREY }));
          DAYS_MON.forEach((d, i) => {
            const yy = y + hh + i * rh, mid = yy + rh / 2;
            if (i % 2) g.fillRect(A.x, yy, A.w, rh, '#f7f8fa', 1);
            fit(g, DAY_NAMES[d], xs[0] + 2, mid + 1.2, xs[1] - xs[0] - 4, { size: 3.3, bold: true, c: P.textCol });
            writeLines(g, P, xs[1] + 2, yy, xs[2] - xs[1] - 4, rh, Math.max(6, rh / 3));
            for (let k = 0; k < 3; k++) g.circle(xs[3] + ew * (k + 0.5), mid, Math.min(2.4, rh * 0.2), { c: ink(P), w: 0.3 }, '#ffffff');
            const fw = (xs[5] - xs[4]) / 3; [2, 1, 0].forEach((f, k) => face(g, xs[4] + fw * (k + 0.5), mid, Math.min(fw * 0.32, rh * 0.28, 4), f, ink(P)));
          });
          const H = hh + 7 * rh, segs = [];
          for (let i = 0; i <= 7; i++) segs.push([A.x, y + hh + i * rh, A.x + A.w, y + hh + i * rh]);
          g.lines(segs, { c: P.ink, w: 0.2 });
          g.lines(xs.slice(1, -1).map(x => [x, y, x, y + H]), { c: ink(P), w: 0.25 }); g.rect(A.x, y, A.w, H, { c: ink(P), w: 0.45 });
          y += H + 5;
          field(g, P, 'Total minutes this week:', A.x, A.x + A.w * 0.5, y + 3, 3.3); y += 7;
          g.rect(A.x, y, A.w, 22, { c: '#9aa5b1', w: 0.3 }, '#f4f6f8');
          fit(g, 'The talk test', A.x + 3, y + 4.6, A.w - 6, { size: 3.2, bold: true, c: '#34495e' });
          ['Light: you can talk and even sing.', 'Moderate: you can talk, but not sing.', 'Vigorous: you can say only a few words before you need a breath.'].forEach((t, i) => fit(g, t, A.x + 4, y + 9 + i * 4.2, A.w - 8, { size: 2.9, c: '#34495e' }));
          y += 25;
          y = para(g, 'Canada’s 24-Hour Movement Guidelines suggest that children and youth (5 to 17 years) get at least 60 minutes of moderate to vigorous physical activity every day. Every kind of movement counts: play, sports, dance, walking and chores.', A.x, y + 3, A.w, { size: 2.9, lh: 3.9, italic: true, c: '#555555' });
          field(g, P, 'What I enjoyed most:', A.x, A.x + A.w, y + 4, 3.2);
          return 'A weekly activity log.';
        });

      /* ======================================================================
         468 Code trace table
         ====================================================================== */
      // i18n-skip-start
      // short Python programs; run() repeats each one step by step in JavaScript and gives the rows of its trace: [line, {variable: value}, output]
      const CT = {
        sum: { code: ['total = 0', 'for i in range(1, 5):', '    total = total + i', 'print(total)'], vars: ['i', 'total'],
          run() { const R = []; let total = 0; R.push([1, { total }]); for (let i = 1; i < 5; i++) { R.push([2, { i }]); total = total + i; R.push([3, { total }]); } R.push([4, {}, String(total)]); return R; } },
        halve: { code: ['n = 10', 'count = 0', 'while n > 1:', '    n = n // 2', '    count = count + 1', 'print(count)'], vars: ['n', 'count'],
          run() { const R = []; let n = 10, count = 0; R.push([1, { n }]); R.push([2, { count }]); while (n > 1) { n = Math.floor(n / 2); R.push([4, { n }]); count = count + 1; R.push([5, { count }]); } R.push([6, {}, String(count)]); return R; } },
        max: { code: ['a = 7', 'b = 12', 'if a > b:', '    big = a', 'else:', '    big = b', 'print(big)'], vars: ['a', 'b', 'big'],
          run() { const R = []; const a = 7, b = 12; let big; R.push([1, { a }]); R.push([2, { b }]); if (a > b) { big = a; R.push([4, { big }]); } else { big = b; R.push([6, { big }]); } R.push([7, {}, String(big)]); return R; } },
        vowels: { code: ['word = "maple"', 'count = 0', 'for letter in word:', '    if letter in "aeiou":', '        count = count + 1', 'print(count)'], vars: ['word', 'letter', 'count'],
          run() { const R = []; const word = 'maple'; let count = 0; R.push([1, { word }]); R.push([2, { count }]); for (const letter of word) { R.push([3, { letter }]); if ('aeiou'.includes(letter)) { count = count + 1; R.push([5, { count }]); } } R.push([6, {}, String(count)]); return R; } }
      };
      // i18n-skip-end
      defTemplate(468, 'code-trace', 'Code trace table', SCI,
        'A trace table for following a program by hand: the variables across the top, a new row each time a variable changes or something is printed, and the output. Choose a short Python sample (a for loop, a while loop, if and else, a loop over a word) with an answer key, or type your own variable names and copy any code into the numbered code box.',
        [pSel('ctMode', 'Program', 'sum', [['sum', 'Sample: adding up with a for loop'], ['halve', 'Sample: halving with a while loop'], ['max', 'Sample: the bigger number (if and else)'], ['vowels', 'Sample: counting vowels in a word'], ['blank', 'Blank: your own program']]),
          on(pText('ctVars', 'Variables (comma-separated)', 'x, y, total'), P => P.ctMode === 'blank'), on(pInt('ctCode', 'Lines in the code box', 8, 0, 20), P => P.ctMode === 'blank'),
          pInt('ctRows', 'Rows in the trace table', 14, 6, 30), on(KEY(), P => P.ctMode !== 'blank'), NAME],
        (g, P, A0, local) => {
          const S = CT[P.ctMode], key = !!S && isKeyOf(P, local), A = top(g, P, A0, 'Trace table', key);
          const vars = S ? S.vars : listOf(P.ctVars).slice(0, 8), code = S ? S.code : Array(P.ctCode).fill('');
          let y = A.y;
          if (code.length) {
            const lh = 6, h = code.length * lh + 9;
            fit(g, S ? 'The program (Python)' : 'The program', A.x, y + 3.5, A.w, { size: 3.3, bold: true, c: P.textCol });
            g.rect(A.x, y + 5, A.w, h, { c: '#9aa5b1', w: 0.3 }, '#f7f8fa');
            code.forEach((t, i) => {
              const yy = y + 5 + 5.5 + i * lh + 2;
              fitFree(g, String(i + 1), A.x + 7, yy, 6, { size: 3, align: 'right', c: GREY });
              g.line(A.x + 9, yy - 4.4, A.x + 9, yy + 1.4, { c: '#cccccc', w: 0.2 });
              if (t) { const lead = t.length - t.trimStart().length; fitFree(g, t.trim(), A.x + 12 + lead * 1.6, yy, A.w - 14 - lead * 1.6, { size: 3.5, c: DARK }); }
              else rule(g, P, A.x + 12, A.x + A.w - 3, yy + 0.6);
            });
            y += h + 9;
          }
          y = para(g, 'Write a new row each time a variable gets a new value or something is printed. Leave a box empty when that variable does not change.', A.x, y + 1, A.w, { size: 3, lh: 4, italic: true, c: '#555555' }) + 1;
          const rows = S ? Math.max(P.ctRows, S.run().length) : P.ctRows, hh = 9;
          const cols = [{ label: 'Step', w: 0.7 }, { label: 'Line', w: 0.7 }].concat(vars.map(v => ({ w: 1.3 })), [{ label: 'Output', w: 1.4 }]);
          const rh = Math.min(11, (A.y + A.h - y - hh) / rows);
          const tb = g.table({ x: A.x, y, w: A.w, h: hh + rh * rows }, cols, rh, hh, { rows, headFill: '#eef1f4', size: 3 });
          vars.forEach((v, k) => fitFree(g, v, (tb.xs[k + 2] + tb.xs[k + 3]) / 2, y + hh / 2 + 1.2, tb.xs[k + 3] - tb.xs[k + 2] - 2, { size: 3.4, bold: true, align: 'center', c: ink(P) }));
          if (key) S.run().forEach((row, i) => {
            const yy = y + hh + i * rh + rh / 2 + 1.2, ts = Math.min(3.3, rh * 0.45), cell = (k, t) => fitFree(g, t, (tb.xs[k] + tb.xs[k + 1]) / 2, yy, tb.xs[k + 1] - tb.xs[k] - 2, { size: ts, bold: true, align: 'center', c: KEYC });
            cell(0, String(i + 1)); cell(1, String(row[0]));
            vars.forEach((v, k) => { if (row[1][v] !== undefined) cell(k + 2, String(row[1][v])); });
            if (row[2] != null) cell(vars.length + 2, row[2]);
          });
          return key ? 'The answer key.' : 'A trace table.';
        }, { pages: P => (P.ctMode !== 'blank' && P.key ? 2 : 1) });

      /* ======================================================================
         469 Balancing chemical equations
         ====================================================================== */
      // i18n-skip-start
      // standard reactions with their smallest whole-number coefficients (reactants, then products); checked atom by atom below
      const RXN = [
        [1, ['H2', 'O2'], ['H2O'], [2, 1, 2]], [1, ['N2', 'H2'], ['NH3'], [1, 3, 2]], [1, ['Na', 'Cl2'], ['NaCl'], [2, 1, 2]], [1, ['Mg', 'O2'], ['MgO'], [2, 1, 2]],
        [1, ['H2', 'Cl2'], ['HCl'], [1, 1, 2]], [1, ['K', 'Br2'], ['KBr'], [2, 1, 2]], [1, ['Ca', 'O2'], ['CaO'], [2, 1, 2]], [1, ['H2O2'], ['H2O', 'O2'], [2, 2, 1]],
        [1, ['Zn', 'HCl'], ['ZnCl2', 'H2'], [1, 2, 1, 1]], [1, ['Mg', 'HCl'], ['MgCl2', 'H2'], [1, 2, 1, 1]], [1, ['SO2', 'O2'], ['SO3'], [2, 1, 2]], [1, ['Li', 'O2'], ['Li2O'], [4, 1, 2]],
        [2, ['CH4', 'O2'], ['CO2', 'H2O'], [1, 2, 1, 2]], [2, ['Fe', 'O2'], ['Fe2O3'], [4, 3, 2]], [2, ['Al', 'O2'], ['Al2O3'], [4, 3, 2]], [2, ['Na', 'H2O'], ['NaOH', 'H2'], [2, 2, 2, 1]],
        [2, ['KClO3'], ['KCl', 'O2'], [2, 2, 3]], [2, ['Cu', 'AgNO3'], ['Cu(NO3)2', 'Ag'], [1, 2, 1, 2]], [2, ['Ca(OH)2', 'HCl'], ['CaCl2', 'H2O'], [1, 2, 1, 2]],
        [2, ['H2SO4', 'NaOH'], ['Na2SO4', 'H2O'], [1, 2, 1, 2]], [2, ['N2', 'O2'], ['NO2'], [1, 2, 2]], [2, ['P4', 'O2'], ['P4O10'], [1, 5, 1]], [2, ['Fe', 'Cl2'], ['FeCl3'], [2, 3, 2]],
        [2, ['Al', 'Fe2O3'], ['Al2O3', 'Fe'], [2, 1, 1, 2]],
        [3, ['C3H8', 'O2'], ['CO2', 'H2O'], [1, 5, 3, 4]], [3, ['C2H6', 'O2'], ['CO2', 'H2O'], [2, 7, 4, 6]], [3, ['C6H12O6', 'O2'], ['CO2', 'H2O'], [1, 6, 6, 6]],
        [3, ['CO2', 'H2O'], ['C6H12O6', 'O2'], [6, 6, 1, 6]], [3, ['Al', 'HCl'], ['AlCl3', 'H2'], [2, 6, 2, 3]], [3, ['Fe2O3', 'CO'], ['Fe', 'CO2'], [1, 3, 2, 3]],
        [3, ['Fe2O3', 'C'], ['Fe', 'CO2'], [2, 3, 4, 3]], [3, ['Al', 'CuSO4'], ['Al2(SO4)3', 'Cu'], [2, 3, 1, 3]], [3, ['NH3', 'O2'], ['NO', 'H2O'], [4, 5, 4, 6]],
        [3, ['Pb(NO3)2', 'KI'], ['PbI2', 'KNO3'], [1, 2, 1, 2]], [3, ['AgNO3', 'CaCl2'], ['AgCl', 'Ca(NO3)2'], [2, 1, 2, 1]], [3, ['C4H10', 'O2'], ['CO2', 'H2O'], [2, 13, 8, 10]],
        [3, ['Al2O3'], ['Al', 'O2'], [2, 4, 3]], [3, ['C8H18', 'O2'], ['CO2', 'H2O'], [2, 25, 16, 18]]
      ];
      // i18n-skip-end
      // the atoms in a formula such as Ca(OH)2 → { Ca: 1, O: 2, H: 2 }
      function atoms(f) {
        let i = 0;
        const group = () => {
          const out = {};
          while (i < f.length && f[i] !== ')') {
            let part;
            if (f[i] === '(') { i++; part = group(); i++; }
            else { const m = /^[A-Z][a-z]?/.exec(f.slice(i)); part = { [m[0]]: 1 }; i += m[0].length; }
            const d = /^\d+/.exec(f.slice(i)), n = d ? +d[0] : 1; if (d) i += d[0].length;
            for (const k in part) out[k] = (out[k] || 0) + part[k] * n;
          }
          return out;
        };
        return group();
      }
      function sideCount(list, co) { const t = {}; list.forEach((f, k) => { const a = atoms(f); for (const e in a) t[e] = (t[e] || 0) + a[e] * co[k]; }); return t; }
      const gcd = (a, b) => (b ? gcd(b, a % b) : a);
      // every reaction is balanced and in its smallest whole numbers, or it is left out (and the console says so)
      const RXN_OK = RXN.filter(([, re, pr, co]) => {
        const L = sideCount(re, co.slice(0, re.length)), R = sideCount(pr, co.slice(re.length)), ks = new Set(Object.keys(L).concat(Object.keys(R)));
        const ok = [...ks].every(k => L[k] === R[k]) && co.reduce(gcd) === 1 && co.length === re.length + pr.length;
        // i18n-skip-start
        if (!ok) console.error('teachs: unbalanced reaction', re.join(' + '), pr.join(' + '));
        // i18n-skip-end
        return ok;
      });
      // a formula with its numbers set low and small; returns its width
      function formula(g, f, x, y, s, c, measure) {
        let w = 0; const parts = f.match(/[A-Z][a-z]?|\d+|[()]/g) || [];
        parts.forEach(p => {
          const sub = /^\d/.test(p), z = sub ? s * 0.68 : s, tw = M.tw(p, z);
          if (!measure) g.text(p, x + w, y + (sub ? s * 0.28 : 0), { size: z, c, free: true });
          w += tw + (sub ? 0.1 : 0);
        });
        return w;
      }
      function equation(g, P, x, y, s, rx, co, key) {
        const bw = s * 1.9, bh = s * 1.5;
        const all = []; rx[1].forEach((f, k) => { if (k) all.push(['+']); all.push(['f', f]); }); all.push(['->']); rx[2].forEach((f, k) => { if (k) all.push(['+']); all.push(['f', f]); });
        let xx = x, n = 0;
        all.forEach(it => {
          if (it[0] === 'f') {
            g.rect(xx, y - bh + s * 0.25, bw, bh, { c: ink(P), w: 0.3 }, '#ffffff');
            if (key) fitFree(g, String(co[n]), xx + bw / 2, y, bw - 0.5, { size: s, bold: true, align: 'center', c: KEYC });
            n++; xx += bw + s * 0.35;
            xx += formula(g, it[1], xx, y, s, P.textCol) + s * 0.45;
          } else if (it[0] === '+') { g.text('+', xx + s * 0.35, y, { size: s, align: 'center', c: P.textCol, free: true }); xx += s * 1.15; }
          else { arrow(g, xx, y - s * 0.32, xx + s * 2.4, y - s * 0.32, P.textCol, 0.35, s * 0.55); xx += s * 3.1; }
        });
        return xx - x;
      }
      function eqWidth(g, rx, s) {
        let w = 0; const n = rx[1].length + rx[2].length;
        rx[1].concat(rx[2]).forEach(f => { w += s * 1.9 + s * 0.35 + formula(g, f, 0, 0, s, '#000', true) + s * 0.45; });
        return w + (n - 2) * s * 1.15 + s * 3.1;
      }
      defTemplate(469, 'chem-balancing', 'Balancing chemical equations', SCI,
        'Practice in balancing chemical equations: a box before each formula for its coefficient and an atom-count table (reactants and products) for each equation. Standard reactions in three levels, from making water to burning octane, each checked atom by atom; the answer key gives the smallest whole-number coefficients and the atom counts.',
        [pSel('cbLevel', 'Level', 'mix', [['1', 'Starting out'], ['2', 'Getting harder'], ['3', 'Challenging'], ['mix', 'Mixed']]), pInt('cbCount', 'Equations', 6, 3, 10),
          pBool('cbTable', 'Atom-count tables', true), SEED(), KEY(), NAME],
        (g, P, A0, local) => {
          const key = isKeyOf(P, local), A = top(g, P, A0, 'Balancing chemical equations', key), r = makeRng(P.seed * 331 + 7);
          const pool = shuffle(r, RXN_OK.filter(x => P.cbLevel === 'mix' || x[0] === +P.cbLevel)), n = Math.min(P.cbCount, pool.length);
          const list = P.cbLevel === 'mix' ? pool.slice(0, n).sort((a, b) => a[0] - b[0]) : pool.slice(0, n);
          const iy = para(g, 'Write a coefficient in each box (write 1 when one is enough) so that every kind of atom has the same number on both sides. Use the table to count the atoms.', A.x, A.y + 3, A.w, { size: 3, lh: 4, italic: true, c: '#555555' });
          const B = { x: A.x, y: iy + 1, w: A.w, h: A.y + A.h - iy - 1 }, rh = B.h / n;
          list.forEach((rx, k) => {
            const y = B.y + k * rh, co = rx[3], els = [];
            rx[1].concat(rx[2]).forEach(f => Object.keys(atoms(f)).forEach(e => { if (!els.includes(e)) els.push(e); }));
            if (k) g.line(B.x, y, B.x + B.w, y, { c: '#dddddd', w: 0.2 });
            fitFree(g, (k + 1) + '.', B.x, y + 7, 7, { size: 3.6, bold: true, c: P.textCol });
            const tbW = P.cbTable ? Math.min(B.w * 0.42, 24 + els.length * 11) : 0, ew = B.w - tbW - 12;
            const s = Math.max(2.6, Math.min(4.6, rh * 0.2, ew / eqWidth(g, rx, 1) * 0.98));
            equation(g, P, B.x + 8, y + 7 + s * 0.2, s, rx, co, key);
            if (!P.cbTable) return;
            const tx = B.x + B.w - tbW, th = Math.min(rh - 4, 19), hh = th / 3, c1 = 20, cw = (tbW - c1) / els.length;
            const L = sideCount(rx[1], co.slice(0, rx[1].length)), R = sideCount(rx[2], co.slice(rx[1].length));
            g.fillRect(tx, y + 2, tbW, hh, '#eef1f4', 1);
            fit(g, 'Atom', tx + 1.5, y + 2 + hh * 0.68, c1 - 2, { size: Math.min(2.8, hh * 0.5), bold: true, c: P.textCol });
            fit(g, 'Reactants', tx + 1.5, y + 2 + hh * 1.68, c1 - 2, { size: Math.min(2.8, hh * 0.5), c: P.textCol });
            fit(g, 'Products', tx + 1.5, y + 2 + hh * 2.68, c1 - 2, { size: Math.min(2.8, hh * 0.5), c: P.textCol });
            els.forEach((e, i) => {
              const cx = tx + c1 + cw * (i + 0.5);
              fitFree(g, e, cx, y + 2 + hh * 0.7, cw - 1, { size: Math.min(3.2, hh * 0.55), bold: true, align: 'center', c: P.textCol });
              if (key) { fitFree(g, String(L[e]), cx, y + 2 + hh * 1.7, cw - 1, { size: Math.min(3.2, hh * 0.55), bold: true, align: 'center', c: KEYC }); fitFree(g, String(R[e]), cx, y + 2 + hh * 2.7, cw - 1, { size: Math.min(3.2, hh * 0.55), bold: true, align: 'center', c: KEYC }); }
            });
            const segs = [[tx, y + 2 + hh, tx + tbW, y + 2 + hh], [tx, y + 2 + 2 * hh, tx + tbW, y + 2 + 2 * hh]];
            for (let i = 0; i < els.length; i++) segs.push([tx + c1 + cw * i, y + 2, tx + c1 + cw * i, y + 2 + th]);
            g.lines(segs, { c: P.ink, w: 0.2 }); g.rect(tx, y + 2, tbW, th, { c: ink(P), w: 0.35 });
          });
          return key ? 'The answer key.' : I18N.T('{1} equations to balance.', n);
        }, { pages: P => (P.key ? 2 : 1) });

      /* ======================================================================
         470 Free-body diagrams
         ====================================================================== */
      const FORCES = [['g', 'Gravity (weight)'], ['N', 'Normal force'], ['f', 'Friction'], ['a', 'Applied force'], ['T', 'Tension'], ['air', 'Air resistance'], ['b', 'Buoyant force']];
      // situation, forces [symbol, direction, size], and the net force
      const FBD = [
        ['A book rests on a table.', [['g', 'down', 1], ['N', 'up', 1]], 'bal'],
        ['A lamp hangs from a cord and does not move.', [['g', 'down', 1], ['T', 'up', 1]], 'bal'],
        ['A box is pushed to the right across the floor at a steady speed.', [['a', 'right', 0.8], ['f', 'left', 0.8], ['g', 'down', 1], ['N', 'up', 1]], 'bal'],
        ['A ball falls freely (ignore air resistance).', [['g', 'down', 1]], 'down'],
        ['A skydiver falls at a steady speed (terminal speed).', [['g', 'down', 1], ['air', 'up', 1]], 'bal'],
        ['A boat floats without moving on a lake.', [['g', 'down', 1], ['b', 'up', 1]], 'bal'],
        ['A sled is pulled to the right by a level rope at a steady speed.', [['T', 'right', 0.7], ['f', 'left', 0.7], ['g', 'down', 1], ['N', 'up', 1]], 'bal'],
        ['A box slides to the right and slows down. No one is pushing it.', [['f', 'left', 0.6], ['g', 'down', 1], ['N', 'up', 1]], 'left'],
        ['A hockey puck slides on perfectly smooth ice (no friction).', [['g', 'down', 1], ['N', 'up', 1]], 'bal'],
        ['A ball thrown straight up, at its highest point (ignore air resistance).', [['g', 'down', 1]], 'down'],
        ['An elevator moves up at a steady speed, pulled by its cable.', [['T', 'up', 1], ['g', 'down', 1]], 'bal'],
        ['A rock sits on the bottom of a pond.', [['g', 'down', 1], ['b', 'up', 0.35], ['N', 'up', 0.65]], 'bal']
      ];
      const NET = { bal: 'Balanced: the net force is zero.', down: 'Unbalanced: the net force is downward.', left: 'Unbalanced: the net force is to the left.' };
      function fLabel(g, sym, x, y, s, c, align) {
        const w = M.tw('F', s) + M.tw(sym, s * 0.68), x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
        g.text('F', x0, y, { size: s, bold: true, italic: true, c, free: true });
        g.text(sym, x0 + M.tw('F', s) + 0.2, y + s * 0.28, { size: s * 0.68, c, free: true });
      }
      function fbdBox(g, P, cx, cy, bs, forces, c, L) {
        g.rect(cx - bs / 2, cy - bs / 2, bs, bs, { c: DARK, w: 0.4 }, '#f2f4f6');
        g.circle(cx, cy, 0.8, null, DARK);
        if (!forces) return;
        // two forces the same way (the rock: buoyancy and the normal force) sit side by side
        const same = {}; forces.forEach(f => { same[f[1]] = (same[f[1]] || 0) + 1; });
        const seen = {};
        forces.forEach(([sym, dir, mag]) => {
          const k = seen[dir] = (seen[dir] || 0) + 1, off = same[dir] > 1 ? (k - 1.5) * bs * 0.5 : 0;
          const len = bs / 2 + 3 + L * mag, dx = dir === 'right' ? 1 : dir === 'left' ? -1 : 0, dy = dir === 'down' ? 1 : dir === 'up' ? -1 : 0;
          const sx = cx + (dy ? off : 0), sy = cy + (dx ? off : 0), ex = sx + dx * len, ey = sy + dy * len;
          arrow(g, sx, sy, ex, ey, c, 0.55, 2.4);
          const s = 3.4;
          if (dy) fLabel(g, sym, ex + (off < 0 ? -1.5 : 1.5), ey + (dy > 0 ? 1 : 3), s, c, off < 0 ? 'right' : 'left');
          else fLabel(g, sym, ex + dx * 1.2, ey - 1.5, s, c, dx > 0 ? 'left' : 'right');
        });
      }
      function forceBank(g, P, A) {
        g.rect(A.x, A.y, A.w, 14, { c: '#9aa5b1', w: 0.3 }, '#f4f6f8');
        fit(g, 'Forces', A.x + 2.5, A.y + 4.6, 20, { size: 3.2, bold: true, c: '#34495e' });
        // the heading takes the first place of the first row, then the seven forces
        const cols = 4, cw = (A.w - 4) / cols;
        FORCES.forEach(([sym, nm], i) => {
          const k = i + 1, xx = A.x + 2.5 + (k % cols) * cw, y = A.y + 4.6 + Math.floor(k / cols) * 6.2;
          fLabel(g, sym, xx, y, 3, '#34495e', 'left');
          fit(g, nm, xx + 7.5, y, cw - 9, { size: 2.8, c: '#34495e' });
        });
        return 17;
      }
      defTemplate(470, 'free-body', 'Free-body diagrams', SCI,
        'Free-body diagram practice: each situation has an object box with a dot at its centre; draw an arrow from the dot for each force, longer for bigger forces, and say whether the forces are balanced. The answer key draws the forces (gravity, normal force, friction, applied force, tension, air resistance, buoyant force). Also blank boxes to describe your own situations.',
        [pSel('fbSheet', 'Sheet', 'practice', [['practice', 'Practice situations'], ['blank', 'Blank boxes']]), pSel('fbPer', 'Boxes per page', '6', [['4', '4'], ['6', '6']]),
          on(SEED(), P => P.fbSheet === 'practice'), on(KEY(), P => P.fbSheet === 'practice'), NAME],
        (g, P, A0, local) => {
          const prac = P.fbSheet === 'practice', key = prac && isKeyOf(P, local), A = top(g, P, A0, 'Free-body diagrams', key);
          let y = A.y + forceBank(g, P, A);
          y = para(g, 'Draw an arrow from the dot for each force on the object. Make bigger forces longer arrows, and equal forces equal arrows. Label each arrow.', A.x, y + 2, A.w, { size: 3, lh: 4, italic: true, c: '#555555' });
          const n = +P.fbPer, cols = 2, rows = n / cols, gap = 3, B = { x: A.x, y: y + 1, w: A.w, h: A.y + A.h - y - 1 };
          const cw = (B.w - gap) / cols, ch = (B.h - gap * (rows - 1)) / rows, r = makeRng(P.seed * 211 + 3), list = shuffle(r, FBD).slice(0, n);
          for (let i = 0; i < n; i++) {
            const x = B.x + (i % cols) * (cw + gap), yy = B.y + Math.floor(i / cols) * (ch + gap), it = list[i];
            g.rect(x, yy, cw, ch, { c: ink(P), w: 0.35 });
            fitFree(g, (i + 1) + '.', x + 2, yy + 5, 6, { size: 3.4, bold: true, c: P.textCol });
            let ty = yy + 5;
            if (prac) ty = para(g, it[0], x + 8, yy + 5, cw - 10, { size: 3.1, lh: 4, c: P.textCol }) - 1;
            else { field(g, P, 'Situation:', x + 8, x + cw - 3, yy + 5, 3); rule(g, P, x + 3, x + cw - 3, yy + 12); ty = yy + 13; }
            const bot = 9, ah = yy + ch - bot - ty, bs = Math.min(13, ah * 0.22, cw * 0.15), L = Math.min(ah / 2 - bs / 2 - 8, cw / 2 - bs / 2 - 14);
            fbdBox(g, P, x + cw / 2, ty + ah / 2, bs, key ? it[1] : null, KEYC, Math.max(4, L));
            const by = yy + ch - 3.5;
            if (key) fit(g, NET[it[2]], x + 3, by, cw - 6, { size: 3, bold: true, c: KEYC });
            else { fit(g, 'Balanced?', x + 3, by, cw * 0.35, { size: 3, bold: true, c: P.textCol }); ['Yes', 'No'].forEach((t, k) => { const bx = x + cw * 0.4 + k * cw * 0.25; tickBox(g, P, bx, by + 0.5, 3.6); fit(g, t, bx + 5, by, cw * 0.18, { size: 3, c: P.textCol }); }); }
          }
          return key ? 'The answer key.' : prac ? 'Free-body diagrams to draw.' : 'Blank free-body diagram boxes.';
        }, { pages: P => (P.fbSheet === 'practice' && P.key ? 2 : 1) });

      /* ======================================================================
         471 Food web and energy pyramid
         ====================================================================== */
      // rows from the producers up; links are [food, eater]: the arrow goes from the food to the living thing that eats it
      const WEBS = {
        boreal: { title: 'A boreal forest food web', rows: [['White spruce', 'Blueberry', 'Trembling aspen'], ['Spruce budworm (caterpillar)', 'Red squirrel', 'Spruce grouse', 'Black bear', 'Snowshoe hare', 'Moose'],
          ['Boreal chickadee', 'Great horned owl', 'Canada lynx', 'Red fox', 'Grey wolf'], ['Sharp-shinned hawk']],
          links: [['White spruce', 'Spruce budworm (caterpillar)'], ['White spruce', 'Red squirrel'], ['White spruce', 'Spruce grouse'], ['White spruce', 'Snowshoe hare'], ['Trembling aspen', 'Snowshoe hare'], ['Trembling aspen', 'Moose'],
            ['Blueberry', 'Spruce grouse'], ['Blueberry', 'Black bear'], ['Spruce budworm (caterpillar)', 'Boreal chickadee'], ['Red squirrel', 'Canada lynx'], ['Red squirrel', 'Great horned owl'],
            ['Snowshoe hare', 'Canada lynx'], ['Snowshoe hare', 'Red fox'], ['Snowshoe hare', 'Great horned owl'], ['Snowshoe hare', 'Grey wolf'], ['Spruce grouse', 'Red fox'], ['Spruce grouse', 'Great horned owl'],
            ['Moose', 'Grey wolf'], ['Boreal chickadee', 'Sharp-shinned hawk']] },
        tundra: { title: 'An Arctic tundra food web', rows: [['Lichens', 'Arctic willow', 'Sedges and grasses'], ['Caribou', 'Arctic hare', 'Collared lemming', 'Snow goose'], ['Grey wolf', 'Arctic fox', 'Snowy owl']],
          links: [['Lichens', 'Caribou'], ['Arctic willow', 'Caribou'], ['Arctic willow', 'Arctic hare'], ['Arctic willow', 'Collared lemming'], ['Sedges and grasses', 'Caribou'], ['Sedges and grasses', 'Collared lemming'],
            ['Sedges and grasses', 'Snow goose'], ['Caribou', 'Grey wolf'], ['Arctic hare', 'Grey wolf'], ['Arctic hare', 'Arctic fox'], ['Collared lemming', 'Arctic fox'], ['Collared lemming', 'Snowy owl'], ['Snow goose', 'Arctic fox']] }
      };
      const LEVELS = [['Producers', '#1e8449'], ['Primary consumers', '#9a7d0a'], ['Secondary consumers', '#d35400'], ['Tertiary consumers', '#c0392b']];
      function webSample(g, P, B, W, arrows, keyArrows) {
        const lw = 26, gx = B.x + lw, gw = B.w - lw, decH = 14, nR = W.rows.length, rowH = (B.h - decH - 4) / nR, eats = !arrows;
        const pos = {};
        W.rows.forEach((row, ri) => {
          const y = B.y + (nR - 1 - ri) * rowH, n = row.length, gap = 4, bw = Math.min(40, (gw - gap * (n - 1)) / n), bh = Math.min(eats && ri ? 20 : 13, rowH * 0.5), c = LEVELS[ri][1];
          const tot = n * bw + (n - 1) * gap, x0 = gx + (gw - tot) / 2, by = y + (rowH - bh) / 2;
          centred(g, LEVELS[ri][0], B.x + lw / 2 - 1, y + rowH / 2, lw - 3, 3, { bold: true, c }, 3);
          row.forEach((nm, k) => { pos[nm] = { x: x0 + k * (bw + gap), y: by, w: bw, h: bh, c }; });
        });
        // arrows first, so the boxes sit on top of their ends
        if (arrows || keyArrows) {
          const outs = {}, ins = {};
          W.links.forEach(([a, b]) => { (outs[a] = outs[a] || []).push(b); (ins[b] = ins[b] || []).push(a); });
          const cxOf = nm => pos[nm].x + pos[nm].w / 2;
          for (const k in outs) outs[k].sort((p, q) => cxOf(p) - cxOf(q));
          for (const k in ins) ins[k].sort((p, q) => cxOf(p) - cxOf(q));
          const at = (list, nm, bx) => { const i = list.indexOf(nm), n = list.length; return bx.x + bx.w * (n === 1 ? 0.5 : 0.2 + 0.6 * i / (n - 1)); };
          W.links.forEach(([a, b]) => {
            const A1 = pos[a], B1 = pos[b], x1 = at(outs[a], b, A1), x2 = at(ins[b], a, B1);
            arrow(g, x1, A1.y, x2, B1.y + B1.h + 0.4, keyArrows ? KEYC : '#555555', 0.35, 2);
          });
        }
        W.rows.forEach((row, ri) => row.forEach(nm => {
          const b = pos[nm], s = Math.min(3.2, b.h * 0.26);
          g.poly(roundPts(b.x, b.y, b.w, b.h, 1.5), { c: b.c, w: 0.4 }, true, tint(b.c, 0.88));
          if (eats && ri) {
            centred(g, nm, b.x + b.w / 2, b.y + s * 1.4, b.w - 2, s, { bold: true, c: P.textCol }, 2);
            const food = W.links.filter(l => l[1] === nm).map(l => { const t = TX(l[0]); return /^(Arctic|Canada)/.test(l[0]) && t === l[0] ? t : t.charAt(0).toLowerCase() + t.slice(1); });
            para(g, I18N.T('Eats: {1}', food.join(', ')), b.x + 1.2, b.y + s * 3.6 + 1, b.w - 2.4, { size: Math.min(2.3, s * 0.8), lh: Math.min(2.3, s * 0.8) * 1.2, c: '#444444' });
          } else centred(g, nm, b.x + b.w / 2, b.y + b.h / 2, b.w - 2, s, { bold: true, c: P.textCol }, 2);
        }));
        const dy = B.y + B.h - decH;
        g.poly(roundPts(gx, dy, gw, decH, 1.5), { c: '#6e4b2a', w: 0.4, dash: [1.5, 1] }, true, '#f3ece4');
        fit(g, 'Decomposers: fungi and bacteria', gx + 3, dy + 5, gw - 6, { size: 3.2, bold: true, c: '#6e4b2a' });
        fit(g, 'They break down dead plants and animals from every level and return the nutrients to the soil.', gx + 3, dy + 10, gw - 6, { size: 2.8, c: '#6e4b2a' });
      }
      function webBlank(g, P, B) {
        const lw = 26, gx = B.x + lw, gw = B.w - lw, decH = 14, counts = [4, 4, 3, 2], rowH = (B.h - decH - 4) / 4;
        counts.forEach((n, ri) => {
          const y = B.y + (3 - ri) * rowH, gap = 6, bw = Math.min(38, (gw - gap * (n - 1)) / n), bh = Math.min(16, rowH * 0.45), c = LEVELS[ri][1];
          const x0 = gx + (gw - (n * bw + (n - 1) * gap)) / 2;
          centred(g, LEVELS[ri][0], B.x + lw / 2 - 1, y + rowH / 2, lw - 3, 3, { bold: true, c }, 3);
          for (let k = 0; k < n; k++) { const x = x0 + k * (bw + gap); g.poly(roundPts(x, y + (rowH - bh) / 2, bw, bh, 1.5), { c, w: 0.4 }, true, '#ffffff'); rule(g, P, x + 2, x + bw - 2, y + (rowH - bh) / 2 + bh - 3.5); }
        });
        const dy = B.y + B.h - decH;
        g.poly(roundPts(gx, dy, gw, decH, 1.5), { c: '#6e4b2a', w: 0.4, dash: [1.5, 1] }, true, '#ffffff');
        field(g, P, 'Decomposers:', gx + 3, gx + gw - 3, dy + 8.5, 3.2);
      }
      function pyramid(g, P, B, sample) {
        const n = 4, nw = B.w * 0.62, x0 = B.x, h = B.h / n, cx = x0 + nw / 2, E = [10000, 1000, 100, 10];
        for (let i = 0; i < n; i++) {
          const yb = B.y + B.h - i * h, yt = yb - h, wb = nw * (1 - i / n), wt = nw * (1 - (i + 1) / n), c = LEVELS[i][1];
          g.poly([[cx - wb / 2, yb], [cx + wb / 2, yb], [cx + wt / 2, yt + (i === n - 1 ? 0 : 0)], [cx - wt / 2, yt]], { c: '#ffffff', w: 0.8 }, true, tint(c, 0.75));
          const s = Math.min(3.6, h * 0.16);
          centred(g, LEVELS[i][0], cx, yt + h * (i === n - 1 ? 0.55 : 0.42), Math.max(14, wt + (wb - wt) * (i === n - 1 ? 0.55 : 0.42) - 6), s, { bold: true, c: '#222222' }, 2);
          const wl = wt + (wb - wt) * 0.8; rule(g, P, cx - wl / 2 + 4, cx + wl / 2 - 4, yt + h * 0.8);
          const ex = x0 + nw + 6, ew = B.x + B.w - ex;
          fit(g, 'Energy:', ex, yt + h / 2 + 1.2, ew * 0.4, { size: 3.2, bold: true, c: P.textCol });
          const lx = ex + Math.min(g.textWidth('Energy:', 3.2) * 1.1, ew * 0.4) + 2;
          if (sample) fitFree(g, M.q(E[i], 'kJ'), lx, yt + h / 2 + 1.2, ew * 0.55, { size: 3.4, bold: true, c }); else rule(g, P, lx, ex + ew, yt + h / 2 + 1.8);
        }
      }
      defTemplate(471, 'food-web', 'Food web and energy pyramid', SCI,
        'Sample food webs of two Canadian ecosystems (the boreal forest and the Arctic tundra) with producers, consumers and decomposers, the arrows drawn or for students to draw from an "eats" list (with an answer key), a blank food-web organizer and an energy pyramid that shows about 10% of the energy passing up each level.',
        [pSel('fwSheet', 'Sheet', 'boreal', [['boreal', 'Sample food web: boreal forest'], ['tundra', 'Sample food web: Arctic tundra'], ['blank', 'Blank food-web organizer'], ['pyramid', 'Energy pyramid']]),
          on(pSel('fwArrows', 'Arrows', 'drawn', [['drawn', 'Drawn in'], ['student', 'Students draw them (with an answer key)']]), P => P.fwSheet === 'boreal' || P.fwSheet === 'tundra'),
          on(pBool('fwNum', 'Fill in sample energy amounts', false), P => P.fwSheet === 'pyramid'), NAME],
        (g, P, A0, local) => {
          const sample = P.fwSheet === 'boreal' || P.fwSheet === 'tundra', stu = sample && P.fwArrows === 'student', key = stu && local === 1;
          if (P.fwSheet === 'pyramid') {
            const A = top(g, P, A0, 'Energy pyramid');
            const iy = para(g, 'Only about 10% of the energy at one level is passed on to the level above. The rest is used for living (moving, growing, keeping warm) or lost as heat. Write a living thing from your ecosystem on each level.', A.x, A.y + 3, A.w, { size: 3.1, lh: 4.2, c: P.textCol });
            const qh = 34;
            pyramid(g, P, { x: A.x, y: iy + 3, w: A.w, h: A.y + A.h - iy - 6 - qh }, P.fwNum);
            const y = A.y + A.h - qh + 2, e = para(g, 'Why are there fewer living things at the top of a food chain than at the bottom?', A.x, y + 3, A.w, { size: 3.2, lh: 4.3, c: P.textCol });
            writeLines(g, P, A.x, e - 6, A.w, A.y + A.h - e + 6, 7.5);
            return 'An energy pyramid.';
          }
          if (P.fwSheet === 'blank') {
            const A = top(g, P, A0, 'Food web');
            field(g, P, 'Ecosystem:', A.x, A.x + A.w, A.y + 4, 3.3);
            const iy = para(g, 'Write a living thing in each box. Draw arrows from each food to the living thing that eats it: the arrows show the way the energy flows.', A.x, A.y + 11, A.w, { size: 3, lh: 4, italic: true, c: '#555555' });
            webBlank(g, P, { x: A.x, y: iy + 1, w: A.w, h: A.y + A.h - iy - 1 });
            return 'A blank food-web organizer.';
          }
          const W = WEBS[P.fwSheet], A = top(g, P, A0, W.title, key);
          const note = stu && !key ? 'Draw an arrow from each food to the living thing that eats it. The arrows show the way the energy flows.' : 'Each arrow points from a food to the living thing that eats it: the way the energy flows. Many animals also eat other foods; this web shows only some of the links.';
          const iy = para(g, note, A.x, A.y + 3, A.w, { size: 3, lh: 4, italic: true, c: '#555555' });
          webSample(g, P, { x: A.x, y: iy + 2, w: A.w, h: A.y + A.h - iy - 2 }, W, !stu, key);
          return key ? 'The answer key.' : 'A sample food web.';
        }, { pages: P => ((P.fwSheet === 'boreal' || P.fwSheet === 'tundra') && P.fwArrows === 'student' ? 2 : 1), page: { orient: 'landscape' } });

      /* ======================================================================
         472 Rhythm grid
         ====================================================================== */
      // counts for one bar: the label of each box and whether it is on a beat
      function rCounts(ts, sub) {
        if (ts === '6/8') return [1, 2, 3, 4, 5, 6].map(n => [String(n), n === 1 || n === 4]);
        const beats = ts === '3/4' ? 3 : 4, out = [];
        for (let b = 1; b <= beats; b++) {
          out.push([String(b), true]);
          if (sub === 'eighth') out.push(['&', false]);
          if (sub === 'sixteenth') out.push(['e', false], ['&', false], ['a', false]);
        }
        return out;
      }
      // a bar of notes: durations in eighths
      function rBar(r, ts, sub) {
        const out = [];
        if (ts === '6/8') {
          if (r() < 0.12) return [6];
          for (let h = 0; h < 2; h++) { const q = r(); out.push(...(q < 0.35 ? [3] : q < 0.7 ? [2, 1] : [1, 1, 1])); }
          return out;
        }
        const beats = ts === '3/4' ? 3 : 4;
        if (beats === 4 && r() < 0.06) return [8];
        if (beats === 3 && r() < 0.08) return [6];
        let b = 0;
        while (b < beats) {
          const q = r();
          if (b % 2 === 0 && b + 2 <= beats && q < 0.25) { out.push(4); b += 2; }
          else if (sub !== 'beat' && q < 0.62) { out.push(1, 1); b += 1; }
          else { out.push(2); b += 1; }
        }
        return out;
      }
      function rNotes(g, xs, y, hs, durs, c, ts) {
        // xs: the x of each note head; durations in eighths
        const stem = hs * 3.3, heads = durs.map((d, i) => ({ x: xs[i], d }));
        heads.forEach(n => {
          const filled = n.d <= 3, rx = hs * 0.62, ry = hs * 0.44;
          g.ellipse(n.x, y, rx, ry, -0.35, { c, w: 0.35 }, filled ? c : '#ffffff');
          if (n.d === 3 || n.d === 6) g.circle(n.x + rx + 1, y, 0.45, null, c);
          if (n.d < 8) g.line(n.x + rx * 0.92, y - 0.2, n.x + rx * 0.92, y - stem, { c, w: 0.35 });
        });
        // beams over eighths in the same beat (a beat is two eighths in 4/4 and 3/4, three in 6/8)
        const per = ts === '6/8' ? 3 : 2;
        let t = 0; const groups = []; let cur = [];
        heads.forEach((n, i) => {
          const g0 = Math.floor(t / per);
          if (n.d === 1) { if (cur.length && Math.floor(cur[0].t / per) !== g0) { groups.push(cur); cur = []; } cur.push({ i, t }); }
          else { if (cur.length) groups.push(cur); cur = []; }
          t += n.d;
        });
        if (cur.length) groups.push(cur);
        groups.forEach(gr => {
          const rx = hs * 0.62;
          if (gr.length > 1) { const a = heads[gr[0].i].x + rx * 0.92, b = heads[gr[gr.length - 1].i].x + rx * 0.92; g.line(a, y - stem + 0.4, b, y - stem + 0.4, { c, w: Math.max(0.8, hs * 0.35) }); }
          else { const x = heads[gr[0].i].x + rx * 0.92; g.poly([[x, y - stem], [x + hs * 0.6, y - stem + hs * 0.9], [x + hs * 0.5, y - stem + hs * 1.8]], { c, w: 0.4, cap: 'round', join: 'round' }, false); }
        });
      }
      defTemplate(472, 'rhythm-grid', 'Rhythm grid (4/4, 3/4 and 6/8)', MUSIC,
        'Beat grids for reading and writing rhythm: a box for each beat or part of a beat with the counts underneath (1 2 3 4, 1 & 2 &, 1 e & a, or 1 2 3 4 5 6 in 6/8), a one-line staff above for notes, blank or with practice rhythms to shade box by box, with an answer key.',
        [pSel('rgTime', 'Time signature', '4/4', [['4/4', '4/4'], ['3/4', '3/4'], ['6/8', '6/8']]),
          on(pSel('rgSub', 'Boxes', 'eighth', [['beat', 'One per beat (1 2 3 4)'], ['eighth', 'Eighth notes (1 & 2 &)'], ['sixteenth', 'Sixteenth notes (1 e & a)']]), P => P.rgTime !== '6/8'),
          pSel('rgSheet', 'Sheet', 'practice', [['practice', 'Practice rhythms to shade'], ['blank', 'Blank grid']]), pInt('rgBars', 'Bars per line', 2, 1, 4), pInt('rgLines', 'Lines', 8, 3, 14),
          on(SEED(), P => P.rgSheet === 'practice'), on(KEY(), P => P.rgSheet === 'practice'), NAME],
        (g, P, A0, local) => {
          const prac = P.rgSheet === 'practice', key = prac && isKeyOf(P, local), A = top(g, P, A0, 'Rhythm grid', key), ts = P.rgTime, sub = ts === '6/8' ? 'eighth' : P.rgSub;
          const counts = rCounts(ts, sub), per = counts.length, cpe = ts === '6/8' ? 1 : sub === 'beat' ? 0.5 : sub === 'eighth' ? 1 : 2, r = makeRng(P.seed * 157 + 41);
          const note = prac ? 'Shade the box where each note starts. Draw a line through the boxes while the note is held. Then clap it and count out loud.' : 'Write notes on the line and shade the boxes to match. Count out loud as you clap.';
          const iy = para(g, note, A.x, A.y + 3, A.w, { size: 3, lh: 4, italic: true, c: '#555555' });
          const B = { x: A.x, y: iy + 1, w: A.w, h: A.y + A.h - iy - 1 }, n = P.rgLines, lh = B.h / n, tsW = 9, bars = P.rgBars;
          const barW = (B.w - tsW - 2) / bars, cw = barW / per, bh = Math.min(10, lh * 0.32, cw * 1.6), staffY = lh * 0.36;
          const [tn, td] = ts.split('/');
          for (let L = 0; L < n; L++) {
            const y0 = B.y + L * lh, sy = y0 + staffY, gy = sy + Math.min(5, lh * 0.12), x0 = B.x + tsW;
            g.line(B.x, sy, B.x + B.w, sy, { c: '#555555', w: 0.3 });
            fitFree(g, tn, B.x + tsW / 2 - 1, sy - 0.6, tsW - 2, { size: Math.min(5, lh * 0.16), bold: true, align: 'center', c: DARK });
            fitFree(g, td, B.x + tsW / 2 - 1, sy + Math.min(5, lh * 0.16) * 0.95, tsW - 2, { size: Math.min(5, lh * 0.16), bold: true, align: 'center', c: DARK });
            for (let b = 0; b < bars; b++) {
              const bx = x0 + b * barW;
              g.line(bx + barW, sy - 3.5, bx + barW, gy + bh, { c: DARK, w: b === bars - 1 && L === n - 1 ? 0.8 : 0.35 });
              const durs = prac ? rBar(r, ts, sub) : null;
              counts.forEach(([t, beat], k) => {
                const x = bx + k * cw;
                g.rect(x, gy, cw, bh, { c: beat ? ink(P) : tint(ink(P), 0.2), w: beat ? 0.4 : 0.22 }, beat ? tint(ink(P), 0.93) : null);
                fitFree(g, t, x + cw / 2, gy + bh + 3.6, cw - 0.4, { size: Math.min(3.2, cw * 0.7), bold: beat, align: 'center', c: beat ? DARK : '#666666' });
              });
              if (!durs) continue;
              let t = 0; const hx = [];
              durs.forEach(d => {
                const c0 = t * cpe, span = d * cpe, cx = bx + (Math.floor(c0) + 0.5) * cw;
                hx.push(cx);
                if (key) {
                  g.rect(bx + Math.floor(c0) * cw + 0.4, gy + 0.4, cw - 0.8, bh - 0.8, null, tint(KEYC, 0.35));
                  if (span > 1) g.line(cx, gy + bh / 2, bx + (c0 + span) * cw - cw * 0.25, gy + bh / 2, { c: KEYC, w: 0.9, cap: 'round' });
                }
                t += d;
              });
              rNotes(g, hx, sy, Math.min(2.2, lh * 0.075, cw * 0.55), durs, DARK, ts);
            }
          }
          return key ? 'The answer key.' : prac ? 'Rhythms to shade.' : 'A blank rhythm grid.';
        }, { pages: P => (P.rgSheet === 'practice' && P.key ? 2 : 1) });

      /* ======================================================================
         473 Cause, consequence and continuity
         ====================================================================== */
      defTemplate(473, 'cause-continuity', 'Cause, consequence and continuity organizers', ORG,
        'Two organizers for historical thinking: an event in the middle with its long-term and short-term causes, its immediate and long-term consequences, what changed and what stayed the same; and a chart of continuity and change that compares parts of life before and after, with the evidence.',
        [pSel('ccSheet', 'Sheet', 'cause', [['cause', 'Causes and consequences of an event'], ['chart', 'Continuity and change chart']]),
          on(pInt('ccRows', 'Rows', 6, 3, 10), P => P.ccSheet === 'chart'), NAME],
        (g, P, A0) => {
          if (P.ccSheet === 'chart') {
            const A = top(g, P, A0, 'Continuity and change');
            field(g, P, 'Topic:', A.x, A.x + A.w, A.y + 4, 3.3);
            field(g, P, 'Before (time):', A.x, A.x + A.w * 0.48, A.y + 11, 3.2); field(g, P, 'After (time):', A.x + A.w * 0.52, A.x + A.w, A.y + 11, 3.2);
            const y = A.y + 16, n = P.ccRows, hh = 12, cols = [['Part of life', 1.3], ['Before', 2], ['After', 2], ['Changed or stayed the same?', 1.2], ['Evidence (source)', 1.8]];
            const tot = cols.reduce((s, c) => s + c[1], 0), xs = [A.x]; cols.forEach(c => xs.push(xs[xs.length - 1] + A.w * c[1] / tot));
            const rh = (A.y + A.h - y - hh) / n;
            g.fillRect(A.x, y, A.w, hh, '#eef1f4', 1);
            cols.forEach((c, k) => centred(g, c[0], (xs[k] + xs[k + 1]) / 2, y + hh / 2, xs[k + 1] - xs[k] - 2, 3, { bold: true, c: P.textCol }, 2));
            for (let i = 0; i < n; i++) {
              const yy = y + hh + i * rh;
              if (i === 0) fit(g, 'for example: work, family, travel, rights, beliefs', xs[0] + 1.5, yy + 3.4, xs[1] - xs[0] - 3, { size: 2.2, italic: true, c: GREY });
              [1, 2, 4].forEach(k => writeLines(g, P, xs[k] + 2, yy, xs[k + 1] - xs[k] - 4, rh, Math.max(6, Math.min(8, rh / 3))));
              ['Changed', 'Stayed the same'].forEach((t, j) => { const by = yy + rh * (j ? 0.68 : 0.36); tickBox(g, P, xs[3] + 2, by + 1.6, 3.4); fit(g, t, xs[3] + 6.5, by + 1.1, xs[4] - xs[3] - 8, { size: 2.6, c: P.textCol }); });
            }
            const segs = []; for (let i = 1; i < n; i++) segs.push([A.x, y + hh + i * rh, A.x + A.w, y + hh + i * rh]);
            g.lines(segs, { c: '#999999', w: 0.25 }); g.line(A.x, y + hh, A.x + A.w, y + hh, { c: ink(P), w: 0.35 });
            g.lines(xs.slice(1, -1).map(x => [x, y, x, A.y + A.h]), { c: ink(P), w: 0.25 }); g.rect(A.x, y, A.w, A.y + A.h - y, { c: ink(P), w: 0.45 });
            return 'A continuity and change chart.';
          }
          const A = top(g, P, A0, 'Cause and consequence'), gap = 4;
          const land = A.w > A.h, cw = (A.w - 2 * gap - 16) / 3, mainH = land ? A.h * 0.62 : A.h * 0.56, y = A.y;
          const c1 = '#1f618d', c2 = '#c0392b', c3 = '#1e8449';
          const lx = A.x, mx = A.x + cw + gap + 8, rx = mx + cw + gap + 8, bh = (mainH - gap) / 2;
          lbox(g, P, lx, y, cw, bh, 'Long-term causes', 'Conditions that built up over time', { c: c1, lc: c1 });
          lbox(g, P, lx, y + bh + gap, cw, bh, 'Short-term causes', 'The spark or trigger just before', { c: c1, lc: c1 });
          g.poly(roundPts(mx, y + mainH * 0.2, cw, mainH * 0.6, 3), { c: DARK, w: 0.6 }, true, '#fbf3e6');
          fit(g, 'The event', mx + cw / 2, y + mainH * 0.2 + 6.5, cw - 4, { size: 4, bold: true, align: 'center', c: DARK });
          fit(g, 'What happened, where and when?', mx + cw / 2, y + mainH * 0.2 + 11, cw - 4, { size: 2.6, italic: true, align: 'center', c: GREY });
          writeLines(g, P, mx + 3, y + mainH * 0.2 + 8, cw - 6, mainH * 0.6 - 9, 7);
          lbox(g, P, rx, y, cw, bh, 'Immediate consequences', 'What happened right away', { c: c2, lc: c2 });
          lbox(g, P, rx, y + bh + gap, cw, bh, 'Long-term consequences', 'Effects that lasted or came later', { c: c2, lc: c2 });
          [y + bh / 2, y + bh + gap + bh / 2].forEach(yy => { arrow(g, lx + cw + 1, yy, mx - 1, y + mainH / 2 + (yy - y - mainH / 2) * 0.25, '#555555', 0.5, 2.4); arrow(g, mx + cw + 1, y + mainH / 2 + (yy - y - mainH / 2) * 0.25, rx - 1, yy, '#555555', 0.5, 2.4); });
          const y2 = y + mainH + gap, hw = (A.w - gap) / 2, h2 = (A.y + A.h - y2 - gap) * 0.62;
          lbox(g, P, A.x, y2, hw, h2, 'Change', 'What was different afterwards?', { c: c3, lc: c3 });
          lbox(g, P, A.x + hw + gap, y2, hw, h2, 'Continuity', 'What stayed the same?', { c: c3, lc: c3 });
          lbox(g, P, A.x, y2 + h2 + gap, A.w, A.y + A.h - y2 - h2 - gap, 'The most important cause, and why', 'Back it up with evidence.', { c: DARK });
          return 'A cause and consequence organizer.';
        }, { page: { orient: 'landscape' } });

      // the Teaching area
      alsoIn('Teaching: science and technology', ['data-table-graph', 'circuit-symbols', 'lab-safety', 'design-process', 'orthographic', 'code-trace', 'chem-balancing', 'free-body', 'food-web']);
      alsoIn('Teaching: maths sheets and charts', ['data-table-graph', 'orthographic', 'recipe-scaling']);
      alsoIn('Teaching: arts, music and health', ['recipe-scaling', 'nutrition-compare', 'fitness-log', 'rhythm-grid', 'design-process']);
      alsoIn('Teaching: social studies and languages', ['cause-continuity']);
      alsoIn('Teaching: organizers and study skills', ['cause-continuity', 'design-process']);
      return { RXN: RXN_OK, atoms, CT, FBD, WEBS };
    })();
