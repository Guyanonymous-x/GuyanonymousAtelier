    /**
     * LEARN A CRAFT: crochet and finger crochet. The same rules as tpl-crafts2.js.
     */
    (() => {
      const { craft, slip } = CRAFTS, { slipA, slipB, slipC, slipAt } = slip;

      // a crochet chain, one piece of yarn: n chains from x to the right, each d long; it ends behind the work
      const chainP = (x, y, n, d) => {
        const p = [], h = d * 0.33;
        for (let i = 0; i < n; i++) { const b = x + i * d; p.push([b, y - 0.9, 0.6], [b + d * 0.5, y - h, 1], [b + d * 1.14, y - h * 0.74, 0.2], [b + d * 1.36, y, 0], [b + d * 1.14, y + h * 0.74, 0.2], [b + d * 0.5, y + h, 1], [b + d * 0.04, y + 0.9, 0.6], [b - d * 0.06, y + 0.2, -0.8], [b + d * 0.5, y, -1]); }
        return p;
      };
      // the left hand from its thumb side (V9.0, drawn from the hand model): the first finger up with the yarn over it, the
      // middle finger and thumb holding the work at (x, y). finger() draws the back of the hand and gives the first finger for
      // the scene; overFinger() is the yarn from the work over that finger and down under the thumb; hold() draws the thumb
      const pose = (K, x, y) => K.crochetHand(x, y, -8, true);
      const finger = (K, x, y) => { const h = pose(K, x, y); K.hookBack(h); return K.hookFinger(h, 0); };
      const overFinger = (K, x, y) => { const h = pose(K, x, y), on = h.on; return [on(1, 0.85, 2.4, -1), on(1, 0.72, -1.9, -1), on(1, 0.55, -2.2, 1), on(1, 0.38, 2.1, 2), on(0, 0.75, 2.8, 2), h.under]; };
      const hold = (K, x, y, ball) => {
        if (ball !== false) { const b = ball || 1, w = b + 22; K.scene([{ p: [[x - 22, y + 9, 0], [x - 22 + w * 0.17, y + 14.6, 0], [x - 22 + w * 0.48, y + 17, 0], [x - 22 + w * 0.78, y + 16.4, 0]], c: K.C.a }]); K.ball(x + b, y + 15, 5.4); }
        K.hookFront(pose(K, x, y), null, ball === false);
      };
      const fingerTip = (K, x, y) => pose(K, x, y).tip;

      const E = 14, CH = 7;                                             // the close-up: the chain's right end, the length of one chain
      const row = y => chainP(E - 12 * CH, y, 12, CH);                  // chain 1 is next to the hook, chain 2 the one after it
      const lp = (x, y, top, o) => { const w = (o && o.w) || 2.1; return [[x - w, y, 1], [x - w - 0.3, top + 4, 1], [x - w * 0.7, top + 0.5, 1.2], [x, top - 0.4, 2], [x + w * 0.7, top + 0.5, 3], [x + w + 0.3, top + 4, 3], [x + w, y, 2]]; };

      craft(879, 'learn-crochet', 'Learn to crochet', 'Two pages of pictures for a first try at crochet: the slip knot, the chain, single crochet, turning and finishing, with a hook you can make yourself.', {
        subs: ['Crochet pulls loops of yarn through other loops with one hook. In the pictures, orange (or dark) is the part of the yarn to watch.', 'Single crochet, the first stitch to learn. (In the United Kingdom it is called double crochet.)'],
        need: [['yarn', 'Smooth, light-coloured yarn, medium thick (size 4, worsted)'], ['hook', 'A crochet hook, 5 to 6 mm thick'], ['scissors', 'Scissors'], ['blunt', 'A blunt needle with a big eye, for the ends']],
        home: ['A hook from a stick or a 10 mm dowel: an adult cuts a notch near one end. Round off the tip and sand until nothing snags.',
          'Yarn: cut a T-shirt into one long strip 2 cm wide, or cut plastic bags into loops and knot them in a line.',
          'Blunt needle: a bobby pin, or pull the ends in with the hook.'],
        make: ['A coaster: chain 11, then rows of 10 single crochet until it is square.', 'A bracelet or bookmark: one long chain, with one row of single crochet along it.'],
        wrong: ['The edges lean in? You missed the last stitch of a row. Count every row.', 'The chain is too tight to get the hook in? Make the loops on the thick part of the hook, not on its neck.', 'A mistake? Take the hook out, pull the yarn back to before it, and start again from there.'],
        pages: [[
          ['Slip knot: make a loop on the table. The ball end goes on top where the yarn crosses.', slipA],
          ['Take the ball end round and slide it underneath the loop. You can see it through the hole.', slipB],
          ['Reach into the hole, pinch that piece of yarn and pull it up through. Now you have a new loop.', slipC],
          ['Put the new loop on the hook. Pull the ball end until the loop is snug but can still slide.', K => {
            const V = K.view(0.82), p = slipAt(V, -4, -6, 0, 1.05).concat([[-20, 3, 0], [-30, 9, 0], [-38, 14, 0]]);
            V.scene([{ p, cols: [[0, V.C.a], [14, V.C.b], [23, V.C.a]], cut: [1] }, { hook: [-18, -6, 0, 80], z: 2 }]); V.ball(-40, 16, 6.5); V.grip(13, -6, 0); V.arrow([[-19, 9], [-27, 14.5]]); V.label('short end', 0, 20, { align: 'left' });
          }],
          ['Pinch the knot with your left thumb and middle finger. Let the yarn run up over your first finger.', K => {
            const V = K.view(0.72, 2, 2), L = slipAt(V, 9, -4, 0, 0.85);
            V.scene([finger(V, 0.5, 9), { p: L.slice(0, -1).concat([[0.6, 4.6, -1], [-2, 0, -1]], overFinger(V, 0.5, 9)), cols: [[0, V.C.a], [22, V.C.b]], cut: [1] }, { hook: [-5, -4, 0, 80], z: 2 }]);
            hold(V, 0.5, 9); V.grip(22, -4, 0); const ft = fingerTip(V, 0.5, 9); V.label('first finger', ft[0] - 3, ft[1] - 5);
          }],
          ['Yarn over: slide the hook under the yarn, so the yarn lies over the hook. Catch it in the notch.', K => {
            const V = K.view(0.72, 2, 2), L = slipAt(V, 13, -4, 0, 0.85);
            V.scene([finger(V, 3, 10), { p: L.slice(0, -1).concat([[5, 4.4, -1], [1.6, 1.6, -1], [0, -4, 1], [-1.2, -7.2, 2], [-2.6, -4, 3.4], [-3, -0.6, 3.4], [-5, 0, 2]], overFinger(V, 3, 10)), cols: [[0, V.C.a], [22, V.C.b]], cut: [1] }, { hook: [-8, -4, 0, 80], z: 2 }]);
            hold(V, 3, 10); V.grip(24, -4, 0); V.arrow([[3, -10.4], [-1, -13], [-5, -10]]);
          }],
          ['Turn the notch down and pull the hook back to the right. It brings the yarn out through the loop.', K => {
            const V = K.view(0.72, 2, 2), L = slipAt(V, 3, -4, 0, 0.85);
            const q = L.slice(0, 16).concat([[0.8, -4, 1], [1.4, -8.8, 1], [3.4, -10.2, 2], [5.6, -8.6, 4], [6, -4, 4], [5.2, 0.4, 3]], L.slice(22, 24));
            V.scene([finger(V, -4, 10.5), { p: q.concat([[-5, 3, -1], [-4, -1.6, 0.4], [2, -2, 2.6], [10, -2.2, 3], [15, -1.6, 3.4], [17.2, -3.6, 3], [15.6, -6.6, 1.4], [9, -6.4, 2.8], [2, -6.2, 2.6], [-5, -6.4, 0.4]], overFinger(V, -4, 10.5)), cols: [[0, V.C.a], [24, V.C.b]], cut: [1] }, { hook: [11.6, -4, 0, 80], z: 2 }]);
            hold(V, -4, 10.5); V.grip(29, -4, 0); V.arrow([[4, -14], [17, -14]]);
          }],
          ['That is 1 chain stitch, with a new loop on the hook. Yarn over and pull through again for the next one.', K => {
            const V = K.view(0.72, 2, 2), c = chainP(-6, 8, 2, 7);
            V.scene([finger(V, -9, 10.5), { p: [[-12, 16, 0], [-12, 11, 0], [-9, 8, 0]].concat(c, [[8, 7.2, 0.6]], lp(12.5, 3, -7.6), [[10, 7.4, 0.5], [7.4, 8.4, -1], [3, 5, -1], [-6, -4, -1]], overFinger(V, -9, 10.5)), cols: [[0, V.C.a], [21, V.C.b], [30, V.C.a]], cut: [1] }, { hook: [-2, -4, 0, 80], z: 2 }]);
            hold(V, -9, 10.5); V.grip(24, -4, 0); V.num(1, 5, 14.6);
          }],
          ['Keep going until you have 11 chains. Count the V shapes, but not the loop on the hook.', K => {
            const V = K.view(0.72, 0, 2), c = chainP(-36, 6, 11, 4.5);
            V.scene([{ p: [[-44, 12, 0], [-41, 9, 0], [-38, 6.4, 0]].concat(c, [[13.5, 5.2, 0.6]], lp(17, 1, -9.6, { w: 1.7 }), [[15.6, 5.4, 0.5], [13.4, 7, -1], [13.4, 13, -1], [16, 18, 0], [22, 19, 0]]), w: 1.6, n: 6, cols: [[0, V.C.a], [102, V.C.b], [110, V.C.a]], cut: [1] }, { hook: [4, -6.4, 0, 80], z: 2 }]);
            V.ball(24, 18, 5.4); V.grip(27, -6.4, 0); [[1, 12.6], [2, 8.1], [3, 3.6], [11, -32.6]].forEach(q => V.num(q[0], q[1], q[0] === 2 ? 12.6 : -0.6));
          }]
        ], [
          ['Skip chain 1, next to the hook. Push the hook into the middle of chain 2, from front to back.', K => {
            const V = K.view(0.8, 3, 0), y = 4;
            V.scene([finger(V, -13, 8), { p: row(y).concat([[E, y - 0.9, 0.6], [19, y - 0.6, 1], [24, y + 3, 4], [23.6, y + 10, 5], [19, y + 12, 2], [15.6, y + 7, 1], [14.6, y + 2, 1], [12.4, y + 0.6, -1], [8, 0, -1], [0, -8, -1]], overFinger(V, -13, 8)), cols: [[0, V.C.a], [118, V.C.b]] }, { hook: [-4.6, -2.4, 33, 80], zs: [[0, -0.6], [0.13, 0.2], [0.17, 2], [1, 4]] }]);
            hold(V, -13, 8, false); V.grip(26, 17.6, 33); V.num(1, 13.4, -3.6); V.num(2, 1, 11.4);
          }],
          ['Yarn over, and pull it back out through chain 2 only. Now there are 2 loops on the hook.', K => {
            const V = K.view(0.8, 3, 0), y = 13, t = -9.4;
            V.scene([finger(V, -13, 14), { p: row(y).concat([[E, y - 0.9, 0.6]], lp(17.5, 5, t), [[15, 11.4, 0.5], [12, y, -1], [7, y, -1], [4, y - 0.6, -0.4], [3, y - 3.6, 1.6]], lp(4.6, 2, t).slice(0, -1), [[6.6, 2, 2], [5.9, y - 3.6, 1.6], [5, y - 0.6, -0.4], [1, y - 1, -1], [-4, 4, -1]], overFinger(V, -13, 14)), cols: [[0, V.C.a], [120, V.C.b]] }, { hook: [-9, -6.2, 0, 80], z: 2 }]);
            hold(V, -13, 14, false); V.grip(27, -6.2, 0); V.num(1, 17.5, -14); V.num(2, 4.6, -14);
          }],
          ['Yarn over once more: slide the hook under the yarn and catch it in the notch.', K => {
            const V = K.view(0.8, 3, 0), y = 13, t = -9.4;
            V.scene([finger(V, -15, 14), { p: row(y).concat([[E, y - 0.9, 0.6]], lp(18.5, 5, t), [[15, 11.4, 0.5], [12, y, -1], [7, y, -1], [4, y - 0.6, -0.4], [3, y - 3.6, 1.6]], lp(7, 2, t).slice(0, -1), [[8.4, 2, 2], [6, y - 3.6, 1.6], [5, y - 0.6, -0.4], [1, y - 1, -1], [-2, 4, -1], [-2.4, -4, 1], [-3.4, -9.4, 2], [-5, -7, 3.4], [-5.2, -3, 3.4], [-8, -1.6, 2], [-10.6, -6, -1]], overFinger(V, -15, 14)), cols: [[0, V.C.a], [132, V.C.b]] }, { hook: [-10.4, -6.2, 0, 80], z: 2 }]);
            hold(V, -15, 14, false); V.grip(28, -6.2, 0); V.arrow([[1, -13], [-4, -15.6], [-8.6, -12.6]]);
          }],
          ['Pull the hook back through both loops. That is 1 single crochet, with 1 loop left on the hook.', K => {
            const V = K.view(0.8, 3, 0), y = 13, t = -11.4;
            V.scene([finger(V, -15, 14), { p: row(y).concat([[E, y - 0.9, 0.6], [14.4, 8, 0.5], [10, 2.6, 0], [5, 0.6, 0], [3.4, 2.2, 0], [6, 4.4, 0], [12, 6.4, 0.4], [17, 9.6, 0.4], [15, 12.6, 0], [12, y, -1], [7, y, -1], [4, y - 0.6, -0.4], [3, y - 3.6, 1.6], [2.4, 5, 1.4], [3.4, 0, 0.2], [6.4, -1.6, 0.2], [8.6, 0.4, 0.2], [7.6, 5.6, 1.4], [6, y - 3.6, 1.6], [5, y - 0.6, -0.4], [2, y - 2, -1], [2, 5, -1], [4.4, 2, -0.8]], lp(5, -4, t).map((q, i) => i ? q : [3.6, -3, 1.4]), [[7.4, -3, 2], [6.4, 2, -0.8], [2, 4, -1], [-3, 0, -1]], overFinger(V, -15, 14)), cols: [[0, V.C.a], [130, V.C.b], [142, V.C.a]] }, { hook: [-8, -8.2, 0, 80], z: 2 }]);
            hold(V, -15, 14, false); V.grip(22, -8.2, 0); V.arrow([[-2, -16], [11, -16]]);
          }],
          ['Make 1 single crochet in every chain, from right to left. You will have 10.', K => {
            const V = K.view(0.8, 0, 1), d = 5; V.chain(-32, 13, 11, d); V.scRow(-7, 3.4, 5, d, 9, { w: 1.7 }); V.chain(-2, 2.4, 4, d);
            V.scene([{ p: [[-3.4, 5, 0]].concat(lp(-4.4, 0, -11, { w: 1.6 }), [[-2.6, 4, 0]]), w: 1.7, c: V.C.b }, { hook: [-17, -7.6, 0, 80], z: 2 }]); V.grip(14, -7.6, 0);
            [1, 2, 3, 4, 5].forEach(q => V.num(q, 15.6 - (q - 1) * d, 18.6)); V.arrow([[-12, 6], [-30, 6]]); V.label('chain 1', 21, 19.6, { size: 2.6, align: 'left' });
          }],
          ['At the end of the row, chain 1. Then turn the work round, like a page of a book.', K => {
            const V = K.view(0.8, 0, 1), d = 4.4; V.chain(-22, 17, 10, d); V.scRow(-22, 8.4, 10, d, 8, { w: 1.6 }); V.chain(-21, 7.4, 10, d); V.chain(-22.4, 2.2, 1, 4.6, { c: V.C.b });
            V.scene([{ p: [[-20, 2, 0]].concat(lp(-19.4, -2, -10, { w: 1.6 }), [[-17.4, 2.6, 0]]), w: 1.6, c: V.C.b }, { hook: [-31, -6.8, 0, 80], z: 2 }]); V.grip(2, -6.8, 0);
            V.line([[0, -1], [0, 27]], { w: 0.5, dash: [1.4, 1.2] }); V.arrow([[-15, 21.4], [-9, 23.6], [0, 24.4], [9, 23.6], [15, 21.4]]); V.label('chain 1', -25, 1, { align: 'right', size: 2.5 });
          }],
          ['Next row: start in the first V (the chain 1 does not count). Push the hook under both strands of the V. 1 single crochet in each V.', K => {
            const V = K.view(0.8, 0, 1), d = 12; V.scRow(-46, 4, 8, d, 15, { w: 2.4 }); V.scene([{ p: chainP(-46, 20.4, 8, d), w: 2.4 }]);
            const p = chainP(-46, 3, 8, d); V.scene([{ p, w: 2.4, cols: [[0, V.C.a], [9 * 4 - 0.6, V.C.b], [9 * 4 + 6.4, V.C.a]] }, { hook: [2.6, -8.4, 60, 80], zs: [[0, -2], [0.245, -1.6], [0.25, 2.4], [1, 3]] }]);
            V.grip(17.6, 17.6, 60); V.arrow([[17, -4], [11.4, -13]]);
          }],
          ['To finish, cut the yarn, 15 cm long. Pull the end right through the last loop, and pull it tight.', K => {
            const V = K.view(0.8, 0, 1), d = 4.4; [0, 1].forEach(r => { V.chain(-5.2, 19 - r * 9, 8, d); V.scRow(-5.2, 10.4 - r * 9, 8, d, 8, { w: 1.6 }); }); V.chain(-5.2, 1, 8, d);
            V.scene([{ p: [[4, 3, 1], [3.4, -6, 1], [6, -13, 1], [12, -14, 2], [14.4, -8.6, 3], [10, -2, 3], [6, 3, 2], [10, 8, 2], [18, 7, 2], [22, -1, 2], [17, -7.4, 1], [9, -9.4, 2], [0, -11, 3], [-11, -12.5, 3], [-19, -12.5, 3]].map(q => [-q[0], q[1], q[2]]), cols: [[0, V.C.a], [6.4, V.C.b]], cut: [0, 1] }]);
            V.scissors(31, -13.5, 180, 0.8); V.arrow([[3, -16.4], [15, -18.4]]);
          }],
          ['Hide both ends: thread them into the blunt needle, weave them along inside the stitches, then trim.', K => {
            const V = K.view(0.8, 0, 1), d = 4.4; [0, 1, 2].forEach(r => { V.chain(-28, 18 - r * 9, 10, d); V.scRow(-28, 9.4 - r * 9, 10, d, 8, { w: 1.6 }); }); V.chain(-28, -9, 10, d); const y = 4;
            V.scene([{ p: [[-27, -9, 1], [-33, -7, 1], [-34, 0, 1], [-29, y, 1], [-25, y, 1]], c: V.C.b, w: 1.6 }]); [-19, -8, 3].forEach(x => V.scene([{ p: [[x, y, 1], [x + 3, y - 0.4, 1], [x + 6, y, 1]], c: V.C.b, w: 1.6 }]));
            V.scene([{ p: [[13, y, 1], [18, y - 0.4, 1], [23, y, 1], [25, y + 2.4, 1], [22, y + 4.6, 1], [18, y + 5.4, 1]], c: V.C.b, w: 1.6, cut: [0, 1] }]); V.pin(22.4, y, 44, y - 2, { w: 1.2 }); V.arrow([[26, -4], [37, -5.4]]);
          }]
        ]]
      });
      CRAFTS.hookKit = { chainP, finger, overFinger, hold, lp, fingerTip };
    })();
