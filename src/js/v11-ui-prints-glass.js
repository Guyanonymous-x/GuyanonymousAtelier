    /**
     * ============================================================================
     * V11 STAINED GLASS (idea 24, first half): a tab of the dialog Make real things
     *
     * 1. Pieces    stgBase(cap, P) closes the drawing at the edge of the panel and takes it apart into pieces (makeFaces), in mm of the
     *              drawing; k makes them mm of the panel. stgBase is used by the laser tab too.
     * 2. Trouble   stgTrouble(face, lim) finds what glass cannot do: an inside corner, a deep hollow, a hole, a curve that is too tight.
     * 3. More cuts stgSplit(faces, lim) tries several ways to run lines from inside corners, hollows and holes to the next line, looks at
     *              the pieces that each way gives, and keeps the best one, if it is better than leaving the piece as it was. Equal pieces
     *              are cut alike. Pieces that no line helps stay as they are and are marked.
     * 4. Files     stgPattern (the pattern at full size, cut into pages by lpPages), stgList (the cutting list), stgShapes (each shape once).
     * The rules are those of glass work: no inside corner, no hollow that turns more than 100°, no curve tighter than 3.2 mm (1/8 in),
     * no piece narrower than 10 mm, no point under 20°, no long straight seam. They are checks on the drawing: they never prove that a
     * piece can be cut, and no text here may say so.
     * Names that start with stg are for the tabs of this file and of v11-ui-prints-laser.js.
     * ============================================================================
     */
    const STG_HOLLOW = 100, STG_TIGHT = 3.2, STG_INSIDE = 4;     // degrees, mm, degrees over 180 that still count as straight
    const STG_RED = '#d02020', STG_BLUE = '#1f5fbf';
    const STG_PALE = ['#7fb3d5', '#e59866', '#82c99b', '#c39bd3', '#f4d35e', '#e6858b', '#76c7c0', '#b0a18a', '#9fb4e8', '#cddc7a', '#f0a6ca', '#8fa3ad'];

    /* ======================== 1. The pieces ======================== */
    /**
     * stgBase(cap, { edge: 'own' | 'rect' | 'round', room, width }) -> { faces, k, box } or { tooMany, count }
     * width and room (between the drawing and the edge of the panel) in mm of the panel. box: the panel in mm of the drawing.
     */
    function stgBase(cap, P) {
      const pts = cap.lines.map(ln => ln.pts), b = mkBox(cap.clip ? pts.concat([cap.clip.pts]) : pts), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, room = P.edge === 'own' ? 0 : Math.min(+P.room || 0, P.width * 0.4);
      const lines = cap.lines.slice(); let frame = cap.clip ? cap.clip.pts : undefined, k = P.width / b.w;
      if (P.edge !== 'own' && cap.clip) lines.push({ pts: cap.clip.pts, closed: true, kind: cap.clip.circle ? 'arc' : '' });
      if (P.edge === 'rect') { k = (P.width - 2 * room) / b.w; const d = room / k; frame = [[b.x0 - d, b.y0 - d], [b.x1 + d, b.y0 - d], [b.x1 + d, b.y1 + d], [b.x0 - d, b.y1 + d]]; }
      if (P.edge === 'round') {
        let far = 0; pts.forEach(list => list.forEach(p => { far = Math.max(far, Math.hypot(p[0] - cx, p[1] - cy)); }));
        k = (P.width - 2 * room) / (2 * far); frame = mkArcPts({ cx, cy, r: far + room / k, a0: 0, a1: TAU }, 0.03).pts;
      }
      const faces = makeFaces(lines, { frame, fills: cap.fills });
      if (faces.tooMany) return faces;
      const box = mkBox(faces.map(f => f.pts)); if (P.edge === 'own' && box.w > 0) k = P.width / box.w;      // loose ends that shut in nothing are no part of the panel
      return { faces, k, box };
    }

    // The drawing with curves fine enough for the finished size: within about 0.05 mm there, as long as that does not make too many short lines
    function stgFine(ctx, tiles, width, fine) {
      const rough = ctx.capture({ tileCount: tiles }), k = width / (rough.box.w || 1); let round = 0; rough.lines.forEach(ln => { round += ln.kind === 'line' ? 0 : ln.pts.length; });
      const want = fine / k, tol = want < 0.012 && round < 6000 ? 0.008 : want < 0.035 && round < 20000 ? 0.02 : 0.05;
      return tol === 0.05 ? rough : ctx.capture({ tileCount: tiles, tol });
    }

    /* ======================== 2. What glass cannot do ======================== */
    const stgUnit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], len = Math.hypot(x, y) || 1; return [x / len, y / len, len]; };
    // Each corner of a ring: how far the edge turns there (below 0: inwards), and whether it is only a joint of a curve
    function stgTurns(ring) {
      const n = ring.length;
      return ring.map((p, i) => { const a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], u = stgUnit(a, p), v = stgUnit(p, b); return { p, u, v, len: v[2], turn: Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]) / DEG, soft: mkSoft(a, p, b), at: i }; });
    }
    /**
     * stgTrouble(face, lim) -> { inside: corners that point into the piece, hollow: [{ total, from, ring }] deep hollows, holes: how many,
     * radius: the tightest curve in mm of the drawing, score: how bad it is }. lim = { k, thin, sharp, gap } with thin and gap in mm of the panel.
     */
    function stgTrouble(face, lim) {
      const rings = [face.pts, ...face.holes], inside = [], hollow = []; let radius = Infinity;
      rings.forEach((ring, ri) => {
        const t = stgTurns(ring), n = t.length, hard = one => !one.soft && one.turn < -STG_INSIDE, stop = one => hard(one) || one.turn > 1;
        t.forEach(one => { if (hard(one)) inside.push(Object.assign({ ring: ri }, one)); });
        for (let i = 0; i < n; i++) {                       // the length of the curve over a turn of 20° or more
          let bend = Math.abs(t[i].turn) / 2, long = 0; const way = Math.sign(t[i].turn); if (!t[i].soft) continue;
          for (let s = 1; s < Math.min(n, 12); s++) {
            const one = t[(i + s) % n]; if (!one.soft || one.turn * way <= 0) break;
            long += t[(i + s - 1) % n].len; if (bend + Math.abs(one.turn) / 2 >= 20) { radius = Math.min(radius, long / ((bend + Math.abs(one.turn) / 2) * DEG)); break; } bend += Math.abs(one.turn);
          }
        }
        const first = t.findIndex(stop); let run = [], total = 0;
        const end = () => { if (total > STG_HOLLOW) hollow.push({ ring: ri, total, run, whole: first < 0 }); run = []; total = 0; };
        for (let s = 0; s < n; s++) { const one = t[(Math.max(0, first) + s) % n]; if (stop(one)) { end(); continue; } if (one.turn < 0) { run.push(one); total -= one.turn; } }
        end();
      });
      const thin = 2 * face.inR * lim.k - (lim.gap || 0) < lim.thin, sharp = face.minAngle < lim.sharp;
      return { inside, hollow, holes: face.holes.length, radius, thin, sharp, cut: !!(inside.length || hollow.length || face.holes.length), score: 3 * inside.length + 3 * hollow.length + 6 * face.holes.length + (sharp ? 2.5 : 0) + (thin ? 2 : 0) + Math.max(0, 32 - face.minAngle) / 64 };
    }

    /* ======================== 3. More cuts ======================== */
    // The first edge that a line from p in the direction d meets: { t, q, a, b } with q the place and a, b the ends of that edge
    function stgHit(rings, p, d) {
      let best = null;
      rings.forEach(ring => { for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const a = ring[j], b = ring[i], sx = b[0] - a[0], sy = b[1] - a[1], den = d[0] * sy - d[1] * sx; if (Math.abs(den) < 1e-12) continue;
        const wx = a[0] - p[0], wy = a[1] - p[1], t = (wx * sy - wy * sx) / den, s = (wx * d[1] - wy * d[0]) / den;
        if (t > 1e-3 && s >= -1e-7 && s <= 1 + 1e-7 && (!best || t < best.t)) best = { t, q: [p[0] + d[0] * t, p[1] + d[1] * t], a, b };
      } });
      return best;
    }
    const stgSees = (rings, p, q) => { const d = stgUnit(p, q), hit = stgHit(rings, p, d); return !!hit && hit.t > d[2] - 2e-3; };
    // Where a direction lies in an inside corner: degrees from its outgoing side. Both parts must be 180° or less: then the corner is gone.
    const stgWide = c => 180 - c.turn;
    function stgAt(c, d) { let a = Math.atan2(c.v[0] * d[1] - c.v[1] * d[0], c.v[0] * d[0] + c.v[1] * d[1]) / DEG; if (a < -1e-9) a += 360; return a; }
    const stgFits = (c, d) => { const a = stgAt(c, d), all = stgWide(c); return a > 1 && a < all - 1 && a <= 180.5 && all - a <= 180.5; };
    const stgTo = (c, a) => { const co = Math.cos(a * DEG), si = Math.sin(a * DEG); return [c.v[0] * co - c.v[1] * si, c.v[0] * si + c.v[1] * co]; };

    const STG_WAYS = ['mid', 'short', 'pairs', 'poly', 'on', 'back'];
    // The lines that one way of cutting draws in a piece: a list of [from, to]. The same rule for every corner, so that equal pieces are cut alike.
    function stgCuts(face, trouble, way, lim) {
      const rings = [face.pts, ...face.holes], cuts = [], reach = lim.thin / lim.k, corners = rings.flatMap(ring => stgTurns(ring).filter(one => !one.soft && Math.abs(one.turn) > STG_INSIDE).map(one => one.p));
      const same = (a, b) => Math.abs(a[0] - b[0]) < 0.02 && Math.abs(a[1] - b[1]) < 0.02;
      const add = (p, q) => { if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.1 && !cuts.some(([a, b]) => (same(a, p) && same(b, q)) || (same(a, q) && same(b, p)))) cuts.push([p, q]); };
      // a line that would end close beside a corner goes to that corner, or it would leave a sliver
      const ray = (p, d, ok) => {
        const hit = stgHit(rings, p, d); if (!hit) return null;
        const near = corners.filter(q => Math.hypot(q[0] - hit.q[0], q[1] - hit.q[1]) < Math.min(reach, 0.25 * hit.t) && (!ok || ok(stgUnit(p, q))) && stgSees(rings, p, q)).sort((a, b) => Math.hypot(a[0] - hit.q[0], a[1] - hit.q[1]) - Math.hypot(b[0] - hit.q[0], b[1] - hit.q[1]));
        return near[0] || hit.q;
      };
      const send = (c, d) => { const q = ray(c.p, d, one => stgFits(c, one)); if (q) add(c.p, q); };
      const shortest = c => {
        let best = null; const all = stgWide(c), take = d => { const hit = stgHit(rings, c.p, d); if (hit && (!best || hit.t < best.t - 1e-6)) best = { t: hit.t, d }; };
        for (let i = 0; i <= 12; i++) take(stgTo(c, (all - 180) + (360 - all) * i / 12));
        const near = [];
        rings.forEach(ring => { for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[j], b = ring[i], x = b[0] - a[0], y = b[1] - a[1], s = Math.max(0, Math.min(1, ((c.p[0] - a[0]) * x + (c.p[1] - a[1]) * y) / (x * x + y * y || 1))), d = stgUnit(c.p, [a[0] + s * x, a[1] + s * y]); if (d[2] > 0.1 && stgFits(c, d)) near.push(d); } });
        near.sort((one, two) => one[2] - two[2]);
        for (const d of near) { if (best && d[2] > best.t) break; take(d); }      // nothing further away can be shorter
        if (best) send(c, best.d);
      };
      if (way === 'poly') {
        rings.forEach((_, ri) => { const list = trouble.inside.filter(c => c.ring === ri); if (list.length < 3) return; list.forEach((c, i) => { const q = list[(i + 1) % list.length].p, d = stgUnit(c.p, q), a = stgAt(c, d); if (a > 1 && a < stgWide(c) - 1 && stgSees(rings, c.p, q)) add(c.p, q); }); });
        if (!cuts.length) return [];
      } else trouble.inside.forEach(c => {
        if (way === 'mid') send(c, stgTo(c, stgWide(c) / 2));
        else if (way === 'on') send(c, stgTo(c, stgWide(c) - 180));
        else if (way === 'back') send(c, stgTo(c, 180));
        else if (way === 'short') shortest(c);
        else {
          const seen = trouble.inside.filter(o => o.p !== c.p).map(o => ({ o, d: stgUnit(c.p, o.p) })).filter(one => one.d[2] > 0.1 && stgFits(c, one.d) && stgSees(rings, c.p, one.o.p)), least = Math.min(...seen.map(one => one.d[2]));
          if (seen.length) seen.filter(one => one.d[2] < least * 1.02).forEach(one => add(c.p, one.o.p)); else shortest(c);
        }
      });
      trouble.hollow.forEach(h => {
        const ring = rings[h.ring], t = stgTurns(ring), n = ring.length;
        const inward = i => { const one = t[i], d = [one.u[1] + one.v[1], -one.u[0] - one.v[0]], len = Math.hypot(d[0], d[1]) || 1; return [-d[0] / len, -d[1] / len]; };
        if (h.whole) {                                     // a round hole: from the corners round it, or evenly
          const others = corners.filter(p => stgSees(rings, p, ring.reduce((best, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(best[0] - p[0], best[1] - p[1]) ? q : best))));
          if (others.length >= 3 && others.length <= 12) { others.forEach(p => add(p, ring.reduce((best, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(best[0] - p[0], best[1] - p[1]) ? q : best)))); return; }
          for (let i = 0; i < 4; i++) { const at = Math.round(i * n / 4) % n, q = ray(ring[at], inward(at)); if (q) add(ring[at], q); }
          return;
        }
        const parts = Math.ceil(h.total / (STG_HOLLOW - 5)); let sum = 0, next = 1;
        h.run.forEach(one => { const before = sum; sum -= one.turn; const goal = h.total * next / parts; if (next < parts && sum >= goal - 1e-6 && before < goal) { next++; const q = ray(one.p, inward(one.at)); if (q) add(one.p, q); } });
      });
      return cuts;
    }
    function stgPieces(face, cuts) {
      const subs = makeFaces([face.pts, ...face.holes].map(pts => ({ pts, closed: true, kind: '' })).concat(cuts.map(([p, q]) => ({ pts: [p, q], closed: false, kind: 'line' }))), { snap: 0.02, minArea: 1e-4 });
      if (subs.tooMany || !subs.length) return null;
      // an outline that touches itself also closes in pockets that do not belong to the piece
      const mine = subs.filter(f => mkWind([face.pts], f.centre[0], f.centre[1]) && !face.holes.some(h => mkWind([h], f.centre[0], f.centre[1])));
      if (mine.length < 1 || Math.abs(mine.reduce((sum, f) => sum + f.area, 0) - face.area) > 0.02 * face.area + 0.05) return null;
      mine.forEach(f => { f.col = face.col; });
      return mine;
    }
    // The lines of one piece laid over an equal one, turned or mirrored, so that both are cut in the same way; null when they do not fit
    function stgOnto(from, to, lines) {
      const mid = f => { let sum = 0, x = 0, y = 0; const o = f.pts[0]; f.pts.forEach((p, i) => { const q = f.pts[(i + 1) % f.pts.length], c = (p[0] - o[0]) * (q[1] - o[1]) - (q[0] - o[0]) * (p[1] - o[1]); sum += c; x += (p[0] + q[0] - 2 * o[0]) * c; y += (p[1] + q[1] - 2 * o[1]) * c; }); return [o[0] + x / sum / 3, o[1] + y / sum / 3]; };
      const tips = (f, m) => stgTurns(f.pts).filter(one => !one.soft && Math.abs(one.turn) > STG_INSIDE).map(one => [one.p[0] - m[0], one.p[1] - m[1]]), ma = mid(from), mb = mid(to), a = tips(from, ma), b = tips(to, mb), n = a.length;
      if (!n || n !== b.length) return null;
      let best = null;
      for (const flip of [1, -1]) for (let s = 0; s < n; s++) {
        const other = i => b[((flip > 0 ? s + i : s - i) % n + n) % n]; let c = 0, d = 0; a.forEach((p, i) => { const q = other(i), y = p[1] * flip; c += p[0] * q[0] + y * q[1]; d += p[0] * q[1] - y * q[0]; });
        const len = Math.hypot(c, d) || 1, co = c / len, si = d / len, go = p => [p[0] * co - p[1] * flip * si, p[0] * si + p[1] * flip * co]; let off = 0; a.forEach((p, i) => { const q = other(i), g = go(p); off = Math.max(off, Math.hypot(g[0] - q[0], g[1] - q[1])); });
        if (!best || off < best.off - 1e-6) best = { off, go };
      }
      if (best.off > 0.2) return null;
      // each end is put exactly on the edge or the corner that it belongs to
      const rings = [to.pts, ...to.holes], put = p => {
        const g = best.go([p[0] - ma[0], p[1] - ma[1]]), at = [g[0] + mb[0], g[1] + mb[1]]; let near = null, corner = null;
        rings.forEach(ring => ring.forEach((q, i) => {
          const r = ring[(i + 1) % ring.length], x = r[0] - q[0], y = r[1] - q[1], t = Math.max(0, Math.min(1, ((at[0] - q[0]) * x + (at[1] - q[1]) * y) / (x * x + y * y || 1))), z = [q[0] + t * x, q[1] + t * y], d = Math.hypot(z[0] - at[0], z[1] - at[1]), e = Math.hypot(q[0] - at[0], q[1] - at[1]);
          if (!near || d < near.d) near = { d, z }; if (!corner || e < corner.e) corner = { e, q };
        }));
        return corner.e < 0.15 ? corner.q : near.d < 0.3 ? near.z : null;
      };
      const out = lines.map(([p, q]) => [put(p), put(q)]); return out.some(([p, q]) => !p || !q) ? null : out;
    }
    // More than 8 pieces that meet in one point cannot be joined neatly: the lead piles up there
    function stgCrowd(subs) {
      const at = new Map(); let most = 0; subs.forEach(f => f.pts.forEach(p => { const key = Math.round(p[0] * 4) + ' ' + Math.round(p[1] * 4), n = (at.get(key) || 0) + 1; at.set(key, n); if (n > most) most = n; }));
      return Math.max(0, most - 8) * 2.5;
    }
    // Which cuts are really drawn: a stretch of a line that bounds nothing disappears in makeFaces, so it is not shown either
    function stgSplit(faces, lim) {
      const done = [], cuts = []; let todo = [], split = 0;
      faces.forEach(f => (stgTrouble(f, lim).cut ? todo : done).push(f));
      for (let pass = 0; pass < 4 && todo.length; pass++) {
        const groups = todo.length > 400 ? makeGroups(todo) : makeGroups(todo, {}), next = [], sets = groups.tooMany ? todo.map((_, i) => [i]) : groups.map(g => g.faces);
        sets.forEach(list => {
          const first = todo[list[0]], trouble = stgTrouble(first, lim); let best = null, kept = [], least = trouble.score - 0.5;
          STG_WAYS.forEach(way => {
            const lines = stgCuts(first, trouble, way, lim); if (!lines.length) return;
            const subs = stgPieces(first, lines); if (!subs || subs.length < 2) return;
            const score = subs.reduce((sum, f) => sum + stgTrouble(f, lim).score, 0) + 0.15 * subs.length + stgCrowd(subs);
            if (score < least - 1e-6) { least = score; best = way; kept = lines; }
          });
          list.forEach(i => {
            const f = todo[i], lines = !best ? [] : i === list[0] ? kept : stgOnto(first, f, kept) || stgCuts(f, stgTrouble(f, lim), best, lim), subs = lines.length ? stgPieces(f, lines) : null;
            if (!subs || subs.length < 2) { done.push(f); return; }
            split++; cuts.push(...lines); subs.forEach(sub => (stgTrouble(sub, lim).cut ? next : done).push(sub));
          });
        });
        todo = next;
      }
      return { faces: done.concat(todo), cuts, split };
    }

    /* ======================== 4. The whole panel ======================== */
    const STG_KINDS = {
      hole: 'another piece lies inside it', inside: 'an inside corner', hollow: 'a deep hollow', tight: 'a curve tighter than 3.2 mm (1/8 in)', thin: 'narrower than the limit', neck: 'a narrow place', sharp: 'a point sharper than the limit'
    };
    function stgFlags(f, lim) {
      const t = stgTrouble(f, lim), out = [];
      if (t.holes) out.push('hole'); if (t.inside.length) out.push('inside'); if (t.hollow.length) out.push('hollow'); if (t.radius * lim.k < STG_TIGHT) out.push('tight');
      if (t.thin) out.push('thin'); else if (makeOffset(f.pts, (lim.thin + lim.gap) / 2 / lim.k * 0.98, { holes: f.holes, minArea: 0.05 }).filter(loop => !loop.hole).length > 1) out.push('neck');
      if (t.sharp) out.push('sharp');
      return out;
    }
    const stgRound = ring => ring.reduce((sum, p, i) => { const q = ring[(i + 1) % ring.length]; return sum + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
    // The longest straight seam inside the panel, in mm of the drawing: a stretch of one straight line with glass on both sides, junctions ignored
    function stgSeam(faces) {
      const rows = new Map(); let best = { long: 0 };
      faces.forEach(f => [f.pts, ...f.holes].forEach(ring => ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length], d = stgUnit(p, q); if (d[2] < 0.3) return;
        let x = d[0], y = d[1]; if (y < -1e-9 || (Math.abs(y) <= 1e-9 && x < 0)) { x = -x; y = -y; }
        const ang = Math.atan2(y, x) / DEG, off = p[0] * -y + p[1] * x, s0 = p[0] * x + p[1] * y, s1 = q[0] * x + q[1] * y;
        const a0 = Math.floor(ang / 0.6), o0 = Math.floor(off / 0.3);
        for (const a of [a0, a0 + (ang / 0.6 - a0 > 0.5 ? 1 : -1)]) for (const o of [o0, o0 + (off / 0.3 - o0 > 0.5 ? 1 : -1)]) { const key = a * 1e6 + o; if (!rows.has(key)) rows.set(key, []); rows.get(key).push([Math.min(s0, s1), 1, x, y, off], [Math.max(s0, s1), -1, x, y, off]); }
      })));
      rows.forEach(list => {
        list.sort((a, b) => a[0] - b[0] || b[1] - a[1]); let deep = 0, from = null, till = -Infinity;
        list.forEach(([s, step, x, y, off]) => {
          if (step > 0) { deep++; if (deep === 2 && !(from !== null && s - till < 0.06)) from = s; } else { if (deep === 2) { till = s; if (s - from > best.long) best = { long: s - from, a: [x * from - y * off, y * from + x * off], b: [x * s - y * off, y * s + x * off] }; } deep--; }
        });
      });
      return best;
    }
    /**
     * stgMake(cap, P, width) -> { faces, groups, k, box, W, H, gap, lead, cuts, flagged, kinds, colours, seam, long, area ... } or { tooMany } or { none: true }
     * faces are in mm of the drawing; each has num (its number), group (A, B ...), tone (which colour, from 1, 0 for none) and flags.
     */
    function stgMake(cap, P, width) {
      const base = stgBase(cap, { edge: P.edge, room: P.room, width }); if (base.tooMany) return base; if (!base.faces.length) return { none: true };
      const foil = P.method === 'foil', lead = foil ? 0 : +P.method, gap = +P.gap > 0 ? +P.gap : foil ? 0.8 : 1.8, lim = { k: base.k, thin: +P.thin, sharp: +P.sharp, gap };
      const made = P.cuts ? stgSplit(base.faces, lim) : { faces: base.faces, cuts: [], split: 0 }, faces = made.faces, { k, box } = base, cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
      // numbered from the middle outwards, each ring clockwise from the top
      const step = Math.max(1, Math.sqrt(box.w * box.h / faces.length) * 0.5), place = f => { const x = f.centre[0] - cx, y = f.centre[1] - cy; let a = Math.atan2(x, -y) / TAU; if (a < -1e-6) a += 1; return [Math.round(Math.hypot(x, y) / step), a]; };
      faces.map(f => ({ f, at: place(f) })).sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1]).forEach((one, i) => { one.f.num = i + 1; });
      faces.sort((a, b) => a.num - b.num);
      let groups = makeGroups(faces); if (groups.tooMany) return groups;
      const kinds = {}; let flagged = 0, thinnest = Infinity;
      groups.forEach(g => {
        // pieces of one shape can differ by a hair: what is found on one of them counts for all
        const found = new Set(stgFlags(faces[g.faces[0]], lim)); g.faces.forEach(i => { const t = stgTrouble(faces[i], lim); if (t.holes) found.add('hole'); if (t.inside.length) found.add('inside'); if (t.hollow.length) found.add('hollow'); if (t.radius * lim.k < STG_TIGHT) found.add('tight'); if (t.sharp) found.add('sharp'); if (t.thin) { found.add('thin'); found.delete('neck'); thinnest = Math.min(thinnest, faces[i].inR); } });
        g.flags = Object.keys(STG_KINDS).filter(kind => found.has(kind)); g.faces.forEach(i => { faces[i].flags = g.flags; }); if (g.flags.length) flagged += g.count; g.flags.forEach(kind => { kinds[kind] = (kinds[kind] || 0) + g.count; });
      });
      // the colours, nearly equal ones together, the most used first
      const tones = [];
      faces.forEach((f, i) => {
        let col = P.colours === 'none' ? null : P.colours === 'shape' ? STG_PALE[groups.findIndex(g => g.name === f.group) % STG_PALE.length] : f.col; if (!col) { f.tone = 0; return; }
        const c = parseColour(col); let tone = tones.find(o => Math.abs(o.r - c.r) + Math.abs(o.g - c.g) + Math.abs(o.b - c.b) < 18); if (!tone) { tone = { col, r: c.r, g: c.g, b: c.b, count: 0, area: 0 }; tones.push(tone); }
        tone.count++; tone.area += f.area * k * k; f.shade = tone;
      });
      tones.sort((a, b) => b.count - a.count).forEach((tone, i) => { tone.n = i + 1; }); faces.forEach(f => { if (f.shade) f.tone = f.shade.n; });
      const outline = mkRegion([faces.map(f => f.pts)], n => n > 0, 0.02), rim = outline.reduce((sum, s) => sum + stgRound(s.pts) + s.holes.reduce((all, h) => all + stgRound(h), 0), 0), around = faces.reduce((sum, f) => sum + stgRound(f.pts) + f.holes.reduce((all, h) => all + stgRound(h), 0), 0);
      const seam = stgSeam(faces);
      return { faces, groups, k, box, W: box.w * k, H: box.h * k, gap, lead, foil, lim, cuts: made.cuts, split: made.split, kinds, flagged, tones, outline, seam: seam.long * k, seamLine: seam, long: (foil ? around : (around + rim) / 2) * k, inner: (around - rim) / 2 * k, rim: rim * k,
        area: faces.reduce((sum, f) => sum + f.area, 0) * k * k, enough: thinnest < Infinity ? (lim.thin + gap) / (2 * thinnest) / k : 0 };
    }

    /* ======================== 5. The pattern at full size ======================== */
    const stgGlass = (data, f) => makeOffset(f.pts, data.gap / 2 / data.k, { holes: f.holes, minArea: 0.02 });
    function stgTrace(c, loops, k, dx, dy) { c.beginPath(); loops.forEach(loop => { loop.forEach((p, i) => { if (i) c.lineTo(p[0] * k + dx, p[1] * k + dy); else c.moveTo(p[0] * k + dx, p[1] * k + dy); }); c.closePath(); }); }
    function stgLabel(c, data, f, x, y, show) {
      const fit = 2 * f.inR * data.k - data.gap, name = f.group + (f.tone ? ' ' + f.tone : ''), top = show === 'shape' ? name : String(f.num), two = show === 'both' && fit > 13;
      const size = Math.min(two ? 4.6 : 5, fit * (two ? 0.36 : 0.62), fit * 0.86 / Math.max(0.6, pdfTextWidth(top, true) / 1000)); if (size < 1.2) return false;
      c.font = lpFont(size, 'bold '); c.fillText(top, x, y + (two ? -size * 0.12 : size * 0.36)); if (two) { c.font = lpFont(size * 0.7); c.fillText(name, x, y + size * 0.85); } return true;
    }
    // { ops, w, h, layers }: black lines on white, (0, 0) in the top left corner
    function stgPattern(data, P) {
      const rec = new VectorRecorder(), pad = Math.max(data.lead / 2, 1) + 1, { k, box, faces } = data, dx = pad - box.x0 * k, dy = pad - box.y0 * k, w = data.W + 2 * pad, h = data.H + 2 * pad, line = +P.line || 0.35;
      rec.lineJoin = 'round'; rec.lineCap = 'round';
      if (P.show === 'lead' || P.show === 'both') {
        const wide = data.lead || 5;
        rec.beginLayer('Width of the lead'); rec.strokeStyle = '#d4d4d4'; rec.lineWidth = wide; faces.forEach(f => { stgTrace(rec, [f.pts, ...f.holes], k, dx, dy); rec.stroke(); }); rec.endLayer();
        if (P.show === 'lead') { rec.beginLayer('Middle of the lead'); rec.strokeStyle = '#000000'; rec.lineWidth = line; faces.forEach(f => { stgTrace(rec, [f.pts, ...f.holes], k, dx, dy); rec.stroke(); }); rec.endLayer(); }
      }
      if (P.show !== 'lead') { rec.beginLayer('Glass to cut'); rec.strokeStyle = '#000000'; rec.lineWidth = line; faces.forEach(f => { const loops = stgGlass(data, f); if (loops.length) { stgTrace(rec, loops, k, dx, dy); rec.stroke(); } }); rec.endLayer(); }
      let bare = 0; rec.beginLayer('Numbers'); rec.fillStyle = '#000000'; rec.textAlign = 'center'; rec.textBaseline = 'alphabetic';
      faces.forEach(f => { if (!stgLabel(rec, data, f, f.centre[0] * k + dx, f.centre[1] * k + dy, P.label)) bare++; }); rec.endLayer();
      return { ops: rec.ops, w, h, bare };
    }
    // Only the outlines of the glass, for a cutting plotter or a water jet: DXF
    function stgOutlines(data) {
      const rec = new VectorRecorder(), { k, box } = data; rec.strokeStyle = '#000000'; rec.lineWidth = 0.1; rec.beginLayer('GLASS');
      data.faces.forEach(f => { const loops = stgGlass(data, f); if (loops.length) { stgTrace(rec, loops, k, -box.x0 * k, -box.y0 * k); rec.stroke(); } }); rec.endLayer(); return rec;
    }

    /* ======================== 6. The cutting list, and each shape once ======================== */
    const stgArea = (mm2, inch) => (inch ? TX('{1} sq in', I18N.num(+(mm2 / 645.16).toFixed(mm2 < 6451.6 ? 1 : 0))) : TX('{1} cm²', I18N.num(+(mm2 / 100).toFixed(mm2 < 1000 ? 1 : 0))));
    const stgLong = (mm, inch) => (inch ? TX('{1} ft', I18N.num(+(mm / 304.8).toFixed(1))) : TX('{1} m', I18N.num(+(mm / 1000).toFixed(1))));
    const stgAcross = (mm, inch) => (inch ? TX('{1} in', I18N.num(+(mm / 25.4).toFixed(1))) : TX('{1} cm', I18N.num(+(mm / 10).toFixed(1))));
    const stgPlace = (mm, inch) => (inch ? I18N.num(+(mm / 25.4).toFixed(2)) : I18N.num(Math.round(mm)));
    function stgTurned(pts, a) { const co = Math.cos(a), si = Math.sin(a); return pts.map(p => [p[0] * co - p[1] * si, p[0] * si + p[1] * co]); }
    // The way to lay a shape so that it needs the smallest rectangle, on its longer side
    function stgLie(face) {
      let best = null; const step = Math.max(1, Math.floor(face.pts.length / 60));
      for (let i = 0; i < face.pts.length; i += step) { const d = stgUnit(face.pts[i], face.pts[(i + 1) % face.pts.length]); let a = -Math.atan2(d[1], d[0]), b = mkBox([stgTurned(face.pts, a)]); if (b.h > b.w + 1e-6) { a += Math.PI / 2; b = mkBox([stgTurned(face.pts, a)]); } if (!best || b.w * b.h < best.b.w * best.b.h - 1e-6) best = { a, b }; }
      return best;
    }
    function stgHead(rec, m, title, sub) {
      rec.fillStyle = '#111111'; rec.textAlign = 'left'; rec.textBaseline = 'alphabetic'; rec.font = lpFont(6, 'bold '); rec.fillText(title, m, m + 5); rec.font = lpFont(3.4); rec.fillText(sub, m, m + 10.5); return m + 16;
    }
    function stgList(data, P, paper, title) {
      const inch = P.unit === 'in', m = 12, W = paper.w, H = paper.h, pages = []; let rec, y;
      const text = (str, x, at, size, font, col) => { rec.fillStyle = col || '#111111'; rec.textAlign = 'left'; rec.font = lpFont(size, font); rec.fillText(str, x, at); };
      const rule = at => { rec.beginPath(); rec.moveTo(m, at); rec.lineTo(W - m, at); rec.strokeStyle = '#999999'; rec.lineWidth = 0.15; rec.stroke(); };
      const page = () => { rec = new VectorRecorder(); rec.textBaseline = 'alphabetic'; pages.push({ rec, W, H }); y = stgHead(rec, m, 'Cutting list', title); };
      page();
      const facts = [TX('Pieces: {1}. Different shapes: {2}', data.faces.length, data.groups.length), TX('Panel: {1}', lpSizeWords(data.W, data.H, P.unit)), TX('Space between the pieces of glass: {1} mm', I18N.num(data.gap)), data.foil ? TX('Copper foil: about {1}, without waste', stgLong(data.long, inch)) : TX('Lead: about {1} of {2} mm between the pieces and {3} round the edge, without waste', stgLong(data.inner, inch), data.lead, stgLong(data.rim, inch))];
      facts.push(data.flagged ? TX('Pieces marked with (!): {1}. Change them, or make the panel larger, before you cut.', data.flagged) : 'The checks found nothing, but they do not prove that every piece can be cut. Look at each shape before you start.');
      facts.forEach(line => wrapText(line, W - 2 * m, 3.4).forEach(part => { text(part, m, y, 3.4, data.flagged && line === facts[4] ? 'bold ' : ''); y += 4.8; }));
      if (data.tones.length) {
        y += 3; text('Colours', m, y, 4.2, 'bold '); y += 5.5; const col = (W - 2 * m) / 2, waste = 1 + (+P.waste || 0) / 100, half = Math.ceil(data.tones.length / 2);
        data.tones.forEach((tone, i) => {
          if (i % 2 === 0 && y > H - m - 8) page();
          const x = m + (i % 2) * col; rec.fillStyle = tone.col; rec.fillRect(x, y - 3.4, 6, 4.4); rec.strokeStyle = '#555555'; rec.lineWidth = 0.15; rec.strokeRect(x, y - 3.4, 6, 4.4);
          text(TX('Colour {1}. Pieces: {2}, about {3} of glass', tone.n, tone.count, stgArea(tone.area * waste, inch)), x + 8, y, 3.1); if (i % 2 || i === data.tones.length - 1) y += 6;
        });
        if (+P.waste) { text(TX('{1}% is added for waste.', P.waste), m, y, 3); y += 5; }
      }
      const cols = [m, m + 26, m + 42, m + 58, m + 88], head = () => { y += 3; ['Shape', 'Name', 'Pieces', inch ? 'Size (in)' : 'Size (mm)', 'Numbers on the pattern'].forEach((word, i) => text(word, cols[i], y, 3.2, 'bold ')); y += 2; rule(y); y += 1.5; };
      if (y > H - 50) page(); head();
      data.groups.forEach(g => {
        const first = data.faces[g.faces[0]], lie = stgLie(first), nums = g.faces.map(i => data.faces[i].num).sort((a, b) => a - b), size = 3.1, room = W - m - cols[4], lines = []; let now = '';
        // numbers that follow each other as from-to
        const spans = []; nums.forEach(n => { const last = spans[spans.length - 1]; if (last && last[1] === n - 1) last[1] = n; else spans.push([n, n]); });
        spans.forEach(([a, b], i) => { const word = (a === b ? a : b === a + 1 ? `${a}, ${b}` : `${a}–${b}`) + (i < spans.length - 1 ? ', ' : ''); if (pdfTextWidth(now + word) * size / 1000 > room) { lines.push(now); now = ''; } now += word; }); lines.push(now);
        const byTone = new Map(); g.faces.forEach(i => { const t = data.faces[i].tone; byTone.set(t, (byTone.get(t) || 0) + 1); });
        const notes = [], tone = [...byTone.entries()].filter(e => e[0]).sort((a, b) => a[0] - b[0]).map(([t, n]) => TX('Colour {1}: {2}', t, n)).join(', '), flip = g.mirrored.filter(Boolean).length;
        if (tone) notes.push(tone); if (flip) notes.push(TX('Mirrored: {1}. Turn the pattern over for these when the glass has a front and a back.', flip));
        g.flags.forEach(kind => notes.push('(!) ' + TX(STG_KINDS[kind])));
        const long = notes.flatMap(note => I18N.rawRun(() => wrapText(note, room, 2.9)).map(part => ({ part, bad: note.startsWith('(!)') })));
        let keep = lines; const most = Math.max(3, Math.floor((H - 2 * m - 40) / 4) - long.length); if (lines.length > most) keep = lines.slice(0, most - 1).concat(['…']);
        const high = Math.max(17, (keep.length + long.length) * 4 + 3); if (y + high > H - m) { page(); head(); }
        const box = lie.b, s = Math.min(22 / box.w, 13 / box.h), pts = [first.pts, ...first.holes].map(r => stgTurned(r, lie.a)); stgTrace(rec, pts, s, cols[0] + (22 - box.w * s) / 2 - box.x0 * s, y + 7.5 - (box.y0 + box.h / 2) * s);
        rec.fillStyle = byTone.size === 1 && first.shade ? first.shade.col : '#f2f2f2'; rec.fill(); rec.strokeStyle = g.flags.length ? STG_RED : '#111111'; rec.lineWidth = 0.25; rec.lineJoin = 'round'; rec.setLineDash([]); rec.stroke();
        text(g.name, cols[1], y + 9, 5, 'bold '); text(String(g.count), cols[2], y + 9, 4.4); text(`${stgPlace(box.w * data.k - data.gap, inch)} × ${stgPlace(box.h * data.k - data.gap, inch)}`, cols[3], y + 9, 3.4);
        keep.forEach((line, i) => text(line, cols[4], y + 4.2 + i * 4, size)); long.forEach((one, i) => I18N.rawRun(() => text(one.part, cols[4], y + 4.2 + (keep.length + i) * 4, 2.9, '', one.bad ? STG_RED : '#444444')));
        y += high; rule(y); y += 1;
      });
      pages.forEach((one, i) => { rec = one.rec; rec.textAlign = 'right'; rec.fillStyle = '#555555'; rec.font = lpFont(3); rec.fillText(TX('Cutting list, page {1} of {2}', i + 1, pages.length), W - m, H - m + 5); });
      return pages;
    }
    // Every shape once at full size, laid in rows. Shapes that are larger than the paper are named and left out.
    function stgShapes(data, P, paper, title) {
      const m = 12, W = paper.w, H = paper.h, pages = [], big = [], line = +P.line || 0.35; let rec, x, y, row;
      const page = () => { rec = new VectorRecorder(); pages.push({ rec, W, H }); y = stgHead(rec, m, 'Shapes at full size', title); x = m; row = 0; };
      page();
      data.groups.map(g => ({ g, f: data.faces[g.faces[0]], lie: stgLie(data.faces[g.faces[0]]) })).map(one => Object.assign(one, { loops: stgGlass(data, one.f).map(loop => stgTurned(loop, one.lie.a)) })).filter(one => one.loops.length).sort((a, b) => b.lie.b.h - a.lie.b.h).forEach(({ g, lie, loops, f }) => {
        const b = mkBox(loops), w = b.w * data.k, h = b.h * data.k, need = Math.max(w, 14); if (w > W - 2 * m || h > H - m - 34) { big.push(g.name); return; }
        if (x + need > W - m + 0.01) { x = m; y += row + 9; row = 0; } if (y + h + 6 > H - m) page();
        rec.lineJoin = 'round'; rec.strokeStyle = '#000000'; rec.lineWidth = line; stgTrace(rec, loops, data.k, x - b.x0 * data.k, y - b.y0 * data.k); rec.stroke();
        rec.fillStyle = g.flags.length ? STG_RED : '#111111'; rec.textAlign = 'left'; rec.font = lpFont(3.4); rec.fillText(`${g.name} × ${g.count}${g.flags.length ? ' (!)' : ''}`, x, y + h + 4.2);
        x += Math.max(need, pdfTextWidth(`${g.name} × ${g.count} (!)`) * 3.4 / 1000) + 5; row = Math.max(row, h);
      });
      if (big.length) { rec = pages[pages.length - 1].rec; rec.fillStyle = '#444444'; rec.textAlign = 'left'; rec.font = lpFont(3.2); rec.fillText(TX('Larger than this paper, so only on the pattern: {1}', big.join(', ')), m, H - m + 5); }
      return pages;
    }

    /* ======================== 7. The tab ======================== */
    const STG_SETTINGS = (unit, more) => [
      ...lpSizeFields(unit, { cm: 40, max: 200, tip: 'How wide the finished panel is, to the middle of its outer line. The height follows from the drawing.' }),
      { k: 'method', label: 'How it is joined', t: 'sel', def: '5', opts: [['4', 'Lead came, 4 mm'], ['5', 'Lead came, 5 mm'], ['6', 'Lead came, 6 mm'], ['foil', 'Copper foil']], tip: 'Lead came needs more space between the pieces than copper foil. The millimetres are the width of the came that you see.' },
      { k: 'edge', label: 'Edge of the panel', t: 'sel', def: 'own', opts: [['own', 'As the drawing ends'], ['rect', 'A rectangle round it'], ['round', 'A circle round it']], tip: 'A rectangle or a circle adds background glass between the drawing and the edge.' },
      { k: 'room', label: 'Space to that edge (mm)', t: 'range', def: 25, min: 0, max: 150, step: 1, on: P => P.edge !== 'own', tip: 'How much glass there is between the drawing and the edge where they come closest.' },
      { k: 'cuts', label: 'Add cut lines where needed', t: 'bool', def: true, tip: 'Splits pieces with an inside corner, a deep hollow or a hole, where a line helps. Added lines are blue in the preview.' },
      { k: 'colours', label: 'Colours', t: 'sel', def: 'drawing', opts: [['drawing', 'From the drawing'], ['shape', 'One for each shape'], ['none', 'No colours']], tip: 'Sorts the glass by colour in the list. A drawing without colours gives none; then choose one for each shape.' },
      { k: 'show', label: 'The pattern shows', t: 'sel', def: 'glass', opts: [['glass', 'The glass to cut'], ['lead', 'The lead, to build on'], ['both', 'Both']], tip: 'The glass to cut has the space for the joint taken off. The other one shows where the lead lies, for the table you build on.' },
      ...(more ? [lpMoreField({ adv: true })] : []),
      { k: 'thin', label: 'Narrowest piece (mm)', t: 'range', def: 10, min: 4, max: 25, step: 0.5, adv: true, tip: 'Pieces and places narrower than this are marked. 10 mm is a common limit for cutting by hand.' },
      { k: 'sharp', label: 'Sharpest point (°)', t: 'range', def: 20, min: 5, max: 45, step: 1, adv: true, tip: 'Pieces with a sharper point than this are marked: such points break off easily.' },
      { k: 'gap', label: 'Space between the glass (mm)', t: 'range', def: 0, min: 0, max: 4, step: 0.1, adv: true, tip: 'At 0 it is chosen for you: 1.8 mm for lead came and 0.8 mm for copper foil. Measure the inner bar of your own came.' },
      { k: 'label', label: 'Written in each piece', t: 'sel', def: 'both', opts: [['both', 'Number, shape and colour'], ['num', 'Number only'], ['shape', 'Shape and colour only']], adv: true, tip: 'Every piece has its own number. The letter is its shape and the number after it the colour. Small pieces show only the first.' },
      { k: 'line', label: 'Thickness of the lines (mm)', t: 'range', def: 0.35, min: 0.1, max: 1, step: 0.05, adv: true, tip: 'How thick the lines of the printed pattern are. 0.35 mm is about 1 point.' },
      { k: 'waste', label: 'Extra glass for waste (%)', t: 'range', def: 30, min: 0, max: 100, step: 5, adv: true, tip: 'Added to the amount of glass of each colour in the list.' },
      { k: 'shapes', label: 'Add the shapes at full size', t: 'bool', def: true, adv: true, tip: 'Pages with every shape once in its true size, to make templates from.' },
      { k: 'overlap', label: 'Overlap of the pages (mm)', t: 'range', def: 15, min: 5, max: 30, step: 1, adv: true, tip: 'How much two printed pages of the pattern share, for gluing them together.' },
      { k: 'view', label: 'Preview shows', t: 'sel', def: 'plan', opts: [['plan', 'The panel'], ['list', 'The cutting list']], adv: true, tip: 'What you see in the preview. It changes nothing in the files.' }
    ];
    // The pieces in the preview: their colours pale, what is wrong in red, added lines blue
    function stgPreview(c, data, k, opts) {
      const { box, faces } = data, s = data.k, dx = -box.x0 * s, dy = -box.y0 * s, px = (window.devicePixelRatio || 1) / k; c.lineJoin = 'round'; c.lineCap = 'round'; c.setLineDash([]);
      faces.forEach(f => { stgTrace(c, [f.pts, ...f.holes], s, dx, dy); c.fillStyle = f.shade ? f.shade.col : '#ffffff'; c.fill(); });
      c.strokeStyle = '#3a3a3a'; c.lineWidth = Math.max(data.lead || 2, 1.2 * px); faces.forEach(f => { stgTrace(c, [f.pts, ...f.holes], s, dx, dy); c.stroke(); });
      if (data.cuts.length) { c.strokeStyle = STG_BLUE; c.lineWidth = Math.max((data.lead || 2) * 0.6, 1.6 * px); c.beginPath(); data.cuts.forEach(([p, q]) => { c.moveTo(p[0] * s + dx, p[1] * s + dy); c.lineTo(q[0] * s + dx, q[1] * s + dy); }); c.stroke(); }
      faces.forEach(f => { if (!f.flags.length) return; stgTrace(c, [f.pts, ...f.holes], s, dx, dy); c.fillStyle = 'rgba(208, 32, 32, 0.38)'; c.fill(); c.strokeStyle = STG_RED; c.lineWidth = 2 * px; c.stroke(); });
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      faces.forEach(f => {
        const size = Math.min(12 * px, 2 * f.inR * s * 0.5); if (size < 5.5 * px) return; const x = f.centre[0] * s + dx, y = f.centre[1] * s + dy + size * 0.35;
        c.font = lpFont(size, 'bold '); c.lineWidth = 2.5 * px; c.strokeStyle = 'rgba(255, 255, 255, 0.85)'; c.strokeText(String(f.num), x, y); c.fillStyle = '#111111'; c.fillText(String(f.num), x, y);
      });
    }
    function stgWords(data, P) {
      const inch = P.unit === 'in', say = [], num = v => I18N.num(+v.toFixed(1)), limit = { thin: P.thin, sharp: P.sharp }, share = data.seam / Math.max(data.W, data.H);
      say.push(`Pieces: ${data.faces.length}. Different shapes: ${data.groups.length}. Panel: ${lpSizeWords(data.W, data.H, P.unit)}`);
      if (data.cuts.length) say.push(`Cut lines added (blue): ${data.cuts.length}`);
      if (!data.flagged) say.push('No inside corner, hole, narrow piece or sharp point was found. This is a check of the drawing, not a promise: look at each shape before you cut.');
      else {
        say.push({ text: `Pieces marked red: ${data.flagged} of ${data.faces.length}. As drawn they cannot be cut, or they break easily.`, kind: 'warn' });
        const words = { hole: n => `Another piece lies inside: ${n}`, inside: n => `Inside corner: ${n}`, hollow: n => `Deep hollow: ${n}`, tight: n => `Curve tighter than 3.2 mm (1/8 in): ${n}`, thin: n => `Narrower than ${num(+limit.thin)} mm: ${n}`, neck: n => `A place narrower than ${num(+limit.thin)} mm: ${n}`, sharp: n => `Point sharper than ${limit.sharp}°: ${n}` };
        Object.keys(words).forEach(kind => { if (data.kinds[kind]) say.push(words[kind](data.kinds[kind])); });
        if (data.enough > 1.005 && data.W * data.enough <= 3000) say.push(`From a width of about ${stgAcross(inch ? Math.ceil(data.W * data.enough / 25.4) * 25.4 : Math.ceil(data.W * data.enough / 10) * 10, inch)} no whole piece is too narrow.`);
      }
      if (share > 0.2) say.push(`Longest straight seam: ${stgAcross(data.seam, inch)}, ${Math.round(share * 100)}% of the panel. Seams over a fifth of the panel are weak: plan a reinforcing bar, or choose a pattern that breaks them up.`);
      say.push(data.foil ? `Copper foil: about ${stgLong(data.long, inch)}, without waste` : `Lead: about ${stgLong(data.long, inch)}, with the edge, without waste`);
      if (data.outline.length > 1) say.push({ text: `The panel falls apart into ${data.outline.length} separate parts. Choose a rectangle or a circle round it.`, kind: 'warn' });
      return say;
    }
    makeTab({
      id: 'glass', name: 'Stained glass', order: 24, needs: ['paper'],
      build(host, ctx) {
        const intro = document.createElement('p'); intro.className = 'text-xs text-amber-100/85'; intro.textContent = 'A numbered pattern at full size with a cutting list. Pieces that glass does not allow are marked.'; host.appendChild(intro);
        let data = null;
        const again = new Set(['cuts', 'colours', 'method', 'edge', 'room', 'thin', 'sharp', 'gap', 'tiles', 'unit', 'wcm', 'win']);
        const make = () => ctx.work(() => {
          const P = panel.vals, width = lpWidth(P), cap = stgFine(ctx, +P.tiles || 1, width, 0.08);
          data = stgMake(cap, P, width);
          if (data.tooMany || data.none) {
            ctx.setResult({ text: data.none ? 'No closed piece was found in this drawing: its lines do not shut in any area.' : 'This drawing has too many lines to be taken apart. Larger tiles or fewer repeats in its settings help.', kind: 'warn' });
            data = null; ctx.show(1, 1, () => {}, { back: 'white' }); ctx.saves([]); return;
          }
          picture(); ctx.setResult(stgWords(data, P)); files();
        });
        const picture = () => {
          if (panel.vals.view === 'list') { const page = stgList(data, panel.vals, ctx.paper(), I18N.T(ctx.title))[0]; ctx.show(page.W, page.H, c => lpPaint(c, page.rec), { back: 'white' }); return; }
          ctx.show(data.W, data.H, (c, k) => stgPreview(c, data, k), { back: 'white' });
        };
        const files = () => {
          const name = ctx.fileName('stained-glass'), title = I18N.T(ctx.title);
          ctx.saves([
            { label: 'Save PDF', title: 'The numbered pattern at full size over several pages, the cutting list and the shapes', run() {
              const P = panel.vals, art = stgPattern(data, P), cut = lpPages(art.ops, art.w, art.h, ctx.paper(), { overlap: +P.overlap, title, size: lpSizeWords(data.W, data.H, P.unit), blank: false, notes: data.flagged ? [TX('Pieces marked with (!) in the cutting list: {1}. Look at them before you cut anything.', data.flagged)] : [] });
              if (cut.tooMany) { showToast(TX('The pattern would take {1} pages, and {2} is the most. Save the SVG for a print shop instead.', cut.count, LP_MOST)); return undefined; }
              return lpSavePDF(cut.pages.concat(stgList(data, P, ctx.paper(), title), P.shapes ? stgShapes(data, P, ctx.paper(), title) : []), ctx.title, name);
            } },
            { label: 'Save SVG', title: 'The whole pattern in its true size on one sheet, for a print shop or a drawing program', run() { const art = stgPattern(data, panel.vals); triggerBlobDownload(new Blob([svgDocument(art.ops, art.w, art.h, 1, { title, params: '' })], { type: 'image/svg+xml' }), name + '.svg'); showToast('Saved the pattern as SVG.'); } },
            { label: 'Save DXF', title: 'Only the outlines of the glass, in millimetres, for a cutting machine', run() { const dxf = opsToDXF(stgOutlines(data).ops, 1, data.H); triggerBlobDownload(new Blob([dxf.text], { type: 'application/dxf' }), name + '.dxf'); showToast('Saved the outlines of the glass as DXF.'); } }
          ]);
        };
        const panel = lpPanel(ctx, host, 'glass', unit => STG_SETTINGS(unit, lpMore()), keys => { if (!data || keys.some(key => again.has(key))) { ctx.later(make); return; } picture(); ctx.setResult(stgWords(data, panel.vals)); files(); });
        ctx.onPaper(() => { if (data) picture(); });
        make();
      }
    });
