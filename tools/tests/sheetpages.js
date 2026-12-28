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
    const tpl = all.find(one => one.n === 368), P = getPaperParams(tpl), page = SHEET_PAGES.blanksOf(tpl, P, 0); out.names = page.blanks.map(one => one.name).join('|'); out.text = SHEET_PAGES.plainText(page.ops, page, { [page.blanks.find(one => /name/.test(one.name)).key]: 'Maya', [page.blanks.find(one => one.kind === 'tick').key]: true }); return JSON.stringify(out);
  })()`));
  need('forms shown as they print: their blanks', got.faults.length === 0 && got.blanks > 500, got.faults.slice(0, 8).join('; '));
  need('a blank is named after the words before it', /Student’s name/.test(got.names) && /Date/.test(got.names), got.names);
  need('the copied text holds what was typed', /Student’s name: Maya/.test(got.text) && /take part\. \[x\]/.test(got.text), got.text.slice(0, 500));
  print(`Forms as web pages: ${got.all} sheets, ${got.sheets} looked at, ${got.blanks} blanks typed in, drawn and emptied`);
};
