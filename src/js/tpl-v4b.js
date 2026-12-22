    /**
     * V4 TEMPLATES (part B): lined writing, calligraphy, writing, music, crafts, beading,
     * weaving, mosaic and mandala. Numbers 152 and 211–249.
     */
    {
      const thin = P => ({ c: P.ink, w: 0.15 }), heavy = P => ({ c: P.ink2, w: 0.3 }), grey = { c: '#bbbbbb', w: 0.12 }, RED = '#c0504d';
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
      const ruled = (g, R, sp, o, first) => { const s = []; for (let y = R.y + (first == null ? sp : first); y <= R.y + R.h + 1e-6; y += sp) s.push([R.x, y, R.x + R.w, y]); g.lines(s, o); return s.length; };
      const list = s => String(s || '').split(/\s*[,\n]\s*/).filter(Boolean);
      // Boxes with a heading and ruled lines, laid out in columns; items: [label, weight]
      function fieldBoxes(g, P, A, items, cols, lineSp, gap) {
        gap = gap == null ? 4 : gap; const per = Math.ceil(items.length / cols), cw = (A.w - gap * (cols - 1)) / cols;
        for (let c = 0; c < cols; c++) {
          const mine = items.slice(c * per, (c + 1) * per), tot = mine.reduce((s, it) => s + (it[1] || 1), 0); let y = A.y;
          mine.forEach(([label, wt]) => {
            const h = (A.h - gap * (mine.length - 1)) * (wt || 1) / tot, x = A.x + c * (cw + gap);
            g.rect(x, y, cw, h, heavy(P)); g.fillRect(x, y, cw, 6, '#f0f0f0', 1); g.text(label, x + 2, y + 4.2, { size: 2.8, bold: true });
            if (lineSp) ruled(g, { x: x + 2, y: y + 6, w: cw - 4, h: h - 7 }, lineSp, grey);
            y += h + gap;
          });
        }
      }
      // Greek key (meander) along a band: period 4u, height 4u
      function meander(g, x0, x1, y, u, o) {
        const pts = []; const per = [[0, 4], [0, 0], [3, 0], [3, 3], [2, 3], [2, 1], [1, 1], [1, 4]];
        for (let x = x0; x + 4 * u <= x1 + 1e-6; x += 4 * u) per.forEach(([a, b]) => pts.push([x + a * u, y + b * u]));
        if (pts.length) { pts.push([pts[pts.length - 1][0] + 3 * u, y + 4 * u]); g.poly(pts, o, false); }
      }
      function offsetPoly(pts, d) {
        const n = pts.length, A2 = pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), sg = A2 > 0 ? 1 : -1, L = [];
        for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nx = sg * dy / l, ny = -sg * dx / l; L.push([[p[0] + nx * d, p[1] + ny * d], [dx, dy]]); }
        return L.map((l1, i) => { const l0 = L[(i + n - 1) % n], [[ax, ay], [adx, ady]] = l0, [[bx, by], [bdx, bdy]] = l1, den = adx * bdy - ady * bdx; if (Math.abs(den) < 1e-9) return [bx, by]; const t = ((bx - ax) * bdy - (by - ay) * bdx) / den; return [ax + adx * t, ay + ady * t]; });
      }
      const regPoly = (cx, cy, r, n, rotDeg) => Array.from({ length: n }, (_, i) => { const a = (rotDeg + i * 360 / n) * DEG; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

      /* -------------------------------- LINED WRITING -------------------------------- */
      defTemplate(211, 'primary-journal', 'Primary journal (date, picture box, skip lines)', 'Lined writing',
        'An early-years journal page: a date line, a picture box at the top or bottom, and writing lines with an optional skipped row between them.',
        [pSel('boxAt', 'Picture box', 'top', [['top', 'At the top'], ['bottom', 'At the bottom'], ['none', 'No box']]), pNum('boxPct', 'Box share of the page', 40, 15, 70, 1, '%'),
          pLen('xu', 'Letter body height', 7, 4, 16), pBool('skipRow', 'Leave an empty row between writing rows', true), pBool('dateLine', 'Date line', true)],
        (g, P, A0) => {
          let A = A0; if (P.dateLine) { g.field(A.x, A.y + 6, A.w * 0.5, 'Date', { size: 3.4 }); A = { x: A.x, y: A.y + 10, w: A.w, h: A.h - 10 }; }
          const bh = P.boxAt === 'none' ? 0 : A.h * P.boxPct / 100, Ly = P.boxAt === 'top' ? A.y + bh + 4 : A.y, Lh = A.h - bh - (bh ? 4 : 0);
          if (bh) g.rect(A.x, P.boxAt === 'top' ? A.y : A.y + A.h - bh, A.w, bh, { c: P.ink2, w: 0.4 });
          const u = P.xu, step = (P.skipRow ? 4 : 3) * u; let y = Ly + u, rows = 0;
          while (y + 2 * u <= Ly + Lh + 1e-6) { g.hline(A.x, A.x + A.w, y, { c: P.ink2, w: 0.3 }); g.hline(A.x, A.x + A.w, y + u, { c: P.ink, w: 0.2, dash: [1.4, 1] }); g.hline(A.x, A.x + A.w, y + 2 * u, { c: '#d9342b', w: 0.35 }); y += step; rows++; }
          return `${rows} writing rows.`;
        });
      defTemplate(212, 'bordered-letter', 'Bordered letter paper', 'Lined writing',
        'Lined writing paper inside a decorative border: double rule, Greek key, dots, corner arcs or a wave.',
        [pSel('border', 'Border', 'key', [['double', 'Double rule'], ['key', 'Greek key'], ['dots', 'Dots'], ['corners', 'Corner quarter-circles'], ['wave', 'Wave']]), pLen('bw', 'Border width', 8, 4, 20), pLen('lsp', 'Line spacing', 8, 5, 14), pBool('heading', 'Space for a heading or date at the top', true)],
        (g, P, A) => {
          const b = P.bw, o = { c: P.ink2, w: 0.35 };
          g.rect(A.x, A.y, A.w, A.h, o); g.rect(A.x + b, A.y + b, A.w - 2 * b, A.h - 2 * b, o);
          if (P.border === 'double') g.rect(A.x + b * 0.3, A.y + b * 0.3, A.w - b * 0.6, A.h - b * 0.6, thin(P));
          else if (P.border === 'key') { const u = b / 5, y1 = A.y + u * 0.5, y2 = A.y + A.h - b + u * 0.5; meander(g, A.x + b, A.x + A.w - b, y1, u, o); meander(g, A.x + b, A.x + A.w - b, y2, u, o); g.clip(A.x, A.y + b, b, A.h - 2 * b, () => { const s = []; for (let y = A.y + b; y < A.y + A.h - b; y += b) s.push([A.x, y, A.x + b, y]); g.lines(s, thin(P)); }); g.clip(A.x + A.w - b, A.y + b, b, A.h - 2 * b, () => { const s = []; for (let y = A.y + b; y < A.y + A.h - b; y += b) s.push([A.x + A.w - b, y, A.x + A.w, y]); g.lines(s, thin(P)); }); }
          else if (P.border === 'dots') { const pts = [], st = b * 0.6; for (let x = A.x + b / 2; x <= A.x + A.w - b / 2 + 1e-6; x += st) pts.push([x, A.y + b / 2], [x, A.y + A.h - b / 2]); for (let y = A.y + b / 2 + st; y < A.y + A.h - b / 2 - 1e-6; y += st) pts.push([A.x + b / 2, y], [A.x + A.w - b / 2, y]); g.dots(pts, b * 0.12, P.ink2); }
          else if (P.border === 'corners') [[A.x, A.y, 0], [A.x + A.w, A.y, 0.5], [A.x + A.w, A.y + A.h, 1], [A.x, A.y + A.h, 1.5]].forEach(([cx, cy, k]) => { for (let r = b * 0.5; r <= b * 2.5; r += b * 0.5) g.arc(cx, cy, r, k * Math.PI, (k + 0.5) * Math.PI, thin(P)); });
          else { const per = b * 2; [A.y + b / 2, A.y + A.h - b / 2].forEach(yc => { const pts = []; for (let x = A.x; x <= A.x + A.w; x += 0.5) pts.push([x, yc + b * 0.25 * Math.sin(2 * Math.PI * (x - A.x) / per)]); g.poly(pts, o, false); }); }
          const I = { x: A.x + b + 4, y: A.y + b + (P.heading ? 14 : 0), w: A.w - 2 * b - 8, h: A.h - 2 * b - (P.heading ? 14 : 0) - 2 };
          if (P.heading) g.hline(A.x + A.w - b - 4 - A.w * 0.3, A.x + A.w - b - 4, A.y + b + 8, thin(P));
          return `${ruled(g, I, P.lsp, thin(P))} lines.`;
        });
      const CARD_SIZES = { c35: ['3 × 5 in index card', 127, 76.2], c46: ['4 × 6 in card or postcard', 152.4, 101.6], a6: ['A6 card (148 × 105)', 148, 105], a7: ['A7 card (105 × 74)', 105, 74] };
      defTemplate(213, 'index-cards', 'Lined index cards and postcards', 'Lined writing',
        'Index cards (with the red heading line) or postcard backs (message side, address lines, stamp box), as many as fit, with cut marks.',
        [pSel('csize', 'Card size', 'c35', Object.keys(CARD_SIZES).map(k => [k, CARD_SIZES[k][0]])), pSel('ckind', 'Card', 'index', [['index', 'Index card (red top line)'], ['post', 'Postcard back'], ['blank', 'Blank grid card']]), pLen('clsp', 'Line spacing', 6.35, 4, 12)],
        (g, P, A) => {
          const [nm, w0, h0] = CARD_SIZES[P.csize]; let w = w0, h = h0; if (A.w < w || (A.w / w) * (A.h / h) < (A.w / h) * (A.h / w) && Math.floor(A.w / h) * Math.floor(A.h / w) > Math.floor(A.w / w) * Math.floor(A.h / h)) { w = h0; h = w0; }
          const nx = Math.max(1, Math.floor(A.w / w)), ny = Math.max(1, Math.floor(A.h / h)), x0 = A.x + (A.w - nx * w) / 2, y0 = A.y + (A.h - ny * h) / 2;
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
            const x = x0 + i * w, y = y0 + j * h; g.rect(x, y, w, h, { c: '#999999', w: 0.15, dash: [1, 1] });
            if (P.ckind === 'index') { g.hline(x + 3, x + w - 3, y + P.clsp * 1.6, { c: '#d9342b', w: 0.3 }); ruled(g, { x: x + 3, y: y + P.clsp * 1.6, w: w - 6, h: h - P.clsp * 1.6 - 3 }, P.clsp, { c: '#7aa6d8', w: 0.2 }); }
            else if (P.ckind === 'post') { const mx = x + w * 0.55; g.vline(mx, y + 8, y + h - 8, heavy(P)); g.rect(x + w - 25, y + 5, 20, 24, thin(P)); g.text('STAMP', x + w - 15, y + 18, { size: 2.4, align: 'center', c: '#999999' }); for (let k = 0; k < 4; k++) g.hline(mx + 5, x + w - 6, y + h * 0.45 + k * 9, thin(P)); }
            else g.clip(x, y, w, h, () => g.grid({ x, y, w, h }, 5, 5, { minor: { c: '#dddddd', w: 0.1 }, align: 'start' }));
          }
          return `${nx * ny} × ${nm} (${fmtLen(w, P)} × ${fmtLen(h, P)}).`;
        });

      /* --------------------------------- CALLIGRAPHY --------------------------------- */
      defTemplate(214, 'square-kufic', 'Square Kufic grid', 'Calligraphy',
        'The square grid of banna’i (square) Kufic, where letters are built from equal cells: one big square divided into n × n, several per page, with the centre and a frame band marked.',
        [pInt('kn', 'Cells across each square', 15, 5, 41), pInt('kPer', 'Squares per page', 1, 1, 6), pBool('kFrame', 'Mark a one-cell frame band', true), pBool('kCheck', 'Faint chequer (to plan letters and gaps)', false)],
        (g, P, A) => {
          const R = cellsFor(A, P.kPer, 1, 8), n = P.kn;
          R.forEach(r => {
            const c = r.w / n;
            if (P.kCheck) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((i + j) % 2) g.fillRect(r.x + i * c, r.y + j * c, c, c, '#f2f2f2', 1);
            if (P.kFrame) g.rect(r.x + c, r.y + c, r.w - 2 * c, r.w - 2 * c, { c: RED, w: 0.25 });
            g.grid({ x: r.x, y: r.y, w: r.w, h: r.w }, c, c, { minor: thin(P), align: 'start' }); g.rect(r.x, r.y, r.w, r.w, { c: P.ink2, w: 0.5 });
            if (n % 2) g.rect(r.x + (n - 1) / 2 * c, r.y + (n - 1) / 2 * c, c, c, { c: RED, w: 0.3 }); else g.dots([[r.x + r.w / 2, r.y + r.w / 2]], 0.6, RED);
          });
          return `${R.length} square${R.length > 1 ? 's' : ''} of ${n} × ${n} cells.`;
        });
      const ARABIC = { naskh: ['Naskh', 5, 3], thuluth: ['Thuluth', 8, 4], ruqah: ['Ruqʿah', 3, 2], diwani: ['Diwani', 4, 3], nastaliq: ['Nastaʿliq', 3, 3], muhaqqaq: ['Muhaqqaq', 9, 4] };
      defTemplate(215, 'arabic-proportion', 'Arabic script proportion lines (rhombic dots)', 'Calligraphy',
        'Lines for Arabic calligraphy measured in rhombic dots (nuqta) of your pen: the alif height for the chosen script, a dot ladder at the right of every line, and the descender zone.',
        [pSel('script', 'Script', 'naskh', Object.keys(ARABIC).map(k => [k, `${ARABIC[k][0]} (alif ${ARABIC[k][1]} dots)`])), pLen('nib', 'Pen width', 3, 1, 10), pBool('ladder', 'Dot ladder on every line', true)],
        (g, P, A) => {
          const [nm, al, de] = ARABIC[P.script], d = P.nib, lineH = (al + de + 2) * d; let y = A.y + al * d + d, n = 0;
          while (y + de * d <= A.y + A.h + 1e-6) {
            g.hline(A.x, A.x + A.w, y, { c: RED, w: 0.35 }); g.hline(A.x, A.x + A.w - (P.ladder ? 3 * d : 0), y - al * d, thin(P)); g.hline(A.x, A.x + A.w - (P.ladder ? 3 * d : 0), y + de * d, { c: P.ink, w: 0.15, dash: [0.6, 1] });
            if (P.ladder) for (let k = 0; k < al; k++) { const cx = A.x + A.w - d * (k % 2 ? 0.9 : 1.6), cy = y - (k + 0.5) * d; g.poly([[cx, cy - d / 2], [cx + d / 2, cy], [cx, cy + d / 2], [cx - d / 2, cy]], null, true, P.ink2); }
            y += lineH; n++;
          }
          return `${nm}: alif ${al} dots = ${fmtLen(al * d, P)}; ${n} lines.`;
        });
      defTemplate(216, 'devanagari-lines', 'Devanagari practice lines (shirorekha)', 'Calligraphy',
        'Four-zone lines for Devanagari and related scripts: the headline (shirorekha) drawn solid, the body below it, and the zones for the vowel signs above and below.',
        [pLen('dBody', 'Body height (headline to baseline)', 8, 4, 20), pBool('dZones', 'Upper and lower vowel-sign zones', true), pBool('dSq', 'Faint squares (one per letter)', true)],
        (g, P, A) => {
          const h = P.dBody, up = P.dZones ? h * 0.5 : 0, lo = P.dZones ? h * 0.45 : 0, step = up + h + lo + h * 0.6; let y = A.y + up, n = 0;
          while (y + h + lo <= A.y + A.h + 1e-6) {
            if (up) g.hline(A.x, A.x + A.w, y - up, { c: P.ink, w: 0.12, dash: [0.6, 1] });
            g.hline(A.x, A.x + A.w, y, { c: P.ink2, w: 0.55 }); g.hline(A.x, A.x + A.w, y + h, { c: RED, w: 0.3 });
            if (lo) g.hline(A.x, A.x + A.w, y + h + lo, { c: P.ink, w: 0.12, dash: [0.6, 1] });
            if (P.dSq) { const s = []; for (let x = A.x; x <= A.x + A.w + 1e-6; x += h) s.push([x, y, x, y + h]); g.lines(s, grey); }
            y += step; n++;
          }
          return `${n} lines; body ${fmtLen(h, P)}.`;
        });
      defTemplate(217, 'wongoji', 'Wongoji (Korean manuscript paper)', 'Calligraphy',
        'Rows of squares read left to right with a narrow gap between rows, as used for Korean school essays: 200 or 400 squares a page, with the count in the margin.',
        [pInt('wcols', 'Squares per row', 20, 10, 30), pInt('wrows', 'Rows', 10, 5, 25), pNum('wgap', 'Gap between rows (× square)', 0.35, 0.15, 0.8, 0.05, '×'), pCol('wcol', 'Line colour', '#2f8f5b')],
        (g, P, A) => {
          const s = Math.min(A.w / P.wcols, (A.h - 6) / (P.wrows * (1 + P.wgap))), x0 = A.x + (A.w - s * P.wcols) / 2, o = { c: P.wcol, w: 0.2 };
          for (let r = 0; r < P.wrows; r++) { const y = A.y + r * s * (1 + P.wgap); g.grid({ x: x0, y, w: s * P.wcols, h: s }, s, s, { minor: o, align: 'start' }); g.rect(x0, y, s * P.wcols, s, { c: P.wcol, w: 0.35 }); }
          g.rect(x0 - 2, A.y - 2, s * P.wcols + 4, P.wrows * s * (1 + P.wgap) - s * P.wgap + 4, { c: P.wcol, w: 0.5 });
          g.text(`${P.wcols} × ${P.wrows} = ${P.wcols * P.wrows}`, x0 + s * P.wcols, A.y + P.wrows * s * (1 + P.wgap) + 3, { size: 2.6, align: 'right', c: P.wcol });
          return `${P.wcols * P.wrows} squares of ${fmtLen(s, P)}.`;
        });
      defTemplate(218, 'pointed-pen', 'Pointed-pen guide (Copperplate, Spencerian)', 'Calligraphy',
        'Ascender, x-height and descender lines in a chosen ratio, slant lines at 55°, and slanted ovals in the x-height for drills.',
        [pLen('px', 'x-height', 5, 2, 15), pSel('pratio', 'Ratio ascender : x : descender', '3:2:3', [['3:2:3', '3 : 2 : 3 (Copperplate)'], ['3:1:3', '3 : 1 : 3 (Spencerian, small x)'], ['2:1:2', '2 : 1 : 2'], ['1:1:1', '1 : 1 : 1']]), pDeg('pslant', 'Slant (from the baseline)', 55, 45, 90, 1), pLen('pslSp', 'Slant line spacing', 6, 3, 20), pBool('povals', 'Oval drills on the first line', true)],
        (g, P, A) => {
          const [a, xx, d] = P.pratio.split(':').map(Number), u = P.px / xx, asc = a * u, desc = d * u, step = asc + P.px + desc + u; let y = A.y + asc, n = 0;
          const tn = 1 / Math.tan(P.pslant * DEG);
          while (y + P.px + desc <= A.y + A.h + 1e-6) {
            const top = y - asc, bot = y + P.px + desc;
            g.hline(A.x, A.x + A.w, top, thin(P)); g.hline(A.x, A.x + A.w, y, heavy(P)); g.hline(A.x, A.x + A.w, y + P.px, { c: RED, w: 0.3 }); g.hline(A.x, A.x + A.w, bot, thin(P));
            g.clip(A.x, top, A.w, bot - top, () => { const s = []; for (let x = A.x - (bot - top) * tn; x <= A.x + A.w; x += P.pslSp) s.push([x, bot, x + (bot - top) * tn, top]); g.lines(s, { c: '#c9c9c9', w: 0.1 }); });
            if (P.povals && n === 0) { const ry = P.px / 2, rx = ry * 0.55, rot = (90 - P.pslant) * DEG; for (let x = A.x + 4; x < A.x + A.w - 4; x += rx * 3) g.ellipse(x, y + ry, rx, ry, rot, { c: '#7aa6d8', w: 0.2 }); }
            y += step; n++;
          }
          return `${n} lines; ratio ${P.pratio}, slant ${P.pslant}°.`;
        });
      defTemplate(219, 'versal-initial', 'Illuminated initial and manuscript page grid', 'Calligraphy',
        'A page laid out on the Van de Graaf canon (text block 2/3 of the page, margins 1 : 1 : 2 : 2 … ), with writing lines and a gridded box for a versal or illuminated initial.',
        [pInt('initLines', 'Initial height in lines', 4, 2, 10), pLen('vlsp', 'Line spacing', 8, 4, 16), pBool('vCanon', 'Show the canon construction lines', true), pInt('vgrid', 'Grid cells across the initial', 8, 2, 16)],
        (g, P, A) => {
          const W = A.w, H = A.h, bx = A.x + W / 9, by = A.y + H / 9, bw = W * 6 / 9, bh = H * 6 / 9;
          if (P.vCanon) { g.lines([[A.x, A.y, A.x + W, A.y + H], [A.x + W, A.y, A.x, A.y + H], [A.x, A.y + H, A.x + W / 2, A.y], [A.x + W, A.y + H, A.x + W / 2, A.y]], { c: '#dddddd', w: 0.12 }); }
          g.rect(bx, by, bw, bh, heavy(P));
          const k = P.initLines, s = k * P.vlsp; g.rect(bx, by, s, s, { c: RED, w: 0.4 });
          g.clip(bx, by, s, s, () => g.grid({ x: bx, y: by, w: s, h: s }, s / P.vgrid, s / P.vgrid, { minor: { c: '#e2b5b3', w: 0.1 }, align: 'start' }));
          const segs = []; for (let y = by + P.vlsp, i = 1; y <= by + bh + 1e-6; y += P.vlsp, i++) segs.push([i <= k ? bx + s + 2 : bx, y, bx + bw, y]); g.lines(segs, thin(P));
          return `Text block ${fmtLen(bw, P)} × ${fmtLen(bh, P)}; initial ${k} lines (${fmtLen(s, P)}).`;
        });

      /* ------------------------------ WRITING & STORIES ------------------------------ */
      defTemplate(220, 'story-wheel', 'Story wheel (plot in a circle)', 'Writing & stories',
        'A circle cut into labelled slices (setting, characters, problem, events, climax, resolution) with a centre for the title, for planning a story.',
        [pText('slices', 'Slices (commas)', 'Setting, Characters, Problem, Event 1, Event 2, Event 3, Climax, Resolution'), pBool('wLines', 'Writing lines in each slice', true)],
        (g, P, A) => {
          const L = list(P.slices).slice(0, 16), n = Math.max(2, L.length), cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) / 2 - 2, r0 = R * 0.22;
          g.circle(cx, cy, R, { c: P.ink2, w: 0.5 }); g.circle(cx, cy, r0, { c: P.ink2, w: 0.4 });
          const s = []; for (let i = 0; i < n; i++) { const a = (-90 + i * 360 / n) * DEG; s.push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a)]); } g.lines(s, heavy(P));
          if (P.wLines) for (let r = r0 + 9; r < R - 9; r += 7) for (let i = 0; i < n; i++) { const a0 = (-90 + i * 360 / n) * DEG + 3 / r, a1 = (-90 + (i + 1) * 360 / n) * DEG - 3 / r; if (a1 > a0) g.arc(cx, cy, r, a0, a1, grey); }
          L.forEach((t, i) => { const a = (-90 + (i + 0.5) * 360 / n) * DEG; g.text(t, cx + (R - 4) * Math.cos(a), cy + (R - 4) * Math.sin(a), { size: 3, bold: true, align: 'center', base: 'middle' }); });
          g.text('Title', cx, cy - r0 * 0.5, { size: 3, align: 'center', c: '#888888' });
          return `${n} slices.`;
        });
      defTemplate(221, 'word-count-tracker', 'Word-count tracker', 'Writing & stories',
        'One square for every so many words towards your goal, to colour in as you write, with milestones every 10 % and an optional daily log.',
        [pInt('goal', 'Word goal', 50000, 1000, 200000), pInt('perSq', 'Words per square', 500, 50, 5000), pBool('wcLog', 'Daily log table below', true)],
        (g, P, A) => {
          const n = Math.ceil(P.goal / P.perSq), cols = 10, rows = Math.ceil(n / cols), logH = P.wcLog ? Math.min(90, A.h * 0.4) : 0, gh = A.h - logH - (logH ? 6 : 0);
          const s = Math.min(A.w / cols, gh / rows), x0 = A.x + (A.w - s * cols) / 2;
          for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols), x = x0 + c * s, y = A.y + r * s; g.rect(x + 0.4, y + 0.4, s - 0.8, s - 0.8, thin(P)); g.text(String((i + 1) * P.perSq), x + s / 2, y + s / 2, { size: Math.min(2.2, s * 0.22), align: 'center', base: 'middle', c: '#bbbbbb' }); if ((i + 1) % Math.max(1, Math.round(n / 10)) === 0) g.rect(x + 0.4, y + 0.4, s - 0.8, s - 0.8, { c: RED, w: 0.35 }); }
          if (logH) g.table({ x: A.x, y: A.y + A.h - logH, w: A.w, h: logH }, [{ label: 'Date', w: 1 }, { label: 'Words', w: 1 }, { label: 'Total', w: 1 }, { label: 'Notes', w: 3 }], (logH - 8) / 8, 8, { rows: 8, headFill: '#eeeeee' });
          return `${n} squares of ${P.perSq} words.`;
        });
      const WORLD = {
        place: ['Place', [['Name and type', 1], ['Map or sketch', 4], ['Geography and climate', 2], ['People and population', 2], ['Government and law', 2], ['Economy and trade', 2], ['History', 3], ['Landmarks and secrets', 2], ['Story hooks', 2]]],
        culture: ['Culture', [['Name', 1], ['Values and taboos', 2], ['Beliefs and religion', 2], ['Language and names', 2], ['Food, dress and festivals', 2], ['Family and status', 2], ['Arts and crafts', 2], ['Conflicts', 2], ['Symbol or emblem', 3]]],
        magic: ['Magic or technology', [['Name', 1], ['What it can do', 2], ['What it cannot do', 2], ['Cost and limits', 2], ['Who can use it', 2], ['How it is learned', 2], ['How it changed the world', 2], ['Diagram', 4]]],
      };
      defTemplate(222, 'worldbuilding', 'Worldbuilding sheet', 'Writing & stories',
        'A sheet of labelled boxes for building a place, a culture or a magic system for a story or game.',
        [pSel('wsheet', 'Sheet', 'place', Object.keys(WORLD).map(k => [k, WORLD[k][0]])), pInt('wcols2', 'Columns', 2, 1, 3), pLen('wlsp', 'Line spacing', 7, 0, 12)],
        (g, P, A) => { fieldBoxes(g, P, A, WORLD[P.wsheet][1], P.wcols2, P.wlsp); return `${WORLD[P.wsheet][0]} sheet.`; });
      defTemplate(223, 'submission-tracker', 'Submission tracker', 'Writing & stories',
        'A table for keeping track of stories, poems or queries sent to magazines, agents and competitions.',
        [pInt('srows', 'Rows', 20, 5, 40), pBool('sFee', 'Fee and payment columns', true)],
        (g, P, A) => {
          const cols = [{ label: 'Title', w: 2.2 }, { label: 'Market / agent', w: 2.2 }, { label: 'Sent', w: 1 }, { label: 'Reply due', w: 1 }, { label: 'Reply', w: 1.2 }].concat(P.sFee ? [{ label: 'Fee', w: 0.7 }, { label: 'Paid', w: 0.8 }] : []).concat([{ label: 'Notes', w: 2 }]);
          g.table(A, cols, (A.h - 8) / P.srows, 8, { rows: P.srows, headFill: '#eeeeee', zebra: '#f7f7f7' });
          return `${P.srows} rows.`;
        });

      /* ------------------------------------ MUSIC ------------------------------------ */
      defTemplate(224, 'fretboard', 'Fretboard diagrams (whole neck)', 'Music',
        'Long fretboard charts with true fret spacing (each fret 2^(−1/12) of the one before), inlay dots and string names, for scales and arpeggios.',
        [pSel('instr', 'Instrument', 'guitar', [['guitar', 'Guitar (6 strings)'], ['bass', 'Bass (4)'], ['bass5', 'Bass (5)'], ['uke', 'Ukulele (4)'], ['mand', 'Mandolin (4 pairs)'], ['banjo', 'Banjo (5)'], ['g7', '7-string guitar']]), pInt('frets', 'Frets', 15, 5, 24), pInt('necks', 'Charts per page', 5, 1, 10), pBool('fretNums', 'Fret numbers', true), pBool('trueSp', 'True fret spacing (off = even)', true)],
        (g, P, A) => {
          const T = { guitar: 'E A D G B E', bass: 'E A D G', bass5: 'B E A D G', uke: 'G C E A', mand: 'G D A E', banjo: 'D B G D g', g7: 'B E A D G B E' }[P.instr].split(' ').reverse(), ns = T.length;
          const per = A.h / P.necks, nh = Math.min(per - 8, ns * 4.5), x0 = A.x + 8, w = A.w - 10, L = w / (1 - Math.pow(2, -P.frets / 12));
          const fx = f => x0 + (P.trueSp ? L * (1 - Math.pow(2, -f / 12)) : w * f / P.frets);
          for (let k = 0; k < P.necks; k++) {
            const y0 = A.y + k * per + 3, s = [];
            for (let i = 0; i < ns; i++) { const y = y0 + nh * i / (ns - 1); s.push([x0, y, x0 + w, y]); g.text(T[i], x0 - 2, y, { size: 2.4, align: 'right', base: 'middle', c: '#777777' }); }
            g.lines(s, { c: P.ink2, w: 0.25 }); g.vline(x0, y0, y0 + nh, { c: P.ink2, w: 1 });
            const fs = []; for (let f = 1; f <= P.frets; f++) fs.push([fx(f), y0, fx(f), y0 + nh]); g.lines(fs, thin(P));
            [3, 5, 7, 9, 12, 15, 17, 19, 21, 24].filter(f => f <= P.frets).forEach(f => { const cx = (fx(f - 1) + fx(f)) / 2; if (f % 12) g.circle(cx, y0 + nh / 2, 0.9, null, '#cccccc'); else { g.circle(cx, y0 + nh * 0.3, 0.9, null, '#cccccc'); g.circle(cx, y0 + nh * 0.7, 0.9, null, '#cccccc'); } });
            if (P.fretNums) for (let f = 1; f <= P.frets; f++) g.text(String(f), (fx(f - 1) + fx(f)) / 2, y0 + nh + 3, { size: 2, align: 'center', c: '#999999' });
          }
          return `${P.necks} × ${ns}-string neck, ${P.frets} frets.`;
        });
      defTemplate(225, 'piano-keys', 'Piano keyboard diagrams', 'Music',
        'Rows of piano keyboards (one to four octaves) for chords, scales and fingering, with note names if wanted.',
        [pInt('oct', 'Octaves', 2, 1, 4), pInt('kbs', 'Keyboards per page', 8, 1, 16), pBool('kNames', 'Note names on the white keys', false), pBool('middleC', 'Mark middle C', true)],
        (g, P, A) => {
          const nW = 7 * P.oct + 1, per = A.h / P.kbs, kh = Math.min(per - 5, 40), kw = Math.min(A.w / nW, kh / 3.2), x0 = A.x + (A.w - kw * nW) / 2, names = 'CDEFGAB';
          for (let k = 0; k < P.kbs; k++) {
            const y = A.y + k * per + 2, h = Math.min(kh, kw * 5);
            for (let i = 0; i < nW; i++) { g.rect(x0 + i * kw, y, kw, h, heavy(P)); if (P.kNames) g.text(names[i % 7], x0 + (i + 0.5) * kw, y + h - 2, { size: Math.min(2.4, kw * 0.5), align: 'center', c: '#888888' }); }
            for (let i = 0; i < nW - 1; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) g.rect(x0 + (i + 1) * kw - kw * 0.29, y, kw * 0.58, h * 0.62, { c: P.ink2, w: 0.2 }, '#222222');
            if (P.middleC) { const mc = Math.floor(P.oct / 2) * 7; g.circle(x0 + (mc + 0.5) * kw, y + h - kw * 0.9, Math.min(0.9, kw * 0.18), null, RED); }
          }
          return `${P.kbs} keyboards of ${P.oct} octave${P.oct > 1 ? 's' : ''}.`;
        });
      const TABI = { guitar: ['Guitar', 'e B G D A E'], bass: ['Bass', 'G D A E'], uke: ['Ukulele', 'A E C G'], mand: ['Mandolin', 'E A D G'], banjo: ['Banjo', 'D B G D g'] };
      defTemplate(226, 'staff-tab', 'Staff and tab together', 'Music',
        'Systems of a five-line staff linked to a tab staff below it, for guitar, bass, ukulele, mandolin or banjo.',
        [pSel('tInstr', 'Instrument', 'guitar', Object.keys(TABI).map(k => [k, TABI[k][0]])), pLen('stSp', 'Staff line spacing', 1.8, 1.2, 3), pLen('tbSp', 'Tab line spacing', 2.6, 1.8, 4), pInt('stBars', 'Bars per system', 4, 0, 8)],
        (g, P, A) => {
          const T = TABI[P.tInstr][1].split(' '), n = T.length, sh = 4 * P.stSp, th = (n - 1) * P.tbSp, sys = sh + 6 + th + 12, count = Math.max(1, Math.floor(A.h / sys)), x0 = A.x + 6, x1 = A.x + A.w;
          for (let k = 0; k < count; k++) {
            const y = A.y + k * sys + 6, ty = y + sh + 6, s = [];
            for (let i = 0; i < 5; i++) s.push([x0, y + i * P.stSp, x1, y + i * P.stSp]);
            for (let i = 0; i < n; i++) { s.push([x0, ty + i * P.tbSp, x1, ty + i * P.tbSp]); g.text(T[i], x0 - 1.2, ty + i * P.tbSp, { size: Math.min(2, P.tbSp * 0.8), align: 'right', base: 'middle', c: '#888888' }); }
            g.lines(s, { c: P.ink2, w: 0.2 }); g.vline(x0, y, ty + th, { c: P.ink2, w: 0.5 }); g.vline(x1, y, ty + th, { c: P.ink2, w: 0.3 });
            for (let b = 1; b < P.stBars; b++) { const x = x0 + (x1 - x0) * b / P.stBars; g.vline(x, y, y + sh, { c: P.ink2, w: 0.2 }); g.vline(x, ty, ty + th, { c: P.ink2, w: 0.2 }); }
            ['T', 'A', 'B'].forEach((c, i) => g.text(c, x0 + 2.5, ty + th * (i + 1) / 4, { size: Math.min(2.6, th / 3.5), bold: true, align: 'center', base: 'middle' }));
          }
          return `${count} systems (${TABI[P.tInstr][0].toLowerCase()}).`;
        });
      const MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯/G♭', 'D♭', 'A♭', 'E♭', 'B♭', 'F'], MIN = ['Am', 'Em', 'Bm', 'F♯m', 'C♯m', 'G♯m', 'D♯m/E♭m', 'B♭m', 'Fm', 'Cm', 'Gm', 'Dm'], SIG = ['0', '1♯', '2♯', '3♯', '4♯', '5♯', '6♯/6♭', '5♭', '4♭', '3♭', '2♭', '1♭'];
      defTemplate(227, 'circle-of-fifths', 'Circle of fifths', 'Music',
        'The twelve major keys round the outside, their relative minors inside and the number of sharps or flats, filled in or blank to fill in.',
        [pBool('cfBlank', 'Blank (to fill in)', false), pBool('cfSig', 'Key-signature ring', true)],
        (g, P, A) => {
          const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) / 2 - 2, r1 = R * 0.7, r2 = R * 0.45, r3 = R * 0.25;
          [R, r1, r2, r3].forEach((r, i) => g.circle(cx, cy, r, i ? heavy(P) : { c: P.ink2, w: 0.5 }));
          const s = []; for (let i = 0; i < 12; i++) { const a = (-90 + (i - 0.5) * 30) * DEG; s.push([cx + r3 * Math.cos(a), cy + r3 * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a)]); } g.lines(s, heavy(P));
          if (!P.cfBlank) for (let i = 0; i < 12; i++) { const a = (-90 + i * 30) * DEG, t = (r, str, sz, o) => g.text(str, cx + r * Math.cos(a), cy + r * Math.sin(a), Object.assign({ size: sz, align: 'center', base: 'middle' }, o)); t((R + r1) / 2, MAJ[i], R * 0.075, { bold: true }); t((r1 + r2) / 2, MIN[i], R * 0.055); if (P.cfSig) t((r2 + r3) / 2, SIG[i], R * 0.045, { c: RED }); }
          return 'Clockwise: up a fifth; anticlockwise: up a fourth.';
        });
      defTemplate(228, 'chant-staff', 'Four-line chant staff (neumes)', 'Music',
        'The four-line staff of Gregorian chant, traditionally ruled in red, for square-note neumes.',
        [pLen('chSp', 'Line spacing', 3, 1.5, 6), pCol('chCol', 'Line colour', '#c0392b'), pLen('chGap', 'Space for words under each staff', 10, 5, 25)],
        (g, P, A) => {
          const sh = 3 * P.chSp, step = sh + P.chGap + P.chSp * 2, n = Math.max(1, Math.floor(A.h / step));
          for (let k = 0; k < n; k++) { const y = A.y + P.chSp * 2 + k * step, s = []; for (let i = 0; i < 4; i++) s.push([A.x, y + i * P.chSp, A.x + A.w, y + i * P.chSp]); g.lines(s, { c: P.chCol, w: 0.25 }); g.hline(A.x, A.x + A.w, y + sh + P.chGap * 0.75, grey); }
          return `${n} staves.`;
        });
      defTemplate(229, 'practice-log', 'Music practice log', 'Music',
        'A week of practice: date, minutes, warm-up, pieces and exercises, tempo reached and notes, with a total.',
        [pInt('plRows', 'Rows', 14, 7, 31), pBool('plTempo', 'Tempo column', true)],
        (g, P, A) => {
          const cols = [{ label: 'Date', w: 1 }, { label: 'Minutes', w: 0.8 }, { label: 'Warm-up', w: 1.6 }, { label: 'Pieces / exercises', w: 3 }].concat(P.plTempo ? [{ label: 'Tempo', w: 0.8 }] : []).concat([{ label: 'Notes', w: 2.4 }]);
          const T = g.table({ x: A.x, y: A.y, w: A.w, h: A.h - 10 }, cols, (A.h - 18) / P.plRows, 8, { rows: P.plRows, headFill: '#eeeeee', zebra: '#f7f7f7' });
          g.field(A.x, A.y + T.h + 7, A.w * 0.4, 'Total minutes', { size: 3 });
          return `${P.plRows} rows.`;
        });

      /* ------------------------------- CRAFTS & TEXTILES ------------------------------- */
      const STITCH = { c: '#1f4e8c', w: 0.35, dash: [2.4, 1.4] };
      defTemplate(230, 'sashiko', 'Sashiko stitching patterns', 'Crafts & textiles',
        'Japanese sashiko patterns drawn as running stitches to transfer onto cloth: asanoha (hemp leaf), seigaiha (waves), shippō (seven treasures), kikkō (tortoise shell), hishi (diamonds), jūjizashi (crosses) and yamagata (mountains).',
        [pSel('sPat', 'Pattern', 'asanoha', [['asanoha', 'Asanoha (hemp leaf)'], ['seigaiha', 'Seigaiha (blue ocean waves)'], ['shippo', 'Shippō (seven treasures)'], ['kikko', 'Kikkō (tortoise shell)'], ['hishi', 'Hishi (diamonds)'], ['juji', 'Jūjizashi (crosses)'], ['yama', 'Yamagata (mountains)']]), pLen('sUnit', 'Pattern size', 20, 8, 50), pCol('sCol', 'Stitch colour', '#1f4e8c')],
        (g, P, A) => {
          const u = P.sUnit, o = Object.assign({}, STITCH, { c: P.sCol, dash: [Math.max(1.2, u * 0.1), Math.max(0.8, u * 0.06)] }), S3 = Math.sqrt(3), segs = [];
          g.clip(A.x, A.y, A.w, A.h, () => {
            const x0 = A.x - u, y0 = A.y - u, x1 = A.x + A.w + u, y1 = A.y + A.h + u;
            if (P.sPat === 'asanoha' || P.sPat === 'kikko') {
              const h = u * S3 / 2;
              for (let j = 0, y = y0; y < y1; j++, y += h) for (let x = x0 - (j % 2) * u / 2; x < x1; x += u) {
                const up = [[x, y + h], [x + u / 2, y], [x + u, y + h]], dn = [[x + u / 2, y], [x + u, y + h], [x + 3 * u / 2, y]];
                [up, dn].forEach(t => { const c = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3]; if (P.sPat === 'asanoha') t.forEach(p => segs.push([c[0], c[1], p[0], p[1]])); });
                if (P.sPat === 'asanoha') segs.push([x, y + h, x + u, y + h], [x, y + h, x + u / 2, y], [x + u / 2, y, x + u, y + h]);
              }
              if (P.sPat === 'kikko') { const r = u / S3 * 1.5; for (let j = 0, y = y0; y < y1; j++, y += r * 1.5) for (let x = x0 + (j % 2) * r * S3 / 2; x < x1; x += r * S3) { const pts = regPoly(x, y, r, 6, 30); g.poly(pts, o, true); } }
              g.lines(segs, o);
            } else if (P.sPat === 'seigaiha') {
              const r = u / 2;
              for (let j = 0, y = y0; y < y1 + r; j++, y += r / 2) for (let x = x0 + (j % 2) * r; x < x1 + r; x += 2 * r) [1, 0.7, 0.4].forEach(f => g.arc(x, y, r * f, Math.PI, 2 * Math.PI, o));
            } else if (P.sPat === 'shippo') { for (let y = y0; y < y1; y += u) for (let x = x0; x < x1; x += u) g.circle(x, y, u / Math.SQRT2, o); }
            else if (P.sPat === 'hishi') { for (let x = x0 - (y1 - y0); x < x1; x += u) { segs.push([x, y0, x + (y1 - y0), y1], [x, y1, x + (y1 - y0), y0]); } g.lines(segs, o); }
            else if (P.sPat === 'juji') { for (let y = y0; y < y1; y += u) for (let x = x0; x < x1; x += u) segs.push([x - u * 0.25, y, x + u * 0.25, y], [x + u / 2, y + u / 2 - u * 0.25, x + u / 2, y + u / 2 + u * 0.25]); g.lines(segs, o); for (let y = y0; y < y1; y += u) g.hline(x0, x1, y, Object.assign({}, o, { a: 0.35 })); }
            else { for (let y = y0; y < y1; y += u / 2) { const pts = []; for (let x = x0, k = 0; x < x1 + u; x += u / 2, k++) pts.push([x, y + (k % 2 ? -u / 4 : u / 4)]); g.poly(pts, o, false); } }
          });
          return `Pattern size ${fmtLen(u, P)}.`;
        });
      const EPP = { hex: ['Hexagon', 6], diamond: ['60° diamond', 'd'], tri: ['Triangle', 3], oct: ['Octagon', 8], sq: ['Square', 4], pent: ['Pentagon', 5], half: ['Half hexagon', 'h'] };
      defTemplate(231, 'epp-shapes', 'English paper piecing shapes', 'Crafts & textiles',
        'Paper templates for English paper piecing: hexagons, diamonds, triangles and more by side length, with the seam allowance drawn round each for cutting the fabric.',
        [pSel('eShape', 'Shape', 'hex', Object.keys(EPP).map(k => [k, EPP[k][0]])), pLen('eSide', 'Side length', 25.4, 8, 80), pLen('eSeam', 'Seam allowance (0 = none)', 6.35, 0, 12), pBool('eFabric', 'Fabric (with allowance) instead of paper', false)],
        (g, P, A) => {
          const sd = P.eSide, k = EPP[P.eShape][1]; let base;
          if (k === 'd') base = [[0, 0], [sd, 0], [sd * 1.5, sd * Math.sqrt(3) / 2], [sd * 0.5, sd * Math.sqrt(3) / 2]];
          else if (k === 'h') base = [[0, 0], [2 * sd, 0], [1.5 * sd, sd * Math.sqrt(3) / 2], [0.5 * sd, sd * Math.sqrt(3) / 2]];
          else { const r = sd / (2 * Math.sin(Math.PI / k)); base = regPoly(0, 0, r, k, k % 2 ? -90 : 90 + 180 / k); }
          const outer = P.eSeam ? offsetPoly(base, P.eSeam) : base, xs = outer.map(p => p[0]), ys = outer.map(p => p[1]), bw = Math.max(...xs) - Math.min(...xs) + 3, bh = Math.max(...ys) - Math.min(...ys) + 3;
          const nx = Math.max(1, Math.floor(A.w / bw)), ny = Math.max(1, Math.floor(A.h / bh)), ox = -Math.min(...xs) + 1.5, oy = -Math.min(...ys) + 1.5;
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
            const tx = A.x + i * bw + ox, ty = A.y + j * bh + oy, mv = pts => pts.map(p => [p[0] + tx, p[1] + ty]);
            if (P.eSeam) g.poly(mv(outer), P.eFabric ? { c: P.ink2, w: 0.35 } : { c: '#aaaaaa', w: 0.15, dash: [1, 0.8] }, true);
            g.poly(mv(base), P.eFabric ? { c: '#aaaaaa', w: 0.15, dash: [1, 0.8] } : { c: P.ink2, w: 0.35 }, true);
          }
          return `${nx * ny} ${EPP[P.eShape][0].toLowerCase()}s, side ${fmtLen(sd, P)}.`;
        });
      defTemplate(232, 'crochet-chart', 'Crochet chart paper (rounds or rows)', 'Crafts & textiles',
        'Blank crochet charts: concentric rounds with the stitch count growing each round (6, 12, 18 …), or rows numbered on alternate sides with arrows.',
        [pSel('crKind', 'Chart', 'round', [['round', 'Worked in the round'], ['rows', 'Worked in rows']]), pInt('crN', 'Rounds or rows', 10, 3, 30), pInt('crStart', 'Stitches in round 1', 6, 3, 12), pInt('crSts', 'Stitches across (rows)', 20, 5, 60)],
        (g, P, A) => {
          if (P.crKind === 'round') {
            const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) / 2 - 4, dr = R / P.crN;
            for (let k = 1; k <= P.crN; k++) {
              g.circle(cx, cy, k * dr, k % 5 ? thin(P) : heavy(P)); const n = P.crStart * k, s = [];
              for (let i = 0; i < n; i++) { const a = (-90 + i * 360 / n) * DEG; s.push([cx + (k - 1) * dr * Math.cos(a), cy + (k - 1) * dr * Math.sin(a), cx + k * dr * Math.cos(a), cy + k * dr * Math.sin(a)]); }
              g.lines(s, grey); g.text(String(k), cx + 1, cy - (k - 0.5) * dr, { size: Math.min(2.4, dr * 0.5), base: 'middle', c: RED });
            }
            return `${P.crN} rounds, ${P.crStart} more stitches each round.`;
          }
          const s = Math.min((A.w - 16) / P.crSts, A.h / P.crN), x0 = A.x + 8, y0 = A.y + A.h - P.crN * s;
          g.grid({ x: x0, y: y0, w: P.crSts * s, h: P.crN * s }, s, s, { minor: thin(P), major: heavy(P), every: 5, align: 'start', border: true });
          for (let r = 1; r <= P.crN; r++) { const y = y0 + (P.crN - r + 0.5) * s, right = r % 2 === 1; g.text(`${r}${right ? '→' : ''}`, right ? x0 + P.crSts * s + 1 : x0 - 1, y, { size: Math.min(2.4, s * 0.6), align: right ? 'left' : 'right', base: 'middle' }); if (!right) g.text('←', x0 - 5, y, { size: Math.min(2.4, s * 0.6), align: 'right', base: 'middle' }); }
          return `${P.crSts} stitches × ${P.crN} rows (row 1 at the bottom, read right to left).`;
        });
      const MESH = { pc7: ['7-count plastic canvas', 7], pc10: ['10-count plastic canvas', 10], pc14: ['14-count plastic canvas', 14], lh375: ['Latch hook canvas (3.75 holes per inch)', 3.75], lh5: ['Latch hook canvas (5 holes per inch)', 5], rug: ['Rug canvas (3.3 holes per inch)', 3.3] };
      defTemplate(233, 'plastic-canvas', 'Plastic canvas and latch-hook charts', 'Crafts & textiles',
        'Charts with the holes of plastic canvas or latch-hook rug canvas, at real size or enlarged, with every tenth bar heavier and the bars counted.',
        [pSel('mesh', 'Canvas', 'pc7', Object.keys(MESH).map(k => [k, MESH[k][0]])), pNum('meshScale', 'Scale (× real size)', 1.5, 1, 4, 0.25, '×'), pBool('meshHoles', 'Draw the holes', true)],
        (g, P, A) => {
          const [nm, hpi] = MESH[P.mesh], s = 25.4 / hpi * P.meshScale, nx = Math.floor(A.w / s), ny = Math.floor(A.h / s), x0 = A.x + (A.w - nx * s) / 2, y0 = A.y + (A.h - ny * s) / 2;
          g.grid({ x: x0, y: y0, w: nx * s, h: ny * s }, s, s, { minor: { c: P.ink2, w: 0.25 }, major: { c: P.ink2, w: 0.55 }, every: 10, align: 'start', border: true });
          if (P.meshHoles) { const pts = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pts.push([x0 + (i + 0.5) * s, y0 + (j + 0.5) * s]); g.dots(pts, s * 0.16, '#d8d8d8'); }
          return `${nm}: ${nx} × ${ny} holes (${(nx / hpi).toFixed(1)} × ${(ny / hpi).toFixed(1)} in at real size).`;
        });
      defTemplate(234, 'fair-isle', 'Fair Isle and stranded colourwork charts', 'Crafts & textiles',
        'Knitting charts with true stitch proportions (stitches wider than rows are tall), the repeat marked, and a colour column for the two colours of each row.',
        [pNum('fiSt', 'Stitches per 10 cm', 28, 10, 40, 1), pNum('fiRow', 'Rows per 10 cm', 32, 10, 50, 1), pLen('fiW', 'Cell width', 4, 2, 10), pInt('fiRep', 'Repeat width (stitches)', 8, 2, 40), pBool('fiCols', 'Colour column at the right', true)],
        (g, P, A) => {
          const cw = P.fiW, ch = cw * P.fiSt / P.fiRow, colW = P.fiCols ? 16 : 0, nx = Math.floor((A.w - colW - 8) / cw), ny = Math.floor((A.h - 8) / ch), x0 = A.x + 6, y0 = A.y;
          g.grid({ x: x0, y: y0, w: nx * cw, h: ny * ch }, cw, ch, { minor: thin(P), align: 'start', border: true });
          const reps = []; for (let i = P.fiRep; i < nx; i += P.fiRep) reps.push([x0 + i * cw, y0, x0 + i * cw, y0 + ny * ch]); g.lines(reps, { c: RED, w: 0.35 });
          for (let r = 1; r <= ny; r++) if (r % 5 === 0 || r === 1) g.text(String(r), x0 - 1, y0 + (ny - r + 0.5) * ch, { size: Math.min(2.2, ch * 0.7), align: 'right', base: 'middle', c: '#777777' });
          if (colW) { const cx = x0 + nx * cw + 3; for (let r = 0; r < ny; r++) { g.rect(cx, y0 + r * ch, 5, ch, thin(P)); g.rect(cx + 6, y0 + r * ch, 5, ch, thin(P)); } g.text('MC  CC', cx + 5.5, y0 - 1.5, { size: 2, align: 'center' }); }
          return `${nx} × ${ny} stitches; cell ${fmtLen(cw, P)} × ${fmtLen(ch, P)}.`;
        });
      // V10: no longer a sheet of its own; the choice “A blank wedge for your own cuts” of No. 709 (tpl-mathpat.js) draws it
      LENT.snow = {
        params: [pInt('sfN', 'Wedges per page', 2, 1, 6), pBool('sfGuide', 'Faint guide lines in the wedge', true), pBool('sfSteps', 'Folding steps', true)],
        draw: (g, P, A) => {
          const steps = P.sfSteps ? 30 : 0, R = cellsFor({ x: A.x, y: A.y, w: A.w, h: A.h - steps }, P.sfN, 0.62, 8);
          R.forEach(c => {
            const L = Math.min(c.h, c.w / Math.tan(30 * DEG)) - 2, ax = c.x + 2, ay = c.y + c.h - 1, ang = 30 * DEG;
            const tip = [ax + L * Math.sin(ang) * 0, ay - L], edge = [ax + L * Math.tan(ang), ay - L];
            g.poly([[ax, ay], tip, edge], { c: P.ink2, w: 0.45 }, true);
            g.text('fold', ax - 1, ay - L / 2, { size: 2.4, align: 'center', rot: -90, c: '#888888' }); g.text('folded edge', (ax + edge[0]) / 2 + 3, (ay + edge[1]) / 2, { size: 2.4, rot: -60, c: '#888888' });
            if (P.sfGuide) { for (let k = 1; k < 6; k++) { const t = k / 6; g.line(ax, ay - L * t, ax + L * t * Math.tan(ang), ay - L * t, grey); } }
            g.circle(ax, ay, 1, null, RED);
          });
          if (steps) ['1  Cut a hexagon (or fold a square corner to corner).', '2  Fold it in half, then into thirds (60°), then in half again (30°).', '3  Lay the folded paper on a wedge, the centre on the red dot, and cut.', '4  Unfold.'].forEach((t, i) => g.text(t, A.x, A.y + A.h - steps + 8 + i * 5, { size: 2.8 }));
          return `${R.length} wedge${R.length > 1 ? 's' : ''} of 30°.`;
        }
      };

      /* ----------------------------- BRACELETS & BEADING ----------------------------- */
      const BP2 = BEAD_PARAMS.slice(0, 2);
      defTemplate(152, 'brick-earring', 'Brick-stitch earring and fringe chart', 'Bracelets & beading',
        'A brick-stitch triangle (each row one bead shorter, offset by half a bead) above a ladder row, with fringe strands hanging from it in a V, to colour in.',
        BP2.concat([pInt('ladder', 'Beads in the ladder row', 11, 3, 25), pInt('fringeMax', 'Longest fringe (beads)', 14, 0, 40), pSel('fShape', 'Fringe shape', 'v', [['v', 'V (longest in the middle)'], ['flat', 'All the same'], ['arch', 'Arch (shortest in the middle)']]), pInt('nEar', 'Charts per page', 2, 1, 4)]),
        (g, P, A) => {
          const d = beadDims(P), bw = d.h, bh = d.w, R = cellsFor(A, P.nEar, 0.8, 10);
          R.forEach(c => {
            const n = P.ladder, totalH = (n - 1) * bh + P.fringeMax * d.h, sc = Math.min(1, c.h / (totalH + bh), c.w / (n * bw + 2)), w = bw * sc, h = bh * sc, fh = d.h * sc, fw = d.w * sc * 0.75;
            const x0 = c.x + (c.w - n * w) / 2, yL = c.y + (n - 1) * h;
            for (let r = 0; r < n - 1; r++) { const m = n - r, y = yL - r * h; for (let i = 0; i < m; i++) g.rect(x0 + r * w / 2 + i * w, y, w, h, { c: P.ink2, w: 0.15 }); }
            for (let i = 0; i < n; i++) {
              const t = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2 || 1), len = Math.round(P.fShape === 'flat' ? P.fringeMax : P.fShape === 'v' ? P.fringeMax * (1 - 0.6 * t) : P.fringeMax * (0.4 + 0.6 * t)), cx = x0 + (i + 0.5) * w;
              for (let k = 0; k < len; k++) g.rect(cx - fw / 2, yL + h + k * fh, fw, fh, { c: P.ink2, w: 0.12 });
            }
            g.dots([[x0 + (n - 1) * w / 2 + w / 2, c.y - h * 0.3]], Math.max(0.6, w * 0.2), RED);
          });
          return `${d.name}: ladder of ${P.ladder}, ${P.ladder - 1} brick rows, fringe up to ${P.fringeMax}.`;
        });
      defTemplate(236, 'bead-crochet', 'Bead crochet rope chart', 'Bracelets & beading',
        'A chart for bead crochet ropes: n beads around, each round shifted half a bead, so a repeat spirals up the rope. Shows the repeat flat several times across so you can see the spiral.',
        BP2.concat([pInt('around', 'Beads around', 6, 4, 14), pInt('repRows', 'Rows in the repeat', 12, 2, 60), pInt('flatReps', 'Times the repeat is shown across', 3, 1, 6)]),
        (g, P, A) => {
          const d = beadDims(P), n = P.around * P.flatReps, rows = Math.floor((A.h - 8) / d.h), sc = Math.min(1, (A.w - 6) / (n * d.w + d.w / 2)), w = d.w * sc, h = d.h * sc, x0 = A.x + 3;
          for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const x = x0 + i * w + (r % 2) * w / 2, y = A.y + A.h - (r + 1) * h; g.ellipse(x + w / 2, y + h / 2, w * 0.46, h * 0.46, 0, i % P.around === 0 ? { c: RED, w: 0.2 } : { c: P.ink2, w: 0.15 }); }
          for (let r = P.repRows; r < rows; r += P.repRows) g.hline(x0, x0 + n * w + w / 2, A.y + A.h - r * h, { c: RED, w: 0.25, dash: [1, 1] });
          return `${P.around} around; ${rows} rows shown; red marks each start of the round.`;
        });
      defTemplate(237, 'peyote-tube', 'Peyote ring and tube chart', 'Bracelets & beading',
        'A peyote chart wrapped round a ring or tube: the columns are the beads around, offset half a bead in turn; the ring size is worked out from the circumference.',
        BP2.concat([pInt('ptAround', 'Beads around', 30, 6, 80), pInt('ptRows', 'Rows (width of the band)', 10, 2, 60), pBool('ptEven', 'Even-count (else odd)', true)]),
        (g, P, A) => {
          const d = beadDims(P), cols = P.ptAround, sc = Math.min(1, (A.w - 6) / (cols * d.w), (A.h - 20) / ((P.ptRows + 0.5) * d.h)), w = d.w * sc, h = d.h * sc, x0 = A.x + 3, y0 = A.y + 4;
          for (let i = 0; i < cols; i++) for (let r = 0; r < P.ptRows; r++) g.rect(x0 + i * w, y0 + r * h + (i % 2) * h / 2, w, h, { c: P.ink2, w: 0.15 });
          const circ = cols * d.rw, us = (circ - 36.537) / 2.5535;
          g.text(`Circumference ≈ ${fmtLen(circ, P)}  (about US ring size ${Math.max(0, us).toFixed(1)}${P.ptEven ? '' : '; odd-count turns'})`, x0, y0 + (P.ptRows + 0.5) * h + 6, { size: 2.8 });
          return `${cols} around × ${P.ptRows} rows of ${d.name}.`;
        });

      /* ------------------------------------ WEAVING ------------------------------------ */
      defTemplate(238, 'pickup-draft', 'Rigid-heddle pick-up draft', 'Weaving',
        'The heddle shown as slots and holes along the top, then a grid of picks: mark which slot threads the pick-up stick lifts on each pick.',
        [pInt('rhEnds', 'Slot threads across', 24, 8, 80), pInt('rhPicks', 'Picks', 30, 8, 100), pLen('rhCell', 'Cell size', 4, 2, 10)],
        (g, P, A) => {
          const s = Math.min(P.rhCell, (A.w - 12) / (P.rhEnds * 2), (A.h - 20) / P.rhPicks), x0 = A.x + 10, y0 = A.y + 14;
          for (let i = 0; i < P.rhEnds * 2; i++) { const x = x0 + i * s; if (i % 2 === 0) g.rect(x + s * 0.3, A.y + 2, s * 0.4, 8, heavy(P)); else g.circle(x + s / 2, A.y + 6, s * 0.18, heavy(P)); }
          g.text('slot', x0 - 1, A.y + 4, { size: 2, align: 'right' }); g.text('hole', x0 - 1, A.y + 8, { size: 2, align: 'right' });
          for (let r = 0; r < P.rhPicks; r++) for (let i = 0; i < P.rhEnds; i++) g.rect(x0 + 2 * i * s, y0 + r * s, s, s, thin(P), i % 2 ? null : null);
          for (let r = 0; r < P.rhPicks; r++) g.text(String(r + 1), x0 - 1, y0 + (r + 0.5) * s, { size: Math.min(2, s * 0.6), align: 'right', base: 'middle', c: '#888888' });
          return `${P.rhEnds} slot threads (${P.rhEnds * 2} ends) × ${P.rhPicks} picks.`;
        });
      defTemplate(239, 'warp-calc', 'Warp planning card (with the sums done)', 'Weaving',
        'Enter the project’s sizes and the card works out the number of ends and the warp length; the rest is fields to fill in.',
        [pLen('wfLen', 'Finished length', 1500, 100, 10000), pLen('wfWid', 'Width in the reed', 300, 50, 1500), pNum('wEpi', 'Ends per inch (EPI)', 12, 4, 60, 1), pNum('wTake', 'Take-up and shrinkage', 15, 0, 40, 1, '%'), pLen('wWaste', 'Loom waste', 600, 0, 1500), pLen('wFringe', 'Fringe (each end)', 100, 0, 400), pInt('wPieces', 'Pieces', 1, 1, 12)],
        (g, P, A) => {
          const ends = Math.round(P.wfWid / 25.4 * P.wEpi), each = (P.wfLen + 2 * P.wFringe) * (1 + P.wTake / 100), warp = each * P.wPieces + P.wWaste, total = warp * ends / 1000;
          const rows = [['Ends', `${ends}  (${fmtLen(P.wfWid, P)} × ${P.wEpi} EPI)`], ['Length per piece', fmtLen(each, P)], ['Warp length', `${fmtLen(warp, P)}  (${P.wPieces} × piece + ${fmtLen(P.wWaste, P)} waste)`], ['Warp yarn needed', `${total.toFixed(1)} m (${(total * 1.0936).toFixed(1)} yd) plus 10 % spare`]];
          let y = A.y + 6; g.text('Warp plan', A.x, y, { size: 5, bold: true }); y += 8;
          rows.forEach(([k, v]) => { g.text(k, A.x, y, { size: 3.2, bold: true }); g.text(v, A.x + 50, y, { size: 3.2 }); y += 7; });
          y += 4; ['Project', 'Warp yarn', 'Weft yarn', 'Reed and sett', 'Colour order', 'Notes'].forEach(f => { g.field(A.x, y, A.w, f, { size: 3 }); y += 9; });
          fieldBoxes(g, P, { x: A.x, y: y + 2, w: A.w, h: A.y + A.h - y - 2 }, [['Yarn samples (tape here)', 1], ['Weaving notes', 1]], 2, 7);
          return `${ends} ends × ${fmtLen(warp, P)}.`;
        });
      const WPI = [['Lace', '18+'], ['Fingering', '14–16'], ['Sport', '12–14'], ['DK', '11–12'], ['Worsted', '9–11'], ['Aran', '8–9'], ['Bulky', '7–8'], ['Super bulky', '5–6']];
      defTemplate(240, 'wpi-gauge', 'Wraps-per-inch (WPI) yarn gauge', 'Weaving',
        'Cards with a one-inch (and 2 cm) window to wrap yarn round, with a table that turns wraps per inch into a yarn weight. Print at 100 %, glue to card and cut the window.',
        [pInt('wpiN', 'Cards per page', 4, 1, 8)],
        (g, P, A) => {
          const R = cellsFor(A, P.wpiN, 0.55, 8);
          R.forEach(c => {
            g.rect(c.x, c.y, c.w, c.h, { c: P.ink2, w: 0.35 });
            const wx = c.x + c.w * 0.18, wy = c.y + 6, ww = Math.min(8, c.w * 0.12);
            g.rect(wx, wy, ww, 25.4, { c: RED, w: 0.35, dash: [1, 0.7] }); g.text('1 in', wx + ww + 1.5, wy + 12.7, { size: 2.4, base: 'middle' });
            g.rect(wx + ww + 14, wy, ww, 20, { c: RED, w: 0.35, dash: [1, 0.7] }); g.text('2 cm', wx + 2 * ww + 15.5, wy + 10, { size: 2.4, base: 'middle' });
            const s = []; for (let k = 0; k <= 16; k++) s.push([wx - (k % 4 ? 1 : 2), wy + k * 25.4 / 16, wx, wy + k * 25.4 / 16]); g.lines(s, thin(P));
            let y = wy + 32; WPI.forEach(([n, v]) => { if (y < c.y + c.h - 2) { g.text(n, c.x + 4, y, { size: 2.5 }); g.text(v, c.x + c.w - 4, y, { size: 2.5, align: 'right' }); } y += 4.2; });
          });
          return `${R.length} gauge card${R.length > 1 ? 's' : ''}; the window is exactly 1 inch at 100 %.`;
        });
      defTemplate(241, 'profile-draft', 'Profile (block) draft', 'Weaving',
        'A short-form draft in blocks (A, B, C, D) instead of shafts: block threading along the top, block tie-up at the corner, treadling down the side and the profile drawdown.',
        [pInt('pfBlocks', 'Blocks', 4, 2, 8), pInt('pfUnits', 'Units across', 30, 10, 80), pInt('pfDown', 'Units down', 40, 10, 100), pLen('pfCell', 'Cell size', 4, 2, 8)],
        (g, P, A) => {
          const b = P.pfBlocks, s = Math.min(P.pfCell, (A.w - 6) / (P.pfUnits + b + 1), (A.h - 6) / (P.pfDown + b + 1)), x0 = A.x + 4, y0 = A.y + 2, xr = x0 + (P.pfUnits + 1) * s, yd = y0 + (b + 1) * s;
          const box = (x, y, w, h) => g.grid({ x, y, w: w * s, h: h * s }, s, s, { minor: thin(P), major: heavy(P), every: 4, align: 'start', border: true });
          box(x0, y0, P.pfUnits, b); box(xr, y0, b, b); box(xr, yd, b, P.pfDown); box(x0, yd, P.pfUnits, P.pfDown);
          for (let i = 0; i < b; i++) { const L = String.fromCharCode(65 + i); g.text(L, x0 - 1, y0 + (b - i - 0.5) * s, { size: Math.min(2.4, s * 0.7), align: 'right', base: 'middle', bold: true }); g.text(L, xr + (i + 0.5) * s, y0 - 0.8, { size: Math.min(2.4, s * 0.7), align: 'center', bold: true }); }
          return `${b} blocks; ${P.pfUnits} × ${P.pfDown} units.`;
        });

      /* ------------------------------------ MOSAIC ------------------------------------ */
      defTemplate(242, 'classical-borders', 'Classical mosaic borders', 'Mosaic',
        'Border bands to fill with tesserae: Greek key (meander), wave scroll, guilloche, dentils and chequer, ruled on a tessera grid.',
        [pSel('bPat', 'Border', 'key', [['key', 'Greek key (meander)'], ['wave', 'Wave scroll (running dog)'], ['guil', 'Guilloche (twisted strands)'], ['dent', 'Dentils'], ['cheq', 'Chequer']]), pLen('bUnit', 'Tessera size', 6, 3, 15), pBool('bGrid', 'Faint tessera grid', true)],
        (g, P, A) => {
          const u = P.bUnit, bandH = 6 * u, gap = 3 * u, n = Math.max(1, Math.floor((A.h + gap) / (bandH + gap))), o = { c: P.ink2, w: 0.45 };
          for (let k = 0; k < n; k++) {
            const y = A.y + k * (bandH + gap), x0 = A.x, x1 = A.x + A.w;
            if (P.bGrid) g.clip(x0, y, A.w, bandH, () => g.grid({ x: x0, y, w: A.w, h: bandH }, u, u, { minor: { c: '#e4e4e4', w: 0.1 }, align: 'start' }));
            g.hline(x0, x1, y, o); g.hline(x0, x1, y + bandH, o);
            const yc = y + bandH / 2;
            if (P.bPat === 'key') meander(g, x0, x1 - u, y + u, u, { c: RED, w: 0.5 });
            else if (P.bPat === 'wave') { const p = 4 * u, r = u * 1.5; for (let x = x0 + r; x + p <= x1; x += p) { g.arc(x + r, yc, r, Math.PI, 2 * Math.PI, { c: RED, w: 0.5 }); g.arc(x + r * 0.6, yc, r * 0.6, 0, Math.PI, { c: RED, w: 0.5 }); g.line(x + 2 * r, yc, x + p, yc + bandH * 0.33, { c: RED, w: 0.5 }); } }
            else if (P.bPat === 'guil') { const p = 6 * u, a = bandH * 0.32; [1, -1].forEach(sg => { const pts = []; for (let x = x0; x <= x1; x += 0.5) pts.push([x, yc + sg * a * Math.sin(2 * Math.PI * (x - x0) / p)]); g.poly(pts, { c: RED, w: 0.5 }, false); }); for (let x = x0 + p / 4; x < x1; x += p / 2) g.circle(x, yc, a * 0.45, { c: RED, w: 0.4 }); }
            else if (P.bPat === 'dent') { for (let x = x0 + u / 2; x + u <= x1; x += 1.5 * u) g.rect(x, y + u, u, bandH - 2 * u, { c: RED, w: 0.4 }); }
            else { for (let x = x0, i = 0; x + u <= x1 + 1e-6; x += u, i++) for (let r = 0; r < 2; r++) if ((i + r) % 2) g.fillRect(x, y + 2 * u + r * u, u, u, '#d6d6d6', 1); }
          }
          return `${n} band${n > 1 ? 's' : ''}; tesserae ${fmtLen(u, P)}.`;
        });
      function sectile(g, P, x, y, s, kind) {
        const o = { c: P.ink2, w: 0.4 }, cx = x + s / 2, cy = y + s / 2;
        g.rect(x, y, s, s, o);
        if (kind === 'sq') { let rad = s / 2 * Math.SQRT2 * 0.9; for (let k = 0; k < 4; k++) { g.poly(regPoly(cx, cy, rad, 4, k % 2 ? 0 : 45), o, true); rad /= Math.SQRT2; } }
        else if (kind === 'circ') { g.circle(cx, cy, s * 0.4, o); g.circle(cx, cy, s * 0.22, o); g.poly(regPoly(cx, cy, s * 0.4, 4, 45), o, true); }
        else if (kind === 'star') { g.poly(regPoly(cx, cy, s * 0.42, 4, 0), o, true); g.poly(regPoly(cx, cy, s * 0.42, 4, 45), o, true); g.poly(regPoly(cx, cy, s * 0.42 * 0.54, 8, 22.5), o, true); }
        else if (kind === 'hex') { const r = s * 0.45; g.poly(regPoly(cx, cy, r, 6, 0), o, true); const s6 = []; for (let i = 0; i < 6; i++) { const a = i * 60 * DEG; s6.push([cx, cy, cx + r * Math.cos(a), cy + r * Math.sin(a)]); } g.lines(s6, o); g.poly(regPoly(cx, cy, r / 2, 6, 30), o, true); }
        else { const r = s * 0.45; for (let i = 0; i < 6; i++) { const a = (i * 60 - 90) * DEG, b = a + 30 * DEG, c2 = a - 30 * DEG, k = r / Math.sqrt(3); g.poly([[cx, cy], [cx + k * Math.cos(c2), cy + k * Math.sin(c2)], [cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + k * Math.cos(b), cy + k * Math.sin(b)]], o, true); } }
      }
      defTemplate(243, 'opus-sectile', 'Opus sectile panels', 'Mosaic',
        'Square panels of large cut pieces in the Roman and Cosmati manner: nested squares, circle in square, eight-point star, hexagon and star of diamonds, to trace and cut from stone, tile or glass.',
        [pSel('osKind', 'Panel', 'mix', [['mix', 'One of each'], ['sq', 'Nested squares'], ['circ', 'Circle in square'], ['star', 'Eight-point star'], ['hex', 'Hexagon'], ['dia', 'Star of diamonds']]), pInt('osN', 'Panels per page', 6, 1, 12)],
        (g, P, A) => {
          const kinds = ['sq', 'circ', 'star', 'hex', 'dia'], R = cellsFor(A, P.osN, 1, 6);
          R.forEach((c, i) => sectile(g, P, c.x, c.y, c.w, P.osKind === 'mix' ? kinds[i % 5] : P.osKind));
          return `${R.length} panels of ${fmtLen(R[0] ? R[0].w : 0, P)}.`;
        });
      function star8(cx, cy, r, inner) { const pts = []; for (let i = 0; i < 16; i++) { const a = (i * 22.5 - 90) * DEG, rr = i % 2 ? inner : r; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return pts; }
      const ZPIECES = [['Eight-point star (khatam)', (c, r) => star8(c[0], c[1], r, r * Math.cos(45 * DEG) / Math.cos(22.5 * DEG))], ['Sharp eight-point star', (c, r) => star8(c[0], c[1], r, r * 0.55)], ['Octagon', (c, r) => regPoly(c[0], c[1], r, 8, 22.5)], ['Square', (c, r) => regPoly(c[0], c[1], r, 4, 45)], ['Cross', (c, r) => { const a = r * 0.35; return [[-a, -r], [a, -r], [a, -a], [r, -a], [r, a], [a, a], [a, r], [-a, r], [-a, a], [-r, a], [-r, -a], [-a, -a]].map(p => [c[0] + p[0], c[1] + p[1]]); }], ['Lozenge (135° ends)', (c, r) => { const h = r * 0.41; return [[-r, 0], [-r + h, -h], [r - h, -h], [r, 0], [r - h, h], [-r + h, h]].map(p => [c[0] + p[0], c[1] + p[1]]); }], ['Kite', (c, r) => [[0, -r], [r * 0.38, -r * 0.08], [0, r * 0.6], [-r * 0.38, -r * 0.08]].map(p => [c[0] + p[0], c[1] + p[1]])], ['Bow tie', (c, r) => { const a = r * 0.3; return [[-r, -r * 0.6], [-a, -a * 0.6], [a, -a * 0.6], [r, -r * 0.6], [r, r * 0.6], [a, a * 0.6], [-a, a * 0.6], [-r, r * 0.6]].map(p => [c[0] + p[0], c[1] + p[1]]); }]];
      defTemplate(244, 'zellij-shapes', 'Zellij piece shapes', 'Mosaic',
        'Templates for the cut glazed-tile pieces of Moroccan zellij: eight-point stars, octagons, crosses, lozenges, kites and bow ties, to trace or cut.',
        [pLen('zSize', 'Piece size (centre to point)', 18, 8, 60), pBool('zNames', 'Names under the pieces', true), pBool('zFill', 'Shade the pieces', false)],
        (g, P, A) => {
          const r = P.zSize, cell = 2 * r + (P.zNames ? 8 : 4), nx = Math.max(1, Math.floor(A.w / cell)), ny = Math.max(1, Math.floor(A.h / cell)); let k = 0;
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
            const [nm, fn] = ZPIECES[k % ZPIECES.length], c = [A.x + (i + 0.5) * cell, A.y + j * cell + r + 1];
            g.poly(fn(c, r), { c: P.ink2, w: 0.4 }, true, P.zFill ? ['#2b6ea8', '#1f8a5b', '#e7c14b', '#b8433b'][k % 4] : null);
            if (P.zNames) g.text(nm, c[0], c[1] + r + 4, { size: 2.2, align: 'center', c: '#777777' });
          }
          return `${nx * ny} pieces, ${fmtLen(r, P)} from centre to point.`;
        });

      /* ------------------------------------ MANDALA ------------------------------------ */
      defTemplate(245, 'dot-mandala', 'Dot mandala (graduated rings)', 'Mandala',
        'Rings of dot outlines for dot painting, the dots shrinking (or growing) ring by ring, with the count doubling so the rings stay full.',
        [pInt('dmRings', 'Rings', 9, 3, 20), pLen('dmDot', 'Centre dot size', 14, 4, 40), pNum('dmShrink', 'Each ring’s dots × ', 0.82, 0.6, 1.2, 0.01, '×'), pBool('dmGuides', 'Faint ring and spoke guides', true)],
        (g, P, A) => {
          const cx = A.x + A.w / 2, cy = A.y + A.h / 2, Rmax = Math.min(A.w, A.h) / 2 - 1; let r = 0, d = P.dmDot, n = 1, rings = 0;
          g.circle(cx, cy, d / 2, heavy(P)); r = d / 2;
          for (let k = 1; k <= P.dmRings; k++) {
            d *= P.dmShrink; const rc = r + d * 0.65; if (rc + d / 2 > Rmax) break;
            n = Math.max(6, Math.floor(2 * Math.PI * rc / (d * 1.12))); if (k > 1 && P.dmShrink <= 1) n = Math.max(n, 6);
            if (P.dmGuides) g.circle(cx, cy, rc, { c: '#eeeeee', w: 0.1 });
            for (let i = 0; i < n; i++) { const a = (-90 + i * 360 / n) * DEG; g.circle(cx + rc * Math.cos(a), cy + rc * Math.sin(a), d / 2, { c: P.ink2, w: 0.2 }); }
            r = rc + d / 2; rings++;
          }
          return `${rings} rings round the centre dot.`;
        });
      defTemplate(246, 'tibetan-mandala', 'Tibetan mandala palace layout', 'Mandala',
        'The plan of a Tibetan Buddhist mandala: outer rings (fire, vajra, lotus petals), a square palace with a T-shaped gate on each side, and the inner circle and lotus.',
        [pInt('tPetals', 'Petals in the outer lotus ring', 32, 8, 64), pInt('tInner', 'Petals in the inner lotus', 8, 4, 16), pBool('tGuides', 'Diagonals and centre lines', true)],
        (g, P, A) => {
          const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) / 2 - 2, o = { c: P.ink2, w: 0.4 };
          [1, 0.93, 0.88, 0.8].forEach(f => g.circle(cx, cy, R * f, o));
          for (let i = 0; i < P.tPetals; i++) { const a = (i + 0.5) * 2 * Math.PI / P.tPetals; g.arc(cx + R * 0.84 * Math.cos(a), cy + R * 0.84 * Math.sin(a), R * 0.04, a - Math.PI / 2, a + Math.PI / 2, thin(P)); }
          const s = R * 0.5, gw = s * 0.28, gd = s * 0.14;
          [1, 0.92, 0.84].forEach(f => g.rect(cx - s * f, cy - s * f, 2 * s * f, 2 * s * f, o));
          for (let k = 0; k < 4; k++) {
            const rot = k * Math.PI / 2, P2 = (u, v) => [cx + u * Math.cos(rot) - v * Math.sin(rot), cy + u * Math.sin(rot) + v * Math.cos(rot)];
            g.poly([P2(-gw, -s), P2(-gw, -s - gd), P2(-gw * 1.5, -s - gd), P2(-gw * 1.5, -s - gd * 1.8), P2(gw * 1.5, -s - gd * 1.8), P2(gw * 1.5, -s - gd), P2(gw, -s - gd), P2(gw, -s)], o, false);
          }
          g.circle(cx, cy, s * 0.6, o); g.circle(cx, cy, s * 0.2, o);
          for (let i = 0; i < P.tInner; i++) { const a = i * 2 * Math.PI / P.tInner, b = a + Math.PI / P.tInner, r1 = s * 0.2, r2 = s * 0.58, mid = [cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)]; void b; g.poly([[cx + r1 * Math.cos(a - Math.PI / P.tInner), cy + r1 * Math.sin(a - Math.PI / P.tInner)], mid, [cx + r1 * Math.cos(a + Math.PI / P.tInner), cy + r1 * Math.sin(a + Math.PI / P.tInner)]], thin(P), false); }
          if (P.tGuides) g.lines([[cx - R, cy, cx + R, cy], [cx, cy - R, cx, cy + R], [cx - s, cy - s, cx + s, cy + s], [cx + s, cy - s, cx - s, cy + s]], { c: '#dddddd', w: 0.1 });
          return `Palace ${fmtLen(2 * s, P)} square inside a ${fmtLen(2 * R, P)} circle.`;
        });
      defTemplate(247, 'labyrinth-seed', 'Labyrinth drawing template (seed pattern)', 'Mandala',
        'The seed of the classical labyrinth (a cross, four angles and four dots) drawn large with faint guide rings above it: join the ends in order, always curving over the top, to draw a 3-, 7- or 11-circuit labyrinth.',
        [pSel('labC', 'Circuits', '7', [['3', '3 (cross only)'], ['7', '7 (cross, angles, dots)'], ['11', '11 (cross, two sets of angles, dots)']]), pBool('labRings', 'Faint guide rings', true)],
        (g, P, A) => {
          const nC = +P.labC, k = nC === 3 ? 1 : nC === 7 ? 2 : 3, cx = A.x + A.w / 2, R = Math.min(A.w / 2, A.h * 0.6) - 4, u = R / (nC + k + 0.5), cy = A.y + A.h - 12 - k * u, o = { c: P.ink2, w: 0.6 };
          g.line(cx - k * u, cy, cx + k * u, cy, o); g.line(cx, cy - k * u, cx, cy + k * u, o);
          for (let m = 1; m < k; m++) [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sy]) => g.poly([[cx + sx * m * u, cy + sy * k * u], [cx + sx * m * u, cy + sy * m * u], [cx + sx * k * u, cy + sy * m * u]], o, false));
          if (k > 1) g.dots([[cx + (k - 0.5) * u, cy + (k - 0.5) * u], [cx - (k - 0.5) * u, cy + (k - 0.5) * u], [cx + (k - 0.5) * u, cy - (k - 0.5) * u], [cx - (k - 0.5) * u, cy - (k - 0.5) * u]], 0.9, P.ink2);
          if (P.labRings) for (let i = 1; i <= nC + k; i++) g.arc(cx, cy - k * u, (i - 0.5) * u, Math.PI, 2 * Math.PI, { c: '#d8d8d8', w: 0.15 });
          g.text('Start: join the top of the cross to the next end on its right, then work outwards, left end to the next free right end.', cx, A.y + A.h - 4, { size: 2.6, align: 'center' });
          return `${nC}-circuit seed.`;
        });
      defTemplate(249, 'spirograph-guide', 'Spirograph guide rings and curves', 'Mandala',
        'A fixed ring with tooth marks, a rolling wheel with pen holes, and the curve they make (a hypotrochoid) drawn faint to colour or trace. Change the tooth counts and the hole.',
        [pInt('spR', 'Teeth on the ring', 96, 30, 150), pInt('spr', 'Teeth on the wheel', 36, 10, 100), pNum('spHole', 'Hole position (0 = centre, 1 = rim)', 0.75, 0, 1, 0.05), pBool('spWheel', 'Draw the wheel and its holes', true)],
        (g, P, A) => {
          const cx = A.x + A.w / 2, cy = A.y + A.h / 2, Rm = Math.min(A.w, A.h) / 2 - 3, R = P.spR, r = Math.min(P.spr, R - 1), k = Rm / R, d = P.spHole * r;
          const s = []; for (let i = 0; i < R; i++) { const a = i * 2 * Math.PI / R, t = i % 8 ? 1.2 : 2.4; s.push([cx + Rm * Math.cos(a), cy + Rm * Math.sin(a), cx + (Rm + t) * Math.cos(a), cy + (Rm + t) * Math.sin(a)]); }
          g.circle(cx, cy, Rm, { c: P.ink2, w: 0.45 }); g.lines(s, thin(P));
          const gg = (a, b) => (b ? gg(b, a % b) : a), turns = r / gg(R, r), pts = [];
          for (let i = 0; i <= turns * 360; i++) { const t = i * DEG; pts.push([cx + k * ((R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t)), cy + k * ((R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t))]); }
          g.poly(pts, { c: RED, w: 0.25, a: 0.7 }, false);
          if (P.spWheel) { const wx = cx + k * (R - r), wr = k * r; g.circle(wx, cy, wr, { c: P.ink2, w: 0.3, dash: [1.2, 0.8] }); for (let h = 0; h <= 10; h++) g.circle(wx + wr * h / 11 * 0.95, cy, 0.5, thin(P)); g.circle(wx + k * d, cy, 0.8, null, RED); }
          return `Ring ${R}, wheel ${r}: the curve closes after ${turns} turn${turns > 1 ? 's' : ''} and has ${R / gg(R, r)} lobes.`;
        });
    }
