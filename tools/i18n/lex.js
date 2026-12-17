// Minimal JS lexer: returns string literals (with template placeholders as {1}, {2}...) and their lines.
'use strict';
function lexStrings(src) {
  const out = [];
  let i = 0, line = 1, lastSig = '';
  const n = src.length;
  const regexPrev = new Set(['', '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '%', '<', '>', '~', '^', 'return', 'typeof', 'case', 'in', 'of', '=>', 'else', 'void', 'delete', 'new']);
  function readQuoted(q) {
    let s = '', startLine = line; i++;
    while (i < n && src[i] !== q) {
      if (src[i] === '\\') { s += unesc(); continue; }
      if (src[i] === '\n') line++;
      s += src[i++];
    }
    i++;
    return { s, line: startLine };
  }
  function unesc() {
    const c = src[i + 1];
    i += 2;
    switch (c) {
      case 'n': return '\n'; case 't': return '\t'; case 'r': return '\r'; case 'b': return '\b'; case 'f': return '\f'; case 'v': return '\v'; case '0': return '\0';
      case 'x': { const h = src.substr(i, 2); i += 2; return String.fromCharCode(parseInt(h, 16)); }
      case 'u': {
        if (src[i] === '{') { const e = src.indexOf('}', i); const h = src.slice(i + 1, e); i = e + 1; return String.fromCodePoint(parseInt(h, 16)); }
        const h = src.substr(i, 4); i += 4; return String.fromCharCode(parseInt(h, 16));
      }
      case '\n': line++; return '';
      case '\r': if (src[i] === '\n') i++; line++; return '';
      default: return c;
    }
  }
  function readTemplate() {
    // returns {s, exprs:[source]}; nested templates in expressions are lexed too
    let s = '', startLine = line, k = 0; const exprs = [];
    i++;
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') { s += unesc(); continue; }
      if (src[i] === '$' && src[i + 1] === '{') {
        i += 2; const st = i; let depth = 1;
        // scan code until matching }
        while (i < n && depth) {
          const c = src[i];
          if (c === '{') { depth++; i++; }
          else if (c === '}') { depth--; i++; }
          else if (c === "'" || c === '"') { const r = readQuoted(c); out.push({ s: r.s, line: r.line, kind: 'q' }); }
          else if (c === '`') { const r = readTemplate(); out.push(r); }
          else if (c === '\n') { line++; i++; }
          else i++;
        }
        exprs.push(src.slice(st, i - 1));
        s += '{' + (++k) + '}';
        continue;
      }
      if (src[i] === '\n') line++;
      s += src[i++];
    }
    i++;
    return { s, line: startLine, kind: 't', exprs };
  }
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); const chunk = src.slice(i, e + 2); line += (chunk.match(/\n/g) || []).length; i = e + 2; continue; }
    if (c === "'" || c === '"') { const at = i; const r = readQuoted(c); r.kind = 'q'; r.at = at; out.push(r); lastSig = 'str'; continue; }
    if (c === '`') { const r = readTemplate(); out.push(r); lastSig = 'str'; continue; }
    if (c === '/' && regexPrev.has(lastSig)) {
      // regex literal
      i++; let inCls = false;
      while (i < n) {
        const d = src[i];
        if (d === '\\') { i += 2; continue; }
        if (d === '[') inCls = true; else if (d === ']') inCls = false;
        else if (d === '/' && !inCls) break;
        else if (d === '\n') break;
        i++;
      }
      i++; while (/[a-z]/i.test(src[i] || '')) i++;
      lastSig = 're'; continue;
    }
    if (/[A-Za-z_$]/.test(c)) { let w = ''; while (i < n && /[\w$]/.test(src[i])) w += src[i++]; lastSig = w; continue; }
    if (/[0-9]/.test(c)) { while (i < n && /[\w.]/.test(src[i])) i++; lastSig = 'num'; continue; }
    if (c === '=' && src[i + 1] === '>') { lastSig = '=>'; i += 2; continue; }
    if (c === ')' || c === ']') { lastSig = c; i++; continue; }
    lastSig = c; i++;
  }
  return out;
}
module.exports = { lexStrings };
