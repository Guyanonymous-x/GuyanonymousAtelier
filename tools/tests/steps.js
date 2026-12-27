// The compass and ruler tools of practice mode (v11-ui-steps-practice.js) and the drawing lessons (v11-ui-steps.js)
module.exports = ({ run, need, near, print }) => {
  /* ---------------- the constructions, by numbers ---------------- */
  const pra = run('({ praParallel, praPerpendicular, praHalfLine, praHalfAngle, praParts, praLine })');
  const lines = [[[0, 0], [30, 0]], [[-12.3, 4.7], [21.9, -17.2]], [[5, 5], [5, -31]], [[-40, -12], [-38.5, -9.3]]].map(([a, b]) => ({ type: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
  const dir = l => { const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1); return { x: (l.x2 - l.x1) / len, y: (l.y2 - l.y1) / len, len }; };
  const beside = (l, p) => { const u = dir(l); return (p.x - l.x1) * -u.y + (p.y - l.y1) * u.x; };
  const dot = (l, m) => { const u = dir(l), v = dir(m); return u.x * v.x + u.y * v.y; }, cross = (l, m) => { const u = dir(l), v = dir(m); return u.x * v.y - u.y * v.x; };
  const mid = l => ({ x: (l.x1 + l.x2) / 2, y: (l.y1 + l.y2) / 2 });
  // where two circles meet
  const meet = (c, d) => { const gap = Math.hypot(d.cx - c.cx, d.cy - c.cy), t = (c.r * c.r - d.r * d.r + gap * gap) / (2 * gap), h = Math.sqrt(c.r * c.r - t * t), ux = (d.cx - c.cx) / gap, uy = (d.cy - c.cy) / gap; return [1, -1].map(s => ({ x: c.cx + ux * t - s * uy * h, y: c.cy + uy * t + s * ux * h })); };
  const on = (l, p) => { const u = dir(l), t = (p.x - l.x1) * u.x + (p.y - l.y1) * u.y; return Math.abs(beside(l, p)) < 1e-6 && t > -1e-6 && t < u.len + 1e-6; };
  const ordinary = list => list.every(s => (s.type === 'circle' ? ['cx', 'cy', 'r'] : ['x1', 'y1', 'x2', 'y2']).every(key => Number.isFinite(s[key])) && (s.type === 'circle' || s.type === 'line') && s.thick === true);
  lines.forEach((l, i) => {
    for (const p of [{ x: 11, y: 13 }, { x: -20, y: 2.5 }]) for (const arcs of [false, true]) for (const long of [false, true]) {
      const what = `line ${i + 1}, point ${p.x} ${p.y}${arcs ? ', shown how' : ''}${long ? ', long' : ''}`, o = { arcs, long, parts: 5 };
      const par = pra.praParallel(l, p, o), sq = pra.praPerpendicular(l, p, o);
      near(what + ': parallel', cross(l, par[0]), 0, 1e-9); need(what + ': parallel through the point', on(par[0], p));
      near(what + ': right angle', dot(l, sq[0]), 0, 1e-9); need(what + ': right angle through the point', on(sq[0], p)); need(what + ': ordinary strokes', ordinary(par) && ordinary(sq));
      need(what + ': the line at a right angle reaches the other', beside(l, { x: sq[0].x1, y: sq[0].y1 }) * beside(l, { x: sq[0].x2, y: sq[0].y2 }) <= 1e-9);
      if (arcs) {
        need(what + ': the circles meet on the parallel line', meet(par[1], par[2]).some(q => on(par[0], q)));
        need(what + ': the circles meet on the line at a right angle', meet(sq[2], sq[3]).every(q => on(sq[0], q)));
        need(what + ': and stand on the line where the first circle cuts it', [sq[2], sq[3]].every(c => Math.abs(beside(l, { x: c.cx, y: c.cy })) < 1e-9 && Math.abs(Math.hypot(c.cx - sq[1].cx, c.cy - sq[1].cy) - sq[1].r) < 1e-9));
      }
    }
    // a point on the line itself
    const m = mid(l), up = pra.praPerpendicular(l, m, { arcs: true });
    near(`line ${i + 1}: right angle on the line`, dot(l, up[0]), 0, 1e-9); need(`line ${i + 1}: and through its point`, on(up[0], m) && meet(up[2], up[3]).every(q => on(up[0], q)));
    need(`line ${i + 1}: no parallel through its own point`, pra.praParallel(l, m, {}) === null);
    const half = pra.praHalfLine(l, null, { arcs: true });
    near(`line ${i + 1}: halved at a right angle`, dot(l, half[0]), 0, 1e-9); need(`line ${i + 1}: halved in the middle`, on(half[0], m) && meet(half[1], half[2]).every(q => on(half[0], q)));
    for (const parts of [2, 3, 7, 24]) {
      const made = pra.praParts(l, null, { parts, arcs: true }), ticks = made.slice(0, parts - 1), u = dir(l);
      need(`line ${i + 1}: ${parts} parts have ${parts - 1} marks`, ticks.length === parts - 1 && ordinary(made));
      const at = ticks.map(t => (mid(t).x - l.x1) * u.x + (mid(t).y - l.y1) * u.y); let worst = 0; [0, ...at, u.len].forEach((t, j, all) => { if (j) worst = Math.max(worst, Math.abs(t - all[j - 1] - u.len / parts)); });
      near(`line ${i + 1}: ${parts} equal parts`, worst, 0, 1e-9); need(`line ${i + 1}: marks stand on it`, ticks.every(t => Math.abs(beside(l, mid(t))) < 1e-9));
      const ray = made[parts - 1], rungs = made.slice(parts);
      need(`line ${i + 1}: ${parts} parts shown how: parallels from equal steps`, rungs.length === parts && rungs.every((r, j) => Math.abs(cross(r, rungs[parts - 1])) < 1e-9 && Math.abs(Math.hypot(r.x1 - ray.x1, r.y1 - ray.y1) - dir(ray).len * (j + 1) / parts) < 1e-9));
    }
  });
  for (const deg of [4, 30, 90, 137, 176, 180]) for (const arcs of [false, true]) {
    const c = { x: 3, y: -8 }, at = (a, r) => ({ x: c.x + r * Math.cos(a * Math.PI / 180), y: c.y + r * Math.sin(a * Math.PI / 180) }), a = at(20, 25), b = at(20 + deg, 14), made = pra.praHalfAngle(a, c, b, { arcs }), l = made[0];
    const to = q => { const u = dir(l), v = dir(pra.praLine(c, q)); return Math.acos(Math.max(-1, Math.min(1, u.x * v.x + u.y * v.y))) * 180 / Math.PI; };
    near(`angle of ${deg}: first half`, to(a), deg / 2, 1e-5); near(`angle of ${deg}: second half`, to(b), deg / 2, 1e-5);
    if (arcs) need(`angle of ${deg}: the circles meet on it`, meet(made[2], made[3]).some(q => on(l, q)));
  }
  need('no angle between one direction and itself', run('praHalfAngle({ x: 5, y: 5 }, { x: 0, y: 0 }, { x: 9, y: 9 }, {})') === null);

  /* ---------------- by clicks, with undo ---------------- */
  run(`state.mode = 'guided'; selectPattern(0); state.mode = 'practice'; state.sandboxMode = true; PRA.hist = []; strokeRedo = []; updateHUD();
    globalThis.__click = (...list) => list.forEach(q => { const view = drawingView(), ev = { clientX: view.cx + q[0] * view.scale, clientY: view.cy + q[1] * view.scale }, tool = FX.tools.find(t => t.id === 'practice'); if (!tool.down(q, ev, view)) throw new Error('not taken'); tool.up(q, ev, view); });
    praPut([praLine({ x: -20, y: 10 }, { x: 20, y: 10 })]);`);
  const strokes = () => run('state.userStrokes.length');
  run(`praChoose('perpendicular'); __click([3, 10], [0, -15])`);
  need('clicks: right angle', strokes() === 2 && run('Math.abs(state.userStrokes[1].x1) < 1e-9 && Math.abs(state.userStrokes[1].x2) < 1e-9'), JSON.stringify(run('[state.userStrokes, PRA.got, PRA.note]')));
  run(`praChoose('copy'); __click([-20, 10], [20, 10], [0, 0], [20, 10])`);
  need('clicks: a copied length, twice', strokes() === 4 && run('state.userStrokes.slice(2).every(s => s.type === "circle" && Math.abs(s.r - 40) < 1e-9)'));
  run(`praChoose('erase'); __click([0, 40])`); need('clicks: erased one', strokes() === 3);
  run('PRA.got = []; practiceUndo()'); need('undo brings the erased stroke back in its place', strokes() === 4 && run('state.userStrokes[2].type === "circle" && state.userStrokes[2].cx === 0'));
  run('practiceRedo()'); need('redo erases it again', strokes() === 3);
  run(`practiceUndo(); state.practiceOpts.parts = 6; praChoose('parts'); __click([-11, 10])`); need('clicks: six parts', strokes() === 9); run('practiceUndo()'); need('one undo takes the whole construction', strokes() === 4);
  run(`praChoose('halfangle'); __click([20, 10], [-20, 10]); practiceUndo()`); need('undo first takes back the last click', strokes() === 4 && run('PRA.got.length') === 1);
  run(`praChoose('parallel'); __click([3, 10], [6, 10])`); need('no line comes when it cannot be, but words do', strokes() === 4 && run('PRA.note.length > 0'));
  run(`praForget(); praPut([])`); run('practiceUndo()'); need('undo after clear', strokes() === 4);

  /* ---------------- old files and kept constructions ---------------- */
  const old = [{ type: 'circle', cx: 0, cy: 0, r: 22.5, thick: true }, { type: 'line', x1: -22.5, y1: 0, x2: 22.5, y2: 0, thick: true }, { type: 'circle', cx: 22.5, cy: 0, r: 22.5, thick: true }];
  run(`{ const data = settingsSnapshot(); delete data.state.practiceOpts; data.state.practiceTool = 'compass'; data.state.sandboxMode = false; data.state.mode = 'practice'; data.state.userStrokes = ${JSON.stringify(old)}; applySettings(JSON.parse(JSON.stringify(data))); }`);
  need('an old practice drawing opens unchanged', JSON.stringify(run('state.userStrokes')) === JSON.stringify(old) && run('state.mode === "practice" && praTool() === null'));
  const drawn = run(`(() => { const rec = new VectorRecorder(); state.sandboxMode = true; drawScene(rec, 900, 600, { forExport: true }); state.sandboxMode = false; return rec.ops.filter(op => op.t === 'stroke' && op.s.r === 20 && op.s.g === 108).map(op => op.d.filter(o => o[0] === 'M').length); })()`);
  need('and is drawn in one green path of three strokes', JSON.stringify(drawn) === '[3]', JSON.stringify(drawn));
  run('practiceUndo()'); need('undo in an old drawing takes the last stroke', strokes() === 2); run('practiceRedo()'); need('and redo brings it back', JSON.stringify(run('state.userStrokes')) === JSON.stringify(old));
  run(`globalThis.__store = {}; globalThis.__real = localStorage; Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: { getItem: key => (key in __store ? __store[key] : null), setItem: (key, val) => { __store[key] = String(val); }, removeItem: key => { delete __store[key]; } } }); state.sandboxMode = true; praSave('Vesica', ''); praSave('Vesica', '');`);
  need('kept under a name, never over another', run('praKept().map(o => o.name).join("|")') === 'Vesica|Vesica 2');
  run(`state.userStrokes = []; state.mode = 'generators'; praOpenKept(praKept()[0])`);
  need('opened again as it was', JSON.stringify(run('state.userStrokes')) === JSON.stringify(old) && run('state.mode === "practice" && state.sandboxMode'));
  const cap = run('(() => { const c = makeCapture(); return { n: c.lines.length, title: c.title, w: c.box.w, faces: makeFaces(c.lines).length }; })()');
  need('and the Make window sees just that drawing', cap.n === 3 && cap.title === 'Vesica' && Math.abs(cap.w - 67.5) < 0.01 && cap.faces === 5, JSON.stringify(cap));
  need('a damaged list does no harm', run(`(() => { __store[PRA_KEY] = '[{"id":"x","name":"bad","strokes":[["l",1,2,3],["c",0,0,-4],7]},null]'; return praKept().length; })()`) === 0);
  run('Object.defineProperty(globalThis, "localStorage", { configurable: true, writable: true, value: __real }); state.userStrokes = []; state.sandboxMode = false; state.mode = "guided"; selectPattern(0);');
  print('steps: practice tools checked by numbers, by clicks, and with old drawings');

  /* ---------------- the lesson: a drawing that is known exactly ---------------- */
  // a six-sided shape of radius 40 with corners straight up and down, its outer circle, and the star inside
  const corner = (i, r) => [r * Math.sin(i * Math.PI / 3), -r * Math.cos(i * Math.PI / 3)];
  const known = [{ type: 'circle', cx: 0, cy: 0, r: 40, thick: true }]; for (let i = 0; i < 6; i++) for (const skip of [1, 2]) { const a = corner(i, 40), b = corner(i + skip, 40); known.push({ type: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1], thick: true }); }
  const base = `{ width: 160, order: 'big', most: 12, guides: 5, round: '0.5', units: 'mm', from: 'auto', per: '6', table: true, full: true }`;
  run(`state.mode = 'practice'; state.sandboxMode = true; state.userStrokes = ${JSON.stringify(known)}; globalThis.__plan = stpPlan(makeCapture(), ${base});`);
  const facts = run(`({ why: __plan.why, n: __plan.sym.n, mirror: __plan.mirror, k: __plan.k, polar: __plan.polar, titles: __plan.steps.map(st => stpSay(st.title)), full: __plan.steps.map(st => (st.full || []).map(stpSay)), say: __plan.steps.map(st => stpText(st.say)), points: __plan.steps.map(st => st.points.map(o => o.p)) })`);
  need('six-sided shape: turns 6 times, mirrored, drawn to twice the size', !facts.why && facts.n === 6 && facts.mirror && facts.polar && Math.abs(facts.k - 2) < 0.01, JSON.stringify(facts).slice(0, 300));
  need('six-sided shape: named as what they are', facts.titles.includes('A shape with 6 equal sides') && facts.titles.includes('A star with 6 points'), facts.titles.join(' | '));
  need('six-sided shape: the compass opens 80 mm', facts.say[0].includes('Open the compass to 80 mm') && facts.say[0].includes('part of the drawing'), facts.say[0]);
  const corners = facts.full.flat(); need('six-sided shape: every place is 80 mm out on a numbered line', corners.length >= 4 && corners.every(t => /^[A-Z]: 80 mm from the centre on line \d+\.$/.test(t)), corners.join(' '));

  /* ---------------- the places in words lead back to the points, in every drawing ---------------- */
  const every = run(`PATTERNS.map((p, i) => ['plate ' + p.id, "state.mode = 'guided'; selectPattern(" + i + ");"])`).concat(run(`GENERATORS_LIST.map(g => ['generator ' + g.id, "state.mode = 'generators'; state.generators.activeId = '" + g.id + "';"])`), [['perspective', `state.mode = 'perspective';`], ['harmonics', `state.mode = 'lissajous';`]]);
  let lessons = 0, refused = [], words = 0, slow = ['', 0], cut = [];
  run(`state.userStrokes = []; state.sandboxMode = false;
    globalThis.__check = P => {
      const cap = makeCapture(), plan = stpPlan(cap, P); if (plan.why) return { why: plan.why };
      const bad = [], seen = new Set(), C = plan.C, all = plan.fams.flatMap(f => f.all); let words = 0;
      plan.steps.forEach(st => st.fresh.forEach(e => { if (seen.has(e)) bad.push('a part is drawn twice'); seen.add(e); }));
      if (all.some(e => !seen.has(e)) || seen.size !== all.length) bad.push('a part is left out');
      if (plan.steps.length > P.most) bad.push(plan.steps.length + ' steps');
      // what a person would mark on the paper from the words, against where the point is
      plan.steps.forEach((st, i) => st.points.forEach((o, j) => {
        const t = stpSay(st.full[j]), nums = (t.match(/\\d+(\\.\\d+)?/g) || []).map(Number); let p = null, slack = 0.45; words++;
        if (/: the centre\\.$/.test(t)) p = C;
        else if (/from the left/.test(t)) p = [plan.box.x0 + nums[0] / plan.k, plan.box.y0 + nums[1] / plan.k];
        else if (/on line/.test(t)) { const a = plan.first + (nums[1] - 1) * plan.step; p = [C[0] + nums[0] / plan.k * Math.cos(a), C[1] + nums[0] / plan.k * Math.sin(a)]; }
        else if (/from line/.test(t)) { const a = plan.first + (nums[2] - 1) * plan.step + nums[1] * DEG; p = [C[0] + nums[0] / plan.k * Math.cos(a), C[1] + nums[0] / plan.k * Math.sin(a)]; slack += nums[0] * 0.26 * DEG; }
        else if (/from the centre\\.$/.test(t)) p = [C[0] + (o.p[0] - C[0]) * nums[0] / plan.k / Math.max(1e-9, stpGap(o.p, C)), C[1] + (o.p[1] - C[1]) * nums[0] / plan.k / Math.max(1e-9, stpGap(o.p, C))];
        if (!p || !(stpGap(p, o.p) * plan.k < slack + 0.25 * plan.k)) bad.push('step ' + (i + 1) + ': ' + t + ' is ' + (p ? (stpGap(p, o.p) * plan.k).toFixed(2) + ' mm off' : 'not understood'));
      }));
      const text = plan.steps.map(st => stpSay(st.title) + ' ' + (st.places || []).concat(st.full || []).map(stpSay).join(' ') + ' ' + stpText(st.say)).join(' ');
      if (/undefined|NaN|Infinity|\\{\\d\\}|\\[object/.test(text)) bad.push('a broken sentence');
      return { bad, words, steps: plan.steps.length, plan };
    };`);
  for (const [name, set] of every) {
    run(set); const t0 = Date.now(), got = run(`(() => { const o = globalThis.__last = __check(${base}); return { why: o.why, bad: (o.bad || []).slice(0, 4), words: o.words }; })()`), took = Date.now() - t0; if (took > slow[1]) slow = [name, took];
    if (got.why) { refused.push(name); continue; }
    lessons++; words += got.words; need(name + ': a lesson that is right', !got.bad.length, got.bad.join('; '));
    const pages = run(`(() => { const plan = __last.plan; plan.thin = 0.3; const list = stpLesson(plan, ${base}, PAPERS.a4, 'Test', ''); const bad = v => (typeof v === 'number' ? !Number.isFinite(v) : Array.isArray(v) && v.some(bad)); return { n: list.length, bad: list.some(p => p.rec.ops.some(op => bad(op.d))), cut: list.reduce((n, p) => n + p.rec.ops.filter(op => op.text === '…' || op.s && op.str === '…').length, 0) }; })()`);
    need(name + ': pages', pages.n >= 1 && !pages.bad, JSON.stringify(pages)); if (pages.cut) cut.push(name);
  }
  need('only drawings with too many lines are refused', refused.length <= 2, refused.join(', '));
  print(`steps: ${lessons} lessons worked out, ${words} places in words led back to their points; refused: ${refused.join(', ') || 'none'}; slowest ${slow[0]} ${slow[1]} ms; words cut short: ${cut.join(', ') || 'none'}`);

  /* ---------------- the symmetry, where it is known ---------------- */
  for (const [idx, n] of [[27, 12], [45, 36]]) { run(`state.mode = 'guided'; selectPattern(${idx});`); const got = run('stpSymmetry(stpParts(makeCapture()))'); need(`plate ${idx + 1}: fits on itself ${n} times`, got.n === n && got.axis !== null, JSON.stringify(got)); }
  // turned and moved strokes are found again just so: a five-pointed star without a mirror
  const turned = []; for (let i = 0; i < 5; i++) { const at = (deg, r) => [7 + r * Math.cos((deg + 72 * i) * Math.PI / 180), -4 + r * Math.sin((deg + 72 * i) * Math.PI / 180)], a = at(11, 30), b = at(40, 12); turned.push({ type: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1], thick: true }); }
  // (plate 1 behind it: some plates draw their edge circle on the empty practice page too)
  run(`state.mode = 'guided'; selectPattern(0); state.mode = 'practice'; state.sandboxMode = true; state.userStrokes = ${JSON.stringify(turned)};`);
  const five = run('stpSymmetry(stpParts(makeCapture()))'); need('five strokes round their own middle', five.n === 5 && five.axis === null && Math.hypot(five.C[0] - 7, five.C[1] + 4) < 0.05, JSON.stringify(five));

  /* ---------------- every setting ---------------- */
  run(`state.sandboxMode = false; state.userStrokes = []; state.mode = 'guided'; selectPattern(27);`);
  for (const set of [`order: 'out'`, `order: 'in'`, `units: 'in'`, `round: '0.1'`, `round: '1'`, `guides: 0`, `guides: 10`, `from: 'edge'`, `from: 'centre'`, `most: 6`, `most: 14`, `width: 60`, `width: 600`]) {
    const inch = set.includes("'in'") && set.startsWith('units'), coarse = set.includes("'1'");
    const got = run(`(() => { const P = Object.assign(${base}, { ${set} }), o = __check(P); if (o.why) return { bad: [o.why] }; o.plan.thin = 0.3; return { bad: ${inch || coarse} ? o.bad.filter(t => !/mm off/.test(t)) : o.bad, pages: ['a4', 'letter', 'a3'].filter(key => PAPERS[key]).map(key => stpLesson(o.plan, P, PAPERS[key], 'Test', '').length) }; })()`);
    need(`setting ${set}`, !got.bad.length && got.pages.every(n => n > 0), JSON.stringify(got).slice(0, 300));
  }
  const inches = run(`(() => { const U = stpUnits({ units: 'in', round: '0.5' }, 1); return [25.4, 38.1, 12.7, 4.7625, 0, 63.5].map(U.text).join(' | '); })()`); need('inches as on a ruler', inches === '1 in | 1 1/2 in | 1/2 in | 3/16 in | 0 in | 2 1/2 in', inches);
  const list = run(`[stpParams(null), stpParams({ plate: true })].flat().map(p => [p.k, p.tip || ''])`); need('every setting has one short sentence of help', list.every(([, tip]) => tip.length > 10 && tip.length <= 190), JSON.stringify(list.filter(([, tip]) => !(tip.length > 10 && tip.length <= 190))));

  /* ---------------- the lesson a drawing has already ---------------- */
  for (const set of [`state.mode = 'guided'; selectPattern(3); state.currentStep = 2; state.stepProgress = 0.4;`, `state.mode = 'generators'; state.generators.activeId = 'quilt';`, `state.mode = 'lissajous';`]) {
    run(set); const before = run('JSON.stringify(Object.assign(settingsSnapshot(), { saved: 0 }))'), own = run(`(() => { const o = stpOwn(); return o && { n: o.items.length, ops: o.items.every(it => it.ops.length > 0), titles: o.items.every(it => it.title), wide: o.view.x1 - o.view.x0 }; })()`);
    need('own lesson: its steps, each drawn', own && own.n >= 2 && own.ops && own.titles && own.wide > 10, JSON.stringify(own)); need('own lesson: the drawing stays as it was', run('JSON.stringify(Object.assign(settingsSnapshot(), { saved: 0 }))') === before);
  }

  /* ---------------- French and Spanish: the i18n test does not read these two files ---------------- */
  const { collect } = require('../i18n/extract.js'), fs = require('fs'), path = require('path');
  for (const lang of ['fr', 'es']) {
    const table = Object.assign({}, JSON.parse(fs.readFileSync(path.join(__dirname, `../../src/i18n/${lang}.json`), 'utf8'))), parts = path.join(__dirname, '../../src/i18n/parts');
    fs.readdirSync(parts).filter(name => name.endsWith(`.${lang}.json`)).forEach(name => Object.assign(table, JSON.parse(fs.readFileSync(path.join(parts, name), 'utf8'))));
    const missing = ['v11-ui-steps.js', 'v11-ui-steps-practice.js'].flatMap(name => collect(name).map(o => o.s)).filter(s => table[s] == null); need(`${lang}: every text is translated`, !missing.length, missing.slice(0, 5).join(' | '));
    const own = JSON.parse(fs.readFileSync(path.join(parts, `v11-steps.${lang}.json`), 'utf8')), marks = s => (s.match(/\{\d\}/g) || []).filter((v, i, all) => all.indexOf(v) === i).sort().join(''); const odd = Object.keys(own).filter(s => marks(s) !== marks(own[s])); need(`${lang}: the places to fill in are all there`, !odd.length, odd.join(' | '));
  }
  run(`state.mode = 'guided'; state.stepProgress = 1; selectPattern(0);`);
};
