// Muqarnas Planner, Dome Patterns & Sections and the tab Fold it (src/js/v11-gen-vault.js, v11-gen-vaultdome.js, v11-ui-vault.js)
module.exports = ({ run, need, near, fail, print }) => {
  const std = id => run(`ctlDefaults(GX['${id}'].params)`);
  const J = JSON.stringify;

  /* ---------------- muqarnas: the model is correct ---------------- */
  run(`globalThis.__vault = P => {
    const M = VLT.model(P), out = { tiles: M.tiles.length, groups: M.groups.length, count: M.count, cells: 0, bad: [], missed: 0, tabs: 0 }, near = (a, b) => VLT.dist(a, b) < 1e-6 * M.side, say = (what, why) => { if (out.bad.length < 6) out.bad.push(what + ': ' + why); };
    const area = pts => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0) / 2), key = p => p.map(v => Math.round(v * 1000)).join();
    // 1. every plan edge has the length of the side (a half has its own cut), and every edge in the plan belongs to one or two pieces
    M.tiles.forEach(t => { if (t.kind === 'C') out.cells++; t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length]; if (!(t.half && i === 2) && Math.abs(VLT.dist(p, q) - M.side) > 1e-6 * M.side) say('side', VLT.dist(p, q)); }); });
    for (const list of M.edges.values()) if (list.length > 2) say('edge', list.length + ' pieces on one edge');
    // 2. no overlap: the tiles fill the outline exactly
    const single = []; M.tiles.forEach(t => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length]; if (M.edges.get(VLTkey(p, q)).length === 1) single.push([p, q, t]); }));
    const mid = p => { const c = VLT.cen(p); return c; }; let outline = 0; single.forEach(([p, q, t]) => { const c = mid(t.pts), v = (q[0] - p[0]) * (c[1] - p[1]) - (q[1] - p[1]) * (c[0] - p[0]); outline += (v > 0 ? 1 : -1) * (p[0] * q[1] - p[1] * q[0]) / 2; });
    const sum = M.tiles.reduce((s, t) => s + area(t.pts), 0); if (Math.abs(sum - Math.abs(outline)) > 1e-6 * sum) say('area', sum + ' against ' + outline);
    // 3. pieces that share an edge in the plan have that edge in space at the same place and height
    const faces = M.tiles.map(t => VLT.facesOf(t, M.prof)), sides = f => f.pts.map((p, i) => [p, f.pts[(i + 1) % f.pts.length]]);
    const onEdge = (i, e) => { const t = M.tiles[i], a = t.pts[e], b = t.pts[(e + 1) % t.pts.length], l = VLT.dist(a, b); const far = p => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / l; return faces[i].flatMap(sides).filter(([p, q]) => far(p) < 1e-6 && far(q) < 1e-6 && !near([p[0], p[1]], [q[0], q[1]])).map(([p, q]) => [key(p), key(q)].sort().join(';')); };
    let met = 0;
    for (const list of M.edges.values()) if (list.length === 2) {
      const [one, two] = list, a = M.tiles[one.i], b = M.tiles[two.i], A = new Set(onEdge(one.i, one.e)), B = new Set(onEdge(two.i, two.e)), level = a.kind === 'C' && (one.e === 1 || one.e === 2) && !(a.half && one.e === 2);
      const rise = t => t.kind === 'C' ? [0, 3] : [0, 3], isRise = (t, e) => e === 0 || e === 3;
      if (isRise(a, one.e) !== isRise(b, two.e)) { say('meet', 'a rising edge beside a level one'); continue; }
      const same = [...A].filter(k => B.has(k)), want = isRise(a, one.e) ? M.prof.filter((p, i) => i && p[0] !== M.prof[i - 1][0]).length : 1;
      if (same.length < want) say('meet', 'edges of ' + a.kind + a.tier + ' and ' + b.kind + b.tier + ' differ, ' + same.length + ' of ' + want); else met++;
    }
    out.met = met;
    // 4. every net folds without stretching: all distances in a face are those in space, faces that hang together share their fold
    const flatSame = (p, q) => VLT.dist(p, q) < 1e-6;
    M.groups.forEach(g => {
      const solid = VLT.facesOf(g.first, M.prof), net = g.net; if (solid.length !== net.faces.length) { say('net', 'faces ' + solid.length + ' and ' + net.faces.length); return; }
      // the net begins its walls at the roof corner; both lists run round a face from the same point
      solid.forEach((f, n) => { const flat = net.faces[n], pts = f.pts; if (pts.length !== flat.length) { say('net', 'corners ' + pts.length + ' and ' + flat.length); return; } for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.abs(VLT.dist(pts[i], pts[j]) - VLT.dist(flat[i], flat[j])) > 1e-6 * M.side) { say('net', g.kind + g.deg + (g.half ? ' half' : '') + ' face ' + n + ' corner ' + i + '-' + j + ' is ' + VLT.dist(flat[i], flat[j]) + ', in space ' + VLT.dist(pts[i], pts[j])); return; } });
      out.missed += net.missed.length; out.tabs += net.tabs.length;
      const loops = VLT.joinUp(net.cuts); if (loops.length !== 1 || !loops[0].shut) say('net', 'its outline is ' + loops.length + ' lines, closed ' + (loops[0] || {}).shut);
      net.faces.flatMap(f => VLT.fans(f)).forEach((a, i, all) => all.slice(i + 1).forEach(b => { if (!VLT.apart(a, b, 1e-6)) say('net', 'two parts of ' + g.kind + g.deg + ' lie over each other'); }));
      net.folds.filter(f => !f[3]).forEach(f => { const n = net.faces.filter(p => p.some((q, i) => { const r = p[(i + 1) % p.length]; return (flatSame(q, f[0]) && flatSame(r, f[1])) || (flatSame(q, f[1]) && flatSame(r, f[0])); })).length; if (n !== 2) say('net', 'a fold with ' + n + ' faces'); });
    });
    if (M.groups.reduce((s, g) => s + g.count, 0) !== M.tiles.length) say('count', 'the groups do not add up');
    out.top = M.top; out.high = M.high; return out;
  }; globalThis.VLTkey = (p, q) => { const k = v => Math.round(v[0] * 1e4) + ',' + Math.round(v[1] * 1e4), a = k(p), b = k(q); return a < b ? a + ';' + b : b + ';' + a; };`);
  const base = std('muqarnas'); let vaults = 0, met = 0, missed = 0, tabs = 0;
  const vault = (what, set) => { let got; try { got = run(`__vault(${J(Object.assign({}, base, set))})`); } catch (e) { fail(what, e.message); return null; } vaults++; met += got.met; missed += got.missed; tabs += got.tabs; need(`muqarnas ${what}`, !got.bad.length, got.bad.join(' | ')); return got; };
  for (const plan of run('Object.keys(VLT.PLANS)')) for (const part of ['whole', 'half', 'quarter']) { const got = vault(`${plan}, ${part}`, { plan, part, tiers: 6 }); if (got) need(`${plan}, ${part}: pieces`, got.tiles > 5 && got.cells > 0, J(got)); }
  for (const system of ['4', '5', '6']) for (let number = 1; number <= 25; number++) vault(`system ${system}, plan ${number}`, { plan: 'number', system, number, tiers: 5, part: ['whole', 'half', 'quarter'][number % 3] });
  for (const set of [{ bends: 1, up: 0 }, { bends: 1, up: 70 }, { bends: 6, up: 0 }, { bends: 6, up: 70 }, { high: 30 }, { high: 250, grow: 40 }, { h1: 80, h3: 200, open: 1 }, { open: 3 }, { tab: 20, side: 10 }, { base: false }]) for (const plan of ['star', 'twelve', 'ten']) for (const part of ['whole', 'half']) vault(`${plan} ${part} ${J(set)}`, Object.assign({ plan, part }, set));
  need('muqarnas: almost every edge that is glued has a tab', missed <= tabs * 0.02, `${missed} without one, ${tabs} with`);
  const heights = run(`VLT.model(${J(Object.assign({}, base, { h1: 80, h3: 200, high: 100, side: 50 }))}).high`); need('a chosen height for each tier', J(heights) === '[40,50,100,50]', J(heights));
  const full = run(`VLT.model(${J(base)}).tiles.length`), halfN = run(`(() => { const M = VLT.model(${J(Object.assign({}, base, { part: 'half' }))}); return M.tiles.reduce((s, t) => s + (t.half ? 1 : 2), 0); })()`); need('two halves make the whole', full === halfN, `${full} and ${halfN}`);
  const turns = run(`(() => { const M = VLT.model(${J(base)}), key = p => Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100), set = new Set(M.tiles.map(t => t.kind + key(VLT.cen(t.pts)))); return M.tiles.every(t => { const c = VLT.cen(t.pts), a = Math.PI / 4; return set.has(t.kind + key([c[0] * Math.cos(a) - c[1] * Math.sin(a), c[0] * Math.sin(a) + c[1] * Math.cos(a)])) || [-1, 1].some(x => [-1, 1].some(y => { const q = [c[0] * Math.cos(a) - c[1] * Math.sin(a), c[0] * Math.sin(a) + c[1] * Math.cos(a)]; return set.has(t.kind + (Math.round(q[0] * 100) + x) + ',' + (Math.round(q[1] * 100) + y)) || set.has(t.kind + (Math.round(q[0] * 100) + x) + ',' + Math.round(q[1] * 100)) || set.has(t.kind + Math.round(q[0] * 100) + ',' + (Math.round(q[1] * 100) + y)); })); }); })()`); need('the plan is the same after an eighth of a turn', turns);

  /* ---------------- hidden parts: compared with a slow and simple check ---------------- */
  for (const [yaw, tilt, set] of [[20, -52, {}], [73, 35, {}], [0, 0, { part: 'half' }], [-140, -20, { plan: 'ten', bends: 1 }], [45, 90, {}], [10, -90, {}]]) {
    const got = run(`(() => { const M = VLT.model(${J(Object.assign({}, base, { tiers: 3 }, set))}), V = VLT.view3(M, ${yaw}, ${tilt}), eps = 0.02 * M.side; let wrong = 0, n = 0, order = 0;
      const over = (p, t, slack) => { const [a, b, c] = t, d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(d) < 1e-6) return -Infinity; const u = ((p[0] - a[0]) * (c[1] - a[1]) - (p[1] - a[1]) * (c[0] - a[0])) / d, v = ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / d; return u < slack || v < slack || u + v > 1 - slack ? -Infinity : a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]) - p[2]; };
      V.lines.forEach((l, i) => { if (i % 3) return; const p = VLT.lerp(l.pts[0], l.pts[1], 0.5); n++; if (V.tris.some(t => over(p, t, 0.02) > eps)) wrong++; });
      // the painted order: over any point the face painted last is the nearest one
      const fans = V.faces.map(f => VLT.fans(f.pts)); V.faces.forEach((f, i) => { if (i % 5) return; const c = VLT.cen(fans[i][0]), hits = fans.map((list, j) => ({ j, z: Math.max(...list.map(t => over(c, t, 0.02))) })).filter(h => h.z > -Infinity); if (!hits.length) return; const last = hits[hits.length - 1], best = Math.max(...hits.map(h => h.z)); if (best - last.z > eps) order++; });
      return { wrong, n, order, whole: V.whole }; })()`);
    need(`hidden lines, turn ${yaw}, tilt ${tilt}`, got.n > 20 && !got.wrong && !got.order && got.whole, J(got));
  }

  /* ---------------- domes ---------------- */
  const dome = std('vault-dome'); let domes = 0;
  const D = (set, code) => run(`(() => { const P = ${J(Object.assign({}, dome, set))}; ${code} })()`);
  for (const shape of ['ball', 'pointed', 'onion', 'shallow']) for (const n of [6, 12, 24]) {
    domes++;
    const E = D({ shape, n }, `return Object.assign(VLTDOME.error(P), { L: VLTDOME.profile(P).L });`);
    // exact with flat sides: the edge of the section is as long as the corner of a dome with n flat sides, in every part
    const worst = D({ shape, n, fit: 'flat' }, `const g = VLTDOME.gore(P), pro = g.pro, t = Math.tan(Math.PI / P.n), N = g.right.length - 1; let worst = 0; for (let i = 0; i < N; i++) { const a = pro.at(pro.L * i / N), b = pro.at(pro.L * (i + 1) / N), flat = VLT.dist(g.right[i], g.right[i + 1]), solid = VLT.dist([a.r * g.a, a.r * t * g.a, a.z * g.a], [b.r * g.a, b.r * t * g.a, b.z * g.a]); worst = Math.max(worst, Math.abs(flat - solid)); } return worst;`);
    near(`${shape}, ${n} sections: the sides meet`, worst, 0, 0.02);
    need(`${shape}, ${n}: size`, E.mid > 100 && E.more > 0 && E.high > 20, J(E));
    // true width round the dome
    near(`${shape}, ${n}: the sections go once round`, D({ shape, n, fit: 'round' }, `const g = VLTDOME.gore(P); return g.right[0][0] * 2 * P.n;`), Math.PI * 200, 0.01);
  }
  near('half ball: the length of the curve', D({ shape: 'ball' }, 'return VLTDOME.error(P).mid;'), Math.PI * 50, 0.01);
  near('half ball: the height', D({ shape: 'ball' }, 'return VLTDOME.error(P).high;'), 100, 1e-6);
  near('half ball: rows shrink as they should', D({ shape: 'ball' }, `const pro = VLTDOME.profile(P); return pro.vOfS(pro.L / 2);`), Math.log(Math.tan(Math.PI * 3 / 8)), 1e-4);
  const few = D({ n: 6, fit: 'round', shape: 'ball' }, 'return VLTDOME.error(P).part;'), more = D({ n: 24, fit: 'round', shape: 'ball' }, 'return VLTDOME.error(P).part;'); need('more sections, less error', more < few / 10, `${few} and ${more}`);
  const seams = [], plateCount = run(`GX['vault-dome'].params.find(p => p.k === 'plate').opts.length`); need('plates to lay on a dome', plateCount >= 10, `only ${plateCount}`);
  for (const pat of ['star', 'rose', 'hex', 'net', 'scales', 'plate']) for (const k of [1, 2]) for (const extra of [true, false]) {
    const plates = pat === 'plate' ? run(`GX['vault-dome'].params.find(p => p.k === 'plate').opts.map(o => o[0])`) : [''];
    for (const plate of extra || pat !== 'plate' ? plates : []) {
      domes++;
      const got = D({ pat, k, extra, plate: plate || dome.plate, n: 12 }, `
        const Z = VLTDOME.lay(P, 0, P.k, true), out = { polys: Z.polys.length, lines: Z.lines.length, rows: Z.rows }, left = new Map(), right = new Map(), key = s => Math.round(s * 1e4), add = (m, k) => m.set(k, (m.get(k) || 0) + 1);
        Z.lines.forEach(l => [l[0], l[l.length - 1]].forEach(p => { if (Math.abs(p[0]) < 1e-6) add(left, key(p[1])); if (Math.abs(p[0] - P.k) < 1e-6) add(right, key(p[1])); }));
        // (two lines that end in one point on the seam are a corner that stands on it: nothing has to run on there)
        const has = (set, v) => set.has(v) || set.has(v - 1) || set.has(v + 1), lone = (one, two) => [...one].filter(([v, n]) => n === 1 && !has(two, v)).length; out.seam = lone(left, right) + lone(right, left); out.ends = left.size;
        // a repeat is filled completely, once: the shapes that are not laid on top have the area of the cell
        const cell = Z.cell, area = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0) / 2; out.area = cell.polys.filter(p => !p.top).reduce((s, p) => s + Math.abs(area(p.pts)), 0) / cell.tall;
        out.inside = Z.polys.every(p => p.pts.every(q => q[0] > -1e-6 && q[0] < P.k + 1e-6 && q[1] > -1e-6 && q[1] < Z.pro.L + 1e-6)); return out;`);
      if (got.seam) seams.push(`${pat} ${plate} k${k}: ${got.seam}`);
      near(`${pat} ${plate} (${k}): the shapes fill the repeat once`, got.area, 1, 2e-3);
      need(`${pat} ${plate} (${k}): inside its section`, got.inside && got.polys > 4 && got.lines > 4, J(got));
    }
  }
  need('the lines run on across every seam', !seams.length, seams.join(' | '));
  // the outline of a section closes and its tabs keep outside it
  need('a section with tabs is one closed shape', D({ base: true, shape: 'onion' }, `const g = VLTDOME.gore(P); return g.tabs.length > 5 && g.round.length > 50 && g.tabs.every(t => t.base || t.pts.slice(1, 3).every(p => { const r = g.right.reduce((m, q) => (Math.abs(q[1] - p[1]) < Math.abs(m[1] - p[1]) ? q : m)); return p[0] > r[0] - 0.5; }));`));

  /* ---------------- the tab: every piece once, nothing outside the page, true size ---------------- */
  run(`globalThis.__fold = (id, P, V, paper) => { const items = vuItems(id, P, V), pages = vuPages(items, paper, V), W = paper.w - 2 * V.margin, H = paper.h - 2 * V.margin - VU_FOOT, out = { pages: pages.length, bad: [] }, count = new Map(), k = 3;
    pages.forEach((p, n) => { p.items.forEach((o, i) => { count.set(o.it, (count.get(o.it) || 0) + 1 / (o.parts || 1)); const w = o.win ? o.win.w : o.w, h = o.win ? o.win.h : o.h; if (o.x < -1e-6 || o.y < -1e-6 || o.x + w > W + 1e-6 || o.y + h + VU_CAP > H + 1e-6) out.bad.push('page ' + n + ' too full'); p.items.slice(i + 1).forEach(q => { if (o.x < q.x + q.w - 1e-6 && q.x < o.x + o.w - 1e-6 && o.y < q.y + q.h - 1e-6 && q.y < o.y + o.h - 1e-6) out.bad.push('page ' + n + ': two pieces overlap'); }); });
      if (n < 6) { const rec = new VectorRecorder(); vuPaint(rec, k, p, n + 1, pages.length, paper, V, 'Test'); if (rec.stack.length || !rec.ops.length) out.bad.push('page ' + n + ' not drawn'); let clip = false; const was = []; rec.ops.forEach(op => { if (op.t === 'save') was.push(clip); if (op.t === 'clip') clip = true; if (op.t === 'restore') clip = was.pop(); if (op.d && !clip) op.d.forEach(o => { for (let i = 1; i < o.length; i += 2) if (!(o[i] > -0.01 && o[i] < paper.w * k + 0.01 && o[i + 1] > -0.01 && o[i + 1] < paper.h * k + 0.01)) out.bad.push('page ' + n + ' outside the paper'); }); }); } });
    items.forEach(it => { const want = V.what === 'all' && !it.once ? it.copies : 1, got = count.get(it) || 0; if (Math.abs(want - got) > 1e-6) out.bad.push(it.short + ': ' + got + ' for ' + want); }); out.bad = out.bad.slice(0, 5);
    const joined = pages.filter(p => p.items[0].win); joined.forEach(p => { const o = p.items[0]; if (o.col === o.cols - 1 && Math.abs(o.win.x + o.win.w - o.w) > 1e-6) out.bad.push('the last column stops too early'); if (o.row === o.rows - 1 && Math.abs(o.win.y + o.win.h - o.h) > 1e-6) out.bad.push('the last row stops too early'); }); out.joined = joined.length; return out; };`);
  const V = { what: 'all', colour: true, plan: true, margin: 8, lap: 10 };
  for (const [id, set, v, paper] of [['muqarnas', {}, {}, 'a4'], ['muqarnas', { side: 150, part: 'quarter' }, { what: 'one' }, 'letter'], ['muqarnas', { side: 12, tiers: 6 }, {}, 'a4'], ['vault-dome', {}, {}, 'a4'], ['vault-dome', { dia: 2000 }, { what: 'one' }, 'letter'], ['vault-dome', { dia: 600, shape: 'onion', base: true }, {}, 'a4']]) {
    const got = run(`__fold('${id}', ${J(Object.assign({}, id === 'muqarnas' ? base : dome, set))}, ${J(Object.assign({}, V, v))}, PAPERS['${paper}'])`);
    need(`Fold it: ${id} ${J(set)} on ${paper}`, !got.bad.length && got.pages > 0, got.bad.join(' | ')); if (set.dia > 500) need('a large section is spread over pages', got.joined > 1, J(got));
  }

  /* ---------------- links, colours, every text in both languages ---------------- */
  for (const [id, set] of [['muqarnas', { plan: 'number', number: 41, yaw: -33, mark: 3 }], ['vault-dome', { shape: 'onion', n: 18, pat: 'rose', tilt: 41 }]]) {
    const back = run(`(() => { state.mode = 'generators'; state.generators.activeId = '${id}'; Object.assign(state.generators.ext['${id}'], ${J(set)}); const link = '#a=' + shareLink().split('#a=')[1]; state.generators.ext['${id}'] = ctlDefaults(GX['${id}'].params); openLinkSettings(link); const P = gxParams('${id}'); state.generators.ext['${id}'] = ctlDefaults(GX['${id}'].params); state.mode = 'guided'; return P; })()`);
    need(`${id}: a link brings everything back`, Object.keys(set).every(k => back[k] === set[k]), J(back));
  }
  const { collect } = require('../i18n/extract.js'), fs = require('fs'), path = require('path');
  for (const lang of ['fr', 'es']) {
    const missing = ['v11-gen-vault.js', 'v11-gen-vaultdome.js', 'v11-ui-vault.js'].flatMap(f => collect(f)).map(x => x.s).filter(s => run(`I18N.table('${lang}')[${J(s)}] == null`));
    need(`${lang}: every text has a translation`, !missing.length, `${missing.length} missing: ${missing.slice(0, 6).map(s => J(s.slice(0, 60))).join(', ')}`);
    const file = path.join(__dirname, '..', '..', 'src', 'i18n', 'parts', `v11-vault.${lang}.json`), table = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    const odd = Object.keys(table).filter(s => (s.match(/\{\d\}/g) || []).sort().join() !== (String(table[s]).match(/\{\d\}/g) || []).sort().join()); need(`${lang}: the same places to fill in`, !odd.length, odd.slice(0, 3).join(' | '));
  }
  print(`vault: ${vaults} vaults with ${met} shared edges checked in space, ${tabs} tabs (${missed} left out for want of room), ${domes} domes, ${plateCount} plates to lay on them`);
};
