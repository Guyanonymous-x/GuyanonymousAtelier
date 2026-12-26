    /**
     * ============================================================================
     * V11 CURVED STRAPWORK (idea 30) AND REGIONAL STYLES (idea 32)
     *
     * One engine, CST, draws both. It works in mm, with a tiling from ISLAMIC (or one of three of our own here):
     *   1. cstTiles(P, R)     the tiles of the field, and the shifts T1, T2 when it repeats
     *   2. cstMotif(tile, P)  the lines in one tile. Every tile edge has its middle M; there two lines start at the contact angle, "N" on the side of
     *                         the next corner and "P" on the side of the corner before. Lines through one M in two tiles always lie in each other's
     *                         direction, so a line runs on smoothly into the next tile, whatever it does in between.
     *                         A strand is { from, to, nodes, bows }: from the middle of one edge to the middle of another, over nodes, each piece an arc.
     *   3. Equal tiles have equal lines: one of each kind (a "proto") is worked out, cut into closed pieces with makeFaces, and copied.
     *   4. cstField joins the strands of all tiles into long lines ("chains"), and the pieces round the corners of the tiles into whole fields.
     *   5. cstDraw paints the fields, the bands and the lines, and the frame with its border.
     * A line is a list of cubic pieces [x0, y0, x1, y1, x2, y2, x3, y3], the way the canvas and the SVG have them.
     * ============================================================================
     */
    const CST = (() => {
      const plus = (a, b) => [a[0] + b[0], a[1] + b[1]], minus = (a, b) => [a[0] - b[0], a[1] - b[1]], times = (a, k) => [a[0] * k, a[1] * k];
      const size = a => Math.sqrt(a[0] * a[0] + a[1] * a[1]), cross = (a, b) => a[0] * b[1] - a[1] * b[0], dot = (a, b) => a[0] * b[0] + a[1] * b[1];
      const unit = a => { const l = size(a) || 1; return [a[0] / l, a[1] / l]; };
      const spin = (a, w) => { const co = Math.cos(w), si = Math.sin(w); return [a[0] * co - a[1] * si, a[0] * si + a[1] * co]; };
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const middle = pts => times(pts.reduce(plus, [0, 0]), 1 / pts.length);
      const inside = (poly, p) => { let on = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; };
      const segDist = (p, a, b) => { const ab = minus(b, a), t = Math.max(0, Math.min(1, dot(minus(p, a), ab) / (dot(ab, ab) || 1))); return size(minus(p, plus(a, times(ab, t)))); };
      // where p + t d and q + u e meet
      const meet = (p, d, q, e) => { const den = cross(d, e); if (Math.abs(den) < 1e-9) return null; const w = minus(q, p); return { t: cross(w, e) / den, u: cross(w, d) / den }; };

      /* ---------------- 1. tilings ---------------- */
      const reg = (x, y, n, R, start) => ISLAMIC.regPoly(x, y, n, R, start), XY = p => ({ x: p[0], y: p[1] });
      const ap10 = 1 / (2 * Math.tan(Math.PI / 10)), ap12 = 1 + Math.sqrt(3) / 2, ap16 = 1 / (2 * Math.tan(Math.PI / 16));
      const round10 = 1 / (2 * Math.sin(Math.PI / 10)), round12 = 1 / (2 * Math.sin(Math.PI / 12)), round16 = 1 / (2 * Math.sin(Math.PI / 16));
      const at = (r, deg) => [r * Math.cos(deg * DEG), r * Math.sin(deg * DEG)];
      const OWN = {
        // regular decagons that share four edges each; between them lies a hexagon with two corners pointing inwards, like a bow tie
        x10: (() => { const T1 = [2 * ap10, 0], T2 = at(2 * ap10, 72), both = plus(T1, T2), v = (o, deg) => XY(plus(o, at(round10, deg))); return { T1: XY(T1), T2: XY(T2), protos: () => [reg(0, 0, 10, round10, 18), [v([0, 0], 18), v([0, 0], 54), v(T2, 306), v(both, 198), v(both, 234), v(T1, 126)]] }; })(),
        // regular dodecagons in rows and columns; a square with four triangles fills the place between four of them
        x12: { T1: XY([2 * ap12, 0]), T2: XY([0, 2 * ap12]), fillTri: true, protos: () => [reg(0, 0, 12, round12, 15), reg(ap12, ap12, 4, Math.SQRT1_2, 45)] },
        // regular 16-sided tiles in rows and columns; the place between four of them is one tile with twelve edges
        x16: { T1: XY([2 * ap16, 0]), T2: XY([0, 2 * ap16]), protos: () => { const gap = []; [[0, 0, 11.25], [0, 1, 281.25], [1, 1, 191.25], [1, 0, 101.25]].forEach(([i, j, from]) => { for (let k = 0; k < 3; k++) gap.push(XY(plus([2 * ap16 * i, 2 * ap16 * j], at(round16, from + 22.5 * k)))); }); return [reg(0, 0, 16, round16, 11.25), gap]; } }
      };
      const TILINGS = Object.keys(ISLAMIC.TILINGS).map(k => [k, ISLAMIC.TILINGS[k].name]).concat([
        ['x10', 'Decagons and bow ties'], ['x12', 'Dodecagons in rows, with squares and triangles'], ['x16', '16-sided tiles in rows']
      ], Object.keys(ISLAMIC.DUAL_NAMES).map(k => ['d:' + k, ISLAMIC.DUAL_NAMES[k]]), [['ros', 'Rosette: one star in the middle, pentagons round it']]);
      const defOf = key => OWN[key] || ISLAMIC.TILINGS[key.replace('d:', '')];

      // The tiles in mm, { pts, big }, each running the same way round; T1 and T2 in mm, or null
      function cstTiles(P, R, reach, box) {
        if (P.tiling === 'ros') {
          const patch = ISLAMIC.rosettePatch(P.points), k = 0.985 * R / patch.outerR;
          return { T1: null, T2: null, shift: [0, 0], tiles: patch.tiles.map(t => ({ pts: t.map(p => spin([p.x * k, p.y * k], P.turn * DEG)) })) };
        }
        const def = defOf(P.tiling), dual = P.tiling.startsWith('d:'), w = P.turn * DEG, e = P.edge, put = p => spin([p.x * e, p.y * e], w);
        const T1 = put(def.T1), T2 = put(def.T2), shift = P.mid === 'far' ? times(plus(T1, T2), -0.5) : P.mid === 'half' ? times(T1, -0.5) : [0, 0];
        const more = 2.2 + (OWN[P.tiling] ? 2.5 : dual ? 3.5 : 0), cover = (reach + size(shift)) / e + more, wide = box ? [box[0] + more * e, box[1] + more * e] : [1e9, 1e9];
        let polys = ISLAMIC.latticeTiles(def, cover + (dual ? 3 : 0));
        if (dual) polys = ISLAMIC.dualTiles(polys, cover);
        return { T1, T2, shift, tiles: polys.map(t => ({ pts: t.map(p => plus(put(p), shift)) })).filter(t => { const m = middle(t.pts); return Math.abs(m[0]) <= wide[0] && Math.abs(m[1]) <= wide[1]; }) };
      }

      /* ---------------- lines as cubic pieces ---------------- */
      // an arc from a to b that leaves a turned by w (radians) from the straight line; w = 0 is straight
      function bow(a, b, w) {
        const d = minus(b, a), L = size(d), k = Math.abs(w) < 1e-4 ? 1 / 3 : 4 / 3 * Math.tan(w / 2) / (2 * Math.sin(w)), u = times(d, k), c1 = plus(a, spin(u, w)), c2 = minus(b, spin(u, -w));
        const seg = [a[0], a[1], c1[0], c1[1], c2[0], c2[1], b[0], b[1]]; seg.straight = Math.abs(w) < 1e-4 || L < 1e-6;
        return seg;
      }
      const pointAt = (s, t) => { const v = 1 - t, a = v * v * v, b = 3 * v * v * t, c = 3 * v * t * t, d = t * t * t; return [a * s[0] + b * s[2] + c * s[4] + d * s[6], a * s[1] + b * s[3] + c * s[5] + d * s[7]]; };
      const startDir = s => unit(s.straight || Math.hypot(s[2] - s[0], s[3] - s[1]) < 1e-7 ? [s[6] - s[0], s[7] - s[1]] : [s[2] - s[0], s[3] - s[1]]);
      const endDir = s => unit(s.straight || Math.hypot(s[6] - s[4], s[7] - s[5]) < 1e-7 ? [s[6] - s[0], s[7] - s[1]] : [s[6] - s[4], s[7] - s[5]]);
      const turnBack = s => { const r = [s[6], s[7], s[4], s[5], s[2], s[3], s[0], s[1]]; r.straight = s.straight; return r; };
      function part(s, t0, t1) {
        const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const cut = (q, t) => { const [a, b, c, d] = q, ab = lerp(a, b, t), bc = lerp(b, c, t), cd = lerp(c, d, t), x = lerp(ab, bc, t), y = lerp(bc, cd, t), m = lerp(x, y, t); return [[a, ab, x, m], [m, y, cd, d]]; };
        let q = [[s[0], s[1]], [s[2], s[3]], [s[4], s[5]], [s[6], s[7]]];
        if (t1 < 1) q = cut(q, t1)[0];
        if (t0 > 0) q = cut(q, t0 / t1)[1];
        const out = q.flat(); out.straight = s.straight; return out;
      }
      const longOf = s => { let l = 0, p = pointAt(s, 0); for (let i = 1; i <= 8; i++) { const q = pointAt(s, i / 8); l += size(minus(q, p)); p = q; } return l; };
      // the points of a piece, without the first
      function dotsOf(s) {
        if (s.dots) return s.dots;
        if (s.straight) return [[s[6], s[7]]];
        const u = startDir(s), m = unit([s[4] - s[2], s[5] - s[3]]), v = endDir(s), turn = Math.abs(Math.atan2(cross(u, m), dot(u, m))) + Math.abs(Math.atan2(cross(m, v), dot(m, v)));
        const n = Math.max(3, Math.min(40, Math.ceil(turn / (8 * DEG)))), out = [];
        for (let i = 1; i <= n; i++) out.push(i === n ? [s[6], s[7]] : pointAt(s, i / n));
        s.dots = out;
        return out;
      }
      const flat = segs => [[segs[0][0], segs[0][1]]].concat(...segs.map(dotsOf));

      /* ---------------- 2. the lines in one tile ---------------- */
      // tile: { pts, big, n, regular }. Gives [{ from: { e, side }, to: { e, side }, nodes: [[p, kind]], bows }] with kind 'tip' or 'turn'
      function strandsOf(tile, P) {
        const pts = tile.pts, n = pts.length, c = tile.c, alpha = P.angle * DEG, out = [];
        const curved = P.mix === 'all' || P.mix === 'turns' || (P.mix === 'large') === tile.big, bend = curved ? P.bend * 0.42 * DEG : 0;
        const edges = pts.map((a, i) => { const b = pts[(i + 1) % n], e = unit(minus(b, a)); return { a, b, m: mid(a, b), e, nrm: [-e[1], e[0]], L: size(minus(b, a)) }; });
        const corner = i => { const p = pts[(i + 1) % n], a = minus(pts[i], p), b = minus(pts[(i + 2) % n], p); let w = Math.atan2(cross(b, a), dot(b, a)); if (w < 0) w += TAU; return w; };   // the angle inside, between edge i and the next
        // how far the arcs may bend at a corner of w: the line must stay on its own side, and arrive before it crosses the middle
        const limit = (b, w) => { let v = Math.max(b, (alpha + w / 2 - Math.PI + 7 * DEG) / 2); v = Math.min(v, (alpha + w / 2 - 9 * DEG) / 2); return Math.max(alpha - 87 * DEG, Math.min(alpha - 6 * DEG, v)); };
        const ray = (i, side, w) => { const E = edges[i]; return side === 'N' ? plus(times(E.e, Math.cos(w)), times(E.nrm, Math.sin(w))) : plus(times(E.e, -Math.cos(w)), times(E.nrm, Math.sin(w))); };
        const into = p => inside(pts, p) || edges.some(E => segDist(p, E.a, E.b) < 1e-4 * E.L);
        const clear = (p, q) => [0.25, 0.5, 0.75, 1].every(t => into(plus(p, times(minus(q, p), t))));
        const push = (i, j, nodes, bows) => out.push({ from: { e: i, side: 'N' }, to: { e: j, side: 'P' }, nodes, bows });

        if (tile.regular && n >= 6 && P.motif !== 'star' && (tile.big || P.small)) {
          const ap = size(minus(edges[0].m, c)), sector = Math.PI / n, axis = i => Math.atan2(edges[(i + n) % n].m[1] - c[1], edges[(i + n) % n].m[0] - c[0]);
          const polar = (r, base, w) => { const v = base + w; return [c[0] + r * Math.cos(v), c[1] + r * Math.sin(v)]; };
          const b = limit(bend, corner(0)), tau = alpha - b;
          if (P.motif === 'deep') {
            // the straight line of the ray is followed past its first partner, as long as it still runs inwards
            const most = Math.max(1, Math.min(Math.floor((n - 1) / 2), Math.floor(tau / sector + 0.02))), r = Math.min(most, P.depth), w = r * sector, far = ap * Math.cos(tau) / Math.cos(tau - w);
            for (let i = 0; i < n; i++) push(i, (i + r) % n, [[polar(far, axis(i), w), 'tip']], [b, b]);
            return out;
          }
          // a rosette: petals of the same width all along, then a star in the middle
          const gr = ap * Math.cos(tau) / Math.cos(tau - sector), w = gr * Math.sin(sector) * P.petal / 100, xs = ap - w * Math.tan(tau), ri = w / Math.sin(sector);
          const rd = ri * (0.36 + 0.56 * P.star / 100), si = b * 0.7, sd = -b * 0.55;
          const inner = [ri, 0], dent = [rd * Math.cos(sector), rd * Math.sin(sector)], way = unit(minus(dent, inner)), foot = Math.atan2(-dot(inner, way) * way[1] + inner[1], inner[0] - dot(inner, way) * way[0]);
          const deep = Math.max(1, Math.min(P.inner, Math.floor(foot / sector + 0.02))), wi = deep * sector, hit = meet(inner, way, [0, 0], [Math.cos(wi), Math.sin(wi)]), tipR = hit && hit.u > 0 ? hit.u : rd;
          for (let i = 0; i < n; i++) {
            const next = i + 1 + deep, S = (k, sg) => { const v = axis(k), d = [Math.cos(v), Math.sin(v)], q = [-d[1], d[0]]; return plus(c, plus(times(d, xs), times(q, sg * w))); };
            push(i, next % n, [[S(i, 1), 'turn'], [polar(ri, axis(i), sector), 'cross'], [polar(tipR, axis(i), sector + wi), 'tip'], [polar(ri, axis(i), sector + 2 * wi), 'cross'], [S(next, -1), 'turn']], [b, si, sd, sd, si, b]);
          }
          return out;
        }

        // a star: each line stops where it meets its partner from the next edge
        const free = new Set(edges.flatMap((E, i) => [i + 'N', i + 'P'])), turns = P.mix === 'turns';
        for (let i = 0; i < n; i++) {
          const w = corner(i), j = (i + 1) % n; if (w > Math.PI - 1e-6) continue;
          const b = turns && n % 2 === 0 && i % 2 ? 0 : limit(bend, w), d1 = ray(i, 'N', alpha - b), d2 = ray(j, 'P', alpha - b), h = meet(edges[i].m, d1, edges[j].m, d2);
          const gap = minus(edges[j].m, edges[i].m), tip = h ? (h.t > 1e-7 && h.u > 1e-7 ? plus(edges[i].m, times(d1, h.t)) : null) : Math.abs(cross(gap, d1)) < 1e-6 * size(gap) && dot(gap, d1) > 0 ? times(plus(edges[i].m, edges[j].m), 0.5) : null;
          if (!tip || !clear(edges[i].m, tip) || !clear(edges[j].m, tip)) continue;
          push(i, j, [[tip, 'tip']], [b, b]); free.delete(i + 'N'); free.delete(j + 'P');
        }
        out.count = out.length;
        // corners that point inwards, and odd shapes: the lines that are left take the nearest one they meet
        const pairs = [], left = [...free].map(k => ({ i: parseInt(k, 10), side: k.slice(-1) })), half = bend * 0.5;
        left.forEach((p, x) => left.forEach((q, y) => {
          if (y <= x || p.i === q.i) return;
          const b = Math.max(alpha - 87 * DEG, Math.min(alpha - 6 * DEG, half)), d1 = ray(p.i, p.side, alpha - b), d2 = ray(q.i, q.side, alpha - b), h = meet(edges[p.i].m, d1, edges[q.i].m, d2);
          if (!h || h.t < 1e-7 || h.u < 1e-7) return;
          const tip = plus(edges[p.i].m, times(d1, h.t)); if (!clear(edges[p.i].m, tip) || !clear(edges[q.i].m, tip)) return;
          pairs.push({ p, q, tip, b, long: Math.round((h.t + h.u) * 1e4 / edges[0].L) });
        }));
        pairs.sort((a, b) => a.long - b.long);
        const join = (p, q, nodes, b) => { const sp = p.side === 'N' ? 1 : -1, sq = q.side === 'P' ? 1 : -1; out.push({ from: { e: p.i, side: p.side }, to: { e: q.i, side: q.side }, nodes, bows: nodes.length ? [b * sp, b * sq] : null }); };
        pairs.forEach(o => { const a = o.p.i + o.p.side, b = o.q.i + o.q.side; if (!free.has(a) || !free.has(b)) return; free.delete(a); free.delete(b); join(o.p, o.q, [[o.tip, 'tip']], o.b); });
        const rest = left.filter(o => free.has(o.i + o.side));
        while (rest.length > 1) {
          // no partner in reach: one smooth line to the nearest edge middle that is left
          const p = rest.shift(), near = rest.map((q, k) => [size(minus(edges[q.i].m, edges[p.i].m)) + (q.i === p.i ? 1e6 : 0), k]).sort((a, b) => a[0] - b[0])[0], q = rest.splice(near[1], 1)[0];
          join(p, q, [], 0);
        }
        return out;
      }
      // A strand as cubic pieces: arcs between its nodes, then the corners made round or into loops
      function piecesOf(st, tile, P) {
        const M = i => mid(tile.pts[i], tile.pts[(i + 1) % tile.n]), a = M(st.from.e), z = M(st.to.e), pts = [a, ...st.nodes.map(o => o[0]), z], L = size(minus(tile.pts[1], tile.pts[0]));
        if (!st.nodes.length) {
          const w = P.angle * DEG, dir = (i, side) => { const p = tile.pts[i], q = tile.pts[(i + 1) % tile.n], e = unit(minus(q, p)), nr = [-e[1], e[0]], sg = side === 'N' ? 1 : -1; return plus(times(e, sg * Math.cos(w)), times(nr, Math.sin(w))); };
          const k = 0.4 * size(minus(z, a)), c1 = plus(a, times(dir(st.from.e, st.from.side), k)), c2 = plus(z, times(dir(st.to.e, st.to.side), k));
          return [[...a, ...c1, ...c2, ...z]];
        }
        let segs = st.bows.map((w, i) => bow(pts[i], pts[i + 1], w));
        if (P.ends === 'sharp') return segs;
        const lens = segs.map(longOf), want = P.round / 100, out = [];
        const cutOf = k => Math.min(want * 0.9 * L, 0.46 * Math.min(lens[k], lens[k + 1]) * Math.min(1, 0.4 + want));
        for (let k = 0; k < segs.length; k++) {
          const kind = k < st.nodes.length ? st.nodes[k][1] : '', before = k ? st.nodes[k - 1][1] : '', soft = x => x && !(P.ends === 'loop' && x === 'tip');
          const t0 = soft(before) ? cutOf(k - 1) / lens[k] : 0, t1 = soft(kind) ? 1 - cutOf(k) / lens[k] : 1;
          out.push(t0 || t1 < 1 ? part(segs[k], t0, t1) : segs[k]);
          if (!kind) continue;
          if (soft(kind)) {
            const nextCut = part(segs[k + 1], cutOf(k) / lens[k + 1], 1), s = out[out.length - 1], p = [s[6], s[7]], q = [nextCut[0], nextCut[1]], u = endDir(s), v = startDir(nextCut), h = meet(p, u, q, v), gap = size(minus(q, p));
            const bent = Math.acos(Math.max(-1, Math.min(1, dot(u, v)))), kk = h && h.t > 0 && h.u < 0 && h.t < 3 * gap && -h.u < 3 * gap ? [h.t, -h.u].map(x => x * 4 / 3 * Math.tan(bent / 4) / Math.max(1e-6, Math.tan(bent / 2))) : [gap / 3, gap / 3];
            const c1 = plus(p, times(u, kk[0])), c2 = minus(q, times(v, kk[1])), r = [...p, ...c1, ...c2, ...q]; r.straight = bent < 1e-3; out.push(r);
          } else {
            const p = pts[k + 1], u = endDir(segs[k]), v = startDir(segs[k + 1]), room = loopSize(p, u, v, tile, want * L * 2.6);
            if (room > 0.02 * L) out.push([...p, ...plus(p, times(u, room)), ...minus(p, times(v, room)), ...p]);
          }
        }
        return out;
      }
      // How far a loop beyond the tip p may reach, so that it stays in its own part of the tile
      function loopSize(p, u, v, tile, want) {
        const c = tile.c, r = size(minus(p, c)), base = Math.atan2(p[1] - c[1], p[0] - c[0]), ways = tile.regular ? [] : tile.tips.map(q => Math.atan2(q[1] - c[1], q[0] - c[0]) - base).map(w => Math.abs(Math.atan2(Math.sin(w), Math.cos(w)))).filter(w => w > 1e-3), room = tile.regular ? Math.PI / tile.n * 0.94 : Math.min(Math.PI / 3, ...ways.map(w => w * 0.46));
        if (r < 1e-3) return 0;
        const others = tile.regular ? [] : tile.paths.filter(list => list.every(q => size(minus(q, p)) > 1e-6)), hits = (a, b) => others.some(list => list.some((q, i) => { if (!i) return false; const h = meet(a, minus(b, a), list[i - 1], minus(q, list[i - 1])); return h && h.t >= 0 && h.t <= 1 && h.u >= 0 && h.u <= 1; }));
        for (let L = want; L > want * 0.05; L *= 0.92) {
          const s = [...p, ...plus(p, times(u, L)), ...minus(p, times(v, L)), ...p]; let ok = true, was = p;
          for (let i = 1; i < 16 && ok; i++) { const q = minus(pointAt(s, i / 16), c), l = size(q); let w = Math.atan2(q[1], q[0]) - base; w = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))); if (l < 0.1 * r || w > room || !inside(tile.pts, plus(q, c)) || hits(was, plus(q, c))) ok = false; was = plus(q, c); }
          if (ok) return L;
        }
        return 0;
      }

      /* ---------------- 3. one tile of each kind ---------------- */
      // the length of each edge and the turn at its end, to find equal tiles
      const shapeOf = pts => pts.map((p, i) => { const q = pts[(i + 1) % pts.length], r = pts[(i + 2) % pts.length], a = minus(q, p), b = minus(r, q); return [size(a), Math.atan2(cross(a, b), dot(a, b))]; });
      function protoOf(tile, list, P) {
        const n = tile.pts.length, sh = shapeOf(tile.pts), dirOf = (pts, i) => { const d = minus(pts[(i + 1) % n], pts[i]); return Math.atan2(d[1], d[0]); };
        for (const pr of list) {
          if (pr.n !== n) continue;
          for (let k = 0; k < n; k++) if (pr.shape.every((o, i) => Math.abs(o[0] - sh[(i + k) % n][0]) < 1e-3 && Math.abs(o[1] - sh[(i + k) % n][1]) < 1e-4)) return { pr, k, w: dirOf(tile.pts, k) - dirOf(pr.pts, 0) };
        }
        const pr = { pts: tile.pts, n, shape: sh, c: middle(tile.pts), regular: sh.every(o => Math.abs(o[0] - sh[0][0]) < 1e-3 && Math.abs(o[1] - sh[0][1]) < 1e-4) };
        list.push(pr);
        return { pr, k: 0, w: 0 };
      }
      // The strands of a proto, and the closed pieces between them. Pieces that lie on the edge of the tile are kept as the paths between two edge middles
      function fillProto(pr, P) {
        pr.strands = strandsOf(pr, P);
        const edgeMid = e => mid(pr.pts[e], pr.pts[(e + 1) % pr.n]);
        pr.tips = pr.strands.flatMap(st => st.nodes.filter(o => o[1] === 'tip').map(o => o[0])); pr.paths = pr.strands.map(st => [edgeMid(st.from.e), ...st.nodes.map(o => o[0]), edgeMid(st.to.e)]);
        pr.strands.forEach(st => { st.segs = piecesOf(st, pr, P); });
        const n = pr.n, mids = pr.pts.map((p, i) => mid(p, pr.pts[(i + 1) % n])), outline = pr.pts.flatMap((p, i) => [p, mids[i]]);
        const faces = makeFaces(pr.strands.map(st => ({ pts: flat(st.segs), closed: false })).concat([{ pts: outline, closed: true }]), { snap: 0.004, minArea: 0.003 });
        pr.inner = []; pr.outer = []; pr.odd = [];
        if (faces.tooMany) return;
        const edgeOf = (a, b) => pr.pts.findIndex((p, i) => { const q = pr.pts[(i + 1) % n]; return segDist(a, p, q) < 0.006 && segDist(b, p, q) < 0.006; }), midOf = p => mids.findIndex(m => size(minus(m, p)) < 0.03);
        faces.forEach(f => {
          const pts = f.pts, len = pts.length, onEdge = pts.map((p, i) => edgeOf(p, pts[(i + 1) % len]) >= 0);
          if (!onEdge.some(Boolean)) {
            const role = inside(pts, pr.c) && !f.holes.some(h => inside(h, pr.c)) ? 'centre' : pts.some(p => midOf(p) >= 0) ? 'petal' : 'small';
            pr.inner.push({ role, loops: [pts, ...f.holes] }); return;
          }
          const first = onEdge.findIndex((on, i) => on && !onEdge[(i + 1) % len]), runs = []; let run = null;
          if (first < 0) { pr.odd.push(pts); return; }
          for (let k = 1; k <= len; k++) { const i = (first + k) % len; if (!onEdge[i]) { if (!run) { run = [pts[i]]; runs.push(run); } run.push(pts[(i + 1) % len]); } else run = null; }
          const parts = runs.map(r => ({ pts: r, start: midOf(r[0]), end: midOf(r[r.length - 1]) }));
          if (parts.some(o => o.start < 0 || o.end < 0)) pr.odd.push(pts); else pr.outer.push(...parts);
        });
      }

      // Tiles with unequal corners have room for the star only up to some angle: the highest one, at most P.angle, at which every pair of
      // lines still meets well inside its tile. Regular tiles and the tiles with corners that point inwards always work.
      function roomFor(protos, P) {
        const odd = protos.filter(pr => !pr.regular && pr.shape.every(o => o[1] > 1e-6)); if (!odd.length) return P.angle;
        const fits = angle => odd.every(pr => { const Q = Object.assign({}, P, { angle, motif: 'star' }), list = strandsOf(pr, Q); return list.count === pr.n && list.every(st => st.nodes.every(o => pr.pts.every((p, i) => segDist(o[0], p, pr.pts[(i + 1) % pr.n]) > 0.04 * pr.shape[0][0]))); });
        for (let angle = P.angle; angle > 14; angle -= 1) if (fits(angle)) return angle;
        return Math.min(P.angle, 15);
      }

      /* ---------------- 4. the whole field ---------------- */
      function pointIds(step) {
        const grid = new Map(); let count = 0;
        return p => {
          const x = Math.round(p[0] / step), y = Math.round(p[1] / step);
          for (let i = x - 1; i <= x + 1; i++) for (let j = y - 1; j <= y + 1; j++) { const got = grid.get(i + ',' + j); if (got && Math.abs(got.p[0] - p[0]) < step && Math.abs(got.p[1] - p[1]) < step) return got.id; }
          grid.set(x + ',' + y, { p, id: count }); return count++;
        };
      }
      function cstField(P, R, reach, box) {
        const field = cstTiles(P, R, reach, box), tiles = field.tiles, most = Math.max(...tiles.map(t => t.pts.length)), protos = [], idOf = pointIds(0.02), at = [];
        tiles.forEach((t, ti) => {
          const got = protoOf(t, protos, P), n = t.pts.length, co = Math.cos(got.w), si = Math.sin(got.w), o = got.pr.pts[0], q = t.pts[got.k];
          t.pr = got.pr; t.k = got.k; t.map = (x, y) => { const dx = x - o[0], dy = y - o[1]; return [q[0] + dx * co - dy * si, q[1] + dx * si + dy * co]; };
          t.mids = t.pts.map((p, i) => idOf(mid(p, t.pts[(i + 1) % n])));
          t.mids.forEach((id, e) => { (at[id] = at[id] || []).push([ti, e]); });
        });
        protos.forEach(pr => { pr.big = pr.n === most; }); const angle = roomFor(protos, P), used = Object.assign({}, P, { angle });
        protos.forEach(pr => fillProto(pr, used));
        const edgeIn = (t, e) => (e + t.k) % t.pts.length, midIn = (t, e) => t.mids[edgeIn(t, e)], other = (id, ti) => (at[id] || []).find(o => o[0] !== ti);

        // strands into chains. A line that ends on the N side of an edge goes on, on the N side of the same edge, in the next tile
        const ends = new Map(), strands = [];
        tiles.forEach((t, ti) => t.pr.strands.forEach(st => {
          const no = strands.length; strands.push({ t, ti, st, used: false });
          [['from', st.from], ['to', st.to]].forEach(([which, o]) => ends.set(midIn(t, o.e) + o.side + ti, [no, which, ti, midIn(t, o.e), o.side]));
        }));
        const place = (t, s) => { const a = t.map(s[0], s[1]), b = t.map(s[2], s[3]), c = t.map(s[4], s[5]), d = t.map(s[6], s[7]), out = [...a, ...b, ...c, ...d]; out.straight = s.straight; return out; };
        const follow = (no, which) => { const s = strands[no], o = s.st[which], t = s.t, id = midIn(t, o.e), next = other(id, s.ti); return next ? ends.get(id + o.side + next[0]) : null; };
        const chains = [], walk = (from, which) => {
          // from the end "which" of a strand onwards; gives pieces in walking order
          const segs = []; let cur = follow(from, which), closed = false;
          while (cur) {
            const s = strands[cur[0]]; if (s.used) { closed = cur[0] === from; break; }
            s.used = true; const own = s.st.segs.map(g => place(s.t, g)), fwd = cur[1] === 'from';
            segs.push(...(fwd ? own : own.reverse().map(turnBack)));
            cur = follow(cur[0], fwd ? 'to' : 'from');
          }
          return { segs, closed };
        };
        strands.forEach((s, i) => {
          if (s.used) return; s.used = true;
          const own = s.st.segs.map(g => place(s.t, g)), on = walk(i, 'to');
          if (on.closed) { chains.push({ segs: own.concat(on.segs), closed: true }); return; }
          const back = walk(i, 'from');
          chains.push({ segs: back.segs.reverse().map(turnBack).concat(own, on.segs), closed: false });
        });

        // the fields round the corners of the tiles: the paths of all tiles there, joined
        const starts = new Map(), parts = [], edgeFrom = new Map();
        tiles.forEach((t, ti) => {
          t.pr.outer.forEach(o => { const rec = { t, ti, o, used: false }; parts.push(rec); starts.set(midIn(t, o.start) + '/' + ti, rec); });
          if (!field.T1) t.mids.forEach((id, e) => { if (at[id].length === 1) edgeFrom.set(idOf(t.pts[e]), [ti, e]); });
        });
        const gaps = [];
        parts.forEach(rec => {
          if (rec.used) return;
          const loop = []; let cur = rec, whole = true, guard = 0;
          while (cur && !cur.used && guard++ < 400) {
            cur.used = true; cur.o.pts.forEach((p, i) => { if (i || !loop.length) loop.push(cur.t.map(p[0], p[1])); });
            const id = midIn(cur.t, cur.o.end), next = other(id, cur.ti);
            if (next) { cur = starts.get(id + '/' + next[0]); if (!cur) whole = false; continue; }
            // the rim of a rosette: along the edge to the next edge middle on the rim
            if (field.T1) { whole = false; break; }
            const e = edgeIn(cur.t, cur.o.end), corner = cur.t.pts[(e + 1) % cur.t.pts.length], on = edgeFrom.get(idOf(corner));
            loop.push(corner); if (!on) { whole = false; break; }
            const far = tiles[on[0]]; loop.push(mid(far.pts[on[1]], far.pts[(on[1] + 1) % far.pts.length])); cur = starts.get(far.mids[on[1]] + '/' + on[0]);
          }
          if (whole && loop.length > 2) gaps.push({ pts: loop, area: Math.abs(mkArea(loop)) });
        });
        // two kinds of field: the largest, and the others
        const largest = gaps.reduce((m, g) => Math.max(m, g.area), 0); gaps.forEach(g => { g.main = g.area > largest * 0.98; });
        const rim = []; if (!field.T1) { let on = edgeFrom.values().next().value; const from = on; do { rim.push(tiles[on[0]].pts[on[1]]); on = edgeFrom.get(idOf(tiles[on[0]].pts[(on[1] + 1) % tiles[on[0]].pts.length])); } while (on && on !== from && rim.length < 500); }
        return Object.assign(field, { protos, chains, gaps, rim, angle });
      }

      /* ---------------- double lines ---------------- */
      // One side of a line, d away from it. Corners: the inner side is cut where it meets, the outer side goes on until it meets
      function sideOf(chain, d) {
        const runs = []; let run = null;
        chain.segs.forEach((s, i) => {
          const u = startDir(s), prev = i ? endDir(chain.segs[i - 1]) : null, pts = [[s[0], s[1]]].concat(dotsOf(s));
          if (!run || Math.abs(cross(prev, u)) > 0.02 || dot(prev, u) < 0) { run = { pts: [pts[0]], u, dirs: [u] }; runs.push(run); }
          for (let k = 1; k < pts.length; k++) {
            const last = k === pts.length - 1, dir = last ? endDir(s) : unit(minus(pts[k + 1], pts[k - 1])); run.pts.push(pts[k]); run.dirs.push(dir);
          }
          run.v = endDir(s);
        });
        const first = runs[0], last = runs[runs.length - 1];
        if (chain.closed && runs.length > 1 && Math.abs(cross(last.v, first.u)) <= 0.02 && dot(last.v, first.u) > 0) { last.pts.push(...first.pts.slice(1)); last.dirs.push(...first.dirs.slice(1)); last.v = first.v; runs.shift(); }
        const lines = runs.map(r => r.pts.map((p, i) => [p[0] - r.dirs[i][1] * d, p[1] + r.dirs[i][0] * d])), count = lines.length;
        const smooth = chain.closed && count === 1 && Math.abs(cross(last.v, first.u)) <= 0.02 && dot(last.v, first.u) > 0;
        for (let i = 0; i < (chain.closed ? count : count - 1); i++) {
          if (smooth) break;
          const A = lines[i], B = lines[(i + 1) % count], ra = runs[i], rb = runs[(i + 1) % count]; let best = null;
          const na = A.length - 1, nb = B.length - 1, within = cross(ra.v, rb.u) * d > 0;   // only on the inner side of the corner do the two sides cross; the crossing nearest to the corner counts
          for (let far = 0; within && !best && far < 50; far++) for (let x = Math.max(0, far - nb + 1); x <= Math.min(far, na - 1) && !best; x++) {
            const y = far - x, a = A[na - x - 1], a2 = A[na - x], b = B[y], b2 = B[y + 1], h = meet(a, minus(a2, a), b, minus(b2, b));
            if (h && h.t >= -1e-9 && h.t <= 1 + 1e-9 && h.u >= -1e-9 && h.u <= 1 + 1e-9) best = { x, y, p: plus(a, times(minus(a2, a), h.t)) };
          }
          if (best) { A.splice(na - best.x, best.x + 1, best.p); B.splice(0, best.y + 1, best.p); }
          else {
            const a = A[na], b = B[0], h = meet(a, ra.v, b, times(rb.u, -1));
            if (h && h.t > 0 && h.u > 0 && h.t < Math.abs(d) * 9) A.push(plus(a, times(ra.v, h.t)));
          }
        }
        const out = []; let lx = Infinity, ly = 0;
        for (const l of lines) for (const p of l) if (Math.abs(lx - p[0]) + Math.abs(ly - p[1]) > 1e-6) { out.push(p); lx = p[0]; ly = p[1]; }
        if (chain.closed && out.length > 1 && size(minus(out[0], out[out.length - 1])) < 1e-6) out.pop();
        return out;
      }

      /* ---------------- 5. frames and borders ---------------- */
      // outer: the outline, inner: where the pattern ends, inR: the circle that fits in it, reach: its farthest corner
      function frameOf(P, R) { const f = frameShape(P, R), pts = f.arch || f.inner; f.box = [0, 1].map(k => Math.max(...pts.map(p => Math.abs(p[k])))); return f; }
      function frameShape(P, R) {
        const bw = P.border === 'line' ? 0 : Math.min(P.bw, R * 0.3), poly = (n, ap) => Array.from({ length: n }, (x, i) => at(ap / Math.cos(Math.PI / n), (i + 0.5) * 360 / n - 90));
        const box = (hw, hh) => [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], shapes = { square: [R, R], panel: [R * 0.72, R], wide: [R, R * 0.68], arch: [R * 0.72, R] };
        if (P.shape === 'circle') return { round: true, bw, R, r: R - bw, outer: ringPts(R), inner: ringPts(R - bw), inR: R - bw, reach: R - bw };
        if (P.shape === 'eight' || P.shape === 'six') { const n = P.shape === 'eight' ? 8 : 6, ap = R * (n === 8 ? 0.98 : 0.87); const inner = poly(n, ap - bw); return { bw, outer: poly(n, ap), inner, inR: ap - bw, reach: size(inner[0]) }; }
        const [hw, hh] = shapes[P.shape] || shapes.square, inner = box(hw - bw, hh - bw), f = { bw, outer: box(hw, hh), inner, inR: Math.min(hw, hh) - bw, reach: Math.hypot(hw - bw, hh - bw) };
        if (P.shape === 'arch') {
          const x = (hw - bw) * 0.84, top = -(hh - bw) * 0.9, rise = x * 1.22, y0 = top + rise, ra = (x * x + rise * rise) / (2 * x), end = Math.asin(Math.min(1, rise / ra)), n = 14, left = [], base = hh - bw;
          for (let i = 0; i <= n; i++) { const w = end * i / n; left.push([-x + ra - ra * Math.cos(w), y0 - ra * Math.sin(w)]); }
          left[n] = [0, top];
          f.arch = [[-x, base], ...left, ...left.slice(0, n).reverse().map(p => [-p[0], p[1]]), [x, base]]; f.inR = x; f.reach = Math.max(size(f.arch[0]), -top); f.foot = x;
        }
        return f;
      }
      const ringPts = r => Array.from({ length: 144 }, (x, i) => at(r, i * 2.5));
      // small shapes of a border, in a unit 1 long and 1 high (0 is the side of the pattern); the first list is filled and drawn
      const BORDERS = {
        diamonds: { long: 1, shapes: [[[0, 0.5], [0.5, 0], [1, 0.5], [0.5, 1]]] },
        zigzag: { long: 0.9, shapes: [[[0, 0], [0.5, 1], [1, 0]]] },
        steps: { long: 1.25, shapes: [[[0.08, 0], [0.08, 1 / 3], [0.25, 1 / 3], [0.25, 2 / 3], [0.4, 2 / 3], [0.4, 1], [0.6, 1], [0.6, 2 / 3], [0.75, 2 / 3], [0.75, 1 / 3], [0.92, 1 / 3], [0.92, 0]]] },
        checks: { long: 1, shapes: [[[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], [[0.5, 0.5], [1, 0.5], [1, 1], [0.5, 1]]] }
      };
      function borderShapes(P, f) {
        const kind = BORDERS[P.border]; if (!kind || f.bw < 0.4) return { list: [], corners: [] };
        const list = [], corners = [], bw = f.bw;
        const side = (map, long) => { const n = Math.max(2, Math.round(long / (bw * kind.long))); for (let i = 0; i < n; i++) kind.shapes.forEach(s => list.push(s.flatMap((p, k) => { const q = s[(k + 1) % s.length], steps = f.round && Math.abs(q[0] - p[0]) > 1e-6 ? 5 : 1; return Array.from({ length: steps }, (x, j) => map((i + p[0] + (q[0] - p[0]) * j / steps) / n, p[1] + (q[1] - p[1]) * j / steps)); }))); };
        if (f.round) { side((u, v) => at(f.r + v * bw, u * 360 - 90), TAU * (f.r + bw * 0.3)); return { list, corners }; }
        const I = f.inner, n = I.length;
        I.forEach((p, i) => {
          const q = I[(i + 1) % n], o = I[(i + n - 1) % n], u = unit(minus(q, p)), nr = [u[1], -u[0]], w = unit(minus(p, o)), nw = [w[1], -w[0]];
          side((s, v) => plus(plus(p, times(minus(q, p), s)), times(nr, v * bw)), size(minus(q, p)));
          corners.push([p, plus(p, times(nw, bw)), f.outer[i], plus(p, times(nr, bw))]);
        });
        return { list, corners };
      }

      /* ---------------- colours ---------------- */
      const COLOURS = [['none', 'None', null], ['p1', 'Palette, first colour', 0], ['p2', 'Palette, second colour', 1], ['p3', 'Palette, third colour', 2],
        ['white', 'White', '#fbfaf5'], ['cream', 'Cream', '#f1e6c8'], ['sand', 'Sand', '#dcc08a'], ['ochre', 'Ochre', '#d29a2f'], ['gold', 'Gold', '#c9a23a'], ['orange', 'Orange', '#d8752c'], ['brick', 'Brick red', '#a9472f'], ['red', 'Tomato red', '#c8352b'], ['rose', 'Rose', '#d99a94'], ['plum', 'Plum', '#6b3450'],
        ['sky', 'Light blue', '#8fbfd6'], ['turquoise', 'Turquoise', '#2a9d9c'], ['blue', 'Cobalt blue', '#23539f'], ['navy', 'Dark blue', '#1a2c57'], ['mint', 'Light green', '#a9cdb0'], ['green', 'Green', '#2f7d4f'], ['forest', 'Dark green', '#1e4d3a'], ['tan', 'Light brown', '#b48a5a'], ['brown', 'Brown', '#6f4526'], ['stone', 'Stone grey', '#b9b3a6'], ['black', 'Black', '#23211f']];
      const colourOf = (key, h) => { const c = COLOURS.find(o => o[0] === key); return !c || c[2] === null ? null : typeof c[2] === 'number' ? h.fill(c[2]) : c[2]; };

      /* ---------------- drawing ---------------- */
      const memoKeys = ['tiling', 'points', 'edge', 'turn', 'mid', 'angle', 'bend', 'mix', 'motif', 'small', 'depth', 'petal', 'star', 'inner', 'ends', 'round'];
      const fieldOf = (P, f) => memo('cst', JSON.stringify(memoKeys.map(k => P[k]).concat(f.inR, f.reach, f.box)), () => cstField(P, f.inR, f.reach, f.box));
      function trace(h, chain) {
        const c = h.c, s = h.s; c.moveTo(chain.segs[0][0] * s, chain.segs[0][1] * s);
        chain.segs.forEach(g => (g.straight ? c.lineTo(g[6] * s, g[7] * s) : c.bezierCurveTo(g[2] * s, g[3] * s, g[4] * s, g[5] * s, g[6] * s, g[7] * s)));
        if (chain.closed) c.closePath();
      }
      function paint(h, loops, col) {
        if (!col || !loops.length) return; const c = h.c, s = h.s;
        c.save(); c.globalAlpha = 1; c.fillStyle = col; c.beginPath(); loops.forEach(pts => { pts.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s))); c.closePath(); }); c.fill(); c.restore();
      }
      const clipTo = (h, f) => { const c = h.c, s = h.s; if (f.round) { h.clipCircle(f.r); return; } c.beginPath(); (f.arch || f.inner).forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s))); c.closePath(); c.clip(); };
      const nearest = (tiles, pr) => { let best = null, least = Infinity; tiles.forEach(t => { const m = middle(t.pts), d = size(m); if (t.pr === pr && d < least - 1e-6) { least = d; best = t; } }); return best; };

      function cstDraw(h, P, st) {
        const f = frameOf(P, h.R), F = fieldOf(P, f), c = h.c, blue = '#1f4e8c', reach = f.reach + 0.5;
        const near = t => { const m = middle(t.pts); return size(m) < reach + Math.max(...t.pts.map(p => size(minus(p, m)))); }, seen = F.tiles.filter(near);
        const place = (t, pts) => pts.map(p => t.map(p[0], p[1]));
        const outlineOf = () => { if (f.round) h.circle(0, 0, f.r); else h.poly(f.arch || f.inner, true); };
        c.save(); clipTo(h, f);
        if (st < 4) {
          h.guide(st ? 0.55 : 0.8, st ? null : []); seen.forEach(t => h.poly(t.pts, true));
          if (st === 1 || st === 2) h.dots(seen.flatMap(t => t.pts.map((p, i) => mid(p, t.pts[(i + 1) % t.pts.length]))), 0.45, '#9c2f1e');
          if (st === 1) {
            // the two directions at every edge middle, the same in both tiles
            const w = F.angle * DEG, short = [];
            seen.forEach(t => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length], e = unit(minus(q, p)), m = mid(p, q), L = size(minus(q, p)) * 0.22; [spin(e, w), spin(e, Math.PI - w)].forEach(d => { const z = plus(m, times(d, L)); short.push([m[0], m[1], z[0], z[1]]); }); }));
            h.colour(blue, 1).lines(short);
          }
          if (st === 2) F.protos.forEach(pr => {
            const t = nearest(F.tiles, pr); if (!t) return;
            h.guide(0.7, [2, 2]); pr.strands.forEach(o => { const M = i => mid(pr.pts[i], pr.pts[(i + 1) % pr.n]); h.poly(place(t, [M(o.from.e), ...o.nodes.map(x => x[0]), M(o.to.e)])); });
            h.colour(blue, 1.3); pr.strands.forEach(o => h.poly(place(t, flat(o.segs))));
          });
          if (st === 3) { h.colour(blue, 1.1); c.beginPath(); F.chains.forEach(ch => trace(h, ch)); c.stroke(); if (F.rim.length) h.poly(F.rim, true); }
          c.restore();
          h.guide(0.5, [6, 4]); outlineOf();
          return st === 0 ? TX('{1} tiles in view.', seen.length) : st === 1 ? TX('Every line leaves its edge at {1}°, in both tiles the same.', F.angle) : TX('Kinds of tile: {1}. Lines: {2}.', F.protos.length, F.chains.length);
        }
        const col = k => colourOf(P[k], h), add = (k, loops) => { const color = col(k); if (color) loops.forEach(l => paint(h, l, color)); };
        const back = col('cBack'); if (back) paint(h, [f.round ? f.inner : f.arch || f.inner], back);
        add('cGap', F.gaps.filter(g => g.main).map(g => [g.pts])); add('cGap2', F.gaps.filter(g => !g.main).map(g => [g.pts]));
        const key = (t, role) => (role === 'centre' ? (t.pr.big ? 'cStar' : 'cStar2') : role === 'petal' ? 'cPetal' : 'cSmall'), byKey = {};
        seen.forEach(t => t.pr.inner.forEach(o => { const k = key(t, o.role); (byKey[k] = byKey[k] || []).push(o.loops.map(l => place(t, l))); }));
        Object.keys(byKey).forEach(k => add(k, byKey[k]));
        seen.forEach(t => t.pr.odd.forEach(l => add('cGap', [[place(t, l)]])));
        if (P.tiles) { h.guide(0.45, [2, 2]); seen.forEach(t => h.poly(t.pts, true)); }
        const ink = P.cLine === 'ink' ? state.inkColor : colourOf(P.cLine, h) || state.inkColor;
        if (P.band > 0) {
          const shortest = Math.min(...F.protos.map(pr => Math.min(...pr.shape.map(o => o[0])))), d = Math.min(P.band / 2, shortest * 0.16), sides = F.chains.map(ch => [sideOf(ch, d), sideOf(ch, -d), ch.closed]), fill = col('cBand');
          if (fill) sides.forEach(([a, b, closed]) => paint(h, closed ? [a, b.slice().reverse()] : [a.concat(b.slice().reverse())], fill));
          h.colour(ink, P.lw); sides.forEach(([a, b, closed]) => { h.poly(a, closed); h.poly(b, closed); });
        } else { h.colour(ink, P.lw); F.chains.forEach(ch => { c.beginPath(); trace(h, ch); c.stroke(); }); }
        if (F.rim.length) { h.colour(ink, P.lw); h.poly(F.rim, true); }
        c.restore();
        if (P.frame) drawFrame(h, P, f, ink, col);
        return note(P, F);
      }
      function drawFrame(h, P, f, ink, col) {
        const w = Math.max(P.lw, 1) * 1.15, c1 = col('cEdge'), c2 = col('cEdge2'), around = [f.outer, f.inner.slice().reverse()];
        if (f.arch) { const side = [f.inner[3], f.inner[0], f.inner[1], f.inner[2], ...f.arch.slice().reverse()], c3 = col('cSpan'); if (c3) paint(h, [side], c3); }
        if (f.bw > 0) {
          paint(h, around, c1);
          const made = borderShapes(P, f); made.list.forEach(s => paint(h, [s], c2)); made.corners.forEach(s => paint(h, [s], c2));
          h.colour(ink, Math.min(P.lw, 1)); made.list.forEach(s => h.poly(s, true)); made.corners.forEach(s => h.poly(s, true));
        }
        h.colour(ink, w);
        if (f.round) { h.circle(0, 0, f.r); if (f.bw > 0) h.circle(0, 0, f.R); } else { h.poly(f.inner, true); if (f.bw > 0) h.poly(f.outer, true); if (f.arch) h.poly(f.arch, false); }
      }
      const NOTES = {};   // region: the sentence under the drawing
      const note = (P, F) => (P.design && NOTES[P.design.slice(0, 2)] && TX(NOTES[P.design.slice(0, 2)])) || (F.angle < P.angle ? TX('The contact angle is kept at {1}° here, because these tiles have no room for a higher one.', F.angle) : TX('Kinds of tile: {1}. Contact angle: {2}°.', F.protos.length, F.angle));

      const repeat = (P, R) => {
        if (P.tiling === 'ros') return null;
        const def = defOf(P.tiling), w = P.turn * DEG, put = p => spin([p.x * P.edge, p.y * P.edge], w), T1 = put(def.T1), T2 = put(def.T2);
        return { T1, T2, origin: P.mid === 'far' ? times(plus(T1, T2), -0.5) : P.mid === 'half' ? times(T1, -0.5) : [0, 0], field: need => ({ R: need, set: { shape: 'circle', border: 'line' } }) };
      };
      return { TILINGS, COLOURS, NOTES, BORDERS, frameOf, fieldOf, cstField, cstDraw, sideOf, flat, repeat, startDir, endDir, middle };
    })();

    (() => {
      const GRP = GENERATORS_LIST.find(g => g.id === 'hankin').group;
      const SHAPES = [['circle', 'Circle'], ['square', 'Square'], ['eight', 'Eight sides'], ['six', 'Six sides'], ['panel', 'Tall panel'], ['wide', 'Wide panel'], ['arch', 'Pointed arch']];
      const BORDER_KINDS = [['line', 'One line'], ['band', 'Plain band'], ['diamonds', 'Diamonds'], ['zigzag', 'Triangles'], ['steps', 'Stepped battlements'], ['checks', 'Small squares']];
      const LINE_COLOURS = [['ink', 'The ink colour']].concat(CST.COLOURS.filter(c => c[0] !== 'none').map(c => [c[0], c[1]])), FILLS = CST.COLOURS.map(c => [c[0], c[1]]);
      // The settings of both generators; std: their own standard values
      function settings(std, designs, extra, basic, rare) {
        const rosette = P => P.tiling === 'ros', plain = P => !rosette(P);
        const list = [
          gS('tiling', 'Tiling', '4.8.8', CST.TILINGS, { tip: 'The tiles under the pattern. They only help to draw it: the finished drawing leaves them out.' }),
          gS('motif', 'In the large tiles', 'star', [['star', 'A star'], ['deep', 'A star with crossing lines'], ['rosette', 'A rosette with petals']], { tip: 'What is drawn in tiles with six sides or more. The other tiles get a simple star.' }),
          gR('angle', 'Contact angle (°)', 60, 15, 85, 0.5, { tip: 'The angle at which the lines leave the middle of every tile edge. Low gives blunt stars, high gives sharp points.' }),
          gR('bend', 'Curve of the lines', 0, -100, 100, 1, { tip: '0 is straight. A plus value curves the lines towards the middle of the tile, a minus value towards its corners.' }),
          gS('ends', 'Points of the stars', 'sharp', [['sharp', 'Sharp'], ['round', 'Rounded'], ['loop', 'Loops']], { tip: 'Keeps the inner points sharp, rounds the bends, or lets the line run through each point in a small loop.' }),
          gR('band', 'Double line, width (mm)', 0, 0, 4, 0.1, { tip: 'At 0 every line is single. Higher draws two lines side by side, with a band between them. Small tiles limit the width.' }),
          gR('edge', 'Tile edge (mm)', 13, 5, 30, 0.5, { on: plain, tip: 'The size of the tiles. Smaller tiles show more of the pattern.' }),
          gR('points', 'Points of the rosette', 12, 7, 24, 1, { on: rosette, tip: 'How many points the star in the middle has. Only for the tiling called Rosette.' }),
          ...extra,
          gR('round', 'Size of the loops and rounded corners', 45, 5, 100, 1, { adv: true, on: P => P.ends !== 'sharp', tip: 'How large the loops or the round corners are. Where there is no room they stay smaller.' }),
          gS('mix', 'Which lines are curved', 'all', [['all', 'All lines'], ['large', 'Only in the largest tiles'], ['small', 'Only in the smaller tiles'], ['turns', 'Every second point']], { adv: true, on: P => P.bend !== 0, tip: 'Mixes straight and curved lines. Every second point works in simple stars with an even number of points.' }),
          gR('petal', 'Width of the petals (%)', 78, 45, 96, 1, { adv: true, on: P => P.motif === 'rosette', tip: 'How wide the petals of a rosette are.' }),
          gR('star', 'Size of the star in a rosette (%)', 50, 0, 100, 1, { adv: true, on: P => P.motif === 'rosette', tip: 'How far the star between the petals is filled out. Low gives long thin points.' }),
          gR('inner', 'Crossings inside the rosette', 1, 1, 4, 1, { adv: true, on: P => P.motif === 'rosette', tip: 'Lets the lines run on across each other inside the petals, which adds a ring of small shapes. Where there is no room it stays lower.' }),
          gR('depth', 'Crossings in the star', 2, 1, 5, 1, { adv: true, on: P => P.motif === 'deep', tip: 'How many other lines each line crosses before it turns back. A higher contact angle leaves room for more.' }),
          gB('small', 'The same in all tiles with six sides or more', false, { adv: true, on: P => P.motif !== 'star', tip: 'Draws the rosette or the crossing star in the smaller tiles too, if they have six sides or more.' }),
          gS('mid', 'In the middle of the drawing', 'tile', [['tile', 'The first tile'], ['half', 'Half a repeat to the side'], ['far', 'The middle of the repeat']], { adv: true, on: plain, tip: 'Which point of the pattern stands in the middle of the frame.' }),
          gR('turn', 'Turn the pattern in its frame (°)', 0, -90, 90, 0.5, { adv: true, tip: 'Turns the pattern while the frame stays upright.' }),
          gR('lw', 'Thickness of the lines', 1.4, 0.3, 5, 0.1, { adv: true, tip: 'How thick the lines of the pattern are.' }),
          gB('tiles', 'Keep the tiling faintly', false, { adv: true, tip: 'Leaves the tiles visible as faint lines under the pattern.' }),
          gB('frame', 'Frame', true, { adv: true, tip: 'Draws the outline and the border. Without it the pattern ends in a clean cut.' }),
          gS('shape', 'Shape of the frame', 'circle', SHAPES, { adv: true, tip: 'The outline in which the pattern stands.' }),
          gS('border', 'Border', 'line', BORDER_KINDS, { adv: true, on: P => P.frame, tip: 'What runs round the pattern: one line, or a band with small shapes.' }),
          gR('bw', 'Width of the border (mm)', 4, 1, 10, 0.5, { adv: true, on: P => P.frame && P.border !== 'line', tip: 'How wide the band round the pattern is.' }),
          gS('cStar', 'Colour of the large stars', 'none', FILLS, { adv: true, tip: 'The middle of the largest tiles.' }),
          gS('cStar2', 'Colour of the small stars', 'none', FILLS, { adv: true, tip: 'The middle of the other tiles.' }),
          gS('cPetal', 'Colour of the petals', 'none', FILLS, { adv: true, tip: 'The petals of a rosette, and the outer points of a star with crossing lines.' }),
          gS('cSmall', 'Colour of the small shapes', 'none', FILLS, { adv: true, tip: 'The loops, and the small shapes between crossing lines.' }),
          gS('cGap', 'Colour of the fields between', 'none', FILLS, { adv: true, tip: 'The largest fields round the corners of the tiles.' }),
          gS('cGap2', 'Colour of the smaller fields between', 'none', FILLS, { adv: true, tip: 'Some tilings have a second kind of field between the stars. This is its colour.' }),
          gS('cBack', 'Colour behind everything', 'none', FILLS, { adv: true, tip: 'Fills the frame first. It shows where a shape has no colour of its own.' }),
          gS('cBand', 'Colour of the band', 'white', FILLS, { adv: true, on: P => P.band > 0, tip: 'The colour between the two lines of a double line.' }),
          gS('cLine', 'Colour of the lines', 'ink', LINE_COLOURS, { adv: true, tip: 'The colour of all lines. The ink colour is the one you choose for the whole atelier.' }),
          gS('cEdge', 'Colour of the border', 'none', FILLS, { adv: true, on: P => P.frame && P.border !== 'line', tip: 'The ground of the band round the pattern.' }),
          gS('cEdge2', 'Colour of the shapes in the border', 'none', FILLS, { adv: true, on: P => P.frame && P.border !== 'line', tip: 'The small shapes in the band, and its corners.' }),
          gS('cSpan', 'Colour beside the arch', 'none', FILLS, { adv: true, on: P => P.frame && P.shape === 'arch', tip: 'The two corners above the pointed arch.' }),
          gD('design', std.design || '')
        ];
        list.forEach(p => { if (std[p.k] !== undefined) p.def = std[p.k]; if ((basic || []).includes(p.k)) delete p.adv; if ((rare || []).includes(p.k)) p.adv = true; });
        const all = {}; list.forEach(p => { if (p.t !== 'presets') all[p.k] = p.def; });
        return designs(over => Object.assign({}, all, over)).concat(list);
      }
      const NO_COLOUR = { cStar: 'none', cStar2: 'none', cPetal: 'none', cSmall: 'none', cGap: 'none', cGap2: 'none', cBack: 'none', cBand: 'white', cLine: 'ink', cEdge: 'none', cEdge2: 'none', cSpan: 'none' };
      const paints = (cStar, cStar2, cPetal, cSmall, cGap, cGap2, cBand, cLine) => ({ cStar, cStar2, cPetal, cSmall, cGap, cGap2, cBack: 'none', cBand: cBand || 'white', cLine: cLine || 'ink' });
      const SETS = [
        ['Lines only', NO_COLOUR],
        ['The palette', Object.assign(paints('p1', 'p2', 'p3', 'p2', 'p3', 'p2'), { cEdge: 'p2', cEdge2: 'p1', cSpan: 'p1' })],
        ['Blue and gold', Object.assign(paints('blue', 'gold', 'sky', 'gold', 'cream', 'gold'), { cEdge: 'cream', cEdge2: 'blue', cSpan: 'blue' })],
        ['Earth and green', Object.assign(paints('brick', 'ochre', 'forest', 'cream', 'sand', 'forest'), { cEdge: 'sand', cEdge2: 'brick', cSpan: 'forest' })],
        ['Sea', Object.assign(paints('navy', 'mint', 'turquoise', 'white', 'sky', 'mint'), { cEdge: 'turquoise', cEdge2: 'white', cSpan: 'turquoise' })],
        ['Rose and plum', Object.assign(paints('plum', 'rose', 'rose', 'gold', 'cream', 'rose'), { cEdge: 'rose', cEdge2: 'plum', cSpan: 'plum' })]
      ];
      const coloursRow = gP('Colours', SETS.map(([label, set]) => ({ label, set })), { tip: 'Colours for all shapes at once. Every colour can be changed under Advanced.' });
      const steps = stagesStd(['Tiling', 'Draw the tiling.'], ['Edges', 'Mark the middle of every edge, and the two directions in which the lines leave it.'], ['One tile of each kind', 'Draw the lines in one tile of each kind. The dashed lines show the straight way from point to point.'], ['Every tile', 'Copy them into every tile. The lines run on from tile to tile.'], ['Ink', 'Leave the tiling out, ink the lines, colour the shapes and draw the frame.']);
      const nameOf = P => (CST.TILINGS.find(t => t[0] === P.tiling) || ['', ''])[1];

      /* =========================== CURVED STRAPWORK (idea 30) =========================== */
      const curvedStd = Object.assign({ tiling: '3.12.12', motif: 'rosette', angle: 48, bend: -45, edge: 13, band: 0, petal: 80, star: 45, lw: 1.4 }, SETS[2][1]);
      defGen({
        id: 'curved-strapwork', group: GRP, lib: 'Star patterns on tilings', name: 'Curved Strapwork', subtitle: 'Star patterns drawn with arcs, loops and soft corners',
        blurb: 'A star pattern on a tiling, with arcs instead of straight lines. Two lines leave the middle of every tile edge at the contact angle. Both tiles use the same angle, so every line runs on smoothly into the next tile.',
        params: settings(curvedStd, full => [gP('Ready designs', [
          { label: 'Leaves', set: full({}) },
          { label: 'Loops', set: full(Object.assign({ tiling: '4.8.8', motif: 'star', angle: 55, bend: -35, ends: 'loop', round: 70, edge: 14 }, SETS[4][1])) },
          { label: 'Soft bands', set: full(Object.assign({ tiling: '3.4.6.4', motif: 'star', angle: 55, bend: -25, ends: 'round', round: 60, edge: 14, band: 2 }, SETS[3][1])) },
          { label: 'Flowers', set: full(Object.assign({ tiling: '4.6.12', motif: 'rosette', small: true, inner: 1, star: 80, petal: 90, angle: 58, bend: 30, ends: 'round', round: 60, edge: 10 }, SETS[5][1])) },
          { label: 'Waves', set: full(Object.assign({ tiling: 'd:3.3.4.3.4', motif: 'star', angle: 55, bend: 45, edge: 13, ends: 'round', round: 50 }, SETS[4][1])) },
          { label: 'Large rosette', set: full(Object.assign({ tiling: 'ros', points: 16, motif: 'rosette', angle: 50, bend: -60, inner: 2, star: 60 }, SETS[2][1])) }
        ], { tip: 'Complete designs to start from. Everything can be changed afterwards.' })], [coloursRow]),
        steps, summary: P => `${nameOf(P)}, ${P.angle}°`,
        repeat: CST.repeat, draw: CST.cstDraw
      });
    
      /* =========================== REGIONAL STYLES (idea 32) =========================== */
      // Designs of our own. [name, settings, colours: large star, small star, petals, small shapes, fields, smaller fields, band, line, border, its shapes, beside the arch]
      const inks = list => { const [cStar, cStar2, cPetal, cSmall, cGap, cGap2, cBand, cLine, cEdge, cEdge2, cSpan] = list.split(','); return { cStar, cStar2, cPetal, cSmall, cGap, cGap2, cBack: 'none', cBand, cLine, cEdge: cEdge || 'none', cEdge2: cEdge2 || 'none', cSpan: cSpan || 'none' }; };
      const REGIONS = [
        ['ma', 'Moroccan', 'In the manner of Morocco: zellij, pieces of glazed tile cut by hand and fitted together, often with stars of eight, twelve or sixteen points, in green, yellow, blue, black and white.', [
          ['Eight points', { tiling: '4.8.8', motif: 'rosette', angle: 67.5, inner: 2, star: 65, petal: 82, edge: 13, band: 1.1, shape: 'square', border: 'steps', bw: 5 }, 'black,ochre,green,ochre,blue,green,white,black,white,forest'],
          ['Twelve points', { tiling: '4.6.12', motif: 'rosette', angle: 60, inner: 2, star: 65, petal: 82, edge: 9.5, band: 0.9, shape: 'square', border: 'band', bw: 3 }, 'blue,black,ochre,white,forest,forest,white,black,forest,ochre'],
          ['Sixteen points', { tiling: 'x16', motif: 'rosette', angle: 67.5, inner: 3, star: 66, petal: 84, edge: 8.5, band: 0.8, shape: 'square', border: 'steps', bw: 5 }, 'ochre,turquoise,blue,white,green,black,white,black,white,black'],
          ['Stars and squares', { tiling: '4.8.8', motif: 'star', angle: 45, edge: 9, band: 1, shape: 'square', border: 'checks', bw: 4 }, 'green,black,green,ochre,turquoise,ochre,white,black,white,black']
        ]],
        ['an', 'Andalusian', 'In the manner of Andalusia: a mosaic of coloured tiles on the lower part of the walls, with carved plaster above it, as in the Alhambra in Granada.', [
          ['Curved tiles', { tiling: '3.3.3.3.3.3', motif: 'star', angle: 62, bend: 70, edge: 15, band: 0, lw: 1.4, shape: 'wide', border: 'steps', bw: 5 }, 'blue,ochre,green,black,white,green,white,black,white,forest'],
          ['Six points', { tiling: '3.4.6.4', motif: 'star', angle: 60, edge: 11, band: 1.2, shape: 'wide', border: 'band', bw: 3 }, 'blue,black,green,ochre,green,ochre,white,black,ochre,blue'],
          ['Crossing bands', { tiling: '4.8.8', motif: 'deep', depth: 2, angle: 67.5, edge: 15, band: 1.8, shape: 'square', border: 'checks', bw: 4 }, 'white,ochre,blue,black,green,ochre,cream,black,white,blue'],
          ['Great rosette', { tiling: 'ros', points: 16, motif: 'rosette', angle: 60, inner: 3, star: 70, band: 0.8, shape: 'eight', border: 'checks', bw: 3.5, cBack: 'forest' }, 'ochre,blue,green,white,blue,ochre,white,black,white,black']
        ]],
        ['pe', 'Persian', 'In the manner of Persia: girih, straight strapwork often built on stars of ten points, and walls covered with cut tile in which blue and turquoise are common.', [
          ['Ten points', { tiling: 'x10', motif: 'star', angle: 54, edge: 8, band: 1.2, shape: 'panel', border: 'zigzag', bw: 4 }, 'navy,ochre,white,white,turquoise,ochre,white,navy,blue,white'],
          ['Arch with rosettes', { tiling: 'x10', motif: 'rosette', angle: 72, inner: 2, star: 65, petal: 80, edge: 9, band: 0.7, shape: 'arch', border: 'diamonds', bw: 4 }, 'ochre,white,turquoise,ochre,blue,navy,white,navy,turquoise,white,turquoise'],
          ['Brick and glaze', { tiling: '3.3.4.3.4', motif: 'star', angle: 60, edge: 13, band: 2, shape: 'panel', border: 'zigzag', bw: 4 }, 'turquoise,blue,turquoise,blue,sand,tan,tan,brown,tan,turquoise'],
          ['Twelve points', { tiling: '3.12.12', motif: 'rosette', angle: 60, inner: 2, star: 68, petal: 84, edge: 11, band: 0.9, shape: 'eight', border: 'diamonds', bw: 4.5 }, 'navy,ochre,turquoise,ochre,blue,ochre,white,navy,turquoise,navy']
        ]],
        ['mk', 'Mamluk', 'In the manner of the Mamluks in Egypt and Syria: wooden pulpits inlaid with ivory, on which polygons spread out from a star, and walls and floors in marble of several colours.', [
          ['Wood and ivory', { tiling: 'x12', motif: 'rosette', angle: 45, inner: 2, star: 65, petal: 82, edge: 11, band: 1.3, shape: 'square', border: 'band', bw: 3.5 }, 'cream,cream,brown,cream,tan,brown,tan,brown,brown,cream'],
          ['Sixteen points', { tiling: 'ros', points: 16, motif: 'rosette', angle: 62, inner: 2, star: 72, petal: 84, band: 1, shape: 'eight', border: 'diamonds', bw: 4, cBack: 'brown' }, 'gold,cream,brick,cream,navy,tan,cream,black,brown,gold'],
          ['Coloured marble', { tiling: '4.8.8', motif: 'deep', depth: 2, angle: 60, edge: 13, band: 1.6, shape: 'square', border: 'zigzag', bw: 4.5 }, 'brick,black,sand,cream,stone,brick,white,black,white,brick'],
          ['Stars in rows', { tiling: 'x12', motif: 'rosette', angle: 60, inner: 1, star: 55, petal: 84, edge: 9.5, band: 0.9, shape: 'panel', border: 'checks', bw: 4 }, 'navy,gold,gold,cream,brick,navy,cream,black,cream,navy']
        ]],
        ['ot', 'Ottoman', 'In the manner of the Ottomans: doors and shutters of small pieces of wood joined without nails or glue, called kündekari, and Iznik tiles in blue, turquoise and red on white.', [
          ['Wooden door', { tiling: 'x10', motif: 'rosette', angle: 54, inner: 1, star: 55, petal: 82, edge: 11, band: 1.5, shape: 'panel', border: 'band', bw: 5 }, 'tan,brown,tan,tan,sand,tan,brown,black,brown,tan'],
          ['Blue and white', { tiling: '6.6.6', motif: 'star', angle: 60, edge: 11, band: 1.2, shape: 'six', border: 'band', bw: 3.5 }, 'blue,turquoise,blue,white,white,white,turquoise,navy,turquoise,blue'],
          ['Blue, turquoise and red', { tiling: '4.6.12', motif: 'star', angle: 60, edge: 7.5, band: 1, shape: 'square', border: 'diamonds', bw: 4.5 }, 'blue,red,blue,turquoise,white,white,turquoise,navy,white,blue'],
          ['Twelve points in wood', { tiling: '3.12.12', motif: 'rosette', angle: 54, inner: 1, star: 60, petal: 80, edge: 12, band: 1.6, shape: 'wide', border: 'band', bw: 4 }, 'cream,tan,tan,brown,sand,tan,brown,black,tan,brown']
        ]],
        ['mu', 'Mughal', 'In the manner of the Mughals in India: pierced stone screens, called jali, which let in light and air, and buildings of red sandstone with white marble.', [
          ['Marble screen', { tiling: '6.6.6', motif: 'star', angle: 60, edge: 8, band: 2, shape: 'arch', border: 'band', bw: 4 }, 'navy,navy,navy,navy,navy,navy,white,stone,white,brick,brick'],
          ['Red stone screen', { tiling: '4.8.8', motif: 'star', angle: 67.5, edge: 9.5, band: 2.2, shape: 'panel', border: 'band', bw: 5 }, 'black,black,black,black,black,black,brick,brown,brick,sand'],
          ['Stone inlay', { tiling: '3.4.6.4', motif: 'star', angle: 45, edge: 11, band: 0, lw: 1.2, shape: 'square', border: 'zigzag', bw: 4.5 }, 'white,white,white,white,brick,brick,white,brown,brick,white'],
          ['Screen with ten points', { tiling: 'x10', motif: 'star', angle: 54, edge: 7, band: 1.4, shape: 'arch', border: 'diamonds', bw: 4 }, 'brown,brown,brown,brown,brown,brown,cream,brown,brick,white,brick']
        ]]
      ];
      const made = REGIONS.map(([id, name, tip, list]) => [name, tip, list.map(([label, set, colours], i) => ({ label, set: Object.assign({ bend: 0, ends: 'sharp', lw: 1, design: id + (i + 1) }, inks(colours), set) }))]);
      REGIONS.forEach(([id, , tip]) => { CST.NOTES[id] = tip; });
      defGen({
        id: 'regional-styles', group: GRP, lib: 'Star patterns on tilings', name: 'Regional Styles', subtitle: 'Moroccan, Andalusian, Persian, Mamluk, Ottoman and Mughal manners',
        blurb: 'Choose a design in the manner of a region, then change anything you like. The designs are our own and copy no building. Many of these patterns and crafts were shared between regions, so none belongs to one region alone.',
        params: settings(made[0][2][0].set, full => made.map(([name, tip, list]) => gP(name, list.map(o => ({ label: o.label, set: full(o.set) })), { tip })), [coloursRow], ['shape', 'border'], ['bend', 'ends', 'points']),
        steps, summary: P => { const r = REGIONS.find(o => o[0] === String(P.design).slice(0, 2)); return r ? r[1] : nameOf(P); },
        repeat: CST.repeat, draw: CST.cstDraw
      });
    })();
