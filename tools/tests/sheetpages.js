// V11.7: a form shown on screen as it prints: what is typed in its blanks is drawn on the printed page, in its own blank and nowhere else, and goes away again
module.exports = ({ run, need, print }) => {
  run(`I18N.setLang('en', true)`);
  const got = JSON.parse(run(`(() => {
    const out = { sheets: 0, blanks: 0, faults: [] }, all = TEMPLATES.filter(tpl => SHEET_PAGES.has(tpl)), texts = (tpl, P, at) => paperRecordPage(tpl, P, at).rec.ops.filter(op => op.t === 'text').map(op => op.str);
    out.all = all.length;
    for (const tpl of all.filter((one, at) => at % 9 === 0 || [131, 312, 356, 368, 449, 953, 1024].includes(one.n))) {
      const P = getPaperParams(tpl), page = SHEET_PAGES.blanksOf(tpl, P, 0), before = texts(tpl, P, 0), keys = page.blanks.map(one => one.key), write = page.blanks.filter(one => one.kind !== 'tick'); out.sheets++; out.blanks += keys.length;
      if (new Set(keys).size !== keys.length) out.faults.push(tpl.n + ': two blanks with one name');
      page.blanks.forEach((one, at) => REF11.type(tpl.id, one.key, one.kind === 'tick' ? true : 'Zq' + at)); const after = texts(tpl, P, 0);
      page.blanks.forEach((one, at) => { if (one.kind !== 'tick' && after.filter(text => text === 'Zq' + at).length !== 1) out.faults.push(tpl.n + ': blank ' + at + ' not drawn'); });
      if (after.length !== before.length + write.length) out.faults.push(tpl.n + ': other words changed'); write.forEach(one => { const set = SHEET_PAGES.fit(one, 'Zq1'); if (!set || set.size < 1.8) out.faults.push(tpl.n + ': no room to write'); });
      delete REF11.typed[tpl.id]; if (texts(tpl, P, 0).join('|') !== before.join('|')) out.faults.push(tpl.n + ': not emptied again');
    }
    // V11.8: an answer that is too long: how it begins on the form, all of it on a page at the end, and no page more when it is gone
    out.long = [];
    for (const n of [356, 368, 134, 131, 449, 903, 1024, 312]) for (const vals of [{}, { copies: 2 }, { pgEnlarge: '1.5' }, { page: 'A5', orient: 'landscape' }]) {
      const tpl = all.find(one => one.n === n), P = Object.assign({}, getPaperParams(tpl), vals), count = pageCount(tpl, P), at = count - 1, blanks = SHEET_PAGES.blanksOf(tpl, P, at).blanks.filter(one => one.kind !== 'tick').slice(0, 3); if (!blanks.length) continue;
      const words = Array.from({ length: 900 }, (_, nth) => 'w' + nth + 'x'), form = texts(tpl, P, at).length; blanks.forEach((one, nth) => REF11.type(tpl.id, one.key, nth === 1 ? 'Kurz' : words.map(word => word + nth).join(' ')));
      const now = pageCount(tpl, P), last = []; for (let page = count; page < now; page++) last.push(...texts(tpl, P, page)); const whole = ' ' + last.join(' ') + ' ', name = n + JSON.stringify(vals);
      if (now <= count) out.long.push(name + ': no page more'); blanks.forEach((one, nth) => { if (nth !== 1 && words.some(word => !whole.includes(' ' + word + nth + ' '))) out.long.push(name + ': words lost of blank ' + nth); }); if (/Kurz/.test(whole)) out.long.push(name + ': a short answer too');
      const shown = texts(tpl, P, at).join(' '); if (!shown.includes('w0x0') || !/… (more on page \\d+ )?\\(1\\)/.test(shown)) out.long.push(name + ': the form does not show how it begins');
      const [W, H] = pageDims(P); for (let page = count; page < now; page++) paperRecordPage(tpl, P, page).rec.ops.forEach(op => { if (op.t === 'text' && (op.y > H - 4 || op.x + pdfTextWidth(op.str) * op.size / 1000 > W - 4)) out.long.push(name + ': off the page'); });
      delete REF11.typed[tpl.id]; if (pageCount(tpl, P) !== count || texts(tpl, P, at).length !== form) out.long.push(name + ': not gone again');
    }
    // V11.8: what is drawn on a form is saved with it, comes back with it, and prints
    { const tpl = all.find(one => one.n === 356), P = getPaperParams(tpl), count = () => paperRecordPage(tpl, P, 0).rec.ops.length, bare = count(), line = { 0: [{ t: 'pen', c: '#111111', w: 0.8, pts: [[20, 20], [60, 25], [90, 22]] }] };
      putNotes(tpl.id, line); const inPrint = count() > bare, data = JSON.parse(JSON.stringify(FOLDER.pageData(tpl.id) || {})); putNotes(tpl.id, {}); const gone = count() === bare; FOLDER.takePage(data); out.drawn = inPrint && gone && !!data.drawn && count() > bare; putNotes(tpl.id, {}); delete REF11.typed[tpl.id]; }
    const tpl = all.find(one => one.n === 368), P = getPaperParams(tpl), page = SHEET_PAGES.blanksOf(tpl, P, 0); out.names = page.blanks.map(one => one.name).join('|'); out.text = SHEET_PAGES.plainText(page.ops, page, { [page.blanks.find(one => /name/.test(one.name)).key]: 'Maya', [page.blanks.find(one => one.kind === 'tick').key]: true }); return JSON.stringify(out);
  })()`));
  need('forms shown as they print: their blanks', got.faults.length === 0 && got.blanks > 500, got.faults.slice(0, 8).join('; '));
  need('an answer that is too long goes on to a page at the end', got.long.length === 0, [...new Set(got.long)].slice(0, 8).join('; '));
  need('a drawing on a form is saved, comes back and prints', got.drawn);
  need('a blank is named after the words before it', /Student’s name/.test(got.names) && /Date/.test(got.names), got.names);
  need('the copied text holds what was typed', /Student’s name: Maya/.test(got.text) && /take part\. \[x\]/.test(got.text), got.text.slice(0, 500));
  print(`Forms as web pages: ${got.all} sheets, ${got.sheets} looked at, ${got.blanks} blanks typed in, drawn and emptied`);
};
