    /**
     * V5.0: spelling and word-work sheets. Every sheet takes any word list: the built-in ones, words typed in,
     * or a stored list from My word lists. Puzzles can add an answer-key page.
     */
    const SPELL_CAT = 'Spelling & word work';
    (() => {
      const SPELL_PARAMS = WORD_PARAMS.map(p => p.k === 'list' ? pSel('list', 'Word list', 'custom', WORD_LIST_OPTS)
        : p.k === 'words' ? pText('words', 'My own words (commas or new lines)', 'because, friend, said, people, their, could, would, again, thought, through, enough, laugh') : p);
      // choosing a mix sets the sheet to use its words, with their meanings
      const withMix = also => SPELL_PARAMS.map(p => (p.k === 'list' ? Object.assign({}, p, { fills: v => (v === 'mix' ? also : null) }) : p));
      const TITLE = def => [pText('sheetTitle', 'Title', def), pBool('nameLine', 'Name and date line', true)];
      const KEY = pBool('key', 'Add an answer-key page', true);
      function areaH(P) {
        const H = pageDims(P)[1]; let h = H - P.mt - P.mb; if (h < 10) h = H - 4;
        if (P.header && P.header !== 'none') h -= (P.header === 'full' ? 17 : (P.header === 'title' || P.header === 'nameDate') ? 8.5 : 0) + 2;
        if (P.ruler) h -= 10;
        return h;
      }
      const TOP_H = P => (P.sheetTitle ? 9 : 0) + (P.nameLine ? 8 : 0);
      // title and name line; returns the area below them
      function top(g, P, A, sub) {
        let y = A.y;
        if (P.nameLine) {
          const w = A.w; g.text('Name:', A.x, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + 12, y + 5.6, A.x + w * 0.62, y + 5.6, { c: P.ink, w: 0.2 });
          g.text('Date:', A.x + w * 0.66, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + w * 0.66 + 11, y + 5.6, A.x + w, y + 5.6, { c: P.ink, w: 0.2 }); y += 8;
        }
        if (P.sheetTitle) { g.text(P.sheetTitle + (sub ? ` ${sub}` : ''), A.x + A.w / 2, y + 6, { size: 5, bold: true, align: 'center', c: P.textCol }); y += 9; }
        return { x: A.x, y, w: A.w, h: A.y + A.h - y };
      }
      // three-line writing guide: top, dashed middle, solid base at y + h
      function wline(g, P, x, y, w, h) {
        g.line(x, y, x + w, y, { c: '#9db4cc', w: 0.2 }); g.line(x, y + h / 2, x + w, y + h / 2, { c: '#9db4cc', w: 0.2, dash: [1.2, 1] }); g.line(x, y + h, x + w, y + h, { c: P.ink2, w: 0.3 });
      }
      function fitText(g, str, x, y, maxW, o) {
        let size = o.size || 3; while (size > 1.6 && g.textWidth(str, size) > maxW) size -= 0.1;
        g.text(str, x, y, Object.assign({}, o, { size }));
      }
      // measures text that is already in the sheet's language (the words and meanings the teacher typed)
      const rawW = (g, str, size) => I18N.rawRun(() => g.textWidth(str, size));
      const caseOf = (P, w) => P.upper ? w.toLocaleUpperCase() : w;
      const keyPages = P => P.key ? 2 : 1;
      const isKey = (P, pageIdx) => P.key && pageIdx === 1;
      const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const noWords = 'This list has no words: choose a list or type some words.';
      function emptySheet(g, P, A0) { const A = top(g, P, A0); g.text(noWords, A.x + A.w / 2, A.y + 20, { size: 4, italic: true, align: 'center', c: P.textCol }); return noWords; }

      /* ---------- 313 Look, say, cover, write, check ---------- */
      const LS_ROW = P => P.lineH * 1.7;
      const lsPer = P => Math.max(1, Math.floor((areaH(P) - TOP_H(P) - 8) / LS_ROW(P)));
      defTemplate(313, 'look-cover-write', 'Look, say, cover, write, check', SPELL_CAT,
        'The word in the first column; fold or cover it, write it from memory, then uncover and check. Up to three tries in each row, with a tick column.',
        SPELL_PARAMS.concat(TITLE('Look, say, cover, write, check'), [pInt('tries', 'Tries in each row', 3, 1, 4), pLen('lineH', 'Writing height', 9, 6, 16, 0.5), pBool('fold', 'Fold line after the first column', true), pBool('upper', 'Capital letters', false)]),
        (g, P, A0, local, { pageIdx }) => {
          const words = wordsFor(P); if (!words.length) return emptySheet(g, P, A0);
          const A = top(g, P, A0), per = lsPer(P), mine = words.slice(pageIdx * per, pageIdx * per + per), rh = LS_ROW(P);
          const cols = ['Look and say'].concat(Array.from({ length: P.tries }, (_, i) => P.tries > 1 ? `Cover and write (${i + 1})` : 'Cover and write'), ['Check']);
          const wts = [1.3].concat(Array(P.tries).fill(1.3), [0.45]), tw = wts.reduce((a, b) => a + b, 0), xs = [A.x]; wts.forEach(w => xs.push(xs[xs.length - 1] + A.w * w / tw));
          cols.forEach((c, i) => fitText(g, c, (xs[i] + xs[i + 1]) / 2, A.y + 5, xs[i + 1] - xs[i] - 2, { size: 3, bold: true, align: 'center', c: P.textCol }));
          const y0 = A.y + 8, y1 = y0 + mine.length * rh;
          g.rect(A.x, A.y, A.w, y1 - A.y, { c: P.ink2, w: 0.35 }); g.line(A.x, y0, A.x + A.w, y0, { c: P.ink2, w: 0.3 });
          xs.slice(1, -1).forEach((x, i) => g.line(x, A.y, x, y1, i === 0 && P.fold ? { c: P.ink2, w: 0.35, dash: [2.5, 1.5] } : { c: P.ink, w: 0.2 }));
          mine.forEach((w, r) => {
            const y = y0 + r * rh, lh = P.lineH, ly = y + (rh - lh) / 2;
            if (r) g.line(A.x, y, A.x + A.w, y, { c: P.ink, w: 0.15 });
            for (let i = 0; i <= P.tries; i++) wline(g, P, xs[i] + 2, ly, xs[i + 1] - xs[i] - 4, lh);
            fitText(g, caseOf(P, w), xs[0] + 3, ly + lh - 0.3, xs[1] - xs[0] - 6, { size: lh * 1.05, c: P.textCol });
            const b = Math.min(5, rh * 0.45), cx = (xs[xs.length - 2] + xs[xs.length - 1]) / 2; g.rect(cx - b / 2, y + (rh - b) / 2, b, b, { c: P.ink, w: 0.25 });
          });
          return `${words.length} words, ${per} a page.${P.fold ? ' Fold back on the dashed line to cover the words.' : ''}`;
        }, { pages: P => Math.max(1, Math.ceil(wordsFor(P).length / lsPer(P))) });

      /* ---------- 314 spelling test paper ---------- */
      defTemplate(314, 'spelling-test', 'Spelling test paper', SPELL_CAT,
        'Numbered writing lines for a spelling test, in one or two columns, with lines for dictated sentences. The answer key lists the words in the order to read them out.',
        SPELL_PARAMS.concat(TITLE('Spelling test'), [pInt('count', 'Numbered lines (0 = one per word)', 0, 0, 40), pSel('cols', 'Columns', '2', [['1', 'One'], ['2', 'Two']]), pInt('sentences', 'Dictation sentence lines', 2, 0, 6),
          pLen('lineH', 'Writing height', 9, 6, 16, 0.5), pBool('score', 'Score box', true), KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const words = wordsFor(P), n = P.count || words.length || 10;
          if (isKey(P, pageIdx)) {
            const A = top(g, P, A0, '(answer key)'), c = +P.cols, cw = A.w / c, per = Math.ceil(n / c), lh = Math.min(8, A.h / Math.max(1, per));
            for (let i = 0; i < n; i++) { const x = A.x + Math.floor(i / per) * cw, y = A.y + 6 + (i % per) * lh; g.text(`${i + 1}.`, x + 8, y, { size: 3.6, align: 'right', c: P.ink }); g.text(words[i] || '', x + 11, y, { size: 4, c: P.textCol }); }
            return `Answer key: ${Math.min(n, words.length)} words.`;
          }
          const A = top(g, P, A0);
          if (P.score) { g.rect(A.x + A.w - 30, A0.y + (P.nameLine ? 9 : 0), 30, 9, { c: P.ink2, w: 0.35 }); g.text(`/ ${n}`, A.x + A.w - 3, A0.y + (P.nameLine ? 9 : 0) + 6.2, { size: 3.6, align: 'right', c: P.textCol }); }
          const sentH = P.sentences ? 10 + P.sentences * P.lineH * 1.5 : 0, c = +P.cols, cw = A.w / c, per = Math.ceil(n / c);
          const rh = Math.min(P.lineH * 1.6, (A.h - sentH) / per), lh = Math.min(P.lineH, rh * 0.75);
          for (let i = 0; i < n; i++) {
            const x = A.x + Math.floor(i / per) * cw, y = A.y + (i % per) * rh + (rh - lh);
            g.text(`${i + 1}.`, x + 8, y + lh, { size: Math.min(4, lh * 0.5), align: 'right', c: P.textCol }); wline(g, P, x + 10, y, cw - 14, lh);
          }
          if (P.sentences) {
            let y = A.y + per * rh + 8; g.text('Sentences', A.x, y + 1, { size: 3.4, bold: true, c: P.textCol }); y += 3;
            for (let k = 0; k < P.sentences; k++) { g.text(`${k + 1}.`, A.x + 5, y + P.lineH * 1.5, { size: 3.4, align: 'right', c: P.textCol }); wline(g, P, A.x + 7, y + P.lineH * 0.5, A.w - 7, P.lineH); y += P.lineH * 1.5; }
          }
          return `${n} lines${words.length && P.list !== 'custom' ? `, from ${wordListName(P)}` : ''}.${P.key ? ' Page 2 is the answer key.' : ''}`;
        }, { pages: keyPages });

      /* ---------- 315 word search ---------- */
      const WS_DIRS = { easy: [[1, 0], [0, 1]], medium: [[1, 0], [0, 1], [1, 1], [1, -1]], hard: [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]] };
      // French word searches drop the accents; Spanish ones keep Ñ and drop the other accents
      const clean = w => { let s = w.toLocaleUpperCase().replace(/[^\p{L}]/gu, ''); if (langNow() !== 'en') s = s.normalize('NFD').replace(/N\u0303/g, '\u00d1').replace(/[\u0300-\u036f]/g, '').normalize('NFC'); return langNow() === 'en' ? s : I18N.mark(s); };
      function wordSearch(P) {
        const words = [...new Set(wordsFor(P).map(clean).filter(w => w.length > 1))].slice(0, 40), r = makeRng(P.wseed * 7919 + 3);
        const N = P.size || Math.min(20, Math.max(10, ...words.map(w => w.length + 1), Math.ceil(Math.sqrt(words.reduce((s, w) => s + w.length, 0) * 2.2))));
        const grid = Array.from({ length: N }, () => Array(N).fill('')), placed = [], missed = [], dirs = WS_DIRS[P.level] || WS_DIRS.medium;
        words.slice().sort((a, b) => b.length - a.length).forEach(w => {
          for (let t = 0; t < 500; t++) {
            const [dx, dy] = dirs[Math.floor(r() * dirs.length)], x0 = Math.floor(r() * N), y0 = Math.floor(r() * N), x1 = x0 + dx * (w.length - 1), y1 = y0 + dy * (w.length - 1);
            if (x1 < 0 || y1 < 0 || x1 >= N || y1 >= N) continue;
            let ok = true; for (let i = 0; i < w.length && ok; i++) { const ch = grid[y0 + dy * i][x0 + dx * i]; if (ch && ch !== w[i]) ok = false; }
            if (!ok) continue;
            for (let i = 0; i < w.length; i++) grid[y0 + dy * i][x0 + dx * i] = w[i];
            placed.push({ w, x0, y0, x1, y1 }); return;
          }
          missed.push(w);
        });
        const fill = P.fillFrom === 'words' && words.length ? words.join('') : abcUpper();
        grid.forEach(row => row.forEach((ch, i) => { if (!ch) row[i] = fill[Math.floor(r() * fill.length)]; }));
        return { N, grid, placed, missed, words: words.filter(w => !missed.includes(w)).sort(langCompare) };
      }
      defTemplate(315, 'word-search', 'Word search', SPELL_CAT,
        'A word search built from the list, with the words to find underneath. Choose the size and the directions; change the shuffle seed for a new puzzle. The key page rings every word.',
        SPELL_PARAMS.concat(TITLE('Word search'), [pSel('level', 'Directions', 'medium', [['easy', 'Across and down'], ['medium', 'Across, down and diagonal'], ['hard', 'All eight, backwards too']]),
          pInt('size', 'Grid size (0 = fit the words)', 0, 0, 24), pSel('fillFrom', 'Filler letters', 'abc', [['abc', 'The whole alphabet'], ['words', 'Letters from the words (harder)']]), pBool('lower', 'Lower-case letters', false), KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const ws = wordSearch(P); if (!ws.words.length) return emptySheet(g, P, A0);
          const A = top(g, P, A0, isKey(P, pageIdx) ? '(answer key)' : ''), cols = 4, bankRows = Math.ceil(ws.words.length / cols), bankH = 8 + bankRows * 6;
          const cell = Math.min(A.w / ws.N, (A.h - bankH - 4) / ws.N), gx = A.x + (A.w - cell * ws.N) / 2, gy = A.y + 1, ch = c => P.lower ? c.toLocaleLowerCase() : c;
          if (isKey(P, pageIdx)) g.layer('Answers', () => ws.placed.forEach(p => g.line(gx + (p.x0 + 0.5) * cell, gy + (p.y0 + 0.5) * cell, gx + (p.x1 + 0.5) * cell, gy + (p.y1 + 0.5) * cell, { c: '#f2c94c', w: cell * 0.72, cap: 'round', a: 0.55 })));
          g.rect(gx, gy, cell * ws.N, cell * ws.N, { c: P.ink2, w: 0.4 });
          g.layer('Letters', () => ws.grid.forEach((row, y) => row.forEach((c, x) => g.text(ch(c), gx + (x + 0.5) * cell, gy + (y + 0.5) * cell, { size: cell * 0.55, align: 'center', base: 'middle', c: P.textCol }))));
          const by = gy + cell * ws.N + 6; g.text('Find these words:', A.x, by, { size: 3.4, bold: true, c: P.textCol });
          ws.words.forEach((w, i) => { const x = A.x + (i % cols) * A.w / cols, y = by + 6 + Math.floor(i / cols) * 6; g.rect(x, y - 3.2, 3.4, 3.4, { c: P.ink, w: 0.2 }); g.text(ch(w), x + 5, y, { size: 3.6, c: P.textCol }); });
          return `${ws.N} × ${ws.N} grid, ${ws.placed.length} words.${ws.missed.length ? ` Would not fit: ${ws.missed.join(', ')} (make the grid bigger).` : ''}`;
        }, { pages: keyPages, play: P => PUZPLAY.wordSearch(P, wordSearch(P)) });   // V6.1: the same puzzle, played on screen (tpl-puzplay.js)

      /* ---------- 316 scrambled words, 317 ABC order, 318 missing letters ---------- */
      function scramble0(w, r) { if (w.length < 2) return w; for (let t = 0; t < 20; t++) { const s = shuffle([...w], r).join(''); if (s !== w) return s; } return w; }
      const scramble = (w, r) => { const s = scramble0(w, r); return langNow() === 'en' ? s : I18N.mark(s); };
      function missing(w, P, r) {
        const vow = { test: isVowel };
        const out = [...w].map((c, i) => {
          if (!/\p{L}/u.test(c)) return c;
          if (P.miss === 'vowels') return vow.test(c) ? '_' : c;
          if (P.miss === 'consonants') return vow.test(c) ? c : '_';
          if (P.miss === 'first') return i === 0 ? c : '_';
          return (i > 0 && r() < 0.4) ? '_' : c;
        }).join(' ');
        return langNow() === 'en' ? out : I18N.mark(out);
      }
      const ROW_PER = (P, rh) => Math.max(1, Math.floor((areaH(P) - TOP_H(P) - (P.bank ? 22 : 0)) / rh));
      function wordRows(id, n, name, desc, extra, show) {
        defTemplate(n, id, name, SPELL_CAT, desc, SPELL_PARAMS.concat(TITLE(name), extra, [pLen('lineH', 'Writing height', 9, 6, 16, 0.5), pSel('cols', 'Columns', '2', [['1', 'One'], ['2', 'Two']]), KEY]),
          (g, P, A0, local, { pageIdx }) => {
            const words = wordsFor(P); if (!words.length) return emptySheet(g, P, A0);
            const key = isKey(P, pageIdx), A = top(g, P, A0, key ? '(answer key)' : ''), r = makeRng(P.wseed * 31 + 7), shown = words.map(w => show(w, P, r));
            const rh = P.lineH * 1.7, c = +P.cols, cw = A.w / c, per = ROW_PER(P, rh) * c, list = words.slice(0, per), rows = Math.ceil(list.length / c);
            let y0 = A.y;
            if (P.bank) {
              const bank = shuffle(list, makeRng(P.wseed + 99)); g.rect(A.x, y0, A.w, 18, { c: P.ink2, w: 0.3, dash: [1.5, 1] }); g.text('Word bank', A.x + 2, y0 + 4, { size: 2.8, bold: true, c: P.textCol });
              let x = A.x + 3, y = y0 + 9.5; bank.forEach(w => { const tw = g.textWidth(w, 3.6) + 6; if (x + tw > A.x + A.w - 2) { x = A.x + 3; y += 5.5; } g.text(w, x, y, { size: 3.6, c: P.textCol }); x += tw; }); y0 += 22;
            }
            list.forEach((w, i) => {
              const x = A.x + Math.floor(i / rows) * cw, y = y0 + (i % rows) * rh, lh = P.lineH, ly = y + rh - lh - 1, half = id === 'abc-order' ? 0 : (cw - 8) * 0.45;
              g.text(`${i + 1}.`, x + 6, ly + lh, { size: 3.4, align: 'right', c: P.ink });
              if (half) fitText(g, shown[i], x + 8, ly + lh - 0.5, half - 3, { size: Math.min(5, lh * 0.75), c: P.textCol, bold: true });
              wline(g, P, x + 8 + half, ly, cw - 12 - half, lh);
              if (key) g.text(id === 'abc-order' ? [...list].sort(langCompare)[i] : w, x + 10 + half, ly + lh - 0.8, { size: lh * 0.8, c: '#c0392b', italic: true });
            });
            return `${list.length} words${words.length > list.length ? ` (${words.length - list.length} more did not fit: use “Start at word number” for the next sheet)` : ''}.`;
          }, { pages: keyPages });
      }
      wordRows('scrambled-words', 316, 'Scrambled words', 'Each word with its letters mixed up and a line to write it correctly. Change the shuffle seed to mix them differently.',
        [pBool('bank', 'Word bank at the top', false), pBool('upper', 'Capital letters', false)], (w, P, r) => caseOf(P, scramble(w, r)));
      wordRows('abc-order', 317, 'ABC order', 'The words in a box, mixed up, and numbered lines to write them in alphabetical order. The key gives the order.',
        [Object.assign(pBool('bank', 'Word bank at the top', true), { on: () => false })], w => w);
      wordRows('missing-letters', 318, 'Missing letters', 'Each word with letters left out (the vowels, the consonants, all but the first, or some at random) and a line to write the whole word.',
        [pSel('miss', 'Leave out', 'vowels', [['vowels', 'The vowels'], ['consonants', 'The consonants'], ['first', 'All but the first letter'], ['random', 'Some at random']]), pBool('bank', 'Word bank at the top', false)], (w, P, r) => missing(w, P, r));

      /* ---------- 319 word sort ---------- */
      defTemplate(319, 'word-sort', 'Word sort', SPELL_CAT,
        'Columns with your headings (spelling patterns, sounds, syllables…) and the words as cards to cut out and sort, or to write into the columns.',
        SPELL_PARAMS.concat(TITLE('Word sort'), [pText('heads', 'Column headings', 'short a, long a, other'), pInt('lines', 'Lines in each column', 8, 0, 20), pBool('cards', 'Word cards to cut out', true)]),
        (g, P, A0) => {
          const words = wordsFor(P), heads = String(P.heads || '').split(/[,;\n]+/).map(s => s.trim()).filter(Boolean), A = top(g, P, A0), n = Math.max(1, heads.length), cw = A.w / n;
          const cardCols = 5, cardRows = P.cards ? Math.ceil(words.length / cardCols) : 0, cardH = 11, colH = A.h - (P.cards ? cardRows * cardH + 8 : 0);
          for (let i = 0; i < n; i++) {
            const x = A.x + i * cw + 1, w = cw - 2; g.fillRect(x, A.y, w, 9, '#ececec', 1); g.rect(x, A.y, w, colH, { c: P.ink2, w: 0.35 });
            fitText(g, heads[i] || '', x + w / 2, A.y + 6.2, w - 3, { size: 4, bold: true, align: 'center', c: P.textCol });
            const lh = (colH - 11) / Math.max(1, P.lines); for (let k = 1; k <= P.lines; k++) g.line(x + 3, A.y + 9 + k * lh, x + w - 3, A.y + 9 + k * lh, { c: P.ink, w: 0.2 });
          }
          if (P.cards) {
            const y0 = A.y + colH + 6, cwd = A.w / cardCols;
            g.line(A.x, y0 - 3, A.x + A.w, y0 - 3, { c: P.ink, w: 0.2, dash: [2, 1.5] });
            words.forEach((w, i) => { const x = A.x + (i % cardCols) * cwd, y = y0 + Math.floor(i / cardCols) * cardH; g.rect(x, y, cwd, cardH, { c: P.ink, w: 0.25, dash: [1.5, 1] }); fitText(g, w, x + cwd / 2, y + cardH / 2, cwd - 3, { size: 4.2, align: 'center', base: 'middle', c: P.textCol }); });
          }
          return `${heads.length} columns, ${words.length} word cards.`;
        });

      /* ---------- 320 word bingo ---------- */
      const BINGO_LAY = { 1: [1, 1], 2: [1, 2], 4: [2, 2] };
      defTemplate(320, 'word-bingo', 'Word bingo', SPELL_CAT,
        'Bingo cards filled with words from the list, each card mixed differently, with an optional free middle square. The last page is a calling list to cut up.',
        SPELL_PARAMS.map(p => (p.k === 'mixMany' ? Object.assign({}, p, { def: 30 }) : p)).concat(TITLE('Word bingo'), [pSel('grid', 'Squares', '3', [['3', '3 × 3'], ['4', '4 × 4'], ['5', '5 × 5']]), pBool('free', 'Free middle square', true), pInt('cards', 'Cards', 6, 1, 40),
          pSel('per', 'Cards per page', '4', [['1', '1'], ['2', '2'], ['4', '4']]), pBool('calls', 'Calling list page', true)]),
        (g, P, A, local, { pageIdx, pages }) => {
          const words = [...new Set(wordsFor(P))]; if (!words.length) return emptySheet(g, P, A);
          const N = +P.grid, per = +P.per, cardPages = Math.ceil(P.cards / per), free = P.free && N % 2 === 1;
          if (P.calls && pageIdx >= cardPages) {
            const B = top(g, Object.assign({}, P, { nameLine: false }), A, '(calling list)'), cols = 4, cw = B.w / cols, ch = 12;
            words.forEach((w, i) => { const x = B.x + (i % cols) * cw, y = B.y + Math.floor(i / cols) * ch; g.rect(x, y, cw, ch, { c: P.ink, w: 0.25, dash: [1.5, 1] }); fitText(g, w, x + cw / 2, y + ch / 2, cw - 3, { size: 4.5, align: 'center', base: 'middle', c: P.textCol }); });
            return `${words.length} words to call.`;
          }
          const [lc, lr] = BINGO_LAY[per], cw = A.w / lc, chh = A.h / lr;
          for (let k = 0; k < per; k++) {
            const idx = pageIdx * per + k; if (idx >= P.cards) break;
            const x0 = A.x + (k % lc) * cw + 3, y0 = A.y + Math.floor(k / lc) * chh + 3, w = cw - 6, h = chh - 6;
            const titleH = Math.min(12, h * 0.12), s = Math.min(w, h - titleH) / N, gx = x0 + (w - s * N) / 2, gy = y0 + titleH;
            g.text(P.sheetTitle || 'Bingo', x0 + w / 2, y0 + titleH * 0.7, { size: titleH * 0.6, bold: true, align: 'center', c: P.textCol });
            const pick = shuffle(words, makeRng(P.wseed * 1009 + idx * 17 + 1)), cellsN = N * N - (free ? 1 : 0); let j = 0;
            for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
              const x = gx + c * s, y = gy + r * s; g.rect(x, y, s, s, { c: P.ink2, w: 0.35 });
              if (free && r === (N - 1) / 2 && c === r) { g.fillRect(x, y, s, s, '#ececec', 1); g.text('FREE', x + s / 2, y + s / 2, { size: s * 0.2, bold: true, align: 'center', base: 'middle', c: P.textCol }); continue; }
              const wd = j < pick.length ? pick[j] : ''; j++;
              if (wd) fitText(g, wd, x + s / 2, y + s / 2, s - 2, { size: Math.min(s * 0.22, 7), align: 'center', base: 'middle', c: P.textCol });
            }
            if (k === 0 && words.length < cellsN) g.text(`Only ${words.length} words for ${cellsN} squares: add words to fill every square.`, A.x, A.y + A.h - 1, { size: 2.6, italic: true, c: '#c0392b' });
          }
          return `${P.cards} cards from ${words.length} words.`;
        }, { pages: P => Math.ceil(P.cards / +P.per) + (P.calls ? 1 : 0) });

      /* ---------- 321 sentences ---------- */
      const SEN_ROW = P => P.lineH * 1.5 * P.lines + 8;
      const senPer = P => Math.max(1, Math.floor((areaH(P) - TOP_H(P)) / SEN_ROW(P)));
      defTemplate(321, 'spelling-sentences', 'Write a sentence with each word', SPELL_CAT,
        'Each spelling word in a box, followed by writing lines for a sentence that uses it.',
        SPELL_PARAMS.concat(TITLE('Spelling sentences'), [pInt('lines', 'Lines for each word', 2, 1, 4), pLen('lineH', 'Writing height', 8, 5, 14, 0.5)]),
        (g, P, A0, local, { pageIdx }) => {
          const words = wordsFor(P); if (!words.length) return emptySheet(g, P, A0);
          const A = top(g, P, A0), per = senPer(P), rh = SEN_ROW(P);
          words.slice(pageIdx * per, pageIdx * per + per).forEach((w, i) => {
            const y = A.y + i * rh, bw = Math.min(50, g.textWidth(w, 4.2) + 8);
            g.rect(A.x, y + 1, bw, 7, { c: P.ink2, w: 0.35 }); fitText(g, w, A.x + bw / 2, y + 4.5, bw - 2, { size: 4.2, bold: true, align: 'center', base: 'middle', c: P.textCol });
            for (let k = 0; k < P.lines; k++) wline(g, P, A.x, y + 8 + k * P.lineH * 1.5 + P.lineH * 0.4, A.w, P.lineH);
          });
          return `${words.length} words, ${per} a page.`;
        }, { pages: P => Math.max(1, Math.ceil(wordsFor(P).length / senPer(P))) });

      /* ---------- 322 letter boxes and word shapes ---------- */
      const TALL = /[bdfhklt\p{Lu}0-9àâéèêëîïôûùüÿáíóúñ]/u, LOW = /[gjpqyç]/;
      defTemplate(322, 'letter-boxes', 'Letter boxes and word shapes', SPELL_CAT,
        'A box for each letter of each word. As word shapes, tall letters get tall boxes and letters with tails hang below the line, so the outline shows the word’s shape.',
        SPELL_PARAMS.concat(TITLE('Word shapes'), [pSel('mode', 'Boxes', 'shape', [['shape', 'Word shapes (tall and tail letters)'], ['even', 'Even boxes, one per letter']]), pBool('showWord', 'Print the word beside it', true),
          pBool('shuffleShapes', 'Mix the order of the shapes (to match up)', false), pLen('box', 'Box size', 8, 5, 14, 0.5), pSel('cols', 'Columns', '2', [['1', 'One'], ['2', 'Two']])]),
        (g, P, A0) => {
          const words = wordsFor(P); if (!words.length) return emptySheet(g, P, A0);
          const A = top(g, P, A0), b = P.box, rh = b * (P.mode === 'shape' ? 3 : 1.8), c = +P.cols, cw = A.w / c, rows = Math.max(1, Math.floor(A.h / rh)), list = words.slice(0, rows * c);
          const order = P.shuffleShapes ? shuffle(list.map((_, i) => i), makeRng(P.wseed + 5)) : list.map((_, i) => i), perCol = Math.ceil(list.length / c);
          list.forEach((w0, i) => {
            const w = list[order[i]], x = A.x + Math.floor(i / perCol) * cw, base = A.y + (i % perCol) * rh + (P.mode === 'shape' ? b * 2 : b * 1.4);
            if (P.showWord) fitText(g, P.shuffleShapes ? list[i] : w, x, base - b * 0.25, cw * 0.32, { size: Math.min(4.5, b * 0.6), c: P.textCol });
            let bx = x + (P.showWord ? cw * 0.36 : 2); const bw = Math.min(b * 0.85, (cw * (P.showWord ? 0.6 : 0.95)) / Math.max(1, w.length));
            [...w].forEach(ch => {
              let y = base - b, h = b;
              if (P.mode === 'shape') { if (TALL.test(ch)) { y -= b * 0.7; h += b * 0.7; } if (LOW.test(ch)) h += b * 0.7; }
              g.rect(bx, y, bw, h, { c: P.ink2, w: 0.35 }); bx += bw;
            });
            if (P.mode === 'shape') g.line(x + (P.showWord ? cw * 0.36 : 2) - 1, base, bx + 1, base, { c: '#9db4cc', w: 0.25 });
          });
          return `${list.length} words${words.length > list.length ? ` (${words.length - list.length} more did not fit)` : ''}.${P.shuffleShapes ? ' The shapes are mixed: students write each word in the shape it fits.' : ''}`;
        });

      /* ---------- 323 take-home list ---------- */
      defTemplate(323, 'take-home-spelling', 'Take-home spelling list', SPELL_CAT,
        'This week’s words in large print, a tick for each practice day, ideas for practising at home and a line for a family signature.',
        SPELL_PARAMS.concat(TITLE('This week’s spelling words'), [pText('weekOf', 'Week of / test date', ''), pText('days', 'Practice days', 'Mon, Tue, Wed, Thu'),
          pText('ideas', 'Practice ideas (one per line)', 'Write each word three times.\nSpell each word out loud, then write it.\nWrite a sentence with two of the words.\nAsk someone to test you.'), pBool('sign', 'Family signature line', true)]),
        (g, P, A0) => {
          const words = wordsFor(P); if (!words.length) return emptySheet(g, P, A0);
          const A = top(g, Object.assign({}, P), A0, P.weekOf ? `(${P.weekOf})` : ''), days = String(P.days || '').split(/[,;]+/).map(s => s.trim()).filter(Boolean);
          const ideas = String(P.ideas || '').split(/\n+/).map(s => s.trim()).filter(Boolean), ideasH = ideas.length ? 8 + ideas.length * 5.5 : 0, signH = P.sign ? 14 : 0;
          const n = words.length, rh = Math.min(11, (A.h - ideasH - signH - 9) / n), dw = 12, wx = A.x + 8, dx = A.x + A.w - days.length * dw;
          days.forEach((d, i) => fitText(g, d, dx + (i + 0.5) * dw, A.y + 5, dw - 1, { size: 3, bold: true, align: 'center', c: P.textCol }));
          words.forEach((w, i) => {
            const y = A.y + 8 + i * rh;
            g.text(`${i + 1}.`, A.x + 6, y + rh * 0.68, { size: Math.min(4, rh * 0.4), align: 'right', c: P.ink });
            fitText(g, w, wx, y + rh * 0.72, dx - wx - 4, { size: Math.min(7, rh * 0.62), c: P.textCol });
            days.forEach((_, k) => { const s = Math.min(5, rh * 0.5); g.rect(dx + (k + 0.5) * dw - s / 2, y + (rh - s) / 2, s, s, { c: P.ink, w: 0.25 }); });
            g.line(A.x, y + rh, A.x + A.w, y + rh, { c: P.ink, w: 0.12 });
          });
          let y = A.y + 8 + n * rh + 6;
          if (ideas.length) { g.text('Ways to practise', A.x, y, { size: 3.6, bold: true, c: P.textCol }); ideas.forEach((t, i) => g.text('•  ' + t, A.x + 2, y + 6 + i * 5.5, { size: 3.4, c: P.textCol })); y += ideasH; }
          if (P.sign) { g.text('Family signature:', A.x, y + 6, { size: 3.4, bold: true, c: P.textCol }); g.line(A.x + 30, y + 6.6, A.x + A.w * 0.7, y + 6.6, { c: P.ink, w: 0.25 }); }
          return `${n} words.`;
        });
          /* ---------- 335 crossword from words and clues ---------- */
      function cwPairs(P) {
        if (P.cwSource === 'list' || P.cwSource === 'defs') return wordsFor(P).map(w => [w, P.cwSource === 'defs' ? wordCollDef(P, w) : '']);
        return String(P.cwClues || '').split(/\n+/).map(l => { const m = /^\s*([^:=\-–—]+?)\s*[:=\-–—]\s*(.*)$/.exec(l); return m ? [m[1].trim(), m[2].trim()] : [l.trim(), '']; }).filter(p => p[0]);
      }
      function crossword(P) {
        let best = null;
        for (let t = 0; t < 40; t++) {
          const cw = crosswordTry(P, t);
          const sc = cw.placed.length * 1e4 - cw.cols * cw.rows - Math.abs(cw.cols - cw.rows) * 3;
          if (!best || sc > best.sc) best = Object.assign(cw, { sc });
          if (!cw.missed.length && t >= 12) break;
        }
        return best;
      }
      function crosswordTry(P, attempt) {
        const r = makeRng(P.wseed * 6007 + 5 + attempt * 7919), items = cwPairs(P).map(([w, c]) => ({ w: clean(w), shown: w, clue: c })).filter(it => it.w.length > 1).slice(0, 40);
        items.sort((a, b) => attempt ? r() - 0.5 : b.w.length - a.w.length);
        if (attempt) { const k = items.reduce((m, it, i) => it.w.length > items[m].w.length ? i : m, 0); if (attempt % 2) items.unshift(items.splice(k, 1)[0]); }
        const grid = new Map(), K = (x, y) => x + ',' + y, placed = [], missed = [];
        const at = (x, y) => grid.get(K(x, y));
        function fits(w, x, y, dx, dy) {
          if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return -1;
          let hits = 0;
          for (let i = 0; i < w.length; i++) {
            const cx = x + dx * i, cy = y + dy * i, c = at(cx, cy);
            if (c) { if (c !== w[i]) return -1; hits++; continue; }
            if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return -1; // no side-by-side letters
          }
          return hits;
        }
        const put = (it, x, y, dx, dy) => { for (let i = 0; i < it.w.length; i++) grid.set(K(x + dx * i, y + dy * i), it.w[i]); placed.push(Object.assign(it, { x, y, dx, dy })); };
        const tryPut = it => {
          let best = null;
          grid.forEach((c, key) => {
            const [gx, gy] = key.split(',').map(Number);
            for (let j = 0; j < it.w.length; j++) if (it.w[j] === c) [[1, 0], [0, 1]].forEach(([dx, dy]) => {
              const x = gx - dx * j, y = gy - dy * j, h = fits(it.w, x, y, dx, dy);
              if (h > 0) { const sc = h + r() * 0.5; if (!best || sc > best.sc) best = { x, y, dx, dy, sc }; }
            });
          });
          if (best) put(it, best.x, best.y, best.dx, best.dy);
          return !!best;
        };
        let left = [];
        items.forEach((it, n) => { if (!n) put(it, 0, 0, attempt % 3 === 2 ? 0 : 1, attempt % 3 === 2 ? 1 : 0); else if (!tryPut(it)) left.push(it); });
        for (let pass = 0; pass < 2 && left.length; pass++) left = left.filter(it => !tryPut(it));
        left.forEach(it => missed.push(it.shown));
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        grid.forEach((_, k) => { const [x, y] = k.split(',').map(Number); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
        const starts = [...new Set(placed.map(p => K(p.x, p.y)))].map(k => k.split(',').map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
        const num = new Map(starts.map((s, i) => [K(s[0], s[1]), i + 1]));
        placed.forEach(p => p.n = num.get(K(p.x, p.y)));
        return { grid, placed, missed, x0, y0, cols: x1 - x0 + 1, rows: y1 - y0 + 1, num };
      }
      defTemplate(335, 'crossword-maker', 'Crossword from words and clues', SPELL_CAT,
        'Type each word with its clue (“friend: a person you trust”) and the words are fitted together into a crossword, numbered, with Across and Down clue lists. With no clues, it uses the word list and leaves lines to write clues. The key page fills in the answers.',
        withMix({ cwSource: 'defs' }).concat(TITLE('Crossword'), [pSel('cwSource', 'Words', 'clues', [['clues', 'Words and clues typed below'], ['list', 'The word list (no clues)'], ['defs', 'A Word Collections list, its meanings as clues']]),
          Object.assign(pText('cwClues', 'Word: clue (one per line)', 'friend: A person you like and trust\npeople: More than one person\nbecause: For the reason that\nthought: An idea in your head\nlaugh: What you do when something is funny\nagain: One more time\nenough: As much as you need\nthrough: In one side and out the other'), { multi: true, on: P => P.cwSource === 'clues' }),
          pBool('wordBank', 'Word bank', false), KEY]),
        (g, P, A0, local, { pageIdx }) => {
          const cw = crossword(P); if (!cw.placed.length) return emptySheet(g, P, A0);
          const key = isKey(P, pageIdx), A = top(g, P, A0, key ? '(answer key)' : ''), across = cw.placed.filter(p => p.dx).sort((a, b) => a.n - b.n), down = cw.placed.filter(p => p.dy).sort((a, b) => a.n - b.n);
          const more = p => (P.cwSource === 'defs' ? INDIG.after(P.list === 'mix' ? WORDMIX.list(P, p.shown) : P.list, p.shown, true) : ''), deep = cw.placed.some(p => more(p)); // the people a word came from follow its meaning, on as many lines as they need
          const clueLines = Math.max(across.length, down.length) + 1, clueH = Math.min(A.h * (deep ? 0.52 : 0.42), clueLines * (deep ? 13 : 6) + 8 + (P.wordBank ? 12 : 0));
          const cell = Math.min(A.w / cw.cols, (A.h - clueH - 4) / cw.rows, 11), gx = A.x + (A.w - cell * cw.cols) / 2, gy = A.y + 1;
          cw.grid.forEach((ch, k) => {
            const [x, y] = k.split(',').map(Number), px = gx + (x - cw.x0) * cell, py = gy + (y - cw.y0) * cell;
            g.rect(px, py, cell, cell, { c: P.ink2 || '#333333', w: 0.35 });
            const n = cw.num.get(k); if (n) g.text(String(n), px + 0.6, py + cell * 0.3, { size: cell * 0.26, c: P.textCol });
            if (key) g.text(ch, px + cell / 2, py + cell * 0.6, { size: cell * 0.55, align: 'center', base: 'middle', c: '#c0392b' });
          });
          let y = gy + cell * cw.rows + 7; const half = A.w / 2, lh = Math.min(6, (A.y + A.h - y - (P.wordBank ? 12 : 0)) / clueLines);
          if (deep) {
            const room = A.y + A.h - y - (P.wordBank ? 12 : 0), rowsOf = (p, s) => { const out = []; let cur = ''; `${p.clue}${more(p)} (${p.w.length})`.split(' ').forEach(t => { if (cur && rawW(g, cur + ' ' + t, s) > half - 12) { out.push(cur); cur = t; } else cur = cur ? cur + ' ' + t : t; }); return out.concat(cur); };
            let s = 3.4; const tall = list => list.reduce((t, p) => t + rowsOf(p, s).length * s * 1.25 + s * 0.45, s * 1.9); while (s > 1.6 && Math.max(tall(across), tall(down)) > room) s -= 0.1;
            [[across, 'Across'], [down, 'Down']].forEach(([list, head], c) => {
              const x = A.x + c * half; let ty = y; g.text(head, x, ty, { size: 3.8, bold: true, c: P.textCol }); ty += s * 1.9;
              list.forEach(p => { g.text(`${p.n}.`, x + 6, ty, { size: s, align: 'right', c: P.textCol }); rowsOf(p, s).forEach(t => { g.text(I18N.mark(t), x + 8, ty, { size: s, c: P.textCol }); ty += s * 1.25; }); ty += s * 0.45; });
            });
          } else [[across, 'Across'], [down, 'Down']].forEach(([list, head], c) => {
            const x = A.x + c * half; g.text(head, x, y, { size: 3.8, bold: true, c: P.textCol });
            list.forEach((p, i) => { const ty = y + (i + 1) * lh; g.text(`${p.n}.`, x + 6, ty, { size: Math.min(3.4, lh * 0.65), align: 'right', c: P.textCol });
              if (p.clue) fitText(g, `${p.clue} (${p.w.length})`, x + 8, ty, half - 12, { size: Math.min(3.4, lh * 0.65), c: P.textCol }); else g.line(x + 8, ty + 0.6, x + half - 6, ty + 0.6, { c: P.ink, w: 0.15 }); });
          });
          if (P.wordBank) { const by = A.y + A.h - 5, ws = cw.placed.map(p => p.shown).sort(langCompare); g.text('Word bank:', A.x, by, { size: 3.2, bold: true, c: P.textCol }); fitText(g, ws.join('   '), A.x + 20, by, A.w - 20, { size: 3.4, c: P.textCol }); }
          return `${cw.placed.length} words in a ${cw.cols} × ${cw.rows} grid.${cw.missed.length ? ` Would not cross the others: ${cw.missed.join(', ')} (try another shuffle seed).` : ''}`;
        }, { pages: keyPages, play: P => PUZPLAY.crossword(P, crossword(P)) });   // V6.1: the same puzzle, played on screen (tpl-puzplay.js)

      /* ---------- 336 Frayer vocabulary cards ---------- */
      const FRAYER_PER = P => +P.frPer;
      defTemplate(336, 'frayer-cards', 'Frayer vocabulary cards', SPELL_CAT,
        'The Frayer model: each word in the middle of a card divided into Definition, Characteristics, Examples and Non-examples (or your own four headings). One, two or four cards a page.',
        SPELL_PARAMS.concat([pText('frHeads', 'The four headings', 'Definition, Characteristics, Examples, Non-examples'), pSel('frPer', 'Cards per page', '2', [['1', '1'], ['2', '2'], ['4', '4']]), pBool('frBlank', 'Leave the middle blank for the student to write the word', false)]),
        (g, P, A, local, { pageIdx }) => {
          const words = wordsFor(P), list = words.length ? words : [''], per = FRAYER_PER(P), mine = list.slice(pageIdx * per, pageIdx * per + per), heads = String(P.frHeads || '').split(/[,;]+/).map(s => s.trim());
          const cols = per === 4 ? 2 : 1, rows = per === 1 ? 1 : 2, cw = A.w / cols, ch = A.h / rows;
          mine.forEach((w, i) => {
            const x = A.x + (i % cols) * cw + 2, y = A.y + Math.floor(i / cols) * ch + 2, ww = cw - 4, hh = ch - 4, mx = x + ww / 2, my = y + hh / 2;
            g.rect(x, y, ww, hh, { c: P.ink2 || '#333333', w: 0.5 }); g.line(mx, y, mx, y + hh, { c: P.ink2 || '#333333', w: 0.35 }); g.line(x, my, x + ww, my, { c: P.ink2 || '#333333', w: 0.35 });
            [[x + 3, y], [x + ww - 3, y], [x + 3, my], [x + ww - 3, my]].forEach(([qx, qy], k) => g.text(heads[k] || '', qx, qy + 6, { size: Math.min(4, hh * 0.04), bold: true, align: k % 2 ? 'right' : 'left', c: P.textCol }));
            const rx = ww * 0.17, ry = hh * 0.09; g.ellipse(mx, my, rx, ry, 0, { c: P.ink2 || '#333333', w: 0.5 }, '#ffffff');
            if (w && !P.frBlank) fitText(g, w, mx, my, rx * 1.7, { size: Math.min(7, ry * 0.8), bold: true, align: 'center', base: 'middle', c: P.textCol });
          });
          return `${words.length} words, ${per} a page.`;
        }, { pages: P => Math.max(1, Math.ceil(Math.max(1, wordsFor(P).length) / FRAYER_PER(P))) });

      /* ---------- 337 word flash cards, double-sided ---------- */
      const WF_GRID = { 8: [2, 4], 12: [3, 4], 20: [4, 5] };
      function wfPairs(P) {
        if (P.wfBack === 'pairs') return String(P.wfText || '').split(/\n+/).map(l => { const m = /^\s*([^:=]+?)\s*[:=]\s*(.*)$/.exec(l); return m ? [m[1].trim(), m[2].trim()] : [l.trim(), '']; }).filter(p => p[0]);
        return wordsFor(P).map(w => [w, P.wfBack === 'defs' ? wordCollDef(P, w) + INDIG.after(P.list === 'mix' ? WORDMIX.list(P, w) : P.list, w) : '']);
      }
      defTemplate(337, 'word-flash-cards', 'Word flash cards (double-sided)', SPELL_CAT,
        'The word on the front and, behind it, its meaning, the word in cursive, or lines to write a sentence. Pages alternate front and back, mirrored so each back lands behind its front: print double-sided or copy 1-sided to 2-sided.',
        withMix({ wfBack: 'defs' }).concat([pSel('wfBack', 'On the back', 'cursive', [['cursive', 'The word in cursive'], ['pairs', 'The meaning typed below (word: meaning)'], ['defs', 'Its meaning (Word Collections lists)'], ['lines', 'Lines to write a sentence'], ['blank', 'Nothing']]),
          Object.assign(pText('wfText', 'Word: meaning (one per line)', 'friend: a person you like and trust\nlaugh: the sound you make when something is funny'), { multi: true, on: P => P.wfBack === 'pairs' }),
          pSel('wfFront', 'Front letters', 'hand', [['hand', 'Classroom printing'], ['type', 'Typeface']]), P_STYLE, C_STYLE, pSel('wfPer', 'Cards per page', '12', [['8', '8 (large)'], ['12', '12'], ['20', '20 (small)']]),
          pSel('wfFlip', 'Double-sided flip', 'long', [['long', 'Flip on the long edge'], ['short', 'Flip on the short edge']])]),
        (g, P, A, local, { pageIdx, W, H }) => {
          const pairs = wfPairs(P); if (!pairs.length) return emptySheet(g, P, A);
          let [cols, rows] = WF_GRID[+P.wfPer]; if (W > H) [cols, rows] = [rows, cols];
          const per = cols * rows, mx = Math.max(A.x, W - A.x - A.w), my = Math.max(A.y, H - A.y - A.h), cw = (W - 2 * mx) / cols, ch = (H - 2 * my) / rows, flipCols = (P.wfFlip === 'long') === (H >= W);
          const sheet = Math.floor(pageIdx / 2), back = pageIdx % 2 === 1, mine = pairs.slice(sheet * per, sheet * per + per), ps = hwStyleOf(P, 'print'), cs = hwStyleOf(P, 'cursive'), segs = [], iw0 = cw - 12;
          const uP = Math.min(ch * 0.55 / 3, ...mine.map(([w]) => iw0 / Math.max(1, hwWord(w, 'print', ps).w))), uC = Math.min(ch * 0.5 / 3, ...mine.map(([w]) => iw0 / Math.max(1, hwWord(w, 'cursive', cs).w + 0.5)));
          mine.forEach(([w, meaning], k) => {
            let c = k % cols, r = Math.floor(k / cols); if (back) { if (flipCols) c = cols - 1 - c; else r = rows - 1 - r; }
            const x = mx + c * cw, y = my + r * ch, iw = cw - 12;
            if (!back) {
              segs.push([x, y, x + cw, y], [x, y + ch, x + cw, y + ch], [x, y, x, y + ch], [x + cw, y, x + cw, y + ch]);
              if (P.wfFront === 'hand') { const ww = hwWord(w, 'print', ps).w, u = uP; hwDrawWord(g, P, w, 'print', ps, x + (cw - ww * u) / 2, y + ch / 2 + u * 0.6, u, 'solid', { col: P.textCol || '#111111', w: Math.max(0.35, u * 0.13) }); }
              else fitText(g, w, x + cw / 2, y + ch / 2, iw, { size: Math.min(ch * 0.3, 14), align: 'center', base: 'middle', bold: true, c: P.textCol });
            } else if (P.wfBack === 'cursive') { const ww = hwWord(w, 'cursive', cs).w + 0.5, u = uC; hwDrawWord(g, P, w, 'cursive', cs, x + (cw - ww * u) / 2, y + ch / 2 + u * 0.5, u, 'solid', { col: P.textCol || '#111111', w: Math.max(0.3, u * 0.1) }); }
            else if ((P.wfBack === 'pairs' || P.wfBack === 'defs') && meaning) {
              const words = meaning.split(/\s+/), lines = []; let cur = '', s = Math.min(ch * 0.12, 4.6);
              const wrap = () => { lines.length = 0; cur = ''; words.forEach(t => { if (rawW(g, cur ? cur + ' ' + t : t, s) > iw && cur) { lines.push(I18N.mark(cur)); cur = t; } else cur = cur ? cur + ' ' + t : t; }); if (cur) lines.push(I18N.mark(cur)); };
              for (wrap(); lines.length * s * 1.3 > ch - 5 && s > 1.8; wrap()) s *= 0.94; // a long meaning is set smaller, to stay on its card
              lines.forEach((l, i) => g.text(l, x + cw / 2, y + ch / 2 + (i - (lines.length - 1) / 2) * s * 1.3, { size: s, align: 'center', base: 'middle', c: P.textCol }));
            } else if (P.wfBack === 'lines') for (let l = 1; l <= 3; l++) g.line(x + 6, y + ch * l / 4 + 2, x + cw - 6, y + ch * l / 4 + 2, { c: P.ink || '#999999', w: 0.2 });
          });
          if (segs.length) g.lines(segs, { c: '#777777', w: 0.4, dash: [0.01, 1.4], cap: 'round' });
          if (back) { const cm = []; for (let c = 0; c <= cols; c++) { const x = mx + c * cw; cm.push([x, my - 5, x, my - 2], [x, H - my + 2, x, H - my + 5]); } for (let r = 0; r <= rows; r++) { const y = my + r * ch; cm.push([mx - 5, y, mx - 2, y], [W - mx + 2, y, W - mx + 5, y]); } g.lines(cm, { c: '#999999', w: 0.2 }); }
          return `${back ? 'Back' : 'Front'} of sheet ${sheet + 1} of ${Math.ceil(pairs.length / per)}: ${pairs.length} cards. ${P.wfFlip === 'short' ? 'Print double-sided, flipping on the short edge.' : 'Print double-sided, flipping on the long edge.'}`;
        }, { pages: P => 2 * Math.max(1, Math.ceil(Math.max(1, wfPairs(P).length) / (WF_GRID[+P.wfPer][0] * WF_GRID[+P.wfPer][1]))) });

      /* ---------- 338 sound boxes (Elkonin) ---------- */
      // letters that spell one sound share a box (French: ou, ch, eau, an …; Spanish: ch, ll, rr, qu, gu)
      const GRAPH_OF = {
        fr: ['eau', 'ain', 'ein', 'oin', 'ien', 'eil', 'aill', 'ill', 'ch', 'gn', 'ph', 'qu', 'gu', 'ou', 'oi', 'au', 'ai', 'ei', 'eu', 'œu', 'on', 'om', 'an', 'am', 'en', 'em', 'in', 'im', 'un', 'er', 'ez', 'et', 'ss', 'll', 'tt', 'pp', 'nn', 'mm', 'rr', 'ff'],
        es: ['ch', 'll', 'rr', 'qu', 'gu'],
      };
      const GRAPH = ['tch', 'dge', 'igh', 'sh', 'ch', 'th', 'wh', 'ck', 'ng', 'ph', 'qu', 'ee', 'ea', 'oo', 'ai', 'ay', 'oa', 'ow', 'ou', 'oi', 'oy', 'ar', 'or', 'er', 'ir', 'ur', 'aw', 'au', 'ew', 'ie', 'ue', 'kn', 'wr', 'gh', 'll', 'ss', 'ff', 'zz', 'tt', 'pp', 'nn', 'mm', 'dd', 'bb', 'gg', 'rr'];
      function sounds(word) {
        if (/[-·]/.test(word)) return word.split(/[-·]+/).filter(Boolean);
        const w = word.toLowerCase(), out = []; let i = 0;
        while (i < w.length) { const gph = (GRAPH_OF[langNow()] || GRAPH).find(gr => w.startsWith(gr, i)); const n = gph ? gph.length : 1; out.push(word.slice(i, i + n)); i += n; }
        // a final silent e joins the vowel before it (cake: c-a_e-k): kept simple, it gets no box of its own
        if (langNow() === 'en' && out.length > 2 && out[out.length - 1].toLowerCase() === 'e' && !/[aeiou]/i.test(out[out.length - 2])) { out.pop(); out[out.length - 1] += 'e'; }
        return out;
      }
      defTemplate(338, 'sound-boxes', 'Sound boxes (Elkonin boxes)', SPELL_CAT,
        'A box for each sound in each word, with a counter dot under each box: push a counter into a box for each sound, then write the letters. Digraphs such as sh, ch, ee and ck share a box; type the word with hyphens (sh-i-p) to set the sounds yourself.',
        SPELL_PARAMS.map(p => p.k === 'words' ? pText('words', 'My own words (hyphens split the sounds: sh-i-p)', 'sh-i-p, c-a-t, f-i-sh, ch-o-p, s-t-o-p, b-e-d, d-u-ck, t-r-ee') : p).concat(TITLE('Sound boxes'), [
          pSel('sbShow', 'Beside each row', 'word', [['word', 'The word'], ['picture', 'A box to draw a picture'], ['none', 'Nothing']]), pBool('sbDots', 'Counter dot under each box', true), pBool('sbLetters', 'Letters in the boxes (answer key style)', false), pLen('sbBox', 'Box size', 16, 8, 30, 1)]),
        (g, P, A0) => {
          const words = wordsFor(P); if (!words.length) return emptySheet(g, P, A0);
          const A = top(g, P, A0), b = P.sbBox, rh = b * (P.sbDots ? 1.75 : 1.35), rows = Math.max(1, Math.floor(A.h / rh)), list = words.slice(0, rows);
          list.forEach((w, i) => {
            const y = A.y + i * rh, ss = sounds(w), plain = w.replace(/[-·]/g, ''), lw = P.sbShow === 'none' ? 0 : P.sbShow === 'picture' ? b * 1.4 : Math.min(45, A.w * 0.25);
            if (P.sbShow === 'word') fitText(g, plain, A.x, y + b * 0.62, lw - 4, { size: Math.min(6, b * 0.38), c: P.textCol });
            else if (P.sbShow === 'picture') g.rect(A.x, y, b * 1.2, b, { c: P.ink || '#999999', w: 0.25, dash: [1.5, 1] });
            const bw = Math.min(b, (A.w - lw) / Math.max(1, ss.length));
            ss.forEach((s, k) => {
              const x = A.x + lw + k * bw; g.rect(x, y, bw, b, { c: P.ink2 || '#333333', w: 0.45 });
              if (P.sbLetters) fitText(g, s, x + bw / 2, y + b / 2, bw - 2, { size: b * 0.42, align: 'center', base: 'middle', c: '#c0392b' });
              if (P.sbDots) g.circle(x + bw / 2, y + b + b * 0.32, b * 0.12, { c: P.ink2 || '#333333', w: 0.3 });
            });
          });
          return `${list.length} words${words.length > list.length ? ` (${words.length - list.length} more did not fit)` : ''}.`;
        });

      /* ---------- 339 spelling choice board ---------- */
      const CHOICES = 'Rainbow words: write each word in three colours\nABC order: put the words in order\nWord shapes: draw a box around each letter\nSentences: use five words in sentences\nVowels and consonants: circle the vowels\nSyllables: clap and write the syllables\nStory: write a short story using six words\nPyramid: build each word one letter at a time\nTeach it: spell your words to someone at home';
      defTemplate(339, 'spelling-choice-board', 'Spelling choice board (tic-tac-toe)', SPELL_CAT,
        'Nine practice activities in a 3 × 3 board: students choose three in a row, tick them off and colour them in. The words can be printed under the board.',
        SPELL_PARAMS.concat(TITLE('Spelling choice board'), [Object.assign(pText('choices', 'Activities (one per line, title: what to do)', CHOICES), { multi: true }), pText('rule', 'Instructions', 'Choose three activities in a row, across, down or corner to corner. Colour each square when you finish it.'), pBool('showWords', 'Print the words under the board', true)]),
        (g, P, A0) => {
          const A = top(g, P, A0), acts = String(P.choices || '').split(/\n+/).map(s => s.trim()).filter(Boolean).slice(0, 9), words = P.showWords ? wordsFor(P) : [];
          fitText(g, P.rule || '', A.x + A.w / 2, A.y + 3, A.w, { size: 3.4, align: 'center', italic: true, c: P.textCol });
          const wh = words.length ? 16 : 0, side = Math.min(A.w, A.h - 8 - wh), cs = side / 3, gx = A.x + (A.w - side) / 2, gy = A.y + 7;
          for (let i = 0; i < 9; i++) {
            const x = gx + (i % 3) * cs, y = gy + Math.floor(i / 3) * cs, [t, d] = (acts[i] || '').split(/:\s*/);
            g.rect(x, y, cs, cs, { c: P.ink2 || '#333333', w: 0.6 }); g.rect(x + cs - 8, y + 3, 5, 5, { c: P.ink || '#999999', w: 0.3 });
            if (t) fitText(g, t, x + cs / 2, y + cs * 0.3, cs - 14, { size: Math.min(5, cs * 0.09), bold: true, align: 'center', c: P.textCol });
            if (d) { const ws = d.split(/\s+/), lines = []; let cur = '', s = Math.min(3.8, cs * 0.065); ws.forEach(t2 => { if (rawW(g, cur ? cur + ' ' + t2 : t2, s) > cs - 8 && cur) { lines.push(I18N.mark(cur)); cur = t2; } else cur = cur ? cur + ' ' + t2 : t2; }); if (cur) lines.push(I18N.mark(cur));
              lines.forEach((l, k) => g.text(l, x + cs / 2, y + cs * 0.5 + k * s * 1.35, { size: s, align: 'center', c: P.textCol })); }
          }
          if (words.length) { const y = gy + side + 6; g.text('My words:', A.x, y, { size: 3.4, bold: true, c: P.textCol }); fitText(g, I18N.mark(words.join(',  ')), A.x + 18, y, A.w - 18, { size: 3.8, c: P.textCol }); }
          return `${acts.length} activities.`;
        });
    })();
