    /**
     * LEARN A CRAFT: friendship bracelets, braids, macrame, pom-poms. The same rules as tpl-crafts2.js.
     */
    (() => {
      const { craft } = CRAFTS;

      // ---- paths ----
      // points about 1 apart along a smooth curve through p ([x, y, z]), each with its sideways direction
      const along = (p, step) => {
        const q = [];
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
          for (let k = 0; k < 16; k++) { const t = k / 16; q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)).concat([b[2] + (c[2] - b[2]) * t])); }
        }
        q.push(p[p.length - 1]);
        const out = []; let left = 0, s = 0;
        for (let i = 0; i < q.length; i++) {
          const L = i ? Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) : 0; s += L; left -= L;
          if (left <= 0 || i === q.length - 1) { const u = q[Math.max(0, i - 1)], v = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; out.push({ x: q[i][0], y: q[i][1], z: q[i][2], nx: -(v[1] - u[1]) / l, ny: (v[0] - u[0]) / l, s }); left = step || 1.2; }
        }
        return out;
      };
      const side = (a, o) => [a.x + a.nx * o, a.y + a.ny * o, a.z];
      // three strings folded in half, lying side by side along the path: six strands that end in three loops, one inside the other
      const folded = (p, cols, pitch, open, w) => {
        const A = along(p), S = A[A.length - 1].s, e = A[A.length - 1], tx = e.ny, ty = -e.nx;
        const off = (a, o) => { const t = Math.max(0, Math.min(1, (a.s - (S - 9)) / 9)); return o + open * t * t * (3 - 2 * t); };
        return cols.map((c, i) => {
          const o = pitch * (2.5 - i), r = o + open, arc = [];
          for (let k = 1; k < 8; k++) { const t = Math.PI * k / 8; arc.push([e.x + e.nx * r * Math.cos(t) + tx * r * Math.sin(t), e.y + e.ny * r * Math.cos(t) + ty * r * Math.sin(t), e.z]); }
          return { p: A.map(a => side(a, off(a, o))).concat(arc, A.slice().reverse().map(a => side(a, -off(a, o)))), c, w, n: 2 };
        });
      };
      // separate strands side by side along the path
      const ribbon = (p, cols, pitch, w, cut) => { const A = along(p); return cols.map((c, i) => ({ p: A.map(a => side(a, pitch * (i - (cols.length - 1) / 2))), c, w, n: 2, cut })); };
      // a three-strand braid along the path: each strand swings from side to side, over and under in turn
      const braid = (p, cols, o) => {
        o = o || {}; const A = along(p, 0.7), amp = o.amp || 1.5, len = o.len || 9;
        return cols.map((c, i) => ({ p: A.map(a => { const t = 2 * Math.PI * (a.s / len + i / 3), q = side(a, amp * Math.sin(t)); q[2] += 0.5 * Math.sin(2 * t); return q; }), c, w: o.w || 1.3, n: 2, cut: o.cut }));
      };

      // ---- the parts of a bracelet. m turns "down the bracelet" into a place in the picture ----
      const same = (u, v) => [u, v], lying = (x, y) => (u, v) => [x + v, y - u];
      // the tight knot that holds all the strings
      const bigKnot = (V, x, y, cols, m, k) => {
        m = m || same; k = k || 1;
        [-2, -1, 0, 1, 2].forEach(i => { const r = 3.5 - Math.abs(i) * 0.5; V.tube([[-r, 1.2], [0, 0.5], [r, -1.2]].map(q => m(x + q[0] * k, y + (q[1] + i * 1.35) * k)), cols[(i + 3) % cols.length], 1.35 * k, 'round'); });
      };
      // the loop above the knot: three folded strings
      const topLoop = (V, x, y, cols, m, len, o) => { o = o || {}; m = m || same; const a = m(x, y), b = m(x, y - (len || 6) / 2), c = m(x, y - (len || 6)); V.scene(folded([a.concat(1), b.concat(1), c.concat(1)], cols, o.pitch || 1.15, o.open || 1.6, o.w || 0.9)); };
      // one finished knot: two turns of string lying side by side
      const bead = (V, x, y, c, f, d, h, m) => {
        const a = Math.atan2(h, d) * f, L = Math.hypot(d, h) * 0.52, W = h * Math.cos(a) * 0.98, at = (u, v) => m(x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a));
        V.area([[-1, 0.1], [-0.82, -0.72], [-0.2, -1], [0.55, -0.95], [0.95, -0.45], [1, 0.1], [0.8, 0.75], [0.2, 1], [-0.55, 0.95], [-0.95, 0.5]].map(q => at(q[0] * L, q[1] * W)), c, { smooth: true, w: 0.4 });
        V.line([at(-0.25 * L * f, -0.72 * W), at(0.02 * L, 0), at(0.25 * L * f, 0.72 * W)], { smooth: true, w: 0.3 });
      };
      // strings and the knots tied so far. o: x, y = middle of the first row; from = the point all strings come from; cols = strings from left to right;
      // knots = [[k, row step, 1 | -1], ...] between places k and k + 1; end = y where strings run to; tail = { place: points }
      const weave = (V, o) => {
        const m = o.m || same, d = o.d, h = o.h, n = o.cols.length, X = p => o.x + (p - (n - 1) / 2) * d, Y = r => o.y + r * h;
        const at = o.cols.map((c, i) => i), path = o.cols.map((c, i) => (o.from ? [[o.from[0] + (i - (n - 1) / 2) * 0.9, o.from[1], 0]] : []).concat([[X(i), Y(-1.3), 0]])), beads = [];
        o.knots.slice().sort((a, b) => a[1] - b[1]).forEach(([k, r, f]) => {
          const A = at[k], B = at[k + 1], lead = f > 0 ? A : B; beads.push([(X(k) + X(k + 1)) / 2, Y(r), o.cols[lead], f]);
          [A, B].forEach(s => { path[s].push([(X(k) + X(k + 1)) / 2, Y(r), s === lead ? 1 : 0]); }); at[k] = B; at[k + 1] = A;
          [[B, k], [A, k + 1]].forEach(([s, p]) => path[s].push([X(p), Y(r + 1), 0]));
        });
        at.forEach((s, p) => { const t = (o.tail && o.tail[p]) || (o.gather && [[X(p), o.end, 0], [o.gather[0] + (p - (n - 1) / 2) * 0.9, o.gather[1], 0]]); path[s] = path[s].concat(t || [[X(p), o.end - 4, 0], [X(p), o.end, 0]]); });
        V.scene(path.map((p, i) => ({ p: p.filter((q, j) => !j || Math.hypot(q[0] - p[j - 1][0], q[1] - p[j - 1][1]) > 0.3).map(q => m(q[0], q[1]).concat(q[2])), c: o.cols[i], w: o.w || 1.8, n: 5 })));
        beads.forEach(b => bead(V, b[0], b[1], b[2], b[3], d, h, m));
        return { X, Y, cols: at.map(s => o.cols[s]) };
      };
      const stripeRows = (n, rows) => { const q = []; for (let r = 0; r < rows; r++) for (let k = 0; k < n - 1; k++) q.push([k, r * 2 + k, 1]); return q; };
      const veeRows = rows => { const q = []; for (let r = 0; r < rows; r++) q.push([0, r * 2, 1], [4, r * 2, -1], [1, r * 2 + 1, 1], [3, r * 2 + 1, -1], [2, r * 2 + 2, 1]); return q; };
      const tape = (V, x, y, w, h) => V.area([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2 + 0.4], [x + w / 2, y + h / 2 + 0.4], [x - w / 2, y + h / 2]], V.C.d, { w: 0.4 });
      // the taped loop and the knot under it
      const anchor = (V, x, y, cols, f) => { topLoop(V, x, y, cols, same, 5.2); tape(V, x, y - 5.6, 19, 3.4); bigKnot(V, x, y, cols, (u, v) => [x + (u - x) * (f || 1), v]); };
      const dim = (V, x1, x2, y, t) => { V.line([[x1, y], [x2, y]], { w: 0.5 }); [x1, x2].forEach(x => V.line([[x, y - 1.6], [x, y + 1.6]], { w: 0.5 })); V.label(t, (x1 + x2) / 2, y - 1.6); };

      // ---- tying one knot: f = 1 forward (to the right), -1 backward (to the left). S = the string(s) it goes round ----
      const R1 = [[24, -8, 1], [27.5, -2, 1], [29, 10, 1], [29, 42, 1]];       // the moving end: through the right hand, then down and off the picture
      const TIE = {
        four: [[-3.2, -15, 0], [-7, -8, 1], [-11, 0, 1], [-12.4, 5, 1], [-9, 9, 2], [0, 10.4, 2], [12, 9.4, 2], [22, 8.4, 1], [27, 11, 1], [29, 18, 1], [29.4, 42, 1]],
        through: [[-3.2, -15, 0], [-7, -8, 1], [-11, 0, 1], [-12.4, 5, 1], [-9, 9, 2], [0, 10.4, 2], [11, 9.4, 2], [16.4, 4, 1], [12.4, -1.2, 0], [3, -2.2, -2], [-3.4, -2.4, 0], [-5, -5.2, 2], [-1.6, -8, 3], [4, -8, 3], [14, -8.4, 2]].concat(R1),
        snug: [[-3.2, -15, 0], [-5.6, -10.6, 1], [-4.6, -5.6, 2], [0, -3.8, 2], [5, -4.4, 2], [7.4, -6.6, 1], [5.4, -8.4, 0], [2, -8.4, -2], [-1.6, -8.6, 0], [-2.2, -10.6, 2], [0.4, -12.4, 3], [5, -12, 3], [13, -9.8, 2]].concat(R1),
        again: [[-3.2, -15.4, 0], [-5, -12, 1], [-3.2, -9, 2], [1, -8.4, 2], [5, -9, 1], [5.6, -11.4, 0], [2.4, -12.4, -2], [-1, -12.2, 0], [-2, -9.6, 3], [-5, -5, 2], [-9.8, 2, 1], [-12.4, 8, 1], [-9, 12, 2], [0, 13.2, 2], [11, 12.2, 2], [16, 7, 1], [12, 2.4, 0], [3, 1.6, -2], [-3.2, 1.4, 0], [-4.4, -1.4, 2], [-0.6, -4, 3], [5, -4.6, 3], [14, -6.4, 2]].concat(R1)
      };
      const tying = (K, stage, f, o) => {
        o = o || {}; const V = K.view(0.72, 0, -2.2), C = V.C, q = p => p.map(a => [a[0] * f, a[1], a[2]]), all = o.all || [C.b, C.a, C.c], left = f > 0;
        const wait = (o.wait || [C.c, C.b, C.a, C.c]).map((c, i) => ({ p: q([[0.8 + i * 0.8, -15, 0], [6, -13.8 - i * 1.6, 0], [14, -14.2 - i * 2, 0], [26, -15.4 - i * 2.1, 0], [54, -17.8 - i * 2.3, 0]]), c, w: 1.4 }));
        const held = o.bundle ? o.bundle.map((c, i) => ({ p: q([[-1.4 + i * 0.7, -15, 0], [0.2 + i * 1.5, -10, 0], [i * 1.5 - 0.6, 0, 0], [i * 1.5 - 0.6, 12, 0], [i * 1.5 - 0.6, 42, 0]]), c, w: 1.1 })) : [{ p: q([[-0.8, -15, 0], [1.6, -10, 0], [2.4, 0, 0], [2.4, 12, 0], [2.4, 42, 0]]), c: o.held || C.a }];
        V.scene((o.bundle ? [] : wait).concat(held, [{ p: q(TIE[stage]), c: C.b }]));
        anchor(V, 0, -17, all, f);
        V.pinch(2.4 * f, 27, left ? -46 : 46, left);      // low, so that the place where the strings cross can be seen
        if (stage === 'four') V.pinch(22 * f, 8.6, left ? 8 : -8, !left); else V.pinch(24 * f, -7.6, left ? 4 : -4, !left);
        return { V, X: x => x * f, q };
      };

      // the wrist of an open left hand, palm up (the 3D hand model of tpl-crafts.js): its middle at (0, y), the fingers off the
      // top of the picture
      const openHand = (K, y) => {
        const k = 1.42, h = K.openPose(-2.1 * k, y - 24.6 * k, k, { thumb: 'out', b: 50 }), P = q => [-q[1] * k, y - q[0] * k];
        K.openBack(h); K.scene(K.openFingers(h)); K.openThumb(h);
        K.line([[20, 6.6], [16.5, 4.4], [11, 1.6], [5, 0.9]].map(P), { smooth: true, w: 0.28 }); K.line([[19, -8.4], [17.4, -4], [18.6, 1]].map(P), { smooth: true, w: 0.28 });      // two lines of the palm
      };

      craft(883, 'learn-friendship-bracelets', 'Friendship bracelets', 'Two pages of pictures for a first friendship bracelet: the forward and backward knots, a striped, a V-pattern and a spiral bracelet, and how to tie it on.', {
        subs: ['One small knot, tied again and again, makes the whole bracelet. This page: a bracelet with slanted stripes.', 'A knot that goes the other way, two more patterns, and how to finish and tie on your bracelet.'],
        need: [['string', 'Embroidery floss in 3 colours, 2 m of each (or thin yarn, which is quicker)'], ['scissors', 'Scissors'], ['tape', 'Tape, to hold the bracelet to the table'], ['ruler', 'A ruler or a measuring tape']],
        home: ['String: crochet cotton, kitchen string, or strong yarn all work. It must not stretch or break when you pull it.',
          'No tape? Clip the loop in a clipboard, or close a book on it and put something heavy on top.',
          'No ruler? 2 m is about the height of a door.'],
        make: ['The striped bracelet, in thin yarn: 5 knots in each row, about 25 rows. Floss is thinner and needs about 50 rows.', 'In a hurry? Make the spiral. It uses one knot only, and a key ring needs just 6 cm.'],
        wrong: ['The wrong colour shows? Hold the other string straight and tight. The string that makes the 4 is the one you see.', 'Gaps or bumps? Tie each knot 2 times, and pull each one up to the row above.', 'A wrong knot? Pick it open with a pin or a toothpick before you tie the next one.'],
        pages: [[
          ['Cut 3 strings, one of each colour, each 2 m long. (An adult helps with the scissors.)', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c];
            V.scene(c.map((k, i) => ({ p: [[-33, -5 + i * 3, 0], [-26, -4 + i * 3, 0], [-10, -4 + i * 3.6, 0], [6, -5 + i * 4.6, 0], [18, -9 + i * 8, 0], [31, -14 + i * 13, 0]], c: k, cut: [1] })));
            c.forEach((k, i) => V.ball(31, -14 + i * 13, 5.6, k)); V.scissors(8, 14.5, -82, 0.95); dim(V, -33, 8, -12, '2 m');
          }],
          ['Put the strings side by side and fold them in half. Now you have 6 strands.', K => {
            const V = K.view(0.8), C = V.C, A = folded([[-35, 1, 0], [-18, 1, 0], [0, 1, 0], [18, 1, 0]], [C.b, C.a, C.c], 2.1, 1.4, 1.5).map(s => Object.assign(s, { cut: [1, 1] }));
            V.scene(A); V.label('fold', 28, 2, { align: 'left' }); V.label('6 ends', -30, -9); V.arrow([[4, 16], [16, 18], [26, 14]].reverse());
          }],
          ['Tie one knot with the folded end, using all the strands together. Leave a loop 2 cm long.', K => {
            const V = K.view(0.66, 0, 1), C = V.C;
            V.scene(folded([[-50, 10, 0], [-34, 9, 0], [-18, 8, 0], [0, 8, 2], [14, 7, 1], [22, -1, 0], [19, -13, 0], [6, -19, 0], [-8, -15, 1], [-15, -3, 2], [-14, 10, 2], [-8, 19, 1], [1, 19, 0], [6, 10, -2], [8, 0, 0], [13, -10, 2], [23, -18, 3], [31, -20, 2]], [C.b, C.a, C.c], 1.4, 2, 1.05));
            V.label('loop', 32, -9); V.label('long ends', -33, 21); V.arrow([[14, 13], [28, 6], [33, -4]]);
          }],
          ['Pull the knot tight. Tape the loop to the table. Sort the strings: 3 colours, then the same 3.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.b, C.a, C.c];
            V.scene(c.map((k, i) => { const x = (i - 2.5); return { p: [[x * 0.8, -11, 0], [x * 3.4, -3, 0], [x * 7.6, 6, 0], [x * 9.6, 15, 0], [x * 10, 30, 0]], c: k }; }));
            anchor(V, 0, -13, [C.b, C.a, C.c]); V.label('tape', 13, -18, { align: 'left' }); V.label('loop', -7, -22.4, { align: 'right' });
            [1, 2, 3, 4, 5, 6].forEach(i => V.num(i, (i - 3.5) * 10 - 4.6, 18));
          }],
          ['The knot: lay string 1 across the top of string 2. The two strings make the shape of a 4.', K => {
            const T = tying(K, 'four', 1), V = T.V; V.num(1, -14, -5); V.num(2, 7, -3); V.arrow([[6, 14], [18, 13.4]]);
          }],
          ['Take the end of string 1 under string 2, and bring it up through the hole of the 4.', K => {
            const T = tying(K, 'through', 1), V = T.V; V.num(1, -13, -5); V.num(2, 7, 4); V.label('hole', -5, 5); V.arrow([[20, 5.6], [19.4, 0], [15, -4]]);
          }],
          ['Hold string 2 straight and tight. Pull string 1 until its loop slides up to the top.', K => {
            const T = tying(K, 'snug', 1), V = T.V; V.num(1, -10, -12); V.num(2, 7, 4); V.arrow([[-9, 7], [-9, -4]]); V.label('hold tight', 6, 11, { align: 'left' });
          }],
          ['Do steps 5 to 7 once more with the same two strings. 2 times makes 1 finished knot.', K => {
            const T = tying(K, 'again', 1), V = T.V; V.label('1st time', -8, -11, { align: 'right' }); V.label('2nd time', -14, 2, { align: 'right' }); V.arrow([[20, 8.4], [19.6, 3], [15.6, -1.4]]);
          }],
          ['Let go of string 2. Now tie string 1 round string 3 in the same way, 2 times.', K => {
            const V = K.view(0.72, 0, -2.2), C = V.C;
            const W = [[-2.6, -15, 0], [-6, -9.6, 1], [-6.4, -4, 1], [-7.4, 3, 1], [-5, 8.6, 2], [4, 10.4, 2], [13, 9.4, 2], [17.6, 4.4, 1], [14, -0.2, 0], [5, -1.2, -2], [0.6, -1.6, 0], [-0.6, -4.4, 2], [2.4, -7, 3], [8, -7.4, 3], [15, -8, 2]].concat(R1);
            V.scene([C.b, C.a, C.c].map((c, i) => ({ p: [[1.2 + i * 0.8, -15, 0], [6, -13.8 - i * 1.6, 0], [14, -14.2 - i * 2, 0], [26, -15.4 - i * 2.1, 0], [54, -17.8 - i * 2.3, 0]], c, w: 1.4 })).concat([
              { p: [[-1.6, -15, 0], [-6, -9.6, 0], [-12, -4.4, 0], [-20, 0, 0], [-54, 8, 0]], c: C.a }, { p: [[0, -15, 0], [4.4, -10, 0], [5.4, 0, 0], [5.4, 12, 0], [5.4, 42, 0]], c: C.c }, { p: W, c: C.b }]));
            bead(V, -6, -9.6, C.b, 1, 5.6, 3, same); anchor(V, 0, -17, [C.b, C.a, C.c]); V.pinch(5.4, 27, -46, true); V.pinch(24, -7.6, 4, false);
            V.num(1, -11, 3.4); V.num(2, -22, -5); V.num(3, 10, 4);
          }],
          ['Go on with strings 4, 5 and 6. That is 1 row: 5 knots. String 1 is now on the right.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.b, C.a, C.c];
            weave(V, { x: -4, y: -6, d: 5.8, h: 3.1, from: [-4, -15], cols: c, knots: stripeRows(6, 1), end: 30, tail: { 5: [[14, 12, 0], [20, 13.4, 0], [25, 15, 0], [27, 20, 0], [27.4, 30, 0]] } });
            anchor(V, -4, -17, [C.b, C.a, C.c]); V.pinch(21, 13.4, 6, false); V.num(1, 17, 7); V.label('row 1', 13.4, -5, { align: 'left' });
          }],
          ['Start the next row with the string that is now first on the left. Tie it to all the others.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.b, C.a, C.c];
            weave(V, { x: -4, y: -6, d: 5.8, h: 3.1, from: [-4, -15], cols: c, knots: stripeRows(6, 1).concat([[0, 2, 1], [1, 3, 1]]), end: 30, tail: { 2: [[-5.6, 9.4, 3], [0, 12.6, 3], [8, 13, 3], [17, 13.2, 3], [23, 14, 2], [26.6, 19, 1], [27, 30, 1]] } });
            anchor(V, -4, -17, [C.b, C.a, C.c]); V.pinch(21, 13.4, 6, false); V.label('row 1', 13.4, -5, { align: 'left' }); V.label('row 2', -21, 1.4, { align: 'right' });
          }],
          ['Keep going until the knots are 15 cm long. Every row makes one slanted stripe.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.b, C.a, C.c], m = lying(0, 3);
            weave(V, { x: 0, y: -18, d: 3.8, h: 2, from: [0, -24.6], cols: c, knots: stripeRows(6, 10), end: 42, w: 1.5, m });
            topLoop(V, 0, -26, [C.b, C.a, C.c], m, 6); V.box(-34.6, -6.6, 3.6, 19, C.d); bigKnot(V, 0, -26, [C.b, C.a, C.c], m); dim(V, -21, 27, -12, '15 cm');
          }]
        ], [
          ['Backward knot: start on the right. Lay the last string across the next one, to the left.', K => {
            const T = tying(K, 'four', -1, {}), V = T.V; V.arrow([[-6, 14], [-18, 13.4]]); V.label('last string', 14, -4, { align: 'left' });
          }],
          ['Take it under, up through the hole, and pull it up. Do it 2 times, as in steps 5 to 8.', K => {
            const T = tying(K, 'through', -1, {}), V = T.V; V.label('hole', 5, 5); V.arrow([[-20, 5.6], [-19.4, 0], [-15, -4]]);
          }],
          ['V pattern: make a new start (steps 1 to 4). Put the colours in order 1, 2, 3, 3, 2, 1.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.c, C.a, C.b];
            V.scene(c.map((k, i) => { const x = (i - 2.5); return { p: [[x * 0.8, -11, 0], [x * 3.4, -3, 0], [x * 7.6, 6, 0], [x * 9.6, 15, 0], [x * 10, 30, 0]], c: k }; }));
            anchor(V, 0, -13, [C.b, C.a, C.c]); [1, 2, 3, 3, 2, 1].forEach((n, i) => V.num(n, (i - 2.5) * 10 + (i < 3 ? -4.6 : 4.6), 18));
          }],
          ['Take the first string on the left. Tie 2 forward knots with it, and stop in the middle.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.c, C.a, C.b];
            weave(V, { x: 0, y: -5, d: 6.4, h: 3.4, from: [0, -15], cols: c, knots: [[0, 0, 1], [1, 1, 1]], end: 30 });
            anchor(V, 0, -17, [C.b, C.a, C.c]); V.arrow([[-22.6, -5], [-17.4, -5]]); V.label('forward', -23.4, -4, { align: 'right' });
          }],
          ['Take the last string on the right. Tie 2 backward knots with it, and stop in the middle.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.c, C.a, C.b];
            weave(V, { x: 0, y: -5, d: 6.4, h: 3.4, from: [0, -15], cols: c, knots: [[0, 0, 1], [1, 1, 1], [4, 0, -1], [3, 1, -1]], end: 30 });
            anchor(V, 0, -17, [C.b, C.a, C.c]); V.arrow([[22.6, -5], [17.4, -5]]); V.label('backward', 23.4, -4, { align: 'left' });
          }],
          ['The same colour meets in the middle. Tie those two strings with 1 forward knot: a V.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.c, C.a, C.b];
            weave(V, { x: 0, y: -5, d: 6.4, h: 3.4, from: [0, -15], cols: c, knots: veeRows(1), end: 30 });
            anchor(V, 0, -17, [C.b, C.a, C.c]); V.arrow([[0, 15], [0, 6.4]]);
          }],
          ['Start again with the two outside strings. Every row adds one more V. Make 15 cm.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.c, C.a, C.b], m = lying(0, 3);
            weave(V, { x: 0, y: -18, d: 3.8, h: 2, from: [0, -24.6], cols: c, knots: veeRows(11), end: 42, w: 1.5, m });
            topLoop(V, 0, -26, [C.b, C.a, C.c], m, 6); V.box(-34.6, -6.6, 3.6, 19, C.d); bigKnot(V, 0, -26, [C.b, C.a, C.c], m); dim(V, -21, 27, -12, '15 cm');
          }],
          ['Spiral: hold 5 strings together. Tie string 1 round all 5 with the forward knot.', K => {
            const c = K.C, T = tying(K, 'through', 1, { bundle: [c.a, c.c, c.b, c.a, c.c] }), V = T.V; V.num(1, -13, -5); V.label('hole', -5.6, 5); V.label('5 strings', 8, -12.4, { align: 'left' }); V.arrow([[20, 5.6], [19.4, 0], [15, -4]]);
          }],
          ['Tie the same knot over and over. A spiral grows by itself. New colour? Swap the tying string.', K => {
            const V = K.view(0.8), C = V.C, cs = [C.b, C.a, C.c];
            V.scene([C.a, C.c, C.b, C.a, C.b].map((c, i) => ({ p: [[i - 2, -15, 0], [i * 1.3 - 2.6, -10, 0], [i * 1.4 - 2.8, 12, 0], [i * 3 - 6, 22, 0], [i * 3.4 - 6.8, 30, 0]], c, w: 1.2 })).concat([{ p: [[3, 10, 1], [8, 11.6, 1], [18, 12, 1], [24, 13, 1], [27, 18, 1], [27.6, 30, 1]], c: C.c }]));
            for (let i = 0; i < 12; i++) V.tube([[-3.2, -11.4 + i * 1.95], [0, -10.7 + i * 1.95], [3.2, -10 + i * 1.95]], cs[Math.floor(i / 4)], 1.7, 'round');
            for (let i = 0; i < 12; i++) { const t = i * 0.8 - 1.5, u = 3.9 * Math.sin(t); if (Math.cos(t) > -0.25) V.oval(u, -10.7 + i * 1.95 + u * 0.22, 2, 1.35, cs[Math.floor(i / 4)], { rot: 0.6 }); }
            anchor(V, 0, -17, cs); V.pinch(21, 12.4, 4, false); V.arrow([[-9, -9], [-12, -2], [-9, 5]]);
          }],
          ['To finish any bracelet: tie all 6 strings in one knot, close to the last row of knots.', K => {
            const V = K.view(0.66, 0, 1), C = V.C, c = [C.b, C.a, C.c, C.c, C.a, C.b];
            const W = weave(V, { x: 0, y: -57, d: 2.6, h: 1.5, cols: c, knots: veeRows(10), end: -22, w: 1.05, m: lying(0, 9) });
            const R = ribbon([[-18, 9, 0], [-12, 8.6, 0], [0, 8, 2], [14, 7, 1], [22, -1, 0], [19, -13, 0], [6, -19, 0], [-8, -15, 1], [-15, -3, 2], [-14, 10, 2], [-8, 19, 1], [1, 19, 0], [6, 10, -2], [8, 0, 0], [13, -10, 2], [23, -18, 3], [34, -22, 2], [52, -26, 2]], W.cols.slice().reverse(), 1.4, 1.05);
            R.forEach((s, i) => { s.p = [[-22.4, 9 - W.X(5 - i), 0], [-21, 9 - W.X(5 - i), 0]].concat(s.p); }); V.scene(R); V.arrow([[28, -10], [40, -14]]);
          }],
          ['Make 2 braids from the loose ends, 3 strings in each, 8 cm long. Knot them and trim the ends.', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c, C.c, C.a, C.b], m = lying(0, 0);
            V.scene([].concat(braid([[-16, -1.4, 0], [-8, -5, 0], [2, -8, 0], [22, -8, 0]], [C.b, C.a, C.c]), braid([[-16, 1.4, 0], [-8, 5, 0], [2, 8, 0], [22, 8, 0]], [C.c, C.a, C.b])));
            [-8, 8].forEach(y => { V.scene([C.b, C.a, C.c].map((k, i) => ({ p: [[22, y + (i - 1) * 0.9, 0], [26, y + (i - 1) * 1.8, 0], [30, y + (i - 1) * 2.4, 0]], c: k, w: 1.3, cut: [0, 1] }))); bigKnot(V, 0, 22.6, [C.b, C.a, C.c], lying(0, y), 0.62); });
            weave(V, { x: 0, y: -52, d: 3, h: 1.7, cols: c, knots: veeRows(8), end: -21.4, gather: [0, -16], w: 1.2, m }); bigKnot(V, 0, -16, [C.b, C.a, C.c], m); dim(V, -10, 20, -14.6, '8 cm');
          }],
          ['Put it round your wrist. Push one braid through the loop, then tie the two braids together.', K => {
            const V = K.view(0.47, 0, 10), C = V.C, c = [C.b, C.a, C.c, C.c, C.a, C.b], m = lying(0, 0);
            openHand(K, 5.6);
            weave(V, { x: 0, y: -24, d: 2.2, h: 1.25, cols: c, knots: veeRows(3), end: -13.4, gather: [0, -11], w: 0.9, m }); weave(V, { x: 0, y: 15, d: 2.2, h: 1.25, from: [0, 11], cols: c, knots: veeRows(4), end: 34, w: 0.9, m });
            [-1, 1].forEach(f => { V.area([[19.4 * f, -8], [48 * f, -8], [48 * f, 8], [19.4 * f, 8]], '#ffffff', { none: true }); V.line([[18.6 * f, -6.8], [19.5 * f, -5], [19.6 * f, 0], [19.5 * f, 5], [18.6 * f, 6.8]], { smooth: true, w: 0.45 }); });
            V.scene(folded([[-11, 0, 1], [-7, 0, 1], [-3, 0, 1]], [C.b, C.a, C.c], 1, 2, 0.85).concat(braid([[11, -1, 0], [7, -3, 0], [2, -2.4, -2], [-3, -0.6, -2], [-5.4, 2, 3], [-5.4, 7, 4], [-4, 11.4, 2]], [C.b, C.a, C.c], { amp: 1.1, w: 1, len: 7 }), braid([[11, 1, 0], [7.6, 3.4, 0], [6, 8, 0], [6, 11.4, 0]], [C.c, C.a, C.b], { amp: 1.1, w: 1, len: 7 })));
            [-4, 6].forEach(x => { V.scene([C.b, C.a, C.c].map((k, i) => ({ p: [[x + (i - 1) * 0.6, 11.4, 0], [x + (i - 1) * 1.6, 14, 0], [x + (i - 1) * 2, 16, 0]], c: k, w: 1, cut: [0, 1] }))); bigKnot(V, x, 11.8, [C.b, C.a, C.c], same, 0.5); });
            bigKnot(V, 0, -11, [C.b, C.a, C.c], m, 0.75); bigKnot(V, 0, 11, [C.b, C.a, C.c], m, 0.75); V.label('loop', -23, -4.6, { align: 'right' }); V.line([[-22.4, -5.4], [-12, -2.6]], { w: 0.4 });
          }]
        ]]
      });

      // ---- braids and cords ----
      // strands twisted round each other along a path; f = 1 or -1: which way they turn
      const twist = (p, cols, o) => {
        const A = along(p, 0.5);
        return cols.map((c, i) => ({ p: A.map(a => { const t = 2 * Math.PI * (a.s / o.len + i / cols.length) * (o.f || 1) + (o.t || 0), q = side(a, o.amp * Math.sin(t)); q[2] = q[2] * (o.zk || 1) + Math.cos(t); return q; }), c, w: o.w || 1.5, n: 2, cut: o.cut }));
      };
      // strands side by side that change places, one move at a time. moves: [['R' | 'L', y, height], ...]; D = how far apart they are
      // 3 strands: the outside one goes over the next one. 4 strands: it goes behind two, then back over one.
      const plait = (cols, o) => {
        const n = cols.length, X = k => (o.x || 0) + (k - (n - 1) / 2) * o.D, at = cols.map((c, i) => i), P = cols.map((c, i) => [[(o.x || 0) + (i - (n - 1) / 2) * 0.9, o.top, 0], [X(i), o.moves[0] ? o.moves[0][1] : o.y0, 0]]);
        o.moves.forEach(([d, y, h]) => {
          const k = j => (d === 'R' ? n - 1 - j : j), add = (j, q) => P[at[k(j)]].push(...q.map(v => [X(k(v[0])), y + v[1] * h, v[2]]));
          if (n === 3) { add(0, [[0.5, 0.5, 2], [1, 1, 0]]); add(1, [[0.5, 0.5, -1], [0, 1, 0]]); add(2, [[2, 1, 0]]); const a = at[k(0)]; at[k(0)] = at[k(1)]; at[k(1)] = a; }
          else { add(0, [[1, 0.2, -3], [2, 0.36, -3], [2.36, 0.52, 0], [2, 0.7, 3], [1.4, 0.84, 2], [1, 1, 0]]); add(1, [[0.5, 0.34, 0], [0, 0.8, 0], [0, 1, 0]]); add(2, [[2, 0.5, 0], [2, 1, 0]]); add(3, [[3, 1, 0]]); const a = at[k(0)]; at[k(0)] = at[k(1)]; at[k(1)] = a; }
        });
        at.forEach((s, j) => { const e = P[s][P[s].length - 1]; P[s].push([X(j) * (o.k || 1), (e[1] + o.end) / 2, 0], [X(j) * (o.k || 1), o.end, 0]); });
        return P.map((p, i) => ({ p, c: cols[i], w: o.w || 2 }));
      };
      // the knot at the start, its short ends under a piece of tape
      const start = (V, x, y, cols) => { V.scene(ribbon([[x, y, 0], [x, y - 4, 0], [x, y - 9, 0]], cols, 1.9, 1.7, [0, 1])); tape(V, x, y - 5.2, 17, 3.4); bigKnot(V, x, y, cols); };
      // two strands tied round an upright rod at x, the knot on the right (f = 1) or the left (-1); the strands go on from the knot
      const tied = (x, y, r, f, cols) => cols.map((c, i) => { const u = (i - 0.5) * 2.6, k = x + f * (r + 5); return { p: [[k, y + u * 0.3, 1], [x + f * r * 0.6, y + u - 0.6, 2], [x, y + u - 0.8, 3], [x - f * (r + 1), y + u, 0], [x, y + u + 0.9, -3], [x + f * r * 0.6, y + u + 0.8, -2], [k, y + u * 0.3 + 0.4, 0], [k + f * 2, y + 3 + i, 0], [k + f * 2.4, y + 6 + i * 1.6, 0]], c, w: 1.5, cut: [0, 1] }; });
      const post = (V, x, y1, y2) => ({ rod: [x, y2, x, y1], w: 4.4, c: V.C.wood, z: 0 });
      // the twisted-cord set-up: the chair post on the left, the strands tied to it, the middle part, and (o.pen) the pencil they are tied to
      const cord = (V, c, mid, o) => {
        o = o || {}; const C = V.C, y = o.y == null ? -1 : o.y, P = o.pen || [27, -1, -1];
        V.scene([post(V, -22, -40, 40)].concat(tied(-22, y, 2.1, 1, c), [{ rod: [P[0], 13 + P[1], P[0], -11.4 + P[1]], w: 3.2, c: C.d, z: 0 }], tied(P[0], P[1], 1.6, P[2], c), mid));
        bigKnot(V, 0, 0, c, lying(-14.6, y), 0.5); bigKnot(V, 0, 0, c, lying(P[0] + P[2] * 6.4, P[1]), 0.5);
      };

      craft(884, 'learn-braids', 'Braids and twisted cord', 'Two pages of pictures for three kinds of cord: a braid with three strands, a twisted cord that winds itself up, and a round braid with four strands.', {
        subs: ['Three ways to turn yarn into strong cord. The arrow shows the strand that moves.', 'Twisted cord and round braid.'],
        need: [['yarn', 'Yarn or string in 2 to 4 colours'], ['scissors', 'Scissors'], ['tape', 'Tape'], ['pencil', 'A pencil, for the twisted cord']],
        home: ['Strands: strips 2 cm wide, cut from an old T-shirt, make a thick, soft braid.', 'No tape? Tie the strands to a chair or a door handle.'],
        make: ['A bracelet: braid 3 strands, each 40 cm long.', 'A cord for a gift or a bag: 2 strands of 2 m make about 80 cm of twisted cord.'],
        wrong: ['The braid leans to one side? Pull left and right equally hard.', 'The twisted cord is loose? Turn the pencil many more times before you fold it.'],
        pages: [[
          ['Cut 3 strands of yarn, one of each colour, each 1 m long. (An adult helps with the scissors.)', K => {
            const V = K.view(0.8), C = V.C, c = [C.b, C.a, C.c];
            V.scene(c.map((k, i) => ({ p: [[-33, -5 + i * 3, 0], [-26, -4 + i * 3, 0], [-10, -4 + i * 3.6, 0], [6, -5 + i * 4.6, 0], [18, -9 + i * 8, 0], [31, -14 + i * 13, 0]], c: k, cut: [1] })));
            c.forEach((k, i) => V.ball(31, -14 + i * 13, 5.6, k)); V.scissors(8, 14.5, -82, 0.95); dim(V, -33, 8, -12, '1 m');
          }],
          ['Tie the 3 strands together in one knot. Tape the ends to the table. Spread the strands out.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.c, C.b];
            V.scene(plait(c, { D: 13, y0: 2, top: -12, end: 30, moves: [], k: 1.15 })); start(V, 0, -13, c); V.label('tape', 11, -17, { align: 'left' });
            V.label('left', -19, 10, { align: 'right' }); V.label('middle', 7.6, 17); V.label('right', 19, 10, { align: 'left' });
          }],
          ['Lift the right strand over the middle one. Now the right strand is in the middle.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.c, C.b];
            V.scene(plait(c, { D: 12, top: -12, end: 34, moves: [['R', -4, 14]] })); start(V, 0, -13, c); V.arrow([[15, -5], [12, 1], [5, 5.4]]);
          }],
          ['Lift the left strand over the one that is now in the middle.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.c, C.b];
            V.scene(plait(c, { D: 12, top: -13, end: 34, moves: [['R', -8, 9], ['L', 1, 12]] })); start(V, 0, -14, c); V.arrow([[-15, -1], [-12.6, 5], [-5.4, 9]]);
          }],
          ['Go on: right over the middle, left over the middle. Pull the strands snug each time.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.c, C.b], B = braid([[0, -13, 0], [0, -4, 0], [0, 5, 0]], c, { amp: 2.2, len: 9, w: 1.9 });
            const E = [[[0, 8], [0, 14], [0, 34]], [[-5, 9], [-13, 13], [-25, 17], [-54, 24]], [[5, 9], [13, 13], [25, 17], [54, 24]]];
            V.scene(B.map((s, i) => Object.assign(s, { p: s.p.concat(E[i].map(q => q.concat(0))) }))); start(V, 0, -14, c); V.pinch(-17, 14.4, -20, true); V.pinch(17, 14.4, 20, false);
          }],
          ['Stop 5 cm before the ends. Tie all 3 strands in one knot, and trim the ends.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.c, C.b], m = lying(0, 0);
            V.scene(braid([[-44, 0, 0], [-20, 0, 0], [9, 0, 0]], c, { amp: 2.2, len: 9, w: 1.9 }).concat(c.map((k, i) => ({ p: [[9, (i - 1) * 1.4, 0], [14, (i - 1) * 3, 0], [23, (i - 1) * 5, 0]], c: k, w: 1.9, cut: [0, 1] }))));
            bigKnot(V, 0, 10, c, m); V.scissors(26, 13, -96, 0.95);
          }]
        ], [
          ['Twisted cord: tie 2 strands, each 2 m long, to the back of a chair. Tie the other ends to a pencil.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.b];
            cord(V, c, ribbon([[-14.6, -1, 0], [0, -0.4, 0], [20.6, -1, 0]], c, 2.2, 1.5)); V.label('chair', -19, -15, { align: 'left' }); V.label('pencil', 24, -11, { align: 'right' });
          }],
          ['Pull the strands tight. Turn the pencil round and round like a propeller, always the same way.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.b];
            cord(V, c, twist([[-14.6, -1, 0], [3, -1, 0], [20.6, -1, 0]], c, { amp: 0.9, len: 5, f: 1 })); V.pinch(27, 10, 40, false); V.line(Array.from({ length: 17 }, (_, i) => { const t = i * Math.PI / 40; return [27 - 5 * Math.sin(t), -1 - 14.5 * Math.cos(t)]; }), { w: 0.4, dash: [1.2, 1] }); V.arrow([[27.4, -15.6], [30, -13.4], [31.6, -8.6], [32, -4]]);
          }],
          ['When the cord wants to curl up, hold the middle. Bring the pencil to the chair. Keep it tight.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.b];
            cord(V, c, twist([[-14.6, -8, 0], [0, -7.4, 0], [16, -5.4, 0], [22, -3, 0], [23.6, 0, 0], [22, 3, 0], [16, 5.4, 0], [3, 8, 0], [-7.8, 8.4, 0]], c, { amp: 0.9, len: 5, f: 1 }), { y: -8, pen: [-14.2, 8.4, 1] });
            V.pinch(23.6, 0, 0, false); V.pinch(-14.2, 18, -40, true);
          }],
          ['Let go of the middle. The 2 halves wind round each other. Knot the ends together, then take them off the chair and the pencil.', K => {
            const V = K.view(1.25, -2, 0), C = V.C, c = [C.a, C.b];
            const H = twist([[-16, 0, 0], [0, 0, 0], [17, 0, 0]], [0, 1], { amp: 1.7, len: 10, f: -1, w: 1 }), S = [];
            H.forEach((h, j) => { const e = h.p[h.p.length - 1], f = j ? 1 : -1; S.push(...twist(h.p.concat([[e[0] + 2.4, e[1] + f * 0.6, e[2]], [e[0] + 4.6, f * 1.8, 0], [e[0] + 5.6, 0, 0]]), c, { amp: 0.75, len: 4.2, f: 1, zk: 2.4, w: 1.3, t: j * Math.PI })); });
            S.push(...[0, 1, 2, 3].map(i => { const a = (i - 1.5) * 0.36; return { p: [[-16, (i - 1.5) * 0.7, 0], [-16 - 4 * Math.cos(a), 5 * Math.sin(a), 0], [-16 - 8 * Math.cos(a), 9 * Math.sin(a), 0]], c: c[i % 2], w: 1.3, cut: [0, 1] }; }));
            V.scene(S); bigKnot(V, 0, 0, c, lying(-16, 0), 0.6); V.label('loop', 22.6, -6.4); V.label('knot', -16, -6.4);
          }],
          ['Round braid, 4 strands: take the right strand behind the next 2, then back over 1.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.c, C.d, C.b];
            V.scene(plait(c, { D: 10, top: -13, end: 34, moves: [['R', -5, 20]] })); start(V, 0, -14, c); V.arrow([[16, 4], [6, 1.4], [-6.4, 3.4], [-9, 7], [-4, 9.4]]); V.label('behind 2', 18, -4, { align: 'left' }); V.label('over 1', -19, 6, { align: 'right' }); V.line([[-18.4, 5], [-5, 9]], { w: 0.4 });
          }],
          ['Then the left strand: behind 2, back over 1. Go on, right and left, to make a round cord.', K => {
            const V = K.view(0.8), C = V.C, c = [C.a, C.c, C.d, C.b];
            V.scene(plait(c, { D: 10, top: -14, end: 34, moves: [['R', -9, 11], ['L', 2, 18]] })); start(V, 0, -15, c); V.arrow([[-17, 9], [-9, 6], [0, 7], [4, 10.6]]);
          }]
        ]]
      });

      // ---- macrame ----
      // a cord folded over a rod at height y (r: half the rod's thickness): its legs come over the rod in front, and the loop
      // either hangs behind ('hang') or wraps round both legs in front, b below the rod. L, R: where the legs go on to
      const lark = (x, y, c, st, L, R, o) => {
        o = o || {}; const r = o.r || 2.2, g = o.g || 2, f = q => [x + q[0], y + q[1], q[2]], w = o.w || 1.9;
        const top = [[-g, r + 1.2, 0], [-g, r * 0.6, 2], [-g * 0.96, -r * 0.6, 2], [-g * 0.9, -r - 0.5, 0], [-g * 0.96, -r * 0.6, -2], [-g, r * 0.6, -2]];
        const mid = st === 'hang' ? [[-g - 4, r + 7, -2], [0, r + 12, -2], [g + 4, r + 7, -2]]
          : (b => [[-g, b - 0.6, -1.5], [-g - 1.6, b + 0.2, 0], [-g + 0.2, b + 1.2, 2.5], [g - 0.2, b + 1.2, 2.5], [g + 1.6, b + 0.2, 0], [g, b - 0.6, -1.5]])(st === 'loose' ? r + 9 : r + 2.2);
        const p = L.slice().reverse().concat(top.map(f), mid.map(f), top.slice().reverse().map(q => f([-q[0], q[1], q[2]])), R);
        return { p, c, w, n: 5 };
      };
      // the stick, taped to the table at both ends
      const STICK = -17, stick = V => ({ rod: [-60, STICK, 60, STICK], w: 4.4, c: V.C.wood, z: 0 });
      const tapes = V => [-24, 24].forEach(x => tape(V, x, STICK, 5, 7));
      // half a square knot, in the box from y to y + h: the strand that starts on the left (or on the right, f = -1) makes the 4.
      // a: how far out the knotting strands go. Returns [the points of the strand that makes the 4, the points of the other one]
      const half = (y, h, a, f, z) => {
        z = z || 0; const P = q => [f * q[0], y + q[1] * h, q[2] + z];
        return [[[-a, 0, 0], [-a - 0.5, 0.3, 0], [-a + 0.7, 0.5, 1], [0, 0.54, 2.5], [a - 0.3, 0.58, -0.5], [a + 0.6, 0.78, 0], [a, 1, 0]].map(P),
          [[a, 0, 0], [a + 0.5, 0.32, 1], [a + 0.6, 0.6, 2], [a - 0.6, 0.78, 0], [0, 0.8, -2.5], [-a + 1.2, 0.74, -1.5], [-a + 1.4, 0.4, 0.5], [-a - 0.5, 0.28, 2.5], [-a - 1.4, 0.52, 1], [-a - 0.7, 0.82, 0], [-a, 1, 0]].map(P)];
      };
      // strands 1 and 4 through a list of half knots: [[y, h, a, f], ...]; then on to the points in end1 and end4
      const knots = (H, s1, s4, e1, e4) => {
        let L = s1, R = s4;
        H.forEach(([y, h, a, f]) => { const [A, B] = half(y, h, a, f); if (f > 0) { L.push(...A.slice(1)); R.push(...B.slice(1)); const t = L; L = R; R = t; } else { R.push(...A.slice(1)); L.push(...B.slice(1)); const t = L; L = R; R = t; } });
        return [s1, s4];
      };
      // the 4 strands: 2 cords on lark's heads at x = -4 and 4. H: the half knots; ends: the 4 strands' last points
      const cords = (V, H, o) => {
        o = o || {}; const C = V.C, y = STICK, a1 = o.a1 || 7, ys = o.ys || 0, e = o.end || 34;
        const s1 = [[-6, y + 3.4, 0], [-a1, ys - 2, 0], [-a1, H.length ? H[0][0] : ys, 0]], s4 = [[6, y + 3.4, 0], [a1, ys - 2, 0], [a1, H.length ? H[0][0] : ys, 0]];
        const [L, R] = knots(H, s1, s4);
        const tail = (p, side) => { const q = p[p.length - 1]; return p.concat(o.tails ? o.tails[side](q) : [[q[0], (q[1] + e) / 2, 0], [q[0], e, 0]]); };
        // which strand ends on which side: 1 ends on the right after an odd number of half knots
        const odd = H.length % 2 === 1, P1 = tail(L, odd ? 'R' : 'L'), P4 = tail(R, odd ? 'L' : 'R');
        const fill = x => [[x * 2, y + 3.4, 0], [x * 1.2, y + 9, 0], [x * 1.2, e, 0]];
        return [stick(V), lark(-4, y, C.a, o.st || 'tight', P1.slice(1), fill(-1).slice(1), o.lk), lark(4, y, C.c, o.st || 'tight', fill(1).slice(1), P4.slice(1), o.lk)];
      };

      craft(885, 'learn-macrame', 'First macramé', 'Two pages of pictures for a first macramé key fob: the lark\'s head knot on a stick, the square knot, and the half-knot spiral.', {
        subs: ['Macramé is knots, and only knots. Two knots are enough to make a key fob. The arrows show what moves.', 'Finish the square knot, try the spiral, and make the key fob.'],
        need: [['string', 'Cotton cord or thick string: 2 pieces, each 1 m long'], ['sticks', 'A stick, a dowel or a pencil'], ['tape', 'Tape'], ['ring', 'A key ring'], ['scissors', 'Scissors']],
        home: ['Cord: kitchen string, shoelaces, or a T-shirt cut into strips 1 cm wide.', 'No key ring? Tie the fob to a zip or a bag with its loop.'],
        make: ['A key fob: 8 square knots make about 6 cm.', 'Then try a spiral key fob: 20 half knots, all the same way.'],
        wrong: ['The flat cord twists? You tied the same half twice. Change sides each time.', 'The middle strands go slack? Pull them straight before each knot.'],
        pages: [[
          ['Cut 2 cords, each 1 m long. Tape a stick or a pencil to the table at both ends.', K => {
            const V = K.view(1), C = V.C;
            V.scene([stick(V)].concat([C.a, C.c].map((c, i) => ({ p: [[-30, -2 + i * 9, 0], [-14, -4 + i * 9, 0], [2, 0 + i * 9, 0], [18, -3 + i * 9, 0], [30, -1 + i * 9, 0]], c, w: 1.6, cut: [1, 1] })))); tapes(V);
            dim(V, -30, 30, 19, '1 m'); V.label('stick', 0, -11.4); V.label('tape', -24, -9.4);
          }],
          ['Fold a cord in half. Hang its loop over the stick, from the front to the back.', K => {
            const V = K.view(1), C = V.C;
            V.scene([stick(V), lark(0, STICK, C.a, 'hang', [[-1.5, 0, 0], [-2.4, 34, 0]], [[1.5, 0, 0], [2.4, 34, 0]])]); tapes(V); V.label('loop', 9, -3, { align: 'left' });
          }],
          ['Bring the loop to the front, under the stick. Push both ends through it and pull them down.', K => {
            const V = K.view(1), C = V.C;
            V.scene([stick(V), lark(0, STICK, C.a, 'loose', [[-1.5, -1, 0], [-1.5, 8, 0], [-2, 34, 0]], [[1.5, -1, 0], [1.5, 8, 0], [2, 34, 0]])]); tapes(V);
            V.arrow([[-9, 0], [-9, 10]]); V.arrow([[9, 0], [9, 10]]); V.label('lark\'s head', 8, -10.4, { align: 'left' });
          }],
          ['Hang the second cord in the same way. Now 4 strands hang down. Number them 1 to 4.', K => {
            const V = K.view(1); V.scene(cords(V, [], { a1: 7 })); tapes(V); [-11, -4.4, 4.4, 11].forEach((x, i) => V.num(i + 1, x, 14));
          }],
          ['Square knot: lay strand 1 over the 2 middle strands, and lay strand 4 over the end of strand 1.', K => {
            const V = K.view(1), C = V.C;
            V.scene(cords(V, [], { a1: 7, tails: { L: q => [[-7, 0, 0], [-6, 5, 0], [0, 5.6, 2.5], [8, 6, -0.5], [14, 8, -0.5], [22, 12, 0]], R: q => [[7, 1, 0], [8, 6, 2], [6, 12, 2], [5, 20, 1], [6, 34, 0]] } }).concat()); tapes(V);
            V.num(1, -12, -2); V.num(4, 12, -2); V.arrow([[-9, 9], [0, 10.6], [8, 9.6]]);
          }],
          ['Take strand 4 under the middle strands, and up through the loop on the left. Pull 1 and 4 out to the sides.', K => {
            const V = K.view(1), C = V.C;
            V.scene(cords(V, [[-1, 14, 8, 1]], { a1: 8, tails: { L: q => [[-12, 14, 0], [-18, 18, 0], [-34, 24, 0]], R: q => [[12, 14, 0], [18, 18, 0], [34, 24, 0]] } })); tapes(V);
            V.num(1, 17, 8); V.num(4, -17, 8); V.arrow([[17, 12.4], [25, 15.4]]); V.arrow([[-17, 12.4], [-25, 15.4]]);
          }]
        ], [
          ['That is half a knot. Now the other way: strand 1, on the right, goes over the middle. Strand 4 goes over it, under the middle strands, and up through the loop on the right.', K => {
            const V = K.view(1), C = V.C;
            V.scene(cords(V, [[-9, 5, 4, 1], [-2, 14, 8, -1]], { a1: 4, ys: -9, tails: { L: q => [[-12, 14, 0], [-18, 18, 0], [-34, 24, 0]], R: q => [[12, 14, 0], [18, 18, 0], [34, 24, 0]] } })); tapes(V);
          }],
          ['Pull tight: 1 square knot. Tie more, always changing sides, to make a flat cord.', K => {
            const V = K.view(1), H = []; for (let i = 0; i < 8; i++) H.push([-12 + i * 3.2, 3.2, 3.6, i % 2 ? -1 : 1]);
            V.scene(cords(V, H, { a1: 3.6, ys: -12 })); tapes(V);
          }],
          ['Half-knot spiral: tie only the first half, again and again. The cord twists round by itself.', K => {
            const V = K.view(1), C = V.C;
            V.scene(cords(V, [], { a1: 1.6, ys: -12, end: 34 })); tapes(V);
            for (let i = 0; i < 11; i++) V.tube([[-3.4, -10.4 + i * 2.1], [0, -9.7 + i * 2.1], [3.4, -9 + i * 2.1]], i % 2 ? C.c : C.a, 1.8, 'round');
            for (let i = 0; i < 11; i++) { const t = i * 0.8 - 1.5, u = 4.1 * Math.sin(t); if (Math.cos(t) > -0.25) V.oval(u, -9.7 + i * 2.1 + u * 0.22, 2.1, 1.4, i % 2 ? C.c : C.a, { rot: 0.6 }); }
            V.arrow([[-10, -8], [-13, 0], [-10, 8]]);
          }],
          ['Key fob: after 8 square knots, tie all 4 strands in one knot. Trim the ends to 3 cm.', K => {
            const V = K.view(1), C = V.C, H = []; for (let i = 0; i < 6; i++) H.push([-12 + i * 3, 3, 3.4, i % 2 ? -1 : 1]);
            V.scene(cords(V, H, { a1: 3.4, ys: -12, end: 7.6 }).concat([C.a, C.a, C.c, C.c].map((c, i) => ({ p: [[(i - 1.5) * 0.9, 7, 0], [(i - 1.5) * 2, 11, 0], [(i - 1.5) * 2.8, 20.4, 0]], c, w: 1.9, cut: [0, 1] })))); tapes(V);
            bigKnot(V, 0, 7.6, [C.a, C.c], same, 0.7); V.scissors(14, 17, 180, 0.9);
          }],
          ['Take off the tape at one end and slide the loops off the stick. Open a key ring and put it through both loops.', K => {
            const V = K.view(1), C = V.C, H = []; for (let i = 0; i < 6; i++) H.push([-6 + i * 3, 3, 3.4, i % 2 ? -1 : 1]);
            const ring = []; for (let i = 0; i <= 48; i++) { const t = 2 * Math.PI * i / 48; ring.push([12 * Math.sin(t), -27 + 12 * Math.cos(t), 0]); }
            const S = cords(V, H, { a1: 3.4, ys: -6, end: 13.6, lk: { r: 1, g: 2 } }); S.shift();
            S.forEach(it => { it.p = it.p.map(q => [q[0], q[1] + 2, q[2]]); });
            V.scene([{ p: ring, c: C.metal, w: 1.6, plain: true }].concat(S, [C.a, C.a, C.c, C.c].map((c, i) => ({ p: [[(i - 1.5) * 0.9, 15, 0], [(i - 1.5) * 1.8, 17.4, 0], [(i - 1.5) * 2.4, 19.4, 0]], c, w: 1.9, cut: [0, 1] })))); bigKnot(V, 0, 15.6, [C.a, C.c], same, 0.7);
            V.label('key ring', 15, -15, { align: 'left' });
          }]
        ]]
      });

      // ---- pom-poms and tassels ----
      const DEG = Math.PI / 180;
      const disc = (V, x, y, ro, ri) => { V.circ(x, y, ro, V.C.card); V.circ(x, y, ri, '#ffffff'); };
      // yarn wound round a card ring, from angle a0 to a1 (degrees, 0 = right, clockwise), n turns, seen from the front
      const wound = (V, x, y, ro, ri, a0, a1, n, c, w) => { for (let i = 0; i < n; i++) { const t = (a0 + (a1 - a0) * i / Math.max(1, n - 1)) * DEG, u = t + 0.04; V.tube([[x + (ri - 0.4) * Math.cos(u), y + (ri - 0.4) * Math.sin(u)], [x + (ro + 0.6) * Math.cos(t), y + (ro + 0.6) * Math.sin(t)]], c, w || 1.2, 'round'); } };
      // a fluffy ball: lots of cut ends
      const fluff = (V, x, y, r, c) => {
        V.circ(x, y, r * 0.8, c, { w: 0.5 }); const n = 150;      // from the edge inwards, so that each tuft covers the foot of the one outside it
        for (let i = 0; i < n; i++) { const t = i * 2.39996, k = Math.sqrt(1 - i / n), e = r * (k + 0.05 * Math.sin(i * 1.7)), q = Math.max(0, e - r * 0.3), u = t + 0.12 * Math.sin(i * 2.3); V.tube([[x + Math.cos(t) * q, y + Math.sin(t) * q], [x + Math.cos(u) * e, y + Math.sin(u) * e]], c, 1.1, 'butt'); }
      };
      const fork = (V, x, y) => { const C = V.C; [-3.3, -1.1, 1.1, 3.3].forEach(d => V.tube([[x + d, y - 14], [x + d, y - 2]], C.metal, 1.1, 'round')); V.area([[x - 4, y - 3], [x + 4, y - 3], [x + 3.2, y + 1], [x + 1.4, y + 2.6], [x - 1.4, y + 2.6], [x - 3.2, y + 1]], C.metal, { smooth: true }); V.tube([[x, y + 2], [x + 0.6, y + 30]], C.metal, 2.8, 'butt'); };
      const knotTie = (V, x, y, c, up) => { V.tube([[x - 0.6, y], [x - 2.4, y - 4 * up], [x - 3.4, y - 7 * up]], c, 1.1, 'butt'); V.tube([[x + 0.6, y], [x + 2.4, y - 4 * up], [x + 3.4, y - 7 * up]], c, 1.1, 'butt'); V.oval(x, y, 1.5, 1.2, c, { w: 0.5 }); };
      // the tassel, off the card: strands folded over the top, tied there; wrap: the turns round its neck
      const tassel = (V, x, y, c, o) => {
        o = o || {}; const C = V.C, n = 13;
        for (let i = 0; i < n; i++) { const f = i / (n - 1) - 0.5, b = o.cut ? 14 : 14 + 1.2 * Math.cos(i * 2.1); V.tube([[x + f * 13, y + b], [x + f * 9, y], [x + f * 7.4, y - 6], [x + f * 4, y - 10.6], [x, y - 11.8]], c, 1.1, 'butt'); }
        knotTie(V, x, y - 12, C.b, 1);
        if (o.wrap) for (let k = 0; k < 3; k++) V.tube([[x - 4.6, y - 6.4 + k * 1.3], [x, y - 6 + k * 1.3], [x + 4.6, y - 6.4 + k * 1.3]], C.c, 1.2, 'round');
      };

      craft(886, 'learn-pompoms', 'Pom-poms and tassels', 'Two pages of pictures: a big pom-pom on card rings, a small one on a fork, and a tassel wound on a piece of card.', {
        subs: ['Three things to make from leftover yarn, for hats, bags, gifts and key rings.', 'Finish the small pom-pom, then make a tassel.'],
        need: [['yarn', 'Yarn: any kind, any colour'], ['card', 'Thin card, such as a cereal box'], ['fork', 'A fork, for small pom-poms'], ['scissors', 'Sharp scissors'], ['pencil', 'A pencil, and a cup to draw round']],
        home: ['Rings: draw round a cup for the outside and a coin for the hole.', 'No card? A fork makes small pom-poms. For a big one, wind yarn round 4 fingers, slide it off, tie the middle and cut the loops.'],
        make: ['A hat or a bag: tie a big pom-pom on with its long ends.', 'A bookmark: tie a tassel to a ribbon 25 cm long.'],
        wrong: ['The pom-pom is thin and floppy? Wind more yarn: fill the hole right up.', 'It falls apart? Tie the middle tighter, with strong yarn, and knot it 2 times.'],
        pages: [[
          ['Draw 2 rings on card, 7 cm across, with a 3 cm hole. Cut them out. (An adult helps with the scissors.)', K => {
            const V = K.view(0.8), C = V.C; disc(V, -13, 1, 12, 5); disc(V, 13, 3, 12, 5); dim(V, 1, 25, -12.6, '7 cm'); dim(V, 8, 18, 19, '3 cm'); V.line([[8, 3], [8, 19]], { w: 0.3, dash: [0.8, 0.8] }); V.line([[18, 3], [18, 19]], { w: 0.3, dash: [0.8, 0.8] }); V.scissors(-26, 19, -40, 0.8);
          }],
          ['Hold the 2 rings together. Make a small ball of yarn that fits through the hole. Wind it round and round until the hole is full.', K => {
            const V = K.view(0.8), C = V.C; disc(V, 0, 0, 13, 5); wound(V, 0, 0, 13, 5, -80, 200, 70, C.a, 1.3);
            V.scene([{ p: [[-12.6, -4.6, 0], [-18, -3.4, 0], [-22, 1, 0], [-25, 5, 0]], c: C.a, w: 1.3 }]); V.ball(-26, 7, 3.6); V.pinch(0, 13, 40, false); V.arrow([[-17, -6], [-16, -14], [-9, -18]]);
          }],
          ['Push the scissors between the 2 rings at the edge. Cut the yarn all the way round.', K => {
            const V = K.view(0.8), C = V.C; disc(V, 0, 0, 13, 4); wound(V, 0, 0, 13.6, 2.6, 0, 355, 80, C.a, 1.3); V.circ(0, 0, 2.4, '#ffffff');
            V.scissors(20, -12, 150, 0.9); V.arrow([[16, 6], [11, 13.6], [2, 17]]);
          }],
          ['Tie a strong piece of yarn round the middle, between the 2 rings. Pull it very tight, and knot it 2 times.', K => {
            const V = K.view(0.8), C = V.C;
            for (let i = 0; i < 26; i++) { const f = i / 25 - 0.5, t = f * 2.6; V.tube([[-15 * Math.cos(t * 0.6), 15 * Math.sin(t * 0.6) * 0.9], [-3, f * 5], [3, f * 5], [15 * Math.cos(t * 0.6), 15 * Math.sin(t * 0.6) * 0.9]], C.a, 1.1, 'butt'); }
            [-2.2, 2.2].forEach(x => V.area([[x - 0.8, -13], [x + 0.8, -13], [x + 0.8, 13], [x - 0.8, 13]], C.card));
            V.tube([[0, -2.8], [0, 2.8]], C.b, 1.3, 'round'); knotTie(V, 0, -3.4, C.b, 1); V.tube([[-3.4, -10.4], [-4, -16]], C.b, 1.1, 'butt'); V.tube([[3.4, -10.4], [4, -16]], C.b, 1.1, 'butt');
            V.label('card', 6, 12, { align: 'left' }); V.label('tie', 6, -12, { align: 'left' });
          }],
          ['Cut or tear the card away. Fluff up the pom-pom, and trim any long ends to make it round.', K => {
            const V = K.view(0.8), C = V.C; fluff(V, -4, 1, 14, C.a); V.tube([[-4, -12], [-5, -20], [-7, -26]], C.b, 1.1, 'butt'); V.tube([[-3, -12], [-1, -20], [0, -26]], C.b, 1.1, 'butt');
            V.area([[17, -6], [26, -9], [29, -1], [22, 0]], C.card); V.area([[18, 6], [27, 4], [28, 12], [20, 13]], C.card); V.scissors(16, 18, -40, 0.8);
          }],
          ['Small pom-pom: wind yarn round the prongs of a fork, about 60 times.', K => {
            const V = K.view(0.8), C = V.C; fork(V, 0, 4); for (let i = 0; i < 11; i++) V.tube([[-4.6, -8.4 + i * 0.55], [4.6, -8.2 + i * 0.55]], C.a, 1.3, 'round');
            V.scene([{ p: [[4.6, -4, 0], [12, -1, 0], [20, -4, 0], [25, -8, 0]], c: C.a, w: 1.3 }]); V.ball(27, -10, 5); V.arrow([[-8, -12], [-9, -6], [-7, -1]]);
          }]
        ], [
          ['Push a piece of yarn between the 2 middle prongs, round the bundle. Tie it very tight.', K => {
            const V = K.view(0.8), C = V.C; fork(V, 0, 4); V.tube([[0, -3], [0, -9.2]], C.b, 1.2, 'butt');
            for (let i = 0; i < 11; i++) V.tube([[-4.6, -8.4 + i * 0.55], [4.6, -8.2 + i * 0.55]], C.a, 1.3, 'round');
            V.tube([[0, -10], [0, -7], [0, -2.4]], C.b, 1.2, 'round'); knotTie(V, 0, -10.4, C.b, 1);
          }],
          ['Slide it off the fork. Cut the loops on both sides, then fluff and trim it.', K => {
            const V = K.view(0.8), C = V.C;
            for (let i = 0; i < 9; i++) { const d = (i - 4) * 0.7; V.yarn([[0, d * 0.5], [-6, d - 0.6], [-10.6, d * 1.4 - 0.2], [-11.4, d * 1.4 + 1.4], [-6, d + 1.4], [0, d * 0.5 + 0.6]], { c: C.a, w: 1.1 }); V.yarn([[0, d * 0.5], [6, d - 0.6], [10.6, d * 1.4 - 0.2], [11.4, d * 1.4 + 1.4], [6, d + 1.4], [0, d * 0.5 + 0.6]], { c: C.a, w: 1.1 }); }
            V.tube([[0, -4], [0, 4.6]], C.b, 1.3, 'round'); knotTie(V, 0, -4.6, C.b, 1); V.scissors(18, 2, 180, 0.8); fluff(V, 25, 15, 6, C.a);
          }],
          ['Tassel: cut a piece of card 10 cm long. Wind yarn round it the long way, 20 times.', K => {
            const V = K.view(0.8), C = V.C; V.box(-7, -11, 14, 22, C.card); for (let i = 0; i < 12; i++) V.tube([[-3.6 + i * 0.66, -11.6], [-3.6 + i * 0.66, 11.6]], C.a, 1.2, 'round');
            V.scene([{ p: [[3.8, 11.6, 0], [10, 12, 0], [18, 10, 0], [24, 6, 0]], c: C.a, w: 1.2 }]); V.ball(27, 4, 5); V.label('10 cm', -12, 1, { align: 'right' }); V.line([[-10, -11], [-10, 11]], { w: 0.5 }); [-11, 11].forEach(y => V.line([[-11.4, y], [-8.6, y]], { w: 0.5 }));
          }],
          ['Push a piece of yarn under the loops at the top. Tie it tight in a knot.', K => {
            const V = K.view(0.8), C = V.C; V.box(-7, -11, 14, 22, C.card); V.tube([[-6, -11.4], [6, -11.4]], C.b, 1.1, 'butt');
            for (let i = 0; i < 12; i++) V.tube([[-3.6 + i * 0.66, -11.6], [-3.6 + i * 0.66, 11.6]], C.a, 1.2, 'round');
            V.tube([[-6, -11.4], [-4.6, -14], [0, -15]], C.b, 1.1, 'round'); V.tube([[6, -11.4], [4.6, -14], [0, -15]], C.b, 1.1, 'round'); knotTie(V, 0, -15.4, C.b, 1);
          }],
          ['Cut through all the loops at the bottom, and take the yarn off the card.', K => {
            const V = K.view(0.8), C = V.C; V.box(-7, -11, 14, 22, C.card); for (let i = 0; i < 12; i++) V.tube([[-3.6 + i * 0.66, -11.6], [-3.6 + i * 0.66, 11.6]], C.a, 1.2, 'round');
            knotTie(V, 0, -13, C.b, 1); V.scissors(-6, 14, -10, 0.85); tassel(V, 22, 6, C.a, {});
          }],
          ['Wrap a new piece of yarn round it 1 cm below the top, 3 times, and knot it. Trim the ends straight.', K => {
            const V = K.view(0.8), C = V.C; tassel(V, -4, 2, C.a, { wrap: true, cut: true }); V.scissors(14, 17, 180, 0.85); V.line([[-14, 16], [8, 16]], { w: 0.4, dash: [1, 1] });
          }]
        ]]
      });

      // ---- useful knots ----
      // an overhand knot drawn as an opened trefoil: S = size; tails leave the top, to the left (the end) and to the right (the long part)
      const tref = (cx, cy, S, o) => {
        o = o || {}; const g = 0.5, pts = [], T = o.to != null ? o.to : 3 * Math.PI - g;
        for (let t = Math.PI + g; t <= T + 1e-9; t += 0.06) pts.push([cx + S * (Math.sin(t) + 2 * Math.sin(2 * t)), cy + S * (Math.cos(t) - 2 * Math.cos(2 * t)), 1.5 * Math.sin(3 * t)]);
        const a = pts[0], b = pts[pts.length - 1], R = o.R || [[40, cy - 3 * S - 5, 0], [26, cy - 3 * S - 5, 0], [a[0] + 4, cy - 3 * S - 4, 0], [a[0] + 0.6, a[1] - 2, 0]];
        const L = o.L || [[b[0] - 0.6, b[1] - 2, 0], [b[0] - 4, cy - 3 * S - 4, 0], [-26, cy - 3 * S - 5, 0], [-40, cy - 3 * S - 5, 0]];
        return R.concat(pts, L);
      };
      const KW = 2.3;
      // the two bights of a square knot, side by side: the long parts below, the ends above; k = size. Each loop goes round both
      // cords of the other colour on the same side (at the left the blue loop is under both, at the right the orange one over both)
      const reef = (k, cx, cy) => {
        const O = [[-40, 1.6, 0], [-11, 1.6, 0], [-8.8, 1.6, 1], [-5, 1.9, 0], [0, 2.8, -1], [4, 4.1, 0], [7.4, 3.9, 0], [8.8, 1.6, 1], [9.3, 0, 1], [8.8, -1.6, 1], [7.4, -3.9, 0], [4, -4.1, 0], [0, -2.8, -1], [-5, -1.9, 0], [-8.8, -1.6, 1], [-11, -1.6, 0], [-40, -1.6, 0]];
        const f = (q, m) => [cx + m * q[0] * k, cy + q[1] * k, m * q[2]];
        return [O.map(q => f(q, 1)), O.map(q => f(q, -1))];
      };
      // a half knot: the cord that starts at the left goes over, under and over the other one, and leaves at the right.
      // (0, y): its middle; d: half its width; h: half its height. The other cord is the same, turned round (see pair)
      const twist3 = (y, d, h, m) => [[-d, y, 1], [-d / 2, y - h, 0], [0, y, -1], [d / 2, y + h, 0], [d, y, 1]].map(q => [q[0] * (m || 1), q[1], q[2]]);
      const pair = (V, O, o) => V.scene([Object.assign({ p: O, c: V.C.b, w: KW, cut: [0, 1] }, o), Object.assign({ p: O.map(q => [-q[0], q[1], -q[2]]), c: V.C.a, w: KW, cut: [0, 1] }, o)]);

      // clove hitch, front view: stick from y -3 to 3, z 0; in front z > 0, behind z < 0. done: the end tucked up under the cross
      const hitch = done => {
        const cap = (x, y, s) => [[x, y, 1], [x, y + s * 1.3, 0.4], [x, y + s * 1.6, 0], [x, y + s * 1.3, -0.4], [x, y - s * 1.5, -1]];
        const P = [[-3, 22, 0.5], [-3, 10, 0.5], [-3, 3, 1], [-3, -3, 1]].concat(cap(-3, -3, -1), [[-6, 0, -1.5]], [[-9, 1.5, -1]].concat(cap(-9, 3, 1).slice(1, 4).map(q => [q[0], q[1], -q[2]])),
          [[-9, 3, 2], [0, 0, 2], [9, -3, 2]], cap(9, -3, -1), [[6, 0, -1.5]], [[3, 1.5, -1]].concat(cap(3, 3, 1).slice(1, 4).map(q => [q[0], q[1], -q[2]])));
        return P.concat(done ? [[3, 3, 1], [3, 0, 1], [3, -3, 1], [3, -10, 0.5], [3, -20, 0.5]] : [[3, 6, 0.5], [4, 12, 0.5], [6, 20, 0.5]]);
      };
      // a half knot with each end folded into a loop; crossed: the right loop crossed over the left one
      const ears = crossed => {
        const base = [[-40, 20, 0], [-18, 19, 0], [-11, 16.4, 0]].concat(twist3(13, 6.4, 2.8));
        const loop = crossed ? [[9.6, 8.6, 0], [6.6, 3.4, 0.5], [0, -3.2, 1.5], [-8, -10, 0], [-14.6, -15.6, 0], [-19, -17, 0], [-21, -13.8, 0], [-17, -8.6, 0], [-9.6, -3, 0.5], [-4.6, 0.6, 1.5], [-1.6, 3, 1.5]]
          : [[9.6, 8.6, 0], [12.4, 2, 0], [17, -7, 0], [20.6, -13.6, 0], [19, -17.4, 0], [14.6, -14.6, 0], [10.6, -8, 0], [6.4, -1.4, 0], [4.4, 2.4, 0]];
        return base.concat(loop);
      };
      craft(901, 'learn-knots', 'Useful knots', 'Two pages of pictures for four everyday knots: the overhand knot, the square knot, the clove hitch on a stick, and the bow.', {
        subs: ['Four knots for every day. Practise with 2 shoelaces in different colours, so you can see which one goes where.', 'A hitch that holds a cord to a stick, and a bow that comes undone with one pull.'],
        need: [['string', '2 shoelaces or cords in different colours, each about 60 cm long'], ['pencil', 'A stick or a pencil']],
        home: ['No shoelaces? Use thick string, or thin rope from a hardware shop.', 'Both cords the same colour? Colour one end of each with a marker.'],
        make: ['Tie a parcel with a square knot, and finish it with a bow.', 'Thread a bead onto a cord, with an overhand knot on each side to hold it.'],
        wrong: ['The square knot slips, or the bow sits crooked? You crossed the same way twice. The second time, start with the other end.', 'Safety: never tie a cord round anyone\u2019s neck. These knots are not for climbing or for holding a person.'],
        pages: [[
          ['Overhand knot: make a loop near the end of the cord, with the end on top of the long part.', K => {
            const V = K.view(1), C = V.C;
            V.scene([{ p: [[40, 10, 0], [10, 10, 0], [1, 9.6, 0], [-5, 7, 0], [-9, 1, 0], [-9, -6, 0], [-4, -11, 0], [3, -10, 0], [7, -4, 0], [5, 3, 0.5], [1.6, 9, 1], [-1, 14, 1], [-3, 19, 0.5]], c: C.a, w: KW, cut: [0, 1] }]);
            V.label('loop', 12, -4, { align: 'left' }); V.label('end', -6, 19, { align: 'right' }); V.label('long part', 20, 5);
          }],
          ['Push the end through the loop from behind, and out the front.', K => {
            const V = K.view(1), C = V.C; V.scene([{ p: tref(0, 5, 4.4), c: C.a, w: KW }]);
            V.arrow([[-14, -17.4], [-22, -18.6]]); V.label('end', -26, -6, { align: 'left' });
          }],
          ['Pull both ends. The knot stops a cord slipping out of a bead or a hole.', K => {
            const V = K.view(1), C = V.C; V.scene([{ p: tref(0, 7, 2.4), c: C.a, w: KW }]);
            V.arrow([[-14, -12], [-24, -12]]); V.arrow([[14, -12], [24, -12]]);
          }],
          ['Square knot: cross the left end over the right one. Tuck it under, and up through the gap.', K => {
            const V = K.view(1), C = V.C;
            pair(V, [[-40, 20, 0], [-22, 17, 0], [-13, 9.4, 0]].concat(twist3(3, 8.4, 4.4), [[12.4, -4, 0], [16, -11, 0], [18.4, -17.6, 0]]));
            V.arrow([[19.4, -6.6], [22.4, -13.4]]); V.label('left end', 22.6, -1.4); V.label('right end', -23.6, -6);
          }],
          ['Now the other way: cross the right end over the left one. Tuck it under, and up through the gap.', K => {
            const V = K.view(1), C = V.C;
            pair(V, [[-40, 20.4, 0], [-20, 18.6, 0], [-12.4, 14.4, 0]].concat(twist3(10, 7, 3), [[11.6, 5, 0], [13, 0.6, 0], [11.6, -3.6, 0]], twist3(-7.6, 7, 3, -1), [[-11.4, -12, 0], [-15, -18, 0]]));
            V.arrow([[-17, -9], [-20.4, -15.4]]);
          }],
          ['Pull tight. Each loop goes round both cords of the other colour, on the same side: a flat, strong knot.', K => {
            const V = K.view(1), C = V.C, [O, B] = reef(1.35, 0, 1);
            V.scene([{ p: O, c: C.b, w: KW }, { p: B, c: C.a, w: KW }]);
            V.arrow([[-17, -7], [-26, -7]]); V.arrow([[17, -7], [26, -7]]);
          }]
        ], [
          ['Clove hitch: take the end up the front of the stick, over and round. Cross over the front, and go round again.', K => {
            const V = K.view(1), C = V.C;
            V.scene([{ rod: [-40, 0, 44, 0], w: 6, c: C.wood, z: 0 }, { p: hitch(false), c: C.b, w: KW, cut: [0, 1] }]);
            V.arrow([[9.6, 18], [9.6, 9]]); V.label('end', 12.4, 16, { align: 'left' }); V.label('stick', 24, -6);
          }],
          ['Push the end up under the cross, and pull. Tie a plant to a stick, or a tent line to a peg, this way.', K => {
            const V = K.view(1), C = V.C;
            V.scene([{ rod: [-40, 0, 44, 0], w: 6, c: C.wood, z: 0 }, { p: hitch(true), c: C.b, w: KW, cut: [0, 1] }]);
            V.arrow([[-9, 12], [-9, 20]]); V.arrow([[9, -10], [9, -18]]); V.label('cross', 16, 10, { align: 'left' }); V.line([[15.4, 9], [6.4, -1.2]], { w: 0.4 });
          }],
          ['Bow: tie the first half of a square knot. Fold each end into a loop, like rabbit ears.', K => {
            const V = K.view(1), C = V.C, O = ears(false); pair(V, O);
          }],
          ['Cross the right loop over the left one. Push it behind, and out through the hole below.', K => {
            const V = K.view(1), C = V.C, O = ears(true); V.arrow([[-23.6, -15], [-25.6, -6], [-17, 3.6], [-2.4, 7.4]]); pair(V, O);      // the arrow passes behind the left loop
          }],
          ['Pull the 2 loops out to the sides. To undo the bow, pull one end.', K => {
            const V = K.view(1), C = V.C;
            const O = [[-40, 16, 0], [-14, 14, 0], [-4, 9, 0], [-1, 4, -1], [-5, -1, 0], [-13, -6, 0], [-21, -4.6, 0], [-21.6, 1.4, 0], [-13, 2.6, 0], [-3, 2, -1], [-0.6, 5.4, -1], [-5, 12, 0], [-9, 18.6, 0]];
            V.scene([{ p: O, c: C.b, w: KW, cut: [0, 1] }, { p: O.map(q => [-q[0], q[1] + 0.4, q[2]]), c: C.a, w: KW, cut: [0, 1] }, { p: [[-3.2, 2.2, 3], [0, 2.4, 3], [3.2, 2.2, 3]], c: C.b, w: KW }]);
            V.arrow([[-22, -9], [-28, -10.6]]); V.arrow([[22, -9], [28, -10.6]]); [-13.4, 13.4].forEach(x => V.label('end', x, 20));
          }],
          ['Which knot? Each one has its own job.', K => {
            const tag = (V, n, t) => { V.label(n, 0, 0, { size: 2.6 }); V.label(t, 0, 3.4, { size: 2.6, bold: false }); };
            let V = K.view(0.3, -15, -16.4), C = V.C, w = KW / 0.3 * 0.42;
            V.scene([{ p: tref(0, 7, 2.4), c: C.a, w }]); tag(K.view(1, -15, -7), 'Overhand', 'stops a bead');
            V = K.view(0.3, 15, -15); const [Ro, Rb] = reef(1.35, 0, 0);
            V.scene([{ p: Ro, c: C.b, w }, { p: Rb, c: C.a, w }]); tag(K.view(1, 15, -7), 'Square knot', 'ties a parcel');
            V = K.view(0.26, -15, 5.4);
            V.scene([{ rod: [-40, 0, 44, 0], w: 6, c: C.wood, z: 0 }, { p: hitch(true), c: C.b, w }]); tag(K.view(1, -15, 13.2), 'Clove hitch', 'holds a cord to a stick');
            V = K.view(0.3, 15, 3.6);
            const Q = [[-40, 16, 0], [-14, 14, 0], [-4, 9, 0], [-1, 4, -1], [-5, -1, 0], [-13, -6, 0], [-21, -4.6, 0], [-21.6, 1.4, 0], [-13, 2.6, 0], [-3, 2, -1], [-0.6, 5.4, -1], [-5, 12, 0], [-9, 18.6, 0]];
            V.scene([{ p: Q, c: C.b, w, cut: [0, 1] }, { p: Q.map(q => [-q[0], q[1] + 0.4, q[2]]), c: C.a, w, cut: [0, 1] }, { p: [[-3.2, 2.2, 3], [0, 2.4, 3], [3.2, 2.2, 3]], c: C.b, w }]);
            tag(K.view(1, 15, 13.2), 'Bow', 'undoes with one pull');
          }]
        ]]
      });
    })();
