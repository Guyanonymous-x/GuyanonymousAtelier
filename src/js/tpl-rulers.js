    /**
     * V6.1: printables for students who do not have the tools (Dave, 17 December 2026): paper rulers (metric, inch
     * and left-handed, template 410), paper compass strips (411), number rods in the Cuisenaire-style colours (412)
     * and counters and tokens (413). Everything is drawn at true size: printed at 100% ("Actual size"), 10 mm on the
     * page is 10 mm on paper, and every ruler and compass page carries a line to check that.
     * Metric and inches stay separate. The only sheet with both is the ruler with centimetres on one edge and inches on
     * the other, which Dave asked for; nothing here converts between the two.
     * Ruler ticks are placed from the zero by multiplication (never by adding steps up), so they do not drift.
     */
    const RULERS = (() => {
      const CAT = 'Maths, science & technical';
      const INK = '#1a1a1a', CUT = '#8c8c8c';
      const tw = (s, size) => pdfTextWidth(String(s)) * size / 1000;   // width of text drawn as it is
      const lang = () => (typeof I18N !== 'undefined' && I18N.cur) || 'en';
      const inSym = () => (lang() === 'fr' ? 'po' : 'in');   // the inch symbol in each language
      const cutO = v => ({ c: CUT, w: 0.25, abs: true, dash: v === 'dashed' ? [2, 1.4] : null });
      const fit = (g, s, x, y, w, o) => METRIC.fit(g, s, x, y, w, o);
      const para = (g, s, x, y, w, o) => METRIC.para(g, s, x, y, w, o);
      // draws fn in a frame with its origin at (x, y), turned a quarter turn clockwise if rot
      function frame(g, x, y, rot, fn) { g.c.save(); g.c.translate(x, y); if (rot) g.c.rotate(Math.PI / 2); try { fn(); } finally { g.c.restore(); } }

      /* The print check: a line exactly 10 cm (or 4 in) long, drawn at the bottom of A. Returns the height it takes.
         On a page too narrow for it, the line is 5 cm or 2 in. */
      function checkHeight(units) { return units.length * 10 + 7; }
      function printCheck(g, P, A, units) {
        const h = checkHeight(units);
        let y = A.y + A.h - h + 2.5;
        // Dave, 17 December 2026: rulers carry advice to print at 100% and check them before use
        fit(g, 'Before you use it: print at 100% (Actual size, not Fit to page), then check this line with a real ruler.', A.x, y + 1, A.w, { size: 3, bold: true, c: INK });
        y += 6;
        g.layer('Print check', () => units.forEach(u => {
          const big = A.w >= 104, L = u === 'cm' ? (big ? 100 : 50) : (big ? 4 : 2) * IN_MM;
          const lab = u === 'cm' ? (big ? '10 cm' : '5 cm') : (big ? '4 ' : '2 ') + inSym();
          g.line(A.x, y, A.x + L, y, { c: INK, w: 0.3, abs: true });
          g.lines([[A.x, y - 2, A.x, y + 2], [A.x + L, y - 2, A.x + L, y + 2]], { c: INK, w: 0.25, abs: true });
          fit(g, I18N.T('This line should be exactly {1} long. If not, print at 100% (Actual size).', lab), A.x, y + 5.2, A.w, { size: 2.7, c: INK });
          y += 10;
        }));
        return h;
      }

      /* ================= 410: printable rulers ================= */
      // A scale is its ticks [position from 0 in mm, tick length], its numbers [position, text] and its unit symbol.
      const INCH_K = [1, 2, 4, 8, 16], INCH_T = [7.5, 6, 4.6, 3.5, 2.6];
      function metricScale(kind, Lm) {
        const t = [], lab = [];
        if (kind === 'mm' || kind === 'mmcm') {
          for (let i = 0; i <= Lm; i++) {
            t.push([i, i % 10 === 0 ? 7.5 : i % 5 === 0 ? 5.3 : 3.3]);
            if (i % 10 === 0) lab.push([i, String(kind === 'mm' ? i : i / 10)]);
          }
        } else {
          const s = kind === 'cm' ? 10 : 100;
          for (let i = 0; i * s <= Lm; i++) { t.push([i * s, 7.5]); lab.push([i * s, String(i)]); }
        }
        return { t, lab, sym: kind === 'mmcm' ? 'cm' : kind, band: kind === 'cm' ? 10 : kind === 'dm' ? 100 : 0, L: Lm, first: kind === 'dm' ? 50 : 5 };
      }
      function inchScale(Li, d) {
        const t = [], lab = [];
        for (let j = 0; j <= Li * d; j++) {
          let k = 0; while ((j * INCH_K[k]) % d) k++;
          const x = j * IN_MM / d;
          t.push([x, INCH_T[k]]);
          if (j % d === 0) lab.push([x, String(j / d)]);
        }
        return { t, lab, sym: inSym(), band: 0, L: Li * IN_MM, first: 5 };
      }
      function rulerModel(P) {
        const sc = P.rScale, Lm = (+P.rLenM || 15) * 10, d = +P.rInch || 8;
        const Li = sc === 'metricIn' ? Math.max(1, Math.round(Lm / IN_MM)) : (+P.rLenI || 12);
        const top = sc === 'in' ? inchScale(Li, d) : metricScale(sc === 'metricIn' ? 'mmcm' : sc, Lm);
        const bot = sc === 'metricIn' ? inchScale(Li, d) : null;
        const edge = P.rZero === 'edge', z = edge ? 0 : +P.rInset;
        const len = Math.max(top.L, bot ? bot.L : 0);
        const Lb = z + len + (edge ? 4 : +P.rInset);
        const ns = P.rNum === 'normal' ? 3.4 : 4.4, cap = ns * 0.72;
        const yN = 7.5 + 1 + cap;                     // baseline of the numbers along the top edge
        let W;
        if (bot) W = yN + 6.5 + 8.5 + cap + (P.rName ? 5 : 0);
        else W = yN + 6 + (P.rName ? 7 : 0);
        W = Math.ceil(W);
        const yB = W - 8.5;                           // baseline of the numbers along the bottom edge
        return { top, bot, z, Lb, ns, cap, yN, yB, W, len };
      }
      // where to cut a ruler too long for the page: never through a number
      function splitRuler(M, maxLen, tab) {
        const labs = [];
        [M.top, M.bot].forEach(sc => sc && sc.lab.forEach(([p, t]) => labs.push([M.z + p, tw(t, M.ns) * 0.54])));
        const ok = b => labs.every(([u, hw]) => Math.abs(b - u) > hw + 1);
        const out = []; let a = 0;
        for (;;) {
          const room = maxLen - (out.length ? tab : 0);
          if (M.Lb - a <= room + 1e-6) { out.push([a, M.Lb]); return out; }
          let b = a + room;
          while (b > a + 25 && !ok(b)) b -= 0.25;
          if (b <= a + 25 || out.length > 40) return null;
          out.push([a, b]); a = b;
        }
      }
      /* One strip: the part [u0, u1] of the ruler (u measured from the zero end of the ruler), with a glue tab of length
         tab before it. Drawn with its top left corner at (x, y), lying along x, or down the page if vert. */
      function drawStrip(g, P, M, s) {
        const left = P.rHand === 'left', W = M.W, len = s.u1 - s.u0 + s.tab;
        const X = u => (left ? s.u1 - u : u - s.u0 + s.tab);
        const bx0 = left ? 0 : s.tab, bx1 = left ? len - s.tab : len;
        const inside = u => u >= s.u0 - 1e-6 && u <= s.u1 + 1e-6;
        frame(g, s.vert ? s.x + W : s.x, s.y, s.vert, () => {
          if (P.rFill === 'colour') {
            g.rect(bx0, 0, bx1 - bx0, W, null, P.rCol);
            // every other centimetre (or decimetre) a little darker, to count the units by
            const b = M.top.band;
            if (b) for (let k = 1; k * b < M.top.L + 1e-6; k += 2) {
              const a0 = Math.max(s.u0, M.z + k * b), a1 = Math.min(s.u1, M.z + (k + 1) * b, M.z + M.top.L);
              if (a1 > a0) g.fillRect(Math.min(X(a0), X(a1)), 0, Math.abs(X(a1) - X(a0)), W, '#000000', 0.07);
            }
          }
          if (s.tab) {
            const tx = left ? bx1 : 0;
            g.rect(tx, 0, s.tab, W, null, '#e4e4e4');
            g.text('Glue here', tx + s.tab / 2, W / 2, { size: 2.6, align: 'center', base: 'middle', rot: -90, c: '#555555' });
            g.line(left ? bx1 : bx0, 0, left ? bx1 : bx0, W, { c: CUT, w: 0.2, abs: true });
          }
          // ticks
          const segs = [];
          const ticks = (sc, bottom) => sc.t.forEach(([p, h]) => { const u = M.z + p; if (!inside(u)) return; const x = X(u); segs.push(bottom ? [x, W, x, W - h] : [x, 0, x, h]); });
          ticks(M.top, false); if (M.bot) ticks(M.bot, true);
          g.layer('Ticks', () => g.lines(segs, { c: INK, w: 0.15, abs: true }));
          // numbers: the one at an end of the strip is moved in so it is not cut off
          const nums = (sc, y) => sc.lab.forEach(([p, t]) => {
            const u = M.z + p; if (!inside(u)) return;
            let x = X(u), al = 'center'; const hw = tw(t, M.ns) * 0.54;
            // Dave, 17 December 2026: a 0 at the very end of the ruler sits a little in from the edge, with an arrow
            // pointing at the edge, so students see that the edge itself is the 0 line
            if (p === 0 && M.z === 0 && (Math.abs(x - bx0) < 0.01 || Math.abs(x - bx1) < 0.01)) {
              const atLeft = Math.abs(x - bx0) < 0.01, d = atLeft ? 1 : -1, ex = atLeft ? bx0 : bx1, ay = y - M.cap * 0.5, aw = 3.0;
              g.line(ex + d * aw, ay, ex + d * 1.3, ay, { c: INK, w: 0.3, abs: true });
              g.poly([[ex + d * 0.15, ay], [ex + d * 1.6, ay - 0.85], [ex + d * 1.6, ay + 0.85]], null, true, INK);
              g.text(t, ex + d * (aw + 0.5), y, { size: M.ns * 0.82, bold: false, align: atLeft ? 'left' : 'right', c: INK, free: true }); // smaller and not bold, so '1 0' is not read as 10
              return;
            }
            if (x - hw < bx0 + 0.4) { x = bx0 + 0.4; al = 'left'; } else if (x + hw > bx1 - 0.4) { x = bx1 - 0.4; al = 'right'; }
            g.text(t, x, y, { size: M.ns, bold: true, align: al, c: INK, free: true });
          });
          nums(M.top, M.yN); if (M.bot) nums(M.bot, M.yB);
          // unit symbols, next to the zero
          const sym = (sc, y) => { const u = M.z + sc.first; if (inside(u)) g.text(sc.sym, X(u), y, { size: 2.8, align: 'center', c: '#444444', free: true }); };
          sym(M.top, M.yN + 4); if (M.bot) sym(M.bot, M.yB - M.cap - 1.4);
          const midY = M.bot ? W / 2 + 1.2 : W - 2.4;
          // a name line on the piece with the zero
          if (P.rName && inside(M.z)) {
            const a = M.z + 18, fw = Math.min(70, s.u1 - a - 22);
            if (fw > 25) g.field(Math.min(X(a), X(a + fw)), M.bot ? W / 2 + 1.6 : M.yN + 8.5, fw, 'Name', { size: 3, line: { c: '#666666', w: 0.2 } });
          }
          // letters to match the pieces
          const L = String.fromCharCode(65 + s.piece);
          if (!s.last) g.text(L, X(s.u1) + (left ? 2.5 : -2.5), midY, { size: 3.2, bold: true, align: 'center', c: '#666666', free: true });
          if (s.tab) g.text(String.fromCharCode(64 + s.piece), X(s.u0) + (left ? -2.5 : 2.5), midY, { size: 3.2, bold: true, align: 'center', c: '#666666', free: true });
          if (left && s.last) g.text('Left-handed', 1.5, midY, { size: 2.2, c: '#777777' });
          g.layer('Cut lines', () => g.rect(0, 0, len, W, cutO(P.rCut)));
        });
      }
      function drawRulers(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'measure');
        const M = rulerModel(P), units = P.rScale === 'in' ? ['in'] : P.rScale === 'metricIn' ? ['cm', 'in'] : ['cm'];
        const B = { x: A.x, y: A.y, w: A.w, h: A.h - printCheck(g, P, A, units) - 2 };
        const gap = 3, tab = 12;
        let vert = false, maxLen = B.w;
        const textH = B.w < 150 ? 28 : 16;   // room kept at the top for how to join the pieces
        if (M.Lb > B.w + 1e-6) {
          if (M.Lb <= B.h + 1e-6) { vert = true; maxLen = B.h; }
          else { vert = B.h - textH > B.w; maxLen = vert ? B.h - textH : B.w; }
        }
        const pieces = splitRuler(M, maxLen, tab);
        if (!pieces) return 'The page is too small for this ruler.';
        if (pieces.length > 1) {
          para(g, I18N.T('Each ruler comes in {1} pieces. Cut them out, then glue the end of each piece onto the grey tab of the next, matching the letters and keeping the edges in a straight line.', pieces.length), B.x, B.y + 3.5, B.w, { size: 3, c: INK });
          B.h -= textH; B.y += textH;
        }
        const lens = pieces.map((p, i) => p[1] - p[0] + (i ? tab : 0));
        const lineLen = vert ? B.h : B.w, cross = vert ? B.w : B.h;
        const nLines = Math.max(0, Math.floor((cross + gap) / (M.W + gap) + 1e-9));
        const used = new Array(nLines).fill(0), placed = [];
        let sets = 0, partial = false;
        for (let n = 0; n < 300; n++) {
          const trial = used.slice(), pos = [];
          for (let i = 0; i < lens.length; i++) {
            const li = trial.findIndex(u => u + (u ? gap : 0) + lens[i] <= lineLen + 1e-6);
            if (li < 0) break;
            const o = trial[li] + (trial[li] ? gap : 0); trial[li] = o + lens[i]; pos.push([li, o, i]);
          }
          if (pos.length < lens.length) { if (!sets && pos.length) { placed.push(...pos); partial = true; } break; }
          placed.push(...pos); trial.forEach((v, i) => { used[i] = v; }); sets++;
        }
        placed.forEach(([li, o, i]) => {
          const off = li * (M.W + gap);
          drawStrip(g, P, M, { u0: pieces[i][0], u1: pieces[i][1], tab: i ? tab : 0, piece: i, last: i === pieces.length - 1, vert,
            x: vert ? B.x + off : B.x + o, y: vert ? B.y + o : B.y + off });
        });
        if (partial) return 'The page is too small for a whole ruler: use a bigger page or a shorter ruler.';
        if (!sets) return 'The page is too small for this ruler.';
        return pieces.length > 1 ? I18N.T('{1} rulers on this page, each in {2} pieces.', sets, pieces.length) : I18N.T('{1} rulers on this page.', sets);
      }
      defTemplate(410, 'printable-rulers', 'Printable rulers (metric, inch and left-handed)', CAT,
        'True-size paper rulers to print and cut out, as many as fit on the page: millimetres, centimetres, decimetres, or centimetres and millimetres; centimetres on one edge and inches on the other; or inches only, marked down to the inch, half, quarter, eighth or sixteenth. Left-handed rulers read from right to left with 0 on the right; on a ruler with two edges both zeros line up. Zero can sit a few millimetres in from the end (better for measuring) or right at the edge. A ruler too long for the page comes in pieces with a glue tab. Every page has a line to check that the printer prints at 100%.',
        [pSel('rScale', 'Scale', 'mmcm', [['mmcm', 'Centimetres and millimetres'], ['mm', 'Millimetres only'], ['cm', 'Centimetres only'], ['dm', 'Decimetres only'], ['metricIn', 'Centimetres on one edge, inches on the other'], ['in', 'Inches only']]),
          pSel('rHand', 'Hand', 'right', [['right', 'Traditional (0 on the left)'], ['left', 'Left-handed (0 on the right)']]),
          pSel('rZero', 'Where 0 is', 'inset', [['inset', 'A little in from the end'], ['edge', 'At the very end']]),
          pLen('rInset', 'Blank space before 0', 5, 2, 15, 0.5),
          pSel('rLenM', 'Length (metric rulers)', '15', [['10', '10 cm'], ['15', '15 cm'], ['20', '20 cm'], ['25', '25 cm'], ['30', '30 cm'], ['50', '50 cm'], ['100', '1 m']]),
          pSel('rLenI', 'Length (inches only)', '12', [['6', '6 in'], ['12', '12 in'], ['18', '18 in'], ['36', '36 in (1 yard)']]),
          pSel('rInch', 'Smallest inch mark', '8', [['1', 'Whole inches'], ['2', '1/2 in'], ['4', '1/4 in'], ['8', '1/8 in'], ['16', '1/16 in']]),
          pSel('rNum', 'Number size', 'big', [['big', 'Big (young children)'], ['normal', 'Normal']]),
          pSel('rFill', 'Look', 'colour', [['colour', 'Colour fill'], ['outline', 'Outline only (saves ink)']]),
          pCol('rCol', 'Ruler colour', '#fff2b3'),
          pBool('rName', 'Space for a name', true),
          pSel('rCut', 'Cut lines', 'solid', [['solid', 'Solid'], ['dashed', 'Dashed']]), PRINT_TIPS.param()],
        (g, P, A) => drawRulers(g, P, A));

      /* ================= 411: paper compasses ================= */
      const FR = ['', '¼', '½', '¾'];
      function inchLabel(k, q) { const w = Math.floor(k / q), r = (k % q) * (4 / q); return (w || !r ? String(w) : '') + FR[r]; }
      function drawCompasses(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'measure');
        const lv = P.cLevel, inch = lv === 'inch', pv = 8, gap = 3;
        const B = { x: A.x, y: A.y, w: A.w, h: A.h - printCheck(g, P, A, [inch ? 'in' : 'cm']) - 2 };
        const step = inch ? IN_MM / (+P.cInch || 4) : lv === 'g23' ? 10 : lv === 'g46' ? 5 : 1;
        const want = inch ? (+P.cMaxIn || 5) * IN_MM : (+P.cMax || 10) * 10;
        const R = Math.floor((Math.min(want, B.w - pv - 7) + 1e-6) / step) * step;
        if (R < 10) return 'The page is too small for a compass strip.';
        const W = lv === 'g46' ? 26 : lv === 'older' ? 20 : 18, len = pv + R + 7;
        // the holes: [distance from the centre, sideways offset, label]
        const holes = [];
        const n = Math.round(R / step);
        if (inch) for (let k = 1; k <= n; k++) holes.push([k * step, 0, inchLabel(k, +P.cInch || 4)]);
        else if (lv === 'g23') for (let k = 1; k <= n; k++) holes.push([k * 10, 0, k + ' cm']);
        else if (lv === 'g46') for (let k = 2; k <= n; k++) holes.push([k * 5, 0, METRIC.num(k / 2), METRIC.num(k)]);
        else { const DY = [0, -4, 2, -2, 4]; for (let r = 10; r <= n; r++) holes.push([r, DY[r % 5], r % 10 === 0 ? String(r / 10) : '']); }
        // instructions
        let y = B.y + 4;
        g.text('Paper compass', B.x, y, { size: 4.2, bold: true, c: INK });
        y += 5.5;
        const how = ['Print on card if you can, and cut out a strip.',
          'Put the strip on your paper with cardboard underneath. Push a pin or a sharp pencil through the centre hole to hold it still.',
          'Push your pencil point through the hole for the radius you want, then turn the strip all the way round the centre.'];
        const more = { g23: 'The numbers are the radius: how far the pencil is from the centre.', g46: 'r is the radius and d is the diameter, in centimetres. The diameter is twice the radius.',
          older: 'There is a hole every millimetre, staggered so the holes do not run together. The numbers are the radius in centimetres.', inch: 'The numbers are the radius in inches.' }[lv];
        how.forEach((s, i) => { g.text((i + 1) + '.', B.x, y, { size: 3, bold: true, c: INK, free: true }); y = para(g, s, B.x + 5, y, B.w - 5, { size: 3, c: INK }); });
        y = para(g, more, B.x, y + 0.8, B.w, { size: 3, bold: true, c: INK }) + 2;
        const rows = Math.floor((B.y + B.h - y + gap) / (W + gap) + 1e-9), per = Math.floor((B.w + gap) / (len + gap) + 1e-9);
        let count = 0;
        for (let r = 0; r < rows; r++) for (let c = 0; c < per; c++) {
          const x0 = B.x + c * (len + gap), y0 = y + r * (W + gap), cy = W / 2;
          count++;
          frame(g, x0, y0, false, () => {
            if (P.cFill === 'colour') g.rect(0, 0, len, W, null, P.cCol);
            if (lv !== 'older') g.line(pv, cy, pv + R, cy, { c: '#b0b0b0', w: 0.12, abs: true });
            // the centre
            g.circle(pv, cy, 1.4, { c: INK, w: 0.25, abs: true }, '#ffffff');
            g.lines([[pv - 2.6, cy, pv + 2.6, cy], [pv, cy - 2.6, pv, cy + 2.6]], { c: INK, w: 0.15, abs: true });
            fit(g, 'Centre', pv, W - 1.6, 13, { size: 2.2, align: 'center', c: '#444444' });
            const hr = lv === 'older' ? 0.55 : 0.9;
            const pts = holes.map(([r, dy]) => [pv + Math.sqrt(r * r - dy * dy), cy + dy]);
            g.layer('Holes', () => { g.circles(pts.map(p => [p[0], p[1], hr]), { c: INK, w: 0.2, abs: true }); g.dots(pts, 0.18, INK); });
            holes.forEach(([r, dy, t1, t2], i) => {
              const x = pts[i][0];
              if (lv === 'g46') {
                const whole = (r % 10) === 0;
                g.text(t1, x, cy - 2.2, { size: 2.6, bold: whole, align: 'left', base: 'middle', rot: -90, c: INK, free: true });
                g.text(t2, x, cy + 2.2, { size: 2.6, bold: whole, align: 'right', base: 'middle', rot: -90, c: '#555555', free: true });
              } else if (lv === 'older') { if (t1) { g.text(t1, x, 4, { size: 2.8, bold: true, align: 'center', c: INK, free: true }); g.line(x, 4.6, x, 6, { c: INK, w: 0.15, abs: true }); } }
              else g.text(t1, x, cy + 5.2, { size: inch ? 3 : 3.2, bold: true, align: 'center', c: INK, free: true });
            });
            if (lv === 'g46') { g.text('r', pv + 5, cy - 3, { size: 3, bold: true, italic: true, align: 'center', c: INK, free: true }); g.text('d', pv + 5, cy + 5.2, { size: 3, bold: true, italic: true, align: 'center', c: '#555555', free: true }); }
            if (lv === 'older') g.text('cm', pv, 4, { size: 2.6, align: 'center', c: '#444444', free: true });
            if (inch) g.text(inSym(), pv, 4.6, { size: 2.6, align: 'center', c: '#444444', free: true });
            g.layer('Cut lines', () => g.rect(0, 0, len, W, cutO(P.cCut)));
          });
        }
        return I18N.T('{1} compass strips on this page.', count);
      }
      defTemplate(411, 'paper-compass', 'Paper compass strips', CAT,
        'Strips of card that draw circles: push a pin through the centre hole and a pencil through the hole for the radius you want, then turn. Grades 2 and 3: a hole every centimetre, marked with the radius. Grades 4 to 6: a hole every 5 mm, marked with the radius and the diameter. Older students: a hole every millimetre, staggered so the holes stay apart. An inch strip has a hole every half or quarter inch. True size when printed at 100%.',
        [pSel('cLevel', 'Grade level', 'g46', [['g23', 'Grades 2 and 3: every centimetre'], ['g46', 'Grades 4 to 6: every 5 mm, radius and diameter'], ['older', 'Older students: every millimetre'], ['inch', 'Inches']]),
          pInt('cMax', 'Biggest radius (cm)', 10, 5, 15),
          pInt('cMaxIn', 'Biggest radius (inches)', 5, 3, 6),
          pSel('cInch', 'Inch holes every', '4', [['2', '1/2 in'], ['4', '1/4 in']]),
          pSel('cFill', 'Look', 'colour', [['colour', 'Colour fill'], ['outline', 'Outline only (saves ink)']]),
          pCol('cCol', 'Strip colour', '#d6eaf8'),
          pSel('cCut', 'Cut lines', 'solid', [['solid', 'Solid'], ['dashed', 'Dashed']]), PRINT_TIPS.param()],
        (g, P, A) => drawCompasses(g, P, A));

      /* ================= 412: number rods ================= */
      // [length, colour name, fill, number colour]: the colours of Cuisenaire rods (a trademark; named here only for the colours)
      const RODS = [[1, 'white', '#ffffff', '#333333'], [2, 'red', '#e0262b', '#ffffff'], [3, 'light green', '#7cc242', '#1a1a1a'], [4, 'purple', '#9b3d97', '#ffffff'],
        [5, 'yellow', '#ffd60a', '#1a1a1a'], [6, 'dark green', '#16733a', '#ffffff'], [7, 'black', '#262626', '#ffffff'], [8, 'brown', '#8a5a2b', '#ffffff'],
        [9, 'blue', '#1f5fbf', '#ffffff'], [10, 'orange', '#f58a1f', '#1a1a1a']];
      function rod(g, P, x, y, n, u) {
        const R = RODS[n - 1], col = P.oFill === 'colour', w = n * u;
        g.rect(x, y, w, u, null, col ? R[2] : '#ffffff');
        if (P.oMarks) { const segs = []; for (let k = 1; k < n; k++) segs.push([x + k * u, y + u * 0.18, x + k * u, y + u * 0.82]); g.lines(segs, { c: col && R[3] === '#ffffff' ? '#ffffff' : '#555555', w: 0.15, abs: true, a: 0.6 }); }
        const ns = Math.min(u * 0.55, 8);
        if (col) { if (P.oNums) g.text(String(n), x + w / 2, y + u / 2 + ns * 0.36, { size: ns, bold: true, align: 'center', c: R[3], free: true }); }
        else {
          if (P.oNums) g.text(String(n), x + u / 2, y + u / 2 + ns * 0.36, { size: ns, bold: true, align: 'center', c: INK, free: true });
          const cs = Math.min(u * 0.3, 3.4), room = (n - 1) * u - 2;
          if (n > 1 && g.textWidth(R[1], cs) < room) g.text(R[1], x + u + (n - 1) * u / 2, y + u / 2 + cs * 0.36, { size: cs, align: 'center', c: '#555555' });
        }
        g.rect(x, y, w, u, Object.assign(cutO(P.oCut), { c: col ? '#555555' : CUT }));
      }
      function rodKey(g, P, A) { // the colour key, for colouring in: returns its height
        const s = 3, items = RODS.map(R => [R, String(R[0]) + ' ' , R[1]]);
        let x = A.x, y = A.y + A.h - 2;
        const rowsNeeded = (() => { let xx = A.x, r = 1; items.forEach(([R, a, b]) => { const w = 5 + tw(a, s) + g.textWidth(b, s) + 4; if (xx + w > A.x + A.w) { r++; xx = A.x; } xx += w; }); return r; })();
        y = A.y + A.h - (rowsNeeded - 1) * 6 - 2;
        items.forEach(([R, a, b]) => {
          const w = 5 + tw(a, s) + g.textWidth(b, s) + 4;
          if (x + w > A.x + A.w) { x = A.x; y += 6; }
          g.rect(x, y - 3.4, 4, 4, { c: '#555555', w: 0.2, abs: true }, R[2]);
          g.text(a, x + 5, y, { size: s, bold: true, c: INK, free: true });
          g.text(b, x + 5 + tw(a, s), y, { size: s, c: INK });
          x += w;
        });
        return rowsNeeded * 6 + 2;
      }
      function drawRods(g, P, A) {
        A = PRINT_TIPS.reserve(g, P, A, 'pieces');
        const u = +P.oUnit || 10, sh = P.oGap === 'shared', gap = sh ? 0 : 3;
        const B = { x: A.x, y: A.y, w: A.w, h: A.h };
        if (P.oFill !== 'colour') B.h -= rodKey(g, P, A) + 3;
        let note = '';
        if (P.oLayout === 'staircase') {
          const bw = 10 * u, bg = 6, cols = Math.floor((B.w + bg) / (bw + bg) + 1e-9), rows = Math.floor((B.h + bg) / (bw + bg) + 1e-9);
          if (cols && rows) {
            for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (let k = 1; k <= 10; k++) rod(g, P, B.x + c * (bw + bg), B.y + r * (bw + bg) + (k - 1) * u, k, u);
            return I18N.T('{1} staircases on this page.', rows * cols);
          }
          note = 'The staircase does not fit: turn the page to landscape or use smaller rods. ';
        }
        const rowGap = sh ? 0 : 2.5, setGap = 3;
        // rows of rods; each takes the longest rods that still fit (first fit, longest first)
        const pack = list => { const rows = []; for (const n of list) { const L = n * u; let r = rows.find(q => q.w + (q.w ? gap : 0) + L <= B.w + 1e-6); if (!r) { if (L > B.w + 1e-6) return null; r = { w: 0, rods: [] }; rows.push(r); } r.rods.push([r.w + (r.w ? gap : 0), n]); r.w += (r.w ? gap : 0) + L; } return rows; };
        let made = 0, y = B.y;
        const drawRows = rows => rows.forEach((r, i) => r.rods.forEach(([o, n]) => rod(g, P, B.x + o, y + i * (u + rowGap), n, u)));
        if (P.oSet === 'full') {
          // each set keeps its own rows, so a set is one block to cut from the sheet
          const rows = pack([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]), h = rows ? rows.length * u + (rows.length - 1) * rowGap : 0;
          while (rows && y + h <= B.y + B.h + 1e-6 && made < 100) { drawRows(rows); y += h + setGap; made++; }
        } else {
          const n = +P.oSet, per = Math.floor((B.w + gap) / (n * u + gap) + 1e-9);
          const nRows = Math.floor((B.h + rowGap) / (u + rowGap) + 1e-9);
          if (per > 0) { const row = { rods: [] }; for (let k = 0; k < per; k++) row.rods.push([k * (n * u + gap), n]); drawRows(new Array(nRows).fill(row)); made = per * nRows; }
        }
        return note + (P.oSet === 'full' ? I18N.T('{1} full sets of rods on this page.', made) : I18N.T('{1} rods on this page.', made));
      }
      defTemplate(412, 'number-rods', 'Number rods (Cuisenaire-style colours)', CAT,
        'Paper number rods to cut out, 1 to 10 units long, in the colours of Cuisenaire rods: 1 white, 2 red, 3 light green, 4 purple, 5 yellow, 6 dark green, 7 black, 8 brown, 9 blue, 10 orange. A full set or many of one length; in colour, or as outlines to colour in with a key; true size (1 cm units) or bigger for small hands; laid out to cut with straight lines, or as a staircase.',
        [pSel('oSet', 'Rods', 'full', [['full', 'Full sets (1 to 10)'], ['1', 'Only 1 (white)'], ['2', 'Only 2 (red)'], ['3', 'Only 3 (light green)'], ['4', 'Only 4 (purple)'], ['5', 'Only 5 (yellow)'],
          ['6', 'Only 6 (dark green)'], ['7', 'Only 7 (black)'], ['8', 'Only 8 (brown)'], ['9', 'Only 9 (blue)'], ['10', 'Only 10 (orange)']]),
          pSel('oLayout', 'Layout', 'cutout', [['cutout', 'Packed to cut out'], ['staircase', 'Staircase (1 to 10)']]),
          pSel('oUnit', 'Unit size', '10', [['10', '1 cm (true size)'], ['15', '1.5 cm'], ['20', '2 cm (for small hands)']]),
          pSel('oFill', 'Look', 'colour', [['colour', 'Colour'], ['outline', 'Outlines to colour in']]),
          pBool('oNums', 'Numbers on the rods', true),
          pBool('oMarks', 'Unit marks on the rods', false),
          pSel('oGap', 'Spacing', 'shared', [['shared', 'Touching: one cut between rods'], ['gap', 'Gaps between rods']]),
          pSel('oCut', 'Cut lines', 'solid', [['solid', 'Solid'], ['dashed', 'Dashed']]), PRINT_TIPS.param()],
        (g, P, A) => drawRods(g, P, A));

      /* ================= 413: counters and tokens ================= */
      const MIX = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22'];
      let HEART = null;
      function heartPts() {
        if (HEART) return HEART;
        const raw = []; for (let k = 0; k < 72; k++) { const t = k / 72 * Math.PI * 2; raw.push([16 * Math.pow(Math.sin(t), 3), -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); }
        const xs = raw.map(p => p[0]), ys = raw.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.max(x1 - x0, y1 - y0);
        HEART = raw.map(p => [(p[0] - (x0 + x1) / 2) / s, (p[1] - (y0 + y1) / 2) / s]);
        return HEART;
      }
      function token(g, P, kind, cx, cy, s, col, label) {
        const fill = P.tFill === 'colour' ? col : null, line = { c: INK, w: 0.3, abs: true };
        if (kind === 'square') { if (fill) g.rect(cx - s / 2, cy - s / 2, s, s, null, fill); return; }
        if (kind === 'circle' || kind === 'two') { g.circle(cx, cy, s / 2 - 1, line, fill); return; }
        if (kind === 'num') {
          g.circle(cx, cy, s / 2 - 1, line, fill ? METRIC.tint(fill, 0.55) : null);
          const ns = s * (label.length > 1 ? 0.42 : 0.5);
          g.text(label, cx, cy + ns * 0.36, { size: ns, bold: true, align: 'center', c: INK, free: true });
          return;
        }
        if (kind === 'star') { const pts = []; const ro = s * 0.47, ri = ro * 0.42; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? ri : ro; pts.push([cx + r * Math.cos(a), cy + 0.04 * s + r * Math.sin(a)]); } g.poly(pts, line, true, fill); return; }
        if (kind === 'heart') { const k = s * 0.86; g.poly(heartPts().map(p => [cx + p[0] * k, cy + p[1] * k]), line, true, fill); }
      }
      function drawTokens(g, P, A, local, info) {
        A = PRINT_TIPS.reserve(g, P, A, 'pieces');
        const kind = P.tShape, two = kind === 'two', fold = two && P.tTwo === 'fold', duplex = two && P.tTwo === 'duplex';
        const s = +P.tSize || 20, cw = fold ? 2 * s : s;
        const how = two ? (fold ? 'Cut out each pair. Fold it on the dashed line with the colours outside, glue it shut, then cut round the circle.'
          : duplex ? 'Print this sheet on both sides of the paper (flip on the long edge), then cut out: each counter is a different colour on each side.'
            : 'Cut out the counters and glue them back to back in pairs, one of each colour.')
          : kind === 'square' ? 'Cut along the lines: every cut is a straight line.' : 'Cut along the straight lines. Cut round the shapes too if you like.';
        const y = para(g, how, A.x, A.y + 3.5, A.w, { size: 3, c: INK }) + 1;
        const B = { x: A.x, y, w: A.w, h: A.y + A.h - y };
        let cols = Math.floor(B.w / cw + 1e-9);
        const rows = Math.floor(B.h / s + 1e-9);
        // centred on the page (not the margins), so both sides of a two-sided sheet line up
        const midX = duplex && info && info.W ? info.W / 2 : B.x + B.w / 2;
        while (cols > 0 && (midX - cols * cw / 2 < B.x - 1e-6 || midX + cols * cw / 2 > B.x + B.w + 1e-6)) cols--;
        if (!cols || !rows) return 'The page is too small for tokens this big.';
        const x0 = midX - cols * cw / 2, gw = cols * cw, gh = rows * s;
        const c1 = P.tCol, c2 = P.tCol2, max = P.tNum === '10' ? 11 : 21;
        let i = 0;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
          const x = x0 + c * cw, yy = B.y + r * s;
          if (fold) { token(g, P, 'two', x + s / 2, yy + s / 2, s, c1); token(g, P, 'two', x + 1.5 * s, yy + s / 2, s, c2); continue; }
          const col = two ? (duplex ? (local ? c2 : c1) : (c % 2 ? c2 : c1)) : (P.tMix ? MIX[r % MIX.length] : c1);
          token(g, P, kind, x + s / 2, yy + s / 2, s, col, String(i % max));
        }
        // the cutting grid: every line is a straight cut across the sheet
        const segs = [];
        for (let c = 0; c <= cols; c++) segs.push([x0 + c * cw, B.y, x0 + c * cw, B.y + gh]);
        for (let r = 0; r <= rows; r++) segs.push([x0, B.y + r * s, x0 + gw, B.y + r * s]);
        g.layer('Cut lines', () => g.lines(segs, cutO(P.tCut)));
        if (fold) { const f = []; for (let c = 0; c < cols; c++) f.push([x0 + c * cw + s, B.y, x0 + c * cw + s, B.y + gh]); g.layer('Fold lines', () => g.lines(f, { c: '#333333', w: 0.3, abs: true, dash: [3, 1, 0.8, 1] })); }
        return I18N.T('{1} tokens on this page.', rows * cols);
      }
      defTemplate(413, 'counters-tokens', 'Counters and tokens to cut out', CAT,
        'Counters and tokens laid out on a grid, so every cut is a straight line: squares, circles with a square cutting guide, two-colour counters (fold and glue, side by side, or a two-sided sheet), stars, hearts and number tokens from 0 to 10 or 0 to 20. In colour, mixed colours, or blank for students to colour in.',
        [pSel('tShape', 'Tokens', 'circle', [['square', 'Squares (easiest to cut)'], ['circle', 'Circles (with a square cutting guide)'], ['two', 'Two-colour counters'], ['star', 'Stars'], ['heart', 'Hearts'], ['num', 'Number tokens']]),
          pLen('tSize', 'Size', 20, 12, 40, 1),
          pSel('tFill', 'Look', 'colour', [['colour', 'Colour'], ['blank', 'Blank, to colour in']]),
          pBool('tMix', 'Mixed colours (one colour per row)', true),
          pCol('tCol', 'Colour', '#e74c3c'),
          pCol('tCol2', 'Second colour (two-colour counters)', '#f1c40f'),
          pSel('tTwo', 'Two-colour counters', 'fold', [['fold', 'Fold and glue'], ['side', 'Side by side, glue back to back'], ['duplex', 'Two-sided sheet (2 pages)']]),
          pSel('tNum', 'Numbers', '20', [['10', '0 to 10'], ['20', '0 to 20']]),
          pSel('tCut', 'Cut lines', 'solid', [['solid', 'Solid'], ['dashed', 'Dashed']]), PRINT_TIPS.param()],
        (g, P, A, local, info) => drawTokens(g, P, A, local, info),
        { pages: P => (P.tShape === 'two' && P.tTwo === 'duplex' ? 2 : 1) });

      return { RODS, rulerModel, inchScale, metricScale };
    })();
