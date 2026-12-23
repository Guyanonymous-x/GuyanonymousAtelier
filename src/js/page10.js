    /* ---------------- V10: what every page can have: an instruction, a caption, a smallest text size ---------------- */
    // An instruction line for the older worksheets, by number. These also get the name, date and title line.
    const PAGE_HOW = {
      36: 'Point to each number and count aloud. Count forward, then backward.',
      37: 'Each box has the symbol and the atomic number of one element. Find the ones you know.',
      38: 'Write what is true of both in the part that overlaps. Write what is true of only one outside it.',
      40: 'Look at the weather at the same time each day. Write or draw what you see.',
      66: 'Write one event in each box. Then check that each event leads to the next.',
      67: 'Get to know your character. Answer as if you were asking them.',
      70: 'Write one syllable in each box. Read your poem aloud when it is done.',
      71: 'Write one moment of your story on each card. Cut the cards out and try them in a new order.',
      75: 'Draw one shot in each frame. Write what happens and what we hear beside it.',
      126: 'Put your events in order. Write the date under the line and the event above it.',
      132: 'Write your topic in the middle. Add one idea to each branch.',
      136: 'Write down each book when you finish it, and what you thought of it.',
      182: 'Draw your picture first. Then write about it on the lines.',
      190: 'Fill each step with an even grey, from the lightest to the darkest.',
      191: 'Paint each square with the mix of its row and its column.',
      195: 'Draw counters to show a number. How many more make ten?',
      196: 'Write one digit in each column. Read the whole number aloud.',
      197: 'Find one number at the side and one at the top. Their product is where the row and the column meet.',
      201: 'Go across first, then up or down. Mark each point and write its two numbers.',
      202: 'Each small slice is one percent. Colour the slices for each part and write its share.',
      203: 'Make one tally mark for each thing you count. Then draw a bar for each total.',
      205: 'Write one parent along the top and the other down the side. Fill each box with one letter from each.',
      206: 'Draw what you see in the circle. Write what it is and how many times larger it looks.',
      210: 'Find the moon on each clear evening. Shade the part that is dark.',
      220: 'Start at the top and go round. Write what happens in each part of the story.',
      268: 'Start at the dot. Trace each line slowly with your finger, then with a pencil.',
      270: 'Trace each shape. Say its name. Then draw one by yourself.',
      292: 'Draw two beans for the body and bend them. Add the head, arms and legs last.',
      293: 'Draw one long line for the whole action first. Keep your pencil moving.'
    };
    const PAGE_OWN_TITLE = new Set([136]); // these print their own title
    Object.keys(PAGE_HOW).forEach(n => { const t = TEMPLATES.find(x => x.n === +n); if (t) { t.how = PAGE_HOW[n]; t.page = Object.assign({ header: PAGE_OWN_TITLE.has(+n) ? 'nameDate' : 'full', pgLead: true }, t.page); } });
    // what a pattern is, from where and from when: one caption by number (about.js), each with its sources
    Object.keys(PAGE_ABOUT).forEach(n => { const t = TEMPLATES.find(x => x.n === +n); if (t && PAGE_ABOUT[n][0]) { t.about = PAGE_ABOUT[n][0]; t.page = Object.assign({ pgAbout: true }, t.page); } });

    // a sheet saved before V10 looks as it did: these lines came later
    function keepOldLook(id, vals) {
      const t = TEMPLATES.find(x => x.id === id), was = {}; if (!t) return vals;
      if (t.how) { was.header = 'none'; was.pgLead = false; }
      if (t.about) was.pgAbout = false;
      return Object.assign(was, vals);
    }

    // lines of text no wider than w, for the words as they are printed
    function wrapPage(str, size, w) {
      const out = ['']; TX(str).split(' ').forEach(word => { const next = (out[out.length - 1] + ' ' + word).trim(); if (out[out.length - 1] && pdfTextWidth(next) * size / 1000 > w) out.push(word); else out[out.length - 1] = next; });
      return out.map(s => I18N.mark(s));
    }
    // the instruction under the header; returns the height it takes
    function drawPageLead(g, P, A, tpl) {
      const size = 3.6, lines = wrapPage(tpl.how, size, A.w);
      g.layer('Instruction', () => lines.forEach((s, i) => g.text(s, A.x, A.y + 4 + i * 4.6, { size, c: P.textCol, free: true })));
      return lines.length * 4.6 + 2.6;
    }
    // the caption goes in the bottom margin; only what does not fit there is taken from the pattern. Returns [height taken, draw it]
    function pageCaption(g, P, A, tpl, H) {
      const size = 2.82, lines = wrapPage(tpl.about, size, A.w), need = lines.length * 3.5 + 1.2, room = Math.max(0, H - (A.y + A.h) - (P.footer ? 8 : 4)), take = Math.max(0, need - room), y = A.y + A.h - take + 3.6;
      return [take, () => g.layer('Caption', () => lines.forEach((s, i) => g.text(s, A.x + A.w / 2, y + i * 3.5, { size, align: 'center', c: P.textCol, free: true })))];
    }

    // ---- the smallest text size ----
    // A page is first drawn on a pen that only notes where its words and lines are. Words of one size then grow together,
    // as far as they can without touching other words, a line they did not touch before, or the edge of the page.
    const PT = 0.3528;
    function wordBox(x, y, wide, size, align, base) {
      const x0 = align === 'center' ? x - wide / 2 : align === 'right' || align === 'end' ? x - wide : x, up = base === 'middle' ? 0.38 : base === 'top' || base === 'hanging' ? 0.02 : base === 'bottom' ? 0.95 : 0.74, down = base === 'middle' ? 0.38 : base === 'top' || base === 'hanging' ? 0.92 : base === 'bottom' ? 0 : 0.2;
      return [x0, y - up * size, x0 + wide, y + down * size];
    }
    function notingPen(notes) {
      let m = [1, 0, 0, 1, 0, 0], path = [], at = null; const kept = [], set = {};
      const on = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], by = q => { m = [m[0] * q[0] + m[2] * q[1], m[1] * q[0] + m[3] * q[1], m[0] * q[2] + m[2] * q[3], m[1] * q[2] + m[3] * q[3], m[0] * q[4] + m[2] * q[5] + m[4], m[1] * q[4] + m[3] * q[5] + m[5]]; };
      const to = (x, y) => { const p = on(x, y); if (at) path.push([at[0], at[1], p[0], p[1]]); at = p; }, box = (x, y, w, h) => { at = on(x, y); const from = at; to(x + w, y); to(x + w, y + h); to(x, y + h); path.push([at[0], at[1], from[0], from[1]]); };
      const round = (x, y, rx, ry, turn, a0, a1, back) => { let d = a1 - a0; if (back && d > 0) d -= 2 * Math.PI; if (!back && d < 0) d += 2 * Math.PI; const steps = Math.max(4, Math.ceil(Math.abs(d) * 3)); for (let i = 0; i <= steps; i++) { const a = a0 + d * i / steps, u = rx * Math.cos(a), v = ry * Math.sin(a); to(x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)); } };
      const done = () => { if (notes.lines.length < 60000) for (const s of path) notes.lines.push(s); };
      const own = {
        save() { kept.push([m, Object.assign({}, set)]); }, restore() { const k = kept.pop(); if (k) { m = k[0]; Object.assign(set, k[1]); } },
        translate(x, y) { by([1, 0, 0, 1, x, y]); }, scale(x, y) { by([x, 0, 0, y == null ? x : y, 0, 0]); }, rotate(a) { by([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); }, transform(...q) { by(q); }, setTransform(...q) { m = q; },
        beginPath() { path = []; at = null; }, moveTo(x, y) { at = on(x, y); }, lineTo: to, closePath() {}, rect: box, arc(x, y, r, a0, a1, back) { round(x, y, r, r, 0, a0, a1, back); }, ellipse(x, y, rx, ry, turn, a0, a1, back) { round(x, y, rx, ry, turn, a0, a1, back); },
        bezierCurveTo(a, b, c, d, x, y) { to((a + c) / 2, (b + d) / 2); to(x, y); }, quadraticCurveTo(a, b, x, y) { to((a + x) / 2, (b + y) / 2); to(x, y); },
        stroke: done, fill: done, fillRect(x, y, w, h) { path = []; box(x, y, w, h); done(); path = []; },
        measureText(s) { return { width: pdfTextWidth(String(s)) * (parseFloat(/([\d.]+)px/.exec(set.font || '')?.[1]) || 3) / 1000 }; },
        fillText(s, x, y) {
          const size = parseFloat(/([\d.]+)px/.exec(set.font || '')?.[1]) || 3, tag = notes.tag, wide = pdfTextWidth(String(s)) * size / 1000 * (/bold/.test(set.font || '') ? 1.07 : 1); if (tag != null && notes.words[tag]) return;
          const M = m, w = { size: size * Math.hypot(M[0], M[1]), bold: /bold/.test(set.font || ''), at: f => { const b = wordBox(x, y, wide * f, size * f, set.textAlign, set.textBaseline), c = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(p => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]]), xs = c.map(p => p[0]), ys = c.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; } };
          if (tag != null) notes.words[tag] = w; else notes.others.push(w);
        }
      };
      return new Proxy(set, { get: (o, k) => (k in own ? own[k] : k in o ? o[k] : k === 'beginLayer' || k === 'endLayer' ? undefined : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
    }
    const crosses = (s, b) => { // does a line go through a box
      let t0 = 0, t1 = 1; const dx = s[2] - s[0], dy = s[3] - s[1];
      for (const [p, q] of [[-dx, s[0] - b[0]], [dx, b[2] - s[0]], [-dy, s[1] - b[1]], [dy, b[3] - s[1]]]) { if (!p) { if (q < 0) return false; continue; } const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); if (t0 > t1) return false; }
      return true;
    };
    let GROWN = null;
    // for one page: how much each of its words grows, in the order they are drawn, and how many stay smaller than asked
    function growWords(key, W, H, least, draw) {
      if (GROWN && GROWN.key === key) return GROWN;
      const notes = { words: [], others: [], lines: [], tag: null, n: 0 }; draw(notingPen(notes), notes);
      const CELL = 12, grid = new Map(), cellsOf = (b, f) => { for (let i = Math.floor(b[0] / CELL); i <= Math.floor(b[2] / CELL); i++) for (let j = Math.floor(b[1] / CELL); j <= Math.floor(b[3] / CELL); j++) f(i * 1000 + j); };
      const put = (b, x) => cellsOf(b, c => { let a = grid.get(c); if (!a) grid.set(c, a = { lines: [], words: [] }); a[x.at ? 'words' : 'lines'].push(x); });
      notes.lines.forEach(s => put([Math.min(s[0], s[2]), Math.min(s[1], s[3]), Math.max(s[0], s[2]), Math.max(s[1], s[3])], s));
      const all = notes.words.filter(Boolean); all.forEach(w => { w.f = 1; }); notes.others.forEach(w => { w.f = 1; });
      const same = new Map(); all.forEach(w => { if (w.size < least - 0.01) { const k = w.size.toFixed(2) + w.bold; if (!same.has(k)) same.set(k, []); same.get(k).push(w); } });
      const near = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], inner = (b, d) => [b[0] + d, b[1] + d, b[2] - d, b[3] - d];
      all.concat(notes.others).forEach(w => { const b = w.at(w.size < least ? least / w.size : 1); put(b, w); w.was = inner(w.at(1), 0.05); });
      const fits = (w, f, mine) => {
        const b = w.at(f), was = w.was, tight = inner(b, 0.12); if ((b[0] < 2 && was[0] >= 2) || (b[1] < 2 && was[1] >= 2) || (b[2] > W - 2 && was[2] <= W - 2) || (b[3] > H - 2 && was[3] <= H - 2)) return false; let ok = true;
        cellsOf(b, c => { const a = grid.get(c); if (!ok || !a) return; for (const o of a.words) if (o !== w && near(b, o.at(mine.has(o) ? f : o.f)) && !near(was, o.was)) { ok = false; return; } for (const s of a.lines) if (crosses(s, tight) && !crosses(s, was)) { ok = false; return; } });
        return ok;
      };
      [...same.values()].sort((a, b) => b[0].size - a[0].size).forEach(list => { const mine = new Set(list), want = least / list[0].size; for (let f = want; f > 1.02; f = 1 + (f - 1) * 0.75 - 0.005) if (list.every(w => fits(w, f, mine))) { list.forEach(w => { w.f = f; }); break; } });
      return (GROWN = { key, by: notes.words.map(w => (w ? w.f : 1)), left: all.filter(w => w.size * w.f < least - 0.05).length });
    }
    // the choice is kept for the whole program, not for one sheet
    const LEAST_KEY = 'atelier-smallest-text', LEAST = COMMON_PARAMS.find(p => p.k === 'least');
    try { const v = localStorage.getItem(LEAST_KEY); if (LEAST.options.some(o => o[0] === v)) LEAST.def = v; } catch (e) { /* as designed */ }
    function setLeast(v) { LEAST.def = v; GROWN = null; try { localStorage.setItem(LEAST_KEY, v); } catch (e) { /* for this visit */ } }
