// 3D print for the printable sheets: the joining (P3D_SHEETS), the shared shapes (v11-ui-print3d-0shape.js) and the solids (v11-ui-print3d-5solids.js)
module.exports = async ({ run, need, near, print }) => {
  const J = JSON.stringify, js = src => JSON.parse(run(`JSON.stringify((() => { ${src} })())`));
  const RAD = Math.PI / 180, dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], take = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];

  // closed (every edge once each way), nothing flat, corners apart, also as float32 -> the box, the volume, the triangles
  const check = (name, mesh) => {
    if (!mesh) { need(`${name}: a body`, false, 'none'); return { lo: [0, 0, 0], hi: [0, 0, 0], volume: 0, faces: [], n: 0, V: 0 }; }
    const P = mesh.pts.map(v => Math.fround(v / 1000)), T = mesh.tri, V = P.length / 3, seen = new Set(), ways = new Set(), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], faces = []; let bad = 0, flat = 0, twins = 0, volume = 0;
    for (let v = 0; v < V; v++) { const at = P[3 * v] + ' ' + P[3 * v + 1] + ' ' + P[3 * v + 2]; if (seen.has(at)) twins++; seen.add(at); }
    P.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v); });
    for (let t = 0; t < T.length; t += 3) {
      const [a, b, c] = [T[t], T[t + 1], T[t + 2]].map(v => [P[3 * v], P[3 * v + 1], P[3 * v + 2]]), n = cross(take(b, a), take(c, a)), len = Math.hypot(...n); if (!(len > 0)) flat++; volume += dot(a, n) / 6; faces.push({ a, b, c, n: n.map(v => v / (len || 1)), size: len / 2, ids: [T[t], T[t + 1], T[t + 2]] });
      for (let j = 0; j < 3; j++) { const key = T[t + j] * V + T[t + (j + 1) % 3]; if (ways.has(key)) bad++; ways.add(key); }
    }
    ways.forEach(key => { if (!ways.has((key % V) * V + Math.floor(key / V))) bad++; });
    need(`${name}: closed`, bad === 0 && T.length > 0, `${bad} edges`); need(`${name}: nothing flat, no corners in one place`, !flat && !twins, `${flat} flat, ${twins} twins`); need(`${name}: whole numbers`, mesh.pts.every(Number.isInteger));
    return { lo, hi, volume, faces, n: faces.length, V };
  };
  // the parts of a mesh that hang together: [{ lo, hi, volume, faces }]
  const shells = m => {
    const root = Array.from({ length: m.V }, (_, i) => i), find = v => { while (root[v] !== v) { root[v] = root[root[v]]; v = root[v]; } return v; }; m.faces.forEach(f => { root[find(f.ids[0])] = find(f.ids[1]); root[find(f.ids[1])] = find(f.ids[2]); });
    const list = new Map(); m.faces.forEach(f => { const at = find(f.ids[0]); if (!list.has(at)) list.set(at, { lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity], volume: 0, faces: [] }); const one = list.get(at); one.faces.push(f); one.volume += dot(f.a, cross(take(f.b, f.a), take(f.c, f.a))) / 6; [f.a, f.b, f.c].forEach(p => p.forEach((v, i) => { one.lo[i] = Math.min(one.lo[i], v); one.hi[i] = Math.max(one.hi[i], v); })); });
    return [...list.values()];
  };

  /* ---------------- shared shapes ---------------- */
  const cube = 's => { const V = []; for (let i = 0; i < 8; i++) V.push([i & 1 ? s : 0, i & 2 ? s : 0, i & 4 ? s : 0]); return [V, [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]]]; }';
  { const m = check('faces', js(`const [V, F] = (${cube})(10); return p3sFaces(V, F);`)); near('faces: volume', m.volume, 1000, 1e-3); need('faces: two triangles for each side', m.n === 12, m.n); need('faces: turned inside out it is refused', js(`const [V, F] = (${cube})(10); return p3sFaces(V, F.map(f => f.slice().reverse()));`) === null); }
  { const m = check('hull', js(`const [V] = (${cube})(10), list = V.slice(); for (let i = 0; i < 500; i++) list.push([(i * 7.13) % 10, (i * 3.77) % 10, (i * 1.93) % 10]); return p3sHull(list);`)); near('hull: volume', m.volume, 1000, 1e-3); }
  { // a ball of many points, and a drum with many points in one plane: rounding must not spoil them
    const m = check('hull of a ball', js(`const list = []; for (let i = 0; i < 2500; i++) { const z = 1 - 2 * (i + 0.5) / 2500, r = Math.sqrt(1 - z * z); list.push([110 * r * Math.cos(i * 2.399963), 110 * r * Math.sin(i * 2.399963), 110 * z]); } return p3sHull(list);`)); near('hull of a ball: volume', m.volume, 4 / 3 * Math.PI * 110 ** 3, 4 / 3 * Math.PI * 110 ** 3 * 0.005);
    need('hull of a ball: every point is on it', m.V === 2500, m.V);
    const d = check('hull of a drum', js(`const list = []; for (let i = 0; i < 360; i++) [0, 30].forEach(z => list.push([90 * Math.cos(i * Math.PI / 180), 90 * Math.sin(i * Math.PI / 180), z])); return p3sHull(list);`)); near('hull of a drum: volume', d.volume, 180 * 90 * 90 * Math.sin(RAD) * 30, 5);
  }
  need('hull: a flat set of points has no body', js('return p3sHull([[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [3, 2, 0]]);') === null);
  { const m = check('plate', js('return p3sPlate([[0, 0], [30, 0], [30, 20], [0, 20]], [[[5, 5], [10, 5], [10, 10], [5, 10]], p3dCircle(20, 10, 4)], 1, 4);')); near('plate: volume', m.volume, (600 - 25 - Math.PI * 16) * 3, 0.5); near('plate: from', m.lo[2], 1, 1e-6); near('plate: to', m.hi[2], 4, 1e-6); }
  { // a plate, a raised tile on it, a sunk square in the tile with an island, and a hole through all
    const box = '(x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]', m = check('stack', js(`const box = ${box}; return p3sStack([{ loops: [box(0, 0, 40, 40)], high: 2 }, { loops: [box(5, 5, 20, 20), box(28, 5, 6, 6)], high: 4 }, { loops: [box(8, 8, 10, 10)], high: 3 }, { loops: [box(10, 10, 4, 4)], high: 5 }, { loops: [box(30, 30, 5, 5)], high: 0 }]);`));
    near('stack: volume', m.volume, 1600 * 2 + 436 * 2 - 100 + 16 * 2 - 25 * 2, 1e-3); near('stack: height', m.hi[2], 5, 1e-6);
    need('stack: areas that touch are refused, not made wrong', js(`const box = ${box}; return p3sStack([{ loops: [box(0, 0, 40, 40)], high: 2 }, { loops: [box(5, 5, 10, 10)], high: 4 }, { loops: [box(15, 5, 10, 10)], high: 3 }]);`) === null);
    const many = check('stack with many tiles', js(`const box = ${box}, list = []; for (let i = 0; i < 100; i++) list.push(box(1 + (i % 10) * 10, 1 + Math.floor(i / 10) * 10, 8, 8)); return p3sStack([{ loops: [box(0, 0, 100, 100)], high: 2 }, { loops: list, high: 3 }]);`)); near('stack with many tiles: volume', many.volume, 20000 + 6400, 1e-2);
  }
  { // cut: a cube on its corner in two halves with holes for pins
    const corner = `(() => { const [V, F] = (${cube})(20), u = [1, 1, 1].map(v => v / Math.sqrt(3)), a = [1, -1, 0].map(v => v / Math.SQRT2), b = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]], at = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; return p3sFaces(V.map(p => [at(p, a), at(p, b), at(p, u)]), F); })()`;
    check('cube on its corner', js(`return ${corner};`)); let sum = 0; const middle = 10 * Math.sqrt(3);
    for (const under of [false, true]) {
      const m = check(`half a cube, ${under}`, js(`return p3sCut(${corner}, ${middle + 0.4}, { under: ${under}, holes: [p3dCircle(4, 0, 1), p3dCircle(-4, 0, 1)], deep: 3 });`)); near(`half a cube, ${under}: on the bed`, m.lo[2], 0, 1e-6); sum += m.volume;
      const base = m.faces.filter(f => f.a[2] === 0 && f.b[2] === 0 && f.c[2] === 0); near(`half a cube, ${under}: a flat base`, base.reduce((all, f) => all + f.size, 0), 519.3 - 2 * Math.PI, 3);
    }
    near('two halves are the whole', sum, 8000 - 4 * Math.PI * 3, 1);
  }
  { // loose parts on the bed
    const flat = '(w, h, low, high) => p3sPlate([[0, 0], [w, 0], [w, h], [0, h]], null, low, high)';
    const got = js(`const flat = ${flat}, list = Array.from({ length: 13 }, (_, i) => ({ name: 'Part', mesh: flat(20 + 5 * (i % 3), 15 + i, 5, 9) })); return p3sSet(list.concat([{ name: 'Two colours', bodies: [{ name: 'a', col: '#ff0000', mesh: flat(30, 30, 0, 2) }, { name: 'b', col: '#00ff00', mesh: flat(30, 30, 2, 3) }], single: flat(30, 30, 0, 3) }]), { notes: [] });`), m = check('loose parts', got.single), list = shells(m);
    need('loose parts: each by itself', list.length === 14 && got.bodies.length === 15 && got.loose === true, list.length); need('loose parts: all on the bed', list.every(one => Math.abs(one.lo[2]) < 1e-6)); need('loose parts: at least 3 mm apart', list.every((one, i) => list.slice(i + 1).every(two => [0, 1].some(a => two.lo[a] - one.hi[a] > 2.999 || one.lo[a] - two.hi[a] > 2.999)))); need('loose parts: they fit on the bed', got.W <= 220 && got.D <= 220, `${got.W} x ${got.D}`); near('loose parts: box as said', m.hi[0], got.W, 1e-3);
    need('loose parts: two colours are one part', got.bodies.filter(one => one.part === 13).length === 2);
    // the 3MF: an object for each part, one filament for each colour
    const [model, reels, one, both] = js(`const list = ${J(got.bodies)}; return [p3dModel(list, 'T', true), p3dReels(list, 'T', true), p3dModel(list.slice(0, 2), 'T'), p3dReels(list.slice(0, 2), 'T')];`), count = (text, what) => text.split(what).length - 1;
    need('3MF of loose parts: objects', count(model, '<item ') === 14 && count(model, '<component ') === 15 && count(reels, '<object ') === 14); need('3MF of loose parts: filaments', new Set([...reels.matchAll(new RegExp('key="extruder" value="(\\d+)"', 'g'))].map(hit => hit[1])).size === 3);
    need('3MF of one thing in two colours: one object', count(one, '<item ') === 1 && both.includes('value="2"'));
  }
  { // letters: right way round, thick enough, thin spaces filled
    const got = js(`const t = p3sText('4', 10, {}), s = p3sText('12é', 8, { thin: 1.6, turn: 90, x: 3, y: 4 }), small = p3sText('8', 2, { thin: 0.8 }); return { t, s, small, area: s.loops.reduce((sum, ring) => sum + mkArea(ring), 0), stroke: p3sStroke(s.loops), four: p3sStack([{ loops: [[[-8, -8], [8, -8], [8, 8], [-8, 8]]], high: 2 }, { loops: t.loops, high: 1.4 }]) };`), xs = got.t.loops.flat().map(p => p[0]), ys = got.t.loops.flat().map(p => p[1]);
    near('letters: height', Math.max(...ys) - Math.min(...ys), 10, 0.4); need('letters: in the middle', Math.abs(Math.max(...xs) + Math.min(...xs)) < 0.05); need('letters: thick enough', got.stroke >= 1.5, got.stroke); need('letters: outlines to the left', got.area > 0); need('letters: turned', Math.max(...got.s.loops.flat().map(p => p[1])) > 8); need('letters: a filled hole is told', got.small.closed > 0, got.small.closed);
    check('a digit sunk into a plate', got.four);
    need('letters: every sign of the languages has a shape', js(`return Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789éèêëàâîïôöûùüçñ¿¡œÉÑ-+=.,:!?%()'×÷°").filter(sign => !p3sGlyph(sign, 200, 'none').loops.length);`).length === 0);
  }
  { // the edge of a picture: a ring of known size, traced between the pixels
    const got = js(`const W = 90, H = 90, a = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = Math.hypot(x - 45.3, y - 44.6); a[y * W + x] = 255 * Math.max(0, Math.min(1, 30.5 - r)) * Math.max(0, Math.min(1, r - 11.5)); } return p3sTrace(a, W, H);`); need('traced ring: an outline and a hole', got.length === 2);
    const areas = got.map(ring => ring.reduce((sum, p, i) => { const q = ring[(i + 1) % ring.length]; return sum + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0)).sort((p, q) => p - q); near('traced ring: hole', areas[0], -Math.PI * 144, 3); near('traced ring: outline', areas[1], Math.PI * 900, 5); need('traced ring: nowhere more than a tenth of a pixel off', got.every(ring => ring.every(p => { const r = Math.hypot(p[0] - 45.3, p[1] + 44.6); return Math.min(Math.abs(r - 30), Math.abs(r - 12)) < 0.1; })));
  }

  /* ---------------- the joining ---------------- */
  {
    run(`globalThis._kept = P3D_SHEETS['square-grid']; P3D_SHEETS['square-grid'] = { size: P => 'Side (mm)', wide: (P, V) => (V.kind === 'big' ? 40 : 12.5), keep: true, span: [5, 60], kinds: [['small', 'Plain solid'], ['big', 'Plain solid']], settings: [], make: (P, V, width) => p3sDone([{ name: 'x', col: '#ffffff', mesh: p3sPlate([[0, 0], [width, 0], [width, width], [0, width]], null, 0, 3) }]) };`);
    run(`state.mode = 'paper'; state.paper.id = 'square-grid';`); need('a sheet with an entry is a thing', js(`const t = p3dThing(); return [t.key, t.lang, !!t.sheet, t.params().page === getPaperParams(currentTemplate()).page];`).join() === 'sheet:square-grid,en,true,true');
    need('the window opens for it, and the tab that was chosen before is kept', js(`MAKE_UI.chosen = 'tile'; const got = typeof openMakeDialog(); return [got, MAKE_UI.chosen];`).join() === 'function,tile'); run(`MAKE_UI.chosen = ''; if (_kept) P3D_SHEETS['square-grid'] = _kept; else delete P3D_SHEETS['square-grid'];`);
    const bare = js(`const tpl = TEMPLATES.find(t => !P3D_SHEETS[p3dSheetId(t)]); state.paper.id = tpl.id; return [p3dThing(), openMakeDialog()];`); need('a sheet without an entry opens nothing', bare[0] === null && bare[1] === null, J(bare));
    const twins = js(`return TEMPLATES.filter(t => t.lang && t.lang !== 'en').map(t => [t.id, p3dSheetId(t)]).filter(([id, own]) => id === own);`); need('the twins of a sheet share its entry', !twins.length, J(twins)); run(`state.mode = 'guided'; state.paper.id = 'square-grid';`);
  }
  { // plates: only entries with plate: true, and never mixed up with a generator of the same id
    const got = js(`const keep = [state.mode, state.generators.activeId, state.variationIndex], id = currentPattern().id, was = P3D_REAL[id], out = [], see = () => { const t = p3dThing(); out.push(t && [t.key, t.params()]); }; state.mode = 'guided'; state.variationIndex = 1; P3D_REAL[id] = { kinds: [] }; see(); P3D_REAL[id] = { plate: true, params: v => ({ which: v }) }; see(); state.mode = 'generators'; state.generators.activeId = id; see(); if (was) P3D_REAL[id] = was; else delete P3D_REAL[id]; const plate = id; [state.mode, state.generators.activeId, state.variationIndex] = keep; return [plate, out];`);
    need('a plate has its entry only with plate: true, and a generator never gets it', J(got[1]) === J([null, ['plate:' + got[0], { which: 1 }], null]), J(got));
  }
  const ids = js('return Object.keys(P3D_SHEETS);'); need('every entry belongs to a sheet', ids.every(id => js(`return TEMPLATES.some(t => t.id === '${id}');`)), ids.join());
  print(`print3dsheets: ${ids.length} sheets with an entry`);
};
