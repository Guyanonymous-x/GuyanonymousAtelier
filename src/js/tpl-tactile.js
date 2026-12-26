    /**
     * ============================================================================
     * TACTILE SHEETS (173-180), braille stage 2: for blind learners, to emboss or
     * to print on swell (capsule) paper and heat. Braille is drawn at real size
     * (NLS Specification 800) on a fixed grid of cells and lines, like an embosser
     * page. Text sheets keep their braille as lines of cells (t.braille(P)); the
     * same lines are written to BRF and PEF files. Graphics sheets (t.tactileOnly)
     * can only be raised from the drawing (tactile PDF / SVG).
     * ============================================================================
     */
    const TAC_SIZE = { standard: 1, jumbo: 1.3 };
    const TAC_LOOK = [
      pSel('tSize', 'Braille size', 'standard', [['standard', 'Standard (real size: 6.2 mm cells, 10 mm lines)'], ['jumbo', 'Jumbo (about 1.3 × for beginners; the BRF and PEF files stay standard)']]),
      pBool('tDouble', 'Blank line between lines (double spacing, easier for beginners)', true),
      pBool('tPrint', 'Small print above each braille line, for a sighted helper (turn off if it raises on swell paper)', true),
      pBool('tPrintHead', 'Print heading and instructions at the top, for a sighted helper', true),
      pBool('tPageNum', 'Braille page number at the bottom right', true),
      pInt('tCols', 'Cells per line (0 = as many as fit; embossers often use 40)', 0, 0, 44),
      pInt('tRows', 'Lines per page (0 = as many as fit; embossers often use 25)', 0, 0, 30),
    ];
    const TAC_KEY = pSel('tKey', 'Answer key', 'both', [['both', 'In braille and in print'], ['braille', 'In braille'], ['print', 'In print'], ['none', 'None']]);
    // grid of cells and lines that fits the page (the same in drawing, page count and files)
    function tacGrid(P) {
      if (P.__emb) return { s: 1, q: brDims(1), cols: P.tCols, rows: P.tRows };
      const s = TAC_SIZE[P.tSize] || 1, q = brDims(s), W = pageDims(P)[0] - P.ml - P.mr, H = hwAreaH(P) - (P.tPrintHead ? 8 : 0);
      const fitC = Math.max(4, Math.floor((W - q.p - 2 * q.r) / q.cell) + 1), fitR = Math.max(4, Math.floor((H - q.h) / q.line) + 1);
      return { s, q, cols: P.tCols ? Math.min(P.tCols, fitC) : fitC, rows: P.tRows ? Math.min(P.tRows, fitR) : fitR };
    }
    // words [{ print, cells }] to lines no wider than cols, a blank cell between words
    function tacWrap(words, cols) {
      const out = []; let cur = { cells: [], print: [] };
      const push = () => { if (cur.cells.length) out.push({ cells: cur.cells, print: cur.print.join(' ') }); cur = { cells: [], print: [] }; };
      words.forEach(w => {
        if (w.br) { push(); return; }
        let c = w.cells;
        while (c.length > cols) { push(); out.push({ cells: c.slice(0, cols - 1).concat([brMask('36')]), print: w.print + '-' }); c = c.slice(cols - 1); }
        if (cur.cells.length + (cur.cells.length ? 1 : 0) + c.length > cols) push();
        if (cur.cells.length) cur.cells.push(0);
        cur.cells.push(...c); cur.print.push(w.print);
      });
      push(); return out;
    }
    const tacNum = (P, n) => brNumber(P, n);
    const tacCentre = (cells, cols) => new Array(Math.max(0, Math.floor((cols - cells.length) / 2))).fill(0).concat(cells);
    /* Pages of a text sheet: { kind: 'br', rows: [{ cells, print }], title, no } or { kind: 'print', lines, title }
       main: lines for the sheet; key: { br: lines, print: strings } or null */
    function tacPages(P, title, main, key) {
      const G = tacGrid(P), g2 = brTwo(P), out = [];
      const usable = G.rows - (P.tPageNum ? 1 : 0);
      const flow = (ttl, lines) => {
        let rows = [];
        const start = () => { rows = []; out.push({ kind: 'br', rows, title: ttl }); };
        start();
        tacWrap(brTranslate(brSay(P, ttl), g2, brHow(P)), G.cols).forEach(l => rows.push({ cells: tacCentre(l.cells, G.cols), print: l.print, head: true }));
        rows.push({ cells: [] });
        lines.forEach((l, i) => {
          const gap = P.tDouble && i > 0 ? 1 : 0;
          if (rows.length + gap + 1 > usable) start(); else if (gap) rows.push({ cells: [] });
          rows.push(l);
        });
      };
      flow(title, main);
      if (key && (P.tKey === 'both' || P.tKey === 'braille') && key.br.length) flow('Answer key', key.br);
      if (key && (P.tKey === 'both' || P.tKey === 'print') && key.print.length) {
        const per = Math.max(5, Math.floor((hwAreaH(P) - 12) / 6.5));
        for (let i = 0; i < key.print.length; i += per) out.push({ kind: 'print', title: 'Answer key (print)', lines: key.print.slice(i, i + per) });
      }
      let bn = 0; out.forEach(p => { if (p.kind === 'br') p.no = ++bn; });
      return out;
    }
    // the braille pages as plain lines of cells, padded to the grid: used for BRF and PEF
    function tacBraillePages(P, pages) {
      const G = tacGrid(P);
      return pages.filter(p => p.kind === 'br').map(p => {
        const lines = p.rows.map(r => r.cells.slice(0, G.cols));
        if (P.tPageNum) { while (lines.length < G.rows - 1) lines.push([]); const n = tacNum(P, p.no); lines.push(new Array(G.cols - n.length).fill(0).concat(n)); }
        return lines;
      });
    }
    function tacDraw(g, P, A, pages, pageIdx, title, how) {
      const G = tacGrid(P), q = G.q, p = pages[pageIdx] || pages[0];
      let y0 = A.y;
      if (p.kind === 'print') {
        g.text(`${title}: ${p.title}`, A.x, A.y + 5, { size: 4.6, bold: true, c: P.textCol });
        p.lines.forEach((t, i) => g.text(t, A.x, A.y + 14 + i * 6.5, { size: 3.8, c: P.textCol }));
        return 'Print answer key for the sighted helper.';
      }
      if (P.tPrintHead) { g.text(`${title}${p.title !== title ? ': ' + p.title : ''}`, A.x, A.y + 3.5, { size: 3.4, bold: true, c: '#8a8a8a' }); g.text(how, A.x, A.y + 7, { size: 2.4, c: '#9a9a9a' }); y0 += 8; }
      const dot = { ink: '#000000' };
      p.rows.forEach((r, i) => {
        const Y = y0 + i * q.line;
        if (P.tPrint && r.print && !r.head) g.text(r.print, A.x, Y - 0.4, { size: 2.1, c: '#a6a6a6' });
        if (r.cells.length) brCells(g, A.x, Y, r.cells.slice(0, G.cols), G.s, dot);
      });
      if (P.tPageNum) { const n = tacNum(P, p.no); brCells(g, A.x + (G.cols - n.length) * q.cell, y0 + (G.rows - 1) * q.line, n, G.s, dot); }
      return `Real-size braille (NLS Specification 800): ${G.cols} cells × ${G.rows} lines${G.s > 1 ? ', jumbo' : ''}. ${BR_INFO(P)}. Emboss it from a BRF or PEF file, or print on swell paper and heat.`;
    }
    // a text sheet: drawing, page count and braille lines all come from the same pages
    function tacDef(n, id, name, desc, params, build) {
      const pagesOf = P => { const b = build(P); return { b, pages: tacPages(P, b.title, b.main, b.key) }; };
      defTemplate(n, id, name, 'Braille', desc, params.concat(TAC_LOOK),
        (g, P, A, lp, { pageIdx }) => { const { b, pages } = pagesOf(P); return tacDraw(g, P, A, pages, pageIdx, b.title, b.how); },
        { pages: P => pagesOf(P).pages.length, braille: P => { const { b, pages } = pagesOf(P), G = tacGrid(P); return { title: b.title, cols: G.cols, rows: G.rows, pages: tacBraillePages(P, pages) }; } });
    }
    const TAC_SETS = { aj: 'abcdefghij', kt: 'klmnopqrst', uz: 'uvwxyz', az: 'abcdefghijklmnopqrstuvwxyz' };
    const tacSet = P => P.tGroup === 'az' ? brAbc(P) : P.tGroup === 'ac' ? (brLangOf(P) === 'en' ? TAC_SETS.az : brAcc(P)) : P.tGroup === 'own' ? ([...String(P.tLetters || '').toLowerCase().normalize('NFC')].filter(c => brLetter(P, c).length === 1).filter((c, i, a) => a.indexOf(c) === i).join('') || 'abc') : TAC_SETS[P.tGroup];
    const TAC_GROUP = [...BR_CODE, pSel('tGroup', 'Letters', 'aj', [['aj', 'a to j (top two rows of dots)'], ['kt', 'k to t (a to j + dot 3)'], ['uz', 'u to z (k to t + dot 6, and w)'], ['az', 'a to z'], ['ac', 'Letters with accents (French and Spanish braille)'], ['own', 'My own letters (below)']]), pText('tLetters', 'My own letters', 'abc')];
    const tacLet = (P, set) => Object.fromEntries([...set].map(l => [l, brLetter(P, l)[0]])); // the cells of these letters
    const popc = m => [0, 1, 2, 3, 4, 5].reduce((s, d) => s + ((m >> d) & 1), 0);
    const letterHelp = (P, l) => `${l} (dots ${brDotsText(brLetter(P, l)[0])})`;
    const tacHead = (g, P, A, text) => { if (!P.tPrintHead) return A; g.text(text, A.x, A.y + 4, { size: 3.4, bold: true, c: '#8a8a8a' }); return { x: A.x, y: A.y + 9, w: A.w, h: A.h - 9 }; };

    // ---------- 173: pre-braille tracking ----------
    function preRows(P, A) {
      // returns the rows to draw and the print answer key (the same on every call)
      const rng = makeRng(P.preSeed), rows = Math.max(1, Math.floor(A.h / P.preGap)), out = [], key = [];
      for (let r = 0; r < rows; r++) {
        const kind = P.preKind === 'mixed' ? ['lines', 'shapes', 'cells'][r % 3] : P.preKind, row = { kind, r };
        if (kind === 'lines') { row.t = r % 6; row.gx = rng(); if (row.t === 5) key.push(`Row ${r + 1}: a broken line; find the gap.`); }
        if (kind === 'shapes') { row.base = Math.floor(rng() * 3); row.oddR = rng(); row.other = (row.base + 1 + Math.floor(rng() * 2)) % 3; }
        if (kind === 'cells') { row.oddR = rng(); row.miss = Math.floor(rng() * 6); }
        out.push(row);
      }
      return { out, key };
    }
    defTemplate(173, 'tactile-prebraille', 'Tactile pre-braille: tracking lines, shapes and dot patterns', 'Braille',
      'Raised lines to follow left to right with both hands (solid, dashed, dotted, wavy, zigzag and broken), rows of shapes with one that is different, and rows of full braille cells with one that is different. Print on swell paper and heat, or send to a graphics embosser.',
      [pSel('preKind', 'Sheet', 'lines', [['lines', 'Tracking lines'], ['shapes', 'Shapes: find the different one'], ['cells', 'Full cells: find the different one'], ['mixed', 'Some of each']]),
        pLen('preGap', 'Space between rows', 16, 10, 40), pLen('preW', 'Raised line width', 1, 0.5, 2), pInt('preSeed', 'Set number', 1, 1, 9999),
        pBool('tPrintHead', 'Print heading and instructions at the top, for a sighted helper', true), pBool('preKey', 'Add a print answer key page', true)],
      (g, P, A0, lp, { pageIdx }) => {
        const A = tacHead(g, P, A0, 'Pre-braille: ' + { lines: 'follow each line from the raised dot, left to right', shapes: 'find the shape that is different', cells: 'find the cell that is different', mixed: 'follow the lines, then find the one that is different' }[P.preKind]);
        const ink = '#000000', w = P.preW, { out, key } = preRows(P, A), q = brDims(1);
        const sz = Math.min(P.preGap * 0.62, 14), nS = Math.max(3, Math.floor(A.w / (sz * 1.8))), nC = Math.max(3, Math.floor(A.w / (q.cell * 2)));
        out.forEach(row => {
          if (row.kind === 'shapes') { row.odd = Math.floor(row.oddR * nS); key.push(`Row ${row.r + 1}: shape ${row.odd + 1} is a ${['circle', 'square', 'triangle'][row.other]}; the others are ${['circles', 'squares', 'triangles'][row.base]}.`); }
          if (row.kind === 'cells') { row.odd = Math.floor(row.oddR * nC); key.push(`Row ${row.r + 1}: cell ${row.odd + 1} has no dot ${row.miss + 1}.`); }
        });
        key.sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
        if (pageIdx === 1) { g.text('Answer key (print)', A0.x, A0.y + 5, { size: 4.6, bold: true, c: P.textCol }); key.forEach((t, i) => g.text(t, A0.x, A0.y + 14 + i * 6.5, { size: 3.8, c: P.textCol })); return 'Print answer key for the sighted helper.'; }
        out.forEach(row => {
          const y = A.y + (row.r + 0.5) * P.preGap;
          if (row.kind === 'lines') {
            const x0 = A.x + 3, x1 = A.x + A.w - 2, t = row.t;
            g.circle(x0, y, 1.6, null, ink);
            if (t === 0) g.line(x0 + 3, y, x1, y, { c: ink, w });
            if (t === 1) g.line(x0 + 3, y, x1, y, { c: ink, w, dash: [6, 3] });
            if (t === 2) for (let x = x0 + 4; x <= x1; x += 3.2) g.circle(x, y, 0.75, null, ink);
            if (t === 3) { const pts = []; for (let x = x0 + 3; x <= x1; x += 1) pts.push([x, y + Math.sin((x - x0) / 5) * P.preGap * 0.18]); g.poly(pts, { c: ink, w }); }
            if (t === 4) { const pts = []; let k = 0; for (let x = x0 + 3; x <= x1; x += 5, k++) pts.push([x, y + (k % 2 ? -1 : 1) * P.preGap * 0.18]); g.poly(pts, { c: ink, w }); }
            if (t === 5) { const gx = x0 + 15 + row.gx * (x1 - x0 - 40); g.line(x0 + 3, y, gx, y, { c: ink, w }); g.line(gx + 8, y, x1, y, { c: ink, w }); }
          } else if (row.kind === 'shapes') {
            for (let i = 0; i < nS; i++) {
              const cx = A.x + sz * 0.9 + i * sz * 1.8, k = i === row.odd ? row.other : row.base, h = sz / 2;
              if (k === 0) g.circle(cx, y, h, { c: ink, w });
              if (k === 1) g.rect(cx - h, y - h, sz, sz, { c: ink, w });
              if (k === 2) g.poly([[cx, y - h], [cx + h, y + h], [cx - h, y + h]], { c: ink, w }, true);
            }
          } else {
            for (let i = 0; i < nC; i++) brCells(g, A.x + i * q.cell * 2, y - q.h / 2, [i === row.odd ? 63 ^ (1 << row.miss) : 63], 1, { ink });
          }
        });
        return `${out.length} rows; raised lines ${fmtLen(w, P)} wide. Print on swell paper and heat, or send to a graphics embosser.`;
      }, { tactileOnly: true, pages: P => P.preKey && P.preKind !== 'lines' ? 2 : 1 });

    // ---------- 174: the cell, big and real size ----------
    defTemplate(174, 'tactile-cell', 'Tactile braille cell: giant, big and real-size cells', 'Braille',
      'A giant six-dot cell to explore with the whole finger, each dot alone in big cells, then real size: full cells, each dot alone along a line, and a to j big and small.',
      [pLen('bigSp', 'Giant cell: space between dots', 14, 8, 24), pBool('bigNums', 'Print the dot numbers beside the giant cell (for a sighted helper)', true),
        pBool('tPrintHead', 'Print heading and instructions at the top, for a sighted helper', true)],
      (g, P, A0) => {
        const A = tacHead(g, P, A0, 'The braille cell: giant, big, then real size'), ink = '#000000', help = { size: 2.6, c: '#9a9a9a' };
        const sp = P.bigSp, R = sp * 0.24, x0 = A.x + R + 4, y0 = A.y + R + 2;
        for (let d = 0; d < 6; d++) { const cx = x0 + (d >= 3 ? sp : 0), cy = y0 + (d % 3) * sp; g.circle(cx, cy, R, null, ink); if (P.bigNums) g.text(String(d + 1), cx + (d >= 3 ? 1 : -1) * (R + 2.5), cy, { size: 3.4, align: 'center', base: 'middle', c: '#9a9a9a' }); }
        let y = y0 + 2 * sp + R + 8;
        const s2 = 2.2, q2 = brDims(s2);
        g.text('Each dot alone, big:', A.x, y - 1.5, help);
        for (let d = 0; d < 6; d++) brCells(g, A.x + d * q2.cell * 1.6, y, [1 << d], s2, { ink });
        y += q2.h + 8;
        const q = brDims(1), n = Math.floor(A.w / q.cell);
        g.text('Real size: full cells', A.x, y - 1.5, help); brCells(g, A.x, y, new Array(n).fill(0).map((_, i) => i % 2 ? 0 : 63), 1, { ink }); y += q.line;
        for (let d = 0; d < 6 && y + q.h < A.y + A.h; d++) { g.text(`Dot ${d + 1} alone`, A.x, y - 0.4, { size: 2.1, c: '#a6a6a6' }); brCells(g, A.x, y, new Array(n).fill(0).map((_, i) => i % 2 ? 0 : 1 << d), 1, { ink }); y += q.line; }
        y += 4;
        if (y + q2.h < A.y + A.h) { g.text('a to j, big then real size', A.x, y - 1.5, help); 'abcdefghij'.split('').forEach((l, i) => brCells(g, A.x + i * q2.cell * 1.15, y, [BR_LET[l]], s2, { ink })); y += q2.h + 4; }
        if (y + q.h < A.y + A.h) brCells(g, A.x, y, 'abcdefghij'.split('').map(l => [BR_LET[l], 0]).flat(), 1, { ink });
        return 'Giant and big cells for exploring; the lower rows are real braille size. Print on swell paper and heat, or send to a graphics embosser.';
      }, { tactileOnly: true });

    // ---------- 175: letter lines ----------
    tacDef(175, 'tactile-letters', 'Tactile letter lines (a to j, k to t, u to z)', 'Each letter repeated along a line with a space between, in the classic groups: a to j, then k to t (the same with dot 3 added), then u to z (dots 3 and 6 added, and w). Then lines mixing the letters.',
      TAC_GROUP.concat([pBool('tMixed', 'Add mixed lines after the single-letter lines', true), pInt('tSeed', 'Set number', 1, 1, 9999)]),
      P => {
        const G = tacGrid(P), set = tacSet(P), BR_LET = tacLet(P, set), rng = makeRng(P.tSeed), per = Math.floor((G.cols + 1) / 2), main = [];
        set.split('').forEach(l => main.push({ cells: new Array(per).fill(0).map(() => [BR_LET[l], 0]).flat().slice(0, G.cols), print: letterHelp(P, l) }));
        if (P.tMixed) for (let r = 0; r < Math.min(6, set.length); r++) { const ls = new Array(per).fill(0).map(() => set[Math.floor(rng() * set.length)]); main.push({ cells: ls.map(l => [BR_LET[l], 0]).flat().slice(0, G.cols), print: ls.join(' ') }); }
        return { title: `Letters ${set[0]} to ${set[set.length - 1]}`, main, key: null, how: 'Read each line left to right; the small print above each line names the letter.' };
      });

    // ---------- 176: odd one out ----------
    tacDef(176, 'tactile-odd-one-out', 'Tactile odd one out (find the different letter)', 'Lines of one letter repeated, with one different letter hidden in each line, chosen to differ by as few dots as possible. The answer key gives the line and the place, in braille and in print.',
      TAC_GROUP.concat([pInt('tLen', 'Letters in each line (0 = fill the line)', 8, 0, 22), pInt('tLines', 'Lines', 10, 1, 40), pInt('tSeed', 'Set number', 1, 1, 9999), TAC_KEY]),
      P => {
        const G = tacGrid(P), set = tacSet(P).length > 1 ? tacSet(P) : 'abcdefghij', BR_LET = tacLet(P, set), rng = makeRng(P.tSeed), n = Math.max(3, Math.min(P.tLen || 99, Math.floor((G.cols + 1) / 2) - 2));
        const main = [], kb = [], kp = [];
        for (let r = 0; r < P.tLines; r++) {
          const l = set[Math.floor(rng() * set.length)], m = BR_LET[l], others = set.split('').filter(c => c !== l);
          const best = Math.min(...others.map(c => popc(BR_LET[c] ^ m))), pool = others.filter(c => popc(BR_LET[c] ^ m) === best), o = pool[Math.floor(rng() * pool.length)], at = Math.floor(rng() * n);
          const ls = new Array(n).fill(l); ls[at] = o;
          main.push({ cells: tacNum(P, r + 1).concat([0, 0], ls.map(c => [BR_LET[c], 0]).flat()).slice(0, G.cols), print: `${r + 1}.  ${ls.join(' ')}` });
          kb.push({ cells: tacNum(P, r + 1).concat([0, 0], tacNum(P, at + 1), [0], [BR_LET[o]]), print: `${r + 1}: letter ${at + 1} is ${o}` });
          kp.push(`Line ${r + 1}: letter ${at + 1} is ${o} (dots ${brDotsText(BR_LET[o])}); the others are ${l} (dots ${brDotsText(m)}).`);
        }
        return { title: 'Find the odd one out', main, key: { br: kb, print: kp }, how: 'Each line starts with its number. Find the letter that is different and say where it is.' };
      });

    // ---------- 177: reading: words, sentences, numbers and punctuation ----------
    const TAC_TEXTS = {
      sentences: 'I can see a cat.\nThe dog ran to the park.\nWe like to read and write.\nMy hat is red and blue.\nIs it time to go home?\nShe has a big box of books.',
      numbers: 'I have 3 cats and 2 dogs.\nThe bus comes at 8 o\'clock.\nWe need 12 eggs, not 6!\nThe book costs $4.50.\n"Can you count to 100?" she asked.\nRoom 21 is on floor 2.',
    };
    // French and Spanish sentences of their own, as easy as the English ones and with the signs of their language
    const TAC_TEXTS_OF = {
      // i18n-skip-start
      fr: { sentences: 'Je vois un chat.\nLe chien court au parc.\nNous aimons lire et écrire.\nMa tuque est rouge et bleue.\nEst-ce l’heure de rentrer ?\nElle a une boîte pleine de livres.', numbers: 'J’ai 3 chats et 2 chiens.\nL’autobus passe à 8 h 15.\nIl faut 12 œufs, pas 6 !\nLe livre coûte 4,50 $.\n« Sais-tu compter jusqu’à 100 ? » dit-elle.\nLe village a 36 000 habitants.' },
      es: { sentences: 'Veo un gato.\nEl perro corre en el parque.\nNos gusta leer y escribir.\nMi gorro es rojo y azul.\n¿Ya es hora de ir a casa?\nElla tiene una caja con muchos libros.', numbers: 'Tengo 3 gatos y 2 perros.\nEl autobús pasa a las 8:15.\n¡Necesitamos 12 huevos, no 6!\nEl libro cuesta $4.50.\n«¿Sabes contar hasta 100?», preguntó ella.\nEl pueblo tiene 36 000 habitantes.' },
      // i18n-skip-end
    };
    const tacText = P => (P.tStage === 'words' ? brWordsFor(P).join('\n') : P.tStage === 'text' ? brFirst(P, 'brText', 'The sun is hot.\nWe swim in the sea.') : (TAC_TEXTS_OF[brLangOf(P)] || TAC_TEXTS)[P.tStage]);
    tacDef(177, 'tactile-reading', 'Tactile reading: words, sentences, numbers and punctuation', 'Reading practice in steps: single words, then sentences, then numbers and punctuation, or your own text. The print key gives the text for the helper.',
      [pSel('tStage', 'Practise', 'words', [['words', 'Words (from the word list below)'], ['sentences', 'Sentences'], ['numbers', 'Numbers and punctuation'], ['text', 'My own text (below)']]),
        pText('brText', 'My own text (new line = new line)', 'The sun is hot.\nWe swim in the sea.'),
        ...BR_CODE, BR_GRADE, TAC_KEY].concat(BR_WORDS),
      P => {
        const G = tacGrid(P), g2 = brTwo(P), text = tacText(P);
        const main = tacWrap(brKeep(P, brTranslate(text, g2, brHow(P))), G.cols); if (langNow() !== 'en' || brLangOf(P) !== 'en') { main.forEach(l => I18N.mark(l.print)); String(text).split('\n').forEach(l => I18N.mark(l)); }
        return { title: { words: 'Words', sentences: 'Sentences', numbers: 'Numbers and punctuation', text: 'Reading' }[P.tStage], main, key: { br: [], print: String(text).split('\n').filter(Boolean) }, how: 'Read each line, then check with the print key.' };
      });

    // ---------- 178: contraction drills ----------
    tacDef(178, 'tactile-contractions', 'Tactile contraction drills (UEB grade 2, small groups)', 'One group of contractions at a time: each sign three times, then a word that uses it, with the meaning in small print for the helper.',
      [pSel('contrGroup', 'Group', '0', BR_CONTR_GROUPS.map((gr, i) => [String(i), gr[0]]).concat([['all', 'All groups']]))],
      P => {
        const G = tacGrid(P), main = [];
        BR_CONTR_GROUPS.forEach(([title, list], gi) => {
          if (P.contrGroup !== 'all' && +P.contrGroup !== gi) return;
          list.forEach(([w, d, ex]) => { const m = brMask(d), wc = brTranslate(ex, true)[0].cells; main.push({ cells: [m, 0, m, 0, m, 0, 0].concat(wc).slice(0, G.cols), print: `${w} (dots ${d.split('').join('-')}): ${ex}` }); });
        });
        return { title: 'Contractions', main, key: null, how: 'Each line: the sign three times, then a word that uses it.' };
      });

    // ---------- 179: Perkins drills ----------
    const FINGERS = ['left index', 'left middle', 'left ring', 'right index', 'right middle', 'right ring'];
    tacDef(179, 'tactile-perkins', 'Perkins brailler drills (keys and fingers)', 'Writing drills for the Perkins brailler: each key alone (dots 1 to 6 under the left and right index, middle and ring fingers), the full cell, then each letter of a group repeated. The small print names the fingers for the helper. For the slate, see the slate guide (No. 180).',
      TAC_GROUP.concat([pBool('tKeys', 'Start with each key alone and the full cell', true)]),
      P => {
        const G = tacGrid(P), per = Math.floor((G.cols + 1) / 2), main = [], rep = m => new Array(per).fill(0).map(() => [m, 0]).flat().slice(0, G.cols);
        if (P.tKeys) { for (let d = 0; d < 6; d++) main.push({ cells: rep(1 << d), print: `dot ${d + 1}: ${FINGERS[d]} finger` }); main.push({ cells: rep(63), print: 'all six keys together' }); }
        tacSet(P).split('').forEach(l => { const m = brLetter(P, l)[0]; main.push({ cells: rep(m), print: I18N.mark(`${l}: ${[0, 1, 2, 3, 4, 5].filter(d => m & (1 << d)).map(d => TX(FINGERS[d])).join(' + ')}`) }); });
        return { title: 'Perkins drills', main, key: null, how: 'Copy each line on the Perkins: press the keys for each cell together, then the space bar.' };
      });

    // ---------- 180: slate guide ----------
    defTemplate(180, 'tactile-slate-guide', 'Slate and stylus guide (mirrored cells, right to left)', 'Braille',
      'A real-size slate guide: rows of cell windows with the dot places in the order they are punched from the back (1-2-3 on the right), writing from right to left. A word can be shown written in the first row.',
      [pText('slWord', 'Word shown written in the first row (blank = none)', 'cat'), pBool('slNums', 'Print the dot numbers in each window', true), pBool('slRaise', 'Raised window outlines (for swell paper)', true),
        pBool('tPrintHead', 'Print heading and instructions at the top, for a sighted helper', true), ...BR_CODE, BR_GRADE],
      (g, P, A0) => {
        const A = tacHead(g, P, A0, 'Slate guide: write from right to left; dots 1-2-3 are on the right'), ink = '#000000';
        const q = brDims(1), cw = q.p + 2 * q.r + 1.6, chh = 2 * q.p + 2 * q.r + 1.6, cols = Math.floor(A.w / q.cell), rows = Math.floor(A.h / q.line);
        const word = brTranslate(brFirst(P, 'slWord', 'cat'), brTwo(P), brHow(P)).flatMap((w, i) => (i ? [0] : []).concat(w.cells));
        for (let r = 0; r < rows; r++) {
          const Y = A.y + r * q.line;
          for (let c = 0; c < cols; c++) {
            const X = A.x + A.w - (c + 1) * q.cell, ox = X + (q.cell - cw) / 2, shown = r === 0 && c < word.length;
            g.rect(ox, Y, cw, chh, { c: P.slRaise ? ink : '#9a9a9a', w: P.slRaise ? 0.5 : 0.2 });
            const m = shown ? brMirror(word[c]) : 0;
            for (let d = 0; d < 6; d++) {
              const cx = ox + 0.8 + q.r + (d >= 3 ? q.p : 0), cy = Y + 0.8 + q.r + (d % 3) * q.p;
              if (m & (1 << d)) g.circle(cx, cy, q.r, null, ink);
              else if (!P.slNums || shown) g.circle(cx, cy, 0.25, null, '#b0b0b0');
            }
            if (P.slNums && !shown) [4, 1, 5, 2, 6, 3].forEach((num, k) => g.text(String(num), ox + 0.8 + q.r + (k % 2) * q.p, Y + 0.8 + q.r + Math.floor(k / 2) * q.p + 0.1, { size: 1.5, align: 'center', base: 'middle', c: '#9a9a9a' }));
          }
        }
        return `${cols} cells × ${rows} lines at real size. On the slate the first cell is at the right; turn the paper over to read the dots.`;
      }, { tactileOnly: true });
