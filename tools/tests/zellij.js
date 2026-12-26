// The zellij composer (v11-gen-zellij.js) fits exactly, and the lattice screens (v11-gen-lattice.js) hold together
module.exports = ({ run, need, near, print }) => {
  const { ZJ, state, jlScreen, jlCheck, makeFaces, makeCapture, makeGroups } = run('({ ZJ, state, jlScreen, jlCheck, makeFaces, makeCapture, makeGroups })');
  const areaOf = pts => { let sum = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(sum) / 2; };
  const inside = (p, pts) => { let hit = false; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1])) hit = !hit; }); return hit; };
  const random = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647, sum = list => list.reduce((a, b) => a + b, 0);
  run(`state.viewW = 900; state.viewH = 600; state.tileCount = 1; state.mode = 'generators'; state.generators.stepIndex = 4; state.illumination = 'none';`);
  const use = (id, set) => run(`(() => { state.generators.activeId = '${id}'; state.generators.ext['${id}'] = Object.assign(ctlDefaults(GX['${id}'].params), ${JSON.stringify(set || {})}); ZJ_PAST.length = 0; })()`);
  const said = () => run(`(() => { renderGeneratorsLab(new VectorRecorder(), 0, 0, 4); return GEN_CACHE.gxNote; })()`);   // the note under the drawing
  const P = id => run(`gxParams('${id}')`);

  /* ======== zellij ======== */
  // The corners are whole numbers, so "the same corner" is exact. What must hold for any patch without a gap or an overlap
  function exact(what, patch) {
    const corners = new Set(), sides = new Map(); let open = 0, wrong = 0;
    patch.tiles.forEach(t => {
      t.v.forEach((v, i) => {
        const w = t.v[(i + 1) % t.v.length], step = w.map((x, k) => x - v[k]).join(), name = t.k[i] + '|' + t.k[(i + 1) % t.k.length];
        if (!patch.F.pow.some(z => z.join() === step)) open++;                     // each side is one whole step in one of the M directions, the last one too
        if (v.some(x => !Number.isInteger(x)) || sides.has(name)) wrong++;         // a side is used once in each direction
        corners.add(t.k[i]); sides.set(name, 1);
      });
    });
    need(`${what}: every tile closes, all sides 1`, !open, `${open} sides do not`); need(`${what}: no side used twice`, !wrong, `${wrong}`);
    let lines = 0; sides.forEach((n, name) => { const [a, b] = name.split('|'); if (!sides.has(b + '|' + a) || a < b) lines++; });
    need(`${what}: V - E + F = 1, one patch without holes`, corners.size - lines + patch.tiles.length === 1, `${corners.size} - ${lines} + ${patch.tiles.length}`);
    const outline = patch.look().loops; need(`${what}: one outline`, outline.length === 1, `${outline.length}`);
    near(`${what}: the tiles together are the area of the outline`, sum(patch.tiles.map(t => areaOf(t.xy))), areaOf(outline[0].pts), 1e-9 * patch.tiles.length);
    const all = new Set(patch.tiles.map(t => t.k.slice().sort().join(';')));
    need(`${what}: turned and mirrored onto itself`, patch.orbits.every(o => o.set.length === patch.n || o.set.length === 2 * patch.n || o.set[0].id === '*') && patch.tiles.every(t => patch.copies(t).every(c => all.has(c.k.slice().sort().join(';')))));
    const rnd = random(11), pts = outline[0].pts, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); let bad = 0;
    for (let i = 0; i < 300; i++) { const p = [x0 + (x1 - x0) * rnd(), y0 + (y1 - y0) * rnd()], hits = patch.tiles.filter(t => inside(p, t.xy)).length; if (hits !== (inside(p, pts) ? 1 : 0)) bad++; }
    need(`${what}: each place lies in one tile`, !bad, `${bad} of 300 do not`);
  }
  let patches = 0, offers = 0, laid = 0;
  for (const star of Object.keys(ZJ.STARS)) for (const seed of [1, 5, 9]) {
    use('zellij', { star, seed, grow: 5 }); const S = run(`zjPatch(gxParams('zellij'))`), text = ZJ.codes(S.patch); patches++; laid += S.patch.tiles.length;
    exact(`star ${star}, choice ${seed}`, S.patch); need(`star ${star}, choice ${seed}: grows`, S.patch.orbits.length > 4, `${S.patch.orbits.length}`);
    // the saved letters give the same patch
    use('zellij', { star, tiles: text, grow: 0 }); const T2 = run(`zjPatch(gxParams('zellij'))`);
    need(`star ${star}, choice ${seed}: saved and opened`, !T2.lost && T2.patch.tiles.map(t => t.k.join(';')).join('/') === S.patch.tiles.map(t => t.k.join(';')).join('/'));
  }
  // everything that is offered really fits: laid, looked at, taken away again
  for (const [star, fine] of [['8', false], ['8s', true], ['16', false], ['24', false], ['12', false], ['10', false], ['6', false]]) for (const grow of [0, 2]) {
    const patch = new ZJ.Patch(star, fine); if (grow) patch.grow(grow, random(5), 0.7, 400); patch.look();
    patch.spots().slice(0, 4).forEach((s, i) => patch.fits(s.e, true).forEach(f => {
      offers++; patch.add(f.set); const outs = patch.look().loops, holes = outs.filter(l => l.area > 0);
      near(`offer ${f.shape.id} at place ${i + 1} of star ${star}`, sum(patch.tiles.map(t => areaOf(t.xy))), -sum(outs.map(l => l.area)), 1e-9);
      if (holes.length) { const n = patch.orbits.length; need(`offer ${f.shape.id} at place ${i + 1} of star ${star}: its gaps can be closed`, patch.close({ left: 80 }, true) && !patch.look().loops.some(l => l.area > 0)); while (patch.orbits.length > n) patch.undo(); }
      patch.undo();
    }));
  }
  // what must be refused: the same tile twice, a tile shifted along a side, one through another
  { const patch = new ZJ.Patch('8'), tile = patch.fits(patch.spots()[0].e, false)[0].set[0], moved = (dx, dy) => { const t = Object.assign({}, tile, { xy: tile.xy.map(p => [p[0] + dx, p[1] + dy]), k: tile.k.map(k => k + 'm'), near: tile.near.map(p => [p[0] + dx, p[1] + dy]), c: [tile.c[0] + dx, tile.c[1] + dy] }); t.has = new Set(t.k); return t; };
    need('refused: the same tile twice', ZJ.clash(tile, tile)); need('refused: shifted', ZJ.clash(tile, moved(0.3, 0.1))); need('refused: a slit between', ZJ.clash(tile, moved(2.6, 0))); need('allowed: far away', !ZJ.clash(tile, moved(9, 0))); }

  // the drawing: each tile a closed piece of its own
  const pieces = set => { use('zellij', set); const cap = makeCapture(), faces = makeFaces(cap.lines, { frame: cap.clip, fills: cap.fills }); return { cap, faces, S: run(`zjPatch(gxParams('zellij'))`), note: said() }; };
  let D = pieces({ joint: 0 }); need('drawing without joints: a face for each tile', D.faces.length === D.S.patch.tiles.length, `${D.faces.length} faces, ${D.S.patch.tiles.length} tiles`);
  need('drawing without joints: as many sizes as shapes', makeGroups(D.faces).length === new Set(D.S.patch.tiles.map(t => (t.id === '*' ? 'k' : t.id))).size, `${makeGroups(D.faces).length}`);
  need('drawing: coloured', D.faces.every(f => f.col));
  D = pieces({ joint: 0.8 }); need('drawing with joints: a closed line for each tile', D.cap.lines.length === D.S.patch.tiles.length && D.cap.lines.every(l => l.closed), `${D.cap.lines.length}`);
  need('drawing with joints: the tiles stay apart', D.faces.length === D.S.patch.tiles.length && D.faces.every(f => !f.holes.length), `${D.faces.length}`);
  const told = [...D.note.matchAll(/: (\d+)(?=[;.])/g)].map(m => +m[1]); need('the note counts every tile', sum(told) === D.S.patch.tiles.length, `${told} of ${D.S.patch.tiles.length}`);
  run('state.viewW = 350'); need('a small screen: a short note while laying', said().length < 160 && /mm\.$/.test(said()), said()); use('zellij', { aid: false }); need('a small screen: the counts without the pale tiles', /: \d+; /.test(said())); run('state.viewW = 900');
  for (const [cut, area] of [['circle', Math.PI * 2025], ['square', 81 * 81], ['octagon', 8 * 2025 * (Math.SQRT2 - 1)]]) {
    D = pieces({ cut, joint: 0 }); near(`cut to a ${cut}: full to the edge`, sum(D.faces.map(f => f.area)), area, cut === 'circle' ? 10 : 0.5);
    need(`cut to a ${cut}: nothing outside`, D.cap.box.x1 <= 45.01 && D.cap.box.y1 <= 45.01, JSON.stringify(D.cap.box));
  }
  D = pieces({ side: 4 }); near('side of a tile as asked', Math.hypot(...[0, 1].map(k => { const V = run(`zjView(gxParams('zellij'), zjPatch(gxParams('zellij')), 45)`), t = D.S.patch.tiles[3]; return V.to(t.xy[1])[k] - V.to(t.xy[0])[k]; })), 4, 1e-9);

  // laying by hand: with the buttons, and by tapping
  use('zellij', { grow: 0 }); const act = what => run(`Object.assign(state.generators.ext.zellij, ZJ_DO.${what}(gxParams('zellij')))`), count = () => run(`zjPatch(gxParams('zellij')).patch.tiles.length`);
  need('begins with the star', count() === 1); act('lay'); const one = count(), first = P('zellij').tiles; need('a button lays a set', one === 9 || one === 17, `${one}`);
  act('swap'); need('another shape in the same place', P('zellij').tiles !== first && P('zellij').tiles.length === 4, P('zellij').tiles); act('undo'); need('undo the change', P('zellij').tiles === first); act('lay'); need('a second set', count() > one); act('undo'); act('undo'); need('undone to the star', count() === 1);
  act('lay'); act('lay'); act('clear'); need('cleared', count() === 1); act('undo'); need('clearing undone', P('zellij').tiles.length === 8);
  use('zellij', { grow: 3 }); const grown = count(); act('lay'); need('the rings that grew become own tiles', P('zellij').grow === 0 && count() > grown);
  // tap: a point beside the edge chooses the place, a point in the pale tile lays it; on a tile it colours
  use('zellij', { grow: 1 }); const tap = p => run(`GX.zellij.pointer.down(${JSON.stringify(p)}, gxParams('zellij'), {})`), size = count();
  const ghost = () => run(`(() => { const p = gxParams('zellij'), n = zjNow(p), V = zjView(p, n.S, 45), f = n.list[n.pick]; return f.set.map(t => V.to([(t.xy[0][0] + t.xy[2][0]) / 2 * 0.2 + t.c[0] * 0.8, (t.xy[0][1] + t.xy[2][1]) / 2 * 0.2 + t.c[1] * 0.8])); })()`);
  tap(ghost()[3]); need('a tap on a pale tile lays the set', count() > size && P('zellij').grow === 0, `${count()} after ${size}`);
  const spots = run(`zjNow(gxParams('zellij')).S.spots.length`), far = run(`(() => { const p = gxParams('zellij'), n = zjNow(p), V = zjView(p, n.S, 45), s = n.S.spots[n.S.spots.length - 1].e, m = [(s.A[0] + s.B[0]) / 2 + (s.B[1] - s.A[1]) * 0.05, (s.A[1] + s.B[1]) / 2 - (s.B[0] - s.A[0]) * 0.05]; return V.to(m); })()`);
  if (spots > 1) { const was = count(); tap(far); need('a tap beside the edge chooses the place', P('zellij').spot > 1 || count() > was, `place ${P('zellij').spot} of ${spots}`); }
  run(`Object.assign(state.generators.ext.zellij, { tap: 'dye', next: 'r' })`); tap([0, 0]); need('a tap colours the star', P('zellij').dye[0] === 'r', P('zellij').dye); act('undo'); need('colour undone', P('zellij').dye === '');
  tap([0, 0]);
  need('a link brings tiles and colours back', run(`(() => { const was = JSON.stringify([gxParams('zellij').tiles, gxParams('zellij').dye]), link = '#a=' + shareLink().split('#a=')[1]; state.generators.ext.zellij = ctlDefaults(GX.zellij.params); openLinkSettings(link); return JSON.stringify([gxParams('zellij').tiles, gxParams('zellij').dye]) === was && gxParams('zellij').tiles.length > 0; })()`));
  use('zellij', { star: '24', tiles: 'o000k001', grow: 2 }); need('tiles of another star are left out and said so', run(`zjPatch(gxParams('zellij')).lost`) === 2 && /left out: 2/.test(said()), said());
  use('zellij');
  print(`zellij: ${patches} patches with ${laid} tiles without gap or overlap, ${offers} offered sets tried`);

  /* ======== lattice screens ======== */
  // The panel painted on a net of small squares, then filled from one corner: does the colour reach all of it?
  function flood(S, fine) {
    const outer = S.panel.pts, xs = outer.map(p => p[0]), ys = outer.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), nx = Math.ceil((Math.max(...xs) - x0) / fine), ny = Math.ceil((Math.max(...ys) - y0) / fine), solid = new Uint8Array(nx * ny);
    const paint = (ring, value) => { for (let j = 0; j < ny; j++) { const y = y0 + (j + 0.5) * fine, hits = []; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; if ((a[1] > y) !== (b[1] > y)) hits.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); }); hits.sort((a, b) => a - b); for (let h = 0; h + 1 < hits.length; h += 2) for (let i = Math.max(0, Math.ceil((hits[h] - x0) / fine - 0.5)); i < nx && x0 + (i + 0.5) * fine < hits[h + 1]; i++) solid[j * nx + i] = value; } };
    paint(outer, 1); S.holes.forEach(ring => paint(ring, 0));
    let all = 0, got = 0; solid.forEach(v => { all += v; }); const todo = [solid.indexOf(1)]; solid[todo[0]] = 2;
    // squares that touch at a corner count as joined: a sharp point of a bar is thinner than a square. Openings are several squares wide
    while (todo.length) { const at = todo.pop(), i = at % nx, j = (at - i) / nx; got++; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const u = i + dx, v = j + dy; if (u >= 0 && v >= 0 && u < nx && v < ny && solid[v * nx + u] === 1) { solid[v * nx + u] = 2; todo.push(v * nx + u); } } }
    return { all, got, area: all * fine * fine };
  }
  let screens = 0, worst = [Infinity, ''];
  const screen = (set, name) => {
    use('lattice-screen', set); const p = P('lattice-screen'), S = jlScreen(p, 45), what = 'screen ' + (name || JSON.stringify(set)); screens++;
    if (S.fail) { need(what, false, S.fail); return S; }
    need(`${what}: one piece by its own check`, S.check.one && !S.loose);
    const fine = Math.min(0.25, p.bar / 4), f = flood(S, fine); need(`${what}: one piece by painting`, f.got === f.all, `${f.got} of ${f.all} squares reached`);
    const rest = areaOf(S.panel.pts) - sum(S.holes.map(areaOf)); near(`${what}: area`, f.area, rest, rest * 0.03);
    need(`${what}: no bar under its width`, S.check.thin >= p.bar - 0.02, `${S.check.thin} for ${p.bar}`); if (S.check.thin - p.bar < worst[0]) worst = [S.check.thin - p.bar, what];
    need(`${what}: something is open`, S.check.open > 0.05 && S.check.open < 0.95, `${S.check.open}`);
    return S;
  };
  const nets = run('Object.keys(JL_NETS)'), shapes = ['rect', 'round', 'pointed', 'octagon', 'circle'];
  nets.forEach((net, i) => { screen({ net, shape: shapes[i % 5] }); screen({ net, shape: shapes[(i + 2) % 5], bars: 'turned', bar: 1, cell: 14, round: 0, wide: 130 }); screen({ net, cell: 24, inner: true, bar: 1, shift: i % 2 === 1, turn: i * 7 }); });
  run('Object.keys(ISLAMIC.TILINGS)').forEach((tiling, i) => [false, true].forEach(dual => { screen({ net: 'stars', tiling, dual, cell: 24, bar: 0.8, angle: 45 + 3 * i, round: 0.1 }); screen({ net: 'tiles', tiling, dual, cell: 20, bar: 0.8, bars: i % 2 ? 'turned' : 'flat' }); }));
  run(`GX['lattice-screen'].params.find(p => p.k === '_pReadyscreens').presets.map(p => [p.label, p.set])`).forEach(([label, set]) => screen(set, label));
  // low pointed arches, second rings beside a slanting frame, slits, and what else once went wrong
  [100, 135, 165, 200].forEach(wide => { screen({ shape: 'pointed', wide, net: 'diag', bars: 'turned', bar: 0.7, turn: 24 }); screen({ shape: 'pointed', wide, net: 'octa', cell: 18.5, bar: 2.5, frame: 9, inner: true }); screen({ shape: 'round', wide }); });
  for (const shape of shapes) for (let wide = 30; wide <= 200; wide += 10) { const pts = run(`jlPanel({ shape: '${shape}', wide: ${wide} }, 45).pts`), turns = pts.map((p, i) => { const q = pts[(i + 1) % pts.length], r = pts[(i + 2) % pts.length]; return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]); }), ys = pts.map(p => p[1]), xs = pts.map(p => p[0]);
    need(`panel ${shape} ${wide} %: no hollow and no crossing`, turns.every(t => t > -1e-9) || turns.every(t => t < 1e-9)); near(`panel ${shape} ${wide} %: size`, Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), 90, 0.05); }
  { const slit = (ring, least) => run(`jlSlit(${JSON.stringify(ring)}, ${least})`), box = [[0, 0], [10, 0], [10, 2], [0, 2]], ell = [[0, 0], [10, 0], [10, 1], [3, 1], [3, 3], [0, 3]];
    need('slit: a strip of 2 mm', slit(box, 2.1) && !slit(box, 1.9)); need('slit: a hook is as wide as its wide end', !slit(ell, 2.5) && slit(ell, 3.2)); }
  // struts for what would fall out
  const T3 = screen({ net: 'octa', cell: 26, inner: true }); need('second rings are loose and get struts', T3.parts > 0 && T3.ties.length >= 3 * T3.parts, `${T3.parts} parts, ${T3.ties.length} struts`);
  // the check itself finds what is wrong
  const sq = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], big = sq(-20, -20, 20, 20);
  let C = jlCheck(big, [sq(-10, -10, -1, 10), sq(1, -10, 10, 10)], 1); need('check: two openings', C.one && Math.abs(C.thin - 2) < 1e-9, JSON.stringify(C));
  C = jlCheck(big, [sq(-10, -10, 10, 10), sq(-5, -5, 5, 5)], 1); need('check: a loose square inside an opening', !C.one); C = jlCheck(big, [sq(-10, -10, 2, 10), sq(1, -10, 10, 10)], 1); need('check: openings that run together', !C.one); C = jlCheck(big, [sq(-10, -10, 25, 10)], 1); need('check: an opening through the edge', !C.one);
  C = jlCheck(big, [sq(-19, -10, -9, 10), sq(9, -10, 18, 10)], 1); near('check: the edge counts', C.thin, 1, 1e-9);
  // the drawing: the panel as one piece with holes, and each opening a piece; the longest side as large as the page
  for (const set of [{}, { net: 'diag', bars: 'turned', cell: 9, bar: 1 }, { net: 'flower', shape: 'round' }]) {
    use('lattice-screen', set); const cap = makeCapture(), faces = makeFaces(cap.lines, { fills: cap.fills }), S = jlScreen(P('lattice-screen'), 45), panel = faces.filter(f => f.holes.length);
    need(`drawn screen ${JSON.stringify(set)}: closed outlines only`, cap.lines.every(l => l.closed) && cap.lines.length === S.holes.length + 1);
    need(`drawn screen ${JSON.stringify(set)}: one solid piece`, panel.length === 1 && panel[0].holes.length === S.holes.length && faces.length === S.holes.length + 1, `${panel.length} pieces, ${faces.length} faces, ${S.holes.length} openings`);
    need(`drawn screen ${JSON.stringify(set)}: only the bars are coloured`, faces.every(f => (f === panel[0]) === (f.col === '#a8713d')), [...new Set(faces.map(f => f.col))].join());
    near(`drawn screen ${JSON.stringify(set)}: size`, cap.box.h, 90, 1e-6);
  }
  use('lattice-screen', { bar: 6, cell: 5 }); need('bars that leave no opening are refused in words', /leave no opening/.test(said()), said());
  use('lattice-screen', { frame: 20, wide: 30 }); need('a frame that leaves no room is refused in words', /no room/.test(said()), said());
  use('lattice-screen'); run(`state.mode = 'guided'; state.generators.activeId = 'spirals';`);
  // a loose piece is seen by the painting too
  { const S = { panel: { pts: big }, holes: [[...sq(-10, -10, 10, 10), [-10, -10], [-5, -5], [-5, 5], [5, 5], [5, -5], [-5, -5]]] }, f = flood(S, 0.25); need('painting: finds a loose square', f.all - f.got === 1600, `${f.all - f.got}`); }
  print(`lattice screens: ${screens} screens in one piece, by the tool's check and by painting; the thinnest place is ${worst[0].toFixed(3)} mm from the bar width (${worst[1]})`);
};
