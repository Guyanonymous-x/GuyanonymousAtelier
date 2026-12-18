    /**
     * V6.1: sudoku puzzles (Dave, 17 December 2026: sudoku "started as puzzles, just as the logic puzzle one is", with "a
     * mode to print blank sheets", "so that teachers could make simple sudoku for kids (at each skill level)", "including
     * the smaller patterns (4 cells with 4 cells each for example)").
     * 511 Sudoku puzzles: 4 × 4 (2 × 2 boxes), 6 × 6 (2 × 3 boxes) and 9 × 9, ten levels, numbers, letters or shapes,
     * an answer key with a worked solution, a blank sheet, and play on screen. (143 still prints blank sudoku paper.)
     *
     * How a puzzle is made: a full grid is drawn at random, then squares are emptied one at a time, each only if the
     * solver below can still finish the puzzle with the methods the level allows. The solver only makes the deductions a
     * person makes, so every puzzle has exactly one answer, and its notes are the worked solution.
     */
    const SUDOKU = (() => {
      const CAT = 'Games & puzzles';
      const T = (s, ...a) => I18N.T(s, ...a);
      const tw = (s, z) => METRIC.tw(s, z);
      const cap = s => (s ? s.charAt(0).toLocaleUpperCase() + s.slice(1) : s);
      const shuffle = (A, r) => { for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; };
      const bit = d => 1 << d;
      const bits = m => { const o = []; for (let d = 1; d <= 9; d++) if (m & bit(d)) o.push(d); return o; };
      const count = m => { let k = 0; while (m) { m &= m - 1; k++; } return k; };

      /* ================= the grid ================= */
      // box width and height for each size
      const BOX = { 4: [2, 2], 6: [3, 2], 9: [3, 3] };
      const GEO = {};
      function geo(n) {
        if (GEO[n]) return GEO[n];
        const [bw, bh] = BOX[n], N = n * n, units = [];
        for (let r = 0; r < n; r++) units.push({ k: 'row', i: r, cells: [...Array(n).keys()].map(c => r * n + c) });
        for (let c = 0; c < n; c++) units.push({ k: 'col', i: c, cells: [...Array(n).keys()].map(r => r * n + c) });
        const across = n / bw;
        for (let b = 0; b < n; b++) {
          const r0 = Math.floor(b / across) * bh, c0 = (b % across) * bw, cells = [];
          for (let r = 0; r < bh; r++) for (let c = 0; c < bw; c++) cells.push((r0 + r) * n + c0 + c);
          units.push({ k: 'box', i: b, cells });
        }
        const boxOf = c => Math.floor(Math.floor(c / n) / bh) * across + Math.floor((c % n) / bw);
        const peers = [...Array(N).keys()].map(c => { const s = new Set(); units.forEach(u => { if (u.cells.includes(c)) u.cells.forEach(x => { if (x !== c) s.add(x); }); }); return [...s]; });
        return (GEO[n] = { n, N, bw, bh, units, peers, boxOf, full: ((1 << (n + 1)) - 2) });
      }

      // a full grid at random
      function fill(n, r) {
        const G = geo(n), g = new Array(G.N).fill(0);
        const go = c => {
          if (c === G.N) return true;
          let used = 0; G.peers[c].forEach(p => { used |= bit(g[p]); });
          for (const d of shuffle(bits(G.full & ~used), r)) { g[c] = d; if (go(c + 1)) return true; }
          g[c] = 0; return false;
        };
        go(0);
        return g;
      }

      // how many answers (stops at 2): used only by the tests
      function answers(giv, n) {
        const G = geo(n), g = giv.slice(); let found = 0;
        const go = () => {
          let best = -1, bm = 0, bc = 99;
          for (let c = 0; c < G.N; c++) if (!g[c]) { let used = 0; G.peers[c].forEach(p => { used |= bit(g[p]); }); const m = G.full & ~used, k = count(m); if (k < bc) { bc = k; best = c; bm = m; if (!k) return; } }
          if (best < 0) { found++; return; }
          for (const d of bits(bm)) { g[best] = d; go(); if (found > 1) break; }
          g[best] = 0;
        };
        go();
        return found;
      }

      /* ================= the solver ================= */
      // tier 1: the last empty square of a row, column or box; 2: also "the only place for it" and "the only one that
      // fits"; 3: also "it must be in this row of the box" (locked candidates); 4: also two squares that share two choices.
      function solve(giv, n, tier, rec) {
        const G = geo(n), g = giv.slice(), elim = new Array(G.N).fill(0), steps = [];
        const cand = c => { if (g[c]) return 0; let used = 0; G.peers[c].forEach(p => { used |= bit(g[p]); }); return G.full & ~used & ~elim[c]; };
        const place = (c, v, st) => { g[c] = v; if (rec) steps.push(Object.assign({ c, v }, st)); };
        const order = G.units.filter(u => u.k === 'box').concat(G.units.filter(u => u.k !== 'box'));
        for (let guard = 0; guard < 4 * G.N * n; guard++) {
          if (g.every(Boolean)) return { ok: true, steps, g };
          let done = false;
          // the last empty square of a unit
          for (const u of order) {
            const empty = u.cells.filter(c => !g[c]);
            if (empty.length !== 1) continue;
            let have = 0; u.cells.forEach(c => { have |= bit(g[c]); });
            const v = bits(G.full & ~have)[0], c = empty[0];
            if (!v || !(cand(c) & bit(v))) return { ok: false, steps, g };
            place(c, v, { t: 'full', u }); done = true; break;
          }
          if (done) continue;
          if (tier < 2) return { ok: false, steps, g };
          // the only place in a unit for a symbol
          for (const u of order) {
            let have = 0; u.cells.forEach(c => { have |= bit(g[c]); });
            for (const v of bits(G.full & ~have)) {
              const at = u.cells.filter(c => cand(c) & bit(v));
              if (at.length === 0) return { ok: false, steps, g };
              if (at.length === 1) { place(at[0], v, { t: 'hs', u }); done = true; break; }
            }
            if (done) break;
          }
          if (done) continue;
          // the only symbol that fits a square
          for (let c = 0; c < G.N && !done; c++) {
            if (g[c]) continue;
            const m = cand(c);
            if (!m) return { ok: false, steps, g };
            if (count(m) === 1) { place(c, bits(m)[0], { t: 'ns' }); done = true; }
          }
          if (done) continue;
          if (tier < 3) return { ok: false, steps, g };
          // locked candidates: in one unit, a symbol's places all lie in one other unit
          for (const u of G.units) {
            for (let v = 1; v <= n && !done; v++) {
              const at = u.cells.filter(c => cand(c) & bit(v));
              if (at.length < 2) continue;
              for (const w of G.units) {
                if (w === u || (u.k !== 'box' && w.k !== 'box') || !at.every(c => w.cells.includes(c))) continue;
                const out = w.cells.filter(c => !u.cells.includes(c) && (cand(c) & bit(v)));
                if (!out.length) continue;
                out.forEach(c => { elim[c] |= bit(v); });
                if (rec) steps.push({ t: 'lock', u, w, v, out });
                done = true; break;
              }
            }
            if (done) break;
          }
          if (done) continue;
          if (tier < 4) return { ok: false, steps, g };
          // two squares of a unit that can only hold the same two symbols
          for (const u of G.units) {
            const two = u.cells.filter(c => count(cand(c)) === 2);
            for (let i = 0; i < two.length && !done; i++) for (let j = i + 1; j < two.length && !done; j++) {
              const m = cand(two[i]);
              if (m !== cand(two[j])) continue;
              const out = u.cells.filter(c => c !== two[i] && c !== two[j] && (cand(c) & m));
              if (!out.length) continue;
              out.forEach(c => { elim[c] |= m; });
              if (rec) steps.push({ t: 'pair', u, a: two[i], b: two[j], vs: bits(m), out });
              done = true;
            }
            if (done) break;
          }
          if (!done) return { ok: false, steps, g };
        }
        return { ok: false, steps, g };
      }

      /* ================= levels ================= */
      // n: size; tier: the methods allowed; giv: the fewest given squares to aim for; need: the method the puzzle must use
      const LEVELS = {
        1: { n: 4, tier: 1, giv: 12 }, 2: { n: 4, tier: 2, giv: 9 }, 3: { n: 4, tier: 2, giv: 4 },
        4: { n: 6, tier: 2, giv: 22 }, 5: { n: 6, tier: 2, giv: 15 }, 6: { n: 6, tier: 3, giv: 9 },
        7: { n: 9, tier: 2, giv: 40 }, 8: { n: 9, tier: 2, giv: 30 }, 9: { n: 9, tier: 3, giv: 26 }, 10: { n: 9, tier: 4, giv: 22, need: 3 }
      };
      const made = new Map();
      function make(lv, seed) {
        const key = lv + ':' + seed;
        if (made.has(key)) return made.get(key);
        const L = LEVELS[lv] || LEVELS[3], n = L.n, G = geo(n), r = makeRng((seed | 0) * 7919 + lv * 131 + 17);
        let best = null;
        for (let t = 0; t < (L.need ? 24 : 1); t++) {
          const sol = fill(n, r), giv = sol.slice();
          let left = G.N;
          for (const c of shuffle([...Array(G.N).keys()], r)) {
            if (left <= L.giv) break;
            if (!giv[c]) continue;
            const two = n === 9 && G.N - 1 - c !== c && giv[G.N - 1 - c] ? [c, G.N - 1 - c] : [c];   // 9 × 9: in pairs, for a symmetric pattern
            two.forEach(x => { giv[x] = 0; });
            if (solve(giv, n, L.tier).ok) left -= two.length; else two.forEach(x => { giv[x] = sol[x]; });
          }
          const hard = !L.need || !solve(giv, n, L.need - 1).ok;
          if (!best || (hard && !best.hard) || (hard === best.hard && left < best.left)) best = { sol, giv, left, hard };
          if (hard) break;
        }
        const pz = { lv, n, sol: best.sol, giv: best.giv, steps: solve(best.giv, n, L.tier, true).steps };
        if (made.size > 200) made.clear();
        made.set(key, pz);
        return pz;
      }

      /* ================= words ================= */
      // i18n-skip-start (names of the shapes as keys, colours)
      const SHAPES = ['circle', 'triangle', 'square', 'star', 'heart', 'diamond'];
      const SHAPE_COL = ['#c0392b', '#2471a3', '#229954', '#d68910', '#c2185b', '#7d3c98'];
      const GLYPHS = ['\u25CF', '\u25B2', '\u25A0', '\u2605', '\u2665', '\u25C6'];
      // i18n-skip-end
      const SHAPE_NAME = { circle: () => T('the circle'), triangle: () => T('the triangle'), square: () => T('the square'), star: () => T('the star'), heart: () => T('the heart'), diamond: () => T('the diamond') };
      const kind = (P, n) => (P.sdSym === 'shapes' && n <= 6 ? 'shapes' : P.sdSym === 'letters' ? 'letters' : 'digits');
      const symText = (P, n, v) => (kind(P, n) === 'letters' ? 'ABCDEFGHI'[v - 1] : String(v));
      const symName = (P, n, v) => (kind(P, n) === 'shapes' ? SHAPE_NAME[SHAPES[v - 1]]() : symText(P, n, v));
      // in the sentences about a method, a bare "2" next to "row 2" is hard to read: "the number 2", "the letter B"
      const symWord = (P, n, v) => (kind(P, n) === 'shapes' ? SHAPE_NAME[SHAPES[v - 1]]() : kind(P, n) === 'letters' ? T('the letter {1}', symText(P, n, v)) : T('the number {1}', v));
      function boxName(n, i) {
        if (n === 4) return [T('the top-left box'), T('the top-right box'), T('the bottom-left box'), T('the bottom-right box')][i];
        if (n === 6) return [T('the top-left box'), T('the top-right box'), T('the middle-left box'), T('the middle-right box'), T('the bottom-left box'), T('the bottom-right box')][i];
        return [T('the top-left box'), T('the top-middle box'), T('the top-right box'), T('the middle-left box'), T('the centre box'), T('the middle-right box'), T('the bottom-left box'), T('the bottom-middle box'), T('the bottom-right box')][i];
      }
      const unitName = (n, u) => (u.k === 'row' ? T('row {1}', u.i + 1) : u.k === 'col' ? T('column {1}', u.i + 1) : boxName(n, u.i));
      const cellName = (n, c) => T('row {1}, column {2}', Math.floor(c / n) + 1, (c % n) + 1);
      function stepText(P, pz, s) {
        const n = pz.n, sym = v => symName(P, n, v), word = v => symWord(P, n, v), at = cap(cellName(n, s.c != null ? s.c : 0));
        if (s.t === 'full') return T('{1}: {2}. It is the only empty square left in {3}.', at, sym(s.v), unitName(n, s.u));
        if (s.t === 'hs') return T('{1}: {2}. In {3}, there is no other place for {4}.', at, sym(s.v), unitName(n, s.u), word(s.v));
        if (s.t === 'ns') return T('{1}: {2}. All the others are already in its row, its column or its box.', at, sym(s.v));
        if (s.t === 'lock') return T('In {1}, {2} can only go in squares that are also in {3}, so {2} cannot go anywhere else in {3}.', unitName(n, s.u), word(s.v), unitName(n, s.w));
        return T('In {1}, the squares at {2} and at {3} can only hold {4} and {5}, so {4} and {5} cannot go anywhere else in {1}.', unitName(n, s.u), cellName(n, s.a), cellName(n, s.b), word(s.vs[0]), word(s.vs[1]));
      }
      function rules(P, n) {
        const k = kind(P, n);
        const main = k === 'shapes' ? T('Draw a shape in every empty square so that each row, each column and each box has every shape exactly once.')
          : k === 'letters' ? T('Write a letter in every empty square so that each row, each column and each box has every letter from A to {1} exactly once.', 'ABCDEFGHI'[n - 1])
            : T('Write a number in every empty square so that each row, each column and each box has every number from 1 to {1} exactly once.', n);
        return main + (n < 9 ? ' ' + T('A box is a group of squares inside the thick lines.') : '');
      }

      /* ================= drawing ================= */
      function drawSym(g, P, n, v, cx, cy, s, given) {
        const k = kind(P, n), ink = given ? (P.textCol || '#222') : (P.sdMark || '#c0392b');
        if (k !== 'shapes') { const z = s * 0.62; g.text(symText(P, n, v), cx, cy + z * 0.36, { size: z, align: 'center', bold: given, c: ink, free: true }); return; }
        const R = s * 0.3, col = P.sdColour !== false ? SHAPE_COL[v - 1] : ink, o = { c: col, w: Math.max(0.2, s * 0.03) };
        const ring = (m, f) => [...Array(m).keys()].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / m; const rr = f ? f(i) : R; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; });
        const name = SHAPES[v - 1];
        if (name === 'circle') g.circle(cx, cy, R * 0.92, o, col);
        else if (name === 'triangle') g.poly(ring(3).map(([x, y]) => [x, y + R * 0.18]), o, true, col);
        else if (name === 'square') g.rect(cx - R * 0.8, cy - R * 0.8, R * 1.6, R * 1.6, o, col);
        else if (name === 'star') g.poly(ring(10, i => (i % 2 ? R * 0.45 : R * 1.05)), o, true, col);
        else if (name === 'diamond') g.poly([[cx, cy - R * 1.05], [cx + R * 0.75, cy], [cx, cy + R * 1.05], [cx - R * 0.75, cy]], o, true, col);
        else { const pts = []; for (let i = 0; i < 40; i++) { const t = i / 40 * 2 * Math.PI; pts.push([cx + R * 0.062 * 16 * Math.pow(Math.sin(t), 3), cy - R * 0.062 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - R * 0.1]); } g.poly(pts, o, true, col); }
      }
      // one grid; what: 'puzzle', 'answer' or 'blank'
      function drawGrid(g, P, n, pz, x0, y0, s, what) {
        const G = geo(n), col = P.sdCol || '#1f618d', thin = { c: '#8a979e', w: 0.2 }, thick = { c: col, w: 0.6 }, segs = [], bold = [];
        if (pz) for (let c = 0; c < G.N; c++) {
          const x = x0 + (c % n) * s, y = y0 + Math.floor(c / n) * s;
          if (pz.giv[c]) drawSym(g, P, n, pz.giv[c], x + s / 2, y + s / 2, s, true);
          else if (what === 'answer') { g.fillRect(x, y, s, s, P.sdMark || '#c0392b', 0.1); drawSym(g, P, n, pz.sol[c], x + s / 2, y + s / 2, s, false); }
        }
        for (let k = 1; k < n; k++) {
          (k % G.bw ? segs : bold).push([x0 + k * s, y0, x0 + k * s, y0 + n * s]);
          (k % G.bh ? segs : bold).push([x0, y0 + k * s, x0 + n * s, y0 + k * s]);
        }
        g.lines(segs, thin); g.lines(bold, thick);
        g.rect(x0, y0, n * s, n * s, { c: col, w: 0.8 });
      }
      // the symbols to use, in a row
      function drawKey(g, P, n, x, y, z) {
        const col = P.sdCol || '#1f618d', lab = T('Use:');
        g.text(lab, x, y + z * 0.62, { size: z * 0.55, bold: true, c: col, free: true });
        let xx = x + tw(lab, z * 0.55) + 3;
        for (let v = 1; v <= n; v++) { g.rect(xx, y, z, z, { c: '#8a979e', w: 0.2 }); drawSym(g, P, n, v, xx + z / 2, y + z / 2, z, true); xx += z + 1.5; }
      }

      /* ================= pages ================= */
      const HEAD1 = 25, HEAD2 = 17;
      function areaOf(P) {
        const [W, H] = pageDims(P);
        let A = { x: +P.ml, y: +P.mt, w: W - P.ml - P.mr, h: H - P.mt - P.mb };
        if (A.w < 10 || A.h < 10) A = { x: 2, y: 2, w: W - 4, h: H - 4 };
        let hh = 0; if (P.header === 'title' || P.header === 'full') hh += 8.5; if (P.header === 'nameDate' || P.header === 'full') hh += 8.5;
        if (hh) { A.y += hh + 2; A.h -= hh + 2; }
        if (P.ruler) A.h -= 10;
        return A;
      }
      function wrap(s, w, z) { const out = []; let cur = ''; String(s).split(/\s+/).filter(Boolean).forEach(t => { const m = cur ? cur + ' ' + t : t; if (cur && tw(m, z) > w) { out.push(cur); cur = t; } else cur = m; }); if (cur) out.push(cur); return out; }
      const levelOf = P => (LEVELS[P.sdLevel] ? +P.sdLevel : 3);
      const sizeOf = P => (P.sdMode === 'blank' ? +P.sdSize || 4 : LEVELS[levelOf(P)].n);
      const puzzles = P => { const k = Math.max(1, Math.min(6, +P.sdCount || 1)), lv = levelOf(P); return [...Array(k).keys()].map(i => make(lv, ((P.seed | 0) - 1) * 6 + i + 1)); };
      // where the grids go in an area: one column or two
      function cellsIn(A, k, lab, sMax, n, foot) {
        foot = foot || 0;
        const cols = k === 1 ? 1 : 2, rows = Math.ceil(k / cols), gap = 8;
        const w = (A.w - gap * (cols - 1)) / cols, h = (A.h - gap * (rows - 1)) / rows;
        const s = Math.min(sMax, w / n, (h - lab - foot) / n);
        const free = Math.max(0, h - lab - foot - s * n), off = rows === 1 ? Math.min(free / 2, 6) : free / 2;
        return [...Array(k).keys()].map(i => { const cx = A.x + (i % cols) * (w + gap), cy = A.y + Math.floor(i / cols) * (h + gap), y = cy + lab + off; return { x: cx + (w - s * n) / 2, y, s, ly: y - 1.5, lx: cx + (w - s * n) / 2 }; });
      }
      const SMAX = { 4: 30, 6: 22, 9: 16 };
      const plans = new Map();
      function plan(P) {
        const A = areaOf(P), key = JSON.stringify([I18N.cur, A, P.sdMode, P.sdLevel, P.sdSize, P.sdCount, P.seed, P.sdSym, P.key, P.sdWork]);
        if (plans.has(key)) return plans.get(key);
        const pl = { A, pages: [{ t: 'puzzles' }] };
        if (P.sdMode !== 'blank' && P.key) {
          const pzs = puzzles(P), ss = 3.3, lh = ss * 1.35, ind = tw('000.', ss) + 1.5;
          const k = pzs.length, n = pzs[0].n, room = k === 1 ? A.h * 0.42 : k <= 2 ? A.h * 0.45 : A.h * 0.62;
          const ansH = Math.max(...cellsIn({ x: A.x, y: 0, w: A.w, h: room }, k, k > 1 ? 6 : 0, SMAX[n], n).map(c => c.y + c.s * n));
          let cur = { t: 'answers', ansH, items: [] }, y = HEAD2 + ansH + 6;
          pl.pages.push(cur);
          if (P.sdWork !== false) pzs.forEach((pz, p) => {
            const add = (it, h) => { if (y + h > A.h) { cur = { t: 'work', items: [] }; pl.pages.push(cur); y = HEAD2 + 4; } cur.items.push(Object.assign({ y }, it)); y += h; };
            if (k > 1) add({ head: T('Puzzle {1}', p + 1) }, ss * 1.9);
            else if (!p) add({ head: T('Worked solution') }, ss * 1.9);
            pz.steps.forEach((st, i) => { const L = wrap(stepText(P, pz, st), A.w - ind, ss); add({ n: i + 1, L }, L.length * lh + ss * 0.3); });
          });
          Object.assign(pl, { ss, lh, ind });
        }
        if (plans.size > 40) plans.clear();
        plans.set(key, pl);
        return pl;
      }

      function draw(g, P, A, local) {
        const pl = plan(P), pg = pl.pages[Math.min(local, pl.pages.length - 1)], col = P.sdCol || '#1f618d', n = sizeOf(P);
        const dy = A.y - pl.A.y, Y = v => pl.A.y + dy + v;
        const title = I18N.mark((P.title && P.title.trim()) || T('Sudoku'));
        const k = Math.max(1, Math.min(6, +P.sdCount || 1));
        if (P.sdMode === 'blank') {
          METRIC.head(g, P, A, title, I18N.mark(T('Make your own sudoku: {1} × {1}', n)), true);
          const lines = wrap(T('Write the symbols you will use in the boxes under each grid, then fill in a few squares to start your puzzle.'), A.w, 3.4);
          lines.forEach((t, i) => g.text(t, A.x, Y(HEAD1 + 3.4 + i * 4.6), { size: 3.4, c: P.textCol, free: true }));
          const top = HEAD1 + lines.length * 4.6 + 4, foot = 13;
          const cs = cellsIn({ x: A.x, y: Y(top), w: A.w, h: A.h - top }, k, 0, SMAX[n], n, foot);
          cs.forEach(c => {
            const s2 = c.s, x0 = c.x;
            drawGrid(g, P, n, null, x0, c.y, s2, 'blank');
            // boxes for the symbols, under the grid
            const z = Math.min(8, (s2 * n - tw(T('Symbols:'), 3.2) - 3) / n - 1), yy = c.y + s2 * n + 3;
            g.text(T('Symbols:'), x0, yy + z * 0.65, { size: 3.2, bold: true, c: col, free: true });
            let xx = x0 + tw(T('Symbols:'), 3.2) + 2.5;
            for (let v = 0; v < n; v++) { g.rect(xx, yy, z, z, { c: '#8a979e', w: 0.25 }); xx += z + 1; }
          });
          return '';
        }
        const pzs = puzzles(P);
        const lvTxt = I18N.mark(T('{1} × {1}, level {2}', n, levelOf(P)));
        if (pg.t === 'puzzles') {
          METRIC.head(g, P, A, title, lvTxt, true);
          const R = wrap(rules(P, n), A.w, 3.6);
          R.forEach((t, i) => g.text(t, A.x, Y(HEAD1 + 3.6 + i * 5), { size: 3.6, c: P.textCol, free: true }));
          let top = HEAD1 + R.length * 5 + 2;
          const z = n === 9 ? 6 : 8;
          drawKey(g, P, n, A.x, Y(top), z); top += z + 5;
          const cs = cellsIn({ x: A.x, y: Y(top), w: A.w, h: A.h - top }, k, k > 1 ? 6 : 0, SMAX[n], n);
          cs.forEach((c, i) => { if (k > 1) g.text(T('Puzzle {1}', i + 1), c.lx, c.ly, { size: 3.6, bold: true, c: col, free: true }); drawGrid(g, P, n, pzs[i], c.x, c.y, c.s, 'puzzle'); });
          return '';
        }
        METRIC.head(g, P, A, title, I18N.mark(pg.t === 'answers' ? T('Answers') : T('Worked solution (continued)')), false);
        if (pg.t === 'answers') {
          const cs = cellsIn({ x: A.x, y: Y(HEAD2), w: A.w, h: pg.ansH }, k, k > 1 ? 6 : 0, SMAX[n], n);
          cs.forEach((c, i) => { if (k > 1) g.text(T('Puzzle {1}', i + 1), c.lx, c.ly, { size: 3.6, bold: true, c: col, free: true }); drawGrid(g, P, n, pzs[i], c.x, c.y, c.s, 'answer'); });
        }
        pg.items.forEach(it => {
          if (it.head) { g.text(it.head, A.x, Y(it.y + pl.ss * 1.2), { size: pl.ss * 1.15, bold: true, c: col, free: true }); return; }
          g.text(`${it.n}.`, A.x, Y(it.y + pl.ss), { size: pl.ss, bold: true, c: col, free: true });
          it.L.forEach((t, j) => g.text(t, A.x + pl.ind, Y(it.y + pl.ss + j * pl.lh), { size: pl.ss, c: P.textCol, free: true }));
        });
        return '';
      }

      /* ================= playing on screen ================= */
      // i18n-skip-start (styles and key names, not text)
      const CSS = {
        ov: 'position:fixed;inset:0;z-index:9999;background:rgba(12,9,6,0.82);overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:18px;',
        box: 'background:#fbf7ee;color:#1b2631;max-width:900px;width:100%;border-radius:10px;border:1px solid rgba(212,172,92,0.6);padding:18px 20px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45;',
        top: 'display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:6px;flex-wrap:wrap;',
        h2: c => `margin:0;font-size:22px;font-weight:700;color:${c};`,
        btn: 'padding:6px 14px;border-radius:6px;',
        p: 'margin:0 0 10px;max-width:640px;',
        wrap: 'display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start;',
        table: c => `border-collapse:collapse;border:3px solid ${c};`,
        td: 'padding:0;',
        cell: (z, bl, bt, c) => `width:${z}px;height:${z}px;font-size:${Math.round(z * 0.6)}px;line-height:1;padding:0;cursor:pointer;background:#fff;border:1px solid #aab7b8;${bl ? 'border-left:3px solid ' + c + ';' : ''}${bt ? 'border-top:3px solid ' + c + ';' : ''}`,
        pad: 'display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;max-width:420px;',
        padBtn: z => `min-width:${z}px;height:${z}px;font-size:${Math.round(z * 0.55)}px;border-radius:6px;border:1px solid #aab7b8;background:#fff;cursor:pointer;`,
        ctl: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px;',
        msg: 'margin:10px 0 0;min-height:1.5em;max-width:640px;',
        notes: 'display:grid;width:100%;height:100%;font-size:10px;line-height:1;color:#5d6d7e;align-items:center;justify-items:center;',
        noteCols: k => `repeat(${k},1fr)`,
        choose: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;',
        erase: '0 10px'
      };
      const MOVES = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }, ESC = 'Escape', BTN = 'brass-btn font-mono-tech', ERASE_KEYS = ['Backspace', 'Delete', '0'];
      // i18n-skip-end
      function play(P) {
        if (P.sdMode === 'blank') P = Object.assign({}, P, { sdMode: 'puzzle', sdLevel: { 4: '2', 6: '5', 9: '8' }[+P.sdSize || 4] });   // a puzzle of the same size
        const pzs = puzzles(P), col = P.sdCol || '#1f618d', ans = P.sdMark || '#c0392b';
        const document = playDoc();   // V8: the second-screen window, when the sudoku is played there
        const old = document.getElementById('sudoku-play'); if (old) old.remove();
        const back = document.activeElement;
        const mk = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };
        const ov = mk('div', CSS.ov); ov.id = 'sudoku-play'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
        const box = mk('div', CSS.box); ov.appendChild(box);
        const title = (P.title && P.title.trim()) || T('Sudoku');
        ov.setAttribute('aria-label', title);
        const top = mk('div', CSS.top), h2 = mk('h2', CSS.h2(col), title); top.appendChild(h2);
        const choose = mk('div', CSS.choose);
        const closeB = mk('button', CSS.btn, T('Close')); closeB.type = 'button'; closeB.className = BTN;
        top.appendChild(choose); top.appendChild(closeB); box.appendChild(top);
        const body = mk('div'); box.appendChild(body);
        let onType = null;
        function show(p) {
          body.textContent = '';
          choose.textContent = '';
          if (pzs.length > 1) pzs.forEach((_, i) => { const b = mk('button', CSS.btn, T('Puzzle {1}', i + 1)); b.type = 'button'; b.className = BTN; b.setAttribute('aria-pressed', String(i === p)); if (i === p) b.style.outline = '2px solid ' + col; b.addEventListener('click', () => show(i)); choose.appendChild(b); });
          const pz = pzs[p], n = pz.n, G = geo(n), shapes = kind(P, n) === 'shapes';
          body.appendChild(mk('p', CSS.p, rules(P, n)));
          const U = pz.giv.slice(), notes = new Array(G.N).fill(0), z = n === 4 ? 64 : n === 6 ? 52 : 42;
          let sel = U.findIndex(v => !v), noteMode = false;
          const wrapD = mk('div', CSS.wrap); body.appendChild(wrapD);
          const left = mk('div'); wrapD.appendChild(left);
          const tbl = mk('table', CSS.table(col)), btns = [];
          const glyph = v => (shapes ? GLYPHS[v - 1] : symText(P, n, v));
          const word = v => (shapes ? symName(P, n, v) : symText(P, n, v));
          function paint(c) {
            const b = btns[c], v = U[c];
            b.textContent = '';
            b.style.background = c === sel ? '#fdebd0' : '#fff';
            if (v) { b.textContent = glyph(v); b.style.color = pz.giv[c] ? '#1b2631' : shapes && P.sdColour !== false ? SHAPE_COL[v - 1] : ans; b.style.fontWeight = pz.giv[c] ? '700' : '400'; }
            else if (notes[c]) { const d = mk('div', CSS.notes); d.style.gridTemplateColumns = CSS.noteCols(G.bw); for (let v2 = 1; v2 <= n; v2++) d.appendChild(mk('span', null, notes[c] & bit(v2) ? glyph(v2) : '')); b.appendChild(d); }
            b.setAttribute('aria-label', T('{1}: {2}', cap(cellName(n, c)), v ? word(v) : T('empty square')) + (pz.giv[c] ? ' ' + T('(given)') : ''));
          }
          const paintAll = () => btns.forEach((_, c) => paint(c));
          for (let r = 0; r < n; r++) {
            const tr = mk('tr');
            for (let c0 = 0; c0 < n; c0++) {
              const c = r * n + c0, td = mk('td', CSS.td);
              const b = mk('button', CSS.cell(z, c0 && !(c0 % G.bw), r && !(r % G.bh), col)); b.type = 'button';
              b.addEventListener('click', () => { const was = sel; sel = c; paint(was); paint(c); });
              b.addEventListener('focus', () => { const was = sel; sel = c; if (was >= 0) paint(was); paint(c); });
              btns.push(b); td.appendChild(b); tr.appendChild(td);
            }
            tbl.appendChild(tr);
          }
          left.appendChild(tbl);
          const right = mk('div'); wrapD.appendChild(right);
          let msg = null;
          const put = v => {
            if (sel < 0 || pz.giv[sel]) return;
            if (noteMode && v) notes[sel] ^= bit(v); else { U[sel] = v; if (v) notes[sel] = 0; }
            paint(sel); flash([]); msg.textContent = '';
            if (U.every((x, i) => x === pz.sol[i])) { msg.style.color = '#1e8449'; msg.textContent = T('Solved! Every square is right.'); }
          };
          const pad = mk('div', CSS.pad);
          for (let v = 1; v <= n; v++) { const b = mk('button', CSS.padBtn(n === 9 ? 40 : 48), glyph(v)); b.type = 'button'; if (shapes && P.sdColour !== false) b.style.color = SHAPE_COL[v - 1]; b.setAttribute('aria-label', T('Put {1}', word(v))); b.addEventListener('click', () => { put(v); if (btns[sel]) btns[sel].focus(); }); pad.appendChild(b); }
          const er = mk('button', CSS.padBtn(48), T('Erase')); er.type = 'button'; er.style.padding = CSS.erase; er.addEventListener('click', () => { put(0); if (btns[sel]) btns[sel].focus(); }); pad.appendChild(er);
          right.appendChild(pad);
          const ctl = mk('div', CSS.ctl);
          const btn = t => { const b = mk('button', CSS.btn, t); b.type = 'button'; b.className = BTN; ctl.appendChild(b); return b; };
          const bNotes = btn(T('Notes: off')), bCheck = btn(T('Check')), bHint = btn(T('Hint')), bAns = btn(T('Show answer')), bClear = btn(T('Start again'));
          right.appendChild(ctl);
          msg = mk('p', CSS.msg); msg.setAttribute('aria-live', 'polite'); right.appendChild(msg);
          const flash = list => { paintAll(); list.forEach(c => { btns[c].style.background = '#f5b7b1'; }); };
          bNotes.addEventListener('click', () => { noteMode = !noteMode; bNotes.textContent = noteMode ? T('Notes: on') : T('Notes: off'); bNotes.setAttribute('aria-pressed', String(noteMode)); });
          bCheck.addEventListener('click', () => {
            const wrong = [], filled = U.filter((v, c) => v && !pz.giv[c]).length;
            U.forEach((v, c) => { if (v && v !== pz.sol[c]) wrong.push(c); });
            flash(wrong);
            msg.style.color = wrong.length ? '#a93226' : '#1e8449';
            msg.textContent = !filled ? T('Fill in some squares first.') : wrong.length === 1 ? T('One square is wrong.') : wrong.length ? T('{1} squares are wrong.', wrong.length) : U.every(Boolean) ? T('Solved! Every square is right.') : T('Everything so far is right.');
          });
          bHint.addEventListener('click', () => {
            msg.style.color = '#1b2631';
            const wrong = U.findIndex((v, c) => v && v !== pz.sol[c]);
            if (wrong >= 0) { flash([wrong]); msg.textContent = T('First fix the square marked in red.'); return; }
            const st = pz.steps.find(s => (s.c != null ? !U[s.c] : true) && (s.c != null || s.out.some(c => !U[c])));
            if (!st || U.every(Boolean)) { flash([]); msg.textContent = T('No hint needed: the grid is complete.'); return; }
            const marks = st.c != null ? [st.c] : st.out.filter(c => !U[c]);
            paintAll(); marks.forEach(c => { btns[c].style.background = '#d6eaf8'; });
            msg.textContent = T('Hint: {1}', stepText(P, pz, st));
          });
          bAns.addEventListener('click', () => { pz.sol.forEach((v, c) => { U[c] = v; }); notes.fill(0); paintAll(); msg.style.color = '#1b2631'; msg.textContent = T('Here is the answer.'); });
          bClear.addEventListener('click', () => { pz.giv.forEach((v, c) => { U[c] = v; }); notes.fill(0); paintAll(); msg.textContent = ''; });
          onType = e => {
            if (e.target && e.target.tagName === 'BUTTON' && !btns.includes(e.target)) return;
            const d = MOVES[e.key];
            if (d && sel >= 0) { const r = Math.floor(sel / n) + d[0], c = (sel % n) + d[1]; if (r >= 0 && r < n && c >= 0 && c < n) btns[r * n + c].focus(); e.preventDefault(); return; }
            if (ERASE_KEYS.includes(e.key)) { put(0); e.preventDefault(); return; }
            const key = String(e.key).toUpperCase();
            let v = kind(P, n) === 'letters' ? 'ABCDEFGHI'.indexOf(key) + 1 : +key;
            if (v >= 1 && v <= n) { put(v); e.preventDefault(); }
          };
          paintAll();
          (btns[sel] || closeB).focus();
        }
        function close() { ov.remove(); document.removeEventListener('keydown', onKey, true); if (back && back.focus) back.focus(); }
        function onKey(e) { if (e.key === ESC) { e.preventDefault(); e.stopPropagation(); close(); return; } if (onType && ov.contains(e.target)) onType(e); }
        closeB.addEventListener('click', close);
        ov.addEventListener('click', e => { if (e.target === ov) close(); });
        document.addEventListener('keydown', onKey, true);
        document.body.appendChild(ov);
        show(0);
      }

      /* ================= the template ================= */
      const on = (p, f) => Object.assign(p, { on: f });
      const puz = P => P.sdMode !== 'blank';
      const LEVEL_OPTS = [['1', 'Level 1: 4 × 4, a few gaps (age 5 and up)'], ['2', 'Level 2: 4 × 4, easy'], ['3', 'Level 3: 4 × 4, harder'],
        ['4', 'Level 4: 6 × 6, easy'], ['5', 'Level 5: 6 × 6, medium'], ['6', 'Level 6: 6 × 6, hard'],
        ['7', 'Level 7: 9 × 9, easy'], ['8', 'Level 8: 9 × 9, medium'], ['9', 'Level 9: 9 × 9, hard'], ['10', 'Level 10: 9 × 9, very hard']];
      defTemplate(511, 'sudoku', 'Sudoku puzzles', CAT,
        'Sudoku puzzles in ten levels, from a 4 × 4 grid with a few gaps for five-year-olds to very hard 9 × 9 puzzles; 6 × 6 grids in between. Numbers, letters, or coloured shapes for the youngest. One to six puzzles a page, each with exactly one answer. The answer key shows each solved grid and a worked solution that says why each square must hold what it holds. A blank sheet lets pupils make their own. It can also be played on screen.',
        [pSel('sdMode', 'Sheet type', 'puzzle', [['puzzle', 'Puzzles to solve'], ['blank', 'Blank grids to make your own sudoku']], { rebuild: true }),
          on(pSel('sdLevel', 'Sudoku level', '2', LEVEL_OPTS), puz),
          on(pSel('sdSize', 'Grid', '4', [['4', '4 × 4 grid (2 × 2 boxes)'], ['6', '6 × 6 grid (2 × 3 boxes)'], ['9', '9 × 9 grid (3 × 3 boxes)']]), P => !puz(P)),
          pSel('sdCount', 'Grids on a page', '1', [['1', '1'], ['2', '2'], ['4', '4'], ['6', '6']]),
          on(pSel('sdSym', 'Fill with', 'digits', [['digits', 'Numbers (1, 2, 3 …)'], ['letters', 'Letters (A, B, C …)'], ['shapes', 'Shapes (4 × 4 and 6 × 6)']]), puz),
          on(pBool('sdColour', 'Shapes in colour', true), P => puz(P) && P.sdSym === 'shapes'),
          on(pInt('seed', 'Shuffle number (new puzzles)', 1, 1, 9999), puz),
          on(pBool('key', 'Answer key (answers and worked solution)', true), puz),
          on(pBool('sdWork', 'Worked solution in the answer key', true), P => puz(P) && P.key),
          pCol('sdCol', 'Grid colour', '#1f618d'), pCol('sdMark', 'Answer colour', '#c0392b')],
        draw, { pages: P => plan(P).pages.length, play });
      alsoIn('Teaching: games and early finishers', ['sudoku']);

      return { LEVELS, geo, fill, solve, answers, make, stepText, plan };
    })();
