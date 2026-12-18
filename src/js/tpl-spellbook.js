    /**
     * V6.1 (Dave, 17 December 2026): a child's own spelling book, kept all year. A front cover, then a page for each letter
     * of the alphabet with the chosen sight words (Dolch or any other list, or several) already printed on its lines, in
     * columns, and empty lines under them for the words the child adds; more pages for a letter when its words need them;
     * blank pages at the end with no letter and no words. Lines for grade 1 to grade 6.
     */
    (() => {
      // grades 1 to 3 write between guide lines (u is baseline to midline); grades 4 to 6 on ruled lines (sp apart)
      const SB_GRADES = { g1: { u: 5 }, g2: { u: 4 }, g3: { u: 3.2 }, g4: { sp: 10 }, g5: { sp: 9 }, g6: { sp: 8 } };
      const SB_HEAD = 32, SB_GAP = 5; // the letter box at the top of each page; the space between columns
      const DOLCH = ['dolch-pp', 'dolch-p', 'dolch-1', 'dolch-2', 'dolch-3'];
      const SLOT_OPTS = [['none', 'None'], ['dolch-all', 'All Dolch sight words (pre-primer to grade 3), 220 words']].concat(WORD_LISTS.map(l => [l[0], l[1]]));
      const listWords = id => id === 'dolch-all' ? DOLCH.flatMap(listWords) : ((WORD_LISTS.find(l => l[0] === id) || [])[2] || []);
      const keyOf = w => String(w).trim().toLocaleLowerCase();
      const once = ws => { const seen = new Set(); return ws.map(w => String(w).trim()).filter(w => w && !seen.has(keyOf(w)) && seen.add(keyOf(w))); };
      // the words of the chosen lists, each once, before any are unticked (the word picker shows these)
      const sbBase = P => once([P.sbList1, P.sbList2, P.sbList3].flatMap(listWords));
      // every word printed in the book: the lists' words still ticked, and the words typed in
      function sbWords(P) {
        const skip = new Set(String(P.skip || '').split(/[,\n;]+/).map(keyOf).filter(Boolean));
        return once(sbBase(P).filter(w => !skip.has(keyOf(w))).concat(String(P.sbOwn || '').split(/[,\n;]+/)));
      }
      // the page a word goes on: its first letter, accents dropped (é goes with e), except a letter the alphabet has (Spanish ñ)
      function letterOf(w) {
        const abc = abcLower(), c = String(w).trim().charAt(0).toLocaleLowerCase();
        if (abc.includes(c)) return c;
        const b = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return abc.includes(b) ? b : '';
      }
      function sbLayout(P, H) {
        const G = SB_GRADES[P.sbGrade] || SB_GRADES.g1, style = hwStyleOf(P, 'print'), asc = style.asc || 1, desc = style.desc || 1;
        const rowH = G.u ? (1 + asc + desc) * G.u + G.u * 0.7 : G.sp;
        const rows = Math.max(1, Math.floor((H - SB_HEAD) / rowH));
        return { G, style, asc, rowH, rows, cap: rows * P.sbCols };
      }
      // every page of the book in order: the cover, each letter's page or pages, then the blank pages
      function sbPlan(P, H) {
        const lay = sbLayout(P, H), abc = Array.from(abcLower()), by = {};
        abc.forEach(c => { by[c] = []; });
        sbWords(P).forEach(w => { const c = letterOf(w); if (c) by[c].push(w); });
        const pages = [];
        if (P.sbCover) pages.push({ kind: 'cover' });
        abc.forEach(c => {
          const ws = by[c].sort(langCompare), n = Math.max(1, Math.ceil((ws.length + P.sbFree) / lay.cap));
          for (let i = 0; i < n; i++) pages.push({ kind: 'letter', c, words: ws.slice(i * lay.cap, (i + 1) * lay.cap), cont: i > 0 });
        });
        for (let i = 0; i < P.sbExtra; i++) pages.push({ kind: 'blank', words: [] });
        return { pages, lay };
      }

      function drawCover(g, P, A, style) {
        const cx = A.x + A.w / 2;
        g.rect(A.x, A.y, A.w, A.h, { c: P.hwTop, w: 0.8 });
        g.rect(A.x + 3, A.y + 3, A.w - 6, A.h - 6, { c: P.hwTop, w: 0.3 });
        const title = P.sbTitle || '', ts = Math.min(13, 13 * (A.w - 24) / Math.max(1, g.textWidth(title, 13) * 1.1));
        g.text(title, cx, A.y + 14 + ts * 0.7, { size: ts, bold: true, align: 'center' });
        // the alphabet, capital and small letter, in two rows of the printing the class learns
        const pairs = Array.from(abcUpper()).map((C, i) => C + Array.from(abcLower())[i]), half = Math.ceil(pairs.length / 2);
        let y = A.y + 24 + ts;
        [pairs.slice(0, half).join(' '), pairs.slice(half).join(' ')].forEach(row => {
          const u = Math.min(3.2, (A.w - 24) / Math.max(1, hwWord(row, 'print', style).w));
          hwDrawWord(g, P, row, 'print', style, cx - hwWord(row, 'print', style).w * u / 2, y + 2 * u, u, 'solid', { w: Math.max(0.3, u * 0.12) });
          y += 4 * u + 3;
        });
        // a frame for a picture, then lines for the owner
        const fy = y + 4, fh = A.y + A.h - 58 - fy, fw = A.w - 36;
        if (fh > 25) { g.rect(cx - fw / 2, fy, fw, fh, { c: '#999999', w: 0.3, dash: [2, 1.5] }); g.text('Draw a picture here', cx - fw / 2 + 3, fy + 5, { size: 3, c: '#999999', italic: true }); }
        const x0 = A.x + 14, w = A.w - 28, ly = A.y + A.h - 44;
        g.field(x0, ly, w, 'Name', { size: 4.2 });
        g.field(x0, ly + 12, w * 0.45, 'Grade', { size: 4.2 }); g.field(x0 + w * 0.5, ly + 12, w * 0.5, 'Teacher', { size: 4.2 });
        g.field(x0, ly + 24, w * 0.6, 'School year', { size: 4.2 });
      }

      function drawLetterPage(g, P, A, pg, lay) {
        const { G, style, asc, rowH, rows } = lay;
        // the letter, capital and small, in a box at the top; a blank page keeps the box empty for a letter or title of the child's own
        const bw = 36, bh = 26;
        g.rect(A.x, A.y, bw, bh, { c: P.hwTop, w: 0.5 });
        if (pg.kind === 'letter') {
          const s = pg.c.toLocaleUpperCase() + pg.c, wd = hwWord(s, 'print', style).w, u = Math.min(bh / (1 + asc + (style.desc || 1)) * 0.92, (bw - 8) / Math.max(1, wd));
          hwDrawWord(g, P, s, 'print', style, A.x + (bw - wd * u) / 2, A.y + bh / 2 + u * (1 + asc) / 2 - u * 0.15, u, 'solid', { w: Math.max(0.5, u * 0.13) });
          if (pg.cont) g.text('continued', A.x + bw + 4, A.y + bh - 2, { size: 3.4, italic: true, c: '#888888' });
        }
        g.hline(A.x, A.x + A.w, A.y + SB_HEAD - 3, { c: '#cccccc', w: 0.2 });
        // the columns of lines, filled down the first column, then the next; the printed words come first, in alphabetical order
        const cols = P.sbCols, cw = (A.w - (cols - 1) * SB_GAP) / cols, y0 = A.y + SB_HEAD;
        const hand = P.sbFont === 'hand' || (P.sbFont !== 'type' && !!G.u);
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
          const x0 = A.x + c * (cw + SB_GAP), w = pg.words[c * rows + r];
          let base, u;
          if (G.u) { u = G.u; base = y0 + r * rowH + (1 + asc) * u + u * 0.35; hwGuides(g, P, x0, x0 + cw, base, u, style, P.guides); }
          else { u = rowH * 0.34; base = y0 + (r + 1) * rowH - 1; g.hline(x0, x0 + cw, base, { c: P.hwTop, w: 0.25 }); }
          if (!w) continue;
          const room = cw - 3;
          if (hand) { const uu = Math.min(u, room / Math.max(1, hwWord(w, 'print', style).w)); hwDrawWord(g, P, w, 'print', style, x0 + 1.5, base, uu, 'solid', { w: Math.max(0.3, uu * 0.12) }); }
          else { const sz = u * 2.2, tw = g.textWidth(w, sz); g.text(w, x0 + 1.5, base - 0.4, { size: tw > room ? sz * room / tw : sz, c: P.letterCol, free: true }); }
        }
      }

      hwDef(498, 'my-spelling-book', 'My own spelling book (a page for each letter)', SPELL_CAT,
        'A book each child keeps all year: a front cover, then a page for every letter of the alphabet with sight words (the Dolch words or any other list, or two or three lists) already printed on its lines, in alphabetical order, and empty lines for the words the child adds. A letter with many words gets more pages. Blank pages with no letter or words come at the end. Lines for grade 1 to grade 6.',
        [
          Object.assign(pSel('sbList1', 'Word list printed in the book', 'dolch-all', SLOT_OPTS), { rebuild: true }),
          Object.assign(pSel('sbList2', 'Second word list (optional)', 'none', SLOT_OPTS), { rebuild: true }),
          Object.assign(pSel('sbList3', 'Third word list (optional)', 'none', SLOT_OPTS), { rebuild: true }),
          { k: 'skip', label: 'Choose the words (untick any to leave out)', type: 'wordpick', def: '', words: P => sbBase(P), on: P => sbBase(P).length > 0 },
          pText('sbOwn', 'More words to print (commas or new lines)', ''),
          pSel('sbGrade', 'Lines for', 'g1', [['g1', 'Grade 1: large lines with a dashed midline'], ['g2', 'Grade 2: medium lines with a dashed midline'], ['g3', 'Grade 3: smaller lines with a dashed midline'],
            ['g4', 'Grade 4: ruled lines 10 mm apart'], ['g5', 'Grade 5: ruled lines 9 mm apart'], ['g6', 'Grade 6: ruled lines 8 mm apart']]),
          pInt('sbCols', 'Columns of lines', 3, 1, 4),
          pInt('sbFree', 'Empty lines kept for new words on each letter (at least)', 10, 0, 60),
          pBool('sbCover', 'Front cover', true),
          pText('sbTitle', 'Title on the cover', 'My Spelling Book'),
          pInt('sbExtra', 'Extra blank pages at the end', 4, 0, 30),
          pSel('sbFont', 'Printed words in', 'auto', [['auto', 'Printing for grades 1 to 3, typeface for grades 4 to 6'], ['hand', 'Printing (as taught)'], ['type', 'Typeface']]),
          P_STYLE,
        ].concat(HW_LOOK.filter(p => ['mono', 'letterCol', 'guides', 'hwTop', 'hwMid', 'hwBase', 'hwBand'].includes(p.k))),
        (g, P, A, lp, { pageIdx }) => {
          const plan = sbPlan(P, A.h), pg = plan.pages[Math.min(pageIdx, plan.pages.length - 1)];
          if (pg.kind === 'cover') { drawCover(g, P, A, plan.lay.style); return `${plan.pages.length} pages; the front cover.`; }
          drawLetterPage(g, P, A, pg, plan.lay);
          return `${plan.pages.length} pages; ${pg.words.length} words printed and ${plan.lay.cap - pg.words.length} empty lines on this page.`;
        }, { pages: P => sbPlan(P, hwAreaH(P)).pages.length, page: { header: 'none' } });
      alsoIn('Handwriting', ['my-spelling-book']);
    })();
