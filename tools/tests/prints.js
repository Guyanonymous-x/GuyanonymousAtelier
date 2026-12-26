// Large prints, stained glass and laser cutting (src/js/v11-ui-prints*.js): the page cutter, the pieces of glass and the bars, measured
module.exports = async ({ run, need, near, print }) => {
  const js = src => JSON.parse(run(`JSON.stringify((() => { ${src} })())`));
  const area = pts => pts.reduce((sum, p, i) => { const q = pts[(i + 1) % pts.length]; return sum + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0);
  const wind = (pts, x, y) => { let inside = false; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) inside = !inside; }); return inside; };
  const off = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
  const gap = (one, two) => { let least = Infinity; [[one, two], [two, one]].forEach(([from, to]) => from.forEach(p => to.forEach((a, i) => { least = Math.min(least, off(p, a, to[(i + 1) % to.length])); }))); return least; };
  const boxOf = lists => { const xs = lists.flat().map(p => p[0]), ys = lists.flat().map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const near2 = (one, two, far) => one[0] - far < two[2] && one[2] + far > two[0] && one[1] - far < two[3] && one[3] + far > two[1];
  const A4 = `{ w: 210, h: 297, name: 'A4' }`, letter = `{ w: 215.9, h: 279.4, name: 'US Letter' }`;

  /* ---------------- pages ---------------- */
  let pages = 0;
  for (const [w, h, paper, opts] of [[600, 600, A4, {}], [1000, 300, letter, { overlap: 20 }], [180, 180, A4, {}], [420, 900, A4, { orient: 'landscape', overlap: 10, margin: 6 }], [150, 2000, letter, { overlap: 5 }], [700, 500, A4, { overlap: 0 }]]) {
    // a slanted line, a circle and the frame of the sheet
    const got = js(`const rec = new VectorRecorder(); rec.lineWidth = 1; rec.strokeStyle = '#123456'; rec.strokeRect(0.5, 0.5, ${w - 1}, ${h - 1}); rec.beginPath(); rec.moveTo(3, 7); rec.lineTo(${w - 9}, ${h - 4}); rec.stroke(); globalThis._ops = rec.ops;
      const cut = lpPages(rec.ops, ${w}, ${h}, ${paper}, ${JSON.stringify(opts)}); return { cols: cut.cols, rows: cut.rows, one: cut.one, land: cut.landscape, ov: cut.overlap, m: cut.margin, aw: cut.aw, ah: cut.ah, offX: cut.offX, offY: cut.offY, left: cut.left, names: cut.names, best: [lpLayout(${w}, ${h}, ${paper}, Object.assign(${JSON.stringify(opts)}, { orient: 'portrait' })).total, lpLayout(${w}, ${h}, ${paper}, Object.assign(${JSON.stringify(opts)}, { orient: 'landscape' })).total],
        pages: cut.pages.map(p => ({ name: p.name, row: p.row, col: p.col, W: p.W, H: p.H, lines: mkRead(p.rec.ops, 0.05).lines.map(l => ({ pts: l.pts, col: l.col, w: l.w })), text: p.rec.ops.filter(o => o.t === 'text').map(o => o.str) })) };`);
    const name = `${w} x ${h} mm`, sheets = got.pages.filter(p => p.name), stepX = got.aw - got.ov, stepY = got.ah - got.ov; pages += got.pages.length;
    need(`${name}: covers the whole work`, got.cols * stepX + got.ov >= w - 1e-6 && got.rows * stepY + got.ov >= h - 1e-6 && got.offX >= -1e-6 && got.offY >= -1e-6);
    need(`${name}: no row or column too many`, (got.cols === 1 || (got.cols - 1) * stepX + got.ov < w) && (got.rows === 1 || (got.rows - 1) * stepY + got.ov < h));
    if (!opts.orient) need(`${name}: the fewest pages`, got.cols * got.rows === Math.min(...got.best), got.best.join());
    need(`${name}: every page once`, new Set(sheets.map(p => p.name)).size === sheets.length && sheets.length + got.left.length === got.cols * got.rows);
    need(`${name}: assembly page`, got.one ? got.pages.length === 1 : got.pages[0].name === '');
    // every line of the drawing on a page lies where it lies in the drawing, and all of it is there
    const line = [[3, 7], [w - 9, h - 4]], long = Math.hypot(w - 12, h - 11), seen = []; let worst = 0;
    sheets.forEach(p => p.lines.filter(l => l.col === '#123456').forEach(l => l.pts.forEach(q => {
      const x = q[0] - got.m + p.col * stepX - got.offX, y = q[1] - got.m + p.row * stepY - got.offY, edge = Math.min(Math.abs(x - 0.5), Math.abs(x - w + 0.5), Math.abs(y - 0.5), Math.abs(y - h + 0.5));
      worst = Math.max(worst, Math.min(edge, off([x, y], ...line)), got.m - q[0], got.m - q[1], q[0] - got.m - got.aw, q[1] - got.m - got.ah);
      if (l.pts.length === 2 && off([x, y], ...line) < 0.01 && Math.abs((l.pts[1][1] - l.pts[0][1]) * (w - 12) - (l.pts[1][0] - l.pts[0][0]) * (h - 11)) < 1) seen.push([p.name, ((x - 3) * (w - 12) + (y - 7) * (h - 11)) / long / long]);
    })));
    near(`${name}: lines keep their place on every page`, worst, 0, 0.02);
    const spans = []; for (let i = 0; i < seen.length; i += 2) spans.push([Math.min(seen[i][1], seen[i + 1][1]), Math.max(seen[i][1], seen[i + 1][1])]); spans.sort((a, b) => a[0] - b[0]);
    let till = 0; spans.forEach(([a, b]) => { if (a <= till + 1e-4) till = Math.max(till, b); }); near(`${name}: the slanted line is complete over all pages`, till, 1, 1e-3);
    // the check line, and the crosses: the same place of the drawing on both pages
    if (!got.one) {
      const rule = got.pages[0].lines.filter(l => l.pts.length === 2 && l.pts[0][1] === l.pts[1][1]).map(l => Math.abs(l.pts[1][0] - l.pts[0][0])); need(`${name}: a line of 100 mm on the assembly page`, rule.some(v => Math.abs(v - 100) < 1e-6));
      if (got.ov >= 5) {
        const at = new Map(); sheets.forEach(p => p.lines.filter(l => l.col === '#707070').forEach(l => { const x = (l.pts[0][0] + l.pts[1][0]) / 2 - got.m + p.col * stepX, y = (l.pts[0][1] + l.pts[1][1]) / 2 - got.m + p.row * stepY, key = x.toFixed(2) + ' ' + y.toFixed(2); if (!at.has(key)) at.set(key, new Set()); at.get(key).add(p.name); }));
        const joints = sheets.reduce((n, p) => n + (((got.names[p.row] || [])[p.col + 1] ? 1 : 0) + ((got.names[p.row + 1] || [])[p.col] ? 1 : 0)), 0);
        need(`${name}: crosses meet`, at.size === 2 * joints && [...at.values()].every(set => set.size === 2), `${at.size} places for ${joints} joints`);
      }
      sheets.forEach(p => { if (!p.text.includes(p.name)) need(`${name}: name on page ${p.name}`, false); });
    }
  }
  need('empty pages are left out', js(`const rec = new VectorRecorder(); rec.beginPath(); rec.arc(400, 400, 398, 0, TAU); rec.stroke(); const cut = lpPages(rec.ops, 800, 800, ${A4}, {}); return cut.left.length > 0 && cut.pages.length === 1 + cut.total - cut.left.length && lpPages(rec.ops, 800, 800, ${A4}, { blank: true }).left.length === 0;`));
  need('white paint is no ink, a filled page is', js(`const rec = new VectorRecorder(); rec.fillStyle = '#ffffff'; rec.fillRect(0, 0, 1000, 1000); const none = lpPlan(rec.ops, 1000, 1000, ${A4}, {}).count; rec.fillStyle = '#ff0000'; rec.fillRect(0, 0, 1000, 1000); return none === 0 && lpPlan(rec.ops, 1000, 1000, ${A4}, {}).left.length === 0;`));
  need('too many pages are refused', js(`return !!lpPages([], 9000, 9000, ${A4}, {}).tooMany;`));
  for (const n of [1, 2, 5]) need(`${n} pages side by side`, js(`const got = lpAcross(${n}, w => w, ${A4}, { overlap: 15 }); return lpLayout(got.w, got.w, ${A4}, { overlap: 15, orient: got.orient }).cols;`) === n);
  // the finished width, for all three ways of the lines
  run(`state.mode = 'guided'; selectPattern(PATTERNS.findIndex(p => p.islamic && !p.single)); state.currentStep = 4;`);
  for (const thick of ['grow', 'half', 'keep']) { const b = js(`const art = lpArt(makeCapture(), { unit: 'cm', wcm: 90, thick: '${thick}', only: 'all', edge: 0 }, ${A4}, {}), seen = mkRead(art.ops, 0.05); let x0 = 1e9, x1 = -1e9; seen.lines.forEach(l => l.pts.forEach(p => { x0 = Math.min(x0, p[0] - l.w / 2); x1 = Math.max(x1, p[0] + l.w / 2); })); return [x0, x1, art.w];`); near(`finished width, lines '${thick}': left`, b[0], 0, 0.3); near(`finished width, lines '${thick}': right`, b[1], 900, 0.3); }

  /* ---------------- shapes with a known answer ---------------- */
  const LIM = `{ k: 1, thin: 10, sharp: 20, gap: 1.8 }`, face = src => `makeFaces([${src}])`;
  const ring = (n, r, big, turn) => { const pts = []; for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n + (turn || 0), q = big && i % 2 ? big : r; pts.push([q * Math.cos(a), q * Math.sin(a)]); } return `{ pts: ${JSON.stringify(pts)}, closed: true, kind: 'line' }`; };
  const circle = r => `{ pts: mkArcPts({ cx: 0, cy: 0, r: ${r}, a0: 0, a1: TAU }, 0.05).pts, closed: true, kind: 'arc' }`;
  const look = src => js(`const faces = ${face(src)}, t = faces.map(f => stgTrouble(f, ${LIM})), made = stgSplit(faces, ${LIM}); return { n: faces.length, inside: t.reduce((n, o) => n + o.inside.length, 0), hollow: t.reduce((n, o) => n + o.hollow.length, 0), holes: t.reduce((n, o) => n + o.holes, 0), after: made.faces.length, cuts: made.cuts.length, area: made.faces.reduce((n, f) => n + f.area, 0), whole: faces.reduce((n, f) => n + f.area, 0), left: made.faces.filter(f => { const o = stgTrouble(f, ${LIM}); return o.inside.length || o.hollow.length || o.holes; }).length, groups: makeGroups(made.faces).length };`);
  let one = look(ring(6, 60)); need('glass: a hexagon needs nothing', one.n === 1 && !one.inside && !one.hollow && !one.cuts, JSON.stringify(one));
  one = look(circle(50)); need('glass: a round piece needs nothing', !one.inside && !one.hollow && !one.cuts, JSON.stringify(one));
  one = look(`{ pts: [[0, 0], [80, 0], [80, 40], [40, 40], [40, 80], [0, 80]], closed: true, kind: 'line' }`); need('glass: an L has one inside corner and one line mends it', one.inside === 1 && one.cuts === 1 && one.after === 2 && !one.left, JSON.stringify(one));
  for (const n of [5, 6, 8, 12]) { one = look(ring(2 * n, 50, 100, 0.1)); need(`glass: a star with ${n} points`, one.inside === n && one.cuts >= n / 2 && !one.left, JSON.stringify(one)); near(`glass: a star with ${n} points keeps its area`, one.area, one.whole, 0.5); need(`glass: a star with ${n} points is cut evenly`, one.groups <= 2, `${one.groups} shapes`); }
  one = look(circle(80) + ',' + circle(40)); need('glass: a ring is opened', one.holes === 1 && one.hollow >= 1 && one.cuts >= 4 && !one.left, JSON.stringify(one));
  one = look(ring(4, 120) + ',' + circle(40)); need('glass: a circle in a square', one.holes === 1 && one.cuts === 4 && one.after === 5 && !one.left, JSON.stringify(one));
  const kinds = src => js(`return stgFlags(${face(src)}[0], ${LIM});`).join();
  need('glass: narrow, sharp and tight are found', kinds(`{ pts: [[0, 0], [100, 0], [100, 9], [0, 9]], closed: true }`) === 'thin' && kinds(`{ pts: [[0, 0], [120, -15], [120, 15]], closed: true }`) === 'sharp' && kinds(`{ pts: [[0, 0], [40, 0], [40, 16], [60, 16], [60, 0], [100, 0], [100, 40], [60, 40], [60, 24], [40, 24], [40, 40], [0, 40]], closed: true }`).includes('neck'), kinds(`{ pts: [[0, 0], [120, -15], [120, 15]], closed: true }`));
  need('glass: a curve under 3.2 mm', js(`const pts = [[0, 0], [60, 0]]; for (let i = 1; i < 12; i++) pts.push([60 + 2.5 * Math.sin(Math.PI * i / 12), 2.5 - 2.5 * Math.cos(Math.PI * i / 12)]); pts.push([60, 5], [60, 40], [0, 40]); return stgTrouble({ pts, holes: [], inR: 20, minAngle: 90 }, ${LIM}).radius;`) < 3.2 && js(`return stgTrouble(makeFaces([${circle(5)}])[0], ${LIM}).radius;`) > 4.5);
  near('glass: longest straight seam', js(`return stgSeam(makeFaces([{ pts: [[0, 0], [100, 0], [100, 100], [0, 100]], closed: true }, { pts: [[0, 30], [100, 30]] }, { pts: [[50, 30], [50, 100]] }])).long;`), 100, 0.05);

  /* ---------------- plates and generators ---------------- */
  const P = `{ method: '5', edge: 'own', room: 25, gap: 0, thin: 10, sharp: 20, cuts: true, colours: 'shape', unit: 'cm', show: 'glass', label: 'both', line: 0.35, waste: 30, shapes: true }`, B = `{ bar: 3, kerf: 0.2, rim: 8, room: 0, edge: 'own', least: 1.5, round: 0, ties: 4, thick: 3, unit: 'cm' }`;
  const plates = js(`return PATTERNS.map((p, i) => i);`).filter(i => i % 4 === 1 || [0, 2, 8, 9, 12, 27, 45, 57, 58].includes(i)), todo = plates.map(i => [`state.mode = 'guided'; selectPattern(${i});`, js(`return PATTERNS[${i}].id;`)]);
  js(`return Object.keys(GX);`).filter(id => id !== 'planet-dance').forEach((id, i) => { if (i % 3 === 0 || id === 'panel') todo.push([`state.mode = 'generators'; state.generators.activeId = '${id}';`, id]); });
  todo.push([`state.mode = 'lissajous';`, 'lissajous']);
  let slow = [0, ''], pieces = 0, holes = 0, none = 0;
  for (const [set, name] of todo) {
    run(set); const from = Date.now();
    const glass = js(`const cap = stgFine({ capture: makeCapture }, 1, 500, 0.08); if (!cap) return { none: true }; const d = stgMake(cap, ${P}, 500); globalThis._g = d; if (d.none || d.tooMany) return { none: true };
      const bare = stgBase(cap, { edge: 'own', width: 500 }).faces, art = stgPattern(d, ${P}); globalThis._a = art;
      return { W: d.W, k: d.k, gap: d.gap, area: d.faces.reduce((n, f) => n + f.area, 0), whole: bare.reduce((n, f) => n + f.area, 0), nums: d.faces.map(f => f.num), counts: d.groups.reduce((n, g) => n + g.count, 0), flagged: d.flagged, bad: d.faces.filter(f => { const t = stgTrouble(f, d.lim); return (t.inside.length || t.hollow.length || t.holes || t.thin || t.sharp) && !f.flags.length; }).length,
        loops: d.faces.length < 160 ? mkRead(art.ops, 0.05).lines.filter(l => l.closed || l.pts.length > 2).map(l => l.pts) : null, n: d.faces.length, tones: d.tones.reduce((n, t) => n + t.count, 0), w: art.w, h: art.h, H: d.H };`);
    slow = Math.max(slow[0], Date.now() - from) === slow[0] ? slow : [Date.now() - from, name];
    if (glass.none) { none++; continue; }
    pieces += glass.n;
    near(`${name}: glass has the size asked for`, glass.W, 500, 0.5); near(`${name}: the pieces fill the panel`, glass.area, glass.whole, glass.whole * 0.004 + 0.5);
    need(`${name}: every piece has one number, one shape and one colour`, new Set(glass.nums).size === glass.n && Math.max(...glass.nums) === glass.n && glass.counts === glass.n && glass.tones === glass.n);
    need(`${name}: nothing that the check finds is left unmarked`, glass.bad === 0, glass.bad);
    if (glass.loops) {     // two pieces of glass never come closer than the space for the joint
      const boxes = glass.loops.map(l => boxOf([l])); let least = 99; glass.loops.forEach((a, i) => { for (let j = i + 1; j < glass.loops.length; j++) if (near2(boxes[i], boxes[j], 2.5)) least = Math.min(least, gap(a, glass.loops[j])); });
      if (least < 99) need(`${name}: space between the glass`, least > glass.gap - 0.03, least);
      const all = boxOf(glass.loops); need(`${name}: the pattern lies on its sheet`, all[0] >= 0 && all[1] >= 0 && all[2] <= glass.w && all[3] <= glass.h);
    }
    const laser = js(`const d = lzrMake(stgFine({ capture: makeCapture }, 1, 200, 0.02), ${B}, 200); if (d.none || d.tooMany) return { none: true }; const made = lzrLines(d, ${B}), dxf = opsToDXF(made.rec.ops, 1, made.H).text.split('\\r\\n'); return { W: d.W, loose: d.loose, parts: d.parts, piece: d.holes.map(h => h.piece), holes: d.holes.map(h => h.pts.map(p => [p[0] * d.k, p[1] * d.k])), rims: d.rims.map(r => r.map(p => [p[0] * d.k, p[1] * d.k])), long: d.long, w: made.W, only: made.rec.ops.every(o => o.t === 'stroke' || o.t === 'layer' || o.t === 'endlayer'), poly: dxf.filter(l => l === 'POLYLINE').length, closed: dxf.filter((l, i) => l === 'POLYLINE' && dxf.slice(i, i + 20).join(' ').includes(' 70 1 ')).length };`);
    if (laser.none) continue; holes += laser.holes.length;
    near(`${name}: laser size`, laser.W, 200, 0.5); need(`${name}: no loose part`, laser.loose === 0, laser.loose);
    need(`${name}: only lines to cut, all closed`, laser.only && laser.poly === laser.holes.length + laser.rims.length && laser.closed === laser.poly, `${laser.poly} ${laser.closed}`);
    if (laser.holes.length < 160) {
      const boxes = laser.holes.map(l => boxOf([l])); let least = 99; laser.holes.forEach((a, i) => { for (let j = i + 1; j < laser.holes.length; j++) if (laser.piece[i] !== laser.piece[j] && near2(boxes[i], boxes[j], 4)) least = Math.min(least, gap(a, laser.holes[j])); });
      // (two holes from one piece, parted at a narrow neck, have an extra bridge between them: that is no bar of the drawing)
      if (least < 99) need(`${name}: no bar is narrower than asked for`, least > 3.2 - 0.05, least);
      need(`${name}: every hole lies inside the outline`, laser.holes.every(h => laser.rims.some(r => wind(r, h[0][0], h[0][1]))) && (laser.holes.length === 0 || Math.min(...laser.holes.map(h => Math.min(...laser.rims.map(r => gap(h, r))))) > 8.2 - 0.06));
      near(`${name}: the length to cut`, laser.long, [...laser.holes, ...laser.rims].reduce((sum, r) => sum + r.reduce((n, p, i) => n + Math.hypot(p[0] - r[(i + 1) % r.length][0], p[1] - r[(i + 1) % r.length][1]), 0), 0), 0.5);
      need(`${name}: holes have an area`, laser.holes.every(h => Math.abs(area(h)) > 1));
    }
  }
  // the pages of the list and of the shapes hold everything, and the settings have their explanations
  run(`state.mode = 'guided'; selectPattern(27);`);
  const list = js(`const d = stgMake(makeCapture(), ${P}, 400), L = stgList(d, ${P}, ${A4}, 'x'), S = stgShapes(d, ${P}, ${A4}, 'x'), ends = pages => pages.map(p => p.rec.ops.filter(o => o.t === 'text').map(o => [o.x, o.y, o.str])); return { names: d.groups.map(g => [g.name, g.count]), list: ends(L), shapes: ends(S) };`);
  const said = list.list.flat().map(t => t[2]), drawn = list.shapes.flat().map(t => t[2]);
  need('the cutting list names every shape', list.names.every(([name, count]) => said.includes(name) && said.includes(String(count)))); need('every shape is drawn once, or named as too large', list.names.every(([name, count]) => drawn.some(t => t.startsWith(`${name} × ${count}`)) || drawn.some(t => t.includes(name) && t.includes(':'))));
  need('nothing is written outside the paper', [...list.list.flat(), ...list.shapes.flat()].every(([x, y]) => x > 5 && x < 205 && y > 5 && y < 292));
  const bad = js(`return [...LP_SETTINGS('cm', true, true), ...LP_SETTINGS('pages', true, true), ...STG_SETTINGS('in', true), ...LZR_SETTINGS('cm', true)].filter(p => !p.tip || p.tip.length > 190 || !/[.!?]$/.test(p.tip)).map(p => p.k + ' ' + (p.tip || '').length);`); need('every setting has a short explanation', !bad.length, bad.join(', '));
  // every text of the three files has its French and Spanish
  const { collect } = require('../i18n/extract.js'); for (const file of ['v11-ui-prints.js', 'v11-ui-prints-glass.js', 'v11-ui-prints-laser.js']) for (const lang of ['fr', 'es']) collect(file).forEach(({ s }) => { if (!run(`I18N.has(${JSON.stringify(s)}, '${lang}')`)) need(`${file} ${lang}: translation of "${s}"`, false); });
  // no text of ours is also the French or Spanish of another one: the language menu would turn it into that (Red is the Spanish of Lattice)
  const fs = require('fs'), path = require('path'), home = path.join(__dirname, '../../src/i18n'), spoken = new Map();
  for (const lang of ['fr', 'es']) [path.join(home, lang + '.json'), ...fs.readdirSync(path.join(home, 'parts')).filter(file => file.endsWith(`.${lang}.json`)).map(file => path.join(home, 'parts', file))].forEach(file => Object.entries(JSON.parse(fs.readFileSync(file, 'utf8'))).forEach(([key, value]) => { if (value !== key.split('|')[0] && !spoken.has(value)) spoken.set(value, key); }));
  for (const file of ['v11-ui-prints.js', 'v11-ui-prints-glass.js', 'v11-ui-prints-laser.js']) collect(file).forEach(({ s }) => { if (spoken.has(s)) need(`${file}: "${s}" is also the translation of "${spoken.get(s)}"`, false); });
  print(`prints: ${pages} pages, ${pieces} pieces of glass and ${holes} laser holes from ${todo.length} drawings measured (${none} without closed pieces); slowest glass ${slow[1]} (${slow[0]} ms)`);
};
