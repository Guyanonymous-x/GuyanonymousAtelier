    /**
     * ============================================================================
     * V11 DRAWING BY HAND, on the page: what stands round the two generators of v11-gen-draw.js
     *
     * 1. SVG files      drwSVG(text) reads paths, lines, circles, polygons and transforms with its own small reader. Nothing in the
     *                   file is run, shown or loaded: only its numbers and colours are used.
     * 2. Photos         drwTrace(grey, w, h, opts) follows the edge between dark and light; drwPicture turns the outlines into shapes.
     * 3. Placing        drwRoom finds the place in the cell or part where a picture stays clear of its own copies.
     * 4. The dialog, the bar on the drawing, the keyboard, and a plain message when a drawing is too large for a link.
     * Everything happens on this computer. Names that start with drw are for the drawing tools only.
     * ============================================================================
     */
    const DRW_MOST = { svg: 3000000, photo: 60000000, nodes: 6000, points: 40000, link: 8000, side: 520 };

    /* ======================== 1. SVG ======================== */
    // The elements of the file as { n: name, a: attributes, c: children, t: text }
    function drwXML(text) {
      const root = { n: '#', a: {}, c: [], t: '' }, stack = [root], rule = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\?[\s\S]*?\?>|<!(?:[^<>[]|\[[\s\S]*?\]\s*)*>|<\/\s*([\w:.-]+)\s*>|<\s*([\w:.-]+)((?:[^<>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
      const plain = s => s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e.toLowerCase()] || (() => { const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; })()));
      let m, count = 0;
      while ((m = rule.exec(text))) {
        const top = stack[stack.length - 1];
        if (m[1] !== undefined) top.t += m[1];
        else if (m[5] !== undefined) { if (top.n === 'style') top.t += m[5]; }
        else if (m[2]) { const name = m[2].replace(/^.*:/, ''); for (let i = stack.length - 1; i > 0; i--) if (stack[i].n === name) { stack.length = i; break; } }
        else if (m[3]) {
          if (++count > DRW_MOST.nodes) throw new Error('large');
          const el = { n: m[3].replace(/^.*:/, ''), a: {}, c: [], t: '' }; let body = m[4] || '', shut = false; if (/\/\s*$/.test(body)) { shut = true; body = body.replace(/\/\s*$/, ''); }
          for (const at of body.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) el.a[at[1].replace(/^xlink:/, '')] = plain(at[2] !== undefined ? at[2] : at[3]);
          top.c.push(el); if (!shut && stack.length < 200) stack.push(el);
        }
      }
      return root;
    }
    function drwMatrix(txt) {
      let m = DRW_ID;
      for (const one of String(txt || '').matchAll(/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g)) {
        const v = (one[2].match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number), a = (v[0] || 0) * DEG;
        const n = one[1] === 'matrix' ? (v.length === 6 ? v : DRW_ID) : one[1] === 'translate' ? [1, 0, 0, 1, v[0] || 0, v[1] || 0] : one[1] === 'scale' ? [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0] : one[1] === 'skewX' ? [1, 0, Math.tan(a), 1, 0, 0] : one[1] === 'skewY' ? [1, Math.tan(a), 0, 1, 0, 0]
          : drwMul(drwMul([1, 0, 0, 1, v[1] || 0, v[2] || 0], drwTurn(a, 1)), [1, 0, 0, 1, -(v[1] || 0), -(v[2] || 0)]);
        if (n.every(Number.isFinite)) m = drwMul(m, n);
      }
      return m;
    }
    // A part of an ellipse as curves, from the way SVG writes it: end points, half axes, turn and two flags
    function drwArc(x0, y0, rx, ry, turn, large, sweep, x, y) {
      rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry) return [[x, y]]; if (x0 === x && y0 === y) return [];
      const co = Math.cos(turn * DEG), si = Math.sin(turn * DEG), dx = (x0 - x) / 2, dy = (y0 - y) / 2, px = co * dx + si * dy, py = -si * dx + co * dy, big = px * px / (rx * rx) + py * py / (ry * ry);
      if (big > 1) { rx *= Math.sqrt(big); ry *= Math.sqrt(big); }
      const low = rx * rx * py * py + ry * ry * px * px, k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - low) / low)), cx = k * rx * py / ry, cy = -k * ry * px / rx, mx = co * cx - si * cy + (x0 + x) / 2, my = si * cx + co * cy + (y0 + y) / 2;
      const a0 = Math.atan2((py - cy) / ry, (px - cx) / rx); let da = Math.atan2((-py - cy) / ry, (-px - cx) / rx) - a0; if (sweep && da < 0) da += TAU; if (!sweep && da > 0) da -= TAU;
      const n = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 2) - 1e-6)), w = 4 / 3 * Math.tan(da / n / 4), at = (u, v) => [mx + rx * u * co - ry * v * si, my + rx * u * si + ry * v * co], out = [];
      for (let i = 0; i < n; i++) { const a = a0 + da * i / n, b = a + da / n, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); out.push([...at(ca - w * sa, sa + w * ca), ...at(cb + w * sb, sb - w * cb), ...(i === n - 1 ? [x, y] : at(cb, sb))]); }
      return out;
    }
    // The letters and numbers of a path as subpaths { x, y, segs, shut }
    function drwPathData(d) {
      const subs = [], mark = /([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g, text = String(d || ''); let at = 0, cur = null, x = 0, y = 0, hx = 0, hy = 0, was = '';
      const peek = () => { mark.lastIndex = at; return mark.exec(text); };
      const num = () => { const m = peek(); if (!m || m[2] === undefined) throw new Error('end'); at = mark.lastIndex; return +m[2]; };
      // the two flags of an arc may stand without a space between them
      const flag = () => { const m = /^[\s,]*([01])/.exec(text.slice(at, at + 40)); if (!m) throw new Error('end'); at += m[0].length; return +m[1]; };
      const open = () => { if (!cur) { cur = { x, y, segs: [], shut: false }; subs.push(cur); } return cur.segs; };
      let cmd = '';
      try {
        for (let guard = 0; guard < DRW_MOST.points; guard++) {
          const m = peek(); if (!m) break;
          if (m[1]) { cmd = m[1]; at = mark.lastIndex; } else if (!cmd || /[Zz]/.test(cmd)) break;
          const rel = cmd === cmd.toLowerCase(), up = cmd.toUpperCase(), bx = rel ? x : 0, by = rel ? y : 0;
          if (up === 'Z') { if (cur) { cur.shut = true; x = cur.x; y = cur.y; } cur = null; }
          else if (up === 'M') { x = bx + num(); y = by + num(); cur = null; cmd = rel ? 'l' : 'L'; }
          else if (up === 'L') { const s = open(), nx = bx + num(), ny = by + num(); s.push([nx, ny]); x = nx; y = ny; }
          else if (up === 'H') { const s = open(); x = bx + num(); s.push([x, y]); }
          else if (up === 'V') { const s = open(); y = by + num(); s.push([x, y]); }
          else if (up === 'C' || up === 'S') { const s = open(), first = up === 'C' ? [bx + num(), by + num()] : /[CS]/.test(was) ? [2 * x - hx, 2 * y - hy] : [x, y], v = [bx + num(), by + num(), bx + num(), by + num()]; s.push([...first, ...v]); hx = v[0]; hy = v[1]; x = v[2]; y = v[3]; }
          else if (up === 'Q' || up === 'T') { const s = open(), q = up === 'Q' ? [bx + num(), by + num()] : /[QT]/.test(was) ? [2 * x - hx, 2 * y - hy] : [x, y], ex = bx + num(), ey = by + num(); s.push([x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y), ex + 2 / 3 * (q[0] - ex), ey + 2 / 3 * (q[1] - ey), ex, ey]); hx = q[0]; hy = q[1]; x = ex; y = ey; }
          else if (up === 'A') { const s = open(), rx = num(), ry = num(), turn = num(), large = flag(), sweep = flag(), ex = bx + num(), ey = by + num(); s.push(...drwArc(x, y, rx, ry, turn, large, sweep, ex, ey)); x = ex; y = ey; }
          was = up;
        }
      } catch (e) { /* a path that breaks off is used as far as it goes */ }
      return subs.filter(s => s.segs.length);
    }
    let drwInk = null;
    // A colour of an SVG as #rrggbb, or null for none
    function drwSvgCol(txt, now, firstStop) {
      let s = String(txt == null ? '' : txt).trim(); if (!s || /^(none|transparent)$/i.test(s)) return null;
      if (/^currentcolor$/i.test(s)) s = now || '#000000';
      const link = /^url\(\s*['"]?#([^'")]+)/.exec(s); if (link) return firstStop(link[1]) || '#8a8a8a';
      if (!/^(#|rgb|hsl)/i.test(s)) { try { drwInk = drwInk || document.createElement('canvas').getContext('2d'); drwInk.fillStyle = '#000000'; drwInk.fillStyle = s; s = String(drwInk.fillStyle); } catch (e) { return '#000000'; } }
      const c = parseColour(s); return c && c.a !== 0 ? '#' + [c.r, c.g, c.b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('') : null;
    }
    // Reads an SVG: { shapes: [{ subs, fill, line, wide, even }], left: { text, picture, other } }. Throws 'large' or 'none'
    function drwSVG(text) {
      if (text.length > DRW_MOST.svg) throw new Error('large');
      const tree = drwXML(text), ids = {}, rules = [], left = { text: 0, picture: 0, other: 0 }, shapes = []; let points = 0;
      const read = txt => { const o = {}; String(txt || '').split(';').forEach(one => { const at = one.indexOf(':'); if (at > 0) o[one.slice(0, at).trim().toLowerCase()] = one.slice(at + 1).replace(/!important/i, '').trim(); }); return o; };
      const walk = el => { if (el.a.id && !ids[el.a.id]) ids[el.a.id] = el; if (el.n === 'style') for (const m of el.t.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) m[1].split(',').forEach(sel => { const q = /^([\w-]+)?(?:([.#])([\w-]+))?$/.exec(sel.trim()); if (q && (q[1] || q[3])) rules.push({ tag: q[1], by: q[2], name: q[3], set: read(m[2]), rank: q[2] === '#' ? 3 : q[2] ? 2 : 1 }); }); el.c.forEach(walk); };
      walk(tree); rules.sort((a, b) => a.rank - b.rank);
      const firstStop = (id, depth) => { const el = ids[id]; if (!el || depth > 4) return null; const stop = el.c.find(c => c.n === 'stop'); if (stop) return drwSvgCol(Object.assign({}, stop.a, read(stop.a.style))['stop-color'] || '#000000', '#000000', () => null); return el.a.href ? firstStop(el.a.href.replace('#', ''), (depth || 0) + 1) : null; };
      const keys = ['fill', 'stroke', 'stroke-width', 'fill-rule', 'color', 'visibility'], skip = /^(defs|symbol|clipPath|mask|pattern|marker|metadata|title|desc|style|script|linearGradient|radialGradient|filter|foreignObject|animate\w*|set)$/;
      const len = (v, full) => { const m = /^\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*(%|[a-z]*)/i.exec(String(v == null ? '' : v)); return m ? +m[1] * (m[2] === '%' ? full / 100 : { mm: 96 / 25.4, cm: 96 / 2.54, in: 96, pt: 96 / 72, pc: 16 }[m[2]] || 1) : 0; };
      const view = (() => { const svg = tree.c.find(c => c.n === 'svg'); if (!svg) throw new Error('none'); const v = (svg.a.viewBox || '').split(/[\s,]+/).map(Number); return v.length === 4 && v.every(Number.isFinite) ? [v[2], v[3]] : [len(svg.a.width, 100) || 100, len(svg.a.height, 100) || 100]; })();
      const show = (el, m, style, depth, ref) => {
        if (depth > 60) return;
        if (skip.test(el.n) && !(ref && el.n === 'symbol')) { if (/^(script|foreignObject)$/.test(el.n)) left.other++; return; }
        const own = {}; keys.concat(['display', 'opacity']).forEach(k => { if (el.a[k] !== undefined) own[k] = el.a[k]; });
        const classes = (el.a.class || '').split(/\s+/); rules.forEach(r => { if ((!r.tag || r.tag === el.n) && (!r.by || (r.by === '#' ? r.name === el.a.id : classes.includes(r.name)))) Object.assign(own, r.set); });
        Object.assign(own, read(el.a.style));
        if (own.display === 'none' || own.opacity === '0') return;
        const now = Object.assign({}, style); keys.forEach(k => { if (own[k] !== undefined && own[k] !== 'inherit') now[k] = own[k]; });
        m = drwMul(m, drwMatrix(own.transform || el.a.transform));
        const n = k => len(el.a[k], /^(y|cy|ry|height|y1|y2)$/.test(k) ? view[1] : view[0]); let subs = null;
        if (/^(svg|g|a|switch|symbol|#)$/.test(el.n)) { if (el.n === 'svg' && depth > 1) m = drwMul(m, [1, 0, 0, 1, n('x'), n('y')]); el.c.forEach(c => show(c, m, now, depth + 1)); return; }
        if (el.n === 'use') { const to = ids[String(el.a.href || '').replace(/^#/, '')]; if (/^#/.test(el.a.href || '') && to && ref !== el && shapes.length < 3000) show(to, drwMul(m, [1, 0, 0, 1, n('x'), n('y')]), now, depth + 12, el); else left.other++; return; }
        if (el.n === 'path') subs = drwPathData(el.a.d);
        else if (el.n === 'line') subs = [{ x: n('x1'), y: n('y1'), segs: [[n('x2'), n('y2')]], shut: false }];
        else if (el.n === 'polyline' || el.n === 'polygon') { const v = (String(el.a.points || '').match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number), segs = []; for (let i = 2; i + 1 < v.length; i += 2) segs.push([v[i], v[i + 1]]); subs = segs.length ? [{ x: v[0], y: v[1], segs, shut: el.n === 'polygon' }] : []; }
        else if (el.n === 'circle' || el.n === 'ellipse') { const rx = n(el.n === 'circle' ? 'r' : 'rx'), ry = n(el.n === 'circle' ? 'r' : 'ry'), x = n('cx'), y = n('cy'); subs = rx > 0 && ry > 0 ? [{ oval: [x, y, x + rx, y, x, y + ry], x: x + rx, y, segs: drwArc(x + rx, y, rx, ry, 0, 0, 1, x - rx, y).concat(drwArc(x - rx, y, rx, ry, 0, 0, 1, x + rx, y)), shut: true }] : []; }
        else if (el.n === 'rect') { const x = n('x'), y = n('y'), w = n('width'), hh = n('height'); let rx = el.a.rx === undefined ? n('ry') : n('rx'), ry = el.a.ry === undefined ? rx : n('ry'); rx = Math.min(rx, w / 2); ry = Math.min(ry, hh / 2); subs = !(w > 0 && hh > 0) ? [] : rx > 0 && ry > 0 ? drwPathData(`M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + hh - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + hh}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + hh - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`) : [{ x, y, segs: [[x + w, y], [x + w, y + hh], [x, y + hh]], shut: true }]; }
        else { if (/^(text|tspan|textPath)$/.test(el.n)) left.text++; else if (el.n === 'image') left.picture++; else left.other++; return; }
        if (now.visibility === 'hidden') return;
        const fill = drwSvgCol(now.fill === undefined ? '#000000' : now.fill, now.color, firstStop), line = drwSvgCol(now.stroke, now.color, firstStop), k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
        if ((!fill && !line) || !(k > 0)) return;
        subs = subs.filter(s => [s.x, s.y, ...s.segs.flat()].every(Number.isFinite)).map(s => { const p = drwDo(m, s.x, s.y), two = v => { const o = []; for (let i = 0; i < v.length; i += 2) o.push(...drwDo(m, v[i], v[i + 1])); return o; }; points += s.segs.length; return { x: p[0], y: p[1], segs: s.segs.map(two), shut: s.shut, oval: s.oval ? two(s.oval) : null }; });
        if (points > DRW_MOST.points) throw new Error('large');
        if (subs.length) shapes.push({ subs, fill, line, wide: line ? (now['stroke-width'] === undefined ? 1 : len(now['stroke-width'], Math.max(...view))) * k : 0, even: now['fill-rule'] === 'evenodd' });
      };
      show(tree, DRW_ID, {}, 0);
      if (!shapes.length) { const e = new Error('none'); e.left = left; throw e; }
      return { shapes, left };
    }

    /* ======================== 2. Photos ======================== */
    // Softens a picture of numbers: two passes of a running mean in each direction
    function drwBlur(src, w, h, r) {
      if (r < 1) return src; let a = src;
      for (let pass = 0; pass < 2; pass++) for (const across of [true, false]) {
        const b = new Float32Array(a.length), n = across ? w : h, rows = across ? h : w, step = across ? 1 : w, next = across ? w : 1;
        for (let row = 0; row < rows; row++) { const o = row * next; let sum = 0; for (let i = -r; i <= r; i++) sum += a[o + Math.max(0, Math.min(n - 1, i)) * step]; for (let i = 0; i < n; i++) { b[o + i * step] = sum / (2 * r + 1); sum += a[o + Math.min(n - 1, i + r + 1) * step] - a[o + Math.max(0, i - r) * step]; } }
        a = b;
      }
      return a;
    }
    // The lightness that divides the picture best into a dark and a light part (Otsu's method)
    function drwDivide(grey) {
      const n = new Array(256).fill(0); let all = 0; grey.forEach(v => { const i = Math.max(0, Math.min(255, Math.round(v))); n[i]++; all += i; });
      let dark = 0, sum = 0, best = -1, lo = 128, hi = 128;
      for (let i = 0; i < 255; i++) { dark += n[i]; sum += i * n[i]; const light = grey.length - dark; if (!dark || !light) continue; const d = sum / dark - (all - sum) / light, v = dark * light * d * d; if (v > best * (1 + 1e-9)) { best = v; lo = hi = i; } else if (v >= best * (1 - 1e-9)) hi = i; }
      return (lo + hi) / 2 + 0.5;
    }
    // The edge between darker and lighter than limit, as closed lines in pixels. Dark lies to the left, so holes run the other way
    function drwTrace(grey, w, h, limit) {
      const W = w + 2, H = h + 2, v = new Float32Array(W * H).fill(-1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = limit - grey[y * w + x]; v[(y + 1) * W + x + 1] = d === 0 ? 1e-4 : d; }
      const next = new Int32Array(2 * W * H).fill(-1);
      for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
        const o = y * W + x, a = v[o] > 0, b = v[o + 1] > 0, c = v[o + W + 1] > 0, d = v[o + W] > 0, kind = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0); if (!kind || kind === 15) continue;
        const T = 2 * o, B = 2 * (o + W), L = 2 * o + 1, R = 2 * (o + 1) + 1, go = (p, q) => { next[p] = q; };
        if (kind === 5 || kind === 10) { const mid = v[o] + v[o + 1] + v[o + W] + v[o + W + 1] > 0; if (kind === 5) { if (mid) { go(R, T); go(L, B); } else { go(L, T); go(R, B); } } else if (mid) { go(T, L); go(B, R); } else { go(T, R); go(B, L); } continue; }
        const way = { 1: [L, T], 2: [T, R], 4: [R, B], 8: [B, L], 3: [L, R], 6: [T, B], 12: [R, L], 9: [B, T], 14: [T, L], 13: [R, T], 11: [B, R], 7: [L, B] }[kind]; go(way[0], way[1]);
      }
      const spot = e => { const o = e >> 1, down = e & 1, p = v[o], q = v[down ? o + W : o + 1], t = p / (p - q), x = o % W - 1, y = Math.floor(o / W) - 1; return down ? [x, y + t] : [x + t, y]; }, loops = [];
      for (let e = 0; e < next.length; e++) { if (next[e] < 0) continue; const pts = []; let at = e; while (next[at] >= 0) { const to = next[at]; next[at] = -1; pts.push(spot(at)); at = to; } if (pts.length > 3) loops.push(pts); }
      return loops;
    }
    const drwArea = pts => { let a = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1]; return a / 2; };
    const drwInside = (p, pts) => { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > p[1]) !== (pts[j][1] > p[1]) && p[0] < pts[i][0] + (p[1] - pts[i][1]) / (pts[j][1] - pts[i][1]) * (pts[j][0] - pts[i][0])) inside = !inside; return inside; };
    // A picture { grey, w, h } as shapes. opts: { limit, soft, least (part of the picture), turnover, tones, show, line, fill }
    function drwPicture(pic, opts) {
      let grey = opts.turnover ? pic.grey.map(v => 255 - v) : pic.grey; grey = drwBlur(grey, pic.w, pic.h, Math.round(opts.soft / 100 * Math.min(pic.w, pic.h) * 0.03));
      const shapes = [], n = Math.max(1, opts.tones), least = Math.max(4, opts.least / 100 * pic.w * pic.h); let dropped = 0;
      for (let i = 0; i < n; i++) {
        const limit = Math.max(1, Math.min(254.5, opts.limit * (1 + 0.55 * (n - 1 - 2 * i) / n)));
        const loops = drwTrace(grey, pic.w, pic.h, limit).map(pts => ({ pts, area: drwArea(pts) })).filter(l => Math.abs(l.area) >= least).sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
        if (loops.length > 160) dropped += loops.splice(160).length;
        const outer = loops.filter(l => l.area < 0).map(l => ({ pts: l.pts, holes: [], size: -l.area }));
        // a hole belongs to the smallest shape round it
        loops.filter(l => l.area > 0).forEach(l => { const home = outer.filter(o => o.size > l.area && drwInside(l.pts[0], o.pts)).sort((a, b) => a.size - b.size)[0]; if (home) home.holes.push(l.pts); });
        const pale = (n - 1 - i) / n * 0.8, mix = hex => '#' + [1, 3, 5].map(at => { const c = parseInt(hex.slice(at, at + 2), 16); return Math.round(c + (255 - c) * pale).toString(16).padStart(2, '0'); }).join('');
        outer.forEach(o => shapes.push({ subs: [o.pts].concat(o.holes).map(pts => ({ loop: pts })), fill: opts.show === 'line' ? null : mix(opts.fill), line: opts.show === 'fill' ? null : opts.line, wide: null, even: false }));
      }
      return { shapes, left: { text: 0, picture: 0, other: 0 }, dropped, soft: opts.soft };
    }

    /* ======================== 3. Shapes to strokes, in their place ======================== */
    // The place that stays farthest from its own copies, in flat mm, and the radius of the circle that is free there
    function drwRoom(sp, R) {
      let best = { x: 0, y: 0, r: 0 };
      const xs = sp.home.map(q => q[0]), ys = sp.home.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), n = 36;
      const shifts = []; if (sp.A) for (let m = -2; m <= 2; m++) for (let k = -2; k <= 2; k++) if (sp.G || k === 0) shifts.push(drwShift(sp, m, k)); if (!shifts.length) shifts.push([0, 0]);
      const ops = sp.first ? sp.ops.slice(0, sp.first) : sp.ops;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * j / n; if (!drwInside([x + 1e-7, y + 1e-7], sp.home)) continue;
        let r = sp.A ? sp.G ? Infinity : sp.H / 2 - Math.abs(y) : R - Math.hypot(x, y);
        ops.forEach((op, at) => shifts.forEach(s => { if (at === 0 && !s[0] && !s[1]) return; const q = drwDo(op, x, y); r = Math.min(r, Math.hypot(q[0] + s[0] - x, q[1] + s[1] - y) / 2); }));
        if (r > best.r * 1.0001) best = { x, y, r };
      }
      return best;
    }
    // Shapes (in any size) as strokes for the generator id. set: { size, turn, near (mm), cols, pw }. Returns the strokes
    function drwFitIn(got, id, set) {
      const P = gxParams(id), R = state.baseRadiusMM || 45, sp = drwSpace(id, P, R), room = drwRoom(sp, R), mm = Math.hypot(sp.place[0], sp.place[1]);
      const all = []; got.shapes.forEach(s => s.subs.forEach(b => { if (b.loop) all.push(...b.loop); else { all.push([b.x, b.y]); let x = b.x, y = b.y; b.segs.forEach(q => { for (let i = 1; i <= (q.length > 2 ? 8 : 1); i++) all.push(drwOn(x, y, q, i / (q.length > 2 ? 8 : 1))); x = q[q.length - 2]; y = q[q.length - 1]; }); } }));
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; all.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; let far = 0; all.forEach(([x, y]) => { far = Math.max(far, Math.hypot(x - cx, y - cy)); });
      const k = room.r * set.size / 100 / (far || 1), more = id === 'draw-sym' ? Math.atan2(room.y, room.x) + Math.PI / 2 : 0;
      const M = drwMul(drwInv(sp.place), drwMul([1, 0, 0, 1, room.x, room.y], drwMul(drwTurn(set.turn * DEG + more, k), [1, 0, 0, 1, -cx, -cy]))), near = Math.max(0.04, Math.min(set.near, room.r * set.size / 100 * Math.max(0.012, set.near / 8))) / mm, out = [];   // a small picture is followed more closely

      const move = v => { const o = []; for (let i = 0; i < v.length; i += 2) o.push(...drwDo(M, v[i], v[i + 1])); return o; };
      const size = s => drwEncode([Object.assign({ w: 0, col: 0, fill: null }, s)]).length;
      got.shapes.forEach(shape => {
        let subs = shape.subs.map(b => {
          if (b.loop) {
            const step = 0.3 / mm, pts = drwEven(b.loop.concat([b.loop[0]]).map(q => drwDo(M, q[0], q[1])), step).slice(0, -1); if (pts.length < 4) return null;
            return Object.assign({ shut: true }, drwCurve(drwSmooth(pts, 1 + got.soft / 25, true), near, 50 + got.soft * 0.8, true));
          }
          if (b.oval) return { k: 2, shut: true, p: move(b.oval) };
          const g = { x: 0, y: 0, segs: b.segs.map(move), shut: b.shut }, p = drwDo(M, b.x, b.y); g.x = p[0]; g.y = p[1];
          const curved = g.segs.some(q => q.length > 2), last = g.segs[g.segs.length - 1], meets = b.shut && Math.hypot(last[last.length - 2] - g.x, last[last.length - 1] - g.y) < 0.5;
          if (!curved) { let pts = [[g.x, g.y]].concat(g.segs); if (meets) pts.pop(); if (b.shut) { pts = drwThin(pts.concat([pts[0]]), near); pts.pop(); } else pts = drwThin(pts, near); return pts.length > 1 ? { k: 0, shut: b.shut && pts.length > 2, p: pts.flat() } : null; }
          const exact = { k: 1, shut: b.shut, p: [g.x, g.y] }; let x = g.x, y = g.y; const add = q => { exact.p.push(...(q.length > 2 ? q : [x + (q[0] - x) / 3, y + (q[1] - y) / 3, x + (q[0] - x) * 2 / 3, y + (q[1] - y) * 2 / 3, q[0], q[1]])); x = q[q.length - 2]; y = q[q.length - 1]; }; g.segs.forEach(add); if (b.shut && !meets) add([g.x, g.y]);
          // many short pieces: the same line in fewer curves
          let pts = drwPts(Object.assign({}, exact, { shut: false })); if (b.shut) pts = pts.slice(0, -1); if (pts.length < 6) return exact;
          pts = drwEven(b.shut ? pts.concat([pts[0]]) : pts, Math.max(1.5, near)); if (b.shut) pts.pop();
          const again = pts.length > 5 ? Object.assign({ shut: b.shut }, drwCurve(pts, near * 0.7, 30, b.shut)) : exact;
          return size(again) < size(exact) * 0.8 ? again : exact;
        }).filter(Boolean);
        subs.forEach(s => { s.p = s.p.map(Math.round); });
        subs = subs.filter(s => { const b = drwBox(s); return Math.max(b[2] - b[0], b[3] - b[1]) >= 2; });
        // holes by counting (evenodd): every other ring is turned round, since the drawing fills by direction
        if (shape.even && shape.fill && subs.length > 1) { const rings = subs.map(s => drwPts(s)); subs = subs.map((s, i) => { const deep = rings.filter((q, j) => j !== i && drwInside(rings[i][0], q)).length, want = deep % 2 ? -1 : 1; return drwArea(rings[i]) * want >= 0 ? s : drwBackwards(s); }); }
        const pen = drwPen(P), own = set.cols === 'file', line = shape.line ? (own ? shape.line : pen.col) : null, wide = shape.wide == null ? (P.pw || 0.4) : shape.wide * k;
        subs.forEach((s, i) => { delete s.geo; delete s.pts; delete s.box; out.push(Object.assign(s, { w: line == null ? 0 : Math.max(1, Math.min(60, Math.round(wide * 10))), col: line == null ? 0 : line, fill: shape.fill == null ? null : own ? shape.fill : pen.fill == null ? pen.col : pen.fill, join: i < subs.length - 1 })); });
      });
      return out;
    }
    function drwBackwards(s) { if (s.k === 2) return Object.assign({}, s, { p: [s.p[0], s.p[1], s.p[2], s.p[3], 2 * s.p[0] - s.p[4], 2 * s.p[1] - s.p[5]] }); const q = []; for (let i = s.p.length - 2; i >= 0; i -= 2) q.push(s.p[i], s.p[i + 1]); return { k: s.k, shut: s.shut, p: q }; }

    /* ======================== 4. The dialog ======================== */
    const DRW_IN = { photo: { limit: 128, soft: 25, least: 0.1, turnover: false, tones: 1, show: 'fill' }, both: { size: 100, turn: 0, near: 0.1, cols: 'file', where: 'here', how: 'new' }, file: null };
    const drwPhotoSet = [
      gR('limit', 'Where dark begins', 128, 5, 250, 1, { tip: 'Everything darker than this becomes a shape. The tool starts at a value that suits the picture.' }),
      gR('soft', 'Smoothing (%)', 25, 0, 100, 5, { tip: 'Softens the picture before it is traced, and rounds the outlines. Higher gives calmer shapes and loses small parts.' }),
      gR('least', 'Leave out spots smaller than (% of the picture)', 0.1, 0, 5, 0.05, { tip: 'Takes out dust, grain and small loose parts.' }),
      gS('show', 'Draw as', 'fill', [['fill', 'Filled shapes'], ['line', 'Outlines'], ['both', 'Filled shapes with outlines']], { tip: 'Whether the dark parts are filled, or only their edge is drawn.' }),
      gB('turnover', 'Trace the light parts instead', false, { tip: 'For a light subject on a dark background.' }),
      gR('tones', 'Tones', 1, 1, 4, 1, { adv: true, tip: 'More than one gives layers from pale to full colour, like a stencil print. It also makes the drawing longer.' })
    ];
    const drwBothSet = [
      gR('size', 'Size (%)', 100, 10, 300, 1, { tip: 'At 100 the picture is as large as it can be without touching its own copies, whatever its shape. Larger lets the copies overlap.' }),
      gR('turn', 'Turn (°)', 0, -180, 180, 1, { tip: 'Turns the picture before it is put in the drawing.' }),
      gS('cols', 'Colours', 'file', [['file', 'As in the picture'], ['pen', 'Those of the pen']], { tip: 'Keeps the colours of an SVG, or uses the line and fill colours that the pen has now. A photo is traced in the colour of the pen.' }),
      gR('near', 'How closely the lines follow (mm)', 0.1, 0.05, 1, 0.05, { adv: true, tip: 'How far a line may lie from the picture. Larger gives fewer points, so the drawing fits in a share link more easily.' }),
      gS('how', 'What is already drawn', 'new', [['new', 'Is replaced'], ['add', 'Stays: the picture is added']], { adv: true, tip: 'Whether the picture takes the place of the drawing or comes on top of it. Undo brings the old drawing back.' }),
      gS('where', 'Put it in', 'here', [['here', 'This drawing'], ['both', 'Both drawing tools']], { adv: true, tip: 'The motif tool and the free drawing with symmetry can both use the picture.' })
    ];
    // The lightness of every point of a photo, made small enough to trace
    function drwGrey(img) {
      const k = Math.min(1, DRW_MOST.side / Math.max(img.width, img.height)), w = Math.max(2, Math.round(img.width * k)), h = Math.max(2, Math.round(img.height * k)), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const c = cv.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, w, h);
      const d = c.getImageData(0, 0, w, h).data, grey = new Float32Array(w * h); for (let i = 0; i < grey.length; i++) grey[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2];
      return { grey, w, h, cv };
    }
    function drwImport(id) {
      const IN = DRW_IN; id = id || drwNowId(); if (!id) return;
      atelierDialog('Bring in an SVG or a photo', (body, close) => {
        const p = document.createElement('p'); p.className = 'text-amber-100/85'; p.textContent = 'The file is read by this page on your own computer. It is never uploaded or sent anywhere, and nothing it links to is loaded.';
        const pick = document.createElement('div'), btn = document.createElement('button'), file = document.createElement('input'), name = document.createElement('span'); pick.className = 'flex items-center gap-2 flex-wrap drw-drop';
        btn.type = 'button'; btn.className = 'brass-btn px-3 py-1 rounded text-xs font-mono-tech'; btn.textContent = 'Choose a file'; file.type = 'file'; file.accept = '.svg,image/svg+xml,image/png,image/jpeg,image/webp,image/gif,image/bmp'; file.className = 'hidden'; file.id = 'drw-file'; file.setAttribute('aria-label', 'Choose a file'); name.className = 'text-xs text-amber-100/70'; name.textContent = 'or drop it here: SVG, PNG, JPEG, WebP, GIF or BMP';
        pick.append(btn, file, name);
        const cols = document.createElement('div'); cols.className = 'drw-cols hidden'; const see = document.createElement('div'), cv = document.createElement('canvas'), note = document.createElement('p'), panel = document.createElement('div'); cv.width = cv.height = 640; cv.className = 'drw-see'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'What will be put in the drawing'); note.className = 'text-xs text-amber-100/80'; note.setAttribute('role', 'status'); panel.className = 'space-y-2'; see.append(cv, note); cols.append(see, panel);
        const say = document.createElement('p'); say.className = 'text-sm text-amber-300'; say.setAttribute('role', 'alert');
        const foot = document.createElement('div'), use = document.createElement('button'); foot.className = 'flex justify-end gap-2'; use.type = 'button'; use.className = 'brass-btn px-3 py-1 rounded text-xs font-mono-tech'; use.textContent = 'Put it in the drawing'; use.disabled = true; foot.append(use);
        body.append(p, pick, say, cols, foot);
        let made = null, timer = 0;
        const make = () => {
          const F = IN.file; if (!F) return; made = null; use.disabled = true;
          try {
            const P = gxParams(id), pen = drwPen(P), hex = c => (typeof c === 'string' ? c : c === 0 || c >= 16 ? (/^#[0-9a-f]{6}$/i.test(state.inkColor) ? state.inkColor : '#241f1c') : DRW_COLS[c][2]), show = IN.photo.show;
            const got = F.pic ? drwPicture(F.pic, Object.assign({}, IN.photo, { line: hex(pen.col), fill: hex(show === 'both' && pen.fill != null ? pen.fill : pen.col) })) : F.svg;
            const set = Object.assign({}, IN.both, F.pic && IN.photo.tones > 1 ? { cols: 'file' } : F.pic ? { cols: 'file' } : {}), strokes = drwFitIn(got, id, set), ink = drwEncode(strokes);
            drwSee(cv, strokes);
            const full = strokes.length > DRW.keep.lines || ink.length > DRW.keep.chars;
            const lines = [strokes.length ? TX('{1} lines and shapes.', strokes.length) : TX('Nothing is left at these settings.')];
            if (full) lines.push(TX('This is more than a drawing can hold. Leave out smaller spots, or let the lines follow less closely.'));
            else if (ink.length * 4 / 3 > DRW_MOST.link * 0.95) lines.push(TX('Too large for a share link; it can be kept as a favourite or a settings file.'));
            if (got.left.text) lines.push(TX('Text is left out. Turn it into outlines first, in the program that made the file.'));
            if (got.left.picture) lines.push(TX('Pictures inside the file are left out.'));
            note.textContent = lines.join(' ');
            if (strokes.length && !full) { made = { got, set }; use.disabled = false; }
          } catch (e) { console.error(e); note.textContent = TX('This file could not be used.'); }
        };
        const later = () => { clearTimeout(timer); timer = setTimeout(make, 60); };
        const panels = () => {
          panel.innerHTML = ''; const F = IN.file, one = document.createElement('div'), two = document.createElement('div'); one.className = two.className = 'space-y-2'; panel.append(one, two);
          if (F.pic) ctlPanel(one, drwPhotoSet, { get: () => IN.photo, set: o => { Object.assign(IN.photo, o); later(); } });
          ctlPanel(two, drwBothSet.filter(q => !(F.pic && q.k === 'cols')), { get: () => IN.both, set: o => { Object.assign(IN.both, o); later(); } });
          cols.classList.remove('hidden');
        };
        const wrong = text => { say.textContent = text; IN.file = null; cols.classList.add('hidden'); use.disabled = true; made = null; };
        const take = async f => {
          if (!f) return; say.textContent = ''; const svg = /\.svg$/i.test(f.name) || f.type === 'image/svg+xml';
          if (f.size > (svg ? DRW_MOST.svg : DRW_MOST.photo)) { wrong(svg ? 'This SVG is larger than 3 MB. Make it simpler first.' : 'This picture is larger than 60 MB. Make it smaller first.'); return; }
          name.textContent = f.name; name.dataset.notr = '';
          if (svg) {
            try { IN.file = { svg: drwSVG(await f.text()) }; } catch (e) { wrong(e.message === 'large' ? 'This SVG has too many parts to be drawn many times over. Make it simpler first.' : 'No lines or shapes were found in this SVG. Text and pictures inside it cannot be used.'); return; }
          } else {
            const url = URL.createObjectURL(f), img = new Image();
            try { await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; }); IN.file = { pic: drwGrey(img) }; } catch (e) { wrong('This picture could not be opened. PNG and JPEG work best.'); return; } finally { URL.revokeObjectURL(url); }
            IN.photo.limit = Math.max(5, Math.min(250, Math.round(drwDivide(IN.file.pic.grey))));
          }
          panels(); make();
        };
        btn.addEventListener('click', () => file.click()); file.addEventListener('change', () => { take(file.files && file.files[0]); file.value = ''; });
        body.addEventListener('dragover', e => { e.preventDefault(); }); body.addEventListener('drop', e => { e.preventDefault(); take(e.dataTransfer && e.dataTransfer.files[0]); });
        use.addEventListener('click', () => {
          clearTimeout(timer); make(); if (!made) return;
          let fine = true; (IN.both.where === 'both' ? [id, id === 'draw-sym' ? 'draw-motif' : 'draw-sym'] : [id]).forEach((to, i) => { const strokes = drwFitIn(made.got, to, made.set), base = IN.both.how === 'add' ? drwBase(gxParams(to)) : []; const ok = i ? drwCommitTo(to, base.concat(strokes)) : drwCommit(to, base.concat(strokes)); fine = fine && ok; });
          if (state.generators.stepIndex < 3) { state.generators.stepIndex = 4; updateHUD(); }
          if (fine) close();
        });
        if (IN.file) { panels(); make(); }
      }, 46);
    }
    // For the tool that is not on screen: its panel must not be built over the other one
    function drwCommitTo(id, strokes) { const H = drwNote(id), ink = drwEncode(strokes); if (ink.length > DRW.keep.chars || strokes.length > DRW.keep.lines) { showToast(TX('The drawing is full: it can hold {1} lines. Rub something out first.', DRW.keep.lines)); return false; } if (ink !== H.now) { H.back.push(H.now); H.fwd = []; H.now = ink; } state.generators.ext[id].ink = ink; return true; }
    // The strokes alone, as large as the picture allows
    function drwSee(cv, strokes) {
      const c = cv.getContext('2d'), W = cv.width; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#fdfaf2'; c.fillRect(0, 0, W, W); if (!strokes.length) return;
      const b = [Infinity, Infinity, -Infinity, -Infinity]; strokes.forEach(s => { const q = drwBox(s); b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2]); b[3] = Math.max(b[3], q[3]); });
      const k = W * 0.9 / Math.max(b[2] - b[0], b[3] - b[1], 1), h = gxHelpers(c, k, 4), mid = [1, 0, 0, 1, -(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2], P = { tint: 'own', alpha: 100 };
      c.save(); c.translate(W / 2, W / 2); const mm = 0.1; drwPaint(Object.assign(h, { c }), { ops: [mid], place: DRW_ID, off: [0, 0], bend: 0, first: 0 }, P, strokes.map(s => Object.assign({}, s, { w: s.w * mm * 100 })), [0], 1e9); c.restore();
    }

    /* ======================== 5. The bar on the drawing ======================== */
    const DRW_ICONS = {
      free: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', line: 'M5 19L19 5', circle: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 11.4v1.2', oval: 'M12 7c5 0 9 2.200 9 5s-4 5-9 5-9-2.200-9-5 4-5 9-5z', box: 'M4 6h16v12H4z', poly: 'M12 3l8 4.600v9L12 21l-8-4.400v-9z',
      erase: 'M4 15L13 6l6 6-7 7H8zM9 10l6 6M12 19h8', move: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3', dress: 'M5 4h11v5H5zM16 6h3v5h-8v3M11 14v6',
      undo: 'M9 5L4 10l5 5M4 10h10a6 6 0 010 12h-3', redo: 'M15 5l5 5-5 5M20 10H10a6 6 0 000 12h3', clear: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', file: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 8.500v.1', keys: 'M3 7h18v10H3zM6 10h1M10 10h1M14 10h1M18 10h.1M8 14h8', full: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5', shut: 'M6 18C2 10 8 4 13 5s8 7 4 11-8 4-11 2z', snap: 'M6 4v8a6 6 0 0012 0V4h-4v8a2 2 0 01-4 0V4zM6 8h4M14 8h4'
    };
    const drwIcon = name => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${DRW_ICONS[name]}"/></svg>`;
    const DRW_BAR = { box: null, sync: null, pop: null };
    function drwBar() {
      const wrap = document.getElementById('canvas-wrapper'); if (!wrap || DRW_BAR.box) return;
      const css = document.createElement('style'); css.textContent = `.drw-bar{position:absolute;z-index:21;left:8px;top:8px;display:flex;flex-direction:column;flex-wrap:wrap;gap:3px;padding:4px;background:rgba(38,25,16,.92);border:1px solid rgba(251,191,36,.4);border-radius:9px;color:#fde9bd;max-height:calc(100% - 120px)}
.drw-bar.drw-flat{position:relative;left:auto;top:auto;flex:none;flex-direction:row;gap:2px;max-height:none;margin-bottom:6px;background:#261910}
.drw-low #step-guide-card{padding:5px 8px;bottom:5px}.drw-low #step-guide-card p{display:none}body.drw-full [data-drwoff]{display:none!important}
.drw-bar button{width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:6px;border:1px solid transparent;background:transparent;color:inherit;cursor:pointer;padding:0}
.drw-bar button:hover{background:rgba(251,191,36,.18)}.drw-bar button[aria-pressed=true]{background:#d9a441;color:#1f140b}.drw-bar button:disabled{opacity:.35;cursor:default}.drw-bar button:focus-visible,.drw-pop button:focus-visible{outline:2px solid #fbbf24;outline-offset:1px}
.drw-dab{display:block;width:18px;height:18px;border-radius:50%;border:1px solid rgba(255,255,255,.75);box-sizing:border-box}.drw-dab.drw-in{border-radius:4px}.drw-none{background:linear-gradient(135deg,#fff 44%,#c0392b 44%,#c0392b 56%,#fff 56%)}
.drw-pop{position:absolute;z-index:30;display:grid;grid-template-columns:repeat(5,30px);gap:4px;padding:8px;background:#261910;border:1px solid rgba(251,191,36,.5);border-radius:9px;color:#fde9bd;font-size:11px}.drw-pop button{width:30px;height:30px;border-radius:6px;border:1px solid transparent;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.drw-pop button[aria-pressed=true]{border-color:#fbbf24}.drw-pop label{grid-column:1/-1;display:flex;align-items:center;gap:8px;justify-content:space-between}.drw-pop input[type=color]{width:44px;height:26px;padding:0;border:0;background:none}
.drw-see{width:100%;max-width:320px;aspect-ratio:1;border-radius:6px;display:block;margin:0 auto 6px}.drw-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.drw-cols.hidden{display:none}`;
      document.head.appendChild(css);
      const box = document.createElement('div'); box.className = 'drw-bar pointer-events-auto'; box.id = 'drw-bar'; box.hidden = true; box.style.display = 'none'; box.setAttribute('role', 'toolbar'); box.setAttribute('aria-label', 'Drawing tools'); wrap.appendChild(box); DRW_BAR.box = box;
      const parts = [], set = o => { const id = drwNowId(); if (id) gxSet(id, o); }, P = () => gxParams(drwNowId());
      const button = (icon, title, run, show) => { const b = document.createElement('button'); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); if (DRW_ICONS[icon]) b.innerHTML = drwIcon(icon); b.addEventListener('click', () => { run(b); show2(); }); box.appendChild(b); if (show) parts.push(() => show(b)); return b; };
      const show2 = () => { if (drwNowId()) parts.forEach(fn => fn()); };
      const press = (b, on) => b.setAttribute('aria-pressed', String(!!on));
      [['free', 'Pen: draw freely (a tap makes a dot)'], ['line', 'Straight line (Shift: every 15°)'], ['circle', 'Circle from its middle'], ['oval', 'Oval from corner to corner (Shift: a circle)'], ['box', 'Rectangle (Shift: a square)'], ['poly', 'Regular polygon'], ['erase', 'Eraser'], ['move', 'Move a line'], ['dress', 'Give a line the thickness and colours of the pen']].forEach(([tool, title]) => button(tool, title, () => set({ tool }), b => press(b, P().tool === tool)));
      const css2 = (key, own) => { const Q = P(), v = Q[key]; if (v === 'none') return null; if (v === 'line') return css2('col', 'own'); if (v === 'own') { const c = drwOwn(Q[own]); return typeof c === 'string' ? c : DRW_COLS[1][2]; } return drwDab(v); };
      const dab = (b, key, own, square) => { const c = css2(key, own); b.innerHTML = `<span class="drw-dab${square ? ' drw-in' : ''}${c ? '' : ' drw-none'}"${c ? ` style="background:${c}"` : ''}></span>`; };
      const colour = (b, key, own, more) => {
        if (DRW_BAR.pop) { const same = DRW_BAR.pop.key === key; shut(); if (same) return; }
        const pop = document.createElement('div'); pop.className = 'drw-pop pointer-events-auto'; pop.key = key; pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', b.title);
        more.concat(DRW_COLS.map(c => [c[0], c[1]])).forEach(([v, label]) => { const one = document.createElement('button'); one.type = 'button'; one.title = label; one.setAttribute('aria-label', label); press(one, P()[key] === v); const c = v === 'none' ? null : v === 'line' ? css2('col', 'own') : drwDab(v); one.innerHTML = `<span class="drw-dab${v === 'line' ? ' drw-in' : ''}${c ? '' : ' drw-none'}"${c ? ` style="background:${c}"` : ''}></span>`; one.addEventListener('click', () => { set({ [key]: v }); shut(); show2(); b.focus(); }); pop.appendChild(one); });
        const lab = document.createElement('label'), word = document.createElement('span'), inp = document.createElement('input'); word.textContent = 'My own colour'; inp.type = 'color'; const now = drwOwn(P()[own]); inp.value = typeof now === 'string' ? now : '#241f1c'; inp.addEventListener('input', () => { set({ [key]: 'own', [own]: inp.value }); show2(); }); lab.append(word, inp); pop.appendChild(lab);
        wrap.appendChild(pop); DRW_BAR.pop = pop; const r = b.getBoundingClientRect(), w = wrap.getBoundingClientRect(), side = !box.classList.contains('drw-flat');
        pop.style.left = Math.max(4, Math.min(w.width - 190, side ? r.right - w.left + 8 : r.left - w.left - 60)) + 'px'; pop.style.top = Math.max(4, Math.min(w.height - 220, side ? r.top - w.top - 20 : r.bottom - w.top + 8)) + 'px';
        const first = pop.querySelector('[aria-pressed=true]') || pop.querySelector('button'); if (first) first.focus();
      };
      const shut = () => { if (DRW_BAR.pop) { DRW_BAR.pop.remove(); DRW_BAR.pop = null; } }; DRW_BAR.shut = shut;
      button('', 'Colour of the line', b => colour(b, 'col', 'own', []), b => dab(b, 'col', 'own', false));
      button('', 'Fill', b => colour(b, 'fill', 'ownf', [['none', 'No fill'], ['line', 'The colour of the line']]), b => dab(b, 'fill', 'ownf', true));
      const steps = [0, 0.2, 0.3, 0.5, 0.8, 1.2, 2, 3, 4.5, 6];
      const thick = button('', 'Pen thickness: press for the next one', () => { const now = P().pw, next = steps.find(v => v > now + 0.01); set({ pw: next === undefined ? 0 : next }); }, b => { const v = P().pw; b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 9H21" stroke="currentColor" stroke-width="${Math.max(0.4, Math.min(9, v * 1.7))}" ${v ? '' : 'stroke-dasharray="1 3" '}stroke-linecap="round"/><text x="12" y="22" font-size="9" text-anchor="middle" fill="currentColor" data-notr>${(+v).toFixed(1)}</text></svg>`; }); void thick;
      button('shut', 'Close every line into a shape', () => set({ shut: !P().shut }), b => press(b, P().shut || P().fill !== 'none'));
      button('snap', 'Snap to the ends of lines, mirrors and corners', () => set({ snap: P().snap === 'off' ? 'marks' : 'off' }), b => press(b, P().snap !== 'off'));
      button('undo', 'Undo (Ctrl+Z)', () => drwUndo(drwNowId()), b => { b.disabled = !drwNote(drwNowId()).back.length; });
      button('redo', 'Redo (Ctrl+Y)', () => drwUndo(drwNowId(), true), b => { b.disabled = !drwNote(drwNowId()).fwd.length; });
      button('clear', 'Clear the drawing', () => drwCommit(drwNowId(), ''), b => { b.disabled = !P().ink; });
      button('file', 'Bring in an SVG or a photo', () => drwImport());
      button('full', 'Large drawing area: hides the rest of the page until you press again', () => full(!document.body.classList.contains('drw-full')), b => press(b, document.body.classList.contains('drw-full')));
      const keys = button('keys', 'Draw with the keyboard: arrows move (Shift: further), Space puts the pen down and lifts it, Esc stops', b => { b.focus(); start(); });
      // Everything beside the drawing goes, up to the page itself; windows that lie over the page stay as they are
      const full = on => {
        document.querySelectorAll('[data-drwoff]').forEach(el => el.removeAttribute('data-drwoff'));
        if (on) for (let at = wrap; at && at !== document.body; at = at.parentElement) [...at.parentElement.children].forEach(el => { if (el !== at && el !== box && !/SCRIPT|STYLE/.test(el.tagName) && !/fixed|absolute/.test(getComputedStyle(el).position)) el.setAttribute('data-drwoff', ''); });
        document.body.classList.toggle('drw-full', on); DRW_BAR.sync(); window.dispatchEvent(new Event('resize')); requestRedraw();
      };
      // the pen by keys: the same steps as with a pointer
      const start = () => { const id = drwNowId(); if (id && !DRW.key) { const sp = drwSpace(id, gxParams(id), state.baseRadiusMM || 45), q = drwRoom(sp, state.baseRadiusMM || 45); DRW.key = { id, p: drwPage(sp, q.x, q.y), from: false }; press(keys, true); requestRedraw(); } };
      const stop = undo => { const K = DRW.key; if (!K) return; if (K.from) GX[K.id].pointer.up(K.p, gxParams(K.id), undo ? { type: 'pointercancel' } : null); DRW.key = null; press(keys, false); requestRedraw(); };
      keys.addEventListener('blur', () => stop(false));
      keys.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); });
      keys.addEventListener('keydown', e => {
        const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (e.ctrlKey || e.metaKey) return;
        if (e.key === 'Escape') { if (DRW.key) { e.stopPropagation(); e.preventDefault(); stop(true); } return; }
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!DRW.key) { start(); return; } const K = DRW.key, own = GX[K.id].pointer, Q = gxParams(K.id); if (K.from) { own.up(K.p, Q, null); K.from = false; } else { own.down(K.p, Q, null); K.from = true; } show2(); requestRedraw(); return; }
        if (!way) return; e.preventDefault(); e.stopPropagation(); if (!DRW.key) start(); const K = DRW.key; if (!K) return; const by = e.shiftKey ? 5 : e.altKey ? 0.2 : 1, R = (state.baseRadiusMM || 45) * 1.2;
        K.p = [Math.max(-R, Math.min(R, K.p[0] + way[0] * by)), Math.max(-R, Math.min(R, K.p[1] + way[1] * by))]; if (K.from) GX[K.id].pointer.move(K.p, gxParams(K.id), null); requestRedraw();
      });
      document.addEventListener('pointerdown', e => { if (DRW_BAR.pop && !DRW_BAR.pop.contains(e.target) && !box.contains(e.target)) shut(); }, true);
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && DRW_BAR.pop) { e.stopPropagation(); shut(); return; }
        if (e.key === 'Escape' && !DRW.key && document.body.classList.contains('drw-full')) { e.stopPropagation(); full(false); show2(); return; }
        const id = drwNowId(), letter = e.key.toLowerCase(); if (!id || !(e.ctrlKey || e.metaKey) || e.altKey || (letter !== 'z' && letter !== 'y') || [...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].some(el => el.getClientRects().length)) return;   // an open window has its own keys
        const tag = (e.target && e.target.tagName) || ''; if (/SELECT|TEXTAREA/.test(tag) || (tag === 'INPUT' && !/^(checkbox|range|color)$/.test(e.target.type))) return;
        e.preventDefault(); e.stopImmediatePropagation(); drwUndo(id, letter === 'y' || e.shiftKey); show2();
      }, true);
      let was = '';
      DRW_BAR.sync = () => {
        const id = drwNowId(), on = !!id && !!drawingView(); if (box.hidden === on) { box.hidden = !on; box.style.display = on ? '' : 'none'; if (!on) shut(); }
        // on a small screen the bar lies above the drawing, not on it, and the step card keeps only its buttons
        const main = wrap.parentElement, flat = on && (main.clientWidth < 640 || main.clientHeight < 560), low = on && main.clientHeight < 520;
        if (flat !== box.classList.contains('drw-flat') || low !== wrap.classList.contains('drw-low')) {
          box.classList.toggle('drw-flat', flat); wrap.classList.toggle('drw-low', low); if (flat) main.insertBefore(box, wrap); else wrap.appendChild(box);
          setTimeout(() => window.dispatchEvent(new Event('resize')), 0);
        }
        if (!on) { was = ''; if (document.body.classList.contains('drw-full')) full(false); return; }
        const Q = gxParams(id), H = drwNote(id), key = [id, Q.tool, Q.col, Q.own, Q.fill, Q.ownf, Q.pw, Q.shut, Q.snap, H.back.length, H.fwd.length, !!Q.ink, state.inkColor, state.illumination].join('|'); if (key !== was) { was = key; show2(); }
      };
      // the page draws again after every change: that is when the bar looks at the settings
      canvasTool({ id: 'draw-bar', active: () => { DRW_BAR.sync(); return false; } });
      ['click', 'change', 'keyup'].forEach(kind => document.addEventListener(kind, () => setTimeout(DRW_BAR.sync, 0)));
    }
    // The colour of a named pen as it is on the page now
    function drwDab(v) { const at = DRW_COLS.findIndex(c => c[0] === v); return at === 0 ? state.inkColor : at >= 16 ? gxHelpers(null, 1, 4).fill(at - 16) : DRW_COLS[at] ? DRW_COLS[at][2] : '#241f1c'; }

    /* ======================== 6. Too large for a link ======================== */
    function drwLinkGuard() {
      const btn = document.getElementById('btn-share'); if (!btn || !btn.parentNode) return;
      document.addEventListener('click', e => {
        if (!drwNowId() || !btn.contains(e.target)) return; const long = shareLink().length; if (long <= DRW_MOST.link) return;
        e.stopImmediatePropagation(); e.preventDefault();
        atelierDialog('Share these settings', body => {
          const p = document.createElement('p'); p.textContent = TX('This drawing is too large for a link. The link would be {1} characters long, and mail and chat programs often cut such links off, so it would not open. No link was made.', long);
          const q = document.createElement('p'); q.className = 'text-amber-100/80'; q.textContent = 'To pass it on, save the settings as a file (Ctrl+S) and send that. To make it smaller, rub out small lines, or bring the picture in again and let its lines follow less closely.'; body.append(p, q);
        });
      }, true);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { drwBar(); drwLinkGuard(); }); else { drwBar(); drwLinkGuard(); }
