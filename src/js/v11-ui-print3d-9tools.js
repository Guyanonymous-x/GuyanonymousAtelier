    /**
     * ============================================================================
     * V11 3D PRINT, LETTERS, SIGNS AND TOOLS: display letters, name signs, name plates, clock, cipher wheel, spinners, rulers, protractors, compass strips, yarn gauge,
     * bookmarks, tags, reading strips, cutters
     *
     * Everything is made of the helpers of -9pieces.js (lp3Own, lp3Slab, lp3Lay, lp3Set) and of p3bBuild. Names that start with lt3 belong to this file.
     *
     *   lt3Mark(V, no)            what a letter does to a flat top: sunk, level in colour no, or raised in colour no (for p3bBuild)
     *   lt3Num(text, h, V, o)     a number or a word as loops, its middle at o.x, o.y, turned by o.turn degrees; small numbers get strokes with large holes
     *   lt3Pivot(V)               the measures of a post with a cap on it, for parts that turn
     * ============================================================================
     */
    const lt3Turn = (loops, deg, x, y) => { const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); return loops.map(ring => ring.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c])); };
    function lt3Num(text, h, V, o) {
      const { x = 0, y = 0, turn = 0, most = 0 } = o || {}, label = String(text); let loops = [];
      if (h < 7 && /^[0-9.,]+$/.test(label)) {      // the fonts have holes too small for a nozzle at this size
        const line = Math.max(0.45, Math.min(0.8, 0.15 * h)), gap = 0.5, draw = high => {
          const by = high - line, ways = []; let at = 0; Array.from(label).forEach(sign => { if (sign === '.' || sign === ',') { at -= gap - line * 0.3; ways.push(sign === '.' ? [[at, 0.12 * line]] : [[at + 0.1 * line, 0.2 * line], [at - 0.25 * line, -0.9 * line]]); at += line + gap; return; } const own = P5_DIGITS[sign], wide = Math.max(...own.flat().map(p => p[0])); own.forEach(way => ways.push(way.map(p => [at + p[0] * by, p[1] * by]))); at += wide * by + line + gap; });
          const rings = ways.flatMap(way => (way.length > 1 ? p3bStroke(way, line, V.tol) : [p3dCircle(way[0][0], way[0][1], 0.62 * line, V.tol)])), got = mkRegion([rings], n => n > 0, Math.min(0.004, V.tol / 4)).flatMap(one => [one.pts, ...one.holes.filter(hole => Math.abs(mkArea(hole)) > 0.01)]), xs = got.flat().map(p => p[0]); return { loops: got.map(ring => ring.map(p => [p[0] - (Math.min(...xs) + Math.max(...xs)) / 2, p[1] - by / 2])), w: Math.max(...xs) - Math.min(...xs) };
        };
        let got = draw(h); if (most && got.w > most) got = draw(h * most / got.w); loops = got.loops;
      } else loops = lp3Word(label, 0, 0, most || 500, h, V);
      return lt3Turn(loops, turn, x, y);
    }
    // on: only where the top is still the plain one
    const lt3Mark = (V, no, high) => was => { if (V.lp_mark === 'none' || was.length !== 1 || (high !== undefined && was[0][1] !== high)) return was; const top = was[0][1], d = V.lp_mark === 'raised' ? V.lp_deep : Math.min(V.lp_deep, top - V.thin); return d <= 0.05 ? was : V.lp_mark === 'raised' ? [...was, [top, top + d, no]] : V.lp_mark === 'two' ? [[0, top - d, was[0][2]], [top - d, top, no]] : [[0, top - d, was[0][2]]]; };
    const lt3Bar = (x0, y0, x1, y1, w) => { const len = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / len * w / 2, (y1 - y0) / len * w / 2]; return [[x0 + u[1], y0 - u[0]], [x1 + u[1], y1 - u[0]], [x1 - u[1], y1 + u[0]], [x0 - u[1], y0 + u[0]]]; };
    const lt3Ray = (r0, r1, deg, w) => lt3Bar(r0 * Math.cos(deg * DEG), r0 * Math.sin(deg * DEG), r1 * Math.cos(deg * DEG), r1 * Math.sin(deg * DEG), w);
    const lt3Grow = (rings, d, tol) => lp3Union(rings, tol).map(one => makeOffset(one[0], -d, { round: true, tol })[0]).filter(Boolean);
    // Sizes that a letter needs: the largest closed outline only
    const lt3Outer = rings => rings.map(one => one[0]);

    // Words on one line, or on two when they are too long for one
    function lt3Lines(text, x, y, w, h, V) {
      const one = lp3Word(text, x, y, w, h, V), words = text.split(' '); if ((one.length && mkBox(one).h > 0.8 * h * 0.9) || words.length < 2) return one;
      let best = 1; for (let i = 1; i < words.length; i++) if (Math.abs(words.slice(0, i).join(' ').length - text.length / 2) < Math.abs(words.slice(0, best).join(' ').length - text.length / 2)) best = i; const up = lp3Word(words.slice(0, best).join(' '), x, y + 0.75 * h, w, h, V), low = lp3Word(words.slice(best).join(' '), x, y - 0.75 * h, w, h, V); return up.length && low.length ? [...up, ...low] : one;
    }

    /* ---------------- a post with a cap ---------------- */
    const lt3Fit = { k: 'lt_fit', label: 'Play of the cap on its post (mm)', t: 'range', def: 0.1, min: 0, max: 0.4, step: 0.05, adv: true, tip: 'The cap should need a push. If it falls off, take less or a drop of glue. If it does not go on, take more.' };
    const lt3Pivot = (V, list) => { const r = 3, collar = (V.lp_mark === 'raised' ? V.lp_deep : 0) + 0.8, hold = 2.4, stack = list.reduce((sum, one) => sum + one, 0); return { r, foot: r + 2.4, collar, hold, stack, free: 0.5, post: collar + stack + 0.5 + hold, hole: r + V.lp_play }; };
    // The post on a disc of this height, for p3bBuild
    const lt3Post = (pin, high, tol) => [{ rings: [p3dCircle(0, 0, pin.foot, tol)], fill: p3bFill([0, high + pin.collar, 0]) }, { rings: [p3dCircle(0, 0, pin.r, tol)], fill: p3bFill([0, high + pin.post - 0.5, 0]) }, { rings: [p3dCircle(0, 0, pin.r - 0.4, tol)], fill: p3bFill([0, high + pin.post, 0]) }];
    const lt3Cap = (pin, V, col) => lp3Built(p3bBuild([{ rings: [p3dCircle(0, 0, pin.r + 3.2, V.tol)], fill: p3bFill([0, pin.hold + 1.4, 0]) }, { rings: [p3dCircle(0, 0, pin.r + V.lt_fit, V.tol)], fill: p3bFill([0, 1.4, 0]) }], [['Push-on cap', col]], V.tol), 'Push-on cap');
    const LT3_CAPNOTE = 'Put the parts on the post of the disc and push the cap on, its hole down.';

    /* ======================== letters ======================== */
    // A thick line with square ends and sharp corners
    function lt3Square(line, w) {
      const h = w / 2, rings = [], shut = line.length > 3 && Math.hypot(line[0][0] - line[line.length - 1][0], line[0][1] - line[line.length - 1][1]) < 1e-3; if (line.length === 2 && Math.hypot(line[1][0] - line[0][0], line[1][1] - line[0][1]) < 0.3) { const [x, y] = line[0]; return [p3bRect(x - h, y - h, w, w)]; }
      line.slice(1).forEach((q, i) => {
        const p = line[i], len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < 1e-3) return; const u = [(q[0] - p[0]) / len, (q[1] - p[1]) / len], a = i || shut ? 0 : h, b = i === line.length - 2 && !shut ? h : 0; rings.push(lt3Bar(p[0] - u[0] * a, p[1] - u[1] * a, q[0] + u[0] * b, q[1] + u[1] * b, w));
        const next = line[i + 2] || (shut ? line[1] : null); if (!next) return; const far = Math.hypot(next[0] - q[0], next[1] - q[1]); if (far < 1e-3) return; const v = [(next[0] - q[0]) / far, (next[1] - q[1]) / far], turn = u[0] * v[1] - u[1] * v[0], dot = u[0] * v[0] + u[1] * v[1]; if (Math.abs(turn) < 1e-3 && dot > 0) return;
        const s = turn > 0 ? 1 : -1, one = [q[0] + s * u[1] * h, q[1] - s * u[0] * h], two = [q[0] + s * v[1] * h, q[1] - s * v[0] * h], long = Math.sqrt(2 / Math.max(1e-6, 1 + dot)), ring = [q, one]; if (long < 2.6) { const m = [one[0] + two[0] - 2 * q[0], one[1] + two[1] - 2 * q[1]], size = Math.hypot(...m) || 1; ring.push([q[0] + m[0] / size * h * long, q[1] + m[1] / size * h * long]); } ring.push(two); rings.push(mkArea(ring) > 0 ? ring : ring.reverse());
      });
      return rings;
    }
    const LT3_LETTER = '#1b2a41';
    // The letters of a page of display letters, each as [{ pts, w }], y up. The page draws each letter as dark lines and then as thinner white ones
    function lt3Letters(P, make) {
      const own = Object.assign({}, P, { make, fill: 'none', versions: 'line', tall: '100' }), tpl = TEMPLATES.find(one => one.id === 'display-letters'), pages = make === 'sign' ? 1 : Math.min(12, pageCount(tpl, own)), out = [];
      for (let page = 0; page < pages; page++) { let now = null, dark = false; lp3Page('display-letters', own, page).lines.forEach(one => { const is = one.col === LT3_LETTER && one.w > 2.2; if (!is) { if (one.col === '#ffffff') dark = false; return; } if (!dark) { now = []; out.push(now); dark = true; } now.push({ w: one.w - 1, pts: (one.closed ? [...one.pts, one.pts[0]] : one.pts).map(([x, y]) => (P.turn === 'side' ? [-y, -x] : [x, -y])) }); }); }
      return out.filter(one => one.length);
    }
    const lt3Shape = (letter, scale, square, tol) => letter.flatMap(({ pts, w }) => { const line = pts.map(p => [p[0] * scale, p[1] * scale]), wide = w * scale; return square ? lt3Square(line, wide) : p3bStroke(line.length === 2 && Math.hypot(line[1][0] - line[0][0], line[1][1] - line[0][1]) < 0.3 ? [line[0]] : line, wide, tol); });
    // Two feet with a leaning slot, to stand a plate up. They print lying on their side
    function lt3Feet(V, thick, wide) {
      const lean = 12 * DEG, u = [-Math.sin(lean), Math.cos(lean)], n = [Math.cos(lean), Math.sin(lean)], w = thick + 2 * V.lp_play, at = [2, 4], far = 30, out = [[-19, 0], [17, 0], [17, 5], [9, 14], [-8, 14], [-19, 5]], slot = [[at[0] - n[0] * w / 2, at[1] - n[1] * w / 2], [at[0] + n[0] * w / 2, at[1] + n[1] * w / 2], [at[0] + n[0] * w / 2 + u[0] * far, at[1] + n[1] * w / 2 + u[1] * far], [at[0] - n[0] * w / 2 + u[0] * far, at[1] - n[1] * w / 2 + u[1] * far]];
      const ring = mkRegion([[out], [slot]], (one, two) => one > 0 && two <= 0, 0.002)[0].pts; return lp3Many(lp3Slab([ring], { high: wide, edge: 'bevel', tol: V.tol, name: 'Foot', col: '#5b7f9b' }), 2);
    }
    const LT3_FEETNOTE = 'Push the plate into the slots of the two feet. It leans back a little.', lt3Hang = (def, more) => Object.assign({ k: 'lt_hang', label: 'Hang it or stand it', t: 'sel', def, opts: [['holes', 'Two holes for a string or nails'], ['feet', 'Two feet to stand it on'], ['none', 'Nothing']], tip: 'With feet it stands on a desk or a shelf. The feet are printed with it.' }, more);
    const lt3HoleSet = more => Object.assign({ k: 'lt_hole', label: 'Width of the hole (mm)', t: 'range', def: 4, min: 1.5, max: 10, step: 0.5, tip: 'For a string, a ribbon, a nail or a ring.' }, more);
    /**
     * A plate with letters: W x D, letters [{ loops }] in colour 1. hang as the setting. foot: the strip below that the feet take
     */
    function lt3Plate(W, D, rings, V, o) {
      const high = Math.max(V.lp_high, V.thin), shapes = [{ rings: [o.ring || p3bRect(0, 0, W, D, Math.min(4, D / 6), V.tol)], fill: p3bFill([0, high, 0]) }, { rings, fill: lt3Mark(V, 1) }]; if (o.holes && o.holes.length) shapes.push({ rings: o.holes, fill: () => [] });
      return lp3Built(p3bBuild(shapes, V.lp_mark === 'sunk' ? [['Plate', o.col]] : [['Plate', o.col], ['Letters', o.ink]], V.tol), o.name || 'Plate');
    }

    lp3Own('display-letters', {
      size: 'Height of a capital, or width of the sign (mm)', span: [15, 214], kinds: P => { const list = [['letters', 'Loose letters'], ['sign', 'Sign with raised letters']]; return P.make === 'sign' ? list.reverse() : list; },
      wide(P, V) { const kind = (V && V.kind) || (P.make === 'sign' ? 'sign' : 'letters'); return kind === 'sign' ? 180 : Math.min(+P.tall || 80, 200); },
      settings: P => [lp3Set('high', 4, 1.2, 20), Object.assign(lp3Set('edge'), { on: V => V.kind !== 'sign' }), Object.assign(lp3Set('mark', 'raised'), { opts: [['raised', 'Raised'], ['sunk', 'Sunk into the top'], ['two', 'Level with the top, in a second colour']], on: V => V.kind === 'sign' }), Object.assign(lp3Set('deep', 1.2, 0.2, 5), { adv: false, on: V => V.kind === 'sign' }), lt3Hang('holes', { on: V => V.kind === 'sign' }), lt3HoleSet({ on: V => V.kind === 'sign' && V.lt_hang === 'holes' }), Object.assign(lp3Set('play', 0.2), { label: 'Play of the plate in its feet (mm)', on: V => V.kind === 'sign' && V.lt_hang === 'feet' }), Object.assign(lp3Set('bed'), { on: V => V.kind !== 'sign' })],
      make(P, V, width, notes) {
        const square = P.style === 'block', sign = V.kind === 'sign', list = lt3Letters(P, sign ? 'sign' : 'cut'), col = { blue: '#5b93c7', garden: '#7fb069', sunset: '#f0914f', berry: '#cf6a95', earth: '#c0895a', bright: '#f4b41f', ink: '#c3c9d1' }[P.palette] || '#5b93c7', ink = { blue: '#1f4e80', garden: '#3d6b45', sunset: '#b8443a', berry: '#7b2f5b', earth: '#6e4630', bright: '#2f7fc1' }[P.palette] || '#333a45'; if (!list.length) return { none: 'Type a word on the sheet first.' };
        if (!sign) {
          const seen = new Map(), parts = list.map(letter => { const x0 = Math.min(...letter.flatMap(one => one.pts.map(p => p[0]))), y0 = Math.min(...letter.flatMap(one => one.pts.map(p => p[1]))), key = JSON.stringify(letter.map(one => [one.w, one.pts.map(p => [Math.round((p[0] - x0) * 20), Math.round((p[1] - y0) * 20)])])); if (seen.has(key)) return seen.get(key); const islands = lp3Union(lt3Shape(letter, width / 100, square, V.tol), V.tol), made = islands.map(rings => lp3Slab(rings, { high: Math.max(V.lp_high, V.thin), edge: V.lp_edge, tol: V.tol, name: 'Letters', col })), part = made.length === 1 ? made[0] : { list: made }; seen.set(key, part); return part; });
          if (parts.some(one => one && one.list)) notes.push('Dots and accents are pieces of their own. They lie on the bed in their right place above or below the letter.'); return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed }), { info2: { letters: list.length } });
        }
        const all = list.flat(), box = mkBox(all.map(one => one.pts)), most = Math.max(...all.map(one => one.w)), feet = V.lt_hang === 'feet', holes = V.lt_hang === 'holes', edge = 0.05 * width + (V.lt_hang === 'holes' ? V.lt_hole : 0), scale = (width - 2 * edge) / (box.w + most), small = String(P.under || '').trim(), foot = feet ? 11 : 0;
        const under = small ? lp3Word(small, width / 2, 0, width - 2 * edge, Math.max(5, Math.min(12, width * 0.055)), V) : [], low = under.length ? mkBox(under).h + 0.035 * width + 2 : 0, D = (box.h + most) * scale + 2 * Math.max(edge, 6) + low + foot, dx = edge - (box.x0 - most / 2) * scale, dy = foot + low + Math.max(edge, 6) - (box.y0 - most / 2) * scale, rings = list.flatMap(letter => p3bMove(lt3Shape(letter, scale, square, V.tol), dx, dy)), r = V.lt_hole / 2, off = r + 3;
        if (under.length) rings.push(...p3bMove(under, 0, foot + Math.max(edge, 6) * 0.8 + mkBox(under).h / 2)); else if (small) notes.push('The small words have no room at this size, so they were left out.');
        const plate = lt3Plate(width, D, rings, V, { col: '#f3ead6', ink, name: 'Plate', holes: holes ? [p3dCircle(off, D - off, r, V.tol), p3dCircle(width - off, D - off, r, V.tol)] : [] }), parts = [plate]; if (feet) { parts.push(...lt3Feet(V, Math.max(V.lp_high, V.thin), 14)); notes.push(LT3_FEETNOTE); } return Object.assign(lp3Lay(parts, { notes, quiet: true }), { info2: { D, scale } });
      }
    });

    /* ======================== a name in bubble letters ======================== */
    // Accents as lines, in widths of the letter's stroke: from the middle of the letter, up from its top or down from its foot
    const LT3_ACCENTS = { '\u0301': [[[-0.35, 0.45], [0.35, 1]]], '\u0300': [[[-0.35, 1], [0.35, 0.45]]], '\u0302': [[[-0.6, 0.45], [0, 1], [0.6, 0.45]]], '\u0308': [[[-0.55, 0.65]], [[0.55, 0.65]]], '\u0303': [[[-0.7, 0.5], [-0.3, 0.9], [0.25, 0.55], [0.7, 0.95]]], '\u030a': [[[0, 0.75]]], '\u0327': [[[0, -0.3], [0.2, -0.75], [-0.2, -1]]] };
    // A name as lines { pts, w } with its lower left corner at 0, 0, y up, as the sheet draws it; accents are added
    function lt3Bubble(P, width) {
      const fat = { fat: 2.6, mid: 2, slim: 1.4 }[P.bnFat] || 2.6, words = String(P.bnWord || '').normalize('NFC').split(/\s+/).filter(Boolean); let best = null;
      const draw = word => { const got = COLOURING.bubbleText(word, 0, 0, 1e4, 6 + fat, fat); if (!got.letters.length) return null; const x0 = Math.min(...got.letters.map(one => one.bb[0])), lines = [], signs = Array.from(word).filter(sign => /[\p{L}\p{N}]/u.test(sign)), high = 6 + fat; let up = 0, down = 0;
        got.letters.forEach((one, i) => { [...one.d.matchAll(/M([^M]+)/g)].forEach(run => lines.push({ w: fat, pts: run[1].split('L').map(p => { const [x, y] = p.trim().split(/[ ,]+/).map(Number); return [x - x0, high - y]; }) })); if (signs.length !== got.letters.length) return; const mid = (one.bb[0] + one.bb[2]) / 2 - x0; Array.from(signs[i].normalize('NFD')).slice(1).forEach(mark => { const own = LT3_ACCENTS[mark]; if (!own) return; const low = mark === '\u0327'; if (low) down = 1.25 * fat * 0.7; else up = 1.35 * fat * 0.8; own.forEach(way => lines.push({ w: 0.5 * fat, pts: way.map(p => [mid + p[0] * fat * 0.8, (low ? 0 : high) + p[1] * fat * 0.8]) })); }); });
        return { lines, w: Math.max(...got.letters.map(one => one.bb[2])) - x0, h: high, up, down }; };
      for (let n = 1; n <= Math.min(3, words.length); n++) { const per = Math.ceil(words.length / n), rows = []; for (let i = 0; i < words.length; i += per) rows.push(draw(words.slice(i, i + per).join(' '))); const list = rows.filter(Boolean); if (!list.length) return null; const w = Math.max(...list.map(row => row.w)), h = list.reduce((sum, row) => sum + row.h + row.up + row.down + 1.1, -1.1), k = Math.min(1 / w, 0.75 / h); if (!best || k > best.k) best = { k, list, w, h }; }
      if (!best) return null; const s = width / best.w, out = []; let y = best.h; best.list.forEach(row => { y -= row.up + row.h; const base = y; row.lines.forEach(line => out.push({ w: line.w * s, pts: line.pts.map(p => [(p[0] + (best.w - row.w) / 2) * s, (p[1] + base) * s]) })); y -= row.down + 1.1; }); return { lines: out, T: fat * s, w: width, h: best.h * s };
    }
    lp3Own('bubble-name', {
      size: 'Length of the name (mm)', span: [30, 200], wide: () => 120, kinds: [['plate', 'Name on a plate that follows the letters'], ['letters', 'Loose letters']],
      settings: [lp3Set('high', 3, 1.2, 15), Object.assign(lp3Set('mark', 'raised'), { opts: [['raised', 'Raised'], ['sunk', 'Sunk into the top'], ['two', 'Level with the top, in a second colour']], on: V => V.kind !== 'letters' }), Object.assign(lp3Set('deep', 1.6, 0.2, 5), { adv: false, on: V => V.kind !== 'letters' }), { k: 'lt_ring', label: 'Eye for a ring or a string', t: 'bool', def: true, on: V => V.kind !== 'letters', tip: 'For a key ring, a backpack or a hook. A name of 60 to 80 mm suits a key ring.' }, lt3HoleSet({ on: V => V.kind !== 'letters' && V.lt_ring }), Object.assign(lp3Set('edge', 'round'), { on: V => V.kind === 'letters' })],
      make(P, V, width, notes) {
        const got = lt3Bubble(P, width); if (!got) return { none: 'Type a word on the sheet first.' }; const strokes = grow => got.lines.flatMap(one => (one.pts.length > 1 ? one.pts.slice(1).flatMap((p, i) => p3bStroke([one.pts[i], p], one.w + 2 * grow, V.tol)) : p3bStroke(one.pts, one.w + 2 * grow, V.tol)))      /* round corners, as the pen of the sheet makes them */, cols = ['#f78fb3', '#6fa8dc', '#ffd966', '#93c47d', '#f6b26b', '#8e7cc3'];
        if (V.kind === 'letters') { const parts = lp3Union(strokes(0), V.tol).map((rings, i) => lp3Slab(rings, { high: Math.max(V.lp_high, V.thin), edge: V.lp_edge, tol: V.tol, name: 'Letters', col: cols[i % 6] })); return Object.assign(lp3Lay(parts, { notes }), { info2: got }); }
        let margin = Math.max(0.3 * got.T, 2), plate = []; for (let i = 0; i < 14; i++) { plate = lp3Union(strokes(margin), V.tol); if (plate.length === 1) break; margin *= 1.18; }
        const rings = plate.map(one => one[0]), r = V.lt_hole / 2, holes = []; if (V.lt_ring) { const left = rings.flat().reduce((best, p) => (p[0] < best[0] ? p : best)), at = [left[0] - r + 0.6, left[1]]; rings.push(p3dCircle(at[0], at[1], r + Math.max(2.4, V.thin), V.tol), p3bRect(at[0], at[1] - r - 1, Math.max(3, margin), 2 * r + 2)); holes.push(p3dCircle(at[0], at[1], r, V.tol)); }
        const outer = lp3Union(rings, V.tol); if (outer.length > 1) notes.push({ text: 'The plate is in more than one part. A longer name or fatter letters join it.', kind: 'warn' }); const parts = [lt3Plate(0, 0, strokes(0), V, { ring: outer[0][0], holes, col: '#ffffff', ink: '#d6336c', name: 'Name' })];
        return Object.assign(lp3Lay(parts, { notes }), { info2: got });
      }
    });

    /* ======================== desk name plates ======================== */
    lp3Own('name-plates', {
      size: 'Width of the plate (mm)', span: [60, 214], wide: P => +Math.min(190, pageDims(P)[0] - P.ml - P.mr).toFixed(1), kinds: [['one', 'One name'], ['all', 'All the names']],
      settings: P => { const names = Math.max(1, namesFor(P, { noBlanks: true }).filter(Boolean).length); return [...(names > 1 ? [{ k: 'lt_no', label: 'Which name', t: 'range', def: 1, min: 1, max: names, step: 1, on: V => V.kind !== 'all', tip: 'The names of the sheet in their order: 1 is the first one.' }] : []), lt3Hang('feet'), lt3HoleSet({ on: V => V.lt_hang === 'holes' }), { k: 'lt_tall', label: 'Height of the plate (mm)', t: 'range', def: 38, min: 15, max: 100, step: 1, tip: 'Without the strip that stands in the feet.' }, lp3Set('high', 3, 1.2, 8), Object.assign(lp3Set('mark', 'raised'), { opts: [['raised', 'Raised'], ['sunk', 'Sunk into the top'], ['two', 'Level with the top, in a second colour']] }), Object.assign(lp3Set('deep', 0.8, 0.2, 3), { adv: false }), ...(P.alpha ? [{ k: 'lt_abc', label: 'Alphabet under the name', t: 'bool', def: false, tip: 'As on the sheet. It needs a plate 170 mm wide or more to be easy to read.' }] : []), Object.assign(lp3Set('play', 0.2), { label: 'Play of the plate in its feet (mm)', on: V => V.lt_hang === 'feet' }), Object.assign(lp3Set('bed'), { on: V => V.kind === 'all' })]; },
      make(P, V, width, notes) {
        const names = namesFor(P, { noBlanks: true }).filter(Boolean); if (!names.length) return { none: 'The sheet has no names. Choose or type a list of names first.' };
        const feet = V.lt_hang === 'feet', holes = V.lt_hang === 'holes', foot = feet ? 11 : 0, D = V.lt_tall + foot, r = V.lt_hole / 2, side = holes ? 2 * r + 7 : 6, col = lp3Col(P.textCol, '#222222'), list = V.kind === 'all' ? names : [names[Math.max(1, Math.min(names.length, Math.round(V.lt_no || 1))) - 1]], pitch = (width - 2 * side) / 26, abc = V.lt_abc ? Math.min(5.5, 0.8 * pitch) : 0, low = abc ? abc + 4 : 0; if (V.lt_abc && abc < 3.5) notes.push('The alphabet has no room at this size, so it was left out.');
        const word = (text, mid, high, most) => { let loops = lp3Word(text, 0, 0, most, high, V); if (!loops.length) return []; const box = mkBox(loops), scale = Math.min(1, high * 1.25 / box.h); if (scale < 1) loops = lp3Word(text, 0, 0, most, high * scale, V); const again = mkBox(loops); return p3bMove(loops, width / 2 - again.x0 - again.w / 2, mid - again.y0 - again.h / 2); };
        const strip = abc >= 3.5 ? Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ').flatMap((sign, i) => lp3Word(sign, side + (i + 0.5) * pitch, foot + 2.5 + abc / 2, 0.9 * pitch, abc, V)) : [], room = V.lt_tall - low;
        const parts = list.flatMap(text => { const rings = word(text, foot + low + room / 2, 0.52 * room, width - 2 * side - 4); if (!rings.length) return [null]; const plate = lt3Plate(width, D, [...rings, ...strip], V, { col: '#fdf6e3', ink: col, name: 'Name plate', holes: holes ? [p3dCircle(r + 3.5, D / 2, r, V.tol), p3dCircle(width - r - 3.5, D / 2, r, V.tol)] : [] }); return feet ? [plate, ...lt3Feet(V, Math.max(V.lp_high, V.thin), 14)] : [plate]; });
        if (parts.some(one => !one)) return { none: 'The name has no room at this size. Make the plate larger.' }; if (feet) notes.push(LT3_FEETNOTE); return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed, quiet: true }), { info2: { D, foot, names: list.length } });
      }
    });

    /* ======================== clock ======================== */
    // A hand along x from its hole at 0, 0: as the sheet has it, with a round place for the hole
    const lt3Hand = (long, w, hole, V, name, col, high) => { const ah = 1.5 * w, t = 1.6 * w, body = [[-t, -w / 2], [long - ah, -w / 2], [long - ah, -0.85 * w], [long, 0], [long - ah, 0.85 * w], [long - ah, w / 2], [-t, w / 2]], ring = lp3Union([body, p3dCircle(0, 0, hole + 2.4, V.tol)], V.tol)[0][0]; return lp3Slab([ring, p3bHole(p3dCircle(0, 0, hole, V.tol))], { high, edge: V.lp_edge, tol: V.tol, name, col }); };
    lp3Own('clock-to-make', {
      size: 'Width of the clock (mm)', span: [60, 214], kinds: [['all', 'Clock face and hands'], ['face', 'Only the face'], ['hands', 'Only the hands and the cap']],
      face(P) { const two = P.ckPer === '2', e = P.ckMin !== false ? 9 : 3, w = pageDims(P)[0] - P.ml - P.mr, h = pageDims(P)[1] - P.mt - P.mb, cw = two ? w / 2 : w; return { e, r: Math.max(20, Math.min(cw / 2 - e - 2, (h - 24 - 2 * e) / 2.24)) }; },
      wide(P) { const { e, r } = this.face(P); return +Math.min(200, 2 * (r + e)).toFixed(1); },
      settings: [{ k: 'lt_pin', label: 'What holds the hands', t: 'sel', def: 'post', opts: [['post', 'A post on the face and a cap'], ['hole', 'A hole for a paper fastener']], tip: 'With the post nothing else is needed. The hole takes a paper fastener or a 5 mm bolt.' }, lp3Set('mark', 'two'), Object.assign(lp3Set('deep'), { on: V => V.kind !== 'hands' && V.lp_mark !== 'none' }), Object.assign(lp3Set('high', 3, 1.2, 8), { label: 'Thickness of the face (mm)' }), { k: 'lt_hand', label: 'Thickness of the hands (mm)', t: 'range', def: 2, min: 1.2, max: 5, step: 0.2, tip: 'Under 1.6 mm they bend easily.' }, lp3Set('edge'), lp3Set('play'), Object.assign({}, lt3Fit, { on: V => V.lt_pin === 'post' })],
      make(P, V, width, notes) {
        const sheet = this.face(P), scale = width / 2 / (sheet.r + sheet.e), r = sheet.r * scale, R = width / 2, e = sheet.e * scale, high = Math.max(V.lp_high, V.thin), hand = Math.max(V.lt_hand, V.thin), post = V.lt_pin === 'post', pin = lt3Pivot(V, [hand, hand]), hole = post ? pin.hole : 2.6, colour = P.ckColour !== false, col = colour ? lp3Col(P.ckCol, '#2e86c1') : '#222222', wm = Math.max(4, 0.045 * r), wh = Math.max(5, 0.06 * r), parts = [];
        if (V.kind !== 'hands') {
          const ticks = [], hours = [], minutes = [], half = [], words = []; for (let i = 0; i < 60; i++) ticks.push(lt3Ray(r - (i % 5 ? 0.04 : 0.085) * r, r - 0.01 * r, 90 - i * 6, i % 5 ? 0.6 : 1.2)); ticks.push(p3dCircle(0, 0, r + 0.4, V.tol), p3bHole(p3dCircle(0, 0, r - 0.4, V.tol))); let small = 0; const put = (list, loops) => { if (loops.length) list.push(...loops); else small++; };
          for (let i = 1; i <= 12; i++) { const c = Math.cos((90 - i * 30) * DEG), s = Math.sin((90 - i * 30) * DEG); put(hours, lt3Num(i, 0.13 * r, V, { x: 0.76 * r * c, y: 0.76 * r * s })); if (P.ck24) put(half, lt3Num(i + 12, Math.max(3.4, 0.058 * r), V, { x: 0.58 * r * c, y: 0.58 * r * s })); if (P.ckMin !== false) put(minutes, lt3Num(i === 12 ? 0 : i * 5, Math.min(0.5 * e, 5), V, { x: (r + 0.52 * e) * c, y: (r + 0.52 * e) * s })); }
          if (P.ckWords) [["o'clock", 0, 1], ['quarter past', 1, 0], ['half past', 0, -1], ['quarter to', -1, 0]].forEach(([text, x, y]) => put(words, lt3Lines(I18N.T(text), x * (P.ck24 ? 0.31 : 0.36) * r, y * 0.36 * r, (P.ck24 ? 0.36 : 0.42) * r, Math.max(4.2, 0.07 * r), V)));
          const names = [['Clock face', '#ffffff'], ['Hours and marks', '#222222'], ['Minutes', col], ['24 hours', '#c0392b']], shapes = [{ rings: [p3dCircle(0, 0, R, V.tol)], fill: p3bFill([0, high, 0]) }, { rings: ticks, fill: lt3Mark(V, 1) }, { rings: [...hours, ...words], fill: lt3Mark(V, 1) }]; if (minutes.length) shapes.push({ rings: minutes, fill: lt3Mark(V, 2) }); if (half.length) shapes.push({ rings: half, fill: lt3Mark(V, 3) });
          if (post) shapes.push(...lt3Post(pin, high, V.tol)); else shapes.push({ rings: [p3dCircle(0, 0, hole, V.tol)], fill: () => [] }); parts.push(lp3Built(p3bBuild(shapes, names, V.tol), 'Clock face')); if (small) notes.push('Some letters or numbers have no room at this size, so they were left out.');
        }
        if (V.kind !== 'face') { parts.push(lt3Hand(0.56 * r, wh, hole, V, 'Hour hand', colour ? '#c0392b' : '#222222', hand), lt3Hand(0.86 * r, wm, hole, V, 'Minute hand', colour ? '#1f618d' : '#222222', hand)); if (post) parts.push(lt3Cap(pin, V, '#222222')); }
        if (post) notes.push(LT3_CAPNOTE, 'First the hour hand, then the minute hand.'); else notes.push('Join the face and the hands with a paper fastener, the hour hand under the minute hand.');
        return Object.assign(lp3Lay(parts, { notes }), { info2: { r, R, hole, pin, high, hand, wm, wh } });
      }
    });

    /* ======================== cipher wheel ======================== */
    lp3Own('secret-codes', {
      size: 'Width of the large disc (mm)', span: [100, 214], wide: () => 120, kinds: [['all', 'Cipher wheel'], ['large', 'Only the large disc'], ['small', 'Only the small disc and the cap']],
      settings: [lp3Set('mark', 'two'), lp3Set('deep'), Object.assign(lp3Set('high', 3, 1.2, 8), { label: 'Thickness of the discs (mm)' }), lp3Set('play'), lt3Fit],
      make(P, V, width, notes) {
        const s = width / 120, high = Math.max(V.lp_high, V.thin), abc = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), pin = lt3Pivot(V, [high]), mirror = P.kind === 'mirror', parts = [], bar = Math.max(0.8, 0.6 * s); let lost = false;
        const disc = (R, inner, size, letters, holeR, name, col) => {
          const at = R - 0.6 * size, marks = []; letters.forEach((sign, i) => { const deg = 90 - i * 360 / 26, loops = lp3Word(sign, 0, 0, TAU * at / 26 - bar - 0.6, 0.74 * size, V); if (!loops.length) lost = true; marks.push(...lt3Turn(loops, deg - 90, at * Math.cos(deg * DEG), at * Math.sin(deg * DEG)), lt3Ray(inner + 0.6, R - 1, deg + 180 / 26, bar)); });
          const shapes = [{ rings: [p3dCircle(0, 0, R, V.tol)], fill: p3bFill([0, high, 0]) }, { rings: marks, fill: lt3Mark(V, 1) }]; if (holeR) shapes.push({ rings: [p3dCircle(0, 0, holeR, V.tol)], fill: () => [] }); else shapes.push(...lt3Post(pin, high, V.tol)); return lp3Built(p3bBuild(shapes, [[name, col], ['Letters', '#1b2a41']], V.tol), name);
        };
        if (V.kind !== 'small') parts.push(disc(60 * s, 48 * s, 9 * s, abc, 0, 'Large disc', '#dcebf7')); if (V.kind !== 'large') parts.push(disc(47.5 * s, 37 * s, 7.6 * s, mirror ? ['Z', ...abc.slice(0, 25).reverse()] : abc, pin.hole, 'Small disc', '#f2d58a'), lt3Cap(pin, V, '#1b2a41'));
        if (lost) notes.push('Some letters or numbers have no room at this size, so they were left out.'); notes.push(LT3_CAPNOTE, mirror ? 'For the backwards alphabet, turn the small disc until its Z is under the A of the large one.' : 'Turn the small disc to choose the shift: the letters of the message are on the large disc, those of the code on the small one.');
        return Object.assign(lp3Lay(parts, { notes }), { info2: { pin, high, s } });
      }
    });

    /* ======================== spinners ======================== */
    const LT3_SPIN = [['Red', '#e74c3c'], ['Blue', '#3498db'], ['Yellow', '#f4d03f'], ['Green', '#2ecc71'], ['Purple', '#9b59b6'], ['Orange', '#e67e22'], ['Teal', '#1abc9c'], ['Pink', '#f78fb3'], ['Grey', '#aab7b8'], ['Brown', '#a0785a'], ['Navy', '#34495e'], ['Lime', '#c0ca33']];
    lp3Own('spinners', {
      size: 'Width of the disc (mm)', span: [50, 214], kinds: [['all', 'Disc, arrow and cap'], ['disc', 'Only the disc'], ['arrow', 'Only the arrow and the cap']],
      wide(P) { const list = lp3Page('spinners', P).lines.filter(one => one.closed && one.pts.length > 20).map(one => mkBox([one.pts])).filter(one => Math.abs(one.w - one.h) < 0.5), w = list.length ? Math.max(...list.map(one => one.w)) : 86; return +Math.max(50, Math.min(180, w)).toFixed(1); },
      settings: P => [{ k: 'lt_col', label: 'Colours of the parts', t: 'sel', def: P.tmLook === 'blank' ? 'one' : 'many', opts: [['many', 'Each part in its own colour'], ['one', 'One colour, with grooves between the parts']], on: V => V.kind !== 'arrow', tip: 'Own colours need the 3MF and a printer that changes filaments. The grooves are there in both.' }, ...(P.spLabel === 'blank' ? [] : [Object.assign(lp3Set('mark'), { on: V => V.kind !== 'arrow' }), lp3Set('deep')]), Object.assign(lp3Set('high', 3, 1.6, 8), { label: 'Thickness of the disc (mm)' }), Object.assign(lp3Set('play', 0.4), { tip: 'The arrow must turn very freely: 0.4 mm or more. Sand the post smooth, or put a drop of oil on it.', on: V => V.kind !== 'disc' }), Object.assign({}, lt3Fit, { on: V => V.kind !== 'disc' }), lp3Set('edge')],
      make(P, V, width, notes) {
        const n = Math.max(2, Math.min(12, P.spN | 0)), sizes = P.spKind === 'half' && n > 2 ? [180].concat(Array(n - 1).fill(180 / (n - 1))) : Array(n).fill(360 / n), R = width / 2, high = Math.max(V.lp_high, V.thin + 0.6), pin = lt3Pivot(V, [2.4]), many = V.lt_col === 'many', parts = [], names = [['Disc', many ? '#333333' : '#f3ead6']], marks = [], sink = 0.6, own = Object.assign({ lp_mark: 'none' }, V); let deg = 90, small = 0;
        if (V.kind !== 'arrow') {
          const shapes = [{ rings: [p3dCircle(0, 0, R, V.tol)], fill: p3bFill([0, high - sink, 0]) }], h = Math.max(4, Math.min(12, R * (n > 8 ? 0.13 : 0.18)));
          sizes.forEach((wide, i) => {
            const a0 = (deg - wide) * DEG, a1 = deg * DEG, mid = (deg - wide / 2) * DEG, g = 0.5, ring = p3bSector(0, 0, 0.001, R - 1.6, a0, a1, V.tol).filter(p => Math.hypot(...p) > 1).concat([[0, 0]]), cut = mkRegion([[ring], sizes.length > 1 ? [lt3Ray(0, R + 2, deg, 2 * g), lt3Ray(0, R + 2, deg - wide, 2 * g), p3dCircle(0, 0, pin.foot + 0.8, V.tol)] : []], (one, two) => one > 0 && two <= 0, 0.002); let no = 0; if (many) { no = names.length; names.push(LT3_SPIN[i % 12]); }
            cut.forEach(one => shapes.push({ rings: [one.pts, ...one.holes], fill: p3bFill([0, high - sink, 0], [high - sink, high, no]) }));
            const text = P.spLabel === 'numbers' ? String(i + 1) : P.spLabel === 'letters' ? String.fromCharCode(65 + i) : P.spLabel === 'colours' ? I18N.T(LT3_SPIN[i % 12][0]) : ''; if (text && own.lp_mark !== 'none') { const loops = P.spLabel === 'colours' ? lt3Turn(lp3Word(text, 0, 0, 0.5 * R, Math.min(h * 0.8, 2 * 0.62 * R * Math.sin(Math.min(90, wide / 2) * DEG) * 0.5), V), Math.cos(mid) < -0.01 ? mid / DEG + 180 : mid / DEG, 0.62 * R * Math.cos(mid), 0.62 * R * Math.sin(mid)) : lp3Word(text, 0.66 * R * Math.cos(mid), 0.66 * R * Math.sin(mid), 0.4 * R, h, V); if (loops.length) marks.push(...loops); else small++; } deg -= wide;
          });
          const ink = names.length; if (marks.length) { names.push(['Letters', many ? '#1a1a1a' : '#222222']); shapes.push({ rings: marks, fill: was => { if (!was.length) return was; const last = was[was.length - 1], top = high, d = V.lp_mark === 'raised' ? V.lp_deep : Math.min(V.lp_deep, high - V.thin), under = was.flatMap(([a, b, no]) => (a >= top - d - 1e-9 ? [] : [[a, Math.min(b, top - d), no]])); return last[1] < high - 1e-9 ? was : V.lp_mark === 'raised' ? [...was, [top, top + d, ink]] : V.lp_mark === 'two' ? [...under, [top - d, top, ink]] : under; } }); }
          shapes.push(...lt3Post(pin, high, V.tol)); parts.push(lp3Built(p3bBuild(shapes, names, V.tol), 'Disc')); if (small) notes.push('Some letters or numbers have no room at this size, so they were left out.'); if (many && n > 4) notes.push(`${n} parts need as many filaments. With fewer, print it in one colour and paint it, or colour it with felt pens.`);
        }
        if (V.kind !== 'disc') parts.push(lt3Hand(0.82 * R, Math.max(4, 0.09 * R), pin.hole, V, 'Arrow', '#222222', 2.4), lt3Cap(pin, V, '#222222'));
        notes.push(LT3_CAPNOTE, 'Flick the arrow with a finger. A line counts as a new try.'); return Object.assign(lp3Lay(parts, { notes }), { info2: { pin, high, R, sizes } });
      }
    });

    /* ======================== measuring tools ======================== */
    const lt3Tool = (def, more) => [Object.assign(lp3Set('mark', 'sunk'), { opts: [['sunk', 'Sunk into the top'], ['two', 'Level with the top, in a second colour'], ['raised', 'Raised']], tip: 'Sunk marks can be filled with a felt pen or paint and wiped clean. In a second colour they are easiest to read.' }), Object.assign(lp3Set('deep', 0.4), { label: 'Depth or height of the marks (mm)' }), lp3Set('high', def, 1, 6), ...(more || [])];
    const LT3_TRUE = 'Check it against a good ruler before you use it. Plastic shrinks a little as it cools: a slicer can make up for that.';
    lp3Own('printable-rulers', {
      size: 'Longest piece on the bed (mm)', span: [60, 214], kinds: [['ruler', 'Ruler']], wide: () => 200, settings: lt3Tool(2.4, [Object.assign(lp3Set('play', 0.1, 0, 0.4), { label: 'Play of the joints (mm)', tip: 'A long ruler comes in pieces that lock together. Glue them on a flat table.' })]),
      make(P, V, width, notes) {
        const M = RULERS.rulerModel(P), left = P.rHand === 'left', high = Math.max(V.lp_high, V.thin), cap = Math.max(4, M.cap), top = 9, W = Math.max(M.W, M.bot ? 2 * (top + cap) + 7 : top + cap + 8), len = M.Lb, at = u => (left ? len - u : u), marks = [], tick = 0.4, col = P.rFill === 'colour' ? lp3Col(P.rCol, '#fff2b3') : '#ffffff';
        const scale = (one, low) => { one.t.forEach(([pos, long]) => { const x = at(M.z + pos); marks.push(p3bRect(x - tick / 2, low ? -1 : W - long, tick, long + 1)); }); const gaps = one.lab.slice(1).map((lab, i) => lab[0] - one.lab[i][0]), room = gaps.length ? 0.92 * Math.min(...gaps) : 20; one.lab.forEach(([pos, text]) => { const wide = Math.min(room, 14); let x = at(M.z + pos); const loops = lt3Num(text, cap, V, { most: wide }), half = loops.length ? mkBox(loops).w / 2 : 0; x = Math.max(half + 0.8, Math.min(len - half - 0.8, x)); marks.push(...p3bMove(loops, x, low ? top + cap / 2 : W - top - cap / 2)); }); if (one.sym) marks.push(...p3bMove(lp3Word(one.sym, 0, 0, 8, 3, V, { thin: 0.5 }), at(M.z + one.first), low ? top + cap + 3 : W - top - cap - 3)); };
        scale(M.top, false); if (M.bot) scale(M.bot, true);
        // cuts between the pieces: the joint lies in the empty strip, and no number is cut
        const cuts = [0], tab = 5; while (len - cuts[cuts.length - 1] > width + 1e-6) { const labs = [M.top, M.bot].filter(Boolean).flatMap(one => one.lab.map(lab => M.z + lab[0])); let cut = cuts[cuts.length - 1] + width - tab; const from = cut; while (from - cut < 30 && labs.some(u => Math.abs(u - cut) < 4)) cut -= 0.5; if (from - cut >= 30) cut = from; cuts.push(cut + 0.03); } cuts.push(len);
        const mid = M.bot ? W / 2 : 4.5, joint = (x, d) => { const s = left ? -1 : 1, ring = [[-1, -1.8], [0, -1.8], [tab, -3], [tab, 3], [0, 1.8], [-1, 1.8]].map(p => [x + s * p[0], mid + p[1]]), up = mkArea(ring) > 0 ? ring : ring.slice().reverse(); return d ? makeOffset(up, -d, { tol: V.tol })[0] : up; };
        const parts = cuts.slice(1).map((end, i) => { const start = cuts[i], xs = [at(start), at(end)].sort((p, q) => p - q), body = [p3bRect(xs[0], 0, xs[1] - xs[0], W, 0)], out = []; if (i < cuts.length - 2) body.push(joint(at(end), 0)); if (i) out.push(joint(at(start), V.lp_play)); const outline = mkRegion([body, out], (one, two) => one > 0 && two <= 0, 0.002).map(one => one.pts), shapes = [{ rings: outline, fill: p3bFill([0, high, 0]) }, { rings: marks.filter(ring => { const box = mkBox([ring]); return box.x1 > xs[0] - 8 && box.x0 < xs[1] + 8; }), fill: lt3Mark(V, 1) }]; return lp3Built(p3bBuild(shapes, V.lp_mark === 'sunk' ? [['Ruler', col]] : [['Ruler', col], ['Marks', '#1a1a1a']], V.tol), 'Ruler'); });
        if (parts.length > 1) notes.push(`The ruler comes in ${parts.length} pieces that lock together. Glue them on a flat table.`); if (left) notes.push('A left-handed ruler: it reads from right to left.'); notes.push(LT3_TRUE); return Object.assign(lp3Lay(parts, { notes, quiet: true }), { info2: { len, W, z: M.z, cuts, left, marks: M.top.t.length } });
      }
    });

    lp3Own('protractors', {
      size: 'Width of the protractor (mm)', span: [90, 214], kinds: [['open', 'With a window'], ['full', 'Without a window']], wide: P => 2 * (+P.prR || 70), settings: lt3Tool(2),
      make(P, V, width, notes) {
        const R = width / 2, full = P.prKind === '360', step = +P.prStep || 1, dbl = P.prScale === 'double', base = full ? 0 : 8, high = Math.max(V.lp_high, V.thin), h = Math.max(3.4, 0.04 * R), every = step >= 10 ? step : 10, span = full ? 360 : 180, black = [], red = [], fine = Math.min(0.4, 0.45 * TAU * R / 360), T = V.tol, tick = a => (step >= 10 ? 0.1 : a % 10 === 0 ? 0.11 : a % 5 === 0 ? 0.075 : 0.045) * R;
        const low = R - 0.11 * R - 0.9 - h, second = low - h - 1.4, inner = (dbl ? second : low) - 1.6; for (let a = 0; a <= span; a += step) { if (full && a >= 360) break; black.push(lt3Ray(R - tick(a), R + 1, a, fine)); }
        const num = (list, a, v, r) => { let deg = a; const shift = 0.62 * h / r / DEG; if (!full && a === 0) deg += shift; if (!full && a === 180) deg -= shift; const flat = !full && (a === 0 || a === 180); list.push(...lt3Num(v, h, V, { x: r * Math.cos(deg * DEG), y: r * Math.sin(deg * DEG), turn: flat ? (a ? 90 : -90) : deg - 90, most: 0.92 * TAU * r * every / 360 })); };
        for (let a = 0; a <= span; a += every) { if (full && a >= 360) break; num(black, a, P.prScale === 'left' ? (full ? (360 - a) % 360 : 180 - a) : a, low + h / 2); if (dbl) num(red, a, full ? (360 - a) % 360 : 180 - a, second + h / 2); }
        const zero = full ? [lt3Bar(-inner, 0, inner, 0, 0.5), lt3Bar(0, -inner, 0, inner, 0.5)] : [lt3Bar(-inner, 0, -1.6, 0, 0.5), lt3Bar(1.6, 0, inner, 0, 0.5), lt3Bar(0, 1.6, 0, inner, 0.5)]; for (let a = every; a < span; a += every) if (a % 90) black.push(lt3Ray(inner - 3, inner, a, 0.5)); black.push(...zero);
        const out = full ? p3dCircle(0, 0, R, T) : [[-R, -base], [R, -base], ...p3bSector(0, 0, 0.5, R, 0, Math.PI, T).filter(p => Math.hypot(...p) > 1)], shapes = [{ rings: [out], fill: p3bFill([0, high, 0]) }, { rings: black, fill: lt3Mark(V, 1) }]; if (red.length) shapes.push({ rings: red, fill: lt3Mark(V, V.lp_mark === 'sunk' ? 1 : 2, high) });
        // the window: seen through it, the arm of an angle runs up to the marks. Two bars keep the middle in its place
        if (V.kind !== 'full') { const far = inner - 5, near = Math.max(8, 0.16 * R), bar = 4, quarters = (full ? [0, 1, 2, 3] : [0, 1]).map(i => mkRegion([[p3bSector(0, 0, near, far, i * Math.PI / 2, (i + 1) * Math.PI / 2, T)], [lt3Bar(-R, 0, R, 0, 2 * bar), lt3Bar(0, -R, 0, R, 2 * bar)]], (one, two) => one > 0 && two <= 0, 0.002)[0]).filter(Boolean); shapes.push({ rings: quarters.map(one => one.pts), fill: () => [] }); }
        shapes.push({ rings: [p3dCircle(0, 0, 1.2, T)], fill: () => [] }); const names = [['Protractor', '#eef4f8']]; if (V.lp_mark !== 'sunk') names.push(['Marks', '#1b2631'], ['Second scale', '#c0392b']);
        notes.push('Put the hole in the middle on the corner of the angle and the 0 line on one arm. Draw the arms long enough to reach the marks.'); if (step === 1 && R < 65) notes.push({ text: 'Marks for each degree stand very close at this size. A larger protractor or marks every 5° print better.', kind: 'warn' });
        return Object.assign(lp3Lay([lp3Built(p3bBuild(shapes, names, T), 'Protractor')], { notes, quiet: true }), { info2: { R, base, step } });
      }
    });

    lp3Own('paper-compass', {
      size: 'Largest radius (mm)', span: [40, 195], kinds: [['strip', 'Compass strip']],
      step: P => (P.cLevel === 'inch' ? 25.4 / (+P.cInch || 4) : { g23: 10, g46: 5 }[P.cLevel] || 1), wide(P) { const s = this.step(P), want = P.cLevel === 'inch' ? (+P.cMaxIn || 5) * 25.4 : (+P.cMax || 10) * 10; return +(Math.round(want / s) * s).toFixed(1); },
      settings: P => lt3Tool(2, [{ k: 'lt_pen', label: 'Width of the holes for the pencil (mm)', t: 'range', def: P.cLevel === 'older' ? 1.4 : 3, min: 0.8, max: 4, step: 0.1, tip: 'A pencil point needs about 3 mm, a mechanical pencil 1 to 1.4 mm. The middle of the hole lies on the radius.' }, { k: 'lt_mid', label: 'Width of the hole in the centre (mm)', t: 'range', def: 1.4, min: 0.6, max: 4, step: 0.1, tip: 'For a pin 1.2 to 1.4 mm, for the point of a second pencil 3 mm.' }]),
      make(P, V, width, notes) {
        const lv = P.cLevel || 'g46', step = this.step(P), inch = lv === 'inch', R = Math.floor(width / step + 1e-6) * step, pv = 8, W = lv === 'g46' ? 28 : lv === 'older' ? 24 : 20, len = pv + R + 7, cy = lv === 'older' ? 10 : W / 2, high = Math.max(V.lp_high, V.thin), n = Math.round(R / step), pen = Math.min(V.lt_pen / 2, lv === 'older' ? 1 : (step - V.thin) / 2), pts = [], marks = [], per = +P.cInch || 4, over = [], h = lv === 'g46' ? 3.4 : 4;
        const put = (text, x, y, turn, most) => marks.push(...lt3Num(text, h, V, { x, y, turn, most })), DY = [0, -4, 2, -2, 4], num = v => METRIC.num(v);
        if (lv === 'older') for (let r = 10; r <= n; r++) { const dy = DY[r % 5]; pts.push([Math.sqrt(r * r - dy * dy), -dy, r]); if (r % 10 === 0) { put(String(r / 10), pv + r, W - 4, 0, 8); marks.push(lt3Bar(pv + r, W - 7.4, pv + r, cy + 5.2, 0.5)); } }
        else for (let k = lv === 'g46' ? 2 : 1; k <= n; k++) { const x = k * step; pts.push([x, 0, x]); if (lv === 'g23') put(String(k), pv + x, cy + 6, 0, 8); else if (lv === 'g46') { put(num(k / 2), pv + x, cy + 7.4, 90, 9); put(num(k), pv + x, cy - 7.4, 90, 9); } else if (k % per === 0) put(String(k / per), pv + x, cy + 6, 0, 8); else marks.push(lt3Bar(pv + x, cy + 4, pv + x, cy + (k % (per / 2) === 0 ? 7 : 5.4), 0.5)); }
        if (lv === 'g46') marks.push(...lp3Word('r', pv - 3, cy + 7.4, 5, 4, V), ...lp3Word('d', pv - 3, cy - 7.4, 5, 5, V)); else marks.push(...lp3Word(inch ? I18N.T('in') : 'cm', pv - 1, lv === 'older' ? W - 4 : cy + 6, 7, 3.4, V, { thin: 0.5 }));
        const holes = [p3dCircle(pv, cy, V.lt_mid / 2, V.tol), ...pts.map(([x, y]) => p3dCircle(pv + x, cy + y, pen, V.tol))], names = [['Compass strip', P.cFill === 'outline' ? '#ffffff' : lp3Col(P.cCol, '#d6eaf8')]]; if (V.lp_mark !== 'sunk') names.push(['Marks', '#1a1a1a']); if (pen < V.lt_pen / 2 - 1e-6) notes.push(`The holes stand close together, so they are ${p3dMm(2 * pen)} mm wide.`);
        const made = p3bBuild([{ rings: [p3bRect(0, 0, len, W, 3, V.tol)], fill: p3bFill([0, high, 0]) }, { rings: marks, fill: lt3Mark(V, 1) }, { rings: holes, fill: () => [] }], names, V.tol); notes.push('Hold the strip with a pin in the centre hole, on cardboard. Put the pencil in the hole of your radius and turn the strip.', lv === 'g46' ? 'The upper numbers are the radius, the lower ones the diameter, in centimetres.' : 'The numbers are the radius.');
        return Object.assign(lp3Lay([lp3Built(made, 'Compass strip')], { notes, quiet: true }), { info2: { R, pts, pv, cy, W, pen } });
      }
    });

    const LT3_YARN = [['Lace', '18+'], ['Fingering', '14–16'], ['Sport', '12–14'], ['DK', '11–12'], ['Worsted', '9–11'], ['Aran', '8–9'], ['Bulky', '7–8'], ['Super bulky', '5–6']];
    lp3Own('wpi-gauge', {
      size: 'Width of the card (mm)', span: [54, 110], kinds: [['gauge', 'Gauge with table'], ['plain', 'Gauge without table']], wide: () => 66, settings: lt3Tool(3),
      make(P, V, width, notes) {
        const high = Math.max(V.lp_high, V.thin), table = V.kind !== 'plain', row = 6.6, rows = table ? 8 * row + 3 : 0, D = 25.4 + 14 + rows, y0 = D - 7 - 25.4, deep = 0.17 * width, marks = [], T = V.tol, names = [['Gauge', '#f3ead6']]; if (V.lp_mark !== 'sunk') names.push(['Marks', '#1a1a1a']);
        for (let i = 0; i <= 16; i++) marks.push(p3bRect(deep - 1, Math.max(y0 + 0.01, Math.min(y0 + 25.4 - 0.51, y0 + i * 25.4 / 16 - 0.25)), 1 + (i % 4 ? 2 : 3.6), 0.5)); for (let i = 0; i <= 4; i++) marks.push(p3bRect(width - deep - (i % 2 ? 2 : 3.6), Math.max(y0 + 5.41, Math.min(y0 + 25.4 - 0.51, y0 + 5.4 + i * 5 - 0.25)), 5, 0.5));
        marks.push(...lp3Word(`1 ${I18N.T('in')}`, deep + 11, y0 + 12.7, 13, 4.4, V), ...lp3Word('2 cm', width - deep - 11, y0 + 15.4, 13, 4.4, V)); if (table) LT3_YARN.forEach(([name, many], i) => { const y = y0 - 5 - (i + 0.5) * row + 2, a = lp3Word(I18N.T(name), 0, 0, width * 0.56, 4.4, V), b = lp3Word(many, 0, 0, width * 0.3, 4.4, V); if (a.length) marks.push(...p3bMove(a, 4 - mkBox(a).x0, y)); if (b.length) marks.push(...p3bMove(b, width - 4 - mkBox(b).x1, y)); });
        const made = p3bBuild([{ rings: [p3bRect(0, 0, width, D, 4, T)], fill: p3bFill([0, high, 0]) }, { rings: marks, fill: lt3Mark(V, 1) }, { rings: [p3bRect(-5, y0, deep + 5, 25.4), p3bRect(width - deep, y0 + 5.4, deep + 5, 20)], fill: () => [] }], names, T);
        notes.push('Wrap the yarn round the notch of 1 inch, the turns side by side, not stretched. Count them: the table gives the yarn weight.', 'The notches are exactly 25.4 mm and 20 mm wide, whatever the size of the card.'); return Object.assign(lp3Lay([lp3Built(made, 'Gauge')], { notes, quiet: true }), { info2: { deep, y0, D } });
      }
    });

    /* ======================== bookmarks, tags, reading strips ======================== */
    lp3Own('bookmarks', {
      size: 'Length of the bookmark (mm)', span: [80, 214], kinds: [['one', 'Bookmark']], wide: P => +Math.min(170, pageDims(P)[1] - P.mt - P.mb - 4).toFixed(1),
      settings: P => [{ k: 'lt_wide', label: 'Width (mm)', t: 'range', def: Math.round(Math.max(20, Math.min(45, (pageDims(P)[0] - P.ml - P.mr) / (P.bmN || 4) - 6))), min: 15, max: 60, step: 1, tip: 'The width on the sheet, up to 45 mm.' }, lp3Set('high', 1, 0.6, 3), Object.assign(lp3Set('mark', 'raised'), { opts: [['raised', 'Raised'], ['two', 'Level with the top, in a second colour'], ['none', 'None']] }), lp3Set('deep', 0.4), ...(P.bmBand === 'plain' ? [] : [{ k: 'lt_cut', label: 'Bands cut right through', t: 'bool', def: true, tip: 'The stars, rings or zigzags at both ends are holes. Otherwise they are made like the letters.' }]), lt3HoleSet({ tip: 'For a ribbon or a tassel.' }), Object.assign(lp3Set('many', 1, 1, 8), { label: 'How many' })],
      make(P, V, width, notes) {
        const W = V.lt_wide, high = Math.max(V.lp_high, V.thin), r = V.lt_hole / 2, T = V.tol, cut = [p3dCircle(W / 2, width - 4 - r, r, T)], marks = [], title = String(P.bmTitle || '').trim(), sub = String(P.bmSub || '').trim(), n = Math.max(3, Math.round((W - 6) / 7)), s = (W - 6) / n, top = width - 12 - 2 * r, band = [];
        if (P.bmBand !== 'plain') [top - 4, 10].forEach(y => { if (P.bmBand === 'chevron') { band.push(...p3bStroke(Array.from({ length: 2 * n + 1 }, (_, i) => [3 + 0.6 + i * (W - 7.2) / (2 * n), y + (i % 2 ? 2.4 : -2.4)]), 1.2, T)); return; } for (let i = 0; i < n; i++) { const x = 3 + (i + 0.5) * s, q = Math.min(2.6, 0.5 * s - 0.5); band.push(...(P.bmBand === 'circles' ? (V.lt_cut ? [p3dCircle(x, y, q, T)] : [p3dCircle(x, y, q, T), p3bHole(p3dCircle(x, y, q * 0.5, T))]) : [lp3Shape('star', 2 * q, T).map(p => [p[0] + x, p[1] + y])])); } });
        const room = P.bmBand === 'plain' ? top - 6 : top - 26, mid = P.bmBand === 'plain' ? (top + 4) / 2 : top - 11 - room / 2, two = !!sub, set = (text, x, h) => { const loops = lp3Word(text, 0, 0, room, h, V); if (!loops.length) return false; marks.push(...lt3Turn(loops, 90, x, mid)); return true; }; if (V.lp_mark !== 'none') { const one = !title || set(title, two ? 0.4 * W : W / 2, (two ? 0.3 : 0.36) * W), more = !two || set(sub, 0.75 * W, 0.17 * W); if (!one || !more) notes.push('Some letters or numbers have no room at this size, so they were left out.'); }
        const names = [['Bookmark', '#6fa8dc'], ['Letters', '#ffffff']], shapes = [{ rings: [p3bRect(0, 0, W, width, 3, T)], fill: p3bFill([0, high, 0]) }]; if (marks.length) shapes.push({ rings: marks, fill: lt3Mark(V, 1) }); if (band.length) shapes.push({ rings: band, fill: V.lt_cut ? () => [] : lt3Mark(V, 1) }); shapes.push({ rings: cut, fill: () => [] });
        notes.push('A bookmark this thin bends without breaking. PETG or PLA with four walls lasts longer.'); return Object.assign(lp3Lay(lp3Many(lp3Built(p3bBuild(shapes, names, T), 'Bookmark'), V.lp_many), { notes, quiet: true }), { info2: { W, high } });
      }
    });

    lp3Own('envelopes-tags', {
      size: 'Width of the tag (mm)', span: [20, 120], kinds: [['tag', 'Gift tags']], wide: P => +Math.max(30, Math.min(70, P.cardW * 0.6)).toFixed(1), tag(P) { const w = Math.max(30, Math.min(70, P.cardW * 0.6)), h = Math.max(20, Math.min(110, P.cardH * 0.6)); return { w, h, c: 0.22 * Math.min(w, h) }; },
      settings: [lp3Set('high', 1.6, 0.8, 5), { k: 'lt_frame', label: 'Edge', t: 'sel', def: 'raised', opts: [['raised', 'Raised line'], ['two', 'Line in a second colour'], ['none', 'Plain']], tip: 'A line along the edge, 2 mm in. Inside it there is room to write.' }, lt3HoleSet(), Object.assign(lp3Set('many', 4, 1, 12), { label: 'How many' })],
      make(P, V, width, notes) {
        const own = this.tag(P), s = width / own.w, w = width, h = own.h * s, c = own.c * s, high = Math.max(V.lp_high, V.thin), T = V.tol, r = Math.min(V.lt_hole / 2, 0.55 * c), ring = [[0, 0], [w, 0], [w, h - c], [w - c, h], [c, h], [0, h - c]], at = [w / 2, h - Math.max(r + 4.4, 0.9 * c)], line = Math.max(1, V.thin), shapes = [{ rings: [ring], fill: p3bFill([0, high, 0]) }], names = [['Gift tag', '#d9b38c']];
        if (V.lt_frame !== 'none') { names.push(['Line', '#b8443a']); const a = makeOffset(ring, 2, { tol: T })[0], b = makeOffset(ring, 2 + line, { tol: T })[0]; if (a && b) shapes.push({ rings: [a, p3bHole(b)], fill: V.lt_frame === 'raised' ? was => [...was, [high, high + 0.6, 1]] : p3bSink(Math.min(0.6, high - V.thin), 1) }); if (r > 0.8) shapes.push({ rings: [p3dCircle(at[0], at[1], r + line, T)], fill: V.lt_frame === 'raised' ? p3bFill([0, high, 0], [high, high + 0.6, 1]) : p3bFill([0, high, 0]) }); }
        shapes.push({ rings: [p3dCircle(at[0], at[1], r, T)], fill: () => [] }); notes.push('Write on it with a felt pen that does not wash off. An envelope is better made of paper, so only the tags are here.'); return Object.assign(lp3Lay(lp3Many(lp3Built(p3bBuild(shapes, names, T), 'Gift tag'), V.lp_many), { notes, quiet: true }), { info2: { w, h, r } });
      }
    });

    lp3Own('reading-strips', {
      size: 'Length of the strip (mm)', span: [80, 214], kinds: [['strips', 'Reading strips']], wide: P => +P.long || 181, lines: P => [1, 2, 3].filter(n => P['win' + n] !== false).concat(P.edge !== false ? [0] : []),
      settings: [lp3Set('high', 1, 0.6, 3), Object.assign(lp3Set('mark', 'raised'), { tip: 'The number of lines, the dot at the start and the arrow at the end. Keep them low, so that the book still shuts.' }), lp3Set('deep', 0.3), { k: 'lt_wide', label: 'Width of the frame below the window (mm)', t: 'range', def: 9, min: 4, max: 25, step: 1, tip: 'How much of the next lines is covered.' }],
      make(P, V, width, notes) {
        const step = P.book === 'own' ? +P.step || 6 : +P.book || 5.6, list = this.lines(P), high = Math.max(V.lp_high, V.thin), T = V.tol, tints = { '#fff': '#ffffff' }, col = lp3Col(tints[P.tint] || P.tint, '#dfeaf8'); if (!list.length) return { none: 'Choose at least one kind of strip on the sheet.' };
        const parts = list.map(n => {
          const hole = n ? +(n * step + 0.12 * step).toFixed(2) : 0, D = n ? V.lt_wide + hole + 12 : 15, y = V.lt_wide, marks = [], names = [['Strip', col], ['Marks', '#2f8f45']]; if (P.mark !== 'none') { const my = n ? y + hole - 0.6 * step : D - 5, ty = n ? y + 0.5 * step + 0.06 * step : D - 5; marks.push(p3dCircle(5, my, 1.5, T), [[width - 7.6, ty - 0.5], [width - 5, ty - 0.5], [width - 5, ty - 1.8], [width - 2.4, ty], [width - 5, ty + 1.8], [width - 5, ty + 0.5], [width - 7.6, ty + 0.5]]); }
          const text = n ? `${n} ${I18N.T(n === 1 ? 'line' : 'lines')}` : I18N.T('Put this edge under the line.'), loops = lp3Word(text, 0, 0, width - 30, 5, V); if (loops.length) { const box = mkBox(loops); marks.push(...p3bMove(loops, n ? 10 - box.x0 : width / 2, n ? D - 6 : D - 8)); }
          const shapes = [{ rings: [p3bRect(0, 0, width, D, 2.6, T)], fill: p3bFill([0, high, 0]) }, { rings: marks, fill: lt3Mark(V, 1) }]; if (n) shapes.push({ rings: [p3bRect(10, y, width - 20, hole)], fill: () => [] }); return lp3Built(p3bBuild(shapes, names, T), 'Strip');
        });
        notes.push(`For lines ${p3dMm(step)} mm apart. Measure your book first: from one line to the next.`); return Object.assign(lp3Lay(parts, { notes, quiet: true }), { info2: { step, list } });
      }
    });

    /* ======================== cutters from outlines ======================== */
    // i18n-skip-start: the names are those of the sheet, translated there
    const LT3_PICKS = [['Egg', 'Egg'], ['Pumpkin', 'Pumpkin'], ['Shirt', 'T-shirt, front'], ['Shirtback', 'T-shirt, back'], ['Tie', 'Tie'], ['Car', 'Car, side and front'], ['Helmet', 'Football helmet'], ['Mask', 'Goalie mask'], ['Tree', 'Bare tree'], ['Mitten', 'Mitten'], ['Sneaker', 'Sneaker'], ['Skateboard', 'Skateboard, underside'], ['Snowboard', 'Snowboard'], ['Kite', 'Kite'], ['Cup', 'Mug'], ['Cap', 'Cap'], ['Toque', 'Toque'], ['Guitar', 'Guitar'], ['Butterfly', 'Butterfly'], ['Backpack', 'Backpack'], ['Phone', 'Phone case'], ['Planet', 'Planet'], ['Circle', 'Circle'], ['Square', 'Square']];
    // i18n-skip-end
    lp3Own('design-your-own', {
      size: 'Longest side of the shape (mm)', span: [25, 200], kinds: [['cutter', 'Cutter for clay or dough'], ['template', 'Template to draw round']], wide: (P, V) => (V && V.kind === 'template' ? 120 : 80),
      picks: P => { const own = LT3_PICKS.filter(([key]) => P['pick' + key]); return own.length ? own : [LT3_PICKS[0]]; },
      settings: [{ k: 'lt_blade', label: 'Height of the cutter (mm)', t: 'range', def: 12, min: 6, max: 30, step: 1, on: V => V.kind !== 'template', tip: 'A little more than the dough or clay is thick.' }, { k: 'lt_edge', label: 'Thickness of the cutting edge (mm)', t: 'range', def: 0.8, min: 0.4, max: 2, step: 0.1, on: V => V.kind !== 'template', tip: 'Two lines of the nozzle, 0.8 mm, cut well and hold. The wall is thicker near the rim.' }, { k: 'lt_soft', label: 'Smooth small corners (mm)', t: 'range', def: 1.5, min: 0, max: 5, step: 0.5, tip: 'Rounds corners and fills narrow gaps, where dough would stick or tear.' }, Object.assign(lp3Set('high', 2, 1.2, 6), { label: 'Thickness of the rim or template (mm)' }), lp3Set('bed')],
      outline(P, key, size, soft, tol) {
        const own = Object.assign({}, P, { per: '1', guide: 'none', lines: '0', name: false, titleSet: false, own: false, tell: false, words: '' }); LT3_PICKS.forEach(([one]) => { own['pick' + one] = one === key; }); own.pickBag = false; const got = lp3Page('design-your-own', own), rings = [...got.fills.map(one => one.pts), ...got.lines.filter(one => one.closed && one.w > 0.4).map(one => one.pts)].filter(ring => ring.length > 2 && Math.abs(mkArea(ring)) > 60); if (!rings.length) return [];
        const loops = rings.map(ring => { const up = ring.map(p => [p[0], -p[1]]); return mkArea(up) > 0 ? up : up.reverse(); }), all = lt3Outer(lp3Union(loops, tol)), big = Math.max(...all.map(ring => mkArea(ring))), main = all.filter(ring => mkArea(ring) > 0.12 * big), box = mkBox(main), s = size / Math.max(box.w, box.h), at = main.map(ring => ring.map(p => [(p[0] - box.x0) * s, (p[1] - box.y0) * s]));
        return at.map(ring => { if (!(soft > 0)) return ring; const o = { round: true, tol, minArea: 1 }, wide = makeOffset(ring, -soft, o)[0], back = wide && makeOffset(wide, 2 * soft, o).sort((p, q) => mkArea(q) - mkArea(p))[0], out = back && makeOffset(back, -soft, o)[0]; return out || ring; });
      },
      make(P, V, width, notes) {
        const T = Math.max(0.03, V.tol), rim = Math.max(V.lp_high, V.thin), cutter = V.kind !== 'template', parts = [], edge = Math.max(V.lt_edge, V.thin * 0.99 > V.lt_edge ? V.thin : V.lt_edge);
        this.picks(P).forEach(([key, name]) => this.outline(P, key, width, V.lt_soft, T).forEach(ring => {
          if (!cutter) { parts.push(lp3Slab([ring], { high: rim, edge: 'sharp', tol: T, name, col: '#8fc9a6' })); return; }
          const turned = ring.map(p => [-p[0], p[1]]).reverse(), grow = d => makeOffset(turned, -d, { round: true, tol: T })[0], shapes = [{ rings: [grow(edge + 3.4)], fill: p3bFill([0, rim, 0]) }, { rings: [grow(edge + 0.8)], fill: p3bFill([0, rim + 0.35 * (V.lt_blade - rim), 0]) }, { rings: [grow(edge)], fill: p3bFill([0, V.lt_blade, 0]) }, { rings: [turned], fill: () => [] }]; parts.push(lp3Built(p3bBuild(shapes, [[name, '#e07b39']], T), name));
        }));
        if (!parts.length) return { none: 'This could not be made from this drawing.' }; if (P.pickBag) notes.push('The gift bag is a sheet to fold, so it is left out here.');
        if (cutter) notes.push('The cutter is mirrored on the bed: turned over, with the rim on top, it cuts the shape as the sheet shows it.', 'Printed plastic is not safe with food for long: dough hides in the lines and the cutter is hard to clean. For cookies, lay cling film between, use it once, or keep it for clay.'); return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed, quiet: true }), { info2: { edge, picks: this.picks(P).length } });
      }
    });
