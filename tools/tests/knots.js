// Celtic Knot Designer (src/js/v11-gen-knots-*.js, src/js/v11-ui-knots.js).
// knots-ref.json holds what Guy's own app Celtic Knots gives, written by a small program made from its C# files: ready patterns at several sizes,
// weaves, symmetry, other sizes, 240 changes with every tool, and SVG files. "text" is the text that the app puts in its SVG files.
const fs = require('fs'), path = require('path');
module.exports = ({ run, need, near, print }) => {
  const names = ['Pattern', 'Figure', 'Courses', 'Trace', 'Settle', 'Paint', 'Write', 'Read', 'Weave', 'Match', 'Resized', 'Cut', 'Lay', 'Spin', 'TurnEnd', 'Lengthen', 'Swap', 'CrossingAt', 'Lift', 'Reset', 'Remove', 'MendAll', 'Steps', 'Count', 'Extent', 'Way', 'Path', 'Chance', 'Images', 'Places', 'At', 'Woven', 'Fits', 'Other', 'Head', 'Base', 'Pack', 'Unpack', 'Make', 'Strands', 'View', 'Ends', 'Far', 'Has', 'Open'];
  // The page runs inside a sandbox here, where every name of the page is looked up about 20 times slower than in a browser. So the long comparisons
  // use the same two source files outside it, and the page itself is checked with some of them (at the end).
  const from = file => fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'js', file), 'utf8'), give = `({ ${names.map(name => `${name}: ckd${name}`).join(', ')}, Copy: ckdCopy, patterns: CKD_PATTERNS, params: CKD_PARAMS })`;
  const [gR, gS, gB, gT, gD, gP, makeRng, PALETTES] = run('[gR, gS, gB, gT, gD, gP, makeRng, PALETTES]'), state = { illumination: 'none', baseRadiusMM: 45 };
  const ckd = new Function('gR', 'gS', 'gB', 'gT', 'gD', 'gP', 'makeRng', 'PALETTES', 'state', from('v11-gen-knots-1engine.js') + from('v11-gen-knots-2design.js') + `\nreturn ${give};`)(gR, gS, gB, gT, gD, gP, makeRng, PALETTES, state), page = run(give);
  const green = 0x1F8A5B, OWN = 0x1000000, patterns = ckd.patterns, list = JSON.parse(fs.readFileSync(path.join(__dirname, 'knots-ref.json'), 'utf8'));
  const by = (one, two, off) => Math.abs(one - two) <= off, rows = f => f.courses.map(c => c.cross.map(k => (k.over ? 'o' : 'u')).join(''));
  const params = set => run(`(set => Object.assign(ctlDefaults(CKD_PARAMS), set))`)(set || {});

  /* ---------------- the engine beside the C# one ---------------- */
  const write = (d, got) => ckd.Write(d, { lineCol: got ? got.lineCol : 0x14241C, back: got ? got.back : 0xF7F1E1, pattern: got ? got.pattern : -1, lay: got ? got.lay : null, cols: ckd.Trace(d).map(s => (s.col ? s.col & 0xFFFFFF : green)) });
  const settle = d => { ckd.Settle(d).forEach(s => { if (!s.col) ckd.Paint(d, s, OWN + green); }); return d; };
  // '' when both texts say the same; numbers may differ by off. The number of the pattern (10) is only a note
  const differ = (one, two, off, loose) => {
    const p = one.split(' '), q = two.split(' '); if (p.length !== q.length) return 'another length';
    for (let i = 0; i < p.length; i++) {
      if (i === 10 || p[i] === q[i]) continue; if (i < 14 || i === 15) return `part ${i}: ${p[i].slice(0, 80)} / ${q[i].slice(0, 80)}`;
      const u = p[i].split(/[,;_]/), v = q[i].split(/[,;_]/); if (u.length !== v.length) return `part ${i}: ${u.length} / ${v.length} numbers`;
      for (let k = 0; k < u.length; k++) if (u[k] !== v[k] && !(loose && u[k] === '-1') && !by(+u[k], +v[k], off)) return `part ${i}, number ${k}: ${u[k]} / ${v[k]}`;
    }
    return '';
  };
  const count = { pattern: 0, weave: 0, match: 0, resize: 0, tool: 0, svg: 0 }, bad = [], tell = (ok, name, more) => { if (!ok) bad.push(`${name} ${more || ''}`); };
  const look = (name, d, one) => {
    const f = ckd.Figure(d), ways = rows(f), a = f.area, e = ckd.Extent(f, 0), edge = f.bands.reduce((sum, b) => sum + ckd.Way(b.left) + ckd.Way(b.right), 0); tell(f.courses.length === one.strands.length, name, 'number of strands');
    f.courses.forEach((c, i) => { const w = one.strands[i] || []; tell((c.closed ? 1 : 0) === w[0] && ckd.Steps(c.strand) === w[1] && by(c.len, w[2], 0.01) && ways[i] === w[3], name, `strand ${i}: ${c.len} ${ways[i]} / ${w.join(' ')}`); });
    tell(f.bands.length === one.bands && by(edge, one.edge, 0.02 + 1e-5 * one.edge), name, `bands ${f.bands.length} ${edge} / ${one.bands} ${one.edge}`);
    tell([a[0], a[1], a[2] - a[0], a[3] - a[1]].every((v, i) => by(v, one.area[i], 0.003)) && by(e[0], one.ext[0], 0.005) && by(e[1], one.ext[1], 0.005), name, 'size');
  };
  list.forEach((one, no) => {
    const name = `${no} ${one.kind} ${one.name || one.op || ''}:`; count[one.kind]++;
    if (one.kind === 'pattern') {
      const d = settle(ckd.Pattern(one.n, one.w, one.h)); d.corners = one.corners; tell(patterns[one.n].name === one.name, name, 'name'); const f = ckd.Figure(d);
      tell(f.strands.length === one.count && f.strands.reduce((sum, s) => sum + ckd.Steps(s), 0) === one.steps && ckd.Count(f).all === one.cross && by(f.courses.reduce((sum, c) => sum + c.len, 0), one.way, 0.05), name, 'counts'); if (one.text) { const wrong = differ(write(d), one.text, 0.0011); tell(!wrong, name, wrong); look(name, d, one); }
    } else if (one.kind === 'weave') { const d = ckd.Pattern(1, 9, 7); ckd.Weave(d, one.weave); settle(d); const wrong = differ(write(d), one.text, 0.001); tell(!wrong, name, wrong); look(name, d, one); }
    else if (one.kind === 'match' || one.kind === 'resize') { const got = ckd.Read(one.before); let d = got.d; tell(write(d, got) === one.before, name, 'the text did not come back'); if (one.kind === 'match') ckd.Match(one.sym, d); else d = ckd.Resized(d, one.w, one.h); const wrong = differ(write(settle(d), got), one.text, 0.0011, true); tell(!wrong, name, wrong); }
    else if (one.kind === 'tool') {
      const got = ckd.Read(one.before), d = got.d, f = ckd.Figure(d), p = one.p; let why = ''; tell(write(d, got) === one.before, name, 'the text did not come back');
      if (one.path) why = ckd.Lay(f, d, one.path, OWN + 0x123456) ? 'yes' : 'no';
      else ({ cut: () => { why = ckd.Cut(f, d, p, null) ? 'yes' : 'no'; }, spin: () => { why = ckd.Spin(f, d, p, one.by); }, turnend: () => { why = ckd.TurnEnd(f, d, p, one.by); }, longer: () => { why = ckd.Lengthen(f, d, p, one.by); }, shorter: () => { why = ckd.Lengthen(f, d, p, one.by); }, swap: () => ckd.Swap(d, ckd.CrossingAt(f, one.at, 0.1)), lift: () => ckd.Lift(f, d, one.strand, one.over), reset: () => ckd.Reset(f, d, one.strand), remove: () => ckd.Remove(d, f.strands[one.strand]), mendall: () => ckd.MendAll(d) })[one.op]();
      settle(d); got.lay[8] = d.size; const wrong = differ(write(d, got), one.text, 0.012); tell(!!why === !!one.why, name, 'reason'); tell(!wrong, name, wrong); look(name, d, one);
    } else {
      const text = /celtic-knots-design:\s*([0-9A-Za-z.,;_\- ]+)/.exec(one.svg)[1].trim(), got = ckd.Read(text); tell(write(got.d, got) === text, name, 'the text did not come back'); const f = ckd.Figure(got.d); let nodes = 0; f.bands.forEach(b => { nodes += ckd.Path(b.left, b.closed).length + ckd.Path(b.right, b.closed).length; });
      const outline = one.svg.split('id="outlines"')[1]; if (outline) { const want = (outline.match(/[MLC]/g) || []).length; tell(by(want, nodes, 2 + nodes * 0.01), name, `nodes ${want} / ${nodes}`); }
    }
  });
  need(`the engine gives what the Celtic Knots app gives, in ${list.length} cases`, !bad.length, bad.slice(0, 6).join(' | ')); need('all kinds of cases are there', Object.values(count).every(n => n > 5), JSON.stringify(count));
  for (const text of ['', '1 3', '1 99 4 0', 'hello there', '1 2 2 0 0.6 0 0 000000 none 0 -1 1 0 0']) { let ok = false; try { ckd.Read(text); } catch (e) { ok = true; } need(`damaged text is refused: "${text}"`, ok); }

  /* ---------------- rules that must hold for any knot ---------------- */
  const rng = makeRng(77), whole = n => Math.floor(rng() * n), P0 = params({});
  const anyKnot = () => {
    const P = params({ make: whole(2) ? 'random' : 'pattern', pat: String(whole(patterns.length)), seed: whole(999) + 1, csym: String(whole(7)), cols: 2 + whole(8), rows: 2 + whole(8), weave: ['pat', '0', '1', '2', '3', '4', '5'][whole(7)], corners: String(whole(3)) }), d = ckd.Make(P).d, copy = ckd.Copy(d);
    for (let i = whole(6); i > 0; i--) { const c = whole(copy.W), r = whole(copy.H); if (whole(2)) copy.sq[c + r * copy.W] ^= 1; ckd.Places(copy).forEach(([x, y]) => { if (rng() < 0.06) copy.me[ckd.At(copy, x, y)] = whole(3); if (rng() < 0.06) copy.ri[ckd.At(copy, x, y)] ^= 1; }); }
    for (let i = whole(4); i > 0; i--) ckd.Cut(ckd.Figure(copy), copy, [rng() * 2 * copy.W, rng() * 2 * copy.H], true);
    for (let i = whole(3); i > 0; i--) { const x = rng() * 2 * copy.W, y = rng() * 2 * copy.H, way = rng() * 6.3; ckd.Lay(ckd.Figure(copy), copy, Array.from({ length: 30 }, (_, k) => [x + Math.cos(way) * k * 0.13, y + Math.sin(way) * k * 0.13 + 0.004 * k * k]), rng() < 0.5 ? 0 : OWN + 0xC9922E); }
    ckd.Settle(copy).forEach(s => { if (rng() < 0.3) ckd.Paint(copy, s, OWN + (whole(2) ? 0xB23A34 : 0x345678)); }); return { P, d: copy };
  };
  let there = 0, turned = 0, lines = 0, longest = 0;
  for (let i = 0; i < 150; i++) {
    const { P, d } = anyKnot(), text = ckd.Pack(P, d), Q = Object.assign({}, P, { knot: text }), made = ckd.Make(Q), again = ckd.Pack(Q, made.d); longest = Math.max(longest, text.length);
    const wrong = differ(write(made.d), write(d), 0.0011); if (!wrong && again === text) there++; else if (there + 3 > i) print(`    ${wrong || 'another text'} ${text.slice(0, 200)}`);
    const got = ckd.Strands(Q), sound = got.strands.every((s, no) => s.pts.length > 2 && s.half.length === s.pts.length && s.pts.every((p, k) => p.every(Number.isFinite) && (k === 0 || (ckd.Far(p, s.pts[k - 1]) < 0.126 * got.unit + 1e-9 && ckd.Far(p, s.pts[k - 1]) > 0)))
      && s.cross.every(k => { const o = got.strands[k.other]; return ckd.Far(s.pts[k.at], o.pts[k.otherAt]) < 1e-4 * got.unit && o.cross.some(q => q.at === k.otherAt && q.other === no && q.otherAt === k.at && q.over !== k.over); })); if (sound) lines++; else if (lines + 3 > i) print(`    strands of ${text.slice(0, 160)}`);
    if (P.weave === '0' && !d.extras.length) { const plain = ckd.Copy(d); ckd.Weave(plain, 0); if (!rows(ckd.Figure(plain)).some((way, s) => /oo|uu/.test(way) && !d.cuts.some(v => v))) turned++; else print('    not in turns'); } else turned++;
  }
  need('150 random knots with changes by hand come back from their text', there === 150, `${there}`); need('ckdStrands: points close together, and every crossing is one point on both strands, one over and one under', lines === 150, `${lines}`); need('the classic weave goes over and under in turns', turned === 150, `${turned}`); print(`  longest text of 150 random knots: ${longest} signs`);
  need('a knot without changes has no text', ckd.Pack(P0, ckd.Make(P0).d) === '');
  {   // another pattern is a new beginning, another size keeps what fits, another weave weaves again
    const d = ckd.Copy(ckd.Make(P0).d); ckd.Cut(ckd.Figure(d), d, [3.2, 3.2], true); d.sq[2] = 0; const knot = ckd.Pack(P0, d), other = set => ckd.Make(Object.assign({}, P0, { knot }, set)).d;
    need('the changes are there', other({}).cuts.some(v => v) && other({}).sq[2] === 0); need('another pattern is a new beginning', !other({ pat: '4' }).cuts.some(v => v)); need('a larger grid keeps them', other({ cols: 12 }).cuts.some(v => v) && other({ cols: 12 }).W === 12 && other({ cols: 12 }).sq[2] === 0); need('a damaged text gives the pattern itself', other({ knot: knot + '.x9%' }).W === 8 && !other({ knot: knot + '.x9%' }).cuts.some(v => v));
  }
  /* ---------------- symmetry, and speed at the largest size ---------------- */
  for (let kind = 1; kind < 7; kind++) {
    const P = params({ make: 'random', csym: String(kind), cols: 7, rows: 7, seed: 40 + kind }), d = ckd.Make(P).d; need(`symmetry ${kind}: the random knot matches itself`, ckd.Places(d).every(([x, y]) => ckd.Images(kind, x, y, 14, 14).every(i => d.me[ckd.At(d, i.x, i.y)] === ckd.Other(d.me[ckd.At(d, x, y)], i.turned))));
  }
  need('symmetry: 8 parts have 8 images, quarter turns 4', ckd.Images(6, 1, 2, 14, 14).length === 8 && ckd.Images(5, 1, 2, 14, 14).length === 4 && !ckd.Fits(6, { W: 7, H: 8 }));
  { const t0 = Date.now(); ckd.Make(params({ cols: 40, rows: 40 })); const t1 = Date.now(); ckd.Make(params({ cols: 40, rows: 40, make: 'random' })); const t2 = Date.now(); need('40 x 40 squares: under a second', t1 - t0 < 1000 && t2 - t1 < 1500, `${t1 - t0} and ${t2 - t1} ms`); print(`  40 x 40 squares: ${t1 - t0} ms, random: ${t2 - t1} ms`); }
  {   // the same in the page
    let same = 0; const some = [{}, { make: 'random', pat: '15', seed: 7 }, { pat: '19' }, { pat: '20', corners: '2' }, { pat: '10', cols: 9, rows: 12, weave: '3' }]; some.forEach(set => { const one = ckd.Strands(params(set)), two = page.Strands(params(set)); if (JSON.stringify(one) === JSON.stringify(two)) same++; });
    need('ckdStrands in the page gives the same as the source files', same === some.length, `${same}`);
  }
  print(`  ${list.length} cases of the C# app: ${JSON.stringify(count)}`);
};
