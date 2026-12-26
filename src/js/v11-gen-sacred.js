    /**
     * ============================================================================
     * V11: FLOWER OF LIFE BUILDER and MANDALA BUILDER
     *
     * The flower: circles of one size on a grid of equal triangles, with sides as long as the radius. All their crossings are
     * points of the same grid, so everything is kept in whole numbers [a, b]. Two kinds of pieces fill the drawing:
     *   a petal between two neighbouring points, and an area between three petals.
     * A piece has a key of three signs: its kind (0 1 2 petals in three directions, 3 4 areas, 5 the ground, 6 a border band), a and b.
     * sacFlower (below) holds what the tests need. The colours are kept as 'colour key key key-colour key key'.
     *
     * The mandala: rings from the centre outwards, kept in one string, see sacRingsRead. sacMandala holds its parts.
     * Names that start with sac are for these two generators only.
     * ============================================================================
     */
    // The colours of both builders: sign, name, colour
    const SAC_COLS = [['1', 'Gold', '#e3b341'], ['2', 'Orange', '#dd7d3b'], ['3', 'Brick red', '#b8352f'], ['4', 'Rose', '#e3a7ad'], ['5', 'Violet', '#7d5ba6'], ['6', 'Blue', '#2f5d9b'], ['7', 'Light blue', '#9cc3dc'], ['8', 'Turquoise', '#3f9a9f'], ['9', 'Green', '#4b8650'], ['a', 'Light green', '#b9d08b'], ['b', 'Brown', '#8a5a35'], ['c', 'Cream', '#f5e7c1'], ['d', 'White', '#ffffff'], ['e', 'Black', '#2b2622']];
    const sacCol = sign => (SAC_COLS.find(c => c[0] === sign) || [])[2] || null;
    const sacColOpts = first => (first ? [first] : []).concat(SAC_COLS.map(c => [c[0], c[1]]));
    const SAC_UNDO = { flower: [], mandala: [] };
    const sacRemember = (which, old) => { const list = SAC_UNDO[which]; if (list[list.length - 1] !== old) list.push(old); if (list.length > 60) list.shift(); };
    // A row of buttons: [[label, explanation, what it does, usable now]]
    function sacButtons(host, list) {
      const row = document.createElement('div'); row.className = 'flex flex-wrap gap-1';
      list.forEach(([label, title, run, off]) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn py-1 px-2 rounded text-[11px] font-mono-tech'; b.textContent = label; b.title = title; b.disabled = !!off; if (off) b.style.opacity = '0.45';
        b.addEventListener('click', run); row.appendChild(b);
      });
      host.appendChild(row);
      return row;
    }
    const sacHead = (host, text) => { const p = document.createElement('p'); p.className = 'font-display text-[11px] tracking-wider uppercase text-amber-300'; p.textContent = text; host.appendChild(p); return p; };
    const sacSay = (host, text) => { const p = document.createElement('p'); p.className = 'text-[11px] text-amber-100/70 leading-snug'; p.textContent = text; host.appendChild(p); return p; };

    /* ======================== FLOWER OF LIFE ======================== */
    const sacFlower = (() => {
      const S3 = Math.sqrt(3), D = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
      const mod6 = k => ((k % 6) + 6) % 6;
      const add = (p, k, times) => { const d = D[mod6(k)], m = times == null ? 1 : times; return [p[0] + d[0] * m, p[1] + d[1] * m]; };
      const ring = p => Math.max(Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[0] + p[1]));
      // the first direction points straight up, the others follow clockwise
      const at = p => [p[1] * S3 / 2, -(p[0] + p[1] / 2)];
      const far = p => Math.hypot(...at(p));
      const same = (p, q) => p[0] === q[0] && p[1] === q[1];
      const pk = p => p[0] + ',' + p[1];
      const ball = n => { const out = []; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (Math.abs(a + b) <= n) out.push([a, b]); return out; };
      const turn = p => [-p[1], p[0] + p[1]], flip = p => [p[1], p[0]];

      /* ---- pieces ---- */
      const code = (kind, p) => kind + (p[0] + 17).toString(36) + (p[1] + 17).toString(36);
      const read = key => ({ kind: +key[0], p: [parseInt(key[1], 36) - 17, parseInt(key[2], 36) - 17] });
      // the corners of a piece
      const corners = key => { const { kind, p } = read(key); return kind < 3 ? [p, add(p, kind)] : kind === 3 ? [p, add(p, 0), add(p, 1)] : kind === 4 ? [p, add(p, 1), add(p, 2)] : []; };
      // the piece with these corners
      function pieceOf(pts) {
        if (pts.length === 2) { for (let d = 0; d < 3; d++) { if (same(add(pts[0], d), pts[1])) return code(d, pts[0]); if (same(add(pts[1], d), pts[0])) return code(d, pts[1]); } return ''; }
        for (const p of pts) for (const k of [0, 1]) if ([add(p, k), add(p, k + 1)].every(q => pts.some(o => same(o, q)))) return code(3 + k, p);
        return '';
      }
      // an arc of 60 degrees: its centre and k, from the neighbour in direction k to the next one
      const petalArcs = key => { const { kind, p } = read(key); return [{ c: add(p, kind + 1), k: mod6(kind + 4) }, { c: add(p, kind - 1), k: mod6(kind + 1) }]; };
      const areaArcs = key => { const [A, B, C] = corners(key); return [[A, B, C], [B, C, A], [C, A, B]].map(([p, q, o]) => { const c = [p[0] + q[0] - o[0], p[1] + q[1] - o[1]]; let k = 0; while (k < 6 && !((same(add(c, k), p) && same(add(c, k + 1), q)) || (same(add(c, k), q) && same(add(c, k + 1), p)))) k++; return { c, k, from: p, to: q }; }); };
      const arcKey = o => pk(o.c) + '/' + o.k;

      // What is drawn, for a number of rings, the edge and what is shown. In units of the radius
      function net(n, edge, show) {
        return memo('sacNet' + [n, edge, show].join('_'), '1', () => {
          const H = n + 1, big = edge === 'border' ? n + 3 : H, pts = ball(big), inside = new Set(ball(n).map(pk)), arcs = new Map(), petals = [], areas = [];
          const put = o => arcs.set(arcKey(o), o);
          const reach = list => { const q = list.map(at), m = [q.reduce((sum, v) => sum + v[0], 0) / q.length, q.reduce((sum, v) => sum + v[1], 0) / q.length]; return Math.min(...q.map(v => Math.hypot(v[0], v[1])), Math.hypot(m[0], m[1]) - 0.15); };
          const known = list => list.every(p => ring(p) <= big) && (edge !== 'border' || reach(list) < H - 1e-6);
          const all = [];
          pts.forEach(p => { for (let d = 0; d < 3; d++) { const key = code(d, p); if (known(corners(key))) all.push(key); } });
          const own = key => petalArcs(key).every(o => inside.has(pk(o.c)));
          const radial = key => corners(key).some(p => inside.has(pk(p)));
          all.forEach(key => { if (edge === 'circles' && show !== 'all' && !own(key)) return; if (show === 'rosettes' && !radial(key)) return; if (edge !== 'circles' || show !== 'all') petalArcs(key).forEach(put); });
          if (edge === 'circles' && show === 'all') ball(n).forEach(c => { for (let k = 0; k < 6; k++) put({ c, k }); });
          const drawn = o => arcs.has(arcKey(o));
          all.forEach(key => { if (petalArcs(key).every(drawn)) petals.push(key); });
          pts.forEach(p => { for (const kind of [3, 4]) { const key = code(kind, p); if (show !== 'apart' && known(corners(key)) && areaArcs(key).every(drawn)) areas.push(key); } });
          // the points where the arcs of two circles or more meet
          const meet = new Map();
          arcs.forEach(o => [add(o.c, o.k), add(o.c, o.k + 1)].forEach(p => { if (edge === 'border' && far(p) > H + 1e-9) return; const id = pk(p); if (!meet.has(id)) meet.set(id, { p, c: new Set() }); meet.get(id).c.add(pk(o.c)); }));
          const cross = new Set([...meet.values()].filter(o => o.c.size > 1).map(o => pk(o.p)));
          // arcs that run on, joined: [centre, first k, how many]
          const runs = [], by = new Map();
          arcs.forEach(o => { const id = pk(o.c); if (!by.has(id)) by.set(id, { c: o.c, k: new Set() }); by.get(id).k.add(o.k); });
          by.forEach(o => { if (o.k.size === 6) { runs.push([o.c, 0, 6]); return; } for (let k = 0; k < 6; k++) if (o.k.has(k) && !o.k.has(mod6(k - 1))) { let m = 1; while (o.k.has(mod6(k + m))) m++; runs.push([o.c, k, m]); } });
          const whole = new Set([...by.values()].filter(o => o.k.size === 6 && inside.has(pk(o.c))).map(o => pk(o.c)));
          return { n, H, edge, show, arcs, petals, areas, cross, runs, whole, closed: new Set(petals.concat(areas)) };
        });
      }

      /* ---- hidden figures, all with corners on whole-number points. k is their size ---- */
      const line = (...pts) => pts.slice(1).map((p, i) => [pts[i], p]);
      const loop = pts => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
      const O = [0, 0], up = (k, m) => add(O, k, m), mid = (k, m) => add(add(O, k, m), k + 1, m);   // towards a corner, and between two corners
      const six = f => [0, 1, 2, 3, 4, 5].map(f);
      // the lines that join every point with every other, without the ones that lie in a longer one
      function joinAll(pts) {
        const segs = []; pts.forEach((p, i) => pts.slice(i + 1).forEach(q => segs.push([p, q])));
        const on = (p, s) => { const u = [s[1][0] - s[0][0], s[1][1] - s[0][1]], v = [p[0] - s[0][0], p[1] - s[0][1]], w = [p[0] - s[1][0], p[1] - s[1][1]]; return u[0] * v[1] === u[1] * v[0] && v[0] * w[0] <= 0 && v[1] * w[1] <= 0; };
        return segs.filter(s => !segs.some(o => o !== s && on(s[0], o) && on(s[1], o)));
      }
      const FIGS = {
        seed: { name: 'Seed: seven circles', max: 1, make: () => ({ circles: [O].concat(six(k => up(k, 1))) }) },
        egg: { name: 'Egg: seven circles that touch', max: 1, make: () => ({ circles: [O].concat(six(k => up(k, 2))) }) },
        fruit: { name: 'Fruit: thirteen circles that touch', max: 1, make: () => ({ circles: [O].concat(six(k => up(k, 2)), six(k => up(k, 4))) }) },
        metatron: { name: "Metatron's Cube: thirteen points joined", make: s => { const pts = [O].concat(six(k => up(k, s)), six(k => up(k, 2 * s))); return { pts, lines: joinAll(pts), areas: [six(k => up(k, 2 * s))] }; } },
        vesica: { name: 'Vesica: two circles', max: 1, make: () => ({ circles: [O, up(1, 1)], pts: [up(0, 1), up(2, 1)], lens: [O, up(1, 1)] }) },
        hexagon: { name: 'Hexagon', make: s => ({ lines: loop(six(k => up(k, s))), areas: [six(k => up(k, s))] }) },
        hexagons: { name: 'Hexagons, one inside another', make: s => { const out = { lines: [], areas: [] }; for (let m = s; m > 0; m--) { out.lines.push(...loop(six(k => up(k, m)))); out.areas.push(six(k => up(k, m))); } return out; } },
        star: { name: 'Star of two triangles, points between the corners', make: s => ({ lines: loop([0, 2, 4].map(k => mid(k, s))).concat(loop([1, 3, 5].map(k => mid(k, s)))), pts: six(k => up(k, s)), areas: [[].concat(...six(k => [up(k, s), mid(k, s)]))] }) },
        starup: { name: 'Star of two triangles, points at the corners', make: s => ({ lines: loop([0, 2, 4].map(k => up(k, 3 * s))).concat(loop([1, 3, 5].map(k => up(k, 3 * s)))), pts: six(k => mid(k, s)), areas: [[].concat(...six(k => [up(k, 3 * s), mid(k, s)]))] }) },
        triangle: { name: 'Triangle', make: s => ({ lines: loop([1, 3, 5].map(k => mid(k, s))), areas: [[1, 3, 5].map(k => mid(k, s))] }) },
        grid: { name: 'Triangle grid', make: s => { const lines = []; for (let m = -s; m <= s; m++) { let g = [[Math.max(-s, -s - m), m], [Math.min(s, s - m), m]]; for (let k = 0; k < 3; k++) { lines.push(g); g = g.map(turn); } } return { lines, areas: [six(k => up(k, s))] }; } },
        cube: { name: 'Plan of a cube, seen along its diagonal', make: s => ({ lines: loop(six(k => up(k, s))).concat([0, 2, 4].map(k => [O, up(k, s)])), back: [1, 3, 5].map(k => [O, up(k, s)]), areas: [0, 2, 4].map(k => [O, up(k, s), up(k + 1, s), up(k + 2, s)]) }) },
        tetra: { name: 'Plan of a tetrahedron, seen from a corner', make: s => ({ lines: loop([0, 2, 4].map(k => up(k, s))).concat([0, 2, 4].map(k => [O, up(k, s)])), areas: [0, 2, 4].map(k => [O, up(k, s), up(k + 2, s)]) }) },
        octa: { name: 'Plan of an octahedron, seen on a face', make: s => ({ lines: loop(six(k => up(k, s))).concat(loop([0, 2, 4].map(k => up(k, s)))), back: loop([1, 3, 5].map(k => up(k, s))), areas: [[0, 2, 4].map(k => up(k, s))].concat([0, 2, 4].map(k => [up(k, s), up(k + 1, s), up(k + 2, s)])) }) },
        stella: { name: 'Plan of a star of two tetrahedra', make: s => ({ lines: loop([0, 2, 4].map(k => mid(k, s))).concat(loop([1, 3, 5].map(k => mid(k, s))), [0, 1, 2].map(k => [mid(k, s), mid(k + 3, s)])), pts: [O].concat(six(k => up(k, s))), areas: [[].concat(...six(k => [up(k, s), mid(k, s)]))] }) },
        cubocta: { name: 'Plan of a cuboctahedron, seen on a triangle', make: s => { const eq = k => mid(k, s), top = [0, 2, 4], low = [1, 3, 5]; return { lines: loop(six(eq)).concat(loop(top.map(k => up(k, s))), ...top.map(k => [[up(k, s), eq(k - 1)], [up(k, s), eq(k)]])), back: loop(low.map(k => up(k, s))).concat(...low.map(k => [[up(k, s), eq(k - 1)], [up(k, s), eq(k)]])), areas: [top.map(k => up(k, s))].concat(top.map(k => [up(k, s), eq(k), eq(k + 1), up(k + 2, s)]), top.map(k => [up(k, s), eq(k - 1), eq(k)])) }; } }
      };
      // Every point that a figure rests on
      const restsOn = f => { const out = new Map(); const see = p => out.set(pk(p), p); (f.pts || []).forEach(see); (f.lines || []).concat(f.back || []).forEach(s => s.forEach(see)); (f.areas || []).forEach(a => a.forEach(see)); return [...out.values()]; };
      const holds = (f, N) => restsOn(f).every(p => N.cross.has(pk(p))) && (f.circles || []).every(c => N.whole.has(pk(c)));
      // The figure in the size asked for, or the largest one that rests on crossings. null when it does not fit
      function figure(id, size, N) {
        const F = FIGS[id];
        if (!F) return null;
        for (let k = size > 0 ? Math.min(size, F.max || 9) : F.max || 9; k > 0; k--) { const f = F.make(k); if (holds(f, N)) return Object.assign({ size: k }, f); if (size > 0) return null; }
        return null;
      }
      function ringsFor(id, size, edge, show) { for (let n = 1; n <= 7; n++) if (figure(id, size, net(n, edge, show))) return n; return 0; }

      /* ---- colours ---- */
      function paintRead(text) { const out = new Map(); String(text || '').split('-').forEach(part => { const col = part[0]; if (!sacCol(col)) return; for (let i = 1; i + 3 <= part.length; i += 3) { const key = part.slice(i, i + 3); if (/^[0-6][0-9a-z]{2}$/.test(key)) out.set(key, col); } }); return out; }
      function paintWrite(map) { const by = {}; map.forEach((col, key) => { (by[col] = by[col] || []).push(key); }); return Object.keys(by).sort().map(col => col + by[col].sort().join('')).join('-'); }
      // the pieces that match one: 'one', 'turn' (turned round the centre), 'mirror' (turned and mirrored), 'all' of its kind
      function matching(key, how, N, bands) {
        const { kind, p } = read(key);
        if (how === 'one') return [key];
        if (kind === 5) return six(k => code(5, [k, 0]));
        if (kind === 6) return how === 'all' ? Array.from({ length: Math.max(0, bands - 1) }, (v, i) => code(6, [i, 0])) : [key];
        if (how === 'all') return kind < 3 ? N.petals.slice() : N.areas.slice();
        const out = new Set(); let pts = corners(key);
        for (let k = 0; k < 6; k++) { out.add(pieceOf(pts)); if (how === 'mirror') out.add(pieceOf(pts.map(flip))); pts = pts.map(turn); }
        return [...out].filter(id => N.closed.has(id));
      }
      // Sizes: the radius of the circles, and of the border circles
      function sizes(P, R) { const H = P.n + 1, gap = P.gap / 100, m = P.border; const r = R / (H + Math.max(0, m - 1) * gap); return { r, H, rims: Array.from({ length: m }, (v, i) => (H + i * gap) * r) }; }
      const hasGround = (P, N) => P.border > 0 && N.edge === 'complete' && N.show === 'all';
      // Which piece lies under a point (in mm)?
      function pieceAt(p, P, R, N) {
        const { r, H, rims } = sizes(P, R), x = p[0] / r, y = p[1] / r, d = Math.hypot(x, y);
        for (let i = 1; i < rims.length; i++) if (d * r > rims[i - 1] && d * r < rims[i]) return code(6, [i - 1, 0]);
        if (N.edge === 'border' && d > H) return '';
        const b = x * 2 / S3, a = -y - b / 2, fa = Math.floor(a), fb = Math.floor(b), low = a - fa + b - fb < 1;
        const tri = low ? code(3, [fa, fb]) : code(4, [fa + 1, fb]), pts = corners(tri);
        // the petals on its three sides reach into it
        for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) {
          const key = pieceOf([pts[i], pts[j]]);
          const k = sizeOf(P), e = corners(key).map(at), m = [(e[0][0] + e[1][0]) / 2 * (1 - k), (e[0][1] + e[1][1]) / 2 * (1 - k)];
          if (petalArcs(key).every(o => { const c = at(o.c); return Math.hypot(x - m[0] - c[0] * k, y - m[1] - c[1] * k) <= k; })) { if (N.closed.has(key)) return key; if (N.arcs.size && N.edge !== 'complete') return ''; }
        }
        if (N.closed.has(tri)) return tri;
        if (hasGround(P, N) && d < H && !ball(N.n).some(c => { const q = at(c); return Math.hypot(x - q[0], y - q[1]) < 1; })) return code(5, [Math.floor((Math.atan2(x, -y) / TAU * 6 + 6) % 6), 0]);
        return '';
      }

      /* ---- paths on the canvas, in units of the radius r (mm) and the scale s ---- */
      function arcTo(c, s, r, centre, from, to) {
        const o = at(centre), p = at(from), q = at(to), a0 = Math.atan2(p[1] - o[1], p[0] - o[0]); let d = Math.atan2(q[1] - o[1], q[0] - o[0]) - a0;
        while (d > Math.PI) d -= TAU; while (d <= -Math.PI) d += TAU;
        c.arc(o[0] * r * s, o[1] * r * s, r * s, a0, a0 + d, d < 0);
      }
      // k: its size, 1 when it reaches from crossing to crossing
      const sizeOf = P => (P.show === 'apart' ? 1 - P.apart / 100 : 1);
      function petalPath(c, s, r, key, k) {
        const [p, q] = corners(key), [one, two] = petalArcs(key);
        if (k === 1) { arcTo(c, s, r, one.c, p, q); arcTo(c, s, r, two.c, q, p); c.closePath(); return; }
        const A = at(p), B = at(q), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        c.save(); c.translate(m[0] * r * s * (1 - k), m[1] * r * s * (1 - k)); arcTo(c, s * k, r, one.c, p, q); arcTo(c, s * k, r, two.c, q, p); c.closePath(); c.restore();
      }
      function piecePath(c, s, P, R, key) {
        const { r, H, rims } = sizes(P, R), { kind, p } = read(key), m0 = at(kind < 3 ? p : corners(key)[0] || O);
        if (kind > 2 && kind < 5) c.moveTo(m0[0] * r * s, m0[1] * r * s);
        if (kind < 3) petalPath(c, s, r, key, sizeOf(P));
        else if (kind < 5) { areaArcs(key).forEach(o => arcTo(c, s, r, o.c, o.from, o.to)); c.closePath(); }
        else if (kind === 5) {
          const k = p[0], A = at(up(k, H)), B = at(up(k + 1, H)); let q = up(k, H);
          c.moveTo(A[0] * r * s, A[1] * r * s);
          for (let j = 0; j < H; j++) { const next = add(q, k + 2), centre = [add(q, k + 3), add(q, k + 4), add(q, k + 1)].find(o => ring(o) < H && D.some(d => same([o[0] + d[0], o[1] + d[1]], next))); arcTo(c, s, r, centre, q, next); q = next; }
          c.arc(0, 0, H * r * s, Math.atan2(B[1], B[0]), Math.atan2(A[1], A[0]), true); c.closePath();
        } else { const i = p[0]; if (rims[i + 1]) { c.moveTo(rims[i + 1] * s, 0); c.arc(0, 0, rims[i + 1] * s, 0, TAU); c.closePath(); c.moveTo(rims[i] * s, 0); c.arc(0, 0, rims[i] * s, 0, -TAU, true); c.closePath(); } }
      }
      return { S3, D, add, ring, at, far, pk, ball, code, read, corners, pieceOf, petalArcs, areaArcs, net, FIGS, restsOn, figure, ringsFor, paintRead, paintWrite, matching, sizes, hasGround, pieceAt, petalPath, piecePath, arcTo, up, mark: null };
    })();

    {
      const F = sacFlower, ID = 'flower-builder';
      const netOf = P => F.net(P.n, P.edge, P.show);
      const count = n => 3 * n * (n + 1) + 1;
      const figOpts = [['none', 'None']].concat(Object.keys(F.FIGS).map(id => [id, F.FIGS[id].name]));
      // colours for the ready settings
      const paintAll = (n, petal, area, ground, band) => { const N = F.net(n, 'complete', 'all'), m = new Map(); N.petals.forEach(key => m.set(key, typeof petal === 'function' ? petal(key) : petal)); if (area !== '0') N.areas.forEach(key => m.set(key, typeof area === 'function' ? area(key) : area)); if (ground) for (let k = 0; k < 6; k++) m.set(F.code(5, [k, 0]), ground); if (band) m.set(F.code(6, [0, 0]), band); return F.paintWrite(m); };
      const from = key => { const c = F.corners(key); return Math.min(...c.map(F.ring)); };
      const plain = { edge: 'complete', show: 'all', border: 2, gap: 20, fig: 'none', fig2: 'none', fsize: 0, fstyle: 'lines', fade: false, dots: false, paint: '' };
      const ready = (label, set) => ({ label, set: Object.assign({}, plain, set) });
      defGen({
        id: ID, group: 'Pattern generators', lib: 'Circles, seeds and yantras', name: 'Flower of Life Builder', subtitle: 'Rings of equal circles, the figures hidden in them, and pieces to colour',
        blurb: 'Every circle has the same size, and its centre lies where its neighbours cross. That is all there is to it. Choose how many rings of circles, pick out a figure that rests on the crossings, and click the petals and the areas between them to colour them.',
        params: [
          gP('Ready to start from', [
            ready('Seven circles', { n: 1, fig: 'none' }), ready('Flower, nineteen circles', { n: 2 }), ready('Petals set apart', { n: 2, show: 'apart', paint: paintAll(2, key => '6731'[from(key)] || '6', '0') }), ready('Coloured flower', { n: 2, paint: paintAll(2, key => '6731'[from(key)] || '6', key => (F.read(key).kind === 3 ? 'c' : '7'), 'c', '1') }),
            ready('Fruit, thirteen circles', { n: 4, fig: 'fruit', fade: true, fcol: '6' }), ready("Metatron's Cube", { n: 4, fig: 'metatron', fig2: 'fruit', fsize: 2, fade: true, fcol: '3', fcol2: '6' }), ready('Cube in the flower', { n: 2, fig: 'cube', fstyle: 'both', fcol: '6', fade: true }), ready('Star in the flower', { n: 2, fig: 'starup', fstyle: 'both', fcol: '2', fade: true })
          ], { tip: 'Sets everything at once. You can change it all afterwards.' }),
          gR('n', 'Rings of circles round the first', 2, 1, 7, 1, { tip: 'One ring makes 7 circles, two make the well-known 19, three make 37, and so on.' }),
          gS('show', 'What is drawn', 'all', [['all', 'The whole circles'], ['rosettes', 'Only the petals round each centre'], ['apart', 'Petals set apart, each on its own']], { tip: 'The whole circles, or only the narrow shapes where two neighbouring circles overlap. Petals set apart do not touch: the crossings lie between their tips.' }),
          gR('border', 'Border circles', 2, 0, 3, 1, { tip: 'Circles round the whole drawing. The first one touches its six outermost points.' }),
          gS('fig', 'Hidden figure', 'seed', figOpts, { tip: 'Picks out a figure that lies in the circles. All its corners are true crossing points. The drawing says so when it needs more rings.' }),
          gS('fstyle', 'The figure is shown as', 'lines', [['lines', 'Lines'], ['area', 'Filled areas'], ['both', 'Lines and filled areas']], { on: P => P.fig !== 'none' || P.fig2 !== 'none', tip: 'Thick lines over the circles, see-through areas, or both.' }),
          gS('fcol', 'Colour of the figure', '3', sacColOpts(), { on: P => P.fig !== 'none', tip: 'The colour of the lines and areas of the hidden figure.' }),
          gS('brush', 'Colour for the pieces', '6', sacColOpts(['none', 'No colouring by click']), { tip: 'Click a petal or an area in the finished drawing to give it this colour. Click it again to take the colour away.' }),
          gS('match', 'A click colours', 'turn', [['one', 'Only this piece'], ['turn', 'Also those turned round the centre'], ['mirror', 'Also the turned and mirrored ones'], ['all', 'All of its kind']], { on: P => P.brush !== 'none', tip: 'How many matching pieces get the colour with one click. All of its kind means all petals, or all areas between them.' }),
          gS('edge', 'At the edge', 'complete', [['complete', 'Arcs added so that all petals are whole'], ['circles', 'Only the whole circles'], ['border', 'Pattern runs on to the border']], { adv: true, tip: 'Whole petals at the edge need short arcs of circles from further out. You can leave them away, or let the pattern run on.' }),
          gR('apart', 'Space between the petals (%)', 12, 2, 50, 1, { adv: true, on: P => P.show === 'apart', tip: 'Makes the petals that are set apart smaller, each in its own place. Useful for stencils and for cut-outs.' }),
          gR('gap', 'Between the border circles (%)', 20, 4, 60, 1, { adv: true, on: P => P.border > 1, tip: 'The distance from one border circle to the next, compared with the radius of the small circles.' }),
          gR('fsize', 'Size of the figure (0 = largest)', 0, 0, 8, 1, { adv: true, on: P => P.fig !== 'none', tip: 'In steps of the pattern. At 0 the largest one that rests on crossing points is taken. Seed, egg, fruit and vesica have one size.' }),
          gS('fig2', 'Second figure', 'none', figOpts, { adv: true, tip: 'Another figure on top of the first, to see how the two fit together.' }),
          gS('fcol2', 'Colour of the second figure', '6', sacColOpts(), { adv: true, on: P => P.fig2 !== 'none', tip: 'The colour of the lines and areas of the second figure.' }),
          gR('fw', 'Thickness of the figure (×)', 1, 0.4, 3, 0.1, { adv: true, on: P => P.fstyle !== 'area' && (P.fig !== 'none' || P.fig2 !== 'none'), tip: 'How thick the lines of the hidden figure are. 1 is about twice the line of the circles.' }),
          gR('falpha', 'How solid the areas are (%)', 35, 10, 100, 5, { adv: true, on: P => P.fstyle !== 'lines', tip: 'At 100 the areas cover the circles below, at low values the circles show through.' }),
          gB('hidden', 'Show the edges at the back', true, { adv: true, on: P => ['cube', 'octa', 'cubocta'].some(id => P.fig === id || P.fig2 === id), tip: 'Draws the edges behind a solid as dashed lines. Those of the cube run straight to the centre.' }),
          gB('fade', 'Draw the circles faintly', false, { adv: true, tip: 'Makes the circles thin and pale, so that the figure stands out.' }),
          gB('dots', 'Mark the crossing points', false, { adv: true, tip: 'Puts a dot on every point where circles cross. The figures rest on these points.' }),
          gD('paint', '')
        ],
        steps: [['First circle', 'Draw one circle. Keep the compass at this width for all the others.'], ['Six round it', 'Put the point anywhere on the circle, and then on each new crossing: six circles fit exactly round the first.'], ['All rings', 'Go on in the same way: every crossing on the outside becomes the centre of a new circle.'], ['Edge', 'Complete the petals at the edge with short arcs from the next crossings, and draw the border circles.'], ['Figure and colour', 'Ink the drawing, join crossing points for the hidden figure, and colour the pieces.']],
        summary: P => `${count(P.n)} circles`,
        draw(h, P, st) {
          const c = h.c, s = h.s, N = netOf(P), { r, H, rims } = F.sizes(P, h.R), xy = p => { const q = F.at(p); return [q[0] * r, q[1] * r]; };
          const ringOf = (m, make) => F.ball(m).filter(p => F.ring(p) === m).forEach(p => make(xy(p)));
          if (st < 3) {
            h.frame(rims.length ? rims[rims.length - 1] : H * r);
            if (st > 0) for (let m = 0; m < st; m++) { if (m === 0) { h.thin(0.6); h.circle(0, 0, r); } }
            if (st === 0) { h.ink(1.8).circle(0, 0, r); h.dots([[0, 0]], 0.5); h.guide(0.5, [2, 3]).line(0, 0, ...xy([1, 0])); return 'The dashed line is the width of the compass.'; }
            if (st === 1) { h.ink(1.6); ringOf(1, p => h.circle(p[0], p[1], r)); h.dots([[0, 0]].concat(F.D.map(xy)), 0.5); return ''; }
            for (let m = 1; m <= P.n; m++) { if (m === P.n) h.ink(1.5); else h.thin(0.6); ringOf(m, p => h.circle(p[0], p[1], r)); }
            h.dots(F.ball(P.n).map(xy), 0.35);
            return '';
          }
          if (st === 3) {
            h.guide(0.6); F.ball(P.n).forEach(p => { const q = xy(p); h.circle(q[0], q[1], r); });
          }
          const paint = st === 4 ? F.paintRead(P.paint) : new Map();
          c.save();
          if (P.edge === 'border') h.clipCircle(H * r);
          paint.forEach((col, key) => { const kind = F.read(key).kind; if (kind > 4 || !N.closed.has(key)) return; c.globalAlpha = 1; c.fillStyle = sacCol(col); c.beginPath(); F.piecePath(c, s, P, h.R, key); c.fill(); });
          const pale = st === 4 && P.fade;
          if (pale) { genInk(c, 0.8); c.globalAlpha = 0.45; } else h.ink(1.4);
          if (P.show === 'all') N.runs.forEach(([o, k, m]) => {
            const q = xy(o); if (m === 6) { h.circle(q[0], q[1], r); return; }
            c.beginPath(); for (let j = 0; j < m; j++) F.arcTo(c, s, r, o, F.add(o, k + j), F.add(o, k + j + 1)); c.stroke();
          });
          else N.petals.forEach(key => { c.beginPath(); F.piecePath(c, s, P, h.R, key); c.stroke(); });
          c.restore();
          paint.forEach((col, key) => { const kind = F.read(key).kind; if (kind < 5 || (kind === 5 && !F.hasGround(P, N)) || (kind === 6 && !rims[F.read(key).p[0] + 1])) return; c.globalAlpha = 1; c.fillStyle = sacCol(col); c.beginPath(); F.piecePath(c, s, P, h.R, key); c.fill(); });
          if (pale) { genInk(c, 0.8); c.globalAlpha = 0.45; } else h.ink(1.6);
          rims.forEach(q => h.circle(0, 0, q));
          if (st < 4) return '';
          let need = 0, lost = false;
          const showFig = (id, col, size) => {
            if (id === 'none') return;
            const f = F.figure(id, size, N);
            if (!f) { const more = F.ringsFor(id, size, P.edge, P.show); if (more > P.n) need = Math.max(need, more); else lost = true; return; }
            const ink = sacCol(col), mm = pts => pts.map(xy);
            if (P.fstyle !== 'lines') {
              const a = P.falpha / 100;
              (f.areas || []).forEach((pts, i) => h.fillPoly(mm(pts), ink, a * (f.areas.length > 1 && !/^hexagons$/.test(id) ? [1, 0.7, 0.45, 0.85, 0.6, 0.35, 0.5][i % 7] : f.areas.length > 1 ? 0.5 : 1)));
              if (f.lens) { c.save(); c.globalAlpha = a; c.fillStyle = ink; c.beginPath(); F.arcTo(c, s, r, f.lens[0], F.up(0, 1), F.up(1, 1)); F.arcTo(c, s, r, f.lens[0], F.up(1, 1), F.up(2, 1)); F.arcTo(c, s, r, f.lens[1], F.up(2, 1), [0, 0]); F.arcTo(c, s, r, f.lens[1], [0, 0], F.up(0, 1)); c.closePath(); c.fill(); c.restore(); }
              else (f.circles || []).forEach(p => { const q = xy(p); h.fillCircle(q[0], q[1], r, ink, a * 0.6); });
            }
            if (P.fstyle !== 'area') {
              if (f.back && P.hidden) { h.colour(ink, 1.6 * P.fw, 0.8); c.setLineDash([5, 4]); f.back.forEach(g => h.poly(mm(g))); c.setLineDash([]); }
              h.colour(ink, 2.6 * P.fw); (f.circles || []).forEach(p => { const q = xy(p); h.circle(q[0], q[1], r); }); (f.lines || []).forEach(g => h.poly(mm(g)));
            }
          };
          showFig(P.fig, P.fcol, P.fsize);
          if (P.fig2 !== P.fig) showFig(P.fig2, P.fcol2, P.fsize && F.figure(P.fig2, P.fsize, N) ? P.fsize : 0);
          if (P.dots) h.dots([...N.cross].map(id => xy(id.split(',').map(Number))), 0.55);
          if (need) return `This figure needs at least ${need} rings of circles.`;
          return lost ? 'This figure does not fit with these settings: choose another size or another edge.' : '';
        },
        pointer: {
          cursor: () => (state.generators.stepIndex === 4 && gxParams(ID).brush !== 'none' ? 'crosshair' : ''),
          down(p, P) {
            if (state.generators.stepIndex !== 4 || P.brush === 'none') return false;
            const key = F.pieceAt(p, P, state.baseRadiusMM || 45, netOf(P));
            if (!key) return false;
            F.stroke = { col: F.paintRead(P.paint).get(key) === P.brush ? '' : P.brush, before: P.paint, last: key };
            colour([key], P, F.stroke.col); return true;
          },
          move(p, P) { const key = F.pieceAt(p, P, state.baseRadiusMM || 45, netOf(P)); if (!F.stroke || !key || key === F.stroke.last) return; F.stroke.last = key; colour([key], P, F.stroke.col); },
          up() { if (F.stroke) { sacRemember('flower', F.stroke.before); F.stroke = null; refresh(); updateHUD(); } },
          hover(p, P, ev) { if (ev.pointerType === 'touch') return; const N = netOf(P), key = state.generators.stepIndex === 4 && P.brush !== 'none' ? F.pieceAt(p, P, state.baseRadiusMM || 45, N) : ''; const next = key ? F.matching(key, P.match, N, P.border) : null; if (String(next) !== String(F.mark)) { F.mark = next; requestRedraw(); } },
          overlay(h, P) {
            if (!F.mark || state.generators.stepIndex !== 4) return;
            const c = h.c, N = netOf(P); c.strokeStyle = '#1d6fd1'; c.lineWidth = 2; c.globalAlpha = 0.9;
            F.mark.forEach(key => { if (F.read(key).kind < 5 && !N.closed.has(key)) return; c.beginPath(); F.piecePath(c, h.s, P, h.R, key); c.stroke(); });
          }
        },
        panel(host) {
          box = document.createElement('div'); box.className = 'space-y-2'; host.appendChild(box);
          // another setting, or a ready beginning, can change which pieces there are
          if (!host.__sacF) { host.__sacF = true; ['change', 'click'].forEach(kind => host.addEventListener(kind, e => { if (state.generators.activeId === ID && box && !box.contains(e.target) && (kind === 'change' || (e.target.tagName === 'BUTTON' && !e.target.classList.contains('ctl-q')))) refresh(); })); }
          refresh();
        }
      });
      let box = null;
      const set = paint => { state.generators.ext[ID] = Object.assign({}, state.generators.ext[ID], { paint }); requestRedraw(); };
      function colour(keys, P, col) {
        const N = netOf(P), m = F.paintRead(P.paint);
        keys.forEach(key => F.matching(key, P.match, N, P.border).forEach(id => { if (col) m.set(id, col); else m.delete(id); }));
        set(F.paintWrite(m));
      }
      // Pieces that lie alike, for colouring without a pointer: petals and areas from the centre outwards
      function groups(P) {
        const N = netOf(P), out = [['allpetals', 'All petals', N.petals]].concat(N.areas.length ? [['allareas', 'All areas between the petals', N.areas]] : []);
        [['petal', N.petals], ['area', N.areas]].forEach(([what, list]) => {
          const seen = new Set(), sets = [];
          const mid = key => { const q = F.corners(key).map(F.at); return Math.hypot(q.reduce((sum, v) => sum + v[0], 0), q.reduce((sum, v) => sum + v[1], 0)) / q.length; };
          list.slice().sort((k1, k2) => mid(k1) - mid(k2) || (k1 < k2 ? -1 : 1)).forEach(key => { if (seen.has(key)) return; const all = F.matching(key, 'mirror', N, P.border); all.forEach(id => seen.add(id)); sets.push(all); });
          sets.forEach((all, i) => out.push([what + i, what === 'petal' ? I18N.T('Petals, group {1} from the centre ({2} pieces)', i + 1, all.length) : I18N.T('Areas, group {1} from the centre ({2} pieces)', i + 1, all.length), all]));
        });
        if (F.hasGround(P, N)) out.push(['ground', 'The ground round the flower', F.matching(F.code(5, [0, 0]), 'all', N, P.border)]);
        if (P.border > 1) out.push(['bands', 'The bands between the border circles', F.matching(F.code(6, [0, 0]), 'all', N, P.border)]);
        return out;
      }
      I18N.onChange(() => refresh());   // lists and headings hold ready sentences: write them again in the new language
      function refresh() {
        if (!box) return;
        box.innerHTML = '';
        const P = gxParams(ID), list = groups(P);
        sacHead(box, 'Colour the pieces');
        const row = document.createElement('label'); row.className = 'block'; row.title = 'For colouring without clicking in the drawing. The chosen pieces are outlined in blue.';
        const name = document.createElement('span'); name.textContent = 'Which pieces';
        const sel = document.createElement('select'); sel.className = 'w-full bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100';
        list.forEach(([id, label]) => { const o = document.createElement('option'); o.value = id; o.textContent = label; sel.appendChild(o); });
        if (F.pick && list.some(g => g[0] === F.pick)) sel.value = F.pick;
        const chosen = () => groups(gxParams(ID)).find(g => g[0] === sel.value) || list[0];
        sel.addEventListener('change', () => { F.pick = sel.value; F.mark = chosen()[2]; requestRedraw(); });
        row.append(name, sel); box.appendChild(row);
        const all = col => { const Q = gxParams(ID), m = F.paintRead(Q.paint); chosen()[2].forEach(id => { if (col) m.set(id, col); else m.delete(id); }); sacRemember('flower', Q.paint); F.mark = null; set(F.paintWrite(m)); updateHUD(); refresh(); };
        sacButtons(box, [
          ['Colour them', 'Gives the chosen pieces the colour that is set above', () => all(gxParams(ID).brush === 'none' ? '6' : gxParams(ID).brush)],
          ['Take their colour away', 'Leaves the chosen pieces blank', () => all('')],
          ['Undo', 'Takes back the last colouring', () => { if (SAC_UNDO.flower.length) set(SAC_UNDO.flower.pop()); updateHUD(); refresh(); }, !SAC_UNDO.flower.length],
          ['Clear the colours', 'Takes all colours away. Undo brings them back', () => { sacRemember('flower', gxParams(ID).paint); set(''); updateHUD(); refresh(); }, !P.paint]
        ]);
      }
    }

    /* ======================== MANDALA ======================== */
    const sacMandala = (() => {
      // A ring: its sign, and its settings in this order. Widths are in % of the radius of the whole mandala
      const KINDS = [['p', 'Pointed petals'], ['r', 'Round petals'], ['l', 'Lotus petals'], ['v', 'Leaves'], ['s', 'Star'], ['t', 'Triangles'], ['g', 'Scallops'], ['a', 'Interlaced arcs'], ['w', 'Waves'], ['o', 'Dots'], ['b', 'Beads'], ['x', 'Plain band']];
      const NAMES = ['n', 'w', 't', 'c', 'd', 'c2', 'g', 'z', 'lap', 'back', 'foot', 'belly', 'm', 'lean', 'edge'];
      const STD = { k: 'p', n: 12, w: 20, t: 0, c: '0', d: '0', c2: '0', g: '0', z: 100, lap: 'o', back: 0, foot: 0, belly: 50, m: 2, lean: 40, edge: 1 };
      const WORDS = new Set(['c', 'd', 'c2', 'g', 'lap']);
      const ringWrite = o => { const v = NAMES.map(name => (o[name] === STD[name] || o[name] == null ? '' : typeof o[name] === 'number' ? String(+o[name].toFixed(1)) : o[name])); while (v.length && v[v.length - 1] === '') v.pop(); return o.k + v.join(','); };
      const clampTo = (v, lo, hi, or) => { const x = +v; return Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : or; };
      function ringRead(text) {
        const v = text.slice(1).split(','), o = Object.assign({}, STD, { k: KINDS.some(k => k[0] === text[0]) ? text[0] : 'p' });
        NAMES.forEach((name, i) => { if (v[i] !== undefined && v[i] !== '') o[name] = WORDS.has(name) ? v[i][0] : clampTo(v[i], -100, 200, STD[name]); });
        o.n = Math.round(clampTo(o.n, 'obx'.includes(o.k) ? 1 : 3, 72)); o.w = clampTo(o.w, 2, 100); o.m = Math.round(clampTo(o.m, 1, 6)); o.z = clampTo(o.z, 20, 180); o.belly = clampTo(o.belly, 15, 85); o.foot = clampTo(o.foot, 0, 100); o.lean = clampTo(o.lean, -80, 80); o.t = clampTo(o.t, 0, 100);
        return o;
      }
      const ringsRead = text => { const list = String(text || '').split(';').filter(Boolean).slice(0, 16).map(ringRead); return list.length ? list : [ringRead('p')]; };
      const ringsWrite = list => list.map(ringWrite).join(';');
      // The rings may take at most 100 % together. keep: rings up to this one stay as they are, those further out give way
      function fit(list, keep) {
        const sum = part => part.reduce((total, o) => total + o.w, 0);
        if (sum(list) <= 100.0001) return list;
        // smaller in proportion, but nothing below 2: the narrowest first
        const shrink = (part, room) => { let left = room, total = sum(part); part.slice().sort((o1, o2) => o1.w - o2.w).forEach(o => { const w = Math.max(2, Math.min(o.w, left * o.w / total)); total -= o.w; left -= w; o.w = w; }); };
        if (keep != null && list[keep]) {
          const own = list[keep], outer = list.slice(keep + 1), room = 100 - sum(list.slice(0, keep)) - 2 * outer.length;
          if (room >= 2) { own.w = Math.min(own.w, room); if (outer.length) shrink(outer, 100 - sum(list.slice(0, keep + 1))); }
        }
        if (sum(list) > 100.0001) shrink(list, 100);
        list.forEach(o => { o.w = Math.floor(o.w * 10 + 1e-6) / 10; });
        return list;
      }
      function spread(list) { const k = 100 / list.reduce((total, o) => total + o.w, 0); let left = 100; list.forEach((o, i) => { o.w = i === list.length - 1 ? +left.toFixed(1) : Math.round(o.w * k * 10) / 10; left -= o.w; }); return list; }
      // [inner radius, outer radius] of each ring in mm
      function radii(list, R) { let at = 0; return list.map(o => { const a = at; at += o.w * R / 100; return [a, Math.min(R, at)]; }); }

      /* ---- the side of a shape: points [radius, angle] from its foot to its tip, angle 0 in its middle ---- */
      const bez = (p, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]); };
      const curve = (parts, n) => { const out = [parts[0][0]]; parts.forEach(p => { for (let i = 1; i <= n; i++) out.push(bez(p, i / n)); }); return out; };
      function profile(o, foot) {
        const y = o.belly / 100, f = foot;
        if (o.k === 'r') return curve([[[0, f], [y * 0.35, f + (1 - f) * 0.45], [y * 0.6, 1], [y, 1]], [[y, 1], [y + (1 - y) * 0.5523, 1], [1, 0.5523], [1, 0]]], 16);
        if (o.k === 'l') return curve([[[0, f], [y * 0.3, f + (1 - f) * 0.7], [y * 0.6, 1], [y, 1]], [[y, 1], [y + (1 - y) * 0.55, 1], [y + (1 - y) * 0.62, 0.14], [1, 0]]], 16);
        return curve([[[0, f], [y * 0.4, f + (1 - f) * 0.55], [y * 0.7, 1], [y, 1]], [[y, 1], [y + (1 - y) * 0.35, 1], [y + (1 - y) * 0.7, 0.45], [1, 0]]], 16);
      }
      const xy = (p, turn) => [p[0] * Math.cos(p[1] + (turn || 0)), p[0] * Math.sin(p[1] + (turn || 0))];
      const pol = q => [Math.hypot(q[0], q[1]), Math.atan2(q[1], q[0])];
      const straight = (A, B, n) => { const a = xy(A), b = xy(B), out = []; for (let i = 0; i <= n; i++) out.push(i === 0 ? A : i === n ? B : pol([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n])); return out; };
      function side(o, r0, r1, step) {
        const w = r1 - r0;
        if (o.k === 's') { const rv = r0 + w * (1 - o.belly / 100) * 0.98, low = r0 > 0 ? [[r0, step]] : [[0, 0]]; return { base: r0, pts: low.concat(straight([rv, step], [r1, 0], 10)), valley: rv }; }
        if (o.k === 't') { const half = Math.min(step * o.z / 100, 1.2, r0 > 0 ? Math.acos(r0 / r1) : 9); return { base: r0, pts: r0 > 0 ? straight([r0, half], [r1, 0], 14) : straight([r1 * 0.999, half], [r1, 0], 2) && [[0, 0], [r1 * Math.cos(Math.min(half, step)), Math.min(half, step)], [r1 * Math.cos(Math.min(half, step)), 0]] }; }
        if (o.k === 'g') { const rf = r0 + w * (1 - o.belly / 100), pts = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; pts.push([rf + (r1 - rf) * Math.sin(a), i === 20 ? 0 : step * Math.cos(a)]); } return { base: rf, pts }; }
        const shape = profile(o, r0 > 0 ? o.foot / 100 : 0), target = Math.min(step * o.z / 100, 1.45);
        let most = 0; const at = u => r0 + w * u;
        shape.forEach(([u, v]) => { if (at(u) > 1e-6) most = Math.max(most, v / at(u)); });
        const size = Math.sin(target) / most;
        return { base: r0, pts: shape.map(([u, v]) => [at(u), at(u) > 1e-6 ? Math.asin(Math.min(1, v * size / at(u))) : 0]) };
      }
      // Cuts a side where it passes the angle m. Beyond it: 'fold' takes the mirror image (the neighbour lies on top), 'stop' runs along m.
      // Returns { pts, own }: own are the parts that are not the neighbour's
      function cut(pts, m, how) {
        const E = 1e-9, out = [], own = []; let run = [];
        const cross = (p, q) => { const a = xy(p), b = xy(q), co = Math.cos(m), si = Math.sin(m), da = a[1] * co - a[0] * si, db = b[1] * co - b[0] * si, t = da / (da - db); return [Math.hypot(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), m]; };
        const over = p => p[1] > m + E;
        pts.forEach((p, i) => {
          const q = pts[i - 1];
          if (q && over(p) !== over(q) && Math.abs(p[1] - m) > E && Math.abs(q[1] - m) > E) { const x = cross(q, p); out.push(x); if (over(p)) { run.push(x); own.push(run); run = []; } else run = [x]; }
          else if (q && over(p) !== over(q)) { if (over(p)) { own.push(run); run = []; } else run = [q[1] <= m + E ? q : p]; }
          if (over(p)) { if (how === 'fold') out.push([p[0], 2 * m - p[1]]); else if (i === 0) out.push([p[0], m]); } else { out.push(p); run.push(p); }
        });
        if (run.length > 1) own.push(run);
        return { pts: out, own: own.filter(part => part.length > 1) };
      }
      const flip = pts => pts.map(p => [p[0], -p[1]]);
      // half-width of a side at a radius, 0 outside
      function widthAt(pts, r) { let best = 0; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i]; if ((p[0] <= r && q[0] >= r) || (p[0] >= r && q[0] <= r)) { const a = p[1], b = q[1], d = q[0] - p[0], v = Math.abs(d) < 1e-9 ? Math.max(a, b) : a + (b - a) * (r - p[0]) / d; best = Math.max(best, v); } } return best; }
      const arcPts = (r, a0, a1) => { if (r < 1e-6) return [[0, 0]]; const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 0.06)), out = []; for (let i = 0; i <= n; i++) out.push([r, i === n ? a1 : a0 + (a1 - a0) * i / n]); return out; };
      // Do two closed shapes cross, or does one hold the other?
      const within = (p, pts) => { let odd = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) odd = !odd; } return odd; };
      const meets = (A, B) => A.some(p => within(p, B)) || B.some(p => within(p, A)) || A.some((p, i) => { const q = A[(i + 1) % A.length]; return B.some((u, j) => { const v = B[(j + 1) % B.length], s = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return s(p, q, u) * s(p, q, v) < 0 && s(u, v, p) * s(u, v, q) < 0; }); });
      const clean = pts => pts.filter((p, i) => { const q = pts[(i + pts.length - 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-7; });

      // All parts of one ring, in mm: fills [{ pts, col } or { circle }], lines [{ pts, closed, thin }], circles [{ x, y, r, col, thin, line }]
      // inner: the circle at the inner edge is drawn already
      function parts(o, r0, r1, twist, inner) {
        const out = { fills: [], lines: [], circles: [], shapes: [] }, n = o.n, step = Math.PI / n, w = r1 - r0, start = -Math.PI / 2 + (o.t / 100) * 2 * step + (twist || 0);
        const col = o.c, second = o.c2, colour = (i, half) => (o.d === 'h' ? (half ? (second !== '0' ? second : '0') : col) : o.back && 'prl'.includes(o.k) ? col : second !== '0' && i % 2 ? second : col);
        const fill = (pts, sign, hole) => { if (sign !== '0' && pts.length > 2) out.fills.push({ pts: clean(pts), col: sign, hole }); };
        const stroke = (pts, closed, thin) => { const q = closed ? clean(pts) : pts; if (q.length > 1) out.lines.push({ pts: q, closed: !!closed, thin: !!thin }); };
        const ringPts = r => arcPts(r, 0, TAU).slice(0, -1).map(p => xy(p));
        if (o.g !== '0') out.fills.push({ ground: true, r0, r1, col: o.g });
        const put = (i, pts) => pts.map(p => xy(p, start + 2 * step * i));

        if (o.k === 'x') {
          const cells = o.d !== '0' || second !== '0';
          if (!cells) { if (col !== '0') out.fills.push({ ground: true, r0, r1, col }); return out; }
          const lean = o.d === 'b' ? o.lean / 100 * 2 * step : 0;
          for (let i = 0; i < n; i++) {
            const a0 = -step, a1 = step, A = arcPts(r0, a0, a1), B = arcPts(r1, a1 + lean, a0 + lean);
            if (n > 1) stroke(put(i, [[r0, a0], [r1, a0 + lean]]));
            if (r0 > 0 || n > 1) fill(put(i, A.concat(B)), second !== '0' && i % 2 ? second : col); else out.fills.push({ ground: true, r0, r1, col });
            out.shapes.push(put(i, A.concat(B)));
          }
          return out;
        }
        if (o.k === 'o' || o.k === 'b') {
          const rm = r0 > 0 || n > 1 ? (r0 + r1) / 2 : 0, z = Math.min(100, o.z) / 100, room = n > 1 ? rm * Math.sin(step * (o.k === 'b' ? 0.7 : 1)) : Infinity, r = Math.min(rm ? w / 2 : r1, room) * z;
          const one = (x, y, q, sign) => { out.circles.push({ x, y, r: q, col: sign, line: true }); if (o.d === 'c') for (let j = 1; j <= o.m; j++) out.circles.push({ x, y, r: q * (1 - j / (o.m + 1)), col: j === 1 && second !== '0' ? second : '0', line: true, thin: true }); if (o.d === 'd') out.circles.push({ x, y, r: q * 0.3, col: second, line: true, thin: true }); };
          const small = o.k === 'b' && n > 1 ? Math.min(2 * rm * Math.sin(step / 2) - r, r * 0.6) : 0;
          for (let i = 0; i < n; i++) {
            const p = xy([rm, start + 2 * step * i]); one(p[0], p[1], r, o.d === '0' && second !== '0' && i % 2 && o.k === 'o' ? second : col);
            if (small > 0.05) {
              const q = xy([rm, start + 2 * step * i + step]); out.circles.push({ x: q[0], y: q[1], r: small, col: second !== '0' ? second : col, line: true });
              // the thread between a large bead and a small one
              const a = 2 * Math.asin(r / (2 * rm)), b = 2 * Math.asin(small / (2 * rm)); if (step - a - b > 1e-4) { stroke(put(i, arcPts(rm, a, step - b))); stroke(put(i, arcPts(rm, -a, b - step))); }
            }
          }
          return out;
        }
        if (o.k === 'w') {
          const rm = (r0 + r1) / 2, amp = w / 2 * Math.min(100, o.z) / 100, per = 24, all = n * per, wave = sign => { const pts = []; for (let i = 0; i < all; i++) { const a = i / per * 2 * step; pts.push(xy([rm + sign * amp * (i % (per / 2) === 0 ? 0 : Math.sin(n * a)), start + a])); } return pts; }, two = o.m > 1;
          const one = wave(1), low = r0 > 0 ? ringPts(r0) : null;
          if (!two) { if (col !== '0') out.fills.push({ pts: one, col, hole: low }); if (second !== '0') out.fills.push({ pts: ringPts(r1), col: second, hole: one }); stroke(one, true); out.shapes.push(one); }
          else {
            const other = wave(-1); stroke(one, true); stroke(other, true);
            for (let i = 0; i < 2 * n; i++) { const pts = []; for (let j = 0; j <= per / 2; j++) pts.push(one[(i * per / 2 + j) % all]); for (let j = per / 2 - 1; j > 0; j--) pts.push(other[(i * per / 2 + j) % all]); fill(pts, second !== '0' && i % 2 ? second : col); out.shapes.push(pts); }
            if (o.d === 'd') for (let i = 0; i < 2 * n; i++) { const p = xy([rm, start + (i + 0.5) * step]); out.circles.push({ x: p[0], y: p[1], r: Math.min(amp, rm * step / 2) * 0.35, col: '0', line: true, thin: true }); }
          }
          return out;
        }
        if (o.k === 'a') {
          const span = Math.min(o.m, Math.max(1, Math.floor((n - 1) / 2))), half = span * step, per = 12 * span, arch = [];
          for (let j = 0; j <= 2 * per; j++) { const a = -half + half * j / per, x = j === 0 || j === 2 * per ? 1 : Math.abs(a / half); arch.push([r0 + w * Math.sqrt(Math.max(0, 1 - x * x)), a]); }
          // even steps in the angle leave the feet rough: a few points more there
          const more = from => [0.02, 0.06, 0.12, 0.2].map(u => { const x = 1 - u / span / 6; return [r0 + w * Math.sqrt(1 - x * x), from * half * x]; });
          const line = arch.slice(0, 1).concat(more(-1), arch.slice(1, -1), more(1).reverse(), arch.slice(-1)).sort((p, q) => p[1] - q[1]);
          const foot = arcPts(r0, half, -half).slice(1, -1), body = line.concat(foot);
          for (let i = 0; i < n; i++) { fill(put(i, body), col); out.shapes.push(put(i, body)); }
          if (second !== '0' && span > 1) { const part = line.filter(p => p[1] >= step - 1e-9), high = part.map(p => [p[0], 2 * step - p[1]]).reverse(), lens = high.concat(part.slice(1)), base = arcPts(r0, half, 2 * step - half).slice(1, -1); for (let i = 0; i < n; i++) fill(put(i, lens.concat(base)), second); }
          for (let i = 0; i < n; i++) stroke(put(i, line));
          return out;
        }
        if (o.k === 'v') {
          const rm = (r0 + r1) / 2, e = o.lean * DEG, ce = Math.cos(e), se = Math.abs(Math.sin(e));
          let L = 2 * (Math.sqrt(rm * rm * ce * ce + r1 * r1 - rm * rm) - rm * ce);
          if (r0 > 0) { const disc = rm * rm * ce * ce - (rm * rm - r0 * r0); if (disc >= 0) L = Math.min(L, 2 * (rm * ce - Math.sqrt(disc))); }
          const chord = 2 * rm * Math.sin(step); if (se > 0.05) L = Math.min(L, Math.max(chord / se * 0.98, w * 0.2));
          L *= 0.995;
          const shape = profile(Object.assign({}, o, { k: 'p' }), 0), most = Math.min(L * 0.3, chord * ce * 0.5) * Math.min(100, o.z) / 100;
          let wide = most;
          const place = (i, x, y) => { const a = start + 2 * step * i, co = Math.cos(e), si = Math.sin(e), u = (x - 0.5) * L, px = rm + u * co - y * si, py = u * si + y * co; return [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)]; };
          // neighbours lean towards each other in a small ring: slimmer, and in the end shorter, until they are clear of each other
          const leaf = i => shape.map(([x, v]) => place(i, x, v * wide)).concat(shape.map(([x, v]) => place(i, x, -v * wide)).reverse().slice(1, -1));
          for (let k = 0; k < 40 && (meets(leaf(0), leaf(1)) || leaf(0).some(p => { const d = Math.hypot(p[0], p[1]); return d < r0 - 0.01 || d > r1 + 0.01; })); k++) { if (wide > most * 0.45) wide *= 0.93; else { L *= 0.95; wide *= 0.95; } }
          const at = x => widthAt(shape, x) * wide, top = shape.map(([x, v]) => [x, v * wide]);
          for (let i = 0; i < n; i++) {
            const A = top.map(p => place(i, p[0], p[1])), B = top.map(p => place(i, p[0], -p[1])).reverse(), body = A.concat(B.slice(1, -1));
            if (o.d === 'h') { fill(A, colour(i, 0)); fill(B, colour(i, 1)); } else fill(body, colour(i));
            stroke(body, true); out.shapes.push(body);
            if ('mvh'.includes(o.d)) stroke([place(i, 0, 0), place(i, 1, 0)], false, true);
            if (o.d === 'v') for (let j = 1; j <= o.m; j++) { const x = j / (o.m + 1) * 0.8, far = Math.min(0.97, x + 0.16); [1, -1].forEach(up => stroke([place(i, x, 0), place(i, far, up * at(far))], false, true)); }
            if (o.d === 'c') for (let j = 1; j <= o.m; j++) { const q = 1 - j / (o.m + 1), mid = o.belly / 100, inn = up => top.map(p => place(i, mid + (p[0] - mid) * q, up * p[1] * q)); stroke(inn(1).concat(inn(-1).reverse().slice(1, -1)), true, true); }
            if (o.d === 'd') { const p = place(i, o.belly / 100, 0); out.circles.push({ x: p[0], y: p[1], r: wide * 0.5, col: '0', line: true, thin: true }); }
            if (o.d === 'b') for (let j = 1; j <= o.m; j++) { const x = j / (o.m + 1); stroke([place(i, x, at(x)), place(i, x, -at(x))], false, true); }
          }
          return out;
        }
        // petals, lotus, triangles, scallops and stars: one side, its mirror image, and what the neighbours cover
        const S = side(o, r0, r1, step), base = S.base, petals = 'prl'.includes(o.k), lap = petals || o.k === 't' ? o.lap : 'n', wide = Math.max(...S.pts.map(p => p[1]));
        const over = wide > step + 1e-9 && lap !== 'n', up = over ? cut(S.pts, step, lap === 'm' ? 'stop' : 'fold') : { pts: S.pts, own: [S.pts] }, low = over && lap === 'm' ? up : { pts: S.pts, own: [S.pts] };
        if (o.k === 'g' && base > r0 + 1e-6) out.circles.push({ x: 0, y: 0, r: base, col: '0', line: true });
        const footLine = !(inner && Math.abs(base - r0) < 1e-6) && !(o.k === 'g' && base > r0 + 1e-6);
        if (o.back && petals) {
          const m = step / 2, B = cut(S.pts, m, 'fold');
          let from = 0; B.pts.forEach((p, i) => { if (p[1] <= 1e-9 && i < B.pts.length - 1) from = i; });
          let edge = B.pts.slice(from);
          // the fold passes the middle line between two points: put the point on it
          if (from > 0 && edge[0][1] < 0 && edge[1]) { const a = xy(edge[0]), b = xy(edge[1]), t = a[1] / (a[1] - b[1]); edge[0] = [a[0] + (b[0] - a[0]) * t, 0]; }
          const first = edge[0][0], own = B.own.map(part => part.filter(p => p[0] >= first - 1e-9)).filter(part => part.length > 1);
          for (let i = 0; i < n; i++) {
            const mv = pts => pts.map(p => xy(p, start + 2 * step * i + step)), body = edge.concat(flip(edge).reverse().slice(1), edge[0][1] > 1e-9 ? arcPts(base, -edge[0][1], edge[0][1]).slice(1, -1) : []);
            fill(mv(body), second !== '0' ? second : col); out.shapes.push(clean(mv(body)));
            own.forEach(part => { stroke(mv(part)); stroke(mv(flip(part))); });
            if ('mvh'.includes(o.d)) stroke(mv([edge[0][1] > 1e-9 ? [base, 0] : edge[0], [r1, 0]]), false, true);
            if (edge[0][1] > 1e-9 && footLine) stroke(mv(arcPts(base, -edge[0][1], edge[0][1])));
          }
        }
        const A = up.pts, Bq = low.pts, body = A.concat(flip(Bq).reverse().slice(1)), feet = [A[0][1], Bq[0][1]], foot = base > 1e-6 && feet[0] + feet[1] > 1e-9 ? arcPts(base, -feet[1], feet[0]) : null;
        const whole = foot ? body.concat(foot.slice(1, -1)) : body;
        // one shape as it is before its neighbours cover it
        out.first = clean(put(0, S.pts.concat(flip(S.pts).reverse().slice(1), S.pts[0][1] > 1e-9 && base > 1e-6 ? arcPts(base, -S.pts[0][1], S.pts[0][1]).slice(1, -1) : [])));
        const oneBody = o.k === 's' && o.d === '0' && second === '0';
        if (oneBody) {
          const star = []; for (let i = 0; i < n; i++) star.push(xy([S.valley, start + 2 * step * i - step]), xy([r1, start + 2 * step * i]));
          if (col !== '0') out.fills.push({ pts: star, col, hole: r0 > 0 ? ringPts(r0) : null }); stroke(star, true); out.shapes.push(star);
          if (r0 > 0 && !inner) out.circles.push({ x: 0, y: 0, r: r0, col: '0', line: true });
          return out;
        }
        const vis = r => Math.min(widthAt(S.pts, r), over ? (lap === 'm' ? step : Math.max(0, 2 * step - widthAt(S.pts, r))) : Infinity);
        const clear = over ? (lap === 'm' ? step : 2 * step - wide) : Infinity, calm = r => Math.min(widthAt(S.pts, r), clear);
        // the widest place, for a dot or a smaller copy
        let belly = S.pts[0]; S.pts.forEach(p => { if (Math.min(p[1], step) * p[0] > Math.min(belly[1], step) * belly[0] + 1e-9) belly = p; });
        const mid = o.k === 't' ? base + (r1 - base) * 0.36 : o.k === 's' ? base + (r1 - base) * 0.45 : o.k === 'g' ? base + (r1 - base) * 0.42 : belly[0];
        for (let i = 0; i < n; i++) {
          const mv = pts => put(i, pts);
          if (o.d === 'h') { const cutFoot = (a, b) => (foot ? arcPts(base, a, b).slice(1) : []); fill(mv(A.concat(foot ? cutFoot(0, feet[0]).slice(0, -1).length ? arcPts(base, 0, feet[0]).slice(0, -1) : [[base, 0]] : [])), colour(i, 0)); fill(mv(flip(Bq).concat(foot ? arcPts(base, 0, -feet[1]).slice(0, -1) : [])), colour(i, 1)); }
          else fill(mv(whole), colour(i));
          out.shapes.push(clean(mv(whole)));
          if (o.k === 's') { stroke(mv(S.pts.slice(r0 > 0 ? 1 : 1))); stroke(mv(flip(S.pts.slice(1)))); if (S.valley > r0 + 1e-6) stroke(mv([[r0, step], [S.valley, step]])); }
          else if (!over && !foot) stroke(mv(whole), true);
          else if (!over && footLine) stroke(mv(whole), true);
          else if (!over) stroke(mv(flip(Bq).slice().concat(A.slice().reverse().slice(1))));
          else {
            if (lap === 'm') { up.own.forEach(part => { stroke(mv(part)); stroke(mv(flip(part))); }); const on = A.filter(p => Math.abs(p[1] - step) < 1e-9); if (on.length > 1) stroke(mv([on[0], on[on.length - 1]])); }
            else { stroke(mv(flip(S.pts))); up.own.forEach(part => stroke(mv(part))); }
            if (foot && footLine) stroke(mv(foot));
          }
          if (o.k === 's' && r0 > 0 && !inner && i === 0) out.circles.push({ x: 0, y: 0, r: r0, col: '0', line: true });
          // inner detail, always inside what is seen of the shape
          if ('mvh'.includes(o.d)) stroke(mv([[base, 0], [r1, 0]]), false, true);
          if (o.d === 'v') for (let j = 1; j <= o.m; j++) {
            const from = base + (r1 - base) * (j - 0.4) / (o.m + 0.8) * 0.85, r = Math.min(r1 * 0.999, from + (r1 - base) * 0.14);
            stroke(mv([[from, 0], [r, vis(r)]]), false, true); stroke(mv([[from, 0], [r, -(over && lap === 'm' ? vis(r) : widthAt(S.pts, r))]]), false, true);
          }
          if (o.d === 'b') for (let j = 1; j <= o.m; j++) { const r = base + (r1 - base) * j / (o.m + 1); stroke(mv(arcPts(r, -(over && lap === 'm' ? vis(r) : widthAt(S.pts, r)), vis(r))), false, true); }
          if (o.d === 'c') for (let j = 1; j <= o.m; j++) {
            const q = 1 - j / (o.m + 1) * 0.9, line = []; for (let u = 0; u <= 28; u++) { const r = base + (r1 - base) * (0.5 - 0.5 * Math.cos(u / 28 * Math.PI)), r2 = mid + (r - mid) * q; line.push([r2, Math.min(q * calm(r), 0.94 * calm(r2))]); }
            stroke(mv(line.concat(flip(line).reverse())), true, true);
          }
          if (o.d === 'd') { let r = Infinity; for (let u = 0; u <= 24; u++) { const q = base + (r1 - base) * u / 24, a = vis(q), p = xy([q, a]); r = Math.min(r, Math.hypot(p[0] - mid, p[1])); } r = Math.min(r, mid - base, r1 - mid) * 0.55; const p = mv([[mid, 0]])[0]; if (r > 0.05) out.circles.push({ x: p[0], y: p[1], r, col: '0', line: true, thin: true }); }
        }
        return out;
      }
      return { KINDS, NAMES, STD, ringRead, ringWrite, ringsRead, ringsWrite, fit, spread, radii, side, cut, parts, xy, within, meets };
    })();

    {
      const M = sacMandala, ID = 'mandala-builder', kindName = k => (M.KINDS.find(o => o[0] === k) || M.KINDS[0])[1];
      const START = [
        ['Lotus', 'o1,8,,1;l8,30,,4,0,3,,120,,1;x,4,,1;l16,28,,4,m,3,,110,,1;b32,8,,1,,3;g16,22,,7,c,,c,,,,,60,1'],
        ['Rose window', 'o1,10,,1,c;r8,30,,6,d,,,100;x,4,,1;o16,14,,3,c;a16,22,,7,,6,,,,,,,2;x,4,,1;g32,16,,6,d,,,,,,,70'],
        ['Sun with rays', 'o1,16,,1,c,,,,,,,,2;t16,18,,2,,,c;b32,8,,1;s24,40,,1,h,2,c,,,,,70;x,4,,2;w36,14,,2,,,c,,,,,,1'],
        ['Daisy', 'o1,14,,1,c,,,,,,,,3;r12,36,,d,m,,,,,,20,65;x,4,,9;v24,20,,9,m,,,90,,,,,,35;g24,26,,4,,,,,,,,55'],
        ['Star', 's6,32,,1,h,b,,,,,,60;x,4,,b;t12,16,,3,,,c;s12,28,,6,h,7,,,,,,75;b24,8,,1;x,12,,b'],
        ['Leaf wreath', 'o6,14,,3;x,3,,b;v12,22,,9,v,,,,,,,,3,30;x,3,,b;v20,20,,a,m,,,,,,,,,-45;x,3,,b;l20,35,,9,m,a,,120,,1'],
        ['Waves', 'o1,10,,8;w8,16,,7,,8;x,3,,6;w16,20,,7,,6,c,,,,,,1;x,3,,6;w16,22,,8,,7,,,,,,,2;x,3,,6;g32,23,,7,c,,,,,,,60,1'],
        ['Beads and lace', 'o1,12,,4,c;b12,12,,5,,1;a12,20,,4,,5,,,,,,,2;b24,8,,1,,5;a24,24,,7,,6,,,,,,,3;o48,6,,1;g24,18,,5,d,,,,,,,75'],
        ['Overlapping petals', 'p6,30,,3,v,4,c,150,,,,55,3;x,3,,b;p12,27,,2,m,1,c,150,,,,55;x,3,,b;p18,37,,1,m,c,b,150,,,,60'],
        ['Twelve parts', 'x12,18,,1,b,c,,,,,,,,0;p12,26,,8,c,,,,,,30,45,1;x24,8,,6,b,c,,,,,,,,100;r12,26,,7,c,8,,115,,1,,,1;x48,8,,1,b,6,,,,,,,,0;t24,14,,b,,,c'],
        ['Blank, simple', 'o1,14;r8,36,,,c,,,,,,,60,1;x,6;p16,44,,,c,,,100,,1,,,1'],
        ['Blank, fine', 'o1,8,,,c;l8,22,,,v,,,115,,1;b24,6;t24,10,,,d;p12,22,,,c,,,140,m,,,,2;a36,12,,,,,,,,,,,3;v36,10,,,m;g36,10,,,d,,,,,,,70']
      ];
      START.forEach(row => { row[1] = M.ringsWrite(M.spread(M.ringsRead(row[1]))); });
      const petal = P => 'prl'.includes(P.k), shaped = P => !'wax'.includes(P.k);
      // The settings of one ring
      const RING = [
        gS('k', 'Kind of ring', 'p', M.KINDS, { tip: 'What this ring is made of.' }),
        gR('n', 'How many', 12, 1, 72, 1, { on: P => P.k !== 'x' || P.d === 'b' || P.c2 !== '0', tip: 'How often the shape stands in the ring. Numbers that divide each other, such as 8, 16 and 32, look calm together.' }),
        gR('w', 'Width of the ring (%)', 20, 2, 98, 0.5, { tip: 'Compared with the radius of the whole. When there is no room left, the rings further out become narrower.' }),
        gR('t', 'Turn (% of one step)', 0, 0, 100, 5, { tip: 'At 50 each shape stands exactly between two shapes of a ring with the same number.' }),
        gS('c', 'Colour', '0', sacColOpts(['0', 'None']), { tip: 'The colour of the shapes.' }),
        gS('c2', 'Second colour', '0', sacColOpts(['0', 'None']), { tip: 'For the back row, for one half of split shapes, or for the small beads. In other rings every second shape gets it.' }),
        gS('d', 'Inside the shapes', '0', [['0', 'Nothing'], ['c', 'Smaller copies'], ['m', 'Middle line'], ['v', 'Veins'], ['h', 'Two halves'], ['d', 'A dot'], ['b', 'Cross lines']], { on: P => P.k !== 'a', tip: 'Fine lines inside each shape. Dots and beads can have copies or a dot; a band can have cross lines.' }),
        gS('g', 'Ground colour', '0', sacColOpts(['0', 'None']), { adv: true, tip: 'The colour behind the shapes of this ring.' }),
        gR('z', 'Size of the shapes (%)', 100, 20, 180, 5, { adv: true, on: P => !'sgax'.includes(P.k), tip: 'At 100 petals just touch each other. Above 100 petals and triangles overlap; other shapes stop at 100.' }),
        gS('lap', 'Where they overlap', 'o', [['o', 'Each lies on the one before'], ['m', 'They end where they meet'], ['n', 'See-through, all lines shown']], { adv: true, on: P => (petal(P) || P.k === 't') && P.z > 100, tip: 'What happens to petals or triangles larger than 100 %.' }),
        gB('back', 'A second row behind', false, { adv: true, on: petal, tip: 'Petals of the same shape look out between the front ones.' }),
        gR('foot', 'Width at the foot (%)', 0, 0, 100, 5, { adv: true, on: petal, tip: 'At 0 a petal starts from a point. Higher values let it stand broad on the ring below.' }),
        gR('belly', 'Fullest part, or depth (%)', 50, 15, 85, 5, { adv: true, on: P => petal(P) || 'vsg'.includes(P.k), tip: 'For petals and leaves: where they are widest, from the foot outwards. For stars and scallops: how deep they are cut.' }),
        gR('m', 'Number of fine lines, or span', 2, 1, 6, 1, { adv: true, on: P => 'aw'.includes(P.k) || 'cvb'.includes(P.d), tip: 'How many copies, veins or cross lines. For interlaced arcs: how many steps one arc spans. For waves: 1 is a single wave, more is double.' }),
        gR('lean', 'Lean', 40, -80, 80, 5, { adv: true, on: P => P.k === 'v' || (P.k === 'x' && P.d === 'b'), tip: 'How far leaves, or the cross lines of a band, lean over. 0 is straight outwards.' }),
        gB('edge', 'Circle at its outer edge', true, { adv: true, tip: 'Draws the circle round this ring. Closed rings are easier to colour and to cut.' })
      ];
      sacMandala.RING = RING; sacMandala.START = START;
      const cur = P => Math.max(0, Math.min(M.ringsRead(P.rings).length - 1, parseInt(P.ring, 10) || 0));
      let box = null, seen = '', over = -1;
      defGen({
        id: ID, group: 'Pattern generators', lib: 'Mandalas', name: 'Mandala Builder', subtitle: 'Ring after ring of petals, stars, dots, leaves and more',
        blurb: 'Begin with a ready one or with a single ring. Click a ring in the drawing to change it, and drag its outer edge to make it wider or narrower. All shapes are closed, ready to colour or to cut.',
        params: [
          gP('Ready beginnings', START.map(([label, rings]) => ({ label, set: { rings, ring: '0' } })), { tip: 'Puts a whole mandala in the place of the present one. Undo brings the old one back.' }),
          gB('col', 'Colours', true, { tip: 'Switch the colours off to get a blank mandala for colouring by hand. The chosen colours are kept.' }),
          gR('lines', 'Thickness of the fine lines (×)', 0.6, 0.3, 1, 0.05, { tip: 'The lines inside the shapes, compared with the outlines.' }),
          gR('twist', 'Turn each ring further (°)', 0, -30, 30, 0.5, { adv: true, tip: 'Turns every ring by this angle from the one inside it, so that the whole seems to swirl.' }),
          gR('hole', 'Middle left open (%)', 0, 0, 40, 1, { adv: true, tip: 'Leaves a round space in the middle, for a name, a picture or a clock. All rings move outwards.' }),
          gR('rim', 'Extra circles round the edge', 1, 0, 3, 1, { adv: true, tip: 'Closes the mandala with one or more circles.' }),
          gB('axes', 'Keep the axes', false, { adv: true, tip: 'Keeps the thin lines from the centre in the finished drawing.' }),
          gD('rings', START[0][1]), gD('ring', '1')
        ],
        steps: [['Axes', 'Draw a circle and divide it by lines through the centre.'], ['Rings', 'Draw a circle for the edge of each ring.'], ['Divisions', 'Divide each ring into its own number of equal parts.'], ['One of each', 'Draw one shape in each ring, with its place and turn.'], ['Finished', 'Repeat every shape round its ring, then ink and colour.']],
        summary: P => { const list = M.ringsRead(P.rings); return `${list.length} rings, up to ${Math.max(...list.map(o => o.n))} shapes in a ring`; },
        draw(h, P, st) {
          const c = h.c, s = h.s, { list, size, spots, total } = layout(P, h.R);
          if (st < 4 || P.axes) { h.guide(st < 4 ? 0.7 : 0.5, [4, 3]); const axes = Math.min(24, Math.max(...list.map(o => o.n))); for (let i = 0; i < axes; i++) { const a = i * TAU / axes - Math.PI / 2; h.line(0, 0, total * Math.cos(a), total * Math.sin(a)); } }
          if (st === 0) { h.ink(1.5).circle(0, 0, total); h.dots([[0, 0]], 0.5); return ''; }
          if (st < 4) { h.ink(1.3); spots.forEach(r => h.circle(0, 0, r[1])); if (size.hole > 0) h.circle(0, 0, size.hole); }
          if (st === 1) return '';
          if (st < 4) h.guide(0.9, []);
          if (st < 4) list.forEach((o, i) => { const [r0, r1] = spots[i], step = TAU / o.n, start = -Math.PI / 2 + o.t / 100 * step + i * P.twist * DEG; if (o.n > 1) h.lines(Array.from({ length: o.n }, (v, j) => { const a = start + j * step; return [r0 * Math.cos(a), r0 * Math.sin(a), r1 * Math.cos(a), r1 * Math.sin(a)]; })); });
          if (st === 2) return '';
          const trace = pts => pts.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s)));
          list.forEach((o, i) => {
            const [r0, r1] = spots[i], G = M.parts(o, r0, r1, i * P.twist * DEG, i > 0 ? !!list[i - 1].edge : size.hole > 0);
            if (st === 3) { h.ink(1.8); if (G.first || G.shapes.length) h.poly(G.first || G.shapes[0], true); else if (G.circles.length) h.circle(G.circles[0].x, G.circles[0].y, G.circles[0].r); return; }
            if (P.col) G.fills.forEach(f => {
              c.globalAlpha = 1; c.fillStyle = sacCol(f.col); if (!sacCol(f.col)) return; c.beginPath();
              if (f.ground) { c.moveTo(f.r1 * s, 0); c.arc(0, 0, f.r1 * s, 0, TAU); c.closePath(); if (f.r0 > 0) { c.moveTo(f.r0 * s, 0); c.arc(0, 0, f.r0 * s, 0, -TAU, true); c.closePath(); } }
              else { trace(f.pts); c.closePath(); if (f.hole) { trace(f.hole.slice().reverse()); c.closePath(); } }
              c.fill();
            });
            if (P.col) G.circles.forEach(q => { if (sacCol(q.col)) h.fillCircle(q.x, q.y, q.r, sacCol(q.col)); });
            const pen = thin => h.ink(1.4 * (thin ? P.lines : 1));
            pen(false); G.lines.filter(q => !q.thin).forEach(q => h.poly(q.pts, q.closed)); G.circles.filter(q => !q.thin).forEach(q => h.circle(q.x, q.y, q.r));
            pen(true); G.lines.filter(q => q.thin).forEach(q => h.poly(q.pts, q.closed)); G.circles.filter(q => q.thin).forEach(q => h.circle(q.x, q.y, q.r));
            if (o.edge && !(i === list.length - 1 && size.rims.length)) h.ink(1.4).circle(0, 0, r1);
          });
          if (st < 4) return '';
          h.ink(1.6); if (size.hole > 0) h.circle(0, 0, size.hole); size.rims.forEach(r => h.circle(0, 0, r));
          return '';
        },
        pointer: {
          cursor: p => { const P = gxParams(ID); return edgeAt(p, P) >= 0 ? (Math.abs(p[0]) > Math.abs(p[1]) ? 'ew-resize' : 'ns-resize') : ringAt(p, P) >= 0 ? 'pointer' : ''; },
          down(p, P, ev) {
            const e = edgeAt(p, P, ev && ev.pointerType === 'touch'), i = ringAt(p, P);
            if (e < 0 && i < 0) return false;
            M.drag = { edge: e, pick: i < 0 ? e : i, from: p, moved: false, before: P.rings };
            return true;
          },
          move(p, P) {
            const g = M.drag; if (!g) return;
            if (!g.moved && Math.hypot(p[0] - g.from[0], p[1] - g.from[1]) < 0.6) return;
            if (g.edge < 0) return;
            g.moved = true;
            const list = M.ringsRead(g.before), { size } = layout(P, state.baseRadiusMM || 45), inner = list.slice(0, g.edge).reduce((sum, o) => sum + o.w, 0), at = (Math.hypot(p[0], p[1]) - size.hole) / (size.R - size.hole) * 100;
            list[g.edge].w = Math.max(2, Math.min(100 - inner - 2 * (list.length - 1 - g.edge), Math.round((at - inner) * 2) / 2));
            put({ rings: M.ringsWrite(M.fit(list, g.edge)), ring: String(g.edge) });
          },
          up(p, P) { const g = M.drag; M.drag = null; if (!g) return; if (g.moved) sacRemember('mandala', g.before); else put({ ring: String(g.pick) }); refresh(); updateHUD(); },
          hover(p, P) { const e = edgeAt(p, P); if (e !== over) { over = e; requestRedraw(); } },
          overlay(h, P) {
            const { spots } = layout(P, h.R), i = cur(P), c = h.c, ring = (r, w) => { c.strokeStyle = '#1d6fd1'; c.lineWidth = w; h.circle(0, 0, r); };
            c.globalAlpha = 0.85; c.setLineDash([6, 4]); if (spots[i][0] > 0) ring(spots[i][0], 1.4); ring(spots[i][1], 1.8);
            c.setLineDash([]); if (over >= 0 && spots[over]) ring(spots[over][1], 3);
            [0, 1, 2, 3].forEach(k => { const a = k * Math.PI / 2 + Math.PI / 4, x = spots[i][1] * Math.cos(a) * h.s, y = spots[i][1] * Math.sin(a) * h.s; c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.strokeStyle = '#1d6fd1'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); c.stroke(); });
          }
        },
        panel(host) {
          box = document.createElement('div'); box.className = 'space-y-2 border-b border-amber-500/20 pb-3';
          const adv = host.querySelector && host.querySelector('details'); if (adv && adv.parentNode === host) host.insertBefore(box, adv); else host.appendChild(box);
          if (!host.__sacM) { host.__sacM = true; ['click', 'change'].forEach(kind => host.addEventListener(kind, () => { if (state.generators.activeId === ID && gxParams(ID).rings !== seen) { if (seen && !SAC_UNDO.quiet) sacRemember('mandala', seen); refresh(); } })); }
          refresh();
        }
      });
      // Where everything stands: the rings with their radii in mm, the open middle, the circles round the edge
      function layout(P, R) {
        const list = M.fit(M.ringsRead(P.rings)), gap = 0.028 * R, m = P.rim, own = R - Math.max(0, m - 1) * gap, hole = P.hole / 100 * own;
        const spots = M.radii(list, own - hole).map(r => [r[0] + hole, r[1] + hole]), last = spots[spots.length - 1][1];
        const rims = Array.from({ length: m }, (v, i) => last + i * gap);
        return { list, spots, size: { R: own, hole, rims }, total: rims.length ? rims[rims.length - 1] : last };
      }
      M.layout = layout;
      function ringAt(p, P) { const { spots } = layout(P, state.baseRadiusMM || 45), d = Math.hypot(p[0], p[1]); return spots.findIndex(r => d >= r[0] && d <= r[1]); }
      function edgeAt(p, P, finger) {
        const { spots } = layout(P, state.baseRadiusMM || 45), d = Math.hypot(p[0], p[1]), view = drawingView(), near = (finger ? 16 : 7) / (view ? view.scale : 6), i = cur(P);
        const dist = spots.map((r, j) => Math.abs(d - r[1]) - (j === i ? near * 0.3 : 0)); let best = 0; dist.forEach((v, j) => { if (v < dist[best]) best = j; });
        // in a narrow ring the middle still chooses it
        return dist[best] < Math.min(near, Math.max(1, (spots[best][1] - spots[best][0]) * 0.45)) ? best : -1;
      }
      M.ringAt = ringAt; M.edgeAt = edgeAt;
      function put(vals) { state.generators.ext[ID] = Object.assign({}, state.generators.ext[ID], vals); if (vals.rings !== undefined) seen = vals.rings; requestRedraw(); }
      function change(list, ring) { const P = gxParams(ID); sacRemember('mandala', P.rings); put({ rings: M.ringsWrite(list), ring: String(Math.max(0, Math.min(list.length - 1, ring))) }); updateHUD(); refresh(); }
      // Another mandala by chance: it follows from the present one, so the same steps always give the same result
      function byChance(text) {
        let seed = 7; for (const sign of text) seed = (seed * 31 + sign.charCodeAt(0)) >>> 0;
        const rnd = makeRng(seed), pick = list => list[Math.floor(rnd() * list.length)], n = pick([6, 8, 8, 10, 12, 12, 16]), sets = pick([['1', '3', '6', 'c'], ['8', '7', '1', 'c'], ['5', '4', '1', 'd'], ['9', 'a', '1', 'c'], ['2', '1', 'b', 'c'], ['6', '7', '4', 'd']]), out = ['o1,' + (8 + Math.floor(rnd() * 8)) + ',,' + sets[2] + ',c'], many = 4 + Math.floor(rnd() * 3); let k = n, had = '';
        for (let i = 0; i < many; i++) {
          if (i && k < 40 && rnd() < 0.5) k *= 2;
          let kind = pick('prlvstgawob'.split('')); if (kind === had) kind = 'l'; had = kind;
          const o = Object.assign({}, M.STD, { k: kind, n: 'st'.includes(kind) || k < 40 ? k : k / 2, w: 'ob'.includes(kind) ? 7 + rnd() * 5 : 14 + rnd() * 16, t: pick([0, 0, 50]), c: pick(sets.slice(0, 3)), d: pick(['0', 'c', 'm', 'v', 'h', 'd']), m: pick([1, 2, 2, 3]), belly: pick([45, 55, 65]) });
          if (kind === 'h' || o.d === 'h' || rnd() < 0.4) o.c2 = pick(sets.filter(sign => sign !== o.c));
          if ('prl'.includes(kind)) { o.z = pick([100, 100, 120, 140]); o.back = pick([0, 1]); }
          out.push(M.ringWrite(o)); if (rnd() < 0.5) out.push('x,3,,' + pick(sets));
        }
        const list = M.spread(M.ringsRead(out.join(';')));
        // few shapes in a narrow ring far out would be broad and flat: more of them there
        let r = 0; list.forEach(o => { const mid = r + o.w / 2; r += o.w; if (!'obx'.includes(o.k)) while (o.n < 40 && TAU * mid / o.n > 1.7 * o.w) o.n *= 2; });
        return M.ringsWrite(list);
      }
      M.byChance = byChance;
      I18N.onChange(() => refresh());   // lists and headings hold ready sentences: write them again in the new language
      function refresh() {
        if (!box) return;
        const P = gxParams(ID), list = M.fit(M.ringsRead(P.rings)), i = cur(P), keep = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.sac : '';
        seen = P.rings; box.innerHTML = '';
        sacHead(box, 'The rings, from the centre outwards');
        const rows = document.createElement('div'); rows.className = 'space-y-1'; rows.setAttribute('role', 'group'); rows.setAttribute('aria-label', 'The rings, from the centre outwards');
        list.forEach((o, j) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn w-full py-1 px-2 rounded text-[11px] font-mono-tech'; b.style.textAlign = 'left'; b.dataset.sac = 'ring' + j;
          const dot = document.createElement('span'); dot.style.cssText = 'display:inline-flex;width:10px;height:10px;border-radius:50%;margin-right:6px;border:1px solid #a98b4d'; dot.style.background = sacCol(o.c) || 'transparent';
          const words = document.createElement('span'); words.textContent = o.k === 'x' && o.d === '0' && o.c2 === '0' ? I18N.T('{1}. {2}', j + 1, I18N.T(kindName(o.k))) : I18N.T('{1}. {2}, {3}', j + 1, I18N.T(kindName(o.k)), o.n);
          b.append(dot, words); b.setAttribute('aria-pressed', String(j === i)); if (j === i) { b.style.outline = '2px solid #6fb0ff'; }
          b.addEventListener('click', () => { put({ ring: String(j) }); refresh(); }); rows.appendChild(b);
        });
        box.appendChild(rows);
        const full = list.length >= 16, move = by => { const q = list.slice(), one = q.splice(i, 1)[0]; q.splice(i + by, 0, one); change(q, i + by); };
        const extra = o => { const q = list.slice(); const room = 100 - q.reduce((sum, v) => sum + v.w, 0); q.splice(i + 1, 0, Object.assign({}, o, { w: room >= 8 ? Math.min(o.w, Math.floor(room)) : o.w })); change(M.fit(q), i + 1); };
        sacButtons(box, [
          ['Add a ring', 'Puts a new ring outside the chosen one. When there is no room, all rings become a little narrower', () => extra(Object.assign({}, M.STD, { n: list[i].n > 2 ? list[i].n : 12, w: 14, c: list[i].c })), full],
          ['Copy', 'Puts a copy of the chosen ring outside it', () => extra(list[i]), full],
          ['Move inwards', 'Changes places with the ring inside it', () => move(-1), i === 0],
          ['Move outwards', 'Changes places with the ring outside it', () => move(1), i === list.length - 1],
          ['Remove', 'Takes the chosen ring away', () => { const q = list.slice(); q.splice(i, 1); change(q, i - 1); }, list.length < 2],
          ['Fill the size', 'Makes all rings wider or narrower together, so that they reach the edge', () => change(M.spread(list.slice()), i)],
          ['By chance', 'Makes a new mandala from the present one by chance', () => change(M.ringsRead(byChance(P.rings)), 1)],
          ['Only one ring', 'Takes all rings away except the chosen one. Undo brings them back', () => change([list[i]], 0), list.length < 2],
          ['Undo', 'Takes back the last change of the rings', () => { if (SAC_UNDO.mandala.length) put({ rings: SAC_UNDO.mandala.pop() }); updateHUD(); refresh(); }, !SAC_UNDO.mandala.length]
        ]);
        sacHead(box, I18N.T('Ring {1}', i + 1));
        const own = document.createElement('div'); own.className = 'space-y-2'; box.appendChild(own);
        let before = P.rings, timer = 0;
        const api = {
          get: () => { const Q = gxParams(ID), all = M.fit(M.ringsRead(Q.rings)), o = Object.assign({}, all[cur(Q)]); o.back = !!o.back; o.edge = !!o.edge; return o; },
          set: vals => {
            const Q = gxParams(ID), all = M.fit(M.ringsRead(Q.rings)), at = cur(Q), o = all[at]; Object.assign(o, vals); o.back = o.back ? 1 : 0; o.edge = o.edge ? 1 : 0;
            if (vals.k === 'a' && !'aw'.includes(M.ringsRead(Q.rings)[at].k)) o.m = 2;
            sacRemember('mandala', before); const text = M.ringsWrite(M.fit(all, at)); put({ rings: text }); updateHUD();
            clearTimeout(timer); timer = setTimeout(() => { before = gxParams(ID).rings; const label = rows.children[at] && rows.children[at].children; if (label && label[1]) { const v = api.get(); label[1].textContent = v.k === 'x' && v.d === '0' && v.c2 === '0' ? I18N.T('{1}. {2}', at + 1, I18N.T(kindName(v.k))) : I18N.T('{1}. {2}, {3}', at + 1, I18N.T(kindName(v.k)), v.n); label[0].style.background = sacCol(v.c) || 'transparent'; } }, 350);
          }
        };
        const more = ctlPanel(own, RING, api).box; if (more && more.firstChild) more.firstChild.textContent = 'More for this ring';
        if (keep) { const el = [...rows.children].find(q => q.dataset.sac === 'ring' + i); if (el) el.focus(); }
      }
    }
