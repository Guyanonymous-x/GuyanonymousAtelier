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
          else if (k === 'rotate') { const c = Math.cos(n[0] * rad), s = Math.sin(n[0] * rad), a = n[1] || 0, b = n[2] || 0; m = times(m, [c, s, -s, c, a - c * a + s * b, b - s * a - c * b]); }
          else if (k === 'matrix') m = times(m, n); else if (k === 'skewX') m = times(m, [1, 0, Math.tan(n[0] * rad), 1, 0, 0]); else if (k === 'skewY') m = times(m, [1, Math.tan(n[0] * rad), 0, 1, 0, 0]); return all;
        });
        return m;
      }
      const pale = (hex, a) => { if (a >= 1 || !/^#/.test(hex)) return hex; const f = hex.length === 4 ? '#' + [...hex.slice(1)].map(q => q + q).join('') : hex; return '#' + [1, 3, 5].map(i => Math.round(parseInt(f.slice(i, i + 2), 16) * a + 255 * (1 - a)).toString(16).padStart(2, '0')).join(''); };
      const shut = r => r.length > 2 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1];
      const rgb = v => { const h = /^#([0-9a-f]{3,6})$/i.exec(v || ''); if (!h) return (String(v).match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); const f = h[1].length === 3 ? [...h[1]].map(q => q + q).join('') : h[1]; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)); };
      const inside = (p, r) => { let is = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) is = !is; return is; };
      const turnOf = r => r.reduce((t, p, i) => { const q = r[(i + 1) % r.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0);
      const holes = rings => rings.map((r, i) => { const deep = rings.filter((q, j) => j !== i && inside(r[0], q)).length % 2; return (turnOf(r) > 0) === !deep ? r : r.slice().reverse(); }); // fill-rule evenodd, for a pen that fills by the way a ring turns
      const thick = (rings, w) => { // the outline of a thick line with round ends, as pieces that turn the same way
        const out = [], h = w / 2; rings.forEach(r => r.forEach((p, i) => {
          out.push(Array.from({ length: 20 }, (_, k) => [p[0] + h * Math.cos(k * Math.PI / 10), p[1] + h * Math.sin(k * Math.PI / 10)])); if (!i) return;
          const q = r[i - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!l) return; const x = (p[1] - q[1]) / l * h, y = -(p[0] - q[0]) / l * h; out.push([[q[0] + x, q[1] + y], [p[0] + x, p[1] + y], [p[0] - x, p[1] - y], [q[0] - x, q[1] - y]]);
        })); return out;
      };
      const spread = rings => { const all = rings.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
      const undo = m => { const d = m[0] * m[3] - m[1] * m[2] || 1; return (x, y) => [(m[3] * (x - m[4]) - m[2] * (y - m[5])) / d, (m[0] * (y - m[5]) - m[1] * (x - m[4])) / d]; };
      const outline = (n, m) => { // the rings of one shape, where the matrix m puts it
        const at = (a, b) => [m[0] * a + m[2] * b + m[4], m[1] * a + m[3] * b + m[5]], v = k => +(n.at[k] || 0);
        if (n.tag === 'path') return KIT.path(n.at.d || '', at).filter(r => r.length > 1);
        if (n.tag === 'line') return [[at(v('x1'), v('y1')), at(v('x2'), v('y2'))]];
        if (n.tag === 'polyline') { const q = (n.at.points || '').trim().split(/[ ,]+/).map(Number), r = []; for (let i = 0; i + 1 < q.length; i += 2) r.push(at(q[i], q[i + 1])); return r.length > 1 ? [r] : []; }
        if (n.tag === 'polygon') { const q = (n.at.points || '').trim().split(/[ ,]+/).map(Number), r = []; for (let i = 0; i + 1 < q.length; i += 2) r.push(at(q[i], q[i + 1])); return r.length > 2 ? [r.concat([r[0].slice()])] : []; }
        if (n.tag === 'rect') return [(v('rx') ? KIT.round(v('x'), v('y'), v('width'), v('height'), v('rx')) : [[v('x'), v('y')], [v('x') + v('width'), v('y')], [v('x') + v('width'), v('y') + v('height')], [v('x'), v('y') + v('height')]]).map(p => at(p[0], p[1]))].map(r => r.concat([r[0].slice()]));
        const rx = n.tag === 'circle' ? v('r') : v('rx'), ry = n.tag === 'circle' ? v('r') : v('ry'); return [Array.from({ length: 41 }, (_, i) => at(v('cx') + rx * Math.cos(i % 40 * Math.PI / 20), v('cy') + ry * Math.sin(i % 40 * Math.PI / 20)))];
      };
      function extent(text) { // the box round a drawing, without the width of its lines (as a browser's getBBox gives it)
        const { root, ids } = parse(text), all = [];
        const walk = (n, m) => {
          if (['defs', 'clipPath', 'pattern', 'linearGradient', 'radialGradient'].includes(n.tag) || /display:\s*none/.test(n.at.style || '')) return; m = moved(m, n.at.transform); if (n.tag === 'g' || n.tag === 'svg') { n.kids.forEach(k => walk(k, m)); return; } if (n.tag === 'use') { const q = ids[n.at.href.slice(1)]; if (q) walk(q, m); return; }
          const at = (a, b) => all.push([m[0] * a + m[2] * b + m[4], m[1] * a + m[3] * b + m[5]]);
          if (n.tag === 'text') { const z = +n.at['font-size'] || 10, w = KIT.tw(n.text || '', z, +(n.at['font-weight'] || 400) >= 600), x = +(n.at.x || 0) - (n.at['text-anchor'] === 'middle' ? w / 2 : n.at['text-anchor'] === 'end' ? w : 0), y = +(n.at.y || 0); at(x, y - z * 0.9); at(x + w, y + z * 0.21); return; }
          if (n.tag === 'image') { const v = k => +(n.at[k] || 0); at(v('x'), v('y')); at(v('x') + v('width'), v('y') + v('height')); return; }
          outline(n, m).forEach(r => r.forEach(p => all.push(p)));
        };
        walk(root, [1, 0, 0, 1, 0, 0]); if (!all.length) return { x: 0, y: 0, width: 0, height: 0 }; const [x0, y0, x1, y1] = spread([all]); return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
      }
      // A page in a longer language: a label that runs into its neighbour or off the paper gets smaller letters, and a page that
      // became too long is drawn a little smaller. Running text (data-flow) is never squeezed.
      const nextText = (body, from) => { const k = body.slice(from).search(/<text\b/); return k < 0 ? -1 : from + k; };
      function fit(body, W, H) {
        const { root } = parse(body), all = [], words = [], sides = []; let deep = 0; (function number(n) { if (n.tag === 'text') { n.nth = all.length; all.push(n); } n.kids.forEach(number); })(root);
        const boxOf = q => { const w = q.w * q.k, x = q.x - (q.by === 'middle' ? w / 2 : q.by === 'end' ? w : 0); q.x0 = x; q.x1 = x + w; q.y0 = q.y - q.z * q.k * (/[\p{Lu}\d]|[bdfhklt]/u.test(q.s) ? 0.7 : 0.5); q.y1 = q.y; return q; };
        const walk = (n, m) => {
          if (['defs', 'clipPath', 'pattern', 'linearGradient', 'radialGradient', 'use', 'image'].includes(n.tag) || /display:\s*none/.test(n.at.style || '') || n.at['clip-path']) return; m = moved(m, n.at.transform);
          if (n.tag === 'g' || n.tag === 'svg') { n.kids.forEach(k => walk(k, m)); return; }
          if (n.tag !== 'text') { if (n.at.stroke !== 'none' || n.at.fill !== 'none') outline(n, m).forEach(r => r.forEach((p, i) => { if (p[1] > deep) deep = p[1]; const o = r[i - 1]; if (o && Math.abs(o[0] - p[0]) < 0.05 && Math.abs(o[1] - p[1]) > 3 && n.at.stroke !== 'none') sides.push([p[0], Math.min(o[1], p[1]), Math.max(o[1], p[1])]); })); return; }
          const s = (n.text || '').trim(), z = +n.at['font-size'] || 10, x = +(n.at.x || 0), y = +(n.at.y || 0), X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5]; if (!s) return;
          if (Math.abs(m[1]) > 1e-6 || Math.abs(m[2]) > 1e-6 || m[0] < 0 || m[3] < 0) return; // a turned word is left as it is
          words.push(boxOf({ n, s, z: z * m[0], w: KIT.tw(s, z, +(n.at['font-weight'] || 400) >= 600) * m[0], x: X, y: Y, by: n.at['text-anchor'] || 'start', k: 1, flow: n.at['data-flow'] != null || !!n.at['paint-order'], over: !!n.at['paint-order'] }));
        };
        walk(root, [1, 0, 0, 1, 0, 0]);
        // the page number or the line at the foot stays where it is: only what stands above it is drawn smaller
        const last = Math.max(-1, ...words.filter(q => q.flow).map(q => q.n.nth)), feet = words.filter(q => !q.flow && q.y > H - 14 && q.n.nth > last && q.n.nth >= all.length - 3), foot = feet.length ? Math.min(...feet.map(q => q.y0)) : 0;
        if (foot && words.some(q => q.flow && q.y1 > foot - 0.5 && q.y1 < H * 1.25)) {
          const first = Math.min(...feet.map(q => q.n.nth)); let at = -1; for (let i = 0; i <= first; i++) at = nextText(body, at + 1); const over = body.slice(0, at), under = body.slice(at), many = re => (over.match(re) || []).length;
          if (many(/<g\b/g) === many(/<\/g>/g)) { const long = Math.max(...words.filter(q => !feet.includes(q)).map(q => q.y1), deep < H * 1.25 ? deep : 0), k = Math.max(0.8, (foot - 2) / long); fit.pages = (fit.pages || 0) + 1; return fit(`<g transform="translate(${num(W * (1 - k) / 2)} 0) scale(${+k.toFixed(4)})">${over}</g>`, W, H) + under; }
        }
        words.sort((a, b) => a.y - b.y);
        const least = 0.55, gap = 1, room = (q, side, edge) => { // how much of its size a label can keep when its end on this side must stay before the edge
          if (q.flow) return 0; const w = q.x1 - q.x0; if (side > 0) return q.by === 'start' ? (edge - q.x0) / w : q.by === 'middle' ? 2 * (edge - q.x) / w : 0; return q.by === 'end' ? (q.x1 - edge) / w : q.by === 'middle' ? 2 * (q.x - edge) / w : 0;
        };
        const small = (q, k) => { if (k >= 1) return true; if (k * q.k < least) return false; q.k *= k; boxOf(q); return true; };
        words.forEach(q => { if (q.x1 > W - 3) small(q, room(q, 1, W - 7)); if (q.x0 < 3) small(q, room(q, -1, 7)); });
        // a label that runs over the side of its box or its column ends before it
        words.forEach(q => {
          if (q.over || !/\p{L}{3}/u.test(q.s)) return; const mid = (q.y0 + q.y1) / 2, over = [...new Set(sides.filter(v => v[0] > q.x0 + 0.4 && v[0] < q.x1 - 0.2 && v[1] < mid && v[2] > mid).map(v => Math.round(v[0] * 5) / 5))]; if (!over.length || over.length > 2) return;
          const flow = q.flow; q.flow = false; // one long word in a narrow column too
          const right = over.filter(x => q.by !== 'middle' || x > q.x + 0.6), left = over.filter(x => q.by !== 'middle' || x < q.x - 0.6);
          if (q.by !== 'end' && right.length) small(q, room(q, 1, Math.min(...right) - 0.8)); if (q.by !== 'start' && left.length) small(q, room(q, -1, Math.max(...left) + 0.8)); q.flow = flow;
        });
        for (let turn = 0; turn < 4; turn++) {
          let met = 0;
          for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) {
            let a = words[i], b = words[j]; if (b.y - b.z > a.y + 0.1 && b.y0 > a.y1) { if (b.y - a.y > 14) break; continue; }
            if (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) < 0.3 || Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) < 0.4 || a.s === b.s) continue;
            if (a.x0 + a.x1 > b.x0 + b.x1) [a, b] = [b, a]; met++;
            const one = room(a, 1, b.x0 - gap), two = room(b, -1, a.x1 + gap);
            if (a.by === 'start' && b.by === 'end' && !a.flow && !b.flow) { const k = (b.x1 - a.x0 - gap) / (a.x1 - a.x0 + b.x1 - b.x0); if (k > 0) { small(a, k); small(b, k); } } else if (one >= two) small(a, one); else small(b, two);
          }
          if (!met) break;
        }
        const less = {}; words.forEach(q => { if (q.k < 0.999) less[q.n.nth] = q.k; }); fit.less = words.filter(q => q.k < 0.8).map(q => q.s + ' ' + q.k.toFixed(2)); let nth = -1, out = body;
        if (Object.keys(less).length) out = out.replace(/<text\b[^>]*>/g, m => { nth++; return less[nth] ? m.replace(/font-size="([\d.]+)"/, (all, z) => `font-size="${+(z * less[nth]).toFixed(3)}"`) : m; });
        const low = Math.max(0, ...words.map(q => q.y1)), end = low > H - 5 ? Math.max(low, deep < H * 1.25 ? deep : 0) : deep > H + 0.3 && deep < H * 1.25 ? deep : 0;
        if (end) { const k = Math.max(0.8, (H - 7) / end); out = `<g transform="translate(${num(W * (1 - k) / 2)} 0) scale(${+k.toFixed(4)})">${out}</g>`; fit.pages = (fit.pages || 0) + 1; }
        return out;
      }
      function put(g, text, x, y, s) { // draws a piece with its 0,0 at x,y, s times as large
        const { root, ids } = parse(text);
        // a fill that is a pattern (its tile, set side by side) or a gradient (64 bands, each over the one before, so that it stays lines and shapes in a PDF)
        const special = (rings, ref, m) => g.clipPoly(rings, () => {
          const [x0, y0, x1, y1] = spread(rings), corners = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
          if (ref.tag === 'pattern') {
            const pm = moved(m, ref.at.patternTransform), back = undo(pm), w = +ref.at.width, h = +ref.at.height, q = corners.map(p => back(p[0], p[1])), lo = k => Math.min(...q.map(p => p[k])), hi = k => Math.max(...q.map(p => p[k]));
            const a0 = Math.floor(lo(0) / w), a1 = Math.floor(hi(0) / w), b0 = Math.floor(lo(1) / h), b1 = Math.floor(hi(1) / h); if ((a1 - a0 + 1) * (b1 - b0 + 1) > 6000) return;
            for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) ref.kids.forEach(k => walk(k, times(pm, [1, 0, 0, 1, a * w, b * h]), { fill: '#000000', stroke: 'none', 'stroke-width': 1, a: 1 })); return;
          }
          const stops = ref.kids.map(k => [+k.at.offset, rgb(k.at['stop-color'])]), tone = t => { let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++; const [p, c] = stops[i], [q, d] = stops[i + 1] || stops[i], f = q > p ? Math.max(0, Math.min(1, (t - p) / (q - p))) : 0; return '#' + c.map((v, k) => Math.round(v + (d[k] - v) * f).toString(16).padStart(2, '0')).join(''); };
          const own = ref.at.gradientUnits === 'userSpaceOnUse', gm = moved(m, ref.at.gradientTransform), spot = (a, b) => (own ? [gm[0] * a + gm[2] * b + gm[4], gm[1] * a + gm[3] * b + gm[5]] : [x0 + a * (x1 - x0), y0 + b * (y1 - y0)]), v = (k, d) => (ref.at[k] == null ? d : +ref.at[k]), many = 64;
          if (ref.tag === 'radialGradient') { const c = spot(v('cx', .5), v('cy', .5)), r = v('r', .5) * (own ? Math.sqrt(Math.abs(gm[0] * gm[3] - gm[1] * gm[2])) : (x1 - x0)); g.shape([corners], null, tone(1)); for (let i = many - 1; i > 0; i--) g.circle(c[0], c[1], r * i / many, null, tone((i - .5) / many)); return; }
          const a = spot(v('x1', 0), v('y1', 0)), b = spot(v('x2', 1), v('y2', 0)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, far = Math.hypot(x1 - x0, y1 - y0) + l; g.shape([corners], null, tone(0));
          for (let i = 1; i < many; i++) { const p = [a[0] + dx * i / many, a[1] + dy * i / many]; g.shape([[[p[0] - uy * far, p[1] + ux * far], [p[0] + uy * far, p[1] - ux * far], [p[0] + uy * far + ux * far, p[1] - ux * far + uy * far], [p[0] - uy * far + ux * far, p[1] + ux * far + uy * far]]], null, tone((i + .5) / many)); }
        });
        const walk = (n, m, st) => {
          if (['defs', 'clipPath', 'pattern', 'linearGradient', 'radialGradient'].includes(n.tag) || /display:\s*none/.test(n.at.style || '')) return; st = Object.assign({}, st); ['font-style', 'font-weight', 'font-size', 'text-anchor', 'paint-order', 'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'fill-rule', 'fill-opacity', 'stroke-opacity'].forEach(k => { if (n.at[k] != null) st[k] = n.at[k]; }); if (n.at.opacity != null) st.a = st.a * n.at.opacity;
          m = moved(m, n.at.transform); const size = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
          const cut = n.at['clip-path'] && ids[n.at['clip-path'].slice(5, -1)];
          if (n.tag === 'g' || n.tag === 'use') { const kids = () => (n.tag === 'use' ? [ids[n.at.href.slice(1)]] : n.kids).forEach(q => q && walk(q, m, st)); if (cut) g.clipPoly([].concat(...cut.kids.map(q => outline(q, m))), kids); else kids(); return; }
          if (cut) { const at = Object.assign({}, n.at), bare = Object.assign(Object.create(Object.getPrototypeOf(n)), n, { at }); ['clip-path', 'transform', 'opacity'].forEach(k => delete at[k]); g.clipPoly([].concat(...cut.kids.map(q => outline(q, m))), () => walk(bare, m, st)); return; } // one shape cut to an outline
          if (n.tag === 'image') { const pic = typeof PHOTO10 !== 'undefined' && PHOTO10.get(n.at.href), v = k => +(n.at[k] || 0); if (pic) g.picture(pic, m, v('x'), v('y'), v('width'), v('height'), /slice/.test(n.at.preserveAspectRatio || '')); return; }
          if (n.tag === 'text') { const p = [m[0] * +(n.at.x || 0) + m[2] * +(n.at.y || 0) + m[4], m[1] * +(n.at.x || 0) + m[3] * +(n.at.y || 0) + m[5]]; g.text(n.text, p[0], p[1], { size: +(st['font-size'] || 10) * size, bold: +(st['font-weight'] || 400) >= 600, italic: st['font-style'] === 'italic', serif: n.at.face === 'serif', align: { middle: 'center', end: 'right' }[st['text-anchor']] || 'left', halo: /stroke/.test(st['paint-order'] || '') && st.stroke !== 'none' ? pale(st.stroke, st.a) : undefined, c: pale(st.fill, st.a), rot: Math.atan2(m[1], m[0]) / rad, free: true }); return; }
          const line = /^url\(/.test(st.stroke || '') && ids[st.stroke.slice(5, -1)]; if (line) { st.stroke = 'none'; const r = outline(n, m); if (r.length) special(thick(r, +st['stroke-width'] * size), line, m); }
          const ref = /^url\(/.test(st.fill || '') && ids[st.fill.slice(5, -1)], thin = st['fill-opacity'] != null && +st['fill-opacity'] < 1; if (ref || thin || st['fill-rule'] === 'evenodd') { let r = outline(n, m); if (st['fill-rule'] === 'evenodd') r = holes(r); if (r.length && st.fill !== 'none') { if (ref) special(r, ref, m); else if (+st['fill-opacity'] !== 0) g.shape(r, thin ? { fa: +st['fill-opacity'], bare: true } : null, pale(st.fill, st.a)); } st.fill = 'none'; }
          const fill = n.tag !== 'line' && st.fill && st.fill !== 'none' ? pale(st.fill, st.a) : null, o = st.stroke && st.stroke !== 'none' && +st['stroke-width'] ? { c: pale(st.stroke, st.a), w: +st['stroke-width'] * size, cap: st['stroke-linecap'] || 'round', join: st['stroke-linejoin'] || 'round', abs: 1 } : null; if (o && st['stroke-opacity'] != null) o.a = +st['stroke-opacity']; if (o && st['stroke-dasharray']) { o.dash = st['stroke-dasharray'].split(/[ ,]+/).map(v => v * size); o.cap = st['stroke-linecap'] || 'butt'; }
          if (n.tag === 'circle') { const p = [m[0] * +(n.at.cx || 0) + m[2] * +(n.at.cy || 0) + m[4], m[1] * +(n.at.cx || 0) + m[3] * +(n.at.cy || 0) + m[5]]; if (o || fill) g.circle(p[0], p[1], +n.at.r * size, o, fill); return; }
          const rings = outline(n, m); if (!rings.length) return; if (n.at['data-link']) { if (g.c && g.c.linkArea) g.c.linkArea(n.at['data-link'], rings[0]); return; } // V11.4: a link in the PDF
          if (fill) g.shape(rings, null, fill);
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
      return { raw, INK, GREY, PALE, LEFT, RIGHT, WIDE, MID, num, widthOf, say, draw, line, box, round, dot, place, fitSize, rules, flow, Page, table, clock, starAt, chance, put, extent, fit, show, safe, PAGE };
    })();
