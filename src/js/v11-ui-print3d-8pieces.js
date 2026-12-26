    /**
     * ============================================================================
     * V11 3D PRINT, SHAPED PIECES: every closed piece of a flat drawing gets a form of its own: a roof, a pillow, steps, a tower or a terrace
     *
     * The entry P3D_WAYS.pieces is one more choice of "Shape" in the tab 3D print (see v11-ui-print3d-0real.js). What is written here serves the round things too:
     *
     * 1. fpWave(rings, stops)     the edge of a piece walks inwards, every side at the same speed. The ways of its corners are the ridges and valleys of a roof (the
     *                             straight skeleton), and where it stands at each distance of the list stops is a ring. Exact, by the events: a side that shrinks to
     *                             nothing, a corner that runs into another side. A piece that is too rich for that gets rings by makeOffset (fpRings).
     * 2. fpMesh(X, Y, rings)      the piece as triangles (p3dFill), to which points and lines are added one by one. All sides are decided in whole numbers: it is a
     *                             true net of triangles at every moment, and the outline never changes. A ridge that cannot be put in is left out; nothing breaks.
     * 3. fpPiece(loops, stops, tol)   both together: { X, Y, D, tri, deep }, whole thousandths of a mm, D = the distance from the edge in mm
     * 4. The plane net            { X, Y, tri, lab, own, Zl, Zp, W }: triangles that cover the whole drawing. lab: 0 the lines, n the piece number n - 1, -1 a part that has only an outside.
     *                             Zl: the height of a corner as part of the lines, Zp: as part of its piece. W: it runs round, x + W is the same place as x
     *    fpSheet(flat)            makes it from the flat areas of p3dMake; frNet in the next file for what runs round
     *    fpRefine(net, far)       halves every edge that is too long for the bend, on both sides of it at once
     *    fpSkin(body, net, top, low, map)   the triangles of one body: a top and a bottom for every part, a wall at each border. top, low: (lab, corner) -> mm, or null
     * 5. fpDone(bodies, notes)    the finished bodies checked: closed, one part, no triangle without an area. A sliver that lost its area by rounding is mended (fpHeal)
     * Heights are in mm until fpSkin; map(x, y, z) -> [x, y, z] bends the thing. Names that start with fp are for the ways to give flat drawings depth.
     * ============================================================================
     */
    const FP_MOST = 380000;          // triangles: more than this and a coarser precision is taken
    const FP_EVENTS = 5000;          // corners of a piece: a richer one gets rings instead of true ridges

    /* ======================== 1. The edge walks inwards ======================== */

    // rings: outline to the left, holes to the right round, in mm. stops: distances in rising order, the last one ends the walk (Infinity: to the end).
    // -> { nodes: [[x, y, distance] ...] (first the corners as given), lines: [[node, node] ...], deep } or null when it did not come out clean
    function fpWave(rings, stops, near) {
      const nodes = [], lines = [], EPS = near || 1.5e-3, node = (x, y, d) => nodes.push([x, y, d]) - 1, line = (a, b) => { if (a !== b) lines.push([a, b]); }; let t = 0, total = 0, loops = [];
      rings.forEach(ring => { const n = ring.length; total += n; loops.push(ring.map((p, i) => { const q = ring[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { x: p[0], y: p[1], n: node(p[0], p[1], 0), ux: (q[0] - p[0]) / len, uy: (q[1] - p[1]) / len, vx: 0, vy: 0, inward: false, fold: false }; })); });
      // the speed of each corner: it stays on both of its sides
      const aim = L => { for (let i = 0, n = L.length; i < n; i++) { const u = L[(i + n - 1) % n], v = L[i], k = 1 + u.ux * v.ux + u.uy * v.uy; v.fold = k < 1e-7; v.vx = v.fold ? 0 : -(u.uy + v.uy) / k; v.vy = v.fold ? 0 : (u.ux + v.ux) / k; v.inward = u.ux * v.uy - u.uy * v.ux < -1e-9; } };
      const here = v => { const w = nodes[v.n]; if (Math.hypot(w[0] - v.x, w[1] - v.y) > 1e-7 || Math.abs(w[2] - t) > 1e-9) { const n = node(v.x, v.y, t); line(v.n, n); v.n = n; } };
      // sides without length go; where two sides lie on each other there is a ridge. Gives the loop, or nothing when it has closed up
      const tidy = L => {
        for (let again = true; again;) {
          again = false; const n = L.length; if (n < 3) break;
          const gone = L.map((v, i) => { const w = L[(i + 1) % n]; return (w.x - v.x) * v.ux + (w.y - v.y) * v.uy < EPS && Math.hypot(w.x - v.x, w.y - v.y) < 0.06; });
          if (gone.every(Boolean)) { const at = node(L.reduce((sum, v) => sum + v.x, 0) / n, L.reduce((sum, v) => sum + v.y, 0) / n, t); L.forEach(v => line(v.n, at)); return []; }
          if (gone.some(Boolean)) {
            const from = gone.findIndex((one, i) => !one && gone[(i + 1) % n]), out = []; let run = [];
            for (let s = 1; s <= n; s++) { const i = (from + s) % n; run.push(L[i]); if (gone[i]) continue; if (run.length === 1) out.push(L[i]); else { const x = run.reduce((sum, v) => sum + v.x, 0) / run.length, y = run.reduce((sum, v) => sum + v.y, 0) / run.length, at = node(x, y, t); run.forEach(v => line(v.n, at)); out.push(Object.assign({}, L[i], { x, y, n: at })); } run = []; }
            L = out; again = true; continue;
          }
          aim(L); const f = L.findIndex(v => v.fold); if (f < 0) break;
          const F = L[f], P = L[(f + n - 1) % n], N = L[(f + 1) % n], back = Math.hypot(P.x - F.x, P.y - F.y), on = Math.hypot(N.x - F.x, N.y - F.y); here(F); again = true;
          if (back <= on) { here(P); line(F.n, P.n); P.ux = F.ux; P.uy = F.uy; } else { here(N); line(F.n, N.n); }       // the shorter side goes with the corner between them
          L = L.filter((_, i) => i !== f);
          if (back > on) { const p = L[(L.indexOf(N) + L.length - 1) % L.length]; p.ux = -F.ux; p.uy = -F.uy; }
        }
        if (L.length >= 3) {
          let area = 0, round = 0; L.forEach((v, i) => { const w = L[(i + 1) % L.length], x = v.x - L[0].x, y = v.y - L[0].y; area += x * (w.y - L[0].y) - (w.x - L[0].x) * y; round += Math.hypot(w.x - v.x, w.y - v.y); });
          if (round < 0.03) { const at = node(L[0].x, L[0].y, t); L.forEach(v => line(v.n, at)); return []; }
          if (Math.abs(area) > 1e-3 * round) { aim(L); L.hole = area < 0; return [L]; }
        }
        L.forEach(here); L.forEach((v, i) => line(v.n, L[(i + 1) % L.length].n)); return [];
      };
      const clean = () => { loops = loops.flatMap(tidy); };
      // when each corner that points inwards runs into a side: v.when, v.side. Looked up anew only for what has changed since the last time
      const meet = (v, L, M, a, b) => {
        if (a === v || b === v || (M !== L && !M.hole && !L.hole)) return;       // two parts that came apart never meet again
        const far = (v.y - a.y) * a.ux - (v.x - a.x) * a.uy; if (far < -1e-3) return;
        const rate = 1 - (v.vy * a.ux - v.vx * a.uy); if (rate <= 1e-9) return; const h = Math.max(0, far / rate); if (t + h >= v.when) return;
        const x = v.x + v.vx * h, y = v.y + v.vy * h, past = (x - a.x - a.vx * h) * a.ux + (y - a.y - a.vy * h) * a.uy, left = (b.x + b.vx * h - x) * a.ux + (b.y + b.vy * h - y) * a.uy;
        if (past < -EPS || left < -EPS || (v.next === a && past < 4 * EPS) || (b.next === v && left < 4 * EPS)) return;
        v.when = t + h; v.side = a;
      };
      let tick = 0; const watch = () => {
        const sides = []; tick++; for (const L of loops) for (const v of L) { v.tick = tick; v.new = v.ox !== v.vx || v.oy !== v.vy || v.ou !== v.ux || v.ow !== v.uy; v.ox = v.vx; v.oy = v.vy; v.ou = v.ux; v.ow = v.uy; v.loop = L; }
        for (const L of loops) for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; a.moved = a.new || b.new || a.next !== b; a.next = b; if (a.moved) sides.push(a); }
        for (const L of loops) for (const v of L) {
          if (!v.inward) continue; const s = v.side;
          if (v.new || v.when === undefined || (s && (s.moved || s.tick !== tick || (s.loop !== L && !s.loop.hole && !L.hole)))) { v.when = Infinity; v.side = null; for (const M of loops) for (let j = 0; j < M.length; j++) meet(v, L, M, M[j], M[(j + 1) % M.length]); } else for (const a of sides) meet(v, L, a.loop, a, a.next);
        }
      };
      clean(); let stop = 0, same = 0, spot = null;
      for (let guard = 0; loops.length; guard++) {
        if (guard > 8 * total + 80 + stops.length || loops.length > total) return null;
        const goal = stops[stop]; let dt = Math.max(0, goal - t), hit = null;
        for (const L of loops) for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length], rate = (q.vx - p.vx) * p.ux + (q.vy - p.vy) * p.uy; if (rate < -1e-12) { const s = Math.max(0, -((q.x - p.x) * p.ux + (q.y - p.y) * p.uy) / rate); if (s < dt) dt = s; } }
        watch(); for (const L of loops) for (const v of L) if (v.inward && v.when - t < dt - 1e-9) { dt = Math.max(0, v.when - t); hit = v; }
        if (hit) { const v = hit, a = v.side, L = loops.find(one => one.includes(v)), M = loops.find(one => one.includes(a)); hit = { L, M, v, j: M.indexOf(a) }; }
        if (!Number.isFinite(dt)) return null;
        for (const L of loops) for (const v of L) { v.x += v.vx * dt; v.y += v.vy * dt; } t += dt;
        if (!hit && t >= goal - 1e-9) {
          clean(); loops.forEach(L => L.forEach(here)); loops.forEach(L => L.forEach((v, i) => line(v.n, L[(i + 1) % L.length].n)));
          if (++stop >= stops.length) break; continue;
        }
        if (hit) {        // a corner has run into another side: the area parts there, or a hole joins the outline
          if (spot && Math.hypot(hit.v.x - spot[0], hit.v.y - spot[1]) < 1e-7 && t - spot[2] < 1e-9) { if (++same > 200) return null; if (same > 4) { hit.v.when = Infinity; hit.v.side = null; continue; } } else { same = 0; spot = [hit.v.x, hit.v.y, t]; }       // it goes round and round: this meeting is left out
          const { L, M, v, j } = hit, a = M[j], k = M.length, b = M[(j + 1) % k], at = node(v.x, v.y, t), i = L.indexOf(v), n = L.length, end = Math.hypot(b.x - v.x, b.y - v.y) < 4 * EPS, start = Math.hypot(a.x - v.x, a.y - v.y) < 4 * EPS; line(v.n, at);
          const one = Object.assign({}, v, { n: at }), two = Object.assign({}, v, { n: at }); let after = (j + 1) % k, before = j; one.ux = a.ux; one.uy = a.uy;
          if (end) { line(b.n, at); one.ux = b.ux; one.uy = b.uy; after = (j + 2) % k; } else if (start) { line(a.n, at); before = (j + k - 1) % k; }
          const walk = (list, from, to) => { const out = []; for (let s = from, left = list.length; left > 0; left--) { out.push(list[s]); if (s === to) break; s = (s + 1) % list.length; } return out; };
          if (L === M) { const first = [one].concat(walk(L, after, (i + n - 1) % n)), second = [two].concat(walk(L, (i + 1) % n, before)); loops.splice(loops.indexOf(L), 1, first, second); }
          else { const whole = walk(L, (i + 1) % n, (i + n - 1) % n).concat([one], walk(M, after, before), [two]); loops.splice(loops.indexOf(L), 1, whole); loops.splice(loops.indexOf(M), 1); }
        }
        clean();
      }
      let deep = 0; nodes.forEach(p => { if (p[2] > deep) deep = p[2]; });
      return nodes.some(p => !Number.isFinite(p[0]) || !Number.isFinite(p[1])) ? null : { nodes, lines, deep };
    }
    // The same for a piece that is too rich: only rings, so its ridges are a little blunt
    function fpRings(rings, stops) {
      const nodes = [], lines = []; rings.forEach(ring => ring.forEach(p => nodes.push([p[0], p[1], 0]))); const most = mkBiggest(rings).r, last = Math.min(stops[stops.length - 1], most * 0.99), list = new Set(stops.filter(d => d < last)); let deep = 0;
      for (let i = 1; i <= 7; i++) list.add(last * i / 7);
      [...list].sort((one, two) => one - two).forEach(d => makeOffset(rings[0], d, { holes: rings.slice(1), minArea: 0.02 }).forEach(ring => { deep = Math.max(deep, d); const from = nodes.length; ring.forEach((p, i) => { nodes.push([p[0], p[1], d]); lines.push([from + i, from + (i + 1) % ring.length]); }); }));
      return { nodes, lines, deep: deep || most };
    }

    /* ======================== 2. Points and lines put into a net of triangles ======================== */
    // rings: lists of corners (numbers in X and Y, whole numbers), the area on their left. Gives { tri, put(x, y, near), join(a, b), smooth() } or null
    function fpMesh(X, Y, rings) {
      const tri = p3dFill(X, Y, rings); if (!tri) return null;
      const twin = new Array(tri.length).fill(-1), held = new Array(tri.length).fill(false), at = new Array(X.length).fill(-1), nx = e => (e % 3 === 2 ? e - 2 : e + 1), pv = e => (e % 3 === 0 ? e + 2 : e - 1), side = (a, b, c) => (X[b] - X[a]) * (Y[c] - Y[a]) - (Y[b] - Y[a]) * (X[c] - X[a]);
      { const seen = new Map(), V = X.length; for (let e = 0; e < tri.length; e++) { const a = tri[e], b = tri[nx(e)], back = seen.get(b * V + a); if (back === undefined) seen.set(a * V + b, e); else { twin[e] = back; twin[back] = e; } at[a] = e; } }
      const link = (e, o, hold) => { twin[e] = o; held[e] = hold; if (o >= 0) { twin[o] = e; held[o] = hold; } };
      const set = (t, a, b, c) => { tri[t] = a; tri[t + 1] = b; tri[t + 2] = c; at[a] = t; at[b] = t + 1; at[c] = t + 2; };
      // turns the edge e over; false when the two triangles do not form an area without a hollow
      const flip = e => {
        const f = twin[e]; if (f < 0 || held[e]) return false; const a = tri[e], b = tri[f], c = tri[pv(e)], d = tri[pv(f)]; if (side(a, d, c) <= 0 || side(d, b, c) <= 0) return false;
        const bc = nx(e), ca = pv(e), ad = nx(f), db = pv(f), o = [bc, ca, ad, db].map(one => [twin[one], held[one]]), t = e - e % 3, u = f - f % 3; set(t, a, d, c); set(u, d, b, c); link(t, ...o[2]); link(t + 2, ...o[1]); link(u, ...o[3]); link(u + 1, ...o[0]); link(t + 1, u + 2, false); return true;
      };
      const dot = (i, j, m) => (X[j] - X[i]) * (X[m] - X[i]) + (Y[j] - Y[i]) * (Y[m] - Y[i]);
      // the rule of Delaunay: turned over when that makes the smallest corners larger
      const better = todo => { for (let left = 60 * todo.length + 400; todo.length && left > 0; left--) { const e = todo.pop(), f = twin[e]; if (f < 0 || held[e]) continue; const a = tri[e], b = tri[f], c = tri[pv(e)], d = tri[pv(f)], one = dot(c, a, b) * side(d, b, a), two = dot(d, b, a) * side(c, a, b); if (one + two >= -1e-9 * (Math.abs(one) + Math.abs(two))) continue; const t = e - e % 3, u = f - f % 3; if (flip(e)) todo.push(t, t + 2, u, u + 1); } };
      const find = (a, b) => { const from = at[a]; let e = from; do { if (tri[nx(e)] === b) return e; if (tri[pv(e)] === b) return pv(e); e = twin[pv(e)]; } while (e >= 0 && e !== from); if (e === from) return -1; e = from; for (;;) { const f = twin[e]; if (f < 0) return -1; e = nx(f); if (e === from) return -1; if (tri[nx(e)] === b) return e; if (tri[pv(e)] === b) return pv(e); } };
      const around = a => { const from = at[a], list = []; let e = from; do { list.push(e); e = twin[pv(e)]; } while (e >= 0 && e !== from); if (e < 0) for (e = from; ;) { const f = twin[e]; if (f < 0) break; e = nx(f); list.push(e); } return list; };
      const inside = (t, p) => side(tri[t], tri[t + 1], p) >= 0 && side(tri[t + 1], tri[t + 2], p) >= 0 && side(tri[t + 2], tri[t], p) >= 0;
      const locate = (p, near) => {
        let t = near >= 0 && at[near] >= 0 ? at[near] - at[near] % 3 : 0;
        for (let steps = 0; steps < 300; steps++) { let out = -1; for (let k = 0; k < 3; k++) { const e = t + (k + steps) % 3; if (side(tri[e], tri[nx(e)], p) < 0) { out = e; break; } } if (out < 0) return t; if (twin[out] < 0) break; t = twin[out] - twin[out] % 3; }
        for (t = 0; t < tri.length; t += 3) if (inside(t, p)) return t; return -1;
      };
      const drop = () => { X.pop(); Y.pop(); at.pop(); return -1; };
      return {
        tri, find,
        // a point: its number, that of a corner less than 6 steps away, or -1 when it does not lie inside
        put(x, y, near) {
          const p = X.length; X.push(x); Y.push(y); at.push(-1); const t = locate(p, near); if (t < 0) return drop();
          for (let k = 0; k < 3; k++) { const v = tri[t + k]; if ((X[v] - x) ** 2 + (Y[v] - y) ** 2 < 36) { drop(); return v; } }
          const [a, b, c] = [tri[t], tri[t + 1], tri[t + 2]]; let on = -1;
          for (let k = 0; k < 3; k++) { const e = t + k, u = tri[e], v = tri[nx(e)], off = side(u, v, p) / Math.hypot(X[v] - X[u], Y[v] - Y[u]); if (twin[e] < 0 && off < 3) return drop(); if (off === 0) on = e; }
          const o = [0, 1, 2].map(k => [twin[t + k], held[t + k]]), u = tri.length;
          if (on < 0) { for (let i = 0; i < 6; i++) { tri.push(-1); twin.push(-1); held.push(false); } set(t, a, b, p); set(u, b, c, p); set(u + 3, c, a, p); link(t, ...o[0]); link(u, ...o[1]); link(u + 3, ...o[2]); link(t + 1, u + 2, false); link(u + 1, u + 5, false); link(u + 4, t + 2, false); better([t, u, u + 3]); return p; }
          // on an inner edge: both triangles are cut in two
          const e = on, f = twin[e], hold = held[e], q = tri[e], r = tri[f], c1 = tri[pv(e)], d1 = tri[pv(f)], t1 = e - e % 3, u1 = f - f % 3, qr = [nx(e), pv(e), nx(f), pv(f)].map(one => [twin[one], held[one]]);
          for (let i = 0; i < 6; i++) { tri.push(-1); twin.push(-1); held.push(false); }
          set(t1, q, p, c1); set(u, p, r, c1); set(u1, r, p, d1); set(u + 3, p, q, d1);
          link(u + 1, ...qr[0]); link(t1 + 2, ...qr[1]); link(u + 4, ...qr[2]); link(u1 + 2, ...qr[3]); link(t1 + 1, u + 2, false); link(u1 + 1, u + 5, false); link(t1, u + 3, hold); link(u, u1, hold); better([t1 + 2, u + 1, u1 + 2, u + 4]); return p;
        },
        // makes the straight line from a to b an edge of the net and holds it. False when another held line is in the way
        join(a, b) {
          if (a === b || a < 0 || b < 0) return true; const known = find(a, b); if (known >= 0) { held[known] = true; if (twin[known] >= 0) held[twin[known]] = true; return true; }
          let e = -1; for (const one of around(a)) { const p = tri[nx(one)], q = tri[pv(one)], sp = side(a, b, p), sq = side(a, b, q); if (sp === 0 && dot(a, b, p) > 0) return this.join(a, p) && this.join(p, b); if (sq === 0 && dot(a, b, q) > 0) return this.join(a, q) && this.join(q, b); if (sp < 0 && sq > 0) { e = nx(one); break; } }
          if (e < 0) return false; const cross = [];
          for (let guard = 0; guard < 5000; guard++) { if (held[e] || twin[e] < 0) return false; cross.push([tri[e], tri[nx(e)]]); const f = twin[e], r = tri[pv(f)]; if (r === b) break; const s = side(a, b, r); if (s === 0) return this.join(a, r) && this.join(r, b); e = s > 0 ? nx(f) : pv(f); }
          const made = [];
          for (let left = 40 * cross.length + 60; cross.length; left--) {
            if (left < 0) return false; const [p, q] = cross.shift(), g = find(p, q); if (g < 0) continue; if (!flip(g)) { cross.push([p, q]); continue; }
            const t = g - g % 3, c = tri[t + 2], d = tri[t + 1], sc = side(a, b, c), sd = side(a, b, d); if (c !== a && c !== b && d !== a && d !== b && ((sc > 0 && sd < 0) || (sc < 0 && sd > 0))) cross.push([d, c]); else made.push([d, c]);
          }
          const g = find(a, b); if (g < 0) return false; held[g] = true; if (twin[g] >= 0) held[twin[g]] = true;
          better(made.map(([p, q]) => find(p, q)).filter(one => one >= 0)); return true;
        },
        smooth() { better(tri.map((_, e) => e)); }
      };
    }

    /* ======================== 3. One piece ======================== */
    // loops: whole thousandths of a mm, outline to the left, holes to the right round. stops as for fpWave; none: only the flat piece.
    // cuts: lines through the piece that must be edges of the net, each a list of [x, y, distance]
    // -> { X, Y, D, tri, deep } with the corners of the loops first and in order, or null
    function fpPiece(loops, stops, tol, cuts) {
      const X = [], Y = [], D = []; let n = 0; const ids = loops.map(ring => ring.map(p => { X.push(p[0]); Y.push(p[1]); D.push(0); return n++; })), net = fpMesh(X, Y, ids); if (!net) return null;
      if (cuts) { const seen = new Map(X.map((x, v) => [x + ' ' + Y[v], v])); for (const cut of cuts) { let last = -1; for (const [x, y, d] of cut) { let v = seen.get(x + ' ' + y); if (v === undefined) { v = net.put(x, y, last); if (v < 0) return null; if (D[v] === undefined) D[v] = d; seen.set(x + ' ' + y, v); } if (last >= 0 && v !== last && !net.join(last, v)) return null; last = v; } } }
      if (!stops || !stops.length) return { X, Y, D, tri: net.tri, deep: 0 };
      // the ridges come from the outline with only the corners that matter
      const back = new Map(), mm = loops.map((ring, i) => p3sThin(ring.map((p, j) => { const q = [p[0] / P3D_UNIT, p[1] / P3D_UNIT]; back.set(q, ids[i][j]); return q; }), 0.75 * tol)).filter((ring, i) => ring.length > 2 || i === 0), many = mm.reduce((sum, ring) => sum + ring.length, 0); if (mm[0].length < 3) return { X, Y, D, tri: net.tri, deep: 0 };
      const big = mkBiggest(mm).r; let got = null;
      if (many <= FP_EVENTS) for (const near of [1.5e-3, 4e-3, 5e-4, 9e-3]) { got = fpWave(mm, stops, near); if (got && (got.deep > 1.02 * big + 0.02 || (got.deep < 0.4 * big && got.deep < stops[stops.length - 1] - 1e-6))) got = null; if (got) break; }
      if (!got) got = fpRings(mm, stops);
      const own = []; mm.forEach(ring => ring.forEach(p => own.push(back.get(p)))); const near = new Array(got.nodes.length).fill(-1), from = new Map(); got.lines.forEach(([a, b]) => { if (!from.has(b)) from.set(b, a); });
      got.nodes.forEach((p, i) => { if (i < own.length) return; const v = net.put(Math.round(p[0] * P3D_UNIT), Math.round(p[1] * P3D_UNIT), from.has(i) && from.get(i) < i ? own[from.get(i)] : -1); own.push(v); if (v >= 0) near[i] = v; if (v >= 0 && D[v] === undefined) D[v] = p[2]; });
      got.lines.forEach(([a, b]) => net.join(own[a], own[b])); net.smooth();
      return { X, Y, D, tri: net.tri, deep: got.deep };
    }

    /* ======================== 4. The whole drawing ======================== */
    // The drawing as flat areas, as finely as asked or as finely as it can be done (then followed says how far a curve may be off)
    function fpFlat(ctx, P, V, width, crop) {
      const tols = [V.tol].concat([0.005, 0.02, 0.05].filter(one => one > V.tol * 1.01)); let last = null;
      for (const tol of tols) {
        let cap = tol < 0.05 ? p3dCapture(ctx, +P.tiles || 1, width, tol) : ctx.capture({ tileCount: +P.tiles || 1 }); if (cap.rich) continue; if (!cap.lines.length && !cap.fills.length) return { none: 'There is nothing in this drawing to make it from.' };
        if (crop) cap = crop(cap); last = p3dMake(cap, P, width, false, { tol: Math.min(tol, 0.02), xy: V.thin, z: V.thin, all: V.thin, thin: V.thin }); if (last.tooMany) continue;
        last.cap = cap; last.tol = tol; if (tol > V.tol * 1.01) last.followed = tol; return last;
      }
      return last || { tooMany: true };
    }
    // Its pieces: [{ loops (outline and holes, whole thousandths of a mm), ids: the same as numbers of corners, tone, col, area (mm²) }]
    function fpPieces(data) {
      const { flat } = data, list = []; for (let c = 2; c < data.high.length; c++) p3dNested(flat, c).forEach(rings => { if (!rings) return; const area = rings.reduce((sum, ids) => sum + p3dArea(flat, ids), 0); list.push({ ids: rings, loops: rings.map(ids => ids.map(v => [flat.X[v], flat.Y[v]])), tone: c - 2, col: data.cols[c], area }); });
      return list;
    }
    // The plane net of a flat drawing. shape(piece) -> { stops, high(distance, deep) -> mm } for its top, line(piece or null) -> height of the lines beside it
    function fpSheet(flat, pieces, shape, line, tol) {
      const n = flat.X.length, net = { X: flat.X.slice(), Y: flat.Y.slice(), tri: [], lab: [], Zl: new Array(n).fill(0), Zp: new Array(n).fill(0), W: 0 };
      const rings = flat.loops.flatMap(lp => (lp.a === 1 ? [lp.ids] : lp.b === 1 ? [lp.ids.slice().reverse()] : [])), base = p3dFill(net.X, net.Y, rings); if (!base) return null;
      base.forEach(v => net.tri.push(v)); for (let i = 0; i < base.length; i += 3) net.lab.push(0);
      const edge = line(null); flat.loops.forEach(lp => { if (lp.a === 1) lp.ids.forEach(v => { net.Zl[v] = edge; }); });
      for (let i = 0; i < pieces.length; i++) if (!fpLay(net, pieces[i], i, pieces[i].ids.flat(), shape(pieces[i]), line(pieces[i]), tol)) return null;
      return net;
    }
    // One piece laid into a net. own: the numbers of its outline there. form.hole(x, y): true where nothing is, form.cuts: see fpPiece
    function fpLay(net, pc, no, own, form, line, tol) {
      let got = fpPiece(pc.loops, form.stops, tol, form.cuts); if (!got && form.cuts) { form.hole = null; got = fpPiece(pc.loops, form.stops, tol); } if (!got) return false; const ids = own.slice(); pc.deep = got.deep;
      for (let v = own.length; v < got.X.length; v++) { ids.push(net.X.length); net.X.push(got.X[v]); net.Y.push(got.Y[v]); net.Zl.push(0); net.Zp.push(0); }
      got.D.forEach((d, v) => { net.Zp[ids[v]] = form.high(d, got.deep); }); if (line != null) own.forEach(v => { net.Zl[v] = line; });
      for (let i = 0; i < got.tri.length; i += 3) { const [a, b, c] = [got.tri[i], got.tri[i + 1], got.tri[i + 2]]; if (form.hole && form.hole((got.X[a] + got.X[b] + got.X[c]) / 3, (got.Y[a] + got.Y[b] + got.Y[c]) / 3)) continue; net.tri.push(ids[a], ids[b], ids[c]); net.lab.push(no + 1); } return true;
    }
    // Halves every edge for which far(corner, corner) is true, on both sides of it at once, until none is left. False: that would be too many triangles
    function fpRefine(net, far, most) {
      const { X, Y, Zl, Zp } = net, dx = (a, b) => X[b] - X[a], done = [], tags = [];       // a triangle with only short sides stays as it is
      for (let round = 0; round < 14; round++) {
        const V = X.length, mids = new Map(), T = net.tri, out = [], labs = [];
        const mid = (a, b) => { const p = Math.min(a, b), q = Math.max(a, b); if (!far(p, q)) return -1; const key = p * 16777216 + q; let v = mids.get(key); if (v === undefined) { v = X.length; X.push(Math.floor((X[p] + X[q]) / 2)); Y.push(Math.floor((Y[p] + Y[q]) / 2)); Zl.push((Zl[p] + Zl[q]) / 2); Zp.push((Zp[p] + Zp[q]) / 2); mids.set(key, v); } return v; };
        for (let i = 0; i < T.length; i += 3) {
          const t = [T[i], T[i + 1], T[i + 2]], m = [mid(t[0], t[1]), mid(t[1], t[2]), mid(t[2], t[0])], many = m.filter(v => v >= 0).length, lab = net.lab[i / 3], add = (...list) => { for (let j = 0; j < list.length; j += 3) { out.push(list[j], list[j + 1], list[j + 2]); labs.push(lab); } };
          if (!many) { done.push(t[0], t[1], t[2]); tags.push(lab); } else if (many === 3) add(t[0], m[0], m[2], t[1], m[1], m[0], t[2], m[2], m[1], m[0], m[1], m[2]);
          else if (many === 1) { const s = m.findIndex(v => v >= 0), [a, b, c] = [t[s], t[(s + 1) % 3], t[(s + 2) % 3]]; add(a, m[s], c, m[s], b, c); }
          else { const s = m.findIndex(v => v < 0), [a, b, c] = [t[s], t[(s + 1) % 3], t[(s + 2) % 3]], bc = m[(s + 1) % 3], ca = m[(s + 2) % 3]; if (Math.hypot(dx(a, bc), Y[bc] - Y[a]) < Math.hypot(dx(b, ca), Y[ca] - Y[b])) add(bc, c, ca, a, b, bc, a, bc, ca); else add(bc, c, ca, a, b, ca, b, bc, ca); }
        }
        net.tri = out; net.lab = labs; if ((out.length + done.length) / 3 > (most || FP_MOST)) return false; if (X.length === V) break;
      }
      for (let i = 0; i < net.tri.length; i++) done.push(net.tri[i]); net.lab.forEach(lab => tags.push(lab)); net.tri = done; net.lab = tags; return true;
    }

    /* ======================== 5. Bodies ======================== */
    // A body that is put together piece by piece: corners in one place are one corner
    function fpBody() { const pts = [], tri = [], pool = new Map(), next = []; return { pts, tri, at(x, y, z) { const a = Math.round(x * P3D_UNIT), b = Math.round(y * P3D_UNIT), c = Math.round(z * P3D_UNIT), key = a * 67108864 + b, first = pool.get(key); for (let id = first === undefined ? -1 : first; id >= 0; id = next[id]) if (pts[3 * id + 2] === c) return id; const id = pts.length / 3; next.push(first === undefined ? -1 : first); pool.set(key, id); pts.push(a, b, c); return id; }, add(a, b, c) { if (a !== b && b !== c && a !== c) tri.push(a, b, c); } }; }
    // top(lab, corner) and low(lab, corner) -> mm. top null: nothing there. low null: no underside there (something else closes it), nor a wall at the end of the net
    function fpSkin(body, net, top, low, map) {
      const { X, Y, tri, lab, W } = net, V = X.length, bend = map || ((x, y, z) => [x, y, z]), memo = new Array(V), at = (v, z) => { const list = memo[v] || (memo[v] = []); for (let i = 0; i < list.length; i += 2) if (list[i] === z) return list[i + 1]; const p = bend(X[v] / P3D_UNIT, Y[v] / P3D_UNIT, z), id = body.at(p[0], p[1], p[2]); list.push(z, id); return id; }, edges = new Array(V), same = new Map(), place = W ? X.map((x, v) => { const key = (((x % W) + W) % W) * 16777216 + Y[v]; if (!same.has(key)) same.set(key, v); return same.get(key); }) : null;
      for (let i = 0; i < tri.length; i += 3) {
        const l = lab[i / 3], c = W ? [place[tri[i]], place[tri[i + 1]], place[tri[i + 2]]] : [tri[i], tri[i + 1], tri[i + 2]], z = c.map(v => top(l, v)); if (z[0] == null) continue; const u = c.map(v => low(l, v));
        body.add(at(c[0], z[0]), at(c[1], z[1]), at(c[2], z[2])); if (u[0] != null) body.add(at(c[0], u[0]), at(c[2], u[2]), at(c[1], u[1]));
        for (let k = 0; k < 3; k++) { const m = (k + 1) % 3, a = c[k], b = c[m], one = [z[k], z[m], u[k], u[m]], there = edges[b], i2 = there ? there.findIndex((q, j) => !(j & 1) && q === a) : -1; if (i2 >= 0) { const back = there.splice(i2, 2)[1]; if (one[0] !== back[1] || one[1] !== back[0]) wall(a, b, one, [back[1], back[0]]); } else (edges[a] || (edges[a] = [])).push(b, one); }
      }
      // what is left has nothing beside it
      edges.forEach((list, a) => { for (let i = 0; i < list.length; i += 2) { const one = list[i + 1]; if (one[2] != null) wall(a, list[i], one, [one[2], one[3]]); } });
      function wall(a, b, one, two) {
        let [za, zb] = one, [la, lb] = two; if (za < la || zb < lb) { [a, b] = [b, a]; [za, zb, la, lb] = [two[1], two[0], one[1], one[0]]; }
        const p = at(a, la), q = at(b, lb), r = at(b, zb), s = at(a, za); body.add(p, q, r); body.add(p, r, s);
      }
      return body;
    }
    // Slivers that lost their area by rounding: the longest side is turned over to the neighbour. Gives the mesh, or null when it is not closed and whole
    function fpHeal(mesh) {
      const { pts, tri } = mesh, cross = (a, b, c) => { const ux = pts[3 * b] - pts[3 * a], uy = pts[3 * b + 1] - pts[3 * a + 1], uz = pts[3 * b + 2] - pts[3 * a + 2], vx = pts[3 * c] - pts[3 * a], vy = pts[3 * c + 1] - pts[3 * a + 1], vz = pts[3 * c + 2] - pts[3 * a + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; }, none = n => n[0] === 0 && n[1] === 0 && n[2] === 0, V = pts.length / 3;
      const bad = []; for (let t = 0; t < tri.length; t += 3) if (none(cross(tri[t], tri[t + 1], tri[t + 2]))) bad.push(t);
      if (bad.length) {
        const edge = new Map(); for (let e = 0; e < tri.length; e++) edge.set(tri[e] * V + tri[e % 3 === 2 ? e - 2 : e + 1], e);
        const long = (a, b) => (pts[3 * a] - pts[3 * b]) ** 2 + (pts[3 * a + 1] - pts[3 * b + 1]) ** 2 + (pts[3 * a + 2] - pts[3 * b + 2]) ** 2;
        for (let left = 20 * bad.length + 50; bad.length && left > 0; left--) {
          const t = bad.pop(), c = [tri[t], tri[t + 1], tri[t + 2]]; if (!none(cross(...c))) continue;
          const k = [0, 1, 2].reduce((best, i) => (long(c[i], c[(i + 1) % 3]) > long(c[best], c[(best + 1) % 3]) ? i : best), 0), a = c[k], b = c[(k + 1) % 3], d = c[(k + 2) % 3], f = edge.get(b * V + a); if (f === undefined) return null;
          const u = f - f % 3, e = tri[f % 3 === 0 ? f + 2 : f - 1]; if (edge.has(d * V + e) || edge.has(e * V + d)) return null;
          [a * V + b, b * V + a].forEach(key => edge.delete(key)); [[t, a, e, d], [u, e, b, d]].forEach(([s, p, q, r]) => { tri[s] = p; tri[s + 1] = q; tri[s + 2] = r; edge.set(p * V + q, s); edge.set(q * V + r, s + 1); edge.set(r * V + p, s + 2); if (none(cross(p, q, r))) bad.push(s); });
        }
      }
      return p3dClosed(pts, tri) ? { pts, tri } : null;
    }
    // How many parts a mesh has that do not touch
    function fpParts(mesh) { const { tri } = mesh, V = mesh.pts.length / 3, root = Int32Array.from({ length: V }, (_, i) => i), find = v => { while (root[v] !== v) { root[v] = root[root[v]]; v = root[v]; } return v; }; let n = V; const join = (a, b) => { const p = find(a), q = find(b); if (p !== q) { root[p] = q; n--; } }; for (let i = 0; i < tri.length; i += 3) { join(tri[i], tri[i + 1]); join(tri[i + 1], tri[i + 2]); } return n; }
    // What leans out over nothing: mm² that lean more than 45 degrees, the bed left out
    function fpSteep(mesh, slack) {
      const { pts, tri } = mesh, unit = (mesh.unit || P3D_UNIT) ** 2, limit = -Math.cos((45 - (slack == null ? 3 : slack)) * DEG); let low = Infinity, sum = 0; for (let i = 2; i < pts.length; i += 3) low = Math.min(low, pts[i]);
      for (let t = 0; t < tri.length; t += 3) { const a = 3 * tri[t], b = 3 * tri[t + 1], c = 3 * tri[t + 2], ux = pts[b] - pts[a], uy = pts[b + 1] - pts[a + 1], uz = pts[b + 2] - pts[a + 2], vx = pts[c] - pts[a], vy = pts[c + 1] - pts[a + 1], vz = pts[c + 2] - pts[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, len = Math.hypot(x, y, z); if (len && z / len < limit && Math.max(pts[a + 2], pts[b + 2], pts[c + 2]) > low + 50) sum += len / 2 / unit; }
      return sum;
    }
    // data for the tab from bodies that fit together: [{ name, col, mesh }]; whole: all of them as one body
    function fpDone(bodies, whole, notes) {
      const single = fpHeal(whole), list = bodies.map(one => Object.assign({}, one, { mesh: one.mesh === whole ? single : fpHeal(one.mesh) })); if (!single || list.some(one => !one.mesh)) return { none: P3S_FAIL };
      const parts = fpParts(single); if (parts > 1) return { none: 'It would fall apart into loose pieces, so it is not made. Wider lines or another way to lay the pattern help.', parts };
      return p3sDone(list, notes, list.length > 1 ? single : null);
    }
    // One body for the lines and what is under them, and one for each colour. top, low as in fpSkin; base(lab, corner): the top of the first body under a piece, null: it has a hole there
    function fpColours(net, pieces, o) {
      const whole = fpBody(); fpSkin(whole, net, o.top, o.low, o.map); if (o.close) o.close(whole); const tones = [...new Set(pieces.map(pc => pc.tone))].sort((one, two) => one - two), cols = tones.map(tone => pieces.find(pc => pc.tone === tone).col);
      if (!o.apart || !tones.length || (tones.length === 1 && cols[0] === P3D_BARE)) return { whole, bodies: [{ name: o.name, col: P3D_BODY, mesh: whole }] };
      const first = fpBody(); fpSkin(first, net, (l, v) => (l ? o.base(l, v) : o.top(l, v)), o.low, o.map); if (o.close) o.close(first); const bodies = [{ name: o.name, col: o.col || P3D_BODY, mesh: first }];
      tones.forEach((tone, i) => { const mesh = fpBody(); fpSkin(mesh, net, (l, v) => (l && pieces[l - 1].tone === tone ? o.top(l, v) : null), (l, v) => { const z = o.base(l, v); return z == null ? o.low(l, v) : z; }, o.map); bodies.push({ name: `Filament ${i + 2}, pieces`, col: cols[i], mesh }); });
      return { whole, bodies };
    }

    /* ======================== 6. The forms of a top ======================== */
    // A curve that rises from 0 to rise while the distance goes from 0 to deep, no steeper than slope at the edge: { stops, high(distance) }. Part of a circle
    function fpDome(deep, rise, slope, tol) {
      const most = Math.min(rise, slope >= 20 ? deep : deep * (Math.sqrt(1 + slope * slope) - 1) / slope), R = (deep * deep + most * most) / (2 * most), low = R - most, n = Math.max(3, Math.min(14, Math.ceil(Math.atan2(deep, low) / (2 * Math.acos(Math.max(0.9, 1 - Math.max(tol, 0.006) / R)))))), turn = Math.atan2(deep, low);
      return { stops: Array.from({ length: n - 1 }, (_, i) => deep - R * Math.sin(turn * (n - 1 - i) / n)).filter(d => d > 0.02 && d < deep - 0.02).concat([Infinity]), high: d => Math.max(0, Math.min(most, Math.sqrt(Math.max(0, R * R - (deep - Math.min(d, deep)) ** 2)) - low)), most };
    }

    /* ======================== 7. The entry: shaped pieces ======================== */
    const FP_KINDS = [['roof', 'Roofs: each piece a small pyramid'], ['pillow', 'Pillows: each piece rounded'], ['step', 'Stairs: each piece in steps'], ['tower', 'Skyline: pieces of different height'], ['terrace', 'Terraces: higher where shapes overlap']];
    const FP_NONE = 'The lines of this drawing shut in no pieces that can get a form at this size. Make it larger or the lines narrower, or choose the flat relief.';
    // Of a list of settings only those for this kind (by: the kinds a setting is for; without it: all). No kind: the whole list
    const fpOwn = (kind, list) => list.filter(f => !kind || !f.by || f.by.includes(kind));
    // The mean distance of an outline from a place
    const fpMean = (ring, x, y) => ring.reduce((sum, p) => sum + Math.hypot(p[0] - x, p[1] - y), 0) / ring.length;
    // The closed curves of a drawing, each once, in thousandths of a mm of the print
    function fpCurves(data) {
      const { cap, flat, k } = data, seen = new Set(), out = [], put = p => [(p[0] * k - flat.x0) * P3D_UNIT, (-p[1] * k - flat.y0) * P3D_UNIT];
      const take = pts => { if (pts.length < 3) return; const ring = pts.map(put), box = mkBox([ring]); if (Math.abs(mkArea(ring)) < 2 * P3D_UNIT * P3D_UNIT) return; const key = [box.x0, box.y0, box.x1, box.y1, Math.abs(mkArea(ring)) / 20000].map(v => Math.round(v / 60)).join(); if (!seen.has(key)) { seen.add(key); out.push(ring); } };
      cap.lines.forEach(ln => { const a = ln.pts[0], b = ln.pts[ln.pts.length - 1]; if (ln.closed || (a && Math.hypot(a[0] - b[0], a[1] - b[1]) * k < 0.3)) take(ln.pts); }); cap.fills.forEach(f => take(f.pts)); return out;
    }
    function fpShaped(P, V, width, ctx) {
      const { kind } = V, tower = kind === 'tower' || kind === 'terrace', down = V.fp_way === 'down' && !tower, plate = Math.max(+V.fp_plate, V.thin), notes = [];
      const data = fpFlat(ctx, { kind: 'colours', line: V.fp_line, rim: V.fp_rim, plate, rise: 0, fill: 0.4, edge: V.fp_edge, room: 0, least: 0.4, round: 0, reels: V.fp_reels, hole: V.fp_hole, tiles: V.fp_tiles, ink: true }, V, width); if (data.tooMany || data.none) return data.tooMany ? { tooMany: true } : { none: typeof data.none === 'string' ? data.none : FP_NONE };
      const { flat } = data; let pieces = fpPieces(data); if (!pieces.length) return { none: FP_NONE };
      if (data.alone) notes.push(data.alone === 'round' ? 'By itself this drawing does not hold together as one piece, so a circle was put round it.' : 'By itself this drawing does not hold together as one piece, so a rectangle was put round it.');
      const foot = 0.3, slope = Math.tan(V.fp_steep * DEG), high = +V.fp_high; let net = null, top = null, base = plate, made = null, bodies = null; const line = Math.max(data.line, V.thin), one = V.fp_colour === 'one';
      if (kind === 'step') {
        // steps: more borders in the same flat net, each a class of its own with one height
        const loops = flat.loops.slice(), X = flat.X.slice(), Y = flat.Y.slice(), highs = [0, plate], tone = [-1, -1], tread = Math.max(+V.fp_tread, V.thin), most = Math.max(1, Math.round(high / V.fp_rise)), left = down ? most : 1, classOf = new Map(), key = (t, s) => { const name = t * 1000 + s; if (!classOf.has(name)) { classOf.set(name, highs.length); highs.push(plate + V.fp_rise * (down ? left - s : s + 1)); tone.push(t); } return classOf.get(name); }, taken = new Set(X.map((x, i) => x * 16777216 + Y[i]));
        const home = new Map(); pieces.forEach(pc => pc.ids.forEach(ids => home.set(ids, pc))); loops.forEach((lp, i) => { const pc = home.get(lp.ids); if (pc) loops[i] = { ids: lp.ids, a: key(pc.tone, 0), b: 1 }; }); if (down) highs[1] = plate + V.fp_rise * (left + 0.5);
        pieces.forEach(pc => {
          const rings = pc.loops.map(ring => ring.map(p => [p[0] / P3D_UNIT, p[1] / P3D_UNIT])), deep = mkBiggest(rings).r; pc.deep = deep;
          for (let s = 1; s < most && s * tread < deep - 0.5 * tread; s++) {
            let inner = null; for (const more of [0, 0.011, 0.023]) { const got = makeOffset(rings[0], s * tread + more, { holes: rings.slice(1), minArea: 0.25 * tread * tread }).map(ring => ring.map(p => [Math.round(p[0] * P3D_UNIT), Math.round(p[1] * P3D_UNIT)])).filter(ring => ring.length > 2), keys = got.flat().map(p => p[0] * 16777216 + p[1]); if (new Set(keys).size === keys.length && !keys.some(one2 => taken.has(one2))) { inner = got; keys.forEach(one2 => taken.add(one2)); break; } }
            if (!inner || !inner.length) break; inner.forEach(ring => loops.push({ a: key(pc.tone, s), b: key(pc.tone, s - 1), ids: ring.map(p => { X.push(p[0]); Y.push(p[1]); return X.length - 1; }) }));
          }
        });
        const steps = { X, Y, loops }, whole = p3dSolid(steps, highs, 0); if (!whole) return { none: P3S_FAIL }; const tones = [...new Set(pieces.map(pc => pc.tone))].sort((a, b) => a - b), cols = tones.map(t => pieces.find(pc => pc.tone === t).col), floor = plate;
        bodies = [{ name: 'Plate with its lines', col: P3D_BODY, mesh: whole }];
        if (!one && !(tones.length === 1 && cols[0] === P3D_BARE)) bodies = [{ name: 'Plate with its lines', col: data.cols[1], mesh: p3dSolid(steps, highs.map((h, c) => (c > 1 ? floor : h)), 0) }].concat(tones.map((t, i) => ({ name: `Filament ${i + 2}, pieces`, col: cols[i], mesh: p3dSolid(steps, highs.map((h, c) => (tone[c] === t ? h : 0)), floor) })));
        if (bodies.some(b => !b.mesh)) return { none: P3S_FAIL }; made = { whole, bodies };
      } else {
        if (!tower) {
          const deepest = Math.max(...pieces.map(pc => mkBiggest(pc.loops.map(ring => ring.map(p => [p[0] / P3D_UNIT, p[1] / P3D_UNIT]))).r)), full = V.fp_full / 100, tall = kind === 'roof' ? Math.min(high, deepest * slope) : Math.min(high, deepest * full), rim = down ? plate + foot + tall : plate;
          const shape = pc => {
            let form; if (kind === 'roof') { const last = high / slope; form = { stops: [last], high: d => Math.min(d, last) * slope }; } else { const deep = mkBiggest(pc.loops.map(ring => ring.map(p => [p[0] / P3D_UNIT, p[1] / P3D_UNIT]))).r; form = fpDome(deep, Math.min(high, full * deep), 99, data.tol); }
            return { stops: form.stops, high: d => (down ? rim - 0.2 - form.high(d) : plate + foot + form.high(d)) };
          };
          net = fpSheet(flat, pieces, shape, () => rim, data.tol); top = (l, v) => (l ? net.Zp[v] : net.Zl[v]);
        } else {
          const groove = Math.max(0.2, +V.fp_groove), bx = p3dBox(flat), cx = bx.w * P3D_UNIT / 2, cy = bx.h * P3D_UNIT / 2, far = Math.min(cx, cy), span = Math.max(0.4, V.fp_tall - V.fp_low), rank = (value, least) => { const all = pieces.map(value), list = [...new Set(all)].sort((a, b) => a - b); return i => (list.length > 1 ? list.indexOf(all[i]) / (list.length - 1) : least); }; let at;
          if (kind === 'terrace') { const curves = fpCurves(data), boxes = curves.map(ring => mkBox([ring])); let most = 0; pieces.forEach(pc => { const mid = mkBiggest(pc.loops).p; pc.over = curves.reduce((sum, ring, i) => { const b = boxes[i]; return mid[0] < b.x0 || mid[0] > b.x1 || mid[1] < b.y0 || mid[1] > b.y1 ? sum : sum + Math.abs(mkWind([ring], mid[0], mid[1])); }, 0); most = Math.max(most, pc.over); }); const least = Math.min(...pieces.map(pc => pc.over)), more = Math.min(most - least, V.fp_levels - 1); if (most === least) notes.push({ text: 'No shapes overlap in this drawing, so all terraces are equally high. The skyline suits it better.', kind: 'warn' }); else notes.push(`Terraces: ${more + 1}`); at = i => plate + V.fp_rise * (1 + Math.min(more, pieces[i].over - least)); }
          else if (V.fp_by === 'size') { const place = rank(pc => Math.round(Math.log(pc.area) * 12), 0.5); at = i => +V.fp_low + span * place(i); }
          else if (V.fp_by === 'colour') { const place = rank(pc => pc.tone, 0.5); at = i => +V.fp_low + span * place(i); }
          else at = i => { const mean = fpMean(pieces[i].loops[0], cx, cy) / far, part = Math.max(0, 1 - Math.min(1, mean)); return +V.fp_low + span * (V.fp_by === 'edge' ? 1 - Math.pow(part, 0.8) : Math.pow(part, 1.2)); };
          pieces.forEach((pc, i) => { pc.top = Math.max(plate + 0.2, Math.round(at(i) / 0.05) * 0.05); });
          const bevel = +V.fp_bevel; net = fpSheet(flat, pieces, pc => ({ stops: bevel > 0 ? [bevel] : null, high: d => pc.top - (bevel > 0 ? Math.max(0, bevel - d) : 0) }), pc => (pc ? Math.max(plate, pc.top - bevel - groove) : plate), data.tol); top = (l, v) => (l ? net.Zp[v] : net.Zl[v]);
          base = l => Math.max(plate - 0.2, pieces[l - 1].top - bevel - groove - 1);       // only the cap of a tower is in its own colour
        }
        if (!net) return { none: P3S_FAIL };
        made = fpColours(net, pieces, { top, low: () => 0, base: typeof base === 'function' ? base : () => base, apart: !one, name: 'Plate with its lines', col: data.cols[1] });
      }
      if (data.small) notes.push(`Spaces too narrow to stay open, now filled: ${data.small}`); if (data.pieces && data.small > data.pieces) notes.push({ text: 'Much of this drawing closes up at this size. Make the print larger or the lines narrower.', kind: 'warn' });
      if (+V.fp_line < V.thin - 1e-9) notes.push({ text: `Lines made ${p3dMm(line)} mm wide, your thinnest wall.`, kind: 'warn' }); if (+V.fp_plate < V.thin - 1e-9) notes.push({ text: `Plate made ${p3dMm(plate)} mm thick, your thinnest wall.`, kind: 'warn' });
      if (data.followed) notes.push(`Too much detail for this precision: here curves are followed to about ${p3dMm(data.followed)} mm.`);
      notes.push('Nothing hangs over: it prints flat on its back, without supports.'); if (kind === 'pillow') notes.push('The tops are shallow curves. Thin layers (0.1 mm) or variable layer height make them smooth.');
      return fpDone(made.bodies, made.whole, notes);
    }
    P3D_WAYS.pieces = {
      name: 'Shaped pieces', size: 'Finished width (mm)', wide: () => null, kinds: FP_KINDS,
      settings: (P, kind) => fpOwn(kind, [
        { k: 'fp_steep', label: 'Steepness of the roofs (°)', t: 'range', def: 38, min: 10, max: 65, step: 1, by: ['roof'], tip: 'How steep the sides of the pyramids are. Large pieces become higher than small ones.' },
        { k: 'fp_full', label: 'Fullness (%)', t: 'range', def: 60, min: 10, max: 100, step: 5, by: ['pillow'], tip: 'How round the pillows are: at 100 each one is as high as half its width.' },
        { k: 'fp_tread', label: 'Width of a step (mm)', t: 'range', def: 1.3, min: 0.4, max: 6, step: 0.1, by: ['step'], tip: 'How far each step lies further in than the one below it. Small pieces get only one step.' },
        { k: 'fp_by', label: 'What decides the height', t: 'sel', def: 'middle', opts: [['middle', 'High in the middle'], ['edge', 'High at the edge'], ['size', 'Large pieces high'], ['colour', 'Each colour its own height']], by: ['tower'], tip: 'Which pieces become high towers and which stay low.' },
        { k: 'fp_rise', label: 'Height of a step (mm)', t: 'range', def: 1.4, min: 0.2, max: 6, step: 0.1, by: ['step', 'terrace'], tip: 'How much higher each step or terrace is than the one before.' },
        { k: 'fp_high', label: 'Highest above the plate (mm)', t: 'range', def: 6, min: 0.6, max: 40, step: 0.2, by: ['roof', 'pillow', 'step'], tip: 'No piece rises higher than this. A roof that would becomes flat on top.' },
        { k: 'fp_tall', label: 'Highest tower (mm)', t: 'range', def: 24, min: 2, max: 120, step: 1, by: ['tower'], tip: 'The height of the highest pieces, from the bed.' },
        { k: 'fp_low', label: 'Lowest tower (mm)', t: 'range', def: 4, min: 1, max: 60, step: 0.5, by: ['tower'], tip: 'The height of the lowest pieces, from the bed.' },
        { k: 'fp_line', label: 'Width of the lines (mm)', t: 'range', def: 1.2, min: 0.1, max: 8, step: 0.1, tip: 'How wide the low lines between the pieces are.' },
        { k: 'fp_colour', label: 'Colours', t: 'sel', def: 'own', opts: [['own', 'As in the drawing'], ['one', 'All in one colour']], tip: 'With the colours of the drawing each colour is a part of its own in the 3MF, for its own filament.' },
        { k: 'fp_way', label: 'The pieces stand', t: 'sel', def: 'up', opts: [['up', 'Up from the plate'], ['down', 'Sunk into the plate']], adv: true, by: ['roof', 'pillow', 'step'], tip: 'Sunk, every piece becomes a hollow of the same form, and the lines are the highest places.' },
        { k: 'fp_levels', label: 'Terraces at most', t: 'range', def: 8, min: 2, max: 30, step: 1, adv: true, by: ['terrace'], tip: 'Where more shapes overlap than this, it does not rise any further.' },
        { k: 'fp_groove', label: 'Depth of the grooves (mm)', t: 'range', def: 0.8, min: 0.2, max: 6, step: 0.1, adv: true, by: ['tower', 'terrace'], tip: 'How far the lines lie below the piece beside them.' },
        { k: 'fp_bevel', label: 'Slanting edges (mm)', t: 'range', def: 0.3, min: 0, max: 3, step: 0.1, adv: true, by: ['tower', 'terrace'], tip: 'Breaks the sharp upper edges of the pieces. 0 leaves them sharp.' },
        { k: 'fp_plate', label: 'Thickness of the plate (mm)', t: 'range', def: 1.6, min: 0.4, max: 12, step: 0.1, adv: true, tip: 'How thick the plate under the lines or pieces is.' },
        { k: 'fp_edge', label: 'Outer shape', t: 'sel', def: 'own', opts: [['own', 'As the drawing ends'], ['rect', 'A rectangle round it'], ['round', 'A circle round it']], adv: true, tip: 'The outline of the print. A drawing that does not hold together by itself gets a circle or a rectangle.' },
        { k: 'fp_rim', label: 'Width of the outer frame (mm)', t: 'range', def: 3, min: 0, max: 40, step: 0.5, adv: true, tip: 'The low edge round the whole print. It is never narrower than the lines.' },
        { k: 'fp_reels', label: 'Filaments at most', t: 'range', def: 8, min: 2, max: 16, step: 1, adv: true, on: V => V.fp_colour !== 'one', tip: 'How many filaments your printer can hold. The plate with its lines takes one, each colour of the pieces another. The colours that look most alike become one.' },
        { k: 'fp_hole', label: 'Hole for hanging (mm, 0 = none)', t: 'range', def: 0, min: 0, max: 12, step: 0.5, adv: true, tip: 'A round hole at the top. When the frame is too narrow for it, a small round tab is added.' },
        ...(lpMore() ? [lpMoreField({ k: 'fp_tiles', adv: true })] : [])
      ]),
      make: fpShaped
    };
