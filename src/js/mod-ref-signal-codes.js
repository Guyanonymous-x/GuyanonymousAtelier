    // V10.1, reference sheet 26 of 50: phonetic alphabet, Morse code, signal flags and semaphore. Pages opened on 2026-12-22: ised-isde.canada.ca (RIC-21 and RIC-22 with their French versions CIR-21 and CIR-22: how each letter and number is said, radio words, Mayday, Pan Pan), itu.int (Recommendation ITU-R M.1677-1: Morse signs and spacing), en.wikipedia.org (Morse code; SOS; Flag semaphore; International maritime signal flags; International Code of Signals), fr.wikipedia.org (Code international des signaux maritimes; Alphabet sémaphore), boe.es (Real Decreto 57/2002, Reglamento de Circulación Aérea, 10.5.2.1.4.8, opened 2026-12-23: the Spanish radio words Cambio, Terminado, Recibido, Comprendido, Afirmo, Negativo, Repita, Repito, Corrección, Espere), es.wikipedia.org (Alfabeto radiofónico; Código internacional de señales), itu.int (Recommendation ITU-R M.1171 in Spanish: cambio, terminado, recibido, espere, aquí), regulatorylibrary.caa.co.uk (radio words). Pictures compared: letter flags on Wikipedia, crwflags.com and anbg.gov.au; number and repeat pennants on Wikipedia and anbg.gov.au; semaphore on Wikipedia and etc.usf.edu, and with the words of anbg.gov.au (whose I repeats its K, a slip)
    (() => {
      // i18n-skip-start
      const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], DIGITS = [...'1234567890'];
      const WORDS = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
      const SAID = {
        en: 'AL fah|BRAH voh|CHAR lee|DELL tah|ECK oh|FOKS trot|GOLF|hoh TELL|IN dee ah|JEW lee ETT|KEY loh|LEE mah|MIKE|no VEM ber|OSS cah|pah PAH|keh BECK|ROW me oh|see AIR rah|TANG go|YOU nee form|VIK tah|WISS key|ECKS ray|YANG key|ZOO loo',
        fr: 'AL fah|BRA vo|TCHAR li|DEL tah|ÈK o|FOX trott|GOLF|ho TÈLL|IN di ah|DJOU li ÈTT|KI lo|LI mah|MAÏK|no VÈMM ber|OSS kar|pah PAH|ké BÈK|RO mio|si ÈR rah|TANG go|YOU ni form|VIK tar|OUISS ki|ÈKSS ré|YANG ki|ZOU lou',
        es: 'AL fa|BRA vo|CHA li|DEL ta|E co|FOKS trot|GOLF|jo TEL|IN dia|YU li ET|KI lo|LI ma|MAIK|no VEM ba|OS ka|pa PA|ke BEK|RO mio|si E rra|TAN go|YU ni form|VIK ta|UIS ki|EKS rey|YAN ki|ZU lu',
      };
      const COUNT = { en: 'WUN|TOO|TREE|FOW er|FIFE|SIX|SEV en|AIT|NIN er|ZE ro', fr: 'UN|DEU|TROI|CA tre|CINQ e|SIS e|SET e|UIT e|NEUF e|ZÉ ro', es: 'UNO|DOS|TRES|CUATRO|CINCO|SEIS|SIETE|OCHO|NUEVE|CERO' };
      const DOTS = '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(' '), DOTS9 = '.---- ..--- ...-- ....- ..... -.... --... ---.. ----. -----'.split(' ');
      const tongue = () => (SAID[I18N.cur] ? I18N.cur : 'en'), INKS = '#1b2a41';
      const n2 = v => +(+v).toFixed(2);
      const morse = (code, x, y, unit) => { let at = x, out = ''; [...code].forEach(mark => { const long = mark === '-' ? 3 : 1; out += `<rect x="${n2(at)}" y="${n2(y - unit / 2)}" width="${n2(long * unit)}" height="${n2(unit)}" rx="${n2(unit / 2)}" fill="${INKS}"/>`; at += (long + 1) * unit; }); return out; };
      const morseWide = (code, unit) => ([...code].reduce((sum, mark) => sum + (mark === '-' ? 4 : 2), 0) - 1) * unit;

      // ---- signal flags: colour numbers 0 white, 1 red, 2 blue, 3 yellow, 4 black; every piece: [colour, outline, places for its number] ----
      const TINT = ['#ffffff', '#d3202c', '#1c50a8', '#f8d21c', '#1a1a1a'];
      const poly = pts => 'M' + pts.map(p => n2(p[0]) + ' ' + n2(p[1])).join('L') + 'Z', rect = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), S = 24;
      const across = colours => colours.map((c, i) => { const h = S / colours.length; return [c, rect(0, i * h, S, (i + 1) * h), [[12, (i + 0.5) * h]]]; });
      const upright = colours => colours.map((c, i) => { const w = S / colours.length; return [c, rect(i * w, 0, (i + 1) * w, S), [[(i + 0.5) * w, 12]]]; });
      const disc = (c, x, y, r) => [c, `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`, [[x, y]]];
      const quarters = q => [[q[0], rect(0, 0, 12, 12), [[6, 6]]], [q[1], rect(12, 0, 24, 12), [[18, 6]]], [q[2], rect(0, 12, 12, 24), [[6, 18]]], [q[3], rect(12, 12, 24, 24), [[18, 18]]]];
      const cross = (field, bar) => [[field, rect(0, 0, S, S), [[4.8, 4.8], [19.2, 4.8], [4.8, 19.2], [19.2, 19.2]]], [bar, poly([[9.6, 0], [14.4, 0], [14.4, 9.6], [24, 9.6], [24, 14.4], [14.4, 14.4], [14.4, 24], [9.6, 24], [9.6, 14.4], [0, 14.4], [0, 9.6], [9.6, 9.6]]), [[12, 12]]]];
      const saltire = (field, bar) => { const w = 3.4; return [[field, rect(0, 0, S, S), [[12, 3.6], [12, 20.4], [3.6, 12], [20.4, 12]]], [bar, poly([[0, 0], [w, 0], [12, 12 - w], [24 - w, 0], [24, 0], [24, w], [12 + w, 12], [24, 24 - w], [24, 24], [24 - w, 24], [12, 12 + w], [w, 24], [0, 24], [0, 24 - w], [12 - w, 12], [0, w]]), [[12, 12]]]]; };
      const block = (field, inner, size) => [[field, rect(0, 0, S, S), [[12, (12 - size) / 2]]], [inner, rect(12 - size, 12 - size, 12 + size, 12 + size), [[12, 12]]]];
      const stripes = () => { const out = [], step = S / 5; for (let i = 0; i < 10; i++) { const a = i * step, b = (i + 1) * step, cut = v => (v <= S ? [[v, 0], [0, v]] : [[S, v - S], [v - S, S]]), p = cut(a), q = cut(b); const pts = a < S && b > S ? [p[0], [S, 0], q[0], q[1], [0, S], p[1]] : i === 4 ? [p[0], [S, 0], [0, S], p[1]] : [p[0], q[0], q[1], p[1]]; const mid = (a + b) / 4; out.push([i % 2 ? 1 : 3, poly(pts), [i < 2 || i > 7 ? [mid, mid] : [mid + (i % 2 ? 4 : -4), mid - (i % 2 ? 4 : -4)]]]); } return out; };
      const FLAG = {
        A: { wide: 34, parts: [[0, rect(0, 0, 17, 24), [[8.5, 12]]], [2, poly([[17, 0], [34, 0], [25.5, 12], [34, 24], [17, 24]]), [[21, 12]]]] },
        B: { wide: 34, parts: [[1, poly([[0, 0], [34, 0], [25.5, 12], [34, 24], [0, 24]]), [[13, 12]]]] },
        C: { parts: across([2, 0, 1, 0, 2]) }, D: { parts: [[3, rect(0, 0, 24, 6), [[12, 3]]], [2, rect(0, 6, 24, 18), [[12, 12]]], [3, rect(0, 18, 24, 24), [[12, 21]]]] }, E: { parts: across([2, 1]) },
        F: { parts: [[0, rect(0, 0, S, S), []], [1, poly([[12, 0], [24, 12], [12, 24], [0, 12]]), [[12, 12]]]] }, G: { parts: upright([3, 2, 3, 2, 3, 2]) }, H: { parts: upright([0, 1]) },
        I: { parts: [[3, rect(0, 0, S, S), [[3.5, 3.5]]], disc(4, 12, 12, 6)] }, J: { parts: across([2, 0, 2]) }, K: { parts: upright([3, 2]) }, L: { parts: quarters([3, 4, 4, 3]) }, M: { parts: saltire(2, 0) },
        N: { parts: Array.from({ length: 16 }, (_, i) => { const c = i % 4, r = Math.floor(i / 4); return [(c + r) % 2 ? 0 : 2, rect(c * 6, r * 6, c * 6 + 6, r * 6 + 6), [[c * 6 + 3, r * 6 + 3]]]; }) },
        O: { parts: [[1, poly([[0, 0], [24, 0], [24, 24]]), [[17, 7]]], [3, poly([[0, 0], [24, 24], [0, 24]]), [[7, 17]]]] }, P: { parts: block(2, 0, 4.8) }, Q: { parts: [[3, rect(0, 0, S, S), [[12, 12]]]] }, R: { parts: cross(1, 3) }, S: { parts: block(0, 2, 4.8) },
        T: { parts: upright([1, 0, 2]) }, U: { parts: quarters([1, 0, 0, 1]) }, V: { parts: saltire(0, 1) }, W: { parts: [[2, rect(0, 0, S, S), [[12, 2.4]]], [0, rect(4.8, 4.8, 19.2, 19.2), []], [1, rect(9.6, 9.6, 14.4, 14.4), [[12, 12]]]] }, X: { parts: cross(0, 2) }, Y: { parts: stripes() },
        Z: { parts: [[3, poly([[0, 0], [24, 0], [12, 12]]), [[12, 4.5]]], [2, poly([[24, 0], [24, 24], [12, 12]]), [[19.5, 12]]], [1, poly([[24, 24], [0, 24], [12, 12]]), [[12, 19.5]]], [4, poly([[0, 24], [0, 0], [12, 12]]), [[4.5, 12]]]] },
      };
      const TIP = 44, low = x => 7 * x / TIP, slice = (c, x0, x1) => [c, poly([[x0, low(x0)], [x1, low(x1)], [x1, S - low(x1)], [x0, S - low(x0)]]), [[(x0 + x1) / 2, 12]]], whole = (c, marks) => { const p = slice(c, 0, TIP); p[2] = marks; return p; };
      const half = (c, x0, x1, up) => [c, poly(up ? [[x0, low(x0)], [x1, low(x1)], [x1, 12], [x0, 12]] : [[x0, 12], [x1, 12], [x1, S - low(x1)], [x0, S - low(x0)]]), [[(x0 + x1) / 2, up ? 8 : 16]]];
      const barred = (field, bar) => [whole(field, [[5, 5.5], [5, 18.5], [25, 7], [25, 17]]), [bar, poly([[10, low(10)], [15, low(15)], [15, 9.8], [TIP, 9.8], [TIP, 14.2], [15, 14.2], [15, S - low(15)], [10, S - low(10)], [10, 14.2], [0, 14.2], [0, 9.8], [10, 9.8]]), [[12.5, 12]]]];
      const PENNANT = {
        1: [whole(0, []), disc(1, 13, 12, 5)], 2: [whole(2, [[4, 12]]), disc(0, 13, 12, 5)], 3: [slice(1, 0, 14.7), slice(0, 14.7, 29.3), slice(2, 29.3, TIP)], 4: barred(1, 0), 5: [slice(3, 0, 22), slice(2, 22, TIP)],
        6: [half(4, 0, TIP, true), half(0, 0, TIP, false)], 7: [half(3, 0, TIP, true), half(1, 0, TIP, false)], 8: barred(0, 1), 9: [half(0, 0, 22, true), half(4, 22, TIP, true), half(1, 0, 22, false), half(3, 22, TIP, false)], 0: [slice(3, 0, 14.7), slice(1, 14.7, 29.3), slice(3, 29.3, TIP)],
        answer: [1, 0, 1, 0, 1].map((c, i) => slice(c, i * TIP / 5, (i + 1) * TIP / 5)),
      };
      const LONG = 38, edgeAt = x => 12 * x / LONG;
      const REPEAT = {
        first: [[2, poly([[0, 0], [LONG, 12], [0, 24]]), [[31, 12]]], [3, poly([[0, 4.5], [23, 12], [0, 19.5]]), [[8, 12]]]],
        second: [[2, poly([[0, 0], [19, edgeAt(19)], [19, 24 - edgeAt(19)], [0, 24]]), [[9, 12]]], [0, poly([[19, edgeAt(19)], [LONG, 12], [19, 24 - edgeAt(19)]]), []]],
        third: [[0, poly([[0, 0], [LONG, 12], [0, 24]]), []], [4, poly([[0, 8], [25.4, 8], [LONG, 12], [25.4, 16], [0, 16]]), [[13, 12]]]],
      };
      Object.keys(FLAG).forEach(k => { FLAG[k].wide = FLAG[k].wide || S; });
      Object.keys(PENNANT).forEach(k => { PENNANT[k] = { wide: TIP, parts: PENNANT[k] }; });
      Object.keys(REPEAT).forEach(k => { REPEAT[k] = { wide: LONG, parts: REPEAT[k] }; });
      // one flag, as large as the place allows; coloured in, or with the number of each colour. side: 'left' keeps it at the left
      const drawFlag = (f, coloured, side) => (x, y, wide, tall) => {
        const k = Math.min(wide / f.wide, tall / S), dx = side === 'left' ? x + 0.4 : x + (wide - f.wide * k) / 2, dy = y + (tall - S * k) / 2, thin = 0.3 / k, z = n2(Math.min(5.2, Math.max(3.2, 2.5 / k)));
        return `<g transform="translate(${n2(dx)} ${n2(dy)}) scale(${k.toFixed(4)})">` + f.parts.map(([c, d, marks]) => `<path d="${d}" fill="${coloured ? TINT[c] : '#fff'}" stroke="${INKS}" stroke-width="${n2(coloured ? thin * 0.6 : thin)}" stroke-linejoin="round"/>` + (coloured || !c ? '' : marks.map(p => `<text x="${n2(p[0])}" y="${n2(p[1] + z * 0.35)}" font-size="${z}" text-anchor="middle" fill="${INKS}">${c}</text>`).join(''))).join('') + '</g>';
      };

      // ---- semaphore: places go round like a clock seen by the reader: 0 down, 1 low left, 2 left, 3 high left, 4 up, 5 high right, 6 right, 7 low right. [the signaller's right hand, left hand] ----
      const ARMS = { A: [1, 0], B: [2, 0], C: [3, 0], D: [4, 0], E: [0, 5], F: [0, 6], G: [0, 7], H: [2, 1], I: [3, 1], J: [4, 6], K: [1, 4], L: [1, 5], M: [1, 6], N: [1, 7], O: [2, 3], P: [2, 4], Q: [2, 5], R: [2, 6], S: [2, 7], T: [3, 4], U: [3, 5], V: [4, 7], W: [5, 6], X: [5, 7], Y: [3, 6], Z: [7, 6], number: [4, 5], cancel: [3, 7], rest: [0, 0], wave: [3, 5] };
      const drawArms = (key, o) => (x, y, wide, tall) => {
        const [right, left] = ARMS[key], k = Math.min(wide / 47, tall / 43.6), red = o.coloured ? TINT[1] : '#8d8d8d', yellow = o.coloured ? TINT[3] : '#fff', w = v => n2(v);
        const path = (pts, fill, width) => `<path d="${poly(pts)}" fill="${fill}" stroke="${INKS}" stroke-width="${width}" stroke-linejoin="round"/>`;
        const arm = (at, side) => { // side -1: the hand on the reader's left
          const over = side < 0 ? at > 4 : at > 0 && at < 4, turn = at * Math.PI / 4, u = [-Math.sin(turn), Math.cos(turn)], s = [side * 3.3, -4], from = over ? [0, -3.6] : s;
          let v = [Math.cos(turn), Math.sin(turn)]; if ((side > 0) !== over) v = [-v[0], -v[1]]; if (key === 'rest') v = [side, 0];
          const on = (far, off) => [from[0] + u[0] * far + v[0] * (off || 0), from[1] + u[1] * far + v[1] * (off || 0)], a = on(11.5), b = on(19), c = on(19, 7.5), d = on(11.5, 7.5), hand = on(8.6), tip = on(19.6);
          return path([a, b, c, d], yellow, 0.5) + path([a, b, c], red, 0.5) + `<path d="M${w(hand[0])} ${w(hand[1])}L${w(tip[0])} ${w(tip[1])}" stroke="${INKS}" stroke-width=".9" stroke-linecap="round"/>`
            + `<path d="M${w(s[0])} ${w(s[1])}${over ? `L${w(from[0])} ${w(from[1])}` : ''}L${w(hand[0])} ${w(hand[1])}" fill="none" stroke="${INKS}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M${w(s[0])} ${w(s[1])}${over ? `L${w(from[0])} ${w(from[1])}` : ''}L${w(hand[0])} ${w(hand[1])}" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
        };
        const body = `<path d="M-3 7L-2.6 18.6M3 7L2.6 18.6" stroke="${INKS}" stroke-width="2.6" stroke-linecap="round"/><path d="M-3.4 -5.6Q0 -7 3.4 -5.6L3.6 7.6Q0 8.6 -3.6 7.6Z" fill="#dfe5ee" stroke="${INKS}" stroke-width=".6"/><circle cx="0" cy="-10" r="3.5" fill="${o.back ? '#6b6f78' : '#fff'}" stroke="${INKS}" stroke-width=".6"/>` + (o.back ? '' : `<circle cx="-1.2" cy="-10.6" r=".45" fill="${INKS}"/><circle cx="1.2" cy="-10.6" r=".45" fill="${INKS}"/><path d="M-1.4 -8.8Q0 -7.6 1.4 -8.8" fill="none" stroke="${INKS}" stroke-width=".5" stroke-linecap="round"/>`);
        const swing = key === 'wave' ? [-1, 1].map(s => `<path d="M${s * 19.5} 1Q${s * 21.5} 6.5 ${s * 17} 12" fill="none" stroke="${INKS}" stroke-width=".7"/><path d="${poly([[s * 19.5, -1.6], [s * 18.1, 1.8], [s * 21, 1.6]])}" fill="${INKS}"/><path d="${poly([[s * 15.2, 14], [s * 16.2, 10.6], [s * 18.6, 12.4]])}" fill="${INKS}"/>`).join('') : '';
        return `<g transform="translate(${w(x + wide / 2)} ${w(y + (tall - 43.6 * k) / 2 + 23.8 * k)}) scale(${(o.back ? -k : k).toFixed(4)} ${k.toFixed(4)})">${body}${arm(right, -1)}${arm(left, 1)}${swing}</g>`;
      };
      const TASKS = {
        en: { morse: ['CAMP', 'RIVER', 'PUZZLE'], wave: ['BOAT', 'ISLAND'], flags: ['WIND', 'HARBOUR'] },
        fr: { morse: ['LAC', 'NEIGE', 'TAMBOUR'], wave: ['PONT', 'VOILE'], flags: ['VENT', 'BATEAU'] },
        es: { morse: ['LUNA', 'PLAYA', 'TAMBOR'], wave: ['BOTE', 'ISLA'], flags: ['VIENTO', 'PUERTO'] },
      };
      // i18n-skip-end

      REF11.make(1134, 'ref-signal-codes', 'Signal codes: phonetic alphabet, Morse, flags and semaphore',
        'Four ways to send a message letter by letter, each with its chart and how to use it. Practice pages can be switched on.',
        { web: 'drawn', group: 'language', tags: 'class', grades: '46 79 1012' },
        [['chart', 'One chart with all four codes'], ['words', 'Phonetic alphabet and radio words'], ['morse', 'Morse code'], ['flags', 'Signal flags'], ['wave', 'Semaphore'], ['practice', 'Practice pages with answers', false]],
        [pSel('look', 'Flags', 'colour', [['colour', 'In colour'], ['numbers', 'With numbers, to colour in']]), pSel('view', 'Semaphore figures', 'front', [['front', 'Facing you, to read a message'], ['back', 'From behind, to copy the arms']])],
        (K, get) => {
          const { LEFT, WIDE, INK, PALE, num, say, said, line, box, fitSize, wideOf } = K, coloured = get('look') === 'colour', o = { coloured, back: get('view') === 'back' }, lang = tongue(), spoken = SAID[lang].split('|'), counted = COUNT[lang].split('|'), task = TASKS[lang];
          const fit = (s, most, wide, weight) => Math.min(most, most * wide / Math.max(0.01, wideOf(s, most, weight || 400)));
          const grid = (x, y, shares, wide, rows) => { const total = shares.reduce((sum, v) => sum + v, 0), at = [x]; shares.forEach(v => at.push(at[at.length - 1] + wide * v / total)); let out = '', here = y; rows.forEach(tall => { out += line(x, here, x + wide, here, 0.3); here += tall; }); out += line(x, here, x + wide, here, 0.3); at.forEach(v => { out += line(v, y, v, here, 0.3); }); return { at, out }; };
          const heading = (at, y, tall, words) => `<rect x="${num(at[0])}" y="${num(y)}" width="${num(at[at.length - 1] - at[0])}" height="${num(tall)}" fill="${PALE}"/>` + words.map((s, i) => say(s, (at[i] + at[i + 1]) / 2, y + tall / 2 + 1.3, fitSize(s, 3.7, at[i + 1] - at[i] - 1.6), 700, 'middle')).join('');

          // the whole alphabet in two halves, side by side
          const ROW = coloured ? 15.3 : 14.5, TOP = 7.5, gap = 5, side = (WIDE - gap) / 2;
          const chart = ['draw', TOP + ROW * 13, (x, y) => [0, 1].map(part => {
            const at0 = x + part * (side + gap), g = grid(at0, y, [8, 21, 23, 16, 20], side, [TOP].concat(Array(13).fill(ROW))), at = g.at; let out = heading(at, y, TOP, ['A–Z', 'Say it', 'Morse', 'Signal flag', 'Semaphore']);
            for (let i = 0; i < 13; i++) { const n = part * 13 + i, c = ABC[n], top = y + TOP + i * ROW, mid = top + ROW / 2; out += said(c, (at[0] + at[1]) / 2, mid + 2.2, 6.2, 700, 'middle') + said(WORDS[n], at[1] + 1.4, mid + 1.4, fit(WORDS[n], 4, at[2] - at[1] - 2.8, 600), 600) + morse(DOTS[n], (at[2] + at[3] - morseWide(DOTS[n], 1.35)) / 2, mid, 1.35) + drawFlag(FLAG[c], coloured)(at[3] + 1.2, top + 2, at[4] - at[3] - 2.4, ROW - 4) + drawArms(c, o)(at[4] + 0.6, top + 0.7, at[5] - at[4] - 1.2, ROW - 1.4); }
            return out + g.out;
          }).join('')];
          const legend = coloured ? [] : [['small', 'Colours: 1 red, 2 blue, 3 yellow, 4 black. Parts without a number stay white.']];

          const LOW = 8.5;
          const names = ['draw', TOP + LOW * 13, (x, y) => [0, 1].map(part => {
            const at0 = x + part * (side + gap), g = grid(at0, y, [8, 26, 34], side, [TOP].concat(Array(13).fill(LOW))), at = g.at; let out = heading(at, y, TOP, ['A–Z', 'Code word', 'How it sounds']);
            for (let i = 0; i < 13; i++) { const n = part * 13 + i, base = y + TOP + i * LOW + LOW / 2 + 1.6; out += said(ABC[n], (at[0] + at[1]) / 2, base, 5, 700, 'middle') + said(WORDS[n], at[1] + 2, base, 4.4, 600) + said(spoken[n], at[2] + 2, base, fit(spoken[n], 4.2, at[3] - at[2] - 4), 400); }
            return out + g.out;
          }).join('')];
          const digits = ['draw', 15, (x, y) => { const w = WIDE / 10; return DIGITS.map((d, i) => box(x + i * w, y, w, 15, '#fff', 0) + said(d, x + (i + 0.5) * w, y + 6.8, 6, 700, 'middle') + said(counted[i], x + (i + 0.5) * w, y + 12.4, fit(counted[i], 3.8, w - 2), 400, 'middle')).join(''); }];

          const cells = (list, columns, tall) => ['draw', tall * Math.ceil(list.length / columns), (x, y) => { const w = WIDE / columns, unit = Math.min(1.65, ...list.map(one => (w - 13.5) / morseWide(one[1], 1))); return list.map(([mark, code], i) => { const at = x + (i % columns) * w, top = y + Math.floor(i / columns) * tall; return box(at, top, w, tall, '#fff', 0) + said(mark, at + 6, top + tall / 2 + 2.2, 6, 700, 'middle') + morse(code, at + 11.5, top + tall / 2, unit); }).join(''); }];
          const marks = ['draw', 24, (x, y) => { const w = WIDE / 3; return [['Full stop (period)', '.-.-.-'], ['Comma', '--..--'], ['Question mark', '..--..'], ['“Understood”', '...-.'], ['“Wait”', '.-...'], ['Mistake: eight dots', '........']].map(([s, code], i) => { const at = x + (i % 3) * w, top = y + Math.floor(i / 3) * 12; return box(at, top, w, 12, '#fff', 0) + say(s, at + 2.4, top + 4.7, fitSize(s, 3.7, w - 5, 600), 600) + morse(code, at + 2.4, top + 8.6, 1.65); }).join(''); }];
          const extra = lang === 'es' ? [['É', '..-..'], ['Ñ', '--.--']] : lang === 'fr' ? [['É', '..-..']] : [];
          const sos = ['draw', 13, (x, y) => box(x, y, WIDE, 13, PALE, 2) + said('SOS', x + 6, y + 8.6, 6.4, 700) + morse('...---...', x + 32, y + 6.5, 2.9)];

          const flagCell = c => ({ tall: 12, pic: (x, y, wide, tall) => drawFlag(FLAG[c], coloured, 'left')(x, y, 18, tall) + said(c, x + 18.6, y + 5.4, 5.4, 700) + said(WORDS[ABC.indexOf(c)], x + 18.6, y + 10.2, fit(WORDS[ABC.indexOf(c)], 3.7, wide - 18.2), 400) });
          const MEAN = ['I have a diver down. Stay well away and go slowly.', 'I am loading, unloading or carrying dangerous goods.', 'Yes. (Affirmative)', 'Keep away from me. I can steer only with difficulty.', 'I am turning to starboard (to the right).', 'I am disabled. Get in touch with me.', 'I need a pilot, someone who knows these waters.', 'I have a pilot on board.', 'I am turning to port (to the left).', 'I am on fire with dangerous cargo, or it is leaking. Stay well away.', 'I want to communicate with you.', 'Stop your vessel at once.', 'My vessel is stopped and is not moving through the water.',
            'No. (Negative)', 'Somebody has fallen overboard.', 'In harbour: everybody come on board, we are about to sail.', 'My ship is healthy. May I enter the port freely?', 'Nothing by itself today.', 'My engines are running backwards.', 'Keep away from me. I am fishing together with another boat.', 'You are heading into danger.', 'I need assistance.', 'I need medical help.', 'Stop what you are doing and watch for my signals.', 'My anchor is dragging.', 'I need a tug.'];
          const meanings = ABC.slice(0, 13).map((c, i) => [flagCell(c), MEAN[i], flagCell(ABC[i + 13]), MEAN[i + 13]]);
          const pennants = ['draw', 34, (x, y) => { const w = WIDE / 5; return DIGITS.map((d, i) => { const at = x + (i % 5) * w, top = y + Math.floor(i / 5) * 17; return drawFlag(PENNANT[d], coloured)(at + 8, top + 1, w - 11, 14) + said(d, at + 3.6, top + 10.3, 6, 700, 'middle'); }).join(''); }];
          const hoist = (names3, label) => ({ label, list: names3 });
          const hoists = ['draw', 53, (x, y) => { const list = [hoist(['N', 'C'], 'NC: I am in distress and need help at once.'), hoist(['A', 'N'], 'AN: I need a doctor.'), hoist(['N', 'O', 'O', 'N'], 'The word NOON with four letter flags.'), hoist(['N', 'O', 'second', 'first'], 'NOON again, with two repeaters: O is flag 2, N is flag 1.')], w = WIDE / 4; return list.map((h, i) => { const at = x + i * w; return line(at + 2, y, at + 2, y + 52.5, 0.5) + h.list.map((c, j) => drawFlag(FLAG[c] || REPEAT[c], coloured, 'left')(at + 2, y + 1 + j * 12.8, 20, 11.8)).join('') + K.flow(h.label, at + 21.5, y + 4.5, w - 22, 3.4, 400, 1.35).body; }).join(''); }];

          const waving = (list, columns, tall) => ['draw', tall * Math.ceil(list.length / columns), (x, y) => { const w = WIDE / columns; return list.map(([key, mark, more], i) => { const at = x + (i % columns) * w, top = y + Math.floor(i / columns) * tall; return box(at, top, w, tall, '#fff', 0) + drawArms(key, o)(at + 1, top + 1.2, w - 2, tall - 8.4) + (more ? said(mark, at + 3, top + tall - 2, 5.4, 700) + said(more, at + w - 3, top + tall - 2, 4.6, 400, 'end') : key.length > 1 ? say(mark, at + w / 2, top + tall - 2.2, fitSize(mark, 3.8, w - 2, 600), 600, 'middle') : said(mark, at + w / 2, top + tall - 2, 5.4, 700, 'middle')); }).join(''); }];
          const letters = ABC.map((c, i) => [c, c, i < 9 ? String(i + 1) : c === 'K' ? '0' : '']).concat([['rest', 'Space'], ['number', 'Numbers follow'], ['wave', 'Attention'], ['cancel', 'Cancel']]);
          const circle = (list, words) => [{ tall: 17.5, pic: (x, y, wide, tall) => [...list].map((c, i) => drawArms(c, o)(x + i * 16.4, y, 16, 13.9) + said(c, x + i * 16.4 + 8, y + tall, 3.8, 700, 'middle')).join('') }, words];

          const coded = (n, words, each, draw) => ['draw', each.tall + 10, (x, y) => say(`${n}.`, x, y + each.tall / 2 + 1.5, 4.6, 700) + [...words].map((c, i) => { const at = x + 9 + i * each.wide; return draw(c, at, y, each.wide - 2, each.tall) + line(at + 1, y + each.tall + 7, at + each.wide - 3, y + each.tall + 7, 0.35); }).join('')];
          const dotted = (c, x, y, wide, tall) => { const code = DOTS[ABC.indexOf(c)]; return morse(code, x + (wide - morseWide(code, 1.35)) / 2, y + tall / 2, 1.35); };
          const mine = ['draw', TOP + 14 * 8, (x, y) => { const g = grid(x, y, [12, 40, 45, 28, 34], WIDE, [TOP].concat(Array(8).fill(14))), at = g.at; let out = heading(at, y, TOP, ['A–Z', 'Code word', 'Morse', 'Signal flag', 'Semaphore']); for (let i = 0; i < 8; i++) { const top = y + TOP + i * 14; out += box((at[3] + at[4]) / 2 - 5, top + 2, 10, 10, '#fff', 0) + `<circle cx="${num((at[4] + at[5]) / 2)}" cy="${num(top + 4.6)}" r="1.4" fill="none" stroke="${INK}" stroke-width=".4"/>` + line((at[4] + at[5]) / 2, top + 6, (at[4] + at[5]) / 2, top + 12, 0.5); } return out + g.out; }];

          return {
            chart: ['Four codes, one alphabet', ['p', 'Say it, tap it, fly it or wave it. Every letter has a code word, a Morse signal, a flag and a position of the arms.'], chart, ...legend],
            words: ['The phonetic alphabet',
              ['p', 'On a bad line B, D, P and T sound the same. So pilots, sailors and radio operators say a word for each letter. The words are the same all over the world. Say the part in capital letters more strongly.'],
              names,
              ['h', 'The numbers'], digits, ['gap', 3],
              ['p', 'Say a number one digit at a time: 75 is “seven five”. For a decimal point, say “decimal”.'],
              ['note', ['**On the phone:** say the letter and then its word. “My name is Kim: K, Kilo. I, India. M, Mike.”', '**Alfa and Juliett** are spelled this way on purpose, so that people everywhere say them correctly.']],
              ['page'],
              ['h', 'Words for the radio'],
              ['table', ['You say', 'It means'], [4, 9], [
                ['“This is …”', 'My name or my call sign is … First say whom you are calling, then say this.'], ['“Over”', 'I have finished. Now you talk.'], ['“Out”', 'The conversation is over. I do not expect an answer.'], ['“Roger”', 'I received all of your last message.'], ['“Wilco”', 'I understood, and I will do it.'],
                ['“Affirmative”, “Negative”', 'Yes, no.'], ['“Say again”', 'Please repeat. (The word “repeat” itself is not used.)'], ['“Correction”', 'I made a mistake. The right words are …'], ['“Stand by”', 'Wait, I will call you.'], ['“Pan Pan”, three times', 'Urgent: somebody’s safety is at risk, but help is not needed this minute.'], ['“Mayday”, three times', 'Distress: there is grave danger, and help is needed at once.'],
              ], { shade: true }],
              ['p', '“Over and out” is heard in films, but not on a real radio: one word asks for an answer, and the other says that no answer is needed.'],
              ['h', 'An example'],
              ['table', null, [3, 9], [['Camp', '“Lake Team, Lake Team, this is Camp. Where are you? Over.”'], ['Lake Team', '“Camp, this is Lake Team. We are at the bridge. Over.”'], ['Camp', '“Say again. Over.”'], ['Lake Team', '“I say again: at the bridge. I spell: Bravo, Romeo, India, Delta, Golf, Echo. Over.”'], ['Camp', '“Roger. Lunch is at one two three zero. Out.”']]],
              ['warn', 'Mayday and SOS are for real danger only. Never use them as a joke or as a game on a real radio: people will come to look for you.'],
            ],
            morse: ['Morse code',
              cells(ABC.map((c, i) => [c, DOTS[i]]).concat(extra), 5, 11.4), ['gap', 4],
              cells(DIGITS.map((d, i) => [d, DOTS9[i]]), 5, 11.4), ['gap', 4],
              marks,
              ['h', 'The rhythm'],
              ['dots', ['A dash is as long as three dots.', 'Between the parts of one letter: as long as one dot.', 'Between two letters: as long as three dots.', 'Between two words: as long as seven dots.'], 2],
              ['h', 'The distress signal'], sos, ['gap', 2],
              ['p', 'SOS is sent as one long signal, without gaps between the letters. It is simply a signal that is easy to recognize, and not short for any words.'],
              ['small', 'Send Morse with a flashlight, a whistle, a buzzer, taps on a table or blinks. Learn by ear: say “di” for a dot and “dah” for a dash. A is “di-dah”.'],
            ],
            flags: ['Signal flags of the sea',
              ...legend,
              ['table', ['Flag and letter', 'Flown alone, it says', 'Flag and letter', 'Flown alone, it says'], [6.1, 8.1, 6.1, 8.1], meanings, { size: 0.9, bold: false }],
              ['page'],
              ['h', 'Number pennants'], pennants,
              ['p', 'Navies of NATO use other flags for the numbers.'],
              ['h', 'Flags that go together'], ['p', 'Flags on one line are read from the top down. One flag is for urgent or common messages. Two flags give other messages from the code book.'], hoists, ['gap', 1.5],
              ['pics', 4, 13, [[drawFlag(PENNANT.answer, coloured), 'Answering pennant', 'I have seen and understood your signal.'], [drawFlag(REPEAT.first, coloured), 'First repeater', 'The top flag again.'], [drawFlag(REPEAT.second, coloured), 'Second repeater', 'The second flag again.'], [drawFlag(REPEAT.third, coloured), 'Third repeater', 'The third flag again.']]],
              ['h', 'Good to know'],
              ['dots', ['The code book has the same messages in nine languages. A crew can ask for help without a common language.', 'The same messages can also be flashed in Morse with a lamp: one letter, one message.', 'In boat races and in navies, the same flags have other meanings.', 'On holidays, ships hang all their flags in a long line. Then they are only decoration.'], 1],
              ...legend,
            ],
            wave: ['Semaphore: letters with two flags',
              ['p', o.back ? 'You see the signaller from behind. Your right arm is the arm on the right of the picture: do the same as the figure.' : 'You see the signaller from the front, as the person who reads the message does. To send a letter, do it the other way round: your right arm is on the left of the picture.'],
              waving(letters, 6, 37), ['gap', 2],
              ['small', 'The small number is the digit that the position stands for after “Numbers follow”. J takes you back to letters.'],
              ['page'],
              ['h', 'Learn it in circles'],
              ['p', 'Each arm has eight places, like the points of a compass. Learn the letters in groups: one arm stays, and the other goes round.'],
              ['table', null, [8, 4], [circle('ABCDEFG', 'One arm goes all the way round. The other one hangs down.'), circle('HIKLMN', 'One arm stays where it was for A. J is missing here.'), circle('OPQRS', 'One arm stays where it was for B.'), circle('TUY', 'One arm stays where it was for C.'), circle('JV', 'One arm stays straight up.'), circle('WXZ', 'The last three. Look at each one closely.')], { bold: false }],
              ['h', 'Sending a message'],
              ['steps', ['Wave both flags up and down for “Attention” until the other person answers with K.', 'Hold each letter still for a moment. Then go straight to the next one, with straight arms.', 'After each word, and between two letters that are the same, bring both flags down in front of you (Space).', 'The reader shows C after each word that was understood.', 'A mistake? Show E eight times and start the word again.']],
              ['small', 'At sea the flags are red and yellow, like the flag for O. Your own can be two squares of cloth or cardboard on sticks, or just your hands.'],
            ],
            practice: ['Work out the messages',
              ['p', 'Write the letter under each signal. The charts can help you.'],
              ['h', 'In Morse code'], ...task.morse.map((s, i) => coded(i + 1, s, { wide: 24, tall: 5 }, dotted)),
              ['h', 'In semaphore'], ...task.wave.map((s, i) => coded(i + 4, s, { wide: 26, tall: 23 }, (c, x, y, wide, tall) => drawArms(c, o)(x, y, wide, tall))),
              ['h', 'With flags'], ...task.flags.map((s, i) => coded(i + 6, s, { wide: 22, tall: 14 }, (c, x, y, wide, tall) => drawFlag(FLAG[c], coloured)(x, y, wide, tall))),
              ['page'],
              ['h', 'My name in all four codes'], mine, ['gap', 3],
              ['h', 'Which flag do you fly?'],
              ['dots', ['A friend is diving under your boat. {14}', 'Somebody fell into the water. {14}', 'A passenger is very ill. {14}', 'Another ship asks a question, and the answer is no. {14}'], 2],
              ['h', 'Try it out'],
              ['dots', ['Stand at the two ends of a field and send a word with semaphore.', 'Spell your street with code words. A partner writes it down.', 'Send your initials with a flashlight. Then read your partner’s.', 'Make a line of flags with your name from coloured paper.'], 2],
              ['draw', 9, (x, y) => { const s = K.inLang('Answers to the messages') + ': ' + task.morse.concat(task.wave, task.flags).map((w, i) => `${i + 1} ${w}`).join(', ') + '. ' + K.inLang('Which flag to fly') + ': A, O, W, N.'; const z = fit(s, 3.4, WIDE); return said(s, x, y + 6, z, 400, 'start', '#55627a'); }],
            ],
          };
        });
    })();
