    /**
     * ============================================================================
     * V11: ZELLIJ COMPOSER (idea 31): cut tiles laid round a star, ring by ring, always in full symmetry.
     *
     * How it stays exact. Every side of every tile is 1 long and points in one of M directions, so a corner is a sum of roots of unity.
     * It is kept as 8 whole numbers (its place in the ring of integers of the M-th cyclotomic field): two corners are the same place
     * exactly when their numbers are the same. Nothing is rounded, so nothing can creep apart, however many rings there are.
     * Lengths across the tiles are then sums of 1 and root 2 (8 and 16 points), of 1, root 2 and root 3 (12 and 24) and so on.
     *
     * A tile is offered at a side of the present edge when it and all its copies (turned and mirrored round the centre)
     *   - share that whole side, meet other tiles only corner to corner and side to side, and overlap nothing
     *   - leave no corner that is too narrow for any tile, and no gap that the tiles cannot close (closing is really tried)
     * ============================================================================
     */
    const ZJ = (() => {
      const TAU2 = Math.PI * 2, EPS = 1e-7;
      // zeta^k as 8 whole numbers, for M = 16 (x^8 = -1), 24 (x^8 = x^4 - 1) and 20 (x^8 = x^6 - x^4 + x^2 - 1)
      const RULE = { 16: { 0: -1 }, 24: { 4: 1, 0: -1 }, 20: { 6: 1, 4: -1, 2: 1, 0: -1 } };
      const fields = {};
      function field(M) {
        if (fields[M]) return fields[M];
        const pow = [[1, 0, 0, 0, 0, 0, 0, 0]];
        for (let k = 1; k < M; k++) { const was = pow[k - 1], next = [0, ...was.slice(0, 7)], top = was[7]; Object.keys(RULE[M]).forEach(i => { next[i] += top * RULE[M][i]; }); pow.push(next); }
        const cos = [], sin = []; for (let k = 0; k < M; k++) { cos.push(Math.cos(TAU2 * k / M)); sin.push(Math.sin(TAU2 * k / M)); }
        return (fields[M] = { M, pow, cos, sin });
      }
      const mod = (a, m) => ((a % m) + m) % m;
      const plus = (a, b) => a.map((v, i) => v + b[i]);
      const minus = (a, b) => a.map((v, i) => v - b[i]);
      const keyOf = v => v.join();
      const NIL = [0, 0, 0, 0, 0, 0, 0, 0];
      // multiplied by zeta^j, or first mirrored (zeta^i becomes zeta^-i)
      function turned(F, v, j, flip) { const out = NIL.slice(); v.forEach((x, i) => { if (x) { const p = F.pow[mod((flip ? -i : i) + j, F.M)]; for (let k = 0; k < 8; k++) out[k] += x * p[k]; } }); return out; }
      const xyOf = (F, v) => { let x = 0, y = 0; for (let i = 0; i < 8; i++) if (v[i]) { x += v[i] * F.cos[i]; y += v[i] * F.sin[i]; } return [x, y]; };
      const areaOf = pts => { let s = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) s += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1]; return s / 2; };

      // The tiles: a letter that stands in saved work (never change one), the name, and the inner angles, going round. All sides are 1.
      const rep = (list, n) => Array.from({ length: n }, () => list).flat();
      const SHAPES = [
        ['k', 'Eight-point star (khatam)', rep([90, 225], 8), 'blue', 9],
        ['o', 'Octagon', rep([135], 8), 'white', 7],
        ['h', 'Long hexagon', rep([90, 135, 135], 2), 'green', 8],
        ['s', 'Square', rep([90], 4), 'ochre', 6],
        ['z', 'Lozenge 45°', rep([45, 135], 2), 'black', 5],
        ['f', 'Four-point star', rep([45, 225], 4), 'red', 6],
        ['c', 'Pointed cross', rep([90, 135, 270, 135], 4), 'green', 7],
        ['a', 'Arrow', [90, 135, 45, 270, 45, 135], 'turq', 4],
        ['y', 'Sharp eight-point star', rep([45, 270], 8), 'red', 6],
        ['g', 'Double hexagon', rep([90, 135, 180, 135], 2), 'turq', 3],
        ['n', 'Narrow lozenge 22.5°', rep([22.5, 157.5], 2), 'white', 0],
        ['w', 'Wide lozenge 67.5°', rep([67.5, 112.5], 2), 'ochre', 5],
        ['j', 'Narrow long hexagon', rep([45, 157.5, 157.5], 2), 'green', 6],
        ['q', 'Blunt long hexagon', rep([135, 112.5, 112.5], 2), 'turq', 6],
        ['b', 'Bow tie', rep([67.5, 67.5, 225], 2), 'red', 5],
        ['x', 'Broad four-point star', rep([67.5, 202.5], 4), 'red', 6],
        ['t', 'Triangle', rep([60], 3), 'ochre', 4],
        ['d', 'Lozenge 60°', rep([60, 120], 2), 'red', 5],
        ['i', 'Lozenge 30°', rep([30, 150], 2), 'black', 4],
        ['v', 'Lozenge 75°', rep([75, 105], 2), 'turq', 4],
        ['e', 'Hexagon', rep([120], 6), 'white', 7],
        ['m', 'Shield', rep([90, 150], 3), 'green', 7],
        ['l', 'Long hexagon 60°', rep([60, 150, 150], 2), 'green', 6],
        ['u', 'House', [90, 150, 60, 150, 90], 'turq', 4],
        ['r', 'Six-point star', rep([60, 240], 6), 'blue', 8],
        ['p', 'Four-point star 60°', rep([60, 210], 4), 'red', 6],
        ['A', 'Twelve-sided tile', rep([150], 12), 'white', 7],
        ['B', 'Twelve-point star', rep([90, 240], 12), 'blue', 9],
        ['C', 'Pentagon', rep([108], 5), 'white', 7],
        ['D', 'Ten-sided tile', rep([144], 10), 'blue', 7],
        ['E', 'Long hexagon 72°', rep([72, 144, 144], 2), 'green', 8],
        ['F', 'Bow tie 72°', rep([72, 72, 216], 2), 'red', 7],
        ['G', 'Lozenge 72°', rep([72, 108], 2), 'ochre', 6],
        ['H', 'Lozenge 36°', rep([36, 144], 2), 'black', 4],
        ['I', 'Five-point star', rep([36, 252], 5), 'red', 6],
        ['J', 'Ten-point star', rep([72, 252], 10), 'blue', 9]
      ].map(([id, name, angles, col, like]) => ({ id, name, angles, col, like, n: angles.length }));
      const byId = {}; SHAPES.forEach((s, i) => { byId[s.id] = s; s.i = i; });

      // The star in the middle: its points n, the field M, the angle all corners are a multiple of, and its own sharpness
      const STARS = {
        8: { n: 8, M: 16, unit: 45, tip: 90 }, '8s': { n: 8, M: 16, unit: 45, tip: 45 },
        '16b': { n: 16, M: 16, unit: 22.5, tip: 90 }, 16: { n: 16, M: 16, unit: 22.5, tip: 67.5 }, '16s': { n: 16, M: 16, unit: 22.5, tip: 45 },
        '24b': { n: 24, M: 24, unit: 15, tip: 75 }, 24: { n: 24, M: 24, unit: 15, tip: 45 }, '24s': { n: 24, M: 24, unit: 15, tip: 30 },
        12: { n: 12, M: 24, unit: 30, tip: 60 }, '12b': { n: 12, M: 24, unit: 30, tip: 90 },
        10: { n: 10, M: 20, unit: 36, tip: 72 }, 6: { n: 6, M: 24, unit: 30, tip: 60 }
      };

      function setup(starId, fine) {
        const S = STARS[starId] || STARS[8], F = field(S.M), unit = fine && S.unit === 45 ? 22.5 : S.unit, deg = 360 / S.M;
        const shapes = SHAPES.filter(s => s.angles.every(a => Math.abs(a / unit - Math.round(a / unit)) < 1e-9)).map(s => {
          const dirs = []; let d = 0; s.angles.forEach((a, i) => { if (i) d += Math.round((180 - a) / deg); dirs.push(mod(d, S.M)); });
          let same = s.n; for (let k = 1; k < s.n; k++) if (s.n % k === 0 && s.angles.every((a, i) => a === s.angles[(i + k) % s.n])) { same = k; break; }
          return { id: s.id, s, dirs, ang: s.angles.map(a => Math.round(a / deg)), same };   // same: after so many sides it repeats
        });
        const least = Math.min(...shapes.map(s => Math.min(...s.ang)));
        return { S, F, unit, deg, shapes, least, step: S.M / S.n };
      }

      const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
      const inside = (p, pts) => { let hit = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit; } return hit; };
      const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
      const CLEAR = 0.35;   // a corner stays at least this far from a side it does not touch: less than the narrowest tile needs

      // Do two tiles lie over each other, or so close or so shifted along a side that nothing fits between them?
      function clash(A, B) {
        if (Math.hypot(A.c[0] - B.c[0], A.c[1] - B.c[1]) > A.r + B.r + CLEAR) return false;
        const near = (P, Q) => P.xy.some((p, i) => { if (Q.has.has(P.k[i])) return false; return Q.xy.some((a, j) => segDist(p, a, Q.xy[(j + 1) % Q.xy.length]) < CLEAR); });
        if (near(A, B) || near(B, A)) return true;
        const na = A.xy.length, nb = B.xy.length;
        for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
          const a = A.xy[i], b = A.xy[(i + 1) % na], p = B.xy[j], q = B.xy[(j + 1) % nb];
          if (side(a, b, p) * side(a, b, q) < -EPS && side(p, q, a) * side(p, q, b) < -EPS) return true;
        }
        return A.near.some(p => inside(p, B.xy)) || B.near.some(p => inside(p, A.xy));   // one inside the other, or the same place twice
      }

      class Patch {
        constructor(starId, fine) {
          const U = setup(starId, fine), { S, F } = U; this.U = U; this.F = F; this.M = F.M; this.n = S.n; this.orbits = []; this.tiles = []; this.edges = new Map(); this.trace = null; this.work = 0;
          const angles = rep([S.tip, 360 - S.tip - 360 / S.n], S.n), dirs = []; let d = 0; angles.forEach((a, i) => { if (i) d += Math.round((180 - a) / U.deg); dirs.push(mod(d, this.M)); });
          const star = this.make('*', NIL, dirs); this.star = star;
          this.mid = star.c; const first = star.xy[0]; this.axis = Math.atan2(first[1] - this.mid[1], first[0] - this.mid[0]); this.reach = Math.hypot(first[0] - this.mid[0], first[1] - this.mid[1]);
          // the turns and mirrors that bring the star onto itself, exactly: z -> zeta^j z (or its mirror image) + t
          const flip = dirs[0] + dirs[dirs.length - 1] + this.M / 2; this.maps = [];
          for (let k = 0; k < S.n; k++) { const t = star.v[2 * k]; this.maps.push({ j: k * U.step, f: false, t }, { j: k * U.step + flip, f: true, t }); }
          this.add([star]);
        }
        // a tile from its first corner and its directions
        make(id, start, dirs) { const v = [start]; for (let i = 0; i < dirs.length - 1; i++) v.push(plus(v[i], this.F.pow[dirs[i]])); return this.dress(id, v); }
        dress(id, v) {
          const xy = v.map(p => xyOf(this.F, p)), k = v.map(keyOf), n = xy.length; let x = 0, y = 0; xy.forEach(p => { x += p[0]; y += p[1]; });
          const c = [x / n, y / n], r = Math.max(...xy.map(p => Math.hypot(p[0] - c[0], p[1] - c[1])));
          const near = xy.map((a, i) => { const b = xy[(i + 1) % n]; return [(a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.02, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.02]; });
          return { id, v, k, has: new Set(k), xy, c, r, near };
        }
        copies(tile) {
          const seen = new Set(), out = [];
          this.maps.forEach(m => { let v = tile.v.map(p => plus(turned(this.F, p, m.j, m.f), m.t)); if (m.f) v.reverse(); const name = v.map(keyOf).sort().join(';'); if (seen.has(name)) return; seen.add(name); out.push(this.dress(tile.id, v)); });
          return out;
        }
        // puts a set of copies down; false (and nothing changed) when a side is taken already
        add(set) {
          const gone = [], fresh = [], undo = () => { fresh.forEach(k => this.edges.delete(k)); gone.forEach(([k, e]) => this.edges.set(k, e)); };
          for (const t of set) for (let i = 0; i < t.v.length; i++) {
            const j = (i + 1) % t.v.length, name = t.k[i] + '|' + t.k[j], back = t.k[j] + '|' + t.k[i];
            if (this.edges.has(name)) { undo(); return false; }
            const e = this.edges.get(back);
            if (e) { this.edges.delete(back); const at = fresh.indexOf(back); if (at >= 0) fresh.splice(at, 1); else gone.push([back, e]); }
            else { const a = t.xy[i], b = t.xy[j]; this.edges.set(name, { name, ka: t.k[i], kb: t.k[j], a: t.v[i], b: t.v[j], A: a, B: b, d: mod(Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) / TAU2 * this.M), this.M) }); fresh.push(name); }
          }
          this.orbits.push({ set, gone, fresh }); this.tiles.push(...set); this.trace = null; return true;
        }
        undo() { const o = this.orbits.pop(); o.fresh.forEach(k => this.edges.delete(k)); o.gone.forEach(([k, e]) => this.edges.set(k, e)); this.tiles.length -= o.set.length; this.trace = null; return o; }
        // Goes round the outside of the edge: the free angle at both ends of each side, and the loops (area > 0: a gap closed all round)
        look() {
          if (this.trace) return this.trace;
          const M = this.M, from = new Map(), seen = new Set(), loops = []; let least = M;
          this.edges.forEach(e => { if (!from.has(e.kb)) from.set(e.kb, []); from.get(e.kb).push(e); });
          this.edges.forEach(first => {
            if (seen.has(first)) return;
            const list = []; let e = first;
            do { seen.add(e); list.push(e); let best = null, turn = Infinity; for (const o of from.get(e.ka)) { const g = mod(e.d - (o.d + M / 2), M) || M; if (g < turn) { turn = g; best = o; } } e.free = turn; best.freeB = turn; least = Math.min(least, turn); e = best; } while (e !== first && list.length < 5000);
            loops.push({ list, pts: list.map(o => o.B), area: areaOf(list.map(o => o.B)) });
          });
          return (this.trace = { loops, least });
        }
        place(e) { const x = (e.A[0] + e.B[0]) / 2 - this.mid[0], y = (e.A[1] + e.B[1]) / 2 - this.mid[1], part = TAU2 / this.n; let a = mod(Math.atan2(y, x) - this.axis, TAU2); if (TAU2 - a < 1e-6) a = 0; return { r: Math.round(Math.hypot(x, y) * 1e4) / 1e4, a: Math.round(a * 1e5) / 1e5, main: a <= part / 2 + 1e-6 }; }
        // One side of each kind along the edge, those nearest the middle first: the places where a tile can go
        spots(only) {
          this.look(); const out = [];
          (only || this.edges).forEach(e => { const p = this.place(e); if (p.main) out.push({ e, r: p.r, a: p.a }); });
          return out.sort((p, q) => p.r - q.r || p.a - q.a);
        }
        // the tile of a shape with its side j on the free side e, or null when its corners are too wide or leave too little
        lay(shape, j, e) {
          const n = shape.dirs.length, free = [e.freeB, e.free], ang = [shape.ang[j], shape.ang[(j + 1) % n]], least = this.U.least;
          for (let i = 0; i < 2; i++) { const rest = free[i] - ang[i]; if (rest < 0 || (rest > 0 && rest < least)) return null; }
          const turn = e.d + this.M / 2 - shape.dirs[j], dirs = shape.dirs.map(d => mod(d + turn, this.M)); let start = e.b; for (let i = 0; i < j; i++) start = minus(start, this.F.pow[dirs[i]]);
          return this.make(shape.id, start, dirs);
        }
        // All copies of a tile when they fit, else null
        fit(tile) {
          this.work++;
          for (const t of this.tiles) if (clash(tile, t)) return null;
          const set = this.copies(tile);
          for (let i = 1; i < set.length; i++) if (clash(set[0], set[i])) return null;
          return set;
        }
        // The tiles that fit at a free side, the likeliest first. deep: also try whether what stays open can be closed
        fits(e, deep, max) {
          this.look(); const out = [], seen = new Set();
          for (const shape of this.U.shapes) for (let j = 0; j < shape.same; j++) {
            const tile = this.lay(shape, j, e); if (!tile) continue;
            const name = tile.k.slice().sort().join(';'); if (seen.has(name)) continue; seen.add(name);
            const set = this.fit(tile); if (!set || !this.add(set)) continue;
            const t = this.look(), ok = t.least >= this.U.least && (!deep || this.sound(set));
            this.undo();
            if (ok) { out.push({ shape, j, set, like: shape.s.like + (set.length === this.n ? 3 : 0) }); if (max && out.length >= max) break; }
          }
          this.look(); return out;
        }
        // Can every closed gap be filled, and is there a tile for every hollow that these tiles made?
        sound(set) {
          const box = { left: 40 }; if (!this.close(box)) return false;
          const mine = new Set(); set.forEach(t => t.k.forEach(k => mine.add(k)));
          const near = [...this.edges.values()].filter(e => (mine.has(e.ka) && e.free < this.M / 2) || (mine.has(e.kb) && e.freeB < this.M / 2)); if (!near.length) return true;
          return this.spots(near).every(s => this.fits(s.e, false, 1).length);
        }
        // Tries to fill the closed gaps; keep: leave the filling in place
        close(box, keep) {
          const gap = this.look().loops.find(l => l.area > 0 && l.list.some(e => this.place(e).main)); if (!gap) return true;
          if (box.left-- <= 0) return false;
          const spots = this.spots(gap.list); spots.sort((p, q) => Math.min(p.e.free, p.e.freeB) - Math.min(q.e.free, q.e.freeB));
          const all = keep ? this.spots() : null;
          for (const f of this.fits(spots[0].e, false).sort((p, q) => q.like - p.like)) {
            this.add(f.set); if (keep) this.orbits[this.orbits.length - 1].how = { spot: all.findIndex(s => s.e === spots[0].e), j: f.j, id: f.shape.id };
            if (this.close(box, keep)) { if (!keep) this.undo(); return true; }
            this.undo();
          }
          return false;
        }
        good(set) { this.add(set); const ok = this.sound(set); this.undo(); return ok; }
        // Goes on by itself, ring by ring: chance() gives numbers from 0 to 1, wild how much they count. Turns back when a place has no
        // tile. most: no new ring after so many tiles. The tiles laid carry how = { spot, j, id }, as if a person had chosen them
        grow(rings, chance, wild, most) {
          for (let ring = 0; ring < rings && this.tiles.length < most; ring++) {
            const base = this.orbits.length, goal = new Set(this.edges.keys()), stack = []; let left = 120;
            for (; left > 0; left--) {
              const all = this.spots(), spots = all.filter(s => goal.has(s.e.name)); if (!spots.length) break;
              // the narrowest hollow of those nearest the middle
              const s = spots.filter(q => q.r < spots[0].r + 0.8).sort((p, q) => Math.min(p.e.free, p.e.freeB) - Math.min(q.e.free, q.e.freeB) || p.r - q.r || p.a - q.a)[0], late = this.orbits.slice(-3);
              const list = this.fits(s.e, false); list.forEach(f => { f.how = { spot: all.indexOf(s), j: f.j, id: f.shape.id }; f.rank = f.like - 2 * late.filter(o => o.set[0].id === f.shape.id).length + wild * 12 * (chance() - 0.5); });
              let rest = list.sort((p, q) => q.rank - p.rank || p.shape.s.i - q.shape.s.i), next = rest.shift();
              for (;;) {
                while (next && !this.good(next.set)) next = rest.shift();
                if (next || !stack.length) break;
                this.undo(); rest = stack.pop(); next = rest.shift();
              }
              if (!next) { left = 0; break; }
              this.add(next.set); this.orbits[this.orbits.length - 1].how = next.how; stack.push(rest);
            }
            if (left <= 0) { while (this.orbits.length > base) this.undo(); break; }
          }
          this.close({ left: 80 }, true);
        }
        area() { return this.look().loops.reduce((s, l) => s - l.area, 0); }
      }

      // Saved work: four letters for each set of tiles, the shape, the place on the edge (two, base 36) and the side of the tile there
      const code = how => how.id + how.spot.toString(36).padStart(2, '0') + how.j.toString(36);
      function lay(patch, text) {
        for (let i = 0; i + 4 <= text.length; i += 4) {
          const shape = patch.U.shapes.find(s => s.id === text[i]), s = patch.spots()[parseInt(text.slice(i + 1, i + 3), 36)], j = parseInt(text[i + 3], 36);
          const tile = shape && s && j < shape.dirs.length && patch.lay(shape, j, s.e), set = tile && patch.fit(tile);
          if (!set || !patch.add(set)) return i / 4;
          patch.orbits[patch.orbits.length - 1].how = { id: shape.id, spot: parseInt(text.slice(i + 1, i + 3), 36), j };
        }
        return text.length / 4;
      }
      const codes = patch => patch.orbits.slice(1).map(o => code(o.how)).join('');
      return { SHAPES, byId, STARS, setup, Patch, clash, inside, areaOf, xyOf, segDist, code, lay, codes };
    })();

    /* ---------------- the generator ---------------- */
    // The glazes: a letter for saved work, the name and the colour. SETS: what each shape's own colour becomes
    const ZJ_COLS = { b: ['blue', '#1f4e9c'], l: ['light blue', '#8db7d6'], t: ['turquoise', '#2b9aa3'], g: ['green', '#1f7a4d'], o: ['ochre yellow', '#d9a02b'], r: ['red-brown', '#a8432c'], k: ['black', '#26221f'], w: ['white', '#f3ebda'] };
    const ZJ_SETS = {
      many: { blue: 'b', green: 'g', ochre: 'o', red: 'r', turq: 't', black: 'k', white: 'w', row: 'bgowrtk' },
      blue: { blue: 'b', green: 'l', ochre: 'w', red: 't', turq: 'l', black: 'k', white: 'w', row: 'bwltw' },
      green: { blue: 'g', green: 'w', ochre: 'o', red: 'k', turq: 'g', black: 'k', white: 'w', row: 'gwokw' },
      earth: { blue: 'r', green: 'k', ochre: 'o', red: 'w', turq: 'o', black: 'k', white: 'w', row: 'rwokw' }
    };
    const ZJ_GROUT = { light: '#fbf6ea', grey: '#b9b2a6', dark: '#3a332d' };
    const ZJ_KEEP = [], ZJ_PAST = [];
    const ZJ_ID = 'zellij';

    // label, title, star, rings, seed, surprise, glazes
    const ZJ_READY = [
      ['Khatams and octagons', 'An 8-point star in a wreath of octagons and stars', '8', 5, 18, 70, 'many'],
      ['Crosses', 'Pointed crosses round a sharp 8-point star', '8s', 5, 13, 70, 'many'],
      ['Sixteen', 'Long hexagons and small stars round 16 points', '16', 5, 2, 70, 'many'],
      ['Twenty-four', 'Lozenges and squares round 24 sharp points', '24s', 5, 1, 70, 'many'],
      ['Twelve', 'Shields and squares round 12 points', '12', 4, 2, 60, 'many'],
      ['Ten', 'Pentagons and long hexagons round 10 points', '10', 4, 2, 60, 'many']
    ];
    const ZJ_STARNAME = id => TX((GX[ZJ_ID].params.find(p => p.k === 'star').opts.find(o => o[0] === id) || ['', ''])[1]);

    // The patch for these settings: what was laid by hand, then the rings that grew
    function zjPatch(P) {
      const key = [P.star, !!P.fine, P.tiles, P.grow, P.grow ? P.seed + '/' + P.wild : ''].join('|');
      let hit = ZJ_KEEP.find(k => k.key === key);
      if (hit) return hit;
      const patch = new ZJ.Patch(P.star, P.fine), laid = ZJ.lay(patch, P.tiles), lost = P.tiles.length / 4 - laid;
      if (P.grow > 0 && !lost) patch.grow(P.grow, gxHelpers(null, 1, 0).rng(P.seed), P.wild / 100, 700);
      // the outline is taken now: trying tiles (fits) puts the sides back in another order, and the path would start at another corner
      hit = { key, patch, laid, lost, outline: patch.look().loops.map(l => l.pts), spots: patch.spots(), fits: [] };
      ZJ_KEEP.unshift(hit); ZJ_KEEP.length = Math.min(ZJ_KEEP.length, 4);
      return hit;
    }
    // The place chosen on the edge and what fits there
    function zjNow(P) {
      const S = zjPatch(P), at = (P.spot - 1) % S.spots.length;
      if (!S.fits[at]) S.fits[at] = S.patch.fits(S.spots[at].e, true).sort((a, b) => b.like - a.like || a.shape.s.i - b.shape.s.i);
      const list = S.fits[at];
      return { S, at, list, pick: list.length ? (P.pick - 1) % list.length : -1 };
    }
    const zjOwn = P => (P.grow > 0 ? { tiles: ZJ.codes(zjPatch(P).patch), grow: 0 } : { tiles: P.tiles, grow: 0 });   // the rings that grew become tiles laid by hand
    const ZJ_WORK = ['star', 'fine', 'tiles', 'dye', 'grow', 'seed', 'wild'];
    function zjStep(P, set) {
      const before = {}; ZJ_WORK.forEach(k => { before[k] = P[k]; });
      const after = Object.assign({}, before, set); ZJ_PAST.push({ before, after: ZJ_WORK.map(k => after[k]).join('|') }); if (ZJ_PAST.length > 60) ZJ_PAST.shift();
      return Object.assign({ spot: 1, pick: 1 }, set);
    }
    // Each gives the settings to change, or {} when there is nothing to do
    const ZJ_DO = {
      lay(P) {
        const { S, at, list, pick } = zjNow(P);
        if (pick < 0) { showToast('No tile fits here. Take the last tiles away, or choose another place.'); return {}; }
        if (S.patch.tiles.length + list[pick].set.length > 900) { showToast('That is as many tiles as this tool can hold.'); return {}; }
        const own = zjOwn(P), n = S.patch.orbits.length, dye = P.next === 'auto' ? P.dye : P.dye.padEnd(n, '.').slice(0, n) + P.next;
        return zjStep(P, { tiles: own.tiles + ZJ.code({ id: list[pick].shape.id, spot: at, j: list[pick].j }), grow: 0, dye });
      },
      undo(P) {
        const now = ZJ_WORK.map(k => P[k]).join('|'), last = ZJ_PAST[ZJ_PAST.length - 1];
        if (last && last.after === now) { ZJ_PAST.pop(); return Object.assign({ spot: 1, pick: 1 }, last.before); }
        const own = zjOwn(P); if (!own.tiles) return {};
        return { tiles: own.tiles.slice(0, -4), grow: 0, dye: P.dye.slice(0, own.tiles.length / 4), spot: 1, pick: 1 };
      },
      clear: P => zjStep(P, { tiles: '', grow: 0, dye: '' }),
      // the tiles laid last become the next ones that fit in the same place
      swap(P) {
        const own = zjOwn(P); if (!own.tiles) return {};
        const last = own.tiles.slice(-4), less = Object.assign({}, P, own, { tiles: own.tiles.slice(0, -4), spot: parseInt(last.slice(1, 3), 36) + 1, pick: 1 }), { list, at } = zjNow(less);
        const i = list.findIndex(f => ZJ.code({ id: f.shape.id, spot: at, j: f.j }) === last), f = list[(i + 1) % list.length];
        if (!f || list.length < 2) { showToast('No other tile fits in that place.'); return {}; }
        return zjStep(P, { tiles: less.tiles + ZJ.code({ id: f.shape.id, spot: at, j: f.j }), grow: 0 });
      }
    };
    const zjButton = (label, title, what) => ({ label, title, get set() { return ZJ_DO[what](gxParams(ZJ_ID)); } });

    // How the patch stands on the page: u mm per side, a corner of it in mm, and the way back. norm: the distance from the middle, measured
    // so that the frame (circle, square, octagon) is where it is 1 x its half width
    const ZJ_NORM = { circle: (x, y) => Math.hypot(x, y), square: (x, y) => Math.max(Math.abs(x), Math.abs(y)), octagon: (x, y) => Math.max(Math.abs(x), Math.abs(y), (Math.abs(x) + Math.abs(y)) * Math.SQRT1_2) };
    function zjView(P, S, R) {
      const patch = S.patch, turn = -Math.PI / 2 - patch.axis, co = Math.cos(turn), si = Math.sin(turn);
      const flat = q => { const x = q[0] - patch.mid[0], y = q[1] - patch.mid[1]; return [x * co - y * si, x * si + y * co]; };
      const norm = ZJ_NORM[P.cut]; let reach = 0, half = Infinity;
      if (!norm) patch.tiles.forEach(t => t.xy.forEach(q => { reach = Math.max(reach, Math.hypot(q[0] - patch.mid[0], q[1] - patch.mid[1])); }));
      else patch.edges.forEach(e => {       // the largest frame that is full of tiles: the nearest point of the edge (norm is convex along a side)
        const a = flat(e.A), b = flat(e.B); let lo = 0, hi = 1; const f = t => norm(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
        for (let i = 0; i < 40; i++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3; if (f(p) < f(q)) hi = q; else lo = p; }
        half = Math.min(half, f((lo + hi) / 2));
      });
      const full = P.cut === 'square' ? R * 0.9 : R, u = P.side > 0 ? P.side : norm ? full / half : R / reach;
      return { u, half: half * u, norm, to: q => { const f = flat(q); return [f[0] * u, f[1] * u]; }, back: p => { const x = p[0] / u, y = p[1] / u; return [x * co + y * si + patch.mid[0], -x * si + y * co + patch.mid[1]]; } };
    }
    const zjFrame = (kind, half) => (kind === 'circle' ? null : kind === 'square' ? [[-half, -half], [half, -half], [half, half], [-half, half]] : Array.from({ length: 8 }, (_, i) => { const a = (22.5 + 45 * i) * DEG, r = half / Math.cos(22.5 * DEG); return [r * Math.cos(a), r * Math.sin(a)]; }));
    // Every side moved d inwards (all sides are long enough: d is kept under an eighth of a side)
    function zjInset(pts, d) {
      if (!(d > 0)) return pts;
      const n = pts.length, up = ZJ.areaOf(pts) > 0 ? 1 : -1;
      return pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), u = [(p[0] - a[0]) / la, (p[1] - a[1]) / la], v = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb], k = up * d / (1 + u[0] * v[0] + u[1] * v[1]); return [p[0] - (u[1] + v[1]) * k, p[1] + (u[0] + v[0]) * k]; });
    }
    // The ring each set of tiles stands in: one more than the innermost tile it shares a side with
    function zjRings(patch) {
      const own = new Map(), ring = patch.orbits.map((o, i) => (i ? Infinity : 0)); let more = true;
      patch.orbits.forEach((o, i) => o.set.forEach(t => t.k.forEach((k, j) => own.set(k + '|' + t.k[(j + 1) % t.k.length], i))));
      while (more) { more = false; patch.orbits.forEach((o, i) => { const t = o.set[0]; t.k.forEach((k, j) => { const by = own.get(t.k[(j + 1) % t.k.length] + '|' + k); if (by !== undefined && ring[by] + 1 < ring[i]) { ring[i] = ring[by] + 1; more = true; } }); }); }
      return ring;
    }
    // The colour of each set of tiles: { col, name, id }
    function zjColours(P, S, h) {
      const page = P.cols === 'page', set = ZJ_SETS[P.cols] || ZJ_SETS.many, ring = P.by === 'ring' ? zjRings(S.patch) : null;
      return S.patch.orbits.map((o, i) => {
        const own = P.dye[i]; if (own && ZJ_COLS[own]) return { id: own, name: ZJ_COLS[own][0], col: ZJ_COLS[own][1] };
        const kind = o.set[0].id === '*' ? 'blue' : ZJ.byId[o.set[0].id].col, k = P.by === 'ring' ? ring[i] : P.by === 'set' ? i : -1;
        if (page) { const j = (k >= 0 ? k : ['blue', 'ochre', 'white', 'green', 'red', 'turq', 'black'].indexOf(kind)) % (h.pal ? 3 : 4); return { id: 'c' + j, name: '', num: j + 1, col: h.fill(j) }; }
        const id = k >= 0 ? set.row[k % set.row.length] : set[kind]; return { id, name: ZJ_COLS[id][0], col: ZJ_COLS[id][1] };
      });
    }
    // The pieces that fit, on the screen beside the drawing (above it where there is no room): cells in px from the corner of the view
    function zjTray(view, count) {
      const R = (state.baseRadiusMM || 45) * view.scale, beside = view.cx - R > 58, size = beside ? 44 : 38, most = Math.max(1, Math.floor(beside ? (state.viewH - 150) / size : (state.viewW - 16) / size));
      return Array.from({ length: count }, (_, i) => { const line = Math.floor(i / most), k = i % most; return beside ? { x: 10 + line * size, y: 12 + k * size, w: size - 4 } : { x: 8 + k * size, y: 8 + line * size, w: size - 4 }; });
    }
    const zjAid = P => P.aid && P.cut === 'free' && state.generators.stepIndex >= 4;

    defGen({
      id: ZJ_ID, group: 'Pattern generators', lib: 'Star patterns on tilings', name: 'Zellij Composer', subtitle: 'Lay cut tiles round a star, ring by ring: every tile fits exactly',
      blurb: 'Choose the star in the middle, then lay tiles round it. Only tiles that fit exactly in the edge are offered, and all their turned and mirrored copies are laid with them. Tap beside the edge to choose a place, tap the pale tile to lay it, and tap the tiles laid last to try another shape there.',
      params: [
        gS('star', 'Star in the middle', '8', [['8', '8 points (khatam)'], ['8s', '8 points, sharp'], ['16b', '16 points, blunt'], ['16', '16 points'], ['16s', '16 points, sharp'], ['24b', '24 points, blunt'], ['24', '24 points'], ['24s', '24 points, sharp'], ['12', '12 points'], ['12b', '12 points, blunt'], ['10', '10 points'], ['6', '6 points']], { tip: 'The first tile. Its points decide which angles there are, and so which tiles fit round it. Tiles that do not fit another star fall away.' }),
        gP('Ready beginnings', ZJ_READY.map(([label, title, star, grow, seed, wild, cols]) => ({ label, title, set: { star, grow, seed, wild, cols, fine: false, tiles: '', dye: '', spot: 1, pick: 1, by: 'shape', cut: 'free' } })), { tip: 'Finished pieces to look at or to go on with. They replace what is on the page.' }),
        gR('grow', 'Rings laid by themselves', 5, 0, 8, 1, { tip: 'Goes on after the tiles you laid, ring by ring. At 0 only your own tiles are there.' }),
        gR('seed', 'Another choice of tiles', 18, 1, 999, 1, { on: P => P.grow > 0, tip: 'Each number lays other tiles in the rings that lay themselves.' }),
        gR('spot', 'Place on the edge', 1, 1, 40, 1, { on: P => P.cut === 'free', tip: 'Where the next tiles go, counted from the middle outwards. After the last place it starts again.' }),
        gR('pick', 'Tile that fits there', 1, 1, 12, 1, { on: P => P.cut === 'free', tip: 'Goes through the tiles that fit exactly in that place. The pale tiles in the drawing show the one chosen.' }),
        gS('next', 'Colour of the next tiles', 'auto', [['auto', 'By itself'], ...Object.keys(ZJ_COLS).map(k => [k, ZJ_COLS[k][0]])], { tip: 'The glaze of the tiles you lay next, or of tiles you tap when tapping changes the colour.' }),
        gP('Your tiles', [zjButton('Lay the tiles', 'Lays the pale tiles, all copies at once', 'lay'), zjButton('Try another shape', 'Changes the tiles laid last into the next shape that fits there', 'swap'), zjButton('Undo', 'Takes back the last thing you did, or the last tiles', 'undo'), zjButton('Clear the tiles', 'Leaves only the star in the middle', 'clear')], { tip: 'Lays tiles and takes them away. Rings that laid themselves become your own tiles as soon as you use one of these.' }),
        gR('joint', 'Joint (mm)', 0.5, 0, 2, 0.1, { tip: 'The space between two tiles. At 0 they share one line.' }),
        gS('tap', 'Tapping on the drawing', 'lay', [['lay', 'lays tiles'], ['dye', 'changes the colour of tiles']], { adv: true, tip: 'What a tap or click on the drawing does. To colour, choose the colour of the next tiles and tap a tile; all its copies change.' }),
        gB('aid', 'Show what fits', true, { adv: true, tip: 'Shows the chosen place, the pale tiles and the row of shapes that fit. They are on the screen only, never in a file. On a small screen the counts come back when this is off.' }),
        gB('fine', 'Also tiles with corners of 22.5°', false, { adv: true, on: P => P.star === '8' || P.star === '8s', tip: 'Offers narrower and wider lozenges, long hexagons and a bow tie round an 8-point star too. Clear the tiles before you change this.' }),
        gR('wild', 'Surprise in the rings (%)', 70, 0, 100, 5, { adv: true, on: P => P.grow > 0, tip: 'At 0 the rings take the largest and calmest tiles, higher numbers choose more freely.' }),
        gS('cut', 'Edge of the work', 'free', [['free', 'As the tiles end'], ['circle', 'Cut to a circle'], ['square', 'Cut to a square'], ['octagon', 'Cut to an octagon']], { adv: true, tip: 'Cuts the outer tiles off straight or round, at the largest frame that is quite full. To lay more tiles, set it back.' }),
        gR('side', 'Side of a tile (mm, 0 = fill the page)', 0, 0, 20, 0.5, { adv: true, tip: 'All sides of all tiles are this long. At 0 the work is made as large as fits.' }),
        gB('fill', 'Glaze the tiles', true, { adv: true, tip: 'Fills the tiles with their colours. Without it there are only outlines, to colour by hand.' }),
        gS('cols', 'Glazes', 'many', [['many', 'Blue, green, ochre, red, black, white'], ['blue', 'Blue and white'], ['green', 'Green and white'], ['earth', 'Red-brown, ochre and black'], ['page', 'The colours of the page']], { adv: true, on: P => P.fill, tip: 'The set of colours for tiles that you did not colour yourself.' }),
        gS('by', 'Colours follow', 'shape', [['shape', 'the shape of the tile'], ['ring', 'the ring it lies in'], ['set', 'the order of laying']], { adv: true, on: P => P.fill, tip: 'How the tiles that you did not colour yourself get their colour.' }),
        gS('grout', 'Colour of the joints', 'light', [['light', 'Light mortar'], ['grey', 'Grey mortar'], ['dark', 'Dark mortar']], { adv: true, on: P => P.fill && P.joint > 0, tip: 'The mortar between the tiles.' }),
        gR('outline', 'Outline of the tiles (px)', 0.6, 0.2, 2.5, 0.1, { adv: true, tip: 'How thick the line round each tile is.' }),
        gD('tiles', ''), gD('dye', '')
      ],
      steps: stagesStd(['Compass', 'Draw a circle and divide it into as many equal parts as the star has points.'], ['Star', 'Lay the star. All its sides are equal, and all later tiles have the same side.'], ['First ring', 'Fill the hollows of the star. Each tile comes with all its turned and mirrored copies.'], ['All rings', 'Go on ring by ring. Every tile shares whole sides with its neighbours.'], ['Glaze and joints', 'Colour the tiles and leave the joints open.']),
      summary: P => ZJ_STARNAME(P.star),
      pointer: {
        cursor: 'pointer',
        down(p, P) {
          const id = ZJ_ID, view = drawingView(), S = zjPatch(P); if (!view) return false;
          if (zjAid(P) && P.tap === 'lay') {
            const now = zjNow(P), co = Math.cos(view.turn), si = Math.sin(view.turn), x = view.cx + view.scale * (p[0] * co - p[1] * si), y = view.cy + view.scale * (p[0] * si + p[1] * co);
            const i = zjTray(view, now.list.length).findIndex(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.w);
            if (i >= 0) { gxSet(id, i === now.pick ? ZJ_DO.lay(P) : { pick: i + 1 }); return true; }
          }
          const q = zjView(P, S, state.baseRadiusMM || 45).back(p), at = S.patch.orbits.findIndex(o => o.set.some(t => ZJ.inside(q, t.xy)));
          if (P.tap === 'dye') { if (at < 0) return false; const n = S.patch.orbits.length, dye = P.dye.padEnd(n, '.').slice(0, n), one = P.next === 'auto' ? '.' : P.next; gxSet(id, Object.assign(zjStep(P, { dye: dye.slice(0, at) + (dye[at] === one ? '.' : one) + dye.slice(at + 1) }), { spot: P.spot, pick: P.pick })); return true; }
          if (P.cut !== 'free') return false;
          if (at >= 0) { if (at && at === S.patch.orbits.length - 1) { gxSet(id, ZJ_DO.swap(P)); return true; } return false; }
          let best = null, far = 1.6; S.patch.edges.forEach(e => { const d = ZJ.segDist(q, e.A, e.B); if (d < far) { far = d; best = e; } });
          const now = zjNow(P);
          if (now.pick >= 0 && now.list[now.pick].set.some(t => ZJ.inside(q, t.xy))) { gxSet(id, ZJ_DO.lay(P)); return true; }
          if (!best) return false;
          const w = S.patch.place(best), part = TAU / S.patch.n, a = ((w.a % part) + part) % part, fold = Math.min(a, part - a); let spot = 0, off = Infinity;
          S.spots.forEach((s, i) => { const d = Math.abs(s.r - w.r) + Math.abs(s.a - fold); if (d < off) { off = d; spot = i; } });
          gxSet(id, { spot: spot + 1, pick: 1 }); return true;
        },
        overlay(h, P, view) {
          if (!zjAid(P) || P.tap === 'dye') return;
          const c = h.c, now = zjNow(P), V = zjView(P, now.S, h.R), f = now.list[now.pick], S = now.S;
          // the place, on every copy of that side
          const s = S.spots[now.at], part = TAU / S.patch.n, marks = []; S.patch.edges.forEach(e => { const w = S.patch.place(e); if (Math.abs(w.r - s.r) > 2e-4) return; const a = ((w.a % part) + part) % part; if (Math.abs(Math.min(a, part - a) - s.a) < 2e-4) marks.push([...V.to(e.A), ...V.to(e.B)]); });
          if (f) f.set.forEach((t, i) => { const pts = t.xy.map(V.to), col = P.next !== 'auto' ? ZJ_COLS[P.next][1] : ZJ_COLS[(ZJ_SETS[P.cols] || ZJ_SETS.many)[f.shape.s.col]][1]; h.fillPoly(pts, col, i ? 0.22 : 0.45); h.colour('#b03a24', i ? 0.8 : 1.6, 0.9); c.setLineDash([4, 3]); h.poly(pts, true); });
          h.colour('#b03a24', 3, 0.9).lines(marks); c.setLineDash([]);
          // the shapes that fit
          c.save(); c.rotate(-view.turn); c.translate(-view.cx, -view.cy); c.globalAlpha = 1;
          const cells = zjTray(view, now.list.length);
          cells.forEach((b, i) => {
            const g = now.list[i], on = i === now.pick, t = g.set[0], xy = t.xy.map(q => { const p = V.to(q); return [p[0] / V.u, p[1] / V.u]; }), xs = xy.map(q => q[0]), ys = xy.map(q => q[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, k = Math.min(9, (b.w - 8) / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)));
            c.fillStyle = on ? '#fff3d0' : 'rgba(253, 250, 242, 0.92)'; c.strokeStyle = on ? '#b03a24' : '#8b6c42'; c.lineWidth = on ? 2.4 : 1; c.beginPath(); c.rect(b.x, b.y, b.w, b.w); c.fill(); c.stroke();
            c.beginPath(); xy.forEach((q, n) => { const X = b.x + b.w / 2 + (q[0] - mx) * k, Y = b.y + b.w / 2 + (q[1] - my) * k; if (n) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.closePath();
            c.fillStyle = ZJ_COLS[(ZJ_SETS[P.cols] || ZJ_SETS.many)[g.shape.s.col]][1]; c.fill(); c.strokeStyle = '#26221f'; c.lineWidth = 0.8; c.stroke();
          });
          c.restore();
        }
      },
      draw(h, P, st) {
        const S = zjPatch(P), patch = S.patch, V = zjView(P, S, h.R), c = h.c, R = h.R, n = patch.n, pts = patch.orbits.map(o => o.set.map(t => t.xy.map(V.to)));
        const tipR = patch.reach * V.u;
        if (st <= 2) {
          h.guide(0.6).circle(0, 0, tipR).circle(0, 0, Math.min(...patch.star.xy.map(q => Math.hypot(...V.to(q)))));
          h.guide(0.4, [5, 4]).lines(Array.from({ length: 2 * n }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / n; return [0, 0, R * Math.cos(a), R * Math.sin(a)]; }));
          h.guide(0.5, [6, 4]).circle(0, 0, R);
        }
        if (st === 0) { h.dots([[0, 0]], 0.6, '#9c2f1e'); return TX('{1} equal parts of {2}°.', n, +(360 / n).toFixed(2)); }
        if (st === 1) { h.ink(1.4).poly(pts[0][0], true); return TX('{1} points of {2}°, and all {3} sides are equal.', n, patch.U.S.tip, 2 * n); }
        if (st < 4) {
          const ring = zjRings(patch); h.ink(1.2).poly(pts[0][0], true);
          pts.forEach((set, i) => { if (!i || (st === 2 && ring[i] !== 1)) return; if (ring[i] === 1 && st === 2) h.colour('#1f4e8c', 1.2); else h.ink(0.8); set.forEach(p => h.poly(p, true)); });
          return st === 2 ? TX('Tiles along the star: {1}.', pts.reduce((k, set, i) => k + (ring[i] === 1 ? set.length : 0), 0)) : TX('{1} tiles in {2} rings, side to side.', patch.tiles.length, Math.max(...ring));
        }
        // finished: the ground of mortar, then each tile a little smaller than its place
        const cols = zjColours(P, S, h), inset = Math.min(P.joint / 2, V.u * 0.12), frame = V.norm ? zjFrame(P.cut, V.half) : null, kinds = new Map(); let whole = 0, part = 0;
        c.save();
        if (V.norm) { if (frame) { c.beginPath(); frame.forEach((p, i) => (i ? c.lineTo(p[0] * h.s, p[1] * h.s) : c.moveTo(p[0] * h.s, p[1] * h.s))); c.closePath(); c.clip(); } else h.clipCircle(V.half); }
        if (P.fill && inset > 0) { c.fillStyle = ZJ_GROUT[P.grout]; c.beginPath(); S.outline.forEach(line => { line.forEach((q, i) => { const p = V.to(q); if (i) c.lineTo(p[0] * h.s, p[1] * h.s); else c.moveTo(p[0] * h.s, p[1] * h.s); }); c.closePath(); }); c.fill(); }
        patch.orbits.forEach((o, i) => o.set.forEach((t, k) => {
          const far = V.norm ? pts[i][k].map(p => V.norm(p[0], p[1])) : null;
          if (far && Math.min(...far) > V.half + V.u) return;
          if (far && !far.some(d => d < V.half - 1e-6)) return;
          const cut = far && far.some(d => d > V.half + 1e-6); if (cut) part++; else { whole++; const name = t.id + cols[i].id; kinds.set(name, { id: t.id, col: cols[i], n: (kinds.has(name) ? kinds.get(name).n : 0) + 1 }); }
          const shape = zjInset(pts[i][k], inset);
          if (P.fill) h.fillPoly(shape, cols[i].col);
          h.ink(P.outline).poly(shape, true);
        }));
        c.restore();
        if (V.norm) { h.ink(1.4); if (frame) h.poly(frame, true); else h.circle(0, 0, V.half); }
        // what is on the page, for whoever cuts the tiles
        const says = [], list = [...kinds.values()].sort((a, b) => b.n - a.n);
        if (S.lost) says.push(TX('Sets of tiles that do not fit this star, left out: {1}.', S.lost));
        if (zjAid(P)) { const now = zjNow(P), f = now.list[now.pick]; says.push(f ? TX('Place {1} of {2}: {3} ({4} of {5} that fit).', now.at + 1, S.spots.length, TX(f.shape.s.name), now.pick + 1, now.list.length) : TX('Place {1} of {2}: no tile fits here.', now.at + 1, S.spots.length)); }
        says.push(part ? TX('{1} whole tiles and {2} cut ones, sides {3} mm:', whole, part, V.u.toFixed(1)) : TX('{1} tiles, sides {2} mm:', whole, V.u.toFixed(1)));
        // on a phone the counts would hide the tiles one wants to tap
        if (zjAid(P) && state.viewW < 560) return I18N.mark(says.join(' ').replace(/\s*:$/, '.'));
        says.push(list.map(k => { const name = k.id === '*' ? TX('Star in the middle') : TX(ZJ.byId[k.id].name); return P.fill ? TX('{1}, {2}: {3}', name, k.col.name ? TX(k.col.name) : TX('colour {1}', k.col.num), k.n) : TX('{1}: {2}', name, k.n); }).join('; ') + '.');
        return I18N.mark(says.join(' '));
      }
    });
