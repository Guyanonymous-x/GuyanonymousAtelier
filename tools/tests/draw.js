// V11 drawing by hand (src/js/v11-gen-draw.js, v11-ui-draw.js): the string, the copies, the pens, the eraser, undo, links, SVG files and photos
module.exports = ({ run, need, near, print }) => {
  run(`state.mode = 'generators'; state.tileCount = 1; state.viewW = 900; state.viewH = 900; state.pxPerMM = 8; state.fx && FX.stages.forEach(s => { state.fx[s.id].on = false; });
    globalThis.drwT = {
      open(id, set) { state.generators.activeId = id; state.generators.stepIndex = 4; const P = {}; GX[id].params.forEach(p => { if (p.t !== 'presets') P[p.k] = p.def; }); state.generators.ext[id] = Object.assign(P, set || {}); DRW.live = null; return gxParams(id); },
      stroke(id, pts, ev) { const own = GX[id].pointer; const took = own.down(pts[0], gxParams(id), {}); pts.slice(1).forEach(p => own.move(p, gxParams(id), ev || {})); own.up(pts[pts.length - 1], gxParams(id), ev || {}); return took; },
      list(id) { return drwDecode(gxParams(id).ink); },
      cap() { return makeCapture(); },
      // the largest distance from the points to the nearest drawn line
      off(cap, pts) { let worst = 0; pts.forEach(p => { let d = Infinity; cap.lines.forEach(l => { const q = l.closed ? l.pts.concat([l.pts[0]]) : l.pts; for (let i = 1; i < q.length; i++) d = Math.min(d, mkSegDist(p[0], p[1], q[i - 1][0], q[i - 1][1], q[i][0], q[i][1])); }); worst = Math.max(worst, d); }); return worst; }
    };`);
  const both = ['draw-motif', 'draw-sym'];

  // 1. the string
  const kept = run(`(() => { const rnd = makeRng(7), list = []; for (let i = 0; i < 300; i++) { const k = i % 3, n = k === 2 ? 3 : k === 1 ? 1 + 3 * (1 + Math.floor(rnd() * 4)) : 2 + Math.floor(rnd() * 6), p = []; for (let j = 0; j < 2 * n; j++) p.push(Math.round((rnd() - 0.5) * (i % 7 ? 900 : 30000))); list.push({ k, shut: rnd() < 0.5, w: Math.floor(rnd() * 64), col: rnd() < 0.5 ? Math.floor(rnd() * 19) : '#' + Math.floor(rnd() * 16777216).toString(16).padStart(6, '0'), fill: rnd() < 0.3 ? null : rnd() < 0.5 ? Math.floor(rnd() * 19) : '#0a0b0c', join: rnd() < 0.2, p }); }
    const back = drwDecode(drwEncode(list)); return JSON.stringify(back.map(s => ({ k: s.k, shut: s.shut, w: s.w, col: s.col, fill: s.fill, join: s.join, p: s.p }))) === JSON.stringify(list); })()`);
  need('the string brings 300 strokes back as they were', kept);
  need('a damaged string never fails', run(`['x', '....', 'AF', '\u00e9\u00e9', 'BFA' + 'z'.repeat(200), 'AFAgggggggggggggggg', '{}', 'EFAAAAA', 5, null, [1]].every(s => Array.isArray(drwDecode(s)))`));
  for (const id of both) for (const p of run(`GX['${id}'].params.find(p => p.t === 'presets').presets.map(p => [p.label, p.set.ink])`)) {
    if (p[1]) need(`example ${p[0]} is read whole and is short`, run(`drwDecode(${JSON.stringify(p[1])}).length`) === p[1].split('.').length && p[1].length < 900, `${p[1].length} characters`);
  }

  // 2. the copies: a real group with the right number of copies, the same as the generator of the 17 groups, and mirrors and turning points where they are shown
  const sizes = { p1: 1, p2: 2, pm: 2, pg: 2, cm: 4, pmm: 4, pmg: 4, pgg: 4, cmm: 8, p4: 4, p4m: 8, p4g: 8, p3: 3, p3m1: 6, p31m: 6, p6: 6, p6m: 12 };
  for (const g of Object.keys(sizes)) {
    const got = run(`(() => { const P = drwT.open('draw-motif', { group: '${g}', tall: 130, slant: 20 }), sp = drwSpace('draw-motif', P, 45), mod = m => { const [a, b] = drwCell(sp, m[4], m[5]), s = drwShift(sp, a, b); return [m[0], m[1], m[2], m[3], m[4] - s[0], m[5] - s[1]]; };
      const same = (m, n) => { const d = drwMul(m, drwInv(n)), r = mod(d); return Math.abs(r[0] - 1) + Math.abs(r[1]) + Math.abs(r[2]) + Math.abs(r[3] - 1) < 1e-9 && [-1, 0, 1].some(a => [-1, 0, 1].some(b => { const s = drwShift(sp, a, b); return Math.hypot(r[4] + s[0], r[5] + s[1]) < 1e-7; })); };
      const shut = sp.ops.every(a => sp.ops.every(b => sp.ops.some(c => same(drwMul(a, b), c)))), apart = sp.ops.every((a, i) => sp.ops.every((b, j) => i === j || !same(a, b)));
      // the generator of the 17 groups: where a point of the cell goes, measured from its corner
      const G = sp.G, A = sp.A, B = sp.B, det = A[0] * B[1] - A[1] * B[0], toC = (u, v) => [u * A[0] + v * B[0], u * A[1] + v * B[1]], half = toC(0.5, 0.5), q = [0.31, 0.12], x = toC(...q), want = (G.cops ? G.cops.map(f => f(x)) : G.ops.map(f => toC(...f(...q)))); if (G.centred) want.slice().forEach(w => want.push([w[0] + half[0], w[1] + half[1]]));
      const mine = sp.ops.map(m => drwDo(m, x[0] - half[0], x[1] - half[1])), agree = want.every(w => mine.some(m => { const d = [w[0] - half[0] - m[0], w[1] - half[1] - m[1]], u = (d[0] * B[1] - d[1] * B[0]) / det, v = (A[0] * d[1] - A[1] * d[0]) / det; return Math.abs(u - Math.round(u)) + Math.abs(v - Math.round(v)) < 1e-7; }));
      const mir = sp.mirrors.every(([deg, gap, off]) => { const t = 2 * deg * DEG, n = [-Math.sin(deg * DEG), Math.cos(deg * DEG)], m = [Math.cos(t), Math.sin(t), Math.sin(t), -Math.cos(t), 2 * off * n[0], 2 * off * n[1]]; return sp.ops.some(o => same(m, o)); });
      const cen = sp.centres.every(([cx, cy, o]) => { const a = TAU / o, m = drwMul([1, 0, 0, 1, cx, cy], drwMul(drwTurn(a, 1), [1, 0, 0, 1, -cx, -cy])); return sp.ops.some(q2 => same(m, q2)); });
      return { n: sp.ops.length, shut, apart, agree, mir, cen }; })()`);
    need(`${g}: ${sizes[g]} copies in a cell`, got.n === sizes[g], got.n);
    need(`${g}: every two copies in turn give another copy`, got.shut); need(`${g}: no copy twice`, got.apart);
    need(`${g}: the same places as in Wallpaper Groups`, got.agree); need(`${g}: the mirrors that are shown are mirrors`, got.mir); need(`${g}: the turning points turn the pattern onto itself`, got.cen);
  }

  // 3. what is drawn stands under the pointer, in every layout, on whichever copy it is drawn
  const path = (x, y, r) => { const pts = []; for (let i = 0; i <= 60; i++) pts.push([x + r * i / 30, y + r * 0.6 * Math.sin(i / 9)]); return pts; };
  const lay = [['draw-sym', {}], ['draw-sym', { kind: 'turn', n: 5 }], ['draw-sym', { mturn: 20, msize: 60, n: 3 }], ['draw-motif', { layout: 'ring', reps: 9 }], ['draw-motif', { layout: 'ring', reps: 5, frieze: 'p2mg', rows: 2, mturn: 30 }], ['draw-motif', { layout: 'band', frieze: 'p11g', reps: 4 }], ['draw-motif', { layout: 'band', reps: 5, rows: 2, mx: 20, my: -10, msize: 150 }]]
    .concat(Object.keys(sizes).map((group, i) => ['draw-motif', { group, cell: 18 + i, mturn: i * 13, edge: i % 2 ? 'circle' : 'square' }]));
  let worst = 0;
  for (const [id, set] of lay) for (const [x, y] of [[4, 6], [-16, -21], [9, -26]]) {
    const pts = path(x, y, 6), got = run(`(() => { const id = '${id}'; drwT.open(id, Object.assign({ ink: '', snap: 'off', smooth: 0, frame: false, rules: false }, ${JSON.stringify(set)})); drwT.stroke(id, ${JSON.stringify(pts)}); const cap = drwT.cap(); return { n: drwT.list(id).length, off: drwT.off(cap, ${JSON.stringify(pts)}) }; })()`);
    worst = Math.max(worst, got.off);
    need(`${id} ${JSON.stringify(set)}: drawn at ${x}, ${y}, seen there`, got.n === 1 && got.off < 0.3, `${got.n} strokes, ${got.off.toFixed(3)} mm away`);
  }
  // smoothing: a trembling circle becomes a round one, corners stay, and the string is short
  const round = run(`(() => { const id = 'draw-sym', rnd = makeRng(3); drwT.open(id, { ink: '', snap: 'off', smooth: 60, shut: true }); const pts = []; for (let i = 0; i < 160; i++) { const a = i / 160 * TAU; pts.push([14 + (6 + 0.25 * (rnd() - 0.5)) * Math.cos(a), -20 + (6 + 0.25 * (rnd() - 0.5)) * Math.sin(a)]); } drwT.stroke(id, pts); const s = drwT.list(id)[0], sp = drwSpace(id, gxParams(id), 45); let bad = 0; const X = drwStart(sp, pts[0]); drwPts(s).forEach(q => { const f = drwDo(X, q[0], q[1]); bad = Math.max(bad, Math.abs(Math.hypot(f[0] - 14, f[1] + 20) - 6)); }); return { bad, shut: s.shut, k: s.k, long: gxParams(id).ink.length }; })()`);
  need('a trembling circle becomes round', round.bad < 0.3 && round.shut && round.k === 1, JSON.stringify(round)); need('and is a short string', round.long < 160, round.long);
  const vee = run(`(() => { const id = 'draw-sym'; drwT.open(id, { ink: '', snap: 'off', smooth: 40 }); const pts = []; for (let i = 0; i <= 50; i++) pts.push([6 + i * 0.2, -10 - i * 0.3]); for (let i = 1; i <= 50; i++) pts.push([16 + i * 0.05, -25 + i * 0.3]); drwT.stroke(id, pts); const cap = drwT.cap(); return drwT.off(cap, [[16, -25]]); })()`);
  need('a corner drawn by hand stays a corner', vee < 0.25, `${vee.toFixed(2)} mm cut off`);

  // 4. the other tools, and shapes that really close
  for (const [tool, k] of [['line', 0], ['circle', 2], ['oval', 2], ['box', 0], ['poly', 0]]) for (const id of both) {
    const got = run(`(() => { const id = '${id}'; drwT.open(id, { ink: '', snap: 'off', tool: '${tool}', frame: false, fill: '${tool === 'line' ? 'none' : 'red'}' }); drwT.stroke(id, [[4, -14], [6, -16], [9, -18]]); const cap = drwT.cap(), s = drwT.list(id)[0]; return { k: s && s.k, n: s && s.p.length / 2, shut: s && s.shut, open: cap.lines.filter(l => !l.closed).length, lines: cap.lines.length, fills: cap.fills.length }; })()`);
    need(`${id}: tool ${tool}`, got.k === k && (tool === 'line' ? got.open === got.lines : got.shut && got.fills > 0) && (tool !== 'poly' || got.n === 6), JSON.stringify(got));
    if (tool !== 'line' && id === 'draw-sym') need(`${id}: ${tool} closes in all 16 copies`, got.lines === 16 && got.open === 0 && got.fills === 16, JSON.stringify(got));
  }
  // snapping: a line that ends near a mirror ends on it, so that it meets its mirror image; lines that start at an end meet exactly
  const meet = run(`(() => { const id = 'draw-sym', a = TAU / 16 - Math.PI / 2; drwT.open(id, { ink: '', tool: 'line', frame: false }); drwT.stroke(id, [[0.3, -20], [20 * Math.cos(a) + 0.3, 20 * Math.sin(a) - 0.2]]); drwT.stroke(id, [[0.4, -20.3], [0.2, -34]]); const cap = drwT.cap(), faces = makeFaces(cap.lines, {}), s = drwT.list(id); return { faces: faces.length, area: faces.reduce((sum, f) => sum + f.area, 0), ends: [s[0].p[0], s[1].p[0], s[0].p[1] - s[1].p[1]] }; })()`);
  need('lines that snap to the mirrors make one closed piece', meet.faces === 1 && meet.ends.every(v => v === 0), JSON.stringify(meet));
  const self = run(`(() => { const id = 'draw-motif'; drwT.open(id, { ink: '', group: 'p1', cell: 30, smooth: 30 }); const pts = []; for (let i = 0; i <= 80; i++) { const a = i / 81 * TAU; pts.push([1 + 5 * Math.cos(a), 6 + 4 * Math.sin(a)]); } drwT.stroke(id, pts); return drwT.list(id)[0].shut; })()`);
  need('a line that comes back to its start is closed', self === true);
  const cellSnap = run(`(() => { const id = 'draw-motif'; drwT.open(id, { ink: '', group: 'p6m', cell: 30, tool: 'line' }); const sp = drwSpace(id, gxParams(id), 45), c = sp.home[2]; drwT.stroke(id, [[c[0] - 0.4, c[1] - 0.3], [sp.home[3][0] + 0.3, sp.home[3][1] - 0.4]]); const s = drwT.list(id)[0]; /* a corner belongs to four cells: any of them will do */ const from = (x, y) => Math.min(...sp.home.map(q => Math.hypot(x * sp.unit - q[0], y * sp.unit - q[1]))); return from(s.p[0], s.p[1]) + Math.hypot((s.p[2] - s.p[0]) * sp.unit - sp.home[3][0] + c[0], (s.p[3] - s.p[1]) * sp.unit - sp.home[3][1] + c[1]); })()`);
  need('a line snaps to the corners of the cell', cellSnap < 0.12, cellSnap);

  // 5. eraser, moving, giving another pen, undo and redo, on a copy far from the first
  for (const [id, set] of [['draw-motif', { group: 'p4g', cell: 25 }], ['draw-motif', { layout: 'ring', reps: 6 }], ['draw-sym', { n: 7 }]]) {
    const got = run(`(() => { const id = '${id}'; DRW.hist = {}; drwT.open(id, Object.assign({ ink: '', snap: 'off', smooth: 0, tool: 'line', frame: false, rules: false }, ${JSON.stringify(set)})); drwT.stroke(id, [[5, -20], [5, -30]]); const one = gxParams(id).ink, sp = drwSpace(id, gxParams(id), 45);
      // a point in the middle of the line in the third copy
      const s = drwT.list(id)[0], L = [(s.p[0] + s.p[2]) / 2, (s.p[1] + s.p[3]) / 2], m = drwMul(sp.ops[2 % sp.ops.length], sp.place), at = drwPage(sp, ...drwDo(m, L[0], L[1]));
      state.generators.ext[id].tool = 'erase'; state.generators.ext[id].rub = 2; drwT.stroke(id, [at, at]); const cut = drwT.list(id), gap = cut.length === 2 ? Math.hypot(cut[0].p[2] - cut[1].p[0], cut[0].p[3] - cut[1].p[1]) * Math.hypot(sp.place[0], sp.place[1]) : -1;
      drwUndo(id); const back = gxParams(id).ink === one; drwUndo(id, true); const fwd = drwT.list(id).length; drwUndo(id);
      state.generators.ext[id].rubw = 'whole'; drwT.stroke(id, [at, at]); const none = drwT.list(id).length; drwUndo(id);
      Object.assign(state.generators.ext[id], { tool: 'dress', col: 'red', pw: 2 }); drwT.stroke(id, [at, at]); const red = drwT.list(id)[0]; drwUndo(id);
      state.generators.ext[id].tool = 'move'; const to = [at[0] + 2, at[1] + 1]; drwT.stroke(id, [at, to]); const moved = drwT.off(drwT.cap(), [to]), n = drwT.list(id).length; drwUndo(id); drwUndo(id); const empty = gxParams(id).ink; return { cut: cut.length, gap, back, fwd, none, red: red.col === 4 && red.w === 20, moved, n, empty, more: drwUndo(id) }; })()`);
    need(`${id} ${JSON.stringify(set)}: the eraser cuts a line in two`, got.cut === 2 && got.gap > 1.4 && got.gap < 3, JSON.stringify(got));
    need(`${id}: undo and redo`, got.back && got.fwd === 2 && got.empty === '' && got.more === false, JSON.stringify(got));
    need(`${id}: the whole line, another pen, moved with the pointer`, got.none === 0 && got.red && got.moved < 0.4 && got.n === 1, JSON.stringify(got));
  }
  const filled = run(`(() => { const id = 'draw-sym'; drwT.open(id, { ink: '', tool: 'circle', fill: 'blue', snap: 'off' }); drwT.stroke(id, [[4, -20], [7, -20]]); state.generators.ext[id].tool = 'erase'; drwT.stroke(id, [[4, -20], [4, -20]]); return drwT.list(id).length; })()`);
  need('a filled shape is rubbed out as a whole, also from its middle', filled === 0, filled);
  const ready = run(`(() => { const id = 'draw-motif', P = drwT.open(id, { tool: 'line' }); DRW.hist = {}; drwT.stroke(id, [[4, 4], [8, 9]]); const n = drwT.list(id).length; drwUndo(id); const back = gxParams(id).ink === P.ink; state.generators.ext[id].keep = true; drwT.stroke(id, [[4, 4], [8, 9]]); return [n, back, drwT.list(id).length]; })()`);
  need('the ready example makes room for the first line, and undo brings it back', ready[0] === 1 && ready[1] && ready[2] > 2, JSON.stringify(ready));

  // 6. it repeats: what lies in one place lies one shift further as well
  for (const set of [{ group: 'cm' }, { group: 'cmm', tint: 'copy' }, { group: 'p31m', cell: 20 }, { group: 'pgg', tall: 140 }, { layout: 'band', reps: 6 }, { layout: 'band', reps: 5, frieze: 'p2mm', rows: 2 }]) {
    const got = run(`(() => { const id = 'draw-motif', P = drwT.open(id, ${JSON.stringify(set)}), rep = GX[id].repeat(P, 45), f = rep.field(80), was = state.baseRadiusMM; state.baseRadiusMM = f.R; Object.assign(state.generators.ext[id], f.set, { frame: false }); let cap; try { cap = makeCapture(); } finally { state.baseRadiusMM = was; } drwT.open(id);
      const lines = cap.lines.filter(l => l.pts.every(p => Math.hypot(p[0], p[1]) < 30)), long = l => { let sum = 0; const all2 = l.closed ? l.pts.concat([l.pts[0]]) : l.pts; all2.forEach((p, i) => { if (i) sum += Math.hypot(p[0] - all2[i - 1][0], p[1] - all2[i - 1][1]); }); return sum; }, key = l => l.col + Math.round(l.w * 50), all = {}; cap.lines.forEach(l => (all[key(l)] = all[key(l)] || []).push(l)); let bad = 0;
      [rep.T1, rep.T2].forEach(s => lines.forEach(l => { if (!(all[key(l)] || []).some(q => Math.abs(q.pts[0][0] - l.pts[0][0] - s[0]) + Math.abs(q.pts[0][1] - l.pts[0][1] - s[1]) < 0.01 && Math.abs(long(q) - long(l)) < 0.05)) bad++; })); return { n: lines.length, bad }; })()`);
    need(`repeats: ${JSON.stringify(set)}`, got.n > 8 && got.bad === 0, JSON.stringify(got));
  }
  need('a ring does not repeat', run(`GX['draw-motif'].repeat(drwT.open('draw-motif', { layout: 'ring' }), 45)`) === null);
  const ring = run(`(() => { const id = 'draw-motif', P = drwT.open(id, { layout: 'ring', reps: 7, rows: 1 }), cap = makeCapture(); drwT.open(id); let far = 0; cap.lines.forEach(l => l.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0], p[1])); })); return { far, open: cap.lines.filter(l => !l.closed).length, n: cap.lines.length }; })()`);
  need('a ring stays on the page', ring.far < 45, ring.far);

  // 7. links and saved settings
  for (const id of both) {
    const got = run(`(() => { const id = '${id}'; drwT.open(id, { ink: '' }); drwT.stroke(id, [[4, -14], [9, -18], [12, -20], [15, -19]]); const ink = gxParams(id).ink, link = '#a=' + shareLink().split('#a=')[1]; state.generators.ext[id].ink = ''; state.mode = 'guided'; openLinkSettings(link); return { same: gxParams(id).ink === ink && ink.length > 5, mode: state.generators.activeId === id && state.mode === 'generators', long: link.length }; })()`);
    need(`${id}: a link brings the drawing back`, got.same && got.mode && got.long < 400, JSON.stringify(got));
  }
  const full = run(`(() => { const id = 'draw-sym'; drwT.open(id, { ink: '' }); const many = []; for (let i = 0; i < DRW.keep.lines; i++) many.push({ k: 0, shut: false, w: 5, col: 0, fill: null, join: false, p: [i, 0, i, 90] }); const yes = drwCommit(id, many), no = drwCommit(id, many.concat(many)); const n = drwT.list(id).length; drwT.open(id); return [yes, no, n]; })()`);
  need('a full drawing says so and keeps what it has', full[0] === true && full[1] === false && full[2] === 500, JSON.stringify(full));
  const heavy = run(`(() => { const id = 'draw-motif'; const many = []; for (let i = 0; i < 480; i++) many.push({ k: 2, shut: true, w: 5, col: 0, fill: 3, join: false, p: [i % 20 * 20 - 200, i * 0.8 - 200, i % 20 * 20 - 190, i * 0.8 - 200, i % 20 * 20 - 200, i * 0.8 - 190] }); drwT.open(id, { group: 'p6m', cell: 12, ink: drwEncode(many) }); const t0 = Date.now(), rec = new VectorRecorder(); renderGeneratorsLab(rec, 0, 0, 8); const a = [Date.now() - t0, GEN_CACHE.gxNote]; state.generators.ext[id].cell = 40; const t1 = Date.now(); renderGeneratorsLab(new VectorRecorder(), 0, 0, 8); const b = [Date.now() - t1, GEN_CACHE.gxNote]; drwT.open(id); return { a, b }; })()`);
  need('far too many copies: a plain message instead of a long wait', /too many lines/.test(heavy.a[1]) && heavy.a[0] < 2000 && heavy.b[0] < 2000, JSON.stringify(heavy));

  // 8. SVG files: read with their transforms, holes and colours; scripts, links and pictures are never used
  const svg = `<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY boo "x">]><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 100 100"><script>globalThis.drwBad = 1;</script><style>.a{fill:#ff0000;stroke:none} #b{fill:none;stroke:rgb(0,0,255);stroke-width:2}</style>
    <defs><circle id="c" r="5"/><linearGradient id="g"><stop offset="0" stop-color="#00ff00"/></linearGradient></defs><image href="https://example.invalid/x.png" width="10" height="10"/><text x="1" y="2">Hi</text>
    <g transform="translate(10 20) scale(2)"><rect class="a" x="0" y="0" width="10" height="5"/><g transform="rotate(90)"><line id="b" x1="0" y1="0" x2="10" y2="0"/></g></g>
    <path fill-rule="evenodd" d="M50 50h30v30h-30zM60 60h10v10h-10z"/><use xlink:href="#c" x="80" y="20" fill="url(#g)"/><polygon points="0,90 10,90 5,99" onclick="globalThis.drwBad=2"/><path fill="none" stroke="#123456" d="M10,80a10 10 0 0110-10"/><rect display="none" width="500" height="500"/><use href="https://example.invalid/a.svg#x"/></svg>`;
  const got = run(`(() => { const o = drwSVG(${JSON.stringify(svg)}), box = s => { const p = s.subs.flatMap(b => [[b.x, b.y]].concat(b.segs.map(q => q.slice(-2)))); return [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))].map(v => +v.toFixed(3)); }; return { n: o.shapes.length, left: o.left, bad: globalThis.drwBad, all: o.shapes.map(s => ({ box: box(s), fill: s.fill, line: s.line, wide: +s.wide.toFixed(3), subs: s.subs.length })) }; })()`);
  const at = (i, box, what) => need(`svg: ${what}`, !!got.all[i] && got.all[i].box.every((v, j) => Math.abs(v - box[j]) < 0.01), JSON.stringify(got.all[i]));
  need('svg: six shapes, nothing run', got.n === 6 && got.bad === undefined, JSON.stringify(got)); need('svg: what is left out is counted', got.left.text === 1 && got.left.picture === 1 && got.left.other >= 2, JSON.stringify(got.left));
  at(0, [10, 20, 30, 30], 'a rectangle moved and enlarged'); at(1, [10, 20, 10, 40], 'a line in two transforms'); need('svg: colours from a style', got.all[0].fill === '#ff0000' && !got.all[0].line && got.all[1].line === '#0000ff' && got.all[1].wide === 4, JSON.stringify(got.all.slice(0, 2)));
  at(2, [50, 50, 80, 80], 'a path with a hole'); at(3, [75, 15, 85, 25], 'a circle used from the definitions'); need('svg: a gradient becomes its first colour', got.all[3].fill === '#00ff00', got.all[3].fill); at(5, [10, 70, 20, 80], 'an arc with flags written without spaces');
  need('svg: no shapes, a plain error', run(`(() => { try { drwSVG('<svg><text>a</text></svg>'); return ''; } catch (e) { return e.message; } })()`) === 'none' && run(`(() => { try { drwSVG('not an svg'); return ''; } catch (e) { return e.message; } })()`) === 'none');
  need('svg: too many parts, a plain error', run(`(() => { try { drwSVG('<svg>' + '<path d="M0 0L9 9"/>'.repeat(7000) + '</svg>'); return ''; } catch (e) { return e.message; } })()`) === 'large');
  need('svg: an image that uses itself ends', run(`(() => { const o = drwSVG('<svg><g id="a"><circle r="4"/><use href="#a" x="3"/></g></svg>'); return o.shapes.length; })()`) < 60);
  for (const id of both) {
    const put = run(`(() => { const id = '${id}', o = drwSVG(${JSON.stringify(svg)}); drwT.open(id, { ink: '', frame: false, group: 'p4m', cell: 40 }); const strokes = drwFitIn(o, id, { size: 100, turn: 0, near: 0.1, cols: 'file' }); drwCommit(id, strokes); const cap = makeCapture(), sp = drwSpace(id, gxParams(id), 45), room = drwRoom(sp, 45), copies = sp.ops.length; let far = 0; strokes.forEach(s => drwPts(s).forEach(q => { const f = drwDo(sp.place, q[0], q[1]); far = Math.max(far, Math.hypot(f[0] - room.x, f[1] - room.y)); })); const holes = cap.fills.filter(f => f.holes.length).length; drwT.open(id); return { n: strokes.length, join: strokes.filter(s => s.join).length, far, r: room.r, holes, copies }; })()`);
    need(`${id}: an SVG stays in the free place of its cell`, put.n === 7 && put.far <= put.r * 1.01 + 0.1 && put.r > 1.5, JSON.stringify(put)); need(`${id}: its hole stays a hole`, put.join === 1 && put.holes >= put.copies, JSON.stringify(put));
  }

  // 9. photos: a dark ring on a light ground gives one shape with one hole, of the right size
  const photo = run(`(() => { const w = 200, h = 160, grey = new Float32Array(w * h), rnd = makeRng(5); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - 100, y - 80), t = Math.max(0, Math.min(1, Math.abs(d - 40) - 19.5)); grey[y * w + x] = 40 + 180 * t + 12 * (rnd() - 0.5); } grey[5 * w + 5] = 10;
    const limit = drwDivide(grey), opts = { limit, soft: 10, least: 0.1, turnover: false, tones: 1, show: 'fill', line: '#000000', fill: '#112233' }, one = drwPicture({ grey, w, h }, opts), area = drwArea(one.shapes[0].subs[0].loop), hole = drwArea(one.shapes[0].subs[1].loop), three = drwPicture({ grey, w, h }, Object.assign({}, opts, { tones: 3 })), light = drwPicture({ grey, w, h }, Object.assign({}, opts, { turnover: true, limit: 255 - limit }));
    const id = 'draw-motif'; drwT.open(id, { ink: '', group: 'p1', frame: false }); const strokes = drwFitIn(one, id, { size: 100, turn: 0, near: 0.1, cols: 'file' }); drwCommit(id, strokes); const cap = makeCapture(), f = cap.fills.filter(q => q.holes.length).sort((a, b) => Math.abs(mkArea(b.pts)) - Math.abs(mkArea(a.pts)))[0], out = mkArea(f.pts), inn = mkArea(f.holes[0]), long = gxParams(id).ink.length; drwT.open(id); return { limit, n: one.shapes.length, subs: one.shapes[0].subs.length, area, hole, three: three.shapes.length, light: light.shapes.length, ratio: Math.abs(inn / out), long }; })()`);
  need('photo: one shape with one hole, the dust left out', photo.n === 1 && photo.subs === 2, JSON.stringify(photo)); near('photo: size of the ring', Math.abs(photo.area) / (Math.PI * 3600), 1, 0.02); near('photo: size of the hole', Math.abs(photo.hole) / (Math.PI * 400), 1, 0.05);
  need('photo: the limit lies between dark and light', photo.limit > 60 && photo.limit < 200, photo.limit); near('photo: the hole in the drawing', photo.ratio, 400 / 3600, 0.01); need('photo: a short string', photo.long < 260, photo.long); need('photo: tones and light parts', photo.three === 3 && photo.light === 2, JSON.stringify(photo));
  run(`drwT.open('draw-motif'); drwT.open('draw-sym'); state.mode = 'guided'; delete globalThis.drwT;`);
  print(`draw: 17 groups, 7 borders and the ring checked; the drawn line lies at most ${worst.toFixed(3)} mm from the pointer`);
};
