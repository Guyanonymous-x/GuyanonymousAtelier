// 3D print (src/js/v11-ui-print3d.js): closed bodies, their size, volume and heights, and the three files read back
const zlib = require('zlib');
module.exports = async ({ run, need, near, print }) => {
  const js = src => JSON.parse(run(`JSON.stringify((() => { ${src} })())`));
  const standard = over => `(() => { const P = {}; P3D_SETTINGS('cm', true).forEach(p => { P[p.k] = p.def; }); return Object.assign(P, ${JSON.stringify(over)}); })()`;
  const ringArea = pts => { let sum = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }); return sum / 2; };

  // every edge once each way, every triangle with an area, all corners different; also after the numbers have become float32
  const measure = (name, pts, tri) => {
    const V = pts.length / 3, small = Float32Array.from(pts, v => v / 1000), key = new Map(), id = new Int32Array(V); let twins = 0;
    for (let v = 0; v < V; v++) { const at = small[3 * v] + ' ' + small[3 * v + 1] + ' ' + small[3 * v + 2]; if (key.has(at)) twins++; else key.set(at, v); id[v] = key.get(at); }
    const edges = new Map(); let flat = 0, turned = 0, volume = 0, bad = 0;
    for (let t = 0; t < tri.length; t += 3) {
      const c = [0, 1, 2].map(j => id[tri[t + j]]), p = c.map(v => [small[3 * v], small[3 * v + 1], small[3 * v + 2]]), u = p[1].map((v, i) => v - p[0][i]), w = p[2].map((v, i) => v - p[0][i]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], level = p[0][2] === p[1][2] && p[1][2] === p[2][2];
      if (!(Math.hypot(...n) > 0)) flat++;
      if (level) { const a = tri[t] * 3, b = tri[t + 1] * 3, d = tri[t + 2] * 3, exact = (pts[b] - pts[a]) * (pts[d + 1] - pts[a + 1]) - (pts[b + 1] - pts[a + 1]) * (pts[d] - pts[a]); if (exact === 0 || exact > 0 !== n[2] > 0) turned++; }
      volume += (p[0][0] * n[0] + p[0][1] * n[1] + p[0][2] * n[2]) / 6;
      for (let j = 0; j < 3; j++) { const one = c[j] * V + c[(j + 1) % 3]; edges.set(one, (edges.get(one) || 0) + 1); }
    }
    edges.forEach((n, one) => { const a = Math.floor(one / V), b = one % V; if (n !== 1 || edges.get(b * V + a) !== 1) bad++; });
    need(`${name}: every edge belongs to two triangles, once each way`, bad === 0, `${bad} edges`);
    need(`${name}: no two corners in one place`, twins === 0, twins); need(`${name}: no triangle without an area`, flat === 0 && turned === 0, `${flat} flat, ${turned} turned over`);
    need(`${name}: the volume is positive`, volume > 0, volume);
    const end = (i, way) => { let m = -Infinity; for (let v = i; v < pts.length; v += 3) m = Math.max(m, way * pts[v]); return way * m / 1000; }, lo = [0, 1, 2].map(i => end(i, -1)), hi = [0, 1, 2].map(i => end(i, 1));
    const levels = new Set(); for (let v = 2; v < pts.length; v += 3) levels.add(pts[v] / 1000);
    return { volume, lo, hi, levels: [...levels].sort((a, b) => a - b), n: tri.length / 3, V };
  };
  const rings = d => [...d.matchAll(/M([^Z]+)Z/g)].map(one => one[1].split('L').map(p => p.split(' ').map(Number)));
  const within = (pts, x, y) => { let hit = false; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) hit = !hit; }); return hit; };
  // the area of a path with fill-rule evenodd, by how deep each of its rings lies in the others
  const evenOdd = d => { const all = rings(d); return all.reduce((sum, ring) => sum + Math.abs(ringArea(ring)) * (all.filter(other => other !== ring && within(other, (ring[0][0] + ring[1][0]) / 2, (ring[0][1] + ring[1][1]) / 2)).length % 2 ? -1 : 1), 0); };
  const crcOf = data => { let c = 0xffffffff; for (const b of data) { c ^= b; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; } return (c ^ 0xffffffff) >>> 0; };
  const readZip = (buf, check) => {
    const end = buf.length - 22, out = {}; check('end of the ZIP', buf.readUInt32LE(end) === 0x06054b50); let at = buf.readUInt32LE(end + 16); check('list of the ZIP', at + buf.readUInt32LE(end + 12) === end);
    for (let i = 0; i < buf.readUInt16LE(end + 10); i++) {
      const long = buf.readUInt16LE(at + 28), name = buf.toString('utf8', at + 46, at + 46 + long), from = buf.readUInt32LE(at + 42), how = buf.readUInt16LE(at + 10), size = buf.readUInt32LE(at + 20), start = from + 30 + buf.readUInt16LE(from + 26), raw = buf.subarray(start, start + size), data = how === 8 ? zlib.inflateRawSync(raw) : raw, sum = buf.readUInt32LE(at + 16);
      check(`${name} in the ZIP`, buf.readUInt32LE(at) === 0x02014b50 && buf.readUInt32LE(from) === 0x04034b50 && buf.toString('utf8', from + 30, from + 30 + long) === name && crcOf(data) === sum && buf.readUInt32LE(from + 14) === sum && data.length === buf.readUInt32LE(at + 24));
      out[name] = data.toString('utf8'); at += 46 + long;
    }
    return out;
  };

  /* ---------------- shapes with a known answer ---------------- */
  // a square of 94 (middle of its line) round a square of 20 and a loose line of 30: width 100, lines 2, frame 4, plate 2, lines 1.2 higher
  const square = (s, x, y) => ({ pts: [[x - s, y - s], [x + s, y - s], [x + s, y + s], [x - s, y + s]], closed: true, kind: 'line', col: '#241f1c', a: 1, w: 0.4 }), bar = (...pts) => ({ pts, closed: false, kind: 'line', col: '#241f1c', a: 1, w: 0.4 });
  const capOf = (lines, fills) => `({ lines: ${JSON.stringify(lines)}, fills: ${JSON.stringify(fills || [])}, clip: null, box: mkBox(${JSON.stringify(lines)}.map(ln => ln.pts)), ops: [], title: 'x' })`;
  const known = [square(47, 0, 0), square(10, 0, 0), bar([-15, 30], [15, 30])];
  const solve = (cap, over, width) => js(`const d = p3dMake(${cap}, ${standard(over)}, ${width}); if (d.none || d.tooMany) return { none: true }; const m = p3dSolid(d.flat, d.high, 0); return { d: { W: d.W, H: d.H, tall: d.tall, areas: d.areas, high: d.high, volume: d.volume, pieces: d.pieces, parts: d.parts, alone: d.alone, cols: d.cols, small: d.small, tones: d.tones }, m };`);
  const whole = 100 * 100, up = whole - 92 * 92 + 22 * 22 - 18 * 18 + 60 + Math.PI, base = { line: 2, rim: 4, plate: 2, rise: 1.2, least: 0 };
  for (const [kind, want] of [['lines', whole * 2 + up * 1.2], ['colours', whole * 2 + up * 1.2 + (whole - up) * 0.8]]) {
    const got = solve(capOf(known), Object.assign({ kind, fill: 0.8 }, base), 100), m = measure(`squares, ${kind}`, got.m.pts, got.m.tri);
    near(`squares, ${kind}: volume by hand`, m.volume, want, 0.3); near(`squares, ${kind}: volume as said`, got.d.volume, m.volume, 0.05);
    need(`squares, ${kind}: box`, m.lo.every(v => Math.abs(v) < 1e-9) && Math.abs(m.hi[0] - 100) < 0.002 && Math.abs(m.hi[1] - 100) < 0.002 && m.hi[2] === 3.2, m.hi.join()); need(`squares, ${kind}: two pieces`, got.d.pieces === 2 && got.d.parts === 1, got.d.pieces);
  }
  { // tiles with a frame of 4 outside the groove: the middle of the outer line is at 45, the groove runs from 44 to 46
    const got = solve(capOf([square(50, 0, 0)]), { kind: 'tiles', line: 2, rim: 4, plate: 2, rise: 1, least: 0 }, 100), m = measure('one tile', got.m.pts, got.m.tri);
    near('one tile: volume by hand', m.volume, 20000 + 88 * 88 + (whole - 92 * 92), 0.3); near('one tile: size', m.hi[0], 100, 0.002);
  }
  { // an open screen: a square with a cross in it, four holes
    const got = solve(capOf([square(50, 0, 0), bar([-50, 0], [50, 0]), bar([0, -50], [0, 50])]), { kind: 'open', line: 2, rim: 2, thick: 3, least: 0 }, 100), m = measure('screen', got.m.pts, got.m.tri);
    near('screen: volume by hand', m.volume, 3 * (whole - 4 * 47 * 47), 0.3); need('screen: four holes', got.d.pieces === 4 && m.levels.join() === '0,3', got.d.pieces);
    // a loose square inside gets bars, so that the body is one
    const tied = solve(capOf([square(50, 0, 0), square(15, 0, 0)]), { kind: 'open', line: 2, rim: 2 }, 100); measure('screen with a loose part', tied.m.pts, tied.m.tri); need('screen with a loose part: held by bars', tied.d.pieces >= 3 && tied.d.parts === 1, tied.d.pieces);
  }
  { // two pieces that touch in one point only: that corner must not become an edge of four walls
    const got = js(`const box = (x, y) => [[x, y], [x + 10, y], [x + 10, y + 10], [x, y + 10]], flat = p3dBorders([{ loops: [box(5, 5)], tone: 0 }, { loops: [box(15, 15)], tone: 0 }], [[[0, 0], [30, 0], [30, 30], [0, 30]]], 0.006); return [p3dSolid(flat, [0, 3, 2], 0), p3dSolid(flat, [0, 2, 3], 0), p3dSolid(flat, [0, 3, 0], 0)];`);
    got.forEach((m, i) => { need(`corners that touch, ${i}: closed`, !!m); if (m) near(`corners that touch, ${i}: volume`, measure(`corners that touch, ${i}`, m.pts, m.tri).volume, [900 * 3 - 200, 900 * 2 + 200, 700 * 3][i], 0.3); });
  }
  // not mirrored: a small square at the upper right of the drawing (y points down there) is at the upper right of the print, seen from above
  const mark = capOf([square(40, 0, 0), square(4, 25, -28)], [{ pts: square(4, 25, -28).pts, holes: [], col: '#241f1c', a: 1 }]);
  for (const [lie, right] of [['base', true], ['mirror', false], ['down', false]]) {
    const got = js(`const P = ${standard({ line: 1, rim: 1 })}; P.lie = '${lie}'; const d = p3dMake(${mark}, P, 81); return Object.assign(p3dBodies(d, P, false)[0].mesh, { svg: p3dSVG(d, 'x') });`), m = measure(`mark, ${lie}`, got.pts, got.tri), face = lie === 'down' ? 0 : 3200; let x = 0, y = 0, n = 0;
    for (let v = 0; v < got.pts.length; v += 3) if (got.pts[v + 2] === face && got.pts[v] > 5000 && got.pts[v] < 76000 && got.pts[v + 1] > 5000 && got.pts[v + 1] < 77000) { x += got.pts[v] / 1000; y += got.pts[v + 1] / 1000; n++; }
    near(`mark, ${lie}: across`, x / n, right ? 65.5 : 15.5, 0.2); near(`mark, ${lie}: up`, y / n, 68.5, 0.2); near(`mark, ${lie}: height`, m.hi[2], 3.2, 1e-9);
    need(`mark, ${lie}: the SVG lies as the drawing`, rings(got.svg.split('id="lines"')[1]).some(ring => ring.every(p => p[0] > 60 && p[0] < 71 && p[1] > 7 && p[1] < 18)));
  }

  /* ---------------- drawings ---------------- */
  const gen = id => `state.mode = 'generators'; state.generators.activeId = '${id}';`, plate = i => `state.mode = 'guided'; selectPattern(${i});`;
  const list = [['plate 27', plate(27)], ['plate 0', plate(0)], ['plate 57', plate(57)], ...['wallpaper', 'labyrinth-designer', 'spirals', 'celtic-knots', 'knot-shapes', 'zellij', 'mazes', 'square-kufic', 'flower-builder', 'escher', 'rosette', 'kolam', 'hankin', 'lsystems'].map(id => [id, gen(id)]), ['lissajous', `state.mode = 'lissajous';`]];
  let slow = [0, ''], bodies = 0, triangles = 0, no = 0;
  for (const [id, set] of list) for (const [kind, over, width] of [['lines', { hole: 4 }, 100], ['tiles', { hole: 5, rim: 2 }, 80], ['colours', { fill: 0.6, round: 0.5, edge: 'rect', room: 4 }, 120], ['open', {}, 90]]) {
    run(set); const from = Date.now(), name = `${id}, ${kind}`, P = standard(Object.assign({ kind }, over));
    const got = js(`const P = ${P}, d = p3dMake(stgFine({ capture: makeCapture }, 1, ${width}, 0.02), P, ${width}); if (d.none || d.tooMany) return { none: true }; globalThis._d = d; const m = p3dSolid(d.flat, d.high, 0); return { m, W: d.W, H: d.H, high: d.high, areas: d.areas, volume: d.volume, pieces: d.pieces, parts: d.parts, cols: d.cols, loops: d.flat.loops.map(lp => [lp.a, lp.b, lp.ids.map(v => [d.flat.X[v] / 1000, d.flat.Y[v] / 1000])]) };`);
    const ms = Date.now() - from; if (ms > slow[0]) slow = [ms, name];
    if (got.none) { no++; need(`${name}: a body`, kind === 'open', 'none'); continue; }
    need(`${name}: a closed body`, !!got.m); if (!got.m) continue;
    const m = measure(name, got.m.pts, got.m.tri); bodies++; triangles += m.n;
    near(`${name}: width`, m.hi[0], width, 0.03); near(`${name}: depth as said`, m.hi[1], got.H, 1e-4); need(`${name}: stands on 0`, m.lo.every(v => Math.abs(v) < 1e-9), m.lo.join());
    const want = [...new Set([0, ...got.high.filter((_, c) => got.areas[c] > 0)].map(v => Math.round(v * 1000) / 1000))].sort((a, b) => a - b); need(`${name}: heights`, m.levels.join() === want.join(), `${m.levels} for ${want}`);
    const areas = got.high.map(() => 0); got.loops.forEach(([a, b, pts]) => { const area = ringArea(pts); areas[a] += area; areas[b] -= area; }); const sum = areas.reduce((all, area, c) => all + (c ? area * got.high[c] : 0), 0), used = got.cols.filter((_, c) => c > 1 && got.areas[c] > 0);
    near(`${name}: volume = areas times heights`, m.volume, sum, sum * 2e-5 + 0.01); near(`${name}: volume as said`, got.volume, sum, 1e-3); need(`${name}: every area is positive`, areas.every((v, c) => !c || v >= -1e-6), areas.join()); need(`${name}: one print`, got.parts === 1, got.parts);

    /* the files */
    if (kind === 'lines' || kind === 'tiles') {
      const stl = run(`p3dSTL(p3dBodies(_d, ${P}, false)[0].mesh)`), view = new DataView(stl.buffer), count = view.getUint32(80, true); let off = 0;
      need(`${name}: length of the STL`, stl.length === 84 + 50 * count && count === m.n, `${stl.length} for ${count}`); need(`${name}: heading of the STL`, !Buffer.from(stl.slice(0, 80)).toString('latin1').toLowerCase().startsWith('solid'));
      for (let t = 0; t < count; t++) { const v = Array.from({ length: 12 }, (_, i) => view.getFloat32(84 + 50 * t + 4 * i, true)), u = [v[6] - v[3], v[7] - v[4], v[8] - v[5]], w = [v[9] - v[3], v[10] - v[4], v[11] - v[5]], c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (Math.abs(Math.hypot(v[0], v[1], v[2]) - 1) > 1e-5 || (c[0] * v[0] + c[1] * v[1] + c[2] * v[2]) / Math.hypot(...c) < 0.95) off++; }
      need(`${name}: directions in the STL`, off === 0, off);
    }
    if (kind === 'colours' || id === 'plate 27') {
      const bytes = Buffer.from(await run(`p3d3MF(p3dBodies(_d, ${P}, true), 'A & <b>')`)), files = readZip(bytes, (what, ok) => need(`${name}: ${what}`, ok)), xml = files['3D/3dmodel.model'];
      need(`${name}: files in the 3MF`, Object.keys(files).join() === '[Content_Types].xml,_rels/.rels,3D/3dmodel.model' + (kind === 'colours' ? ',Metadata/model_settings.config' : ''), Object.keys(files).join());
      need(`${name}: unit and title`, /<model unit="millimeter"/.test(xml) && xml.includes('<metadata name="Title">A &amp; &lt;b&gt;</metadata>') && (xml.match(/<metadata/g) || []).length === 2);
      const parts = [...xml.matchAll(/<object id="(\d+)" type="model" name="([^"]*)" pid="1" pindex="(\d+)">([\s\S]*?)<\/object>/g)], cols = [...xml.matchAll(/displaycolor="(#[0-9A-F]{6})"/g)].map(one => one[1]);
      need(`${name}: a part for each colour`, parts.length === cols.length && parts.every((one, i) => +one[3] === i) && (kind === 'colours' ? parts.length === 1 + used.length && cols.slice(1).join() === used.join().toUpperCase() : parts.length === 1), `${parts.length} parts, ${cols.length} colours, ${used.length} used`);
      const links = [...xml.matchAll(/<component objectid="(\d+)"/g)].map(one => one[1]), item = /<item objectid="(\d+)"/.exec(xml)[1]; need(`${name}: all parts are one object`, parts.length === 1 ? item === parts[0][1] : links.join() === parts.map(one => one[1]).join() && xml.includes(`<object id="${item}" type="model" name="A &amp; &lt;b&gt;">\n<components>`));
      // every part has a filament of its own, under the same number and name as in the model
      if (kind === 'colours') {
        const conf = files['Metadata/model_settings.config'], given = [...conf.matchAll(/<part id="(\d+)" subtype="normal_part">\s*<metadata key="name" value="([^"]*)"\/>\s*<metadata key="extruder" value="(\d+)"\/>/g)];
        need(`${name}: a filament for each part`, given.length === parts.length && given.every((one, i) => one[1] === parts[i][1] && one[2] === parts[i][2] && +one[3] === i + 1) && conf.includes(`<object id="${item}">`) && files['[Content_Types].xml'].includes('Extension="config"'), conf.slice(0, 400));
      }
      let total = 0; parts.forEach((one, i) => {
        const pts = [...one[4].matchAll(/<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"/g)].flatMap(v => [v[1], v[2], v[3]].map(s => Math.round(Number(s) * 1000))), tri = [...one[4].matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"/g)].flatMap(v => [+v[1], +v[2], +v[3]]);
        const part = measure(`${name}, part ${i + 1} of the 3MF`, pts, tri); total += part.volume; if (kind === 'colours' && i) near(`${name}, part ${i + 1}: lies on the plate`, part.lo[2], 2, 1e-9);
      });
      near(`${name}: the parts together are the body`, total, m.volume, m.volume * 3e-5 + 0.02);
    }
    if (kind !== 'tiles' || id === 'rosette') {
      const svg = run(`p3dSVG(_d, 'A & <b>')`), size = /width="([\d.]+)mm" height="([\d.]+)mm" viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg); need(`${name}: size of the SVG`, !!size && size[1] === size[3] && size[2] === size[4] && Math.abs(size[1] - width) < 0.03 && Math.abs(size[2] - got.H) < 2e-3);
      const groups = [...svg.matchAll(/<g id="([\w-]+)"[^>]*data-from-mm="([\d.]+)" data-to-mm="([\d.]+)">([\s\S]*?)<\/g>/g)], ids = groups.map(one => one[1]); let vol = 0, shut = true;
      groups.forEach(one => [...one[4].matchAll(/ d="([^"]+)"/g)].forEach(way => { if (!/^(M[\d. L]+Z)+$/.test(way[1])) shut = false; vol += evenOdd(way[1]) * (one[3] - one[2]); }));
      need(`${name}: closed paths`, shut); need(`${name}: groups of the SVG`, new Set(ids).size === ids.length && ids[0] === (kind === 'open' ? 'bars' : 'plate') && (kind !== 'lines' || ids.join() === 'plate,lines') && (kind !== 'colours' || ids.length === 2 + used.length), ids.join());
      near(`${name}: the shapes of the SVG times their heights`, vol, sum, sum * 1e-4 + 0.05);
    }
  }

  /* ---------------- settings, words, limits ---------------- */
  run(gen('planet-dance')); need('too many lines are refused', js(`const from = Date.now(), d = p3dMake(makeCapture(), ${standard({})}, 100); return !!d.tooMany && Date.now() - from < 6000;`));
  run(plate(27)); need('the preview is drawn from every side', js(`const d = p3dMake(makeCapture(), ${standard({ kind: 'colours' })}, 100); return [[0, 90], [-20, 44], [170, 12]].every(([turn, lift]) => { const seen = p3dView(d, turn, lift, false); seen.paint(document.createElement('canvas').getContext('2d'), 3); return seen.w > 99 && seen.h > 3; });`));
  { const got = js(`return { unit: lpUnit('never-opened', 'mm'), other: lpUnit('never-opened'), keys: P3D_SETTINGS('mm', false).filter(one => ['unit', 'wmm', 'wcm', 'win'].includes(one.k)).map(one => [one.k, one.def, (one.opts || []).map(o => o[0]).join()]), wide: [lpWidth({ unit: 'mm', wmm: 85 }), lpWidth({ unit: 'cm', wcm: 8.5 }), lpWidth({ unit: 'in', win: 4 })], words: lpSizeWords(85, 40.26, 'mm') }`);
    need('mm is there and comes first', got.unit === 'mm' && got.other !== 'mm' && JSON.stringify(got.keys) === '[["unit","mm","mm,cm,in"],["wmm",100,""]]', JSON.stringify(got.keys)); need('widths in mm', got.wide[0] === 85 && got.wide[1] === 85 && Math.abs(got.wide[2] - 101.6) < 1e-9); need('size in mm', /^85 × 40[.,]3 mm$/.test(got.words), got.words); }
  const warned = (over, width) => js(`const P = ${standard(over)}; P.unit = 'cm'; return p3dWords(p3dMake(makeCapture(), P, ${width || 100}), P).filter(one => one.kind === 'warn').map(one => one.text);`);
  need('nothing to warn about at the standard settings', warned({}).length === 0, warned({}).join()); need('thin lines are named', warned({ line: 0.5 }).some(s => s.includes('0.8 mm'))); need('a large print is named', warned({}, 300).some(s => s.includes('220'))); need('a thin plate is named', warned({ plate: 0.6 }).some(s => s.includes('1 mm')));
  const poor = js(`return [...P3D_SETTINGS('cm', true), ...P3D_SETTINGS('in', true)].filter(p => !p.tip || p.tip.length > 190 || !/[.!?]$/.test(p.tip)).map(p => p.k);`); need('every setting has a short explanation', !poor.length, poor.join());
  // every text has its French and Spanish, and none is also the translation of another text
  const { collect } = require('../i18n/extract.js'), fs = require('fs'), path = require('path'), home = path.join(__dirname, '../../src/i18n'), mine = collect('v11-ui-print3d.js').map(one => one.s).filter(s => s !== "Guy's Atelier"), spoken = new Map();
  for (const lang of ['fr', 'es']) {
    mine.forEach(s => need(`${lang}: translation of "${s}"`, run(`I18N.has(${JSON.stringify(s)}, '${lang}')`)));
    [path.join(home, lang + '.json'), ...fs.readdirSync(path.join(home, 'parts')).filter(file => file.endsWith(`.${lang}.json`)).map(file => path.join(home, 'parts', file))].forEach(file => Object.entries(JSON.parse(fs.readFileSync(file, 'utf8'))).forEach(([key, value]) => { if (value !== key.split('|')[0] && !spoken.has(value)) spoken.set(value, key); }));
  }
  mine.forEach(s => need(`"${s}" is no translation of another text`, !spoken.has(s), spoken.get(s)));
  print(`print3d: ${bodies} bodies with ${triangles} triangles from ${list.length} drawings (${no} without a body); slowest ${slow[1]} (${slow[0]} ms)`);
};
