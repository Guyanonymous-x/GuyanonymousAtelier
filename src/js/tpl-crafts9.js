    /**
     * LEARN A CRAFT: string art on card. The same rules as tpl-crafts2.js.
     */
    (() => {
      const { craft } = CRAFTS;

      // ---- the first pattern: one corner, 10 holes on each line; A from the corner outward, B from the outer end in ----
      const CX = -12, CY = 14, D = 2.7, N = 10;
      const A = i => [CX, CY - D * i], B = i => [CX + D * (N + 1 - i), CY];
      const card = (V, back) => V.box(-26, -19, 52, 38, back ? V.C.card : V.C.cloth);
      const corner = V => V.line([[CX, CY - D * N - 1.4], [CX, CY], [CX + D * N + 1.4, CY]], { w: 0.35 });
      const dots = (V, m, small) => { for (let i = 1; i <= N; i++) [A(i), B(i)].forEach(q => { const p = m ? m(q) : q; V.circ(p[0], p[1], small ? 0.28 : 0.42, '#3a3a3a', { w: 0.2 }); }); };
      const names = (V, all) => { for (let i = 1; i <= N; i++) if (all || i === 1 || i === N) { V.label(I18N.mark(String(i)), CX - 2, A(i)[1] + 0.8, { size: 2, align: 'right' }); V.label(I18N.mark(String(i)), B(i)[0], CY + 3.1, { size: 2 }); } };
      const letters = V => { V.label(I18N.mark('A'), CX - 6.4, CY - D * N + 1.2, { size: 3.4 }); V.label(I18N.mark('B'), CX + D * N + 3.8, CY - 1.4, { size: 3.4 }); };
      // the thread on the front from hole to hole, first to last
      const front = (V, k, last) => Array.from({ length: k }, (_, j) => { const i = j + 1, a = A(i), b = B(i); return { p: [[a[0], a[1], i], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, i], [b[0], b[1], i]], w: k > 4 ? 0.45 : 0.7, c: i > k - (last || 0) ? V.C.b : V.C.a, plain: true }; });
      const flip = q => [-q[0], q[1]];
      const step = (V, p, q, c) => { const a = flip(p), b = flip(q); return { p: [[a[0], a[1], 1], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1], [b[0], b[1], 1]], w: 1, c: c || V.C.a, plain: true }; };
      const tape = (V, x, y, deg) => V.area(V.move([[-3, -1.8], [3, -1.8], [3, 1.8], [-3, 1.8]], x, y, deg).map(q => [q[0], q[1]]), V.C.d);

      // ---- patterns made of several corners: p0 the corner, u and v the directions of its two lines ----
      const fan = (V, p0, u, v, d, n, c) => Array.from({ length: n }, (_, j) => { const i = j + 1, a = [p0[0] + u[0] * d * i, p0[1] + u[1] * d * i], b = [p0[0] + v[0] * d * (n + 1 - i), p0[1] + v[1] * d * (n + 1 - i)]; return { p: [[a[0], a[1], i], [b[0], b[1], i]], w: 0.3, c, plain: true }; });

      // ---- the round card with 24 notches; notch 1 at the top, then clockwise ----
      const R = 16.4, M = 24, at = (i, r) => { const a = -Math.PI / 2 + (i - 1) * TAU / M; return [(r || R) * Math.cos(a), (r || R) * Math.sin(a)]; };
      const disc = (V, back, notched) => {
        const p = [];
        for (let i = 1; i <= M; i++) { const h = notched ? 0.028 : 0, f = (t, r) => { const a = -Math.PI / 2 + (i - 1) * TAU / M + t; return [r * Math.cos(a), r * Math.sin(a)]; }; if (notched) p.push(f(-h, R), f(0, R - 1.7), f(h, R)); else p.push(f(0, R)); [0.25, 0.5, 0.75].forEach(t => p.push(f(h + (TAU / M - 2 * h) * t, R))); }
        V.area(p, back ? V.C.card : V.C.cloth);
      };
      const nums = (V, list, r) => list.forEach(i => { const q = at(i, r || R + 2.7); V.label(I18N.mark(String(i)), q[0], q[1] + 0.8, { size: 2.2 }); });
      // line number k joins notch k to notch k + 9; odd lines go out, even lines come back
      const chord = k => k % 2 ? [k, k + 9] : [k + 9, k];
      const inn = i => at(i, R - 1.5);
      const lines = (V, k, last, w) => Array.from({ length: k }, (_, j) => { const [a, b] = chord(j + 1).map(inn); return { p: [[a[0], a[1], j], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, j], [b[0], b[1], j]], w: w || 0.9, c: j + 1 > k - last ? V.C.b : V.C.a, plain: true }; });

      craft(887, 'learn-string-art', 'String art on card', 'Two pages of pictures: straight threads that make a curve. Stitch it on card with a needle, or wrap yarn round a notched circle with no needle at all.', {
        subs: ['Every thread is straight, but together they make a curve. This page: one corner with 10 threads.', 'More patterns from the same corner, and a round one that needs no needle.'],
        need: [['card', 'Stiff card, 12 cm by 16 cm. For the round one: 16 cm square'], ['thread', 'Strong thread or embroidery floss, 1.2 m (page 2 says how much each pattern needs)'], ['yarn', 'For the round one: 4 m of yarn, and a bowl to draw round'], ['needle', 'A needle with a big eye, and a pushpin'], ['ruler', 'A ruler and a pencil'], ['tape', 'Tape, and scissors']],
        home: ['Card: the plain side of a cereal box.', 'Thread: thin yarn or crochet cotton also works.', 'Something to push into: a towel folded 4 times, or a piece of thick cardboard.', 'Safety: an adult pricks the holes for young children. Count the pins and needles before and after.'],
        make: ['The corner on the front of a folded card. Glue paper over the back of the stitches.', 'For a bigger design, open "String Art & Envelope Curves" in Guy\'s Atelier, and tick "Pins".'],
        wrong: ['The threads do not make a curve? Check the numbers: A starts at the corner, B starts at the far end.', 'The card bends? The thread is too tight. Pull it just straight.', 'A hole tears? Put tape on the back and prick it again.'],
        pages: [[
          ['Draw a corner on the card: two lines, each 9 cm long, that meet like the corner of a page.', K => {
            const V = K.view(0.98, 0, 0); card(V); corner(V);
            V.box(CX - 0.6, CY + 0.3, 33, 3.9, V.C.d); for (let i = 0; i <= 30; i++) V.line([[CX + i * 1.04, CY + 0.3], [CX + i * 1.04, CY + (i % 5 ? 1.3 : 2)]], { w: 0.25 });
            V.label('9 cm', 1.4, CY - 1.6); V.area([[11.4, CY - 0.2], [12.2, CY - 2.5], [13.9, CY - 1.2]], V.C.wood); V.tube([[13.5, CY - 2.3], [23, CY - 12.6]], V.C.d, 2.1); V.label('card', -15.6, -14.6); V.arrow([[CX - 3, 8], [CX - 3, -10]]);
          }],
          ['Mark 10 dots on each line, 8 mm apart. Start 8 mm from the corner, not in the corner.', K => {
            const V = K.view(0.98, 0, 0); card(V); corner(V); dots(V);
            [0, 1].forEach(i => V.line([[CX + D * i, CY + 1.6], [CX + D * i, CY + 3.4]], { w: 0.35 })); V.line([[CX, CY + 2.5], [CX + D, CY + 2.5]], { w: 0.35 }); V.label('8 mm', CX + D + 1.4, CY + 3.5, { align: 'left' });
            V.label('10 dots', 4, CY - 2.4); V.label('10 dots', CX + 2.2, -3, { align: 'left' });
          }],
          ['Number line A from the corner outwards. Number line B the other way: from its far end to the corner.', K => {
            const V = K.view(0.98, 0, 0); card(V); corner(V); dots(V); names(V, true); letters(V);
            V.arrow([[CX + 3, CY - 4], [CX + 3, -9]]); V.arrow([[CX + D * N, CY - 3], [CX + 7, CY - 3]]);
          }],
          ['Lay the card on a folded towel. Push the pin through every dot, then take it out again.', K => {
            const V = K.view(0.84, -2, -1); [0, 1, 2].forEach(i => V.box(-30 - i * 0.6, -16.5 + i * 1.8, 57 + i * 1.2, 40, V.C.cloth2)); card(V); corner(V); dots(V); V.label('towel', -29, 22, { align: 'left' });
            const q = B(4); V.line([[q[0], q[1]], [q[0] + 2.2, q[1] - 4.6]], { w: 0.7 }); V.tube([[q[0] + 2.2, q[1] - 4.6], [q[0] + 3.7, q[1] - 7.8]], V.C.b, 2.4); V.oval(q[0] + 4, q[1] - 8.6, 2.2, 1.3, V.C.b, { rot: 0.45 });
            V.pinch(q[0] + 3.1, q[1] - 6.4, -28); V.arrow([[q[0] - 3.4, q[1] - 9], [q[0] - 2.2, q[1] - 2.6]]);
          }],
          ['Thread the needle. Turn the card over and tape the other end of the thread down next to A1.', K => {
            const V = K.view(0.98, 0, 0), a = flip(A(1)); card(V, true); dots(V, flip);
            V.scene([{ p: [[3, -2, 1], [6, 3, 1], [9, 7, 1], [a[0], a[1], 1]], w: 1, c: V.C.b, cut: [1, 0], plain: true }]); tape(V, 5, 1.6, 58);
            V.label('tape', 0.4, 5.4, { align: 'right' }); V.label('A1', a[0] + 2, a[1] + 0.9, { align: 'left' }); V.label('back of the card', -2, -13.6);
          }],
          ['Come up at A1. Take the thread straight across the front, and go down at B1.', K => {
            const V = K.view(0.98, 0, 0), b = B(1), a = A(1); card(V); corner(V); dots(V);
            V.scene([{ p: [[a[0], a[1], 1], [0, (a[1] + b[1] - 1) / 2, 1], [b[0] - 0.4, b[1] - 0.6, 1]], w: 1, c: V.C.b, plain: true }]);
            V.label('A1', CX - 2, A(1)[1] + 0.9, { align: 'right' }); V.label('B1', b[0], CY + 3.6); V.arrow([[-4, 7], [8, 8]]);
            V.pin(b[0] + 3.4, b[1] - 10.4, b[0], b[1]); V.pinch(b[0] + 2, b[1] - 6.2, -20, false);
          }],
          ['Back of the card: take a short step to B2, the next hole on the same line, and come up there.', K => {
            const V = K.view(0.98, 0, 0), a = flip(A(1)); card(V, true);
            V.scene([{ p: [[3, -2, 1], [6, 3, 1], [9, 7, 1], [a[0], a[1], 1]], w: 1, cut: [1, 0], plain: true }, step(V, B(1), B(2), V.C.b)]); tape(V, 5, 1.6, 58); dots(V, flip);
            const p = flip(B(1)), q = flip(B(2)); V.label('B1', p[0] - 0.8, CY + 3.6); V.label('B2', q[0] + 1, CY + 3.6); V.arrow([[p[0] - 0.4, CY - 2.6], [q[0] + 2.4, CY - 2.6]], { size: 2.2 }); V.label('back of the card', -2, -13.6);
          }],
          ['On the front, go from B2 to A2 and down. Behind, step to A3. Come up and go across to B3.', K => {
            const V = K.view(0.98, 0, 0); card(V); corner(V); V.scene(front(V, 3, 2)); dots(V, null, true); names(V, true); letters(V); V.arrow([[6, 4.6], [-4, 1.4]]);
          }],
          ['Always: across the front, then one short step behind. After 10 threads, tape the end at the back.', K => {
            const V = K.view(0.98, 0, 0); card(V); corner(V); V.scene(front(V, 10, 1)); dots(V, null, true); names(V, false); letters(V); V.label('a curve!', 6, -5); V.arrow([[4, -3.6], [1, -0.8], [-1.6, 1]], { size: 2.4 });
          }]
        ], [
          ['A leaf: draw a second corner that closes the square, and stitch both corners. (1.6 m of thread)', K => {
            const V = K.view(0.98, 0, 0), d = 2.6, n = 10, L = d * (n + 1); V.box(-19, -18.6, 38, 37.2, V.C.cloth); const a = [-L / 2, L / 2], b = [L / 2, -L / 2]; V.box(-L / 2, -L / 2, L, L, null);
            V.scene(fan(V, a, [0, -1], [1, 0], d, n, V.C.a)); V.scene(fan(V, b, [0, 1], [-1, 0], d, n, V.C.b)); V.label('1', a[0] - 2, a[1] + 2); V.label('2', b[0] + 2, b[1] - 0.6);
          }],
          ['A round window: draw a square 8.8 cm wide. Stitch all 4 corners. Corners side by side use the same holes. (3.2 m of thread)', K => {
            const V = K.view(0.98, 0, 0), d = 2.6, n = 10, L = d * (n + 1), h = L / 2; V.box(-19, -18.6, 38, 37.2, V.C.cloth); V.box(-h, -h, L, L, null);
            [[[-h, h], [0, -1], [1, 0], V.C.a], [[h, -h], [0, 1], [-1, 0], V.C.a], [[-h, -h], [1, 0], [0, 1], V.C.b], [[h, h], [-1, 0], [0, -1], V.C.b]].forEach(q => V.scene(fan(V, q[0], q[1], q[2], d, n, q[3])));
          }],
          ['A star: draw a cross with arms 5.5 cm long. Mark 10 dots on each arm, 5 mm apart. Stitch the 4 corners in the middle, using each hole twice. (2 m of thread)', K => {
            const V = K.view(0.98, 0, 0), d = 1.6, n = 10; V.box(-19, -18.6, 38, 37.2, V.C.cloth); V.line([[-17.4, 0], [17.4, 0]], { w: 0.35 }); V.line([[0, -17.4], [0, 17.4]], { w: 0.35 });
            [[[1, 0], [0, -1], V.C.b], [[0, -1], [-1, 0], V.C.a], [[-1, 0], [0, 1], V.C.b], [[0, 1], [1, 0], V.C.a]].forEach(q => V.scene(fan(V, [0, 0], q[0], q[1], d, n, q[2])));
          }],
          ['No needle: draw round a bowl about 15 cm wide on thick card, and cut out the circle.', K => {
            const V = K.view(0.94, 0, 0); V.box(-26, -19.4, 52, 38.8, V.C.cloth); V.circ(0, 0, R, null, { w: 0.6 }); V.line([[-R, 0], [R, 0]], { w: 0.35, dash: [1.2, 1] }); V.label('15 cm', 0, -1.4);
            const p = at(9.4); V.scissors(p[0] + 4.6, p[1] + 7.4, -128, 0.8);
          }],
          ['Mark 12 dots like the numbers on a clock, then 12 more halfway between. Number them 1 to 24.', K => {
            const V = K.view(0.94, 0, 0); disc(V); for (let i = 1; i <= M; i++) { const q = at(i, R - 1.2); V.circ(q[0], q[1], i % 2 ? 0.55 : 0.35, i % 2 ? '#3a3a3a' : '#ffffff', { w: 0.3 }); }
            nums(V, Array.from({ length: M }, (_, i) => i + 1)); V.line([[0, 0], at(1, 9)], { w: 0.9 }); V.line([[0, 0], at(9, 6)], { w: 0.9 }); V.circ(0, 0, 0.8, '#3a3a3a');
          }],
          ['Cut a small notch, 5 mm deep, at each dot. Tape the yarn behind and bring it out through notch 1.', K => {
            const V = K.view(0.94, 0, 0); disc(V, false, true); nums(V, [1, 5, 9, 13, 17, 21]); const a = inn(1);
            V.scene([{ p: [[a[0], a[1], 1], [1.4, -9, 1], [8, -3, 1], [18, -2, 1], [34, -4, 1]], w: 1.3, c: V.C.b }]); V.label('tape is behind', -7.4, -5, { size: 2.5 });
            V.scissors(-18.4, 10.8, -27, 0.7); V.label('5 mm', -24.6, 5.6); V.pinch(20, -2.2, 0);
          }],
          ['Go across the front to notch 10. Go behind to notch 11, then across the front again to notch 2.', K => {
            const V = K.view(0.94, 0, 0); disc(V, false, true); V.scene(lines(V, 2, 1, 1.3)); nums(V, [1, 2, 10, 11]); V.arrow([[8.7, -0.6], [11.9, 7]], { size: 2.4 }); const p = at(10, R - 0.7), q = at(11, R - 0.7); V.line([p, q], { w: 0.5, dash: [0.8, 0.8] }); V.arrow([[7.9, -4.4], [6.8, -12]], { size: 2.4 });
          }],
          ['Behind to notch 3, across to 12, behind to 13, across to 4. Go on, always 9 notches across.', K => {
            const V = K.view(0.94, 0, 0); disc(V, false, true); V.scene(lines(V, 6, 2, 1)); nums(V, [1, 2, 3, 4, 5, 6, 10, 11, 12, 13, 14, 15]);
          }],
          ['After 24 lines, every notch has 2 threads. A circle appears in the middle. Tape the end behind.', K => {
            const V = K.view(0.94, 0, 0); disc(V, false, true); V.scene(lines(V, 24, 1, 0.6)); nums(V, [1, 7, 13, 19]);
          }]
        ]]
      });
    })();

    /**
     * LEARN A CRAFT: a paper pinwheel.
     */
    (() => {
      const { craft } = CRAFTS;
      const h = 15, rc = 0.24 * h, WHITE = '#ffffff', GREY = '#9a9a9a';
      // the top quarter of the square; the other quarters are the same, turned by 90 degrees each
      const TL = [-h, -h], TR = [h, -h], O = [0, 0], cL = [-rc, -rc], cR = [rc, -rc], M = [0, -h], BU = [-0.66 * h, -0.74 * h];
      const turn = (p, k, s, d) => { const a = k * Math.PI / 2, c = Math.cos(a), n = Math.sin(a); return [(p[0] * c - p[1] * n) * (s || 1) + (d ? d[0] : 0), (p[0] * n + p[1] * c) * (s || 1) + (d ? d[1] : 0)]; };
      const bez = (a, b, c, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
      // the square, cut or not; curled: which quarters have their point bent to the middle; s: size; d: where the middle is
      const wheel = (V, o) => {
        o = o || {}; const cur = o.curled || [], s = o.s || 1, d = o.d || [0, 0], col = V.C.b, m = (p, k) => turn(p, k, s, d);
        for (let k = 0; k < 4; k++) if (!cur[k]) V.area([O, cL, TL, TR, cR].map(p => m(p, k)), col, { none: true });
        for (let k = 0; k < 4; k++) if (!cur[k]) V.line([m(TL, k), m(TR, k)], { w: 0.5 });
        for (let k = 0; k < 4; k++) {
          const flatHere = !cur[k], flatNext = !cur[(k + 1) % 4];
          if (o.cut && (flatHere || flatNext)) V.line([m(TR, k), m(cR, k)], { w: 0.5 });
          if (o.crease !== false && flatHere && flatNext) V.line([m(o.cut ? cR : TR, k), m(O, k)], { w: 0.3, c: GREY, dash: o.cut ? null : [1.2, 0.9] });
        }
        for (let k = 0; k < 4; k++) if (cur[k]) {
          const c = bez(M, BU, cL, 10);
          V.area([O, cR, TR, M].concat(c).map(p => m(p, k)), col, { w: 0.5 });
          V.area([M].concat(c, [O]).map(p => m(p, k)), WHITE, { w: 0.5 });
        }
        if (o.circle) V.circ(d[0], d[1], rc * Math.SQRT2 * s, null, { w: 0.35, c: GREY });
        if (o.dots) for (let k = 0; k < 4; k++) if (!cur[k]) { const p = m([-0.74 * h, -0.9 * h], k); V.circ(p[0], p[1], 0.9 * s, '#3a3a3a', { w: 0.2 }); }
        if (o.pin) { V.circ(d[0], d[1], 1.7 * s, V.C.metal, { w: 0.4 }); V.circ(d[0] - 0.5 * s, d[1] - 0.5 * s, 0.45 * s, WHITE, { w: 0.01 }); }
      };
      const pencil = (V, x, y0, y1, w) => { V.box(x - w / 2, y0, w, y1 - y0, V.C.d, { w: 0.45 }); V.box(x - w / 2, y0 - 1.6, w, 1.6, V.C.metal, { w: 0.4 }); V.box(x - w / 2, y0 - 5.6, w, 4, V.C.c, { w: 0.45 }); };

      craft(897, 'learn-pinwheel', 'A paper pinwheel', 'One page of pictures: a square of paper, four cuts and a pin make a pinwheel that spins when you blow on it.', {
        subs: ['Four cuts, four points bent to the middle, and it spins in the wind.'],
        need: [['paper', 'A square of paper, about 15 cm on each side'], ['scissors', 'Scissors, and a ruler'], ['headpin', 'A pin with a round head, and a small bead'], ['pencil', 'A pencil with an eraser on the end']],
        home: ['Paper: a magazine page or gift wrap. Paper coloured on one side looks best.', 'No bead? Roll a tiny tube of paper and slide it on the pin.', 'Stick: a straw or a thin stick instead of the pencil. Tape a cork or an eraser to the top.', 'Safety: for young children, use a paper fastener through a straw instead of a pin.'],
        make: ['Make two pinwheels, one from thin paper and one from card. Which one spins more easily?', 'Decorate both sides of the square before you cut it.'],
        wrong: ['It falls apart? A cut went into the circle. Start again with a new square.', 'It will not spin? The bead is missing, or the pin is pushed in too far. Leave a little space.', 'It wobbles or sticks? Two points next to each other were bent in. Bend every second point only.'],
        pages: [[
          ['No square? Fold the top edge of a sheet down to the side edge. Cut off the strip at the bottom.', K => {
            const V = K.view(0.88, 0, 0), x0 = -14, x1 = 14, y0 = -19, yf = y0 + (x1 - x0);
            V.area([[x0, y0], [x1, yf], [x1, 19], [x0, 19]], V.C.b, { w: 0.5 }); V.area([[x0, y0], [x1, yf], [x0, yf]], WHITE, { w: 0.5 });
            V.line([[x0, y0], [x1, y0], [x1, yf]], { w: 0.35, dash: [1.2, 1] }); V.arrow([[9, y0 + 1.6], [6, yf - 12], [x0 + 3, yf - 3]]);
            V.line([[x0 - 3, yf], [x1 + 3, yf]], { w: 0.5, dash: [1.4, 1] }); V.scissors(x1 + 7.2, yf, 180, 0.7); V.label('cut off', 0, yf + 5.6);
          }],
          ['Open it out: a square. Fold it corner to corner the other way too. Crease, and open.', K => {
            const V = K.view(0.95, 0, 0); wheel(V, { crease: false });
            V.line([[-h, -h], [h, h]], { w: 0.3, c: GREY });                      // the crease from step 1
            V.line([[h, -h], [-h, h]], { w: 0.45, dash: [1.4, 1] });              // the new fold
            V.arrow([[-h + 3.4, -h + 2.6], [h - 4, -h + 4], [h - 2.6, h - 3.4]], { size: 2.6 });
          }],
          ['Draw a circle in the middle, about 5 cm across: trace a small glass. Cut along each crease from the corner to the circle.', K => {
            const V = K.view(0.95, 0, 0); wheel(V, { cut: true, circle: true }); const p = turn(cR, 3), q = turn(TR, 3);
            V.scissors(q[0] - 6.4, q[1] + 6.8, -45, 0.6); V.line([q, [p[0] - 0.2, p[1] + 0.2]], { w: 0.9 });
          }],
          ['Now there are 8 points. Put a dot on every second point, as in the picture.', K => {
            const V = K.view(0.95, 0, 0); wheel(V, { cut: true, dots: true });
          }],
          ['Bend the first dotted point to the middle. Do not crease it. Hold it there.', K => {
            const V = K.view(0.95, 0, 0); wheel(V, { cut: true, dots: true, curled: [true] }); V.line([TL, M], { w: 0.35, dash: [1.2, 1] });      // where the point was
            V.circ(-0.74 * h, -0.9 * h, 0.9, '#3a3a3a', { w: 0.2 }); V.arrow([[-0.66 * h, -0.94 * h], [-0.2 * h, -0.8 * h], [-0.06 * h, -0.14 * h]], { size: 2.4 });
          }],
          ['Bend the other 3 dotted points to the middle, one at a time. Hold them all with one finger.', K => {
            const V = K.view(0.95, 0, 0); wheel(V, { cut: true, curled: [true, true, true, true] });
          }],
          ['Push the pin through all 4 points, then through the middle of the square.', K => {
            const V = K.view(0.95, 0, 0); wheel(V, { cut: true, curled: [true, true, true, true], pin: true }); V.label('pin', 4.4, -2.2, { align: 'left' });
          }],
          ['From the side: slide a bead onto the pin behind the pinwheel. Push the pin into the eraser.', K => {
            const V = K.view(0.95, 0, 0), y = -7;
            V.line([[-15, y], [11.2, y]], { w: 0.9 }); V.circ(-15, y, 2, V.C.metal, { w: 0.45 }); pencil(V, 11, y + 3.4, 24, 5);
            // flat behind, toward the bead; the bent points bulge out in front, toward the pin's head
            V.area([[-5.4, y - 13.4], [-4, y - 13.4], [-4, y + 13.4], [-5.4, y + 13.4], [-6.6, y + 5], [-9.6, y + 1.6], [-9.6, y - 1.6], [-6.6, y - 5]], V.C.b, { w: 0.45, smooth: false });
            V.circ(-1.8, y, 2, V.C.a); V.label('bead', 0.4, y + 6); V.label('pin', -15, y - 4); V.label('eraser', 15, y + 0.2, { align: 'left' }); V.label('pinwheel', -6, y + 18, { align: 'center' });
          }],
          ['Hold it up and blow straight at the front, or walk into the wind. It spins!', K => {
            const V = K.view(0.95, 0, 0), c = [-5, -4];
            pencil(V, c[0], c[1] + 2, 26, 3.4); wheel(V, { cut: true, curled: [true, true, true, true], pin: true, s: 0.72, d: c });
            [0, 1].forEach(i => { const a = i * Math.PI - 0.2; V.arrow(Array.from({ length: 6 }, (_, j) => { const t = a - j * 0.16;      // anticlockwise: the closed, round sides go first
              return [c[0] + 19 * Math.cos(t), c[1] + 19 * Math.sin(t)]; }), { size: 2.4 }); });
          }]
        ]]
      });
    })();

    /**
     * LEARN A CRAFT: a little book from one sheet, with one cut.
     */
    (() => {
      const { craft } = CRAFTS;
      const W = 44, H = 30, u = W / 4, PAPER = '#ffffff', GREY = '#9a9a9a';
      // a flat sheet: creases already made (thin grey), folds to make now (dashed)
      const sheet = (V, x0, y0, w, h, o) => {
        o = o || {}; V.box(x0, y0, w, h, PAPER, { w: 0.5 });
        (o.crease || []).forEach(l => V.line(l, { w: 0.3, c: GREY }));
        (o.fold || []).forEach(l => V.line(l, { w: 0.45, dash: [1.4, 1] }));
      };
      const hMid = [[-W / 2, 0], [W / 2, 0]], vAt = x => [[x, -H / 2], [x, H / 2]];
      // seen from the front and a little from above: x across, z away from you, h up
      const ob = (x, z, h, y0) => [x + 0.5 * z, (y0 == null ? 9 : y0) - h - 0.38 * z];
      const panel = (V, a, b, fill, hh) => V.area([ob(a[0], a[1], 0), ob(b[0], b[1], 0), ob(b[0], b[1], hh || H / 2), ob(a[0], a[1], hh || H / 2)], fill, { w: 0.45 });
      const C2 = V => V.C.cloth2;

      craft(896, 'learn-mini-book', 'A little book from one sheet', 'One page of pictures: fold one sheet of paper, make one cut, and push it into a little book with 8 pages.', {
        subs: ['One sheet, one cut, no glue: a little book for a story, facts or a poem.'],
        need: [['paper', 'One sheet of paper, A4 or letter size'], ['scissors', 'Scissors'], ['pencil', 'Pencils, pens or crayons for the pages']],
        home: ['Paper printed on one side works: lay it printed side up at the start, and that side ends up hidden inside.', 'No scissors? Crease the cut line very hard, and tear it slowly.'],
        make: ['A book about one animal: a cover, 6 pages of facts and pictures, and "The end" on the back.', 'Unfold a finished book to see which way up each page goes. Then you can draw the pages before folding.'],
        wrong: ['The middle will not open? The cut is too short. It must reach the creases on both sides.', 'The book comes apart in two pieces? The cut went too far. Tape it and fold again.', 'The pages bulge? Run your thumbnail along every fold.'],
        pages: [[
          ['Lay the paper sideways. Fold it in half, top edge to bottom edge. Crease it hard, then open it.', K => {
            const V = K.view(0.92, -2, 0); sheet(V, -W / 2, -H / 2, W, H, { fold: [hMid] });
            V.arrow([[16, -13.6], [26, -1], [16, 12.6]]); V.label('top edge', -12, -16.4); V.label('bottom edge', -12, 18.6);
          }],
          ['Fold it in half from side to side. Crease it, and open it again.', K => {
            const V = K.view(0.92, 0, 2); sheet(V, -W / 2, -H / 2, W, H, { crease: [hMid], fold: [vAt(0)] });
            V.arrow([[-16, -12], [0, -21.5], [16, -12]]);
          }],
          ['Fold both sides in to the middle line. Crease, and open. Now there are 8 boxes.', K => {
            const V = K.view(0.92, 0, 2); sheet(V, -W / 2, -H / 2, W, H, { crease: [hMid, vAt(0)], fold: [vAt(-u), vAt(u)] });
            V.arrow([[-20, -12], [-11, -20.5], [-2, -12]]); V.arrow([[20, -12], [11, -20.5], [2, -12]]);          }],
          ['Fold it in half from side to side again. Start at the fold, and cut along the middle crease. Stop at the next crease.', K => {
            const V = K.view(1, 5, 0), x0 = -16, w = W / 2;
            V.box(x0 + 0.9, -H / 2 - 0.9, w, H, PAPER, { w: 0.4 }); sheet(V, x0, -H / 2, w, H, { crease: [[[x0, 0], [x0 + w, 0]], [[x0 + u, -H / 2], [x0 + u, H / 2]]] });
            V.line([[x0, -H / 2], [x0, H / 2]], { w: 0.9 }); V.label('fold', x0 - 1.4, -H / 2 + 3, { align: 'right' });
            V.line([[x0, 0], [x0 + 3.4, 0]], { w: 1 }); V.line([[x0 + 3.4, 0], [x0 + u, 0]], { w: 0.5, dash: [0.9, 0.7] });
            V.arrow([[x0 + u + 4.4, 6.4], [x0 + u + 0.5, 0.9]], { size: 1.8 }); V.label('stop here', x0 + u + 1.6, 9.4, { size: 2.5, align: 'left' });
            V.scissors(x0 - 5.6, 0, 0, 0.7);
          }],
          ['Open it out. There is now a slit across the 2 middle boxes, and nowhere else.', K => {
            const V = K.view(0.92, 0, 0); sheet(V, -W / 2, -H / 2, W, H, { crease: [hMid, vAt(-u), vAt(0), vAt(u)] });
            V.line([[-u, 0], [u, 0]], { w: 1.1 }); V.label('cut', 0, -2.2);
            [-u, u].forEach(x => V.arrow([[x, 8], [x, 1.4]], { size: 2.2 }));
          }],
          ['Fold it in half the long way again, top edge to bottom edge. The slit is now on the fold.', K => {
            const V = K.view(0.92, 0, 0), y0 = -3;
            V.line([[-W / 2, y0], [-W / 2, y0 - H / 2], [W / 2, y0 - H / 2], [W / 2, y0]], { w: 0.35, dash: [1.2, 1] }); V.arrow([[24, -14], [28.6, -4], [24, 6]]);
            sheet(V, -W / 2, y0, W, H / 2, { crease: [vAt(-u).map(q => [q[0], q[1] / 2 + y0 + H / 4]), vAt(0).map(q => [q[0], q[1] / 2 + y0 + H / 4]), vAt(u).map(q => [q[0], q[1] / 2 + y0 + H / 4])] });
            V.line([[-W / 2, y0], [W / 2, y0]], { w: 0.9 }); V.area([[-u, y0], [0, y0 - 0.9], [u, y0], [0, y0 + 0.9]], PAPER, { w: 0.35 });
            V.label('fold', -W / 2 + 4, y0 - 1.4); V.label('slit', 0, y0 + 7.4); V.arrow([[0, y0 + 4.6], [0, y0 + 1.3]], { size: 1.6 });
          }],
          ['Hold the two ends and push them towards each other. The slit opens out in the middle.', K => {
            const V = K.view(0.78, 0, 1), c = Math.cos(40 * DEG) * u, s = Math.sin(40 * DEG) * u, e = c + u; const L = ob(-e, 0, 7.5), R = ob(e, 0, 7.5), hands = f => { V.hold(L[0] + 5, L[1], true, 0.8, f); V.hold(R[0] - 5, R[1], false, 0.8, f); }; hands(false);
            panel(V, [-c, 0], [0, s], C2(V)); panel(V, [0, s], [c, 0], C2(V)); panel(V, [-e, 0], [-c, 0], PAPER); panel(V, [c, 0], [e, 0], PAPER);
            panel(V, [-c, 0], [0, -s], PAPER); panel(V, [0, -s], [c, 0], C2(V));
            hands(true);
            V.arrow([[-34, 14.5], [-25, 14.5]]); V.arrow([[34, 14.5], [25, 14.5]]);
            V.line([[-10, -20], [-4, -20], [0, -17.4], [4, -20], [10, -20]], { w: 1 }); V.line([[-4, -20], [0, -22.6], [4, -20]], { w: 1 }); V.label('from above', 12, -19.2, { size: 2.6, align: 'left' });
          }],
          ['Keep pushing until the 4 sides meet in a plus sign.', K => {
            const V = K.view(0.78, 0, 1); const L = ob(-u, 0, 7.5), R = ob(u, 0, 7.5), hands = f => { V.hold(L[0] + 4, L[1], true, 0.8, f); V.hold(R[0] - 4, R[1], false, 0.8, f); }; hands(false);
            panel(V, [0, 0], [0, u], C2(V)); panel(V, [-u, 0], [0, 0], PAPER); panel(V, [0, 0], [u, 0], PAPER);
            hands(true); panel(V, [0, 0], [0, -u], C2(V));
            V.line([[-5, -20], [5, -20]], { w: 1 }); V.line([[0, -25], [0, -15]], { w: 1 }); V.label('from above', 7, -19.2, { size: 2.6, align: 'left' });
          }],
          ['Fold all the pages round to one side and press flat. The book has a cover and 7 more pages.', K => {
            const V = K.view(1, 0, 0), w = 21, h = 28;
            [3, 2, 1].forEach(i => V.box(-w / 2 + i * 0.7, -h / 2 - i * 0.7, w, h, PAPER, { w: 0.35 }));
            V.box(-w / 2, -h / 2, w, h, PAPER, { w: 0.5 }); V.line([[-w / 2, -h / 2], [-w / 2, h / 2]], { w: 0.9 });
            V.label('My book', 0, -h / 2 + 6, { size: 3.6 }); V.circ(0, 3.4, 3, V.C.d);
            for (let i = 0; i < 8; i++) { const a = i * TAU / 8; V.line([[4 * Math.cos(a), 3.4 + 4 * Math.sin(a)], [5.4 * Math.cos(a), 3.4 + 5.4 * Math.sin(a)]], { w: 0.4 }); }
          }]
        ]]
      });
    })();
