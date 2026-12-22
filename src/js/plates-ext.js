    /**
     * ============================================================================
     * V4 PLATES: classical constructions (defPlate) and new Islamic plates
     * (custom tile sets fed through ISLAMIC.build and Hankin's method).
     * Units are mm from the centre, y down. Steps are written from the numbers
     * of the current build.
     * ============================================================================
     */
    {
      const P2 = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
      const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]], sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]], mul2 = (a, k) => [a[0] * k, a[1] * k];
      const len2 = a => Math.hypot(a[0], a[1]), ang2 = a => Math.atan2(a[1], a[0]), unit2 = a => mul2(a, 1 / (len2(a) || 1));
      const modT = a => ((a % TAU) + TAU) % TAU;
      const mm = v => formatMMCM(v);
      const f1 = v => (Math.round(v * 10) / 10).toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
      const gcd = (a, b) => (b ? gcd(b, a % b) : a);
      const ordinal = k => I18N.ordinal(k, k => ({ 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh' })[k] || `${k}th`);
      const sampleArc = (c, r, a0, a1, n) => { n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) * 14)); const out = []; for (let i = 0; i <= n; i++) out.push(add2(c, P2(r, a0 + (a1 - a0) * i / n))); return out; };
      const circlePts = (c, r, n) => sampleArc(c, r, 0, TAU, n || 48).slice(0, -1);
      const joinPts = (a, b) => (len2(sub2(a[a.length - 1], b[0])) <= len2(sub2(a[a.length - 1], b[b.length - 1])) ? a.concat(b) : a.concat(b.slice().reverse()));
      const area2 = pts => { let s = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s / 2; };
      const meet = (p, q, r, s) => { const d1 = sub2(q, p), d2 = sub2(s, r), den = d1[0] * d2[1] - d1[1] * d2[0]; if (Math.abs(den) < 1e-12) return null; const t = ((r[0] - p[0]) * d2[1] - (r[1] - p[1]) * d2[0]) / den; return add2(p, mul2(d1, t)); };

      // A small builder for plate geometry
      function kit() {
        const g = { guides: [], primary: [], polygons: [], dualLines: [], vertices: [] };
        const put = (o, prim) => { if (o) { if (o.faint) prim.faint = true; if (o.hide != null) prim.hideAfter = o.hide; } (o && o.guide ? g.guides : g.primary).push(prim); };
        const K = {
          g,
          line(st, a, b, o) { put(o, { step: st, type: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); return K; },
          circle(st, c, r, o) { put(o, { step: st, type: 'circle', cx: c[0], cy: c[1], r }); return K; },
          arc(st, c, r, a0, a1, o) { while (a1 < a0) a1 += TAU; put(o, { step: st, type: 'arc', cx: c[0], cy: c[1], r, start: a0, end: a1 }); return K; },
          // the arc of circle (c, r) from p to q that passes through t (or the shorter one); returns its [start, end] angles
          arcVia(st, c, r, p, q, t, o) {
            const a = ang2(sub2(p, c)), b = ang2(sub2(q, c)), d = modT(b - a);
            const ok = t ? modT(ang2(sub2(t, c)) - a) <= d : d <= Math.PI;
            const span = ok ? [a, a + d] : [b, b + modT(a - b)];
            K.arc(st, c, r, span[0], span[1], o);
            return span;
          },
          path(st, pts, closed, o) { for (let i = 0; i + 1 < pts.length; i++) K.line(st, pts[i], pts[i + 1], o); if (closed && pts.length > 2) K.line(st, pts[pts.length - 1], pts[0], o); return K; },
          point(st, p, o) { const prim = { step: st, type: 'point', x: p[0], y: p[1] }; if (o && o.hide != null) prim.hideAfter = o.hide; g.guides.push(prim); return K; },
          fill(pts, role) { if (pts.length > 2) g.polygons.push({ role: role || 'primary', points: pts.map(p => ({ x: p[0], y: p[1] })) }); return K; },
          v(...ps) { ps.forEach(p => g.vertices.push({ x: p[0], y: p[1] })); return K; },
          dual(a, b) { g.dualLines.push({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); return K; }
        };
        return K;
      }

      const PLACEHOLDER = [1, 2, 3, 4, 5].map(i => ({ title: `${i}.`, desc: '', compass: null }));
      // def: {id, cat, name, sub, fold, morph, minFold, ratio, angle, variations, build(K, R, v, fold) → {steps: [[title, desc, [cx, cy, r] | null]], ratio?, angle?, sub?, fold?}}
      function defPlate(def) {
        PATTERNS.push({
          id: def.id, plate: toRoman(PATTERNS.length + 1), category: def.cat || 'classical',
          name: def.name, subtitle: def.sub, defaultFold: def.fold, supportsFoldMorph: !!def.morph, minFold: def.minFold,
          ratioText: def.ratio, angleText: def.angle, variations: def.variations,
          _steps: null,
          get steps() { if (!this._steps) { try { this.build(typeof state !== 'undefined' && state.baseRadiusMM ? state.baseRadiusMM : 45, 0, this.defaultFold); } catch (e) { return PLACEHOLDER; } } return this._steps || PLACEHOLDER; },
          build(R, varIdx, fold) {
            const K = kit(), v = Math.max(0, Math.min(def.variations.length - 1, varIdx || 0));
            const S = def.build(K, R, v, fold || def.fold) || {};
            this._steps = (S.steps || []).map(([t, d, c], i) => ({ title: `${i + 1}. ${t}`, desc: d, compass: c ? { cx: c[0] / R, cy: c[1] / R, r: c[2] / R } : null }));
            while (this._steps.length < 5) this._steps.push(PLACEHOLDER[this._steps.length]);
            if (S.ratio) this.ratioText = S.ratio;
            if (S.angle) this.angleText = S.angle;
            if (S.sub) this.subtitle = S.sub;
            if (S.fold) this.defaultFold = S.fold;
            if (!K.g.vertices.length) K.v([0, 0]);
            return K.g;
          }
        });
      }

      /* ---------- Convex polyhedra: faces from the vertex set, then a projected drawing ---------- */
      const PHI_ = (1 + Math.sqrt(5)) / 2;
      const signs = v => { let out = [[]]; v.forEach(x => { const nx = []; out.forEach(o => { nx.push(o.concat([x])); if (x !== 0) nx.push(o.concat([-x])); }); out = nx; }); return out; };
      const perms = v => { const [a, b, c] = v; return [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]; };
      const evenPerms = v => { const [a, b, c] = v; return [[a, b, c], [b, c, a], [c, a, b]]; };
      const uniq3 = pts => { const seen = new Set(), out = []; pts.forEach(p => { const k = p.map(x => x.toFixed(5)).join(','); if (!seen.has(k)) { seen.add(k); out.push(p); } }); return out; };
      const SOLIDS = {
        tetrahedron: () => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
        cube: () => signs([1, 1, 1]),
        octahedron: () => uniq3(perms([1, 0, 0]).flatMap(signs)),
        icosahedron: () => uniq3(evenPerms([0, 1, PHI_]).flatMap(signs)),
        dodecahedron: () => uniq3(signs([1, 1, 1]).concat(evenPerms([0, 1 / PHI_, PHI_]).flatMap(signs))),
        cuboctahedron: () => uniq3(perms([1, 1, 0]).flatMap(signs)),
        'truncated octahedron': () => uniq3(perms([0, 1, 2]).flatMap(signs)),
        icosidodecahedron: () => uniq3(perms([0, 0, PHI_]).flatMap(signs).concat(evenPerms([0.5, PHI_ / 2, PHI_ * PHI_ / 2]).flatMap(signs)))
      };
      const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const norm3 = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
      const HULL_CACHE = {};
      function hull(name) {
        if (HULL_CACHE[name]) return HULL_CACHE[name];
        const V = SOLIDS[name](), n = V.length, faces = [];
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
          let nrm = cross3(sub3(V[j], V[i]), sub3(V[k], V[i]));
          if (Math.hypot(nrm[0], nrm[1], nrm[2]) < 1e-9) continue;
          nrm = norm3(nrm); let d = dot3(nrm, V[i]); if (d < 0) { nrm = nrm.map(x => -x); d = -d; }
          if (V.some(p => dot3(nrm, p) > d + 1e-7)) continue;
          if (faces.some(f => dot3(f.n, nrm) > 1 - 1e-7)) continue;
          const idx = []; V.forEach((p, m) => { if (Math.abs(dot3(nrm, p) - d) < 1e-7) idx.push(m); });
          const c = [0, 1, 2].map(a => idx.reduce((s, m) => s + V[m][a], 0) / idx.length);
          const u = norm3(sub3(V[idx[0]], c)), w = cross3(nrm, u);
          idx.sort((a, b) => Math.atan2(dot3(sub3(V[a], c), w), dot3(sub3(V[a], c), u)) - Math.atan2(dot3(sub3(V[b], c), w), dot3(sub3(V[b], c), u)));
          faces.push({ n: nrm, d, idx });
        }
        const edges = new Map();
        faces.forEach((f, fi) => f.idx.forEach((a, m) => { const b = f.idx[(m + 1) % f.idx.length], key = a < b ? a + ',' + b : b + ',' + a; if (!edges.has(key)) edges.set(key, { a: Math.min(a, b), b: Math.max(a, b), f: [] }); edges.get(key).f.push(fi); }));
        const circ = Math.max(...V.map(p => Math.hypot(p[0], p[1], p[2]))), inr = Math.min(...faces.map(f => f.d));
        const e0 = [...edges.values()][0], edge = Math.hypot(...sub3(V[e0.a], V[e0.b]));
        return (HULL_CACHE[name] = { V, faces, edges: [...edges.values()], circ, inr, edge });
      }
      // draw a solid with circumradius rc, turned by yaw and pitch; hidden edges dashed
      function drawSolid(K, name, rc, yaw, pitch, stHidden, stFront, fills) {
        const H = hull(name), k = rc / H.circ;
        const rot = p => { const x1 = p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw), z1 = -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw); const y2 = p[1] * Math.cos(pitch) - z1 * Math.sin(pitch), z2 = p[1] * Math.sin(pitch) + z1 * Math.cos(pitch); return [x1, y2, z2]; };
        const Q = H.V.map(p => { const r = rot(p); return [r[0] * k, r[1] * k, r[2]]; });
        const front = H.faces.map(f => rot(f.n)[2] > 1e-9);
        H.edges.forEach(e => { const vis = e.f.some(fi => front[fi]); K.line(vis ? stFront : stHidden, Q[e.a], Q[e.b], vis ? null : { guide: true }); });
        if (fills) H.faces.forEach((f, fi) => { if (front[fi]) K.fill(f.idx.map(m => Q[m]), f.idx.length === 3 ? 'accent' : f.idx.length === 4 ? 'secondary' : 'primary'); });
        Q.forEach(q => K.v(q));
        return { H, Q, k };
      }
      const faceWords = H => { const c = {}; H.faces.forEach(f => { c[f.idx.length] = (c[f.idx.length] || 0) + 1; }); const nm = { 3: 'triangles', 4: 'squares', 5: 'pentagons', 6: 'hexagons', 8: 'octagons', 10: 'decagons' }; return Object.keys(c).map(s => `${c[s]} ${nm[s] || s + '-gons'}`).join(' and '); };

      /* =============================== CLASSICAL =============================== */

      defPlate({
        id: 'star-polygons', name: 'Star Polygons {n/k}', sub: 'Join every k-th point of n on a circle', fold: 7, morph: true, minFold: 5,
        ratio: '{n/k}', angle: '360°/n', variations: ['{n/2}', '{n/3}', 'Every star of n at once'],
        build(K, R, v, n) {
          n = Math.max(5, Math.round(n));
          const P = i => P2(R, i * TAU / n - Math.PI / 2), kmax = Math.floor((n - 1) / 2);
          const ks = v === 2 ? Array.from({ length: kmax - 1 }, (_, i) => i + 2) : [Math.min(v + 2, kmax)];
          const k = ks[ks.length - 1];
          K.circle(0, [0, 0], R);
          for (let i = 0; i < n; i++) { K.line(0, [0, 0], P(i), { guide: true, faint: true, hide: 2 }); K.point(1, P(i)).v(P(i)); }
          K.path(2, Array.from({ length: n }, (_, i) => P(i)), true, { guide: true });
          ks.forEach(kk => { for (let i = 0; i < n; i++) K.line(3, P(i), P(i + kk)); });
          const rin = R * Math.cos(Math.PI * k / n) / Math.cos(Math.PI * (k - 1) / n), rc = R * Math.cos(Math.PI * k / n) / Math.cos(Math.PI / n);
          const star = [], core = [];
          for (let i = 0; i < n; i++) { star.push(P(i), P2(rin, (i + 0.5) * TAU / n - Math.PI / 2)); core.push(P2(rc, (i + (k + 1) / 2) * TAU / n - Math.PI / 2)); }
          K.fill(star, 'secondary').fill(core, 'primary');
          const d = gcd(n, k), chord = 2 * R * Math.sin(Math.PI / n), kch = 2 * R * Math.sin(Math.PI * k / n), tipA = 180 - 360 * k / n;
          const joinText = v === 2
            ? `Draw every star of ${n}: ${ks.map(x => `{${n}/${x}}`).join(', ')}. A star {n/k} exists for every k from 2 up to ${kmax}; larger k only repeats them backwards.`
            : `Join every ${ordinal(k)} point; each chord is ${mm(kch)} long. ${d > 1 ? `Because ${n} and ${k} share the factor ${d}, the star falls apart into ${d} separate {${n / d}/${k / d}} figures (a compound).` : `${n} and ${k} share no factor, so one unbroken line visits every point before it closes.`} Each tip is ${f1(tipA)}°.`;
          return {
            ratio: v === 2 ? `{${n}/2} … {${n}/${kmax}}` : `{${n}/${k}}`, angle: `${f2(360 / n)}° · tip ${f1(tipA)}°`,
            steps: [
              ['Circle & Divisions', `Draw a circle of radius ${mm(R)}. Divide it into ${n} equal arcs of ${f2(360 / n)}° (the faint radii).`, [0, 0, R]],
              ['Mark the Points', `Mark the ${n} points. Neighbours are ${mm(chord)} apart: set the compass to this chord and step it round the circle, checking the last step.`, [P(0)[0], P(0)[1], chord]],
              ['The Regular Polygon', `Join each point to its neighbour: the regular ${n}-gon {${n}/1}, kept as a guide.`, null],
              ['Join Every k-th Point', joinText, null],
              ['Colour', `The inner corners of {${n}/${k}} lie on a circle of radius ${mm(rin)}; the central ${n}-gon has circumradius ${mm(rc)}. Shade the points and the centre.`, null]
            ]
          };
        }
      });

      defPlate({
        id: 'polygon-constructions', name: 'Compass Constructions of Polygons', sub: 'The pentagon, Dürer’s heptagon and Gauss’s 17-gon', fold: 5,
        ratio: 'side = 2R sin(180°/n)', angle: '72°', variations: ['Pentagon (exact)', 'Heptagon (Dürer’s approximation)', 'Heptadecagon (exact, Richmond 1893)'],
        build(K, R, v) {
          const O = [0, 0];
          K.circle(0, O, R).line(0, [-R * 1.12, 0], [R * 1.12, 0], { guide: true }).line(0, [0, -R * 1.12], [0, R * 1.12], { guide: true }).v(O, [R, 0], [-R, 0], [0, -R], [0, R]);
          const tick = (st, c, r, toward) => { const a = ang2(sub2(toward, c)); K.arc(st, c, r, a - 0.16, a + 0.16, { guide: true }); };
          if (v === 0) {
            const A = [R, 0], T = [0, -R], M = [R / 2, 0], rM = R * Math.sqrt(5) / 2, N = [R / 2 - rM, 0], s = len2(sub2(T, N));
            const X1 = [R / 2, -R * SQRT3 / 2], X2 = [R / 2, R * SQRT3 / 2];
            K.arcVia(1, A, R, X1, X2, O, { guide: true }); K.line(1, X1, X2, { guide: true }).point(1, M).v(M, X1, X2);
            K.arcVia(2, M, rM, T, N, null, { guide: true }); K.line(2, T, N, { guide: true }).point(2, N).v(N);
            const V = i => P2(R, -Math.PI / 2 + i * TAU / 5);
            for (let i = 0; i < 5; i++) { tick(3, V(i), s, V(i + 1)); K.point(3, V(i)).v(V(i)); }
            const pent = [0, 1, 2, 3, 4].map(V); K.path(4, pent, true);
            for (let i = 0; i < 5; i++) K.line(4, V(i), V(i + 2));
            const rin = R * Math.cos(2 * Math.PI / 5) / Math.cos(Math.PI / 5), star = []; for (let i = 0; i < 5; i++) star.push(V(i), P2(rin, -Math.PI / 2 + (i + 0.5) * TAU / 5));
            K.fill(pent, 'secondary').fill(star, 'primary');
            return {
              fold: 5, ratio: `side = ${mm(s)} (φ in the pentagram)`, angle: '72° / 108°',
              steps: [
                ['Circle & Diameters', `Draw the circle (R = ${mm(R)}) and two diameters at right angles. The top end T is the first corner.`, [0, 0, R]],
                ['Halve a Radius', `Keep the compass at R and swing an arc from A, the right end of the diameter. The line through its two crossings with the circle halves OA at M, ${mm(R / 2)} from the centre.`, [A[0], A[1], R]],
                ['Swing from M', `Open the compass from M to T (${mm(rM)}) and swing down to the diameter at N. TN = ${mm(s)} is the side of the pentagon; ON = ${mm(rM - R / 2)} is the side of the decagon.`, [M[0], M[1], rM]],
                ['Step the Side Round', `Set the compass to TN and step it from T round the circle: five steps of 72° close exactly.`, [T[0], T[1], s]],
                ['Pentagon & Pentagram', `Join the five points for the pentagon and every second point for the pentagram. The pentagram’s lines cut one another in the golden ratio φ ≈ 1.618.`, null]
              ]
            };
          }
          if (v === 1) {
            const A = [R, 0], B = [R / 2, -R * SQRT3 / 2], C = [R / 2, R * SQRT3 / 2], M = [R / 2, 0], s = R * SQRT3 / 2, step = 2 * Math.asin(s / (2 * R));
            const trueS = 2 * R * Math.sin(Math.PI / 7);
            K.arcVia(1, A, R, B, C, O, { guide: true }); K.point(1, B).point(1, C).v(B, C);
            K.line(2, B, C, { guide: true }).line(2, B, M, { guide: true }); K.point(2, M).v(M);
            const V = i => P2(R, -Math.PI / 2 + i * step), hept = [];
            for (let i = 0; i < 7; i++) { hept.push(V(i)); if (i < 6) tick(3, V(i), s, V(i + 1)); K.point(3, V(i)).v(V(i)); }
            K.path(4, hept, true).fill(hept, 'primary');
            const gap = 360 - 6 * step / DEG, closing = 2 * R * Math.sin(gap * DEG / 2);
            return {
              fold: 7, ratio: `side ≈ ${mm(s)} (true ${mm(trueS)})`, angle: `${f2(step / DEG)}° per step`,
              steps: [
                ['Circle & Diameters', `Draw the circle (R = ${mm(R)}) and two diameters at right angles.`, [0, 0, R]],
                ['Arc from A', `Keep the compass at R and swing an arc from A, the right end of the diameter. It cuts the circle at B and C, two corners of the inscribed hexagon.`, [A[0], A[1], R]],
                ['Half the Chord BC', `BC is the side of the inscribed equilateral triangle (${mm(R * SQRT3)}). Dürer (1525) took half of it, BM = ${mm(s)}, as the side of the heptagon.`, null],
                ['Step It Seven Times', `Step BM round the circle from the top. The true side is ${mm(trueS)}, so BM is ${f2(Math.abs(100 * (s / trueS - 1)))}% short and each step turns ${f2(step / DEG)}° instead of ${f2(360 / 7)}°.`, [V(0)[0], V(0)[1], s]],
                ['Close the Heptagon', `Join the points. The last side bridges ${f2(gap)}° (chord ${mm(closing)}). No regular heptagon can be drawn exactly with compass and straightedge (Gauss–Wantzel), so a good approximation is the craftsman’s answer.`, null]
              ]
            };
          }
          const A = [R, 0], J = [0, -R / 4], th = Math.atan(4);
          const E = [R / 4 * Math.tan(th / 4), 0], F = [-(R / 4) * Math.tan(Math.PI / 4 - th / 4), 0];
          const cAF = [(R + F[0]) / 2, 0], rAF = (R - F[0]) / 2, Kp = [0, -Math.sqrt(R * -F[0])];
          const rE = len2(sub2(Kp, E)), N3 = [E[0] + rE, 0], N5 = [E[0] - rE, 0];
          const P3 = [N3[0], -Math.sqrt(R * R - N3[0] * N3[0])], P5 = [N5[0], -Math.sqrt(R * R - N5[0] * N5[0])];
          const V = i => P2(R, -i * TAU / 17);
          K.point(1, J).line(1, J, A, { guide: true }).line(1, J, [0, 0], { guide: true }).line(1, J, E, { guide: true }).point(1, E).v(J, E);
          K.line(2, J, F, { guide: true }).point(2, F).circle(2, cAF, rAF, { guide: true, hide: 3 }).point(2, Kp).v(F, Kp);
          K.circle(3, E, rE, { guide: true, hide: 3 }).line(3, N3, P3, { guide: true }).line(3, N5, P5, { guide: true }).point(3, P3).point(3, P5).v(N3, N5, P3, P5);
          const poly = Array.from({ length: 17 }, (_, i) => V(i));
          poly.forEach(p => K.point(4, p).v(p));
          K.path(4, poly, true).fill(poly, 'primary');
          return {
            fold: 17, ratio: `side = ${mm(2 * R * Math.sin(Math.PI / 17))}`, angle: `${f2(360 / 17)}°`,
            steps: [
              ['Circle & Axes', `Draw the circle (R = ${mm(R)}) with perpendicular radii OA to the right and OB upward. A is the first corner, P0.`, [0, 0, R]],
              ['Quarter OB, Quarter the Angle', `Mark J a quarter of the way up OB (OJ = ${mm(R / 4)}). Join JA. Find E on OA so that angle OJE is a quarter of angle OJA (${f2(th / DEG)}° ÷ 4 = ${f2(th / 4 / DEG)}°): bisect the angle twice.`, null],
              ['45° and a Semicircle', `Find F on the diameter, on the far side of O, so that angle EJF = 45°. Draw the circle on AF as diameter; it cuts OB at K, ${mm(-Kp[1])} above O.`, [cAF[0], cAF[1], rAF]],
              ['Circle about E', `Draw the circle with centre E through K (radius ${mm(rE)}). It cuts the diameter at N3 and N5; perpendiculars there meet the main circle at P3 and P5, the 3rd and 5th corners.`, [E[0], E[1], rE]],
              ['Step Round the 17-gon', `Bisect the arc P3P5 to get P4; the chord P3P4 = ${mm(2 * R * Math.sin(Math.PI / 17))} is the side. Step it round: 17 sides of ${f2(360 / 17)}°. Gauss showed in 1796 that this is possible because 17 is a Fermat prime (2⁴ + 1).`, null]
            ]
          };
        }
      });

      defPlate({
        id: 'gothic-arches', name: 'Gothic Arches & Tracery', sub: 'Pointed arches from the springers; foiled rose windows', fold: 2,
        ratio: 'radius = span', angle: '60° apex', variations: ['Equilateral arch with tracery', 'The arch family: round, drop, equilateral, lancet', 'Rose window with foils'],
        build(K, R, v) {
          const s = 0.45 * R, base = 1.3 * R;
          const archPts = (r, span, cx0, bottom) => {
            const xl = cx0 - span / 2, xr = cx0 + span / 2, cl = [xl + r, s], cr = [xr - r, s], apex = [cx0, s - Math.sqrt(r * r - (r - span / 2) ** 2)];
            const a0 = ang2(sub2([xl, s], cl)), a1 = a0 + modT(ang2(sub2(apex, cl)) - a0), b0 = ang2(sub2(apex, cr)), b1 = b0 + modT(ang2(sub2([xr, s], cr)) - b0);
            return [[xl, bottom]].concat(sampleArc(cl, r, a0, a1, 24), sampleArc(cr, r, b0, b1, 24), [[xr, bottom]]);
          };
          const arch = (st, r, span, cx0, o) => {
            const xl = cx0 - span / 2, xr = cx0 + span / 2, cl = [xl + r, s], cr = [xr - r, s], apex = [cx0, s - Math.sqrt(r * r - (r - span / 2) ** 2)];
            K.arcVia(st, cl, r, [xl, s], apex, null, o); K.arcVia(st, cr, r, apex, [xr, s], null, o); K.v(apex, [xl, s], [xr, s]);
            return { apex, cl, cr };
          };
          if (v < 2) {
            const w = 1.5 * R, t = 0.1 * R, xl = -w / 2, xr = w / 2;
            K.line(0, [-w, s], [w, s], { guide: true }).line(0, [-w, base], [w, base], { guide: true });
            K.line(0, [xl, s], [xl, base]).line(0, [xr, s], [xr, base]);
            if (v === 0) {
              K.line(0, [xl - t, s], [xl - t, base]).line(0, [xr + t, s], [xr + t, base]);
              K.point(1, [xl, s]).point(1, [xr, s]).circle(1, [xl, s], w, { guide: true, faint: true, hide: 2 }).circle(1, [xr, s], w, { guide: true, faint: true, hide: 2 });
              const a = arch(2, w, w, 0);
              arch(3, w + t, w + 2 * t, 0);
              arch(4, w / 2, w / 2, -w / 4); arch(4, w / 2, w / 2, w / 4); K.line(4, [0, s], [0, base]);
              const oc = [0, s - w * Math.sqrt(5) / 4]; K.circle(4, oc, w / 4).v(oc);
              K.fill(archPts(w, w, 0, base), 'accent').fill(archPts(w / 2, w / 2, -w / 4, base), 'secondary').fill(archPts(w / 2, w / 2, w / 4, base), 'secondary').fill(circlePts(oc, w / 4), 'primary');
              return {
                ratio: `span ${mm(w)} = radius`, angle: '60° apex',
                steps: [
                  ['Springing Line & Jambs', `Draw the springing line and two jambs ${mm(w)} apart (the span), with the wall ${mm(t)} thick outside them. The arch starts where each jamb meets the springing line (the springers).`, null],
                  ['Centres on the Springers', `For an equilateral arch, set the compass to the full span, ${mm(w)}, and put its point on each springer in turn.`, [xr, s, w]],
                  ['Swing the Two Arcs', `Each arc runs from the opposite springer up to the apex, ${mm(s - a.apex[1])} above the springing line. The two arcs and the span make an equilateral triangle.`, [xr, s, w]],
                  ['The Arch Ring', `Open the compass by the thickness of the ring (${mm(t)}) and swing the outer arcs from the same centres.`, [xr, s, w + t]],
                  ['Tracery', `Split the opening with a mullion into two arches of half the span (radius ${mm(w / 2)}). The circle in the head has radius span ÷ 4 = ${mm(w / 4)}, with its centre span × √5 ÷ 4 = ${mm(w * Math.sqrt(5) / 4)} above the springing line: it touches both small arches and the great arch.`, [oc[0], oc[1], w / 4]]
                ]
              };
            }
            const fam = [['Round', w / 2], ['Drop', 0.7 * w], ['Equilateral', w], ['Lancet', 1.4 * w]];
            const rise = r => Math.sqrt(r * r - (r - w / 2) ** 2);
            fam.forEach(([, r], i) => { arch(i + 1, r, w, 0); K.point(i + 1, [xl + r, s]).point(i + 1, [xr - r, s]); });
            K.fill(archPts(1.4 * w, w, 0, base), 'accent').fill(archPts(w, w, 0, base), 'secondary').fill(archPts(0.7 * w, w, 0, base), 'primary');
            return {
              ratio: 'radius ÷ span: ½, 0.7, 1, 1.4', angle: 'apex 180°, 88.9°, 60°, 41.8°',
              steps: [
                ['Springing Line & Jambs', `Draw the springing line and two jambs ${mm(w)} apart. Every arch here starts from the same two springers.`, null],
                ['Round Arch', `Centre on the middle of the span, radius ${mm(w / 2)}: a semicircle rising ${mm(w / 2)}.`, [0, s, w / 2]],
                ['Drop Arch', `Radius 0.7 × span (${mm(0.7 * w)}), centres inside the span: a low pointed arch rising ${mm(rise(0.7 * w))}.`, [xl + 0.7 * w, s, 0.7 * w]],
                ['Equilateral Arch', `Radius = span (${mm(w)}), centres on the springers: rises ${mm(rise(w))}.`, [xr, s, w]],
                ['Lancet Arch', `Radius 1.4 × span (${mm(1.4 * w)}), centres outside the span: a tall, sharp arch rising ${mm(rise(1.4 * w))}. The bigger the radius, the sharper the point.`, [xl + 1.4 * w, s, 1.4 * w]]
              ]
            };
          }
          // rose window: n foils inside a circle of radius rho; returns the outline points
          const foils = (st, n, rho, c0, rot, o) => {
            const sn = Math.sin(Math.PI / n), kk = 1.12, d = rho / (1 + kk * sn), r = kk * d * sn;
            const Cs = [], cusp = [];
            for (let i = 0; i < n; i++) Cs.push(add2(c0, P2(d, rot + i * TAU / n)));
            const rc = d * Math.cos(Math.PI / n) + Math.sqrt(r * r - (d * sn) ** 2);
            for (let i = 0; i < n; i++) cusp.push(add2(c0, P2(rc, rot + (i + 0.5) * TAU / n)));
            let outline = [];
            for (let i = 0; i < n; i++) {
              const sp = K.arcVia(st, Cs[i], r, cusp[(i + n - 1) % n], cusp[i], add2(Cs[i], P2(r, rot + i * TAU / n)), o);
              outline = outline.concat(sampleArc(Cs[i], r, sp[0], sp[1], 16));
              K.circle(Math.max(0, st - 1), Cs[i], r, { guide: true, faint: true, hide: 3 }); K.v(Cs[i], cusp[i]);
            }
            return { outline, Cs, r, d };
          };
          const rim = 0.9 * R;
          K.circle(0, [0, 0], R).circle(0, [0, 0], rim);
          for (let i = 0; i < 12; i++) K.line(1, [0, 0], P2(rim, -Math.PI / 2 + i * TAU / 12), { guide: true, faint: true, hide: 3 });
          const hex = foils(2, 6, rim, [0, 0], -Math.PI / 2);
          const inner = hex.d - hex.r;
          K.circle(3, [0, 0], inner * 0.98);
          const quad = foils(3, 4, inner * 0.86, [0, 0], -Math.PI / 4);
          const tre = hex.Cs.map((c, i) => foils(4, 3, hex.r * 0.78, c, -Math.PI / 2 + i * TAU / 6));
          K.fill(hex.outline, 'accent').fill(quad.outline, 'primary'); tre.forEach(t => K.fill(t.outline, 'secondary'));
          return {
            ratio: 'six foils, a quatrefoil, six trefoils', angle: '60° / 90° / 120°',
            steps: [
              ['Frame & Rim', `Draw the window (R = ${mm(R)}) and the rim circle inside it (${mm(rim)}).`, [0, 0, R]],
              ['Divide by Twelve', `Step the radius round to divide the rim into six, then halve each part: twelve faint radii.`, null],
              ['Six Foils', `On every second radius put a foil circle: centre ${mm(hex.d)} from the middle, radius ${mm(hex.r)}, a little more than needed to touch its neighbours, so neighbouring foils cross and make sharp cusps. Ink only the outer arcs.`, [hex.Cs[0][0], hex.Cs[0][1], hex.r]],
              ['Centre Circle & Quatrefoil', `The circle that fits inside the six foils has radius ${mm(inner)}; set a quatrefoil of four foils inside it.`, [0, 0, inner]],
              ['Trefoils', `Fill each foil with a trefoil of three smaller foils (radius ${mm(tre[0].r)}), pointing outward. Colour the glass.`, null]
            ]
          };
        }
      });

      defPlate({
        id: 'classical-labyrinth', name: 'The Classical Labyrinth', sub: 'Grown from a seed of cross, angles and dots', fold: 1,
        ratio: '4g − 1 circuits', angle: 'one path', variations: ['3 circuits', '7 circuits (Cretan)', '11 circuits'],
        build(K, R, v) {
          const g = v + 1, lab = GP_TILES.classicalLabyrinth(g, 99);
          const flat = lab.walls.concat(lab.seed).flat();
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          flat.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, -p[1]); y1 = Math.max(y1, -p[1]); });
          const k = 2 * R * 0.95 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, T = p => [(p[0] - cx) * k, (-p[1] - cy) * k];
          for (let x = -g; x <= g; x++) for (let y = -g; y <= g; y++) K.point(0, T([x, y]), { hide: 3 });
          lab.seed.forEach(l => K.path(1, l.map(T)));
          lab.dots.forEach(p => { K.circle(1, T(p), Math.max(0.6, k * 0.08)).v(T(p)); });
          lab.walls.forEach((l, i) => { K.path(i < 3 ? 2 : 3, l.map(T)); K.v(T(l[0]), T(l[l.length - 1])); });
          return {
            ratio: `${4 * g - 1} circuits`, angle: `${4 * g} walls`,
            steps: [
              ['Seed Grid', `Mark a ${2 * g + 1} × ${2 * g + 1} grid of points, ${mm(k)} apart.`, null],
              ['The Seed', `Draw the seed: a cross through the middle, ${g > 1 ? `${g - 1} nested right angle${g > 2 ? 's' : ''} in each quarter, ` : ''}and a dot in each corner. It has ${8 * g} loose ends.`, null],
              ['First Walls', `Join the top of the cross to the nearest end on its right with a small arch over the top. Then join the next free end on the left to the next free end on the right with a larger arch, and once more.`, null],
              ['All the Walls', `Keep joining the next pair of free ends with a larger arch until all ${8 * g} ends are used: ${4 * g} walls make ${4 * g - 1} circuits.`, null],
              ['Walk It', `There is one path and no choice: in at the gap at the bottom, round every circuit, into the centre. (This is the classical, or Cretan, type; the eleven-circuit medieval pattern of Chartres is built in a different way.)`, null]
            ]
          };
        }
      });

      defPlate({
        id: 'knots-trinities', name: 'Triquetra, Triskele & Borromean Rings', sub: 'Threefold figures from circles', fold: 3,
        ratio: 'centre spacing : radius = 1 : √3', angle: '120°', variations: ['Triquetra', 'Triskele', 'Borromean rings'],
        build(K, R, v) {
          const O = [0, 0];
          if (v === 0) {
            const c = 0.5 * R, rho = c * SQRT3, Cs = [0, 1, 2].map(i => P2(c, Math.PI / 2 + i * TAU / 3));
            K.circle(0, O, c, { guide: true }); Cs.forEach(p => K.point(0, p).v(p));
            Cs.forEach(p => K.circle(1, p, rho, { guide: true, hide: 3 }));
            const lenses = [];
            for (let m = 0; m < 3; m++) {
              const i = (m + 1) % 3, j = (m + 2) % 3, Ck = Cs[m], Pij = mul2(Ck, -2);
              const a = K.arcVia(2, Cs[i], rho, Ck, Pij, add2(Cs[i], mul2(unit2(sub2(Cs[j], Cs[i])), rho)));
              const b = K.arcVia(2, Cs[j], rho, Pij, Ck, add2(Cs[j], mul2(unit2(sub2(Cs[i], Cs[j])), rho)));
              K.v(Pij);
              lenses.push(joinPts(sampleArc(Cs[i], rho, a[0], a[1], 30), sampleArc(Cs[j], rho, b[0], b[1], 30)));
            }
            const rc = 0.7 * R;
            K.circle(3, O, rc);
            K.fill(circlePts(O, rc, 72), 'accent'); lenses.forEach(l => K.fill(l, 'primary'));
            return {
              ratio: `radius ${mm(rho)} = ${mm(c)} × √3`, angle: '120°',
              steps: [
                ['Three Centres', `Draw a circle of radius ${mm(c)} and mark three points on it, 120° apart.`, [0, 0, c]],
                ['Three Circles', `From each point draw a circle through the other two: radius ${mm(rho)}, which is ${mm(c)} × √3.`, [Cs[0][0], Cs[0][1], rho]],
                ['Three Vesicae', `Each pair of circles makes a vesica piscis, a lens running from one centre out to a tip ${mm(2 * c)} from the middle. Ink the three lenses: they interlock as one unbroken line, a trefoil knot.`, null],
                ['Binding Circle', `Add the circle of radius ${mm(rc)} that passes through all three lenses.`, [0, 0, rc]],
                ['Colour', 'Shade the lenses; in a woven version each line passes over, then under, at alternate crossings.', null]
              ]
            };
          }
          if (v === 1) {
            const c = 0.5 * R, turns = 1.75, b = 0.36 * R / (turns * TAU), Ss = [0, 1, 2].map(i => P2(c, -Math.PI / 2 + i * TAU / 3));
            K.circle(0, O, c, { guide: true }); Ss.forEach(p => K.point(0, p).v(p));
            Ss.forEach((S, m) => {
              const phi0 = -Math.PI / 2 + m * TAU / 3 + Math.PI / 2, pts = [];
              for (let i = 0; i <= 120; i++) { const t = turns * TAU * i / 120; pts.push(add2(S, P2(b * t, phi0 + t))); }
              K.path(m === 0 ? 1 : 2, pts);
              const E = pts[pts.length - 1], tan = unit2(sub2(E, pts[pts.length - 2])), ctl = add2(E, mul2(tan, 0.75 * R)), tail = [];
              for (let i = 0; i <= 24; i++) { const u = i / 24; tail.push(add2(add2(mul2(E, (1 - u) * (1 - u)), mul2(ctl, 2 * u * (1 - u))), mul2(O, u * u))); }
              K.path(3, tail); K.v(E);
            });
            K.circle(4, O, 0.98 * R);
            return {
              ratio: `${turns} turns each`, angle: '120°',
              steps: [
                ['Three Centres', `Draw a circle of radius ${mm(c)} and mark three points on it, 120° apart: the eyes of the spirals.`, [0, 0, c]],
                ['First Spiral', `Draw a spiral of ${turns} turns from the first eye, opening by ${mm(b * TAU)} each turn (an Archimedean spiral).`, null],
                ['Three Spirals', 'Repeat it from the other two eyes, each turned 120°.', null],
                ['Join at the Centre', 'Carry the outer end of each spiral in a smooth curve into the centre, where the three arms meet.', null],
                ['Frame', `Enclose the triskele in a circle of radius ${mm(0.98 * R)}.`, [0, 0, 0.98 * R]]
              ]
            };
          }
          const c = 0.36 * R, rho = 0.56 * R, w = 0.1 * R, Cs = [0, 1, 2].map(i => P2(c, -Math.PI / 2 + i * TAU / 3));
          const gaps = [[], [], []];
          for (let i = 0; i < 3; i++) {
            const j = (i + 1) % 3, d = len2(sub2(Cs[j], Cs[i])), hgt = Math.sqrt(rho * rho - d * d / 4), mid = mul2(add2(Cs[i], Cs[j]), 0.5), u = unit2(sub2(Cs[j], Cs[i])), nrm = [-u[1], u[0]];
            const cosb = (2 * rho * rho - d * d) / (2 * rho * rho), sinb = Math.sqrt(Math.max(0, 1 - cosb * cosb));
            [1, -1].forEach(sg => { const X = add2(mid, mul2(nrm, sg * hgt)); gaps[j].push({ a: ang2(sub2(X, Cs[j])), h: (w / 2 + 0.05 * R) / (rho * Math.max(0.3, sinb)) }); K.v(X); });
          }
          const ring = (st, i) => [rho - w / 2, rho + w / 2].forEach(r => {
            const gs = gaps[i].slice().sort((p, q) => p.a - q.a), n = gs.length;
            for (let m = 0; m < n; m++) { const p = gs[m], q = gs[(m + 1) % n]; const a0 = p.a + p.h * rho / r; let a1 = q.a - q.h * rho / r; if (m === n - 1) a1 += TAU; K.arc(st, Cs[i], r, a0, a1); }
          });
          K.circle(0, O, c, { guide: true }); Cs.forEach(p => K.point(0, p).v(p));
          Cs.forEach(p => K.circle(1, p, rho, { guide: true, hide: 2 }));
          Cs.forEach(p => { K.circle(2, p, rho - w / 2, { guide: true, faint: true, hide: 2 }); K.circle(2, p, rho + w / 2, { guide: true, faint: true, hide: 2 }); });
          ring(3, 0); ring(3, 1); ring(4, 2);
          return {
            ratio: `rings ${mm(2 * rho)} across`, angle: '120°',
            steps: [
              ['Three Centres', `Draw a circle of radius ${mm(c)} and mark three points on it, 120° apart.`, [0, 0, c]],
              ['Three Rings', `Draw a circle of radius ${mm(rho)} round each point; every pair crosses twice.`, [Cs[0][0], Cs[0][1], rho]],
              ['Give Them Width', `Turn each ring into a band ${mm(w)} wide (radii ${mm(rho - w / 2)} and ${mm(rho + w / 2)}).`, null],
              ['Two Rings', 'Ring 1 passes over ring 2 at both their crossings, so these two alone are not linked: they would fall apart.', null],
              ['The Third Ring Locks Them', 'Ring 2 passes over ring 3 and ring 3 over ring 1, both times. No two rings are linked, yet the three cannot be separated: cut any one and the other two fall free.', null]
            ]
          };
        }
      });

      defPlate({
        id: 'root-rectangles', name: 'Root Rectangles & Dynamic Symmetry', sub: '√2 to √5 from a square by swinging diagonals', fold: 2,
        ratio: '1 : √n', angle: '90°', variations: ['Root rectangles √2 to √5', 'Golden rectangle from a square', 'Armature of a √2 rectangle'],
        build(K, R, v) {
          if (v === 0) {
            const a = 0.9 * R, x0 = -1.2 * R, yb = 0.55 * R, yt = yb - a, X = n => x0 + a * Math.sqrt(n);
            K.line(0, [x0 - 0.05 * R, yb], [X(5) + 0.1 * R, yb], { guide: true });
            K.path(0, [[x0, yb], [X(1), yb], [X(1), yt], [x0, yt]], true).v([x0, yb], [X(1), yb], [X(1), yt], [x0, yt]);
            const stepOf = n => (n === 1 ? 1 : n === 2 ? 2 : 3);
            for (let n = 1; n <= 4; n++) {
              const st = stepOf(n), r = a * Math.sqrt(n + 1);
              K.line(st, [x0, yb], [X(n), yt], { guide: true });
              K.arc(st, [x0, yb], r, -Math.atan2(a, a * Math.sqrt(n)), 0, { guide: true });
              K.line(st, [X(n), yt], [X(n + 1), yt]).line(st, [X(n + 1), yt], [X(n + 1), yb]).v([X(n + 1), yb], [X(n + 1), yt]);
            }
            const roles = ['primary', 'secondary', 'accent', 'secondary', 'accent'];
            for (let n = 0; n < 5; n++) K.fill([[n ? X(n) : x0, yb], [X(n + 1), yb], [X(n + 1), yt], [n ? X(n) : x0, yt]], roles[n]);
            return {
              ratio: '1 : √2 : √3 : 2 : √5', angle: '90°',
              steps: [
                ['The Square', `Draw a square of side ${mm(a)} on a long baseline.`, null],
                ['√2 Rectangle', `Put the compass on the lower left corner and open it to the far top corner: the diagonal, ${mm(a * Math.SQRT2)}. Swing it down to the baseline and stand a side there: a 1 : √2 rectangle.`, [x0, yb, a * Math.SQRT2]],
                ['√3 Rectangle', `Do the same with the diagonal of the √2 rectangle (${mm(a * SQRT3)}): a 1 : √3 rectangle.`, [x0, yb, a * SQRT3]],
                ['√4 and √5', `Again: √4 = 2 gives the double square (${mm(2 * a)}), and its diagonal gives √5 (${mm(a * Math.sqrt(5))}).`, [x0, yb, a * Math.sqrt(5)]],
                ['Colour', 'Each new strip is the difference between two root rectangles. Jay Hambidge (1920) called designs built on these rectangles “dynamic symmetry”.', null]
              ]
            };
          }
          if (v === 1) {
            const a = R, x0 = -0.809 * R, yb = 0.5 * R, yt = yb - a, M = [x0 + a / 2, yb], rr = a * Math.sqrt(5) / 2, xg = x0 + a * PHI_;
            K.path(0, [[x0, yb], [x0 + a, yb], [x0 + a, yt], [x0, yt]], true).line(0, [x0 - 0.1 * R, yb], [xg + 0.15 * R, yb], { guide: true }).v([x0, yb], [x0 + a, yb], [x0 + a, yt], [x0, yt]);
            K.point(1, M).line(1, [M[0], yb], [M[0], yt], { guide: true }).v(M);
            K.line(2, M, [x0 + a, yt], { guide: true }).arc(2, M, rr, -Math.atan2(a, a / 2), 0, { guide: true }).point(2, [xg, yb]).v([xg, yb]);
            K.line(3, [x0 + a, yt], [xg, yt]).line(3, [xg, yt], [xg, yb]).v([xg, yt]);
            K.line(4, [x0, yb], [xg, yt], { guide: true }).line(4, [x0 + a, yt], [xg, yb], { guide: true });
            K.fill([[x0, yb], [x0 + a, yb], [x0 + a, yt], [x0, yt]], 'secondary').fill([[x0 + a, yb], [xg, yb], [xg, yt], [x0 + a, yt]], 'primary');
            return {
              ratio: `1 : φ = ${mm(a)} : ${mm(a * PHI_)}`, angle: '90°',
              steps: [
                ['The Square', `Draw a square of side ${mm(a)} on a baseline.`, null],
                ['Halve the Base', `Find M, the middle of the base, ${mm(a / 2)} from each corner.`, null],
                ['Swing from M', `Open the compass from M to the far top corner (${mm(rr)} = side × √5 ÷ 2) and swing it down to the baseline.`, [M[0], M[1], rr]],
                ['Complete the Rectangle', `Stand a side at the new point: the rectangle is ${mm(a * PHI_)} by ${mm(a)}, the golden ratio φ ≈ 1.618. The added strip is itself a golden rectangle.`, null],
                ['Diagonals', 'The diagonal of the whole and the diagonal of the added strip cross at right angles; the point where they cross is the pole of the golden spiral.', null]
              ]
            };
          }
          const H = 1.0 * R, W = H * Math.SQRT2, A = [-W / 2, -H / 2], B = [W / 2, -H / 2], C = [W / 2, H / 2], D = [-W / 2, H / 2];
          K.path(0, [A, B, C, D], true).v(A, B, C, D);
          K.line(1, A, C).line(1, B, D);
          const foot = (P, p, q) => { const d = unit2(sub2(q, p)), t = (P[0] - p[0]) * d[0] + (P[1] - p[1]) * d[1]; return add2(p, mul2(d, t)); };
          const recips = [[B, A, C], [D, A, C], [A, B, D], [C, B, D]];
          const feet = recips.map(([P, p, q]) => foot(P, p, q));
          recips.forEach(([P, p, q], i) => { const far = meet(P, feet[i], [-W, P[1] < 0 ? H / 2 : -H / 2], [W, P[1] < 0 ? H / 2 : -H / 2]); K.line(2, P, far || feet[i]).v(feet[i]); if (far) K.v(far); });
          K.line(3, [0, -H / 2], [0, H / 2]);
          feet.forEach(f => { K.line(3, [f[0], -H / 2], [f[0], H / 2], { guide: true }).line(3, [-W / 2, f[1]], [W / 2, f[1]], { guide: true }); });
          K.fill([A, [0, -H / 2], [0, H / 2], D], 'secondary').fill([[0, -H / 2], B, C, [0, H / 2]], 'accent');
          return {
            ratio: `1 : √2 = ${mm(H)} : ${mm(W)}`, angle: `${f1(Math.atan(1 / Math.SQRT2) / DEG)}° diagonal`,
            steps: [
              ['The Rectangle', `Draw a √2 rectangle, ${mm(W)} by ${mm(H)} (the shape of A-series paper).`, null],
              ['Diagonals', 'Draw both diagonals.', null],
              ['Reciprocals', 'From each corner draw the line at right angles to the diagonal it does not touch, across to the far side. These are the reciprocals.', null],
              ['The Armature', `For a √2 rectangle the reciprocals land on the middle of the long sides, cutting it into two √2 rectangles. Lines through the points where reciprocals meet diagonals give the rest of the grid.`, null],
              ['Colour', 'Shade the two halves: each is the whole rectangle at 1/√2 the size, turned through 90°.', null]
            ]
          };
        }
      });

      defPlate({
        id: 'monochord', name: 'The Monochord & Musical Ratios', sub: 'Pythagorean intervals, the harmonic series and fret spacing', fold: 2,
        ratio: '1 : 2 : 3 : 4', angle: '—', variations: ['Pythagorean ratios: octave, fifth, fourth, tone', 'Harmonic series: modes 1 to 8', 'Fret spacing: equal temperament'],
        build(K, R, v) {
          const wave = (x0, x1, y, amp, loops, sign) => { const pts = [], n = Math.max(24, loops * 24); for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y - sign * amp * Math.sin(Math.PI * loops * t)]); } return pts; };
          if (v < 2) {
            const x0 = -1.2 * R, L = 2.4 * R, boxY = 1.0 * R;
            K.path(0, [[x0 - 0.05 * R, boxY], [x0 + L + 0.05 * R, boxY], [x0 + L + 0.05 * R, boxY + 0.2 * R], [x0 - 0.05 * R, boxY + 0.2 * R]], true);
            K.fill([[x0 - 0.05 * R, boxY], [x0 + L + 0.05 * R, boxY], [x0 + L + 0.05 * R, boxY + 0.2 * R], [x0 - 0.05 * R, boxY + 0.2 * R]], 'secondary');
            if (v === 0) {
              const rows = [['Unison', 1, 1, 0], ['Tone', 8, 9, 3], ['Fourth', 3, 4, 3], ['Fifth', 2, 3, 2], ['Octave', 1, 2, 1]];
              rows.forEach(([, p, q, st], i) => {
                const y = -0.9 * R + 0.42 * R * i, xs = x0 + L * p / q;
                K.line(st, [x0, y], [x0 + L, y], { guide: true }).line(st, [xs, y - 0.12 * R], [xs, y + 0.12 * R]).point(st, [xs, y]).v([xs, y], [x0, y]);
                K.path(st, wave(x0, xs, y, 0.11 * R, 1, 1)).path(st, wave(x0, xs, y, 0.11 * R, 1, -1));
                K.fill(wave(x0, xs, y, 0.11 * R, 1, 1).concat(wave(x0, xs, y, 0.11 * R, 1, -1).reverse()), st === 0 ? 'accent' : 'primary');
              });
              return {
                ratio: '1 : 2, 2 : 3, 3 : 4, 8 : 9', angle: '—',
                steps: [
                  ['The String', `Stretch one string ${mm(L)} long over a sounding box. The whole string sounds the keynote.`, null],
                  ['Octave 1 : 2', `Stop the string at half its length (${mm(L / 2)}): the note is an octave higher.`, null],
                  ['Fifth 2 : 3', `Stop it at two thirds (${mm(2 * L / 3)}): a perfect fifth.`, null],
                  ['Fourth 3 : 4 and Tone 8 : 9', `Three quarters (${mm(3 * L / 4)}) gives the fourth; eight ninths (${mm(8 * L / 9)}) the whole tone, the step between the fourth and the fifth (3/4 ÷ 2/3 = 9/8).`, null],
                  ['The Pythagorean Scale', 'Stacking fifths and folding them into one octave gives every note of the Pythagorean scale from the numbers 1, 2, 3 and 4 alone.', null]
                ]
              };
            }
            for (let n = 1; n <= 8; n++) {
              const y = -1.05 * R + 0.27 * R * (n - 1), st = n <= 2 ? 1 : n <= 4 ? 2 : 3;
              K.line(st, [x0, y], [x0 + L, y], { guide: true });
              K.path(st, wave(x0, x0 + L, y, 0.09 * R, n, 1)).path(st, wave(x0, x0 + L, y, 0.09 * R, n, -1));
              for (let k = 0; k <= n; k++) K.point(st, [x0 + L * k / n, y]).v([x0 + L * k / n, y]);
            }
            return {
              ratio: '1 : 2 : 3 : … : 8', angle: '—',
              steps: [
                ['The String', `A string ${mm(L)} long, fixed at both ends.`, null],
                ['Modes 1 and 2', 'It can vibrate as one loop (the fundamental) or two loops with a still point, a node, in the middle: an octave higher.', null],
                ['Modes 3 and 4', 'Three loops sound a twelfth above (an octave and a fifth); four loops two octaves.', null],
                ['Modes 5 to 8', 'Five to eight loops give the major third, fifth, a flat seventh and the third octave. Nodes fall at simple fractions of the length.', null],
                ['The Harmonic Series', 'A real string vibrates in all these modes at once; their mixture is the colour (timbre) of the note.', null]
              ]
            };
          }
          const x0 = -1.2 * R, L = 4.8 * R, top = -0.35 * R, bot = 0.35 * R, fx = k => x0 + L * (1 - Math.pow(2, -k / 12));
          K.path(0, [[x0, top], [fx(12) + 0.05 * R, top], [fx(12) + 0.05 * R, bot], [x0, bot]], true).line(0, [x0, 0], [fx(12) + 0.05 * R, 0], { guide: true });
          K.fill([[x0, top], [fx(12) + 0.05 * R, top], [fx(12) + 0.05 * R, bot], [x0, bot]], 'secondary');
          for (let k = 1; k <= 12; k++) { const st = k === 1 ? 1 : k <= 5 ? 2 : 3; K.line(st, [fx(k), top], [fx(k), bot]).v([fx(k), top], [fx(k), bot]); }
          [[16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [45, 32], [3, 2], [8, 5], [5, 3], [9, 5], [15, 8], [2, 1]].forEach(([p, q]) => { const x = x0 + L * (1 - q / p); K.line(4, [x, top - 0.18 * R], [x, top - 0.04 * R], { guide: true }); });
          [3, 5, 7, 9].forEach(k => K.circle(3, [(fx(k) + fx(k - 1)) / 2, 0], 0.04 * R));
          K.circle(3, [(fx(12) + fx(11)) / 2, -0.15 * R], 0.04 * R).circle(3, [(fx(12) + fx(11)) / 2, 0.15 * R], 0.04 * R);
          return {
            ratio: `2^(1/12) = ${f3(Math.pow(2, 1 / 12))}`, angle: '—',
            steps: [
              ['Board & String', `The scale length (nut to bridge) is ${mm(L)}; this plate shows the first half, up to the 12th fret.`, null],
              ['First Fret', `Divide the scale length by 17.817 (the old “rule of 18”): the first fret is ${mm(L / 17.817)} from the nut.`, null],
              ['Frets 2 to 5', 'Divide the remaining length to the bridge by 17.817 again for each next fret: every fret shortens the string by the same ratio, 2^(1/12).', null],
              ['Frets 6 to 12', `The 12th fret falls at exactly half the scale (${mm(L / 2)}): the octave. Inlay dots mark frets 3, 5, 7, 9 and 12.`, null],
              ['Compare with Just Ratios', 'The short marks above show the just (whole-number) ratios such as 5:4 and 3:2. Equal temperament misses them slightly, so every key sounds equally (and slightly) out of tune.', null]
            ]
          };
        }
      });

      defPlate({
        id: 'archimedean-solids', name: 'Archimedean Solids in Projection', sub: 'Cuboctahedron, truncated octahedron, icosidodecahedron', fold: 4,
        ratio: 'vertex-transitive', angle: '—', variations: ['Cuboctahedron', 'Truncated octahedron', 'Icosidodecahedron'],
        build(K, R, v) {
          const name = ['cuboctahedron', 'truncated octahedron', 'icosidodecahedron'][v], rc = 0.95 * R;
          K.circle(0, [0, 0], rc, { guide: true });
          const S = drawSolid(K, name, rc, 0.42, 0.36, 2, 3, true);
          S.Q.forEach(q => K.point(1, q, { hide: 3 }));
          const H = S.H, e = H.edge * S.k;
          return {
            fold: [4, 4, 5][v], ratio: `${H.V.length} vertices, ${H.edges.length} edges, ${H.faces.length} faces`, angle: `edge ${mm(e)}`,
            steps: [
              ['Bounding Circle', `The solid fits in a sphere of radius ${mm(rc)}; its outline lies inside this circle.`, [0, 0, rc]],
              ['Vertices', `Plot the ${H.V.length} vertices, turned so that no face is seen edge-on. Every vertex looks the same: that is what makes a solid Archimedean.`, null],
              ['Hidden Edges', 'Dash the edges on the far side.', null],
              ['Visible Edges', `Ink the near edges. All ${H.edges.length} edges are ${mm(e)} long.`, null],
              ['Shade the Faces', `It has ${faceWords(H)} (V − E + F = ${H.V.length} − ${H.edges.length} + ${H.faces.length} = 2, Euler’s formula).`, null]
            ]
          };
        }
      });

      defPlate({
        id: 'kepler-solids', name: 'Kepler’s Nested Solids', sub: 'Mysterium Cosmographicum (1596): spheres and the five Platonic solids', fold: 3,
        ratio: 'insphere ÷ circumsphere', angle: '—', variations: ['Saturn, cube, Jupiter, tetrahedron, Mars', 'Mars, dodecahedron, Earth, icosahedron, Venus, octahedron, Mercury', 'The six spheres as circles'],
        build(K, R, v) {
          const order = [['cube', 'Saturn', 'Jupiter'], ['tetrahedron', 'Jupiter', 'Mars'], ['dodecahedron', 'Mars', 'Earth'], ['icosahedron', 'Earth', 'Venus'], ['octahedron', 'Venus', 'Mercury']];
          const ratio = name => { const H = hull(name); return H.inr / H.circ; };
          const radii = [1]; order.forEach(([s]) => radii.push(radii[radii.length - 1] * ratio(s)));
          const planets = ['Saturn', 'Jupiter', 'Mars', 'Earth', 'Venus', 'Mercury'], real = [9.54, 5.20, 1.52, 1.00, 0.723, 0.387];
          if (v === 2) {
            const sc = R / radii[0];
            const stOf = i => [0, 0, 1, 2, 3, 4][i];
            radii.forEach((r, i) => { K.circle(stOf(i), [0, 0], r * sc).v([r * sc, 0]); K.circle(stOf(i), [0, 0], R * real[i] / real[0], { guide: true }); });
            const pair = i => `${planets[i + 1]} ÷ ${planets[i]}: model ${f3(radii[i + 1] / radii[i])}, real ${f3(real[i + 1] / real[i])}`;
            return {
              ratio: 'six spheres', angle: '—',
              steps: [
                ['Saturn & Jupiter', `Draw Saturn’s sphere (${mm(R)}) and, a cube apart, Jupiter’s (${mm(R * radii[1])}). Dashed: the real mean distances to the same scale. ${pair(0)}.`, [0, 0, R]],
                ['Mars', `A tetrahedron apart: ${mm(R * radii[2])}. ${pair(1)}.`, null],
                ['Earth', `A dodecahedron apart: ${mm(R * radii[3])}. ${pair(2)}.`, null],
                ['Venus', `An icosahedron apart: ${mm(R * radii[4])}. ${pair(3)}.`, null],
                ['Mercury', `An octahedron apart: ${mm(R * radii[5])}. ${pair(4)}. Kepler gave each sphere a thickness for its orbit’s eccentricity, which improved the fit; the model was finally overturned by his own laws of planetary motion.`, null]
              ]
            };
          }
          const yaw = 0.5, pitch = 0.35;
          if (v === 0) {
            const r0 = R, r1 = R * radii[1], r2 = R * radii[2];
            K.circle(0, [0, 0], r0); drawSolid(K, 'cube', r0, yaw, pitch, 1, 1, false);
            K.circle(2, [0, 0], r1); drawSolid(K, 'tetrahedron', r1, yaw + 0.3, pitch, 3, 3, false); K.circle(4, [0, 0], r2);
            K.fill(circlePts([0, 0], r2, 60), 'primary');
            return {
              ratio: `${f3(radii[1])} · ${f3(radii[2] / radii[1])}`, angle: '—',
              steps: [
                ['Saturn’s Sphere', `Draw the outer sphere (radius ${mm(r0)}) as a circle.`, [0, 0, r0]],
                ['The Cube', `Fit a cube inside it, every corner on the sphere: edge ${mm(r0 * 2 / SQRT3)}.`, null],
                ['Jupiter’s Sphere', `The sphere that touches the cube’s faces has radius ${mm(r1)}, the outer one ÷ √3.`, [0, 0, r1]],
                ['The Tetrahedron', `Fit a tetrahedron inside Jupiter’s sphere: edge ${mm(r1 * 2 * Math.SQRT2 / SQRT3)}.`, null],
                ['Mars’s Sphere', `Its inner sphere, ${mm(r2)} (one third of Jupiter’s), carries Mars. Kepler believed the five solids fixed the six planets’ distances.`, [0, 0, r2]]
              ]
            };
          }
          const sc = R / radii[2], r = i => radii[i] * sc;
          K.circle(0, [0, 0], r(2)); drawSolid(K, 'dodecahedron', r(2), yaw, pitch, 0, 0, false);
          K.circle(1, [0, 0], r(3)); drawSolid(K, 'icosahedron', r(3), yaw + 0.2, pitch, 2, 2, false);
          K.circle(3, [0, 0], r(4)); drawSolid(K, 'octahedron', r(4), yaw, pitch + 0.2, 3, 3, false);
          K.circle(4, [0, 0], r(5)); K.fill(circlePts([0, 0], r(5), 60), 'primary');
          return {
            ratio: `${f3(radii[3] / radii[2])} · ${f3(radii[4] / radii[3])} · ${f3(radii[5] / radii[4])}`, angle: '—',
            steps: [
              ['Mars & the Dodecahedron', `Draw Mars’s sphere (${mm(r(2))}) and fit a dodecahedron inside it.`, [0, 0, r(2)]],
              ['Earth’s Sphere', `The sphere touching its faces has radius ${mm(r(3))} (× ${f3(ratio('dodecahedron'))}).`, [0, 0, r(3)]],
              ['Icosahedron & Venus', `Fit an icosahedron in Earth’s sphere; its insphere, ${mm(r(4))}, carries Venus (the same ratio: the two solids are duals).`, [0, 0, r(4)]],
              ['Octahedron', 'Fit an octahedron in Venus’s sphere.', null],
              ['Mercury’s Sphere', `Its insphere, ${mm(r(5))} (Venus ÷ √3), carries Mercury.`, [0, 0, r(5)]]
            ]
          };
        }
      });

      defPlate({
        id: 'compass-rose', name: 'The Compass Rose', sub: 'Cardinal, intercardinal and the thirty-two points', fold: 8,
        ratio: '4 · 8 · 16 · 32', angle: '11.25°', variations: ['Eight points', 'Sixteen points', 'Thirty-two points (mariner’s rose)'],
        build(K, R, v) {
          const O = [0, 0], kites = [];
          const rayHit = (th, poly) => { const d = [Math.cos(th), Math.sin(th)]; let best = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], e = sub2(q, p), den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-12) return; const t = (p[0] * e[1] - p[1] * e[0]) / den, u = (p[0] * d[1] - p[1] * d[0]) / den; if (u >= -1e-9 && u <= 1 + 1e-9 && t > best) best = t; }); return best; };
          const outerR = th => Math.max(0, ...kites.map(k => rayHit(th, k)));
          const levels = [{ n: 4, off: 0, tip: R, st: 1 }, { n: 4, off: 45, tip: 0.74 * R, st: 2 }, { n: 8, off: 22.5, tip: 0.52 * R, st: 3 }, { n: 16, off: 11.25, tip: 0.4 * R, st: 3 }].slice(0, v + 2);
          K.circle(0, O, R, { guide: true }).line(0, [-R, 0], [R, 0], { guide: true }).line(0, [0, -R], [0, R], { guide: true });
          const added = [];
          levels.forEach((L, li) => {
            const half = li === 0 ? 45 : 360 / (2 * L.n * (li === 1 ? 2 : 1)) / 1, made = [];
            for (let i = 0; i < L.n; i++) {
              const a = (L.off + i * 360 / L.n - 90) * DEG, tip = P2(L.tip, a);
              const hw = (li === 0 ? 45 : li === 1 ? 22.5 : li === 2 ? 11.25 : 5.625) * DEG;
              const c1 = li === 0 ? P2(0.2 * R, a + hw) : P2(outerR(a + hw), a + hw), c2 = li === 0 ? P2(0.2 * R, a - hw) : P2(outerR(a - hw), a - hw);
              const axis = li === 0 ? O : P2(outerR(a), a);
              K.line(L.st, tip, c1).line(L.st, tip, c2).line(L.st, tip, axis).v(tip, c1, c2);
              if (li === 0) { K.line(L.st, c1, O).line(L.st, c2, O); K.fill([tip, c1, O], 'primary').fill([tip, O, c2], 'secondary'); }
              if (li === 1) K.fill([tip, c1, axis, c2], 'accent');
              made.push([tip, c1, axis, c2]);
            }
            void half;
            made.forEach(m => kites.push(m)); added.push(made.length);
          });
          const ticks = v === 2 ? 32 : v === 1 ? 16 : 8;
          K.circle(4, O, 1.06 * R).circle(4, O, 1.12 * R);
          for (let i = 0; i < 2 * ticks; i++) { const a = (i * 180 / ticks - 90) * DEG; K.line(4, P2(1.06 * R, a), P2(i % 2 ? 1.09 * R : 1.12 * R, a)); }
          const pts = v === 2 ? 32 : v === 1 ? 16 : 8;
          return {
            fold: pts, ratio: `${pts} points`, angle: `${f2(360 / pts)}°`,
            steps: [
              ['Circle & Cross', `Draw a circle of radius ${mm(R)} and the north–south and east–west lines.`, [0, 0, R]],
              ['Cardinal Points', `Draw the four long points N, E, S, W, each a kite from the rim to two corners ${mm(0.2 * R)} out on the 45° lines. Shade one half of each point dark.`, null],
              ['Intercardinal Points', `Halve the angles for NE, SE, SW, NW: points ${mm(0.74 * R)} long whose sides tuck under the cardinal points.`, null],
              [pts > 8 ? (pts > 16 ? 'Sixteen and Thirty-Two' : 'Sixteen Points') : 'Halving Again', pts > 8 ? `Halve again for ${pts === 16 ? 'the eight' : 'the eight and then the sixteen'} shorter points (NNE, ENE …${pts === 32 ? '; then N by E, NE by N …' : ''}), each tucked under its larger neighbours.` : 'Further halving would give the sixteen and thirty-two points of the mariner’s rose.', null],
              ['Rings & Degrees', `Add two rings and ${2 * ticks} ticks: one point is ${f2(360 / pts)}° of the horizon.`, [0, 0, 1.12 * R]]
            ]
          };
        }
      });

      defPlate({
        id: 'taiji-bagua', name: 'Yin-Yang & the Eight Trigrams', sub: 'The taijitu by compass; Earlier and Later Heaven bagua', fold: 8,
        ratio: '1 : ½ : ⅙', angle: '45°', variations: ['Taijitu (yin-yang)', 'Earlier Heaven bagua (Fu Xi)', 'Later Heaven bagua (King Wen)'],
        build(K, R, v) {
          const O = [0, 0], r = v === 0 ? 0.95 * R : 0.5 * R, eye = r / 6, top = [0, -r / 2], bot = [0, r / 2], stT = v === 0 ? [0, 1, 2, 3] : [1, 1, 2, 2];
          K.circle(stT[0], O, r).line(stT[0], [0, -r], [0, r], { guide: true, hide: 3 }).v(O, [0, -r], [0, r]);
          K.circle(stT[1], top, r / 2, { guide: true, hide: 3 }).circle(stT[1], bot, r / 2, { guide: true, hide: 3 }).v(top, bot);
          K.arc(stT[2], bot, r / 2, Math.PI / 2, 3 * Math.PI / 2).arc(stT[2], top, r / 2, -Math.PI / 2, Math.PI / 2);
          K.circle(stT[3], top, eye).circle(stT[3], bot, eye);
          // dark: right half of the disc, plus the lower-left bulge, minus the upper-right bulge; the light eye cut out
          let dark = sampleArc(O, r, -Math.PI / 2, Math.PI / 2, 48).concat(sampleArc(bot, r / 2, Math.PI / 2, 3 * Math.PI / 2, 24).slice(1), sampleArc(top, r / 2, Math.PI / 2, -Math.PI / 2, 24).slice(1));
          const holeE = circlePts(bot, eye, 24), holeOK = Math.sign(area2(dark)) !== Math.sign(area2(holeE)) ? holeE : holeE.slice().reverse();
          K.fill(circlePts(O, r, 72), 'accent').fill(dark, 'primary').fill(holeOK, 'primary').fill(circlePts(top, eye, 24), 'primary');
          if (v === 0) {
            return {
              ratio: 'r : r/2 : r/6', angle: '180°',
              steps: [
                ['The Circle', `Draw a circle of radius ${mm(r)} and its vertical diameter.`, [0, 0, r]],
                ['Two Half-Size Circles', `On each half of the diameter draw a circle of radius ${mm(r / 2)}.`, [0, -r / 2, r / 2]],
                ['The S-Curve', 'Keep the left half of the lower small circle and the right half of the upper one: together they make the S that splits the disc into two equal parts.', null],
                ['The Eyes', `At the centres of the small circles draw the eyes, radius ${mm(eye)}: a seed of each side inside the other.`, [0, r / 2, eye]],
                ['Colour', 'Shade yin dark and leave yang light; each half has exactly half the area.', null]
              ]
            };
          }
          const CODES = { Qian: [1, 1, 1], Dui: [1, 1, 0], Li: [1, 0, 1], Zhen: [1, 0, 0], Xun: [0, 1, 1], Kan: [0, 1, 0], Gen: [0, 0, 1], Kun: [0, 0, 0] };
          const MEAN = { Qian: 'Heaven', Dui: 'Lake', Li: 'Fire', Zhen: 'Thunder', Xun: 'Wind', Kan: 'Water', Gen: 'Mountain', Kun: 'Earth' };
          // south at the top, east on the left (the traditional orientation); angles on paper, clockwise from the top
          const EARLY = ['Qian', 'Xun', 'Kan', 'Gen', 'Kun', 'Zhen', 'Li', 'Dui'], LATE = ['Li', 'Kun', 'Dui', 'Qian', 'Kan', 'Gen', 'Zhen', 'Xun'];
          const set = v === 1 ? EARLY : LATE;
          const oct = rr => Array.from({ length: 8 }, (_, i) => P2(rr / Math.cos(Math.PI / 8), -Math.PI / 2 + (i + 0.5) * TAU / 8));
          K.path(0, oct(0.6 * R), true).path(0, oct(1.0 * R), true);
          for (let i = 0; i < 8; i++) K.line(0, P2(0.56 * R, -Math.PI / 2 + i * TAU / 8 + TAU / 16), P2(1.0 * R / Math.cos(Math.PI / 8), -Math.PI / 2 + i * TAU / 8 + TAU / 16), { guide: true, faint: true });
          const bar = (a, rr, x0, x1) => { const u = P2(1, a), n = [-u[1], u[0]], th = 0.035 * R, c = mul2(u, rr); const p = s => add2(c, mul2(n, s)); return [add2(p(x0), mul2(u, -th)), add2(p(x1), mul2(u, -th)), add2(p(x1), mul2(u, th)), add2(p(x0), mul2(u, th))]; };
          set.forEach((nm, i) => {
            const a = -Math.PI / 2 + i * TAU / 8;
            CODES[nm].forEach((yang, li) => {
              const rr = 0.68 * R + li * 0.1 * R, hl = 0.19 * R, gp = 0.035 * R;
              const parts = yang ? [bar(a, rr, -hl, hl)] : [bar(a, rr, -hl, -gp), bar(a, rr, gp, hl)];
              parts.forEach(pp => { K.path(3, pp, true).fill(pp, 'secondary'); });
            });
          });
          const list = set.map(nm => `${nm} ${MEAN[nm]}`).join(', ');
          return {
            ratio: '8 trigrams of 3 lines', angle: '45°',
            steps: [
              ['Two Octagons', `Draw two octagons (inner ${mm(0.6 * R)}, outer ${mm(R)} across the flats) and the eight dividing lines.`, null],
              ['The Taijitu', `In the middle, draw the yin-yang of radius ${mm(r)} from two half-size circles.`, [0, 0, r]],
              ['The Eyes', `Add the eyes (radius ${mm(eye)}) and shade the dark side.`, null],
              ['The Trigrams', `In each sector draw three bars, read from the inside out: a whole bar is yang, a broken bar yin. Clockwise from the top (south): ${list}.`, null],
              ['Colour', v === 1 ? 'Earlier Heaven (Fu Xi): opposite trigrams are exact opposites, every line flipped (Heaven faces Earth, Fire faces Water).' : 'Later Heaven (King Wen): the trigrams follow the seasons and directions round the year; this order is used in feng shui.', null]
            ]
          };
        }
      });

      defPlate({
        id: 'vitruvian-modulor', name: 'Vitruvian Man & Le Corbusier’s Modulor', sub: 'The proportions of the body as a measure', fold: 2,
        ratio: 'navel ÷ height ≈ 0.618', angle: '90°', variations: ['Square and circle (after Leonardo)', 'Body proportions after Vitruvius', 'The Modulor: red and blue series'],
        build(K, R, v) {
          if (v < 2) {
            const Hh = 1.7 * R, g = 0.85 * R, hs = Hh / 2, rc = 0.607 * Hh, cC = [0, g - rc];
            K.line(0, [-1.2 * R, g], [1.2 * R, g], { guide: true }).path(0, [[-hs, g], [hs, g], [hs, g - Hh], [-hs, g - Hh]], true).v([-hs, g], [hs, g], [hs, g - Hh], [-hs, g - Hh]);
            K.line(1, [-hs, g], [hs, g - Hh], { guide: true }).line(1, [hs, g], [-hs, g - Hh], { guide: true }).line(1, [0, g], [0, g - Hh], { guide: true }).point(1, [0, g - hs]).v([0, g - hs]);
            if (v === 0) {
              for (let k = 1; k < 8; k++) K.line(2, [-hs, g - k * Hh / 8], [hs, g - k * Hh / 8], { guide: true, faint: true });
              K.point(3, cC).circle(3, cC, rc).v(cC, [0, g - 2 * rc]);
              K.line(4, [-hs, g - 0.75 * Hh], [hs, g - 0.75 * Hh]);
              K.fill(circlePts(cC, rc, 72), 'accent').fill([[-hs, g], [hs, g], [hs, g - Hh], [-hs, g - Hh]], 'secondary');
              return {
                ratio: `circle ÷ square side = 0.607`, angle: '90°',
                steps: [
                  ['The Square', `Stand a square on the ground, ${mm(Hh)} each way: a man’s height equals his arm span (Vitruvius, Book III).`, null],
                  ['Centre of the Square', `The diagonals cross at the groin, ${mm(hs)} above the ground: half the height.`, null],
                  ['Eight Heads', `Divide the height into eight: the head is one eighth (${mm(Hh / 8)}).`, null],
                  ['The Circle', `The navel is the centre of the circle. In Leonardo’s drawing the circle touches the ground with radius ${mm(rc)} (0.607 of the height), so the navel stands at about 0.61 of the height, close to the golden section 0.618.`, [cC[0], cC[1], rc]],
                  ['Shoulder Line', `The outstretched arms lie on the line a quarter of the height below the top (${mm(Hh / 4)}). Shade the square (earth) and the circle (heaven).`, null]
                ]
              };
            }
            const ticks = (st, x, n, side) => { for (let k = 0; k <= n; k++) { const y = g - k * Hh / n; K.line(st, [x, y], [x + side * 0.08 * R, y]); } K.line(st, [x, g], [x, g - Hh]); };
            ticks(2, -hs - 0.12 * R, 8, 1); ticks(3, hs + 0.12 * R, 10, -1);
            for (let k = 0; k <= 4; k++) K.line(4, [-hs + k * Hh / 4, g + 0.1 * R], [-hs + k * Hh / 4, g + 0.18 * R]);
            K.line(4, [-hs, g + 0.14 * R], [hs, g + 0.14 * R]);
            K.circle(4, cC, rc, { guide: true });
            K.fill([[-hs, g], [hs, g], [hs, g - Hh], [-hs, g - Hh]], 'secondary');
            return {
              ratio: 'H = 8 heads = 10 faces = 4 cubits', angle: '90°',
              steps: [
                ['Height = Span', `Draw the square of the body, ${mm(Hh)}.`, null],
                ['Centre & Axis', 'Mark the centre line and the groin at half height.', null],
                ['Heads', `Left scale: eight heads of ${mm(Hh / 8)} (Vitruvius: the head from chin to crown is an eighth of the height).`, null],
                ['Faces', `Right scale: ten faces of ${mm(Hh / 10)} (from chin to hairline, a tenth).`, null],
                ['Cubits', `Under the feet: four cubits of ${mm(Hh / 4)} (elbow to fingertip, a quarter); the foot is a sixth (${mm(Hh / 6)}).`, null]
              ]
            };
          }
          const k = 2 * R / 226, G = R, xL = -0.95 * R, X = c => xL + c * k, Y = c => G - c * k;
          K.line(0, [xL - 0.1 * R, G], [1.15 * R, G], { guide: true });
          K.path(0, [[X(0), Y(0)], [X(113), Y(0)], [X(113), Y(113)], [X(0), Y(113)]], true).path(0, [[X(0), Y(113)], [X(113), Y(113)], [X(113), Y(226)], [X(0), Y(226)]], true);
          K.v([X(0), Y(0)], [X(113), Y(0)], [X(113), Y(113)], [X(0), Y(113)], [X(0), Y(226)], [X(113), Y(226)]);
          const Mb = [X(56.5), Y(0)], rr = 113 * k * Math.sqrt(5) / 2;
          K.point(1, Mb).line(1, Mb, [X(113), Y(113)], { guide: true }).arc(1, Mb, rr, -Math.atan2(113, 56.5), 0, { guide: true }).point(1, [X(56.5) + rr, Y(0)]).v([X(56.5) + rr, Y(0)]);
          K.arc(2, [X(0), Y(0)], 183 * k, -Math.PI / 2, 0, { guide: true }).line(2, [X(0), Y(183)], [X(113), Y(183)]).point(2, [X(0), Y(183)]).v([X(0), Y(183)]);
          const red = [183, 113, 70, 43, 27, 16.5, 10.2, 6.3, 3.9], blue = [226, 140, 86, 53, 33, 20.4, 12.6, 7.8, 4.8];
          const ruler = (st, x, vals, roles) => { K.line(st, [x, Y(0)], [x, Y(vals[0])]); vals.forEach((val, i) => { K.line(st, [x - 0.05 * R, Y(val)], [x + 0.05 * R, Y(val)]).v([x, Y(val)]); const nx = vals[i + 1] || 0; K.fill([[x - 0.04 * R, Y(val)], [x + 0.04 * R, Y(val)], [x + 0.04 * R, Y(nx)], [x - 0.04 * R, Y(nx)]], roles[i % 2]); }); };
          ruler(3, 0.78 * R, red, ['primary', 'accent']); ruler(4, 1.0 * R, blue, ['secondary', 'accent']);
          return {
            ratio: 'red 183 · 113 · 70 · 43 …; blue 226 · 140 · 86 · 53 …', angle: 'φ',
            steps: [
              ['Two Squares', `Le Corbusier (1948) started from a man 183 cm tall. A square of 113 cm (the navel height, here ${mm(113 * k)}) stands on the ground; a second on top reaches 226 cm, the raised hand.`, null],
              ['Golden Section', `From the middle of the base swing the diagonal of half the square (${mm(rr)}) down to the ground: it marks 113 × φ ≈ 183.`, [Mb[0], Mb[1], rr]],
              ['The Height', 'Swing that length up to stand on the ground: 183 = 113 + 70, the height of the man, and 70 = 113 ÷ φ.', [X(0), Y(0), 183 * k]],
              ['The Red Series', 'Each value is the sum of the next two, each the last ÷ φ: 183, 113, 70, 43, 27, 16.5, 10.2 … (cm).', null],
              ['The Blue Series', 'Double the red series: 226, 140, 86, 53, 33, 20.4 …. Le Corbusier used the two scales to size rooms, furniture and façades.', null]
            ]
          };
        }
      });

      /* ================================ ISLAMIC ================================ */

      defPlate({
        id: 'khatam', cat: 'islamic8', name: 'Khatam: the Eight-Point Star', sub: 'Two squares in a circle; the starter of 8-fold design', fold: 8,
        ratio: '{8/2}', angle: '90° tips', variations: ['Khatam from two squares', 'Khatam with an inner {8/3} star', 'A field of khatams (the 4.8.8 grid)'],
        build(K, R, v) {
          const starPts = (c, rr) => { const rin = rr * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8), out = []; for (let i = 0; i < 8; i++) { out.push(add2(c, P2(rr, -Math.PI / 2 + i * TAU / 8)), add2(c, P2(rin, -Math.PI / 2 + (i + 0.5) * TAU / 8))); } return out; };
          const sq = (c, rr, rot) => [0, 1, 2, 3].map(i => add2(c, P2(rr, rot + i * TAU / 4)));
          if (v < 2) {
            const O = [0, 0], rin = R * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8);
            K.circle(0, O, R); for (let i = 0; i < 8; i++) { K.line(0, O, P2(R, -Math.PI / 2 + i * TAU / 8), { guide: true, faint: true, hide: 3 }); K.v(P2(R, -Math.PI / 2 + i * TAU / 8)); }
            K.path(1, sq(O, R, -Math.PI / 2), true, { guide: true, hide: 3 });
            K.path(2, sq(O, R, -Math.PI / 4), true, { guide: true, hide: 3 });
            const star = starPts(O, R); K.path(3, star, true); star.forEach(p => K.v(p));
            const octo = Array.from({ length: 8 }, (_, i) => P2(rin, -Math.PI / 2 + (i + 0.5) * TAU / 8));
            K.path(3, octo, true, { guide: true });
            K.fill(star, 'secondary');
            if (v === 1) { for (let i = 0; i < 8; i++) K.line(4, octo[i], octo[(i + 3) % 8]); const r3 = rin * Math.cos(3 * Math.PI / 8) / Math.cos(2 * Math.PI / 8), s3 = []; for (let i = 0; i < 8; i++) s3.push(octo[i], P2(r3, -Math.PI / 2 + (i + 1) * TAU / 8)); K.fill(s3, 'primary'); }
            else K.fill(octo, 'primary');
            return {
              ratio: v === 1 ? '{8/2} with {8/3}' : '{8/2}', angle: '90° tips',
              steps: [
                ['Circle & Eight Divisions', `Draw a circle of radius ${mm(R)}; divide it into eight with two diameters and their bisectors.`, [0, 0, R]],
                ['First Square', `Join the four points on the axes: a square of side ${mm(R * Math.SQRT2)}.`, null],
                ['Second Square', 'Join the four diagonal points: the same square turned 45°.', null],
                ['The Star', `Ink the outline of the two squares: the khatam, an eight-point star with right-angled tips. Its inner corners lie on a circle of radius ${mm(rin)}, the corners of the central octagon.`, [0, 0, rin]],
                [v === 1 ? 'Inner Star' : 'Colour', v === 1 ? 'Join every third corner of the octagon for an {8/3} star in the middle: the seed of the eight-point rosettes of zellij.' : 'Shade the star and the octagon. Repeated on a square grid, khatams leave cross-shaped gaps between them.', null]
              ]
            };
          }
          const rr = 0.42 * R, sp = 2 * rr, cs = [];
          for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) cs.push([i * sp, j * sp]);
          for (let i = -1; i <= 1; i++) { K.line(0, [i * sp, -1.5 * sp], [i * sp, 1.5 * sp], { guide: true, faint: true }).line(0, [-1.5 * sp, i * sp], [1.5 * sp, i * sp], { guide: true, faint: true }); }
          cs.forEach(c => { K.circle(1, c, rr, { guide: true, hide: 3 }).path(2, sq(c, rr, -Math.PI / 2), true, { guide: true, hide: 3 }).path(3, sq(c, rr, -Math.PI / 4), true, { guide: true, hide: 3 }); const st = starPts(c, rr); K.path(4, st, true).fill(st, 'secondary'); K.v(c); });
          for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const c = [(i - 0.5) * sp, (j - 0.5) * sp], d = rr * (1 - Math.cos(Math.PI / 4)) ; void d; K.point(4, c); }
          return {
            ratio: `stars ${mm(2 * rr)} apart`, angle: '90°',
            steps: [
              ['Square Grid', `Draw a square grid of centres ${mm(sp)} apart.`, null],
              ['Circles', `Round each centre draw a circle of radius ${mm(rr)}; neighbours touch.`, [0, 0, rr]],
              ['First Squares', 'Inscribe a square in each circle, corners on the grid lines.', null],
              ['Second Squares', 'Inscribe the second square, turned 45°.', null],
              ['Stars and Crosses', 'Ink each star outline. Neighbouring stars meet tip to tip; the gaps between four stars are the cross-shaped tiles of the 4.8.8 star-and-cross pattern.', null]
            ]
          };
        }
      });

      defPlate({
        id: 'sixteen-divisions', cat: 'islamic8', name: 'Sixteen Divisions & Their Stars', sub: 'Halving the circle four times: the net of 16-fold design', fold: 16,
        ratio: '{16/k}', angle: '22.5°', variations: ['{16/5} star', '{16/6} star with an {8/3}', '{16/7} star'],
        build(K, R, v) {
          const O = [0, 0], P = i => P2(R, -Math.PI / 2 + i * TAU / 16), k = [5, 6, 7][v];
          K.circle(0, O, R).line(0, P(0), P(8), { guide: true }).line(0, P(4), P(12), { guide: true });
          K.line(1, P(2), P(10), { guide: true }).line(1, P(6), P(14), { guide: true });
          for (let i = 0; i < 16; i++) { if (i % 2) K.line(2, O, P(i), { guide: true, faint: true, hide: 3 }); K.point(2, P(i)).v(P(i)); }
          [5, 6, 7].forEach(kk => { for (let i = 0; i < 16; i++) K.line(3, P(i), P(i + kk), { guide: true, faint: true, hide: 3 }); });
          for (let i = 0; i < 16; i++) K.line(4, P(i), P(i + k));
          const rin = R * Math.cos(Math.PI * k / 16) / Math.cos(Math.PI * (k - 1) / 16), star = []; for (let i = 0; i < 16; i++) star.push(P(i), P2(rin, -Math.PI / 2 + (i + 0.5) * TAU / 16));
          K.fill(star, 'secondary');
          if (v === 1) { const r8 = R * Math.cos(Math.PI * 6 / 16) / Math.cos(Math.PI / 16) * 0.98, Q = i => P2(r8, -Math.PI / 2 + i * TAU / 8); for (let i = 0; i < 8; i++) K.line(4, Q(i), Q(i + 3)); const r83 = r8 * Math.cos(3 * Math.PI / 8) / Math.cos(2 * Math.PI / 8), s8 = []; for (let i = 0; i < 8; i++) s8.push(Q(i), P2(r83, -Math.PI / 2 + (i + 0.5) * TAU / 8)); K.fill(s8, 'primary'); }
          return {
            ratio: `{16/${k}}`, angle: `${f1(180 - 360 * k / 16)}° tips`,
            steps: [
              ['Circle & Cross', `Draw a circle of radius ${mm(R)} and two diameters at right angles: four divisions.`, [0, 0, R]],
              ['Eight', 'Bisect the right angles with the compass: eight divisions.', null],
              ['Sixteen', `Bisect again: sixteen points, ${mm(2 * R * Math.sin(Math.PI / 16))} apart. This compass net is the starting point of 8- and 16-fold zellij design.`, null],
              ['The Net of Chords', 'Lightly join every fifth, sixth and seventh point: the lines of the net.', null],
              ['The Star', `Ink the {16/${k}} star: every ${ordinal(k)} point joined, tips of ${f1(180 - 360 * k / 16)}°.${v === 1 ? ' Inside it, an {8/3} star.' : ''}`, null]
            ]
          };
        }
      });

      // Custom tile sets for Hankin's method (edge length 1)
      const orient = pts => (area2(pts.map(p => [p.x, p.y])) < 0 ? pts.slice().reverse() : pts);
      const gamFor = n => Array.from({ length: n }, (_, k) => { const s = Math.sin((k + 1) * 12.9898 + n * 78.233) * 43758.5453; return 0.1 + 0.8 * (s - Math.floor(s)); });
      const MG_CACHE = {};
      const mgTiles = (n, reach) => { const key = n + ':' + reach; if (!MG_CACHE[key]) MG_CACHE[key] = GP_TILES.multigrid(n, gamFor(n), reach).tiles.map(t => ({ pts: orient(t.pts.map(p => ({ x: p[0], y: p[1] }))), cls: Math.min(2, t.cls - 1) })); return MG_CACHE[key]; };
      const dirGuides = (n, len) => { const out = [], m = n % 2 ? 2 * n : n * 2; for (let i = 0; i < m; i++) { const a = i * TAU / m; out.push({ type: 'line', x1: 0, y1: 0, x2: len * Math.cos(a), y2: len * Math.sin(a) }); } return out; };
      const mgMake = (n, perR, name, words, step1) => (coverMM, R) => {
        const edgeMM = R / perR, coverU = Math.min(coverMM / edgeMM + 2, 30), reach = Math.ceil(coverU / (n / 2) + 2);
        const tiles = mgTiles(n, reach).filter(t => { const c = ISLAMIC.centroid(t.pts); return Math.hypot(c.x, c.y) < coverU; });
        return { tiles, edgeMM, name, words, step1, guides: dirGuides(n, coverMM) };
      };
      const SPEC_CACHE = {};
      const spectreMake = (a, b, name, words) => (coverMM, R) => {
        const edgeMM = R / 7, coverU = Math.min(coverMM / edgeMM + 3, 80), depth = [3, 4].find(d => GP_TILES.spectreMiddle(d, a, b).room >= coverU) || 5; // enough levels to fill the view without a gap
        const raw = SPEC_CACHE[depth] || (SPEC_CACHE[depth] = GP_TILES.spectreTiles(depth));
        let tiles = raw.map(t => ({ pts: t.pts.map(p => { const q = GP_TILES.zToXY(p, a, b); return { x: q[0], y: q[1] }; }), cls: ((((t.T.k % 2) + 2) % 2) ^ t.T.f) ? 0 : 1 }));
        const [cx, cy] = GP_TILES.spectreMiddle(depth, a, b).at;
        tiles = tiles.map(t => ({ cls: t.cls, pts: orient(t.pts.map(p => ({ x: p.x - cx, y: p.y - cy }))) })).filter(t => { const c = ISLAMIC.centroid(t.pts); return Math.hypot(c.x, c.y) < coverU; });
        return { tiles, edgeMM, name, words, step1: ['The Spectre Patch', `Build a patch of the aperiodic ${name.split(' ')[0]} tiling by substitution (${depth} levels): each cluster of tiles is replaced by a larger cluster of the same shapes. It never repeats.`] };
      };
      const girihTile = (angles, at, rot) => {
        let p = [0, 0], hd = 0; const pts = [];
        angles.forEach(an => { pts.push(p); p = add2(p, P2(1, hd)); hd += (180 - an) * DEG; });
        const c = mul2(pts.reduce((s, q) => add2(s, q), [0, 0]), 1 / pts.length);
        return orient(pts.map(q => { const r = sub2(q, c), rr = [r[0] * Math.cos(rot) - r[1] * Math.sin(rot), r[0] * Math.sin(rot) + r[1] * Math.cos(rot)]; return { x: rr[0] + at[0], y: rr[1] + at[1] }; }));
      };
      const girihMake = () => (coverMM, R) => {
        const tiles = [
          { pts: girihTile(Array(10).fill(144), [-2.3, -1.0], 0), cls: 0 },
          { pts: girihTile(Array(5).fill(108), [1.1, -2.2], -Math.PI / 10), cls: 1 },
          { pts: girihTile([72, 108, 72, 108], [3.1, -0.4], Math.PI / 2), cls: 2 },
          { pts: girihTile([72, 144, 144, 72, 144, 144], [-1.6, 2.1], 0), cls: 1 },
          { pts: girihTile([72, 72, 216, 72, 72, 216], [1.7, 1.9], 0), cls: 2 }
        ];
        return { tiles, edgeMM: R / 4.4, name: 'The five girih tiles', words: 'a decagon, a pentagon, a rhombus, an elongated hexagon and a bow-tie, every edge the same length and every angle a multiple of 36°', step1: ['Five Tiles', 'Draw the five girih tiles of medieval Persian and Anatolian design: decagon, pentagon, rhombus, elongated hexagon and bow-tie. Every edge is the same length and every angle is a multiple of 36°, so they fit together in many ways.'] };
      };
      const extra = [
        { cat: 'islamic8', fold: 8, id: 'islamic-ammann-beenker', ratio: 'squares & 45° rhombs', name: 'Ammann–Beenker Star Patterns', sub: 'Eight-fold stars on a non-repeating tiling', th: [67.5, 45, 75],
          spec: { kind: 'custom', make: mgMake(4, 6, 'Ammann–Beenker tiling (de Bruijn multigrid, n = 4)', 'squares and 45° rhombs that never repeat', ['The Ammann–Beenker Tiling', 'Lay four families of parallel lines, 45° apart and slightly shifted; every crossing of two lines becomes one tile (de Bruijn’s multigrid). The result is squares and 45° rhombs in an eight-fold pattern that never repeats.']) } },
        { cat: 'islamic6', fold: 12, id: 'islamic-twelvefold', ratio: '30°, 60° & 90° rhombs', name: 'Twelve-Fold Quasi-Periodic Stars', sub: 'Hankin rays on a 12-fold rhomb tiling', th: [75, 60, 45],
          spec: { kind: 'custom', make: mgMake(6, 6, 'Twelve-fold rhomb tiling (multigrid, n = 6)', 'rhombs of 30°, 60° and 90° that never repeat', ['A Twelve-Fold Tiling', 'Lay six families of parallel lines, 30° apart; every crossing becomes a rhombus. The tiles are squares and 30° and 60° rhombs, with twelve-fold order but no repeat.']) } },
        { cat: 'complex', fold: 7, id: 'islamic-sevenfold', ratio: 'rhombs of 180°/7', name: 'Seven-Fold Quasi-Periodic Stars', sub: 'Hankin rays on a 14-fold rhomb tiling', th: [64.3, 77.1, 51.4],
          spec: { kind: 'custom', make: mgMake(7, 5, 'Seven-fold rhomb tiling (multigrid, n = 7)', 'three kinds of rhomb (angles multiples of 180°/7)', ['A Seven-Fold Tiling', 'Lay seven families of parallel lines, 360°/7 apart; every crossing becomes a rhombus. Seven-fold stars cannot repeat on any lattice, but this tiling holds them without gaps.']) } },
        { cat: 'complex', fold: 10, id: 'islamic-girih-tiles', ratio: 'five tiles, edges equal', name: 'The Five Girih Tiles', sub: 'Decagon, pentagon, rhombus, hexagon and bow-tie with their lines', th: [54, 72, 36], single: true,
          spec: { kind: 'custom', make: girihMake() } },
        { cat: 'complex', fold: 6, id: 'islamic-spectre', ratio: 'the Spectre (2023)', name: 'Spectre Star Patterns', sub: 'Hankin rays on the aperiodic monotile', th: [60, 45, 75],
          spec: { kind: 'custom', make: spectreMake(1, 1, 'Spectre tiling', 'one 14-sided tile (the Spectre), used without reflection') } },
        { cat: 'complex', fold: 6, id: 'islamic-hat', ratio: 'the Hat (2023)', name: 'Hat Star Patterns', sub: 'Hankin rays on the Hat monotile', th: [60, 45, 75],
          spec: { kind: 'custom', make: spectreMake(1, SQRT3, 'Hat tiling', 'one 13-sided tile (the Hat) and its mirror image') } }
      ];
      extra.forEach(def => PATTERNS.push(makeIslamicPlate(def, PATTERNS.length - 15)));
    }
