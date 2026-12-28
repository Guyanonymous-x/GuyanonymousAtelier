    /**
     * Science and math posters to hang up, in the style of the word posters: one page, one big clear drawing, a few large words. In colour, or in black
     * and white to colour in. They are drawn on the frame of the sheets, 20 to 201 across and 9 to 262 down; on the web page the same drawing is a little smaller.
     * The words of each poster stand at the end, with its sheet, so that they are translated; the drawings take them in that order.
     */
    (() => {
      // i18n-skip-start
      const LEFT = 20, RIGHT = 201, WIDE = 181, MID = 110.5, TOP = 9, LOW = 262, DARK = '#1c2340';
      const num = value => +(+value).toFixed(2);
      let mono = false, line = 0.5;   // black and white: every coloured shape is white with a dark line
      const paint = (fill, edge, thick) => (!mono ? `fill="${fill}"${edge ? ` stroke="${edge}" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"` : ''}` : fill === 'none' || fill === DARK ? `fill="${fill}"${edge ? ` stroke="${DARK}" stroke-width="${Math.min(thick, 0.8)}" stroke-linecap="round" stroke-linejoin="round"` : ''}` : `fill="#fff" stroke="${DARK}" stroke-width="${line}" stroke-linejoin="round"`);
      // the arcs of a path as curves: the printed page draws an arc as a few straight pieces, which shows on a large one
      function curved(way) {
        if (!/a/i.test(way)) return way;
        const marks = way.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)/gi), needs = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
        let out = '', order = '', spot = 0, x = 0, y = 0, homeX = 0, homeY = 0;
        while (spot < marks.length) {
          if (/[a-z]/i.test(marks[spot])) order = marks[spot++];
          const big = order.toUpperCase(), near = order !== big, some = marks.slice(spot, spot + needs[big]).map(Number), fromX = x, fromY = y; spot += needs[big];
          if (big === 'Z') { x = homeX; y = homeY; } else if (big === 'H') x = some[0] + (near ? x : 0); else if (big === 'V') y = some[0] + (near ? y : 0); else { x = some[needs[big] - 2] + (near ? x : 0); y = some[needs[big] - 1] + (near ? y : 0); }
          if (big === 'M') { homeX = x; homeY = y; }
          if (big !== 'A') { out += order + some.join(' '); continue; }
          // the middle of the ellipse, on a circle of size 1 (none of these arcs is turned)
          let [wide, tall, , large, sweep] = some; const goX = (x - fromX) / wide / 2, goY = (y - fromY) / tall / 2, half = Math.hypot(goX, goY), grow = Math.max(1, half);
          const off = Math.sqrt(Math.max(0, grow * grow - half * half)) / (half || 1) * (large === sweep ? -1 : 1), midX = (fromX + x) / 2 - goY * off * wide, midY = (fromY + y) / 2 + goX * off * tall; wide *= grow; tall *= grow;
          const start = Math.atan2((fromY - midY) / tall, (fromX - midX) / wide); let turn = Math.atan2((y - midY) / tall, (x - midX) / wide) - start; if (sweep && turn < 0) turn += 2 * Math.PI; if (!sweep && turn > 0) turn -= 2 * Math.PI;
          const parts = Math.max(1, Math.ceil(Math.abs(turn) / 0.8)), step = turn / parts, pull = 4 / 3 * Math.tan(step / 4), on = (across, down) => `${num(midX + wide * across)} ${num(midY + tall * down)} `;
          for (let part = 0; part < parts; part++) { const one = start + part * step, two = one + step; out += 'C' + on(Math.cos(one) - pull * Math.sin(one), Math.sin(one) + pull * Math.cos(one)) + on(Math.cos(two) + pull * Math.sin(two), Math.sin(two) - pull * Math.cos(two)) + (part === parts - 1 ? `${num(x)} ${num(y)}` : on(Math.cos(two), Math.sin(two))); }
        }
        return out;
      }
      const shape = (way, fill, edge, thick) => `<path d="${curved(way)}" ${paint(fill || 'none', edge, thick || 0.8)}/>`;
      const rect = (x, y, wide, tall, fill, round, edge, thick) => `<rect x="${num(x)}" y="${num(y)}" width="${num(wide)}" height="${num(tall)}" rx="${round || 0}" ${paint(fill, edge, thick || 0.6)}/>`;
      const disc = (x, y, size, fill, edge, thick) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(size)}" ${paint(fill, edge, thick || 0.6)}/>`;
      const oval = (x, y, wide, tall, fill, edge, thick) => shape(`M${num(x - wide)} ${num(y)}a${wide} ${tall} 0 1 0 ${wide * 2} 0a${wide} ${tall} 0 1 0 ${-wide * 2} 0Z`, fill, edge, thick);
      const place = (x, y, body, size, turn) => `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(turn || 0)}) scale(${num(size == null ? 1 : size)})">${body}</g>`;
      const only = body => (mono ? '' : body);   // shine and shadow: in colour only
      // a thick line in a colour: in black and white it is hollow, to colour in
      const tube = (way, colour, thick, ends) => (mono ? `<path d="${way}" fill="none" stroke="${DARK}" stroke-width="${thick}" stroke-linecap="${ends || 'round'}" stroke-linejoin="round"/><path d="${way}" fill="none" stroke="#fff" stroke-width="${num(Math.max(0.2, thick - 1))}" stroke-linecap="${ends || 'round'}" stroke-linejoin="round"/>` : shape(way, 'none', colour, thick));
      const ring = (many, work) => Array.from({ length: many }, (_, at) => work(at)).join('');
      const at = (x, y, far, angle) => [num(x + far * Math.cos(angle * Math.PI / 180)), num(y + far * Math.sin(angle * Math.PI / 180))];
      const polygon = (many, far, turn) => ring(many, spot => (spot ? 'L' : 'M') + at(0, 0, far, (turn == null ? -90 : turn) + spot * 360 / many).join(' ')) + 'Z';

      // ---- the letters: those of LETTERING, and the signs and accents it lacks, made from its own pieces ----
      const moved = (way, work) => way.replace(/(-?[\d.]+) (-?[\d.]+)/g, (all, x, y) => work(+x, +y).map(num).join(' ')), pieces = way => way.split(/(?=M)/), low = part => Math.max(...[...part.matchAll(/-?[\d.]+ (-?[\d.]+)/g)].map(one => +one[1]));
      const accents = { 'ô': 'oê', 'î': 'iê', 'û': 'uê', 'ë': 'eü', 'ï': 'iü', 'ù': 'uè', 'À': 'Aà', 'Â': 'Aê', 'È': 'Eè', 'Ê': 'Eê', 'Î': 'Iê', 'Ô': 'Oê', 'Û': 'Uê', 'Á': 'Aá', 'Í': 'Ií', 'Ó': 'Oó', 'Ú': 'Uú', 'Ñ': 'Nñ' }, SIGNS = {};
      const shifted = (letter, dx, dy, size) => moved(LETTERING[letter][1], (x, y) => [x * (size || 1) + dx, y * (size || 1) + dy]);
      function madeSign(letter) {
        if (letter === '\u00a0' || letter === '\u202f') return LETTERING[' ']; if (letter === '−' || letter === '–') return LETTERING['-'];
        if (accents[letter]) {
          const [base, from] = accents[letter], [wide, way] = LETTERING[base], tall = base < 'a' ? -155 : 0;
          return [wide, pieces(way).filter(part => base !== 'i' || low(part) > -100).join('') + pieces(LETTERING[from][1]).filter(part => low(part) < -540).map(part => moved(part, (x, y) => [x + (wide - LETTERING[from][0]) / 2, y + tall])).join('')];
        }
        if (letter === '¿' || letter === '¡') { const [wide, way] = LETTERING[letter === '¿' ? '?' : '!']; return [wide, moved(way, (x, y) => [wide - x, -y - 530])]; }
        if (letter === '=') return [479, shifted('-', 0, -118) + shifted('-', 0, 118)];
        if (letter === '×') return [560, moved(LETTERING['+'][1], (x, y) => [280 + (x - 306.5 - (y + 300.5)) * 0.66, -300 + (x - 306.5 + y + 300.5) * 0.66])];
        if (letter === '÷') return [560, moved(LETTERING['-'][1], (x, y) => [x * 1.17, y]) + shifted('.', 137, -430) + shifted('.', 137, 14)];
        if (letter === '°') return [380, shifted('o', 20, -400, 0.55)];
        if ('²³'.includes(letter)) return [360, shifted(letter === '²' ? '2' : '3', 10, -330, 0.56)];
        return null;
      }
      const sign = letter => LETTERING[letter] || (SIGNS[letter] = SIGNS[letter] || madeSign(letter) || LETTERING[letter.normalize('NFD')[0]] || LETTERING['-']);
      const wideOf = (text, size, track) => [...text].reduce((sum, letter) => sum + sign(letter)[0] * size / 1000 + (track || 0) * size, 0) - (track || 0) * size;
      const fit = (text, most, room, track) => Math.min(most, most * room / wideOf(text, most, track));
      // o: anchor, track, hop (every letter a little up, down and turned), shade (a second word behind it), cut and edge (a thick edge around the word), open (hollow in black and white, also when small)
      function letters(text, x, y, size, fill, o) {
        o = o || {}; const track = (o.track || 0) * size, full = wideOf(text, size, o.track); let here = x - (o.anchor === 'middle' ? full / 2 : o.anchor === 'end' ? full : 0); const spots = [];
        [...text].forEach((letter, spot) => { const [wide, way] = sign(letter), step = wide * size / 1000; if (way) spots.push([here + step / 2, wide, way, o.hop ? [-1, 0.8, -0.4, 1][spot % 4] * o.hop : 0]); here += step + track; });
        const all = (dx, dy, ink, thick) => spots.map(([middle, wide, way, hop]) => `<g transform="translate(${num(middle + dx)} ${num(y + dy + hop * size * 0.012)}) rotate(${num(hop * 1.6)}) scale(${+(size / 1000).toFixed(5)}) translate(${-wide / 2} 0)"><path d="${way}" fill="${ink}"${thick ? ` stroke="${ink}" stroke-width="${num(thick * 1000 / size)}" stroke-linejoin="round"` : ''}/></g>`).join('');
        if (mono) return size > 15 || o.open ? (o.cut ? all(0, 0, '#fff', 3) : '') + all(0, 0, DARK, 1.1) + all(0, 0, '#fff') : (o.cut ? all(0, 0, '#fff', 2) : '') + all(0, 0, DARK);
        return (o.shade ? all(size * 0.035, size * 0.045, o.shade, o.cut || 0) : '') + (o.cut ? all(0, 0, o.edge || '#fff', o.cut) : '') + all(0, 0, fill);
      }
      // words in a room, as large as they can be: on one row or on more, whichever is larger. y is the middle of the room
      function rowsOf(words, many) {
        const list = words.split(/ +/), found = []; if (many > list.length) return null;
        (function next(from, rows) { if (rows.length === many - 1) { found.push([...rows, list.slice(from).join(' ')]); return; } for (let to = from + 1; to <= list.length - (many - 1 - rows.length); to++) next(to, [...rows, list.slice(from, to).join(' ')]); })(0, []);
        return found.reduce((best, rows) => { const wide = Math.max(...rows.map(row => wideOf(row, 10))); return !best || wide < best.wide ? { rows, wide } : best; }, null).rows;
      }
      function setting(words, room, tall, most, many) {
        let best = null; for (let count = 1; count <= (many || 3); count++) { const rows = rowsOf(words, count); if (!rows) break; const size = Math.min(most, tall / (0.78 + (count - 1) * 1.04), ...rows.map(row => fit(row, 99, room))); if (!best || size > best.size * 1.06) best = { rows, size }; } return best;
      }
      const sizeOf = (words, room, tall, most, many) => setting(words, room, tall, most, many).size, even = (list, ...room) => Math.min(...list.map(words => sizeOf(words, ...room)));
      function block(words, x, y, room, tall, most, fill, o) {
        o = o || {}; const { rows, size } = setting(words, room, tall, most, o.many);
        return rows.map((row, spot) => letters(row, x, y + size * 0.35 + (spot - (rows.length - 1) / 2) * size * 1.04, size, fill, Object.assign({ anchor: 'middle' }, o))).join('');
      }
      // a sentence in a room, in plain type: y is the top, or the middle with o.mid
      function sentence(K, words, x, y, room, tall, most, o) {
        o = o || {}; const weight = o.weight || 600, lead = o.lead || 1.2; let size = most + 0.1, rows;
        do { size -= 0.1; rows = ['']; words.split(' ').forEach(word => { const last = rows[rows.length - 1], now = last ? last + ' ' + word : word; if (last && K.wideOf(now, size, weight) > room) rows.push(word); else rows[rows.length - 1] = now; }); } while (size > 2.5 && (rows.length * lead * size > tall + 0.1 || Math.max(...rows.map(row => K.wideOf(row, size, weight))) > room));
        const from = y + (o.mid ? -(rows.length * lead * size) / 2 : 0) + size * 0.95; return rows.map((row, spot) => K.say({ typed: row }, x, from + spot * lead * size, size, weight, o.anchor || 'start', mono ? DARK : o.ink || DARK)).join('');
      }

      // ---- pieces that come back on many posters ----
      const eyes = (y, apart) => disc(-(apart || 3.4), y, 1.05, DARK) + disc(apart || 3.4, y, 1.05, DARK), curve = (y, wide, deep) => shape(`M${-wide} ${y}Q0 ${y + deep} ${wide} ${y}`, 'none', DARK, 1.1);
      const smile = (y, apart) => { y = y == null ? -1.6 : y; const far = apart || 3.4; return eyes(y, far) + only(disc(-far - 2.8, y + 3.2, 1.5, '#ff8f7a') + disc(far + 2.8, y + 3.2, 1.5, '#ff8f7a')) + curve(y + 3.6, 3.2, 5); };
      const sunny = () => ring(12, spot => place(0, 0, shape('M-2.2 -11.4L0 -16.5L2.2 -11.4Z', '#ffb703'), 1, spot * 30)) + disc(0, 0, 10, '#ffd23f') + smile();
      const thin = (size, work) => { const was = line; line = num(was / size); try { return work(); } finally { line = was; } };   // for a drawing that is made larger: its lines stay as thin as the others
      const cloud = (x, y, fill, size) => place(x, y, thin(size, () => shape('M-9 7a5 5 0 0 1 -1 -9.9a7.4 7.4 0 0 1 13.2 -4.2a5.6 5.6 0 0 1 7.6 5.4a4.5 4.5 0 0 1 -0.8 8.7Z', fill)), size);
      const fine = (way, colour, thick) => shape(way, 'none', colour, mono ? 0.5 : thick);   // lines inside a drawing: thinner in black and white
      const paper = fill => rect(LEFT, TOP, WIDE, LOW - TOP, fill, 4);
      // a straight arrow from here to there, and one along a curve; wide: how thick the shaft is
      function arrow(x, y, toX, toY, fill, wide) {
        const long = Math.hypot(toX - x, toY - y), head = wide * 1.5, half = wide / 2; return place(x, y, shape(`M0 ${-half}H${num(long - head)}V${num(-wide * 1.15)}L${num(long)} 0L${num(long - head)} ${num(wide * 1.15)}V${half}H0Z`, fill), 1, Math.atan2(toY - y, toX - x) * 180 / Math.PI);
      }
      // part of a ring with a head: from one angle to another (degrees, 0 to the right, clockwise)
      function bent(x, y, far, from, to, fill, wide) {
        const way = to > from ? 1 : -1, tip = wide * 1.5 / far * 180 / Math.PI * way, neck = to - tip, big = Math.abs(neck - from) > 180 ? 1 : 0, go = way > 0 ? 1 : 0, points = [at(x, y, far + wide / 2, from), at(x, y, far + wide / 2, neck), at(x, y, far + wide * 1.15, neck), at(x, y, far, to), at(x, y, far - wide * 1.15, neck), at(x, y, far - wide / 2, neck), at(x, y, far - wide / 2, from)].map(point => point.join(' '));
        return shape(`M${points[0]}A${far + wide / 2} ${far + wide / 2} 0 ${big} ${go} ${points[1]}L${points[2]}L${points[3]}L${points[4]}L${points[5]}A${far - wide / 2} ${far - wide / 2} 0 ${big} ${1 - go} ${points[6]}Z`, fill);
      }
      // the title on a band with a wave under it, and a picture beside it when there is one
      function band(lines, tone, tall, picture, o) {
        o = o || {}; const room = picture ? 118 : 163, some = lines.filter(Boolean), sizes = some.map(one => fit(one, Math.min(o.most || 27, (tall - 13) / some.length / 0.95), room, -0.012)), full = sizes.reduce((sum, one) => sum + one * 0.98, 0); let y = TOP + (tall - 5 - full) / 2;
        let out = shape(`M${LEFT} ${TOP + tall - 5}V${TOP + 4}q0 -4 4 -4H${RIGHT - 4}q4 0 4 4V${TOP + tall - 9}Q${MID + 40} ${TOP + tall + 9} ${MID} ${TOP + tall - 3}T${LEFT} ${TOP + tall - 5}Z`, tone.ground) + (picture ? place(RIGHT - 28, TOP + tall / 2 - 2, picture, 1) : '');
        some.forEach((one, spot) => { out += letters(one, picture ? LEFT + 9 : MID, y + sizes[spot] * 0.8, sizes[spot], spot ? tone.pop : '#fff', { track: -0.012, hop: 0.8, open: true, shade: tone.deep, anchor: picture ? 'start' : 'middle' }); y += sizes[spot] * 0.98; });
        return out;
      }
      const dot = (x, y, size, words, fill, ink) => disc(x, y, size, fill, '#fff', size * 0.16) + block(words, x, y, size * 1.5, size * 1.5, size * 1.35, ink || '#fff');
      const TONES = {
        red: { ground: '#e2452d', deep: '#8f1f12', pop: '#ffd23f', paper: '#fff7ea', sky: '#ffd9cc' }, teal: { ground: '#0b7a75', deep: '#053f3d', pop: '#ffd23f', paper: '#f3faf6', sky: '#cfe9e4' }, violet: { ground: '#4a3589', deep: '#241650', pop: '#ff9f7a', paper: '#f8f5fd', sky: '#d9c8f2' },
        blue: { ground: '#0c5f9e', deep: '#06335a', pop: '#ffd23f', paper: '#f1f7fc', sky: '#d3e8f7' }, pink: { ground: '#b0316f', deep: '#5e1238', pop: '#ffe27a', paper: '#fdf4f8', sky: '#f8d6e6' }, green: { ground: '#2f7a34', deep: '#143f18', pop: '#ffd23f', paper: '#f6faf0', sky: '#cfeac8' }
      };

      // ---- the posters ----
      const DRAW = {};

      // solid, liquid and gas: a thing you know, the name, and the particles up close
      DRAW.states = (K, [title, close, rows, changes]) => {
        const tone = TONES.blue, tall = 53, high = 53.4, gap = 14, top = TOP + tall + 9, inks = ['#0c67a3', '#0b7a75', '#7a3fa0'];
        const ice = shape('M-15 -9L-4 -15.4L16 -11L5 -4Z', '#e8f8ff', '#fff', 0.9) + shape('M-15 -9L5 -4L4.4 16L-14 10Z', '#9fdcf0', '#fff', 0.9) + shape('M5 -4L16 -11L15 8.4L4.4 16Z', '#6cc3e2', '#fff', 0.9) + place(-5, 3.4, smile(-1.6, 3), 0.95, 12);
        const glass = shape('M-11.4 -6.4H11.4L9 16.4Q9 18 7.4 18H-7.4Q-9 18 -9 16.4Z', '#3fa9e0') + shape('M-13 -17L-9.6 16.6Q-9.4 19 -7 19H7Q9.4 19 9.6 16.6L13 -17', 'none', '#e6fbff', mono ? 0.7 : 1.6) + oval(0, -6.4, 11.4, 2.2, '#8fd3f2') + place(0, 6.4, smile(-1.6), 1);
        const balloon = shape('M0 14q-4 2 0 4t0 4', 'none', '#fff', 0.9) + shape('M-2.4 15.4L0 11.6L2.4 15.4Z', '#c8371f') + shape('M0 -19Q14 -19 14 -5Q13 8 0 12.6Q-13 8 -14 -5Q-14 -19 0 -19Z', '#f2553d') + only(shape('M-8.6 -8Q-7.6 -13 -3.6 -14.4', 'none', '#fff', 1.6)) + place(0, -2.4, smile(), 1.1);
        const ball = (x, y, ink) => disc(x, y, 3.5, ink) + only(disc(x - 1.1, y - 1.2, 0.8, '#fff'));
        const packed = [-14.4, -7.2, 0, 7.2, 14.4].flatMap(y => [-14.4, -7.2, 0, 7.2, 14.4].map(x => [x, y])).filter(([x, y]) => Math.hypot(x, y) < 17);
        const loose = [[-13.6, -4], [-6.4, -4.8], [0.8, -3], [8, -4.6], [15, -2.6], [-16, 2.8], [-9, 2], [-2, 3.8], [5, 3.6], [12, 4], [-12.6, 9], [-5.4, 9.8], [2, 10.8], [9, 10.2], [-7.8, 16.4], [-0.4, 17.6], [6.8, 16.4]], few = [[-10, -11, 40], [9, -13, 150], [1.5, -1, -60], [-13, 7, 10], [11.6, 8, 220], [-2, 15.4, -30]];
        const near = [packed.map(([x, y]) => ball(x, y, '#0c67a3')).join(''), loose.map(([x, y]) => ball(x, y, '#0b9a92')).join(''), few.map(([x, y, turn]) => place(x, y, shape('M-5 -1.6h-3.4M-5 1.6h-3.4', 'none', '#b9a5ee', 0.8), 1, turn) + ball(x, y, '#7a3fa0')).join('')];
        const things = [ice, glass, balloon], big = Math.min(24, even(rows.map(row => row[0]), 74, 22, 24, 1));
        let out = paper(tone.paper) + band(title, tone, tall);
        rows.forEach(([name, means], spot) => {
          const y = top + spot * (high + gap), middle = y + high / 2;
          out += rect(LEFT + 5, y, WIDE - 10, high, inks[spot], 7) + place(LEFT + 28, middle + (spot === 2 ? 1 : 0), things[spot], 1.08) + letters(name, LEFT + 50, y + 22.5, big, '#fff', { open: true }) + sentence(K, means, LEFT + 51, y + 29, 72, 20, 7.4, { ink: '#fff', lead: 1.16 });
          out += disc(RIGHT - 29, middle, 22.4, '#fff') + place(RIGHT - 29, middle, near[spot], 1);
        });
        const each = even(changes, 46, 9, 8.4, 1);   // the words of all four changes in one size
        [0, 1].forEach(spot => {
          const y = top + high + spot * (high + gap) + gap / 2, [down, up] = [changes[spot * 2], changes[spot * 2 + 1]];
          out += arrow(LEFT + 28, y - 6.2, LEFT + 28, y + 6.2, '#e2452d', 4.6) + letters(down, LEFT + 36, y + each * 0.35, each, '#c8371f') + arrow(MID + 11, y + 6.2, MID + 11, y - 6.2, '#2f7de1', 4.6) + letters(up, MID + 19, y + each * 0.35, each, '#0c5f9e');
        });
        return out + block(close, RIGHT - 34, top - 4.4, 58, 7, 5, tone.ground, { many: 1 });
      };

      // a label: a white card with a name and a few words, and a line from its side to the thing it names
      function label(K, x, y, wide, tall, name, words, ink, toX, toY, big, small) {
        const under = toX > x + 4 && toX < x + wide - 4, side = under ? toX : toX > x + wide / 2 ? x + wide : x, from = under ? (toY > y ? y + tall : y) : Math.min(y + tall - 5, Math.max(y + 5, toY)), named = sizeOf(name, wide - 7, tall * 0.5, big || 12, 1);
        return fine(`M${num(side)} ${num(from)}L${num(toX)} ${num(toY)}`, ink, 1.1) + disc(toX, toY, 1.7, '#fff', ink, 1.1) + rect(x, y, wide, tall, '#fff', 3.5, ink, 1.1) + letters(name, x + 3.6, y + 2.8 + named * 0.72, named, ink) + sentence(K, words, x + 3.8, y + 4.2 + named * 0.8, wide - 6.6, tall - 5.4 - named * 0.8, small || 5, { lead: 1.14 });
      }

      // the water cycle: one landscape, with the four steps numbered in it and told below
      DRAW.water = (K, [title, steps]) => {
        const inks = ['#d9480f', '#7a3fa0', '#0c5f9e', '#0b7a75'], sea = '#2f8fd6', drop = (x, y) => shape(`M${x} ${y}q-2.4 3.8 0 5.4q2.4 -1.6 0 -5.4Z`, '#2f7de1');
        let out = paper('#c4e9f8') + place(183, 65, sunny(), 1);
        out += shape('M20 160L43 118L55 130L80 88L104 126L112 116L156 182V190H20Z', '#7d86a8') + shape('M80 88L69.4 105.8L75 103L80.4 108L86 102L92.6 108Z', '#fff') + shape('M43 118L36.4 130L41 128L46.6 132.6L49.4 124.4Z', '#fff');
        out += shape('M20 150Q52 140 84 154Q112 166 156 178V200H20Z', '#5fb562') + shape('M20 170Q60 158 100 176Q118 184 138 180V200H20Z', '#3f9a4f');
        out += shape('M83 122Q75 134 86 144Q98 154 88 164Q82 172 100 178Q114 183 120 198L140 182Q120 176 106 169Q99 165 104 158Q110 146 97 138Q88 131 87 122Z', sea);   // the river, from the mountain to the sea
        out += shape('M112 200Q116 178 140 170Q170 163 201 168V200Z', sea) + only(shape('M122 186Q127 181 134 176', 'none', sea, 5)) + only(shape('M150 178q4 -2.4 8 0t8 0t8 0M166 187q4 -2.4 8 0t8 0t8 0M134 190q4 -2.4 8 0t8 0', 'none', '#bfe3f7', 1.2));

        out += [[30, 158, 0.8], [40, 165, 1], [54, 163, 0.75]].map(([x, y, size]) => place(x, y, shape('M-1.4 0V-6H1.4V0Z', '#8a5a2b') + shape('M0 -20L7 -5H-7Z', '#2f7a34'), size)).join('');
        out += [[52, 98], [60, 106], [66, 96], [44, 104], [72, 104], [56, 114], [68, 114], [47, 90], [77, 95]].map(([x, y]) => drop(x, y)).join('') + cloud(60, 76, '#8fb4d9', 2.3) + cloud(110, 68, '#fff', 1.8) + place(110, 68.6, smile(-0.6, 3), 1.2);
        out += arrow(164, 164, 164, 119, inks[0], 6) + arrow(181, 165, 181, 119, inks[0], 6) + bent(134, 111, 30, 2, -70, inks[1], 6);
        out += arrow(30, 88, 30, 116, inks[2], 6);
        out += dot(149, 146, 8, '1', inks[0]) + dot(143, 105, 8, '2', inks[1]) + dot(31, 76, 8, '3', inks[2]) + dot(118, 164, 8, '4', inks[3]);
        const wide = 82.5, tall = 29.5, big = even(steps.map(step => step[0]), wide - 23, 10, 10.5, 1);
        out += letters(title, MID, 34, fit(title, 25, 166, -0.01), '#0c5f9e', { anchor: 'middle', track: -0.01, hop: 0.8, cut: 4, shade: '#06335a', open: true }) + shape('M20 197H201V258q0 4 -4 4H24q-4 0 -4 -4Z', '#0c5f9e');
        steps.forEach(([name, words], spot) => {
          const x = LEFT + 5 + spot % 2 * (wide + 6), y = 200.5 + Math.floor(spot / 2) * (tall + 1.6);
          out += rect(x, y, wide, tall, '#fff', 4) + dot(x + 10.5, y + tall / 2, 7.6, String(spot + 1), inks[spot]) + letters(name, x + 20.5, y + 3 + big * 0.76, big, inks[spot]) + sentence(K, words, x + 20.8, y + 5 + big * 0.8, wide - 23, tall - 7.4 - big * 0.8, 5.4, { lead: 1.14 });
        });
        return out;
      };

      // the parts of a plant: a sunflower from its flower to its roots
      DRAW.plant = (K, [title, parts]) => {
        const tone = TONES.green, inks = ['#b85500', '#7a4a1f', '#2f7a34', '#0b7a75', '#a2431c'], [flower, seeds, leaf, stem, roots] = parts;
        let out = paper('#d9f1fb') + shape('M20 204Q60 198 110 203T201 202V258q0 4 -4 4H24q-4 0 -4 -4Z', '#8a5a3a') + shape('M20 204Q60 198 110 203T201 202V208Q150 206 110 209T20 210Z', '#5fb562');
        out += [[190, 218, 1.7], [176, 250, 2.4], [96, 256, 1.6], [150, 256, 1.8], [186, 240, 1.4]].map(([x, y, size]) => oval(x, y, size * 1.5, size, '#a9744d')).join('');
        // the roots: one thick, and thin ones that branch
        out += ['M110 206Q109 226 111 254', 'M110 210Q98 218 90 232M100 217Q94 218 88 216', 'M110 212Q124 220 132 234M121 220Q128 222 134 219', 'M110 222Q102 232 100 246', 'M110.4 226Q118 236 119 250', 'M90 232Q86 236 85 244', 'M132 234Q136 238 137 246'].map((way, spot) => tube(way, '#f3dcb5', spot ? 2.2 : 3.6)).join('');
        out += tube('M110 208V100', '#3f9a4f', 6);
        const leafWay = 'M0 0Q8 -19 30 -17Q42 -15 48 -20Q46 4 26 8Q10 10 0 0Z', veins = 'M2 -0.6Q20 -4 40 -14M14 -4L20 -12M24 -7L31 -13M16 -4.4L26 2M27 -8L36 -4';
        out += place(112, 178, shape(leafWay, '#4fae5b') + fine(veins, '#2f7a34', 0.9), 1) + `<g transform="translate(108 192) scale(-1 1)">${shape(leafWay, '#4fae5b') + fine(veins, '#2f7a34', 0.9)}</g>`;
        out += ring(16, spot => place(110, 98, shape('M-5 -17Q-7 -29 0 -36Q7 -29 5 -17Z', spot % 2 ? '#ffc933' : '#ffb703'), 1, spot * 22.5)) + disc(110, 98, 19, '#7a4a1f') + ring(46, spot => { const [x, y] = at(110, 98, 2.5 * Math.sqrt(spot + 0.4), spot * 137.5); return disc(x, y, 1, '#c98a3c'); });
        out += label(K, 24, 74, 48, 30, flower[0], flower[1], inks[0], 82, 91) + label(K, 149, 80, 48, 30, seeds[0], seeds[1], inks[1], 119, 100) + label(K, 140, 124, 57, 35, leaf[0], leaf[1], inks[2], 147, 168) + label(K, 24, 128, 60, 36, stem[0], stem[1], inks[3], 109, 152) + label(K, 24, 218, 60, 35, roots[0], roots[1], inks[4], 97, 224);
        return out + band(title, tone, 53);
      };

      // the parts of a flower, cut in half to see inside
      DRAW.flower = (K, [title, parts]) => {
        const tone = TONES.pink, inks = ['#b0316f', '#a65a00', '#8a6a00', '#2f7a34', '#7a3fa0', '#0c5f9e', '#c8371f', '#0b7a75'];
        const half = way => shape(...way), both = (...way) => half(way) + `<g transform="translate(221 0) scale(-1 1)">${half(way)}</g>`;
        let out = tube('M110.5 210V238', '#4fae5b', 8);
        out += both('M108 204Q74 186 66 130Q64 106 74 92Q94 104 103 134Q110 160 110.5 204Z', '#ff9fbd') + both('M107 208Q70 206 56 172Q48 150 52 138Q74 140 90 164Q103 184 109 206Z', '#ff7f9e') + shape('M97 160Q90 116 110.5 84Q131 116 124 160L110.5 200Z', '#ffc3d6');
        out += both('M106 212Q84 214 71 197Q88 193 107 205Z', '#4fae5b');
        out += ['M106.5 202Q92 176 88.4 141', 'M114.5 202Q129 176 132.6 141', 'M106 202Q99 180 99.4 130', 'M115 202Q122 180 121.6 130'].map(way => tube(way, '#e8b04a', 2.3)).join('');
        out += [[88.2, 137, -12], [99.4, 126, 3], [121.6, 126, -3], [132.8, 137, 12]].map(([x, y, turn]) => place(x, y, oval(-1.7, 0, 2.3, 5.2, '#ffc933') + oval(1.7, 0, 2.3, 5.2, '#ffb703'), 1, turn)).join('');
        out += shape('M108.4 172V120H112.6V172Q124 180 121.6 196Q119 208 110.5 208Q102 208 99.4 196Q97 180 108.4 172Z', '#8ccf7e') + shape('M110.5 178Q117.6 184 116.6 194Q115 202 110.5 202Q106 202 104.4 194Q103.4 184 110.5 178Z', '#dff3d6') + [[108, 187], [113, 187], [108, 194.6], [113, 194.6]].map(([x, y]) => disc(x, y, 2, '#fff', '#2f7a34', 0.8)).join('') + oval(110.5, 118.6, 6.4, 3, '#5fb562');
        out += shape('M101 206Q110.5 214 120 206L116 216H105Z', '#3f9a4f');
        const spots = [[79, 104], [88, 137], [95.4, 172], [80, 201], [114, 118], [111.6, 144], [119, 190], [113, 195]];
        out = paper(tone.paper) + place(MID, 78, place(-110.5, -84, out), 1.14);
        parts.forEach(([name, words], spot) => { const [toX, toY] = spots[spot]; out += label(K, spot < 4 ? 23.5 : 154, 71 + spot % 4 * 47, 43.5, 37, name, words, inks[spot], MID + (toX - 110.5) * 1.14, 78 + (toY - 84) * 1.14, 9.6, 5.2); });
        return out + band(title, tone, 53);
      };

      // a food chain: who eats whom, from the grass to the owl, with the sun above and the decomposers below
      const ANIMALS = {
        grass: () => [['M-3 15Q-14 6 -15 -7Q-6 0 1 15Z', '#4fae5b'], ['M3 15Q14 6 15.6 -5Q6 2 -1 15Z', '#4fae5b'], ['M-3.4 15Q-9 -2 -6.6 -15Q-1 -4 2 15Z', '#2f8a3e'], ['M3.4 15Q10 0 8.6 -13Q1.6 -4 -2 15Z', '#2f8a3e'], ['M-2.6 15Q-2.4 -4 1 -18Q4 -4 2.6 15Z', '#7ac74f']].map(one => shape(...one)).join('') + shape('M-16 14.4Q0 11 16 14.4Q12 17.4 0 17.4T-16 14.4Z', '#8a5a3a'),
        hopper: () => shape('M-7 -2.6Q-9 -9 -14.4 -11.6M-6 -3.4Q-6 -10 -10 -14.6', 'none', '#2f6b2a', 1) + shape('M-2 4.6L-6.6 12.4H-9.4M4 4.6L1.4 12.4H-1.4', 'none', '#2f6b2a', 1.5) + shape('M-6 -5Q6 -6.6 18.4 1.4Q10 7 -4 5.8Z', '#7ac74f') + shape('M-3 -5Q8 -8.6 19 -1.4Q8 0.8 -2 -0.4Z', '#b7dd7a') + shape('M-3 -7.2Q-12.4 -8 -12.6 -0.8Q-12 6.8 -5 6.6Q0.6 5.8 0 -1Q-0.4 -6 -3 -7.2Z', '#5fb562') + disc(-8.6, -2.4, 1.5, DARK) + shape('M-11.4 2.8Q-9.4 4.4 -7.4 3.4', 'none', DARK, 0.9) + shape('M5.4 5.4Q7 -2 13.4 -10.4Q15.4 -11.4 15.4 -8.6Q13 -1 8.6 5.6Z', '#4a9a4a') + shape('M14 -10L17.4 12.4H20', 'none', '#2f6b2a', 1.7),
        frog: () => shape('M-12 4Q-19.4 4.4 -17.6 12.4L-19 15.4H-8ZM12 4Q19.4 4.4 17.6 12.4L19 15.4H8Z', '#3f9a4f') + shape('M0 -8Q13.6 -8 13.4 3.4Q13 15.4 0 15.4T-13.4 3.4Q-13.6 -8 0 -8Z', '#5fb562') + shape('M0 4.4Q8.6 4.4 8.4 10Q7 15.4 0 15.4T-8.4 10Q-8.6 4.4 0 4.4Z', '#d7efb0') + disc(-7.4, -9.4, 5, '#5fb562') + disc(7.4, -9.4, 5, '#5fb562') + disc(-7.4, -9.6, 3.2, '#fff') + disc(7.4, -9.6, 3.2, '#fff') + disc(-7.4, -9.4, 1.7, DARK) + disc(7.4, -9.4, 1.7, DARK) + shape('M-8 -1Q0 5.4 8 -1', 'none', DARK, 1.2) + only(disc(-9.8, 0.6, 1.6, '#ff8f7a') + disc(9.8, 0.6, 1.6, '#ff8f7a')) + shape('M-7 15.4q-1.4 -3 -3 0t-3 0M7 15.4q1.4 -3 3 0t3 0', '#3f9a4f'),
        owl: () => shape('M-11 -15L-4.4 -11.6H4.4L11 -15L12.4 0Q12.4 16 0 16Q-12.4 16 -12.4 0Z', '#8a5a2b') + shape('M0 1Q7.6 2 7.4 9Q5.6 14.4 0 14.4T-7.4 9Q-7.6 2 0 1Z', '#e8c896') + shape('M-12 -2Q-17.4 6 -10.6 13.4Q-7 6 -12 -2ZM12 -2Q17.4 6 10.6 13.4Q7 6 12 -2Z', '#6b431d') + disc(-5.4, -4.6, 5.4, '#fff') + disc(5.4, -4.6, 5.4, '#fff') + disc(-5.4, -4.6, 2.4, DARK) + disc(5.4, -4.6, 2.4, DARK) + shape('M-2 -2h4L0 2.6Z', '#ffb703') + shape('M-3.6 6.4q1.8 1.8 3.6 0q1.8 1.8 3.6 0M-1.8 10q0.9 1.4 1.8 0q0.9 1.4 1.8 0', 'none', '#8a5a2b', 0.9) + shape('M-6 16v2M-3.6 16v2M3.6 16v2M6 16v2', 'none', '#ffb703', 1.5),
        mushroom: () => shape('M-3 0H3L4 12H-4Z', '#fff0d6') + shape('M-12 1Q-11 -11 0 -11T12 1Q6 3.4 0 3.4T-12 1Z', '#e2452d') + disc(-5.4, -4, 1.9, '#fff') + disc(1, -7, 1.7, '#fff') + disc(6, -2.6, 2, '#fff')
      };
      DRAW.food = (K, [title, says, links, last]) => {
        const tone = TONES.red, tall = 47, high = 37, gap = 7.6, top = TOP + tall + 12, inks = ['#2f7a34', '#b85500', '#0b7a75', '#4a3589'], who = ['grass', 'hopper', 'frog', 'owl'], big = even(links.map(link => link[0]), 118, 15, 18.5, 1);
        let out = paper(tone.paper) + band(title, tone, tall, place(0, 1, sunny(), 1.16)) + arrow(173, 51, 173, top + 1, '#e2452d', 4.8);
        out += block(says, LEFT + 8, top - 5.4, 135, 5.6, 5.8, '#8f1f12', { many: 1, anchor: 'start' });
        links.forEach(([name, words], spot) => {
          const y = top + spot * (high + gap), right = spot % 2, x = right ? LEFT + 14 : LEFT + 50;
          if (spot) out += arrow(MID, y - gap, MID, y + 1, '#e2452d', 4.8);
          out += rect(LEFT + 5, y, WIDE - 10, high, inks[spot], high / 2) + disc(right ? RIGHT - 5 - high / 2 : LEFT + 5 + high / 2, y + high / 2, high / 2 - 1.5, '#fff') + place(right ? RIGHT - 5 - high / 2 : LEFT + 5 + high / 2, y + high / 2, ANIMALS[who[spot]](), [0.82, 0.72, 0.74, 0.82][spot]);
          out += letters(name, x, y + 17, big, '#fff', { open: true }) + sentence(K, words, x + 0.6, y + 22.2, 115, 7.4, 6.4, { ink: '#fff', lead: 1.12 });
        });
        const y = top + 4 * high + 3 * gap + 3.6, room = LOW - 4.4 - y;
        return out + rect(LEFT + 5, y, WIDE - 10, room, '#e8d3b4', 5) + place(LEFT + 17, y + room / 2 + 0.4, ANIMALS.mushroom(), 0.62) + sentence(K, last, LEFT + 29, y + room / 2, WIDE - 40, room - 1.6, 5.6, { mid: true });
      };

      // the Sun and its eight planets in their order
      DRAW.solar = (K, [title, planets, scale]) => {
        const night = '#1a1d55', centre = -28, looks = [[45, 86, 4, '#b9b3ab'], [127, 107, 7.4, '#f0c478'], [45, 119, 7.8, '#2f8fd6'], [127, 138, 5.6, '#d9572f'], [47, 157, 21.4, '#e3b083'], [131, 184, 14.4, '#eccf8c'], [47, 213, 12.4, '#9fe0e6'], [131, 235, 11.8, '#3f6fe0']];
        const words = looks.map(([x, , size], spot) => { const from = x + (spot === 5 ? 27.4 : size + 4.4); return [from, (spot % 2 ? RIGHT - 3 : 117) - from]; });   // where the words of each planet start, and their room
        let out = paper(night) + only(ring(110, spot => { const x = LEFT + 4 + (spot * spot * 17.31 + spot * 47.3) % (WIDE - 8), y = 40 + (spot * spot * 7.77 + spot * 71.9) % 218; return y > 252 && x < 108 || looks.some(([, level], one) => x > words[one][0] - 2 && x < words[one][0] + words[one][1] + 2 && y > level - 10 && y < level + 11) ? '' : disc(x, y, spot % 4 ? 0.4 : 0.75, '#fff'); }));
        looks.forEach(([x, y]) => {
          const far = Math.hypot(x - MID, y - centre), edge = Math.min(WIDE / 2 - 0.3, Math.sqrt(far * far - 37 * 37)), side = centre + Math.sqrt(far * far - edge * edge); out += shape(`M${num(MID - edge)} ${num(side)}A${num(far)} ${num(far)} 0 0 0 ${num(MID + edge)} ${num(side)}`, 'none', '#6a6fb8', 0.6);
        });
        out += [[96.6, '#ff9f1c'], [94.4, '#ffc933']].map(([far, fill]) => { const wide = Math.sqrt(far * far - 37 * 37); return shape(`M${num(MID - wide)} 9A${far} ${far} 0 0 0 ${num(MID + wide)} 9Z`, fill); }).join('');
        out += letters(title[0], MID, 31.6, fit(title[0], 22, 138, -0.01), '#c8371f', { anchor: 'middle', track: -0.01, hop: 0.8, open: true, shade: '#fff0b8' }) + letters(title[1], MID, 55, fit(title[1], 25, 104, -0.01), '#c8371f', { anchor: 'middle', track: -0.01, hop: 0.8, open: true, shade: '#fff0b8' });
        const more = [
          () => [[-1.4, -1, 0.9], [1.5, 0.8, 0.7], [-0.4, 1.9, 0.5]].map(([x, y, size]) => disc(x, y, size, '#8f8a84')).join(''),
          () => shape('M-6 -2.6Q-1 -4.6 6 -2.4M-7 1.2Q0 3 7 0.6M-4.4 4.6Q0 5.6 4.8 4.2', 'none', '#d99a45', 1),
          () => shape('M-5.8 -4.4Q-3 -7.4 0 -6.8Q0.8 -4.4 -1.6 -3.6Q-2 -0.6 -4 -0.4Q-6.6 -1.4 -5.8 -4.4ZM-2.4 0.6Q0.8 1 0.4 3.4Q-0.8 6.4 -1.8 6.4Q-3.2 3.4 -2.4 0.6ZM3 -5.8Q6.8 -3.4 7 -0.6Q5 0.4 4.4 3.2Q2.6 1.6 2.8 -1Q1.4 -3.6 3 -5.8Z', '#5fb562'),
          () => shape('M-1.6 -5.1Q0 -5.7 1.6 -5.1Q0 -3.9 -1.6 -5.1Z', '#fff') + shape('M-4 -0.6Q-1 1 1.4 -0.6T4.6 0.6', 'none', '#a63a1c', 0.9),
          () => [[-14, 2.2, '#c98a5c'], [-7.6, 3.2, '#f3d2ae'], [-1.4, 3.6, '#c07a4a'], [6, 2.8, '#f3d2ae'], [11.6, 2.6, '#c98a5c']].map(([y, thick, tint]) => { const low = y + thick, half = where => Math.sqrt(21.4 * 21.4 - where * where) - (mono ? 0 : 0.05); return shape(`M${num(-half(y))} ${y}H${num(half(y))}A21.4 21.4 0 0 1 ${num(half(low))} ${low}H${num(-half(low))}A21.4 21.4 0 0 1 ${num(-half(y))} ${y}Z`, tint); }).join('') + oval(8, 8, 4.4, 2.8, '#d9572f'),
          () => '', () => shape('M-10.8 -3Q0 -0.6 10.8 -3M-11.6 3Q0 5.4 11.6 3', 'none', '#cdf1f4', 1.1), () => shape('M-9 -5Q-2 -3.4 5 -5.4M-3 4.4Q4 6 10 3.6', 'none', '#7fa4f5', 1.1) + oval(-3.4, 0, 3, 1.7, '#234aa8')];
        looks.forEach(([x, y, size, fill], spot) => {
          let body = disc(0, 0, size, fill) + more[spot]();
          if (spot === 5) body = place(0, 0, tube('M-24.6 0A24.6 6.4 0 0 1 24.6 0', '#b88f45', 3.8, 'butt') + disc(0, 0, size, fill) + fine('M-12.6 -5.4Q0 -3.4 12.6 -5.4M-9.4 -10Q0 -8.4 9.4 -10', '#cfa85c', 1.1) + tube('M-24.6 0A24.6 6.4 0 0 0 24.6 0', '#c9a25a', 3.8, 'butt'), 1, -14);   // the ring: half of it behind the planet, half in front
          out += place(x, y, body);
          const [from, room] = words[spot], [name, says] = planets[spot], big = fit(name, 10.2, room - 8.4), ink = { cut: 2.4, edge: night };
          out += letters(String(spot + 1), from, y + 0.6, 10.2, '#ffd23f', ink) + letters(name, from + 8.4, y + 0.6, big, '#fff', ink) + block(says, from, y + 6.4, room, 9.6, 5, '#dfe2ff', { anchor: 'start', cut: 2, edge: night, many: 2 });
        });
        return out + block(scale, LEFT + 5, 254.6, 82, 8, 4.8, '#ffd23f', { anchor: 'start', many: 2, cut: mono ? 2 : 0 });
      };

      // the layers of the Earth, cut open: all but the crust are drawn to scale, from the centre at the bottom of the page
      DRAW.earth = (K, [title, layers, scale]) => {
        const tone = TONES.violet, far = [168, 163, 91.8, 32.2], fills = ['#7a4f30', '#d9482b', '#ff9f1c', '#ffe27a'], [crust, mantle, outer, inner] = layers, dome = (size, fill) => { const edge = Math.min(90.5, size), side = LOW - Math.sqrt(size * size - edge * edge); return shape(edge < 90 ? `M${MID - size} ${LOW}A${size} ${size} 0 0 1 ${MID + size} ${LOW}Z` : `M${LEFT} ${num(side)}A${size} ${size} 0 0 1 ${RIGHT} ${num(side)}V258q0 4 -4 4H24q-4 0 -4 -4Z`, fill); };
        let out = paper('#cdeafa') + cloud(38, 72, '#fff', 0.8) + place(MID, LOW, place(0, -167.4, shape('M-26 0L-13 -17L-5 -7L1 -13L12 0Z', '#7d86a8') + shape('M-13 -17L-17 -11.8L-13.6 -12.6L-10.8 -10.8L-9.2 -12.4Z', '#fff')), 1, -15) + place(MID, LOW, place(0, -167.4, shape('M-1.2 0.6V-5H1.2V0.6Z', '#8a5a2b') + shape('M0 -15L5.6 -3.6H-5.6Z', '#2f7a34') + place(9, 0, shape('M-1.2 0.6V-5H1.2V0.6Z', '#8a5a2b') + shape('M0 -12L4.6 -3.6H-4.6Z', '#3f9a4f'))), 1, -2);
        out += place(MID, LOW, place(0, -167.4, rect(-6, -7, 12, 7.6, '#fff0d6') + shape('M-8 -6.4L0 -13L8 -6.4Z', '#e2452d') + rect(-1.4, -4.4, 2.8, 5, '#8a5a2b')), 1, 27);
        out += only(dome(169.4, '#4fae5b')) + far.map((size, spot) => dome(size, fills[spot])).join('');
        // hot rock that turns slowly in the mantle
        out += [[58, 163, 1], [163, 163, -1]].map(([x, y, way]) => bent(x, y, 9, way > 0 ? -60 : 240, way > 0 ? 190 : -10, '#f0744f', 3.2)).join('');
        out += letters(crust[0], 143, 79, fit(crust[0], 13, 50), '#7a3f1a') + letters(crust[1], 143.4, 85.6, fit(crust[1], 5.6, 54), DARK) + letters(crust[2], 143.4, 92, fit(crust[2], 5.6, 54), '#7a3f1a') + fine('M166 94.5V110', '#7a3f1a', 1) + disc(166, 111, 1.6, '#fff', '#7a3f1a', 1);
        out += letters(mantle[0], MID, 124, fit(mantle[0], 21, 96), '#fff', { anchor: 'middle', open: true }) + block(mantle[1], MID, 134, 92, 15, 7, '#fff', { many: 2 }) + block(mantle[2], MID, 149, 80, 8, 7, '#ffe27a', { many: 1 });
        out += letters(outer[0], MID, 194, fit(outer[0], 17, 100), DARK, { anchor: 'middle', open: true }) + block(outer[1], MID, 202.5, 118, 8, 7, DARK, { many: 1 }) + block(outer[2], MID, 212.5, 118, 8, 7, '#7a2410', { many: 1 });
        out += block(inner[0], MID, 241.6, 42, 14.6, 9, DARK, { many: 2 }) + block(inner[1], MID, 254, 58, 10, 5, DARK, { many: 2 });
        return out + sentence(K, scale, LEFT + 4, 252, 50, 9, 4.2, { lead: 1.1 }) + band(title, tone, 50);
      };

      // the rock cycle: magma and the three kinds of rock, with what turns one into the next
      DRAW.rocks = (K, [title, rocks, turns, any]) => {
        const tone = TONES.teal, inks = ['#c8371f', '#4a3589', '#a65a00', '#0c5f9e'], left = 57, right = 164, up = 91, down = 195;
        const looks = [
          () => shape('M-25 9L-7 -13H7L25 9Z', '#8a6a5a') + shape('M-25 9H25Q22 22 0 22T-25 9Z', '#5a4038') + shape('M-3 -13H3L3.4 8Q13 9.6 12 14Q10 19.4 0 19.4T-12 14Q-13 9.6 -3.4 8Z', '#ff7a2f') + shape('M-7 -13H7L10 -8Q7 -4 5 -9Q2 -4 -1 -9Q-4 -3 -6 -8.4Q-8 -5 -10 -8Z', '#ff9f1c') + shape('M-4 -15q-4 -3 -1 -6M1 -16q-3 -3 0.6 -6.4M5 -15q-1 -3 2 -5', 'none', '#e2452d', 1.4),
          () => shape('M-20 6L-15 -11L-3 -17L12 -14L21 -2L17 12L3 17L-13 15Z', '#b9a7ae') + [[-11, -5, 3, '#1c2340'], [-3, -11, 2.4, '#fff'], [6, -8, 3.2, '#e8919a'], [13, -1, 2.4, '#1c2340'], [-13, 5, 2.6, '#e8919a'], [-4, 0, 3, '#e8919a'], [3, 3, 2.4, '#1c2340'], [11, 7, 3, '#fff'], [-6, 10, 2.8, '#fff'], [3, 11.6, 2.4, '#e8919a'], [-9, -11, 1.8, '#e8919a'], [0, -4.6, 1.6, '#fff'], [14, -7.6, 1.6, '#fff'], [-15.6, 0, 1.6, '#fff'], [-1.6, 5.6, 1.4, '#1c2340']].map(([x, y, size, tint], spot) => place(x, y, shape(polygon(5 + spot % 2, size), tint), 1, spot * 37)).join(''),
          () => [['M-17 -15Q0 -18 16 -14L18 -7Q0 -10 -19 -7.6Z', '#e8c98f'], ['M-19 -7.6Q0 -10 18 -7L19.4 0Q0 -3 -18 -0.6Z', '#cf9a58'], ['M-18 -0.6Q0 -3 19.4 0L18 8Q0 5 -20 7.4Z', '#f1dcb0'], ['M-20 7.4Q0 5 18 8L19.6 13Q0 10.4 -18.6 12.6Z', '#b87d45'], ['M-18.6 12.6Q0 10.4 19.6 13L16 18Q0 16 -16 18Z', '#dcb277']].map(one => shape(...one)).join('') + place(-8, 2.8, shape('M-3 2.6Q-4.6 -3 0 -3.2T3 2.6Z', '#fff', '#8a5a2b', 0.6) + shape('M0 2.4V-2.4M-1.4 2.4L-2 -1.4M1.4 2.4L2 -1.4', 'none', '#8a5a2b', 0.5)) + place(8, 3.6, disc(0, 0, 2.8, '#fff', '#8a5a2b', 0.6) + shape('M0 0.2q1 -0.8 1.2 0.4t-1.6 0.8t-0.8 -2.2t2.8 -0.2', 'none', '#8a5a2b', 0.5)),
          () => [['M-18 -4L-13 -14Q-6 -18 2 -14Q10 -11 15 -12L18 -6Q10 -4 2 -8Q-8 -12 -18 -4Z', '#7f8ea8'], ['M-18 -4Q-8 -12 2 -8Q10 -4 18 -6L20 -0.6Q10 2 1 -2.4Q-9 -6.6 -20 2Z', '#e9edf5'], ['M-20 2Q-9 -6.6 1 -2.4Q10 2 20 -0.6L19.4 5Q9 8 0 3.4Q-9 -0.6 -19 8Z', '#55637f'], ['M-19 8Q-9 -0.6 0 3.4Q9 8 19.4 5L16 11Q7 13 -1 9Q-8 6 -15 13Z', '#c3cddf'], ['M-15 13Q-8 6 -1 9Q7 13 16 11L10 16Q0 19 -8 17Z', '#7f8ea8']].map(one => shape(...one)).join('')];
        let out = paper(tone.paper) + arrow(left + 29, up, right - 28, up, inks[1], 7) + arrow(right, up + 42, right, down - 28, inks[2], 7) + arrow(right - 28, down, left + 28, down, inks[3], 7) + arrow(left, down - 28, left, up + 42, inks[0], 7);
        const big = even(rocks, 80, 9.4, 10.4, 1);
        [[left, up], [right, up], [right, down], [left, down]].forEach(([x, y], spot) => { out += disc(x, y, 26, '#fff', inks[spot], 2) + place(x, y, looks[spot](), 0.94) + rect(x - 33, y + 25, 66, 13.4, inks[spot], 6.7) + block(rocks[spot], x, y + 31.7, 61, 11, 9.4, '#fff', { many: 1 }); });
        out += sentence(K, turns[0], MID, up - 14, 46, 13, 5.8, { anchor: 'middle', mid: true, ink: inks[1] });
        out += sentence(K, turns[1], right - 9, up + 57, 46, 26, 5.8, { anchor: 'end', mid: true, ink: '#8a4a00' }) + sentence(K, turns[3], left + 9, up + 57, 34, 26, 5.8, { mid: true, ink: inks[0] }) + sentence(K, turns[2], MID, down + 9, 34, 18, 5.6, { anchor: 'middle', ink: inks[3] });
        return out + rect(LEFT + 5, 240, WIDE - 10, 17.6, tone.ground, 5) + block(any, MID, 248.8, WIDE - 22, 14, 8, '#fff', { many: 2 }) + band(title, tone, 46);
      };

      // a title without a band: two rows at the left and a picture at the right
      const plate = (lines, ink, picture) => letters(lines[0], LEFT + 1, TOP + 20, fit(lines[0], 23, 128, -0.015), DARK, { track: -0.015, open: true }) + letters(lines[1], LEFT + 1, TOP + 42, fit(lines[1], 23, 128, -0.015), ink, { track: -0.015, open: true }) + place(RIGHT - 24, TOP + 22, picture);

      // the six simple machines, a patch for each
      DRAW.machines = (K, [title, machines]) => {
        const patches = ['#0c6f7a', '#c8371f', '#4a3589', '#a65a00', '#0c5f9e', '#2f7a34'], wood = '#d9a066', red = '#e2452d', grey = '#9aa7b8';
        const gear = (size, fill, middle) => shape(ring(10, spot => { const turn = spot * 36; return (spot ? 'L' : 'M') + [at(0, 0, size * 0.8, turn - 13), at(0, 0, size, turn - 8), at(0, 0, size, turn + 8), at(0, 0, size * 0.8, turn + 13)].map(point => point.join(' ')).join('L'); }) + 'Z', fill) + disc(0, 0, size * 0.36, middle);
        const looks = [
          () => shape('M-9 1L-1 15H-17Z', '#ffb703') + place(-9, -0.6, rect(-23, -1.6, 58, 3.2, wood, 1.4) + rect(-21.6, -12.6, 12.4, 11, '#7a3fa0', 1), 1, 14) + arrow(21, -14, 21, 3.4, red, 5) + shape('M-36 15.4H36', 'none', grey, 1.2) + arrow(-33, 5, -33, -9, '#2f7de1', 4),
          () => rect(-19, -2.4, 38, 4.8, grey, 1) + [-21, 21].map(x => place(x, 0, oval(2.2, 0, 7, 15, '#5b3a1a') + oval(0, 0, 7, 15, wood) + oval(0, 0, 5.2, 11.6, '#fff0d6') + ring(3, spot => shape(['M0 -11.6V11.6', 'M-4.6 -5.6L4.6 5.6', 'M-4.6 5.6L4.6 -5.6'][spot], 'none', wood, 1.6)) + oval(0, 0, 2, 3.4, red))).join('') + bent(0, 0, 9.4, 200, 340, red, 3),
          () => rect(-20, -17, 34, 3.4, wood, 1) + shape('M-3 -13.6V-8', 'none', DARK, 1.4) + shape('M-9.4 -4.6V6M3.4 -4.6V13', 'none', '#8a5a2b', 1.3) + disc(-3, -4.6, 6.4, '#ffb703') + disc(-3, -4.6, 1.8, DARK) + rect(-15.4, 5, 12, 10.6, '#7a3fa0', 1) + arrow(11, -3, 11, 14, red, 4.6) + arrow(-23, 14, -23, 0, '#2f7de1', 4),
          () => shape('M-30 15H30V-9Z', '#ffb703') + place(4, 1.2, rect(-6, -10.6, 12, 10.6, '#7a3fa0', 1), 1, -21.8) + place(-13, -1, arrow(-11, 0, 7, 0, red, 4.6), 1, -21.8),
          () => shape('M-24 -3H-4L-0.6 13L3 -3H24V16H-24Z', wood) + shape('M-20 1.6Q-14 3 -8 1.8M-19 7Q-12 9 -5 7.4M8 2Q14 3.4 20 1.6M6 8Q13 9.4 20 7.4M-18 12Q-10 13.4 -4 12.2M5 12.6Q12 13.6 19 12', 'none', '#a8713a', 0.8) + shape('M-6 -12H5L-0.5 9Z', grey) + arrow(-0.5, -18, -0.5, -10, red, 4) + arrow(-9, -8, -20, -8, '#2f7de1', 3.6) + arrow(8, -8, 19, -8, '#2f7de1', 3.6),
          () => shape('M-4 -11H4V10L0 17L-4 10Z', grey) + [-7.6, -3.2, 1.2, 5.6].map(y => shape(`M-5.8 ${y + 2.6}L5.8 ${y}L5.8 ${y + 1.6}L-5.8 ${y + 4.2}Z`, '#6f7d92')).join('') + shape('M-8 -11Q-8 -16.4 0 -16.4T8 -11Z', '#7d8aa0') + shape('M-3 -14.2H3', 'none', DARK, 1) + `<g transform="translate(0 -13) scale(1 0.42)">${bent(0, 0, 17, -20, 200, red, 4.4)}</g>`
        ];
        const top = TOP + 50, gap = 2.6, wide = (WIDE - gap) / 2, tall = (LOW - top - gap * 2) / 3, big = even(machines.map(one => one[0]), wide - 10, 11, 12, 1);
        let out = plate(title, '#c8371f', place(-7, 3, gear(15, '#ffb703', '#fff'), 1, 8) + place(12.6, -11, gear(10.4, '#0b7a75', '#fff'), 1, 14) + place(13.6, 13, gear(7.6, '#e2452d', '#fff'), 1, 4));
        machines.forEach(([name, words], spot) => {
          const x = LEFT + spot % 2 * (wide + gap), y = top + Math.floor(spot / 2) * (tall + gap);
          out += rect(x, y, wide, tall, patches[spot], 3) + rect(x + 3.4, y + 3.4, wide - 6.8, 35.4, '#fff', 3) + place(x + wide / 2, y + 21.4, looks[spot](), 0.96) + letters(name, x + 5, y + 48.6, big, '#fff', { open: true }) + sentence(K, words, x + 5.2, y + 51.2, wide - 9.6, tall - 53.4, 5.2, { ink: '#fff', lead: 1.14 });
        });
        return out;
      };

      // how scientists work: six steps that go round
      DRAW.method = (K, [title, steps, again]) => {
        const tone = TONES.blue, inks = ['#c8371f', '#a65a00', '#2f7a34', '#0b7a75', '#7a3fa0', '#b0316f'], far = 58, spots = [[MID, 95, -1], [MID + far, 122, 1], [MID + far, 202, -1], [MID, 228, 1], [MID - far, 202, -1], [MID - far, 122, 1]];
        const looks = [
          () => shape('M-8 -11H8Q12 -11 12 -7V3Q12 7 8 7H0L-6 13V7H-8Q-12 7 -12 3V-7Q-12 -11 -8 -11Z', '#2f7de1') + letters('?', 0, 3.6, 15.4, mono ? DARK : '#fff', { anchor: 'middle' }),
          () => fine('M-12.6 -7l-2.6 -1.4M12.6 -7l2.6 -1.4M0 -14v-2.4M-9 -12.4l-1.6 -2M9 -12.4l1.6 -2', '#ffb703', 1.2) + shape('M-4 6Q-4 3 -7 0Q-10 -4 -8 -7.6Q-5.6 -12 0 -12Q5.6 -12 8 -7.6Q10 -4 7 0Q4 3 4 6Z', '#ffe27a') + rect(-4, 6, 8, 5.6, '#7d86a8', 1.4) + place(0, -2, smile(-2.4, 2.6), 0.9),
          () => shape('M-3 -13H3V-4L11 9Q12.6 13 8 13H-8Q-12.6 13 -11 9L-3 -4Z', '#e6f6fd', '#8fb4c8', 1) + shape('M-6.4 2H6.4L10.4 9.2Q11.4 12.2 8 12.2H-8Q-11.4 12.2 -10.4 9.2Z', '#7ac74f') + rect(-4.6, -14.6, 9.2, 2.6, '#8fb4c8', 1.2) + [[-3, 7, 1.7], [3.4, 9, 1.3], [1, 4.4, 1]].map(([x, y, size]) => disc(x, y, size, '#fff')).join(''),
          () => tube('M6.4 6.4L12.4 12.4', '#8a5a2b', 4) + disc(-2, -2, 10.4, '#d9ebf9', '#4a4bb5', 2.2) + place(-2, -1.4, smile(), 1),
          () => rect(-11, -13, 22, 26, '#fff', 1.6, '#8a5a2b', 1.6) + rect(-4.6, -15, 9.2, 4, '#9aa7b8', 1) + rect(-7, 2, 3.8, 7.6, '#e2452d') + rect(-1.9, -2.4, 3.8, 12, '#ffb703') + rect(3.2, -6.6, 3.8, 16.2, '#12977f'),
          () => shape('M-9 -4H-3L9 -11V11L-3 5H-9Q-12 5 -12 0.4T-9 -4Z', '#ffb703') + shape('M-8 5H-3.4L-1.6 12H-6Z', '#e2452d') + fine('M12 -5.6L15 -7.4M12.6 0H16M12 5.6L15 7.4', '#e2452d', 1.3)
        ];
        let out = paper(tone.paper);
        out += [[0, 1], [3, 4]].map(([from, to]) => [[spots[from], spots[to]], [spots[(from + 5) % 6], spots[from]]]).flat().map(([[x, y], [toX, toY]]) => { const long = Math.hypot(toX - x, toY - y), [acrossX, acrossY] = [(toX - x) / long, (toY - y) / long]; return arrow(x + acrossX * 21.6, y + acrossY * 21.6, toX - acrossX * 21, toY - acrossY * 21, '#8fa3bd', 5.4); }).join('');
        out += arrow(MID + far, 155, MID + far, 169, '#8fa3bd', 5.4) + arrow(MID - far, 169, MID - far, 155, '#8fa3bd', 5.4);
        const wide = 63, big = even(steps.map(step => step[0]), wide - 16, 8.6, 10, 1);
        steps.forEach(([name, words], spot) => {
          const [x, y, way] = spots[spot], from = way > 0 ? y + 14 : y - 32;
          out += disc(x, y, 19, '#fff', inks[spot], 2) + place(x, y - way * 2, looks[spot](), 0.92) + rect(x - wide / 2, from, wide, 18, inks[spot], 5) + letters(`${spot + 1} ${name}`, x, from + 8.8, big, '#fff', { anchor: 'middle' }) + block(words, x, from + 13.7, wide - 4, 5.8, 4.6, '#fff', { many: 1 });
        });
        return out + block(again, MID, 161, 46, 46, 11, tone.ground, { many: 4 }) + band(title, tone, 47, null, { most: 22 });
      };

      // shapes and how many sides they have, from three to ten
      DRAW.shapes = (K, [title, shapes]) => {
        const tone = TONES.violet, inks = ['#c8371f', '#b85500', '#8a6a00', '#2f7a34', '#0b7a75', '#0c5f9e', '#4a4bb5', '#a52a66'], top = TOP + 57, gap = 3.4, wide = (WIDE - 10 - gap) / 2, tall = (LOW - 5 - top - gap * 3) / 4, big = even(shapes.map(one => one[0]), wide - 46.5, 20, 11, 1), small = even(shapes.flatMap(one => one[1].split(', ')), wide - 47.5, 20, 6, 1);
        let out = paper(tone.paper) + band(title, tone, 50);
        shapes.forEach(([name, words], spot) => {
          const many = spot + 3, x = LEFT + 5 + spot % 2 * (wide + gap), y = top + Math.floor(spot / 2) * (tall + gap), flat = many === 4 ? -45 : -90 + (many % 2 ? 0 : 180 / many), size = many === 3 ? 20.6 : 18.6, middle = y + tall / 2 + (many === 3 ? 4 : many === 5 ? 1 : 0);
          out += rect(x, y, wide, tall, '#fff', 5, inks[spot], 1) + place(x + 21.8, middle, shape(polygon(many, size, flat), inks[spot]) + ring(many, one => { const [cornerX, cornerY] = at(0, 0, size, flat + one * 360 / many); return disc(cornerX, cornerY, 1.5, '#fff', inks[spot], 0.9); }) + letters(String(many), 0, many === 3 ? 5.4 : 7, many === 3 ? 17 : 20, '#fff', { anchor: 'middle', open: true }));
          out += letters(name, x + 43.4, y + tall * 0.4, big, inks[spot]) + words.split(', ').map((row, line) => letters(row, x + 43.6, y + tall * 0.4 + 10 + line * 8, small, DARK)).join('');
        });
        return out;
      };

      // fractions: one whole, cut into more and more equal pieces
      DRAW.fractions = (K, [title, names, says]) => {
        const tone = TONES.red, many = [1, 2, 3, 4, 5, 6, 8, 10], inks = ['#c8371f', '#b85500', '#a07400', '#2f7a34', '#0b7a75', '#0c5f9e', '#4a4bb5', '#a52a66'], top = TOP + 56, tall = 19.2, gap = 2.2, from = LEFT + 52, wide = RIGHT - 5 - from, big = even(names, 43, 12, 9, 1);
        const pie = disc(0, 0, 21, '#e0a04a') + disc(0, 0, 18.4, '#ffd76a') + [[-8, -7], [6, -11], [-3, 9], [-12, 4], [4, 1.6], [-2, -13.4]].map(([x, y]) => disc(x, y, 2.6, '#e2452d')).join('') + ring(6, spot => fine('M0 0L' + at(0, 0, 21, spot * 60).join(' '), '#b87a2a', 1)) + shape(`M0 0L${at(0, 0, 23, 0).join(' ')}A23 23 0 0 1 ${at(0, 0, 23, 60).join(' ')}Z`, tone.ground) + place(3.4, 2, shape(`M0 0L${at(0, 0, 21, 0).join(' ')}A21 21 0 0 1 ${at(0, 0, 21, 60).join(' ')}Z`, '#e0a04a') + shape(`M0 0L${at(0, 0, 18.4, 0).join(' ')}A18.4 18.4 0 0 1 ${at(0, 0, 18.4, 60).join(' ')}Z`, '#ffd76a') + disc(9, 5, 2.6, '#e2452d'));
        let out = paper(tone.paper) + band(title, tone, 50, pie);
        many.forEach((count, row) => {
          const y = top + row * (tall + gap), step = wide / count, size = count === 1 ? 14 : Math.min(8.6, step * 0.62);
          out += letters(names[row], from - 4, y + tall / 2 + big * 0.35, big, inks[row], { anchor: 'end' });
          out += ring(count, spot => {
            const x = from + spot * step + step / 2, middle = y + tall / 2; return rect(from + spot * step + 0.5, y, step - 1, tall, inks[row], 1.8) + (count === 1 ? letters('1', x, middle + 5, size, '#fff', { anchor: 'middle' }) : letters('1', x, middle - 1.4, size, '#fff', { anchor: 'middle' }) + shape(`M${num(x - size * 0.52)} ${num(middle)}h${num(size * 1.04)}`, 'none', '#fff', 0.8) + letters(String(count), x, middle + 1.4 + size * 0.72, size, '#fff', { anchor: 'middle' }));
          });
        });
        const y = top + 8 * (tall + gap) + 1.4; return out + rect(LEFT + 5, y, WIDE - 10, LOW - 5 - y, tone.ground, 5) + block(says, MID, y + (LOW - 5 - y) / 2, WIDE - 20, LOW - 9 - y, 9, '#fff', { many: 2 });
      };

      // place value: one number in its four places, with blocks of ten. A block for one is as large in every place
      DRAW.places = (K, [title, names]) => {
        const tone = TONES.teal, inks = ['#c8371f', '#a65a00', '#4a3589', '#0c5f9e'], digits = [2, 3, 4, 5], unit = 2.35, ten = unit * 10, gap = 2.6, wide = (WIDE - 10 - gap * 3) / 4, top = TOP + 56, low = 216, comma = I18N.cur === 'fr' ? '\u00a0' : ',', big = even(names, wide - 5, 9, 9, 1);
        const lines = (across, down) => ring(across - 1, spot => `M${num((spot + 1) * unit)} 0V${num(down * unit)}`) + ring(down - 1, spot => `M0 ${num((spot + 1) * unit)}H${num(across * unit)}`), grid = (across, down, fill) => rect(0, 0, across * unit, down * unit, fill) + (across * down > 1 ? shape(lines(across, down), 'none', mono ? DARK : '#fff', 0.22) : '');
        const deep = 7, cube = shape(`M0 0L${deep} ${-deep}H${ten + deep}L${ten} 0Z`, '#ff9f8a') + shape(`M${ten} 0L${ten + deep} ${-deep}V${ten - deep}L${ten} ${ten}Z`, '#a82a14') + shape(ring(9, spot => { const step = (spot + 1) * unit, part = (spot + 1) * deep / 10; return `M${num(step)} 0l${deep} ${-deep}M${num(part)} ${num(-part)}h${ten}M${ten} ${num(step)}l${deep} ${-deep}M${num(ten + part)} ${num(-part)}v${ten}`; }), 'none', mono ? DARK : '#fff', 0.2) + grid(10, 10, '#e2553d');
        const blocks = [
          middle => [0, 1].map(spot => place(middle - (ten + deep) / 2, 138.6 + spot * 33, cube)).join(''), middle => [0, 1, 2].map(spot => place(middle - ten / 2, 124.4 + spot * (ten + 1.6), grid(10, 10, '#d98a1f'))).join(''),
          middle => [0, 1, 2, 3].map(spot => place(middle - 11.4 + spot * 6.8, 150, grid(1, 10, '#7a5fc0'))).join(''), middle => [0, 1, 2, 3, 4].map(spot => place(middle - 1.2 + [-6, 6, 0, -6, 6][spot], 150 + [0, 0, 8, 16, 16][spot], grid(1, 1, '#2f7de1'))).join('')
        ];
        let out = paper(tone.paper) + band(title, tone, 49);
        names.forEach((name, spot) => {
          const x = LEFT + 5 + spot * (wide + gap), middle = x + wide / 2, worth = digits[spot] * 10 ** (3 - spot);
          out += rect(x, top, wide, low - top, inks[spot], 4) + letters(name, middle, top + 8.6, big, '#fff', { anchor: 'middle' }) + letters(String(digits[spot]), middle, top + 47, 48, '#fff', { anchor: 'middle' }) + rect(x + 2.4, 119, wide - 4.8, 82, '#fff', 3) + blocks[spot](middle) + letters(String(worth).replace(/(\d)(\d{3})$/, `$1${comma}$2`), middle, low - 4, fit('2,000', 12, wide - 8), '#fff', { anchor: 'middle' });
        });
        const sum = [`2${comma}000`, '300', '40', '5'], size = 11.4, plus = ' + ', full = wideOf(sum.join(plus), size); let here = MID - full / 2;
        out += rect(LEFT + 5, low + 3.4, WIDE - 10, LOW - low - 8, '#fff', 4, tone.ground, 1.2);
        sum.forEach((one, spot) => { out += letters(one, here, low + 17, size, inks[spot]); here += wideOf(one, size); if (spot < 3) { out += letters(plus, here, low + 17, size, DARK); here += wideOf(plus, size); } });
        return out + letters(`= 2${comma}345`, MID, low + 34, 17, tone.ground, { anchor: 'middle' });
      };

      // the order of operations: four steps, and one example that gets shorter with each of them
      DRAW.order = (K, [title, steps]) => {
        const tone = TONES.pink, inks = ['#7a3fa0', '#c8371f', '#0b7a75', '#0c5f9e'], signs = ['( )', '4²', '× ÷', '+ −'], rows = [['3 + 2 × ', '4', '²'], ['3 + 2 × ', '16', ''], ['3 + ', '32', ''], ['', '35', '']], top = 91, gap = 3, tall = (LOW - 5 - top - gap * 3) / 4, room = 60, wide = WIDE - 10, middle = LEFT + 41 + (wide - 41 - room - 6) / 2, big = even(steps.map(step => step[0]), wide - 45 - room, 18, 10.4, 2);
        let out = paper(tone.paper) + band(title, tone, 49) + letters('3 + 2 × (5 − 1)² = ?', MID, 82, 16.4, tone.ground, { anchor: 'middle', open: false });
        steps.forEach(([name, words], spot) => {
          const y = top + spot * (tall + gap), half = y + tall / 2, [before, now, after] = rows[spot], size = spot === 3 ? 19 : 12.2, full = wideOf(before + now + after, size), edge = RIGHT - 8 - room, from = edge + (room - full) / 2;

          out += rect(LEFT + 5, y, wide, tall, inks[spot], 5) + disc(LEFT + 24, half, 15.6, '#fff') + block(signs[spot], LEFT + 24, half, 25, 17, 15, inks[spot], { many: 1 }) + disc(LEFT + 11, y + 6.6, 4.8, tone.pop) + letters(String(spot + 1), LEFT + 11, y + 9, 6.8, DARK, { anchor: 'middle' });
          const list = setting(name, wide - 45 - room, 18, big, 2).rows, high = list.length * big * 1.04, said = 11.6; list.forEach((row, line) => { out += letters(row, LEFT + 43, half - (high + said) / 2 + big * 0.8 + line * big * 1.04, big, '#fff', { open: true }); });
          out += sentence(K, words, LEFT + 43.2, half - (high + said) / 2 + high + 1.4, wide - 45 - room, said, 5.2, { ink: '#fff', lead: 1.12 });
          out += rect(edge, y + 4, room, tall - 8, '#fff', 4) + letters(before, from, half + size * 0.35, size, DARK) + letters(now, from + wideOf(before, size), half + size * 0.35, size, inks[spot]) + letters(after, from + wideOf(before + now, size), half + size * 0.35, size, DARK);
        });
        // the arrows from one row of the example to the next lie on top
        steps.forEach((_, spot) => { if (spot < 3) { const y = top + spot * (tall + gap) + tall, x = RIGHT - 8 - room / 2; out += arrow(x, y - 5.6, x, y + gap + 5.6, tone.pop, 4.4); } });
        return out;
      };

      // kinds of angles, from acute to a full turn
      DRAW.angles = (K, [title, angles]) => {
        const tone = TONES.red, inks = ['#c8371f', '#b85500', '#2f7a34', '#0b7a75', '#0c5f9e', '#7a3fa0'], tints = ['#ffc9b8', '#ffd9a0', '#bfe5c0', '#b5e3de', '#b9dcf5', '#dcc6ef'], sizes = [45, 90, 130, 180, 315, 360], top = TOP + 57, gap = 3.4, wide = (WIDE - 10 - gap) / 2, tall = (LOW - 5 - top - gap * 2) / 3, big = even(angles.map(one => one[0]), wide - 10, 12, 12.4, 1), under = even(angles.map(one => one[1]), wide - 10, 9, 6.4, 1);
        const pointer = shape('M-22 9A22 22 0 0 1 22 9Z', '#cfeaf7', '#fff', 1.6) + ring(19, spot => { const from = at(0, 9, spot % 3 ? 19.6 : 17.6, 180 + spot * 10), to = at(0, 9, 21.4, 180 + spot * 10); return fine(`M${from.join(' ')}L${to.join(' ')}`, '#0c5f9e', 0.6); }) + tube(`M0 9H21M0 9L${at(0, 9, 24, -50).join(' ')}`, '#ffd23f', 2.4) + disc(0, 9, 1.8, DARK) + shape(`M10 9A10 10 0 0 0 ${at(0, 9, 10, -50).join(' ')}`, 'none', '#c8371f', 1.4);
        let out = paper(tone.paper) + band(title, tone, 50, place(0, 2, pointer));
        angles.forEach(([name, words], spot) => {
          const x = LEFT + 5 + spot % 2 * (wide + gap), y = top + Math.floor(spot / 2) * (tall + gap), size = sizes[spot], far = [22, 18, 18, 18, 13.6, 13.6][spot], long = [36, 27, 27, 33, 22, 24][spot], [atX, atY] = [[-19, 33], [-12, 34], [2, 34], [0, 31], [11, 20], [11, 20]][spot], middle = x + wide / 2 + atX, base = y + atY, tip = at(middle, base, long, -size), end = at(middle, base, far, -size);
          out += rect(x, y, wide, tall, '#fff', 5, inks[spot], 1);
          out += size === 360 ? disc(middle, base, far, tints[spot]) + bent(middle, base, far, 0, -352, inks[spot], 1.4) : size === 90 ? rect(middle, base - 13, 13, 13, tints[spot], 0, inks[spot], 1.2) : shape(`M${num(middle)} ${num(base)}H${num(middle + far)}A${far} ${far} 0 ${size > 180 ? 1 : 0} 0 ${end.join(' ')}Z`, tints[spot]) + shape(`M${num(middle + far)} ${num(base)}A${far} ${far} 0 ${size > 180 ? 1 : 0} 0 ${end.join(' ')}`, 'none', inks[spot], 1.2);
          out += tube(`M${num(middle + long)} ${num(base)}H${num(middle)}` + (size < 360 ? `L${tip.join(' ')}` : ''), inks[spot], 2.8) + disc(middle, base, 2.2, '#fff', inks[spot], 1.2);
          const [sayX, sayY] = [[34, -7.4], [27, -13], [15, -21], [0, -21], [-29, 3.6], [-29, 3.6]][spot]; out += letters(`${size}°`, middle + sayX, base + sayY, 10.4, inks[spot], { anchor: 'middle' });
          out += letters(name, x + wide / 2, y + tall - 11.8, big, inks[spot], { anchor: 'middle' }) + letters(words, x + wide / 2, y + tall - 3.8, under, DARK, { anchor: 'middle' });
        });
        return out;
      };

      // perimeter, area and volume of the same 5 by 3 rectangle
      DRAW.measure = (K, [title, rows]) => {
        const tone = TONES.green, inks = ['#c8371f', '#0c5f9e', '#7a3fa0'], sums = ['5 + 3 + 5 + 3 = 16 m', '5 × 3 = 15 m²', '5 × 3 × 2 = 30 m³'], top = TOP + 56, gap = 3.6, tall = (LOW - 5 - top - gap * 2) / 3, wide = WIDE - 10, unit = 11, big = even(rows.map(row => row[0]), 76, 16, 17, 1);
        const cells = (fill, edge) => ring(3, down => ring(5, across => rect(across * unit, down * unit, unit, unit, fill, 0, edge, 0.8)));
        const box = (() => { const size = 8.2, slant = 4.4, face = (points, fill) => shape(points.map(([x, y], spot) => (spot ? 'L' : 'M') + num(x) + ' ' + num(y)).join('') + 'Z', fill, '#fff', 0.7); return ring(5, across => ring(3, back => face([[across * size + back * slant, -back * slant], [across * size + size + back * slant, -back * slant], [across * size + size + back * slant + slant, -back * slant - slant], [across * size + back * slant + slant, -back * slant - slant]], '#d3bdf0'))) + ring(2, down => ring(5, across => face([[across * size, down * size], [across * size + size, down * size], [across * size + size, down * size + size], [across * size, down * size + size]], '#a37bd4')) + ring(3, back => face([[5 * size + back * slant, down * size - back * slant], [5 * size + back * slant + slant, down * size - back * slant - slant], [5 * size + back * slant + slant, down * size + size - back * slant - slant], [5 * size + back * slant, down * size + size - back * slant]], '#6a3f9c'))); })();
        const looks = [
          (x, y) => place(x, y, rect(0, 0, 55, 33, '#ffe9d9') + [[1, -5.4, 54, -5.4], [60.4, 1, 60.4, 32], [54, 38.4, 1, 38.4], [-5.4, 32, -5.4, 1]].map(([fromX, fromY, toX, toY]) => arrow(fromX, fromY, toX, toY, '#e2452d', 3.4)).join('') + letters('5 m', 27.5, 8, 7.6, DARK, { anchor: 'middle' }) + letters('5 m', 27.5, 31, 7.6, DARK, { anchor: 'middle' }) + letters('3 m', 3, 19.4, 7.6, DARK) + letters('3 m', 52, 19.4, 7.6, DARK, { anchor: 'end' })),
          (x, y) => place(x + 5, y, cells('#8fc8f0', '#fff') + shape('M0 0H55V33H0Z', 'none', inks[1], 1.4) + letters('5 m', 27.5, 40.6, 7.6, DARK, { anchor: 'middle' }) + letters('3 m', -2.4, 19.4, 7.6, DARK, { anchor: 'end' })),
          (x, y) => place(x + 1.4, y + 14.4, box + letters('5 m', 20.5, 23.6, 7, DARK, { anchor: 'middle' }) + letters('3 m', 49.6, 14.6, 7, DARK) + letters('2 m', -2, 10.6, 7, DARK, { anchor: 'end' }))
        ];
        let out = paper(tone.paper) + band(title, tone, 49);
        rows.forEach(([name, words], spot) => {
          const y = top + spot * (tall + gap), from = LEFT + 94;
          out += rect(LEFT + 5, y, wide, tall, inks[spot], 6) + rect(LEFT + 9, y + 4, 80, tall - 8, '#fff', 4) + looks[spot](LEFT + 24, y + (tall - 33) / 2 - (spot === 1 ? 3 : 0));
          out += letters(name, from, y + 17.6, big, '#fff', { open: true }) + sentence(K, words, from + 0.4, y + 21.6, 78, 21, 6.4, { ink: '#fff', lead: 1.14 }) + rect(from, y + tall - 17.4, 78, 13, '#fff', 3) + block(sums[spot], from + 39, y + tall - 10.9, 72, 9, 9, inks[spot], { many: 1 });
        });
        return out;
      };

      // i18n-skip-end

      const LOOK = [['colour', 'In colour'], ['plain', 'Black and white, to colour in']];
      // the words of a poster in the language of the page
      const said = (K, words) => (typeof words === 'string' ? (/\p{L}/u.test(words) ? K.inLang(words) : words) : words.map(one => said(K, one)));
      const poster = (number, id, name, summary, grades, words) => REF11.make(number, 'sciposters-' + id, name, summary, { group: 'sciPosters', grades, tags: 'class', web: 'drawn' }, [['poster', 'The poster']], [pSel('look', 'Look', 'colour', LOOK)], (K, get) => {
        const work = () => { mono = get('look') === 'plain'; try { return DRAW[id](K, said(K, words)); } finally { mono = false; } };
        return { poster: ['', ['draw', 224, (x, y) => (y > 30 ? work() : place(x + WIDE / 2, y, place(-MID, -TOP, work()), 224 / (LOW - TOP))), true]] };   // on paper the poster fills the page; on the web page it fits in the frame it gets
      });

      poster(1800, 'states', 'States of Matter (Poster)', 'A poster of solid, liquid and gas: something you know, what it does, and how its particles stand. With the four changes between them. In colour, or black and white to colour in.', 'K3 46 79', [
        ['States of', 'Matter'], 'Particles up close', [['Solid', 'Keeps its own shape.'], ['Liquid', 'Flows. Takes the shape of its container.'], ['Gas', 'Spreads out and fills all the space.']], ['Melting', 'Freezing', 'Evaporation', 'Condensation']]);
      poster(1801, 'water', 'The Water Cycle (Poster)', 'A poster of the way water goes round: up from the sea, into clouds, down as rain or snow, and back to the sea. Four numbered steps in one landscape. In colour, or black and white to colour in.', 'K3 46 79', [
        'The Water Cycle', [['Evaporation', 'The Sun warms water. It turns into a gas and rises.'], ['Condensation', 'The gas cools. It turns into tiny drops: a cloud.'], ['Precipitation', 'Rain, snow or hail falls from the clouds.'], ['Collection', 'Water flows into rivers, lakes, the sea and the ground.']]]);
      poster(1802, 'plant', 'Parts of a Plant (Poster)', 'A poster of a sunflower from its flower to its roots, with what each part does. In colour, or black and white to colour in.', 'K3 46', [
        ['Parts of', 'a Plant'], [['Flower', 'Makes the seeds.'], ['Seeds', 'Can grow into new plants.'], ['Leaf', 'Makes food with light, air and water.'], ['Stem', 'Holds the plant up. Carries water and food.'], ['Roots', 'Take in water. Hold the plant in the soil.']]]);
      poster(1803, 'flower', 'Parts of a Flower (Poster)', 'A poster of a flower cut in half, to see inside: petals, stamens, pistil and ovary, with what each part does. In colour, or black and white to colour in.', '46 79 1012', [
        ['Parts of', 'a Flower'], [['Petal', 'Its colour and scent attract insects.'], ['Anther', 'Makes the pollen.'], ['Filament', 'Holds up the anther.'], ['Sepal', 'Covered the flower when it was a bud.'], ['Stigma', 'Catches the pollen.'], ['Style', 'Joins the stigma to the ovary.'], ['Ovary', 'Can grow into a fruit.'], ['Ovule', 'Can grow into a seed.']]]);
      poster(1804, 'food', 'A Food Chain (Poster)', 'A poster of a food chain: the Sun, grass, a grasshopper, a frog and an owl, and what each one is called. In colour, or black and white to colour in.', 'K3 46 79', [
        ['A Food', 'Chain'], 'The arrows show where the energy goes.', [['Grass', 'Producer. Makes food using sunlight.'], ['Grasshopper', 'Herbivore. Eats plants.'], ['Frog', 'Carnivore. Eats insects.'], ['Owl', 'Top predator. Few animals hunt it.']], 'Decomposers, such as mushrooms, break down what is dead. That feeds the soil.']);
      poster(1805, 'solar', 'The Solar System (Poster)', 'A poster of the Sun and the eight planets in their order, with a few words about each. The sizes and distances are not to scale. In colour, or black and white to colour in.', 'K3 46 79', [
        ['The Solar', 'System'], [['Mercury', 'The smallest'], ['Venus', 'The hottest'], ['Earth', 'Our home'], ['Mars', 'The red planet'], ['Jupiter', 'The largest'], ['Saturn', 'Wide rings'], ['Uranus', 'Spins on its side'], ['Neptune', 'The farthest away']], 'Sizes and distances are not to scale.']);
      poster(1806, 'earth', 'Layers of the Earth (Poster)', 'A poster of the Earth cut open: crust, mantle, outer core and inner core, what they are made of and how thick they are. In colour, or black and white to colour in.', '46 79 1012', [
        ['Layers of', 'the Earth'], [['Crust', 'Solid rock', '5 to 70 km thick'], ['Mantle', 'Hot, solid rock that moves very slowly', 'About 2,900 km thick'], ['Outer core', 'Liquid iron and nickel', 'About 2,200 km thick'], ['Inner core', 'Solid iron and nickel']], 'The crust is drawn thicker than it is.']);
      poster(1807, 'rocks', 'The Rock Cycle (Poster)', 'A poster of magma and the three kinds of rock, and what turns one into the next. In colour, or black and white to colour in.', '46 79 1012', [
        ['The Rock', 'Cycle'], ['Magma', 'Igneous', 'Sedimentary', 'Metamorphic'], ['It cools and hardens.', 'It wears down to bits. Layers of bits are pressed into rock.', 'Heat and pressure change it.', 'It melts deep in the Earth.'], 'Any rock can become any other kind of rock.']);
      poster(1808, 'machines', 'Simple Machines (Poster)', 'A poster of the six simple machines: lever, wheel and axle, pulley, inclined plane, wedge and screw. Each has a drawing and says what it does. In colour, or black and white to colour in.', 'K3 46 79', [
        ['Simple', 'Machines'], [['Lever', 'A bar that turns on one point. It lifts a load.'], ['Wheel and axle', 'A wheel fixed to a rod. They turn together.'], ['Pulley', 'A wheel with a rope. Pull down, and the load goes up.'], ['Inclined plane', 'A slope. Pushing up it is easier than lifting.'], ['Wedge', 'Thin at one end. It splits things or pushes them apart.'], ['Screw', 'A slope wrapped around a rod. It holds things together.']]]);
      poster(1809, 'method', 'How Scientists Work (Poster)', 'A poster of the scientific method as a loop: ask, predict, test, observe, explain, share, and ask again. In colour, or black and white to colour in.', 'K3 46 79', [
        ['How Scientists', 'Work'], [['Ask', 'What do I want to know?'], ['Predict', 'What do I think will happen?'], ['Test', 'Try it. Change only one thing.'], ['Observe', 'Look, measure and write it down.'], ['Explain', 'What do the results tell me?'], ['Share', 'Show others what you found.']], 'Then ask a new question!']);
      poster(1810, 'shapes', 'Shapes and Their Sides (Poster)', 'A poster of eight shapes, from three sides to ten, with their names. In colour, or black and white to colour in.', 'K3 46', [
        ['Shapes and', 'Their Sides'], [['Triangle', '3 sides, 3 corners'], ['Square', '4 equal sides, 4 right angles'], ['Pentagon', '5 sides, 5 corners'], ['Hexagon', '6 sides, 6 corners'], ['Heptagon', '7 sides, 7 corners'], ['Octagon', '8 sides, 8 corners'], ['Nonagon', '9 sides, 9 corners'], ['Decagon', '10 sides, 10 corners']]]);
      poster(1811, 'fractions', 'Fractions (Poster)', 'A poster of one whole cut into halves, thirds, quarters and so on to tenths, one above the other to compare. In colour, or black and white to colour in.', 'K3 46', [
        ['Fractions', 'of a Whole'], ['One whole', 'Halves', 'Thirds', 'Quarters', 'Fifths', 'Sixths', 'Eighths', 'Tenths'], 'More pieces? Then each piece is smaller.']);
      poster(1812, 'places', 'Place Value (Poster)', 'A poster of thousands, hundreds, tens and ones: one number, its blocks, and what each digit is worth. In colour, or black and white to colour in.', 'K3 46', [
        ['Place', 'Value'], ['Thousands', 'Hundreds', 'Tens', 'Ones']]);
      poster(1813, 'order', 'Order of Operations (Poster)', 'A poster of what to work out first: brackets, exponents, multiplying and dividing, adding and subtracting. One example gets shorter with each step. In colour, or black and white to colour in.', '46 79', [
        ['Order of', 'Operations'], [['Brackets', 'What is inside comes first.'], ['Exponents', '4² means 4 × 4.'], ['Multiply and divide', 'From left to right.'], ['Add and subtract', 'From left to right.']]]);
      poster(1814, 'angles', 'Kinds of Angles (Poster)', 'A poster of six kinds of angles: acute, right, obtuse, straight, reflex and a full turn. In colour, or black and white to colour in.', '46 79', [
        ['Kinds of', 'Angles'], [['Acute', 'Less than 90°'], ['Right', 'Exactly 90°'], ['Obtuse', 'Between 90° and 180°'], ['Straight', 'Exactly 180°'], ['Reflex', 'Between 180° and 360°'], ['Full turn', 'Exactly 360°']]]);
      poster(1815, 'measure', 'Perimeter, Area and Volume (Poster)', 'A poster of three ways to measure: around a shape, the surface inside it, and the space inside a box. Each has a drawing and a sum. In colour, or black and white to colour in.', '46 79', [
        ['Perimeter,', 'Area and Volume'], [['Perimeter', 'The distance around a shape.'], ['Area', 'The surface inside a shape. Count the squares.'], ['Volume', 'The space inside a solid. Count the cubes.']]]);
    })();
