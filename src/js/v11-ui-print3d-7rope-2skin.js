    /**
     * ============================================================================
     * V11 3D PRINT, REAL SHAPES 7: the skin of the settled rope (Rope.cs of the app Celtic Knots), a flat band, and the solid underneath
     *
     *   rpSkin(S, number, cubes, look)   the rope with that number: rings of points round the settled line, twisted, so that a ply of each rope faces the other one
     *                                    where they cross, and pressed flat where ropes touch: they meet halfway, and 0.03 of the radius further, each of them. So a print
     *                                    is one piece. S: from rpSettle, at rest or on its way; look = { kind, twist, natural, give, flat, pieces, around }
     *   rpBand(S, number, look)          the same strand as a flat band of even thickness: over another one it lies on top of it, everywhere else it reaches down to the ground
     *   rpBlock(S, box)                  the solid under all of it, a little wider than the ropes
     *   rpBuild(S, parts, look)          one mesh of all of them: turned, exactly as large as asked, in whole thousandths of a mm, on the bed; and the bodies, one for each colour
     *   rpFine(S, look, tol)             how many pieces and sides a precision in mm needs
     * A part is { col, pts, around, rings, shift, closed, run(until) } : run goes on until that time and says true when the part is done.
     * Every part is a closed surface of its own. Where ropes press together the surfaces run a hair into each other: every slicer joins that.
     * ============================================================================
     */
    const RP_ENDS = 8;      // rings where a loose end is rounded
    // How far the surface is from the middle, for a rope of round plies that touch, and where on its ply that is: [far, place]
    function rpOutline(angle, plies) {
      if (plies === 1) return [1, angle];
      const each = 2 * Math.PI / plies, d = angle - rpEven(angle / each) * each, sine = Math.sin(Math.PI / plies), part = sine / (1 + sine), off = 1 - part, far = Math.max(0.45, off * Math.cos(d) + Math.sqrt(Math.max(0, part * part - off * off * Math.sin(d) * Math.sin(d))));
      return [far, Math.atan2(far * Math.sin(d), far * Math.cos(d) - off)];
    }
    const rpPitch = (look, radius) => (5.4 - 3.2 * look.twist) * 2 * radius;
    const rpRings = (course, pieces) => Math.max(8, rpEven(course.len / Math.SQRT2 * pieces)) + (course.closed ? 0 : 2 * RP_ENDS);
    /**
     * Pieces along 1.41 units, and sides round the rope. The skin curves most along the twist of the plies and across each ply. The threads in the plies are shown
     * where they are thick enough to count at that precision.
     */
    function rpFine(S, look, tol) {
      const { radius, sizes } = S, off = tol / sizes.scale, plies = RP_PLIES[look.kind], way = 2 * Math.PI / rpPitch(look, radius), sine = Math.sin(Math.PI / plies), ply = plies === 1 ? 1 : sine / (1 + sine), bend = way * way * radius / (1 + way * way * radius * radius) * (plies === 1 ? 0 : 1) + 1.4;
      const threads = plies > 1 && plies <= 6 && 0.05 * ply * radius > off, step = Math.min(Math.sqrt(8 * off / bend), threads ? rpPitch(look, radius) / 16 : 1), turn = Math.acos(Math.max(0, 1 - Math.min(1, off / (ply * radius)))), each = plies === 1 ? Math.PI / turn : Math.max(threads ? 12 : 4, 0.8 * Math.PI / turn);
      return { pieces: Math.max(6, Math.min(64, Math.ceil(Math.SQRT2 / step))), around: Math.max(12, 4 * plies, Math.min(120, Math.ceil(plies * each / 12 - 1e-9) * 12)) };
    }

    function rpSkin(S, number, cubes, look) {
      const { sin, cos, sqrt, min, max, floor, exp, hypot, PI } = Math, TWO = 2 * PI, { rows, radius, apart, ground, next, same } = S, row = rows[number], { course, from, count, closed, space } = row, length = course.len, AX = S.X(), AY = S.Y(), AZ = S.Z(), pitch = rpPitch(look, radius), plies = RP_PLIES[look.kind], { around } = look, { flat } = look;

      // How far it has turned at every crossing: one of its plies faces the other rope there
      const where = [], turn = [], onwards = (before, facing, about) => { let to = facing + rpEven((before + about - facing) * plies) / plies; while (to <= before + 0.01) to += 1 / plies; return to; }, last = list => list[list.length - 1];
      course.cross.forEach(k => { const s = course.at[k.index], facing = k.over ? 0.75 : 0.25; if (where.length && s - last(where) < 0.05) return; turn.push(where.length ? onwards(last(turn), facing, (s - last(where)) / pitch) : facing); where.push(s); });
      if (!where.length) { where.push(0); turn.push(0); }
      if (closed) { const s = where[0] + length; turn.push(onwards(last(turn), turn[0], (s - last(where)) / pitch)); where.push(s); }
      else { where.unshift(where[0] - 10 * pitch); turn.unshift(turn[0] - 10); where.push(last(where) + length + pitch); turn.push(last(turn) + (length + pitch) / pitch); }

      const rings = rpRings(course, look.pieces), shift = closed ? rpEven((last(turn) - turn[0]) * around) % around : 0, pts = new Float64Array(3 * (around * rings + (closed ? 0 : 2))), waves = rpWaves(length, number), yarns = max(1, rpEven(length / pitch)), shape = new Float64Array(around), ripple = new Float64Array(around);
      for (let j = 0; j < around; j++) { const got = rpOutline(TWO * j / around, plies); shape[j] = got[0]; ripple[j] = got[1]; }
      const fine = plies === 1 || plies > 6 || around < 12 * plies ? 0 : 0.05 * sin(PI / plies) / (1 + sin(PI / plies)), deep = min(0.4 * radius, length / 3), press = 0.35 * look.give, reach = 2.35 * radius, hair = 0.03 * radius;
      const found = [], CX = [], CY = [], CZ = [], DX = [], DY = [], DZ = [], DL = [], P = [0, 0, 0], Q = [0, 0, 0], R = [0, 0, 0], U = new Float64Array(3); let near = 0;

      // The settled line between its points, as a smooth curve
      const point = (A, k) => (closed ? A[from + ((k % count) + count) % count] : k < 0 ? 2 * A[from] - A[from + 1] : k >= count ? 2 * A[from + count - 1] - A[from + count - 2] : A[from + k]);
      const line = (s, out) => {
        const at = s / space; let i = floor(at); if (!closed) i = max(0, min(count - 2, i)); const t = at - i;
        for (let w = 0; w < 3; w++) { const A = w === 0 ? AX : w === 1 ? AY : AZ, b = point(A, i), c = point(A, i + 1); if (t < 0 || t > 1) { out[w] = b + (c - b) * t; continue; } const a = point(A, i - 1), d = point(A, i + 2); out[w] = (b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * (t * t) + (b * 3 - a - c * 3 + d) * (t * t * t)) / 2; }
      };
      // How far a place is from the nearest of the pieces of rope close by
      const other = (x, y, z) => {
        let best = Infinity; for (let i = 0; i < near; i++) { const ax = CX[i] - x, ay = CY[i] - y, az = CZ[i] - z; let f = DL[i] ? -(ax * DX[i] + ay * DY[i] + az * DZ[i]) / DL[i] : 0; f = f < 0 ? 0 : f > 1 ? 1 : f; const dx = ax + DX[i] * f, dy = ay + DY[i] * f, dz = az + DZ[i] * f, l = dx * dx + dy * dy + dz * dz; if (l < best) best = l; }
        return sqrt(best);
      };
      let ring = 0, part = 0;
      const lay = k => {
        // Evenly along the rope, with more rings where a loose end is rounded
        let s, size = 1;
        if (closed) s = where[0] + k * length / rings;
        else if (k < RP_ENDS) { const f = (k + 0.5) / RP_ENDS * PI / 2; s = deep * (1 - cos(f)); size = sin(f); }
        else if (k >= rings - RP_ENDS) { const f = (rings - k - 0.5) / RP_ENDS * PI / 2; s = length - deep * (1 - cos(f)); size = sin(f); }
        else s = deep + (length - 2 * deep) * (k - RP_ENDS) / (rings - 2 * RP_ENDS - 1);
        while (part < where.length - 2 && where[part + 1] < s) part++;
        const angle = TWO * (turn[part] + (turn[part + 1] - turn[part]) * (s - where[part]) / (where[part + 1] - where[part])); let whole = closed ? 0 : max(0, 1 - (min(s, length - s) - deep) / (0.9 * radius)); whole = min(1, whole); whole = whole * whole * (3 - 2 * whole);      // an end is bound and sealed: no plies there

        line(s, P); line(s + 0.06, Q); line(s - 0.06, R); const [px, py, pz] = P; let ax = Q[0] - R[0], ay = Q[1] - R[1], az = Q[2] - R[2], l = hypot(ax, ay, az); ax /= l; ay /= l; az /= l;
        ground.up(px, py, U); let sx = U[1] * az - U[2] * ay, sy = U[2] * ax - U[0] * az, sz = U[0] * ay - U[1] * ax; l = hypot(sx, sy, sz); sx /= l; sy /= l; sz /= l; const ux = ay * sz - az * sy, uy = az * sx - ax * sz, uz = ax * sy - ay * sx;

        // What it touches here: pieces of other ropes, the nearest one first
        const own = from + rpEven(s / space) % count, many = cubes.around(px, py, pz, found); let nearest = Infinity, tx = 0, ty = 0, tz = 0; near = 0;
        for (let q = 0; q < many; q++) {
          const i = found[q], ex = AX[i] - px, ey = AY[i] - py, ez = AZ[i] - pz; if (ex * ex + ey * ey + ez * ez > reach * reach || same(i, own)) continue;
          const j = next[i]; CX[near] = AX[i]; CY[near] = AY[i]; CZ[near] = AZ[i]; if (j < 0) { DX[near] = 0; DY[near] = 0; DZ[near] = 0; DL[near] = 0; } else { const dx = AX[j] - AX[i], dy = AY[j] - AY[i], dz = AZ[j] - AZ[i]; DX[near] = dx; DY[near] = dy; DZ[near] = dz; DL[near] = dx * dx + dy * dy + dz * dz; }
          let f = DL[near] ? -(ex * DX[near] + ey * DY[near] + ez * DZ[near]) / DL[near] : 0; f = f < 0 ? 0 : f > 1 ? 1 : f; const dx = ex + DX[near] * f, dy = ey + DY[near] * f, dz = ez + DZ[near] * f, d2 = dx * dx + dy * dy + dz * dz; if (d2 < nearest) { nearest = d2; tx = dx; ty = dy; tz = dz; } near++;
        }
        nearest = sqrt(nearest); const pressed = near === 0 ? 0 : exp(-((max(0, nearest - apart) / (0.45 * radius)) ** 2)) * press; let wx = sx, wy = sy, wz = sz;
        if (near) { wx = ty * az - tz * ay; wy = tz * ax - tx * az; wz = tx * ay - ty * ax; l = wx * wx + wy * wy + wz * wz; if (l > 1e-12) { l = sqrt(l); wx /= l; wy /= l; wz /= l; } }
        const thick = radius * size * (1 + 0.05 * look.natural * waves(closed ? s % length : s, 2)), thread = TWO * 4 * yarns * k / rings; let at = 3 * k * around;
        for (let j = 0; j < around; j++, at += 3) {
          const a = TWO * j / around + angle, r = thick * (shape[j] + (0.97 - shape[j]) * whole + (fine ? fine * (1 - whole) * cos(ripple[j] * 11 + thread) : 0)), c = r * cos(a), d = r * sin(a); let ox = sx * c + ux * d, oy = sy * c + uy * d, oz = sz * c + uz * d;
          if (pressed) { const dot = (ox * wx + oy * wy + oz * wz) * pressed; ox += wx * dot; oy += wy * dot; oz += wz * dot; }
          if (near) {      // pressed together, two ropes meet halfway between their middles; a hair into each other, so that a print holds together
            const mine = sqrt(ox * ox + oy * oy + oz * oz);
            if (mine > 1e-9 && other(px + ox, py + oy, pz + oz) < mine - 2 * hair) { let low = 0, high = 1; for (let t = 0; t < 14; t++) { const f = (low + high) / 2; if (other(px + ox * f, py + oy * f, pz + oz * f) < mine * f - 2 * hair) high = f; else low = f; } ox *= low; oy *= low; oz *= low; }
          }
          let x = px + ox, y = py + oy, z = pz + oz; if (flat) { if (ground.flat) { if (z < 0) z = 0; } else { ground.up(x, y, U); const above = (z - ground.height(x, y)) * U[2]; if (above < 0) { x -= U[0] * above; y -= U[1] * above; z -= U[2] * above; } } }
          pts[at] = x; pts[at + 1] = y; pts[at + 2] = z;
        }
      };
      const run = until => {
        for (let n = 0; ring < rings; ring++) { lay(ring); if (++n % 32 === 0 && Date.now() > until) { ring++; return ring >= rings && closed; } }
        if (!closed) [0, length].forEach((s, i) => { line(s, P); let [x, y, z] = P; if (flat) { ground.up(x, y, U); const above = (z - ground.height(x, y)) * U[2]; if (above < 0) { x -= U[0] * above; y -= U[1] * above; z -= U[2] * above; } } pts.set([x, y, z], 3 * (around * rings + i)); });
        return true;
      };
      return { col: course.col, pts, around, rings, shift, closed, run };
    }

    /**
     * The strand as a flat band. S: laid by rule (lay.still). look: { thick (units), hair, pieces }. Across a crossing it is level, and in between it rises and falls in a smooth
     * curve; below it reaches down to the ground, except where it lies on another band. So nothing hangs in the air.
     */
    function rpBand(S, number, look) {
      const { sqrt, min, max, floor, abs, hypot, cos, PI } = Math, { rows, radius, ground, homes, lift } = S, row = rows[number], { course, from, count, closed, space } = row, length = course.len, { thick, hair } = look, M = 8, around = 2 * (M + 1), [HX, HY, HZ] = homes, U = new Float64Array(3), P = [0, 0, 0], Q = [0, 0, 0], R = [0, 0, 0];
      const line = (one, s, out) => {      // the line on the ground
        const at = s / one.space; let i = floor(at); if (!one.closed) i = max(0, min(one.count - 2, i)); const t = at - i, put = (A, k) => (one.closed ? A[one.from + ((k % one.count) + one.count) % one.count] : k < 0 ? 2 * A[one.from] - A[one.from + 1] : k >= one.count ? 2 * A[one.from + one.count - 1] - A[one.from + one.count - 2] : A[one.from + k]);
        [HX, HY, HZ].forEach((A, w) => { const a = put(A, i - 1), b = put(A, i), c = put(A, i + 1), d = put(A, i + 2); out[w] = t < 0 || t > 1 ? b + (c - b) * t : (b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * (t * t) + (b * 3 - a - c * 3 + d) * (t * t * t)) / 2; });
        ground.up(out[0], out[1], U); for (let w = 0; w < 3; w++) out[w] -= U[w] * lift; out[2] = ground.height(out[0], out[1]);
      };
      const way = (one, s) => { const a = [0, 0, 0], b = [0, 0, 0]; line(one, s + 0.05, a); line(one, s - 0.05, b); const d = a.map((v, i) => v - b[i]), len = hypot(...d) || 1; return d.map(v => v / len); };
      // every crossing: where, how long the level piece is on each side, and for one that lies on top, the line of the band below
      const marks = course.cross.map(k => {
        const s = course.at[k.index], one = rows[k.other], to = one.course.at[k.otherIndex], a = way(row, s), b = way(one, to), co = min(0.9, abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), wide = radius * (1 + co) / sqrt(1 - co * co), under = [];
        if (k.over) for (let i = -10; i <= 10; i++) { const p = [0, 0, 0], at = to + i * 0.3 * radius; if (!one.closed && (at < -0.2 * radius || at > one.course.len + 0.2 * radius)) continue; line(one, at, p); under.push(p); }
        return { s, wide, over: k.over, under };
      });
      const high = s => {
        if (!marks.length) return 0; let after = marks.findIndex(k => k.s > s); if (after < 0) after = marks.length; const one = after > 0 ? marks[after - 1] : closed ? marks[marks.length - 1] : null, two = after < marks.length ? marks[after] : closed ? marks[0] : null;
        const h1 = one && one.over ? 1 : 0, h2 = two && two.over ? 1 : 0; if (!one || !two) { const only = one || two, h = one ? h1 : h2; return h * (1 - max(0, min(1, (abs(s - only.s) - only.wide) / (2 * thick))) ** 2); }
        let begin = one.s, end = two.s; if (begin > s) begin -= length; if (end <= s) end += length; let w1 = one.wide, w2 = two.wide; const room = end - begin, most = 0.8 * room; if (w1 + w2 > most) { const less = most / (w1 + w2); w1 *= less; w2 *= less; }
        const g = max(0, min(1, (s - begin - w1) / (room - w1 - w2))), sag = h1 && h2 && room > 2 ? min(1, (room - 2) / 2) * (1 - cos(2 * PI * g)) / 2 : 0; return h1 + (h2 - h1) * (1 - cos(PI * g)) / 2 - sag;
      };
      // rings: evenly, and close together where the band leaves the one below
      const n = max(12, Math.ceil(length / Math.SQRT2 * look.pieces)), places = []; for (let i = 0; i < n + (closed ? 0 : 1); i++) places.push(i * length / n);
      marks.forEach(k => { if (k.over) [-1, 1].forEach(side => [radius - hair, radius + hair].concat(k.wide > 1.01 * radius ? [0.5 * (radius + k.wide), k.wide] : []).forEach(far => { let s = k.s + side * far; if (closed) s = ((s % length) + length) % length; if (s > 1.5 * hair && s < length - 1.5 * hair) places.push(-s); })); });
      const all = places.map(v => [abs(v), v < 0]).sort((p, q) => p[0] - q[0]), keep = []; all.forEach(one => { const was = keep[keep.length - 1]; if (was && one[0] - was[0] < 1.2 * hair) { if (one[1] && !was[1] && keep.length > 1) keep[keep.length - 1] = one; return; } keep.push(one); });
      const rings = keep.length, pts = new Float64Array(3 * (around * rings + (closed ? 0 : 2)));
      const from2 = (p, list) => { let best = Infinity; for (let i = 0; i + 1 < list.length; i++) { const a = list[i], b = list[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], f = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1))); best = min(best, hypot(a[0] + dx * f - p[0], a[1] + dy * f - p[1], a[2] + dz * f - p[2])); } return best; };
      let ring = 0;
      const lay = k => {
        const s = keep[k][0], rise = thick * (1 + high(s)); line(row, s, P); line(row, s + 0.06, Q); line(row, s - 0.06, R); let ax = Q[0] - R[0], ay = Q[1] - R[1], az = Q[2] - R[2]; ground.up(P[0], P[1], U); let sx = U[1] * az - U[2] * ay, sy = U[2] * ax - U[0] * az, sz = U[0] * ay - U[1] * ax; const l = hypot(sx, sy, sz); sx /= l; sy /= l; sz /= l;
        const top = marks.filter(one => one.over && (Math.min(abs(s - one.s), closed ? length - abs(s - one.s) : Infinity) < one.wide + 2 * hair));
        for (let j = 0; j < around; j++) {
          const below = j <= M, v = radius * (below ? 2 * j / M - 1 : 1 - 2 * (j - M - 1) / M), x = P[0] + sx * v, y = P[1] + sy * v, z = ground.height(x, y); ground.up(x, y, U);
          const up = !below ? rise : top.some(one => from2([x, y, z], one.under) < radius) ? min(rise - 0.3 * thick, thick - hair) : look.sink ? -hair : 0, at = 3 * (k * around + j); pts[at] = x + U[0] * up; pts[at + 1] = y + U[1] * up; pts[at + 2] = z + U[2] * up;
        }
      };
      const run = until => {
        for (let n = 0; ring < rings; ring++) { lay(ring); if (++n % 32 === 0 && Date.now() > until) { ring++; return ring >= rings && closed; } }
        if (!closed) [0, length].forEach((s, i) => { line(row, s, P); ground.up(P[0], P[1], U); pts.set(P.map((v, w) => v + U[w] * thick / 2), 3 * (around * rings + i)); });
        return true;
      };
      return { col: course.col, pts, around, rings, shift: 0, closed, run };
    }

    const rpTriangles = part => (part.tri ? part.tri.length / 3 : 2 * part.around * part.rings);
    // The corners of all its triangles, to the left round seen from outside, written into out from a place on; add: number of its first point
    function rpFaces(part, out, at, add) {
      if (part.tri) { for (let i = 0; i < part.tri.length; i++) out[at++] = part.tri[i] + add; return at; }
      const { around, rings, shift, closed } = part;
      for (let k = 0; k < (closed ? rings : rings - 1); k++) for (let j = 0; j < around; j++) {
        const i = (j + 1) % around, on = k + 1 < rings ? (k + 1) * around : 0, by = k + 1 < rings ? 0 : shift, a = add + k * around + j, b = add + k * around + i, c = add + on + (j + by) % around, d = add + on + (i + by) % around;
        out[at++] = a; out[at++] = b; out[at++] = d; out[at++] = a; out[at++] = d; out[at++] = c;
      }
      if (!closed) { const last = add + (rings - 1) * around, tip = add + rings * around; for (let j = 0; j < around; j++) { const i = (j + 1) % around; out[at++] = tip; out[at++] = add + i; out[at++] = add + j; out[at++] = tip + 1; out[at++] = last + j; out[at++] = last + i; } }
      return at;
    }

    // The solid under the rope, as wide as the rope and a little more. box: [x0, y0, x1, y1] of the ropes in units, turned as the finished piece. flat: of a flat ground only the corners
    function rpBlock(S, box) {
      const { ground, radius, knot } = S, cells = ground.flat ? 1 : 160, n = cells + 1, co = Math.cos(knot.turn * Math.PI / 180), si = Math.sin(knot.turn * Math.PI / 180), x = box[0] - radius, y = box[1] - radius, wide = box[2] - box[0] + 2 * radius, high = box[3] - box[1] + 2 * radius, pts = new Float64Array(6 * n * n), tri = []; let low = Infinity;
      for (let i = 0; i < n * n; i++) { const px = x + wide * (i % n) / cells, py = y + high * Math.floor(i / n) / cells, h = ground.height(px * co - py * si, px * si + py * co); pts[3 * i] = px; pts[3 * i + 1] = py; pts[3 * i + 2] = h + 0.04 * radius; low = Math.min(low, h); }      // the rope stands a hair inside it
      for (let i = 0; i < n * n; i++) { const at = 3 * (n * n + i); pts[at] = pts[3 * i]; pts[at + 1] = pts[3 * i + 1]; pts[at + 2] = low - 1.5 * radius; }
      const four = (a, b, c, d) => { tri.push(a, b, c, a, c, d); }, under = n * n;
      for (let r = 0; r < cells; r++) for (let c = 0; c < cells; c++) { const a = r * n + c; four(a, a + 1, a + n + 1, a + n); four(under + a, under + a + n, under + a + n + 1, under + a + 1); }
      for (let i = 0; i < cells; i++) { const a = i, b = cells * n + i, c = i * n, d = i * n + cells; four(a + 1, a, under + a, under + a + 1); four(b, b + 1, under + b + 1, under + b); four(c, c + n, under + c + n, under + c); four(d + n, d, under + d, under + d + n); }
      return { pts, tri, ground: true };
    }

    /**
     * No two corners in one place and no triangle without area, also after rounding: such corners are moved by one or two thousandths of a mm. P: whole thousandths, T: triangles.
     */
    const RP_ROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
    function rpTidy(P, T) {
      const n = P.length / 3; let bits = 1; while (bits < 2 * n) bits *= 2; const mask = bits - 1, table = new Int32Array(bits).fill(-1), slot = (x, y, z) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 7) & mask;
      const find = (x, y, z) => { let at = slot(x, y, z); for (;;) { const v = table[at]; if (v === -1) return [at, -1]; if (v >= 0 && P[3 * v] === x && P[3 * v + 1] === y && P[3 * v + 2] === z) return [at, v]; at = (at + 1) & mask; } };
      const settle = (v, x, y, z) => {      // the nearest free place
        for (let far = 0; far < 60; far++) for (const [i, j] of RP_ROUND) { const a = x + i * far, b = y + j * far, got = find(a, b, z); if (got[1] < 0) { P[3 * v] = a; P[3 * v + 1] = b; P[3 * v + 2] = z; table[got[0]] = v; return; } if (!far) break; }
      };
      const leave = v => { const got = find(P[3 * v], P[3 * v + 1], P[3 * v + 2]); if (got[1] === v) table[got[0]] = -2; };
      for (let v = 0; v < n; v++) settle(v, P[3 * v], P[3 * v + 1], P[3 * v + 2]);
      for (let pass = 0; pass < 6; pass++) {
        let bad = 0;
        for (let t = 0; t < T.length; t += 3) {
          const c = [T[t], T[t + 1], T[t + 2]], p = c.map(v => 3 * v), ux = P[p[1]] - P[p[0]], uy = P[p[1] + 1] - P[p[0] + 1], uz = P[p[1] + 2] - P[p[0] + 2], vx = P[p[2]] - P[p[0]], vy = P[p[2] + 1] - P[p[0] + 1], vz = P[p[2] + 2] - P[p[0] + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, area2 = nx * nx + ny * ny + nz * nz;
          const wx = vx - ux, wy = vy - uy, wz = vz - uz, l0 = ux * ux + uy * uy + uz * uz, l1 = wx * wx + wy * wy + wz * wz, l2 = vx * vx + vy * vy + vz * vz, most = Math.max(l0, l1, l2); if (area2 >= 0.8 * most) continue;      // higher than nearly a thousandth
          bad++; const i = most === l0 ? 2 : most === l1 ? 0 : 1, a = p[(i + 1) % 3], b = p[(i + 2) % 3], v = c[i], dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], l = Math.sqrt(most) || 1, flat = P[a + 2] === P[b + 2] && P[3 * v + 2] === P[a + 2]; let hx, hy, hz;
          if (flat || Math.abs(dz) < 0.7 * l) { const h = Math.hypot(dx, dy) || 1; if (flat || pass % 2 === 0) { hx = -dy / h; hy = dx / h; hz = 0; } else { hx = 0; hy = 0; hz = 1; } } else { hx = 1; hy = 0; hz = 0; }
          const side = (P[3 * v] - P[a]) * hx + (P[3 * v + 1] - P[a + 1]) * hy + (P[3 * v + 2] - P[a + 2]) * hz < 0 ? -1.6 - pass / 2 : 1.6 + pass / 2; leave(v); settle(v, Math.round(P[3 * v] + hx * side), Math.round(P[3 * v + 1] + hy * side), Math.max(0, Math.round(P[3 * v + 2] + hz * side)));
        }
        if (!bad) return true;
      }
      return false;
    }

    // [x0, y0, z0, x1, y1, z1] of parts
    function rpBox(parts) { const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; parts.forEach(({ pts }) => { for (let i = 0; i < pts.length; i++) { const a = i % 3, v = pts[i]; if (v < b[a]) b[a] = v; if (v > b[a + 3]) b[a + 3] = v; } }); return b; }
    /**
     * All parts as one: { bodies: [{ name, col, mesh }], single, low }. The parts are changed. solid: with the shape underneath as well; quick: only to be looked at.
     * show: that shape only for the picture, as a list with one body
     */
    function rpBuild(S, parts, opts) {
      const { knot, sizes } = S, { solid, show, quick } = opts, co = Math.cos(knot.turn * Math.PI / 180), si = Math.sin(knot.turn * Math.PI / 180);
      if (knot.turn) parts.forEach(({ pts }) => { for (let i = 0; i < pts.length; i += 3) { const x = pts[i], y = pts[i + 1]; pts[i] = x * co + y * si; pts[i + 1] = y * co - x * si; } });
      const box = rpBox(parts), kx = sizes.X / (box[3] - box[0]), ky = sizes.Y / (box[4] - box[1]), mx = (box[0] + box[3]) / 2, my = (box[1] + box[4]) / 2;      // the last small difference to the exact size
      if (kx > 0.8 && kx < 1.25 && ky > 0.8 && ky < 1.25) parts.forEach(({ pts }) => { for (let i = 0; i < pts.length; i += 3) { pts[i] = mx + (pts[i] - mx) * kx; pts[i + 1] = my + (pts[i + 1] - my) * ky; } });
      const now = rpBox(parts), block = solid || show ? Object.assign(rpBlock(S, [now[0], now[1], now[3], now[4]]), { col: '#b9b4a8' }) : null, cols = [...new Set(parts.map(one => one.col))], list = cols.map(col => parts.filter(one => one.col === col)); if (solid) list.push([block]);
      const all = list.flat(), whole = rpBox(all), k = sizes.scale * P3D_UNIT, nV = all.reduce((sum, one) => sum + one.pts.length, 0), nT = all.reduce((sum, one) => sum + rpTriangles(one), 0), P = new Array(nV), T = new Array(3 * nT), ends = []; let at = 0, to = 0;
      const round = (one, out, from) => { const { pts } = one; for (let i = 0; i < pts.length; i++) out[from + i] = Math.round((pts[i] - whole[i % 3]) * k); return from + pts.length; };
      list.forEach(group => { group.forEach(one => { to = rpFaces(one, T, to, at / 3); at = round(one, P, at); }); ends.push([at, to]); });
      const fine = quick || rpTidy(P, T), single = { pts: P, tri: T }, names = cols.length > 1 ? cols.map((_, i) => `Filament ${i + 1}, strands`) : [opts.name], soft = !!opts.soft, bodies = list.length === 1 ? [{ name: opts.name, col: cols[0], soft, mesh: single }] : list.map((group, i) => {
        const [a, b] = i ? ends[i - 1] : [0, 0], [c, d] = ends[i], from = a / 3, tri = T.slice(b, d); if (from) for (let j = 0; j < tri.length; j++) tri[j] -= from; return { name: i < cols.length ? names[i] : 'Shape underneath', col: group[0].col, soft: soft && i < cols.length, mesh: { pts: P.slice(a, c), tri } };
      });
      let extra = []; if (show && !solid && block) { const pts = []; round(block, pts, 0); extra = [{ name: 'Shape underneath', col: block.col, mesh: { pts, tri: block.tri } }]; }
      return { bodies, single, fine, show: extra };
    }
