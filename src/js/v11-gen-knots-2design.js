    /**
     * ============================================================================
     * V11 CELTIC KNOT DESIGNER, from the settings to a design and back
     *
     * 1. What the settings say       ckdBase: a ready pattern, or a random knot with a number, on a grid of cols x rows
     * 2. What was changed by hand    P.knot, a short text with only the differences from that: ckdPack writes it, ckdUnpack reads it.
     *      '' = nothing. Else a head "make.pat.seed.csym.W.H.weave" and then parts that begin with a letter, all divided by dots:
     *      s squares  m what happens at the places  r over and under  k cuts  c the colour of each strand  x added ropes
     *      The head says for which knot the changes were made: another pattern or number is a new beginning (undo brings the old one back);
     *      another size keeps what fits on the new grid; another weave weaves all again.
     * 3. ckdMake(P)                  { d, f } the design and its figure, remembered
     * 4. ckdView(P, R)               where it stands on the page: { u (mm for one unit), cx, cy }: page = (point - [cx, cy]) * u
     * 5. For other tools, such as the 3D print:
     *      ckdStrands(P) -> { strands: [{ pts, closed, col, half, len, cross: [{ at, over, other, otherAt }] }], width, box, unit, grid, turn }
     *        pts      the middle line in mm from the centre of the drawing, y down, points at most an eighth of half a square apart; always with
     *                 round corners. The size and turn that every drawing has (_s and _t) are not in it; turn is P._t
     *        at       the number of the point in pts where it crosses; there is always a point exactly there. other: the number of the other
     *                 strand (a strand can cross itself), otherAt: the number of the point in that one
     *        half     for each point how much of the width the rope has there: 1, less only at a rounded loose end
     *        width    of the rope in mm. box: [x0, y0, x1, y1] of the ropes with their width. grid: [W, H] squares, each 2 * unit wide
     * ============================================================================
     */
    const CKD_ID = 'celtic-designer', CKD_DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', CKD_SLOTS = 'abcdefghijkl';

    /* ---------------- 0. the settings ---------------- */
    const CKD_WEAVES = ['Over 1, under 1 (classic knot)', 'Over 2, under 2 (twill)', 'Over 2, under 1', 'Pairs (basket weave)', 'Over 4, under 1 (satin)', 'One direction on top'];
    const ckdOpts = list => list.map((name, i) => [String(i), name]);
    const CKD_PARAMS = [
      gS('pat', 'Pattern', '1', ckdOpts(CKD_PATTERNS.map(one => one.name)), { tip: 'The first 18 are ready patterns, the last 6 are simple beginnings to build on. Another pattern starts again; Undo brings your knot back.' }),
      gS('make', 'The knot is', 'pattern', [['pattern', 'The pattern itself'], ['random', 'A random one in the outline of the pattern']], { tip: 'A random knot is symmetric, has no tiny loops and as few strands as could be found.' }),
      gR('seed', 'Number of the random knot', 1, 1, 9999, 1, { on: P => P.make === 'random', tip: 'Another number gives another knot. The same number always gives the same one.' }),
      gR('cols', 'Squares across', 8, 2, 40, 1, { tip: 'How many squares the grid has from side to side. A changed knot keeps what fits; the grid grows and shrinks at the right.' }),
      gR('rows', 'Squares down', 8, 2, 40, 1, { tip: 'How many squares the grid has from top to bottom. The grid grows and shrinks at the bottom.' }),
      gR('band', 'Width of the rope (%)', 62, 20, 90, 1, { tip: 'How wide the rope is, compared with half a square. At high numbers the ropes nearly touch.' }),
      gS('corners', 'Corners', '0', [['0', 'Rounded'], ['1', 'Square'], ['2', 'Angular']], { tip: 'How the rope turns. Square: sharp at the rim and at turns. Angular: straight lines only.' }),
      gS('colour', 'Colour of the rope', 'one', [['one', 'The same for all'], ['each', 'Another one for each strand'], ['none', 'No colour']], { tip: 'A strand that you coloured by hand keeps its own colour.' }),
      gS('weave', 'Weave', 'pat', [['pat', 'As the pattern has it']].concat(ckdOpts(CKD_WEAVES)), { adv: true, tip: 'The rule for which rope goes over. Another weave weaves the whole knot again, also the crossings that you changed.' }),
      gS('csym', 'Symmetry of the random knot', '3', ckdOpts(CKD_SYMMETRY), { adv: true, on: P => P.make === 'random', tip: 'How the random knot repeats itself. Quarter turns and 8 parts need as many squares across as down.' }),
      gR('gap', 'Gap where a rope goes under (%)', 4, 0, 15, 1, { adv: true, tip: 'The space beside the rope on top, compared with half a square.' }),
      gR('line', 'Outline of the rope (%)', 5, 0, 12, 1, { adv: true, tip: 'How thick the outline is, compared with half a square. 0 leaves it out.' }),
      gB('caps', 'Close the outline where a rope goes under', false, { adv: true, tip: 'Every visible piece of rope gets an outline all round. For cutting pieces from paper, wood or glass.' }),
      gR('mm', 'Width of the finished knot (mm, 0 = fills the page)', 0, 0, 230, 0.1, { adv: true, tip: 'The width in millimetres, measured over the ropes. It stays the same size when you add or cut rope.' }),
      gD('knot', ''), gD('col', ''), gD('lineCol', ''), gD('back', ''), gD('lay', '')
    ];

    /* ---------------- 1. what the settings say ---------------- */
    // From the settings, or from the head of a text: { make, pat, seed, csym, W, H, weave }. weave: -1 as the pattern has it
    const ckdHead = P => ({ make: P.make === 'random' ? 1 : 0, pat: +P.pat || 0, seed: P.make === 'random' ? +P.seed || 0 : 0, csym: P.make === 'random' ? +P.csym || 0 : 0, W: +P.cols, H: +P.rows, weave: P.weave === 'pat' ? -1 : +P.weave });
    function ckdBase(head, squares) {
      const d = ckdPattern(head.pat, head.W, head.H); if (head.weave >= 0) ckdWeave(d, head.weave); if (!head.make) { if (squares) d.sq.set(squares); return d; }
      if (squares) d.sq.set(squares); const made = ckdChance(d, head.csym, makeRng(head.seed * 7919 + 13)); return made;
    }

    /* ---------------- 2. what was changed by hand ---------------- */
    // Whole numbers, small ones short: 5 bits in each sign, and one that says that more follows
    function ckdPut(n) { let out = ''; do { const five = n & 31; n = Math.floor(n / 32); out += CKD_DIGITS[five + (n ? 32 : 0)]; } while (n); return out; }
    const ckdSigned = n => ckdPut(n < 0 ? -2 * n - 1 : 2 * n);
    function ckdTaker(text) {
      let at = 0; const take = () => { let n = 0, times = 1; for (;;) { const v = CKD_DIGITS.indexOf(text[at++]); if (v < 0) throw new Error('damaged'); n += (v & 31) * times; if (v < 32) return n; times *= 32; } };
      return { take, signed: () => { const n = take(); return n % 2 ? -(n + 1) / 2 : n / 2; }, sign: () => text[at++], some: n => { const s = text.slice(at, at + n); at += n; return s; }, get more() { return at < text.length; } };
    }
    // What differs in a row of small numbers (each below top): '' nothing, '0...' only the places that differ, '1...' all of them
    function ckdPutRow(now, base, top) {
      let few = '', last = -1, all = ''; for (let i = 0; i < now.length; i++) if (now[i] !== base[i]) { few += ckdPut((i - last - 1) * top + now[i]); last = i; } if (!few) return '';
      const n = Math.floor(Math.log(64) / Math.log(top) + 1e-9); for (let i = 0; i < now.length && all.length < few.length; i += n) { let v = 0; for (let k = n - 1; k >= 0; k--) v = v * top + (i + k < now.length ? now[i + k] : 0); all += CKD_DIGITS[v]; } return all.length < few.length ? '1' + all : '0' + few;
    }
    function ckdTakeRow(text, base, top) {
      const out = Array.from(base); if (!text) return out; const n = Math.floor(Math.log(64) / Math.log(top) + 1e-9);
      if (text[0] === '1') for (let i = 0; i < out.length; i++) { let v = CKD_DIGITS.indexOf(text[1 + Math.floor(i / n)]); if (v < 0) throw new Error('damaged'); for (let k = i % n; k > 0; k--) v = Math.floor(v / top); out[i] = v % top; }
      else { const row = ckdTaker(text.slice(1)); let at = -1; while (row.more) { const v = row.take(); at += Math.floor(v / top) + 1; if (at >= out.length) throw new Error('damaged'); out[at] = v % top; } } return out;
    }
    const ckdPutCol = col => { if (!col) return '*'; const i = CKD_PALETTE.indexOf(col & 0xFFFFFF); return i >= 0 ? CKD_SLOTS[i] : '~' + ckdHex6(col).toLowerCase(); };
    const ckdTakeCol = row => { const s = row.sign(); if (s === '*') return 0; if (s === '~') { const v = parseInt(row.some(6), 16); if (!(v >= 0)) throw new Error('damaged'); return CKD_OWN + v; } const i = CKD_SLOTS.indexOf(s); if (i < 0 || s === undefined) throw new Error('damaged'); return CKD_OWN + CKD_PALETTE[i]; };
    const ckdRow = (d, from) => ckdPlaces(d).map(([x, y]) => from[ckdAt(d, x, y)]);
    // The text for a design, as few signs as it can. The settings say for which knot (its size is that of the design)
    function ckdPack(P, d) {
      const head = Object.assign(ckdHead(P), { W: d.W, H: d.H }); let base = ckdBase(head); const parts = [], sq = ckdPutRow(d.sq, base.sq, 2); if (sq) { parts.push('s' + sq); if (head.make) base = ckdBase(head, d.sq); }
      const me = ckdPutRow(ckdRow(d, d.me), ckdRow(d, base.me), 3); if (me) parts.push('m' + me);
      const woven = ckdPlaces(d).map(([x, y]) => (ckdWoven(base.weave, x, y) ? 1 : 0)), ri = ckdPutRow(ckdRow(d, d.ri), woven, 2); if (ri) parts.push('r' + ri);
      const cuts = ckdPutRow(d.cuts, base.cuts, 8); if (cuts) parts.push('k' + cuts);
      const same = d.extras.length === base.extras.length && d.extras.every((e, i) => { const b = base.extras[i]; return e.pts.length === b.pts.length && !e.flips.length && e.closed === b.closed && e.first === b.first && e.freed === b.freed && e.from === b.from && e.to === b.to && e.pts.every((p, k) => ckdFar(p, b.pts[k]) < 0.001); });
      if (!same) parts.push('x' + d.extras.map(e => {
        let x = 0, y = 0; const put = p => { const nx = Math.round(p[0] * 1000), ny = Math.round(p[1] * 1000), s = ckdSigned(nx - x) + ckdSigned(ny - y); x = nx; y = ny; return s; };
        return CKD_DIGITS[(e.closed ? 1 : 0) + (e.first ? 2 : 0) + (e.freed ? 4 : 0)] + ckdPutCol(e.col) + ckdPut(e.from + 1) + ckdPut(e.to + 1) + ckdPut(e.pts.length) + e.pts.map(put).join('') + ckdPut(e.flips.length) + e.flips.map(put).join('');
      }).join('!'));
      const cols = ckdTrace(d).map(s => ckdPutCol(s.col)).join('').replace(/\*+$/, ''), plain = same ? ckdTrace(base).map(s => ckdPutCol(s.col)).join('').replace(/\*+$/, '') : ''; if (cols !== plain) parts.push('c' + cols);
      return parts.length ? [head.make, head.pat, head.seed, head.csym, head.W, head.H, head.weave].concat(parts).join('.') : '';
    }
    function ckdUnpack(text, now) {
      const list = text.split('.'), v = list.slice(0, 7).map(Number), head = { make: v[0], pat: v[1], seed: v[2], csym: v[3], W: v[4], H: v[5], weave: v[6] }, parts = {}; list.slice(7).forEach(s => { parts[s[0]] = s.slice(1); });
      if (['make', 'pat', 'seed', 'csym'].some(k => head[k] !== now[k])) return null;   // changes for another knot
      if (!(Number.isInteger(head.W) && Number.isInteger(head.H) && head.W >= CKD_LEAST && head.H >= CKD_LEAST && head.W <= CKD_MOST && head.H <= CKD_MOST)) return null;
      const sized = head.W !== now.W || head.H !== now.H; if (sized && !parts.s && !parts.m && !parts.k && !parts.x) { const d = ckdBase(now); ckdTint(d, parts.c); return d; }   // only colours or crossings: the pattern at its new size
      let d = ckdBase(head); if (parts.s) { const sq = ckdTakeRow(parts.s, d.sq, 2); if (head.make) d = ckdBase(head, sq); else d.sq.set(sq); }
      const places = ckdPlaces(d); if (parts.m) ckdTakeRow(parts.m, ckdRow(d, d.me), 3).forEach((m, i) => { d.me[ckdAt(d, places[i][0], places[i][1])] = m; });
      if (parts.r) ckdTakeRow(parts.r, places.map(([x, y]) => (ckdWoven(d.weave, x, y) ? 1 : 0)), 2).forEach((on, i) => { d.ri[ckdAt(d, places[i][0], places[i][1])] = on; });
      if (parts.k) d.cuts.set(ckdTakeRow(parts.k, d.cuts, 8));
      if (parts.x != null) d.extras = parts.x === '' ? [] : parts.x.split('!').map(one => {
        const row = ckdTaker(one), bits = CKD_DIGITS.indexOf(row.sign()), col = ckdTakeCol(row), from = row.take() - 1, to = row.take() - 1; let x = 0, y = 0; const get = () => { x += row.signed(); y += row.signed(); return [x / 1000, y / 1000]; }, many = n => { if (n > 20000) throw new Error('damaged'); return Array.from({ length: n }, get); };
        const pts = many(row.take()), flips = many(row.take()); if (pts.length < 2) throw new Error('damaged'); return { pts, flips, closed: (bits & 1) > 0, first: (bits & 2) > 0, freed: (bits & 4) > 0, col, from, to };
      });
      ckdTint(d, parts.c); if (head.weave !== now.weave) ckdWeave(d, now.weave >= 0 ? now.weave : CKD_PATTERNS[now.pat].weave || 0);
      if (sized) { d = ckdResized(d, now.W, now.H); ckdSettle(d); } return d;
    }
    // Gives the strands their own colours. None in the text: those that are there stay
    function ckdTint(d, text) { if (text == null) return; const row = ckdTaker(text); ckdTrace(d).forEach(s => ckdPaint(d, s, row.more ? ckdTakeCol(row) : 0)); }

    /* ---------------- 3. the design and its figure ---------------- */
    const CKD_KEYS = ['make', 'pat', 'seed', 'csym', 'cols', 'rows', 'weave', 'knot', 'corners', 'band', 'gap', 'line'], CKD_MADE = [];
    function ckdMake(P) {
      const key = CKD_KEYS.map(k => P[k]).join('|'), was = CKD_MADE.find(one => one.key === key); if (was) return was;
      const now = ckdHead(P); let d = null; if (P.knot) try { d = ckdUnpack(String(P.knot), now); } catch (e) { d = null; } const own = !!d; d = d || ckdBase(now);
      d.corners = +P.corners || 0; d.width = P.band / 100; d.gap = P.gap / 100; d.line = P.line / 100; const made = { key, d, own, f: ckdFigure(d) }; CKD_MADE.unshift(made); CKD_MADE.length = Math.min(CKD_MADE.length, 6); return made;   // own: something was changed by hand
    }

    /* ---------------- 4. on the page ---------------- */
    // mm: the width of the finished knot, 0 = as large as the page takes
    function ckdView(P, R) { const f = ckdMake(P).f, a = f.area, u = P.mm > 0 ? P.mm / ckdExtent(f, 0)[0] : 1.93 * R / Math.max(a[2] - a[0], a[3] - a[1]); return { u, cx: (a[0] + a[2]) / 2, cy: (a[1] + a[3]) / 2 }; }
    const ckdCss = col => '#' + ckdHex6(col).toLowerCase();
    // The colour of each strand: chosen by hand, else from the page's palette, else the one for all. each: every strand another one
    function ckdColours(P, strands) {
      const pal = PALETTES[state.illumination] || null, row = pal ? [pal.primary, pal.secondary, pal.accent] : CKD_PALETTE.map(ckdCss), all = P.col ? String(P.col) : row[0];
      return strands.map((s, i) => (s.col ? ckdCss(s.col) : P.colour === 'each' ? row[i % row.length] : all));
    }

    /* ---------------- 5. for other tools ---------------- */
    function ckdStrands(P) {
      const R = state.baseRadiusMM || 45, made = ckdMake(P), f = made.f, v = ckdView(P, R), cols = ckdColours(P, f.strands), courses = ckdRound(f), at = p => [(p[0] - v.cx) * v.u, (p[1] - v.cy) * v.u], ways = [];
      const strands = courses.map((c, s) => {
        const pts = [], half = [], to = [];   // to: where each point of the course went
        c.pts.forEach((p, i) => { to.push(pts.length); pts.push(at(p)); half.push(c.half[i]); if (i >= ckdLines(c)) return; const q = ckdNext(c, i), h = c.half[(i + 1) % c.pts.length], n = Math.ceil(ckdFar(p, q) / 0.125 - 1e-9); for (let k = 1; k < n; k++) { pts.push(at(ckdOn(p, q, k / n))); half.push(c.half[i] + (h - c.half[i]) * k / n); } });
        ways.push(to); return { pts, closed: c.closed, col: cols[s], half, len: c.len * v.u, cross: [] };
      });
      courses.forEach((c, s) => c.cross.forEach(k => strands[s].cross.push({ at: ways[s][k.index], over: k.over, other: k.twin.course, otherAt: ways[k.twin.course][k.twin.index] })));
      const w = f.d.width * v.u, box = [Infinity, Infinity, -Infinity, -Infinity]; strands.forEach(s => ckdBoxOf(s.pts, box));
      return { strands, width: w, box: strands.length ? [box[0] - w / 2, box[1] - w / 2, box[2] + w / 2, box[3] + w / 2] : [0, 0, 0, 0], unit: v.u, grid: [f.d.W, f.d.H], turn: P._t || 0 };
    }
