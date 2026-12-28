    /**
     * V10: sheets that began as working models (web pages that draw in millimetres on Letter paper).
     * tools/models/convert.js turns a model into a mod-*.js file: its controls become settings, its own drawing code stays
     * as it was, and its words are handed to TX. MODEL10 gives that code what it had in the browser: a drawing kit, and a
     * small stand-in for its panel of controls. A model builds all its pages at once; they are kept until a setting changes.
     */
    // a teacher's own pictures: kept in memory under a made-up name, never saved, sent or put in a link
    const PHOTO10 = (() => {
      const kept = new Map();
      const read = (file, done) => { const url = URL.createObjectURL(file), img = new Image(); img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); const id = 'photo-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); kept.set(id, c); done(id); }; img.onerror = () => { URL.revokeObjectURL(url); done(''); }; img.src = url; };
      return { get: id => kept.get(id) || null, set: (id, c) => kept.set(id, c), read };
    })();
    function pPhoto(k, label) { return { k, label, type: 'photo', def: '' }; }
    const MODEL10 = (() => {
      // i18n-skip-start
      // ---- the stand-in for the panel of controls: enough of the page's objects for the models ----
      const VOID = new Set(['input', 'br', 'hr', 'img', 'rect', 'path', 'circle']);
      const plain = s => String(s).replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': '\'' }[k]));
      class Node10 {
        constructor(tag, at) { this.tag = tag; this.at = at || {}; this.kids = []; this.parentElement = null; this.on = {}; this.style = {}; this.words = ''; this._v = null; this._c = null; this._hid = 'hidden' in this.at; this._off = 'disabled' in this.at; this.files = []; }
        get id() { return this.at.id || ''; } get type() { return this.at.type || (this.tag === 'input' ? 'text' : this.tag); } get name() { return this.at.name || ''; } get className() { return this.at.class || ''; } get tagName() { return this.tag.toUpperCase(); }
        get dataset() { const d = {}, at = this.at; Object.keys(at).forEach(k => { if (k.startsWith('data-')) d[k.slice(5).replace(/-(\w)/g, (m, c) => c.toUpperCase())] = at[k]; }); return new Proxy(d, { set(o, k, v) { o[k] = String(v); at['data-' + k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())] = String(v); return true; } }); }
        get parentNode() { return this.parentElement; }
        get nextSibling() { const p = this.parentElement; return p ? { get data() { return p.words; }, set data(v) { p.words = String(v); } } : null; } // the words beside a tick box
        get classList() { const has = c => this.className.split(' ').includes(c); return { contains: has, add: c => { if (!has(c)) this.at.class = (this.className + ' ' + c).trim(); }, remove: c => { this.at.class = this.className.split(' ').filter(x => x !== c).join(' '); }, toggle: (c, on) => { this.at.class = this.className.split(' ').filter(x => x !== c).concat(on == null ? !has(c) : on ? [c] : []).join(' '); } }; }
        get hidden() { return this._hid; } set hidden(v) { this._hid = !!v; } get disabled() { return this._off; } set disabled(v) { this._off = !!v; }
        get all() { return this.kids.flatMap(k => [k].concat(k.all)); } get children() { return this.kids; } get firstElementChild() { return this.kids[0] || null; } get firstChild() { return this.kids[0] || null; } get lastElementChild() { return this.kids[this.kids.length - 1] || null; }
        get options() { return this.all.filter(k => k.tag === 'option'); }
        get selectedOptions() { const v = this.value; return this.options.filter(o => o.value === v).slice(0, 1); } get selectedIndex() { const v = this.value; return this.options.findIndex(o => o.value === v); } set selectedIndex(i) { const o = this.options[i]; this._v = o ? o.value : ''; }
        get value() {
          if (this.tag === 'option') return this.at.value != null ? this.at.value : this.textContent;
          if (this.tag === 'select') { const o = this.options; if (this._v != null && o.some(x => x.value === this._v)) return this._v; const s = o.filter(x => 'selected' in x.at).pop() || o[0]; return s ? s.value : ''; }
          if (this._v != null) return this._v; if (this.tag === 'textarea') return this.textContent; return this.at.value != null ? this.at.value : this.type === 'checkbox' || this.type === 'radio' ? 'on' : '';
        }
        set value(v) { v = String(v == null ? '' : v); this._v = this.type === 'number' && v.trim() && isNaN(+v) ? '' : v; }
        get min() { return this.at.min == null ? '' : String(this.at.min); } set min(v) { this.at.min = String(v); } set max(v) { this.at.max = String(v); } get max() { return this.at.max == null ? '' : String(this.at.max); }
        get valueAsNumber() { return parseFloat(this.value); }
        get checked() { return this._c == null ? 'checked' in this.at : this._c; } set checked(v) { this._c = !!v; if (v && this.type === 'radio') this.root.all.forEach(k => { if (k !== this && k.type === 'radio' && k.name === this.name) k._c = false; }); }
        get root() { let n = this; while (n.parentElement) n = n.parentElement; return n; }
        get textContent() { return this.words + this.kids.map(k => k.textContent).join(''); } set textContent(v) { this.kids = []; this.words = String(v == null ? '' : v); }
        get innerHTML() { return this._html || ''; } set innerHTML(v) { this._html = String(v); if (this.at.id === 'pages') return; this.kids = []; this.words = ''; read10(this, this._html); }
        insertAdjacentHTML(where, v) { if (this.at.id === 'pages') this._html = (this._html || '') + v; else if (where === 'beforeend') read10(this, v); }
        get source() { return `<${this.tag}${Object.keys(this.at).map(k => ` ${k}="${this.at[k]}"`).join('')}>${this.words}${this.kids.map(k => k.source).join('')}</${this.tag}>`; } getBBox() { return SK.extent(this.source); }
        getAttribute(k) { return this.at[k] == null ? null : this.at[k]; } setAttribute(k, v) { this.at[k] = String(v); if (k === 'hidden') this._hid = true; } removeAttribute(k) { delete this.at[k]; if (k === 'hidden') this._hid = false; } hasAttribute(k) { return this.at[k] != null; }
        addEventListener(k, f) { (this.on[k] = this.on[k] || []).push(f); } removeEventListener() {} focus() {} blur() {} click() { this.fire('click'); } append(...n) { n.forEach(x => { if (x instanceof Node10) { x.parentElement = this; this.kids.push(x); } else this.words += x; }); } appendChild(x) { this.append(x); return x; } remove() { const p = this.parentElement; if (p) p.kids = p.kids.filter(k => k !== this); }
        fire(k) { const e = { target: this, currentTarget: this, type: k, preventDefault() {}, stopPropagation() {} }; for (let n = this; n; n = n.parentElement) { (n.on[k] || []).forEach(f => f.call(n, e)); if (typeof n['on' + k] === 'function') n['on' + k](e); } }
        dispatchEvent(e) { this.fire(e.type || e); return true; }
        matches(sel) { return sel.split(',').some(s => fits10(this, s.trim().split(/\s+/))); } closest(sel) { for (let n = this; n; n = n.parentElement) if (n.matches(sel)) return n; return null; }
        querySelectorAll(sel) { return this.all.filter(k => k.matches(sel)); } querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
      }
      // the printed pages: kept as text, and read only when a model looks into one (to print both versions, it takes the pages of each in turn)
      class Sheet10 extends Node10 {
        constructor(at, inner) { super('section', at); this._html = inner; this._read = false; }
        look() { if (!this._read) { this._read = true; this.kids = []; this.words = ''; read10(this, this._html); } return this; }
        get all() { return this.look().kids.flatMap(k => [k].concat(k.all)); } get textContent() { return plain(this._html.replace(/<[^>]*>/g, '')); } set textContent(v) { this._html = String(v); this._read = false; }
        get innerHTML() { return this._html; } set innerHTML(v) { this._html = String(v); this._read = false; }
        get outerHTML() { return `<section${Object.keys(this.at).map(k => ` ${k}="${this.at[k]}"`).join('')}>${this._html}</section>`; }
      }
      class Pages10 extends Node10 {
        get sheets() { if (this._of !== this._html) { this._of = this._html; this._s = [...(this._html || '').matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)].map(m => { const at = {}; m[1].replace(/([\w-]+)="([^"]*)"/g, (all, k, v) => { at[k] = v; return all; }); const n = new Sheet10(at, m[2]); n.parentElement = this; return n; }); } return this._s; }
        get children() { return this.sheets; } get firstElementChild() { return this.sheets[0] || null; } get lastElementChild() { return this.sheets[this.sheets.length - 1] || null; } get all() { return []; }
        replaceChildren(...n) { this.innerHTML = n.map(x => x.outerHTML).join(''); }
      }
      // a path that is only measured: its length, the point at a length, and its box
      class Shape10 extends Node10 {
        get points() { const d = this.at.d || ''; if (this._d !== d) { this._d = d; this._p = KIT.path(d, (x, y) => [x, y]).filter(r => r.length > 1); } return this._p; }
        getTotalLength() { return this.points.reduce((t, r) => t + r.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0), 0); }
        getPointAtLength(at) { let last = [0, 0]; for (const r of this.points) for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (at <= l && l) return { x: a[0] + (b[0] - a[0]) * Math.max(0, at) / l, y: a[1] + (b[1] - a[1]) * Math.max(0, at) / l }; at -= l; last = b; } return { x: last[0], y: last[1] }; }
        getBBox() { const all = this.points.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys); return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y }; }
      }
      function one10(n, s) {
        const m = /^([a-z][\w-]*|\*)?/i.exec(s); if (m[1] && m[1] !== '*' && m[1] !== n.tag) return false; let rest = s.slice(m[0].length), q;
        while (rest) {
          if ((q = /^#([\w-]+)/.exec(rest))) { if (n.id !== q[1]) return false; } else if ((q = /^\.([\w-]+)/.exec(rest))) { if (!n.classList.contains(q[1])) return false; }
          else if ((q = /^\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/.exec(rest))) { if (n.at[q[1]] == null || (q[2] != null && n.at[q[1]] !== q[2])) return false; }
          else if ((q = /^:checked/.exec(rest))) { if (!n.checked) return false; } else if ((q = /^:not\(([^)]*)\)/.exec(rest))) { if (one10(n, q[1])) return false; } else return false;
          rest = rest.slice(q[0].length);
        }
        return true;
      }
      function fits10(n, parts) { if (!one10(n, parts[parts.length - 1])) return false; let i = parts.length - 2; for (let p = n.parentElement; p && i >= 0; p = p.parentElement) if (one10(p, parts[i])) i--; return i < 0; }
      function read10(root, html) {
        const stack = [root]; let m; const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
        while ((m = re.exec(html))) {
          const top = stack[stack.length - 1]; if (m[4] != null) { top.words += plain(m[4]); continue; } if (!m[2]) continue; const tag = m[2].toLowerCase();
          if (m[1]) { for (let i = stack.length - 1; i > 0; i--) if (stack[i].tag === tag) { stack.length = i; break; } continue; }
          if (tag === 'option' && top.tag === 'option') stack.pop();
          const at = {}; m[3].replace(/([\w:-]+)(?:=("([^"]*)"|'([^']*)'|[^\s"'>]+))?/g, (all, k, v, a, b) => { at[k] = v == null ? '' : plain(a != null ? a : b != null ? b : v); return all; });
          const n = new (at.id === 'pages' ? Pages10 : Node10)(tag, at); n.parentElement = stack[stack.length - 1]; n.parentElement.kids.push(n); if (!VOID.has(tag) && !/\/$/.test(m[3])) stack.push(n);
        }
        return root;
      }
      // ---- the models' drawing kit: the same names and pieces, measured with the letters the Atelier prints ----
      const PW = 215.9, PH = 279.4, LEFT = 20, RIGHT = 201, WIDE = RIGHT - LEFT, MID = (LEFT + RIGHT) / 2, INK = '#1b2a41', GREY = '#8a96a8', PALE = '#e4ebf4', FACE = 'Atelier', NOTE = '#55627a';
      const num = v => +(+v).toFixed(2), bold = w => (w === 'bold' || +w >= 600);
      const safe = s => String(s).replace(/[\u200b\u2060]/g, '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
      const wideOf = (s, size, w) => KIT.tw(String(s).replace(/\u2060/g, ''), size, bold(w || 400));
      const GLUE = /(:\*\* ?|\*\*[.,:;]? ?|,? (?:and|or) |, |; |: | {2,}|\s*[•·+=]\s*|[.:;,!?]$)/;
      // a word may mean something else on one sheet (the wing of a bee, not of a stage): the translation filed under "word|sheet" comes first there
      let mine = ''; const own10 = s => (mine && I18N.cur !== 'en' && I18N.has(s + '|' + mine) ? s + '|' + mine : s), has10 = s => I18N.has(own10(s)), say10 = (s, ...a) => given(held(TX(own10(s), ...a)));
      // what this sheet has translated already, so that a word is never translated twice (« Place » is an order in French and « Lieu » the English word place)
      let gave = new Set(); const given = s => { if (I18N.cur !== 'en' && typeof s === 'string') gave.add(s); return s; };
      // Numbers of these sheets. Latin American Spanish writes them as English does. French has a decimal comma, a space between the
      // thousands and the dollar sign at the end. A number is turned once: \u2060, never drawn, follows a comma that is a decimal comma already.
      const held = s => (I18N.cur === 'fr' && typeof s === 'string' ? s.replace(/(\d),(?=\d)/g, '$1,\u2060').replace(/\u2060\u2060+/g, '\u2060') : s);
      const number10 = (s, l) => (l !== 'fr' ? s : s.replace(/(^|[^\w.,\u2060])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?![\w]|\.\d)/g, (m, before, whole, part) => before + whole.replace(/,/g, '\u00a0') + (part ? ',\u2060' + part.slice(1) : '')).replace(/([+−–-]?)\$ ?(\d+(?:[,.\u00a0\u202f\u2060]+\d+)*)/g, '$1$2\u00a0$$').replace(/([\p{L}\d)»%*]):(?=[ \n]|\*\*|$)/gu, '$1\u00a0:'));
      const own10n = fn => I18N.withNumbers(number10, () => { const was = Number.prototype.toLocaleString; if (I18N.cur === 'fr') Number.prototype.toLocaleString = function (...a) { return held(was.apply(this, a)); }; try { return fn(); } finally { Number.prototype.toLocaleString = was; } });
      const listed10 = s => { // words the model also uses as keys, alone or as a list of nothing but such words
        if (typeof s !== 'string' || I18N.cur === 'en' || !/\p{L}/u.test(s)) return s; if (has10(s)) return say10(s); const lead = /^\*\*([^*]+?)([.:;,]?)\*\*( *)([^*]*)$/.exec(s); if (lead) return `**${has10(lead[1]) ? say10(lead[1]) : lead[1]}${lead[2]}**${lead[3]}${listed10(lead[4])}`; // a list with a bold name in front
        const many = /^([\d.,½¼¾\s]+\s)(\p{L}.*)$/u.exec(s); if (many && has10(many[2])) return many[1] + say10(many[2]); // 16 flowers
        const p = s.split(GLUE); if (p.length < 2) return s;
        const known = x => has10(x) || has10(x.trim()), words = p.filter((x, i) => !(i % 2) && /\p{L}/u.test(x)); if (!words.some(known) || !words.every(x => known(x) || gave.has(x.trim()) || x.trim().split(' ').length < 5)) return s;
        return p.map((x, i) => (i % 2 ? (/^,? (and|or) $/.test(x) ? ' ' + say10(x.replace(/[, ]/g, '')) + ' ' : x) : has10(x) ? say10(x) : /\p{L}/u.test(x) ? x.replace(x.trim(), say10(x.trim())) : x)).join('');
      };
      // the short name of a month or a day, from its full name in the page's language: juil. and not jui, which would also be June
      const shorts = {}, short10 = s => {
        const w = String(s), end = /\u2060/.test(w) ? '\u2060' : ''; if (I18N.cur === 'en') return w.slice(0, 3) + end; const l = I18N.cur;
        if (!shorts[l]) { const at = { fr: 'fr-CA', es: 'es-419' }[l], put = (o, d) => { shorts[l][new Intl.DateTimeFormat(at, Object.assign({ timeZone: 'UTC' }, Object.fromEntries([[o, 'long']]))).format(d).toLowerCase()] = new Intl.DateTimeFormat(at, Object.assign({ timeZone: 'UTC' }, Object.fromEntries([[o, 'short']]))).format(d); }; shorts[l] = {}; for (let m = 0; m < 12; m++) put('month', new Date(Date.UTC(2026, m, 15))); for (let d = 0; d < 7; d++) put('weekday', new Date(Date.UTC(2026, 0, 4 + d))); }
        return (shorts[l][w.replace(/\u2060/g, '').toLowerCase()] || w.slice(0, 3)) + end;
      };
      // the braille dots of a letter with an accent, in French or Spanish braille
      const DOTS = { fr: { 'é': '123456', 'è': '2346', 'ê': '126', 'ë': '1246', 'à': '12356', 'â': '16', 'ç': '12346', 'î': '146', 'ï': '12456', 'ô': '1456', 'ù': '23456', 'û': '156', 'ü': '1256', 'œ': '246', '’': '3', "'": '3', '-': '36' }, es: { 'á': '12356', 'é': '2346', 'í': '34', 'ó': '346', 'ú': '23456', 'ü': '1256', 'ñ': '12456', '-': '36' }, en: { '-': '36', '’': '3', "'": '3' } };
      const dots10 = c => (DOTS[I18N.cur] || DOTS.en)[c] || '';
      const TX10 = (s, ...a) => say10(s, ...a.map(listed10));
      const shown = s => { if (s && s.typed != null) return s.typed; s = String(s); if (I18N.cur !== 'en' && gave.has(s)) return s; return I18N.cur === 'en' || !/\p{L}/u.test(s) || has10(s) ? say10(s) : given(number10(listed10(s), I18N.cur)); }; // the words are in the page's language already, but for those the model also uses as keys; numbers take its decimal sign
      const say = (s, ...rest) => raw10(shown(s), ...rest);
      const said = (s, ...rest) => (I18N.cur === 'en' ? say : raw10)(s, ...rest); // one word of a text that is in the page's language already: la main is not "main"
      const raw10 = (s, x, y, size, w, anchor, fill) => `<text x="${num(x)}" y="${num(y)}" font-size="${num(size == null ? 4.8 : size)}" font-weight="${w || 400}" text-anchor="${anchor || 'start'}" fill="${fill || INK}">${safe(s)}</text>`;
      const draw1 = (d, w, fill, extra) => `<path d="${d}" fill="${fill || 'none'}" stroke="${INK}" stroke-width="${w == null ? 0.45 : w}" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>`;
      const line = (x1, y1, x2, y2, w, colour, dash) => `<path d="M${num(x1)} ${num(y1)}L${num(x2)} ${num(y2)}" stroke="${colour || INK}" stroke-width="${w == null ? 0.3 : w}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
      const box = (x, y, w, h, fill, r) => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="${r == null ? 2 : r}" fill="${fill || 'none'}" stroke="${INK}" stroke-width=".4"/>`;
      const round = (x, y, r, fill, w) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" fill="${fill || 'none'}" stroke="${INK}" stroke-width="${w == null ? 0.4 : w}"/>`;
      const place = (x, y, body, s, turn) => `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(turn || 0)}) scale(${s == null ? 1 : s})">${body}</g>`;
      const fitSize = (s, most, wide, w) => Math.min(most, most * wide / Math.max(0.01, wideOf(shown(s), most, w == null ? 700 : w))); // measured in the language it is drawn in
      const lines = (x, y, wide, many, step) => Array.from({ length: many }, (_, i) => line(x, y + i * (step || 9), x + wide, y + i * (step || 9), 0.25, GREY)).join('');
      function flow(words, x, y, wide, size, weight, lead) {
        size = size || 4.8; weight = weight || 400; lead = lead || 1.42; let heavy = false;
        const tokens = shown(words).split(/[ \n\t]+/).filter(Boolean).map(word => { const parts = []; word.split(/(\*\*|\{[\d.]+\})/).filter(Boolean).forEach(p => { if (p === '**') heavy = !heavy; else if (/^\{[\d.]+\}$/.test(p)) parts.push({ blank: +p.slice(1, -1) }); else parts.push({ words: p.replace(/~(?!\u2060)/g, '\u00a0'), weight: heavy ? 700 : weight }); }); return parts; }).filter(p => p.length);
        const own = parts => parts.reduce((t, p) => t + (p.blank || wideOf(p.words, size, p.weight)), 0), space = wideOf('n n', size) - wideOf('nn', size), rows = [[]]; let used = 0;
        tokens.forEach(parts => { const w = own(parts); if (used && used + space + w > wide + 0.01) { rows.push([]); used = 0; } rows[rows.length - 1].push({ parts, atX: used ? used + space : 0 }); used = (used ? used + space : 0) + w; });
        let body = ''; rows.forEach((row, i) => { const base = y + i * size * lead; row.forEach(q => { let here = x + q.atX; q.parts.forEach(p => { if (p.blank) { body += line(here, base + 0.9, here + p.blank, base + 0.9, 0.35); here += p.blank; } else { body += raw10(/\p{L}/u.test(p.words) || I18N.cur !== 'en' ? p.words : TX(p.words), here, base, size, p.weight).replace(/^<text/, m => m + (I18N.cur === 'en' ? '' : ' data-flow="1"')); here += wideOf(p.words, size, p.weight); } }); }); });
        return { body, end: y + rows.length * size * lead, rows: rows.length };
      }
      class Page {
        constructor(title, o) {
          o = o || {}; this.body = ''; this.size = o.size || 4.8; this.y = 24; this.right = RIGHT; this.left = LEFT;
          if (o.name !== false) { const s = TX('Name:'), w = Math.max(13, wideOf(s, 4) + 2); this.body += say(s, 118, 14, 4) + line(118 + w, 15, RIGHT, 15); }
          if (title) { this.body += say(title, LEFT, 27, fitSize(title, 8.6, WIDE), 700); this.y = 38; }
        }
        add(body) { this.body += body; return this; }
        gap(v) { this.y += v; return this; }
        text(words, o) { o = o || {}; const x = this.left + (o.in || 0), p = flow(words, x, this.y, o.wide || this.right - x, o.size || this.size, o.weight || 400); this.body += p.body; this.y = p.end + (o.after != null ? o.after : this.after != null ? this.after : 2.2); return this; }
        head(words, size) { size = size || 5.8; this.y += 1.5; this.body += say(words, this.left, this.y, Math.min(size, fitSize(words, size, this.right - this.left)), 700); this.y += size * 1.35; return this; }
        ask(n, words, o) { o = o || {}; this.body += say(n + '.', this.left + (o.in || 0), this.y, o.size || this.size, 600); return this.text(words, Object.assign({}, o, { in: (o.in || 0) + 8 })); }
        dot(words, o) { o = o || {}; this.body += `<circle cx="${num(this.left + (o.in || 0) + 2)}" cy="${num(this.y - 1.5)}" r=".7" fill="${INK}"/>`; return this.text(words, Object.assign({}, o, { in: (o.in || 0) + 6 })); }
        space(tall, label) { this.body += box(this.left, this.y - 3, this.right - this.left, tall) + (label ? say(label, this.left + 3, this.y + 2.5, 4, 400, 'start', NOTE) : ''); this.y += tall + 5; return this; }
        rows(many, step) { step = step || 9; this.y += step - 5; this.body += lines(this.left, this.y, this.right - this.left, many, step); this.y += (many - 1) * step + 7; return this; }
        rule() { this.body += line(LEFT, this.y - 2, RIGHT, this.y - 2, 0.35); this.y += 6; return this; }
        html(n) { const tall = +(PH + (this.more || 0)).toFixed(2); return `<section class="page"><svg viewBox="0 0 ${PW} ${tall}">${this.body}${n ? say(n, PW / 2, tall - 8, 3.8, 400, 'middle', NOTE) : ''}</svg></section>`; }   // more: a poster that fills taller paper
      }
      function table(page, heads, rowsOf, shares, tall, size) {
        tall = tall || 9; size = size || 4.4; const total = shares.reduce((t, v) => t + v, 0), wide = page.right - page.left, at = [page.left]; shares.forEach(v => at.push(at[at.length - 1] + wide * v / total));
        const all = heads ? [heads].concat(rowsOf) : rowsOf, top = page.y - 4; if (heads) page.body += `<rect x="${page.left}" y="${num(top)}" width="${num(wide)}" height="${tall}" fill="${PALE}"/>`;
        all.forEach((row, i) => row.forEach((s, c) => { const w = heads && !i ? 700 : 400; if (s) page.body += say(s, at[c] + 2.2, top + i * tall + tall / 2 + size * 0.35, fitSize(s, size, at[c + 1] - at[c] - 4, w), w); }));
        for (let i = 0; i <= all.length; i++) page.body += line(page.left, top + i * tall, page.right, top + i * tall, 0.35); at.forEach(x => { page.body += line(x, top, x, top + all.length * tall, 0.35); }); page.y = top + all.length * tall + 9;
      }
      function chance(start) { // the models' own row of random numbers, so that a sheet has the questions it was checked with
        let state = (start * 2654435761 + 12345) >>> 0; const next = () => { state = (state + 0x6D2B79F5) >>> 0; let mix = Math.imul(state ^ state >>> 15, 1 | state); mix ^= mix + Math.imul(mix ^ mix >>> 7, 61 | mix); return ((mix ^ mix >>> 14) >>> 0) / 4294967296; };
        return { next, pick: list => list[Math.floor(next() * list.length)], some: (list, many) => { const rest = [...list], out = []; while (out.length < many && rest.length) out.push(rest.splice(Math.floor(next() * rest.length), 1)[0]); return out; }, whole: (low, high) => low + Math.floor(next() * (high - low + 1)) };
      }
      const penOf = () => { const p = { font: '400 10px x', measureText(s) { const m = /(?:^|\s)(bold|\d{3})?\s*([\d.]+)px/.exec(this.font) || [0, 400, 10]; const w = wideOf(s, +m[2], m[1] || 400), z = +m[2]; return { width: w, actualBoundingBoxAscent: z * 0.72, actualBoundingBoxDescent: z * 0.21, actualBoundingBoxLeft: 0, actualBoundingBoxRight: w }; } }; return p; };
      // a date in the page's language: December 22, 2026; 22 décembre 2026; 22 de diciembre de 2026. Without a year: Dec 22, 22 déc., 22 dic
      const dated = (month, date, year) => { month = shown(month); const low = month.toLowerCase(); return given(I18N.cur === 'fr' ? `${+date === 1 ? '1er' : date} ${low}${year ? ' ' + year : ''}` : I18N.cur === 'es' ? (year ? `${date} de ${low} de ${year}` : `${date} ${low}`) : `${month} ${date}${year ? ', ' + year : ''}`); };
      // French and Spanish words that find a picture for a typed line; tried after the names of the pictures and the English words, accents left out
      const PICWORDS10 = {fr:{alarm:'alarme|incendie|feu',wash:'laver|savon',teeth:'dents?',toilet:'toilettes?|salle de bain',bus:'autobus',car:'voiture|auto',wheelchair:'fauteuil roulant',house:'maison',apple:'pomme|diner',snack:'collation|gouter|biscuits?',eat:'manger|souper|dejeuner|repas',water:'eau',drink:'boire|jus',book:'lire|lecture|livres?|histoire|conte|bibliotheque',pencil:'ecrire|ecriture|crayon|journal|epeler',numbers:'nombres?|compter|calcul',music:'chanter|chanson|chant',flask:'sciences?|experience',brush:'arts?|peindre|peinture|bricolage|dessin|dessiner|colorier',tablet:'tablette',computer:'ordinateur|ecran|film',playground:'recreation|parc|glissade',pool:'nager|natation|piscine',ball:'gymnase|gym|education physique|ballon',walk:'marcher|marche|promenade',run:'courir|course',dance:'danser?',sun:'dehors|exterieur|sortie|soleil',blocks:'blocs?|construire|construction',puzzle:'casse-tete',game:'jeux?|jouer',toy:'jouets?|ourson',bubbles:'bulles?',coat:'manteau',boots:'bottes?',hat:'tuque|chapeau',shoes:'souliers?|chaussures?',backpack:'sac',line:'en rang|file',handup:'lever la main',listen:'ecouter?',look:'regarder?',quiet:'silence|calme|chuchoter',loud:'bruit|fort',headphones:'ecouteurs',breathe:'respirer?',break:'pause|repos|chaise',wait:'attendre|attends',sleep:'dormir|sieste|dodo|lit',bath:'bain|douche',doctor:'medecin|docteur|infirmiere?|dentiste|hopital|clinique',teacher:'enseignante?|professeure?|suppleante?',family:'famille|parents?|maman|papa',friend:'amie?s?|partenaire|equipe|groupe',people:'cercle|tapis|reunion|assemblee|visiteurs?',dog:'chien|chiot',cat:'chat|chaton',store:'magasin|epicerie',school:'ecole|classe',door:'porte|partir|sortir',rain:'pluie',snow:'neige|hiver',cake:'anniversaire|fete|gateau',gift:'cadeau',phone:'telephone|appeler',light:'lumiere',clock:'heure|minutes?|temps|horloge',calendar:'aujourd.hui|demain|jour|semaine',happy:'content|contente|heureux|heureuse|fiere?',sad:'triste',scared:'peur|inquiete?|nerveux|nerveuse',calm:'calme',thanks:'merci|gentil|gentille',stop:'arreter?|arret',help:'aide|aider|demander',sit:'s.asseoir|assise?',stand:'debout',talk:'parler|dire',finished:'fini|termine|fin'},es:{alarm:'alarma|incendio|fuego',wash:'lavar|lavarse|jabon',teeth:'dientes?',toilet:'bano',bus:'autobus|camion',car:'carro|coche|auto',wheelchair:'silla de ruedas',house:'casa',apple:'manzana|almuerzo',snack:'refrigerio|merienda|galletas?',eat:'comer|cena|desayuno|comida',water:'agua',drink:'beber|tomar|jugo',book:'leer|lectura|libros?|cuento|historia|biblioteca',pencil:'escribir|escritura|lapiz|diario|deletrear',numbers:'numeros?|contar|matematicas',music:'cantar|cancion|canto',flask:'ciencias?|experimento',brush:'arte|pintar|pintura|manualidades|dibujar|dibujo|colorear',tablet:'tableta',computer:'computadora|pantalla|pelicula',playground:'recreo|parque|resbaladilla',pool:'nadar|natacion|piscina|alberca',ball:'gimnasio|deportes?|pelota|educacion fisica',walk:'caminar|caminata|paseo',run:'correr|carrera',dance:'bailar|baile',sun:'afuera|salida|excursion|sol',blocks:'bloques?|construir',puzzle:'rompecabezas',game:'juegos?|jugar',toy:'juguetes?|osito',bubbles:'burbujas?',coat:'abrigo|chaqueta',boots:'botas?',hat:'gorro|sombrero',shoes:'zapatos?',backpack:'mochila|bolsa',line:'fila|formarse',handup:'levantar la mano',listen:'escuchar?',look:'mirar?|ver',quiet:'silencio|susurrar',loud:'ruido|fuerte',headphones:'audifonos',breathe:'respirar?',break:'descanso|pausa|silla',wait:'esperar?',sleep:'dormir|siesta|cama',bath:'banarse|ducha',doctor:'medico|medica|doctora?|enfermer[oa]|dentista|hospital|clinica',teacher:'maestr[oa]|profesora?|suplente',family:'familia|padres|mama|papa',friend:'amig[oa]s?|companer[oa]s?|grupo|equipo',people:'circulo|alfombra|reunion|asamblea|visitas?',dog:'perro|cachorro',cat:'gato|gatito',store:'tienda|mercado',school:'escuela|clase',door:'puerta|salir|irse',rain:'lluvia',snow:'nieve|invierno',cake:'cumpleanos|fiesta|pastel',gift:'regalo',phone:'telefono|llamar',light:'luz',clock:'hora|minutos?|tiempo|reloj',calendar:'hoy|manana|dia|semana',happy:'feliz|content[oa]|orgullos[oa]',sad:'triste',scared:'miedo|asustad[oa]|preocupad[oa]|nervios[oa]',calm:'calma|tranquil[oa]',thanks:'gracias|amable',stop:'parar|alto|detenerse',help:'ayuda|ayudar|pedir',sit:'sentarse|sentad[oa]',stand:'de pie|pararse',talk:'hablar|decir',finished:'terminad[oa]|terminar|fin'}};
      const picWords = () => Object.entries(PICWORDS10[I18N.cur] || {}).map(([name, list]) => { const look = new RegExp('(^|[^a-z])(' + list + ')($|[^a-z])'); return [name, { test: text => look.test(String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')) }]; });
      const BASE = { dated, picWords, PW, PH, LEFT, RIGHT, WIDE, MID, INK, GREY, PALE, FACE, num, safe, wideOf, say, said, draw1, line, box, round, place, fitSize, lines, flow, Page, table, clock: (...a) => SK.clock(...a), chance };

      // ---- a model at work ----
      const MODELS = {};
      const wake = M => own10n(() => wake1(M)), run = (M, P) => own10n(() => run1(M, P));
      function wake1(M) { // the model's code with its panel, in the language in force
        mine = M.id; const lang = I18N.menu || I18N.cur, key = I18N.cur + ' ' + lang; if (M.live && M.live.key === key) { gave = M.live.gave; return M.live; } gave = new Set();
        const root = new Node10('body'); read10(root, `<div class="controls">${M.panel}<button id="print"></button><button id="go"></button><button id="fresh"></button><span id="state"></span></div><main id="pages"></main>`);
        const spare = {}, byId = id => root.all.find(n => n.at.id === id) || (spare[id] = spare[id] || new Node10('span', { id })), live = { key, gave, root, hold: false, last: null, lastKey: '' };
        const doc = { getElementById: byId, querySelector: s => (/\.page$/.test(s) ? byId('pages').sheets[0] || null : root.querySelector(s)), querySelectorAll: s => (/\.page$/.test(s) ? byId('pages').sheets : root.querySelectorAll(s)), createElement: t => (t === 'canvas' ? { getContext: penOf } : new Node10(t)), createElementNS: (ns, t) => new Shape10(t), addEventListener() {}, head: new Node10('head'), body: root, fonts: { ready: { then: () => {} }, load: () => ({ then: () => {} }) } };
        const win = { print() {}, addEventListener() {}, document: doc };
        live.api = M.code(Object.assign({}, BASE, { find: byId, pen: penOf(), document: doc, window: win, print() {}, addEventListener() {}, inLang: shown, short10, dots10, TX: TX10, locale10: { fr: 'fr-CA', es: 'es-419' }[I18N.cur] || 'en-CA', setTimeout: f => { f(); return 0; }, clearTimeout() {}, held10: () => live.hold }));
        live.nodes = M.params.map(p => nodeOf(root, p.at || p.k)); M.params.forEach((p, i) => { const n = live.nodes[i]; if (n && p.min != null) { n.at.min = p.min; n.at.max = p.max; } if (n && p.type === 'sel') n.options.forEach(o => { const own = p.options.find(x => String(Array.isArray(x) ? x[0] : x) === o.value); if (own && !o.textContent) o.words = shown(Array.isArray(own) ? own[1] : own); }); }); // a model may read the words of its own menus
        return (M.live = live);
      }
      function nodeOf(root, at) { const m = /^(\.[\w-]+|#[\w-]+ input):(\d+)$/.exec(at); return m ? root.querySelectorAll(m[1])[+m[2]] : root.all.find(n => n.at.id === at); }
      const put = (n, v) => { if (n.type === 'checkbox' || n.type === 'radio') n.checked = !!v; else n.value = v; };
      function setAll(M, L, P) { // the panel as P has it. A choice that changes the other controls does so first
        L.hold = true;
        try {
          M.params.forEach((p, i) => { const n = L.nodes[i]; if (p.type === 'photo') { if (L.api.photo) L.api.photo(PHOTO10.get(P[p.k]) ? P[p.k] : '', PHOTO10.get(P[p.k])); return; } if (!n || p.seed) return; const v = P[p.k], now = n.type === 'checkbox' || n.type === 'radio' ? n.checked : n.value; if (String(now) !== String(v)) { put(n, v); if (p.moves) n.fire('input'); } });
          M.params.forEach((p, i) => { const n = L.nodes[i]; if (n && !p.seed && p.type !== 'photo') put(n, p.type === 'text' && P[p.k] === p.def ? I18N.asTyped(p.def) : P[p.k]); });
        } finally { L.hold = false; }
      }
      // V11.9: a poster (REF11 about.tall) uses the whole of taller paper, such as 11 x 17 inches: how much higher than Letter its page is, at the width of Letter. Nothing when a header, a footer or a ruler takes its place
      function moreOf(P) {
        if (!P.page || P.header && P.header !== 'none' || P.footer || P.ruler) return 0;
        const [wide, high] = pageDims(P).slice().sort((one, two) => one - two), more = high / (Math.abs(wide - 215.9) <= 6.5 ? 1 : wide / 215.9) - 279.4; return more < 6 ? 0 : Math.min(130, +more.toFixed(1));
      }
      function run1(M, P) { // every page of the model with these settings: [{ w, h, body }], and what its panel says
        const L = wake(M), key = JSON.stringify(M.params.map(p => (p.type === 'text' && P[p.k] === p.def ? I18N.asTyped(p.def) : P[p.k])).concat(M.tall ? moreOf(P) : [])); if (L.last && L.lastKey === key) return L.last;
        setAll(M, L, P); const seed = M.params.find(p => p.seed); if (seed && L.api.seed) L.api.seed(Math.max(1, Math.round(+P[seed.k] || 1)));
        // each run starts from the same live panel, so a page never depends on what was shown before it
        const st = L.root.all.find(n => n.at.id === 'state'), host = L.root.all.find(n => n.at.id === 'pages'); st.textContent = ''; host.innerHTML = ''; if (M.tall) WORDART.stretch(moreOf(P)); try { L.api.draw(); } finally { if (M.tall) WORDART.stretch(0); }
        const pages = [...host.innerHTML.matchAll(/<svg([^>]*)>([\s\S]*?)<\/svg>/g)].map(m => { const v = /viewBox="([^"]*)"/.exec(m[1])[1].split(' ').map(Number); return { w: v[2], h: v[3], body: I18N.cur === 'en' || M.english ? m[2] : SK.fit(m[2], v[2], v[3]) }; });
        L.lastKey = key; return (L.last = { pages, says: st.textContent.replace(/\u2060/g, '') });
      }
      function sheet(M, g, P, A, i, X) {
        const R = run(M, P), page = R.pages[i % Math.max(1, R.pages.length)]; if (!page) return '';
        const whole = (!P.header || P.header === 'none') && !P.footer && !P.ruler, area = whole ? { x: 0, y: 0, w: X.W, h: X.H } : A, turn = page.w > page.h !== X.W > X.H && Math.abs(page.w - page.h) > 1, w = turn ? page.h : page.w, h = turn ? page.w : page.h;
        // A4 is 6 mm narrower than Letter and longer: the page keeps its true size there, as nothing is printed in its outer 3 mm
        const near = whole && area.w >= w - 6.5 && area.h >= h - 6.5 && area.w <= w + 6.5 && area.h <= h + 18, s = near ? 1 : Math.min(area.w / w, area.h / h), x = area.x + (area.w - w * s) / 2, y = area.y + (area.h - h * s) / 2;
        const body = I18N.cur !== 'en' ? page.body : page.body.replace(/>([^<]+)<\/text>/g, (m, s) => { I18N.mark(plain(s)); return m; });
        (I18N.cur !== 'en' ? I18N.rawRun : fn => fn())(() => SK.put(g, turn ? `<g transform="translate(0 ${page.w}) rotate(-90)">${body}</g>` : body, x, y, s));
        const say = [R.says]; if (Math.abs(s - 1) > 0.004) say.push(TX('Drawn at {1}% of its own size.', Math.round(s * 100))); return I18N.mark(say.filter(Boolean).join(' '));
      }
      // i18n-skip-end
      function make(n, id, name, cat, desc, params, extra, panel, code) {
        const M = MODELS[id] = { id, panel, code, params, english: extra.lang === 'en', tall: extra.tall }, first = params.filter(p => p.moves);
        // a choice that changes other controls (a list of topics for each grade, a ready set) does the same to the settings here
        first.forEach(p => {
          p.rebuild = true; p.fills = (v, P) => {
            const L = wake(M), was = Object.assign({}, templateDefaults(TEMPLATES.find(t => t.id === id)), P || {}), out = {}; setAll(M, L, was); L.hold = true; try { const n0 = L.nodes[params.indexOf(p)]; put(n0, v); n0.fire('input'); } finally { L.hold = false; }
            params.forEach((q, i) => { const n1 = L.nodes[i]; if (q === p || q.seed || q.type === 'photo' || !n1) return; let now = n1.type === 'checkbox' || n1.type === 'radio' ? n1.checked : n1.value; if (q.type === 'num') now = +now; const old = q.type === 'text' && was[q.k] === q.def ? TX(q.def) : was[q.k]; if (String(now) !== String(old)) out[q.k] = now; }); L.lastKey = ''; return out;
          };
        });
        // a choice that is called something else at another grade
        params.forEach((p, i) => { if (p.renames) p.named = P => { try { const L = wake(M); run(M, P); const n1 = L.nodes[i]; if (p.type === 'bool') return { label: n1.nextSibling.data.trim() || p.label }; if (p.type === 'sel') { const now = new Map(n1.options.map(o => [o.value, o.textContent.trim()])); return { options: p.options.map(([v, label]) => [v, now.get(v) || label]) }; } } catch (e) { /* its first name */ } return {}; }; });
        params.forEach(p => { if (p.hides) { p.show = P => { try { const L = wake(M); run(M, P); let n1 = L.nodes[params.indexOf(p)]; for (; n1; n1 = n1.parentElement) if (n1.hidden || n1.style.display === 'none') return false; } catch (e) { /* shown */ } return true; }; } });
        defTemplate(n, id, name, cat, desc, params, (g, P, A, i, X) => sheet(M, g, P, A, i, X), Object.assign({ model: true, pages: P => { try { return run(M, P).pages.length; } catch (e) { console.error(e); return 1; } } }, extra, { page: Object.assign({ page: 'Letter' }, extra.page) }));
      }
      return { numbers: number10, make, MODELS, run, wake };
    })();
