    /**
     * ============================================================================
     * V11 COLOUR, PART 1: the shapes between the lines, and colours given to them by a rule (the effect "Colours")
     * The four files v11-ui-colour-*.js belong together; every name starts with clk.
     *
     *   clkFaces(ops, info, who)   the closed shapes of the drawing that runs through the effects, remembered; null when there are none to use
     *                              (the reason is then said in the panel). On the screen a slow drawing first shows "Working..."
     *   clkNear(faces)             for each shape the shapes it shares an edge with
     *   clkKinds(faces)            equal shapes together (makeGroups)      -> { of: number of the kind for each shape, count }
     *   clkPlaces(faces)           the same place in the symmetry together -> { of, count, turns, mirror, shifts }
     *   clkFew(faces, opts)        a colouring in which no neighbours are the same, with as few colours as it can find
     *   clkUnder(ops, got)         the drawing cut in two: what lies under the new colours, and what lies over them
     * The effects of one drawing pass each other their shapes and colours in info.clk = { got, col, cls, tex }.
     * ============================================================================
     */
    const CLK = { memo: [], timer: 0, slow: new Map(), notes: {}, noteEls: {}, last: null };
    const CLK_COLS = '#1f4e79 #e3b23c #b5452c #2f7d6b #f0e2c0'.replace(/[# ]/g, '');   // the standard palette: five colours, six signs each

    /* ---------------- words for the panels ---------------- */
    // A line of words under an effect; kind: '' | 'warn' | 'busy'
    function clkTell(who, text, kind) {
      const was = CLK.notes[who]; CLK.notes[who] = { text, kind: kind || '' };
      if (was && was.text === text && was.kind === (kind || '')) return;
      (CLK.noteEls[who] || []).forEach(el => clkShowNote(el, who));
    }
    // The words that go with a drawing: they are shown when it is, also when it was remembered
    function clkNote(info, who, text, kind) { (info.notes = info.notes || {})[who] = { text, kind: kind || '' }; }
    FX.shown.push(info => {
      CLK.last = info.clk ? { got: info.clk.got, clk: info.clk, name: info.name } : null;
      ['colour', 'paint', 'texture'].forEach(who => { const note = (info.notes || {})[who]; clkTell(who, note ? note.text : '', note && note.kind); });
    });
    FX.sync.push(() => ['colour', 'texture'].forEach(who => { if (!state.fx[who].on) clkTell(who, ''); }));
    // The colour a shape has on the screen now, or null
    const clkColAt = i => (CLK.last.clk.col ? CLK.last.clk.col[i] || null : CLK.last.got.faces[i].col);
    function clkShowNote(el, who) { const note = CLK.notes[who] || { text: '', kind: '' }; el.textContent = note.text; el.style.color = note.kind === 'warn' ? '#ffb4a2' : note.kind === 'busy' ? '#f3d58a' : 'rgba(253, 236, 200, 0.8)'; el.hidden = !note.text; }
    function clkNoteEl(who) { const el = document.createElement('p'); el.className = 'text-xs leading-snug'; el.setAttribute('role', 'status'); (CLK.noteEls[who] = CLK.noteEls[who] || []).push(el); clkShowNote(el, who); return el; }
    const clkButton = (label, title, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn px-2.5 py-1 rounded text-xs font-mono-tech'; b.textContent = label; b.title = title; b.addEventListener('click', () => run(b)); return b; };

    /* ---------------- the shapes ---------------- */
    // The drawing on screen has a name: colours given by hand belong to it
    function clkDrawing() { const pat = state.mode === 'guided' ? currentPattern() : null; return pat ? 'p:' + pat.id + (state.variationIndex ? ':' + state.variationIndex : '') : state.mode === 'generators' ? 'g:' + state.generators.activeId : state.mode === 'lissajous' ? 'l' : ''; }
    const clkMoving = () => gxAnimating() || (state.mode === 'lissajous' && !!state.lissajous.drift);
    const clkClose = (s, r, g, b) => Math.abs(s.r - r) + Math.abs(s.g - g) + Math.abs(s.b - b) < 4;
    // Lines that do not divide the drawing: construction lines, the dual tiling, and the pale middle and the edges of woven bands
    function clkLines(ops, info) {
      const woven = info.mode === 'guided' && state.strapwork; let pale = false;
      return ops.filter(op => {
        if (op.u || op.t === 'text' || op.t === 'img' || info.isGuide(op)) return false;
        if (op.t !== 'stroke') return true;
        if (info.mode === 'guided' && clkClose(op.s, 24, 118, 128) && op.s.a < 0.7) return false;
        if (!woven) return true;
        const isPale = clkClose(op.s, 248, 239, 216), edge = pale && !isPale; pale = isPale;
        return !isPale && !edge;
      });
    }
    // One number text for the geometry; the thickness and colour of the lines do not count
    function clkSum(ops) {
      let a = 2166136261, b = 52711;
      const add = v => { const n = Math.round(v * 500) | 0; a = Math.imul(a ^ n, 16777619); b = Math.imul(b + n | 0, 2246822519) ^ (b >>> 13); };
      ops.forEach(op => { add(op.t.length); if (op.t === 'fill') { add(op.s.r); add(op.s.g); add(op.s.b); } if (op.d) op.d.forEach(o => { for (let i = 1; i < o.length; i++) add(o[i]); }); });
      return (a >>> 0).toString(36) + (b >>> 0).toString(36) + ops.length;
    }
    function clkFind(ops) {
      const read = mkRead(ops, MK_TOL), frame = read.clip ? read.clip.pts : null;
      let faces = makeFaces(read.lines, { frame, fills: read.fills }), how = 'lines';
      if (!faces.tooMany && faces.length < 2 && read.fills.length) { const more = makeFaces(read.lines, { frame, fills: read.fills, fillEdges: true }); if (more.length > faces.length) { faces = more; how = 'fills'; } }
      if (!faces.tooMany && !faces.length && read.lines.length) { const more = makeFaces(read.lines, { frame: true, fills: read.fills }); if (more.length > 1) { faces = more; how = 'frame'; } }
      if (faces.tooMany) return { faces: null, many: faces.count, how };
      let reach = 0; faces.forEach(f => f.pts.forEach(p => { reach = Math.max(reach, Math.hypot(p[0], p[1])); }));
      return { faces, many: 0, how, reach, clip: read.clip, memo: new Map() };
    }
    function clkFaces(ops, info, who) {
      if (info.clk) return info.clk.got;
      if (!info.last) { clkNote(info, who, 'Colours are for the finished drawing: go to its last step to see them.'); return null; }
      if (info.screen && clkMoving()) { clkNote(info, who, 'Stop the movement to see the colours.'); return null; }
      const real = clkLines(ops, info), key = clkSum(real), name = clkDrawing();
      let got = CLK.memo.find(m => m.key === key);
      const keep = () => { const from = Date.now(); got = clkFind(real); got.key = key; CLK.slow.set(name, Date.now() - from); CLK.memo.unshift(got); CLK.memo.length = Math.min(CLK.memo.length, 4); };
      if (!got) {
        const took = CLK.slow.get(name);
        if (info.screen && (took === undefined ? real.some(op => op.d && op.d.length > 150) : took > 90)) {
          info.wait = true;                      // the drawing without its colours first, then a moment later with them
          clkNote(info, who, 'Working…', 'busy');
          clearTimeout(CLK.timer);
          CLK.timer = setTimeout(() => { try { keep(); } catch (e) { console.error(e); CLK.memo.unshift({ key, faces: null, many: 0, how: '' }); } requestRedraw(); }, took === undefined ? 40 : 220);
          return null;
        }
        keep();
      }
      CLK.memo.splice(CLK.memo.indexOf(got), 1); CLK.memo.unshift(got);
      if (got.many) { clkNote(info, who, 'This drawing has too many lines to find its shapes. Make it simpler, with fewer lines or tiles.', 'warn'); return null; }
      if (!got.faces || !got.faces.length) { clkNote(info, who, 'There are no closed shapes in this drawing, so there is nothing to colour.', 'warn'); return null; }
      info.name = name; info.clk = { got, col: null, cls: null, tex: null };
      return got;
    }
    // Something worked out once for a set of shapes
    function clkOnce(got, key, make) { if (!got.memo.has(key)) got.memo.set(key, make()); return got.memo.get(key); }
    // The middle of the area of each shape (it turns and mirrors with the shape, which the middle of the largest circle need not do)
    function clkMids(got) {
      return clkOnce(got, 'mids', () => got.faces.map(f => {
        const o = f.pts[0]; let sum = 0, cx = 0, cy = 0, far = 0;
        [f.pts, ...f.holes].forEach((ring, n) => { const sign = (mkArea(ring) > 0) === (n === 0) ? 1 : -1; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], c = sign * ((p[0] - o[0]) * (q[1] - o[1]) - (q[0] - o[0]) * (p[1] - o[1])); sum += c; cx += (p[0] + q[0] - 2 * o[0]) * c; cy += (p[1] + q[1] - 2 * o[1]) * c; }); });
        const x = o[0] + cx / sum / 3, y = o[1] + cy / sum / 3;
        f.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0] - x, p[1] - y)); });
        return { x, y, far };
      }));
    }
    // The edge that cuts a pattern off: a circle round the middle, a rectangle, or neither. cut(m): does the shape with this middle reach it?
    function clkRim(got) {
      return clkOnce(got, 'rim', () => {
        const box = mkBox(got.faces.map(f => f.pts)), whole = got.faces.reduce((sum, f) => sum + f.area, 0), round = whole > 0.97 * Math.PI * got.reach * got.reach, square = !round && whole > 0.97 * box.w * box.h, r = got.reach;
        const cut = m => (round ? Math.hypot(m.x, m.y) + m.far > r * 0.995 : m.x - m.far < box.x0 + 0.05 || m.x + m.far > box.x1 - 0.05 || m.y - m.far < box.y0 + 0.05 || m.y + m.far > box.y1 - 0.05);
        return { round, square, any: round || square, cut };
      });
    }
    function clkInside(f, p) { return !!mkWind([f.pts], p[0], p[1]) && !f.holes.some(ring => mkWind([ring], p[0], p[1])); }
    function clkBoxes(got) { return clkOnce(got, 'boxes', () => got.faces.map(f => mkBox([f.pts]))); }
    // The shape at a place, or -1
    function clkAt(got, p) {
      const boxes = clkBoxes(got);
      for (let i = 0; i < boxes.length; i++) { const b = boxes[i]; if (p[0] >= b.x0 && p[0] <= b.x1 && p[1] >= b.y0 && p[1] <= b.y1 && clkInside(got.faces[i], p)) return i; }
      return -1;
    }

    /* ---------------- neighbours ---------------- */
    // Two shapes are neighbours when they share a bit of edge (0.2 mm or more), not when only their corners touch
    function clkNear(got) {
      return clkOnce(got, 'near', () => {
        const n = got.faces.length, shared = new Map(), byEnds = new Map(), left = [];
        const count = (i, j, len) => { if (i === j) return; const key = i < j ? i * n + j : j * n + i; shared.set(key, (shared.get(key) || 0) + len); };
        const at = p => Math.round(p[0] * 2000) + ',' + Math.round(p[1] * 2000);
        got.faces.forEach((f, i) => [f.pts, ...f.holes].forEach(ring => ring.forEach((p, k) => {
          const q = ring[(k + 1) % ring.length], one = at(p), two = at(q), key = one < two ? one + '|' + two : two + '|' + one, edge = { i, p, q, len: Math.hypot(q[0] - p[0], q[1] - p[1]) };
          if (edge.len > 1e-6) { if (byEnds.has(key)) byEnds.get(key).push(edge); else byEnds.set(key, [edge]); }
        })));
        byEnds.forEach(list => { if (list.length > 1) for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) count(list[a].i, list[b].i, list[a].len); else left.push(list[0]); });
        // edges that are divided differently on both sides
        const cell = 2, grid = new Map(), done = new Set();
        left.forEach((e, id) => {
          const steps = Math.max(1, Math.ceil(e.len / (cell / 2))), seen = new Set();
          for (let k = 0; k <= steps; k++) for (const [ox, oy] of [[0, 0], [0.05, 0.05], [-0.05, -0.05]]) seen.add(Math.floor((e.p[0] + (e.q[0] - e.p[0]) * k / steps + ox) / cell) + ',' + Math.floor((e.p[1] + (e.q[1] - e.p[1]) * k / steps + oy) / cell));
          seen.forEach(key => {
            const list = grid.get(key); if (!list) { grid.set(key, [id]); return; }
            list.forEach(other => {
              const o = left[other], pair = other * left.length + id; if (o.i === e.i || done.has(pair)) return; done.add(pair);
              const [big, sm] = e.len >= o.len ? [e, o] : [o, e], ux = (big.q[0] - big.p[0]) / big.len, uy = (big.q[1] - big.p[1]) / big.len;
              const off = p => Math.abs((p[0] - big.p[0]) * uy - (p[1] - big.p[1]) * ux), along = p => (p[0] - big.p[0]) * ux + (p[1] - big.p[1]) * uy;
              if (off(sm.p) > 0.03 || off(sm.q) > 0.03) return;
              const a = along(sm.p), b = along(sm.q), len = Math.min(big.len, Math.max(a, b)) - Math.max(0, Math.min(a, b));
              if (len > 0.02) count(e.i, o.i, len);
            });
            list.push(id);
          });
        });
        const near = Array.from({ length: n }, () => []);
        shared.forEach((len, key) => { const i = Math.floor(key / n), j = key % n; if (len > Math.min(0.2, 0.1 * Math.sqrt(Math.min(got.faces[i].area, got.faces[j].area)))) { near[i].push(j); near[j].push(i); } });
        return near;
      });
    }

    /* ---------------- equal shapes, and the same place in the symmetry ---------------- */
    function clkKinds(got) {
      return clkOnce(got, 'kinds', () => {
        const of = new Int32Array(got.faces.length), groups = makeGroups(got.faces);
        if (!groups.tooMany) { groups.forEach((g, n) => g.faces.forEach(i => { of[i] = n; })); return { of, count: groups.length, rough: false }; }
        const seen = new Map();       // very many different ones: by size only
        got.faces.map((f, i) => i).sort((i, j) => got.faces[j].area - got.faces[i].area).forEach(i => { const f = got.faces[i], key = Math.round(Math.log(f.area) * 12) + '|' + Math.round(Math.log(f.inR + 0.01) * 12); if (!seen.has(key)) seen.set(key, seen.size); of[i] = seen.get(key); });
        return { of, count: seen.size, rough: true };
      });
    }
    // The turns, mirrorings and shifts that bring the drawing onto itself are looked for in the shapes themselves
    function clkPlaces(got) {
      return clkOnce(got, 'places', () => {
        const faces = got.faces, mids = clkMids(got), n = faces.length, cell = 1, grid = new Map(), up = Int32Array.from({ length: n }, (_, i) => i);
        const root = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }, join = (i, j) => { const a = root(i), b = root(j); if (a !== b) up[Math.max(a, b)] = Math.min(a, b); };
        mids.forEach((m, i) => { const key = Math.floor(m.x / cell) + ',' + Math.floor(m.y / cell); if (!grid.has(key)) grid.set(key, []); grid.get(key).push(i); });
        const tol = f => 0.06 + Math.min(0.3, 0.12 * Math.sqrt(f.area));
        const find = (x, y, i) => {
          const f = faces[i], most = tol(f); let best = -1, least = most;
          for (let gx = Math.floor((x - most) / cell); gx <= Math.floor((x + most) / cell); gx++) for (let gy = Math.floor((y - most) / cell); gy <= Math.floor((y + most) / cell); gy++) for (const j of grid.get(gx + ',' + gy) || []) {
            const g = faces[j]; if (Math.abs(g.area - f.area) > 0.05 * f.area + 0.05 || Math.abs(mids[j].far - mids[i].far) > 0.15 + 0.04 * mids[i].far) continue;
            const d = Math.hypot(mids[j].x - x, mids[j].y - y); if (d < least) { least = d; best = j; }
          }
          return best;
        };
        const whole = faces.reduce((sum, f) => sum + f.area, 0);
        // does a movement bring (nearly) every shape onto another? Those that would leave the drawing do not count when stay is given
        const test = (move, stay) => {
          let lost = 0, lostArea = 0, seen = 0, seenArea = 0; const pairs = [];
          for (let i = 0; i < n; i++) {
            const [x, y] = move(mids[i].x, mids[i].y); if (stay && !(stay(x, y, mids[i]) && stay(mids[i].x, mids[i].y, mids[i]))) continue;   // cut off by the edge before or after
            seen++; seenArea += faces[i].area; const j = find(x, y, i);
            if (j < 0) { lost++; lostArea += faces[i].area; if (!stay && (lost > 0.04 * n + 0.5 || lostArea > 0.02 * whole)) return null; } else pairs.push([i, j]);
          }
          if (stay && (seen < Math.max(4, 0.2 * n) || lost > 0.03 * seen || lostArea > 0.03 * seenArea)) return null;
          return pairs;
        };
        const use = pairs => pairs.forEach(([i, j]) => join(i, j));
        let turns = 1, mirror = false, shifts = 0;
        // mirror lines: through the middle, and such that a shape of the smallest ring lands on another of it
        const rings = new Map();
        mids.forEach((m, i) => { const r = Math.hypot(m.x, m.y); if (r < 0.05 * got.reach) return; const key = Math.round(r * 2) + '|' + Math.round(Math.sqrt(faces[i].area) * 4); if (!rings.has(key)) rings.set(key, []); rings.get(key).push(i); });
        const ring = [...rings.values()].sort((a, b) => a.length - b.length || a[0] - b[0])[0] || [];
        for (let k = ring.length ? 60 : 1; k > 1; k--) { const co = Math.cos(TAU / k), si = Math.sin(TAU / k), pairs = test((x, y) => [x * co - y * si, x * si + y * co]); if (pairs) { turns = k; use(pairs); break; } }
        if (ring.length) { const from = Math.atan2(mids[ring[0]].y, mids[ring[0]].x); for (const j of ring.slice(0, 80)) { const both = from + Math.atan2(mids[j].y, mids[j].x), co = Math.cos(both), si = Math.sin(both), pairs = test((x, y) => [x * co + y * si, x * si - y * co]); if (pairs) { mirror = true; use(pairs); break; } } }
        // shifts of a pattern that repeats: from the shape nearest to the middle to others like it
        const mid = mids.reduce((best, m, i) => (Math.hypot(m.x, m.y) < Math.hypot(mids[best].x, mids[best].y) ? i : best), 0), rim = clkRim(got);
        const stay = (x, y, m) => !rim.cut({ x, y, far: m.far });
        if (n > 12) {
          const list = []; faces.forEach((f, i) => { if (i !== mid && Math.abs(f.area - faces[mid].area) < 0.03 * faces[mid].area && Math.abs(mids[i].far - mids[mid].far) < 0.1 + 0.03 * mids[mid].far) list.push([mids[i].x - mids[mid].x, mids[i].y - mids[mid].y]); });
          list.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
          for (const [dx, dy] of list.slice(0, 40)) { if (shifts > 5) break; const pairs = test((x, y) => [x + dx, y + dy], stay); if (pairs) { shifts++; use(pairs); } }
        }
        const names = new Map(), of = new Int32Array(n);
        for (let i = 0; i < n; i++) { const r = root(i); if (!names.has(r)) names.set(r, names.size); of[i] = names.get(r); }
        return { of, count: names.size, turns, mirror, shifts };
      });
    }

    /* ---------------- as few colours as can be found ---------------- */
    function clkRng(seed) { return gxHelpers(null, 1, 0).rng(seed * 7919 + 13); }
    // near: for each point its neighbours; weight: how much of each; want: at least this many colours. -> { of, count, sure }
    // sure: true when one colour less is certainly impossible. The search counts its steps, not the time: the same drawing gives the same result.
    function clkSolve(near, weight, rnd, want) {
      const n = near.length, sizes = near.map(list => list.length);
      const twoOk = (nodes, list) => {              // can these be coloured with two colours?
        const side = new Map();
        for (const start of nodes) { if (side.has(start)) continue; side.set(start, 0); const todo = [start]; while (todo.length) { const v = todo.pop(); for (const w of list(v)) { if (!side.has(w)) { side.set(w, 1 - side.get(v)); todo.push(w); } else if (side.get(w) === side.get(v)) return false; } } }
        return true;
      };
      const all = Array.from({ length: n }, (_, i) => i), edges = sizes.some(d => d > 0);
      let least = !edges ? 1 : twoOk(all, v => near[v]) ? 2 : 3;
      if (least === 3 && all.some(v => { const set = new Set(near[v]); return set.size > 2 && !twoOk(near[v], w => near[w].filter(z => set.has(z))); })) least = 4;   // a shape with an odd ring round it
      let sure = true;
      const one = k => {
        const col = new Int32Array(n).fill(-1), deg = sizes.slice(), gone = new Uint8Array(n), stack = [], todo = all.filter(v => deg[v] < k);
        todo.forEach(v => { gone[v] = 1; });
        while (todo.length) { const v = todo.pop(); stack.push(v); for (const w of near[v]) if (!gone[w] && --deg[w] < k) { gone[w] = 1; todo.push(w); } }
        const seen = new Uint8Array(n);
        for (const start of all) {
          if (gone[start] || seen[start]) continue;
          const part = [start]; seen[start] = 1; for (let i = 0; i < part.length; i++) for (const w of near[part[i]]) if (!gone[w] && !seen[w]) { seen[w] = 1; part.push(w); }
          const done = exact(part, k, col, gone); if (done === 'no') return null;
          if (!done && !swap(part, k, col, gone)) { sure = false; return null; }
        }
        const used = new Float64Array(k); for (const v of all) if (col[v] >= 0) used[col[v]] += weight[v];
        while (stack.length) { const v = stack.pop(), no = new Set(near[v].map(w => col[w])); let best = -1; const from = Math.floor(rnd() * k); for (let i = 0; i < k; i++) { const c = (from + i) % k; if (!no.has(c) && (best < 0 || used[c] < used[best])) best = c; } col[v] = best; used[best] += weight[v]; }
        return col;
      };
      // the hardest place first, and back again where it does not fit
      const exact = (part, k, col, gone) => {
        const cnt = new Map(part.map(v => [v, new Int32Array(k)])), sat = new Map(part.map(v => [v, 0])), bins = Array.from({ length: k + 1 }, () => new Set()), dice = new Map(part.map(v => [v, rnd()]));
        part.forEach(v => bins[0].add(v));
        const put = (v, c, on) => { for (const w of near[v]) { if (gone[w]) continue; const own = cnt.get(w), was = own[c]; own[c] += on; if (col[w] >= 0) { if ((was === 0) !== (own[c] === 0)) sat.set(w, sat.get(w) + on); continue; } if ((was === 0) !== (own[c] === 0)) { bins[sat.get(w)].delete(w); sat.set(w, sat.get(w) + on); bins[sat.get(w)].add(w); } } };
        const frames = []; let steps = 0, back = false;
        for (;;) {
          if (!back) {
            if (frames.length === part.length) return true;
            let s = k; while (s > 0 && !bins[s].size) s--;
            let v = -1, rank = -1, looked = 0; for (const w of bins[s]) { const r = sizes[w] + dice.get(w); if (r > rank) { rank = r; v = w; } if (++looked > 60) break; }
            const used = frames.length ? frames[frames.length - 1].used : 0, own = cnt.get(v), opts = []; for (let c = 0; c < Math.min(k, used + 1); c++) if (!own[c]) opts.push(c);
            for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
            bins[s].delete(v); frames.push({ v, opts, i: 0, before: used, used });
          } else { const f = frames[frames.length - 1]; put(f.v, col[f.v], -1); col[f.v] = -1; }
          const f = frames[frames.length - 1]; back = false;
          if (f.i >= f.opts.length) { bins[sat.get(f.v)].add(f.v); frames.pop(); if (!frames.length) return 'no'; back = true; if (++steps > 30000) { while (frames.length) { const g = frames.pop(); col[g.v] = -1; } return false; } continue; }
          const c = f.opts[f.i++]; col[f.v] = c; f.used = Math.max(f.before, c + 1); put(f.v, c, 1);
          if (++steps > 60000 + 4 * part.length) { while (frames.length) { const g = frames.pop(); col[g.v] = -1; } return false; }
        }
      };
      // a full colouring with mistakes, mended by changing one shape at a time (the last changes are barred for a while)
      const swap = (part, k, col, gone) => {
        if (part.length > 4000) return false;
        const place = new Map(part.map((v, i) => [v, i])), list = part.map(v => near[v].filter(w => !gone[w]).map(w => place.get(w))), m = part.length, now = new Int32Array(m), cnt = new Int32Array(m * k), bar = new Int32Array(m * k); let bad = 0;
        for (let i = 0; i < m; i++) now[i] = Math.floor(rnd() * k);
        for (let i = 0; i < m; i++) list[i].forEach(j => { cnt[i * k + now[j]]++; if (j > i && now[j] === now[i]) bad++; });
        for (let turn = 1; bad && turn < 12000; turn++) {
          let bi = -1, bc = 0, gain = 1e9, ties = 0;
          for (let i = 0; i < m; i++) { const mine = cnt[i * k + now[i]]; if (!mine) continue; for (let c = 0; c < k; c++) { if (c === now[i]) continue; const d = cnt[i * k + c] - mine; if (bar[i * k + c] > turn && bad + d > 0) continue; if (d < gain) { gain = d; bi = i; bc = c; ties = 1; } else if (d === gain && rnd() * ++ties < 1) { bi = i; bc = c; } } }
          if (bi < 0) continue;
          const old = now[bi]; now[bi] = bc; bad += gain; bar[bi * k + old] = turn + 7 + Math.floor(rnd() * 10) + Math.floor(bad / 2); list[bi].forEach(j => { cnt[j * k + old]--; cnt[j * k + bc]++; });
        }
        if (bad) return false;
        part.forEach((v, i) => { col[v] = now[i]; }); return true;
      };
      let k = least, of = null; while (!(of = one(k))) k++;
      const count = k; if (want > k) { const more = one(want); if (more) { of = more; k = want; } }
      return { of, count, shown: new Set(of).size, sure };
    }
    // alike: 'each' | 'kind' | 'place'. -> { of: number of the colour for each shape, count: colours needed, shown, sure, split: kinds that had to be divided }
    function clkFew(got, opts) {
      return clkOnce(got, 'few' + JSON.stringify(opts), () => {
        const near = clkNear(got), faces = got.faces, rnd = clkRng(opts.seed), n = faces.length;
        let of = Int32Array.from({ length: n }, (_, i) => i), split = 0;
        if (opts.alike !== 'each') {
          of = (opts.alike === 'kind' ? clkKinds(got) : clkPlaces(got)).of.slice();
          // shapes of one kind that touch each other cannot be all alike: the kind is divided, in turns round the drawing
          const mids = clkMids(got), members = new Map(); of.forEach((c, i) => { if (!members.has(c)) members.set(c, []); members.get(c).push(i); });
          let next = members.size;
          members.forEach((list, c) => {
            if (!list.some(i => near[i].some(j => of[j] === c))) return;
            split++;
            const place = new Map(list.map((v, i) => [v, i])), inner = list.map(v => near[v].filter(w => place.has(w)).map(w => place.get(w))), side = new Int8Array(list.length).fill(-1); let two = true;
            const order = list.map((_, i) => i).sort((i, j) => Math.atan2(mids[list[i]].y, mids[list[i]].x) - Math.atan2(mids[list[j]].y, mids[list[j]].x));
            order.forEach(i => { if (side[i] >= 0) return; let first = i; if (inner[i].length === 1 && inner[inner[i][0]].length === 1) { const a = mids[list[i]], b = mids[list[inner[i][0]]]; if (a.x * b.y - a.y * b.x < 0) first = inner[i][0]; } side[first] = 0; const todo = [first]; while (todo.length) { const v = todo.pop(); inner[v].forEach(w => { if (side[w] < 0) { side[w] = 1 - side[v]; todo.push(w); } else if (side[w] === side[v]) two = false; }); } });
            const sub = two ? side : clkSolve(inner, list.map(i => faces[i].area), clkRng(1), 0).of, names = new Map([[0, c]]);
            list.forEach((v, i) => { if (!names.has(sub[i])) names.set(sub[i], next++); of[v] = names.get(sub[i]); });
          });
        }
        const count = of.reduce((most, c) => Math.max(most, c), -1) + 1, links = Array.from({ length: count }, () => new Set()), weight = new Float64Array(count);
        for (let i = 0; i < n; i++) { weight[of[i]] += faces[i].area; near[i].forEach(j => links[of[i]].add(of[j])); }
        const res = clkSolve(links.map(set => [...set]), weight, rnd, opts.least);
        // the colour with the largest area first; other arrangements also change the places of the colours
        const sum = new Map(); res.of.forEach((c, i) => sum.set(c, (sum.get(c) || 0) + weight[i]));
        const order = [...sum.keys()].sort((a, b) => sum.get(b) - sum.get(a) || a - b);
        if (opts.seed > 1) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        const name = new Map(order.map((c, i) => [c, i]));
        return { of: Int32Array.from(of, c => name.get(res.of[c])), count: res.count, shown: order.length, sure: res.sure, split };
      });
    }

    /* ---------------- colours as numbers (OKLab: equal steps look about equally large) ---------------- */
    const clkLin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }, clkGam = v => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
    const clkRgb = hex => { const n = parseInt(String(hex).replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    function clkLabOf(lin) {
      const [r, g, b] = lin, l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
    }
    const clkLab = hex => clkLabOf(clkRgb(hex).map(clkLin));
    // A colour outside what a screen can show is made less strong until it fits
    function clkHex(lab) {
      const L = Math.max(0, Math.min(1, lab[0]));
      for (let k = 1; ; k = k > 0.02 ? k * 0.95 : 0) {
        const a = lab[1] * k, b = lab[2] * k, l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
        const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
        if (k === 0 || rgb.every(v => v > -0.0005 && v < 1.0005)) return '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(clkGam(Math.max(0, Math.min(1, v)))))).toString(16).padStart(2, '0')).join('');
      }
    }
    const clkMix = (one, two, t) => { const a = clkLab(one), b = clkLab(two); return clkHex(a.map((v, i) => v + (b[i] - v) * t)); };
    const clkSplit = text => (String(text || '').match(/[0-9a-f]{6}/gi) || []).slice(0, 12).map(h => '#' + h.toLowerCase());
    // More colours than the palette has: the same ones again, lighter and darker by turns
    function clkPick(cols, i) { const n = cols.length, round = Math.floor(i / n), base = cols[i % n]; if (!round) return base; const L = clkLab(base)[0], way = (L > 0.6 ? -1 : 1) * (round % 2 ? 1 : -1), much = Math.min(0.7, 0.22 * Math.ceil(round / 2)); return clkMix(base, way > 0 ? '#ffffff' : '#000000', much); }

    /* ---------------- colours into the drawing ---------------- */
    const clkInky = s => { const ink = parseColour(state.inkColor); return !!ink && s.a > 0.5 && Math.abs(s.r - ink.r) + Math.abs(s.g - ink.g) + Math.abs(s.b - ink.b) < 60; };
    // Under: the drawing's own colours. Over: its lines, its words, and small filled marks in the colour of the ink (dots, line ends)
    function clkUnder(ops, got) {
      if (ops.some(op => op.u)) return { under: ops.filter(op => op.u), over: ops.filter(op => !op.u) };
      const solid = got.how === 'fills' || clkOnce(got, 'inky', () => got.faces.some(f => f.col && clkInky(Object.assign({ a: 1 }, parseColour(f.col))))), low = op => op.t === 'fill' && (solid || !clkInky(op.s));
      const frame = { save: 1, restore: 1, clip: 1 }, own = ops.some(low);
      return { under: own ? ops.filter(op => frame[op.t] || low(op)).map(op => Object.assign({}, op, { u: 1 })) : [], over: own ? ops.filter(op => !low(op)) : ops };
    }
    const clkRing = (d, pts, back) => { const list = back ? pts.slice().reverse() : pts; list.forEach((p, i) => d.push([i ? 'L' : 'M', p[0], p[1]])); d.push(['Z']); };
    const clkStyle = (hex, a, lw) => { const [r, g, b] = clkRgb(hex); return { r, g, b, a, lw: lw || 0, cap: 'butt', join: 'round', dash: [] }; };
    // The path of a shape: its outline one way round, its holes the other way
    function clkPath(d, f, edge) {
      if (edge > 0) { makeOffset(f.pts, edge, { holes: f.holes }).forEach(loop => clkRing(d, loop, false)); return; }
      clkRing(d, f.pts, false); f.holes.forEach(ring => clkRing(d, ring, mkArea(ring) > 0));
    }
    // The fills for a list of colours, one per shape (null: none). Each shape is a path of its own up to 1500 of them, then one path for each colour
    function clkFills(got, col, a, edge) {
      const out = [], by = new Map(), alone = got.faces.length <= 1500;
      col.forEach((hex, i) => { if (!hex) return; if (alone) { const d = []; clkPath(d, got.faces[i], edge); if (d.length) out.push({ t: 'fill', d, s: clkStyle(hex, a), u: 1, mine: 1 }); return; } if (!by.has(hex)) by.set(hex, []); clkPath(by.get(hex), got.faces[i], edge); });
      by.forEach((d, hex) => { if (d.length) out.push({ t: 'fill', d, s: clkStyle(hex, a), u: 1, mine: 1 }); });
      return out;
    }

    /* ---------------- the effect ---------------- */
    const clkHas = (...list) => P => list.includes(P.by);
    // A number from 0 to 1 for each shape along a scale, in steps so small that equal places stay equal
    function clkScale(got, by) {
      return clkOnce(got, 'scale' + by, () => {
        const mids = clkMids(got), val = got.faces.map((f, i) => (by === 'ring' ? Math.hypot(mids[i].x, mids[i].y) : by === 'size' ? Math.log(Math.max(0.05, f.area)) : (Math.atan2(mids[i].x, -mids[i].y) / TAU + 1) % 1));
        if (by === 'round') return val.map(v => (v > 0.9995 ? 0 : v));
        const lo = Math.min(...val), hi = Math.max(...val), span = hi - lo > 1e-6 ? hi - lo : 1; return val.map(v => Math.round((v - lo) / span * 200) / 200);
      });
    }
    function clkColour(got, P) {
      const cols = clkSplit(P.cols), n = got.faces.length, faces = got.faces, at = i => clkPick(cols, i + (cols.length ? Math.round(P.first) - 1 : 0)); let cls = new Int32Array(n), col, say = '';
      if (!cols.length) return { col: new Array(n).fill(null), cls, say: 'This palette has no colours.' };
      if (P.by === 'few') {
        const few = clkFew(got, { alike: P.alike, seed: Math.round(P.arr), least: Math.round(P.least) }); cls = few.of; col = Array.from(cls, at);
        say = few.count === 1 ? clkT('{1} shapes. No two of them share an edge: one colour is enough.', n)
          : few.sure ? clkT('{1} shapes, {2} colours. With fewer, two neighbours would be the same.', n, few.count) : clkT('{1} shapes, {2} colours: the fewest that were found.', n, few.count);
        if (few.shown > few.count) say += ' ' + clkT('Shown with {1}, as you asked.', few.shown);
        if (P.alike !== 'each' && few.count > 4) say += ' ' + clkT('With “each shape for itself” four colours are always enough.');
        if (few.split) say += ' ' + clkT('Shapes that touch their own kind are divided over more colours ({1} times).', few.split);
        if (few.shown > cols.length) say += ' ' + clkT('The palette has {1} colours: lighter and darker ones were added.', cols.length);
      } else if (P.by === 'kind' || P.by === 'place') {
        const set = P.by === 'kind' ? clkKinds(got) : clkPlaces(got), sum = new Float64Array(set.count); faces.forEach((f, i) => { sum[set.of[i]] += P.by === 'kind' ? f.area / 1e6 + (sum[set.of[i]] ? 0 : f.area) : f.area; });
        const order = Array.from(sum.keys()).sort((a, b) => sum[b] - sum[a] || a - b), rnd = clkRng(Math.round(P.arr)); if (P.arr > 1) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        const name = new Int32Array(set.count); order.forEach((c, i) => { name[c] = i; }); cls = Int32Array.from(set.of, c => name[c]); col = Array.from(cls, c => at(c % cols.length));
        say = P.by === 'kind' ? clkT('{1} shapes of {2} kinds.', n, set.count) : set.turns > 1 || set.mirror || set.shifts ? clkT('{1} shapes in {2} different places.', n, set.count) + (set.turns > 1 ? ' ' + clkT('The drawing looks the same {1} times in one turn.', set.turns) : '') : clkT('No symmetry was found: every shape has a place of its own.');
      } else if (P.by === 'own') {
        const sum = new Map(); faces.forEach(f => { if (f.col) sum.set(f.col, (sum.get(f.col) || 0) + f.area); });
        const order = [...sum.keys()].sort((a, b) => sum.get(b) - sum.get(a) || (a < b ? -1 : 1)); cls = Int32Array.from(faces, f => (f.col ? order.indexOf(f.col) : -1)); col = Array.from(cls, c => (c < 0 ? null : at(c)));
        say = order.length ? clkT('{1} colours of the drawing were exchanged.', order.length) : clkT('This drawing has no colours of its own. Choose an illumination fill first, or another way to share out the colours.');
      } else if (P.by === 'mix') {
        const rnd = clkRng(Math.round(P.arr)); cls = Int32Array.from(faces, () => Math.floor(rnd() * cols.length)); col = Array.from(cls, at); say = clkT('{1} shapes.', n);
      } else {
        const val = clkScale(got, P.by), turns = Math.round(P.times), m = cols.length, from = Math.round(P.first) - 1;
        // round the drawing the last colour goes over into the first; along a line it ends with the last one
        const loop = P.by === 'round' || turns > 1; col = val.map((v, i) => {
          let t = v * turns; if (P.back) t = turns - t;
          if (P.smooth) { const u = loop ? ((t % 1 + 1) % 1) * m : t * (m - 1), k = Math.floor(u + 1e-9), rest = Math.round((u - k) * 24) / 24; cls[i] = k % m; return rest ? clkMix(cols[(k + from) % m], cols[(k + 1 + from) % m], rest) : cols[(k + from) % m]; }
          const k = Math.min(turns * m - 1, Math.floor(t * m + 1e-9)); cls[i] = ((k % m) + m) % m; return cols[(cls[i] + from) % m];
        });
        say = clkT('{1} shapes.', n);
      }
      if (P.empty > 0) { const set = clkPlaces(got), rnd = clkRng(Math.round(P.arr) + 500), off = Array.from({ length: set.count }, () => rnd() * 100 < P.empty); col = col.map((hex, i) => (off[set.of[i]] ? null : hex)); }
      if (P.tiny > 0) col = col.map((hex, i) => (faces[i].area < P.tiny ? null : hex));
      return { col, cls, say };
    }
    // Sentences with numbers in them
    const clkT = (text, ...vals) => I18N.T(text, ...vals.map(v => (typeof v === 'number' ? I18N.num(v) : v)));

    fxStage({
      id: 'colour', name: 'Colours and palettes', order: 50,
      tip: 'Finds the closed shapes between the lines and colours them. The lines stay on top.',
      params: [
        gS('by', 'How the colours are shared out', 'few', [['few', 'Few colours, neighbours differ'], ['kind', 'Each kind of shape its colour'], ['place', 'By place in the symmetry'], ['ring', 'From the middle outwards'], ['round', 'Round the drawing'], ['size', 'From small to large shapes'], ['mix', 'Scattered'], ['own', 'Exchange the drawing’s own colours']], { tip: 'The rule that gives every shape its colour from the palette.' }),
        gS('alike', 'Which shapes must be alike', 'place', [['each', 'Each shape for itself (fewest colours)'], ['kind', 'Matching shapes alike'], ['place', 'Same place in the symmetry alike']], { hide: true, on: clkHas('few'), tip: 'Keeps matching shapes, or shapes in the same place of the symmetry, in one colour. This can need more colours.' }),
        gR('arr', 'Arrangement number', 1, 1, 60, 1, { hide: true, on: clkHas('few', 'kind', 'place', 'mix'), tip: 'Another number shares the same colours out in another way. At 1 the largest area gets the first colour of the palette.' }),
        gB('smooth', 'Soft change from colour to colour', true, { hide: true, on: clkHas('ring', 'round', 'size'), tip: 'Mixes the colours in between. Without it every shape has one of the colours of the palette itself.' }),
        gR('times', 'How often the palette is run through', 1, 1, 12, 1, { hide: true, on: clkHas('ring', 'round', 'size'), tip: 'Repeats the row of colours this many times from start to end.' }),
        gR('least', 'Use at least this many colours', 1, 1, 8, 1, { adv: true, hide: true, on: clkHas('few'), tip: 'Shows more colours than are needed. At 1 as few as can be found are used.' }),
        gR('first', 'Start with colour number', 1, 1, 12, 1, { adv: true, tip: 'Moves the colours of the palette on by this many places.' }),
        gB('back', 'Other way round', false, { adv: true, hide: true, on: clkHas('ring', 'round', 'size'), tip: 'Runs through the palette from its last colour to its first.' }),
        gR('empty', 'Shapes left empty (%)', 0, 0, 90, 5, { adv: true, tip: 'Leaves about this share of the places in the symmetry without colour.' }),
        gR('tiny', 'Leave shapes empty up to (mm²)', 0, 0, 100, 0.5, { adv: true, tip: 'Shapes smaller than this get no colour.' }),
        gR('edge', 'Bare edge along the lines (mm)', 0, 0, 3, 0.1, { adv: true, tip: 'Keeps the colour this far away from the lines, as in some hand-painted work. Shapes that are too narrow stay empty.' }),
        gR('a', 'Strength of the colours (%)', 100, 15, 100, 5, { adv: true, tip: 'Lower values let the paper show through.' }),
        gB('keep', 'Keep the drawing’s own colours under them', false, { adv: true, tip: 'The drawing’s own fills stay where a shape is empty or see-through. Otherwise they are left out.' }),
        gD('cols', CLK_COLS), gD('pname', '')
      ],
      run(ops, P, info) {
        const got = clkFaces(ops, info, 'colour'); if (!got) return ops;
        const made = clkColour(got, P), cut = clkUnder(ops, got);
        info.clk.col = made.col; info.clk.cls = made.cls; clkNote(info, 'colour', made.say);
        const under = P.keep ? cut.under : [];
        return [...under, ...clkFills(got, made.col, P.a / 100, P.edge), ...cut.over];
      },
      panel(body) { body.appendChild(clkNoteEl('colour')); clkPalettePart(body); }
    });
