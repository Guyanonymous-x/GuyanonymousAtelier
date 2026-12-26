// Quilt, cross-stitch and mosaic (src/js/v11-ui-crafts.js): counts, sizes, and shapes that fit
module.exports = ({ run, need, near, print }) => {
  const T = run('({ makeCapture, makeFaces, cfQuilt, cfQuiltFrame, cfQuiltPages, cfQuiltWords, cfPack, cfSheets, cfStitch, cfStitchPages, cfStitchPlan, cfStitchWords, cfThread, cfMosaic, cfMosaicPages, cfMosaicWords, cfColours, cfNum, mkArea, PAPERS, CF_FINE, makeRng })');
  const std = { quilt: run('ctlDefaults(CF_QUILT)'), stitch: run('ctlDefaults(CF_STITCH)'), mosaic: run('ctlDefaults(CF_MOSAIC)') }, wish = (what, set) => Object.assign({}, std[what], set);
  const dist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / q)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const rim = (p, pts) => pts.reduce((best, q, i) => Math.min(best, dist(p, q, pts[(i + 1) % pts.length])), Infinity);
  const inside = (p, pts) => { let odd = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > p[1]) !== (pts[j][1] > p[1]) && p[0] < pts[i][0] + (pts[j][0] - pts[i][0]) * (p[1] - pts[i][1]) / (pts[j][1] - pts[i][1])) odd = !odd; return odd; };
  const size = pts => Math.abs(T.mkArea(pts)), sum = list => list.reduce((all, v) => all + v, 0);
  const showPlate = id => run(`state.mode = 'guided'; selectPattern(PATTERNS.findIndex(p => p.id === '${id}')); state.currentStep = currentPattern().steps.length - 1; state.stepProgress = 1; state.illumination = 'lapis'; rebuildGeometry();`);
  const showGen = id => run(`state.mode = 'generators'; state.generators.activeId = '${id}'; state.generators.stepIndex = 4;`);
  // every page: no broken numbers, nothing outside the paper apart from what is clipped, and balanced
  function pagesOK(what, pages) {
    let bad = 0, out = 0;
    pages.forEach(pg => { let depth = 0, clips = [0]; pg.rec.ops.forEach(op => { if (op.t === 'save') { depth++; clips.push(clips[clips.length - 1]); } else if (op.t === 'restore') { depth--; clips.pop(); } else if (op.t === 'clip') clips[clips.length - 1]++; const nums = op.d ? op.d.flatMap(o => o.slice(1)) : op.t === 'text' ? [op.x, op.y, op.size] : []; if (nums.some(v => !Number.isFinite(v))) bad++; if (op.d && !clips[clips.length - 1] && op.d.some(o => o.slice(1).some((v, i) => v < -0.5 || v > (i % 2 ? pg.hPx : pg.wPx) + 0.5))) out++; if (op.t === 'text' && !clips[clips.length - 1] && (op.x < 0 || op.x > pg.wPx || op.y < 0 || op.y > pg.hPx)) out++; }); if (depth !== 0) bad++; });
    need(`${what}: ${pages.length} pages without a broken number, and nothing beside the paper`, pages.length > 0 && !bad && !out, `${bad} broken, ${out} outside`);
  }
  run(`state.viewW = 700; state.viewH = 700; state.guideOpacity = 0; FX.stages.forEach(s => { state.fx[s.id].on = false; });`);

  /* ---------------- quilt ---------------- */
  let patches = 0;
  for (const [id, show, set] of [['quilt', showGen, {}], ['islamic-periodic-4.8.8', showPlate, {}], ['islamic-periodic-4.8.8', showPlate, { edge: 'block', unit: 'in', inch: 40 }], ['flower-of-life', showPlate, { seam: '10' }], ['islamic-rosette-12', showPlate, { cm: 40 }]]) {
    show(id); const P = wish('quilt', set), cap = T.makeCapture(T.CF_FINE), faces = T.makeFaces(cap.lines, { fills: cap.fills, snap: 0.02, frame: T.cfQuiltFrame(P, cap) }), Q = T.cfQuilt(faces, P), what = `quilt ${id}${set.edge ? ' as a block' : ''}`;
    const wide = P.unit === 'in' ? P.inch * 25.4 : P.cm * 10, seam = +P.seam; patches += Q.patches;
    near(`${what}: the finished width`, Q.w, wide, 1e-6);
    need(`${what}: the counts add up to all patches`, sum(Q.groups.map(g => g.count)) === faces.length && sum(Q.colours.map(e => e.n)) === faces.length, faces.length);
    const real = sum(Q.groups.map(g => g.count * (size(g.pts) - sum(g.holes.map(size))))), all = (faces.stats.outside - 0) * Q.k * Q.k;
    near(`${what}: the finished patches together are the whole quilt`, real / all, 1, 0.004);
    let off = 0; Q.groups.forEach(g => { const cut = g.cut.find(pts => !pts.hole); g.pts.forEach((p, i) => { const q = g.pts[(i + 1) % g.pts.length], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 25 && Math.abs(rim(mid, cut) - seam) > 0.12) off++; }); if (cut.some(p => rim(p, g.pts) < seam - 0.05)) off++; });
    need(`${what}: the cutting line runs ${seam} mm outside the sewing line`, off === 0, off + ' places');
    // the warnings counted again from the faces
    const hole = faces.filter(f => f.holes.length).length, thin = faces.filter(f => 2 * f.inR * Q.k < P.thin).length;
    need(`${what}: patches with a hole and narrow patches are named`, Q.warn.holes === hole && Math.abs(Q.warn.thin - thin) <= faces.length * 0.02, `${Q.warn.holes} and ${Q.warn.thin}, counted ${hole} and ${thin}`);
    const W = 190, H = 265, pack = T.cfPack(Q.groups, W, H), placed = pack.pages.flat().map(o => o.g).concat(pack.large);
    need(`${what}: each template is there once`, placed.length === Q.groups.length && new Set(placed).size === placed.length);
    let clash = 0; pack.pages.forEach(list => list.forEach((o, i) => { if (o.x + o.g.lie.w > W + 1e-6 || o.y + o.g.lie.h > H + 1e-6) clash++; list.slice(0, i).forEach(r => { if (o.x < r.x + r.g.lie.w && r.x < o.x + o.g.lie.w && o.y < r.y + r.g.lie.h && r.y < o.y + o.g.lie.h) clash++; }); })); need(`${what}: templates lie on the sheet and beside each other`, clash === 0, clash);
    pagesOK(what, T.cfQuiltPages(Q, P, T.PAPERS.a4, 'Test')); need(`${what}: it says what was counted`, T.cfQuiltWords(Q, P, 3).some(s => String(s).includes(String(faces.length))));
  }
  const mirror = run(`(() => { const tri = [[0, 0], [30, 0], [0, 10]], face = (pts, col) => ({ pts, holes: [], area: 150, inR: 4, centre: [5, 3], col, minAngle: 18, curved: false }); return cfQuilt([face(tri, '#ff0000'), face(tri.map(p => [-p[0] - 5, p[1]]).reverse(), '#ff0000'), face(tri.map(p => [p[0] + 40, p[1]]), '#0000ff')], ctlDefaults(CF_QUILT)); })()`);
  need('quilt: a mirrored patch has the same template and is counted as mirrored, another colour has its own', mirror.groups.length === 2 && mirror.groups.some(g => g.count === 2 && g.pairs === 1) && mirror.warn.sharp === 3, mirror.groups.map(g => g.count + '/' + g.pairs).join());
  need('inches in eighths', T.cfNum(25.4 * 3.125, 'in') === '3 1/8' && T.cfNum(25.4 * 6.5, 'in') === '6 1/2' && T.cfNum(25.4 * 0.75, 'in') === '3/4' && T.cfNum(25.4 * 2, 'in') === '2', T.cfNum(25.4 * 3.125, 'in'));
  // sheets cover everything, with the overlap they promise
  for (const [w, h] of [[600, 600], [185, 260], [1000, 300], [277, 500]]) {
    const plan = T.cfSheets(T.PAPERS.a4, w, h), last = plan.list[plan.list.length - 1], next = plan.list[1];
    need(`sheets for ${w} × ${h}`, last.x + plan.aw >= w - 1e-6 && last.y + plan.ah >= h - 1e-6 && (!next || next.col === 0 || Math.abs(plan.list[0].x + plan.aw - next.x - 10) < 1e-6), JSON.stringify(plan.list.slice(-1)));
  }

  /* ---------------- cross-stitch ---------------- */
  const made = (lines, fills) => ({ lines: lines.map(pts => ({ pts, closed: false, col: '#101010', a: 1, w: 0.4, kind: 'line' })), fills: fills || [], clip: null, box: { x0: -45, y0: -45, x1: 45, y1: 45, w: 90, h: 90 } });
  const row = T.cfStitch(made([[[-45, 0], [45, 0]]]), wish('stitch', { n: 91 }));
  need('stitch: a level line is one row of 91 stitches', row.count === 91 && row.cells.slice(45 * 91, 46 * 91).every(v => v === 0), row.count);
  const slant = T.cfStitch(made([[[-45, -45], [45, 45]]]), wish('stitch', { n: 61 })); need('stitch: a diagonal is one stitch in every row', slant.count === 61, slant.count);
  const block = T.cfStitch(made([], [{ pts: [[-15, -15], [15, -15], [15, 15], [-15, 15]], holes: [], col: '#3060a0', a: 1 }]), wish('stitch', { n: 91 })); near('stitch: a coloured square of a third of the width', block.count, 30 * 30, 62);
  let stitches = 0;
  for (const [id, show] of [['quilt', showGen], ['islamic-periodic-4.8.8', showPlate], ['flower-of-life', showPlate], ['islamic-rosette-12', showPlate], ['apollonian', showGen]]) {
    show(id); const P = wish('stitch', { n: 101 }), S = T.cfStitch(T.makeCapture(), P), what = 'stitch ' + id; stitches += S.count;
    need(`${what}: the key adds up to the chart`, sum(S.colours.map(e => e.n)) === S.count && S.cells.filter(v => v >= 0).length === S.count && S.colours.every((e, i) => S.cells.filter(v => v === i).length === e.n));
    need(`${what}: at most 8 colours, the most used first`, S.colours.length <= 8 && S.colours.every((e, i, all) => !i || all[i - 1].n >= e.n), S.colours.length);
    let odd = 0; for (let y = 0; y < S.rows; y++) for (let x = 0; x < S.cols; x++) if (S.cells[y * S.cols + x] !== S.cells[y * S.cols + S.cols - 1 - x]) odd++;
    need(`${what}: a symmetrical drawing gives a symmetrical chart`, odd <= S.cells.length * 0.02, `${odd} of ${S.cells.length} squares differ`);
    for (const paper of [T.PAPERS.a4, T.PAPERS.letter]) for (const cell of [0, 2, 4.5]) {
      const plan = T.cfStitchPlan(S, Object.assign({}, P, { cell }), paper), times = new Uint8Array(S.cells.length); plan.list.forEach(o => { for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) times[y * S.cols + x]++; });
      need(`${what}: each square is on one sheet (${paper.name}, ${cell} mm)`, times.every(v => v === 1) && plan.list.every(o => o.w * plan.q <= (plan.wide ? paper.h : paper.w) - 20 && o.h * plan.q <= (plan.wide ? paper.w : paper.h) - 30));
    }
    pagesOK(what, T.cfStitchPages(S, P, T.PAPERS.letter, 'Test'));
  }
  need('stitch: 140 stitches on 14 to the inch are 10 inches', T.cfStitchWords({ cols: 140, rows: 140, count: 5, colours: [], single: 0, crowded: 0 }, wish('stitch', {}), { q: 3, list: [1] }).some(s => String(s).includes('25.4 × 25.4 cm (10 × 10 in)')));
  need('stitch: lines that lie too close together are named', T.cfStitchWords(Object.assign({}, row, { crowded: 0.4 }), wish('stitch', {}), { q: 3, list: [1] }).some(s => s.kind === 'warn'));
  near('stitch: thread for 1000 crosses with 2 strands on 14 to the inch, in metres', T.cfThread(1000, 14, 2), 3.65, 0.05);
  const many = Array.from({ length: 3000 }, (_, i) => ({ col: '#' + ((i * 5571) % 16777216).toString(16).padStart(6, '0'), n: 1 + i % 7 })), few = T.cfColours(many, 12);
  need('3000 colours become 12, and none is lost', few.list.length === 12 && sum(few.list.map(e => e.n)) === sum(many.map(e => e.n)) && many.every(e => few.of.has(e.col)), few.list.length);

  /* ---------------- mosaic ---------------- */
  let tiles = 0, slow = 0;
  for (const [id, show, set] of [['quilt', showGen, {}], ['islamic-periodic-4.8.8', showPlate, {}], ['flower-of-life', showPlate, { tile: 8, joint: 2 }], ['knots-trinities', showPlate, { turn: 30, rim: false }], ['islamic-rosette-12', showPlate, { cm: 90, tile: 15 }]]) {
    show(id); const P = wish('mosaic', set), start = Date.now(), M = T.cfMosaic(T.makeCapture(), P), what = 'mosaic ' + id; slow = Math.max(slow, Date.now() - start); tiles += M.tiles.length;
    near(`${what}: the finished width`, M.w, P.cm * 10, 1e-6);
    need(`${what}: the counts add up`, M.whole + M.cut === M.tiles.length && sum(M.colours.map(e => e.whole)) === M.whole && sum(M.colours.map(e => e.cut)) === M.cut && M.colours.every((e, i) => M.tiles.filter(t => t.c === i).length === e.whole + e.cut), M.tiles.length);
    let wrong = 0, out = 0; M.tiles.forEach(t => { const area = size(t.pts); if (!t.cut && Math.abs(area - P.tile * P.tile) > 0.16 * P.tile * P.tile) wrong++; if (area > P.tile * P.tile * 1.001) wrong++; if (t.pts.some(p => !inside(p, M.region) && rim(p, M.region) > P.tile * 0.12)) out++; });
    need(`${what}: whole tiles are squares of ${P.tile} mm`, wrong === 0, wrong); need(`${what}: no tile lies outside the edge`, out === 0, out);
    // points strewn over it: never two tiles in one place, and the joints are no wider than they must be
    const rnd = T.makeRng(7), at = new Map(), cell = P.tile * 2; M.tiles.forEach(t => { const xs = t.pts.map(p => p[0]), ys = t.pts.map(p => p[1]); for (let i = Math.floor(Math.min(...xs) / cell); i <= Math.floor(Math.max(...xs) / cell); i++) for (let j = Math.floor(Math.min(...ys) / cell); j <= Math.floor(Math.max(...ys) / cell); j++) { const key = i + ',' + j; if (!at.has(key)) at.set(key, []); at.get(key).push(t); } });
    let twice = 0, covered = 0, asked = 0; for (let i = 0; i < 20000; i++) { const p = [rnd() * M.w, rnd() * M.h]; if (!inside(p, M.region)) continue; asked++; const n = (at.get(Math.floor(p[0] / cell) + ',' + Math.floor(p[1] / cell)) || []).filter(t => inside(p, t.pts)).length; if (n > 1) twice++; if (n) covered++; }
    need(`${what}: tiles do not overlap`, twice <= asked * 0.0005, `${twice} of ${asked} points`);
    const best = (P.tile / (P.tile + P.joint)) ** 2; need(`${what}: well filled`, covered / asked > best - 0.17, `${(100 * covered / asked).toFixed(1)}% tiles, a plain grid has ${(100 * best).toFixed(1)}%`);
    pagesOK(what, T.cfMosaicPages(M, P, T.PAPERS.a4, 'Test'));
  }
  need('mosaic: too many tiles are refused, with a number', T.cfMosaic(T.makeCapture(), wish('mosaic', { cm: 300, tile: 5 })).tooMany === true);

  /* ---------------- the rest ---------------- */
  // with bands switched on, the bands are what is made
  showPlate('islamic-periodic-4.8.8'); const plain = T.makeFaces(T.makeCapture().lines, {}).length; run('Object.assign(state.fx.bands, { on: true })'); const banded = T.makeCapture(), P = wish('quilt', {}), more = T.makeFaces(banded.lines, { fills: banded.fills, frame: T.cfQuiltFrame(P, banded) }); run('state.fx.bands.on = false');
  need('bands can be made into a quilt as well', more.length > plain && !!T.cfQuilt(more, P), `${plain} and ${more.length}`);
  need('every setting has an explanation of at most 190 letters', run(`[...CF_QUILT, ...CF_STITCH, ...CF_MOSAIC].every(p => p.tip && p.tip.length <= 190)`));
  need('the three tabs are in the window', run(`['quilt', 'stitch', 'mosaic'].every(id => MAKE_UI.tabs.some(t => t.id === id))`));
  print(`crafts: ${patches} patches, ${stitches} stitches and ${tiles} tiles checked; slowest mosaic ${slow} ms`);
};
