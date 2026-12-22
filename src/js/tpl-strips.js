    /**
     * V5.0: alphabet and number strips, name desk strips, a print-to-cursive chart (all drawn with the
     * handwriting module's single-stroke letters), and maths fact flash cards laid out for double-sided copying.
     */
    (() => {
      // a picture word for each letter, in the language of the sheet
      const PIC_OF = {
        en: ['apple', 'ball', 'cat', 'dog', 'egg', 'fish', 'goat', 'hat', 'igloo', 'jam', 'kite', 'lion', 'moon', 'nest', 'octopus', 'pig', 'queen', 'rabbit', 'sun', 'tree', 'umbrella', 'van', 'web', 'box', 'yo-yo', 'zebra'],
        // i18n-skip-start
        fr: ['ananas', 'ballon', 'chat', 'dé', 'étoile', 'fleur', 'gâteau', 'hibou', 'igloo', 'jupe', 'koala', 'lune', 'maison', 'nid', 'orange', 'pomme', 'quille', 'robot', 'soleil', 'tortue', 'usine', 'vache', 'wagon', 'xylophone', 'yoyo', 'zèbre'],
        es: ['abeja', 'barco', 'casa', 'dado', 'elefante', 'foca', 'gato', 'helado', 'isla', 'jirafa', 'kiwi', 'luna', 'mesa', 'nube', 'ñandú', 'oso', 'pato', 'queso', 'ratón', 'sol', 'tren', 'uva', 'vaca', 'wafle', 'xilófono', 'yoyo', 'zapato'],
        // i18n-skip-end
      };
      // beside the pictures (ABCPIC), X is a xylophone in English, as it is in the picture
      const picWords = withPics => { const w = PIC_OF[langNow()] || PIC_OF.en; return I18N.mark(withPics ? w.map(x => x === 'box' ? 'xylophone' : x) : w); };
      const PICS = def => pBool('pics', 'Picture for each letter', def);
      const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
      const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
      function enWord(n) {
        if (n < 0) return 'minus ' + enWord(-n);
        if (n < 20) return ONES[n];
        if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
        if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + enWord(n % 100) : '');
        return String(n);
      }
      // i18n-skip-start
      // French (traditional spelling: vingt et un, quatre-vingts, deux cents) and Spanish number words
      const FR1 = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
      function frWord(n) {
        if (n < 0) return 'moins ' + frWord(-n);
        if (n < 17) return FR1[n];
        if (n < 20) return 'dix-' + FR1[n - 10];
        if (n < 70) { const t = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'][Math.floor(n / 10)], u = n % 10; return u === 0 ? t : u === 1 ? t + ' et un' : t + '-' + FR1[u]; }
        if (n < 80) return n === 71 ? 'soixante et onze' : 'soixante-' + frWord(n - 60);
        if (n < 100) return n === 80 ? 'quatre-vingts' : 'quatre-vingt-' + frWord(n - 80);
        if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return (h > 1 ? FR1[h] + ' cent' + (r ? '' : 's') : 'cent') + (r ? ' ' + frWord(r) : ''); }
        return String(n);
      }
      const ES1 = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
        'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
      const ES10 = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
      const ES100 = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
      function esWord(n) {
        if (n < 0) return 'menos ' + esWord(-n);
        if (n < 30) return ES1[n];
        if (n < 100) return ES10[Math.floor(n / 10)] + (n % 10 ? ' y ' + ES1[n % 10] : '');
        if (n < 1000) return n === 100 ? 'cien' : ES100[Math.floor(n / 100)] + (n % 100 ? ' ' + esWord(n % 100) : '');
        return String(n);
      }
      // i18n-skip-end
      const numberWord = n => { const l = langNow(); return l === 'fr' ? I18N.mark(frWord(n)) : l === 'es' ? I18N.mark(esWord(n)) : enWord(n); };
      const LOOK = HW_LOOK.filter(p => p.k !== 'nameLine');
      const RENDER = pSel('render', 'Letters', 'solid', [['solid', 'Solid'], ['trace', 'Dotted or dashed, to trace'], ['model', 'Guided: stroke numbers and arrows'],
        ['side', 'Plain and guided, side by side'], ['stack', 'Plain above guided'], ['trio', 'Plain, guided and one to trace']]);
      // the guided letters are the handwriting sheets' own (hwDraw 'model' mode: numbered starts and direction arrows)
      const MODES = { solid: ['solid'], trace: ['trace'], model: ['model'], side: ['solid', 'model'], stack: ['solid', 'model'], trio: ['solid', 'model', 'trace'] };
      const modesOf = P => MODES[P.render] || ['solid'], isSide = P => P.render === 'side' && !P._autoStack;
      const guided = P => modesOf(P).includes('model'), onG = p => Object.assign(p, { on: guided });
      // How the guided letters are marked (shown only when a guided look is chosen)
      const GUIDE_P = [onG(pBool('startDots', 'Green dot at each starting point', false)),
        onG(pSel('gMarks', 'Guide marks', 'both', [['both', 'Stroke numbers and arrows'], ['numbers', 'Stroke numbers only'], ['arrows', 'Arrows only']])),
        onG(pSel('gMarkCol', 'Colour of the marks', 'red', [['red', 'Red'], ['grey', 'Grey'], ['black', 'Black']])),
        onG(pSel('gMarkSize', 'Size of the marks', '1', [['0.8', 'Small'], ['1', 'Normal'], ['1.3', 'Large']])),
        onG(pBool('gStop', 'Red stop dot where each stroke ends', false)),
        pSel('gFive', 'How 5 is written', 'stem', [['stem', 'Down, round, then the flag (2 strokes)'], ['flag', 'Flag first, in one stroke']]),
        pSel('gEight', 'How 8 is written', 's', [['s', 'One stroke: an S, then back up'], ['two', 'Two circles, top then bottom']])];
      const MARK_COL = { red: '#c0392b', grey: '#8a8a8a', black: '#000000' };
      // other stroke orders that schools teach for 5 and 8 (print only)
      const ALT_FIVE = [1.1, 'M 1 2 L .15 2 L .1 1.1 C .5 1.35 1.1 1.25 1.1 .6 C 1.1 -.1 .3 -.1 .05 .2'];
      const ALT_EIGHT = [1.1, 'E .55 1.55 .4 .45 90 450', 'E .55 .55 .5 .55 90 450'];
      function altStyle(P, fam, style) {
        if (fam === 'cursive' || (P.gFive !== 'flag' && P.gEight !== 'two')) return style;
        const set = Object.assign({}, style.set || HW_PRINT);
        if (P.gFive === 'flag') set['5'] = ALT_FIVE;
        if (P.gEight === 'two') set['8'] = ALT_EIGHT;
        return Object.assign({}, style, { set });
      }
      /** Letter size for a cell holding str (widest maxW units) in every chosen look. */
      function cellU(P, style, maxW, cw, h) {
        const n = modesOf(P).length, sl = Math.tan((style.slant || 0) * DEG) * (1 + (style.asc || 1));
        const uOf = side => Math.min((side ? h : h / n) * 0.86 / units(style), cw * 0.84 / (side ? 2 * (maxW + sl) + 0.5 : maxW + sl));
        P._autoStack = false;
        if (P.render !== 'side') return uOf(false);
        const us = uOf(true), ut = uOf(false);
        // side by side gets crowded on small strips: below about 20 mm letters, stack them if that makes them bigger
        if (us * (1 + (style.asc || 1)) < 20 && ut > us * 1.1) { P._autoStack = true; return ut; }
        return us;
      }
      /** Draw str in a cell in each chosen look: side by side, or stacked with guide lines for each. */
      function drawCell(g, P, str, fam, style, x, y, cw, h, u, col) {
        const ms = modesOf(P), side = isSide(P), w = strW(str, fam, style) * u + slantPad(style, u);
        const rows = side ? [ms] : ms.map(m => [m]), sh = h / rows.length;
        rows.forEach((row, j) => {
          const base = y + j * sh + Math.max(sh * 0.05, (sh - units(style) * u) / 2) + (1 + (style.asc || 1)) * u;
          if (P.guides !== 'none') hwGuides(g, P, x + 0.8, x + cw - 0.8, base, u, style, P.guides);
          const tw = row.length * w + (row.length - 1) * u * 0.5; let xx = x + (cw - tw) / 2;
          row.forEach(m => { drawStr(g, P, str, fam, style, xx, base, u, m, col); xx += w + u * 0.5; });
        });
      }
      const slantPad = (style, u) => Math.tan((style.slant || 0) * DEG) * (1 + (style.asc || 1)) * u;
      const units = style => 1 + (style.asc || 1) + (style.desc || 1);
      // draw a string of characters in one of three looks; returns the width in mm
      function drawStr(g, P, str, fam, style, x, base, u, mode, col) {
        if (!['solid', 'trace', 'model'].includes(mode)) mode = 'model';
        style = altStyle(P, fam, style);
        const L = hwWord(str, fam, style);
        const PM = mode === 'model' && !P.mono && MARK_COL[P.gMarkCol] ? Object.assign({}, P, { arrowCol: MARK_COL[P.gMarkCol] }) : P;
        const mk = P.gMarks || 'both';
        L.items.forEach(it => {
          const gx = x + it.x * u, extra = col ? { col } : {};
          if (mode === 'trace') hwTraceDraw(g, P, it.glyph, style, gx, base, u, extra);
          else hwDraw(g, PM, it.glyph, style, gx, base, u, mode, Object.assign(mode === 'model' ? { arrows: mk !== 'numbers', numbers: mk !== 'arrows', starts: P.startDots, stops: P.gStop, markScale: +P.gMarkSize || 1 } : {}, extra));
        });
        return L.w * u;
      }
      const strW = (str, fam, style) => hwWord(str, fam, style).w;
      const cutLine = (g, x0, x1, y) => g.line(x0, y, x1, y, { c: '#999999', w: 0.25, dash: [2, 1.5] });

      /* ---------- 324 alphabet strip ---------- */
      function alphaCells(P) {
        const U = Array.from(abcUpper()), L = Array.from(abcLower());
        return U.map((c, i) => P.acase === 'upper' ? c : P.acase === 'lower' ? L[i] : c + L[i]);
      }
      // one band of cells (a row or rows) for one writing family; R: {x, y, w, h}
      function letterBand(g, P, R, cells, fam, cpr, opt) {
        opt = opt || {};
        const style = hwStyleOf(P, fam), rows = Math.ceil(cells.length / cpr), cw = R.w / cpr, rh = R.h / rows, wd = opt.sub ? (opt.pics ? 0.15 : 0.24) : 0, sub = wd + (opt.pics ? 0.42 : 0);
        const maxW = Math.max(...cells.map(c => strW(c, fam, style))) || 1;
        const u = cellU(P, style, maxW, cw, rh * (1 - sub));
        cells.forEach((c, i) => {
          const x = R.x + (i % cpr) * cw, y = R.y + Math.floor(i / cpr) * rh;
          g.rect(x, y, cw, rh, { c: '#b9b9b9', w: 0.2 });
          const col = opt.colour && isVowel(Array.from(c).pop()) ? P.vowelCol : null;
          drawCell(g, P, c, fam, style, x, y, cw, rh * (1 - sub), u, col);
          if (opt.pics) ABCPIC.draw(g, opt.pics[i], x + cw / 2, y + rh * (1 - wd - 0.21) - rh * (wd ? 0 : 0.015), Math.min(cw * 0.88, rh * 0.385), { bw: P.mono });
          if (opt.sub && opt.sub[i]) { let s = Math.min(rh * wd * (opt.pics ? 0.74 : 0.6), opt.pics ? 5 : 3.6); while (s > 1.4 && g.textWidth(opt.sub[i], s) > cw - 1.5) s -= 0.1; g.text(opt.sub[i], x + cw / 2, y + rh - rh * wd * 0.3, { size: s, align: 'center', c: opt.pics ? '#222222' : P.ink || '#444444' }); }
        });
        return u;
      }
      const STRIP_GAP = 5;
      const stripsPer = (P, h) => Math.max(1, Math.floor((h + STRIP_GAP) / (P.stripH + STRIP_GAP)));
      hwDef(324, 'alphabet-strip', 'Alphabet strip (print, cursive or both)', 'Handwriting',
        'Desk or wall strips with every letter on handwriting guide lines: capital and lowercase pairs, solid, to trace, or with stroke-order arrows, in print, cursive or print above cursive. Optional pictures and picture words under the letters, and coloured vowels.',
        [pSel('afam', 'Writing', 'print', [['print', 'Printing'], ['cursive', 'Cursive'], ['both', 'Printing above cursive']]), P_STYLE, C_STYLE,
          pSel('acase', 'Letters', 'pairs', [['pairs', 'Capital and lowercase pairs (Aa)'], ['upper', 'Capitals'], ['lower', 'Lowercase']]), RENDER, ...GUIDE_P,
          pSel('cpr', 'Letters in each row', '13', [['13', '13 (two rows: a–m, n–z)'], ['26', '26 (one long row)'], ['9', '9 (three rows)'], ['7', '7 (four rows)']]), pLen('stripH', 'Strip height', 45, 20, 190),
          PICS(false), pBool('picWords', 'Picture word under each letter (apple, ball…)', false), pBool('vowels', 'Vowels in a second colour', false), pCol('vowelCol', 'Vowel colour', '#c0392b')].concat(LOOK),
        (g, P, A) => {
          const per = stripsPer(P, A.h), cells = alphaCells(P), fams = P.afam === 'both' ? ['print', 'cursive'] : [P.afam], cpr = +P.cpr;
          for (let s = 0; s < per; s++) {
            const y = A.y + s * (P.stripH + STRIP_GAP), bh = P.stripH / fams.length;
            fams.forEach((fam, k) => letterBand(g, P, { x: A.x, y: y + k * bh, w: A.w, h: bh }, cells, fam, cpr, { sub: P.picWords && k === fams.length - 1 ? picWords(P.pics) : null, pics: P.pics && k === fams.length - 1 ? ABCPIC.of() : null, colour: P.vowels }));
            g.rect(A.x, y, A.w, P.stripH, { c: P.ink2 || '#555555', w: 0.4 });
            if (s < per - 1) cutLine(g, A.x - 4, A.x + A.w + 4, y + P.stripH + STRIP_GAP / 2);
          }
          return `${per} strip${per > 1 ? 's' : ''} on the page${per > 1 ? ': cut on the dashed lines' : ''}. ${fams.map(f => hwStyleOf(P, f).name).join(' above ')}.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 325 number strip ---------- */
      function numList(P) { const out = [], st = Math.max(1, P.nstep); for (let v = P.nfrom; P.nfrom <= P.nto ? v <= P.nto : v >= P.nto; v += P.nfrom <= P.nto ? st : -st) { out.push(v); if (out.length >= 130) break; } return out; }
      function extraFor(g, P, kind, n, x, y, w, h) {
        const col = P.ink2 || '#555555';
        if (kind === 'word') { let s = Math.min(h * 0.5, 3.6); const t = numberWord(n); while (s > 1.3 && g.textWidth(t, s) > w - 1) s -= 0.1; g.text(t, x + w / 2, y + h / 2, { size: s, align: 'center', base: 'middle', c: col }); return; }
        const m = Math.abs(n); if (m > 30) return;
        if (kind === 'tally') {
          const groups = Math.ceil(m / 5), gw = Math.min(w / Math.max(1, Math.min(groups, 6)), h * 0.9), sp = gw / 6, th = Math.min(h * 0.6, gw);
          for (let k = 0; k < m; k++) { const gi = Math.floor(k / 5), r = Math.floor(gi / 6), gx = x + (w - Math.min(groups, 6) * gw) / 2 + (gi % 6) * gw, gy = y + h * 0.2 + r * (th + 1), j = k % 5;
            if (j < 4) g.line(gx + sp * (j + 1), gy, gx + sp * (j + 1), gy + th, { c: col, w: 0.3 }); else g.line(gx + sp * 0.3, gy + th * 0.8, gx + sp * 4.7, gy + th * 0.2, { c: col, w: 0.3 }); }
          return;
        }
        if (kind === 'frame') {
          const frames = Math.max(1, Math.ceil(m / 10)), fw = Math.min(w * 0.9, (h * 0.9 / frames) * 2.5), cs = fw / 5;
          for (let f = 0; f < frames; f++) { const fx = x + (w - fw) / 2, fy = y + (h - frames * cs * 2 - (frames - 1)) / 2 + f * (cs * 2 + 1);
            for (let c = 0; c < 10; c++) { const cx = fx + (c % 5) * cs, cy = fy + Math.floor(c / 5) * cs; g.rect(cx, cy, cs, cs, { c: col, w: 0.2 }); if (f * 10 + c < m) g.circle(cx + cs / 2, cy + cs / 2, cs * 0.32, null, col); } }
          return;
        }
        // dots in rows of five
        const rows = Math.ceil(m / 5) || 1, d = Math.min(w / 6, h / (rows + 0.5));
        for (let k = 0; k < m; k++) g.circle(x + (w - 5 * d) / 2 + (k % 5 + 0.5) * d, y + (h - rows * d) / 2 + (Math.floor(k / 5) + 0.5) * d, d * 0.32, null, col);
      }
      hwDef(325, 'number-strip', 'Number strip', 'Handwriting',
        'Numerals on handwriting guide lines, for any range and step (negative numbers too), solid, to trace or with stroke-order arrows. Under each numeral: dots, a ten frame, tally marks or the number word.',
        [P_STYLE, pInt('nfrom', 'From', 0, -100, 1000), pInt('nto', 'To', 20, -100, 1000), pInt('nstep', 'Count by', 1, 1, 100), RENDER, ...GUIDE_P,
          pInt('npr', 'Numbers in each row (0 = automatic)', 0, 0, 40), pSel('nextra', 'Under each number', 'none', [['none', 'Nothing'], ['dots', 'Dots in fives'], ['frame', 'Ten frames'], ['tally', 'Tally marks'], ['word', 'Number word']]),
          pLen('stripH', 'Strip height', 45, 20, 190)].concat(LOOK),
        (g, P, A) => {
          const nums = numList(P), cpr = P.npr || (nums.length <= 11 ? nums.length : nums.length <= 32 ? Math.ceil(nums.length / 2) : 10), rows = Math.ceil(nums.length / cpr), per = stripsPer(P, A.h), style = hwStyleOf(P, 'print');
          const strs = nums.map(n => (n < 0 ? '-' : '') + Math.abs(n)), maxW = Math.max(...strs.map(s => strW(s, 'print', style))) || 1, cw = A.w / cpr;
          for (let s = 0; s < per; s++) {
            const y0 = A.y + s * (P.stripH + STRIP_GAP), rh = P.stripH / rows, ex = P.nextra !== 'none' ? 0.38 : 0;
            const u = cellU(P, style, maxW + 0.2, cw, rh * (1 - ex));
            strs.forEach((t, i) => {
              const x = A.x + (i % cpr) * cw, y = y0 + Math.floor(i / cpr) * rh;
              g.rect(x, y, cw, rh, { c: '#b9b9b9', w: 0.2 });
              drawCell(g, P, t, 'print', style, x, y, cw, rh * (1 - ex), u);
              if (ex) extraFor(g, P, P.nextra, nums[i], x + 0.8, y + rh * (1 - ex), cw - 1.6, rh * ex - 0.8);
            });
            g.rect(A.x, y0, A.w, P.stripH, { c: P.ink2 || '#555555', w: 0.4 });
            if (s < per - 1) cutLine(g, A.x - 4, A.x + A.w + 4, y0 + P.stripH + STRIP_GAP / 2);
          }
          return `${nums[0]} to ${nums[nums.length - 1]}: ${nums.length} numbers; ${per} strip${per > 1 ? 's' : ''} on the page.${P.nextra === 'tally' || P.nextra === 'dots' || P.nextra === 'frame' ? ' Pictures are drawn up to 30.' : ''}`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 326 name desk strip ---------- */
      const DESK_PER = P => +P.deskPer;
      function deskNames(P) { const n = namesFor(P, { noBlanks: true }).filter(Boolean); return n.length ? n : Array(Math.max(DESK_PER(P), P.blankCopies)).fill(''); }
      // def: what the ready-made picture strips (904, tpl-picstrips.js, after the language copies) start with
      const deskStrip = (n, id, name, desc, def) => hwDef(n, id, name, 'Handwriting', desc,
        NAME_PARAMS.filter(p => p.k !== 'blankRows').concat([pInt('blankCopies', 'Blank strips (when there are no names)', 3, 1, 60), P_STYLE, pSel('acase', 'Letters', 'pairs', [['pairs', 'Capital and lowercase pairs (Aa)'], ['lower', 'Lowercase']]),
          RENDER, ...GUIDE_P, PICS(!!def.pics), Object.assign(pBool('picWords', 'Picture word under each letter', !!def.pics), { on: P => P.pics }), pInt('lineTo', 'Number line to', 20, 10, 120), pSel('deskPer', 'Strips per page', def.per || '3', [['2', '2'], ['3', '3'], ['4', '4']]), pBool('vowels', 'Vowels in a second colour', false), pCol('vowelCol', 'Vowel colour', '#c0392b')], LOOK),
        (g, P, A, local, { pageIdx }) => {
          const names = deskNames(P), per = DESK_PER(P), mine = names.slice(pageIdx * per, pageIdx * per + per), sh = (A.h - (per - 1) * STRIP_GAP) / per, style = hwStyleOf(P, 'print');
          mine.forEach((nm, s) => {
            const y = A.y + s * (sh + STRIP_GAP), nw = A.w * (P.pics ? 0.2 : 0.24), ah = P.pics ? 0.8 : 0.62, R = { x: A.x + nw, y, w: A.w - nw, h: sh * ah };
            g.rect(A.x, y, A.w, sh, { c: P.ink2 || '#555555', w: 0.45 }); g.line(A.x + nw, y, A.x + nw, y + sh, { c: P.ink2 || '#555555', w: 0.35 });
            // name
            let u = sh * 0.7 / units(style); const w = strW(nm || 'M', 'print', style); u = Math.min(u, (nw - 6) / (w + 0.3)); const base = y + sh / 2 + u * 0.5;
            hwGuides(g, P, A.x + 2, A.x + nw - 2, base, u, style, P.guides === 'none' ? 'none' : P.guides);
            if (nm) drawStr(g, P, nm, 'print', style, A.x + (nw - w * u) / 2, base, u, 'solid');
            { const ac = alphaCells(P); letterBand(g, P, R, ac, 'print', Math.ceil(ac.length / 2), { colour: P.vowels, pics: P.pics ? ABCPIC.of() : null, sub: P.pics && P.picWords ? picWords(true) : null }); }
            // number line
            const N = P.lineTo, lx0 = R.x + 4, lx1 = R.x + R.w - 4, ly = y + sh * ah + sh * (P.pics ? 0.07 : 0.14), step = (lx1 - lx0) / N, lab = N <= 30 ? 1 : N <= 60 ? 5 : 10, ts = Math.min(sh * 0.11, step * lab * 0.7, 3.4);
            g.line(lx0, ly, lx1, ly, { c: P.ink2 || '#555555', w: 0.35 });
            for (let k = 0; k <= N; k++) { const tx = lx0 + k * step, big = k % lab === 0; g.line(tx, ly - (big ? 1.6 : 0.8), tx, ly + (big ? 1.6 : 0.8), { c: P.ink2 || '#555555', w: big ? 0.3 : 0.18 }); if (big) g.text(String(k), tx, ly + 2.2 + ts * 0.8, { size: ts, align: 'center', c: P.textCol || '#222222' }); }
            if (s < mine.length - 1) cutLine(g, A.x - 4, A.x + A.w + 4, y + sh + STRIP_GAP / 2);
          });
          return `${names.length} strips, ${per} a page.`;
        }, { page: { orient: 'landscape' }, pages: P => Math.max(1, Math.ceil(deskNames(P).length / DESK_PER(P))) });
      deskStrip(326, 'name-desk-strip', 'Name desk strips (name, alphabet and number line)',
        'One strip for each student in a class list: the name on guide lines, the alphabet and a number line, to tape to the desk. With no names it prints blank name boxes. A picture for each letter if you like.', {});
      ABCPIC.deskStrip = deskStrip;

      /* ---------- 327 print-to-cursive chart ---------- */
      hwDef(327, 'print-cursive-chart', 'Print to cursive chart', 'Handwriting',
        'Every letter in print beside the same letter in cursive, with a joined-up example word, so children can see how each printed letter becomes cursive.',
        [P_STYLE, C_STYLE, pSel('acase', 'Letters', 'pairs', [['pairs', 'Capital and lowercase pairs (Aa)'], ['upper', 'Capitals'], ['lower', 'Lowercase']]), pBool('exWords', 'Example word in cursive', true), RENDER, ...GUIDE_P].concat(LOOK),
        (g, P, A) => {
          const ps = hwStyleOf(P, 'print'), cs = hwStyleOf(P, 'cursive'), cells = alphaCells(P), headH = 7, half = A.w / 2, nR = Math.ceil(cells.length / 2), rh = (A.h - headH) / nR, pw = picWords();
          const colW = P.exWords ? [0.25, 0.3, 0.45] : [0.45, 0.55], heads = P.exWords ? ['Print', 'Cursive', 'Joined word'] : ['Print', 'Cursive'];
          const hu = Math.max(units(ps), units(cs)), wmax = (list, fam, st) => Math.max(...list.map(c => strW(c, fam, st))) || 1;
          const u = Math.min(rh * 0.84 / hu, half * colW[0] * 0.85 / wmax(cells, 'print', ps), half * colW[1] * 0.85 / (wmax(cells, 'cursive', cs) + 0.6), P.exWords ? half * colW[2] * 0.9 / (wmax(pw, 'cursive', cs) + 0.6) : 99);
          for (let side = 0; side < 2; side++) {
            const x0 = A.x + side * half; let cx = x0;
            heads.forEach((h, k) => { g.text(h, cx + half * colW[k] / 2, A.y + 5, { size: 3.4, bold: true, align: 'center', c: P.textCol || '#222222' }); cx += half * colW[k]; });
            for (let r = 0; r < nR; r++) {
              const i = side * nR + r; if (i >= cells.length) break;
              const y = A.y + headH + r * rh, items = [[cells[i], 'print', ps], [cells[i], 'cursive', cs]].concat(P.exWords ? [[pw[i].replace('-', ''), 'cursive', cs]] : []);
              let x = x0;
              items.forEach(([t, fam, st], k) => {
                const cw = half * colW[k], base = y + rh * 0.08 + (1 + (st.asc || 1)) * u;
                if (P.guides !== 'none') hwGuides(g, P, x + 1, x + cw - 1, base, u, st, P.guides);
                const w = strW(t, fam, st) * u + slantPad(st, u); drawStr(g, P, t, fam, st, x + (cw - w) / 2, base, u, k === 2 ? 'solid' : P.render);
                x += cw;
              });
              g.line(x0, y + rh, x0 + half - 3, y + rh, { c: '#cccccc', w: 0.15 });
            }
            if (!side) g.line(A.x + half - 1.5, A.y, A.x + half - 1.5, A.y + A.h, { c: '#999999', w: 0.3 });
          }
          return `${ps.name} beside ${cs.name}.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 328 maths fact flash cards for double-sided copying ---------- */
      const FC_OPS = { add: ['+', '#2e8b57'], sub: ['−', '#2f6fb5'], mul: ['×', '#d9822b'], div: ['÷', '#7b4fa8'] };
      const FC_GRID = { 6: [2, 3], 8: [2, 4], 12: [3, 4], 20: [4, 5] };
      function fcFacts(P) {
        const ops = { mixed: ['add', 'sub', 'mul', 'div'], addsub: ['add', 'sub'], muldiv: ['mul', 'div'] }[P.fcOp] || [P.fcOp];
        const range = (lo, hi) => { const o = []; for (let v = Math.min(lo, hi); v <= Math.max(lo, hi) && o.length < 101; v++) o.push(v); return o; };
        const As = range(P.aMin, P.aMax), Bs = P.famOn ? [P.famN] : range(P.bMin, P.bMax), out = [], seen = new Set();
        ops.forEach(op => As.forEach(a => Bs.forEach(b => {
          let f;
          if (op === 'add') f = { op, x: a, y: b, ans: a + b };
          else if (op === 'sub') f = { op, x: a + b, y: b, ans: a }; // from the addition fact, so never negative
          else if (op === 'mul') f = { op, x: a, y: b, ans: a * b };
          else { if (b === 0) return; f = { op, x: a * b, y: b, ans: a }; }
          const key = P.dropTurn && (op === 'add' || op === 'mul') ? op + Math.min(f.x, f.y) + ',' + Math.max(f.x, f.y) : op + f.x + ',' + f.y;
          if (seen.has(key)) return; seen.add(key); out.push(f);
        })));
        let list = out;
        if (P.fcSet === 'random' || P.fcShuffle) { const r = makeRng(P.fcSeed * 4241 + 11); list = list.slice(); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } }
        if (P.fcSet === 'random') list = list.slice(0, P.fcCount);
        return list.slice(0, 400);
      }
      const fcPer = P => +P.fcPer;
      function fcLayout(P, W, H, A) {
        let [cols, rows] = FC_GRID[fcPer(P)]; if (W > H) [cols, rows] = [rows, cols];
        // the same grid on both sides, centred on the page with equal margins
        const mx = Math.max(A.x, W - A.x - A.w), my = Math.max(A.y, H - A.y - A.h), cw = (W - 2 * mx) / cols, ch = (H - 2 * my) / rows;
        const flipCols = (P.fcFlip === 'long') === (H >= W);
        return { cols, rows, cw, ch, gx: mx, gy: my, flipCols };
      }
      const fcPages = P => { const n = fcFacts(P).length, sheets = Math.max(1, Math.ceil(n / fcPer(P))); return (P.alignTest ? 2 : 0) + 2 * sheets + (P.ansSheet ? 2 : 0); };
      function fcText(g, str, x, y, maxW, size, o) { while (size > 2 && g.textWidth(str, size) > maxW) size -= 0.2; g.text(str, x, y, Object.assign({ size, align: 'center', base: 'middle' }, o)); return size; }
      function fcFront(g, P, f, i, x, y, w, h) {
        const [sym, col] = FC_OPS[f.op], ix = x + 6, iy = y + 6, iw = w - 12, ih = h - 12, cx = x + w / 2, cy = y + h / 2, tc = P.textCol || '#111111';
        if (P.fcLayout === 'horiz') fcText(g, `${f.x} ${sym} ${f.y} =`, cx, cy, iw, Math.min(ih * 0.42, 16), { bold: true, c: tc });
        else if (f.op === 'div') {
          let s = Math.min(ih * 0.36, 14); const dw = () => g.textWidth(String(f.x), s), vw = () => g.textWidth(String(f.y), s); while (s > 2 && dw() + vw() + s * 0.8 > iw) s -= 0.2;
          const tot = dw() + vw() + s * 0.8, bx = cx - tot / 2 + vw() + s * 0.3, ty = cy + s * 0.1;
          g.text(String(f.y), bx - s * 0.3, ty, { size: s, align: 'right', base: 'middle', bold: true, c: tc });
          g.poly([[bx, ty - s * 0.62], [bx + s * 0.12, ty], [bx, ty + s * 0.55]].map(p => p), { c: tc, w: Math.max(0.35, s * 0.06) }, false);
          g.line(bx, ty - s * 0.62, bx + s * 0.5 + dw(), ty - s * 0.62, { c: tc, w: Math.max(0.35, s * 0.06) });
          g.text(String(f.x), bx + s * 0.35, ty, { size: s, base: 'middle', bold: true, c: tc });
        } else {
          let s = Math.min(ih * 0.3, 14); const l2 = `${sym} ${f.y}`, wid = () => Math.max(g.textWidth(String(f.x), s), g.textWidth(l2, s)); while (s > 2 && wid() > iw) s -= 0.2;
          const xr = cx + wid() / 2, y1 = cy - s * 0.75, y2 = cy + s * 0.35;
          g.text(String(f.x), xr, y1, { size: s, align: 'right', base: 'middle', bold: true, c: tc }); g.text(l2, xr, y2, { size: s, align: 'right', base: 'middle', bold: true, c: tc });
          g.line(xr - wid() - s * 0.1, y2 + s * 0.6, xr + s * 0.1, y2 + s * 0.6, { c: tc, w: Math.max(0.35, s * 0.07) });
        }
        if (P.fcBand) g.fillRect(x + 3, y + 2.2, w - 6, 1.6, col, 0.85);
        if (P.fcCorner) g.text(`#${i + 1} ${sym}`, x + 3.5, y + h - 3, { size: 2.6, c: '#777777' });
      }
      function fcBack(g, P, f, i, x, y, w, h, title) {
        const [sym, col] = FC_OPS[f.op], iw = w - 12, ih = h - 12, cx = x + w / 2, cy = y + h / 2, tc = P.textCol || '#111111';
        fcText(g, String(f.ans), cx, cy + ih * 0.05, iw, Math.min(ih * 0.5, 20), { bold: true, c: tc });
        if (P.fcCheck) fcText(g, `${f.x} ${sym} ${f.y} = ${f.ans}`, cx, y + 6 + ih * 0.08, iw, Math.min(3.6, ih * 0.12), { c: '#666666' });
        if (P.fcBand) g.fillRect(x + 3, y + 2.2, w - 6, 1.6, col, 0.85);
        if (P.fcCorner) g.text(`#${i + 1} ${sym}`, x + 3.5, y + h - 3, { size: 2.6, c: '#777777' });
        if (title) fcText(g, title, cx + 4, y + h - 3.6, iw - 10, 2.2, { c: '#888888' });
      }
      function fcCuts(g, P, L, used) {
        const segs = new Map(), st = P.fcCut === 'dash' ? { c: '#888888', w: 0.25, dash: [2, 1.5] } : { c: '#777777', w: 0.4, dash: [0.01, 1.4], cap: 'round' };
        const add = (x1, y1, x2, y2) => segs.set([x1, y1, x2, y2].map(v => v.toFixed(2)).join(','), [x1, y1, x2, y2]);
        used.forEach(([c, r]) => { const x = L.gx + c * L.cw, y = L.gy + r * L.ch; add(x, y, x + L.cw, y); add(x, y + L.ch, x + L.cw, y + L.ch); add(x, y, x, y + L.ch); add(x + L.cw, y, x + L.cw, y + L.ch); });
        if (P.fcCut !== 'crop') g.lines([...segs.values()], st);
        // crop marks outside the grid, to line up a paper cutter
        const m = [], x1 = L.gx + L.cols * L.cw, y1 = L.gy + L.rows * L.ch;
        for (let c = 0; c <= L.cols; c++) { const x = L.gx + c * L.cw; m.push([x, L.gy - 1.5, x, L.gy - 5], [x, y1 + 1.5, x, y1 + 5]); }
        for (let r = 0; r <= L.rows; r++) { const y = L.gy + r * L.ch; m.push([L.gx - 1.5, y, L.gx - 5, y], [x1 + 1.5, y, x1 + 5, y]); }
        g.lines(m, { c: '#000000', w: 0.25 });
      }
      defTemplate(328, 'math-flash-cards', 'Maths fact flash cards (double-sided)', 'Maths, science & technical',
        'Addition, subtraction, multiplication and division facts in the ranges you set. Pages alternate front and back, with the answers mirrored so each lands behind its question: print double-sided, or copy 1-sided to 2-sided. Print the alignment test first if your copier shifts the back.',
        [pSel('fcOp', 'Facts', 'add', [['add', 'Addition'], ['sub', 'Subtraction'], ['mul', 'Multiplication'], ['div', 'Division'], ['addsub', 'Addition and subtraction'], ['muldiv', 'Multiplication and division'], ['mixed', 'All four']]),
          pInt('aMin', 'First number from', 0, 0, 100), pInt('aMax', 'First number to', 10, 0, 100), pInt('bMin', 'Second number from', 0, 0, 100), pInt('bMax', 'Second number to', 10, 0, 100),
          pBool('famOn', 'Only the facts of one number (e.g. every × 7)', false), Object.assign(pInt('famN', 'That number', 7, 0, 100), { on: P => P.famOn }),
          pBool('dropTurn', 'Leave out turnarounds (keep 3 + 4, drop 4 + 3)', false), pSel('fcSet', 'Cards', 'all', [['all', 'Every fact in the ranges'], ['random', 'A random set']]), Object.assign(pInt('fcCount', 'How many (random set)', 24, 1, 400), { on: P => P.fcSet === 'random' }),
          pBool('fcShuffle', 'Shuffle the order', true), pInt('fcSeed', 'Shuffle number', 1, 1, 9999), pSel('fcLayout', 'Question layout', 'vert', [['vert', 'Stacked (division with a bracket)'], ['horiz', 'In a line (7 + 5 =)']]),
          pSel('fcPer', 'Cards per page', '12', [['6', '6 (large)'], ['8', '8'], ['12', '12'], ['20', '20 (small)']]), pSel('fcFlip', 'Double-sided flip', 'long', [['long', 'Flip on the long edge'], ['short', 'Flip on the short edge']]),
          pSel('fcCut', 'Cut lines', 'dot', [['dot', 'Dotted'], ['dash', 'Dashed'], ['crop', 'Corner crop marks only']]), pSel('fcCutSides', 'Cut lines on', 'front', [['front', 'Fronts only (a shifted back side will not show double lines)'], ['both', 'Both sides']]),
          pBool('fcCheck', 'Question repeated small on the back', true), pBool('fcCorner', 'Card number and sign in a corner', true), pBool('fcBand', 'Colour band for each operation', false), pText('fcTitle', 'Set name on the backs (blank = automatic)', ''),
          pBool('alignTest', 'Alignment test pages first', false), pBool('ansSheet', 'Answer list at the end', false)],
        (g, P, A, local, { pageIdx, W, H }) => {
          const facts = fcFacts(P), per = fcPer(P), L = fcLayout(P, W, H, A), sheets = Math.max(1, Math.ceil(facts.length / per));
          let p = pageIdx;
          const posOf = (k, back) => { let c = k % L.cols, r = Math.floor(k / L.cols); if (back) { if (L.flipCols) c = L.cols - 1 - c; else r = L.rows - 1 - r; } return [c, r]; };
          if (P.alignTest) {
            if (p < 2) {
              for (let k = 0; k < per; k++) { const [c, r] = posOf(k, p === 1), x = L.gx + (c + 0.5) * L.cw, y = L.gy + (r + 0.5) * L.ch; g.lines([[x - 8, y, x + 8, y], [x, y - 8, x, y + 8]], { c: '#000000', w: 0.3 }); g.circle(x, y, 4, { c: '#000000', w: 0.25 }); g.text(`${k + 1}`, x + 5, y - 5, { size: 3, c: '#555555' }); }
              fcCuts(g, P, L, Array.from({ length: per }, (_, k) => posOf(k, false)));
              g.text(p ? 'Alignment test: back. Hold the sheet to the light; each cross should sit on its twin.' : 'Alignment test: front. Print this pair double-sided first.', W / 2, L.gy - 7, { size: 3, align: 'center', c: '#333333' });
              return 'Alignment test: print these two pages double-sided, hold the sheet to the light and check that the crosses line up.';
            }
            p -= 2;
          }
          if (p >= 2 * sheets) {
            if (p - 2 * sheets === 1) { g.text('(This page is left blank so the pages stay in front-and-back pairs.)', W / 2, H / 2, { size: 3, italic: true, align: 'center', c: '#999999' }); return 'Blank back of the answer list.'; }
            g.text(`Answer list: ${facts.length} cards`, A.x, A.y + 6, { size: 5, bold: true, c: '#222222' });
            const cols = 4, rows = Math.ceil(facts.length / cols), lh = Math.min(6, (A.h - 12) / Math.max(1, rows)), cw = A.w / cols;
            facts.forEach((f, i) => g.text(`#${i + 1}   ${f.x} ${FC_OPS[f.op][0]} ${f.y} = ${f.ans}`, A.x + Math.floor(i / rows) * cw, A.y + 12 + (i % rows) * lh + lh * 0.7, { size: Math.min(3.4, lh * 0.65), c: '#222222' }));
            return `Answer list for ${facts.length} cards.`;
          }
          const sheet = Math.floor(p / 2), back = p % 2 === 1, mine = facts.slice(sheet * per, sheet * per + per);
          const opName = { add: 'addition', sub: 'subtraction', mul: 'multiplication', div: 'division', addsub: '+ and −', muldiv: '× and ÷', mixed: 'mixed facts' }[P.fcOp];
          const title = P.fcTitle || `${opName}${P.famOn ? ` of ${P.famN}` : ''}, ${P.aMin}–${P.aMax}`;
          mine.forEach((f, k) => { const [c, r] = posOf(k, back), x = L.gx + c * L.cw, y = L.gy + r * L.ch, i = sheet * per + k; if (back) fcBack(g, P, f, i, x, y, L.cw, L.ch, title); else fcFront(g, P, f, i, x, y, L.cw, L.ch); });
          if (!back || P.fcCutSides === 'both') fcCuts(g, P, L, mine.map((_, k) => posOf(k, back)));
          return `${back ? 'Back' : 'Front'} of sheet ${sheet + 1} of ${sheets}: ${facts.length} cards in all. ${P.fcFlip === 'short' ? 'Print double-sided, flipping on the short edge, or copy 1-sided to 2-sided.' : 'Print double-sided, flipping on the long edge, or copy 1-sided to 2-sided.'}`;
        }, { pages: fcPages });
    })();
