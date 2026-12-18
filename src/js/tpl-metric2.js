    /**
     * V6.1: metric practice sheets (408) and hands-on metric printables (409). The shared pieces (prefix colours,
     * numbers written SI style, the staircase) come from tpl-metric.js. Every practice sheet is seeded, so the same
     * settings always make the same sheet, and it can add an answer-key page.
     */
    (() => {
      const M = METRIC, { STEPS, unit, dec, q, tw, para, fit, fitFree, head, stairs, UP, DOWN } = M;
      const KEYC = '#c0392b';
      const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
      const pick = (r, a) => a[Math.floor(r() * a.length)];
      const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const sym = (m, i) => unit(m, i).sym;

      // what each grade works with: the units of each measure (STEPS indexes), decimal places, and the most steps apart
      const GRADES = {
        2: { len: [3, 5], mass: [], cap: [], dp: 0, steps: 2, big: 3 },
        3: { len: [3, 5, 6], mass: [0, 3], cap: [3, 6], dp: 0, steps: 3, big: 5 },
        4: { len: [0, 3, 4, 5, 6], mass: [0, 3], cap: [3, 6], dp: 2, steps: 3, big: 6 },
        5: { len: [0, 1, 2, 3, 4, 5, 6], mass: [0, 1, 2, 3, 4, 5, 6], cap: [0, 1, 2, 3, 4, 5, 6], dp: 3, steps: 3, big: 7 },
        6: { len: [0, 1, 2, 3, 4, 5, 6], mass: [0, 1, 2, 3, 4, 5, 6], cap: [0, 1, 2, 3, 4, 5, 6], dp: 3, steps: 6, big: 7 }
      };
      // conversions of whole numbers in grade 3 stay with length; mass and capacity are benchmarks there (the approved plan)
      const measures = (G, P, kind) => {
        const all = P.mMeas === 'all' ? ['len', 'mass', 'cap'] : [P.mMeas];
        const ok = all.filter(m => G[m].length >= 2 && !(G === GRADES[3] && m !== 'len' && kind !== 'choose' && kind !== 'estimate'));
        return ok.length ? ok : ['len'];
      };
      const digits = n => String(Math.abs(n)).length;
      function nice(r, sig) { // a whole number with sig digits that does not end in 0
        for (;;) { const n = ri(r, Math.pow(10, sig - 1), Math.pow(10, sig) - 1); if (sig === 1 || n % 10) return n; }
      }
      // a value in unit a (as n × 10^e) whose answer in unit b has no more than dp decimal places
      function value(r, d, dp, big) {
        big = big || 7;
        for (let t = 0; t < 40; t++) {
          const n = nice(r, ri(r, 1, dp ? 3 : 2)), L = digits(n);
          const lo = Math.max(-dp, -dp - d), hi = Math.min(4 - L, big - L, big - L - d);
          if (lo <= hi) return [n, ri(r, lo, hi)];
        }
        return [1, Math.max(0, -d)];
      }
      function pair(r, G, m, dir) {
        const set = G[m];
        for (let t = 0; t < 60; t++) {
          const a = pick(r, set), b = pick(r, set); if (a === b) continue;
          const d = STEPS[a][2] - STEPS[b][2];
          if (Math.abs(d) > G.steps) continue;
          if (dir === 'down' && d < 0) continue;
          if (dir === 'up' && d > 0) continue;
          return [a, b, d];
        }
        return [set[0], set[set.length - 1], STEPS[set[0]][2] - STEPS[set[set.length - 1]][2]];
      }

      // ---- problems: each is a list of segments: plain words (translated), {f: text drawn as it is}, {b: answer}
      // (a blank), {c: answer} (a circle for <, > or =), {opts: [...], ans: k} (choices to circle) ----
      const KINDS = {};
      KINDS.convert = (r, G, P) => {
        const m = pick(r, measures(G, P, 'convert')), [a, b, d] = pair(r, G, m, P.mDir), [n, e] = value(r, d, G.dp, G.big);
        return [{ f: dec(n, e) + ' ' + sym(m, a) + ' =' }, { b: dec(n, e + d) }, { f: sym(m, b) }];
      };
      KINDS.compare = (r, G, P) => {
        const m = pick(r, measures(G, P, 'compare')), [a, b, d] = pair(r, G, m, 'both'), [n, e] = value(r, d, G.dp, G.big);
        const kind = ri(r, 0, 2); let n2 = n, e2 = e + d;
        if (kind === 1) e2 += (r() < 0.5 && e2 - 1 >= -G.dp) ? -1 : 1;     // ten times too big or small: the usual slip
        else if (kind === 2) { n2 = n + (r() < 0.5 ? -1 : 1) * Math.max(1, Math.round(n * 0.1)); if (n2 <= 0) n2 = n + 1; }
        const v1 = n * Math.pow(10, e + STEPS[a][2]), v2 = n2 * Math.pow(10, e2 + STEPS[b][2]);
        const ans = Math.abs(v1 - v2) < 1e-9 * Math.max(v1, v2) ? '=' : v1 > v2 ? '>' : '<';
        return [{ f: dec(n, e) + ' ' + sym(m, a) }, { c: ans }, { f: dec(n2, e2) + ' ' + sym(m, b) }];
      };
      const MIXED = [['len', 3, 5], ['len', 5, 6], ['len', 0, 3], ['len', 3, 6], ['mass', 0, 3], ['cap', 3, 6]];
      KINDS.mixed = (r, G, P) => {
        const ms = measures(G, P, 'mixed'), list = MIXED.filter(([m, a, b]) => ms.includes(m) && G[m].includes(a) && G[m].includes(b));
        const [m, a, b] = list.length ? pick(r, list) : ['len', 3, 5], f = STEPS[a][2] - STEPS[b][2], big = ri(r, 1, 9);
        const small = r() < 0.3 ? ri(r, 1, 9) : ri(r, 1, Math.pow(10, f) - 1), tot = big * Math.pow(10, f) + small;
        const form = ri(r, 0, G.dp ? 2 : 1);
        if (form === 0) return [{ f: q(big, sym(m, a)) + ' ' + q(small, sym(m, b)) + ' =' }, { b: dec(tot, 0) }, { f: sym(m, b) }];
        if (form === 1) return [{ f: q(tot, sym(m, b)) + ' =' }, { b: String(big) }, { f: sym(m, a) }, { b: dec(small, 0) }, { f: sym(m, b) }];
        return [{ f: q(big, sym(m, a)) + ' ' + q(small, sym(m, b)) + ' =' }, { b: dec(tot, -f) }, { f: sym(m, a) }];
      };
      // things to measure: words, measure, best unit, a typical size in that unit, lowest grade
      const THINGS = [
        ['the length of a pencil', 'len', 5, 15, 2], ['the thickness of a coin', 'len', 6, 2, 3], ['the length of a hallway', 'len', 3, 30, 2],
        ['the distance between two cities', 'len', 0, 500, 3], ['the length of an ant', 'len', 6, 5, 3], ['the height of a door', 'len', 3, 2, 2],
        ['the length of your shoe', 'len', 5, 20, 2], ['a long bike ride', 'len', 0, 20, 3], ['the length of a school bus', 'len', 3, 12, 2],
        ['the width of a book', 'len', 5, 20, 2], ['the width of a fingernail', 'len', 6, 10, 3], ['the length of a paper clip', 'len', 5, 3, 2],
        ['the height of a giraffe', 'len', 3, 5, 2], ['a marathon', 'len', 0, 42, 3],
        ['the mass of an apple', 'mass', 3, 150, 3], ['the mass of a dog', 'mass', 0, 20, 3], ['the mass of a paper clip', 'mass', 3, 1, 3],
        ['the mass of a bag of potatoes', 'mass', 0, 5, 3], ['the mass of a slice of bread', 'mass', 3, 30, 3], ['the mass of a bicycle', 'mass', 0, 12, 3],
        ['the mass of a newborn baby', 'mass', 0, 3, 3], ['the mass of a moose', 'mass', 0, 400, 3], ['the mass of a letter', 'mass', 3, 20, 3],
        ['the mass of a grain of rice', 'mass', 6, 20, 5],
        ['what a bathtub holds', 'cap', 3, 150, 3], ['what a teaspoon holds', 'cap', 6, 5, 3], ['what a juice box holds', 'cap', 6, 200, 3],
        ['what a bucket holds', 'cap', 3, 10, 3], ['what a glass of milk holds', 'cap', 6, 250, 3], ['what a car\'s gas tank holds', 'cap', 3, 50, 3],
        ['what a soup bowl holds', 'cap', 6, 300, 3], ['what a fish tank holds', 'cap', 3, 40, 3], ['what a backyard swimming pool holds', 'cap', 0, 50, 5]];
      function thing(r, G, P, g) {
        const ms = measures(G, P, 'choose'), list = THINGS.filter(t => t[4] <= g && ms.includes(t[1]) && G[t[1]].includes(t[2]));
        return list.length ? pick(r, list) : THINGS[0];
      }
      function options(r, G, m, u) { // the right unit and its neighbours in the grade's set, biggest first
        const set = G[m], k = set.indexOf(u), lo = Math.max(0, Math.min(k - 1, set.length - 3));
        return set.slice(lo, lo + 3);
      }
      KINDS.choose = (r, G, P, g) => {
        const [t, m, u] = thing(r, G, P, g), opts = options(r, G, m, u);
        return [t, { opts: opts.map(i => sym(m, i)), ans: opts.indexOf(u) }];
      };
      KINDS.estimate = (r, G, P, g) => {
        const [t, m, u, n] = thing(r, G, P, g), opts = options(r, G, m, u);
        return [t, { opts: opts.map(i => q(n, sym(m, i))), ans: opts.indexOf(u) }];
      };
      KINDS.order = (r, G, P) => {
        const m = pick(r, measures(G, P, 'order')), set = G[m], su = set[set.length - 1];   // the smallest unit
        const mag = ri(r, 2, 4), vals = new Set();
        while (vals.size < 4) vals.add(nice(r, ri(r, 1, 3)) * Math.pow(10, Math.max(0, mag - ri(r, 1, 3))));
        const items = [...vals].map(v => {
          const us = shuffle(r, set).filter(u => { const e = STEPS[su][2] - STEPS[u][2]; return e >= -G.dp && v * Math.pow(10, e) < 1e5; });
          const u = us[0] != null ? us[0] : su; return { v, s: dec(v, STEPS[su][2] - STEPS[u][2]) + ' ' + sym(m, u) };
        });
        const sorted = items.slice().sort((x, y) => x.v - y.v);
        return [{ f: items.map(x => x.s).join(';   ') }, { b: sorted.map(x => x.s).join(' < '), long: true }];
      };
      const NAMES = ['Mia', 'Liam', 'Aiyana', 'Noah', 'Priya', 'Mateo', 'Zoe', 'Kai', 'Amara', 'Lucas', 'Sofia', 'Ethan'];
      if (typeof I18N !== 'undefined' && I18N.keep) I18N.keep(NAMES);
      const WORD = [
        // [measure, text, make(r, G) -> {args, ans}]
        ['len', 'A ribbon is {1} long. {2} cuts off {3}. How long is the ribbon now, in {4}?', (r, G) => { const t = ri(r, 2, 5), c = ri(r, 1, 9) * 10 + (G.dp ? ri(r, 0, 9) : 0); return { args: [q(t, 'm'), null, q(c, 'cm'), 'cm'], ans: q(t * 100 - c, 'cm') }; }],
        ['len', '{2} walks {1} to the park and then {3} to the library. How far is that altogether, in {4}?', (r) => { const a = ri(r, 2, 9) * 100 + ri(r, 0, 9) * 10, b = ri(r, 1, 3), b2 = ri(r, 1, 9) * 100; return { args: [q(a, 'm'), null, q(b + b2 / 1000, 'km'), 'm'], ans: q(a + b * 1000 + b2, 'm') }; }],
        ['len', 'One lap of the track is {1}. {2} runs {3} laps. How far is that, in {4}?', (r) => { const n = ri(r, 3, 12); return { args: [q(400, 'm'), null, n, 'km'], ans: q(n * 0.4, 'km') }; }],
        ['len', 'A plank is {1} long. {2} cuts it into {3} equal pieces. How long is each piece, in {4}?', (r) => { const k = pick(r, [2, 4, 5]), l = pick(r, [1, 2, 3]) * 1.2; return { args: [q(l, 'm'), null, k, 'cm'], ans: q(Math.round(l * 100 / k * 10) / 10, 'cm') }; }],
        ['mass', 'A bag of apples has a mass of {1}. A bag of oranges has a mass of {3}. What is the total mass, in {4}?', (r) => { const a = ri(r, 1, 3) + ri(r, 1, 9) / 10, b = ri(r, 4, 9) * 100 + ri(r, 1, 9) * 10; return { args: [q(a, 'kg'), null, q(b, 'g'), 'g'], ans: q(Math.round(a * 1000) + b, 'g') }; }],
        ['mass', 'A recipe needs {1} of flour. {2} has {3}. How much more flour is needed, in {4}?', (r) => { const a = ri(r, 1, 2) + ri(r, 1, 9) / 10, b = ri(r, 2, 8) * 100; return { args: [q(a, 'kg'), null, q(b, 'g'), 'g'], ans: q(Math.round(a * 1000) - b, 'g') }; }],
        ['mass', '{2} packs {3} books of {1} each in a box. What is the total mass, in {4}?', (r) => { const k = ri(r, 4, 9), m = ri(r, 3, 9) * 100 + ri(r, 1, 9) * 10; return { args: [q(m, 'g'), null, k, 'kg'], ans: q(k * m / 1000, 'kg') }; }],
        ['cap', 'A jug holds {1} of juice. {2} pours out {3}. How much juice is left, in {4}?', (r) => { const a = ri(r, 1, 3), b = ri(r, 2, 9) * 50; return { args: [q(a, 'L'), null, q(b, 'mL'), 'mL'], ans: q(a * 1000 - b, 'mL') }; }],
        ['cap', 'A glass holds {1}. {2} fills glasses from a {3} jug. How many glasses can be filled{4}?', (r) => { const gl = pick(r, [200, 250, 500]), n = ri(r, 2, 8); return { args: [q(gl, 'mL'), null, q(gl * n / 1000, 'L'), ''], ans: String(n) }; }],
        ['cap', '{2} drinks {1} of water each day for {3} days. How much is that, in {4}?', (r) => { const a = ri(r, 3, 9) * 100 + (r() < 0.5 ? 50 : 0), d = ri(r, 3, 7); return { args: [q(a, 'mL'), null, d, 'L'], ans: q(a * d / 1000, 'L') }; }]];
      function word(r, G, P, i, order) {
        const [, text, make] = order[i % order.length], { args, ans } = make(r, G);
        args[1] = pick(r, NAMES);
        return { text: I18N.T(text, ...args), ans };
      }

      /* ---------- drawing problems ---------- */
      const FS = 4;
      // a line of segments; returns its width (key: answers in red)
      function drawSegs(g, P, segs, x, y, w, key) {
        let cx = x;
        segs.forEach(s => {
          if (typeof s === 'string') { const sz = Math.min(FS * 0.9, FS * 0.9 * (w * 0.55) / Math.max(1, g.textWidth(s, FS * 0.9))); g.text(s, cx, y, { size: sz, c: P.textCol }); cx += g.textWidth(s, sz) + 2.5; }
          else if (s.f != null) { g.text(s.f, cx, y, { size: FS, c: P.textCol, free: true }); cx += tw(s.f, FS) + 2; }
          else if (s.b != null) {
            const bw = s.long ? Math.max(30, x + w - cx - 1) : Math.max(18, Math.min(30, tw(s.b, FS) + 8));
            g.line(cx, y + 0.8, cx + bw, y + 0.8, { c: P.ink, w: 0.25 });
            if (key) fitFree(g, s.b, cx + bw / 2, y - 0.4, bw, { size: FS, bold: true, align: 'center', c: KEYC });
            cx += bw + 2;
          } else if (s.c != null) {
            g.circle(cx + 4, y - 1.4, 3.6, { c: P.ink, w: 0.3 });
            if (key) g.text(s.c, cx + 4, y, { size: FS + 0.4, bold: true, align: 'center', c: KEYC, free: true });
            cx += 10;
          } else if (s.opts) {
            s.opts.forEach((o, k) => {
              const ow = tw(o, FS) + 5;
              if (key && k === s.ans) g.ellipse(cx + tw(o, FS) / 2, y - 1.3, tw(o, FS) / 2 + 2.2, 3.6, 0, { c: KEYC, w: 0.5 });
              g.text(o, cx, y, { size: FS, c: P.textCol, free: true }); cx += ow + 3;
            });
          }
        });
        return cx - x;
      }

      const KIND_OPTS = [['convert', 'Convert (fill in the blank)'], ['compare', 'Compare with <, > or ='], ['order', 'Order from smallest to largest'],
        ['mixed', 'Mixed units (3 m 45 cm)'], ['choose', 'Choose the best unit'], ['estimate', 'Which measurement makes sense?'],
        ['table', 'Conversion tables to complete'], ['stairs', 'Fill in the staircase'], ['word', 'Word problems'], ['review', 'Mixed review']];
      const REVIEW = { 2: ['convert', 'choose', 'estimate', 'compare'], 3: ['convert', 'choose', 'estimate', 'compare', 'mixed'],
        4: ['convert', 'compare', 'mixed', 'choose', 'estimate'], 5: ['convert', 'compare', 'mixed', 'estimate', 'convert'], 6: ['convert', 'compare', 'mixed', 'convert', 'order'] };
      const TITLES = { convert: 'Converting metric units', compare: 'Comparing measurements', order: 'Putting measurements in order', mixed: 'Mixed units',
        choose: 'Choose the best unit', estimate: 'Which measurement makes sense?', table: 'Conversion tables', stairs: 'The metric staircase', word: 'Metric word problems', review: 'Metric review' };
      const INSTR = { convert: 'Write the missing number.', compare: 'Write <, > or = in each circle.', order: 'Write the measurements in order, smallest first.',
        mixed: 'Write the missing numbers.', choose: 'Circle the best unit to measure each one.', estimate: 'Circle the measurement that makes sense.',
        table: 'Fill in the empty boxes.', stairs: 'Fill in the missing names, symbols and numbers.', word: 'Solve each problem. Show your thinking.', review: 'Answer each question.' };

      defTemplate(408, 'metric-practice', 'Metric practice sheets (grades 2 to 6)', M.CAT,
        'Practice worksheets for the metric system, made for each grade: converting, comparing, ordering, mixed units, choosing the best unit, estimating, conversion tables, the staircase to fill in, word problems and mixed review. Grade 2 uses centimetres and metres; grade 3 adds millimetres; grade 4 adds kilometres, decimetres, grams, kilograms, millilitres and litres; grade 5 uses all seven steps; grade 6 converts between any two units. Each sheet can add an answer key; a new shuffle number makes new problems.',
        [pText('mTitle', 'Title (empty: a title for the kind of problem)', ''), pBool('nameLine', 'Name and date line', true),
          pSel('mGrade', 'Grade', '5', [['2', 'Grade 2'], ['3', 'Grade 3'], ['4', 'Grade 4'], ['5', 'Grade 5'], ['6', 'Grade 6']]),
          pSel('mKind', 'Problems', 'convert', KIND_OPTS),
          pSel('mMeas', 'Measure', 'all', [['len', 'Length'], ['mass', 'Mass'], ['cap', 'Capacity'], ['all', 'Length, mass and capacity']]),
          pSel('mDir', 'Converting', 'both', [['down', 'To a smaller unit (multiply)'], ['up', 'To a bigger unit (divide)'], ['both', 'Both ways']]),
          pInt('mCount', 'Number of problems', 16, 4, 30), pBool('mHelp', 'Show the staircase at the top', true),
          pBool('mColour', 'Colour (off: black and white)', true),
          pBool('key', 'Add an answer-key page', true), pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999)],
        (g, P, A, local, { pageIdx }) => {
          const key = P.key && pageIdx === 1, grade = +P.mGrade || 5, G = GRADES[grade], kind = P.mKind;
          const r = makeRng(P.seed * 977 + grade * 31 + KIND_OPTS.findIndex(k => k[0] === kind) * 7);
          let y = head(g, P, A, P.mTitle || TITLES[kind] || 'Metric practice', key ? I18N.T('Answer key (grade {1})', grade) : I18N.T('Grade {1}', grade), P.nameLine && !key);
          g.text(INSTR[kind], A.x, y + 2, { size: 3.6, bold: true, c: P.textCol }); y += 6;
          const showStairs = P.mHelp && kind !== 'stairs' && kind !== 'choose' && kind !== 'estimate';
          if (showStairs) {
            const ms = measures(G, P, kind), m = ms[0];
            stairs(g, P, A.x, y, A.w, 42, m, G[m], {});
            if (ms.length > 1) fit(g, I18N.T('The same steps work for {1}.', ms.slice(1).map(x => x === 'mass' ? 'g' : 'L').join(', ')), A.x + A.w, y + 3.2, A.w * 0.3, { size: 2.6, italic: true, align: 'right', c: '#666666' });
            y += 46;
          }
          const B = { x: A.x, y, w: A.w, h: A.y + A.h - y };
          if (kind === 'table') return tables(g, P, B, r, G, key);
          if (kind === 'stairs') return blankStairs(g, P, B, r, G, key);
          if (kind === 'word') {
            const n = Math.min(P.mCount, 8), rh = B.h / n, ms = P.mMeas === 'all' ? ['len', 'mass', 'cap'] : [P.mMeas];
            const order = shuffle(r, WORD.filter(w => ms.includes(w[0])));
            for (let i = 0; i < n; i++) {
              const p = word(r, G, P, i, order), yy = B.y + i * rh;
              g.text(`${i + 1}.`, B.x, yy + 4, { size: 3.6, c: '#888888', free: true });
              para(g, p.text, B.x + 7, yy + 4, B.w - 7, { size: 3.6, c: P.textCol });
              const ay = yy + rh - 4; g.text('Answer:', B.x + B.w * 0.55, ay, { size: 3.4, bold: true, c: P.textCol });
              g.line(B.x + B.w * 0.55 + 15, ay + 0.6, B.x + B.w, ay + 0.6, { c: P.ink, w: 0.25 });
              if (key) fitFree(g, p.ans, B.x + B.w * 0.55 + 16, ay - 0.5, B.w * 0.45 - 17, { size: 4, bold: true, c: KEYC });
            }
            return I18N.T('{1} word problems, grade {2}.', n, grade);
          }
          const n = P.mCount, list = [], seen = new Set();
          for (let i = 0; i < n; i++) { const k = kind === 'review' ? REVIEW[grade][i % REVIEW[grade].length] : kind; let p, t = 0; do p = KINDS[k](r, G, P, grade); while (t++ < 6 && seen.has(JSON.stringify(p))); seen.add(JSON.stringify(p)); list.push(p); }
          const one = kind === 'order' || kind === 'choose' || kind === 'estimate' || kind === 'review';
          const cols = one && kind !== 'choose' ? 1 : 2, rows = Math.ceil(n / cols), rh = Math.min(16, B.h / rows), cw = B.w / cols;
          list.forEach((segs, i) => {
            const cx = B.x + (i % cols) * cw, cy = B.y + Math.floor(i / cols) * rh + rh * 0.62;
            g.text(`${i + 1}.`, cx, cy, { size: 3.4, c: '#888888', free: true });
            drawSegs(g, P, segs, cx + 8, cy, cw - 12, key);
          });
          return I18N.T('{1} problems, grade {2}.', n, grade);
        }, { pages: P => P.key ? 2 : 1 });

      // two conversion tables (in and out) with some boxes empty
      function tables(g, P, B, r, G, key) {
        const n = Math.max(3, Math.min(10, Math.floor(P.mCount / 2))), tw2 = (B.w - 10) / 2;
        for (let t = 0; t < 2; t++) {
          const m = pick(r, measures(G, P, 'table')), [a, b, d] = pair(r, G, m, P.mDir), x = B.x + t * (tw2 + 10), rh = Math.min(13, (B.h - 12) / n);
          g.rect(x, B.y, tw2, 10, null, M.col(P, a)); g.rect(x + tw2 / 2, B.y, tw2 / 2, 10, null, M.col(P, b));
          g.text(unit(m, a).name, x + tw2 / 4, B.y + 6.6, { size: 3.6, bold: true, align: 'center', c: '#ffffff' });
          g.text(unit(m, b).name, x + tw2 * 3 / 4, B.y + 6.6, { size: 3.6, bold: true, align: 'center', c: '#ffffff' });
          const used = new Set();
          for (let i = 0; i < n; i++) {
            let v, e, t2 = 0; do [v, e] = value(r, d, G.dp, G.big); while (t2++ < 8 && used.has(v + '/' + e)); used.add(v + '/' + e);
            const yy = B.y + 10 + i * rh, hideLeft = r() < 0.4;
            g.rect(x, yy, tw2 / 2, rh, { c: '#999999', w: 0.25 }); g.rect(x + tw2 / 2, yy, tw2 / 2, rh, { c: '#999999', w: 0.25 });
            const L = dec(v, e), R = dec(v, e + d);
            if (!hideLeft || key) g.text(L, x + tw2 / 4, yy + rh * 0.65, { size: 4, bold: hideLeft, align: 'center', c: hideLeft ? KEYC : P.textCol, free: true });
            if (hideLeft || key) g.text(R, x + tw2 * 3 / 4, yy + rh * 0.65, { size: 4, bold: !hideLeft, align: 'center', c: !hideLeft ? KEYC : P.textCol, free: true });
          }
        }
        return 'Two conversion tables.';
      }
      // the grade's staircase with names, symbols and sizes to fill in, then "1 km = ___ m" lines
      function blankStairs(g, P, B, r, G, key) {
        const ms = measures(G, P, 'stairs'), m = ms[0], set = G[m], hidden = {};
        set.forEach((s, k) => { hidden[k] = pick(r, ['name', 'sym', 'value', 'none']); });
        stairs(g, P, B.x, B.y, B.w, Math.min(70, B.h * 0.45), m, set, { values: G.dp > 0, hide: (k, what) => !key && hidden[k] === what && !(what === 'value' && STEPS[set[k]][2] === 0) });
        const y = B.y + Math.min(70, B.h * 0.45) + 8, items = [];
        ms.forEach(mm => G[mm].forEach(i => { if (STEPS[i][2] !== 0) items.push([mm, i]); }));
        const lines = shuffle(r, items).slice(0, Math.min(items.length, 2 * Math.floor((B.y + B.h - y) / 13)));
        lines.forEach(([mm, i], k) => {
          const cx = B.x + (k % 2) * B.w / 2, cy = y + Math.floor(k / 2) * 13 + 6, base = mm === 'len' ? 'm' : mm === 'mass' ? 'g' : 'L', big = STEPS[i][2] > 0;
          const segs = big ? [{ f: '1 ' + sym(mm, i) + ' =' }, { b: dec(1, STEPS[i][2]) }, { f: base }] : [{ f: '1 ' + base + ' =' }, { b: dec(1, -STEPS[i][2]) }, { f: sym(mm, i) }];
          g.text(`${k + 1}.`, cx, cy, { size: 3.4, c: '#888888', free: true }); drawSegs(g, P, segs, cx + 8, cy, B.w / 2 - 12, key);
        });
        return 'The staircase to fill in.';
      }

      /* ================= 409: hands-on metric printables ================= */
      const TOOLS = [['tape', 'A metre tape (strips to cut out and tape together)'], ['litre', 'A 1 litre cube (1 dm on each side), in three pieces'],
        ['cubes', 'Centimetre cube nets'], ['slider', 'Decimal point slider (place-value chart)'], ['cards', 'Prefix matching cards'], ['poster', 'Staircase poster to fill in']];
      const cutLine = { c: '#9a9a9a', w: 0.25, dash: [2, 1.5] };
      const fold = { c: '#777777', w: 0.25, dash: [0.8, 1] };
      const T409 = {};
      T409.tape = (g, P, A) => {
        // 1 m in strips of 25 cm (Letter) or 20 cm; each strip has a 1 cm glue tab at its start, numbered on from the last
        const L = [250, 200, 125, 100].find(l => l + 12 <= A.w) || 100, n = 1000 / L, h = 18, gap = 4, tab = 10, x0 = A.x + tab + 2;
        let y = head(g, P, A, 'A metre tape', I18N.T('Cut out the {1} strips. Glue the end of each strip onto the grey tab of the next one.', n), false);
        for (let s = 0; s < n; s++) {
          const yy = y + s * (h + gap); if (yy + h > A.y + A.h - 14) break;
          g.rect(x0 - tab, yy, tab + L, h, cutLine);
          if (s) { g.fillRect(x0 - tab, yy, tab, h, '#dddddd', 1); fit(g, 'glue', x0 - tab / 2, yy + h / 2 + 1, tab - 1, { size: 2.4, align: 'center', c: '#666666' }); }
          const segs = [];
          for (let mm = 0; mm <= L; mm++) { if (!s && mm === 0) continue; const at = s * L + mm, cm = at % 10 === 0, half = at % 5 === 0; segs.push([x0 + mm, yy, x0 + mm, yy + (cm ? 7 : half ? 5 : 3)]); } // ticks by the distance from 0, so a strip that starts at 12.5 cm still has its long ticks on whole centimetres
          g.lines(segs, { c: '#333333', w: 0.2, abs: true });
          for (let v = Math.ceil(s * L / 10); v <= (s + 1) * L / 10; v++) { if (v * 10 === (s + 1) * L && s < n - 1) continue; g.text(String(v), x0 + v * 10 - s * L, yy + 11.5, { size: v % 10 ? 2.6 : 3.4, bold: v % 10 === 0, align: 'center', c: v % 10 ? '#333333' : M.col(P, 4), free: true }); }
          g.text(I18N.T('strip {1}', s + 1), x0 + 2, yy + h - 1.5, { size: 2.3, c: '#888888' });
        }
        const cy = A.y + A.h - 6;
        g.line(A.x, cy, A.x + 100, cy, { c: '#000000', w: 0.4 }); g.line(A.x, cy - 1.5, A.x, cy + 1.5, { c: '#000000', w: 0.4 }); g.line(A.x + 100, cy - 1.5, A.x + 100, cy + 1.5, { c: '#000000', w: 0.4 });
        fit(g, 'Print check: this line must be exactly 10 cm long. If it is not, print at 100% (Actual size).', A.x + 104, cy + 1, A.w - 104, { size: 2.8, c: P.textCol });
        return 'A metre tape in strips: print at 100%.';
      };
      T409.litre = (g, P, A, pageIdx) => {
        // three pieces of two 10 cm faces each, one piece standing up on each page, with glue tabs on the long side
        const y = head(g, P, A, 'A 1 litre cube', I18N.T('Piece {1} of 3', pageIdx + 1), false);
        const s = 100, t = 9, x0 = A.x + (A.w - s - t) / 2, y0 = y + (pageIdx === 2 ? t + 2 : 3), c = M.col(P, [4, 5, 3][pageIdx] || 4);
        [0, 1].forEach(f => g.poly([[x0 + s, y0 + f * s + 4], [x0 + s + t, y0 + f * s + 8], [x0 + s + t, y0 + f * s + s - 8], [x0 + s, y0 + f * s + s - 4]], cutLine, true, '#eeeeee'));
        if (pageIdx === 2) g.poly([[x0 + 4, y0], [x0 + 8, y0 - t], [x0 + s - 8, y0 - t], [x0 + s - 4, y0]], cutLine, true, '#eeeeee');
        g.rect(x0, y0, s, 2 * s, cutLine); g.line(x0, y0 + s, x0 + s, y0 + s, fold);
        [0, 1].forEach(f => { g.fillRect(x0 + 1, y0 + f * s + 1, s - 2, s - 2, M.tint(c, 0.92), 1);
          fitFree(g, '1 dm', x0 + s / 2, y0 + f * s + s - 4, 30, { size: 3, align: 'center', c: '#888888' });
          g.text('1 dm²', x0 + s / 2, y0 + f * s + s / 2, { size: 6, bold: true, align: 'center', c: M.tint(c, 0.4), free: true }); });
        fit(g, 'glue', x0 + s + t / 2, y0 + s / 2, t - 1, { size: 2.4, align: 'center', c: '#666666' });
        para(g, 'Each square is 10 cm by 10 cm: 1 square decimetre. Cut out the three pieces (one on each page), fold on the dotted lines and glue the tabs inside. The finished cube is 1 dm on each side, so it holds exactly 1 litre (1000 mL).', A.x, y0 + 2 * s + 8, A.w, { size: 3.1, c: P.textCol });
        return 'A 1 litre cube: print at 100%.';
      };
      T409.cubes = (g, P, A) => {
        const s = P.mCube === 2 ? 20 : 10, t = s * 0.3;
        let y = head(g, P, A, s === 10 ? 'Centimetre cube nets' : 'Cube nets with 2 cm faces', s === 10 ? 'Each face is 1 cm by 1 cm: the cube holds 1 mL' : 'Each face is 2 cm by 2 cm: the cube holds 8 mL', false);
        const nw = 4 * s + t, nh = 3 * s + 2 * t, cols = Math.max(1, Math.floor((A.w + 3) / (nw + 3))), rows = Math.max(1, Math.floor((A.y + A.h - y - 4) / (nh + 3))), gx = (A.w - cols * nw) / Math.max(1, cols - 1);
        for (let i = 0; i < cols * rows; i++) {
          const x0 = A.x + (i % cols) * (nw + gx), y0 = y + Math.floor(i / cols) * (nh + 3) + t;
          // a cross: a row of four squares, one above and one below the second
          const sq = [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]];
          sq.forEach(([cx, cy]) => g.rect(x0 + cx * s, y0 + cy * s, s, s, { c: '#555555', w: 0.25 }, i % 2 ? '#fdebd0' : '#d6eaf8'));
          const tabsAt = [[0, 1, 'u'], [0, 1, 'd'], [2, 1, 'u'], [2, 1, 'd'], [3, 1, 'u'], [3, 1, 'd'], [3, 1, 'r']];
          tabsAt.forEach(([cx, cy, d]) => {
            const X = x0 + cx * s, Y = y0 + cy * s, k = s * 0.2;
            const pts = d === 'u' ? [[X, Y], [X + k, Y - t], [X + s - k, Y - t], [X + s, Y]] : d === 'd' ? [[X, Y + s], [X + k, Y + s + t], [X + s - k, Y + s + t], [X + s, Y + s]] : [[X + s, Y], [X + s + t, Y + k], [X + s + t, Y + s - k], [X + s, Y + s]];
            g.poly(pts, { c: '#888888', w: 0.2 }, true, '#eeeeee');
          });
        }
        return 'Cube nets: cut, fold and glue. Print at 100%.';
      };
      T409.slider = (g, P, A) => {
        // a chart of the seven units, a strip of boxes as wide as the columns that slides under it, and decimal points to cut out
        const y = head(g, P, A, 'Decimal point slider', 'Cut out the chart, the strips and the red points.', false);
        const m = P.mMeas2 || 'len', w = Math.min(A.w, 182), bw = w / 7, x0 = A.x + (A.w - w) / 2;
        let yy = y + 4;
        g.rect(x0 - 2, yy - 2, w + 4, 14, cutLine);
        STEPS.forEach((st, k) => { g.rect(x0 + k * bw, yy, bw, 10, { c: '#ffffff', w: 0.3 }, M.col(P, k));
          fitFree(g, unit(m, k).sym, x0 + (k + 0.5) * bw, yy + 7, bw - 2, { size: 4.6, bold: true, align: 'center', c: '#ffffff' }); });
        yy += 18;
        for (let r = 0; r < 4; r++) {
          g.rect(x0 - 2, yy - 2, w + 4, 20, cutLine);
          for (let k = 0; k < 7; k++) g.rect(x0 + k * bw, yy, bw, 16, { c: '#888888', w: 0.25 }, '#fbfcfc');
          yy += 24;
        }
        for (let k = 0; k < 8; k++) { const cx = x0 + 8 + k * (w - 16) / 7; g.circle(cx, yy + 6, 4.5, cutLine); g.circle(cx, yy + 6, 1.8, null, UP); }
        yy += 18;
        para(g, I18N.T('How to use it: slide a strip under the chart and write a measurement on it, one digit in each box, with its ones digit under its unit. Put a red point after that box. To change units, move the point to the right edge of the new unit\'s box and read the number again: 3.45 m becomes 345 cm. Write zeros in empty boxes when you need them: 2 m is 2000 mm.'), x0, yy, w, { size: 3.1, c: P.textCol });
        return 'A place-value slider for metric units.';
      };
      T409.cards = (g, P, A) => {
        let y = head(g, P, A, 'Prefix matching cards', 'Cut out the cards. Match each prefix to its symbol, its meaning and an example.', false);
        const rows = [[0, 'kilo-', 'k', 'a thousand', '1 km = 1000 m'], [1, 'hecto-', 'h', 'a hundred', '1 hg = 100 g'], [2, 'deca-', 'da', 'ten', '1 daL = 10 L'],
          [4, 'deci-', 'd', 'a tenth', '1 dm = 0.1 m'], [5, 'centi-', 'c', 'a hundredth', '1 cg = 0.01 g'], [6, 'milli-', 'm', 'a thousandth', '1 mL = 0.001 L']];
        const cw = A.w / 4, ch = Math.min(32, (A.y + A.h - y - 2) / rows.length);
        rows.forEach(([si, pre, sy, mean, ex], i) => {
          const c = M.col(P, si), yy = y + i * ch;
          [[pre, true], [sy, true], [mean, false], [ex.replace(/\./g, M.lang() === 'en' ? '.' : ','), true]].forEach(([t, free], k) => {
            const x = A.x + k * cw; g.rect(x, yy, cw, ch, cutLine, k ? '#ffffff' : M.tint(c, 0.9)); if (!k) g.rect(x + 1.5, yy + 1.5, 3, ch - 3, null, c);
            if (free) fitFree(g, t, x + cw / 2 + 1.5, yy + ch / 2 + 2, cw - 10, { size: k === 1 ? 9 : 5, bold: true, align: 'center', c: P.textCol });
            else fit(g, t, x + cw / 2 + 1.5, yy + ch / 2 + 2, cw - 10, { size: 5, bold: true, align: 'center', c: P.textCol });
          });
        });
        return 'Prefix cards: 24 cards to cut out.';
      };
      T409.poster = (g, P, A) => {
        const m = P.mMeas2 || 'len', y = head(g, P, A, 'The metric staircase', 'Fill in each step: the prefix, the unit, the symbol and how many of the main unit it is.', true);
        stairs(g, P, A.x, y + 2, A.w, Math.min(150, A.y + A.h - y - 40), m, [0, 1, 2, 3, 4, 5, 6], { values: true, hide: (k, what) => what === 'name' || what === 'sym' || what === 'value' });
        const ly = y + 2 + Math.min(150, A.y + A.h - y - 40) + 10;
        g.text('My memory sentence:', A.x, ly, { size: 3.6, bold: true, c: P.textCol });
        for (let k = 0; k < 2; k++) g.line(A.x, ly + 9 + k * 10, A.x + A.w, ly + 9 + k * 10, { c: P.ink, w: 0.25 });
        return 'A staircase to fill in.';
      };
      const TIP409 = { tape: 'measure', litre: 'fold', cubes: 'fold', slider: 'pieces', cards: 'cards', poster: 'mat' };
      defTemplate(409, 'metric-tools', 'Metric hands-on printables (metre tape, litre cube, slider, cards)', M.CAT,
        'Cut-out tools for learning the metric system: a paper metre tape in strips, a cube 1 decimetre on each side that holds exactly 1 litre, centimetre cube nets (1 mL each), a decimal point slider for reading one number in any unit, prefix matching cards, and a staircase poster to fill in. Print at 100% (Actual size) so the tape and cubes come out at their real size.',
        [pSel('mTool', 'Printable', 'tape', TOOLS), pSel('mMeas2', 'Units on the slider and poster', 'len', [['len', 'Length (metres)'], ['mass', 'Mass (grams)'], ['cap', 'Capacity (litres)']]),
          pSel('mCube', 'Cube size', '1', [['1', '1 cm faces (small, for older students)'], ['2', '2 cm faces (easier to fold)']]), pBool('mColour', 'Colour (off: black and white)', true), PRINT_TIPS.param()],
        (g, P, A, local, { pageIdx }) => { P.mCube = +P.mCube; A = PRINT_TIPS.reserve(g, P, A, TIP409[P.mTool] || 'measure'); return (T409[P.mTool] || T409.tape)(g, P, A, pageIdx); },
        { pages: P => P.mTool === 'litre' ? 3 : 1 });
    })();
