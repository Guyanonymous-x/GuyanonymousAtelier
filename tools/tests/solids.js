// Solids that open with the paper model, the compass-and-ruler check, and the grid from a photo
// (src/js/v11-gen-solids.js, v11-gen-solidsopen.js, v11-ui-papermodel.js, v11-ui-exact.js, v11-ui-gridfind.js)
module.exports = ({ run, need, near, print }) => {
  /* ======================== the solids ======================== */
  const COUNTS = { tetra: [4, 6, 4], cube: [8, 12, 6], octa: [6, 12, 8], dodeca: [20, 30, 12], icosa: [12, 30, 20], ttetra: [12, 18, 8], cubocta: [12, 24, 14], tcube: [24, 36, 14], tocta: [24, 36, 14], rcubocta: [24, 48, 26], tcubocta: [48, 72, 26], snubcube: [24, 60, 38], icosidodeca: [30, 60, 32], tdodeca: [60, 90, 32], ticosa: [60, 90, 32], ricosidodeca: [60, 120, 62], ticosidodeca: [120, 180, 62], snubdodeca: [60, 150, 92] };
  const ids = run('Object.keys(SLD.NAMES)');
  need('18 solids', ids.length === 18 && ids.every(id => COUNTS[id]), ids.join());
  run(`globalThis.sldTest = {
    edges: S => S.F.flatMap(f => f.map((v, i) => SLD.len(SLD.sub(S.V[v], S.V[f[(i + 1) % f.length]])))),
    // the angles of all faces, against those of a regular polygon
    bend: S => Math.max(...S.F.map(f => Math.max(...f.map((v, i) => { const p = S.V[v], a = SLD.unit(SLD.sub(S.V[f[(i + 1) % f.length]], p)), b = SLD.unit(SLD.sub(S.V[f[(i + f.length - 1) % f.length]], p)); return Math.abs(Math.acos(SLD.dot(a, b)) - Math.PI * (f.length - 2) / f.length); })))),
    // every side of a face is the side of exactly one other face, the other way round
    closed: S => { const seen = new Map(); S.F.forEach(f => f.forEach((v, i) => { const k = v + '>' + f[(i + 1) % f.length]; seen.set(k, (seen.get(k) || 0) + 1); })); return [...seen].every(([k, n]) => n === 1 && seen.get(k.split('>').reverse().join('>')) === 1); },
    plain: S => { const T = SLD.tree(S, 'round', 'large'); return !!T; },
    cross: (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), e = 1e-7; return o(a, b, c) * o(a, b, d) < -e && o(c, d, a) * o(c, d, b) < -e; } };`);
  let gaps = 0;
  for (const id of ids) {
    const got = run(`(() => { const S = SLD.solid('${id}'), E = sldTest.edges(S), r = S.V.map(SLD.len); return { v: S.V.length, f: S.F.length, e: E.length / 2, lo: Math.min(...E), hi: Math.max(...E), bend: sldTest.bend(S), closed: sldTest.closed(S), round: Math.max(...r) - Math.min(...r) }; })()`);
    need(`${id}: corners, edges, faces`, [got.v, got.e, got.f].join() === COUNTS[id].join(), [got.v, got.e, got.f].join());
    need(`${id}: corners − edges + faces = 2`, got.v - got.e + got.f === 2);
    near(`${id}: all edges equal`, got.hi / got.lo, 1, 1e-8); near(`${id}: regular faces`, got.bend, 0, 1e-7); near(`${id}: all corners on one sphere`, got.round, 0, 1e-8);
    need(`${id}: the faces close`, got.closed);
    for (const how of ['round', 'halves', 'strip']) for (const base of ['large', 'small']) {
      const net = run(`(() => { const S = SLD.solid('${id}'), T = SLD.tree(S, '${how}', '${base}'); if (!T) return null; const N = SLD.net(S, T, { size: 0.25 }), line = N.outline(T.root), flaps = N.flaps.map(f => f.pts); let out = 0;
        for (let i = 0; i < line.length; i++) for (let j = i + 2; j < line.length; j++) if ((i || j < line.length - 1) && sldTest.cross(line[i], line[(i + 1) % line.length], line[j], line[(j + 1) % line.length])) out++;
        // sides of the net against the sides of the solid
        let far = 0; N.faces.forEach((f, i) => f.forEach((p, k) => { const q = f[(k + 1) % f.length], F = S.F[i]; far = Math.max(far, Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - SLD.len(SLD.sub(S.V[F[k]], S.V[F[(k + 1) % F.length]])))); }));
        // closed again, every corner is back where it was
        const M = SLD.place(S, T, 0); let back = 0; S.F.forEach((f, i) => f.forEach(v => { back = Math.max(back, SLD.len(SLD.sub(SLD.at(M[i], S.V[v]), S.V[v]))); }));
        // half open: joined faces still share their edge
        const H = SLD.place(S, T, 0.4); let split = 0; S.F.forEach((f, i) => { const u = T.up[i]; if (!u) return; const g = S.F[u.face], a = g[u.side], b = g[(u.side + 1) % g.length]; [a, b].forEach(v => { split = Math.max(split, SLD.len(SLD.sub(SLD.at(H[i], S.V[v]), SLD.at(H[u.face], S.V[v])))); }); });
        return { clash: SLD.clash(N.faces), flapFace: flaps.filter((p, n) => N.faces.some((g, gi) => gi !== N.flaps[n].f && SLD.overlap(p, g, 1e-6))).length, flapFlap: flaps.reduce((n, p, i) => n + flaps.filter((q, j) => j > i && SLD.overlap(p, q, 1e-6)).length, 0), out, far, back, split, pairs: N.pairs.length, left: N.left, tabs: N.flaps.length }; })()`), name = `${id} net ${how}, ${base}`;
      if (!need(`${name}: found`, !!net) && !net) continue;
      need(`${name}: no faces overlap`, net.clash === 0, net.clash); need(`${name}: tabs lie free`, net.flapFace + net.flapFlap === 0, `${net.flapFace} on faces, ${net.flapFlap} on tabs`); need(`${name}: its outline never crosses itself`, net.out === 0, net.out);
      near(`${name}: true lengths`, net.far, 0, 1e-8); near(`${name}: closes to the solid`, net.back, 0, 1e-9); near(`${name}: folds hold while it opens`, net.split, 0, 1e-8);
      need(`${name}: every edge is a fold or is joined`, net.pairs === got.e - (got.f - 1) && net.tabs + net.left === net.pairs, `${net.pairs}, ${net.tabs} tabs, ${net.left} without`); gaps += net.left;
    }
  }
  // known angles between two faces
  const fold = id => run(`(() => { const S = SLD.solid('${id}'), T = SLD.tree(S, 'round', 'large'), i = T.up.findIndex(u => u); return 180 - Math.acos(SLD.dot(T.N[i], T.N[T.up[i].face])) * 180 / Math.PI; })()`);
  for (const [id, deg] of [['tetra', 70.528779], ['cube', 90], ['octa', 109.471221], ['dodeca', 116.565051], ['icosa', 138.189685]]) near(`${id}: angle between two faces`, fold(id), deg, 1e-5);
  // cutting the corners reaches the named solids
  for (const id of run('SLD.PLATONIC')) for (const pc of [25, 50, 75, 100]) {
    const got = run(`(() => { const S = SLD.cut('${id}', ${pc}), E = sldTest.edges(S), Q = SLD.solid(S.id); return { exact: !!S.exact, name: S.name, same: Q.V.length === S.V.length && Q.F.length === S.F.length, r: Math.max(...E) / Math.min(...E), bend: sldTest.bend(S), closed: sldTest.closed(S) }; })()`);
    need(`${id} cut ${pc}: a named solid`, got.exact && !!got.name && got.same, got.name); near(`${id} cut ${pc}: equal edges`, got.r, 1, 1e-8); near(`${id} cut ${pc}: regular faces`, got.bend, 0, 1e-7); need(`${id} cut ${pc}: closed`, got.closed);
  }
  for (const id of run('SLD.PLATONIC')) for (const pc of [7, 38, 61, 93]) need(`${id} cut ${pc}: closed, with a net`, run(`(() => { const S = SLD.cut('${id}', ${pc}), T = SLD.tree(S, 'round', 'large'); return sldTest.closed(S) && !!T && SLD.clash(SLD.flat(S, T)) === 0; })()`));
  // one solid in another: inside, and touching
  for (const outer of run('SLD.PLATONIC')) for (const inner of run('SLD.PLATONIC')) {
    const got = run(`(() => { const S = SLD.solid('${outer}'), Q = SLD.nest(S, '${inner}'), out = Math.max(...S.F.map(f => { const n = SLD.normal(f.map(v => S.V[v])), d = SLD.dot(n, S.V[f[0]]), s = d < 0 ? -1 : 1; return Math.max(...Q.V.map(p => s * (SLD.dot(n, p) - d))); })), E = sldTest.edges(Q); return { out, touch: Q.touch, n: Q.V.length, r: Math.max(...E) / Math.min(...E) }; })()`);
    need(`${inner} in ${outer}: inside and touching`, Math.abs(got.out) < 1e-7 && got.touch.corner + got.touch.edge + got.touch.face > 0, JSON.stringify(got)); near(`${inner} in ${outer}: still regular`, got.r, 1, 1e-8);
  }
  need('cube in dodecahedron: all 8 corners in corners', run(`SLD.nest(SLD.solid('dodeca'), 'cube').touch.corner`) === 8);
  need('octahedron in tetrahedron: all 6 corners on edges', run(`SLD.nest(SLD.solid('tetra'), 'octa').touch.edge`) === 6);
  // the pattern: a line that ends on an edge meets the line of the next face there
  for (const pat of ['lines', 'rosette', 'arcs']) for (const id of ['cube', 'dodeca', 'ticosa', 'snubcube', 'rcubocta']) {
    const lone = run(`(() => { const S = SLD.solid('${id}'), D = Object.assign({}, gxParams('solids'), { pat: '${pat}', angle: 54 }), all = SLD.motifs(S, D), mids = []; S.F.forEach((f, i) => f.forEach((v, k) => mids.push({ i, m: SLD.mix(S.V[v], S.V[f[(k + 1) % f.length]], 0.5) })));
      const ends = all.map(M => M.lines.flatMap(l => l.pts)); return mids.filter(q => !ends[q.i].some(p => SLD.len(SLD.sub(p, q.m)) < 1e-7)).length; })()`);
    need(`${pat} on ${id}: reaches the middle of every edge on both faces`, lone === 0, `${lone} missed`);
  }
  /* ---- the drawing ---- */
  const set = vals => run(`state.mode = 'generators'; state.tileCount = 1; state.generators.activeId = 'solids'; state.generators.stepIndex = 4; state.generators.ext.solids = ${JSON.stringify(vals)};`);
  const ops = () => run(`(() => { const rec = new VectorRecorder(); drawScene(rec, 900, 600, { forExport: true }); return rec.ops; })()`);
  let slow = [0, ''], drawn = 0;
  for (const vals of [{}, { open: 50 }, { open: 100, nums: true }, { solid: 'cube', cut: 38, hide: 'dashed' }, { solid: 'octa', inner: 'icosa', inner2: 'cube' }, { solid: 'snubdodeca', open: 100 }, { solid: 'ticosidodeca', pat: 'rosette', open: 30, lie: false }, { solid: 'tetra', cut: 100, pat: 'star', hide: 'wire', colour: 'none' }, { solid: 'snubcube', mirror: true, pat: 'arcs', name: true, yaw: 170, pitch: -90 }]) for (const step of [0, 1, 2, 3, 4]) {
    set(vals); run(`state.generators.stepIndex = ${step}`); const began = Date.now(), one = ops(), took = Date.now() - began; if (took > slow[0]) slow = [took, JSON.stringify(vals)]; drawn++;
    const flat = JSON.stringify(one); need(`solids ${JSON.stringify(vals)} step ${step}: numbers only`, one.length > 3 && !/null|NaN/.test(JSON.stringify(one.map(op => op.d || 0)))); need(`solids ${JSON.stringify(vals)} step ${step}: the same again`, JSON.stringify(ops()) === flat);
    const reach = run(`(() => { const c = makeCapture(); const b = c.box; return Math.max(Math.abs(b.x0), Math.abs(b.x1), Math.abs(b.y0), Math.abs(b.y1)) / 45; })()`);
    need(`solids ${JSON.stringify(vals)} step ${step}: stays in its place`, reach < 1.1, reach);
  }
  need('solids: drawn in under 2 s', slow[0] < 2000, slow.join(' ms '));
  set({ solid: 'icosa', cut: 40, open: 63, yaw: 12, pat: 'rosette', inner: 'cube' });
  need('solids: a link brings all settings back', run(`(() => { const was = JSON.stringify(state.generators.ext.solids), link = '#a=' + shareLink().split('#a=')[1]; state.generators.ext.solids = ctlDefaults(GX.solids.params); openLinkSettings(link); const now = gxParams('solids'), old = JSON.parse(was); return Object.keys(old).filter(k => now[k] !== old[k]).map(k => k + old[k] + "/" + now[k]).join(); })()`) === "", "a setting is lost");
  const turned = run(`(() => { state.generators.ext.solids = {}; const at = GX.solids.pointer, P = gxParams('solids'); at.down([0, 0], P); at.move([10, -5]); at.up(); const Q = gxParams('solids'); return [Q.yaw - P.yaw, Q.pitch - P.pitch]; })()`);
  need('solids: dragging turns it', turned.join() === '20,-10', turned.join());
  const params = run(`GX.solids.params.filter(p => p.t !== 'presets').map(p => [p.k, p.tip || ''])`).concat(run(`PMD_SETTINGS(false).map(p => [p.k, p.tip || ''])`)); need('every setting has a short explanation', params.every(p => p[1].length > 10 && p[1].length <= 190), params.filter(p => p[1].length <= 10 || p[1].length > 190).map(p => p[0]).join());
  /* ---- the paper model ---- */
  for (const [id, edge] of [['cube', 45], ['dodeca', 45], ['ticosa', 30], ['snubdodeca', 25], ['ticosidodeca', 20], ['tetra', 140]]) for (const paper of ['a4', 'letter']) {
    const got = run(`(() => { const lab = PMD_SETTINGS(false), P = Object.assign(ctlDefaults(lab), { solid: '${id}', edge: ${edge}, art: 'none' }), plan = pmdPlan(P, PAPERS.${paper}, sldScene({ solid: '${id}', cut: 0, how: 'round', base: 'large' })); if (plan.tooBig) return { tooBig: true };
      const S = plan.poly, used = new Set(plan.sheet.map(s => plan.parts[s].page)); let out = 0; plan.pages.forEach(page => { const rec = pmdRecord(plan, page, null, P, 1); rec.ops.forEach(op => (op.d || []).forEach(o => { for (let i = 1; i + 1 < o.length; i += 2) if (o[i] < 0 || o[i + 1] < 0 || o[i] > plan.w || o[i + 1] > plan.h) out++; })); });
      const f = plan.net.faces[0]; return { out, faces: plan.sheet.length === S.F.length, pages: used.size === plan.pages.length, size: Math.hypot(f[0][0] - f[1][0], f[0][1] - f[1][1]) * (plan.scaled ? 1 : 1), k: plan.f, svg: pmdSVG(plan, plan.pages[0], null, P, 'x').length }; })()`), name = `paper model ${id} ${edge} mm on ${paper}`;
    if (got.tooBig) { need(`${name}: only a large face may be too large`, edge > 100); continue; }
    need(`${name}: every face on a sheet, nothing outside the paper`, got.faces && got.pages && got.out === 0, JSON.stringify(got)); need(`${name}: an SVG`, got.svg > 500);
    need(`${name}: true size`, Math.abs(got.size - edge) < 1e-6 || Math.abs(got.size * got.k - edge) < 1e-6, `${got.size} × ${got.k}`);
  }

  /* ======================== exact or not ======================== */
  const good = []; for (let n = 3; n <= 100; n++) if (run(`cwrDivide(${n}).ok`)) good.push(n);
  need('circles that can be divided, 3 to 100', good.join() === '3,4,5,6,8,10,12,15,16,17,20,24,30,32,34,40,48,51,60,64,68,80,85,96', good.join());
  need('257 and 65537 as well, 25 and 289 not', run('[257, 65537, 25, 289, 45].map(n => cwrDivide(n).ok).join()') === 'true,true,false,false,false');
  need('whole degrees: only multiples of 3', run('Array.from({ length: 179 }, (x, i) => i + 1).every(d => cwrAngle(d).ok === (d % 3 === 0))'));
  need('other angles', run('[22.5, 67.5, 1.5, 0.75, 72, 36, 11.25].every(d => cwrAngle(d).ok) && [20, 0.5, 1, 40, 450 / 7, 137.508].every(d => !(cwrAngle(d) || {}).ok)'));
  // the approximations against numbers worked out here in another way
  const ways = n => run(`cwrWays(${n}, 12)`), way = (n, id) => ways(n).find(w => w.id === id);
  near('7: half the side of the triangle', way(7, 'half').deg, Math.acos(1 - 0.75 / 2) * 180 / Math.PI, 1e-9); near('7: known error', way(7, 'half').err, -0.11075, 1e-4);
  for (const n of [5, 7, 9, 11, 13]) {
    const y = 1 - 4 / n, m = (y - 0) / (0 - Math.sqrt(3)), a = 1 + m * m, b = 2 * m * y, x = (-b - Math.sqrt(b * b - 4 * a * (y * y - 1))) / (2 * a), deg = 90 - Math.atan2(m * x + y, -x) * 180 / Math.PI;
    near(`${n}: the diameter in ${n} parts`, way(n, 'ruler').deg, deg, 1e-9);
    const step = way(n, 'steps'); near(`${n}: equal steps`, step.deg, Math.atan2(step.up, step.along) * 180 / Math.PI, 1e-9); need(`${n}: no other pair up to 12 is closer`, (() => { for (let p = 1; p <= 12; p++) for (let q = 1; q <= 12; q++) if (Math.abs(Math.atan2(q, p) * 180 / Math.PI - 360 / n) < Math.abs(step.err) - 1e-9) return false; return true; })());
    const pair = way(n, 'twice'); near(`${n}: equal steps on both sides`, pair.deg, 2 * Math.atan2(pair.up, pair.along) * 180 / Math.PI, 1e-9);
    need(`${n}: the closest first`, ways(n).every((w, i, l) => !i || Math.abs(w.err) >= Math.abs(l[i - 1].err)));
  }
  near('9 with 11 and 4 steps on both sides', way(9, 'twice').deg, 39.96626, 1e-4); need('9: that is its best simple way', ways(9)[0].id === 'twice');
  near('steps up to 40 for 11', run('cwrWays(11, 40).find(w => w.id === "steps").err'), 0, 0.03);
  const plates = run(`(() => { state.mode = 'guided'; const out = {}; PATTERNS.forEach((p, i) => { selectPattern(i); for (let v = 0; v < p.variations.length; v++) { state.variationIndex = v; rebuildGeometry(); const c = cwrCheck(); out[p.id + '.' + v] = [c.verdict, c.facts.length, c.facts.some(f => /no entry/.test(f.text))]; } }); return out; })()`);
  need('every plate has an answer', Object.values(plates).every(p => p[1] > 0 && !p[2]), Object.keys(plates).filter(k => plates[k][2]).join());
  for (const [id, want] of [['flower-of-life.0', 'exact'], ['sacred-enneagram.0', 'approx'], ['islamic-rosette-7.0', 'approx'], ['islamic-rosette-7.1', 'approx'], ['islamic-rosette-8.0', 'exact'], ['islamic-rosette-10.0', 'exact'], ['islamic-rosette-18.0', 'approx'], ['islamic-sevenfold.1', 'approx'], ['polygon-constructions.2', 'exact'], ['squaring-the-circle.0', 'approx'], ['sri-yantra.0', 'unknown'], ['monochord.2', 'approx'], ['monochord.1', 'curve'], ['compass-rose.2', 'exact']]) need(`${id} is ${want}`, plates[id] && plates[id][0] === want, plates[id] && plates[id][0]);
  need('own angle on an exact plate: 61° is not', run(`(() => { selectPattern(PATTERNS.findIndex(p => p.id === 'islamic-rosette-8')); state.thetaOverride = 61; rebuildGeometry(); const v = cwrCheck().verdict; state.thetaOverride = null; rebuildGeometry(); return v; })()`) === 'approx');
  const gens = run(`(() => { state.mode = 'generators'; const out = {}; GENERATORS_LIST.forEach(g => { state.generators.activeId = g.id; const c = cwrCheck(); out[g.id] = [c.verdict, c.facts.length, c.facts.some(f => /no entry/.test(f.text))]; }); return out; })()`);
  need('every generator has an answer', Object.values(gens).every(g => g[1] > 0)); const open = Object.keys(gens).filter(k => gens[k][2]); if (open.length) print('exact: no entry yet for ' + open.join(', '));
  const gen = (id, vals) => run(`(() => { state.mode = 'generators'; state.generators.activeId = '${id}'; const was = state.generators.ext['${id}']; state.generators.ext['${id}'] = ${JSON.stringify(vals)}; const v = cwrCheck().verdict; state.generators.ext['${id}'] = was; return v; })()`);
  for (const [id, vals, want] of [['times-table', { N: 240 }, 'exact'], ['times-table', { N: 200 }, 'approx'], ['hankin', { angle: 60 }, 'exact'], ['hankin', { angle: 61 }, 'approx'], ['spirals', {}, 'curve'], ['aperiodic', { kind: 'multi', n: 7 }, 'approx'], ['aperiodic', { kind: 'multi', n: 5 }, 'exact'], ['solids', { solid: 'snubcube' }, 'approx'], ['solids', { solid: 'snubcube', open: 100, pat: 'none' }, 'exact'], ['escher', {}, 'unknown'], ['string-art', { shape: 'circle', circlePins: 70 }, 'approx'], ['build-tiling', { tiles: '7' }, 'approx'], ['girih-table', {}, 'exact'], ['girih-two', {}, 'exact'], ['zellij', { star: '16b' }, 'exact'], ['zellij', { star: '10' }, 'exact'], ['lattice-screen', { net: 'ogee' }, 'curve'], ['lattice-screen', { net: 'stars', angle: 50 }, 'approx'], ['lattice-screen', { net: 'khatam' }, 'exact'], ['regional-styles', { tiling: 'ros', points: 14, angle: 60 }, 'approx'], ['regional-styles', { tiling: '4.8.8', angle: 67.5 }, 'exact'], ['curved-strapwork', { ends: 'loop' }, 'curve'], ['draw-sym', { n: 8 }, 'unknown'], ['draw-sym', { n: 7 }, 'approx']]) need(`${id} ${JSON.stringify(vals)}: ${want}`, gen(id, vals) === want, gen(id, vals));
  need('the construction as SVG', run(`[7, 9, 11, 13, 3, 60].every(n => cwrWays(n, 12).every(w => { const s = cwrSVG(n, w, 45); return s.length > 800 && !/NaN|Infinity/.test(s); }))`));

  /* ======================== the grid from a photo ======================== */
  run(`globalThis.gfdTest = (type, count, noise, seed) => { const rng = makeRng(seed), g = () => (rng() + rng() + rng() + rng() - 2) * 1.73, size = 40 + rng() * 100, turn = rng() * TAU, a = [size * Math.cos(turn), size * Math.sin(turn)], b = gfdMul(a, type === 'square' ? [0, 1] : type === 'tri' ? gfdOmega : [0.3, 1.4]);
    const cells = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [2, 1], [-1, 2], [-2, -1], [3, 0]].slice(0, count), P = cells.map(c => [300 + c[0] * a[0] + c[1] * b[0] + g() * noise * size, 200 + c[0] * a[1] + c[1] * b[1] + g() * noise * size]), S = gfdSuggest(P), f = S[S.kind];
    return { kind: S.kind, rel: f.rel, size: f.size / (type === 'free' ? Math.sqrt(Math.abs(gfdCross(a, b))) : size), o: Math.hypot(f.o[0] - 300, f.o[1] - 200) / size, whole: f.idx.every(i => i.every(Number.isInteger)) }; };`);
  for (const type of ['square', 'tri', 'free']) for (const count of [3, 4, 6, 10]) {
    let right = 0, worst = 0; const exact = run(`gfdTest('${type}', ${count}, 0, 3)`); need(`grid ${type}, ${count} marks without error: found exactly`, exact.kind === type && Math.abs(exact.size - 1) < 1e-9 && exact.rel < 1e-9 && exact.whole, JSON.stringify(exact));
    for (let seed = 1; seed <= 40; seed++) { const got = run(`gfdTest('${type}', ${count}, 0.015, ${seed})`); if (got.kind === type && Math.abs(got.size - 1) < 0.08) right++; worst = Math.max(worst, got.rel); }
    need(`grid ${type}, ${count} marks with an error of 1.5 %: the right kind`, right >= 38, `${right} of 40`); need(`grid ${type}, ${count} marks: the error it tells is like the one made`, worst < 0.05, worst);
  }
  const turnTips = (n, count, noise, seed) => run(`(() => { const rng = makeRng(${seed}), g = () => (rng() + rng() + rng() + rng() - 2) * 1.73 * ${noise} * 150, t = rng() * TAU, tips = Array.from({ length: ${count} }, (x, k) => [400 + 150 * Math.cos(t + k * TAU / ${n}) + g(), 300 + 150 * Math.sin(t + k * TAU / ${n}) + g()]); const f = gfdRosette([400 + g(), 300 + g()], tips)[0]; return [f.n, f.r, f.part]; })()`);
  for (let n = 3; n <= 24; n++) { const clean = turnTips(n, n, 0, n), rough = turnTips(n, n, 0.01, n); need(`rosette with ${n} tips`, clean[0] === n && Math.abs(clean[1] - 150) < 1e-6 && clean[2] < 1e-9 && rough[0] === n, `${clean} / ${rough}`); }
  for (let n = 5; n <= 12; n++) need(`rosette ${n} from half its tips`, turnTips(n, Math.ceil(n / 2), 0, n)[0] === n, turnTips(n, Math.ceil(n / 2), 0, n));
  near('the marked angle', run('gfdAngle([10, 10], [20, 10], [15, 10 - 5 * Math.tan(67.5 * DEG)])'), 67.5, 1e-9); near('also across a right angle', run('gfdAngle([0, 0], [-1, 0], [1, 1])'), 45, 1e-9);
  // straightening: four corners go where they belong, and back; the made-up photo gives its grid back
  const quad = '[[170, 95], [845, 160], [800, 660], [120, 610]]';
  need('straightening: corners and back', run(`(() => { const S = gfdStraight(${quad}, 4 / 3, 10, 1100), q = ${quad}.map(p => gfdMap(S.back, p)), w = q[1][0] - q[0][0], h = q[3][1] - q[0][1]; return Math.abs(w / h - 4 / 3) < 1e-9 && Math.abs(q[0][1] - q[1][1]) < 1e-6 && Math.abs(q[0][0] - q[3][0]) < 1e-6 && ${quad}.every(p => { const r = gfdMap(S.H, gfdMap(S.back, p)); return Math.hypot(r[0] - p[0], r[1] - p[1]) < 1e-6; }); })()`));
  const seen = run(`(() => { const H = gfdHomography([[0, 0], [100, 0], [100, 75], [0, 75]], ${quad}), S = gfdStraight(${quad}, 4 / 3, 10, 1100), t = 7 * DEG, marks = [[0, 0], [1, 0], [0, 1], [-1, 0], [1, 1]].map(c => gfdMap(S.back, gfdMap(H, [48 + 19 * (c[0] * Math.cos(t) - c[1] * Math.sin(t)), 36 + 19 * (c[0] * Math.sin(t) + c[1] * Math.cos(t))]))), G = gfdSuggest(marks), f = G[G.kind]; return [G.kind, f.rel, Math.abs(((Math.atan2(f.a[1], f.a[0]) / DEG + 360 + 45) % 90) - 45)]; })()`);
  need('a tilted photo of squares: squares again, turned by 7°', seen[0] === 'square' && seen[1] < 1e-9 && Math.abs(seen[2] - 7) < 1e-6, seen.join());
  need('corners that cross are refused', run(`gfdConvex(${quad}) && !gfdConvex([[0, 0], [10, 10], [10, 0], [0, 10]])`));
  need('the picture is fetched from the right place', run(`(() => { const src = { width: 20, height: 20, data: new Uint8ClampedArray(1600) }; for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const i = (y * 20 + x) * 4; src.data[i] = x * 10; src.data[i + 1] = y * 10; src.data[i + 3] = 255; } const out = { width: 10, height: 10, data: new Uint8ClampedArray(400) }; gfdWarp(src, out, [1, 0, 5, 0, 1, 3, 0, 0, 1]); return [0, 5, 9].every(x => [0, 4, 9].every(y => { const i = (y * 10 + x) * 4; return Math.abs(out.data[i] - (x + 5) * 10) <= 1 && Math.abs(out.data[i + 1] - (y + 3) * 10) <= 1; })); })()`));
  // the grids: marks lie on them, the tilings have a place under every mark, star lines meet
  for (const [type, looks] of [['square', ['grid', '4.4.4.4', '4.8.8', '3.3.4.3.4']], ['tri', ['grid', 'hex', '6.6.6', '3.3.3.3.3.3', '3.6.3.6', '3.12.12', '3.4.6.4', '4.6.12', '3.3.3.3.6']]]) for (const look of looks) {
    const got = run(`(() => { const G = { type: '${type}', o: [80, 70], a: [40, 9] }; G.b = gfdMul(G.a, '${type}' === 'square' ? [0, 1] : gfdOmega); const S = gfdShapes(G, '${look}', { x0: 0, y0: 0, x1: 300, y1: 200 }, 60), key = p => Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100), near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      // the same grid moved by one step has the same lines
      const T = gfdShapes(Object.assign({}, G, { o: [G.o[0] + G.a[0], G.o[1] + G.a[1]] }), '${look}', { x0: 0, y0: 0, x1: 300, y1: 200 }, 60), mids = R => R.lines.filter(l => '${look}' !== 'grid').map(l => [(l[0][0] + l[l.length - 1][0]) / 2, (l[0][1] + l[l.length - 1][1]) / 2]).filter(p => p[0] > 40 && p[0] < 260 && p[1] > 40 && p[1] < 160), other = mids(T), lost = mids(S).filter(p => !other.some(q => near(p, q) < 0.01)).length;
      const deep = S.stars.map(s => s[1]).filter(p => p[0] > 60 && p[0] < 240 && p[1] > 60 && p[1] < 140), alone = deep.filter(p => deep.filter(q => near(p, q) < 0.01).length < 2).length; return { lines: S.lines.length, stars: S.stars.length, dots: S.dots.length, lost, alone }; })()`);
    need(`${look} over the photo: repeats with the grid`, got.lines > 4 && got.dots > 20 && got.lost === 0, JSON.stringify(got)); if (!['grid', 'hex'].includes(look)) need(`${look}: star lines meet`, got.stars > 20 && got.alone === 0, JSON.stringify(got));
  }
  need('a grid as SVG and as PDF', run(`(() => { const G = { type: 'rosette', n: 7, o: [50, 40], a: [30, 4] }, rec = gfdRecord(G, 'star', 0, 100, 80, 1, null, ['#d3202f', '#1746b0']), s = gfdSVG(rec, 100, 80, 'x'); return s.includes('width="100.00mm"') && !/NaN/.test(s) && opsToPDFContent(rec.ops, MM_TO_PT / 10, 80 * MM_TO_PT, new Map(), new Map()).length > 200; })()`));
  // handing on
  need('squares with 4.8.8 open the Hankin Playground', run(`(() => { const T = ISLAMIC.TILINGS['4.8.8'].T1, r = gfdHandOn({ type: 'square', a: [90, 0], b: [0, 90] }, '4.8.8', 67.5, 30), P = gxParams('hankin'); return r + state.mode + state.generators.activeId + P.tiling + P.angle + (Math.abs(P.edge - 30 / Math.hypot(T.x, T.y)) <= 0.25); })()`) === 'hankingeneratorshankin4.8.867.5true');
  need('nine points open their rosette', run(`gfdHandOn({ type: 'rosette', n: 9, a: [60, 0] }, 'rays', 70, 60) + currentPattern().id + state.thetaOverride`) === 'plateislamic-rosette-970');
  need('thirteen points open the Kaleidoscope Studio', run(`gfdHandOn({ type: 'rosette', n: 13, a: [60, 0] }, 'rays', 0, 60) + gxParams('kaleido-studio').n`) === 'kaleido13');
  run(`state.mode = 'guided'; selectPattern(0); delete state.generators.ext.solids; delete globalThis.sldTest; delete globalThis.gfdTest;`);
  print(`solids: ${ids.length} solids with 6 nets each (${gaps} edges in all without room for a tab), ${drawn} drawings, slowest ${slow[0]} ms; exact: ${Object.keys(plates).length} plates and variations, ${Object.keys(gens).length} generators; grids: 12 kinds of marks with 40 tries each`);
};
