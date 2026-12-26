// Rose windows, Celtic knots in any shape and labyrinths (src/js/v11-gen-gothic-*.js, src/js/v11-ui-gothic.js)
const fs = require('fs'), path = require('path');
module.exports = ({ run, need, near, print }) => {
  const TAU = Math.PI * 2, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const area = pts => pts.reduce((sum, p, i) => { const q = pts[(i + 1) % pts.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  const inside = (pts, p) => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const u = pts[i], v = pts[j]; if ((u[1] > p[1]) !== (v[1] > p[1]) && p[0] < (v[0] - u[0]) * (p[1] - u[1]) / (v[1] - u[1]) + u[0]) on = !on; } return on; };
  const turn = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const crosses = (a, b, c, d) => { const u = turn(a, b, c), v = turn(a, b, d), s = turn(c, d, a), t = turn(c, d, b); return Math.min(Math.abs(u), Math.abs(v), Math.abs(s), Math.abs(t)) > 1e-12 && u * v < 0 && s * t < 0; };
  const boxOf = pts => pts.reduce((box, p) => [Math.min(box[0], p[0]), Math.min(box[1], p[1]), Math.max(box[2], p[0]), Math.max(box[3], p[1])], [Infinity, Infinity, -Infinity, -Infinity]);
  const selfCross = pts => { let count = 0; const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); for (let j = i + 2; j < n; j++) { if (!i && j === n - 1) continue; const c = pts[j], d = pts[(j + 1) % n]; if (Math.max(c[0], d[0]) < x0 || Math.min(c[0], d[0]) > x1 || Math.max(c[1], d[1]) < y0 || Math.min(c[1], d[1]) > y1) continue; if (crosses(a, b, c, d)) count++; } } return count; };
  const params = (id, set) => run(`(set => Object.assign(ctlDefaults(GX['${id}'].params), set))`)(set || {});
  run('state.viewW = 900; state.viewH = 600; state.mode = "generators"; state.tileCount = 1;');

  for (const id of ['rose-window', 'knot-shapes', 'labyrinth-designer']) need(`${id}: five steps, each with a title and words`, run(`GENERATOR_STEPS['${id}'].length === 5 && GENERATOR_STEPS['${id}'].every(step => typeof step[0] === 'string' && typeof step[1] === 'string' && step[1].length > 20)`));

  /* ---------------- rose windows ---------------- */
  const R = 45, plan = run('gtrPlan'), kinds = run('GTR_KINDS').map(one => one[0]); let windows = 0;
  const check = (name, set) => {
    const P = params('rose-window', set), got = plan(P, R); windows++;
    const broken = got.pieces.filter(one => one.pts.length < 3 || !one.pts.every(p => p.every(Number.isFinite)) || Math.abs(area(one.pts)) < 0.005); need(`${name}: every piece is a real closed shape`, !broken.length, broken.map(one => one.key).slice(0, 5).join(' '));
    need(`${name}: no piece leaves the window`, got.pieces.every(one => one.pts.every(p => Math.hypot(p[0], p[1]) <= got.b + 1e-3)));
    got.rings.forEach((ring, no) => {
      const list = got.pieces.filter(one => one.ring === no + 1 && one.key.startsWith(`${no + 1}a0.`)); need(`${name}: ring ${no + 1} has its number of lights`, list.length === ring.n, `${list.length} of ${ring.n}`);
      if (list.length) near(`${name}: ring ${no + 1}, all lights are equal`, Math.abs(area(list[0].pts)), Math.abs(area(list[list.length - 1].pts)), 1e-6);
    });
    // no two pieces of glass lie over each other: no point of one is well inside another
    if (P.show === 'stone') { const boxes = got.pieces.map(one => boxOf(one.pts)); let over = 0; got.pieces.forEach((one, i) => got.pieces.forEach((two, j) => { if (i === j || boxes[i][0] > boxes[j][2] || boxes[i][2] < boxes[j][0] || boxes[i][1] > boxes[j][3] || boxes[i][3] < boxes[j][1]) return; if (one.pts.some(p => inside(two.pts, p))) over++; })); need(`${name}: no two lights overlap`, over === 0, String(over)); }
    return got;
  };
  check('standard rose', {});
  for (const kind of kinds) for (const n of [4, 5, 12, 32]) check(`${kind} ${n}`, { rings: 1, k1: kind, n1: n });
  const starts = run(`GX['rose-window'].params.filter(p => p.label === 'Ready beginnings').map(p => Object.values(p).find(Array.isArray))[0]`);
  need('rose: ready beginnings are there', starts && starts.length >= 4); starts.forEach(one => check('rose ' + one.label, one.set));
  for (const n of [4, 7, 16, 32]) {   // touching circles, from the number of lights alone
    const P = params('rose-window', { rings: 1, k1: 'round', n1: n, bar: 1 }), got = plan(P, R), circle = got.rings[0].how.circles[0], want = got.b * Math.sin(Math.PI / n) / (1 + Math.sin(Math.PI / n)), at = Math.hypot(circle[0], circle[1]);
    near(`round lights, ${n}: radius`, circle[2], want, 1e-9); near(`round lights, ${n}: they touch the outer circle`, at + circle[2], got.b, 1e-9); near(`round lights, ${n}: they touch each other`, 2 * at * Math.sin(Math.PI / n), 2 * circle[2], 1e-9);
  }
  {
    const faces = run(`(() => { state.generators.activeId = 'rose-window'; gxSet('rose-window', { show: 'lines' }); state.generators.stepIndex = 4; const found = makeFaces(makeCapture().lines); return { many: !!found.tooMany, n: found.length, stats: found.stats }; })()`), P = run(`gxParams('rose-window')`), got = plan(P, run('state.baseRadiusMM || 45'));
    need('rose as single lines: all pieces of glass are closed areas for the stained glass tab', !faces.many && faces.n >= got.pieces.length, `${faces.n} areas, ${got.pieces.length} pieces`);
    run(`gxSet('rose-window', { show: 'stone' })`);
  }
  need('painted lights come back through a link', run(`(() => { gxSet('rose-window', { paint: ['1a0.0=3', '1a0.4=6'] }); const link = '#a=' + shareLink().split('#a=')[1]; gxSet('rose-window', { paint: [] }); openLinkSettings(link); return gxParams('rose-window').paint.join(); })()`) === '1a0.0=3,1a0.4=6');

  /* ---------------- knots ---------------- */
  const make = run('gtkMake'); let knots = 0, crossings = 0;
  const knot = (name, set) => {
    const P = params('knot-shapes', set), got = make(P, R); knots++;
    const seen = new Map(); let turnsOver = 0;
    got.strands.forEach((nodes, no) => { const list = nodes.filter(node => node.t === 'X').map(node => ({ e: node.e, over: node.fam !== !!P.flip })); list.forEach((one, i) => { if (list.length > 1 && one.over === list[(i + 1) % list.length].over) turnsOver++; if (!seen.has(one.e)) seen.set(one.e, []); seen.get(one.e).push({ over: one.over, no }); }); if (list.length % 2) turnsOver++; });
    need(`${name}: over and under by turns along every strand`, turnsOver === 0, String(turnsOver));
    need(`${name}: one strand over and one under at every crossing`, [...seen.values()].every(two => two.length === 2 && two[0].over !== two[1].over));
    need(`${name}: every place that is not broken is a crossing`, seen.size === got.plan.cross.length - [...got.breaks.keys()].length, `${seen.size}, ${got.plan.cross.length}, ${got.breaks.size}`); crossings += seen.size;
    need(`${name}: the ends under a band meet its edge`, got.bad === 0, String(got.bad));
    need(`${name}: stays in its room`, got.pieces.every(one => one.loops.every(loop => loop.every(p => Math.abs(p[0]) <= R * 1.03 && Math.abs(p[1]) <= R * 1.03))));
    // what is drawn: at the middle of a crossing lies the band of the upper strand, and no other
    if (P.style === 'plain') { let wrong = 0; const boxes = got.pieces.map(one => boxOf(one.loops[0])); seen.forEach((two, e) => { const m = got.plan.edges[e].mid, top = two.find(one => one.over).no, on = got.pieces.filter((one, i) => m[0] >= boxes[i][0] && m[0] <= boxes[i][2] && m[1] >= boxes[i][1] && m[1] <= boxes[i][3] && one.loops.filter(loop => inside(loop, m)).length % 2 === 1); if (on.length !== 1 || on[0].strand !== top) wrong++; }); need(`${name}: the drawing shows the upper band at every crossing`, wrong === 0, `${wrong} of ${seen.size}`); }
    return got;
  };
  knot('standard knot', {});
  for (const shape of ['square', 'circle', 'ring', 'triangle', 'cross', 'heart', 'frame', 'letter', 'own']) for (const more of [{}, { scheme: 'none' }, { amount: 45, seed: 77, scheme: 'free', turns: 'round' }, { flip: true, style: 'double', turns: 'all' }]) knot(`${shape} ${JSON.stringify(more)}`, Object.assign({ shape, thick: 1 }, more, shape === 'square' ? {} : { thick: 2 }));
  for (const corners of ['through', 'own', 'large']) knot('frame ' + corners, { shape: 'frame', cols: 12, rows: 9, thick: 2, corners }); knot('cross with ring', { shape: 'cross', cols: 9, thick: 1, wheel: true }); knot('long cross', { shape: 'cross', cols: 7, rows: 11, thick: 1, latin: true });
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') knot('letter ' + letter, { shape: 'letter', letter, thick: 1 });
  for (const shape of ['square', 'circle', 'ring', 'triangle', 'cross', 'heart', 'frame', 'letter']) for (const how of ['gtkJoin', 'gtkNext']) { const P = params('knot-shapes', { shape, thick: 2 }), set = run(how)(P); need(`${shape}: ${how} gives one single strand`, make(Object.assign({}, P, set), run('state.baseRadiusMM || 45')).strands.length === 1); }
  need('breaks and own cells come back through a link', run(`(() => { state.generators.activeId = 'knot-shapes'; const P = gxParams('knot-shapes'); Object.assign(P, { shape: 'own', cells: '7.5.7' }); P.brk = gtkOwnText(P, new Map([[3, 1], [5, 2]])); gxSet('knot-shapes', P); const was = P.brk, link = '#a=' + shareLink().split('#a=')[1]; gxSet('knot-shapes', { brk: '', cells: '1' }); openLinkSettings(link); const Q = gxParams('knot-shapes'); return Q.brk === was && Q.cells === '7.5.7' && gtkOwn(Q).get(5) === 2; })()`) === true);
  need('a knot without cells draws nothing and says so', run(`(() => { const P = Object.assign(ctlDefaults(GX['knot-shapes'].params), { shape: 'own', cells: '0' }); return gtkMake(P, 45).pieces.length === 0; })()`));

  /* ---------------- labyrinths ---------------- */
  const lab = run('gtlMake'), place = run('gtlPlace'); let labs = 0;
  const ORDER = { 11: '5,6,11,10,9,8,7,8,9,10,11,10,9,8,7,6,5,4,3,2,1,2,3,4,5,4,3,2,1,6,7' };   // the circuits of Chartres in the order in which they are walked, 1 is the outermost
  const CLASSIC = { 3: '1,2,3', 7: '3,2,1,4,7,6,5', 11: '5,2,3,4,1,6,11,8,9,10,7', 15: '7,2,5,4,3,6,1,8,15,10,13,12,11,14,9' };   // the same for the classical ones, counted from outside
  const noWall = (name, got) => { let hits = 0; for (let i = 1; i < got.path.length; i++) { const a = got.path[i - 1], b = got.path[i], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); got.walls.forEach(wall => { for (let j = 1; j < wall.pts.length; j++) { const c = wall.pts[j - 1], d = wall.pts[j]; if (Math.max(c[0], d[0]) < x0 || Math.min(c[0], d[0]) > x1 || Math.max(c[1], d[1]) < y0 || Math.min(c[1], d[1]) > y1) continue; if (crosses(a, b, c, d)) hits++; } }); } need(`${name}: the path never crosses a wall`, hits === 0, String(hits)); };
  const whole = (name, got) => {
    need(`${name}: the walls are one closed outline that never crosses itself`, selfCross(got.solid) === 0, String(selfCross(got.solid)));
    const step = Math.max(1, Math.floor(got.path.length / 300)); need(`${name}: the path is free of the walls`, got.path.every((p, i) => i % step || !inside(got.solid, p)));
    need(`${name}: the path does not cross itself`, selfCross(got.path.concat([[got.path[got.path.length - 1][0] + 1e-9, got.path[got.path.length - 1][1]]])) <= 1 && (() => { let hits = 0; for (let i = 1; i < got.path.length; i++) for (let j = i + 2; j < got.path.length; j++) if (crosses(got.path[i - 1], got.path[i], got.path[j - 1], got.path[j])) hits++; return hits === 0; })());
  };
  for (const medc of ['3', '5', '7', '11']) for (const outline of ['round', 'octagon', 'square']) for (const bend of ['round', 'square']) {
    const name = `medieval ${medc} ${outline} ${bend}`, n = +medc, got = lab(params('labyrinth-designer', { medc, outline, turn: bend })); labs++;
    // every circuit in every quarter, once: measured on the drawn path, by the place of its points
    const long = new Map(), order = [], size = p => { const x = Math.abs(p[0]), y = Math.abs(p[1]); return outline === 'round' ? Math.hypot(x, y) : outline === 'square' ? Math.max(x, y) : Math.max(x, y, (x + y) / Math.SQRT2); };
    for (let i = 1; i < got.path.length; i++) {
      const a = got.path[i - 1], b = got.path[i], parts = Math.max(1, Math.ceil(far(a, b) / 0.01));
      for (let k = 0; k < parts; k++) { const t = (k + 0.5) / parts, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ring = n - (size(p) - got.Rc) / got.pitch + 0.5; if (Math.abs(ring - Math.round(ring)) > 0.05 || ring < 0.5 || ring > n + 0.5) continue; const quarter = Math.floor(((Math.atan2(-p[0], p[1]) + TAU) % TAU) / (TAU / 4)), key = Math.round(ring) + ',' + quarter; if (!long.has(key)) long.set(key, []); const list = long.get(key), last = list[list.length - 1]; if (last && i - last.i < 40 && far(last.p, p) < 0.06) { last.len += far(a, b) / parts; last.p = p; last.i = i; } else list.push({ len: far(a, b) / parts, p, i }); }
    }
    const missing = []; let twice = 0; for (let ring = 1; ring <= n; ring++) for (let quarter = 0; quarter < 4; quarter++) { const list = (long.get(ring + ',' + quarter) || []).filter(one => one.len > 2.2 * got.pitch), all = (n - ring + 0.5) * got.pitch + got.Rc, full = all * (outline === 'round' ? Math.PI / 2 : outline === 'square' ? 2 : 4 * Math.tan(Math.PI / 8)), sum = (long.get(ring + ',' + quarter) || []).reduce((one, two) => one + two.len, 0); if (sum < full - 3.2 * got.pitch || sum <= 0) missing.push(ring + ',' + quarter); if (sum > full * 1.02) twice++; void list; }
    need(`${name}: the path visits every circuit in every quarter`, !missing.length, missing.join(' ')); need(`${name}: and none twice`, twice === 0, String(twice));
    got.way.forEach(([ring, len]) => { order.push(ring); need(`${name}: one or two quarters at a time`, Math.abs(len) <= 2); }); if (ORDER[medc]) need(`${name}: the order of Chartres`, order.join() === ORDER[medc], order.join());
    const count = new Map(); let axis = 0; got.way.forEach(([ring, len]) => { for (let k = 0; k < Math.abs(len); k++) { const q = (((len > 0 ? axis + k : axis - k - 1) % 4) + 4) % 4; count.set(ring + ',' + q, (count.get(ring + ',' + q) || 0) + 1); } axis += len; }); need(`${name}: ${4 * n} quarters, each once`, count.size === 4 * n && [...count.values()].every(one => one === 1));
    noWall(name, got); whole(name, got);
  }
  for (const clac of ['3', '7', '11', '15']) for (const outline of ['round', 'octagon', 'square']) for (const bend of ['round', 'square']) { const name = `classical ${clac} ${outline} ${bend}`, got = lab(params('labyrinth-designer', { kind: 'classical', clac, outline, turn: bend })); labs++; need(`${name}: the known order of the circuits`, got.order.map(ring => +clac + 1 - ring).join() === CLASSIC[clac], got.order.join()); noWall(name, got); whole(name, got); }
  for (const set of [{ wall: 4, centre: 8 }, { wall: 60, centre: 50 }, { petals: 3, depth: 100 }, { petals: 12, depth: 100, centre: 8 }, { medc: '3', centre: 8, petals: 6 }, { medc: '3', centre: 50, wall: 60, petals: 5 }, { petals: 0 }]) whole('labyrinth ' + JSON.stringify(set), lab(params('labyrinth-designer', set)));
  for (const kind of ['medieval', 'classical']) for (const side of ['bottom', 'left', 'top', 'right']) { const P = params('labyrinth-designer', { kind, side, mirror: side === 'left' }), got = lab(P), at = place(got, P, R), start = at.T(got.path[0]), box = boxOf(got.solid.map(at.T)); need(`${kind}: the entrance is ${side}`, { bottom: start[1] > R * 0.6, top: start[1] < -R * 0.6, left: start[0] < -R * 0.6, right: start[0] > R * 0.6 }[side], start.join()); need(`${kind} ${side}: stays in its room`, box.every(v => Math.abs(v) <= R)); }

  /* ---------------- the sheet for laying out ---------------- */
  const sheet = run('gtsPlan'), pages = run('(P, size, unit, paper) => gtsPages(P, size, unit, PAPERS[paper])'), Pc = params('labyrinth-designer', {}), big = sheet(Pc, 12.9);
  near('sheet: the size asked for', Math.max(big.wide, big.high), 12.9, 1e-6); near('sheet: path and wall fill the distance between two walls', big.path + big.wall, big.pitch, 1e-9); need('sheet: a path of about 260 m at the size of Chartres', big.long > 240 && big.long < 290, String(big.long));
  big.arcs.forEach(arc => { if (!arc.whole) { near(`sheet: wall ${arc.m}, its length follows from its degrees`, arc.long, (arc.to - arc.from) / 360 * TAU * arc.r, 0.01); near(`sheet: wall ${arc.m}, its beginning in degrees and in distance`, Math.sin((arc.from - arc.axis0 * 90) / 180 * Math.PI) * arc.r, arc.off0, 1e-6); } });
  near('sheet: a classical one', Math.max(...['wide', 'high'].map(key => sheet(params('labyrinth-designer', { kind: 'classical' }), 7)[key])), 7, 1e-6);
  sheet(params('labyrinth-designer', { kind: 'classical' }), 7).curves.forEach(curve => near(`sheet: classical wall ${curve.wall}, its arcs together`, curve.parts.reduce((sum, part) => sum + part.long, 0), curve.long, 0.01));
  need('sheet: feet and inches', run('gtsLong')(11.29, 'ft') === '11 ft 3½ in' && run('gtsLong')(0.04, 'ft') === '½ in' && run('gtsLong')(11.99, 'ft') === '12 ft 0 in', [11.29, 0.04, 11.99].map(v => run('gtsLong')(v, 'ft')).join(' / '));
  const width = run('(op, k) => pdfTextWidth(String(op.s != null ? op.s : op.str != null ? op.str : op.text)) * (op.size || parseFloat(/([\\d.]+)px/.exec(op.font || "10px")[1])) / 1000'); let sheets = 0;
  for (const paper of ['a4', 'letter']) for (const set of [{}, { medc: '5', outline: 'square' }, { kind: 'classical', clac: '15' }, { kind: 'classical', outline: 'octagon', mirror: true }, { medc: '11', side: 'top', mirror: true }]) for (const unit of ['m', 'ft']) {
    const got = pages(params('labyrinth-designer', set), unit === 'm' ? 12.9 : 42, unit, paper); let out = 0, words = 0; got.pages.forEach(page => page.rec.ops.forEach(op => { if (op.t !== 'text') return; words++; const wide = width(op), left = op.align === 'right' ? op.x - wide : op.align === 'center' ? op.x - wide / 2 : op.x; if (left < 0 || left + wide > page.wPx || op.y > page.hPx) out++; }));
    need(`sheet ${paper} ${unit} ${JSON.stringify(set)}: all words lie on the page`, words > 60 && out === 0, `${out} of ${words}`); sheets += got.pages.length;
  }

  /* ---------------- time, and French and Spanish ---------------- */
  const timeOf = (id, set) => { const P = params(id, set), t0 = Date.now(); run(`((id, P) => { const rec = new VectorRecorder(); const keep = state.generators.ext[id]; state.generators.activeId = id; state.generators.stepIndex = 4; state.generators.ext[id] = P; drawScene(rec, 900, 600, { forExport: true }); state.generators.ext[id] = keep; return rec.ops.length; })`)(id, P); return Date.now() - t0; };
  const times = [['rose-window', { rings: 4, k1: 'cinque', n1: 32, k2: 'tear', n2: 32, k3: 'tre', n3: 32, k4: 'petal', n4: 32, bar: 0.8, orn: 'balls', ornn: 96 }], ['knot-shapes', { cols: 20, rows: 20, style: 'triple', amount: 0 }], ['knot-shapes', { shape: 'circle', cols: 20, style: 'double' }], ['labyrinth-designer', { kind: 'classical', clac: '15', fill: 'along' }]].map(([id, set]) => [id, timeOf(id, set)]);
  times.forEach(([id, ms]) => need(`${id}: the largest settings stay under 2 seconds`, ms < 2000, `${ms} ms`));
  const extract = require('../i18n/extract.js'), root = path.join(__dirname, '..', '..', 'src', 'i18n');
  for (const lang of ['fr', 'es']) {
    const base = JSON.parse(fs.readFileSync(path.join(root, lang + '.json'), 'utf8')), all = Object.assign({}, base.strings || base); fs.readdirSync(path.join(root, 'parts')).filter(name => name.endsWith(`.${lang}.json`)).forEach(name => Object.assign(all, JSON.parse(fs.readFileSync(path.join(root, 'parts', name), 'utf8'))));
    for (const file of ['v11-gen-gothic-1rose.js', 'v11-gen-gothic-2knot.js', 'v11-gen-gothic-3labyrinth.js', 'v11-ui-gothic.js']) { const got = extract.collect(file), open = (got.strings || got).map(one => (typeof one === 'string' ? one : one.s || one.text || one[0])).filter(str => !(str in all) && str !== 'NFD'); need(`${file}: every text in ${lang}`, !open.length, open.slice(0, 4).join(' | ')); }
  }
  print(`gothic: ${windows} rose windows, ${knots} knots with ${crossings} crossings, ${labs} labyrinths and ${sheets} pages of the sheet checked; largest settings ${times.map(one => one[1] + ' ms').join(', ')}`);
};
