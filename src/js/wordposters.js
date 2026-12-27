    /**
     * Word posters to hang up (Dave, 27 December 2026: "Posters are more graphic design oriented"): one big lettered word, one idea, one set of colours on each.
     * Every poster is one page, drawn on the frame of the sheets, 20 to 201 across and 9 to 262 down. The words stay English.
     * hundred: 100 ways to say a word. friendly: 15 words, each with what it means and a sentence. phrases: everyday phrases, with friends and more formal.
     * quilt: many overused words, a patch for each. alphabet: a list from A to Z on coloured ribbons.
     */
    const WORDART = (() => {
      const LEFT = 20, RIGHT = 201, WIDE = 181, MID = 110.5, TOP = 9, LOW = 262, DARK = '#1c2340';
      const num = value => +(+value).toFixed(2);
      const rect = (x, y, wide, tall, fill, round, edge, thick) => `<rect x="${num(x)}" y="${num(y)}" width="${num(wide)}" height="${num(tall)}" rx="${round || 0}" fill="${fill}"${edge ? ` stroke="${edge}" stroke-width="${thick || 0.6}"` : ''}/>`;
      const disc = (x, y, size, fill, edge, thick) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(size)}" fill="${fill}"${edge ? ` stroke="${edge}" stroke-width="${thick || 0.6}"` : ''}/>`;
      const shape = (way, fill, edge, thick) => `<path d="${way}" fill="${fill || 'none'}"${edge ? ` stroke="${edge}" stroke-width="${thick || 0.8}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
      const place = (x, y, body, size, turn) => `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(turn || 0)}) scale(${num(size == null ? 1 : size)})">${body}</g>`;
      const sign = letter => LETTERING[letter] || LETTERING[letter.normalize('NFD')[0]] || LETTERING['-'];
      // big lettering: how wide, and drawn. o: anchor, track (space between the letters), hop (every letter a little up, down and turned), cut (a thick edge around the word), shade (a second word behind it)
      const wideOf = (text, size, track) => [...text].reduce((sum, letter) => sum + sign(letter)[0] * size / 1000 + (track || 0) * size, 0) - (track || 0) * size;
      const fit = (text, most, room, track) => Math.min(most, most * room / wideOf(text, most, track));
      function letters(text, x, y, size, fill, o) {
        o = o || {}; const track = (o.track || 0) * size, full = wideOf(text, size, o.track); let here = x - (o.anchor === 'middle' ? full / 2 : o.anchor === 'end' ? full : 0); const spots = [];
        [...text].forEach((letter, at) => { const [wide, way] = sign(letter), step = wide * size / 1000; if (way) spots.push([here + step / 2, wide, way, o.hop ? [-1, 0.8, -0.4, 1][at % 4] * o.hop : 0]); here += step + track; });
        const all = (dx, dy, paint, thick) => spots.map(([middle, wide, way, hop]) => `<g transform="translate(${num(middle + dx)} ${num(y + dy + hop * size * 0.012)}) rotate(${num(hop * 1.6)}) scale(${+(size / 1000).toFixed(5)}) translate(${-wide / 2} 0)"><path d="${way}" fill="${paint}"${thick ? ` stroke="${paint}" stroke-width="${num(thick * 1000 / size)}" stroke-linejoin="round"` : ''}/></g>`).join('');
        return (o.shade ? all(size * 0.035, size * 0.045, o.shade, o.cut || 0) : '') + (o.cut ? all(0, 0, o.edge || '#fff', o.cut) : '') + all(0, 0, fill);
      }
      // running text in any colour: broken into rows; returns how tall it is and what to draw
      function text(K, words, x, y, room, size, o) {
        o = o || {}; const weight = o.weight || 400, lead = (o.lead || 1.22) * size, rows = ['']; words.split(' ').forEach(word => { const last = rows[rows.length - 1], now = last ? last + ' ' + word : word; if (last && K.wideOf(now, size, weight) > room) rows.push(word); else rows[rows.length - 1] = now; });
        return { rows: rows.length, tall: rows.length * lead, body: rows.map((row, at) => K.say(row, x, y + at * lead, size, weight, o.anchor || 'start', o.ink || DARK)).join('') };
      }
      const shrink = (K, words, most, room, weight) => Math.min(most, most * room / Math.max(1, K.wideOf(words, most, weight || 700)));
      // ---- small drawings, 20 units high around their middle ----
      const smile = (ink, wide) => disc(-3.4, -1.6, 1.05, ink) + disc(3.4, -1.6, 1.05, ink) + shape(`M${-(wide || 3.6)} 2.4Q0 ${(wide || 3.6) + 3.4} ${wide || 3.6} 2.4`, 'none', ink, 1.1);
      const sun = (gold, ink) => Array.from({ length: 12 }, (_, at) => place(0, 0, shape('M-2.2 -11.4L0 -16.5L2.2 -11.4Z', gold), 1, at * 30)).join('') + disc(0, 0, 10, gold) + disc(-6.2, 2.2, 1.7, '#ff8f6b') + disc(6.2, 2.2, 1.7, '#ff8f6b') + smile(ink);
      const spark = fill => shape('M0 -5Q0.7 -0.7 5 0Q0.7 0.7 0 5Q-0.7 0.7 -5 0Q-0.7 -0.7 0 -5Z', fill);
      const star = fill => shape(Array.from({ length: 10 }, (_, at) => { const far = at % 2 ? 4.4 : 10, angle = at * Math.PI / 5; return `${at ? 'L' : 'M'}${num(Math.sin(angle) * far)} ${num(-Math.cos(angle) * far)}`; }).join('') + 'Z', fill, fill, 2.4);
      // a person: head and shoulders. hair: short, long, curls, bun, scarf, cap
      function person(skin, hairTone, hair, shirt, mouth) {
        const back = { long: shape('M-9.4 -3Q-10 -13.5 0 -13.5Q10 -13.5 9.4 -3L10.4 8.5Q0 12.5 -10.4 8.5Z', hairTone), curls: [[-8, -6], [-9.4, -0.6], [8, -6], [9.4, -0.6], [-4.5, -10.6], [4.5, -10.6], [0, -12]].map(([x, y]) => disc(x, y, 4.6, hairTone)).join(''), bun: disc(0, -13.4, 4.4, hairTone), scarf: shape('M-10 -1Q-11 -14 0 -14Q11 -14 10 -1Q10.5 7 12 13L-12 13Q-10.5 7 -10 -1Z', hairTone) }[hair] || '';
        const front = { short: shape('M-8.9 -2.4Q-10.4 -12.6 -1 -12.8Q10.6 -13.2 8.9 -2.4Q7.6 -6.6 3.4 -7.4Q-3 -6.2 -6.6 -7.2Q-8.2 -5.4 -8.9 -2.4Z', hairTone), long: shape('M-8.8 -1.6Q-9.6 -12.2 0 -12.2Q9.6 -12.2 8.8 -1.6Q6.6 -7.6 0.6 -8.6Q-5 -7 -8.8 -1.6Z', hairTone), curls: shape('M-8.6 -3.4Q-7 -10.8 0 -10.8Q7 -10.8 8.6 -3.4Q4 -7.4 0 -6.6Q-4 -7.4 -8.6 -3.4Z', hairTone), bun: shape('M-8.8 -2Q-9.4 -11.8 0 -11.8Q9.4 -11.8 8.8 -2Q5.4 -7.8 0 -7.8Q-5.4 -7.8 -8.8 -2Z', hairTone), scarf: shape('M-8.8 0Q-9 -9.6 0 -9.6Q9 -9.6 8.8 0Q10.6 -13 0 -13Q-10.6 -13 -8.8 0Z', hairTone), cap: shape('M-9.2 -4Q-9 -12.8 0 -12.8Q9 -12.8 9.2 -4Z', hairTone) + rect(-9.4, -5.4, 22, 2.4, hairTone, 1.2) }[hair];
        const open = mouth === 'open' ? shape('M-3.4 2.4Q0 3.4 3.4 2.4Q3 7 0 7Q-3 7 -3.4 2.4Z', '#7c1f2b') : shape('M-3.2 2.8Q0 5.8 3.2 2.8', 'none', DARK, 1);
        return back + shape('M-15 22Q-15 11 -5 10.4L5 10.4Q15 11 15 22Z', shirt) + rect(-3, 6, 6, 7, skin, 2.6) + disc(-8.8, 0.4, 1.7, skin) + disc(8.8, 0.4, 1.7, skin) + shape('M-8.6 -2Q-8.6 -10 0 -10Q8.6 -10 8.6 -2Q8.6 9 0 9Q-8.6 9 -8.6 -2Z', skin) + front + disc(-3.4, -0.8, 1, DARK) + disc(3.4, -0.8, 1, DARK) + disc(-5.6, 2.4, 1.3, '#e8705a') + disc(5.6, 2.4, 1.3, '#e8705a') + open;
      }
      const PEOPLE = [['#f1c7a3', '#6b3f22', 'short', '#2f7de1', 'open'], ['#8d5a3b', '#231815', 'curls', '#f2553d', 'smile'], ['#e0a878', '#1f1a1d', 'long', '#12977f', 'open'], ['#c98d5e', '#7a3fa0', 'scarf', '#ffb703', 'smile'], ['#f6d5b8', '#c8642b', 'bun', '#7a3fa0', 'open'], ['#6f4630', '#e63950', 'cap', '#12977f', 'smile']].map(one => () => person(...one));

      // ---- 100 ways to say … ----
      function hundred(K, word, words, tone) {
        const list = [...words].sort((one, two) => one.localeCompare(two)), band = 78, columns = 5, hang = 6.4;
        let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.paper, 4) + shape(`M${LEFT} ${TOP + band}V${TOP + 4}q0 -4 4 -4H${RIGHT - 4}q4 0 4 4V${TOP + band - 12}Q${MID + 30} ${TOP + band + 12} ${LEFT} ${TOP + band - 6}Z`, tone.ground);
        out += letters('100', LEFT + 9, TOP + 33, 30, tone.pop, { track: -0.02 }) + letters('ways', LEFT + 10, TOP + 47, 13, '#fff') + letters('to say', LEFT + 10, TOP + 60, 13, '#fff');
        const size = fit(word, 74, 104, -0.02); out += letters(word, RIGHT - 9, TOP + 40 + size * 0.27, size, '#fff', { anchor: 'end', track: -0.02, hop: 1.4, shade: tone.deep });
        const groups = []; list.forEach(one => { const first = one[0].toUpperCase(), last = groups[groups.length - 1]; if (last && last[0] === first) last[1].push(one); else groups.push([first, [one]]); });
        const top = TOP + band + 8, room = LOW - 5 - top, rows = Math.ceil(list.length / columns), step = room / rows; let at = 0;
        const needs = Array.from({ length: columns }, (_, column) => Math.max(...list.slice(column * rows, column * rows + rows).map(one => K.wideOf(one, 10, 600)), 1)), most = needs.reduce((sum, one) => sum + one, 0), size2 = Math.min(5.6, 10 * (WIDE - 12 - columns * hang - (columns - 1) * 3) / most), spare = (WIDE - 12 - columns * hang - most * size2 / 10) / (columns - 1), from = needs.map((_, column) => LEFT + 6 + column * (hang + spare) + needs.slice(0, column).reduce((sum, one) => sum + one * size2 / 10, 0));
        groups.forEach(([first, some], turn) => some.forEach((one, spot) => {
          const column = Math.floor(at / rows), row = at % rows, x = from[column], y = top + row * step + step * 0.62, ink = tone.inks[turn % tone.inks.length];
          if (!spot || !row) out += letters(first, x + hang / 2 - 0.6, y, 6.6, ink, { anchor: 'middle' });
          out += K.say(one, x + hang, y, size2, 600, 'start', DARK); at++;
        }));
        return out;
      }

      // ---- 15 words, each with what it means and a sentence ----
      function friendly(K, word, lines, tip, tone) {
        let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.sky, 4) + shape(`M${LEFT} ${LOW - 46}Q${LEFT + 50} ${LOW - 64} ${MID} ${LOW - 48}T${RIGHT} ${LOW - 54}V${LOW - 4}q0 4 -4 4H${LEFT + 4}q-4 0 -4 -4Z`, tone.hill);
        out += place(LEFT + 21, TOP + 25, sun('#ffc933', DARK), 1.2, -8) + place(RIGHT - 13, TOP + 12, star('#ffc933'), 0.55, 14) + place(RIGHT - 24, TOP + 40, star('#fff'), 0.32, -10) + place(RIGHT - 9, TOP + 32, spark('#fff'), 0.7);
        out += letters('Other ways to say', MID + 6, TOP + 12.5, 10.4, DARK, { anchor: 'middle' });
        const size = fit(word, 46, 104, 0); out += letters(word, MID + 6, TOP + 36 + size * 0.36, size, tone.word, { anchor: 'middle', hop: 1.6, cut: 4.2, shade: DARK });
        const top = TOP + 61, gap = 3.4, wide = (WIDE - 10 - gap * 2) / 3, tall = 29.4;
        lines.slice(0, 15).forEach(([swap, means, sentence], at) => {
          const x = LEFT + 5 + at % 3 * (wide + gap), y = top + Math.floor(at / 3) * (tall + 2.4), ink = tone.inks[(at + Math.floor(at / 3)) % tone.inks.length];
          let size3 = 4.3, first, second; do { size3 -= 0.1; first = text(K, means, 4, 12.9, wide - 7, size3 * 0.84, { ink: '#4a5270', lead: 1.16 }); second = text(K, sentence, 4, 12.9 + first.tall + size3 * 0.55, wide - 7, size3, { weight: 600, lead: 1.16 }); } while (size3 > 3 && 12.9 + first.tall + second.tall + size3 * 0.55 - size3 * 0.7 > tall - 1);
          out += place(x, y, rect(0.9, 1.1, wide, tall, DARK, 3.4) + rect(0, 0, wide, tall, '#fff', 3.4, DARK, 0.5) + letters(swap, 4, 8.2, fit(swap, 7.6, wide - 8), ink) + first.body + second.body, 1, [-0.9, 0.5, 0.9, 0.7, -0.6][at % 5]);
        });
        const y = LOW - 34; out += place(LEFT + 17, LOW - 18.6, PEOPLE[2](), 0.84) + place(RIGHT - 17, LOW - 18.6, PEOPLE[1](), 0.84);
        const said = text(K, tip, MID, y + 18.6, 102, 4.9, { anchor: 'middle', weight: 600 });
        out += shape(`M${MID - 50} ${y + 2}h100q5 0 5 5v6l6 5l-6 1v5q0 5 -5 5h-100q-5 0 -5 -5v-5l-6 -1l6 -5v-6q0 -5 5 -5Z`, '#fff', DARK, 0.6) + letters('Which one do you mean?', MID, y + 11.4, 7, tone.word, { anchor: 'middle' }) + said.body;
        return out;
      }

      // ---- everyday phrases: with friends, and more formal ----
      function phrases(K, title, list, tone) {
        let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.ground, 4) + disc(RIGHT - 20, TOP + 20, 15, tone.pop) + disc(RIGHT - 31, TOP + 33, 6, tone.soft) + disc(RIGHT - 9, TOP + 41, 2.6, '#fff');
        out += letters(title[0], LEFT + 9, TOP + 22, fit(title[0], 21, 130), '#fff', { track: -0.01 }) + letters(title[1], LEFT + 9, TOP + 42, fit(title[1], 21, 150), tone.pop, { track: -0.01 });
        const top = TOP + 48, step = (LOW - 2 - top) / list.length, tall = step - 4.4, wide = 143, even = Math.min(...list.flatMap(([, relaxed, formal]) => [...relaxed, ...formal]).map(one => shrink(K, one, 4.6, (wide - 14) / 2 - 1, 400)));
        list.forEach(([phrase, relaxed, formal], at) => {
          const right = at % 2, x = right ? LEFT + 5 : RIGHT - 5 - wide, y = top + at * step, ink = tone.inks[at % tone.inks.length], side = right ? x + wide : x, way = right ? 1 : -1;
          out += place(right ? RIGHT - 20 : LEFT + 20, y + tall - 17.6, PEOPLE[[1, 3, 5, 4, 2, 0][at % 6]](), 0.98) + shape(`M${side} ${y + 14}L${side + way * 9} ${y + 13}L${side} ${y + 24}Z`, '#fff') + rect(x, y, wide, tall, '#fff', 6);
          out += letters(phrase, x + 6, y + 11.6, fit(phrase, 10.5, wide - 14), ink);
          const half = (wide - 14) / 2, start = y + 19.4, lead = (tall - 24.6) / 4;
          [['With friends', relaxed], ['More formal', formal]].forEach(([name, some], column) => {
            const from = x + 5.5 + column * (half + 3);
            out += rect(from, start - 4.3, half, 5.8, column ? ink : tone.tints[at % tone.tints.length], 2.9) + K.say(name, from + 3, start - 0.15, 3.5, 700, 'start', column ? '#fff' : DARK);
            some.forEach((one, row) => { out += K.say(one, from + 1, start + 3 + (row + 0.62) * lead, even, 400, 'start', DARK); });
          });
        });
        return out;
      }

      // ---- a quilt of overused words ----
      function quilt(K, title, patches, tone) {
        const columns = 3, rows = Math.ceil(patches.length / columns), top = TOP + 47, gap = 2.2, wide = (WIDE - gap * (columns - 1)) / columns, tall = (LOW - top - gap * (rows - 1)) / rows;
        let out = letters(title[0], LEFT, TOP + 19, fit(title[0], 23, 145), DARK, { track: -0.015 }) + letters(title[1], LEFT, TOP + 40, fit(title[1], 23, 145), tone.word, { track: -0.015 });
        out += [[0, 0], [1, 0], [0, 1], [1, 1]].map(([across, down], at) => place(RIGHT - 34 + across * 17, TOP + 3 + down * 17, rect(0, 0, 17, 17, tone.patches[at * 2 % 6][0]) + shape(['M0 17A17 17 0 0 1 17 0V17Z', 'M0 0A17 17 0 0 1 17 17H0Z', 'M0 0H17A17 17 0 0 1 0 17Z', 'M17 0V17A17 17 0 0 1 0 0Z'][at], tone.patches[at * 2 % 6][1]))).join('');
        patches.forEach(([word, swaps], at) => {
          const [ground, corner, ink] = tone.patches[(at + Math.floor(at / columns)) % tone.patches.length], x = LEFT + at % columns * (wide + gap), y = top + Math.floor(at / columns) * (tall + gap);
          out += rect(x, y, wide, tall, ground) + shape([`M${num(x + wide)} ${num(y)}v18a18 18 0 0 1 -18 -18Z`, `M${num(x + wide)} ${num(y)}v18h-18a18 18 0 0 1 18 -18Z`][at % 2], corner);
          out += letters(word, x + 4.5, y + 13, fit(word, 13, wide - 26, -0.01), ink, { track: -0.01 });
          const half = (wide - 10) / 2, each = Math.ceil(swaps.length / 2), lead = (tall - 21.5) / each;
          swaps.forEach((one, spot) => { const column = Math.floor(spot / each); out += K.say(one, x + 4.8 + column * (half + 1), y + 18.5 + (spot % each + 0.7) * lead, shrink(K, one, 4.3, half - 1, 600), 600, 'start', ink); });
        });
        return out;
      }

      // ---- a list from A to Z on ribbons ----
      function alphabet(K, title, list, tone) {
        let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.paper, 4);
        out += Array.from({ length: 70 }, (_, at) => { const x = LEFT + 5 + (at * 47.3) % (WIDE - 10), y = TOP + 4 + (at * 31.7) % 42, ink = tone.ribbons[at * 3 % tone.ribbons.length]; const clear = (line, base, most) => { const size = fit(line, most, 150); return y > base - size && y < base + size * 0.35 && Math.abs(x - MID) < wideOf(line, size) / 2 + 4; }; return clear(title[0], TOP + 23, 21) || clear(title[1], TOP + 41, 14) ? '' : place(x, y, at % 3 ? rect(-1.6, -0.7, 3.2, 1.4, ink, 0.7) : disc(0, 0, 1, ink), 1, at * 37); }).join('');
        out += letters(title[0], MID, TOP + 23, fit(title[0], 21, 150), tone.word, { anchor: 'middle', hop: 1, cut: 5, edge: tone.paper }) + letters(title[1], MID, TOP + 41, fit(title[1], 14, 150), DARK, { anchor: 'middle', cut: 4, edge: tone.paper });
        const half = Math.ceil(list.length / 2), top = TOP + 50, step = (LOW - 4 - top) / half, wide = (WIDE - 14) / 2, tall = step - 2.2;
        list.forEach(([letter, word, means], at) => {
          const column = Math.floor(at / half), x = LEFT + 5 + column * (wide + 4), y = top + at % half * step, ink = tone.ribbons[at % tone.ribbons.length];
          out += shape(`M${num(x + tall / 2)} ${num(y)}H${num(x + wide)}l-4 ${num(tall / 2)}l4 ${num(tall / 2)}H${num(x + tall / 2)}Z`, ink) + disc(x + tall / 2, y + tall / 2, tall / 2 + 0.5, '#fff', ink, 1.3) + letters(letter, x + tall / 2, y + tall / 2 + 3.4, 9.6, ink, { anchor: 'middle' });
          out += letters(word, x + tall + 2.6, y + tall * 0.46, fit(word, 6.6, wide - tall - 10), '#fff') + K.say(means, x + tall + 2.8, y + tall * 0.83, shrink(K, means, 3.5, wide - tall - 9, 400), 600, 'start', '#fff');
        });
        return out;
      }
      const TONES = {
        coral: { paper: '#fff7ea', ground: '#e2452d', deep: '#8f1f12', pop: '#ffd23f', inks: ['#d13a23', '#0c7c86', '#7a3fa0', '#b36a00', '#1f7a3d'] },
        meadow: { sky: '#9fdcf0', hill: '#5fb562', word: '#e2452d', inks: ['#d13a23', '#0c6f9a', '#7a3fa0', '#1f7a3d', '#b0427c'] },
        night: { ground: '#27296b', pop: '#ffc933', soft: '#ff7f6a', inks: ['#c8371f', '#0b7a75', '#7a3fa0', '#0c5f9e'], tints: ['#ffe0d6', '#d3f1ec', '#ecdff6', '#d9ebf9'] },
        quilt: { word: '#e2452d', patches: [['#0c6f7a', '#ffc933', '#fff'], ['#ffc933', '#e2452d', '#1c2340'], ['#c8371f', '#ffd9cc', '#fff'], ['#cfe9e4', '#0c6f7a', '#1c2340'], ['#4a3589', '#ff9a7a', '#fff'], ['#ffd9cc', '#4a3589', '#1c2340']] },
        ribbons: { paper: '#fffaf0', word: '#7a3fa0', ribbons: ['#c8371f', '#b85500', '#8a6a00', '#2f7a34', '#0b7a75', '#0c67a3', '#4a4bb5', '#7a3fa0', '#b0316f'] }
      };
      return { hundred, friendly, phrases, quilt, alphabet, TONES };
    })();
