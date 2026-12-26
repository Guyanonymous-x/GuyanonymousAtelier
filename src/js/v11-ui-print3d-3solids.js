    /**
     * ============================================================================
     * V11 3D PRINT, REAL SHAPES 3: the solid of "Solids that Open" as a closed body (P3D_REAL['solids'])
     *
     * All its solids are without dents, and stand here on their largest face. Four ways to build one:
     *   raised, colours  the fields between the lines are sunk into the faces, so the lines and the edges stand out and run on over every edge
     *                    without a gap; in colours every field gets a plate of its own
     *   hollow           the same solid a little smaller is taken out of it; each opening goes straight towards the middle, so its sides are flat
     *   frame            a bar with straight sides along each edge; in each corner the smallest body without dents round the ends of the bars and a ball
     *   plain            the faces only
     * Every corner that two parts share is one point with one number: so all edges fit. Sums are in mm with the middle of the solid at 0, 0, 0;
     * so3Pack makes whole thousandths of a mm of them.
     * Names that start with so3 are for this file and v11-ui-print3d-4tubes.js.
     * ============================================================================
     */
    const SO3_FAIL = 'This did not give a closed body. A slightly different size or thickness often helps.';
    // The bodies in whole thousandths, standing on 0 with their corner at 0, 0. list: [{ name, col, pts: [[x, y, z] ...] in mm, tri }]
    function so3Pack(list) {
      const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
      list.forEach(one => { one.pts = one.pts.map(p => p.map(v => Math.round(v * P3D_UNIT))); one.pts.forEach(p => p.forEach((v, i) => { if (v < low[i]) low[i] = v; if (v > high[i]) high[i] = v; })); });
      const size = high.map((v, i) => (v - low[i]) / P3D_UNIT), mesh = one => ({ pts: one.pts.flatMap(p => [p[0] - low[0], p[1] - low[1], p[2] - low[2]]), tri: one.tri });
      return { W: size[0], D: size[1], H: size[2], meshes: list.map(mesh) };
    }
    function so3Volume(mesh) {
      const { pts, tri } = mesh; let sum = 0;
      for (let i = 0; i < tri.length; i += 3) { const a = 3 * tri[i], b = 3 * tri[i + 1], c = 3 * tri[i + 2], ux = pts[b] - pts[a], uy = pts[b + 1] - pts[a + 1], uz = pts[b + 2] - pts[a + 2], vx = pts[c] - pts[a], vy = pts[c + 1] - pts[a + 1], vz = pts[c + 2] - pts[a + 2]; sum += pts[a] * (uy * vz - uz * vy) + pts[a + 1] * (uz * vx - ux * vz) + pts[a + 2] * (ux * vy - uy * vx); }
      return sum / 6 / P3D_UNIT ** 3;
    }
    // Several meshes that do not touch, as one
    function so3Join(meshes) { if (meshes.length === 1) return meshes[0]; const pts = [], tri = []; meshes.forEach(one => { const from = pts.length / 3; one.pts.forEach(v => pts.push(v)); one.tri.forEach(v => tri.push(v + from)); }); return { pts, tri }; }
    // What make() gives back. bodies: [{ name, col, pts, tri }], single: the same as one body, or nothing when there is one
    function so3Done(bodies, single, notes) {
      const all = so3Pack(bodies.concat(single ? [single] : [])), whole = single ? all.meshes[bodies.length] : so3Join(all.meshes), fit = (mesh) => p3dClosed(mesh.pts, mesh.tri);
      if (!fit(whole) || !all.meshes.every(fit)) return { none: SO3_FAIL };
      return { W: all.W, D: all.D, H: all.H, volume: so3Volume(whole), bodies: bodies.map((one, i) => ({ name: one.name, col: one.col, mesh: all.meshes[i] })), single: whole, notes };
    }
    const so3Limit = V => Math.max(0.1, +V.thin || 0.8), so3Tol = V => Math.max(0.001, +V.tol || 0.02), so3Num = v => I18N.num(+v.toFixed(2)), so3Up = v => Math.ceil(v - 1e-6);

    /* ======================== the solid, standing on a face ======================== */
    // { V, F, N, dist, edges, base, rmin, ... } in mm. reach: how far the bars stand out from the edges
    function so3Stand(P, width, reach) {
      const own = P.cut > 0 && SLD.PLATONIC.includes(P.solid) ? SLD.cut(P.solid, P.cut) : SLD.solid(P.solid, !!P.mirror && P.solid.startsWith('snub')), F = own.F;
      const area = f => { let sum = [0, 0, 0]; f.forEach((v, i) => { sum = SLD.add(sum, SLD.cross(own.V[v], own.V[f[(i + 1) % f.length]])); }); return SLD.len(sum) / 2; }, big = F.map(area), most = Math.max(...big), base = big.findIndex(v => v > most * (1 - 1e-6));
      const down = SLD.normal(F[base].map(v => own.V[v])), ez = SLD.mul(down, -1), side = SLD.sub(own.V[F[base][1]], own.V[F[base][0]]), ex = SLD.unit(SLD.sub(side, SLD.mul(ez, SLD.dot(side, ez)))), ey = SLD.cross(ez, ex), turned = own.V.map(p => [SLD.dot(ex, p), SLD.dot(ey, p), SLD.dot(ez, p)]);
      const span = i => Math.max(...turned.map(p => p[i])) - Math.min(...turned.map(p => p[i])), k = (width - 2 * reach) / Math.max(span(0), span(1)), V = turned.map(p => SLD.mul(p, k)), floor = V[F[base][0]][2]; F[base].forEach(v => { V[v][2] = floor; });
      const N = F.map(f => SLD.normal(f.map(v => V[v]))), dist = F.map((f, i) => SLD.dot(N[i], V[f[0]])), at = new Map(), edges = []; N[base] = [0, 0, -1];
      F.forEach((f, i) => f.forEach((v, j) => { const w = f[(j + 1) % f.length], other = at.get(w + '_' + v); if (other === undefined) at.set(v + '_' + w, i); else edges.push({ a: w, b: v, f: other, g: i, len: SLD.len(SLD.sub(V[v], V[w])), half: (Math.PI - Math.acos(Math.max(-1, Math.min(1, SLD.dot(N[i], N[other]))))) / 2 }); }));
      return { V, F, N, dist, edges, base, k, rmin: Math.min(...dist), sharp: Math.min(...edges.map(e => e.half)), short: Math.min(...edges.map(e => e.len)) };
    }
    // How steep the faces are that look down: the sine of the angle by which they lean out (0 = upright, 1 = lies flat)
    const so3Lean = S => Math.max(0, ...S.N.map((n, i) => (i === S.base ? 0 : -n[2])));

    /* ======================== the fields between the lines ======================== */
    /**
     * so3Fields(S, P, V, o) -> { fields: a list for each face of { loops, col }, frames }
     * loops: outline (to the left round) and holes (to the right) in whole thousandths, in the plane of the face
     * o: { rim: from the edges, line: width of the lines, lines: with the pattern?, skip: a face that stays whole, full: no islands }
     */
    function so3Fields(S, P, V, o) {
      const tol = so3Tol(V) / 2, up = Math.max(1, 0.01 / tol), kinds = [...new Set(S.F.map(f => f.length))].sort((a, b) => a - b), frames = [];     // up: the tools for flat shapes work to about 0.005 mm, so for fine work everything is made larger first
      const Q = o.lines ? Object.assign({}, P, { fine: Math.max(12, Math.ceil(Math.PI / 2 / Math.acos(Math.max(0.5, 1 - tol / Math.max(0.5, S.short))))) }) : null;
      const fields = S.F.map((f, i) => {
        const pts = f.map(v => S.V[v]), n = S.N[i], mid = SLD.mean(pts), e1 = SLD.unit(SLD.sub(pts[0], mid)), e2 = SLD.cross(n, e1), flat = pts.map(p => { const d = SLD.sub(p, mid); return [SLD.dot(d, e1) * up, SLD.dot(d, e2) * up]; }), kind = kinds.indexOf(f.length), out = [];
        frames[i] = { mid, e1, e2, n };
        if (i === o.skip) return out;
        const put = (loops, col) => {
          const own = loops.filter(loop => !(o.full && loop.hole)); if (!own.length || mkBiggest(own).r < 0.12 * up) return;
          const clean = own.map(loop => so3Whole(loop.map(p => [p[0] / up, p[1] / up]))); if (clean[0] && clean.every(loop => loop)) out.push({ loops: clean, col });
        };
        const single = loops => { const list = []; loops.forEach(loop => { if (loop.hole && list.length) list[list.length - 1].push(loop); else list.push([loop]); }); return list; };
        if (!o.lines) { single(makeOffset(flat, o.rim * up, { minArea: 0.01 * up * up })).forEach(loops => put(loops, kind)); return out; }
        const inner = makeOffset(flat, (o.rim - o.line / 2) * up, { minArea: 0.01 * up * up }); if (!inner.length) return out;
        const M = SLD.motif(flat, Q), faces = makeFaces(M.lines, { frame: inner[0], snap: 0.02, minArea: 0.01 * up * up }); if (faces.tooMany) return out;
        faces.forEach(face => {
          const at = face.centre, home = M.fills.filter(fill => mkWind([fill.pts], at[0], at[1])).pop(), col = home ? kind + 1 + home.c : kind;
          single(makeOffset(face.pts, o.line / 2 * up, { holes: face.holes, minArea: 0.01 * up * up })).forEach(loops => put(loops, col));
        });
        return out;
      });
      return { fields, frames };
    }
    // A loop in whole thousandths, without points that lie on top of each other or on a straight line; null when nothing is left
    function so3Whole(loop) {
      let pts = loop.map(p => [Math.round(p[0] * P3D_UNIT), Math.round(p[1] * P3D_UNIT)]);
      for (let n = 0; n !== pts.length && pts.length > 2;) {
        n = pts.length; const out = [];
        pts.forEach((p, i) => { const q = out.length ? out[out.length - 1] : pts[n - 1], r = pts[(i + 1) % n], ux = p[0] - q[0], uy = p[1] - q[1], wx = r[0] - p[0], wy = r[1] - p[1], long = Math.hypot(ux, uy); if (long < 2.5 && (out.length || n > 3)) return; if (Math.abs(ux * wy - uy * wx) < 0.8 * Math.max(long, Math.hypot(wx, wy)) && ux * wx + uy * wy > 0) return; out.push(p); });
        pts = out;
      }
      return pts.length > 2 ? pts : null;
    }
    /**
     * The triangles of a flat face that looks along n: rings are lists of numbers of corners, the face to the left of each (turn: the other side of it).
     * They are found with the corners as they will be saved, seen along the axis the face looks along most: so none is flat or turned over by rounding.
     * whole: pts are whole thousandths already
     */
    function so3Fill(pts, rings, n, tri, turn, whole) {
      const main = [0, 1, 2].reduce((best, i) => (Math.abs(n[i]) > Math.abs(n[best]) ? i : best), 0), one = n[main] > 0 ? (main + 1) % 3 : (main + 2) % 3, two = 3 - main - one, X = [], Y = [], id = [], unit = whole ? 1 : P3D_UNIT;
      const made = p3dFill(X, Y, rings.map(ring => ring.map(v => { X.push(Math.round(pts[v][one] * unit)); Y.push(Math.round(pts[v][two] * unit)); id.push(v); return id.length - 1; }))); if (!made) return false;
      for (let i = 0; i < made.length; i += 3) tri.push(id[made[i]], id[made[turn ? i + 2 : i + 1]], id[made[turn ? i + 1 : i + 2]]);
      return true;
    }
    const so3At = (fr, p, deep) => [0, 1, 2].map(i => fr.mid[i] + (fr.e1[i] * p[0] + fr.e2[i] * p[1]) / P3D_UNIT - fr.n[i] * deep);
    // The solid with every field sunk by deep, or (shell = the part that is left of its size, 0 to 1) with every field open through its wall
    function so3Body(S, plan, deep, shell) {
      const pts = S.V.slice(), tri = [], n = pts.length; let ok = true; if (shell) S.V.forEach(p => pts.push(SLD.mul(p, shell)));
      S.F.forEach((f, i) => {
        const fr = plan.frames[i], rings = [f.slice()], back = [f.map(v => v + n)];
        plan.fields[i].forEach(field => {
          const loops = field.loops.map(loop => loop.map(p => { const top = so3At(fr, p, 0); pts.push(top, shell ? SLD.mul(top, shell) : so3At(fr, p, deep)); return pts.length - 2; })), low = loops.map(loop => loop.map(v => v + 1));
          loops.forEach((loop, m) => { rings.push(loop.slice().reverse()); back.push(low[m].slice().reverse()); loop.forEach((v, j) => { const w = loop[(j + 1) % loop.length]; tri.push(v, w, w + 1, v, w + 1, v + 1); }); });
          if (!shell && !so3Fill(pts, low, fr.n, tri, false)) ok = false;
        });
        if (!so3Fill(pts, rings, fr.n, tri, false) || (shell && !so3Fill(pts, back, fr.n, tri, true))) ok = false;
      });
      return ok ? { pts, tri } : null;
    }
    // The coloured plates in the fields, between two depths: one body for each colour
    function so3Plates(S, plan, from, to, colour) {
      const list = new Map(); let ok = true;
      S.F.forEach((f, i) => plan.fields[i].forEach(field => {
        const col = colour(field.col); if (!list.has(col)) list.set(col, { col, pts: [], tri: [] }); const { pts, tri } = list.get(col), fr = plan.frames[i];
        const loops = field.loops.map(loop => loop.map(p => { pts.push(so3At(fr, p, from), so3At(fr, p, to)); return pts.length - 2; }));
        if (!so3Fill(pts, loops, fr.n, tri, false) || !so3Fill(pts, loops.map(loop => loop.map(v => v + 1)), fr.n, tri, true)) ok = false;
        loops.forEach(loop => loop.forEach((v, j) => { const w = loop[(j + 1) % loop.length]; tri.push(w, v, v + 1, w, v + 1, w + 1); }));
      }));
      return ok ? [...list.values()] : null;
    }
    // How far fields of this depth must stay from the edges, so that the solid is at least thin mm thick between them, also across a corner
    function so3Rim(S, bar, thin, deep) {
      const need = e => (thin / 2 + deep * Math.cos(e.half)) / Math.sin(e.half); let rim = Math.max(bar / 2, ...S.edges.map(need));
      if (deep) {
        const spot = (i, v, m) => { const f = S.F[i], j = f.indexOf(v), p = S.V[v], u = SLD.unit(SLD.sub(S.V[f[(j + 1) % f.length]], p)), w = SLD.unit(SLD.sub(S.V[f[(j + f.length - 1) % f.length]], p)), si = SLD.len(SLD.cross(u, w)); const top = SLD.add(p, SLD.mul(SLD.add(u, w), m / si)); return [top, SLD.sub(top, SLD.mul(S.N[i], deep))]; };
        const pairs = []; S.V.forEach((_, v) => { const on = S.F.map((f, i) => i).filter(i => S.F[i].includes(v)); on.forEach((i, a) => on.slice(a + 1).forEach(j => pairs.push([i, j, v]))); });
        for (let turn = 0; turn < 40 && pairs.some(([i, j, v]) => { const one = spot(i, v, rim), two = spot(j, v, rim); return so3Apart(one[0], one[1], two[0], two[1]) < thin; }); turn++) rim *= 1.06;
      }
      return rim;
    }
    // The distance between two short lines in space
    function so3Apart(a, b, c, d) {
      const u = SLD.sub(b, a), v = SLD.sub(d, c), w = SLD.sub(a, c), uu = SLD.dot(u, u), vv = SLD.dot(v, v), uv = SLD.dot(u, v), uw = SLD.dot(u, w), vw = SLD.dot(v, w), det = uu * vv - uv * uv, clamp = x => Math.max(0, Math.min(1, x));
      let s = det > 1e-12 ? clamp((uv * vw - vv * uw) / det) : 0, t = vv > 1e-12 ? clamp((uv * s + vw) / vv) : 0; s = uu > 1e-12 ? clamp((uv * t - uw) / uu) : 0;
      return SLD.len(SLD.sub(SLD.add(a, SLD.mul(u, s)), SLD.add(c, SLD.mul(v, t))));
    }

    /* ======================== the frame of bars ======================== */
    // The smallest body without dents round points in whole numbers: triangles, seen from outside to the left round. All sums are exact below about 100 000
    function so3Hull(pts) {
      const n = pts.length, sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const far = score => { let best = 0, at = -1; for (let i = 0; i < n; i++) { const v = Math.abs(score(pts[i])); if (v > best) { best = v; at = i; } } return at; };
      const i0 = 0, i1 = far(p => { const d = sub(p, pts[i0]); return dot(d, d); }); if (i1 < 0) return null;
      const line = sub(pts[i1], pts[i0]), i2 = far(p => { const c = cross(line, sub(p, pts[i0])); return dot(c, c); }); if (i2 < 0) return null;
      const plane = cross(line, sub(pts[i2], pts[i0])), i3 = far(p => dot(plane, sub(p, pts[i0]))); if (i3 < 0) return null;
      const faces = [], add = (a, b, c) => { const m = cross(sub(pts[b], pts[a]), sub(pts[c], pts[a])); faces.push({ a, b, c, m, d: dot(m, pts[a]) }); };
      const start = dot(plane, sub(pts[i3], pts[i0])) < 0 ? [i0, i1, i2, i3] : [i0, i2, i1, i3], [a, b, c, d] = start; add(a, b, c); add(a, d, b); add(b, d, c); add(c, d, a);
      let live = faces.slice();
      for (let i = 0; i < n; i++) {
        if (start.includes(i)) continue;
        const p = pts[i], seen = live.filter(f => dot(f.m, p) > f.d); if (!seen.length) continue;
        const rim = new Map(); seen.forEach(f => [[f.a, f.b], [f.b, f.c], [f.c, f.a]].forEach(([u, v]) => { if (!rim.delete(v * n + u)) rim.set(u * n + v, [u, v]); }));
        const gone = new Set(seen); live = live.filter(f => !gone.has(f)); faces.length = 0; rim.forEach(([u, v]) => add(u, v, i)); live = live.concat(faces);
      }
      return live.flatMap(f => [f.a, f.b, f.c]);
    }
    // Bars of the thickness 2 r along all edges, flat below. { pts, tri } in whole thousandths, or null
    const SO3_FOOT = 0.7;      // the bars on the bed are cut off this far below their middle, in parts of r
    function so3Bars(S, r, tol) {
      const cut = -SO3_FOOT * r, around = Math.max(8, Math.ceil(Math.PI / Math.acos(Math.max(0.5, 1 - tol / r)))), wide = r / Math.cos(Math.PI / around), low = S.V[S.F[S.base][0]][2], onBed = new Set(S.F[S.base]), pts = [], tri = [];
      const put = p => { pts.push(p.map(v => Math.round(v * P3D_UNIT))); return pts.length - 1; }, ends = S.V.map(() => []), reach = so3Reach(S), angle = 1.15 * Math.sqrt(2 * tol / r);
      S.edges.forEach((e, i) => { const d = SLD.unit(SLD.sub(S.V[e.b], S.V[e.a])); ends[e.a].push({ e, d, i }); ends[e.b].push({ e, d: SLD.mul(d, -1), i }); });
      const rings = S.edges.map(e => {
        const d = SLD.unit(SLD.sub(S.V[e.b], S.V[e.a])), lies = onBed.has(e.a) && onBed.has(e.b), w = lies ? [0, 0, 1] : SLD.unit(SLD.cross(d, Math.abs(d[2]) < 0.9 ? SLD.cross([0, 0, 1], d) : [1, 0, 0])), u = SLD.cross(w, d), list = [];
        if (lies) { const t0 = -Math.asin(SO3_FOOT * r / wide), m = Math.ceil(around * (Math.PI - 2 * t0) / TAU); for (let j = 0; j <= m; j++) list.push(t0 + (Math.PI - 2 * t0) * j / m); } else for (let j = 0; j < around; j++) list.push(TAU * j / around);
        const at = (v, way) => { const mid = SLD.add(S.V[v], SLD.mul(d, way * reach[v] * r)); return list.map(t => { const p = SLD.add(mid, SLD.add(SLD.mul(u, wide * Math.cos(t)), SLD.mul(w, wide * Math.sin(t)))); if (lies && (t === list[0] || t === list[list.length - 1])) p[2] = low + cut; return put(p); }); };
        const one = at(e.a, 1), two = at(e.b, -1), m = one.length;
        for (let j = 0; j < m; j++) { const q = (j + 1) % m; tri.push(one[j], one[q], two[q], one[j], two[q], two[j]); }
        return [one, two];
      });
      const ok = S.V.every((v, vi) => {
        const own = ends[vi], ids = [], ringOf = []; own.forEach((end, j) => rings[end.i][end.e.a === vi ? 0 : 1].forEach(id => { ids.push(id); ringOf.push(j); }));
        // the part of the ball in the corner that no bar covers
        const free = p => own.every(end => SLD.dot(end.d, p) <= 1e-9 * r), ball = [], up = SLD.unit(v), e1 = SLD.unit(SLD.cross(up, Math.abs(up[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = SLD.cross(up, e1), rows = Math.ceil(Math.PI / 2 / angle);
        for (let j = 0; j <= rows; j++) { const t = j * Math.PI / 2 / rows, m = j ? Math.ceil(TAU * Math.sin(t) / angle) : 1; for (let q = 0; q < m; q++) { const h = TAU * (q + (j % 2) / 2) / m, p = SLD.add(SLD.mul(up, r * Math.cos(t)), SLD.add(SLD.mul(e1, r * Math.sin(t) * Math.cos(h)), SLD.mul(e2, r * Math.sin(t) * Math.sin(h)))); if (free(p) && (!onBed.has(vi) || p[2] > cut)) ball.push(p); } }
        if (onBed.has(vi)) { const rad = r * Math.sqrt(1 - SO3_FOOT * SO3_FOOT), m = Math.ceil(TAU / angle); for (let q = 0; q < m; q++) { const p = [rad * Math.cos(TAU * q / m), rad * Math.sin(TAU * q / m), cut]; if (free(p)) ball.push(p); } }
        const from = pts.length, list = ids.map(id => pts[id]).concat(ball.map(p => SLD.add(v, p).map(x => Math.round(x * P3D_UNIT)))), home = v.map(x => Math.round(x * P3D_UNIT)); if (onBed.has(vi)) list.forEach((p, j) => { if (j >= ids.length && Math.abs(ball[j - ids.length][2] - cut) < 1e-9) p[2] = Math.round((low + cut) * P3D_UNIT); });
        const made = so3Hull(list.map(p => p.map((x, j) => x - home[j]))); if (!made) return false;
        const used = new Map(), name = j => { if (j < ids.length) return ids[j]; if (!used.has(j)) { used.set(j, from + used.size); pts.push(list[j]); } return used.get(j); }, shut = own.map(() => 0);
        for (let j = 0; j < made.length; j += 3) { const [p, q, s] = [made[j], made[j + 1], made[j + 2]]; if (p < ids.length && q < ids.length && s < ids.length && ringOf[p] === ringOf[q] && ringOf[q] === ringOf[s]) { shut[ringOf[p]]++; continue; } tri.push(name(p), name(q), name(s)); }
        return own.every((end, j) => shut[j] === ringOf.filter(one => one === j).length - 2);
      });
      return ok ? { pts: pts.map(p => p.map(v => v / P3D_UNIT)), tri } : null;
    }
    // For each corner how far from it the bars begin, in parts of r: far enough that no bar runs into the end of another
    function so3Reach(S) {
      const ways = S.V.map(() => []), onBed = new Set(S.F[S.base]); S.edges.forEach(e => { const d = SLD.unit(SLD.sub(S.V[e.b], S.V[e.a])); ways[e.a].push(d); ways[e.b].push(SLD.mul(d, -1)); });
      return ways.map((list, v) => {
        let far = 1.1; list.forEach((d, i) => list.slice(i + 1).forEach(w => { const c = Math.max(-1, Math.min(1, SLD.dot(d, w))); if (c > -0.999) far = Math.max(far, 1.12 * Math.sqrt((1 + c) / (1 - c))); }));
        if (onBed.has(v)) list.forEach(d => { if (d[2] > 1e-6) far = Math.max(far, 1.05 * (Math.sqrt(1 - d[2] * d[2]) * 1.01 - SO3_FOOT) / d[2]); });
        return far;
      });
    }
    // The thickest bars, in parts of the size of the solid without them
    const so3Thickest = S => { const reach = so3Reach(S); return Math.min(...S.edges.map(e => 0.92 * e.len / (reach[e.a] + reach[e.b]))) * 2; };

    /* ======================== what the tab asks for ======================== */
    const SO3_FACES = ['#d9c79a', '#a9c4cf', '#e6b8a2', '#bcd3b0'];
    // The colours of the drawing: number i as h.fill of the generators, on the paper
    function so3Colour(i, soft) { const pal = PALETTES[state.illumination]; return mkHex(sldTint(pal ? [pal.primary, pal.secondary, pal.accent][i % 3] : SO3_FACES[i % 4], soft ? 0.5 : 0.95)); }
    function so3Make(P, V, width) {
      if (!(width > 0 && width < 1e5)) return { none: SO3_FAIL };
      const kind = V.kind || 'raised', thin = so3Limit(V), tol = so3Tol(V), notes = [], warn = text => notes.push({ text, kind: 'warn' }), pattern = !!P.pat && P.pat !== 'none';
      const raise = (value, least, text) => { if (value >= least - 1e-9) return value; warn(text); return least; };
      const bodies = [], lean = S => { const by = so3Lean(S); notes.push(by > 0.77 ? 'It stands on its largest face. The lowest faces lean out so far that they need supports in the slicer.' : 'It stands on its largest face and needs no supports.'); };
      if (P.inner && P.inner !== 'none') notes.push('Only the outer solid is made, without the one inside it.');
      if (kind === 'frame') {
        const asked = raise(+V.so_bar, thin / (1 - (1 - SO3_FOOT) / 2), `The bars were made as thick as the thinnest wall allows: ${so3Num(thin)} mm.`), one = so3Stand(P, 1, 0), most = so3Thickest(one), top = width * most / (1 + most) * 0.999, least = thin / (1 - (1 - SO3_FOOT) / 2);
        if (top < least) return { none: `Between the corners there is no room for bars as thick as the thinnest wall. It works from a size of ${so3Up(least * (1 + most) / most / 0.999)} mm, or with a smaller thinnest wall.` };
        const thick = Math.min(asked, top); if (thick < asked - 1e-6) warn(`Bars of ${so3Num(asked)} mm do not fit between the corners. They were made ${so3Num(thick)} mm thick.`);
        let reach = thick / 2, S = so3Stand(P, width, reach), made = so3Bars(S, thick / 2, tol);
        for (let turn = 0; turn < 2 && made; turn++) { const span = [0, 1].map(i => { let lo = Infinity, hi = -Infinity; made.pts.forEach(p => { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; }); return hi - lo; }), off = width - Math.max(...span); if (Math.abs(off) < 0.0015) break; reach -= off / 2; S = so3Stand(P, width, reach); made = so3Bars(S, thick / 2, tol); }
        if (!made) return { none: SO3_FAIL };
        const span = Math.max(...S.edges.filter(e => Math.abs(S.V[e.a][2] - S.V[e.b][2]) < 0.35 * e.len && !(S.F[S.base].includes(e.a) && S.F[S.base].includes(e.b))).map(e => e.len).concat([0]));
        notes.push('The bars on the bed are flat below, so the frame stands firmly.'); if (span) notes.push(`Bars that lie almost level hang free over up to ${so3Up(span)} mm. Turn on supports in the slicer; tree supports come off most easily.`);
        return so3Done([Object.assign(made, { name: 'Frame of the solid', col: P3D_BODY })], null, notes);
      }
      const S = so3Stand(P, width, 0); let plan = { fields: S.F.map(() => []), frames: [] };
      if (kind === 'plain') { lean(S); return so3Done([Object.assign(so3Plain(S), { name: 'The solid', col: P3D_BODY })], null, notes); }
      if (kind === 'hollow') {
        const wall = raise(+V.so_wall, thin, `The wall was made as thick as the thinnest wall allows: ${so3Num(thin)} mm.`), deepest = 0.5 * S.rmin; if (thin > deepest) return { none: `The solid is too small for a wall this thick. It works from a size of ${so3Up(width * thin / deepest)} mm, or with a smaller thinnest wall.` };
        const real = Math.min(wall, deepest), shell = 1 - real / S.rmin; if (real < wall - 1e-6) warn(`A wall of ${so3Num(wall)} mm is too thick for this size. It was made ${so3Num(real)} mm thick.`);
        const lines = pattern && V.so_open !== 'window', bar = raise(+V.so_bar, thin / shell, `The bars were made as thick as the thinnest wall allows: ${so3Num(thin)} mm.`), line = lines ? raise(+V.so_line, thin / shell, `The lines were made as wide as the thinnest wall allows: ${so3Num(thin)} mm.`) : 0;
        plan = so3Fields(S, P, V, { rim: Math.max(so3Rim(S, bar, bar, 0), line / 2 + 0.001), line, lines, skip: -1, full: true });
        const holes = plan.fields.reduce((sum, list) => sum + list.length, 0); if (!holes) return { none: 'With bars this thick no opening is left. Make the solid larger or the bars thinner.' };
        const body = so3Body(S, plan, 0, shell); if (!body) return { none: SO3_FAIL };
        notes.push(`Openings: ${holes}`); if (plan.fields.some(list => !list.length)) notes.push('Faces that are too small for an opening stay closed.');
        notes.push('The upper faces hang free inside. If your printer does not bridge that far, turn on supports in the slicer; tree supports come off most easily.');
        return so3Done([Object.assign(body, { name: 'Hollow solid with openings', col: P3D_BODY })], null, notes);
      }
      // lines that stand out, with or without coloured plates between them
      const inlay = kind === 'colours', line = raise(+V.so_line, thin, `The lines were made as wide as the thinnest wall allows: ${so3Num(thin)} mm.`), want = Math.max(inlay ? 0 : 0.05, +V.so_rise), fill = inlay ? Math.max(0.1, +V.so_fill) : 0, most = 0.3 * S.rmin, part = Math.min(1, most / (want + fill)), rise = want * part, deep = (want + fill) * part;
      if (part < 1) warn(`That is too deep for this size. The fields were sunk by ${so3Num(deep)} mm.`);
      plan = so3Fields(S, P, V, { rim: Math.max(so3Rim(S, line, thin, deep), line / 2 + 0.001), line, lines: pattern, skip: S.base, full: false });
      const count = plan.fields.reduce((sum, list) => sum + list.length, 0), body = so3Body(S, plan, deep, 0); if (!body) return { none: SO3_FAIL };
      if (!count) warn('With lines this wide no field is left between them. Make the solid larger or the lines narrower.');
      if (!pattern) notes.push('The drawing has no pattern on the faces, so only the edges stand out.');
      lean(S); notes.push('The face on the bed stays flat.');
      if (!inlay || !count) return so3Done([Object.assign(body, { name: 'Solid with raised lines', col: P3D_BODY })], null, notes);
      const kinds = new Set(S.F.map(f => f.length)).size, plates = so3Plates(S, plan, rise, deep, i => so3Colour(i, !pattern || i < kinds && P.colour !== 'pattern')), single = rise > 0.0005 ? so3Body(S, plan, rise, 0) : so3Plain(S);
      if (!plates || !single) return { none: SO3_FAIL };
      const ink = mkHex(parseColour(state.inkColor || '#241f1c'));
      bodies.push(Object.assign(body, { name: 'Solid with raised lines', col: ink })); plates.forEach((one, i) => bodies.push(Object.assign(one, { name: `Filament ${i + 2}, fields between the lines` })));
      notes.push(`Filaments needed: ${bodies.length}. One is for the solid with its lines, the others for the fields between them.`);
      return so3Done(bodies, single, notes);
    }
    function so3Plain(S) { const tri = []; S.F.forEach(f => { for (let i = 1; i + 1 < f.length; i++) tri.push(f[0], f[i], f[i + 1]); }); return { pts: S.V.slice(), tri }; }

    P3D_REAL['solids'] = {
      size: 'Largest measure (mm)',
      // a length of the edges that was chosen for the paper model gives the size of the print too
      wide: P => { if (!P.edge || P.edge === 30) return null; const S = so3Stand(P, 100, 0), long = Math.max(...S.edges.map(e => e.len)); return Math.max(20, Math.min(400, Math.round(100 * P.edge / long * 10) / 10)); },
      kinds: [['raised', 'Solid with the pattern raised'], ['plain', 'Plain solid'], ['frame', 'Frame of round bars along the edges'], ['hollow', 'Hollow, with openings'], ['colours', 'Solid with coloured fields, for several filaments']],
      settings: [
        { k: 'so_line', label: 'Width of the raised lines (mm)', t: 'range', def: 1.6, min: 0.1, max: 12, step: 0.05, on: V => V.kind === 'raised' || V.kind === 'colours' || (V.kind === 'hollow' && V.so_open !== 'window'), tip: 'How wide the lines of the pattern and the edges are. In a hollow solid they are the bars between the openings.' },
        { k: 'so_rise', label: 'How far the lines stand out (mm)', t: 'range', def: 0.6, min: 0, max: 10, step: 0.05, on: V => V.kind === 'raised' || V.kind === 'colours', tip: 'How deep the fields between the lines lie. The size of the solid stays the same. With coloured fields, 0 makes everything level.' },
        { k: 'so_fill', label: 'Thickness of the coloured fields (mm)', t: 'range', def: 0.8, min: 0.1, max: 10, step: 0.05, on: V => V.kind === 'colours', tip: 'How thick the layer of colour in each field is.' },
        { k: 'so_bar', label: 'Thickness of the bars (mm)', t: 'range', def: 4, min: 0.1, max: 40, step: 0.05, on: V => V.kind === 'frame' || V.kind === 'hollow', tip: 'How thick the bars along the edges are. When they do not fit between the corners they are made thinner, and a line below says so.' },
        { k: 'so_wall', label: 'Thickness of the hollow solid (mm)', t: 'range', def: 2, min: 0.1, max: 30, step: 0.05, on: V => V.kind === 'hollow', tip: 'How thick the faces of the hollow solid are where they are thinnest.' },
        { k: 'so_open', label: 'Where it is open', t: 'sel', def: 'pattern', opts: [['pattern', 'Between the lines of the pattern'], ['window', 'One window in each face']], on: V => V.kind === 'hollow', tip: 'Without a pattern on the faces every face gets one window.' }
      ],
      make: so3Make
    };
    // The plates that show one solid. They have no settings of their own: P is what params gives. The tab must look them up by the plate
    [['platonic-dodecahedron', ['dodeca']], ['platonic-icosahedron', ['icosa']], ['archimedean-solids', ['cubocta', 'tocta', 'icosidodeca']]].forEach(([id, list]) => {
      P3D_REAL[id] = Object.assign({}, P3D_REAL['solids'], { plate: true, wide: () => null, params: v => ({ solid: list[v] || list[0], cut: 0, pat: 'none', colour: 'both', edge: 30 }) });
    });
