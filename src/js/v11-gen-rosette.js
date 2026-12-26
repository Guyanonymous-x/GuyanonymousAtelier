    /**
     * ============================================================================
     * V11: ROSETTE DESIGNER and MIXED STARS (two generators)
     *
     * Rosette designer. One petal is measured in its own frame: u outwards along its axis, w to the side, the tip circle of the
     * whole drawing being 1. half = 180°/n is the angle from an axis to the line half-way to the next petal ("half-way line").
     *   A = star point, on the half-way line      V = valley of the centre star, on the axis
     *   S = shoulder      T = tip (two corners when it is blunt)
     *   X = where the line from tip to shoulder, drawn on inwards, meets that of the next petal: it closes the kite between petals
     *   Y = the same line drawn on outwards: the point of the outer star
     * T and X of one ring are star point and valley of the next ring, so that its lines go on.
     * In a net the tips touch the middle of the sides of a regular polygon with n sides; two such polygons share a side, so a petal
     * line goes straight on into the next rosette. In the gaps between the polygons it goes on until it meets another one.
     *
     * Mixed stars. Each net was searched for outside the app (random starts, then the corners moved until the small polygons were as
     * regular as they could be), with both kinds of star polygon held exactly regular. MIX_NETS keeps one polygon of each kind; the
     * symmetry of the net gives the rest. How far a net is off is measured from the polygons themselves (mixNet().off).
     * ============================================================================
     */
    {
      const RO_LIB = 'Rosettes, by number of points', MIX_LIB = 'Star patterns on tilings', PAT = 'Pattern generators';
      const T = (...all) => I18N.T(...all);
      const BLUE = '#1f4e8c', RED = '#9c2f1e';
      // numbers of points up to 32 that can be divided exactly with compass and ruler (Gauss and Wantzel: 2^k times different ones of 3, 5, 17)
      const RO_EXACT = [5, 6, 8, 10, 12, 15, 16, 17, 20, 24, 30, 32];
      const spin = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
      const num = (v, d) => String(+v.toFixed(d));
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      // where the line from p towards q meets the line w = u·tan(a); the factor of q − p
      const onRay = (p, q, tan) => (p[0] * tan - p[1]) / ((q[1] - p[1]) - (q[0] - p[0]) * tan);
      const along = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

      /* =========================== THE ROSETTE =========================== */
      const roStarMost = n => Math.floor((n - 1) / 2);
      // The rosette with its real size: 1 is the size to fill. n, core, len, sh... as in the settings
      function roGeo(P) {
        const n = P.n, half = Math.PI / n, tan = Math.tan(half), c = P.core / 100, rings = [], seen = {};
        let A = [c * Math.cos(half), c * Math.sin(half)], tip = c + P.len / 100;
        for (let j = 0; j < P.rings; j++) {
          if (j) { const last = rings[j - 1], q = last.T; A = [q[0] * Math.cos(half) + q[1] * Math.sin(half), q[0] * Math.sin(half) - q[1] * Math.cos(half)]; tip = last.T[0] * (1 + P.ringLen / 100); }
          const us = A[0] + P.sh / 100 * (tip - A[0]), most = 0.97 * us * tan;
          let ws = P.sides === 'free' ? A[1] * P.wide / 100 : A[1];
          // the kite between two petals must stay outside the star point
          const rA = Math.hypot(A[0], A[1]), floor = rA + 0.05 * (tip - rA), F = [floor * Math.cos(half), floor * Math.sin(half)];
          const bluntPart = P.tip === 'blunt' ? P.blunt / 100 : 0;
          const least = us > F[0] ? (() => { const k = (tip - us) / (tip - F[0]); return k * F[1] / (1 - bluntPart * (1 - k)); })() : 0;
          const want = ws; ws = clamp(ws, Math.min(least, most), most);
          if (Math.abs(ws - want) > 1e-6) seen.held = true;
          const wb = bluntPart * ws, S = [us, ws], Tp = [tip, wb], X = along(Tp, S, onRay(Tp, S, tan));
          // outwards: the line of the other side of the petal, S− to T−, which rises to this side
          const S0 = [us, -ws], T0 = [tip, -wb], tY = onRay(S0, T0, tan), Y = tY > 1 ? along(S0, T0, tY) : null;
          rings.push({ A, S, T: Tp, X, Y, turn: j * half });
        }
        const last = rings[rings.length - 1], starK = Math.min(P.starK, roStarMost(n));
        const v = P.star === 'cross' ? c * Math.cos(starK * half) / Math.cos((starK - 1) * half) : c * Math.cos(half) * (P.star === 'flat' ? 1 : 1 - P.depth / 100);
        const rim = Math.hypot(last.T[0], last.T[1]), rY = last.Y ? Math.hypot(last.Y[0], last.Y[1]) : Infinity;
        const outer = P.outer === 'star' && rY < 1.9 * rim ? 'star' : P.outer === 'open' ? 'open' : 'close';
        return { n, half, c, v, starK, rings, last, tipR: last.T[0], rim, reach: outer === 'star' ? Math.max(rY, rim) : rim, outer, noStar: P.outer === 'star' && outer !== 'star', held: !!seen.held };
      }
      // The lines of a rosette, turned so that the first petal of its last ring lies along the angle at, k times as large, round (x, y).
      // from, count: only some of the petals (corner pieces). ring lines are open paths that end on each other
      function roPut(G, P, k, at, x, y, some) {
        const n = G.n, step = 2 * G.half, base = at - G.last.turn, go = (p, a) => { const q = spin(p, a); return [x + q[0] * k, y + q[1] * k]; }, mir = p => [p[0], -p[1]];
        const from = some ? some.from : 0, count = some ? some.count : n, whole = !some, out = { star: [], cross: [], petals: [], kites: [], outer: [], outerFill: [], tips: [] };
        for (let i = from; i < from + count; i++) out.star.push(go(mir(G.rings[0].A), base + i * step), go([G.v, 0], base + i * step));
        if (!whole) out.star.push(go(G.rings[0].A, base + (from + count - 1) * step));
        if (P.star === 'cross' && whole) for (let i = 0; i < n; i++) out.cross.push([go(G.rings[0].A, base + i * step), go(G.rings[0].A, base + (i + G.starK) * step)]);
        G.rings.forEach((r, j) => {
          const blunt = r.T[1] > 1e-9, end = j === G.rings.length - 1;
          for (let i = from; i < from + count; i++) {
            const a = base + r.turn + i * step, line = [mir(r.A), mir(r.S), mir(r.T)].concat(blunt ? [r.T] : [], [r.S, r.A]).map(p => go(p, a));
            // the inner end: valley of the star for the first ring, X of the ring before for the others
            const inner = j ? go(G.rings[j - 1].X, a - G.half) : go([G.v, 0], a);
            out.petals.push({ line, fill: line.concat([inner]), ring: j });
            if (end) out.tips.push({ a, T: [go(mir(r.T), a), go(r.T, a)], S: [go(mir(r.S), a), go(r.S, a)], blunt });
          }
          if (!end || G.outer !== 'open') for (let i = from; i < from + count - (whole ? 0 : 1); i++) {
            const a = base + r.turn + i * step, b = a + step, X = go(r.X, a);
            out.kites.push({ line: [go(r.S, a), X, go(mir(r.S), b)], fill: [go(r.A, a), go(r.S, a), X, go(mir(r.S), b)] });
          }
          if (!whole && G.outer !== 'open') { const a = base + r.turn + from * step, b = a + (count - 1) * step; out.kites.push({ line: [go(r.S, b), go(r.X, b)] }, { line: [go(mir(r.S), a), go(mir(r.X), a)] }); }
          if (end && G.outer === 'star') for (let i = from; i < from + count - (whole ? 0 : 1); i++) {
            const a = base + r.turn + i * step, b = a + step, Y = go(r.Y, a);
            out.outer.push([go(mir(r.T), a), Y, go(r.T, b)]);
            const cross = blunt ? r.T[0] + r.T[1] * (r.T[0] - r.S[0]) / (r.S[1] - r.T[1]) : 0;
            out.outerFill.push(blunt ? [go(r.T, a), go([cross, 0], a), Y, go([cross, 0], b), go(mir(r.T), b), go(r.X, a)] : [go(r.T, a), Y, go(r.T, b), go(r.X, a)]);
          }
        });
        return out;
      }

      /* ---------------- the rosette in a net ---------------- */
      const RO_NETS = { square: { by: 4 }, hex: { by: 6 }, tri: { by: 3 } };
      const roNetOk = P => RO_NETS[P.net] && P.n % RO_NETS[P.net].by === 0;
      // sites: [x, y, angle of a petal] in one cell; T1, T2; gaps: each with the rosettes round it. d: distance of two that touch
      function roLattice(net, d) {
        const SQ = Math.sqrt(3) / 2, dirs = (...list) => list.map(a => a * DEG);
        if (net === 'square') return { T1: [d, 0], T2: [0, d], sites: [[0, 0, 0]], gaps: [{ at: [d / 2, d / 2], by: [[0, 0], [d, 0], [d, d], [0, d]].map(p => [p[0], p[1], 0]), wide: 90 * DEG }] };
        if (net === 'hex') return { T1: [d, 0], T2: [d / 2, d * SQ], sites: [[0, 0, 0]], gaps: [{ at: [d / 2, d * SQ / 3], by: [[0, 0, 0], [d, 0, 0], [d / 2, d * SQ, 0]], wide: 60 * DEG }, { at: [d, d * SQ * 2 / 3], by: [[d, 0, 0], [d / 2, d * SQ, 0], [d * 1.5, d * SQ, 0]], wide: 60 * DEG }] };
        const hole = [d / 2, d * SQ];
        return { T1: [1.5 * d, SQ * d], T2: [1.5 * d, -SQ * d], sites: [[0, 0, 0], [d, 0, Math.PI]], gaps: [{ at: hole, by: dirs(0, 60, 120, 180, 240, 300).map((a, i) => [hole[0] + d * Math.cos(a), hole[1] + d * Math.sin(a), i % 2 ? Math.PI : 0]), wide: 120 * DEG }] };
      }
      // Lines drawn on from the tips into a gap: each goes on until it meets another one, the shortest pairs first
      function roGap(gap, G, k) {
        const step = 2 * G.half, rays = [], walls = [], L = G.last, dir = [L.T[0] - L.S[0], L.S[1] - L.T[1]], long = Math.hypot(dir[0], dir[1]), side = L.T[0] * Math.tan(G.half);
        gap.by.forEach(([x, y, at], who) => {
          const mid = Math.atan2(gap.at[1] - y, gap.at[0] - x);
          for (let i = 0; i < G.n; i++) {
            const a = at + i * step, off = Math.abs(Math.atan2(Math.sin(a - mid), Math.cos(a - mid)));
            if (off > gap.wide / 2 - 1e-6) continue;
            const go = p => { const q = spin(p, a); return [x + q[0] * k, y + q[1] * k]; };
            walls.push([go([L.T[0], -side]), go([L.T[0], side])]);
            // from the tip on this side the line runs to the other side, and the other way round
            [1, -1].forEach(s => rays.push({ p: go([L.T[0], s * L.T[1]]), d: spin([dir[0] / long, -s * dir[1] / long], a), who, i }));
          }
        });
        const inside = p => { let odd = false; walls.forEach(([a, b]) => { if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1])) odd = !odd; }); return odd; };
        // t and u of the crossing of p + t·d with a + u·e
        const meet = (p, d, a, e) => { const den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-9) return null; const wx = a[0] - p[0], wy = a[1] - p[1]; return [(wx * e[1] - wy * e[0]) / den, (wx * d[1] - wy * d[0]) / den]; };
        const free = (p, d, t) => inside([p[0] + d[0] * t / 2, p[1] + d[1] * t / 2]) && inside([p[0] + d[0] * t * 0.999, p[1] + d[1] * t * 0.999]) && !walls.some(([a, b]) => { const m = meet(p, d, a, [b[0] - a[0], b[1] - a[1]]); return m && m[0] > 1e-6 * k && m[0] < t - 1e-6 * k && m[1] > -1e-9 && m[1] < 1 + 1e-9; });
        // six rosettes leave a large gap: lines that would run through its middle stop at a small polygon round it
        const [gx, gy] = gap.at, hub = gap.by.length > 4 ? 0.45 * L.T[0] * k : 0;
        const toHub = r => { const wx = r.p[0] - gx, wy = r.p[1] - gy, b = wx * r.d[0] + wy * r.d[1], q = b * b - wx * wx - wy * wy + hub * hub; return hub && q > 0 && b < 0 ? -b - Math.sqrt(q) : Infinity; };
        const pairs = [];
        rays.forEach((r, i) => { for (let j = i + 1; j < rays.length; j++) { const q = rays[j], m = meet(r.p, r.d, q.p, q.d); if (!m || m[0] < 1e-6 * k || m[1] < 1e-6 * k || m[0] > toHub(r) || m[1] > toHub(q)) continue; if (free(r.p, r.d, m[0]) && free(q.p, q.d, m[1])) pairs.push({ i, j, t: m[0], u: m[1], sum: m[0] + m[1] }); } });
        pairs.sort((one, two) => (Math.abs(one.sum - two.sum) > 1e-6 * k ? one.sum - two.sum : one.i - two.i || one.j - two.j));
        const lines = [], done = new Set();
        pairs.forEach(m => { if (done.has(m.i) || done.has(m.j)) return; done.add(m.i); done.add(m.j); const r = rays[m.i], X = [r.p[0] + r.d[0] * m.t, r.p[1] + r.d[1] * m.t]; lines.push([r.p, X, rays[m.j].p]); });
        const ends = [];
        rays.forEach((r, i) => { const t = toHub(r); if (done.has(i) || !isFinite(t) || !free(r.p, r.d, t)) return; ends.push({ i, r, X: [r.p[0] + r.d[0] * t, r.p[1] + r.d[1] * t] }); });
        if (ends.length > 2) { ends.sort((p, q) => Math.atan2(p.X[1] - gy, p.X[0] - gx) - Math.atan2(q.X[1] - gy, q.X[0] - gx)); ends.forEach(e => { done.add(e.i); lines.push([e.r.p, e.X]); }); lines.push(ends.map(e => e.X).concat([ends[0].X])); }
        return { lines, left: rays.length - done.size, walls, hub: ends.length > 2 };
      }
      // Everything in one cell of the net, for a rosette of the given width over its tips
      function roNet(P, G) {
        const k = P.size / 2 / G.tipR, lat = roLattice(P.net, P.size), gaps = lat.gaps.map(g => roGap(g, G, k));
        return { k, lat, gaps, left: gaps.reduce((s, g) => s + g.left, 0) };
      }
      // The shifts that bring a cell within reach of a round window
      function shifts(T1, T2, far) {
        const det = Math.abs(T1[0] * T2[1] - T1[1] * T2[0]), M = Math.ceil(far * Math.hypot(T2[0], T2[1]) / det) + 1, N = Math.ceil(far * Math.hypot(T1[0], T1[1]) / det) + 1, out = [];
        for (let i = -M; i <= M; i++) for (let j = -N; j <= N; j++) { const p = [i * T1[0] + j * T2[0], i * T1[1] + j * T2[1]]; if (Math.hypot(p[0], p[1]) < far) out.push(p); }
        return out;
      }
      // The size left inside a double frame
      const roInner = (P, R, st) => (P.line2 && P.frame && P.frame !== 'none' && !(st >= 4 && roNetOk(P)) ? R - P.line2 / (P.frame === 'poly' ? Math.cos(Math.PI / P.n) : 1) : R);
      // Size and first petal of the rosette in the middle, as it is drawn: k in mm for 1
      function roLay(P, R, st) {
        const G = roGeo(P);
        if (st >= 4 && roNetOk(P)) return { G, k: P.size / 2 / G.tipR, at: 0, net: true };
        const room = P.frame === 'poly' ? Math.cos(G.half) : 1, need = P.frame === 'poly' ? Math.max(G.tipR / room, G.reach) : G.reach;
        return { G, k: R * Math.min(1, 1 / need), at: -Math.PI / 2, net: false };
      }
      const roDivide = n => (RO_EXACT.includes(n) ? T('{1} points can be divided exactly with compass and ruler.', n) : T('{1} points cannot be divided exactly with compass and ruler: use a protractor ({2}° each) or try with the compass until it fits.', n, num(360 / n, 2)));

      const roDef = defGen({
        id: 'rosette', group: PAT, lib: RO_LIB, name: 'Rosette Designer', subtitle: 'Petals round a centre star: length, width, shoulders and tips, with rings, frame or a repeating net',
        blurb: 'Drag the round handles on the drawing, or use the settings: the tip of a petal, its shoulder, a point of the centre star and the valley between two points.',
        params: [
          gR('n', 'Number of points', 12, 5, 32, 1, { tip: 'How many petals and star points there are. The note under the drawing says whether compass and ruler can divide the circle exactly.' }),
          gR('len', 'Petal length (% of the radius)', 62, 15, 85, 1, { tip: 'From the circle of the star points to the tip. Handle: the tip of a petal. What is too large is made to fit.' }),
          gR('core', 'Size of the centre star (%)', 38, 10, 75, 1, { tip: 'How far the points of the centre star reach out, and so how wide the petals begin. Handle: a point of the star.' }),
          gR('sh', 'Place of the shoulder (%)', 70, 15, 92, 1, { tip: 'Where the petal is bent, from the star point (0) to the tip (100). Further out gives a blunter tip. Handle: the shoulder.' }),
          gS('sides', 'Sides of the petals', 'par', [['par', 'Parallel'], ['free', 'Tapering, by the width']], { tip: 'Parallel sides keep one width from the star to the shoulder. Tapering sides grow wider or narrower.' }),
          gR('wide', 'Width at the shoulder (% of the start)', 135, 40, 300, 1, { on: P => P.sides === 'free', hide: true, tip: 'Above 100 the petal grows wider outwards, below 100 narrower. It stops where neighbours would touch or the kites would close.' }),
          gS('star', 'Centre star', 'point', [['point', 'Open star'], ['cross', 'Lines cross to other points'], ['flat', 'Polygon']], { tip: 'An open star with valleys, a star whose lines run on across the middle, or a plain polygon.' }),
          gS('frame', 'Frame', 'circle', [['circle', 'Circle'], ['poly', 'Polygon'], ['square', 'Square with corner pieces'], ['none', 'None']], { tip: 'The line round the rosette. The polygon has as many sides as there are points; the square has a quarter of a rosette in each corner.' }),
          gS('net', 'Repeat in a net', 'none', [['none', 'One rosette'], ['square', 'Square net (4, 8, 12...)'], ['hex', 'Hexagonal net (6, 12, 18...)'], ['tri', 'Triangular net (6, 9, 12...)']], { tip: 'Lays rosettes side by side, tip to tip, and draws the petal lines on into the gaps. It needs a number of points that fits.' }),
          gP('Ready-made shapes', [{ label: 'Classic', set: { len: 62, core: 38, sh: 70, sides: 'par', tip: 'point', star: 'point', depth: 45 } }, { label: 'Slender', set: { len: 74, core: 26, sh: 62, sides: 'par', tip: 'point', star: 'point', depth: 60 } }, { label: 'Full petals', set: { len: 66, core: 34, sh: 72, sides: 'free', wide: 160, tip: 'point', star: 'point', depth: 35 } }, { label: 'Large star', set: { len: 40, core: 60, sh: 66, sides: 'par', tip: 'point', star: 'cross', starK: 4 } }, { label: 'Blunt', set: { len: 60, core: 40, sh: 75, sides: 'free', wide: 130, tip: 'blunt', blunt: 45, star: 'point', depth: 40 } }], { tip: 'Sets the shape of the petals and the star. The number of points, the rings, the frame and the net stay as they are.' }),
          gS('tip', 'Tips of the petals', 'point', [['point', 'Pointed'], ['blunt', 'Blunt (cut flat)']], { adv: true, tip: 'A pointed tip, or one that is cut off square.' }),
          gR('blunt', 'Width of the flat tip (%)', 40, 10, 85, 1, { adv: true, on: P => P.tip === 'blunt', hide: true, tip: 'How wide the flat end is, compared with the width at the shoulder.' }),
          gR('depth', 'Depth of the star valleys (%)', 45, 5, 90, 1, { adv: true, on: P => P.star === 'point', hide: true, tip: 'How deep the centre star is cut in between its points. Handle: the valley.' }),
          gR('starK', 'Star line goes to point number', 4, 2, 15, 1, { adv: true, on: P => P.star === 'cross', hide: true, tip: 'Each star point is joined to the one this many places further on. It stops just before the opposite point.' }),
          gS('outer', 'Outside of the petals', 'close', [['open', 'Open'], ['close', 'Kites between the petals'], ['star', 'Kites and an outer star']], { adv: true, tip: 'Draws the tip lines on: inwards until they close the kites, or outwards as well until they make an outer star.' }),
          gR('rings', 'Rings of petals', 1, 1, 3, 1, { adv: true, tip: 'Each further ring stands half a step further round, and its lines go on from the ring before.' }),
          gR('ringLen', 'Length of the outer rings (%)', 55, 15, 120, 1, { adv: true, on: P => P.rings > 1, hide: true, tip: 'How long the petals of a further ring are, compared with the radius at which they begin.' }),
          gR('size', 'Width of one rosette in the net (mm)', 30, 14, 90, 1, { adv: true, on: P => P.net !== 'none', hide: true, tip: 'From tip to opposite tip. Smaller rosettes show more of the net.' }),
          gR('line2', 'Second frame line (mm inside, 0 = none)', 0, 0, 5, 0.5, { adv: true, on: P => P.frame !== 'none' && P.net === 'none', tip: 'Draws the frame twice and makes the rosette fit the inner line.' }),
          gS('colour', 'Colour', 'all', [['none', 'Lines only'], ['petals', 'Petals and star'], ['all', 'Petals, star and kites']], { adv: true, tip: 'Fills the closed shapes with the colours of the palette.' }),
          gB('handles', 'Show the handles', true, { adv: true, tip: 'The round handles on the drawing. They are on the screen only, never in a saved file.' })
        ],
        steps: stagesStd(
          ['Circle and axes', 'Draw a circle and divide it into twice the number of points. Rule a line from the centre through each mark: petals lie on one line, star points on the next.'],
          ['Three circles', 'From the centre draw the circles of the star points, the shoulders and the tips. Mark the star points on every second line.'],
          ['Centre star', 'Join the star points: to a valley marked on each petal line, straight to the next point, or to a point further on.'],
          ['Petals', 'From each star point rule the side of the petal to the shoulder circle, then join the shoulders to the tip.'],
          ['Finish', 'Draw the tip lines on to close the kites. Add rings, outer star, frame or net, and ink the lines.']),
        summary: P => `${P.n}, ${P.core} + ${P.len} %`,
        repeat: P => { if (!roNetOk(P)) return null; const lat = roLattice(P.net, P.size), a = lat.T1, b = lat.T2; return { T1: a, T2: b, field: need => ({ R: need, set: { handles: false } }) }; },
        draw(h, P, st) {
          const R = roInner(P, h.R, st), lay = roLay(P, R, st), G = lay.G, n = G.n, k = lay.k, at = lay.at, first = G.rings[0];
          const say = [roDivide(n)], step = 2 * G.half, base = at - G.last.turn;
          const lines = list => h.polys(list, false);
          if (st < 4) {
            h.guide(0.7, []).circle(0, 0, h.R);
            h.guide(0.55, [5, 3]).lines(Array.from({ length: n }, (_, i) => { const a = base + i * step; return [0, 0, h.R * Math.cos(a), h.R * Math.sin(a)]; }));
            h.guide(0.45, [1.5, 3]).lines(Array.from({ length: n }, (_, i) => { const a = base + (i + 0.5) * step; return [0, 0, h.R * Math.cos(a), h.R * Math.sin(a)]; }));
            if (st === 0) { h.dots(Array.from({ length: 2 * n }, (_, i) => [h.R * Math.cos(base + i * G.half), h.R * Math.sin(base + i * G.half)]), 0.5, RED); return say[0]; }
            const rS = Math.hypot(first.S[0], first.S[1]) * k, rA = G.c * k, rT = first.T[0] * k;
            h.guide(0.8, [4, 3]).circle(0, 0, rA).circle(0, 0, rS).circle(0, 0, rT);
            h.dots(Array.from({ length: n }, (_, i) => spin([rA, 0], base + (i + 0.5) * step)), 0.55, RED);
            if (st === 1) return T('Star points {1} mm, shoulders {2} mm and tips {3} mm from the centre.', num(rA, 1), num(rS, 1), num(rT, 1));
            const one = roPut(G, P, k, at, 0, 0);
            if (st === 2) { h.dots(Array.from({ length: n }, (_, i) => spin([G.v * k, 0], base + i * step)), 0.45, BLUE); h.colour(BLUE, 1.2); if (P.star === 'cross') lines(one.cross); else h.poly(one.star, true); return T('The valleys of the star are {1} mm from the centre.', num(G.v * k, 1)); }
            h.dots(Array.from({ length: n }, (_, i) => [spin([first.S[0] * k, first.S[1] * k], base + i * step), spin([first.S[0] * k, -first.S[1] * k], base + i * step)]).flat(), 0.45, BLUE);
            h.ink(1).poly(one.star, true); if (one.cross.length) lines(one.cross);
            h.colour(BLUE, 1.2); lines(one.petals.filter(p => !p.ring).map(p => p.line));
            return T('Each petal is {1} mm wide at the star and {2} mm at the shoulder.', num(2 * first.A[1] * k, 1), num(2 * first.S[1] * k, 1));
          }
          const paint = one => {
            if (P.colour === 'none') return;
            one.petals.forEach(p => h.fillPoly(p.fill, h.fill(p.ring % 2 ? 1 : 0), 0.75));
            h.fillPoly(one.star, h.fill(2), 0.85);
            if (P.colour === 'all') { one.kites.forEach(q => { if (q.fill) h.fillPoly(q.fill, h.fill(1), 0.6); }); one.outerFill.forEach(q => h.fillPoly(q, h.fill(2), 0.5)); }
          };
          const inkOne = one => { h.ink(1.3).poly(one.star, one.star.closed !== false); if (one.cross.length) lines(one.cross); lines(one.petals.map(p => p.line).concat(one.kites.map(q => q.line), one.outer)); };
          if (lay.net) {
            const Q = Object.assign({}, P, { outer: 'close' }), H = Object.assign({}, G, { outer: 'close' }), net = roNet(P, H), lat = net.lat, c = h.c;
            c.save();
            const shape = P.frame === 'square' ? 'square' : P.frame === 'poly' ? 'poly' : 'circle', rim = Array.from({ length: n }, (_, i) => spin([R, 0], (i + 0.5) * step));
            if (shape === 'square') h.clipRect(R, R); else if (shape === 'poly') { c.beginPath(); rim.forEach((p, i) => (i ? c.lineTo(p[0] * h.s, p[1] * h.s) : c.moveTo(p[0] * h.s, p[1] * h.s))); c.closePath(); c.clip(); } else h.clipCircle(R);
            const far = R * (shape === 'square' ? Math.SQRT2 : 1) + 1.6 * P.size, put = shifts(lat.T1, lat.T2, far), near = R * (shape === 'square' ? Math.SQRT2 : 1) + P.size * 0.56;
            const all = []; put.forEach(s => lat.sites.forEach(q => { const x = s[0] + q[0], y = s[1] + q[1]; if (Math.hypot(x, y) < near) all.push(roPut(H, Q, k, q[2], x, y)); }));
            if (P.colour === 'all') h.fillPoly([[-near, -near], [near, -near], [near, near], [-near, near]], h.fill(1), 0.22);
            all.forEach(paint); all.forEach(inkOne);
            h.ink(1.3); net.gaps.forEach(g => put.forEach(s => lines(g.lines.map(l => l.map(p => [p[0] + s[0], p[1] + s[1]])))));
            c.restore();
            if (P.frame && P.frame !== 'none') { h.ink(1.6); if (shape === 'square') h.poly([[-R, -R], [R, -R], [R, R], [-R, R]], true); else if (shape === 'poly') h.poly(rim, true); else h.circle(0, 0, R); }
            say.push(net.left ? T('In the gaps {1} of the petal lines meet no other line and stop at the tip.', net.left) : T('Every petal line goes on until it meets another one.'));
            if (net.gaps.some(g => g.hub)) say.push(T('A small polygon closes the middle of the large gaps.'));
          } else {
            const one = roPut(G, P, k, at, 0, 0), quarter = [];
            if (P.frame === 'square') {
              const m = clamp(4 * Math.round(n / 4), 8, 24), C = roGeo(Object.assign({}, P, { n: m, rings: 1, outer: 'close', star: P.star === 'cross' ? 'point' : P.star })), room = Math.min(R * 0.98, Math.SQRT2 * R - G.reach * k) * 0.97, kc = room / C.rim;
              [[1, 1, 180], [-1, 1, 270], [-1, -1, 0], [1, -1, 90]].forEach(([sx, sy, a]) => { const q = roPut(C, Object.assign({}, P, { star: 'point' }), kc, a * DEG + C.half, sx * R, sy * R, { from: 0, count: m / 4 }); q.fillStar = q.star.concat([[sx * R, sy * R]]); quarter.push(q); });
            }
            quarter.forEach(q => { const line = q.star; q.star = q.fillStar; paint(q); q.star = line; q.star.closed = false; });
            paint(one); inkOne(one); quarter.forEach(inkOne);
            h.ink(1.6); const frames = P.frame === 'none' || !P.frame ? [] : P.line2 ? [R, h.R] : [R];
            frames.forEach(r => { if (P.frame === 'circle') h.circle(0, 0, r); else if (P.frame === 'square') h.poly([[-r, -r], [r, -r], [r, r], [-r, r]], true); else h.poly(Array.from({ length: n }, (_, i) => spin([r, 0], at + (i + 0.5) * step)), true); });
            if (P.net !== 'none' && RO_NETS[P.net]) say.push(T(P.net === 'square' ? 'A square net needs a number of points that 4 divides.' : P.net === 'hex' ? 'A hexagonal net needs a number of points that 6 divides.' : 'A triangular net needs a number of points that 3 divides.'));
          }
          if (G.noStar && !lay.net) say.push(T('The tip lines meet too far out for an outer star: move the shoulder outwards or make the petals wider.'));
          if (G.held) say.push(T('The width was held where the petals would touch or the kites would close.'));
          return say.join(' ');
        },
        // handles: tip, shoulder, star point and valley of the first petal
        pointer: (() => {
          let held = null;
          const spots = P => {
            const st = state.generators.stepIndex; if (!P.handles || st < 1) return [];
            const lay = roLay(P, roInner(P, state.baseRadiusMM || 45, st), st), G = lay.G, r = G.rings[0], base = lay.at - G.last.turn;
            const put = (id, p) => ({ id, p: spin([p[0] * lay.k, p[1] * lay.k], base), base, k: lay.k, G });
            const list = [put('tip', [r.T[0], 0]), put('sh', r.S), put('core', r.A)];
            if (P.star === 'point') list.push(put('v', [G.v, 0]));
            return list;
          };
          const reach = view => { const v = view || drawingView(); return v ? (13 / v.scale) : 4; };
          const at = (p, P, view) => { let best = null, bd = reach(view); spots(P).forEach(s => { const d = Math.hypot(s.p[0] - p[0], s.p[1] - p[1]); if (d < bd) { bd = d; best = s; } }); return best; };
          // the settings that bring a handle to p
          const drag = (id, p, P) => {
            const s = spots(P).find(q => q.id === id); if (!s) return null;
            const G = s.G, r = G.rings[0], q = spin(p, -s.base), u = q[0] / s.k, w = q[1] / s.k, whole = v => Math.round(v), dist = Math.hypot(q[0], q[1]);
            if (id === 'tip' && state.generators.stepIndex >= 4 && roNetOk(P)) return { size: clamp(whole(P.size * Math.max(0, q[0]) / (r.T[0] * s.k)), 14, 90) };
            if (id === 'tip') {
              // the drawing is made to fit, so the place of the tip is looked up for every length
              let best = P.len, bd = Infinity;
              for (let len = 15; len <= 85; len++) { const t = spots(Object.assign({}, P, { len })).find(x => x.id === 'tip'), d = Math.abs(Math.hypot(t.p[0], t.p[1]) - Math.max(0, q[0])) + 1e-6 * Math.abs(len - P.len); if (d < bd) { bd = d; best = len; } }
              return { len: best };
            }
            if (id === 'core') { const core = clamp(whole(100 * dist / s.k), 10, 75), keep = P.core + P.len; return { core, len: clamp(keep - core, 15, 85) }; }
            if (id === 'v') return { depth: clamp(whole(100 * (1 - Math.max(0, u) / (G.c * Math.cos(G.half)))), 5, 90) };
            const sh = clamp(whole(100 * (u - r.A[0]) / (r.T[0] - r.A[0])), 15, 92), wide = clamp(whole(100 * Math.max(0, w) / r.A[1]), 40, 300);
            return Math.abs(wide - 100) < 7 ? { sh, sides: 'par' } : { sh, sides: 'free', wide };
          };
          return {
            spots, drag,
            down(p, P) { const s = at(p, P); held = s && s.id; return !!s; },
            move(p, P) { if (!held) return; const set = drag(held, p, P); if (set && Object.keys(set).some(key => set[key] !== P[key])) gxSet('rosette', set); },
            up() { held = null; },
            cursor: (p, view) => (view && at(p, gxParams('rosette'), view) ? 'grab' : ''),
            overlay(h, P, view) {
              const c = h.c, r = 6 / view.scale * h.s;
              spots(P).forEach(s => { c.beginPath(); c.arc(s.p[0] * h.s, s.p[1] * h.s, held === s.id ? r * 1.3 : r, 0, TAU); c.globalAlpha = 0.92; c.fillStyle = '#fdfaf2'; c.fill(); c.globalAlpha = 1; c.setLineDash([]); c.lineWidth = 2; c.strokeStyle = s.id === 'tip' ? RED : s.id === 'sh' ? BLUE : '#2f6b3a'; c.stroke(); });
            }
          };
        })()
      });
      Object.assign(roDef, { roGeo, roPut, roNet, roLay, roNetOk, exact: RO_EXACT });

      /* =========================== MIXED STARS =========================== */
      // g: symmetry of the net; tall: height of the cell for a width of 1; stars: [sides, radius to the corners, angle of the first corner, x, y];
      // small: corners of one polygon of each kind, in millionths of the cell width
      const MIX_NETS = {
        '12-9': { g: 'p6m', tall: 1, stars: [[12,0.2560526,0,0,0],[9,0.1872207,90,0.5,0.2886751]], small: ['809477 329995 879657 433931 815624 544840 690523 536031 620343 432095 684376 321186', '500000 475896 500000 609973 371974 644277 309477 536031 379657 432095'] },
        '10-8': { g: 'pmm', tall: 0.5806311, stars: [[10,0.235318,72,0,0],[8,0.1878633,22.5,0.5,0.2903156]], small: ['72717 223801 72717 356830 -72717 356830 -72717 223801', '571892 463879 631461 580631 571892 697384 428108 697384 368539 580631 428108 463879', '235318 0 368539 0 428108 116752 326437 218423 190376 138316', '927283 223801 927283 356830 809624 442315 673563 362208 673563 218423 809624 138316'] },
        '12-8': { g: 'p4m', tall: 1, stars: [[12,0.3533982,45,0,0],[8,0.1882173,-90,0.5,0.5]], small: ['658644 908534 500000 839756 500000 688217 633090 633090 750110 750110', '-160244 500000 -91466 341356 91466 341356 160244 500000 91466 658644 -91466 658644'] },
        '12-15': { g: 'p6m', tall: 1, stars: [[12,0.2099703,-60,0,0],[15,0.2465854,18,0.5,0.2886751]], small: ['786451 700643 681840 761040 604985 684186 649985 606245 754765 603125', '1316751 453673 1234517 501151 1183249 412352 1265483 364874', '649985 606245 600295 513942 683249 453673 765483 501151 754765 603125'] },
        '12-10': { g: 'pmm', tall: 0.6395353, stars: [[12,0.2507431,30,0,0],[10,0.2089438,0,0.5,0.3197677]], small: ['1000000 250743 1000000 388792 874628 422385 816262 319768 874628 217150', '378910 0 435433 121050 330961 196954 217150 125372 250743 0', '183738 319768 125372 217150 217150 125372 330961 196954 291056 319768', '564567 518485 621090 639535 564567 760586 435433 760586 378910 639535 435433 518485'] },
        '14-8': { g: 'pmm', tall: 1.1465974, stars: [[14,0.4090697,25.714,0,0],[8,0.1849889,90,0.5,0.5732987]], small: ['837683 573299 684989 573299 630807 442492 744949 319824 908973 398813', '590930 1146597 409070 1146597 368559 969109 500000 899057 631441 969109', '908973 747784 837683 573299 908973 398813 1091027 398813 1162317 573299 1091027 747784', '630807 704106 744949 826774 631441 969109 500000 899057 500000 758288'] },
        '14-10': { g: 'pmm', tall: 0.5901697, stars: [[14,0.2533021,77.143,0,0],[10,0.1953745,144,0.5,0.2950849]], small: ['943635 246951 943635 343219 842069 392130 780811 295085 842069 198040', '341939 180247 228217 109904 253302 0 387010 0 439626 109273', '560374 480897 612990 590170 560374 699442 439626 699442 387010 590170 439626 480897', '56365 246951 56365 343219 -56365 343219 -56365 246951', '341939 409923 228217 480266 157931 392130 219189 295085 304626 295085'] },
        '18-12': { g: 'p6m', tall: 1, stars: [[18,0.2967099,80,0,0],[12,0.193241,-45,0.5,0.2886751]], small: ['904773 866025 796710 866025 778816 764545 863358 713992 949986 764007', '550014 475332 551523 573823 448477 573823 449986 475332', '1050014 764007 1095227 866025 1050014 968044 949986 968044 904773 866025 949986 764007'] },
        '24-12': { g: 'p6m', tall: 1, stars: [[24,0.3478829,82.5,0,0],[12,0.1574199,75,0.5,0.2886751]], small: ['533029 0 570880 57432 540743 136619 459257 136619 429120 57432 466971 0', '835177 400345 866871 321402 954592 344907 959257 425294 888687 466038', '540743 440731 545408 521119 454592 521119 459257 440731', '866871 321402 835177 400345 766515 404409 735703 342913 788222 275994'] },
        '12-6': { g: 'p6m', tall: 1, stars: [[12,0.4082483,165,0,0],[6,0.2113249,120,0.5,0.2886751]], small: ['288675 288675 394338 471688 211325 577350 105662 394338'] }
      };
      const MIX_GROUPS = {
        p4m: { lat: () => [[1, 0], [0, 1]], turns: [0, 90, 180, 270], mirrors: [0, 45, 90, 135] },
        p6m: { lat: () => [[1, 0], [0.5, Math.sqrt(3) / 2]], turns: [0, 60, 120, 180, 240, 300], mirrors: [0, 30, 60, 90, 120, 150] },
        pmm: { lat: tall => [[1, 0], [0, tall]], turns: [0, 180], mirrors: [0, 90] }
      };
      const mixCache = {};
      const middle = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
      const area2 = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
      const corners = pts => pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; const x = Math.atan2(a[1] - p[1], a[0] - p[0]) - Math.atan2(b[1] - p[1], b[0] - p[0]); return (x + 2 * TAU) % TAU / DEG; });
      // All polygons of one cell, for a cell width of 1: { T1, T2, tiles: [{ pts, kind 0, 1 (stars) or 2, mid, edges: [kind on the other side] }], off, ratio }
      function mixNet(name) {
        if (mixCache[name]) return mixCache[name];
        const D = MIX_NETS[name], grp = MIX_GROUPS[D.g], [T1, T2] = grp.lat(D.tall), det = T1[0] * T2[1] - T1[1] * T2[0];
        const ops = grp.turns.map(d => p => spin(p, d * DEG)).concat(grp.mirrors.map(d => p => { const c = Math.cos(2 * d * DEG), s = Math.sin(2 * d * DEG); return [p[0] * c + p[1] * s, p[0] * s - p[1] * c]; }));
        const parts = p => [(p[0] * T2[1] - p[1] * T2[0]) / det, (T1[0] * p[1] - T1[1] * p[0]) / det], whole = (a, b) => [a * T1[0] + b * T2[0], a * T1[1] + b * T2[1]];
        // p moved by whole cells next to q
        const by = (p, q) => { const d = parts([p[0] - q[0], p[1] - q[1]]), w = whole(Math.round(d[0]), Math.round(d[1])); return [p[0] - w[0], p[1] - w[1]]; };
        const same = (p, q, tol) => { const m = by(p, q); return Math.hypot(m[0] - q[0], m[1] - q[1]) < tol; };
        const tiles = [], known = [];
        // a corner that is there already is taken as it is, so that neighbours really share it
        const settle = p => { const k = known.find(q => same(p, q, 1e-4)); if (!k) { known.push(p); return p; } const m = by(p, k); return [k[0] + p[0] - m[0], k[1] + p[1] - m[1]]; };
        const add = (pts, kind) => { const mid = middle(pts); if (tiles.some(t => same(mid, t.mid, 1e-4))) return; const d = parts(mid), w = whole(Math.floor(d[0] + 1e-6), Math.floor(d[1] + 1e-6)); let q = pts.map(p => [p[0] - w[0], p[1] - w[1]]); if (area2(q) < 0) q.reverse(); q = q.map(settle); tiles.push({ pts: q, kind, mid: middle(q) }); };
        D.stars.forEach(([n, r, a, x, y], kind) => { const part = 90 / n, a0 = Math.round(a / part) * part; ops.forEach(op => add(Array.from({ length: n }, (_, i) => { const b = (a0 + i * 360 / n) * DEG; return op([x + r * Math.cos(b), y + r * Math.sin(b)]); }), kind)); });
        D.small.forEach(s => { const v = s.split(' ').map(x => +x / 1e6), pts = []; for (let i = 0; i < v.length; i += 2) pts.push([v[i], v[i + 1]]); ops.forEach(op => add(pts.map(op), 2)); });
        // what lies across each side
        const sides = []; tiles.forEach((t, ti) => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length]; sides.push({ ti, i, m: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] }); }));
        tiles.forEach(t => { t.edges = []; }); let open = 0;
        sides.forEach(s => { const o = sides.find(q => (q.ti !== s.ti || q.i !== s.i) && same(q.m, s.m, 1e-4)); if (!o) open++; tiles[s.ti].edges[s.i] = o ? tiles[o.ti].kind : 2; });
        let off = 0, starOff = 0, least = Infinity, most = 0;
        tiles.forEach(t => { const reg = 180 - 360 / t.pts.length; corners(t.pts).forEach(a => { if (t.kind === 2) off = Math.max(off, Math.abs(a - reg)); else starOff = Math.max(starOff, Math.abs(a - reg)); }); t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length], l = Math.hypot(p[0] - q[0], p[1] - q[1]); least = Math.min(least, l); most = Math.max(most, l); }); });
        const area = tiles.reduce((s, t) => s + area2(t.pts) / 2, 0);
        return (mixCache[name] = { T1, T2, tiles, off, starOff, ratio: most / least, open, spare: Math.abs(det) - area, touch: tiles.some(t => t.kind < 2 && t.edges.some(e => e < 2)), n: D.stars.map(s => s[0]) });
      }
      // The lines in one polygon (corners in mm): { star: closed outline, lines: open paths, fills, missed }
      function mixTile(t, k, x, y, P) {
        const pts = t.pts.map(p => [p[0] * k + x, p[1] * k + y]), n = pts.length, ang = [P.angA, P.angB, P.angC], out = { pts, lines: [], fills: [], missed: 0 };
        // a side between a star and a small polygon has the angle of the star, so that the line goes straight on
        const th = t.edges.map(e => ang[t.kind === 2 ? e : t.kind] * DEG);
        const E = pts.map((p, i) => {
          const q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], c = Math.cos(th[i]), s = Math.sin(th[i]), d = P.split / 100 * l;
          return { m, on: [m[0] - e[0] * d, m[1] - e[1] * d], back: [m[0] + e[0] * d, m[1] + e[1] * d], dOn: [e[0] * c - e[1] * s, e[1] * c + e[0] * s], dBack: [-e[0] * c - e[1] * s, -e[1] * c + e[0] * s], X: d ? [m[0] - e[1] * d * Math.tan(th[i]), m[1] + e[0] * d * Math.tan(th[i])] : m };
        });
        const cross = (p, d, q, e) => { const den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-9) return null; const wx = q[0] - p[0], wy = q[1] - p[1], a = (wx * e[1] - wy * e[0]) / den, b = (wx * d[1] - wy * d[0]) / den; return a > -1e-9 && b > -1e-9 ? [p[0] + d[0] * a, p[1] + d[1] * a] : null; };
        const inside = p => pts.every((a, i) => { const b = pts[(i + 1) % n]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > -1e-6 * k; });
        const how = t.kind === 2 ? 'star' : P.inner, far = how === 'cross' ? P.go : 1, tip = [];
        for (let i = 0; i < n; i++) {
          // the partner of the line from side i: the line back from the next side, or from one further on while both still run inwards
          let hit = null, used = 1;
          for (let g = Math.min(far, Math.floor((n - 1) / 2)); g >= 1 && !hit; g--) { const o = E[(i + g) % n], p = cross(E[i].on, E[i].dOn, o.back, o.dBack); const c0 = out.mid || (out.mid = middle(pts)); if (p && inside(p) && (g === 1 || (p[0] - c0[0]) * E[i].dOn[0] + (p[1] - c0[1]) * E[i].dOn[1] < -1e-6 * k)) { hit = p; used = g; } }
          if (!hit) { hit = pts[(i + 1) % n]; out.missed++; }
          tip.push({ p: hit, far: used, near: used > 1 ? cross(E[i].on, E[i].dOn, E[(i + 1) % n].back, E[(i + 1) % n].dBack) : hit });
        }
        const star = []; E.forEach((e, i) => star.push(e.X, tip[i].near));
        if (how !== 'rose') {
          out.star = star; out.fills.push({ pts: star, col: t.kind });
          tip.forEach((q, i) => out.lines.push([E[i].on, q.p, E[(i + q.far) % n].back]));
          return out;
        }
        // a rosette in the star: a shoulder on the way to the valley, a side parallel to the axis, and a small star in the middle
        const c0 = middle(pts), half = Math.PI / n, A = [], V = [];
        E.forEach((e, i) => {
          const ax = Math.atan2(e.m[1] - c0[1], e.m[0] - c0[0]), own = p => spin([p[0] - c0[0], p[1] - c0[1]], -ax), put = p => { const q = spin(p, ax); return [q[0] + c0[0], q[1] + c0[1]]; };
          const X = own(e.X), W = own(tip[i].p), S = along(X, W, P.sh / 100), a = [S[1] / Math.tan(half), S[1]], v = a[0] * (1 - P.depth / 100);
          A.push(put(a)); V.push(put([v, 0])); e.S = [put([S[0], -S[1]]), put(S)];
        });
        const heart = []; E.forEach((e, i) => heart.push(V[i], A[i]));
        out.star = heart; out.fills.push({ pts: heart, col: t.kind });
        out.lines.push(heart.concat([heart[0]]));
        E.forEach((e, i) => { const last = (i + n - 1) % n; out.fills.push({ pts: [A[last], e.S[0], e.X, e.S[1], A[i], V[i]], col: 3 }); out.lines.push([A[last], e.S[0]], [e.S[1], A[i]], [e.on, tip[i].p, E[(i + 1) % n].back]); });
        return out;
      }
      // stars that share a side cannot have two angles there: both take the mean
      const mixAngles = (P, N) => (N.touch && P.angA !== P.angB ? Object.assign({}, P, { angA: (P.angA + P.angB) / 2, angB: (P.angA + P.angB) / 2 }) : P);
      const MIX_LABELS = [
        ['12-9', '12 and 9 (net up to 8.1° off)'], ['10-8', '10 and 8 (net up to 9° off)'], ['12-8', '12 and 8 (net up to 13.1° off)'], ['12-15', '12 and 15 (net up to 13.7° off)'],
        ['12-10', '12 and 10 (net up to 12.7° off)'], ['14-8', '14 and 8 (net up to 15.9° off)'], ['14-10', '14 and 10 (net up to 14.3° off)'], ['18-12', '18 and 12 (net up to 12.2° off)'],
        ['24-12', '24 and 12 (net up to 11.1° off)'], ['12-6', '12 and 6 (exact)']];

      const mixDef = defGen({
        id: 'mixed-stars', group: PAT, lib: MIX_LIB, name: 'Mixed Stars', subtitle: 'Two kinds of star in one repeating pattern, such as 12 and 9 or 10 and 8 points',
        blurb: 'Polygons in contact: the two star polygons are exactly regular, the small polygons between them fill the rest as evenly as they can. From the middle of every side two lines go into the polygon until they meet.',
        params: [
          gS('pair', 'Points of the two stars', '12-9', MIX_LABELS, { tip: 'The two kinds of star. The stars are always exact; in brackets: how far the corners of the small polygons between them are from regular ones.' }),
          gR('angA', 'Contact angle of the first star (°)', 64, 54, 80, 0.5, { tip: 'The angle between a line and the side of the polygon round the star with the number named first. Larger gives sharper points.' }),
          gR('angB', 'Contact angle of the second star (°)', 64, 54, 80, 0.5, { tip: 'The same for the star named second. The lines go straight on into the polygons next to it.' }),
          gR('angC', 'Contact angle between small polygons (°)', 64, 54, 80, 0.5, { tip: 'The angle at the sides that touch no star.' }),
          gS('inner', 'Inside of the stars', 'rose', [['star', 'Plain star'], ['cross', 'Lines go on further'], ['rose', 'Rosette with petals']], { tip: 'Leaves the large stars open, lets their lines run on into the middle, or turns them into rosettes.' }),
          gR('cell', 'Width of the repeat (mm)', 46, 20, 120, 1, { tip: 'The distance between two stars of the first kind, from left to right. Smaller shows more of the pattern.' }),
          gS('colour', 'Colour', 'all', [['none', 'Lines only'], ['stars', 'Stars'], ['all', 'Stars and ground']], { tip: 'Gives each kind of star its own colour, and the ground between them a light one if you wish.' }),
          gR('go', 'Lines go on to meeting number', 3, 2, 6, 1, { adv: true, on: P => P.inner === 'cross', hide: true, tip: 'In the large stars a line passes the meetings before this one and stops here. It never goes past the middle.' }),
          gR('sh', 'Shoulder of the petals (%)', 55, 25, 90, 1, { adv: true, on: P => P.inner === 'rose', hide: true, tip: 'Where the petal bends, on the way from its tip (0) to the point where two petals would meet (100). Further makes wide petals.' }),
          gR('depth', 'Depth of the small star (%)', 40, 5, 85, 1, { adv: true, on: P => P.inner === 'rose', hide: true, tip: 'How deep the star in the middle of the rosette is cut in between its points.' }),
          gR('split', 'Start the lines apart (%)', 0, 0, 25, 1, { adv: true, tip: 'Starts the two lines at each side a little apart, which makes a small extra shape at every crossing.' }),
          gB('tiles', 'Keep the polygons faintly', false, { adv: true, tip: 'Leaves the polygons under the pattern visible as faint lines.' }),
          gS('mid', 'In the middle', 'A', [['A', 'First star'], ['B', 'Second star'], ['C', 'Half-way between them']], { adv: true, tip: 'Which part of the pattern stands in the middle of the frame.' }),
          gS('shape', 'Shape of the frame', 'circle', [['circle', 'Circle'], ['square', 'Square']], { adv: true, tip: 'The window through which the pattern is seen.' }),
          gFrame()
        ],
        steps: stagesStd(
          ['Net of polygons', 'Draw the net: a regular polygon for each star, with small polygons between them.'],
          ['Middles', 'Mark the middle of every side.'],
          ['Three polygons', 'In one star of each kind and one small polygon draw two lines from every middle, at the contact angle, until they meet.'],
          ['Every polygon', 'Do the same in every polygon. The lines go straight on across each side.'],
          ['Ink', 'Finish the large stars, ink the lines and rub out the net.']),
        summary: P => P.pair.replace('-', ' + '),
        repeat: P => { const N = mixNet(P.pair); return { T1: [N.T1[0] * P.cell, N.T1[1] * P.cell], T2: [N.T2[0] * P.cell, N.T2[1] * P.cell], field: need => ({ R: need, set: { shape: 'circle' } }) }; },
        draw(h, P0, st) {
          const N = mixNet(P0.pair), P = mixAngles(P0, N), k = P.cell, R = h.R, far = R * (P.shape === 'square' ? Math.SQRT2 : 1), c = h.c;
          const a = N.tiles.find(t => t.kind === 0).mid, near = N.tiles.filter(t => t.kind === 1)[0].mid, home = P.mid === 'A' ? a : P.mid === 'B' ? near : [(a[0] + near[0]) / 2, (a[1] + near[1]) / 2];
          const T1 = [N.T1[0] * k, N.T1[1] * k], T2 = [N.T2[0] * k, N.T2[1] * k], all = [];
          N.tiles.forEach(t => { const rad = Math.max(...t.pts.map(p => Math.hypot(p[0] - t.mid[0], p[1] - t.mid[1]))) * k; shifts(T1, T2, far + 2.5 * k).forEach(s => { const x = s[0] - home[0] * k, y = s[1] - home[1] * k; if (Math.hypot(t.mid[0] * k + x, t.mid[1] * k + y) < far + rad) all.push({ t, x, y, d: Math.hypot(t.mid[0] * k + x, t.mid[1] * k + y) }); }); });
          c.save(); if (P.shape === 'square') h.clipRect(R, R); else h.clipCircle(R);
          const net = () => all.forEach(o => h.poly(o.t.pts.map(p => [p[0] * k + o.x, p[1] * k + o.y]), true));
          let missed = 0;
          if (st < 4) {
            if (st === 0 && P.colour !== 'none') all.forEach(o => { if (o.t.kind < 2) h.fillPoly(o.t.pts.map(p => [p[0] * k + o.x, p[1] * k + o.y]), h.fill(o.t.kind ? 1 : 0), 0.35); });
            h.guide(st ? 0.6 : 0.95, []); net();
            if (st === 1 || st === 2) h.dots(all.flatMap(o => o.t.pts.map((p, i) => { const q = o.t.pts[(i + 1) % o.t.pts.length]; return [(p[0] + q[0]) / 2 * k + o.x, (p[1] + q[1]) / 2 * k + o.y]; })), 0.4, RED);
            if (st >= 2) {
              const plain = Object.assign({}, P, { inner: 'star' }), some = st === 3 ? all : [0, 1, 2].map(kind => all.filter(o => o.t.kind === kind).sort((p, q) => p.d - q.d)[0]).filter(Boolean);
              h.colour(BLUE, 1.2); some.forEach(o => h.polys(mixTile(o.t, k, o.x, o.y, plain).lines, false));
            }
          } else {
            const made = all.map(o => mixTile(o.t, k, o.x, o.y, P));
            made.forEach(m => { missed += m.missed; });
            if (P.colour === 'all') { c.save(); c.globalAlpha = 1; h.fillPoly([[-far, -far], [far, -far], [far, far], [-far, far]], h.fill(1), 0.22); c.restore(); }
            if (P.colour !== 'none') made.forEach(m => m.fills.forEach(f => h.fillPoly(f.pts, f.col === 3 ? h.fill(0) : f.col === 2 ? h.fill(1) : h.fill(f.col ? 1 : 2), f.col === 2 ? 0.55 : f.col === 3 ? 0.7 : 0.85)));
            if (P.tiles) { h.guide(0.35, [2, 2]); net(); }
            h.ink(1.3); made.forEach(m => h.polys(m.lines, false));
          }
          c.restore();
          if (st < 4) h.guide(0.5, [6, 4]); else h.ink(1.6);
          if (P.frame || st < 4) { if (P.shape === 'square') h.poly([[-R, -R], [R, -R], [R, R], [-R, R]], true); else h.circle(0, 0, R); }
          const [nA, nB] = N.n, say = [N.off < 0.005 ? T('Exact: every polygon is regular. The points of the stars are {1}° and {2}° apart.', num(360 / nA, 2), num(360 / nB, 2)) : T('The stars are exact ({1}° and {2}° from point to point). The small polygons are not quite regular: corners up to {3}° off, longest side {4} times the shortest.', num(360 / nA, 2), num(360 / nB, 2), num(N.off, 1), num(N.ratio, 2))];
          if (P !== P0) say.push(T('These two stars share sides, so both take the mean angle, {1}°.', num(P.angA, 2)));
          if (missed) say.push(T('{1} pairs of lines do not meet inside their polygon and end at its corner: choose a larger angle.', missed));
          return say.join(' ');
        }
      });
      Object.assign(mixDef, { mixNet, mixTile, mixAngles, nets: Object.keys(MIX_NETS) });
    }
