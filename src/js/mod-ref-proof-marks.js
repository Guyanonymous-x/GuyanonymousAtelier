    // V10.1, reference sheet 27 of 50 (1135): proofreading marks. Pages opened and their pictures of the marks compared on 2026-12-22: en.wikipedia.org (List of proofreader's marks); espanol.libretexts.org (8.8, Marcas de edición en papel, Kennesaw State University: the marks in the line and in the margin); scribendi.com (Decoding traditional proofreading marks); grammarist.com (29 proofreading marks and symbols). French marks: vitrinelinguistique.oqlf.gouv.qc.ca (Signes utilisés en révision linguistique et en correction d'épreuves). Spanish marks: style-guide.europa.eu/es (6.3, Signos de corrección).
    REF11.make(1135, 'ref-proof-marks', 'Proofreading marks',
      'The marks that show how to fix a text on paper: what each one means and how it looks in a sentence, the short forms for the margin, the marks used in French and Spanish, practice with answers, and a card to cut out.',
      { web: 'drawn', group: 'language', tags: 'words', grades: '46 79 1012' },
      [['how', 'How the marks work'], ['first', 'The twelve marks to learn first'], ['more', 'More marks'], ['margin', 'Short forms for the margin'], ['compare', 'The marks in French and Spanish'], ['practice', 'Practice texts'], ['answers', 'Answers to the practice'], ['card', 'Cards to cut out'], ['both', 'Practice in French and in Spanish', false]],
      [pSel('pen', 'Ink for the marks', 'black', [['black', 'Black (prints on any printer)'], ['red', 'Red, as editors do']])],
      (K, get) => {
        const { num, wideOf, said, say, line, box, fitSize, LEFT, WIDE } = K;
        // i18n-skip-start
        const PEN = get('pen') === 'red' ? '#c4161c' : '#000', TEXT = '#46536b';
        const wide = (words, z, weight) => wideOf('n' + words + 'n', z, weight) - wideOf('nn', z, weight);
        const pen = (d, w) => `<path d="${d}" fill="none" stroke="${PEN}" stroke-width="${num(w || 0.42)}" stroke-linecap="round" stroke-linejoin="round"/>`;
        const at = (...list) => list.map(num).join(' ');
        const dot = (x, y, r) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" fill="${PEN}"/>`;
        const ring = (x, y, rx, ry) => pen(`M${at(x - rx, y)}C${at(x - rx, y - ry * 1.33, x + rx, y - ry * 1.33, x + rx, y)}C${at(x + rx, y + ry * 1.33, x - rx, y + ry * 1.33, x - rx, y)}`, 0.4);
        const note = (words, x, y, z, side) => said(words, x, y, z, 700, side || 'middle', PEN);
        const caret = (x, y, z) => pen(`M${at(x - z * 0.27, y + z * 0.5)}L${at(x, y)}L${at(x + z * 0.27, y + z * 0.5)}`);
        const vee = (x, y, z) => pen(`M${at(x - z * 0.27, y - z * 0.5)}L${at(x, y)}L${at(x + z * 0.27, y - z * 0.5)}`);
        const comma = (x, y, z) => pen(`M${at(x + z * 0.03, y - z * 0.09)}L${at(x + z * 0.02, y)}L${at(x - z * 0.06, y + z * 0.1)}`, 0.55);
        // the sign for "take out": a stroke that rises, turns once round itself and leaves to the right
        const curl = (x, y, z) => `C${at(x + z * 0.12, y - z * 0.3, x + z * 0.02, y - z * 0.62, x - z * 0.12, y - z * 0.6)}C${at(x - z * 0.3, y - z * 0.57, x - z * 0.28, y - z * 0.22, x - z * 0.06, y - z * 0.24)}C${at(x + z * 0.08, y - z * 0.25, x + z * 0.24, y - z * 0.38, x + z * 0.36, y - z * 0.5)}`;
        const arcs = (x1, x2, top, foot, z) => pen(`M${at(x1, top)}C${at(x1 + (x2 - x1) * 0.2, top - z * 0.28, x2 - (x2 - x1) * 0.2, top - z * 0.28, x2, top)}`) + pen(`M${at(x1, foot)}C${at(x1 + (x2 - x1) * 0.2, foot + z * 0.28, x2 - (x2 - x1) * 0.2, foot + z * 0.28, x2, foot)}`);
        const pilcrow = (x, y, z) => pen(`M${at(x + z * 0.3, y - z * 0.72)}L${at(x - z * 0.02, y - z * 0.72)}C${at(x - z * 0.36, y - z * 0.72, x - z * 0.36, y - z * 0.3, x - z * 0.02, y - z * 0.3)}L${at(x + z * 0.03, y - z * 0.3)}M${at(x + z * 0.03, y - z * 0.72)}L${at(x + z * 0.03, y)}M${at(x + z * 0.2, y - z * 0.72)}L${at(x + z * 0.2, y)}`, 0.45);
        const hash = (x, y, z) => pen(`M${at(x - z * 0.06, y - z * 0.26)}L${at(x - z * 0.14, y + z * 0.26)}M${at(x + z * 0.14, y - z * 0.26)}L${at(x + z * 0.06, y + z * 0.26)}M${at(x - z * 0.24, y - z * 0.09)}L${at(x + z * 0.26, y - z * 0.09)}M${at(x - z * 0.26, y + z * 0.09)}L${at(x + z * 0.24, y + z * 0.09)}`, 0.4);
        const waves = (x, y, w, z) => { const many = Math.max(2, Math.round(w / (z * 0.42))), step = w / many; let d = `M${at(x, y)}`; for (let i = 0; i < many; i++) d += `Q${at(x + step * (i + 0.25), y - z * 0.2, x + step * (i + 0.5), y)}Q${at(x + step * (i + 0.75), y + z * 0.2, x + step * (i + 1), y)}`; return pen(d, 0.4); };
        const dots = (x, y, w, z) => { const many = Math.max(3, Math.round(w / (z * 0.3))); return Array.from({ length: many }, (_, i) => dot(x + w * (i + 0.5) / many, y, z * 0.06)).join(''); };
        const bars = (x, y, w, z, many) => Array.from({ length: many }, (_, i) => pen(`M${at(x, y + i * z * 0.13)}L${at(x + w, y + i * z * 0.13)}`, 0.38)).join('');
        const swirl = (x, mid, end, y, z) => pen(`M${at(x, y - z * 0.1)}C${at(x, y - z * 1.25, mid, y - z * 1.25, mid, y - z * 0.36)}C${at(mid, y + z * 0.55, end, y + z * 0.55, end, y - z * 0.6)}`);
        const ringed = (words, x, y, z) => { const w = wideOf(words, z, 700); return note(words, x, y, z) + ring(x, y - z * 0.3, w / 2 + z * 0.35, z * 0.62); };

        // every mark on the letters it belongs to: x is where the letters begin, w how wide they are, y the line they stand on
        const MARKS = {
          del: (x, y, w, z) => pen(`M${at(x - z * 0.05, y - z * 0.28)}L${at(x + w - z * 0.12, y - z * 0.28)}C${at(x + w + z * 0.12, y - z * 0.28, x + w + z * 0.14, y - z * 0.6, x + w + z * 0.1, y - z * 0.8)}` + curl(x + w + z * 0.1, y - z * 0.8, z)),
          cut: (x, y, w, z) => pen(`M${at(x - z * 0.02, y + z * 0.2)}L${at(x + w + z * 0.06, y - z * 0.85)}` + curl(x + w + z * 0.06, y - z * 0.85, z)),
          cutclose: (x, y, w, z) => MARKS.cut(x, y, w, z) + arcs(x - z * 0.3, x + w + z * 0.3, y - z * 0.82, y + z * 0.18, z),
          close: (x, y, w, z) => arcs(x - z * 0.22, x + w + z * 0.22, y - z * 0.8, y + z * 0.14, z),
          ins: (x, y, w, z, more) => caret(x + w / 2, y + z * 0.02, z) + note(more, x + w / 2, y - z * 1.0, z * 0.95),
          colon: (x, y, w, z, more) => caret(x, y + z * 0.02, z) + ringed(more, x, y - z * 1.12, z * 0.9),
          comma: (x, y, w, z) => pen(`M${at(x - z * 0.36, y + z * 0.66)}L${at(x + z * 0.05, y - z * 0.06)}L${at(x + z * 0.46, y + z * 0.66)}`, 0.36) + comma(x + z * 0.05, y + z * 0.47, z * 1.1),
          apos: (x, y, w, z) => pen(`M${at(x - z * 0.38, y - z * 1.42)}L${at(x, y - z * 0.7)}L${at(x + z * 0.38, y - z * 1.42)}`, 0.36) + comma(x, y - z * 1.26, z * 1.1),
          quote: (x, y, w, z) => pen(`M${at(x - z * 0.46, y - z * 1.42)}L${at(x, y - z * 0.7)}L${at(x + z * 0.46, y - z * 1.42)}`, 0.36) + comma(x - z * 0.12, y - z * 1.3, z) + comma(x + z * 0.14, y - z * 1.3, z),
          period: (x, y, w, z) => ring(x + z * 0.24, y - z * 0.05, z * 0.27, z * 0.27) + dot(x + z * 0.24, y - z * 0.05, z * 0.08),
          cap: (x, y, w, z) => bars(x, y + z * 0.17, w, z, 3),
          low: (x, y, w, z) => pen(`M${at(x - z * 0.02, y + z * 0.2)}L${at(x + w + z * 0.02, y - z * 0.95)}`),
          space: (x, y, w, z) => pen(`M${at(x, y + z * 0.22)}C${at(x + 0.03, y - z * 0.2, x + 0.03, y - z * 0.5, x, y - z * 0.88)}`, 0.4) + hash(x, y - z * 1.22, z),
          swap: (x, y, w, z, more, mid) => swirl(x - z * 0.1, mid, x + w + z * 0.1, y, z),
          para: (x, y, w, z) => pilcrow(x - z * 0.12, y - z * 0.72, z * 0.95),
          nopara: (x, y, w, z) => pilcrow(x + z * 0.62, y + z * 0.12, z) + note('no', x, y, z * 0.85),
          ring: (x, y, w, z, more) => ring(x + w / 2, y - z * 0.27, w / 2 + z * 0.22, z * 0.6) + (more ? ringed(more, x + w / 2, y - z * 1.24, z * 0.66) : ''),
          under: (x, y, w, z, more) => bars(x, y + z * 0.2, w, z, 1) + (more ? ringed(more, x + w / 2, y - z * 1.16, z * 0.74) : ''),
          wavy: (x, y, w, z, more) => waves(x, y + z * 0.3, w, z) + (more ? ringed(more, x + w / 2, y - z * 1.16, z * 0.74) : ''),
          stet: (x, y, w, z) => pen(`M${at(x, y - z * 0.28)}L${at(x + w, y - z * 0.28)}`) + dots(x, y + z * 0.28, w, z) + ringed('stet', x + w / 2, y - z * 1.16, z * 0.74),
          letter: (x, y, w, z, more) => MARKS.low(x, y, w, z) + note(more, x + w / 2 + z * 0.12, y - z * 1.08, z * 0.95),
          word: (x, y, w, z, more) => pen(`M${at(x, y - z * 0.28)}L${at(x + w, y - z * 0.28)}`) + note(more, x + w / 2, y - z * 0.98, z * 0.95),
          right: (x, y, w, z) => pen(`M${at(x - z * 0.55, y - z * 0.95)}L${at(x - z * 0.25, y - z * 0.95)}L${at(x - z * 0.25, y + z * 0.25)}L${at(x - z * 0.55, y + z * 0.25)}`),
          left: (x, y, w, z) => pen(`M${at(x - z * 0.25, y - z * 0.95)}L${at(x - z * 0.55, y - z * 0.95)}L${at(x - z * 0.55, y + z * 0.25)}L${at(x - z * 0.25, y + z * 0.25)}`),
          open: (x, y, w, z) => pen(`M${at(x + z * 0.55, y - z * 0.95)}L${at(x + z * 0.25, y - z * 0.95)}L${at(x + z * 0.25, y + z * 0.25)}L${at(x + z * 0.55, y + z * 0.25)}`),
        };
        // a line of text with its marks: {name:letters|more}. The letters are printed, the mark goes on them.
        const plain = row => row.replace(/\{\w+:([^|}]*)\|?[^}]*\}/g, '$1');
        const written = (row, x, y, z) => {
          let before = '', marks = '', rest = row; const look = /^([^{]*)\{(\w+):([^|}]*)\|?([^}]*)\}/;
          for (let hit = look.exec(rest); hit; hit = look.exec(rest)) {
            before += hit[1]; const from = x + wide(before, z), letters = hit[3].trimEnd(), w = letters ? wide(letters, z) : hit[3] ? wide(hit[3], z) : 0;
            marks += MARKS[hit[2]](from, y, w, z, hit[4], from + wide(hit[3].slice(0, +hit[4] || 0), z)); before += hit[3]; rest = rest.slice(hit[0].length);
          }
          return said(plain(row), x, y, z, 400, 'start', TEXT) + marks;
        };
        const sizeFor = (rows, most, room) => Math.min(most, ...rows.map(row => most * room / Math.max(1, wide(plain(row), most))));
        const lines = (rows, most) => (x, y, room, tall) => { const z = sizeFor(rows, most, room - 6), step = tall / rows.length; return rows.map((row, i) => written(row, x + 2, y + step * (i + 0.72), z)).join(''); };
        const sample = (row, tall) => ({ tall: tall || 11.5, pic: (x, y, room) => written(row, x + (/^\{(right|left|nopara)/.test(row) ? 4.5 : 1), y + 7.8, sizeFor([row], 4.9, room - 5)) });
        const clean = (row, tall) => ({ tall: tall || 11.5, pic: (x, y, room) => said(row, x + 0.5, y + 7.8, sizeFor([row], 4.5, room - 1.5), 400, 'start', '#1b2a41') });
        const boldly = row => ({ tall: 10.6, pic: (x, y, room) => { const z = sizeFor([row], 4.4, room - 3), [one, two, three] = row.split('*'), w1 = wide(one, z), w2 = wide(two, z, 700); return said(one, x + 0.5, y + 7.8, z) + said(two, x + 0.5 + w1, y + 7.8, z, 700) + said(three.trimStart(), x + 0.5 + w1 + w2 + (three[0] === ' ' ? z * 0.28 : 0), y + 7.8, z); } });

        // the marks on their own, for the lists and for the margin: x, y is the middle
        const SIGNS = {
          dele: (x, y, z) => pen(`M${at(x - z * 0.3, y + z * 0.5)}C${at(x - z * 0.12, y + z * 0.46, x - z * 0.02, y + z * 0.3, x + z * 0.02, y + z * 0.08)}` + curl(x + z * 0.02, y + z * 0.08, z * 1.05)),
          strike: (x, y, z) => pen(`M${at(x - z * 0.75, y + z * 0.2)}L${at(x + z * 0.25, y + z * 0.2)}C${at(x + z * 0.45, y + z * 0.2, x + z * 0.45, y, x + z * 0.42, y - z * 0.1)}` + curl(x + z * 0.42, y - z * 0.1, z * 0.9)),
          deleclose: (x, y, z) => SIGNS.dele(x, y, z * 0.8) + arcs(x - z * 0.42, x + z * 0.42, y - z * 0.5, y + z * 0.5, z),
          caret: (x, y, z) => caret(x, y - z * 0.25, z * 1.1), comma: (x, y, z) => caret(x, y - z * 0.32, z * 1.2) + comma(x, y + z * 0.18, z * 1.2),
          apos: (x, y, z) => vee(x, y + z * 0.32, z * 1.2) + comma(x, y - z * 0.18, z * 1.2), quote: (x, y, z) => vee(x, y + z * 0.36, z * 1.4) + comma(x - z * 0.09, y - z * 0.2, z * 1.2) + comma(x + z * 0.11, y - z * 0.2, z * 1.2),
          cap: (x, y, z) => bars(x - z * 0.35, y - z * 0.18, z * 0.7, z * 1.4, 3), slash: (x, y, z) => pen(`M${at(x - z * 0.22, y + z * 0.5)}L${at(x + z * 0.22, y - z * 0.5)}`),
          period: (x, y, z) => ring(x, y, z * 0.36, z * 0.36) + dot(x, y, z * 0.09), para: (x, y, z) => pilcrow(x, y + z * 0.42, z * 1.15), space: (x, y, z) => hash(x, y, z * 1.2),
          nopara: (x, y, z) => pilcrow(x + z * 0.5, y + z * 0.42, z * 1.1) + note('no', x - z * 0.35, y + z * 0.3, z * 0.8),
          close: (x, y, z) => arcs(x - z * 0.32, x + z * 0.32, y - z * 0.18, y + z * 0.18, z * 1.1), swap: (x, y, z) => swirl(x - z * 0.45, x, x + z * 0.45, y + z * 0.32, z * 0.95),
          under: (x, y, z) => bars(x - z * 0.6, y, z * 1.2, z, 1), wavy: (x, y, z) => waves(x - z * 0.6, y, z * 1.2, z), dots: (x, y, z) => dots(x - z * 0.65, y, z * 1.3, z * 1.3), dashes: (x, y, z) => [-0.62, -0.17, 0.28].map(v => pen(`M${at(x + v * z, y)}L${at(x + (v + 0.3) * z, y)}`)).join(''),
          ring: (x, y, z) => ring(x, y, z * 0.65, z * 0.36), hyphen: (x, y, z) => bars(x - z * 0.25, y - z * 0.1, z * 0.5, z * 1.6, 2), question: (x, y, z) => note('?', x, y + z * 0.36, z), colon: (x, y, z) => ringed(':', x, y + z * 0.25, z * 0.85), semicolon: (x, y, z) => note(';', x, y + z * 0.25, z),
          right: (x, y, z) => MARKS.right(x + z * 0.4, y + z * 0.35, 0, z), left: (x, y, z) => MARKS.left(x + z * 0.4, y + z * 0.35, 0, z), middle: (x, y, z) => MARKS.right(x + z * 0.1, y + z * 0.35, 0, z) + MARKS.open(x - z * 0.1, y + z * 0.35, 0, z), frame: (x, y, z) => MARKS.open(x - z * 0.85, y + z * 0.35, 0, z) + MARKS.right(x + z * 0.85, y + z * 0.35, 0, z),
          // French and Spanish shapes
          leg: (x, y, z) => pen(`M${at(x - z * 0.22, y + z * 0.5)}L${at(x + z * 0.16, y - z * 0.5)}M${at(x - z * 0.02, y)}L${at(x + z * 0.22, y + z * 0.5)}`),
          stem: (x, y, z) => pen(`M${at(x, y - z * 0.5)}L${at(x, y + z * 0.4)}`) + dot(x, y + z * 0.42, z * 0.12),
          cross: (x, y, z) => pen(`M${at(x - z * 0.14, y + z * 0.4)}L${at(x + z * 0.14, y - z * 0.4)}M${at(x - z * 0.34, y - z * 0.11)}L${at(x + z * 0.34, y - z * 0.11)}M${at(x - z * 0.34, y + z * 0.11)}L${at(x + z * 0.34, y + z * 0.11)}`),
          post: (x, y, z) => pen(`M${at(x, y - z * 0.5)}L${at(x, y + z * 0.5)}`) + hash(x, y - z * 0.26, z * 0.85),
          bracket: (x, y, z) => pen(`M${at(x + z * 0.45, y - z * 0.22)}L${at(x - z * 0.45, y - z * 0.22)}L${at(x - z * 0.45, y + z * 0.22)}L${at(x + z * 0.45, y + z * 0.22)}`),
          stair: (x, y, z) => pen(`M${at(x - z * 0.45, y + z * 0.35)}L${at(x, y + z * 0.35)}L${at(x, y - z * 0.35)}L${at(x + z * 0.45, y - z * 0.35)}`),
        };
        const drawn = (name, x, y, z) => (name[0] === '(' ? ringed(name.slice(1), x, y + z * 0.22, z * 0.72) : name[0] === '=' ? note(name.slice(1), x, y + z * 0.25, z * 0.8) : SIGNS[name](x, y, z));
        const spanOf = (name, z) => (name[0] === '(' ? wideOf(name.slice(1), z * 0.72, 700) + z * 0.6 : name[0] === '=' ? wideOf(name.slice(1), z * 0.8, 700) : ['strike', 'middle', 'frame', 'under', 'wavy', 'dots', 'dashes', 'ring', 'nopara'].includes(name) ? z * 1.45 : z * 0.8);
        const inRow = (names, x, y, z, side) => { const list = names.split(' '), gap = z * 0.45, all = list.reduce((sum, name) => sum + spanOf(name, z), 0) + gap * (list.length - 1); let from = side ? x : x - all / 2; return list.map(name => { const w = spanOf(name, z), out = drawn(name, from + w / 2, y, z); from += w + gap; return out; }).join(''); };
        const sign = (names, tall, big) => ({ tall: tall || 11.5, pic: (x, y, room) => { const z = big || 7, all = names.split(' ').reduce((sum, name) => sum + spanOf(name, z) + z * 0.45, 0); return inRow(names, x + room / 2, y + (tall || 11.5) / 2, Math.min(z, z * room / all)); } });

        const ONE = {
          del: ['strike', 'We saw {del:the }the moon.', 'We saw the moon.'], ins: ['caret', 'She went {ins:|to }school.', 'She went to school.'],
          cap: ['cap', 'My friend {cap:m}aya sings.', 'My friend Maya sings.'], low: ['slash', 'I like the {low:W}inter.', 'I like the winter.'],
          period: ['period', 'The bus is late{period:}', 'The bus is late.'], comma: ['comma', 'Red{comma:} blue and green', 'Red, blue and green'],
          apos: ['apos', 'It isn{apos:}t raining.', 'It isn’t raining.'], space: ['space', 'Come with{space:}me.', 'Come with me.'],
          close: ['close', 'A butter{close: }fly', 'A butterfly'], swap: ['swap', 'My best fr{swap:ei|1}nd', 'My best friend'],
          para: ['para', 'We slept. {para:}Dawn came.', ''], sp: ['ring (sp', 'I {ring:beleive|sp} you.', 'I believe you.'],
        };
        const TWO = {
          cutclose: ['deleclose', 'We were al{cutclose:l}most there.', 'We were almost there.'], letter: ['slash =e', 'It is diff{letter:a|e}rent.', 'It is different.'], word: ['=went', 'He {word:goed|went} home.', 'He went home.'],
          twice: ['swap (tr', 'I {swap:it have |3}here.', 'I have it here.'], quote: ['quote', '{quote:}Run!{quote:} she said.', '“Run!” she said.'],
          hyphen: ['hyphen', 'A two{ins: |=}year{ins: |=}old boy', 'A two-year-old boy'], colon: ['colon', 'Bring this{colon:|:} a pen.', 'Bring this: a pen.'], 
          spell: ['ring (sp', 'I have {ring:3|sp} cats.', 'I have three cats.'], stet: ['dots (stet', 'A {stet:very} old tree', 'A very old tree'], nopara: ['nopara', '{nopara:}     Then it stopped.', 'Then it stopped.'],
          ital: ['under (ital', 'I read {under:Hatchet|ital}.', ''], bold: ['wavy (bf', 'Do {wavy:not|bf} touch.', 'Do *not* touch.'], right: ['right', '{right:}Move me over.', ''], middle: ['middle', '{right:}The End{open:}', ''],
        };
        const HOW = [['The{space:}cat {del:cat }sat by the window', 'space slash strike'], ['wa{swap:ct|1}hing the{ins:| first} snow fall', '(tr slash =first'], ['on {cap:m}aple {cap:s}treet{period:}', '(cap slash (cap slash period']];
        const EDITED = ['{cap:o}ur school garden {ins:|is }full of {del:of }bees. They', 'visit every {low:F}lower, and each one carries pol{close: }len', 'to the{space:}next{period:}  Last week my fr{swap:ei|1}nd counted', 'forty{comma:} fifty{comma:} even sixty bees{period:}  {para:}We also saw a', 'butterfly. That{apos:}s why we {stet:never} cut the wild', 'flowers too e{ins:|a}rly.'];
        const EDITED_CLEAN = ['Our school garden is full of bees. They visit every flower, and each one', 'carries pollen to the next. Last week my friend counted forty, fifty, even', 'sixty bees.', '     We also saw a butterfly. That’s why we never cut the wild flowers', 'too early.'];
        const EASY = ['{cap:o}n {cap:s}aturday we went to {del:the }the beach. The water was', 'cold{comma:} but the {low:S}un was warm. My brother b{ins:|u}ilt a castle', 'with four towers{period:}  Then a big wave came and washed it', 'away. “That{apos:}s not fair!{quote:} he shouted. We laughed and', 'started ag{swap:ia|1}n.'];
        const HARD = ['A well{ins: |=}known baker once told me that patience is the only secret', 'ingredient. She used three things{colon:|:} flour, water and salt. The dough', 'rested{space:}overnight, and it{cut:’}s crust turned gold in the oven. {para:}Years later', 'I asked her for the recipe. She laughed and handed me a {del:a }card. It', 'said {ring:2|sp} words: “Wait longer.” I still {swap:it have|3}, and every loaf to{close: }day', 'reminds me of her {low:K}itchen.'];
        const FRENCH = ['samedi matin, nous avons marché jusqu’au au parc.', 'Mon frère avait oublié son balon. Nous avons joué', 'à la cachette'];
        const SPANISH = ['el sábado fuimos al al parque. Mi hermano olvidó', 'su pelotta. Cuándo llegamos a la casa, cenamos', 'juntos'];
        const bare = rows => rows.map(plain);
        const inMargin = (x, y, room, tall) => {
          const cut = x + room * 0.63, step = (tall - 9) / HOW.length, z = sizeFor(HOW.map(row => row[0]), 5.6, room * 0.63 - 8);
          return HOW.map(([row, side], i) => written(row, x + 3, y + 9 + step * (i + 0.68), z) + inRow(side, cut + 4, y + 9 + step * (i + 0.68) - z * 0.3, 6.2, 'left')).join('') + line(cut, y + 1, cut, y + tall, 0.35, null, '1.4 1.1');
        };
        const CARD = ['strike', 'caret', 'cap', 'slash', 'period', 'comma', 'apos', 'quote', 'space', 'close', 'swap', 'para', 'ring (sp', 'dots (stet'];
        const FORMS = ['(sp', '(cap', '(lc', '(tr', '(stet', '(ital', '(bf', '(rom', '(wf', '(ww', '(awk', '(wdy', '(fl', '(fr'];
        const SAME = [['dele', 'dele slash', 'dele slash'], ['caret', 'leg', 'leg'], ['caret', 'leg', 'stem'], ['space', 'cross', 'post'], ['close', 'close', 'close'], ['swap (tr', 'swap', 'swap'], ['cap (cap', 'cap (cap.', 'cap (c.a.'], ['slash (lc', 'slash (bdc.', 'ring (c.b.'], ['under (ital', 'under (ital.', 'under (cva.'], ['wavy (bf', 'under (gr.', 'wavy (negr.'], ['para', 'bracket (alinéa', 'stair'], ['middle', 'middle', 'frame'], ['dots (stet', 'dots (bon', 'dashes (Vale']];
        const gapRow = { tall: 8, pic: () => '' };
        // i18n-skip-end
        const where = (x, y, room, tall) => {
          const cut = room * 0.63, one = 'In the line: where the mistake is', two = 'In the margin: what to do';
          return box(x, y - 1, room, tall + 2, '#fff', 2) + say(one, x + 3, y + 5, fitSize(one, 4.2, cut - 6), 700) + say(two, x + cut + 3, y + 5, fitSize(two, 4.2, room - cut - 6), 700) + inMargin(x, y, room, tall);
        };
        const first = (key, words) => [sign(ONE[key][0]), words, sample(ONE[key][1]), clean(ONE[key][2])];
        const other = (key, words, after) => [sign(TWO[key][0], 10.6, 6.6), words, sample(TWO[key][1], 10.6), after || (key === 'bold' ? boldly(TWO[key][2]) : clean(TWO[key][2], 10.6))];
        const NAMES = ['Take it out', 'Put this in', 'Make it a capital', 'Make it a small letter', 'Put in a period', 'Put in a comma', 'Put in an apostrophe', 'Put in quotation marks', 'Put in a space', 'Close the gap', 'Change places', 'Start a new paragraph', 'Check the spelling', 'Leave it as it was'];
        const oneCard = (x, y, room, tall) => {
          const head = 'My proofreading marks', columns = 2, step = (tall - 13) / (NAMES.length / columns), half = (room - 8) / columns;
          return `<rect x="${num(x)}" y="${num(y)}" width="${num(room)}" height="${num(tall)}" fill="#fff" stroke="#1b2a41" stroke-width=".35" stroke-dasharray="2 1.4"/>` + say(head, x + 5, y + 8.2, fitSize(head, 5, room - 10), 700)
            + NAMES.map((words, i) => { const left = x + 4 + Math.floor(i / (NAMES.length / columns)) * half, mid = y + 11 + step * (i % (NAMES.length / columns) + 0.5); return inRow(CARD[i], left + 12, mid, 6) + say(words, left + 28, mid + 1.5, fitSize(words, 4.3, half - 30, 400), 400); }).join('');
        };
        return {
          how: ['Proofreading marks: how they work',
            ['p', 'Proofreading marks are a short code for fixing a text on paper. One mark goes in the line, on the exact spot. Another goes in the margin beside that line. Whoever types the final copy can then work quickly and does not have to guess.'],
            ['gap', 2],
            ['draw', 48, where],
            ['h', 'Marking so that others can read it'],
            ['dots', ['Use a pen in another colour. Red is the custom, but any colour that stands out will do.', 'Print or write the draft with an empty line between the lines. That is where your marks go.', 'Two mistakes in one line? List them in the margin from left to right, with a slash between them.', 'Draw a circle around a note such as “sp” or “cap”. The circle means: this is an instruction, do not type it.', 'Many mistakes in one word? Cross the word out and write the whole word again above it.']],
            ['h', 'Reading like a proofreader'],
            ['steps', ['Put the text away for a while, so that you see it with fresh eyes.', 'Read it out loud, slowly. Your ear catches missing words.', 'Read it again for one thing at a time: first the ends of the sentences, then the capitals, then the spelling.', 'For spelling, start with the last sentence and go back to the first. You then see the words, not the story.', 'When everything is fixed, read the clean copy once more. New mistakes slip in while old ones are being fixed.']],
            ['small', 'These are the marks used most in Canada and the United States. Teachers and publishers change some of them, so follow the list you are given. Britain has its own standard, BS 5261, and there is an international one, ISO 5776. On a computer, the tools for suggesting or tracking changes do the same job.'],
          ],
          first: ['The twelve marks to learn first',
            ['table', ['Mark', 'What it tells the writer', 'In a sentence', 'After the change'], [2.4, 4.6, 5.2, 4.8], [
              first('del', 'Take this out.'), first('ins', 'Put this in. Write the missing word or letter above the line.'), first('cap', 'Make this a capital letter.'), first('low', 'Make this a small letter.'),
              first('period', 'Put in a period.'), first('comma', 'Put in a comma.'), first('apos', 'Put in an apostrophe.'), first('space', 'Put in a space.'),
              first('close', 'Take the space out and join the parts.'), first('swap', 'Change places: these letters or words are in the wrong order.'), [sign(ONE.para[0]), 'Start a new paragraph here.', sample(ONE.para[1]), 'The second sentence begins on a new line.'],
              first('sp', 'Check the spelling of this word.'),
            ], { bold: false }],
            ['small', 'Everybody draws the loop for “take out” a little differently. Its name, dele or deleatur, is Latin: “delete” and “let it be taken out”.'],
          ],
          more: ['More marks',
            ['table', ['Mark', 'What it tells the writer', 'In a sentence', 'After the change'], [2.6, 5.2, 5, 4.6], [
              other('cutclose', 'Take out the letter and close the gap.'), other('letter', 'Use this letter instead.'), other('word', 'Use this word instead.'), other('twice', 'These words change places.'),
              other('quote', 'Put in quotation marks.'), other('hyphen', 'Put in a hyphen.'), other('colon', 'Put in a colon. Other marks, such as ? or !, go in the same way.'),
              other('spell', 'Spell it out: write it as a word.'), other('stet', 'Leave it as it was. The change was a mistake.'), other('nopara', 'No new paragraph: go on in the same line.'),
              other('ital', 'Set this in italics.', 'The title is in slanted letters.'), other('bold', 'Set this in bold.'), other('right', 'Move this to the right. Turn the bracket round for the left.', 'The line begins farther in.'), other('middle', 'Put this in the middle of the line.', 'The words are centred.'),
            ], { bold: false, size: 0.93 }],
          ],
          margin: ['Short forms for the margin',
            ['p', 'Short forms save space in the margin. Circle them, so that nobody types them into the text.'],
            ['table', ['Short form', 'Stands for', 'What to do'], [2, 5.6, 7], [
              ['**spell out**, or spelling', 'Write a number or a short form as a word, or check the spelling.'], ['**capital**', 'Use a capital letter. “caps” means the whole word.'], ['**lower case**', 'Use small letters.'], ['**transpose**', 'Let two letters or words change places.'], ['**stet**, Latin for “let it stand”', 'Do not make this change. Leave the text as it was.'], ['**italics**', 'Use slanted letters.'], ['**boldface**', 'Use heavy letters.'], ['**roman**', 'Go back to ordinary letters, not slanted ones.'], ['**wrong font**', 'These letters are of another kind than the rest.'], ['**wrong word**', 'It sounds or looks right but is not the word you want, such as “to” instead of “too”.'], ['**awkward**', 'Say this more smoothly.'], ['**wordy**', 'Say this in fewer words.'], ['**flush left**', 'Begin at the left margin.'], ['**flush right**', 'End at the right margin.'],
            ].map((row, i) => [sign(FORMS[i], 7.4, 6.4), ...row]), { bold: false, size: 0.92 }],
            ['h', 'Our own marks'],
            ['p', 'Has your class or your teacher agreed on other marks? Add them here.'],
            ['table', ['Our mark', 'What it means'], [2, 7], [[' ', gapRow], [' ', gapRow], [' ', gapRow]]],
          ],
          compare: ['The marks in French and Spanish',
            ['p', 'Some marks are the same everywhere. Others are not, so choose the list that goes with the language of the text. The first sign goes in the line; a word in a circle goes in the margin.'],
            ['table', ['To fix', 'For English', 'For French (Québec)', 'For Spanish'], [4, 4, 4, 4], [
              'Take something out', 'Put in a letter', 'Put in a word', 'Put a space in', 'Close up a gap', 'Let two letters change places', 'Capital letter', 'Small letter', 'Slanted letters (italics)', 'Bold letters', 'New paragraph', 'Centre the line', 'Leave the text as it was',
            ].map((words, i) => [words, ...SAME[i].map(names => sign(names, 9.5, 6))])],
            ['small', 'The French signs follow the list of the Office québécois de la langue française. In that list the sign # means a space that must not break at the end of a line. The Spanish signs follow the style guide of the European Union; a publisher in Latin America may use other ones. The short forms: bdc. is bas de casse, gr. is gras; c.a. is caja alta, c.b. is caja baja, cva. is cursiva, negr. is negrita.'],
          ],
          practice: ['Practice: use the marks',
            ['h', '1. What did the editor want?'],
            ['p', 'Read the marks, then write the clean text on the lines.'],
            ['draw', 96, lines(EDITED, 6.6)],
            ['gap', 4],
            ['lines', 9],
            ['page'],
            ['h', '2. A day at the beach'],
            ['p', 'Find the 10 mistakes and mark each one on its spot.'],
            ['draw', 84, lines(bare(EASY), 6.4)],
            ['h', '3. The baker'],
            ['p', 'This one is harder. Find 10 things to change. One of them is a place where a new paragraph should begin.'],
            ['draw', 98, lines(bare(HARD), 6)],
          ],
          answers: ['Answers to the practice',
            ['h', '1. What did the editor want?'],
            ['draw', 34, lines(EDITED_CLEAN, 4.8)],
            ['h', '2. A day at the beach'],
            ['draw', 66, lines(EASY, 5.4)],
            ['h', '3. The baker'],
            ['draw', 86, lines(HARD, 5.4)],
          ],
          card: ['Cards to cut out',
            ['p', 'Cut along the broken lines. Glue the card on thick paper and keep it in your notebook.'],
            ['draw', 100, oneCard], ['gap', 6], ['draw', 100, oneCard],
          ],
          both: ['Practice in French and in Spanish',
            ['p', 'Mark the mistakes, then write the clean text on the lines.'],
            ['h', 'A French text'],
            ['p', 'There are 4 mistakes. Mark them with the French signs.'],
            ['draw', 42, lines(FRENCH, 6.4)], ['lines', 3],
            ['h', 'A Spanish text'],
            ['p', 'There are 5 mistakes. Mark them with the Spanish signs.'],
            ['draw', 42, lines(SPANISH, 6.4)], ['lines', 3],
            ['h', 'What to find'],
            ['small', '**French:** a capital letter at the beginning; “au” is there twice; “ballon” has two l; the period at the end.'],
            ['small', '**Spanish:** a capital letter at the beginning; “al” is there twice; “pelota” has one t; no accent on “cuando” here; the period at the end.'],
          ],
        };
      });
