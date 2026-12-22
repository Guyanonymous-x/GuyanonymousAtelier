    /**
     * LEARN A CRAFT: finger crochet, finger knitting and spool knitting. The same rules as tpl-crafts2.js.
     */
    (() => {
      const { craft, slip } = CRAFTS, { slipA, slipB, slipC, slipAt } = slip, { chainP, finger, overFinger, hold } = CRAFTS.hookKit;
      const W = 2.3;                                                    // thick yarn

      // the right hand pointing to the left, its first finger used as the hook, fingertip at (x, y), turned by deg (V9.0: drawn
      // from the hand model, the same size as the left hand). Draw the palm, then the scene with the finger in it (z 2), then the thumb.
      const pose = (V, x, y, deg) => V.pointHand(x, y, deg || 0);
      const palm = (V, x, y, deg) => V.hookBack(pose(V, x, y, deg));
      const tip = (V, x, y, z, deg) => V.hookFinger(pose(V, x, y, deg), z || 2);
      const thumb = (V, x, y, deg) => V.hookFront(pose(V, x, y, deg));
      // the finger pushed into a hole: its last d units lie behind the work, the rest in front
      const poke = (it, d) => {
        const p = it.fing, q = []; let s = 0; for (let i = p.length - 1; i > 0; i--) { const a = p[i], b = p[i - 1], L = Math.hypot(a[0] - b[0], a[1] - b[1]), at = (v, z) => [a[0] + (b[0] - a[0]) * v / L, a[1] + (b[1] - a[1]) * v / L, z]; q.push([a[0], a[1], s < d ? -3 : 4]); if (s < d && s + L > d) q.push(at(d - s - 0.4, -3), at(d - s, 4)); s += L; }
        q.push([p[0][0], p[0][1], 4]); return Object.assign(it, { fing: q.reverse() });
      };
      // a loop round the finger at height y (finger centre), both legs going down to yb; the near leg lies in front
      const lpF = (x, yb, y) => [[x - 1.6, yb, 0.6], [x - 2.8, y + 3.4, 1], [x - 2, y - 3, 1.2], [x, y - 4.2, 2], [x + 2, y - 3, 3], [x + 2.8, y + 3.4, 3], [x + 1.6, yb, 2]];
      const E = 11, CH = 8, row = y => chainP(E - 12 * CH, y, 12, CH);

      craft(880, 'learn-finger-crochet', 'Finger crochet', 'Two pages of pictures for crochet with no hook: your first finger does its work. A chain, single crochet and finishing, for chunky yarn and small hands.', {
        subs: ['The same stitches as crochet, with your finger as the hook. Orange (or dark) is the part of the yarn to watch.', 'A second row makes it wider: single crochet, worked back along the chain.'],
        need: [['yarn', 'Very thick yarn (size 5 to 7), or 2 or 3 thinner strands held together'], ['hand', 'Your hands'], ['scissors', 'Scissors']],
        home: ['Yarn: cut an old T-shirt into one long strip 3 cm wide, and stretch it so that it curls into a cord.',
          'Strips of fleece or an old sheet, cotton rope or thick string also work.',
          'For a thicker cord, hold several thin strands together and use them as one.'],
        make: ['A necklace, belt or gift tie: one long chain.', 'A headband: a chain as long as your head is round, then one row of single crochet. Knot the two ends together.'],
        wrong: ['The stitches are too tight? Keep every loop as wide as your finger.', 'It all came undone? The last loop slipped off. Put it back on your finger, or pin it when you stop.', 'Holes or bumps? Pull each new loop to the same size.'],
        pages: [[
          ['Slip knot: make a loop on the table. The ball end goes on top where the yarn crosses.', slipA],
          ['Take the ball end round and slide it underneath the loop. You can see it through the hole.', slipB],
          ['Reach into the hole, pinch that piece of yarn and pull it up through. Now you have a new loop.', slipC],
          ['Put the new loop on your right first finger. Pull the ball end until it is snug but can still slide.', K => {
            const V = K.view(0.76, 0, 0), p = slipAt(V, -5, -6, 0, 1.15).concat([[-20, 4, 0], [-30, 9, 0], [-40, 13, 0]]);
            palm(V, -14, -6); V.scene([{ p, w: W, cols: [[0, V.C.a], [14, V.C.b], [23, V.C.a]], cut: [1] }, tip(V, -14, -6)]); thumb(V, -14, -6);
            V.ball(-40, 14, 6.5); V.arrow([[-19, 10], [-28, 14.5]]); V.label('short end', -3, 22, { align: 'left' });
          }],
          ['Pinch the knot with your left thumb and middle finger. Let the yarn run up over your left first finger.', K => {
            const V = K.view(0.7, 2, 1), L = slipAt(V, 0, -5, 0, 1.1);
            palm(V, -9, -5); V.scene([finger(V, -8.5, 11), { p: L.slice(0, -1).concat([[-9, 6.5, -1], [-12, 0, -1]], overFinger(V, -8.5, 11)), w: W, cols: [[0, V.C.a], [22, V.C.b]], cut: [1] }, tip(V, -9, -5)]);
            thumb(V, -9, -5); hold(V, -8.5, 11, -9); const ft = CRAFTS.hookKit.fingerTip(V, -8.5, 11); V.label('left first finger', ft[0] - 4, ft[1] - 5);
          }],
          ['Yarn over: slide your right finger under the yarn, so the yarn lies over it, near the tip.', K => {
            const V = K.view(0.7, 2, 1), L = slipAt(V, 3, -5, 0, 1.1);
            palm(V, -13, -5); V.scene([finger(V, -6, 11.5), { p: L.slice(0, -1).concat([[-5, 4, -1], [-5.4, -5, 1], [-6.4, -9.2, 2], [-8.2, -5, 3.4], [-9, -0.8, 3.4], [-12.6, -1, 2]], overFinger(V, -6, 11.5)), w: W, cols: [[0, V.C.a], [22, V.C.b]], cut: [1] }, tip(V, -13, -5)]);
            thumb(V, -13, -5); hold(V, -6, 11.5, -9); V.arrow([[-1, -13], [-6, -15.4], [-11, -12]]);
          }],
          ['With your right thumb, lift the old loop over the new yarn and off your fingertip. The new yarn stays on.', K => {
            const V = K.view(0.7, 2, 1), L = slipAt(V, 7, -5, 0, 1.1), T = -15;
            const old = L.slice(0, 16).concat([[-2, -1.4, 0.5], [T + 9.4, -5, 0.6], [T + 8, -9.4, 2.4], [T + 6, -6, 4], [T + 5.6, -1.4, 4], [T + 10, 2.8, 3.6]], L.slice(22, 24));
            palm(V, T, -5, 0, 3); V.scene([finger(V, 2, 16), { p: old.concat([[1.4, 5, -1], [2.8, 0.4, 1.2], [3, -5, 1.4], [1.8, -9.2, 2], [-0.4, -5, 3], [-2, -0.8, 3.2], [-6, 0.4, 2.8], [-12, -0.4, 2.4], [-17, -4, 0]], overFinger(V, 2, 16)), w: W, cols: [[0, V.C.a], [24, V.C.b]], cut: [1] }, tip(V, T, -5, null, 0, 3)]);
            thumb(V, T, -5, 0, 3); V.scene([{ p: [[-17, 21, 0], [-14, 26, 0], [-11, 40, 0]], w: W }]); hold(V, 2, 16, false); V.arrow([[-4, -13], [-16, -13]]); V.label('old loop', -8, -16);
          }],
          ['That is 1 chain stitch, with a new loop on your finger. Yarn over and do the same again.', K => {
            const V = K.view(0.7, 2, 1), c = chainP(-13, 11, 2, 8);
            palm(V, -1, -5); V.scene([finger(V, -16, 13.5), { p: [[-20, 19, 0], [-20, 14, 0], [-16, 11, 0]].concat(c, [[3, 10, 0.6]], lpF(8, 5, -5), [[5, 10.4, 0.5], [1.4, 11.4, -1], [-3, 8, -1], [-13, -1, -1]], overFinger(V, -16, 13.5)), w: W, cols: [[0, V.C.a], [21, V.C.b], [30, V.C.a]], cut: [1] }, tip(V, -1, -5)]);
            thumb(V, -1, -5); hold(V, -16, 13.5); V.num(1, -1, 18.4);
          }],
          ['Keep going until the chain is as long as you want. Keep every loop as wide as your finger.', K => {
            const V = K.view(0.7, 2, 1), c = chainP(-44, 9, 8, 6);
            palm(V, -4, -6); V.scene([{ p: [[-56, 16, 0], [-50, 11, 0], [-46, 9.4, 0]].concat(c, [[4, 8, 0.6]], lpF(8, 3, -6), [[5.6, 8.4, 0.5], [2.4, 9.6, -1], [2, 15, -1], [7, 20, 0], [14, 21, 0]]), w: W, n: 6, cols: [[0, V.C.a], [75, V.C.b], [83, V.C.a]] }, tip(V, -4, -6)]);
            thumb(V, -4, -6); V.ball(18, 20, 6); [[1, 1], [2, -5], [3, -11]].forEach(q => V.num(q[0], q[1], 16)); V.arrow([[-14, 1], [-32, 1]]);
          }]
        ], [
          ['Skip chain 1. Keep the loop on your finger and push your fingertip into the middle of chain 2.', K => {
            const V = K.view(0.72, 2, 0), y = 0, d = 34;
            palm(V, -9.4, -6.4, d, 8); V.scene([finger(V, -19, 5), { p: row(y).concat([[E, y - 0.9, 0.6], [15.6, y - 1.2, 1], [20.4, y + 2.4, 4], [21, y + 8.4, 5], [18.6, y + 14.4, 5], [13.8, y + 16, 3], [10.4, y + 12.6, 0.6], [11, y + 6, 0.4], [11, y + 2, 0.4], [9, y + 0.4, -3.4], [5, y - 6, -3.6], [-8, y - 15, -3.6]], overFinger(V, -19, 5)), w: W, cols: [[0, V.C.a], [118, V.C.b]] }, poke(tip(V, -9.4, -6.4, 4, d, 8), 11)]);
            thumb(V, -9.4, -6.4, d, 8); hold(V, -19, 5, false); V.num(1, 12, y - 6.8); V.num(2, -5, y + 7.4);
          }],
          ['Yarn over, and pull it back out through chain 2 only. Now there are 2 loops on your finger.', K => {
            const V = K.view(0.72, 2, 0), y = 13, f = -6;
            palm(V, -5, f); V.scene([finger(V, -18, 14), { p: row(y).concat([[E, y - 0.9, 0.6]], lpF(12, 5, f), [[10, 11, 0.5], [7.4, y, -1], [2, y, -1], [-1, y - 0.8, -0.4], [-1.4, y - 4, 1.6]], lpF(1, 4, f).slice(0, -1), [[3, 4, 2], [1.4, y - 4, 1.6], [0.2, y - 0.8, -0.4], [-4, y - 1.4, -1], [-10, 4, -1]], overFinger(V, -18, 14)), w: W, cols: [[0, V.C.a], [120, V.C.b]] }, tip(V, -5, f)]);
            thumb(V, -5, f); hold(V, -18, 14, false); V.num(1, 12, f - 8.4); V.num(2, 1, f - 8.4);
          }],
          ['Yarn over once more: slide your finger under the yarn again.', K => {
            const V = K.view(0.72, 2, 0), y = 13, f = -6;
            palm(V, -9.6, f, 0, 5); V.scene([finger(V, -20, 14), { p: row(y).concat([[E, y - 0.9, 0.6]], lpF(13, 5, f), [[10, 11, 0.5], [7.4, y, -1], [2, y, -1], [-1, y - 0.8, -0.4], [-1.4, y - 4, 1.6]], lpF(4, 4, f).slice(0, -1), [[5.4, 4, 2], [1.4, y - 4, 1.6], [0.2, y - 0.8, -0.4], [-4, y - 1.4, -1], [-5, 4, -1], [-2.8, -2, 0.8], [-2.8, -6, 1], [-3.8, f - 4.2, 2], [-5.6, f, 3.4], [-6.6, f + 4.2, 3.4], [-10, f + 5, 2], [-13.6, f, -1]], overFinger(V, -20, 14)), w: W, cols: [[0, V.C.a], [132, V.C.b]] }, tip(V, -9.6, f, null, 0, 5)]);
            thumb(V, -9.6, f, 0, 5); hold(V, -20, 14, false); V.arrow([[1, -15], [-4, -17.4], [-9, -14.6]]);
          }],
          ['Push both old loops off over your fingertip. That is 1 single crochet, with 1 loop left on your finger.', K => {
            const V = K.view(0.72, 2, 0), y = 15, f = -10, q = L => L.map(v => [(v[0] - 14) * CH / 7 + E, (v[1] - 13) * 1.05 + y, v[2]]);
            palm(V, -8, f); V.scene([finger(V, -19, 16), { p: row(y).concat([[E, y - 0.9, 0.6]], q([[14.4, 8, 0.5], [10, 2.6, 0], [5, 0.6, 0], [3.4, 2.2, 0], [6, 4.4, 0], [12, 6.4, 0.4], [17, 9.6, 0.4], [15, 12.6, 0], [12, 13, -1], [7, 13, -1], [4, 12.4, -0.4], [3, 9.4, 1.6], [2.4, 5, 1.4], [3.4, 0, 0.2], [6.4, -1.6, 0.2], [8.6, 0.4, 0.2], [7.6, 5.6, 1.4], [6, 9.4, 1.6], [5, 12.4, -0.4], [2, 11, -1], [2, 5, -1], [4.4, 2, -0.8]]), lpF(1, -2, f).map((v, i) => i ? v : [-0.8, -1.6, 1.4]), [[3.4, -1.6, 2], [2.2, 3, -0.8], [-3, 5.6, -1], [-9, 1, -1]], overFinger(V, -19, 16)), w: W, cols: [[0, V.C.a], [130, V.C.b], [142, V.C.a]] }, tip(V, -8, f)]);
            thumb(V, -8, f); hold(V, -19, 16, false); V.arrow([[-1, -18.6], [-11, -18.6]]);
          }],
          ['Go on from right to left: 1 single crochet in every chain, to the end of the row.', K => {
            const V = K.view(0.72, 2, 0), d = 6; V.chain(-40, 16, 13, d); V.scRow(-10, 4.6, 7, d, 11, { w: 1.9 }); V.chain(-4, 3.6, 6, d);
            palm(V, -16, -8); V.scene([{ p: [[-6, 6.6, 0]].concat(lpF(-7, 1, -8), [[-4.6, 5, 0]]), w: 1.9, c: V.C.b }, tip(V, -16, -8)]); thumb(V, -16, -8);
            [1, 2, 3, 4, 5, 6, 7].forEach(i => V.num(i, 29 - (i - 1) * d, 22.6)); V.arrow([[-17, 8], [-35, 8]]);
          }],
          ['To finish, cut the yarn, 15 cm long. Pull the end right through the last loop, and pull it tight.', K => {
            const V = K.view(0.76, 0, 1), d = 5.4; V.chain(-5.2, 15, 8, d); V.scRow(-5.2, 4.6, 8, d, 10, { w: 1.8 }); V.chain(-5.2, 3.6, 8, d);
            V.scene([{ p: [[4, 5.4, 1], [3.4, -5, 1], [6.4, -13, 1], [13, -14, 2], [15.6, -8, 3], [11, -1, 3], [6.4, 5, 2], [11, 10.4, 2], [20, 9.4, 2], [24, 0, 2], [18, -7, 1], [9, -9, 2], [0, -11, 3], [-11, -12.5, 3], [-19, -12.5, 3]].map(q => [-q[0], q[1], q[2]]), w: 2.1, cols: [[0, V.C.a], [6.4, V.C.b]], cut: [0, 1] }]);
            V.scissors(31, -13.5, 180, 0.8); V.arrow([[3, -17], [15, -19]]);
          }]
        ]]
      });
    })();
