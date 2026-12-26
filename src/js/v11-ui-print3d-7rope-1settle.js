    /**
     * ============================================================================
     * V11 3D PRINT, REAL SHAPES 7: woven strands as rope that has settled (from Guy's own app Celtic Knots: Settle.cs and Rope.cs, step by step the same)
     *
     * Three files:  -7rope-1settle.js  the knot in units, the shape underneath, and the rope that comes to rest
     *               -7rope-2skin.js    the twisted skin of the rope, the flat band, the solid underneath, and the mesh
     *               -7rope-3use.js     the settings, the tab 3D print, and which generators have it
     *
     * One unit is half a square of the grid, as in the app: strands of a plain knot cross every 1.41 units, and the rope is 0.2 to 0.9 units wide.
     * x and y are counted from the middle of the knot, y UP here, z up from the bed.
     *
     *   rpKnot(G)               the knot in units, from what ckdStrands gives. ANY strapwork can use this: G = { strands: [{ pts: [[x, y] ...], closed, col,
     *                           cross: [{ at: number of the point, over, other: number of the strand, otherAt }] }], width, turn }, in mm with y down.
     *                           Not needed: unit (mm for one unit; else worked out from the crossings), mid: [x, y] the middle, grid: [w, h] in squares
     *   rpGround(lay, w, h)     the shape that it lies on: a height above every point
     *   rpSettle(knot, lay)     the ropes as rows of points that push and pull each other. step() goes on by one step and says true when they rest
     *   lay = { give, loose, stiff, twist, natural (0 to 1), kind (which of RP_PLIES), flat, still, ground (0 to 8), depth, wide, solid }, as in the app
     * Names that start with rp are for these three files. The numbers are those of the app: also its way of rounding and its random numbers, so that the
     * same knot gives the same rope (see tools/tests/print3drope.js).
     * ============================================================================
     */
    const RP_PLIES = [1, 2, 3, 4, 6, 12];
    const RP_USUAL = { give: 0.35, loose: 0.5, stiff: 0.4, twist: 0.6, natural: 0.3, kind: 2, pieces: 0, sides: 0, flat: true, still: false, ground: 0, depth: 0.4, wide: 1, solid: false };
    // Halves go to the even number, as in C#
    const rpEven = v => { const low = Math.floor(v), over = v - low; return over < 0.5 ? low : over > 0.5 ? low + 1 : low % 2 === 0 ? low : low + 1; };

    // The random numbers of the .NET Framework (Knuth's subtractive method)
    function rpRandom(seed) {
      const BIG = 2147483647, row = new Array(56).fill(0); let last = 161803398 - Math.min(BIG, Math.abs(seed)), next = 1, one = 0, two = 21; row[55] = last;
      for (let i = 1; i < 55; i++) { const at = (21 * i) % 55; row[at] = next; next = last - next; if (next < 0) next += BIG; last = row[at]; }
      for (let k = 1; k < 5; k++) for (let i = 1; i < 56; i++) { row[i] -= row[1 + (i + 30) % 55]; if (row[i] < 0) row[i] += BIG; }
      const part = () => { if (++one >= 56) one = 1; if (++two >= 56) two = 1; let v = row[one] - row[two]; if (v === BIG) v--; if (v < 0) v += BIG; row[one] = v; return v / BIG; };
      return { part, next: (low, high) => Math.floor(part() * (high - low)) + low };
    }
    // Irregular, between about -1 and 1, and the same at both ends of a loop: (place along the rope, which of its waves) => number
    function rpWaves(length, number) {
      const random = rpRandom(number * 7919 + 17), often = [], from = [], much = [], two = 2 * Math.PI, { sin } = Math;
      for (let i = 0; i < 5; i++) { often.push(rpEven(length / 9) * (i + 1) + random.next(1, 4)); from.push(random.part() * two); much.push(random.part() / 5); }
      return (s, kind) => { let sum = 0; for (let i = 0; i < 5; i++) sum += much[i] * sin(two * often[i] * s / length + from[i] * (1 + kind)); return sum * 1.6; };
    }

    /* ======================== the knot ======================== */
    // { courses: [{ x, y, at (length up to each point), len, closed, col, cross: [{ index, over, other, otherIndex }] }], width, w, h (half the grid), X, Y (size of the drawing), turn, unit (mm), key }
    function rpKnot(G) {
      const strands = G.strands.filter(one => one.pts.length > 1), names = new Map(); G.strands.forEach((one, i) => { if (one.pts.length > 1) names.set(i, names.size); });
      let unit = G.unit;
      if (!unit) {      // so that most crossings are as far apart as on the grid of a plain knot, but the rope no thinner or thicker than it can be there
        const gaps = []; strands.forEach(one => { const sum = [0]; one.pts.forEach((p, i) => { const q = one.pts[(i + 1) % one.pts.length]; sum.push(sum[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); const at = one.cross.map(k => sum[k.at]).sort((a, b) => a - b); at.forEach((v, i) => { if (i) gaps.push(v - at[i - 1]); }); });
        gaps.sort((a, b) => a - b); unit = gaps.length ? gaps[gaps.length >> 1] / Math.SQRT2 : G.width / 0.62; unit = Math.max(G.width / 0.9, Math.min(G.width / 0.2, unit));
      }
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; strands.forEach(one => one.pts.forEach(p => { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }));
      const mid = G.mid || [(x0 + x1) / 2, (y0 + y1) / 2], width = G.width / unit, turn = G.turn || 0, co = Math.cos(turn * Math.PI / 180), si = Math.sin(turn * Math.PI / 180); let key = 7;
      const stir = v => { key = (Math.imul(key, 31) + Math.round(v * 1e6)) | 0; };
      const courses = strands.map(one => {
        const n = one.pts.length, x = new Float64Array(n), y = new Float64Array(n), at = new Float64Array(n + (one.closed ? 1 : 0)); stir(n);
        for (let i = 0; i < n; i++) { x[i] = (one.pts[i][0] - mid[0]) / unit; y[i] = -(one.pts[i][1] - mid[1]) / unit; stir(x[i]); stir(y[i]); }
        for (let i = 1; i < at.length; i++) at[i] = at[i - 1] + Math.hypot(x[i % n] - x[i - 1], y[i % n] - y[i - 1]);
        const cross = one.cross.filter(k => names.has(k.other)).map(k => ({ index: k.at, over: !!k.over, other: names.get(k.other), otherIndex: k.otherAt })).sort((a, b) => a.index - b.index); cross.forEach(k => stir(2 * k.index + (k.over ? 1 : 0)));
        return { x, y, at, len: at[at.length - 1], closed: !!one.closed, col: one.col, cross };
      });
      let a0 = Infinity, b0 = Infinity, a1 = -Infinity, b1 = -Infinity; courses.forEach(one => { for (let i = 0; i < one.x.length; i++) { const u = one.x[i] * co + one.y[i] * si, v = one.y[i] * co - one.x[i] * si; if (u < a0) a0 = u; if (u > a1) a1 = u; if (v < b0) b0 = v; if (v > b1) b1 = v; } });
      const full = courses.length > 0, grid = G.grid || [(x1 - x0) / unit / 2 + width / 2, (y1 - y0) / unit / 2 + width / 2];
      return { courses, width, w: grid[0], h: grid[1], X: full ? a1 - a0 + width : 2 * grid[0], Y: full ? b1 - b0 + width : 2 * grid[1], turn, unit, key };
    }
    // How large it becomes, in units. X, Y: what the ropes are to have; scale: mm for one unit; edge: the solid underneath is a little wider. width and tall in mm, tall 0: as drawn
    function rpSizes(knot, lay, width, tall) {
      const edge = lay.solid ? knot.width : 0, scale = width / (knot.X + edge), X = knot.X, Y = tall > 0 ? Math.max(2 * knot.width, tall / scale - edge) : knot.Y;
      return { X, Y, ownX: knot.X, ownY: knot.Y, scale, edge, width, tall: (Y + edge) * scale, rope: knot.width * scale };
    }

    /* ======================== the shape underneath ======================== */
    function rpGround(lay, knot, sizes) {
      const { sqrt, abs, min, max, cos, pow, PI } = Math, kx = sizes.X / sizes.ownX, ky = sizes.Y / sizes.ownY, co = cos(knot.turn * PI / 180), si = Math.sin(knot.turn * PI / 180);
      const depth = min(0.95, abs(lay.depth)), hollow = lay.depth < 0 ? -1 : 1, shape = depth < 0.01 ? 0 : lay.ground, w = knot.w * lay.wide * sqrt(co * co * kx * kx + si * si * ky * ky), h = knot.h * lay.wide * sqrt(si * si * kx * kx + co * co * ky * ky), round = sqrt(w * w + h * h), mean = (w + h) / 2;
      // the top of a ball that is 1 wide and k high at t from the middle, level outside
      const ball = (1 + depth * depth) / (2 * depth), cap = t => (t >= 1 ? 0 : sqrt(ball * ball - t * t) - (ball - depth));
      const height = shape === 0 ? () => 0 : [null,
        (x, y) => hollow * round * cap(sqrt(x * x + y * y) / round),
        (x, y) => hollow * mean * 1.414 * cap(sqrt(x * x / (w * w) + y * y / (h * h)) / 1.414),
        (x, y) => { const p = x / w, q = y / h; return hollow * mean * cap(sqrt(sqrt(p * p * p * p + q * q * q * q)) / 1.15); },
        x => hollow * w * cap(abs(x) / w),
        (x, y) => { const far = sqrt(x * x + y * y) / round; return hollow * round * depth * max(0, 1 - sqrt(far * far + 0.01) + 0.005) / 0.905; },
        (x, y) => { const far = sqrt(x * x + y * y) / round; return far >= 1 ? 0 : hollow * round * depth * 0.5 * (1 + cos(PI * far)); },
        (x, y) => hollow * round * 0.36 * cap(abs(sqrt(x * x + y * y) / round - 0.5) / 0.36),
        x => hollow * w * depth * 0.25 * (1 + cos(2 * PI * x / w))
      ][shape];
      const up = (x, y, out) => {      // the direction straight away from the surface
        if (shape === 0) { out[0] = 0; out[1] = 0; out[2] = 1; return; }
        const a = (height(x - 0.02, y) - height(x + 0.02, y)) / 0.04, b = (height(x, y - 0.02) - height(x, y + 0.02)) / 0.04, len = sqrt(a * a + b * b + 1); out[0] = a / len; out[1] = b / len; out[2] = 1 / len;
      };
      // lays a point of the flat knot onto the surface, so that lengths from the middle outwards stay the same
      const wrap = (x, y, out) => {
        if (shape === 0) { out[0] = x; out[1] = y; out[2] = 0; return; }
        const straight = shape === 4 || shape === 8, far = straight ? abs(x) : sqrt(x * x + y * y); if (far < 1e-9) { out[0] = x; out[1] = y; out[2] = height(x, y); return; }
        const ux = x / far, uy = straight ? 0 : y / far, side = straight ? y : 0, n = max(8, Math.trunc(far * 16)); let r = 0;
        for (let i = 0; i < n; i++) { const slope = (height(ux * (r + 0.02), uy * (r + 0.02) + side) - height(ux * r, uy * r + side)) / 0.02; r += far / n / sqrt(1 + slope * slope); }
        out[0] = ux * r; out[1] = uy * r + side; out[2] = height(out[0], out[1]);
      };
      // for a depth of 1: how high, and how wide it is, in units
      const highest = shape === 2 ? 1.414 * mean : shape === 3 ? mean : shape === 4 ? w : shape === 7 ? 0.36 * round : shape === 8 ? 0.5 * w : round, broad = shape === 2 ? 2.828 * w : shape === 3 ? 2.3 * w : shape === 4 || shape === 8 ? 2 * w : shape === 7 ? 1.72 * round : 2 * round;
      return { flat: shape === 0, shape, height, up, wrap, highest, broad };
    }

    /* ======================== the points close to a place ======================== */
    // The points sorted into cubes: around(x, y, z, found) fills found with those in the 27 cubes there and gives their number
    function rpCubes(X, Y, Z, size) {
      const n = X.length, { floor } = Math; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let i = 0; i < n; i++) { if (X[i] < x0) x0 = X[i]; if (X[i] > x1) x1 = X[i]; if (Y[i] < y0) y0 = Y[i]; if (Y[i] > y1) y1 = Y[i]; if (Z[i] < z0) z0 = Z[i]; if (Z[i] > z1) z1 = Z[i]; }
      let side = size; while (((x1 - x0) / side + 3) * ((y1 - y0) / side + 3) * ((z1 - z0) / side + 3) > 6e6) side *= 1.5;
      const nx = floor((x1 - x0) / side) + 3, ny = floor((y1 - y0) / side) + 3, nz = floor((z1 - z0) / side) + 3, first = new Int32Array(nx * ny * nz).fill(-1), after = new Int32Array(n);
      for (let i = n - 1; i >= 0; i--) { const at = ((floor((Z[i] - z0) / side) + 1) * ny + floor((Y[i] - y0) / side) + 1) * nx + floor((X[i] - x0) / side) + 1; after[i] = first[at]; first[at] = i; }
      return { around(x, y, z, found) {
        const cx = floor((x - x0) / side) + 1, cy = floor((y - y0) / side) + 1, cz = floor((z - z0) / side) + 1; let many = 0;
        for (let c = cz > 0 ? cz - 1 : 0; c <= cz + 1 && c < nz; c++) for (let b = cy > 0 ? cy - 1 : 0; b <= cy + 1 && b < ny; b++) for (let a = cx > 0 ? cx - 1 : 0; a <= cx + 1 && a < nx; a++) for (let i = first[(c * ny + b) * nx + a]; i >= 0; i = after[i]) found[many++] = i;
        return many;
      } };
    }

    /* ======================== the rope comes to rest ======================== */
    /**
     * All ropes as rows of points that push and pull each other until they rest. Its weight pulls the rope onto the shape underneath, its own stiffness
     * holds it up, and it comes to rest where it presses against that shape and against the ropes it crosses.
     *   { rows: [{ course, from, count, closed, space }], X(), Y(), Z(): the points now, ground, sizes, radius, apart (how near the middles of two ropes can
     *     come), total (how many steps), done, step(), same(i, j), miss() }
     */
    function rpSettle(knot, lay, sizes) {
      const { sqrt, min, max, abs, floor, cos, sin, pow, PI } = Math, { courses } = knot, ground = rpGround(lay, knot, sizes), radius = knot.width / 2, apart = 2 * radius * (0.97 - 0.4 * lay.give), lift = radius * (lay.flat ? 0.72 : 0.98), space = max(0.12, 0.5 * radius), flat = ground.flat;
      const co = cos(knot.turn * PI / 180), si = sin(knot.turn * PI / 180); let count = 0;
      const rows = courses.map(course => { const n = max(8, rpEven(course.len / space)) + (course.closed ? 0 : 1), row = { course, from: count, count: n, closed: course.closed, space: course.len / (course.closed ? n : n - 1) }; count += n; return row; });
      const make = () => new Float64Array(count), own = new Int32Array(count), HX = make(), HY = make(), HZ = make(), BX = make(), BY = make(), BZ = make(), LX = make(), LY = make(), LZ = make(), rest = make(); let AX = make(), AY = make(), AZ = make(), NX = make(), NY = make(), NZ = make();
      const far = 2 + rpEven(5 * lay.stiff), up = new Float64Array(3), spot = new Float64Array(3), next1 = new Int32Array(count), back1 = new Int32Array(count), next2 = new Int32Array(count), back2 = new Int32Array(count);
      rows.forEach((row, r) => {      // the point a few further along the same rope, or -1 past a loose end
        const beside = (i, by) => { i += by; return i >= 0 && i < row.count ? row.from + i : row.closed ? row.from + ((i % row.count) + row.count) % row.count : -1; };
        for (let i = 0; i < row.count; i++) { const k = row.from + i; own[k] = r; next1[k] = beside(i, 1); back1[k] = beside(i, -1); next2[k] = beside(i, far); back2[k] = beside(i, -far); }
      });
      const waves = courses.map((course, i) => rpWaves(course.len, i)); let stretchX = 1, stretchY = 1;

      // Lays a rope down by rule: up and down between its crossings in smooth curves
      const place = (row, number) => {
        const { course, from } = row, { x: PX, y: PY, at, cross, len, closed } = course, n = PX.length, many = cross.length, wave = waves[number]; let part = 0, after = 0;
        for (let i = 0; i < row.count; i++) {
          const s = i * row.space; while (part < at.length - 2 && at[part + 1] < s) part++;
          const b = (part + 1) % n, l = at[part + 1] - at[part], f = l < 1e-12 ? 0 : max(0, min(1, (s - at[part]) / l)), dx = PX[b] - PX[part], dy = PY[b] - PY[part]; let high = 0, free = 1;
          if (many) {
            while (after < many && !(at[cross[after].index] > s)) after++;
            const one = after > 0 ? cross[after - 1] : closed ? cross[many - 1] : null, two = after < many ? cross[after] : closed ? cross[0] : null; let begin = one ? at[one.index] : -2, end = two ? at[two.index] : len + 2; if (one && begin > s) begin -= len; if (two && end <= s) end += len;
            const g = max(0, min(1, (s - begin) / max(1e-9, end - begin))), h1 = one && one.over ? 1 : 0, h2 = two && two.over ? 1 : 0; high = h1 + (h2 - h1) * (1 - cos(PI * g)) / 2;
            if (h1 === 1 && h2 === 1 && end - begin > 2) high -= min(1, (end - begin - 2) / 2) * pow(sin(PI * g), 2);      // a long way without support
            free = pow(sin(PI * g), 2);
          }
          // y points up here, and to the side is the same side as in the app
          const off = l < 1e-12 ? 0 : 0.09 * lay.natural * wave(s, 0) * free / l; let x = PX[part] + dx * f - dy * off, y = PY[part] + dy * f + dx * off;
          const u = (x * co + y * si) * stretchX, v = (y * co - x * si) * stretchY; x = u * co - v * si; y = u * si + v * co;
          ground.wrap(x, y, spot); ground.up(spot[0], spot[1], up); const k = from + i, rise = lift + apart * high + 0.1 * radius * lay.natural * (1 + wave(s, 1)) * free;
          HX[k] = spot[0] + up[0] * lift; HY[k] = spot[1] + up[1] * lift; HZ[k] = spot[2] + up[2] * lift; AX[k] = spot[0] + up[0] * rise; AY[k] = spot[1] + up[1] * rise; AZ[k] = spot[2] + up[2] * rise;
        }
        for (let k = from; k < from + row.count; k++) {
          const o = next1[k], p = back1[k], q = next2[k], t = back2[k]; if (o >= 0) rest[k] = sqrt((AX[o] - AX[k]) ** 2 + (AY[o] - AY[k]) ** 2 + (AZ[o] - AZ[k]) ** 2) * (0.985 + 0.045 * lay.loose);
          if (o >= 0 && p >= 0) { BX[k] = (HX[o] + HX[p]) / 2 - HX[k]; BY[k] = (HY[o] + HY[p]) / 2 - HY[k]; BZ[k] = (HZ[o] + HZ[p]) / 2 - HZ[k]; }
          if (q >= 0 && t >= 0) { LX[k] = (HX[q] + HX[t]) / 2 - HX[k]; LY[k] = (HY[q] + HY[t]) / 2 - HY[k]; LZ[k] = (HZ[q] + HZ[t]) / 2 - HZ[k]; }
        }
      };
      // How much wider and higher it would have to be for its exact size: 1 and 1 if it fits
      const miss = () => {
        let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity; for (let i = 0; i < count; i++) { const u = AX[i] * co + AY[i] * si, v = AY[i] * co - AX[i] * si; if (u < left) left = u; if (u > right) right = u; if (v < low) low = v; if (v > high) high = v; }
        const kx = right - left < radius ? 1 : (sizes.X - 2 * radius) / (right - left), ky = high - low < radius ? 1 : (sizes.Y - 2 * radius) / (high - low); return [max(0.2, min(5, kx)), max(0.2, min(5, ky))];
      };
      // Rope that climbs over a bulge needs more length for the same width, so this takes a few tries
      for (let i = 0; i < 6 && count > 0; i++) { rows.forEach(place); const [kx, ky] = miss(); if (abs(kx - 1) + abs(ky - 1) < 0.0005) break; stretchX *= kx; stretchY *= ky; }
      // Corrects the size while it settles
      const fit = () => {
        const [kx, ky] = miss(), wider = (X, Y) => { for (let i = 0; i < count; i++) { const u = (X[i] * co + Y[i] * si) * kx, v = (Y[i] * co - X[i] * si) * ky; X[i] = u * co - v * si; Y[i] = u * si + v * co; } };
        wider(AX, AY); wider(HX, HY); for (let i = 0; i < count; i++) rest[i] *= (kx + ky) / 2;
      };

      // Two points of the same rope that are neighbours along it, not ropes that touch
      const same = (i, j) => { if (own[i] !== own[j]) return false; const row = rows[own[i]]; let gap = abs(i - j); if (row.closed) gap = min(gap, row.count - gap); return gap * row.space < 3.4 * radius; };
      const nearFrom = new Int32Array(count + 1), found = []; let near = new Int32Array(16 * count + 64);
      const findNear = () => {
        const reach = apart + 0.5 * radius, most = reach * reach, cubes = rpCubes(AX, AY, AZ, reach), keep = []; let at = 0;
        for (let k = 0; k < count; k++) {
          const x = AX[k], y = AY[k], z = AZ[k], many = cubes.around(x, y, z, found); keep.length = 0;
          for (let q = 0; q < many; q++) { const j = found[q], dx = AX[j] - x, dy = AY[j] - y, dz = AZ[j] - z; if (dx * dx + dy * dy + dz * dz < most && !same(j, k)) keep.push(j); }
          if (keep.length > 1) keep.sort((a, b) => a - b); if (at + keep.length > near.length) { const more = new Int32Array(2 * near.length + keep.length); more.set(near); near = more; }
          nearFrom[k] = at; for (let q = 0; q < keep.length; q++) near[at++] = keep[q];
        }
        nearFrom[count] = at;
      };
      const swap = () => { let keep = AX; AX = NX; NX = keep; keep = AY; AY = NY; NY = keep; keep = AZ; AZ = NZ; NZ = keep; };
      const out = { knot, lay, rows, ground, sizes, radius, apart, lift, count, total: lay.still ? 0 : count > 30000 ? 90 : 140, done: 0, X: () => AX, Y: () => AY, Z: () => AZ, homes: [HX, HY, HZ], next: next1, same, miss };

      out.step = () => {
        const { total, done } = out; if (done >= total) return true;
        if (done === floor(total * 5 / 10) || done === floor(total * 7 / 10) || done === floor(total * 9 / 10)) fit(); if (done % 6 === 0) findNear();
        const weight = 0.035 * radius * (0.6 + 0.8 * lay.loose) * min(1, 2.2 - 2.0 * done / total), stiff = 0.1 + 0.35 * lay.stiff, most = 0.12 * radius; up[0] = 0; up[1] = 0; up[2] = 1;
        for (let k = 0; k < count; k++) {
          const x = AX[k], y = AY[k], z = AZ[k], o = next1[k], p = back1[k], q = next2[k], t = back2[k]; if (!flat) ground.up(x, y, up);
          let mx = -weight * up[0], my = -weight * up[1], mz = -weight * up[2];
          if (o >= 0 && p >= 0) { mx += ((AX[o] + AX[p]) / 2 - x - BX[k]) * 0.35; my += ((AY[o] + AY[p]) / 2 - y - BY[k]) * 0.35; mz += ((AZ[o] + AZ[p]) / 2 - z - BZ[k]) * 0.35; }
          if (q >= 0 && t >= 0) { mx += ((AX[q] + AX[t]) / 2 - x - LX[k]) * stiff; my += ((AY[q] + AY[t]) / 2 - y - LY[k]) * stiff; mz += ((AZ[q] + AZ[t]) / 2 - z - LZ[k]) * stiff; }
          if (o >= 0) { const dx = AX[o] - x, dy = AY[o] - y, dz = AZ[o] - z, l = sqrt(dx * dx + dy * dy + dz * dz), by = 0.3 * (l - rest[k]) / l; mx += dx * by; my += dy * by; mz += dz * by; }
          if (p >= 0) { const dx = AX[p] - x, dy = AY[p] - y, dz = AZ[p] - z, l = sqrt(dx * dx + dy * dy + dz * dz), by = 0.3 * (l - rest[p]) / l; mx += dx * by; my += dy * by; mz += dz * by; }
          const bx = HX[k] - x, by = HY[k] - y, bz = HZ[k] - z, dot = bx * up[0] + by * up[1] + bz * up[2]; mx += (bx - up[0] * dot) * 0.06; my += (by - up[1] * dot) * 0.06; mz += (bz - up[2] * dot) * 0.06;      // it stays where it was laid, but can give way
          const size = sqrt(mx * mx + my * my + mz * mz), less = size > most ? most / size : 1; NX[k] = x + mx * less; NY[k] = y + my * less; NZ[k] = z + mz * less;
        }
        swap();
        for (let round = 0; round < 3; round++) {
          for (let k = 0; k < count; k++) {
            let x = AX[k], y = AY[k], z = AZ[k], px = 0, py = 0, pz = 0, sum = 0, deepest = 0;
            for (let j = nearFrom[k], end = nearFrom[k + 1]; j < end; j++) {
              const other = near[j]; let dx = x - AX[other], dy = y - AY[other], dz = z - AZ[other], l = dx * dx + dy * dy + dz * dz; if (l >= apart * apart) continue;
              l = sqrt(l); if (l < 1e-6) { dx = 0; dy = 0; dz = k > other ? 1 : -1; l = 1e-6; } else { dx /= l; dy /= l; dz /= l; }
              const deep = apart - l; px += dx * deep * deep; py += dy * deep * deep; pz += dz * deep * deep; sum += deep; if (deep > deepest) deepest = deep;
            }
            if (sum > 0) { const l = sqrt(px * px + py * py + pz * pz); if (l > 1e-12) { const by = 0.5 * deepest / l; x += px * by; y += py * by; z += pz * by; } }
            if (flat) { if (z < lift) z = lift; } else { ground.up(x, y, up); const above = (z - ground.height(x, y)) * up[2]; if (above < lift) { const by = lift - above; x += up[0] * by; y += up[1] * by; z += up[2] * by; } }
            NX[k] = x; NY[k] = y; NZ[k] = z;
          }
          swap();
        }
        return ++out.done >= total;
      };
      return out;
    }
