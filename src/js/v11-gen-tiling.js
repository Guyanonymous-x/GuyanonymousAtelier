    /**
     * ============================================================================
     * V11 BUILD YOUR OWN TILING (idea 6), and an own contact angle for each shape of tile (idea 7)
     *
     * 1. The pieces    Regular polygons with 3 to 12 sides and rhombs, all with sides of length 1, laid side against side. A piece is
     *                  kept as "shape.parent.side": the shape lies against that side of an earlier piece. So the place of every piece
     *                  follows exactly from the first one, and the text stays short in a link. "r4620" is a rhomb; its angle, like every
     *                  angle here, is a whole number of parts of which 27720 make 180 degrees: the corners of all these polygons are
     *                  whole numbers of them, so that a corner is full, or not, without any rounding. A piece that is taken away while
     *                  others still lean on it stays in the list with a minus before it.
     *                  'tiles' example: "12,3.0.1,4.1.2" (a dodecagon, a triangle on its side 1, a square on side 2 of that triangle)
     * 2. The repeat    tilGrid() tests two shifts: no copy may cover another or touch it with half a side. tilSuggest() tries the shifts
     *                  that bring one free side against another, and puts the pairs that leave the least open first.
     * 3. The holes     tilLoops() walks along the sides that have no neighbour. Each closed round is a hole.
     * 4. The rays      tilHankin() is ISLAMIC.hankin with an own angle and offset for every shape. The angle belongs to the tile, the
     *                  offset to the edge: both sides of an edge start their lines in the same points, so that they always meet.
     * Units: lengths in tile edges, y down, corners in the order of ISLAMIC (positive area). Names with til are for this file only,
     * but tilHankin and tilOwnParams also serve the Hankin Playground in gen-patterns.js.
     * ============================================================================
     */
    const TIL_U = 27720;        // 180 degrees
    const TIL_NEAR = 1e-6;      // closer than this is the same place
    const TIL_MOST = 60;        // pieces in one patch
    const TIL_COLS = ['#d9b36c', '#8fb8c4', '#dd9f86', '#a9c79a', '#b9a3cf', '#e3cf8f', '#9fa8c9', '#cf9fb0'];
    const TIL_MARK = ['#b3261e', '#1f6b3a'];
    const TIL = { undo: [], redo: [], hover: null, down: false, cache: [], wired: false };

    /* ======================== 1. The pieces ======================== */
    const tilUnit = d => [Math.cos(d * Math.PI / TIL_U), Math.sin(d * Math.PI / TIL_U)];
    const tilTurn = d => ((d % (2 * TIL_U)) + 2 * TIL_U) % (2 * TIL_U);
    // The corners of a shape, or null: '8' a regular octagon, 'r4620' a rhomb of 30 degrees
    function tilCorners(code) {
      if (/^([3-9]|1[0-2])$/.test(code)) return Array(+code).fill(TIL_U * (+code - 2) / +code);
      const m = /^r(\d{3,5})$/.exec(code), a = m ? +m[1] : 0;
      return a >= 924 && a <= TIL_U - 924 ? [a, TIL_U - a, a, TIL_U - a] : null;
    }
    const tilRhomb = a => (2 * a === TIL_U ? '4' : 'r' + a);
    // A shape with its side number own starting in p and running in direction d
    function tilShape(code, p, d, own) {
      const ang = tilCorners(code), n = ang.length, dirs = [], pts = [];
      dirs[own] = tilTurn(d); pts[own] = p;
      for (let k = 1; k < n; k++) { const i = (own + k) % n, j = (i + n - 1) % n, u = tilUnit(dirs[j]); pts[i] = [pts[j][0] + u[0], pts[j][1] + u[1]]; dirs[i] = tilTurn(dirs[j] + TIL_U - ang[i]); }
      return tilMeasure({ code, ang, dirs, pts, cls: code[0] === 'r' ? 'r' : String(n) });
    }
    function tilMeasure(t) {
      let x = 0, y = 0, area = 0; const n = t.pts.length;
      t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % n]; x += p[0]; y += p[1]; area += p[0] * q[1] - q[0] * p[1]; });
      t.c = [x / n, y / n]; t.area = area / 2; t.r = Math.max(...t.pts.map(p => Math.hypot(p[0] - t.c[0], p[1] - t.c[1])));
      return t;
    }
    // The first piece lies in the middle, one side level: at the top, or at the bottom for an odd number of sides
    function tilFirst(code) {
      const t = tilShape(code, [0, 0], tilCorners(code).length % 2 ? TIL_U : 0, 0), [cx, cy] = t.c;
      t.pts = t.pts.map(p => [p[0] - cx, p[1] - cy]); return tilMeasure(t);
    }
    const tilOn = (parent, side, code, own) => tilShape(code, parent.pts[(side + 1) % parent.pts.length], parent.dirs[side] + TIL_U, own || 0);
    // The text as records { live, code, parent, side, own }; what cannot be read is left out, with everything that leans on it.
    // A piece that would cover an earlier one, which only a text written by hand can have, does not count either
    function tilRead(text) {
      const out = [], laid = [], live = (gone, piece) => { if (gone || tilFits(laid, piece) !== 'touch') return false; laid.push(piece); return true; };
      String(text || '').split(',').slice(0, 4 * TIL_MOST).forEach((part, i) => {
        const m = /^(-?)(r?\d+)(?:\.(\d+)\.(\d+)(?:\.([01]))?)?$/.exec(part.trim()), ang = m && tilCorners(m[2]);
        if (!ang || (i === 0) !== (m[3] === undefined)) { out.push(null); return; }
        if (i === 0) { const piece = tilFirst(m[2]); out.push({ live: live(m[1], piece), code: m[2], piece }); return; }
        const up = out[+m[3]], own = +(m[5] || 0);
        if (!up || +m[4] >= up.piece.pts.length) { out.push(null); return; }
        const piece = tilOn(up.piece, +m[4], m[2], own); out.push({ live: live(m[1], piece), code: m[2], parent: +m[3], side: +m[4], own, piece });
      });
      return out;
    }
    const tilWrite = recs => recs.map(r => (r.live ? '' : '-') + r.code + (r.parent === undefined ? '' : `.${r.parent}.${r.side}${r.own ? '.' + r.own : ''}`)).join(',');
    // Takes piece number at away. Gives the new text and the marks, whose pieces may have other numbers now
    function tilDrop(text, marks, at) {
      let recs = tilRead(text).map((r, i) => r && Object.assign(r, { old: i }));
      if (recs[at]) recs[at].live = false;
      recs = recs.map(r => r || { live: false, dead: true });
      for (let i = recs.length - 1; i >= 0; i--) if (!recs[i].live && !recs.some((r, j) => j > i && !r.dead && r.parent === i)) recs[i].dead = true;
      const now = new Map(); let n = 0;
      recs.forEach(r => { if (!r.dead) now.set(r.old, n++); });
      const left = recs.filter(r => !r.dead); left.forEach(r => { if (r.parent !== undefined) r.parent = now.get(r.parent); });
      const kept = String(marks || '').split(',').filter(Boolean).filter(pair => pair.split('>').every(m => { const old = +m.split('.')[0]; return recs[old] && recs[old].live; }))
        .map(pair => pair.split('>').map(m => { const [t, e] = m.split('.'); return `${now.get(+t)}.${e}`; }).join('>')).join(',');
      return { tiles: tilWrite(left), marks: kept };
    }

    // How two shapes lie, the second one shifted by v: 'far', 'touch', 'same' (exactly on each other), 'over' (they overlap) or
    // 'tee' (a corner in the middle of a side)
    function tilRelation(A, B, v) {
      const dx = B.c[0] + v[0] - A.c[0], dy = B.c[1] + v[1] - A.c[1], d = Math.hypot(dx, dy);
      if (d > A.r + B.r + TIL_NEAR) return 'far';
      if (d < TIL_NEAR && A.pts.length === B.pts.length && A.pts.every(p => B.pts.some(q => Math.hypot(q[0] + v[0] - p[0], q[1] + v[1] - p[1]) < TIL_NEAR))) return 'same';
      const apart = (P, Q, ox, oy) => P.pts.some((p, i) => { const q = P.pts[(i + 1) % P.pts.length], ex = q[0] - p[0], ey = q[1] - p[1]; return Q.pts.every(w => ex * (w[1] + oy - p[1]) - ey * (w[0] + ox - p[0]) < TIL_NEAR); });
      if (!apart(A, B, v[0], v[1]) && !apart(B, A, -v[0], -v[1])) return 'over';
      const tee = (P, Q, ox, oy) => P.pts.some((p, i) => { const q = P.pts[(i + 1) % P.pts.length], ex = q[0] - p[0], ey = q[1] - p[1]; return Q.pts.some(w => { const x = w[0] + ox - p[0], y = w[1] + oy - p[1], t = x * ex + y * ey; return t > TIL_NEAR && t < 1 - TIL_NEAR && Math.abs(ex * y - ey * x) < TIL_NEAR; }); });
      return tee(A, B, v[0], v[1]) || tee(B, A, -v[0], -v[1]) ? 'tee' : 'touch';
    }
    const TIL_NIL = [0, 0];
    // Does a new piece fit in the patch? 'touch' when it does
    function tilFits(pieces, t) {
      let how = 'touch';
      for (const p of pieces) { const rel = tilRelation(p, t, TIL_NIL); if (rel === 'over' || rel === 'same') return 'over'; if (rel === 'tee') how = 'tee'; }
      return how;
    }

    /* ======================== 2. The repeat ======================== */
    // The place of a point, or its place inside the repeat, as a key
    function tilKeys(L) {
      if (!L) return p => Math.round(p[0] * 1e4 + 0.137) + ',' + Math.round(p[1] * 1e4 + 0.137);
      const [A, B] = L, det = A[0] * B[1] - A[1] * B[0], part = f => Math.round((f - Math.floor(f + 1e-5)) * 1e4 + 0.137);
      return p => part((p[0] * B[1] - p[1] * B[0]) / det) + ',' + part((A[0] * p[1] - A[1] * p[0]) / det);
    }
    const tilMid = (t, i) => { const p = t.pts[i], q = t.pts[(i + 1) % t.pts.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
    // The sides without a neighbour: [{ t (number of the piece), i (side), p, q, d }]
    function tilOpen(pieces, L) {
      const key = tilKeys(L), seen = new Map();
      pieces.forEach((t, n) => t.pts.forEach((p, i) => { const k = key(tilMid(t, i)); if (seen.has(k)) seen.set(k, null); else seen.set(k, { t: n, i, p, q: t.pts[(i + 1) % t.pts.length], d: t.dirs[i], n: t.n === undefined ? n : t.n }); }));
      return [...seen.values()].filter(Boolean);
    }
    // Walks round what is open: [{ corners: [{ p, d (direction in which the round goes on), free (open angle) }], area, closed }].
    // A round with a positive area is a hole; the outside of a patch has a negative one.
    function tilLoops(open, L) {
      const key = tilKeys(L), from = new Map(), out = [], used = new Set();
      const sides = open.map(o => ({ p: o.q, q: o.p, d: tilTurn(o.d + TIL_U) }));
      sides.forEach(s => { const k = key(s.p); if (!from.has(k)) from.set(k, []); from.get(k).push(s); });
      for (const first of sides) {
        if (used.has(first)) continue;
        const corners = []; let s = first, at = first.p.slice(), guard = 0;
        do {
          used.add(s);
          const u = tilUnit(s.d); at = [at[0] + u[0], at[1] + u[1]];
          let next = null, best = Infinity;
          for (const o of from.get(key(s.q)) || []) { const a = tilTurn(s.d + TIL_U - o.d) || 2 * TIL_U; if (a < best) { best = a; next = o; } }
          if (!next) break;
          corners.push({ p: at.slice(), d: next.d, free: best }); s = next;
        } while (s !== first && !used.has(s) && ++guard < 2000);
        const n = corners.length, back = n && Math.hypot(at[0] - first.p[0], at[1] - first.p[1]) < 1e-5 && s === first;
        const area = back ? corners.reduce((sum, c, i) => { const e = corners[(i + 1) % n]; return sum + c.p[0] * e.p[1] - e.p[0] * c.p[1]; }, 0) / 2 : 0;
        out.push({ corners, area, closed: !!back });
      }
      return out;
    }
    // Two shifts tried on the pieces: { why: '' or 'over' or 'tee' or 'line', uniq (pieces without copies of each other), cell, density }
    function tilGrid(pieces, A, B, memo) {
      const cell = Math.abs(A[0] * B[1] - A[1] * B[0]);
      if (cell < 0.05) return { why: 'line' };
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      pieces.forEach(t => t.pts.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }));
      const reach = Math.hypot(x1 - x0, y1 - y0) + TIL_NEAR, m = Math.ceil(reach * Math.hypot(B[0], B[1]) / cell), n = Math.ceil(reach * Math.hypot(A[0], A[1]) / cell), twice = new Set();
      for (let i = 0; i <= m; i++) for (let j = -n; j <= n; j++) {
        if (i === 0 && j <= 0) continue;
        const v = [i * A[0] + j * B[0], i * A[1] + j * B[1]];
        if (Math.abs(v[0]) > x1 - x0 + TIL_NEAR || Math.abs(v[1]) > y1 - y0 + TIL_NEAR) continue;
        const got = tilShift(pieces, v, memo);
        if (got.why) return { why: got.why };
        got.same.forEach(pair => twice.add(pair));
      }
      // of pieces that are copies of each other the first one stays
      const boss = pieces.map((t, i) => i), root = i => { while (boss[i] !== i) i = boss[i]; return i; };
      twice.forEach(pair => { const [a, b] = pair.split(',').map(Number).map(root); if (a !== b) boss[Math.max(a, b)] = Math.min(a, b); });
      const uniq = pieces.filter((t, i) => root(i) === i);
      return { why: '', uniq, cell, density: uniq.reduce((s, t) => s + t.area, 0) / cell };
    }
    // All pieces against all pieces shifted by v
    function tilShift(pieces, v, memo) {
      const k = memo && Math.round(v[0] * 1e5) + ',' + Math.round(v[1] * 1e5);
      if (memo && memo.has(k)) return memo.get(k);
      const out = { why: '', same: [] };
      all: for (let i = 0; i < pieces.length; i++) for (let j = 0; j < pieces.length; j++) {
        const rel = tilRelation(pieces[i], pieces[j], v);
        if (rel === 'over' || rel === 'tee') { out.why = rel; break all; }
        if (rel === 'same') out.same.push(i + ',' + j);
      }
      if (memo) memo.set(k, out);
      return out;
    }
    // The shortest two shifts of the same lattice, the first one pointing to the right
    function tilReduce(A, B) {
      const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
      for (let i = 0; i < 60; i++) { if (dot(A, A) > dot(B, B) + 1e-9) [A, B] = [B, A]; const n = Math.round(dot(A, B) / dot(A, A) - 1e-7); if (!n) break; B = [B[0] - n * A[0], B[1] - n * A[1]]; }
      const right = p => (p[0] < -1e-9 || (Math.abs(p[0]) <= 1e-9 && p[1] < 0) ? [-p[0], -p[1]] : p);
      A = right(A); B = right(B);
      return Math.abs(A[1]) > Math.abs(B[1]) + 1e-9 ? [B, A] : [A, B];
    }
    // Pairs of shifts that fit, the ones that leave the least open first
    function tilSuggest(pieces) {
      const cand = new Map(), memo = new Map(), open = tilOpen(pieces);
      const put = (v, n) => { if (v[0] < -1e-9 || (Math.abs(v[0]) <= 1e-9 && v[1] < 0)) v = [-v[0], -v[1]]; const k = Math.round(v[0] * 1e5) + ',' + Math.round(v[1] * 1e5), was = cand.get(k); if (was) was.n += n; else cand.set(k, { v, n }); };
      open.forEach((a, i) => open.forEach((b, j) => { if (j > i && tilTurn(a.d + TIL_U) === b.d) put([b.q[0] - a.p[0], b.q[1] - a.p[1]], 1); }));
      pieces.forEach((a, i) => pieces.forEach((b, j) => { if (j > i && a.code === b.code && a.dirs.includes(b.dirs[0])) put([b.c[0] - a.c[0], b.c[1] - a.c[1]], 1); }));
      const good = [...cand.values()].filter(o => Math.hypot(...o.v) > 0.5 && !tilShift(pieces, o.v, memo).why)
        .sort((a, b) => b.n - a.n || Math.hypot(...a.v) - Math.hypot(...b.v)).slice(0, 44);
      const biggest = Math.max(...pieces.map(t => t.area)), seen = new Set(), out = [];
      good.forEach((a, i) => good.slice(i + 1).forEach(b => {
        if (Math.abs(a.v[0] * b.v[1] - a.v[1] * b.v[0]) < biggest - 1e-6) return;
        const [A, B] = tilReduce(a.v, b.v), name = [A, B].flat().map(x => Math.round(x * 1e4)).join();
        if (seen.has(name)) return; seen.add(name);
        const g = tilGrid(pieces, A, B, memo);
        if (!g.why) out.push({ A, B, g });
      }));
      const longest = o => Math.max(Math.hypot(...o.A), Math.hypot(...o.B));
      return out.sort((a, b) => Math.round((b.g.density - a.g.density) * 1e6) || a.g.cell - b.g.cell || Math.round((longest(a) - longest(b)) * 1e6) || a.A[1] - b.A[1] || a.B[0] - b.B[0]).slice(0, 24);
    }

    // The marks "3.2>7.1,4.0>9.1" as shifts. A mark can join sides that will lie against each other, or the same side of two equal places
    function tilMarks(text, recs) {
      const side = m => { const [t, i] = m.split('.').map(Number), r = recs[t]; return r && r.live && i < r.piece.pts.length ? { p: r.piece.pts[i], q: r.piece.pts[(i + 1) % r.piece.pts.length], d: r.piece.dirs[i], t, i } : null; };
      return String(text || '').split(',').filter(Boolean).slice(0, 2).map(pair => {
        const [a, b] = pair.split('>').map(side);
        if (!a || !b) return { a: a || null, b: null, v: null };
        const v = tilTurn(a.d + TIL_U) === b.d ? [b.q[0] - a.p[0], b.q[1] - a.p[1]] : a.d === b.d ? [b.p[0] - a.p[0], b.p[1] - a.p[1]] : null;
        return { a, b, v: v && Math.hypot(...v) > TIL_NEAR ? v : null };
      });
    }

    /* ======================== everything about the settings on screen, worked out once ======================== */
    function tilSolve(P) {
      const key = [P.tiles, P.rep, P.pick, P.marks, P.holes].join('|'), hit = TIL.cache.find(o => o.key === key);
      if (hit) return hit;
      const recs = tilRead(P.tiles), pieces = []; recs.forEach((r, i) => { if (r && r.live) pieces.push(Object.assign(r.piece, { n: i })); });
      const S = { key, recs, pieces, marks: tilMarks(P.marks, recs), why: '', shifts: null, uniq: pieces, fill: [], holes: [], many: 0, which: 0, density: 1 };
      S.open = tilOpen(pieces); S.loops = tilLoops(S.open);
      if (!pieces.length) S.why = 'empty';
      else if (P.rep === 'none') S.why = 'none';
      else if (P.rep === 'own') {
        const [a, b] = S.marks;
        if (!a || !b || !a.v || !b.v) S.why = 'marks';
        else { const g = tilGrid(pieces, a.v, b.v); S.why = g.why; if (!g.why) { S.shifts = [a.v, b.v]; Object.assign(S, { uniq: g.uniq, density: g.density }); } }
      } else {
        // the suggestions depend on the pieces alone: they are kept when only another one is chosen
        const same = TIL.cache.find(o => o.list && o.tiles === P.tiles); S.tiles = P.tiles; S.list = same ? same.list : tilSuggest(pieces);
        S.many = S.list.length; S.which = Math.min(S.many, Math.max(1, Math.round(P.pick || 1)));
        const got = S.list[S.which - 1];
        if (got) { S.shifts = [got.A, got.B]; S.uniq = got.g.uniq; S.density = got.g.density; } else S.why = 'few';
      }
      if (S.shifts) {
        const loops = tilLoops(tilOpen(S.uniq, S.shifts), S.shifts), whole = loops.every(o => o.closed && o.area > 0);
        S.holes = loops.filter(o => o.closed && o.area > TIL_NEAR);
        if (P.holes === 'fill' && whole) S.fill = S.holes.filter(o => o.corners.length <= 24).map(tilFiller);
        S.odd = loops.length - S.holes.length;
      }
      S.kinds = [...new Set(S.uniq.concat(S.fill).map(t => t.cls))].sort((a, b) => (+a || (a === 'r' ? 20 : 30)) - (+b || (b === 'r' ? 20 : 30)));
      TIL.cache.unshift(S); TIL.cache.length = Math.min(TIL.cache.length, 6);
      return S;
    }
    // A hole as a piece: when its outline is a regular polygon or a rhomb it counts as one
    function tilFiller(hole) {
      const n = hole.corners.length, ang = hole.corners.map(c => c.free), dirs = hole.corners.map(c => c.d), even = ang.every(a => a === ang[0]);
      const cls = even && n <= 12 ? String(n) : n === 4 ? 'r' : 'o';
      return tilMeasure({ code: 'hole', filler: true, ang, dirs, pts: hole.corners.map(c => c.p), cls, deep: ang.some(a => a > TIL_U) });
    }
    // The pieces and their copies, as far as cover (in edges) round at
    function tilField(S, cover, at) {
      const cellful = S.uniq.concat(S.fill);
      if (!S.shifts) return cellful.map(t => ({ pts: t.pts.map(p => ({ x: p[0], y: p[1] })), cls: t.cls, deep: t.deep, r: t.r, c: t.c, from: t, v: TIL_NIL }));
      const [A, B] = S.shifts, cell = Math.abs(A[0] * B[1] - A[1] * B[0]), out = [];
      const det = A[0] * B[1] - A[1] * B[0];
      cellful.forEach(t => {
        const reach = cover + t.r, w = [at[0] - t.c[0], at[1] - t.c[1]], mi = (w[0] * B[1] - w[1] * B[0]) / det, ni = (A[0] * w[1] - A[1] * w[0]) / det, m = Math.ceil(reach * Math.hypot(B[0], B[1]) / cell), n = Math.ceil(reach * Math.hypot(A[0], A[1]) / cell);
        for (let i = Math.floor(mi) - m; i <= Math.ceil(mi) + m; i++) for (let j = Math.floor(ni) - n; j <= Math.ceil(ni) + n; j++) {
          const v = [i * A[0] + j * B[0], i * A[1] + j * B[1]], c = [t.c[0] + v[0], t.c[1] + v[1]];
          if (Math.hypot(c[0] - at[0], c[1] - at[1]) <= reach) out.push({ pts: t.pts.map(p => ({ x: p[0] + v[0], y: p[1] + v[1] })), cls: t.cls, deep: t.deep, r: t.r, c, from: t, v });
        }
      });
      return out;
    }

    /* ======================== 4. The rays ======================== */
    // The settings for an own angle and offset, one pair for each shape in list. show(P, shape): is that shape there to be set?
    function tilOwnParams(list, show) {
      const names = {
        3: ['Triangles: angle (°, 0 = as the main angle)', 'Triangles: offset, more or less than the main one'], 4: ['Squares: angle (°, 0 = as the main angle)', 'Squares: offset, more or less than the main one'],
        5: ['Pentagons: angle (°, 0 = as the main angle)', 'Pentagons: offset, more or less than the main one'], 6: ['Hexagons: angle (°, 0 = as the main angle)', 'Hexagons: offset, more or less than the main one'],
        7: ['Heptagons: angle (°, 0 = as the main angle)', 'Heptagons: offset, more or less than the main one'], 8: ['Octagons: angle (°, 0 = as the main angle)', 'Octagons: offset, more or less than the main one'],
        9: ['Nonagons: angle (°, 0 = as the main angle)', 'Nonagons: offset, more or less than the main one'], 10: ['Decagons: angle (°, 0 = as the main angle)', 'Decagons: offset, more or less than the main one'],
        11: ['Hendecagons (11 sides): angle (°, 0 = as the main angle)', 'Hendecagons (11 sides): offset, more or less than the main one'], 12: ['Dodecagons: angle (°, 0 = as the main angle)', 'Dodecagons: offset, more or less than the main one'],
        r: ['Rhombs: angle (°, 0 = as the main angle)', 'Rhombs: offset, more or less than the main one'], o: ['Filled holes: angle (°, 0 = as the main angle)', 'Filled holes: offset, more or less than the main one']
      };
      const out = [];
      list.forEach(id => {
        const on = P => show(P, String(id));
        out.push(gR('a' + id, names[id][0], 0, 0, 85, 0.5, { adv: true, hide: true, on, tip: 'The contact angle in this shape alone. At 0 it follows the main angle; from 10 up it has its own.' }));
        out.push(gR('d' + id, names[id][1], 0, -0.45, 0.45, 0.01, { adv: true, hide: true, on, tip: 'Added to the main offset in this shape alone. An edge between two shapes takes the offset half-way between theirs, so that the lines still meet.' }));
      });
      out.push(gS('meet', 'Where two angles meet', 'bend', [['bend', 'The lines bend at the edge'], ['straight', 'The lines run straight on']], { adv: true, hide: true, on: P => list.some(id => show(P, String(id)) && P['a' + id] >= 10 && P['a' + id] !== P.angle),
        tip: 'Bend: every shape keeps its angle, and a line turns a little where it enters the next shape. Straight on: the edge takes the angle half-way between the two.' }));
      return out;
    }
    // What a shape uses
    const tilOwn = (P, cls) => { const a = P['a' + cls], d = P['d' + cls]; return { angle: a >= 10 ? a : P.angle, delta: d ? Math.max(0, Math.min(0.45, Math.round((P.delta + d) * 1000) / 1000)) : P.delta }; };
    const tilMixed = (P, kinds) => kinds.some(k => { const o = tilOwn(P, k); return o.angle !== P.angle || o.delta !== P.delta; });
    // tiles: [{ pts: [{x, y}], cls (the name of its shape in the settings), deep (it has a corner of more than 180 degrees) }].
    // Gives what ISLAMIC.hankin gives, and bends: the middles of the edges where a line changes its direction, and by: the largest change
    function tilHankin(tiles, P) {
      const mine = tiles.map(t => tilOwn(P, t.cls)), plain = mine.every(o => o.angle === P.angle && o.delta === P.delta);
      if (plain && !tiles.some(t => t.deep)) {
        const hk = ISLAMIC.hankin(tiles, P.angle, P.delta); let n = -1;
        hk.regions.forEach(o => { if (o.role === 'star') n++; o.tile = n; });   // the star comes first in every tile
        return Object.assign(hk, { bends: [], by: 0 });
      }
      const key = tilKeys(), at = new Map(), bends = [], rays = [], regions = []; let failed = 0, by = 0;
      const mids = tiles.map((t, n) => t.pts.map((p, i) => { const q = t.pts[(i + 1) % t.pts.length], k = key([(p.x + q.x) / 2, (p.y + q.y) / 2]); if (!at.has(k)) at.set(k, []); at.get(k).push(n); return k; }));
      const add = (p, d, k) => ({ x: p.x + d.x * k, y: p.y + d.y * k }), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
      const hit = (p, d, q, e) => { const den = d.x * e.y - d.y * e.x; if (Math.abs(den) < 1e-12) return null; const x = q.x - p.x, y = q.y - p.y; return { t: (x * e.y - y * e.x) / den, u: (x * d.y - y * d.x) / den }; };
      const clean = pts => { const out = []; pts.forEach(p => { if (!out.length || gap(p, out[out.length - 1]) > 1e-9) out.push(p); }); if (out.length > 1 && gap(out[0], out[out.length - 1]) < 1e-9) out.pop(); return out; };
      tiles.forEach((t, n) => {
        const pts = t.pts, N = pts.length, inside = (p, tol) => {
          let odd = false;
          for (let i = 0, j = N - 1; i < N; j = i++) { const a = pts[i], b = pts[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) odd = !odd; }
          return odd || pts.some((a, i) => { const b = pts[(i + 1) % N], x = b.x - a.x, y = b.y - a.y, f = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y))); return Math.hypot(p.x - a.x - f * x, p.y - a.y - f * y) < tol; });
        };
        const edges = pts.map((a, i) => {
          const b = pts[(i + 1) % N], L = gap(a, b), e = { x: (b.x - a.x) / L, y: (b.y - a.y) / L }, M = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          const other = at.get(mids[n][i]).find(o => o !== n), his = other === undefined ? mine[n] : mine[other];
          const delta = (mine[n].delta + his.delta) / 2, angle = P.meet === 'straight' ? (mine[n].angle + his.angle) / 2 : mine[n].angle;
          if (angle !== his.angle && P.meet !== 'straight' && n < other) { bends.push({ x: M.x, y: M.y, of: [n, other] }); by = Math.max(by, Math.abs(mine[n].angle - his.angle)); }
          const ct = Math.cos(angle * DEG), st = Math.sin(angle * DEG), sN = add(M, e, -delta * L), sP = add(M, e, delta * L), dN = { x: e.x * ct - e.y * st, y: e.y * ct + e.x * st }, dP = { x: -e.x * ct - e.y * st, y: -e.y * ct + e.x * st };
          let X = M; if (delta > 1e-6) { const h = hit(sN, dN, sP, dP); X = h ? add(sN, dN, h.t) : M; }
          return { a, b, L, M, sN, sP, dN, dP, X, delta };
        });
        const tol = 1e-6 + 0.02 * Math.min(...edges.map(o => o.L)), tips = [], stuck = [];
        // where the two lines meet, or null: at the crossing, or half-way when they run towards each other
        const meet = (p, d, q, e) => {
          const h = hit(p, d, q, e);
          if (h) return h.t > -1e-9 && h.u > -1e-9 ? add(p, d, Math.max(0, h.t)) : null;
          const x = q.x - p.x, y = q.y - p.y; return Math.abs(x * d.y - y * d.x) < 1e-7 && x * d.x + y * d.y > 0 && d.x * e.x + d.y * e.y < 0 ? { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 } : null;
        };
        const pushRay = (E, toB, e, i, lost) => { const s = toB ? E.sN : E.sP; if (gap(e, s) > 1e-9) rays.push({ s, e, x: E.X, over: toB, tile: n, edge: i, toB, lost }); };
        if (!t.deep) {
          edges.forEach((E1, i) => {
            const j = (i + 1) % N, E2 = edges[j]; let tip = meet(E1.sN, E1.dN, E2.sP, E2.dP); const lost = !tip || !inside(tip, tol);
            if (lost) { tip = E1.b; failed++; }
            tips.push(tip); stuck.push(lost); pushRay(E1, true, tip, i); pushRay(E2, false, tip, j);
          });
          regions.push({ pts: clean(edges.flatMap((E, i) => [E.X, tips[i]])), role: 'star', cls: t.cls, tile: n });
        } else {
          // a hollow shape: the neighbours do not always meet, so the lines that cross soonest are joined first
          const crosses = (p, q) => pts.some((a, i) => { const b = pts[(i + 1) % N], h = hit(p, { x: q.x - p.x, y: q.y - p.y }, a, { x: b.x - a.x, y: b.y - a.y }); return h && h.t > 1e-6 && h.t < 1 - 1e-6 && h.u > -1e-6 && h.u < 1 + 1e-6; });
          const free = edges.flatMap((E, i) => [{ i, toB: true, s: E.sN, d: E.dN }, { i, toB: false, s: E.sP, d: E.dP }]), pairs = [];
          free.forEach((r, a) => free.forEach((o, b) => { if (b <= a || o.i === r.i) return; const p = meet(r.s, r.d, o.s, o.d); if (p && inside(p, 1e-6) && !crosses(r.s, p) && !crosses(o.s, p)) pairs.push({ r, o, p, len: gap(r.s, p) + gap(o.s, p) + (r.toB === o.toB ? 0.5 : 0) }); }));
          pairs.sort((x, y) => (Math.abs(x.len - y.len) > 1e-7 ? x.len - y.len : 0)).forEach(o => { if (o.r.end || o.o.end) return; o.r.end = o.o.end = o.p; });
          // one that is left over runs on until it meets another line or a side
          free.filter(r => !r.end).forEach(r => {
            let best = Infinity; const stop = (a, b) => { const h = hit(r.s, r.d, a, { x: b.x - a.x, y: b.y - a.y }); if (h && h.t > 1e-6 && h.u > -1e-9 && h.u < 1 + 1e-9) best = Math.min(best, h.t); };
            pts.forEach((a, i) => { if (i !== r.i) stop(a, pts[(i + 1) % N]); }); free.forEach(o => { if (o.end && o !== r) stop(o.s, o.end); });
            r.end = best < Infinity ? add(r.s, r.d, best) : edges[r.i].M; r.lost = true; failed++;
          });
          edges.forEach((E1, i) => { const one = free[2 * i], two = free[(2 * i + 3) % (2 * N)], ok = one.end && two.end && gap(one.end, two.end) < 1e-9; tips.push(one.end); stuck.push(!ok); });
          free.forEach(r => pushRay(edges[r.i], r.toB, r.end, r.i, r.lost));
          regions.push({ pts: pts.slice(), role: 'star', cls: t.cls, tile: n, deep: true });
        }
        edges.forEach((E1, i) => {
          const E2 = edges[(i + 1) % N];
          if (!stuck[i]) regions.push({ pts: clean([E1.X, tips[i], E2.X, E2.sP, E1.b, E1.sN]), role: 'corner', cls: t.cls, tile: n });
          if (E1.delta > 1e-6) regions.push({ pts: [E1.X, E1.sP, E1.sN], role: 'edge', cls: t.cls, tile: n });
        });
      });
      return { rays, regions, failed, bends, by };
    }

    /* ======================== The generator ======================== */
    // Ready sets of pieces to start from. Each is only a beginning: every piece can be changed
    const TIL_STARTS = [
      { label: 'Twelve, four, three', title: 'Dodecagons, squares and triangles', set: { tiles: '12,3.0.1,3.0.2,4.1.2,3.3.1,3.3.2', angle: 60, edge: 10 } },
      { label: 'Octagons, squares', title: 'Octagons and squares', set: { tiles: '8,4.0.1', angle: 67.5, edge: 12 } },
      { label: 'Twelve, six, four', title: 'Dodecagons, hexagons and squares', set: { tiles: '12,4.0.5,4.0.7,4.0.3,6.0.2,6.0.4', angle: 72, edge: 10 } },
      { label: 'Six, four, three', title: 'Hexagons, squares and triangles', set: { tiles: '6,4.0.2,4.0.1,4.0.0,3.2.1,3.1.1', angle: 60, edge: 11 } },
      { label: 'Squares, triangles', title: 'Squares and triangles, turned against each other', set: { tiles: '4,3.0.2,3.0.1,3.0.0,3.0.3,4.2.1', angle: 72, edge: 14 } },
      { label: 'Pentagons, rhombs', title: 'Pentagons in rows with thin rhombs between them', set: { tiles: '5,5.0.0,r5544.0.1,r5544.1.1', angle: 60, edge: 14 } },
      { label: 'Stars of rhombs', title: 'Eight rhombs of 45° round a point, and squares', set: { tiles: 'r6930,r6930.0.3,r6930.1.3,r6930.2.3,r6930.3.3,r6930.4.3,r6930.5.3,r6930.6.3,4.0.1,4.0.2,4.6.2,4.1.2,4.5.2,4.2.2,4.4.2,4.3.2', angle: 60, edge: 13 } },
      { label: 'Decagons', title: 'Decagons; the holes between them are filled', set: { tiles: '10', holes: 'fill', angle: 54, edge: 9 } },
      { label: 'Nonagons', title: 'Nonagons and triangles; the holes between them are filled', set: { tiles: '9,3.0.0,3.0.3,3.0.6', holes: 'fill', angle: 70, edge: 11 } },
      { label: 'Heptagons', title: 'Heptagons in pairs; the holes between them are filled', set: { tiles: '7,7.0.0', holes: 'fill', angle: 60, edge: 12 } }
    ];
    const TIL_START = { marks: '', rep: 'auto', pick: 1, holes: 'open', mx: 0, my: 0, delta: 0 };
    const tilNow = () => gxParams('build-tiling');
    const tilHeld = P => ({ tiles: P.tiles, marks: P.marks, rep: P.rep });
    // Remembers what is on screen before a change
    function tilKeep() { TIL.undo.push(tilHeld(tilNow())); if (TIL.undo.length > 80) TIL.undo.shift(); TIL.redo.length = 0; }
    function tilChange(vals) { tilKeep(); gxSet('build-tiling', vals); }
    function tilBack(from, to) { if (!from.length) return {}; to.push(tilHeld(tilNow())); return from.pop(); }

    // The place of the pieces: a point of the drawing in mm as a point of the patch, and the other way
    const tilIn = (p, P) => [p[0] / P.edge - P.mx / 100, p[1] / P.edge - P.my / 100];
    const tilOut = (p, P) => [(p[0] + P.mx / 100) * P.edge, (p[1] + P.my / 100) * P.edge];
    // The free side near a point: the distance is measured from a place just outside it
    function tilNearSide(S, u, most) {
      let best = null, bd = most;
      S.open.forEach((o, k) => { const n = tilUnit(o.d - TIL_U / 2), m = [(o.p[0] + o.q[0]) / 2 + n[0] * 0.35, (o.p[1] + o.q[1]) / 2 + n[1] * 0.35], d = Math.hypot(u[0] - m[0], u[1] - m[1]); if (d < bd) { bd = d; best = k; } });
      return best;
    }
    const tilInside = (t, u) => t.pts.every((p, i) => { const q = t.pts[(i + 1) % t.pts.length]; return (q[0] - p[0]) * (u[1] - p[1]) - (q[1] - p[1]) * (u[0] - p[0]) > -1e-9; });
    // The shapes that would fill the open angle at one end of a free side
    function tilClosers(S, o) {
      const out = [], ends = [];
      S.loops.forEach(l => l.corners.forEach(c => { if (Math.hypot(c.p[0] - o.p[0], c.p[1] - o.p[1]) < 1e-5 || Math.hypot(c.p[0] - o.q[0], c.p[1] - o.q[1]) < 1e-5) ends.push(c.free); }));
      ends.sort((a, b) => a - b).forEach(f => { for (let n = 3; n <= 12; n++) if (TIL_U * (n - 2) / n === f) out.push(String(n)); if (f < TIL_U && tilCorners('r' + f)) out.push(tilRhomb(Math.min(f, TIL_U - f))); });
      return [...new Set(out)];
    }
    // The piece that would be laid on free side number k: { text (its record), piece, how }. u, the pointer, chooses between two ways round
    function tilGhost(S, P, k, u) {
      const o = S.open[k]; if (!o) return null;
      const parent = S.recs[o.n].piece, tries = [], codes = P.shape === 'close' ? tilClosers(S, o) : [P.shape];
      codes.forEach(code => (code[0] === 'r' ? [0, 1] : [0]).forEach(own => { const piece = tilOn(parent, o.i, code, own); tries.push({ code, own, piece, how: tilFits(S.pieces, piece), text: `${code}.${o.n}.${o.i}${own ? '.1' : ''}` }); }));
      const good = tries.filter(g => g.how === 'touch'), list = good.length ? good : tries;
      // of several that fit: a regular polygon before a rhomb, then the one nearer to the pointer
      const odd = g => (P.shape === 'close' && g.code[0] === 'r' ? 1 : 0);
      if (list.length > 1 && u) list.sort((a, b) => odd(a) - odd(b) || Math.hypot(a.piece.c[0] - u[0], a.piece.c[1] - u[1]) - Math.hypot(b.piece.c[0] - u[0], b.piece.c[1] - u[1]));
      if (P.shape === 'close' && good.length && !u) return good[0];
      return list[0] || { how: 'nothing', side: o };
    }
    // Words for a piece that is refused
    const tilRefusal = how => (how === 'over' ? 'It does not fit there: it would cover another piece.' : how === 'tee' ? 'It does not fit there: its side would meet only a part of another side.' : 'No regular polygon or rhomb fills this corner exactly.');
    function tilLay(S, P, ghost) {
      if (!ghost) return null;
      if (S.pieces.length >= TIL_MOST) { showToast(TX('A patch can have at most {1} pieces.', TIL_MOST)); return null; }
      if (ghost.how !== 'touch') { showToast(TX(tilRefusal(ghost.how))); return null; }
      return { tiles: (P.tiles ? P.tiles + ',' : '') + ghost.text };
    }
    const tilFirstCode = P => (P.shape === 'close' ? '6' : P.shape);
    // A side is marked: the first of a pair, or the second one when it fits to the first. Returns new settings, or null
    function tilMarkSide(S, P, t, i) {
      const list = String(P.marks || '').split(',').filter(Boolean), last = list[list.length - 1], half = last && !last.includes('>');
      if (!half) return { marks: (list.length >= 2 ? [] : list).concat(`${t}.${i}`).join(',') };
      if (last === `${t}.${i}`) return { marks: list.slice(0, -1).join(',') };
      const pair = list.slice(0, -1).concat(`${last}>${t}.${i}`), got = tilMarks(pair.join(','), S.recs), now = got[got.length - 1];
      if (!now.v) { showToast(TX('These two sides do not match: they must be parallel.')); return null; }
      if (got.length < 2) return { marks: pair.join(',') };
      if (Math.abs(got[0].v[0] * got[1].v[1] - got[0].v[1] * got[1].v[0]) < 0.05) { showToast(TX('Both pairs shift the pattern along the same line. Mark a pair in another direction.')); return null; }
      return { marks: pair.join(','), rep: 'own' };
    }
    // The chosen action on a free side by its number (for the button), or on what is under the pointer
    function tilAct(P, k, u) {
      const S = tilSolve(P);
      if (P.act === 'add') {
        if (!S.pieces.length) return tilLay(S, Object.assign({}, P, { tiles: '' }), { how: 'touch', text: tilFirstCode(P) });
        return tilLay(S, P, tilGhost(S, P, k == null ? tilNearSide(S, u, 1.4) : k, u));
      }
      const t = k == null ? S.pieces.find(o => tilInside(o, u)) : S.open[k] && S.pieces[S.open[k].t];
      if (P.act === 'remove') return t ? Object.assign(tilDrop(P.tiles, P.marks, t.n)) : null;
      if (P.act !== 'mark') return null;
      if (k != null) return S.open[k] ? tilMarkSide(S, P, S.open[k].n, S.open[k].i) : null;
      const near = tilMarkNear(S, u);
      return near ? tilMarkSide(S, P, near.t.n, near.i) : null;
    }
    // The side nearest to the pointer, of the piece under it when there is one
    function tilMarkNear(S, u) {
      let best = null, bd = 0.6; const on = S.pieces.find(o => tilInside(o, u));
      (on ? [on] : S.pieces).forEach(t => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length], x = q[0] - p[0], y = q[1] - p[1], f = Math.max(0, Math.min(1, (u[0] - p[0]) * x + (u[1] - p[1]) * y)), d = Math.hypot(u[0] - p[0] - f * x, u[1] - p[1] - f * y); if (d < bd) { bd = d; best = { t, i }; } }));
      return best;
    }

    // The open angle at every corner, written beside it
    function tilFreeAngles(h, S, P, size) {
      const e = P.edge;
      S.loops.forEach(l => l.corners.forEach(c => {
        const deg = c.free * 180 / TIL_U, half = tilUnit(c.d + c.free / 2), p = tilOut(c.p, P), far = Math.min(0.62, 0.3 + 12 / Math.max(20, deg) * 0.25) * e, a0 = c.d * Math.PI / TIL_U;
        h.colour('#9c2f1e', 0.8, 0.8).arc(p[0], p[1], 0.16 * e, a0, a0 + c.free * Math.PI / TIL_U);
        const x = p[0] + half[0] * far, y = p[1] + half[1] * far, text = tilDegrees(deg);
        h.fillCircle(x, y, size * 0.95, '#fdfaf2', 0.8);
        h.text(text, x, y, size, '#7a2115');
      }));
    }
    const tilDegrees = deg => { const s = String(+deg.toFixed(1)); return (I18N.lang === 'en' ? s : s.replace('.', ',')) + '°'; };
    const tilCol = (h, S, cls) => { const k = Math.max(0, S.kinds.indexOf(cls)); return h.pal ? h.fill(S.kinds.length - 1 - k) : TIL_COLS[k % TIL_COLS.length]; };   // of the colours chosen for the page, the strongest goes to the largest shape
    function tilArrow(h, p, q, col) {
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]), k = 2.6;
      h.colour(col, 2.2).line(p[0], p[1], q[0], q[1]);
      h.poly([[q[0] - k * Math.cos(a - 0.4), q[1] - k * Math.sin(a - 0.4)], q, [q[0] - k * Math.cos(a + 0.4), q[1] - k * Math.sin(a + 0.4)]]);
    }

    defGen({
      id: 'build-tiling', group: 'Pattern generators', lib: 'Star patterns on tilings', name: 'Build Your Own Tiling', subtitle: 'Lay polygons side by side, find how they repeat, and make a star pattern of them',
      blurb: 'Click beside a side of the drawing to lay a piece there. The numbers show the angle that is still open at each corner. When the pieces repeat, they fill the page and become an Islamic star pattern by Hankin’s method.',
      params: [
        gP('Start from a set', TIL_STARTS.map(o => ({ label: o.label, title: o.title, get set() { tilKeep(); return Object.assign({}, TIL_START, o.set); } })), { tip: 'Ready pieces to begin with. Add, take away and change what you like. Undo brings your own pieces back.' }),
        gS('act', 'What a click does', 'add', [['add', 'Lay a piece'], ['remove', 'Take a piece away'], ['mark', 'Mark matching sides'], ['off', 'Nothing: only look']], { tip: 'Lay and take away change the pieces. Mark: click a side, then the side that must lie against it; do this twice for the two shifts.' }),
        gS('shape', 'Piece to lay', '4', [['3', 'Triangle (60°)'], ['4', 'Square (90°)'], ['5', 'Pentagon (108°)'], ['6', 'Hexagon (120°)'], ['7', 'Heptagon (128.6°)'], ['8', 'Octagon (135°)'], ['9', 'Nonagon (140°)'], ['10', 'Decagon (144°)'], ['11', 'Hendecagon, 11 sides (147.3°)'], ['12', 'Dodecagon (150°)'],
          ['r4620', 'Rhomb of 30° and 150°'], ['r5544', 'Rhomb of 36° and 144°'], ['r6930', 'Rhomb of 45° and 135°'], ['r9240', 'Rhomb of 60° and 120°'], ['r11088', 'Rhomb of 72° and 108°'], ['close', 'Whatever fills the corner']],
          { on: P => P.act === 'add', tip: 'The piece that is laid. The angle is that of its corners: four squares, or a square and two octagons, fill a corner. The last choice looks for a piece that fills the open angle.' }),
        gP('Pieces', [
          { label: 'Undo', title: 'Takes back the last change of the pieces or the marks', get set() { return tilBack(TIL.undo, TIL.redo); } },
          { label: 'Redo', title: 'Does again what was undone', get set() { return tilBack(TIL.redo, TIL.undo); } },
          { label: 'Last piece away', title: 'Takes away the piece that was laid last', get set() { const P = tilNow(), last = tilSolve(P).pieces.slice(-1)[0]; if (!last) return {}; tilKeep(); return tilDrop(P.tiles, P.marks, last.n); } },
          { label: 'Clear all', title: 'Takes all pieces away. The next click lays the first one in the middle', get set() { tilKeep(); return { tiles: '', marks: '', rep: 'auto', pick: 1, act: 'add' }; } }
        ], { tip: 'Undo and redo go back and forward through your changes to the pieces, as long as the page is open.' }),
        gS('rep', 'Repeat over the page', 'auto', [['auto', 'By shifts that fit'], ['own', 'By the sides I marked'], ['none', 'No: only these pieces']], { tip: 'A tiling repeats when two shifts bring it onto itself. The tool looks for shifts without overlaps, or uses the two pairs of sides that you marked.' }),
        gR('angle', 'Contact angle θ (°)', 60, 10, 85, 0.5, { tip: 'The angle at which the lines leave the edge of a tile. Low gives blunt stars, high gives sharp points.' }),
        gR('edge', 'Tile edge (mm)', 10, 4, 30, 0.5, { tip: 'The length of every side. All pieces have the same one.' }),
        gS('fill', 'Colours', 'stars', [['none', 'None'], ['tiles', 'The pieces'], ['stars', 'The stars']], { tip: 'Colours the pieces by their shape, or only the star in each of them.' }),
        gR('band', 'Band width (mm, 0 for a line)', 0, 0, 3, 0.1, { tip: 'Draws the lines as wide bands with two edges.' }),
        gR('pick', 'Which shifts (1 fits best)', 1, 1, 24, 1, { adv: true, on: P => P.rep === 'auto', tip: 'Often more than one pair of shifts fits. Number 1 leaves the least open between the pieces.' }),
        gS('holes', 'Holes between the pieces', 'open', [['open', 'Leave them open'], ['fill', 'Fill them with a tile of their shape']], { adv: true, on: P => P.rep !== 'none', tip: 'A hole is what no piece covers. Filled, it becomes a tile with the outline of the hole, and gets lines like the others.' }),
        gR('at', 'Free side number (0 = use the pointer)', 0, 0, 200, 1, { adv: true, tip: 'Chooses a free side without the pointer: it is shown on the drawing. Then press the button below.' }),
        gP('On that side', [{ label: 'Do it there', title: 'Lays the piece on this side, takes its piece away or marks it, as chosen above', get set() { const P = tilNow(); if (!(P.at > 0)) { showToast(TX('Choose a free side first.')); return {}; } const got = tilAct(P, P.at - 1, null); if (!got) return {}; tilKeep(); return got; } }], { adv: true, tip: 'Does on the chosen side what a click would do there.' }),
        gB('free', 'Show the open angles', true, { adv: true, tip: 'Writes at every corner of your pieces how many degrees are still open.' }),
        gR('delta', 'Offset δ (split the rays apart)', 0, 0, 0.45, 0.01, { adv: true, tip: 'Starts the two lines at each edge a little apart, which makes a double line.' })
      ].concat(tilOwnParams([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 'r', 'o'], (P, id) => { const kinds = tilSolve(P).kinds; return kinds.length > 1 && kinds.includes(id); }), [
        gR('outline', 'Outline of the band (mm)', 0.5, 0.1, 1.5, 0.1, { adv: true, on: P => P.band > 0, tip: 'How thick the dark line on both sides of a band is.' }),
        gB('weave', 'Bands pass over and under', false, { adv: true, on: P => P.band > 0, tip: 'Where two bands cross, one goes on top, in turn, as in woven straps.' }),
        gB('faint', 'Keep the tiling faintly', false, { adv: true, tip: 'Leaves the tiles visible as faint lines under the pattern.' }),
        gB('whole', 'Whole pieces only', false, { adv: true, tip: 'Leaves out the pieces that would be cut off by the round edge of the drawing.' }),
        gR('mx', 'Move the pattern to the side (%)', 0, -600, 600, 5, { adv: true, tip: 'Slides the pattern under its frame, measured in tile edges. It puts another point in the middle.' }),
        gR('my', 'Move the pattern down (%)', 0, -600, 600, 5, { adv: true, tip: 'Slides the pattern under its frame, measured in tile edges. It puts another point in the middle.' }),
        gFrame(),
        gD('tiles', TIL_STARTS[0].set.tiles), gD('marks', '')
      ]),
      steps: [
        ['Pieces', 'Lay the pieces side against side. The number at a corner is the angle that is still open there; at a full corner nothing is left.'],
        ['Repeat', 'Find two shifts that carry the patch beside itself without overlaps. What no piece covers is a hole.'],
        ['Midpoints', 'Mark the middle of every edge, and send the rays in one piece of each shape.'],
        ['Every tile', 'Do the same in every piece. A small ring marks an edge where the lines bend.'],
        ['Ink', 'Ink the pattern.']
      ],
      summary: P => `θ ${P.angle}°, δ ${P.delta}, ${P.edge} mm`,
      repeat: P => { const S = tilSolve(P), e = P.edge; if (!S.shifts) return null; return { T1: S.shifts[0].map(v => v * e), T2: S.shifts[1].map(v => v * e), field: need => ({ R: need + 1, set: { whole: false } }) }; },
      draw(h, P, st) { return tilDraw(h, P, st); },
      pointer: {
        cursor: () => (tilNow().act === 'off' ? '' : 'crosshair'),
        hover(p, P) { tilWire(); if (P.act === 'off') return; TIL.hover = tilIn(p, P); requestRedraw(); },
        down(p, P) {
          if (P.act === 'off') return false;
          const S = tilSolve(P), u = tilIn(p, P);
          const near = !S.pieces.length ? P.act === 'add' : P.act === 'add' ? tilNearSide(S, u, 1.4) !== null : P.act === 'remove' ? S.pieces.some(t => tilInside(t, u)) : !!tilMarkNear(S, u);
          if (near) TIL.hover = u;
          return near;
        },
        move(p, P) { TIL.hover = tilIn(p, P); },
        up(p, P, ev) { const got = tilAct(P, null, tilIn(p, P)); TIL.hover = ev && ev.pointerType === 'mouse' ? tilIn(p, P) : null; if (got) tilChange(got); },
        overlay(h, P, view) { tilOverlay(h, P, view); }
      }
    });
    // The piece that follows the pointer goes away with it
    function tilWire() { if (TIL.wired || !canvas || !canvas.addEventListener) return; TIL.wired = true; canvas.addEventListener('pointerleave', () => { if (TIL.hover) { TIL.hover = null; requestRedraw(); } }); }

    function tilDraw(h, P, st) {
      const S = tilSolve(P), R = h.R, e = P.edge, c = h.c, at = [-P.mx / 100, -P.my / 100], put = p => [(p.x - at[0]) * e, (p.y - at[1]) * e], out = p => tilOut(p, P);
      if (!S.pieces.length) { if (P.frame || st < 4) h.frame(R); h.guide(0.6).poly(tilFirst(tilFirstCode(P)).pts.map(out), true); return TX('Nothing is laid yet. Click in the drawing to lay the first piece.'); }
      const say = [], count = S.pieces.length;
      if (st === 0) {
        S.pieces.forEach(t => h.fillPoly(t.pts.map(out), tilCol(h, S, t.cls), 0.45));
        h.ink(1.3); S.pieces.forEach(t => h.poly(t.pts.map(out), true));
        if (P.free) tilFreeAngles(h, S, P, Math.max(1.7, Math.min(3, e * 0.17)));
        h.frame(R);
        return TX('Pieces laid: {1}. Corners that are not full yet: {2}.', count, S.loops.reduce((n, l) => n + l.corners.length, 0));
      }
      // where shapes differ, a line depends on the neighbour of its tile: then the field reaches so far that every tile in sight has all of them
      const all = tilField(S, R / e + (tilMixed(P, S.kinds) ? 2 * Math.max(...S.uniq.concat(S.fill).map(t => t.r)) : 0), at), seen = all.map(t => !P.whole || t.pts.every(p => Math.hypot(...put(p)) <= R + 1e-6)), field = all.filter((t, i) => seen[i]);
      const clip = () => { c.save(); if (!P.whole) h.clipCircle(R); }, holesDrawn = [];
      if (S.shifts && P.holes !== 'fill') tilField({ uniq: S.holes.map(o => tilMeasure({ pts: o.corners.map(q => q.p), cls: 'o' })), fill: [], shifts: S.shifts }, R / e, at).forEach(t => holesDrawn.push(t.pts.map(put)));
      if (S.shifts) {
        say.push(P.rep === 'auto' ? TX('Shifts {1} of {2} that fit.', S.which, S.many) : TX('Repeats by the sides you marked.'), TX('Pieces in each repeat: {1}.', S.uniq.length));
        const open = Math.round((1 - S.density) * 1000) / 10;
        if (S.holes.length) say.push(P.holes === 'fill' && S.fill.length === S.holes.length ? TX('Holes in each repeat, filled: {1}.', S.holes.length) : TX('Holes in each repeat: {1}, about {2} % of the surface.', S.holes.length, tilDegrees(open).slice(0, -1))); else say.push(TX('No holes.'));
      } else if (S.why !== 'none') say.push(TX(S.why === 'few' ? 'No two shifts fit these pieces yet, so they are shown alone. Lay more pieces, or mark matching sides.' : S.why === 'marks' ? 'Mark two pairs of matching sides to say how it repeats.' : S.why === 'line' ? 'Both pairs shift the pattern along the same line. Mark a pair in another direction.' : S.why === 'tee' ? 'With these shifts some sides would meet only in part, so it is not repeated.' : 'With these shifts pieces would cover each other, so it is not repeated.'));
      const outlines = (alpha, dash) => { h.guide(alpha, dash); field.forEach(t => h.poly(t.pts.map(put), true)); };
      const showHoles = () => { holesDrawn.forEach(pts => { h.fillPoly(pts, '#9c2f1e', 0.1); h.colour('#9c2f1e', 0.8, 0.7); c.setLineDash([3, 3]); h.poly(pts, true); }); c.setLineDash([]); };
      if (st === 1) {
        clip(); field.forEach(t => h.fillPoly(t.pts.map(put), tilCol(h, S, t.cls), 0.16)); outlines(0.55); showHoles();
        S.pieces.forEach(t => h.fillPoly(t.pts.map(out), tilCol(h, S, t.cls), 0.4)); h.ink(1.3); S.pieces.forEach(t => h.poly(t.pts.map(out), true));
        if (S.shifts) { const o = S.uniq[0].c, from = out(o); S.shifts.forEach((v, i) => tilArrow(h, from, out([o[0] + v[0], o[1] + v[1]]), TIL_MARK[i])); }
        c.restore(); h.frame(R);
        return say.join(' ');
      }
      const hk = tilHankin(all, P), ends = r => { const a = put(r.s), b = put(r.e); return [a[0], a[1], b[0], b[1]]; };
      if (hk.bends.length) say.push(TX('Where two shapes with different angles meet, the lines bend by up to {1}°.', tilDegrees(hk.by).slice(0, -1)));
      hk.rays = hk.rays.filter(r => seen[r.tile]); hk.regions = hk.regions.filter(o => seen[o.tile]); hk.bends = hk.bends.filter(m => m.of.some(i => seen[i]));
      // a line that found no partner runs to a corner of its tile, in a hollow tile to a side
      const lost = hk.rays.filter(r => { const pts = all[r.tile].pts, q = pts[(r.edge + (r.toB ? 1 : 0)) % pts.length]; return (r.lost || Math.hypot(r.e.x - q.x, r.e.y - q.y) < 1e-9) && Math.hypot(...put(r.e)) <= R; }).length;
      if (lost) say.push(TX('Lines that found no partner at this angle: {1}.', lost));
      clip();
      if (st < 4) {
        outlines(0.6); showHoles();
        if (st === 2) {
          const mids = []; field.forEach(t => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length]; mids.push(put({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 })); }));
          h.dots(mids, 0.45, '#9c2f1e');
          const one = new Map(); all.forEach((t, i) => { const d = Math.hypot(...put({ x: t.c[0], y: t.c[1] })), was = one.get(t.cls); if (seen[i] && (!was || d < was.d - 1e-6)) one.set(t.cls, { d, i }); });
          const chosen = new Set([...one.values()].map(o => o.i)); h.colour('#1f4e8c', 1.1).lines(hk.rays.filter(r => chosen.has(r.tile)).map(ends));
        } else { h.colour('#1f4e8c', 1.1).lines(hk.rays.map(ends)); h.colour('#9c2f1e', 0.9); hk.bends.forEach(m => { const p = put(m); h.circle(p[0], p[1], Math.max(0.8, e * 0.07)); }); }
        c.restore(); h.frame(R);
        return say.join(' ');
      }
      if (P.fill === 'tiles') field.forEach(t => h.fillPoly(t.pts.map(put), tilCol(h, S, t.cls), 0.55));
      if (P.fill === 'stars') {
        hk.regions.forEach(o => { if (o.role === 'star' && !o.deep) h.fillPoly(o.pts.map(put), tilCol(h, S, o.cls), 0.6); });
        S.fill.filter(t => t.deep).forEach(t => {
          const mine = all.map((o, i) => i).filter(i => seen[i] && all[i].from === t), near = i => Math.hypot(all[i].c[0] - at[0], all[i].c[1] - at[1]);
          if (!mine.length) return;
          const first = mine.reduce((a, b) => (near(b) < near(a) - 1e-9 ? b : a)), parts = tilHollow(hk, all[first], first);
          mine.forEach(i => { const v = all[i].v; parts.forEach(pts => h.fillPoly(pts.map(p => put({ x: p[0] + v[0], y: p[1] + v[1] })), tilCol(h, S, t.cls), 0.6)); });
        });
      }
      if (P.faint) outlines(0.35, [2, 2]);
      holesDrawn.forEach(pts => { h.ink(0.6); c.setLineDash([2.5, 2.5]); h.poly(pts, true); }); c.setLineDash([]);   // dashed: not a part of the pattern
      // with offset 0 the star of every tile is one closed line; else line by line
      const deepOnes = new Set(all.map((t, i) => (t.deep ? i : -1))), stars = hk.regions.filter(o => o.role === 'star' && !o.deep).map(o => o.pts.map(put));
      const lines = P.delta === 0 && !S.kinds.some(k => tilOwn(P, k).delta) ? () => { h.polys(stars, true); if (S.fill.some(t => t.deep)) h.lines(hk.rays.filter(r => deepOnes.has(r.tile)).map(ends)); } : () => h.lines(hk.rays.map(ends));
      if (P.band > 0) tilBand(h, P, lines, hk, put); else { h.ink(1.3); lines(); }
      c.restore(); if (P.frame) h.frame(R);
      return say.join(' ');
    }
    // The middle parts of a hollow tile, between its lines: what the lines close in, without the pieces that lie along a side. In edges, before the shift
    function tilHollow(hk, tile, n) {
      const K = 20, side = tile.pts.map((p, i) => [[p.x * K, p.y * K], [tile.pts[(i + 1) % tile.pts.length].x * K, tile.pts[(i + 1) % tile.pts.length].y * K]]);
      const faces = makeFaces(side.map(pts => ({ pts })).concat(hk.rays.filter(r => r.tile === n).map(r => ({ pts: [[r.s.x * K, r.s.y * K], [r.e.x * K, r.e.y * K]] }))), { snap: 0.02 });
      if (faces.tooMany) return [];
      const on = (p, [a, b]) => { const x = b[0] - a[0], y = b[1] - a[1], f = ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y); return f > -0.01 && f < 1.01 && Math.abs((p[0] - a[0]) * y - (p[1] - a[1]) * x) / K < 0.05; };
      return faces.filter(f => !f.pts.some((p, i) => { const q = f.pts[(i + 1) % f.pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.1 && side.some(s => on(p, s) && on(q, s)); })).map(f => f.pts.map(p => [p[0] / K - tile.v[0], p[1] / K - tile.v[1]]));
    }
    // The lines as bands with an outline. weave: the piece on top is drawn once more at every crossing
    function tilBand(h, P, lines, hk, put) {
      const c = h.c, s = h.s, edge = P.outline * GEN_LOOK.w, core = Math.max(0.5, (P.band - edge) * s), paper = '#fdfaf2';
      h.ink(1); c.lineWidth = (P.band + edge) * s; lines();
      h.colour(paper, P.band * s); c.setLineDash([]); c.lineWidth = core; lines();
      if (!P.weave) return;
      const reach = P.band * 1.7, over = [], sides = [], away = (P.band - edge) / 2 + edge / 2;
      hk.rays.forEach(r => {
        if (!r.over) return;
        const a = put(r.s), b = put(r.e), x = put(r.x), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) return;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, tx = (x[0] - a[0]) * ux + (x[1] - a[1]) * uy, t0 = Math.max(0, tx - reach), t1 = Math.min(L, tx + reach); if (t1 - t0 < 1e-6) return;
        const p = [a[0] + ux * t0, a[1] + uy * t0], q = [a[0] + ux * t1, a[1] + uy * t1]; over.push([p[0], p[1], q[0], q[1]]);
        [away, -away].forEach(w => sides.push([p[0] - uy * w, p[1] + ux * w, q[0] - uy * w, q[1] + ux * w]));
      });
      h.colour(paper, 1); c.setLineDash([]); c.lineCap = 'butt'; c.lineWidth = core + edge * s * 0.5; h.lines(over);
      h.ink(1); c.setLineDash([]); c.lineCap = 'butt'; c.lineWidth = edge * s; h.lines(sides);
    }

    // On the screen only: the outline of the patch, the open angles, the marks and the piece that would be laid
    function tilOverlay(h, P, view) {
      if (P.act === 'off') return;
      const S = tilSolve(P), st = state.generators.stepIndex, px = 1 / view.scale, e = P.edge, out = p => tilOut(p, P), white = '#fdfaf2';
      if (!S.pieces.length) { if (TIL.hover && P.act === 'add') h.fillPoly(tilFirst(tilFirstCode(P)).pts.map(out), '#2f6b3a', 0.3); return; }
      if (st > 1) S.pieces.forEach(t => h.colour(white, 2.6, 0.55).poly(t.pts.map(out), true).colour('#1f4e8c', 0.9, 0.55).poly(t.pts.map(out), true));
      h.colour(white, 4.5, 0.7); S.open.forEach(o => h.line(...out(o.p), ...out(o.q)));
      h.colour('#1f4e8c', 2); S.open.forEach(o => h.line(...out(o.p), ...out(o.q)));
      if (P.free && st > 0 && e > 26 * px) tilFreeAngles(h, S, P, Math.max(9 * px, Math.min(3, e * 0.17)));
      S.marks.forEach((m, i) => [m.a, m.b].forEach(o => {
        if (!o) return;
        const p = out(o.p), q = out(o.q), n = tilUnit(o.d + TIL_U / 2), x = (p[0] + q[0]) / 2 + n[0] * 11 * px, y = (p[1] + q[1]) / 2 + n[1] * 11 * px;
        h.colour(TIL_MARK[i], 4).line(p[0], p[1], q[0], q[1]); h.fillCircle(x, y, 8 * px, TIL_MARK[i]); h.text(i + 1, x, y, 12 * px, '#ffffff');
      }));
      const u = TIL.hover, k = P.at > 0 && P.at <= S.open.length ? P.at - 1 : null;
      if (k !== null) { const o = S.open[k], p = out(o.p), q = out(o.q), n = tilUnit(o.d - TIL_U / 2), x = (p[0] + q[0]) / 2 + n[0] * 14 * px, y = (p[1] + q[1]) / 2 + n[1] * 14 * px; h.colour('#7a4fa0', 5).line(p[0], p[1], q[0], q[1]); h.fillCircle(x, y, 10 * px, '#7a4fa0'); h.text(k + 1, x, y, 12 * px, '#ffffff'); }
      if (P.act === 'add') {
        const side = u ? tilNearSide(S, u, 1.4) : k, g = side === null ? null : tilGhost(S, P, side, u);
        if (!g) return;
        if (!g.piece) { const o = S.open[side]; h.colour('#b3261e', 4).line(...out(o.p), ...out(o.q)); return; }
        const pts = g.piece.pts.map(out), ok = g.how === 'touch', col = ok ? '#2f6b3a' : '#b3261e';
        h.fillPoly(pts, col, 0.3); h.colour(col, 2); if (!ok) h.c.setLineDash([5, 4]); h.poly(pts, true); h.c.setLineDash([]);
        if (!ok) { const m = out(g.piece.c), w = 7 * px; h.colour(col, 3).lines([[m[0] - w, m[1] - w, m[0] + w, m[1] + w], [m[0] - w, m[1] + w, m[0] + w, m[1] - w]]); }
      } else if (u && P.act === 'remove') { const t = S.pieces.find(o => tilInside(o, u)); if (t) h.fillPoly(t.pts.map(out), '#b3261e', 0.4); }
      else if (u && P.act === 'mark') { const m = tilMarkNear(S, u); if (m) h.colour('#e08a1e', 5).line(...out(m.t.pts[m.i]), ...out(m.t.pts[(m.i + 1) % m.t.pts.length])); }
    }
