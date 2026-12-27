    /**
     * Punctuation, step by step (sheets 1165 to 1174; Dave, 27 December 2026: "grow from .?! and then beyond", "for k, to 12").
     * What the ten sheets share: large signs, signs to trace, and rare signs drawn as lines, because many fonts do not have them.
     * PUNCT.en(words)            an English example that is taught: it stays English in every language of the app
     * PUNCT.sign(K, '?', tall)   a sign from the font, large;  PUNCT.mark('hedera', tall)   a drawn one
     * PUNCT.trace('ask', tall, how many)   dotted signs to go over with a pencil
     * PUNCT.voice(K, 'Is it cold?~u', wide)   a line to read aloud, with what the voice does above the words. After a word, ~ and letters:
     *   p short pause, P long pause, u up, d down, l louder, s softer, f faster, w slower, x stress
     * Each gives a cell for a table: { pic, tall } for paper, and web: what the web page shows.
     */
    const PUNCT = (() => {
      // i18n-skip-start
      const INK = '#17233b', PALE = '#7d8aa3', dot = (x, y, r) => `M${x - r} ${y} C${x - r} ${y - r * 1.33} ${x + r} ${y - r * 1.33} ${x + r} ${y} C${x + r} ${y + r * 1.33} ${x - r} ${y + r * 1.33} ${x - r} ${y} Z`;
      const HOOK = 'M27 34 C27 10 73 10 73 35 C73 54 50 52 50 70', BACK = 'M73 34 C73 10 27 10 27 35 C27 54 50 52 50 70', star = (x, y) => [0, 60, 120].map(turn => { const a = (turn + 90) * Math.PI / 180, far = 14; return `M${x - far * Math.cos(a)} ${y - far * Math.sin(a)} L${x + far * Math.cos(a)} ${y + far * Math.sin(a)}`; }).join(' ');
      // every sign on a square of 100: lines [path, width] and filled shapes [path]
      const DRAWN = {
        stop: [[dot(50, 88, 7)]], ask: [[HOOK, 9], [dot(50, 88, 7)]], shout: [['M50 12 L50 68', 10], [dot(50, 88, 7)]],
        comma: [[dot(50, 80, 7)], ['M55 82 C56 90 52 96 45 99', 5]], apostrophe: [[dot(50, 20, 7)], ['M55 22 C56 30 52 36 45 39', 5]],
        interrobang: [[HOOK, 8], ['M50 14 L50 70', 8], [dot(50, 88, 7)]], percontation: [[BACK, 9], [dot(50, 88, 7)]],
        asterism: [[star(50, 28), 6], [star(28, 68), 6], [star(72, 68), 6]],
        hedera: [['M48 44 C44 30 16 32 14 52 C13 70 34 78 47 92 C54 78 84 72 84 50 C83 32 54 31 48 44 Z'], ['M46 90 C54 99 72 97 72 84', 5], ['M48 46 C50 34 58 22 52 12 C47 5 34 8 36 17 C38 26 54 26 66 20 C74 16 80 18 88 9', 4], [dot(88, 9, 4)], [dot(72, 83, 4)], ['M36 17 C28 24 18 23 12 14', 4], [dot(12, 13, 4)]],
        manicule: [['M5 34 L19 31 L19 80 L5 77 Z', 4], [dot(12, 68, 2.4)], ['M19 37 C30 35 36 25 47 23 C54 22 58 25 63 27 L91 27 C98 27 98 38 91 38 L63 38', 4], ['M57 38 C71 37 72 50 60 50 L50 50', 4], ['M60 50 C72 50 71 62 59 62 L50 62', 4], ['M58 62 C68 62 67 74 56 74 L36 74 C28 74 24 73 19 72', 4], ['M34 46 C42 42 49 45 50 50 C50 55 44 56 40 54', 4]],
        capitulum: [['M82 28 C58 10 18 20 18 50 C18 80 58 88 82 70', 9], ['M55 8 L50 94', 6]],
        punctus: [[dot(50, 88, 7)]], middot: [[dot(50, 52, 7)]], highdot: [[dot(50, 18, 7)]],
        elevatus: [[dot(46, 88, 7)], ['M34 53 C40 54 44 59 46 64 C52 50 61 37 74 26', 7]], virgule: [['M66 10 L34 92', 6]], diple: [['M32 26 L70 50 L32 74', 7]],
        tironian: [['M25 39 C26 31 30 28 38 28 L73 28 C70 50 66 74 64 97', 8]], caret: [['M28 88 L50 52 L72 88', 7]],
        dagger: [['M50 8 L50 94', 7], ['M28 30 L72 30', 7]], twodaggers: [['M50 8 L50 94', 7], ['M28 28 L72 28', 7], ['M28 72 L72 72', 7]],
        // modern attempts: the shapes of Herve Bazin (1966) and others, drawn anew
        acclaim: [['M14 15 C13 4 28 4 30 14 L46 70 L40 70 Z'], ['M86 15 C87 4 72 4 70 14 L54 70 L60 70 Z'], [dot(50, 88, 7)]], authority: [['M41 15 C41 4 59 4 59 15 L53 70 L47 70 Z'], ['M25 25 C16 12 34 8 50 8 C66 8 84 12 75 25', 7], [dot(27, 25, 6)], [dot(73, 25, 6)], [dot(50, 88, 7)]], certitude: [['M41 15 C41 4 59 4 59 15 L53 70 L47 70 Z'], ['M26 27 L74 27', 8], [dot(50, 88, 7)]],
        doubt: [['M33 11 L66 29 L37 45 L48 70', 9], [dot(50, 88, 7)]], love: [['M45 70 L45 52 C24 47 19 37 19 26 C19 7 43 5 43 19', 7], ['M55 70 L55 52 C76 47 81 37 81 26 C81 7 57 5 57 19', 7], [dot(50, 88, 7)]], psi: [['M41 15 C41 4 59 4 59 15 L53 70 L47 70 Z'], ['M24 43 C22 65 77 66 77 35', 7], [dot(26, 42, 6)], [dot(75, 34, 6)], [dot(50, 88, 7)]],
        elrey: [[dot(50, 14, 7)], ['M50 32 L50 70', 9], [dot(50, 88, 7)]], askcomma: [['M27 32 C27 8 73 8 73 33 C73 52 50 50 50 64', 9], [dot(50, 80, 7)], ['M55 82 C56 90 52 96 45 99', 5]], shoutcomma: [['M50 10 L50 62', 10], [dot(50, 80, 7)], ['M55 82 C56 90 52 96 45 99', 5]], snark: [[dot(26, 88, 7)], ['M44 60 C50 44 60 44 67 54 C74 64 84 64 90 48', 7]],
        // more rare, old and new signs (sheets 1174 to 1176); dotlow, dotmid and dottop stand beside a letter H to show their height
        flower: [...[0, 1, 2, 3, 4, 5].map(turn => { const at = turn * Math.PI / 3, spot = (far, side) => `${50 + far * Math.cos(at) - side * Math.sin(at)} ${50 + far * Math.sin(at) + side * Math.cos(at)}`; return [`M${spot(12, 0)} C${spot(20, 17)} ${spot(38, 17)} ${spot(42, 0)} C${spot(38, -17)} ${spot(20, -17)} ${spot(12, 0)} Z`]; }), [dot(50, 50, 7)]],
        pilcrow: [['M54 10 L40 10 C22 10 14 21 14 33 C14 46 23 56 40 56 L54 56 Z'], ['M54 12 L54 94', 7], ['M74 12 L74 94', 7], ['M40 12 L80 12', 5]],
        section: [['M67 23 C65 8 35 7 35 24 C35 40 69 44 69 61 C69 70 60 74 53 73', 7], ['M33 77 C35 93 65 93 65 76 C65 60 31 56 31 39 C31 30 40 26 47 27', 7]],
        asterisk: [[[0, 1, 2].map(turn => { const at = Math.PI * (0.5 + turn / 3), far = 23; return `M${50 - far * Math.cos(at)} ${34 - far * Math.sin(at)} L${50 + far * Math.cos(at)} ${34 + far * Math.sin(at)}`; }).join(' '), 8]],
        ampersand: [['M84 90 L35 34 C26 22 33 10 46 10 C60 10 63 24 54 33 C44 43 20 49 19 69 C18 85 34 93 49 89 C66 85 77 69 79 53', 8]],
        versus: [[dot(47, 88, 7)], ['M30 42 L31 38 L67 38 L48 69', 7]],
        dotlow: [['M14 22 L14 88', 7], ['M50 22 L50 88', 7], ['M14 54 L50 54', 7], [dot(77, 84, 8)]],
        dotmid: [['M14 22 L14 88', 7], ['M50 22 L50 88', 7], ['M14 54 L50 54', 7], [dot(77, 54, 8)]],
        dottop: [['M14 22 L14 88', 7], ['M50 22 L50 88', 7], ['M14 54 L50 54', 7], [dot(77, 25, 8)]],
        jobard: [['M50 8 L67 52 L33 52 Z', 6], ['M50 52 L50 72', 6]],
        brahm: [['M70 8 C52 17 25 42 27 54 C29 63 48 55 65 41 L56 70', 7], [dot(54, 88, 7)]],
        friendly: [['M22 66 C22 46 78 46 78 66 C78 88 22 88 22 66 Z', 6], ['M37 66 C42 76 58 76 63 66', 6]],
        pause: [['M50 20 L50 90', 10]], longpause: [['M36 20 L36 90', 10], ['M64 20 L64 90', 10]], up: [['M18 84 L80 24', 9], ['M48 20 L82 22 L80 56', 9]], down: [['M18 22 L80 82', 9], ['M80 48 L82 84 L48 84', 9]],
        louder: [['M92 18 L10 52 L92 86', 8]], softer: [['M8 18 L90 52 L8 86', 8]], faster: [['M18 22 L46 52 L18 82', 8], ['M52 22 L80 52 L52 82', 8]], slower: [['M6 52 C16 20 28 20 36 52 C44 84 56 84 64 52 C72 20 84 20 94 52', 8]], stress: [['M22 56 L78 56', 15]],
        colon: [[dot(50, 44, 7)], [dot(50, 88, 7)]], semicolon: [[dot(50, 44, 7)], [dot(50, 80, 7)], ['M55 82 C56 90 52 96 45 99', 5]]
      };
      const round = v => +v.toFixed(2), moved = (path, left, top, by) => { let across = true; return path.replace(/-?\d+(\.\d+)?/g, v => { const out = round((across ? left : top) + v * by); across = !across; return out; }); };
      const lines = (name, left, top, tall, ink, dash) => DRAWN[name].map(([path, wide]) => { const by = tall / 100, d = moved(path, left, top, by); return wide ? `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${round(wide * by * (dash ? 0.55 : 1))}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${round(tall * 0.012)} ${round(tall * 0.085)}"` : ''}/>` : `<path d="${d}" fill="${dash ? '#fff' : ink}" stroke="${ink}" stroke-width="${round(dash ? tall * 0.02 : 0.01)}"/>`; }).join('');
      const picture = (name, tall) => ({ svg: `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${lines(name, 0, 0, 100, INK)}</svg>`, tall });
      const mark = (name, tall = 12) => ({ tall, pic: (x, y, wide, high) => lines(name, x + (wide - high) / 2, y, high, INK), web: picture(name, tall) });
      const trace = (name, tall = 24, many = 4) => ({ tall, pic: (x, y, wide, high) => Array.from({ length: many }, (_, at) => lines(name, x + wide * (at + 0.5) / many - high / 2, y, high, at ? PALE : INK, at > 0)).join(''), web: picture(name, tall) });
      // i18n-skip-end
      const sign = (K, text, tall = 9) => ({ tall, pic: (x, y, wide, high) => K.say({ typed: text }, x + wide / 2, y + high * 0.8, high, 700, 'middle'), web: { text, tall } });
      // a word joiner (never drawn) after the first letter of a word and inside numbers keeps the English examples out of the dictionary
      const en = words => (Array.isArray(words) ? words.map(en) : words.replace(/(^|[^\p{L}’])(\p{L})/gu, '$1$2\u2060').replace(/(\d)([.,:])(?=\d)/g, '$1\u2060$2').replace(/([^\u2060]):/g, '$1\u2060:').replace(/\$(?=\d)/g, '$$\u2060'));
      const VOICE = { p: 'pause', P: 'longpause', u: 'up', d: 'down', l: 'louder', s: 'softer', f: 'faster', w: 'slower', x: 'stress' };
      function voice(K, words, wide, size = 6) {
        const list = words.split(' ').map(one => { const [word, codes = ''] = one.split('~'); return { word: en(word), marks: [...codes].map(code => VOICE[code]) }; }), high = size * 0.95, step = size * 2.35;
        const rows = room => { const out = [[]]; let x = 0; list.forEach(one => { const w = Math.max(K.wideOf(one.word, size), one.marks.length * high * 1.05); if (x && x + w > room) { out.push([]); x = 0; } out[out.length - 1].push({ one, x, w }); x += w + size * 0.45; }); return out; };
        return { tall: K.wideOf ? rows(wide).length * step + 1 : step, web: { voice: list.map(({ word, marks }) => [word, marks.map(name => picture(name, 5).svg)]) },
          pic: (x, y, room) => rows(Math.min(room, wide)).map((row, at) => row.map(({ one, x: across, w }) => one.marks.map((name, k) => lines(name, x + across + (/pause/.test(name) ? w - high * 0.6 : (w - one.marks.length * high * 1.05) / 2 + k * high * 1.05), y + at * step, high, INK)).join('') + K.say({ typed: one.word }, x + across, y + at * step + size * 1.85, size)).join('')).join('') };
      }
      return { en, sign, mark, trace, voice, DRAWN };
    })();
