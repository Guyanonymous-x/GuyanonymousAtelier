// Checks src/js/wordparts.js (the lessons on word parts): node tools/check-wordparts.js
// The shape of every row, words twice in one step, a part that is not in its word, choices that hold the right answer, made words whose pieces are on the cards.
const fs = require('fs'), path = require('path');
const text = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'wordparts.js'), 'utf8');
const [steps, formsOf] = new Function(text + '\nreturn [WORDPARTS, WORDPART_FORMS];')();
const faults = [], tell = (step, what) => faults.push(`${step.number}: ${what}`);
let parts = 0, words = 0;
steps.forEach(step => {
  const seen = new Set(), once = (word, where) => { const plain = word.toLowerCase(); if (seen.has(plain)) tell(step, `“${word}” twice (${where})`); seen.add(plain); };
  step.parts.forEach(([part, means, from, old, family]) => {
    parts++; if (!part || !means || !from || !Array.isArray(family)) tell(step, `${part}: something missing`);
    if (family.length !== 4) tell(step, `${part}: ${family.length} words, not 4`);
    if (step.number >= 1654 && !old) tell(step, `${part}: no old word`);
    const forms = formsOf(part);
    family.forEach(([word, what]) => { words++; once(word, part); if (!what) tell(step, `${word}: no meaning`); if (!forms.some(form => word.toLowerCase().includes(form))) tell(step, `${part} is not in “${word}”`); });
  });
  step.clues.forEach(([word, sentence, apart, means]) => { words++; once(word, 'clues'); if (!means || !apart.includes('+')) tell(step, `${word}: pieces or meaning missing`); if (!sentence.toLowerCase().includes(word.toLowerCase())) tell(step, `${word} is not in its sentence`); });
  const cards = new Set(step.pieces.map(one => one[0]));
  step.made.forEach(([word, apart, means]) => { if (!means) tell(step, `${word}: no meaning`); const own = apart.split(',')[0].split(' + '); own.forEach(piece => { if (!cards.has(piece) && ![...cards].some(card => card.startsWith(piece))) tell(step, `${word}: no card “${piece}”`); }); if (own.join('') !== word.toLowerCase() && !apart.includes(',')) tell(step, `${word}: ${own.join('')}`); });
  step.pieces.forEach(([piece]) => { if (!step.made.some(([, apart]) => apart.split(',')[0].split(' + ').some(one => piece.startsWith(one)))) tell(step, `card “${piece}” makes no word`); });
  step.alike.forEach(row => { if (row.length !== 3 || row.some(one => !one)) tell(step, `look-alike ${row[0]}`); });
  step.fill.forEach(([sentence, answer]) => { const choice = /\(([^()]+)\)$/.exec(sentence); if (!/\{\d+\}/.test(sentence) || !choice || !choice[1].split(', ').some(one => one === answer)) tell(step, `practice: ${sentence}`); });
  // the right answer is not always at the same place
  const first = step.fill.filter(([sentence, answer]) => new RegExp(`\\(${answer},`).test(sentence)).length; if (first < 2 || step.fill.length - first < 2) tell(step, `the right answer comes first ${first} times of ${step.fill.length}`);
});
if (/—|–/.test(text.replace(/\/\*[\s\S]*?\*\//g, ''))) faults.push('a dash in the texts');
console.log(faults.length ? faults.join('\n') : `no faults: ${steps.length} steps, ${parts} word parts, ${words} words`);
process.exit(faults.length ? 1 : 0);
