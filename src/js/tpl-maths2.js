    /**
     * V5.0: more maths worksheets for the classroom (educator spec, section C): number bonds, column work on squared
     * grids, long division, word problems, function tables, coins, angles and mazes. Generated sheets are seeded,
     * so the same settings always make the same sheet, and most can add an answer-key page.
     */
    (() => {
      const CAT = 'Maths, science & technical';
      const KEYC = '#c0392b';
      const HEAD = def => [pText('sheetTitle', 'Title', def), pBool('nameLine', 'Name and date line', true)];
      const KEY = pBool('key', 'Add an answer-key page', true);
      const SEED = pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999);
      // more blank squares around each problem, for more room or another method of working
      const PAD = [pInt('gPadT', 'Blank rows of squares at the top', 0, 0, 10), pInt('gPadB', 'Blank rows of squares at the bottom', 0, 0, 10), pInt('gPadR', 'Blank columns of squares on the right', 0, 0, 10)];
      const keyPages = P => P.key ? 2 : 1, isKey = (P, i) => P.key && i === 1;
      const ink = P => P.ink2 || '#3f75a6';
      const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
      function top(g, P, A, sub) {
        let y = A.y;
        if (P.nameLine) {
          const w = A.w; g.text('Name:', A.x, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + 12, y + 5.6, A.x + w * 0.62, y + 5.6, { c: P.ink, w: 0.2 });
          g.text('Date:', A.x + w * 0.66, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + w * 0.66 + 11, y + 5.6, A.x + w, y + 5.6, { c: P.ink, w: 0.2 }); y += 8;
        }
        if (P.sheetTitle) { g.text(P.sheetTitle + (sub ? ' ' + sub : ''), A.x + A.w / 2, y + 6.5, { size: 5.5, bold: true, align: 'center', c: P.textCol }); y += 10; }
        return { x: A.x, y, w: A.w, h: A.y + A.h - y };
      }
      const wrapText = I18N.wrapper(function (g, str, maxW, size) { const out = []; let cur = ''; String(str || '').split(/\s+/).filter(Boolean).forEach(t => { const s = cur ? cur + ' ' + t : t; if (g.textWidth(s, size) > maxW && cur) { out.push(cur); cur = t; } else cur = s; }); if (cur) out.push(cur); return out; }, 1);
      function cells(A, n, bw, bh, gap) { const cols = Math.max(1, Math.floor((A.w + gap) / (bw + gap))), rows = Math.max(1, Math.floor((A.h + gap) / (bh + gap))), per = Math.min(n, cols * rows); const ox = A.x + (A.w - (cols * (bw + gap) - gap)) / 2; return { cols, rows, per, at: i => [ox + (i % cols) * (bw + gap), A.y + Math.floor(i / cols) * (bh + gap)] }; }

      /* ---------- 380 number bonds ---------- */
      defTemplate(380, 'number-bonds', 'Number bonds (part, part, whole)', CAT,
        'A whole circle joined to two part circles. Give the whole and one part, both parts, or leave them all blank; the key page fills in the missing numbers.',
        HEAD('Number bonds').concat([pSel('nbMode', 'Given', 'mixed', [['mixed', 'Mixed: find the whole or a part'], ['part', 'The whole and one part'], ['whole', 'Both parts'], ['blank', 'Nothing (blank bonds)']]),
          pInt('nbMin', 'Smallest whole', 5, 2, 999), pInt('nbMax', 'Largest whole', 10, 2, 999), pSel('nbPer', 'Bonds per page', '8', [['6', '6'], ['8', '8'], ['12', '12'], ['15', '15']]), SEED, KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const key = isKey(P, pageIdx) && P.nbMode !== 'blank', A = top(g, P, A0, key ? '(answer key)' : ''), n = +P.nbPer, cols = n <= 8 ? 2 : 3, rows = Math.ceil(n / cols), cw = A.w / cols, ch = A.h / rows;
          const r = makeRng(P.seed * 911 + 7), lo = Math.min(P.nbMin, P.nbMax), hi = Math.max(P.nbMin, P.nbMax);
          for (let i = 0; i < n; i++) {
            const w = ri(r, lo, hi), a = w >= 2 ? ri(r, 1, w - 1) : ri(r, 0, w), b = w - a, mode = P.nbMode === 'mixed' ? (r() < 0.5 ? 'part' : 'whole') : P.nbMode, hideA = r() < 0.5;
            const x = A.x + (i % cols) * cw, y = A.y + Math.floor(i / cols) * ch, R = Math.min(cw * 0.16, ch * 0.2), cx = x + cw / 2, wy = y + R + 3, py = y + ch - R - 4, px = cw * 0.24;
            const show = { w: mode === 'part', a: mode === 'whole' || (mode === 'part' && !hideA), b: mode === 'whole' || (mode === 'part' && hideA) };
            [[cx - px, py], [cx + px, py]].forEach(([qx, qy]) => { const d = Math.hypot(qx - cx, qy - wy), ux = (qx - cx) / d, uy = (qy - wy) / d; g.line(cx + ux * R, wy + uy * R, qx - ux * R * 0.85, qy - uy * R * 0.85, { c: ink(P), w: 0.5 }); });
            g.circle(cx, wy, R, { c: ink(P), w: 0.6 }, '#f3f6fa'); g.circle(cx - px, py, R * 0.85, { c: ink(P), w: 0.6 }); g.circle(cx + px, py, R * 0.85, { c: ink(P), w: 0.6 });
            const put = (v, qx, qy, shown, s) => { if (P.nbMode === 'blank') return; if (shown) g.text(String(v), qx, qy, { size: s, bold: true, align: 'center', base: 'middle', c: P.textCol }); else if (key) g.text(String(v), qx, qy, { size: s, bold: true, align: 'center', base: 'middle', c: KEYC }); };
            put(w, cx, wy, show.w, R * 0.7); put(a, cx - px, py, show.a, R * 0.6); put(b, cx + px, py, show.b, R * 0.6);
          }
          return `${n} bonds, wholes from ${lo} to ${hi}.`;
        }, { pages: P => P.nbMode === 'blank' ? 1 : keyPages(P) });

      /* ---------- 381 column work on a squared grid ---------- */
      function colProblem(r, P) {
        const nd = d => d <= 1 ? ri(r, 1, 9) : ri(r, Math.pow(10, d - 1), Math.pow(10, d) - 1);
        let a = nd(P.dA), b = nd(P.dB); while (P.cwOp !== '+' && P.cwOp !== '−' && String(b).includes('0')) b = nd(P.dB); const op = P.cwOp === 'mixed' ? ['+', '−', '×'][ri(r, 0, 2)] : P.cwOp;
        if (op === '−' && b > a) [a, b] = [b, a];
        return { a, b, op, ans: op === '+' ? a + b : op === '−' ? a - b : a * b };
      }
      defTemplate(381, 'column-grid', 'Column addition, subtraction and multiplication on squares', CAT,
        'Problems written on squared paper, one digit to a square, so place values line up. Choose the operation and the number of digits; the key page writes the answers in.',
        HEAD('Column practice').concat([pSel('cwOp', 'Operation', '+', [['+', 'Addition'], ['−', 'Subtraction'], ['×', 'Multiplication'], ['mixed', 'Mixed']]), pInt('dA', 'Digits in the top number', 3, 1, 6), pInt('dB', 'Digits in the bottom number', 3, 1, 6),
          pLen('sq', 'Square size', 7, 4, 14, 0.5), pInt('cwMax', 'Problems (most that fit)', 12, 1, 40), pBool('carry', 'A row for carrying and borrowing', true), ...PAD, SEED, KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const key = isKey(P, pageIdx), A = top(g, P, A0, key ? '(answer key)' : ''), r = makeRng(P.seed * 733 + 3), s = P.sq;
          const probs = Array.from({ length: P.cwMax }, () => colProblem(r, P)), W = Math.max(...probs.map(p => String(p.ans).length), P.dA, P.dB);
          const pT = P.gPadT || 0, pB = P.gPadB || 0, pR = P.gPadR || 0, rowsFor = p => pT + pB + (P.carry ? 1 : 0) + 2 + (p.op === '×' && p.b >= 10 ? String(p.b).length + 1 : 1);
          const bw = (W + 1.6 + pR) * s, gap = s * 0.8, per = Math.max(1, Math.floor((A.w + gap) / (bw + gap))), ox = A.x + (A.w - (per * (bw + gap) - gap)) / 2, place = [];
          for (let i = 0, y = A.y; i < probs.length; i += per) { const row = probs.slice(i, i + per), rh = Math.max(...row.map(rowsFor)) * s; if (y + rh > A.y + A.h + 0.01) break; row.forEach((p, j) => place.push([ox + j * (bw + gap), y])); y += rh + gap * 1.6; }
          const L = { per: place.length };
          probs.slice(0, L.per).forEach((p, i) => {
            const [x0, y0] = place[i], cols = W + 1 + pR, rc = W + 1, rows = rowsFor(p);
            g.text(`${i + 1}.`, x0, y0 + s * 0.7, { size: Math.min(3.2, s * 0.4), c: '#888888' });
            const gx = x0 + s * 0.6, gy = y0;
            for (let c = 0; c <= cols; c++) g.line(gx + c * s, gy, gx + c * s, gy + rows * s, { c: '#c9d6e3', w: 0.15 });
            for (let k = 0; k <= rows; k++) g.line(gx, gy + k * s, gx + cols * s, gy + k * s, { c: '#c9d6e3', w: 0.15 });
            const put = (str, row, col) => [...String(str)].reverse().forEach((d, k) => g.text(d, gx + (col - k - 0.5) * s, gy + (row + 0.55) * s, { size: s * 0.62, align: 'center', base: 'middle', c: col === undefined ? P.textCol : P.textCol }));
            let row = pT + (P.carry ? 1 : 0);
            put(p.a, row, rc); row++; put(p.b, row, rc); g.text(p.op, gx + 0.5 * s, gy + (row + 0.55) * s, { size: s * 0.62, align: 'center', base: 'middle', c: P.textCol }); row++;
            g.line(gx + 0.2 * s, gy + row * s, gx + rc * s - 0.2 * s, gy + row * s, { c: P.textCol, w: 0.45 });
            if (p.op === '×' && p.b >= 10) { const rowsP = String(p.b).length; if (key) [...String(p.b)].reverse().forEach((d, k) => put(p.a * +d, row + k, rc - k)); row += rowsP; g.line(gx + 0.2 * s, gy + row * s, gx + rc * s - 0.2 * s, gy + row * s, { c: P.textCol, w: 0.45 }); }
            if (key) [...String(p.ans)].reverse().forEach((d, k) => g.text(d, gx + (rc - k - 0.5) * s, gy + (row + 0.55) * s, { size: s * 0.62, align: 'center', base: 'middle', c: KEYC }));
          });
          return `${L.per} problems${L.per < P.cwMax ? ` (${P.cwMax - L.per} did not fit; use smaller squares)` : ''}.`;
        }, { pages: keyPages });

      /* ---------- 382 long division ---------- */
      defTemplate(382, 'long-division', 'Long division frames', CAT,
        'Division brackets with the dividend written in and a grid of squares underneath for the working. Choose the digits; answers can be exact or have remainders.',
        HEAD('Long division').concat([pInt('ldDigits', 'Digits in the dividend', 3, 2, 6), pInt('ldDivisor', 'Digits in the divisor', 1, 1, 2), pBool('ldRem', 'Allow remainders', false), pSel('ldPer', 'Problems per page', '6', [['4', '4'], ['6', '6'], ['8', '8']]), ...PAD, SEED, KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const pT = P.gPadT || 0, pB = P.gPadB || 0, pR = P.gPadR || 0;
          const key = isKey(P, pageIdx), A = top(g, P, A0, key ? '(answer key)' : ''), r = makeRng(P.seed * 457 + 11), n = +P.ldPer, cols = 2, rows = Math.ceil(n / cols), cw = A.w / cols, ch = A.h / rows;
          for (let i = 0; i < n; i++) {
            const dv = P.ldDivisor === 1 ? ri(r, 2, 9) : ri(r, 11, 99); let dd = ri(r, Math.pow(10, P.ldDigits - 1), Math.pow(10, P.ldDigits) - 1);
            if (!P.ldRem) { dd -= dd % dv; if (dd < Math.pow(10, P.ldDigits - 1)) dd += dv; }
            const q = Math.floor(dd / dv), rem = dd % dv, x0 = A.x + (i % cols) * cw + 4, y0 = A.y + Math.floor(i / cols) * ch + 2, ds = String(dd), dvs = String(dv);
            if (langNow() === 'fr') { // as taught in Quebec: dividend on the left, divisor to the right of the bar, quotient under the divisor
              const rc = Math.max(dvs.length, ds.length) + 1, s = Math.min(8, (cw - 10) / (ds.length + rc + 1.4 + pR), (ch - 6) / (2 * ds.length + 2 + pT + pB)), gx = x0 + s * 1.4, gy = y0 + s * (0.4 + pT);
              const gr = Math.min(2 * ds.length + 1 + pB, Math.floor((ch - s * (1.5 + pT)) / s)), vx = gx + ds.length * s, gc = ds.length + rc + pR, dig = (t, x, y, c, sz) => g.text(t, x, y, { size: sz || s * 0.62, align: 'center', base: 'middle', c });
              g.text(`${i + 1}.`, x0, y0 + 3, { size: 3, c: '#888888' });
              for (let c = 0; c <= gc; c++) g.line(gx + c * s, gy - pT * s, gx + c * s, gy + gr * s, { c: '#c9d6e3', w: 0.15 });
              for (let k = -pT; k <= gr; k++) g.line(gx, gy + k * s, gx + gc * s, gy + k * s, { c: '#c9d6e3', w: 0.15 });
              g.line(vx, gy - s * 0.15, vx, gy + gr * s, { c: P.textCol, w: 0.5 }); g.line(vx, gy + s, vx + rc * s, gy + s, { c: P.textCol, w: 0.5 });
              ds.split('').forEach((d, k) => dig(d, gx + (k + 0.5) * s, gy + s * 0.58, P.textCol));
              dvs.split('').forEach((d, k) => dig(d, vx + (k + 0.5) * s, gy + s * 0.58, P.textCol));
              if (key) { String(q).split('').forEach((d, k) => dig(d, vx + (k + 0.5) * s, gy + s * 1.58, KEYC)); if (rem) g.text(I18N.mark(`reste ${rem}`), vx + s * 0.3, gy + s * 2.58, { size: s * 0.5, base: 'middle', c: KEYC }); }
              continue;
            }
            const s = Math.min(8, (cw - 14) / (ds.length + dvs.length + 3 + pR), (ch - 6) / (2 * ds.length + 2 + pT + pB)), gx = x0 + (dvs.length + 1.2) * s, gy = y0 + s * (1.2 + pT);
            g.text(`${i + 1}.`, x0, y0 + 3, { size: 3, c: '#888888' });
            const gc = ds.length + 1 + pR, gr = Math.min(2 * ds.length + 1 + pB, Math.floor((ch - s * (2.5 + pT)) / s));
            for (let c = 0; c <= gc; c++) g.line(gx + c * s, gy - (1 + pT) * s, gx + c * s, gy + gr * s, { c: '#c9d6e3', w: 0.15 });
            for (let k = -1 - pT; k <= gr; k++) g.line(gx, gy + k * s, gx + gc * s, gy + k * s, { c: '#c9d6e3', w: 0.15 });
            dvs.split('').forEach((d, k) => g.text(d, gx - (dvs.length - k) * s - 0.6 * s + s * 0.5, gy + s * 0.58, { size: s * 0.62, align: 'center', base: 'middle', c: P.textCol }));
            const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([gx - 0.15 * s + Math.sin(t * Math.PI) * s * 0.28, gy + t * s * 1.02]); } g.poly(pts, { c: P.textCol, w: 0.5 }, false);
            g.line(gx - 0.15 * s, gy, gx + (gc - pR) * s, gy, { c: P.textCol, w: 0.5 });
            ds.split('').forEach((d, k) => g.text(d, gx + (k + 0.5) * s, gy + s * 0.58, { size: s * 0.62, align: 'center', base: 'middle', c: P.textCol }));
            if (key) { String(q).split('').reverse().forEach((d, k) => g.text(d, gx + (ds.length - k - 0.5) * s, gy - s * 0.42, { size: s * 0.62, align: 'center', base: 'middle', c: KEYC })); if (rem) g.text(`r ${rem}`, gx + (ds.length + 0.3) * s, gy - s * 0.42, { size: s * 0.5, base: 'middle', c: KEYC }); }
          }
          return `${n} problems.`;
        }, { pages: keyPages });

      /* ---------- 383 word problem organizer ---------- */
      defTemplate(383, 'word-problem', 'Word-problem organizer', CAT,
        'The problem at the top (typed in, or lines to copy it), then boxes for what I know, what I need to find, a picture or model, the number sentence and the answer sentence.',
        HEAD('Solve it').concat([Object.assign(pText('wpText', 'Problems (one per line; blank for lines to copy it)', 'Maya has 24 stickers. She gives 8 to her brother and then buys 15 more. How many stickers does she have now?'), { multi: true }), pSel('wpPer', 'Problems per page', '1', [['1', '1'], ['2', '2']]), pBool('wpKnow', 'Know and find boxes', true)]),
        (g, P, A0, local, { pageIdx }) => {
          const qs = String(P.wpText || '').split(/\n+/).map(s => s.trim()).filter(Boolean), per = +P.wpPer, mine = qs.length ? qs.slice(pageIdx * per, pageIdx * per + per) : Array(per).fill('');
          const A = top(g, P, A0), ph = A.h / per;
          mine.forEach((q, k) => {
            let y = A.y + k * ph; const H = ph - (per > 1 ? 6 : 0), x = A.x, w = A.w, gap = 3, o = { c: ink(P), w: 0.45 };
            if (k) g.line(x, y - 3, x + w, y - 3, { c: '#999999', w: 0.25, dash: [2, 1.5] });
            const L = q ? wrapText(g, q, w - 8, 3.8) : [], qh = Math.max(16, L.length * 5.4 + 8);
            g.rect(x, y, w, qh, o); g.fillRect(x, y, w, qh, '#f3f6fa', 1); g.rect(x, y, w, qh, o); g.text('Problem', x + 2.5, y + 4.5, { size: 3.4, bold: true, c: P.textCol });
            if (q) L.forEach((l, i) => g.text(l, x + 4, y + 10 + i * 5.4, { size: 3.8, c: P.textCol })); else for (let l = y + 13; l < y + qh - 1; l += 7) g.line(x + 3, l, x + w - 3, l, { c: P.ink, w: 0.15 });
            y += qh + gap;
            const rest = H - qh - gap, kh = P.wpKnow ? rest * 0.24 : 0, dh = rest * (P.wpKnow ? 0.42 : 0.6), eh = rest * 0.13;
            const lab = (t, bx, by, bw, bh, lines) => { g.rect(bx, by, bw, bh, o); g.text(t, bx + 2.5, by + 4.5, { size: 3.4, bold: true, c: P.textCol }); if (lines) for (let l = by + 12; l < by + bh - 1; l += 7) g.line(bx + 3, l, bx + bw - 3, l, { c: P.ink, w: 0.15 }); };
            if (P.wpKnow) { lab('What I know', x, y, (w - gap) / 2, kh - gap, true); lab('What I need to find', x + (w + gap) / 2, y, (w - gap) / 2, kh - gap, true); y += kh; }
            lab('Draw it or model it', x, y, w, dh - gap, false); y += dh;
            lab('Number sentence', x, y, w, eh - gap, false); g.line(x + 35, y + eh - gap - 4, x + w - 4, y + eh - gap - 4, { c: P.ink, w: 0.2 }); y += eh;
            lab('Answer sentence', x, y, w, A.y + k * ph + H - y, true);
          });
          return qs.length ? `${qs.length} problems, ${per} a page.` : 'Blank organizer: type problems to fill it in.';
        }, { pages: P => { const n = String(P.wpText || '').split(/\n+/).filter(s => s.trim()).length; return Math.max(1, Math.ceil(n / +P.wpPer)); } });

      /* ---------- 384 function tables and double number lines ---------- */
      function ruleOf(r, P) {
        const k = ri(r, 2, P.fnMax), b = ri(r, 1, P.fnMax * 2), t = P.fnRule === 'mixed' ? ['add', 'times', 'two'][ri(r, 0, 2)] : P.fnRule;
        if (t === 'add') return r() < 0.3 ? { f: x => x - b, s: `− ${b}`, min: b } : { f: x => x + b, s: `+ ${b}`, min: 0 };
        if (t === 'times') return { f: x => x * k, s: `× ${k}`, min: 0 };
        return { f: x => x * k + b, s: `× ${k} + ${b}`, min: 0 };
      }
      defTemplate(384, 'function-tables', 'Input/output tables and double number lines', CAT,
        'In and out tables with a hidden rule to find (add, multiply, or two steps), or double number lines for ratios. Some boxes are left blank; the key fills them and names the rule.',
        HEAD('Find the rule').concat([pSel('fnKind', 'Kind', 'table', [['table', 'Input/output tables'], ['dnl', 'Double number lines']]), pSel('fnRule', 'Rules', 'mixed', [['add', 'Add or subtract'], ['times', 'Multiply'], ['two', 'Two steps (× then +)'], ['mixed', 'Mixed']]),
          pInt('fnMax', 'Largest step number', 9, 2, 12), pInt('fnCells', 'Pairs in each', 6, 3, 10), pInt('fnCount', 'How many', 6, 1, 10), SEED, KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const key = isKey(P, pageIdx), A = top(g, P, A0, key ? '(answer key)' : ''), r = makeRng(P.seed * 389 + 17), n = P.fnCount, ch = A.h / n, m = P.fnCells;
          for (let i = 0; i < n; i++) {
            const y = A.y + i * ch, x = A.x;
            if (P.fnKind === 'dnl') {
              const a = ri(r, 2, P.fnMax); let b = ri(r, 2, P.fnMax + 3); if (b === a) b++; const hide = new Set(Array.from({ length: m }, (_, k) => k).filter(k => k && r() < 0.45)), y1 = y + ch * 0.32, y2 = y + ch * 0.72, x0 = x + 12, x1 = x + A.w - 4, st = (x1 - x0) / m;
              g.text(`${i + 1}.`, x, y + 5, { size: 3.2, c: '#888888' });
              [y1, y2].forEach(yy => { g.line(x0 - 3, yy, x1, yy, { c: ink(P), w: 0.5 }); arrowR(g, P, x1, yy); });
              for (let k = 0; k <= m; k++) { const tx = x0 + k * st; [y1, y2].forEach(yy => g.line(tx, yy - 2, tx, yy + 2, { c: ink(P), w: 0.4 }));
                const t1 = String(a * k), t2 = String(b * k), hid = hide.has(k), s = Math.min(4, st * 0.3);
                if (!hid || key) { g.text(t1, tx, y1 - 3.5, { size: s, align: 'center', c: hid ? KEYC : P.textCol }); g.text(t2, tx, y2 + 6, { size: s, align: 'center', c: hid ? KEYC : P.textCol }); }
                else { g.rect(tx - s * 1.3, y1 - 3.5 - s, s * 2.6, s * 1.4, { c: P.ink, w: 0.25 }); g.rect(tx - s * 1.3, y2 + 6 - s, s * 2.6, s * 1.4, { c: P.ink, w: 0.25 }); } }
            } else {
              const R = ruleOf(r, P), ins = []; while (ins.length < m) { const v = ri(r, Math.max(R.min, 0), R.min + 12 + P.fnMax); if (!ins.includes(v)) ins.push(v); }
              const hide = new Set(Array.from({ length: m }, (_, k) => k).filter(k => k > 1 && r() < 0.5)), hideIn = Array.from({ length: m }, (_, k) => k > 1 && !hide.has(k) && r() < 0.2);
              const hw = 16, cw = Math.min(20, (A.w - hw - 40) / m), th = Math.min(11, ch * 0.3), ty = y + ch * 0.22;
              g.text(`${i + 1}.`, x, ty + 4, { size: 3.2, c: '#888888' });
              ['In', 'Out'].forEach((t, row) => { const yy = ty + row * th; g.fillRect(x + 6, yy, hw, th, '#eef2f6', 1); g.rect(x + 6, yy, hw, th, { c: ink(P), w: 0.4 }); g.text(t, x + 6 + hw / 2, yy + th / 2, { size: 3.6, bold: true, align: 'center', base: 'middle', c: P.textCol });
                for (let k = 0; k < m; k++) { const cx = x + 6 + hw + k * cw; g.rect(cx, yy, cw, th, { c: ink(P), w: 0.4 }); const v = row ? R.f(ins[k]) : ins[k], hid = row ? hide.has(k) : hideIn[k]; if (!hid || key) g.text(String(v), cx + cw / 2, yy + th / 2, { size: Math.min(4, th * 0.42), align: 'center', base: 'middle', c: hid ? KEYC : P.textCol }); } });
              const rx = x + 6 + hw + m * cw + 6; g.text('Rule:', rx, ty + th * 0.8, { size: 3.4, bold: true, c: P.textCol }); g.line(rx + 10, ty + th * 0.8 + 0.6, A.x + A.w, ty + th * 0.8 + 0.6, { c: P.ink, w: 0.2 }); if (key) g.text(R.s, rx + 12, ty + th * 0.8 - 0.4, { size: 3.8, bold: true, c: KEYC });
            }
          }
          return `${n} ${P.fnKind === 'dnl' ? 'double number lines' : 'tables'}.`;
        }, { pages: keyPages });
      function arrowR(g, P, x, y) { g.poly([[x + 2.2, y], [x - 0.5, y - 1.3], [x - 0.5, y + 1.3]], { c: ink(P), w: 0.3 }, true, ink(P)); }

      /* ---------- 385 coins ---------- */
      const COINS = {
        US: { sym: ['$', '¢'], c: [[1, 19.05, '1¢'], [5, 21.21, '5¢'], [10, 17.91, '10¢'], [25, 24.26, '25¢'], [100, 26.49, '$1']] },
        CA: { sym: ['$', '¢'], c: [[5, 21.2, '5¢'], [10, 18.03, '10¢'], [25, 23.88, '25¢'], [100, 26.5, '$1'], [200, 28, '$2']] },
        UK: { sym: ['£', 'p'], c: [[1, 20.3, '1p'], [2, 25.9, '2p'], [5, 18, '5p'], [10, 24.5, '10p'], [20, 21.4, '20p', 7], [50, 27.3, '50p', 7], [100, 23.43, '£1', 12], [200, 28.4, '£2']] },
        MX: { sym: ['$', '¢'], c: [[50, 17, '50¢'], [100, 21, '$1'], [200, 23, '$2'], [500, 25.5, '$5'], [1000, 28, '$10'], [2000, 32, '$20']] },
        EU: { sym: ['€', 'c'], c: [[1, 16.25, '1c'], [2, 18.75, '2c'], [5, 21.25, '5c'], [10, 19.75, '10c'], [20, 22.25, '20c'], [50, 24.25, '50c'], [100, 23.25, '€1'], [200, 25.75, '€2']] },
      };
      // amounts as written in the language of the sheet: $1.25 and 25¢ in English, 1,25 $ and 25 ¢ in French
      const NB = '\u00a0';
      function money(set, v) {
        const l = langNow(), S = COINS[set].sym;
        if (v < 100 && set !== 'EU' && set !== 'MX') return l === 'fr' ? I18N.mark(`${v}${NB}${S[1]}`) : `${v}${S[1]}`;
        const n = l === 'en' ? (v / 100).toFixed(2) : I18N.num(v / 100, 2);
        return l === 'en' ? `${S[0]}${n}` : I18N.mark(l === 'fr' ? `${n}${NB}${S[0]}` : `${S[0]}${n}`);
      }
      const coinLab = lab => langNow() !== 'fr' ? lab : I18N.mark(lab.replace(/^([$£€])(\d+)$/, `$2${NB}$1`).replace(/^(\d+)([¢pc])$/, `$1${NB}$2`));
      defTemplate(385, 'coin-counting', 'Counting coins', CAT,
        'Rows of coins drawn at their real sizes (US, Canadian, Mexican, UK or euro), with a line to write each total. The key page gives the totals.',
        HEAD('Count the coins').concat([pSel('coinSet', 'Coins', 'US', [['US', 'US'], ['CA', 'Canada'], ['MX', 'Mexico'], ['UK', 'UK'], ['EU', 'Euro']]), pInt('coinRows', 'Problems', 6, 1, 10), pInt('coinMax', 'Most coins in a problem', 6, 2, 9), pBool('bigFirst', 'Biggest values first', true), SEED, KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const key = isKey(P, pageIdx), A = top(g, P, A0, key ? '(answer key)' : ''), r = makeRng(P.seed * 271 + 5), set = COINS[P.coinSet] || COINS.US, n = P.coinRows, rh = A.h / n;
          for (let i = 0; i < n; i++) {
            const k = ri(r, 2, P.coinMax), cs = Array.from({ length: k }, () => set.c[ri(r, 0, set.c.length - 1)]); if (P.bigFirst) cs.sort((a, b) => b[0] - a[0]);
            const tot = cs.reduce((s, c) => s + c[0], 0), y = A.y + i * rh, cy = y + rh / 2 - 2, sc = Math.min(1, (rh - 8) / 29, (A.w - 55) / cs.reduce((s, c) => s + c[1] + 2, 0));
            g.text(`${i + 1}.`, A.x, cy + 1, { size: 3.4, c: '#888888' }); let x = A.x + 8;
            cs.forEach(([v, d, lab, sides]) => { const R = d / 2 * sc, cx = x + R;
              if (sides) g.poly(Array.from({ length: sides }, (_, q) => { const a = -Math.PI / 2 + q * 2 * Math.PI / sides; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }), { c: '#777777', w: 0.4 }, true, v >= 100 ? '#f3e6bd' : '#ececec');
              else g.circle(cx, cy, R, { c: '#777777', w: 0.4 }, v >= 100 ? '#f3e6bd' : v < 5 && P.coinSet !== 'US' && P.coinSet !== 'CA' ? '#f0d9c8' : v === 1 ? '#f0d9c8' : '#ececec');
              g.circle(cx, cy, R * 0.82, { c: '#aaaaaa', w: 0.2 }); g.text(coinLab(lab), cx, cy, { size: R * (lab.length > 3 ? 0.45 : 0.55), bold: true, align: 'center', base: 'middle', c: '#444444' }); x += 2 * R + 2 * sc; });
            g.text('Total:', A.x + A.w - 40, cy + 1, { size: 3.6, bold: true, c: P.textCol }); g.line(A.x + A.w - 28, cy + 1.6, A.x + A.w, cy + 1.6, { c: P.ink, w: 0.2 });
            if (key) g.text(money(P.coinSet, tot), A.x + A.w - 14, cy, { size: 4.4, bold: true, align: 'center', c: KEYC });
            if (i) g.line(A.x, y, A.x + A.w, y, { c: '#e3e3e3', w: 0.2 });
          }
          return `${n} problems. Coins are drawn at real size when they fit.`;
        }, { pages: keyPages });

      /* ---------- 386 angles ---------- */
      defTemplate(386, 'angle-practice', 'Angles to estimate and measure', CAT,
        'Angles at random sizes and turns, each with a small arc, for estimating and then measuring with a protractor. The key gives each size and its type.',
        HEAD('Measure the angles').concat([pInt('angN', 'Angles', 9, 2, 16), pInt('angMin', 'Smallest angle', 10, 1, 350), pInt('angMax', 'Largest angle', 170, 5, 355), pInt('angStep', 'Round to the nearest', 5, 1, 45), pBool('angTurn', 'Turn the angles randomly', true), pBool('angType', 'Line to name the type (acute, right, obtuse...)', true), SEED, KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const key = isKey(P, pageIdx), A = top(g, P, A0, key ? '(answer key)' : ''), r = makeRng(P.seed * 199 + 23), n = P.angN, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cw = A.w / cols, ch = A.h / rows;
          const type = a => a < 90 ? 'acute' : a === 90 ? 'right' : a < 180 ? 'obtuse' : a === 180 ? 'straight' : 'reflex';
          for (let i = 0; i < n; i++) {
            const lo = Math.min(P.angMin, P.angMax), hi = Math.max(P.angMin, P.angMax), st = Math.max(1, P.angStep), ang = Math.min(hi, Math.max(lo, Math.round(ri(r, lo, hi) / st) * st)), rot = P.angTurn ? ri(r, 0, 359) : 0;
            const x = A.x + (i % cols) * cw, y = A.y + Math.floor(i / cols) * ch, L = Math.min(cw * 0.36, (ch - 22) * 0.5), cx = x + cw / 2, cy = y + (ch - 16) / 2 + 2;
            const a0 = rot * Math.PI / 180, a1 = (rot + ang) * Math.PI / 180, ox = cx - L * 0.5 * (Math.cos(a0) + Math.cos(a1)) * 0.5, oy = cy + L * 0.5 * (Math.sin(a0) + Math.sin(a1)) * 0.5;
            g.text(`${i + 1}.`, x + 1, y + 4, { size: 3.2, c: '#888888' });
            [a0, a1].forEach(a => g.line(ox, oy, ox + L * Math.cos(a), oy - L * Math.sin(a), { c: P.textCol, w: 0.45 }));
            g.circle(ox, oy, 0.7, { c: P.textCol, w: 0.3 }, P.textCol);
            const arc = []; for (let k = 0; k <= 30; k++) { const a = a0 + (a1 - a0) * k / 30; arc.push([ox + 5 * Math.cos(a), oy - 5 * Math.sin(a)]); } g.poly(arc, { c: ink(P), w: 0.35 }, false);
            const ly = y + ch - 12; g.text('Estimate:', x + 3, ly, { size: 3, c: P.textCol }); g.line(x + 19, ly + 0.5, x + cw * 0.48, ly + 0.5, { c: P.ink, w: 0.2 }); g.text('Measure:', x + cw * 0.52, ly, { size: 3, c: P.textCol }); g.line(x + cw * 0.52 + 16, ly + 0.5, x + cw - 4, ly + 0.5, { c: P.ink, w: 0.2 });
            if (P.angType) { g.text('Type:', x + 3, ly + 6.5, { size: 3, c: P.textCol }); g.line(x + 13, ly + 7, x + cw * 0.48, ly + 7, { c: P.ink, w: 0.2 }); }
            if (key) { g.text(`${ang}°`, x + cw * 0.52 + 22, ly - 0.6, { size: 3.8, bold: true, c: KEYC }); if (P.angType) g.text(type(ang), x + 16, ly + 6.2, { size: 3.4, bold: true, c: KEYC }); }
          }
          return `${n} angles.`;
        }, { pages: keyPages });

      /* ---------- 387 mazes ---------- */
      function maze(cols, rows, seed) {
        const r = makeRng(seed * 977 + 13), N = cols * rows, seen = new Uint8Array(N), walls = { r: new Uint8Array(N).fill(1), d: new Uint8Array(N).fill(1) }, stack = [0]; seen[0] = 1;
        while (stack.length) {
          const c = stack[stack.length - 1], x = c % cols, y = Math.floor(c / cols), nb = [];
          if (x > 0 && !seen[c - 1]) nb.push(c - 1); if (x < cols - 1 && !seen[c + 1]) nb.push(c + 1); if (y > 0 && !seen[c - cols]) nb.push(c - cols); if (y < rows - 1 && !seen[c + cols]) nb.push(c + cols);
          if (!nb.length) { stack.pop(); continue; }
          const n = nb[Math.floor(r() * nb.length)];
          if (n === c + 1) walls.r[c] = 0; else if (n === c - 1) walls.r[n] = 0; else if (n === c + cols) walls.d[c] = 0; else walls.d[n] = 0;
          seen[n] = 1; stack.push(n);
        }
        const prev = new Int32Array(N).fill(-1), q = [0]; prev[0] = 0;
        while (q.length) { const c = q.shift(), x = c % cols, y = Math.floor(c / cols); const go = n => { if (prev[n] < 0) { prev[n] = c; q.push(n); } };
          if (x < cols - 1 && !walls.r[c]) go(c + 1); if (x > 0 && !walls.r[c - 1]) go(c - 1); if (y < rows - 1 && !walls.d[c]) go(c + cols); if (y > 0 && !walls.d[c - cols]) go(c - cols); }
        const path = []; for (let c = N - 1; ; c = prev[c]) { path.push(c); if (c === 0) break; }
        return { walls, path: path.reverse() };
      }
      defTemplate(387, 'maze-generator', 'Mazes', CAT,
        'A new maze for every shuffle number, from a few large paths for young children to fine, twisting ones. Start at the top left, finish at the bottom right; the key page draws the way through.',
        HEAD('Maze').concat([pSel('mzLevel', 'Difficulty', '2', [['1', 'Easy (6 × 8)'], ['2', 'Medium (12 × 16)'], ['3', 'Hard (20 × 26)'], ['4', 'Expert (30 × 40)'], ['own', 'My own size']]), pInt('mzCols', 'Columns', 15, 3, 80), pInt('mzRows', 'Rows', 20, 3, 100), pInt('mzPer', 'Mazes per page', 1, 1, 4), SEED, KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const key = isKey(P, pageIdx), A = top(g, P, A0, key ? '(answer key)' : ''), lv = { 1: [6, 8], 2: [12, 16], 3: [20, 26], 4: [30, 40] }, [mc, mr] = P.mzLevel === 'own' ? [P.mzCols, P.mzRows] : lv[P.mzLevel];
          const per = P.mzPer, gc = per === 1 ? 1 : 2, gr = Math.ceil(per / gc), bw = A.w / gc, bh = A.h / gr;
          for (let m = 0; m < per; m++) {
            const s = Math.min((bw - 10) / mc, (bh - 12) / mr), ox = A.x + (m % gc) * bw + (bw - s * mc) / 2, oy = A.y + Math.floor(m / gc) * bh + 5, Z = maze(mc, mr, P.seed + m * 101), segs = [];
            for (let y = 0; y < mr; y++) for (let x = 0; x < mc; x++) { const c = y * mc + x;
              if (Z.walls.r[c] && !(x === mc - 1 && y === mr - 1 && false)) segs.push([ox + (x + 1) * s, oy + y * s, ox + (x + 1) * s, oy + (y + 1) * s]);
              if (Z.walls.d[c] && !(y === mr - 1 && x === mc - 1)) segs.push([ox + x * s, oy + (y + 1) * s, ox + (x + 1) * s, oy + (y + 1) * s]); }
            segs.push([ox + s, oy, ox + mc * s, oy], [ox, oy, ox, oy + mr * s]);
            g.lines(segs, { c: P.textCol, w: Math.max(0.35, Math.min(1, s * 0.09)), cap: 'round' });
            g.text('Start', ox + s / 2, oy - 1.5, { size: Math.min(3.4, Math.max(2.4, s * 0.5)), bold: true, align: 'center', c: ink(P) }); g.text('Finish', ox + (mc - 0.5) * s, oy + mr * s + 4, { size: Math.min(3.4, Math.max(2.4, s * 0.5)), bold: true, align: 'center', c: ink(P) });
            if (key) g.poly([[ox + s / 2, oy - 0.5]].concat(Z.path.map(c => [ox + (c % mc + 0.5) * s, oy + (Math.floor(c / mc) + 0.5) * s])).concat([[ox + (mc - 0.5) * s, oy + mr * s + 0.5]]), { c: KEYC, w: Math.max(0.4, s * 0.18) }, false);
          }
          return `${per} maze${per > 1 ? 's' : ''} of ${mc} × ${mr}.`;
        }, { pages: keyPages,
          // V6.1: the same mazes, played on screen (tpl-puzplay.js)
          play: P => { const lv = { 1: [6, 8], 2: [12, 16], 3: [20, 26], 4: [30, 40] }, [mc, mr] = P.mzLevel === 'own' ? [P.mzCols, P.mzRows] : lv[P.mzLevel]; PUZPLAY.maze(P, [...Array(P.mzPer).keys()].map(m => ({ cols: mc, rows: mr, Z: maze(mc, mr, P.seed + m * 101) }))); } });
    })();
