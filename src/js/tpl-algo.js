    /**
     * V6.1: other ways to calculate (Dave, 17 December 2026: "add instructions/templates/worksheets for doing 4-5 different
     * algorithms for basic math functions other than the long forms", "Add instructions/templates on how to do Japanese
     * Style Multiplication", and Roman numerals "from 1 to 1 million"). 490 an instruction sheet for each method, worked
     * through with any numbers; 491 practice sheets with answer keys; 492 Japanese line multiplication; 493 Roman numerals.
     */
    const ALGO = (() => {
      const CAT = 'Maths, science & technical';
      const M = METRIC, fit = M.fit, fitFree = M.fitFree, para = M.para, head = M.head, tint = M.tint, tw = M.tw;
      const INK = '#1b2631', RED = '#c0392b', GREY = '#7b7d7d';
      const T = (s, ...a) => I18N.T(s, ...a);
      const len = n => String(n).length;
      const digs = n => String(n).split('').map(Number);
      // the digit in place p (0 = ones)
      const dAt = (n, p) => Math.floor(n / Math.pow(10, p)) % 10;
      // place-value parts, biggest first, zeros left out: 346 -> [300, 40, 6]
      const parts = n => digs(n).map((d, i, a) => d * Math.pow(10, a.length - 1 - i)).filter(v => v);
      const MINUS = '−';
      const PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
      const signed = v => (v < 0 ? MINUS + Math.abs(v) : String(v));
      const FS = 0.62, LS = FS * 0.85;          // digit size and line-text size, as parts of a square
      const lw = s => tw(s, LS);                 // the width of a line of text, in squares

      // A writer in squares: (c, r) are square numbers from (x0, y0); s is the square size in mm.
      function writer(g, x0, y0, s) {
        const fs = FS * s;
        const w = {
          s, X: c => x0 + c * s, Y: r => y0 + r * s,
          put(t, c, r, o) { o = o || {}; g.text(String(t), x0 + (c + 0.5) * s, y0 + (r + 0.55) * s, { size: (o.k || 1) * fs, align: 'center', base: 'middle', c: o.c || INK, bold: !!o.bold, free: true }); },
          // a number right-aligned, its last digit in column rc
          num(n, rc, r, o) { const t = String(n); for (let i = 0; i < t.length; i++) w.put(t[t.length - 1 - i], rc - i, r, o); },
          rule(c0, c1, r, o) { g.line(x0 + c0 * s, y0 + r * s, x0 + (c1 + 1) * s, y0 + r * s, Object.assign({ c: INK, w: 0.45 }, o || {})); },
          // a line of text that is already in the sheet's language (numbers and symbols, or I18N.T output)
          line(t, c, r, o) { o = o || {}; g.text(String(t), x0 + c * s, y0 + (r + 0.55) * s, { size: LS * s * (o.k || 1), base: 'middle', align: o.align || 'left', c: o.c || INK, bold: !!o.bold, free: true }); },
          // a word to translate (column headings, place names)
          word(t, c, r, o) { o = o || {}; g.text(t, x0 + c * s, y0 + (r + 0.55) * s, { size: LS * s * (o.k || 0.8), base: 'middle', align: o.align || 'left', c: o.c || GREY, bold: !!o.bold }); },
          at(t, x, y, o) { o = o || {}; g.text(String(t), x0 + x * s, y0 + y * s, { size: (o.k || 1) * fs, align: 'center', base: 'middle', c: o.c || INK, bold: !!o.bold, free: true }); },
          slash(c, r, col) { g.line(x0 + (c + 0.22) * s, y0 + (r + 0.85) * s, x0 + (c + 0.78) * s, y0 + (r + 0.2) * s, { c: col || RED, w: 0.35 }); },
          strike(c0, c1, r, col) { g.line(x0 + c0 * s, y0 + (r + 0.55) * s, x0 + (c1 + 1) * s, y0 + (r + 0.55) * s, { c: col || RED, w: 0.35 }); },
          tick(c, r, col) { g.poly([[x0 + (c + 0.2) * s, y0 + (r + 0.55) * s], [x0 + (c + 0.42) * s, y0 + (r + 0.8) * s], [x0 + (c + 0.85) * s, y0 + (r + 0.25) * s]], { c: col || RED, w: 0.45 }, false); },
          box(c, r, cw, rh, o, fill) { g.rect(x0 + c * s, y0 + r * s, cw * s, rh * s, o || { c: INK, w: 0.35 }, fill); }
        };
        return w;
      }
      // a jump arc over a number line, from x1 to x2 at height h above y, with an arrowhead at x2
      function jump(g, x1, x2, y, h, col) {
        const pts = []; for (let k = 0; k <= 24; k++) { const t = k / 24; pts.push([x1 + (x2 - x1) * t, y - h * Math.sin(t * Math.PI)]); }
        g.poly(pts, { c: col, w: 0.4 }, false);
        const a = Math.max(0.9, Math.min(1.8, (x2 - x1) * 0.18)), p = pts[21], q = pts[24], t = Math.atan2(q[1] - p[1], q[0] - p[0]);
        g.poly([q, [q[0] - a * Math.cos(t - 0.4), q[1] - a * Math.sin(t - 0.4)], [q[0] - a * Math.cos(t + 0.4), q[1] - a * Math.sin(t + 0.4)]], null, true, col);
      }
      // A number line with jumps: start, then each jump; values written under the ticks, "+n" over the arcs.
      // Widths grow with the size of the jump, gently, so small jumps stay readable.
      function jumpLine(w, g, cols, start, steps, key, C, sign) {
        const s = w.s, y = w.Y(3), x0 = w.X(0.4), x1 = w.X(cols - 0.4);
        g.line(x0, y, x1, y, { c: INK, w: 0.4 });
        if (!key) { g.line(x0 + s * 0.6, y - s * 0.3, x0 + s * 0.6, y + s * 0.3, { c: INK, w: 0.4 }); return; }
        const wt = steps.map(v => 1 + Math.log10(Math.abs(v))), tot = wt.reduce((a, b) => a + b, 0), span = x1 - x0 - s * 1.6;
        let x = x0 + s * 0.8, v = start;
        const tickAt = (xx, val) => { g.line(xx, y - s * 0.3, xx, y + s * 0.3, { c: INK, w: 0.4 }); g.text(String(val), xx, y + s * 0.95, { size: s * LS * 0.8, align: 'center', base: 'middle', c: INK, free: true }); };
        tickAt(x, v);
        steps.forEach((d, i) => {
          const nx = x + span * wt[i] / tot, nv = v + d;
          jump(g, x, nx, y - s * 0.05, s * 1.2, C.work);
          g.text((sign || '+') + Math.abs(d), (x + nx) / 2, y - s * 1.65, { size: s * LS * 0.8, align: 'center', base: 'middle', c: C.work, bold: true, free: true });
          tickAt(nx, nv); x = nx; v = nv;
        });
      }
      // round n up to its biggest place (578 -> 600); 10 for a one-digit number
      const roundUp = n => { const u = Math.max(10, Math.pow(10, len(n) - 1)); return Math.ceil(n / u) * u; };

      /* ---------------- the methods ----------------
       * op, name, steps (translated), why, lim: digits allowed {a: [min, max], b: [min, max]} on practice sheets,
       * ex: the example, ok(a, b): usable numbers, need(a, b): squares wide and tall, draw(w, g, a, b, key, C).
       * key false draws only what the student is given; C.work and C.ans colour the working and the answer.
       */
      const METHODS = [];
      const def = m => METHODS.push(m);
      const sumRows = (a, b) => Math.max(len(a), len(b));

      def({ id: 'add-partial', op: '+', name: 'Partial sums',
        steps: ['Write the numbers one under the other, lined up by place value.',
          'Add one place at a time, starting with the biggest place: hundreds with hundreds, then tens with tens, then ones with ones.',
          'Write each partial sum as its full value: 3 hundreds and 5 hundreds make 800, not 8.',
          'Add the partial sums to get the answer.'],
        why: 'Every number is a sum of its place values, so the places can be added one at a time and put back together at the end. Nothing is carried until the last step.',
        lim: { a: [2, 5], b: [2, 5] }, ex: [346, 578], ok: () => true,
        need: (a, b) => { const n = sumRows(a, b), rc = Math.max(len(a + b), n); return { cols: rc + 7, rows: n + 4 }; },
        draw(w, g, a, b, key, C) {
          const n = sumRows(a, b), rc = Math.max(len(a + b), n);
          w.num(a, rc, 0); w.num(b, rc, 1); w.put('+', 0, 1); w.rule(0, rc, 2);
          if (!key) return;
          for (let p = n - 1, r = 2; p >= 0; p--, r++) {
            const v = (dAt(a, p) + dAt(b, p)) * Math.pow(10, p);
            w.num(v, rc, r, { c: C.work }); w.word(PLACE[p], rc + 1.4, r, { c: C.work });
          }
          w.rule(0, rc, n + 2); w.num(a + b, rc, n + 2, { c: C.ans, bold: true });
        } });

      def({ id: 'add-line', op: '+', name: 'Jumps on a number line',
        steps: ['Start at the first number on the number line.',
          'Split the second number into its place values: hundreds, tens and ones.',
          'Jump forward by each part, biggest first, and write the number you land on.',
          'The last number you land on is the answer.'],
        why: 'Adding a number is the same as adding its parts one after another. Jumping by hundreds, then tens, then ones keeps every step easy to do in your head.',
        lim: { a: [2, 4], b: [2, 3] }, ex: [346, 578], ok: () => true,
        need: () => ({ cols: 20, rows: 5 }),
        draw(w, g, a, b, key, C) {
          w.line(`${a} + ${b} = `, 0, 0, { k: 1.15 }); if (key) w.line(String(a + b), lw(`${a} + ${b} = `) * 1.15, 0, { k: 1.15, c: C.ans, bold: true });
          jumpLine(w, g, 20, a, parts(b), key, C, '+');
        } });

      // compensation: make one number friendly, move the difference to the other
      function comp(a, b) {
        const ga = roundUp(a) - a, gb = roundUp(b) - b;
        const useB = gb && (gb <= ga || !ga);
        const x = useB ? b : a, y = useB ? a : b, k = useB ? gb : ga;
        return { x, y, k, X: x + k, Y: y - k };
      }
      def({ id: 'add-comp', op: '+', name: 'Make a friendly number',
        steps: ['Pick the number that is closest to a round number (a friendly number).',
          'Work out how much it needs to reach that round number.',
          'Add that much to it, and take the same amount away from the other number.',
          'Add the two new numbers. The total has not changed.'],
        why: 'Moving an amount from one number to the other does not change the total, just as moving 2 apples from one bag to another leaves the same number of apples. Round numbers are easy to add.',
        lim: { a: [2, 4], b: [2, 4] }, ex: [346, 578], ok: (a, b) => { const c = comp(a, b); return c.k > 0 && c.Y >= 0; },
        lines(a, b) { const c = comp(a, b); return [`${a} + ${b} = ?`, T('Make {1} friendly: {1} + {2} = {3}', c.x, c.k, c.X), T('Take {1} from {2}: {2} − {1} = {3}', c.k, c.y, c.Y), `${c.Y} + ${c.X} = ${a + b}`]; },
        need(a, b) { return { cols: Math.max(14, ...this.lines(a, b).map(lw)) + 1, rows: 8 }; },
        draw(w, g, a, b, key, C) { textSteps(w, this.lines(a, b), key, C); } });
      // a worked example as lines of text, one line every two squares; a blank line to write on for each in the problem
      function textSteps(w, L, key, C) {
        w.line(L[0], 0, 0, { k: 1.1 });
        L.slice(1).forEach((t, i) => {
          const r = 2 + i * 2;
          if (key) w.line(t, 0, r, { c: i === L.length - 2 ? C.ans : C.work, bold: i === L.length - 2 });
          else w.rule(0, 13, r + 1, { c: '#aab7b8', w: 0.2 });
        });
      }

      def({ id: 'add-lattice', op: '+', name: 'Lattice addition',
        steps: ['Write the numbers one under the other, lined up by place value.',
          'Under each column draw a box with a diagonal line from its top right corner to its bottom left corner.',
          'Add each column. Write the tens of the sum above the diagonal and the ones below it.',
          'Add along each diagonal strip, from the right. Write each total under its strip (carry if a strip makes 10).',
          'Read the answer from left to right.'],
        why: 'Each diagonal strip holds one place value: the ones of one column and the tens carried from the column to its right. The diagonals do the carrying for you.',
        lim: { a: [2, 5], b: [2, 5] }, ex: [346, 578], ok: () => true,
        need: (a, b) => ({ cols: 2 * sumRows(a, b) + 3, rows: 6 }),
        draw(w, g, a, b, key, C) {
          const n = sumRows(a, b), A = String(a).padStart(n, ' '), B = String(b).padStart(n, ' ');
          for (let i = 1; i <= n; i++) { if (A[i - 1] !== ' ') w.at(A[i - 1], 2 * i + 1, 0.5); if (B[i - 1] !== ' ') w.at(B[i - 1], 2 * i + 1, 1.5); }
          w.at('+', 0.8, 1.5);
          const o = { c: INK, w: 0.35 }, ext = { c: '#9a9a9a', w: 0.25, dash: [0.8, 0.6] };
          for (let i = 1; i <= n; i++) {
            w.box(2 * i, 2, 2, 2, o); g.line(w.X(2 * i + 2), w.Y(2), w.X(2 * i), w.Y(4), o);
            g.line(w.X(2 * i), w.Y(4), w.X(2 * i - 0.8), w.Y(4.8), ext);
          }
          if (!key) return;
          for (let i = 1; i <= n; i++) {
            const p = n - i, sum = dAt(a, p) + dAt(b, p);
            w.at(Math.floor(sum / 10), 2 * i + 0.6, 2.62, { k: 0.85, c: C.work }); w.at(sum % 10, 2 * i + 1.4, 3.4, { k: 0.85, c: C.work });
          }
          const ans = a + b;
          for (let p = 0; p <= n; p++) { if (p === n && ans < Math.pow(10, n)) break; w.at(dAt(ans, p), 2 * (n - p) + 1 - 0.45, 4.85, { c: C.ans, bold: true }); }
        } });

      // count up from b to a: to the next ten, the next hundred, …, then the biggest place-value jumps to a
      function countUp(a, b) {
        const J = []; let cur = b;
        for (let u = 10; u < a; u *= 10) { const nx = Math.ceil(cur / u) * u; if (nx > a) break; if (nx > cur) { J.push(nx - cur); cur = nx; } }
        while (cur < a) { const u = Math.pow(10, len(a - cur) - 1), st = Math.floor((a - cur) / u) * u; J.push(st); cur += st; }
        return J;
      }
      def({ id: 'sub-countup', op: MINUS, name: 'Counting up (the shopkeeper\'s way)',
        steps: ['Start at the smaller number on a number line.',
          'Jump up to the next friendly number: the next ten, then the next hundred.',
          'Keep jumping by easy amounts until you reach the bigger number.',
          'Add up all the jumps: that is the difference.'],
        why: 'Subtraction finds the distance between two numbers, and you can measure a distance from either end. Shopkeepers count up like this to give change.',
        lim: { a: [3, 4], b: [2, 3] }, ex: [924, 578], ok: (a, b) => a > b,
        need: () => ({ cols: 20, rows: 7 }),
        draw(w, g, a, b, key, C) {
          const J = countUp(a, b);
          w.line(`${a} ${MINUS} ${b} = `, 0, 0, { k: 1.15 }); if (key) w.line(String(a - b), lw(`${a} ${MINUS} ${b} = `) * 1.15, 0, { k: 1.15, c: C.ans, bold: true });
          jumpLine(w, g, 20, b, J, key, C, '+');
          if (key) w.line(`${J.join(' + ')} = ${a - b}`, 0.4, 5.2, { c: C.ans, bold: true });
        } });

      function same(a, b) { const X = roundUp(b), k = X - b; return { k, A: a + k, X }; }
      def({ id: 'sub-same', op: MINUS, name: 'Same change',
        steps: ['Look at the number you are taking away. How much does it need to reach a round number?',
          'Add that amount to both numbers.',
          'Subtract the new numbers. Taking away a round number is easy, and the difference is the same.'],
        why: 'Two people of different ages stay the same number of years apart as they grow older. Adding the same amount to both numbers keeps the difference the same.',
        lim: { a: [3, 4], b: [2, 3] }, ex: [924, 578], ok: (a, b) => a > b && same(a, b).k > 0,
        lines(a, b) { const c = same(a, b); return [`${a} ${MINUS} ${b} = ?`, T('Add {1} to both numbers.', c.k), `${a} + ${c.k} = ${c.A}      ${b} + ${c.k} = ${c.X}`, `${c.A} ${MINUS} ${c.X} = ${a - b}`]; },
        need(a, b) { return { cols: Math.max(14, ...this.lines(a, b).map(lw)) + 1, rows: 8 }; },
        draw(w, g, a, b, key, C) { textSteps(w, this.lines(a, b), key, C); } });

      def({ id: 'sub-partial', op: MINUS, name: 'Partial differences',
        steps: ['Subtract one place at a time, biggest place first, writing each difference as its full value.',
          'If the bottom digit is bigger, the difference is a negative number: write it with a minus sign.',
          'Add the partial differences: take away the negative ones.'],
        why: 'Each place can be subtracted on its own. A negative partial difference just means that place needs to borrow from the others, and the last step does all the borrowing at once.',
        lim: { a: [3, 4], b: [2, 4] }, ex: [924, 578], ok: (a, b) => a > b,
        lines(a, b) {
          const n = len(a), L = [`${a} ${MINUS} ${b} = ?`], P = [];
          for (let p = n - 1; p >= 0; p--) { const u = Math.pow(10, p), x = dAt(a, p) * u, y = dAt(b, p) * u; P.push(x - y); L.push(`${x} ${MINUS} ${y} = ${signed(x - y)}`); }
          L.push(P.map((v, i) => (i ? (v < 0 ? ` ${MINUS} ${-v}` : ` + ${v}`) : signed(v))).join('') + ` = ${a - b}`);
          return L;
        },
        need(a, b) { const L = this.lines(a, b); return { cols: Math.max(14, ...L.map(lw)) + 1, rows: 2 * L.length }; },
        draw(w, g, a, b, key, C) { textSteps(w, this.lines(a, b), key, C); } });

      // trade first: do all the regrouping before any subtracting
      function trades(a, b) {
        const n = len(a), A = digs(a), B = digs(String(b).padStart(n, '0')), N = A.slice();
        for (let i = n - 1; i > 0; i--) if (N[i] < B[i]) { N[i] += 10; N[i - 1] -= 1; }
        return { n, A, N };
      }
      def({ id: 'sub-trade', op: MINUS, name: 'Trade first',
        steps: ['Write the numbers in columns and look at every column before you subtract anything.',
          'Wherever the bottom digit is bigger, trade 1 from the next place to the left for 10 in this place. Cross out and write the new digits above.',
          'When every top digit is big enough, subtract each column. There is no borrowing in the middle of the work.'],
        why: 'Trading 1 hundred for 10 tens (or 1 ten for 10 ones) does not change the number, only how it is written. Doing all the trades first keeps the two jobs apart, so fewer mistakes slip in.',
        lim: { a: [3, 5], b: [2, 5] }, ex: [924, 578], ok: (a, b) => a > b,
        need: a => ({ cols: len(a) + 2, rows: 5 }),
        draw(w, g, a, b, key, C) {
          const { n, A, N } = trades(a, b);
          w.num(a, n, 1); w.num(b, n, 2); w.put(MINUS, 0, 2); w.rule(0, n, 3);
          if (!key) return;
          A.forEach((d, i) => { if (N[i] !== d) { w.slash(i + 1, 1, C.work); w.put(N[i], i + 1, 0.15, { k: N[i] > 9 ? 0.62 : 0.75, c: C.work }); } });
          w.num(a - b, n, 3, { c: C.ans, bold: true });
        } });

      /* ---------------- multiplication ---------------- */
      def({ id: 'mul-box', op: '×', name: 'Area (box) method',
        steps: ['Split each number into its place values.',
          'Draw a box with one column for each part of the first number and one row for each part of the second.',
          'Write the parts along the top and down the side, then multiply to fill each box.',
          'Add all the boxes to get the answer.'],
        why: 'A rectangle that is a long and b wide has an area of a × b. Cutting it into smaller rectangles along the place values does not change the total area.',
        lim: { a: [2, 3], b: [1, 2] }, ex: [346, 27], ok: (a, b) => a >= 10,
        need(a, b) { const pa = parts(a), pb = parts(b), cw = Math.max(3, len(a * b) * 0.62 + 1); return { cols: 3.4 + cw * pa.length + 0.2, rows: 1.9 + 2 * pb.length + 3, cw }; },
        draw(w, g, a, b, key, C) {
          const pa = parts(a), pb = parts(b), cw = this.need(a, b).cw, x0 = 3.4, y0 = 1.9;
          w.line(`${a} × ${b}`, 0, -0.1, { k: 1.1 });
          pa.forEach((v, i) => { w.line(String(v), x0 + cw * (i + 0.5), y0 - 1.05, { align: 'center', c: C.work }); });
          pb.forEach((v, j) => { w.line(String(v), x0 - 0.4, y0 + 2 * j + 0.45, { align: 'right', c: C.work }); });
          pa.forEach((u, i) => pb.forEach((v, j) => {
            w.box(x0 + cw * i, y0 + 2 * j, cw, 2);
            if (key) w.line(String(u * v), x0 + cw * (i + 0.5), y0 + 2 * j + 0.45, { align: 'center', c: C.work });
          }));
          if (!key) return;
          const P = []; pb.forEach(v => pa.forEach(u => P.push(u * v)));
          const t = `${P.join(' + ')} = `, k = lw(t) > w.cols - 1 ? 0.8 : 1, ry = y0 + 2 * pb.length + 0.8;
          w.line(t, 0, ry, { c: C.work, k }); w.line(String(a * b), lw(t) * k, ry, { c: C.ans, bold: true, k });
        } });

      def({ id: 'mul-partial', op: '×', name: 'Partial products',
        steps: ['Write the numbers one under the other, lined up by place value.',
          'Multiply every part of the top number by every part of the bottom number, one pair at a time.',
          'Write each partial product on its own line, with a note of what you multiplied.',
          'Add the partial products.'],
        why: 'This is the box method written in columns: every place of one number meets every place of the other once. Writing the full values keeps track of the zeros.',
        lim: { a: [2, 3], b: [1, 2] }, ex: [346, 27], ok: (a, b) => a >= 10,
        need(a, b) { const rc = len(a * b) + 1, n = parts(a).length * parts(b).length; return { cols: rc + 1 + 8, rows: 3 + n + 1 }; },
        draw(w, g, a, b, key, C) {
          const rc = len(a * b) + 1, pa = parts(a), pb = parts(b);
          w.num(a, rc, 0); w.num(b, rc, 1); w.put('×', 0, 1); w.rule(0, rc, 2);
          if (!key) return;
          let r = 2;
          pb.slice().reverse().forEach(v => pa.slice().reverse().forEach(u => { w.num(u * v, rc, r, { c: C.work }); w.line(`${v} × ${u}`, rc + 1.4, r, { c: GREY, k: 0.85 }); r++; }));
          w.rule(0, rc, r); w.num(a * b, rc, r, { c: C.ans, bold: true });
        } });

      def({ id: 'mul-lattice', op: '×', name: 'Lattice multiplication',
        steps: ['Draw a grid with one column for each digit of the first number and one row for each digit of the second. Write the numbers along the top and down the right side.',
          'Draw a diagonal in every box, from its top right corner to its bottom left corner.',
          'Multiply the digit above each box by the digit beside it. Write the tens above the diagonal and the ones below it.',
          'Add along each diagonal strip, starting at the bottom right. If a strip makes 10 or more, carry the tens into the next strip.',
          'Read the answer down the left side and along the bottom.'],
        why: 'Each diagonal strip collects one place value, so the grid lines up the ones, tens and hundreds for you. It was used in India, the Arab world and Europe hundreds of years ago.',
        lim: { a: [2, 4], b: [1, 3] }, ex: [346, 27], ok: () => true,
        need(a, b) { return { cols: 2 * len(a) + 4.8, rows: 2 * len(b) + 2.6 }; },
        draw(w, g, a, b, key, C) {
          const A = digs(a), B = digs(b), n = A.length, m = B.length, o = { c: INK, w: 0.35 };
          A.forEach((d, i) => w.at(d, 3 + 2 * i, 0.5, { bold: true }));
          B.forEach((d, j) => w.at(d, 3 + 2 * n + 0.6, 2 + 2 * j, { bold: true }));
          for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
            w.box(2 + 2 * i, 1 + 2 * j, 2, 2, o);
            g.line(w.X(4 + 2 * i), w.Y(1 + 2 * j), w.X(2 + 2 * i), w.Y(3 + 2 * j), { c: INK, w: 0.3 });
            if (key) { const p = A[i] * B[j]; w.at(Math.floor(p / 10), 2.6 + 2 * i, 1.65 + 2 * j, { k: 0.8, c: C.work }); w.at(p % 10, 3.4 + 2 * i, 2.4 + 2 * j, { k: 0.8, c: C.work }); }
          }
          const ext = { c: '#9a9a9a', w: 0.25, dash: [0.8, 0.6] };
          for (let i = 0; i < n; i++) g.line(w.X(2 + 2 * i), w.Y(1 + 2 * m), w.X(1.3 + 2 * i), w.Y(1.7 + 2 * m), ext);
          for (let j = 0; j < m - 1; j++) g.line(w.X(2), w.Y(3 + 2 * j), w.X(1.3), w.Y(3.7 + 2 * j), ext);
          if (!key) return;
          // strip s holds the tens of boxes with i + j = s and the ones of boxes with i + j = s - 1; place = n + m - 1 - s
          const S = [];
          for (let s = 0; s <= n + m - 1; s++) { let t = 0; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = A[i] * B[j]; if (i + j === s) t += Math.floor(p / 10); if (i + j === s - 1) t += p % 10; } S[s] = t; }
          let carry = 0;
          for (let s = n + m - 1; s >= 0; s--) {
            const t = S[s] + carry, d = t % 10, yb = 1.75 + 2 * m, xb = 4 + 2 * s - yb + 0.25;
            if (s === 0 && t === 0) break;
            const [x, y] = xb >= 2.2 ? [xb, yb] : [1.25, 4 + 2 * s - 1.25 + 0.25];
            w.at(d, x, y, { c: C.ans, bold: true });
            if (carry) w.at(carry, x + 0.55, y - 0.55, { k: 0.5, c: C.work });
            carry = Math.floor(t / 10);
          }
          w.line(`= ${a * b}`, 2 * n + 2.5, 2 * m + 1.5, { c: C.ans, bold: true });
        } });

      // halving and doubling rows
      function halves(a, b) { const R = []; for (let x = a, y = b; x >= 1; x = Math.floor(x / 2), y *= 2) R.push([x, y]); return R; }
      def({ id: 'mul-russian', op: '×', name: 'Halving and doubling (Russian peasant)',
        steps: ['Write the two numbers side by side at the top of two columns.',
          'Halve the left number, leaving out any remainder, and double the right number. Repeat until the left number is 1.',
          'Cross out every row where the left number is even.',
          'Add the right numbers that are left: the total is the answer.'],
        why: 'Each halving and doubling keeps the product the same. When the left number is odd, halving leaves one copy of the right number behind; the rows that are not crossed out collect those copies.',
        lim: { a: [2, 2], b: [2, 3] }, ex: [27, 46], ok: a => a >= 2,
        need(a, b) { const R = halves(a, b); return { cols: 14, rows: R.length + 3.5 }; },
        draw(w, g, a, b, key, C) {
          const R = halves(a, b), ra = 4, rb = 10;
          w.word('Halve', ra, 0, { align: 'right' }); w.word('Double', rb, 0, { align: 'right' });
          w.num(a, ra - 1, 1); w.num(b, rb - 1, 1); g.line(w.X(5.5), w.Y(1), w.X(5.5), w.Y(R.length + 1), { c: GREY, w: 0.25 });
          if (!key) return;
          R.forEach(([x, y], i) => {
            const r = 1 + i; if (i) { w.num(x, ra - 1, r, { c: C.work }); w.num(y, rb - 1, r, { c: C.work }); }
            if (x % 2 === 0) w.strike(ra - len(x) - 0.1, rb - 0.9, r, C.work); else w.tick(rb + 0.2, r, C.ans);
          });
          const kept = R.filter(([x]) => x % 2).map(([, y]) => y);
          const t = `${kept.join(' + ')} = `, k = lw(t) > 13 ? 13 / lw(t) * 0.98 : 1;
          w.line(t, 0, R.length + 1.5, { c: C.work, k }); w.line(String(a * b), lw(t) * k, R.length + 1.5, { c: C.ans, bold: true, k });
        } });

      // doubling table: powers of 2 up to n, and those that add up to n (biggest first)
      function doublings(n, b) { const R = []; for (let p = 1; p <= n; p *= 2) R.push([p, p * b]); let left = n; const use = R.map(() => false); for (let i = R.length - 1; i >= 0; i--) if (R[i][0] <= left) { use[i] = true; left -= R[i][0]; } return { R, use }; }
      def({ id: 'mul-egypt', op: '×', name: 'Doubling (ancient Egyptian)',
        steps: ['Make two columns. Start the left column with 1 and the right column with the number you are multiplying.',
          'Double both columns on every row. Stop before the left column passes the other number.',
          'Tick the left numbers that add up to the other number, starting with the biggest.',
          'Add the right numbers in the ticked rows: that is the answer.'],
        why: 'Every whole number can be made by adding different doubles: 1, 2, 4, 8, 16 and so on. Scribes in ancient Egypt multiplied this way about 4000 years ago, using only doubling and adding.',
        lim: { a: [2, 2], b: [2, 3] }, ex: [27, 46], ok: a => a >= 2,
        need(a, b) { return { cols: 14, rows: doublings(a, b).R.length + 3.5 }; },
        draw(w, g, a, b, key, C) {
          const { R, use } = doublings(a, b), ra = 4, rb = 10;
          w.line(`${a} × ${b}`, 0, -0.4, { k: 1.05 });
          w.num(1, ra - 1, 1); w.num(b, rb - 1, 1); g.line(w.X(5.5), w.Y(1), w.X(5.5), w.Y(R.length + 1), { c: GREY, w: 0.25 });
          if (!key) return;
          R.forEach(([p, v], i) => {
            const r = 1 + i; if (i) { w.num(p, ra - 1, r, { c: C.work }); w.num(v, rb - 1, r, { c: C.work }); }
            if (use[i]) w.tick(0.2, r, C.ans);
          });
          const L = R.filter((_, i) => use[i]), t = `${L.map(q => q[1]).join(' + ')} = `, k = lw(t) > 13 ? 13 / lw(t) * 0.98 : 1;
          w.line(`${L.map(q => q[0]).join(' + ')} = ${a}`, 0, R.length + 1.1, { c: C.work, k: 0.85 });
          w.line(t, 0, R.length + 2.2, { c: C.work, k }); w.line(String(a * b), lw(t) * k, R.length + 2.2, { c: C.ans, bold: true, k });
        } });

      /* ---------------- division ---------------- */
      // friendly chunks: the biggest of 1, 2, 5 × a power of ten whose multiple fits
      function chunks(a, b) {
        const L = []; let r = a;
        while (r >= b) { let best = 1; for (let u = 1; u * b <= r; u *= 10) [1, 2, 5].forEach(f => { if (f * u * b <= r && f * u > best) best = f * u; }); L.push([best, best * b, r - best * b]); r -= best * b; }
        return { L, q: Math.floor(a / b), rem: a % b };
      }
      const qr = (a, b) => (a % b ? T('{1} R {2}', Math.floor(a / b), a % b) : String(a / b));
      // the division bracket: dividend under a bar, divisor in front (as written in English Canada and the US)
      function bracket(w, g, a, b, rc) {
        const L = len(a);
        w.num(b, 1, 1); w.num(a, rc, 1);
        g.line(w.X(rc - L + 0.95), w.Y(1), w.X(rc + 1), w.Y(1), { c: INK, w: 0.45 });
        g.poly([[w.X(rc - L + 0.95), w.Y(1)], [w.X(rc - L + 1.15), w.Y(1.5)], [w.X(rc - L + 0.95), w.Y(2)]], { c: INK, w: 0.45 }, false);
      }
      def({ id: 'div-partial', op: '÷', name: 'Partial quotients (chunking)',
        steps: ['Ask: how many groups of the divisor can I take away? Pick an easy amount: 100, 50, 20, 10, 5, 2 or 1 groups.',
          'Multiply, write the result under the number and subtract it. Write how many groups you took on the right.',
          'Keep taking away groups until what is left is smaller than the divisor. That is the remainder.',
          'Add the groups on the right: that is the quotient.'],
        why: 'Division asks how many groups fit. You can take them away in any size of chunk you like, so you never have to get a digit exactly right the first time.',
        lim: { a: [3, 4], b: [1, 2] }, ex: [948, 7], ok: (a, b) => b >= 2 && a > b,
        need(a, b) { const { L } = chunks(a, b); return { cols: len(a) + 3 + 7, rows: 2 + 2 * L.length + 2 }; },
        draw(w, g, a, b, key, C) {
          const rc = len(a) + 2; bracket(w, g, a, b, rc);
          if (!key) return;
          const { L, q, rem } = chunks(a, b); let r = 2;
          L.forEach(([k, v, left]) => {
            w.num(v, rc, r, { c: C.work }); w.put(MINUS, rc - len(v), r, { c: C.work }); w.line(`${k} × ${b}`, rc + 1.4, r, { c: GREY, k: 0.85 });
            w.rule(rc - len(a) + 1, rc, r + 1, { c: INK, w: 0.3 }); w.num(left, rc, r + 1, { c: C.work }); r += 2;
          });
          w.line(`${L.map(x => x[0]).join(' + ')} = ${q}`, rc + 1.4, r - 0.2, { c: C.work, k: 0.85 });
          w.line(`${a} ÷ ${b} = ${qr(a, b)}`, 0, r + 1, { c: C.ans, bold: true });
        } });

      def({ id: 'div-short', op: '÷', name: 'Short division (bus stop)',
        steps: ['Write the number inside the bracket and the divisor in front of it.',
          'Divide the first digit (or the first two digits) by the divisor. Write the answer above.',
          'Write any remainder as a small number in front of the next digit, to make a new number.',
          'Keep going to the last digit. What is left at the end is the remainder.'],
        why: 'It is long division with the multiplying and subtracting done in your head. Each small remainder is carried into the next place, just as 1 ten left over becomes 10 ones.',
        lim: { a: [3, 5], b: [1, 1] }, ex: [948, 7], ok: (a, b) => b >= 2 && b <= 9 && a > b,
        need(a) { return { cols: len(a) + 3 + 3, rows: 4 }; },
        draw(w, g, a, b, key, C) {
          const rc = len(a) + 2, D = digs(a); bracket(w, g, a, b, rc);
          if (!key) return;
          let r = 0, started = false;
          D.forEach((d, i) => {
            const x = r * 10 + d, qd = Math.floor(x / b), c = rc - D.length + 1 + i;
            if (qd || started || i === D.length - 1) { w.put(qd, c, 0, { c: C.ans, bold: true }); started = true; }
            if (r) w.at(r, c + 0.1, 1.15, { k: 0.6, c: C.work });
            r = x % b;
          });
          if (r) w.line(T('R {1}', r), rc + 1.3, 0, { c: C.ans, bold: true });
        } });

      def({ id: 'div-area', op: '÷', name: 'Area model for division',
        steps: ['Think of the number as the area of a rectangle, and the divisor as its height.',
          'Find a big, easy width: how many hundreds or tens of the divisor fit? Draw that part and subtract its area.',
          'Keep adding parts until the area left is smaller than the divisor (the remainder).',
          'Add the widths of the parts: that is the quotient.'],
        why: 'Area = height × width, so dividing the area by the height gives the width. Splitting the rectangle into easy parts is the same as partial quotients, drawn as a picture.',
        lim: { a: [3, 4], b: [1, 1] }, ex: [948, 7], ok: (a, b) => b >= 2 && b <= 9 && a > b,
        parts(a, b) { const q = Math.floor(a / b); return parts(q).map(p => [p, p * b]); },
        need(a, b) { const P = this.parts(a, b), cw = Math.max(3, len(a) * 0.62 + 1.2); return { cols: 2 + cw * P.length + 0.4, rows: 8.5, cw }; },
        draw(w, g, a, b, key, C) {
          const P = this.parts(a, b), cw = this.need(a, b).cw, x0 = 2, y0 = 2.1, q = Math.floor(a / b);
          w.line(`${a} ÷ ${b}`, 0, -0.3, { k: 1.1 });
          w.line(String(b), x0 - 0.4, y0 + 1.45, { align: 'right', bold: true });
          P.forEach(([p, v], i) => {
            w.box(x0 + cw * i, y0, cw, 3.2);
            if (key) { w.line(String(p), x0 + cw * (i + 0.5), y0 - 1.05, { align: 'center', c: C.ans, bold: true }); w.line(String(v), x0 + cw * (i + 0.5), y0 + 1.1, { align: 'center', c: C.work }); }
          });
          if (!key) { w.box(x0, y0, cw * P.length, 3.2); return; }
          let left = a; const L = P.map(([, v]) => { left -= v; return `${MINUS} ${v} = ${left}`; });
          w.line(`${a} ${L.join('  ')}`.replace(/ = (\d+)  /g, ' = $1   '), 0, y0 + 3.8, { c: C.work, k: Math.min(1, (w.cols - 0.5) / lw(`${a} ${L.join('  ')}`)) });
          w.line(`${P.map(p => p[0]).join(' + ')} = ${q}      ${a} ÷ ${b} = ${qr(a, b)}`, 0, y0 + 5, { c: C.ans, bold: true, k: Math.min(1, (w.cols - 0.5) / lw(`${P.map(p => p[0]).join(' + ')} = ${q}      ${a} ÷ ${b} = ${qr(a, b)}`)) });
        } });

      def({ id: 'div-egypt', op: '÷', name: 'Doubling for division (ancient Egyptian)',
        steps: ['Make two columns. Start the left column with 1 and the right column with the divisor.',
          'Double both columns on every row. Stop before the right column passes the number you are dividing.',
          'Starting with the biggest, tick right-hand numbers that fit into what is left of the number. Take each away as you tick it.',
          'Add the left numbers in the ticked rows: that is the quotient. What is left over is the remainder.'],
        why: 'It is the Egyptian doubling method for multiplication run backwards: you build the number out of doubles of the divisor and count how many groups you used.',
        lim: { a: [3, 3], b: [1, 2] }, ex: [948, 7], ok: (a, b) => b >= 2 && a > b && a / b < 512,
        rows(a, b) { const R = []; for (let p = 1; p * b <= a; p *= 2) R.push([p, p * b]); let left = a; const use = R.map(() => false); for (let i = R.length - 1; i >= 0; i--) if (R[i][1] <= left) { use[i] = true; left -= R[i][1]; } return { R, use, left }; },
        need(a, b) { return { cols: 14, rows: this.rows(a, b).R.length + 4.5 }; },
        draw(w, g, a, b, key, C) {
          const { R, use } = this.rows(a, b), ra = 4, rb = 10;
          w.line(`${a} ÷ ${b}`, 0, -0.4, { k: 1.05 });
          w.num(1, ra - 1, 1); w.num(b, rb - 1, 1); g.line(w.X(5.5), w.Y(1), w.X(5.5), w.Y(R.length + 1), { c: GREY, w: 0.25 });
          if (!key) return;
          R.forEach(([p, v], i) => { const r = 1 + i; if (i) { w.num(p, ra - 1, r, { c: C.work }); w.num(v, rb - 1, r, { c: C.work }); } if (use[i]) w.tick(rb + 0.2, r, C.ans); });
          const L = R.filter((_, i) => use[i]), s1 = `${L.map(q => q[1]).join(' + ')} = ${a - a % b}`, k1 = Math.min(0.85, 13 / lw(s1));
          w.line(s1, 0, R.length + 1.1, { c: C.work, k: k1 });
          w.line(`${L.map(q => q[0]).join(' + ')} = ${Math.floor(a / b)}`, 0, R.length + 2.1, { c: C.work, k: 0.85 });
          w.line(`${a} ÷ ${b} = ${qr(a, b)}`, 0, R.length + 3.2, { c: C.ans, bold: true });
        } });

      /* ---------------- the sheets ---------------- */
      const OPS = [['+', 'Addition'], [MINUS, 'Subtraction'], ['×', 'Multiplication'], ['÷', 'Division']];
      const OPKEY = { '+': 'add', [MINUS]: 'sub', '×': 'mul', '÷': 'div' };
      const SUB = { '+': 'Other ways to add', [MINUS]: 'Other ways to subtract', '×': 'Other ways to multiply', '÷': 'Other ways to divide' };
      const byOp = op => METHODS.filter(m => m.op === op);
      const pOp = () => pSel('cmOp', 'Operation', '×', OPS, { rebuild: true });
      const pMethods = () => OPS.map(([op]) => Object.assign(pSel('cm_' + OPKEY[op], 'Method', byOp(op)[0].id, byOp(op).map(m => [m.id, m.name])), { on: P => P.cmOp === op }));
      const methodOf = P => METHODS.find(m => m.id === P['cm_' + OPKEY[P.cmOp]]) || byOp(P.cmOp)[0] || METHODS[0];
      const colours = P => ({ work: P.cmWork || '#1f618d', ans: P.cmAns || RED });
      const keyPages = P => (P.key ? 2 : 1);

      // numbers for a problem: da and db digits, kept inside the method's limits; the method's example if nothing fits
      function pick(m, r, da, db) {
        da = Math.max(m.lim.a[0], Math.min(m.lim.a[1], da)); db = Math.max(m.lim.b[0], Math.min(m.lim.b[1], db));
        const rnd = d => { const lo = Math.pow(10, d - 1), hi = Math.pow(10, d) - 1; return lo + Math.floor(r() * (hi - lo + 1)); };
        for (let k = 0; k < 400; k++) {
          const a = rnd(da), b = rnd(db);
          if ((m.op === MINUS || m.op === '÷') && a <= b) continue;
          if (m.op === '÷' && a % b === 0 && r() < 0.5) continue;
          if (m.op === '+' || m.op === '×') { if (a % 10 === 0 || b % 10 === 0) continue; }
          if (m.ok(a, b)) return [a, b];
        }
        return m.ex.slice();
      }
      // a light square grid of cols x rows squares of size s at (x, y)
      function squares(g, x, y, cols, rows, s) {
        const segs = [];
        for (let i = 0; i <= cols; i++) segs.push([x + i * s, y, x + i * s, y + rows * s]);
        for (let j = 0; j <= rows; j++) segs.push([x, y + j * s, x + cols * s, y + j * s]);
        g.lines(segs, { c: '#d6e4ee', w: 0.18, abs: true });
      }
      // draw method m for a, b inside the box (x, y, w, h), centred, on squares; returns the square size used
      // the squares a problem needs, with a square of margin all round
      const box = (m, a, b) => { const nd = m.need(a, b); return [Math.ceil(nd.cols) + 2, Math.ceil(nd.rows) + 2]; };
      // fill: squares fill the whole box (room to work), the problem centred left to right in whole squares
      function work(g, m, a, b, key, C, x, y, w, h, sMax, fill) {
        const [cols, rows] = box(m, a, b), s = Math.min(sMax || 7, w / cols, h / rows);
        const gc = fill ? Math.floor(w / s + 1e-6) : cols, gr = fill ? Math.floor(h / s + 1e-6) : rows, gx = x + (w - gc * s) / 2;
        squares(g, gx, y, gc, gr, s);
        const wr = writer(g, gx + (Math.floor((gc - cols) / 2) + 1) * s, y + s, s); wr.cols = cols - 2;
        m.draw(wr, g, a, b, key, C);
        return s;
      }
      // a titled panel holding numbered or plain paragraphs; returns the y below it
      function listPanel(g, P, x, y, w, title, items, numbered, col, size) {
        size = size || 3.3; const lh = size * 1.38, ind = numbered ? 6 : 0;
        const L = items.map(s => M.wrapLines(g, s, w - 8 - ind, size));
        const h = 7 + 3 + L.reduce((t, l) => t + l.length * lh + 1.2, 0) + 1.5;
        M.panel(g, P, x, y, w, h, title, col);
        let yy = y + 7 + 3 + size * 0.9;
        items.forEach((s, i) => {
          if (numbered) g.text(String(i + 1) + '.', x + 4, yy, { size, bold: true, c: col, free: true });
          para(g, s, x + 4 + ind, yy, w - 8 - ind, { size, lh, c: P.textCol }); yy += L[i].length * lh + 1.2;
        });
        return y + h;
      }

      function drawSheet(g, P, A, local, info) {
        const m = methodOf(P), C = colours(P), key = P.key && info.pageIdx === 1;
        let a = P.cmA | 0, b = P.cmB | 0, note = '';
        if (!(a > 0 && b > 0) || !m.ok(a, b) || (m.op !== '+' && m.op !== '×' && a <= b) || len(a) > m.lim.a[1] + 1 || len(b) > m.lim.b[1] + 1) {
          if (a > 0 || b > 0) note = I18N.T('Those numbers do not suit this method, so the example uses {1} and {2}.', m.ex[0], m.ex[1]);
          [a, b] = m.ex;
        }
        let y = head(g, P, A, m.name, key ? '(answer key)' : SUB[m.op], !key);
        y = listPanel(g, P, A.x, y, A.w, 'How to do it', m.steps, true, P.cmCol) + 3;
        const whyL = M.wrapLines(g, m.why, A.w - 8, 3.2).length, whyH = 7 + 4 + whyL * 3.2 * 1.38 + 1.5;
        const room = A.y + A.h - y - whyH - 9, [ec, er] = box(m, a, b), es = Math.min(7.5, (A.w - 6) / ec, (room - 60 - 11) / er);
        const exH = er * es + 11;
        M.panel(g, P, A.x, y, A.w, exH, 'Worked example', P.cmCol);
        work(g, m, a, b, true, C, A.x + 3, y + 9, A.w - 6, exH - 11, es);
        y += exH + 3;
        y = listPanel(g, P, A.x, y, A.w, 'Why it works', [m.why], false, P.cmCol, 3.2) + 3;
        g.text('Your turn', A.x, y + 4, { size: 4, bold: true, c: P.cmCol });
        const r = makeRng(P.seed * 613 + 29), Lm = [m.lim.a[1], m.lim.b[1]].map(v => Math.min(v, 3));
        const da = Math.max(m.lim.a[0], Math.min(m.lim.a[1], len(a))), db = Math.max(m.lim.b[0], Math.min(m.lim.b[1], len(b)));
        const nTry = m.need(a, b).cols > 13 ? 2 : 3, cw = (A.w - 4 * (nTry - 1)) / nTry, tryH = A.y + A.h - y - 7, Q = [];
        for (let i = 0; i < nTry; i++) Q.push(pick(m, r, Math.min(da, Lm[0] + 1), Math.min(db, Lm[1] + 1)));
        let s = 7; Q.forEach(([pa, pb]) => { const [c2, r2] = box(m, pa, pb); s = Math.min(s, (cw - 4) / c2, tryH / r2); });
        Q.forEach(([pa, pb], i) => {
          const x = A.x + i * (cw + 4);
          g.text(String.fromCharCode(97 + i) + ')', x, y + 10, { size: 3.4, bold: true, c: P.textCol, free: true });
          work(g, m, pa, pb, key, C, x + 4, y + 7, cw - 4, tryH, s, true);
        });
        return note;
      }

      function drawPractice(g, P, A0, local, info) {
        const m = methodOf(P), C = colours(P), key = P.key && info.pageIdx === 1, n = +P.cpN;
        const A = { x: A0.x, y: head(g, P, A0, m.name, key ? '(answer key)' : SUB[m.op], !key) + 1, w: A0.w, h: 0 };
        A.h = A0.y + A0.h - A.y;
        const r = makeRng(P.seed * 911 + 13), Q = [];
        for (let i = 0; i < n; i++) Q.push(pick(m, r, P.cpDa, P.cpDb));
        const [cols, rows] = { 4: [2, 2], 6: [2, 3], 8: [2, 4], 9: [3, 3], 12: [3, 4] }[n] || [2, 3];
        const gap = 4, cw = (A.w - gap * (cols - 1)) / cols, ch = (A.h - gap * (rows - 1)) / rows;
        // one square size for the whole sheet: the smallest that fits every problem
        let s = 7;
        Q.forEach(([a, b]) => { const [c2, r2] = box(m, a, b); s = Math.min(s, (cw - 6) / c2, (ch - 9) / r2); });
        Q.forEach(([a, b], i) => {
          const x = A.x + (i % cols) * (cw + gap), y = A.y + Math.floor(i / cols) * (ch + gap);
          g.rect(x, y, cw, ch, { c: '#b9c7d1', w: 0.25 });
          g.text(String(i + 1) + '.', x + 2, y + 5, { size: 3.4, bold: true, c: P.textCol, free: true });
          if (m.op === '+' || m.op === '×' || m.op === MINUS || m.op === '÷') g.text(`${a} ${m.op} ${b}`, x + cw - 2, y + 5, { size: 3.2, align: 'right', c: GREY, free: true });
          work(g, m, a, b, key, C, x + 3, y + 7, cw - 6, ch - 9, s, true);
        });
        return '';
      }

      defTemplate(490, 'calc-methods', 'Other ways to calculate', CAT,
        'How-to sheets for other ways to add, subtract, multiply and divide besides the usual column methods: partial sums, number-line jumps, friendly numbers, lattice addition, counting up, same change, partial differences, trade first, the area (box) method, partial products, lattice multiplication, halving and doubling, Egyptian doubling, partial quotients, short division and the area model. Each sheet has the steps, a worked example on squared paper with any numbers you choose, why the method works, and three problems to try, with an optional answer key.',
        [pOp(), ...pMethods(),
          pInt('cmA', 'First number (0 = the example)', 0, 0, 99999), pInt('cmB', 'Second number (0 = the example)', 0, 0, 9999),
          pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999), pBool('key', 'Answer key on a second page', true),
          pCol('cmCol', 'Heading colour', '#1f618d'), pCol('cmWork', 'Working colour', '#1f618d'), pCol('cmAns', 'Answer colour', '#c0392b')],
        drawSheet, { pages: keyPages });

      defTemplate(491, 'calc-practice', 'Calculation methods: practice', CAT,
        'Practice sheets for the other ways to calculate (see "Other ways to calculate"): pick a method and the number of digits, and every problem gets its own frame of squared paper set up for that method, with an answer key that shows the working.',
        [pOp(), ...pMethods(),
          pSel('cpN', 'Problems per page', '6', [['4', '4'], ['6', '6'], ['8', '8'], ['9', '9'], ['12', '12']]),
          pInt('cpDa', 'Digits in the first number', 3, 1, 5), pInt('cpDb', 'Digits in the second number', 2, 1, 5),
          pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999), pBool('key', 'Answer key on a second page', true),
          pCol('cmCol', 'Heading colour', '#1f618d'), pCol('cmWork', 'Working colour', '#1f618d'), pCol('cmAns', 'Answer colour', '#c0392b')],
        drawPractice, { pages: keyPages });

      /* ---------------- 492 Japanese (line) multiplication ---------------- */
      // geometry of the lines: a's digit groups slant up to the right, b's slant down to the right; returns everything in units
      function jmGeo(a, b) {
        const A = digs(a), B = digs(b), wa = Math.max(...A, 1) - 1, wb = Math.max(...B, 1) - 1, Pt = wa + wb + 3, ext = 1.6;
        const na = A.length, nb = B.length, R = Math.SQRT1_2;
        const xy = (u, v) => [(u + v) * R, (v - u) * R];
        const uMax = (nb - 1) * Pt + wb, vMax = (na - 1) * Pt + wa;
        const lines = [], dots = [];
        A.forEach((d, i) => { const n = d || 1; for (let k = 0; k < n; k++) { const v = i * Pt + k; lines.push({ p: [xy(-ext, v), xy(uMax + ext, v)], who: 'a', zero: !d }); } });
        B.forEach((d, j) => { const n = d || 1; for (let k = 0; k < n; k++) { const u = j * Pt + k; lines.push({ p: [xy(u, -ext), xy(u, vMax + ext)], who: 'b', zero: !d }); } });
        A.forEach((da, i) => B.forEach((db, j) => { for (let k = 0; k < da; k++) for (let l = 0; l < db; l++) dots.push({ p: xy(j * Pt + l, i * Pt + k), place: (na - 1 - i) + (nb - 1 - j) }); }));
        const all = lines.flatMap(L => L.p);
        const box = { x0: Math.min(...all.map(q => q[0])), x1: Math.max(...all.map(q => q[0])), y0: Math.min(...all.map(q => q[1])), y1: Math.max(...all.map(q => q[1])) };
        const places = na + nb - 1, zone = [];
        for (let p = 0; p < places; p++) { const D = dots.filter(d => d.place === p); zone[p] = { n: D.length, x: D.length ? D.reduce((t, d) => t + d.p[0], 0) / D.length : null, lo: Math.min(...D.map(d => d.p[0])), hi: Math.max(...D.map(d => d.p[0])) }; }
        // where a zone has no dots (a zero), put it halfway between its neighbours
        for (let p = 0; p < places; p++) if (zone[p].x == null) { const L = zone[p + 1], Rr = zone[p - 1]; zone[p].x = L && Rr && L.x != null && Rr.x != null ? (L.x + Rr.x) / 2 : (Rr && Rr.x != null ? Rr.x - Pt * R : (L && L.x != null ? L.x + Pt * R : 0)); zone[p].lo = zone[p].hi = zone[p].x; }
        return { lines, dots, box, zone, places, na, nb };
      }
      const ZC = ['#c0392b', '#1e8449', '#7d3c98', '#d35400', '#1f618d'];
      // draw the lines in (x, y, w, h); key adds dots, zone lines and counts; returns the answer line's y
      function jmDraw(g, P, a, b, key, x, y, w, h, o) {
        o = o || {};
        const G = jmGeo(a, b), labH = key ? 16 : 2, bw = G.box.x1 - G.box.x0, bh = G.box.y1 - G.box.y0;
        const k = Math.min(w / bw, (h - labH) / bh, o.kMax || 9), ox = x + (w - bw * k) / 2 - G.box.x0 * k, oy = y + 1 - G.box.y0 * k;
        const X = q => ox + q[0] * k, Y = q => oy + q[1] * k;
        G.lines.forEach(L => g.line(X(L.p[0]), Y(L.p[0]), X(L.p[1]), Y(L.p[1]), { c: L.who === 'a' ? '#1f618d' : '#b9770e', w: 0.55, cap: 'round', dash: L.zero ? [1.4, 1] : null }));
        if (o.labels) {
          // the numbers beside their lines
          g.text(String(a), X([G.box.x0, 0]) - 1, Y([0, G.box.y1]) - 1, { size: 4, bold: true, c: '#1f618d', align: 'right', free: true });
          g.text(String(b), X([G.box.x0, 0]) - 1, Y([0, G.box.y0]) + 4, { size: 4, bold: true, c: '#b9770e', align: 'right', free: true });
        }
        if (!key) return y + h;
        const r = Math.max(0.45, Math.min(1.1, k * 0.22));
        G.dots.forEach(d => g.dots([[X(d.p), Y(d.p)]], r, ZC[d.place % ZC.length]));
        const top = oy + G.box.y0 * k, bot = oy + G.box.y1 * k;
        for (let p = 0; p < G.places - 1; p++) {
          const xm = ox + ((G.zone[p].lo + G.zone[p + 1].hi) / 2) * k;
          g.line(xm, top, xm, bot + 3, { c: GREY, w: 0.3, dash: [1.2, 0.9] });
        }
        // counts under each zone, then carrying from the right
        const yl = bot + 6.5; let carry = 0; const D = [];
        for (let p = 0; p < G.places; p++) {
          const zx = ox + G.zone[p].x * k, n = G.zone[p].n;
          g.text(String(n), zx, yl, { size: 4.2, bold: true, align: 'center', c: ZC[p % ZC.length], free: true });
          g.text(PLACE[p] || '', zx, yl + 3.6, { size: 2.6, align: 'center', c: GREY });
          const t = n + carry; D[p] = t % 10; carry = Math.floor(t / 10);
        }
        return yl + 8;
      }
      function jmCarry(G) { const S = []; let c = 0; for (let p = 0; p < G.places; p++) { const t = G.zone[p].n + c; S.push([G.zone[p].n, c]); c = Math.floor(t / 10); } return { S, top: c }; }
      const JM_STEPS = ['Draw the first number as groups of lines slanting up to the right: one group for each digit, biggest place first, with as many lines as the digit.',
        'Draw the second number as groups of lines slanting down to the right, so that they cross the first groups.',
        'Mark every point where two lines cross. The crossings fall into zones from left to right.',
        'Count the crossings in each zone. The zone on the right is the ones, the next is the tens, then the hundreds, and so on.',
        'If a zone has 10 or more, keep the ones digit and carry the tens to the zone on its left. Then read the answer from left to right.'];
      const JM_WHY = 'Each crossing stands for one digit times one digit. Lines from the tens of one number crossing lines from the ones of the other give tens, so every zone holds one place value. It is the same as partial products, drawn as a picture. A zero is drawn as a dashed line: it makes no crossings that count.';

      function drawJapanese(g, P, A, local, info) {
        const key = P.jmSheet === 'practice' && P.key && info.pageIdx === 1;
        if (P.jmSheet === 'info') {
          let a = P.jmA | 0, b = P.jmB | 0;
          if (!(a > 0 && b > 0 && a < 1000 && b < 1000)) { a = 23; b = 12; }
          let y = head(g, P, A, 'Japanese multiplication', 'Multiplying by drawing lines', false);
          y = listPanel(g, P, A.x, y, A.w, 'How to do it', JM_STEPS, true, P.jmCol) + 3;
          const whyL = M.wrapLines(g, JM_WHY, A.w - 8, 3.2).length, whyH = 7 + 4 + whyL * 3.2 * 1.38 + 1.5;
          const exH = A.y + A.h - y - whyH - 4;
          M.panel(g, P, A.x, y, A.w, exH, I18N.T('Example: {1}', `${a} × ${b}`), P.jmCol);
          const yb = jmDraw(g, P, a, b, true, A.x + 14, y + 10, A.w - 28, exH - 30, { labels: true, kMax: 9 });
          const G = jmGeo(a, b), { S, top } = jmCarry(G);
          const parts = []; for (let p = G.places - 1; p >= 0; p--) parts.push(S[p][1] ? `${S[p][0]} + ${S[p][1]}` : String(S[p][0]));
          const carried = S.some(q => q[1]) || top;
          if (carried) fit(g, I18N.T('With carrying: {1}', parts.join('  |  ')), A.x + A.w / 2, yb, A.w - 10, { size: 3.4, align: 'center', c: P.textCol });
          fitFree(g, `${a} × ${b} = ${a * b}`, A.x + A.w / 2, yb + (carried ? 7 : 2), A.w - 10, { size: 5.5, bold: true, align: 'center', c: RED });
          listPanel(g, P, A.x, A.y + A.h - whyH, A.w, 'Why it works', [JM_WHY], false, P.jmCol, 3.2);
          return '';
        }
        // practice: frames to draw in; the key draws the lines, crossings and counts
        const y0 = head(g, P, A, 'Japanese multiplication', key ? '(answer key)' : 'Draw the lines, count the crossings', !key) + 1;
        const r = makeRng(P.seed * 487 + 3), n = +P.jmN, [cols, rows] = { 4: [2, 2], 6: [2, 3], 9: [3, 3] }[n] || [2, 3];
        const [da, db] = P.jmDig.split('x').map(Number), hiD = P.jmMaxD;
        const num = d => { let v = 0; for (let i = 0; i < d; i++) v = v * 10 + 1 + Math.floor(r() * hiD); return v; };
        const gap = 4, cw = (A.w - gap * (cols - 1)) / cols, ch = (A.y + A.h - y0 - gap * (rows - 1)) / rows;
        for (let i = 0; i < n; i++) {
          const a = num(da), b = num(db), x = A.x + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + gap);
          g.rect(x, y, cw, ch, { c: '#b9c7d1', w: 0.25 });
          g.text(`${i + 1}.   ${a} × ${b} =`, x + 2, y + 5.5, { size: 3.8, bold: true, c: P.textCol, free: true });
          if (key) { g.text(String(a * b), x + 2 + tw(`${i + 1}.   ${a} × ${b} = `, 3.8) * 1.07, y + 5.5, { size: 3.8, bold: true, c: RED, free: true }); jmDraw(g, P, a, b, true, x + 3, y + 8, cw - 6, ch - 10, { kMax: 6 }); }
        }
        return '';
      }
      defTemplate(492, 'japanese-multiplication', 'Japanese multiplication', CAT,
        'Multiplying by drawing lines (often called Japanese, line or stick multiplication): the steps, a worked example drawn for any numbers you choose with the crossings counted zone by zone, why it works, and practice frames with an answer key that draws the lines for you.',
        [pSel('jmSheet', 'Sheet', 'info', [['info', 'How-to sheet with an example'], ['practice', 'Practice']], { rebuild: true }),
          ...[pInt('jmA', 'First number', 23, 1, 999), pInt('jmB', 'Second number', 12, 1, 999)].map(p => Object.assign(p, { on: P => P.jmSheet === 'info' })),
          ...[pSel('jmN', 'Problems per page', '6', [['4', '4'], ['6', '6'], ['9', '9']]),
            pSel('jmDig', 'Digits', '2x2', [['2x1', '2 digits × 1 digit'], ['2x2', '2 digits × 2 digits'], ['3x2', '3 digits × 2 digits']]),
            pInt('jmMaxD', 'Biggest digit used', 4, 2, 9), pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999),
            pBool('key', 'Answer key on a second page', true)].map(p => Object.assign(p, { on: P => P.jmSheet === 'practice' })),
          pCol('jmCol', 'Heading colour', '#1f618d')],
        drawJapanese, { pages: P => (P.jmSheet === 'practice' && P.key ? 2 : 1) });

      /* ---------------- 493 Roman numerals ---------------- */
      const RN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
      function roman(n) { let s = ''; RN.forEach(([v, t]) => { while (n >= v) { s += t; n -= v; } }); return s; }
      // 4000 and up: the thousands with a bar over them (× 1000), then the rest
      const romanBig = n => (n >= 4000 ? [{ t: roman(Math.floor(n / 1000)), bar: true }, { t: roman(n % 1000), bar: false }] : [{ t: roman(n), bar: false }]).filter(q => q.t);
      const rWidth = (S, size) => S.reduce((t, q) => t + tw(q.t, size), 0) + (S.length - 1) * size * 0.12;
      // draw a Roman numeral with its bars; align left, center or right; returns its width
      function rText(g, S, x, y, size, o) {
        o = o || {}; const W = rWidth(S, size);
        let xx = o.align === 'center' ? x - W / 2 : o.align === 'right' ? x - W : x;
        S.forEach(q => {
          const w = tw(q.t, size);
          g.text(q.t, xx, y, { size, bold: !!o.bold, c: o.c || INK, free: true });
          if (q.bar) g.line(xx + size * 0.03, y - size * 0.86, xx + w - size * 0.03, y - size * 0.86, { c: o.c || INK, w: Math.max(0.25, size * 0.075) });
          xx += w + size * 0.12;
        });
        return W;
      }
      const RULES = ['Write the symbols from the biggest to the smallest and add them up: XVI = 10 + 5 + 1 = 16.',
        'A smaller symbol written just before a bigger one is taken away. Only six pairs work like this: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400 and CM = 900.',
        'I, X, C and M can be written up to three times in a row: III = 3, XXX = 30. V, L and D are never written twice in a row.',
        'Build a number one place at a time: thousands, then hundreds, tens and ones. 1994 = M + CM + XC + IV = MCMXCIV.',
        'From 4000 up, a bar over a numeral multiplies it by 1000. The thousands go under the bar and the rest follows: 4000 is IV with a bar, and 1 000 000 is M with a bar.'];
      const BARRED = [[5000, 'V'], [10000, 'X'], [50000, 'L'], [100000, 'C'], [500000, 'D'], [1000000, 'M']];
      const EXAMPLES = [4, 9, 14, 19, 40, 49, 90, 99, 400, 444, 900, 1994, 2026, 3999, 4000, 6500, 25000, 1000000];

      function drawRoman(g, P, A, local, info) {
        const col = P.rmCol, key = P.key && info.pageIdx === 1 && P.rmSheet !== 'info';
        if (P.rmSheet === 'info') {
          let y = head(g, P, A, 'Roman numerals', 'Writing numbers from 1 to 1 000 000', false);
          // the seven symbols
          const S7 = [['I', 1], ['V', 5], ['X', 10], ['L', 50], ['C', 100], ['D', 500], ['M', 1000]], cw = A.w / 7;
          S7.forEach(([t, v], i) => {
            const x = A.x + i * cw; g.rect(x + 1, y, cw - 2, 19, { c: col, w: 0.35 }, tint(col, 0.92));
            g.text(t, x + cw / 2, y + 10, { size: 9, bold: true, align: 'center', c: col, free: true });
            g.text(M.num(v), x + cw / 2, y + 16, { size: 3.6, align: 'center', c: INK, free: true });
          });
          y = listPanel(g, P, A.x, y + 23, A.w, 'The rules', RULES, true, col, 3.15) + 3;
          // building blocks for each place
          const rows = [['ones', 1], ['tens', 10], ['hundreds', 100], ['thousands', 1000]], tw2 = (A.w - 26) / 9, rh = 6.4;
          M.panel(g, P, A.x, y, A.w, 7 + rh * 5 + 2, 'Place by place', col);
          for (let d = 1; d <= 9; d++) g.text(String(d), A.x + 26 + (d - 0.5) * tw2, y + 7 + rh * 0.75, { size: 3, bold: true, align: 'center', c: GREY, free: true });
          rows.forEach(([nm, u], i) => {
            const yy = y + 7 + rh * (i + 1);
            g.text(nm, A.x + 3, yy + rh * 0.68, { size: 3.1, bold: true, c: P.textCol });
            for (let d = 1; d <= 9; d++) { if (u === 1000 && d > 3) break; fitFree(g, roman(d * u), A.x + 26 + (d - 0.5) * tw2, yy + rh * 0.68, tw2 - 1, { size: 3.4, align: 'center', c: INK }); }
            g.line(A.x + 2, yy, A.x + A.w - 2, yy, { c: tint(col, 0.6), w: 0.2 });
          });
          y += 7 + rh * 5 + 5;
          // bars
          const bw = A.w / 6;
          BARRED.forEach(([v, t], i) => { const x = A.x + i * bw; rText(g, [{ t, bar: true }], x + bw / 2, y + 7, 7, { align: 'center', bold: true, c: col }); g.text(M.num(v), x + bw / 2, y + 12, { size: 3.2, align: 'center', c: INK, free: true }); });
          y += 17;
          // examples
          const ex = EXAMPLES, ecols = 3, erows = Math.ceil(ex.length / ecols), ew = A.w / ecols, eh = Math.min(7.4, (A.y + A.h - 8 - y - 9) / erows);
          M.panel(g, P, A.x, y, A.w, 7 + erows * eh + 3, 'Examples', col);
          ex.forEach((n, i) => {
            const x = A.x + Math.floor(i / erows) * ew, yy = y + 7 + (i % erows + 0.8) * eh + 1;
            g.text(M.num(n), x + 22, yy, { size: 3.4, align: 'right', c: INK, free: true }); g.text('=', x + 25, yy, { size: 3.4, c: GREY, free: true });
            rText(g, romanBig(n), x + 29, yy, 3.4, { bold: true, c: col });
          });
          fit(g, 'There is no Roman numeral for zero. Many clocks still show 4 as IIII.', A.x + A.w / 2, A.y + A.h - 2, A.w, { size: 2.9, italic: true, align: 'center', c: GREY });
          return '';
        }
        if (P.rmSheet === 'chart') {
          const y0 = head(g, P, A, 'Roman numerals 1 to 100', key ? '(answer key)' : (P.rmBlank === 'full' ? '' : 'Fill in the empty boxes.'), P.rmBlank !== 'full' && !key) + 1;
          const cw = A.w / 10, ch = Math.min(cw * 1.15, (A.y + A.h - y0) / 10), r = makeRng(P.seed * 331 + 9);
          for (let n = 1; n <= 100; n++) {
            const i = (n - 1) % 10, j = Math.floor((n - 1) / 10), x = A.x + i * cw, y = y0 + j * ch;
            const blank = P.rmBlank === 'all' || (P.rmBlank === 'some' && r() < 0.45);
            g.rect(x, y, cw, ch, { c: col, w: 0.3 }, j % 2 ? tint(col, 0.95) : null);
            g.text(String(n), x + 1.2, y + 3.4, { size: 2.7, c: GREY, free: true });
            if (!blank || key) fitFree(g, roman(n), x + cw / 2, y + ch * 0.68, cw - 2, { size: 4.2, bold: true, align: 'center', c: blank ? RED : INK });
          }
          return '';
        }
        // practice: both ways
        const y0 = head(g, P, A, 'Roman numerals', key ? '(answer key)' : 'Write each number the other way.', !key) + 2;
        const max = +P.rmMax, r = makeRng(P.seed * 727 + 41), n = +P.rmN, seen = new Set(), Q = [];
        while (Q.length < n && seen.size < max) {
          let v;
          if (max > 3999) { const big = r() < 0.6; v = big ? (4 + Math.floor(r() * 996)) * 1000 + (r() < 0.5 ? 0 : Math.floor(r() * 1000)) : 1 + Math.floor(r() * 3999); }
          else v = 1 + Math.floor(r() * max);
          if (seen.has(v)) continue; seen.add(v); Q.push(v);
        }
        const half = Math.ceil(Q.length / 2), rh = Math.min(12, (A.y + A.h - y0 - 10) / half), cw = A.w / 2, sz = max > 3999 ? 3.6 : 4.2;
        g.text('Write in Roman numerals', A.x, y0 + 3, { size: 3.6, bold: true, c: col });
        g.text('Write as a number', A.x + cw, y0 + 3, { size: 3.6, bold: true, c: col });
        Q.forEach((v, i) => {
          const toR = i < half, x = A.x + (toR ? 0 : cw), yy = y0 + 10 + (toR ? i : i - half) * rh;
          g.text(`${(toR ? i : i - half) + 1}.`, x, yy, { size: 3.4, bold: true, c: GREY, free: true });
          const lx = x + 8;
          let w0;
          if (toR) { w0 = tw(M.num(v), sz); g.text(M.num(v), lx, yy, { size: sz, c: INK, free: true }); }
          else w0 = rText(g, romanBig(v), lx, yy, sz, { c: INK });
          g.text('=', lx + w0 + 2, yy, { size: sz, c: GREY, free: true });
          g.line(lx + w0 + 6, yy + 0.8, x + cw - 6, yy + 0.8, { c: '#9aa5ab', w: 0.25 });
          if (key) { if (toR) rText(g, romanBig(v), lx + w0 + 7, yy, sz, { c: RED, bold: true }); else g.text(M.num(v), lx + w0 + 7, yy, { size: sz, bold: true, c: RED, free: true }); }
        });
        return '';
      }
      defTemplate(493, 'roman-numerals', 'Roman numerals', CAT,
        'Roman numerals from 1 to 1 000 000: an info sheet with the seven symbols, the rules (adding, the six subtracting pairs, no more than three in a row), a place-by-place table, the bar that multiplies by 1000 and worked examples; a 1 to 100 chart, full or with boxes to fill in; and practice both ways up to 20, 100, 1000, 3999 or 1 000 000, with an answer key.',
        [pSel('rmSheet', 'Sheet', 'info', [['info', 'Info sheet: symbols and rules'], ['chart', 'Chart 1 to 100'], ['practice', 'Practice']], { rebuild: true }),
          Object.assign(pSel('rmBlank', 'Chart', 'full', [['full', 'All filled in'], ['some', 'Some boxes to fill in'], ['all', 'All boxes to fill in']]), { on: P => P.rmSheet === 'chart' }),
          ...[pSel('rmMax', 'Numbers up to', '100', [['20', '20'], ['100', '100'], ['1000', '1000'], ['3999', '3999'], ['1000000', '1 000 000']]),
            pSel('rmN', 'Problems per page', '20', [['12', '12'], ['20', '20'], ['30', '30']])].map(p => Object.assign(p, { on: P => P.rmSheet === 'practice' })),
          Object.assign(pInt('seed', 'Shuffle number (new problems)', 1, 1, 9999), { on: P => P.rmSheet !== 'info' }),
          Object.assign(pBool('key', 'Answer key on a second page', true), { on: P => P.rmSheet === 'practice' || (P.rmSheet === 'chart' && P.rmBlank !== 'full') }),
          pCol('rmCol', 'Colour', '#7d3c98')],
        drawRoman, { pages: P => ((P.rmSheet === 'practice' || (P.rmSheet === 'chart' && P.rmBlank !== 'full')) && P.key ? 2 : 1) });

      alsoIn('Teaching: maths sheets and charts', ['calc-methods', 'calc-practice', 'japanese-multiplication', 'roman-numerals']);
      return { METHODS, roman, romanBig, rText };
    })();
