    /**
     * Word posters to hang up (Dave, 27 December 2026: "Posters are more graphic design oriented"): one big lettered word, one idea, one set of colours on each.
     * Every poster is one page, drawn on the frame of the sheets, 20 to 201 across and 9 to 262 down. The words stay English.
     * hundred: 100 (75, 50) ways to say a word. glossary: what the words mean. friendly: 15 words, each with what it means and a sentence. phrases: everyday phrases, with friends and more formal.
     * quilt: many overused words, a patch for each. alphabet: a list from A to Z on coloured ribbons.
     */
    // i18n-skip-start: the posters are English in every language of the app
    const WORDART = (() => {
      const LEFT = 20, RIGHT = 201, WIDE = 181, MID = 110.5, TOP = 9, LOW = 262, DARK = '#1c2340';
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
        if (mono) return size > 15 ? all(0, 0, DARK, 1.1) + all(0, 0, '#fff') : all(0, 0, DARK);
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
      const HERO = { good: 'star', bad: 'rain', nice: 'sun', big: 'whale', small: 'mouse', beautiful: 'flower', cool: 'shades', weird: 'alien', fun: 'balloon', interesting: 'lens', hard: 'mountain', easy: 'plane', important: 'bang', very: 'flame', really: 'star', 'a-lot': 'worm', happy: 'sun', sad: 'rain', mad: 'volcano', scared: 'ghost', tired: 'moon', said: 'bubble', went: 'rocket', walked: 'boot', looked: 'owl', got: 'gift', made: 'pencil', put: 'box', shows: 'lens', like: 'heart', 'thing-stuff': 'box', 'i-think': 'bulb', because: 'bulb', 'and-then': 'worm', 'kind-of': 'drift', literally: 'book', whatever: 'cat', 'its-not-fair': 'scales', 'i-cant': 'sprout' };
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
        const top = TOP + 61, gap = 3.4, across = (WIDE - 10 - gap * 2) / 3, tall = 29.4;
        cards.slice(0, 15).forEach(([swap, means, sentence], at) => {
          const x = LEFT + 5 + at % 3 * (across + gap), y = top + Math.floor(at / 3) * (tall + 2.4), ink = tone.inks[(at + Math.floor(at / 3)) % tone.inks.length];
          let size3 = 4.3, first, second; do { size3 -= 0.1; first = text(K, means, 4, 12.9, across - 7, size3 * 0.84, { ink: '#4a5270', lead: 1.16 }); second = text(K, sentence, 4, 12.9 + first.tall + size3 * 0.55, across - 7, size3, { weight: 600, lead: 1.16 }); } while (size3 > 3 && 12.9 + first.tall + second.tall + size3 * 0.55 - size3 * 0.7 > tall - 1);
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
      // the colours: six sets for the posters of single words, taken in turn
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
      return { hundred, friendly, phrases, quilt, alphabet, glossary, drawn, byLetter, TONES, HERO };
    })();
    // i18n-skip-end
