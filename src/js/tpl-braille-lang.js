    /**
     * ============================================================================
     * V11.2: FRENCH AND SPANISH BRAILLE, uncontracted, for the braille and tactile sheets, the braille labels, the braille files and the 3D prints.
     * Sources, for the facts only:
     *   French   Code braille français uniformisé pour la transcription des textes imprimés, Quebec edition, May 2008: tables 1, 2, 2a and 3; capitals 1.1, numbers 1.3,
     *            spaces 1.5, quotation marks 1.6, raised signs 1.9
     *            https://www2.banq.qc.ca/documents/services/services_specialises/services_adaptes/CBFU.pdf
     *   Spanish  Comisión Braille Española (ONCE), Documento técnico B 2: Signografía básica, version 4, 2026: chapters 4 to 8, 12, 13 and 14
     *            https://www.once.es/servicios-sociales/braille/comision-braille-espanola/documentos-tecnicos/documentos-tecnicos-relacionados-con-el-braille/documentos/b2-signografia-basica-de-las-lenguas-cooficiales-espanolas-v4-2026-01-22.pdf
     *
     * brHow(P)               the braille of a sheet: 'en', 'fr', 'fr#' (French with the numbers of Louis Braille) or 'es'. A sheet without the setting is in English braille
     * brTranslate(text, grade2, how) in tpl-braille.js comes here for 'fr', 'fr#' and 'es'; the English there is as it always was
     *
     * Choices where the books leave room:
     *   French   A word in capitals has 46-46, four words or more have 25-46 and 46, as in the full code. A space inside a number is dot 3 only between groups of three digits, in five
     *            groups of two (telephone) and before a fraction: other numbers with spaces between them stay apart. Quotation marks are 2356 on every level, as in basic braille.
     *   Spanish  A word in capitals has 46-46 before its first letter, one of the two ways in the book. Roman numbers are not guessed: they are words in capitals. A point or comma in a
     *            number is dot 2 (decimals); a point before exactly three digits, or several of the same with three digits after each, are dot 3 (thousands). The plain $ is 456-234.
     *   Both     A letter with an accent that the code does not have is written without the accent (brPlain says which); a sign it does not have is left out (brKnown).
     * ============================================================================
     */
    const BR_REAL = { p: 2.5, cell: 6.2, line: 10, r: 0.72 };
    const brMask = s => String(s).split('').reduce((m, d) => m | (1 << (+d - 1)), 0);
    const brDotsText = m => [1, 2, 3, 4, 5, 6].filter(d => m & (1 << (d - 1))).join('-') || 'none';
    const brMirror = m => ((m & 7) << 3) | ((m >> 3) & 7); // dots 1-2-3 swap with 4-5-6: the back of the page on a slate
    const brUni = m => String.fromCharCode(0x2800 + m);
    const BR_LET = {};
    'a1 b12 c14 d145 e15 f124 g1245 h125 i24 j245'.split(' ').forEach((t, i) => {
      const m = brMask(t.slice(1)); BR_LET[t[0]] = m; BR_LET['klmnopqrst'[i]] = m | 4;
      if (i < 5) BR_LET['uvxyz'[i]] = m | 4 | 32;
    });
    BR_LET.w = brMask('2456');
    const BR = { cap: 32, num: brMask('3456'), g1: brMask('56') };
    const BR_LANGS = {};
    // A replace that also looks at what stands before a match. Older Safari cannot read the sign for that in a pattern, and then the whole app stays blank.
    const brReplace = (text, find, before, change) => { const here = new RegExp(find.source, find.flags + 'y'); let out = '', at = 0; while (at < text.length) { here.lastIndex = at; const hit = before.test(text.slice(Math.max(0, at - 2), at)) ? null : here.exec(text), took = hit ? hit[0] : String.fromCodePoint(text.codePointAt(at)); out += hit ? change(...hit) : took; at += took.length; } return out; };
    (() => {
      const cells = text => text.split('-').map(brMask), signs = (text, base) => { const all = Object.assign({}, base); text.trim().split(/\s+/).forEach(pair => { const sign = [...pair][0]; all[sign] = cells(pair.slice(sign.length)); }); return all; };
      const letters = text => { const all = {}; Object.keys(BR_LET).forEach(sign => { all[sign] = [BR_LET[sign]]; }); return signs(text, all); };
      BR_LANGS.fr = {
        abc: 'abcdefghijklmnopqrstuvwxyz', accents: 'éàèùçâêîôûëïüœ', cap: [40], num: [32],
        let: letters('é123456 à12356 è2346 ù23456 ç12346 â16 ê126 î146 ô1456 û156 ë1246 ï12456 ü1256 œ246 ñ45-1345 ã45-1'),
        // ñ and ã: the book makes these two in an example (1.12), for a text that needs them
        punct: signs(`,2 ;23 :25 .256 ?26 !235 "2356 «2356 »2356 “2356 ”2356 „2356 (236 )356 '3 ’3 /34 @345 -36 ‑36 –36-36 —36-36 …256-256-256 [45-236 ]356-12 {6-6-236 }356-3-3 ©5-14 °5-135 §5-1234 ®5-1235 ™5-2345
          &5-123456 <5-126 >5-345 ~5-26 *5-35 \\5-34 #5-3456 %5-346 ‰5-346-346 _5-36 ¢45-14 €45-15 £45-123 $45-234 ¥45-13456 ≤45-126 ≥45-345`),
        digits: ['3456', '16', '126', '146', '1456', '156', '1246', '12456', '1256', '246'].map(brMask),
        chart: [',', ';', ':', '.', '?', '!', '’', '-', '–', '…', '« »', '(', ')', '/', '@', '&', '%', '$', '€', '°', '*', '#', '+', '−', '×', '÷', '='], check: ['.', ',', '?', '!', '’', '-', ':', ';', '« »'],
      };
      BR_LANGS.es = {
        abc: 'abcdefghijklmnñopqrstuvwxyz', accents: 'áéíóúü', cap: [40], num: [60],
        let: letters('á12356 é2346 í34 ó346 ú23456 ü1256 ñ12456 ç12346'),
        punct: signs(`.3 ,2 ;23 :25 …3-3-3 ¿26 ?26 ¡235 !235 "236 «236 »236 “236 ”236 „236 ‘6-236 (126 )345 -36 ‑36 –36-36 —36-36 '3 ’3 /6-2 \\5-3 *35 [12356 ]23456 {5-123 }456-2 <5-13 >46-2 |456 @5 &6-12346 %456-356
          ‰456-356-356 +235 −36 ±235-25-36 ×236 ÷256 =2356 °356 §346 $456-234 €456-15 £5-2346 ¢45-14 ¥456-13456 ©126-46-14-345 ®126-46-1235-345 #3456`),
        digits: [...'jabcdefghi'].map(sign => BR_LET[sign]), low: ['356', '2', '23', '25', '256', '26', '235', '2356', '236', '35'].map(brMask),
        chart: ['.', ',', ';', ':', '…', '¿ ?', '¡ !', '« »', '(', ')', '-', '—', '’', '/', '@', '&', '%', '$', '€', '°', '*', '#', '+', '−', '×', '÷', '='], check: ['.', ',', '¿ ?', '¡ !', '-', ':', ';', '« »'],
      };
      const TIMES = { '+': '235', '−': '36', '×': '35', '÷': '25', '=': '2356' }; // arithmetic signs of the French code: read as such only behind dot 6
      Object.keys(TIMES).forEach(sign => { TIMES[sign] = brMask(TIMES[sign]); BR_LANGS.fr.punct[sign] = [32, TIMES[sign]]; });
      const IN = '\ue000', OUT = '\ue001'; // a space inside a number (dot 3), a space that is not written
      const FRAC = { '½': [1, 2], '¼': [1, 4], '¾': [3, 4], '⅓': [1, 3], '⅔': [2, 3], '⅕': [1, 5], '⅖': [2, 5], '⅗': [3, 5], '⅘': [4, 5], '⅙': [1, 6], '⅚': [5, 6], '⅛': [1, 8], '⅜': [3, 8], '⅝': [5, 8], '⅞': [7, 8] };
      const RAISED = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', 'ᵉ': 'e', 'ʳ': 'r', 'ˢ': 's', 'ᵈ': 'd', 'ᵐ': 'm', 'ⁿ': 'n', 'º': 'o', 'ª': 'a' };
      const isLetter = sign => /\p{L}/u.test(sign) && !RAISED[sign], isUp = sign => isLetter(sign) && sign !== sign.toLowerCase(), isDigit = sign => sign >= '0' && sign <= '9';
      // The letter as the code writes it: { low, cells }, plain when its accent had to go; null for a letter of another alphabet
      const letter = (code, sign) => { const low = sign.toLowerCase(); if (code.let[low]) return { low, cells: code.let[low] }; const plain = { æ: 'ae', œ: 'oe', ß: 'ss', ø: 'o', ł: 'l', đ: 'd' }[low] || low.normalize('NFD')[0]; return [...plain].every(one => code.let[one]) ? { low, cells: [...plain].flatMap(one => code.let[one]), plain } : null; };
      const wordsOf = text => text.split(/\s+/).filter(Boolean), shown = word => word.split(IN).join(' ').split(OUT).join(' ');
      // 36 000 and 1 234 567, but not 1 2 3 500 3055
      const grouped = line => brReplace(line, /(\d{1,3})((?: \d{3})+)(?!\d| \d)/, /[\d.,]$|\d $/, (all, first, rest) => first + rest.split(' ').join(IN));

      /* ---------------- French ---------------- */
      function french(line, louis) {
        const code = BR_LANGS.fr;
        line = brReplace(grouped(line.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/\.\.\./g, '…').replace(/‘([^’]*)’(?!\p{L})/gu, '“$1”')), /\d\d(?: \d\d){4}(?!\d| \d)/, /[\d ]$/, all => all.split(' ').join(IN)).replace(/(\d) (?=[½¼¾⅓-⅞])/g, '$1' + IN);
        line = line.replace(/([\d)%⁰¹²³⁴-⁹]) ([+\-−×÷=]) (?=[\d(])/g, `$1${OUT}$2${OUT}`).replace(/(\d) : (?=\d+ ?=|\d+\ue001=)/g, `$1${OUT}:${OUT}`);
        line = line.replace(/(\S) +(?=[,;:?!…»)\]}”]|\.(?!\d))/g, '$1' + OUT).replace(/([«([{“]) +(?=\S)/g, '$1' + OUT);
        const words = wordsOf(line), all = words.map(word => { const own = [...word].filter(isLetter); return { own, caps: own.length > 0 && own.every(isUp) }; }), way = words.map((word, i) => (all[i].caps ? 'word' : ''));
        // four words or more in capitals, one after the other: a sign before the first and one before the last. Loose letters alone (A B C D) are no such passage
        for (let from = 0; from < words.length;) {
          let to = from; while (to < words.length && (all[to].caps || !all[to].own.length)) to++;
          const mine = []; for (let i = from; i < to; i++) if (all[i].caps) mine.push(i);
          if (mine.length > 3 && mine.some(i => all[i].own.length > 1)) mine.forEach((at, i) => { way[at] = !i ? 'first' : i === mine.length - 1 ? 'last' : 'middle'; });
          from = Math.max(to, from + 1);
        }
        return words.map((word, i) => ({ print: shown(word), cells: frenchWord(code, word, way[i], louis) }));
      }
      function frenchWord(code, word, way, louis) {
        const list = [...word], out = [], before = {}, places = list.map((sign, i) => i).filter(i => isLetter(list[i])), ups = places.filter(i => isUp(list[i])), numbers = list.some(isDigit);
        // capitals: before[i] are the signs in front of letter i
        if (way === 'first') before[places[0]] = [18, 40]; else if (way === 'last') before[places[0]] = [40];
        else if (way === 'word' && !numbers) before[places[0]] = ups.length > 1 ? [40, 40] : [40];
        else if (way !== 'middle') {
          const runs = []; ups.forEach(i => { const run = runs[runs.length - 1]; if (run && run[run.length - 1] === i - 1) run.push(i); else runs.push([i]); });
          runs.forEach(run => { const end = run[run.length - 1], stop = list.slice(end + 1).findIndex(sign => isLetter(sign) || RAISED[sign]), last = stop < 0 || !!RAISED[list[end + 1 + stop]]; // the group of capitals at the end of the word, or before a raised ending
            if (last && run.length > (numbers ? 2 : 1)) before[run[0]] = [40, 40]; else run.forEach(i => { before[i] = [40]; }); });
        }
        // on: a number sign is in force; again: a capital came after it, so the next digits get it once more
        const mark = louis ? 60 : 32, digits = louis ? BR_LANGS.es.digits : code.digits; let on = false, again = false;
        const digit = sign => { if (!on || again) out.push(mark); on = true; again = false; out.push(digits[+sign]); };
        const times = sign => { if (louis || !on) out.push(32); on = !louis; again = false; out.push(TIMES[sign]); };
        const write = sign => {
          const one = letter(code, sign); if (!one) return false;
          if (on && one.cells.length === 1 && digits.includes(one.cells[0])) { out.push(48); on = false; } // after a number this letter would be read as a digit
          return one;
        };
        list.forEach((sign, i) => {
          if (sign === OUT) return; if (sign === IN) { out.push(4); return; }
          if (isDigit(sign)) { digit(sign); return; }
          if (FRAC[sign]) { digit(FRAC[sign][0]); out.push(...code.punct['/']); digit(FRAC[sign][1]); return; }
          if (RAISED[sign]) { if (!RAISED[list[i - 1]]) out.push(8); if (isDigit(RAISED[sign])) digit(RAISED[sign]); else { const one = write(RAISED[sign]); out.push(...one.cells); } return; }
          if (isLetter(sign)) { const one = write(sign); if (!one) return; if (before[i]) out.push(...before[i]); if (isUp(sign)) again = true; out.push(...one.cells); return; }
          if (TIMES[sign] || (sign === '-' && !on && isDigit(list[i + 1] || '') && !/[\p{L}\d]/u.test(list[i - 1] || ''))) { times(sign === '-' ? '−' : sign); return; }
          if (code.punct[sign]) out.push(...code.punct[sign]);
        });
        return out;
      }

      /* ---------------- Spanish ---------------- */
      function spanish(line) {
        const code = BR_LANGS.es; let inner = false;
        // O.N.U.: the points of an abbreviation in capitals are not written
        line = brReplace(grouped(line.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/\.\.\./g, '…')), /(?:\p{Lu}\.){2,}/u, /[\p{L}.]$/u, all => all.split('.').join('\ue002'));
        return wordsOf(line).map(word => {
          const out = [], print = shown(word).split('\ue002').join('.'), list = [...word]; let on = false; // on: digits go on without a new number sign
          const start = () => { if (!on) out.push(60); on = true; };
          if (/^[a-j]\d/.test(word)) start(); // b1: the number sign stands before the letter
          for (let i = 0; i < list.length;) {
            const sign = list[i], rest = list.slice(i).join('');
            if (isDigit(sign)) {
              const order = /^(\d+)(?:\.?([ºª])|\.?(er|ᵉʳ)(?!\p{L}))/u.exec(rest);
              if (order) { start(); [...order[1]].forEach(one => out.push(code.low[+one])); out.push(...(order[2] ? code.let[RAISED[order[2]]] : code.let.r)); on = false; i += [...order[0]].length; continue; }
              const all = /^\d+(?:[.,’'\ue000]\d+)*/.exec(rest)[0], parts = all.split(/[.,’'\ue000]/), marks = all.match(/[.,’'\ue000]/g) || []; start();
              const three = n => parts.slice(1, n + 1).every(part => part.length === 3) && parts[0].length < 4 && parts[0] !== '0' && marks.slice(0, n).every(one => one === marks[0]);
              const last = marks.length - 1, kind = marks.map((one, n) => { if (one === IN) return 4; if (marks.length > 1) return three(marks.length) || (n < last && marks[last] !== marks[0] && three(last)) || (one === '.' && !(n === last && three(last))) ? 4 : 2; return one === '.' && three(1) ? 4 : 2; });
              parts.forEach((part, n) => { if (n) out.push(kind[n - 1]); [...part].forEach(one => out.push(code.digits[+one])); }); i += all.length; continue;
            }
            if (FRAC[sign]) { const [up, down] = FRAC[sign]; on = false; start(); out.push(code.digits[up], code.low[down]); on = false; i++; continue; }
            if (isLetter(sign)) {
              let to = i; while (to < list.length && isLetter(list[to])) to++; const run = list.slice(i, to), caps = run.length > 1 && run.every(isUp); if (caps) out.push(40, 40);
              run.forEach(one => { const own = letter(code, one); if (!own) return; if (isUp(one)) { if (!caps) out.push(40); on = false; } else if (on && 'abcdefghij'.includes(own.low)) out.push(16); out.push(...own.cells); });
              i = to; continue;
            }
            i++; if (sign === '\ue002' || sign === OUT) continue; on = false; if (sign === IN) { out.push(4); continue; }
            if (RAISED[sign]) { if (isDigit(RAISED[sign])) { start(); out.push(code.digits[+RAISED[sign]]); on = false; } else out.push(...code.let[RAISED[sign]]); continue; }
            if (sign === '‘') inner = true; if (sign === '’' && inner && !isLetter(list[i] || '')) { inner = false; out.push(...code.punct['‘']); continue; }
            if (code.punct[sign]) out.push(...code.punct[sign]);
          }
          return { print, cells: out };
        });
      }

      BR_LANGS.words = (line, how) => (how === 'es' ? spanish(line) : french(line, how === 'fr#'));
      BR_LANGS.knows = (sign, how) => { const code = BR_LANGS[how.slice(0, 2)]; return /[\s\d]/.test(sign) || !!(isLetter(sign) ? letter(code, sign) : code.punct[sign] || FRAC[sign] || RAISED[sign]); };
      BR_LANGS.plain = (sign, how) => isLetter(sign) && !!(letter(BR_LANGS[how.slice(0, 2)], sign) || {}).plain;
    })();

    /* ---------------- the setting, and what follows from it ---------------- */
    const brLangOf = P => (!P || !P.brCode ? 'en' : P.brCode === 'auto' ? (BR_LANGS[langNow()] ? langNow() : 'en') : P.brCode);
    const brHow = P => { const lang = brLangOf(P); return lang === 'fr' && P.brDigits === 'sign' ? 'fr#' : lang; };
    const brTwo = P => P.grade === 'g2' && brLangOf(P) === 'en';
    // Words of the sheet itself in the language of the braille (a title that is written in braille)
    const brSay = (P, text) => I18N.withLang(brLangOf(P), () => TX(text));
    // A text setting that still has its first text: that text in the language of the braille
    function brFirst(P, key, first) { const now = P[key] == null ? '' : String(P[key]); if (brLangOf(P) === 'en' && langNow() === 'en') return now; return ['en', 'fr', 'es'].some(lang => I18N.withLang(lang, () => I18N.asTyped(first)) === now) || now === first ? I18N.withLang(brLangOf(P), () => I18N.asTyped(first)) : now; }
    // The letters: one after the other, those with accents, and the cells of one
    const brAbc = P => (BR_LANGS[brLangOf(P)] || { abc: 'abcdefghijklmnopqrstuvwxyz' }).abc, brAcc = P => (BR_LANGS[brLangOf(P)] || { accents: 'éèêëàâçîïôùûüñ' }).accents;
    const brLetter = (P, sign) => { const code = BR_LANGS[brLangOf(P)]; if (code) return code.let[sign] || []; if (BR_LET[sign]) return [BR_LET[sign]]; const words = brTranslate(sign, false); return words.length ? words[0].cells : []; };
    const brNumber = (P, n) => brTranslate(String(n), false, brHow(P))[0].cells, brCapital = P => (BR_LANGS[brLangOf(P)] || { cap: [BR.cap] }).cap, brNumSign = P => (brHow(P) === 'fr' ? [32] : [BR.num]);
    // Print beside the braille, in the language of the braille: not translated again on a page in another one
    const brKeep = (P, words) => { if (langNow() !== 'en' || brLangOf(P) !== 'en') words.forEach(one => { if (one.print) I18N.mark(one.print); }); return words; };
    // What the braille of a text could not say, for the line under a sheet: '' or a sentence
    function brLacks(P, words) {
      const how = brHow(P); if (how === 'en') return ''; const all = [...new Set(words.flatMap(one => (one.br ? [] : [...String(one.print).normalize('NFC')])))], none = all.filter(sign => !brKnown(sign, how)), plain = all.filter(sign => BR_LANGS.plain(sign, how));
      return (none.length ? ' ' + TX('This braille has no dots for: {1}', none.join(' ')) + '.' : '') + (plain.length ? ' ' + TX('Written without the accent: {1}', plain.join(' ')) + '.' : '');
    }
    const BR_CODE = [
      Object.assign(pSel('brCode', 'Braille of', 'auto', [['auto', 'The language of the app'], ['en', 'English (Unified English Braille)'], ['fr', 'French (code of Quebec and France)'], ['es', 'Spanish (code of ONCE)']]), { rebuild: true }),
      Object.assign(pSel('brDigits', 'Numbers in French braille', 'point', [['point', 'With dot 6, as in books'], ['sign', 'With the number sign, as on signs and packages']]), { on: P => brLangOf(P) === 'fr' }),
    ];
    const BR_GRADE = Object.assign(pSel('grade', 'Braille code', 'g1', [['g1', 'UEB grade 1: every letter spelled out (for beginners)'], ['g2', 'UEB grade 2: with contractions, as most books use']]), { on: P => brLangOf(P) === 'en' });
    // Word lists of all three languages; the first choice is the first list in the language of the braille
    const BR_LISTS = [['auto', 'The first list in the language of the braille']].concat(WORD_LIST_OPTS, WORD_LISTS_FR.map(one => [one[0], one[1]]), WORD_LISTS_ES.map(one => [one[0], one[1]]));
    const brListed = P => (P.list === 'auto' ? Object.assign({}, P, { list: { en: 'dolch-pp', fr: WORD_LISTS_FR[0][0], es: WORD_LISTS_ES[0][0] }[brLangOf(P)] }) : P.list === 'custom' ? Object.assign({}, P, { words: brFirst(P, 'words', BR_OWN_WORDS) }) : P);
    const BR_OWN_WORDS = (WORD_PARAMS.find(p => p.k === 'words') || {}).def;
    const BR_WORDS = WORD_PARAMS.map(p => (p.k === 'list' ? Object.assign({}, p, { def: 'auto', options: BR_LISTS }) : p.k === 'skip' ? Object.assign({}, p, { words: P => wordsBase(brListed(P)) }) : p));
    const brWordsFor = P => I18N.withLang(brLangOf(P), () => wordsFor(brListed(P)));
