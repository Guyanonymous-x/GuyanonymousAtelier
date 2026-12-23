/**
 * hack-your-brain.html keeps its text in a small layout language: a mark at the start of a line says what the line is.
 * The marks are read by the model and must stay as they are, so the text is not translated whole. This lists its pieces,
 * cut and written just as the model's readBlocks() has them when it translates each one.
 */
const curl = words => words.replace(/(^|[\s(*])"/g, '$1“').replace(/"/g, '”').replace(/(\w)'/g, '$1’').replace(/'/g, '‘').replace(/\.\.\./g, '…');
module.exports = html => {
  const at = html.indexOf('const TEXTS={'), end = html.indexOf('\n};', at), out = new Set();
  const add = words => { const s = String(words || '').trim(); if (/\p{L}/u.test(s)) out.add(s); };
  const cells = words => words.split('|').forEach(add);
  for (const [, text] of html.slice(at, end).matchAll(/`([^`]*)`/g)) for (const raw of text.split('\n')) {
    const row = curl(raw.trim()); let m; if (!row) continue;
    if ((m = /^@(\w+)\s*(.*)$/.exec(row))) { if (m[1] !== 'unit') add(m[2]); continue; }
    if (row.includes('=') && !/^(::|\|)/.test(row)) row.split('=').forEach(add); // the names and texts of the cards
    if ((m = /^(?:# |>> |- |\[1\] |\d+\. |(?:Goal|Need|Close|Chat|Adapt): )(.*)$/.exec(row))) add(m[1]);
    else if (row.startsWith('? ')) { add(row.slice(2)); add(row.slice(2).replace(/\s*\([^)]*\)\.?/g, '')); }
    else if (row.startsWith('__ ')) continue;
    else if (row.startsWith('[[')) add(row.slice(2).split('|')[1]);
    else if (row.startsWith('[] ') || row.startsWith('%% ')) cells(row.slice(3));
    else if (row.startsWith('|')) cells(row.replace(/^\|[=|]?/, '').replace(/\|\|\s*(0|\d+ x \d+)$/, ''));
    else if ((m = /^:: (\w+)\s*(.*)$/.exec(row))) { if (m[1] === 'pics') m[2].split('|').forEach(one => add(one.split('=')[1])); else m[2].split(/[|=]/).forEach(add); }
    else add(row);
  }
  return [...out];
};
