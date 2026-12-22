    /**
     * LEARN A CRAFT: the sheets (878 and up). Each picture is drawn by a kit from tpl-crafts.js, in a box 60 by 40
     * (it may run on past the box: the frame cuts it off). Points of yarn are [x, y, height]: the higher one passes on top.
     * Blue yarn is already in place; the orange part of the same yarn is the part to watch in this step.
     */
    (() => {
      const { craft } = CRAFTS;
      const mir = p => p.map(q => [-q[0], q[1], q[2]]);

      /* ---------------- the slip knot: knitting, crochet and others ---------------- */
      // the loop that the short end makes, then (from point 11) the ball end
      const RING = [[-27, 15, 0], [-15, 12.5, 0], [-4, 9, 0], [5, 4, 0], [7.5, -4, 0], [2.5, -11, 0], [-5, -12.5, 0], [-12.5, -10, 0], [-15, -3, 0], [-11.5, 4, 0], [-4, 9, 1]];
      const slipA = K => {
        K.scene([{ p: RING.concat([[5, 12, 1], [13, 12, 0], [21, 8, 0], [26, 3, 0]]), cols: [[0, K.C.a], [9.6, K.C.b]], cut: [1] }]); K.ball(27, -1, 6, K.C.a);
        K.label('short end', -23, 10.2); K.label('ball', 27, -9.4); K.arrow([[4, 17], [13, 17], [20, 14]]);
      };
      const slipB = K => {
        K.scene([{ p: RING.concat([[4, 12.4, 1], [13, 10, 0], [16, 2.5, 0], [11, -3, -1], [3, -3.6, -1], [-6, -3.6, -1], [-15, -4, -1], [-25, -5, -1]]), cols: [[0, K.C.a], [9.6, K.C.b]], cut: [1] }]); K.ball(-28, -5, 6, K.C.a);
        K.label('short end', -26, 19.6, { align: 'left' }); K.arrow([[19, 9], [21, 1], [16, -7]]);
      };
      const slipC = K => {
        const p = [[-27, 18, 0], [-14, 17, 0], [-4, 14, 0], [5, 10, 0], [8, 3, 0], [3, -3, 0], [-4, -5, 0], [-12, -3, 0], [-15, 3, 0], [-12, 10, 0], [-4, 14, 1], [5, 17, 1], [14, 15, 0], [17, 8, 0], [12, 4.4, -1], [7, 4, -1], [1.6, 2.6, 0.3], [0.4, -4, 1], [1.6, -11, 1], [-3, -16.5, 1], [-7.6, -11, 1], [-6, -4, 1], [-8.6, 2.6, 0.3], [-15, 4.6, -1], [-24, 5, -1]];
        K.scene([{ p, cols: [[0, K.C.a], [14.6, K.C.b], [23, K.C.a]], cut: [1] }]); K.ball(-29, 4, 6, K.C.a);
        K.pinch(-1.4, -15.2, -14, false, { one: true }); K.arrow([[-13, -8], [-13, -17]]); K.label('new loop', -16, -11.5, { align: 'right' });
      };
      // a slip knot on a needle at y = -6 (its first point is the cut end; its last point is where the ball end leaves, on the left)
      const SLIP = mir([[4, 21, 0], [4, 15.5, 0], [1.5, 10.4, 0], [-4, 8.6, 0], [-5.6, 5, 0], [-2.6, 2.4, 0], [2.6, 2.4, 0], [5.6, 5, 0], [4, 8.8, 0.5], [-1, 10.8, 1], [-6, 11.2, 1], [-8.6, 8.6, 0], [-7.6, 5.6, -1], [-4.4, 5.2, -1], [-1.9, 2.6, 0.3], [-2.4, -1.5, 1], [-2.7, -6, 1], [-1.7, -10, 1], [0, -11.2, 2], [1.7, -10, 3], [2.7, -6, 3], [2.3, -1.5, 2.5], [1.9, 2.6, 0.3], [4.4, 5.6, -1], [8.6, 6.4, -1]]);
      // the same knot, at (x, y) on the needle, turned by deg and sized by k
      const slipAt = (K, x, y, deg, k) => K.move(SLIP.map(q => [q[0], q[1] + 6, q[2]]), x, y, deg, k);
      CRAFTS.slip = { slipA, slipB, slipC, slipAt };

      /* ---------------- 818 knitting ---------------- */
      // a row of knitted loops, one piece of yarn: x = the middle of each stitch, yb = the foot, h = the height, d = stitch width.
      // side 1: the loops come towards you through the row below (the smooth side); -1: the bumpy side.
      const loopRow = (xs, yb, h, d, side, o) => {
        o = o || {}; const p = [], f = side;
        xs.forEach((x, i) => {
          const D = (o.d && o.d[i]) || d, top = o.needle, w = 0.2 * ((o.leg && o.leg[i]) || 1);
          p.push([x - d * 0.5, yb + 1.1, -f], [x - d * 0.23, yb - 0.6, -f * 0.9], [x - d * w, yb - h * 0.36, f], [x - D * 0.36, yb - h * 0.72, top ? 1 : 0.1], [x - D * 0.25, yb - h * 0.94, top ? 1.2 : 0], [x, yb - h, top ? 2 : 0], [x + D * 0.25, yb - h * 0.94, top ? 3 : 0], [x + D * 0.36, yb - h * 0.72, top ? 3 : 0.1], [x + d * w, yb - h * 0.36, top ? (f > 0 ? 2 : -0.6) : f], [x + d * 0.23, yb - 0.6, -f * 0.9]);
        });
        p.push([xs[xs.length - 1] + d * 0.5, yb + 1.1, -f]);
        return p;
      };
      const PALE = K => K.C.a === '#ffffff' ? '#ffffff' : '#a9cbeb';
      const XS = [-46, -35.5, -25, -14.5];                              // stitches still waiting, then the first stitch at FX1
      const FX1 = -1, NY = -6, D0 = 10.5;
      const below = (K, xs) => [{ p: loopRow(xs, 16.5, 12, D0, 1).concat([[xs[xs.length - 1] + 9, 20.5, 0]], loopRow(xs, 23.5, 12, D0, -1).reverse(), loopRow(xs, 30.5, 12, D0, 1)), c: PALE(K) }];
      // the row on the left needle; its last point (the right foot of the first stitch) goes on into the ball end
      const onLeft = (K, wide, leg) => loopRow(XS.concat([FX1]), 9, 19, D0, -1, { needle: true, d: [0, 0, 0, 0, wide || D0], leg: [0, 0, 0, 0, leg] }).slice(0, -1);
      const leftN = tip => ({ rod: [-70, NY, tip == null ? 18 : tip, NY], z: 2 });
      // a straight row of small stitches, for the wide views
      const cast = (xs, y, k) => [].concat(...xs.map(x => [[x + 0.95 * k, y + 2.9, 1], [x + 0.8 * k, y - 1.4, 1], [x, y - 3, 2], [x - 0.8 * k, y - 1.4, 3], [x - 1.05 * k, y + 2.3, 3], [x - 1.75 * k, y + 4, 2]]));
      const fabric = (K, x, y, w, h) => { K.box(x, y, w, h, K.C.a); const seg = []; for (let r = 0, yy = y + 1.7; yy < y + h - 0.6; yy += 2, r++) for (let xx = x + 0.8 + (r % 2) * 1.2; xx < x + w - 1.2; xx += 2.4) K.line([[xx, yy + 0.35], [xx + 0.6, yy - 0.3], [xx + 1.2, yy + 0.35]], { w: 0.28, c: K.shade(K.C.a, 0.6) }); };

      craft(878, 'learn-knitting', 'Learn to knit', 'Two pages of pictures for a first try at knitting: the slip knot, casting on, the knit stitch, casting off, and needles you can make from dowels or chopsticks.', {
        subs: ['Knitting pulls one loop of yarn through another, over and over. In the pictures, orange (or dark) is the part of the yarn to watch.', 'The knit stitch is four moves: in, round, through, off. The first row is the hardest: go slowly.'],
        need: [['yarn', 'Smooth, light-coloured yarn, medium thick (size 4, worsted)'], ['needles', 'Two knitting needles, 5 to 6 mm thick'], ['scissors', 'Scissors'], ['blunt', 'A blunt needle with a big eye, for the ends']],
        home: ['Needles: two chopsticks, or two 25 cm pieces of 6 mm dowel. Sharpen one end in a pencil sharpener, round off the tip, and sand until nothing snags.',
          'Stoppers: wind a rubber band round the blunt end of each needle.',
          'Yarn: unravel an old sweater, or cut a T-shirt into one long strip 2 cm wide (use thicker needles).',
          'Blunt needle: a bobby pin, or wrap the end of the yarn in tape.'],
        make: ['A coaster: cast on 15 stitches, knit until it is square, cast off.', 'A scarf: cast on 25 stitches and keep knitting until it is as long as you are tall.'],
        wrong: ['More stitches than you started with? The yarn went over the needle by mistake, or you knitted into the gap between two stitches. Count after every row.',
          'A loop slipped off? Put it back on the needle before it runs down.', 'Too tight to push the needle in? Relax your hands and make looser loops.'],
        pages: [[
          ['Slip knot: make a loop on the table. The ball end goes on top where the yarn crosses.', slipA],
          ['Take the ball end round and slide it underneath the loop. You can see it through the hole.', slipB],
          ['Reach into the hole, pinch that piece of yarn and pull it up through. Now you have a new loop.', slipC],
          ['Put the new loop on a needle in your right hand. Pull the ball end until the loop is snug. That is stitch 1.', K => {
            const V = K.view(0.82), p = slipAt(V, -6, -6, 0, 1.05).concat([[-22, 3, 0], [-32, 9, 0], [-38, 14, 0]]);
            V.scene([{ p, cols: [[0, V.C.a], [14, V.C.b], [23, V.C.a]], cut: [1] }, { rod: [60, -6, -26, -6], z: 2 }]); V.ball(-40, 16, 6.5); V.grip(11, -6, 0);
            V.arrow([[-21, 9], [-29, 14.5]]); V.label('short end', -2, 20, { align: 'left' });
          }],
          ['Cast on: hold up your left thumb. Take the yarn across the front of it, round the back, and down into your fingers.', K => {
            const V = K.view(0.74, 0, 1), L = slipAt(V, 12, -15, 0, 0.82); const fh = V.fist(-17, -16); V.fistBack(fh);
            V.scene([{ p: L.concat([[-1, -7.6, 0], [-7, -8, 2], [-13, -8, 4], [-17, -7, 4], [-21, -5, 3], [-22.8, -2.8, 0], [-21, -1, -2], [-17, -0.8, -2], [-12, -0.4, -2], [-8, 2.4, -2], [-8, 7, -2], [-9, 11, -2], [-5, 13.2, -2], [0, 15, 0], [8, 17, 0], [16, 16, 0]]), cols: [[0, V.C.a], [23, V.C.b], [38, V.C.a]], cut: [1] }, { rod: [60, -15, -5, -15], z: 2 }, V.fistThumb(fh, 0)]);
            V.fistFront(fh); V.ball(20, 16, 6.5); V.grip(24, -15, 0); V.label('thumb', -29, -18); V.arrow([[-4, -12], [-9, -13.6], [-12, -13]]);
          }],
          ['Slide the needle tip up the front of your thumb, under the yarn. The yarn now lies across the needle.', K => {
            const V = K.view(0.74, 0, 1), deg = 21.5, ny = x => -8.6 + (x + 17) * 0.394, L = slipAt(V, 13, ny(13), deg, 0.82); const fh = V.fist(-17, -16); V.fistBack(fh);
            V.scene([{ p: L.concat([[-1, 8.5, -1], [-5, 4, -1], [-6, -4.5, -1], [-7, -11, 1], [-11, -13, 4], [-17, -8.6, 4.5], [-21, -5, 3], [-22.8, -2.4, 0], [-21, -0.6, -2], [-17, -0.4, -2], [-12, 0.2, -2], [-8.6, 3, -2], [-8, 7, -2], [-9, 11, -2], [-5, 13.2, -2], [-2, 17, 0], [-1, 24, 0], [-2, 50, 0]]), cols: [[0, V.C.a], [23, V.C.b], [40, V.C.a]], cut: [1] }, { rod: [60, ny(60), -27, ny(-27)], z: 2 }, V.fistThumb(fh, 0)]);
            V.fistFront(fh); V.grip(26, ny(26), deg); V.arrow([[-9, -19.6], [-18, -25], [-27, -24]]);
          }],
          ['Slip your thumb out. The loop stays on the needle.', K => {
            const V = K.view(0.74, 0, 1), L = slipAt(V, 12, -12, 0, 0.9); const fh = V.fist(-19, -1); V.fistBack(fh);
            V.scene([{ p: L.concat([[-2, 0, 0], [-6, -3, 0.6], [-7, -12, 1], [-10, -17, 1.4], [-15, -18.6, 2], [-20, -16, 3], [-21, -11, 3], [-18, -5, 2], [-13, 0, 0], [-9, 5, -2], [-9, 11, -2], [-11, 14, -2], [-7, 16.2, -2], [-2, 18, 0], [4, 19, 0], [12, 19, 0]]), cols: [[0, V.C.a], [23, V.C.b], [39, V.C.a]], cut: [1] }, { rod: [60, -12, -31, -12], z: 2 }, V.fistThumb(fh, 0)]);
            V.fistFront(fh); V.ball(16, 18, 6); V.grip(23, -12, 0); V.arrow([[-29, -4], [-29, 5]]);
          }],
          ['Pull the ball end until the loop is snug on the needle. That is stitch 2.', K => {
            const V = K.view(0.8, 0, 0), L = slipAt(V, 8, -9, 0, 0.95);
            V.scene([{ p: L.concat([[-5, 3.4, 0], [-8.4, -1, 0.6], [-9, -9, 1], [-10.4, -13, 1.4], [-13, -14.6, 2], [-15.4, -12.6, 3], [-16, -8, 3], [-16.2, -1, 1], [-18, 6, 0], [-23, 12, 0], [-25, 19, 0], [-18, 22, 0], [-9, 19, 0]]), cols: [[0, V.C.a], [23, V.C.b], [33, V.C.a]], cut: [1] }, { rod: [60, -9, -27, -9], z: 2 }]);
            V.ball(-3, 18, 6); V.pinch(-23.4, 12.6, 14, true); V.grip(19, -9, 0); V.arrow([[-12, 5], [-15, 13]]); V.num(1, 8, -18.6); V.num(2, -13, -19);
          }],
          ['Wind and slip again until you have 15 stitches. Keep them loose enough to slide.', K => {
            const V = K.view(0.8), xs = Array.from({ length: 14 }, (_, i) => 13 - i * 3.3), L = slipAt(V, 17, -4, 0, 0.5);
            V.scene([{ p: L.slice(0, 23).concat([[15.2, 1.2, 0]], cast(xs, -4, 1), [[-34, 3, 1], [-35, 9, 0], [-28, 15, 0], [-20, 16, 0]]), w: 1.6, cols: [[0, V.C.a], [24 + 13 * 6, V.C.b]], cut: [1], n: 6 }, { rod: [60, -4, -37, -4], z: 2 }]);
            V.ball(-15, 16, 6); V.grip(24, -4, 0); [[1, 17], [5, 17 - 4 * 3.3 - 0.7], [10, 17 - 9 * 3.3 - 0.7], [15, 17 - 14 * 3.3 - 0.7]].forEach(q => V.num(q[0], q[1], -11.4));
          }]
        ], [
          ['Move the needle with the stitches to your left hand, with its point to the right. Take the empty needle in your right hand.', K => {
            const V = K.view(0.72), xs = Array.from({ length: 15 }, (_, i) => -23 + i * 3);
            V.scene([{ p: [[-26, 8, 0], [-25.5, 3, 0]].concat(mir(cast(xs.map(x => -x), -5, 0.9)), [[21, 0, 1], [25, 8, 0], [22, 15, 0], [14, 18, 0]]), w: 1.5, cols: [[0, V.C.a], [2 + 15 * 6, V.C.b]], cut: [1], n: 6 }, { rod: [-70, -5, 27, -5], z: 2 }, { rod: [80, 4, 24, -17], z: 5 }]);
            V.ball(8, 18, 6.5); V.grip(-28, -5, 0, true); V.grip(39, -11.4, 20.5); V.label('left hand', -29, -19); V.label('right hand', 22, -21); V.label('first stitch', 10, -12.6); V.arrow([[14, -11.4], [18, -9.4]], { size: 2.4 });
          }],
          ['In (close-up of a later row): push the right needle into the first stitch, from the front. Its tip goes behind the left needle.', K => {
            const V = K.view(0.8, 3, 0), A = onLeft(V, 17);
            V.scene(below(V, XS.concat([FX1])).concat([{ p: A.concat([[6, 11, 0], [11, 15, -1], [15, 24, -1], [17, 60, -1]]), cols: [[0, V.C.a], [A.length - 0.5, V.C.b]] }, leftN(), { rod: [59, 31.4, -23, -19], zs: [[0, 6], [0.69, 5], [0.7, 0.4], [1, 0]] }]));
            V.grip(22, 8.7, 31.6); V.grip(-33, NY, 0, true); V.arrow([[6, -18], [-3, -21], [-12, -20]]);
          }],
          ['Round: take the yarn behind the right needle, round its tip, and back to the right between the two needles.', K => {
            const V = K.view(0.8, 3, 0), A = onLeft(V, 17);
            V.scene(below(V, XS.concat([FX1])).concat([{ p: A.concat([[7, 11, -1], [14, 8, -2], [17, 0, -2], [14, -9, -2], [5, -16, -2], [-8, -19.4, -2], [-17, -18.4, -2], [-21.4, -14.4, -1], [-18.4, -11.4, 1], [-12.6, -12.4, 1.6], [-6, -15, 1.6], [7, -20, 1.6], [26, -21, 1.6], [60, -20, 1.6]]), cols: [[0, V.C.a], [A.length - 0.5, V.C.b]] }, leftN(), { rod: [59, 31.4, -26, -20.8], zs: [[0, 6], [0.665, 5], [0.675, 0.4], [1, 0]] }]));
            V.grip(23, 9.3, 31.6); V.grip(-33, NY, 0, true); V.arrow([[-12, -24], [-24, -22.6], [-25.6, -15]]);
          }],
          ['Through: slide the right needle back and down until its tip comes to the front, bringing the new loop with it.', K => {
            const V = K.view(0.8, 3, 0), A = onLeft(V, 18, 2.3), ry = x => 3.4 + (x + 1) * 0.42;
            V.scene(below(V, XS.concat([FX1])).concat([{ p: A.concat([[8, 11, -1], [14, 8, -2], [14, 1, -2], [9, -2.6, -2], [5, -2.6, -1.5], [1.6, -1, 1], [1.4, 3.4, 6], [1, 8, 6], [-1.2, 10, 6], [-3.4, 8, 5], [-3.6, 3, 1.4], [-3, -2, -1], [-1.6, -8, -2], [3, -15, -2], [12, -19, -2], [30, -21, -2], [60, -21, -2]]), cols: [[0, V.C.a], [A.length - 0.5, V.C.b]] }, leftN(), { rod: [62, ry(62), -12, ry(-12)], z: 5 }]));
            V.grip(25, ry(25), 22.8); V.grip(-33, NY, 0, true); V.arrow([[-17, -13.5], [-21, -6], [-16, 1]]); V.label('new loop', 1, 15.6, { align: 'left' });
          }],
          ['Off: pull the left needle back until the old stitch slips off its tip. The new stitch stays on the right needle. One stitch is done!', K => {
            const V = K.view(0.8, 3, 0), A = loopRow(XS, 9, 19, D0, -1, { needle: true }).slice(0, -1), B = loopRow([FX1 + 2], 9, 12.5, D0, -1).slice(0, -1);
            V.scene(below(V, XS.concat([FX1 + 1])).concat([{ p: A.concat(B, [[9, 11, -1], [13, 8, -1], [13, 3, -1], [8, 2.6, -1], [3.6, 0, -0.9], [2.6, -3, 2], [5, -8.6, 3], [4, -14, 3], [1, -15.4, 2], [-2, -14, 1], [-3, -8.6, 1], [-0.4, -3, 1], [-1, 0, -0.8], [-4, 2.4, -1.4], [-7.6, 0, -2], [-7, -9, -2], [0, -18, -2], [14, -21, -2], [60, -22, -2]]), cols: [[0, V.C.a], [A.length + B.length - 0.5, V.C.b]] }, leftN(-8.6), { rod: [80, -11, -5.6, -11], z: 2 }]));
            V.grip(21, -11, 0); V.grip(-33, NY, 0, true); V.label('new stitch', 11, -25.4); V.label('old stitch', 15.4, 7.6, { align: 'left' }); V.arrow([[-14, -14], [-21, -14]]);
          }],
          ['Knit every stitch the same way. When the left needle is empty, swap hands: the full needle goes back to the left.', K => {
            const V = K.view(0.72), L = [-24, -21], R = Array.from({ length: 13 }, (_, i) => -8 + i * 3);
            V.scene([{ p: [[-27, 5, 0]].concat(mir(cast(L.map(x => -x), -8, 0.9)), [[-18, -3, -1], [-13, -1.4, -1], [-10, -3, 0]], mir(cast(R.map(x => -x), -8, 0.9)), [[30, -2, 0]]), w: 1.5, n: 6 }, { rod: [-70, -8, -14, -8], z: 2 }, { rod: [80, -8, -14.4 + 1.6, -8], z: 2 }]);
            fabric(V, -27.5, -3.4, 58, 15); V.grip(-30, -8, 0, true); V.grip(32, -8, 0);
            V.arrow([[-20, 17], [0, 21], [20, 17]]); V.arrow([[20, -18], [0, -22], [-20, -18]]);
          }],
          ['Cast off: knit 2 stitches. With the left needle, lift stitch 1 over stitch 2 and off the tip. Knit 1 more and lift again.', K => {
            const V = K.view(0.8), fy = 9;
            V.scene([{ p: [[-16, fy + 4, 0], [-12, fy + 3, 0], [-9.5, fy, 0], [-9.6, 2, 1], [-10.6, -4, 1], [-7, -8.4, 2], [-3.4, -4, 3], [-4.6, 2, 2], [-4.4, fy, 0], [-1, fy + 3, 0]], cols: [[0, V.C.a], [1.6, V.C.b], [8.5, V.C.a]] },
              { p: [[2, fy + 3, 0], [5, fy, 0], [5, 2, 1], [3.6, -5, 1], [-0.4, -11, 4], [-4.6, -14.6, 6], [-9, -15.6, 8], [-10.8, -13.2, 9], [-7, -10.8, 9], [0, -8, 8], [7.4, -3.4, 6], [10.4, 3, 2], [10.2, fy, 0], [11.4, fy + 3, 0]] },
              ...[-24.5, -19].map(x => { const n = 10.4 - (x + 70) * 0.3739; return { p: [[x - 3, fy + 3, 0], [x - 1, fy, 0], [x - 1.6, n + 4, 6], [x - 1.5, n - 1.6, 6], [x, n - 3, 7], [x + 1.6, n - 1.6, 8], [x + 1.7, n + 4, 8], [x + 1, fy, 1], [x + 3, fy + 3, 0]] }; }),
              { rod: [70, -4, -18, -4], z: 2 }, { rod: [-70, 10.4, -1, -15.4], zs: [[0, 7], [1, 7]] }]);
            fabric(V, -60, fy - 0.4, 73, 13); V.grip(20, -4, 0); V.grip(-34, -3.06, -20.5, true); V.num(2, -7, 3.4); V.num(1, 14, 3.4); V.arrow([[-6, -20.6], [-19, -19], [-23, -11.4]]);
          }],
          ['One loop left? Cut the yarn, 15 cm long. Slip the loop off the needle, put the end through it and pull tight.', K => {
            const V = K.view(0.8), top = -2; fabric(V, -10, top, 38, 22);
            V.chain(-9.8, top - 1, 9, 4.2);
            V.scene([{ p: mir([[7.6, top + 2, 1], [6.6, -7, 1], [9, -14, 1], [15, -15, 2], [17.6, -9.6, 3], [13, -3, 3], [9.4, top + 3, 2], [13, 7, 2], [21, 6, 2], [25, -2, 2], [20, -8.4, 1], [12, -10.4, 2], [3, -12, 3], [-8, -13.5, 3], [-16, -13.5, 3]]), cols: [[0, V.C.a], [6.4, V.C.b]], cut: [0, 1] }]);
            V.scissors(28, -14.5, 180, 0.8); V.arrow([[0, -17.4], [12, -19.4]]);
          }],
          ['Hide both ends: thread them into the blunt needle, weave them in and out of the stitches, then trim.', K => {
            const V = K.view(0.8), y = 3; fabric(V, -22, -15, 38, 32);
            const w = [[-21, -13.6, 1], [-28, -12, 1], [-30, -4, 1], [-25, 2, 1], [-18, y, 1]]; V.scene([{ p: w, c: V.C.b, w: 1.7 }]);
            [-13, -4, 5].forEach(x => V.scene([{ p: [[x, y, 1], [x + 2.5, y - 0.4, 1], [x + 5, y, 1]], c: V.C.b, w: 1.7 }])); V.scene([{ p: [[14, y, 1], [20, y - 0.6, 1], [25, y, 1], [27, y + 2.4, 1], [24, y + 4.6, 1], [20, y + 5.4, 1]], c: V.C.b, w: 1.7, cut: [0, 1] }]); V.pin(24.4, y, 46, y - 2, { w: 1.2 });
            V.arrow([[26, -5], [38, -6.4]]);
          }]
        ]]
      });
    })();
