    /**
     * Word posters to hang up (Dave, 27 December 2026: "Posters are more graphic design oriented"): one big lettered word, one idea, one set of colours on each.
     * Every poster is one page, drawn on the frame of the sheets, 20 to 201 across and 9 to 262 down. The words stay English.
     * hundred: 100 (75, 50) ways to say a word. glossary: what the words mean. friendly: 15 words, each with what it means and a sentence. phrases: everyday phrases, with friends and more formal.
     * collection, meanings: the words of one word collection, large, and with what they mean on ribbons.
     * quilt: many overused words, a patch for each. alphabet: a list from A to Z on coloured ribbons.
     */
    // i18n-skip-start: the posters are English in every language of the app
    const WORDART = (() => {
      const LEFT = 20, RIGHT = 201, WIDE = 181, MID = 110.5, TOP = 9, DARK = '#1c2340';
      let LOW = 262; const stretch = more => { LOW = 262 + more; }, more = () => LOW - 262;   // taller paper than Letter: MODEL10 says how much, while it draws
      const num = value => +(+value).toFixed(2);
      let mono = false, line = 0.4;   // black and white: every coloured shape is white with a dark line, to colour in
      const paint = (fill, edge, thick) => (!mono ? `fill="${fill}"${edge ? ` stroke="${edge}" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"` : ''}` : fill === 'none' || fill === DARK ? `fill="${fill}"${edge ? ` stroke="${DARK}" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"` : ''}` : `fill="#fff" stroke="${DARK}" stroke-width="${line}" stroke-linejoin="round"`);
      const rect = (x, y, wide, tall, fill, round, edge, thick) => `<rect x="${num(x)}" y="${num(y)}" width="${num(wide)}" height="${num(tall)}" rx="${round || 0}" ${paint(fill, edge, thick || 0.6)}/>`;
      const disc = (x, y, size, fill, edge, thick) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(size)}" ${paint(fill, edge, thick || 0.6)}/>`;
      const oval = (x, y, wide, tall, fill, edge, thick) => shape(`M${num(x - wide)} ${num(y)}a${wide} ${tall} 0 1 0 ${wide * 2} 0a${wide} ${tall} 0 1 0 ${-wide * 2} 0Z`, fill, edge, thick);
      const shape = (way, fill, edge, thick) => `<path d="${way}" ${paint(fill || 'none', edge, thick || 0.8)}/>`;
      const blush = (x, y, size) => (mono ? '' : disc(x, y, size, '#ff8f7a'));
      const place = (x, y, body, size, turn) => `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(turn || 0)}) scale(${num(size == null ? 1 : size)})">${body}</g>`;
      const sign = letter => LETTERING[letter] || LETTERING[letter.normalize('NFD')[0]] || LETTERING['-'];
      // big lettering: how wide, and drawn. o: anchor, track (space between the letters), hop (every letter a little up, down and turned), cut (a thick edge around the word), shade (a second word behind it)
      const wideOf = (text, size, track) => [...text].reduce((sum, letter) => sum + sign(letter)[0] * size / 1000 + (track || 0) * size, 0) - (track || 0) * size;
      const fit = (text, most, room, track) => Math.min(most, most * room / wideOf(text, most, track));
      function letters(text, x, y, size, fill, o) {
        o = o || {}; const track = (o.track || 0) * size, full = wideOf(text, size, o.track); let here = x - (o.anchor === 'middle' ? full / 2 : o.anchor === 'end' ? full : 0); const spots = [];
        [...text].forEach((letter, at) => { const [wide, way] = sign(letter), step = wide * size / 1000; if (way) spots.push([here + step / 2, wide, way, o.hop ? [-1, 0.8, -0.4, 1][at % 4] * o.hop : 0]); here += step + track; });
        const all = (dx, dy, paint, thick) => spots.map(([middle, wide, way, hop]) => `<g transform="translate(${num(middle + dx)} ${num(y + dy + hop * size * 0.012)}) rotate(${num(hop * 1.6)}) scale(${+(size / 1000).toFixed(5)}) translate(${-wide / 2} 0)"><path d="${way}" fill="${paint}"${thick ? ` stroke="${paint}" stroke-width="${num(thick * 1000 / size)}" stroke-linejoin="round"` : ''}/></g>`).join('');
        if (mono) return size > 15 || o.open ? all(0, 0, DARK, 1.1) + all(0, 0, '#fff') : all(0, 0, DARK);
        return (o.shade ? all(size * 0.035, size * 0.045, o.shade, o.cut || 0) : '') + (o.cut ? all(0, 0, o.edge || '#fff', o.cut) : '') + all(0, 0, fill);
      }
      const write = (K, words, x, y, size, weight, anchor, fill) => K.say(words, x, y, size, weight, anchor, mono ? DARK : fill);
      // running text in any colour: broken into rows; returns how tall it is and what to draw
      function text(K, words, x, y, room, size, o) {
        o = o || {}; const weight = o.weight || 400, lead = (o.lead || 1.22) * size, rows = ['']; words.split(' ').forEach(word => { const last = rows[rows.length - 1], now = last ? last + ' ' + word : word; if (last && K.wideOf(now, size, weight) > room) rows.push(word); else rows[rows.length - 1] = now; });
        return { rows: rows.length, tall: rows.length * lead, body: rows.map((row, at) => write(K, row, x, y + at * lead, size, weight, o.anchor || 'start', o.ink || DARK)).join('') };
      }
      const shrink = (K, words, most, room, weight) => Math.min(most, most * room / Math.max(1, K.wideOf(words, most, weight || 700)));
      // ---- small drawings, 20 units high around their middle ----
      const eyes = (y, apart) => disc(-(apart || 3.4), y == null ? -1.6 : y, 1.05, DARK) + disc(apart || 3.4, y == null ? -1.6 : y, 1.05, DARK);
      const curve = (y, wide, deep) => shape(`M${-wide} ${y}Q0 ${y + deep} ${wide} ${y}`, 'none', DARK, 1.1);
      const smile = (y, apart) => eyes(y, apart) + blush(-(apart || 3.4) - 2.8, (y == null ? -1.6 : y) + 3.2, 1.5) + blush((apart || 3.4) + 2.8, (y == null ? -1.6 : y) + 3.2, 1.5) + curve((y == null ? -1.6 : y) + 3.6, 3.2, 5);
      const frown = y => eyes(y) + curve((y == null ? -1.6 : y) + 6.4, 2.8, -3.6), cross = y => eyes(y) + shape(`M-5.6 ${(y || 0) - 4.6}L-2 ${(y || 0) - 3}M5.6 ${(y || 0) - 4.6}L2 ${(y || 0) - 3}`, 'none', DARK, 1.1) + curve((y || 0) + 5.4, 2.8, -2.6);
      const rays = gold => Array.from({ length: 12 }, (_, at) => place(0, 0, shape('M-2.2 -11.4L0 -16.5L2.2 -11.4Z', gold), 1, at * 30)).join('');
      const cloud = fill => shape('M-9 7a5 5 0 0 1 -1 -9.9a7.4 7.4 0 0 1 13.2 -4.2a5.6 5.6 0 0 1 7.6 5.4a4.5 4.5 0 0 1 -0.8 8.7Z', fill);
      const sun = () => rays('#ffb703') + disc(0, 0, 10, '#ffd23f') + smile();
      const HEROES = {
        sun, star: () => shape(tips(5, 12.5, 6.4), '#ffd23f', '#ffd23f', 2.4) + smile(-0.6, 2.8),
        shades: () => rays('#ff9f1c') + disc(0, 0, 10, '#ffd23f') + shape('M-8.6 -4h7.4v2.4a3.4 3.4 0 0 1 -7 0ZM1.2 -4h7.4l-0.4 2.4a3.4 3.4 0 0 1 -7 0ZM-1.4 -3.4h2.8', DARK, DARK, 0.8) + curve(3, 3.2, 4),
        rain: () => [[-7, 11], [-1, 13.5], [5, 11]].map(([x, y]) => shape(`M${x} ${y}q-2 3 0 4.4q2 -1.4 0 -4.4Z`, '#2f7de1')).join('') + cloud('#8fb4d9') + frown(-2),
        drift: () => cloud('#fff') + eyes(-0.6) + shape('M-3 3.4q1.5 -1.4 3 0t3 0', 'none', DARK, 1.1),
        whale: () => shape('M2 -8q-1 -5 -5 -5M2 -8q1 -5 5 -5', 'none', '#2f7de1', 1.4) + shape('M-14 -7q3 0 4 3.6Q-4 -9 4 -7.6Q14 -6 14 2Q14 10 3 10Q-9 10 -11 0q-4 0 -5 -4q2 0.4 3 -0.4q-1.6 -1 -1 -2.6Z', '#2f7de1') + shape('M-6 7.4Q4 12 13.4 4Q11 10 3 10Q-3 10 -6 7.4Z', '#d9ebf9') + disc(7.4, -0.6, 1.1, DARK) + shape('M9 3.2q2.4 0.6 4 -1', 'none', DARK, 1),
        mouse: () => shape('M8 8q8 0 6 -7', 'none', '#e79aa8', 1.4) + disc(-7, -6, 5, '#a9adbd') + disc(7, -6, 5, '#a9adbd') + disc(-7, -6, 2.8, '#f3b5bf') + disc(7, -6, 2.8, '#f3b5bf') + oval(0, 2.4, 9.4, 8.4, '#c5c9d6') + eyes(0) + disc(0, 3.6, 1.2, '#e2452d') + curve(5.4, 2, 2.2),
        flower: () => Array.from({ length: 8 }, (_, at) => place(0, 0, oval(0, -8.4, 3.7, 5, '#ff7f9e'), 1, at * 45)).join('') + disc(0, 0, 6.6, '#ffd23f') + eyes(-1.2, 2.4) + curve(1.6, 2.2, 3),
        alien: () => shape('M-4 -9L-6 -14M4 -9L6 -14', 'none', '#2f7a34', 1.2) + disc(-6, -14, 1.7, '#ffd23f') + disc(6, -14, 1.7, '#ffd23f') + shape('M0 -10Q11 -10 10 0Q9 11 0 11Q-9 11 -10 0Q-11 -10 0 -10Z', '#7ac74f') + [[-5, -1], [0, -4], [5, -1]].map(([x, y]) => disc(x, y, 2.5, '#fff') + disc(x, y, 1.2, DARK)).join('') + curve(4.6, 3.2, 3.6),
        balloon: () => shape('M0 12q-3 3 0 5t0 4', 'none', DARK, 0.7) + shape('M-1.6 13L0 10L1.6 13Z', '#e2452d') + shape('M0 -12Q10 -12 10 -2Q9 8 0 11Q-9 8 -10 -2Q-10 -12 0 -12Z', '#f2553d') + smile(-3),
        lens: () => shape('M6.4 6.4L13 13', 'none', '#8a5a2b', 4) + disc(-1, -1, 10, '#d9ebf9', '#4a4bb5', 2.4) + place(-1, -1, smile(), 1),
        mountain: () => shape('M-16 11L-3 -12L4 -1L7 -5L16 11Z', '#7d86a8') + shape('M-3 -12L-7.4 -4.2L-4.6 -5.6L-2.4 -3.4L0.4 -6.6Z', '#fff') + place(-2.6, 4, cross(0), 0.9),
        plane: () => shape('M-14 -1L14 -11L3 12L-1.4 3.4Z', '#fff', '#0c67a3', 0.9) + shape('M-1.4 3.4L14 -11L-6 1.4L-5.4 9Z', '#9fdcf0', '#0c67a3', 0.9),
        bang: () => shape('M-4.6 -13h9.2q1.4 0 1.2 1.6L3.6 3.4h-7.2L-5.8 -11.4q-0.2 -1.6 1.2 -1.6Z', '#e2452d') + disc(0, 9, 4, '#e2452d') + eyes(-7.6, 2) + curve(-4.2, 1.8, 2),
        flame: () => shape('M0 -14Q2 -7 7 -3Q11 2 8 7Q5 12 0 12Q-6 12 -8.6 7Q-11 1 -6 -4Q-5 0 -3 0Q-4 -8 0 -14Z', '#f2553d') + shape('M0 -3Q5 2 4.6 6.4Q3 11 0 11Q-4 11 -5 6.6Q-5 3.6 -2.6 1.6Q-2 4 -0.6 3.6Q-1.4 0 0 -3Z', '#ffd23f') + eyes(5.6, 2) + curve(8, 1.6, 1.8),
        volcano: () => shape('M-3 -9q-6 -1 -5 -5q4 -2 5 1q2 -4 5 0q5 -1 4 3q-2 2 -5 1Z', '#f2553d') + shape('M-14 12L-5 -8H5L14 12Z', '#8a5a4a') + shape('M-5 -8H5L6.6 -4.4Q4 -1 2.4 -4Q0 0 -2 -4Q-4.4 -1.4 -6.6 -4.4Z', '#ffb703') + cross(4),
        ghost: () => shape('M-9 12V-2Q-9 -12 0 -12Q9 -12 9 -2V12L6 9L3 12L0 9L-3 12L-6 9Z', '#fff', '#7a3fa0', 1) + disc(-3.2, -2.6, 1.7, DARK) + disc(3.2, -2.6, 1.7, DARK) + oval(0, 3.4, 1.8, 2.6, DARK),
        moon: () => shape('M4 -12A12.4 12.4 0 1 0 12 6A10 10 0 0 1 4 -12Z', '#ffd23f') + shape('M-7 0q1.6 1.6 3.2 0M-1 2.4q1.6 1.6 3.2 0', 'none', DARK, 1) + shape('M-5 6.4q2 1.4 3.6 0.6', 'none', DARK, 1) + shape('M6 -9h4l-4 4.4h4M12 -14h3l-3 3.4h3', 'none', DARK, 0.9),
        bubble: () => shape('M-9 -11H9Q13 -11 13 -7V3Q13 7 9 7H0L-7 13V7H-9Q-13 7 -13 3V-7Q-13 -11 -9 -11Z', '#2f7de1') + shape('M-3.4 0.6Q0 1.8 3.4 0.6Q3 4.6 0 4.6Q-3 4.6 -3.4 0.6Z', '#fff') + disc(-3.6, -4, 1.3, mono ? DARK : '#fff') + disc(3.6, -4, 1.3, mono ? DARK : '#fff'),
        rocket: () => place(0, 0, shape('M-3 9L0 17L3 9Z', '#ffb703') + shape('M-5 3L-10 10L-4 9ZM5 3L10 10L4 9Z', '#e2452d') + shape('M0 -15Q7 -8 5 9H-5Q-7 -8 0 -15Z', '#eef3f9', '#4a5270', 0.7) + shape('M0 -15Q3.8 -11 5 -7H-5Q-3.8 -11 0 -15Z', '#e2452d') + eyes(-1.4, 2) + curve(1.4, 1.8, 2.4), 1, 28),
        boot: () => shape('M-9 -12H2V-1Q10 0 12 4V8H-9Z', '#b36a2e') + rect(-10, 8, 23, 3.4, '#5a3216', 1.4) + rect(-10, -13, 13, 3.6, '#e0a04a', 1.4) + shape('M-1 -6h3M-1 -3h3', 'none', '#fff', 1) + place(-4.4, 1.6, eyes(0, 2) + curve(2.4, 1.6, 2.2), 1),
        owl: () => shape('M-8 -12L-3 -9H3L8 -12L9 0Q9 12 0 12Q-9 12 -9 0Z', '#8a5a2b') + disc(-4.2, -3, 4.3, '#fff') + disc(4.2, -3, 4.3, '#fff') + disc(-4.2, -3, 1.8, DARK) + disc(4.2, -3, 1.8, DARK) + shape('M-1.6 -0.6h3.2L0 3Z', '#ffb703') + shape('M-4 6q2 2 4 0q2 2 4 0', 'none', '#fff', 1),
        gift: () => rect(-10, -4, 20, 16, '#12977f', 1) + rect(-11.4, -7.4, 22.8, 5, '#0b7a68', 1) + rect(-1.8, -7.4, 3.6, 19.4, '#ffd23f') + shape('M0 -7.4Q-9 -8 -7 -13Q-2 -14 0 -7.4Q2 -14 7 -13Q9 -8 0 -7.4Z', '#ffd23f'),
        pencil: () => place(0, 0, rect(-4, -10, 8, 17, '#ffd23f') + rect(-4, -14, 8, 4, '#ff8fa3', 1) + shape('M-4 7H4L0 15Z', '#f1c7a3') + shape('M-1.5 12H1.5L0 15Z', DARK) + eyes(-3.4, 1.9) + curve(-0.6, 1.7, 2.4), 1, 24),
        box: () => shape('M-12 -5L-7 -11H7L12 -5Z', '#e0a04a') + rect(-12, -5, 24, 17, '#c98a3c', 1) + letters('?', 0, 8.4, 14, '#fff', { anchor: 'middle' }),
        heart: () => shape('M0 12Q-14 2 -12 -6Q-9 -13 -2 -9Q-0.6 -8 0 -6Q0.6 -8 2 -9Q9 -13 12 -6Q14 2 0 12Z', '#e2452d') + smile(-2.6),
        bulb: () => shape('M-13 -6l-3 -1.6M13 -6l3 -1.6M0 -14.4v-3M-9 -13l-2 -2.4M9 -13l2 -2.4', 'none', '#ffb703', 1.2) + shape('M-4 7Q-4 4 -7 1Q-10 -3 -8 -7Q-5.6 -12 0 -12Q5.6 -12 8 -7Q10 -3 7 1Q4 4 4 7Z', '#ffe27a') + rect(-4, 7, 8, 5.6, '#7d86a8', 1.4) + smile(-4, 2.6),
        worm: () => [-12, -6.4, -0.8].map((x, at) => disc(x, 5 - at % 2 * 1.4, 4.6, at % 2 ? '#7ac74f' : '#5fb562')).join('') + shape('M5 -7L3.4 -11.6M10 -7L11.6 -11.6', 'none', DARK, 1) + disc(7, 0, 7.4, '#7ac74f') + place(7, 0, smile(-1.4, 2.6), 1),
        book: () => shape('M0 -7Q-6 -11 -14 -9V8Q-6 6 0 10Q6 6 14 8V-9Q6 -11 0 -7Z', '#fff', '#4a4bb5', 1.4) + shape('M0 -7V10', 'none', '#4a4bb5', 1.2) + place(-7, -1, disc(0, 0, 1.2, DARK), 1) + place(7, -1, disc(0, 0, 1.2, DARK), 1) + curve(3, 3.4, 2.8),
        cat: () => shape('M-9.6 -3L-8.6 -13L-3 -9H3L8.6 -13L9.6 -3Q10 10 0 10Q-10 10 -9.6 -3Z', '#f29b38') + shape('M-5.4 -1.6h3.6M1.8 -1.6h3.6', 'none', DARK, 1.3) + shape('M-1.2 2h2.4L0 3.6Z', '#e2452d') + shape('M0 3.6V5M-2.4 6h4.8M-8 3l-6 -1M-8 5l-6 1M8 3l6 -1M8 5l6 1', 'none', DARK, 0.7),
        scales: () => shape('M0 -12V10M-7 12H7', 'none', '#4a3589', 2) + shape('M-11 -5L11 -11', 'none', '#4a3589', 1.8) + shape('M-15.4 3L-11 -5L-6.6 3M6.6 -3L11 -11L15.4 -3', 'none', '#4a3589', 0.8) + shape('M-16 3h10a5 5 0 0 1 -10 0Z', '#ffb703') + shape('M6 -3h10a5 5 0 0 1 -10 0Z', '#12977f') + disc(0, -13, 2, '#e2452d'),
        sprout: () => shape('M0 3Q0 -4 0 -7', 'none', '#2f7a34', 1.8) + shape('M0 -5Q-10 -4 -11 -12Q-2 -13 0 -5ZM0 -7Q8 -7 10 -14Q1 -15 0 -7Z', '#5fb562') + shape('M-8 2H8L6 13H-6Z', '#d9743a') + place(0, 7, eyes(-1, 2.2) + curve(1.4, 1.9, 2.4), 1)
      };
      // more little pictures, for the posters of the word collections
      Object.assign(HEROES, {
        pot: () => shape('M-10 -1h-2.6a1.8 1.8 0 0 0 0 3.6h2.6M10 -1h2.6a1.8 1.8 0 0 1 0 3.6h-2.6', 'none', '#8f1f12', 1.6) + rect(-10, -5, 20, 15, '#e2452d', 3.4) + rect(-11.6, -7.4, 23.2, 3.4, '#8f1f12', 1.7) + disc(0, -9.4, 2, '#8f1f12') + smile(0.6, 3.2),
        puck: () => shape('M8.6 -13.4L11.6 -12.4L3.2 6.4Q1.8 9.6 -1.6 9.6H-12V5.8H-2.4Q-0.6 5.8 0.2 4.2Z', '#c07a3a') + shape('M-12 5.8H-7V9.6H-12Z', '#1c2340') + shape('M-9 -4.6V-0.6Q-9 1.8 -4 1.8T1 -0.6V-4.6Z', '#1c2340') + oval(-4, -4.6, 5, 2, '#4a5270'),
        ship: () => rect(-0.8, -13, 1.6, 17, '#5b3a1a') + shape('M1.4 -12Q11.6 -8 10.4 1.6H1.4Z', '#e2452d') + shape('M-1.4 -10Q-10.6 -6 -9.4 1.6H-1.4Z', '#ffd23f') + shape('M-13 3.4H13L8.6 11.6H-8.6Z', '#8a5a2b') + [-5, 0, 5].map(x => disc(x, 7, 1.3, '#ffd9a0')).join(''),
        shell: () => shape('M-3.4 8.4L-6.6 11.6H6.6L3.4 8.4Z', '#e8705a') + shape('M0 10L-11.6 -1.4Q-12 -11.4 0 -11.6Q12 -11.4 11.6 -1.4Z', '#ff9f7a') + shape('M-1.4 7L-6.4 -9M1.4 7L6.4 -9', 'none', '#e8705a', 1) + smile(-2.4),
        note: () => shape('M-5.4 -9.6L9.4 -13V-8L-5.4 -4.6Z', '#7a3fa0') + rect(-5.4, -8, 2, 15.6, '#7a3fa0') + rect(7.4, -11, 2, 15.4, '#7a3fa0') + oval(-7.2, 7.8, 3.9, 3.1, '#7a3fa0') + oval(5.6, 4.6, 3.9, 3.1, '#7a3fa0'),
        castle: () => rect(-0.5, -14, 1, 8, '#5b3a1a') + shape('M0.5 -14L6 -12.2L0.5 -10.4Z', '#e2452d') + shape('M-11.4 11.4V-7.4H-7.6V-4.4H-3.8V-7.4H3.8V-4.4H7.6V-7.4H11.4V11.4Z', '#a9b4c6') + shape('M-3 11.4V8a3 3 0 0 1 6 0V11.4Z', '#6b4a2b') + eyes(-0.4) + blush(-6.4, 2.6, 1.4) + blush(6.4, 2.6, 1.4) + curve(2, 2, 2.4),
        barn: () => shape('M-10.4 11.4V-2.6L-6.4 -9.4L0 -12.6L6.4 -9.4L10.4 -2.6V11.4Z', '#d13a23') + rect(-3.6, 3.4, 7.2, 8, '#fff', 0.6) + shape('M-3.6 3.4L3.6 11.4M3.6 3.4L-3.6 11.4', 'none', '#d13a23', 0.9) + eyes(-4) + blush(-6.2, -1.2, 1.4) + blush(6.2, -1.2, 1.4) + curve(-1.6, 2, 2.2),
        tent: () => shape('M0 -11.4L13 10.4H-13Z', '#2f9a55') + shape('M0 -3.6L4.8 10.4H-4.8Z', '#ffd23f') + shape('M0 -11.4L-1.8 -14M0 -11.4L1.8 -14', 'none', '#6b4a2b', 1.2) + disc(-5.6, 5.4, 1, DARK) + disc(5.6, 5.4, 1, DARK),
        planet: () => disc(0, 0, 9, '#ffb703') + smile(-2, 3) + shape('M-8.6 -1.4Q-15.6 4 -13.6 6.2Q-10.6 9 4.6 1.4Q16 -4.6 13.8 -7.2Q12 -8.8 7.2 -6.6', 'none', '#7a3fa0', 1.8),
        palette: () => shape('M0 -10.4Q13.4 -10 13 0Q12.6 4.4 7.6 3.8Q3.6 3.6 4.4 7Q5 10.6 0 10.4Q-13 9.6 -13 0T0 -10.4Z', '#e8b878') + [[-7.6, -3.6, '#e2452d'], [-2, -6.8, '#ffd23f'], [4.4, -6.2, '#2f9a55'], [8.6, -2, '#2f7de1'], [-8, 3.2, '#7a3fa0']].map(([x, y, fill]) => disc(x, y, 1.9, fill)).join('') + place(-1.6, 2, smile(), 0.7),
        gem: () => shape('M-7.4 -9.6H7.4L12.6 -3.2L0 11.8L-12.6 -3.2Z', '#4fc0ea') + shape('M-12.6 -3.2H12.6M-7.4 -9.6L-4.6 -3.2L0 -9.6L4.6 -3.2L7.4 -9.6', 'none', '#1786b5', 0.8) + place(0, 1, smile(), 0.78),
        dino: () => shape('M-13 10.6Q-9.6 9.6 -9 5Q-8 -2.4 -1 -3V-8.6Q-1 -13 3.4 -13H8.4Q12.6 -13 12.6 -9.2Q12.6 -5.8 8 -5.8H5.6V11H1.6V7.6H-3.4V11H-7.4V9Q-9.6 11.4 -13 10.6Z', '#5fb562') + shape('M-8.6 1.6L-10.4 -1.6L-6.4 -1.4L-6.4 -5L-3.2 -3L-2.2 -6.4L-1 -4', '#f29b38') + disc(5.4, -9.8, 1.1, DARK) + curve(-7.6, 1.6, 1.4) + blush(2.6, -7, 1.3),
        leaf: () => shape('M0 -13L2.8 -8L6.6 -9.6L5.4 -3.6L9 -6.2L10 -3.8L13.2 -4.2L11.2 1.2L12.8 2.6L6.2 7.6L6.8 10L0.9 9.2V13.4H-0.9V9.2L-6.8 10L-6.2 7.6L-12.8 2.6L-11.2 1.2L-13.2 -4.2L-10 -3.8L-9 -6.2L-5.4 -3.6L-6.6 -9.6L-2.8 -8Z', '#d13a23') + smile(0.4, 3),
        hat: () => oval(0, 7, 13.4, 3.8, '#4a3589') + shape('M-8 7Q-8.6 -2 -7.4 -9.6Q0 -12 7.4 -9.6Q8.6 -2 8 7Q0 10 -8 7Z', '#6a52b3') + shape('M-8.1 3.4Q0 6.6 8.1 3.4V7Q0 10 -8.1 7Z', '#ffb703') + place(0, -2, smile(), 0.8),
        spool: () => rect(-6.6, -8, 13.2, 16, '#e2452d') + shape('M-6.6 6L6.6 3.6M6.6 5.6Q12.6 6 11.4 11.6', 'none', '#8f1f12', 0.9) + rect(-9, -11.4, 18, 4, '#d9a066', 1.8) + rect(-9, 7.4, 18, 4, '#d9a066', 1.8) + place(0, -1.4, smile(), 0.86),
        wheel: () => disc(0, 0, 11, '#fff', '#8a5a2b', 2.8) + Array.from({ length: 6 }, (_, at) => place(0, 0, shape('M0 -2V-9.8', 'none', '#8a5a2b', 1.6), 1, at * 60)).join('') + disc(0, 0, 4.6, '#ffb703') + place(0, 0.2, smile(), 0.42),
        die: () => rect(-10.6, -10.6, 21.2, 21.2, '#fff', 4, DARK, 0.9) + [[-7, -7], [7, -7], [-7, 7], [7, 7]].map(([x, y]) => disc(x, y, 1.6, '#e2452d')).join('') + place(0, 0, smile(), 0.84),
        mask: () => shape('M-10.4 -9.6Q0 -6.6 10.4 -9.6Q12 7 0 11.8Q-12 7 -10.4 -9.6Z', '#ffd23f') + shape('M-6.6 -2.6Q-4 -5.8 -1.4 -2.6M1.4 -2.6Q4 -5.8 6.6 -2.6', 'none', DARK, 1.2) + blush(-6.4, 1.6, 1.6) + blush(6.4, 1.6, 1.6) + shape('M-4.6 2.4Q0 4 4.6 2.4Q4 8 0 8T-4.6 2.4Z', '#7c1f2b'),
        ruler: () => place(0, 0, rect(-14, -5, 28, 10, '#ffd23f', 1.4) + shape('M-11 -5v3M-7.4 -5v2M-3.8 -5v3M-0.2 -5v2M3.4 -5v3M7 -5v2M10.6 -5v3', 'none', DARK, 0.7) + place(0, 1.4, smile(), 0.62), 1, -24),
        coin: () => disc(0, 0, 11.4, '#ffb703', '#c98a00', 1.4) + shape('M-7.8 -4Q-6.4 -7.6 -2.8 -8.6', 'none', '#fff', 1.4) + smile(-1.2),
        house: () => rect(5, -10, 3.4, 7, '#8a5a2b') + rect(-9.4, -1.4, 18.8, 12.8, '#fff0d6') + shape('M-12.6 0L0 -11.8L12.6 0Z', '#d13a23') + shape('M-2.4 11.4V7.6a2.4 2.4 0 0 1 4.8 0V11.4Z', '#0b7a75') + eyes(2.4, 5) + blush(-6.4, 5.2, 1.3) + blush(6.4, 5.2, 1.3),
        apple: () => shape('M0 -6Q-0.6 -10 1.6 -12.6', 'none', '#6b4a2b', 1.6) + shape('M1.4 -9Q5 -13.4 9 -11Q6 -7.4 1.4 -9Z', '#2f9a55') + shape('M0 -6.4Q-11.4 -11 -11.4 1Q-10.4 12.2 -3.4 11.6Q0 10.6 3.4 11.6Q10.4 12.2 11.4 1Q11.4 -11 0 -6.4Z', '#e2452d') + smile(0.2),
        orb: () => shape('M-7.6 6H7.6L10.4 12H-10.4Z', '#8a5a2b') + disc(0, -2.4, 10.2, '#b9a5ee') + shape('M-6.8 -6.4Q-5 -9.6 -1.6 -10.4', 'none', '#fff', 1.3) + smile(-3.4),
        shield: () => shape('M-10.4 -10.4Q0 -6.8 10.4 -10.4Q11.8 6 0 13Q-11.8 6 -10.4 -10.4Z', '#2f7de1') + shape('M0 -8.6Q5.8 -8.6 10.4 -10.4Q11.8 6 0 13Z', '#1f5fb5') + smile(-1.4, 4.4),
        flake: () => [0, 60, 120].map(turn => place(0, 0, shape('M0 -13V13M-3.2 -10.8L0 -7.6L3.2 -10.8M-3.2 10.8L0 7.6L3.2 10.8', 'none', '#2f7de1', 1.7), 1, turn)).join('') + disc(0, 0, 5.8, '#fff', '#2f7de1', 1) + place(0, 0, smile(), 0.56),
        tooth: () => shape('M-8.4 -8.4Q-4.4 -12.4 0 -9.4Q4.4 -12.4 8.4 -8.4Q11.6 -2 7.6 4.4L5.4 12Q3 12.6 2.2 6Q0 3.4 -2.2 6Q-3 12.6 -5.4 12L-7.6 4.4Q-11.6 -2 -8.4 -8.4Z', '#fff', DARK, 0.8) + smile(-4.2),
        egg: () => shape('M0 -12.6Q9.6 -6 9.6 2.4Q9.6 11.8 0 11.8Q-9.6 11.8 -9.6 2.4Q-9.6 -6 0 -12.6Z', '#fff0d6', '#e0a878', 0.7) + [[-4, -6.4], [3.6, -7.4], [6.6, 6.6], [-6.4, 7]].map(([x, y]) => disc(x, y, 1.1, '#e0a878')).join('') + smile(-0.4),
        cube: () => shape('M0 -12L10.6 -6L0 0L-10.6 -6Z', '#ffd23f') + shape('M-10.6 -6L0 0V12L-10.6 6Z', '#0b9a92') + shape('M10.6 -6L0 0V12L10.6 6Z', '#7a3fa0') + disc(-7, 1.4, 1, '#fff') + disc(-3.4, 3.4, 1, '#fff'),
        glass: () => shape('M-7.4 -9.6H7.4Q6.6 -3.4 1.2 0Q6.6 3.4 7.4 9.6H-7.4Q-6.6 3.4 -1.2 0Q-6.6 -3.4 -7.4 -9.6Z', '#dff3fb') + shape('M-5.4 -5.4H5.4Q4 -2.4 0 0Q-4 -2.4 -5.4 -5.4ZM-6.6 9.6Q0 3.4 6.6 9.6Z', '#ffb703') + rect(-9.4, -12.6, 18.8, 3.4, '#8a5a2b', 1.6) + rect(-9.4, 9.2, 18.8, 3.4, '#8a5a2b', 1.6),
        globe: () => disc(0, 0, 11.2, '#43a5e8') + shape('M-9.6 -5.6Q-6 -10.6 -1.6 -10.8Q1.6 -7.8 -2.4 -6.4Q-4.4 -3.4 -8.6 -2.6ZM4.4 -9.8Q10.4 -6.4 10.8 -1.6Q6 -2.4 4.4 -9.8ZM-6 9Q-1 5.8 4.6 9.6Q0 12 -6 9Z', '#5fb562') + smile(-1),
        fish: () => shape('M5.4 0L13 -7.4Q11 0 13 7.4Z', '#e2452d') + shape('M-12.4 0Q-4.6 -10 7.4 0Q-4.6 10 -12.4 0Z', '#f29b38') + shape('M-1.6 -4.4Q1 0 -1.6 4.4', 'none', '#e2452d', 1.1) + disc(-6.6, -1.4, 1.2, DARK) + blush(-5.6, 2, 1.3),
        ring: () => disc(0, 4, 8, 'none', '#ffb703', 2.6) + shape('M-4.4 -11.4H4.4L6.6 -8L0 -2L-6.6 -8Z', '#4fc0ea') + shape('M-10.6 -9.4L-12.4 -11M10.6 -9.4L12.4 -11M0 -13.8V-15.6', 'none', '#ffb703', 1.1),
        cup: () => shape('M6.6 -3.4H9.4a3.4 3.4 0 0 1 0 7.4H6.6', 'none', '#0b7a75', 1.8) + shape('M-9.4 -6H7.4V5.6Q7.4 11 2 11H-4Q-9.4 11 -9.4 5.6Z', '#12a396') + shape('M-4 -8.6q-1.6 -2 0 -4M1.6 -8.6q-1.6 -2 0 -4', 'none', '#9aa7b8', 1.2) + place(-1, 0.6, smile(), 0.94),
        drum: () => shape('M-10.6 -4V6Q-10.6 10.8 0 10.8T10.6 6V-4Z', '#e2452d') + shape('M-10.6 -1L-5.4 9.4L0 1.4L5.4 9.4L10.6 -1', 'none', '#ffd23f', 1.1) + oval(0, -4, 10.6, 3.8, '#fff0d6', '#ffb703', 1.2) + shape('M-13 -13L-3 -5.6M13 -13L3 -5.6', 'none', '#8a5a2b', 1.5) + disc(-3, -5.4, 1.5, '#8a5a2b') + disc(3, -5.4, 1.5, '#8a5a2b'),
        spyglass: () => place(0, 0, rect(-13, -4.6, 11, 9.2, '#0b7a75', 1.2) + rect(-2.6, -3.6, 8.6, 7.2, '#ffb703', 0.8) + rect(5.4, -2.6, 7.4, 5.2, '#0b7a75', 0.8) + rect(-14.4, -5.6, 3, 11.2, '#ffb703', 1.2), 1, 28) + place(9, -8, shape(tips(4, 4, 1.4), '#ffd23f'), 1),
        tree: () => shape('M-2 11.8V2H2V11.8Z', '#8a5a2b') + disc(-5.4, -0.6, 6, '#2f9a55') + disc(5.4, -0.6, 6, '#2f9a55') + disc(0, -5.6, 7.4, '#2f9a55') + (mono ? '' : disc(0, -1.4, 6, '#2f9a55')) + smile(-4),
        bee: () => oval(-3.4, -7.6, 3.4, 5, '#dff3fb', '#8fc4dc', 0.7) + oval(3.4, -7.6, 3.4, 5, '#dff3fb', '#8fc4dc', 0.7) + shape('M10.6 2L14 3L10.6 4.6Z', '#1c2340') + oval(0, 3, 11, 7.6, '#ffd23f') + shape('M2.6 -4.4Q5.4 3 2.6 10.4L5.8 9.4Q8.4 3 5.8 -3.4Z', '#1c2340') + place(-4.4, 2.6, smile(), 0.72),
        crown: () => shape('M-11.6 9.4V-6.6L-5.6 -0.6L0 -10.6L5.6 -0.6L11.6 -6.6V9.4Z', '#ffc933') + disc(-11.6, -7.6, 1.8, '#e2452d') + disc(0, -11.4, 1.9, '#2f7de1') + disc(11.6, -7.6, 1.8, '#e2452d') + smile(2, 3.2),
        badge: () => rect(-12, -9, 24, 18, '#e2452d', 3) + rect(-12, -3.6, 24, 9, '#fff') + (mono ? '' : letters('Hello', 0, -4.6, 4.4, '#fff', { anchor: 'middle' })) + place(0, 0.4, smile(), 0.7),
        spider: () => shape('M-6 -2Q-11 -8 -13 -2M-6.4 1Q-12 -1 -13.6 5M-5.6 4Q-10 5 -10.6 11M6 -2Q11 -8 13 -2M6.4 1Q12 -1 13.6 5M5.6 4Q10 5 10.6 11', 'none', '#4a3589', 1.3) + shape('M0 -14V-7', 'none', '#9aa7b8', 0.7) + disc(0, 1, 7.8, '#7a5fc0') + smile(-0.4, 3),
        lantern: () => shape('M-4 -10a4 4 0 0 1 8 0', 'none', '#5b3a1a', 1.3) + shape('M-6.4 -9.4H6.4L8 -5.6H-8Z', '#5b3a1a') + rect(-7, -5.6, 14, 14, '#ffe9a8', 1.6) + shape('M0 -3.4Q5.4 2.6 3 5.8Q0 8.6 -3 5.8Q-5.4 2.6 0 -3.4Z', '#f29b38') + rect(-8.4, 8, 16.8, 3.6, '#5b3a1a', 1.4) + place(0, 3.6, eyes(0, 2), 0.62),
        tile: () => [['M-11 0A11 11 0 0 1 0 -11V0Z', '#ffc933', '#e2452d'], ['M0 -11A11 11 0 0 1 11 0H0Z', '#0b7a75', '#ffd9cc'], ['M0 11A11 11 0 0 1 -11 0H0Z', '#7a3fa0', '#ffc933'], ['M11 0A11 11 0 0 1 0 11V0Z', '#e2452d', '#cfe9e4']].map(([way, ground, inside], at) => rect(at % 2 ? 0 : -11, at < 2 ? -11 : 0, 11, 11, ground) + shape(way, inside)).join(''),
        cloudy: () => cloud('#c9d6ea') + shape('M-6 -1.4H-2M2 -1.4H6', 'none', DARK, 1.2) + shape('M-2.6 3.6H2.6', 'none', DARK, 1.1),
        three: () => rect(-10.6, -10.6, 21.2, 21.2, '#0b9a92', 3.4) + letters('3', 0, 6.6, 18.5, '#fff', { anchor: 'middle' })
      });
      const HERO = { good: 'star', bad: 'rain', nice: 'sun', big: 'whale', small: 'mouse', beautiful: 'flower', pretty: 'gem', cool: 'shades', awesome: 'rocket', stuff: 'hat', 'sort-of': 'orb', 'i-dont-care': 'cloudy', weird: 'alien', fun: 'balloon', interesting: 'lens', hard: 'mountain', easy: 'plane', important: 'bang', very: 'flame', really: 'star', 'a-lot': 'worm', happy: 'sun', sad: 'rain', mad: 'volcano', scared: 'ghost', tired: 'moon', said: 'bubble', went: 'rocket', walked: 'boot', looked: 'owl', got: 'gift', made: 'pencil', put: 'box', shows: 'lens', like: 'heart', 'thing-stuff': 'box', 'i-think': 'bulb', because: 'bulb', 'and-then': 'worm', 'kind-of': 'drift', literally: 'book', whatever: 'cat', 'its-not-fair': 'scales', 'i-cant': 'sprout' };
      const spark = fill => shape('M0 -5Q0.7 -0.7 5 0Q0.7 0.7 0 5Q-0.7 0.7 -5 0Q-0.7 -0.7 0 -5Z', fill);
      const tips = (many, far, near) => Array.from({ length: many * 2 }, (_, at) => { const long = at % 2 ? near : far, angle = at * Math.PI / many; return `${at ? 'L' : 'M'}${num(Math.sin(angle) * long)} ${num(-Math.cos(angle) * long)}`; }).join('') + 'Z';
      const star = fill => shape(tips(5, 10, 4.4), fill, fill, 2.4);
      // a person: head and shoulders. hair: short, long, curls, bun, scarf, cap
      function person(skin, hairTone, hair, shirt, mouth) {
        const back = { long: shape('M-9.4 -3Q-10 -13.5 0 -13.5Q10 -13.5 9.4 -3L10.4 8.5Q0 12.5 -10.4 8.5Z', hairTone), curls: [[-8, -6], [-9.4, -0.6], [8, -6], [9.4, -0.6], [-4.5, -10.6], [4.5, -10.6], [0, -12]].map(([x, y]) => disc(x, y, 4.6, hairTone)).join(''), bun: disc(0, -13.4, 4.4, hairTone), scarf: shape('M-10 -1Q-11 -14 0 -14Q11 -14 10 -1Q10.5 7 12 13L-12 13Q-10.5 7 -10 -1Z', hairTone) }[hair] || '';
        const front = { short: shape('M-8.9 -2.4Q-10.4 -12.6 -1 -12.8Q10.6 -13.2 8.9 -2.4Q7.6 -6.6 3.4 -7.4Q-3 -6.2 -6.6 -7.2Q-8.2 -5.4 -8.9 -2.4Z', hairTone), long: shape('M-8.8 -1.6Q-9.6 -12.2 0 -12.2Q9.6 -12.2 8.8 -1.6Q6.6 -7.6 0.6 -8.6Q-5 -7 -8.8 -1.6Z', hairTone), curls: shape('M-8.6 -3.4Q-7 -10.8 0 -10.8Q7 -10.8 8.6 -3.4Q4 -7.4 0 -6.6Q-4 -7.4 -8.6 -3.4Z', hairTone), bun: shape('M-8.8 -2Q-9.4 -11.8 0 -11.8Q9.4 -11.8 8.8 -2Q5.4 -7.8 0 -7.8Q-5.4 -7.8 -8.8 -2Z', hairTone), scarf: shape('M-8.8 0Q-9 -9.6 0 -9.6Q9 -9.6 8.8 0Q10.6 -13 0 -13Q-10.6 -13 -8.8 0Z', hairTone), cap: shape('M-9.2 -4Q-9 -12.8 0 -12.8Q9 -12.8 9.2 -4Z', hairTone) + rect(-9.4, -5.4, 22, 2.4, hairTone, 1.2) }[hair];
        const open = mouth === 'open' ? shape('M-3.4 2.4Q0 3.4 3.4 2.4Q3 7 0 7Q-3 7 -3.4 2.4Z', '#7c1f2b') : shape('M-3.2 2.8Q0 5.8 3.2 2.8', 'none', DARK, 1);
        return back + shape('M-15 22Q-15 11 -5 10.4L5 10.4Q15 11 15 22Z', shirt) + rect(-3, 6, 6, 7, skin, 2.6) + disc(-8.8, 0.4, 1.7, skin) + disc(8.8, 0.4, 1.7, skin) + shape('M-8.6 -2Q-8.6 -10 0 -10Q8.6 -10 8.6 -2Q8.6 9 0 9Q-8.6 9 -8.6 -2Z', skin) + front + disc(-3.4, -0.8, 1, DARK) + disc(3.4, -0.8, 1, DARK) + (mono ? '' : disc(-5.6, 2.4, 1.3, '#e8705a') + disc(5.6, 2.4, 1.3, '#e8705a')) + open;
      }
      const PEOPLE = [['#f1c7a3', '#6b3f22', 'short', '#2f7de1', 'open'], ['#8d5a3b', '#231815', 'curls', '#f2553d', 'smile'], ['#e0a878', '#1f1a1d', 'long', '#12977f', 'open'], ['#c98d5e', '#7a3fa0', 'scarf', '#ffb703', 'smile'], ['#f6d5b8', '#c8642b', 'bun', '#7a3fa0', 'open'], ['#6f4630', '#e63950', 'cap', '#12977f', 'smile']].map(one => () => person(...one));

      // the lines of a big word in a room: every line as large as the room allows
      function stacked(lines, right, middle, room, tall, fill, o) {
        const size = Math.min(tall / (lines.length * 0.98), ...lines.map(one => fit(one, 99, room, -0.02)));
        return { size, body: lines.map((one, at) => letters(one, right, middle + size * 0.33 + (at - (lines.length - 1) / 2) * size * 0.98, size, fill, Object.assign({ track: -0.02 }, o))).join('') };
      }
      // the order from A to Z, by the first letter: “(nothing at all)” stands under N
      const bare = one => one.replace(/^[^\p{L}]+/u, ''), byLetter = (one, two) => bare(one).localeCompare(bare(two), 'en');
      // ---- 100 ways to say … ----
      function hundred(K, id, lines, words, tone) {
        const list = [...words].sort(byLetter), band = 78, hang = 6.4, many = String(list.length), wide = Math.min(...lines.map(one => fit(one, 99, 104, -0.02))) < 34;
        let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.paper, 4) + shape(`M${LEFT} ${TOP + band - 6}V${TOP + 4}q0 -4 4 -4H${RIGHT - 4}q4 0 4 4V${TOP + band - 12}Q${MID + 30} ${TOP + band + 12} ${LEFT} ${TOP + band - 6}Z`, tone.ground);
        const hero = (HEROES[HERO[id]] || HEROES.star)();
        if (wide) { const from = LEFT + 9 + wideOf(many, 26, -0.02) + 4; out += letters(many, LEFT + 9, TOP + 26, 26, tone.pop, { track: -0.02 }) + letters('ways to say', from, TOP + 26, fit('ways to say', 14.5, RIGHT - 39 - from), '#fff') + place(RIGHT - 21, TOP + 18.5, hero, 0.94, 6) + stacked(lines, MID, TOP + 51, 162, 34, '#fff', { anchor: 'middle', hop: 1, shade: tone.deep }).body; }
        else out += letters(many, LEFT + 9, TOP + 33, Math.min(30, 30 * 52 / wideOf(many, 30)), tone.pop, { track: -0.02 }) + letters('ways', LEFT + 10, TOP + 47, 13, '#fff') + letters('to say', LEFT + 10, TOP + 60, 13, '#fff') + place(LEFT + 64, TOP + 66, hero, 0.72, -6) + stacked(lines, RIGHT - 9, TOP + 39, 104, 62, '#fff', { anchor: 'end', hop: 1.4, shade: tone.deep }).body;
        const groups = []; list.forEach(one => { const first = bare(one)[0].toUpperCase(), last = groups[groups.length - 1]; if (last && last[0] === first) last[1].push(one); else groups.push([first, [one]]); });
        const top = TOP + band + 8, room = LOW - 5 - top; let plan = null, at = 0;
        [5, 4, 3, 2].forEach(columns => {
          const rows = Math.ceil(list.length / columns), step = room / rows, needs = Array.from({ length: columns }, (_, column) => Math.max(...list.slice(column * rows, column * rows + rows).map(one => K.wideOf(one, 10, 600)), 1)), most = needs.reduce((sum, one) => sum + one, 0), size = Math.min(7.2, step * 0.74, 10 * (WIDE - 12 - columns * hang - (columns - 1) * 3) / most);
          if (plan && plan.size >= size) return;
          const spare = Math.min(24, (WIDE - 12 - columns * hang - most * size / 10) / (columns - 1)), start = LEFT + (WIDE - columns * hang - most * size / 10 - spare * (columns - 1)) / 2;
          plan = { rows, step, size, from: needs.map((_, column) => start + column * (hang + spare) + needs.slice(0, column).reduce((sum, one) => sum + one * size / 10, 0)) };
        });
        groups.forEach(([first, some], turn) => some.forEach((one, spot) => {
          const column = Math.floor(at / plan.rows), row = at % plan.rows, x = plan.from[column], y = top + row * plan.step + plan.step * 0.62, ink = tone.inks[turn % tone.inks.length];
          if (!spot || !row) out += letters(first, x + hang / 2 - 0.6, y, 6.6, ink, { anchor: 'middle' });
          out += write(K, one, x + hang, y, plan.size, 600, 'start', DARK); at++;
        }));
        return out;
      }

      // ---- 15 words, each with what it means and a sentence ----
      function friendly(K, id, lines, cards, tip, tone) {
        let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.sky, 4) + shape(`M${LEFT} ${LOW - 46}Q${LEFT + 50} ${LOW - 64} ${MID} ${LOW - 48}T${RIGHT} ${LOW - 54}V${LOW - 4}q0 4 -4 4H${LEFT + 4}q-4 0 -4 -4Z`, tone.hill);
        const wide = Math.min(...lines.map(one => fit(one, 46, 104, 0))) < 32, middle = wide ? LEFT + 41 + 68 : MID + 6;
        out += place(LEFT + (wide ? 19 : 21), TOP + 26, (HEROES[HERO[id]] || HEROES.star)(), wide ? 1.04 : 1.2, -6) + (wide ? '' : place(RIGHT - 13, TOP + 12, star('#ffc933'), 0.55, 14) + place(RIGHT - 15, TOP + 42, star('#fff'), 0.32, -10) + place(RIGHT - 8, TOP + 31, spark('#fff'), 0.7));
        out += letters('Other ways to say', middle, TOP + 12.5, 10.4, DARK, { anchor: 'middle' }) + stacked(lines, middle, TOP + 36.5, wide ? 132 : 104, 40, tone.word, { anchor: 'middle', track: 0, hop: 1.6, cut: wide ? 3 : 4.2, shade: DARK }).body;
        const top = TOP + 61, gap = 3.4, across = (WIDE - 10 - gap * 2) / 3, tall = 29.4 + more() / 5, larger = Math.min(1.25, Math.sqrt(tall / 29.4));
        cards.slice(0, 15).forEach(([swap, means, sentence], at) => {
          const x = LEFT + 5 + at % 3 * (across + gap), y = top + Math.floor(at / 3) * (tall + 2.4), ink = tone.inks[(at + Math.floor(at / 3)) % tone.inks.length];
          let size3 = 4.3 * larger, first, second; do { size3 -= 0.1; first = text(K, means, 4, 12.9, across - 7, size3 * 0.84, { ink: '#4a5270', lead: 1.16 }); second = text(K, sentence, 4, 12.9 + first.tall + size3 * 0.55, across - 7, size3, { weight: 600, lead: 1.16 }); } while (size3 > 3 && 12.9 + first.tall + second.tall + size3 * 0.55 - size3 * 0.7 > tall - 1);
          out += place(x, y, rect(0.9, 1.1, across, tall, DARK, 3.4) + rect(0, 0, across, tall, '#fff', 3.4, DARK, 0.5) + letters(swap, 4, 8.2, fit(swap, 7.6, across - 8), ink) + first.body + second.body, 1, [-0.9, 0.5, 0.9, 0.7, -0.6][at % 5]);
        });
        const y = LOW - 34; out += place(LEFT + 17, LOW - 18.6, PEOPLE[tone.pair[0]](), 0.84) + place(RIGHT - 17, LOW - 18.6, PEOPLE[tone.pair[1]](), 0.84);
        let size4 = 5, said; do { size4 -= 0.1; said = text(K, tip, MID, y + 18.6, 102, size4, { anchor: 'middle', weight: 600 }); } while (said.rows > 2 && size4 > 3);
        out += shape(`M${MID - 50} ${y + 2}h100q5 0 5 5v6l6 5l-6 1v5q0 5 -5 5h-100q-5 0 -5 -5v-5l-6 -1l6 -5v-6q0 -5 5 -5Z`, '#fff', DARK, 0.6) + letters('Which one do you mean?', MID, y + 11.4, 7, tone.word, { anchor: 'middle' }) + said.body;
        return out;
      }

      // ---- everyday phrases: with friends, and more formal ----
      function phrases(K, title, list, tone, turn) {   // turn: other people on each poster
        let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.ground, 4) + disc(RIGHT - 20, TOP + 20, 15, tone.pop) + disc(RIGHT - 31, TOP + 33, 6, tone.soft) + disc(RIGHT - 9, TOP + 41, 2.6, '#fff');
        out += letters(title[0], LEFT + 9, TOP + 22, fit(title[0], 21, 130), '#fff', { track: -0.01 }) + letters(title[1], LEFT + 9, TOP + 42, fit(title[1], 21, 134), tone.pop, { track: -0.01 });
        const top = TOP + 48, step = (LOW - 2 - top) / list.length, tall = step - 4.4, wide = 143, even = Math.min(...list.flatMap(([, relaxed, formal]) => [...relaxed, ...formal]).map(one => shrink(K, one, 4.6, (wide - 14) / 2 - 1, 400)));
        list.forEach(([phrase, relaxed, formal], at) => {
          const right = at % 2, x = right ? LEFT + 5 : RIGHT - 5 - wide, y = top + at * step, ink = tone.inks[at % tone.inks.length], side = right ? x + wide : x, way = right ? 1 : -1;
          out += place(right ? RIGHT - 20 : LEFT + 20, y + tall - 17.6, PEOPLE[[1, 3, 5, 4, 2, 0][(at + (turn || 0)) % 6]](), 0.98) + shape(`M${side} ${y + 14}L${side + way * 9} ${y + 13}L${side} ${y + 24}Z`, '#fff') + rect(x, y, wide, tall, '#fff', 6);
          out += letters(phrase, x + 6, y + 11.6, fit(phrase, 10.5, wide - 14), ink);
          const half = (wide - 14) / 2, start = y + 19.4, lead = (tall - 24.6) / 4;
          [['With friends', relaxed], ['More formal', formal]].forEach(([name, some], column) => {
            const from = x + 5.5 + column * (half + 3);
            out += rect(from, start - 4.3, half, 5.8, column ? ink : tone.tints[at % tone.tints.length], 2.9) + write(K, name, from + 3, start - 0.15, 3.5, 700, 'start', column ? '#fff' : DARK);
            some.forEach((one, row) => { out += write(K, one, from + 1, start + 3 + (row + 0.62) * lead, even, 400, 'start', DARK); });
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
          swaps.forEach((one, spot) => { const column = Math.floor(spot / each); out += write(K, one, x + 4.8 + column * (half + 1), y + 18.5 + (spot % each + 0.7) * lead, shrink(K, one, Math.min(4.3, lead * 0.86), half - 1, 600), 600, 'start', ink); });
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
          out += letters(word, x + tall + 2.6, y + tall * 0.46, fit(word, 6.6, wide - tall - 10), '#fff') + write(K, means, x + tall + 2.8, y + tall * 0.83, shrink(K, means, 3.5, wide - tall - 9, 600), 600, 'start', '#fff');
        });
        return out;
      }
      // ---- what the words mean: [[heading or '', [[word, grade, meaning], …]], …] in two columns; gives one drawing for each page ----
      function glossary(K, title, sections, tone, o) {
        const gap = 7, wide = (WIDE - gap) / 2, size = o.size || 4, items = [];
        sections.forEach(([name, words]) => { if (name) items.push({ head: name, tall: 11 }); words.forEach(([word, grade, means]) => { const said = text(K, means, 0, 0, wide - 5, size, { lead: 1.2 }); items.push({ word, grade, means, tall: size * 1.36 + said.tall + 2.1 }); }); });
        const top = TOP + 21, low = LOW - 2, pages = []; let column = 2, y = 0, page = null;
        items.forEach((one, at) => {
          const need = one.tall + (one.head && items[at + 1] ? items[at + 1].tall : 0);
          if (column > 1 || y + need > low) { column++; y = top; if (column > 1) { page = { body: letters(title, LEFT, TOP + 11, fit(title, 11, WIDE), tone.word) + rect(LEFT, TOP + 15, WIDE, 1.2, tone.word, 0.6) }; pages.push(page); column = 0; } }
          const x = LEFT + column * (wide + gap), ink = tone.inks[bare(one.word || one.head).toUpperCase().charCodeAt(0) % tone.inks.length];
          if (one.head) page.body += rect(x, y, wide, 8, tone.word, 2) + letters(one.head, x + 3.4, y + 5.9, fit(one.head, 6, wide - 7), '#fff');
          else page.body += rect(x, y + 0.6, 1.2, one.tall - 2.4, ink, 0.6) + write(K, one.word, x + 3.4, y + size * 0.98, shrink(K, one.word, size * 1.12, wide - (o.tags ? 13 : 4), 700), 700, 'start', ink) + (o.tags ? write(K, one.grade ? one.grade + '+' : 'K+', x + wide, y + size * 0.98, size * 0.78, 400, 'end', '#44506a') : '') + text(K, one.means, x + 3.4, y + size * 2.2, wide - 5, size, { lead: 1.2, ink: mono ? DARK : '#2b3350' }).body;
          y += one.tall;
        });
        return pages.map(one => one.body);
      }
      // ---- a word collection: the words of one subject, large and colourful, under a title with a picture ----
      const bright = tone => ['#c8371f', '#0b7a75', '#7a3fa0', '#b85500', '#0c5f9e', '#2f7a34', '#b0316f'].filter(one => one !== tone.ground);
      function heading(title, hero, tone, tall) {
        const big = tall > 40, room = big ? 114 : 140, most = big ? Math.min(24.5, tall * 0.41) : 10.6;
        let out = shape(`M${LEFT} ${TOP + tall - 5}V${TOP + 4}q0 -4 4 -4H${RIGHT - 4}q4 0 4 4V${TOP + tall - 9}Q${MID + 40} ${TOP + tall + 9} ${MID} ${TOP + tall - 3}T${LEFT} ${TOP + tall - 5}Z`, tone.ground);
        if (big) out += disc(RIGHT - 28, TOP + tall / 2 - 2, 23.4, '#fff') + (mono ? '' : disc(RIGHT - 28, TOP + tall / 2 - 2, 20.6, tone.sky)) + disc(RIGHT - 5.4, TOP + 6.4, 1.8, tone.pop) + disc(RIGHT - 50, TOP + 5.6, 1.3, tone.pop) + place(RIGHT - 28, TOP + tall / 2 - 2, (HEROES[hero] || HEROES.star)(), 1.28, 4);
        else out += disc(RIGHT - 15, TOP + tall / 2 - 1.6, 11, '#fff') + place(RIGHT - 15, TOP + tall / 2 - 1.6, (HEROES[hero] || HEROES.star)(), 0.62, 4);
        const lines = title.filter(Boolean), sizes = lines.map(one => fit(one, lines.length > 1 ? most : most * 1.3, room, -0.012)), full = sizes.reduce((sum, one) => sum + one * 0.98, 0); let y = TOP + (tall - (big ? 4 : 8) - full) / 2;
        lines.forEach((one, at) => { out += letters(one, LEFT + 9, y + sizes[at] * 0.8, sizes[at], at ? tone.pop : '#fff', { track: -0.012, hop: big ? 0.8 : 0, open: big, shade: big && sizes[at] > 15 ? tone.deep : '' }); y += sizes[at] * 0.98; });
        return out;
      }
      // a long phrase goes on two lines, cut where both are about as long
      function halves(one) {
        const cuts = [...one.matchAll(/[ -]/g)].map(found => found.index + 1); if (!cuts.length) return null;
        const cut = cuts.sort((left, right) => Math.abs(left - one.length / 2) - Math.abs(right - one.length / 2))[0]; return [one.slice(0, cut).trim(), one.slice(cut)];
      }
      function collection(K, title, hero, words, tone, style, most) {
        const list = [...words].sort(byLetter), inks = bright(tone), tall = 60, top = TOP + tall + 9, room = LOW - 5 - top; let plan = null;
        [2, 3, 4, 5].filter(columns => columns <= (most || 5)).forEach(columns => {
          const rows = Math.ceil(list.length / columns), step = Math.min(room / rows, 24), pad = step < 7.5 ? 1 : 7, wide = (WIDE - 10 - (columns - 1) * 3.4) / columns, even = Math.min(12, step * (step < 7.5 ? 0.78 : 0.5)), sizes = list.map(one => fit(one, even, wide - pad)), mean = sizes.reduce((sum, one) => sum + one, 0) / list.length;
          if (step < 7.5 && (list.length <= 85 || columns < 4)) return;   // up to 85 words have a shape of their own; more are plain coloured words in at least four columns
          if (!plan || mean > plan.mean * 1.02) plan = { columns, rows, step, wide, sizes, mean };
        });
        const { rows, step, wide, sizes } = plan, high = step - Math.min(3, step * 0.17), start = top + (room - step * rows) / 2;
        let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.paper, 4) + heading(title, hero, tone, tall);
        list.forEach((one, at) => {
          const column = Math.floor(at / rows), row = at % rows, x = LEFT + 5 + column * (wide + 3.4), y = start + row * step, ink = inks[(row + column * 3) % inks.length], size = sizes[at], base = y + high / 2 + size * 0.34;
          if (step < 7.5) { out += letters(one, x, base, size, mono ? DARK : ink); return; }
          const parts = size < Math.min(12, step * 0.5) * 0.72 && high > 8 ? halves(one) : null, small = parts && Math.min(high * 0.38, ...parts.map(part => fit(part, 12, wide - 7)));
          const word = (across, middle, fill) => (parts && small > size ? parts.map((part, turn) => letters(part, across, middle + small * 0.34 + (turn - 0.5) * small * 1.02, small, fill, { anchor: 'middle' })).join('') : letters(one, across, middle + size * 0.34, size, fill, { anchor: 'middle' }));
          if (style === 1) out += place(x + wide / 2, y + high / 2, rect(-wide / 2 + 0.8, -high / 2 + 1, wide, high, ink, 3) + rect(-wide / 2, -high / 2, wide, high, '#fff', 3, ink, 0.7) + word(0, 0, ink), 1, [-0.8, 0.6, 0.9, -0.5, 0.3][at % 5]);
          else out += (style === 2 ? shape(`M${num(x)} ${num(y)}H${num(x + wide)}l-2.6 ${num(high / 2)}l2.6 ${num(high / 2)}H${num(x)}l2.6 ${num(-high / 2)}Z`, ink) : rect(x, y, wide, high, ink, high / 2)) + word(x + wide / 2, y + high / 2, mono ? DARK : '#fff');
        });
        return out;
      }
      // the brief meaning: the first sentence (not cut after "St." and the like); a long one goes without its brackets
      function brief(means) {
        const cut = [...means.matchAll(/[.!?][”’)]*(?= )/g)].find(found => !/(^|[ (])(St|Mr|Mrs|Ms|Dr|vs|No|c|e\.g|i\.e)$/.test(means.slice(0, found.index)) && !/^ [a-z]/.test(means.slice(found.index + found[0].length))), first = cut ? means.slice(0, cut.index + cut[0].length) : means;
        return first.length > 90 ? first.replace(/ \([^()]*\)/g, '') : first;
      }
      // the same poster with a brief meaning under each large word: cards as high as their text needs; gives one drawing for each page.
      // o.small: all on one page, the words as large as they can be, to read from a desk, and their meanings in print of 5 to 9 points, to walk up to (Dave, 28 December 2026: "in a 5 or 6 point font even?",
      // "that's how most would print such a poster" of tabloid, where all of it is 1.3 times larger); more pages only when print of 5 points cannot do it. Without it, larger print on more pages.
      // style 0 pills, 1 white cards, 2 ribbons, 3 no cards, for the posters of about a hundred words
      function defined(K, title, hero, rows, tone, style, most, o) {
        o = o || {}; const POINT = 25.4 / 72, inks = bright(tone), tall = o.tall || 52, top = TOP + tall + 6, room = LOW - 4 - top, list = [...rows].sort((one, two) => byLetter(one[0], two[0])), tries = [], between = style === 3 ? 4 : 3.4, anchor = style === 3 ? 'start' : 'middle';
        const gapOf = size => (style === 3 ? size * 0.5 : Math.min(2.2, size * 0.7)), flow = (some, limit, gap) => { const out = []; let used = limit; some.forEach(one => { if (!out.length || used + one.high > limit + 0.01) { out.push([]); used = 0; } out[out.length - 1].push(one); used += one.high + gap; }); return out; };
        const said = (means, x, y, width, size, fill) => text(K, means, x, y, width, size, { ink: fill, weight: 600, lead: 1.16, anchor });
        (o.small ? [2, 3, 4, 5] : [2, 3]).filter(columns => columns <= (most || 5)).forEach(columns => {
          const wide = (WIDE - 10 - (columns - 1) * between) / columns, width = wide - (style === 3 ? 0 : style === 2 ? 10 : o.small ? 4 : 6), short = list.map(row => brief(row[2]));
          const lay = (size, big) => {
            const pad = Math.min(1.5, size * 0.45), cards = list.map(([word], at) => {
              const whole = fit(word, big, width), parts = whole < big * 0.62 ? halves(word) : null, half = parts && Math.min(big * 0.8, ...parts.map(part => fit(part, big, width))), lines = parts && half > whole * 1.15 ? parts : [word], letter = lines.length > 1 ? half : whole;
              return { word, lines, letter, means: short[at], high: pad + lines.length * letter * 1.02 + size * 0.25 + heights[at] + (style === 3 ? 0 : pad * 0.87) };
            });
            return { columns, wide, width, size, pad, cards, many: Math.ceil(flow(cards, room, gapOf(size)).length / columns), mean: cards.reduce((all, one) => all + one.letter, 0) / cards.length };
          };
          let heights; const measure = size => { heights = short.map(one => said(one, 0, 0, width, size).tall); };
          if (o.small) [9, 8, 7, 6, 5.5, 5].forEach(points => { const size = points * POINT; measure(size); let low = size * 1.9, high = 15, one = lay(size, high); if (one.many > 1) { one = lay(size, low); for (let turn = 0; turn < 6 && one.many === 1; turn++) { const half = (low + high) / 2, next = lay(size, half); if (next.many === 1) { low = half; one = next; } else high = half; } } tries.push(one); });
          else for (let size = 5.2; size > 2.95; size -= 0.15) { measure(size); const one = lay(size, size * 2.05); tries.push(one); if (one.many === 1) break; }
        });
        // on one page: the words nearly as large as they can be, then the largest meanings that leaves room for; on more pages: print of 6 points or more, as few pages as that allows
        const alone = o.small ? tries.filter(one => one.many === 1) : []; if (o.small && !alone.length && (tall > 42 || style !== 3) && list.length < 101) return defined(K, title, hero, rows, tone, tall > 42 ? style : 3, most, { small: true, tall: 42 });   // a lower title, then no cards
        const top1 = Math.max(0, ...alone.map(one => one.mean)), near = alone.filter(one => one.mean > top1 * (style === 3 ? 0.76 : 0.86)), ready = near.length ? near : o.small ? tries.filter(one => one.size > 5.9 * POINT) : tries;
        const { columns, wide, width, size, pad, cards, many } = ready.reduce((best, one) => (one.many < best.many || (one.many === best.many && (one.size > best.size + 0.01 || (Math.abs(one.size - best.size) < 0.01 && one.mean > best.mean))) ? one : best)), gap = gapOf(size), sum = cards.reduce((all, one) => all + one.high + gap, 0), pages = [];
        let limit = Math.min(room, sum / many / columns), stacks = flow(cards, limit, gap); while (stacks.length > many * columns && limit < room) { limit = Math.min(room, limit + 1); stacks = flow(cards, limit, gap); }
        const form = style !== 3 && size < 2.7 ? 1 : style, fill = form === 1 || form === 3 ? DARK : '#fff';   // small print is dark on white, never white on a colour
        for (let from = 0; from < stacks.length; from += columns) {
          let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.paper, 4) + heading(title, hero, tone, tall);
          stacks.slice(from, from + columns).forEach((some, column) => {
            const spare = some.length > 1 ? Math.min(gap * 2.8, (room - some.reduce((all, one) => all + one.high, 0)) / (some.length - 1)) : gap; let y = top;
            some.forEach(({ word, lines, letter, means, high }, at) => {
              const x = LEFT + 5 + column * (wide + between), middle = form === 3 ? x : x + wide / 2, ink = form === 3 ? inks[bare(word).toUpperCase().charCodeAt(0) % inks.length] : inks[(at + column * 3) % inks.length], edge = size < 2.7 ? 0.45 : 0.7;
              if (form === 1) out += rect(x + edge * 1.15, y + edge * 1.3, wide, high, ink, Math.min(3, high / 4)) + rect(x, y, wide, high, '#fff', Math.min(3, high / 4), ink, edge);
              else if (form !== 3) out += form === 2 ? shape(`M${num(x)} ${num(y)}H${num(x + wide)}l-2.6 ${num(high / 2)}l2.6 ${num(high / 2)}H${num(x)}l2.6 ${num(-high / 2)}Z`, ink) : rect(x, y, wide, high, ink, Math.min(5, high / 2));
              lines.forEach((one, turn) => { out += letters(one, middle, y + pad + turn * letter * 1.02 + letter * 0.8, letter, mono ? DARK : fill === DARK ? ink : '#fff', { anchor }); });
              out += said(means, middle, y + pad + lines.length * letter * 1.02 + size * 1.05, width, size, fill).body; y += high + spare;
            });
          });
          pages.push(out);
        }
        return pages;
      }
      // the same words with what they mean, on ribbons as high as their text needs; gives one drawing for each page
      function meanings(K, title, hero, rows, tone) {
        const inks = bright(tone), tall = 34, top = TOP + tall + 6, room = LOW - 4 - top, wide = (WIDE - 14) / 2, width = wide - 21, gap = 2.4, pages = [];
        const flow = (some, most) => { const out = []; let used = most; some.forEach(one => { if (!out.length || used + one.high > most) { out.push([]); used = 0; } out[out.length - 1].push(one); used += one.high + gap; }); return out; };
        // as few pages as the largest text allows, or fewer with slightly smaller text; then all columns about as high as each other
        const tries = [4.8, 4.5, 4.2, 4, 3.8, 3.65, 3.5].map(size => { const list = [...rows].sort((one, two) => byLetter(one[0], two[0])).map(([word, , means]) => ({ word, means, high: 9.6 + text(K, means, 0, 0, width, size, { ink: '#fff', weight: 600, lead: 1.16 }).tall + 1.8 })); return { size, list, many: Math.ceil(flow(list, room).length / 2) }; });
        const { size, list, many } = tries.reduce((best, one) => (one.many < best.many ? one : best)), sum = list.reduce((all, one) => all + one.high + gap, 0);
        let most = Math.min(room, sum / many / 2), columns = flow(list, most); while (columns.length > many * 2 && most < room) { most = Math.min(room, most + 2); columns = flow(list, most); }
        for (let from = 0; from < columns.length; from += 2) {
          let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.paper, 4) + heading(title, hero, tone, tall);
          columns.slice(from, from + 2).forEach((some, column) => {
            const spare = some.length > 1 ? Math.min(7, (room - some.reduce((all, one) => all + one.high, 0)) / (some.length - 1)) : gap; let y = top;
            some.forEach(({ word, means, high }, at) => {
              const x = LEFT + 5 + column * (wide + 4), ink = inks[(at + column * 3) % inks.length], left = x + 15.6;
              out += shape(`M${num(x + 6.6)} ${num(y)}H${num(x + wide)}l-3.6 ${num(high / 2)}l3.6 ${num(high / 2)}H${num(x + 6.6)}Z`, ink) + disc(x + 6.8, y + high / 2, 7, '#fff', ink, 1.3) + letters(bare(word)[0].toUpperCase(), x + 6.8, y + high / 2 + 3.5, 10, ink, { anchor: 'middle' });
              out += letters(word, left, y + 6.8, fit(word, 6.6, width), mono ? DARK : '#fff') + text(K, means, left, y + 8.8 + size * 0.8, width, size, { ink: '#fff', weight: 600, lead: 1.16 }).body; y += high + spare;
            });
          });
          pages.push(out);
        }
        return pages;
      }
      // the colours: six sets for the posters of single words, taken in turn
      // the parts of words: a card for each part, with its meaning and words in which the part is lit up
      function wordparts(K, title, hero, parts, tone) {
        const inks = bright(tone), tall = 48, top = TOP + tall + 6, columns = parts.length > 7 ? 2 : 1, rows = Math.ceil(parts.length / columns), gap = 2.8, high = (LOW - 4 - top - gap * (rows - 1)) / rows, wide = (WIDE - 10 - (columns - 1) * 3.4) / columns;
        let out = rect(LEFT, TOP, WIDE, LOW - TOP, tone.paper, 4) + heading(title, hero, tone, tall);
        parts.forEach(([part, means, , , family], at) => {
          const alone = columns === 2 && at === parts.length - 1 && parts.length % 2, across = alone ? WIDE - 10 : wide, x = LEFT + 5 + (at % columns) * (wide + 3.4), y = top + Math.floor(at / columns) * (high + gap), ink = inks[at % inks.length], side = columns === 1 ? 50 : 31, forms = WORDPART_FORMS(part), broad = columns === 1 || alone;
          // the part itself, on its own colour
          out += rect(x, y, across, high, '#fff', 3, ink, 0.8) + shape(`M${num(x + 3)} ${num(y)}H${num(x + side)}V${num(y + high)}H${num(x + 3)}a3 3 0 0 1 -3 -3V${num(y + 3)}a3 3 0 0 1 3 -3Z`, ink);
          const names = part.includes(', ') ? part.split(', ') : part === 'word + word' ? ['word', '+ word'] : [part], down = names.length > 2 ? 2 : 1, stacks = Math.ceil(names.length / down), size = Math.min(columns === 1 ? 15 : 11.5, (high - 4) / stacks * 0.82, ...names.map(one => fit(one, 20, (side - 5) / down - (down - 1) * 1.5)));
          names.forEach((one, spot) => { out += letters(one, x + side * ((spot % down) + 0.5) / down, y + high / 2 + size * 0.34 + (Math.floor(spot / down) - (stacks - 1) / 2) * size * 1.12, size, mono ? DARK : '#fff', { anchor: 'middle' }); });
          // what it means, and the words
          const left = x + side + 3.4, room = across - side - 6.4, sayAt = size => text(K, means, left, y + 1.6 + size, room, size, { weight: 700, lead: 1.12, ink: DARK });
          let saying = Math.min(5.6, high * 0.2), told = sayAt(saying); while (told.rows > (high > 28 ? 2 : 1) && saying > (high > 28 ? 3.3 : 3.9)) { saying -= 0.1; told = sayAt(saying); }
          const shown = family.slice(0, broad ? 4 : 3), beside = broad ? 2 : 1, lots = Math.ceil(shown.length / beside), from = y + 2.4 + told.tall, step = (y + high - 1.6 - from) / lots, cell = room / beside, letter = Math.min(8.6, step * 0.86, ...shown.map(([word]) => fit(word, 12, cell - 2)));
          out += told.body;
          shown.forEach(([word], spot) => {
            const low = word.toLowerCase(), form = forms.find(one => low.includes(one)) || '', place = part.startsWith('-') ? low.lastIndexOf(form) : low.indexOf(form); let here = left + (spot % beside) * cell; const base = from + (Math.floor(spot / beside) + 0.5) * step + letter * 0.34;
            [[word.slice(0, place), DARK], [word.slice(place, place + form.length), ink], [word.slice(place + form.length), DARK]].forEach(([piece, fill], turn) => {
              if (!piece) return; const full = wideOf(piece, letter); out += letters(piece, here, base, letter, mono ? DARK : fill); if (turn === 1) out += shape(`M${num(here)} ${num(base + letter * 0.2)}h${num(full)}`, 'none', ink, 0.7); here += full;
            });
          });
        });
        return out;
      }
      const inks = ['#c8371f', '#0b7a75', '#7a3fa0', '#a65a00', '#1f7a3d'];
      const WORDTONES = [
        { ground: '#e2452d', deep: '#8f1f12', pop: '#ffd23f', paper: '#fff7ea', sky: '#9fdcf0', hill: '#5fb562', word: '#d13a23', pair: [2, 1], inks },
        { ground: '#0b7a75', deep: '#053f3d', pop: '#ffd23f', paper: '#f3faf6', sky: '#ffd76a', hill: '#f29b38', word: '#0b6f6a', pair: [0, 3], inks },
        { ground: '#4a3589', deep: '#241650', pop: '#ff9f7a', paper: '#f8f5fd', sky: '#d9c8f2', hill: '#8f74c9', word: '#4a3589', pair: [4, 5], inks },
        { ground: '#0c5f9e', deep: '#06335a', pop: '#ffd23f', paper: '#f1f7fc', sky: '#ffc9b5', hill: '#f2856b', word: '#0c5f9e', pair: [1, 0], inks },
        { ground: '#b0316f', deep: '#5e1238', pop: '#ffe27a', paper: '#fdf4f8', sky: '#c4ecd2', hill: '#4fa868', word: '#a52a66', pair: [3, 2], inks },
        { ground: '#2f7a34', deep: '#143f18', pop: '#ffd23f', paper: '#f6faf0', sky: '#ffe08a', hill: '#7ac74f', word: '#27702c', pair: [5, 4], inks }
      ];
      const TONES = {
        words: WORDTONES,
        night: [{ ground: '#27296b', pop: '#ffc933', soft: '#ff7f6a' }, { ground: '#0a5c58', pop: '#ffd23f', soft: '#ff9a7a' }, { ground: '#6b2346', pop: '#ffd23f', soft: '#ff9f7a' }].map(one => Object.assign(one, { inks: ['#c8371f', '#0b7a75', '#7a3fa0', '#0c5f9e'], tints: ['#ffe0d6', '#d3f1ec', '#ecdff6', '#d9ebf9'] })),
        quilt: { word: '#d13a23', inks, patches: [['#0c6f7a', '#ffc933', '#fff'], ['#ffc933', '#e2452d', '#1c2340'], ['#c8371f', '#ffd9cc', '#fff'], ['#cfe9e4', '#0c6f7a', '#1c2340'], ['#4a3589', '#ff9a7a', '#fff'], ['#ffd9cc', '#4a3589', '#1c2340']] },
        ribbons: ['#7a3fa0', '#c8371f', '#0b7a75', '#0c5f9e'].map(word => ({ paper: '#fffaf0', word, ribbons: ['#c8371f', '#b85500', '#8a6a00', '#2f7a34', '#0b7a75', '#0c67a3', '#4a4bb5', '#7a3fa0', '#b0316f'] }))
      };
      // black and white is a way to draw, not a set of colours: WORDART.drawn(true, () => WORDART.hundred(…))
      const drawn = (plain, work) => { mono = plain; try { return work(); } finally { mono = false; } };
      return { stretch, more, hundred, friendly, phrases, quilt, alphabet, glossary, collection, defined, brief, meanings, wordparts, drawn, byLetter, TONES, HERO };
    })();
    // i18n-skip-end
