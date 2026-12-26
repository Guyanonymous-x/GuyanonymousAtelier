    /**
     * ============================================================================
     * BRAILLE (164-172): Unified English Braille (UEB) cells (French and Spanish: tpl-braille-lang.js), a built-in translator
     * (grade 1 in full; grade 2 with the common contractions taught on these sheets)
     * and worksheets read by eye, for sighted learners, teachers and parents.
     * ============================================================================
     */
    // UEB punctuation and signs (two cells where UEB uses two)
    const BR_PUNCT = {
      ',': ['2'], ';': ['23'], ':': ['25'], '.': ['256'], '!': ['235'], '?': ['236'], "'": ['3'], '-': ['36'],
      '(': ['5', '126'], ')': ['5', '345'], '/': ['456', '34'], '@': ['4', '1'], '&': ['4', '12346'], '$': ['4', '234'],
      '%': ['46', '356'], '#': ['456', '1456'], '+': ['5', '235'], '=': ['5', '2356'], '*': ['5', '35'],
    };
    const BR_PUNCT_NAMES = { ',': 'comma', ';': 'semicolon', ':': 'colon', '.': 'full stop / period', '!': 'exclamation mark', '?': 'question mark', "'": 'apostrophe', '-': 'hyphen', '(': 'opening bracket', ')': 'closing bracket', '/': 'slash', '@': 'at sign', '&': 'ampersand', '$': 'dollar sign', '%': 'percent', '#': 'number sign (hash)', '+': 'plus', '=': 'equals', '*': 'asterisk', '“': 'opening quotation mark', '”': 'closing quotation mark' };
    // Grade 2 (contracted) signs used by the translator and taught on the contractions chart
    const BR_C = {
      // whole words: alphabetic wordsigns
      but: 'b', can: 'c', do: 'd', every: 'e', from: 'f', go: 'g', have: 'h', just: 'j', knowledge: 'k', like: 'l', more: 'm', not: 'n',
      people: 'p', quite: 'q', rather: 'r', so: 's', that: 't', us: 'u', very: 'v', will: 'w', it: 'x', you: 'y', as: 'z',
    };
    const BR_STRONG = { and: '12346', for: '123456', of: '12356', the: '2346', with: '23456' };
    const BR_WORDSIGN = { child: '16', shall: '146', this: '1456', which: '156', out: '1256', still: '34', be: '23', enough: '26', were: '2356', his: '236', in: '35', was: '356' };
    const BR_GROUP = [['with', '23456'], ['and', '12346'], ['for', '123456'], ['the', '2346'], ['ing', '346', 'notFirst'], ['of', '12356'], ['ch', '16'], ['gh', '126'], ['sh', '146'], ['th', '1456'], ['wh', '156'], ['ed', '1246'], ['er', '12456'], ['ou', '1256'], ['ow', '246'], ['st', '34'], ['ar', '345'], ['en', '26'], ['in', '35'], ['ea', '2', 'mid'], ['bb', '23', 'mid'], ['cc', '25', 'mid'], ['ff', '235', 'mid'], ['gg', '2356', 'mid']];
    const BR_CONTR_GROUPS = [
      ['Strong contractions (whole words and inside words)', [['and', '12346', 'sand'], ['for', '123456', 'forest'], ['of', '12356', 'often'], ['the', '2346', 'there'], ['with', '23456', 'within']]],
      ['Strong groupsigns (inside words)', [['ch', '16', 'chin'], ['gh', '126', 'night'], ['sh', '146', 'ship'], ['th', '1456', 'thin'], ['wh', '156', 'when'], ['ed', '1246', 'played'], ['er', '12456', 'her'], ['ou', '1256', 'out'], ['ow', '246', 'cow'], ['st', '34', 'stop'], ['ing', '346', 'sing'], ['ar', '345', 'car']]],
      ['Alphabetic wordsigns (a letter alone stands for a word)', Object.keys(BR_C).map(w => [w, brDotsText(BR_LET[BR_C[w]]).replace(/-/g, ''), w])],
      ['Strong wordsigns (alone stand for a word)', [['child', '16', 'child'], ['shall', '146', 'shall'], ['this', '1456', 'this'], ['which', '156', 'which'], ['out', '1256', 'out'], ['still', '34', 'still']]],
      ['Lower signs', [['en', '26', 'tent'], ['in', '35', 'pin'], ['ea', '2', 'bead'], ['bb', '23', 'rabbit'], ['cc', '25', 'soccer'], ['ff', '235', 'muffin'], ['gg', '2356', 'egg'], ['be', '23', 'be'], ['enough', '26', 'enough'], ['were', '2356', 'were'], ['his', '236', 'his'], ['was', '356', 'was']]],
    ];
    // Letters with accents: a sign for the accent stands before its letter (Rules of Unified English Braille, 2024, 4.2), and oe or ae printed as one
    // letter have a sign between their parts (4.3). These are the signs for words in English text: French and Spanish braille have letters of their own (tpl-braille-lang.js)
    const BR_ACCENT = { '\u0300': ['45', '16'], '\u0301': ['45', '34'], '\u0302': ['45', '146'], '\u0303': ['45', '12456'], '\u0304': ['4', '36'], '\u0306': ['4', '346'], '\u0308': ['45', '25'], '\u030a': ['45', '1246'], '\u030c': ['45', '346'], '\u0327': ['45', '12346'] };
    const BR_THROUGH = { ø: ['o', ['4', '16']], ł: ['l', ['4', '16']], đ: ['d', ['4', '25']], ħ: ['h', ['4', '25']] }, BR_JOINED = { æ: 'ae', œ: 'oe' }, BR_JOIN = ['45', '235'];
    // { low, up, signs } of a letter with one accent, { low, up, joined } of two letters in one, or null
    function brAccented(ch) {
      const small = ch.toLowerCase(), up = ch !== small; if (BR_JOINED[small]) return { low: BR_JOINED[small], up, joined: true }; if (BR_THROUGH[small]) return { low: BR_THROUGH[small][0], up, signs: BR_THROUGH[small][1] };
      const [low, mark, more] = small.normalize('NFD'); return /^[a-z]$/.test(low || '') && BR_ACCENT[mark] && !more ? { low, up, signs: BR_ACCENT[mark] } : null;
    }
    // Can the braille of the sheets write this sign?
    const brKnown = (sign, how) => (how && how !== 'en' ? BR_LANGS.knows(sign, how) : /[\sA-Za-z0-9"“”]/.test(sign) || !!BR_PUNCT[sign] || !!brAccented(sign));
    // Translates one word core (letters, digits, apostrophes) to cells
    function brCore(core, grade2) {
      const out = [], letters = [...core].filter(ch => /[A-Za-z]/.test(ch) || brAccented(ch)).join(''), allCaps = letters.length > 1 && letters === letters.toUpperCase();
      const lc = core.toLowerCase();
      if (allCaps) out.push(BR.cap, BR.cap);
      // whole-word signs (grade 2)
      if (grade2 && /^[a-z]+$/.test(lc) && (letters === lc || allCaps || (letters[0] === letters[0].toUpperCase() && letters.slice(1) === letters.slice(1).toLowerCase()))) {
        const cap = !allCaps && letters[0] !== lc[0] ? [BR.cap] : [];
        if (BR_C[lc]) return out.concat(cap, [BR_LET[BR_C[lc]]]);
        if (BR_STRONG[lc]) return out.concat(cap, [brMask(BR_STRONG[lc])]);
        if (BR_WORDSIGN[lc]) return out.concat(cap, [brMask(BR_WORDSIGN[lc])]);
        // a single letter that is also a wordsign needs the grade 1 indicator
        if (lc.length === 1 && !'aio'.includes(lc)) return out.concat(cap, [BR.g1, BR_LET[lc]]);
      }
      let inNum = false;
      for (let i = 0; i < core.length;) {
        const ch = core[i], low = ch.toLowerCase();
        if (/[0-9]/.test(ch)) {
          if (!inNum) out.push(BR.num); inNum = true;
          out.push(BR_LET['jabcdefghi'[+ch]]); i++; continue;
        }
        if (inNum && (ch === '.' || ch === ',') && /[0-9]/.test(core[i + 1] || '')) { out.push(ch === '.' ? brMask('256') : brMask('2')); i++; continue; }
        const wasNum = inNum; inNum = false;
        if (/[A-Za-z]/.test(ch)) {
          if (wasNum && 'abcdefghij'.includes(low)) out.push(BR.g1); // a letter a-j straight after a number
          if (!allCaps && ch !== low) out.push(BR.cap);
          if (grade2) {
            const g = BR_GROUP.find(([s, , rule]) => lc.startsWith(s, i) && (rule !== 'mid' || (i > 0 && i + s.length < lc.length)) && (rule !== 'notFirst' || i > 0)
              && (allCaps || core.slice(i + 1, i + s.length) === lc.slice(i + 1, i + s.length)));
            if (g) { out.push(brMask(g[1])); i += g[0].length; continue; }
          }
          out.push(BR_LET[low]); i++; continue;
        }
        const own = brAccented(ch), cap = own && own.up && !allCaps ? [BR.cap] : [];
        if (own && own.joined) out.push(...cap, BR_LET[own.low[0]], ...cap, ...BR_JOIN.map(brMask), BR_LET[own.low[1]]);
        else if (own) out.push(...cap, ...own.signs.map(brMask), BR_LET[own.low]);
        else if (BR_PUNCT[ch]) BR_PUNCT[ch].forEach(s => out.push(brMask(s)));
        i++;
      }
      return out;
    }
    // Text to words of cells: [{ print, cells }], with '\n' kept as a line break marker. how: brHow(P), English when it is left out
    function brTranslate(text, grade2, how) {
      const words = [];
      String(text).normalize('NFC').replace(/\r/g, '').split('\n').forEach((line, li) => {
        if (li) words.push({ print: '\n', cells: [], br: true });
        if (how && how !== 'en') { words.push(...BR_LANGS.words(line, how)); return; }
        line.split(/\s+/).filter(Boolean).forEach(w => {
          const m = w.match(/^([^A-Za-z0-9À-ÖØ-öø-ɏ]*)(.*?)([^A-Za-z0-9À-ÖØ-öø-ɏ]*)$/), cells = [];
          const pun = (s, open) => s.split('').forEach(c => {
            if (c === '"' || c === '“' || c === '”') cells.push(brMask(open || c === '“' ? '236' : '356'));
            else if (BR_PUNCT[c]) BR_PUNCT[c].forEach(x => cells.push(brMask(x)));
          });
          pun(m[1], true); cells.push(...brCore(m[2], grade2)); pun(m[3], false);
          words.push({ print: w, cells });
        });
      });
      return words;
    }
    // Draws one cell; (x, y) is the centre of dot 1. o: { p, r, ink, empty, emptyCol, nums, numCol, open }
    function brCell(g, x, y, mask, o) {
      for (let d = 0; d < 6; d++) {
        const cx = x + (d >= 3 ? o.p : 0), cy = y + (d % 3) * o.p, on = mask & (1 << d);
        if (on && !o.open) g.circle(cx, cy, o.r, null, o.ink);
        else if (o.empty || o.open) g.circle(cx, cy, o.open ? o.r : o.r * 0.45, { c: o.emptyCol || '#9a9a9a', w: Math.max(0.12, o.r * 0.12) }, null);
        if (o.nums) g.text(String(d + 1), cx + (d >= 3 ? 1 : -1) * o.r * 1.9, cy, { size: o.r * 1.5, align: 'center', base: 'middle', c: o.numCol || '#888888' });
      }
    }
    // A run of cells from (x, y) = top-left corner of the first cell's box; returns the width used
    function brCells(g, x, y, cells, s, o) {
      const q = brDims(s);
      cells.forEach((m, i) => brCell(g, x + i * q.cell + q.p * 0.5 + q.r, y + q.r + q.p * 0.2, m, Object.assign({ p: q.p, r: q.r }, o)));
      return cells.length * q.cell;
    }
    const brDims = s => ({ p: BR_REAL.p * s, cell: BR_REAL.cell * s, line: BR_REAL.line * s, r: BR_REAL.r * s, h: (BR_REAL.p * 2 + BR_REAL.r * 2 + BR_REAL.p * 0.4) * s });
    const brCol = P => ({ ink: P.mono ? '#000000' : P.brInk, emptyCol: P.mono ? '#808080' : P.brEmptyCol, ans: P.mono ? '#000000' : P.ansCol });
    const BR_LOOK = [
      ...BR_CODE, BR_GRADE,
      pNum('brScale', 'Braille size (1 = real size)', 2, 1, 6, 0.1, '×'),
      pBool('brEmpty', 'Show the empty dot positions', true),
      pBool('mono', 'Black and white (for monochrome printers)', false),
      pCol('brInk', 'Dot colour', '#000000'), pCol('brEmptyCol', 'Empty-dot colour', '#9a9a9a'), pCol('ansCol', 'Answer-key colour', '#c0392b'),
      pBool('nameLine', 'Name and date line', true), pText('heading', 'Heading (blank = the sheet\'s own)', ''),
    ];
    const BR_SRC = [
      pSel('brSrc', 'Practise with', 'list', [['list', 'A word list (below)'], ['text', 'My own text (below)'], ['aj', 'Letters a to j'], ['kt', 'Letters k to t'], ['uz', 'Letters u to z'], ['az', 'Letters a to z'], ['ac', 'Letters with accents']]),
      pText('brText', 'My own text (new line = new row)', 'The cat sat on the mat.\nI can see a big red bus.'),
    ].concat(BR_WORDS);
    function brItems(P) {
      const g2 = brTwo(P), how = brHow(P);
      if (P.brSrc === 'text') return brKeep(P, brTranslate(brFirst(P, 'brText', BR_SRC[1].def), g2, how));
      const set = { aj: 'abcdefghij', kt: 'klmnopqrst', uz: 'uvwxyz', az: brAbc(P), ac: brAcc(P) }[P.brSrc];
      if (set) return [...set].map(c => ({ print: c, cells: brLetter(P, c) }));
      return brKeep(P, brTranslate(brWordsFor(P).join(' '), g2, how));
    }
    // Usable area (same in draw and page count)
    const brAreaW = P => pageDims(P)[0] - P.ml - P.mr;
    const brAreaH = P => hwAreaH(P) - 9;
    function brTop(g, P, A0, title, key) {
      const A = hwNameLine(g, P, A0), c = brCol(P), head = P.heading || (brLangOf(P) !== langNow() && P.brCode ? TX(title) + ' (' + TX({ en: 'English braille', fr: 'French braille', es: 'Spanish braille' }[brLangOf(P)]) + ')' : title);
      g.text(key ? `ANSWER KEY: ${head}` : head, A.x, A.y + 5, { size: 4.6, bold: true, c: key ? c.ans : P.textCol });
      return { x: A.x, y: A.y + 9, w: A.w, h: A.h - 9 };
    }
    // Flows items into rows of fixed height; returns pages of [{ it, x, y, w }]
    function brFlow(items, W, H, rowH, widthOf, gap) {
      const pages = [[]]; let x = 0, y = 0;
      items.forEach(it => {
        if (it.br) { if (x > 0) { x = 0; y += rowH; } return; }
        const w = Math.min(W, widthOf(it));
        if (x > 0 && x + w > W) { x = 0; y += rowH; }
        if (y + rowH > H + 0.01 && (x > 0 || y > 0)) { pages.push([]); x = 0; y = 0; }
        pages[pages.length - 1].push({ it, x, y, w }); x += w + gap;
      });
      return pages;
    }
    const brKeyPages = (P, n) => n * (P.answers ? 2 : 1);
    const BR_INFO = P => brLangOf(P) === 'fr' ? 'French braille, every letter spelled out (Code braille français uniformisé, Quebec, 2008)' : brLangOf(P) === 'es' ? 'Spanish braille, every letter spelled out (ONCE, documento técnico B 2, 2026)' : P.grade === 'g2' ? 'UEB grade 2 (built-in: the common contractions shown on the contractions chart; check long texts with translation software)' : 'UEB grade 1 (uncontracted)';

    // ---------- 164: the braille cell ----------
    defTemplate(164, 'braille-cell', 'Braille cell: dots numbered 1 to 6', 'Braille',
      'A big six-dot braille cell with the dots numbered 1 to 6 (1-2-3 down the left, 4-5-6 down the right), an example letter, the same cells at real size, and rows of "colour in these dots" practice.',
      [pText('cellEx', 'Example letter', 'g'), pInt('drillRows', 'Practice rows', 5, 0, 12), pInt('dseed', 'Practice set number', 1, 1, 9999)].concat(BR_LOOK.filter(p => p.k !== 'grade' && p.k !== 'brDigits' && p.k !== 'brScale')),
      (g, P, A0) => {
        const A = brTop(g, P, A0, 'The braille cell'), c = brCol(P), big = 6;
        const q = brDims(big), x0 = A.x + 14, y0 = A.y + 12;
        for (let d = 0; d < 6; d++) {
          const cx = x0 + (d >= 3 ? q.p : 0), cy = y0 + (d % 3) * q.p;
          g.circle(cx, cy, q.r, { c: c.ink, w: 0.5 }, null);
          g.text(String(d + 1), cx, cy + 0.3, { size: q.r * 1.3, align: 'center', base: 'middle', bold: true, c: c.ink });
        }
        const tx = x0 + q.p + q.r + 10;
        g.text('Left column, top to bottom: dots 1, 2, 3', tx, y0 + 2, { size: 3.6, c: P.textCol });
        g.text('Right column, top to bottom: dots 4, 5, 6', tx, y0 + 8, { size: 3.6, c: P.textCol });
        const ex = String(P.cellEx || 'g').trim().toLowerCase()[0] || 'g', one = brLetter(P, ex), em = one.length === 1 ? one[0] : 0;
        g.text(`Example: the letter ${ex} is dots ${brDotsText(em)}`, tx, y0 + 18, { size: 3.6, bold: true, c: P.textCol });
        brCell(g, tx + 6, y0 + 25, em, { p: 2.5 * 3, r: 0.72 * 3, ink: c.ink, empty: true, emptyCol: c.emptyCol });
        g.text('Real size:', tx + 30, y0 + 30, { size: 3.2, c: P.textCol });
        brCells(g, tx + 50, y0 + 27, [em], 1, { ink: c.ink, empty: P.brEmpty, emptyCol: c.emptyCol });
        let y = y0 + 2 * q.p + q.r + 12;
        g.text('a to j at real size (letters below):', A.x, y, { size: 3.4, bold: true, c: P.textCol }); y += 4;
        'abcdefghij'.split('').forEach((l, i) => { brCells(g, A.x + i * 12, y, [BR_LET[l]], 1, { ink: c.ink }); g.text(l, A.x + i * 12 + 2, y + 11, { size: 3.2, align: 'center', c: P.textCol }); });
        y += 18;
        if (P.drillRows) {
          g.text('Colour in the dots for each letter:', A.x, y, { size: 3.4, bold: true, c: P.textCol }); y += 6;
          const abc = brLangOf(P) === 'en' ? brAbc(P) : [...new Set(brAbc(P) + brAcc(P))].join(''), rng = makeRng(P.dseed || 1), per = 4, cw = A.w / per, s = 2.2, dq = brDims(s);
          for (let r = 0; r < P.drillRows && y + dq.h + 6 < A.y + A.h; r++) {
            for (let k = 0; k < per; k++) {
              const l = abc[Math.floor(rng() * abc.length)], m = brLetter(P, l)[0], x = A.x + k * cw;
              g.text(`${l}: dots ${brDotsText(m)}`, x, y + 3, { size: 3, c: P.textCol });
              brCells(g, x + 2, y + 6, [m], s, { open: true, emptyCol: c.ink });
            }
            y += dq.h + 12;
          }
        }
        return 'Dot numbering and spacing follow the standard cell: 2.5 mm between dots, 6.2 mm from cell to cell at real size.';
      });

    // ---------- 165: alphabet chart ----------
    const brPair = (code, text) => text.split(' ').flatMap((sign, i) => (i ? [0] : []).concat(code.punct[sign])); // two signs that belong together, with a space between them
    function brChartItems(P) {
      const L = [], dots = cells => cells.map(m => (m ? brDotsText(m) : '')).filter(Boolean).join(', '), add = (sign, cells) => L.push([sign, cells, dots(cells)]), code = BR_LANGS[brLangOf(P)];
      if (P.chartSet === 'accents') { [...brAcc(P)].forEach(l => add(l, brLetter(P, l))); return L; }
      if (code) { // French and Spanish
        if (P.chartSet === 'letters' || P.chartSet === 'all') [...brAbc(P), ...brAcc(P)].forEach(l => add(l, brLetter(P, l)));
        if (P.chartSet === 'capitals') [...brAbc(P), ...brAcc(P)].forEach(l => add(l.toUpperCase(), [...code.cap, ...brLetter(P, l)]));
        if (P.chartSet === 'numbers' || P.chartSet === 'all') { add('number sign', brNumSign(P)); '1234567890'.split('').forEach(n => add(n, brNumber(P, n))); }
        if (P.chartSet === 'punct' || P.chartSet === 'all') { code.chart.forEach(k => add(k, brPair(code, k))); add('capital', code.cap); }
        return L;
      }
      if (P.chartSet === 'letters' || P.chartSet === 'all') 'abcdefghijklmnopqrstuvwxyz'.split('').forEach(l => L.push([l, [BR_LET[l]], brDotsText(BR_LET[l])]));
      if (P.chartSet === 'capitals') 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(l => L.push([l, [BR.cap, BR_LET[l.toLowerCase()]], '6, ' + brDotsText(BR_LET[l.toLowerCase()])]));
      if (P.chartSet === 'numbers' || P.chartSet === 'all') { L.push(['number sign', [BR.num], '3-4-5-6']); '1234567890'.split('').forEach(n => L.push([n, [BR.num, BR_LET['jabcdefghi'[+n]]], '3456, ' + brDotsText(BR_LET['jabcdefghi'[+n]])])); }
      if (P.chartSet === 'punct' || P.chartSet === 'all') { Object.keys(BR_PUNCT).forEach(k => L.push([k, BR_PUNCT[k].map(brMask), BR_PUNCT[k].map(s => s.split('').join('-')).join(', ')])); L.push(['“', [brMask('236')], '2-3-6']); L.push(['”', [brMask('356')], '3-5-6']); L.push(['capital', [BR.cap], '6']); }
      return L;
    }
    const brChartBox = P => { const q = brDims(P.brScale); return { h: 9 + q.h + (P.dotNums ? 5 : 1) + 3 }; };
    defTemplate(165, 'braille-alphabet', 'Braille alphabet chart (print beside dots)', 'Braille',
      'Each print letter, number or sign with its braille cell drawn as shaded dots, and its dot numbers. Letters, capitals, numbers, punctuation, or all on one chart.',
      [pSel('chartSet', 'Show', 'letters', [['letters', 'Letters a to z'], ['accents', 'Letters with accents'], ['capitals', 'Capitals (capital sign + letter)'], ['numbers', 'Numbers with their sign'], ['punct', 'Punctuation and signs'], ['all', 'Everything']]),
        pInt('chartCols', 'Boxes across', 6, 2, 10), pBool('dotNums', 'Write the dot numbers', true)].concat(BR_LOOK.filter(p => p.k !== 'grade')),
      (g, P, A0, lp, { pageIdx }) => {
        const A = brTop(g, P, A0, 'Braille alphabet'), c = brCol(P), L = brChartItems(P), cw = A.w / P.chartCols, bh = brChartBox(P).h, per = P.chartCols * Math.max(1, Math.floor(A.h / bh));
        L.slice(pageIdx * per, (pageIdx + 1) * per).forEach((it, i) => {
          const x = A.x + (i % P.chartCols) * cw, y = A.y + Math.floor(i / P.chartCols) * bh;
          g.rect(x, y, cw - 1.5, bh - 1.5, { c: '#bbbbbb', w: 0.2 });
          g.text(it[0], x + 2, y + 6, { size: it[0].length > 2 ? 3 : 6, bold: true, c: P.textCol });
          const q = brDims(P.brScale), wC = it[1].length * q.cell;
          brCells(g, x + Math.max(2, (cw - 1.5 - wC) / 2), y + 9, it[1], Math.min(P.brScale, (cw - 5) / (it[1].length * BR_REAL.cell)), { ink: c.ink, empty: P.brEmpty, emptyCol: c.emptyCol });
          if (P.dotNums) g.text(it[2], x + (cw - 1.5) / 2, y + bh - 3.5, { size: 2.6, align: 'center', c: '#777777' });
        });
        return `${L.length} signs.`;
      }, { pages: P => { const bh = brChartBox(P).h; return Math.max(1, Math.ceil(brChartItems(P).length / (P.chartCols * Math.max(1, Math.floor(brAreaH(P) / bh))))); } });

    // ---------- 166-168: reading, filling in, translating ----------
    // mode: 'read' braille shown, write the print; 'fill' print shown, colour the empty cells; 'both' alternate
    function brWorkPages(P, mode) {
      const items = brItems(P), q = brDims(P.brScale), rowH = q.h + 14;
      const W = brAreaW(P), H = brAreaH(P) - (mode === 'both' ? 6 : 0);
      return brFlow(items, W, H, rowH, it => Math.max(it.cells.length * q.cell, mode === 'read' ? 14 : g0TextW(it.print)) + 2, 6);
    }
    const g0TextW = s => pdfTextWidth(String(s)) * 4 / 1000 + 2;
    function brWorkDraw(g, P, A0, pageIdx, mode, title) {
      const pages = brWorkPages(P, mode), n = pages.length, key = pageIdx >= n, pg = pages[key ? pageIdx - n : pageIdx] || [];
      const A = brTop(g, P, A0, title, key), c = brCol(P), q = brDims(P.brScale);
      let yOff = 0;
      if (mode === 'both') { g.text('Odd boxes: read the braille, write the print.  Even boxes: colour in the braille for the print word.', A.x, A.y + 1, { size: 2.8, italic: true, c: '#777777' }); yOff = 6; }
      pg.forEach(({ it, x, y, w }, i) => {
        const X = A.x + x, Y = A.y + y + yOff, m = mode === 'both' ? (i % 2 ? 'fill' : 'read') : mode;
        if (m === 'read') {
          brCells(g, X, Y, it.cells, P.brScale, { ink: c.ink, empty: P.brEmpty, emptyCol: c.emptyCol });
          g.hline(X, X + w - 2, Y + q.h + 9, { c: '#888888', w: 0.25 });
          if (key) g.text(it.print, X + 1, Y + q.h + 8, { size: 4, bold: true, c: c.ans });
        } else {
          g.text(it.print, X, Y + 4, { size: 4, bold: true, c: P.textCol });
          brCells(g, X, Y + 6, it.cells, P.brScale, key ? { ink: c.ans, empty: true, emptyCol: c.emptyCol } : { open: true, emptyCol: c.emptyCol });
        }
      });
      return `${BR_INFO(P)}. ${pg.length} items on this page${key ? ' (answer key)' : P.answers ? `; the answer key follows on page ${n + 1}` : ''}.` + brLacks(P, brItems(P));
    }
    const BR_WORK_EXTRA = [pBool('answers', 'Add answer-key pages', true)];
    defTemplate(166, 'braille-read', 'Shaded-dot braille reading sheet', 'Braille',
      'Words or sentences in braille drawn as filled (raised) and empty dots, with a line under each to write the print. A matching answer key follows.',
      BR_SRC.concat(BR_WORK_EXTRA, BR_LOOK),
      (g, P, A0, lp, { pageIdx }) => brWorkDraw(g, P, A0, pageIdx, 'read', 'Read the braille, write the word'),
      { pages: P => brKeyPages(P, brWorkPages(P, 'read').length) });
    defTemplate(167, 'braille-fill', 'Fill in the dots (colour the cells to spell words)', 'Braille',
      'Each print word with a row of empty six-dot cells underneath: colour in the right dots to spell it in braille. The answer key shows the filled cells.',
      BR_SRC.concat(BR_WORK_EXTRA, BR_LOOK),
      (g, P, A0, lp, { pageIdx }) => brWorkDraw(g, P, A0, pageIdx, 'fill', 'Colour in the dots to spell each word'),
      { pages: P => brKeyPages(P, brWorkPages(P, 'fill').length) });
    defTemplate(168, 'braille-translate', 'Translate both ways (braille to print, print to braille)', 'Braille',
      'Alternating boxes: read a braille word and write it in print, then spell a print word in braille by colouring in the dots. Answer key included.',
      BR_SRC.concat(BR_WORK_EXTRA, BR_LOOK),
      (g, P, A0, lp, { pageIdx }) => brWorkDraw(g, P, A0, pageIdx, 'both', 'Translate both ways'),
      { pages: P => brKeyPages(P, brWorkPages(P, 'both').length) });

    // ---------- 169: mirror writing for slate and stylus ----------
    function brMirrorPages(P) {
      const items = brItems(P), q = brDims(P.brScale);
      return brFlow(items.filter(i => !i.br), brAreaW(P), brAreaH(P) - 14, q.h + 12, () => brAreaW(P), 0);
    }
    defTemplate(169, 'braille-mirror', 'Slate mirror-writing sheet (reading side and writing side)', 'Braille',
      'On a slate the dots are punched from the back, so each word is written right to left with every cell mirrored (dots 1-2-3 on the right). Each row shows the word in print, as it reads, and as it is written on the slate, with empty cells to practise.',
      BR_SRC.concat([pBool('mirrorNums', 'Number the dots in the writing cells', false), pInt('practice', 'Empty practice cells after each word', 0, 0, 20)], BR_LOOK),
      (g, P, A0, lp, { pageIdx }) => {
        const A = brTop(g, P, A0, 'Slate writing: mirror image, right to left'), c = brCol(P), q = brDims(P.brScale), pages = brMirrorPages(P), pg = pages[pageIdx] || [];
        const col = [A.x, A.x + A.w * 0.18, A.x + A.w * 0.55];
        ['Print', 'Reading side (as it is felt)', 'Writing side (slate): right to left, mirrored'].forEach((h, i) => g.text(h, col[i], A.y + 3, { size: 3, bold: true, c: P.textCol }));
        g.hline(A.x, A.x + A.w, A.y + 5, { c: '#999999', w: 0.25 });
        pg.forEach(({ it, y }) => {
          const Y = A.y + 9 + y;
          g.text(it.print, col[0], Y + q.h * 0.6, { size: 4.2, bold: true, c: P.textCol });
          brCells(g, col[1], Y, it.cells, P.brScale, { ink: c.ink, empty: P.brEmpty, emptyCol: c.emptyCol });
          const mir = it.cells.slice().reverse().map(brMirror), right = A.x + A.w;
          const wM = brCells(g, right - mir.length * q.cell, Y, mir, P.brScale, { ink: c.ink, empty: true, emptyCol: c.emptyCol, nums: P.mirrorNums, numCol: '#aaaaaa' });
          g.text('← start here', right, Y + q.h + 4, { size: 2.6, align: 'right', italic: true, c: '#777777' });
          if (P.practice) brCells(g, right - wM - (P.practice + 1) * q.cell, Y, new Array(Math.min(P.practice, Math.max(0, Math.floor((right - wM - col[2]) / q.cell) - 1))).fill(0), P.brScale, { open: true, emptyCol: c.emptyCol });
        });
        return 'On the slate, the dots numbered 1-2-3 are in the right column of each cell, and words go from right to left. Turn the page over to read them.';
      }, { pages: P => brMirrorPages(P).length });

    // ---------- 170: contractions chart ----------
    function brContrRows(P) {
      const rows = [];
      BR_CONTR_GROUPS.forEach(([title, list], gi) => {
        if (P.contrGroup !== 'all' && +P.contrGroup !== gi) return;
        rows.push({ head: title });
        list.forEach(e => rows.push({ e }));
      });
      return rows;
    }
    defTemplate(170, 'braille-contractions', 'Braille contractions chart (grade 2) with examples', 'Braille',
      'The common UEB grade 2 contractions in small groups: the sign, what it stands for, and an example word in print and in braille.',
      [pSel('contrGroup', 'Group', 'all', [['all', 'All groups']].concat(BR_CONTR_GROUPS.map((gr, i) => [String(i), gr[0]])))].concat(BR_LOOK.filter(p => !['grade', 'brCode', 'brDigits'].includes(p.k))),
      (g, P, A0, lp, { pageIdx }) => {
        const A = brTop(g, P, A0, 'Braille contractions (UEB grade 2)'), c = brCol(P), s = Math.min(P.brScale, 2), q = brDims(s), rowH = q.h + 3, rows = brContrRows(P);
        const per = Math.max(1, Math.floor(A.h / rowH)), pg = rows.slice(pageIdx * per, (pageIdx + 1) * per);
        const col = [A.x, A.x + A.w * 0.2, A.x + A.w * 0.42, A.x + A.w * 0.6];
        pg.forEach((r, i) => {
          const Y = A.y + i * rowH;
          if (r.head) { g.text(r.head, A.x, Y + rowH * 0.7, { size: 3.6, bold: true, c: P.textCol }); g.hline(A.x, A.x + A.w, Y + rowH - 0.5, { c: '#999999', w: 0.2 }); return; }
          const [word, dots, ex] = r.e;
          brCells(g, col[0], Y + 1, [brMask(dots)], s, { ink: c.ink, empty: P.brEmpty, emptyCol: c.emptyCol });
          g.text(`${word}  (${dots.split('').join('-')})`, col[1], Y + rowH * 0.55, { size: 3.4, bold: true, c: P.textCol });
          g.text(ex, col[2], Y + rowH * 0.55, { size: 3.4, c: P.textCol });
          brCells(g, col[3], Y + 1, brTranslate(ex, true)[0].cells, s, { ink: c.ink, empty: P.brEmpty, emptyCol: c.emptyCol });
        });
        return 'Contractions follow Unified English Braille (UEB).';
      }, { pages: P => { const q = brDims(Math.min(P.brScale, 2)); return Math.max(1, Math.ceil(brContrRows(P).length / Math.max(1, Math.floor(brAreaH(P) / (q.h + 3))))); } });

    // ---------- 171: side by side ----------
    function brSidePages(P) {
      const q = brDims(P.brScale), rowH = 7 + q.h + 3 + brDims(1).h + 6;
      return brFlow(brItems(P), brAreaW(P), brAreaH(P), rowH, it => Math.max(it.cells.length * q.cell, g0TextW(it.print)) + 3, 5);
    }
    defTemplate(171, 'braille-side-by-side', 'Side by side: print, shaded dots and real-size braille', 'Braille',
      'Each word three ways on one page: in print, in large shaded dots, and at real braille size underneath (raised if printed on swell paper), so sighted and blind learners can share the page.',
      BR_SRC.concat(BR_LOOK),
      (g, P, A0, lp, { pageIdx }) => {
        const A = brTop(g, P, A0, 'Print and braille'), c = brCol(P), q = brDims(P.brScale), pg = brSidePages(P)[pageIdx] || [];
        pg.forEach(({ it, x, y }) => {
          const X = A.x + x, Y = A.y + y;
          g.text(it.print, X, Y + 5, { size: 4.4, bold: true, c: P.textCol });
          brCells(g, X, Y + 7, it.cells, P.brScale, { ink: c.ink, empty: P.brEmpty, emptyCol: c.emptyCol });
          brCells(g, X, Y + 7 + q.h + 3, it.cells, 1, { ink: c.ink });
        });
        return `${BR_INFO(P)}. The bottom row of each word is real braille size.` + brLacks(P, brItems(P));
      }, { pages: P => brSidePages(P).length });

    // ---------- 172: progress checklist ----------
    const BR_PAIR_NAMES = { '« »': 'quotation marks', '¿ ?': 'question marks', '¡ !': 'exclamation marks', '’': 'apostrophe' };
    function brCheckRows(P) {
      const rows = [], add = (h, list) => { rows.push({ head: h }); list.forEach(e => rows.push({ e })); }, code = BR_LANGS[brLangOf(P)];
      if (code) { // French and Spanish
        if (P.ckLetters) { add('Letters', [...brAbc(P)].map(l => [l, brLetter(P, l)])); add('Letters with accents', [...brAcc(P)].map(l => [l, brLetter(P, l)])); }
        if (P.ckNumbers) add('Numbers', '1234567890'.split('').map(n => [n, brNumber(P, n)]));
        if (P.ckPunct) add('Punctuation and signs', code.check.map(k => [I18N.mark(`${k}  ${TX(BR_PAIR_NAMES[k] || BR_PUNCT_NAMES[k])}`), brPair(code, k)]).concat([['capital sign', code.cap], ['number sign', brNumSign(P)]]));
        return rows;
      }
      if (P.ckLetters) add('Letters', 'abcdefghijklmnopqrstuvwxyz'.split('').map(l => [l, [BR_LET[l]]]));
      if (P.ckNumbers) add('Numbers', '1234567890'.split('').map(n => [n, [BR.num, BR_LET['jabcdefghi'[+n]]]]));
      if (P.ckPunct) add('Punctuation and signs', ['.', ',', '?', '!', "'", '-', ':', ';'].map(k => [langNow() === 'en' ? `${k}  ${BR_PUNCT_NAMES[k]}` : I18N.mark(`${k}  ${TX(BR_PUNCT_NAMES[k])}`), BR_PUNCT[k].map(brMask)]).concat([['capital sign', [BR.cap]], ['number sign', [BR.num]]]));
      if (P.ckContr) BR_CONTR_GROUPS.forEach(([h, list]) => add(h, list.map(([w, d]) => [w, [brMask(d)]])));
      return rows;
    }
    defTemplate(172, 'braille-checklist', 'Braille progress checklist', 'Braille',
      'A record of progress: each letter, number, sign and contraction with its cell, and boxes for "knows it by sight", "reads it by touch", "writes it" and the date.',
      [pBool('ckLetters', 'Letters', true), pBool('ckNumbers', 'Numbers', true), pBool('ckPunct', 'Punctuation and signs', true), Object.assign(pBool('ckContr', 'Contractions', false), { on: P => brLangOf(P) === 'en' }),
        pText('ckCols', 'Tick columns (commas)', 'By sight, By touch, Writes, Date')].concat(BR_LOOK.filter(p => p.k !== 'grade')),
      (g, P, A0, lp, { pageIdx }) => {
        const A = brTop(g, P, A0, 'Braille progress checklist'), c = brCol(P), s = Math.min(P.brScale, 1.4), q = brDims(s), rowH = Math.max(7, q.h + 2);
        const cols = String(P.ckCols || '').split(',').map(t => t.trim()).filter(Boolean), cw = Math.min(24, (A.w * 0.55) / Math.max(1, cols.length)), cx0 = A.x + A.w - cols.length * cw;
        const rows = brCheckRows(P), per = Math.max(1, Math.floor((A.h - 6) / rowH)), pg = rows.slice(pageIdx * per, (pageIdx + 1) * per);
        cols.forEach((t, i) => g.text(t, cx0 + i * cw + cw / 2, A.y + 3, { size: 2.8, bold: true, align: 'center', c: P.textCol }));
        pg.forEach((r, i) => {
          const Y = A.y + 6 + i * rowH;
          if (r.head) { g.text(r.head, A.x, Y + rowH * 0.7, { size: 3.4, bold: true, c: P.textCol }); return; }
          g.text(r.e[0], A.x + 2, Y + rowH * 0.62, { size: 3.4, c: P.textCol });
          brCells(g, A.x + A.w * 0.25, Y + (rowH - q.h) / 2, r.e[1], s, { ink: c.ink, empty: P.brEmpty, emptyCol: c.emptyCol });
          cols.forEach((t, k) => g.rect(cx0 + k * cw + 1, Y + 0.8, cw - 2, rowH - 1.6, { c: '#999999', w: 0.2 }));
        });
        return `${rows.filter(r => r.e).length} items.`;
      }, { pages: P => { const q = brDims(Math.min(P.brScale, 1.4)), rowH = Math.max(7, q.h + 2); return Math.max(1, Math.ceil(brCheckRows(P).length / Math.max(1, Math.floor((brAreaH(P) - 6) / rowH)))); } });
