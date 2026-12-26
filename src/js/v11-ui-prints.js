    /**
     * ============================================================================
     * V11 LARGE PRINTS (idea 23): a tab of the dialog Make real things, and the page cutter for every other tool
     *
     *   lpPages(ops, w, h, paper, opts)   cuts a drawing of w x h mm into pages of the printer's paper, with overlap and joining marks
     *     ops     recorded ops in mm at their finished size, (0, 0) in the TOP LEFT corner of the finished work (makeReplay moves and scales them)
     *     paper   { w, h, name } in mm, upright, as from ctx.paper()
     *     opts    overlap   mm that two pages share (standard 15)            margin    mm of white round each page (standard 10)
     *             orient    'auto' (standard: the fewest pages), 'portrait' or 'landscape'
     *             title     the words at the top of the assembly page       notes     more lines for the assembly page: a list of texts
     *             size      the finished size in words (standard: in cm)    assembly  false: no assembly page
     *             crosses   'both' (standard), 'under' (only where the next page covers them) or 'none'
     *             blank     true: pages without ink are printed as well
     *     gives   { pages, cols, rows, landscape, overlap, margin, aw, ah, offX, offY, names, left, total, one }
     *             pages   [{ rec, W, H, name, col, row }], the assembly page first (name ''): ready for pagesToPDFBlob(pages, meta)
     *             names   rows of names ('A1' ...), null where a page is left out because nothing would be printed on it; left = those names
     *             one     true when everything fits on one page: no marks and no assembly page then, only a line to check the size
     *             or { tooMany: true, count } when it would take more than LP_MOST pages
     *   lpLayout(w, h, paper, opts)       only the sums: how many pages and how they lie. The same result without pages, names and left
     *   lpPlan(ops, w, h, paper, opts)    the same with names and left, without drawing the pages (for a preview)
     *   lpPanel, lpSizeFields, lpWidth    settings with a finished width in cm, inches or pages, used by the tabs of this kind
     *   lpExtent(cap, grow)               the size of a drawing with the thickness of its lines
     * The left and the top edge of a page lie on the pages before it: only these are cut, along the thin line. The page below
     * has a dashed line there. Crosses stand in the middle of the overlap, at the same place of the drawing on both pages.
     * Names that start with lp are for this file only.
     * ============================================================================
     */
    const LP_MOST = 150;       // pages
    const LP_STRIP = 8;        // mm under the drawing on each page, for its name
    const LP_RED = '#c03030';
    const lpFont = (size, style) => (style || '') + `${size}px Arial, Helvetica, sans-serif`;     // size in mm, style 'bold ' or nothing

    /* ======================== 1. How the pages lie ======================== */
    const lpRowName = row => { let name = ''; for (let n = row + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + (n - 1) % 26) + name; return name; };
    function lpLayout(w, h, paper, opts) {
      opts = opts || {};
      const ov = Math.max(0, Math.min(40, opts.overlap == null ? 15 : +opts.overlap)), margin = Math.max(3, Math.min(30, opts.margin == null ? 10 : +opts.margin));
      const lay = landscape => {
        const W = landscape ? paper.h : paper.w, H = landscape ? paper.w : paper.h, aw = W - 2 * margin, ah = H - 2 * margin - LP_STRIP;
        const cols = Math.max(1, Math.ceil((w - ov) / (aw - ov) - 1e-6)), rows = Math.max(1, Math.ceil((h - ov) / (ah - ov) - 1e-6));
        // what is over is shared between both sides, so that the work stands in the middle of its pages
        return { landscape, W, H, aw, ah, cols, rows, total: cols * rows, overlap: ov, margin, offX: (cols * (aw - ov) + ov - w) / 2, offY: (rows * (ah - ov) + ov - h) / 2, w, h, one: cols * rows === 1 };
      };
      const up = lay(false), wide = lay(true);
      if (opts.orient === 'portrait') return up;
      if (opts.orient === 'landscape') return wide;
      return wide.total < up.total ? wide : up;
    }
    // The finished width that fills n pages side by side (high gives the height for a width); the way the paper lies is the one that needs fewer pages for it
    function lpAcross(n, high, paper, opts) {
      const wide = side => { const one = lpLayout(1, 1, paper, Object.assign({}, opts, { orient: side })); return n * (one.aw - one.overlap) + one.overlap - 0.01; };
      const sides = opts.orient === 'portrait' || opts.orient === 'landscape' ? [opts.orient] : ['portrait', 'landscape'];
      const all = sides.map(orient => { const w = wide(orient); return { w, orient, total: lpLayout(w, high(w), paper, Object.assign({}, opts, { orient })).total }; });
      return all.reduce((best, one) => (one.total < best.total ? one : best));
    }

    /* ======================== 2. Which pages have ink ======================== */
    // Where a recorded op lies: [x0, y0, x1, y1], with the thickness of the line
    function lpReach(list, more) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      list.forEach(o => { for (let i = 1; i < o.length; i += 2) { if (o[i] < x0) x0 = o[i]; if (o[i] > x1) x1 = o[i]; if (o[i + 1] < y0) y0 = o[i + 1]; if (o[i + 1] > y1) y1 = o[i + 1]; } });
      return [x0 - more, y0 - more, x1 + more, y1 + more];
    }
    // The ops taken apart into their separate lines and shapes, each with its place, so that a page holds only what lies on it.
    // Leaving out a closed shape that does not reach the page changes nothing on it.
    function lpParts(ops) {
      return ops.map(op => {
        if (op.t === 'stroke' || op.t === 'fill') {
          const subs = []; op.d.forEach(o => { if (o[0] === 'M' || !subs.length) subs.push([]); subs[subs.length - 1].push(o); });
          const more = op.t === 'stroke' ? op.s.lw * (op.s.join === 'miter' ? 2 : 0.75) : 0;
          return { op, subs: subs.map(d => ({ d, at: lpReach(d, more) })) };
        }
        if (op.t === 'text') { const far = op.size * (1 + pdfTextWidth(op.str) / 1000); return { op, at: [op.x - far, op.y - far, op.x + far, op.y + far] }; }
        if (op.t === 'img') { const m = op.m, xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]], ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]]; return { op, at: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }; }
        return { op };
      });
    }
    const lpMeet = (at, box) => at[0] <= box[2] && at[2] >= box[0] && at[1] <= box[3] && at[3] >= box[1];
    function lpTake(parts, box) {
      const out = [];
      parts.forEach(part => {
        if (part.subs) {
          const kept = part.subs.filter(sub => lpMeet(sub.at, box)); if (!kept.length) return;
          out.push(kept.length === part.subs.length ? part.op : Object.assign({}, part.op, { d: [].concat(...kept.map(sub => sub.d)) }));
        } else if (!part.at || lpMeet(part.at, box)) out.push(part.op);
      });
      return out;
    }
    // Does the line from a to b touch the box?
    function lpHits(a, b, box) {
      let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
      for (const [p, q] of [[-dx, a[0] - box[0]], [dx, box[2] - a[0]], [-dy, a[1] - box[1]], [dy, box[3] - a[1]]]) {
        if (Math.abs(p) < 1e-12) { if (q < 0) return false; continue; }
        const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
      }
      return true;
    }
    // Rows of true and false: is anything painted on that page?
    function lpInked(ops, lay) {
      const seen = mkRead(ops, 0.3), stepX = lay.aw - lay.overlap, stepY = lay.ah - lay.overlap, on = Array.from({ length: lay.rows }, () => new Array(lay.cols).fill(false));
      const boxOf = (row, col, more) => { const x = col * stepX - lay.offX, y = row * stepY - lay.offY; return [x - more, y - more, x + lay.aw + more, y + lay.ah + more]; };
      const span = (lo, hi, off, step, long, n) => [Math.max(0, Math.floor((lo + off - long) / step)), Math.min(n - 1, Math.floor((hi + off) / step))];
      const line = (a, b, more) => {
        const [c0, c1] = span(Math.min(a[0], b[0]) - more, Math.max(a[0], b[0]) + more, lay.offX, stepX, lay.aw, lay.cols), [r0, r1] = span(Math.min(a[1], b[1]) - more, Math.max(a[1], b[1]) + more, lay.offY, stepY, lay.ah, lay.rows);
        for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) if (!on[row][col] && lpHits(a, b, boxOf(row, col, more))) on[row][col] = true;
      };
      seen.lines.forEach(ln => { for (let i = 1; i < ln.pts.length; i++) line(ln.pts[i - 1], ln.pts[i], ln.w / 2); if (ln.closed) line(ln.pts[ln.pts.length - 1], ln.pts[0], ln.w / 2); });
      const pale = parseColour('#fafafa').r;
      seen.fills.forEach(f => {
        const tone = parseColour(f.col); if (f.a < 0.02 || (tone.r >= pale && tone.g >= pale && tone.b >= pale)) return;      // white on white paper is no ink
        [f.pts, ...(f.holes || [])].forEach(pts => pts.forEach((p, i) => line(p, pts[(i + 1) % pts.length], 0)));
        for (let row = 0; row < lay.rows; row++) for (let col = 0; col < lay.cols; col++) if (!on[row][col]) { const b = boxOf(row, col, 0), x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; if (mkWind([f.pts], x, y) && !(f.holes || []).some(pts => mkWind([pts], x, y))) on[row][col] = true; }
      });
      ops.forEach(op => {       // words and pictures: their whole box counts
        const at = op.t === 'text' || op.t === 'img' ? lpParts([op])[0].at : null; if (!at) return;
        for (let row = 0; row < lay.rows; row++) for (let col = 0; col < lay.cols; col++) if (lpMeet(at, boxOf(row, col, 0))) on[row][col] = true;
      });
      return on;
    }

    /* ======================== 3. The pages ======================== */
    function lpPlan(ops, w, h, paper, opts) {
      const lay = lpLayout(w, h, paper, opts); if (lay.total > LP_MOST) return { tooMany: true, count: lay.total };
      const on = (opts || {}).blank || lay.one ? null : lpInked(ops, lay), left = [];
      lay.names = Array.from({ length: lay.rows }, (_, row) => Array.from({ length: lay.cols }, (__, col) => { const name = lpRowName(row) + (col + 1); if (!on || on[row][col]) return name; left.push(name); return null; }));
      lay.left = left; lay.count = lay.total - left.length;
      return lay;
    }
    function lpPages(ops, w, h, paper, opts) {
      opts = opts || {};
      const plan = lpPlan(ops, w, h, paper, opts); if (plan.tooMany) return plan;
      const parts = lpParts(ops); plan.pages = [];
      if (!plan.one && opts.assembly !== false) plan.pages.push(lpAssembly(ops, plan, paper, opts));
      for (let row = 0; row < plan.rows; row++) for (let col = 0; col < plan.cols; col++) if (plan.names[row][col]) plan.pages.push(lpPage(parts, plan, row, col, opts));
      return plan;
    }
    const lpNear = (plan, row, col) => (plan.names[row] || [])[col] || null;
    function lpPage(parts, plan, row, col, opts) {
      const { W, H, aw, ah, overlap: ov, margin: m } = plan, ox = col * (aw - ov) - plan.offX, oy = row * (ah - ov) - plan.offY, rec = new VectorRecorder(), name = plan.names[row][col];
      rec.save(); rec.beginPath(); rec.rect(m, m, aw, ah); rec.clip();
      makeReplay(lpTake(parts, [ox, oy, ox + aw, oy + ah]), rec, 1, m - ox, m - oy);
      rec.restore();
      if (plan.one) { rec.beginLayer('Joining marks'); lpRule(rec, m, m + ah + 3.5, Math.min(100, Math.floor(aw / 10) * 10)); rec.endLayer(); return { rec, W, H, name, row, col }; }
      const x0 = m, y0 = m, x1 = m + aw, y1 = m + ah, before = lpNear(plan, row, col - 1), over = lpNear(plan, row - 1, col), after = lpNear(plan, row, col + 1), below = lpNear(plan, row + 1, col);
      const stroke = (lines, col2, wide, dash) => { rec.beginPath(); lines.forEach(([xa, ya, xb, yb]) => { rec.moveTo(xa, ya); rec.lineTo(xb, yb); }); rec.strokeStyle = col2; rec.lineWidth = wide; rec.setLineDash(dash || []); rec.stroke(); rec.setLineDash([]); };
      const words = (str, x, y, size, col2, font, align) => { rec.fillStyle = col2; rec.font = lpFont(size, font); rec.textAlign = align || 'left'; rec.textBaseline = 'alphabetic'; rec.fillText(str, x, y); };
      rec.save(); rec.lineCap = 'butt'; rec.lineJoin = 'miter'; rec.globalAlpha = 1;
      rec.beginLayer('Joining marks');
      // the corners of the printed area, in the white margin
      const far = Math.min(5, m - 2), corners = [];
      [[x0, y0, -1, -1], [x1, y0, 1, -1], [x0, y1, -1, 1], [x1, y1, 1, 1]].forEach(([x, y, sx, sy]) => corners.push([x + sx, y, x + sx * far, y], [x, y + sy, x, y + sy * far]));
      stroke(corners, '#000000', 0.2);
      const cuts = []; if (before) cuts.push([x0, y0, x0, y1]); if (over) cuts.push([x0, y0, x1, y0]);
      if (cuts.length) stroke(cuts, '#444444', 0.15);
      if (ov > 0) {
        const dash = []; if (after) dash.push([x1 - ov, y0, x1 - ov, y1]); if (below) dash.push([x0, y1 - ov, x1, y1 - ov]);
        if (dash.length) stroke(dash, LP_RED, 0.15, [1.5, 1.5]);
        const size = Math.min(3, ov / 2 - 0.5), cross = (x, y) => [[x - size, y, x + size, y], [x, y - size, x, y + size]], under = [], top = [];
        [0.25, 0.75].forEach(part => {
          if (after) under.push(...cross(x1 - ov / 2, y0 + ah * part)); if (below) under.push(...cross(x0 + aw * part, y1 - ov / 2));
          if (before) top.push(...cross(x0 + ov / 2, y0 + ah * part)); if (over) top.push(...cross(x0 + aw * part, y0 + ov / 2));
        });
        const both = opts.crosses !== 'under', want = opts.crosses !== 'none' && size > 0.8;
        if (want && under.length) stroke(under, '#707070', 0.15);
        if (want && both && top.length) stroke(top, '#707070', 0.15);
        // the name of the page that comes here, where that page will cover it
        const small = Math.min(3.2, ov * 0.3);
        if (after) words(after, x1 - ov / 2, y0 + ah / 2, small, LP_RED, '', 'center'); if (below) words(below, x0 + aw / 2, y1 - ov / 2 + small * 0.35, small, LP_RED, '', 'center');
      }
      words(name, x0, y1 + 6.5, 5, '#111111', 'bold ');
      const mapW = Math.min(26, plan.cols * 4), cell = Math.min(mapW / plan.cols, 7 / plan.rows * aw / ah), high = cell * ah / aw, mx = x1 - plan.cols * cell, my = y1 + 1.2;
      const text = TX('Row {1} of {2}, column {3} of {4}. Print at 100% (actual size).', row + 1, plan.rows, col + 1, plan.cols), wide = mx - x0 - 18, size = Math.min(2.6, 2.6 * wide / Math.max(1, pdfTextWidth(text) * 2.6 / 1000));
      words(text, x0 + 15, y1 + 5.2, size, '#333333');
      for (let r = 0; r < plan.rows; r++) for (let c = 0; c < plan.cols; c++) {
        rec.beginPath(); rec.rect(mx + c * cell, my + r * high, cell, high);
        if (r === row && c === col) { rec.fillStyle = '#444444'; rec.fill(); } else if (!plan.names[r][c]) { rec.fillStyle = '#dddddd'; rec.fill(); }
        rec.strokeStyle = '#555555'; rec.lineWidth = 0.12; rec.stroke();
      }
      rec.endLayer(); rec.restore();
      return { rec, W, H, name, row, col };
    }
    // A line of known length, to see whether the printer kept the size
    function lpRule(rec, x, y, long) {
      rec.strokeStyle = '#111111'; rec.lineWidth = 0.25; rec.setLineDash([]); rec.beginPath(); rec.moveTo(x, y); rec.lineTo(x + long, y);
      for (let v = 0; v <= long + 1e-6; v += 10) { const tick = v % 50 === 0 ? 2 : 1.2; rec.moveTo(x + v, y - tick); rec.lineTo(x + v, y + tick); }
      rec.stroke();
      rec.fillStyle = '#111111'; rec.textAlign = 'left'; rec.textBaseline = 'alphabetic';
      const text = TX('This line must be {1} mm long.', long); rec.font = lpFont(3); rec.fillText(text, x, y + 5.3);
    }
    const lpSizeWords = (w, h, unit) => (unit === 'mm' ? TX('{1} × {2} mm', I18N.num(+w.toFixed(1)), I18N.num(+h.toFixed(1))) : unit === 'in' ? TX('{1} × {2} in', I18N.num(+(w / 25.4).toFixed(1)), I18N.num(+(h / 25.4).toFixed(1))) : TX('{1} × {2} cm', I18N.num(+(w / 10).toFixed(1)), I18N.num(+(h / 10).toFixed(1))));
    function lpAssembly(ops, plan, paper, opts) {
      const { W, H } = plan, m = Math.max(10, plan.margin), rec = new VectorRecorder(), side = W > H;
      const words = (str, x, y, size, font) => { rec.font = lpFont(size, font); rec.fillText(str, x, y); };
      rec.save(); rec.fillStyle = '#111111'; rec.textAlign = 'left'; rec.textBaseline = 'alphabetic';
      let y = m + 6; words('How to put the pages together', m, y, 6, 'bold ');
      if (opts.title) { y += 6; words(opts.title, m, y, 4); }
      y += 5.5; words(TX('Finished size: {1}', opts.size || lpSizeWords(plan.w, plan.h)), m, y, 3.6);
      y += 5; words(TX('Pages: {1} of {2} paper. Each shares {3} mm with the next.', plan.count, paper.name, I18N.num(plan.overlap)), m, y, 3.6);
      const top = y + 5, ruleY = H - m - 9;
      const boxW = side ? (W - 2 * m) * 0.52 : W - 2 * m, boxH = side ? ruleY - 8 - top : (ruleY - top) * 0.5;
      // the map: the pages without their overlap, the drawing small behind them
      const stepX = plan.aw - plan.overlap, stepY = plan.ah - plan.overlap, fullW = plan.cols * stepX + plan.overlap, fullH = plan.rows * stepY + plan.overlap, k = Math.min(boxW / fullW, boxH / fullH), mx = side ? m : m + (boxW - fullW * k) / 2;
      rec.beginLayer('Map of the pages');
      rec.save(); rec.beginPath(); rec.rect(mx, top, fullW * k, fullH * k); rec.clip();
      rec.save(); makeReplay(ops.filter(op => op.t !== 'layer' && op.t !== 'endlayer' && !(op.t === 'text' && op.size * k < 1.4)), rec, k, mx + plan.offX * k, top + plan.offY * k, { lineScale: 1 }); rec.restore();
      rec.fillStyle = '#ffffff'; rec.globalAlpha = 0.45; rec.fillRect(mx, top, fullW * k, fullH * k); rec.globalAlpha = 1; rec.restore();
      for (let row = 0; row < plan.rows; row++) for (let col = 0; col < plan.cols; col++) {
        const half = plan.overlap / 2, px = mx + (col ? col * stepX + half : 0) * k, py = top + (row ? row * stepY + half : 0) * k, pw = mx + (col === plan.cols - 1 ? fullW : (col + 1) * stepX + half) * k - px, ph = top + (row === plan.rows - 1 ? fullH : (row + 1) * stepY + half) * k - py, name = plan.names[row][col];
        rec.beginPath(); rec.rect(px, py, pw, ph); if (!name) { rec.fillStyle = '#d9d9d9'; rec.fill(); } rec.strokeStyle = '#333333'; rec.lineWidth = 0.25; rec.stroke();
        const size = Math.min(8, pw * 0.36, ph * 0.5);
        if (!name) { rec.beginPath(); rec.moveTo(px, py); rec.lineTo(px + pw, py + ph); rec.moveTo(px + pw, py); rec.lineTo(px, py + ph); rec.strokeStyle = '#999999'; rec.lineWidth = 0.15; rec.stroke(); continue; }
        rec.textAlign = 'center'; rec.font = lpFont(size, 'bold '); const wide = pdfTextWidth(name, true) * size / 1000 + size * 0.5;
        rec.fillStyle = '#ffffff'; rec.globalAlpha = 0.8; rec.fillRect(px + pw / 2 - wide / 2, py + ph / 2 - size * 0.62, wide, size * 1.24); rec.globalAlpha = 1;
        rec.fillStyle = '#111111'; rec.fillText(name, px + pw / 2, py + ph / 2 + size * 0.36);
      }
      rec.endLayer(); rec.textAlign = 'left'; rec.fillStyle = '#111111';
      const steps = [
        '1. Print every page at 100% (actual size), not “fit to page”. Then measure the line at the bottom of this page.',
        '2. Lay the pages out as on the map. The name of each page stands under its drawing.',
        '3. Where a page has a thin line along its left or top edge, cut along it. Leave the other edges as they are.',
        '4. Join each row from left to right: lay the cut edge of a page on the dashed line of the page before it, until the crosses meet. Glue or tape it.',
        '5. Join the rows from top to bottom in the same way. Cut off the white edge round the outside last.'
      ];
      if (plan.left.length) steps.push(TX('Nothing would be printed on these pages, so they are left out: {1}. They are grey on the map.', plan.left.join(', ')));
      (opts.notes || []).forEach(note => steps.push(note));
      const tx = side ? m + boxW + 8 : m, tw = W - m - tx, y0 = side ? top + 3 : top + fullH * k + 9, room = (side ? ruleY - 6 : ruleY - 6) - y0;
      let size = 3.7, lines;
      for (;; size -= 0.2) { lines = steps.map(step => wrapText(step, tw, size)); const high = lines.reduce((sum, list) => sum + list.length * size * 1.3 + size * 0.5, 0); if (high <= room || size < 2.2) break; }
      let at = y0; lines.forEach(list => { list.forEach(line => { words(line, tx, at, size); at += size * 1.3; }); at += size * 0.5; });
      lpRule(rec, m, ruleY, 100);
      rec.restore();
      return { rec, W, H, name: '', row: -1, col: -1 };
    }

    /* ======================== 4. Settings that several tabs share ======================== */
    const lpUnit = (id, first) => { const kept = MAKE_UI.vals[id]; return kept && kept.unit ? kept.unit : first ? first : defaultPaper() === 'letter' ? 'in' : 'cm'; };
    /**
     * lpSizeFields(unit, o): the settings for a finished width. o = { cm: standard, max, pages: true (may be given in pages), of: words, tip }
     * The width is in vals.wmm (only with o.mm), vals.wcm, vals.win or vals.wpages, by vals.unit; lpWidth(vals) gives mm (0 for pages).
     */
    function lpSizeFields(unit, o) {
      const most = o.max || 500, inch = Math.round(o.cm / 2.54), tip = o.tip || 'How wide the finished work is. Its height follows from the drawing.';
      const list = [{ k: 'unit', label: 'Measure in', t: 'sel', def: unit, opts: (o.mm ? [['mm', 'Millimetres']] : []).concat([['cm', 'Centimetres'], ['in', 'Inches']], o.pages ? [['pages', 'Pages side by side']] : []), tip: o.pages ? 'Give the finished width in centimetres or inches, or say how many pages lie side by side.' : o.mm ? 'Millimetres, centimetres or inches, for the finished width and size. The files are always in millimetres.' : 'Centimetres or inches, for the settings and for the lists.' }];
      if (unit === 'pages') list.push({ k: 'wpages', label: 'Pages side by side', t: 'range', def: 3, min: 1, max: 12, step: 1, tip: 'The drawing is made exactly wide enough to fill this many pages side by side.' });
      else if (unit === 'mm') list.push({ k: 'wmm', label: 'Finished width (mm)', t: 'range', def: o.cm * 10, min: 20, max: most * 10, step: 1, tip });
      else if (unit === 'in') list.push({ k: 'win', label: 'Finished width (in)', t: 'range', def: inch, min: 2, max: Math.floor(most / 2.54), step: 0.5, tip });
      else list.push({ k: 'wcm', label: 'Finished width (cm)', t: 'range', def: o.cm, min: 5, max: most, step: 1, tip });
      return list;
    }
    const lpWidth = P => (P.unit === 'mm' ? +P.wmm : P.unit === 'in' ? P.win * 25.4 : P.unit === 'pages' ? 0 : P.wcm * 10);
    /**
     * lpPanel(ctx, host, id, make, change, first): ctx.panel for settings that depend on the unit. make(unit) gives the settings; they are built
     * again when the unit changes, and the width goes along. Gives an object whose .vals always holds the values of now.
     */
    function lpPanel(ctx, host, id, make, change, first) {
      const box = document.createElement('div'), out = { vals: null }; box.className = 'space-y-2'; host.appendChild(box);
      let unit = lpUnit(id, first);
      const build = () => {
        box.innerHTML = '';
        out.vals = ctx.panel(make(unit), keys => {
          if (keys.includes('unit') && out.vals.unit !== unit) {
            const was = unit, P = out.vals; unit = P.unit;
            // the limits and steps are those of this tab's own field
            const LONG = { mm: ['wmm', 1], cm: ['wcm', 10], in: ['win', 25.4] }, from = LONG[was], to = LONG[unit], f = from && to && make(unit).find(one => one.k === to[0]);
            if (f) P[f.k] = Math.min(f.max, Math.max(f.min, +(Math.round(P[from[0]] * from[1] / to[1] / f.step) * f.step).toFixed(4)));
            build(); const sel = box.querySelector('select'); if (sel) sel.focus();
          }
          change(keys);
        }, box);
      };
      build(); return out;
    }
    // Tilings can show more of their pattern; other drawings have no more than their own size
    const lpMore = () => { const pat = state.mode === 'guided' || state.mode === 'practice' ? currentPattern() : null; return !!(pat && pat.islamic && !pat.single); };
    const lpMoreField = extra => Object.assign({ k: 'tiles', label: 'How much of the pattern', t: 'sel', def: 1, opts: [[1, 'As on screen'], [3, 'Three times as wide'], [5, 'Five times as wide']], tip: 'More of the pattern fills the same size with smaller stars. As on screen keeps the drawing you see.' }, extra || {});
    // The drawing with its lines: { x0, y0, w, h } in mm of the drawing. more = 1: with the full thickness of the lines, 0: to their middle
    function lpExtent(cap, more) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const take = (pts, d) => pts.forEach(p => { if (p[0] - d < x0) x0 = p[0] - d; if (p[0] + d > x1) x1 = p[0] + d; if (p[1] - d < y0) y0 = p[1] - d; if (p[1] + d > y1) y1 = p[1] + d; });
      cap.lines.forEach(ln => take(ln.pts, ln.w / 2 * more)); cap.fills.forEach(f => take(f.pts, 0));
      if (!(x0 < x1)) { x0 = -1; x1 = 1; } if (!(y0 < y1)) { y0 = -1; y1 = 1; }
      return { x0, y0, w: x1 - x0, h: y1 - y0 };
    }
    async function lpSavePDF(pages, title, name) {
      const { blob, count } = await pagesToPDFBlob(pages, { title: I18N.T(title) });
      triggerBlobDownload(blob, name + '.pdf'); showToast(count === 1 ? 'Saved the PDF, 1 page.' : `Saved the PDF, ${count} pages.`);
    }
    const lpPaint = (c, rec) => makeReplay(rec.ops, c, 1, 0, 0);

    /* ======================== 5. The tab ======================== */
    const LP_SETTINGS = (unit, bands, more) => [
      ...lpSizeFields(unit, { cm: 60, max: 500, pages: true, tip: 'How wide the finished print is, to the outside of its lines. The height follows from the drawing.' }),
      { k: 'orient', label: 'The paper lies', t: 'sel', def: 'auto', opts: [['auto', 'As needs fewest pages'], ['portrait', 'Upright (portrait)'], ['landscape', 'On its side (landscape)']], tip: 'Upright or on its side. The first choice takes the way that needs fewer pages.' },
      { k: 'overlap', label: 'Overlap (mm)', t: 'range', def: 15, min: 5, max: 30, step: 1, tip: 'How much of the drawing two pages next to each other share. This is where you glue them.' },
      { k: 'thick', label: 'Line thickness', t: 'sel', def: 'grow', opts: [['grow', 'Grows with the size'], ['half', 'Grows half as much'], ['keep', 'Stays as in the drawing']], tip: 'Whether the lines become thicker when the drawing is made larger.' },
      { k: 'only', label: 'What is printed', t: 'sel', def: 'all', opts: [['all', 'Lines and colours'], ['lines', 'Lines only'], ['black', 'Lines only, in black']], tip: 'Lines only leaves out the filled shapes: for colouring in, for tracing and to save ink.' },
      { k: 'view', label: 'Preview shows', t: 'sel', def: 'map', opts: [['map', 'The whole with its pages'], ['how', 'The assembly page'], ['page', 'One page, with its marks']], tip: 'What you see in the preview. It changes nothing in the files.' },
      ...(more ? [lpMoreField({ adv: true })] : []),
      { k: 'edge', label: 'White border inside the size (mm)', t: 'range', def: 0, min: 0, max: 100, step: 1, adv: true, tip: 'Leaves this much white between the drawing and the edge of the finished print, for a frame.' },
      { k: 'trim', label: 'Line round the finished print', t: 'bool', def: false, adv: true, tip: 'A thin line at the edge of the finished print, to cut along.' },
      { k: 'margin', label: 'White margin of each page (mm)', t: 'range', def: 10, min: 5, max: 20, step: 1, adv: true, tip: 'Most printers cannot print the outer 3 to 6 mm of the paper. Make it larger when marks are missing.' },
      { k: 'crosses', label: 'Joining crosses', t: 'sel', def: 'both', opts: [['both', 'On both pages'], ['under', 'Only where they get covered'], ['none', 'No crosses']], adv: true, tip: 'On both pages they are easiest to line up, but the ones on the upper page can still be seen afterwards.' },
      { k: 'blank', label: 'Print empty pages too', t: 'bool', def: false, adv: true, tip: 'Pages on which nothing would be drawn are left out. Turn this on when the print must be a full rectangle.' },
      { k: 'how', label: 'Assembly page', t: 'bool', def: true, adv: true, tip: 'A first page with a map of all pages, how to join them, and a line to check the size.' },
      { k: 'bands', label: 'Keep the woven bands', t: 'bool', def: true, adv: true, on: () => bands, tip: 'Keeps bands that pass over and under each other. Without it there is one line in the middle of each band.' }
    ];
    // The drawing at its finished size: { ops, w, h, k }, (0, 0) in the top left corner
    function lpArt(cap, P, paper, opts) {
      const grow = P.thick === 'grow', full = lpExtent(cap, 1), bare = lpExtent(cap, 0), lw = Math.max(0, (full.w - bare.w)), edge = +P.edge || 0;
      let width = lpWidth(P), orient = opts.orient;
      if (P.unit === 'pages') { const got = lpAcross(+P.wpages, w => Math.max(10, w - 2 * edge) * full.h / full.w + 2 * edge, paper, opts); width = got.w; orient = got.orient; }
      const room = Math.max(10, width - 2 * edge), powers = { grow: 1, half: 0.5, keep: 0 }, power = powers[P.thick] == null ? 1 : powers[P.thick];
      let k = room / full.w; if (!grow) for (let i = 0; i < 6; i++) k = Math.max(0.01, (room - lw * Math.pow(k, power)) / bare.w);
      const thick = Math.pow(k, power), lh = Math.max(0, full.h - bare.h), h = bare.h * k + lh * thick + 2 * edge, w = room + 2 * edge;
      const rec = new VectorRecorder(), x = edge + (room - bare.w * k) / 2 - bare.x0 * k, y = edge + (bare.h * k + lh * thick - bare.h * k) / 2 - bare.y0 * k;
      makeReplay(cap.ops, rec, k, x, y, { lineScale: thick / k, only: P.only === 'all' ? null : op => op.t === 'stroke', ink: P.only === 'black' ? '#000000' : null });
      if (P.trim) { rec.strokeStyle = '#555555'; rec.lineWidth = 0.2; rec.setLineDash([]); rec.strokeRect(0, 0, w, h); }
      return { ops: rec.ops, w, h, k, orient };
    }
    makeTab({
      id: 'prints', name: 'Large prints', order: 23, needs: ['paper'],
      build(host, ctx) {
        const bands = mtWoven(), intro = document.createElement('p'); intro.className = 'text-xs text-amber-100/85';
        intro.textContent = 'A poster, a wall pattern or a stencil in any size, printed on ordinary paper and joined.'; host.appendChild(intro);
        let art = null, plan = null;
        const options = () => { const P = panel.vals; return { overlap: +P.overlap, margin: +P.margin, orient: art && art.orient ? art.orient : P.orient, blank: P.blank, crosses: P.crosses, assembly: P.how, title: I18N.T(ctx.title), size: art ? lpSizeWords(art.w, art.h, P.unit === 'in' || (P.unit === 'pages' && ctx.paper().key === 'letter') ? 'in' : 'cm') : '' }; };
        const make = () => ctx.work(() => {
          const P = panel.vals, cap = ctx.capture({ strapwork: !!(P.bands && bands), tileCount: +P.tiles || 1 }); art = null;
          art = lpArt(cap, P, ctx.paper(), options()); plan = lpPlan(art.ops, art.w, art.h, ctx.paper(), options());
          picture(); words(); files();
        });
        const picture = () => {
          const P = panel.vals; if (!plan || plan.tooMany) { ctx.show(1, 1, () => {}, { back: 'white' }); return; }
          if (P.view !== 'map' && !(P.view === 'how' && plan.one)) {
            const opts = options(), cell = plan.names.flatMap((list, row) => list.map((name, col) => ({ name, row, col }))).filter(one => one.name), mid = cell[0];
            const page = P.view === 'how' ? lpAssembly(art.ops, plan, ctx.paper(), opts) : lpPage(lpParts(art.ops), plan, mid.row, mid.col, opts);
            ctx.show(page.W, page.H, c => lpPaint(c, page.rec), { back: 'white' }); return;
          }
          const stepX = plan.aw - plan.overlap, stepY = plan.ah - plan.overlap, W = plan.cols * stepX + plan.overlap, H = plan.rows * stepY + plan.overlap;
          ctx.show(W, H, (c, k) => {
            makeReplay(art.ops, c, 1, plan.offX, plan.offY);
            const px = (window.devicePixelRatio || 1) / k; c.setLineDash([]);
            for (let row = 0; row < plan.rows; row++) for (let col = 0; col < plan.cols; col++) {
              const x = col * stepX, y = row * stepY, name = plan.names[row][col], size = Math.min(16 * px, plan.aw * 0.3);
              if (!name) { c.fillStyle = 'rgba(120, 120, 120, 0.3)'; c.fillRect(x + plan.overlap / 2, y + plan.overlap / 2, stepX, stepY); }
              if (!plan.one && plan.overlap) { c.fillStyle = 'rgba(192, 48, 48, 0.13)'; if (col) c.fillRect(x, y, plan.overlap, plan.ah); if (row) c.fillRect(x, y, plan.aw, plan.overlap); }
              c.strokeStyle = LP_RED; c.lineWidth = 1.2 * px; c.strokeRect(x, y, plan.aw, plan.ah);
              if (name && !plan.one) { c.font = lpFont(size, 'bold '); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255, 255, 255, 0.85)'; c.fillRect(x + plan.aw / 2 - size, y + plan.ah / 2 - size * 0.7, 2 * size, 1.4 * size); c.fillStyle = '#7c1d1d'; c.fillText(name, x + plan.aw / 2, y + plan.ah / 2); }
            }
          }, { back: 'white' });
        };
        const words = () => {
          if (plan.tooMany) { ctx.setResult({ text: `This would take ${plan.count} pages, and ${LP_MOST} is the most. Make the print smaller, or save it as one large sheet for a print shop.`, kind: 'warn' }); return; }
          const mm = v => I18N.num(+v.toFixed(1)), say = [`Finished size: ${mm(art.w / 10)} × ${mm(art.h / 10)} cm (${mm(art.w / 25.4)} × ${mm(art.h / 25.4)} in)`];
          if (plan.one) say.push('It fits on one page.');
          else {
            say.push(`Pages: ${plan.count} of ${ctx.paper().name} paper. Rows: ${plan.rows}, pages in each row: ${plan.cols}`);
            if (panel.vals.how) say.push('One more page shows how to put them together.');
            if (plan.left.length) say.push(`Pages that would be empty and are left out: ${plan.left.join(', ')}`);
          }
          say.push(`That is ${mm(art.k * 100)}% of the true size of the drawing. Print at 100%, not “fit to page”.`);
          ctx.setResult(say);
        };
        const files = () => {
          const name = ctx.fileName('large-print'), whole = () => { const rec = new VectorRecorder(); makeReplay(art.ops, rec, 1, 0, 0); return { rec, W: art.w, H: art.h }; };
          ctx.saves([
            { label: 'Save PDF', title: 'All pages, for your own printer', off: plan.tooMany, run: () => lpSavePDF(lpPages(art.ops, art.w, art.h, ctx.paper(), options()).pages, ctx.title, name) },
            { label: 'Save one large sheet (PDF)', title: 'The whole print on one page of its full size, for a print shop or a plotter', run: () => lpSavePDF([whole()], ctx.title, ctx.fileName('one-large-sheet')) },
            { label: 'Save SVG', title: 'The whole print in its true size, for drawing programs', run() { const page = whole(); triggerBlobDownload(new Blob([svgDocument(page.rec.ops, page.W, page.H, 1, { title: I18N.T(ctx.title), params: '' })], { type: 'image/svg+xml' }), name + '.svg'); showToast('Saved the print as SVG.'); } }
          ]);
        };
        const panel = lpPanel(ctx, host, 'prints', unit => LP_SETTINGS(unit, bands, lpMore()), keys => { if (plan && keys.every(key => key === 'view')) { picture(); return; } ctx.later(make); });
        ctx.onPaper(() => make());
        make();
      }
    });
