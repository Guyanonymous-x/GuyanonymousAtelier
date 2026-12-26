    /**
     * ============================================================================
     * V11 CRAFT VERSIONS (idea 24, second half): three tabs of the window "Make real things"
     *   Quilt         every closed piece as a patch, equal patches together, templates with their seam allowance at true size
     *   Cross-stitch  the drawing on a grid of stitches, a chart with symbols and a key with counts
     *   Mosaic        a course of tiles along every line, the rest filled on a grid, counts by colour
     * Each has a part that only calculates (cfQuilt, cfStitch, cfMosaic: tested in tools/tests/crafts.js), a preview and a PDF.
     * Pages are drawn in mm on a VectorRecorder. Names that start with cf are for this file only.
     * ============================================================================
     */
    /* ======================== shared: sizes, colours, pages ======================== */
    const cfSize = (def, min, max, tip) => [
      gS('unit', 'Measure in', 'cm', [['cm', 'Centimetres'], ['in', 'Inches']], { tip: 'The unit for the finished size and for the sizes in the lists.' }),
      gR('cm', 'Finished width (cm)', def, min, max, 1, { on: P => P.unit === 'cm', hide: true, tip }),
      gR('inch', 'Finished width (inches)', Math.round(def / 2.5), Math.round(min / 2.5), Math.round(max / 2.5), 1, { on: P => P.unit === 'in', hide: true, tip })
    ];
    const cfWide = P => (P.unit === 'in' ? P.inch * 25.4 : P.cm * 10);
    // A length in words: 12.5 cm, or inches in eighths as on a quilter's ruler
    function cfNum(mm, unit) {
      if (unit !== 'in') return String(+(mm / 10).toFixed(1));
      const n = Math.round(mm / 25.4 * 8), whole = Math.floor(n / 8), part = n % 8, by = part % 4 === 0 ? 4 : part % 2 === 0 ? 2 : 1;
      return part ? `${whole ? whole + ' ' : ''}${part / by}/${8 / by}` : String(whole);
    }
    const cfLen = (mm, unit) => `${cfNum(mm, unit)} ${unit === 'in' ? 'in' : 'cm'}`, cfBoth = (w, h, unit) => `${cfNum(w, unit)} × ${cfNum(h, unit)} ${unit === 'in' ? 'in' : 'cm'}`;
    const cfDark = col => { const c = parseColour(col); return 0.3 * c.r + 0.59 * c.g + 0.11 * c.b < 128; };
    const cfTrace = (c, loops) => { c.beginPath(); loops.forEach(pts => { pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); }); };
    const cfMove = (pts, co, si, dx, dy) => pts.map(p => [p[0] * co - p[1] * si + dx, p[0] * si + p[1] * co + dy]);

    // Brings a list of colours [{ col, n }] down to at most most: the two that are most alike, and least used, become one, again and again.
    // Gives { list: [{ col, n }] with the most used first, of: Map from each colour to its place in the list }
    function cfColours(all, most) {
      const near = new Map(); let bits = 0;
      for (;; bits++) {             // very many shades: first to a coarser scale
        near.clear(); all.forEach(({ col, n }) => { const c = parseColour(col), key = [c.r, c.g, c.b].map(v => Math.round(v) >> bits).join(); const e = near.get(key); if (e) { e.r += c.r * n; e.g += c.g * n; e.b += c.b * n; e.n += n; e.from.push(col); } else near.set(key, { r: c.r * n, g: c.g * n, b: c.b * n, n, from: [col] }); });
        if (near.size <= 160 || bits > 6) break;
      }
      let list = [...near.values()];
      const apart = (p, q) => { const dr = p.r / p.n - q.r / q.n, dg = p.g / p.n - q.g / q.n, db = p.b / p.n - q.b / q.n; return 0.3 * dr * dr + 0.59 * dg * dg + 0.25 * db * db; };
      while (list.length > 1) {
        let best = null, cost = Infinity, alike = Infinity;
        for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) { const far = apart(list[i], list[j]), c = far * Math.min(list[i].n, list[j].n); if (far < 12 || c < cost) { if (far < 12) { alike = far; best = [i, j]; i = list.length; break; } cost = c; best = [i, j]; } }
        if (list.length <= most && alike === Infinity) break;
        const [i, j] = best, p = list[i], q = list[j]; q.r += p.r; q.g += p.g; q.b += p.b; q.n += p.n; q.from.push(...p.from); list.splice(i, 1);
      }
      list = list.map(e => ({ col: mkHex({ r: e.r / e.n, g: e.g / e.n, b: e.b / e.n }), n: e.n, from: e.from })).sort((p, q) => q.n - p.n || (p.col < q.col ? -1 : 1));
      const of = new Map(); list.forEach((e, i) => e.from.forEach(col => of.set(col, i)));
      return { list: list.map(e => ({ col: e.col, n: e.n })), of };
    }

    /* ---------------- pages for the PDF, everything in mm ---------------- */
    const CF_INK = '#241f1c', CF_EDGE = 10;       // CF_EDGE: the margin a home printer needs
    function cfPage(paper, wide) {
      const w = wide ? paper.h : paper.w, h = wide ? paper.w : paper.h, ppm = state.pxPerMM, rec = new VectorRecorder(); rec.scale(ppm, ppm); rec.lineJoin = 'round';
      return { rec, w, h, wPx: w * ppm, hPx: h * ppm };
    }
    function cfText(c, str, x, y, size, opts) {
      const o = opts || {}; c.fillStyle = o.col || CF_INK; c.font = (o.bold ? 'bold ' : '') + `${size}px Arial, Helvetica, sans-serif`; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic'; c.fillText(str, x, y);
    }
    // Wrapped text; gives back the height below it
    function cfPara(c, str, x, y, w, size, opts) { wrapText(str, w * 0.97, size).forEach(ln => { cfText(c, ln, x, y, size, opts); y += size * 1.35; }); return y; }
    // Under every page: what it belongs to and its number. check: a line to measure whether the printer kept the size
    function cfFoot(pages, title, unit, check) {
      pages.forEach((pg, i) => {
        const c = pg.rec, y = pg.h - 6; c.globalAlpha = 1; c.setLineDash([]);
        cfText(c, title, CF_EDGE, y, 2.6, { col: '#5b5048' }); cfText(c, `Page ${i + 1} of ${pages.length}`, pg.w - CF_EDGE, y, 2.6, { align: 'right', col: '#5b5048' });
        if (!check || !pg.true) return;
        const long = unit === 'in' ? 50.8 : 50, x = (pg.w - long) / 2; c.strokeStyle = CF_INK; c.lineWidth = 0.25; c.beginPath(); c.moveTo(x, y - 1); c.lineTo(x + long, y - 1); [0, long / 2, long].forEach(v => { c.moveTo(x + v, y - 2.6); c.lineTo(x + v, y + 0.4); }); c.stroke();
        cfText(c, unit === 'in' ? 'This line must measure 2 inches.' : 'This line must measure 5 cm.', x + long / 2, y + 3.4, 2.4, { align: 'center' });
      });
      return pages;
    }
    // A table that runs on over new pages. cols: [{ name, w, align }], rows: lists of texts or functions (c, x, y) that draw
    function cfTable(pages, paper, y, cols, rows, high) {
      const size = 3, head = () => { const c = pages[pages.length - 1].rec; let x = CF_EDGE; cols.forEach(col => { cfText(c, col.name, col.align === 'right' ? x + col.w - 3 : x, y, 2.7, { bold: true, align: col.align }); x += col.w; }); c.strokeStyle = CF_INK; c.lineWidth = 0.25; c.beginPath(); c.moveTo(CF_EDGE, y + 1.5); c.lineTo(x, y + 1.5); c.stroke(); y += high; };
      head();
      rows.forEach(row => {
        if (y > paper.h - 20) { pages.push(cfPage(paper)); y = 18; head(); }
        const c = pages[pages.length - 1].rec; let x = CF_EDGE;
        row.forEach((cell, i) => { if (typeof cell === 'function') cell(c, x, y - high * 0.3); else if (cell !== '') cfText(c, String(cell), cols[i].align === 'right' ? x + cols[i].w - 3 : x, y, size, { align: cols[i].align, bold: i === 0 }); x += cols[i].w; });
        y += high;
      });
      return y;
    }
    const cfSwatch = col => (c, x, y) => { c.beginPath(); c.rect(x, y - 1.8, 8, 3.6); if (col) { c.fillStyle = col; c.fill(); } c.strokeStyle = CF_INK; c.lineWidth = 0.2; c.stroke(); if (!col) { c.beginPath(); c.moveTo(x, y + 1.8); c.lineTo(x + 8, y - 1.8); c.stroke(); } };

    /**
     * Something larger than the paper, at true size on several sheets that overlap by 10 mm.
     * cfSheets(paper, w, h, boxes) -> { wide, aw, ah, cols, rows, list: [{ col, row, x, y, name }] }, without the sheets on which nothing lies
     * cfPoster(paper, plan, draw, label) -> pages; draw(c, x0, y0, x1, y1) draws in mm from the top left corner what lies in that window
     */
    const CF_OVER = 10;
    function cfSheets(paper, w, h, boxes) {
      const plan = wide => { const aw = (wide ? paper.h : paper.w) - 2 * CF_EDGE, ah = (wide ? paper.w : paper.h) - 2 * CF_EDGE - 8, need = (long, one) => (long <= one ? 1 : Math.ceil((long - CF_OVER) / (one - CF_OVER) - 1e-9)); return { wide, aw, ah, cols: need(w, aw), rows: need(h, ah) }; };
      const up = plan(false), flat = plan(true), best = flat.cols * flat.rows < up.cols * up.rows ? flat : up; best.list = [];
      for (let row = 0; row < best.rows; row++) for (let col = 0; col < best.cols; col++) {
        const x = col * (best.aw - CF_OVER), y = row * (best.ah - CF_OVER); if (boxes && !boxes.some(b => b.x1 > x && b.x0 < x + best.aw && b.y1 > y && b.y0 < y + best.ah)) continue;
        let name = ''; for (let k = col + 1; k > 0; k = Math.floor((k - 1) / 26)) name = String.fromCharCode(65 + (k - 1) % 26) + name;
        best.list.push({ col, row, x, y, name: name + (row + 1) });
      }
      return best;
    }
    function cfPoster(paper, plan, draw, label) {
      return plan.list.map(one => {
        const pg = cfPage(paper, plan.wide), c = pg.rec, { aw, ah } = plan, E = CF_EDGE; pg.true = true;
        c.save(); c.beginPath(); c.rect(E, E, aw, ah); c.clip(); c.translate(E - one.x, E - one.y); draw(c, one.x, one.y, one.x + aw, one.y + ah); c.restore();
        // corners of the sheet, and where the next one is laid on
        c.globalAlpha = 1; c.setLineDash([]); c.strokeStyle = CF_INK; c.lineWidth = 0.2; c.beginPath();
        [[E, E, 1, 1], [E + aw, E, -1, 1], [E, E + ah, 1, -1], [E + aw, E + ah, -1, -1]].forEach(([x, y, u, v]) => { c.moveTo(x + 5 * u, y); c.lineTo(x, y); c.lineTo(x, y + 5 * v); }); c.stroke();
        c.strokeStyle = '#8a7a66'; c.setLineDash([2, 2]); c.beginPath();
        if (one.col > 0) { c.moveTo(E + CF_OVER, E); c.lineTo(E + CF_OVER, E + ah); } if (one.col < plan.cols - 1) { c.moveTo(E + aw - CF_OVER, E); c.lineTo(E + aw - CF_OVER, E + ah); }
        if (one.row > 0) { c.moveTo(E, E + CF_OVER); c.lineTo(E + aw, E + CF_OVER); } if (one.row < plan.rows - 1) { c.moveTo(E, E + ah - CF_OVER); c.lineTo(E + aw, E + ah - CF_OVER); }
        c.stroke(); c.setLineDash([]);
        // small crosses in the middle of the overlaps: they must fall on each other
        c.strokeStyle = CF_INK; c.beginPath(); const mark = (x, y) => { c.moveTo(x - 2, y); c.lineTo(x + 2, y); c.moveTo(x, y - 2); c.lineTo(x, y + 2); }, half = CF_OVER / 2;
        [0.2, 0.8].forEach(part => { if (one.col > 0) mark(E + half, E + ah * part); if (one.col < plan.cols - 1) mark(E + aw - half, E + ah * part); if (one.row > 0) mark(E + aw * part, E + half); if (one.row < plan.rows - 1) mark(E + aw * part, E + ah - half); }); c.stroke();
        cfText(c, plan.list.length > 1 ? `${label}, sheet ${one.name}` : label, E, E + ah + 3.6, 2.8, { bold: true });
        return pg;
      });
    }
    // A small map of the sheets, w mm wide
    function cfMap(c, plan, x, y, w, high) {
      const k = Math.min(w / (plan.cols * plan.aw), high / (plan.rows * plan.ah)), bw = plan.aw * k, bh = plan.ah * k;
      plan.list.forEach(one => { c.strokeStyle = CF_INK; c.lineWidth = 0.2; c.beginPath(); c.rect(x + one.col * bw, y + one.row * bh, bw, bh); c.stroke(); cfText(c, one.name, x + (one.col + 0.5) * bw, y + (one.row + 0.5) * bh, Math.min(3.2, bh * 0.4), { align: 'center', base: 'middle' }); });
      return plan.rows * bh;
    }
    async function cfSavePDF(pages, ctx, what) { const n = await savePagesPDF(pages, { title: I18N.T(ctx.title) }, ctx.fileName(what) + '.pdf'); showToast(`Saved a PDF of ${n} pages.`); }
    function cfSaveSVG(w, h, draw, ctx, what) {
      const k = 10, rec = new VectorRecorder(), n = v => (+v.toFixed(3)).toString(); rec.scale(k, k); rec.lineJoin = 'round'; draw(rec);
      const text = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${n(w)}mm" height="${n(h)}mm" viewBox="0 0 ${n(w * k)} ${n(h * k)}">\n<title>${escapeXML(I18N.T(ctx.title))}</title>\n${opsToSVGBody(rec.ops, 'c')}</svg>\n`;
      triggerBlobDownload(new Blob([text], { type: 'image/svg+xml' }), ctx.fileName(what) + '.svg'); showToast('Saved the SVG at true size.');
    }
    const cfIntro = (host, text) => { const p = document.createElement('p'); p.className = 'text-xs text-amber-100/85'; p.textContent = text; host.appendChild(p); };
    const cfWarn = text => ({ text, kind: 'warn' }), CF_MANY = 'This drawing has too many lines to be taken apart. Larger tiles or fewer repeats in its settings help.', CF_NONE = 'No closed piece was found in this drawing: its lines do not shut in any area.';

    /* ======================== 1. Quilt ======================== */
    const CF_TINTS = ['#e9c46a', '#8ab6d6', '#e5989b', '#a3c9a8', '#c8b6e2', '#f4a261', '#9ad1c9', '#d4a373', '#b7c4cf', '#f2d0a9'];
    const CF_QUILT = [
      ...cfSize(100, 20, 300, 'How wide the finished quilt or block is, without a border or binding.'),
      gS('seam', 'Seam allowance', '6.35', [['6.35', '1/4 inch (6.35 mm)'], ['6', '6 mm'], ['7', '7 mm'], ['10', '10 mm'], ['12.7', '1/2 inch (12.7 mm)'], ['0', 'None: finished size only']], { tip: 'The cloth outside the sewing line. The solid line on a template is for cutting, the dashed line for sewing.' }),
      gS('edge', 'Outer edge', 'own', [['own', 'As in the drawing'], ['block', 'Filled up to a rectangle']], { tip: 'A round drawing can be filled up with corner patches, so that the finished piece is a rectangle.' }),
      gS('tint', 'Colours', 'own', [['own', 'From the drawing'], ['group', 'Another colour for each patch letter']], { tip: 'With the colours of the drawing, patches of another colour get a letter of their own. By letter, only the shape counts.' }),
      gR('thin', 'Warn about patches narrower than (mm)', 12, 4, 40, 1, { adv: true, tip: 'Finished width at the widest place of the patch. Narrow patches are hard to sew, because the seam allowances fill them.' }),
      gR('sharp', 'Warn about points sharper than (°)', 30, 10, 60, 1, { adv: true, tip: 'Sharp points are hard to sew exactly.' }),
      gB('letters', 'Letters on the picture', true, { adv: true, tip: 'Writes the letter of its template on each patch.' })
    ];
    // A shape turned so that its box is as small as possible, lying on its long side: { co, si, w, h, x0, y0 }
    function cfUpright(pts) {
      let best = null; const step = Math.max(1, Math.floor(pts.length / 60));
      for (let i = 0; i < pts.length; i += step) {
        const q = pts[(i + 1) % pts.length], p = pts[i], len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < 1e-6) continue;
        const co = (q[0] - p[0]) / len, si = -(q[1] - p[1]) / len, b = mkBox([cfMove(pts, co, si, 0, 0)]); if (!best || b.w * b.h < best.w * best.h - 1e-6) best = { co, si, w: b.w, h: b.h, x0: b.x0, y0: b.y0 };
      }
      if (best.h > best.w) { const { co, si } = best, b = mkBox([cfMove(pts, -si, co, 0, 0)]); best = { co: -si, si: co, w: b.w, h: b.h, x0: b.x0, y0: b.y0 }; }
      return best;
    }
    // Curves are followed very closely, because the patches are so much larger than the drawing
    const CF_FINE = { tol: 0.01 };
    const cfQuiltFrame = (P, cap) => (P.edge === 'block' ? true : cap.clip ? cap.clip.pts : undefined);
    /**
     * cfQuilt(faces, P) -> null when there are too many different pieces, or
     * { k, w, h, box, faces, groups, patches, colours, area, warn: { thin, sharp, holes, curved, inset } }
     *   k        true mm for a mm of the drawing       patches  how many there are in all
     *   groups   as from makeGroups, and: pts and holes at true size (the finished patch), cut (loops with the seam allowance), lie (cfUpright
     *            of the cut shape), pairs (how many of its patches are mirror images), flags ['thin', 'sharp', 'hole'], curved, inset
     *   colours  [{ col, n, area }], area in mm² of cloth, seam allowance included
     */
    function cfQuilt(faces, P) {
      const box = mkBox(faces.map(f => f.pts)), k = cfWide(P) / box.w, seam = +P.seam, own = P.tint === 'own', groups = makeGroups(faces, { byColour: own, tol: Math.max(0.05, Math.min(0.12, 0.8 / k)) });
      if (groups.tooMany) return null;
      const warn = { thin: 0, sharp: 0, holes: 0, curved: 0, inset: 0 }, colours = new Map();
      groups.forEach((g, i) => {
        const f = faces[g.faces[0]], real = list => list.map(p => [p[0] * k, p[1] * k]); g.pts = real(f.pts); g.holes = f.holes.map(real); g.centre = [f.centre[0] * k, f.centre[1] * k]; g.wide = 2 * f.inR * k;
        g.cut = seam ? makeOffset(g.pts, -seam, { holes: g.holes }) : [g.pts, ...g.holes]; g.lie = cfUpright(g.cut[0]); g.fin = cfUpright(g.pts); g.pairs = g.mirrored.filter(Boolean).length;
        g.show = own ? g.col : CF_TINTS[i % CF_TINTS.length]; g.flags = [];
        if (g.wide < P.thin) { g.flags.push('thin'); warn.thin += g.count; } if (g.minAngle < P.sharp - 0.05) { g.flags.push('sharp'); warn.sharp += g.count; } if (g.holes.length) { g.flags.push('hole'); warn.holes += g.count; }
        g.inset = g.pts.some((p, j, all) => { const q = all[(j + 1) % all.length], r = all[(j + 2) % all.length]; return mkTurn(Math.atan2(q[1] - p[1], q[0] - p[0]), Math.atan2(r[1] - q[1], r[0] - q[0])) < (g.curved ? -25 : -12) * DEG; });
        if (g.curved) warn.curved += g.count; if (g.inset) warn.inset += g.count;
        const area = g.count * g.cut.reduce((sum, pts) => sum + (pts.hole ? -1 : 1) * Math.abs(mkArea(pts)), 0) - (seam ? 0 : g.count * 2 * g.holes.reduce((sum, pts) => sum + Math.abs(mkArea(pts)), 0)), c = colours.get(g.show || '') || { col: g.show || null, n: 0, area: 0 };
        c.n += g.count; c.area += area; colours.set(g.show || '', c);
      });
      return { k, w: box.w * k, h: box.h * k, box, faces, groups, patches: faces.length, colours: [...colours.values()].sort((p, q) => q.area - p.area), warn };
    }
    // Cloth 110 cm wide, with a third more for what falls away, rounded up to 10 cm or a quarter of a yard
    const cfCloth = (area, unit) => (unit === 'in' ? `${Math.max(0.25, Math.ceil(area * 1.33 / 1100 / 914.4 * 4) / 4)} yd` : `${Math.max(0.1, Math.ceil(area * 1.33 / 1100 / 100) / 10).toFixed(1)} m`);
    // The templates on sheets: { pages: [[{ g, x, y }]], large: [groups that need more than one sheet] }. x, y: the corner of the template's own box
    function cfPack(groups, W, H) {
      const pages = [], large = [], gap = 5, note = 5, list = [...groups].sort((p, q) => q.lie.h - p.lie.h || q.lie.w - p.lie.w); let shelf = null;
      list.forEach(g => {
        const w = Math.max(g.lie.w, 16), h = g.lie.h + note; if (w > W || h > H) { large.push(g); return; }
        if (shelf && shelf.x + w <= W && h <= shelf.h) { pages[pages.length - 1].push({ g, x: shelf.x, y: shelf.y }); shelf.x += w + gap; return; }
        const y = shelf ? shelf.y + shelf.h + gap : 0; if (!pages.length || y + h > H) { pages.push([]); shelf = { x: 0, y: 0, h }; } else shelf = { x: 0, y, h };
        pages[pages.length - 1].push({ g, x: 0, y: shelf.y }); shelf.x = w + gap;
      });
      return { pages, large };
    }
    // One template with its box at 0,0
    function cfTemplate(c, g, seam, bare) {
      const { co, si, x0, y0 } = g.lie, put = pts => cfMove(pts, co, si, -x0, -y0), mid = put([g.centre])[0];
      c.strokeStyle = CF_INK; c.lineWidth = 0.35; c.setLineDash([]); cfTrace(c, g.cut.map(put)); c.stroke(); if (bare) return;
      if (seam) { c.lineWidth = 0.25; c.setLineDash([2, 1.5]); cfTrace(c, [g.pts, ...g.holes].map(put)); c.stroke(); c.setLineDash([]); }
      const size = Math.min(8, g.wide * 0.42); if (size > 1.6) cfText(c, g.name, mid[0], mid[1], size, { align: 'center', base: 'middle', bold: true });
    }
    const cfCount = g => (g.pairs ? `${g.name}: cut ${g.count}, ${g.pairs} of them mirrored` : `${g.name}: cut ${g.count}`);
    function cfQuiltPicture(c, Q, letters, red) {
      const at = pts => pts.map(p => [(p[0] - Q.box.x0) * Q.k, (p[1] - Q.box.y0) * Q.k]), thick = Q.w / 420, bad = [];
      Q.groups.forEach(g => g.faces.forEach(i => { const f = Q.faces[i]; cfTrace(c, [f.pts, ...f.holes].map(at)); c.fillStyle = g.show || '#fbf6ea'; c.fill(red ? 'evenodd' : undefined); c.strokeStyle = '#3a2f28'; c.lineWidth = thick; c.stroke(); if (g.flags.length) bad.push(f); }));
      if (red) bad.forEach(f => { cfTrace(c, [f.pts, ...f.holes].map(at)); c.fillStyle = 'rgba(214, 30, 30, 0.45)'; c.fill('evenodd'); c.strokeStyle = '#d61e1e'; c.lineWidth = 2 * thick; c.stroke(); });
      if (letters) Q.groups.forEach(g => g.faces.forEach(i => { const f = Q.faces[i], p = at([f.centre])[0], size = Math.min(f.inR * Q.k * 0.95 / Math.max(1, g.name.length * 0.65), Q.w / 28); if (size > Q.w / 160) cfText(c, g.name, p[0], p[1], size, { align: 'center', base: 'middle', col: g.show && cfDark(g.show) ? '#ffffff' : CF_INK }); }));
    }
    function cfQuiltWords(Q, P, sheets) {
      const say = [], u = P.unit, W = Q.warn;
      say.push(`Finished size: ${cfBoth(Q.w, Q.h, u)}`, `Patches: ${Q.patches}. Different templates: ${Q.groups.length}.`);
      if (Q.groups.length > 1 && Q.groups.length > Q.patches * 0.5) say.push(cfWarn('Most patches have a shape of their own. A more regular drawing is much easier to sew.'));
      if (W.holes) say.push(cfWarn(`Patches with another patch inside them: ${W.holes}. They cannot be pieced as they are: divide them, or sew the inner patch on top.`));
      if (W.thin) say.push(cfWarn(`Patches narrower than ${P.thin} mm: ${W.thin}. Make the quilt larger, or choose a simpler drawing.`));
      if (W.sharp) say.push(cfWarn(`Patches with a point sharper than ${P.sharp}°: ${W.sharp}.`));
      if (W.thin || W.sharp || W.holes) say.push('These patches are red in the picture.');
      if (W.curved) say.push(`Patches with a curved edge: ${W.curved}. Curved seams need pins and small cuts in the seam allowance.`);
      if (W.inset) say.push(`Patches with a corner that points inwards: ${W.inset}. They need set-in seams.`);
      if (!+P.seam) say.push(cfWarn('The templates have no seam allowance: add it when you cut the cloth.'));
      say.push(`The PDF has about ${sheets} sheets: the layout with the cutting list, then the templates at true size.`);
      return say;
    }
    function cfQuiltPages(Q, P, paper, title) {
      const u = P.unit, seam = +P.seam, pages = [cfPage(paper)], c = pages[0].rec, W = paper.w - 2 * CF_EDGE;
      cfText(c, 'Quilt: layout and cutting list', CF_EDGE, 16, 5.5, { bold: true }); let y = cfPara(c, title, CF_EDGE, 22, W, 3.4);
      y = cfPara(c, `Finished size: ${cfBoth(Q.w, Q.h, u)}`, CF_EDGE, y, W, 3.2); y = cfPara(c, seam ? (seam === 6.35 ? 'Seam allowance: 1/4 inch (6.35 mm), on the templates' : seam === 12.7 ? 'Seam allowance: 1/2 inch (12.7 mm), on the templates' : `Seam allowance: ${seam} mm, on the templates`) : 'The templates have no seam allowance: add it when you cut the cloth.', CF_EDGE, y, W, 3.2);
      const room = paper.h * 0.46, k = Math.min(W / Q.w, room / Q.h); c.save(); c.translate((paper.w - Q.w * k) / 2, y); c.scale(k, k); cfQuiltPicture(c, Q, P.letters, false); c.restore(); y += Q.h * k + 8;
      // cloth for each colour
      y = cfTable(pages, paper, y, [{ name: 'Colour', w: 18 }, { name: 'Patches', w: 24, align: 'right' }, { name: '', w: 6 }, { name: 'Cloth 110 cm (44 in) wide, about', w: 80 }], Q.colours.map(e => [cfSwatch(e.col), String(e.n), '', cfCloth(e.area, u)]), 5.4) + 5;
      if (y > paper.h - 45) { pages.push(cfPage(paper)); y = 18; }
      const flag = g => [g.flags.includes('hole') ? 'patch inside' : '', g.flags.includes('thin') ? 'very narrow' : '', g.flags.includes('sharp') ? 'sharp point' : '', g.curved ? 'curved edge' : '', g.inset ? 'set-in corner' : ''].filter(Boolean).map(word => I18N.T(word)).join(', ');
      y = cfTable(pages, paper, y, [{ name: 'Patch letter', w: 20 }, { name: 'Colour', w: 18 }, { name: 'To cut', w: 16, align: 'right' }, { name: 'Of these mirrored', w: 34, align: 'right' }, { name: '', w: 6 }, { name: 'Finished size', w: 42 }, { name: 'Take care', w: 52 }], Q.groups.map(g => [g.name, cfSwatch(g.show), String(g.count), g.pairs ? String(g.pairs) : '', '', cfBoth(g.fin.w, g.fin.h, u), flag(g)]), 5.4) + 2;
      const last = pages[pages.length - 1].rec; if (y < paper.h - 24) cfPara(last, 'Mirrored patches: turn the template over before you draw round it on the back of the cloth.', CF_EDGE, y, W, 2.8);
      const H = paper.h - 2 * CF_EDGE - 12, pack = cfPack(Q.groups, W, H);
      pack.pages.forEach(list => { const pg = cfPage(paper), t = pg.rec; pg.true = true; list.forEach(({ g, x, y: top }) => { t.save(); t.translate(CF_EDGE + x, CF_EDGE + top); cfTemplate(t, g, seam); cfText(t, cfCount(g), 0, g.lie.h + 3.6, 2.8, { bold: true }); t.restore(); }); pages.push(pg); });
      pack.large.forEach(g => { const plan = cfSheets(paper, g.lie.w, g.lie.h, cfRim(g)); pages.push(...cfPoster(paper, plan, t => cfTemplate(t, g, seam), cfCount(g))); });
      return cfFoot(pages, title, u, true);
    }
    // Small boxes along the edge of a large template: a sheet with none of them would be empty
    function cfRim(g) { const { co, si, x0, y0 } = g.lie; return g.cut.flatMap(loop => { const pts = cfMove(loop, co, si, -x0, -y0); return pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 10) || 1; return Array.from({ length: n + 1 }, (_, j) => { const x = p[0] + (q[0] - p[0]) * j / n, y = p[1] + (q[1] - p[1]) * j / n; return { x0: x - 1, y0: y - 1, x1: x + 1, y1: y + 1 }; }); }); }); }

    makeTab({
      id: 'quilt', name: 'Quilt', order: 24.2, needs: ['paper'],
      build(host, ctx) {
        cfIntro(host, 'Every closed piece of the drawing becomes a patch. Equal patches share one template, which you print at true size and cut out.');
        let Q = null;
        const saves = () => ctx.saves([
          { label: 'Save PDF', title: 'The layout, the cutting list and all templates at true size', off: !Q, run: () => cfSavePDF(cfQuiltPages(Q, P, ctx.paper(), ctx.title), ctx, 'quilt') },
          { label: 'Save templates as SVG', title: 'Only the cutting lines, at true size, for a cutting machine', off: !Q, run() { const W = 300, pack = cfPack(Q.groups, W, 1e6), all = pack.pages[0] || []; let low = all.reduce((most, o) => Math.max(most, o.y + o.g.lie.h), 0), wide = W; pack.large.forEach(g => { low += low ? 6 : 0; all.push({ g, x: 0, y: low }); low += g.lie.h; wide = Math.max(wide, g.lie.w); }); cfSaveSVG(wide + 4, low + 4, c => all.forEach(({ g, x, y }) => { c.save(); c.translate(x + 2, y + 2); cfTemplate(c, g, +P.seam, true); c.restore(); }), ctx, 'quilt-templates'); } }
        ]);
        const words = () => { const paper = ctx.paper(), pack = cfPack(Q.groups, paper.w - 2 * CF_EDGE, paper.h - 2 * CF_EDGE - 12), n = 1 + Math.ceil(Math.max(0, Q.groups.length + Q.colours.length - 14) / 42) + pack.pages.length + pack.large.reduce((sum, g) => sum + cfSheets(paper, g.lie.w, g.lie.h, cfRim(g)).list.length, 0); ctx.setResult(cfQuiltWords(Q, P, n)); };
        const none = why => { Q = null; ctx.show(1, 1, () => {}); ctx.setResult(cfWarn(why)); saves(); };
        const make = () => ctx.work(() => {
          const cap = ctx.capture(CF_FINE), faces = ctx.faces({ capture: CF_FINE, snap: 0.02, frame: cfQuiltFrame(P, cap) });
          if (faces.tooMany) { none(CF_MANY); return; } if (!faces.length) { none(CF_NONE); return; }
          Q = cfQuilt(faces, P); if (!Q) { none('The pieces of this drawing are almost all different. That is too much for a cutting list.'); return; }
          ctx.show(Q.w, Q.h, c => cfQuiltPicture(c, Q, P.letters, true)); words(); saves();
        });
        const P = ctx.panel(CF_QUILT, () => ctx.later(make), host);
        ctx.onPaper(() => { if (Q) words(); });
        make();
      }
    });

    /* ======================== 2. Cross-stitch ======================== */
    const CF_CLOTH = { white: '#ffffff', cream: '#f6ecd6', black: '#1d1b1a' };
    const CF_STITCH = [
      gR('n', 'Stitches across', 91, 30, 200, 1, { tip: 'How many stitches the design is wide. More stitches show finer lines and take longer. An odd number gives a middle stitch.' }),
      gS('what', 'What is stitched', 'all', [['all', 'Lines and colours'], ['lines', 'Lines only'], ['fills', 'Colours only']], { tip: 'Lines only gives a design in outline. Colours only leaves the lines between the coloured shapes out.' }),
      gR('most', 'Colours at most', 8, 1, 20, 1, { tip: 'Colours that are much alike are put together until this number is reached.' }),
      gS('count', 'Fabric', '14', [['11', '11 stitches to the inch'], ['14', '14 stitches to the inch'], ['16', '16 stitches to the inch'], ['18', '18 stitches to the inch'], ['22', '22 stitches to the inch']], { tip: 'How fine the cloth is. The key also gives the finished size on other cloth.' }),
      gS('look', 'Look of the chart', 'both', [['both', 'Colours and symbols'], ['sym', 'Symbols only']], { tip: 'Symbols only prints well in black and white.' }),
      gS('ground', 'Background', 'cloth', [['cloth', 'Not stitched'], ['stitch', 'Stitched too']], { adv: true, tip: 'Where the drawing has no line and no colour, the cloth can show, or be stitched in a light colour.' }),
      gS('cloth', 'Colour of the cloth', 'white', [['white', 'White'], ['cream', 'Cream'], ['black', 'Black']], { adv: true, tip: 'Only for the preview and the small picture.' }),
      gB('clean', 'Take out single stitches', true, { adv: true, tip: 'A stitch with no neighbour of its own colour is given the colour that is most common round it.' }),
      gR('cell', 'Size of a square on the paper (mm, 0 = automatic)', 0, 0, 6, 0.25, { adv: true, tip: 'Automatic keeps the chart on one sheet where the squares stay readable. Larger squares need more sheets.' }),
      gR('strands', 'Strands in the needle', 2, 1, 6, 1, { adv: true, tip: 'For the estimate of the thread: how many of the six strands of embroidery cotton you use.' })
    ];
    /**
     * cfStitch(cap, P) -> { cols, rows, cells, colours: [{ col, n }], cell, x0, y0, count, single, crowded }
     *   cells    colour number for each stitch, row after row, or -1 where the cloth stays empty
     *   cell, x0, y0   mm of the drawing: size of a stitch, and the top left corner of the chart
     *   single   stitches without a neighbour of their own colour (left when clean is off)
     *   crowded  the share of the line stitches (0 to 1) in which lines lie closer together than a stitch
     */
    function cfStitch(cap, P) {
      const box = cap.clip && cap.clip.pts ? mkBox([cap.clip.pts]) : cap.box, cols = P.n, cell = Math.max(box.w, 1e-6) / (cols - 1), rows = Math.max(1, Math.min(400, Math.round(box.h / cell) + 1)), x0 = (box.x0 + box.x1 - cols * cell) / 2, y0 = (box.y0 + box.y1 - rows * cell) / 2, size = cols * rows;
      const raw = new Array(size).fill(null), run = new Map(), total = new Float64Array(size), many = new Map(), add = (x, y, col, len) => { if (x < 0 || y < 0 || x >= cols || y >= rows) return; const i = y * cols + x; total[i] += len; if (!run.has(i)) run.set(i, new Map()); const m = run.get(i); m.set(col, (m.get(col) || 0) + len); };
      if (P.what !== 'lines' && cap.fills.length) { const paint = mkPaint(cap.fills); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) raw[y * cols + x] = paint([x0 + (x + 0.5) * cell, y0 + (y + 0.5) * cell], cell * 0.4); }
      let lines = 0, dense = 0;
      if (P.what !== 'fills') {
        const seen = new Set(), cuts = [];
        cap.lines.forEach(l => {
          if (l.a < 0.3) return;
          const n = l.pts.length;
          for (let s = 0; s < (l.closed ? n : n - 1); s++) {
            const p = l.pts[s], q = l.pts[(s + 1) % n], ax = (p[0] - x0) / cell, ay = (p[1] - y0) / cell, bx = (q[0] - x0) / cell, by = (q[1] - y0) / cell, len = Math.hypot(bx - ax, by - ay); if (len < 1e-9) continue;
            const key = [ax, ay, bx, by].map(v => Math.round(v * 200)), id = key[0] < key[2] || (key[0] === key[2] && key[1] < key[3]) ? key.join() : [key[2], key[3], key[0], key[1]].join(); if (seen.has(id)) continue; seen.add(id);      // the same line twice counts once
            cuts.length = 0; cuts.push(0, 1);
            for (let v = Math.ceil(Math.min(ax, bx)); v < Math.max(ax, bx); v++) cuts.push((v - ax) / (bx - ax)); for (let v = Math.ceil(Math.min(ay, by)); v < Math.max(ay, by); v++) cuts.push((v - ay) / (by - ay));
            cuts.sort((u, v) => u - v);
            for (let i = 1; i < cuts.length; i++) {
              const part = (cuts[i] - cuts[i - 1]) * len; if (part < 1e-9) continue;
              const mid = (cuts[i] + cuts[i - 1]) / 2, mx = ax + (bx - ax) * mid, my = ay + (by - ay) * mid, fx = Math.abs(mx - Math.round(mx)) < 1e-6, fy = Math.abs(my - Math.round(my)) < 1e-6;
              // exactly on the border between two squares: both get it, so that a symmetrical drawing stays symmetrical
              (fx ? [Math.round(mx) - 1, Math.round(mx)] : [Math.floor(mx)]).forEach(x => (fy ? [Math.round(my) - 1, Math.round(my)] : [Math.floor(my)]).forEach(y => add(x, y, l.col, part)));
            }
          }
        });
        run.forEach((m, i) => { if (total[i] < 0.5 - 1e-6) return; let best = null; m.forEach((len, col) => { if (!best || len > best[1] + 1e-9 || (len > best[1] - 1e-9 && col < best[0])) best = [col, len]; }); raw[i] = best[0]; lines++; if (total[i] > 2.3) dense++; });
      }
      if (P.ground === 'stitch') for (let i = 0; i < size; i++) if (raw[i] === null) raw[i] = '#f6ecd6';
      raw.forEach(col => { if (col !== null) many.set(col, (many.get(col) || 0) + 1); });
      const { of } = cfColours([...many].map(([col, n]) => ({ col, n })), P.most), first = cfColours([...many].map(([col, n]) => ({ col, n })), P.most).list; let cells = Int16Array.from(raw, col => (col === null ? -1 : of.get(col)));
      const alone = list => { const out = []; for (let i = 0; i < size; i++) { if (list[i] < 0) continue; const x = i % cols, y = (i - x) / cols, round = new Map(); let mate = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if ((!dx && !dy) || x + dx < 0 || y + dy < 0 || x + dx >= cols || y + dy >= rows) continue; const v = list[i + dy * cols + dx]; if (v === list[i]) mate = true; round.set(v, (round.get(v) || 0) + 1); } if (!mate) out.push([i, [...round].sort((p, q) => q[1] - p[1] || q[0] - p[0])[0][0]]); } return out; };
      if (P.clean) { const next = cells.slice(); alone(cells).forEach(([i, v]) => { next[i] = v; }); cells = next; }
      // numbers by how often a colour is used in the end
      const n = first.map(() => 0); cells.forEach(v => { if (v >= 0) n[v]++; });
      const order = first.map((e, i) => i).filter(i => n[i] > 0).sort((p, q) => n[q] - n[p] || p - q), place = new Map(order.map((v, i) => [v, i])); cells = cells.map(v => (v < 0 ? -1 : place.get(v)));
      return { cols, rows, cells, colours: order.map(i => ({ col: first[i].col, n: n[i] })), cell, x0, y0, count: n.reduce((sum, v) => sum + v, 0), single: alone(cells).length, crowded: lines ? dense / lines : 0 };
    }
    // Twenty signs that stay apart also when they are small. In a square of side s with its top left corner at x, y
    function cfSign(c, n, x, y, s, col) {
      const X = v => x + v * s, Y = v => y + v * s, poly = (...v) => { c.beginPath(); for (let i = 0; i < v.length; i += 2) { if (i) c.lineTo(X(v[i]), Y(v[i + 1])); else c.moveTo(X(v[i]), Y(v[i + 1])); } c.closePath(); }, lines = (...v) => { c.beginPath(); for (let i = 0; i < v.length; i += 4) { c.moveTo(X(v[i]), Y(v[i + 1])); c.lineTo(X(v[i + 2]), Y(v[i + 3])); } c.stroke(); }, disc = r => { c.beginPath(); c.arc(X(0.5), Y(0.5), r * s, 0, TAU); };
      c.strokeStyle = c.fillStyle = col; c.lineWidth = s * 0.1; c.lineCap = 'butt';
      const draw = [
        () => { disc(0.28); c.fill(); }, () => lines(0.22, 0.22, 0.78, 0.78, 0.78, 0.22, 0.22, 0.78), () => { poly(0.5, 0.18, 0.82, 0.76, 0.18, 0.76); c.fill(); }, () => { disc(0.27); c.stroke(); },
        () => lines(0.5, 0.18, 0.5, 0.82, 0.18, 0.5, 0.82, 0.5), () => { poly(0.24, 0.24, 0.76, 0.24, 0.76, 0.76, 0.24, 0.76); c.fill(); }, () => { poly(0.5, 0.16, 0.84, 0.5, 0.5, 0.84, 0.16, 0.5); c.stroke(); }, () => { poly(0.16, 0.38, 0.84, 0.38, 0.84, 0.62, 0.16, 0.62); c.fill(); },
        () => { poly(0.24, 0.24, 0.76, 0.24, 0.76, 0.76, 0.24, 0.76); c.stroke(); }, () => { disc(0.12); c.fill(); }, () => { poly(0.18, 0.26, 0.82, 0.26, 0.5, 0.82); c.stroke(); }, () => lines(0.2, 0.8, 0.8, 0.2),
        () => { poly(0.5, 0.14, 0.86, 0.5, 0.5, 0.86, 0.14, 0.5); c.fill(); }, () => { poly(0.38, 0.16, 0.62, 0.16, 0.62, 0.84, 0.38, 0.84); c.fill(); }, () => { disc(0.32); c.stroke(); disc(0.1); c.fill(); }, () => { poly(0.2, 0.2, 0.8, 0.2, 0.2, 0.8); c.fill(); },
        () => lines(0.2, 0.36, 0.8, 0.36, 0.2, 0.64, 0.8, 0.64), () => { poly(0.18, 0.24, 0.82, 0.24, 0.5, 0.8); c.fill(); }, () => lines(0.36, 0.2, 0.36, 0.8, 0.64, 0.2, 0.64, 0.8), () => { poly(0.2, 0.2, 0.8, 0.2, 0.8, 0.8, 0.2, 0.8); c.stroke(); lines(0.2, 0.2, 0.8, 0.8, 0.8, 0.2, 0.2, 0.8); }
      ];
      draw[n % draw.length]();
    }
    // A part of the chart, squares of size q, top left corner at 0,0
    function cfChart(c, S, q, look, from) {
      const { x, y, w, h } = from, byCol = new Map();
      for (let r = y; r < y + h; r++) for (let k = x; k < x + w; k++) { const v = S.cells[r * S.cols + k]; if (v < 0) continue; if (!byCol.has(v)) byCol.set(v, []); byCol.get(v).push([(k - x) * q, (r - y) * q]); }
      if (look === 'both') byCol.forEach((list, v) => { c.fillStyle = S.colours[v].col; c.beginPath(); list.forEach(([px, py]) => c.rect(px, py, q, q)); c.fill(); });
      byCol.forEach((list, v) => { const ink = look === 'both' && cfDark(S.colours[v].col) ? '#ffffff' : '#111111'; list.forEach(([px, py]) => cfSign(c, v, px, py, q, ink)); });
      const rule = (every, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let k = x; k <= x + w; k++) if (every === 1 ? k % 10 !== 0 : k % 10 === 0) { c.moveTo((k - x) * q, 0); c.lineTo((k - x) * q, h * q); } for (let r = y; r <= y + h; r++) if (every === 1 ? r % 10 !== 0 : r % 10 === 0) { c.moveTo(0, (r - y) * q); c.lineTo(w * q, (r - y) * q); } c.stroke(); };
      c.lineCap = 'butt'; rule(1, 0.08, '#6b6b6b'); rule(10, 0.35, '#000000'); c.strokeStyle = '#000000'; c.lineWidth = 0.35; c.beginPath(); c.rect(0, 0, w * q, h * q); c.stroke();
    }
    function cfStitchPicture(c, S, cloth, side) {
      c.fillStyle = CF_CLOTH[cloth] || '#ffffff'; c.fillRect(0, 0, S.cols * side, S.rows * side);
      const by = S.colours.map(() => []); S.cells.forEach((v, i) => { if (v >= 0) by[v].push(i); });
      by.forEach((list, v) => { c.fillStyle = S.colours[v].col; c.beginPath(); list.forEach(i => c.rect((i % S.cols) * side, Math.floor(i / S.cols) * side, side, side)); c.fill(); });
    }
    /* The sheets of the chart: { q, wide, cols, rows, list: [{ x, y, w, h, name }] }, q = mm of a square. Sheets end at a heavy line where that is possible */
    function cfStitchPlan(S, P, paper) {
      const fit = (q, wide) => { const W = (wide ? paper.h : paper.w) - 2 * CF_EDGE - 7, H = (wide ? paper.w : paper.h) - 2 * CF_EDGE - 20, tens = v => (v >= 20 ? Math.floor(v / 10) * 10 : Math.max(1, v)), a = Math.floor(W / q + 1e-6), b = Math.floor(H / q + 1e-6), pw = a >= S.cols ? S.cols : tens(a), ph = b >= S.rows ? S.rows : tens(b); return { q, wide, pw, ph, cols: Math.ceil(S.cols / pw), rows: Math.ceil(S.rows / ph) }; };
      const best = q => { const up = fit(q, false), flat = fit(q, true); return flat.cols * flat.rows < up.cols * up.rows ? flat : up; };
      let plan = best(P.cell > 0 ? Math.max(1.5, P.cell) : 3);
      if (!(P.cell > 0)) { for (let q = 3.5; q >= 2.1; q -= 0.05) { const one = best(q), n = one.cols * one.rows; if (n < plan.cols * plan.rows && (q > 2.55 || n === 1)) plan = one; if (n === 1) break; } }
      plan.list = []; for (let r = 0; r < plan.rows; r++) for (let k = 0; k < plan.cols; k++) plan.list.push({ x: k * plan.pw, y: r * plan.ph, w: Math.min(plan.pw, S.cols - k * plan.pw), h: Math.min(plan.ph, S.rows - r * plan.ph), k, r, name: String.fromCharCode(65 + k % 26) + (r + 1) });
      return plan;
    }
    // Six-strand cotton: a cross takes twice the diagonal in front and about two sides at the back, for each strand; a quarter more for ends and losses
    const cfThread = (n, count, strands) => n * (2 * Math.SQRT2 + 2) * 25.4 / count * strands / 6 * 1.25 / 1000;
    const cfStitchSize = (S, count) => [S.cols / count * 25.4, S.rows / count * 25.4];
    function cfStitchWords(S, P, plan) {
      const [w, h] = cfStitchSize(S, +P.count), say = [`Stitches: ${S.count}, on ${S.cols} × ${S.rows} squares. Colours: ${S.colours.length}.`, `Finished size on this cloth: ${cfBoth(w, h, 'cm')} (${cfBoth(w, h, 'in')})`];
      if (!S.count) return [cfWarn('Nothing is stitched with these settings. Choose lines and colours.')];
      if (S.crowded > 0.15) say.push(cfWarn(`In ${Math.round(100 * S.crowded)}% of the line stitches the lines lie closer together than one stitch, and run into each other. Take more stitches, or a simpler drawing.`));
      if (S.single > S.count * 0.03) say.push(cfWarn(`Single stitches with no neighbour of their colour: ${S.single}. Each of them needs its own start and end of the thread.`));
      if (plan.q < 2) say.push(cfWarn('The squares are very small on the paper. Choose a larger size for them.'));
      say.push(`The chart takes ${plan.list.length} sheets, and the key one more. A square is ${+plan.q.toFixed(2)} mm.`);
      return say;
    }
    function cfStitchPages(S, P, paper, title) {
      const plan = cfStitchPlan(S, P, paper), pages = [cfPage(paper)], c = pages[0].rec, W = paper.w - 2 * CF_EDGE;
      cfText(c, 'Cross-stitch: key and sizes', CF_EDGE, 16, 5.5, { bold: true }); let y = cfPara(c, title, CF_EDGE, 22, W, 3.4) + 1;
      const pic = Math.min(85, W * 0.45), k = pic / Math.max(S.cols, S.rows); c.save(); c.translate(CF_EDGE, y); cfStitchPicture(c, S, P.cloth, k); c.strokeStyle = CF_INK; c.lineWidth = 0.2; c.beginPath(); c.rect(0, 0, S.cols * k, S.rows * k); c.stroke(); c.restore();
      const x = CF_EDGE + pic + 6, room = W - pic - 6; let t = y + 3; t = cfPara(c, `Stitches: ${S.count}, on ${S.cols} × ${S.rows} squares`, x, t, room, 3.1) + 1.5;
      cfText(c, 'Finished size', x, t, 3.1, { bold: true }); t += 4.6;
      ['11', '14', '16', '18', '22'].forEach(count => { const [w, h] = cfStitchSize(S, +count), mine = count === P.count; cfText(c, `${count} to the inch: ${cfBoth(w, h, 'cm')} (${cfBoth(w, h, 'in')})`, x, t, 2.8, { bold: mine }); t += 4.2; });
      { const [w, h] = cfStitchSize(S, +P.count); t = cfPara(c, `Cut the cloth at least ${cfBoth(w + 120, h + 120, 'cm')} (${cfBoth(w + 120, h + 120, 'in')}): 6 cm more on every side.`, x, t + 1.5, room, 2.8) + 2; }
      if (plan.list.length > 1) { cfText(c, 'The sheets of the chart', x, t, 3.1, { bold: true }); t += 3; const all = Math.max(S.cols, S.rows), m = Math.min(40, room) / all; plan.list.forEach(one => { c.strokeStyle = CF_INK; c.lineWidth = 0.2; c.beginPath(); c.rect(x + one.x * m, t + one.y * m, one.w * m, one.h * m); c.stroke(); cfText(c, one.name, x + (one.x + one.w / 2) * m, t + (one.y + one.h / 2) * m, Math.min(3, one.h * m * 0.5), { align: 'center', base: 'middle' }); }); t += S.rows * m + 3; }
      y = Math.max(t, y + S.rows * k) + 7;
      const sign = v => (g, px, py) => { g.strokeStyle = '#555555'; g.lineWidth = 0.15; g.beginPath(); g.rect(px, py - 2.2, 4.4, 4.4); g.stroke(); cfSign(g, v, px, py - 2.2, 4.4, '#111111'); };
      y = cfTable(pages, paper, y, [{ name: 'Symbol', w: 18 }, { name: 'Colour', w: 18 }, { name: 'Screen colour', w: 30 }, { name: 'Stitches', w: 24, align: 'right' }, { name: 'Thread, about', w: 40, align: 'right' }], S.colours.map((e, v) => [sign(v), cfSwatch(e.col), e.col, String(e.n), `${Math.max(0.1, cfThread(e.n, +P.count, P.strands)).toFixed(1)} m`]), 6.2) + 1;
      cfPara(pages[pages.length - 1].rec, `The thread is six-strand embroidery cotton, for ${P.strands} strands in the needle, with a quarter more for ends. Choose the thread by eye: colours on paper and on screen are never exact.`, CF_EDGE, y, W, 2.8);
      plan.list.forEach(one => {
        const pg = cfPage(paper, plan.wide), g = pg.rec, q = plan.q, left = CF_EDGE + 7, top = CF_EDGE + 12; g.save(); g.translate(left, top); cfChart(g, S, q, P.look, one); g.restore();
        cfText(g, plan.list.length > 1 ? `Chart, sheet ${one.name}` : 'Cross-stitch chart', CF_EDGE, CF_EDGE + 3, 3.6, { bold: true });
        for (let v = Math.ceil((one.x + 1) / 10) * 10; v <= one.x + one.w; v += 10) cfText(g, String(v), left + (v - one.x) * q, top - 1.6, 2.4, { align: 'center' });
        for (let v = Math.ceil((one.y + 1) / 10) * 10; v <= one.y + one.h; v += 10) cfText(g, String(v), left - 1.4, top + (v - one.y) * q, 2.4, { align: 'right', base: 'middle' });
        // arrows at the middle of the design
        g.fillStyle = '#c0261d'; const mx = S.cols / 2 - one.x, my = S.rows / 2 - one.y; if (mx >= 0 && mx <= one.w) { const px = left + mx * q; g.beginPath(); g.moveTo(px, top - 0.2); g.lineTo(px - 1.3, top - 4.6); g.lineTo(px + 1.3, top - 4.6); g.closePath(); if (one.y === 0) g.fill(); } if (my >= 0 && my <= one.h && one.x === 0) { const py = top + my * q; g.beginPath(); g.moveTo(left - 0.2, py); g.lineTo(left - 4.6, py - 1.3); g.lineTo(left - 4.6, py + 1.3); g.closePath(); g.fill(); }
        pages.push(pg);
      });
      return cfFoot(pages, title, 'cm', false);
    }
    makeTab({
      id: 'stitch', name: 'Cross-stitch', order: 24.3, needs: ['paper'],
      build(host, ctx) {
        cfIntro(host, 'The drawing on a grid: one square is one cross-stitch. The chart has a symbol for each colour and a heavier line at every tenth stitch.');
        let S = null, plan = null;
        const show = () => { const q = 10; ctx.show(S.cols * q, S.rows * q, (c, k) => { cfStitchPicture(c, S, P.cloth, q); if (k * q > 5) { c.strokeStyle = 'rgba(90, 90, 90, 0.35)'; c.lineWidth = 0.4; c.beginPath(); for (let v = 0; v <= S.cols; v++) { c.moveTo(v * q, 0); c.lineTo(v * q, S.rows * q); } for (let v = 0; v <= S.rows; v++) { c.moveTo(0, v * q); c.lineTo(S.cols * q, v * q); } c.stroke(); } c.strokeStyle = P.cloth === 'black' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.55)'; c.lineWidth = 1 / k; c.beginPath(); for (let v = 0; v <= S.cols; v += 10) { c.moveTo(v * q, 0); c.lineTo(v * q, S.rows * q); } for (let v = 0; v <= S.rows; v += 10) { c.moveTo(0, v * q); c.lineTo(S.cols * q, v * q); } c.stroke(); }); };
        const tell = () => {
          plan = cfStitchPlan(S, P, ctx.paper()); ctx.setResult(cfStitchWords(S, P, plan));
          ctx.saves([
            { label: 'Save PDF', title: 'The key with the counts and sizes, and the chart', off: !S.count, run: () => cfSavePDF(cfStitchPages(S, P, ctx.paper(), ctx.title), ctx, 'cross-stitch') },
            { label: 'Save the chart as SVG', title: 'The whole chart on one large sheet', off: !S.count, run: () => cfSaveSVG(S.cols * 3 + 4, S.rows * 3 + 4, c => { c.translate(2, 2); cfChart(c, S, 3, P.look, { x: 0, y: 0, w: S.cols, h: S.rows }); }, ctx, 'cross-stitch-chart') }
          ]);
        };
        const make = () => ctx.work(() => { S = cfStitch(ctx.capture(), P); show(); tell(); });
        const P = ctx.panel(CF_STITCH, keys => { if (S && keys.every(key => ['count', 'look', 'cloth', 'cell', 'strands'].includes(key))) { show(); tell(); return; } ctx.later(make); }, host);
        ctx.onPaper(() => { if (S) tell(); });
        make();
      }
    });

    /* ======================== 3. Mosaic ======================== */
    const CF_MOST = 10000;         // more tiles than this are not laid
    const CF_STONE = { sand: '#e9ddc3', white: '#f7f5f0', grey: '#b9bcbf', slate: '#4c555e', terra: '#c37b52' }, CF_GROUT = { light: '#cfc8ba', grey: '#8f8f8c', dark: '#3f3b38', white: '#f2f0ec' };
    const CF_MOSAIC = [
      ...cfSize(60, 10, 300, 'How wide the finished mosaic is.'),
      gR('tile', 'Side of a tile (mm)', 10, 5, 20, 0.5, { tip: 'The side of a square tile. Smaller tiles follow the lines better, and you need many more of them.' }),
      gR('joint', 'Joint (mm)', 1.5, 0.5, 5, 0.5, { tip: 'The space for the grout between two tiles.' }),
      gS('back', 'Tiles where the drawing has no colour', 'sand', [['sand', 'Sand'], ['white', 'White'], ['grey', 'Grey'], ['slate', 'Slate'], ['terra', 'Terracotta']], { tip: 'The colour of the background tiles.' }),
      gR('most', 'Colours at most', 8, 1, 20, 1, { tip: 'Colours that are much alike are put together until this number is reached.' }),
      gB('full', 'Pattern at true size in the PDF', true, { tip: 'Adds the whole pattern at true size, on as many sheets as it takes. Without it the PDF has only the plan and the counts.' }),
      gB('rim', 'A course along the outer edge', true, { adv: true, tip: 'Lays a row of tiles all round, just inside the edge.' }),
      gR('least', 'Smallest cut tile (% of a tile)', 25, 10, 70, 5, { adv: true, tip: 'Where less than this is left over, no tile is laid: that place is filled with grout.' }),
      gR('turn', 'Turn the grid (°)', 0, 0, 89, 1, { adv: true, tip: 'Turns the rows of the tiles between the lines. The courses along the lines stay where they are.' }),
      gS('grout', 'Colour of the grout', 'light', [['light', 'Light grey'], ['white', 'White'], ['grey', 'Grey'], ['dark', 'Dark grey']], { adv: true, tip: 'Only for the picture: it shows how the joints will look.' })
    ];
    const cfQuad = (x, y, ang, a, b) => { const co = Math.cos(ang), si = Math.sin(ang); return [[-a, -b], [a, -b], [a, b], [-a, b]].map(p => [x + p[0] * co - p[1] * si, y + p[0] * si + p[1] * co]); };
    // A rectangle made larger by d all round
    function cfGrown(q, d) { const u = [q[1][0] - q[0][0], q[1][1] - q[0][1]], v = [q[3][0] - q[0][0], q[3][1] - q[0][1]], a = d / Math.hypot(...u), b = d / Math.hypot(...v); return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([i, j], n) => [q[n][0] + u[0] * i + v[0] * j, q[n][1] + u[1] * i + v[1] * j]); }
    // Do two convex shapes overlap? (some straight line parts them when they do not)
    function cfHit(p, q) {
      for (let side = 0; side < 2; side++) {
        const one = side ? q : p, two = side ? p : q;
        for (let i = 0, j = one.length - 1; i < one.length; j = i++) {
          const nx = one[i][1] - one[j][1], ny = one[j][0] - one[i][0]; let lo = Infinity, hi = -Infinity, low = Infinity, top = -Infinity;
          for (let v = 0; v < one.length; v++) { const d = one[v][0] * nx + one[v][1] * ny; if (d < lo) lo = d; if (d > hi) hi = d; }
          for (let v = 0; v < two.length; v++) { const d = two[v][0] * nx + two[v][1] * ny; if (d < low) low = d; if (d > top) top = d; }
          if (hi <= low + 1e-9 || top <= lo + 1e-9) return false;
        }
      }
      return true;
    }
    /**
     * cfMosaic(cap, P) -> { tooMany, count } or { k, w, h, region, tiles, colours: [{ col, whole, cut }], whole, cut, lost, course }
     *   everything at true size, in mm, with 0,0 in the top left corner. region: the outline of the mosaic
     *   tiles   { pts, x, y, line, cut, c }: line = it belongs to a course along a line, cut = not a whole square, c = colour number
     *   lost    how many tiles of the courses had no room, because lines lie too close together
     */
    function cfMosaic(cap, P) {
      const edge = cap.clip ? cap.clip.pts : null, box = edge ? mkBox([edge]) : cap.box, side = P.tile, gap = P.joint, pitch = side + gap, half = side / 2;
      // A drawing without an outline of its own gets room for the tiles on its outermost lines, and for a course round it unless it has a frame
      const flat = mkClip([[[box.x0, box.y0], [box.x1, box.y0], [box.x1, box.y1], [box.x0, box.y1]]]), framed = !edge && cap.lines.reduce((sum, l) => sum + (mkOnEdge([l], flat) ? l.pts.reduce((s, p, i) => { const q = l.pts[i + 1] || (l.closed ? l.pts[0] : p); return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0) : 0), 0) > box.w + box.h;
      const rim = P.rim && !framed, off = edge ? 0 : half + (rim ? pitch : 0), k = Math.max(1, cfWide(P) - 2 * off) / (box.w || 1), put = p => [(p[0] - box.x0) * k + off, (p[1] - box.y0) * k + off], w = box.w * k + 2 * off, h = box.h * k + 2 * off, region = edge ? mkThin(edge.map(put), 0.05) : [[0, 0], [w, 0], [w, h], [0, h]], area = Math.abs(mkArea(region));
      if (area / (pitch * pitch) > CF_MOST) return { tooMany: true, count: Math.round(area / (pitch * pitch)) };
      const clip = mkClip([region]), rimClip = edge ? mkClip([edge]) : null, lines = [];
      cap.lines.forEach(l => { if (l.a < 0.3) return; const one = { pts: l.pts.map(put), closed: l.closed, kind: l.kind, col: l.col }; if (rimClip && mkOnEdge([l], rimClip)) return; lines.push(one); });
      const rimCol = (cap.lines.find(l => rimClip && mkOnEdge([l], rimClip)) || cap.lines[0] || { col: '#4a3b2f' }).col, net = bandStrands(lines, { join: Math.max(0.3, half * 0.7) }); if (net.tooMany) return net;
      const tiles = [], hash = new Map(), cell = pitch * 1.6, keys = pts => { const b = mkBox([pts]), out = []; for (let i = Math.floor((b.x0 - gap) / cell); i <= Math.floor((b.x1 + gap) / cell); i++) for (let j = Math.floor((b.y0 - gap) / cell); j <= Math.floor((b.y1 + gap) / cell); j++) out.push(i + ',' + j); return out; };
      const far = 2 * (Math.SQRT2 * side + 3 * gap);          // twice the distance at which two tiles can no longer touch
      const near = pts => { const out = new Set(); keys(pts).forEach(key => (hash.get(key) || []).forEach(t => { if (Math.hypot(t.q[0][0] + t.q[2][0] - pts[0][0] - pts[2][0], t.q[0][1] + t.q[2][1] - pts[0][1] - pts[2][1]) < far) out.add(t); })); return out; };
      const square = side * side, least = P.least / 100 * square; let lost = 0, course = 0;
      const turned = b => (mkArea(b) < 0 ? b.slice().reverse() : b);
      // Covered at nearly all of 64 places: what is left is too small to lay (this saves the exact cut)
      const covered = (pts, block) => {
        const small = 32 * least / square; let open = 0;
        for (let i = 0; i < 64 && open <= small; i++) { const u = ((i & 7) + 0.5) / 8, v = ((i >> 3) + 0.5) / 8, x = pts[0][0] + (pts[1][0] - pts[0][0]) * u + (pts[3][0] - pts[0][0]) * v, y = pts[0][1] + (pts[1][1] - pts[0][1]) * u + (pts[3][1] - pts[0][1]) * v; if (!block.some(t => mkWind([t.wide], x, y))) open++; }
        return open <= small;
      };
      // Tiles without those that lie there already: free parts of all of them
      const free = (list, block) => mkRegion([list, block.map(t => turned(t.wide))], (a, b) => a !== 0 && b === 0, 0.02).map(s => s.pts);
      // The largest of the parts, inside the edge, or null when it is too small
      const largest = (parts, whole) => {
        if (!whole) parts = clip.convex ? parts.map(s => mkCutLoop(s, region)) : parts.flatMap(s => mkRegion([[s], [region]], (a, b) => a !== 0 && b !== 0, 0.02).map(o => o.pts));
        let best = null, most = 0; parts.forEach(s => { const size = s.length > 2 ? Math.abs(mkArea(s)) : 0; if (size > most) { most = size; best = s; } });
        if (!best || most < least) return null;
        const big = mkBiggest([best]); return big.r < side * 0.12 ? null : { pts: best, size: most, x: big.p[0], y: big.p[1] };
      };
      const within = pts => pts.every(p => mkWind([region], p[0], p[1]) !== 0);
      const rest = (pts, block) => (block.length && covered(pts, block) ? null : largest(block.length ? free([pts], block) : [pts], within(pts)));
      const lay = (x, y, ang, a, b, col, soft) => {        // a, b: half its length along the line, half its width
        const q = cfQuad(x, y, ang, a, b), tight = cfQuad(x, y, ang, a + gap * 0.3, b + gap * 0.3), block = []; near(tight).forEach(t => { if (cfHit(tight, t.q)) block.push(t); });
        const inside = q.every(p => mkWind([region], p[0], p[1]) !== 0 || region.some((v, i) => { const r = region[(i + 1) % region.length]; return mkSegDist(p[0], p[1], v[0], v[1], r[0], r[1]) < side * 0.1; }));
        let t = { pts: q, x, y, cut: a < half * 0.93, wide: cfQuad(x, y, ang, a + gap, b + gap) };
        if (block.length || !inside) { const left = rest(q, block); if (!left) { if (!soft) lost++; return; } t = { pts: left.pts, x: left.x, y: left.y, cut: t.cut || left.size < square * 0.97, wide: makeOffset(left.pts, -gap)[0] || q }; }
        Object.assign(t, { q, line: true, col }); tiles.push(t); keys(q).forEach(key => { if (!hash.has(key)) hash.set(key, []); hash.get(key).push(t); }); course++;
      };
      const wide = turn => half * (Math.abs(Math.cos(turn)) + Math.abs(Math.sin(turn)));     // how far a square tile reaches that is turned against the line
      // a strand as places: at(s) gives the point and the direction s mm along it
      const track = st => {
        const pts = st.closed ? st.pts.concat([st.pts[0]]) : st.pts, sum = [0]; for (let i = 1; i < pts.length; i++) sum.push(sum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const long = sum[sum.length - 1], spot = s => { s = st.closed ? (s % long + long) % long : Math.max(0, Math.min(long, s)); let lo = 0, hi = sum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (sum[m] <= s) lo = m; else hi = m; } const u = (s - sum[lo]) / (sum[hi] - sum[lo] || 1); return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * u, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * u]; };
        const corners = []; for (let i = st.closed ? 0 : 1; i < pts.length - 1; i++) { const a = pts[i ? i - 1 : pts.length - 2], b = pts[i], d = pts[i + 1], turn = Math.abs(mkTurn(Math.atan2(b[1] - a[1], b[0] - a[0]), Math.atan2(d[1] - b[1], d[0] - b[0]))); if (turn > 32 * DEG) { const into = Math.atan2(b[1] - a[1], b[0] - a[0]); const on = Math.atan2(d[1] - b[1], d[0] - b[0]), square = Math.abs(Math.sin(2 * turn)) < 0.5, ang = square ? into : into + mkTurn(into, on) / 2; corners.push({ s: sum[i], ang, before: wide(ang - into), after: wide(ang - on) }); } }
        return { long, corners, at: s => spot(s), ang: s => { const p = spot(s - half * 0.6), q = spot(s + half * 0.6); return Math.atan2(q[1] - p[1], q[0] - p[0]); } };
      };
      const lies = new Map(), lie = node => {                            // how the tile on a crossing is turned: as suits most of its lines
        if (!lies.has(node)) { let best = 0, least = Infinity; node.passes.forEach(p => { const sum = node.passes.reduce((s, q) => s + wide(p.dir - q.dir), 0); if (sum < least - 1e-6) { least = sum; best = p.dir; } }); lies.set(node, best); }
        return lies.get(node);
      };
      const run = (st, col, inner) => {
        const T = track(st), stops = []; if (T.long < side * 0.5) return;
        st.passes.forEach(p => { const far = wide(p.dir - lie(p.node)); stops.push({ s: p.at, before: far, after: far, put: false }); }); T.corners.forEach(o => { if (!stops.some(q => Math.abs(q.s - o.s) < half)) stops.push(Object.assign({ put: true }, o)); });
        const end = (node, s) => { const p = T.at(s), edgy = rim && !inner && region.some((q, i) => { const r = region[(i + 1) % region.length]; return mkSegDist(p[0], p[1], q[0], q[1], r[0], r[1]) < half * 0.5; }); const far = node && node.passes.length ? wide(T.ang(s) - lie(node)) : edgy ? side : -gap; return { s, before: far, after: far, put: false }; };
        if (!st.closed) stops.push(end(st.start, 0), end(st.end, T.long)); stops.sort((p, q) => p.s - q.s);
        stops.forEach(o => { if (!o.put) return; const p = T.at(o.s); lay(p[0], p[1], o.ang, half, half, col); });
        const fill = (from, to) => {
          // on a bend the inner corners of the tiles come together: there the tiles stand a little further apart
          let bend = 0; const mid = (from + to) / 2, reach = Math.min(to - from, 2 * side) / 2; if (reach > 1) bend = Math.abs(mkTurn(T.ang(mid - reach / 2), T.ang(mid + reach / 2))) / reach;
          const step = Math.max(pitch, (side + 0.4 * gap) / Math.max(0.35, 1 - bend * half)), room = to - from - gap; let n = Math.floor(room / step + 1e-6), a = half; const rest = room - n * step;
          if (rest > side * 0.45) { n++; a = (room / n - (step - side)) / 2; if (a > half * 0.93) a = half; } if (n < 1 || a < side * 0.15) return;
          for (let i = 0; i < n; i++) { const s = from + gap + room * (i + 0.5) / n - gap / 2, p = T.at(s); lay(p[0], p[1], T.ang(s), a, half, col); }
        };
        if (!stops.length) { fill(-gap / 2, T.long - gap / 2); return; }
        for (let i = 1; i < stops.length; i++) fill(stops[i - 1].s + stops[i - 1].after, stops[i].s - stops[i].before);
        if (st.closed) { const a = stops[stops.length - 1], b = stops[0]; fill(a.s + a.after, b.s + T.long - b.before); }
      };
      if (rim) makeOffset(region, half).forEach(pts => { if (pts.hole) return; const ring = { pts, closed: true, passes: [], start: null, end: null }; run(ring, rimCol, true); });
      const colOf = st => (lines[st.line] || { col: rimCol }).col;
      net.nodes.forEach(node => { if (!node.passes.length) return; const p = node.cross[0] || node.passes[0]; lay(node.x, node.y, lie(node), half, half, colOf(p.strand), true); });
      [...net.strands].sort((p, q) => q.len - p.len).forEach(st => run(st, colOf(st), false));
      /* the rest on a grid */
      const co = Math.cos(P.turn * DEG), si = Math.sin(P.turn * DEG), cx = w / 2, cy = h / 2, reach = Math.ceil((Math.hypot(w, h) / 2 + side) / pitch), paint = mkPaint(cap.fills);
      const grid = new Map(), mixed = [], beside = new Set();
      for (let r = -reach; r <= reach; r++) for (let q = -reach; q <= reach; q++) {
        const gx = q * pitch, gy = r * pitch, x = cx + gx * co - gy * si, y = cy + gx * si + gy * co; if (x < -side || y < -side || x > w + side || y > h + side) continue;
        const pts = cfQuad(x, y, P.turn * DEG, half, half), block = []; near(pts).forEach(t => { if (cfHit(pts, cfGrown(t.q, gap))) block.push(t); });
        if (block.length && covered(pts, block)) continue;
        const one = { pts, x, y, parts: block.length ? [] : [pts] }; grid.set(q + ',' + r, one); if (block.length) { mixed.push(pts); block.forEach(t => beside.add(t)); }
      }
      // all of them are cut in one go, which is much faster; each part then goes to its own place in the grid
      if (mixed.length) free(mixed, [...beside]).forEach(s => {
        let x = -cx, y = -cy; s.forEach(p => { x += p[0] / s.length; y += p[1] / s.length; });
        const one = grid.get(Math.round((x * co + y * si) / pitch) + ',' + Math.round((y * co - x * si) / pitch)); if (one) one.parts.push(s);
      });
      grid.forEach(one => {
        const whole = within(one.pts), left = whole && one.parts[0] === one.pts ? { pts: one.pts, size: square, x: one.x, y: one.y } : largest(one.parts, whole); if (!left) return;
        const col = paint([(left.x - off) / k + box.x0, (left.y - off) / k + box.y0], half * 0.7 / k) || CF_STONE[P.back] || CF_STONE.sand;
        tiles.push({ pts: left.pts, x: left.x, y: left.y, line: false, cut: left.size < square * 0.985, col });
      });
      const many = new Map(); tiles.forEach(t => many.set(t.col, (many.get(t.col) || 0) + 1));
      const { list, of } = cfColours([...many].map(([col, n]) => ({ col, n })), P.most), colours = list.map(e => ({ col: e.col, whole: 0, cut: 0 }));
      tiles.forEach(t => { t.c = of.get(t.col); colours[t.c][t.cut ? 'cut' : 'whole']++; delete t.wide; delete t.q; });
      return { k, w, h, region, tiles, colours, whole: tiles.filter(t => !t.cut).length, cut: tiles.filter(t => t.cut).length, lost, course };
    }
    function cfMosaicPicture(c, M, P) {
      cfTrace(c, [M.region]); c.fillStyle = CF_GROUT[P.grout] || CF_GROUT.light; c.fill();
      M.colours.forEach((e, i) => { c.beginPath(); M.tiles.forEach(t => { if (t.c !== i) return; t.pts.forEach((p, j) => (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); }); c.fillStyle = e.col; c.fill(); });
    }
    const cfSpare = n => Math.ceil(n * 1.1);
    function cfMosaicWords(M, P, sheets) {
      const say = [`Finished size: ${cfBoth(M.w, M.h, P.unit)}`, `Tiles: ${M.whole + M.cut}. Whole ones: ${M.whole}, cut to shape: ${M.cut}. In courses along the lines: ${M.course}.`];
      if (M.lost > (M.course + M.lost) * 0.08) say.push(cfWarn(`Tiles of the courses that found no room: ${M.lost}. The lines lie too close together for tiles of this size. Take smaller tiles, a larger mosaic or a simpler drawing.`));
      if (M.cut > M.whole) say.push(cfWarn('More than half of the tiles have to be cut. Smaller tiles or a larger mosaic need less cutting.'));
      say.push('The shapes of the cut tiles are a guide: you will trim them by eye as you lay them.', P.full ? `The PDF has the plan with the counts, and the pattern at true size on ${sheets} sheets.` : 'The PDF has the plan with the counts.');
      return say;
    }
    const cfMosaicSheets = (M, paper) => cfSheets(paper, M.w, M.h, M.tiles.map(t => ({ x0: t.x - 2, y0: t.y - 2, x1: t.x + 2, y1: t.y + 2 })));
    function cfMosaicDraw(c, M, P, win) {
      const size = Math.min(3, P.tile * 0.42), [x0, y0, x1, y1] = win || [-1e9, -1e9, 1e9, 1e9], list = M.tiles.filter(t => t.x > x0 - P.tile && t.x < x1 + P.tile && t.y > y0 - P.tile && t.y < y1 + P.tile);
      M.colours.forEach((e, i) => { const mine = list.filter(t => t.c === i); if (!mine.length) return; cfTrace(c, mine.map(t => t.pts)); c.fillStyle = mkHex(['r', 'g', 'b'].reduce((out, key) => { out[key] = 255 - (255 - parseColour(e.col)[key]) * 0.45; return out; }, {})); c.fill(); });
      c.strokeStyle = CF_INK; c.lineWidth = 0.18; cfTrace(c, list.map(t => t.pts)); c.stroke(); cfTrace(c, [M.region]); c.lineWidth = 0.35; c.stroke();
      list.forEach(t => cfText(c, String(t.c + 1), t.x, t.y, size, { align: 'center', base: 'middle' }));
    }
    function cfMosaicPages(M, P, paper, title) {
      const pages = [cfPage(paper)], c = pages[0].rec, W = paper.w - 2 * CF_EDGE, plan = cfMosaicSheets(M, paper);
      cfText(c, 'Mosaic: plan and counts', CF_EDGE, 16, 5.5, { bold: true }); let y = cfPara(c, title, CF_EDGE, 22, W, 3.4);
      y = cfPara(c, `Finished size: ${cfBoth(M.w, M.h, P.unit)}`, CF_EDGE, y, W, 3.2); y = cfPara(c, `Tiles of ${P.tile} mm with joints of ${P.joint} mm`, CF_EDGE, y, W, 3.2);
      const k = Math.min(W / M.w, paper.h * 0.42 / M.h); c.save(); c.translate((paper.w - M.w * k) / 2, y); c.scale(k, k); cfMosaicPicture(c, M, P); c.restore(); y += M.h * k + 8;
      const row = (name, e) => { const n = e.whole + e.cut; return [name, e.col ? cfSwatch(e.col) : '', String(e.whole), String(e.cut), String(n), String(cfSpare(n))]; };
      y = cfTable(pages, paper, y, [{ name: 'No.', w: 20 }, { name: 'Colour', w: 20 }, { name: 'Whole tiles', w: 24, align: 'right' }, { name: 'Cut to shape', w: 32, align: 'right' }, { name: 'Total', w: 26, align: 'right' }, { name: 'With 10% spare', w: 34, align: 'right' }], [...M.colours.map((e, i) => row(String(i + 1), e)), row('All', { whole: M.whole, cut: M.cut })], 5.4) + 3;
      if (P.full) {
        let c2 = pages[pages.length - 1].rec; if (plan.list.length > 1) { if (y > paper.h - 62) { pages.push(cfPage(paper)); c2 = pages[pages.length - 1].rec; y = 18; } y = cfPara(c2, 'Join the sheets as on this map: lay each one over the next up to the dashed line, so that the small crosses fall on each other.', CF_EDGE, y, W, 2.8); cfMap(c2, plan, CF_EDGE, y, 60, paper.h - y - 18); }
        pages.push(...cfPoster(paper, plan, (g, x0, y0, x1, y1) => cfMosaicDraw(g, M, P, [x0, y0, x1, y1]), 'Mosaic'));
      }
      return cfFoot(pages, title, P.unit, true);
    }
    makeTab({
      id: 'mosaic', name: 'Mosaic', order: 24.4, needs: ['paper'],
      build(host, ctx) {
        cfIntro(host, 'A row of square tiles follows every line, and the rest is filled with tiles in straight rows. Where they meet, tiles are cut to shape.');
        let M = null;
        const tell = () => {
          if (M && !M.tooMany) ctx.setResult(cfMosaicWords(M, P, P.full ? cfMosaicSheets(M, ctx.paper()).list.length : 0)); else ctx.setResult(cfWarn('That would take too many tiles to work out here. Take larger tiles, a smaller mosaic or a simpler drawing.'));
          const off = !M || !!M.tooMany; ctx.saves([
            { label: 'Save PDF', title: 'The plan with the counts, and the pattern at true size when that is switched on', off, run: () => cfSavePDF(cfMosaicPages(M, P, ctx.paper(), ctx.title), ctx, 'mosaic') },
            { label: 'Save the pattern as SVG', title: 'All tiles in one drawing at true size, for a large printer', off, run: () => cfSaveSVG(M.w + 4, M.h + 4, c => { c.translate(2, 2); cfMosaicDraw(c, M, P); }, ctx, 'mosaic') }
          ]);
        };
        const show = () => { if (!M || M.tooMany) ctx.show(1, 1, () => {}); else ctx.show(M.w, M.h, c => cfMosaicPicture(c, M, P)); };
        const make = () => ctx.work(() => { M = cfMosaic(ctx.capture(), P); show(); tell(); });
        const P = ctx.panel(CF_MOSAIC, keys => { if (M && keys.every(key => key === 'full' || key === 'grout')) { show(); tell(); return; } ctx.later(make); }, host);
        ctx.onPaper(tell);
        make();
      }
    });
