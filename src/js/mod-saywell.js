    /**
     * Posters "Say what you really mean" (Dave, 27 December 2026: posters that tell students "how to express themselves more specifically and say what
     * they really mean rather than using the same word"; "at least 24 different words/phrases"). Each sheet: the poster (one page to hang up: the better words by
     * what is meant), what each word adds, plain sentences made clearer, a practice page and its answers. The words are ours (SAYWELL, saywell.js) and stay English.
     */
    const SAYPAGES = (() => {
      const { en } = PUNCT, own = text => (I18N.cur === 'en' ? text : en(text)), ownSay = text => (text === '' ? '' : own(text));
      const UP_TO = [['all', 'All grades'], ['2', 'Kindergarten to grade 2'], ['4', 'Up to grade 4'], ['6', 'Up to grade 6'], ['8', 'Up to grade 8']];
      const HUES = ['#0b5d7a', '#8a3b12', '#1f6b3a', '#5b2a86', '#9a1f4b', '#6b5200'], TINTS = ['#e8f3f7', '#fbeee6', '#e9f5ec', '#f2ebf8', '#fbe9ef', '#f8f2dc'];
      const gradeOf = grade => (grade ? grade + '+' : 'K+'), capital = text => text.charAt(0).toUpperCase() + text.slice(1);
      const startsHere = sentence => /(^|[.?!:]\s*[“”"]*\s*|“)___/.test(sentence) || /^[“"]?___/.test(sentence);
      const filled = (sentence, answer) => (startsHere(sentence) ? capital(answer) : answer);
      // the poster on paper: one page, the words as large as the page allows; with what each word adds (o.means) it is the page to read at a desk
      function drawn(K, data, groups, o) {
        const { say, flow, box, wideOf, LEFT, WIDE, INK } = K, gap = 4, wide = (WIDE - gap) / 2, NOTE = '#44506a';
        const put = (text, x, y, room, size, weight) => { const f = flow(ownSay(text), x, y, room, size, weight || 400, 1.24); return { rows: f.rows, body: f.body }; };
        const inner = across => (wide - 8 - (across - 1) * 3) / across, tagRoom = z => (o.tags ? z * 1.5 : 0);
        // the rows of a card: one word, or two beside each other on the poster; a long phrase has a row of its own
        const rowsOf = (group, z, across) => { const out = []; let open = null; group[1].forEach(one => { const long = across > 1 && wideOf(ownSay(one[0]), z * 1.1, 700) > inner(2) - tagRoom(z); if (across < 2 || long) { out.push([one]); if (across < 2) open = null; } else if (open) { open.push(one); open = null; } else { open = [one]; out.push(open); } }); return out; };
        const rowTall = (row, z) => z * 1.34 + (o.means ? put(row[0][2], 0, 0, wide - 8, z * 0.82).rows * z * 1.02 : 0) + z * 0.3;
        const cardTall = (group, z, across) => z * 2.9 + rowsOf(group, z, across).reduce((sum, row) => sum + rowTall(row, z), 0);
        // the two columns that come out most even; within a column the order stays
        const columns = (z, across) => { const talls = groups.map(group => cardTall(group, z, across) + gap); let best = null; for (let set = 0; set < 2 ** groups.length; set += 2) {   // the first group is always at the top left
          const parts = [[], []], sum = [0, 0]; groups.forEach((group, at) => { const side = set >> at & 1; parts[side].push(at); sum[side] += talls[at]; }); const most = Math.max(...sum); if (!best || most < best.most - 0.01) best = { parts, most, talls }; } return best; };
        return ['draw', 224, (left, top) => {
          let y = top, out = '';
          if (!o.means) {
            const askSize = Math.min(9.6, 9.6 * (WIDE - 12) / Math.max(1, wideOf(ownSay(data.ask), 9.6, 700)));
            out += `<rect x="${LEFT}" y="${y}" width="${WIDE}" height="17" rx="3" fill="${o.colour ? '#17233b' : '#fff'}" stroke="#17233b" stroke-width=".7"/>` + say(ownSay(data.ask), LEFT + WIDE / 2, y + 8.5 + askSize * 0.35, askSize, 700, 'middle', o.colour ? '#fff' : INK); y += 21;
          } else { const why = put(data.why, LEFT, y + 3, WIDE, 4.2); out += why.body; y += why.rows * 5.2 + 2; }
          const keep = put(data.keep, LEFT + 4, 0, WIDE - 8, 3.9), keepTall = o.means ? keep.rows * 4.84 + 9.5 : -gap, room = top + 222 - keepTall - gap - y;
          const fits = across => { let z = o.means ? 5.4 : 8.4; while (z > 2.6 && columns(z, across).most > room + gap) z -= 0.1; return z; };
          const one = fits(1), two = o.means ? 0 : fits(2), across = two > one ? 2 : 1, z = Math.max(one, two), plan = columns(z, across);
          plan.parts.forEach((part, at) => {
            const x = LEFT + at * (wide + gap), extra = part.length ? Math.max(0, Math.min(48, (room + gap - part.reduce((sum, k) => sum + plan.talls[k], 0)) / part.length)) : 0; let here = y;
            part.forEach(k => {
              const group = groups[k], rows = rowsOf(group, z, across), tall = plan.talls[k] - gap + extra, ink = o.colour ? HUES[k % 6] : INK, head = z * 1.95, size = Math.min(z * 1.12, z * 1.12 * (wide - 8) / Math.max(1, wideOf(ownSay(group[0]), z * 1.12, 700))), more = extra / (rows.length + 0.6); let base = here + head + z * 1.3 + more * 0.6;
              out += `<rect x="${x.toFixed(2)}" y="${here.toFixed(2)}" width="${wide.toFixed(2)}" height="${tall.toFixed(2)}" rx="2.5" fill="${o.colour ? TINTS[k % 6] : '#fff'}" stroke="${ink}" stroke-width=".6"/>`
                + (o.colour ? `<path d="M${x} ${(here + head).toFixed(2)} v${(2.5 - head).toFixed(2)} a2.5 2.5 0 0 1 2.5 -2.5 h${(wide - 5).toFixed(2)} a2.5 2.5 0 0 1 2.5 2.5 v${(head - 2.5).toFixed(2)} z" fill="${ink}"/>` : `<path d="M${x} ${(here + head).toFixed(2)} h${wide.toFixed(2)}" stroke="${ink}" stroke-width=".6"/>`)
                + say(ownSay(group[0]), x + 4, here + head * 0.5 + size * 0.36, size, 700, 'start', o.colour ? '#fff' : INK);
              rows.forEach(row => {
                row.forEach(([word, grade, means], spot) => {
                  const cell = row.length > 1 || across > 1 && wideOf(ownSay(word), z * 1.1, 700) <= inner(2) - tagRoom(z) ? inner(2) : wide - 8, from = x + 4 + spot * (inner(2) + 3), tag = o.tags ? gradeOf(grade) : '', full = wideOf(ownSay(word), z * 1.1, 700), shown = Math.min(z * 1.1, z * 1.1 * (cell - tagRoom(z)) / Math.max(1, full));
                  out += say(ownSay(word), from, base, shown, 700, 'start', ink) + (tag ? (o.means ? say(own(tag), from + cell, base, z * 0.72, 400, 'end', NOTE) : say(own(tag), from + full * shown / (z * 1.1) + 1.2, base, z * 0.5, 400, 'start', NOTE)) : '');
                  if (o.means) out += put(means, from, base + z * 1.06, wide - 8, z * 0.82).body;
                });
                base += rowTall(row, z) + more;
              });
              here += tall + gap;
            });
          });
          if (o.means) { const foot = top + 222 - keepTall; out += box(LEFT, foot, WIDE, keepTall, '#fff', 2.5) + say(TX('When the plain word is just right'), LEFT + 4, foot + 5.6, 4.2, 700) + put(data.keep, LEFT + 4, foot + 10.6, WIDE - 8, 3.9).body; }
          return out;
        }];
      }
      const NAMES = { D: 'sayD', F: 'sayF', V: 'sayV', P: 'sayP' };
      SAYWELL.forEach(([number, id, group, title, ask, why, keep, every, swaps, tries, talk]) => {
        const data = { ask, why, keep };
        REF11.make(number, 'say-' + id, title, 'A poster and a lesson in English: better words, grouped by what you really mean, each with what it adds and its grade level. With plain sentences made clearer, a practice page and answers.',
          { group: NAMES[group], tags: 'class', grades: 'K3 46 79 1012', web: true },
          [['poster', 'The poster'], ['means', 'What each word adds'], ['clearer', 'Sentences made clearer'], ['practice', 'Practice page', false], ['answers', 'Answers to the practice page', false]],
          [pSel('grade', 'Words for', 'all', UP_TO), pBool('tags', 'Grade beside each word', true), pBool('colour', 'Colour on the poster', true)],
          (K, get) => {
            const to = get('grade') === 'all' ? 12 : +get('grade'), groups = every.map(([name, words]) => [name, words.filter(one => one[1] <= to)]).filter(one => one[1].length), some = list => { const now = list.filter(one => one[0] <= to); return now.length ? now : list.slice(0, 2); };
            const now = some(tries), bank = [...new Set(now.map(one => one[2]))].sort((one, two) => one.localeCompare(two)), o = { means: get('means'), tags: get('tags'), colour: get('colour') };
            const poster = K.say ? [drawn(K, data, groups, Object.assign({}, o, { means: false }))] : [['note', `**${ownSay(ask)}**`], ['p', ownSay(why)], ['poster', groups.map(([name, words], at) => [ownSay(name), o.colour ? HUES[at % 6] : '#17233b', o.colour ? TINTS[at % 6] : '#fff', words.map(([word, grade, means]) => [ownSay(word), o.tags ? own(gradeOf(grade)) : '', o.means ? ownSay(means) : ''])])], ['h', 'When the plain word is just right'], ['p', ownSay(keep)]];
            return {
              poster: [title, ...poster],
              means: K.say && ['What each word adds', ...(get('printSize') === 'large' ? [['p', ownSay(why)], ...groups.flatMap(([name, words]) => [['h', ownSay(name)], ['table', null, [4, o.tags ? 1.4 : 0.01, 8], words.map(([word, grade, means]) => [ownSay(word), o.tags ? own(gradeOf(grade)) : '\u2060', ownSay(means)])]]), ['h', 'When the plain word is just right'], ['p', ownSay(keep)]] : [drawn(K, data, groups, Object.assign({}, o, { means: true }))])],   // on the web page the meanings stand on the cards
              clearer: ['Say it more clearly', ['table', ['Plain', 'Clearer', 'What we know now'], [4, 5.4, 4], some(swaps).map(([, flat, clear, what]) => [ownSay(flat), `**${ownSay(clear)}**`, ownSay(what)]), { bold: false }], ['h', 'Talk about it'], ['dots', talk.map(ownSay)]],
              practice: ['Practice: which word says it best?', ['p', 'Choose the right words from the box. Read the whole sentence first.'], ['note', bank.map(ownSay).join('   •   ')], ['steps', now.map(one => ownSay(one[1].replace('___', '{30}')))], ['h', 'Your turn'], ['lines', 3, 'Write about something that happened to you, and use two words from the poster.']],
              answers: ['Answers', ['table', ['Question', 'Best answer', 'Also right'], [1.7, 5, 5], now.map((one, at) => [String(at + 1), `**${ownSay(filled(one[1], one[2]))}**`, one[3].length ? ownSay(one[3].join(', ')) : '–']), { bold: false }], ['small', 'Other words can be right too, when the student can say why.']]
            };
          });
      });
      return { startsHere };
    })();
