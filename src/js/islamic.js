    /**
     * ============================================================================
     * ISLAMIC PATTERN ENGINE — Hankin's "polygons in contact" method
     * ----------------------------------------------------------------------------
     * 1. Build a real edge-to-edge tiling (Archimedean, Laves dual, rosette patch
     *    or Penrose).
     * 2. From the midpoint of every edge cast two rays into each tile at the
     *    contact angle θ. Each ray stops where it meets its partner from the
     *    neighbouring edge. An optional offset δ starts the two rays apart so
     *    they cross just inside the tile.
     * 3. The rays form continuous strands; over-under alternates at every
     *    crossing (see weave rule below).
     * All tiling work is done with edge length 1 and scaled to mm at the end.
     * ============================================================================
     */
    const ISLAMIC = (() => {
      const V = (x, y) => ({ x, y });
      const add = (a, b) => V(a.x + b.x, a.y + b.y);
      const sub = (a, b) => V(a.x - b.x, a.y - b.y);
      const mul = (a, s) => V(a.x * s, a.y * s);
      const len = a => Math.hypot(a.x, a.y);
      const cross = (a, b) => a.x * b.y - a.y * b.x;
      const key = p => `${Math.round(p.x * 1e4)},${Math.round(p.y * 1e4)}`;
      const R3 = Math.sqrt(3);

      function regPoly(cx, cy, n, R, startDeg) {
        const pts = [];
        for (let i = 0; i < n; i++) {
          const a = (startDeg + 360 * i / n) * DEG;
          pts.push(V(cx + R * Math.cos(a), cy + R * Math.sin(a)));
        }
        return pts;
      }
      function centroid(poly) {
        let x = 0, y = 0;
        poly.forEach(p => { x += p.x; y += p.y; });
        return V(x / poly.length, y / poly.length);
      }
      function signedArea(poly) {
        let s = 0;
        for (let i = 0; i < poly.length; i++) {
          const a = poly[i], b = poly[(i + 1) % poly.length];
          s += a.x * b.y - b.x * a.y;
        }
        return s / 2;
      }
      const ccw = poly => (signedArea(poly) > 0 ? poly : poly.slice().reverse());
      function pointInPoly(poly, p) {
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const a = poly[i], b = poly[j];
          if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
        }
        return inside;
      }
      function distToSeg(p, a, b) {
        const ab = sub(b, a), t = Math.max(0, Math.min(1, ((p.x - a.x) * ab.x + (p.y - a.y) * ab.y) / (ab.x * ab.x + ab.y * ab.y || 1)));
        return len(sub(p, add(a, mul(ab, t))));
      }
      function insideOrOn(poly, p, tol) {
        if (pointInPoly(poly, p)) return true;
        for (let i = 0; i < poly.length; i++) if (distToSeg(p, poly[i], poly[(i + 1) % poly.length]) < tol) return true;
        return false;
      }
      function rayHit(p, d, q, e) {
        // p + t d = q + u e
        const den = cross(d, e);
        if (Math.abs(den) < 1e-12) return null;
        const w = sub(q, p);
        return { t: cross(w, e) / den, u: cross(w, d) / den };
      }

      /* ---------------- Archimedean tilings (edge = 1) ---------------- */
      const R8 = 1 / (2 * Math.sin(22.5 * DEG));
      const W8 = 1 + Math.SQRT2;
      const A12 = (2 + R3) / 2;                 // dodecagon apothem
      const R12 = 1 / (2 * Math.sin(15 * DEG)); // dodecagon circumradius
      const D4612 = 3 + R3;
      const D3464 = 1 + R3;
      const SNUB4 = Math.sqrt(2 + R3);
      const SNUB6 = Math.sqrt(7);
      const SNUB6_ROT = Math.atan(R3 / 5) / DEG;

      const sq3 = (d, phi) => regPoly((d / 2) * Math.cos(phi * DEG), (d / 2) * Math.sin(phi * DEG), 4, Math.SQRT1_2, phi + 45);

      const TILINGS = {
        '4.4.4.4': {
          name: 'Square tiling 4⁴', tiles: 'squares', T1: V(1, 0), T2: V(0, 1),
          protos: () => [regPoly(0, 0, 4, Math.SQRT1_2, 45)]
        },
        '6.6.6': {
          name: 'Hexagonal tiling 6³', tiles: 'regular hexagons', T1: V(R3, 0), T2: V(R3 / 2, 1.5),
          protos: () => [regPoly(0, 0, 6, 1, 30)]
        },
        '3.3.3.3.3.3': {
          name: 'Triangular tiling 3⁶', tiles: 'equilateral triangles', T1: V(1, 0), T2: V(0.5, R3 / 2),
          protos: () => [[V(0, 0), V(1, 0), V(0.5, R3 / 2)], [V(1, 0), V(1.5, R3 / 2), V(0.5, R3 / 2)]]
        },
        '3.6.3.6': {
          name: 'Trihexagonal tiling 3.6.3.6', tiles: 'hexagons and triangles', T1: V(2, 0), T2: V(1, R3),
          protos: () => [regPoly(0, 0, 6, 1, 0),
            [V(1, 0), V(1.5, R3 / 2), V(0.5, R3 / 2)],
            [V(0.5, R3 / 2), V(0, R3), V(-0.5, R3 / 2)]]
        },
        '4.8.8': {
          name: 'Truncated square tiling 4.8.8', tiles: 'octagons and squares', T1: V(W8, 0), T2: V(0, W8),
          protos: () => [regPoly(0, 0, 8, R8, 22.5), regPoly(W8 / 2, W8 / 2, 4, Math.SQRT1_2, 0)]
        },
        '3.12.12': {
          name: 'Truncated hexagonal tiling 3.12.12', tiles: 'dodecagons and triangles', T1: V(2 * A12, 0), T2: V(A12, R3 * A12),
          protos: () => [regPoly(0, 0, 12, R12, 15)], fillTri: true
        },
        '4.6.12': {
          name: 'Truncated trihexagonal tiling 4.6.12', tiles: 'dodecagons, hexagons and squares', T1: V(D4612, 0), T2: V(D4612 / 2, D4612 * R3 / 2),
          protos: () => [regPoly(0, 0, 12, R12, 15), sq3(D4612, 0), sq3(D4612, 60), sq3(D4612, 120),
            regPoly((D4612 / R3) * Math.cos(30 * DEG), (D4612 / R3) * Math.sin(30 * DEG), 6, 1, 0),
            regPoly((D4612 / R3) * Math.cos(-30 * DEG), (D4612 / R3) * Math.sin(-30 * DEG), 6, 1, 0)]
        },
        '3.4.6.4': {
          name: 'Rhombitrihexagonal tiling 3.4.6.4', tiles: 'hexagons, squares and triangles', T1: V(D3464, 0), T2: V(D3464 / 2, D3464 * R3 / 2),
          protos: () => [regPoly(0, 0, 6, 1, 30), sq3(D3464, 0), sq3(D3464, 60), sq3(D3464, 120)], fillTri: true
        },
        '3.3.3.4.4': {
          name: 'Elongated triangular tiling 3.3.3.4.4', tiles: 'squares and triangles', T1: V(1, 0), T2: V(0.5, 1 + R3 / 2),
          protos: () => [[V(-0.5, -0.5), V(0.5, -0.5), V(0.5, 0.5), V(-0.5, 0.5)]], fillTri: true
        },
        '3.3.4.3.4': {
          name: 'Snub square tiling 3.3.4.3.4', tiles: 'squares and triangles', T1: V(SNUB4, 0), T2: V(0, SNUB4),
          protos: () => [regPoly(0, 0, 4, Math.SQRT1_2, 120), regPoly(SNUB4 / 2, SNUB4 / 2, 4, Math.SQRT1_2, -30)], fillTri: true
        },
        '3.3.3.3.6': {
          name: 'Snub hexagonal tiling 3.3.3.3.6', tiles: 'hexagons and triangles', T1: V(SNUB6, 0), T2: V(SNUB6 / 2, SNUB6 * R3 / 2),
          protos: () => [regPoly(0, 0, 6, 1, SNUB6_ROT)], fillTri: true
        }
      };

      function latticeTiles(def, coverR) {
        const { T1, T2 } = def;
        const det = T1.x * T2.y - T1.y * T2.x;
        // rows of the inverse basis give bounds on the lattice coefficients
        const mMax = Math.ceil(coverR * Math.hypot(T2.y, T2.x) / Math.abs(det)) + 2;
        const nMax = Math.ceil(coverR * Math.hypot(T1.y, T1.x) / Math.abs(det)) + 2;
        const protos = def.protos();
        const tiles = [];
        for (let m = -mMax; m <= mMax; m++) {
          for (let n = -nMax; n <= nMax; n++) {
            const off = V(m * T1.x + n * T2.x, m * T1.y + n * T2.y);
            protos.forEach(pr => {
              const poly = pr.map(p => add(p, off));
              const c = centroid(poly);
              if (len(c) <= coverR) tiles.push(poly);
            });
          }
        }
        if (def.fillTri) fillTriangles(tiles, coverR);
        return tiles.map(ccw);
      }

      // Every three tile vertices at mutual distance 1 that are not covered by a tile form a triangle
      function fillTriangles(tiles, coverR) {
        const verts = new Map();
        tiles.forEach(t => t.forEach(p => { const k = key(p); if (!verts.has(k)) verts.set(k, p); }));
        const grid = new Map();
        const gk = (x, y) => `${Math.floor(x)},${Math.floor(y)}`;
        verts.forEach(p => {
          const k = gk(p.x, p.y);
          if (!grid.has(k)) grid.set(k, []);
          grid.get(k).push(p);
        });
        const near = (p, r) => {
          const out = [];
          for (let gx = Math.floor(p.x - r); gx <= Math.floor(p.x + r); gx++)
            for (let gy = Math.floor(p.y - r); gy <= Math.floor(p.y + r); gy++)
              (grid.get(`${gx},${gy}`) || []).forEach(q => out.push(q));
          return out;
        };
        const tileGrid = new Map();
        tiles.forEach(t => {
          const c = centroid(t), k = gk(c.x / 3, c.y / 3);
          if (!tileGrid.has(k)) tileGrid.set(k, []);
          tileGrid.get(k).push(t);
        });
        const covered = c => {
          for (let gx = Math.floor(c.x / 3) - 1; gx <= Math.floor(c.x / 3) + 1; gx++)
            for (let gy = Math.floor(c.y / 3) - 1; gy <= Math.floor(c.y / 3) + 1; gy++)
              for (const t of (tileGrid.get(`${gx},${gy}`) || [])) if (pointInPoly(t, c)) return true;
          return false;
        };
        const seen = new Set();
        const unit = (a, b) => Math.abs(len(sub(a, b)) - 1) < 1e-6;
        verts.forEach(v => {
          const nb = near(v, 1.01).filter(q => unit(v, q));
          for (let i = 0; i < nb.length; i++) {
            for (let j = i + 1; j < nb.length; j++) {
              if (!unit(nb[i], nb[j])) continue;
              const tri = [v, nb[i], nb[j]];
              const k = tri.map(key).sort().join('|');
              if (seen.has(k)) continue;
              seen.add(k);
              const c = centroid(tri);
              if (len(c) > coverR || covered(c)) continue;
              tiles.push(tri);
            }
          }
        });
      }

      // Laves dual: one polygon per interior vertex, through the centres of the tiles around it
      function dualTiles(tiles, coverR) {
        const vmap = new Map();
        tiles.forEach((t, ti) => {
          t.forEach((p, i) => {
            const k = key(p);
            if (!vmap.has(k)) vmap.set(k, { p, around: [], angle: 0 });
            const rec = vmap.get(k);
            const a = sub(t[(i + t.length - 1) % t.length], p), b = sub(t[(i + 1) % t.length], p);
            rec.angle += Math.acos(Math.max(-1, Math.min(1, (a.x * b.x + a.y * b.y) / (len(a) * len(b)))));
            rec.around.push(ti);
          });
        });
        const out = [];
        vmap.forEach(rec => {
          if (Math.abs(rec.angle - TAU) > 1e-4 || len(rec.p) > coverR) return;
          const cs = rec.around.map(ti => centroid(tiles[ti]));
          cs.sort((a, b) => Math.atan2(a.y - rec.p.y, a.x - rec.p.x) - Math.atan2(b.y - rec.p.y, b.x - rec.p.x));
          out.push(ccw(cs));
        });
        return out;
      }

      /* ---------------- Rosette patch (N ≥ 7) ---------------- */
      function rosettePatch(N) {
        const s = 1, a = s / (2 * Math.sin(Math.PI / N));
        const ang = i => (i * 360 / N - 90) * DEG;
        const Vv = i => V(a * Math.cos(ang(i)), a * Math.sin(ang(i)));
        const Wv = i => V((a + s) * Math.cos(ang(i)), (a + s) * Math.sin(ang(i)));
        const sinH = Math.sin(Math.PI / N), cosH = Math.cos(Math.PI / N);
        const rho = (a + s) * cosH + Math.sqrt(Math.max(0, s * s - (a + s) * (a + s) * sinH * sinH));
        const Av = i => V(rho * Math.cos(ang(i) + Math.PI / N), rho * Math.sin(ang(i) + Math.PI / N));
        const tiles = [];
        const centre = [];
        for (let i = 0; i < N; i++) centre.push(Vv(i));
        tiles.push(ccw(centre));
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N;
          tiles.push(ccw([Vv(i), Vv(j), Wv(j), Av(i), Wv(i)]));
        }
        return { tiles, outerR: rho, innerR: a };
      }

      /* ---------------- Penrose tilings by Robinson-triangle subdivision ---------------- */
      function penroseTriangles(kind, depth, W) {
        const rect = (r, a) => V(r * Math.cos(a), r * Math.sin(a));
        let tris = [];
        for (let i = 0; i < 10; i++) {
          let B = rect(W, (2 * i - 1) * Math.PI / 10), C = rect(W, (2 * i + 1) * Math.PI / 10);
          if (i % 2 === 0) { const t = B; B = C; C = t; }
          if (kind === 'P3') tris.push([0, V(0, 0), B, C]);
          else tris.push([0, B, V(0, 0), C]); // P2: half-kites with the wheel centre at B
        }
        const lerp = (p, q, f) => add(p, mul(sub(q, p), f));
        for (let d = 0; d < depth; d++) {
          const out = [];
          tris.forEach(([c, A, B, C]) => {
            if (kind === 'P3') {
              if (c === 0) {
                const P = lerp(A, B, 1 / PHI);
                out.push([0, C, P, B], [1, P, C, A]);
              } else {
                const Q = lerp(B, A, 1 / PHI), Rr = lerp(B, C, 1 / PHI);
                out.push([1, Rr, C, A], [1, Q, Rr, B], [0, Rr, Q, A]);
              }
            } else {
              if (c === 0) {
                const Q = lerp(A, B, 1 / PHI), Rr = lerp(B, C, 1 / PHI);
                out.push([1, Rr, Q, B], [0, Q, A, Rr], [0, C, A, Rr]);
              } else {
                const P = lerp(C, A, 1 / PHI);
                out.push([1, B, P, A], [0, P, C, B]);
              }
            }
          });
          tris = out;
        }
        return tris;
      }

      // Pair the half-tiles along their B–C edge into whole tiles
      function penroseTiles(kind, depth, W, splitDarts) {
        const tris = penroseTriangles(kind, depth, W);
        const groups = new Map();
        tris.forEach(t => {
          const k = [key(t[2]), key(t[3])].sort().join('|') + '#' + t[0];
          if (!groups.has(k)) groups.set(k, []);
          groups.get(k).push(t);
        });
        const tiles = [];
        groups.forEach(g => {
          if (g.length !== 2) return;
          const [c, A1, B, C] = g[0];
          const A2 = g[1][1];
          if (kind === 'P2' && c === 1 && splitDarts) {
            // a dart has a 216° reflex corner: split it on its axis so Hankin's rays stay inside
            tiles.push({ pts: ccw([A1, B, C]), cls: 1 }, { pts: ccw([A2, B, C]), cls: 1 });
          } else {
            tiles.push({ pts: ccw([A1, B, A2, C]), cls: c });
          }
        });
        return tiles;
      }

      /* ---------------- Hankin construction ---------------- */
      // tiles: [{pts (ccw), cls}] in edge units. Returns rays, regions and midpoints.
      function hankin(tiles, thetaDeg, delta) {
        const th = thetaDeg * DEG, ct = Math.cos(th), st = Math.sin(th);
        const rays = [];
        const regions = [];
        let failed = 0;
        tiles.forEach((tile, ti) => {
          const P = tile.pts, n = P.length;
          const edges = [];
          for (let i = 0; i < n; i++) {
            const a = P[i], b = P[(i + 1) % n];
            const L = len(sub(b, a));
            const e = mul(sub(b, a), 1 / L);
            const nrm = V(-e.y, e.x);
            const M = mul(add(a, b), 0.5);
            const sN = sub(M, mul(e, delta * L));   // start of the ray toward P[i+1]
            const sP = add(M, mul(e, delta * L));   // start of the ray toward P[i]
            const dN = add(mul(e, ct), mul(nrm, st));
            const dP = add(mul(e, -ct), mul(nrm, st));
            let X = M;
            if (delta > 1e-6) {
              const h = rayHit(sN, dN, sP, dP);
              X = h ? add(sN, mul(dN, h.t)) : M;
            }
            edges.push({ a, b, L, M, sN, sP, dN, dP, X });
          }
          const tips = [];
          const clampedAt = [];
          const tol = 1e-6 + 0.02 * Math.min(...edges.map(e => e.L));
          for (let i = 0; i < n; i++) {
            const E1 = edges[i], E2 = edges[(i + 1) % n];
            const h = rayHit(E1.sN, E1.dN, E2.sP, E2.dP);
            let tip = null;
            if (!h) {
              // parallel rays: when they lie on one line (θ equals the corner's base angle) they meet halfway
              const w = sub(E2.sP, E1.sN);
              if (Math.abs(cross(w, E1.dN)) < 1e-7 && (w.x * E1.dN.x + w.y * E1.dN.y) > 0) tip = mul(add(E1.sN, E2.sP), 0.5);
            } else if (h.t > -1e-9 && h.u > -1e-9) {
              tip = add(E1.sN, mul(E1.dN, Math.max(0, h.t)));
            }
            let clamped = false;
            if (!tip || !insideOrOn(P, tip, tol)) {
              // the pair would meet outside the tile (irregular corner): send both rays to the shared corner instead
              tip = E1.b; clamped = true; failed++;
            }
            tips.push(tip);
            clampedAt.push(clamped);
            // next-ray of edge i (over at its crossing), prev-ray of edge i+1 (under at its crossing)
            if (len(sub(tip, E1.sN)) > 1e-9) rays.push({ s: E1.sN, e: tip, x: E1.X, over: true, tile: ti, edge: i, toB: true });
            if (len(sub(tip, E2.sP)) > 1e-9) rays.push({ s: E2.sP, e: tip, x: E2.X, over: false, tile: ti, edge: (i + 1) % n, toB: false });
          }
          const star = [];
          for (let i = 0; i < n; i++) { star.push(edges[i].X, tips[i]); }
          regions.push({ pts: dedupe(star), role: 'star', cls: tile.cls });
          for (let i = 0; i < n; i++) {
            const E1 = edges[i], E2 = edges[(i + 1) % n];
            if (clampedAt[i]) {
              if (delta > 1e-6) regions.push({ pts: [E1.X, E1.sP, E1.sN], role: 'edge', cls: tile.cls });
              continue;
            }
            const corner = [E1.X, tips[i], E2.X, E2.sP, E1.b, E1.sN];
            regions.push({ pts: dedupe(corner), role: 'corner', cls: tile.cls });
            if (delta > 1e-6) regions.push({ pts: [E1.X, E1.sP, E1.sN], role: 'edge', cls: tile.cls });
          }
        });
        return { rays, regions, failed };
      }
      function dedupe(pts) {
        const out = [];
        pts.forEach(p => { if (!out.length || len(sub(p, out[out.length - 1])) > 1e-9) out.push(p); });
        if (out.length > 1 && len(sub(out[0], out[out.length - 1])) < 1e-9) out.pop();
        return out;
      }

      function uniqueEdges(tiles) {
        const seen = new Set(), out = [];
        tiles.forEach(t => t.pts.forEach((p, i) => {
          const q = t.pts[(i + 1) % t.pts.length];
          const k = [key(p), key(q)].sort().join('|');
          if (seen.has(k)) return;
          seen.add(k);
          out.push([p, q]);
        }));
        return out;
      }
      function dualEdges(tiles) {
        const owner = new Map(), out = [];
        tiles.forEach(t => {
          const c = centroid(t.pts);
          t.pts.forEach((p, i) => {
            const q = t.pts[(i + 1) % t.pts.length];
            const k = [key(p), key(q)].sort().join('|');
            if (owner.has(k)) out.push([owner.get(k), c]);
            else owner.set(k, c);
          });
        });
        return out;
      }

      /* ---------------- Plate builder ---------------- */
      // spec: {kind:'periodic', tiling, dual} | {kind:'rosette', N} | {kind:'penrose', p:'P3'|'P2'}
      // view: {type:'circle', r} or {type:'rect', hw, hh} in mm
      // look (V11): { tile: size of the tiles in %, turn: degrees the pattern is turned inside its frame }
      function build(spec, R, thetaDeg, delta, view, look) {
        const tileK = ((look && look.tile) || 100) / 100, turn = ((look && look.turn) || 0) * DEG, cosT = Math.cos(turn), sinT = Math.sin(turn);
        const coverMM = view.type === 'circle' ? view.r : Math.hypot(view.hw, view.hh);
        let tiles = [], edgeMM = 0, info = {};
        const g = { guides: [], primary: [], polygons: [], dualLines: [], vertices: [], rays: [], info, clip: view, fillStep: 4 };

        if (spec.kind === 'periodic') {
          const def = TILINGS[spec.tiling];
          const protos = def.protos();
          let maxR = 0;
          protos.forEach(pr => { const c = centroid(pr); pr.forEach(p => { maxR = Math.max(maxR, len(sub(p, c))); }); });
          if (spec.dual) maxR *= 1.6;
          edgeMM = Math.min(R / 2.6, 0.45 * R / maxR) * tileK;
          const coverU = coverMM / edgeMM + 2.5 * maxR;
          let polys = latticeTiles(def, coverU + (spec.dual ? 3 : 0));
          if (spec.dual) { g._parent = polys; polys = dualTiles(polys, coverU); }
          const counts = {};
          polys.forEach(p => { counts[p.length] = (counts[p.length] || 0) + 1; });
          const top = Math.max(...Object.keys(counts).map(Number));
          tiles = polys.map(p => ({ pts: p, cls: spec.dual ? 0 : (p.length === top ? 0 : (p.length === 3 ? 2 : 1)) }));
          // repeat-cell guide lines (step 0)
          const T1 = mul(def.T1, edgeMM), T2 = mul(def.T2, edgeMM);
          // V11: the two shifts in mm that bring the pattern onto itself, turned with it (the dual has the same ones). Also in info,
          // since a lesson makes its own plate and takes info along
          g.lattice = info.lattice = [T1, T2].map(p => [p.x * cosT - p.y * sinT, p.x * sinT + p.y * cosT]);
          const lim = coverMM;
          const lines = (A, B) => {
            const nB = Math.ceil(lim / (Math.abs(cross(A, B)) / len(A))) + 1;
            for (let k = -nB; k <= nB; k++) {
              const o = mul(B, k), d = mul(A, 1 / len(A));
              // chord of the cover circle along o + t d
              const b = o.x * d.x + o.y * d.y, c = o.x * o.x + o.y * o.y - lim * lim;
              const disc = b * b - c;
              if (disc <= 0) continue;
              const t1 = -b - Math.sqrt(disc), t2 = -b + Math.sqrt(disc);
              g.guides.push({ step: 0, type: 'line', x1: o.x + d.x * t1, y1: o.y + d.y * t1, x2: o.x + d.x * t2, y2: o.y + d.y * t2, hideAfter: 2, faint: true });
            }
          };
          lines(T1, T2); lines(T2, T1);
          info.cell = { a: len(T1), b: len(T2), ang: Math.acos((T1.x * T2.x + T1.y * T2.y) / (len(T1) * len(T2))) / DEG };
          info.tilingName = spec.dual ? `${DUAL_NAMES[spec.tiling]} (dual of ${def.name})` : def.name;
          info.tileWords = spec.dual ? 'congruent tiles made by joining the centres of the tiles round each vertex' : def.tiles;
        } else if (spec.kind === 'rosette') {
          const patch = rosettePatch(spec.N);
          edgeMM = 0.92 * R / patch.outerR;
          tiles = patch.tiles.map((p, i) => ({ pts: p, cls: i === 0 ? 0 : 1 }));
          info.tilingName = `Rosette patch: a regular ${spec.N}-gon ringed by ${spec.N} equilateral pentagons`;
          info.tileWords = `one regular ${spec.N}-gon and ${spec.N} equal-sided pentagons`;
          for (let i = 0; i < spec.N; i++) {
            const a = (i * 360 / spec.N - 90) * DEG;
            g.guides.push({ step: 0, type: 'line', x1: 0, y1: 0, x2: R * Math.cos(a), y2: R * Math.sin(a), hideAfter: 2, faint: true });
          }
          g.guides.push({ step: 0, type: 'circle', cx: 0, cy: 0, r: patch.innerR * edgeMM, hideAfter: 2, faint: true });
          g.guides.push({ step: 0, type: 'circle', cx: 0, cy: 0, r: (patch.innerR + 1) * edgeMM, hideAfter: 2, faint: true });
        } else if (spec.kind === 'custom') {
          // any edge-sharing tile set: spec.make(coverMM, R) gives tiles in edge units and the mm per edge
          const made = spec.make(coverMM / tileK, R);
          tiles = made.tiles; edgeMM = made.edgeMM * tileK;
          info.tilingName = made.name; info.tileWords = made.words; info.step1 = made.step1;
          if (tileK === 1) (made.guides || []).forEach(gd => g.guides.push(Object.assign({ step: 0, hideAfter: 2, faint: true }, gd)));
        } else if (spec.kind === 'penrose') {
          const Wmm = (view.type === 'circle' ? view.r * 1.3 : Math.hypot(view.hw, view.hh) * 1.12);
          const depth = Math.max(3, Math.min(7, Math.round(Math.log(Wmm / (R / 5 * tileK)) / Math.log(PHI))));
          const W = Math.pow(PHI, depth);  // so the final long edge is about 1
          const all = penroseTiles(spec.p, depth, W, spec.p === 'P2');
          edgeMM = Wmm / W;
          tiles = all.filter(t => {
            const c = mul(centroid(t.pts), edgeMM);
            return view.type === 'circle' ? len(c) < view.r + 2 * edgeMM : (Math.abs(c.x) < view.hw + 2 * edgeMM && Math.abs(c.y) < view.hh + 2 * edgeMM);
          });
          info.depth = depth;
          info.tilingName = spec.p === 'P3' ? `Penrose rhomb tiling (P3), ${depth} subdivisions` : `Penrose kite & dart tiling (P2), ${depth} subdivisions`;
          info.tileWords = spec.p === 'P3' ? 'thick (72°) and thin (36°) rhombs' : 'kites and darts (each dart split on its axis)';
          for (let i = 0; i < 10; i++) {
            const a = (2 * i + 1) * Math.PI / 10;
            g.guides.push({ step: 0, type: 'line', x1: 0, y1: 0, x2: Wmm * Math.cos(a), y2: Wmm * Math.sin(a), hideAfter: 2, faint: true });
          }
        }

        const S = turn ? p => V((p.x * cosT - p.y * sinT) * edgeMM, (p.x * sinT + p.y * cosT) * edgeMM) : p => V(p.x * edgeMM, p.y * edgeMM);
        if (turn) g.guides.forEach(gd => [['x1', 'y1'], ['x2', 'y2'], ['cx', 'cy'], ['x', 'y']].forEach(([kx, ky]) => { if (typeof gd[kx] === 'number') { const px = gd[kx], py = gd[ky]; gd[kx] = px * cosT - py * sinT; gd[ky] = px * sinT + py * cosT; } }));
        const inView = p => view.type === 'circle' ? len(p) <= view.r + 1e-6 : (Math.abs(p.x) <= view.hw && Math.abs(p.y) <= view.hh);
        info.edgeMM = edgeMM;
        info.tileCount = 0;
        // the tiles in mm, for the step-by-step lesson
        g.tilesMM = tiles.map(t => ({ pts: t.pts.map(S), cls: t.cls }));
        if (g._parent) { g.parentMM = g._parent.map(p => p.map(S)); delete g._parent; }

        // Step 1: the tiling itself (hidden at the final inking step)
        uniqueEdges(tiles).forEach(([p, q]) => {
          const a = S(p), b = S(q);
          g.guides.push({ step: 1, type: 'line', x1: a.x, y1: a.y, x2: b.x, y2: b.y, hideAfter: 3 });
        });
        tiles.forEach(t => { if (inView(S(centroid(t.pts)))) info.tileCount++; });
        // Step 2: edge midpoints
        const mids = new Set();
        let midCount = 0;
        tiles.forEach(t => t.pts.forEach((p, i) => {
          const m = S(mul(add(p, t.pts[(i + 1) % t.pts.length]), 0.5));
          const k = key(m);
          if (mids.has(k)) return;
          mids.add(k);
          g.guides.push({ step: 2, type: 'point', x: m.x, y: m.y, hideAfter: 3 });
          if (inView(m)) { midCount++; g.vertices.push(m); }
        }));
        info.midCount = midCount;
        tiles.forEach(t => t.pts.forEach(p => { const q = S(p); if (inView(q)) g.vertices.push(q); }));
        // Dual (shown with the Dual toggle)
        dualEdges(tiles).forEach(([p, q]) => {
          const a = S(p), b = S(q);
          g.dualLines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
        });
        // Steps 3–4: Hankin rays, weave and fills
        const hk = hankin(tiles, thetaDeg, delta);
        hk.rays.forEach(r => {
          const s = S(r.s), e = S(r.e), x = S(r.x);
          g.rays.push({ s, e, x, over: r.over, tile: r.tile, edge: r.edge, toB: r.toB });
          g.primary.push({ step: 3, type: 'line', x1: s.x, y1: s.y, x2: e.x, y2: e.y });
        });
        const roleOf = reg => reg.role === 'star' ? (reg.cls === 0 ? 'primary' : (reg.cls === 1 ? 'secondary' : 'accent')) : (reg.role === 'corner' ? 'accent' : 'secondary');
        hk.regions.forEach(reg => g.polygons.push({ points: reg.pts.map(S), role: roleOf(reg) }));
        info.rayCount = hk.rays.length;
        info.failedPairs = hk.failed;
        g.bandMM = Math.max(0.7, Math.min(2.4, edgeMM * 0.11));
        return g;
      }

      const DUAL_NAMES = {
        '3.6.3.6': 'Rhombille tiling',
        '4.8.8': 'Tetrakis square tiling',
        '3.12.12': 'Triakis triangular tiling',
        '4.6.12': 'Kisrhombille tiling',
        '3.4.6.4': 'Deltoidal trihexagonal tiling',
        '3.3.4.3.4': 'Cairo pentagonal tiling',
        '3.3.3.4.4': 'Prismatic pentagonal tiling',
        '3.3.3.3.6': 'Floret pentagonal tiling'
      };

      return { build, TILINGS, DUAL_NAMES, penroseTriangles, penroseTiles, hankin, regPoly, centroid, rosettePatch, latticeTiles, dualTiles };
    })();
