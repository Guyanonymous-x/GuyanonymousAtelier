    /**
     * ============================================================================
     * V11 COMPASS-AND-RULER CHECK (idea 48): the button "Exact?"
     * Can the drawing on screen be made with compass and straightedge without any error in the method, and if not, how close does a simple
     * way come? It never measures the drawing: it goes by its settings, and by these known facts.
     *   - A circle can be divided exactly into n parts only when n is a power of 2 times different Fermat primes (3, 5, 17, 257, 65537): Gauss, Wantzel.
     *   - An angle that is the part a/b of a full turn (lowest terms) can be made exactly only when that holds for b. In whole degrees: only multiples of 3.
     *   - Lengths made with + − × ÷ and square roots can be constructed. Cube roots, twelfth roots and π cannot.
     *   - A curve that is no circle can only be found point by point.
     *
     * cwrCheck()            { verdict: 'exact' | 'approx' | 'curve' | 'unknown', facts: [...] } for the drawing on screen
     * cwrDivide(n), cwrAngle(deg), cwrWays(n, most)   the arithmetic behind it
     * A generator in another file can say it for itself: exact: P => [cwrN(...), cwrOk(...)] in its definition. See CWR_GEN for examples.
     * Names that start with cwr are for this file.
     * ============================================================================
     */

    /* ======================== The arithmetic ======================== */
    const CWR_FERMAT = [3, 5, 17, 257, 65537];
    // the prime factors of n, small ones first
    function cwrFactors(n) { const out = []; let m = n; for (let p = 2; p * p <= m; p++) while (m % p === 0) { out.push(p); m /= p; } if (m > 1) out.push(m); return out; }
    // { ok, odd: the factor that spoils it, twice: whether it is one of the good ones used twice }
    function cwrDivide(n) {
      const odd = cwrFactors(n).filter(p => p > 2), strange = odd.find(p => !CWR_FERMAT.includes(p)), twice = odd.find((p, i) => odd.indexOf(p) !== i && CWR_FERMAT.includes(p));
      return { ok: n >= 1 && !strange && !twice, odd: strange || twice || 0, twice: !strange && !!twice };
    }
    // x as a fraction [a, b] in lowest terms with b at most most, or null when it is not that close to one
    function cwrFraction(x, most, tol) {
      let h0 = 0, k0 = 1, h1 = 1, k1 = 0, v = x;
      for (let i = 0; i < 40; i++) {
        const a = Math.floor(v + 1e-12), h2 = a * h1 + h0, k2 = a * k1 + k0; if (k2 > most) return null;
        h0 = h1; k0 = k1; h1 = h2; k1 = k2;
        if (Math.abs(x - h1 / k1) < tol) return [h1, k1];
        v = 1 / (v - a);
      }
      return null;
    }
    // { ok, parts } for an angle in degrees: it is a whole number of parts of a circle divided into parts. null: no fraction of a turn that is known
    function cwrAngle(deg) {
      const f = cwrFraction(Math.abs(deg) / 360, 400000, 1e-10); if (!f) return null;
      return { ok: cwrDivide(f[1]).ok, parts: f[1], times: f[0] };
    }
    // The right angle with p equal steps along and q equal steps up whose slope comes nearest to an angle; steps up to most
    function cwrSlope(deg, most) {
      let a = ((deg % 180) + 180) % 180; const wide = a > 90; if (wide) a = 180 - a;
      let best = null;
      for (let p = 1; p <= most; p++) { const q = Math.max(0, Math.min(most, Math.round(p * Math.tan(Math.min(a, 89.9999) * DEG)))); [q, q + 1].forEach(r => { if (r > most) return; const got = Math.atan2(r, p) / DEG, err = got - a; if (!best || Math.abs(err) < Math.abs(best.err) - 1e-9) best = { p, q: r, err }; }); }
      return { along: best.p, up: best.q, wide, deg: wide ? 180 - (a + best.err) : a + best.err, err: wide ? -best.err : best.err };
    }
    // Simple ways to get one n-th of a circle, with the angle that they really give
    function cwrWays(n, most) {
      const want = 360 / n, out = [];
      const add = (id, name, how, deg, more) => out.push(Object.assign({ id, name, how, deg, err: deg - want, round: n * (deg - want) }, more));
      if (n === 7) add('half', 'Half the side of the triangle', 'Draw the equilateral triangle in the circle. Half of its side is very nearly the side of the seven-sided figure.', 2 * Math.asin(Math.sqrt(3) / 4) / DEG);
      const s = cwrSlope(want, most);
      add('steps', 'Equal steps on two lines', 'Step off equal lengths from the centre: {1} along a line, then {2} at a right angle to it. The line from the centre through that point cuts the circle.', s.deg, { along: s.along, up: s.up });
      const t2 = cwrSlope(want / 2, most); add('twice', 'Equal steps on both sides of a line', 'Step off equal lengths from the centre: {1} along a line, then {2} at a right angle to it, to the left and to the right. The lines from the centre to those two points enclose one part.', 2 * t2.deg, { along: t2.along, up: t2.up });
      if (n >= 5 && n <= 60) {                                         // the diameter from (0, 1) to (0, −1); the tip of the equilateral triangle on it at (√3, 0); through the 2nd point of n
        const y = 1 - 4 / n, X = Math.sqrt(3), dx = -X, dy = y, A = dx * dx + dy * dy, B = 2 * X * dx, C = X * X - 1, t = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A), px = X + dx * t, py = dy * t;
        add('ruler', 'The diameter in {1} parts', 'Divide a diameter into {1} equal parts. Draw the equilateral triangle on the diameter. The line from its tip through the second mark reaches the far side of the circle: that is one part.', Math.acos(Math.max(-1, Math.min(1, py))) / DEG, { px, py, y });
      }
      return out.sort((a, b) => Math.abs(a.err) - Math.abs(b.err));
    }

    /* ======================== What the drawings are made of ======================== */
    // Each fact: { kind: 'exact' | 'approx' | 'curve' | 'free' | 'unknown', text, args, n?, deg? }
    const cwrFact = kind => (text, ...args) => ({ kind, text, args });
    const cwrOk = cwrFact('exact'), cwrCurve = cwrFact('curve'), cwrFree = cwrFact('free'), cwrDunno = cwrFact('unknown'), cwrNo = cwrFact('approx');
    function cwrN(n, text) {
      const d = cwrDivide(n), what = text || 'The circle is divided into {1} equal parts.', f = cwrFactors(n).join(' × ') || '1';
      if (d.ok) return { kind: 'exact', n, text: what, args: [n], why: n < 3 ? '' : f === String(n) ? 'Exact: {1} is one of the primes 3, 5, 17, 257, 65537.' : 'Exact: {1} = {2}, a power of 2 times different primes from the list 3, 5, 17, 257, 65537.', whyArgs: [n, f] };
      return { kind: 'approx', n, text: what, args: [n], why: d.twice ? 'Impossible exactly: {1} = {2}. The factor {3} may occur only once.' : d.odd === n ? 'Impossible exactly: {1} is a prime number, and not one of 3, 5, 17, 257, 65537.' : 'Impossible exactly: {1} = {2}, and {3} is not one of the primes 3, 5, 17, 257, 65537.', whyArgs: [n, f, d.odd], deg: 360 / n };
    }
    function cwrA(deg, text) {
      const a = cwrAngle(deg), shown = String(+(+deg).toFixed(3));
      if (!a) return { kind: 'approx', text, args: [shown], why: 'This angle is no simple part of a turn that is known here, so it is treated as one that must be measured.', whyArgs: [], deg };
      if (a.ok) return { kind: 'exact', text, args: [shown], why: a.parts < 3 ? '' : 'Exact: it is {1} of {2} equal parts of a full turn, and a circle can be divided into {2} parts.', whyArgs: [a.times, a.parts] };
      return { kind: 'approx', text, args: [shown], why: 'Impossible exactly: it is {1} of {2} equal parts of a full turn, and a circle cannot be divided into {2} parts.', whyArgs: [a.times, a.parts], deg };
    }
    const CWR_LINE = 'The line is a curve that is neither a circle nor straight. Its points can be found one by one, and joined by hand.';
    const cwrGrid = () => cwrOk('A grid of squares: right angles and equal steps.');

    // The plates that are no star patterns: (variation, fold) => facts
    const CWR_PLATE = {
      'vesica-seed': () => [cwrOk('Circles of one size, each centred where others cross.')], 'egg-of-life': () => [cwrOk('Circles of one size, each centred where others cross.')], 'flower-of-life': () => [cwrOk('Circles of one size, each centred where others cross.')],
      'metatrons-cube': () => [cwrOk('Circles of one size on a grid of equilateral triangles, and straight lines between their centres.')],
      'platonic-tetrahedron': () => [cwrN(6)], 'platonic-cube-octa': () => [cwrN(6), cwrOk('The lengths need only the square root of 3.')],
      'platonic-dodecahedron': () => [cwrN(10), cwrOk('The golden section φ needs only the square root of 5.')],
      'platonic-icosahedron': () => [cwrN(6), cwrFree('The inner triangles are set at 0.52 of the circle. In a true view of the icosahedron it is 0.618 (1 ÷ φ), which can be constructed as well.')],
      'sri-yantra': v => [cwrDunno('The heights of the triangles are measured numbers here, so three lines that should meet in one point can miss it by a little. Whether a Sri Yantra in which all of them meet exactly can be constructed is not known to this check.')].concat(v === 1 ? [] : [cwrN(16, 'The lotus petals divide the circle into {1} parts.')]),
      'golden-spiral': v => (v === 1 ? [cwrNo('Each point is turned by the golden angle, 360° ÷ φ². No whole number of such turns closes the circle, and the angle cannot be constructed.'), cwrOk('The golden rectangle and its quarter circles need only the square root of 5.')] : [cwrOk('The golden rectangle and its quarter circles need only the square root of 5.')].concat(v === 2 ? [cwrN(5)] : [])),
      'silver-ratio-sacred-cut': () => [cwrOk('Squares, their diagonals and circles: only the square root of 2.')],
      'torus-vortex': v => [cwrN(v === 1 ? 36 : v === 2 ? 12 : state.customFold ? state.customFold * 2 : 24, 'The centres of the circles divide a circle into {1} equal parts.')],
      'tree-of-life': () => [cwrOk('Circles of one size on one line, and the points where they cross.')],
      'squaring-the-circle': v => [Object.assign(cwrNo(v === 1 ? 'The side of the square is the radius times √π. No construction can give it: Lindemann proved in 1882 that π cannot be reached with whole numbers and roots.' : 'The side of the square is the radius times π ÷ 2. No construction can give it: Lindemann proved in 1882 that π cannot be reached with whole numbers and roots.'), { pi: v === 1 ? 'area' : 'round' })],
      'sacred-enneagram': () => [cwrN(9)], 'star-polygons': (v, n) => [cwrN(n)],
      'polygon-constructions': v => [cwrN([5, 7, 17][v])].concat(v === 1 ? [cwrFree('The plate shows this approximate way on purpose: half the side of the equilateral triangle.')] : []),
      'gothic-arches': v => [cwrOk('Arcs whose centres lie on the base line or on equal divisions of it.')].concat(v === 2 ? [cwrN(6)] : []),
      'classical-labyrinth': () => [cwrGrid(), cwrOk('The paths are arcs round the corners and dots of the seed.')],
      'knots-trinities': v => (v === 1 ? [cwrN(3), cwrCurve('The arms are Archimedean spirals: curves that are neither circles nor straight. Arcs of different sizes can come close.')] : [cwrN(3), cwrOk('Three equal circles or arcs.')]),
      'root-rectangles': () => [cwrOk('Each length is a diagonal of the one before: only square roots.')],
      monochord: v => (v === 1 ? [cwrCurve('The waves are sine curves. Their nodes are equal parts of the string, and those can be found exactly.')] : v === 2 ? [cwrNo('Every fret shortens the string by the twelfth root of 2. That contains a cube root, which cannot be constructed. An old rule of thumb takes off 1 ÷ 18 each time: after 12 frets the string is then 0.504 of its length instead of 0.5.')] : [cwrOk('The string is divided into equal parts.')]),
      'archimedean-solids': () => [cwrOk('The lengths of the solid need only square roots.'), cwrFree('The direction from which it is seen is a free choice.')],
      'kepler-solids': v => [cwrOk('The sizes of the spheres need only square roots.')].concat(v === 2 ? [cwrFree('The dashed circles are measured distances of the planets.')] : [cwrFree('The direction from which it is seen is a free choice.')]),
      'compass-rose': v => [cwrN([8, 16, 32][v])], 'taiji-bagua': v => [cwrOk('Half circles on equal divisions of a line.')].concat(v ? [cwrN(8)] : []),
      'vitruvian-modulor': v => (v === 2 ? [cwrOk('The golden section φ needs only the square root of 5.'), cwrFree('The printed values of the two series are rounded.')] : [cwrOk('All measures are simple parts of the height.')].concat(v ? [] : [cwrFree('The size of the circle, 0.607 of the height, was measured from the drawing.')])),
      khatam: () => [cwrN(8)], 'sixteen-divisions': () => [cwrN(16)]
    };
    const cwrTheta = (deg, own) => {                                    // the angle on a plate is written with one decimal: 64.3 stands for 90 × 5 ÷ 7
      if (Math.abs(deg * 2 - Math.round(deg * 2)) < 1e-9) return deg;
      const close = own.map(n => Math.round(deg * n / 90) * 90 / n).find(v => Math.abs(v - deg) < 0.051);
      return close == null ? deg : close;
    };
    function cwrPlate() {
      const pat = currentPattern(), v = state.variationIndex, fold = activeFoldFor(pat), g = currentGeom || {};
      if (pat.id in CWR_PLATE) return CWR_PLATE[pat.id](v, fold);
      if (!pat.islamic) return [cwrDunno('This plate has no entry in the check yet.')];
      const facts = [], id = pat.id;
      if (/^islamic-rosette/.test(id)) facts.push(cwrN(fold));
      else if (id === 'islamic-sevenfold') facts.push(cwrN(7, 'The tiles are made from {1} equal parts of a circle.'));
      else if (id === 'islamic-twelvefold') facts.push(cwrN(12, 'The tiles are made from {1} equal parts of a circle.'));
      else if (id === 'islamic-ammann-beenker') facts.push(cwrN(8, 'The tiles are made from {1} equal parts of a circle.'));
      else if (/penrose|girih/.test(id)) facts.push(cwrN(10, 'The tiles are made from {1} equal parts of a circle.'));
      else if (/spectre|hat/.test(id)) facts.push(cwrN(12, 'The edges of the tiles point in {1} directions, equal parts of a circle.'), cwrOk('The lengths need only the square root of 3.'));
      else if (/^islamic-periodic/.test(id)) facts.push(cwrOk('The tiling is made of regular polygons with 3, 4, 6, 8 or 12 sides, or joins their centres. All of these are exact.'));
      else facts.push(cwrDunno('This plate has no entry in the check yet.'));
      if (g.theta != null) facts.push(cwrA(cwrTheta(g.theta, [fold, 7]), 'The star lines leave the edges at an angle of {1}°.'));
      if (g.delta > 0) facts.push(cwrOk('The lines start at a simple part of the edge, {1} of its length from the middle.', String(g.delta)));
      return facts;
    }
    const cwrKnown = (keys, fn) => keys.forEach(k => { CWR_GEN[k] = fn; });
    // the angles that single shapes of a tiling have of their own
    const cwrOwn = (P, kinds) => [...new Set(kinds.map(k => P['a' + k]).filter(v => v >= 10 && v !== P.angle))].map(v => cwrA(v, 'In one of the shapes the lines leave the edges at {1}°.'));
    const CWR_GEN = {
      'build-tiling': P => {
        const codes = [...new Set(String(P.tiles || '').split(',').map(s => s.split('.')[0]).filter(Boolean))], out = codes.map(k => (k[0] === 'r' ? cwrA(+k.slice(1) * 180 / TIL_U, 'One of the pieces is a rhomb with an angle of {1}°.') : cwrN(+k, 'One of the pieces has {1} equal sides.')));
        return out.concat(cwrA(P.angle, 'The star lines leave the edges at an angle of {1}°.'), cwrOwn(P, codes.map(k => (k[0] === 'r' ? 'r' : k))));
      },
      hankin: P => [cwrOk('The tiling is made of regular polygons with 3, 4, 6, 8 or 12 sides, or joins their centres. All of these are exact.'), cwrA(P.angle, 'The star lines leave the edges at an angle of {1}°.')].concat(P.angle2 >= 10 ? [cwrA(P.angle2, 'The second set of lines leaves the edges at {1}°.')] : [], P.dual ? [] : cwrOwn(P, ['3', '4', '6', '8', '12'].filter(k => ISLAMIC.TILINGS[P.tiling] && ((k === '3' && ISLAMIC.TILINGS[P.tiling].fillTri) || ISLAMIC.TILINGS[P.tiling].protos().some(p => String(p.length) === k))))),
      'times-table': P => [cwrN(P.N, 'There are {1} equally spaced points.')].concat(P.shape === 'circle' ? [] : [cwrN(+P.shape, 'The outline has {1} equal sides.')]),
      'string-art': P => (P.shape === 'angle' ? [cwrOk('Both arms are divided into equal steps.'), cwrA(P.angleDeg, 'The arms stand at an angle of {1}°.')] : P.shape === 'circle' ? [cwrN(P.circlePins, 'There are {1} equally spaced points.')] : [cwrN(P.sides), cwrOk('The sides are divided into equal steps.')]),
      quilt: () => [cwrGrid()], mazes: P => (P.kind === 'circle' ? [cwrDunno('How many cells each ring of this maze has depends on its size, and is not looked at here.')] : [cwrOk('Squares, equilateral triangles or regular hexagons, or arcs round points of a square grid.')]),
      apollonian: () => [cwrOk('Circles that touch three others: that takes only square roots, however many circles follow.')],
      aperiodic: P => (P.kind === 'multi' ? [cwrN(P.n, 'The lines of the underlying grids point in {1} equally spaced directions.')] : P.kind === 'penrose' ? [cwrN(5, 'The lines of the underlying grids point in {1} equally spaced directions.')] : P.kind === 'ab' ? [cwrN(8, 'The tiles are made from {1} equal parts of a circle.')] : [cwrN(12, 'The edges of the tiles point in {1} directions, equal parts of a circle.'), cwrOk('The lengths need only the square root of 3.')]),
      wallpaper: P => [cwrOk('The cells are squares, rectangles, slanted boxes, equilateral triangles or hexagons.')].concat(P.motif === 'F' || P.motif === 'flag' ? [cwrOk('The motif has only straight lines.')] : [cwrDunno('The motif has soft curves whose exact form is not looked at here.')], P.spin ? [cwrA(P.spin, 'The motif is turned by {1}°.')] : []),
      lsystems: P => {
        const own = { snowflake: 60, quadkoch: 90, arrowhead: 60, sierpinski: 120, hilbert: 90, peano: 90, gosper: 60, dragon: 90, levy: 45, plant: 25, bush: 22.5 }[P.preset], out = [cwrA((own == null ? P.angle : own) + P.bend, 'Every turn is {1}°.')];
        if (P.wind) out.push(cwrA(P.wind, 'Every step turns by another {1}°.')); if (P.round) out.push(cwrCurve('The rounded corners are not arcs of circles.')); if (P.wild) out.push(cwrFree('The turns differ by chance.'));
        return out;
      },
      kolam: () => [cwrGrid(), cwrCurve('The loops are drawn with soft curves that are not arcs. Quarter circles round the same dots come close.')],
      escher: () => [cwrOk('The grid under the tiles is exact.'), cwrDunno('The edge of the tile is a free line, made from numbers. There is nothing to construct: any line will do, as long as every copy is the same.')],
      borders: P => (['key', 'key2', 'battlement', 'zigzag', 'chevron'].includes(P.unit) ? [cwrOk('The unit is drawn on a grid with straight lines.')] : [cwrCurve(CWR_LINE)]).concat(P.layout === 'ring' ? [cwrN(P.repeats, 'The ring is divided into {1} equal parts, or into more where the band is long.')] : []),
      opart: P => (P.kind === 'circles' ? [cwrOk('Circles whose radii grow by equal steps.')] : P.kind === 'lines' ? [cwrOk('Parallel lines at equal distances.'), cwrA(P.angle, 'The two sets of lines cross at {1}°.')] : P.kind === 'rays' ? [cwrN(P.rays, 'There are {1} equally spaced rays.')] : P.kind === 'bulge' && !P.bulge ? [cwrGrid()] : [cwrCurve(CWR_LINE)]),
      'kaleido-studio': P => (P.mode === 'wallpaper' ? [cwrOk('The mirrors make equilateral triangles or squares.')] : [cwrN(P.n, 'The pattern is repeated {1} times round the centre.')]).concat(P.swirl ? [cwrCurve(CWR_LINE)] : [cwrDunno('The strokes of the motif are free lines. There is nothing to construct: any line will do, as long as every copy is the same.')]),
      'phyllo-lab': P => [cwrA(P.angle, 'Each point is turned by {1}° from the one before.'), P.pack === 50 && P.surface === 'disc' ? cwrOk('The distances from the centre are square roots.') : cwrFree('How the seeds crowd together, or lie on a cone or a ball, is a free choice.')],
      'harmonic-series': () => [cwrOk('The string is divided into equal parts.'), cwrCurve('The waves are sine curves. Their nodes are equal parts of the string, and those can be found exactly.')],
      'planet-dance': P => (P.mode === 'dance' ? [cwrOk('The orbits are circles.'), cwrNo('The places of the planets follow from their measured times round the sun, so the angles have to be measured too.')] : [cwrCurve(CWR_LINE)]),
      'truchet-tiles': () => [cwrGrid(), cwrOk('The arcs are parts of circles round the corners of the squares.')],
      'penrose-girih': () => { const A = classicAdv('penrose-girih'); return [cwrN(5, 'The tiles are made from {1} equal parts of a circle.')].concat(state.generators.penrose.girih && A.theta > 0 ? [cwrA(A.theta, 'The star lines leave the edges at an angle of {1}°.')] : []); },
      'celtic-knots': () => [cwrGrid(), cwrCurve('The bends of the bands are soft curves, not arcs of circles. Quarter circles come close.')],
      solids: P => {
        const flat = P.open >= 100 && P.lie, snub = String(P.solid).startsWith('snub'), out = [];
        if (flat) out.push(cwrOk('The net is made of regular polygons with 3, 4, 5, 6, 8 or 10 sides, or of such polygons with their corners cut. All of these are exact.'));
        else if (snub) out.push(cwrNo('The height of a snub solid needs a cube root, which cannot be constructed. Its flat net is exact.'));
        else out.push(cwrOk('The lengths of the solid need only square roots.'));
        if (!flat) out.push(cwrFree('The direction from which it is seen is a free choice.'));
        if (P.open > 0 && !flat) out.push(cwrFree('How far it is opened is a free choice.'));
        if (P.pat === 'lines' || P.pat === 'rosette') out.push(cwrA(P.angle, 'The star lines leave the edges at an angle of {1}°.'));
        return out;
      }
    };
    const CWR_FREELINES = 'The strokes of the motif are free lines. There is nothing to construct: any line will do, as long as every copy is the same.';
    cwrKnown(['draw-motif'], P => (P.layout === 'ring' ? [cwrN(P.reps, 'The pattern is repeated {1} times round the centre.')] : [cwrOk('The cells are squares, rectangles, slanted boxes, equilateral triangles or hexagons.')]).concat(cwrDunno(CWR_FREELINES)));
    cwrKnown(['draw-sym'], P => [cwrN(P.n, 'The pattern is repeated {1} times round the centre.'), cwrDunno(CWR_FREELINES)]);
    cwrKnown(['girih-table', 'girih-two'], () => [cwrN(10, 'The tiles are made from {1} equal parts of a circle.'), cwrA(54, 'The star lines leave the edges at an angle of {1}°.')]);
    cwrKnown(['zellij'], P => { const n = parseInt(P.star, 10); return [cwrN(n === 8 || n === 16 ? 16 : n === 10 ? 20 : 24, 'The sides of the tiles are equally long and point in {1} equally spaced directions.')]; });
    cwrKnown(['lattice-screen'], P => (P.net === 'ogee' ? [cwrCurve('The bars follow sine curves. Arcs of circles come close.')] : P.net === 'flower' ? [cwrOk('Circles of one size, each through the centres of its neighbours.')] : P.net === 'khatam' ? [cwrN(8, 'The stars have {1} equally spaced points.')] :
      [cwrOk('The tiling is made of regular polygons with 3, 4, 6, 8 or 12 sides, or joins their centres. All of these are exact.')].concat(P.net === 'stars' ? [cwrA(P.angle, 'The star lines leave the edges at an angle of {1}°.')] : [])).concat(P.turn ? [cwrA(P.turn, 'The pattern is turned by {1}° in its frame.')] : []));
    cwrKnown(['curved-strapwork', 'regional-styles'], P => (P.tiling === 'ros' ? [cwrN(P.points, 'The pattern is repeated {1} times round the centre.')] : [cwrOk('The tiling is made of regular polygons with 3, 4, 6, 8, 10, 12 or 16 sides and the gaps between them, or joins their centres. All of these are exact.')])
      .concat(cwrA(P.angle, 'The star lines leave the edges at an angle of {1}°.'), P.turn ? [cwrA(P.turn, 'The pattern is turned by {1}° in its frame.')] : [], P.motif === 'rosette' ? [cwrFree('How wide the petals are, and how large the star in the rosette is, is a free choice.')] : [],
        P.bend ? [cwrFree('How far the lines bend is a free choice.')] : [], P.ends === 'loop' ? [cwrCurve('The loops are soft curves, not arcs of circles.')] : []));
    // The generators that were made side by side with this check
    const cwrParts = (list, text) => [...new Set(list.map(Number))].filter(n => n > 2).map(n => cwrN(n, text));
    const cwrFigure = 'The pattern inside is a drawing of its own. Open it by itself to check it.';
    cwrKnown(['square-kufic'], () => [cwrGrid()]);
    cwrKnown(['yantra-designer'], P => cwrParts([P.petals1, P.petals2, P.heart === 'penta' ? 5 : 0]).concat(cwrOk('Triangles, squares and circles round one centre.'), cwrFree('The sizes of the triangles and the form of the petals are a free choice.')));
    cwrKnown(['rose-window'], P => cwrParts([1, 2, 3, 4].slice(0, P.rings).map(i => P['n' + i]).concat(P.centre === 'foil' || P.centre === 'petal' ? P.cn : 0)).concat(cwrOk('The lights are made of circles, arcs and straight lines.'), cwrFree('The widths of the rings and bars are a free choice.')));
    cwrKnown(['knot-shapes'], P => (P.shape === 'circle' || P.shape === 'ring' ? [] : [cwrGrid()]).concat(cwrCurve('The bends of the bands are soft curves, not arcs of circles. Quarter circles come close.')));
    cwrKnown(['labyrinth-designer'], P => (P.kind === 'classical' ? [cwrGrid(), cwrOk('The paths are arcs round the corners and dots of the seed.')] : [cwrOk('Rings round one centre, divided by two lines at right angles.')].concat(P.petals > 2 ? [cwrN(P.petals, 'The middle has {1} equal petals.')] : [])).concat(P.outline === 'octagon' ? [cwrN(8)] : []));
    cwrKnown(['arabesque'], P => (P.layout === 'round' ? cwrParts([P.fold]) : []).concat(cwrCurve('The stems are spirals and the leaves are soft curves, drawn by eye on touching circles.')));
    cwrKnown(['arches'], P => [cwrOk('The arch is made of straight lines and arcs of circles. The steps show their centres.'), cwrFree('The widths of the stones and mouldings are a free choice.')].concat(P.fill === 'design' ? [cwrDunno(cwrFigure)] : []));
    cwrKnown(['panel'], P => [cwrOk('Right angles and equal steps: each side of a border holds a whole number of units.')].concat(P.field !== 'none' || P.medal !== 'none' ? [cwrDunno(cwrFigure)] : []));
    cwrKnown(['rosette'], P => [cwrN(P.n, 'The rosette has {1} equally spaced points.'), cwrFree('How wide the petals are, and how large the star in the rosette is, is a free choice.')]);
    cwrKnown(['mixed-stars'], P => cwrParts(String(P.pair).split('-'), 'One of the stars has {1} equally spaced points.').concat(P.pair === '12-6' ? [] : [cwrNo('The small polygons between the stars are not quite regular. The note under the drawing gives the largest error.')], cwrA(P.angA, 'The star lines leave the edges at an angle of {1}°.')));
    cwrKnown(['flower-builder'], () => [cwrOk('Circles of one size, each through the centres of its neighbours.'), cwrN(6)]);
    cwrKnown(['mandala-builder'], P => cwrParts(String(P.rings).split(';').map(part => (/^[a-z]+(\d+)/.exec(part) || [0, 0])[1]), 'One ring is divided into {1} equal parts.').concat(P.twist ? [cwrA(P.twist, 'Each ring is turned by {1}° more than the one before.')] : [], cwrFree('The widths of the rings and the forms in them are a free choice.')));
    cwrKnown(['own-tile'], () => [cwrDunno(CWR_FREELINES)]);
    cwrKnown(['muqarnas'], P => [cwrN({ 4: 8, 5: 10, 6: 12 }[P.plan === 'number' ? +P.system : P.plan === 'ten' ? 5 : P.plan === 'twelve' || P.plan === 'petals' ? 6 : 4], 'The sides of the pieces are equally long and point in directions taken from {1} equal parts of a circle.'), cwrFree('The heights of the tiers and the bend of the pieces are a free choice.')]);
    cwrKnown(['star-drift'], () => [cwrOk('The tiling is made of regular polygons with 3, 4, 6, 8 or 12 sides, or joins their centres. All of these are exact.'), cwrNo('The contact angle changes from place to place. Most of these angles have to be measured.')]);
    cwrKnown(['vault-dome'], P => [cwrN(P.n, 'The dome has {1} equal sections.'), cwrNo('A round dome cannot be laid flat without an error. The note under the drawing says how large it is.')]);
    cwrKnown(['harmonograph', 'guilloche', 'superformula', 'farris-wheels', 'spirals', 'torus-knots', 'ripple-tank', 'pintograph', 'chladni-lab', 'lissajous-table', 'lissajous-3d'], () => [cwrCurve(CWR_LINE)]);
    cwrKnown(['attractors'], () => [cwrCurve('Thousands of points are worked out one from another. No construction gives the whole figure.')]);
    cwrKnown(['rose-trochoid', 'maurer-star'], () => {
      const r = state.generators.rose;
      if (r.kind === 'maurer' || state.generators.activeId === 'maurer-star') return [cwrA(r.dDeg, 'Each point is turned by {1}° from the one before.'), Number.isInteger(r.k) ? cwrOk('The distances of the points follow from the same angles.') : cwrFree('The distances of the points follow from parts of the same angles.')];
      return r.kind === 'rose' && r.k === 1 ? [cwrOk('With the number 1 this curve is a circle.')] : [cwrCurve(CWR_LINE)];
    });
    function cwrFacts() {
      if (state.mode === 'practice') return [cwrDunno('In practice mode you draw with compass and ruler yourself. What you draw is not looked at.')];
      if (state.mode === 'guided') return cwrPlate();
      if (state.mode === 'lissajous') { const L = state.lissajous, plain = L.a === L.b && !L.damping && !L.overtone; return plain && [90, 270].includes(+L.phase) ? [cwrOk('With equal numbers and a phase of 90° this figure is a circle.')] : plain && [0, 180, 360].includes(+L.phase) ? [cwrOk('With equal numbers and no phase this figure is a straight line.')] : [cwrCurve(CWR_LINE)]; }
      if (state.mode !== 'generators') return [cwrDunno('This kind of drawing is not looked at.')];
      const id = state.generators.activeId, def = GX[id], own = def && typeof def.exact === 'function' ? def.exact : CWR_GEN[id];
      return own ? own(def ? gxParams(id) : {}) : [cwrDunno('This generator has no entry in the check yet.')];
    }
    function cwrCheck() {
      const facts = cwrFacts(), has = kind => facts.some(f => f.kind === kind);
      return { facts, verdict: has('curve') ? 'curve' : has('approx') ? 'approx' : has('unknown') ? 'unknown' : 'exact' };
    }

    /* ======================== The construction as a picture ======================== */
    // way: one of cwrWays(n). Draws in a square with the centre at 0, 0 and the radius R; c is a canvas or a recorder
    function cwrDraw(c, R, n, way) {
      const ink = '#241f1c', thin = '#8b6c42', red = '#b03a24', blue = '#1f4e8c', u = R / 45;
      const line = (x1, y1, x2, y2, col, w, dash) => { c.strokeStyle = col; c.lineWidth = w * u; c.setLineDash((dash || []).map(v => v * u)); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
      const ring = (x, y, r, col, w, dash) => { c.strokeStyle = col; c.lineWidth = w * u; c.setLineDash((dash || []).map(v => v * u)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
      const dot = (x, y, col, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, (r || 0.8) * u, 0, TAU); c.fill(); };
      const at = deg => [R * Math.sin(deg * DEG), -R * Math.cos(deg * DEG)];
      c.lineCap = 'round'; c.lineJoin = 'round';
      ring(0, 0, R, ink, 0.45); dot(0, 0, ink);
      // the way to one part, always from the top point
      if (way.id === 'half') {
        const p = [at(0), at(120), at(240)]; p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % 3][0], p[(i + 1) % 3][1], thin, 0.3));
        const a = p[1], b = p[2], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; line(a[0], a[1], m[0], m[1], red, 0.7); dot(m[0], m[1], red);
        const side = Math.sqrt(3) / 2 * R; ring(0, -R, side, blue, 0.25, [1.5, 1.2]);
      } else if (way.id === 'steps') {
        const lean = way.deg > 90, k = 1.05 * R / Math.max(way.along, way.up), side = lean ? -1 : 1;
        for (let i = 0; i <= way.along; i++) dot(0, -side * i * k, thin, 0.55);
        for (let i = 1; i <= way.up; i++) dot(i * k, -side * way.along * k, thin, 0.55);
        line(0, 0, 0, -side * way.along * k, thin, 0.3); line(0, -side * way.along * k, way.up * k, -side * way.along * k, thin, 0.3);
        const far = at(way.deg), long = Math.max(R, Math.hypot(way.along, way.up) * k); line(0, 0, far[0] / R * long, far[1] / R * long, blue, 0.35);
      } else if (way.id === 'twice') {                                    // the line in the middle is turned by half a part, so that the first point is at the top
        const k = 1.12 * R / Math.hypot(way.along, way.up), t = way.deg / 2 * DEG, P = (x, y) => [k * (x * Math.cos(t) + y * Math.sin(t)), k * (x * Math.sin(t) - y * Math.cos(t))], to = (p, q, col, w) => line(p[0], p[1], q[0], q[1], col, w);
        to(P(0, 0), P(0, way.along), thin, 0.3); to(P(-way.up, way.along), P(way.up, way.along), thin, 0.3);
        for (let i = 0; i <= way.along; i++) dot(...P(0, i), thin, 0.55);
        for (let i = 1; i <= way.up; i++) [-i, i].forEach(x => dot(...P(x, way.along), thin, 0.55));
        [-way.up, way.up].forEach(x => to(P(0, 0), P(x, way.along), blue, 0.35));
      } else {
        line(0, -R, 0, R, thin, 0.3); for (let i = 0; i <= n; i++) dot(0, -R + 2 * R * i / n, i === 2 ? red : thin, i === 2 ? 0.9 : 0.55);
        const tip = [-Math.sqrt(3) * R, 0]; line(0, -R, tip[0], tip[1], thin, 0.25, [1.5, 1.2]); line(0, R, tip[0], tip[1], thin, 0.25, [1.5, 1.2]);
        const p = at(way.deg); line(tip[0], tip[1], p[0], p[1], blue, 0.35);
      }
      // stepped round the circle with that opening: the last step misses the first point by the gap
      const pts = []; for (let i = 0; i <= n; i++) pts.push(at(i * way.deg));
      for (let i = 0; i < n; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink, 0.45);
      pts.slice(0, n).forEach(p => dot(p[0], p[1], ink)); dot(pts[n][0], pts[n][1], red, 0.9);
      c.setLineDash([]);
    }
    // how far the drawing reaches: { x0, y0, x1, y1 } in radii
    const cwrReach = (n, way) => (way.id === 'twice' ? { x0: -1.16, x1: 1.16, y0: -1.16, y1: 1.16 } : { x0: way.id === 'ruler' ? -1.78 : -1.08, x1: way.id === 'steps' ? 1.12 : 1.08, y0: way.id === 'half' ? -1.9 : -1.12, y1: way.id === 'steps' && way.deg > 90 ? 1.12 : 1.08 });
    function cwrSVG(n, way, R) {
      const b = cwrReach(n, way), k = 10, W = (b.x1 - b.x0) * R, H = (b.y1 - b.y0) * R, rec = new VectorRecorder();
      rec.scale(k, k); rec.translate(-b.x0 * R, -b.y0 * R); cwrDraw(rec, R, n, way);
      return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${W.toFixed(2)}mm" height="${H.toFixed(2)}mm" viewBox="0 0 ${(W * k).toFixed(1)} ${(H * k).toFixed(1)}">\n${opsToSVGBody(rec.ops, 'cwr')}\n</svg>`;
    }

    /* ======================== The dialog ======================== */
    const CWR = { size: 0, n: 7, deg: 20, most: 12, way: '' };           // stays while the app is open
    const CWR_WORDS = {
      exact: ['Yes, exact', 'This drawing can be made with compass and straightedge alone. The method has no error; your pencil line has.'],
      approx: ['Not exact, but close', 'Something in this drawing cannot be made exactly with compass and straightedge. Below is how close a simple way comes.'],
      curve: ['No: it has other curves', 'Compass and straightedge draw circles and straight lines. This drawing has other curves. Points on them can be found, but not the whole line.'],
      unknown: ['Not known', 'The check cannot decide this one. The reason stands below.']
    };
    const CWR_MARKS = { exact: ['✓', '#bfe3b4'], approx: ['≈', '#ffd38a'], curve: ['∿', '#ffb4a2'], free: ['•', '#e8dcc0'], unknown: ['?', '#cfd8e6'] };
    // error in degrees -> on a circle of radius R, in mm
    const cwrMM = (err, R) => Math.abs(err) * DEG * R;
    const cwrSmall = v => (v < 0.005 ? '< 0.01' : v.toFixed(2));
    // What the best simple way does for one fact that is not exact: a sentence
    function cwrClose(f, R, most) {
      const T = I18N.T;
      if (f.pi) { const true1 = f.pi === 'area' ? Math.sqrt(Math.PI) : Math.PI / 2, near = f.pi === 'area' ? Math.sqrt(22 / 7) : 11 / 7; return T('With 22 ÷ 7 in place of π the side of the square is {1} mm wrong at a radius of {2} mm.', cwrSmall(Math.abs(near - true1) * R), R); }
      if (f.n && f.deg) { const w = cwrWays(f.n, most)[0]; return T('The best simple way below gives {1}° for one part instead of {2}°: {3} mm on a circle with a radius of {4} mm. Stepped {5} times round, the end misses the start by {6} mm.', w.deg.toFixed(3), f.deg.toFixed(3), cwrSmall(cwrMM(w.err, R)), R, f.n, cwrSmall(cwrMM(w.round, R))); }
      if (f.deg) { const s = cwrSlope(f.deg, most); return T('Close: a right angle with equal steps, {1} along and {2} up, gives {3}°, which is {4}° wrong. At a distance of {5} mm that is {6} mm.', s.along, s.up, (s.wide ? 180 - s.deg : s.deg).toFixed(3), cwrSmall(Math.abs(s.err)), R, cwrSmall(cwrMM(s.err, R))) + (s.wide ? ' ' + T('Use it from the other side of the line: the angle is wider than a right angle.') : ''); }
      return '';
    }
    function openExactDialog() {
      const T = I18N.T, el = (tag, text, css, cls) => { const node = document.createElement(tag); if (text) node.textContent = text; if (typeof css === 'number') node.style.marginTop = css + 'px'; else if (css && css[0] === '#') node.style.color = css; else if (css) node.style.cssText = css; if (cls) node.className = cls; return node; };
      const check = cwrCheck(), bad = check.facts.find(f => f.kind === 'approx' && f.n);
      if (!CWR.size) CWR.size = Math.round(state.baseRadiusMM || 45);
      if (bad && bad.n <= 60) CWR.n = bad.n;
      return atelierDialog('Compass and straightedge: is it exact?', body => {
        const card = 'border:1px solid rgba(212,172,92,0.45);border-radius:8px;padding:9px 11px;', field = 'width:5.2rem;background:#120c07;color:#ffe6a8;border:1px solid rgba(212,172,92,0.5);border-radius:5px;padding:2px 6px;';
        const label = (text, input) => { const l = el('label', '', 'display:inline-flex;align-items:center;gap:7px;margin:0 14px 6px 0;font-size:12px;'); l.append(el('span', text), input); return l; };
        const number = (val, min, max, step, tip, fn) => { const i = document.createElement('input'); i.type = 'number'; i.min = min; i.max = max; i.step = step; i.value = val; i.title = tip; i.style.cssText = field; i.addEventListener('input', () => { const v = +i.value; if (Number.isFinite(v) && v >= min && v <= max && i.value !== '') fn(v); }); i.addEventListener('change', () => { const v = Math.max(min, Math.min(max, +i.value || min)); i.value = v; fn(v); }); return i; };

        const top = el('div', '', card), word = CWR_WORDS[check.verdict];
        const head = el('p', '', `font-size:17px;font-weight:700;color:${CWR_MARKS[check.verdict][1]};`); head.append(el('span', CWR_MARKS[check.verdict][0] + ' ', '', ''), el('span', word[0])); head.setAttribute('role', 'status'); top.style.background = 'rgba(20,12,6,0.55)';
        const title = state.mode === 'guided' || state.mode === 'practice' ? currentPattern().name : state.mode === 'generators' ? (GENERATORS_LIST.find(g => g.id === state.generators.activeId) || {}).name : 'Lissajous Lab';
        top.append(el('p', title || '', 'font-size:12px;color:#f3d9a0;'), head, el('p', word[1], 'font-size:13px;margin-top:3px;'));
        const facts = el('ul', '', 'list-style:none;margin:9px 0 0;padding:0;font-size:13px;line-height:1.45;');
        const sizeRow = el('div', '', 4);
        body.append(top, sizeRow);
        top.appendChild(facts);
        const showFacts = () => {
          facts.innerHTML = '';
          check.facts.forEach(f => {
            const li = el('li', '', 'display:flex;gap:9px;margin-top:6px;'), mark = CWR_MARKS[f.kind], say = el('div');
            const sign = el('span', mark[0], `flex:none;width:1.1em;text-align:center;font-weight:700;color:${mark[1]};`); sign.setAttribute('aria-hidden', 'true');
            say.appendChild(el('div', T(f.text, ...f.args)));
            if (f.why) say.appendChild(el('div', T(f.why, ...f.whyArgs), '#e2d3b2'));
            const close = f.kind === 'approx' ? cwrClose(f, CWR.size, CWR.most) : ''; if (close) say.appendChild(el('div', close, '#ffd38a'));
            li.append(sign, say); facts.appendChild(li);
          });
        };
        sizeRow.append(label('Radius for the errors in mm', number(CWR.size, 5, 5000, 1, 'The errors in mm are worked out for a circle of this radius.', v => { CWR.size = v; draw(); })));
        const steps = document.createElement('select'); steps.style.cssText = field; steps.style.width = 'auto'; steps.title = 'More equal steps come closer, but take more work.'; steps.setAttribute('aria-label', 'Most equal steps on a line');
        [12, 24, 40].forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = v; o.selected = v === CWR.most; steps.appendChild(o); });
        steps.addEventListener('change', () => { CWR.most = +steps.value; draw(); }); sizeRow.append(label('Most equal steps on a line', steps));

        /* a circle in n parts */
        const part = el('div', '', card), row = el('div', '', 6);
        part.append(el('h3', 'A circle in equal parts', 'color:#ffdd94;font-size:13px;font-weight:700;'), row); body.appendChild(part);
        const nBox = number(CWR.n, 3, 1000, 1, 'Any whole number from 3 to 1000.', v => { CWR.n = Math.round(v); CWR.way = ''; draw(); });
        row.append(label('Number of parts', nBox));
        [7, 9, 11, 13].forEach(v => { const b = el('button', String(v), '', 'brass-btn px-2 py-0.5 rounded text-xs'); b.type = 'button'; b.style.marginRight = `${5}px`; b.title = T('Divide a circle into {1} parts', v); b.addEventListener('click', () => { nBox.value = v; CWR.n = v; CWR.way = ''; draw(); }); row.appendChild(b); });
        const say = el('p', '', 'font-size:13px;margin:6px 0;'), wrap = el('div', '', 'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;'), left = el('div', '', 'flex:1 1 18rem;min-width:0;'), pic = document.createElement('canvas');
        pic.style.cssText = 'flex:1 1 16rem;width:16rem;max-width:100%;height:17rem;border-radius:7px;background:#f4e8cc;'; pic.setAttribute('role', 'img');
        wrap.append(left, pic); part.append(say, wrap);

        /* any angle */
        const ang = el('div', '', card), angSay = el('p', '', 'font-size:13px;margin-top:5px;');
        ang.append(el('h3', 'Any angle', 'color:#ffdd94;font-size:13px;font-weight:700;margin-bottom:6px;'), label('Angle in degrees', number(CWR.deg, 0.01, 359.99, 0.01, 'In whole degrees only the multiples of 3 can be made exactly.', v => { CWR.deg = v; draw(); })), angSay); body.appendChild(ang);
        body.appendChild(el('p', 'This check goes by the settings of the drawing and by known proofs. It does not measure the picture. A division that is impossible exactly can still be made as close as you like by trying: open the compass, step round, correct, and step again.', 'font-size:12px;color:#e2d3b2;'));

        const draw = () => {
          showFacts();
          const n = CWR.n, f = cwrN(n), R = CWR.size, ways = cwrWays(n, CWR.most);
          say.textContent = f.kind === 'exact' ? (f.why ? T(f.why, ...f.whyArgs) + ' ' : '') + T('One part is {1}°.', +(360 / n).toFixed(4)) + ' ' + T('The simple ways below are not needed then, but they show how such shortcuts compare.') : T(f.why, ...f.whyArgs) + ' ' + T('One part is {1}°.', +(360 / n).toFixed(4));
          if (!ways.some(w => w.id === CWR.way)) CWR.way = ways[0].id;
          const way = ways.find(w => w.id === CWR.way); left.innerHTML = '';
          ways.forEach((w, i) => {
            const b = el('button', '', `display:block;width:100%;text-align:left;margin-bottom:6px;padding:7px 9px;border-radius:7px;font-size:12px;line-height:1.4;cursor:pointer;color:#fbeecb;background:${w === way ? 'rgba(212,172,92,0.28)' : 'rgba(20,12,6,0.5)'};border:1px solid ${w === way ? '#e7c97c' : 'rgba(212,172,92,0.35)'};`); b.type = 'button'; b.setAttribute('aria-pressed', String(w === way));
            b.append(el('div', (i === 0 ? T('{1} (the closest)', T(w.name, n)) : T(w.name, n)), 'font-weight:700;color:#ffe2a0;'));
            b.append(el('div', T(w.how, ...(w.along ? [w.along, w.up] : [n]))));
            b.append(el('div', T('Gives {1}°, wrong by {2}°. On a radius of {3} mm: {4} mm for one step, {5} mm after going round.', w.deg.toFixed(4), Math.abs(w.err) < 5e-5 ? '0' : (w.err > 0 ? '+' : '−') + Math.abs(w.err).toFixed(4), R, cwrSmall(cwrMM(w.err, R)), cwrSmall(cwrMM(w.round, R))), '#ffd38a'));
            b.addEventListener('click', () => { CWR.way = w.id; draw(); const again = [...left.children][i]; if (again) again.focus(); });
            left.appendChild(b);
          });
          const save = el('button', 'Save this construction as SVG', '', 'brass-btn px-3 py-1.5 rounded text-xs font-mono-tech'); save.type = 'button'; save.title = 'A vector file with this radius in its true size'; save.disabled = R > 500 || n > 200;
          save.addEventListener('click', () => { triggerBlobDownload(new Blob([cwrSVG(n, way, R)], { type: 'image/svg+xml' }), `circle-in-${n}-parts.svg`); showToast('Saved the construction as SVG.'); });
          left.appendChild(save);
          pic.setAttribute('aria-label', T('The construction for {1} parts. The red point is where the last step ends; it should fall on the first point at the top.', n));
          const dpr = Math.min(3, window.devicePixelRatio || 1), W = pic.width = Math.max(60, Math.round((pic.clientWidth || 256) * dpr)), H = pic.height = Math.max(60, Math.round((pic.clientHeight || 272) * dpr)), c = pic.getContext('2d'), b = cwrReach(n, way), k = Math.min(W / (b.x1 - b.x0), H / (b.y1 - b.y0)) * 0.96;
          c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#f4e8cc'; c.fillRect(0, 0, W, H); c.translate(W / 2 - (b.x0 + b.x1) / 2 * k, H / 2 - (b.y0 + b.y1) / 2 * k); cwrDraw(c, k, n, way);
          const a = cwrA(CWR.deg, '{1}°'); angSay.textContent = T(a.why || 'Exact: it is a whole or half turn.', ...a.whyArgs) + (a.kind === 'approx' ? ' ' + cwrClose(a, R, CWR.most) : '');
        };
        draw();
        requestAnimationFrame(() => { if (body.isConnected) draw(); });
      }, 52);
    }
    toolButton({ id: 'btn-exact', label: 'Exact?', title: 'Can this drawing be made exactly with compass and straightedge, or only nearly, and how nearly?', modes: ['guided', 'practice', 'generators', 'lissajous'], run: openExactDialog });
