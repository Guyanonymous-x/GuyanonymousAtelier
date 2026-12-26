    /**
     * ============================================================================
     * V11 3D PRINT, SHEETS 1: the solids of the net sheets (276 to 279, 398, 948), the geodesic dome (298), balls and simple bodies (1003, 1006),
     * and the plates about solids
     *
     * Solids without dents go to the builder of "Solids that Open" (so3Make in v11-ui-print3d-3solids.js) as P.own = { V, F, base }: corners, faces seen from outside to
     * the left round, and the face on the bed. Here are the solids themselves, the stars, the dice, the dome and the nested frames.
     * On the net sheets the size is the edge that the sheet really prints, also when the net was made smaller to fit the page: so the print and the paper
     * model are the same size.
     * ============================================================================
     */
    const p5Unit = v => SLD.unit(v), p5Uniq = list => [...new Map(list.map(one => [typeof one === 'string' ? one : one.text, one])).values()];
    // The points turned so that the direction up points up
    function p5Turn(points, up) { const ez = p5Unit(up), ex = p5Unit(SLD.cross(Math.abs(ez[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0], ez)), ey = SLD.cross(ez, ex); return points.map(p => [SLD.dot(p, ex), SLD.dot(p, ey), SLD.dot(p, ez)]); }
    const p5Hull = key => { const H = hullOf(key); return { V: H.V, F: H.faces.map(face => face.idx) }; };
    // A prism over a base with n equal sides of 1 (or over the corners given), and a pyramid whose middle is where its largest ball lies
    function p5Prism(ring, high) { const n = ring.length; return { V: [-1, 1].flatMap(side => ring.map(p => [p[0], p[1], side * high / 2])), F: [ring.map((_, i) => n - 1 - i), ring.map((_, i) => n + i), ...ring.map((_, i) => [i, (i + 1) % n, n + (i + 1) % n, n + i])] }; }
    const p5Ring = (n, r) => Array.from({ length: n }, (_, i) => [r * Math.cos(TAU * i / n), r * Math.sin(TAU * i / n)]), p5Sides = n => p5Ring(n, 0.5 / Math.sin(Math.PI / n));
    function p5Pyramid(side, high) { const s = side / 2, slant = Math.hypot(high, s), low = side * side * high / (side * side + 2 * side * slant); return { V: [[-s, -s, -low], [s, -s, -low], [s, s, -low], [-s, s, -low], [0, 0, high - low]], F: [[3, 2, 1, 0], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]] }; }

    /* ======================== the sizes the sheet really prints ======================== */
    const P5_SIZES = new Map();
    // What a page says about itself: its line of facts and the words on it, in English. Drawn on nothing
    function p5Page(id, P) {
      const key = id + JSON.stringify(P); if (P5_SIZES.has(key)) return P5_SIZES.get(key);
      const words = [], pen = new Proxy({}, { get: (own, name) => (name in own ? own[name] : name === 'measureText' ? text => ({ width: 5 * String(text).length }) : name === 'fillText' ? text => { words.push(text); } : name === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : name === 'canvas' ? { width: 100, height: 100 } : () => pen), set: (own, name, value) => { own[name] = value; return true; } });
      let info = ''; try { info = I18N.withLang('en', () => drawPaperPage(pen, TEMPLATES.find(one => one.id === id), P, 0, {})) || ''; } catch (err) { /* the settings alone must do */ }
      if (P5_SIZES.size > 60) P5_SIZES.clear(); const got = info + ' ' + words.join(' '); P5_SIZES.set(key, got); return got;
    }
    const p5Grown = P => +P.pgEnlarge || 1;
    function p5Edge(id, P) { const hit = /edge ([\d.]+) (mm|cm|in)\b/i.exec(p5Page(id, P)); return hit ? +hit[1] * ({ mm: 1, cm: 10, in: 25.4 })[hit[2]] * p5Grown(P) : +P.netEdge || 30; }

    /* ======================== one solid, or all of a sheet ======================== */
    /**
     * The window keeps settings by their key, for all drawings and sheets. So every entry here gets keys of its own: p5Own puts two letters of the entry in front
     * (so_bar -> pn_bar), and the entry itself still reads the names of the shared settings.
     */
    function p5Own(two, R) {
      const own = k => two + k.slice(2), all = P => p3dOf(R.settings, P), back = (P, V) => { const out = Object.assign({}, V); all(P).forEach(one => { out[one.k] = V[own(one.k)]; }); return out; };
      const wrap = (P, list) => list.map(one => Object.assign({}, one, { k: own(one.k) }, one.on ? { on: V => one.on(back(P, V)) } : {}));
      return Object.assign({}, R, { settings: P => wrap(P, all(P)), wide: (P, V) => R.wide(P, V && back(P, V)), make: (P, V, width) => R.make(P, back(P, V), width) });
    }
    const P5_SET = (one, all) => ({ k: 'p5_set', label: 'How many', t: 'sel', def: 'one', opts: [['one', one], ...all], tip: 'A whole set is laid out on one printer bed, with 3 mm between the parts. When it does not fit, a line below says so: then print the solids one by one.' });
    const p5Of = id => P3D_REAL['solids'].settings.find(one => one.k === id);
    const P5_WAYS = [['plain', 'Plain solid'], ['frame', 'Frame of round bars along the edges'], ['hollow', 'Hollow, with a window in each face'], ['raised', 'Solid with raised edges'], ['colours', 'Solid with coloured faces, for several filaments']];
    const P5_HOW = ['so_line', 'so_rise', 'so_fill', 'so_bar', 'so_wall'].map(p5Of);
    // the width that belongs to edges of a length, for a solid whose edges are 1
    const p5Wide = (own, edge) => edge / so3Stand({ own }, 1, 0).k;
    /** Several solids: list [{ name, own, width }] -> what make() gives back */
    function p5Solids(list, V) {
      const made = list.map(one => so3Make({ own: one.own, pat: 'none' }, V, one.width)), bad = made.find(one => one.none); if (bad) return { none: bad.none };
      const notes = p5Uniq(made.flatMap(one => one.notes)).filter(note => note !== 'The drawing has no pattern on the faces, so only the edges stand out.' && (list.length < 2 || !/^(Openings|Filaments needed): /.test(note)));
      if (V.kind === 'frame') notes.unshift('Over everything the frame is about as large as the plain solid: its bars lie inside it.');
      if (list.length === 1) return Object.assign(made[0], { notes });
      return p3sSet(made.map((one, i) => ({ name: list[i].name, bodies: one.bodies, single: one.single })), { notes });
    }
    // The entry of a net sheet: names: the solids of it, key: the setting that chooses one, own: name -> the solid with edges of 1
    function p5Nets(two, id, names, key, own, more) {
      P3D_SHEETS[id] = p5Own(two, Object.assign({
        size: 'Length of the edges (mm)', keep: true, span: [4, 200], wide: P => p5Edge(id, P), kinds: P5_WAYS,
        settings: [P5_SET('The solid chosen on the sheet', [['edge', 'All solids of the sheet, with equal edges'], ['size', 'All solids of the sheet, equally large']])].concat(P5_HOW),
        make(P, V, edge) {
          const chosen = P[key], wide = p5Wide(own(chosen), edge), list = V.p5_set === 'edge' || V.p5_set === 'size' ? Object.keys(names) : [chosen];
          return p5Solids(list.map(one => ({ name: names[one], own: own(one), width: V.p5_set === 'size' ? wide : p5Wide(own(one), edge) })), V);
        }
      }, more));
    }
    p5Nets('pn', 'platonic-nets', { tetra: 'Tetrahedron', cube: 'Cube', octa: 'Octahedron', dodeca: 'Dodecahedron', icosa: 'Icosahedron' }, 'plat', p5Hull);
    p5Nets('an', 'archimedean-nets', { tTetra: 'Truncated tetrahedron', cubocta: 'Cuboctahedron', tCube: 'Truncated cube', tOcta: 'Truncated octahedron', rCubocta: 'Rhombicuboctahedron', icosidodeca: 'Icosidodecahedron', tIcosa: 'Truncated icosahedron (football)' }, 'arch', p5Hull);
    const P5_FOLD = { tetrahedron: 'tetra', cube: 'cube', octahedron: 'octa', dodecahedron: 'dodeca', icosahedron: 'icosa', cubocta: 'cubocta', trunctetra: 'tTetra', truncocta: 'tOcta' };
    p5Nets('fs', 'folding-solids', { tetrahedron: 'Tetrahedron', cube: 'Cube', octahedron: 'Octahedron', dodecahedron: 'Dodecahedron', icosahedron: 'Icosahedron', pyramid4: 'Square pyramid', prism3: 'Triangular prism', prism5: 'Pentagonal prism', prism6: 'Hexagonal prism', cubocta: 'Cuboctahedron', trunctetra: 'Truncated tetrahedron', truncocta: 'Truncated octahedron' }, 'solid',
      key => (P5_FOLD[key] ? p5Hull(P5_FOLD[key]) : key === 'pyramid4' ? p5Pyramid(1, Math.SQRT1_2) : p5Prism(p5Sides(+key.slice(-1)), 1)), { wide: P => p5Edge('folding-solids', Object.assign({}, P, { facts: true })) });

    /* ======================== prisms, pyramid, cylinder and cone (398) ======================== */
    // A body turned round an axis: profile [[radius, height] ...] seen in a cut, with the body on its left; closed: it does not touch the axis
    function p5Lathe(profile, tol, closed) {
      const most = Math.max(...profile.map(p => p[0])), m = 4 * Math.max(4, Math.ceil(Math.PI / 4 / Math.acos(Math.max(0.5, 1 - tol / most)))), pts = [], tri = [];
      const rows = profile.map(([r, z]) => { if (r < 1e-9) { pts.push(0, 0, p3sWhole(z)); return [pts.length / 3 - 1]; } return Array.from({ length: m }, (_, i) => { pts.push(p3sWhole(r * Math.cos(TAU * i / m)), p3sWhole(r * Math.sin(TAU * i / m)), p3sWhole(z)); return pts.length / 3 - 1; }); });
      for (let i = 0; i < rows.length - (closed ? 0 : 1); i++) { const a = rows[i], b = rows[(i + 1) % rows.length]; for (let j = 0; j < m; j++) { const k = (j + 1) % m; if (a.length > 1) tri.push(a[j], a[k], b.length > 1 ? b[k] : b[0]); if (b.length > 1) tri.push(a.length > 1 ? a[j] : a[0], b[k], b[j]); } }
      const mesh = { pts, tri }; return p3dClosed(pts, tri) ? mesh : null;
    }
    const p5Shrunk = P => { const hit = /Shrunk to ([\d.]+) %/.exec(p5Page('solid-nets-2', P)); return (hit ? +hit[1] / 100 : 1) * p5Grown(P); }, p5IsRound = P => P.snShape === 'cyl' || P.snShape === 'cone';
    const p5More = P => (P.snShape === 'prism3' ? p5Prism(p5Ring(3, P.snSide / Math.sqrt(3)), P.snLen) : P.snShape === 'prism4' ? p5Prism([[0, 0], [P.snSide, 0], [P.snSide, P.snSide2], [0, P.snSide2]].map(p => [p[0] - P.snSide / 2, p[1] - P.snSide2 / 2]), P.snLen) : p5Pyramid(P.snSide, P.snHt));
    P3D_SHEETS['solid-nets-2'] = p5Own('sn', {
      size: 'Finished width (mm)', keep: true, span: [5, 400], wide: P => p5Shrunk(P) * (p5IsRound(P) ? 2 * P.snRad : 1 / so3Stand({ own: p5More(P) }, 1, 0).k),
      kinds: P => (p5IsRound(P) ? [['plain', 'Plain solid'], ['open', 'Hollow, open at one end']] : P5_WAYS),
      settings: P => (p5IsRound(P) ? [Object.assign({}, p5Of('so_wall'), { on: V => V.kind === 'open' })] : P5_HOW),
      make(P, V, width) {
        if (!p5IsRound(P)) { const got = p5Solids([{ name: 'The solid', own: p5More(P), width }], V); return got; }
        const r = width / 2, high = P.snHt * r / P.snRad, thin = so3Limit(V), wall = Math.max(+V.so_wall || 2, thin), notes = [], tol = so3Tol(V), cone = P.snShape === 'cone', slant = Math.hypot(r, high), up = wall * slant / r, in1 = wall * slant / high;
        if (V.kind !== 'open') return p3sDone([{ name: 'The solid', col: P3D_BODY, mesh: p5Lathe(cone ? [[0, 0], [r, 0], [0, high]] : [[0, 0], [r, 0], [r, high], [0, high]], tol) }], ['It stands on its largest face and needs no supports.']);
        if ((cone ? in1 : wall) > 0.8 * r || (cone ? up : wall) > 0.8 * high) return { none: 'The solid is too small for a wall this thick. Make it larger or the wall thinner.' };
        if (wall > +V.so_wall + 1e-6) notes.push({ text: `The wall was made as thick as the thinnest wall allows: ${so3Num(thin)} mm.`, kind: 'warn' });
        notes.push(cone ? 'It stands on its open end and needs no supports.' : 'It stands on its closed end, open above like a cup, and needs no supports.');
        return p3sDone([{ name: 'The solid', col: P3D_BODY, mesh: cone ? p5Lathe([[0, high], [0, high - up], [r - in1, 0], [r, 0], [0, high]].slice(1), tol) : p5Lathe([[0, 0], [r, 0], [r, high], [r - wall, high], [r - wall, wall], [0, wall]], tol) }], notes);
      }
    });

    /* ======================== stars: a spike on each face of a solid (278 and plates) ======================== */
    const P5_STARS = { ssd: { name: 'Small stellated dodecahedron', core: 'dodeca', long: PHI }, gsd: { name: 'Great stellated dodecahedron', core: 'icosa', long: PHI }, stella: { name: 'Star of two tetrahedra', core: 'octa', long: 1 } };
    const p5Tip = (H, face, long) => { const c = SLD.mean(face.idx.map(v => H.V[v])); return SLD.add(c, SLD.mul(face.n, Math.sqrt(long * long - SLD.len(SLD.sub(H.V[face.idx[0]], c)) ** 2))); };
    // The whole star in mm: { V, F }. blunt: how wide the end of a spike is
    function p5Star(star, edge, blunt) {
      const H = hullOf(star.core), V = H.V.map(p => SLD.mul(p, edge)), F = [], part = Math.min(0.4, blunt / edge);
      H.faces.forEach(face => {
        const tip = SLD.mul(p5Tip(H, face, star.long), edge), n = face.idx.length, from = V.length; if (!(part > 0.001)) { V.push(tip); face.idx.forEach((v, i) => F.push([v, face.idx[(i + 1) % n], from])); return; }
        face.idx.forEach(v => V.push(SLD.add(tip, SLD.mul(SLD.sub(V[v], tip), part)))); face.idx.forEach((v, i) => { const j = (i + 1) % n; F.push([v, face.idx[j], from + j, from + i]); }); F.push(face.idx.map((_, i) => from + i));
      });
      return { V, F };
    }
    // How much of a body hangs over: faces that look down more steeply than most printers can do, without the base
    function p5Hangs(mesh) { const { pts, tri } = mesh; let sum = 0; for (let i = 0; i < tri.length; i += 3) { const [a, b, c] = [tri[i], tri[i + 1], tri[i + 2]].map(v => [pts[3 * v], pts[3 * v + 1], pts[3 * v + 2]]); if (!a[2] && !b[2] && !c[2]) continue; const n = SLD.cross(SLD.sub(b, a), SLD.sub(c, a)), len = SLD.len(n); if (n[2] < -0.72 * len) sum += len; } return sum / 2e6; }
    const p5Axes = H => [H.V[0], H.faces[0].n, SLD.add(H.V[H.faces[0].idx[0]], H.V[H.faces[0].idx[1]])];
    function p5Halves(star, edge, blunt, pins, notes) {
      const H = hullOf(star.core), solid = p5Star(star, edge, blunt), deepest = edge * SLD.dot(H.faces[0].n, H.V[H.faces[0].idx[0]]), deep = Math.min(6, 0.55 * deepest), far = 0.5 * deepest, holes = pins && deep >= 2.5 ? [p3dCircle(far, 0, 1.05), p3dCircle(-0.55 * far, 0, 1.05)] : [];
      const best = p5Axes(H).map(up => { const mesh = p3sFaces(p5Turn(solid.V, up), solid.F); if (!mesh) return null; const half = p3sCut(mesh, 0, {}); return half && { mesh, hangs: p5Hangs(half) }; }).filter(one => one).sort((one, two) => one.hangs - two.hangs)[0]; if (!best) return null;
      const parts = [false, true].map(under => ({ name: 'Half of the star', mesh: p3sCut(best.mesh, 0, { under, holes, deep }) }));
      notes.push('Two halves, cut through the middle. Glue the flat sides together.'); if (holes.length) notes.push(`Two holes in each half take pins of 1.75 mm filament, ${Math.floor(2 * deep - 1)} mm long. They fit in one position only, so the points meet.`);
      if (best.hangs > 0.5) notes.push('Some undersides of the points lean out far. Turn on tree supports in the slicer.'); else notes.push('The halves need no supports.');
      return parts;
    }
    function p5StarMake(names, V, edge) {
      const notes = [], thin = so3Limit(V), blunt = Math.max(0, +V.p5_tip || 0), parts = [];
      for (const key of names) {
        const star = P5_STARS[key], H = hullOf(star.core);
        if (V.kind === 'halves') { const got = p5Halves(star, edge, blunt, !!V.p5_pin, notes); if (!got) return { none: P3S_FAIL }; parts.push(...got); }
        else if (V.kind === 'parts') {
          const core = so3Stand({ own: p5Hull(star.core) }, p5Wide(p5Hull(star.core), edge), 0), face = H.faces[0], n = face.idx.length, ring = p5Ring(n, edge * SLD.len(SLD.sub(H.V[face.idx[0]], SLD.mean(face.idx.map(v => H.V[v]))))), high = edge * SLD.dot(face.n, SLD.sub(p5Tip(H, face, star.long), H.V[face.idx[0]])), cut = Math.min(0.4, blunt / edge);
          const spike = cut > 0.001 ? p3sFaces([...ring.map(p => [...p, 0]), ...ring.map(p => [p[0] * cut, p[1] * cut, high * (1 - cut)])], [ring.map((_, i) => n - 1 - i), ring.map((_, i) => n + i), ...ring.map((_, i) => [i, (i + 1) % n, n + (i + 1) % n, n + i])]) : p3sFaces([...ring.map(p => [...p, 0]), [0, 0, high]], [ring.map((_, i) => n - 1 - i), ...ring.map((_, i) => [i, (i + 1) % n, n])]);
          parts.push({ name: 'Core', mesh: p3sFaces(core.V, core.F) }, ...H.faces.map(() => ({ name: 'Point of the star', col: '#c98f5a', mesh: spike }))); notes.push(`As on the sheet: a core and ${H.faces.length} points, one to glue on each face.`, 'No part needs supports.');
        } else {
          // standing on the tips round a corner of the core, with a little cut off so that they hold
          const solid = p5Star(star, edge, blunt), mesh = p3sFaces(p5Turn(solid.V, SLD.mul(H.V[0], -1)), solid.F); if (!mesh) return { none: P3S_FAIL }; const low = p3sBox([mesh]).lo[2] / P3D_UNIT;
          parts.push({ name: star.name, mesh: p3sCut(mesh, low + Math.max(0.4, 0.025 * edge), {}) }); notes.push('It stands on a few points, so it needs supports: tree supports come off most easily. In two halves it prints better.');
        }
      }
      if (blunt < thin && V.kind !== 'parts') notes.push('The ends of the points are sharp. For children make them blunt.'); const list = parts.map(one => Object.assign({ col: P3D_BODY }, one)); if (list.some(one => !one.mesh)) return { none: P3S_FAIL };
      return list.length === 1 ? p3sDone(list, p5Uniq(notes)) : p3sSet(list, { notes: p5Uniq(notes) });
    }
    const P5_STAR_WAYS = [['halves', 'Two halves to glue together'], ['parts', 'A core and single points to glue on'], ['whole', 'In one piece, with supports']];
    const P5_STAR_SET = [{ k: 'p5_tip', label: 'Blunt ends of the points (mm)', t: 'range', def: 0.8, min: 0, max: 5, step: 0.1, tip: 'How wide the ends of the points are. At 0 they are as sharp as the printer can make them.' },
      { k: 'p5_pin', label: 'Holes for pins of filament', t: 'bool', def: true, on: V => V.kind === 'halves', tip: 'Small holes in each half. Short pieces of 1.75 mm filament in them hold the halves in place while the glue dries.' }];
    P3D_SHEETS['kepler-nets'] = p5Own('kn', {
      size: 'Length of the edges of the core (mm)', keep: true, span: [6, 80], wide: P => p5Edge('kepler-nets', P), kinds: P5_STAR_WAYS,
      settings: [P5_SET('The star chosen on the sheet', [['edge', 'Both stars of the sheet']])].concat(P5_STAR_SET),
      make: (P, V, edge) => p5StarMake(V.p5_set === 'edge' ? ['ssd', 'gsd'] : [P.kp], V, edge)
    });

    /* ======================== dice (279) ======================== */
    // key: of hullOf; n: faces; size: how large next to a six-sided die of 16 mm (from face to face; the four-sided one: its height)
    const P5_DICE = { d4: { key: 'tetra', n: 4, size: 1.2 }, d6: { key: 'cube', n: 6, size: 1 }, d8: { key: 'octa', n: 8, size: 1.05 }, d10: { key: 'd10', n: 10, size: 1.15 }, d12: { key: 'dodeca', n: 12, size: 1.3 }, d20: { key: 'icosa', n: 20, size: 1.6 } };
    const p5Inner = key => { const H = hullOf(key), f = H.faces[0]; return SLD.dot(f.n, H.V[f.idx[0]]); }, p5Across = die => p5Inner(P5_DICE[die].key) * (die === 'd4' ? 4 : 2);
    // Digits of one stroke of even width with large holes, for dice that are too small for the letters of the page. A digit is 1 high; places are the middle of the stroke
    const P5_DIGITS = (() => {
      const arc = (x, y, rx, ry, from, to) => { const n = Math.ceil(Math.abs(to - from) / 9); return Array.from({ length: n + 1 }, (_, i) => { const t = (from + (to - from) * i / n) * DEG; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; }); };
      const bend = (p, q, r) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [0, 1].map(a => (1 - t) ** 2 * p[a] + 2 * t * (1 - t) * q[a] + t * t * r[a]); }), six = [arc(0.29, 0.29, 0.29, 0.29, 0, 360), bend([0, 0.29], [0, 0.8], [0.44, 1])];
      return {
        0: [arc(0.29, 0.71, 0.29, 0.29, 0, 180).concat(arc(0.29, 0.29, 0.29, 0.29, 180, 360), [[0.58, 0.71]])], 1: [[[0, 0.76], [0.24, 1], [0.24, 0]]], 2: [arc(0.29, 0.72, 0.29, 0.28, 165, -38).concat([[0, 0], [0.58, 0]])],
        3: [arc(0.27, 0.76, 0.25, 0.24, 150, -90).concat(arc(0.27, 0.27, 0.29, 0.25, 90, -150))], 4: [[[0.13, 1], [0, 0.34], [0.6, 0.34]], [[0.41, 0.56], [0.41, 0]]], 5: [[[0.52, 1], [0.08, 1], [0.05, 0.54]].concat(arc(0.27, 0.31, 0.3, 0.31, 128, -150))],
        6: six, 7: [[[0, 1], [0.58, 1], [0.2, 0]]], 8: [arc(0.29, 0.75, 0.25, 0.25, -90, 270), arc(0.29, 0.25, 0.29, 0.25, 90, 450)], 9: six.map(line => line.map(p => [0.58 - p[0], 1 - p[1]]))
      };
    })();
    /**
     * A number as { loops, w, h }, its middle at 0, 0. h: over everything; line: width of the stroke; gap: the least space between digits.
     * least: the smallest space that a digit shuts in, over all digits that do
     */
    function p5Number(label, h, line, gap, tol) {
      const by = h - line, lines = []; let x = 0;
      Array.from(label).forEach(sign => { if (sign === '.') { x -= gap - line * 0.3; lines.push([[x, 0.12 * line]]); x += line + gap; return; } const own = P5_DIGITS[sign], wide = Math.max(...own.flat().map(p => p[0])); own.forEach(way => lines.push(way.map(p => [x + p[0] * by, p[1] * by]))); x += wide * by + line + gap; });
      const rings = lines.flatMap(way => (way.length > 1 ? p3bStroke(way, line, tol) : [p3dCircle(way[0][0], way[0][1], 0.62 * line, tol)])), loops = mkRegion([rings], n => n > 0, Math.min(0.004, tol / 4)).flatMap(one => [one.pts, ...one.holes.filter(hole => Math.abs(mkArea(hole)) > 0.01)]), xs = loops.flat().map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
      return { loops: loops.map(loop => loop.map(p => [p[0] - (x0 + x1) / 2, p[1] - by / 2])), w: x1 - x0, h, least: Math.min(Infinity, ...loops.filter(loop => mkArea(loop) < 0).map(loop => 2 * mkBiggest([loop.slice().reverse()]).r)) };
    }
    // The numbers of one die, all equally high, as they fit into circles of radius r: { list: loops for each number, small: the holes are narrower than thin }
    function p5Numbers(labels, r, o) {
      const longest = labels.reduce((best, label) => (label.replace('1', '').length + label.length > best.replace('1', '').length + best.length ? label : best), ''), key = [labels.join('/'), r.toFixed(3), o.thin, o.tol].join(' '); if (P5_MADE.has(key)) return P5_MADE.get(key);
      // the letters of the page, when they are large enough: nothing in them shuts and no stroke is too thin
      const sample = p3sText(longest, 10, { tol: 0.05 }), high = 10 * r / (Math.hypot(sample.w, 10) / 2), made = labels.map(label => p3sText(label, high, { thin: o.thin, tol: o.tol })); let got = { list: made.map(one => one.loops), small: false };
      if (made.some(one => one.closed) || high < 7 * o.thin) {
        const line = Math.max(0.45, 0.6 * o.thin), gap = Math.max(o.thin, 0.4); let lo = 2 * line, hi = 4 * r; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2, wide = p5Wideness(longest, mid, line, gap); if (Math.hypot(wide, mid) / 2 > r) hi = mid; else lo = mid; }
        const thick = Math.max(line, Math.min(0.17 * lo, (0.5 * lo - o.thin) / 1.5)), all = labels.map(label => p5Number(label, lo, thick, gap, o.tol)), over = Math.max(...all.map(one => Math.hypot(one.w, one.h) / 2)) / r, last = over > 1 ? labels.map(label => p5Number(label, lo / over, Math.max(line, thick / over), gap, o.tol)) : all;
        got = { list: last.map(one => one.loops), small: Math.min(...last.map(one => one.least)) < o.thin - 0.03 };
      }
      if (P5_MADE.size > 40) P5_MADE.clear(); P5_MADE.set(key, got); return got;
    }
    // Words, all equally high, as they fit into circles of radius r
    function p5Words(words, r, o) { const high = Math.min(0.9 * r, ...words.map(word => { const one = p3sText(word, 10, { tol: 0.05 }); return 10 * r / (Math.hypot(one.w, 10) / 2); })), made = words.map(word => p3sText(word, high, { thin: o.thin, tol: o.tol, most: 1.9 * r })); return { list: made.map(one => one.loops), small: made.some(one => one.closed) }; }
    const P5_MADE = new Map(), p5Wideness = (label, h, line, gap) => Array.from(label).reduce((sum, sign) => sum + (sign === '.' ? 1.3 * line : Math.max(...P5_DIGITS[sign].flat().map(p => p[0])) * (h - line) + line + gap), -gap);
    /**
     * One die: { bodies, single, small } or null. o: { pips, inlay, round: 0 sharp, else the radius in parts of the size; flat: cut instead of round; big, deep, tol, thin }
     * The paper net is folded with the numbers outside, so the folded die is the mirror image of the corners in hullOf: here x is turned round, and the numbers
     * lie on the print as on the folded die. The body is a smaller solid with a ball rolled over it: flat faces, a strip along each edge, a patch on each corner.
     */
    function p5Die(die, size, o) {
      const { key, n } = P5_DICE[die], H = hullOf(key), nums = diceNumbers(key, n), by = size / p5Across(die), rin = p5Inner(key) * by, down = nums.indexOf(Math.min(...nums));
      const V = p5Turn(H.V.map(p => [-p[0] * by, p[1] * by, p[2] * by]), [H.faces[down].n[0], -H.faces[down].n[1], -H.faces[down].n[2]]), F = H.faces.map(face => face.idx.slice().reverse()), N = F.map(face => SLD.normal(face.map(v => V[v]))); N[down] = [0, 0, -1];
      const r = Math.min(o.round * 2 * rin, 0.45 * rin), soft = r > 0.02, core = V.map(p => SLD.mul(p, soft ? 1 - r / rin : 1)), hull = [], spot = new Map(), rest = [], floor = core[F[down][0]][2] - (soft ? r : 0);
      const put = p => { const q = p.map(p3sWhole), name = q.join(); if (!spot.has(name)) { spot.set(name, hull.length / 3); hull.push(...q); } return spot.get(name); }, polys = F.map((face, i) => face.map(v => { const p = soft ? SLD.add(core[v], SLD.mul(N[i], r)) : core[v].slice(); if (i === down) p[2] = floor; return p; })), rings = polys.map(ring => ring.map(put));
      const add = (a, b, c) => { if (a !== b && b !== c && c !== a) rest.push(a, b, c); }, side = new Map(); F.forEach((face, i) => face.forEach((v, j) => side.set(v + '_' + face[(j + 1) % face.length], i)));
      if (soft) {
        const angle = Math.acos(SLD.dot(N[0], N[side.get(F[0][1] + '_' + F[0][0])])), m = o.flat ? 1 : Math.max(2, Math.ceil(angle / (2 * Math.acos(Math.max(0.7, 1 - o.tol / r)))));
        // a place on the ball round corner v between the directions of the faces i and j (and mid)
        const on = (v, i, j, b, c, mid, a) => (b === m && !a ? rings[i][F[i].indexOf(v)] : c === m && !a ? rings[j][F[j].indexOf(v)] : put(SLD.add(core[v], SLD.mul(p5Unit(SLD.add(SLD.add(SLD.mul(N[i], b), SLD.mul(N[j], c)), a ? SLD.mul(mid, a) : [0, 0, 0])), r))));
        F.forEach((face, i) => face.forEach((v, at) => { const w = face[(at + 1) % face.length], j = side.get(w + '_' + v); if (j < i) return; for (let c = 0; c < m; c++) { const one = on(v, i, j, m - c, c), two = on(w, i, j, m - c, c), three = on(w, i, j, m - c - 1, c + 1), four = on(v, i, j, m - c - 1, c + 1); add(two, one, four); add(two, four, three); } }));
        core.forEach((_, v) => {
          const start = F.findIndex(face => face.includes(v)), order = [start]; for (;;) { const face = F[order[order.length - 1]], w = face[(face.indexOf(v) + face.length - 1) % face.length], next = side.get(v + '_' + w); if (next === start) break; order.push(next); }
          if (o.flat) { const ring = order.map(i => rings[i][F[i].indexOf(v)]); for (let k = 1; k + 1 < ring.length; k++) add(ring[0], ring[k], ring[k + 1]); return; }
          const mid = p5Unit(order.reduce((sum, i) => SLD.add(sum, N[i]), [0, 0, 0]));
          order.forEach((i, k) => { const j = order[(k + 1) % order.length], q = (b, c) => on(v, i, j, b, c, mid, m - b - c); for (let b = 0; b < m; b++) for (let c = 0; b + c < m; c++) { add(q(b, c), q(b + 1, c), q(b, c + 1)); if (b + c + 1 < m) add(q(b + 1, c), q(b + 1, c + 1), q(b, c + 1)); } });
        });
      }
      const spots = polys.map((ring, i) => { const c = SLD.mean(ring), first = die === 'd6' ? SLD.mul(SLD.add(ring[0], ring[1]), 0.5) : ring.reduce((best, p) => (SLD.len(SLD.sub(p, c)) > SLD.len(SLD.sub(best, c)) + 1e-6 ? p : best), ring[0]), up = p5Unit(SLD.sub(first, c)), right = SLD.cross(up, N[i]), room = mkBiggest([ring.map(p => { const d = SLD.sub(p, c); return [SLD.dot(d, right), SLD.dot(d, up)]; })]); return { frame: { c, right, up, n: N[i] }, room }; });
      const space = Math.min(...spots.map(one => one.room.r)), pips = o.pips && die === 'd6', labels = nums.map(num => ((num === 6 || num === 9) && n > 8 ? num + '.' : String(num))), text = pips ? null : o.words ? p5Words(nums.map(num => o.words[num - 1]), 0.9 * space, o) : p5Numbers(labels, Math.min(0.88 * o.big, 0.96) * space, o);
      const marks = spots.map(({ frame, room }, i) => { const far = 0.52 * space, loops = pips ? { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [1, 1], [-1, 1]], 5: [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] }[nums[i]].map(p => p3dCircle(p[0] * far, p[1] * far, Math.min(0.2 * o.big, (far - o.thin) / 2 / space, 0.22) * space, o.tol)) : p3sLoops(text.list[i], { x: room.p[0], y: room.p[1] }); return { frame, loops: loops.map(p3sRing).filter(loop => loop) }; });
      const deep = Math.min(o.deep, 0.3 * rin), at = (frame, p, low) => [0, 1, 2].map(i => Math.round((frame.c[i] - frame.n[i] * low) * P3D_UNIT + frame.right[i] * p[0] + frame.up[i] * p[1]));
      const build = low => { const pts = hull.slice(), tri = rest.slice(); let ok = true; marks.forEach((mark, i) => {
        const lay = h => mark.loops.map(loop => loop.map(p => { pts.push(...at(mark.frame, p, h)); return pts.length / 3 - 1; })), top = low ? lay(0) : [], ground = low ? lay(low) : [];
        top.forEach((loop, a) => loop.forEach((v, j) => { const k = (j + 1) % loop.length; tri.push(v, loop[k], ground[a][k], v, ground[a][k], ground[a][j]); }));
        if (!p3sFill(pts, [rings[i], ...top.map(loop => loop.slice().reverse())], N[i], tri) || (low && !p3sFill(pts, ground, N[i], tri))) ok = false;
      }); return ok ? p3sGood({ pts, tri }) : null; };
      const body = build(deep), small = !!text && text.small; if (!body) return null; if (!o.inlay) return { bodies: [{ name: 'Die', col: P3D_BODY, mesh: body }], single: body, small };
      const pts = [], tri = []; let ok = true; marks.forEach((mark, i) => { const [top, low] = [0, deep].map(h => mark.loops.map(loop => loop.map(p => { pts.push(...at(mark.frame, p, h)); return pts.length / 3 - 1; }))); if (!p3sFill(pts, top, N[i], tri) || !p3sFill(pts, low.map(loop => loop.slice().reverse()), SLD.mul(N[i], -1), tri)) ok = false; top.forEach((loop, a) => loop.forEach((v, j) => { const k = (j + 1) % loop.length; tri.push(loop[k], v, low[a][j], loop[k], low[a][j], low[a][k]); })); });
      const ink = ok && p3sGood({ pts, tri }), single = build(0); return ink && single ? { bodies: [{ name: 'Die', col: P3D_BODY, mesh: body }, { name: 'Numbers of the die', col: '#2b2622', mesh: ink }], single, small } : null;
    }
    P3D_SHEETS['dice-nets'] = p5Own('dn', {
      size: P => (P.die === 'd4' ? 'Height of the die (mm)' : 'Size of the die, from face to face (mm)'), keep: true, span: [8, 120],
      // a die for the hand, unless another edge was chosen for the paper
      wide: P => (P.netEdge === 30 ? 16 * P5_DICE[P.die].size : p5Edge('dice-nets', P) * p5Across(P.die)),
      kinds: P => (P.die === 'd6' ? [['numbers', 'Sunk numbers, as on the sheet'], ['pips', 'Sunk pips'], ['inlay', 'Numbers in a second colour, for two filaments'], ['pipsinlay', 'Pips in a second colour, for two filaments']] : [['numbers', 'Sunk numbers, as on the sheet'], ['inlay', 'Numbers in a second colour, for two filaments']]),
      settings: [
        P5_SET('The die chosen on the sheet', [['set', 'All six dice of the sheet']]),
        { k: 'p5_edge', label: 'Edges and corners', t: 'sel', def: 'round', opts: [['round', 'Rounded, so that it rolls'], ['flat', 'Cut off flat'], ['sharp', 'Sharp, as on the paper model']], tip: 'With sharp edges a die slides more than it rolls.' },
        { k: 'p5_round', label: 'How much is taken off the edges (%)', t: 'range', def: 8, min: 1, max: 20, step: 0.5, on: V => V.p5_edge !== 'sharp', tip: 'In parts of the size of the die. More makes it roll longer and leaves less room for the numbers.' },
        { k: 'p5_big', label: 'Size of the numbers or pips (%)', t: 'range', def: 100, min: 50, max: 112, step: 1, tip: 'At 100% the numbers fill the flat part of each face well.' },
        { k: 'p5_deep', label: 'Depth of the numbers or pips (mm)', t: 'range', def: 0.6, min: 0.2, max: 3, step: 0.05, tip: 'Sunk numbers stay readable and can be filled with paint. For two filaments this is the thickness of the second colour.' }
      ],
      make(P, V, size) {
        const set = V.p5_set === 'set', thin = so3Limit(V), pips = V.kind === 'pips' || V.kind === 'pipsinlay', o = { pips, inlay: V.kind === 'inlay' || V.kind === 'pipsinlay', round: V.p5_edge === 'sharp' ? 0 : (+V.p5_round || 8) / 100, flat: V.p5_edge === 'flat', big: (+V.p5_big || 100) / 100, deep: +V.p5_deep || 0.6, tol: so3Tol(V), thin }, notes = [];
        const sizeOf = die => size * P5_DICE[die].size / P5_DICE[P.die].size, made = (set ? Object.keys(P5_DICE) : [P.die]).map(die => ({ die, got: p5Die(die, sizeOf(die), o) })); if (made.some(one => !one.got)) return { none: P3S_FAIL };
        if (made.some(one => one.got.small)) notes.push({ text: 'Some holes in the numbers are narrower than the thinnest wall and may close. Make the die larger, or the thinnest wall smaller.', kind: 'warn' });
        if (!pips || set) notes.push(set || P5_DICE[P.die].n > 8 ? 'The numbers lie as on the paper net. A dot stands behind 6 and 9.' : 'The numbers lie as on the paper net.'); if (set || P.die === 'd4') notes.push('On the four-sided die the number that counts is the one below.');
        notes.push('A printed die is good enough for games at home. Nobody has tested how evenly it falls.');
        // US rule 16 CFR 1501.4: a toy that fits into a tube 1.25 in (31.7 mm) wide and 1 to 2.25 in (57 mm) deep is a small part, not for children under 3
        if (made.some(({ got }) => { const span = p3sBox([got.single]).size.map(v => v / P3D_UNIT).sort((one, two) => one - two); return span[1] < 31.7 && span[2] < 57; })) notes.push('Small parts: not for children under 3, who could choke on them.');
        if (!set) return p3sDone(made[0].got.bodies, notes, made[0].got.single); return p3sSet(made.map(({ got }) => ({ name: 'Die', bodies: got.bodies, single: got.single })), { notes });
      }
    });

    /* ======================== geodesic domes and spheres (298) ======================== */
    // The ball of radius 1 with a corner on top, cut level at the height low: { V, F, base (the last face) }. Corners close to the cut move onto it
    function p5Geo(freq, low) {
      const M = solidMesh('geo' + freq), V = p5Turn(M.V, hullOf('icosa').V[0]).map(p => p5Unit(p)), near = 0.32 * 1.1 / freq; V.forEach((p, i) => { if (Math.abs(p[2] - low) < near) { const flat = Math.hypot(p[0], p[1]), r = Math.sqrt(1 - low * low); if (flat > 0.2 * r) V[i] = [p[0] * r / flat, p[1] * r / flat, low]; } });
      const F = [], mid = new Map(), rim = new Map(), cross = (a, b) => { const key = Math.min(a, b) + '_' + Math.max(a, b); if (!mid.has(key)) { const t = (low - V[a][2]) / (V[b][2] - V[a][2]); mid.set(key, V.length); const p = SLD.add(V[a], SLD.mul(SLD.sub(V[b], V[a]), t)); p[2] = low; V.push(p); } return mid.get(key); };
      M.F.map(f => (f.idx || f)).forEach(f => {
        const out = []; f.forEach((a, i) => { const b = f[(i + 1) % f.length], over = V[a][2] - low, next = V[b][2] - low; if (over >= 0) out.push(a); if (over * next < 0) out.push(cross(a, b)); });
        if (out.length < 3 || out.every(v => V[v][2] === low)) return; F.push(out); out.forEach((a, i) => { const b = out[(i + 1) % out.length]; if (V[a][2] === low && V[b][2] === low) rim.set(b, a); });
      });
      const ring = []; let v = rim.keys().next().value; do { ring.push(v); v = rim.get(v); } while (v !== ring[0] && v !== undefined && ring.length < 999); F.push(ring);
      const used = new Map(), own = [], faces = F.map(f => f.map(i => { if (!used.has(i)) { used.set(i, own.length); own.push(V[i]); } return used.get(i); })); return { V: own, F: faces, base: faces.length - 1 };
    }
    // The dome as a shell with a window in each triangle, open below
    function p5Shell(S, V, notes) {
      const thin = so3Limit(V), T = Object.assign({}, S, { F: S.F.slice(0, -1), edges: S.edges.filter(e => e.f !== S.base && e.g !== S.base) }), rmin = Math.min(...S.dist.slice(0, -1)), wall = Math.min(0.3 * rmin, Math.max(+V.so_wall || 2, thin)), shell = 1 - wall / rmin, bar = Math.max(+V.so_bar || 4, thin / shell), plan = so3Fields(T, { pat: 'none' }, V, { rim: Math.max(so3Rim(T, bar, bar, 0), 0.05), line: 0, lines: false, skip: -1, full: true });
      const holes = plan.fields.reduce((sum, list) => sum + list.length, 0); if (!holes) return { none: 'With bars this thick no opening is left. Make the solid larger or the bars thinner.' };
      const body = so3Body(T, plan, 0, shell), n = S.V.length, ring = S.F[S.base]; if (!body || !so3Fill(body.pts, [ring, ring.map(v => v + n).reverse()], [0, 0, -1], body.tri, false)) return { none: P3S_FAIL };
      notes.push(`Openings: ${holes}`, 'It is open below.'); return so3Done([{ name: 'Geodesic dome', col: P3D_BODY, pts: body.pts, tri: body.tri }], null, notes);
    }
    P3D_SHEETS['geodesic-dome'] = p5Own('gd', {
      size: 'Diameter (mm)', wide: () => 120, span: [20, 400],
      kinds: P => [['frame', 'Frame of round bars, as the struts'], ['hollow', P.shape === 'dome' ? 'Shell with a window in each triangle, open below' : 'Hollow, with a window in each face'], ['plain', 'Plain solid']],
      settings: P => [Object.assign({}, p5Of('so_bar'), { def: 3 }), p5Of('so_wall')].concat(P.shape === 'dome' ? [] : [{ k: 'p5_low', label: 'Cut off below so that it stands (%)', t: 'range', def: 6, min: 2, max: 45, step: 1, tip: 'How much of the height of the ball is missing below. A larger flat place holds better on the bed.' }]),
      make(P, V, width) {
        const dome = P.shape === 'dome', own = p5Geo(P.freq, dome ? 0 : -(1 - 2 * (+V.p5_low || 6) / 100)), notes = [], S = so3Stand({ own }, width, 0);
        const got = dome && V.kind === 'hollow' ? p5Shell(S, V, notes) : so3Make({ own, pat: 'none' }, V, width); if (got.none) return got;
        got.notes = p5Uniq(got.notes.filter(note => !/^It stands on its largest face/.test(note.text || note)).concat(P.freq > 1 || dome ? ['Near the level cut below, some struts have another length than in the table of the sheet.'] : [])); if (V.kind === 'plain' && !dome) got.notes.push('Below the middle a ball leans out far: turn on supports in the slicer, or cut off more below.');
        return got;
      }
    });

    /* ======================== simple bodies to draw (1003) and planets (1006) ======================== */
    // A ball with a flat foot: foot = its radius
    function p5Ball(r, foot, tol) { const low = -Math.asin(Math.min(0.95, Math.sqrt(1 - (foot / r) ** 2))), n = Math.max(12, Math.ceil((Math.PI / 2 - low) / (2 * Math.acos(1 - Math.min(0.2, tol / r))))), pts = [[0, r * Math.sin(low)]]; for (let i = 0; i <= n; i++) { const t = low + (Math.PI / 2 - low) * i / n; pts.push([i === n ? 0 : r * Math.cos(t), r * Math.sin(t)]); } return p5Lathe(pts, tol); }
    P3D_SHEETS['shading-practice'] = {
      size: 'Height of each body (mm)', wide: () => 50, keep: true, span: [15, 200], kinds: [['all', 'All four bodies'], ['ball', 'Ball'], ['cube', 'Cube'], ['can', 'Cylinder'], ['cone', 'Cone']], settings: [],
      make(P, V, high) {
        const r = high / 2, tol = so3Tol(V), all = { ball: ['Ball', () => p5Ball(r, 0.3 * r, tol)], cube: ['Cube', () => p3sPlate([[0, 0], [high, 0], [high, high], [0, high]], null, 0, high)], can: ['Cylinder', () => p5Lathe([[0, 0], [0.4 * high, 0], [0.4 * high, high], [0, high]], tol)], cone: ['Cone', () => p5Lathe([[0, 0], [0.45 * high, 0], [0, high]], tol)] };
        const list = (V.kind === 'all' ? Object.keys(all) : [V.kind]).map(key => ({ name: all[key][0], col: '#e9e4d8', mesh: all[key][1]() })), notes = ['Printed in white and lit from one side, they show the shadows of the sheet. Matte filament or a coat of white paint shows them best.']; if (V.kind === 'all' || V.kind === 'ball') notes.push('The ball has a small flat place below, so that it stands. Turn on supports under it in the slicer.');
        return p3sSet(list, { notes });
      }
    };
    // km across, as on the sheet, and a colour near that of the planet
    const P5_PLANETS = [['Mercury', 4879, '#9b9188'], ['Venus', 12104, '#d9b777'], ['Earth', 12756, '#4f7fb0'], ['Mars (planet)', 6792, '#b8583a'], ['Jupiter', 142984, '#c9a27a'], ['Saturn', 120536, '#d8c48c'], ['Uranus', 51118, '#9fcfd2'], ['Neptune', 49528, '#4766b5']];
    P3D_SHEETS['solar-scale'] = {
      size: 'Diameter of Jupiter (mm)', wide: () => 86, keep: true, span: [30, 210], kinds: [['halves', 'Half balls, flat below'], ['balls', 'Whole balls with a small flat place']], settings: [],
      make(P, V, wide) {
        const tol = so3Tol(V), thin = so3Limit(V), tiny = [], parts = P5_PLANETS.map(([name, km, col]) => { const r = wide / 2 * km / 142984; if (2 * r < 4) tiny.push(name); return { name, col, mesh: V.kind === 'balls' ? p5Ball(r, Math.max(Math.min(0.25 * r, 8), Math.min(thin, 0.6 * r)), Math.min(tol, r / 20)) : p5Dome(r, tol) }; });
        const notes = [`All planets are to one scale: 1 mm is about ${I18N.num(Math.round(142984 / wide))} km. Saturn has no ring here.`]; if (tiny.length) notes.push('The smallest planets are only a few millimetres wide. They are easily lost, and not for children under 3.'); if (V.kind === 'balls') notes.push('Below the middle a ball leans out far: turn on supports in the slicer, or print half balls.');
        return p3sSet(parts, { notes });
      }
    };

    /* ======================== solids inside each other (plates) ======================== */
    /**
     * Frames cut through the middle, so that every one stands flat on the bed and one fits into the other like bowls.
     * list: [[key of hullOf, radius of the ball round it, in parts of the first] ...]
     */
    function p5Nest(list, V, width) {
      const thin = so3Limit(V), tol = so3Tol(V), notes = [], thick = Math.max(+V.p5_bar || 2.4, 1.25 * thin), play = 0.4, first = width / 2 - thick / 2, colours = ['#c9a227', '#a8503a', '#4d7a8c', '#7a8f4a', '#8a6ba3']; let less = 1, close = 1; const done = [];
      if (thick > +V.p5_bar + 1e-6) notes.push({ text: `The bars were made as thick as the thinnest wall allows: ${so3Num(thick)} mm.`, kind: 'warn' });
      for (const [key, part] of list) {
        const H = hullOf(key), size = SLD.len(H.V[0]); let R = first * part * less;
        // the way up that leaves the least bars almost level in the air
        const best = p5Axes(H).map(up => { const T = p5Turn(H.V, up); let level = 0; so3Shape(T, H.faces.map(face => face.idx), -1).edges.forEach(e => { const lo = Math.min(T[e.a][2], T[e.b][2]), hi = Math.max(T[e.a][2], T[e.b][2]); if (hi < 1e-6 || hi - lo > 0.5 * e.len) return; level += e.len * (lo < 0 ? hi / (hi - lo) : 1); }); return { T, level }; }).sort((one, two) => one.level - two.level)[0];
        let turned = null, segs = null; const F = H.faces.map(face => face.idx), S0 = so3Shape(best.T, F, -1), lines = (T, by) => S0.edges.map(e => [SLD.mul(T[e.a], by), SLD.mul(T[e.b], by)]).filter(line => Math.max(line[0][2], line[1][2]) > -thick);
        const outer = done.length ? done[done.length - 1].segs : null;
        for (let tries = 0; tries < 60; tries++) {
          let far = -1; for (let angle = 0; angle < (outer ? 120 : 1); angle += 2.5) { const co = Math.cos(angle * DEG), si = Math.sin(angle * DEG), T = best.T.map(p => [p[0] * co - p[1] * si, p[0] * si + p[1] * co, p[2]]), own = lines(T, R / size); let near = Infinity; if (outer) for (const one of own) { for (const two of outer) near = Math.min(near, so3Apart(one[0], one[1], two[0], two[1])); if (near <= far) break; } if (near > far) { far = near; turned = T; segs = own; } }
          if (far >= thick + play) break; R *= 0.985; less *= 0.985; close = Math.min(close, less);
        }
        const S = so3Shape(turned.map(p => SLD.mul(p, R / size)), F, -1); if (so3Thickest(S) < thick) return { none: `For bars of ${so3Num(thick)} mm this is too small. It works from a size of ${so3Up(width * thick / so3Thickest(S) * 1.02)} mm, or with thinner bars.` };
        const bars = so3Bars(S, thick / 2, tol), mesh = bars && p3sCut({ pts: bars.pts.flatMap(p => p.map(p3sWhole)), tri: bars.tri }, 0, {}); if (!mesh) return { none: P3S_FAIL };
        done.push({ name: P5_NAMES[key], col: colours[done.length % colours.length], mesh, segs, level: best.level * R / size });
      }
      notes.push('Each frame is cut through the middle, so it stands flat on the bed, and one fits into the other like bowls.'); if (close < 0.999) notes.push(`So that the frames do not touch, the inner ones were made up to ${Math.ceil(100 * (1 - close))}% smaller than the exact size.`);
      notes.push('Bars that lie almost level need supports: tree supports come off most easily.');
      const bodies = done.map(({ name, col, mesh }) => ({ name, col, mesh })); return V.kind === 'apart' ? p3sSet(bodies, { notes }) : p3sDone(bodies, notes, bodies.length > 1 ? p3sJoin(bodies.map(one => one.mesh)) : null);
    }
    const P5_NAMES = { tetra: 'Tetrahedron', cube: 'Cube', octa: 'Octahedron', dodeca: 'Dodecahedron', icosa: 'Icosahedron' };
    // Kepler's order: the ball inside a solid is the ball round the next one
    const p5Kepler = keys => { let r = 1; return keys.map(key => { const out = [key, r]; r *= p5Inner(key) / SLD.len(hullOf(key).V[0]); return out; }); };
    const P5_BAR = Object.assign({}, p5Of('so_bar'), { k: 'p5_bar', def: 2.4, on: () => true, tip: 'How thick the bars along the edges are.' });
    /* ======================== globe, calendar ball, planar head ======================== */
    /**
     * Half a globe, flat below, with lines of latitude and longitude that stand out by deep: { pts, tri }. The ball is a grid of fields; where a line runs, the field
     * lies at R, between the lines at R - deep. Lines are equally wide everywhere, so near the pole they grow together into a cap.
     */
    function p5Globe(R, step, line, deep, tol) {
      const n = Math.round(360 / step), half = line / 2 / R, fine = 2 * Math.acos(1 - Math.min(0.2, tol / R)), last = Math.acos(Math.min(1, line * 1.8 / (R * step * DEG))), rows = [[0, true]], turn = step * DEG;
      // rows: [latitude, is the strip above it a line?]
      const upTo = (from, to, high) => { const parts = Math.max(1, Math.ceil((to - from) / fine)); for (let i = 1; i <= parts; i++) rows.push([from + (to - from) * i / parts, high]); rows[rows.length - parts - 1][1] = high; };
      let at = half; upTo(0, half, true); for (let k = 1; k * turn - half < last; k++) { upTo(at, k * turn - half, false); const end = Math.min(k * turn + half, Math.PI / 2 - 0.01); upTo(k * turn - half, end, true); at = end; } if (at < last) upTo(at, last, false); at = Math.max(at, last); if (Math.PI / 2 - at > 1.5 * fine) upTo(at, Math.PI / 2 - fine, true);
      const inner = Math.max(1, Math.ceil(turn / fine)), cols = inner + 1, pts = [], tri = [], ids = new Map();       // for each meridian: its two sides, and places in the field after it
      const node = (row, col, high) => { const key = row + '_' + col + '_' + high; if (ids.has(key)) return ids.get(key); const [lat] = rows[row], k = Math.floor(col / cols), j = col % cols, side = Math.min(0.45 * turn, half / Math.cos(lat)), lon = k * turn + (j === 0 ? -side : side + (turn - 2 * side) * (j - 1) / inner), r = high ? R : R - deep; pts.push(p3sWhole(r * Math.cos(lat) * Math.cos(lon)), p3sWhole(r * Math.cos(lat) * Math.sin(lon)), p3sWhole(row ? r * Math.sin(lat) : 0)); ids.set(key, pts.length / 3 - 1); return pts.length / 3 - 1; };
      const M = n * cols, high = (row, col) => row < 0 || row >= rows.length - 1 || rows[row][1] || col % cols === 0, quad = (a, b, c, d) => tri.push(a, b, c, a, c, d);
      for (let row = 0; row < rows.length - 1; row++) for (let col = 0; col < M; col++) {
        const next = (col + 1) % M, up = high(row, col); quad(node(row, col, up), node(row, next, up), node(row + 1, next, up), node(row + 1, col, up)); if (up) continue;
        if (high(row, next)) quad(node(row, next, true), node(row + 1, next, true), node(row + 1, next, false), node(row, next, false)); if (high(row, (col + M - 1) % M)) quad(node(row + 1, col, true), node(row, col, true), node(row, col, false), node(row + 1, col, false));
        if (high(row - 1, col)) quad(node(row, col, true), node(row, next, true), node(row, next, false), node(row, col, false)); if (high(row + 1, col)) quad(node(row + 1, next, true), node(row + 1, col, true), node(row + 1, col, false), node(row + 1, next, false));
      }
      pts.push(0, 0, p3sWhole(R), 0, 0, 0); const top = pts.length / 3 - 2; for (let col = 0; col < M; col++) { const next = (col + 1) % M; tri.push(node(rows.length - 1, col, true), node(rows.length - 1, next, true), top, node(0, next, true), node(0, col, true), top + 1); }
      return p3sGood({ pts, tri });
    }
    P3D_SHEETS['globe-gores'] = p5Own('gg', {
      size: 'Diameter of the ball (mm)', keep: true, span: [20, 210], wide: P => { const hit = /shrunk to ([\d.]+) %/.exec(p5Page('globe-gores', P)); return P.globeD * (hit ? +hit[1] / 100 : 1) * p5Grown(P); },
      kinds: [['lines', 'Half globes with raised lines of latitude and longitude'], ['plain', 'Smooth half balls to glue the paper strips on']],
      settings: [{ k: 'p5_line', label: 'Width of the raised lines (mm)', t: 'range', def: 0.9, min: 0.2, max: 4, step: 0.05, on: V => V.kind === 'lines', tip: 'How wide the lines on the globe are.' }, { k: 'p5_deep', label: 'How far the lines stand out (mm)', t: 'range', def: 0.5, min: 0.1, max: 3, step: 0.05, on: V => V.kind === 'lines', tip: 'The fields between the lines lie this much lower. The lines have the full diameter.' }, P5_STAR_SET[1]],
      make(P, V, wide) {
        const R = wide / 2, thin = so3Limit(V), tol = so3Tol(V), line = Math.max(+V.p5_line || 0.9, thin), notes = [], step = +P.goreStep || 15; if (line > +V.p5_line + 1e-6) notes.push({ text: `The lines were made as wide as the thinnest wall allows: ${so3Num(thin)} mm.`, kind: 'warn' });
        if (V.kind === 'lines' && line > 0.4 * R * step * DEG) return { none: 'With lines this wide no field is left between them. Make the solid larger or the lines narrower.' };
        const ball = V.kind === 'lines' ? p5Globe(R, step, line, Math.min(+V.p5_deep || 0.5, 0.2 * R), tol) : p5Dome(R, tol), deep = Math.min(6, 0.4 * R), holes = V.p5_pin ? [p3dCircle(0.5 * R, 0, 1.05), p3dCircle(-0.3 * R, 0, 1.05)] : [], half = ball && (holes.length ? p3sCut(ball, 0.001, { holes, deep }) : ball); if (!half) return { none: P3S_FAIL };
        notes.push('Two equal halves. Glue the flat sides together, with the lines meeting.', 'The halves need no supports.'); if (V.kind === 'plain') notes[0] = 'Two equal halves. Glue them together, then glue the paper strips round the ball.'; if (holes.length) notes.push(`Two holes in each half take pins of 1.75 mm filament, ${Math.floor(2 * deep - 1)} mm long.`);
        return p3sSet([0, 1].map(() => ({ name: 'Half of the globe', col: P3D_BODY, mesh: half })), { notes });
      }
    });
    function p5Dome(r, tol) { const n = Math.max(6, Math.ceil(Math.PI / 2 / (2 * Math.acos(1 - Math.min(0.1, tol / r))))); return p5Lathe([[0, 0]].concat(Array.from({ length: n + 1 }, (_, i) => [i === n ? 0 : r * Math.cos(Math.PI / 2 * i / n), r * Math.sin(Math.PI / 2 * i / n)])), Math.min(tol, r / 20)); }

    P3D_SHEETS['calendar-ball'] = p5Own('cb', {
      size: 'Size of the ball, from side to side (mm)', keep: true, span: [40, 200], wide: P => (P.shape === 'big' ? 100 : 75), kinds: [['names', 'Ball with the names of the months, sunk'], ['inlay', 'Names in a second colour, for two filaments']],
      settings: [{ k: 'p5_deep', label: 'Depth of the names (mm)', t: 'range', def: 0.6, min: 0.2, max: 3, step: 0.05, tip: 'How deep the letters lie. For two filaments this is the thickness of the second colour.' }],
      make(P, V, size) {
        const first = +P.first || 0, words = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat({ fr: 'fr-CA', es: 'es-419' }[V.lang] || 'en-CA', { month: 'short' }).format(new Date(2023, (first + i) % 12, 15)).replace(/\./g, '')).map(word => word.charAt(0).toUpperCase() + word.slice(1));
        const got = p5Die('d12', size, { words, inlay: V.kind === 'inlay', round: 0.025, big: 1, deep: +V.p5_deep || 0.6, tol: so3Tol(V), thin: so3Limit(V) }); if (!got) return { none: P3S_FAIL }; got.bodies[0].name = 'Ball with 12 sides'; if (got.bodies[1]) got.bodies[1].name = 'Names of the months';
        const notes = ['The days would be too small to print, so each side has the name of its month only. Two sides across from each other hold the first and the last month, the second and the last but one, and so on.']; if (P.shape === 'stand') notes.push('The desk stand works better in paper. This is the ball of the same sheet.'); if (got.small) notes.push({ text: 'Some letters are too small for the thinnest wall, so holes in them are filled. Make the ball larger, or the thinnest wall smaller.', kind: 'warn' });
        return p3sDone(got.bodies, notes, got.single);
      }
    });

    // The planes of the sheet and what they need to become a head: skull, back and neck, in the same measures (y down, z to the front, half of it: x to the side)
    const P5_HEAD = { A0: [0, -1, 0], A1: [0.45, -0.87, -0.02], S1: [0.66, -0.45, -0.1], U2: [0.68, 0.1, -0.55], R0: [0, -0.66, -0.75], R1: [0.42, -0.57, -0.7], W0: [0, 0.05, -0.99], W1: [0.43, 0.05, -0.87], X0: [0, 0.66, -0.8], X1: [0.36, 0.66, -0.68], G1: [0.43, 1.12, -0.16], C1: [0.3, 1.3, 0.22], C0: [0, 1.33, 0.3], x0: [0, 2, -0.78], x1: [0.42, 2, -0.66], g1: [0.5, 2, -0.14], c1: [0.34, 2, 0.32], c0: [0, 2, 0.42] };
    const P5_BACK = ['B1 T E1', 'B0 E0 N0', 'F0 F1 A1 A0', 'F1 T S1 A1', 'T Q S1', 'Q U2 S1', 'A0 A1 R1 R0', 'A1 S1 U2 R1', 'R0 R1 W1 W0', 'R1 U2 W1', 'W0 W1 X1 X0', 'W1 U2 Q X1', 'Q J G1 X1', 'J J2 C1 G1', 'J2 K1 C1', 'K1 K0 C0 C1', 'X0 X1 x1 x0', 'X1 G1 g1 x1', 'G1 C1 c1 g1', 'C1 C0 c0 c1', 'x0 x1 g1 c1 c0'].map(row => row.split(' '));
    function p5Head(high) {
      const { PL, PLANES } = figureHeadPlanes(), at = Object.assign({}, PL, P5_HEAD), V = [], ids = new Map(), by = high / 3, tris = [], put = (name, side) => { const p = at[name], key = (p[0] ? side : 0) + name; if (!ids.has(key)) { ids.set(key, V.length); V.push([side * p[0] * by, -p[2] * by, (2 - p[1]) * by]); } return ids.get(key); };
      [1, -1].forEach(side => PLANES.concat(P5_BACK).forEach(plane => { const ring = plane.map(name => put(name, side)); for (let i = 1; i + 1 < ring.length; i++) tris.push([ring[0], ring[i], ring[i + 1]]); }));
      // all the same way round, then outwards
      const ways = new Map(); tris.forEach((tri, i) => tri.forEach((v, j) => { const w = tri[(j + 1) % 3], key = Math.min(v, w) + '_' + Math.max(v, w); if (!ways.has(key)) ways.set(key, []); ways.get(key).push(i); })); const seen = new Set([0]), todo = [0];
      while (todo.length) { const i = todo.pop(), tri = tris[i]; tri.forEach((v, j) => { const w = tri[(j + 1) % 3]; ways.get(Math.min(v, w) + '_' + Math.max(v, w)).forEach(k => { if (seen.has(k)) return; seen.add(k); todo.push(k); const other = tris[k]; if (other.some((p, q) => p === v && other[(q + 1) % 3] === w)) other.reverse(); }); }); }
      if (tris.reduce((sum, [a, b, c]) => sum + SLD.dot(V[a], SLD.cross(V[b], V[c])), 0) < 0) tris.forEach(tri => tri.reverse()); return p3sGood({ pts: V.flatMap(p => p.map(p3sWhole)), tri: tris.flat() });
    }
    P3D_SHEETS['head-planes'] = p5Own('hp', {
      size: 'Height of the head with its neck (mm)', keep: true, span: [30, 210], wide: () => 120, kinds: [['whole', 'In one piece, standing on its neck'], ['halves', 'Two halves to glue together, printed lying down']], settings: [P5_STAR_SET[1]],
      make(P, V, high) {
        const head = p5Head(high), notes = ['The planes of the face are those of the sheet. The back of the head and the neck are added, so that it stands.', 'Under a lamp each plane has its own tone, as in the planar heads of art schools. White or grey matte filament shows it best.']; if (!head) return { none: P3S_FAIL };
        if (V.kind !== 'halves') return p3sDone([{ name: 'Head', col: '#d8d3c8', mesh: head }], notes.concat('The chin and the nose need supports: tree supports come off most easily.'));
        // the cut runs through the middle of the face: x becomes the height
        const lying = { pts: head.pts.map((_, i) => { const v = i - i % 3; return i % 3 === 0 ? head.pts[v + 1] : i % 3 === 1 ? head.pts[v + 2] : head.pts[v]; }), tri: head.tri }, by = high / 3, holes = V.p5_pin && by > 12 ? [[0.1 * by, 1.9 * by], [0.35 * by, 0.6 * by]].map(p => p3dCircle(p[0], p[1], 1.05)) : [], deep = Math.min(6, 0.25 * by);
        const parts = [false, true].map(under => ({ name: 'Half of the head', col: '#d8d3c8', mesh: p3sCut(lying, 0, { under, holes, deep }) })); if (holes.length) notes.push(`Two holes in each half take pins of 1.75 mm filament, ${Math.floor(2 * deep - 1)} mm long.`); return p3sSet(parts, { notes: notes.concat('The halves need no supports.') });
      }
    });

    /* ======================== eight balls, and a ring with crossing waves (plates) ======================== */
    // Eight balls of radius 1 round the corners of a cube whose edges are 2 side long. Seen from the middle each eighth of space belongs to one ball: so the seams are exact
    function p5Egg(side, m) {
      const V = [], F = [], ids = new Map(); for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
        const at = (a, b) => { const c = m - a - b, d = p5Unit([a * a + 0.6 * a * m, b * b + 0.6 * b * m, c * c + 0.6 * c * m]), key = [a && sx * a, b && sy * b, c && sz * c].join('_'); if (ids.has(key)) return ids.get(key); const along = side * (d[0] + d[1] + d[2]), far = along + Math.sqrt(Math.max(0, along * along - 3 * side * side + 1)); ids.set(key, V.length); V.push([sx * d[0] * far, sy * d[1] * far, sz * d[2] * far].map((v, i) => ([a, b, c][i] ? v : 0))); return V.length - 1; }, flip = sx * sy * sz < 0;
        for (let a = 0; a < m; a++) for (let b = 0; a + b < m; b++) { const one = [at(a, b), at(a + 1, b), at(a, b + 1)]; F.push(flip ? one.reverse() : one); if (a + b + 1 < m) { const two = [at(a + 1, b), at(a + 1, b + 1), at(a, b + 1)]; F.push(flip ? two.reverse() : two); } }
      }
      return { V, F };
    }
    function p5EggMake(V, wide) {
      const side = Math.sqrt(3 / 8), r = wide / 2 / (side + 1), m = Math.max(12, Math.min(90, Math.ceil(1.9 / Math.acos(1 - Math.min(0.2, so3Tol(V) / r))))), egg = p5Egg(side, m), body = p3sGood({ pts: egg.V.flatMap(p => p.map(v => p3sWhole(v * r))), tri: egg.F.flat() }); if (!body) return { none: P3S_FAIL };
      const notes = ['Eight equal balls round the corners of a cube. Seen along its long diagonal they give the seven circles of the plate.'];
      if (V.kind === 'whole') return p3sDone([{ name: 'Egg of Life', col: P3D_BODY, mesh: p3sCut(body, -(wide / 2) + 0.08 * r, {}) }], notes.concat('It stands on four small flat places. Turn on supports in the slicer.'));
      const deep = 5, holes = V.p5_pin && r > 12 ? [[1, 1], [-1, 1], [-1, -1]].map(p => p3dCircle(p[0] * side * r, p[1] * side * r, 1.05)) : [], half = p3sCut(body, 0, { holes, deep }), back = p3sCut(body, 0, { under: true, holes, deep }); if (holes.length) notes.push(`Three holes in each half take pins of 1.75 mm filament, ${2 * deep - 1} mm long.`);
      return p3sSet([half, back].map(mesh => ({ name: 'Four of the eight balls', col: P3D_BODY, mesh })), { notes: notes.concat('Two halves, cut through the middle. Glue the flat sides together.', 'The halves need no supports.') });
    }
    // A ring in the measures of the plate (0.72 to 0.48) with its n circles as raised lines: from above each runs from the hole to the outer edge and back, as drawn
    function p5TorusMake(P, V, wide) {
      const R = wide / 2 * 0.6, r = wide / 2 * 0.4, deep = Math.min(+V.p5_wave || 1.5, 0.25 * r), tol = so3Tol(V), n = P.waves, around = n * Math.max(10, Math.min(24, Math.ceil(TAU * (R + r) / n / Math.max(0.5, Math.sqrt(8 * tol * 4))))), over = n * Math.max(8, Math.min(16, Math.ceil(TAU * r / n / Math.max(0.5, Math.sqrt(8 * tol * 4))))), pts = [], tri = [];
      const half = Math.round(over / 2) * 2, line = a => (0.5 + 0.5 * Math.cos(n * a)) ** 3, shift = Array.from({ length: half }, (_, j) => { const far = R + r * Math.cos(TAU * j / half); return Math.acos(Math.max(-1, Math.min(1, (far * far + R * R - r * r) / (2 * far * R)))); }); for (let i = 0; i < around; i++) for (let j = 0; j < half; j++) { const u = TAU * i / around, v = TAU * j / half, q = r - deep * (1 - Math.max(line(u - TAU / 4 + shift[j]), line(u - TAU / 4 - shift[j]))), flat = R + q * Math.cos(v); pts.push(p3sWhole(flat * Math.cos(u)), p3sWhole(flat * Math.sin(u)), j % (half / 2) ? p3sWhole(q * Math.sin(v)) : 0); }
      for (let i = 0; i < around; i++) for (let j = 0; j < half; j++) { const a = i * half + j, b = (i + 1) % around * half + j, c = (i + 1) % around * half + (j + 1) % half, d = i * half + (j + 1) % half; tri.push(a, b, c, a, c, d); }
      const body = p3sGood({ pts, tri }), notes = [`The ${n} circles of the plate run over the ring as raised lines. Seen from above they are the circles that you draw.`]; if (!body) return { none: P3S_FAIL };
      if (V.kind === 'whole') return p3sDone([{ name: 'Ring with raised circles', col: P3D_BODY, mesh: p3sCut(body, -r + 0.1 * r + deep, {}) }], notes.concat('A little is cut off below, so that it stands. Below the middle it leans out far: turn on supports in the slicer.'));
      const part = p3sCut(body, 0, {}); return p3sSet([0, 1].map(() => ({ name: 'Half of the ring', col: P3D_BODY, mesh: part })), { notes: notes.concat('Two equal halves, cut level through the middle. Glue the flat sides together.', 'The halves need no supports.') });
    }
    const P5_WAVE = [{ k: 'p5_wave', label: 'How far the lines stand out (mm)', t: 'range', def: 1.5, min: 0.2, max: 10, step: 0.1, tip: 'How far the circles stand out above the fields between them.' }], P5_WHOLE = [['halves', 'Two halves to glue together'], ['whole', 'In one piece, with supports']];

    // The plates: what each variation shows. solid: a solid for so3Make; star: of P5_STARS; nest: frames inside each other
    const p5Plate = list => p5Own('pt', {
      plate: true, params: v => list[v] || list[0], size: 'Largest measure (mm)', wide: P => (P.nest ? 150 : 100),
      kinds: P => (P.egg || P.waves ? P5_WHOLE : P.nest ? [['apart', 'Half frames side by side'], ['inside', 'Half frames, already inside each other']] : P.star ? P5_STAR_WAYS : P3D_REAL['solids'].kinds.filter(one => one[0] !== 'raised' && one[0] !== 'colours').concat(P5_WAYS.slice(3)).sort((one, two) => (two[0] === P.first) - (one[0] === P.first))),
      settings: P => (P.waves ? P5_WAVE : P.egg ? [P5_STAR_SET[1]] : P.nest ? [P5_BAR] : P.star ? P5_STAR_SET : P5_HOW),
      make(P, V, width) {
        if (P.egg) return p5EggMake(V, width); if (P.waves) return p5TorusMake(P, V, width); if (P.nest) return p5Nest(P.nest, V, width); if (!P.star) return so3Make(P, V, width);
        const star = P5_STARS[P.star], tip = SLD.len(p5Tip(hullOf(star.core), hullOf(star.core).faces[0], star.long)); return p5StarMake([P.star], V, width / 2 / tip);
      }
    });
    const p5One = (solid, first) => ({ solid, cut: 0, pat: 'none', colour: 'both', edge: 30, first: first || 'plain' });
    P3D_REAL['platonic-tetrahedron'] = p5Plate([{ star: 'stella' }, p5One('tetra'), { star: 'stella' }]);
    P3D_REAL['platonic-cube-octa'] = p5Plate([{ nest: [['cube', 1], ['octa', 1 / Math.sqrt(3)]] }, p5One('cube', 'frame'), p5One('cubocta')]);
    P3D_REAL['platonic-dodecahedron'] = p5Plate([p5One('dodeca'), p5One('dodeca'), { star: 'ssd' }]);
    P3D_REAL['platonic-icosahedron'] = p5Plate([p5One('icosa')]);
    P3D_REAL['archimedean-solids'] = p5Plate(['cubocta', 'tocta', 'icosidodeca'].map(id => p5One(id)));
    P3D_REAL['kepler-solids'] = p5Plate([{ nest: p5Kepler(['cube', 'tetra']) }, { nest: p5Kepler(['dodeca', 'icosa', 'octa']) }, { nest: p5Kepler(['cube', 'tetra', 'dodeca', 'icosa', 'octa']) }]);
    // the cube and the octahedron in it, the star of two tetrahedra, the dodecahedron with the icosahedron in it: the solids whose outlines are found in Metatron's Cube
    P3D_REAL['metatrons-cube'] = p5Plate([{ nest: [['cube', 1], ['octa', 1 / Math.sqrt(3)]] }, { star: 'stella' }, { nest: p5Kepler(['dodeca', 'icosa']) }]);
    P3D_REAL['egg-of-life'] = p5Plate([{ egg: true }]);
    P3D_REAL['torus-vortex'] = p5Plate([{ waves: 24 }, { waves: 36 }, { waves: 12 }]);

    // One solid of the window "Turn the solid in 3D", as the thing that the window 3D print shows
    const P5_VIEW = p5Own('sv', { size: 'Largest measure (mm)', wide: () => null, kinds: P5_WAYS, settings: P5_HOW, make: (P, V, width) => p5Solids([{ name: 'The solid', own: P.own, width }], V) });
    function p5View(key, name) {
      const freq = +(/^geo(\d)$/.exec(key) || [])[1] || 0, R = freq ? P3D_SHEETS['geodesic-dome'] : P5_VIEW; if (key === 'globe') return { R: P3D_SHEETS['globe-gores'], key: 'solid-' + key, sheet: { name }, lang: I18N.lang, params: () => Object.assign(templateDefaults(TEMPLATES.find(one => one.id === 'globe-gores')), { globeD: 80 }) };
      return { R, key: 'solid-' + key, sheet: { name }, lang: I18N.lang, params: () => (freq ? { freq, shape: 'sphere' } : { own: p5Hull(key) }) };
    }
