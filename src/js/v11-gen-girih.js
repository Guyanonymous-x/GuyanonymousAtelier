    /**
     * ============================================================================
     * V11 GIRIH: the table of the five girih tiles, and girih on two levels.
     *
     * Exact places: every edge is 1 long and points in one of ten directions, 36° apart, so every corner is a sum of these ten steps.
     * A corner is kept as four whole numbers [a, b, c, d]: a steps at 0°, b at 36°, c at 72°, d at 108° (the other directions follow
     * from these). Two corners are the same only when the four numbers are: nothing is rounded, however large the patch.
     * GIRIH: the tiles, their strapwork, the shapes between the lines, places where a tile fits, and the division into smaller tiles.
     * ============================================================================
     */
    const GIRIH = (() => {
      const PHI = (1 + Math.sqrt(5)) / 2;
      const ANG = { D: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4], P: [3, 3, 3, 3, 3], H: [2, 4, 4, 2, 4, 4], B: [2, 2, 6, 2, 2, 6], R: [2, 3, 2, 3] };   // corners, in steps of 36°
      const TURNS = { D: 1, P: 2, H: 5, B: 5, R: 5 };           // turned by so many steps of 36° a tile looks the same
      const SIDES = { D: [0], P: [0], H: [0, 1, 2], B: [0, 1, 2], R: [0, 1] };   // the edges that differ
      const KINDS = ['D', 'P', 'H', 'B', 'R'];
      const COS = [0, 1, 2, 3].map(i => Math.cos(36 * i * DEG)), SIN = [0, 1, 2, 3].map(i => Math.sin(36 * i * DEG));
      const add = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2], p[3] + q[3]];
      const mul = (p, k) => [p[0] * k, p[1] * k, p[2] * k, p[3] * k];
      const STEP = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [-1, 1, -1, 1]];
      STEP.slice().forEach(p => STEP.push(mul(p, -1)));
      const xy = p => [p[0] + p[1] * COS[1] + p[2] * COS[2] + p[3] * COS[3], p[1] * SIN[1] + p[2] * SIN[2] + p[3] * SIN[3]];
      const mod = (n, m) => ((n % m) + m) % m;
      const turn = (p, k) => { let o = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) if (p[i]) o = add(o, mul(STEP[mod(i + k, 10)], p[i])); return o; };
      // (a + b × golden ratio) × p; the golden ratio is one step at 36° plus one at -36°
      const scale = (p, a, b) => add(mul(p, a), mul(add(turn(p, 1), turn(p, 9)), b));
      const pack = p => ((((p[0] + 2048) * 4096 + p[1] + 2048) * 4096 + p[2] + 2048) * 4096 + p[3] + 2048);
      const cross = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);

      /* ---- one tile: its corners from corner `from` on, whose edge goes in direction dir ---- */
      function tile(kind, from, dir, start) {
        const ang = ANG[kind], n = ang.length, per = TURNS[kind], half = kind === 'D' || kind === 'P' ? 1 : n / 2;
        let p = start, d = mod(dir, 10); const raw = [], dirs = [];
        for (let i = 0; i < n; i++) { raw.push(p); dirs.push(d); p = add(p, STEP[d]); d = mod(d + 5 - ang[(from + i + 1) % n], 10); }
        // always the same first corner for the same tile
        let s = 0; while (dirs[s] >= per || (from + s) % half) s++;
        const pts = [], ds = []; for (let i = 0; i < n; i++) { pts.push(raw[(s + i) % n]); ds.push(dirs[(s + i) % n]); }
        const v = pts.map(xy), c = [v.reduce((a, q) => a + q[0], 0) / n, v.reduce((a, q) => a + q[1], 0) / n];
        return { kind, dir: ds[0], pts, dirs: ds, v, c, r: Math.max(...v.map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))), key: kind + ds[0] + ',' + pack(pts[0]) };
      }
      const make = (kind, dir, at) => tile(kind, 0, dir, at);
      const moved = (t, d) => make(t.kind, t.dir, add(t.pts[0], d));

      /* ---- short text: one character for kind and turn, four for the place ---- */
      // i18n-skip-start
      const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', LOOKS = [];
      // i18n-skip-end
      KINDS.forEach(k => { for (let i = 0; i < TURNS[k]; i++) LOOKS.push([k, i]); });
      const fits64 = p => p.every(n => n >= -32 && n < 32);
      const write = list => list.map(t => ABC[LOOKS.findIndex(l => l[0] === t.kind && l[1] === t.dir)] + t.pts[0].map(n => ABC[n + 32]).join('')).join('');
      function read(str) {
        const out = [], s = String(str || '');
        for (let i = 0; i + 5 <= s.length; i += 5) {
          const l = LOOKS[ABC.indexOf(s[i])], at = [1, 2, 3, 4].map(j => ABC.indexOf(s[i + j]) - 32);
          if (l && at.every(n => n >= -32)) out.push(make(l[0], l[1], at));
        }
        return out;
      }

      /* ---- do two tiles lie over each other? (sharing an edge or a corner is allowed) ---- */
      const parts = t => t.parts || (t.parts = t.kind !== 'B' ? [t.v] : [[t.v[5], t.v[0], t.v[1], t.v[2]], [t.v[2], t.v[3], t.v[4], t.v[5]]]);
      const clear = (A, B) => A.some((p, i) => { const q = A[(i + 1) % A.length]; return B.every(r => cross(p, q, r) < 1e-6); });
      const over = (s, t) => Math.hypot(s.c[0] - t.c[0], s.c[1] - t.c[1]) < s.r + t.r - 1e-6 && parts(s).some(A => parts(t).some(B => !clear(A, B) && !clear(B, A)));

      /* ---- the edges with a tile on one side only. An edge is named by where it starts and its direction ---- */
      const edgeKey = (p, d) => pack(p) * 10 + d;
      function rim(list) {
        const all = new Map(), out = [];
        list.forEach((t, i) => t.pts.forEach((p, j) => all.set(edgeKey(p, t.dirs[j]), [i, j])));
        list.forEach((t, i) => t.pts.forEach((p, j) => { const q = add(p, STEP[t.dirs[j]]); if (!all.has(edgeKey(q, (t.dirs[j] + 5) % 10))) out.push({ i, j, p, q, d: t.dirs[j], a: xy(p), b: xy(q), key: edgeKey(p, t.dirs[j]) }); }));
        return { all, out };
      }
      // the rim in the order in which you walk along it
      function walk(open) {
        const from = new Map(), left = new Set(open), out = [];
        open.forEach(e => { const k = pack(e.p); if (!from.has(k)) from.set(k, []); from.get(k).push(e); });
        while (left.size) {
          let e = left.values().next().value;
          while (e) { const was = e; left.delete(e); out.push(e); e = (from.get(pack(e.q)) || []).filter(x => left.has(x)).sort((x, y) => mod(was.d + 5 - x.d, 10) - mod(was.d + 5 - y.d, 10))[0]; }
        }
        return out;
      }
      // every way in which a tile of this kind can lie at an open edge, without a look at the others
      const ways = (kind, e) => SIDES[kind].map(s => tile(kind, s, e.d + 5, e.q));
      const free = (list, t) => !list.some(o => over(o, t));
      const fits = (list, kind, e) => ways(kind, e).filter(t => free(list, t));
      // the place where a tile let go at c (in edges) snaps to: { tile }, or { bad, tile } when it would lie over others, or null when nothing is near
      function snap(list, open, kind, dir, c, near, anyTurn) {
        const found = [], seen = new Set(), reach = near + 1.7;
        open.forEach(e => {
          if (Math.hypot((e.a[0] + e.b[0]) / 2 - c[0], (e.a[1] + e.b[1]) / 2 - c[1]) > reach) return;
          ways(kind, e).forEach(t => {
            const off = Math.hypot(t.c[0] - c[0], t.c[1] - c[1]), same = t.dir === mod(dir, TURNS[kind]);
            if (off > near || (!same && !anyTurn) || seen.has(t.key)) return;
            seen.add(t.key); found.push([off + (same ? 0 : near / 2), t]);
          });
        });
        found.sort((x, y) => x[0] - y[0]);
        const hit = found.find(f => free(list, f[1]));
        return hit ? { tile: hit[1] } : found.length ? { bad: true, tile: found[0][1] } : null;
      }
      // a tile that touches nothing lies at a place whose four numbers are small, as near as possible to where it was let go
      function loose(kind, dir, c, by) {
        const t = make(kind, mod(dir, TURNS[kind]), [0, 0, 0, 0]), from = by || [0, 0, 0, 0], o = xy(from), x = c[0] - t.c[0] - o[0], y = c[1] - t.c[1] - o[1];
        let best = [0, 0, 0, 0], size = Infinity;
        for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) {
          const p = [0, i, j, k], q = xy(p); if (Math.abs(q[1] - y) > 0.4) continue;
          p[0] = Math.round(x - q[0]);
          const w = Math.hypot(q[0] + p[0] - x, q[1] - y) + 0.004 * (Math.abs(p[0]) + Math.abs(i) + Math.abs(j) + Math.abs(k));
          if (w < size) { size = w; best = p; }
        }
        return moved(t, add(from, best));
      }

      /* ---- the strapwork of one tile: from the middle of each edge two lines leave at 54° to the edge ---- */
      // LINKS: [edge it leaves, edge it reaches, the corner it goes round, or -1: the two inner corners of the bow tie]. It leaves towards
      // the end of the first edge and arrives from the start of the second. Round a corner of 72° it is one straight line, else it bends.
      const LINKS = {};
      KINDS.forEach(k => { const n = ANG[k].length; LINKS[k] = []; ANG[k].forEach((a, i) => { if (a !== 6) LINKS[k].push([(i + n - 1) % n, i, i]); }); if (k === 'B') LINKS.B.push([1, 5, -1], [4, 2, -1]); });
      const ray = (t, i, end) => { const a = (t.dirs[i] * 36 + (end ? 54 : 126)) * DEG; return [Math.cos(a), Math.sin(a)]; };
      const meet = (p, u, q, w) => { const det = u[0] * w[1] - u[1] * w[0], k = ((q[0] - p[0]) * w[1] - (q[1] - p[1]) * w[0]) / det; return [p[0] + u[0] * k, p[1] + u[1] * k]; };
      function strap(t) {
        if (t.strap) return t.strap;
        const n = t.v.length, mid = t.v.map((p, i) => { const q = t.v[(i + 1) % n]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
        const links = LINKS[t.kind].map(([i, j, corner]) => {
          const u = ray(t, i, true), w = ray(t, j, false);
          return { i, j, u, w, bend: corner < 0 || ANG[t.kind][corner] !== 2 ? meet(mid[i], u, mid[j], w) : null };
        });
        return (t.strap = { mid, links });
      }
      const straight = pts => pts.filter((p, i) => Math.abs(cross(pts[(i + pts.length - 1) % pts.length], p, pts[(i + 1) % pts.length])) > 1e-7);
      const areaOf = pts => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a / 2; };

      /* ---- everything between the lines, as closed shapes, and the lines as closed loops ---- */
      function build(list) {
        const R = rim(list), X = [], Y = [], at = new Map(), H = [], outs = [];
        const node = (key, p) => { let i = key == null ? undefined : at.get(key); if (i === undefined) { i = X.length; X.push(p[0]); Y.push(p[1]); outs.push([]); if (key != null) at.set(key, i); } return i; };
        const join = (a, b, tag, back) => { const i = H.length; H.push({ a, b, tag }, { a: b, b: a, tag: back }); outs[a].push(i); outs[b].push(i + 1); };
        const rimSet = new Set(R.out.map(e => e.i * 16 + e.j)), ends = new Map(), links = [];
        list.forEach((t, i) => {
          const S = strap(t), n = t.pts.length, M = t.pts.map((p, j) => node(2 * pack(add(p, t.pts[(j + 1) % n])) + 1, S.mid[j]));
          S.links.forEach(l => {
            const id = links.length; links.push({ t: i, l, rimA: rimSet.has(i * 16 + l.i), rimB: rimSet.has(i * 16 + l.j) });
            ends.set((i * 16 + l.i) * 2 + 1, id); ends.set((i * 16 + l.j) * 2, id);
            if (l.bend) { const x = node(null, l.bend); join(M[l.i], x, i, -1); join(x, M[l.j], i, -1); } else join(M[l.i], M[l.j], i, -1);
          });
          t.pts.forEach((p, j) => { if (!rimSet.has(i * 16 + j)) return; const a = node(2 * pack(p), t.v[j]), b = node(2 * pack(t.pts[(j + 1) % n]), t.v[(j + 1) % n]); join(a, M[j], -2, -9); join(M[j], b, -2, -9); });
        });
        // round each point the lines in the order of their direction; keeping left at every point walks round one shape
        const place = new Int32Array(H.length);
        outs.forEach((o, i) => { const a = new Map(o.map(h => [h, Math.atan2(Y[H[h].b] - Y[i], X[H[h].b] - X[i])])); o.sort((p, q) => a.get(p) - a.get(q)); o.forEach((h, k) => { place[h] = k; }); });
        const used = new Uint8Array(H.length), shapes = [];
        H.forEach((first, s) => {
          if (used[s] || first.tag === -9) return;
          const pts = []; let h = s, star = -1, edge = false, out = false;
          do {
            used[h] = 1; const e = H[h]; if (e.tag >= 0) star = e.tag; else if (e.tag === -2) edge = true; else if (e.tag === -9) out = true;
            pts.push([X[e.a], Y[e.a]]); const o = outs[e.b]; h = o[(place[h ^ 1] + o.length - 1) % o.length];
          } while (h !== s && pts.length < 100000);
          const plain = straight(pts), area = areaOf(plain);
          if (out || area < 0) return;
          shapes.push({ pts: plain, area, kind: star >= 0 ? list[star].kind : edge ? 'rim' : 'ground', t: star, corners: plain.length });
        });
        // the lines: straight on into the next tile; at the rim they turn back into the same tile
        const seen = new Uint8Array(links.length), loops = [];
        links.forEach((x, s) => {
          if (seen[s]) return;
          const pts = []; let id = s, fwd = true;
          do {
            seen[id] = 1; const L = links[id], t = list[L.t], j = fwd ? L.l.j : L.l.i;
            pts.push(strap(t).mid[fwd ? L.l.i : L.l.j]); if (L.l.bend) pts.push(L.l.bend);
            const next = R.all.get(edgeKey(t.pts[(j + 1) % t.pts.length], (t.dirs[j] + 5) % 10)), side = fwd ? 0 : 1;
            const key = next ? (next[0] * 16 + next[1]) * 2 + side : (L.t * 16 + j) * 2 + 1 - side;
            id = ends.get(key); fwd = (key & 1) === 1;
          } while (!(id === s && fwd) && pts.length < 200000);
          loops.push(straight(pts));
        });
        // every tile edge once
        const edges = []; list.forEach((t, i) => t.pts.forEach((p, j) => { const n = R.all.get(edgeKey(add(p, STEP[t.dirs[j]]), (t.dirs[j] + 5) % 10)); if (!n || n[0] > i) edges.push([t.v[j], t.v[(j + 1) % t.v.length]]); }));
        return { tiles: list, rim: R.out, shapes, loops, links, edges };
      }

      /* ---- the strapwork as bands that go over and under in turn ---- */
      // At each middle the line towards the end of the edge lies on top. Seen from the tile on the other side this is the same line,
      // and every line leaves on top and arrives below, so that over and under always take turns.
      function bands(B, width) {
        const w = width / 2;
        const side = (P, d, s) => [P[0] - s * w * d[1], P[1] + s * w * d[0]];
        const under = (P, d, s, top) => { const k = d[1] * top[0] - d[0] * top[1] > 0 ? 1 : -1; return meet(side(P, d, s), d, side(P, top, k), top); };   // stops at the band above it
        const back = (P, d, s, other) => meet(side(P, d, s), d, side(P, other, -s), other);                                                              // turns back at the rim
        return B.links.map(L => {
          const t = B.tiles[L.t], S = strap(t), l = L.l, A = S.mid[l.i], Z = S.mid[l.j], u = l.u, v = l.w;   // u leaves A, v leaves Z
          const row = s => {
            const a = L.rimA ? back(A, u, s, ray(t, l.i, false)) : side(A, u, s), z = L.rimB ? back(Z, v, -s, ray(t, l.j, true)) : under(Z, v, -s, ray(t, l.j, true));
            return l.bend ? [a, meet(side(A, u, s), u, side(Z, v, -s), v), z] : [a, z];
          };
          return [row(1), row(-1)];
        });
      }

      /* ---- a tile divided into smaller tiles: see GIRIH_RULES ---- */
      const small = {};
      function divide(list, rule) {
        const seen = new Map(), empty = [];
        list.forEach((t, i) => {
          if (!rule.tiles[t.kind]) { empty.push(i); return; }
          const id = rule.id + t.kind, from = small[id] || (small[id] = read(rule.tiles[t.kind])), at = scale(t.pts[0], rule.a, rule.b);
          from.forEach(s => { const m = make(s.kind, s.dir + t.dir, add(at, turn(s.pts[0], t.dir))); if (!seen.has(m.key)) seen.set(m.key, m); });
        });
        return { list: [...seen.values()], empty, k: rule.a + rule.b * PHI };
      }
      // Where a patch has a narrow gap, the small tiles that stand out over its two sides can meet: these are left out. Gives how many
      function untangle(set) {
        const grid = new Map(), bad = new Set(), cell = t => [Math.floor(t.c[0] / 3.3), Math.floor(t.c[1] / 3.3)];
        set.list.forEach(t => { const [x, y] = cell(t); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) (grid.get((x + i) * 1e5 + y + j) || []).forEach(o => { if (over(o, t)) { bad.add(o); bad.add(t); } }); const id = x * 1e5 + y; if (!grid.has(id)) grid.set(id, []); grid.get(id).push(t); });
        if (bad.size) set.list = set.list.filter(t => !bad.has(t));
        return bad.size;
      }
      // the middle of a patch and how far it reaches from there
      function middle(list) {
        if (!list.length) return { c: [0, 0], r: 1 };
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, r = 0;
        list.forEach(t => t.v.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }));
        // the mean of the tile centres, when that is as good a middle: for a patch with a turning symmetry it is the exact one
        const n = list.length, m = [list.reduce((a, t) => a + t.c[0], 0) / n, list.reduce((a, t) => a + t.c[1], 0) / n], b = [(x0 + x1) / 2, (y0 + y1) / 2];
        const far = c => { let q = 0; list.forEach(t => t.v.forEach(p => { q = Math.max(q, Math.hypot(p[0] - c[0], p[1] - c[1])); })); return q; };
        const rm = far(m), rb = far(b); r = Math.min(rm, rb);
        return rm <= rb * 1.06 ? { c: m, r: rm } : { c: b, r };
      }
      return { PHI, ANG, TURNS, KINDS, STEP, SIDES, add, mul, xy, turn, scale, pack, tile, make, moved, read, write, fits64, over, free, rim, walk, ways, fits, snap, loose, strap, build, bands, divide, untangle, middle, mod, areaOf };
    })();

    /* ---------------- the divisions and the ready patches ---------------- */
    // A division: every edge of a large tile is (a + b × golden ratio) small edges long. A small decagon lies on every corner, the small
    // tiles along an edge are the same for every edge and mirrored across it, so that neighbours always agree. The tests prove each one
    // with whole numbers. Found by a computer search for this program, not taken from a building. The two inner corners of a bow tie
    // are so near each other that the small decagons there only have room when the edge is about 8.5 small edges long or more.
    // i18n-skip-start (places of tiles as text, not words)
    const GIRIH_RULES = {
      few: { id: 'few', a: 2, b: 1, tiles: {
        D: 'AgfgfAjfheAkhieAkikfAjjkiAglilAdlhmAcjgmAcielAdheiIhggfJkgieKlijfLkkkhMilkkIemhmJdkhmKdjfmLdjekMfhghHihhgGghghDihhgEjiigFjjjhGikjjHglilDdkgmEdjflFeifjFihhgDeifjGjiigEghghHjjjhDhjijEgkhkFfkhkGfjhkHfjgkLfjgjJihigMgihiKjiihIgighLikiiMhkjjIfkhkJfjhkKfjgkAgihi',
        P: 'AgfgfAjfheAjgjfAgihiAfggiIhggfKkgifMiijhJghhiLghghAhghg',
        H: 'AgfgfAjfheAkhieAkikfAhijgAggigIhggfJkgieKlijfIijjgJhhjgKhghgDhghgDiiigDihhgDhhig',
        R: 'AgfgfAjfheAjgjfAggigIhggfKkgifIhhigKhghgDhghg'
      } },
      mid: { id: 'mid', a: 1, b: 3, tiles: {
        D: 'AgfgfAkfjcAngmcAnjnfAkmnjAgnmnAcnjqAZmgqAZjfnAcgfjHjgieDlgkdEnimeFmlnhGjnnlHfolpDanhrEZlfpFbiflGfgghJhghfLghghKlgkdMjhjeLnimeIlhldMmlnhJninfIinmkKlmmjJgmmnLhommKdniqMenlpLangpIangqMbjhmJakgnIdhfjKdhgkEghghFjhjeGmhmeHmkmhDimlkEgmlmFemjoGcmhoHckhmDdhgkFcmhpDklliGblgnEimmkHdihkFgmlnDfggiGdnipEihhfHbmhoFlhldDbigmGninfEehfjHlmmjFhhhfDgnlmGlgldEemkoHnimfKnimfKblgoLlmmiLcjglMinnlMfhhiIenkoIhhhfJcmipJlgldAhhigAfhhiAjhkfAkilgAjkliAhllkAflkmAdlinAckhmAdihkFiijhDejhkGjjkhEgiiiHjkliDhkkkEgljlFfljlGfkjlHfkilIgjiiMgjjjJiikhKjjkiLilkjMhllkIfljlJfkjlKfkilLfkikAgjjj',
        P: 'AgfgfAkfjcAkikfAgjjjAdigjHjgieEkhjeGjjkhDejhkFfhghEhghfDfhghGkhjeFjgieDiijhHkikfFgjiiEhjiiHgihiGgiiiMhhigJjgjeLjjjgIgjiiKgihiIhhhfLgihhKkhjfMijkhJgiiiAhhig',
        H: 'AgfgfAkfjcAngmcAnjnfAjjkiAgihiHjgieDlgkdEnimeHmkmhDhjijEghghLihhfMhhigLmkmgMnjnfFlgkdGjijhFjjjhGmhldJlgldJjijhFjgieGihigFljlgGnimeDljlgDhghgMmimeLkkkhMiijhLkhjeAkikfAjgjfJkhkf',
        R: 'AgfgfAkfjcAkikfAgihiHjgieEkhjeHjjjhEghghLihhfMhhigLjjjgMkikfDhghgDiiigGkhjeFiiigGihigFjgieJjgjeJihig'
      } },
      dec: { id: 'dec', a: 4, b: 2, tiles: {
        D: 'AgfgfAmfidAojkdAolofAmnolAgrkrAaritAYngtAYlcrAajclIhggfAjfheIkgheJngjdAnhjdJoikdKpkleAokmeKplnfLonohAnmoiLnookMlponAjpmoMirmqIesjsAdrjsIbsitJaqitAZphtJZohtKZnftAYmesKZmdsLZmcqAZkcoLalcnMcjekAdheiMfhghHihhgGghghDlhifHlhifEnkkfDmjjfFnmnhEnlmgGlonmFmnnkHgrkrGiqlpDaqhtHdrjsEZnfsDZogtFaldpEZmdrGdjekFbkdmEghghFlhifGnkkfHnmnhDknmmEgqjqFcqirGbnhrHbmeqDbkdmIgighMgihiJlhjfIjihgKnkkgJmjkfLmnmiKnlmhMkonmLlomlIfqjqMhqlpJcpirIcqirKbngrJbnhrLbmepKbmeqMdkflLclemAlijfAbkenAmklgAeifjAlmmjAihhgAiolnAepjqAbohrAamfqAgihiAjiihAkkjhAklliAjmllAgojoAdoipAcmhpAclfoAdkflJkjjhLdmfnKllkiMfkhkLknlkIhjhiMiolnIepipJdnipKdmgpHikijGgkhkDikijEjljjFjmkkGinkmHgojoDdnhpEdmgoFelgmFikijDelgmGjljjEgkhkHjmkkDhmjmEgninFfninGfminHfmhnLfmhmJikjjMglilKjljkIglhkLinjlMhnkmIfninJfminKfmhnAglil',
        P: 'AgfgfAmfidAmhmfAglilAehglIhggfAjfheIkgheKngjeAmgkeKnhlfMljmhAjjkiMilkkJgkilAfjhlJfihlLfigkAfggiLghghAhghgAkgifAkhkgAhjijAghhjIihhgLhihiKlhjgMjjkiJhiijAihih',
        H: 'AgfgfAmfidAojkdAolofAilmhAghkhIhggfAjfheIkgheJngjdAnhjdJoikdKpkleAokmeKplnfImmngAllngIjmmhJikmhAhjlhJhilhKhhjhAggigKhghgDhghgDmlmgKkgifIhhigKmlmgImllfDkgifDhhjhDjllhDmkkfDlhifDhikhDiklhDmjjfDijkhDlijfDkhjfDiijhDjkkhDljkfAjgjfAlklfJkhkfJljlfAkikf',
        R: 'AgfgfAmfidAmhmfAghkhIhggfAjfheIkgheKngjeAmgkeKnhlfIkilgAjhlgIhikhKhhjhAggigKhghgDhghgDkhkgKkgifIhhigKkhkgIkhjfDhhjhDkgifAjgjf'
      } },
      all: { id: 'all', a: 3, b: 4, tiles: {
        D: 'AgfgfAnfkbAriobArmrfAnqrmAgtotAZtkxAVqgxAVmdtAZidmHjgieHmgjdDoglcDpimcErkodErlqeFqorhFpprkGmrroGjtprHfunvHcumwDXtiyDWrhyEVpfwEVodvFXldrFYkdoGciekGfgghLihhfJfgghMohmcKmgjdIqkodLqjncJqnrhMrmrfKmrqoInqqlLfunuJisprMZtkxKctlwIVqfwLXshxJXlerMWofuKcielIYkdoAjgieAdhfjAohmcAqkpeAooqjAjrppAdsmuAYriwAWofuAYkepMhhigIfhghImhkdJmgkdJqjodKqjndKqnqhLqnqgLmrqnMnqrmMgtotIgtnsIZtjwJbslvJXphvKYqhwKYmesLXoetLbkemMakfnDhghgFfhghEnhkdGmgkdFqkodHqjndGqnrhDpmpgHmrqoEnpqlDetmuFisorEZsjwGctlvFXpgvHYriwGYmerDWneuHcjflEZkdoAkhjfAcjflAnjmeAhhigAolpgAmhleAmoplAoknfAhrnqAnnpiAcrltAkppnAZpiuAfrmsAYnfsAarjuAakfnAYohtAfhhiAZlfqIiiigMejhkJnimeKplogLnppkMjrppIdsltJaqjuKZogtLamfpEghghFmhkdGqjodHqnqhDlqpnEgsnsFbskvGYqhvHYnfsDajenFlikgDblfnGnlmgEgiiiHnnpiDkoonEgrlrFcrksGbojsHbngrIjjjhMdlhmJmkmgIgjiiKnmoiJlilgLlpomKnlmhMhrnqLmoojIcrksMkppnJbojsIfrlrKbngrJcqksLcmgnKboisMgjjjLbngqAiijhAejhkAljlgAmlnhAlnokAipnoAeqlrAbpjsAanhrAblgoAjjkiAdlhmAklliAgjjjAkmnjAjnnmAgplpAdpkqAcnjqAcmhpLdnhoJkkliMfljlKlmmjIhkjjLkonlMipnoIeqkqJdokqKdniqDilkkFeminEjmlkGgljlFjnmlHilkkGiomnHgplpDdojqEdnipGjmlkHfnjoHjnmlDeminDhnlnEgljlEgokoFilkkFfokoGfnkoKfnjoKjmllLfnjnLiolmMgmkmMhomnIgmjlIfokoJillkJfnkoAgmkm',
        P: 'AgfgfAnfkbAnjnfAgmkmAcjgmHjgieHmgjdEnhkdEnimeGmknhGjmlkDeminDdkhnFeigkFfhghLihhfIfhghImhkdKmgjdKmkmhMnjnfMgmkmJillkJeihkLelhmAjgieAfhhiAmhleAjkliAfkilAejhkAlgkdAhghgAljlgAhkkkFkhjfHhjijHljlgEihigEikjjGlikfGhjjjDjjkiDgihiFhkjjIhkjjLkkkhKhjijMiijhJkhkfJhjjjKlikgLhjiiMjkliIiiigAiijh',
        H: 'AgfgfAnfkbAriobArmrfAkmnjAgjjjHjgieHmgjdDoglcDpimcErkodErlqeHqnqhHnnpiDimlkDhkkkEgiiiEghghJhghfJrlrfMohmcLilkjMkmnjLqjncMmhkdLhkjiMmmpiLrkodHkhieEgihhHpmqhErkpeAohmcAjkliAmhkdAijkhAlknhApindAkhieAhijgAnkpgAqjoeIiihfKiiigIolpgKrkpfAhhhfAqkqfInjmeKmkmhIjkkhKnileDiiigDokogKlijfIijjgKokogIoknfAnjnfAkikfJljmgJnimeFnjmeGmkmgFljlgGnimeDljlg',
        B: 'AgfgfAnfkbAjjkiAjnnmAcnjqAgjjjHjgieHmgjdFmhkdFlikgEjlkkEjmmlHiomoHfolpFemjoFfljlEgiiiEghghIhkjjJhghfMmhkdJjmnmMenlpIilkkIfljlIgjiiIjjjhAjgieAgmlnIhhhfIkhieIhnlnIenkoElhieFhhhfEemkoFjmmmAkhjfAhhigAflkmAilllIiiigIgmkmAhkkkAiijh',
        R: 'AgfgfAnfkbAnjnfAgjjjHjgieHmgjdEnhkdEnimeHmkmhHjkliEgiiiEghghLihhfMhhigLmkmgMnjnfImhkdKjjkiIgjiiKmgjdDjgieDgihiDjjkiDmhleGnimeFljlgGihigFjgieDhghgDljlgLkhjeMiijhLkkkhMmimeAiijhAlgkdAjgjfAkikfJkhkf'
      } }
    };
    const GIRIH_PATCH = {
      deca: 'Ahggg',
      penta: 'Bgggg',
      pentaring: 'AhgggCifgfBiggfCjghfBihhgCihhhBgigiCghgiBfhfiCggfhBggfg',
      star5: 'NggggPggggRggggOgfgfQhggf',
      hex5: 'DggggFggggHggggEgfffGifhe',
      ring10: 'AhgggKkghfLjihgMiiihIgigiJghgiKghfiLghfhMhgggIhgffJjfheHkhifDihhhEhigiFgigiGghgiHghfiDfgehEhfffFjfgeGkgheAlfidAkhifAiiihAgihjAeifkAdhejAefehAgeefAiefdAkehc',
      rays10: 'AhgggKkghfLjihgMiiihIgigiJghgiKghfiLghfhMhgggIhgffJjfheHkhifDihhhEhigiFgigiGghgiHghfiDfgehEhfffFjfgeGkgheKmfieLkjhgMijjhIgihjJfifkKeiejLfgfhMhffgIhgeeJkeicDjihhEhjhiFgihjGfifkHeiejDefehEheefFjffdGlficHmgjeFfjfkGeifjHfgfiDffdhEhfeeFkehcGmfidHliifDiiihEhihj',
      penta5: 'AhgggCjghfCihhhCghgiCggfhCifgfBfhfiBggfgBiggfBihhgBgigiAegeiAhefeAkfhdAjhigAfigjQkhhfNhihiPfifjRggfhOifgeRfifjOgffgQjggeNjhhgPhihiAhiiiAdiekAfeegAjegcAlgie',
      star5d: 'AhgggIihggKihhhMgigiJhfggLihgfGkgheDihhhFgigiHghfiEhfffAkghfAhhihAeiejAgefgAifgdLlhheIiiihKfjfkMfgfiJiegdJehejLhfffIjggdKlhigMgjijAkhjgAejgkAdgdjAhdfdAlfhc',
      few5: 'AgfgfAjfheAjgjfAgihiAfggiIhggfKkgifMiijhJghhiLghghAhghg',
      net: 'AchfjAdigkAdfegAegfhAfhgiAgihjAfeeeAgfffAhgggAihhhAjiiiAiefdAjfgeAkghfAlhigAlegcAmfhdIbjflIcheiIdifjIejgkIdfdfIegegIfhfhIgigiIhjhjIgfeeIhgffIihggIjihhIkjiiIjffdIkggeIlhhfImfgc',
      pentarows: 'AgceeAfeegAegeiAdiekAckemAjcgcAiegeAhgggAgigiAfkgkAmciaAleicAkgieAjiigAikiiReedhRdgdjRcidlRbkdnRheffRggfhRfifjRekflRkehdRjghfRiihhRhkhjRnejbRmgjdRlijfRkkjhRfeegRegeiRdiekRckemRiegeRhgggRgigiRfkgkRleicRkgieRjiigRikiiRoekaRngkcRmikeRlkkgCeedhCdgdjCcidlCbkdnCheffCggfhCfifjCekflCkehdCjghfCiihhChkhjCnejbCmgjdClijfCkkjhBeddgBdfdiBchdkBbjdmBhdfeBgffgBfhfiBejfkBkdhcBjfheBihhgBhjhiBndjaBmfjcBlhjeBkjjg',
      columns: 'AbkcmAdgdjAeiejAfkfjAfcegAgefgAhgggAiihgAjkigAjchdAkeidAlgjdAnckaMdkelMemflMfgfiMgigiMhkhiMimiiMhcgfMiehfMjgifMkijfMlcjcMmekcJcldmJehejJfjfjJglgjJgdfgJhfggJihhgJjjigJjbhdJkdidJlfjdJnbkaHdjdlHelelHffeiHghfiHhjgiHilhiHidgfHjfhfHkhifHljjfHmdjcHnfkc'
    };
    // i18n-skip-end

    /* ---------------- how both tools draw ---------------- */
    // Colours: the stars of the decagon, pentagon, long hexagon, bow tie and rhombus; the three shapes left between them (5, 6 and 8 corners); bands
    const GIRIH_PALETTES = {
      tiles: ['#1f4f8f', '#d79b34', '#2b8c8a', '#b5432e', '#6d3f7d', '#f3ead0', '#e6c987', '#9cc9cf', '#fbf6e6'],
      brick: ['#8a3b22', '#c98a3c', '#a8623a', '#5a2f22', '#d9b36a', '#f1e3c6', '#dcc096', '#e8cda2', '#fbf3e2'],
      garden: ['#1f5c43', '#c8912f', '#5f8f45', '#8d2f3c', '#2f6f86', '#f2edd4', '#dcd7a0', '#b9d3b0', '#faf7e8'],
      night: ['#16243f', '#c9a24b', '#2c4a78', '#7b2d3a', '#3d6a7d', '#d9dfe8', '#b7a878', '#8fa6bf', '#f4eed9'],
      pale: ['#bcd0e8', '#f2dcab', '#bfdedb', '#eec4b8', '#d9c6e2', '#fbf7ea', '#f4e8c8', '#dcebee', '#ffffff']
    };
    const girihPalette = (h, P) => (P.pal === 'page' ? [0, 1, 2, 1, 2, 2, 1, 0].map(i => h.fill(i)).concat('#fbf6e6') : GIRIH_PALETTES[P.pal] || GIRIH_PALETTES.tiles);
    const girihPalettes = () => gS('pal', 'Colours', 'tiles', [['tiles', 'Blue, turquoise and gold'], ['brick', 'Brick and sand'], ['garden', 'Garden green'], ['night', 'Night blue'], ['pale', 'Pale, to colour in'], ['page', 'As the illumination of the page']], { on: P => P.colour !== 'none', tip: 'The set of colours. The last one follows the illumination you choose for the page.' });
    const girihIndex = s => { const i = GIRIH.KINDS.indexOf(s.kind); return i >= 0 ? i : s.kind === 'rim' ? 5 : s.corners === 5 ? 5 : s.corners === 6 ? 6 : 7; };
    // a colour made lighter: part 0 is the colour itself, 1 is white
    const girihLight = (col, part) => { const m = /^#(..)(..)(..)$/.exec(col); return m ? '#' + [1, 2, 3].map(i => Math.round(parseInt(m[i], 16) * (1 - part) + 255 * part).toString(16).padStart(2, '0')).join('') : col; };
    // the same patch is asked for at every redraw: the last few are kept
    const girihKept = [];
    function girihKeep(key, make) {
      let hit = girihKept.find(x => x.key === key);
      if (!hit) { hit = { key, val: make() }; girihKept.unshift(hit); girihKept.length = Math.min(girihKept.length, 6); }
      return hit.val;
    }
    // The outside of a patch as closed loops
    function girihOutline(B) {
      const out = []; let loop = null, last = null;
      GIRIH.walk(B.rim).forEach(e => { if (!last || GIRIH.pack(last.q) !== GIRIH.pack(e.p)) { loop = []; out.push(loop); } loop.push(e.a); last = e; });
      return out;
    }
    // look: { at: p => mm, k: mm per edge, style: 'line' or 'band', width: of a band in edges, band: its colour, w: line thickness }
    function girihStrap(h, B, look) {
      if (look.style === 'band') {
        const rows = girihKeep(B.id + ' bands ' + look.width, () => GIRIH.bands(B, look.width));
        rows.forEach(([one, two]) => h.fillPoly(one.concat(two.slice().reverse()).map(look.at), look.band));
        h.ink(look.w).polys(rows.flatMap(r => [r[0].map(look.at), r[1].map(look.at)]), false);
      } else h.ink(look.w).polys(B.loops.map(l => l.map(look.at)), true);
    }
    const girihBuilt = (id, list) => girihKeep(id, () => Object.assign(GIRIH.build(list), { id }));
    const girihNames = { D: 'Decagon', P: 'Pentagon', H: 'Long hexagon', B: 'Bow tie', R: 'Rhombus' };
    const girihCount = list => GIRIH.KINDS.map(k => [k, list.filter(t => t.kind === k).length]).filter(x => x[1]).map(([k, n]) => `${TX(girihNames[k])} ${n}`).join(', ');
    const girihStyles = [['line', 'Single lines'], ['band', 'Woven bands, over and under']];

    /* ================= THE TABLE ================= */
    // What the hand is doing: not a setting, so not saved. mark: the open edge where the next tile goes; sel: the chosen tile; both by name
    const GIRIH_T = { id: 'girih-table', mark: null, sel: null, last: null, undo: [], redo: [], drag: null, keys: false, turn: {}, max: 300, reach: 24 };
    const girihP = () => gxParams(GIRIH_T.id);
    const girihList = P => girihKeep('list ' + P.tiles, () => GIRIH.read(P.tiles));
    const girihMM = (P, R) => P.size / 100 * R / 7;                    // mm per edge
    const girihSay = (text, ...args) => { showToast(args.length ? TX(text, ...args) : text); return {}; };
    const girihWas = P => ({ tiles: P.tiles, at: P.at, size: P.size });
    // every change of the patch goes through here, so that Undo knows it
    function girihChange(P, vals) { GIRIH_T.undo.push(girihWas(P)); if (GIRIH_T.undo.length > 200) GIRIH_T.undo.shift(); GIRIH_T.redo = []; return vals; }
    const girihFitted = list => { const m = GIRIH.middle(list); return { at: [-m.c[0], -m.c[1]].map(n => +n.toFixed(4) + 0), size: Math.max(20, Math.min(300, Math.floor(97 * 7 / m.r))) }; };
    const girihOpen = list => GIRIH.walk(GIRIH.rim(list).out);
    function girihMark(list, open) {
      const all = open || girihOpen(list), hit = all.find(e => e.key === GIRIH_T.mark);
      // none marked yet: the one nearest to the middle of the patch, where a tile is missed most
      if (hit || !all.length) return hit || null;
      const m = GIRIH.middle(list).c, far = e => Math.hypot((e.a[0] + e.b[0]) / 2 - m[0], (e.a[1] + e.b[1]) / 2 - m[1]);
      return all.reduce((a, b) => (far(b) < far(a) - 1e-6 ? b : a));
    }
    const girihChosen = list => list.find(t => t.key === GIRIH_T.sel) || list[list.length - 1] || null;
    const girihFar = t => !t.pts.every(GIRIH.fits64) || Math.hypot(t.c[0], t.c[1]) > GIRIH_T.reach;
    // puts a tile down when the table has room for it: the new settings, or {}
    function girihLay(P, rest, t, more) {
      if (rest.length >= GIRIH_T.max) return girihSay('The table is full: it holds {1} tiles.', GIRIH_T.max);
      if (girihFar(t)) return girihSay('The table ends here.');
      GIRIH_T.sel = t.key;
      return girihChange(P, Object.assign({ tiles: GIRIH.write(rest.concat(t)) }, more || {}));
    }
    const girihDo = {
      put(kind) {
        const P = girihP(), list = girihList(P);
        if (!list.length) { const t = GIRIH.make(kind, 0, [0, 0, 0, 0]); return girihLay(P, [], t, { at: [-t.c[0], -t.c[1]].map(n => +n.toFixed(4) + 0) }); }
        const open = girihOpen(list), e = girihMark(list, open);
        if (!e) return girihSay('There is no open edge left.');
        const all = GIRIH.fits(list, kind, e).filter(t => !girihFar(t));
        if (!all.length) return girihSay('This tile does not fit at the marked edge.');
        GIRIH_T.last = { base: P.tiles, kind, e, n: 0 };
        return this.laid(P, list, e, all[0]);
      },
      // the mark goes on along the rim, from where the old edge ended
      laid(P, list, e, t) {
        const vals = girihLay(P, list, t);
        if (!vals.tiles) return vals;
        GIRIH_T.last.now = vals.tiles;
        const open = girihOpen(list.concat(t)), q = GIRIH.pack(e.q), next = open.find(x => GIRIH.pack(x.p) === q) || open.map(x => [Math.hypot(x.a[0] - e.b[0], x.a[1] - e.b[1]), x]).sort((x, y) => x[0] - y[0]).map(x => x[1])[0];
        GIRIH_T.mark = next ? next.key : null;
        return vals;
      },
      edge(step) {
        const list = girihList(girihP()), open = girihOpen(list), e = girihMark(list, open);
        if (e) GIRIH_T.mark = open[GIRIH.mod(open.indexOf(e) + step, open.length)].key;
        requestRedraw(); return {};
      },
      turn(step) {
        const P = girihP(), list = girihList(P), L = GIRIH_T.last;
        if (!list.length) return {};
        // just put at the marked edge: the next way in which it fits there
        if (L && L.now === P.tiles) {
          const base = girihList({ tiles: L.base }), all = GIRIH.fits(base, L.kind, L.e).filter(t => !girihFar(t));
          if (all.length > 1) { L.n = GIRIH.mod(L.n + step, all.length); return this.laid(P, base, L.e, all[L.n]); }
        }
        const t = girihChosen(list), per = GIRIH.TURNS[t.kind], rest = list.filter(o => o !== t), open = GIRIH.rim(rest).out;
        if (per === 1) return girihSay('A decagon looks the same after every turn of 36°.');
        const touches = t.pts.some((p, j) => GIRIH.rim(rest).all.has(GIRIH.pack(GIRIH.add(p, GIRIH.STEP[t.dirs[j]])) * 10 + (t.dirs[j] + 5) % 10));
        for (let k = 1; k < per; k++) {
          const dir = GIRIH.mod(t.dir + step * k, per), hit = touches ? GIRIH.snap(rest, open, t.kind, dir, t.c, 1.35, false) : { tile: GIRIH.loose(t.kind, dir, t.c, t.pts[0]) };
          if (hit && !hit.bad && GIRIH.free(rest, hit.tile)) return girihLay(P, rest, hit.tile);
        }
        return girihSay('It fits here in no other way.');
      },
      remove() {
        const P = girihP(), list = girihList(P), t = girihChosen(list);
        if (!t) return {};
        GIRIH_T.sel = null;
        return girihChange(P, { tiles: GIRIH.write(list.filter(o => o !== t)) });
      },
      back(from, to) {
        const P = girihP(), was = GIRIH_T[from].pop();
        if (was) { GIRIH_T[to].push(girihWas(P)); GIRIH_T.sel = null; return was; }
        return from === 'undo' && P.tiles ? girihChange(P, { tiles: P.tiles.slice(0, -5) }) : {};
      },
      clear() { const P = girihP(); GIRIH_T.sel = GIRIH_T.mark = null; return P.tiles ? girihChange(P, { tiles: '' }) : {}; },
      fit() { const P = girihP(), list = girihList(P); return list.length ? girihChange(P, girihFitted(list)) : {}; },
      start(name) { const P = girihP(), tiles = GIRIH_PATCH[name]; GIRIH_T.sel = GIRIH_T.mark = null; return girihChange(P, Object.assign({ tiles }, girihFitted(GIRIH.read(tiles)))); }
    };
    // buttons in the panel whose values are worked out when they are pressed
    const girihButton = (label, title, run) => ({ label, title, get set() { return run(); } });

    /* ---- the tray on the screen, and the hand ---- */
    // Where it stands, in px from the middle of the drawing: down the left side, or along the top on a narrow screen (the card with the steps lies at the bottom)
    function girihTray(view) {
      const W = state.viewW, H = state.viewH, what = GIRIH.KINDS.concat(['left', 'right', 'remove', 'undo']), n = what.length, tall = W > 560 && W > H * 0.8;
      const cell = Math.max(30, Math.min(56, tall ? (H - 130) / n : (W - 16) / n)), long = cell * n;
      const x = tall ? 12 : (W - long) / 2, y = tall ? Math.max(8, view.cy - long / 2) : 12;
      return { cell, tall, x: x - view.cx, y: y - view.cy, w: tall ? cell : long, h: tall ? long : cell, items: what.map((id, i) => ({ id, x: x - view.cx + (tall ? 0 : i * cell), y: y - view.cy + (tall ? i * cell : 0) })) };
    }
    const girihPx = (p, view) => { const co = Math.cos(view.turn), si = Math.sin(view.turn); return [(p[0] * co - p[1] * si) * view.scale, (p[0] * si + p[1] * co) * view.scale]; };
    function girihTrayAt(p, P) {
      const view = drawingView(); if (!view || !P.tray) return null;
      const T0 = girihTray(view), q = girihPx(p, view), it = T0.items.find(o => q[0] >= o.x && q[0] < o.x + T0.cell && q[1] >= o.y && q[1] < o.y + T0.cell);
      return it ? it.id : null;
    }
    const girihEdges = (p, P) => { const k = girihMM(P, state.baseRadiusMM || 45); return [p[0] / k - P.at[0], p[1] / k - P.at[1]]; };
    const girihIn = (t, c) => { let on = false; t.v.forEach((a, i) => { const b = t.v[(i + 1) % t.v.length]; if ((a[1] > c[1]) !== (b[1] > c[1]) && c[0] < (b[0] - a[0]) * (c[1] - a[1]) / (b[1] - a[1]) + a[0]) on = !on; }); return on; };
    // exactly on the outline
    const girihNear = (v, c) => v.some((a, i) => { const b = v[(i + 1) % v.length], u = [b[0] - a[0], b[1] - a[1]], w = [c[0] - a[0], c[1] - a[1]], on = Math.max(0, Math.min(1, (w[0] * u[0] + w[1] * u[1]) / (u[0] * u[0] + u[1] * u[1]))); return Math.hypot(w[0] - on * u[0], w[1] - on * u[1]) < 1e-6; });
    const girihHand = {
      cursor(p) { const P = girihP(); if (GIRIH_T.drag) return 'grabbing'; if (girihTrayAt(p, P)) return 'pointer'; return girihList(P).some(t => girihIn(t, girihEdges(p, P))) ? 'grab' : 'default'; },
      down(p, P) {
        GIRIH_T.keys = true; if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // so that the keys do not go on into a box typed in before
        const list = girihList(P), c = girihEdges(p, P), id = girihTrayAt(p, P);
        if (id && !girihNames[id]) { const vals = id === 'left' ? girihDo.turn(-1) : id === 'right' ? girihDo.turn(1) : id === 'remove' ? girihDo.remove() : girihDo.back('undo', 'redo'); if (Object.keys(vals).length) gxSet(GIRIH_T.id, vals); return true; }
        if (id) { GIRIH_T.drag = { kind: id, dir: GIRIH_T.turn[id] || 0, rest: list, open: GIRIH.rim(list).out, from: p, off: [0, 0], c, tray: true }; return true; }
        const t = list.find(o => girihIn(o, c));
        if (t) { const rest = list.filter(o => o !== t); GIRIH_T.sel = t.key; GIRIH_T.drag = { kind: t.kind, dir: t.dir, t, rest, open: GIRIH.rim(rest).out, from: p, off: [c[0] - t.c[0], c[1] - t.c[1]], c: t.c }; return true; }
        // near an open edge: this is where the next tile goes
        const near = girihOpen(list).map(e => [Math.hypot((e.a[0] + e.b[0]) / 2 - c[0], (e.a[1] + e.b[1]) / 2 - c[1]), e]).sort((x, y) => x[0] - y[0])[0];
        GIRIH_T.sel = null;
        if (near && near[0] < 1) { GIRIH_T.mark = near[1].key; return true; }
        return false;
      },
      move(p, P) {
        const D = GIRIH_T.drag; if (!D) return;
        const view = drawingView(), c = girihEdges(p, P);
        if (!D.moved && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) * (view ? view.scale : 1) < 5) return;
        D.moved = true; D.c = [c[0] - D.off[0], c[1] - D.off[1]]; D.over = girihTrayAt(p, P);
        const near = GIRIH.snap(D.rest, D.open, D.kind, D.dir, D.c, 1.1, P.help);
        if (near) D.hit = near;
        else { const t = GIRIH.loose(D.kind, D.dir, D.c, D.rest.length ? D.rest.reduce((a, b) => (Math.hypot(a.c[0] - D.c[0], a.c[1] - D.c[1]) < Math.hypot(b.c[0] - D.c[0], b.c[1] - D.c[1]) ? a : b)).pts[0] : null); D.hit = { tile: t, loose: true, bad: !GIRIH.free(D.rest, t) }; }
      },
      up(p, P) {
        const D = GIRIH_T.drag; GIRIH_T.drag = null; if (!D) return;
        let vals = {};
        if (!D.moved) { if (D.tray) vals = girihDo.put(D.kind); }
        else if (D.over) { if (D.t) vals = girihDo.remove(); }
        else if (!D.hit || D.hit.bad) girihSay('There is no room for this tile here: tiles may not lie over each other.');
        else if (!D.t || D.hit.tile.key !== D.t.key) { GIRIH_T.last = null; GIRIH_T.turn[D.kind] = D.hit.tile.dir; vals = girihLay(P, D.rest, D.hit.tile); }
        if (Object.keys(vals).length) gxSet(GIRIH_T.id, vals);
      },
      overlay(h, P, view) {
        const list = girihList(P), k = girihMM(P, h.R), at = p => [(p[0] + P.at[0]) * k, (p[1] + P.at[1]) * k], D = GIRIH_T.drag, c = h.c, red = '#b03a24', green = '#1f7a4d';
        const e = list.length ? girihMark(list) : null, sel = list.find(t => t.key === GIRIH_T.sel);
        if (e && !D) {   // the marked edge, with an arrow outwards
          const a = at(e.a), b = at(e.b), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [(b[1] - a[1]) / k, (a[0] - b[0]) / k], u = [(b[0] - a[0]) / k, (b[1] - a[1]) / k], s = Math.min(k * 0.3, 14 / view.scale);
          h.colour(green, 4, 0.9).line(a[0], a[1], b[0], b[1]);
          h.fillPoly([[m[0] + u[0] * s * 0.7, m[1] + u[1] * s * 0.7], [m[0] - u[0] * s * 0.7, m[1] - u[1] * s * 0.7], [m[0] + n[0] * s * 1.3, m[1] + n[1] * s * 1.3]], green, 0.9);
        }
        if (sel) h.colour(D ? '#8a7f70' : '#c98a1b', 2.6, 0.95).poly(sel.v.map(at), true);
        if (D && D.moved && !D.over) {
          const dx = [D.c[0] - GIRIH.make(D.kind, D.dir, [0, 0, 0, 0]).c[0], D.c[1] - GIRIH.make(D.kind, D.dir, [0, 0, 0, 0]).c[1]], own = GIRIH.make(D.kind, D.dir, [0, 0, 0, 0]).v.map(q => at([q[0] + dx[0], q[1] + dx[1]]));
          h.fillPoly(own, '#ffffff', 0.35); h.colour('#6b6257', 1, 0.6).poly(own, true);
          if (D.hit) { const t = D.hit.tile, col = D.hit.bad ? red : green; h.fillPoly(t.v.map(at), col, 0.22); h.colour(col, 2.4, 0.95).poly(t.v.map(at), true); }
        }
        if (!P.tray) return;
        const R = girihTray(view), u = R.cell * 0.82 / (2 * GIRIH.PHI), pal = GIRIH_PALETTES.tiles;
        c.save(); c.rotate(-view.turn); c.globalAlpha = 1; c.setLineDash([]); c.lineJoin = c.lineCap = 'round';
        c.fillStyle = 'rgba(38, 31, 25, 0.86)'; c.fillRect(R.x - 3, R.y - 3, R.w + 6, R.h + 6);
        R.items.forEach(it => {
          const x = it.x + R.cell / 2, y = it.y + R.cell / 2, r = R.cell * 0.24, path = pts => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); };
          if (girihNames[it.id]) {
            const t = GIRIH.make(it.id, GIRIH_T.turn[it.id] || 0, [0, 0, 0, 0]), q = p => [x + (p[0] - t.c[0]) * u, y + (p[1] - t.c[1]) * u];
            path(t.v.map(q)); c.closePath(); c.fillStyle = '#f3ead0'; c.fill(); c.strokeStyle = '#d6b36a'; c.lineWidth = 1; c.stroke();
            girihBuilt('one ' + t.key, [t]).loops.forEach(l => { path(l.map(q)); c.closePath(); c.fillStyle = pal[GIRIH.KINDS.indexOf(it.id)]; c.fill(); });
          } else {
            c.strokeStyle = '#e8c67a'; c.lineWidth = 2;
            if (it.id === 'remove') { path([[x - r * 0.8, y - r * 0.8], [x + r * 0.8, y + r * 0.8]]); c.stroke(); path([[x + r * 0.8, y - r * 0.8], [x - r * 0.8, y + r * 0.8]]); c.stroke(); }
            else if (it.id === 'undo') { path([[x + r, y + r * 0.8], [x + r, y - r * 0.2], [x - r, y - r * 0.2]]); c.stroke(); path([[x - r * 0.4, y - r * 0.8], [x - r, y - r * 0.2], [x - r * 0.4, y + r * 0.4]]); c.stroke(); }
            else { const s = it.id === 'left' ? -1 : 1; c.beginPath(); c.arc(x, y, r, s > 0 ? -2.6 : -0.54, s > 0 ? 1.2 : -4.34, s < 0); c.stroke(); const a = s > 0 ? 1.2 : -4.34, ex = x + r * Math.cos(a), ey = y + r * Math.sin(a), tx = -Math.sin(a) * s, ty = Math.cos(a) * s; path([[ex - tx * 6 + ty * 5, ey - ty * 6 - tx * 5], [ex, ey], [ex - tx * 6 - ty * 5, ey - ty * 6 + tx * 5]]); c.stroke(); }
          }
        });
        c.restore();
      }
    };
    // Keys, after a click on the table and until a click elsewhere: 1 to 5 a tile, arrows the marked edge, T and Shift+T turn, Delete, Ctrl+Z, Ctrl+Y
    document.addEventListener('pointerdown', e => { if (e.target !== canvas) GIRIH_T.keys = false; }, true);
    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) || '';
      if (!GIRIH_T.keys || state.mode !== 'generators' || state.generators.activeId !== GIRIH_T.id || /INPUT|SELECT|TEXTAREA/.test(tag) || e.altKey || document.querySelector('.modal-back')) return;
      const key = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
      const run = mod ? (key === 'z' && !e.shiftKey ? () => girihDo.back('undo', 'redo') : key === 'y' || key === 'z' ? () => girihDo.back('redo', 'undo') : null)
        : /^[1-5]$/.test(key) ? () => girihDo.put(GIRIH.KINDS[+key - 1]) : key === 'arrowright' ? () => girihDo.edge(1) : key === 'arrowleft' ? () => girihDo.edge(-1)
          : key === 't' ? () => girihDo.turn(e.shiftKey ? -1 : 1) : key === 'delete' || key === 'backspace' ? () => girihDo.remove() : null;
      if (!run) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const vals = run(); if (Object.keys(vals).length) gxSet(GIRIH_T.id, vals);
    }, true);

    defGen({
      id: 'girih-table', group: 'Pattern generators', lib: 'Girih, Penrose and other tilings that never repeat', name: 'Girih Tile Table', subtitle: 'Lay the five girih tiles edge to edge: the strapwork draws itself',
      blurb: 'Girih is Persian for knot: patterns of stars and straight lines. These five tiles have edges of one length and angles that are multiples of 36°. Two lines cross in the middle of every edge at 54°, so they always run on into the next tile. Drag tiles from the tray on the drawing; tap an open edge, then a tile in the tray, to put it there. The Topkapı scroll, a scroll of patterns from the late 15th or the 16th century, shows tiles like these drawn lightly under its patterns.',
      params: [
        gD('tiles', GIRIH_PATCH.ring10), gD('at', girihFitted(GIRIH.read(GIRIH_PATCH.ring10)).at),
        gP('Ready beginnings', [['ring10', 'Ring of ten decagons'], ['rays10', 'Ten rays'], ['pentaring', 'Decagon in pentagons'], ['penta5', 'Pentagons and decagons'], ['star5d', 'Five arms'], ['star5', 'Star of five rhombi'], ['hex5', 'Five long hexagons'], ['net', 'Decagons and bow ties'], ['columns', 'Decagons in columns'], ['pentarows', 'Rows with pentagons']].map(([k, label]) => girihButton(label, '', () => girihDo.start(k))), { tip: 'Puts a finished patch on the table, to go on from. Undo brings back what was there.' }),
        gP('Put a tile at the marked edge', GIRIH.KINDS.map(k => girihButton(girihNames[k], '', () => girihDo.put(k))), { tip: 'The open edge with the green arrow is the marked one. After a click on the drawing, the keys 1 to 5 do the same.' }),
        gP('Work on the table', [girihButton('Previous edge', 'Arrow left', () => girihDo.edge(-1)), girihButton('Next edge', 'Arrow right', () => girihDo.edge(1)), girihButton('Turn the tile', 'Key T', () => girihDo.turn(1)), girihButton('Remove the tile', 'Delete key', () => girihDo.remove()), girihButton('Undo', 'Ctrl+Z', () => girihDo.back('undo', 'redo')), girihButton('Redo', 'Ctrl+Y', () => girihDo.back('redo', 'undo')), girihButton('Fit to the page', '', () => girihDo.fit()), girihButton('Clear the table', '', () => girihDo.clear())], { tip: 'Moves the marked edge, and turns or removes the chosen tile. If none is chosen, that is the tile laid last.' }),
        gS('strap', 'Strapwork', 'band', girihStyles, { tip: 'Single lines, or bands that pass over and under each other in turn.' }),
        gS('colour', 'Colour', 'shape', [['shape', 'Each shape its own'], ['stars', 'Stars and ground'], ['tile', 'By tile'], ['none', 'None']], { tip: 'What gets a colour: every shape between the lines, only the stars against the ground, or the tiles themselves.' }),
        girihPalettes(),
        gB('edges', 'Show the edges of the tiles', false, { tip: 'Draws the tiles as thin lines under the strapwork. In the finished pattern they are normally hidden.' }),
        gR('size', 'Size of the tiles (%)', girihFitted(GIRIH.read(GIRIH_PATCH.ring10)).size, 20, 300, 1, { tip: 'Makes the tiles smaller, for room to go on, or larger. The line under the drawing gives the edge in mm.' }),
        gR('width', 'Width of the bands (% of an edge)', 16, 6, 32, 1, { adv: true, on: P => P.strap === 'band', tip: 'How wide the woven bands are, compared with the edge of a tile.' }),
        gR('tint', 'Strength of the colours (%)', 100, 15, 100, 1, { adv: true, on: P => P.colour !== 'none', tip: 'How strong the colours are. Pale colours leave room for drawing.' }),
        gB('round', 'Line round the outside', true, { adv: true, tip: 'Draws the outside edge of the patch, so that the pieces at the rim are closed as well.' }),
        gB('rimfill', 'Colour the pieces at the rim', true, { adv: true, on: P => P.colour === 'shape' || P.colour === 'stars', tip: 'Also colours the unfinished pieces between the last lines and the outside edge.' }),
        gB('help', 'Turn a tile by itself to fit', true, { adv: true, tip: 'When a dragged tile does not fit as it lies, it is turned in steps of 36° until it does.' }),
        gB('tray', 'Tray on the drawing', true, { adv: true, tip: 'Shows the tiles and the buttons for turning, removing and undoing on the screen. They are never in a file.' }),
        gB('frame', 'Frame', false, { adv: true, tip: 'Draws a faint circle round the finished drawing.' })
      ],
      steps: [['Tiles', 'Lay the tiles edge to edge.'], ['Middles', 'Mark the middle of every edge. Two lines start there, at 54° to the edge.'], ['Lines', 'In each tile, draw the lines from the middles until they meet.'], ['Shapes', 'The edges of the tiles can go now: stars and other shapes are left.'], ['Ink', 'Ink the strapwork and colour the shapes.']],
      summary: P => TX('Tiles: {1}', Math.floor(P.tiles.length / 5)),
      pointer: girihHand,
      draw(h, P, st) {
        const list = girihList(P), k = girihMM(P, h.R), at = p => [(p[0] + P.at[0]) * k, (p[1] + P.at[1]) * k], pal = girihPalette(h, P), fine = Math.max(0.45, Math.min(1.3, k * 0.2));
        if ((P.frame && st >= 4) || !list.length) h.frame();
        if (!list.length) return TX('The table is empty. Drag a tile from the tray, or press one of the buttons.');
        const B = girihBuilt(P.tiles, list), edges = () => h.polys(B.edges.map(e => e.map(at)), false), alpha = P.tint / 100;
        if (st <= 2) {
          h.guide(st ? 0.55 : 0.9, st ? [4, 3] : []); edges();
          if (st >= 1) h.dots(B.edges.map(e => at([(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2])), Math.min(0.9, k * 0.07), '#9c2f1e');
          if (st === 1) {   // the angle, in one tile
            const t = list[0], S = GIRIH.strap(t), r = 0.24 * k;
            t.dirs.forEach((d, i) => { const m = at(S.mid[i]), a = d * 36 * DEG; h.colour('#9c2f1e', 0.9, 0.9).arc(m[0], m[1], r, a, a + 54 * DEG).arc(m[0], m[1], r, a + 126 * DEG, a + 180 * DEG); [54, 126].forEach(g => h.line(m[0], m[1], m[0] + 1.7 * r * Math.cos(a + g * DEG), m[1] + 1.7 * r * Math.sin(a + g * DEG))); });
            h.text('54°', at(t.c)[0], at(t.c)[1], Math.max(2.4, 0.34 * k), '#9c2f1e');
          }
          if (st === 2) h.ink(fine).polys(B.loops.map(l => l.map(at)), true);
        } else {
          if (P.colour === 'tile') list.forEach(t => h.fillPoly(t.v.map(at), pal[GIRIH.KINDS.indexOf(t.kind)], alpha));
          else if (P.colour !== 'none') B.shapes.forEach(s => { if (s.kind === 'rim' && !P.rimfill) return; const i = girihIndex(s); h.fillPoly(s.pts.map(at), P.colour === 'stars' ? pal[i < 5 ? 0 : 5] : pal[i], alpha); });
          if (P.edges || st === 3) { h.guide(st === 3 ? 0.4 : 0.8, st === 3 ? [4, 3] : []); edges(); }
          if (P.round && st >= 4) h.ink(fine * 0.8).polys(girihOutline(B).map(l => l.map(at)), true);
          girihStrap(h, B, { at, style: st >= 4 ? P.strap : 'line', width: P.width / 100, band: pal[8], w: st >= 4 && P.strap === 'line' ? fine * 1.5 : fine });
        }
        return TX('Tiles: {1} ({2}). Every edge is {3} mm long.', list.length, girihCount(list), k.toFixed(1));
      }
    });

    /* ================= TWO LEVELS ================= */
    const GIRIH_2 = { id: 'girih-two', max: 3700 };
    // the large patch and its small tiles, everything measured in small edges
    function girihLevels(P) {
      const big = P.patch === 'own' ? P.own : GIRIH_PATCH[P.patch];
      return girihKeep(['levels', big, P.rule, P.levels].join(' '), () => {
        const list = GIRIH.read(big), bow = P.rule !== 'all' && list.some(t => t.kind === 'B'), out = { list, sets: [], many: false, cut: 0, rule: bow ? 'all' : P.rule, bow };
        let now = list, ids = P.levels > 2 ? [out.rule, 'all'] : [out.rule];
        ids.forEach((id, i) => {
          const rule = GIRIH_RULES[id], k = rule.a + rule.b * GIRIH.PHI, guess = now.reduce((a, t) => a + Math.abs(GIRIH.areaOf(t.v)), 0) * k * k / 3;
          if (guess > GIRIH_2.max) { out.many = i + 1; ids = []; return; }
          if (out.many) return;
          const next = GIRIH.divide(now, rule); if (P.patch === 'own' || i) out.cut += GIRIH.untangle(next); out.sets.push(next); now = next.list;
        });
        return out;
      });
    }
    defGen({
      id: 'girih-two', group: 'Pattern generators', lib: 'Girih, Penrose and other tilings that never repeat', name: 'Girih on Two Levels', subtitle: 'Large girih tiles filled exactly with small ones: a pattern inside a pattern',
      blurb: 'Each large girih tile is filled with small ones of the same five shapes. A small decagon lies on every corner of a large tile, and the small tiles along an edge are mirrored across it, so neighbours always fit. The large lines cross each other in the middle of a small tile or of a small edge. The Darb-i Imam shrine in Isfahan, begun in 1453, is a well-known building with patterns on two levels. Some of its tiles may be from a later time. The divisions here were worked out by computer for this program and are not copied from a building. Three of the four cannot fill a bow tie, so a patch with bow ties always gets the fourth.',
      params: [
        gD('own', ''),
        gS('patch', 'Large tiles', 'pentaring', [['deca', 'One decagon (10-fold)'], ['penta', 'One pentagon (5-fold)'], ['pentaring', 'Decagon in pentagons (10-fold)'], ['star5', 'Star of five rhombi (5-fold)'], ['hex5', 'Five long hexagons (5-fold)'], ['penta5', 'Pentagons and decagons (5-fold)'], ['few5', 'Decagons and bow ties (5-fold)'], ['ring10', 'Ring of ten decagons, with bow ties (10-fold)'], ['own', 'The patch taken from the table']], { tip: 'The large tiles that are filled with small ones.' }),
        gP('Your own large tiles', [girihButton('Take the patch from the table', '', () => { const P = girihP(); return P.tiles ? { own: P.tiles, patch: 'own' } : girihSay('The girih tile table is empty.'); })], { tip: 'Copies the tiles that now lie on the Girih Tile Table. Later changes there do not change this drawing.' }),
        gS('rule', 'Division', 'mid', [['few', '3.6 times smaller, without bow ties'], ['mid', '5.9 times smaller, without bow ties'], ['dec', '7.2 times smaller, without bow ties'], ['all', '9.5 times smaller, all five tiles']], { tip: 'How much smaller the small tiles are. The first three cannot fill a large bow tie: for a patch with bow ties the last one is always used.' }),
        gS('large', 'Large strapwork', 'band', girihStyles.concat([['none', 'Not shown']]), { tip: 'How the lines of the large tiles are drawn over the small pattern.' }),
        gS('strap', 'Small strapwork', 'line', girihStyles, { tip: 'How the lines of the small tiles are drawn.' }),
        gS('colour', 'Colour', 'large', [['large', 'By the large shapes'], ['shape', 'Each small shape its own'], ['stars', 'Small stars and ground'], ['none', 'None']], { tip: 'By the large shapes: small stars take the colour of the large shape they lie in, so that both levels show.' }),
        girihPalettes(),
        gB('edges', 'Show the edges of the large tiles', false, { tip: 'Draws the large tiles over the pattern.' }),
        gR('bigW', 'Width of the large bands (% of a large edge)', 9, 3, 24, 1, { adv: true, on: P => P.large === 'band', tip: 'How wide the bands of the large strapwork are, compared with the edge of a large tile.' }),
        gR('bigL', 'Thickness of the large lines (×)', 1, 0.3, 4, 0.1, { adv: true, on: P => P.large !== 'none', tip: 'Makes only the large lines, or the outlines of the large bands, thinner or thicker.' }),
        gR('width', 'Width of the small bands (% of a small edge)', 18, 6, 32, 1, { adv: true, on: P => P.strap === 'band', tip: 'How wide the bands of the small strapwork are, compared with the edge of a small tile.' }),
        gB('smallE', 'Show the edges of the small tiles', false, { adv: true, tip: 'Draws the small tiles as thin lines under the strapwork.' }),
        gS('levels', 'Levels', 2, [[2, 'Two'], [3, 'Three, for one tile only']], { adv: true, tip: 'With three, the small tiles are divided once more, 9.5 times smaller. This works for one pentagon, and for small patches of your own.' }),
        gR('tint', 'Strength of the colours (%)', 100, 15, 100, 1, { adv: true, on: P => P.colour !== 'none', tip: 'How strong the colours are. Pale colours leave room for drawing.' }),
        gB('round', 'Line round the outside', true, { adv: true, tip: 'Draws the outside edge of the patch, so that the pieces at the rim are closed as well.' }),
        gB('frame', 'Frame', false, { adv: true, tip: 'Draws a faint circle round the finished drawing.' })
      ],
      steps: [['Large tiles', 'Lay the large tiles edge to edge.'], ['Large lines', 'Draw the strapwork of the large tiles.'], ['Division', 'Fill every large tile with small ones: a decagon on each corner, then the edges, then the inside.'], ['Small lines', 'Draw the strapwork of the small tiles.'], ['Ink', 'Ink both levels and colour the shapes.']],
      summary: P => { const r = GIRIH_RULES[girihLevels(P).rule]; return TX('{1} times smaller', (r.a + r.b * GIRIH.PHI).toFixed(1)); },
      draw(h, P, st) {
        const L = girihLevels(P), pal = girihPalette(h, P), alpha = P.tint / 100;
        if ((P.frame && st >= 4) || !L.list.length) h.frame();
        if (!L.list.length) return TX('No patch was taken from the table yet: press the button above, or choose another one.');
        const own = (P.patch === 'own' ? P.own : P.patch) + ' ' + L.rule, big = girihBuilt('big ' + own, L.list), last = L.sets[L.sets.length - 1], K = L.sets.reduce((a, s) => a * s.k, 1);
        const m = girihKeep(['reach', own, L.sets.length].join(' '), () => { const o = GIRIH.middle(L.list), c = [o.c[0] * K, o.c[1] * K]; let r = o.r * K; if (last) last.list.forEach(t => t.v.forEach(p => { r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1])); })); return { c, r }; });
        const k = 0.97 * h.R / m.r, at = p => [(p[0] - m.c[0]) * k, (p[1] - m.c[1]) * k], up = p => at([p[0] * K, p[1] * K]), kBig = k * K, thick = Math.max(0.9, Math.min(1.8, kBig * 0.13));
        const bigEdges = () => h.polys(big.edges.map(e => e.map(up)), false), bigStrap = style => girihStrap(h, big, { at: up, style, width: P.bigW / 100, band: pal[8], w: thick * P.bigL });
        const says = [L.many ? TX('This patch would give too many small tiles to draw: choose fewer large ones, or a smaller division.') : '', L.bow ? TX('This patch has bow ties, so the division 9.5 times smaller is used: the others cannot fill a bow tie.') : '', L.cut ? TX('{1} small tiles at a narrow gap are left out: they would lie over each other.', L.cut) : ''].filter(Boolean).join(' ');
        if (st <= 1 || !last) {
          h.guide(st ? 0.5 : 0.9, st ? [4, 3] : []); bigEdges();
          if (st) bigStrap(st >= 4 && P.large === 'band' ? 'band' : 'line');
          return says || TX('Large tiles: {1}.', L.list.length);
        }
        const small = girihBuilt(['small', own, L.sets.length].join(' '), last.list), fine = Math.max(0.3, Math.min(1.1, k * 0.24));
        const smallEdges = () => h.polys(small.edges.map(e => e.map(at)), false);
        if (st === 2) { h.guide(0.75, []); smallEdges(); h.colour('#9c2f1e', 1.3, 0.9); bigEdges(); }
        else {
          if (st >= 4 && P.colour !== 'none') {
            const inBig = P.colour === 'large' ? girihKeep('where ' + small.id, () => {   // the large shape round the middle of each small one
              const boxes = big.shapes.map(s => ({ i: girihIndex(s), v: s.pts, x0: Math.min(...s.pts.map(p => p[0])), x1: Math.max(...s.pts.map(p => p[0])), y0: Math.min(...s.pts.map(p => p[1])), y1: Math.max(...s.pts.map(p => p[1])) }));
              return small.shapes.map(s => { const n = s.pts.length, c = [s.pts.reduce((a, p) => a + p[0], 0) / n / K, s.pts.reduce((a, p) => a + p[1], 0) / n / K], b = boxes.find(o => c[0] >= o.x0 && c[0] <= o.x1 && c[1] >= o.y0 && c[1] <= o.y1 && girihIn(o, c)); return b && !girihNear(b.v, c) ? b.i : 5; });
            }) : null;
            const light = pal.map(col => girihLight(col, 0.72));
            small.shapes.forEach((s, n) => { const i = girihIndex(s); h.fillPoly(s.pts.map(at), inBig ? (i < 5 ? (inBig[n] < 5 ? pal[inBig[n]] : pal[7]) : inBig[n] < 5 ? light[inBig[n]] : pal[5]) : P.colour === 'stars' ? pal[i < 5 ? 0 : 5] : pal[i], alpha); });
          }
          if (P.smallE && st >= 4) { h.guide(0.7, []); smallEdges(); }
          if (P.round && st >= 4) h.ink(fine).polys(girihOutline(small).map(l => l.map(at)), true);
          girihStrap(h, small, { at, style: st >= 4 ? P.strap : 'line', width: P.width / 100, band: girihLight(pal[8], 0.4), w: fine });
          if (st >= 4 && L.sets.length > 1) { const mid = girihBuilt(['mid', own].join(' '), L.sets[0].list), K2 = L.sets[1].k; girihStrap(h, mid, { at: p => at([p[0] * K2, p[1] * K2]), style: P.large === 'band' ? 'band' : 'line', width: 0.12, band: pal[8], w: fine * 1.3 }); }
          if (st === 3) { h.colour('#9c2f1e', 1.3, 0.9).polys(big.loops.map(l => l.map(up)), true); }
          else { if (P.edges) { h.colour('#9c2f1e', 1.2, 0.85); bigEdges(); } if (P.large !== 'none') bigStrap(P.large); }
        }
        return [says, TX('Large tiles: {1}. Small tiles: {2}. A small edge is {3} mm long.', L.list.length, last.list.length, k.toFixed(1))].filter(Boolean).join(' ');
      }
    });
