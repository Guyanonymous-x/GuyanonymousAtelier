    /**
     * ============================================================================
     * V11: SQUARE KUFIC WRITER (cuk...) and YANTRA DESIGNER (cuy...)
     *
     * Square Kufic: a typed word is laid out on a grid of cells, strokes and gaps one cell wide. It is a guided tool, not a calligrapher:
     * the forms are ours, plain and regular, and the user changes cells and stretches letters afterwards.
     *  - CUK_FORMS: every Arabic letter shape in its four places. Rows from top to bottom, '#' is ink, drawn as seen; lo is the height of the
     *    lowest row (0 is the line the letters join on); wide is the column that is repeated to stretch it ('r': cells on the right side).
     *  - A row at height 3 is the one that is repeated for taller letters.
     *  - own = [text, [[letter, cells], ...], [[letter, dx, dy], ...]]: what was done by hand, with the word it belongs to. A cell is counted
     *    from the right column and the line of its letter, so that it moves along when a letter before it is stretched.
     * ============================================================================
     */
    const CUK = { undo: [], drag: null, over: null, cur: null };
    const CUK_FORMS = {
      // iso alone, fin at the end, ini at the start, med in the middle
      alif: { iso: ['#/#/#/#/#', 0, ''], fin: ['#/#/#/#/#', 0, 'r'] },
      ba: { iso: ['#...#/#...#/#####', 0, 2], fin: ['#...../#...../######', 0, 2], ini: ['.#/.#/##', 0, 0], med: ['.#/.#/##', 0, 0] },
      nun: { iso: ['..#/..#/#.#/#.#/###', -2, 1], fin: ['#.#/#.#/###', -2, 1], ini: ['.#/.#/##', 0, 0], med: ['.#/.#/##', 0, 0] },
      jim: { iso: ['###./..#./###./#.../####', -2, 1], fin: ['###./..#./####/#.../####', -2, 1], ini: ['.###/...#/####', 0, 0], med: ['.###/...#/####', 0, 0] },
      dal: { iso: ['.##/..#/###', 0, 1], fin: ['.##./..#./####', 0, 1] },
      ra: { iso: ['..#/..#/..#/###', -2, 1], fin: ['..#/..#/###', -2, 1] },
      sin: { iso: ['..#.#.#/..#.#.#/#.#####/#.#..../###....', -2, 1], fin: ['..#.#.#/..#.#.#/#.#####/#.#..../###....', -2, 1], ini: ['.#.#.#/.#.#.#/######', 0, 0], med: ['.#.#.#/.#.#.#/######', 0, 0] },
      sad: { iso: ['..#.####/..#.#..#/#.######/#.#...../###.....', -2, 5], fin: ['..#.####/..#.#..#/#.######/#.#...../###.....', -2, 5], ini: ['.#.####/.#.#..#/#######', 0, 4], med: ['.#.####/.#.#..#/#######', 0, 4] },
      ta: { iso: ['#.../#.../####/#..#/####', 0, 1], fin: ['#.../#.../####/#..#/####', 0, 1], ini: ['.#.../.#.../.####/.#..#/#####', 0, 2], med: ['.#.../.#.../.####/.#..#/#####', 0, 2] },
      ain: { iso: ['.###/.#../####/#.../####', -2, 2], fin: ['#####/.#.#./.####/.#.../.####', -2, 'r'], ini: ['.###/.#../####', 0, 0], med: ['.#####/..#.#./######', 0, 0] },
      fa: { iso: ['#...###/#...#.#/#######', 0, 2], fin: ['#...###/#...#.#/#######', 0, 2], ini: ['.###/.#.#/####', 0, 0], med: ['.###/.#.#/####', 0, 0] },
      qaf: { iso: ['..###/..#.#/#.###/#.#../###..', -2, 1], fin: ['..###/..#.#/#.###/#.#../###..', -2, 1], ini: ['.###/.#.#/####', 0, 0], med: ['.###/.#.#/####', 0, 0] },
      kaf: { iso: ['####/#.../####/...#/####', 0, 1], fin: ['####/#.../####/...#/####', 0, 1], ini: ['.####/.#.../.####/....#/#####', 0, 2], med: ['.####/.#.../.####/....#/#####', 0, 2] },
      lam: { iso: ['..#/..#/..#/..#/#.#/#.#/###', -2, 1], fin: ['..#/..#/..#/..#/#.#/#.#/###', -2, 1], ini: ['.#/.#/.#/.#/##', 0, 0], med: ['.#/.#/.#/.#/##', 0, 0] },
      mim: { iso: ['###/#.#/###/#../#..', -3, 1], fin: ['###/#.#/###/#../#..', -3, 'r'], ini: ['.###/##.#/.###', -1, 0], med: ['.###/##.#/.###', -1, 0] },
      ha: { iso: ['###/#.#/###', 0, 1], fin: ['###/#.#/###', 0, 'r'], ini: ['.###/.#.#/.###/.#.#/####', 0, 0], med: ['.###/.#.#/####/.#.#/.###', -2, 0] },
      waw: { iso: ['###/#.#/###/..#/###', -2, 1], fin: ['###/#.#/###/..#/###', -2, 'r'] },
      ya: { iso: ['..###/..#../#.###/#...#/#####', -2, 1], fin: ['..###/..#../#.###/#...#/#####', -4, 1], ini: ['.#/.#/##', 0, 0], med: ['.#/.#/##', 0, 0] },
      hamza: { iso: ['###/#../###', 0, 1] },
      tatweel: { iso: ['##', 0, 0], fin: ['##', 0, 0], ini: ['##', 0, 0], med: ['##', 0, 0] }
    };
    // letter: its shape, dots (a plus number above, a minus number below)
    const CUK_LETTERS = {};
    // i18n-skip-start
    ('ا alif 0,أ alif 0,إ alif 0,آ alif 0,ٱ alif 0,ب ba -1,پ ba -3,ت ba 2,ث ba 3,ج jim -1,چ jim -3,ح jim 0,خ jim 1,د dal 0,ذ dal 1,ر ra 0,ز ra 1,ژ ra 3,س sin 0,ش sin 3,ص sad 0,ض sad 1,ط ta 0,ظ ta 1,' +
      'ع ain 0,غ ain 1,ف fa 1,ق qaf 2,ك kaf 0,ک kaf 0,ل lam 0,م mim 0,ن nun 1,ه ha 0,ة ha 2,و waw 0,ؤ waw 0,ي ya -2,ی ya 0,ى ya 0,ئ ya 0,ء hamza 0,ـ tatweel 0').split(',').forEach(one => { const [letter, shape, dots] = one.split(' '); CUK_LETTERS[letter] = { shape, dots: +dots }; });
    // Latin letters and digits, five cells high. up: the height of the row that is repeated for taller letters
    const CUK_LATIN = {};
    ('A ###/#.#/###/#.#/#.#;B ###./#.#./####/#..#/####;C ###/#../#../#../###;D ####/.#.#/.#.#/.#.#/####;E ###/#../###/#../###;F ###/#../###/#../#..;G ####/#.../#.##/#..#/####;H #.#/#.#/###/#.#/#.#;I #/#/#/#/#;J ..#/..#/..#/#.#/###;' +
      'K #.#./#.#./####/#..#/#..#;L #../#../#../#../###;M #####/#.#.#/#.#.#/#.#.#/#.#.#;N ###/#.#/#.#/#.#/#.#;O ###/#.#/#.#/#.#/###;P ###/#.#/###/#../#..;Q ###/#.#/#.#/###/..#;R ###./#.#./####/#..#/#..#;S ###/#../###/..#/###;T ###/.#./.#./.#./.#.;' +
      'U #.#/#.#/#.#/#.#/###;V #.#/#.#/#.#/###/.#.;W #.#.#/#.#.#/#.#.#/#.#.#/#####;X #.#/###/.#./###/#.#;Y #.#/#.#/###/.#./.#.;Z ###/..#/###/#../###;0 ###/#.#/#.#/#.#/###;1 ##./.#./.#./.#./###;2 ###/..#/###/#../###;3 ###/..#/###/..#/###;4 #.#/#.#/###/..#/..#;' +
      '5 ###/#../###/..#/###;6 ###/#../###/#.#/###;7 ###/..#/..#/..#/..#;8 ###/#.#/###/#.#/###;9 ###/#.#/###/..#/###').split(';').forEach(one => { const at = one.indexOf(' '), name = one.slice(0, at); CUK_LATIN[name] = { rows: one.slice(at + 1), up: name === 'X' ? 2 : 3 }; });
    // i18n-skip-end
    // the column that may be repeated in a Latin letter: one with no upright stroke
    const cukLatinWide = rows => { const list = rows.split('/'); let best = '', sum = 99; for (let col = 0; col < list[0].length; col++) { const many = list.filter(row => row[col] === '#').length; if (many < sum && !list.some((row, k) => k && row[col] === '#' && list[k - 1][col] === '#')) { sum = many; best = col; } } return best; };
    const cukArabic = ch => !!CUK_LETTERS[ch];
    const cukClean = text => Array.from(String(text || '').normalize('NFC').replace(/ﻻ|ﻼ/g, 'لا').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u200B-\u200F\u061C]/g, '')).slice(0, 40).join('');
    const cukOwn = (P, text) => { const own = Array.isArray(P.own) && P.own[0] === text ? P.own : [text, [], []]; return [own[0], own[1] || [], own[2] || []]; };

    // The word as cells. opts leaves things out for the earlier steps. Cells are 'x,y': x grows to the right, y upwards, 0 is the line
    function cukLayout(P, opts) {
      const o = opts || {}, text = cukClean(P.text), own = cukOwn(P, text), missing = new Set(), stretch = new Map(o.plain ? [] : own[1].map(one => [one[0], one[1]]));
      const letters = [], lines = [[]];
      let word = 0, count = -1;
      const words = text.split(/\s+/).filter(Boolean);
      words.forEach((piece, at) => {
        if (at && P.lines === 'words') lines.push([]);
        const chars = Array.from(piece).map(ch => {
          if (cukArabic(ch)) return { ch, ar: true };
          const plain = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
          if (CUK_LATIN[plain]) return { ch, plain };
          missing.add(ch); return null;
        }).filter(Boolean);
        const joins = one => one && one.ar && !!CUK_FORMS[CUK_LETTERS[one.ch].shape].fin, goesOn = one => one && one.ar && !!CUK_FORMS[CUK_LETTERS[one.ch].shape].ini;
        // reading order of the pieces of one script: a word is taken as Arabic when it has an Arabic letter
        const rtl = chars.some(one => one.ar);
        chars.forEach((one, i) => {
          const before = goesOn(chars[i - 1]) && joins(one), after = goesOn(one) && joins(chars[i + 1]), form = before && after ? 'med' : before ? 'fin' : after ? 'ini' : 'iso';
          const spec = one.ar ? CUK_LETTERS[one.ch] : null, glyph = one.ar ? CUK_FORMS[spec.shape][form] : [CUK_LATIN[one.plain].rows, 0, cukLatinWide(CUK_LATIN[one.plain].rows)];
          count++;
          letters.push({ i: count, ch: one.ch, rtl, form, shape: one.ar ? spec.shape : one.plain, dots: one.ar ? spec.dots : 0, rows: glyph[0].split('/'), lo: glyph[1], wide: glyph[2], up: one.ar ? 3 : CUK_LATIN[one.plain].up, joined: before, word, line: lines.length - 1, more: 0 });
          lines[lines.length - 1].push(letters[letters.length - 1]);
        });
        word++;
      });
      const right = letters.length ? letters[0].rtl : true;
      const tall = Math.max(5, Math.round(P.tall)) - 5;
      // the cells of a letter from its left column, heights from the line
      const glyphCells = (L, extra) => {
        let rows = L.rows.slice();
        const at = rows.length - 1 - (L.up - L.lo);
        if (tall && at >= 0) rows = rows.slice(0, at + 1).concat(Array(tall).fill(rows[at]), rows.slice(at + 1));
        if (extra > 0 && L.wide === 'r') { const base = rows.length - 1 + L.lo; rows = rows.map((row, k) => row + (k === base ? '#' : '.').repeat(extra)); }
        else if (extra > 0 && L.wide !== '') rows = rows.map(row => row.slice(0, L.wide) + row[L.wide].repeat(extra) + row.slice(L.wide));
        const out = [];
        rows.forEach((row, k) => { for (let col = 0; col < row.length; col++) if (row[col] === '#') out.push([col, rows.length - 1 - k + L.lo]); });
        return { cells: out, w: rows[0].length, top: rows.length - 1 + L.lo };
      };
      const clear = (set, x, y, far) => { for (let dx = -far; dx <= far; dx++) for (let dy = -1; dy <= 1; dy++) if (set.has((x + dx) + ',' + (y + dy))) return false; return true; };
      const layLine = (list, pad) => {
        const set = new Set(), dir = right ? -1 : 1;
        let edge = 0, first = true;
        // a word of the other script keeps its own direction inside the line
        const order = [];
        list.forEach(L => { const last = order[order.length - 1]; if (last && last[0].word === L.word) last.push(L); else order.push([L]); });
        order.forEach(group => { if (group[0].rtl !== right) group.reverse(); });
        order.flat().forEach((L, k, all) => {
          const g = glyphCells(L, (stretch.get(L.i) || 0) + (pad.get(L.i) || 0)), prev = all[k - 1], other = prev && prev.word !== L.word, near = L.joined && L.rtl === right ? 0 : 1, want = o.apart ? 2 : other ? Math.round(P.space) : 1;
          let x = first ? 0 : dir < 0 ? edge - g.w - (near ? want : o.apart ? 1 : 0) : edge + 1 + want;   // the left column; edge is the free side of what stands already
          if (!first && dir < 0 && near === 0 && !o.apart) x = edge - g.w;
          // letters that do not join move together until one free cell is left, under or over each other
          if (!first && near && P.close && !o.apart) for (let k2 = 0; k2 < 4; k2++) { const nx = x - dir; if (g.cells.every(q => clear(set, nx + q[0], q[1], other ? Math.round(P.space) : 1))) x = nx; else break; }
          L.x = x; L.w = g.w; L.top = g.top; L.cells = g.cells.map(q => [x + q[0], q[1]]);
          L.cells.forEach(q => set.add(q[0] + ',' + q[1]));
          edge = first ? (dir < 0 ? x : x + g.w - 1) : dir < 0 ? Math.min(edge, x) : Math.max(edge, x + g.w - 1);
          first = false;
        });
        let x0 = 0, x1 = 0; list.forEach((L, k) => { x0 = k ? Math.min(x0, L.x) : L.x; x1 = k ? Math.max(x1, L.x + L.w - 1) : L.x + L.w - 1; });
        return { set, x0, x1, w: x1 - x0 + 1 };
      };
      const none = new Map(), free = L => L.wide !== '';
      let laid = lines.map(list => layLine(list, none));
      if (!o.plain) {
        const want = Math.max(P.lines === 'words' && P.even ? Math.max(...laid.map(one => one.w)) : 0, Math.round(P.wide));
        laid = laid.map((one, at) => {
          const spots = lines[at].filter(free), pad = new Map();
          let now = one, turn = 0;
          while (spots.length && now.w < want && turn < 200) { const L = spots[turn % spots.length]; pad.set(L.i, (pad.get(L.i) || 0) + 1); turn++; now = layLine(lines[at], pad); }
          lines[at].forEach(L => { L.more = pad.get(L.i) || 0; });
          return now;
        });
      }
      const cells = new Map(), dots = new Set();
      let y = 0;
      lines.forEach((list, at) => {
        const set = laid[at].set, put = (L, spots) => spots.forEach(q => { set.add(q[0] + ',' + q[1]); L.cells.push(q); L.dotCells.push(q); });
        list.forEach(L => { L.dotCells = []; });
        // dots: as near to the letter as one free cell on every side allows
        if (P.dots && !o.bare) list.forEach(L => {
          const many = Math.abs(L.dots), up = L.dots > 0; if (!many) return;
          const shape = many === 1 ? [[0, 0]] : many === 2 ? [[-1, 0], [1, 0]] : up ? [[-1, 0], [1, 0], [0, 2]] : [[-1, 0], [1, 0], [0, -2]];
          const body = L.cells.slice(), low = Math.min(...body.map(q => q[1])), high = Math.max(...body.map(q => q[1])), xs = L.form === 'ini' || L.form === 'med' ? [L.x + 1, L.x + L.w - 1] : [L.x, L.x + L.w - 1], mid = Math.round((xs[0] + xs[1]) / 2);
          const best = [];
          for (let step = 0; step < 30 && !best.length; step++) for (const dx of [0, 1, -1, 2, -2]) {
            const level = up ? high + 2 + step : low - 2 - step, spots = shape.map(q => [mid + dx + q[0], level + q[1]]);
            if (spots.every(q => clear(set, q[0], q[1], 1))) { best.push(...spots); break; }
          }
          put(L, best);
        });
        let hi = -99, lo = 99; list.forEach(L => L.cells.forEach(q => { hi = Math.max(hi, q[1]); lo = Math.min(lo, q[1]); }));
        const shiftX = right ? -laid[at].x1 : -laid[at].x0, shiftY = at ? y - 2 - hi : 0;
        list.forEach(L => {
          L.x += shiftX; L.y = shiftY; L.top += shiftY; L.cells = L.cells.map(q => [q[0] + shiftX, q[1] + shiftY]); L.dotCells = L.dotCells.map(q => [q[0] + shiftX, q[1] + shiftY]);
          L.cells.forEach(q => cells.set(q[0] + ',' + q[1], L.i)); L.dotCells.forEach(q => dots.add(q[0] + ',' + q[1]));
        });
        y = list.length ? shiftY + lo : y;
      });
      // the size without the changes by hand, so that the grid stays where it is while cells are changed
      const box = cukBox(cells);
      const base = new Set(cells.keys());
      if (!o.plain) own[2].forEach(([i, dx, dy]) => { const L = letters[i]; if (!L) return; const key = (L.x + L.w - 1 - dx) + ',' + (L.y + dy); if (cells.has(key)) cells.delete(key); else cells.set(key, i); });
      return { text, letters, cells, base, box, right, missing: [...missing], words: words.length };
    }
    function cukBox(cells) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const key of cells.keys()) { const [x, y] = key.split(',').map(Number); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return x0 === Infinity ? { x0: -4, x1: 0, y0: 0, y1: 4 } : { x0, x1, y0, y1 };
    }
    // The outlines of a set of cells 'column,row' (rows downwards): outer loops clockwise on the screen, holes the other way, so that they fill as they should
    function cukOutline(cells) {
      const next = new Map(), has = (x, y) => cells.has(x + ',' + y), add = (x0, y0, x1, y1) => { const key = x0 + ',' + y0; if (!next.has(key)) next.set(key, []); next.get(key).push([x0, y0, x1, y1]); };
      for (const key of cells.keys ? cells.keys() : cells) {
        const [x, y] = key.split(',').map(Number);
        if (!has(x, y - 1)) add(x, y, x + 1, y);
        if (!has(x + 1, y)) add(x + 1, y, x + 1, y + 1);
        if (!has(x, y + 1)) add(x + 1, y + 1, x, y + 1);
        if (!has(x - 1, y)) add(x, y + 1, x, y);
      }
      const loops = [];
      for (const list of next.values()) while (list.length) {
        const loop = []; let edge = list.pop();
        for (;;) {
          loop.push(edge);
          const from = next.get(edge[2] + ',' + edge[3]);
          if (!from || !from.length) break;
          // where two cells meet at a corner only, turn right: they stay two shapes
          const dx = edge[2] - edge[0], dy = edge[3] - edge[1]; let pick = 0;
          if (from.length > 1) { const at = from.findIndex(one => one[2] - one[0] === -dy && one[3] - one[1] === dx); if (at >= 0) pick = at; }
          edge = from.splice(pick, 1)[0];
        }
        const pts = [];
        loop.forEach((one, k) => { const was = loop[(k + loop.length - 1) % loop.length]; if ((was[2] - was[0]) !== (one[2] - one[0]) || (was[3] - was[1]) !== (one[3] - one[1])) pts.push([one[0], one[1]]); });
        loops.push(pts);
      }
      return loops;
    }

    // Where everything stands: the block of one word, its copies, and the size of a cell. local column and row of a cell -> place in the whole
    function cukScene(P, R, stage) {
      const key = JSON.stringify([P.text, P.lines, P.even, P.wide, P.tall, P.space, P.close, P.dots, P.room, P.own, P.arrange, P.gap, P.feet, P.cols, P.rows, P.flip, P.frame, R, stage]);
      return memo('cukScene', key, () => {
        const lay = cukLayout(P, stage === 1 ? { plain: true, bare: true, apart: true } : stage === 2 ? { bare: true } : null), once = P.arrange === 'once' || stage < 4;
        const room = once ? Math.round(P.room) : 0, tight = once ? lay.box : cukBox(lay.cells), b = { x0: tight.x0 - room, x1: tight.x1 + room, y0: tight.y0 - room, y1: tight.y1 + room };
        const w = b.x1 - b.x0 + 1, high = b.y1 - b.y0 + 1, gap = Math.round(P.gap), copies = [];
        let W = w, H = high;
        if (once) copies.push({ to: (i, j) => [i, j], from: (i, j) => [i, j] });
        else if (P.arrange === 'turn') {
          const S = W = H = w + high + gap, inw = P.feet === 'out', flip = (i, j) => (inw ? [w - 1 - i, high - 1 - j] : [i, j]);
          const turns = [[(i, j) => [i, j], (i, j) => [i, j]], [(i, j) => [S - 1 - j, i], (i, j) => [j, S - 1 - i]], [(i, j) => [S - 1 - i, S - 1 - j], (i, j) => [S - 1 - i, S - 1 - j]], [(i, j) => [j, S - 1 - i], (i, j) => [S - 1 - j, i]]];
          turns.forEach(([to, from]) => copies.push({ to: (i, j) => to(...flip(i, j)), from: (i, j) => flip(...from(i, j)) }));
        } else {
          const cols = Math.round(P.cols), rows = Math.round(P.rows);
          W = cols * (w + gap) - gap; H = rows * (high + gap) - gap;
          for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
            const ox = q * (w + gap), oy = r * (high + gap), over = P.flip && (r + q) % 2;
            copies.push({ odd: (r + q) % 2, to: (i, j) => (over ? [ox + w - 1 - i, oy + high - 1 - j] : [ox + i, oy + j]), from: (i, j) => (over ? [ox + w - 1 - i, oy + high - 1 - j] : [i - ox, j - oy]) });
          }
        }
        const edge = P.frame && stage >= 4 ? 2 : 0, u = cukUnit(W + 2 * edge, H + 2 * edge, R);
        const local = new Map();
        lay.cells.forEach((i, one) => { const [x, y] = one.split(',').map(Number); local.set((x - b.x0) + ',' + (b.y1 - y), i); });
        return { lay, b, w, high, W, H, u, x0: -W * u / 2, y0: -H * u / 2, copies, local, edge, once };
      });
    }
    const cukUnit = (W, H, R) => 2 * R * 0.98 / Math.max(W, H, 6);
    // The cell under a point: { x, y } of the word, or null outside the block
    function cukCellAt(p, sc) {
      const i = Math.floor((p[0] - sc.x0) / sc.u), j = Math.floor((p[1] - sc.y0) / sc.u);
      for (const one of sc.copies) { const [a, b] = one.from(i, j); if (a >= 0 && b >= 0 && a < sc.w && b < sc.high) return { x: a + sc.b.x0, y: sc.b.y1 - b, copy: one }; }
      return null;
    }
    function cukLetterAt(cell, lay) {
      const direct = lay.cells.get(cell.x + ',' + cell.y); if (direct !== undefined) return lay.letters[direct];
      let best = null, least = Infinity;
      lay.letters.forEach(L => { const x = cell.x < L.x ? L.x - cell.x : cell.x > L.x + L.w - 1 ? cell.x - L.x - L.w + 1 : 0, y = cell.y > L.top + 2 ? cell.y - L.top - 2 : cell.y < L.y - 4 ? L.y - 4 - cell.y : 0, far = x + 3 * y; if (far < least) { least = far; best = L; } });
      return best;
    }
    // Changes a cell to on or off in own; gives the new own
    function cukPaint(P, cell, on) {
      const lay = cukLayout(P), key = cell.x + ',' + cell.y;
      if (lay.cells.has(key) === on || !lay.letters.length) return null;
      const own = cukOwn(P, lay.text), L = cukLetterAt(cell, lay), abs = one => { const M = lay.letters[one[0]]; return M ? (M.x + M.w - 1 - one[1]) + ',' + (M.y + one[2]) : ''; };
      const was = own[2].findIndex(one => abs(one) === key), list = own[2].slice();
      if (was >= 0) list.splice(was, 1); else list.push([L.i, L.x + L.w - 1 - cell.x, cell.y - L.y]);
      return [own[0], own[1], list];
    }
    function cukStretch(P, letter, cells) {
      const text = cukClean(P.text), own = cukOwn(P, text), n = Math.max(0, Math.min(40, Math.round(cells))), list = own[1].filter(one => one[0] !== letter);
      if (n) list.push([letter, n]);
      return [text, list.sort((a, b) => a[0] - b[0]), own[2]];
    }
    const cukStretched = (P, letter) => { const one = cukOwn(P, cukClean(P.text))[1].find(q => q[0] === letter); return one ? one[1] : 0; };
    function cukKeep(own) { CUK.undo.push(own || []); if (CUK.undo.length > 60) CUK.undo.shift(); }
    // From a button or a key: remember what was there, then change
    function cukChange(own) { if (!own) return; cukKeep(gxParams('square-kufic').own); gxSet('square-kufic', { own }); }
    function cukUndo() { if (!CUK.undo.length) return false; gxSet('square-kufic', { own: CUK.undo.pop() }); return true; }

    const CUK_COLS = ['#1f4e8c', '#9c2f1e', '#2f6b3a', '#7a4fa0', '#b5651d', '#1d7a7a'];
    defGen({
      id: 'square-kufic', group: 'Pattern generators', name: 'Square Kufic Writer', subtitle: 'A word on a square grid, strokes and gaps one cell wide',
      lib: 'Calligraphy and scripts',
      blurb: 'A guided start, not a calligrapher: it sets the letters in plain square forms, then you change cells and stretch letters. A fluent reader should check the result before you use it. Sacred words and names call for care: where they are placed, and whether they can be stepped on, cut or thrown away.',
      params: [
        gT('text', 'Word', 'سلام', { tip: 'Type or paste an Arabic word, or Latin letters. At most 40 signs. Short vowel signs, hamza on a letter and accents are left out.' }),
        gP('Ready words', [
          { label: 'سلام (peace)', set: { text: 'سلام' } }, { label: 'نور (light)', set: { text: 'نور' } }, { label: 'حب (love)', set: { text: 'حب' } }, { label: 'علم (knowledge)', set: { text: 'علم' } },
          { label: 'جمال (beauty)', set: { text: 'جمال' } }, { label: 'قمر (moon)', set: { text: 'قمر' } }, { label: 'شمس (sun)', set: { text: 'شمس' } }, { label: 'كتاب (book)', set: { text: 'كتاب' } }
        ], { tip: 'Everyday Arabic words. Choosing one leaves the changes you made to another word out.' }),
        gS('arrange', 'How the word is placed', 'once', [['once', 'Once'], ['turn', 'Four times round a square'], ['repeat', 'Repeated in rows']], { tip: 'Shows the word once, turned four times round a square, or repeated as a pattern.' }),
        gB('dots', 'Dots', true, { tip: 'Puts the dots that tell letters apart, one cell each. Old square Kufic often leaves them out, which makes a word harder to read.' }),
        gS('click', 'What a click on the drawing does', 'cells', [['cells', 'Fills or empties a cell'], ['stretch', 'Stretches a letter (drag sideways)'], ['none', 'Nothing']], { tip: 'Fill or empty cells one by one or by dragging over them, or take a letter and pull it wider.' }),
        gR('wide', 'Stretch the word to this width (cells, 0 = off)', 0, 0, 60, 1, { tip: 'Makes the letters longer one after another until the word is this wide.' }),
        gR('tall', 'Height of tall letters (cells)', 5, 5, 15, 1, { tip: 'How high alif, lam and the other tall letters stand above the line.' }),
        gS('look', 'Colour', 'ink', [['ink', 'Ink'], ['line', 'Outline only'], ['one', 'One colour'], ['letters', 'A colour for each letter'], ['copies', 'A colour for each copy']], { tip: 'How the strokes are filled. Every shape has a closed outline. In rows, the copies take two colours in turn.' }),
        gS('lines', 'Several words', 'row', [['row', 'On one line'], ['words', 'Each on its own line']], { adv: true, tip: 'Sets the words side by side or under each other.' }),
        gB('even', 'Make the lines equally wide', true, { adv: true, on: P => P.lines === 'words', tip: 'Stretches the letters of shorter lines until every line is as wide as the widest.' }),
        gR('space', 'Space between words (cells)', 2, 1, 8, 1, { adv: true, on: P => P.lines === 'row', tip: 'The free cells between two words on the same line.' }),
        gB('close', 'Close up letters that do not join', true, { adv: true, tip: 'Lets letters stand partly under or over each other, with one free cell between them.' }),
        gR('room', 'Free cells round the word', 2, 0, 10, 1, { adv: true, on: P => P.arrange === 'once', tip: 'How far outside the word you can fill cells by hand.' }),
        gR('gap', 'Gap between copies (cells)', 1, 1, 8, 1, { adv: true, on: P => P.arrange !== 'once', tip: 'The free cells between two copies. One cell keeps the gaps as wide as the strokes.' }),
        gS('feet', 'The feet of the letters point', 'in', [['in', 'to the centre'], ['out', 'outwards']], { adv: true, on: P => P.arrange === 'turn', tip: 'Which way the letters stand when the word goes round a square.' }),
        gS('mid', 'In the centre', 'none', [['none', 'Nothing'], ['square', 'A square'], ['rings', 'Squares inside each other']], { adv: true, on: P => P.arrange === 'turn', tip: 'Fills the square that stays free in the middle when the word goes round it.' }),
        gR('cols', 'Copies side by side', 3, 1, 8, 1, { adv: true, on: P => P.arrange === 'repeat', tip: 'How often the word stands next to itself.' }),
        gR('rows', 'Copies under each other', 4, 1, 8, 1, { adv: true, on: P => P.arrange === 'repeat', tip: 'How many rows there are.' }),
        gB('flip', 'Turn every second copy upside down', false, { adv: true, on: P => P.arrange === 'repeat', tip: 'A copy that is upside down cannot be read as easily. Leave it off for words that call for respect.' }),
        gB('frame', 'Frame', false, { adv: true, tip: 'Draws a border one cell wide round the finished drawing.' }),
        gS('ground', 'Background', 'none', [['none', 'None'], ['cream', 'Cream'], ['blue', 'Dark blue'], ['green', 'Dark green'], ['clay', 'Clay']], { adv: true, tip: 'Fills the square behind the word. On a dark background, choose a light ink or an outline that shows.' }),
        gR('line', 'Outline (×)', 1, 0, 4, 0.1, { adv: true, tip: 'How thick the line round the shapes is. At 0 there is only the fill.' }),
        gD('own', [])
      ],
      steps: stagesStd(['The grid', 'Draw a grid of equal squares. Every stroke and every gap will be one square wide. Mark the line on which the letters join.'], ['The letters', 'Find the form of each letter: at the start, in the middle, at the end or alone. Arabic is set from right to left.'], ['Join and stretch', 'Join the letters along the line. Make a letter longer where the word needs to be wider.'], ['Dots and changes', 'Place the dots, with a free square round each. Then change single squares by hand.'], ['The arrangement', 'Set the word once, round a square, or in rows, and fill it in.']),
      summary: P => cukClean(P.text) || 'Square Kufic Writer',
      repeat: (P, R) => {
        if (P.arrange !== 'repeat') return null;
        const sc = cukScene(P, R, 4), gap = Math.round(P.gap), wide = (sc.w + gap) * sc.u, high = (sc.high + gap) * sc.u, two = P.flip || P.look === 'copies';   // copies that differ in turn: two steps until all is the same again
        return {
          T1: two ? [wide, high] : [wide, 0], T2: two ? [2 * wide, 0] : [0, high],
          field: need => {
            const times = (n, step) => { let m = n; while (m * step / 2 < need + step) m += 2; return m; }, cols = times(Math.round(P.cols), wide), rows = times(Math.round(P.rows), high);
            // two more columns and rows on both sides keep the turned copies in their places only when the halves stay even
            const W = cols * (sc.w + gap) - gap, H = rows * (sc.high + gap) - gap;
            return { R: sc.u * Math.max(W, H, 6) / (2 * 0.98), set: { cols, rows, line: P.line } };
          }
        };
      },
      draw(h, P, st) {
        const sc = cukScene(P, h.R, st), { lay, u, x0, y0 } = sc, c = h.c, s = h.s, at = (i, j) => [x0 + i * u, y0 + j * u];
        const trace = (loops, move) => { c.beginPath(); loops.forEach(loop => { loop.forEach((q, k) => { const p = move(q); if (k) c.lineTo(p[0] * s, p[1] * s); else c.moveTo(p[0] * s, p[1] * s); }); c.closePath(); }); };
        const fill = (loops, move, col) => { c.save(); c.globalAlpha = 1; c.fillStyle = col; trace(loops, move); c.fill(); c.restore(); };
        const line = Math.min(1.6, u * s * 0.14);
        // earlier steps: the grid and the line the letters stand on
        if (st < 4) {
          const list = []; for (let i = 0; i <= sc.w; i++) list.push([...at(i, 0), ...at(i, sc.high)]); for (let j = 0; j <= sc.high; j++) list.push([...at(0, j), ...at(sc.w, j)]);
          h.guide(0.35, []).lines(list);
          h.guide(0.95, []); c.lineWidth = 1.8;
          [...new Set(lay.letters.map(L => L.y))].forEach(y => { const a = at(0, sc.b.y1 - y + 1), b = at(sc.w, sc.b.y1 - y + 1); h.line(a[0], a[1], b[0], b[1]); });
        }
        if (st === 1) {
          lay.letters.forEach((L, k) => {
            const loops = cukOutline(new Set(L.cells.map(q => (q[0] - sc.b.x0) + ',' + (sc.b.y1 - q[1]))));
            fill(loops, q => at(q[0], q[1]), CUK_COLS[k % CUK_COLS.length]); h.ink(line); trace(loops, q => at(q[0], q[1])); c.stroke();
          });
        } else if (st === 2 || st === 3) {
          const loops = cukOutline(sc.local);
          if (st === 3) fill(loops, q => at(q[0], q[1]), state.inkColor);
          h.ink(st === 3 ? line : 1.8); trace(loops, q => at(q[0], q[1])); c.stroke();
        } else if (st >= 4) {
          const grounds = { cream: '#f3e7cb', blue: '#16325c', green: '#17442f', clay: '#c98a5e' }, e = sc.edge;
          if (P.ground !== 'none') { const a = at(-e - 1, -e - 1), b = at(sc.W + e + 1, sc.H + e + 1); h.fillPoly([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], grounds[P.ground]); }
          const groups = P.look === 'letters' ? lay.letters.map(L => { const set = new Set(); sc.local.forEach((i, key) => { if (i === L.i) set.add(key); }); return cukOutline(set); }) : null;
          sc.copies.forEach((copy, k) => {
            // corners are moved with the copy: a cell's corner is half a cell from its middle
            const move = q => { const mid = copy.to(q[0] - 0.5, q[1] - 0.5); return at(mid[0] + 0.5, mid[1] + 0.5); }, loops = cukOutline(sc.local);
            if (groups) groups.forEach((g, i) => fill(g, move, CUK_COLS[i % CUK_COLS.length]));
            else if (P.look !== 'line') fill(loops, move, P.look === 'ink' ? state.inkColor : P.look === 'one' ? (h.pal ? h.pal.primary : CUK_COLS[0]) : CUK_COLS[(copy.odd === undefined ? k : copy.odd) % CUK_COLS.length]);
            if (P.line > 0 || P.look === 'line') { h.ink(line * (P.line || 1)); trace(loops, move); c.stroke(); }
          });
          const ring = (i0, j0, i1, j1) => { const outer = [[i0, j0], [i1, j0], [i1, j1], [i0, j1]], inner = [[i0 + 1, j0 + 1], [i0 + 1, j1 - 1], [i1 - 1, j1 - 1], [i1 - 1, j0 + 1]], loops = i1 - i0 > 2 ? [outer, inner] : [outer]; if (P.look !== 'line') fill(loops, q => at(q[0], q[1]), P.look === 'one' && h.pal ? h.pal.primary : P.look === 'ink' ? state.inkColor : CUK_COLS[0]); if (P.line > 0 || P.look === 'line') { h.ink(line * (P.line || 1)); trace(loops, q => at(q[0], q[1])); c.stroke(); } };
          if (e) ring(-e, -e, sc.W + e, sc.H + e);
          if (P.arrange === 'turn' && P.mid !== 'none') {
            // the free square: between the inner edges of the four copies
            const from = Math.min(sc.high, sc.w) + 1, to = sc.W - from; let a = sc.w > sc.high ? sc.high + Math.max(1, Math.round(P.gap)) : from, b = sc.W - a, n = 0;
            if (sc.w > sc.high) while (b - a >= 1 && n < 20) { ring(a, a, b, b); if (P.mid === 'square') break; a += 2; b -= 2; n++; }
            else if (to < from) n = 0;
          }
        }
        if (!lay.letters.length) return lay.missing.length ? TX('There is no letter form here for: {1}', lay.missing.join(' ')) : TX('Type a word to begin.');
        const size = TX('{1} letters on a grid of {2} × {3} cells. A fluent reader should check the result before you use it.', lay.letters.length, sc.once ? sc.w : sc.W, sc.once ? sc.high : sc.H);
        return lay.missing.length ? size + ' ' + TX('There is no letter form here for: {1}', lay.missing.join(' ')) : size;
      },
      pointer: {
        cursor: p => { const P = gxParams('square-kufic'); return P.click !== 'none' && state.generators.stepIndex >= 3 && cukCellAt(p, cukScene(P, state.baseRadiusMM || 45, state.generators.stepIndex)) ? (P.click === 'cells' ? 'crosshair' : 'ew-resize') : ''; },
        hover(p, P) { const was = JSON.stringify(CUK.over); CUK.over = null; if (P.click !== 'none' && state.generators.stepIndex >= 3) { const cell = cukCellAt(p, cukScene(P, state.baseRadiusMM || 45, state.generators.stepIndex)); if (cell) CUK.over = { x: cell.x, y: cell.y }; } if (JSON.stringify(CUK.over) !== was) requestRedraw(); },
        down(p, P) {
          if (P.click === 'none' || state.generators.stepIndex < 3) return false;
          const sc = cukScene(P, state.baseRadiusMM || 45, state.generators.stepIndex), cell = cukCellAt(p, sc);
          if (!cell || !sc.lay.letters.length) return false;
          CUK.over = { x: cell.x, y: cell.y }; CUK.cur = null;
          if (P.click === 'cells') { CUK.drag = { on: !sc.lay.cells.has(cell.x + ',' + cell.y), was: P.own }; this.set(cukPaint(P, cell, CUK.drag.on)); return true; }
          const L = cukLetterAt(cell, sc.lay); if (!L || L.wide === '') return true;
          CUK.drag = { letter: L.i, from: p, cells: cukStretched(P, L.i), u: sc.u, was: P.own, copy: cell.copy, sign: L.rtl ? -1 : 1 };
          return true;
        },
        // while dragging only the drawing follows; the settings beside it are brought up to date at the end
        set(own) { if (own) { state.generators.ext['square-kufic'].own = own; CUK.drag.changed = true; } },
        move(p, P) {
          const D = CUK.drag; if (!D) return;
          if (D.letter === undefined) { const cell = cukCellAt(p, cukScene(P, state.baseRadiusMM || 45, state.generators.stepIndex)); if (cell) { CUK.over = { x: cell.x, y: cell.y }; this.set(cukPaint(P, cell, D.on)); } return; }
          // along the word, whichever way this copy is turned
          const a = D.copy.to(0, 0), b = D.copy.to(1, 0), way = [b[0] - a[0], b[1] - a[1]], far = ((p[0] - D.from[0]) * way[0] + (p[1] - D.from[1]) * way[1]) / D.u * D.sign;
          this.set(cukStretch(P, D.letter, D.cells + far));
        },
        up() { const D = CUK.drag; CUK.drag = null; if (D && D.changed) { cukKeep(D.was); gxSet('square-kufic', { own: gxParams('square-kufic').own }); } },
        overlay(h, P) {
          if (P.click === 'none' || state.generators.stepIndex < 3) return;
          const sc = cukScene(P, h.R, state.generators.stepIndex), c = h.c, s = h.s;
          const corner = (x, y) => { const mid = sc.copies[0].to(x - sc.b.x0 - 0.5, sc.b.y1 - y - 0.5); return [sc.x0 + (mid[0] + 0.5) * sc.u, sc.y0 + (mid[1] + 0.5) * sc.u]; };
          const box = (x, y, w, high) => [corner(x, y), corner(x + w, y), corner(x + w, y - high), corner(x, y - high)];
          const list = []; for (let i = 0; i <= sc.w; i++) list.push([...corner(sc.b.x0 + i, sc.b.y1), ...corner(sc.b.x0 + i, sc.b.y1 - sc.high)]); for (let j = 0; j <= sc.high; j++) list.push([...corner(sc.b.x0, sc.b.y1 - j), ...corner(sc.b.x0 + sc.w, sc.b.y1 - j)]);
          if (sc.u * s > 5) h.guide(0.4, []).lines(list);
          const mark = CUK.cur || CUK.over; if (!mark) return;
          if (P.click === 'cells' || CUK.cur) { c.setLineDash([]); c.globalAlpha = 1; c.strokeStyle = '#c2571a'; c.lineWidth = 2.5; h.poly(box(mark.x, mark.y, 1, 1), true); return; }
          const L = CUK.drag && CUK.drag.letter !== undefined ? sc.lay.letters[CUK.drag.letter] : cukLetterAt(mark, sc.lay); if (!L) return;
          const ys = L.cells.map(q => q[1]), hi = Math.max(...ys), lo = Math.min(...ys);
          c.setLineDash([]); c.globalAlpha = 1; c.strokeStyle = L.wide === '' ? '#8a7f70' : '#c2571a'; c.lineWidth = 2; h.poly(box(L.x, hi, L.w, hi - lo + 1), true);
        }
      }
    });

    /* =========================== YANTRA DESIGNER =========================== */
    const CUY_COLS = {
      none: null,
      earth: ['#b23a2a', '#e8b84b', '#f4e3b5', '#3f6b4c', '#7a2a20'],
      lotus: ['#c65f78', '#f2c9c4', '#fbf0dc', '#5d8a72', '#8c3b57'],
      lapis: ['#1f4e8c', '#d9ad44', '#f5ecda', '#2e7a8c', '#14305c'],
      sand: ['#a9713f', '#dcbf8f', '#f6ecd6', '#8b8f6a', '#5f4027']
    };
    // Side of a petal from its foot (t = 0) to its tip (t = 1): [angle in halves of its width, share of its length]. The angle never passes its share, so neighbours meet and never cross
    const CUY_PETAL = { ogee: [[1, 1, 0.3, 0], [0, 0.5, 0.72, 1]], round: [[1, 1, 0.92, 0], [0, 0.75, 1, 1]], lens: [[1, 0.8, 0.45, 0], [0, 0.35, 0.7, 1]] };
    const cuyBez = (k, t) => { const v = 1 - t; return v * v * v * k[0] + 3 * v * v * t * k[1] + 3 * v * t * t * k[2] + t * t * t * k[3]; };
    // The places t on a side: the one where the petal is half as wide is always among them, since the leaves behind start there
    function cuySide(form) {
      const K = CUY_PETAL[form]; let lo = 0, hi = 1;
      for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (cuyBez(K[0], mid) > 0.5) lo = mid; else hi = mid; }
      const out = [], half = (lo + hi) / 2; for (let i = 0; i <= 12; i++) out.push(half * i / 12); for (let i = 1; i <= 12; i++) out.push(half + (1 - half) * i / 12);
      return { list: out.map(t => [cuyBez(K[0], t), cuyBez(K[1], t)]), half: 12 };
    }
    const cuyPol = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
    // Lotus ring between two circles: { front, back }, closed outlines. The foot runs along the inner circle
    function cuyLotus(n, r0, r1, form, turn, behind) {
      const w = Math.PI / n, S = cuySide(form), deep = r1 - r0, front = [], back = [], P = (centre, side, k) => cuyPol(r0 + deep * S.list[k][1], centre + side * w * S.list[k][0]);
      for (let i = 0; i < n; i++) {
        const mid = turn + 2 * w * i, pts = [];
        for (let k = 0; k < S.list.length; k++) pts.push(P(mid, -1, k));
        for (let k = S.list.length - 2; k >= 0; k--) pts.push(P(mid, 1, k));
        for (let k = 1; k < 8; k++) pts.push(cuyPol(r0, mid + w - 2 * w * k / 8));
        front.push(pts);
        if (behind) {
          const far = mid + w, leaf = [];   // between this petal and the next
          for (let k = 0; k <= S.half; k++) leaf.push(P(mid, 1, k));
          for (let k = S.half + 1; k < S.list.length; k++) leaf.push(P(far, -1, k));
          for (let k = S.list.length - 2; k > S.half; k--) leaf.push(P(far, 1, k));
          for (let k = S.half; k > 0; k--) leaf.push(P(mid + 2 * w, -1, k));
          back.push(leaf);
        }
      }
      return { front, back };
    }
    // The square with its four gates, t inside its outer line. a half the side, g half the width of the neck, k of the head; d1, d2 their depths
    function cuyGate(E, t) {
      const a = E.a - t; if (!E.d2) return [[-a, -a], [a, -a], [a, a], [-a, a]];
      const g = E.g - t, k = E.k - t, y1 = E.a + E.d1 + t, y2 = E.a + E.d1 + E.d2 - t, out = [];
      for (let q = 0; q < 4; q++) {
        const ca = [1, 0, -1, 0][q], sa = [0, 1, 0, -1][q], turn = (x, y) => [x * ca - y * sa, x * sa + y * ca];
        out.push(turn(-a, -a), turn(-g, -a), turn(-g, -y1), turn(-k, -y1), turn(-k, -y2), turn(k, -y2), turn(k, -y1), turn(g, -y1), turn(g, -a));
      }
      return out;
    }
    function cuyShape(P, R) {
      // from the outside to the inside
      const lines = Math.round(P.walls), deep = P.gates ? R * P.gate / 100 : 0, E = { a: R - deep, d1: deep * 0.45, d2: deep * 0.55 };
      const step = lines > 1 ? Math.min(R * P.wallgap / 100, deep ? deep * 0.55 * 0.42 / (lines - 1) : R) : 0;
      E.k = E.a * P.gatew / 100; E.g = Math.max(E.k * 0.55, step * (lines - 1) * 1.5 + 0.2);
      const q = E.a - step * Math.max(0, lines - 1), walls = Array.from({ length: lines }, (_, i) => cuyGate(E, i * step));
      let r = (lines ? q : R) * 0.965;
      const circles = [], gap = R * P.ringgap / 100;
      for (let i = 0; i < Math.round(P.rings); i++) { circles.push(r); if (i < P.rings - 1) r -= gap; }
      if (!P.rings) circles.push(r);
      const bands = [Math.round(P.petals2), Math.round(P.petals1)].filter(n => n > 0), want = R * P.petal / 100, each = bands.length ? Math.min(want, r * 0.72 / bands.length) : 0, lotus = [];
      bands.forEach((n, i) => { const r1 = r, r0 = r - each; lotus.push({ n, r0, r1, turn: P.turnp && i % 2 === (bands.length > 1 ? 1 : 0) ? Math.PI / n : 0 }); circles.push(r0); r = r0; });
      // triangles: each stands in a circle; the next pair in the same circle made smaller, or in the largest circle that fits inside the pair before
      const tris = [], base = P.base / 100, most = Math.max(Math.round(P.up), Math.round(P.down)); let ring = r * P.core / 100, turn = 0;
      const rings = [];
      for (let i = 0; i < most; i++) {
        rings.push(ring);
        const half = Math.sqrt(1 - base * base) * ring, make = dir => [[0, -dir * ring], [half, dir * base * ring], [-half, dir * base * ring]].map(p => { const ca = Math.cos(turn), sa = Math.sin(turn); return [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]; });
        if (i < P.down) tris.push({ pts: make(-1), dir: -1, i });
        if (i < P.up) tris.push({ pts: make(1), dir: 1, i });
        const edge = ring * half / Math.hypot(half, ring * (1 + base));   // from the centre to the sloping sides
        ring = P.nest === 'touch' ? Math.min(edge, base * ring) : ring * P.step / 100;
        turn += P.twist * DEG;
      }
      return { E, walls, circles, lotus, tris, rings, core: r, last: ring };
    }
    defGen({
      id: 'yantra-designer', group: 'Pattern generators', name: 'Yantra Designer', subtitle: 'Triangles, lotus rings, circles and a square with four gates',
      lib: 'Circles, seeds and yantras',
      blurb: 'Yantras are diagrams used in worship and meditation in Hindu, Buddhist and Jain traditions. This tool draws with their parts: it does not reproduce a particular yantra, and a drawing made here is a design, not a consecrated object. The Sri Yantra has a plate of its own.',
      params: [
        gP('Ready beginnings', [
          { label: 'Two triangles, eight petals', set: { up: 1, down: 1, nest: 'step', step: 60, petals1: 8, petals2: 0, petal: 20, rings: 2, core: 100, base: 50, heart: 'none', gates: true, walls: 3 } },
          { label: 'Triangle within triangle', set: { up: 0, down: 5, nest: 'step', step: 78, petals1: 8, petals2: 0, petal: 20, rings: 2, core: 100, base: 50, heart: 'none', gates: true, walls: 3 } },
          { label: 'Stars that touch', set: { up: 3, down: 3, nest: 'touch', petals1: 6, petals2: 12, petal: 16, rings: 3, core: 100, base: 50, heart: 'none', gates: true, walls: 3 } },
          { label: 'Five-pointed star', set: { up: 0, down: 0, petals1: 5, petals2: 10, petal: 16, rings: 2, core: 100, base: 50, heart: 'penta', gates: true, walls: 2 } },
          { label: 'Two squares, sixteen petals', set: { up: 0, down: 0, petals1: 8, petals2: 16, petal: 16, rings: 3, core: 100, heart: 'squares', gates: true, walls: 3 } },
          { label: 'Lotus only', set: { up: 0, down: 0, petals1: 12, petals2: 24, petal: 32, rings: 1, core: 100, heart: 'none', gates: false, walls: 1 } }
        ], { tip: 'Whole designs to begin from. They are our own arrangements and have no traditional name.' }),
        gR('up', 'Triangles pointing up', 2, 0, 6, 1, { tip: 'How many triangles point upwards, one inside the other.' }),
        gR('down', 'Triangles pointing down', 2, 0, 6, 1, { tip: 'How many triangles point downwards, one inside the other.' }),
        gR('petals1', 'Petals of the inner lotus', 8, 0, 36, 1, { tip: 'The number of petals in the ring next to the triangles. 0 leaves it out.' }),
        gR('petals2', 'Petals of the outer lotus', 12, 0, 48, 1, { tip: 'The number of petals in the ring outside it. 0 leaves it out.' }),
        gB('gates', 'Square with four gates', true, { tip: 'Opens the square enclosure with a T-shaped gate in the middle of each side.' }),
        gR('dot', 'Dot in the centre (mm)', 1.4, 0, 6, 0.1, { tip: 'The size of the point in the centre, called bindu. 0 leaves it out.' }),
        gS('cols', 'Colours', 'earth', [['none', 'Lines only'], ['earth', 'Red and yellow'], ['lotus', 'Pink and cream'], ['lapis', 'Blue and gold'], ['sand', 'Sand and brown'], ['page', 'The colours chosen for the page']], { tip: 'Fills the parts with a set of colours, or leaves the lines only. Our own sets, not a tradition’s.' }),
        gS('nest', 'Each next pair of triangles', 'step', [['step', 'Smaller by the step below'], ['touch', 'As large as fits inside the pair before']], { adv: true, on: P => Math.max(P.up, P.down) > 1, tip: 'How the size of the inner triangles is found. The second way makes the points touch the sides around them.' }),
        gR('step', 'Size of each next pair (%)', 66, 20, 95, 1, { adv: true, on: P => P.nest === 'step' && Math.max(P.up, P.down) > 1, tip: 'How large each next pair of triangles is, compared with the pair around it.' }),
        gR('base', 'Height of the triangle’s base (%)', 50, 10, 85, 1, { adv: true, on: P => P.up + P.down > 0, tip: 'How far the level side lies from the centre. At 50 all three sides are equal, lower makes the triangle flatter.' }),
        gR('twist', 'Turn of each next pair (°)', 0, 0, 90, 1, { adv: true, on: P => Math.max(P.up, P.down) > 1, tip: 'Turns every pair of triangles by this angle from the pair around it.' }),
        gR('core', 'Size of the triangles in their circle (%)', 100, 40, 100, 1, { adv: true, tip: 'At 100 the points of the largest triangles stand on the circle.' }),
        gS('heart', 'Shape in the middle', 'none', [['none', 'None'], ['circle', 'Circle'], ['penta', 'Five-pointed star'], ['squares', 'Two squares'], ['six', 'Six-pointed star']], { adv: true, tip: 'One more shape inside the triangles. Without triangles it fills the whole middle.' }),
        gS('form', 'Form of the petals', 'ogee', [['ogee', 'Pointed, with a swing'], ['round', 'Round'], ['lens', 'Narrow leaf']], { adv: true, on: P => P.petals1 + P.petals2 > 0, tip: 'The outline of one petal.' }),
        gR('petal', 'Length of the petals (%)', 16, 5, 40, 1, { adv: true, on: P => P.petals1 + P.petals2 > 0, tip: 'How wide each lotus ring is, compared with half the drawing. Long petals leave less room for the triangles.' }),
        gB('behind', 'Petals behind the petals', true, { adv: true, on: P => P.petals1 + P.petals2 > 0, tip: 'Shows the tips of a second row of petals between those in front.' }),
        gB('turnp', 'Turn the inner lotus by half a petal', false, { adv: true, on: P => P.petals1 + P.petals2 > 0, tip: 'Puts the gap between two petals at the top instead of a petal.' }),
        gR('rings', 'Circles round the lotus', 3, 0, 6, 1, { adv: true, tip: 'How many circles stand between the lotus and the square.' }),
        gR('ringgap', 'Gap between the circles (%)', 2, 0.5, 6, 0.1, { adv: true, on: P => P.rings > 1, tip: 'The distance between those circles, compared with half the drawing.' }),
        gR('walls', 'Lines of the square', 3, 0, 5, 1, { adv: true, tip: 'How many lines the enclosure has. Three is common. 0 leaves the square out.' }),
        gR('wallgap', 'Gap between these lines (%)', 1.8, 0.5, 5, 0.1, { adv: true, on: P => P.walls > 1, tip: 'The distance between the lines of the square. With gates it is kept small enough for the gates to stay open.' }),
        gR('gate', 'Depth of the gates (%)', 14, 6, 25, 1, { adv: true, on: P => P.gates && P.walls > 0, tip: 'How far the gates stand out from the square.' }),
        gR('gatew', 'Width of the gates (%)', 32, 15, 70, 1, { adv: true, on: P => P.gates && P.walls > 0, tip: 'How wide the head of a gate is, compared with the side of the square.' }),
        gS('manner', 'Lines', 'single', [['single', 'Single'], ['double', 'Double'], ['heavy', 'Heavy outside, fine inside']], { adv: true, tip: 'Draws every line once, draws the triangles with a second line inside, or makes the outer lines heavier.' })
      ],
      steps: stagesStd(['Centre and square', 'Mark the centre, the upright and the level line, and the square that will hold the drawing.'], ['Circles', 'Draw the circles from the centre: those round the lotus, the feet of the petals, and the circle for the triangles.'], ['Triangles', 'Place the triangles with their points on the circle, one pair inside the other.'], ['Lotus', 'Divide the rings into equal parts and draw a petal in each.'], ['Square and gates', 'Close the drawing with the square and its four gates, place the dot, and colour it.']),
      summary: P => TX('{1} up, {2} down, petals {3} and {4}', P.up, P.down, P.petals1, P.petals2),
      draw(h, P, st) {
        const D = cuyShape(P, h.R), pal = P.cols === 'page' ? (h.pal ? [h.pal.primary, h.pal.secondary, h.pal.accent, h.pal.secondary, h.pal.primary] : null) : CUY_COLS[P.cols], done = st >= 4, R = h.R, heavy = P.manner === 'heavy';
        if (!done) {
          h.guide(0.5, [6, 4]).lines([[-R, 0, R, 0], [0, -R, 0, R]]); h.guide(0.6, [6, 4]).poly(P.walls ? cuyGate({ a: D.E.a, d2: 0 }, 0) : [[-R, -R], [R, -R], [R, R], [-R, R]], true);
          if (st >= 1) { D.circles.forEach(r => h.guide(st === 1 ? 0.9 : 0.5, []).circle(0, 0, r)); D.rings.forEach(r => h.guide(0.5, [3, 3]).circle(0, 0, r)); }
          if (st === 3) D.lotus.forEach(L => { const list = []; for (let i = 0; i < L.n; i++) { const a = L.turn + Math.PI / L.n * (2 * i + 1); list.push([...cuyPol(L.r0, a), ...cuyPol(L.r1, a)]); } h.guide(0.6, [2, 3]).lines(list); });
        }
        const ink = w => h.ink(heavy ? w : 1.4);
        if (done && P.walls) { if (pal) { h.fillPoly(D.walls[0], pal[3]); h.fillPoly(D.walls[D.walls.length - 1], pal[2]); } D.walls.forEach((pts, i) => ink(i ? 1.4 : 2.6).poly(pts, true)); }
        if (done) { if (pal) { h.fillCircle(0, 0, D.circles[0], pal[1]); } D.circles.slice(0, Math.max(1, Math.round(P.rings))).forEach((r, i) => ink(i ? 1.3 : 2.2).circle(0, 0, r)); }
        if (st >= 3) D.lotus.forEach((L, i) => {
          const f = cuyLotus(L.n, L.r0, L.r1, P.form, L.turn, P.behind);
          if (done && pal) { h.fillCircle(0, 0, L.r1, pal[i % 2 ? 2 : 1]); f.back.forEach(pts => h.fillPoly(pts, pal[4])); f.front.forEach(pts => h.fillPoly(pts, pal[i % 2 ? 1 : 0])); }
          ink(1.2); if (f.back.length) h.polys(f.back, true); h.polys(f.front, true); ink(1.3).circle(0, 0, L.r0);
        });
        if (done && pal) h.fillCircle(0, 0, D.core, pal[2]);
        if (done) ink(1.4).circle(0, 0, D.core);
        if (st >= 2) {
          if (done && pal) D.tris.forEach(t => h.fillPoly(t.pts, pal[(t.i * 2 + (t.dir > 0 ? 1 : 0)) % 2 ? 1 : t.i % 2 ? 2 : 0]));
          D.tris.forEach(t => ink(1.5).poly(t.pts, true));
          if (P.manner === 'double') D.tris.forEach(t => { const k = Math.max(0.2, 1 - 0.05 * R / Math.max(1, Math.hypot(t.pts[0][0], t.pts[0][1]) * (P.base / 100))), m = [(t.pts[0][0] + t.pts[1][0] + t.pts[2][0]) / 3, (t.pts[0][1] + t.pts[1][1] + t.pts[2][1]) / 3]; ink(0.9).poly(t.pts.map(p => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]), true); });
          const r = D.tris.length ? D.last : D.core * P.core / 100, reg = (n, turn, skip) => Array.from({ length: n }, (_, i) => cuyPol(r, turn + TAU * i * (skip || 1) / n)), hearts = P.heart === 'penta' ? [cuyStar(r)] : P.heart === 'squares' ? [reg(4, 0), reg(4, Math.PI / 4)] : P.heart === 'six' ? [reg(3, 0), reg(3, Math.PI)] : [];
          if (P.heart === 'circle') { if (done && pal) h.fillCircle(0, 0, r, pal[1]); ink(1.4).circle(0, 0, r); }
          if (done && pal) hearts.forEach((pts, i) => h.fillPoly(pts, pal[i ? 1 : 0]));
          hearts.forEach(pts => ink(1.5).poly(pts, true));
        }
        if (done && P.dot > 0) h.dots([[0, 0]], Math.min(P.dot, D.core), pal ? pal[4] : state.inkColor);
        else if (!done) h.dots([[0, 0]], 0.5);
        return '';
      }
    });
    // A five-pointed star as one outline of ten corners
    function cuyStar(r) { const small = r * Math.cos(TAU / 5) / Math.cos(TAU / 10); return Array.from({ length: 10 }, (_, i) => cuyPol(i % 2 ? small : r, TAU * i / 10)); }
