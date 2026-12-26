    /**
     * ============================================================================
     * V11 DRAW YOUR OWN ESCHER TILE (idea 3): a generator with its own pointer
     *
     * 1. The kinds of tile  SHP_TYPES. A kind is a plain base shape and, for each of its sides, the partner it belongs to:
     *      P(i, j, 'T')  side i slid onto side j            P(i, j, 'R')  side i turned about the corner they share
     *      P(i, j, 'G')  side i flipped and slid onto side j    C(i)      a side that is its own partner: half a turn about its middle
     *    The movement itself is worked out from the corners (shpMoves), so a kind cannot disagree with its own base shape.
     *    The movements of a kind make a group. Every tile of the plane is one member of that group applied to the first tile.
     * 2. The plane          shpGroup(type) finds, once for each kind, the shifts that repeat, the ways a tile can lie, who lies beside
     *    whom, and the smallest colouring in which tiles with a common side differ. All of it as words in the movements, so that it
     *    stays valid when the base shape is stretched. shpField(P) gives it for the settings in force, in mm.
     * 3. The outline        P.edges: one part per pair, '250,-120 500,80c/...'. Along the side and outwards, in thousandths of its
     *    length; c is a sharp corner, without it the line is smooth. A side with half a turn holds its first half only.
     * 4. The inside         P.inside: 'e x,y,r' an eye, 'd x,y,r' a dot, 'l x,y x,y ...' a line, with ; between them, in thousandths of the
     *    tile size, measured from the middle of the base shape.
     * Everything is in mm from the centre, y down. Names that start with shp or SHP are for this file (and v11-ui-shape.js) only.
     * ============================================================================
     */
    const SHP = { id: 'own-tile', sel: null, drag: null, stroke: null, undo: [], redo: [], groups: {}, starts: {} };

    /* ======================== 1. The kinds of tile ======================== */
    const shpSub = (p, q) => [p[0] - q[0], p[1] - q[1]], shpLen = p => Math.hypot(p[0], p[1]);
    // the point outside the side from p to q from which it is seen at the angle deg
    function shpApex(p, q, deg) { const d = shpSub(q, p), k = 0.5 / Math.tan(deg * DEG / 2); return [(p[0] + q[0]) / 2 + d[1] * k, (p[1] + q[1]) / 2 - d[0] * k]; }
    const SHP_TYPES = (() => {
      const P = (i, j, how) => ({ i, j, how }), C = i => ({ i, j: i, how: 'C' }), r3 = Math.sqrt(3) / 2;
      const par = (a, b) => [[-0.5 + b, -a / 2], [0.5 + b, -a / 2], [0.5 - b, a / 2], [-0.5 - b, a / 2]];
      const kite = (a, b, c) => [[-0.5, 0], [b, -0.5 * a * (1 + c)], [0.5, 0], [0, 0.5 * a * (1 - c)]];
      const box = () => par(1, 0), tri = deg => () => [[0.5, 0], [-0.5, 0], [0, -0.5 / Math.tan(deg * DEG / 2)]];
      const house = (d1, d2, high) => (a, b) => { const p = [0.5, 0], q = [-0.5, 0], top = [b, -high * a]; return [p, q, shpApex(q, top, d1), top, shpApex(top, p, d2)]; };
      // corners clockwise on the screen; a, b, c: height (1 is the regular shape), slant and lean, from -0.5 to 0.5; use: which of them this kind allows
      return {
        TTTT: { name: 'Square: both pairs of sides slid across', use: 'ab', v: par, ops: [P(0, 2, 'T'), P(1, 3, 'T')] },
        TCTC: { name: 'Square: two sides slid across, two turned half way round', use: 'ab', v: par, ops: [P(1, 3, 'T'), C(0), C(2)] },
        CCCC: { name: 'Any four-sided shape: every side turned half way round', use: 'abc', v: (a, b, c) => [[-0.5 + b, -a / 2], [0.5 + b, -a / 2 - c * 0.6], [0.5 - b, a / 2], [-0.5 - b, a / 2 + c * 0.6]], ops: [C(0), C(1), C(2), C(3)] },
        R4: { name: 'Square: sides turned a quarter about two corners', use: '', v: box, ops: [P(0, 3, 'R'), P(1, 2, 'R')] },
        TGTG: { name: 'Square: two sides slid across, two flipped and slid', use: 'ab', v: par, ops: [P(0, 2, 'G'), P(1, 3, 'T')] },
        GGo: { name: 'Rectangle: both pairs of sides flipped and slid', use: 'a', v: a => par(a, 0), ops: [P(0, 2, 'G'), P(1, 3, 'G')] },
        GGn: { name: 'Diamond: sides next to each other flipped and slid', use: 'ac', v: (a, b, c) => kite(a, 0, c), ops: [P(0, 1, 'G'), P(2, 3, 'G')] },
        CGCG: { name: 'Square: two sides turned half way round, two flipped and slid', use: 'ab', v: (a, b) => [[-0.5 + b, -a / 2], [0.5 - b, -a / 2], [0.5 + b, a / 2], [-0.5 - b, a / 2]], ops: [C(0), P(1, 3, 'G'), C(2)] },
        CCGG: { name: 'Diamond: two sides turned half way round, two flipped and slid', use: 'abc', v: kite, ops: [C(0), C(1), P(2, 3, 'G')] },
        R3: { name: 'Rhomb: sides turned a third about two corners', use: '', v: () => [[0, -0.5], [r3, 0], [0, 0.5], [-r3, 0]], ops: [P(0, 3, 'R'), P(1, 2, 'R')] },
        R36: { name: 'Kite: sides turned a third and a sixth', use: '', v: () => [[0, -0.5 / Math.tan(60 * DEG)], [0.5, 0], [0, 0.5 / Math.tan(30 * DEG)], [-0.5, 0]], ops: [P(0, 3, 'R'), P(1, 2, 'R')] },
        CCC: { name: 'Any triangle: every side turned half way round', use: 'ab', v: (a, b) => [[0.5, 0], [-0.5, 0], [b * 1.5, -r3 * a]], ops: [C(0), C(1), C(2)] },
        CR4: { name: 'Triangle, half a square: a quarter turn and a half turn', use: '', v: tri(90), ops: [C(0), P(1, 2, 'R')] },
        CR6: { name: 'Triangle, equal sides: a sixth turn and a half turn', use: '', v: tri(60), ops: [C(0), P(1, 2, 'R')] },
        CR3: { name: 'Triangle, flat: a third turn and a half turn', use: '', v: tri(120), ops: [C(0), P(1, 2, 'R')] },
        CGG: { name: 'Triangle, two equal sides: flipped and slid, and a half turn', use: 'a', v: a => [[0.5, 0], [-0.5, 0], [0, -r3 * a]], ops: [C(0), P(1, 2, 'G')] },
        CR44: { name: 'Five sides: two quarter turns and a half turn', use: 'ab', v: house(90, 90, Math.sqrt(7) / 2), ops: [C(0), P(1, 2, 'R'), P(3, 4, 'R')] },
        CR36: { name: 'Five sides: a third, a sixth and a half turn', use: 'ab', v: house(120, 60, 1), ops: [C(0), P(1, 2, 'R'), P(3, 4, 'R')] },
        TTTTTT: { name: 'Hexagon: all three pairs of sides slid across', use: 'abc', v: (a, b, c) => [[-r3, -0.5 * a], [b, -a * (1 + c)], [r3, -0.5 * a], [r3, 0.5 * a], [-b, a * (1 + c)], [-r3, 0.5 * a]], ops: [P(0, 3, 'T'), P(1, 4, 'T'), P(2, 5, 'T')] },
        R333: { name: 'Hexagon: sides turned a third about three corners', use: 'ab', v: (a, b) => { const t = [[b, -r3 * a], [0.5, 0], [-0.5, 0]]; return [t[0], shpApex(t[0], t[1], 120), t[1], shpApex(t[1], t[2], 120), t[2], shpApex(t[2], t[0], 120)]; }, ops: [P(0, 1, 'R'), P(2, 3, 'R'), P(4, 5, 'R')] },
        TCCTCC: { name: 'Hexagon: one pair slid across, four sides turned half way round', use: 'abc', v: (a, b, c) => [[-0.5 + b, -r3 * a], [0.5 + b, -r3 * a], [1 + c * 0.6, c * 0.5], [0.5 - b, r3 * a], [-0.5 - b, r3 * a], [-1 + c * 0.6, -c * 0.5]], ops: [P(0, 3, 'T'), C(1), C(2), C(4), C(5)] },
        TGGTGG: { name: 'Hexagon: one pair slid across, two pairs flipped and slid', use: 'abc', v: (a, b, c) => { const k = 0.5 / Math.sqrt(3), h = 2 * k * a; return [[-0.5 + b, h / 2], [-0.5, -h / 2], [0, -h / 2 - k * (1 + c)], [0.5, -h / 2], [0.5 + b, h / 2], [b, h / 2 + k * (1 - c)]]; }, ops: [P(0, 3, 'T'), P(1, 2, 'G'), P(4, 5, 'G')] },
        TCCTGG: { name: 'Hexagon: slid across, flipped and slid, and half turns', use: 'abc', v: (a, b, c) => { const k = 0.5 / Math.sqrt(3), h = 2 * k * a; return [[-0.5 + b, h / 2], [-0.5, -h / 2], [c * 0.6, -h / 2 - k], [0.5, -h / 2], [0.5 + b, h / 2], [b, h / 2 + k]]; }, ops: [P(0, 3, 'T'), C(1), C(2), P(4, 5, 'G')] }
      };
    })();

    /* ---------------- movements: [a, b, c, d, e, f], x' = ax + cy + e, y' = bx + dy + f ---------------- */
    const SHP_ONE = [1, 0, 0, 1, 0, 0];
    const shpAt = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
    const shpMul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    const shpBack = m => { const k = m[0] * m[3] - m[1] * m[2], a = m[3] / k, b = -m[1] / k, c = -m[2] / k, d = m[0] / k; return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])]; };
    // the movement that brings p to p2 and q to q2, turned (flip false) or turned over
    function shpMove(p, q, p2, q2, flip) {
      const u = shpSub(q, p), v = shpSub(q2, p2), k = u[0] * u[0] + u[1] * u[1];
      let co, si;
      if (flip) { co = (u[0] * v[0] - u[1] * v[1]) / k; si = (u[1] * v[0] + u[0] * v[1]) / k; } else { co = (u[0] * v[0] + u[1] * v[1]) / k; si = (u[0] * v[1] - u[1] * v[0]) / k; }
      const m = flip ? [co, si, si, -co, 0, 0] : [co, si, -si, co, 0, 0], at = shpAt(m, p);
      m[4] = p2[0] - at[0]; m[5] = p2[1] - at[1];
      return m;
    }
    // for each pair the movement that brings its first side onto its partner: the tile beyond the partner side is that movement of this tile
    function shpMoves(type, v) {
      const n = v.length, at = i => v[i % n];
      return SHP_TYPES[type].ops.map(o => (o.how === 'C' ? shpMove(at(o.i), at(o.i + 1), at(o.i + 1), at(o.i), false) : o.how === 'G' ? shpMove(at(o.i), at(o.i + 1), at(o.j), at(o.j + 1), true) : shpMove(at(o.i), at(o.i + 1), at(o.j + 1), at(o.j), false)));
    }
    const shpArea = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
    // the corners of the base shape in mm: its area is size x size, its middle is (0, 0)
    function shpBase(P) {
      const K = SHP_TYPES[P.type], has = c => K.use.includes(c), v = K.v(has('a') ? P.tall / 100 : 1, has('b') ? P.slant / 100 : 0, has('c') ? P.lean / 100 : 0);
      const area = shpArea(v), k = P.size / Math.sqrt(area); let x = 0, y = 0;
      v.forEach((p, i) => { const q = v[(i + 1) % v.length], w = p[0] * q[1] - q[0] * p[1]; x += (p[0] + q[0]) * w; y += (p[1] + q[1]) * w; });
      return v.map(p => [(p[0] - x / (6 * area)) * k, (p[1] - y / (6 * area)) * k]);
    }

    /* ======================== 2. The plane ======================== */
    const shpWord = (word, moves) => word.reduce((m, w) => shpMul(m, w < 0 ? shpBack(moves[-w - 1]) : moves[w - 1]), SHP_ONE);
    function shpGroup(type) {
      if (SHP.groups[type]) return SHP.groups[type];
      const v = shpBase({ type, size: 1, tall: 100, slant: 0, lean: 0 }), moves = shpMoves(type, v), steps = [], round = x => Math.round(x * 1e4) || 0;
      SHP_TYPES[type].ops.forEach((o, i) => { steps.push(i + 1); if (o.how !== 'C') steps.push(-i - 1); });
      // every member of the group near the first tile, nearest first
      const found = new Map([[SHP_ONE.map(round).join(), { m: SHP_ONE, word: [] }]]), queue = [...found.values()];
      while (queue.length && found.size < 700) { const one = queue.shift(); steps.forEach(w => { const word = one.word.concat(w), m = shpMul(one.m, shpWord([w], moves)), key = m.map(round).join(); if (!found.has(key) && Math.hypot(m[4], m[5]) < 9) { const next = { m, word }; found.set(key, next); queue.push(next); } }); }
      const far = one => Math.hypot(one.m[4], one.m[5]), all = [...found.values()].sort((p, q) => far(p) - far(q) || p.word.length - q.word.length), way = one => one.m.slice(0, 4).map(round).join();
      const shifts = all.filter(one => way(one) === way(all[0]) && far(one) > 1e-6), T1 = shifts[0], T2 = shifts.find(one => Math.abs(one.m[4] * T1.m[5] - one.m[5] * T1.m[4]) > 1e-6);
      const reps = [], ways = []; all.forEach(one => { const w = way(one); if (!ways.includes(w)) { ways.push(w); reps.push(one); } });
      // who lies beside whom: from way c across a side to way w, shifted by m T1 + n T2
      const det = T1.m[4] * T2.m[5] - T1.m[5] * T2.m[4];
      const beside = reps.map(rep => steps.map(w => { const m = shpMul(rep.m, shpWord([w], moves)), to = ways.indexOf(m.slice(0, 4).map(round).join()), dx = m[4] - reps[to].m[4], dy = m[5] - reps[to].m[5]; return { to, m: Math.round((dx * T2.m[5] - dy * T2.m[4]) / det), n: Math.round((T1.m[4] * dy - T1.m[5] * dx) / det) }; }));
      return (SHP.groups[type] = Object.assign({ T1: T1.word, T2: T2.word, reps: reps.map(one => one.word), beside }, shpColours(beside)));
    }
    // The fewest colours (2, 3 or 4) with which tiles that share a side differ, repeating every M x N shifts: { count, M, N, col(way, m, n) }
    function shpColours(beside) {
      const W = beside.length, mod = (x, k) => ((x % k) + k) % k;
      for (const count of [2, 3, 4]) for (const [M, N] of [[1, 1], [1, 2], [2, 1], [2, 2], [1, 3], [3, 1], [3, 3], [2, 3], [3, 2], [4, 4]]) {
        const near = Array.from({ length: W * M * N }, () => new Set()), at = (w, m, n) => (mod(m, M) * N + mod(n, N)) * W + w; let self = false;
        for (let m = 0; m < M; m++) for (let n = 0; n < N; n++) beside.forEach((list, w) => list.forEach(b => { const p = at(w, m, n), q = at(b.to, m + b.m, n + b.n); if (p === q) self = true; near[p].add(q); near[q].add(p); }));
        if (self) continue;
        const col = new Int8Array(near.length).fill(-1); let tries = 0;
        const go = i => { if (i === col.length) return true; if (++tries > 20000) return false; const top = Math.min(count - 1, i ? Math.max(...col.slice(0, i)) + 1 : 0); for (let c = 0; c <= top; c++) { if ([...near[i]].some(j => col[j] === c)) continue; col[i] = c; if (go(i + 1)) return true; } col[i] = -1; return false; };
        if (go(0)) return { count, M, N, col: (w, m, n) => col[at(w, m, n)] };
      }
      return { count: 1, M: 1, N: 1, col: () => 0 };
    }
    // The group for these settings, in mm: { v, moves, T1, T2, reps }
    function shpPlane(P) {
      const G = shpGroup(P.type), v = shpBase(P), moves = shpMoves(P.type, v), shift = word => shpWord(word, moves).slice(4);
      return { G, v, moves, T1: shift(G.T1), T2: shift(G.T2), reps: G.reps.map(word => shpWord(word, moves)) };
    }
    // The tiles that can reach into a circle of radius far: [{ m: movement, way, c: its colour }], the first one is the tile itself
    function shpTiles(F, far) {
      const out = [], { T1, T2 } = F, det = Math.abs(T1[0] * T2[1] - T1[1] * T2[0]);
      F.reps.forEach((rep, way) => {
        const span = far + shpLen([rep[4], rep[5]]), M = Math.ceil(span * shpLen(T2) / det), N = Math.ceil(span * shpLen(T1) / det);
        for (let m = -M; m <= M; m++) for (let n = -N; n <= N; n++) { const x = rep[4] + m * T1[0] + n * T2[0], y = rep[5] + m * T1[1] + n * T2[1]; if (Math.hypot(x, y) <= far) out.push({ m: [rep[0], rep[1], rep[2], rep[3], x, y], way, c: F.G.col(way, m, n) }); }
      });
      return out.sort((p, q) => Math.hypot(p.m[4], p.m[5]) - Math.hypot(q.m[4], q.m[5]));
    }

    /* ======================== 3. The outline ======================== */
    const shpNum = (x, lim) => { const v = Math.round(+x || 0); return Math.max(-lim, Math.min(lim, v)); };
    // A ready figure belongs to its own kind of tile. When only the kind is changed, that kind starts with an outline of its own
    const shpFigure = P => SHP_FIGURES.find(f => f.set.edges === P.edges && f.set.type !== P.type);
    const shpText = P => (shpFigure(P) ? shpStart(P.type).edges : String(P.edges || ''));
    const shpInText = P => (shpFigure(P) && SHP_FIGURES.some(f => f.set.inside === P.inside) ? shpStart(P.type).eye : String(P.inside || ''));
    const shpEdges = P => { const parts = shpText(P).split('/'); return SHP_TYPES[P.type].ops.map((o, k) => (parts[k] || '').trim().split(/\s+/).filter(Boolean).slice(0, 40).map(s => { const q = s.split(','); return { t: shpNum(q[0], 2000), o: shpNum(parseFloat(q[1]), 1500), c: /c$/.test(s) }; })); };
    // written back, with the parts that this kind of tile does not use kept for another kind
    function shpWrite(P, list) { const parts = shpText(P).split('/'); list.forEach((pts, k) => { parts[k] = pts.map(p => `${shpNum(p.t, 2000)},${shpNum(p.o, 1500)}${p.c ? 'c' : ''}`).join(' '); }); for (let k = 0; k < parts.length; k++) parts[k] = parts[k] || ''; return parts.join('/').replace(/\/+$/, ''); }
    // A line through points [x, y, sharp], smooth but at the sharp ones: pieces of cubic curves, straight between two sharp points
    function shpCurve(pts, fine) {
      const n = pts.length, out = [[pts[0][0], pts[0][1]]], sub = (p, q) => [q[0] - p[0], q[1] - p[1]], len = [], dir = [];
      for (let i = 1; i < n; i++) { const d = sub(pts[i - 1], pts[i]); len.push(Math.max(1e-9, Math.hypot(d[0], d[1]))); dir.push([d[0] / len[i - 1], d[1] / len[i - 1]]); }
      const tan = pts.map((p, i) => (i === 0 || i === n - 1 || p[2] ? null : [0, 1].map(k => (dir[i - 1][k] * len[i] + dir[i][k] * len[i - 1]) / (len[i - 1] + len[i]))));
      for (let i = 1; i < n; i++) {
        const p = pts[i - 1], q = pts[i], L = len[i - 1], d = dir[i - 1]; let a = tan[i - 1], b = tan[i];
        if (!a && !b) { out.push([q[0], q[1]]); continue; }
        if (!a) a = [0, 1].map(k => (3 * d[k] - b[k]) / 2); if (!b) b = [0, 1].map(k => (3 * d[k] - a[k]) / 2);
        for (let j = 1; j <= fine; j++) { const t = j / fine, u = 1 - t, h0 = u * u * (1 + 2 * t), h1 = t * t * (3 - 2 * t), g0 = u * u * t * L, g1 = -t * t * u * L; out.push(j === fine ? [q[0], q[1]] : [0, 1].map(k => h0 * p[k] + h1 * q[k] + g0 * a[k] + g1 * b[k])); }
      }
      return out;
    }
    // the way each point is drawn: as it is marked, or all smooth or all straight
    const shpSharp = (P, p) => (P.soft === 'smooth' ? false : P.soft === 'sharp' ? true : !!p.c);
    // The outline: { v, F, tile, sides: [the line of each side], cross: the first place where it runs through itself, or null }
    function shpShape(P) {
      return memo('shpShape', JSON.stringify([P.type, P.size, P.tall, P.slant, P.lean, P.edges, P.soft, P.bend]), () => {
        const F = shpPlane(P), v = F.v, n = v.length, sides = [], list = shpEdges(P), bend = P.bend / 100;
        SHP_TYPES[P.type].ops.forEach((o, k) => {
          const A = v[o.i], B = v[(o.i + 1) % n], half = o.how === 'C';
          let pts = list[k].map(p => [p.t / 1000, p.o / 1000 * bend, shpSharp(P, p)]);
          if (half && pts.length) pts = pts.map(p => [p[0] / 2, p[1] / 2, p[2]]).concat([[0.5, 0, P.soft === 'sharp']], pts.slice().reverse().map(p => [1 - p[0] / 2, -p[1] / 2, p[2]]));
          const line = shpCurve([[0, 0, true]].concat(pts, [[1, 0, true]]), 10).map(q => shpFrom(A, B, q));
          sides[o.i] = line;
          if (!half) { const moved = line.map(p => shpAt(F.moves[k], p)); sides[o.j] = o.how === 'G' ? moved : moved.reverse(); }
        });
        const tile = []; sides.forEach(l => l.forEach((p, i) => { if (i < l.length - 1) tile.push(p); }));
        return { v, F, sides, tile, cross: shpCross(tile), far: Math.max(...tile.map(shpLen)) };
      });
    }
    // along and outwards on the side from A to B, and back
    const shpFrom = (A, B, q) => { const x = B[0] - A[0], y = B[1] - A[1]; return [A[0] + x * q[0] + y * q[1], A[1] + y * q[0] - x * q[1]]; };
    const shpTo = (A, B, p) => { const x = B[0] - A[0], y = B[1] - A[1], k = x * x + y * y, dx = p[0] - A[0], dy = p[1] - A[1]; return [(dx * x + dy * y) / k, (dx * y - dy * x) / k]; };
    function shpCross(pts) {
      const n = pts.length, eps = 1e-7;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
        for (let j = i + 2; j < n; j++) {
          if (!i && j === n - 1) continue;
          const c = pts[j], d = pts[(j + 1) % n];
          if (Math.max(c[0], d[0]) < x0 || Math.min(c[0], d[0]) > x1 || Math.max(c[1], d[1]) < y0 || Math.min(c[1], d[1]) > y1) continue;
          const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
          if (Math.abs(den) < 1e-12) continue;
          const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
          if (t > -eps && t < 1 + eps && u > -eps && u < 1 + eps) return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
      }
      return null;
    }
    const shpIn = (pts, p) => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; };
    const shpNear = (a, b, p) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(a[0] + x * t - p[0], a[1] + y * t - p[1]); };
    const shpGap = (pts, p) => { let d = Infinity; for (let i = 0; i < pts.length; i++) d = Math.min(d, shpNear(pts[i], pts[(i + 1) % pts.length], p)); return d; };

    /* ======================== 4. The inside ======================== */
    const shpInside = P => shpInText(P).split(';').map(s => s.trim()).filter(Boolean).map(s => { const kind = s[0], pts = s.slice(1).trim().split(/\s+/).map(q => q.split(',').map(x => parseFloat(x) || 0)); return kind === 'l' ? { kind, pts } : { kind, p: pts[0].slice(0, 2), r: Math.max(5, pts[0][2] || 45) }; }).filter(o => (o.kind === 'l' ? o.pts.length > 1 : (o.kind === 'e' || o.kind === 'd') && o.p.length === 2));
    const shpInsideWrite = list => list.map(o => (o.kind === 'l' ? 'l ' + o.pts.map(p => p.map(Math.round).join()).join(' ') : `${o.kind} ${o.p.concat(o.r).map(Math.round).join()}`)).join(';');
    // in mm, and only what lies in the tile: a line is cut at the outline, an eye near the edge becomes smaller
    function shpDrawn(P) {
      const S = shpShape(P), k = P.size / 1000;
      return memo('shpDrawn', JSON.stringify([P.type, P.size, P.tall, P.slant, P.lean, P.edges, P.soft, P.bend, P.inside]), () => {
        const lines = [], rounds = [];
        shpInside(P).forEach(o => {
          if (o.kind !== 'l') { const p = [o.p[0] * k, o.p[1] * k]; if (shpIn(S.tile, p)) rounds.push({ kind: o.kind, p, r: Math.min(o.r * k, shpGap(S.tile, p) * 0.92) }); return; }
          const pts = shpCurve(o.pts.map((p, i) => [p[0] * k, p[1] * k, !i || i === o.pts.length - 1]), 5); let run = null;
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1], b = pts[i], ts = [0, 1], n = S.tile.length;
            for (let j = 0; j < n; j++) { const c = S.tile[j], d = S.tile[(j + 1) % n], den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (Math.abs(den) < 1e-12) continue; const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den; if (t > 0 && t < 1 && u >= 0 && u <= 1) ts.push(t); }
            ts.sort((x, y) => x - y);
            for (let j = 1; j < ts.length; j++) { const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (!shpIn(S.tile, at((ts[j - 1] + ts[j]) / 2))) { run = null; continue; } if (!run) { run = [at(ts[j - 1])]; lines.push(run); } run.push(at(ts[j])); }
          }
        });
        return { lines, rounds };
      });
    }

    /* ======================== What can be done to it ======================== */
    const SHP_KEEP = ['type', 'edges', 'inside', 'tall', 'slant', 'lean'];
    const shpNow = () => { const P = gxParams(SHP.id), out = {}; SHP_KEEP.forEach(k => { out[k] = P[k]; }); return out; };
    function shpRemember() { const now = JSON.stringify(shpNow()); if (SHP.undo[SHP.undo.length - 1] !== now) SHP.undo.push(now); if (SHP.undo.length > 60) SHP.undo.shift(); SHP.redo = []; }
    // each gives back the settings to change, for the buttons in the panel and for the keys
    function shpStep(from, to) { const now = JSON.stringify(shpNow()); let last; while (from.length && (last = from.pop()) === now); if (!last || last === now) return {}; to.push(now); SHP.sel = null; return JSON.parse(last); }
    const shpUndo = () => shpStep(SHP.undo, SHP.redo), shpRedo = () => shpStep(SHP.redo, SHP.undo);
    function shpRemove() {
      const P = gxParams(SHP.id), s = SHP.sel; if (!s) return {};
      if (s.kind === 'in') { const list = shpInside(P); if (!list[s.n]) return {}; shpRemember(); list.splice(s.n, 1); SHP.sel = null; return { inside: shpInsideWrite(list) }; }
      const list = shpEdges(P); if (s.kind !== 'pt' || !list[s.k] || !list[s.k][s.n]) return {};
      shpRemember(); list[s.k].splice(s.n, 1); SHP.sel = null; return { inside: shpInText(P), edges: shpWrite(P, list) };
    }
    function shpTurnPoint() {
      const P = gxParams(SHP.id), s = SHP.sel, list = shpEdges(P); if (!s || s.kind !== 'pt' || !list[s.k] || !list[s.k][s.n]) return {};
      shpRemember(); const p = list[s.k][s.n]; p.c = !shpSharp(P, p); return { inside: shpInText(P), edges: shpWrite(P, list), soft: 'own' };
    }
    const shpClear = what => { shpRemember(); SHP.sel = null; return { [what]: '' }; };
    const shpPlain = (type, tall, edges) => ({ type, size: 100, tall, slant: 0, lean: 0, edges, soft: 'own', bend: 100, inside: '' });
    // An outline by chance that does not run through itself; the same number always gives the same one
    function shpLuck(type, seed) {
      const rng = makeRng(seed % 2147483646 + 1); let edges = '';
      for (let go = 0; go < 60; go++) {
        const tame = 1 - go * 0.015, list = SHP_TYPES[type].ops.map(() => { const n = 2 + Math.floor(rng() * 3), up = rng() < 0.5 ? -1 : 1; return Array.from({ length: n }, (_, i) => ({ t: 1000 * (i + 0.6 + rng() * 0.8) / (n + 1), o: 1000 * tame * (0.07 + 0.2 * rng()) * (rng() < 0.7 ? up : -up), c: rng() < 0.3 })); });
        edges = shpWrite({ type, edges: '' }, list);
        if ([80, 100].every(tall => !shpShape(shpPlain(type, tall, edges)).cross)) return edges;
      }
      return '';
    }
    const shpSeed = text => { let seed = 7; for (let i = 0; i < text.length; i++) seed = (seed * 31 + text.charCodeAt(i)) >>> 0; return seed; };
    // the outline each kind starts with, and an eye where the tile is widest
    function shpStart(type) {
      if (SHP.starts[type]) return SHP.starts[type];
      const edges = shpLuck(type, SHP_SEEDS[type] || shpSeed(type)), tile = shpShape(shpPlain(type, 90, edges)).tile; let best = 0, at = [0, 0];
      for (let x = -80; x <= 80; x += 4) for (let y = -80; y <= 80; y += 4) if (shpIn(tile, [x, y])) { const d = shpGap(tile, [x, y]) - y * 0.12; if (d > best) { best = d; at = [x, y]; } }
      return (SHP.starts[type] = { edges, eye: `e ${at[0] * 10},${at[1] * 10},60` });
    }
    // another outline: the same drawing always leads to the same next one
    function shpChance() { const P = gxParams(SHP.id); shpRemember(); SHP.sel = null; return { edges: shpLuck(P.type, shpSeed(P.type + shpText(P))), soft: 'own', bend: 100 }; }
    const shpButton = (label, title, run) => ({ label, title, get set() { return run(); } });

    /* ======================== The generator ======================== */
    const shpFig = (label, type, tall, slant, lean, edges, inside) => ({ label, set: { type, tall, slant, lean, edges, inside, soft: 'own', bend: 100 } });
    const SHP_FIGURES = [
      shpFig('Fish', 'GGn', 80, 0, 0, '150,90 400,190 680,130 880,-70/120,70 320,-130 600,-190 850,-90', 'e -300,-30,42;l -160,-150 -110,0 -160,150;l 60,-60 130,0 60,60;l 330,-40 460,-20;l 330,40 460,20'),
      shpFig('Cat', 'TTTT', 100, 0, 0, '60,60 150,300c 300,120 500,90 700,120 850,300c 940,60/250,60 500,90 750,40', 'e -170,20,75;e 170,20,75;l -40,150 0,185 40,150;l 0,185 0,225;l -100,240 -50,265 0,225 50,265 100,240;l -200,180 -420,140;l -200,215 -420,235;l 200,180 420,140;l 200,215 420,235'),
      shpFig('Bird', 'TTTT', 100, 0, 0, '60,200c 300,-60 520,-20 740,210 930,140/80,60 170,280c 270,60 500,130 780,30', 'e 280,-560,45;l 230,-150 -60,-120 -330,60 -60,150 200,50'),
      shpFig('Leaves', 'CR6', 100, 0, 0, '500,120/250,150 600,170 850,90', 'l -40,-560 -20,0 60,300'),
      shpFig('Jigsaw', 'TTTT', 100, 0, 0, '390,0c 430,70 370,160 500,230 630,160 570,70 610,0c/390,0c 430,70 370,160 500,230 630,160 570,70 610,0c', '')
    ];
    // which outline by chance a kind starts with (the others: from its name)
    const SHP_SEEDS = {};
    defGen({
      id: SHP.id, group: 'Pattern generators', lib: 'Tilings and symmetry', name: 'Draw Your Own Escher Tile', subtitle: 'Drag the sides of a tile: their partners follow, and the tiles always fit',
      blurb: 'Drag a side of the tile in the middle to bend it, or drag one of its points. What you add on one side is taken away on its partner, so the tiles always fit. Then draw eyes and lines inside.',
      params: [
        gS('type', 'Kind of tile', SHP_FIGURES[0].set.type, Object.keys(SHP_TYPES).map(k => [k, SHP_TYPES[k].name]), { tip: 'The plain shape you start from, and how each side is copied to its partner.' }),
        gP('Ready figures', SHP_FIGURES, { tip: 'Puts a finished tile on the page, to use as it is or to change.' }),
        gS('tool', 'Your pointer', 'edge', [['edge', 'Bends the sides and moves points'], ['line', 'Draws lines inside'], ['eye', 'Places eyes'], ['dot', 'Places dots'], ['rub', 'Rubs out lines, eyes and dots']], { tip: 'What happens when you press on the drawing: bend the outline, or draw inside the tile.' }),
        gP('Change', [
          shpButton('Undo', 'Takes back the last change (Ctrl+Z)', shpUndo), shpButton('Redo', 'Brings back what you undid (Ctrl+Y)', shpRedo),
          shpButton('Remove the point', 'Removes the chosen point, eye or dot (Delete)', shpRemove), shpButton('Sharp or smooth', 'Makes the chosen point sharp, or smooth again', shpTurnPoint),
          shpButton('Straight sides', 'Removes every point, so that you start from the plain shape', () => shpClear('edges')), shpButton('Clear the inside', 'Removes all lines, eyes and dots inside the tile', () => shpClear('inside')),
          shpButton('Surprise me', 'Bends the sides in a new way', shpChance)
        ], { tip: 'Buttons for the outline and the inside. Press on a point in the drawing first to choose it.' }),
        gR('size', 'Tile size (mm)', 28, 10, 60, 1, { tip: 'The side of a square with the same area as one tile. All kinds of tile have the same area at the same size.' }),
        gS('colour', 'Colours', 'near', [['near', 'Tiles side by side differ'], ['way', 'One colour for each way a tile lies'], ['one', 'One colour'], ['none', 'No colours']], { tip: 'How the tiles are coloured. In the first way, tiles with a common side never have the same colour.' }),
        gB('points', 'Show the points to drag', true, { tip: 'Shows the points and the partner sides on the screen. They are never in your files.' }),
        gS('soft', 'Lines between the points', 'own', [['own', 'As each point is set'], ['smooth', 'All smooth'], ['sharp', 'All straight']], { adv: true, tip: 'Draws the sides as smooth curves or as straight pieces, whatever each point is set to.' }),
        gR('bend', 'Bend (%)', 100, 0, 150, 1, { adv: true, tip: 'Makes all bends flatter or deeper at once. At 0 you see the plain shape.' }),
        gR('tall', 'Height of the plain shape (%)', SHP_FIGURES[0].set.tall, 50, 200, 1, { adv: true, on: P => SHP_TYPES[P.type].use.includes('a'), tip: 'Makes the plain shape taller or flatter. Its area stays the same.' }),
        gR('slant', 'Slant of the plain shape (%)', 0, -40, 40, 1, { adv: true, on: P => SHP_TYPES[P.type].use.includes('b'), tip: 'Leans the plain shape to one side.' }),
        gR('lean', 'Lopsided plain shape (%)', 0, -40, 40, 1, { adv: true, on: P => SHP_TYPES[P.type].use.includes('c'), tip: 'Makes one half of the plain shape larger and the other smaller.' }),
        gR('eyeS', 'Size of new eyes and dots (%)', 100, 30, 300, 5, { adv: true, on: P => P.tool === 'eye' || P.tool === 'dot', tip: 'How large the next eye or dot is. Those you have placed keep their size.' }),
        gS('eyeK', 'Kind of eyes', 'round', [['round', 'Round, with a pupil'], ['ring', 'Two rings'], ['shut', 'Closed eyes']], { adv: true, tip: 'How the eyes are drawn.' }),
        gR('lineW', 'Lines inside (×)', 0.8, 0.3, 3, 0.1, { adv: true, tip: 'How thick the lines inside the tile are, compared with the outline.' }),
        gR('tint', 'Strength of the colours (%)', 80, 10, 100, 1, { adv: true, on: P => P.colour !== 'none', tip: 'How strong the colours are. Pale colours leave room for drawing.' }),
        gB('outline', 'Outline of the tiles', true, { adv: true, tip: 'Draws the line round every tile.' }),
        gS('cut', 'Edge of the drawing', 'square', [['square', 'A square'], ['circle', 'A circle'], ['whole', 'Whole tiles only'], ['single', 'One tile only']], { adv: true, tip: 'Where the pattern stops. Whole tiles are good for cutting out.' }),
        gB('frame', 'Frame', true, { adv: true, on: P => P.cut === 'square' || P.cut === 'circle', tip: 'Keeps the faint line round the finished drawing.' }),
        gD('edges', SHP_FIGURES[0].set.edges),
        gD('inside', SHP_FIGURES[0].set.inside)
      ],
      steps: [
        ['Plain shape', 'Start from a shape that covers the page without gaps.'],
        ['Partners', 'Every side has a partner. Sides with the same colour belong together, and the words say how one is brought to the other.'],
        ['Bend', 'Bend one side. Its partner gets the same bend, so what is added here is taken away there.'],
        ['Copy', 'Copy the tile over the page, by the same slides, turns and flips.'],
        ['Ink', 'Colour the tiles so that neighbours differ, and draw the inside.']
      ],
      summary: P => TX(SHP_TYPES[P.type].name),
      repeat(P) {
        if (P.cut === 'single') return null;
        const F = shpPlane(P), near = P.colour === 'near', M = near ? F.G.M : 1, N = near ? F.G.N : 1;
        return { T1: [F.T1[0] * M, F.T1[1] * M], T2: [F.T2[0] * N, F.T2[1] * N], field: need => ({ R: need, set: { cut: 'square' } }) };
      },
      draw: shpDraw,
      pointer: {
        get cursor() { return shpCursor; },
        down: (p, P, ev) => shpDown(p, P, ev), move: (p, P, ev) => shpMoveTo(p, P, ev), up: () => shpUp(),
        hover: () => {},
        overlay: (h, P, view) => shpOverlay(h, P, view)
      }
    });
    // steps 2 and 3 show the one tile large
    const shpZoom = (P, st, R) => (st === 1 || st === 2 ? 0.7 * R / shpShape(st === 1 ? Object.assign({}, P, { bend: 0 }) : P).far : 1);
    const SHP_COLS = ['#1f4e8c', '#9c2f1e', '#2f6b3a', '#7a4fa0', '#b5651d'];
    const shpFill = (h, i) => (i % 4 < 3 ? h.fill(i % 4) : h.pal ? '#efe6cf' : h.fill(3));

    function shpDraw(h, P, st) {
      const R = h.R, S = shpShape(P), c = h.c, ink = P.colour, cut = st >= 4 ? P.cut : 'square';
      if (st === 1 || st === 2) return shpDrawOne(h, P, st, S);
      const drawn = st >= 4 ? shpDrawn(P) : null, shape = st ? S.tile : S.v, reach = (cut === 'circle' ? R : R * Math.SQRT2) + S.far;
      let tiles = cut === 'single' ? [{ m: SHP_ONE, way: 0, c: 0 }] : shpTiles(S.F, reach).map(t => Object.assign(t, { pts: shape.map(p => shpAt(t.m, p)) }));
      if (cut === 'single') { const k = 0.92 * R / S.far; tiles[0].m = [k, 0, 0, k, 0, 0]; tiles[0].pts = shape.map(p => [p[0] * k, p[1] * k]); tiles[0].k = k; }
      else if (cut === 'whole') tiles = tiles.filter(t => t.pts.every(p => Math.abs(p[0]) <= R && Math.abs(p[1]) <= R));
      else tiles = tiles.filter(t => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; t.pts.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); return x0 < R && x1 > -R && y0 < R && y1 > -R; });
      c.save();
      if (cut === 'square') h.clipRect(R, R); else if (cut === 'circle') h.clipCircle(R);
      if (st === 0) { h.guide(0.6); tiles.forEach(t => h.poly(t.pts, true)); h.ink(1.4).poly(S.v, true); }
      else if (st === 3) { h.thin(0.85); tiles.forEach(t => h.poly(t.pts, true)); }
      else {
        if (ink !== 'none') tiles.forEach(t => h.fillPoly(t.pts, shpFill(h, ink === 'near' ? t.c : ink === 'way' ? t.way : 0), P.tint / 100));
        if (P.outline || ink === 'none') { h.ink(1.2); tiles.forEach(t => h.poly(t.pts, true)); }
        tiles.forEach(t => {
          const k = t.k || 1, to = p => shpAt(t.m, p);
          if (drawn.lines.length) { h.ink(1.2 * P.lineW); drawn.lines.forEach(l => h.poly(l.map(to))); }
          drawn.rounds.forEach(o => { const p = to(o.p), r = o.r * k; if (o.kind === 'd') { h.fillCircle(p[0], p[1], r * 0.7, state.inkColor); return; } shpEye(h, P, o, p, r, to); });
        });
      }
      c.restore();
      if (cut === 'square' && (st < 4 || P.frame)) h.square(R); else if (cut === 'circle' && P.frame) h.frame(R);
      return S.cross ? TX('The outline runs through itself: move the point beside the red ring.') : TX('Every tile has the area of the plain shape: {1} mm².', Math.round(P.size * P.size));
    }
    function shpEye(h, P, o, p, r, to) {
      if (P.eyeK === 'shut') { const arc = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; arc.push(to([o.p[0] + o.r * Math.cos(a), o.p[1] + o.r * 0.7 * Math.sin(a)])); } h.ink(1.2 * Math.max(0.8, P.lineW)).poly(arc); return; }
      h.fillCircle(p[0], p[1], r, '#ffffff'); h.ink(0.8).circle(p[0], p[1], r);
      if (P.eyeK === 'ring') h.circle(p[0], p[1], r * 0.5); else h.fillCircle(p[0], p[1], r * 0.5, state.inkColor);
    }
    // the one tile, large: the partners of its sides, then the bends
    function shpDrawOne(h, P, st, S) {
      const k = shpZoom(P, st, h.R), big = l => l.map(p => [p[0] * k, p[1] * k]), v = big(S.v), n = v.length, mid = [0, 0];
      h.square(h.R); h.c.save(); h.clipRect(h.R, h.R);
      if (st === 2) { h.guide(0.35, [2, 3]).poly(v, true); h.thin(0.3); shpTiles(S.F, 2 * S.far).slice(1).forEach(t => h.poly(big(S.tile.map(p => shpAt(t.m, p))), true)); h.fillPoly(big(S.tile), '#e9d9ae', 0.5); }
      const words = { T: 'slide', G: 'flip and slide', C: 'half turn' };
      SHP_TYPES[P.type].ops.forEach((o, i) => {
        const line = j => (st === 1 ? [v[j], v[(j + 1) % n]] : big(S.sides[j])), half = j => [(v[j][0] + v[(j + 1) % n][0]) / 2, (v[j][1] + v[(j + 1) % n][1]) / 2], col = SHP_COLS[i];
        h.colour(col, 2.2).poly(line(o.i)); if (o.j !== o.i) h.poly(line(o.j));
        const A = half(o.i), B = half(o.j);
        if (st === 1) {
          let at = A, word = words[o.how];
          if (o.how === 'C') h.fillCircle(A[0], A[1], 1.1, col);
          else if (o.how === 'R') {
            const x = v[o.j === o.i + 1 ? o.j : o.i], a0 = Math.atan2(A[1] - x[1], A[0] - x[0]), full = Math.atan2(B[1] - x[1], B[0] - x[0]) - a0, turn = full - TAU * Math.round(full / TAU), r = 0.42 * Math.hypot(A[0] - x[0], A[1] - x[1]), deg = Math.round(Math.abs(turn) / DEG);
            const arc = []; for (let j = 0; j <= 16; j++) arc.push([x[0] + r * Math.cos(a0 + turn * j / 16), x[1] + r * Math.sin(a0 + turn * j / 16)]);
            h.fillCircle(x[0], x[1], 1.1, col); h.colour(col, 1.1).poly(arc); shpArrow(h, arc[13], arc[16]); word = deg > 100 ? 'third turn' : deg > 75 ? 'quarter turn' : 'sixth turn'; at = [x[0] + (mid[0] - x[0]) * 0.55, x[1] + (mid[1] - x[1]) * 0.55];
          } else { const p = [A[0] + (B[0] - A[0]) * 0.08, A[1] + (B[1] - A[1]) * 0.08], q = [A[0] + (B[0] - A[0]) * 0.92, A[1] + (B[1] - A[1]) * 0.92]; h.colour(col, 1.1); if (o.how === 'G') h.c.setLineDash([5, 4]); h.line(p[0], p[1], q[0], q[1]); h.c.setLineDash([]); shpArrow(h, p, q); const long = Math.hypot(q[0] - p[0], q[1] - p[1]) > 27.5, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = shpLen(m) || 1; at = long ? [p[0] + (q[0] - p[0]) * 0.27, p[1] + (q[1] - p[1]) * 0.27] : [m[0] * (1 - 4.5 / d), m[1] * (1 - 4.5 / d)]; }
          if (o.how === 'C') { const d = shpLen(A) || 1; at = [A[0] * (1 + 5 / d), A[1] * (1 + 4 / d)]; }
          shpLabel(h, word, at, col);
        }
      });
      h.c.restore();
      return S.cross && st === 2 ? TX('The outline runs through itself: move the point beside the red ring.') : TX(SHP_TYPES[P.type].name);
    }
    function shpLabel(h, word, at, col) { h.c.save(); h.c.globalAlpha = 0.85; h.c.fillStyle = '#fdfaf2'; const wide = TX(word).length * 0.75 + 1; h.c.fillRect((at[0] - wide) * h.s, (at[1] - 1.9) * h.s, 2 * wide * h.s, 3.8 * h.s); h.c.restore(); h.text(word, at[0], at[1], 3.4, col); }
    function shpArrow(h, p, q) { const a = Math.atan2(q[1] - p[1], q[0] - p[0]); h.fillPoly([q, [q[0] - 2.6 * Math.cos(a - 0.4), q[1] - 2.6 * Math.sin(a - 0.4)], [q[0] - 2.6 * Math.cos(a + 0.4), q[1] - 2.6 * Math.sin(a + 0.4)]], h.c.strokeStyle); }

    /* ======================== The pointer ======================== */
    // Every place on the outline of the middle tile that can be dragged: a point and its copy on the partner side, and the corners.
    // back: from the place on screen to the side the point is kept on
    function shpSpots(P) {
      const S = shpShape(P), v = S.v, n = v.length, out = [], list = shpEdges(P), bend = P.bend / 100;
      SHP_TYPES[P.type].ops.forEach((o, k) => {
        const A = v[o.i], B = v[(o.i + 1) % n], half = o.how === 'C', f = half ? 0.5 : 1;
        list[k].forEach((p, i) => { const q = shpFrom(A, B, [p.t / 1000 * f, p.o / 1000 * bend * f]); out.push({ kind: 'pt', k, n: i, p: q, sharp: shpSharp(P, p) }); out.push({ kind: 'pt', k, n: i, p: shpAt(S.F.moves[k], q), twin: true, sharp: shpSharp(P, p) }); });
      });
      if (SHP_TYPES[P.type].use) v.forEach((p, i) => out.push({ kind: 'corner', n: i, p }));
      const u = P.size / 1000; shpInside(P).forEach((o, i) => { if (o.kind !== 'l') out.push({ kind: 'in', n: i, p: [o.p[0] * u, o.p[1] * u] }); });
      return out;
    }
    // where p (in mm) lies along pair k: [t, o] in thousandths, seen from the first side
    function shpAlong(P, k, p, twin) {
      const S = shpShape(P), o = SHP_TYPES[P.type].ops[k], A = S.v[o.i], B = S.v[(o.i + 1) % S.v.length], q = shpTo(A, B, twin ? shpAt(shpBack(S.F.moves[k]), p) : p), f = o.how === 'C' ? 2 : 1, bend = Math.max(0.05, P.bend / 100);
      return [q[0] * 1000 * f, q[1] * 1000 * f / bend];
    }
    // the pair and the side nearest to p, with the place in its list where a new point belongs
    function shpSide(P, p) {
      const S = shpShape(P), n = S.v.length; let best = null;
      SHP_TYPES[P.type].ops.forEach((o, k) => [o.i, o.j].forEach((side, twice) => {
        if (twice && o.i === o.j) return;
        const l = S.sides[side]; for (let i = 1; i < l.length; i++) { const d = shpNear(l[i - 1], l[i], p); if (!best || d < best.d) best = { k, d, side, piece: i - 1, count: l.length - 1, twin: !!twice, flip: o.how !== 'G' }; }
      }));
      const o = SHP_TYPES[P.type].ops[best.k], pts = shpEdges(P)[best.k];
      let along = best.piece / best.count;
      if (best.twin && best.flip) along = 1 - (best.piece + 1) / best.count;
      if (o.how === 'C') { best.twin = along >= 0.5; along = best.twin ? 1 - (best.piece + 1) / best.count : along; }
      // the points in front of it: those whose piece of the line comes first
      const A = S.v[o.i], B = S.v[(o.i + 1) % n], line = S.sides[o.i], f = o.how === 'C' ? 0.5 : 1; let at = 0;
      pts.forEach((q, i) => { const w = shpFrom(A, B, [q.t / 1000 * f, q.o / 1000 * P.bend / 100 * f]); let near = 0, d = Infinity; line.forEach((z, j) => { if (o.how === 'C' && j > line.length / 2) return; const e = Math.hypot(z[0] - w[0], z[1] - w[1]); if (e < d - 1e-9) { d = e; near = j; } }); if (near / (line.length - 1) <= along + 1e-9) at = i + 1; });
      best.at = at;
      return best;
    }
    const shpHand = ev => (ev && ev.pointerType === 'touch' ? 20 : 11);
    // p on the page, as a place in the first tile: the tile it lies in, taken back. null outside every tile
    function shpHome(P, p) {
      const S = shpShape(P); if (shpIn(S.tile, p)) return p;
      if (state.generators.stepIndex < 3 || P.cut === 'single') return null;
      for (const t of shpTiles(S.F, shpLen(p) + S.far)) { const q = shpAt(shpBack(t.m), p); if (shpLen(q) <= S.far && shpIn(S.tile, q)) return q; }
      return null;
    }
    const shpK = P => (P.cut === 'single' && state.generators.stepIndex >= 4 ? 0.92 * (state.baseRadiusMM || 45) / shpShape(P).far : shpZoom(P, state.generators.stepIndex, state.baseRadiusMM || 45));
    const shpPx = () => { const v = drawingView(); return v ? v.scale : 3; };
    function shpPick(P, p, reach) {
      let best = null, d = reach;
      const kinds = P.tool === 'edge' ? ['pt', 'in', 'corner'] : [];
      shpSpots(P).forEach(s => { if (!kinds.includes(s.kind)) return; const e = Math.hypot(s.p[0] - p[0], s.p[1] - p[1]) + (s.kind === 'corner' ? reach * 0.25 : 0); if (e < d) { d = e; best = s; } });
      return best;
    }
    function shpDown(raw, P, ev) {
      const st = state.generators.stepIndex; if (st === 0 || st === 1) return false;
      const k = shpK(P), p = [raw[0] / k, raw[1] / k], reach = shpHand(ev) / shpPx() / k, set = (P2, vals) => { gxSet(SHP.id, vals); };
      if (canvas && canvas.focus) { try { canvas.focus({ preventScroll: true }); } catch (e) { /* older browser */ } }
      if (P.tool === 'edge') {
        const s = shpPick(P, p, reach);
        if (s) { shpRemember(); SHP.sel = s; SHP.drag = Object.assign({ off: [s.p[0] - p[0], s.p[1] - p[1]], k0: k }, s); return true; }
        const e = shpSide(P, p);
        if (e.d < reach) {
          const list = shpEdges(P); if (list[e.k].length >= 40) return false;
          const q = shpAlong(P, e.k, p, e.twin); shpRemember();
          list[e.k].splice(e.at, 0, { t: q[0], o: q[1], c: P.soft === 'sharp' });
          SHP.sel = { kind: 'pt', k: e.k, n: e.at, twin: e.twin }; SHP.drag = Object.assign({ off: [0, 0], k0: k }, SHP.sel);
          set(P, { inside: shpInText(P), edges: shpWrite(P, list) }); return true;
        }
        if (SHP.sel) { SHP.sel = null; requestRedraw(); }
        return false;
      }
      const home = shpHome(P, p); if (!home) return false;
      const u = 1000 / P.size, list = shpInside(P), at = [home[0] * u, home[1] * u];
      if (P.tool === 'line') { SHP.stroke = { m: null, pts: [at], from: p, home }; return true; }
      if (P.tool === 'rub') { shpRub(P, at, reach * u, true); SHP.drag = { kind: 'rub' }; return true; }
      shpRemember(); list.push({ kind: P.tool === 'eye' ? 'e' : 'd', p: at, r: 60 * P.eyeS / 100 }); SHP.sel = { kind: 'in', n: list.length - 1 }; set(P, { inside: shpInsideWrite(list) });
      SHP.drag = { kind: 'in', n: list.length - 1, off: [home[0] - p[0], home[1] - p[1]], k0: k };
      return true;
    }
    function shpRub(P, at, reach, first) {
      const list = shpInside(P), keep = list.filter(o => (o.kind === 'l' ? !o.pts.some((q, i) => i && shpNear(o.pts[i - 1], q, at) < reach) : Math.hypot(o.p[0] - at[0], o.p[1] - at[1]) > Math.max(o.r, reach)));
      if (keep.length === list.length) return; if (first || !SHP.rubbed) shpRemember(); SHP.rubbed = true; SHP.sel = null; gxSet(SHP.id, { inside: shpInsideWrite(keep) });
    }
    // while a point is dragged the panel stays as it is; it follows when you let go
    const shpQuick = vals => { state.generators.ext[SHP.id] = Object.assign({}, state.generators.ext[SHP.id], vals); updateHUD(); requestRedraw(); };
    function shpMoveTo(raw, P, ev) {
      const D = SHP.drag, k = D && D.k0 ? D.k0 : shpK(P), p = [raw[0] / k, raw[1] / k];
      if (SHP.stroke) {
        const L = SHP.stroke, u = 1000 / P.size, home = shpHome(P, p);
        // the line stays in the tile where it began: the movement of that tile is found once
        if (!L.m) { L.m = SHP_ONE; if (!shpIn(shpShape(P).tile, L.from)) { const S = shpShape(P), t = shpTiles(S.F, shpLen(L.from) + S.far).find(o => { const q = shpAt(shpBack(o.m), L.from); return Math.hypot(q[0] - L.home[0], q[1] - L.home[1]) < 1e-6; }); if (t) L.m = shpBack(t.m); } }
        const q = shpAt(L.m, p), last = L.pts[L.pts.length - 1], at = [q[0] * u, q[1] * u];
        if (home && shpIn(shpShape(P).tile, q) && Math.hypot(at[0] - last[0], at[1] - last[1]) > 12 && L.pts.length < 1500) L.pts.push(at);
        requestRedraw(); return;
      }
      if (!D) return;
      if (D.kind === 'rub') { const home = shpHome(P, p), u = 1000 / P.size; if (home) shpRub(P, [home[0] * u, home[1] * u], shpHand(ev) / shpPx() / k * u); return; }
      shpPut(P, D, [p[0] + D.off[0], p[1] + D.off[1]]);
    }
    // Puts a point, corner, eye or dot at p (mm in the first tile)
    function shpPut(P, s, p) {
      if (s.kind === 'pt') { const list = shpEdges(P), q = shpAlong(P, s.k, p, s.twin), one = list[s.k][s.n]; if (!one) return; one.t = Math.max(-600, Math.min(1600, q[0])); one.o = Math.max(-1000, Math.min(1000, q[1])); shpQuick({ inside: shpInText(P), edges: shpWrite(P, list) }); }
      else if (s.kind === 'in') { const list = shpInside(P), one = list[s.n], u = 1000 / P.size; if (!one || !shpIn(shpShape(P).tile, p)) return; one.p = [p[0] * u, p[1] * u]; shpQuick({ inside: shpInsideWrite(list) }); }
      else if (s.kind === 'corner') shpQuick(shpCorner(P, s.n, p));
    }
    // The height, slant and lean with which corner n comes nearest to p
    function shpCorner(P, n, p) {
      const use = SHP_TYPES[P.type].use, keys = [['a', 'tall', 50, 200], ['b', 'slant', -40, 40], ['c', 'lean', -40, 40]].filter(x => use.includes(x[0])), now = {}; keys.forEach(x => { now[x[1]] = P[x[1]]; });
      const miss = vals => { const q = shpBase(Object.assign({}, P, vals))[n]; return Math.hypot(q[0] - p[0], q[1] - p[1]) / P.size + keys.reduce((s, x) => s + Math.abs(vals[x[1]] - P[x[1]]) * 1e-5, 0); };
      let best = miss(now);
      for (let step = 16; step >= 1; step /= 2) for (let go = 0; go < 14; go++) { let moved = false; keys.forEach(x => [-step, step].forEach(d => { const v = Math.max(x[2], Math.min(x[3], now[x[1]] + d)), e = miss(Object.assign({}, now, { [x[1]]: v })); if (e < best - 1e-9) { best = e; now[x[1]] = v; moved = true; } })); if (!moved) break; }
      return now;
    }
    function shpUp() {
      if (SHP.stroke) {
        const L = SHP.stroke, P = gxParams(SHP.id); SHP.stroke = null;
        const pts = shpThin(L.pts, 7);
        if (pts.length > 1) { const list = shpInside(P); shpRemember(); list.push({ kind: 'l', pts }); const text = shpInsideWrite(list); if (text.length > 6000) showToast(TX('There is no room for more lines inside this tile.')); else gxSet(SHP.id, { inside: text }); }
      }
      SHP.drag = null; SHP.rubbed = false;
      gxBuildPanel(); requestRedraw();
    }
    // fewer points on nearly the same line (Douglas and Peucker)
    function shpThin(pts, tol) {
      if (pts.length < 3) return pts.length === 2 && Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]) > 5 ? pts : pts.slice(0, 1);
      let far = 0, at = 0; const a = pts[0], b = pts[pts.length - 1];
      pts.forEach((p, i) => { const d = shpNear(a, b, p); if (d > far) { far = d; at = i; } });
      return far <= tol ? [a, b] : shpThin(pts.slice(0, at + 1), tol).slice(0, -1).concat(shpThin(pts.slice(at), tol));
    }
    function shpCursor(raw, view) {
      const P = gxParams(SHP.id), st = state.generators.stepIndex; if (st === 0 || st === 1) return '';
      const k = shpK(P), p = [raw[0] / k, raw[1] / k], reach = 11 / view.scale / k;
      if (P.tool !== 'edge') return shpHome(P, p) ? (P.tool === 'rub' ? 'cell' : 'crosshair') : '';
      if (shpPick(P, p, reach)) return 'grab';
      return shpSide(P, p).d < reach ? 'copy' : 'default';
    }
    function shpOverlay(h, P, view) {
      const st = state.generators.stepIndex; if (st === 0 || st === 1) return;
      const k = shpK(P), px = 1 / view.scale, c = h.c, S = shpShape(P), big = p => [p[0] * k, p[1] * k];
      if (S.cross) { const p = big(S.cross); h.colour('#d11f1f', 2.4).circle(p[0], p[1], 9 * px); }
      // the steps before the last do not ink the inside: while you work it is shown on the screen all the same
      if (st < 4 && P.points) { const D = shpDrawn(P); h.ink(1.2 * P.lineW); D.lines.forEach(l => h.poly(l.map(big))); D.rounds.forEach(o => { const p = big(o.p); if (o.kind === 'd') h.fillCircle(p[0], p[1], o.r * k * 0.7, state.inkColor); else shpEye(h, P, o, p, o.r * k, big); }); }
      if (SHP.stroke && SHP.stroke.pts.length > 1) { const L = SHP.stroke, u = P.size / 1000, m = L.m ? shpBack(L.m) : SHP_ONE; h.ink(1.6).poly(L.pts.map(p => big(shpAt(m, [p[0] * u, p[1] * u])))); }
      if (!P.points) return;
      h.colour('#ffffff', 4, 0.75).poly(S.tile.map(big), true);
      SHP_TYPES[P.type].ops.forEach((o, i) => { h.colour(SHP_COLS[i], 2.2, 0.95).poly(S.sides[o.i].map(big)); if (o.j !== o.i) h.poly(S.sides[o.j].map(big)); });
      if (P.tool !== 'edge') return;
      const sel = SHP.sel;
      shpSpots(P).forEach(s => {
        const p = big(s.p), mine = sel && sel.kind === s.kind && sel.n === s.n && (s.kind !== 'pt' || sel.k === s.k), col = s.kind === 'pt' ? SHP_COLS[s.k] : '#241f1c', r = (s.kind === 'corner' ? 4 : 5.5) * px * (mine ? 1.35 : 1);
        if (mine) h.fillCircle(p[0], p[1], r + 3 * px, '#f0b429', 0.9);
        const q = s.kind === 'corner' || s.sharp ? [[-r, 0], [0, -r], [r, 0], [0, r]].map(d => [p[0] + d[0] * 1.2, p[1] + d[1] * 1.2]) : null, body = s.twin || s.kind === 'corner' ? '#ffffff' : col, line = s.twin || s.kind === 'corner' ? col : '#ffffff';
        if (q) { h.fillPoly(q, body); h.colour(line, 1.5).poly(q, true); } else { h.fillCircle(p[0], p[1], r, body); h.colour(line, 1.5).circle(p[0], p[1], r); }
      });
      c.setLineDash([]);
    }
