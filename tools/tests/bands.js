// Better bands (src/js/v11-ui-bands.js): strands and crossings as facts, and what is really drawn
module.exports = ({ run, need, near, print }) => {
  const T = run('({ bandStrands, bandWidth, bandPieces, bnRun, makeRng, makeFaces, mkArea })');
  const dist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / q)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  // Along every strand, over and under take turns, except beside a crossing that is reported as broken. Read from the strands alone
  function alternates(net) {
    let wrong = 0, links = 0;
    net.strands.forEach(st => {
      const list = st.passes.filter(p => p.level !== null), n = list.length;
      for (let i = 0; i < (st.closed ? n : n - 1); i++) { const p = list[i], q = list[(i + 1) % n]; if (p === q) { wrong++; continue; } links++; if (p.node.broken || q.node.broken) continue; if (p.level * q.level !== -1) wrong++; }
    });
    net.nodes.forEach(node => { if (node.cross.length < 2) return; if (node.cross[0].level !== 1 || node.cross[node.cross.length - 1].level !== -1 || node.cross.slice(1, -1).some(p => p.level !== 0)) wrong++; });
    return { wrong, links };
  }
  const line = (pts, closed) => ({ pts, closed: !!closed, kind: 'line', col: '#000000', a: 1, w: 0.4 });

  /* 1. closed curves drawn at random: they can always alternate, and the crossings are counted a second time, piece by piece */
  let crossings = 0, tried = 0;
  for (let seed = 1; tried < 60; seed++) {
    const rnd = T.makeRng(seed), curves = Array.from({ length: 1 + seed % 4 }, () => line(Array.from({ length: 5 + Math.floor(rnd() * 5) }, () => [rnd() * 80 - 40, rnd() * 80 - 40]), true));
    const segs = curves.flatMap((c, k) => c.pts.map((p, i) => ({ p, q: c.pts[(i + 1) % c.pts.length], k, i, n: c.pts.length }))), hits = [];
    segs.forEach((s, m) => segs.slice(0, m).forEach(t => {
      if (s.k === t.k && (Math.abs(s.i - t.i) === 1 || Math.abs(s.i - t.i) === s.n - 1)) return;
      const rx = s.q[0] - s.p[0], ry = s.q[1] - s.p[1], sx = t.q[0] - t.p[0], sy = t.q[1] - t.p[1], den = rx * sy - ry * sx, a = ((t.p[0] - s.p[0]) * sy - (t.p[1] - s.p[1]) * sx) / den, b = ((t.p[0] - s.p[0]) * ry - (t.p[1] - s.p[1]) * rx) / den;
      if (a > 0 && a < 1 && b > 0 && b < 1) hits.push([s.p[0] + rx * a, s.p[1] + ry * a]);
    }));
    const corners = curves.flatMap(c => c.pts), tight = hits.some((h, i) => hits.slice(0, i).concat(corners).some(o => Math.hypot(o[0] - h[0], o[1] - h[1]) < 1.2)) || segs.some(s => corners.some(c => c !== s.p && c !== s.q && dist(c, s.p, s.q) < 0.6));
    if (tight) continue;                      // almost three lines in a point: another case
    tried++;
    const net = T.bandStrands(curves, {}), turn = alternates(net); crossings += hits.length;
    need(`random curves ${seed}: the number of crossings`, net.stats.crossings === hits.length, `${net.stats.crossings}, counted ${hits.length}`);
    need(`random curves ${seed}: each curve is one closed strand`, net.strands.length === curves.length && net.strands.every(st => st.closed), net.strands.length);
    need(`random curves ${seed}: over and under alternate`, turn.wrong === 0 && net.stats.broken === 0, `${turn.wrong} wrong, ${net.stats.broken} given up`);
    const long = curves.reduce((sum, c) => sum + c.pts.reduce((s, p, i) => { const q = c.pts[(i + 1) % c.pts.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0), 0);
    near(`random curves ${seed}: no length is lost`, net.strands.reduce((sum, st) => sum + st.len, 0), long, 0.05 * hits.length + 0.01);
    const other = T.bandStrands(curves, { swap: true }), level = one => one.strands.map(st => st.passes.map(p => p.level)).flat();
    need(`random curves ${seed}: swapping changes every crossing`, level(net).every((v, i) => v === -level(other)[i]));
  }
  /* 2. cases with a known answer */
  const ring = (cx, cy, r) => ({ pts: Array.from({ length: 96 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 48), cy + r * Math.sin(i * Math.PI / 48)]), closed: true, kind: 'arc' });
  const three = T.bandStrands([ring(0, -8, 14), ring(-7, 4, 14), ring(7, 4, 14)], {});
  need('three rings: 3 strands, 6 crossings, all alternating', three.strands.length === 3 && three.stats.crossings === 6 && !three.stats.broken && !alternates(three).wrong, JSON.stringify(three.stats));
  const touch = T.bandStrands([ring(-10, 0, 10), ring(10, 0, 10)], {});
  need('two rings that touch do not cross', touch.strands.length === 2 && touch.stats.crossings === 0 && touch.stats.ends === 0, JSON.stringify(touch.stats));
  const star = T.bandStrands([0, 1, 2].map(i => line([[-20 * Math.cos(i * Math.PI / 3), -20 * Math.sin(i * Math.PI / 3)], [20 * Math.cos(i * Math.PI / 3), 20 * Math.sin(i * Math.PI / 3)]])), {});
  need('three lines in one point are one pile', star.stats.crossings === 1 && star.stats.multi === 1 && star.strands.length === 3 && !alternates(star).wrong, JSON.stringify(star.stats));
  const tee = T.bandStrands([line([[-20, 0], [20, 0]]), line([[0, 0], [0, 20]])], {});
  need('a line that ends at another one goes under it', tee.stats.crossings === 0 && tee.stats.ends === 1 && tee.stats.odd === 1 && tee.strands.length === 2, JSON.stringify(tee.stats));
  // A real case that cannot alternate: a lattice of three families of lines, all through common points
  const lattice = []; for (let k = -2; k <= 2; k++) [0, 60, 120].forEach(deg => { const a = deg * Math.PI / 180, nx = -Math.sin(a) * 8 * k, ny = Math.cos(a) * 8 * k; lattice.push(line([[nx - 40 * Math.cos(a), ny - 40 * Math.sin(a)], [nx + 40 * Math.cos(a), ny + 40 * Math.sin(a)]])); });
  const grid = T.bandStrands(lattice, {}); need('a lattice of triangles: what cannot alternate is said', grid.stats.multi > 5 && grid.stats.broken > 0 && !alternates(grid).wrong, JSON.stringify(grid.stats));
  // equal parts come out equal, wherever they stand
  const knot = (dx, dy, turn) => { const co = Math.cos(turn), si = Math.sin(turn); return { closed: true, kind: 'curve', pts: Array.from({ length: 240 }, (_, i) => { const t = i * Math.PI / 120, x = 6 * (Math.sin(t) + 2 * Math.sin(2 * t)), y = 6 * (Math.cos(t) - 2 * Math.cos(2 * t)); return [dx + x * co - y * si, dy + x * si + y * co]; }) }; };
  const hand = net => net.nodes.filter(n => n.cross.length === 2).map(n => Math.sign(Math.sin(2 * (n.cross[1].dir - n.cross[0].dir))));   // which way the lower band lies from the upper one
  const knots = T.bandStrands([knot(-30, 0, 0), knot(30, 5, 1), knot(0, 45, 2.3)], {}), hands = hand(knots);
  need('three equal knots: 9 crossings, all of the same hand', hands.length === 9 && new Set(hands).size === 1 && !knots.stats.broken, hands.join());

  /* 3. plates and generators: the strands, and then the drawing itself */
  const showPlate = id => run(`state.mode = 'guided'; selectPattern(PATTERNS.findIndex(p => p.id === '${id}')); state.currentStep = currentPattern().steps.length - 1; state.stepProgress = 1; state.guideOpacity = 0; rebuildGeometry();`);
  const showGen = id => run(`state.mode = 'generators'; state.generators.activeId = '${id}'; state.generators.stepIndex = 4; state.generators.celtic.weave = false;`);   // a knot has woven bands of its own, and the effect then leaves it alone
  run(`state.viewW = 700; state.viewH = 700; FX.stages.forEach(s => { state.fx[s.id].on = false; }); state.fx.bands = Object.assign({ on: false }, ctlDefaults(BN_PARAMS));`);
  let looked = 0, slow = [0, ''];
  const plates = ['islamic-periodic-4.8.8', 'islamic-periodic-6.6.6', 'islamic-periodic-3.6.3.6', 'islamic-periodic-3.12.12', 'islamic-rosette-8', 'islamic-rosette-12', 'knots-trinities', 'islamic-penrose-P3', 'islamic-periodic-4.4.4.4', 'islamic-periodic-3.4.6.4', 'islamic-periodic-4.6.12', 'flower-of-life', 'sri-yantra', 'metatrons-cube', 'islamic-sevenfold', 'gothic-arches'];
  const gens = ['celtic-knots', 'kolam', 'quilt', 'guilloche', 'wallpaper', 'borders', 'aperiodic'], can = new Set(plates.slice(0, 11).concat(gens.slice(0, 2)));   // can: these can alternate everywhere
  for (const id of plates.concat(gens)) {
    (plates.includes(id) ? showPlate : showGen)(id);
    const got = run(`(() => { const cap = makeCapture(), P = Object.assign(ctlDefaults(BN_PARAMS)), read = bnRead(cap.ops, P, () => false), net = bandStrands(read.lines, { join: P.join }), start = Date.now(), before = JSON.stringify(cap.ops), out = bnRun(cap.ops, P, { last: true, isGuide: () => false }), ms = Date.now() - start; return { net, w: bandWidth(net), out, ms, same: before === JSON.stringify(cap.ops), clip: read.clip, off: bnRun(cap.ops, P, { last: false }) === cap.ops }; })()`);
    const { net, w, out } = got, turn = alternates(net); if (got.ms > slow[0]) slow = [got.ms, id];
    need(`${id}: over and under alternate outside the ${net.stats.broken} reported crossings`, turn.wrong === 0, `${turn.wrong} of ${turn.links} wrong`);
    if (can.has(id)) need(`${id}: nothing had to be given up`, net.stats.broken === 0 && net.stats.crossings > 5, JSON.stringify(net.stats));
    need(`${id}: the ops it got are not changed, and a step on the way stays as it is`, got.same && got.off);
    need(`${id}: under 2 seconds`, got.ms < 2000, got.ms + ' ms');
    if (!can.has(id)) continue;
    // at each simple crossing the edges of the upper band run on over the lower one, and the lower band has none there
    const segs = [];
    out.filter(op => op.t === 'stroke').forEach(op => { let was = null, first = null; op.d.forEach(o => { if (o[0] === 'M') { was = first = [o[1], o[2]]; } else if (o[0] === 'L') { segs.push([was, [o[1], o[2]]]); was = [o[1], o[2]]; } else if (o[0] === 'Z' && was) segs.push([was, first]); }); });
    const off = p => segs.reduce((best, s) => Math.min(best, dist(p, s[0], s[1])), Infinity); let bad = 0, seen = 0;
    net.nodes.forEach(node => {
      if (node.cross.length !== 2 || seen > 60 || Math.hypot(node.x, node.y) > 34 || net.nodes.some(o => o !== node && Math.hypot(o.x - node.x, o.y - node.y) < 2.2 * w)) return;
      const [top, low] = node.cross, lean = Math.abs(Math.cos(top.dir - low.dir)), edge = (p, sg) => [node.x - Math.sin(p.dir) * sg * w / 2, node.y + Math.cos(p.dir) * sg * w / 2];
      const straight = p => p.strand.pts.filter(q => Math.hypot(q[0] - node.x, q[1] - node.y) < 1.5 * w).length < 2;
      if (!straight(top) || !straight(low) || lean > 0.8) return;
      seen++; looked++;
      [1, -1].forEach(sg => { if (off(edge(top, sg)) > 0.05) bad++; if (lean < 0.4 && off(edge(low, sg)) < 0.05) bad++; });
    });
    need(`${id}: drawn as worked out`, bad === 0, `${bad} edges at ${seen} crossings`);
    // every piece of a band is a closed area that other tools find again: the same middle lies in a face of the same size
    const inside = (p, pts) => { let odd = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > p[1]) !== (pts[j][1] > p[1]) && p[0] < pts[i][0] + (pts[j][0] - pts[i][0]) * (p[1] - pts[i][1]) / (pts[j][1] - pts[i][1])) odd = !odd; return odd; };
    const faces = run(`(ops => { const cap = mkRead(ops, 0.02); return makeFaces(cap.lines, { frame: cap.clip || undefined, snap: 0.03 }); })`)(out), pieces = T.bandPieces(net, { w, gap: 0, edge: got.clip }).pieces; let lost = 0, asked = 0;
    pieces.forEach(pc => {
      if (pc.loops.length > 1 || pc.mid.length < 2 || pc.loops[0].some(p => Math.hypot(p[0], p[1]) > 40)) return;
      const area = Math.abs(T.mkArea(pc.loops[0])), k = Math.floor((pc.mid.length - 1) / 2), c = [(pc.mid[k][0] + pc.mid[k + 1][0]) / 2, (pc.mid[k][1] + pc.mid[k + 1][1]) / 2]; asked++;
      if (!faces.some(f => Math.abs(f.area - area) < 0.02 * area + 0.1 && inside(c, f.pts))) lost++;
    });
    need(`${id}: the ${asked} pieces of the bands close`, asked > 0 && lost === 0, `${lost} of ${asked} do not`);
  }
  need('enough crossings were looked at in the drawings', looked > 100, looked);

  showGen('celtic-knots');
  need('a drawing with woven bands of its own is left alone', run(`(() => { state.generators.celtic.weave = true; const ops = makeCapture().ops, same = bnRun(ops, ctlDefaults(BN_PARAMS), { last: true, isGuide: () => false }) === ops; state.generators.celtic.weave = false; return same; })()`));

  /* 4. the looks, and the way through the program */
  showPlate('islamic-periodic-4.8.8');
  const cap = set => run(`(set => { Object.assign(state.fx.bands, ctlDefaults(BN_PARAMS), { on: true }, set); const cap = makeCapture(); state.fx.bands.on = false; return cap; })`)(set);
  const plain = run('makeCapture()'), weave = cap({}), flow = cap({ look: 'outline' }), twice = cap({ look: 'double' }), none = cap({ fill: 'none' }), far = one => Math.max(...one.lines.flatMap(l => l.pts.map(p => Math.hypot(p[0], p[1]))));
  need('bands stay inside the frame', far(weave) <= far(plain) + 0.03 && far(flow) <= far(plain) + 0.03, `${far(weave)}, frame ${far(plain)}`);
  need('double lines and bands without colour have no fills', !twice.fills.length && !none.fills.length && weave.fills.length > 20);
  need('bands that flow together: closed outlines', flow.fills.length >= 1 && flow.fills[0].holes.length > 10, flow.fills.length);
  need('strand colours: 8 strands, 8 colours', new Set(cap({ fill: 'strand' }).fills.map(f => f.col)).size === 8);
  need('the frame can be a band', cap({ frame: 'band' }).lines.length > 0);
  need('a link brings the bands back', run(`(() => { state.fx.bands = Object.assign({}, state.fx.bands, { on: true, look: 'double', mm: 1.7, swap: true }); const link = '#a=' + shareLink().split('#a=')[1]; state.fx.bands = Object.assign({ on: false }, ctlDefaults(BN_PARAMS)); openLinkSettings(link); const now = state.fx.bands; return now.on && now.look === 'double' && now.mm === 1.7 && now.swap; })()`) === true);
  need('every setting has an explanation', run(`BN_PARAMS.every(p => p.tip && p.tip.length <= 190)`));
  run(`state.fx.bands = Object.assign({ on: false }, ctlDefaults(BN_PARAMS))`);
  print(`bands: ${tried} sets of random closed curves with ${crossings} crossings; ${looked} crossings compared in the drawings; slowest ${slow[0]} ms (${slow[1]})`);
};
