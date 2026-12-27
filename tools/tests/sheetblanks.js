// V11.5: what is typed in the blanks of a sheet shown as a web page is drawn on the printed sheet as it was typed, in every language; Spanish numbers have a decimal point
module.exports = ({ run, need, print }) => {
  const paper = id => run(`(() => { const tpl = TEMPLATES.find(one => one.id === '${id}'), P = Object.assign(templateDefaults(tpl), tpl.params.some(one => one.k === 'country') ? { country: 'other' } : {}); tpl.params.forEach(one => { if (one.t === 'bool' && /^(home|lines|cards|look|room|ask)$/.test(one.k)) P[one.k] = true; }); return Array.from({ length: pageCount(tpl, P) }, (_, i) => paperRecordPage(tpl, P, i).rec.ops.filter(op => op.t === 'text').map(op => op.str).join(' ')).join(' ').replace(/\\u2060/g, ''); })()`);
  const put = (id, kind, name, words) => run(`REF11.type('${id}', REF11.blankOf(...${JSON.stringify([].concat(kind, name))}), ${JSON.stringify(words)})`);
  const tight = text => text.replace(/\s+/g, ''), typed = 'Phone 3.5 colour color {30} **b** ~x 1,234', long = 'Name School '.repeat(40) + 'END';
  let count = 0;
  for (const lang of ['en', 'fr', 'es']) {
    run(`I18N.setLang('${lang}', true)`);
    for (const [kind, name, words] of [['field', 'Child protection where I live, phone:', typed], ['field', 'Our counsellor or safeguarding lead:', long], ['gap', ['Danger right now: {30}', 0], typed]]) {
      const id = 'ref-student-help-now', before = tight(paper(id)); put(id, kind, name, words); const after = tight(paper(id)); count++;
      need(`typed in a blank (${lang}, ${kind}): drawn as typed`, after.includes(tight(words)) && !before.includes(tight(words)), after.slice(0, 80)); put(id, kind, name, ''); need(`emptied again (${lang}, ${kind})`, tight(paper(id)) === before);
    }
  }
  need('what is typed is not in the autosave or a link', !run(`REF11.type('ref-student-help-now', 'lines|x', 'Zorvex'); JSON.stringify(settingsSnapshot())`).includes('Zorvex')); run(`openTyped({ 'ref-student-help-now': { 'lines|x': 'From a file', bad: { a: 1 } }, 'no-such-sheet': { b: 'x' } })`);
  need('what is typed comes back from a settings file', run(`JSON.stringify(REF11.typed['ref-student-help-now'])`) === '{"lines|x":"From a file"}' && run(`!REF11.typed['no-such-sheet']`), run(`JSON.stringify(REF11.typed['ref-student-help-now'])`)); run(`REF11.typed['ref-student-help-now'] = {}`);
  need('Spanish numbers: 3.5 and 1,234.5', run(`I18N.setLang('es', true); I18N.num(3.5) + ' ' + I18N.T('1,234.5 cm')`) === '3.5 1,234.5 cm', run(`I18N.num(3.5) + ' ' + I18N.T('1,234.5 cm')`));
  need('French numbers keep their comma', run(`I18N.setLang('fr', true); I18N.num(3.5)`) === '3,5'); run(`I18N.setLang('en', true)`);
  print(`Blanks of web pages: ${count} typed, drawn and emptied`);
};
