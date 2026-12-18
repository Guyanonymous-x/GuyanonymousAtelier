    /**
     * V7: teaching the US customary units, kindergarten to grade 6 and beyond (Dave, 17 December 2026: "Once done the
     * metric, do the same for the US imperial system. Keep them separated in the templates as we do the language
     * versions." The plan, approved with a Spanish copy, is Releases/V5/planning/metric/US-CUSTOMARY-PLAN.md).
     * No sheet here shows a metric unit or converts between the two systems. This file: the shared pieces (the units
     * and their colours, fractions drawn stacked, the conversion ladders, inch rulers at real size) and template 480,
     * the info sheets. tpl-uscust2.js has the practice sheets (481), the hands-on printables (482) and the Spanish copies.
     */
    const USCUST = (() => {
      const M = METRIC, { tw, para, fit, fitFree, head, panel, chips, tick, cross, pencil, cubes, tower, jar, balance, tint, textPanel, tryIt, fillTable, UP, DOWN, GREY } = M;
      const CAT = M.CAT, IN = 25.4, NB = '\u00a0';
      const lang = () => (typeof I18N !== 'undefined' && I18N.cur) || 'en';
      // each unit: name, plural, colour; a unit keeps its colour on every sheet
      const U = {
        in: ['inch', 'inches', '#1f618d'], ft: ['foot', 'feet', '#1e8449'], yd: ['yard', 'yards', '#d35400'], mi: ['mile', 'miles', '#c0392b'],
        oz: ['ounce', 'ounces', '#6c3483'], lb: ['pound', 'pounds', '#1e8449'], ton: ['ton', 'tons', '#c0392b'],
        floz: ['fluid ounce', 'fluid ounces', '#6c3483'], c: ['cup', 'cups', '#148f77'], pt: ['pint', 'pints', '#1f618d'], qt: ['quart', 'quarts', '#d35400'], gal: ['gallon', 'gallons', '#c0392b'],
        tsp: ['teaspoon', 'teaspoons', '#9a7d0a'], tbsp: ['tablespoon', 'tablespoons', '#148f77']
      };
      // the symbols, as US classrooms write them in English and in Spanish
      // i18n-skip-start
      const SYM = {
        en: { in: 'in', ft: 'ft', yd: 'yd', mi: 'mi', oz: 'oz', lb: 'lb', ton: 'T', floz: 'fl oz', c: 'c', pt: 'pt', qt: 'qt', gal: 'gal', tsp: 'tsp', tbsp: 'tbsp' },
        es: { in: 'pulg', ft: 'pie', yd: 'yd', mi: 'mi', oz: 'oz', lb: 'lb', ton: 'ton', floz: 'oz líq', c: 'tz', pt: 'pt', qt: 'ct', gal: 'gal', tsp: 'cdta', tbsp: 'cda' }
      };
      // i18n-skip-end
      const sym = u => (SYM[lang()] || SYM.en)[u];
      const col = (P, u) => (P.uColour === false ? GREY : U[u][2]);
      const nameOf = (u, n) => (n === 1 ? U[u][0] : U[u][1]);
      // the ladders, smallest unit first: [unit, how many of the unit below make one]
      const LAD = { len: [['in', 1], ['ft', 12], ['yd', 3], ['mi', 1760]], wt: [['oz', 1], ['lb', 16], ['ton', 2000]], cap: [['floz', 1], ['c', 8], ['pt', 2], ['qt', 2], ['gal', 4]] };
      const MEAS = { len: 'Length', wt: 'Weight', cap: 'Capacity' };
      // the size of each unit in the smallest unit of its measure
      const SIZE = {};
      Object.values(LAD).forEach(L => { let s = 1; L.forEach(([u, f]) => { s *= f; SIZE[u] = s; }); });
      SIZE.mi = 63360; SIZE.tbsp = 1 / 2; SIZE.tsp = 1 / 6;   // the kitchen units, in fluid ounces
      const measOf = u => Object.keys(LAD).find(m => LAD[m].some(x => x[0] === u));

      // ---- numbers: thousands with a comma (a space in French), fractions stacked ----
      const grp = n => { const s = String(n); if (Math.abs(n) < 1000) return s; return s.replace(/\B(?=(\d{3})+(?!\d))/g, lang() === 'fr' ? NB : ','); };
      const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
      // n/d as a whole or mixed number: "3", "3 1/4", "3/8"
      function fr(n, d) {
        d = d || 1; const w = Math.floor(n / d), r = n - w * d;
        if (!r) return grp(w);
        const k = gcd(r, d); return (w ? grp(w) + ' ' : '') + (r / k) + '/' + (d / k);
      }
      // a quantity with its symbol: "3 ft", "1 pie", "2 pies"
      const qty = (s, u) => { let m = sym(u); if (lang() === 'es' && u === 'ft' && s !== '1') m = 'pies'; return s + NB + m; };
      const fs = size => size * 0.62;
      function mwidth(s, size) {
        let w = 0;
        String(s).replace(/(\d) (\d+\/\d+)/g, '$1\u0001$2').split(/(\d+\/\d+)/).forEach(p => {
          if (!p) return; const m = p.match(/^(\d+)\/(\d+)$/);
          if (m) w += Math.max(tw(m[1], fs(size)), tw(m[2], fs(size))) + size * 0.1;
          else w += tw(p.replace(/\u0001/g, ''), size) + (p.endsWith('\u0001') ? size * 0.1 : 0);
        });
        return w;
      }
      // text drawn as it is, with every a/b drawn as a stacked fraction; y is the baseline; returns the width
      function mtext(g, s, x, y, size, o) {
        o = o || {}; const c = o.c || '#333333', bold = !!o.bold, w = mwidth(s, size);
        let cx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
        String(s).replace(/(\d) (\d+\/\d+)/g, '$1\u0001$2').split(/(\d+\/\d+)/).forEach(p => {
          if (!p) return; const m = p.match(/^(\d+)\/(\d+)$/);
          if (m) {
            const f = fs(size), fw = Math.max(tw(m[1], f), tw(m[2], f));
            g.text(m[1], cx + fw / 2, y - size * 0.46, { size: f, bold, align: 'center', c, free: true });
            g.line(cx, y - size * 0.33, cx + fw, y - size * 0.33, { c, w: Math.max(0.15, size * 0.05) });
            g.text(m[2], cx + fw / 2, y + size * 0.22, { size: f, bold, align: 'center', c, free: true });
            cx += fw + size * 0.1;
          } else {
            const t = p.replace(/\u0001/g, '');
            if (t) g.text(t, cx, y, { size, bold, c, free: true });
            cx += tw(t, size) + (p.endsWith('\u0001') ? size * 0.1 : 0);
          }
        });
        return w;
      }

      /* ---- the conversion ladder: one rung for each unit, the biggest at the top. Down the left side: × going to a
         smaller unit; up the right side: ÷ going to a bigger one. units: the unit keys to show, biggest first;
         o.hide(k, what): leave 'name' or 'factor' blank (worksheets); o.key: write the hidden ones in red ---- */
      function ladder(g, P, x, y, w, h, units, o) {
        o = o || {};
        const n = units.length, rh = Math.min(16, h / (n * 1.9)), gap = n > 1 ? (h - n * rh) / (n - 1) : 0;
        const rx0 = x + w * 0.24, rx1 = x + w * 0.76;
        g.line(rx0, y, rx0, y + h, { c: '#8a6d3b', w: 0.8 }); g.line(rx1, y, rx1, y + h, { c: '#8a6d3b', w: 0.8 });
        units.forEach((u, k) => {
          const ry = y + k * (rh + gap), c = col(P, u);
          g.rect(rx0 - 3, ry, rx1 - rx0 + 6, rh, { c, w: 0.5 }, tint(c, 0.86));
          const hid = o.hide && o.hide(k, 'name');
          if (!hid || o.key) {
            fit(g, U[u][0], (rx0 + rx1) / 2, ry + rh * 0.52, rx1 - rx0 - 2, { size: Math.min(4.2, rh * 0.32), bold: true, align: 'center', c: hid ? '#c0392b' : c });
            fitFree(g, sym(u), (rx0 + rx1) / 2, ry + rh * 0.86, rx1 - rx0 - 2, { size: Math.min(3.2, rh * 0.24), align: 'center', c: hid ? '#c0392b' : '#555555' });
          } else g.line(rx0 + 4, ry + rh * 0.7, rx1 - 4, ry + rh * 0.7, { c: P.ink, w: 0.25 });
          if (k === n - 1) return;
          const v = units[k + 1], f = Math.round(SIZE[u] / SIZE[v]), my = ry + rh + gap / 2, fh = o.hide && o.hide(k, 'factor');
          const t = fh && !o.key ? '' : NB + grp(f), cc = fh ? '#c0392b' : '#333333';
          M.arrow(g, x + w * 0.12, ry + rh + 1, x + w * 0.12, ry + rh + gap - 1, DOWN, 0.4);
          M.arrow(g, x + w * 0.88, ry + rh + gap - 1, x + w * 0.88, ry + rh + 1, UP, 0.4);
          // the factor runs along each arrow, so a long number like 1,760 stays readable
          const fs2 = Math.min(4, gap * 0.3, w * 0.07);
          if (t) {
            fitFree(g, '×' + t, x + w * 0.12 - 1.4, my, gap - 4, { size: fs2, bold: true, align: 'center', base: 'middle', rot: -90, c: fh ? cc : DOWN });
            fitFree(g, '÷' + t, x + w * 0.88 + 1.6, my, gap - 4, { size: fs2, bold: true, align: 'center', base: 'middle', rot: -90, c: fh ? cc : UP });
          } else {
            g.text('×', x + w * 0.12 - 1.6, my + 1.4, { size: 4, bold: true, align: 'right', c: DOWN, free: true });
            g.text('÷', x + w * 0.88 + 1.6, my + 1.4, { size: 4, bold: true, c: UP, free: true });
          }
          const es = Math.min(3.2, gap * 0.36), eq = '1 ' + sym(u) + ' = ' + grp(f) + ' ' + sym(v);
          if (!fh || o.key) mtext(g, eq, (rx0 + rx1) / 2, my + 1.2, Math.min(es, (rx1 - rx0 - 2) / mwidth(eq, 1)), { align: 'center', c: fh ? cc : '#555555' });
          else { const a = '1 ' + sym(u) + ' = ', b = ' ' + sym(v), aw = tw(a, es), bw = tw(b, es), lw = Math.min(14, rx1 - rx0 - 4 - aw - bw), x1 = (rx0 + rx1) / 2 - (aw + lw + bw) / 2;
            g.text(a, x1, my + 1.2, { size: es, c: '#555555', free: true }); g.line(x1 + aw, my + 1.6, x1 + aw + lw, my + 1.6, { c: P.ink, w: 0.25 }); g.text(b, x1 + aw + lw, my + 1.2, { size: es, c: '#555555', free: true }); }
        });
        if (o.legend === false) return y + h + 2;
        legend(g, x, y + h + 4.5, w);
        return y + h + 7;
      }

      // under the ladders: what the arrows mean
      function legend(g, x, y, w) {
        fit(g, 'Down the ladder, to a smaller unit: multiply', x, y, w * 0.49, { size: 2.8, c: DOWN });
        fit(g, 'Up the ladder, to a bigger unit: divide', x + w, y, w * 0.49, { size: 2.8, align: 'right', c: UP });
      }
      /* ---- an inch ruler at real size: ticks to 1/den inch, placed from the zero by multiplication. Returns the y below. ---- */
      function inRuler(g, P, x, y, inches, den, o) {
        o = o || {}; const h = o.h || 14, L = inches * IN;
        g.rect(x - 3, y, L + 9, h, { c: '#8a6d3b', w: 0.35 }, o.fill || '#fbf0d0');
        const segs = [], T = { 1: 0.5, 2: 0.4, 4: 0.31, 8: 0.23, 16: 0.16 };
        for (let j = 0; j <= inches * den; j++) {
          let k = 1; while ((j * k) % den) k *= 2;
          segs.push([x + j * IN / den, y, x + j * IN / den, y + h * T[k]]);
        }
        g.lines(segs, { c: '#3a3a3a', w: 0.2, abs: true });
        for (let i = 0; i <= inches; i++) g.text(String(i), x + i * IN, y + h * 0.5 + 3.4, { size: 3.2, align: 'center', c: '#3a3a3a', free: true });
        g.text(sym('in'), x + L + 5.5, y + h - 1.5, { size: 2.6, align: 'right', c: '#6b5a2e', free: true });
        return y + h;
      }
      // the line to check the printing: exactly 4 inches (2 on a narrow page)
      function printCheck(g, P, x, y, w) {
        const n = w >= 4 * IN + 4 ? 4 : 2;
        g.line(x, y, x + n * IN, y, { c: '#000000', w: 0.4, abs: true }); g.lines([[x, y - 1.5, x, y + 1.5], [x + n * IN, y - 1.5, x + n * IN, y + 1.5]], { c: '#000000', w: 0.4, abs: true });
        fit(g, I18N.T('Print check: this line is exactly {1} long when printed at 100% (Actual size).', qty(String(n), 'in')), x + n * IN + 4, y + 1, w - n * IN - 4, { size: 2.8, c: P.textCol });
      }

      /* ---- small pictures for benchmarks, each in a box of size s centred on cx, cy ---- */
      const ICON = {
        thumb(g, cx, cy, s) { const w = s * 0.34, top = cy - s * 0.4, bot = cy + s * 0.42, pts = []; for (let k = 0; k <= 16; k++) { const a = Math.PI + Math.PI * k / 16; pts.push([cx + w / 2 * Math.cos(a), top + w / 2 + w / 2 * Math.sin(a)]); } g.poly([[cx - w / 2, bot]].concat(pts).concat([[cx + w / 2, bot]]), { c: '#a0522d', w: 0.35 }, false, '#f5cba7'); g.line(cx - w / 2, top + s * 0.38, cx + w / 2, top + s * 0.38, { c: '#a0522d', w: 0.3 }); M.arrow(g, cx + w / 2 + 2, top + s * 0.38, cx + w / 2 + 2, top + 0.6, UP, 0.25); },
        paper(g, cx, cy, s) { const h = s * 0.85, w = h * 8.5 / 11; g.rect(cx - w / 2, cy - h / 2, w, h, { c: '#555555', w: 0.3 }, '#ffffff'); for (let k = 1; k < 7; k++) g.line(cx - w * 0.35, cy - h / 2 + k * h / 7.5, cx + w * 0.35, cy - h / 2 + k * h / 7.5, { c: '#aed6f1', w: 0.2 }); },
        stick(g, cx, cy, s) { const w = s * 0.92, x0 = cx - w / 2; for (let k = 0; k < 3; k++) g.rect(x0 + k * w / 3, cy - s * 0.07, w / 3, s * 0.14, { c: '#7d6608', w: 0.2 }, k % 2 ? '#f9e79f' : '#f4d03f'); },
        door: M.ICON.door, bus: M.ICON.bus, step: M.ICON.step,
        road(g, cx, cy, s) { g.poly([[cx - s * 0.45, cy + s * 0.4], [cx - s * 0.08, cy - s * 0.35], [cx + s * 0.08, cy - s * 0.35], [cx + s * 0.45, cy + s * 0.4]], { c: '#555555', w: 0.3 }, true, '#aab7b8'); g.line(cx, cy + s * 0.38, cx, cy - s * 0.33, { c: '#ffffff', w: 0.5, dash: [1.6, 1.4] }); },
        bread(g, cx, cy, s) { const w = s * 0.7, h = s * 0.42; g.rect(cx - w / 2, cy - h / 2 + s * 0.08, w, h, { c: '#935116', w: 0.35 }, '#f0b27a'); g.ellipse(cx, cy - h / 2 + s * 0.08, w / 2, s * 0.14, 0, { c: '#935116', w: 0.35 }, '#dc7633'); },
        slice(g, cx, cy, s) { const w = s * 0.5; g.rect(cx - w / 2, cy - w * 0.2, w, w * 0.75, { c: '#935116', w: 0.35 }, '#fdebd0'); g.ellipse(cx, cy - w * 0.2, w / 2, w * 0.28, 0, { c: '#935116', w: 0.35 }, '#fdebd0'); },
        ball(g, cx, cy, s) { g.circle(cx, cy, s * 0.32, { c: '#333333', w: 0.35 }, '#ffffff'); g.poly([[cx, cy - s * 0.1], [cx + s * 0.1, cy - s * 0.03], [cx + s * 0.06, cy + s * 0.09], [cx - s * 0.06, cy + s * 0.09], [cx - s * 0.1, cy - s * 0.03]], null, true, '#333333'); },
        milk(g, cx, cy, s, lab) { const w = s * 0.36, h = s * 0.5, x0 = cx - w / 2, y0 = cy - h / 2 + s * 0.1; g.rect(x0, y0, w, h, { c: '#2e4053', w: 0.35 }, '#ebf5fb'); g.poly([[x0, y0], [x0 + w * 0.15, y0 - s * 0.14], [x0 + w * 0.85, y0 - s * 0.14], [x0 + w, y0]], { c: '#2e4053', w: 0.35 }, false, '#d6eaf8'); if (lab) mtext(g, lab, cx, y0 + h * 0.62, s * 0.13, { align: 'center', bold: true, c: '#1f618d' }); },
        jug(g, cx, cy, s) { const w = s * 0.5, h = s * 0.6, x0 = cx - w / 2, y0 = cy - h / 2 + s * 0.08; g.rect(x0, y0, w, h, { c: '#2e4053', w: 0.35 }, '#fdfefe'); g.rect(cx - w * 0.12, y0 - s * 0.1, w * 0.24, s * 0.1, { c: '#2e4053', w: 0.3 }, '#d6eaf8'); g.rect(x0 + w * 0.65, y0 + h * 0.12, w * 0.3, h * 0.3, { c: '#2e4053', w: 0.3 }, null); g.text('1 gal', cx - w * 0.08, y0 + h * 0.7, { size: s * 0.11, bold: true, align: 'center', c: '#1f618d', free: true }); },
        cup(g, cx, cy, s) { const w = s * 0.42, h = s * 0.42, x0 = cx - w / 2, y0 = cy - h / 2; g.poly([[x0, y0], [x0 + w * 0.1, y0 + h], [x0 + w * 0.9, y0 + h], [x0 + w, y0]], { c: '#2e4053', w: 0.35 }, false, '#d1f2eb'); g.ellipse(x0 + w + 1.5, y0 + h * 0.45, 2, h * 0.22, 0, { c: '#2e4053', w: 0.35 }); },
        tub(g, cx, cy, s) { const w = s * 0.46, h = s * 0.4, x0 = cx - w / 2, y0 = cy - h / 2 + s * 0.05; g.poly([[x0, y0], [x0 + w * 0.08, y0 + h], [x0 + w * 0.92, y0 + h], [x0 + w, y0]], { c: '#784212', w: 0.35 }, true, '#fad7a0'); g.rect(x0 - 1, y0 - s * 0.07, w + 2, s * 0.07, { c: '#784212', w: 0.3 }, '#f5b041'); },
        car(g, cx, cy, s) { const w = s * 0.8, h = s * 0.22; g.rect(cx - w / 2, cy - h / 2, w, h, { c: '#922b21', w: 0.35 }, '#e74c3c'); g.rect(cx - w * 0.25, cy - h / 2 - h * 0.7, w * 0.5, h * 0.7, { c: '#922b21', w: 0.35 }, '#f5b7b1'); g.circle(cx - w * 0.28, cy + h / 2, s * 0.07, null, '#333333'); g.circle(cx + w * 0.28, cy + h / 2, s * 0.07, null, '#333333'); },
        field(g, cx, cy, s) { const w = s * 0.9, h = s * 0.42; g.rect(cx - w / 2, cy - h / 2, w, h, { c: '#145a32', w: 0.35 }, '#58d68d'); for (let k = 1; k < 10; k++) g.line(cx - w / 2 + k * w / 10, cy - h / 2, cx - w / 2 + k * w / 10, cy + h / 2, { c: '#ffffff', w: 0.2 }); }
      };
      // a benchmark card: "1 ft" large on the left, a picture under it, the name and the words on the right
      function bench(g, P, x, y, w, h, u, icon, text, lab) {
        const c = col(P, u);
        g.rect(x, y, w, h, { c, w: 0.4 }, tint(c, 0.93));
        fitFree(g, qty('1', u), x + 14, y + 8, 24, { size: 6, bold: true, align: 'center', c });
        if (icon && ICON[icon]) ICON[icon](g, x + 14, y + 8 + (h - 8) / 2, Math.min(22, h - 10), lab);
        fit(g, U[u][0], x + 30, y + 6, w - 33, { size: 3.4, bold: true, c });
        para(g, text, x + 30, y + 11.5, w - 33, { size: 3, c: P.textCol });
        return y + h;
      }
      // a fact in a coloured box: "12 in = 1 ft"
      function fact(g, P, x, y, w, h, s, c) {
        g.rect(x, y, w, h, { c, w: 0.5 }, tint(c, 0.9));
        mtext(g, s, x + w / 2, y + h * 0.64, Math.min(6, h * 0.45, (w - 4) / mwidth(s, 1)), { align: 'center', bold: true, c });
      }
      // fill-in items "40 in = ___ ft ___ in" in columns: each ___ is a blank; a/b is drawn as a fraction
      function blanks(g, P, x, y, w, h, items, cols) {
        cols = cols || 2; const rows = Math.ceil(items.length / cols), rh = Math.min(14, h / Math.max(1, rows)), cw = w / cols;
        items.forEach((it, k) => {
          let cx = x + (k % cols) * cw; const cy = y + Math.floor(k / cols) * rh + rh * 0.6;
          g.text(String(k + 1) + '.', cx, cy, { size: 3.4, c: '#888888', free: true }); cx += 7;
          it.split('___').forEach((t, i) => {
            if (i) { g.line(cx + 0.5, cy + 0.6, cx + 18.5, cy + 0.6, { c: P.ink, w: 0.25 }); cx += 20; }
            if (t.trim()) cx += mtext(g, t.trim(), cx, cy, 4, { c: P.textCol }) + 1.5;
          });
        });
      }
      // lines to measure at real size, each with a blank; lens in 1/den inch
      function lines(g, P, x, y, w, h, lens, den, key) {
        const rh = Math.min(16, h / lens.length);
        lens.forEach((n, k) => {
          const yy = y + k * rh + rh * 0.5, L = n * IN / den;
          g.text(`${k + 1}.`, x, yy + 1, { size: 3.4, c: '#888888', free: true });
          g.line(x + 8, yy, x + 8 + L, yy, { c: P.ink, w: 0.6, abs: true });
          g.lines([[x + 8, yy - 1.6, x + 8, yy + 1.6], [x + 8 + L, yy - 1.6, x + 8 + L, yy + 1.6]], { c: P.ink, w: 0.4, abs: true });
          const bx = x + w - 34;
          g.line(bx, yy + 1.4, bx + 22, yy + 1.4, { c: P.ink, w: 0.25 }); g.text(sym('in'), bx + 23.5, yy + 1, { size: 3.6, c: P.textCol, free: true });
          if (key) mtext(g, fr(n, den), bx + 11, yy + 0.6, 4, { align: 'center', bold: true, c: '#c0392b' });
        });
      }

      /* ================= 480: the info sheets ================= */
      const S = {};
      S.k = (g, P, A) => M.S.k(g, P, A);
      S.g1 = (g, P, A) => {
        let y = head(g, P, A, 'Measuring with same-size units', 'Grade 1: count how many units long');
        const pal = ['#f5b041', '#5dade2', '#58d68d', '#ec7063', '#af7ac5'], s = 10, n = 6, len = s * n;
        const rows = [['Yes! The cubes touch end to end, starting at the very end.', 'ok', 0, s], ['No: there are gaps between the cubes.', 'gap', 0, s + 3.5],
          ['No: the cubes overlap.', 'over', 0, s * 0.72], ['No: the cubes do not start at the end.', 'start', 7, s]];
        const rh = Math.min(34, (A.y + A.h - y - 130) / 4);
        rows.forEach(([txt, kind, off, step], k) => {
          const ry = y + k * rh, x0 = A.x + 16;
          pencil(g, x0, ry + 6, len, 7, '#f4d03f');
          cubes(g, x0 + off, ry + 12, kind === 'over' ? 8 : kind === 'gap' ? 5 : n, s, step, pal);
          if (kind === 'ok') tick(g, A.x + 6, ry + 12, 8); else cross(g, A.x + 6, ry + 12, 7);
          para(g, txt, x0 + len + 14, ry + 8, A.x + A.w - (x0 + len + 14), { size: 3.4, bold: kind === 'ok', c: kind === 'ok' ? DOWN : P.textCol });
        });
        y += 4 * rh + 4;
        y = textPanel(g, P, A.x, y, A.w, 'Why do we all use the same unit?', 'This pencil is 6 cubes long. If one friend measures with cubes and another with paper clips, they get different numbers for the same pencil. When everyone uses the same unit, everyone gets the same answer. In the United States, people measure lengths in inches, feet, yards and miles.', col(P, 'ft')) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => fillTable(g, P, x, yy, w, h, [['I measured', 2], ['Cubes', 1], ['Paper clips', 1]], ['my pencil', 'my book', 'my shoe', 'my hand'], { max: 6 }));
        return 'Grade 1: measuring with units.';
      };
      S.g2 = (g, P, A) => {
        let y = head(g, P, A, 'Inches, feet and yards', 'Grade 2: three units for length');
        const fw = (A.w - 8) / 2;
        fact(g, P, A.x, y, fw, 14, qty('12', 'in') + ' = ' + qty('1', 'ft'), col(P, 'ft'));
        fact(g, P, A.x + fw + 8, y, fw, 14, qty('3', 'ft') + ' = ' + qty('1', 'yd'), col(P, 'yd'));
        y += 19;
        const bh = 34;
        bench(g, P, A.x, y, A.w, bh, 'in', 'thumb', 'About the length of the top part of your thumb. Use inches for small things: a crayon, a book, your hand.'); y += bh + 3;
        bench(g, P, A.x, y, A.w, bh, 'ft', 'paper', 'About the long side of a sheet of school paper, or a ruler. Use feet for a desk, a door, how tall you are.'); y += bh + 3;
        bench(g, P, A.x, y, A.w, bh, 'yd', 'stick', 'A yardstick, or about one big step for a grown-up. Use yards for a hallway, a garden or a football field.'); y += bh + 6;
        g.text('A ruler at real size', A.x, y + 3, { size: 3.8, bold: true, c: P.textCol }); y += 6;
        y = inRuler(g, P, A.x + 3, y, Math.min(6, Math.floor((A.w - 12) / IN)), 1) + 4;
        para(g, 'Put the 0 at one end of the thing you measure. Read the number at the other end. Guess first, then measure!', A.x, y + 3, A.w, { size: 3.3, c: P.textCol }); y += 13;
        tryIt(g, P, A, y, (x, yy, w, h) => fillTable(g, P, x, yy, w, h, [['Thing', 2], ['My guess', 1], ['I measured', 1], ['Unit (in, ft, yd)', 1]], ['a crayon', 'my desk', 'the door', 'the hallway'], { max: 6 }));
        return 'Grade 2: inches, feet and yards.';
      };
      S.ruler = (g, P, A) => {
        const den = +P.uDen || 4;
        let y = head(g, P, A, 'Reading an inch ruler', I18N.T('One inch, made big: halves, quarters, eighths and sixteenths'));
        const lev = [[1, '#1a1a1a', 'whole inches'], [2, '#c0392b', 'halves'], [4, '#d35400', 'quarters'], [8, '#1e8449', 'eighths'], [16, '#1f618d', 'sixteenths']].filter(l => l[0] <= den);
        const W = A.w - 20, x0 = A.x + 10, H = 46, T = { 1: 1, 2: 0.78, 4: 0.6, 8: 0.45, 16: 0.32 };
        g.rect(x0 - 4, y, W + 8, H, { c: '#8a6d3b', w: 0.4 }, '#fbf0d0');
        for (let j = 0; j <= den; j++) {
          let k = 1; while ((j * k) % den) k *= 2;
          const L = lev.find(l => l[0] === k), xx = x0 + j * W / den, c = P.uColour === false ? '#333333' : L[1];
          g.line(xx, y, xx, y + H * 0.55 * T[k], { c, w: k === 1 ? 0.9 : 0.6 });
          if (den <= 8 || k <= 8) mtext(g, k === 1 ? String(j / den) : fr(j, den), xx, y + H * 0.55 * T[k] + 7, k === 1 ? 5 : 4, { align: 'center', bold: true, c });
        }
        y += H + 5;
        let cx = A.x;
        lev.forEach(([k, c, s]) => { g.rect(cx, y, 4, 4, null, P.uColour === false ? '#333333' : c); const t = I18N.T(s); g.text(t, cx + 5.5, y + 3.4, { size: 3.2, c: P.textCol }); cx += g.textWidth(t, 3.2) + 12; });
        y += 10;
        y = textPanel(g, P, A.x, y, A.w, 'How to read it', den <= 2 ? 'The longest lines are the whole inches. The line halfway between them is the half inch.'
          : den <= 4 ? 'The longest lines are the whole inches. The next longest line is the half inch. The two shorter lines split each half into quarters: 1/4, 2/4 (the same as 1/2) and 3/4.'
          : 'The longer the line, the bigger the part. Whole inches have the longest lines, then halves, quarters, eighths and sixteenths. To read a length, count the whole inches, then find the shortest line where the thing ends and count its parts: 2 and 3/8 inches.', col(P, 'in')) + 4;
        g.text('At real size', A.x, y + 3, { size: 3.8, bold: true, c: P.textCol }); y += 6;
        y = inRuler(g, P, A.x + 3, y, Math.min(6, Math.floor((A.w - 12) / IN)), den) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => {
          fit(g, 'Measure each line with a ruler.', x, yy, w, { size: 3.4, bold: true, c: P.textCol });
          const r = makeRng(den * 7 + 3), n = Math.min(6, Math.floor((h - 18) / 12)), max = Math.floor((w - 50) / IN), out = [];
          for (let i = 0; i < n; i++) out.push(den * (1 + Math.floor(r() * Math.max(1, max - 1))) + Math.floor(r() * den));
          lines(g, P, x, yy + 4, w, h - 18, out, den, false);
          printCheck(g, P, x, yy + h - 6, w);
        });
        return 'Reading an inch ruler.';
      };
      S.g3mile = (g, P, A) => {
        let y = head(g, P, A, 'A mile is a long way', 'Grade 3: the unit for long distances');
        y = textPanel(g, P, A.x, y, A.w, 'What is a mile?', 'Inches, feet and yards are for things you can reach or walk past. Miles are for long distances: from home to a town, or how far a car goes. A mile is about as far as you can walk in 20 minutes.', col(P, 'mi')) + 5;
        const bh = 30;
        [['step', 'About 2,000 steps for a grown-up.'], ['field', 'About 18 football fields, end to end.'], ['road', 'Road signs give distances to towns in miles.'], ['car', 'Car speeds are in miles per hour.']].forEach(([ic, t]) => {
          const c = col(P, 'mi'); g.rect(A.x, y, A.w, bh, { c, w: 0.4 }, tint(c, 0.93)); ICON[ic](g, A.x + 16, y + bh / 2, bh - 6);
          para(g, t, A.x + 34, y + bh / 2 + 1, A.w - 38, { size: 3.6, c: P.textCol }); y += bh + 3;
        });
        y += 3;
        tryIt(g, P, A, y, (x, yy, w, h) => fillTable(g, P, x, yy, w, h, [['Place', 2], ['Near or far?', 1], ['Unit (ft, yd or mi)', 1]], ['my classroom door', 'the playground', 'a city near us', 'the next state'], { max: 6 }));
        return 'Grade 3: the mile.';
      };
      S.g3wc = (g, P, A) => {
        let y = head(g, P, A, 'Ounces and pounds; cups to gallons', 'Grade 3: weight and capacity');
        const gap = 4, cw = (A.w - gap) / 2, bh = 30;
        g.text('Weight: how heavy', A.x, y + 4, { size: 4.2, bold: true, c: P.textCol }); y += 7;
        bench(g, P, A.x, y, cw, bh, 'oz', 'slice', 'About a slice of bread.');
        bench(g, P, A.x + cw + gap, y, cw, bh, 'lb', 'bread', 'About a loaf of bread, or a soccer ball.'); y += bh + 6;
        g.text('Capacity: how much it holds', A.x, y + 4, { size: 4.2, bold: true, c: P.textCol }); y += 7;
        bench(g, P, A.x, y, cw, bh, 'c', 'milk', 'A school carton of milk.', qty('1', 'c'));
        bench(g, P, A.x + cw + gap, y, cw, bh, 'pt', 'tub', 'A small tub of ice cream.'); y += bh + 3;
        bench(g, P, A.x, y, cw, bh, 'qt', 'milk', 'A carton of milk from the store.', qty('1', 'qt'));
        bench(g, P, A.x + cw + gap, y, cw, bh, 'gal', 'jug', 'A big jug of milk.'); y += bh + 6;
        y = textPanel(g, P, A.x, y, A.w, 'Two kinds of ounce', 'An ounce (oz) tells how heavy something is. A fluid ounce (fl oz) tells how much a container holds. They are different units: do not mix them up!', col(P, 'oz')) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => fillTable(g, P, x, yy, w, h, [['Thing', 2], ['Measure (weight or capacity)', 2], ['Best unit', 1]], ['a bathtub', 'a cat', 'a spoon of medicine', 'an apple'], { max: 6 }));
        return 'Grade 3: weight and capacity.';
      };
      S.g4ladder = (g, P, A) => {
        let y = head(g, P, A, 'The conversion ladders', 'Grade 4 and up: each rung has its number');
        const gap = 5, lw = (A.w - 2 * gap) / 3, lh = Math.min(150, A.y + A.h - y - 60);
        [['len', 'Length'], ['wt', 'Weight'], ['cap', 'Capacity']].forEach(([m, t], k) => {
          const x = A.x + k * (lw + gap);
          fit(g, t, x + lw / 2, y + 4, lw, { size: 4.4, bold: true, align: 'center', c: P.textCol });
          ladder(g, P, x, y + 9, lw, lh, LAD[m].map(u => u[0]).reverse(), { legend: false });
        });
        legend(g, A.x, y + lh + 15, A.w);
        y += lh + 21;
        y = textPanel(g, P, A.x, y, A.w, 'Going down the ladder', 'A smaller unit means more of them, so multiply. 3 ft = 3 × 12 = 36 in. Going up the ladder, there are fewer of the bigger unit, so divide. 32 oz = 32 ÷ 16 = 2 lb. The steps are not all the same: look at the number on each rung.', col(P, 'ft')) + 4;
        y = textPanel(g, P, A.x, y, A.w, 'Good to know', 'A mile is 1,760 yards, which is 5,280 feet. A gallon is 4 quarts, 8 pints or 16 cups.', col(P, 'mi'));
        return 'Grade 4: the conversion ladders.';
      };
      S.g4gallon = (g, P, A) => {
        let y = head(g, P, A, 'The gallon family', 'Grade 4: how the containers fit together');
        const W = Math.min(A.w, 170), H = W * 0.62, x0 = A.x + (A.w - W) / 2, pad = 4;
        const box = (x, yy, w, h, u, lab) => { const c = col(P, u); g.rect(x, yy, w, h, { c, w: 0.6 }, tint(c, 0.86)); fitFree(g, lab, x + w / 2, yy + 4.2, w - 2, { size: 3.4, bold: true, align: 'center', c }); };
        box(x0, y, W, H, 'gal', '1 ' + sym('gal'));
        const qw = (W - 3 * pad) / 2, qh = (H - 7 - 3 * pad) / 2;
        for (let i = 0; i < 4; i++) {
          const qx = x0 + pad + (i % 2) * (qw + pad), qy = y + 7 + pad + Math.floor(i / 2) * (qh + pad); box(qx, qy, qw, qh, 'qt', '1 ' + sym('qt'));
          const pw = (qw - 3 * 2.5) / 2, ph = qh - 6 - 2 * 2.5;
          for (let j = 0; j < 2; j++) {
            const px = qx + 2.5 + j * (pw + 2.5), py = qy + 6 + 2.5; box(px, py, pw, ph, 'pt', '1 ' + sym('pt'));
            const cw = pw - 4, ch = (ph - 6 - 3 * 2) / 2;
            for (let k = 0; k < 2; k++) box(px + 2, py + 6 + 2 + k * (ch + 2), cw, ch, 'c', '1 ' + sym('c'));
          }
        }
        y += H + 6;
        const fw = (A.w - 9) / 4;
        [['4', 'qt', 'gal'], ['2', 'pt', 'qt'], ['2', 'c', 'pt'], ['8', 'floz', 'c']].forEach(([n, u, v], k) => fact(g, P, A.x + k * (fw + 3), y, fw, 12, qty(n, u) + ' = ' + qty('1', v), col(P, u)));
        y += 17;
        y = textPanel(g, P, A.x, y, A.w, 'Count them', 'One gallon holds 4 quarts. Each quart holds 2 pints, so a gallon holds 8 pints. Each pint holds 2 cups, so a gallon holds 16 cups.', col(P, 'gal')) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => fillTable(g, P, x, yy, w, h, [['Gallons', 1], ['Quarts', 1], ['Pints', 1], ['Cups', 1]], ['1', '2', '3', '½'], { max: 5 }));
        return 'Grade 4: the gallon family.';
      };
      S.g4tables = (g, P, A) => {
        let y = head(g, P, A, 'Conversion tables', 'Grade 4: from a bigger unit to a smaller one');
        const gap = 5, tw2 = (A.w - gap) / 2, th = 74;
        const T = [['ft', 'in'], ['yd', 'ft'], ['lb', 'oz'], ['gal', 'qt']];
        T.forEach(([a, b], k) => {
          const x = A.x + (k % 2) * (tw2 + gap), yy = y + Math.floor(k / 2) * (th + gap), f = SIZE[a] / SIZE[b];
          panel(g, P, x, yy, tw2, th, I18N.T('{1} to {2}', U[a][1], U[b][1]), col(P, a));
          const rh = (th - 17) / 5;
          fitFree(g, sym(a), x + tw2 * 0.3, yy + 13, tw2 * 0.4, { size: 3.6, bold: true, align: 'center', c: col(P, a) });
          fitFree(g, sym(b), x + tw2 * 0.7, yy + 13, tw2 * 0.4, { size: 3.6, bold: true, align: 'center', c: col(P, b) });
          for (let i = 1; i <= 5; i++) {
            const ry = yy + 15 + i * rh - rh * 0.25; g.line(x + 4, ry + rh * 0.3, x + tw2 - 4, ry + rh * 0.3, { c: '#dddddd', w: 0.2 });
            g.text(String(i), x + tw2 * 0.3, ry, { size: 3.8, align: 'center', c: P.textCol, free: true });
            g.text(grp(i * f), x + tw2 * 0.7, ry, { size: 3.8, align: 'center', c: P.textCol, free: true });
          }
        });
        y += 2 * th + gap + 5;
        y = textPanel(g, P, A.x, y, A.w, 'Mixed units', I18N.T('A length can have two units: 4 ft 3 in. To write it in inches, change the feet to inches and add: 4 × 12 = 48, and 48 + 3 = 51. So 4 ft 3 in = 51 in.'), col(P, 'in')) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => blanks(g, P, x, yy, w, h, [qty('2', 'ft') + ' = ___' + sym('in'), qty('3', 'yd') + ' = ___' + sym('ft'), qty('2', 'lb') + ' = ___' + sym('oz'), qty('3', 'gal') + ' = ___' + sym('qt'),
          qty('1', 'ft') + ' ' + qty('5', 'in') + ' = ___' + sym('in'), qty('2', 'yd') + ' ' + qty('1', 'ft') + ' = ___' + sym('ft')], 2));
        return 'Grade 4: conversion tables.';
      };
      // a worked sum in columns: rows of [whole, part] with the units, a line, and the steps under it
      function column(g, P, x, y, w, rows, ua, ub, op, steps) {
        const size = 5, cx1 = x + w * 0.35, cx2 = x + w * 0.7;
        rows.forEach((r, k) => {
          const yy = y + 7 + k * 8;
          if (k === rows.length - 1 && op) g.text(op, x + 4, yy, { size, bold: true, c: P.textCol, free: true });
          g.text(qty(String(r[0]), ua), cx1, yy, { size, align: 'right', c: P.textCol, free: true });
          g.text(qty(String(r[1]), ub), cx2, yy, { size, align: 'right', c: P.textCol, free: true });
        });
        const ly = y + 9 + (rows.length - 1) * 8; g.line(x + 2, ly, x + w * 0.75, ly, { c: P.ink, w: 0.4 });
        let yy = ly + 7;
        steps.forEach(([s, c]) => { mtext(g, s, x + 4, yy, 3.8, { c: c || P.textCol, bold: !!c }); yy += 7; });
        return yy;
      }
      S.g5mixed = (g, P, A) => {
        let y = head(g, P, A, 'Adding and subtracting mixed units', 'Grade 5: regroup at 12, 3, 16…, not at 10');
        const gap = 6, cw = (A.w - gap) / 2, ph = 78;
        panel(g, P, A.x, y, cw, ph, 'Adding: carry 12 inches as a foot', col(P, 'ft'));
        column(g, P, A.x + 2, y + 8, cw - 4, [[2, 9], [1, 5]], 'ft', 'in', '+', [[qty('3', 'ft') + ' ' + qty('14', 'in')], [qty('14', 'in') + ' = ' + qty('1', 'ft') + ' ' + qty('2', 'in')], [qty('4', 'ft') + ' ' + qty('2', 'in'), DOWN]]);
        panel(g, P, A.x + cw + gap, y, cw, ph, 'Subtracting: borrow a pound as 16 ounces', col(P, 'lb'));
        column(g, P, A.x + cw + gap + 2, y + 8, cw - 4, [[5, 3], [2, 10]], 'lb', 'oz', '−', [[qty('4', 'lb') + ' ' + qty('19', 'oz') + '  − ' + qty('2', 'lb') + ' ' + qty('10', 'oz')], [qty('2', 'lb') + ' ' + qty('9', 'oz'), DOWN]]);
        y += ph + 5;
        y = textPanel(g, P, A.x, y, A.w, 'From a smaller unit to a bigger one', 'Divide, and keep the remainder in the smaller unit. 40 in ÷ 12 = 3 remainder 4, so 40 in = 3 ft 4 in. The remainder can also be a fraction of the bigger unit: 4 inches is 4/12 = 1/3 of a foot, so 40 in = 3 1/3 ft.', col(P, 'in')) + 4;
        const fw = (A.w - 6) / 3;
        fact(g, P, A.x, y, fw, 13, qty('40', 'in') + ' = ' + qty('3', 'ft') + ' ' + qty('4', 'in'), col(P, 'in'));
        fact(g, P, A.x + fw + 3, y, fw, 13, qty('40', 'in') + ' = ' + qty('3 1/3', 'ft'), col(P, 'ft'));
        fact(g, P, A.x + 2 * (fw + 3), y, fw, 13, qty('6', 'c') + ' = ' + qty('1 1/2', 'qt'), col(P, 'qt'));
        y += 19;
        tryIt(g, P, A, y, (x, yy, w, h) => blanks(g, P, x, yy, w, h, [qty('3', 'ft') + ' ' + qty('8', 'in') + ' + ' + qty('2', 'ft') + ' ' + qty('7', 'in') + ' = ___' + sym('ft') + ' ___' + sym('in'), qty('6', 'lb') + ' ' + qty('2', 'oz') + ' − ' + qty('3', 'lb') + ' ' + qty('9', 'oz') + ' = ___' + sym('lb') + ' ___' + sym('oz'),
          qty('50', 'in') + ' = ___' + sym('ft') + ' ___' + sym('in'), qty('10', 'ft') + ' = ___' + sym('yd') + ' ___' + sym('ft'), qty('9', 'qt') + ' = ___' + sym('gal') + ' ___' + sym('qt'), qty('30', 'oz') + ' = ___' + sym('lb') + ' ___' + sym('oz')], 1));
        return 'Grade 5: mixed units.';
      };
      S.g5steps = (g, P, A) => {
        let y = head(g, P, A, 'Two steps on the ladder', 'Grade 5: both directions, more than one step');
        const lw = A.w * 0.36, lh = 120;
        ladder(g, P, A.x, y + 2, lw, lh, ['yd', 'ft', 'in']);
        const x = A.x + lw + 6, w = A.w - lw - 6;
        let yy = textPanel(g, P, x, y, w, 'Down two rungs: multiply twice', '2 yd = 2 × 3 = 6 ft, and 6 ft = 6 × 12 = 72 in. Or in one step: 1 yd = 3 × 12 = 36 in, so 2 yd = 72 in.', DOWN) + 4;
        yy = textPanel(g, P, x, yy, w, 'Up two rungs: divide twice', '64 c = 64 ÷ 2 = 32 pt, then 32 ÷ 2 = 16 qt, then 16 ÷ 4 = 4 gal. Or: 1 gal = 16 c, so 64 c = 64 ÷ 16 = 4 gal.', UP) + 4;
        y = Math.max(yy, y + lh + 12) + 2;
        g.text('Units that skip rungs', A.x, y + 4, { size: 4, bold: true, c: P.textCol }); y += 8;
        const fw = (A.w - 6) / 3;
        [[qty('1', 'yd') + ' = ' + qty('36', 'in'), 'yd'], [qty('1', 'mi') + ' = ' + qty('5,280', 'ft'), 'mi'], [qty('1', 'gal') + ' = ' + qty('16', 'c'), 'gal'], [qty('1', 'qt') + ' = ' + qty('4', 'c'), 'qt'], [qty('1', 'ton') + ' = ' + qty('32,000', 'oz'), 'ton'], [qty('1', 'gal') + ' = ' + qty('128', 'floz'), 'c']]
          .forEach(([s, u], k) => fact(g, P, A.x + (k % 3) * (fw + 3), y + Math.floor(k / 3) * 16, fw, 13, s, col(P, u)));
        y += 36;
        tryIt(g, P, A, y, (x2, y2, w2, h2) => blanks(g, P, x2, y2, w2, h2, [qty('3', 'yd') + ' = ___' + sym('in'), qty('2', 'gal') + ' = ___' + sym('pt'), qty('108', 'in') + ' = ___' + sym('yd'), qty('48', 'c') + ' = ___' + sym('gal'), qty('2', 'mi') + ' = ___' + sym('ft'), qty('3', 'qt') + ' = ___' + sym('c')], 2));
        return 'Grade 5: two steps.';
      };
      S.g6ratio = (g, P, A) => {
        let y = head(g, P, A, 'Conversions as ratios', 'Grade 6: ratio tables, double number lines and unit rates');
        y = textPanel(g, P, A.x, y, A.w, 'A conversion is a ratio', 'There are 3 feet for every 1 yard: the ratio is 3 : 1. Every conversion fact is a unit rate: 12 inches per foot, 16 ounces per pound, 4 quarts per gallon.', col(P, 'yd')) + 5;
        // a double number line: yards above, feet below
        g.text('A double number line', A.x, y + 4, { size: 4, bold: true, c: P.textCol }); y += 10;
        const x0 = A.x + 14, L = A.w - 24, n = 6;
        [[y + 6, 'yd', 1], [y + 20, 'ft', 3]].forEach(([ly, u, f]) => {
          g.line(x0, ly, x0 + L, ly, { c: col(P, u), w: 0.6 }); g.text(sym(u), A.x, ly + 1.2, { size: 3.6, bold: true, c: col(P, u), free: true });
          for (let k = 0; k <= n; k++) { const xx = x0 + k * L / n; g.line(xx, ly - 1.8, xx, ly + 1.8, { c: col(P, u), w: 0.4 }); g.text(String(k * f), xx, u === 'yd' ? ly - 3 : ly + 6, { size: 3.6, align: 'center', c: P.textCol, free: true }); }
        });
        y += 32;
        g.text('A ratio table', A.x, y + 4, { size: 4, bold: true, c: P.textCol }); y += 7;
        const cols = [['lb', [1, 2, 3, 5, 10]], ['oz', [16, 32, 48, 80, 160]]], cw = (A.w - 30) / 5;
        cols.forEach(([u, vals], r) => {
          const ry = y + r * 9; g.rect(A.x, ry, 26, 9, { c: '#999999', w: 0.25 }, tint(col(P, u), 0.85)); g.text(sym(u), A.x + 13, ry + 6.2, { size: 3.8, bold: true, align: 'center', c: col(P, u), free: true });
          vals.forEach((v, k) => { g.rect(A.x + 28 + k * cw, ry, cw, 9, { c: '#999999', w: 0.25 }); g.text(grp(v), A.x + 28 + (k + 0.5) * cw, ry + 6.2, { size: 3.8, align: 'center', c: P.textCol, free: true }); });
        });
        y += 24;
        y = textPanel(g, P, A.x, y, A.w, 'Compare in the same unit', 'Which is longer, 2 1/2 yd or 7 ft? Change both to feet: 2 1/2 yd = 7 1/2 ft, and 7 1/2 ft > 7 ft. A unit rate answers questions like these: if 3 lb of apples cost $6, then 1 lb costs $2.', col(P, 'ft')) + 5;
        tryIt(g, P, A, y, (x, yy, w, h) => blanks(g, P, x, yy, w, h, [qty('9', 'ft') + ' = ___' + sym('yd'), qty('2 1/2', 'gal') + ' = ___' + sym('qt'), qty('4', 'lb') + ' = ___' + sym('oz'), qty('10,560', 'ft') + ' = ___' + sym('mi'), qty('5', 'yd') + ' = ___' + sym('in'), qty('3 1/4', 'lb') + ' = ___' + sym('oz')], 2));
        return 'Grade 6: ratios.';
      };
      S.g6mistakes = (g, P, A) => {
        let y = head(g, P, A, 'Common mistakes and how to catch them', 'Grade 6: check that your answer makes sense');
        const L = [['Multiplying by 10 out of habit', '3 ft is not 30 in. There are 12 inches in a foot: 3 ft = 36 in.'],
          ['Regrouping at 10', '5 ft 14 in is not 6 ft 4 in. 14 in = 1 ft 2 in, so it is 6 ft 2 in.'],
          ['Multiplying when you should divide', 'Going to a bigger unit, the number gets smaller. 48 oz = 3 lb, not 768 lb.'],
          ['Mixing up the two ounces', 'An ounce is a weight; a fluid ounce is how much a container holds. A cup holds 8 fl oz of water, but a cup of popcorn weighs about 1 oz.'],
          ['Feet or yards in a mile?', 'A mile is 5,280 feet, or 1,760 yards. Check which one the question asks for.'],
          ['Forgetting the unit', 'An answer of "36" means nothing. Write 36 in.']];
        L.forEach(([t, s]) => { y = textPanel(g, P, A.x, y, A.w, t, s, UP) + 3; });
        y += 2;
        y = textPanel(g, P, A.x, y, A.w, 'Check your answer', 'A smaller unit gives a bigger number. A bigger unit gives a smaller number. If both numbers got bigger, or both smaller, something is wrong.', DOWN) + 5;
        return 'Grade 6: common mistakes.';
      };
      S.bArea = (g, P, A) => {
        let y = head(g, P, A, 'Area and volume', 'Beyond: square and cubic units');
        const s = Math.min(60, A.w * 0.34), x0 = A.x + 4, n = 12;
        for (let i = 0; i <= n; i++) { g.line(x0 + i * s / n, y, x0 + i * s / n, y + s, { c: '#aed6f1', w: 0.2 }); g.line(x0, y + i * s / n, x0 + s, y + i * s / n, { c: '#aed6f1', w: 0.2 }); }
        g.rect(x0, y, s, s, { c: col(P, 'ft'), w: 0.6 });
        fitFree(g, '12 × 12', x0 + s / 2, y + s + 5, s, { size: 3.4, align: 'center', c: P.textCol });
        const x = x0 + s + 8, w = A.x + A.w - x;
        textPanel(g, P, x, y, w, 'Square units', I18N.T('A square foot is a square 1 foot on each side. It holds 12 rows of 12 square inches: 1 sq ft = 144 sq in, not 12. The same way, 1 sq yd = 3 × 3 = 9 sq ft.'), col(P, 'ft'));
        y += s + 10;
        y = textPanel(g, P, A.x, y, A.w, 'Cubic units', 'A cubic yard is a cube 1 yard on each side: 3 × 3 × 3 = 27 cubic feet. Garden soil and concrete are sold by the cubic yard.', col(P, 'yd')) + 4;
        y = textPanel(g, P, A.x, y, A.w, 'The acre', 'Farms and parks are measured in acres. An acre is 43,560 square feet, a bit smaller than a football field without its end zones. A square mile is 640 acres.', col(P, 'mi')) + 4;
        y = textPanel(g, P, A.x, y, A.w, 'Speed', 'Speed is a rate: miles per hour (mph). A car at 60 mph goes 60 miles in one hour, or 1 mile every minute.', col(P, 'in')) + 5;
        tryIt(g, P, A, y, (x2, y2, w2, h2) => blanks(g, P, x2, y2, w2, h2, ['2 sq ft = ___ sq in', '4 sq yd = ___ sq ft', '2 cu yd = ___ cu ft', '3 sq mi = ___ acres'].map(t => (lang() === 'es' ? t.replace(/sq (ft|in|yd|mi)/g, (a, b) => sym(b) + '²').replace(/cu (ft|yd)/g, (a, b) => sym(b) + '³') : t)), 2));
        return 'Beyond: area and volume.';
      };
      S.bKitchen = (g, P, A) => {
        let y = head(g, P, A, 'Kitchen units', 'Beyond: teaspoons, tablespoons and fluid ounces');
        const lh = 120, lw = A.w * 0.4;
        ladder(g, P, A.x, y + 2, lw, lh, ['c', 'floz', 'tbsp', 'tsp']);
        const x = A.x + lw + 6, w = A.w - lw - 6;
        let yy = textPanel(g, P, x, y, w, 'The small kitchen units', I18N.T('3 teaspoons make 1 tablespoon. 2 tablespoons make 1 fluid ounce, so 16 tablespoons make a cup. Recipes write them tsp and tbsp.'), col(P, 'tbsp')) + 4;
        yy = textPanel(g, P, x, yy, w, 'Level spoonfuls', 'Recipes mean a level spoon: fill it, then scrape off the top with the back of a knife.', col(P, 'tsp'));
        y = Math.max(yy, y + lh + 12) + 4;
        tryIt(g, P, A, y, (x2, y2, w2, h2) => blanks(g, P, x2, y2, w2, h2, [qty('2', 'tbsp') + ' = ___' + sym('tsp'), qty('1', 'c') + ' = ___' + sym('tbsp'), qty('4', 'floz') + ' = ___' + sym('tbsp'), qty('1/2', 'c') + ' = ___' + sym('tbsp'), qty('12', 'tsp') + ' = ___' + sym('tbsp'), qty('3', 'c') + ' = ___' + sym('floz')], 2));
        return 'Beyond: kitchen units.';
      };
      S.bHistory = (g, P, A) => {
        let y = head(g, P, A, 'Where the units came from', 'Beyond: a short history');
        [['Body measures', 'Long ago, people measured with their bodies. A foot was about the length of a grown-up\'s foot. A yard was said to be the distance from a king\'s nose to the tip of his fingers. An inch was the width of a thumb, or three grains of barley laid end to end.', 'in'],
          ['The mile', 'Roman soldiers counted a thousand double steps, "mille passus" in Latin. That is where the word mile comes from. In 1593, England fixed the mile at 5,280 feet.', 'mi'],
          ['The pound', 'The Romans had a weight called the libra. That is why a pound is written lb.', 'lb'],
          ['The gallon', 'There were once different gallons for wine, for ale and for grain. The United States kept the wine gallon, which is why its gallon is smaller than the old British one.', 'gal'],
          ['Everyone agrees', 'Different countries\' inches and pounds were once a little different. In 1959, the United States, Canada, the United Kingdom, Australia, New Zealand and South Africa agreed on one exact yard and one exact pound, so an inch is now the same everywhere.', 'yd']]
          .forEach(([t, s, u]) => { y = textPanel(g, P, A.x, y, A.w, t, s, col(P, u)) + 4; });
        return 'Beyond: history of the units.';
      };

      const SHEETS = [
        ['k', 'Kindergarten: long and short, heavy and light, full and empty'], ['g1', 'Grade 1: measuring with same-size units'],
        ['g2', 'Grade 2: inches, feet and yards'], ['ruler', 'Grades 2 to 6: reading an inch ruler'],
        ['g3mile', 'Grade 3: a mile is a long way'], ['g3wc', 'Grade 3: ounces, pounds, cups, pints, quarts and gallons'],
        ['g4ladder', 'Grade 4: the conversion ladders'], ['g4gallon', 'Grade 4: the gallon family'], ['g4tables', 'Grade 4: conversion tables and mixed units'],
        ['g5mixed', 'Grade 5: adding and subtracting mixed units'], ['g5steps', 'Grade 5: two steps on the ladder'],
        ['g6ratio', 'Grade 6: conversions as ratios'], ['g6mistakes', 'Grade 6: common mistakes and how to catch them'],
        ['bArea', 'Beyond: area, volume, the acre and speed'], ['bKitchen', 'Beyond: teaspoons and tablespoons'], ['bHistory', 'Beyond: where the units came from']];
      const DEN = [['2', 'Halves'], ['4', 'Quarters'], ['8', 'Eighths'], ['16', 'Sixteenths']];

      defTemplate(480, 'us-units-info', 'US customary units: info sheets (kindergarten to grade 6 and beyond)', CAT,
        'Posters and info sheets for the US customary units, one grade at a time: comparing in kindergarten, same-size units in grade 1, inches, feet and yards in grade 2, the ruler to the quarter inch, the mile as a long way, ounces, pounds, cups and gallons in grade 3, the conversion ladders, the gallon family and conversion tables in grade 4, mixed units with regrouping and two-step conversions in grade 5, and ratios and common mistakes in grade 6. Beyond grade 6: area and volume, kitchen units and a short history. No metric units: the metric system has its own templates.',
        [pSel('uSheet', 'Sheet', 'g4ladder', SHEETS), pSel('uDen', 'Ruler marks (reading the ruler)', '4', DEN), pBool('uColour', 'Colour (off: black and white)', true)],
        (g, P, A) => (S[P.uSheet] || S.g4ladder)(g, P, A));

      return { CAT, IN, U, SYM, sym, col, nameOf, LAD, SIZE, MEAS, measOf, grp, gcd, fr, qty, mtext, mwidth, ladder, inRuler, printCheck, lines, fact, lang };
    })();
