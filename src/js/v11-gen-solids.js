    /**
     * ============================================================================
     * V11 SOLIDS THAT OPEN (idea 44): a generator, and the geometry that the tab "Paper model" (v11-ui-papermodel.js) uses too
     *
     * SLD.solid(id, mirror)     one of the 5 Platonic and 13 Archimedean solids: { V, F }, edge length 1, its middle in 0, 0, 0
     * SLD.cut(id, percent)      a Platonic solid with its corners cut off, deeper and deeper, until the solid of the other name is left
     * SLD.tree(poly, how, base) which face hangs on which when the solid opens; no two faces of the flat net overlap
     * SLD.place(poly, tree, open)  where every face stands when each fold is opened by the part 0 to 1
     * SLD.net(poly, tree, tabs) the flat net: outline, folds and glue tabs, in edge lengths
     * SLD.motif(pts, P)         the pattern on one face, its lines meeting those of the next face in the middle of the edge (or at the corners)
     *
     * Space: x to the right, y UP, z towards the viewer. The corners of a face run anticlockwise, seen from outside.
     * ============================================================================
     */
    const SLD = (() => {
      const PHI = (1 + Math.sqrt(5)) / 2, EPS = 1e-7;
      const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => mul(a, 1 / (len(a) || 1));
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), mean = list => mul(list.reduce(add, [0, 0, 0]), 1 / list.length);

      /* ---------------- turning: matrices of 3 rows, with a shift as fourth number of each row ---------------- */
      const ID = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]];
      const at = (M, p) => M.map(r => r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3]);
      const times = (A, B) => A.map(r => [0, 1, 2, 3].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j] + (j === 3 ? r[3] : 0)));
      function spin(axis, a) {
        const [x, y, z] = unit(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
        return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s, 0], [y * x * k + z * s, c + y * y * k, y * z * k - x * s, 0], [z * x * k - y * s, z * y * k + x * s, c + z * z * k, 0]];
      }
      const about = (p, axis, a) => { const M = spin(axis, a), q = sub(p, at(M, p)); return M.map((r, i) => [r[0], r[1], r[2], q[i]]); };
      // the turn that is the part t of the turn R
      function part(R, t) {
        const c = Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)), a = Math.acos(c);
        let axis = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]];
        if (a < 1e-9) return ID;
        if (len(axis) < 1e-6) { const k = [0, 1, 2].reduce((m, i) => (R[i][i] > R[m][m] ? i : m), 0), col = [R[0][k], R[1][k], R[2][k]]; col[k] += 1; axis = col; }   // half a turn
        return spin(axis, a * t);
      }

      /* ---------------- the corners ---------------- */
      const signs = p => { let out = [[]]; p.forEach(v => { out = out.flatMap(o => (Math.abs(v) < 1e-12 ? [[...o, 0]] : [[...o, v], [...o, -v]])); }); return out; };
      const turns = p => [[p[0], p[1], p[2]], [p[2], p[0], p[1]], [p[1], p[2], p[0]]], swaps = p => turns(p).concat(turns([p[1], p[0], p[2]]));
      const uniq = list => { const seen = new Set(), out = []; list.forEach(p => { const key = p.map(v => Math.round(v * 1e6) + 0).join(); if (!seen.has(key)) { seen.add(key); out.push(p); } }); return out; };
      const all = (...ps) => uniq(ps.flatMap(p => swaps(p).flatMap(signs))), cyc = (...ps) => uniq(ps.flatMap(p => turns(p).flatMap(signs)));
      const S2 = Math.SQRT2;
      // All stand in the same directions: the cube along the axes, the icosahedron with corners at (0, ±φ, ±1) and so on
      const NAMES = {
        tetra: 'Tetrahedron', cube: 'Cube', octa: 'Octahedron', dodeca: 'Dodecahedron', icosa: 'Icosahedron',
        ttetra: 'Truncated tetrahedron', cubocta: 'Cuboctahedron', tcube: 'Truncated cube', tocta: 'Truncated octahedron', rcubocta: 'Rhombicuboctahedron', tcubocta: 'Truncated cuboctahedron', snubcube: 'Snub cube',
        icosidodeca: 'Icosidodecahedron', tdodeca: 'Truncated dodecahedron', ticosa: 'Truncated icosahedron', ricosidodeca: 'Rhombicosidodecahedron', ticosidodeca: 'Truncated icosidodecahedron', snubdodeca: 'Snub dodecahedron'
      };
      const FAMILY = { tetra: 'tetra', ttetra: 'tetra', dodeca: 'icosa', icosa: 'icosa', icosidodeca: 'icosa', tdodeca: 'icosa', ticosa: 'icosa', ricosidodeca: 'icosa', ticosidodeca: 'icosa', snubdodeca: 'icosa' };
      const PLATONIC = ['tetra', 'cube', 'octa', 'dodeca', 'icosa'];
      const flipXY = list => list.map(p => [p[1], p[0], p[2]]);
      const CORNERS = {
        tetra: () => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], cube: () => all([1, 1, 1]), octa: () => all([1, 0, 0]),
        dodeca: () => all([1, 1, 1]).concat(cyc([0, 1 / PHI, PHI])), icosa: () => cyc([0, PHI, 1]),
        ttetra: () => all([3, 1, 1]).filter(p => p[0] * p[1] * p[2] > 0), cubocta: () => all([1, 1, 0]), tcube: () => all([S2 - 1, 1, 1]), tocta: () => all([0, 1, 2]), rcubocta: () => all([1, 1, 1 + S2]), tcubocta: () => all([1, 1 + S2, 1 + 2 * S2]),
        icosidodeca: () => cyc([0, 0, PHI], [0.5, PHI / 2, PHI * PHI / 2]), tdodeca: () => cyc([0, 1 / PHI, 2 + PHI], [1 / PHI, PHI, 2 * PHI], [PHI, 2, PHI + 1]),
        ticosa: () => cyc([0, 1, 3 * PHI], [1, 2 + PHI, 2 * PHI], [PHI, 2, 2 * PHI + 1]), ricosidodeca: () => cyc([1, 1, PHI ** 3], [PHI * PHI, PHI, 2 * PHI], [2 + PHI, 0, PHI * PHI]),
        ticosidodeca: () => cyc([1 / PHI, 1 / PHI, 3 + PHI], [2 / PHI, PHI, 1 + 2 * PHI], [1 / PHI, PHI * PHI, 3 * PHI - 1], [2 * PHI - 1, 2, 2 + PHI], [PHI, 3, 2 * PHI]),
        snubcube: () => snub([0, 0, 1], 4, [1, 1, 1]), snubdodeca: () => snub([0, PHI, 1], 5, [1, 1, 1])
      };
      // The snub solids: one point turned by every rotation of the cube or the icosahedron, placed so that all its nearest edges are equal
      function snub(axisN, n, axis3) {
        const A = spin(axisN, TAU / n), B = spin(axis3, TAU / 3), group = [ID], key = M => M.map(r => r.slice(0, 3).map(v => Math.round(v * 1000) + 0).join()).join('/'), seen = new Set([key(ID)]);
        for (let i = 0; i < group.length && group.length < 200; i++) [A, B].forEach(G => { const M = times(G, group[i]); if (!seen.has(key(M))) { seen.add(key(M)); group.push(M); } });
        const AB = times(A, B), BA = times(A, times(B, B)), un = unit(axisN), u3 = unit(axis3), side = unit(cross(un, u3));
        // the turn by half a round among the products of the two
        const two = [AB, BA, times(B, A), times(times(B, B), A)].find(M => Math.abs(M[0][0] + M[1][1] + M[2][2] + 1) < 1e-6);
        const point = q => unit(add(add(un, mul(sub(u3, mul(un, dot(un, u3))), q[0])), mul(side, q[1])));
        const off = q => { const p = point(q), dn = len(sub(at(A, p), p)), d3 = len(sub(at(B, p), p)), d2 = len(sub(at(two, p), p)); return [dn - d3, d3 - d2]; };
        for (let sx = 0.1; sx < 1; sx += 0.1) for (let sy = -0.5; sy < 0.51; sy += 0.1) {
          let q = [sx, sy];
          for (let it = 0; it < 40; it++) {
            const f = off(q), e = 1e-7, fx = off([q[0] + e, q[1]]), fy = off([q[0], q[1] + e]), a = (fx[0] - f[0]) / e, b = (fy[0] - f[0]) / e, c = (fx[1] - f[1]) / e, d = (fy[1] - f[1]) / e, det = a * d - b * c;
            if (Math.abs(det) < 1e-12) break;
            q = [q[0] - (d * f[0] - b * f[1]) / det, q[1] - (a * f[1] - c * f[0]) / det];
            if (!(Math.hypot(...q) < 5)) break;
          }
          if (!(Math.hypot(...off(q)) < 1e-12)) continue;
          const pts = uniq(group.map(M => at(M, point(q)))), first = pts.map(p => len(sub(p, pts[0]))).filter(v => v > 1e-6).sort((x, y) => x - y);
          if (pts.length === group.length && Math.abs(first[4] - first[0]) < 1e-7) return pts;                    // five equal edges at every corner
        }
        return null;
      }

      /* ---------------- faces from corners ---------------- */
      const normal = pts => { const m = mean(pts); let n = [0, 0, 0]; for (let i = 0; i < pts.length; i++) n = add(n, cross(sub(pts[i], m), sub(pts[(i + 1) % pts.length], m))); return unit(n); };
      function round(V, idx, n) {                                        // corners in order, anticlockwise from outside
        const m = mean(idx.map(i => V[i])), e1 = unit(sub(V[idx[0]], m)), e2 = cross(n, e1);
        return idx.map(i => { const d = sub(V[i], m); return [Math.atan2(dot(d, e2), dot(d, e1)), i]; }).sort((a, b) => a[0] - b[0]).map(o => o[1]);
      }
      function hull(V) {
        const edge = V.slice(1).reduce((m, p) => Math.min(m, len(sub(p, V[0]))), Infinity), near = V.map((p, i) => V.map((q, j) => j).filter(j => j !== i && Math.abs(len(sub(p, V[j])) - edge) < 1e-5 * edge)), F = [], seen = new Set();
        V.forEach((p, i) => near[i].forEach(a => near[i].forEach(b => {
          if (a === b) return;
          const n = cross(sub(V[a], p), sub(V[b], p)); if (len(n) < 1e-9) return;
          const u = unit(n), d = dot(u, p); if (d <= 0 || V.some(q => dot(u, q) > d + 1e-6 * edge)) return;
          const idx = V.map((q, j) => j).filter(j => Math.abs(dot(u, V[j]) - d) < 1e-6 * edge), key = idx.join();
          if (idx.length > 2 && !seen.has(key)) { seen.add(key); F.push(round(V, idx, u)); }
        })));
        return { V: V.map(p => mul(p, 1 / edge)), F };
      }
      const made = {};
      function solid(id, mirror) {
        const key = id + (mirror ? '*' : '');
        if (!made[key]) {
          let list = CORNERS[id]();
          // the five-sided faces of all of this family look the same way as those of the dodecahedron, that is to the corners of the icosahedron
          if (FAMILY[id] === 'icosa' && !['dodeca', 'icosa', 'snubdodeca'].includes(id)) { const n = unit([0, PHI, 1]), far = Math.max(...list.map(p => dot(n, p))), on = list.filter(p => dot(n, p) > far - 1e-6).length; if (on % 5) list = flipXY(list); }
          const S = made[key] = hull(list);
          if (mirror) { S.V = S.V.map(p => [-p[0], p[1], p[2]]); S.F = S.F.map(f => f.slice().reverse()); }
          S.name = NAMES[id]; S.id = id;
        }
        return made[key];
      }

      /* ---------------- cutting the corners ---------------- */
      const DUAL = { tetra: 'tetra', cube: 'octa', octa: 'cube', dodeca: 'icosa', icosa: 'dodeca' };
      const STAGES = { tetra: ['tetra', 'ttetra', 'octa', 'ttetra', 'tetra'], cube: ['cube', 'tcube', 'cubocta', 'tocta', 'octa'], octa: ['octa', 'tocta', 'cubocta', 'tcube', 'cube'], dodeca: ['dodeca', 'tdodeca', 'icosidodeca', 'ticosa', 'icosa'], icosa: ['icosa', 'ticosa', 'icosidodeca', 'tdodeca', 'dodeca'] };
      function clip(poly, n, d) {                                        // keeps what lies on the inner side of the plane n · p = d
        const V = poly.V.slice(), side = V.map(p => { const s = dot(n, p) - d; return Math.abs(s) < EPS ? 0 : s; });
        if (!side.some(s => s > 0)) return poly;
        const extra = new Map(), cap = new Set(), F = [];
        const between = (i, j) => { const key = i < j ? i + '_' + j : j + '_' + i; if (!extra.has(key)) { extra.set(key, V.length); V.push(mix(V[i], V[j], side[i] / (side[i] - side[j]))); } return extra.get(key); };
        poly.F.forEach(f => {
          const out = [];
          f.forEach((i, k) => { const j = f[(k + 1) % f.length]; if (side[i] <= 0) { out.push(i); if (side[i] === 0) cap.add(i); } if (side[i] * side[j] < 0) { const m = between(i, j); out.push(m); cap.add(m); } });
          if (out.length > 2 && out.some(i => i < side.length && side[i] < 0)) F.push(out);
        });
        if (cap.size > 2) F.push(round(V, [...cap], n));
        const used = [...new Set(F.flat())], where = new Map(used.map((i, k) => [i, k]));
        return { V: used.map(i => V[i]), F: F.map(f => f.map(i => where.get(i))) };
      }
      // how far the plane across a corner lies from the middle: the cut goes through the edges at the part t of their length
      const depth = (S, t) => { const v = S.V[S.F[0][0]], w = S.V[S.F[0][1]]; return dot(unit(v), mix(v, w, t)); };
      const inner = S => dot(normal(S.F[0].map(i => S.V[i])), S.V[S.F[0][0]]);
      const share = S => { const k = S.F[0].length; return 1 / (2 + 2 * Math.sin((0.5 - 1 / k) * Math.PI)); };             // leaves a regular face with twice the corners
      function depths(id) {
        const S = solid(id), D = solid(DUAL[id]), r = inner(S), rho = len(S.V[0]), back = t => r * inner(D) / depth(D, t);
        return [rho, depth(S, share(S)), depth(S, 0.5), back(share(D)), r * inner(D) / len(D.V[0])];
      }
      function cut(id, percent) {
        const S = solid(id), q = Math.max(0, Math.min(100, percent)) / 25, i = Math.min(3, Math.floor(q)), D = depths(id), ids = STAGES[id];
        if (q < 1e-9) return Object.assign({ exact: true }, S);
        const d = D[i] + (D[i + 1] - D[i]) * (q - i); let poly = { V: S.V, F: S.F };
        if (q > 4 - 1e-9) { const T = solid(DUAL[id]), r = inner(S) / len(T.V[0]), flip = id === 'tetra' ? -1 : 1; poly = { V: T.V.map(p => mul(p, r * flip)), F: T.F.map(f => (flip < 0 ? f.slice().reverse() : f)) }; }
        else S.V.forEach(v => { poly = clip(poly, unit(v), d); });
        const exact = Math.abs(q - Math.round(q)) < 1e-9, k = Math.round(q);
        return { V: poly.V, F: poly.F, exact, id: exact ? ids[k] : '', name: exact ? NAMES[ids[k]] : '', from: ids[i], to: ids[i + 1] };
      }

      /* ---------------- one solid in another ---------------- */
      // The largest inner solid, in the common directions, that stays inside: where its corners touch says how it fits
      function nest(outer, id) {
        const S = solid(id); let V = S.V, F = S.F;
        const planes = outer.F.map(f => { const n = normal(f.map(i => outer.V[i])); return { n, d: dot(n, outer.V[f[0]]) }; });
        const size = list => Math.min(...planes.map(p => p.d / Math.max(1e-12, ...list.map(v => dot(p.n, v)))));
        if (id === 'tetra') { const W = V.map(p => mul(p, -1)); if (outer.F.length === 4 ? size(W) < size(V) : size(W) > size(V) + 1e-9) { V = W; F = F.map(f => f.slice().reverse()); } }
        const k = size(V), W = V.map(p => mul(p, k)); let corner = 0, edge = 0, face = 0;
        W.forEach(p => { const on = planes.filter(q => Math.abs(dot(q.n, p) - q.d) < 1e-6).length; if (on > 2) corner++; else if (on === 2) edge++; else if (on === 1) face++; });
        return { V: W, F, id, name: NAMES[id], touch: { corner, edge, face, of: W.length } };
      }

      /* ---------------- opening it: which face hangs on which ---------------- */
      function links(poly) {                                             // for every face and side: the face on the other side and its side number
        const seen = new Map(), out = poly.F.map(f => f.map(() => null));
        poly.F.forEach((f, i) => f.forEach((a, k) => { const b = f[(k + 1) % f.length], other = seen.get(b + '_' + a); if (other) { out[i][k] = { face: other[0], side: other[1] }; out[other[0]][other[1]] = { face: i, side: k }; } else seen.set(a + '_' + b, [i, k]); }));
        return out;
      }
      function spread(poly, L, N, roots, how) {
        const n = poly.F.length, up = Array(n).fill(null), done = new Set(), order = [];
        if (how === 'strip') {
          done.add(roots[0]); order.push(roots[0]);
          const stack = [roots[0]];
          while (stack.length && order.length < n) {
            const cur = stack[stack.length - 1], free = L[cur].map((o, k) => ({ k, face: o.face, left: L[o.face].filter(q => !done.has(q.face)).length })).filter(o => !done.has(o.face));
            if (!free.length) { stack.pop(); continue; }
            free.sort((a, b) => a.left - b.left || a.k - b.k);
            up[free[0].face] = { face: cur, side: free[0].k }; done.add(free[0].face); order.push(free[0].face); stack.push(free[0].face);
          }
          return { up, order };
        }
        const groups = roots.map(r => [r]); roots.forEach(r => { done.add(r); order.push(r); });
        const home = f => (roots.length < 2 || dot(N[f], N[roots[0]]) > -1e-6 ? 0 : 1);
        while (groups.some(g => g.length)) groups.forEach((g, gi) => {
          const next = [];
          // in turns: every face takes one neighbour, straight on first, before any takes a second
          for (let more = true; more;) {
            more = false;
            g.forEach(f => {
              const m = L[f].length, start = up[f] ? L[up[f].face][up[f].side].side + Math.floor(m / 2) : 0;
              for (let s = 0; s < m; s++) {
                const k = (start + (s % 2 ? (s + 1) / 2 : m - s / 2)) % m, o = L[f][k];
                if (done.has(o.face) || (roots.length > 1 && home(o.face) !== gi)) continue;
                done.add(o.face); up[o.face] = { face: f, side: k }; order.push(o.face); next.push(o.face); more = true;
                break;
              }
            });
          }
          groups[gi] = next;
        });
        if (roots.length < 2) return { up, order };
        let best = null;                                                 // the second half hangs on the first by one edge
        order.forEach(f => { if (home(f) !== 0) return; L[f].forEach((o, k) => { if (home(o.face) !== 1) return; const s = dot(N[f], N[roots[0]]); if (!best || s < best.s - 1e-6) best = { f, k, o, s }; }); });
        if (!best) return { up, order };
        let f = best.o.face, link = { face: best.f, side: best.k };
        while (f != null) { const was = up[f]; up[f] = link; if (!was) break; link = { face: f, side: L[was.face][was.side].side }; f = was.face; }
        const seq = [roots[0]]; for (let i = 0; i < seq.length; i++) for (let j = 0; j < n; j++) if (up[j] && up[j].face === seq[i]) seq.push(j);
        return { up, order: seq };
      }
      // the turns round each fold, from the closed solid
      function place(poly, tree, open) {
        const N = tree.N, M = poly.F.map(() => ID);
        tree.order.forEach(f => {
          const u = tree.up[f]; if (!u) return;
          const a = poly.V[poly.F[u.face][u.side]], ang = Math.acos(Math.max(-1, Math.min(1, dot(N[f], N[u.face]))));
          M[f] = ang < 1e-9 ? M[u.face] : times(M[u.face], about(a, cross(N[f], N[u.face]), ang * open));
        });
        return M;
      }
      // two flat shapes without dents: do they overlap by more than a hair?
      function overlap(A, B, slack) {
        for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < P.length; i++) {
          const a = P[i], b = P[(i + 1) % P.length], nx = b[1] - a[1], ny = a[0] - b[0], L = Math.hypot(nx, ny); if (L < 1e-9) continue;
          let near = Infinity; for (const q of Q) near = Math.min(near, ((q[0] - a[0]) * nx + (q[1] - a[1]) * ny) / L);
          if (near > -slack) return false;
        }
        return true;
      }
      const boxOf = f => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; f.forEach(p => { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }); return [x0, y0, x1, y1]; };
      const flat = (poly, tree) => { const M = place(poly, tree, 1); return poly.F.map((f, i) => { const A = times(tree.level, M[i]); return f.map(v => at(A, poly.V[v]).slice(0, 2)); }); };
      const clash = faces => { let n = 0; const box = faces.map(boxOf); for (let i = 0; i < faces.length; i++) for (let j = i + 1; j < faces.length; j++) if (box[i][2] > box[j][0] && box[j][2] > box[i][0] && box[i][3] > box[j][1] && box[j][3] > box[i][1] && overlap(faces[i], faces[j], 1e-5)) n++; return n; };
      function tree(poly, how, base) {
        const L = links(poly), N = poly.F.map(f => normal(f.map(i => poly.V[i]))), sizes = [...new Set(poly.F.map(f => f.length))].sort((a, b) => a - b), want = base === 'small' ? sizes[0] : sizes[sizes.length - 1];
        const area = f => { const pts = f.map(i => poly.V[i]); let s = [0, 0, 0]; for (let i = 0; i < pts.length; i++) s = add(s, cross(pts[i], pts[(i + 1) % pts.length])); return len(s) / 2; }, big = poly.F.map(area);
        const first = poly.F.map((f, i) => i).filter(i => poly.F[i].length === want).sort((a, b) => (Math.abs(big[b] - big[a]) > 1e-6 ? (base === 'small' ? big[a] - big[b] : big[b] - big[a]) : a - b)), rest = poly.F.map((f, i) => i).filter(i => !first.includes(i));
        for (const way of [...new Set([how, 'round', 'halves', 'strip'])]) for (const root of first.concat(rest)) {
          const far = N.findIndex(n => dot(n, N[root]) < -1 + 1e-6);
          if (way === 'halves' && far < 0) continue;
          const T = Object.assign(spread(poly, L, N, way === 'halves' ? [root, far] : [root], way), { N, L, root, way });
          // the first face lies flat towards the viewer, one of its edges along the bottom
          const f = poly.F[root], e1 = unit(sub(poly.V[f[1]], poly.V[f[0]])), e3 = N[root], e2 = cross(e3, e1), o = mean(f.map(i => poly.V[i]));
          T.turn = [[...e1, 0], [...e2, 0], [...e3, 0]]; T.level = [[...e1, -dot(e1, o)], [...e2, -dot(e2, o)], [...e3, -dot(e3, o)]];
          if (!clash(flat(poly, T))) return T;
        }
        return null;
      }

      /* ---------------- the flat net ---------------- */
      // tabs: { size: height in the unit of the solid } or null. sheet: optional, the number of the sheet each face is on (folds between two sheets are cut)
      function net(poly, T, tabs, sheet) {
        const faces = flat(poly, T), L = T.L, on = i => (sheet ? sheet[i] : 0), sides = [], folds = [], flaps = new Map(); let left = 0;
        const isFold = (i, k) => { const o = L[i][k], a = T.up[o.face], b = T.up[i]; return on(i) === on(o.face) && ((!!a && a.face === i && a.side === k) || (!!b && b.face === o.face && b.side === o.side)); };
        faces.forEach((f, i) => f.forEach((p, k) => { const o = L[i][k]; if (i > o.face) return; if (isFold(i, k)) folds.push({ on: on(i), a: p, b: f[(k + 1) % f.length] }); else sides.push([i, k, o.face, o.side]); }));
        if (tabs) {
          const placed = [], boxes = faces.map(boxOf), hits = (pts, home) => { const q = boxOf(pts), meets = w => w[2] > q[0] && q[2] > w[0] && w[3] > q[1] && q[3] > w[1]; return faces.some((g, gi) => on(gi) === home && meets(boxes[gi]) && overlap(pts, g, 1e-4)) || placed.some(o => o.home === home && meets(o.box) && overlap(pts, o.pts, 1e-4)); };
          sides.forEach(([i, k, j, m]) => {
            let got = null;
            for (const [deep, slope] of [[1, 1], [1, 0.6], [0.8, 1.5], [0.7, 0.8], [0.6, 2], [0.5, 1.4], [0.5, 0.5], [0.4, 3], [0.35, 1], [0.3, 4], [0.25, 0.4]]) {
              for (const [f, side] of [[i, k], [j, m]]) {
                const a = faces[f][side], b = faces[f][(side + 1) % faces[f].length], e = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / e, uy = (b[1] - a[1]) / e, high = Math.min(tabs.size * deep, 0.5 * e), slant = Math.min(high * slope, 0.42 * e);
                const pts = [a, [a[0] + ux * slant + uy * high, a[1] + uy * slant - ux * high], [b[0] - ux * slant + uy * high, b[1] - uy * slant - ux * high], b], home = on(f);
                if (hits(pts, home)) continue;
                got = { f, side, pts, home, box: boxOf(pts) }; break;
              }
              if (got) break;
            }
            if (got) { placed.push(got); flaps.set(got.f + '_' + got.side, got); folds.push({ on: got.home, a: got.pts[0], b: got.pts[3], tab: true }); } else left++;
          });
        }
        // the outline of the part that hangs on the face root, as one closed line: along the edges, over every fold into the next face, round every tab
        const outline = root => {
          const out = [], walk = (i, from) => {
            const f = faces[i], n = f.length;
            for (let s = from < 0 ? 0 : 1; s < n; s++) {
              const k = from < 0 ? s : (from + s) % n, flap = flaps.get(i + '_' + k);
              if (isFold(i, k)) { walk(L[i][k].face, L[i][k].side); continue; }
              out.push(f[k]); if (flap) out.push(flap.pts[1], flap.pts[2]);
              out.push(f[(k + 1) % n]);
            }
          };
          walk(root, -1);
          return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
        };
        return { faces, folds, outline, flaps: [...flaps.values()], pairs: sides.map(([i, k, j, m]) => ({ a: [i, k], b: [j, m], tab: flaps.has(i + '_' + k) ? 0 : flaps.has(j + '_' + m) ? 1 : -1 })), left };
      }

      /* ---------------- the pattern on a face, in the plane of the face (corners anticlockwise, y up) ---------------- */
      function motif(pts, P) {
        const n = pts.length, m = [0, 1].map(i => pts.reduce((s, p) => s + p[i], 0) / n), mid = pts.map((p, i) => mix(p, pts[(i + 1) % n], 0.5)), kind = P.pat, lines = [], fills = [], size = P.core / 100, fine = P.fine || 12;     // fine: pieces of an arc
        if (kind === 'none') return { lines, fills };
        // from the middle of two neighbouring sides, both lines at the same angle to their side: where they meet
        const meet = i => {
          const j = (i + 1) % n, a = mid[i], b = mid[j], c = pts[j], u = [c[0] - a[0], c[1] - a[1]], w = [c[0] - b[0], c[1] - b[1]], reach = Math.hypot(m[0] - a[0], m[1] - a[1]) + Math.hypot(m[0] - b[0], m[1] - b[1]);
          for (let deg = P.angle; deg > 3; deg -= 3) {
            const s = Math.sin(deg * DEG), k = Math.cos(deg * DEG), d1 = [u[0] * k - u[1] * s, u[0] * s + u[1] * k], d2 = [w[0] * k + w[1] * s, -w[0] * s + w[1] * k], det = d2[0] * d1[1] - d1[0] * d2[1];
            if (Math.abs(det) < 1e-9) continue;
            const r = [b[0] - a[0], b[1] - a[1]], t = (d2[0] * r[1] - r[0] * d2[1]) / det, v = (d1[0] * r[1] - d1[1] * r[0]) / det;
            if (t > 0 && v > 0 && t * Math.hypot(...u) + v * Math.hypot(...w) < reach * 1.02) return [a[0] + d1[0] * t, a[1] + d1[1] * t];
          }
          return mix(c, m, 0.2);
        };
        if (kind === 'star') { const star = pts.flatMap((p, i) => [p, mix(m, mid[i], size)]); lines.push({ pts: star, closed: true }); fills.push({ pts: star, c: 0 }); return { lines, fills }; }
        if (kind === 'arcs') {                                           // an arc round each corner, from the middle of one side to the middle of the next
          pts.forEach((p, i) => {
            const a = mid[(i + n - 1) % n], b = mid[i], ea = [a[0] - p[0], a[1] - p[1]], eb = [b[0] - p[0], b[1] - p[1]], w = Math.acos(Math.max(-1, Math.min(1, (ea[0] * eb[0] + ea[1] * eb[1]) / (Math.hypot(...ea) * Math.hypot(...eb))))), arc = [];
            for (let s = 0; s <= fine; s++) { const x = Math.sin((1 - s / fine) * w) / Math.sin(w), y = Math.sin(s / fine * w) / Math.sin(w); arc.push(s === 0 ? a : s === fine ? b : [p[0] + ea[0] * x + eb[0] * y, p[1] + ea[1] * x + eb[1] * y]); }
            lines.push({ pts: arc }); fills.push({ pts: arc.concat([p]), c: 0 });
          });
          return { lines, fills };
        }
        const dents = mid.map((p, i) => meet(i)), star = mid.flatMap((p, i) => [p, dents[i]]);
        if (kind === 'lines') { lines.push({ pts: star, closed: true }); fills.push({ pts: star, c: 0 }); return { lines, fills }; }
        // rosette: a star in the middle whose points reach out between the petals; each petal ends in the middle of a side
        const tips = dents.map(p => mix(m, p, 0.3 + 0.6 * size)), low = mid.map((p, i) => mix(m, mix(tips[(i + n - 1) % n], tips[i], 0.5), n < 5 ? 0.45 : 0.62));
        mid.forEach((p, i) => { const h = (i + n - 1) % n, petal = [p, dents[i], tips[i], low[i], tips[h], dents[h]]; lines.push({ pts: petal, closed: true }); fills.push({ pts: petal, c: 0 }); });
        fills.push({ pts: tips.flatMap((p, i) => [p, low[(i + 1) % n]]), c: 1 });
        return { lines, fills };
      }
      // for every face its pattern in space
      function motifs(poly, P) {
        return poly.F.map(f => {
          const pts = f.map(i => poly.V[i]), o = mean(pts), n = normal(pts), e1 = unit(sub(pts[0], o)), e2 = cross(n, e1), back = q => add(o, add(mul(e1, q[0]), mul(e2, q[1])));
          const M = motif(pts.map(p => { const d = sub(p, o); return [dot(d, e1), dot(d, e2)]; }), P);
          return { lines: M.lines.map(l => ({ closed: l.closed, pts: l.pts.map(back) })), fills: M.fills.map(l => ({ c: l.c, pts: l.pts.map(back) })) };
        });
      }

      /* ---------------- what hides what ---------------- */
      const asFace = (pts, extra) => { const n = normal(pts); return Object.assign({ pts, n, d: dot(n, pts[0]), box: boxOf(pts), more: [] }, extra); };
      // the parts of a line that lie behind one of the faces, and those that do not
      function seen(a, b, faces) {
        const cuts = [0, 1], dx = b[0] - a[0], dy = b[1] - a[1], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
        const near = faces.filter(f => f.box[0] < x1 + EPS && f.box[2] > x0 - EPS && f.box[1] < y1 + EPS && f.box[3] > y0 - EPS);
        near.forEach(f => {
          const da = dot(f.n, a) - f.d, db = dot(f.n, b) - f.d; if (da * db < 0) cuts.push(da / (da - db));
          f.pts.forEach((p, i) => { const q = f.pts[(i + 1) % f.pts.length], ex = q[0] - p[0], ey = q[1] - p[1], det = dx * ey - dy * ex; if (Math.abs(det) < 1e-12) return; const t = ((p[0] - a[0]) * ey - (p[1] - a[1]) * ex) / det, u = ((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / det; if (t > 1e-6 && t < 1 - 1e-6 && u > -1e-6 && u < 1 + 1e-6) cuts.push(t); });
        });
        cuts.sort((p, q) => p - q);
        const out = [];
        for (let i = 0; i + 1 < cuts.length; i++) {
          if (cuts[i + 1] - cuts[i] < 1e-6) continue;
          const q = mix(a, b, (cuts[i] + cuts[i + 1]) / 2);
          const hidden = near.some(f => {
            if (Math.abs(f.n[2]) < 1e-6) return false;
            const z = (f.d - f.n[0] * q[0] - f.n[1] * q[1]) / f.n[2]; if (z < q[2] + 1e-5) return false;
            const turn = f.n[2] > 0 ? 1 : -1;
            return f.pts.every((p, k) => { const r = f.pts[(k + 1) % f.pts.length]; return turn * ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) > 1e-7; });
          });
          const last = out[out.length - 1];
          if (last && last.hidden === hidden) last.t1 = cuts[i + 1]; else out.push({ t0: cuts[i], t1: cuts[i + 1], hidden });
        }
        return out.map(o => ({ a: o.t0 ? mix(a, b, o.t0) : a, b: o.t1 < 1 ? mix(a, b, o.t1) : b, hidden: o.hidden }));
      }
      const halve = (pts, n, d, keep) => {                                // the part of a flat shape on one side of a plane
        const out = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], a = keep * (dot(n, p) - d), b = keep * (dot(n, q) - d); if (a >= -1e-9) out.push(p); if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) out.push(mix(p, q, a / (a - b))); });
        return out;
      };
      // faces from the back to the front; one that stands partly before and partly behind another is cut in two
      function order(list) {
        if (list.length < 2) return list;
        const pick = list.length > 6 ? Math.floor(list.length / 2) : 0, f = list[pick], front = [], back = [], same = [f];
        list.forEach((g, i) => {
          if (i === pick) return;
          const s = g.pts.map(p => dot(f.n, p) - f.d), hi = Math.max(...s), lo = Math.min(...s), half = keep => Object.assign({}, g, { pts: halve(g.pts, f.n, f.d, keep), more: g.more.map(m => ({ c: m.c, pts: halve(m.pts, f.n, f.d, keep) })) });
          if (hi < 1e-6 && lo > -1e-6) same.push(g); else if (lo > -1e-6) front.push(g); else if (hi < 1e-6) back.push(g); else { front.push(half(1)); back.push(half(-1)); }
        });
        return f.n[2] > 0 ? order(back).concat(same, order(front)) : order(front).concat(same, order(back));
      }
      // the smallest circle round points, close enough
      function around(pts) {
        const b = boxOf(pts), c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
        for (let i = 1; i < 200; i++) { let far = pts[0], d = -1; pts.forEach(p => { const q = Math.hypot(p[0] - c[0], p[1] - c[1]); if (q > d) { d = q; far = p; } }); c[0] += (far[0] - c[0]) / (i + 3); c[1] += (far[1] - c[1]) / (i + 3); }
        return { c, r: Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))) };
      }
      return { PHI, NAMES, PLATONIC, FAMILY, STAGES, DUAL, solid, cut, nest, tree, place, flat, clash, overlap, net, links, motif, motifs, seen, order, asFace, around, boxOf, spin, times, at, part, mix, dot, len, sub, mul, add, cross, unit, normal, mean };
    })();
