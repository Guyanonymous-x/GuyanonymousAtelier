    /**
     * ============================================================================
     * V11 3D PRINT, THINGS TO FEEL: braille labels, charts and reading, braille cell with loose dots, raised lines, grid, games and maps, boards with grooves to trace
     *
     * The braille is the braille of the sheet itself (brTranslate, the braille pages of the sheet, or its drawing) and keeps its real size, whatever the size of the plate.
     * Dots are domes. Two heights, by use:
     *   sign    1.6 mm wide, 0.8 mm high. Braille Literacy Canada, Accessible Signage Guidelines 2024, 2.1: base 1.5 to 1.6, height 0.6 to 0.9, dot to dot 2.3 to 2.5, cell to cell
     *           6.1 to 7.6, line to line 10 to 10.2, radius of the dome 0.75 to 0.80 mm; the same numbers in ICC/ANSI A117.1 (https://www.brailleauthority.org/node/63)
     *           https://www.brailleliteracycanada.ca/storage/standards/BLC%20Accessible%20Signage%20Guidelines%202024.pdf
     *   paper   1.44 mm wide, 0.5 mm high. UKAAF B008: base 1.5 +/- 0.25, height 0.5 +/- 0.1, dot to dot 2.5
     *           https://www.ukaaf.org/wp-content/uploads/2020/03/Braille-Standard-Dimensions.pdf
     * Printed standing up: readers were faster with dots printed at 75 and 90 degrees than with flat ones, and preferred them (Puerta and others, CHI 2024,
     *   https://doi.org/10.1145/3613904.3642719)
     *
     *   lu3Relief(o)           a plate with things on it and in it, as one closed body: { name, bodies, single, dots } or null
     *     outline  [ring, hole ...]; high; edge, foot: bevels above and below, mm; tol; name, col
     *     steps    [{ levels: [[loops, z] ...], name, col }]: from the top of the plate (first z = high) inwards, each level inside the one before or the same loops
     *              (then an upright wall). With col, a raised step is a body of its own
     *     domes    [{ x, y, r, h }]: r of the foot, h the height
     *   lu3Ridge, lu3Groove    levels of raised lines with a round top, and of grooves with a round floor, from lines and areas
     *   lu3Cell, lu3Row        the domes of one braille cell, and of a row of them
     *   lu3Read(id, P, page)   the drawing of a sheet: lines, fills, texts, y down
     * Names that start with lu3 belong to this file. See -9pieces.js for lp3Own, lp3Set, lp3Lay, lp3Word.
     * ============================================================================
     */
    // As lp3Own; words of the sheet, and texts that still stand as they were given, are in the language of the sheet, as on the page
    // codes: the text settings are lists of code words (circle, zig), which stay English
    function lu3Own(id, R) {
      const tpl = () => TEMPLATES.find(one => one.id === id), typed = P => { const sheet = tpl(); if (R.codes || (sheet.lang && sheet.lang !== 'en')) return P; const Q = Object.assign({}, P); sheet.params.forEach(p => { if (p.type === 'text' && typeof p.def === 'string' && p.def && P[p.k] === p.def) Q[p.k] = I18N.asTyped(p.def); }); return Q; };
      const said = (V, go) => I18N.withLang((V && V.lang) || tpl().lang || I18N.lang, go), wrap = what => (typeof what === 'function' ? (P, V) => said(V, () => what(typed(P), V || {})) : what);
      lp3Own(id, Object.assign({}, R, { settings: wrap(R.settings), wide: wrap(R.wide), make: (P, V, width, notes) => said(V, () => R.make(typed(P), V, width, notes)) }));
    }
    /* ======================== the plate ======================== */
    // A ring of whole numbers without spikes: places where it runs back over itself
    function lu3Tidy(ring) {
      const out = ring ? ring.slice() : []; for (let i = 0; i < out.length && out.length > 2;) { const n = out.length, a = out[(i + n - 1) % n], b = out[i], c = out[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], u = c[0] - b[0], v = c[1] - b[1]; if ((!u && !v) || (x * v === y * u && x * u + y * v < 0)) { out.splice(i, 1); i = Math.max(0, i - 2); } else i++; }
      return out.length > 2 ? out : null;
    }
    function lu3Relief(o) {
      const U = P3D_UNIT, { high, tol, domes = [] } = o, base = o.outline.map(p3sRing); if (!base.length || base.some(ring => !ring)) return null;
      const rings = base.map((ring, i) => ((mkArea(ring) > 0) === (i === 0) ? ring : ring.slice().reverse())), whole = loops => loops.map(ring => lu3Tidy(p3sRing(ring))).filter(Boolean);
      const inner = d => { if (!(d > 0.05)) return null; const got = rings.map(ring => lp3Inset(ring, d * U)); return got.every(Boolean) ? got.map(ring => ring.map(p => p.map(Math.round))) : null; };
      const b = Math.min(o.edge || 0, high / 3), f = Math.min(o.foot || 0, high / 4), top = inner(b), low = inner(f), steps = (o.steps || []).map(one => ({ name: one.name, col: one.col, levels: one.levels.reduce((list, [loops, z], i) => { const same = i && loops === one.levels[i - 1][0] ? list[list.length - 1][0] : whole(loops); if (same.length) list.push([same, z]); return list; }, []) })).filter(one => one.levels.length > 1);
      // so many sides that the dome is true to tol, but never so many that a page full of dots is too much for a slicer
      const big = domes.reduce((best, one) => Math.max(best, one.r), 0.1), most = 280000 / Math.max(1, domes.length), n0 = Math.max(16, Math.ceil(Math.PI / Math.acos(1 - Math.min(0.5, tol / big)))), m0 = Math.max(6, Math.ceil(n0 / 4)), less = Math.min(1, Math.sqrt(most / (2 * n0 * m0))), sides = Math.max(16, Math.round(n0 * less)), many = Math.max(6, Math.round(m0 * less));
      const build = mode => {      // 'all'; 'base' without the bodies of their own; or the number of a step: only that one
        const pts = [], tri = []; let ok = true;
        const put = (loops, z) => loops.map(ring => { const at = pts.length / 3; ring.forEach(p => pts.push(p[0], p[1], Math.round(z * U))); return ring.map((_, i) => at + i); }), back = loops => loops.map(ring => ring.slice().reverse());
        const face = (loops, up) => { if (!p3sFill(pts, up ? loops : back(loops), [0, 0, up ? 1 : -1], tri)) ok = false; }, wall = (under, over) => under.forEach((ring, k) => ring.forEach((v, i) => { const j = (i + 1) % ring.length; tri.push(v, ring[j], over[k][j], v, over[k][j], over[k][i]); }));
        const climb = (levels, now) => { for (let i = 1; i < levels.length; i++) { const [loops, z] = levels[i], next = put(loops, z); if (loops === levels[i - 1][0]) { if (z > levels[i - 1][1]) wall(now, next); else wall(back(next), back(now)); } else face([...now, ...back(next)], true); now = next; } face(now, true); };
        if (typeof mode === 'number') { const { levels } = steps[mode], from = put(levels[0][0], levels[0][1]); face(from, false); climb(levels, from); return ok ? p3sGood({ pts, tri }) : null; }
        let now = put(low || rings, 0); face(now, false); if (low) { const next = put(rings, f); wall(now, next); now = next; }
        const rim = put(rings, top ? high - b : high); wall(now, rim); now = rim; if (top) { const next = put(top, high); wall(now, next); now = next; }
        const open = now.slice(), later = []; steps.forEach(one => { if (mode === 'base' && one.col) return; const from = put(one.levels[0][0], one.levels[0][1]); open.push(...back(from)); later.push(() => climb(one.levels, from)); });
        domes.forEach(({ x, y, r, h }) => {
          const ball = (r * r + h * h) / (2 * h), far = h < r ? Math.asin(Math.min(1, r / ball)) : Math.PI / 2, ring = (a, z) => { const at = pts.length / 3, wide = ball * Math.sin(a); for (let i = 0; i < sides; i++) pts.push(Math.round((x + wide * Math.cos(TAU * i / sides)) * U), Math.round((y + wide * Math.sin(TAU * i / sides)) * U), Math.round(z * U)); return Array.from({ length: sides }, (_, i) => at + i); };
          let last = ring(far, high); open.push(last.slice().reverse());
          for (let k = 1; k < many; k++) { const a = far * (1 - k / many), next = ring(a, high + h - ball + ball * Math.cos(a)); wall([last], [next]); last = next; }
          const tip = pts.length / 3; pts.push(Math.round(x * U), Math.round(y * U), Math.round((high + h) * U)); last.forEach((v, i) => tri.push(v, last[(i + 1) % sides], tip));
        });
        later.forEach(go => go()); face(open, true); return ok ? p3sGood({ pts, tri }) : null;
      };
      const own = steps.map((one, i) => i).filter(i => steps[i].col), single = build('all'); if (!single) return null;
      const bodies = own.length ? [{ name: o.name, col: o.col, mesh: build('base') }, ...own.map(i => ({ name: steps[i].name, col: steps[i].col, mesh: build(i) }))] : [{ name: o.name, col: o.col, mesh: single }]; if (bodies.some(one => !one.mesh)) return null;
      return { name: o.name, bodies, single, dots: domes, sides, many };
    }
    // Where round ends of lines meet, two corners can fall on one place of the grid of 0.001 mm. A line that is a few hundredths of a millimetre wider or narrower gets past it
    const lu3Firm = make => [0, 0.013, -0.017, 0.029, -0.031, 0.043].reduce((got, more) => got || make(more), null);
    // Letters whose parts just touch, such as an e and its accent, are made a few hundredths of a millimetre fatter until they are clean
    function lu3Safe(loops) {
      const clean = list => { const pts = [], rings = list.map(ring => lu3Tidy(p3sRing(ring))).filter(Boolean).map(ring => ring.map(p => { pts.push(p[0], p[1], 0); return pts.length / 3 - 1; })); const seen = new Set(); for (let v = 0; v < pts.length; v += 3) seen.add(pts[v] + ' ' + pts[v + 1]); return !rings.length || (seen.size === pts.length / 3 && p3sFill(pts, rings, [0, 0, 1], [])); };
      for (const more of [0, 0.013, 0.029, 0.05, 0.08]) { const list = more ? lp3Union(lp3Union(loops, 0.01).flatMap(area => makeOffset(area[0], -more, { holes: area.slice(1), tol: 0.01 })), 0.01).flat() : loops; if (clean(list)) return list; } return loops;
    }
    // Letters or signs on the plate or in it: upright walls. Nothing when there are none
    const lu3Sunk = (raw, high, deep) => { const loops = lu3Safe(raw); return loops.length ? [{ levels: [[loops, high], [loops, high - deep]] }] : []; }, lu3Up = (raw, high, tall, name, col) => { const loops = lu3Safe(raw); return loops.length ? [{ levels: [[loops, high], [loops, high + tall]], name, col }] : []; };
    // The print beside the braille, as the setting says
    const lu3Ink = (loops, high, V) => { const d = V.lu_print === 'raised' ? 0.8 : Math.min(0.6, high - V.thin); return V.lu_print === 'raised' ? lu3Up(loops, high, d, 'Print letters', '#222222') : V.lu_print === 'none' || d < 0.15 ? [] : lu3Sunk(loops, high, d); };
    // A closed or open line of width w with round ends and corners
    function lu3Stroke(line, w, tol) { const list = line.filter((p, i) => !i || Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) > 1e-3); return list.length < 2 ? p3dCircle(line[0][0], line[0][1], w / 2, tol) : p3dShift(list.concat(list.slice(1, -1).reverse()), w / 2, tol).pts.reverse(); }
    // A line cut at its corners. Each piece has round ends, so every corner is as round as a fingertip leaves it
    function lu3Bits(pts) {
      const out = [[pts[0]]]; for (let i = 1; i < pts.length; i++) { const p = pts[i], a = pts[i - 1], b = pts[i + 1]; out[out.length - 1].push(p); if (b && (b[0] - p[0]) * (p[0] - a[0]) + (b[1] - p[1]) * (p[1] - a[1]) < 0.8 * Math.hypot(b[0] - p[0], b[1] - p[1]) * Math.hypot(p[0] - a[0], p[1] - a[1])) out.push([p]); }
      return out;
    }
    // shapes: { strokes: [{ pts, w }], areas: [[outline, hole ...]] }, all made narrower by d on every side and joined
    function lu3Inside(shapes, d, tol) {
      const rings = (shapes.strokes || []).filter(one => one.w - 2 * d > 0.02).flatMap(one => lu3Bits(one.pts).map(pts => lu3Stroke(pts, one.w - 2 * d, tol))).concat((shapes.areas || []).flatMap(area => (d > 0 ? makeOffset(area[0], d, { holes: area.slice(1), minArea: 0.01, tol }) : area)));
      return rings.length ? lp3Union(rings, tol).flat().filter(ring => Math.abs(mkArea(ring)) > 0.02) : [];
    }
    /** Raised lines and areas with a round edge: h high; the rounding goes in as far as the narrowest line allows. shapes as in lu3Inside, above a top at high */
    function lu3Ridge(shapes, high, h, tol) {
      const least = Math.min(...(shapes.strokes || []).map(one => one.w), 9), e = Math.max(0.1, Math.min(0.9 * least / 2, h)), foot = lu3Inside(shapes, 0, tol), list = [[foot, high], [foot, high + 0.3 * h]];
      [25, 45, 65, 90].forEach(deg => list.push([lu3Inside(shapes, e * (1 - Math.cos(deg * DEG)), tol), high + h * (0.3 + 0.7 * Math.sin(deg * DEG))])); return { levels: list.filter(([loops]) => loops.length) };
    }
    /** A groove along lines: w wide at the top, deep in the middle, with a round floor and a rounded rim. The floor is a circle, true to 0.02 mm or better */
    function lu3Groove(lines, w, deep, high, tol) {
      const half = w / 2, phi = 2 * Math.atan(deep / half), sum = half / Math.sin(phi), rim = Math.min(0.3 * sum, Math.max(0.4, 0.12 * w)), floor = sum - rim, near = Math.max(tol, 0.015), shapes = { strokes: lines.map(pts => ({ pts, w })) }, list = [];
      const one = Math.max(3, Math.min(6, Math.ceil(phi / (2 * Math.acos(1 - Math.min(0.5, near / rim)))))), flat = Math.acos(1 - Math.min(0.5, near / floor)), two = Math.max(5, Math.min(14, Math.ceil((phi - flat) / (2 * flat))));
      for (let i = 0; i <= one; i++) { const a = phi * i / one; list.push([half - rim * Math.sin(a), rim * (1 - Math.cos(a))]); }
      for (let i = 1; i <= two; i++) { const a = phi + (flat - phi) * i / two; list.push([floor * Math.sin(a), i === two ? deep : deep - floor * (1 - Math.cos(a))]); }
      return { levels: list.map(([t, d]) => [lu3Inside(shapes, half - t, tol), high - d]).filter(([loops]) => loops.length) };
    }
    // Turned up on its lower edge: the top of the plate looks to the front
    const lu3Stand = part => { const turn = mesh => ({ pts: mesh.pts.map((v, i, all) => (i % 3 === 0 ? v : i % 3 === 1 ? -all[i + 1] : all[i - 1])), tri: mesh.tri }); return part && Object.assign({}, part, { bodies: part.bodies.map(one => Object.assign({}, one, { mesh: turn(one.mesh) })), single: turn(part.single) }); };
    // A plate w x d with its lower left corner at 0, 0. cut: the upper right corner is cut off by that much
    function lu3Rect(w, d, r, tol, cut) { const ring = p3bRect(0, 0, w, d, r, tol); if (!cut) return ring; const out = ring.filter(p => !(p[0] > w - r - 1e-6 && p[1] > d - r - 1e-6)), at = out.findIndex(p => p[1] > d / 2), i = at < 0 ? out.length : at; return out.slice(0, i).concat([[w, d - cut], [w - cut, d]], out.slice(i)); }

    /* ======================== braille ======================== */
    const lu3Dot = (V, s) => (V.lu_dots === 'paper' ? { r: BR_REAL.r * s, h: 0.5 * Math.min(1.6, s) } : { r: 0.8 * s, h: 0.8 * Math.min(1.6, s) });
    // x, y: the middle of dot 1; y up. s: 1 = real size
    function lu3Cell(mask, x, y, s, V) { const dot = lu3Dot(V, s), out = []; for (let d = 0; d < 6; d++) if (mask & (1 << d)) out.push(Object.assign({ x: x + (d >= 3 ? BR_REAL.p * s : 0), y: y - (d % 3) * BR_REAL.p * s }, dot)); return out; }
    const lu3Row = (cells, x, y, s, V) => cells.flatMap((mask, i) => lu3Cell(mask, x + i * BR_REAL.cell * s, y, s, V));
    // From the middle of dot 1 of the first cell to the last dot
    const lu3Long = (n, s) => ((n - 1) * BR_REAL.cell + BR_REAL.p) * s;
    // The settings that these sheets share
    function lu3Set(what, more) {
      const list = {
        dots: { k: 'lu_dots', label: 'Height of the dots', t: 'sel', def: 'sign', opts: [['sign', 'As on signs, 0.8 mm'], ['paper', 'As on paper, 0.5 mm']], tip: 'Dots of 0.8 mm last longer and are easy to find. Dots of 0.5 mm feel like the braille of a book.' },
        print: { k: 'lu_print', label: 'Print letters beside the braille', t: 'sel', def: 'sunk', opts: [['sunk', 'Sunk into the top'], ['raised', 'Raised, in a second colour'], ['none', 'None']], tip: 'For people who see. Sunk letters do not disturb the finger that reads the braille.' },
        size: { k: 'lu_size', label: 'Size of the braille', t: 'sel', def: 'real', opts: [['real', 'Real size'], ['sheet', 'As large as on the sheet']], tip: 'Only the real size can be read well with a finger. Larger cells are for looking and for learning the places of the dots.' },
        high: Object.assign(lp3Set('high', 2, 1.2, 6), { label: 'Thickness of the plate (mm)', tip: 'Without the dots. Two millimetres are stiff enough. A plate that is printed standing needs 2.4 mm or more.' }),
        space: { k: 'lu_space', label: 'Edge round the braille (mm)', t: 'range', def: 5, min: 3, max: 15, step: 0.5, tip: 'Free space between the dots and the edge of the plate, so that a finger finds every dot.' }
      };
      return Object.assign({}, list[what], more);
    }
    const LU3_REAL = 'The braille has the dots of the sheet and always its real size: 2.5 mm between dots, 6.2 mm from cell to cell. A larger plate does not make it larger.', LU3_FEEL = 'Feel every dot with a finger. Take off threads and rough spots with fine sandpaper. Layers of 0.12 mm or less make rounder dots.';
    function lu3Notes(V, notes, s, stands) {
      if (s === 1) notes.push(LU3_REAL, V.lu_dots === 'paper' ? 'The dots are 1.44 mm wide and 0.5 mm high, about as on paper.' : 'The dots are 1.6 mm wide and 0.8 mm high. This lies within the measures that Braille Literacy Canada gives for signs (2024). For a sign in a public place, check its other rules too.');
      else notes.push({ text: 'This braille is larger than the real size. It is good for learning the dots, but not for reading with a finger.', kind: 'warn' });
      notes.push(LU3_FEEL, stands ? 'The plate stands on its lower edge: use a brim. In a study of 2024, people read dots that were printed standing up faster, and liked them better than dots printed flat.' : 'Dots that are printed standing up are smoother and were read faster in a study of 2024. There is a choice for that above.');
    }
    // Signs that the braille of the sheet leaves out
    function lu3Missing(text, notes, how) {
      const lost = [...new Set(Array.from(String(text).normalize('NFC')).filter(sign => !brKnown(sign, how)))]; if (lost.length) notes.push({ text: `The braille of this sheet has no dots for: ${lost.join(' ')}. They are missing on the print too. Write the word another way, or ask someone who reads braille.`, kind: 'warn' });
      const plain = how && how !== 'en' ? [...new Set(Array.from(String(text).normalize('NFC')).filter(sign => BR_LANGS.plain(sign, how)))] : []; if (plain.length) notes.push({ text: `This braille writes these letters without their accents: ${plain.join(' ')}.`, kind: 'warn' });
    }

    /* ---------------- what is on a page of a sheet ---------------- */
    const lu3Pages = new Map();
    function lu3Read(id, P, page) {
      const key = [id, page || 0, I18N.cur, JSON.stringify(P)].join('|'); if (lu3Pages.has(key)) return lu3Pages.get(key); const tpl = TEMPLATES.find(one => one.id === id), rec = new MakeRecorder(); let got = { lines: [], fills: [], texts: [] };
      try { drawPaperPage(rec, tpl, P, page || 0, {}); got = mkRead(rec.ops, 0.005); got.texts = rec.ops.filter(op => op.t === 'text' && op.str.trim()).map(op => ({ text: op.str, x: op.x, y: op.y, size: op.size, bold: /^(bold|[6-9]00)/.test(op.font || ''), align: op.align })); } catch (err) { console.error(err); }
      if (lu3Pages.size > 30) lu3Pages.clear(); lu3Pages.set(key, got); return got;
    }
    const lu3Black = col => col === '#000000';
    // A round thing in the drawing: { x, y, r } or null
    function lu3Round(pts) { const b = mkBox([pts]), r = (b.w + b.h) / 4; return pts.length > 7 && Math.abs(b.w - b.h) < 0.02 * r + 0.01 && Math.abs(Math.abs(mkArea(pts)) / (Math.PI * r * r) - 1) < 0.05 ? { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, r } : null; }
    // Braille cells of a drawing in which the empty places are shown too: [{ x, y, mask }], x and y of dot 1. p: from dot to dot
    function lu3Cells(cap, p) {
      const spots = cap.fills.map(one => [one.pts, lu3Black(one.col)]).concat(cap.lines.filter(one => one.closed && one.w < 0.4).map(one => [one.pts, false])).map(([pts, on]) => Object.assign({ on }, lu3Round(pts))).filter(one => one.r > 0.05 && one.r < 0.33 * p), left = new Set(spots), out = [], near = (x, y) => { for (const one of left) if (Math.abs(one.x - x) < 0.12 * p && Math.abs(one.y - y) < 0.12 * p) return one; return null; };
      spots.sort((one, two) => one.x - two.x || one.y - two.y).forEach(first => { if (!left.has(first)) return; const six = [0, 1, 2, 3, 4, 5].map(d => near(first.x + (d >= 3 ? p : 0), first.y + (d % 3) * p)); if (six.some(one => !one)) return; six.forEach(one => left.delete(one)); out.push({ x: first.x, y: first.y, mask: six.reduce((sum, one, d) => sum | (one.on ? 1 << d : 0), 0) }); });
      return out;
    }

    /* ======================== labels ======================== */
    const LU3_LABELS = { l1: [63.5, 38.1], l2: [99.1, 38.1], l3: [50.8, 25.4], l4: [101.6, 33.8], strip: [100, 15] };
    const lu3Words = text => [...new Set(String(text || '').split(/[,\n]+/).map(one => one.trim()).filter(Boolean))];
    const lu3Of = (word, two, how) => brTranslate(word, two && (!how || how === 'en'), how).flatMap((part, i) => (i ? [0] : []).concat(part.cells));
    lu3Own('braille-labels', {
      size: 'Width of a label (mm)', span: [20, 214], kinds: [['flat', 'Labels, printed lying down'], ['stand', 'Labels, printed standing up: smoother dots']], wide: P => (LU3_LABELS[P.labelSize] || LU3_LABELS.l1)[0],
      settings: P => [lu3Set('dots'), lu3Set('print', { def: P.labelPrint === false ? 'none' : 'sunk' }), lu3Set('high'), { k: 'lu_hole', label: 'Holes', t: 'sel', def: 'none', opts: [['none', 'None'], ['one', 'One, for a ring or a nail'], ['two', 'One at each end, for screws']], tip: 'A hole makes the label 9 mm longer, so that it stays clear of the braille.' }, { k: 'lu_bore', label: 'Width of the holes (mm)', t: 'range', def: 4, min: 2, max: 6, step: 0.2, on: V => V.lu_hole !== 'none', tip: 'For a key ring 4 mm, for a screw 0.3 mm more than the screw.' }, lp3Set('many', 1, 1, 12), lp3Set('bed')],
      make(P, V, width, notes) {
        const how = brHow(P), words = lu3Words(brFirst(P, 'labelWords', 'Salt, Pepper, Sugar, Flour, Rice, Tea, Coffee, Pasta')), depth = (LU3_LABELS[P.labelSize] || LU3_LABELS.l1)[1], high = Math.max(V.lp_high, V.thin), parts = [], info = [], more = V.lu_hole === 'none' ? 0 : 9, both = V.lu_hole === 'two', T = V.tol; let long = 0, flat = 0; if (!words.length) return { none: 'There are no words. Write some in the settings of the sheet.' };
        words.forEach(word => {
          const cells = lu3Of(word, P.labelG2, how); if (!cells.some(Boolean)) { flat++; return; } const run = lu3Long(cells.length, 1), body = Math.max(width, run + 10), W = body + more * (both ? 2 : 1), D = depth; if (body > width + 0.01) long++;
          const print = V.lu_print !== 'none' && D >= 22, x0 = more + (body - run) / 2, y1 = D / 2 + (print ? 5 : 2.5), size = Math.min(8, y1 - 5 - 3.4 - 3), ink = print ? lp3Word(word, more + body / 2, y1 - 5 - 3.4 - size / 2, body - 8, size, V) : [];
          const holes = more ? [[5.5, D / 2], ...(both ? [[W - 5.5, D / 2]] : [])].map(([x, y]) => p3dCircle(x, y, V.lu_bore / 2, T)) : [], domes = lu3Row(cells, x0, y1, 1, V), part = lu3Relief({ outline: [lu3Rect(W, D, V.kind === 'stand' ? 0.8 : 3, T), ...holes.map(p3bHole)], high, edge: 0.4, foot: V.kind === 'stand' ? 0.3 : 0, tol: T, name: 'Label', col: '#f4f1e8', domes, steps: lu3Ink(ink, high, V) });
          info.push({ word, cells, x0, y1, W, D }); parts.push(...lp3Many(V.kind === 'stand' ? lu3Stand(part) : part, V.lp_many));
        });
        if (!parts.length) return { none: 'None of these words has a sign in the braille of this sheet.' };
        lu3Missing(words.join(' '), notes, how); if (long) notes.push('A word that is too long for the label got a longer label.'); if (V.lu_print !== 'none' && depth < 22) notes.push('This label has no room for print letters under the braille.'); if (V.kind === 'stand' && high < 2.4) notes.push('A plate that is printed standing needs 2.4 mm or more, or it shakes.'); lu3Notes(V, notes, 1, V.kind === 'stand');
        return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed }), { info2: { labels: info, high } });
      }
    });

    /* ======================== charts: a print sign with its cell ======================== */
    /**
     * lu3Chart(items, o, V, notes) -> parts. items: [{ text, cells }]; o: { across, width, s, label }: boxes in rows, on plates of at most 200 mm. Rows are filled as on the sheet
     */
    function lu3Chart(items, o, V, notes) {
      const { s } = o, high = Math.max(V.lp_high, V.thin), most = Math.max(...items.map(one => one.cells.length)), least = lu3Long(most, s) + 5 + 2 * s, wide = Math.max(o.width - 6, 1), show = V.lu_print !== 'none', known = new Map();
      // The letters of a sign in a box this wide, in the largest size that fits; traced once
      const word = (one, room) => { const key = one.text + '|' + room; if (!known.has(key)) known.set(key, (Array.from(one.text).length > 2 ? [4.4, 3.8, 3.2] : [7, 5]).reduce((got, h) => (got.length ? got : lt3Lines(one.text, 0, 0, room, h, V)), [])); return known.get(key); };
      // As many columns as wished, but fewer when a printed word would have no room: down to half of them
      const mostAcross = Math.max(1, Math.min(o.across, Math.floor(wide / least))); let across = mostAcross;
      if (show) { let left = items; for (let n = mostAcross; n >= Math.ceil(mostAcross / 2); n--) { left = left.filter(one => !word(one, wide / n - 2.4).length); if (!left.length) { across = n; break; } } }
      const box = wide / across, tall = !show ? 0 : items.some(one => /\S \S/.test(one.text)) ? 12 : 8, row = tall + (show ? 4 : 5) + (5 * s + 1.6 * s) + (show ? 5 : 3), per = Math.max(1, Math.floor((200 - 6) / row)), rows = Math.ceil(items.length / across), parts = [], places = []; let lost = 0;
      if (across < o.across) notes.push(`There is room for ${across} signs side by side. A wider plate has room for more.`);
      for (let from = 0; from < rows; from += per) {
        const mine = items.slice(from * across, (from + per) * across), lines = Math.ceil(mine.length / across), W = 6 + across * box, D = 6 + lines * row, domes = [], ink = [];
        mine.forEach((one, i) => { const x = 3 + (i % across + 0.5) * box, y = D - 3 - Math.floor(i / across) * row, run = lu3Long(one.cells.length, s), x0 = x - run / 2, y1 = y - (show ? 2 + tall + 2 : 2) - 0.8 * s; domes.push(...lu3Row(one.cells, x0, y1, s, V)); places.push({ text: one.text, cells: one.cells, x: x0, y: y1, plate: parts.length }); if (show) { const loops = word(one, box - 2.4).map(ring => ring.map(p => [p[0] + x, p[1] + y - 2 - tall / 2])); if (loops.length) ink.push(...loops); else lost++; } });
        parts.push(lu3Relief({ outline: [lu3Rect(W, D, 3, V.tol, 6)], high, edge: 0.4, tol: V.tol, name: 'Braille chart', col: '#f4f1e8', domes, steps: lu3Ink(ink, high, V) }));
      }
      if (lost) notes.push('Some print letters have no room at this size, so they were left out.'); return { parts, places, across, box, row };
    }
    const LU3_CORNER = 'The cut corner is at the upper right, so that fingers find which way is up.', lu3ChartSet = [lu3Set('dots', { def: 'paper' }), lu3Set('print'), lu3Set('size'), lu3Set('high'), lp3Set('bed')], lu3ChartKinds = [['flat', 'Chart, printed lying down'], ['stand', 'Chart, printed standing up: smoother dots']];
    function lu3ChartDone(made, V, notes, s) { if (V.kind === 'stand' && V.lp_high < 2.4) notes.push('A plate that is printed standing needs 2.4 mm or more, or it shakes.'); lu3Notes(V, notes, s, V.kind === 'stand'); notes.push(LU3_CORNER); const parts = V.kind === 'stand' ? made.parts.map(lu3Stand) : made.parts; return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed }), { info2: made }); }
    lu3Own('braille-alphabet', {
      size: 'Width of the plate (mm)', span: [40, 214], kinds: lu3ChartKinds, settings: lu3ChartSet, wide: (P, V) => { const s = V.lu_size === 'sheet' ? +P.brScale || 1 : 1; return Math.round(Math.min(214, Math.max(+P.chartCols || 6, 1) * Math.max(18, (P.chartSet === 'letters' ? 9 : 17) * s) + 6)); },
      make(P, V, width, notes) { const s = V.lu_size === 'sheet' ? +P.brScale || 1 : 1, items = brChartItems(P).map(([text, cells]) => ({ text: text.length > 1 ? I18N.T(text) : text, cells })); return lu3ChartDone(lu3Chart(items, { across: +P.chartCols || 6, width, s }, V, notes), V, notes, s); }
    });
    // The signs of the Nemeth chart, read from its drawing: the braille in a row and the bold words after it
    function lu3Nemeth(P) {
      const s = 3, cap = lu3Read('nemeth-chart', Object.assign({}, P, { nmScale: s, nmEmpty: true, nmDots: false, page: 'Custom', cw: 220, ch: 900, orient: 'portrait' }), 0), cells = lu3Cells(cap, 2.5 * s).sort((one, two) => one.x - two.x), out = [];
      cap.texts.filter(one => one.bold).forEach(label => { const mine = cells.filter(cell => Math.abs(cell.y + 2.5 * s - label.y) < 5 && cell.x < label.x), last = []; mine.reverse().every(cell => { const want = last.length ? last[last.length - 1].x - 6.2 * s : label.x; if (last.length ? Math.abs(cell.x - want) > 0.5 : want - cell.x > 12 * s) return false; last.push(cell); return true; }); if (last.length) out.push({ text: label.text, cells: last.reverse().map(cell => cell.mask), x: label.x, y: label.y }); });
      return out.sort((one, two) => one.x - two.x || one.y - two.y);
    }
    lu3Own('nemeth-chart', {
      size: 'Width of the plate (mm)', span: [60, 214], kinds: lu3ChartKinds, settings: lu3ChartSet, wide: (P, V) => (V.lu_size === 'sheet' ? 212 : 186),
      make(P, V, width, notes) { const s = V.lu_size === 'sheet' ? +P.nmScale || 1 : 1, items = lu3Nemeth(P); if (!items.length) return { none: P3S_FAIL }; notes.push('Nemeth code is for maths. Some of its signs need a space before and after them: ask your braille teacher.'); return lu3ChartDone(lu3Chart(items, { across: Math.max(1, Math.floor((width - 6) / (30 * Math.max(1, s * 0.8)))), width, s }, V, notes), V, notes, s); }
    });
    // The charts of the French braille sheet: each box has a bold sign with its cells under it
    const LU3_FRENCH = [['accents', 'Letters with accents'], ['basic', 'The letters a to z'], ['signs', 'Capitals, numbers and punctuation'], ['one', 'Words of one cell'], ['two', 'Words of two cells']];
    function lu3French(P, part) {
      const s = 2.4, only = Object.assign({}, P, { scale: '2.4', key: false }); ['accents', 'basic', 'signs', 'same', 'fill', 'read', 'one', 'two', 'pairs', 'groups'].forEach(id => { only[id] = id === part; });
      const tpl = TEMPLATES.find(one => one.id === 'french-braille'), out = []; for (let page = 0, n = pageCount(tpl, only); page < n; page++) {
        const cap = lu3Read('french-braille', only, page), cells = lu3Cells(cap, 2.5 * s).sort((one, two) => Math.round(one.y - two.y) || one.x - two.x), rows = []; cells.forEach(cell => { const last = rows[rows.length - 1], end = last && last[last.length - 1]; if (end && Math.abs(end.y - cell.y) < 0.5 && Math.abs(cell.x - end.x - 6.2 * s) < 0.5) last.push(cell); else rows.push([cell]); });
        rows.forEach(row => { const mid = (row[0].x + row[row.length - 1].x + 2.5 * s) / 2, y = row[0].y, near = cap.texts.filter(one => one.bold && y - one.y > 1 && y - one.y < 12 && Math.abs(one.x - mid) < 1.5)[0]; if (near) out.push({ text: near.text, cells: row.map(cell => cell.mask) }); });
      }
      return out;
    }
    lu3Own('french-braille', {
      size: 'Width of the plate (mm)', span: [60, 214], kinds: P => { const list = LU3_FRENCH.filter(([id]) => P[id]); return list.length ? list : [LU3_FRENCH[0]]; }, wide: (P, V) => (V.kind === 'two' ? 200 : 150),
      settings: [lu3Set('dots', { def: 'paper' }), lu3Set('print'), lu3Set('size'), { k: 'lu_way', label: 'How it is printed', t: 'sel', def: 'flat', opts: [['flat', 'Lying down'], ['stand', 'Standing up: smoother dots']], tip: 'Standing plates need a brim and take longer, but their dots are smoother.' }, lu3Set('high'), lp3Set('bed')],
      make(P, V, width, notes) { const s = V.lu_size === 'sheet' ? +P.scale || 1 : 1, items = lu3French(P, V.kind); if (!items.length) return { none: P3S_FAIL }; const V2 = Object.assign({}, V, { kind: V.lu_way }); notes.push('This is the French braille code. The same dots can mean something else in English.'); return lu3ChartDone(lu3Chart(items, { across: Math.max(1, Math.floor((width - 6) / (Math.max(...items.map(one => one.cells.length)) > 1 ? 24 : 18) / Math.max(1, s * 0.75))), width, s }, V2, notes), V2, notes, s); }
    });

    /* ======================== lines of braille ======================== */
    // The title of a page stands in the middle of the widest line, not of a whole sheet of paper
    function lu3Middle(rows) { const first = rows[0]; if (!first || first.cells[0] !== 0) return; const at = first.cells.findIndex(Boolean), own = first.cells.slice(Math.max(0, at)), most = Math.max(0, ...rows.slice(1).map(row => row.cells.length)); if (at > 0) first.cells = new Array(Math.min(at, Math.max(0, Math.round((most - own.length) / 2)))).fill(0).concat(own); }
    // The braille lines of a sheet, page by page, with the small print that stands above each: [{ rows: [{ cells, print }] }]
    function lu3Lines(id, P, V) {
      const s = TAC_SIZE[P.tSize] || 1, most = Math.floor((214 - 2 * V.lu_space) / (BR_REAL.cell * s)), P2 = Object.assign({}, P, { tPageNum: false, tCols: Math.min(+P.tCols || 99, most, tacGrid(Object.assign({}, P, { tCols: 0 })).cols) }), tpl = TEMPLATES.find(one => one.id === id), book = tpl.braille(P2), y0 = +P.mt + (P2.tPrintHead ? 8 : 0);
      return { s, P2, cols: book.cols, pages: book.pages.map((lines, no) => { const rows = lines.map(cells => ({ cells: cells.slice(), print: '' })); if (P2.tPrint) lu3Read(id, P2, no).texts.filter(one => Math.abs(one.size - 2.1) < 0.02).forEach(one => { const at = Math.round((one.y + 0.4 - y0) / (BR_REAL.line * s)); if (rows[at] && Math.abs(y0 + at * BR_REAL.line * s - 0.4 - one.y) < 0.3) rows[at].print = one.text; }); rows.forEach(row => { while (row.cells.length && !row.cells[row.cells.length - 1]) row.cells.pop(); }); lu3Middle(rows); return { rows }; }) };
    }
    const lu3LineKinds = [['plate', 'One plate for a page'], ['strips', 'A strip for each line, printed lying down'], ['stand', 'A strip for each line, printed standing up: smoother dots']];
    ['tactile-letters', 'tactile-odd-one-out', 'tactile-reading', 'tactile-contractions'].forEach(id => lu3Own(id, {
      size: 'Width of the plate (mm)', span: [30, 214], kinds: lu3LineKinds,
      wide(P, V) { const book = lu3Lines(id, P, Object.assign({ lu_space: 5 }, V)), page = book.pages[Math.min(book.pages.length, Math.max(1, V.lu_page || 1)) - 1], most = Math.max(1, ...page.rows.map(row => row.cells.length)); return Math.ceil(lu3Long(most, book.s) + 2 * (V.lu_space || 5) + 2); },
      settings: P => { const n = lu3Lines(id, P, { lu_space: 5 }).pages.length; return [...(n > 1 ? [{ k: 'lu_page', label: 'Page of the sheet', t: 'range', def: 1, min: 1, max: n, step: 1, tip: 'Each page of the braille becomes a plate, or a set of strips.' }] : []), lu3Set('dots', { def: 'paper' }), ...(P.tPrint ? [lu3Set('print', { label: 'Print above each line, for a helper', opts: [['sunk', 'Sunk into the top'], ['none', 'None']], def: 'none', tip: 'Letters of 4 mm, sunk so that they do not disturb the finger. The lines then lie further apart when there is no room.' })] : []), lu3Set('high'), lu3Set('space'), lp3Set('bed')]; },
      make(P, V, width, notes) {
        const book = lu3Lines(id, P, V), { s } = book, page = book.pages[Math.min(book.pages.length, Math.max(1, V.lu_page || 1)) - 1], print = V.lu_print === 'sunk', high = Math.max(V.lp_high, V.thin), T = V.tol, m = V.lu_space, line = BR_REAL.line * s, five = 5 * s, all = page.rows, parts = [], places = [], plate = V.kind === 'plate';
        const most = Math.max(1, ...all.map(row => row.cells.length)), W = Math.max(width, lu3Long(most, s) + 2 * m), head = 4 + 2.2, filled = all.map((row, i) => i).filter(i => all[i].cells.length); if (!filled.length) return { none: 'There is no braille on this page.' };
        const add = (list, D, places2) => { const domes = [], ink = []; list.forEach(({ row, y }) => { domes.push(...lu3Row(row.cells, m, y, s, V)); places2.push({ cells: row.cells, x: m, y, plate: parts.length }); if (print && row.print) ink.push(...lp3Word(row.print, m - 0.8, y + 0.8 * s + 1.8 + 2, W - 2 * m, 4, V, { align: 'left' })); }); const part = lu3Relief({ outline: [lu3Rect(W, D, V.kind === 'stand' ? 0.8 : 2.5, T, plate ? Math.min(6, m + 1) : 0)], high, edge: 0.4, foot: V.kind === 'stand' ? 0.3 : 0, tol: T, name: plate ? 'Braille plate' : 'Braille strip', col: '#f4f1e8', domes, steps: lu3Ink(ink, high, Object.assign({}, V, { lu_print: print ? 'sunk' : 'none' })) }); parts.push(V.kind === 'stand' ? lu3Stand(part) : part); };
        if (plate) {
          // as far apart as on the sheet; print above a line needs 6 mm more when the line before it is not empty
          const ys = []; let y = 0; all.forEach((row, i) => { if (i) y += line; if (print && row.print && (!i || all[i - 1].cells.length)) y += head; ys.push(y); }); let from = 0; const last = filled[filled.length - 1];
          while (from <= last) { while (!all[from].cells.length) from++; let to = from; for (let i = from; i <= last; i++) if (all[i].cells.length && ys[i] - ys[from] + five + 2 * m + 1.6 + (print ? head : 0) <= 206) to = i; const upper = m + 0.8 * s + (print && all[from].print ? head : 0), D = ys[to] - ys[from] + five + upper + m + 0.8 * s, mine = []; for (let i = from; i <= to; i++) if (all[i].cells.length) mine.push({ row: all[i], y: D - upper - (ys[i] - ys[from]) }); add(mine, D, places); from = to + 1; }
          notes.push(LU3_CORNER);
        } else filled.forEach(i => { const upper = m + 0.8 * s + (print && all[i].print ? head : 0), D = five + upper + m + 0.8 * s; add([{ row: all[i], y: D - upper }], D, places); });
        if (id === 'tactile-reading') lu3Missing(P.tStage === 'text' || P.tStage === 'words' ? tacText(P) : '', notes, brHow(P)); if (V.kind === 'stand' && high < 2.4) notes.push('A plate that is printed standing needs 2.4 mm or more, or it shakes.');
        if (s !== 1) notes.push({ text: 'Jumbo braille is about 1.3 times the real size, as chosen in the sheet. Readers of ordinary braille need the standard size.', kind: 'warn' }); if (book.cols < tacGrid(P).cols) notes.push('The lines are shorter than on the sheet, so that they fit on a bed of 220 mm.'); lu3Notes(V, notes, 1, V.kind === 'stand'); if (s !== 1) notes.splice(notes.indexOf(LU3_REAL), 2);
        return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed }), { info2: { places, s, high, rows: filled.map(i => all[i]) } });
      }
    }));

    /* ======================== the cell, giant, with loose dots ======================== */
    // A loose dot: a round block that stands in its hole, with a dome on top. line for lb3Turn, from below to above
    function lu3Peg(r, sink, dome, tol) { const ball = (r * r + dome * dome) / (2 * dome), far = Math.asin(Math.min(1, r / ball)), n = Math.max(7, Math.ceil(far / (2 * Math.acos(1 - Math.min(0.4, tol / ball))))), line = [[r - 0.5, 0], [r, 0.5], [r, sink]]; for (let i = 1; i <= n; i++) { const a = far * (1 - i / n), at = ball * Math.sin(a); line.push([i === n ? Math.max(0.12, 0.3 * line[line.length - 1][0]) : at, sink + dome - ball + (i === n ? Math.sqrt(ball * ball - Math.max(0.12, 0.3 * line[line.length - 1][0]) ** 2) : ball * Math.cos(a))]); } return lb3Solid(lb3Turn(line, null, tol), 'Loose dot', '#c0392b'); }
    const lu3Sample = P => { const sign = String(P.cellEx || 'g').trim().toLowerCase()[0] || 'g'; return brLetter(P, sign).length === 1 ? sign : 'g'; };
    ['tactile-cell', 'braille-cell'].forEach(id => lu3Own(id, {
      size: 'Space between the dots (mm)', span: [12, 45], wide: P => (id === 'tactile-cell' ? Math.max(12, +P.bigSp || 14) : 15), kinds: [['all', 'Board with six holes, and loose dots'], ['board', 'Only the board'], ['pieces', 'Only the loose dots'], ...(id === 'braille-cell' ? [['fixed', 'The letter of the sheet, with fixed dots']] : [])],
      settings: [{ k: 'lu_num', label: 'Numbers 1 to 6 beside the holes', t: 'bool', def: true, on: V => V.kind !== 'pieces', tip: 'Sunk into the board. The dots of a braille cell are numbered 1, 2, 3 down the left side and 4, 5, 6 down the right side.' }, { k: 'lu_dome', label: 'Height of the loose dots above the board (mm)', t: 'range', def: 3, min: 1, max: 12, step: 0.5, tip: 'High dots are easy to feel and to take out.' }, Object.assign(lp3Set('high', 6, 3, 15), { label: 'Thickness of the board (mm)', tip: 'The loose dots stand in the board, 1.6 mm less deep than it is thick.', on: V => V.kind !== 'pieces' }), Object.assign(lp3Set('play'), { on: V => V.kind !== 'fixed' }), { k: 'lu_real', label: 'The full cell in its real size', t: 'bool', def: true, on: V => V.kind !== 'pieces', tip: 'A small braille cell with all six dots at the lower edge, to compare.' }],
      make(P, V, width, notes) {
        const sp = width, R = (id === 'tactile-cell' ? 0.24 : 0.3) * sp, high = Math.max(V.lp_high, V.thin + 1.4), floor = Math.max(1.6, V.thin), deep = high - floor, side = Math.max(6, R + (V.lu_num ? 9 : 5)), low = V.lu_real ? 16 : 6, W = sp + 2 * side, D = 2 * sp + R + 5 + low + R, x0 = side, y1 = D - R - 5, T = V.tol, fixed = V.kind === 'fixed', mask = fixed ? brLetter(P, lu3Sample(P))[0] : 63, dome = Math.min(V.lu_dome, 0.95 * R), parts = [], spots = [0, 1, 2, 3, 4, 5].map(d => [x0 + (d >= 3 ? sp : 0), y1 - (d % 3) * sp]), hole = R + V.lp_play;
        if (V.kind !== 'pieces') {
          const ink = V.lu_num ? spots.flatMap(([x, y], d) => lt3Num(String(d + 1), 5, V, { x: x + (d >= 3 ? 1 : -1) * (R + 4.2), y })) : [], real = V.lu_real ? lu3Cell(fixed ? mask : 63, W / 2 - 1.25, 11.5, 1, Object.assign({}, V, { lu_dots: 'sign' })) : [], rings = fixed ? [] : spots.map(([x, y]) => p3dCircle(x, y, hole, T)), rim = rings.map(ring => makeOffset(ring, -0.5, { round: true, tol: T })[0]);
          const steps = lu3Sunk(ink, high, 0.6); if (rings.length) steps.push({ levels: [[rim, high], [rings, high - 0.5], [rings, floor]] });
          parts.push(lu3Relief({ outline: [lu3Rect(W, D, 5, T, 8)], high, edge: 0.8, tol: T, name: 'Braille cell board', col: '#5b7f9b', steps, domes: real.concat(fixed ? spots.filter((_, d) => mask & (1 << d)).map(([x, y]) => ({ x, y, r: R, h: dome })) : []) }));
        }
        if (V.kind === 'all' || V.kind === 'pieces') { parts.push(...lp3Many(lu3Peg(R, deep, dome, T), 6)); notes.push('Put a loose dot in each hole that is raised in a letter. Take it out where the letter has no dot.'); }
        if (fixed) { const sign = lu3Sample(P), names = brDotsText(mask); notes.push(`The letter ${sign}: dots ${names}.`); } notes.push(LU3_CORNER); return Object.assign(lp3Lay(parts, { notes }), { info2: { spots, R, hole, deep, floor, high, dome, mask, W, D } });
      }
    }));

    /* ======================== raised lines and pictures of a sheet ======================== */
    /**
     * What is black on a page, y up, k times as large: { strokes: [{ pts, w }], areas: [[ring]], domes }. Braille and other small dots become domes and keep their own size;
     * dashed lines are cut into their dashes. keep(box): which things count (the box is y down, as on the page)
     */
    function lu3Drawn(cap, V, k, keep) {
      const strokes = [], areas = [], domes = [], turn = pts => pts.map(p => [p[0] * k, -p[1] * k]), dot = lu3Dot(V, 1);
      cap.lines.filter(one => lu3Black(one.col) && one.w > 0.6 && keep(mkBox([one.pts]))).forEach(one => {
        const w = Math.max(V.thin, one.w * Math.max(1, k)), pts = turn(one.closed ? one.pts.concat([one.pts[0]]) : one.pts); if (!one.dash) { strokes.push({ pts, w }); return; } const long = one.dash[0] * k, gap = one.dash[1] * k; let on = true, left = long, now = [pts[0]];
        for (let i = 1; i < pts.length; i++) { let a = pts[i - 1]; const b = pts[i]; for (;;) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len <= left) { left -= len; if (on) now.push(b); break; } a = [a[0] + (b[0] - a[0]) * left / len, a[1] + (b[1] - a[1]) * left / len]; if (on) { now.push(a); strokes.push({ pts: now, w }); } on = !on; now = [a]; left = on ? long : gap; } } if (on && now.length > 1) strokes.push({ pts: now, w });
      });
      cap.fills.filter(one => lu3Black(one.col) && keep(mkBox([one.pts]))).forEach(one => { const ball = lu3Round(one.pts); if (ball && ball.r < 0.9) domes.push(Object.assign({ x: ball.x * k, y: -ball.y * k }, dot)); else areas.push([one.pts, ...(one.holes || [])].map(turn).map((ring, i) => ((mkArea(ring) > 0) === (i === 0) ? ring : ring.reverse()))); });
      return { strokes, areas, domes };
    }
    // A plate round what was drawn, with an edge m. Every line keeps its place to the others
    function lu3Plate(got, V, o) {
      const box = mkBox([...got.strokes.map(one => one.pts), ...got.areas.flat(), ...got.domes.map(one => [[one.x, one.y]])]), half = Math.max(0, ...got.strokes.map(one => one.w / 2)), m = o.edge, x0 = box.x0 - half - m, y0 = box.y0 - half - m, W = box.w + 2 * half + 2 * m, D = box.h + 2 * half + 2 * m, go = pts => pts.map(p => [p[0] - x0, p[1] - y0]), high = Math.max(V.lp_high, V.thin), shapes = { strokes: got.strokes.map(one => ({ pts: mkThin(go(one.pts), V.tol / 2), w: one.w })), areas: got.areas.map(area => area.map(go)) }, domes = got.domes.map(one => Object.assign({}, one, { x: one.x - x0, y: one.y - y0 }));
      const part = lu3Firm(more => lu3Relief({ outline: [lu3Rect(W, D, 3, V.tol, 1.2 * m)], high, edge: 0.5, tol: V.tol, name: o.name, col: '#f4f1e8', domes, steps: shapes.strokes.length || shapes.areas.length ? [lu3Ridge(Object.assign({}, shapes, { strokes: shapes.strokes.map(one => ({ pts: one.pts, w: one.w + more })) }), high, V.lu_line, V.tol)] : [] })); return part && Object.assign(part, { W, D, shapes, at: [x0, y0] });
    }
    const lu3LineSet = { k: 'lu_line', label: 'Height of the raised lines (mm)', t: 'range', def: 1, min: 0.4, max: 2, step: 0.1, tip: 'One millimetre is easy to follow with a finger. Lines and braille should not have the same height.' };

    lu3Own('tactile-prebraille', {
      size: 'Width of the plate (mm)', span: [60, 214], kinds: [['plate', 'One plate']], wide: P => Math.min(214, Math.round(pageDims(P)[0] - P.ml - P.mr + 4)),
      settings: [lu3LineSet, lu3Set('dots'), lu3Set('high'), lp3Set('bed')],
      make(P, V, width, notes) {
        // the sheet itself draws its rows for a page of this width
        const P2 = Object.assign({}, P, { page: 'Custom', cw: width - 4 + +P.ml + +P.mr, ch: pageDims(P)[1], orient: 'portrait', pgEnlarge: 1, preW: Math.max(V.thin, +P.preW || 1) }), cap = lu3Read('tactile-prebraille', P2, 0), gap = +P.preGap || 16, y0 = +P.mt + (P.tPrintHead ? 9 : 0), rows = Math.max(1, Math.floor((hwAreaH(P2) - (P.tPrintHead ? 9 : 0)) / gap + 1e-6)), per = Math.max(1, Math.floor(196 / gap)), parts = [];
        for (let from = 0; from < rows; from += per) { const got = lu3Drawn(cap, V, 1, box => { const at = Math.floor(((box.y0 + box.y1) / 2 - y0) / gap); return at >= from && at < from + per; }); if (got.strokes.length || got.domes.length || got.areas.length) parts.push(lu3Plate(got, V, { edge: 4, name: 'Plate to feel' })); }
        notes.push('Follow each line from the large dot on the left to the right with the fingers of both hands.', LU3_CORNER); if (P.preKind !== 'lines') notes.push('Braille cells keep their real size.'); return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed }), { info2: { rows, per, parts } });
      }
    });

    const lu3GridFits = (P, width) => { const m = P.tgBraille ? [22, 11] : [5, 5]; return [Math.max(1, Math.floor((210 - m[0]) / width)), Math.max(1, Math.floor((210 - m[1]) / width))]; };
    const lu3GridOwn = P => { const s = +P.tgSq || 20, m = P.tgBraille ? 12 : 0, [w, h] = pageDims(P), down = Math.floor((h - P.mt - P.mb - m) / s + 1e-6); return [Math.floor((w - P.ml - P.mr - (m && down > 9 ? 18 : m)) / s + 1e-6), down]; };
    lu3Own('tactile-grid', {
      size: 'Side of one square (mm)', span: [12, 60], kinds: [['plate', 'One plate']], wide: P => +P.tgSq || 20,
      settings(P) { const own = lu3GridOwn(P), most = lu3GridFits(P, +P.tgSq || 20); return [{ k: 'lu_nx', label: 'Squares across', t: 'range', def: Math.min(own[0], most[0], 26), min: 1, max: 17, step: 1, tip: 'As many as fit on a bed of 220 mm.' }, { k: 'lu_ny', label: 'Squares down', t: 'range', def: Math.min(own[1], most[1]), min: 1, max: 17, step: 1, tip: 'As many as fit on a bed of 220 mm.' }, lu3LineSet, lu3Set('dots'), lu3Set('high')]; },
      make(P, V, width, notes) {
        const most = lu3GridFits(P, width), nx = Math.min(V.lu_nx, most[0]), ny = Math.min(V.lu_ny, most[1]), w = Math.max(V.thin, +P.tgLine || 1), left = P.tgBraille ? 22 : 5, over = P.tgBraille ? 11 : 5, W = left + nx * width + 5, D = over + ny * width + 5, high = Math.max(V.lp_high, V.thin), strokes = [], domes = [], x0 = left, y0 = D - over;
        for (let i = 0; i <= nx; i++) strokes.push({ pts: [[x0 + i * width, y0], [x0 + i * width, y0 - ny * width]], w }); for (let j = 0; j <= ny; j++) strokes.push({ pts: [[x0, y0 - j * width], [x0 + nx * width, y0 - j * width]], w });
        const names = []; if (P.tgBraille) { for (let i = 0; i < nx; i++) { const cells = lu3Of(String.fromCharCode(97 + (i % 26)), false), x = x0 + (i + 0.5) * width - lu3Long(cells.length, 1) / 2; domes.push(...lu3Row(cells, x, D - 3, 1, V)); names.push({ cells, x, y: D - 3 }); } for (let j = 0; j < ny; j++) { const cells = brNumber(P, j + 1), x = x0 - 4 - lu3Long(cells.length, 1), y = y0 - (j + 0.5) * width + 2.5; domes.push(...lu3Row(cells, x, y, 1, V)); names.push({ cells, x, y }); } lu3Notes(V, notes, 1, true); notes.pop(); }
        if (nx < V.lu_nx || ny < V.lu_ny) notes.push(`There is room for ${nx} x ${ny} squares of this size on a bed of 220 mm.`); const part = lu3Relief({ outline: [lu3Rect(W, D, 3, V.tol, 3)], high, edge: 0.5, tol: V.tol, name: 'Grid to feel', col: '#f4f1e8', domes, steps: [lu3Ridge({ strokes }, high, V.lu_line, V.tol)] });
        notes.push('Mark points with putty or small counters, or lay paper over the grid and press lines into it.'); return Object.assign(lp3Lay([part], { notes }), { info2: { nx, ny, names, x0, y0, high } });
      }
    });

    /* ======================== games and maps to feel ======================== */
    const LU3_GAMES = [['tic', 'Tic-tac-toe: board and pieces'], ['domino', 'Dominoes'], ['maze', 'Maze'], ['number', 'Number lines'], ['map', 'Map and its key'], ['shape', 'Shapes'], ['follow', 'Lines to follow'], ['grid', 'Points on a grid'], ['graph', 'Line graph']], LU3_PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
    const lu3Free = kind => ['tic', 'domino', 'maze', 'shape', 'follow'].includes(kind);      // no braille on it, so it may have any size
    function lu3Game(P, part) { const only = Object.assign({}, P, { lines: 'solid', how: false, guide: false }); LU3_GAMES.forEach(([id]) => { only[id] = id === part; }); const tpl = TEMPLATES.find(one => one.id === 'touch-games'), out = []; for (let page = 0, n = pageCount(tpl, only); page < n; page++) out.push(lu3Read('touch-games', only, page)); return out; }
    lu3Own('touch-games', {
      size: 'Width (mm): of the board, or of one domino', span: [40, 214], kinds: P => { const list = LU3_GAMES.filter(([id]) => P[id]); return list.length ? list : [LU3_GAMES[0]]; }, wide: (P, V) => ({ tic: 156, domino: 59, maze: 194, shape: 194, follow: 194 }[V.kind] || 200),
      settings: [Object.assign({}, lu3LineSet, { on: V => V.kind !== 'domino', def: 1.2 }), lu3Set('dots', { on: V => !lu3Free(V.kind) }), lu3Set('high', { on: V => V.kind !== 'tic' && V.kind !== 'domino' }), Object.assign(lp3Set('high', 5, 3, 10), { k: 'lu_piece', label: 'Thickness of the pieces (mm)', on: V => V.kind === 'tic' || V.kind === 'domino' }), { k: 'lu_set', label: 'Dominoes up to', t: 'sel', def: '6', opts: [['3', '3 dots: 10 tiles, easier'], ['6', '6 dots: 28 tiles']], on: V => V.kind === 'domino', tip: 'Every pair of numbers from 0 up to this one is there once.' }, lp3Set('bed')],
      make(P, V, width, notes) {
        const T = V.tol, parts = [], kind = V.kind, info = { kind };
        if (kind === 'tic') {
          // the cells are pits, so that the pieces stay in their places when a hand feels the board
          const wall = 4, W = width, cell = (W - 8) / 3, open = cell - wall, floor = Math.max(1.6, V.thin), high = floor + 3, piece = open - 2.4, big = V.lu_piece, mark = piece / 34; if (piece < 14) return { none: 'The pieces would be too small. Make the board at least 80 mm wide.' };
          const pits = [], rims = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const x = 4 + i * cell + wall / 2, y = 4 + r * cell + wall / 2; pits.push(p3bRect(x, y, open, open, 2, T)); rims.push(p3bRect(x - 0.6, y - 0.6, open + 1.2, open + 1.2, 2.6, T)); }
          parts.push(lu3Relief({ outline: [lu3Rect(W, W, 5, T, 0)], high, edge: 0.8, tol: T, name: 'Game board', col: '#5b7f9b', steps: [{ levels: [[rims, high], [pits, high - 0.6], [pits, floor]] }] }));
          const line = Math.max(V.thin, 3 * mark), ring = { strokes: [{ pts: p3dCircle(piece / 2, piece / 2, 10 * mark, T).concat([p3dCircle(piece / 2, piece / 2, 10 * mark, T)[0]]), w: line }] }, c = piece / 2, a = 8.5 * mark, cross = { strokes: [{ pts: [[c - a, c - a], [c + a, c + a]], w: line }, { pts: [[c - a, c + a], [c + a, c - a]], w: line }] };
          [[ring, 'Ring', '#f4f1e8'], [cross, 'Cross', '#e07b39']].forEach(([shapes, name, col]) => parts.push(...lp3Many(lu3Relief({ outline: [p3bRect(0, 0, piece, piece, 3, T)], high: big, edge: 0.6, tol: T, name, col, steps: [lu3Ridge(shapes, big, V.lu_line, T)] }), 5))); Object.assign(info, { open, piece, floor, high }); notes.push('Two players. The pieces lie in the pits of the board, so nothing moves when a hand feels the game. Three in a row wins.');
        } else if (kind === 'domino') {
          const W = width, D = W * 33 / 59, k = W / 59, most = +V.lu_set, high = V.lu_piece, bar = lu3Ridge({ strokes: [{ pts: [[W / 2, 5 * k], [W / 2, D - 5 * k]], w: Math.max(V.thin, 1.5 * k) }] }, high, Math.min(1, V.lu_line), T), r = 2.4 * k;
          for (let one = 0; one <= most; one++) for (let two = one; two <= most; two++) parts.push(Object.assign(lu3Relief({ outline: [p3bRect(0, 0, W, D, 3 * Math.min(1, k), T)], high, edge: 0.6, tol: T, name: `${one}-${two}`, col: '#f4f1e8', steps: [bar], domes: [one, two].flatMap((many, half) => LU3_PIPS[many].map(([x, y]) => ({ x: W * (half ? 0.75 : 0.25) + x * 8.5 * k, y: D / 2 - y * 9 * k, r, h: Math.min(1.4, 0.9 * r) }))) }) || {}, { pair: [one, two] }));
          Object.assign(info, { W, D, tiles: parts.length }); notes.push('The dots stand as on dice. A half without dots is 0.');
        } else {
          const caps = lu3Game(P, kind), free = lu3Free(kind); caps.forEach((cap, no) => {
            const top = kind === 'map' && no === 0 ? 58 : 34, keep = box => box.y1 > top && box.y0 > top - 6, raw = lu3Drawn(cap, V, 1, keep); if (!raw.strokes.length) return;
            // the numbers lines are cut into one plate for each
            const cuts = kind === 'number' ? raw.strokes.filter(one => Math.abs(one.pts[0][1] - one.pts[one.pts.length - 1][1]) < 0.01).map(one => -one.pts[0][1]) : [null];
            cuts.forEach(at => { const here = at === null ? keep : box => keep(box) && box.y0 > at - 9 && box.y1 < at + 22, plain = at === null ? raw : lu3Drawn(cap, V, 1, here), box = mkBox([...plain.strokes.map(one => one.pts), ...plain.areas.flat()]), edge = 5, k = free ? Math.min((width - 2 * edge - 3) / box.w, (214 - 2 * edge - 3) / box.h) : 1; parts.push(lu3Plate(k === 1 ? plain : lu3Drawn(cap, V, k, here), V, { edge, name: { maze: 'Maze', number: 'Number line', map: no ? 'Key of the map' : 'Map', shape: 'Shapes', follow: 'Lines to follow', grid: 'Grid to feel', graph: 'Grid to feel' }[kind] })); });
          });
          info.plates = parts; if (!free) { lu3Notes(V, notes, 1, true); notes.pop(); notes.push('This plate keeps the size of the sheet, because braille must not be made larger or smaller.'); } if (kind === 'map') notes.push('North is at the top edge of the map. The key has the name of each sign.'); if (kind === 'maze') notes.push('Start at the full circle and find the empty square. There is only one way through.'); notes.push(LU3_CORNER);
        }
        return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed }), { info2: info });
      }
    });

    /* ======================== grooves to trace ======================== */
    const lu3GrooveKinds = [['finger', 'For a finger'], ['stylus', 'For a pencil or a stick']];
    function lu3GrooveSet(more) {
      return [{ k: 'lu_wide', label: 'Width of the groove for a finger (mm)', t: 'range', def: 10, min: 6, max: 16, step: 0.5, on: V => V.kind === 'finger', tip: 'For small children 8 to 10 mm, for older hands up to 14 mm.' }, { k: 'lu_thin', label: 'Width of the groove for a pencil (mm)', t: 'range', def: 3, min: 2, max: 8, step: 0.5, on: V => V.kind === 'stylus', tip: 'A pencil point needs 3 mm. A blunt stick or a stylus runs more smoothly.' },
        { k: 'lu_deep', label: 'Depth of the groove (mm)', t: 'range', def: 2.5, min: 0.6, max: 5, step: 0.1, tip: 'The floor is round. A narrow groove is made less deep than this, so that it never becomes a slot.' }, { k: 'lu_start', label: 'Sign at the start of each line', t: 'sel', def: 'dots', opts: [['dots', 'Raised dots: 1 for the first line, 2 for the second'], ['num', 'Sunk numbers'], ['none', 'None']], tip: 'It stands beside the groove, where the line begins.' }, Object.assign(lp3Set('high', 5, 2, 12), { label: 'Thickness of the board (mm)', tip: 'At least 1.2 mm stay under the groove, so a thin board gets a groove that is less deep.' }), ...(more || []), lp3Set('bed')];
    }
    // Where a sign of this radius has room near the start of a line: as near as can be, away from all grooves
    function lu3Spot(lines, start, w, need, far) {
      const gap = p => Math.min(...lines.map(pts => (pts.length < 2 ? Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]) : pts.slice(1).reduce((best, q, i) => Math.min(best, mkSegDist(p[0], p[1], pts[i][0], pts[i][1], q[0], q[1])), Infinity)))); let best = null;
      for (let d = w / 2 + need + 0.6; d <= w / 2 + need + far && !best; d += 1) for (let i = 0; i < 24; i++) { const p = [start[0] + d * Math.cos(TAU * i / 24), start[1] + d * Math.sin(TAU * i / 24)], room = gap(p) - w / 2 - need; if (room > 0.4 && (!best || room > best.room + 0.05)) best = { p, room }; }
      return best && best.p;
    }
    /**
     * Boards with grooves. items: [{ name, lines: [pts], dots: [[x, y]] places that are pits, count: counting dots under it }], y up, in units of their own
     * o: { by: mm for a unit, wide: least width of a board, mark: false when each line starts anew without an order }
     */
    function lu3Boards(items, o, V, notes) {
      const finger = V.kind === 'finger', w = finger ? V.lu_wide : V.lu_thin, high = Math.max(V.lp_high, V.thin + 1), deep = Math.max(0.4, Math.min(V.lu_deep, high - Math.max(1.2, V.thin), 0.38 * w)), T = V.tol, parts = [], info = [], m = w / 2 + (V.lu_start === 'none' ? 4 : finger ? 8 : 7); let close = false;
      items.forEach(item => {
        const lines = item.lines.map(pts => mkThin(pts.map(p => [p[0] * o.by, p[1] * o.by]), T / 2)), all = lines.concat((item.dots || []).map(p => [[p[0] * o.by, p[1] * o.by]])), box = mkBox(all), count = item.count || 0, rows = Math.ceil(count / 10), r = 1.6, W = Math.max(box.w + 2 * m, o.wide || 0, count ? Math.min(10, count) * 5 + 14 : 0), D = Math.max(box.h + 2 * m, o.tall || 0) + rows * 5.5 + (rows ? 2 : 0), dx = (W - box.w) / 2 - box.x0, dy = (D + rows * 5.5 + (rows ? 2 : 0) - box.h) / 2 - box.y0, put = p => [p[0] + dx, p[1] + dy], here = all.map(pts => pts.map(put)), domes = [], ink = [], marks = [];
        if (V.lu_start !== 'none') here.slice(0, o.mark === false ? 1 : lines.length).forEach((pts, i) => {
          const many = i + 1, across = Math.min(many, 3), down = Math.ceil(many / 3), need = V.lu_start === 'num' ? 3 : Math.hypot((across - 1) * 1.7, (down - 1) * 1.7) + 1.2, p = lu3Spot(here.concat(marks), pts[0], w, need, finger ? 16 : 12); if (!p || p[0] < need + 1 || p[1] < need + 1 + rows * 5.5 || p[0] > W - need - 1 || p[1] > D - need - 1) return; marks.push([p]);
          if (V.lu_start === 'num') ink.push(...lt3Num(String(many), 5, V, { x: p[0], y: p[1] })); else for (let j = 0; j < many; j++) domes.push({ x: p[0] + (j % 3 - (Math.min(3, many - 3 * Math.floor(j / 3)) - 1) / 2) * 3.4, y: p[1] - (Math.floor(j / 3) - (down - 1) / 2) * 3.4, r: 1.2, h: 1 });
        });
        for (let j = 0; j < count; j++) domes.push({ x: W / 2 + (j % 10 - (Math.min(10, count - 10 * Math.floor(j / 10)) - 1) / 2) * 5, y: 5 + (rows - 1 - Math.floor(j / 10)) * 5.5, r, h: 1.2 });
        const full = lu3Inside({ strokes: here.map(pts => ({ pts, w })) }, 0, T), wall = full.filter(ring => mkArea(ring) < 0); if (wall.some(ring => { const b = mkBox([ring]); return Math.min(b.w, b.h) < 1.6; })) close = true;
        const part = lu3Firm(more => lu3Relief({ outline: [lu3Rect(W, D, 6, T, 0)], high, edge: 1, tol: T, name: item.name, col: '#8fb8a0', steps: [lu3Groove(here, w + more, deep, high, T), ...lu3Sunk(ink, high, 0.6)], domes })); parts.push(part); info.push({ name: item.name, lines: here, W, D, domes, w, deep, high });
      });
      if (close) notes.push({ text: 'Some lines lie so close together that hardly any wall is left between them. A larger size or a narrower groove is better.', kind: 'warn' }); if (deep < V.lu_deep - 1e-6) notes.push(`The groove is ${p3dMm(deep)} mm deep, so that its floor stays round and the board strong.`);
      notes.push(finger ? 'Go along the groove with a fingertip. Say the name aloud.' : 'Go along the groove with a pencil, a blunt stick or a stylus. A pencil leaves marks that can be wiped off with a damp cloth.', 'Sand the board lightly if you feel the layers: the top is what the finger touches.'); return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed }), { info2: { boards: info, w, deep, high } });
    }
    const lu3TurnUp = pts => pts.map(p => [p[0], -p[1]]), lu3Shut = one => (one.closed ? one.pts.concat([one.pts[0]]) : one.pts);

    lu3Own('shape-tracing', {
      codes: true,
      size: 'Height of a shape (mm)', span: [15, 180], kinds: lu3GrooveKinds, settings: lu3GrooveSet(), wide: (P, V) => (V.kind === 'stylus' ? Math.max(30, +P.shapeSize || 18) : 70),
      make(P, V, width, notes) {
        const names = codeWords('shape-tracing', 'shapeList', P.shapeList), items = names.map(name => { const cap = lu3Read('shape-tracing', Object.assign({}, P, { shapeList: name, shapeSize: 30, shapeNames: false, page: 'Letter', orient: 'portrait' }), 0), one = cap.lines.find(line => line.closed && !line.dash && line.pts.length > 2); return one && { name: name[0].toUpperCase() + name.slice(1), lines: [lu3TurnUp(lu3Shut(one))] }; }).filter(Boolean); if (!items.length) return { none: 'There are no shapes in the list of the sheet.' };
        return lu3Boards(items, { by: width / 30, mark: false }, V, notes);
      }
    });
    const LU3_PATTERNS = { down: 'Down', across: 'Across', slant: 'Slanting lines', zig: 'Zigzag', wave: 'Waves', arch: 'Bumps', cup: 'Cups', loop: 'Loops', castle: 'Castle', circ: 'Circles', spiral: 'Spirals' };
    lu3Own('pre-writing', {
      codes: true,
      size: 'Width of a board (mm)', span: [80, 214], kinds: lu3GrooveKinds, wide: () => 200, settings: lu3GrooveSet([{ k: 'lu_tall', label: 'Height of the pattern (mm)', t: 'range', def: 45, min: 25, max: 90, step: 1, on: V => V.kind === 'finger', tip: 'The larger the pattern, the fewer turns fit on a board, and the easier it is.' }, { k: 'lu_tall2', label: 'Height of the pattern (mm)', t: 'range', def: 20, min: 8, max: 60, step: 1, on: V => V.kind === 'stylus', tip: 'The larger the pattern, the fewer turns fit on a board, and the easier it is.' }]),
      make(P, V, width, notes) {
        const kinds = [...new Set(codeWords('pre-writing', 'preKinds', P.preKinds))], w = V.kind === 'finger' ? V.lu_wide : V.lu_thin, tall = V.kind === 'finger' ? V.lu_tall : V.lu_tall2, m = w / 2 + (V.lu_start === 'none' ? 4 : V.kind === 'finger' ? 8 : 7), long = width - 2 * m; if (!kinds.length) return { none: 'There are no patterns in the list of the sheet.' };
        // the sheet draws the pattern for a row of this shape: its rows are 8 mm shorter than the page inside its margins
        const items = kinds.map(kind => { const cap = lu3Read('pre-writing', Object.assign({}, P, { preKinds: kind, preH: tall, preNames: false, preDots: false, page: 'Custom', cw: long + 8 + +P.ml + +P.mr, ch: 400, orient: 'landscape', pgEnlarge: 1 }), 0), P2 = cap.lines.length ? cap : lu3Read('pre-writing', Object.assign({}, P, { preKinds: kind, preH: tall, preNames: false, preDots: false, page: 'Custom', cw: long + 8 + +P.ml + +P.mr, ch: 400, orient: 'portrait', pgEnlarge: 1 }), 0); return { name: LU3_PATTERNS[kind], lines: P2.lines.filter(one => one.col === '#555555').map(one => lu3TurnUp(lu3Shut(one))) }; }).filter(one => one.lines.length);
        return lu3Boards(items, { by: 1, mark: false, wide: width }, V, notes);
      }
    });
    lu3Own('number-tracing', {
      size: 'Height of a number (mm)', span: [20, 180], kinds: lu3GrooveKinds, settings: lu3GrooveSet(), wide: (P, V) => (V.kind === 'stylus' ? 35 : 70),
      make(P, V, width, notes) {
        const from = Math.min(P.numFrom, P.numTo), to = Math.max(P.numFrom, P.numTo), style = hwStyleOf(P, 'print'), map = hwMap(style, 0, 0, 1), items = []; let least = Infinity, most = -Infinity;
        for (let n = from; n <= to; n++) { const lines = [], dots = [], lay = hwWord(String(n), 'print', style); lay.items.forEach(({ glyph, x }, i) => glyph.strokes.forEach(stroke => { const go = p => { const q = map(p[0] + x + i * 0.35, p[1]); return [q[0], -q[1]]; }; if (stroke.dot) dots.push(go(stroke.dot)); else lines.push(stroke.pts.map(go)); })); items.push({ name: String(n), lines, dots, count: P.countDots && n <= 20 ? n : 0 }); lines.flat().forEach(p => { least = Math.min(least, p[1]); most = Math.max(most, p[1]); }); }
        if (P.countDots) notes.push('Count the raised dots under the number.'); return lu3Boards(items, { by: width / (most - least) }, V, notes);
      }
    });
    // The large letters on the practice page of the sheet: strokes in their order, and the dots of i and j
    function lu3Letters(P, sign) {
      const cap = lu3Read('alphabet-strokes', Object.assign({}, P, { pairs: false, capitals: false, small: false, digits: false, practice: true, letter: sign, size: '8.5' }), 0), digit = /\d/.test(sign), unit = digit ? 16 : 15, base = 70, mid = pageDims(P)[0] / 2, big = cap.lines.filter(one => Math.abs(one.w - 0.1 * unit) < 0.02 && one.col === '#1b2a41' && mkBox([one.pts]).y1 < base + 1.2 * unit), dots = cap.fills.map(one => Object.assign({ col: one.col }, lu3Round(one.pts))).filter(one => one.col === '#1b2a41' && Math.abs(one.r - 0.085 * unit) < 0.05 && one.y < base + unit);
      const go = p => [p[0] / (2 * unit), (base - p[1]) / (2 * unit)], part = (name, test) => ({ name, lines: big.filter(one => test(mkBox([one.pts]).x0)).map(one => one.pts.map(go)), dots: dots.filter(one => test(one.x)).map(one => go([one.x, one.y])) }); return digit ? [part(sign, () => true)] : [part(sign, x => x < mid), part(sign.toLowerCase(), x => x >= mid)];
    }
    lu3Own('alphabet-strokes', {
      size: 'Height of a capital letter (mm)', span: [20, 180], kinds: lu3GrooveKinds, wide: (P, V) => (V.kind === 'stylus' ? 35 : 80),
      settings: P => lu3GrooveSet(/^\d$|allDigits/.test(P.letter) ? [] : [{ k: 'lu_case', label: 'Letters', t: 'sel', def: 'both', opts: [['both', 'Capital and small'], ['big', 'Only capital letters'], ['small', 'Only small letters']], tip: 'Each letter has a board of its own.' }]),
      make(P, V, width, notes) {
        const signs = P.letter === 'all' ? Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ') : P.letter === 'allDigits' ? Array.from('1234567890') : [String(P.letter)], items = signs.flatMap(sign => { const two = lu3Letters(P, sign); return two.length < 2 || !V.lu_case || V.lu_case === 'both' ? two : [two[V.lu_case === 'big' ? 0 : 1]]; }).filter(one => one.lines.length); if (!items.length) return { none: P3S_FAIL };
        notes.push('The strokes and their order are those of the sheet.'); return lu3Boards(items, { by: width }, V, notes);
      }
    });
    const LU3_BREATH = [['shapeSquare', 'Square'], ['shapeStar', 'Star'], ['shapeEight', 'Figure eight'], ['shapeSpiral', 'Spiral'], ['shapeRainbow', 'Rainbow'], ['shapeHills', 'Mountains']];
    lu3Own('breathing-shapes', {
      size: 'Width of a board (mm)', span: [60, 214], kinds: lu3GrooveKinds, settings: lu3GrooveSet(), wide: (P, V) => (V.kind === 'stylus' ? 100 : 180),
      make(P, V, width, notes) {
        const w = V.kind === 'finger' ? V.lu_wide : V.lu_thin, m = w / 2 + (V.lu_start === 'none' ? 4 : V.kind === 'finger' ? 8 : 7), items = LU3_BREATH.filter(([key]) => P[key]).map(([key, name]) => { const only = Object.assign({}, P, { size: 'page', mine: false, adult: false, words: false, look: 'colour' }); LU3_BREATH.forEach(([other]) => { only[other] = other === key; }); const lines = lu3Read('breathing-shapes', only, 0).lines.filter(one => one.col === '#1b2a41' && one.w > 8).map(one => lu3TurnUp(lu3Shut(one))), box = mkBox(lines), by = lines.length ? (width - 2 * m) / Math.max(box.w, box.h) : 1; return { name, lines: lines.map(pts => pts.map(p => [p[0] * by, p[1] * by])) }; }).filter(one => one.lines.length); if (!items.length) return { none: 'No shape is chosen in the settings of the sheet.' };
        notes.push('Go along the groove slowly: breathe in on the first part, breathe out on the next. The sheet has the counts.'); return lu3Boards(items, { by: 1, mark: false }, V, notes);
      }
    });
