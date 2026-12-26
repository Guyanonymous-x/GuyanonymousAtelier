// V11: Square Kufic Writer, Yantra Designer and the history cards (src/js/v11-gen-culture.js, src/js/v11-ui-culture.js)
const fs = require('fs'), path = require('path');
module.exports = ({ run, need, near, print }) => {
  run(`var cxP = over => Object.assign(ctlDefaults(GX['square-kufic'].params), over), cxY = over => Object.assign(ctlDefaults(GX['yantra-designer'].params), over);
    // groups of cells that hang together by their sides
    var cxParts = keys => { const left = new Set(keys); let n = 0; while (left.size) { n++; const todo = [left.values().next().value]; left.delete(todo[0]); while (todo.length) { const [x, y] = todo.pop().split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const k = (x + d[0]) + ',' + (y + d[1]); if (left.delete(k)) todo.push(k); }); } } return n; };
    var cxThick = has => { for (const key of has) { const [x, y] = key.split(',').map(Number); if (has.has((x + 1) + ',' + y) && has.has(x + ',' + (y + 1)) && has.has((x + 1) + ',' + (y + 1))) return key; } return ''; };
    var cxArea = loops => loops.reduce((sum, pts) => sum + pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0), 0);
    state.viewW = 900; state.viewH = 640; state.mode = 'generators';`);

  /* ---------------- Square Kufic ---------------- */
  const letters = run(`Object.keys(CUK_LETTERS).join('')`), latin = run(`Object.keys(CUK_LATIN).join('')`);
  need('Kufic: the 28 letters of the alphabet are there', [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'].every(ch => letters.includes(ch)), letters);
  need('Kufic: Latin capitals and figures are there', [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].every(ch => latin.includes(ch)), latin);
  // every letter in all its places, at three heights and three widths: strokes one cell wide, one piece, never a filled block of four cells
  const forms = run(`(() => { const bad = []; let n = 0;
    for (const ch of Object.keys(CUK_LETTERS)) for (const [name, text, at] of [['alone', ch, 0], ['start', ch + 'ب', 0], ['middle', 'ب' + ch + 'ب', 1], ['end', 'ب' + ch, 1]]) for (const tall of [5, 6, 9]) for (const more of [0, 1, 4]) {
      const lay = cukLayout(cxP({ text, tall, dots: false, own: [text, more ? [[at, more]] : [], []] })), L = lay.letters[at], own = new Set(L.cells.map(q => q.join(',')));
      n++; if (cxThick(new Set(lay.cells.keys()))) bad.push('block ' + ch + ' ' + name + ' ' + tall + ' ' + more); if (cxParts(own) !== 1) bad.push('pieces ' + ch + ' ' + name);
      if (more && L.wide !== '' && L.w !== cukLayout(cxP({ text, tall, dots: false })).letters[at].w + more) bad.push('width ' + ch + ' ' + name + ' ' + more);
    } return { n, bad: [...new Set(bad)] }; })()`);
  need(`Kufic: ${forms.n} letter forms are one cell wide and in one piece`, !forms.bad.length, forms.bad.slice(0, 6).join('; '));
  const wide = run(`(() => { const bad = []; for (const ch of Object.keys(CUK_LATIN)) for (const tall of [5, 6, 9]) for (const more of [0, 1, 4]) { const lay = cukLayout(cxP({ text: ch, tall, own: [ch, more ? [[0, more]] : [], []] })); if (cxThick(new Set(lay.cells.keys()))) bad.push(ch + tall + '+' + more); } return bad; })()`);
  need('Kufic: Latin letters have no filled block either', !wide.length, wide.join(' '));

  // joins: which letters hang together, and in which form each stands
  const words = [['سلام', 2, 'ini med fin iso', 0], ['نور', 2, 'ini fin iso', 1], ['حب', 1, 'ini fin', 1], ['علم', 1, 'ini med fin', 0], ['جمال', 2, 'ini med fin iso', 1], ['قمر', 1, 'ini med fin', 2], ['شمس', 1, 'ini med fin', 3], ['كتاب', 2, 'ini med fin iso', 3]];
  for (const [text, pieces, form, dots] of words) {
    const got = run(`(() => { const lay = cukLayout(cxP({ text: ${JSON.stringify(text)} })), set = [...lay.cells.keys()], marks = new Set(lay.letters.flatMap(L => L.dotCells.map(q => q.join(',')))), body = set.filter(k => !marks.has(k));
      const lonely = [...marks].every(k => { const [x, y] = k.split(',').map(Number); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && lay.cells.has((x + a) + ',' + (y + b))) return false; return true; });
      return { parts: cxParts(body), form: lay.letters.map(L => L.form).join(' '), dots: marks.size, lonely, missing: lay.missing.length, order: lay.letters.every((L, i, all) => !i || L.x + L.w - 1 < all[i - 1].x + all[i - 1].w - 1) }; })()`);
    need(`Kufic ${text}: letters join as they should`, got.parts === pieces && !got.missing, JSON.stringify(got));
    need(`Kufic ${text}: start, middle, end and single forms`, got.form === form, got.form);
    need(`Kufic ${text}: ${dots} dots, each with free cells around it`, got.dots === dots && got.lonely, JSON.stringify(got));
    need(`Kufic ${text}: from right to left`, got.order);
  }
  need('Kufic: a Latin word runs from left to right', run(`cukLayout(cxP({ text: 'SALAM' })).letters.every((L, i, all) => !i || L.x > all[i - 1].x)`));
  need('Kufic: a sign without a letter form is named', run(`cukLayout(cxP({ text: 'س汉' })).missing.join('')`) === '汉');
  need('Kufic: the width asked for is reached', run(`(() => { const lay = cukLayout(cxP({ text: 'سلام', wide: 30 })); return lay.box.x1 - lay.box.x0 + 1; })()`) >= 30);
  const even = run(`(() => { const lay = cukLayout(cxP({ text: 'نور قمر', lines: 'words', dots: false })), rows = {}; lay.letters.forEach(L => { const r = rows[L.y] = rows[L.y] || [99, -99]; r[0] = Math.min(r[0], L.x); r[1] = Math.max(r[1], L.x + L.w - 1); }); return Object.values(rows).map(r => r[1] - r[0] + 1); })()`);
  need('Kufic: words under each other are equally wide', even.length === 2 && Math.abs(even[0] - even[1]) <= 1, even.join(' '));

  // outlines: closed, with straight lines only along the grid, and holding exactly the area of the cells
  const out = run(`(() => { const bad = []; for (const text of ['سلام', 'كتاب', 'علم', 'ATELIER 8', 'قطظ صه']) { const sc = cukScene(cxP({ text }), 45, 4), loops = cukOutline(sc.local); if (Math.abs(cxArea(loops) - sc.local.size) > 1e-9) bad.push(text + ' ' + cxArea(loops) + ' ' + sc.local.size); loops.forEach(l => l.forEach((p, i) => { const q = l[(i + 1) % l.length]; if ((p[0] === q[0]) === (p[1] === q[1])) bad.push(text + ' slanting'); })); } return bad; })()`);
  need('Kufic: outlines are closed and as large as their cells', !out.length, out.join('; '));
  // four times round a square: turned by a quarter the drawing falls on itself, and no copies touch
  for (const feet of ['in', 'out']) for (const text of ['نور', 'كتاب']) {
    const four = run(`(() => { const sc = cukScene(cxP({ text: '${text}', arrange: 'turn', feet: '${feet}' }), 45, 4), all = new Map(); let twice = 0; sc.copies.forEach((c, n) => sc.local.forEach((v, key) => { const q = c.to(...key.split(',').map(Number)).join(','); if (all.has(q)) twice++; all.set(q, n); }));
      const S = sc.W; let off = 0, touch = 0, away = 0; all.forEach((n, key) => { const [x, y] = key.split(',').map(Number); if (!all.has((S - 1 - y) + ',' + x)) off++; if (x < 0 || y < 0 || x >= S || y >= S) away++; [[1, 0], [0, 1]].forEach(d => { const m = all.get((x + d[0]) + ',' + (y + d[1])); if (m !== undefined && m !== n) touch++; }); });
      const back = sc.copies.every(c => [[0, 0], [2, 1]].every(q => c.from(...c.to(...q)).join() === q.join())); return { twice, off, touch, away, back }; })()`);
    need(`Kufic ${text} round a square (${feet}): fourfold, copies apart, inside`, !four.twice && !four.off && !four.touch && !four.away && four.back, JSON.stringify(four));
  }
  // repeat: the step from copy to copy is the one that is told to the repeat tile
  for (const flip of [false, true]) {
    const rep = run(`(() => { const P = cxP({ text: 'قمر', arrange: 'repeat', flip: ${flip} }), sc = cukScene(P, 45, 4), r = GX['square-kufic'].repeat(P, 45), u = sc.u, all = new Set(); sc.copies.forEach(c => sc.local.forEach((v, key) => all.add(c.to(...key.split(',').map(Number)).join(',')))); let hit = 0, miss = 0; const T = [Math.round(r.T1[0] / u), Math.round(r.T1[1] / u)]; all.forEach(k => { const [x, y] = k.split(',').map(Number), a = x + T[0], b = y + T[1]; if (a >= sc.W || b >= sc.H) return; all.has(a + ',' + b) ? hit++ : miss++; }); return { hit, miss, near: Math.abs(T[0] * u - r.T1[0]) + Math.abs(T[1] * u - r.T1[1]) }; })()`);
    need(`Kufic repeated${flip ? ', every second copy turned' : ''}: moves onto itself`, rep.hit > 50 && !rep.miss && rep.near < 1e-6, JSON.stringify(rep));
  }

  // changes by hand: they are kept, they follow the letter, they can be taken back, and the link brings them
  run(`state.generators.activeId = 'square-kufic'; state.generators.stepIndex = 4; CUK.undo.length = 0; gxSet('square-kufic', { text: 'سلام', own: [], arrange: 'once', wide: 0, tall: 5, dots: true })`);
  const hand = run(`(() => { const P = () => gxParams('square-kufic'), lay = () => cukLayout(P()), before = [...lay().cells.keys()].sort().join(' '), b = lay().box, cell = { x: b.x1 + 1, y: b.y1 + 1 }, key = cell.x + ',' + cell.y;
    cukChange(cukPaint(P(), cell, true)); const on = lay().cells.has(key); cukChange(cukStretch(P(), 1, 3)); const wider = lay().box.x1 - lay().box.x0 - (b.x1 - b.x0), stay = lay().cells.size > before.split(' ').length;
    const full = [...lay().cells.keys()].sort().join(' '), link = JSON.parse(JSON.stringify(linkPayload())), own = JSON.stringify(P().own);
    gxSet('square-kufic', { text: 'نور' }); const other = JSON.stringify([...lay().cells.keys()]) === JSON.stringify([...cukLayout(cxP({ text: 'نور' })).cells.keys()]); gxSet('square-kufic', { text: 'سلام' }); const again = [...lay().cells.keys()].sort().join(' ') === full;
    cukUndo(); cukUndo(); const back = [...lay().cells.keys()].sort().join(' ') === before, empty = cukUndo() === false;
    return { on, wider, stay, other, again, back, empty, own, sent: JSON.stringify(link).includes('own') }; })()`);
  need('Kufic by hand: a filled cell, a stretched letter', hand.on && hand.wider === 3 && hand.stay, JSON.stringify(hand));
  need('Kufic by hand: another word is not touched, the old word gets its changes back', hand.other && hand.again);
  need('Kufic by hand: Undo goes back to the beginning', hand.back && hand.empty);
  need('Kufic by hand: the link carries the changes', hand.sent, hand.own);
  const point = run(`(() => { const def = GX['square-kufic'].pointer, bad = []; for (const arrange of ['once', 'turn', 'repeat']) { gxSet('square-kufic', { text: 'قمر', own: [], arrange, click: 'cells' }); const P = gxParams('square-kufic'), sc = cukScene(P, state.baseRadiusMM || 45, 4), copy = sc.copies[sc.copies.length - 1], key = [...sc.local.keys()][3].split(',').map(Number), at = copy.to(...key), p = [sc.x0 + (at[0] + 0.5) * sc.u, sc.y0 + (at[1] + 0.5) * sc.u], n = cukLayout(P).cells.size;
      def.down(p, P); def.up(p, gxParams('square-kufic')); if (cukLayout(gxParams('square-kufic')).cells.size !== n - 1) bad.push(arrange + ' off'); def.down(p, gxParams('square-kufic')); def.up(p, gxParams('square-kufic')); if (cukLayout(gxParams('square-kufic')).cells.size !== n) bad.push(arrange + ' on'); }
      gxSet('square-kufic', { own: [], arrange: 'once', text: 'سلام', click: 'cells' }); return bad; })()`);
  need('Kufic: a click empties a cell, a second click fills it, in every copy', !point.length, point.join('; '));

  /* ---------------- Yantra ---------------- */
  const sets = [[{}, 'standard'], [{ up: 3, down: 3, nest: 'touch', petals1: 6, petals2: 12 }, 'touching'], [{ up: 0, down: 5, petals2: 0 }, 'one way'], [{ petals1: 36, petals2: 48, form: 'round', petal: 40, rings: 6, ringgap: 6 }, 'full'], [{ gates: false, walls: 5, wallgap: 5 }, 'no gates'], [{ gate: 6, gatew: 15, walls: 5 }, 'narrow gates'], [{ gate: 25, gatew: 70, walls: 5 }, 'wide gates'], [{ up: 6, down: 6, base: 10, twist: 45 }, 'twisted'], [{ base: 85, up: 1, down: 0, petals1: 0, petals2: 0, walls: 0, rings: 0 }, 'bare']];
  for (const [over, name] of sets) {
    const got = run(`(() => { const P = cxY(${JSON.stringify(over)}), R = 45, D = cuyShape(P, R), far = p => Math.hypot(p[0], p[1]), bad = [];
      D.walls.forEach((w, i) => { w.forEach(p => { if (Math.max(Math.abs(p[0]), Math.abs(p[1])) > R + 1e-6) bad.push('wall outside'); if (!w.some(q => Math.hypot(q[0] + p[1], q[1] - p[0]) < 1e-6)) bad.push('wall not fourfold'); }); if (w.length !== (P.gates ? 36 : 4)) bad.push('wall corners ' + w.length); w.forEach((p, k) => { const q = w[(k + 1) % w.length]; if (Math.abs(p[0] - q[0]) > 1e-9 && Math.abs(p[1] - q[1]) > 1e-9) bad.push('wall slants'); }); });
      if (D.walls.length !== P.walls) bad.push('walls ' + D.walls.length); if (D.circles.some((r, i) => r <= 0 || i && r > D.circles[i - 1] + 1e-9)) bad.push('circles ' + D.circles);
      const half = D.walls.length ? Math.max(...D.walls[D.walls.length - 1].filter(p => Math.abs(p[0]) === Math.abs(p[1])).map(p => Math.abs(p[0])), 0) : R; if (half && D.circles[0] > half + 1e-6) bad.push('circle crosses the square');
      const count = [P.petals2, P.petals1].filter(n => n > 0); if (D.lotus.map(L => L.n).join() !== count.join()) bad.push('lotus ' + D.lotus.map(L => L.n));
      D.lotus.forEach(L => { const f = cuyLotus(L.n, L.r0, L.r1, P.form, L.turn, true); if (f.front.length !== L.n || f.back.length !== L.n) bad.push('petals'); f.front.forEach((pts, i) => { const next = f.front[(i + 1) % L.n], feet = pts.filter(p => Math.abs(far(p) - L.r0) < 1e-6); if (!feet.some(p => next.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6))) bad.push('petals do not meet'); if (Math.abs(Math.max(...pts.map(far)) - L.r1) > 1e-6) bad.push('tip'); if (Math.min(...pts.map(far)) < L.r0 - 1e-6) bad.push('petal below its ring'); }); });
      D.tris.forEach(t => { t.pts.forEach(p => { if (Math.abs(far(p) - D.rings[t.i]) > 1e-6) bad.push('point off its circle'); }); if (!t.i && !((t.dir > 0) === (t.pts[0][1] < 0))) bad.push('direction'); });
      if (D.tris.filter(t => t.dir > 0).length !== P.up || D.tris.filter(t => t.dir < 0).length !== P.down) bad.push('triangles');
      if (D.rings.length && D.rings[0] > D.core + 1e-6) bad.push('triangles outside'); return [...new Set(bad)]; })()`);
    need(`Yantra ${name}: closed, fourfold, petals meet, triangles on their circles`, !got.length, got.join('; '));
  }
  need('Yantra: with half-height bases the triangles have three equal sides', run(`(() => { const t = cuyShape(cxY({}), 45).tris[0].pts, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); return Math.max(d(t[0], t[1]), d(t[1], t[2]), d(t[2], t[0])) - Math.min(d(t[0], t[1]), d(t[1], t[2]), d(t[2], t[0])); })()`) < 1e-9);
  need('Yantra: touching triangles touch and do not cross', run(`(() => { const D = cuyShape(cxY({ up: 2, down: 0, nest: 'touch', base: 40 }), 45), [a, b] = D.tris.map(t => t.pts), dist = (p, u, v) => Math.abs((v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0])) / Math.hypot(v[0] - u[0], v[1] - u[1]); const least = Math.min(...[0, 1, 2].map(i => dist([0, 0], a[i], a[(i + 1) % 3]))); return Math.abs(least - D.rings[1]); })()`) < 1e-6);

  // both draw closed pieces, quickly, the same each time
  for (const [id, over] of [['square-kufic', { text: 'كتاب', arrange: 'turn' }], ['square-kufic', { text: 'ATELIER', arrange: 'repeat', cols: 8, rows: 8 }], ['yantra-designer', {}], ['yantra-designer', { petals1: 36, petals2: 48, up: 6, down: 6 }]]) {
    const got = run(`(() => { state.generators.activeId = '${id}'; state.generators.stepIndex = 4; state.generators.ext['${id}'] = Object.assign(ctlDefaults(GX['${id}'].params), ${JSON.stringify(over)}); const once = () => { const rec = new VectorRecorder(); renderGeneratorsLab(rec, 0, 0, 5); return JSON.stringify(rec.ops); }; const from = Date.now(), a = once(), ms = Date.now() - from, b = once(); return { same: a === b, ms, n: a.length }; })()`);
    need(`${id} ${JSON.stringify(over)}: same drawing twice, ${got.ms} ms`, got.same && got.ms < 1500 && got.n > 2000, JSON.stringify(got));
  }
  run(`delete state.generators.ext['square-kufic']; delete state.generators.ext['yantra-designer']`);

  /* ---------------- history cards ---------------- */
  const cards = JSON.parse(run(`JSON.stringify({ cards: CUH_CARDS, src: CUH_SRC, sections: CUH_SECTIONS.map(s => s[0]), items: CUH_CARDS.map(cuhItem), keys: [...LIB.byKey.keys()] })`));
  need(`history: ${cards.cards.length} cards, 30 or more`, cards.cards.length >= 30);
  need('history: every card has its own id, a section and all its texts', cards.cards.every((c, i) => c.length === 9 && cards.sections.includes(c[1]) && c.slice(4).every(t => t.trim()) && cards.cards.findIndex(q => q[0] === c[0]) === i));
  const noSource = cards.cards.filter(c => !c[3] || c[3].split(',').some(n => !cards.src[n] || !/^https:\/\/\S+$/.test(cards.src[n][1]) || !cards.src[n][0])).map(c => c[0]);
  need('history: every card has one source or more, with an address', !noSource.length, noSource.join(' '));
  const used = new Set(cards.cards.flatMap(c => c[3].split(',')));
  need('history: every source belongs to a card', Object.keys(cards.src).every(n => used.has(n)));
  const lost = cards.cards.flatMap(c => c[2].split(' ')).filter(k => k !== '-' && !cards.keys.some(one => one === k || one.startsWith(k + '-')));
  need('history: every plate and generator a card names is in the library', !lost.length, lost.join(' '));
  const none = run(`[...LIB.byKey.keys()].filter(k => k.startsWith('G.') && !cuhFor(k).length)`), plates = run(`PATTERNS.map(p => 'P.' + p.id)`), bare = plates.filter(k => !run(`cuhFor(${JSON.stringify(k)}).length`));
  print(`history: ${plates.length - bare.length} of ${plates.length} plates have a card${bare.length ? '; without: ' + bare.slice(0, 12).map(k => k.slice(2)).join(', ') + (bare.length > 12 ? ' ...' : '') : ''}${none.length ? '; generators without: ' + none.join(', ') : ''}`);
  need('history: a plate opens at its card', run(`cuhFor('P.sri-yantra')[0][0]`) === 'sri-yantra' && run(`cuhFor('G.square-kufic')[0][0]`) === 'kufic');
  // the screen is left as it was
  const kept = run(`(() => { state.mode = 'guided'; const see = () => JSON.stringify([state.mode, state.patternIndex, state.variationIndex, state.currentStep, state.generators.activeId, state.generators.stepIndex, state.generators.ext, state.lissajous.stepIndex, state.tileCount]), before = see(), empty = []; CUH_CARDS.forEach(card => { const key = cuhItem(card); if (key && !cuhDrawing(key)) empty.push(card[0]); }); return { same: see() === before, diff: before.slice(0, 200) + ' > ' + see().slice(0, 200), empty }; })()`);
  need('history: the small drawings leave the screen as it is', kept.same, kept.diff); need('history: every card with a plate or generator has a drawing', !kept.empty.length, kept.empty.join(' '));
  // printed cards: both papers, one and two on a page, in all three languages: everything fits and stays on the paper
  for (const lang of ['en', 'fr', 'es']) {
    run(`I18N.setLang('${lang}', true)`);
    for (const paper of ['a4', 'letter']) for (const per of ['2', '1']) {
      const got = run(`(() => { const pages = cuhPages(CUH_CARDS, '${paper}', '${per}', false), ppm = state.pxPerMM, w = PAPERS['${paper}'].w, h = PAPERS['${paper}'].h, bad = pages.fits.filter(f => f.took > f.high).map(f => f.id + ' ' + f.took.toFixed(0)), out = []; pages.forEach((p, n) => p.rec.ops.forEach(op => { if (op.t !== 'text' && op.str === undefined) return; const wide = I18N.rawRun(() => pdfTextWidth(op.str, /bold/.test(op.font || ''))) * op.size / 1000 / ppm, x = op.x / ppm - (op.align === 'center' ? wide / 2 : 0); if (x < 5 || x + wide > w - 8 || op.y / ppm > h - 5) out.push(n + ': ' + op.str.slice(0, 40)); })); return { first: pages[0].rec.ops.filter(op => op.str !== undefined)[1].str, n: pages.length, bad, out: out.slice(0, 3), least: Math.min(...pages.fits.map(f => f.size)), words: pages[0].rec.ops.filter(op => op.str !== undefined).length }; })()`);
      print(`history ${lang} ${paper} ${per}: ${got.n} pages, letters ${got.least} mm or larger, first words: ${got.first}`);
      need(`history ${lang}, ${paper}, ${per} on a page: ${got.n} pages, smallest letters ${got.least} mm`, got.n === Math.ceil(cards.cards.length / +per) && !got.bad.length && !got.out.length && got.words > 10 && got.least >= 2.4, JSON.stringify(got));
    }
  }
  run(`I18N.setLang('en', true)`);

  // every text of the two files in French and Spanish. (The i18n test reads only files that stand in the build list by name; the V11 files come in by a pattern)
  const sources = new Set(cards.cards.map(c => c[3]));
  const { collect } = require('../i18n/extract.js'), root = path.join(__dirname, '..', '..', 'src', 'i18n');
  for (const lang of ['fr', 'es']) {
    const table = Object.assign({}, ...fs.readdirSync(path.join(root, 'parts')).filter(n => n.endsWith(`.${lang}.json`)).map(n => JSON.parse(fs.readFileSync(path.join(root, 'parts', n), 'utf8'))), JSON.parse(fs.readFileSync(path.join(root, lang + '.json'), 'utf8')));
    const data = /^\S+ \S+ -?\d,|^1 1 |px Georgia$|^_blank$|^noopener|^color:|^history-cards-/;   // letter tables, styles and file names
    const miss = ['v11-gen-culture.js', 'v11-ui-culture.js'].flatMap(f => collect(f)).map(one => one.s).filter(s => table[s] === undefined && !data.test(s) && !sources.has(s));
    need(`every text has its ${lang}`, !miss.length, miss.slice(0, 5).join(' | '));
  }
  const long = JSON.parse(run(`JSON.stringify(['square-kufic', 'yantra-designer'].flatMap(id => GX[id].params.filter(p => p.t !== 'data' && p.id !== 'own' && !(p.tip && p.tip.length <= 190)).map(p => id + '.' + (p.id || p.label))))`));
  need('every setting has a short explanation', !long.length, long.join(' '));
};
