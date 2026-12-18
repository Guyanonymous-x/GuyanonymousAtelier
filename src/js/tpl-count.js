    /* V6.1: counting and everyday phrases in 22 languages (494 to 496).
     * The sheet is in English, French or Spanish; the words on it are the other language's, with its own script,
     * a romanization and a "say it" respelling for readers of the sheet's language. The data is LANGDATA (tpl-langdata.js).
     * The PDF font (Helvetica, WinAnsi) has no Chinese, Devanagari, Arabic or Cyrillic letters: text it cannot print is
     * drawn by the browser into a small picture and placed on the page (on screen it is drawn directly). */
    const LANGSHEETS = (() => {
      const M = METRIC, head = M.head, fit = M.fit, para = M.para, tint = M.tint, tw = M.tw, T = (...a) => I18N.T(...a);
      const CAT = 'Spelling & word work', INK = '#1b2631', GREY = '#5d6d7e', RED = '#c0392b';
      const LD = typeof LANGDATA !== 'undefined' ? LANGDATA : { count: [], greet: { phrases: {}, langs: [] } };
      const COUNT = LD.count, GREET = LD.greet.langs, PHR = LD.greet.phrases;
      const KEYS = ['hello', 'goodMorning', 'goodbye', 'please', 'thankYou', 'youreWelcome', 'yes', 'no', 'howAreYou', 'fine', 'myNameIs'];
      // the language of the sheet: its respellings and texts
      const SL = () => (I18N.cur === 'fr' || I18N.cur === 'es' ? I18N.cur : 'en');
      const loc = v => (v == null ? '' : typeof v === 'string' ? v : (v[SL()] || v.en || ''));
      const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
      const lname = L => I18N.mark(SL() === 'en' ? cap(loc(L.name)) : loc(L.name));

      /* ---------------- text in any script ---------------- */
      const WINANSI = /^[\x20-\x7e\xa0-\xff\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u0192\u02c6\u02dc\u2013\u2014\u2018\u2019\u201a\u201c\u201d\u201e\u2020\u2021\u2022\u2026\u2030\u2039\u203a\u20ac\u2122]*$/;
      const plain = s => WINANSI.test(s);
      const PXMM = 12;
      // i18n-skip-start
      const FONTS = 'Arial,Helvetica,"Nirmala UI","Segoe UI","Yu Gothic UI","Yu Gothic","Microsoft YaHei UI","Microsoft YaHei","Noto Sans","Noto Sans CJK SC","Arial Unicode MS",sans-serif';
      // i18n-skip-end
      const font = (px, bold) => `${bold ? 'bold ' : ''}${px}px ${FONTS}`;
      let MC;
      function mctx() {
        if (MC !== undefined) return MC;
        MC = null;
        try {
          const cv = document.createElement('canvas'), x = cv && cv.getContext && cv.getContext('2d');
          if (x && typeof x.measureText === 'function' && typeof cv.toDataURL === 'function' && /^data:image\//.test(String(cv.toDataURL('image/jpeg')))) MC = x;
        } catch (e) { MC = null; }
        return MC;
      }
      // width in mm
      function sw(s, size, bold) {
        s = String(s);
        if (plain(s)) return tw(s, size) * (bold ? 1.07 : 1);
        const m = mctx();
        if (!m) return s.length * size * 0.62;
        m.font = font(size * PXMM, bold);
        return m.measureText(s).width / PXMM;
      }
      // o: {size, bold, italic, align, c, bg (the colour behind it, for the picture)}
      function st(g, s, x, y, o) {
        s = String(s == null ? '' : s); o = o || {};
        if (!s) return;
        const size = o.size || 3;
        if (plain(s)) { g.text(s, x, y, Object.assign({}, o, { free: true })); return; }
        const c = g.c, w = sw(s, size, o.bold), x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
        if (!Array.isArray(c.ops)) {
          // a real canvas (the screen, a picture): the browser draws every script itself
          c.save(); c.fillStyle = o.c || INK; c.globalAlpha = 1; c.font = font(size, o.bold); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
          c.fillText(s, x0, y); c.restore();
          return;
        }
        if (!mctx()) return; // no canvas to draw on (the self-test)
        const pad = size * 0.15, asc = size * 1.08, h = size * 1.5, cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.ceil((w + 2 * pad) * PXMM)); cv.height = Math.max(1, Math.ceil(h * PXMM));
        const x2 = cv.getContext('2d');
        x2.fillStyle = o.bg || '#ffffff'; x2.fillRect(0, 0, cv.width, cv.height);
        x2.fillStyle = o.c || INK; x2.font = font(size * PXMM, o.bold); x2.textAlign = 'left'; x2.textBaseline = 'alphabetic';
        x2.fillText(s, pad * PXMM, asc * PXMM);
        c.drawImage(cv, x0 - pad, y - asc, cv.width / PXMM, cv.height / PXMM);
      }
      // the largest size up to max at which s fits in w
      const sizeFor = (s, w, max, bold) => Math.max(1.6, Math.min(max, w / Math.max(0.01, sw(s, 1, bold))));
      function stFit(g, s, x, y, w, o) { const size = sizeFor(s, w, o.size || 3, o.bold); st(g, s, x, y, Object.assign({}, o, { size })); return size; }
      // translated text that shrinks to fit
      const tFit = (g, s, x, y, w, o) => fit(g, s, x, y, w, o);

      /* ---------------- data helpers ---------------- */
      const langOf = id => COUNT.find(l => l.id === id) || COUNT[0];
      const greetOf = id => GREET.find(l => l.id === id) || GREET[0];
      const nativeNum = (L, n) => (L.digits ? String(n).split('').map(d => L.digits[+d]).join('') : '');
      // the respelling for the sheet's readers
      const say = e => (e ? (e[SL()] || e.en || '') : '');
      // a word in a Latin-script language is its own romanization
      const romOf = e => (e && e.r && e.r !== e.w ? e.r : '');
      const isLatin = L => /^Latin/.test(L.script || '');

      function legend(g, P, A, y, L) {
        const t = isLatin(L) ? 'The grey italics show how to say each word; CAPITALS show the part said loudest.'
          : 'Each word is also written in Latin letters. The grey italics show how to say it; CAPITALS show the part said loudest.';
        para(g, t, A.x, y, A.w, { size: 2.7, lh: 3.4, c: GREY, italic: true });
        return y + M.wrapLines(g, t, A.w, 2.7).length * 3.4 + 1.5;
      }
      // a heading with the language's own name for itself under it
      function langHead(g, P, A, title, L, key) {
        let y = head(g, P, A, title, null, !key);
        const own = L.endonym ? (L.endonymLatin && L.endonymLatin !== L.endonym ? `${L.endonym}  ·  ${L.endonymLatin}` : L.endonym) : '';
        if (key) { fit(g, '(answer key)', A.x + A.w / 2, y + 1, A.w, { size: 3.2, italic: true, align: 'center', c: '#666666' }); y += 5; }
        else if (own) { stFit(g, own, A.x + A.w / 2, y + 1.5, A.w, { size: 4.2, align: 'center', c: '#566573' }); y += 6; }
        return y;
      }
      function boxTitle(g, x, y, w, title, col) { g.rect(x, y, w, 6.5, null, col); fit(g, title, x + 2.5, y + 4.6, w - 5, { size: 3.4, bold: true, c: '#ffffff' }); return y + 6.5; }

      /* ---------------- 494 counting ---------------- */
      // one number as a card: numeral, the word, its romanization (and kana), how to say it
      function card(g, L, n, x, y, w, h, col) {
        const e = L.n[String(n)];
        g.rect(x, y, w, h, { c: col, w: 0.4 }, '#ffffff');
        g.text(String(n), x + 2.5, y + 9.5, { size: 8, bold: true, c: col, free: true });
        const nd = nativeNum(L, n);
        if (nd && nd !== String(n)) st(g, nd, x + w - 2.5, y + 9, { size: 6.5, align: 'right', c: col });
        if (!e) return;
        const cx = x + w / 2, rom = romOf(e);
        let yy = y + h * 0.52;
        stFit(g, e.w, cx, yy, w - 5, { size: 8, bold: true, align: 'center', c: INK });
        if (e.kana) { yy += 5.2; stFit(g, e.kana, cx, yy, w - 5, { size: 3.6, align: 'center', c: '#566573' }); }
        if (rom) { yy += 5.6; stFit(g, rom, cx, yy, w - 5, { size: 4.4, align: 'center', c: INK }); }
        const sy = say(e);
        if (sy && sy !== e.w && sy !== rom) { yy += 5.4; stFit(g, sy, cx, yy, w - 5, { size: 3.6, italic: true, align: 'center', c: GREY }); }
      }
      // the columns of a table row
      function cols(L, w) {
        const wd = Math.max(13, Math.min(w * 0.13, 18)), r = w - wd;
        return isLatin(L) ? { num: 0, word: wd, rom: -1, say: wd + r * 0.44, end: w } : { num: 0, word: wd, rom: wd + r * 0.36, say: wd + r * 0.67, end: w };
      }
      function row(g, L, n, x, y, w, size, band, answer, blankWord) {
        const e = L.n[String(n)], C = cols(L, w), bg = band ? '#f4f6f7' : '#ffffff';
        if (band) g.rect(x, y - size * 1.05, w, size * 1.55, null, bg);
        const nd = nativeNum(L, n);
        g.text(String(n), x + 1, y, { size, bold: true, free: true, c: INK });
        if (nd && nd !== String(n)) st(g, nd, x + C.word - 1.5, y, { size: size * 0.9, align: 'right', c: GREY, bg });
        if (!e) return;
        const c = answer ? RED : INK;
        if (blankWord && !answer) return;
        stFit(g, e.w, x + C.word, y, (C.rom > 0 ? C.rom : C.say) - C.word - 2, { size, c, bg });
        if (C.rom > 0) stFit(g, romOf(e) || e.w, x + C.rom, y, C.say - C.rom - 2, { size: size * 0.95, c, bg });
        const sy = say(e);
        if (sy && sy !== e.w) stFit(g, sy, x + C.say, y, C.end - C.say - 1, { size: size * 0.9, italic: true, c: answer ? RED : GREY, bg });
      }
      function tableHead(g, L, x, y, w) {
        const C = cols(L, w), o = { size: 2.6, bold: true, c: GREY };
        tFit(g, 'Number', x + 1, y, C.word - 2, o); tFit(g, 'Word', x + C.word, y, (C.rom > 0 ? C.rom : C.say) - C.word - 2, o);
        if (C.rom > 0) tFit(g, 'In Latin letters', x + C.rom, y, C.say - C.rom - 2, o);
        tFit(g, 'Say it', x + C.say, y, C.end - C.say - 1, o);
        g.line(x, y + 1.2, x + w, y + 1.2, { c: '#aab7b8', w: 0.2 });
      }
      // numbers from..to in two columns filling the box
      function table(g, L, nums, x, y, w, h, maxLh, ncol) {
        ncol = ncol || 2;
        const gap = 6, cw = (w - gap * (ncol - 1)) / ncol, per = Math.ceil(nums.length / ncol), lh = Math.min(maxLh || 9, (h - 5) / per), size = Math.min(5.4, lh * 0.5);
        (ncol === 1 ? [0] : [0, 1]).forEach(ci => {
          const cx = x + ci * (cw + gap);
          tableHead(g, L, cx, y + 3, cw);
          nums.slice(ci * per, ci * per + per).forEach((n, i) => row(g, L, n, cx, y + 5 + lh * (i + 0.5) + size * 0.35, cw, size, i % 2 === 1));
        });
        return 5 + per * lh;
      }
      function structurePanel(g, P, A, y, L, col, maxLines) {
        const s = I18N.mark(loc(L.structure));
        if (!s) return y;
        y = boxTitle(g, A.x, y, A.w, T('How numbers work in {1}', lname(L)), col);
        let lines = M.wrapLines(g, s, A.w - 6, 3);
        if (maxLines && lines.length > maxLines) lines = lines.slice(0, maxLines);
        const h = lines.length * 4 + 4;
        g.rect(A.x, y, A.w, h, { c: col, w: 0.35 }, tint(col, 0.96));
        lines.forEach((ln, i) => st(g, ln, A.x + 3, y + 5 + i * 4, { size: 3, c: INK, bg: tint(col, 0.96) }));
        return y + h + 3;
      }
      function noteUnchecked(g, A, y, L) {
        if (L.checked !== false) return y;
        para(g, 'This language has no standard spelling: the spellings here are one common way to write the words.', A.x, y, A.w, { size: 2.6, lh: 3.3, c: GREY, italic: true });
        return y + 5;
      }

      function drawCount(g, P, A, local, info) {
        const L = langOf(P.clLang), col = P.clCol || '#117a65', to = +P.clTo || 10, page = info.pageIdx || 0;
        const key = P.clSheet === 'practice' && P.key && page === 1;
        if (!L) return '';
        if (P.clSheet === 'practice') return countPractice(g, P, A, L, col, to, key);
        // the full chart to 100 on pages 2 and 3
        if (to === 100 && page > 0) {
          const from = page === 1 ? 0 : page * 25 - 24, upto = page * 25;
          let y = langHead(g, P, A, T('Counting in {1}: {2} to {3}', lname(L), from, upto), L, false);
          y = legend(g, P, A, y, L);
          const nums = []; for (let n = from; n <= upto; n++) nums.push(n);
          table(g, L, nums, A.x, y, A.w, A.y + A.h - y, 11, 1);
          return '';
        }
        let y = langHead(g, P, A, T('Counting in {1}', lname(L)), L, false);
        y = noteUnchecked(g, A, y, L);
        y = structurePanel(g, P, A, y, L, col);
        y = legend(g, P, A, y, L);
        const bottom = A.y + A.h;
        if (to === 10) {
          const nc = 4, gap = 3.5, rows = 3, cw = (A.w - gap * (nc - 1)) / nc, ch = Math.min(64, (bottom - y - gap * (rows - 1)) / rows);
          for (let n = 0; n <= 10; n++) { const r = Math.floor(n / nc), c = n % nc; card(g, L, n, A.x + c * (cw + gap), y + r * (ch + gap), cw, ch, col); }
          return '';
        }
        if (to === 20) { const nums = []; for (let n = 0; n <= 20; n++) nums.push(n); table(g, L, nums, A.x, y, A.w, bottom - y, 15); return ''; }
        // to 100: the building blocks, then how bigger numbers are put together
        y = boxTitle(g, A.x, y, A.w, T('The building blocks'), col) + 2;
        const blocks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 60, 70, 80, 90, 100, 1000];
        const ex = [21, 35, 47, 58, 64, 99];
        const exH = 6.5 + 2 + ex.length * 7.5;
        y += table(g, L, blocks, A.x, y, A.w, bottom - y - exH - 4, 11) + 3;
        y = boxTitle(g, A.x, y, A.w, T('Putting them together'), col) + 2;
        ex.forEach((n, i) => row(g, L, n, A.x, y + 7.5 * (i + 0.5) + 1.5, A.w, 4, i % 2 === 1));
        return '';
      }
      function countPractice(g, P, A, L, col, to, key) {
        const rng = makeRng((+P.seed || 1) * 7919 + to * 31 + COUNT.indexOf(L)), N = +P.clN || 12;
        const pool = []; for (let n = (to === 10 ? 0 : 1); n <= to; n++) pool.push(n);
        for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
        const nums = []; while (nums.length < N) nums.push(pool[nums.length % pool.length]);
        let y = langHead(g, P, A, T('Counting in {1}: practice', lname(L)), L, key);
        y = noteUnchecked(g, A, y, L);
        const half = Math.ceil(N / 2), lh = Math.min(26, (A.y + A.h - y - 14) / half);
        // first half: read the word, write the number; second half: write how to say the number
        const sec = (title, yy) => { tFit(g, title, A.x, yy, A.w, { size: 3.6, bold: true, c: col }); return yy + 3; };
        let yy = sec('1. Read the word. Write the number.', y + 4);
        const cw = (A.w - 6) / 2;
        nums.slice(0, half).forEach((n, i) => {
          const e = L.n[String(n)], x = A.x + (i % 2) * (cw + 6), ry = yy + Math.floor(i / 2) * lh + lh * 0.55;
          if (!e) return;
          stFit(g, e.w, x, ry, cw * 0.48, { size: 5, bold: true });
          if (romOf(e)) stFit(g, romOf(e), x, ry + 4.6, cw * 0.48, { size: 3.4, c: GREY });
          g.text('=', x + cw * 0.52, ry, { size: 4, free: true, c: GREY });
          g.line(x + cw * 0.6, ry + 1, x + cw, ry + 1, { c: '#7f8c8d', w: 0.25 });
          if (key) g.text(String(n), x + cw * 0.63, ry, { size: 4.6, bold: true, c: RED, free: true });
        });
        yy += Math.ceil(half / 2) * lh + 4;
        yy = sec(isLatin(L) ? '2. Write the word for each number.' : '2. Write each number in Latin letters (or in its own script).', yy);
        nums.slice(half).forEach((n, i) => {
          const e = L.n[String(n)], x = A.x + (i % 2) * (cw + 6), ry = yy + Math.floor(i / 2) * lh + lh * 0.55;
          g.text(String(n), x, ry, { size: 5, bold: true, free: true, c: INK });
          g.text('=', x + cw * 0.18, ry, { size: 4, free: true, c: GREY });
          if (key && e) {
            stFit(g, e.w, x + cw * 0.28, ry, cw * 0.36, { size: 4.2, c: RED });
            if (romOf(e)) stFit(g, romOf(e), x + cw * 0.66, ry, cw * 0.34, { size: 3.6, c: RED });
          }
          g.line(x + cw * 0.26, ry + 1.6, x + cw, ry + 1.6, { c: '#7f8c8d', w: 0.25 });
        });
        return '';
      }

      /* ---------------- 495 everyday phrases ---------------- */
      const phrase = k => I18N.mark(loc(PHR[k]) || k);
      function phraseRow(g, P, L, k, x, y, w, h, col, band) {
        const e = L.p[k], bg = band ? tint(col, 0.94) : '#ffffff';
        g.rect(x, y, w, h, null, bg);
        const mw = w * 0.26, top = y + Math.min(7.5, h * 0.34);
        fit(g, phrase(k), x + 2, top, mw - 4, { size: 3.8, bold: true, c: col });
        if (!e) return;
        const px = x + mw, pw = w - mw - 2, rom = romOf(e), sy = say(e);
        const ws = stFit(g, e.w, px, top, rom ? pw * 0.5 : pw, { size: 5.4, bold: true, c: INK, bg });
        if (rom) stFit(g, rom, px + pw * 0.52, top, pw * 0.48, { size: Math.min(4.2, ws), c: INK, bg });
        let yy = top + 4.6;
        if (sy && sy !== e.w && sy !== rom) { stFit(g, sy, px, yy, pw, { size: 3.4, italic: true, c: GREY, bg }); yy += 4.2; }
        // word for word, the polite form, the English word children also use
        const bits = [], lit = loc(e.lit);
        if (lit && P.glLit !== false) bits.push(T('Word for word: {1}', I18N.mark(lit)));
        if (e.formal && P.glFormal !== false) bits.push(T('With adults: {1}', I18N.mark(e.formal + (e.formalNote ? ` (${loc(e.formalNote)})` : ''))));
        if (e.loan && e.loan.w) bits.push(T('Also heard: {1}', I18N.mark(e.loan.w + (e.loan.r && e.loan.r !== e.loan.w ? ` (${e.loan.r})` : ''))));
        if (bits.length && yy < y + h - 0.8) stFit(g, bits.join('    ·    '), px, Math.min(yy, y + h - 1.6), pw, { size: 2.9, c: GREY, bg });
      }
      function drawGreet(g, P, A, local, info) {
        const L = greetOf(P.glLang), col = P.glCol || '#a04000', page = info.pageIdx || 0;
        if (!L) return '';
        const key = P.glSheet === 'practice' && P.key && page === 1;
        const keys = KEYS.filter(k => L.p && L.p[k]);
        if (P.glSheet === 'practice') {
          let y = langHead(g, P, A, T('Everyday phrases in {1}: practice', lname(L)), L, key);
          tFit(g, 'Match each phrase to what it means: write its letter in the box.', A.x, y + 3, A.w, { size: 3.2, c: GREY });
          y += 8;
          const rng = makeRng((+P.seed || 1) * 104729 + GREET.indexOf(L));
          const order = keys.slice(); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
          const lh = Math.min(20, (A.y + A.h - y) / keys.length), lw = A.w * 0.42, rx = A.x + A.w * 0.5;
          keys.forEach((k, i) => {
            const ry = y + i * lh + lh * 0.55;
            g.text(`${i + 1}.`, A.x, ry, { size: 3.6, bold: true, free: true, c: GREY });
            fit(g, phrase(k), A.x + 7, ry, lw - 22, { size: 3.8, c: INK });
            g.rect(A.x + lw - 11, ry - 5, 8, 7, { c: '#7f8c8d', w: 0.3 }, '#ffffff');
            if (key) g.text(String.fromCharCode(65 + order.indexOf(k)), A.x + lw - 7, ry, { size: 4.4, bold: true, align: 'center', c: RED, free: true });
          });
          order.forEach((k, i) => {
            const e = L.p[k], ry = y + i * lh + lh * 0.55;
            g.text(`${String.fromCharCode(65 + i)}.`, rx, ry, { size: 3.6, bold: true, free: true, c: col });
            stFit(g, e.w, rx + 7, ry, A.w * 0.5 - 8, { size: 4.6, bold: true });
            const rom = romOf(e);
            if (rom) stFit(g, rom, rx + 7, ry + 4.4, A.w * 0.5 - 8, { size: 3, c: GREY });
          });
          return '';
        }
        let y = langHead(g, P, A, T('Everyday phrases in {1}', lname(L)), L, false);
        tFit(g, 'What friends say to each other: at school, at play and in passing.', A.x + A.w / 2, y + 2, A.w, { size: 3.2, italic: true, align: 'center', c: GREY });
        y += 5;
        y = legend(g, P, A, y, L);
        const h = (A.y + A.h - y) / keys.length;
        keys.forEach((k, i) => phraseRow(g, P, L, k, A.x, y + i * h, A.w, h, col, i % 2 === 0));
        return '';
      }

      /* ---------------- 496 one phrase (or 1 to 10) in every language ---------------- */
      function drawWorld(g, P, A) {
        const col = P.gwCol || '#1f618d', what = P.gwWhat || 'hello';
        if (what === 'count') {
          let y = head(g, P, A, 'Counting to 10 around the world', 'The numbers 1 to 10, written in Latin letters', true);
          const langs = COUNT, nameW = A.w * 0.16, cw = (A.w - nameW) / 10, lh = Math.min(11, (A.y + A.h - y - 6) / langs.length);
          for (let n = 1; n <= 10; n++) g.text(String(n), A.x + nameW + cw * (n - 0.5), y + 3, { size: 3.4, bold: true, align: 'center', free: true, c: col });
          y += 5;
          langs.forEach((L, i) => {
            const ry = y + i * lh + lh * 0.62, bg = i % 2 ? '#f4f6f7' : '#ffffff';
            if (i % 2) g.rect(A.x, y + i * lh, A.w, lh, null, bg);
            fit(g, lname(L), A.x + 1, ry, nameW - 2, { size: 2.9, bold: true, c: INK });
            for (let n = 1; n <= 10; n++) { const e = L.n[String(n)]; if (e) stFit(g, romOf(e) || e.w, A.x + nameW + cw * (n - 0.5), ry, cw - 1.2, { size: 2.8, align: 'center', c: INK, bg }); }
          });
          return '';
        }
        let y = head(g, P, A, T('"{1}" around the world', phrase(what)), 'How friends say it in 22 languages', true);
        const nameW = A.w * 0.2, wW = A.w * 0.3, rW = A.w * 0.25, langs = GREET, lh = (A.y + A.h - y - 6) / langs.length;
        const o = { size: 2.7, bold: true, c: GREY };
        tFit(g, 'Language', A.x + 1, y + 3, nameW - 2, o); tFit(g, 'Written', A.x + nameW, y + 3, wW - 2, o);
        tFit(g, 'In Latin letters', A.x + nameW + wW, y + 3, rW - 2, o); tFit(g, 'Say it', A.x + nameW + wW + rW, y + 3, A.w - nameW - wW - rW, o);
        y += 5;
        langs.forEach((L, i) => {
          const e = L.p[what], ry = y + i * lh + lh * 0.62, bg = i % 2 ? tint(col, 0.94) : '#ffffff';
          if (i % 2) g.rect(A.x, y + i * lh, A.w, lh, null, bg);
          fit(g, lname(L), A.x + 1, ry, nameW - 2, { size: 3, bold: true, c: INK });
          if (!e) return;
          stFit(g, e.w, A.x + nameW, ry, wW - 2, { size: 4.2, c: INK, bg });
          if (romOf(e)) stFit(g, romOf(e), A.x + nameW + wW, ry, rW - 2, { size: 3.2, c: INK, bg });
          if (say(e) && say(e) !== e.w) stFit(g, say(e), A.x + nameW + wW + rW, ry, A.w - nameW - wW - rW - 1, { size: 3, italic: true, c: GREY, bg });
        });
        return '';
      }

      /* ---------------- the templates ---------------- */
      const optsOf = list => list.map(L => [L.id, cap((L.name && L.name.en) || L.id)]);
      const keyPages = P => (P.key ? 2 : 1);
      defTemplate(494, 'count-languages', 'Counting in other languages', CAT,
        'Learn to count to 10, 20 or 100 in one of the world\'s most spoken languages (Mandarin, Hindi, Arabic, Japanese, Swahili and more, as well as English, French and Spanish): each number in its own script, in Latin letters and with a respelling that shows how to say it, how the language builds its numbers, and practice with an answer key.',
        [pSel('clLang', 'Language', 'ja', optsOf(COUNT)),
          pSel('clSheet', 'Sheet', 'learn', [['learn', 'Learn the numbers'], ['practice', 'Practice']], { rebuild: true }),
          pSel('clTo', 'Count to', '10', [['10', '10'], ['20', '20'], ['100', '100']]),
          ...[pSel('clN', 'Questions', '12', [['8', '8'], ['12', '12'], ['16', '16'], ['20', '20']]), pInt('seed', 'Shuffle number (new questions)', 1, 1, 9999),
            pBool('key', 'Answer key on a second page', true)].map(p => Object.assign(p, { on: P => P.clSheet === 'practice' })),
          pCol('clCol', 'Colour', '#117a65')],
        drawCount, { pages: P => (P.clSheet === 'practice' ? keyPages(P) : (+P.clTo === 100 ? 5 : 1)) });
      defTemplate(495, 'phrases-languages', 'Everyday phrases in other languages', CAT,
        'Hi, bye, please, thank you, yes, no, how are you and more: eleven everyday phrases the way friends say them, in one of 22 languages (including Quebec French), each in its own script, in Latin letters and with a respelling that shows how to say it, with the polite form for adults; and a matching practice sheet with an answer key.',
        [pSel('glLang', 'Language', 'ja', optsOf(GREET)),
          pSel('glSheet', 'Sheet', 'card', [['card', 'Phrase sheet'], ['practice', 'Matching practice']], { rebuild: true }),
          ...[pBool('glFormal', 'Show the polite form for adults', true), pBool('glLit', 'Show the word-for-word meaning', true)].map(p => Object.assign(p, { on: P => P.glSheet === 'card' })),
          ...[pInt('seed', 'Shuffle number (new order)', 1, 1, 9999), pBool('key', 'Answer key on a second page', true)].map(p => Object.assign(p, { on: P => P.glSheet === 'practice' })),
          pCol('glCol', 'Colour', '#a04000')],
        drawGreet, { pages: P => (P.glSheet === 'practice' ? keyPages(P) : 1) });
      defTemplate(496, 'world-languages', 'Around the world: one phrase in 22 languages', CAT,
        'One everyday phrase (hi, thank you, goodbye and others) in all 22 languages side by side, each in its own script, in Latin letters and with a respelling; or the numbers 1 to 10 in all of them.',
        [pSel('gwWhat', 'Show', 'hello', [...KEYS.map(k => [k, (PHR[k] && PHR[k].en) || k]), ['count', 'The numbers 1 to 10']]),
          pCol('gwCol', 'Colour', '#1f618d')],
        drawWorld);
      alsoIn('Teaching: social studies and languages', ['count-languages', 'phrases-languages', 'world-languages']);
      alsoIn('Maths, science & technical', ['count-languages']);
      return { st, sw, plain };
    })();
