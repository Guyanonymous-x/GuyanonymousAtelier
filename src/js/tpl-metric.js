    /**
     * V6.1: teaching the metric system, kindergarten to grade 6 and beyond (Dave, 17 December 2026; the plan is
     * Releases/V5/planning/metric/METRIC-PLAN.md, its grade table approved by Dave). This file: the shared pieces
     * (the prefix colours, numbers written SI style, the staircase of units, rulers, benchmark pictures) and template
     * 407, the info sheets for each grade. tpl-metric2.js has the practice sheets (408) and the hands-on tools (409).
     * Metric only: the US customary units get their own templates (Dave: "Treat the Metric and imperial systems as
     * separate").
     */
    const METRIC = (() => {
      const CAT = 'Maths, science & technical';
      const NB = ' ';
      const lang = () => (typeof I18N !== 'undefined' && I18N.cur) || 'en';
      // The seven steps, biggest first: prefix, symbol, power of ten, colour. A prefix keeps its colour on every sheet.
      const STEPS = [['kilo', 'k', 3, '#c0392b'], ['hecto', 'h', 2, '#d35400'], ['deca', 'da', 1, '#9a7d0a'], ['', '', 0, '#1e8449'],
        ['deci', 'd', -1, '#148f77'], ['centi', 'c', -2, '#1f618d'], ['milli', 'm', -3, '#6c3483']];
      const BASES = { len: ['metre', 'm'], mass: ['gram', 'g'], cap: ['litre', 'L'] };
      const unit = (m, i) => ({ name: STEPS[i][0] + BASES[m][0], sym: STEPS[i][1] + BASES[m][1], pow: STEPS[i][2], i });
      const GREY = '#4a4a4a';
      const col = (P, i) => (P.mColour === false ? GREY : STEPS[i][3]);
      const PLACES = { 3: 'thousands', 2: 'hundreds', 1: 'tens', 0: 'ones', '-1': 'tenths', '-2': 'hundredths', '-3': 'thousandths' };
      const UP = '#a93226', DOWN = '#1e6b3a';

      function hex6(c) { c = String(c || '#3f75a6'); return /^#[0-9a-f]{3}$/i.test(c) ? '#' + c.slice(1).split('').map(x => x + x).join('') : /^#[0-9a-f]{6}$/i.test(c) ? c : '#3f75a6'; }
      function tint(c, k) { const n = parseInt(hex6(c).slice(1), 16); const f = v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); }

      // ---- numbers, SI style: no space in a four-digit number, a space between groups of three from five digits on,
      // a decimal point in English and a decimal comma in French and Spanish ----
      function group(s, frac) { if (s.length < 5) return s; return frac ? s.replace(/(\d{3})(?=\d)/g, '$1' + NB) : s.replace(/\B(?=(\d{3})+(?!\d))/g, NB); }
      function dec(n, e) { // n × 10^e, n a whole number
        let d = String(Math.round(Math.abs(n))), i, f = '';
        if (e >= 0) i = d === '0' ? '0' : d + '0'.repeat(e);
        else { d = d.padStart(-e + 1, '0'); i = d.slice(0, d.length + e); f = d.slice(d.length + e).replace(/0+$/, ''); }
        i = i.replace(/^0+(?=\d)/, '');
        return (n < 0 ? '-' : '') + group(i) + (f ? (lang() === 'en' ? '.' : ',') + group(f, true) : '');
      }
      function num(x) { const s = (+x).toFixed(9).replace(/\.?0+$/, ''); const [a, b = ''] = s.split('.'); return dec(+(a + b), -b.length); }
      const q = (x, u) => num(x) + NB + u;   // a quantity: number and symbol

      // ---- text ----
      const tw = (s, size) => pdfTextWidth(String(s)) * size / 1000;   // width of text drawn as it is (numbers and symbols)
      // a no-break space holds: 2 cm stays together, and so does French punctuation with the word before it
      const wrapLines = I18N.wrapper(function (g, s, w, size) {
        const out = []; let cur = '';
        String(s || '').replace(/(\d) (?=(?:cm|mm|m|km)(?:[\s.,;:)?!]|$))/g, '$1' + NB).split(/[ \t\r\n]+/).filter(Boolean).forEach(t => { const n = cur ? cur + ' ' + t : t; if (cur && g.textWidth(n, size) > w) { out.push(cur); cur = t; } else cur = n; });
        if (cur) out.push(cur);
        return out;
      }, 1);
      // wrapped text; returns the y below it
      function para(g, s, x, y, w, o) {
        o = o || {}; const size = o.size || 3.2, lh = o.lh || size * 1.42;
        const L = wrapLines(g, s, w, size * (o.bold ? 1.07 : 1));
        L.forEach((t, k) => g.text(t, x, y + k * lh, Object.assign({}, o, { size })));
        return y + L.length * lh;
      }
      function fit(g, s, x, y, w, o) { let size = o.size || 3; while (size > 1.4 && g.textWidth(s, size) * (o.bold ? 1.07 : 1) > w) size -= 0.1; g.text(s, x, y, Object.assign({}, o, { size })); return size; }
      function fitFree(g, s, x, y, w, o) { let size = o.size || 3; while (size > 1.4 && tw(s, size) * (o.bold ? 1.07 : 1) > w) size -= 0.1; g.text(s, x, y, Object.assign({}, o, { size, free: true })); return size; }

      // ---- drawing pieces ----
      function arrow(g, x1, y1, x2, y2, c, w) {
        g.line(x1, y1, x2, y2, { c, w: w || 0.4 });
        const a = Math.atan2(y2 - y1, x2 - x1), s = 1.8;
        g.poly([[x2, y2], [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)], [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)]], null, true, c);
      }
      function tick(g, x, y, s, c) { g.poly([[x - s * 0.5, y], [x - s * 0.12, y + s * 0.4], [x + s * 0.55, y - s * 0.45]], { c: c || DOWN, w: s * 0.16, cap: 'round', join: 'round' }, false); }
      function cross(g, x, y, s, c) { const o = { c: c || UP, w: s * 0.16, cap: 'round' }; g.line(x - s * 0.4, y - s * 0.4, x + s * 0.4, y + s * 0.4, o); g.line(x - s * 0.4, y + s * 0.4, x + s * 0.4, y - s * 0.4, o); }
      function head(g, P, A, title, sub, nameLine) {
        let y = A.y;
        if (nameLine) {
          const w = A.w; g.text('Name:', A.x, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + 12, y + 5.6, A.x + w * 0.62, y + 5.6, { c: P.ink, w: 0.2 });
          g.text('Date:', A.x + w * 0.66, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + w * 0.66 + 11, y + 5.6, A.x + w, y + 5.6, { c: P.ink, w: 0.2 }); y += 8;
        }
        fit(g, title, A.x + A.w / 2, y + 7, A.w, { size: 6.4, bold: true, align: 'center', c: P.textCol });
        if (sub) fit(g, sub, A.x + A.w / 2, y + 12.5, A.w, { size: 3.2, italic: true, align: 'center', c: '#666666' });
        return y + (sub ? 17 : 12);
      }
      function panel(g, P, x, y, w, h, title, c) {
        c = hex6(c || P.ink2);
        g.rect(x, y, w, h, { c, w: 0.35 }, tint(c, 0.95));
        if (title) { g.rect(x, y, w, 7, null, c); fit(g, title, x + 2.5, y + 5, w - 5, { size: 3.6, bold: true, c: '#ffffff' }); }
        return y + (title ? 7 : 0);
      }
      // a panel whose height fits its text; returns the y below it
      function textPanel(g, P, x, y, w, title, text, c, o) {
        o = o || {}; const size = o.size || 3.3, lh = size * 1.42;
        const n = wrapLines(g, text, w - 8, size).length;
        const h = 7 + 6 + n * lh + 1;
        panel(g, P, x, y, w, h, title, c);
        para(g, text, x + 4, y + 13, w - 8, { size, c: P.textCol });
        return y + h;
      }
      // a curved hop from x1 to x2 above the line y, with an arrowhead at x2
      function hop(g, x1, x2, y, c) {
        const cx = (x1 + x2) / 2, rx = Math.abs(x2 - x1) / 2, ry = Math.min(4, rx * 0.8), pts = [];
        for (let k = 0; k <= 16; k++) { const t = Math.PI * k / 16; pts.push([cx - Math.cos(t) * rx * Math.sign(x2 - x1), y - Math.sin(t) * ry]); }
        g.poly(pts, { c, w: 0.35 }, false);
        const d = Math.sign(x2 - x1);
        g.poly([[x2, y], [x2 - d * 1.6, y - 1.4], [x2 + d * 0.2, y - 1.8]], null, true, c);
      }
      // "Try it": a panel from y to the bottom of the page, if there is room; fn(x, y, w, h) draws inside
      function tryIt(g, P, A, y, fn, title) {
        const h = A.y + A.h - y;
        if (h < 30) return;
        panel(g, P, A.x, y, A.w, h, title || 'Try it', P.mColour === false ? GREY : '#5d6d7e');
        fn(A.x + 4, y + 11, A.w - 8, h - 13);
      }
      // a table to fill in: column titles, first-column entries (more rows are left blank)
      function fillTable(g, P, x, y, w, h, cols, first, o) {
        o = o || {};
        const n = Math.max(first.length, Math.min(o.max || 8, Math.floor((h - 9) / 11))), rh = Math.min(14, (h - 9) / Math.max(1, n));
        const tot = cols.reduce((s2, c2) => s2 + (c2[1] || 1), 0), xs = [x];
        cols.forEach(c2 => xs.push(xs[xs.length - 1] + w * (c2[1] || 1) / tot));
        g.rect(x, y, w, 8, null, '#e8ecef');
        cols.forEach((c2, k) => fit(g, c2[0], (xs[k] + xs[k + 1]) / 2, y + 5.5, xs[k + 1] - xs[k] - 2, { size: 3.3, bold: true, align: 'center', c: P.textCol }));
        for (let r = 0; r < n; r++) {
          const yy = y + 8 + r * rh;
          g.line(x, yy + rh, x + w, yy + rh, { c: '#bbbbbb', w: 0.2 });
          if (first[r]) fit(g, first[r], xs[0] + 2, yy + rh * 0.65, xs[1] - xs[0] - 4, { size: 3.3, c: P.textCol });
          cols.forEach((c2, k) => { if (k && c2[2]) fitFree(g, c2[2], xs[k + 1] - 2, yy + rh * 0.65, 12, { size: 3, align: 'right', c: '#888888' }); });
        }
        g.rect(x, y, w, 8 + n * rh, { c: '#999999', w: 0.25 });
        xs.slice(1, -1).forEach(xx => g.line(xx, y, xx, y + 8 + n * rh, { c: '#bbbbbb', w: 0.2 }));
        return y + 8 + n * rh;
      }
      // fill-in items "4.2 km = ____ m" in columns
      function blanks(g, P, x, y, w, h, items, cols) {
        cols = cols || 2; const rows = Math.ceil(items.length / cols), rh = Math.min(14, h / Math.max(1, rows)), cw = w / cols;
        items.forEach((it, k) => {
          const cx = x + (k % cols) * cw, cy = y + Math.floor(k / cols) * rh + rh * 0.6;
          const [a, b] = it.split('___');
          g.text(String(k + 1) + '.', cx, cy, { size: 3.4, c: '#888888', free: true });
          g.text(a, cx + 7, cy, { size: 4, c: P.textCol, free: true });
          const lx = cx + 7 + tw(a, 4) + 1;
          g.line(lx, cy + 0.6, lx + 24, cy + 0.6, { c: P.ink, w: 0.25 });
          if (b) g.text(b, lx + 25.5, cy, { size: 4, c: P.textCol, free: true });
        });
      }
      // a row of word chips; returns the y below
      function chips(g, P, words, x, y, w, c) {
        let cx = x, cy = y; const h = 7, size = 3.2;
        words.forEach(s => {
          const ww = g.textWidth(s, size) + 6;
          if (cx + ww > x + w) { cx = x; cy += h + 2.5; }
          g.rect(cx, cy, ww, h, { c: c || P.ink2, w: 0.3 }, tint(c || P.ink2, 0.9));
          g.text(s, cx + ww / 2, cy + 4.9, { size, align: 'center', c: P.textCol });
          cx += ww + 2.5;
        });
        return cy + h;
      }

      /* The staircase: one coloured step for each unit, biggest on the left, each step lower than the last.
         Above the steps: × going down to the next smaller unit, ÷ going back up. idx: STEPS indexes, biggest first.
         o.values: each unit's size in the main unit; o.hide(k, what): leave a name, sym or value blank (worksheets).
         Returns { bw, x0 } for anything drawn to line up under it. */
      function stairs(g, P, x, y, w, h, meas, idx, o) {
        o = o || {};
        const n = idx.length, bw = w / n, top = y + 21, band = 9, rise = Math.max(1.5, Math.min(8, (h - 21 - band - (o.values ? 14 : 7)) / Math.max(1, n - 1)));
        for (let k = 0; k + 1 < n; k++) {
          const f = dec(1, STEPS[idx[k]][2] - STEPS[idx[k + 1]][2]), cx = x + (k + 1) * bw, ay = y + 10, by = y + 15.5, L = Math.min(bw * 0.34, 10);
          arrow(g, cx - L, ay, cx + L, ay, DOWN, 0.35); g.text('× ' + f, cx, ay - 1.2, { size: 2.7, bold: true, align: 'center', c: DOWN, free: true });
          arrow(g, cx + L, by, cx - L, by, UP, 0.35); g.text('÷ ' + f, cx, by + 3.4, { size: 2.7, bold: true, align: 'center', c: UP, free: true });
        }
        const hide = o.hide || (() => false);
        idx.forEach((si, k) => {
          const bx = x + k * bw + 0.5, by = top + k * rise, c = col(P, si), u = unit(meas, si), cw = bw - 1, cx = bx + cw / 2;
          g.rect(bx, by, cw, y + h - by, { c, w: 0.4 }, tint(c, 0.88));
          g.rect(bx, by, cw, band, null, c);
          if (!hide(k, 'sym')) fitFree(g, u.sym, cx, by + 6.6, cw - 2, { size: 5, bold: true, align: 'center', c: '#ffffff' });
          else g.rect(cx - Math.min(9, cw / 2 - 2), by + 1.5, Math.min(18, cw - 4), band - 3, { c: '#ffffff', w: 0.3 }, '#ffffff');
          const room = y + h - (by + band);
          if (room < 6) return;
          if (!hide(k, 'name')) fit(g, u.name, cx, by + band + 4.6, cw - 1.5, { size: 2.9, bold: true, align: 'center', c });
          else g.line(bx + 2, by + band + 5, bx + cw - 2, by + band + 5, { c: P.ink, w: 0.2 });
          if (o.values) {
            const vy = by + band + 10;
            if (u.pow === 0) fit(g, 'the main unit', cx, vy, cw - 1.5, { size: 2.6, italic: true, align: 'center', c: P.textCol });
            else if (!hide(k, 'value')) fitFree(g, '1 ' + u.sym + ' = ' + dec(1, u.pow) + ' ' + BASES[meas][1], cx, vy, cw - 1.5, { size: 2.6, align: 'center', c: P.textCol });
            else { fitFree(g, '1 ' + u.sym + ' =', bx + 1.5, vy, cw * 0.4, { size: 2.6, c: P.textCol }); g.line(bx + cw * 0.45, vy + 0.5, bx + cw - 1.5, vy + 0.5, { c: P.ink, w: 0.2 }); }
          }
        });
        const l1 = 'to a smaller unit: multiply', l2 = 'to a bigger unit: divide';
        arrow(g, x, y + 2.2, x + 6, y + 2.2, DOWN, 0.35); fit(g, l1, x + 8, y + 3.2, w / 2 - 10, { size: 2.9, italic: true, c: DOWN });
        arrow(g, x + w / 2 + 6, y + 2.2, x + w / 2, y + 2.2, UP, 0.35); fit(g, l2, x + w / 2 + 8, y + 3.2, w / 2 - 10, { size: 2.9, italic: true, c: UP });
        return { bw, x0: x, bottom: y + h };
      }

      /* The place-value chart lined up under a seven-step staircase, with one number written once and read in every unit */
      function placeChart(g, P, x, y, w, meas, digits, oneAt) {
        const n = 7, bw = w / n, hh = 8, rh = 10;
        STEPS.forEach((s, k) => {
          const bx = x + k * bw, c = col(P, k);
          g.rect(bx, y, bw, hh, { c: '#ffffff', w: 0.3 }, c);
          fit(g, PLACES[String(s[2])], bx + bw / 2, y + 5.3, bw - 1.5, { size: 2.7, bold: true, align: 'center', c: '#ffffff' });
          g.rect(bx, y + hh, bw, rh, { c, w: 0.3 }, '#ffffff');
          if (digits[k] != null) g.text(String(digits[k]), bx + bw / 2, y + hh + 7.3, { size: 6, bold: true, align: 'center', c: P.textCol, free: true });
        });
        // the decimal point, just after the column of the unit the number is read in
        const px = x + (oneAt + 1) * bw;
        g.circle(px, y + hh + rh - 1.6, 1.1, null, UP);
        return y + hh + rh;
      }

      /* A ruler drawn at true size (scale 1) or bigger. Horizontal, zero at x. mm: millimetre ticks too. */
      function ruler(g, P, x, y, cm, o) {
        o = o || {}; const s = o.scale || 1, L = cm * 10 * s, h = o.h || 13 * Math.min(2, Math.max(1, s * 0.6));
        g.rect(x - 3 * s, y, L + 3 * s + Math.max(9, 6 * s), h, { c: '#8a6d3b', w: 0.35 }, o.fill || '#fbf0d0');
        const segs = [];
        for (let m = 0; m <= cm * 10; m++) {
          const isCm = m % 10 === 0, isHalf = m % 5 === 0;
          if (!o.mm && !isCm) continue;
          const len = isCm ? h * 0.42 : isHalf ? h * 0.3 : h * 0.2;
          segs.push([x + m * s, y, x + m * s, y + len]);
        }
        g.lines(segs, { c: '#3a3a3a', w: 0.22, abs: true });
        for (let c = 0; c <= cm; c++) g.text(String(c), x + c * 10 * s, y + h * 0.42 + 3.6 * Math.min(1.6, s * 0.7), { size: 3 * Math.min(1.6, s * 0.7), align: 'center', c: '#3a3a3a', free: true });
        g.text('cm', x + L + Math.max(9, 6 * s) - 1.2, y + h - 1.5, { size: 2.6, align: 'right', c: '#6b5a2e', free: true });
        return y + h;
      }

      /* Small pictures for the benchmarks: each fits a box of size s centred on cx, cy */
      const ICON = {
        dime(g, cx, cy, s) { g.circle(cx, cy - s * 0.12, s * 0.27, { c: '#7f8c8d', w: 0.3 }, '#d5d8dc'); g.text('10¢', cx, cy - s * 0.08, { size: s * 0.16, bold: true, align: 'center', c: '#566573', free: true }); g.rect(cx - s * 0.32, cy + s * 0.28, s * 0.64, 1.2, { c: '#7f8c8d', w: 0.15 }, '#bfc9ca'); },
        finger(g, cx, cy, s) { const w = 10, top = cy - s * 0.35, bot = cy + s * 0.42, pts = []; for (let k = 0; k <= 16; k++) { const a = Math.PI + Math.PI * k / 16; pts.push([cx + w / 2 * Math.cos(a), top + w / 2 + w / 2 * Math.sin(a)]); } g.poly([[cx - w / 2, bot]].concat(pts).concat([[cx + w / 2, bot]]), { c: '#a0522d', w: 0.35 }, false, '#f5cba7'); g.rect(cx - w * 0.3, top + 1.2, w * 0.6, w * 0.55, { c: '#c0392b', w: 0.15 }, '#fdebd0'); },
        hand(g, cx, cy, s) { const pw = s * 0.5, x0 = cx - pw / 2, y0 = cy - s * 0.05; g.rect(x0, y0, pw, s * 0.42, { c: '#a0522d', w: 0.3 }, '#f5cba7'); for (let k = 0; k < 4; k++) g.rect(x0 + k * pw / 4 + 0.4, y0 - s * 0.36, pw / 4 - 0.8, s * 0.36, { c: '#a0522d', w: 0.3 }, '#f5cba7'); },
        door(g, cx, cy, s) { const w = s * 0.42, h = s * 0.86, x0 = cx - w / 2, y0 = cy - h / 2; g.rect(x0, y0, w, h, { c: '#6e2c00', w: 0.35 }, '#dc7633'); g.circle(x0 + w * 0.8, y0 + h * 0.55, s * 0.035, null, '#f7dc6f'); g.line(cx - s * 0.45, y0 + h, cx + s * 0.45, y0 + h, { c: '#555555', w: 0.35 }); arrow(g, x0 - 2.2, y0 + h, x0 - 2.2, y0 + h * 0.55, UP, 0.3); },
        clip(g, cx, cy, s) { // a paper clip: three nested loops drawn as one line
          const w = s * 0.22, L = s * 0.75, x0 = cx - L / 2;
          const arc = (x, yc, r, a0, a1) => { const o = []; for (let k = 0; k <= 12; k++) { const a = a0 + (a1 - a0) * k / 12; o.push([x + r * Math.cos(a), yc + r * Math.sin(a)]); } return o; };
          const path = [[x0 + L * 0.25, cy + w * 0.12], [x0 + L * 0.85, cy + w * 0.12]].concat(arc(x0 + L * 0.85, cy - w * 0.08, w * 0.2, Math.PI / 2, -Math.PI / 2))
            .concat([[x0 + L * 0.12, cy - w * 0.28]]).concat(arc(x0 + L * 0.12, cy, w * 0.28, -Math.PI / 2, -Math.PI * 1.5)).concat([[x0 + L, cy + w * 0.28]])
            .concat(arc(x0 + L, cy + w * 0.02, w * 0.26, Math.PI / 2, -Math.PI / 2)).concat([[x0 + L * 0.3, cy - w * 0.24]]);
          g.poly(path, { c: '#5d6d7e', w: 0.45, join: 'round', cap: 'round' }, false); },
        carton(g, cx, cy, s) { const w = s * 0.4, h = s * 0.55, x0 = cx - w / 2, y0 = cy - h / 2 + s * 0.1; g.rect(x0, y0, w, h, { c: '#2e4053', w: 0.35 }, '#ebf5fb'); g.poly([[x0, y0], [x0 + w * 0.15, y0 - s * 0.16], [x0 + w * 0.85, y0 - s * 0.16], [x0 + w, y0]], { c: '#2e4053', w: 0.35 }, false, '#d6eaf8'); g.rect(x0 + w * 0.35, y0 - s * 0.24, w * 0.3, s * 0.08, { c: '#2e4053', w: 0.3 }, '#d6eaf8'); g.text('1 L', cx, y0 + h * 0.6, { size: s * 0.15, bold: true, align: 'center', c: '#1f618d', free: true }); },
        drops(g, cx, cy, s) { [[-0.22, 0.08], [0, -0.12], [0.22, 0.1]].forEach(([dx, dy]) => { const x = cx + dx * s, y = cy + dy * s, r = s * 0.09, pts = [[x, y - r * 2.4]]; for (let k = 0; k <= 14; k++) { const a = -Math.PI * 0.15 + Math.PI * 1.3 * k / 14; pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } g.poly(pts, { c: '#2471a3', w: 0.3 }, true, '#aed6f1'); }); },
        spoon(g, cx, cy, s) { g.ellipse(cx - s * 0.2, cy, s * 0.17, s * 0.11, 0, { c: '#7f8c8d', w: 0.35 }, '#e5e8e8'); g.rect(cx - s * 0.03, cy - s * 0.03, s * 0.42, s * 0.06, { c: '#7f8c8d', w: 0.3 }, '#e5e8e8'); },
        road(g, cx, cy, s) { g.poly([[cx - s * 0.45, cy + s * 0.4], [cx - s * 0.08, cy - s * 0.35], [cx + s * 0.08, cy - s * 0.35], [cx + s * 0.45, cy + s * 0.4]], { c: '#555555', w: 0.3 }, true, '#aab7b8'); g.line(cx, cy + s * 0.38, cx, cy - s * 0.33, { c: '#ffffff', w: 0.5, dash: [1.6, 1.4] }); g.rect(cx + s * 0.2, cy - s * 0.3, s * 0.22, s * 0.14, { c: '#145a32', w: 0.3 }, '#1e8449'); g.text('km', cx + s * 0.31, cy - s * 0.2, { size: s * 0.1, bold: true, align: 'center', c: '#ffffff', free: true }); g.line(cx + s * 0.31, cy - s * 0.16, cx + s * 0.31, cy + s * 0.02, { c: '#555555', w: 0.3 }); },
        stick(g, cx, cy, s) { const w = s * 0.9, x0 = cx - w / 2; for (let k = 0; k < 10; k++) g.rect(x0 + k * w / 10, cy - s * 0.06, w / 10, s * 0.12, { c: '#7d6608', w: 0.2 }, k % 2 ? '#f9e79f' : '#f4d03f'); },
        bottle(g, cx, cy, s) { const w = s * 0.3, h = s * 0.6, x0 = cx - w / 2, y0 = cy - h / 2 + s * 0.08; g.rect(x0, y0, w, h, { c: '#21618c', w: 0.35 }, '#d4e6f1'); g.rect(cx - w * 0.22, y0 - s * 0.16, w * 0.44, s * 0.16, { c: '#21618c', w: 0.3 }, '#d4e6f1'); g.rect(cx - w * 0.26, y0 - s * 0.22, w * 0.52, s * 0.07, null, '#2874a6'); g.text('1 kg', cx, y0 + h * 0.6, { size: s * 0.12, bold: true, align: 'center', c: '#1b4f72', free: true }); },
        step(g, cx, cy, s) { [[-0.2, 0.15], [0.2, -0.12]].forEach(([dx, dy]) => { g.ellipse(cx + dx * s, cy + dy * s, s * 0.09, s * 0.17, 0.2, { c: '#6e2c00', w: 0.3 }, '#edbb99'); }); arrow(g, cx - s * 0.42, cy + s * 0.42, cx + s * 0.42, cy + s * 0.42, DOWN, 0.3); },
        bus(g, cx, cy, s) { const w = s * 0.9, h = s * 0.36, x0 = cx - w / 2, y0 = cy - h / 2; g.rect(x0, y0, w, h, { c: '#7d6608', w: 0.35 }, '#f4d03f'); for (let k = 0; k < 5; k++) g.rect(x0 + 2 + k * (w - 4) / 5, y0 + 1.5, (w - 4) / 5 - 1, h * 0.35, { c: '#7d6608', w: 0.2 }, '#d6eaf8'); g.circle(x0 + w * 0.2, y0 + h, s * 0.07, null, '#333333'); g.circle(x0 + w * 0.8, y0 + h, s * 0.07, null, '#333333'); }
      };
      // a benchmark card: the unit large on the left, a picture under it, the words on the right; returns the y below
      function bench(g, P, x, y, w, h, si, meas, icon, text) {
        const c = col(P, si), u = unit(meas, si);
        g.rect(x, y, w, h, { c, w: 0.4 }, tint(c, 0.93));
        fitFree(g, '1 ' + u.sym, x + 14, y + 8, 24, { size: 6, bold: true, align: 'center', c });
        if (icon && ICON[icon]) ICON[icon](g, x + 14, y + 8 + (h - 8) / 2, Math.min(22, h - 10));
        fit(g, u.name, x + 30, y + 6, w - 33, { size: 3.4, bold: true, c });
        para(g, text, x + 30, y + 11.5, w - 33, { size: 3, c: P.textCol });
        return y + h;
      }

      /* ---------- simple pictures for kindergarten and grade 1 ---------- */
      function pencil(g, x, y, len, h, c) { // lying flat, point to the right; y is its middle
        const tip = h * 1.6;
        g.rect(x, y - h / 2, h * 0.9, h, { c: '#777777', w: 0.3 }, '#f1948a');
        g.rect(x + h * 0.9, y - h / 2, len - h * 0.9 - tip, h, { c: '#777777', w: 0.3 }, c);
        g.poly([[x + len - tip, y - h / 2], [x + len, y], [x + len - tip, y + h / 2]], { c: '#777777', w: 0.3 }, true, '#f5deb3');
        g.poly([[x + len - tip * 0.35, y - h * 0.175], [x + len, y], [x + len - tip * 0.35, y + h * 0.175]], null, true, '#444444');
      }
      function cubes(g, x, y, n, s, step, cols) { for (let k = 0; k < n; k++) g.rect(x + k * step, y, s, s, { c: '#555555', w: 0.3 }, cols[k % cols.length]); }
      function tower(g, x, yb, n, s, c) { for (let k = 0; k < n; k++) g.rect(x, yb - (k + 1) * s, s, s, { c: '#555555', w: 0.3 }, c); }
      function jar(g, x, yb, w, h, full, c) {
        if (full > 0) g.rect(x + 0.4, yb - h * full, w - 0.8, h * full - 0.4, null, c || '#aed6f1');
        g.poly([[x, yb - h], [x, yb], [x + w, yb], [x + w, yb - h]], { c: '#555555', w: 0.45 }, false);
      }
      function balance(g, cx, yb, w) { // tipped down on the left: the heavier side
        const a = 0.18, half = w * 0.42, py = yb - w * 0.45;
        g.poly([[cx - w * 0.12, yb], [cx, yb - w * 0.08], [cx + w * 0.12, yb]], { c: '#555555', w: 0.35 }, true, '#cccccc');
        g.line(cx, yb - w * 0.08, cx, py, { c: '#555555', w: 0.6 });
        const lx = cx - half * Math.cos(a), ly = py + half * Math.sin(a), rx = cx + half * Math.cos(a), ry = py - half * Math.sin(a);
        g.line(lx, ly, rx, ry, { c: '#555555', w: 0.8 });
        [[lx, ly], [rx, ry]].forEach(([x, y]) => { g.line(x, y, x - w * 0.09, y + w * 0.16, { c: '#888888', w: 0.25 }); g.line(x, y, x + w * 0.09, y + w * 0.16, { c: '#888888', w: 0.25 }); g.line(x - w * 0.12, y + w * 0.16, x + w * 0.12, y + w * 0.16, { c: '#555555', w: 0.6 }); });
        // a rock on the low pan, a feather on the high one
        g.poly([[lx - w * 0.08, ly + w * 0.16], [lx - w * 0.06, ly + w * 0.06], [lx + w * 0.01, ly + w * 0.03], [lx + w * 0.08, ly + w * 0.08], [lx + w * 0.09, ly + w * 0.16]], { c: '#555555', w: 0.3 }, true, '#a6acaf');
        g.ellipse(rx, ry + w * 0.13, w * 0.07, w * 0.02, -0.3, { c: '#7d6608', w: 0.25 }, '#fcf3cf'); g.line(rx - w * 0.07, ry + w * 0.155, rx + w * 0.07, ry + w * 0.105, { c: '#7d6608', w: 0.25 });
        return { lx, ly, rx, ry };
      }

      /* ================= the info sheets ================= */
      const S = {};
      S.k = (g, P, A) => {
        let y = head(g, P, A, 'Long and short, heavy and light, full and empty', 'Look and compare');
        const gap = 6, pw = (A.w - gap) / 2, ph = Math.min(78, (A.y + A.h - y - 100) / 2);
        const at = k => [A.x + (k % 2) * (pw + gap), y + Math.floor(k / 2) * (ph + gap)];
        let [x0, y0] = at(0), yy = panel(g, P, x0, y0, pw, ph, 'Long and short', STEPS[5][3]);
        pencil(g, x0 + 6, yy + ph * 0.25, pw * 0.72, 7, '#f4d03f'); g.text('longer', x0 + 6, yy + ph * 0.25 + 9, { size: 3.6, bold: true, c: P.textCol });
        pencil(g, x0 + 6, yy + ph * 0.6, pw * 0.4, 7, '#5dade2'); g.text('shorter', x0 + 6, yy + ph * 0.6 + 9, { size: 3.6, bold: true, c: P.textCol });
        [x0, y0] = at(1); yy = panel(g, P, x0, y0, pw, ph, 'Tall and short', STEPS[3][3]);
        const s = Math.min(9, (ph - 20) / 6), yb = y0 + ph - 10;
        tower(g, x0 + pw * 0.25, yb, 6, s, '#f5b041'); tower(g, x0 + pw * 0.6, yb, 3, s, '#58d68d');
        g.text('taller', x0 + pw * 0.25 + s / 2, yb + 5.5, { size: 3.6, bold: true, align: 'center', c: P.textCol }); g.text('shorter', x0 + pw * 0.6 + s / 2, yb + 5.5, { size: 3.6, bold: true, align: 'center', c: P.textCol });
        [x0, y0] = at(2); yy = panel(g, P, x0, y0, pw, ph, 'Heavy and light', STEPS[0][3]);
        const b = balance(g, x0 + pw / 2, y0 + ph - 9, Math.min(pw * 0.8, ph * 1.3));
        g.text('heavier', b.lx, b.ly + pw * 0.2 + 2, { size: 3.6, bold: true, align: 'center', c: P.textCol }); g.text('lighter', b.rx, b.ry - 3, { size: 3.6, bold: true, align: 'center', c: P.textCol });
        [x0, y0] = at(3); yy = panel(g, P, x0, y0, pw, ph, 'Full and empty', STEPS[6][3]);
        const jw = pw * 0.2, jh = ph * 0.5, jb = y0 + ph - 11;
        [[1, 'full'], [0.5, 'half full'], [0, 'empty']].forEach(([f, s2], k) => { const jx = x0 + pw * 0.1 + k * pw * 0.3; jar(g, jx, jb, jw, jh, f * 0.95); g.text(s2, jx + jw / 2, jb + 5.5, { size: 3.4, bold: true, align: 'center', c: P.textCol }); });
        y += 2 * ph + gap + 6;
        g.text('Words to use', A.x, y + 4, { size: 4, bold: true, c: P.textCol });
        y = chips(g, P, ['longer', 'shorter', 'taller', 'heavier', 'lighter', 'holds more', 'holds less', 'the same'], A.x, y + 7, A.w) + 6;
        tryIt(g, P, A, y, (x, yy, w, h) => {
          const bw = (w - 6) / 2;
          [['Draw something longer than your shoe.', 0], ['Draw something shorter than your shoe.', 1]].forEach(([t, k]) => {
            const bx = x + k * (bw + 6); fit(g, t, bx, yy + 3, bw, { size: 3.5, bold: true, c: P.textCol }); g.rect(bx, yy + 6, bw, h - 8, { c: '#999999', w: 0.25 }, '#ffffff');
          });
        });
        return 'Kindergarten: comparing.';
      };
      S.g1units = (g, P, A) => {
        let y = head(g, P, A, 'Measuring with same-size units', 'Grade 1: count how many units long');
        const pal = ['#f5b041', '#5dade2', '#58d68d', '#ec7063', '#af7ac5'], s = 10, n = 6, len = s * n;
        const rows = [['Yes! The cubes touch end to end, starting at the very end.', 'ok', 0, s], ['No: there are gaps between the cubes.', 'gap', 0, s + 3.5],
          ['No: the cubes overlap.', 'over', 0, s * 0.72], ['No: the cubes do not start at the end.', 'start', 7, s]];
        const rh = Math.min(34, (A.y + A.h - y - 130) / 4);
        rows.forEach(([txt, kind, off, step], k) => {
          const ry = y + k * rh, x0 = A.x + 16;
          pencil(g, x0, ry + 6, len, 7, '#f4d03f');
          const cnt = kind === 'over' ? 8 : kind === 'gap' ? 5 : n;
          cubes(g, x0 + off, ry + 12, cnt, s, step, pal);
          if (kind === 'ok') tick(g, A.x + 6, ry + 12, 8); else cross(g, A.x + 6, ry + 12, 7);
          para(g, txt, x0 + len + 14, ry + 8, A.x + A.w - (x0 + len + 14), { size: 3.4, bold: kind === 'ok', c: kind === 'ok' ? DOWN : P.textCol });
        });
        y += 4 * rh + 4;
        y = textPanel(g, P, A.x, y, A.w, 'Why do we all use the same unit?', 'This pencil is 6 cubes long. If one friend measures with cubes and another with paper clips, they get different numbers for the same pencil. When everyone uses the same unit, everyone gets the same answer. Scientists all over the world use the same units: centimetres, metres and kilometres.', STEPS[3][3]) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => fillTable(g, P, x, yy, w, h, [['I measured', 2], ['Cubes', 1], ['Paper clips', 1]], ['my pencil', 'my book', 'my shoe', 'my hand'], { max: 6 }));
        return 'Grade 1: measuring with units.';
      };
      S.g1meet = (g, P, A) => {
        let y = head(g, P, A, 'Meet the centimetre cube and the metre stick', 'Grade 1: two units everyone uses');
        // a centimetre cube at true size
        const cx = A.x + 22, cy = y + 16, s = 10, d = 4;
        g.poly([[cx, cy], [cx + d, cy - d], [cx + s + d, cy - d], [cx + s, cy]], { c: '#1f618d', w: 0.3 }, true, '#aed6f1');
        g.poly([[cx + s, cy], [cx + s + d, cy - d], [cx + s + d, cy + s - d], [cx + s, cy + s]], { c: '#1f618d', w: 0.3 }, true, '#5dade2');
        g.rect(cx, cy, s, s, { c: '#1f618d', w: 0.35 }, '#85c1e9');
        g.line(cx, cy + s + 3, cx + s, cy + s + 3, { c: P.textCol, w: 0.25 }); g.line(cx, cy + s + 1.8, cx, cy + s + 4.2, { c: P.textCol, w: 0.25 }); g.line(cx + s, cy + s + 1.8, cx + s, cy + s + 4.2, { c: P.textCol, w: 0.25 });
        g.text('1 cm', cx + s / 2, cy + s + 8, { size: 3.4, bold: true, align: 'center', c: col(P, 5), free: true });
        para(g, 'This is a centimetre cube, drawn at its real size. Each side is 1 centimetre (1 cm) long. A centimetre is about as wide as your little finger.', A.x + 46, y + 8, A.w - 46, { size: 3.6, c: P.textCol });
        y += 38;
        g.text('Ten cubes in a row: 10 cm (real size)', A.x, y, { size: 3.6, bold: true, c: P.textCol });
        cubes(g, A.x, y + 3, 10, 10, 10, ['#85c1e9', '#d6eaf8']);
        y += 24;
        g.text('A metre stick', A.x, y, { size: 4.2, bold: true, c: col(P, 3) });
        const w = A.w, seg = w / 10;
        for (let k = 0; k < 10; k++) { g.rect(A.x + k * seg, y + 3, seg, 12, { c: '#7d6608', w: 0.3 }, k % 2 ? '#f9e79f' : '#f4d03f'); g.text(String((k + 1) * 10), A.x + (k + 1) * seg - 1, y + 13, { size: 2.8, align: 'right', c: '#5d4e03', free: true }); }
        g.text('(This picture is much smaller than a real metre stick.)', A.x, y + 20.5, { size: 3, italic: true, c: '#666666' });
        y = para(g, 'A metre stick is 1 metre (1 m) long. It is as long as 100 centimetre cubes in a row. That is about as high as a doorknob from the floor.', A.x, y + 28, A.w, { size: 3.6, c: P.textCol }) + 6;
        const hw = (A.w - 6) / 2;
        const y1 = textPanel(g, P, A.x, y, hw, 'Use centimetres for small things', 'a crayon, an eraser, your hand, a book, a leaf', col(P, 5));
        const y2 = textPanel(g, P, A.x + hw + 6, y, hw, 'Use metres for big things', 'the classroom, the hallway, the playground, a rope, a school bus', col(P, 3));
        y = Math.max(y1, y2) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => fillTable(g, P, x, yy, w, h, [['I would measure in centimetres', 1], ['I would measure in metres', 1]], [], { max: 7 }));
        return 'Grade 1: the centimetre and the metre.';
      };
      S.g2 = (g, P, A) => {
        let y = head(g, P, A, 'Centimetres and metres', 'Grade 2: 100 cm = 1 m');
        stairs(g, P, A.x + A.w * 0.1, y, A.w * 0.5, 52, 'len', [3, 5], { values: false });
        para(g, 'There are 100 centimetres in 1 metre. Going down the stairs to the smaller unit, the number gets bigger: 1 m = 100 cm, 2 m = 200 cm, 3 m = 300 cm.', A.x + A.w * 0.64, y + 12, A.w * 0.36, { size: 3.3, c: P.textCol });
        y += 60;
        g.text('Reading a ruler (real size)', A.x, y, { size: 4, bold: true, c: P.textCol });
        const rx = A.x + 8, ry = y + 4;
        g.rect(rx, ry, 70, 5, { c: '#922b21', w: 0.3 }, '#f1948a');
        ruler(g, P, rx, ry + 6, 10, { mm: false });
        const rb = ry + 6 + 13;
        arrow(g, rx + 14, rb + 5, rx + 0.6, rb - 0.5, UP, 0.3); g.text('Start at 0!', rx + 15, rb + 6, { size: 3.2, bold: true, c: UP });
        para(g, 'This crayon starts at 0 and ends at 7, so it is 7 cm long.', A.x + 120, ry + 6, A.w - 120, { size: 3.3, c: P.textCol });
        y = ry + 32;
        const hw = (A.w - 6) / 2;
        bench(g, P, A.x, y, hw, 32, 5, 'len', 'finger', 'about the width of your little finger');
        bench(g, P, A.x + hw + 6, y, hw, 32, 3, 'len', 'door', 'about the height of a doorknob from the floor');
        y += 40;
        g.text('1 metre = 100 centimetres', A.x, y, { size: 4, bold: true, c: P.textCol });
        const seg = A.w / 10;
        for (let k = 0; k < 10; k++) { g.rect(A.x + k * seg, y + 3, seg, 11, { c: '#7d6608', w: 0.3 }, k % 2 ? '#f9e79f' : '#f4d03f'); g.text('10 cm', A.x + k * seg + seg / 2, y + 10, { size: 2.8, align: 'center', c: '#5d4e03', free: true }); }
        g.text('(smaller than real size)', A.x, y + 19, { size: 3, italic: true, c: '#666666' });
        y += 28;
        y = textPanel(g, P, A.x, y, A.w, 'Which unit?', 'Measure small things in centimetres: a pencil, a book, your foot. Measure big things in metres: the classroom, the gym, a hockey rink (about 60 m long).', col(P, 3)) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => fillTable(g, P, x, yy, w, h, [['Object', 2], ['My guess', 1, 'cm'], ['I measured', 1, 'cm']], ['a pencil', 'a book', 'my foot'], { max: 6 }));
        return 'Grade 2: centimetres and metres.';
      };
      S.g3 = (g, P, A) => {
        let y = head(g, P, A, 'Millimetres, centimetres and metres', 'Grade 3: 10 mm = 1 cm, 100 cm = 1 m');
        stairs(g, P, A.x, y, A.w * 0.6, 56, 'len', [3, 5, 6], { values: false });
        para(g, '10 millimetres = 1 centimetre. 100 centimetres = 1 metre. 1000 millimetres = 1 metre. To the smaller unit, the number gets bigger.', A.x + A.w * 0.64, y + 14, A.w * 0.36, { size: 3.3, c: P.textCol });
        y += 64;
        g.text('Millimetres, close up (4 times bigger than real)', A.x, y, { size: 3.8, bold: true, c: P.textCol });
        y += 7;
        const ry = ruler(g, P, A.x + 10, y + 3, 3, { mm: true, scale: 4 });
        { const bx = A.x + 10 + 4 * 15, by = y + 3; g.line(bx, by - 1.5, bx + 4, by - 1.5, { c: col(P, 6), w: 0.4 }); g.line(bx, by - 2.6, bx, by - 0.4, { c: col(P, 6), w: 0.4 }); g.line(bx + 4, by - 2.6, bx + 4, by - 0.4, { c: col(P, 6), w: 0.4 });
          g.text('1 mm', bx + 2, by - 3.4, { size: 3.2, bold: true, align: 'center', c: col(P, 6), free: true }); }
        para(g, 'Each small line is 1 millimetre. Ten of them make 1 centimetre.', A.x + 145, y + 8, A.w - 145, { size: 3.2, c: P.textCol });
        y = ry + 14;
        g.text('Centimetres and millimetres together (real size)', A.x, y, { size: 3.8, bold: true, c: P.textCol });
        g.rect(A.x + 8, y + 3, 64, 4, { c: '#1e8449', w: 0.3 }, '#82e0aa');
        const ry2 = ruler(g, P, A.x + 8, y + 8, 10, { mm: true });
        para(g, 'This green strip is 6 cm 4 mm long. That is the same as 64 mm.', A.x + 120, y + 9, A.w - 120, { size: 3.3, c: P.textCol });
        y = ry2 + 8;
        const cw = (A.w - 8) / 3;
        bench(g, P, A.x, y, cw, 42, 6, 'len', 'dime', 'about the thickness of a dime');
        bench(g, P, A.x + cw + 4, y, cw, 42, 5, 'len', 'finger', 'about the width of your little finger');
        bench(g, P, A.x + 2 * (cw + 4), y, cw, 42, 3, 'len', 'door', 'about the height of a doorknob from the floor');
        tryIt(g, P, A, y + 48, (x, yy, w, h) => fillTable(g, P, x, yy, w, h, [['Object', 2], ['cm and mm', 2], ['mm', 1, 'mm']], ['my pencil', 'my eraser', 'my thumb'], { max: 5 }));
        return 'Grade 3: millimetres, centimetres and metres.';
      };
      S.g3km = (g, P, A) => {
        let y = head(g, P, A, 'Kilometres are a long way', 'Grade 3: the unit for long distances');
        ICON.road(g, A.x + 30, y + 30, 52);
        para(g, 'We use kilometres (km) to measure long distances: the way to the next town, a bike trip, a river. Road signs and maps show distances in kilometres.', A.x + 64, y + 10, A.w - 64, { size: 3.8, c: P.textCol });
        y += 64;
        panel(g, P, A.x, y, A.w, 62, 'How far is 1 kilometre?', col(P, 0));
        let yy = y + 15;
        [['step', 'about 15 minutes of walking'], ['bus', 'about 100 school buses parked end to end'], ['road', 'about ten soccer fields end to end']].forEach(([ic, t]) => { ICON[ic](g, A.x + 14, yy, 12); g.text(t, A.x + 28, yy + 1.2, { size: 3.6, c: P.textCol }); yy += 15; });
        y += 70;
        panel(g, P, A.x, y, A.w, 72, 'Which unit would you use?', col(P, 3));
        const rows = [['mm', 'the thickness of a coin, an ant'], ['cm', 'a crayon, a book, your hand'], ['m', 'the classroom, a school bus, a hockey rink'], ['km', 'the trip to the next town, a long hike']];
        yy = y + 15;
        rows.forEach(([u, t], k) => { const si = [6, 5, 3, 0][k]; g.rect(A.x + 5, yy - 5, 14, 7.5, null, col(P, si)); g.text(u, A.x + 12, yy, { size: 4, bold: true, align: 'center', c: '#ffffff', free: true }); g.text(t, A.x + 24, yy, { size: 3.6, c: P.textCol }); yy += 13; });
        tryIt(g, P, A, y + 80, (x, y2, w, h) => {
          ['A place about 1 km from our school:', 'A trip I have taken that is many kilometres long:', 'Something I would measure in kilometres:'].forEach((t, k) => {
            const ly = y2 + 6 + k * Math.min(18, h / 3); g.text(t, x, ly, { size: 3.5, c: P.textCol }); g.line(x, ly + 8, x + w, ly + 8, { c: P.ink, w: 0.25 });
          });
        });
        return 'Grade 3: kilometres.';
      };
      S.g3mc = (g, P, A) => {
        let y = head(g, P, A, 'Grams and kilograms, millilitres and litres', 'Grade 3: mass and capacity');
        g.text('Mass: how heavy', A.x, y + 3, { size: 4.6, bold: true, c: P.textCol });
        const hw = (A.w - 6) / 2;
        bench(g, P, A.x, y + 7, hw, 34, 3, 'mass', 'clip', 'about the mass of a paper clip');
        bench(g, P, A.x + hw + 6, y + 7, hw, 34, 0, 'mass', 'bottle', 'about the mass of a full 1 litre bottle of water');
        y = para(g, 'Use grams for light things: a pencil, an apple, a letter. Use kilograms for heavy things: a dog, a bag of potatoes, you!', A.x, y + 50, A.w, { size: 3.5, c: P.textCol }) + 8;
        g.text('Capacity: how much a container holds', A.x, y + 3, { size: 4.6, bold: true, c: P.textCol });
        bench(g, P, A.x, y + 7, hw, 34, 6, 'cap', 'drops', 'about 20 drops of water');
        bench(g, P, A.x + hw + 6, y + 7, hw, 34, 3, 'cap', 'carton', 'a big carton of milk or juice');
        y = para(g, 'A teaspoon holds about 5 mL. Use millilitres for small amounts: a spoonful, a juice box, a glass. Use litres for big amounts: a jug, a bucket, a bathtub.', A.x, y + 50, A.w, { size: 3.5, c: P.textCol }) + 8;
        y = textPanel(g, P, A.x, y, A.w, 'Remember', 'Kilo- always means big and milli- always means small. A kilogram is much heavier than a gram, and a millilitre is much smaller than a litre.', col(P, 3)) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => {
          fit(g, 'Circle the better unit.', x, yy + 3, w, { size: 3.5, bold: true, c: P.textCol });
          const items = [['an apple', 'g', 'kg'], ['a bicycle', 'g', 'kg'], ['a pencil', 'g', 'kg'], ['a dog', 'g', 'kg'], ['a bathtub', 'mL', 'L'], ['a spoonful of soup', 'mL', 'L'], ['a juice box', 'mL', 'L'], ['a fish tank', 'mL', 'L']];
          const rh = Math.min(11, (h - 8) / 4), cw = w / 2;
          items.forEach(([t, a, b], k) => { const cx = x + Math.floor(k / 4) * cw, cy = yy + 11 + (k % 4) * rh; fit(g, t, cx, cy, cw * 0.5, { size: 3.5, c: P.textCol }); g.text(a, cx + cw * 0.58, cy, { size: 4, bold: true, c: P.textCol, free: true }); g.text(b, cx + cw * 0.75, cy, { size: 4, bold: true, c: P.textCol, free: true }); });
        });
        return 'Grade 3: mass and capacity.';
      };
      S.g4 = (g, P, A) => {
        let y = head(g, P, A, 'The metric family', 'Grade 4: kilometres to millimetres, and the same pattern for grams and litres');
        stairs(g, P, A.x, y, A.w, 78, 'len', [0, 3, 4, 5, 6], { values: true });
        y += 84;
        panel(g, P, A.x, y, A.w, 52, 'What the prefixes mean', col(P, 3));
        const rows = [[0, 'kilo- means a thousand', '1 km = 1000 m'], [4, 'deci- means a tenth', '1 dm = 0.1 m'], [5, 'centi- means a hundredth', '1 cm = 0.01 m'], [6, 'milli- means a thousandth', '1 mm = 0.001 m']];
        rows.forEach(([si, t, e], k) => { const yy = y + 15 + k * 9.5; g.rect(A.x + 4, yy - 5, 4, 6.5, null, col(P, si)); g.text(t, A.x + 11, yy, { size: 3.6, bold: true, c: col(P, si) }); g.text(e.replace(/\./g, lang() === 'en' ? '.' : ','), A.x + A.w * 0.62, yy, { size: 3.6, c: P.textCol, free: true }); });
        y += 58;
        const hw = (A.w - 6) / 2;
        stairs(g, P, A.x, y, hw, 50, 'mass', [0, 3], {});
        stairs(g, P, A.x + hw + 6, y, hw, 50, 'cap', [3, 6], {});
        y += 56;
        panel(g, P, A.x, y, A.w, 42, 'Examples', col(P, 5));
        const ex = [q(1.5, 'm') + ' = ' + q(150, 'cm'), q(3, 'km') + ' = ' + q(3000, 'm'), q(2, 'kg') + ' = ' + q(2000, 'g'), q(1.5, 'L') + ' = ' + q(1500, 'mL'), q(40, 'mm') + ' = ' + q(4, 'cm'), q(7, 'dm') + ' = ' + q(70, 'cm')];
        ex.forEach((s, k) => g.text(s, A.x + 6 + (k % 2) * A.w / 2, y + 16 + Math.floor(k / 2) * 9, { size: 4, c: P.textCol, free: true }));
        return 'Grade 4: the metric family.';
      };
      S.g4clues = (g, P, A) => {
        let y = head(g, P, A, 'Prefixes are clues', 'Grade 4: the start of a unit tells you its size');
        const rows = [
          [0, 'kilo-', 'a thousand (from Greek)', 'kilometre: 1000 metres. Kilogram: 1000 grams.'],
          [4, 'deci-', 'a tenth (from Latin decem, ten)', 'decimal; December was the tenth month of the old Roman calendar.'],
          [5, 'centi-', 'a hundredth (from Latin centum, a hundred)', 'a century is 100 years; a cent is a hundredth of a dollar.'],
          [6, 'milli-', 'a thousandth (from Latin mille, a thousand)', 'a millennium is 1000 years; a millimetre is a thousandth of a metre.']];
        const rh = Math.min(50, (A.y + A.h - y - 50) / 4);
        rows.forEach(([si, p, m, clue], k) => {
          const yy = y + k * (rh + 4), c = col(P, si);
          g.rect(A.x, yy, A.w, rh, { c, w: 0.4 }, tint(c, 0.93)); g.rect(A.x, yy, 34, rh, null, c);
          g.text(p, A.x + 17, yy + rh / 2 + 2.5, { size: 7, bold: true, align: 'center', c: '#ffffff', free: true });
          fit(g, m, A.x + 39, yy + 8, A.w - 43, { size: 4, bold: true, c });
          g.text('Clue words:', A.x + 39, yy + 16, { size: 3.2, italic: true, c: '#666666' });
          para(g, clue, A.x + 39, yy + 22, A.w - 43, { size: 3.5, c: P.textCol });
        });
        y += 4 * (rh + 4) + 2;
        panel(g, P, A.x, y, A.w, 34, 'A pattern to notice', col(P, 3));
        para(g, 'The prefixes for big units (kilo-, hecto-, deca-) come from Greek. The prefixes for small units (deci-, centi-, milli-) come from Latin. You will meet hecto- and deca- in grade 5.', A.x + 4, y + 13, A.w - 8, { size: 3.4, c: P.textCol });
        return 'Grade 4: prefixes.';
      };
      S.g5 = (g, P, A) => {
        let y = head(g, P, A, 'The metric staircase: all seven steps', 'Grade 5: every step is ten times the next');
        const st = stairs(g, P, A.x, y, A.w, 96, 'len', [0, 1, 2, 3, 4, 5, 6], { values: true });
        y += 102;
        g.text('The staircase is the place-value chart', A.x, y + 3, { size: 4.4, bold: true, c: P.textCol });
        para(g, I18N.T('Write a length once, one digit in each column. Read it in any unit by putting the decimal point just after that unit\'s column. Here it is after the metres: {1}.', dec(2345678, -3) + NB + 'm'), A.x, y + 9, A.w, { size: 3.3, c: P.textCol });
        y += 20;
        const yy = placeChart(g, P, A.x, y, A.w, 'len', [2, 3, 4, 5, 6, 7, 8], 3);
        STEPS.forEach((s, k) => fitFree(g, unit('len', k).sym, A.x + (k + 0.5) * st.bw, yy + 4.5, st.bw - 2, { size: 3, bold: true, align: 'center', c: col(P, k) }));
        y = yy + 10;
        const reads = [[0, dec(2345678, -6)], [3, dec(2345678, -3)], [5, dec(2345678, -1)], [6, dec(2345678, 0)]];
        reads.forEach(([si, v], k) => g.text('= ' + v + ' ' + unit('len', si).sym, A.x + 6 + (k % 2) * A.w / 2, y + 4 + Math.floor(k / 2) * 8, { size: 4, bold: true, c: col(P, si), free: true }));
        y += 22;
        y = textPanel(g, P, A.x, y, A.w, 'Hecto- and deca-', 'Hecto- means a hundred and deca- means ten (both from Greek). A hectare, the unit for farm fields, is a square 100 m on each side. A decametre is about the length of a school bus.', col(P, 1)) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => {
          para(g, I18N.T('Write {1} in the chart, one digit in each column, with the decimal point after the metres. Then write it in other units.', q(4.25, 'm')), x, yy + 3, w, { size: 3.4, c: P.textCol });
          const y2 = placeChart(g, P, x, yy + 10, w, 'len', [], 3);
          STEPS.forEach((s2, k) => fitFree(g, unit('len', k).sym, x + (k + 0.5) * w / 7, y2 + 4.5, w / 7 - 2, { size: 3, bold: true, align: 'center', c: col(P, k) }));
          const room = yy + h - (y2 + 6);
          if (room >= 9) blanks(g, P, x, y2 + 6, w, room, room >= 22 ? [q(4.25, 'm') + ' = ___ cm', q(4.25, 'm') + ' = ___ mm', q(4.25, 'm') + ' = ___ dm', q(4.25, 'm') + ' = ___ dam'] : [q(4.25, 'm') + ' = ___ cm', q(4.25, 'm') + ' = ___ mm'], 2);
        });
        return 'Grade 5: the seven steps.';
      };
      S.g5three = (g, P, A) => {
        let y = head(g, P, A, 'Three measures, one pattern', 'Grade 5: metres, grams and litres use the same prefixes');
        const rows = [['len', 'Length: metre'], ['mass', 'Mass: gram'], ['cap', 'Capacity: litre']], bw = A.w / 7;
        rows.forEach(([m, t], r) => {
          const yy = y + r * 26;
          g.text(t, A.x, yy + 4, { size: 4, bold: true, c: P.textCol });
          STEPS.forEach((s, k) => { const c = col(P, k); g.rect(A.x + k * bw + 0.5, yy + 6, bw - 1, 13, null, c); fitFree(g, unit(m, k).sym, A.x + (k + 0.5) * bw, yy + 15, bw - 3, { size: 5, bold: true, align: 'center', c: '#ffffff' }); });
        });
        y += 3 * 26 + 2;
        for (let k = 0; k < 6; k++) { const cx = A.x + (k + 1) * bw; g.text('× 10', cx, y + 3, { size: 2.8, bold: true, align: 'center', c: DOWN, free: true }); }
        y += 10;
        para(g, 'Every step is ten times the next, whether you are measuring length, mass or capacity. Learn the pattern once and you can use it for all three.', A.x, y, A.w, { size: 3.5, c: P.textCol });
        y += 18;
        panel(g, P, A.x, y, A.w, 78, 'A memory sentence for the seven steps', col(P, 3));
        const words = I18N.T('Kind Hippos Dance Merrily During Chilly Mornings').split(' '), ww = (A.w - 8) / 7;
        words.forEach((w2, k) => {
          const cx = A.x + 4 + (k + 0.5) * ww, c = col(P, k);
          g.text(w2[0], cx, y + 24, { size: 11, bold: true, align: 'center', c, free: true });
          fitFree(g, w2, cx, y + 31, ww - 2, { size: 3.6, align: 'center', c: P.textCol });
          fitFree(g, k === 3 ? 'm, g, L' : STEPS[k][0], cx, y + 37, ww - 2, { size: 3, italic: true, align: 'center', c });
        });
        g.text('Make up your own:', A.x + 4, y + 50, { size: 3.6, bold: true, c: P.textCol });
        words.forEach((w2, k) => { const x0 = A.x + 4 + k * ww; g.text(w2[0], x0 + 2, y + 62, { size: 5, bold: true, c: col(P, k), free: true }); g.line(x0 + 7, y + 62.5, x0 + ww - 2, y + 62.5, { c: P.ink, w: 0.25 }); });
        para(g, 'The middle step is the main unit: metre, gram or litre.', A.x + 4, y + 71, A.w - 8, { size: 3.1, italic: true, c: '#666666' });
        tryIt(g, P, A, y + 84, (x, yy, w, h) => blanks(g, P, x, yy + 2, w, h - 4, ['1 kg = ___ g', '1 L = ___ mL', '1 m = ___ cm', '1 dag = ___ g', '1 hL = ___ L', '10 mg = ___ cg', '1 dm = ___ cm', '100 g = ___ hg'], 2));
        return 'Grade 5: three measures.';
      };
      S.g6convert = (g, P, A) => {
        let y = head(g, P, A, 'Converting anywhere on the staircase', 'Grade 6: any unit to any unit');
        const st = stairs(g, P, A.x, y, A.w, 62, 'len', [0, 1, 2, 3, 4, 5, 6], {});
        y += 68;
        const steps = ['1. Find both units on the staircase.', '2. Count the steps between them (count every step, even hecto- and deca-).', '3. Going down to a smaller unit, the number gets bigger: move each digit one place to the left for each step (the decimal point moves right). Going up to a bigger unit, the number gets smaller: move the decimal point left.'];
        const sh = 14 + steps.reduce((t, s2) => t + wrapLines(g, s2, A.w - 8, 3.3).length * 3.3 * 1.42 + 1.5, 0);
        panel(g, P, A.x, y, A.w, sh, 'Three steps', col(P, 3));
        let yy = y + 14; steps.forEach(s2 => { yy = para(g, s2, A.x + 4, yy, A.w - 8, { size: 3.3, c: P.textCol }) + 1.5; });
        y += sh + 6;
        g.text('Worked examples', A.x, y + 3, { size: 4.4, bold: true, c: P.textCol });
        y += 8;
        const ex = [['len', 0, 3, 35, -1], ['mass', 6, 3, 4200, 0], ['len', 5, 3, 75, 0], ['cap', 3, 6, 9, 0], ['len', 2, 4, 26, -1]];
        ex.forEach(([m, a, b, n, e], k) => {
          const ua = unit(m, a), ub = unit(m, b), d = ua.pow - ub.pow, yy2 = y + k * 12, down = d > 0;
          g.text(dec(n, e) + ' ' + ua.sym + ' = ' + dec(n, e + d) + ' ' + ub.sym, A.x + 4, yy2 + 5, { size: 4.2, bold: true, c: P.textCol, free: true });
          const sx = A.x + 70; for (let j = 0; j < Math.abs(d); j++) { const x1 = sx + j * 9; if (down) hop(g, x1, x1 + 9, yy2 + 5, DOWN); else hop(g, x1 + 9, x1, yy2 + 5, UP); }
          g.text(I18N.T(down ? '{1} steps down: multiply by {2}' : '{1} steps up: divide by {2}', Math.abs(d), dec(1, Math.abs(d))), sx + Math.abs(d) * 9 + 3, yy2 + 5, { size: 3.3, c: down ? DOWN : UP });
        });
        void st;
        tryIt(g, P, A, y + ex.length * 12 + 4, (x, yy, w, h) => blanks(g, P, x, yy + 2, w, h - 4, [q(4.2, 'km') + ' = ___ m', q(350, 'cm') + ' = ___ m', q(8, 'g') + ' = ___ mg', q(2.5, 'L') + ' = ___ mL', q(60, 'mm') + ' = ___ dm', q(7, 'hm') + ' = ___ m', q(900, 'mL') + ' = ___ L', q(3.04, 'kg') + ' = ___ g'], 2));
        return 'Grade 6: converting.';
      };
      S.g6table = (g, P, A) => {
        let y = head(g, P, A, 'The conversion table', 'Grade 6: from the unit on the left, to the unit along the top');
        const m = P.mMeas || 'len', n = 7, lw = 18, cw = (A.w - lw) / n, rh = Math.min(16, (A.y + A.h - y - 60) / (n + 1));
        STEPS.forEach((s, k) => { const c = col(P, k); g.rect(A.x + lw + k * cw, y, cw, rh, { c: '#ffffff', w: 0.3 }, c); g.text(unit(m, k).sym, A.x + lw + (k + 0.5) * cw, y + rh * 0.66, { size: 4, bold: true, align: 'center', c: '#ffffff', free: true });
          g.rect(A.x, y + (k + 1) * rh, lw, rh, { c: '#ffffff', w: 0.3 }, c); g.text(unit(m, k).sym, A.x + lw / 2, y + (k + 1.66) * rh, { size: 4, bold: true, align: 'center', c: '#ffffff', free: true }); });
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
          const d = STEPS[r][2] - STEPS[c][2], x0 = A.x + lw + c * cw, y0 = y + (r + 1) * rh;
          g.rect(x0, y0, cw, rh, { c: '#bbbbbb', w: 0.2 }, d === 0 ? '#eeeeee' : d > 0 ? tint(DOWN, 0.86 + 0.02 * (3 - Math.min(3, d))) : tint(UP, 0.86 + 0.02 * (3 - Math.min(3, -d))));
          fitFree(g, d === 0 ? '1' : (d > 0 ? '× ' : '÷ ') + dec(1, Math.abs(d)), x0 + cw / 2, y0 + rh * 0.62, cw - 2, { size: 3.2, bold: d === 0, align: 'center', c: d > 0 ? DOWN : d < 0 ? UP : P.textCol });
        }
        y += (n + 1) * rh + 6;
        para(g, 'Find the unit you have in the left column and the unit you want along the top. Green squares: multiply (to a smaller unit). Red squares: divide (to a bigger unit).', A.x, y, A.w, { size: 3.4, c: P.textCol });
        y += 18;
        const ex = [['len', 0, 5, 2, 0], ['mass', 6, 0, 5000, 0]];
        ex.forEach(([mm, a, b, nn, e], k) => { const ua = unit(m, a), ub = unit(m, b), d = ua.pow - ub.pow; g.text(I18N.T('Example: {1}', dec(nn, e) + ' ' + ua.sym + ' = ' + dec(nn, e + d) + ' ' + ub.sym), A.x + 4, y + k * 8, { size: 3.8, c: P.textCol }); void mm; });
        const u = k => unit(m, k).sym;
        tryIt(g, P, A, y + 14, (x, yy, w, h) => blanks(g, P, x, yy + 2, w, h - 4, ['3 ' + u(0) + ' = ___ ' + u(3), '45 ' + u(5) + ' = ___ ' + u(3), '6 ' + u(1) + ' = ___ ' + u(5), '800 ' + u(6) + ' = ___ ' + u(4), '2 ' + u(2) + ' = ___ ' + u(6), '5000 ' + u(3) + ' = ___ ' + u(0)], 2));
        return 'Grade 6: the conversion table.';
      };
      S.g6mixed = (g, P, A) => {
        let y = head(g, P, A, 'Mixed units and decimals', 'Grade 6: one measurement, many ways to write it');
        const rows = [[3, 'km', 45, 'm', 3045, 'm', 3.045, 'km'], [2, 'kg', 50, 'g', 2050, 'g', 2.05, 'kg'], [1, 'L', 250, 'mL', 1250, 'mL', 1.25, 'L'], [4, 'm', 7, 'cm', 407, 'cm', 4.07, 'm']];
        const cw = A.w / 3, rh = 13;
        ['Mixed units', 'In the smaller unit', 'In the bigger unit, as a decimal'].forEach((t, k) => { g.rect(A.x + k * cw, y, cw, 9, { c: '#ffffff', w: 0.3 }, P.ink2); fit(g, t, A.x + (k + 0.5) * cw, y + 6.2, cw - 3, { size: 3.4, bold: true, align: 'center', c: '#ffffff' }); });
        rows.forEach((r, i) => {
          const yy = y + 9 + i * rh;
          g.rect(A.x, yy, A.w, rh, { c: '#cccccc', w: 0.2 }, i % 2 ? '#f6f8fa' : '#ffffff');
          [q(r[0], r[1]) + ' ' + q(r[2], r[3]), q(r[4], r[5]), q(r[6], r[7])].forEach((s, k) => g.text(s, A.x + (k + 0.5) * cw, yy + rh * 0.66, { size: 4.4, bold: true, align: 'center', c: P.textCol, free: true }));
        });
        y += 9 + 4 * rh + 8;
        y = textPanel(g, P, A.x, y, A.w, 'Watch the zeros', I18N.T('{1} is {2}, not {3}: there are three steps from metres to kilometres, so 45 needs three places after the decimal point.', q(45, 'm'), q(0.045, 'km'), q(0.45, 'km')), col(P, 0)) + 5;
        y = textPanel(g, P, A.x, y, A.w, 'Comparing and ordering', I18N.T('Put the measurements in the same unit first. {1} and {2} are equal. Which is more, {3} or {4}? In millilitres: {5} is more than {4}. In order from shortest to longest: {6}.', q(4.5, 'm'), q(450, 'cm'), q(0.8, 'L'), q(750, 'mL'), q(800, 'mL'), [q(0.9, 'm'), q(95, 'cm'), q(1, 'm'), q(1020, 'mm')].join(', ')), col(P, 5)) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => blanks(g, P, x, yy + 2, w, h - 4, [q(5, 'km') + ' ' + q(80, 'm') + ' = ___ m', q(3, 'kg') + ' ' + q(5, 'g') + ' = ___ kg', q(2.4, 'L') + ' = ___ mL', q(6, 'm') + ' ' + q(9, 'cm') + ' = ___ m', q(1250, 'g') + ' = ___ kg', q(0.07, 'm') + ' = ___ cm'], 2));
        return 'Grade 6: mixed units.';
      };
      S.g6mistakes = (g, P, A) => {
        let y = head(g, P, A, 'Common mistakes and how to catch them', 'Grade 6: check your answer before you move on');
        const list = [
          ['Moving the wrong way', I18N.T('{1} is not {2}.', q(3, 'km') + ' = ' + q(3000, 'm'), q(0.003, 'm')), 'Ask: is the new unit smaller? Then the number must get bigger.'],
          ['Skipping hidden steps', I18N.T('{1}, not {2}.', q(5, 'km') + ' = ' + q(5000, 'm'), q(500, 'm')), 'From kilometres to metres there are three steps: hecto-, deca-, then the metre. Count them all.'],
          ['Losing a zero in mixed units', I18N.T('{1}, not {2}.', q(2, 'm') + ' ' + q(5, 'cm') + ' = ' + q(205, 'cm'), q(25, 'cm')), 'Write the smaller part with the right number of places: 5 cm is 05 of the 100 cm in a metre.'],
          ['Mixing measures', 'Grams can never become metres or litres.', 'Convert only within the same measure: length to length, mass to mass, capacity to capacity.'],
          ['Comparing without converting', I18N.T('{1} is more than {2}.', q(0.8, 'L'), q(750, 'mL')), 'Write both in the same unit first: 800 mL and 750 mL.'],
          ['Not checking if it makes sense', 'A pencil is not 15 m long.', 'Picture the answer. Use a benchmark: a metre is about the height of a doorknob from the floor.']];
        const rh = Math.min(38, (A.y + A.h - y - 4) / list.length - 3);
        list.forEach(([t, ex, fix], k) => {
          const yy = y + k * (rh + 3);
          g.rect(A.x, yy, A.w, rh, { c: P.ink2, w: 0.3 }, '#fbfcfd');
          cross(g, A.x + 6, yy + 7, 5);
          g.text(t, A.x + 12, yy + 8.5, { size: 4, bold: true, c: UP });
          let y2 = para(g, ex, A.x + 12, yy + 15, A.w - 16, { size: 3.4, c: P.textCol });
          tick(g, A.x + 6, y2 + 1.2, 5);
          para(g, fix, A.x + 12, y2 + 2.5, A.w - 16, { size: 3.3, italic: true, c: DOWN });
        });
        return 'Grade 6: common mistakes.';
      };

      // ---- beyond grade 6 ----
      // all 24 SI prefixes, biggest first (with the seven steps' row for the main unit): name, symbol, power, example
      const ALL = [['quetta', 'Q', 30, 'Jupiter\'s mass is about 1.9 quettagrams.'], ['ronna', 'R', 27, 'Earth\'s mass is about 6 ronnagrams.'],
        ['yotta', 'Y', 24, 'The Moon\'s mass is about 73 yottagrams.'], ['zetta', 'Z', 21, 'Earth\'s oceans hold about 1.3 zettalitres of water.'],
        ['exa', 'E', 18, 'Light travels about 1 exametre in 100 years.'], ['peta', 'P', 15, 'Light travels about 9.5 petametres in a year.'],
        ['tera', 'T', 12, 'Neptune is about 4.5 terametres from the Sun.'], ['giga', 'G', 9, 'Earth is about 150 gigametres from the Sun.'],
        ['mega', 'M', 6, 'Earth is about 12.7 megametres across.'], ['kilo', 'k', 3, 'A walk of 1 kilometre takes about 15 minutes.'],
        ['hecto', 'h', 2, 'A hectare is a square 1 hectometre on each side.'], ['deca', 'da', 1, 'A decametre is about the length of a school bus.'],
        ['', '', 0, 'The main unit: metre, gram, litre, second...'], ['deci', 'd', -1, 'A decimetre is about the width of an adult\'s hand.'],
        ['centi', 'c', -2, 'A centimetre is about the width of your little finger.'], ['milli', 'm', -3, 'A millimetre is about the thickness of a dime.'],
        ['micro', 'µ', -6, 'A human hair is about 70 micrometres thick.'], ['nano', 'n', -9, 'Your fingernails grow about 1 nanometre each second.'],
        ['pico', 'p', -12, 'A hydrogen atom is about 100 picometres across.'], ['femto', 'f', -15, 'A proton is about 1.7 femtometres across.'],
        ['atto', 'a', -18, 'Light crosses a hydrogen atom in about a third of an attosecond.'], ['zepto', 'z', -21, 'Light crossed a hydrogen molecule in 247 zeptoseconds, measured in 2020.'],
        ['yocto', 'y', -24, 'A proton has a mass of about 1.7 yoctograms.'], ['ronto', 'r', -27, 'An electron has a mass of about 0.9 rontograms.'],
        ['quecto', 'q', -30, 'An electron has a mass of about 911 quectograms.']];
      function pow10(g, x, y, e, size, c) { g.text('10', x, y, { size, c, free: true }); g.text(String(e), x + tw('10', size) + 0.3, y - size * 0.4, { size: size * 0.65, c, free: true }); }
      function allColour(P, p) { if (P.mColour === false) return GREY; if (p > 3) return '#78281f'; if (p < -3) return '#4a235a'; return STEPS[STEPS.findIndex(s => s[2] === p)][3]; }
      S.bPrefixes = (g, P, A) => {
        let y = head(g, P, A, 'From quecto to quetta: all 24 metric prefixes', 'Beyond grade 6: the biggest and smallest units');
        const cols = [['Prefix', 0.15], ['Symbol', 0.08], ['Power', 0.1], ['Written out', 0.35], ['For example', 0.32]], rh = Math.min(10, (A.y + A.h - y - 18) / (ALL.length + 1));
        let x = A.x; const xs = cols.map(([t, f]) => { const x0 = x; x += A.w * f; return x0; });
        g.rect(A.x, y, A.w, rh, null, P.ink2); cols.forEach(([t, f], k) => fit(g, t, xs[k] + 1.5, y + rh * 0.68, A.w * f - 3, { size: 3, bold: true, c: '#ffffff' }));
        ALL.forEach(([name, sym, p, ex], i) => {
          const yy = y + (i + 1) * rh, c = allColour(P, p), size = Math.min(3, rh * 0.36);
          g.rect(A.x, yy, A.w, rh, { c: '#dddddd', w: 0.15 }, p === 0 ? '#eef6ee' : i % 2 ? '#f7f9fb' : '#ffffff');
          g.rect(A.x, yy, 2, rh, null, c);
          if (name) g.text(name + '-', xs[0] + 3.5, yy + rh * 0.66, { size: size * 1.1, bold: true, c, free: true }); else g.text('(main unit)', xs[0] + 3.5, yy + rh * 0.66, { size, italic: true, c });
          g.text(sym || '-', xs[1] + 2, yy + rh * 0.66, { size: size * 1.1, bold: true, c, free: true });
          pow10(g, xs[2] + 1.5, yy + rh * 0.68, p, size * 1.05, P.textCol);
          fitFree(g, p >= 0 ? dec(1, p) : dec(1, p), xs[3] + 1.5, yy + rh * 0.66, A.w * 0.35 - 3, { size: size * 0.95, c: P.textCol });
          fit(g, ex, xs[4] + 1.5, yy + rh * 0.66, A.w * 0.32 - 3, { size: size * 0.95, c: P.textCol });
        });
        y += (ALL.length + 1) * rh + 5;
        para(g, 'Ronna-, quetta-, ronto- and quecto- were added in 2022, the first new prefixes in 31 years. Grade 6 uses the seven steps from kilo- to milli-; the others work in the same way, but jump a thousand times (three steps) at a time.', A.x, y, A.w, { size: 3, c: P.textCol });
        return 'All 24 SI prefixes.';
      };
      S.bSI = (g, P, A) => {
        let y = head(g, P, A, 'The seven SI base units', 'Beyond grade 6: every other unit is built from these seven');
        const U = [['second', 's', 'time', 'A heartbeat at rest takes about 1 second.', '#1f618d'], ['metre', 'm', 'length', 'A metre is about the height of a doorknob from the floor.', '#1e8449'],
          ['kilogram', 'kg', 'mass', 'A litre of water has a mass of about 1 kilogram.', '#c0392b'], ['ampere', 'A', 'electric current', 'A phone charger sends about 1 to 3 amperes.', '#d35400'],
          ['kelvin', 'K', 'temperature', 'Water freezes at 273.15 kelvins (0 °C).', '#148f77'], ['mole', 'mol', 'amount of substance', '18 grams of water is 1 mole of water.', '#6c3483'],
          ['candela', 'cd', 'how bright a light is', 'A candle gives off about 1 candela.', '#9a7d0a']];
        const rh = Math.min(26, (A.y + A.h - y - 40) / 7 - 3);
        U.forEach(([name, sym, what, ex, c0], k) => {
          const c = P.mColour === false ? GREY : c0, yy = y + k * (rh + 3);
          g.rect(A.x, yy, A.w, rh, { c, w: 0.4 }, tint(c, 0.93)); g.rect(A.x, yy, 30, rh, null, c);
          fitFree(g, sym, A.x + 15, yy + rh / 2 + 2.6, 26, { size: 8, bold: true, align: 'center', c: '#ffffff' });
          g.text(name, A.x + 35, yy + 8, { size: 4.6, bold: true, c });
          fit(g, what, A.x + A.w - 3, yy + 8, A.w * 0.45, { size: 3.4, italic: true, align: 'right', c: '#666666' });
          para(g, ex, A.x + 35, yy + 15, A.w - 40, { size: 3.4, c: P.textCol });
        });
        y += 7 * (rh + 3) + 3;
        para(g, 'Other units are made from these. A litre is a cube 1 decimetre on each side; speed is metres per second; the degree Celsius is the kelvin with its zero moved to where water freezes. The kilogram is the only base unit with a prefix in its name.', A.x, y, A.w, { size: 3.2, c: P.textCol });
        return 'The seven SI base units.';
      };
      S.bArea = (g, P, A) => {
        let y = head(g, P, A, 'Area and volume: why the steps get bigger', 'Beyond grade 6: square and cubic units');
        // a 1 dm square split into 100 cm squares (true size)
        const s = 100, x0 = A.x + 2;
        const segs = []; for (let k = 1; k < 10; k++) { segs.push([x0 + k * 10, y, x0 + k * 10, y + s], [x0, y + k * 10, x0 + s, y + k * 10]); }
        g.rect(x0, y, s, s, { c: col(P, 4), w: 0.5 }, tint(col(P, 4), 0.9)); g.lines(segs, { c: col(P, 5), w: 0.2 });
        g.text('1 dm²', x0 + s / 2, y + s + 5, { size: 3.6, bold: true, align: 'center', c: col(P, 4), free: true });
        para(g, I18N.T('This square is 1 decimetre on each side (real size). It holds 10 rows of 10 square centimetres: {1}. One step on the staircase is × 10 for length, but × 100 for area.', '1 dm² = 100 cm²'), x0 + s + 6, y + 4, A.w - s - 8, { size: 3.4, c: P.textCol });
        y += s + 12;
        const rows = [['Length', '1 m = 100 cm', '× 10 each step'], ['Area', '1 m² = 10 000 cm²', '× 100 each step'], ['Volume', '1 m³ = 1 000 000 cm³', '× 1000 each step']];
        rows.forEach(([t, e, f], k) => { const yy = y + 3 + k * 10; g.text(t, A.x, yy, { size: 3.8, bold: true, c: P.textCol }); g.text(e.replace(/(\d) (\d)/g, '$1' + NB + '$2'), A.x + 40, yy, { size: 3.8, c: P.textCol, free: true }); g.text(f, A.x + 120, yy, { size: 3.6, c: DOWN, free: true }); });
        y += 36;
        y = textPanel(g, P, A.x, y, A.w, 'Volume and capacity meet', I18N.T('A cube 1 cm on each side holds exactly 1 millilitre: {1}. A cube 10 cm on each side holds exactly 1 litre: {2}. A litre of water has a mass of about 1 kilogram, and a millilitre of water about 1 gram.', '1 cm³ = 1 mL', '1 dm³ = 1 L'), col(P, 3)) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => blanks(g, P, x, yy + 2, w, h - 4, ['1 cm² = ___ mm²', '1 m² = ___ dm²', '1 dm³ = ___ cm³', '1 m³ = ___ L', '1 km² = ___ m²', '2 L = ___ cm³'], 2));
        return 'Area and volume.';
      };
      S.bCanada = (g, P, A) => {
        let y = head(g, P, A, 'Metric in Canada', 'Beyond grade 6: how Canada changed its measures');
        const items = [
          ['1795', 'France makes the first metric system, based on the metre.'],
          ['1960', 'The modern metric system gets its name: the International System of Units (SI).'],
          ['1970', 'Canada decides to change from imperial units to metric.'],
          ['1975', 'Weather reports in Canada start giving temperatures in degrees Celsius.'],
          ['1977', 'Road signs change to kilometres per hour.'],
          ['1983', 'The "Gimli Glider": an Air Canada jet runs out of fuel in the air because its fuel was worked out in pounds instead of kilograms. The pilots glide it to a safe landing at Gimli, Manitoba.']];
        let yy = y + 5;
        items.forEach(([yr, t]) => { g.rect(A.x, yy - 4.5, 16, 7, null, P.ink2); g.text(yr, A.x + 8, yy + 0.6, { size: 3.6, bold: true, align: 'center', c: '#ffffff', free: true }); yy = para(g, t, A.x + 20, yy, A.w - 20, { size: 3.4, c: P.textCol }) + 4; });
        yy += 4;
        yy = textPanel(g, P, A.x, yy, A.w, 'Older units Canadians still use', 'Many people still give their height in feet and inches and their weight in pounds. Recipes use cups and teaspoons, and wood for building is sold as "two-by-fours". These are not metric units; the app has separate sheets for them.', col(P, 0)) + 5;
        tryIt(g, P, A, yy, (x, y2, w, h) => {
          ['Find three things at home or at school labelled in metric units. What are they, and what units are used?', 'Ask an adult: what do you still measure in feet, inches, pounds or cups? Why?'].forEach((t, k) => {
            const ty = y2 + 3 + k * h / 2; para(g, t, x, ty, w, { size: 3.4, bold: true, c: P.textCol });
            for (let ly = ty + 12; ly < y2 + (k + 1) * h / 2 - 2; ly += 9) g.line(x, ly, x + w, ly, { c: '#aaaaaa', w: 0.2 });
          });
        });
        return 'Metric in Canada.';
      };

      const SHEETS = [
        ['k', 'Kindergarten: long and short, heavy and light, full and empty'],
        ['g1units', 'Grade 1: measuring with same-size units'], ['g1meet', 'Grade 1: the centimetre cube and the metre stick'],
        ['g2', 'Grade 2: centimetres and metres'],
        ['g3', 'Grade 3: millimetres, centimetres and metres'], ['g3km', 'Grade 3: kilometres are a long way'], ['g3mc', 'Grade 3: grams, kilograms, millilitres and litres'],
        ['g4', 'Grade 4: the metric family'], ['g4clues', 'Grade 4: prefixes are clues'],
        ['g5', 'Grade 5: the metric staircase, all seven steps'], ['g5three', 'Grade 5: three measures, one pattern'],
        ['g6convert', 'Grade 6: converting anywhere on the staircase'], ['g6table', 'Grade 6: the conversion table'], ['g6mixed', 'Grade 6: mixed units and decimals'], ['g6mistakes', 'Grade 6: common mistakes and how to catch them'],
        ['bPrefixes', 'Beyond: all 24 prefixes, quecto to quetta'], ['bSI', 'Beyond: the seven SI base units'], ['bArea', 'Beyond: area and volume'], ['bCanada', 'Beyond: metric in Canada']];

      defTemplate(407, 'metric-info', 'Metric system info sheets (kindergarten to grade 6 and beyond)', CAT,
        'Posters and info sheets that teach the metric system one grade at a time: comparing in kindergarten, same-size units in grade 1, centimetres and metres in grade 2, millimetres in grade 3 (with kilometres as a long way), the metric family in grade 4, all seven steps from kilo- to milli- in grade 5, and converting between any two units in grade 6. Beyond grade 6: all 24 prefixes, the seven SI base units, area and volume, and metric in Canada. Each prefix keeps the same colour on every sheet; the rulers and centimetre pictures print at real size when printed at 100%.',
        [pSel('mSheet', 'Sheet', 'g5', SHEETS), pSel('mMeas', 'Units in the conversion table', 'len', [['len', 'Length (metres)'], ['mass', 'Mass (grams)'], ['cap', 'Capacity (litres)']]), pBool('mColour', 'Colour (off: black and white)', true)],
        (g, P, A) => (S[P.mSheet] || S.g5)(g, P, A));

      return { S, textPanel, tryIt, fillTable, blanks, hop, bench, wrapLines, CAT, NB, STEPS, BASES, unit, col, tint, dec, num, q, tw, para, fit, fitFree, arrow, tick, cross, head, panel, chips, stairs, ruler, ICON, pencil, cubes, tower, jar, balance, UP, DOWN, GREY, lang };
    })();
