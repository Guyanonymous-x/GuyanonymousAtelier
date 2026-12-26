    /**
     * ============================================================================
     * V11 MUQARNAS PLANNER (idea 37), and what it shares with the dome sections (v11-gen-vaultdome.js) and the Make tab (v11-ui-vault.js)
     *
     * The model, for flat card. The plan is tiled with squares and rhombi that all have the same side. Every corner of the plan has one
     * height, so pieces that share an edge meet by themselves. The plan grows ring by ring from a star of rhombi in the middle (the top):
     *   ring 0 is the highest tier; the outline of every ring alternates between notches and far corners
     *   CELL     stands in a notch of the ring above: [A, B, C, D], A low (outside), B C D high. Two upright walls and a flat roof
     *   BETWEEN  stands beside the cells: [W, X, Y, Z], W high (inside), X Y Z low. Two surfaces that lean inwards and meet in W
     * How the angle that is left at each far corner is divided into between-pieces is the only choice: a code like '111/2' has one list
     * of angles (in steps of 180/half degrees) for every kind of corner of a ring. choices() gives what is allowed, good() checks that
     * nothing overlaps. Curves are bent out of straight strips: a net that is folded has the exact lengths of the model.
     *
     * VLT.model(P)      everything about one vault, in mm: tiles, tiers, groups of equal pieces with their nets
     * VLT.netPaint      draws a net; VLT.pack lays things on a page; VLT.view3 the picture with hidden parts hidden
     * ============================================================================
     */
    const VLT = (() => {
      const mod = (v, b) => ((v % b) + b) % b, dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] || 0) - (q[2] || 0));
      const keyOf = p => Math.round(p[0] * 1e4) + ',' + Math.round(p[1] * 1e4);
      const edgeKey = (p, q) => { const one = keyOf(p), two = keyOf(q); return one < two ? one + ';' + two : two + ';' + one; };
      const lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
      const cen = pts => pts[0].map((_, i) => pts.reduce((sum, p) => sum + p[i], 0) / pts.length);
      const cache = new Map();
      function memo(key, make) { if (cache.has(key)) return cache.get(key); const val = make(); cache.set(key, val); if (cache.size > 24) cache.delete(cache.keys().next().value); return val; }
      const luckOf = seed => { let a = (seed >>> 0) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

      /* ======================== 1. The plan ======================== */
      const systems = {};
      function system(half) {
        if (systems[half]) return systems[half];
        const full = 2 * half, dirs = [...Array(full)].map((_, n) => [Math.cos(n * TAU / full), Math.sin(n * TAU / full)]), dir = n => dirs[mod(n, full)], plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
        function start() {
          const path = [], tiles = [];
          for (let n = 0; n < full; n++) { const X = dir(n), Z = dir(n + 1), Y = plus(X, Z); tiles.push({ kind: 'I', pts: [[0, 0], X, Y, Z], ang: 1 }); path.push({ pt: X, out: mod(n + 1, full) }, { pt: Y, out: mod(n + half, full) }); }
          return { path, tiles };
        }
        // the angle outside the outline at a corner, in steps
        const outer = (path, i) => { const n = path.length; let turn = mod(path[i].out - path[(i + n - 1) % n].out, full); if (turn > half) turn -= full; return half + turn; };
        const lists = {};
        function divide(sum) { if (lists[sum]) return lists[sum]; const out = []; const go = (left, list) => { if (!left) { out.push(list); return; } for (let v = 1; v < half && v <= left; v++) go(left - v, list.concat(v)); }; go(sum, []); return (lists[sum] = out); }
        // corners that are the same by symmetry have the same key; flip: the mirrored one
        function orbit(p, sym) { const sec = TAU / sym; let ang = mod(Math.atan2(p[1], p[0]) + 1e-7, sec), flip = false; if (ang > sec / 2 + 1e-6) { ang = sec - ang; flip = true; } return { key: Math.hypot(p[0], p[1]).toFixed(3) + '/' + Math.abs(ang).toFixed(3), flip, axis: ang < 1e-4 || Math.abs(ang - sec / 2) < 1e-4 }; }
        function choices(path, sym) {
          const n = path.length, map = new Map();
          for (let i = 0; i < n; i += 2) { const ex = outer(path, i); if (ex < 1 || ex > half - 1) return null; }
          for (let i = 1; i < n; i += 2) {
            const left = outer(path, i) - (half - outer(path, i - 1)) - (half - outer(path, (i + 1) % n));
            if (left < 0) return null;
            const o = orbit(path[i].pt, sym);
            if (!map.has(o.key)) map.set(o.key, divide(left).filter(l => !o.axis || l.join() === l.slice().reverse().join()));
          }
          return map;
        }
        function ring(path, sym, pick) {
          const n = path.length, tiles = [], next = [];
          for (let i = 0; i < n; i += 2) {
            const ex = outer(path, i), B = path[(i + n - 1) % n].pt, C = path[i].pt, D = path[(i + 1) % n].pt, A = [B[0] + D[0] - C[0], B[1] + D[1] - C[1]];
            tiles.push({ kind: 'C', pts: [A, B, C, D], ang: ex });
            const o = orbit(D, sym); let list = pick.get(o.key) || []; if (o.flip && !o.axis) list = list.slice().reverse();
            let ray = path[i].out + 2 * half - ex, from = A;
            list.forEach(ang => { const Z = plus(D, dir(ray + ang)), Y = plus(from, dir(ray + ang)); tiles.push({ kind: 'I', pts: [D, from, Y, Z], ang }); next.push({ pt: from, out: mod(ray + ang, full) }, { pt: Y, out: mod(ray + half, full) }); ray += ang; from = Z; });
          }
          let now = next, again = true;   // an edge walked there and back lies inside
          while (again && now.length > 4) {
            again = false;
            for (let i = 0; i < now.length; i++) {
              const back = (i + now.length - 1) % now.length;
              if (mod(now[i].out - now[back].out, full) !== half) continue;
              if (i % 2) return null;
              now = now.filter((_, k) => k !== i && k !== back); again = true; if (i === 0) now.push(now.shift());
              break;
            }
          }
          return { path: now, tiles };
        }
        const area = pts => { let sum = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - p[1] * q[0]; }); return sum / 2; };
        function good(path, tiles) {
          let sum = 0; const round = new Map();
          for (const t of tiles) { sum += Math.abs(area(t.pts)); t.pts.forEach((p, i) => { const k = keyOf(p); round.set(k, (round.get(k) || 0) + (i % 2 ? half - t.ang : t.ang)); }); }
          for (const v of round.values()) if (v > full) return false;
          const seen = new Set(); for (const v of path) { const k = keyOf(v.pt); if (seen.has(k)) return false; seen.add(k); }
          return Math.abs(area(path.map(v => v.pt)) - sum) < 1e-6;
        }
        return (systems[half] = { start, choices, ring, good, area, half, full });
      }
      // Up to want rings. codes: the first rings as chosen here; after them, or without them, by chance from seed. Fewer when no ring fits
      function rings(half, sym, codes, seed, want) {
        return memo(['plan', half, sym, (codes || []).join('|'), seed, want].join(), () => {
          const sys = system(half), luck = luckOf(seed * 7919 + half), first = sys.start(); let budget = 500, best = { rings: [first.tiles], codes: [] };
          const go = (now, done, how) => {
            if (done.length > best.rings.length) best = { rings: done, codes: how };
            if (done.length >= want) return true;
            const map = sys.choices(now.path, sym); if (!map) return false;
            const keys = [...map.keys()], fixed = (codes || [])[done.length - 1];
            for (let n = 0; n < (fixed ? 1 : 14) && budget-- > 0; n++) {
              const pick = new Map(keys.map((k, i) => [k, fixed ? fixed.split('/')[i].split('').map(Number) : map.get(k)[Math.floor(luck() * map.get(k).length)]]));
              if ([...pick.values()].some(v => !v)) return false;
              const got = sys.ring(now.path, sym, pick);
              if (!got || !got.path.length || !sys.good(got.path, done.flat().concat(got.tiles))) continue;
              if (go(got, done.concat([got.tiles]), how.concat([[...pick.values()].map(l => l.join('')).join('/')]))) return true;
            }
            return false;
          };
          go(first, [first.tiles], []);
          return best;
        });
      }
      const PLANS = {
        star: { name: 'Sixteen-sided, with a large star', half: 4, sym: 8, codes: ['111', '111/2', '2/3/', '3/3'] },
        crown: { name: 'Crown with eight points', half: 4, sym: 8, codes: ['111', '3/11', '1/21', '12/3'] },
        cross: { name: 'Four arms', half: 4, sym: 4, codes: ['12', '21/1111', '121/2/12', '22/2/3/22'] },
        court: { name: 'Eight-sided, four long sides', half: 4, sym: 4, codes: ['21', '12/1111', '2/12/121', '3/3/1/22'] },
        lace: { name: 'Four points, small pieces', half: 4, sym: 4, codes: ['111', '21/2/2', '12/12//11', '21/21/12'] },
        octagon: { name: 'Small octagon (2 tiers)', half: 4, sym: 8, codes: ['3'] },
        twelve: { name: 'Twelve-pointed (30° and 60° rhombi)', half: 6, sym: 12, codes: ['3', '212', '5/2'] },
        petals: { name: 'Twelve petals (30° and 60° rhombi)', half: 6, sym: 12, codes: ['111', '3/2', '3/4'] },
        ten: { name: 'Ten-sided (36° and 72° rhombi)', half: 5, sym: 10, codes: ['3', '212', '131/2', '131/4'] }
      };

      /* ======================== 2. The vault in mm ======================== */
      const heightsOf = (P, count) => [...Array(count)].map((_, i) => P.side * (P['h' + (i + 1)] > 0 ? P['h' + (i + 1)] : P.high * Math.pow(1 + P.grow / 100, i)) / 100);
      // the bend of every rising edge: [share of the way in, share of the height]; upright first, then along a quarter of an ellipse
      function profile(bends, up) {
        const v = up / 100, out = [[0, 0]]; if (v > 0) out.push([0, v]);
        for (let i = 1; i <= bends; i++) { const a = i / bends * Math.PI / 2; out.push(bends === 1 ? [1, 1] : [1 - Math.cos(a), v + (1 - v) * Math.sin(a)]); }
        out[out.length - 1] = [1, 1];
        return out;
      }
      const planOf = P => (P.plan === 'number' ? { half: +P.system, sym: +P.system === 5 ? 10 : +P.system * (P.number % 3 === 0 ? 1 : 2), codes: null, seed: P.number } : Object.assign({ seed: 1 }, PLANS[P.plan] || PLANS.star));
      const KEYS = ['plan', 'system', 'number', 'tiers', 'open', 'part', 'side', 'high', 'grow', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'bends', 'up', 'tab', 'base'];
      function model(P) {
        return memo('model' + JSON.stringify(KEYS.map(k => P[k])), () => {
          const plan = planOf(P), got = rings(plan.half, plan.sym, plan.codes, plan.seed, P.tiers), count = got.rings.length, open = Math.min(P.open, count - 1), high = heightsOf(P, count), level = [0], prof = profile(P.bends, P.up);
          high.forEach((v, i) => level.push(level[i] + v));
          const tiles = [], unit = 180 / plan.half, inside = [];
          if (P.part !== 'whole') inside.push(p => p[1] < 1e-6); if (P.part === 'quarter') inside.push(p => p[0] < 1e-6);
          got.rings.forEach((ring, n) => {
            if (n < open) return;
            ring.forEach(t => {
              const pts = t.pts.filter(p => inside.every(fn => fn(p))), whole = pts.length === 4;
              if (!whole && (pts.length < 3 || !t.pts.slice(0, 1).concat([t.pts[2]]).every(p => pts.includes(p)))) return;   // outside, or it only touches the cut
              const tier = count - n, lo = level[tier - 1], hi = level[tier];
              // a half always begins with the corner on the axis: [A, B, C] or [W, X, Y]
              const own = whole ? pts : [t.pts[0], pts.find(p => p !== t.pts[0] && p !== t.pts[2]), t.pts[2]];
              tiles.push({ kind: t.kind, half: !whole, ring: n, tier, ang: t.ang, deg: t.ang * unit, pts: own.map(p => [p[0] * P.side, p[1] * P.side]), lo, hi });
            });
          });
          // who lies on the other side of every edge
          const edges = new Map();
          tiles.forEach((t, i) => t.pts.forEach((p, e) => { const k = edgeKey(p, t.pts[(e + 1) % t.pts.length]); if (!edges.has(k)) edges.set(k, []); edges.get(k).push({ i, e }); }));
          const other = (i, e) => { const t = tiles[i], list = edges.get(edgeKey(t.pts[e], t.pts[(e + 1) % t.pts.length])).filter(o => o.i !== i); return list.length ? tiles[list[0].i] : null; };
          const groups = new Map();
          tiles.forEach((t, i) => {
            const flags = [1, 2].map(e => {
              if (t.half && e === 2) return 'board';
              const o = other(i, e);
              if (t.kind === 'C') return o ? 'up' : '';                       // the roof is glued behind what stands on it
              return !o ? (P.base ? 'base' : '') : o.kind === 'I' && o.ring === t.ring ? 'join' : '';
            });
            const sig = [t.kind, t.ang, t.half, (t.hi - t.lo).toFixed(3), flags.join('+')].join();
            if (!groups.has(sig)) groups.set(sig, { kind: t.kind, half: t.half, deg: t.deg, tiers: new Set(), count: 0, tier: t.tier, first: t, flags });
            const g = groups.get(sig); g.count++; g.tiers.add(t.tier); g.tier = Math.min(g.tier, t.tier); t.group = g;
          });
          const list = [...groups.values()].sort((a, b) => a.tier - b.tier || (a.kind === b.kind ? b.count - a.count : a.kind === 'C' ? -1 : 1));
          list.forEach((g, i) => { g.no = i + 1; g.net = netOf(g.first, prof, P.tab, g.flags); });
          const all = tiles.flatMap(t => t.pts);
          const wide = [0, 1].map(a => all.reduce((m, p) => [Math.min(m[0], p[a]), Math.max(m[1], p[a])], [Infinity, -Infinity]));
          return { tiles, groups: list, count, open, high, level, prof, side: P.side, plan, ended: count < P.tiers, box: wide, reach: Math.max(...all.map(p => Math.hypot(p[0], p[1]))), top: level[count - open], edges, codes: got.codes };
        });
      }

      // The faces of one piece in space: { pts, inside: the direction it is seen from inside the vault, role, folds }. The net has the same faces in the same order
      function facesOf(t, prof) {
        const at = (p, z) => [p[0], p[1], t.lo + (t.hi - t.lo) * z], out = [], start = prof[1][0] === 0 ? 1 : 0;
        if (t.kind === 'C') {
          const [A, B, C, D] = t.pts, wall = (to, other) => {
            const n = [other[0] - A[0], other[1] - A[1]], e = [to[0] - A[0], to[1] - A[1]], l = Math.hypot(e[0], e[1]), side = e[0] * n[1] - e[1] * n[0] > 0 ? 1 : -1;
            out.push({ role: 'wall', pts: [at(A, 1)].concat(prof.slice(start).map(([s, z]) => at(lerp(A, to, s), z))), inside: [-e[1] / l * side, e[0] / l * side, 0], fan: true });
          };
          out.push({ role: 'roof', pts: t.pts.map(p => at(p, 1)), inside: [0, 0, -1] });
          wall(B, C); if (D) wall(D, C);
          return out;
        }
        const [W, X, Y, Z] = t.pts;
        (Z ? [X, Z] : [X]).forEach(S => {
          const e = [Y[0] - S[0], Y[1] - S[1]], l = Math.hypot(e[0], e[1]); let n = [-e[1] / l, e[0] / l]; let d = (W[0] - S[0]) * n[0] + (W[1] - S[1]) * n[1]; if (d < 0) { d = -d; n = [-n[0], -n[1]]; }
          for (let i = 0; i + 1 < prof.length; i++) {
            const [s0, z0] = prof[i], [s1, z1] = prof[i + 1], dh = (s1 - s0) * d, dz = (z1 - z0) * (t.hi - t.lo), k = Math.hypot(dh, dz), pts = [at(lerp(S, W, s0), z0), at(lerp(Y, W, s0), z0), at(lerp(Y, W, s1), z1)];
            if (s1 < 1 - 1e-9) pts.push(at(lerp(S, W, s1), z1));
            out.push({ role: 'slope', pts, inside: [n[0] * dz / k, n[1] * dz / k, -dh / k] });
          }
        });
        return out;
      }

      /* ======================== 3. Nets ======================== */
      const mirrorIn = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), fx = a[0] + k * dx, fy = a[1] + k * dy; return [2 * fx - p[0], 2 * fy - p[1]]; };
      // do two convex shapes keep apart (touching is allowed)?
      function apart(one, two, slack) {
        for (const [a, b] of [[one, two], [two, one]]) for (let i = 0; i < a.length; i++) {
          const p = a[i], q = a[(i + 1) % a.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-9) continue;
          const n = [(q[1] - p[1]) / l, (p[0] - q[0]) / l], val = v => (v[0] - p[0]) * n[0] + (v[1] - p[1]) * n[1], A = a.map(val), B = b.map(val);
          if (Math.min(...B) >= Math.max(...A) - slack || Math.max(...B) <= Math.min(...A) + slack) return true;
        }
        return false;
      }
      const fans = pts => { const out = []; for (let i = 1; i + 1 < pts.length; i++) out.push([pts[0], pts[i], pts[i + 1]]); return out; };
      // faces (flat), folds, and the edges that get a tab: [p, q, what it is for, a point inside the face]. A tab keeps clear of everything else
      function finishNet(faces, folds, wish, deep) {
        const taken = faces.flatMap(f => (f.length > 4 ? fans(f) : [f])), tabs = [], missed = [];
        wish.forEach(([p, q, use, mid]) => {
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; let n = [e[1], -e[0]]; if ((mid[0] - p[0]) * n[0] + (mid[1] - p[1]) * n[1] > 0) n = [-n[0], -n[1]];
          for (const [k, lean] of [[1, 0.6], [1, 1], [0.8, 1.2], [0.65, 1.2], [0.65, 2], [0.45, 2], [0.45, 3.2], [0.3, 3.2]]) {
            const d = Math.min(deep * k, l * 0.8), cut = Math.min(d * lean, l * 0.42), pts = [p, [p[0] + e[0] * cut + n[0] * d, p[1] + e[1] * cut + n[1] * d], [q[0] - e[0] * cut + n[0] * d, q[1] - e[1] * cut + n[1] * d], q];
            if (taken.every(o => apart(o, pts, 1e-6))) { taken.push(pts); tabs.push({ pts, use }); return; }
          }
          missed.push([p, q, use]);
        });
        const same = (a, b) => dist(a, b) < 1e-6, inner = folds.map(f => [f[0], f[1], 'away']).concat(tabs.map(t => [t.pts[0], t.pts[3], ['side', 'ridge'].includes(t.use) ? 'away' : 'near', true])), cuts = [];
        faces.forEach(f => f.forEach((p, i) => { const q = f[(i + 1) % f.length]; if (!inner.some(o => (same(o[0], p) && same(o[1], q)) || (same(o[0], q) && same(o[1], p)))) cuts.push([p, q]); }));
        tabs.forEach(t => cuts.push([t.pts[0], t.pts[1]], [t.pts[1], t.pts[2]], [t.pts[2], t.pts[3]]));
        const all = faces.flat().concat(tabs.flatMap(t => t.pts)), box = [0, 1].map(a => [Math.min(...all.map(p => p[a])), Math.max(...all.map(p => p[a]))]);
        return { faces, folds: inner, cuts, tabs, missed, box, w: box[0][1] - box[0][0], h: box[1][1] - box[1][0] };
      }
      function netOf(t, prof, deep, flags) {
        const H = t.hi - t.lo, faces = [], folds = [], wish = [], start = prof[1][0] === 0 ? 1 : 0;
        if (t.kind === 'C') {
          const [A, B, C, D] = t.pts, mid = cen(t.pts), walls = D ? [B, D] : [B];
          // the roof lies with its low corner downwards
          const turn = Math.PI / 2 - Math.atan2(A[1] - C[1], A[0] - C[0]), put = p => { const x = p[0] - mid[0], y = p[1] - mid[1]; return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)]; };
          const a = put(A), roof = t.pts.map(put), inside = cen(roof); faces.push(roof);
          walls.forEach((to, w) => {
            const b = put(to), l = dist(a, b), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let n = [e[1], -e[0]]; if ((inside[0] - a[0]) * n[0] + (inside[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
            const flat = [a].concat(prof.slice(start).map(([s, z]) => [a[0] + e[0] * s * l + n[0] * (1 - z) * H, a[1] + e[1] * s * l + n[1] * (1 - z) * H]));
            faces.push(flat); folds.push([a, b]);
            if (w === walls.length - 1) wish.push([a, flat[1], D ? 'side' : 'board', flat[2] || b]);
          });
          const c = put(C);
          if (flags[0]) wish.push([put(B), c, flags[0], inside]);
          if (flags[1]) wish.push([D ? put(D) : a, c, flags[1], D ? inside : put(B)]);
          return finishNet(faces, folds, wish, deep);
        }
        const [W, X, Y, Z] = t.pts, l = dist(X, Y), e = [(Y[0] - X[0]) / l, (Y[1] - X[1]) / l], along = (W[0] - X[0]) * e[0] + (W[1] - X[1]) * e[1], d = Math.abs((W[0] - X[0]) * -e[1] + (W[1] - X[1]) * e[0]);
        let run = 0; const left = [], right = [];
        prof.forEach(([s, z], i) => { if (i) run += Math.hypot((s - prof[i - 1][0]) * d, (z - prof[i - 1][1]) * H); left.push([along * s, -run]); right.push([l + (along - l) * s, -run]); });
        const steps = prof.length - 1; let hinge = 0; for (let i = 1; i < steps; i++) if (dist(right[i], right[i + 1]) > dist(right[hinge], right[hinge + 1]) + 1e-9) hinge = i;
        const side = put => {
          const L = left.map(put), R = right.map(put);
          for (let i = 0; i < steps; i++) {
            const f = [L[i], R[i], R[i + 1]]; if (i < steps - 1) { f.push(L[i + 1]); folds.push([L[i + 1], R[i + 1]]); }
            faces.push(f); wish.push([L[i], L[i + 1], 'rise', R[i]]);
          }
          return { L, R };
        };
        const one = side(p => p), use = flags[0];
        if (use) wish.push([one.L[0], one.R[0], use, one.R[1]]);
        if (Z) {
          const two = side(p => mirrorIn(p, right[hinge], right[hinge + 1])); folds.push([right[hinge], right[hinge + 1]]);
          if (flags[1]) wish.push([two.L[0], two.R[0], flags[1], two.R[1]]);
          for (let i = 0; i < steps; i++) if (i !== hinge) wish.push([one.R[i], one.R[i + 1], 'ridge', one.L[i]]);
          // turned so that the ridge stands upright
          const up = Math.atan2(right[hinge + 1][0] - right[hinge][0], -(right[hinge + 1][1] - right[hinge][1])), spin = p => [p[0] * Math.cos(-up) - p[1] * Math.sin(-up), p[0] * Math.sin(-up) + p[1] * Math.cos(-up)];
          return finishNet(faces.map(f => f.map(spin)), folds.map(f => f.map(spin)), wish.map(w => [spin(w[0]), spin(w[1]), w[2], spin(w[3])]), deep);
        }
        for (let i = 0; i < steps; i++) wish.push([one.R[i], one.R[i + 1], 'board', one.L[i]]);
        return finishNet(faces, folds, wish, deep);
      }

      // Draws a net with its top left corner at ox, oy (pixels), k pixels to the mm. pen(kind): 'cut', 'fold' (away from you), 'dots' (towards you) sets the line. o: { tabs, tint, text(str, x, y, size) }
      function netPaint(c, net, k, ox, oy, pen, o) {
        const at = p => [ox + (p[0] - net.box[0][0]) * k, oy + (p[1] - net.box[1][0]) * k], path = (pts, shut) => { pts.forEach((p, i) => { const q = at(p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); if (shut) c.closePath(); };
        const fill = (pts, col) => { c.save(); c.globalAlpha = 1; c.fillStyle = col; c.beginPath(); path(pts, true); c.fill(); c.restore(); };
        if (o.tabs !== false) net.tabs.forEach(t => fill(t.pts, o.tabCol || '#ece4d2'));
        if (o.tint) net.faces.forEach(f => fill(f, o.tint));
        const lines = (list, kind) => { if (!list.length) return; pen(kind); c.beginPath(); list.forEach(l => path(l, false)); c.stroke(); };
        const folds = net.folds.filter(f => o.tabs !== false || !f[3]);   // away from you, and towards you
        lines(folds.filter(f => f[2] === 'away').map(f => [f[0], f[1]]), 'fold'); lines(folds.filter(f => f[2] === 'near').map(f => [f[0], f[1]]), 'dots');
        if (o.tabs === false) lines(net.faces.map(f => f.concat([f[0]])), 'cut');
        else {   // one closed line round the outside
          const loops = joinUp(net.cuts); pen('cut'); loops.forEach(l => { c.beginPath(); path(l.pts, l.shut); c.stroke(); });
        }
      }
      // short lines that share their ends as long ones
      function joinUp(list) {
        const key = p => Math.round(p[0] * 1e3) + ',' + Math.round(p[1] * 1e3), ends = new Map(), used = new Set(), out = [];
        list.forEach((l, i) => l.forEach(p => { const k = key(p); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(i); }));
        list.forEach((l, i) => {
          if (used.has(i)) return; used.add(i); const pts = l.slice();
          for (;;) { const k = key(pts[pts.length - 1]), n = ends.get(k).find(j => !used.has(j)); if (n === undefined) break; used.add(n); pts.push(key(list[n][0]) === k ? list[n][1] : list[n][0]); }
          const shut = pts.length > 3 && key(pts[0]) === key(pts[pts.length - 1]); if (shut) pts.pop();
          out.push({ pts, shut });
        });
        return out;
      }

      /* ======================== 4. On a page ======================== */
      // Lays boxes { w, h } in rows on pages of W x H: gives { pages: [[{ i, x, y }]], fits }. Boxes too large are left out of pages (big)
      function pack(boxes, W, H, gap) {
        const order = boxes.map((b, i) => i).sort((a, b) => boxes[b].h - boxes[a].h || boxes[b].w - boxes[a].w), pages = [], big = [];
        const rows = [];   // open rows: { page, y, h, x }
        order.forEach(i => {
          const b = boxes[i]; if (b.w > W + 1e-6 || b.h > H + 1e-6) { big.push(i); return; }
          let row = rows.find(r => r.h >= b.h - 1e-6 && r.x + b.w <= W + 1e-6);
          if (!row) {
            let p = pages.findIndex(q => q.low + b.h <= H + 1e-6); if (p < 0) { pages.push({ low: 0, items: [] }); p = pages.length - 1; }
            row = { page: p, y: pages[p].low, h: b.h, x: 0 }; pages[p].low += b.h + gap; rows.push(row);
          }
          pages[row.page].items.push({ i, x: row.x, y: row.y }); row.x += b.w + gap;
        });
        return { pages: pages.map(p => p.items), big, low: pages.map(p => p.low - gap) };
      }
      // the largest scale at which everything stands on one page
      function packOne(boxes, W, H, gap, extra) {
        let lo = 0, hi = 1; const at = k => pack(boxes.map(b => ({ w: Math.max(b.w * k, extra || 0), h: b.h * k + (extra || 0) })), W, H, gap), ok = r => r.pages.length <= 1 && !r.big.length;
        while (ok(at(hi)) && hi < 1e4) hi *= 2;
        for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (ok(at(m))) lo = m; else hi = m; }
        return Object.assign({ k: lo }, at(lo));
      }

      /* ======================== 5. In space ======================== */
      const eyeOf = (yaw, tilt) => { const a = yaw * DEG, b = tilt * DEG, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return { ca, sa, cb, sb, put: p => { const x = p[0] * ca - p[1] * sa, y = p[0] * sa + p[1] * ca; return [x, y * sb - p[2] * cb, y * cb + p[2] * sb]; }, to: [sa * cb, ca * cb, sb] }; };
      // What is seen of the lines [a, b] (points x, y, depth) behind triangles: a list of [line, from, to] with from and to between 0 and 1
      function seen(lines, tris, eps) {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        lines.forEach(l => l.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }));
        const N = 56, sx = N / Math.max(1e-9, x1 - x0), sy = N / Math.max(1e-9, y1 - y0), cells = [...Array(N * N)].map(() => []), clampN = v => Math.max(0, Math.min(N - 1, Math.floor(v)));
        const T = [];
        tris.forEach(([a, b, c]) => {
          const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(area) < 1e-9) return;
          const p = area > 0 ? [a, b, c] : [a, c, b], w = Math.abs(area), gx = ((p[1][2] - p[0][2]) * (p[2][1] - p[0][1]) - (p[2][2] - p[0][2]) * (p[1][1] - p[0][1])) / w, gy = ((p[2][2] - p[0][2]) * (p[1][0] - p[0][0]) - (p[1][2] - p[0][2]) * (p[2][0] - p[0][0])) / w, n = T.length;
          T.push({ p, gx, gy, last: -1, x0: Math.min(a[0], b[0], c[0]), x1: Math.max(a[0], b[0], c[0]), y0: Math.min(a[1], b[1], c[1]), y1: Math.max(a[1], b[1], c[1]), z: Math.max(a[2], b[2], c[2]) });
          const t = T[n];
          for (let j = clampN((t.y0 - y0) * sy); j <= clampN((t.y1 - y0) * sy); j++) for (let i = clampN((t.x0 - x0) * sx); i <= clampN((t.x1 - x0) * sx); i++) cells[j * N + i].push(t);
        });
        const out = [];
        lines.forEach(([a, b], n) => {
          const hid = [], ax = Math.min(a[0], b[0]), bx = Math.max(a[0], b[0]), ay = Math.min(a[1], b[1]), by = Math.max(a[1], b[1]), far = Math.min(a[2], b[2]);
          const j1 = clampN((by - y0) * sy), i0 = clampN((ax - x0) * sx), i1 = clampN((bx - x0) * sx);
          for (let j = clampN((ay - y0) * sy); j <= j1; j++) for (let i = i0; i <= i1; i++) for (const t of cells[j * N + i]) {
            if (t.last === n) continue; t.last = n;
            if (t.x1 < ax || t.x0 > bx || t.y1 < ay || t.y0 > by || t.z < far + eps) continue;
            let lo = 0, hi = 1;
            for (let e = 0; e < 3 && lo < hi; e++) { const p = t.p[e], q = t.p[(e + 1) % 3], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, va = ((q[0] - p[0]) * (a[1] - p[1]) - (q[1] - p[1]) * (a[0] - p[0])) / l + 1e-7, vb = ((q[0] - p[0]) * (b[1] - p[1]) - (q[1] - p[1]) * (b[0] - p[0])) / l + 1e-7; if (va < 0 && vb < 0) { hi = -1; break; } if (va < 0) lo = Math.max(lo, va / (va - vb)); else if (vb < 0) hi = Math.min(hi, va / (va - vb)); }
            if (hi - lo < 1e-7) continue;
            const over = p => t.p[0][2] + t.gx * (p[0] - t.p[0][0]) + t.gy * (p[1] - t.p[0][1]) - p[2] - eps, da = over(a), db = over(b);
            if (da < 0 && db < 0) continue;
            if (da < 0) lo = Math.max(lo, da / (da - db)); else if (db < 0) hi = Math.min(hi, da / (da - db));
            if (hi - lo > 1e-7) hid.push([lo, hi]);
          }
          hid.sort((p, q) => p[0] - q[0]); let at = 0;
          hid.forEach(([lo, hi]) => { if (lo - at > 2e-4) out.push([n, at, lo]); at = Math.max(at, hi); });
          if (1 - at > 2e-4) out.push([n, at, 1]);
        });
        return out;
      }
      // Tiles of the plan from the farthest to the nearest, for a level look along the eye: shapes that do not overlap can always be put in such an order
      function farFirst(tiles, eye) {
        const n = tiles.length, X = tiles.map(t => t.pts.map(p => p[0] * eye.ca - p[1] * eye.sa)), Y = tiles.map(t => t.pts.map(p => p[0] * eye.sa + p[1] * eye.ca)), lo = X.map(v => Math.min(...v)), hi = X.map(v => Math.max(...v));
        const span = (i, x) => { let a = Infinity, b = -Infinity; const xs = X[i], ys = Y[i]; for (let k = 0; k < xs.length; k++) { const m = (k + 1) % xs.length; if ((xs[k] - x) * (xs[m] - x) <= 0 && xs[k] !== xs[m]) { const y = ys[k] + (ys[m] - ys[k]) * (x - xs[k]) / (xs[m] - xs[k]); a = Math.min(a, y); b = Math.max(b, y); } } return (a + b) / 2; };
        const nearer = X.map(() => []), wait = new Int32Array(n), slack = 1e-6 * (Math.max(...hi) - Math.min(...lo));
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = Math.max(lo[i], lo[j]), b = Math.min(hi[i], hi[j]); if (b - a <= slack) continue; const m = (a + b) / 2; if (span(i, m) < span(j, m)) { nearer[i].push(j); wait[j]++; } else { nearer[j].push(i); wait[i]++; } }
        const ready = [], out = []; for (let i = 0; i < n; i++) if (!wait[i]) ready.push(i);
        while (ready.length) { const i = ready.pop(); out.push(i); nearer[i].forEach(j => { if (!--wait[j]) ready.push(j); }); }
        return { order: out, whole: out.length === n };
      }
      // The picture: { faces: [{ pts, tile, seenInside, light }] far to near, lines: [{ pts, thin }], rad, mid }
      function view3(M, yaw, tilt) {
        return memo(['view', yaw, tilt, M.tiles.length, M.id || (M.id = ++count3)].join(), () => {
          const eye = eyeOf(yaw, tilt), order = farFirst(M.tiles, eye), faces = [], tris = [], lines = new Map();
          const lamp = [-0.45, -0.62, 0.64], key3 = p => Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100) + ',' + Math.round(p[2] * 100);
          const line = (a, b, thin) => { if (dist(a, b) < 1e-6) return; const one = key3(a), two = key3(b), k = one < two ? one + ';' + two : two + ';' + one, was = lines.get(k); if (!was) lines.set(k, { a, b, thin }); else if (!thin) was.thin = false; };
          order.order.forEach(i => {
            const t = M.tiles[i], own = facesOf(t, M.prof).map(f => {
              const face = f.inside[0] * eye.to[0] + f.inside[1] * eye.to[1] + f.inside[2] * eye.to[2], n = f.inside.map(v => (face > 0 ? v : -v)), q = [n[0] * eye.ca - n[1] * eye.sa, 0, 0], y = n[0] * eye.sa + n[1] * eye.ca; q[1] = y * eye.sb - n[2] * eye.cb; q[2] = y * eye.cb + n[2] * eye.sb;
              const flat = f.pts.map(eye.put); fans(flat).forEach(s => tris.push(s));
              return { pts: flat, tile: t, role: f.role, seenInside: face > 0, edge: Math.abs(face) < 1e-6, light: Math.max(0, q[0] * lamp[0] + q[1] * lamp[1] + q[2] * lamp[2]) };
            });
            own.filter(f => f.seenInside && !f.edge).concat(own.filter(f => !f.seenInside && !f.edge)).forEach(f => faces.push(f));
            facesOf(t, M.prof).forEach(f => f.pts.forEach((p, e) => { const q = f.pts[(e + 1) % f.pts.length]; line(p, q, f.role === 'slope' && Math.abs(p[2] - q[2]) < 1e-6 && Math.abs(p[2] - t.lo) > 1e-6 && Math.abs(p[2] - t.hi) > 1e-6); }));
          });
          const list = [...lines.values()], put = list.map(l => [eye.put(l.a), eye.put(l.b)]), vis = seen(put, tris, 0.004 * M.side);
          const mid = eye.put([(M.box[0][0] + M.box[0][1]) / 2, (M.box[1][0] + M.box[1][1]) / 2, M.top / 2]);
          let rad = 0; M.tiles.forEach(t => t.pts.forEach(p => [t.lo, t.hi].forEach(z => { rad = Math.max(rad, Math.hypot(p[0] - (M.box[0][0] + M.box[0][1]) / 2, p[1] - (M.box[1][0] + M.box[1][1]) / 2, z - M.top / 2)); })));
          return { faces, lines: vis.map(([n, a, b]) => ({ pts: [lerp(put[n][0], put[n][1], a), lerp(put[n][0], put[n][1], b)], thin: !!list[n].thin })), all: put, whole: order.whole, mid, rad, tris };
        });
      }
      let count3 = 0;

      /* ---------------- colours ---------------- */
      const rgbOf = s => { const c = parseColour(s), m = v => Math.round(v * c.a + 253 * (1 - c.a)); return [m(c.r), m(c.g), m(c.b)]; };
      const hexOf = v => '#' + v.map(n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
      const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
      const PLAIN = ['#2f6f86', '#d9a441', '#b5543a', '#6f9a6b', '#7a5f9e', '#c98a8a', '#4f6fa8', '#a8893a'];
      function tints(pal) {
        const own = pal ? [pal.primary, pal.secondary, pal.accent].map(rgbOf) : PLAIN.map(rgbOf);
        if (pal) { const n = own.length; for (let i = 0; i < n; i++) own.push(mix(own[i], own[(i + 1) % n], 0.45)); for (let i = 0; i < 2; i++) own.push(mix(own[i], [255, 255, 255], 0.4)); }
        return i => own[mod(i, own.length)];
      }
      return { model, rings, system, PLANS, planOf, facesOf, netOf, finishNet, netPaint, joinUp, pack, packOne, view3, seen, eyeOf, farFirst, tints, mix, hexOf, rgbOf, lerp, cen, dist, memo, KEYS, profile, apart, fans };
    })();

    {
      const PAPER = '#fdfaf2';
      const ID = 'muqarnas';
      const is3 = P => P.view === 'space';
      const PLAN_OPTS = Object.keys(VLT.PLANS).map(k => [k, VLT.PLANS[k].name]).concat([['number', 'By number: many other plans']]);
      const mm = v => String(+v.toFixed(1));
      const PIECES = { C: { 45: 'Cell on a sharp rhombus corner', 90: 'Cell on a square', 135: 'Cell on a blunt rhombus corner' }, I: { 45: 'Between-piece, sharp point', 90: 'Between-piece on a square', 135: 'Between-piece, blunt point' } };
      function pieceName(g) {
        const name = (PIECES[g.kind] || {})[g.deg] || (g.kind === 'C' ? TX('Cell with a corner of {1}°', g.deg) : TX('Between-piece with a point of {1}°', g.deg));
        return g.half ? TX('{1}, cut in half', TX(name)) : TX(name);
      }
      const tierWords = g => { const list = [...g.tiers].sort((a, b) => a - b); return list.length > 1 ? TX('tiers {1}', list.join(', ')) : TX('tier {1}', list[0]); };
      const pen = h => kind => { if (kind === 'cut') h.ink(1.3); else { h.ink(0.8); h.c.setLineDash(kind === 'fold' ? [6, 3] : [1, 3]); } };

      function drawPlan(h, P, M, st, fit) {
        const { k, dx, dy } = fit, at = p => [(p[0] - dx) * k, (p[1] - dy) * k], tint = VLT.tints(h.pal), paper = VLT.rgbOf(PAPER), done = st >= 2;
        const some = st === 1 ? Math.max(1, Math.ceil(M.count / 2)) : 99, tiles = M.tiles.filter(t => t.ring - M.open < some || st > 1);
        if (st >= 4 && P.colour !== 'none') tiles.forEach(t => { const base = tint(P.colour === 'tier' ? t.tier - 1 : t.group.no - 1), dim = P.mark > 0 && t.group.no !== P.mark; h.fillPoly(t.pts.map(at), VLT.hexOf(VLT.mix(base, paper, dim ? 0.86 : t.kind === 'C' ? 0.12 : 0.5))); });
        const lines = new Map();
        tiles.forEach(t => t.pts.forEach((p, e) => { const q = t.pts[(e + 1) % t.pts.length], a = p.map(v => v.toFixed(2)).join(), b = q.map(v => v.toFixed(2)).join(); lines.set(a < b ? a + ';' + b : b + ';' + a, [at(p), at(q)]); }));
        h.ink(done ? 1.1 : 1.3).polys([...lines.values()], false);
        if (st >= 3) {   // the lines that lie level: between two tiers, and round the outside
          const level = []; tiles.forEach(t => { [1, 2].forEach(e => { if (t.half && e === 2) return; const q = t.pts[(e + 1) % t.pts.length]; level.push([at(t.pts[e]), at(q)]); }); });
          const once = new Map(); level.forEach(l => { const a = l[0].map(v => v.toFixed(2)).join(), b = l[1].map(v => v.toFixed(2)).join(); once.set(a < b ? a + ';' + b : b + ';' + a, l); });
          h.ink(st === 3 ? 2.6 : 2.1).polys([...once.values()], false);
        }
        const show = st === 3 ? 'tier' : st < 3 ? 'none' : P.label;
        if (show !== 'none') tiles.forEach(t => {
          if (P.mark > 0 && st >= 4 && t.group.no !== P.mark) return;
          const c = VLT.cen(t.pts.map(at)), num = show === 'tier' ? t.tier : t.group.no, dark = st >= 4 && P.colour !== 'none' && t.kind === 'C', lum = VLT.tints(h.pal)(P.colour === 'tier' ? t.tier - 1 : t.group.no - 1).reduce((s, v) => s + v, 0);
          h.text(num, c[0], c[1], Math.min(4, M.side * k * (t.half ? 0.2 : 0.3)), dark && lum < 400 ? '#ffffff' : '#241f1c');
        });
      }
      function drawSpace(h, P, M, st) {
        const V = VLT.view3(M, P.yaw, P.tilt), k = h.R / V.rad, at = p => [(p[0] - V.mid[0]) * k, (p[1] - V.mid[1]) * k], tint = VLT.tints(h.pal);
        if (st === 3) { h.guide(0.5, []).polys(V.all.map(l => l.map(at)), false); return; }
        if (P.colour !== 'none') V.faces.forEach(f => {
          const t = f.tile, dim = P.mark > 0 && t.group.no !== P.mark, base = f.seenInside ? tint(P.colour === 'tier' ? t.tier - 1 : t.group.no - 1) : [206, 196, 178];
          let col = VLT.mix(base, [253, 250, 242], dim ? 0.8 : t.kind === 'C' ? (f.role === 'roof' ? 0.05 : 0.2) : 0.42); col = VLT.mix([38, 26, 30], col, 0.66 + 0.34 * f.light);
          h.fillPoly(f.pts.map(at), VLT.hexOf(col));
        });
        if (P.folds) { const thin = V.lines.filter(l => l.thin); if (thin.length) h.ink(0.45).polys(thin.map(l => l.pts.map(at)), false); }
        h.ink(1).polys(V.lines.filter(l => !l.thin).map(l => l.pts.map(at)), false);
      }
      function drawNets(h, P, M, st) {
        const list = M.groups, boxes = list.map(g => g.net), W = 2 * h.R, cap = Math.min(5, W / 14), got = VLT.packOne(boxes, W, W, W * 0.02, cap), k = got.k, tint = VLT.tints(h.pal), paper = VLT.rgbOf(PAPER);
        const low = got.low[0] || W, off = (W - low) / 2, ends = {};
        got.pages[0].forEach(({ i, x, y }) => { ends[y] = Math.max(ends[y] || 0, x + Math.max(boxes[i].w * k, cap)); });   // every row in the middle
        got.pages[0].forEach(({ i, x, y }) => {
          const g = list[i], net = g.net, box = Math.max(net.w * k, cap); x += (W - ends[y]) / 2; const ox = (x - h.R + (box - net.w * k) / 2) * h.s, oy = (y - h.R + off) * h.s, dim = P.mark > 0 && g.no !== P.mark;
          const col = P.colour === 'none' ? '' : VLT.hexOf(VLT.mix(tint(P.colour === 'tier' ? g.tier - 1 : g.no - 1), paper, dim ? 0.9 : g.kind === 'C' ? 0.35 : 0.65));
          VLT.netPaint(h.c, net, k * h.s, ox, oy, pen(h), { tabs: st >= 4, tint: st >= 4 ? col : '' });
          h.text(TX('No. {1}: × {2}', g.no, g.count), x - h.R + box / 2, y - h.R + off + net.h * k + cap * 0.5, cap * 0.5);
        });
        return k;
      }
      function fitOf(h, P, M) {   // the plan in the circle; a half or a quarter is moved to the middle
        const dx = P.part === 'quarter' ? (M.box[0][0] + M.box[0][1]) / 2 : 0, dy = P.part !== 'whole' ? (M.box[1][0] + M.box[1][1]) / 2 : 0;
        let far = 0; M.tiles.forEach(t => t.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0] - dx, p[1] - dy)); }));
        return { k: h.R / far, dx, dy };
      }
      const share = label => ({ adv: true, tip: label });
      const own = i => gR('h' + i, ['Height of tier 1, the lowest (%, 0 = as above)', 'Height of tier 2 (%, 0 = as above)', 'Height of tier 3 (%, 0 = as above)', 'Height of tier 4 (%, 0 = as above)', 'Height of tier 5 (%, 0 = as above)', 'Height of tier 6 (%, 0 = as above)'][i - 1], 0, 0, 300, 5, Object.assign(share('Gives this tier its own height, as a part of the side of a square. At 0 it follows the general height.'), { on: P => P.tiers >= i }));

      defGen({
        id: ID, group: 'Pattern generators', lib: 'Solids: plates, nets and domes', name: 'Muqarnas Planner', subtitle: 'A honeycomb vault: plan, view in space, and numbered pieces to fold from card',
        blurb: 'A muqarnas is a vault made of small niches in tiers, each tier standing a little further in than the one below. Choose a plan, look at the vault from any side, and print the pieces. The pieces are a simplified kind for flat card: upright walls, flat roofs and strips between them, not the carved curves of the real ones. The plans were made for this tool by the rules of squares and rhombi; they are not copies of a building. For large sheets use Make…, tab Fold it.',
        params: [
          gS('plan', 'Plan of the vault', 'star', PLAN_OPTS, { tip: 'The first six use squares and 45° rhombi. Two use 30° and 60° rhombi with squares, one uses 36° and 72° rhombi.' }),
          gS('view', 'What to show', 'space', [['plan', 'Plan, from above'], ['space', 'In space'], ['pieces', 'Pieces to fold']], { tip: 'The plan with its tiers, the vault in space, or one net of every different piece with the number you need.' }),
          gR('tiers', 'Number of tiers', 4, 2, 6, 1, { tip: 'How many tiers there are. New ones are added at the bottom, outside the others. Some plans stop earlier.' }),
          gS('part', 'How much of the vault', 'whole', [['whole', 'Whole vault'], ['half', 'Half, for a doorway or niche'], ['quarter', 'Quarter, for a corner']], { tip: 'A half is open at the front, as over a doorway. A quarter fits in the corner of a box or a shelf. Pieces on the cut are halved.' }),
          gR('yaw', 'Turn (°)', 20, -180, 180, 1, { on: is3, tip: 'Turns the vault round its middle. You can also drag the drawing.' }),
          gR('tilt', 'Look from below or above (°)', -52, -90, 90, 1, { on: is3, tip: 'Below 0 you look up into the vault, above 0 you look down on its outside. You can also drag the drawing.' }),
          gS('label', 'Numbers in the plan', 'piece', [['piece', 'Number of the piece'], ['tier', 'Tier, 1 is the lowest'], ['none', 'None']], { on: P => P.view === 'plan', tip: 'The numbers of the pieces are the same as on the nets, so the plan shows where each one goes.' }),
          gS('colour', 'Colours', 'tier', [['tier', 'By tier'], ['piece', 'By kind of piece'], ['none', 'Lines only']], { tip: 'Cells are darker and the pieces between them lighter. In space the outside is grey.' }),
          gR('side', 'Side of a square (mm)', 40, 10, 150, 1, { adv: true, tip: 'The true size of every square and rhombus in the plan. It decides the size of the printed pieces.' }),
          gR('high', 'Height of a tier (%)', 120, 30, 250, 5, { adv: true, tip: 'The height of every tier, compared with the side of a square.' }),
          gR('grow', 'Each tier higher than the one below (%)', 0, -30, 40, 1, { adv: true, tip: 'Makes every tier higher (or lower, below 0) than the tier under it.' }),
          own(1), own(2), own(3), own(4), own(5), own(6),
          gR('bends', 'Bends in the curve', 2, 1, 6, 1, { adv: true, tip: 'Into how many straight strips the curve is folded. With 1 the surface is flat; more bends look rounder but take longer.' }),
          gR('up', 'Upright part of the curve (%)', 25, 0, 70, 5, { adv: true, tip: 'How much of the height goes straight up before the curve begins.' }),
          gR('open', 'Leave out tiers at the top', 0, 0, 3, 1, { adv: true, tip: 'Leaves the highest tiers away, for an opening or a lamp in the middle.' }),
          gS('system', 'Shapes for a plan by number', '4', [['4', 'Squares and 45° rhombi'], ['6', 'Squares, 30° and 60° rhombi'], ['5', '36° and 72° rhombi']], { adv: true, on: P => P.plan === 'number', tip: 'The shapes that a plan by number is made of.' }),
          gR('number', 'Number of the plan', 7, 1, 999, 1, { adv: true, on: P => P.plan === 'number', tip: 'Every number gives another plan that fits together. The same number always gives the same plan.' }),
          gR('mark', 'Show only piece number (0 = all)', 0, 0, 60, 1, { adv: true, tip: 'Fades everything but this piece. In the plan you can also click a piece.' }),
          gB('folds', 'Show the bends in space', true, { adv: true, on: is3, tip: 'Draws a thin line where the strips of a curve are folded.' }),
          gR('tab', 'Width of the glue tabs (mm)', 7, 3, 20, 0.5, { adv: true, tip: 'How wide the tabs are. A tab is made narrower where it would touch another part.' }),
          gB('base', 'Tabs along the lowest edge', true, { adv: true, tip: 'Tabs to glue the lowest tier to a base or a frame.' })
        ],
        steps: [
          ['The Star', 'Everything starts from a star of rhombi in the middle. It is the top of the vault. All sides in the whole plan have the same length.'],
          ['Ring by Ring', 'In every notch of the star stands a square or a rhombus: a cell, one tier lower. Other squares and rhombi fill what is left between the cells, and a new outline with new notches comes out.'],
          ['The Whole Plan', 'Repeat this for every tier. At each corner the angles must add up to a full turn, so only some choices fit.'],
          ['Heights', 'The heavy lines lie level: they are the edges between the tiers. Every other line rises by one tier towards the middle. In space all the edges are shown at first, also those at the back.'],
          ['The Finished View', 'The plan, the vault with its hidden parts hidden, or the pieces to fold.']
        ],
        summary: P => { const M = VLT.model(P); return TX('{1} tiers, {2} pieces of {3} kinds, side {4} mm', M.count, M.tiles.length, M.groups.length, mm(P.side)); },
        draw(h, P, st) {
          const M = VLT.model(P);
          if (st === 0) {
            const star = VLT.rings(M.plan.half, M.plan.sym, M.plan.codes, M.plan.seed, 1).rings[0], far = 2 * Math.cos(Math.PI / 2 / M.plan.half), k = h.R * 0.8 / far;
            h.guide(0.5, [6, 4]).circle(0, 0, k).circle(0, 0, k * far); star.forEach(t => h.line(0, 0, t.pts[1][0] * k * 2.2, t.pts[1][1] * k * 2.2));
            h.ink(1.6); star.forEach(t => h.poly(t.pts.map(p => [p[0] * k, p[1] * k]), true));
            return TX('A star of {1} rhombi with a point of {2}°.', 2 * M.plan.half, 180 / M.plan.half);
          }
          let k = 0;
          if (P.view === 'plan' || st < 3) drawPlan(h, P, M, st, fitOf(h, P, M)); else if (P.view === 'space') drawSpace(h, P, M, st); else k = drawNets(h, P, M, st);
          const cells = M.tiles.filter(t => t.kind === 'C').length, say = [TX('{1} cells and {2} between-pieces, {3} different pieces.', cells, M.tiles.length - cells, M.groups.length), TX('Built with a side of {1} mm: {2} × {3} mm wide, {4} mm high.', mm(P.side), mm(M.box[0][1] - M.box[0][0]), mm(M.box[1][1] - M.box[1][0]), mm(M.top - M.level[0]))];
          if (k) say.push(TX('Shown at {1}% of the true size.', Math.round(k * 100)), TX('Solid lines are cut. Dashed lines are folded away from you, dotted lines towards you. The printed side comes on the outside.'));
          if (M.ended) say.push(TX('This plan ends after {1} tiers.', M.count));
          if (P.mark > 0) { const g = M.groups[P.mark - 1]; say.push(g ? TX('No. {1}: {2}, {3} of them, {4}.', g.no, pieceName(g), g.count, tierWords(g)) : TX('There is no piece number {1}.', P.mark)); }
          return say.join(' ');
        },
        pointer: {
          get cursor() { return is3(gxParams(ID)) ? 'grab' : ''; },
          down(p, P) {
            if (state.generators.stepIndex < 4) return false;
            if (is3(P)) { this.from = { p, yaw: P.yaw, tilt: P.tilt }; return true; }
            if (P.view !== 'plan') return false;
            const M = VLT.model(P), h = { R: state.baseRadiusMM || 45 }, fit = fitOf(h, P, M), q = [p[0] / fit.k + fit.dx, p[1] / fit.k + fit.dy];
            const hit = M.tiles.find(t => { let side = 0; return t.pts.every((a, i) => { const b = t.pts[(i + 1) % t.pts.length], v = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); if (!side) side = Math.sign(v); return v * side >= 0; }); });
            if (!hit && !P.mark) return false;
            gxSet(ID, { mark: hit && hit.group.no !== P.mark ? hit.group.no : 0 });
            return true;
          },
          move(p) { if (this.from) Object.assign(state.generators.ext[ID], VLT.turned(this.from, p)); },
          up() { if (this.from) { this.from = null; gxSet(ID, {}); } }
        }
      });
      // dragging: across turns, up and down tilts; one radius is about 90 degrees
      VLT.turned = (from, p) => { const k = 90 / (state.baseRadiusMM || 45); return { yaw: Math.round(((from.yaw - (p[0] - from.p[0]) * k + 540) % 360 + 360) % 360 - 180), tilt: Math.round(Math.max(-90, Math.min(90, from.tilt + (p[1] - from.p[1]) * k))) }; };
      VLT.pieceName = pieceName; VLT.tierWords = tierWords; VLT.drawPlanAt = (h, P, M, fit) => drawPlan(h, P, M, 4, fit);
    }
