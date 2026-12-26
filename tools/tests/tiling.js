// Build your own tiling, and an own contact angle for each shape (src/js/v11-gen-tiling.js, and the generator hankin)
module.exports = ({ run, need, near, print }) => {
  const id = 'build-tiling', fresh = set => run(`state.mode = 'generators'; state.tileCount = 1; state.generators.activeId = '${id}'; state.generators.stepIndex = 4; state.generators.ext['${id}'] = Object.assign(ctlDefaults(GX['${id}'].params), ${JSON.stringify(set || {})}); TIL.undo.length = TIL.redo.length = 0;`);
  const now = () => run(`gxParams('${id}')`), solve = () => run(`tilSolve(gxParams('${id}'))`), U = 27720;

  /* ---- the ready sets ---- */
  const starts = run('TIL_STARTS'), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  let slow = [0, ''];
  for (const start of starts) {
    fresh(Object.assign({}, run('TIL_START'), start.set));
    const S = solve(), names = start.set.tiles.split(','), filled = start.set.holes === 'fill';
    need(`${start.label}: every piece is laid`, S.pieces.length === names.length, `${S.pieces.length} of ${names.length}`);
    need(`${start.label}: the text comes back`, run(`tilWrite(tilRead(${JSON.stringify(start.set.tiles)}))`) === start.set.tiles);
    need(`${start.label}: it repeats`, !!S.shifts, S.why);
    need(`${start.label}: no holes, or filled ones`, filled ? S.holes.length > 0 && S.fill.length === S.holes.length : S.holes.length === 0, `${S.holes.length} holes`);
    const sum = S.uniq.concat(S.fill).reduce((n, t) => n + t.area, 0), cell = Math.abs(S.shifts[0][0] * S.shifts[1][1] - S.shifts[0][1] * S.shifts[1][0]);
    near(`${start.label}: pieces and holes together are the whole repeat`, sum, cell, 1e-7);
    // every side is as long as the others
    need(`${start.label}: equal sides`, S.uniq.concat(S.fill).every(t => t.pts.every((p, i) => Math.abs(dist(p, t.pts[(i + 1) % t.pts.length]) - 1) < 1e-9)));
    // the filled page: every place lies in exactly one piece
    const field = run(`tilField(tilSolve(gxParams('${id}')), 4.5, [0, 0]).map(t => t.pts.map(p => [p.x, p.y]))`), inside = (at, pts) => { let odd = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const p = pts[j], q = pts[i]; if ((p[1] > at[1]) !== (q[1] > at[1]) && at[0] < p[0] + (q[0] - p[0]) * (at[1] - p[1]) / (q[1] - p[1])) odd = !odd; } return odd; };
    let seed = 7, wrong = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 400; i++) { const at = [rnd() * 6 - 3, rnd() * 6 - 3]; if (field.filter(pts => inside(at, pts)).length !== 1) wrong++; }
    need(`${start.label}: the page is covered once`, wrong === 0, `${wrong} of 400 places`);
    for (const st of [0, 1, 2, 3, 4]) { run(`state.generators.stepIndex = ${st}`); const began = Date.now(), got = run(`(() => { const rec = new VectorRecorder(); TIL.cache.length = 0; renderGeneratorsLab(rec, 400, 300, 3); return { n: rec.ops.length, note: GEN_CACHE.gxNote }; })()`), ms = Date.now() - began; if (ms > slow[0]) slow = [ms, `${start.label}, step ${st + 1}`]; need(`${start.label}, step ${st + 1}`, got.n > 10 && !/could not/.test(got.note), got.note); }
  }

  /* ---- the suggested shifts against the Archimedean tilings of islamic.js ---- */
  for (const name of run('Object.keys(ISLAMIC.TILINGS)')) {
    const got = run(`(() => {
      const D = ISLAMIC.TILINGS['${name}'], polys = ISLAMIC.latticeTiles(D, 4.4).map(p => p.map(q => [q.x, q.y])), mid = t => { let x = 0, y = 0; t.forEach(p => { x += p[0]; y += p[1]; }); return [x / t.length, y / t.length]; };
      polys.sort((a, b) => Math.hypot(...mid(a)) - Math.hypot(...mid(b)));
      // the nearest pieces as they are, with the directions of their sides in whole parts of a twelfth of a degree or finer
      const turn = ${name === '3.3.3.3.6' ? 'Math.atan(Math.sqrt(3) / 5)' : '0'}, pieces = polys.slice(0, 24).map(pts => tilMeasure({ code: String(pts.length), cls: String(pts.length), pts, ang: tilCorners(String(pts.length)), dirs: pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return tilTurn(Math.round((Math.atan2(q[1] - p[1], q[0] - p[0]) - turn) / Math.PI * 27720)); }) }));
      const list = tilSuggest(pieces); return { cell: Math.abs(D.T1.x * D.T2.y - D.T1.y * D.T2.x), best: list[0] && list[0].g.cell, density: list[0] && list[0].g.density };
    })()`);
    near(`${name}: nothing is left open`, got.density || 0, 1, 1e-7);
    near(`${name}: the smallest repeat is found`, got.best || 0, got.cell, 1e-6);
  }

  /* ---- laying, refusing, taking away, by the pointer ---- */
  const point = (u, P) => run(`tilOut([${u[0]}, ${u[1]}], gxParams('${id}'))`);
  const click = u => { const p = JSON.stringify(point(u)); return run(`(() => { const o = GX['${id}'].pointer, took = o.down(${p}, gxParams('${id}'), { pointerType: 'mouse' }); if (took) { o.move(${p}, gxParams('${id}'), {}); o.up(${p}, gxParams('${id}'), { pointerType: 'mouse' }); } return took; })()`); };
  fresh({ tiles: '', shape: '8' });
  click([0, 0]); need('the first piece lies in the middle', now().tiles === '8' && Math.hypot(...solve().pieces[0].c) < 1e-12, now().tiles);
  need('an octagon leaves 225 degrees open', solve().loops.length === 1 && solve().loops[0].corners.every(c => c.free === U / 180 * 225));
  run(`state.generators.ext['${id}'].shape = '4'`); click([0, 1.5]);
  need('a square under it', solve().pieces.length === 2 && Math.abs(solve().pieces[1].c[1] - (1 + Math.SQRT2) / 2 - 0.5) < 1e-9, now().tiles);
  need('beside a square and an octagon 135 degrees are open', solve().loops[0].corners.filter(c => c.free === U / 180 * 135).length === 2);
  run(`state.generators.ext['${id}'].shape = '12'`); const held = now().tiles; click([1.1, 1.3]);
  need('a dodecagon does not fit in that corner', now().tiles === held);
  run(`state.generators.ext['${id}'].shape = 'close'`); click([1.1, 1.3]);
  const third = solve().pieces[2]; need('an octagon fills it', third && third.code === '8', now().tiles);
  need('a click far away does nothing', click([9, 9]) === false && solve().pieces.length === 3);
  const spots = solve().pieces.map(t => t.c);
  run(`state.generators.ext['${id}'].act = 'remove'`); click(spots[0]);
  need('the first piece is gone, the others stay where they are', solve().pieces.length === 2 && solve().pieces.every((t, i) => dist(t.c, spots[i + 1]) < 1e-12), now().tiles);
  run(`gxSet('${id}', GX['${id}'].params.find(p => p.label === 'Pieces').presets[0].set)`); need('undo', solve().pieces.length === 3);
  run(`gxSet('${id}', GX['${id}'].params.find(p => p.label === 'Pieces').presets[1].set)`); need('redo', solve().pieces.length === 2);
  run(`gxSet('${id}', GX['${id}'].params.find(p => p.label === 'Pieces').presets[2].set)`); need('last piece away', solve().pieces.length === 1 && solve().pieces[0].code === '4', now().tiles);
  run(`gxSet('${id}', GX['${id}'].params.find(p => p.label === 'Pieces').presets[3].set)`); need('clear', now().tiles === '' && solve().pieces.length === 0);
  // a piece that would touch a side only in part, and text that says something impossible
  need('half a side is refused', run(`tilRelation(tilFirst('4'), tilFirst('4'), [1, 0.5])`) === 'tee' && run(`tilRelation(tilFirst('4'), tilFirst('4'), [1, 0])`) === 'touch' && run(`tilRelation(tilFirst('4'), tilFirst('4'), [0.5, 0.5])`) === 'over' && run(`tilRelation(tilFirst('4'), tilFirst('4'), [0, 0])`) === 'same');
  for (const [text, count] of [['12,3.0.1,3.0.1', 2], ['4,4.9.1,4.0.7,zz,4.0.0', 2], ['2,4.0.0', 0], ['r100', 0], ['3.0.0', 0], ['8,4.0.0,,4.2.1', 2]]) { fresh({ tiles: text }); need(`the text "${text}"`, solve().pieces.length === count, `${solve().pieces.length} pieces`); }
  // all shapes against all sides of each other: exact angles, sides that fall on each other
  let bad = 0; for (const one of ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'r4620', 'r11088']) for (const two of ['3', '5', '7', '9', '11', '12', 'r5544', 'r6930']) for (let side = 0; side < run(`tilCorners('${one}').length`); side++) { const g = run(`(() => { const a = tilFirst('${one}'), b = tilOn(a, ${side}, '${two}', 0); return { how: tilFits([a], b), open: tilOpen([a, b]).length, all: a.pts.length + b.pts.length, turn: Math.atan2(b.pts[1][1] - b.pts[0][1], b.pts[1][0] - b.pts[0][0]) - b.dirs[0] * Math.PI / 27720 }; })()`); if (g.how !== 'touch' || g.open !== g.all - 2 || Math.abs(Math.sin(g.turn)) > 1e-9) bad++; }
  need('every shape fits on every side', bad === 0, `${bad} do not`);

  /* ---- marks ---- */
  fresh({ tiles: '6', act: 'mark' }); const six = solve().pieces[0], half = i => [(six.pts[i][0] + six.pts[(i + 1) % 6][0]) / 2 * 0.95, (six.pts[i][1] + six.pts[(i + 1) % 6][1]) / 2 * 0.95];
  click(half(0)); need('one side marked', now().marks === '0.0', now().marks); click(half(1)); need('a side that is not parallel is refused', now().marks === '0.0');
  click(half(3)); need('the first pair', now().marks === '0.0>0.3' && now().rep === 'auto', now().marks); click(half(1)); click(half(3)); click(half(4));
  need('two pairs say how it repeats', now().marks === '0.0>0.3,0.1>0.4' && now().rep === 'own' && !!solve().shifts && solve().holes.length === 0, now().marks);
  fresh({ tiles: '8', rep: 'own', marks: '0.0>0.4,0.1>0.5' }); need('shifts that make octagons overlap are not used', solve().why === 'over' && solve().shifts === null, solve().why);
  need('and that is said', /not repeated/.test(run(`(() => { const rec = new VectorRecorder(); renderGeneratorsLab(rec, 400, 300, 3); return GEN_CACHE.gxNote; })()`)));

  /* ---- the rays ---- */
  const tiling = '(() => { const D = ISLAMIC.TILINGS["4.6.12"]; return ISLAMIC.latticeTiles(D, 8).map(p => ({ pts: p, cls: String(p.length) })); })()';
  // each shape drawn with its own angle is what ISLAMIC.hankin draws at that angle
  const apart = run(`(() => { const tiles = ${tiling}, P = { angle: 60, delta: 0, a12: 75, a6: 0, a4: 45, meet: 'bend' }, all = tilHankin(tiles, P); let worst = 0, n = 0;
    for (const [cls, angle] of [['12', 75], ['6', 60], ['4', 45]]) { const some = tiles.map((t, i) => [t, i]).filter(x => x[0].cls === cls), one = ISLAMIC.hankin(some.map(x => x[0]), angle, 0), mine = some.flatMap(x => all.rays.filter(r => r.tile === x[1])); if (one.rays.length !== mine.length) return { worst: 9, n: -1 }; one.rays.forEach((r, i) => { n++; worst = Math.max(worst, Math.hypot(r.s.x - mine[i].s.x, r.s.y - mine[i].s.y), Math.hypot(r.e.x - mine[i].e.x, r.e.y - mine[i].e.y)); }); }
    return { worst, n, bends: all.bends.length, by: all.by }; })()`);
  need('own angles: the same as Hankin’s method in each shape', apart.n > 200 && apart.worst < 1e-12, JSON.stringify(apart)); need('own angles: the bends are counted', apart.bends > 20 && apart.by === 30, JSON.stringify(apart));
  // on both sides of every edge the lines start in the same points; running straight on they also keep their direction
  for (const meet of ['bend', 'straight']) for (const set of [{ delta: 0, a12: 72, a4: 50 }, { delta: 0.1, d12: 0.15, d4: -0.1, a6: 48 }]) {
    const got = run(`(() => { const tiles = ${tiling}, P = Object.assign({ angle: 60, meet: '${meet}' }, ${JSON.stringify(set)}), hk = tilHankin(tiles, P), at = new Map(), k = p => Math.round(p.x * 1e6) + ',' + Math.round(p.y * 1e6);
      hk.rays.forEach(r => { const t = tiles[r.tile].pts, p = t[r.edge], q = t[(r.edge + 1) % t.length], m = k({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }); if (!at.has(m)) at.set(m, new Map()); const e = at.get(m); if (!e.has(r.tile)) e.set(r.tile, []); e.get(r.tile).push(r); });
      let both = 0, apart = 0, turned = 0;
      at.forEach(e => { if (e.size !== 2) return; both++; const [a, b] = [...e.values()], set = l => l.map(r => k(r.s)).sort().join(' '); if (set(a) !== set(b)) apart++;
        a.forEach(r => { const o = b.find(x => x.toB === r.toB), cross = (r.e.x - r.s.x) * (o.e.y - o.s.y) - (r.e.y - r.s.y) * (o.e.x - o.s.x); if (Math.abs(cross) > 1e-6) turned++; }); });
      return { both, apart, turned, failed: hk.failed }; })()`);
    const what = `${meet} ${JSON.stringify(set)}`; need(`${what}: the lines meet at every edge`, got.both > 60 && got.apart === 0, JSON.stringify(got));
    if (meet === 'straight') need(`${what}: they run straight on`, got.turned === 0 || got.failed > 0, JSON.stringify(got));
  }
  // a hollow tile: every line ends on another line or on a side, inside the tile
  fresh({ tiles: '10', holes: 'fill', angle: 54 });
  const hollow = run(`(() => { const P = gxParams('${id}'), S = tilSolve(P), field = tilField(S, 5, [0, 0]), hk = tilHankin(field, P), n = field.findIndex(t => t.deep && Math.hypot(...t.c) < 3), rays = hk.rays.filter(r => r.tile === n), ends = new Map(); rays.forEach(r => { const k = Math.round(r.e.x * 1e6) + ',' + Math.round(r.e.y * 1e6); ends.set(k, (ends.get(k) || 0) + 1); }); return { rays: rays.length, single: [...ends.values()].filter(x => x !== 2).length, parts: tilHollow(hk, field[n], n).length, failed: hk.failed }; })()`);
  need('a hollow tile: the lines meet in pairs', hollow.rays === 12 && hollow.single === 0 && hollow.failed === 0 && hollow.parts > 0, JSON.stringify(hollow));

  /* ---- the Hankin Playground ---- */
  const drawn = set => run(`(() => { state.generators.activeId = 'hankin'; state.generators.ext.hankin = Object.assign(ctlDefaults(GX.hankin.params), ${JSON.stringify(set)}); const rec = new VectorRecorder(); renderGeneratorsLab(rec, 400, 300, 3); return JSON.stringify(rec.ops); })()`);
  need('Playground: an own angle that equals the main one changes nothing', drawn({}) === drawn({ a8: 60, a4: 60 })); need('Playground: an own angle changes the picture', drawn({}) !== drawn({ a8: 70 }));
  need('Playground: a shape that is not in the tiling has no say', drawn({}) === drawn({ a12: 70, a3: 40, d6: 0.2 })); need('Playground: the dual keeps to the main angle', drawn({ dual: true }) === drawn({ dual: true, a8: 70, a3: 40, a4: 35, d3: 0.1 }));
  const offered = set => run(`(() => { const P = Object.assign(ctlDefaults(GX.hankin.params), ${JSON.stringify(set)}); return GX.hankin.params.filter(p => /^a\\d+$/.test(p.k) && p.on(P)).map(p => p.k).join(); })()`);
  for (const [set, want] of [[{}, 'a4,a8'], [{ tiling: '4.6.12' }, 'a4,a6,a12'], [{ tiling: '3.4.6.4' }, 'a3,a4,a6'], [{ tiling: '6.6.6' }, ''], [{ dual: true }, '']]) need(`Playground: shapes offered with ${JSON.stringify(set)}`, offered(set) === want, offered(set));

  // whole pieces: nothing is cut off, and what is left is what stood there before
  fresh(Object.assign({}, starts[2].set, { whole: true, frame: false, a12: 75, a4: 50, meet: 'straight', edge: 8 }));
  const wholeOnes = run(`(() => { const c = makeCapture(); return { far: Math.max(...c.lines.flatMap(l => l.pts.map(p => Math.hypot(p[0], p[1])))), stars: c.lines.filter(l => l.closed).length, fills: c.fills.length, clip: !!c.clip }; })()`);
  need('whole pieces only', wholeOnes.stars > 6 && wholeOnes.stars === wholeOnes.fills && wholeOnes.far <= 45 && !wholeOnes.clip, JSON.stringify(wholeOnes));

  /* ---- closed pieces for the other tools, the repeat, links ---- */
  for (const set of [{}, starts[7].set, { tiles: '8,4.0.1', a8: 75, a4: 45, angle: 60 }]) {
    fresh(Object.assign({ frame: false, fill: 'none' }, set));
    const got = run(`(() => { const cap = makeCapture(), faces = makeFaces(cap.lines, { frame: true }); return { n: faces.length, sum: faces.reduce((s, f) => s + f.area, 0) }; })()`);
    need(`closed pieces: ${JSON.stringify(set)}`, got.n > 20 && got.sum > 5000, JSON.stringify(got));
  }
  fresh(starts[0].set); const rep = run('mtRepeat()'); near('the repeat in mm', Math.hypot(...rep.T1), 10 * (2 + Math.sqrt(3)), 1e-6); fresh(Object.assign({}, starts[0].set, { rep: 'none' })); need('no repeat claimed for the pieces alone', run('mtRepeat()') === null);
  const mine = { tiles: '5,5.0.0,r5544.0.1,r5544.1.1', marks: '0.2>1.3', rep: 'auto', pick: 2, a5: 66, dr: 0.1, meet: 'straight', holes: 'fill' };
  fresh(mine); run(`globalThis.__link = '#a=' + shareLink().split('#a=')[1]`); fresh({}); run('openLinkSettings(__link)');
  need('a link brings everything back', Object.keys(mine).every(k => now()[k] === mine[k]) && run('state.generators.activeId') === id, JSON.stringify(now()));

  /* ---- a large patch stays quick ---- */
  let big = '12'; const began = Date.now(); fresh({});
  big = run(`(() => { let tiles = '4', n = 0; for (let i = 1; i < 60; i++) { const P = Object.assign(ctlDefaults(GX['${id}'].params), { tiles, shape: ['4', '3', '6'][i % 3], rep: 'none' }), S = tilSolve(P); let best = null, bd = 1e9; S.open.forEach((o, k) => { const g = tilGhost(S, P, k, null), d = g && g.piece ? Math.hypot(...g.piece.c) : 1e9; if (g.how === 'touch' && d < bd) { bd = d; best = g; } }); if (best) tiles += ',' + best.text; } return tiles; })()`);
  fresh({ tiles: big }); const start = Date.now(); solve(); const took = Date.now() - start; need('sixty pieces are worked out in under two seconds', took < 2000, `${took} ms`);

  /* ---- every text of the file has its French and Spanish ---- */
  const words = require('../i18n/extract.js').collect('v11-gen-tiling.js').map(x => x.s); run(`globalThis.__words = ${JSON.stringify(words)}`);
  for (const lang of ['fr', 'es']) { const left = run(`__words.filter(s => I18N.table('${lang}')[s] == null)`); need(`texts in ${lang}`, left.length === 0, left.slice(0, 5).join(' | ')); }
  fresh({}); run(`state.generators.ext.hankin = ctlDefaults(GX.hankin.params); state.mode = 'guided';`);
  print(`tiling: ${starts.length} starting sets, 11 Archimedean tilings, ${words.length} texts; slowest drawing ${slow[1]} (${slow[0]} ms), sixty pieces ${took} ms (making them ${start - began} ms)`);
};
