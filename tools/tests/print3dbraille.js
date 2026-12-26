// 3D prints in French and Spanish braille (src/js/v11-ui-print3d-9touch.js with tpl-braille-lang.js): the dots are found again in the finished mesh and compared with dots written out by
// hand from the two rulebooks: Code braille français uniformisé (Quebec, 2008) and ONCE, Documento técnico B 2 (2026). The English prints and the shape of the domes are in print3dtouch.js
module.exports = async ({ run, need, print }) => {
  const make = (id, over, how, lang) => run(`I18N.withLang('${lang || 'en'}', () => { const R = P3D_SHEETS['${id}'], P = Object.assign(templateDefaults(TEMPLATES.find(one => one.id === '${id}')), ${JSON.stringify(over)}), V = { tol: 0.02, thin: 0.8, lang: '${lang || 'en'}' }, how = ${JSON.stringify(how || {})}; V.kind = how.kind || p3dOf(R.kinds, P)[0][0]; p3dOf(R.settings, P).forEach(one => { V[one.k] = one.def; }); Object.entries(how).forEach(([key, value]) => { V[/^l[pbtum]\\d?_/.test(key) ? key + '_${id.replace(/-/g, '_')}' : key] = value; }); return R.make(P, V, R.wide(P, V)); })`);
  // the outlines of a mesh at a height, as rings
  const slice = ({ pts, tri }, high) => {
    const next = new Map(), at = corner => [0, 1, 2].map(axis => pts[3 * corner + axis] / 1000);
    for (let first = 0; first < tri.length; first += 3) {
      const ids = [0, 1, 2].map(side => tri[first + side]), spots = ids.map(at), up = spots.map(spot => spot[2] > high); if (up[0] === up[1] && up[1] === up[2]) continue; const ends = {};
      for (let side = 0; side < 3; side++) { const other = (side + 1) % 3; if (up[side] === up[other]) continue; const part = (high - spots[side][2]) / (spots[other][2] - spots[side][2]), key = [ids[side], ids[other]].sort((one, two) => one - two).join(' '); ends[up[side] ? 'down' : 'up'] = { key, at: [0, 1].map(axis => spots[side][axis] + part * (spots[other][axis] - spots[side][axis])) }; }
      next.set(ends.down.key, { at: ends.down.at, to: ends.up.key });
    }
    const rings = []; while (next.size) { let [now] = next.keys(); const ring = []; while (next.has(now)) { const one = next.get(now); next.delete(now); ring.push(one.at); now = one.to; } rings.push(ring); } return rings;
  };
  // the middles of all round dots of radius size on a plate
  const dotsOf = (mesh, high, size) => slice(mesh, high + 0.02).map(ring => [0, 1].map(axis => [Math.min(...ring.map(spot => spot[axis])), Math.max(...ring.map(spot => spot[axis]))])).filter(box => box.every(([low, top]) => Math.abs(top - low - 2 * size) < 0.12)).map(box => box.map(([low, top]) => (low + top) / 2));
  const places = cells => cells.flatMap((dots, index) => [...dots].map(dot => [6.2 * index + (dot > 3 ? 2.5 : 0), -2.5 * ((dot - 1) % 3)]));
  const same = (got, want) => { if (!got.length || got.length !== want.length) return false; const least = list => [0, 1].map(axis => Math.min(...list.map(spot => spot[axis]))); for (let turn = 0, now = want; turn < 4; turn++, now = now.map(([across, along]) => [-along, across])) { const from = least(got), base = least(now), left = got.map(spot => [spot[0] - from[0], spot[1] - from[1]]); if (now.every(spot => { const found = left.findIndex(one => Math.hypot(one[0] - spot[0] + base[0], one[1] - spot[1] + base[1]) < 0.015); if (found < 0) return false; left.splice(found, 1); return true; })) return true; } return false; };
  const flip = list => list.map(([across, along]) => [-across, along]), cellsOf = text => text.split(' ').map(one => (one === '/' ? '' : one)), names = cells => cells.map(mask => [1, 2, 3, 4, 5, 6].filter(dot => mask & (1 << (dot - 1))).join(''));
  let words = 0;

  /* ---------------- labels: every dot of a word, found again in the plate ---------------- */
  [['fr', 'Été', '46 123456 2345 123456'], ['fr', 'Thé vert 12', '46 2345 125 123456 / 1236 15 1235 2345 / 6 16 126'], ['fr', 'Œufs', '46 246 136 124 234'], ['fr', 'garçon', '1245 1 1235 12346 135 1345'], ['fr', 'NOËL', '46 46 1345 135 1246 123'], ['fr', '18h30', '6 16 1256 125 146 3456'], ['fr', "L'eau", '46 123 3 15 1 136'],
    ['fr#', 'Salle 12', '46 234 1 123 123 15 / 3456 1 12'], ['es', 'Ñandú', '46 12456 1 1345 145 23456'], ['es', '¿Qué?', '26 46 12345 136 2346 26'], ['es', 'Azúcar', '46 1 1356 23456 14 1 1235'], ['es', 'Sala 8b', '46 234 1 123 1 / 3456 125 5 12'], ['es', '3.5', '3456 14 2 15'], ['es', 'pingüino', '1234 24 1345 1245 1256 24 1345 135']].forEach(([how, word, dots]) => ['sign', 'paper'].forEach(kind => {
    const name = `label ${word} (${how}, ${kind})`, got = make('braille-labels', { labelWords: word, brCode: how.slice(0, 2), brDigits: how === 'fr#' ? 'sign' : 'point', labelG2: true }, { lu_dots: kind, lu_print: 'none' }), want = places(cellsOf(dots)); need(`${name}: a body`, !got.none, got.none); if (got.none) return;
    const seen = dotsOf(got.single, 2, kind === 'sign' ? 0.8 : 0.72); words++; need(`${name}: has the ${want.length} dots of the word, each in its place`, same(seen, want), `${seen.length} of ${want.length}`); if (!same(want, flip(want))) need(`${name}: is not mirrored`, !same(seen, flip(want)));
  }));
  // without a choice the braille follows the language of the app, with the first list in that language
  ['fr', 'es'].forEach(lang => {
    const own = make('braille-labels', {}, {}, lang), set = make('braille-labels', { brCode: lang }, {}, 'en'), english = make('braille-labels', { brCode: 'en' }, {}, 'en'), count = got => dotsOf(got.single, 2, 0.8).length;
    need(`labels, app in ${lang}: the first words in braille of that language`, count(own) > 60 && count(own) === count(set) && same(dotsOf(own.single, 2, 0.8), dotsOf(set.single, 2, 0.8)), `${count(own)} and ${count(set)}`); need(`labels, app in ${lang}: not the English words`, !same(dotsOf(own.single, 2, 0.8), dotsOf(english.single, 2, 0.8)));
  });
  // a sign the braille does not have is told
  need('a letter without its accent is told', make('braille-labels', { labelWords: 'señal å', brCode: 'fr' }, {}).notes.some(note => /without their accents: å/.test(note.text || note))); need('a sign without braille is told', make('braille-labels', { labelWords: 'uno ♥', brCode: 'es' }, {}).notes.some(note => /no dots for: ♥/.test(note.text || note)));

  /* ---------------- plates of text: the dots of the sheet, and a sentence by hand ---------------- */
  [['fr', 'Le garçon a 36 clés.', '46 123 15 / 1245 1 1235 12346 135 1345 / 1 / 6 146 1246 / 14 123 123456 234 256'], ['es', '¿Dónde está el niño?', '26 46 145 346 1345 145 15 / 15 234 2345 12356 / 15 123 / 1345 24 12456 135 26']].forEach(([lang, text, dots]) => {
    const got = make('tactile-reading', { tStage: 'text', brText: text, brCode: lang }, {}), rows = got.info2.rows.map(row => names(row.cells)), all = rows.map(row => row.join(' ')).join('  ').replace(/ {2,}/g, ' / '); need(`reading, ${lang}: the sentence as in the book`, all.includes(dots.replace(/ \/ /g, ' / ')), all);
    const count = rows.flat().join('').length, seen = dotsOf(got.single, 2, 0.72).length; need(`reading, ${lang}: all ${count} dots stand on the plate`, seen === count, seen); words++;
  });
  ['tactile-letters', 'tactile-odd-one-out', 'tactile-reading'].forEach(id => ['fr', 'es'].forEach(lang => {
    const got = make(id, { brCode: lang }, { lu_page: 1 }, lang), sheet = run(`I18N.withLang('${lang}', () => { const sheet = TEMPLATES.find(one => one.id === '${id}'), P = Object.assign(templateDefaults(sheet), { tPageNum: false, brCode: '${lang}' }); return sheet.braille(P).pages[0].filter(line => line.some(Boolean)).map(line => line.slice(line.findIndex(Boolean))); })`), mine = got.info2.rows.map(row => row.cells.slice(row.cells.findIndex(Boolean)));
    need(`${id}, ${lang}: the plate has the braille of the sheet`, mine.length > 0 && mine.length <= sheet.length && mine.every((row, index) => row.every((mask, place) => mask === sheet[index][place])), JSON.stringify([mine[0], sheet[0]]).slice(0, 200));
    const count = mine.reduce((sum, row) => sum + names(row).join('').length, 0), plates = got.info.beds || 1; if (plates === 1) { const seen = dotsOf(got.single, 2, 0.72).length; need(`${id}, ${lang}: all ${count} dots stand on the plate`, seen === count, seen); }
  }));

  /* ---------------- one big cell, and the numbers beside a grid ---------------- */
  [['fr', 'é', '123456'], ['fr', 'ç', '12346'], ['es', 'ñ', '12456'], ['es', 'ó', '346']].forEach(([lang, sign, dots]) => { const got = make('braille-cell', { cellEx: sign, brCode: lang }, { kind: 'fixed', lu_real: false }), { high, spots } = got.info2, cut = slice(got.single, high + 0.05).map(ring => [0, 1].map(axis => (Math.min(...ring.map(spot => spot[axis])) + Math.max(...ring.map(spot => spot[axis]))) / 2)), want = [...dots].map(dot => spots[dot - 1]); need(`cell, ${lang}, ${sign}: dots ${dots}`, same(cut, want), `${cut.length} of ${want.length}`); });
  [['fr', '6 16 3456'], ['es', '3456 1 245'], ['en', '3456 1 245']].forEach(([lang, dots]) => { const { names: list } = make('tactile-grid', { tgSq: 15, tgBraille: true, brCode: lang }, { lu_nx: 5, lu_ny: 12 }).info2; need(`grid, ${lang}: ten is ${dots}`, names(list[14].cells).join(' ') === dots, names(list[14].cells).join(' ')); });
  print(`3D prints in French and Spanish braille: ${words} words and sentences read back from the meshes`);
};
