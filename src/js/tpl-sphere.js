    /**
     * V5.0 (plan 4.8): geometry on the sphere.
     *  298 Geodesic spheres and domes: an icosahedron split into smaller triangles and pushed out to the sphere, with a strut table.
     *  299 Map projections: nine projections, Tissot circles, and a great-circle route against a rhumb line.
     */
    (() => {
      const SPH_CAT = 'Maps & worldbuilding';
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const unit = p => { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; };

      /* ---------- geodesic sphere (class I, frequency f), one vertex at the top (y up) ---------- */
      const geoCache = {};
      function geodesic(f) {
        if (geoCache[f]) return geoCache[f];
        const t = PHI, base = [];
        [[0, 1, t], [0, 1, -t], [0, -1, t], [0, -1, -t]].forEach(p => { base.push(p, [p[1], p[2], p[0]], [p[2], p[0], p[1]]); });
        // turn so that the vertex (0, 1, φ) points straight up
        const th = Math.atan2(t, 1), ct = Math.cos(th), st = Math.sin(th);
        const B = base.map(p => unit([p[0], p[1] * ct + p[2] * st, -p[1] * st + p[2] * ct]));
        const edge = Math.min(...B.slice(1).map(p => Math.hypot(...sub(p, B[0]))));
        const tris = [];
        for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
          const ok = (a, b) => Math.abs(Math.hypot(...sub(B[a], B[b])) - edge) < 1e-6;
          if (ok(i, j) && ok(j, k) && ok(i, k)) tris.push([i, j, k]);
        }
        const V = [], map = new Map(), F = [];
        const add = p => { const q = unit(p), key = q.map(x => Math.round(x * 1e7)).join(','); if (!map.has(key)) { map.set(key, V.length); V.push(q); } return map.get(key); };
        tris.forEach(([a, b, c]) => {
          const A = B[a], Bb = B[b], C = B[c], P = (i, j) => [0, 1, 2].map(d => A[d] + (Bb[d] - A[d]) * i / f + (C[d] - A[d]) * j / f);
          for (let i = 0; i < f; i++) for (let j = 0; j < f - i; j++) {
            F.push([add(P(i, j)), add(P(i + 1, j)), add(P(i, j + 1))]);
            if (i + j < f - 1) F.push([add(P(i + 1, j)), add(P(i + 1, j + 1)), add(P(i, j + 1))]);
          }
        });
        F.forEach((t3, n) => { const [a, b, c] = t3.map(i => V[i]); if (dot(cross(sub(b, a), sub(c, a)), a) < 0) F[n] = [t3[0], t3[2], t3[1]]; });
        return (geoCache[f] = { V, F });
      }
      function edgesOf(F) {
        const E = new Map();
        F.forEach((f, fi) => f.forEach((a, i) => { const b = f[(i + 1) % f.length], key = a < b ? a + ',' + b : b + ',' + a; if (!E.has(key)) E.set(key, { a: Math.min(a, b), b: Math.max(a, b), f: [] }); E.get(key).f.push(fi); }));
        return [...E.values()];
      }
      const STRUT_COL = ['#c0504d', '#4f81bd', '#9bbb59', '#8064a2', '#f79646', '#4bacc6', '#7f6000', '#d16fa8', '#2e7d32', '#5d4037', '#1565c0', '#ad1457'];

      defTemplate(298, 'geodesic-dome', 'Geodesic spheres and domes', SPH_CAT,
        'An icosahedron with each face split into smaller triangles and pushed out onto the sphere (class I geodesic). Struts of the same length share a letter and a colour; the table gives each length for your radius.',
        [pInt('freq', 'Frequency (splits per icosahedron edge)', 3, 1, 8), pSel('shape', 'Shape', 'dome', [['sphere', 'Whole sphere'], ['dome', 'Dome: the faces above the equator']]),
          pDeg('yaw', 'Turn', 20, -180, 180, 1), pDeg('pitch', 'Tilt (+ seen from above)', 18, -80, 80, 1), pBool('hidden', 'Hidden struts dashed', true),
          pBool('colour', 'Colour struts by length', true), pBool('table', 'Strut table', true), pNum('radius', 'Radius for the table', 3, 0.01, 10000, 0.01), pText('runit', 'Its unit', 'm'), pW('w', 'Line weight', 0.35)],
        (g, P, A) => {
          const G = geodesic(P.freq), keep = P.shape === 'dome' ? G.F.filter(f => (G.V[f[0]][1] + G.V[f[1]][1] + G.V[f[2]][1]) / 3 > -1e-9) : G.F;
          const E = edgesOf(keep), used = new Set(); keep.forEach(f => f.forEach(i => used.add(i)));
          const lens = []; E.forEach(e => { e.L = Math.hypot(...sub(G.V[e.a], G.V[e.b])); let k = lens.findIndex(l => Math.abs(l - e.L) < 1e-6); if (k < 0) { lens.push(e.L); } });
          lens.sort((a, b) => a - b); E.forEach(e => { e.k = lens.findIndex(l => Math.abs(l - e.L) < 1e-6); });
          // layout: view on top, table below
          const rows = lens.length, tableH = P.table ? Math.min(A.h * 0.45, 14 + rows * 5.2) : 0;
          const vh = A.h - tableH - (P.table ? 4 : 0);
          const yw = P.yaw * DEG, pt = P.pitch * DEG, cyw = Math.cos(yw), syw = Math.sin(yw), cp = Math.cos(pt), sp = Math.sin(pt), D = 7;
          const rot = p => { const x = p[0] * cyw + p[2] * syw, z = -p[0] * syw + p[2] * cyw; return [x, p[1] * cp - z * sp, p[1] * sp + z * cp]; };
          const Q = G.V.map(rot), S0 = Q.map(q => { const k = D / (D - q[2]); return [q[0] * k, -q[1] * k]; }), U = [...used].map(i => S0[i]);
          const bx0 = Math.min(...U.map(p => p[0])), bx1 = Math.max(...U.map(p => p[0])), by0 = Math.min(...U.map(p => p[1])), by1 = Math.max(...U.map(p => p[1]));
          const R = 0.94 * Math.min(A.w / (bx1 - bx0), vh / (by1 - by0)), cx = A.x + A.w / 2 - (bx0 + bx1) / 2 * R, cy = A.y + 2 - by0 * R, bottom = A.y + 2 + (by1 - by0) * R;
          const S = S0.map(p => [cx + p[0] * R, cy + p[1] * R]);
          const front = keep.map(f => { const [a, b, c] = f.map(i => Q[i]); return dot(cross(sub(b, a), sub(c, a)), sub([0, 0, D], a)) > 0; });
          const W = P.w, col = e => P.colour ? STRUT_COL[e.k % STRUT_COL.length] : P.ink2;
          g.layer('Hidden struts', () => { if (P.hidden) E.forEach(e => { if (!e.f.some(i => front[i])) g.line(S[e.a][0], S[e.a][1], S[e.b][0], S[e.b][1], { c: col(e), w: W * 0.5, dash: [0.8, 0.8], a: 0.5 }); }); });
          g.layer('Struts', () => E.forEach(e => { if (e.f.some(i => front[i])) g.line(S[e.a][0], S[e.a][1], S[e.b][0], S[e.b][1], { c: col(e), w: W, cap: 'round' }); }));
          g.layer('Hubs', () => g.dots([...used].filter(i => Q[i][2] > 1 / D - 0.05 || !P.hidden).map(i => S[i]), W * 0.9, P.ink2));
          if (P.table) g.layer('Strut table', () => {
            const ty = Math.min(A.y + vh + 4, bottom + 8), cols = [A.x, A.x + A.w * 0.14, A.x + A.w * 0.42, A.x + A.w * 0.7];
            const hubs = used.size, faces = keep.length, rr = P.radius;
            g.text(`${P.freq}V ${P.shape === 'dome' ? 'dome' : 'sphere'}: ${hubs} hubs, ${E.length} struts, ${faces} triangles. Radius ${rr} ${P.runit}.`, A.x, ty + 3, { size: 3, bold: true });
            const hy = ty + 9;
            [['Strut', 0], ['Chord factor', 1], [`Length (${P.runit})`, 2], ['How many', 3]].forEach(([t, i]) => g.text(t, cols[i], hy, { size: 2.6, bold: true }));
            g.line(A.x, hy + 1.2, A.x + A.w, hy + 1.2, { w: 0.15 });
            lens.forEach((L, i) => {
              const y = hy + 5.2 * (i + 1), n = E.filter(e => e.k === i).length;
              g.line(cols[0], y - 1, cols[0] + 6, y - 1, { c: P.colour ? STRUT_COL[i % STRUT_COL.length] : P.ink2, w: 0.8 });
              g.text(String.fromCharCode(65 + i), cols[0] + 8, y, { size: 2.6, bold: true });
              g.text(L.toFixed(5), cols[1], y, { size: 2.6 });
              g.text((L * rr).toFixed(rr * L >= 100 ? 1 : 3), cols[2], y, { size: 2.6 });
              g.text(String(n), cols[3], y, { size: 2.6 });
            });
            g.text('Length = chord factor × radius. The factors are for hub centres; take off the hub allowance before cutting.', A.x, hy + 5.2 * (rows + 1) + 1, { size: 2.2, c: P.ink, italic: true });
          });
          return `${P.freq}V ${P.shape === 'dome' ? 'dome' : 'sphere'}: ${lens.length} strut length${lens.length > 1 ? 's' : ''}, ${E.length} struts, ${used.size} hubs.`;
        });

      /* ---------- map projections ---------- */
      const ROB_X = [1, 0.9986, 0.9954, 0.99, 0.9822, 0.973, 0.96, 0.9427, 0.9216, 0.8962, 0.8679, 0.835, 0.7986, 0.7597, 0.7186, 0.6732, 0.6213, 0.5722, 0.5322];
      const ROB_Y = [0, 0.062, 0.124, 0.186, 0.248, 0.31, 0.372, 0.434, 0.4958, 0.5571, 0.6176, 0.6769, 0.7346, 0.7903, 0.8435, 0.8936, 0.9394, 0.9761, 1];
      const robin = (tab, a) => { const x = Math.min(17.999, Math.abs(a) / 5), i = Math.floor(x), f = x - i; return tab[i] + (tab[i + 1] - tab[i]) * f; };
      const AZ = { ortho: { lim: 90, k: c => 1 }, azeq: { lim: 179, k: c => c < 1e-9 ? 1 : c / Math.sin(c) }, stereo: { lim: 120, k: c => 2 / (1 + Math.cos(c)) }, gnomonic: { lim: 60, k: c => 1 / Math.cos(c) } };
      const PROJ_OPTS = [['equirect', 'Equirectangular (plate carrée)'], ['mercator', 'Mercator (true angles)'], ['lambert', 'Lambert cylindrical equal-area'], ['sinusoidal', 'Sinusoidal (equal-area)'],
        ['mollweide', 'Mollweide (equal-area)'], ['robinson', 'Robinson (compromise)'], ['ortho', 'Orthographic (the globe from far away)'], ['azeq', 'Azimuthal equidistant'], ['stereo', 'Stereographic (circles stay circles)'], ['gnomonic', 'Gnomonic (great circles are straight)']];
      function makeProj(P) {
        const id = P.proj, l0 = P.lon0 * DEG, f0 = P.lat0 * DEG, wrap = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
        if (AZ[id]) {
          const az = AZ[id], lim = az.lim * DEG, s0 = Math.sin(f0), c0 = Math.cos(f0);
          return {
            az: true, rho: az.k(lim) * Math.sin(lim) || lim,
            f(lam, phi) {
              const dl = lam - l0, cc = s0 * Math.sin(phi) + c0 * Math.cos(phi) * Math.cos(dl), c = Math.acos(Math.max(-1, Math.min(1, cc)));
              if (c > lim + 1e-9) return null;
              const k = az.k(c); return [k * Math.cos(phi) * Math.sin(dl), k * (c0 * Math.sin(phi) - s0 * Math.cos(phi) * Math.cos(dl))];
            }
          };
        }
        const maxLat = id === 'mercator' ? 80 * DEG : Math.PI / 2;
        const cyl = {
          equirect: (l, p) => [l, p], mercator: (l, p) => [l, Math.log(Math.tan(Math.PI / 4 + p / 2))], lambert: (l, p) => [l, Math.sin(p)], sinusoidal: (l, p) => [l * Math.cos(p), p],
          mollweide: (l, p) => { let t = p; if (Math.abs(p) < Math.PI / 2 - 1e-9) { for (let i = 0; i < 30; i++) { const d = (2 * t + Math.sin(2 * t) - Math.PI * Math.sin(p)) / (2 + 2 * Math.cos(2 * t)); t -= d; if (Math.abs(d) < 1e-10) break; } } else t = p; return [2 * Math.SQRT2 / Math.PI * l * Math.cos(t), Math.SQRT2 * Math.sin(t)]; },
          robinson: (l, p) => [0.8487 * robin(ROB_X, p / DEG) * l, 1.3523 * Math.sign(p) * robin(ROB_Y, p / DEG)]
        }[id];
        return { az: false, maxLat, f: (lam, phi) => Math.abs(phi) > maxLat + 1e-9 ? null : cyl(wrap(lam - l0), phi) };
      }
      function dest(phi, lam, brg, d) { const p2 = Math.asin(Math.sin(phi) * Math.cos(d) + Math.cos(phi) * Math.sin(d) * Math.cos(brg)); return [p2, lam + Math.atan2(Math.sin(brg) * Math.sin(d) * Math.cos(phi), Math.cos(d) - Math.sin(phi) * Math.sin(p2))]; }

      defTemplate(299, 'map-projections', 'Map projections, Tissot circles and routes', SPH_CAT,
        'The same latitude and longitude lines in ten projections. Tissot circles, equal small circles on the globe, show how each projection stretches area and shape; a great circle (shortest route) is drawn against a rhumb line (constant compass bearing).',
        [pSel('proj', 'Projection', 'mollweide', PROJ_OPTS), pSel('step', 'Line spacing', '15', [['10', '10°'], ['15', '15°'], ['20', '20°'], ['30', '30°']]),
          pDeg('lon0', 'Centre longitude', 0, -180, 180, 1), pDeg('lat0', 'Centre latitude (globe and azimuthal views)', 30, -90, 90, 1),
          pBool('tissot', 'Tissot circles', true), pBool('route', 'Great circle and rhumb line', true),
          pDeg('aLat', 'Route start: latitude', 51.5, -89, 89, 0.1), pDeg('aLon', 'Route start: longitude', -0.1, -180, 180, 0.1), pDeg('bLat', 'Route end: latitude', 35.7, -89, 89, 0.1), pDeg('bLon', 'Route end: longitude', 139.7, -180, 180, 0.1),
          pBool('labels', 'Degree labels', true), pW('w', 'Line weight', 0.3)],
        (g, P, A) => {
          const pr = makeProj(P), step = +P.step * DEG, W = P.w, lines = [];
          const run = (fn, n) => { const out = []; let cur = []; for (let i = 0; i <= n; i++) { const p = fn(i / n); if (!p) { if (cur.length > 1) out.push(cur); cur = []; continue; } if (cur.length && Math.hypot(p[0] - cur[cur.length - 1][0], p[1] - cur[cur.length - 1][1]) > 0.6) { if (cur.length > 1) out.push(cur); cur = []; } cur.push(p); } if (cur.length > 1) out.push(cur); return out; };
          const mer = [], par = [];
          for (let lam = -Math.PI; lam < Math.PI - 1e-9; lam += step) mer.push({ v: lam, segs: run(t => pr.f(lam, -Math.PI / 2 + Math.PI * t), 360) });
          for (let phi = -Math.PI / 2 + step; phi < Math.PI / 2 - 1e-9; phi += step) par.push({ v: phi, segs: run(t => pr.f(-Math.PI + TAU * t, phi), 720) });
          // the map edge
          let edge = [];
          if (pr.az) edge = [Array.from({ length: 181 }, (_, i) => [pr.rho * Math.cos(i * TAU / 180), pr.rho * Math.sin(i * TAU / 180)])];
          else {
            const e1 = run(t => pr.f(P.lon0 * DEG - Math.PI + 1e-7, -pr.maxLat + 2 * pr.maxLat * t), 360), e2 = run(t => pr.f(P.lon0 * DEG + Math.PI - 1e-7, -pr.maxLat + 2 * pr.maxLat * t), 360);
            const top = run(t => pr.f(-Math.PI + TAU * t, pr.maxLat), 720), bot = run(t => pr.f(-Math.PI + TAU * t, -pr.maxLat), 720);
            edge = e1.concat(e2, top, bot);
          }
          // fit to the page
          const all = edge.flat().concat(mer.flatMap(m => m.segs.flat()), par.flatMap(p => p.segs.flat()));
          let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; all.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
          const legendH = P.route || P.tissot ? 12 : 0, padL = P.labels ? 8 : 0, padB = P.labels ? 6 : 0;
          const s = Math.min((A.w - 2 * padL) / (x1 - x0), (A.h - legendH - padB - 4) / (y1 - y0)), ox = A.x + A.w / 2 - (x0 + x1) / 2 * s, oy = A.y + 2 + (A.h - legendH - padB - 4) / 2 + (y0 + y1) / 2 * s;
          const T = p => [ox + p[0] * s, oy - p[1] * s], TS = segs => segs.map(sg => sg.map(T));
          const isMajor = v => Math.abs(v) < 1e-9;
          g.layer('Graticule', () => {
            mer.forEach(m => TS(m.segs).forEach(sg => g.poly(sg, isMajor(m.v) ? { c: '#c0504d', w: W } : { c: P.ink, w: W * 0.6 })));
            par.forEach(p => TS(p.segs).forEach(sg => g.poly(sg, isMajor(p.v) ? { c: '#c0504d', w: W } : { c: P.ink, w: W * 0.6 })));
            [23.44, -23.44, 66.56, -66.56].forEach(d => run(t => pr.f(-Math.PI + TAU * t, d * DEG), 720).forEach(sg => g.poly(sg.map(T), { c: P.ink, w: W * 0.5, dash: [1, 1], a: 0.7 })));
          });
          g.layer('Map edge', () => edge.forEach(sg => g.poly(sg.map(T), { c: P.ink2, w: W * 1.4 })));
          if (P.tissot) g.layer('Tissot circles', () => {
            for (let phi = -60; phi <= 60; phi += 30) for (let lam = -150; lam <= 180; lam += 30) {
              const pts = []; let ok = true;
              for (let i = 0; i <= 36 && ok; i++) { const d = dest(phi * DEG, lam * DEG, i * TAU / 36, 5 * DEG), q = pr.f(d[1], d[0]); if (!q) ok = false; else pts.push(T(q)); }
              if (ok && pts.every((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) < 0.3 * s)) g.poly(pts, { c: '#7f6000', w: W * 0.6 }, true, '#f1c232');
            }
          });
          const route = {};
          if (P.route) g.layer('Routes', () => {
            const a = [P.aLat * DEG, P.aLon * DEG], b = [P.bLat * DEG, P.bLon * DEG], v = p => [Math.cos(p[0]) * Math.cos(p[1]), Math.cos(p[0]) * Math.sin(p[1]), Math.sin(p[0])];
            const va = v(a), vb = v(b), om = Math.acos(Math.max(-1, Math.min(1, dot(va, vb))));
            const gc = run(t => { if (om < 1e-9) return pr.f(a[1], a[0]); const k1 = Math.sin((1 - t) * om) / Math.sin(om), k2 = Math.sin(t * om) / Math.sin(om), q = [0, 1, 2].map(i => k1 * va[i] + k2 * vb[i]); return pr.f(Math.atan2(q[1], q[0]), Math.asin(Math.max(-1, Math.min(1, q[2])))); }, 400);
            const my = p => Math.log(Math.tan(Math.PI / 4 + Math.max(-1.55, Math.min(1.55, p)) / 2)); let dl = b[1] - a[1]; if (dl > Math.PI) dl -= TAU; if (dl < -Math.PI) dl += TAU;
            const y1r = my(a[0]), y2r = my(b[0]), rh = run(t => pr.f(a[1] + dl * t, 2 * Math.atan(Math.exp(y1r + (y2r - y1r) * t)) - Math.PI / 2), 400);
            rh.forEach(sg => g.poly(sg.map(T), { c: '#4f81bd', w: W * 2, dash: [2, 1.2] }));
            gc.forEach(sg => g.poly(sg.map(T), { c: '#c0504d', w: W * 2.2, cap: 'round' }));
            const pa = pr.f(a[1], a[0]), pb = pr.f(b[1], b[0]); g.dots([pa, pb].filter(Boolean).map(T), W * 2.4, P.ink2);
            const km = om * 6371, dRh = (() => { const dpsi = y2r - y1r, dphi = b[0] - a[0], q = Math.abs(dpsi) > 1e-12 ? dphi / dpsi : Math.cos(a[0]); return Math.hypot(dphi, q * dl) * 6371; })();
            route.txt = `Great circle ${Math.round(km).toLocaleString()} km (red); rhumb line ${Math.round(dRh).toLocaleString()} km (blue, dashed).`;
          });
          if (P.labels) g.layer('Labels', () => {
            par.forEach(p => { const pts = p.segs.flat(); if (!pts.length) return; const q = T(pts.reduce((m, r) => r[0] < m[0] ? r : m)); const d = Math.round(p.v / DEG); g.text(`${Math.abs(d)}°${d > 0 ? 'N' : d < 0 ? 'S' : ''}`, q[0] - 1, q[1], { size: 2, align: 'right', base: 'middle', c: P.ink }); });
            mer.forEach(m => { const e = pr.f(m.v, 0); if (!e) return; const q = T(e); const d = Math.round(m.v / DEG); g.text(`${Math.abs(d)}°${d > 0 ? 'E' : d < 0 ? 'W' : ''}`, q[0] + 0.6, q[1] + 2.6, { size: 1.8, c: P.ink }); });
          });
          const ly = Math.min(A.y + A.h - legendH + 5, oy - y0 * s + padB + 6), name = PROJ_OPTS.find(o => o[0] === P.proj)[1];
          if (legendH) g.text(I18N.mark([P.tissot ? TX('Yellow: Tissot circles, all the same size on the globe.') : '', P.route ? TX(route.txt || '') : ''].filter(Boolean).join(' ')), A.x, ly, { size: 2.4, c: P.textCol });
          g.text('Red: the equator and the prime meridian (0°). Dashed: the tropics and polar circles.', A.x, ly + 4, { size: 2.2, c: P.ink, italic: true });
          return `${name}${pr.az ? `, centred on ${P.lat0}°, ${P.lon0}°` : ''}.`;
        });
    })();
