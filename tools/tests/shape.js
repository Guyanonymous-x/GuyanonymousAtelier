// Draw your own Escher tile (src/js/v11-gen-shape.js) and the handles on the drawing (src/js/v11-ui-shape.js)
const path = require('path');
module.exports = ({ run, need, near, print }) => {
  /* ---------------- the tiles: no gaps, no overlap, for every kind ---------------- */
  run(`state.viewW = 900; state.viewH = 700; state.mode = 'generators'; state.tileCount = 1; state.generators.activeId = 'own-tile'; state.generators.stepIndex = 4;
    var shpTest = (type, over) => Object.assign(gxParams('own-tile'), { type }, over);
    var shpCheck = P => {
      const S = shpShape(P), F = S.F, n = S.v.length, mm2 = P.size * P.size, tiles = shpTiles(F, S.far * 2 + P.size * 3.2);
      // 1. the area of the bent tile, and of the cell against the tiles in it
      const area = shpArea(S.tile), cell = Math.abs(F.T1[0] * F.T2[1] - F.T1[1] * F.T2[0]);
      // 2. every side of the middle tile is a side of just one other tile, point by point
      let edge = 0, partners = 0, sameColour = 0;
      S.sides.forEach(side => {
        let best = Infinity, who = null;
        tiles.forEach((t, i) => { if (!i) return; S.sides.forEach(other => { if (other.length !== side.length) return; const q = other.map(p => shpAt(t.m, p)), back = q.slice().reverse(); [q, back].forEach(l => { let d = 0; for (let j = 0; j < l.length && d < best; j++) d = Math.max(d, Math.hypot(l[j][0] - side[j][0], l[j][1] - side[j][1])); if (d < best) { best = d; who = t; } if (d < 1e-6) partners++; }); }); });
        edge = Math.max(edge, best); if (who && F.G.count > 1 && who.c === tiles[0].c) sameColour++;
      });
      // 3. points by chance are covered exactly once
      const rng = makeRng(77), shapes = tiles.map(t => { const pts = S.tile.map(p => shpAt(t.m, p)); let far = 0; pts.forEach(p => { far = Math.max(far, Math.hypot(p[0] - t.m[4], p[1] - t.m[5])); }); return { pts, far, x: t.m[4], y: t.m[5] }; });
      let none = 0, twice = 0, tried = 0;
      while (tried < 250) { const p = [(rng() - 0.5) * 3 * P.size, (rng() - 0.5) * 3 * P.size], by = shapes.filter(o => Math.hypot(p[0] - o.x, p[1] - o.y) <= o.far); if (by.some(o => shpGap(o.pts, p) < 1e-4)) continue; tried++; const c = by.filter(o => shpIn(o.pts, p)).length; if (c === 0) none++; if (c > 1) twice++; }
      return { area: area / mm2, cell: cell / mm2 / F.reps.length, edge, partners, sides: n, none, twice, sameColour, count: F.G.count, ways: F.reps.length, cross: !!S.cross };
    };`);
  const types = run('Object.keys(SHP_TYPES)');
  need('at least 20 kinds of tile', types.length >= 20, types.length);
  let looked = 0;
  for (const type of types) {
    const cases = [{ label: 'plain', edges: '' }, { label: 'first outline', tall: 100 }, { label: 'by chance', edges: run(`shpLuck('${type}', 4711)`), tall: 90 }, { label: 'stretched', edges: run(`shpLuck('${type}', 99)`), tall: 125, slant: 18, lean: -14, bend: 60, size: 41 }];
    for (const { label, ...over } of cases) {
      const o = run(`shpCheck(shpTest('${type}', ${JSON.stringify(over)}))`), name = `own tile ${type}, ${label}`;
      near(`${name}: the area of the tile`, o.area, 1, 1e-6); near(`${name}: the repeat holds one tile for each way it lies`, o.cell, 1, 1e-6);
      near(`${name}: every side is the side of a neighbour`, o.edge, 0, 1e-6);
      if (o.cross && label !== 'stretched') need(`${name}: the outline does not cross itself`, false);
      if (!o.cross) { need(`${name}: no gaps`, o.none === 0, o.none); need(`${name}: no overlap`, o.twice === 0, o.twice); looked++; }
      need(`${name}: neighbours differ in colour`, o.sameColour === 0 && o.count > 1, `${o.sameColour}, ${o.count} colours`);
    }
    // the repeat brings every tile onto a tile of the same colour
    const slip = run(`(() => { const P = shpTest('${type}', {}), S = shpShape(P), r = GX['own-tile'].repeat(P, 45), all = shpTiles(S.F, 45 + Math.max(Math.hypot(...r.T1), Math.hypot(...r.T2))), key = (m, c) => m.map(x => Math.round(x * 1000) || 0).join() + '|' + c, have = new Set(all.map(t => key(t.m, t.c))); let bad = 0; [r.T1, r.T2].forEach(T => all.filter(t => Math.hypot(t.m[4], t.m[5]) < 40).forEach(t => { const m = t.m.slice(); m[4] += T[0]; m[5] += T[1]; if (![[0, 0], [0.001, 0], [-0.001, 0], [0, 0.001], [0, -0.001]].some(d => have.has(key([m[0], m[1], m[2], m[3], m[4] + d[0], m[5] + d[1]], t.c)))) bad++; })); return bad; })()`);
    need(`own tile ${type}: the repeat keeps places and colours`, slip === 0, slip);
  }
  need('own tile: most outlines looked at for gaps', looked >= types.length * 3, looked);
  need('own tile: every ready figure fits and does not cross itself', run(`SHP_FIGURES.filter(f => shpShape(Object.assign(gxParams('own-tile'), f.set)).cross).map(f => f.label).join()`) === '');
  need('own tile: an outline that runs through itself is found', run(`!!shpShape(shpTest('TTTT', { edges: '200,600c 800,-600c/200,600c 800,-600c' })).cross`));

  /* ---------------- drawing by hand ---------------- */
  const P0 = `gxParams('own-tile')`;
  run(`Object.assign(state.generators.ext['own-tile'], ctlDefaults(GX['own-tile'].params), { type: 'TTTT', tall: 100, edges: '', inside: '', size: 30 }); SHP.undo = []; SHP.redo = []; SHP.sel = null; var shpEv = { pointerType: 'mouse' }, shpAct = (kind, x, y) => GX['own-tile'].pointer[kind]([x, y], gxParams('own-tile'), shpEv);`);
  need('own tile: pressing on a side takes the pointer', run(`shpAct('down', 0, -15)`) === true);
  run(`shpAct('move', 1, -20); shpAct('up', 1, -20)`);
  const pt = run(`shpEdges(${P0})[0][0]`);
  need('own tile: a new point stands where it was dragged', pt && Math.abs(pt.t / 1000 * 30 - 16) < 0.05 && Math.abs(Math.abs(pt.o) / 1000 * 30 - 5) < 0.05, JSON.stringify(pt));
  need('own tile: the partner side has moved as well', run(`shpShape(${P0}).sides[2].some(p => Math.abs(p[0] - 1) < 0.05 && Math.abs(p[1] - 10) < 0.05)`));
  need('own tile: a press away from the outline is left alone', run(`shpAct('down', 40, 40)`) === false);
  // the copy on the partner side moves the same point
  run(`shpAct('down', 1, 10); shpAct('move', 1, 8); shpAct('up', 1, 8)`);
  need('own tile: dragged by its copy', run(`shpEdges(${P0})[0].length === 1 && shpShape(${P0}).sides[0].some(p => Math.abs(p[0] - 1) < 0.05 && Math.abs(p[1] + 22) < 0.05)`));
  run(`gxSet('own-tile', shpUndo())`); need('own tile: undo', run(`shpShape(${P0}).sides[0].some(p => Math.abs(p[1] + 20) < 0.05)`));
  run(`gxSet('own-tile', shpUndo())`); need('own tile: undo to the start', run(`${P0}.edges`) === '');
  run(`gxSet('own-tile', shpRedo())`); need('own tile: redo', run(`shpEdges(${P0})[0].length`) === 1);
  run(`SHP.sel = { kind: 'pt', k: 0, n: 0 }; gxSet('own-tile', shpTurnPoint())`); need('own tile: a point made sharp', run(`shpEdges(${P0})[0][0].c`) === true);
  run(`SHP.sel = { kind: 'pt', k: 0, n: 0 }; gxSet('own-tile', shpRemove())`); need('own tile: a point removed', run(`${P0}.edges`) === '');
  // eyes, a line, rubbing out; in a tile further on it comes in the same place of the first tile
  run(`gxSet('own-tile', { tool: 'eye' }); shpAct('down', 34, 3); shpAct('up', 34, 3)`);
  need('own tile: an eye placed in a neighbour', run(`(() => { const o = shpInside(${P0})[0]; return o && o.kind === 'e' && Math.abs(o.p[0] * 0.03 - 4) < 0.05 && Math.abs(o.p[1] * 0.03 - 3) < 0.05; })()`));
  run(`gxSet('own-tile', { tool: 'line' }); shpAct('down', -8, -8); for (let i = 1; i <= 20; i++) shpAct('move', -8 + i * 0.8, -8 + 3 * Math.sin(i / 4)); shpAct('up', 8, -8)`);
  const inside = run(`shpInside(${P0})`);
  need('own tile: a line drawn, with few points', inside.length === 2 && inside[1].kind === 'l' && inside[1].pts.length >= 3 && inside[1].pts.length < 14, JSON.stringify(inside[1]));
  const linked = run(`(() => { const before = JSON.stringify([${P0}.type, ${P0}.edges, ${P0}.inside, ${P0}.size]), link = '#a=' + shareLink().split('#a=')[1]; Object.assign(state.generators.ext['own-tile'], { type: 'R4', edges: '', inside: '', size: 20 }); openLinkSettings(link); return before === JSON.stringify([${P0}.type, ${P0}.edges, ${P0}.inside, ${P0}.size]); })()`);
  need('own tile: a link brings the outline and the inside back', linked);
  run(`gxSet('own-tile', { tool: 'rub' }); shpAct('down', 4, 3); shpAct('up', 4, 3)`);
  need('own tile: the eye rubbed out, the line kept', run(`shpInside(${P0}).map(o => o.kind).join()`) === 'l');
  need('own tile: Surprise me gives the same outline for the same tile', run(`JSON.stringify(shpChance()) === JSON.stringify(shpChance())`));
  // a ready figure whose kind is changed, then bent: the new outline stays, and so does the eye it came with
  need('own tile: another kind keeps its own first outline when a point is added', run(`(() => { gxSet('own-tile', Object.assign({}, SHP_FIGURES[1].set, { type: 'R4', tool: 'edge' })); const P = ${P0}, n = shpEdges(P)[0].length, list = shpEdges(P), eye = shpInText(P); list[0].push({ t: 990, o: 3, c: false }); shpQuick({ inside: shpInText(P), edges: shpWrite(P, list) }); return shpEdges(${P0})[0].length === n + 1 && shpInText(${P0}) === eye; })()`));
  // keys
  const key = (name, more) => run(`hdKey(Object.assign({ key: '${name}', shiftKey: false, ctrlKey: false, altKey: false, metaKey: false }, ${JSON.stringify(more || {})}))`);
  run(`gxSet('own-tile', { type: 'TTTT', tall: 100, edges: '500,100', inside: '', tool: 'edge', size: 30 }); SHP.sel = null`);
  need('own tile: Tab chooses the first point', key('Tab') === true && run(`SHP.sel && SHP.sel.kind`) === 'pt'); key('ArrowUp');
  near('own tile: an arrow key moves it by a hundredth', Math.abs(run(`shpEdges(${P0})[0][0].o`)), 110, 1.1);
  key('Delete'); need('own tile: Delete removes it', run(`${P0}.edges`) === '');
  key('z', { ctrlKey: true }); need('own tile: Ctrl+Z brings it back', run(`shpEdges(${P0})[0].length`) === 1);
  // the drawing: closed tiles, nothing outside the square, quick
  const drawn = run(`(() => { Object.assign(state.generators.ext['own-tile'], ctlDefaults(GX['own-tile'].params)); const rec = new VectorRecorder(), t0 = Date.now(); drawScene(rec, 900, 700, { forExport: true }); return { ms: Date.now() - t0, open: rec.ops.filter(o => o.t === 'fill' && o.d[o.d.length - 1][0] !== 'Z' && o.d.length > 20).length, fills: rec.ops.filter(o => o.t === 'fill').length, clips: rec.ops.filter(o => o.t === 'clip').length }; })()`);
  need('own tile: closed filled tiles inside a clip', drawn.open === 0 && drawn.fills > 9 && drawn.clips > 0, JSON.stringify(drawn));
  need('own tile: drawn within 0.6 s in the test', drawn.ms < 600, drawn.ms);
  print(`own tile: ${types.length} kinds, 4 outlines each: areas, shared sides, 250 points covered once, colours and repeats agree`);

  /* ---------------- handles ---------------- */
  run(`HD.on = true; var hdRound = (src, over) => {
    // over the whole range of every handle: the place of a value leads back to that value (or to one with the same place)
    const bad = [], V = hdV(); let n = 0;
    hdList(src).forEach((h, slot) => {
      if (h.rail) hdPlaceRail(h, slot);
      const was = JSON.stringify(src.get());
      for (let i = 0; i <= 6; i++) {
        const P = src.get(), vals = {}; h.qs.forEach((q, j) => { vals[q.k] = hdSnap(q, q.min + (q.max - q.min) * (h.qs.length > 1 && j ? (i * 0.37) % 1 : i / 6)); });
        Object.assign(P, over || {}, vals); if (!h.qs.every(q => !q.on || q.on(P))) continue;
        const p = h.at(P, V); if (!p) continue; n++;
        if (!p.every(Number.isFinite)) { bad.push(src.id + ' ' + h.k + ' has no place at ' + JSON.stringify(vals)); continue; }
        const got = h.set ? h.set(p, P, V) : { [h.k]: hdFind(h, h.q, P, V, p) }, back = Object.assign({}, P); h.qs.forEach(q => { if (q.k in got) back[q.k] = hdSnap(q, got[q.k]); });
        const r = h.at(back, V), off = r ? hdGap(p, r) : 99;
        if (off > 0.05 && !h.qs.every(q => Math.abs(back[q.k] - P[q.k]) <= q.step * 1.01)) bad.push(src.id + ' ' + h.qs.map(q => q.k + ' ' + P[q.k] + '>' + back[q.k]).join(' '));
        if (h.qs.some(q => !(back[q.k] >= q.min && back[q.k] <= q.max))) bad.push(src.id + ' ' + h.k + ' outside its limits');
        // a wild point still gives a value within the limits
        const wild = h.set ? h.set([999, -777], P, V) : { [h.k]: hdFind(h, h.q, P, V, [999, -777]) }; h.qs.forEach(q => { const v = hdSnap(q, wild[q.k]); if (q.k in wild && !(v >= q.min && v <= q.max)) bad.push(src.id + ' ' + q.k + ' wild ' + v); });
      }
      if (JSON.stringify(src.get()) !== was) bad.push(src.id + ' ' + h.k + ' changed the settings by looking');
    });
    return { bad, n };
  };`);
  const ids = run(`GENERATORS_LIST.map(g => g.id)`), own = ids.filter(id => run(`!!(GX['${id}'] || {}).pointer`)), rest = ids.filter(id => !own.includes(id));
  let tried = 0; const withList = rest.filter(id => run(`!!HD.lists['${id}']`));
  need('handles: at least 15 generators have a list of their own', withList.length >= 15, withList.length);
  need('handles: every list belongs to a drawing that exists', run(`Object.keys(HD.lists).filter(id => id !== 'plate' && id !== 'lissajous' && !GX[id] && !CLASSIC_ADV[id]).join()`) === '');
  need('handles: every key belongs to a setting', run(`(() => { const bad = []; Object.keys(HD.lists).forEach(id => { state.mode = id === 'plate' ? 'guided' : id === 'lissajous' ? 'lissajous' : 'generators'; state.generators.activeId = id; const src = hdSource(); if (!src) return; const keys = src.params.map(q => q.k); HD.lists[id].forEach(h => (h.ks || [h.k]).forEach(k => { if (!keys.includes(k)) bad.push(id + ' ' + k); })); }); return bad.join(', '); })()`) === '', run(`''`));
  const variants = { 'guilloche': [{}, { style: 'band' }], 'planet-dance': [{}, { mode: 'epi' }], 'string-art': [{}, { shape: 'poly' }, { shape: 'star' }, { shape: 'circle' }], 'ripple-tank': [{ n: 4 }, { n: 5, layout: 'circle' }], 'attractors': [{}, { kind: 'lorenz' }], 'opart': [{}, { kind: 'lines' }, { kind: 'bulge' }, { kind: 'waves' }], 'wallpaper': [{}, { group: 'p1' }, { group: 'cm' }, { group: 'p6' }], 'hankin': [{}, { dual: true }], 'kaleido-studio': [{}, { mode: 'cyclic' }, { mode: 'wallpaper' }], 'superformula': [{ copies: 5 }], 'apollonian': [{ start: 'free' }], 'lsystems': [{ preset: 'custom' }] };
  for (const id of rest) {
    run(`state.mode = 'generators'; state.generators.activeId = '${id}';`);
    for (const over of variants[id] || [{}]) { const o = run(`hdRound(hdSource(), ${JSON.stringify(over)})`); tried += o.n; need(`handles of ${id}: each place leads back to its value`, o.bad.length === 0, o.bad.slice(0, 4).join('; ')); }
    const spots = run(`(() => { const s = hdSpots(hdSource(), 5); let near = 0, close = 99; s.forEach((a, i) => s.forEach((b, j) => { if (j > i) close = Math.min(close, hdGap(a.q, b.q) * 5); })); return { n: s.length, close, far: Math.max(...s.map(a => Math.max(Math.abs(a.q[0]), Math.abs(a.q[1])))) }; })()`);
    need(`handles of ${id}: some to drag, apart from each other, near the drawing`, spots.n >= 2 && spots.close > 9 && spots.far < 62, JSON.stringify(spots));
  }
  run(`state.mode = 'lissajous'`); { const o = run(`hdRound(hdSource(), {})`); tried += o.n; need('handles of the Lissajous figure', o.bad.length === 0, o.bad.slice(0, 4).join('; ')); }
  // the plates: the angle and the offset stand on the lines of the drawing
  const plates = run(`PATTERNS.map((p, i) => (p.islamic ? i : -1)).filter(i => i >= 0)`);
  for (const i of plates) {
    const o = run(`(() => { state.mode = 'guided'; state.compare && (state.compare.on = false); selectPattern(${i}); const src = hdSource(), name = PATTERNS[${i}].name, out = { name, spots: hdSpots(src, 5).map(s => s.h.k).join() }; HD.geom = null;
      const h = hdList(src).find(o => o.k === 'theta'), V = hdV(), P = src.get(), E = hdPlateEdge(); if (!E) return out;
      const s = hdLeave(E, P.delta), p = h.at(P, V), dir = [(p[0] - s[0]), (p[1] - s[1])], L = Math.hypot(dir[0], dir[1]);
      // is there a line of the drawing that starts there and goes that way?
      out.ray = currentGeom.rays.some(r => { const dx = r.e.x - r.s.x, dy = r.e.y - r.s.y, l = Math.hypot(dx, dy); return l > 1e-6 && Math.hypot(r.s.x - s[0], r.s.y - s[1]) < 1e-3 && Math.abs((dx * dir[1] - dy * dir[0]) / l / L) < 1e-3 && dx * dir[0] + dy * dir[1] > 0; });
      const r = hdRound(src, {}); out.bad = r.bad; out.n = r.n; return out; })()`);
    tried += o.n || 0;
    need(`handles of ${o.name}: angle and offset`, /theta/.test(o.spots) && /delta/.test(o.spots) && /turn/.test(o.spots), o.spots);
    need(`handles of ${o.name}: the angle lies on a line of the drawing`, o.ray === true);
    need(`handles of ${o.name}: each place leads back to its value`, o.bad && o.bad.length === 0, (o.bad || []).slice(0, 3).join('; '));
  }
  // dragging with the real tool, on a turned and enlarged drawing
  run(`var hdPoint = (id, k) => { const v = hdView(), s = hdSpots(hdSource(), v.scale).find(o => (o.h.ks || [o.h.k]).includes(k)), co = Math.cos(v.turn), si = Math.sin(v.turn), x = s.q[0] * v.scale, y = s.q[1] * v.scale; return [v.cx + x * co - y * si, v.cy + x * si + y * co]; };
    var hdDrag = (k, dx, dy) => { const keep = pointerPx, at = hdPoint('', k); let now = at; pointerPx = () => ({ x: now[0], y: now[1] }); try { const ev = { pointerType: 'touch', pointerId: 1 }, took = HD_TOOL.down([0, 0], ev); now = [at[0] + dx, at[1] + dy]; HD.late = 0; HD_TOOL.move([0, 0], ev); HD_TOOL.up([0, 0], ev); return took; } finally { pointerPx = keep; } };`);
  run(`state.mode = 'generators'; state.generators.activeId = 'torus-knots'; Object.assign(state.generators.ext['torus-knots'], ctlDefaults(GX['torus-knots'].params), { _s: 120, _t: 90 }); HD.sel = null;`);
  const before = run(`gxParams('torus-knots').tube`); need('handles: a drag takes the pointer', run(`hdDrag('tube', -40, 0)`) === true);
  need('handles: a drag changes the setting, on a turned drawing too', run(`gxParams('torus-knots').tube`) < before, `${before} and ${run(`gxParams('torus-knots').tube`)}`);
  run(`Object.assign(state.generators.ext['torus-knots'], { _s: 100, _t: 0 }); hdDrag('_t', 0, 60)`); need('handles: turning the whole drawing', run(`gxParams('torus-knots')._t`) > 5, run(`gxParams('torus-knots')._t`));
  run(`Object.assign(state.generators.ext['torus-knots'], { _s: 100, _t: 0 }); hdDrag('_s', -60, -60)`); need('handles: making it smaller', run(`gxParams('torus-knots')._s`) < 90, run(`gxParams('torus-knots')._s`));
  need('handles: a press beside every handle is left alone', run(`(() => { const keep = pointerPx; pointerPx = () => ({ x: 3, y: 3 }); try { return HD_TOOL.down([0, 0], { pointerType: 'mouse' }); } finally { pointerPx = keep; } })()`) === false);
  // keys
  run(`state.generators.activeId = 'harmonograph'; Object.assign(state.generators.ext.harmonograph, ctlDefaults(GX.harmonograph.params)); HD.sel = null`);
  key('Tab'); const first = run(`hdList(hdSource())[HD.sel.n].k`), v0 = run(`gxParams('harmonograph')['${first}']`); key('ArrowLeft');
  need('handles: arrow keys change the value by a step', run(`gxParams('harmonograph')['${first}']`) === v0 - 1, first); key('ArrowRight', { shiftKey: true });
  need('handles: and stay within the limits', run(`gxParams('harmonograph')['${first}']`) === 100);
  let tabs = 1; while (key('Tab') && tabs < 40) tabs++;
  need('handles: Tab goes past the last one and out of the drawing', tabs === run(`hdSpots(hdSource(), 5).length`) && run('HD.sel') === null, tabs);
  // drawings with their own points are left alone, and nothing of the handles gets into a file
  for (const id of own) need(`handles: ${id} keeps its own pointer`, run(`(() => { state.mode = 'generators'; state.generators.activeId = '${id}'; return hdSource() === null && !HD_TOOL.active(); })()`));
  need('handles: none with more than one copy on the page', run(`(() => { state.generators.activeId = 'spirals'; state.tileCount = 3; const v = drawingView(); state.tileCount = 1; return v === null; })()`));
  const files = run(`(() => { const count = on => { HD.on = on; const rec = new VectorRecorder(); drawScene(rec, 900, 700, { forExport: true }); return rec.ops.length; }; const a = count(false), b = count(true); const rec = new VectorRecorder(); drawScene(rec, 900, 700, {}); return [a, b, rec.ops.length]; })()`);
  need('handles: on the screen only, never in a file', files[0] === files[1] && files[2] > files[1], files.join());
  need('handles: switched off again without a trace', run(`(() => { hdSwitch(false); return !HD.on && !HD_TOOL.active() && !HD.sel; })()`));
  // a drawing without a list gets scales for its first settings
  need('handles: a generator without a list gets scales', run(`hdPlain({ params: [gR('u', 'U', 1, 0, 9, 1), gS('w', 'W', 'x', [['x', 'X']]), gR('seed', 'S', 1, 1, 9, 1), gR('v', 'V', 1, 0, 9, 1, { adv: true })] }).map(h => h.k).join()`) === 'u');

  /* ---------------- translations: extract.js does not read these files by itself ---------------- */
  const extract = require(path.join(__dirname, '..', 'i18n', 'extract.js'));
  for (const file of ['v11-gen-shape.js', 'v11-ui-shape.js']) for (const lang of ['fr', 'es']) {
    const texts = extract.collect(file).map(t => t.s), table = run(`I18N.table('${lang}')`), miss = texts.filter(s => !(s in table) && !types.includes(s));
    need(`${file}: every text in ${lang}`, texts.length > 20 && miss.length === 0, miss.slice(0, 6).join(' | '));
  }
  run(`state.generators.activeId = 'own-tile'; HD.on = false; state.mode = 'guided'; selectPattern(0);`);
  print(`handles: ${withList.length} generators with a list, ${rest.length - withList.length} with scales only, ${plates.length} Islamic plates and the Lissajous figure; ${tried} places looked up and found again`);
};
