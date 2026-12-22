    /**
     * V10: the drawing kit of the booklets, puzzles, certificates and box pages designed for the Atelier in December 2026.
     * Those designs are written as small pieces of SVG in millimetres; SK draws the same pieces with the page pen, so they
     * print, export and translate like every other sheet. Pages are laid out on a frame 181 mm wide (20 to 201) and fitted
     * to the paper chosen.
     */
    const SK = (() => {
      const INK = '#1b2a41', GREY = '#8a96a8', PALE = '#e4ebf4', LEFT = 20, RIGHT = 201, WIDE = RIGHT - LEFT, MID = (LEFT + RIGHT) / 2, TOP = 9, LOW = 271;
      const num = v => +(+v).toFixed(2), rad = Math.PI / 180;
      // raw(s): text that is ready to draw (typed by the user, or already in the page's language); every other text is translated
      const raw = s => new String(s), tr = s => (s instanceof String ? s.valueOf() : TX(String(s)));
      let TS = 1; // the size of running text; a page that is too long is set again a little smaller
      // i18n-skip-start
      const safe = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
      const plain = s => s.replace(/&(amp|lt|gt|quot);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"' }[k]));
      const widthOf = (s, size, weight) => KIT.tw(tr(s), size, (weight || 400) >= 600);
      const say = (s, x, y, size, weight, anchor, fill, face) => `<text x="${num(x)}" y="${num(y)}" font-size="${num(size || 4.8)}" font-weight="${weight || 400}" text-anchor="${anchor || 'start'}" fill="${fill || INK}"${face || ''}>${safe(tr(s))}</text>`;
      const draw = (d, w, fill, extra) => `<path d="${d}" fill="${fill || 'none'}" stroke="${INK}" stroke-width="${w == null ? 0.45 : w}" ${extra || ''}/>`;
      const line = (x1, y1, x2, y2, w, colour, dash) => `<path d="M${num(x1)} ${num(y1)}L${num(x2)} ${num(y2)}" stroke="${colour || INK}" stroke-width="${w == null ? 0.3 : w}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
      const box = (x, y, w, h, fill, r) => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="${r == null ? 2 : r}" fill="${fill || 'none'}" stroke="${INK}" stroke-width=".4"/>`;
      const round = (x, y, r, fill, w) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" fill="${fill || 'none'}" stroke="${INK}" stroke-width="${w == null ? 0.4 : w}"/>`;
      const dot = (x, y, r, fill) => `<circle cx="${num(x)}" cy="${num(y)}" r="${r}" fill="${fill || INK}"/>`;
      const place = (x, y, body, s, turn) => `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(turn || 0)}) scale(${s == null ? 1 : s})">${body}</g>`;
      const fitSize = (s, most, wide, weight) => Math.min(most, most * wide / Math.max(0.01, widthOf(s, most, weight || 700)));
      const rules = (x, y, wide, many, step) => Array.from({ length: many }, (_, i) => line(x, y + i * step, x + wide, y + i * step, 0.25, GREY)).join('');
      // i18n-skip-end
      // Text with **bold** words and {20} for a blank line 20 mm wide; ~ keeps a space. Returns what to draw, where it ends and its rows.
      function flow(words, x, y, wide, size, weight, lead) {
        size = (size || 4.8) * TS; weight = weight || 400; lead = lead || 1.42; let bold = false;
        const tokens = tr(words).split(/[ \n\t]+/).filter(Boolean).map(word => {
          const parts = [];
          word.split(/(\*\*|\{[\d.]+\})/).filter(Boolean).forEach(p => { if (p === '**') bold = !bold; else if (/^\{[\d.]+\}$/.test(p)) parts.push({ blank: +p.slice(1, -1) }); else parts.push({ s: p.replace(/~/g, '\u00a0'), weight: bold ? 700 : weight }); });
          return parts;
        }).filter(p => p.length);
        const long = (s, w) => KIT.tw(s, size, w >= 600), own = parts => parts.reduce((t, p) => t + (p.blank || long(p.s, p.weight)), 0), space = long(' ', 400), rows = [[]]; let used = 0;
        tokens.forEach(parts => { const w = own(parts); if (used && used + space + w > wide + 0.01) { rows.push([]); used = 0; } rows[rows.length - 1].push({ parts, x: used ? used + space : 0 }); used = (used ? used + space : 0) + w; });
        let body = '';
        rows.forEach((row, i) => { const base = y + i * size * lead; row.forEach(q => { let here = x + q.x; q.parts.forEach(p => { if (p.blank) { body += line(here, base + 0.9, here + p.blank, base + 0.9, 0.35); here += p.blank; } else { body += say(raw(p.s), here, base, size, p.weight); here += long(p.s, p.weight); } }); }); });
        return { body, end: y + rows.length * size * lead, rows: rows.length };
      }
      class Page {
        constructor(title, o) {
          o = o || {}; this.body = ''; this.size = o.size || 4.8; this.y = 24; this.left = LEFT; this.right = RIGHT;
          if (o.name !== false) { const w = widthOf('Name:', 4); this.body += say('Name:', 118, 14, 4) + line(118 + w + 2, 15, RIGHT, 15); }
          if (title) { this.body += say(title, LEFT, 27, fitSize(title, 8.6, WIDE), 700); this.y = 38; }
        }
        add(body) { this.body += body; return this; }
        gap(v) { this.y += v; return this; }
        text(words, o) { o = o || {}; const x = this.left + (o.in || 0), p = flow(words, x, this.y, (o.wide || this.right - this.left) - (o.wide ? 0 : o.in || 0), o.size || this.size, o.weight); this.body += p.body; this.y = p.end + (o.after != null ? o.after : this.after != null ? this.after : 2.2); return this; }
        head(words, size) { size = (size || 5.8) * TS; this.y += 1.5; this.body += say(words, this.left, this.y, Math.min(size, fitSize(words, size, this.right - this.left)), 700); this.y += size * 1.35; return this; }
        ask(n, words, o) { o = o || {}; this.body += say(n + '.', this.left + (o.in || 0), this.y, (o.size || this.size) * TS, 600); return this.text(words, Object.assign({}, o, { in: (o.in || 0) + 8 })); }
        dot(words, o) { o = o || {}; this.body += dot(this.left + (o.in || 0) + 2, this.y - 1.5, 0.7); return this.text(words, Object.assign({}, o, { in: (o.in || 0) + 6 })); }
        space(tall, label) { this.body += box(this.left, this.y - 3, this.right - this.left, tall) + (label ? say(label, this.left + 3, this.y + 2.5, 4, 400, 'start', '#55627a') : ''); this.y += tall + 5; return this; }
        rows(many, step) { step = step || 9; this.y += step - 5; this.body += rules(this.left, this.y, this.right - this.left, many, step); this.y += (many - 1) * step + 7; return this; }
      }
      // A table: shares are the widths compared with each other, rows are lists of words.
      function table(page, heads, rowsOf, shares, tall, size) {
        tall = tall || 9; size = size || 4.4; const total = shares.reduce((t, v) => t + v, 0), wide = page.right - page.left, at = [page.left]; shares.forEach(v => at.push(at[at.length - 1] + wide * v / total));
        const all = heads ? [heads].concat(rowsOf) : rowsOf, top = page.y - 4; if (heads) page.body += `<rect x="${page.left}" y="${num(top)}" width="${num(wide)}" height="${tall}" fill="${PALE}"/>`;
        all.forEach((row, i) => row.forEach((s, c) => { if (s) page.body += say(s, at[c] + 2.2, top + i * tall + tall / 2 + size * 0.35, fitSize(s, size, at[c + 1] - at[c] - 4, heads && !i ? 700 : 400), heads && !i ? 700 : 400); }));
        for (let i = 0; i <= all.length; i++) page.body += line(page.left, top + i * tall, page.right, top + i * tall, 0.35); at.forEach(x => { page.body += line(x, top, x, top + all.length * tall, 0.35); }); page.y = top + all.length * tall + 9;
      }
      // i18n-skip-start
      // A clock face with hands. set: { time: [hour, minute], hands: 'hour' or 'minute' only, shade: [from, to], slices, inner: the 24-hour ring }
      function clock(x, y, r, set) {
        set = set || {}; const at = (turn, far) => [x + Math.sin(turn * rad) * far * r, y - Math.cos(turn * rad) * far * r], p = q => q.map(num).join(' '); let body = round(x, y, r, '#fff', Math.max(0.5, r * 0.035));
        if (set.shade) { const [a, b] = set.shade.map(v => v * 6); body += `<path d="M${num(x)} ${num(y)}L${p(at(a, 0.72))}A${num(r * 0.72)} ${num(r * 0.72)} 0 ${b - a > 180 ? 1 : 0} 1 ${p(at(b - 0.001, 0.72))}Z" fill="#c9d6e6"/>`; }
        if (set.slices) for (let h = 0; h < 12; h++) body += line(x, y, ...at(h * 30, 0.93), 0.3);
        let small = '', large = ''; for (let m = 0; m < 60; m++) { const q = `M${p(at(m * 6, m % 5 ? 0.95 : 0.9))}L${p(at(m * 6, 1))}`; if (m % 5) small += q; else large += q; } body += `<path d="${small}" fill="none" stroke="${INK}" stroke-width="${num(r * 0.012)}"/><path d="${large}" fill="none" stroke="${INK}" stroke-width="${num(r * 0.03)}"/>`;
        if (set.numbers !== false && !set.slices) for (let h = 1; h <= 12; h++) { const q = at(h * 30, 0.76); body += say(h, q[0], q[1] + r * 0.068, r * 0.19, 600, 'middle'); }
        if (set.inner) for (let h = 1; h <= 12; h++) { const q = at(h * 30, 0.54); body += say(h === 12 ? '00' : h + 12, q[0], q[1] + r * 0.045, r * 0.125, 500, 'middle', '#1f5fa8'); }
        const hand = (turn, far, w) => { const neck = at(turn, far - 0.13), sx = Math.cos(turn * rad) * r * 0.055 * w, sy = Math.sin(turn * rad) * r * 0.055 * w; return `<path d="M${num(x)} ${num(y)}L${p(neck)}" fill="none" stroke="${INK}" stroke-width="${num(r * 0.05 * w)}"/><path d="M${p(at(turn, far))}L${num(neck[0] + sx)} ${num(neck[1] + sy)}L${num(neck[0] - sx)} ${num(neck[1] - sy)}Z" fill="${INK}"/>`; };
        if (set.time) { const [h, m] = set.time; if (set.hands !== 'hour') body += hand(m * 6, set.inner ? 0.88 : 0.86, 0.7); if (set.hands !== 'minute') body += hand((h % 12 + m / 60) * 30, 0.5, 1.25); }
        return body + dot(x, y, num(r * 0.045));
      }
      const starAt = (x, y, r, points, inner, turn) => { points = points || 5; return Array.from({ length: points * 2 }, (_, i) => { const a = i * Math.PI / points + (turn || 0), f = r * (i % 2 ? inner || 0.45 : 1); return (i ? 'L' : 'M') + num(x + Math.sin(a) * f) + ' ' + num(y - Math.cos(a) * f); }).join('') + 'Z'; };
      // i18n-skip-end
      function chance(start) {
        const next = KIT.rng(start), pick = list => list[Math.floor(next() * list.length)];
        return { next, pick, whole: (a, b) => a + Math.floor(next() * (b - a + 1)), some: (list, many) => { const rest = list.slice(), out = []; while (out.length < many && rest.length) out.push(rest.splice(Math.floor(next() * rest.length), 1)[0]); return out; } };
      }
      // ---- drawing the pieces with the page pen ----
      function parse(text) {
        const root = { tag: 'g', at: {}, kids: [] }, stack = [root], ids = {}; let m; const re = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>|([^<]+)/g;
        while ((m = re.exec(text))) {
          if (m[5] != null) { stack[stack.length - 1].text = plain(m[5]); continue; } if (m[1]) { stack.pop(); continue; }
          const at = {}; m[3].replace(/([\w-]+)="([^"]*)"/g, (all, k, v) => { at[k] = v; return all; }); const node = { tag: m[2], at, kids: [] }; stack[stack.length - 1].kids.push(node); if (at.id) ids[at.id] = node; if (!m[4]) stack.push(node);
        }
        return { root, ids };
      }
      const times = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
      function moved(m, text) {
        String(text || '').replace(/(\w+)\(([^)]*)\)/g, (all, k, v) => {
          const n = v.split(/[ ,]+/).filter(Boolean).map(Number);
          if (k === 'translate') m = times(m, [1, 0, 0, 1, n[0], n[1] || 0]); else if (k === 'scale') m = times(m, [n[0], 0, 0, n.length > 1 ? n[1] : n[0], 0, 0]);
          else if (k === 'rotate') { const c = Math.cos(n[0] * rad), s = Math.sin(n[0] * rad); m = times(m, [c, s, -s, c, 0, 0]); } return all;
        });
        return m;
      }
      const pale = (hex, a) => { if (a >= 1 || !/^#/.test(hex)) return hex; const f = hex.length === 4 ? '#' + [...hex.slice(1)].map(q => q + q).join('') : hex; return '#' + [1, 3, 5].map(i => Math.round(parseInt(f.slice(i, i + 2), 16) * a + 255 * (1 - a)).toString(16).padStart(2, '0')).join(''); };
      const shut = r => r.length > 2 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1];
      function put(g, text, x, y, s) { // draws a piece with its 0,0 at x,y, s times as large
        const { root, ids } = parse(text), outline = (n, m) => {
          const at = (a, b) => [m[0] * a + m[2] * b + m[4], m[1] * a + m[3] * b + m[5]], v = k => +(n.at[k] || 0);
          if (n.tag === 'path') return KIT.path(n.at.d || '', at).filter(r => r.length > 1);
          if (n.tag === 'rect') return [(v('rx') ? KIT.round(v('x'), v('y'), v('width'), v('height'), v('rx')) : [[v('x'), v('y')], [v('x') + v('width'), v('y')], [v('x') + v('width'), v('y') + v('height')], [v('x'), v('y') + v('height')]]).map(p => at(p[0], p[1]))].map(r => r.concat([r[0].slice()]));
          const rx = n.tag === 'circle' ? v('r') : v('rx'), ry = n.tag === 'circle' ? v('r') : v('ry'); return [Array.from({ length: 41 }, (_, i) => at(v('cx') + rx * Math.cos(i % 40 * Math.PI / 20), v('cy') + ry * Math.sin(i % 40 * Math.PI / 20)))];
        };
        const walk = (n, m, st) => {
          if (n.tag === 'defs' || n.tag === 'clipPath') return; st = Object.assign({}, st); ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin'].forEach(k => { if (n.at[k] != null) st[k] = n.at[k]; }); if (n.at.opacity != null) st.a = st.a * n.at.opacity;
          m = moved(m, n.at.transform); const size = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
          const cut = n.at['clip-path'] && ids[n.at['clip-path'].slice(5, -1)];
          if (n.tag === 'g' || n.tag === 'use') { const kids = () => (n.tag === 'use' ? [ids[n.at.href.slice(1)]] : n.kids).forEach(q => q && walk(q, m, st)); if (cut) g.clipPoly([].concat(...cut.kids.map(q => outline(q, m))), kids); else kids(); return; }
          if (n.tag === 'text') { const p = [m[0] * +n.at.x + m[2] * +n.at.y + m[4], m[1] * +n.at.x + m[3] * +n.at.y + m[5]]; g.text(n.text, p[0], p[1], { size: +n.at['font-size'] * size, bold: +(n.at['font-weight'] || 400) >= 600, italic: n.at['font-style'] === 'italic', serif: n.at.face === 'serif', align: { middle: 'center', end: 'right' }[n.at['text-anchor']] || 'left', c: pale(st.fill, st.a), rot: Math.atan2(m[1], m[0]) / rad, free: true }); return; }
          const fill = st.fill && st.fill !== 'none' ? pale(st.fill, st.a) : null, o = st.stroke && st.stroke !== 'none' && +st['stroke-width'] ? { c: pale(st.stroke, st.a), w: +st['stroke-width'] * size, cap: st['stroke-linecap'] || 'round', join: st['stroke-linejoin'] || 'round', abs: 1 } : null; if (o && st['stroke-dasharray']) { o.dash = st['stroke-dasharray'].split(/[ ,]+/).map(v => v * size); o.cap = st['stroke-linecap'] || 'butt'; }
          if (n.tag === 'circle') { const p = [m[0] * +(n.at.cx || 0) + m[2] * +(n.at.cy || 0) + m[4], m[1] * +(n.at.cx || 0) + m[3] * +(n.at.cy || 0) + m[5]]; if (o || fill) g.circle(p[0], p[1], +n.at.r * size, o, fill); return; }
          const rings = outline(n, m); if (!rings.length) return; if (fill) g.shape(rings, null, fill);
          if (o) { const open = rings.filter(r => !shut(r)); rings.filter(shut).forEach(r => g.poly(r.slice(0, -1), o, true)); if (open.length) g.polys(open, o); }
        };
        walk(root, [s, 0, 0, s, x, y], { fill: '#000000', stroke: 'none', 'stroke-width': 1, a: 1 });
      }
      // a page made by make() is set smaller until it ends above `low`, then fitted to the paper
      function show(g, A, make, n, low) {
        let page; try { for (TS = 1; ; TS -= 0.03) { page = make(); if (page.y <= (low || 268) || TS < 0.6) break; } } finally { TS = 1; }
        const [from, to] = page.frame || [LEFT, RIGHT], s = Math.min(A.w / (to - from), A.h / (LOW - TOP)); put(g, page.body + (n ? say(n, MID, LOW, 3.8, 400, 'middle', '#55627a') : ''), A.x + (A.w - (to - from) * s) / 2 - from * s, A.y - TOP * s, s); return page;
      }
      const PAGE = { mt: 8.5, mb: 8.5, ml: 17.4, mr: 17.4 };
      return { raw, INK, GREY, PALE, LEFT, RIGHT, WIDE, MID, num, widthOf, say, draw, line, box, round, dot, place, fitSize, rules, flow, Page, table, clock, starAt, chance, put, show, safe, PAGE };
    })();
