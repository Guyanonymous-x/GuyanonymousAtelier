    /**
     * V7: US customary practice sheets (481) and hands-on printables (482), and the Spanish copies of 480 to 482
     * (483 to 485; Dave, 17 December 2026: "Approve; add Spanish"). The English sheets always draw in English, the
     * Spanish copies in Spanish, whatever language the app is in, as for the other one-language templates.
     * Every practice sheet is seeded, so the same settings always make the same sheet, and it can add an answer key.
     */
    (() => {
      const M = METRIC, X = USCUST, { tw, para, fit, fitFree, head, tint, UP, DOWN } = M;
      const { IN, U, sym, col, LAD, SIZE, grp, fr, qty, mtext, mwidth, ladder, inRuler, printCheck, lines, lang } = X;
      const KEYC = '#c0392b';
      const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
      const pick = (r, a) => a[Math.floor(r() * a.length)];
      const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

      // what each grade works with (biggest unit first), the ruler marks, how it converts, and how many rungs at once
      const GRADES = {
        2: { len: ['yd', 'ft', 'in'], wt: [], cap: [], den: 1, conv: 'facts', steps: 1 },
        3: { len: ['yd', 'ft', 'in'], wt: ['lb', 'oz'], cap: ['gal', 'qt', 'pt', 'c'], den: 4, conv: 'facts', steps: 1 },
        4: { len: ['mi', 'yd', 'ft', 'in'], wt: ['ton', 'lb', 'oz'], cap: ['gal', 'qt', 'pt', 'c'], den: 8, conv: 'down', steps: 2 },
        5: { len: ['mi', 'yd', 'ft', 'in'], wt: ['ton', 'lb', 'oz'], cap: ['gal', 'qt', 'pt', 'c', 'floz'], den: 8, conv: 'both', steps: 2 },
        6: { len: ['mi', 'yd', 'ft', 'in'], wt: ['ton', 'lb', 'oz'], cap: ['gal', 'qt', 'pt', 'c', 'floz'], den: 16, conv: 'both', steps: 4 }
      };
      const measures = (G, P) => { const all = P.uMeas === 'all' ? ['len', 'wt', 'cap'] : [P.uMeas]; const ok = all.filter(m => G[m].length >= 2); return ok.length ? ok : ['len']; };
      const f = (a, b) => Math.round(SIZE[a] / SIZE[b]);
      // a bigger unit a and a smaller unit b, at most G.steps rungs apart (no miles in inches before grade 6)
      function pair(r, G, m) {
        const set = G[m];
        for (let t = 0; t < 60; t++) {
          const i = ri(r, 0, set.length - 2), j = ri(r, i + 1, Math.min(set.length - 1, i + G.steps)), a = set[i], b = set[j];
          if (a === 'mi' && b === 'in' && G !== GRADES[6]) continue;
          if (a === 'ton' && b === 'oz' && G !== GRADES[6]) continue;
          return [a, b];
        }
        return [set[0], set[1]];
      }
      const small = (r, a) => (a === 'mi' || a === 'ton' ? ri(r, 1, 3) : a === 'gal' || a === 'yd' ? ri(r, 1, 9) : ri(r, 2, 12));

      // ---- problems: lists of segments: plain words (translated), {f: text drawn as it is}, {b: answer} (a blank),
      // {c: answer} (a circle for <, > or =), {opts: [...], ans: k} (choices to circle) ----
      const K = {};
      const FACTS = [['ft', 'in'], ['yd', 'ft'], ['yd', 'in']], facts = G => (G === GRADES[2] ? FACTS.slice(0, 2) : FACTS);   // 36 in = 1 yd from grade 3
      K.convert = (r, G, P) => {
        if (G.conv === 'facts') {
          const [a, b] = pick(r, facts(G)), n = ri(r, 1, 3);
          return r() < 0.6 ? [{ f: qty(String(n), a) + ' =' }, { b: grp(n * f(a, b)) }, { f: sym(b) }] : [{ f: qty(grp(n * f(a, b)), b) + ' =' }, { b: String(n) }, { f: sym(a) }];
        }
        const m = pick(r, measures(G, P)), [a, b] = pair(r, G, m), k = f(a, b), n = small(r, a);
        const dir = G.conv === 'down' || P.uDir === 'down' ? 'down' : P.uDir === 'up' ? 'up' : r() < 0.5 ? 'down' : 'up';
        if (dir === 'down') {
          if (G === GRADES[6] && k <= 16 && r() < 0.3) { const h = pick(r, [2, 4].filter(d => k % d === 0)) || 2; return [{ f: qty(fr(n * h + 1, h), a) + ' =' }, { b: grp((n * h + 1) * k / h) }, { f: sym(b) }]; }
          return [{ f: qty(String(n), a) + ' =' }, { b: grp(n * k) }, { f: sym(b) }];
        }
        const form = k > 16 || k === 2 ? 0 : ri(r, 0, 2);
        if (form === 0) return [{ f: qty(grp(n * k), b) + ' =' }, { b: String(n) }, { f: sym(a) }];
        const rem = ri(r, 1, k - 1), v = n * k + rem;
        if (form === 1) return [{ f: qty(grp(v), b) + ' =' }, { b: String(n) }, { f: sym(a) }, { b: String(rem) }, { f: sym(b) }];
        const d = pick(r, [2, 3, 4].filter(x => k % x === 0)) || 2, v2 = n * k + k / d * ri(r, 1, d - 1);
        return [{ f: qty(grp(v2), b) + ' =' }, { b: fr(v2, k) }, { f: sym(a) }];
      };
      const val = (n, u) => n * SIZE[u];
      K.compare = (r, G, P) => {
        let a, b, n, n2;
        if (G.conv === 'facts') { [a, b] = pick(r, facts(G)); n = ri(r, 1, 2); n2 = n * f(a, b) + pick(r, [-2, -1, 0, 0, 1, 3]); }
        else { const m = pick(r, measures(G, P)); [a, b] = pair(r, G, m); n = small(r, a); n2 = Math.max(1, n * f(a, b) + pick(r, [-f(a, b), -1, 0, 0, 1, Math.ceil(f(a, b) / 2)])); }
        const v1 = val(n, a), v2 = val(n2, b), ans = v1 === v2 ? '=' : v1 > v2 ? '>' : '<';
        return r() < 0.5 ? [{ f: qty(grp(n), a) }, { c: ans }, { f: qty(grp(n2), b) }] : [{ f: qty(grp(n2), b) }, { c: ans === '=' ? '=' : ans === '>' ? '<' : '>' }, { f: qty(grp(n), a) }];
      };
      K.order = (r, G, P) => {
        const m = pick(r, measures(G, P)), set = G[m].filter(u => u !== 'mi' && u !== 'ton'), lo = set[set.length - 1], items = [], seen = new Set();
        for (let t = 0; items.length < 4 && t < 80; t++) {
          const u = pick(r, set), n = u === lo ? ri(r, 2, f(set[set.length - 2], lo) * 3) : ri(r, 1, 4), v = val(n, u);
          if (seen.has(v)) continue; seen.add(v); items.push({ v, s: qty(grp(n), u) });
        }
        const sorted = items.slice().sort((x, y) => x.v - y.v);
        return [{ f: items.map(x => x.s).join(';   ') }, { b: sorted.map(x => x.s).join(' < '), long: true }];
      };
      const MIXED = [['ft', 'in', 'len'], ['yd', 'ft', 'len'], ['lb', 'oz', 'wt'], ['gal', 'qt', 'cap'], ['qt', 'pt', 'cap'], ['c', 'floz', 'cap']];
      const mixedPairs = (G, P) => { const ms = measures(G, P), l = MIXED.filter(([a, b, m]) => ms.includes(m) && G[m].includes(a) && G[m].includes(b)); return l.length ? l : [MIXED[0]]; };
      K.mixed = (r, G, P) => {
        if (G.conv === 'facts') return K.convert(r, G, P);
        const [a, b] = pick(r, mixedPairs(G, P)), k = f(a, b), n = ri(r, 1, 9), rem = ri(r, 1, k - 1), tot = n * k + rem;
        if (G.conv === 'down' || r() < 0.5) return [{ f: qty(String(n), a) + ' ' + qty(String(rem), b) + ' =' }, { b: grp(tot) }, { f: sym(b) }];
        return [{ f: qty(grp(tot), b) + ' =' }, { b: String(n) }, { f: sym(a) }, { b: String(rem) }, { f: sym(b) }];
      };
      K.addsub = (r, G, P, g, tries) => {
        if (G.conv !== 'both') return K.mixed(r, G, P);
        const [a, b] = pick(r, mixedPairs(G, P)), k = f(a, b);
        let x1 = ri(r, 1, 6), y1 = ri(r, 1, k - 1), x2 = ri(r, 1, 5), y2 = ri(r, 1, k - 1), op = r() < 0.5 ? '+' : '−';
        if (op === '−') { if (x1 * k + y1 <= x2 * k + y2) { [x1, x2] = [x2 + x1, x1]; } if (x1 * k + y1 <= x2 * k + y2) x1 = x2 + 1; }
        const t = op === '+' ? x1 * k + y1 + x2 * k + y2 : x1 * k + y1 - (x2 * k + y2);
        if ((t % k === 0 || t < k) && (tries || 0) < 40) return K.addsub(r, G, P, g, (tries || 0) + 1);
        return [{ f: qty(String(x1), a) + ' ' + qty(String(y1), b) + ' ' + op + ' ' + qty(String(x2), a) + ' ' + qty(String(y2), b) + ' =' }, { b: String(Math.floor(t / k)) }, { f: sym(a) }, { b: String(t % k) }, { f: sym(b) }];
      };
      // things to measure: words, measure, best unit, a typical size in that unit, lowest grade
      const THINGS = [
        ['the length of a pencil', 'len', 'in', 7, 2], ['the height of a door', 'len', 'ft', 7, 2], ['the length of a football field', 'len', 'yd', 100, 2],
        ['the distance between two cities', 'len', 'mi', 50, 3], ['the length of your thumb', 'len', 'in', 2, 2], ['the length of a classroom', 'len', 'ft', 30, 2],
        ['the length of a swimming pool', 'len', 'yd', 25, 2], ['a long bike ride', 'len', 'mi', 10, 3], ['the width of a book', 'len', 'in', 9, 2],
        ['the height of a giraffe', 'len', 'ft', 18, 2], ['the length of a school bus', 'len', 'ft', 40, 2], ['the length of a crayon', 'len', 'in', 4, 2],
        ['a hike in the mountains', 'len', 'mi', 8, 3], ['the length of a hallway', 'len', 'yd', 40, 2],
        ['the weight of an apple', 'wt', 'oz', 6, 3], ['the weight of a dog', 'wt', 'lb', 40, 3], ['the weight of a letter', 'wt', 'oz', 1, 3],
        ['the weight of a bag of potatoes', 'wt', 'lb', 10, 3], ['the weight of a car', 'wt', 'ton', 2, 4], ['the weight of a slice of bread', 'wt', 'oz', 1, 3],
        ['the weight of a bicycle', 'wt', 'lb', 30, 3], ['the weight of a newborn baby', 'wt', 'lb', 7, 3], ['the weight of an elephant', 'wt', 'ton', 6, 4],
        ['what a bathtub holds', 'cap', 'gal', 40, 3], ['what a glass of milk holds', 'cap', 'c', 1, 3], ['what a juice box holds', 'cap', 'floz', 6, 5],
        ['what a bucket holds', 'cap', 'gal', 3, 3], ['what a car\'s gas tank holds', 'cap', 'gal', 15, 3], ['what a soup bowl holds', 'cap', 'c', 2, 3],
        ['what a small tub of ice cream holds', 'cap', 'pt', 1, 3], ['what a pitcher holds', 'cap', 'qt', 2, 3], ['what a fish tank holds', 'cap', 'gal', 20, 3]];
      function thing(r, G, P, g) {
        const ms = measures(G, P).concat(g >= 3 && P.uMeas === 'all' ? [] : []), list = THINGS.filter(t => t[4] <= g && (P.uMeas === 'all' ? G[t[1]].length : ms.includes(t[1])) && G[t[1]].includes(t[2]));
        return list.length ? pick(r, list) : THINGS[0];
      }
      // the right unit and up to two others at least 4 times bigger or smaller, so only one answer makes sense
      function options(G, m, u) {
        const far = G[m].filter(x => x !== u && (SIZE[x] / SIZE[u] >= 4 || SIZE[u] / SIZE[x] >= 4)).sort((a, b) => Math.abs(Math.log(SIZE[a] / SIZE[u])) - Math.abs(Math.log(SIZE[b] / SIZE[u])));
        return far.slice(0, 2).concat(u).sort((a, b) => SIZE[b] - SIZE[a]);
      }
      K.choose = (r, G, P, g) => { const [t, m, u] = thing(r, G, P, g), o = options(G, m, u); return [t, { opts: o.map(sym), ans: o.indexOf(u) }]; };
      K.estimate = (r, G, P, g) => { const [t, m, u, n] = thing(r, G, P, g), o = options(G, m, u); return [t, { opts: o.map(x => qty(grp(n), x)), ans: o.indexOf(u) }]; };

      const NAMES = ['Mia', 'Liam', 'Aiyana', 'Noah', 'Priya', 'Mateo', 'Zoe', 'Kai', 'Amara', 'Lucas', 'Sofia', 'Ethan'];
      I18N.keep(NAMES);
      // [measure, lowest grade, text, make(r) -> {args, ans}]: {2} is a name, the others are quantities drawn as they are
      const WORD = [
        ['len', 2, '{2}\'s pencil is {1} long. A crayon is {3} long. How much longer is the pencil?', r => { const a = ri(r, 6, 9), b = ri(r, 2, 5); return { args: [qty(String(a), 'in'), null, qty(String(b), 'in')], ans: qty(String(a - b), 'in') }; }],
        ['len', 2, '{2} jumps {1}, then {3}. How far is that altogether?', r => { const a = ri(r, 3, 8), b = ri(r, 2, 9); return { args: [qty(String(a), 'ft'), null, qty(String(b), 'ft')], ans: qty(String(a + b), 'ft') }; }],
        ['wt', 3, 'A bag of apples weighs {1}. A bag of pears weighs {3}. How much do they weigh together?', r => { const a = ri(r, 2, 6), b = ri(r, 1, 5); return { args: [qty(String(a), 'lb'), null, qty(String(b), 'lb')], ans: qty(String(a + b), 'lb') }; }],
        ['cap', 3, 'A jug holds {1} of lemonade. {2} pours out {3}. How much is left?', r => { const a = ri(r, 6, 12), b = ri(r, 1, 5); return { args: [qty(String(a), 'c'), null, qty(String(b), 'c')], ans: qty(String(a - b), 'c') }; }],
        ['len', 4, 'A ribbon is {1} long. {2} cuts off {3}. How much ribbon is left, in inches?', r => { const t = ri(r, 2, 5), c = ri(r, 3, 20); return { args: [qty(String(t), 'ft'), null, qty(String(c), 'in')], ans: qty(String(t * 12 - c), 'in') }; }],
        ['len', 4, '{2} has a board {1} long and cuts it into {3} equal pieces. How long is each piece, in inches?', r => { const L = ri(r, 1, 3), k = pick(r, [2, 3, 4, 6]); return { args: [qty(String(L), 'yd'), null, String(k)], ans: qty(String(L * 36 / k), 'in') }; }],
        ['wt', 4, 'A puppy weighs {1}. A month later it has gained {3}. How much does it weigh now, in ounces?', r => { const a = ri(r, 2, 6), c = ri(r, 3, 15); return { args: [qty(String(a), 'lb'), null, qty(String(c), 'oz')], ans: qty(String(a * 16 + c), 'oz') }; }],
        ['wt', 4, 'A truck carries {1} of gravel. How many pounds is that?', r => { const a = ri(r, 2, 6); return { args: [qty(String(a), 'ton')], ans: qty(grp(a * 2000), 'lb') }; }],
        ['cap', 4, 'A pot holds {1} of soup. How many {3} bowls can {2} fill?', r => { const a = ri(r, 2, 5); return { args: [qty(String(a), 'qt'), null, qty('1', 'c')], ans: String(a * 4) }; }],
        ['cap', 4, '{2} drinks {1} of milk each day. How many days does {3} of milk last?', r => { const [d, u] = pick(r, [[8, 'c'], [8, 'pt'], [4, 'qt']]), n = ri(r, 1, 2); return { args: [qty(u === 'c' ? '2' : '1', u), null, qty(String(n), 'gal')], ans: String(n * d) }; }],
        ['cap', 4, 'A recipe needs {1} of juice. {2} has {3}. How much more juice is needed, in cups?', r => { const a = ri(r, 2, 3), b = ri(r, 1, 7); return { args: [qty(String(a), 'qt'), null, qty(String(b), 'c')], ans: qty(String(a * 4 - b), 'c') }; }],
        ['len', 5, 'One lap of the track is {1}. {2} runs {3} laps. How far is that, in miles?', r => { const n = ri(r, 3, 10); return { args: [qty('1/4', 'mi'), null, String(n)], ans: qty(fr(n, 4), 'mi') }; }],
        ['len', 5, '{2} is {1} tall. {2}\'s little brother is {3} shorter. How tall is the brother?', r => { const a = 4, b = ri(r, 1, 6), c = ri(r, b + 2, 11); return { args: [qty(String(a), 'ft') + ' ' + qty(String(b), 'in'), null, qty(String(c), 'in')], ans: qty('3', 'ft') + ' ' + qty(String(12 + b - c), 'in') }; }],
        ['cap', 5, 'A fish tank holds {1}. {2} fills it with a {3} jug. How many jugs does it take?', r => { const n = ri(r, 3, 8); return { args: [qty(String(n), 'gal'), null, qty('2', 'qt')], ans: String(n * 2) }; }],
        ['wt', 5, '{2} has {1} of clay and makes {3} equal pots. How much clay is in each pot, in ounces?', r => { const k = pick(r, [2, 4, 8]), n = ri(r, 1, 3); return { args: [qty(String(n), 'lb'), null, String(k)], ans: qty(String(n * 16 / k), 'oz') }; }],
        ['len', 6, 'A car goes {1} in one hour. At the same speed, how far does it go in {3} hours?', r => { const s = pick(r, [40, 45, 50, 55, 60]), h = pick(r, [2, 3, 1.5]); return { args: [qty(String(s), 'mi'), null, h === 1.5 ? '1 1/2' : String(h)], ans: qty(fr(s * h * 2, 2), 'mi') }; }],
        ['len', 6, '{2} needs {1} of fence. The fence is sold by the yard. How many yards should {2} buy?', r => { const n = ri(r, 10, 40); return { args: [qty(String(n), 'ft')], ans: qty(String(Math.ceil(n / 3)), 'yd') }; }]];

      /* ---------- drawing ---------- */
      const FS = 4;
      function drawSegs(g, P, segs, x, y, w, key) {
        let cx = x;
        // the width the answer choices take, so a long item can use the rest of the line
        const optW = o => o.reduce((a, t) => a + mwidth(t, FS) + 8, 0) - 8;
        segs.forEach((s, i) => {
          if (typeof s === 'string') {
            // measured in the language it is drawn in, so a longer translation is not squeezed to the English width
            const nx = segs[i + 1], room = nx && nx.opts ? w - optW(nx.opts) - 6 : w * 0.55, t = TX(s);
            const sz = Math.min(FS * 0.9, FS * 0.9 * room / Math.max(1, g.textWidth(t, FS * 0.9))); g.text(t, cx, y, { size: sz, c: P.textCol, free: true }); cx += g.textWidth(t, sz) + 2.5;
          }
          else if (s.f != null) { cx += mtext(g, s.f, cx, y, FS, { c: P.textCol }) + 2; }
          else if (s.b != null) {
            const bw = s.long ? Math.max(30, x + w - cx - 1) : Math.max(16, Math.min(30, mwidth(s.b, FS) + 8));
            g.line(cx, y + 0.8, cx + bw, y + 0.8, { c: P.ink, w: 0.25 });
            if (key) { const sz = Math.min(FS, FS * (bw - 1) / Math.max(1, mwidth(s.b, FS))); mtext(g, s.b, cx + bw / 2, y - 0.4, sz, { bold: true, align: 'center', c: KEYC }); }
            cx += bw + 2;
          } else if (s.c != null) {
            g.circle(cx + 4, y - 1.4, 3.6, { c: P.ink, w: 0.3 });
            if (key) g.text(s.c, cx + 4, y, { size: FS + 0.4, bold: true, align: 'center', c: KEYC, free: true });
            cx += 10;
          } else if (s.opts) {
            cx = Math.max(cx + 5, Math.min(x + w * 0.5, x + w - optW(s.opts)));
            s.opts.forEach((o, k) => {
              const ow = mwidth(o, FS);
              if (key && k === s.ans) g.ellipse(cx + ow / 2, y - 1.3, ow / 2 + 2.2, 3.6, 0, { c: KEYC, w: 0.5 });
              mtext(g, o, cx, y, FS, { c: P.textCol }); cx += ow + 8;
            });
          }
        });
        return cx - x;
      }
      // the facts for the measures on the sheet, in one line each
      function factLine(g, P, G, ms, x, y, w) {
        ms.forEach((m, k) => {
          const set = G[m].slice().reverse(), parts = [];
          for (let i = 1; i < set.length; i++) parts.push(qty(grp(f(set[i], set[i - 1])), set[i - 1]) + ' = ' + qty('1', set[i]));
          if (set.includes('mi')) parts.push(qty('5,280', 'ft') + ' = ' + qty('1', 'mi'));
          const s = parts.join('    '), size = Math.min(3.6, w / Math.max(1, mwidth(s, 1)));
          g.rect(x, y + k * 7, w, 6.4, null, tint(col(P, set[set.length - 1]), 0.9));
          mtext(g, s, x + w / 2, y + k * 7 + 4.6, size, { align: 'center', c: P.textCol });
        });
        return ms.length * 7 + 2;
      }
      function tables(g, P, B, r, G, key) {
        const ms = measures(G, P), list = [];
        for (let t = 0; list.length < 4 && t < 40; t++) { const m = pick(r, ms), [a, b] = G.conv === 'facts' ? pick(r, facts(G)) : pair(r, G, m); if (!list.some(p => p[0] === a && p[1] === b)) list.push([a, b]); }
        const gap = 5, w = (B.w - gap) / 2, h = Math.min(80, (B.h - gap) / 2);
        list.forEach(([a, b], k) => {
          const x = B.x + (k % 2) * (w + gap), y = B.y + Math.floor(k / 2) * (h + gap), n = 6, rh = (h - 8) / n;
          g.rect(x, y, w, 8, null, '#e8ecef'); g.rect(x, y, w, h, { c: '#999999', w: 0.25 }); g.line(x + w / 2, y, x + w / 2, y + h, { c: '#bbbbbb', w: 0.2 });
          g.text(sym(a), x + w / 4, y + 5.6, { size: 3.8, bold: true, align: 'center', c: col(P, a), free: true }); g.text(sym(b), x + w * 0.75, y + 5.6, { size: 3.8, bold: true, align: 'center', c: col(P, b), free: true });
          const start = ri(r, 1, 3), step = pick(r, [1, 1, 2]);
          for (let i = 0; i < n; i++) {
            const v = start + i * step, yy = y + 8 + i * rh + rh * 0.68, hide = i === 0 ? 'none' : G.conv === 'down' || G.conv === 'facts' ? (r() < 0.75 ? 'b' : 'a') : (r() < 0.5 ? 'b' : 'a');
            g.line(x, y + 8 + (i + 1) * rh, x + w, y + 8 + (i + 1) * rh, { c: '#dddddd', w: 0.2 });
            [[String(v), 'a', w / 4], [grp(v * f(a, b)), 'b', w * 0.75]].forEach(([t, side, dx]) => {
              if (hide !== side) g.text(t, x + dx, yy, { size: 3.8, align: 'center', c: P.textCol, free: true });
              else if (key) g.text(t, x + dx, yy, { size: 3.8, bold: true, align: 'center', c: KEYC, free: true });
            });
          }
        });
        return I18N.T('{1} conversion tables.', list.length);
      }
      function ladders(g, P, B, r, G, key) {
        const ms = measures(G, P), n = ms.length, gap = 6, w = (B.w - gap * (n - 1)) / n, h = Math.min(150, B.h - 16);
        ms.forEach((m, k) => {
          const units = G[m], x = B.x + k * (w + gap);
          fit(g, X.MEAS[m], x + w / 2, B.y + 4, w, { size: 4.2, bold: true, align: 'center', c: P.textCol });
          ladder(g, P, x, B.y + 9, w, h, units, { key, legend: n === 1, hide: (i, what) => (what === 'factor' ? r() < 0.75 : r() < 0.35) });
        });
        return 'Ladders to fill in.';
      }
      function measureLines(g, P, B, r, G, key) {
        const den = G.den, max = Math.max(2, Math.floor((B.w - 50) / IN)), n = Math.min(P.uCount, 10, Math.floor((B.h - 14) / 13)), out = [];
        for (let i = 0; i < n; i++) out.push(den * ri(r, 1, max - 1) + (den > 1 ? ri(r, 0, den - 1) : 0));
        fit(g, den === 1 ? 'Measure to the nearest inch.' : I18N.T('Measure to the nearest {1} inch.', den === 4 ? 'quarter' : den === 8 ? 'eighth' : den === 16 ? 'sixteenth' : 'half'), B.x, B.y + 2, B.w, { size: 3.4, c: P.textCol });
        lines(g, P, B.x, B.y + 5, B.w, B.h - 18, out, den, key);
        printCheck(g, P, B.x, B.y + B.h - 5, B.w);
        return I18N.T('{1} lines to measure.', n);
      }
      // a line plot: the data, a number line marked in 1/den inch, the Xs on the key
      const PLOTS = ['The lengths of {1} crayons, in inches:', 'The lengths of {1} leaves, in inches:', 'The lengths of {1} pencils, in inches:', 'The heights of {1} seedlings, in inches:', 'The lengths of {1} shells, in inches:'];
      function linePlots(g, P, B, r, G, key) {
        const den = Math.min(8, Math.max(2, G.den)), span = den === 8 ? 1 : 2, h = (B.h - 6) / 2;
        [0, 1].forEach(k => {
          const y = B.y + k * (h + 6), n = ri(r, 9, 12), lo = ri(r, 1, 4) * den, vals = [];
          for (let i = 0; i < n; i++) vals.push(lo + ri(r, 0, span * den));
          para(g, I18N.T(pick(r, PLOTS), n), B.x, y + 4, B.w, { size: 3.6, bold: true, c: P.textCol });
          let cx = B.x; vals.forEach((v, i) => { cx += mtext(g, fr(v, den) + (i < n - 1 ? ',' : ''), cx, y + 13, 4, { c: P.textCol }) + 3; });
          const ly = y + h - 30, x0 = B.x + 10, L = B.w - 20, steps = span * den;
          g.line(x0 - 4, ly, x0 + L + 4, ly, { c: P.ink, w: 0.4 });
          for (let i = 0; i <= steps; i++) {
            const xx = x0 + i * L / steps; g.line(xx, ly - 1.8, xx, ly + 1.8, { c: P.ink, w: 0.3 });
            mtext(g, fr(lo + i, den), xx, ly + 7, 3.4, { align: 'center', c: P.textCol });
            if (key) { const c = vals.filter(v => v === lo + i).length; for (let j = 0; j < c; j++) g.text('×', xx, ly - 3 - j * 4.6, { size: 5, bold: true, align: 'center', c: KEYC, free: true }); }
          }
          const ay = y + h - 8, mx = Math.max(...vals), mn = Math.min(...vals);
          fit(g, 'How much longer is the longest than the shortest?', B.x, ay, B.w * 0.68, { size: 3.4, c: P.textCol });
          g.line(B.x + B.w * 0.7, ay + 0.8, B.x + B.w - 8, ay + 0.8, { c: P.ink, w: 0.25 }); g.text(sym('in'), B.x + B.w - 6.5, ay, { size: 3.6, c: P.textCol, free: true });
          if (key) mtext(g, fr(mx - mn, den), B.x + B.w * 0.85 - 4, ay - 0.5, 4, { align: 'center', bold: true, c: KEYC });
        });
        return 'Two line plots to make.';
      }

      const KIND_OPTS = [['convert', 'Convert (fill in the blank)'], ['compare', 'Compare with <, > or ='], ['order', 'Order from smallest to largest'],
        ['mixed', 'Mixed units (4 ft 3 in)'], ['addsub', 'Add and subtract mixed units'], ['choose', 'Choose the best unit'], ['estimate', 'Which measurement makes sense?'],
        ['table', 'Conversion tables to complete'], ['ladder', 'Fill in the ladders'], ['measure', 'Measure the lines (real size)'], ['lineplot', 'Line plots with fractions'],
        ['word', 'Word problems'], ['review', 'Mixed review']];
      const REVIEW = { 2: ['choose', 'estimate', 'convert', 'compare'], 3: ['choose', 'estimate', 'convert', 'compare'], 4: ['convert', 'compare', 'mixed', 'choose', 'estimate'],
        5: ['convert', 'compare', 'mixed', 'addsub', 'convert'], 6: ['convert', 'compare', 'addsub', 'order', 'convert'] };
      const TITLES = { convert: 'Converting units', compare: 'Comparing measurements', order: 'Putting measurements in order', mixed: 'Mixed units', addsub: 'Adding and subtracting mixed units',
        choose: 'Choose the best unit', estimate: 'Which measurement makes sense?', table: 'Conversion tables', ladder: 'The conversion ladders', measure: 'Measuring with an inch ruler',
        lineplot: 'Line plots', word: 'Word problems', review: 'Review' };
      const INSTR = { convert: 'Write the missing number.', compare: 'Write <, > or = in each circle.', order: 'Write the measurements in order, smallest first.',
        mixed: 'Write the missing numbers.', addsub: 'Add or subtract. Regroup when you need to.', choose: 'Circle the best unit to measure each one.', estimate: 'Circle the measurement that makes sense.',
        table: 'Fill in the empty boxes.', ladder: 'Fill in the missing units and numbers.', measure: 'Use a ruler. Start at 0.', lineplot: 'Make a line plot: draw an X above the number line for each length.',
        word: 'Solve each problem. Show your thinking.', review: 'Answer each question.' };

      defTemplate(481, 'us-units-practice', 'US customary units: practice sheets (grades 2 to 6)', X.CAT,
        'Practice worksheets for the US customary units, made for each grade: converting, comparing, ordering, mixed units, adding and subtracting mixed units with regrouping, choosing the best unit, estimating, conversion tables, the ladders to fill in, measuring lines at real size, line plots with fractions of an inch, word problems and mixed review. Grade 2 and 3 use the facts 12 in = 1 ft and 3 ft = 1 yd; grade 4 converts from a bigger unit to a smaller one; grade 5 converts both ways with remainders and fractions; grade 6 goes from any rung to any rung. Each sheet can add an answer key; a new shuffle number makes new problems.',
        [pText('uTitle', 'Title (empty: a title for the kind of problem)', ''), pBool('nameLine', 'Name and date line', true),
          pSel('uGrade', 'Grade', '4', [['2', 'Grade 2'], ['3', 'Grade 3'], ['4', 'Grade 4'], ['5', 'Grade 5'], ['6', 'Grade 6']]),
          pSel('uKind', 'Problems', 'convert', KIND_OPTS),
          pSel('uMeas', 'Measure', 'all', [['len', 'Length'], ['wt', 'Weight'], ['cap', 'Capacity'], ['all', 'Length, weight and capacity']]),
          Object.assign(pSel('uDir', 'Converting', 'both', [['down', 'To a smaller unit (multiply)'], ['up', 'To a bigger unit (divide)'], ['both', 'Both ways']]), { on: P => +P.uGrade >= 5 }),
          pInt('uCount', 'Number of problems', 16, 4, 30), pBool('uHelp', 'Show the conversion facts at the top', true),
          pBool('uColour', 'Colour (off: black and white)', true),
          pBool('key', 'Add an answer-key page', true), pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999)],
        (g, P, A, local, { pageIdx }) => {
          const key = P.key && pageIdx === 1, grade = +P.uGrade || 4, G = GRADES[grade], kind = P.uKind;
          const r = makeRng(P.seed * 991 + grade * 37 + KIND_OPTS.findIndex(k => k[0] === kind) * 11);
          let y = head(g, P, A, P.uTitle || TITLES[kind] || 'US customary units', key ? I18N.T('Answer key (grade {1})', grade) : I18N.T('Grade {1}', grade), P.nameLine && !key);
          g.text(INSTR[kind], A.x, y + 2, { size: 3.6, bold: true, c: P.textCol }); y += 6;
          if (P.uHelp && ['convert', 'compare', 'order', 'mixed', 'addsub', 'table', 'word', 'review'].includes(kind) && G.conv !== 'facts') y += factLine(g, P, G, measures(G, P), A.x, y, A.w) + 2;
          const B = { x: A.x, y, w: A.w, h: A.y + A.h - y };
          if (kind === 'table') return tables(g, P, B, r, G, key);
          if (kind === 'ladder') return ladders(g, P, B, r, G, key);
          if (kind === 'measure') return measureLines(g, P, B, r, G, key);
          if (kind === 'lineplot') return linePlots(g, P, B, r, G, key);
          if (kind === 'word') {
            const ms = P.uMeas === 'all' ? ['len', 'wt', 'cap'] : [P.uMeas], order = shuffle(r, WORD.filter(w => ms.includes(w[0]) && w[1] <= grade && (grade < 4 || w[1] >= Math.min(4, grade) - 1)));
            const n = Math.min(P.uCount, 8, order.length || 1), rh = B.h / n;
            for (let i = 0; i < n; i++) {
              const [, , text, make] = order[i % order.length], { args, ans } = make(r); args[1] = pick(r, NAMES);
              const yy = B.y + i * rh;
              g.text(`${i + 1}.`, B.x, yy + 4, { size: 3.6, c: '#888888', free: true });
              para(g, I18N.T(text, ...args), B.x + 7, yy + 4, B.w - 7, { size: 3.6, c: P.textCol });
              // the answer line starts after the label, however long the label is in the language of the sheet
              const ay = yy + rh - 4, lab = TX('Answer:'), lx = B.x + B.w * 0.55 + g.textWidth(lab, 3.4) + 2;
              g.text(lab, B.x + B.w * 0.55, ay, { size: 3.4, bold: true, c: P.textCol, free: true });
              g.line(lx, ay + 0.6, B.x + B.w, ay + 0.6, { c: P.ink, w: 0.25 });
              if (key) mtext(g, ans, lx + 2, ay - 0.5, 4, { bold: true, c: KEYC });
            }
            return I18N.T('{1} word problems, grade {2}.', n, grade);
          }
          const n = P.uCount, list = [], seen = new Set();
          for (let i = 0; i < n; i++) { const k = kind === 'review' ? REVIEW[grade][i % REVIEW[grade].length] : kind; let p, t = 0; do p = K[k](r, G, P, grade); while (t++ < 8 && seen.has(JSON.stringify(p))); seen.add(JSON.stringify(p)); list.push(p); }
          const one = ['order', 'estimate', 'review', 'addsub'].includes(kind), cols = one ? 1 : 2, rows = Math.ceil(n / cols), rh = Math.min(16, B.h / rows), cw = B.w / cols;
          list.forEach((segs, i) => {
            const cx = B.x + (i % cols) * cw, cy = B.y + Math.floor(i / cols) * rh + rh * 0.62;
            g.text(`${i + 1}.`, cx, cy, { size: 3.4, c: '#888888', free: true });
            drawSegs(g, P, segs, cx + 8, cy, cw - 12, key);
          });
          return I18N.T('{1} problems, grade {2}.', n, grade);
        }, { pages: P => (P.key ? 2 : 1) });

      /* ================= 482: hands-on printables ================= */
      const cutLine = { c: '#9a9a9a', w: 0.25, dash: [2, 1.5] };
      // inch strips: from inch a to inch b, with a glue tab before it if it does not start at 0; returns the y below
      function strip(g, P, x, y, a, b, den, total, fill) {
        const h = 17, tab = a ? 9 : 0, L = (b - a) * IN, x0 = x + tab + 2;
        g.rect(x0 - tab - (a ? 0 : 2), y, L + tab + (a ? 0 : 2) + (b === total ? 6 : 0), h, cutLine, null);
        if (fill) for (let i = a; i < b; i++) g.fillRect(x0 + (i - a) * IN, y, IN, h, tint(col(P, ['in', 'ft', 'yd'][Math.floor(i / 12) % 3]), Math.floor(i / 12) % 2 ? 0.8 : 0.88), 1);
        if (a) { g.fillRect(x0 - tab, y, tab, h, '#dddddd', 1); fit(g, 'glue', x0 - tab / 2, y + h / 2 + 1, tab - 1, { size: 2.4, align: 'center', c: '#666666' }); }
        const segs = [], T = { 1: 0.5, 2: 0.4, 4: 0.31, 8: 0.23, 16: 0.16 };
        for (let j = a * den; j <= b * den; j++) { if (a && j === a * den) continue; let k = 1; while ((j * k) % den) k *= 2; segs.push([x0 + (j - a * den) * IN / den, y, x0 + (j - a * den) * IN / den, y + h * T[k]]); }
        g.lines(segs, { c: '#333333', w: 0.2, abs: true });
        for (let i = a + (a ? 1 : 0); i <= b; i++) {
          const ft = i % 12 === 0 && i, end = i === b && b < total;
          g.text(String(i), x0 + (i - a) * IN - (end ? 0.8 : 0), y + h * 0.5 + 3.6, { size: ft ? 3.6 : 3.2, bold: !!ft, align: end ? 'right' : 'center', c: '#333333', free: true });
          if (ft) fitFree(g, qty(String(i / 12), 'ft'), x0 + (i - a) * IN - 1, y + h - 1.5, 14, { size: 2.6, align: 'right', c: col(P, 'ft') });
        }
        return y + h;
      }
      const T482 = {};
      T482.rulers = (g, P, A) => {
        const den = +P.uDen2 || 8, half = Math.floor(Math.min(6, (A.w - 14) / IN));
        let y = head(g, P, A, 'Inch rulers', I18N.T('Cut out the strips. Glue each second strip onto the grey tab of the first. Marks to 1/{1} inch.', den), false);
        for (let k = 0; k < 2; k++) {
          g.text(I18N.T('12-inch ruler {1}', k + 1), A.x, y + 3, { size: 3.2, bold: true, c: P.textCol }); y += 5;
          for (let a = 0; a < 12; a += half) y = strip(g, P, A.x, y, a, Math.min(12, a + half), den, 12, P.uColour !== false) + 3;
          y += 3;
        }
        g.text('6-inch ruler', A.x, y + 3, { size: 3.2, bold: true, c: P.textCol }); y += 5;
        strip(g, P, A.x, y, 0, Math.min(6, half), den, Math.min(6, half), P.uColour !== false);
        printCheck(g, P, A.x, A.y + A.h - 4, A.w);
        return 'Inch rulers to cut out: print at 100%.';
      };
      T482.yard = (g, P, A) => {
        const den = Math.min(8, +P.uDen2 || 8), half = Math.floor(Math.min(6, (A.w - 14) / IN));
        let y = head(g, P, A, 'A paper yardstick', I18N.T('Three feet make a yard. Cut out the {1} strips and glue them end to end, each onto the grey tab of the next.', Math.ceil(36 / half)), false);
        for (let a = 0; a < 36; a += half) { if (y + 20 > A.y + A.h - 10) break; y = strip(g, P, A.x, y, a, Math.min(36, a + half), den, 36, P.uColour !== false) + 3; }
        printCheck(g, P, A.x, A.y + A.h - 4, A.w);
        return 'A yardstick to cut out: print at 100%.';
      };
      T482.gallon = (g, P, A, pageIdx) => {
        const y = head(g, P, A, 'The gallon family cards', pageIdx ? 'Page 2: 8 pints and 16 cups' : 'Page 1: 1 gallon and 4 quarts', false);
        const W = Math.min(150, A.w), H = Math.min(W * 0.6, (A.y + A.h - y - 12) / 2), x0 = A.x + (A.w - W) / 2;
        const card = (x, yy, w, h, u) => { const c = col(P, u); g.rect(x, yy, w, h, cutLine, tint(c, 0.85)); fit(g, U[u][0], x + w / 2, yy + h / 2, w - 3, { size: Math.min(6, h * 0.16), bold: true, align: 'center', c }); fitFree(g, qty('1', u), x + w / 2, yy + h / 2 + Math.min(7, h * 0.2), w - 3, { size: Math.min(5, h * 0.13), align: 'center', c }); };
        const grid = (yy, u, nx, ny) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) card(x0 + i * W / nx, yy + j * H / ny, W / nx, H / ny, u); };
        if (!pageIdx) { card(x0, y + 2, W, H, 'gal'); grid(y + H + 8, 'qt', 2, 2); }
        else { grid(y + 2, 'pt', 4, 2); grid(y + H + 8, 'c', 4, 4); }
        return 'Gallon family cards: the quarts cover the gallon, the pints cover a quart, the cups cover a pint.';
      };
      T482.bookmarks = (g, P, A) => {
        const y = head(g, P, A, 'Conversion ladder bookmarks', 'Cut out the three bookmarks.', false);
        const gap = 6, w = (A.w - 2 * gap) / 3, h = A.y + A.h - y - 4;
        [['len', 'Length'], ['wt', 'Weight'], ['cap', 'Capacity']].forEach(([m, t], k) => {
          const x = A.x + k * (w + gap); g.rect(x, y, w, h, cutLine);
          fit(g, t, x + w / 2, y + 8, w - 4, { size: 4.6, bold: true, align: 'center', c: P.textCol });
          ladder(g, P, x + 1, y + 14, w - 2, h - 22, LAD[m].map(u => u[0]).reverse(), { legend: false });
          fit(g, 'Down: multiply. Up: divide.', x + w / 2, y + h - 3, w - 4, { size: 2.8, align: 'center', c: P.textCol });
        });
        return 'Three ladder bookmarks.';
      };
      // 16 pairs; no amount is in two pairs, so each card has one partner and the domino loop goes one way round
      const PAIRS = [['3', 'ft', '1', 'yd'], ['12', 'in', '1', 'ft'], ['16', 'oz', '1', 'lb'], ['2,000', 'lb', '1', 'ton'], ['2', 'c', '1', 'pt'], ['2', 'pt', '1', 'qt'], ['4', 'qt', '1', 'gal'], ['5,280', 'ft', '1', 'mi'],
        ['8', 'floz', '1', 'c'], ['24', 'in', '2', 'ft'], ['9', 'ft', '3', 'yd'], ['48', 'oz', '3', 'lb'], ['6', 'pt', '3', 'qt'], ['32', 'oz', '2', 'lb'], ['72', 'in', '2', 'yd'], ['4,000', 'lb', '2', 'ton']];
      T482.cards = (g, P, A) => {
        const y = head(g, P, A, 'Matching cards', 'Cut out the cards. Find the pairs that are the same amount.', false);
        const cw = A.w / 4, ch = Math.min(30, (A.y + A.h - y - 2) / 8);
        PAIRS.forEach(([a, u, b, v], i) => [[a, u], [b, v]].forEach(([n, w], s) => {
          const k = i * 2 + s, x = A.x + (k % 4) * cw, yy = y + Math.floor(k / 4) * ch, c = col(P, w);
          g.rect(x, yy, cw, ch, cutLine, '#ffffff'); g.rect(x + 1.5, yy + 1.5, 3, ch - 3, null, c);
          const t = qty(n, w); mtext(g, t, x + cw / 2 + 1.5, yy + ch / 2 + 2.5, Math.min(8, (cw - 12) / mwidth(t, 1)), { bold: true, align: 'center', c: P.textCol });
        }));
        return 'Matching cards: 32 cards.';
      };
      T482.dominoes = (g, P, A) => {
        const y = head(g, P, A, 'Conversion dominoes', 'Cut out the dominoes. Put a domino next to the one that shows the same amount. The last one joins the first.', false);
        const n = PAIRS.length, dw = (A.w - 8) / 2, dh = Math.min(26, (A.y + A.h - y - 2) / 8 - 3);
        for (let i = 0; i < n; i++) {
          const prev = PAIRS[(i + n - 1) % n], cur = PAIRS[i], x = A.x + (i % 2) * (dw + 8), yy = y + Math.floor(i / 2) * (dh + 3);
          g.rect(x, yy, dw, dh, { c: '#555555', w: 0.35 }, '#ffffff'); g.line(x + dw / 2, yy + 2, x + dw / 2, yy + dh - 2, { c: '#555555', w: 0.3 });
          [[qty(prev[2], prev[3]), prev[3]], [qty(cur[0], cur[1]), cur[1]]].forEach(([t, u], s) => mtext(g, t, x + dw * (0.25 + s * 0.5), yy + dh / 2 + 2, Math.min(7, (dw / 2 - 6) / mwidth(t, 1)), { bold: true, align: 'center', c: col(P, u) }));
        }
        return 'Dominoes: 16 in a loop.';
      };
      const TOOLS = [['rulers', 'Inch rulers (12 in and 6 in, in strips)'], ['yard', 'A paper yardstick (strips to tape together)'], ['gallon', 'Gallon family cards (2 pages)'],
        ['bookmarks', 'Conversion ladder bookmarks'], ['cards', 'Matching cards (3 ft = 1 yd …)'], ['dominoes', 'Conversion dominoes']];
      const TIP482 = { rulers: 'measure', yard: 'measure', gallon: 'cards', bookmarks: 'cards', cards: 'cards', dominoes: 'cards' };
      defTemplate(482, 'us-units-tools', 'US customary units: hands-on printables (rulers, yardstick, gallon family, cards)', X.CAT,
        'Cut-out tools for the US customary units: inch rulers in strips (12 in and 6 in, marked to the half, quarter, eighth or sixteenth inch), a paper yardstick, gallon family cards where the quarts cover the gallon and the cups cover a pint, conversion ladder bookmarks, matching cards and dominoes. Print at 100% (Actual size) so the rulers come out at their real size. The printable rulers template has more inch rulers, left-handed ones too.',
        [pSel('uTool', 'Printable', 'rulers', TOOLS), Object.assign(pSel('uDen2', 'Ruler marks', '8', [['2', 'Halves'], ['4', 'Quarters'], ['8', 'Eighths'], ['16', 'Sixteenths']]), { on: P => P.uTool === 'rulers' || P.uTool === 'yard' }),
          pBool('uColour', 'Colour (off: black and white)', true), PRINT_TIPS.param()],
        (g, P, A, local, { pageIdx }) => { A = PRINT_TIPS.reserve(g, P, A, TIP482[P.uTool] || 'measure'); return (T482[P.uTool] || T482.rulers)(g, P, A, pageIdx); },
        { pages: P => (P.uTool === 'gallon' ? 2 : 1) });

      /* ---- the Spanish copies (483 to 485): the same sheets drawn in Spanish; the English ones always draw in English ---- */
      const made = [];
      ['us-units-info', 'us-units-practice', 'us-units-tools'].forEach((id, k) => {
        const t = TEMPLATES.find(x => x.id === id); if (!t) return;
        const base = t.name, nm = I18N.withLang('es', () => TX(base));
        // i18n-skip-start
        t.lang = 'en'; t.name = `${base} (English)`;
        const c = Object.assign({}, t, { n: 483 + k, id: `${id}-es`, lang: 'es', name: `${nm.charAt(0).toLocaleUpperCase()}${nm.slice(1)} (español)` });
        // i18n-skip-end
        TEMPLATES.splice(TEMPLATES.indexOf(TEMPLATES.find(x => x.id === 'us-units-tools')) + 1 + k, 0, c);
        made.push(t, c);
      });
      I18N.keep(made.filter(t => t.lang === 'es').map(t => t.name));
      I18N.keep(made.filter(t => t.lang === 'en').map(t => t.name), true);
    })();
