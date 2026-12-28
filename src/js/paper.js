    /**
     * ============================================================================
     * PAPER & TEMPLATES (V3)
     * Every template is a function that draws one page in millimetres through a
     * small "pen". The pen draws into the screen canvas or into the vector
     * recorder, so SVG, PDF, AI and DXF come from the same code.
     * Each template declares its parameters; the side panel builds its controls
     * from that list. Shared page parameters (size, margins, colours, header,
     * ruler, pages, tiling) are added to every template.
     * ============================================================================
     */
    const IN_MM = 25.4;
    const PAGE_SIZES = [
      ['A6', 105, 148], ['A5', 148, 210], ['A4', 210, 297], ['A3', 297, 420], ['A2', 420, 594], ['A1', 594, 841], ['A0', 841, 1189],
      ['B5', 176, 250], ['B4', 250, 353],
      ['Letter', 215.9, 279.4], ['Legal', 215.9, 355.6], ['Tabloid', 279.4, 431.8], ['Executive', 184.15, 266.7], ['Half Letter', 139.7, 215.9],
      ['Foolscap', 203.2, 330.2],
      ['Index card 3×5 in', 76.2, 127], ['Index card 4×6 in', 101.6, 152.4], ['Index card 5×8 in', 127, 203.2],
      ['Square 200 mm', 200, 200], ['Square 8 in', 203.2, 203.2],
      ['Custom', 0, 0]
    ];
    const TEMPLATES = [];
    const LENT = {};          // drawings of a sheet that became a choice of another one (V10): { params, draw }

    // ---- parameter constructors ----
    // len: a length, stored in mm, shown in the chosen units. wt: a line weight in mm.
    function pLen(k, label, def, min, max, step) { return { k, label, type: 'len', def, min, max, step: step || 0.1 }; }
    function pNum(k, label, def, min, max, step, unit) { return { k, label, type: 'num', def, min, max, step: step || 1, unit: unit || '' }; }
    function pInt(k, label, def, min, max) { return { k, label, type: 'num', def, min, max, step: 1, unit: '' }; }
    function pDeg(k, label, def, min, max, step) { return { k, label, type: 'num', def, min, max, step: step || 0.5, unit: '°' }; }
    function pW(k, label, def) { return { k, label, type: 'num', def, min: 0.03, max: 2.5, step: 0.01, unit: 'mm' }; }
    function pCol(k, label, def) { return { k, label, type: 'col', def }; }
    function pSel(k, label, def, options) { return { k, label, type: 'sel', def, options: options.map(o => Array.isArray(o) ? o : [o, o]) }; }
    function pBool(k, label, def) { return { k, label, type: 'bool', def }; }
    function pText(k, label, def) { return { k, label, type: 'text', def }; }

    const COMMON_PARAMS = [
      pSel('page', 'Page size', 'A4', PAGE_SIZES.map(p => p[0])),
      pSel('orient', 'Orientation', 'portrait', [['portrait', 'Portrait'], ['landscape', 'Landscape']]),
      pLen('cw', 'Custom width', 210, 20, 2000, 1),
      pLen('ch', 'Custom height', 297, 20, 2000, 1),
      pSel('units', 'Units shown', 'mm', [['mm', 'Millimetres'], ['in', 'Inches']]),
      pLen('mt', 'Top margin', 10, 0, 120),
      pLen('mb', 'Bottom margin', 10, 0, 120),
      pLen('ml', 'Left margin', 10, 0, 120),
      pLen('mr', 'Right margin', 10, 0, 120),
      pCol('ink', 'Line colour', '#86aed0'),
      pCol('ink2', 'Heavy line / accent colour', '#3f75a6'),
      pCol('textCol', 'Text colour', '#3a3a3a'),
      pNum('wScale', 'Line weight multiplier', 1, 0.25, 4, 0.05, '×'),
      pCol('paper', 'Paper colour', '#ffffff'),
      pBool('fillPaper', 'Print the paper colour', false),
      pSel('header', 'Header', 'none', [['none', 'None'], ['title', 'Title'], ['nameDate', 'Name and date'], ['full', 'Title, name and date']]),
      pText('title', 'Title text (blank = template name)', ''),
      pBool('pgLead', 'Instruction for the pupils', false),
      pBool('pgAbout', 'Say what the pattern is', false),
      pSel('pgExample', 'A finished example first', 'none', [['none', 'No'], ['young', 'Yes, for grades 1 to 3'], ['older', 'Yes, for grade 4 and up']]),
      pBool('footer', 'Footer with page number', false),
      pBool('ruler', 'Scale-check ruler', false),
      pBool('pgForms', 'PDF to fill in on screen', false),
      pInt('copies', 'Pages in the PDF', 1, 1, 100),
      pSel('least', 'Smallest text (on every sheet)', '0', [['0', 'As designed'], ['8', '8 points, where there is room'], ['10', '10 points, where there is room'], ['12', '12 points, where there is room']]),
      pSel('pgEnlarge', 'Enlarge the page', '1', [['1', 'No: true size'], ['1.294', '129 %, Letter to Tabloid'], ['1.414', '141 %, A4 to A3'], ['2', '200 %, for a poster in tiles'], ['3', '300 %, for a large poster in tiles'], ['4', '400 %, for a very large poster in tiles']]),
      pSel('tile', 'Print on', 'same', [['same', 'One sheet of this size'], ['A4', 'Tiles of A4'], ['Letter', 'Tiles of Letter']]),
      pLen('overlap', 'Tile overlap', 10, 0, 40)
    ];

    // ---- template registry ----
    // extra: { page: {common defaults}, pages: P => number of pages it makes, notes }
    function defTemplate(n, id, name, cat, desc, params, draw, extra) {
      TEMPLATES.push(Object.assign({ n, id, name, cat, desc, params, draw }, extra || {}));
    }
    state.paper = { id: 'square-grid', zoom: 1, panX: 0, panY: 0, pageIdx: 0, vals: {} };

    function templateDefaults(tpl) {
      const d = {};
      COMMON_PARAMS.forEach(p => { d[p.k] = p.def; });
      tpl.params.forEach(p => { d[p.k] = p.def; });
      Object.assign(d, tpl.page || {}); // page overrides may also set a template's own defaults
      return d;
    }
    function currentTemplate() { return TEMPLATES.find(t => t.id === state.paper.id) || TEMPLATES[0]; }
    function getPaperParams(tpl) {
      tpl = tpl || currentTemplate();
      const stored = state.paper.vals[tpl.id];
      return Object.assign(templateDefaults(tpl), stored || {});
    }
    function setPaperParam(tpl, k, v) {
      const vals = state.paper.vals[tpl.id] || (state.paper.vals[tpl.id] = {});
      vals[k] = v;
    }
    function pageDims(P) { const s = +P.pgEnlarge || 1; return pageSize(P).map(v => v * s); } // V10: the whole page can be enlarged
    function pageSize(P) {
      const e = PAGE_SIZES.find(p => p[0] === P.page) || PAGE_SIZES[2];
      let w = e[1], h = e[2];
      if (P.page === 'Custom') { w = Math.max(20, +P.cw || 210); h = Math.max(20, +P.ch || 297); return [w, h]; }
      const a = Math.min(w, h), b = Math.max(w, h);
      return P.orient === 'landscape' ? [b, a] : [a, b];
    }
    const ownPages = (tpl, P) => (tpl.pages ? Math.max(1, Math.round(tpl.pages(P))) : 1) + (tpl.examples && P.pgExample && P.pgExample !== 'none' ? 1 : 0); // V10: the example is a page of its own
    function pageCount(tpl, P) { return formCount(tpl, P) + SHEET_PAGES.more(tpl, P); } // V11.8: and the pages with the answers that are too long for the form
    function formCount(tpl, P) {
      if (+P.pgEnlarge > 1) P = Object.assign({}, P, { pgEnlarge: '1' }); // the same pages, only larger
      const own = ownPages(tpl, P);
      return Math.max(1, Math.min(400, own * Math.max(1, Math.round(P.copies || 1))));
    }
    function fmtLen(mm, P) {
      if (P && P.units === 'in') return `${+(mm / IN_MM).toFixed(3)} in`;
      return `${+mm.toFixed(2)} mm`;
    }
    function fmtCount(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }

    // ---- the pen: all coordinates and sizes in mm ----
    // the translated text and the factor its size is set at to take no more width than the English
    function trFit(str) {
      const en = String(str), s = TX(en);
      if (s === en) return { s, k: 1 };
      // the translation may take the English text's width plus 15% and two letter-heights;
      // past that it is drawn smaller, down to 62%, and anything longer still is reported by the self-test
      const we = pdfTextWidth(en), wt = pdfTextWidth(s), room = we * 1.15 + 2000; // widths are in thousandths of the letter size
      if (!(we > 0) || wt <= room) return { s, k: 1 };
      if (wt * 0.62 > room) I18N.overflow(en, s);
      return { s, k: Math.max(0.62, room / wt) };
    }
    function makePen(c, k, P, screen, grow) {
      const minW = screen ? 0.5 / k : 0;
      const ws = P.wScale || 1;
      const g = {
        c, k, P, screen,
        st(o) {
          o = o || {};
          c.strokeStyle = o.c || P.ink;
          c.lineWidth = Math.max(minW, (o.w != null ? o.w : 0.2) * (o.abs ? 1 : ws));
          c.setLineDash(o.dash ? o.dash : []);
          c.lineCap = o.cap || 'butt';
          c.lineJoin = o.join || 'miter';
          c.globalAlpha = o.a != null ? o.a : 1;
        },
        lines(segs, o) {
          if (!segs || !segs.length) return;
          c.save(); g.st(o); c.beginPath();
          for (const s of segs) { c.moveTo(s[0], s[1]); c.lineTo(s[2], s[3]); }
          c.stroke(); c.restore();
        },
        line(x1, y1, x2, y2, o) { g.lines([[x1, y1, x2, y2]], o); },
        hline(x1, x2, y, o) { g.lines([[x1, y, x2, y]], o); },
        vline(x, y1, y2, o) { g.lines([[x, y1, x, y2]], o); },
        poly(pts, o, closed, fill) {
          if (!pts || pts.length < 2) return;
          c.save(); c.beginPath();
          pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
          if (closed) c.closePath();
          if (fill) { c.fillStyle = fill; c.globalAlpha = (o && o.fa != null) ? o.fa : 1; c.fill(); }
          if (o !== null) { g.st(o); c.stroke(); }
          c.restore();
        },
        shape(rings, o, fill) { // one filled shape made of several closed rings (holes wind the other way)
          if (!rings || !rings.length) return;
          c.save(); c.beginPath();
          rings.forEach(pts => { if (pts.length < 2) return; pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); });
          if (fill) { c.fillStyle = fill; c.globalAlpha = (o && o.fa != null) ? o.fa : 1; c.fill(); }
          if (o && !o.bare) { g.st(o); c.stroke(); } // bare: only its see-through fill
          c.restore();
        },
        polys(list, o) { // many open polylines in one stroke
          if (!list.length) return;
          c.save(); g.st(o); c.beginPath();
          list.forEach(pts => pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))));
          c.stroke(); c.restore();
        },
        rect(x, y, w, h, o, fill) {
          c.save();
          if (fill) { c.fillStyle = fill; if (o && o.fa != null) c.globalAlpha = o.fa; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
          if (o !== null) { g.st(o); c.beginPath(); c.rect(x, y, w, h); c.stroke(); }
          c.restore();
        },
        fillRect(x, y, w, h, col, a) { c.save(); c.fillStyle = col; c.globalAlpha = a != null ? a : 1; c.fillRect(x, y, w, h); c.restore(); },
        circle(cx, cy, r, o, fill) {
          if (!(r > 0)) return;
          c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU);
          if (fill) { c.fillStyle = fill; if (o && o.fa != null) c.globalAlpha = o.fa; c.fill(); c.globalAlpha = 1; }
          if (o !== null) { g.st(o); c.stroke(); }
          c.restore();
        },
        circles(list, o) { // [[cx, cy, r], ...] in one stroke
          if (!list.length) return;
          c.save(); g.st(o); c.beginPath();
          list.forEach(q => { if (q[2] > 0) { c.moveTo(q[0] + q[2], q[1]); c.arc(q[0], q[1], q[2], 0, TAU); } });
          c.stroke(); c.restore();
        },
        ellipse(cx, cy, rx, ry, rot, o, fill) {
          if (!(rx > 0 && ry > 0)) return;
          c.save(); c.beginPath(); c.ellipse(cx, cy, rx, ry, rot || 0, 0, TAU);
          if (fill) { c.fillStyle = fill; if (o && o.fa != null) c.globalAlpha = o.fa; c.fill(); c.globalAlpha = 1; }
          if (o !== null) { g.st(o); c.stroke(); }
          c.restore();
        },
        arc(cx, cy, r, a0, a1, o, ccw) {
          if (!(r > 0)) return;
          c.save(); g.st(o); c.beginPath(); c.arc(cx, cy, r, a0, a1, !!ccw); c.stroke(); c.restore();
        },
        arcs(list, o) { // [[cx, cy, r, a0, a1], ...]
          if (!list.length) return;
          c.save(); g.st(o); c.beginPath();
          list.forEach(q => { if (q[2] > 0) { c.moveTo(q[0] + q[2] * Math.cos(q[3]), q[1] + q[2] * Math.sin(q[3])); c.arc(q[0], q[1], q[2], q[3], q[4]); } });
          c.stroke(); c.restore();
        },
        dots(pts, r, col, a) {
          if (!pts.length) return;
          const rr = Math.max(r, screen ? 0.55 / k : 0);
          c.save(); c.fillStyle = col || P.ink; c.globalAlpha = a != null ? a : 1; c.beginPath();
          pts.forEach(p => { c.moveTo(p[0] + rr, p[1]); c.arc(p[0], p[1], rr, 0, TAU); });
          c.fill(); c.restore();
        },
        crosses(pts, s, o) {
          const segs = [];
          pts.forEach(p => { segs.push([p[0] - s, p[1], p[0] + s, p[1]], [p[0], p[1] - s, p[0], p[1] + s]); });
          g.lines(segs, o);
        },
        // text: size in mm (cap-to-descender em), o: {size, align, base, bold, italic, c, rot (degrees), serif, a,
        // free (the text is the user's own: not translated)}
        // In French or Spanish the text is translated here; a translation longer than the English is set smaller
        // (down to 62%) so it keeps the space the English had.
        text(str, x, y, o) {
          o = o || {};
          if (str == null || str === '') return;
          const tt = o.free ? { s: String(str), k: 1 } : trFit(str);
          str = tt.s;
          str = readLeft(str);
          let size = (o.size || 3) * tt.k;
          if (grow) { if (grow.by) size *= grow.by[grow.n++] || 1; else grow.tag = grow.n++; }
          c.save();
          c.fillStyle = o.c || P.textCol;
          c.globalAlpha = o.a != null ? o.a : 1;
          c.font = `${o.italic ? 'italic ' : ''}${o.bold ? 'bold ' : ''}${size}px ${o.serif ? 'Georgia, serif' : 'Helvetica, Arial, sans-serif'}`;
          c.textAlign = o.align || 'left';
          c.textBaseline = o.base || 'alphabetic';
          if (o.rot) { c.translate(x, y); c.rotate(o.rot * DEG); x = 0; y = 0; }
          // a halo (o.halo = its colour) keeps text readable over busy lines: the text drawn round about in that colour first
          I18N.rawRun(() => {
            if (o.halo) { const f = c.fillStyle, d = size * 0.09; c.fillStyle = o.halo; for (let k = 0; k < 8; k++) c.fillText(String(str), x + d * Math.cos(k * Math.PI / 4), y + d * Math.sin(k * Math.PI / 4)); c.fillStyle = f; }
            c.fillText(String(str), x, y);
          });
          if (grow) grow.tag = null;
          c.restore();
        },
        // the width the text will take when drawn (translated and fitted as text() does)
        textWidth(str, size) { const tt = trFit(str); return pdfTextWidth(tt.s) * (size || 3) * tt.k / 1000; },
        layer(name, fn) {
          c.save();
          if (c.beginLayer) c.beginLayer(name);
          try { fn(); } finally { if (c.endLayer) c.endLayer(); c.restore(); }
        },
        clip(x, y, w, h, fn) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); try { fn(); } finally { c.restore(); } },
        picture(img, m, x, y, w, h, slice) { // a teacher's own picture, placed by the matrix m; slice: it fills the box and is cut to it
          const k = slice ? Math.max(w / img.width, h / img.height) : 0, pw = k ? img.width * k : w, ph = k ? img.height * k : h;
          c.save(); c.transform(m[0], m[1], m[2], m[3], m[4], m[5]); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(img, x + (w - pw) / 2, y + (h - ph) / 2, pw, ph); c.restore();
        },
        clipPoly(rings, fn) { c.save(); c.beginPath(); rings.forEach(pts => { pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); }); c.clip(); try { fn(); } finally { c.restore(); } },
        clipCircle(cx, cy, r, fn) { c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip(); try { fn(); } finally { c.restore(); } },
        // ---- composite helpers ----
        // Square / rectangular grid fitted to whole cells inside A. o: every, everyY, minor{}, major{}, align, wholeMajor, noBorder
        grid(A, dx, dy, o) {
          o = o || {};
          const every = o.every || 0, everyY = o.everyY != null ? o.everyY : every;
          let nx = Math.floor(A.w / dx + 1e-6), ny = Math.floor(A.h / dy + 1e-6);
          if (o.wholeMajor && every > 0 && nx >= every) nx -= nx % every;
          if (o.wholeMajor && everyY > 0 && ny >= everyY) ny -= ny % everyY;
          if (o.nx) nx = Math.min(nx, o.nx);
          if (o.ny) ny = Math.min(ny, o.ny);
          if (nx < 1 || ny < 1 || nx > 4000 || ny > 4000) return { nx: 0, ny: 0, x0: A.x, y0: A.y, w: 0, h: 0, dx, dy };
          const w = nx * dx, h = ny * dy;
          const x0 = o.align === 'start' ? A.x : A.x + (A.w - w) / 2;
          const y0 = o.align === 'start' ? A.y : A.y + (A.h - h) / 2;
          const minor = [], major = [];
          for (let i = 0; i <= nx; i++) {
            const x = x0 + i * dx, isMaj = (every > 0 && i % every === 0) || (!o.noBorder && o.border && (i === 0 || i === nx));
            (isMaj ? major : minor).push([x, y0, x, y0 + h]);
          }
          for (let j = 0; j <= ny; j++) {
            const y = y0 + j * dy, isMaj = (everyY > 0 && j % everyY === 0) || (!o.noBorder && o.border && (j === 0 || j === ny));
            (isMaj ? major : minor).push([x0, y, x0 + w, y]);
          }
          g.layer('Minor lines', () => g.lines(minor, o.minor));
          g.layer('Major lines', () => g.lines(major, o.major || o.minor));
          return { nx, ny, x0, y0, w, h, dx, dy };
        },
        dotGrid(A, dx, dy, r, col, o) {
          o = o || {};
          const nx = Math.floor(A.w / dx + 1e-6), ny = Math.floor(A.h / dy + 1e-6);
          if (nx < 0 || ny < 0 || nx * ny > 400000) return { nx: 0, ny: 0 };
          const x0 = A.x + (A.w - nx * dx) / 2, y0 = A.y + (A.h - ny * dy) / 2;
          const pts = [], big = [];
          for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
            const p = [x0 + i * dx, y0 + j * dy];
            (o.every && i % o.every === 0 && j % o.every === 0 ? big : pts).push(p);
          }
          g.layer('Dots', () => { g.dots(pts, r, col); if (big.length) g.dots(big, o.bigR || r * 1.8, o.bigCol || col); });
          return { nx, ny, x0, y0, dx, dy };
        },
        // Horizontal rules from A.y + first, spaced s; returns the y positions
        rules(A, s, o, first) {
          const ys = [];
          for (let y = A.y + (first != null ? first : s); y <= A.y + A.h + 1e-6; y += s) ys.push(y);
          g.lines(ys.map(y => [A.x, y, A.x + A.w, y]), o);
          return ys;
        },
        // A labelled box: label in small text at the top left
        box(x, y, w, h, label, o) {
          o = o || {};
          g.rect(x, y, w, h, o.line || { c: P.ink2, w: 0.3 }, o.fill);
          if (label) g.text(label, x + 1.5, y + (o.size || 2.6) + 1, { size: o.size || 2.6, c: o.tc || P.textCol, bold: o.bold });
          if (o.lines) { const s = o.lines; const ys = []; for (let yy = y + (o.first || s + 2); yy < y + h - 1; yy += s) ys.push([x + 2, yy, x + w - 2, yy]); g.lines(ys, o.lineStyle || { c: P.ink, w: 0.15 }); }
        },
        // "Label: ________" field
        field(x, y, w, label, o) {
          o = o || {};
          const size = o.size || 3;
          g.text(label, x, y, { size, c: P.textCol });
          const lx = x + g.textWidth(label, size) + 1.5;
          g.line(lx, y + 0.6, x + w, y + 0.6, o.line || { c: P.ink2, w: 0.2 });
        },
        // Table: cols = [{label, w (relative)}]; rows of height rowH below a header of height headH
        table(A, cols, rowH, headH, o) {
          o = o || {};
          const total = cols.reduce((s, cl) => s + (cl.w || 1), 0);
          const xs = [A.x];
          cols.forEach(cl => xs.push(xs[xs.length - 1] + A.w * (cl.w || 1) / total));
          const nRows = o.rows ? o.rows : Math.max(0, Math.floor((A.h - headH) / rowH + 1e-6));
          const h = headH + nRows * rowH;
          if (o.headFill) g.fillRect(A.x, A.y, A.w, headH, o.headFill, 1);
          if (o.zebra) for (let r = 1; r < nRows; r += 2) g.fillRect(A.x, A.y + headH + r * rowH, A.w, rowH, o.zebra, 1);
          const segs = [];
          for (let r = 0; r <= nRows; r++) segs.push([A.x, A.y + headH + r * rowH, A.x + A.w, A.y + headH + r * rowH]);
          g.lines(segs, o.rowLine || { c: P.ink, w: 0.15 });
          g.lines(xs.slice(1, -1).map(x => [x, A.y, x, A.y + h]), o.colLine || { c: P.ink2, w: 0.25 });
          g.rect(A.x, A.y, A.w, h, o.border || { c: P.ink2, w: 0.35 });
          const ts = o.size || Math.min(3, headH * 0.42);
          cols.forEach((cl, i) => {
            if (!cl.label) return;
            g.text(cl.label, (xs[i] + xs[i + 1]) / 2, A.y + headH / 2, { size: ts, align: 'center', base: 'middle', bold: true, c: P.textCol });
          });
          return { xs, nRows, h, y0: A.y + headH };
        }
      };
      return g;
    }

    // ---- page furniture ----
    function drawPaperHeader(g, P, A, tpl, pageIdx) {
      const own = !!((P.title && P.title.trim()) || tpl.lang);
      // a template for one language keeps its name (an English one takes the English spelling chosen)
      const title = (P.title && P.title.trim()) || (tpl.lang === 'en' ? TX(tpl.name) : tpl.name);
      let h = 0;
      g.layer('Header', () => {
        if (P.header === 'title' || P.header === 'full') {
          g.text(title, A.x + A.w / 2, A.y + 5, { size: 5, bold: true, align: 'center', c: P.textCol, free: own });
          h = 8.5;
        }
        if (P.header === 'nameDate' || P.header === 'full') {
          const y = A.y + h + 5;
          g.field(A.x, y, A.w * 0.62 - 4, 'Name', { size: 3.2 });
          g.field(A.x + A.w * 0.65, y, A.w * 0.35, 'Date', { size: 3.2 });
          h += 8.5;
        }
        if (h) g.line(A.x, A.y + h - 1.2, A.x + A.w, A.y + h - 1.2, { c: P.ink2, w: 0.3 });
      });
      return h + 2;
    }
    function drawScaleRuler(g, P, A) {
      const y = A.y + A.h - 7.5, x0 = A.x;
      g.layer('Scale ruler', () => {
        const segs = [];
        if (P.units === 'in') {
          const L = 4 * IN_MM;
          for (let i = 0; i <= 64; i++) { const x = x0 + i * IN_MM / 16, t = i % 16 === 0 ? 3.2 : (i % 8 === 0 ? 2.4 : (i % 4 === 0 ? 1.8 : (i % 2 === 0 ? 1.3 : 0.9))); segs.push([x, y, x, y + t]); }
          segs.push([x0, y, x0 + L, y]);
          g.lines(segs, { c: '#222222', w: 0.15, abs: true });
          for (let i = 0; i <= 4; i++) g.text(String(i), x0 + i * IN_MM, y + 6, { size: 2.2, align: 'center', c: '#222222' });
          g.text('Scale check: this ruler measures exactly 4 in when printed at 100%', x0 + L + 4, y + 3.5, { size: 2.3, c: '#222222' });
        } else {
          for (let i = 0; i <= 100; i++) { const x = x0 + i, t = i % 10 === 0 ? 3.2 : (i % 5 === 0 ? 2.2 : 1.3); segs.push([x, y, x, y + t]); }
          segs.push([x0, y, x0 + 100, y]);
          g.lines(segs, { c: '#222222', w: 0.12, abs: true });
          for (let i = 0; i <= 10; i++) g.text(String(i), x0 + i * 10, y + 6, { size: 2.2, align: 'center', c: '#222222' });
          g.text('cm  Scale check: this ruler measures exactly 100 mm when printed at 100%', x0 + 104, y + 3.5, { size: 2.3, c: '#222222' });
        }
      });
    }

    // what the teacher typed in a French or Spanish sheet is drawn as it is: the whole text and its pieces
    function keepTyped(v) {
      I18N.mark(v);
      // each line or item, also without its marks (" *1.6", "[draw]"), its label ("Reason: …") or its time ("8:30 …")
      const forms = x => {
        x = x.trim(); const bare = x.replace(/\s*\[[a-z]+\]/g, '').replace(/\s*\*[\d,.\s]*$/, '').trim();
        return [x, bare, x.replace(/^[^:]*:\s*/, ''), bare.replace(/^[^:]*:\s*/, ''), bare.replace(/^\d{1,2}(\s*h\s*(\d{2})?|[:.]\d{2})?\s*/, ''), x.replace(/\s*\[[a-z]+\]/g, ''), x.replace(/\s*\[[a-z]+\]/g, '').replace(/^[^:]*:\s*/, '')];
      };
      v.split(/[\n;]+/).forEach(x => forms(x).forEach(y => I18N.mark(y)));
      v.split(/[\n,;:]+| = /).forEach(x => { x = x.trim(); I18N.mark(x); if (/[-·]/.test(x)) I18N.mark(x.replace(/[-·]/g, '')); });
    }
    // Draws one page of a template at (0,0) in mm. Returns the template's maths/info text.
    // A template made for one language (tpl.lang) draws its page in that language whatever the menu says;
    // a template with its own language setting says which with tpl.langOf(P)
    function drawPaperPage(c, tpl, P, pageIdx, opts) {
      const lang = tpl.langOf ? tpl.langOf(P) : tpl.lang;
      const run = () => {
        if (tpl.lang && tpl.lang !== 'en') { for (const k in P) if (typeof P[k] === 'string' && P[k].length < 8000) keepTyped(P[k]); }
        else {
          // a text setting still at its English default is drawn in the sheet's language (in English, its spelling): translated whole, then kept as it is
          let Q = null;
          for (const p of tpl.params) {
            if (p.type !== 'text' || typeof p.def !== 'string' || !p.def || P[p.k] !== p.def) continue;
            const t = I18N.asTyped(p.def);
            if (t !== p.def) { Q = Q || Object.assign({}, P); Q[p.k] = t; keepTyped(t); }
          }
          if (Q) P = Q;
        }
        return drawPaperPageIn(c, tpl, P, pageIdx, opts);
      };
      // English: the words of text the user typed on this page keep their spelling (only the app's own words are respelled)
      const typed = () => (tpl.params || []).filter(p => p.type === 'text' && typeof P[p.k] === 'string' && P[p.k] && P[p.k] !== p.def).map(p => P[p.k]);
      const go = () => (I18N.cur === 'en' ? I18N.typedWords(typed(), run) : run());
      const all = () => { if (!(opts && opts.bare) && SHEET_PAGES.drawMore(c, tpl, P, pageIdx || 0, opts)) return ''; const told = go(); if (!(opts && opts.bare)) SHEET_PAGES.drawTyped(c, tpl, P, pageIdx || 0, opts); return told; }; // V11.7: what was typed in the blanks of this page
      return lang ? I18N.withLang(lang, all) : all();
    }
    function drawPaperPageIn(c, tpl, P, pageIdx, opts) {
      opts = opts || {};
      const big = +P.pgEnlarge || 1; if (big !== 1) P = Object.assign({}, P, { pgEnlarge: '1', ruler: false });
      const [W, H] = pageDims(P), least = (+P.least || 0) * PT;
      let grow = opts.grow, info = '';
      if (least && !grow) {
        const all = growWords([tpl.id, pageIdx, I18N.cur, I18N.menu, JSON.stringify(P)].join('|'), W, H, least, (pen, notes) => { try { drawPaperPageIn(pen, tpl, P, pageIdx, { k: opts.k, grow: notes }); } catch (e) { console.error(e); } });
        grow = { by: all.by, left: all.left, n: 0 };
      }
      const g = makePen(c, (opts.k || 1) * big, P, !!opts.screen, grow);
      c.save();
      if (big !== 1) c.scale(big, big);
      if (opts.screen || P.fillPaper) g.layer('Paper colour', () => g.fillRect(0, 0, W, H, P.paper, 1));
      let A = { x: +P.ml, y: +P.mt, w: W - P.ml - P.mr, h: H - P.mt - P.mb };
      if (A.w < 10 || A.h < 10) A = { x: 2, y: 2, w: W - 4, h: H - 4 };
      if (P.header && P.header !== 'none' && !tpl.noHeader) { const hh = drawPaperHeader(g, P, A, tpl, pageIdx); A.y += hh; A.h -= hh; }
      if (P.pgLead && tpl.how) { const lh = drawPageLead(g, P, A, tpl); A.y += lh; A.h -= lh; }
      if (P.ruler) { drawScaleRuler(g, P, A); A.h -= 10; }
      const caption = P.pgAbout && tpl.about ? pageCaption(g, P, A, tpl, H) : null; if (caption) A.h -= caption[0];
      const n = pageCount(tpl, P);
      const own = ownPages(tpl, P), shows = tpl.examples && P.pgExample && P.pgExample !== 'none';
      let local = (pageIdx || 0) % own, Q = P;
      if (shows) {
        if (local) local--; else { // the sheet with its first settings, filled in
          Q = Object.assign({}, P); const D = templateDefaults(tpl); tpl.params.forEach(p => { Q[p.k] = p.type === 'text' && typeof p.def === 'string' ? I18N.asTyped(p.def) : D[p.k]; });
          g.ex = exampleTexts(tpl, P.pgExample); g.text('Example', A.x + A.w, A.y - 2, { size: 4, bold: true, italic: true, align: 'right', c: EXAMPLE_INK });
        }
      }
      try {
        info = tpl.draw(g, Q, A, local, { W, H, pageIdx: pageIdx || 0, pages: n }) || '';
      } catch (err) {
        console.error('Template failed', tpl.id, err);
        info = 'This template could not be drawn with these settings: ' + err.message;
      }
      if (caption) caption[1]();
      if (P.footer) {
        const fy = H - Math.max(3, Math.min(P.mb, 12) / 2);
        const own = (P.title && P.title.trim()) || (tpl.lang && tpl.lang !== 'en' ? tpl.name : TX(tpl.name));
        g.layer('Footer', () => g.text(own + '  •  ' + TX('page {1} of {2}', (pageIdx || 0) + 1, n), W / 2, fy, { size: 2.4, align: 'center', base: 'middle', c: P.textCol, free: true }));
      }
      c.restore();
      if (grow && grow.left) info = I18N.mark((TX(info) + ' ' + TX('{1} small words or numbers stay under {2} points: there is no room for them to grow.', grow.left, P.least)).trim());
      if (big !== 1) info = I18N.mark((TX(info) + ' ' + TX('The page is enlarged to {1} %, so everything measured on it is larger too.', Math.round(big * 100))).trim());
      return info;
    }

    // ---- screen view ----
    let PAPER_INFO = '';
    function paperView() {
      const tpl = currentTemplate(), P = getPaperParams(tpl);
      const [W, H] = pageDims(P);
      const availW = Math.max(60, state.viewW - 48), availH = Math.max(60, state.viewH - 150);
      const fit = Math.max(0.05, Math.min(availW / W, availH / H));
      const k = fit * state.paper.zoom;
      const ox = (state.viewW - W * k) / 2 + state.paper.panX;
      const oy = 18 + (availH + 6 - H * k) / 2 + state.paper.panY;
      return { k, ox, oy, W, H, fit, tpl, P };
    }
    function drawPaperScreen(c) {
      const v = paperView();
      c.save();
      c.fillStyle = 'rgba(60, 40, 20, 0.25)';
      c.fillRect(v.ox + 4, v.oy + 5, v.W * v.k, v.H * v.k);
      c.translate(v.ox, v.oy);
      c.scale(v.k, v.k);
      c.beginPath(); c.rect(0, 0, v.W, v.H); c.clip();
      const n = pageCount(v.tpl, v.P);
      if (state.paper.pageIdx >= n) state.paper.pageIdx = n - 1;
      PAPER_INFO = drawPaperPage(c, v.tpl, v.P, state.paper.pageIdx, { screen: true, k: v.k });
      drawPageNotes(c, v.tpl.id, state.paper.pageIdx);   // V8.1: the notes, on a layer of their own
      c.restore();
      c.save();
      c.strokeStyle = 'rgba(80, 55, 25, 0.6)'; c.lineWidth = 1;
      c.strokeRect(v.ox, v.oy, v.W * v.k, v.H * v.k);
      c.restore();
    }

    // ---- shared geometry helpers for templates ----
    function hexPoints(cx, cy, r, pointy) {
      const pts = [];
      for (let i = 0; i < 6; i++) { const a = (pointy ? -90 : 0) * DEG + i * 60 * DEG; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
      return pts;
    }
    // Hex cell centres covering A; r = centre-to-corner. Returns [{x, y, col, row}]
    function hexCentres(A, r, pointy, whole) {
      const out = [];
      if (!(r > 0.3)) return out;
      if (pointy) {
        const w = SQRT3 * r, vs = 1.5 * r;
        const cols = Math.floor((A.w - (whole ? w / 2 : 0)) / w + 1e-6), rows = Math.floor((A.h - (whole ? r / 2 : 0)) / vs + 1e-6);
        const x0 = A.x + w / 2, y0 = A.y + r;
        for (let j = 0; j < rows && out.length < 60000; j++) for (let i = 0; i < cols; i++) {
          const x = x0 + i * w + (j % 2 ? w / 2 : 0), y = y0 + j * vs;
          if (whole && (x + w / 2 > A.x + A.w + 1e-6 || y + r > A.y + A.h + 1e-6)) continue;
          out.push({ x, y, col: i, row: j });
        }
      } else {
        const hs = 1.5 * r, h = SQRT3 * r;
        const cols = Math.floor((A.w - (whole ? r / 2 : 0)) / hs + 1e-6), rows = Math.floor((A.h - (whole ? h / 2 : 0)) / h + 1e-6);
        const x0 = A.x + r, y0 = A.y + h / 2;
        for (let i = 0; i < cols && out.length < 60000; i++) for (let j = 0; j < rows; j++) {
          const x = x0 + i * hs, y = y0 + j * h + (i % 2 ? h / 2 : 0);
          if (whole && (x + r > A.x + A.w + 1e-6 || y + h / 2 > A.y + A.h + 1e-6)) continue;
          out.push({ x, y, col: i, row: j });
        }
      }
      return out;
    }
    // Clip a segment to a rectangle (Liang–Barsky). Returns null or [x1,y1,x2,y2]
    function clipSeg(x1, y1, x2, y2, A) {
      let t0 = 0, t1 = 1;
      const dx = x2 - x1, dy = y2 - y1;
      const p = [-dx, dx, -dy, dy], q = [x1 - A.x, A.x + A.w - x1, y1 - A.y, A.y + A.h - y1];
      for (let i = 0; i < 4; i++) {
        if (Math.abs(p[i]) < 1e-12) { if (q[i] < 0) return null; }
        else { const r = q[i] / p[i]; if (p[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } }
      }
      return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
    }
    // Lines through a rectangle at angle a (degrees from +x), spacing s, through point (ox, oy)
    function angledLines(A, angDeg, s, ox, oy) {
      const a = angDeg * DEG, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
      const cx = ox != null ? ox : A.x + A.w / 2, cy = oy != null ? oy : A.y + A.h / 2;
      const R = Math.hypot(A.w, A.h) + Math.hypot(cx - A.x - A.w / 2, cy - A.y - A.h / 2);
      const n = Math.ceil(R / s);
      const out = [];
      for (let i = -n; i <= n; i++) {
        const px = cx + nx * i * s, py = cy + ny * i * s;
        const sg = clipSeg(px - dx * R, py - dy * R, px + dx * R, py + dy * R, A);
        if (sg) out.push(sg);
      }
      return out;
    }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function centredBox(A, w, h) { return { x: A.x + (A.w - w) / 2, y: A.y + (A.h - h) / 2, w, h }; }
    // Lay out n cells of aspect (w/h) with gap in A: choose cols × rows to make cells as large as possible
    function fitCells(A, count, aspect, gap, cols) {
      let best = null;
      for (let c = 1; c <= count; c++) {
        if (cols && c !== cols) continue;
        const r = Math.ceil(count / c);
        const cw = (A.w - gap * (c - 1)) / c, ch = (A.h - gap * (r - 1)) / r;
        let w = cw, h = cw / aspect;
        if (h > ch) { h = ch; w = ch * aspect; }
        if (w > 0 && (!best || w * h > best.w * best.h)) best = { cols: c, rows: r, w, h };
      }
      if (!best) return [];
      const totW = best.cols * best.w + gap * (best.cols - 1), totH = best.rows * best.h + gap * (best.rows - 1);
      const x0 = A.x + (A.w - totW) / 2, y0 = A.y + (A.h - totH) / 2;
      const cells = [];
      for (let i = 0; i < count; i++) {
        const cc = i % best.cols, rr = Math.floor(i / best.cols);
        cells.push({ x: x0 + cc * (best.w + gap), y: y0 + rr * (best.h + gap), w: best.w, h: best.h, i });
      }
      return cells;
    }
    // Inverse of the standard normal distribution (Acklam's rational approximation)
    function normInv(p) {
      const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
      const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
      const cc = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
      const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
      const pl = 0.02425;
      if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((cc[0] * q + cc[1]) * q + cc[2]) * q + cc[3]) * q + cc[4]) * q + cc[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((cc[0] * q + cc[1]) * q + cc[2]) * q + cc[3]) * q + cc[4]) * q + cc[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      const q = p - 0.5, r = q * q;
      return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    }
    // Smooth value noise for contour paper and flow lines
    function makeNoise(seed) {
      const rnd = makeRng(seed);
      const N = 64, tab = [];
      for (let i = 0; i < N * N; i++) tab.push(rnd());
      const at = (i, j) => tab[((i % N) + N) % N + (((j % N) + N) % N) * N];
      const sm = t => t * t * (3 - 2 * t);
      const base = (x, y) => {
        const i = Math.floor(x), j = Math.floor(y), fx = sm(x - i), fy = sm(y - j);
        const a = at(i, j), b = at(i + 1, j), c2 = at(i, j + 1), d = at(i + 1, j + 1);
        return a + (b - a) * fx + (c2 - a) * fy + (a - b - c2 + d) * fx * fy;
      };
      return (x, y, oct) => { let s = 0, amp = 1, f = 1, tot = 0; for (let o = 0; o < (oct || 4); o++) { s += amp * base(x * f, y * f); tot += amp; amp *= 0.5; f *= 2.03; } return s / tot; };
    }
    // Marching squares: field f(x, y) sampled on an nx × ny grid over A; returns line segments for level L
    function contourSegs(f, A, nx, ny, levels) {
      const vals = [];
      const dx = A.w / nx, dy = A.h / ny;
      for (let j = 0; j <= ny; j++) { const row = []; for (let i = 0; i <= nx; i++) row.push(f(A.x + i * dx, A.y + j * dy)); vals.push(row); }
      const out = levels.map(() => []);
      levels.forEach((L, li) => {
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const v = [vals[j][i], vals[j][i + 1], vals[j + 1][i + 1], vals[j + 1][i]];
          const P0 = [[A.x + i * dx, A.y + j * dy], [A.x + (i + 1) * dx, A.y + j * dy], [A.x + (i + 1) * dx, A.y + (j + 1) * dy], [A.x + i * dx, A.y + (j + 1) * dy]];
          const pts = [];
          for (let e = 0; e < 4; e++) {
            const a = v[e], b = v[(e + 1) % 4];
            if ((a < L) !== (b < L)) { const t = (L - a) / (b - a); pts.push([P0[e][0] + t * (P0[(e + 1) % 4][0] - P0[e][0]), P0[e][1] + t * (P0[(e + 1) % 4][1] - P0[e][1])]); }
          }
          if (pts.length === 2) out[li].push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]);
          else if (pts.length === 4) out[li].push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]], [pts[2][0], pts[2][1], pts[3][0], pts[3][1]]);
        }
      });
      return out;
    }
    const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
