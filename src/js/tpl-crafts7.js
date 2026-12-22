    /**
     * LEARN A CRAFT: finger knitting and spool knitting. The same rules as tpl-crafts2.js.
     */
    (() => {
      const { craft } = CRAFTS, W = 1.9;

      // ---- the left hand (the 3D hand model of tpl-crafts.js), palm towards you: first finger on the left ----
      // FX: where the four fingers are at the height of the yarn; FT: the height of their tips
      const FX = [-13.2, -4.4, 4.8, 13.6], FT = [-33.7, -39, -33.7, -20.3], up = (i, y) => FX[i] - y * [-0.07, -0.02, 0.05, 0.12][i];
      // under(): the palm, then the scene with the fingers and the yarn; the thumb is drawn last, it holds the short end
      const hand = (V, items, back) => { const h = V.openPose(back ? 4.2 : -4.2, 10, 1.97, { back }); V.openBack(h); V.scene(V.openFingers(h).concat(items)); if (!back) V.openThumb(h); return h; };

      // ---- the yarn: out in front of 1, behind 2, in front of 3, behind 4; round 4; back in front of 4, behind 3, in front of 2, behind 1 ----
      const pass = (i, y, front, dir, z) => { const h = dir * 2.5, t = front ? 0.8 : -0.8; return [[FX[i] - h, y + t, front ? 2 + z : -2 + z], [FX[i] + h, y + t, front ? 2 + z : -2 + z]]; };
      const out = (y, z) => [].concat(...[0, 1, 2, 3].map(i => pass(i, y, i % 2 === 0, 1, z || 0)));
      const home = (y, z) => [].concat([[FX[3] + 4.5, y - 0.4, 0]], ...[3, 2, 1, 0].map(i => pass(i, y, i % 2 === 1, -1, (z || 0) + 0.3)));
      const turn = (y0, y1) => [[FX[0] - 5.2, y0 - 1, -1], [FX[0] - 5, (y0 + y1) / 2, 0.6]];      // round the first finger and up to the next row
      const TAIL = y => [[-41, 19, 0], [-34, 17.6, 0], [-25, 13, 0], [-18.8, y + 5, 0.4]];      // the short end, under the thumb
      const toBall = y => [[-18, y - 2.6, -1], [-25, y - 1, -1], [-31, y + 1, -1]];
      const A0 = 2, B0 = -4;                                                                     // heights of the lower and the upper loops

      craft(881, 'learn-finger-knitting', 'Finger knitting', 'One page of pictures: make a long knitted cord with yarn and your fingers, no needles needed. Good for young children and for a first project.', {
        subs: ['Make a thick, stretchy cord with nothing but yarn and your hands. Orange (or dark) is the part of the yarn to watch.'],
        need: [['yarn', 'Thick, soft yarn (size 5 or 6), or 2 strands of thinner yarn held together'], ['hand', 'Your hands'], ['scissors', 'Scissors']],
        home: ['Yarn: cut an old T-shirt into one long strip 2 cm wide, and pull it so that the edges roll in.', 'Need a break? Slide the loops onto a pencil or a stick, and put them back later.'],
        make: ['A headband or bracelet: knit until it goes round, then tie the two ends together.', 'A scarf: make 3 long cords and braid them. Or coil a long cord flat and sew it into a mat.'],
        wrong: ['Fingers going red or cold? The yarn is too tight. Take it off and start again, looser.', 'A gap in the cord? One finger was missed. Check that every finger has 2 loops before you lift.'],
        pages: [[
          ['Hold up your left hand, palm towards you. Hold the short end between your thumb and your hand.', K => {
            const V = K.view(0.72, 3, 5); hand(V, [{ p: TAIL(2).concat([[-18.6, -1, 1], [-22, -8, 1], [-26, -16, 1], [-29, -20, 1]]), w: W, cols: [[0, V.C.b], [4.4, V.C.a]], cut: [1] }]);
            V.label('short end', -37, 9.4); V.ball(-29, -19, 5); [['1', 0], ['2', 1], ['3', 2], ['4', 3]].forEach(q => V.num(+q[0], up(q[1], FT[q[1]] + 13.4), FT[q[1]] + 13.4));
          }],
          ['Weave the yarn in front of finger 1, behind 2, in front of 3 and behind 4.', K => {
            const V = K.view(0.72, 3, 5); hand(V, [{ p: TAIL(A0).concat(out(A0), [[20, 0, -1], [27, -1, 0], [40, -2, 0]]), w: W, cols: [[0, V.C.a], [3.5, V.C.b]], cut: [1] }]);
            V.arrow([[-8, 16], [4, 18.4], [16, 15]]);
          }],
          ['Go round finger 4 and weave back the other way. Now every finger has 1 loop in front.', K => {
            const V = K.view(0.72, 3, 5); hand(V, [{ p: TAIL(A0).concat(out(A0), home(A0), toBall(A0)), w: W, cols: [[0, V.C.a], [11.4, V.C.b]], cut: [1] }]);
            V.arrow([[20, 7], [24.4, 1], [21, -5]]);
          }],
          ['Weave out and back once more, above the first loops. Every finger now has 2 loops.', K => {
            const V = K.view(0.72, 3, 5), a = TAIL(A0).concat(out(A0), home(A0)); hand(V, [{ p: a.concat(turn(A0, B0), out(B0), home(B0), toBall(B0)), w: W, cols: [[0, V.C.a], [a.length, V.C.b]], cut: [1] }]);
            V.num(2, 23, B0 - 1); V.num(1, 23, A0 + 2);
          }],
          ['Start at finger 4. Take the bottom loop, lift it over the top loop and over your fingertip to the back.', K => {
            const V = K.view(0.72, 3, 5), x = FX[3], a = TAIL(A0).concat(out(A0)), h = home(A0).slice(3);
            const lift = [[x + 4.6, A0 - 1, 0.6], [x + 5.4, -9, 3], [x + 5, -21, 5], [x + 2.4, -24, 5], [x - 0.6, -21, 5], [x - 3, -9, 4], [x - 4, A0 - 1.6, 1]];
            hand(V, [{ p: a.concat(lift, h, turn(A0, B0), out(B0), home(B0), toBall(B0)), w: W, cols: [[0, V.C.a], [a.length - 1, V.C.b], [a.length + lift.length - 0.5, V.C.a]], cut: [1] }]);
            V.pinch(x + 3.4, -24.4, -34, false, { one: true }); V.arrow([[24, 3], [26.4, -4], [26, -12]], { size: 2.6 });
          }],
          ['Do the same on fingers 3, 2 and 1. Each finger keeps 1 loop. Push the loops down.', K => {
            const V = K.view(0.72, 3, 5), y = 0; hand(V, [{ p: [[FX[0], y + 4, -3], [0, y + 4.4, -3], [FX[3], y + 4, -3]], w: W }, { p: [[FX[0], y + 3, -4], [-16.6, y + 1.8, 0]].concat(out(y), home(y), toBall(y)), w: W, c: V.C.b }]);
            [0, 1, 2, 3].forEach(i => V.arrow([[up(i, FT[i] + 5), FT[i] + 5], [up(i, FT[i] + 14), FT[i] + 14]], { size: 2.2 }));
          }],
          ['Let the short end hang behind your hand, between fingers 1 and 2. Weave and lift again. Each time adds one row.', K => {
            const V = K.view(0.72, 3, 5), y = A0, a = [[FX[0], y + 3, -4], [-16.6, y + 1.8, 0]].concat(out(y), home(y)); hand(V, [{ p: [[FX[0], y + 4, -3], [0, y + 4.4, -3], [FX[3], y + 4, -3]], w: W }, { p: a.concat(turn(y, B0), out(B0), home(B0), toBall(B0)), w: W, cols: [[0, V.C.a], [a.length, V.C.b]] }]);
            V.arrow([[23, 3], [25.6, -8], [22, -20], [14, -25]]);
          }],
          ['The cord grows behind your hand. After a few rows, pull the short end gently to make it even.', K => {
            const V = K.view(0.62, -3, 6); 
            const y = -1, b = [[19, y, -1]].concat(...[0, 1, 2, 3].map(i => [[-FX[i] + 2.6, y + 0.8, 2], [-FX[i] - 2.6, y + 0.8, 2]]));
            hand(V, [{ p: b.concat([[-16.6, y + 0.4, 0]]), w: W }], true);
            V.knitV(-7.6, y + 11, 4, 3, 3.8); V.knitV(-9.8, y + 6.4, 4, 1, 4.9); V.knitV(-12.4, y + 1.2, 4, 1, 6.2);
            V.scene([{ p: [[0, 21, 0], [0.6, 24, 0], [5, 26, 0], [12, 24.6, 0]], w: W, c: V.C.b, cut: [0, 1] }]); V.arrow([[16, 23], [24, 20]]); V.label('back of the left hand', 2, -45); V.label('cord', -31, 14);
          }],
          ['To finish, cut the yarn, 20 cm long. Thread the end through all 4 loops, slip them off your fingers and pull tight.', K => {
            const V = K.view(0.86, 0, 1), xs = [-12.6, -4.2, 4.2, 12.6]; V.knitV(-16.8, 7.6, 4, 2, 8.4);
            V.scene(xs.map(x => ({ p: [[x - 1.6, 11, -1], [x - 3, 2, -1], [x - 2.4, -5, -0.6], [x, -8, 0.5], [x + 2.4, -5, 1.4], [x + 3, 2, 2], [x + 1.6, 11, 2]], w: 2.3 })).concat([{ p: [[-19, 10, -2], [-23, 4, -1], [-21, -1.4, 0], [-14, -2, 0], [0, -1.2, 0], [12, -2, 0], [20, -5, 0], [28, -11, 0]], w: 2.3, c: V.C.b, cut: [0, 1] }]));
            V.arrow([[19, -11], [26, -17]]);
          }]
        ]]
      });

      // ---- the tube loom ----
      const TX = 11, TOP = -3, BOT = 17;
      const stick = (V, x, y0, y1) => { V.area([[x - 1.9, y0], [x - 1.9, y1 + 1.6], [x - 1.1, y1 + 0.3], [x, y1], [x + 1.1, y1 + 0.3], [x + 1.9, y1 + 1.6], [x + 1.9, y0]], V.C.wood); };
      const STK = [[-9.4, 0.6], [0, 3], [9.4, 0.6]];
      // o.in: what stands in the tube (drawn before the front wall); o.loops: yarn on the sticks, 1 or 2 rounds
      const loom = (V, o) => {
        o = o || {}; [-5.4, 5.4].forEach(x => stick(V, x, TOP, TOP - 12.6));
        V.area([[-TX, TOP]].concat(Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (1 + i / 16); return [TX * Math.cos(a), TOP + 3.2 * Math.sin(a)]; }), [[TX, TOP]], Array.from({ length: 17 }, (_, i) => { const a = Math.PI * i / 16; return [TX * Math.cos(a), TOP + 3.2 * Math.sin(a)]; })), V.C.cloth2);
        (o.loops || []).forEach((c, i) => { const y = TOP - 6 - i * 3; V.scene([{ p: [[-9.4, y + 3, 0], [-5.4, y, 0], [0, y - 0.6, 0], [5.4, y, 0], [9.4, y + 3, 0]], w: 1.6, c }]); });
        if (o.in) o.in();
        V.area([[-TX, TOP], [-TX, BOT]].concat(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1 - (i + 1) / 16); return [TX * Math.cos(a), BOT + 3 * Math.sin(a)]; }), [[TX, BOT], [TX, TOP]], Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (i + 1) / 16; return [TX * Math.cos(a), TOP + 3.2 * Math.sin(a)]; })), V.C.card);
        STK.forEach(q => stick(V, q[0], TOP + q[1] + 15, TOP + q[1] - 9.6));
        V.area([[-TX - 0.8, 5]].concat(Array.from({ length: 9 }, (_, i) => [-TX - 0.8 + (2 * TX + 1.6) * (i + 1) / 10, 5 + 3.2 * Math.sin(Math.PI * (i + 1) / 10)]), [[TX + 0.8, 5], [TX + 0.8, 9]], Array.from({ length: 9 }, (_, i) => [TX + 0.8 - (2 * TX + 1.6) * (i + 1) / 10, 9 + 3.2 * Math.sin(Math.PI * (i + 1) / 10)]), [[-TX - 0.8, 9]]), V.C.d);
        (o.loops || []).forEach((c, i) => STK.forEach(q => { const y = TOP + q[1] - 2.8 - i * 3; V.scene([{ p: [[q[0] - 1.6, y - 1.4, 0], [q[0] - 2.5, y - 0.4, 0], [q[0] - 1, y + 0.7, 0], [q[0] + 1, y + 0.7, 0], [q[0] + 2.5, y - 0.4, 0], [q[0] + 1.6, y - 1.4, 0]], w: 1.6, c }]); }));
      };
      // from above: 5 sticks round the ring
      const PEG = i => { const a = -Math.PI / 2 + i * TAU / 5; return [Math.cos(a), Math.sin(a)]; };
      const peg = (i, r, t, z) => { const [c, n] = PEG(i); return [r * c - t * n, r * n + t * c, z || 0]; };
      const ring = V => { V.circ(0, 0, 13, V.C.card); V.circ(0, 0, 11.2, '#ffffff'); for (let i = 0; i < 5; i++) V.area([peg(i, 13, -2.8), peg(i, 15, -2.8), peg(i, 15, 2.8), peg(i, 13, 2.8)], V.C.wood); };

      // close-up from outside: the tube wall with three sticks; yarn height y; travel to the right
      const S3 = [-21, 0, 21];
      const wall = V => { V.area([[-60, 8], [60, 8], [60, 40], [-60, 40]], V.C.card); };
      const round1 = (y, lift) => [].concat([[-50, y - 1, -2]], ...S3.map((x, i) => i === 1 && lift ? [[x - 7, y - 1.2, -2], [x, y - 1, -2], [x + 5.4, y - 1, -1]].concat(lift, [[x - 5.4, y - 1, -1], [x, y - 1.6, -3], [x + 7, y - 1.2, -2]])
        : [[x - 7, y - 1.2, -2], [x, y - 1, -2], [x + 5, y - 0.4, -0.5], [x + 3, y + 1.6, 2], [x - 3, y + 1.6, 2], [x - 5, y - 0.4, -0.5], [x, y - 1.6, -3], [x + 7, y - 1.2, -2]]), [[50, y - 1, -2]]);

      craft(882, 'learn-spool-knitting', 'Spool knitting', 'One page of pictures: make a round knitted cord on a loom you build from a cardboard tube and craft sticks. Also called French knitting.', {
        subs: ['Build a small loom from a cardboard tube, and knit a cord that comes out at the bottom.'],
        need: [['tube', 'A cardboard tube from a toilet-paper roll'], ['sticks', '5 craft sticks'], ['tape', 'Strong tape'], ['yarn', 'Medium or thick yarn'], ['blunt', 'A blunt needle, a pencil or a hook, to lift the loops']],
        home: ['Sticks: washed ice pop sticks, flat clothespins, or strips of thick cardboard.', 'Tube: roll up a piece of cereal box and tape it. A wider tube makes a wider cord.', 'The old way: a wooden spool with 4 small nails in the top.'],
        make: ['A bag strap, a bracelet, or the handles of a jump rope.', 'A coaster: coil 1 m of cord flat and sew the rounds together.'],
        wrong: ['The loops pop off? Leave at least 2 cm of stick above the rim, and pull the cord down often.', 'Too tight to lift? Wrap the yarn round the sticks more loosely.'],
        pages: [[
          ['Tape 5 craft sticks round the tube, evenly spaced. They stand 2 cm above the rim.', K => {
            const V = K.view(1, -1, 1); loom(V); V.line([[17, TOP - 9], [17, TOP + 0.6]], { w: 0.5 }); [TOP - 9, TOP + 0.6].forEach(y => V.line([[15.6, y], [18.4, y]], { w: 0.5 })); V.label('2 cm', 19.4, TOP - 3.2, { align: 'left' }); V.label('tape', 14, 10.6, { align: 'left' }); V.label('tube', -14, 14, { align: 'right' });
          }],
          ['Drop the short end of the yarn down through the tube until it hangs out at the bottom.', K => {
            const V = K.view(0.86, -2, 0);
            V.scene([{ p: [[-0.6, 12, 0], [0, 20, 0], [-1, 24, 0]], w: 1.7, c: V.C.b, cut: [0, 1] }]);
            loom(V, { in: () => { V.scene([{ p: [[0, 6, 0], [0, -2, 0], [1, -12, 0], [5, -18, 0], [12, -19, 0], [20, -14, 0], [24, -4, 0], [25, 6, 0]], w: 1.7, cols: [[0, V.C.b], [3, V.C.a]] }]); } });
            V.ball(25, 10, 6); V.label('short end', 3, 24, { align: 'left' }); V.arrow([[-17, -6], [-17, 10]]);
          }],
          ['From above: take the yarn round each stick, and cross it on the inside before you go on.', K => {
            const V = K.view(0.94, 0, 0), p = [[0, 1, 0], [-2, -4, 0]]; ring(V);
            for (let i = 0; i < 5; i++) p.push(peg(i, 10, 1.4, 0), peg(i, 13.6, 4.8, 0), peg(i, 17.6, 1.8, 0), peg(i, 17.6, -1.8, 0), peg(i, 13.6, -4.8, 0), peg(i, 10, -1.2, 1));
            p.push([-6.6, -7.4, 2], [-9, -13, 2], [-15, -18, 2], [-25, -20.6, 2]);
            V.scene([{ p: p, w: 1.7, cols: [[0, V.C.a], [2, V.C.b]] }]); for (let i = 0; i < 5; i++) V.area([peg(i, 13, -2.6), peg(i, 15, -2.6), peg(i, 15, 2.6), peg(i, 13, 2.6)], V.C.wood);
            V.arrow([[16, -16], [22, -8], [23, 0]]); V.circ(0, 1, 1.3, V.C.a); V.ball(-27, -20, 4.6); V.label('short end goes down', 0, 22.4);
          }],
          ['Close-up from outside: go round a second time, above the first. Every stick now has 2 loops.', K => {
            const V = K.view(0.94, 0, 0); wall(V); sticksUp(V, [{ p: round1(1), w: 2.2 }, { p: round1(-6), w: 2.2, c: V.C.b }]); tape(V); V.num(1, 7.8, 4.4); V.num(2, 7.8, -10.6); V.label('tube', -10.6, 12.6);
          }],
          ['With the needle, lift the bottom loop over the top loop and over the end of the stick. Let it drop inside.', K => {
            const V = K.view(0.94, 0, 2), L = [[5.4, -6, 3], [4.6, -13, 5], [2.4, -17.6, 5], [-2.4, -17.6, 5], [-4.6, -13, 5], [-5.4, -6, 3]]; wall(V);
            sticksUp(V, [{ p: round1(1, L), w: 2.2, cols: [[0, V.C.a], [11, V.C.b], [19, V.C.a]] }, { p: round1(-6), w: 2.2 }, { rod: [60, -10, -7, -14.4], z: 4, w: 1.7, c: V.C.metal }]); tape(V);
            V.grip(17, -12.8, 3.8); V.arrow([[-9, -10], [-9.6, -18], [-5, -22], [0, -20.6]]); V.num(1, -8.4, -4);
          }],
          ['Do this on every stick. Then go round once more and lift again. Pull the short end down now and then.', K => {
            const V = K.view(0.86, -2, -1);
            V.scene([{ p: [[-0.6, 14, 0], [0, 20, 0], [0.6, 26, 0], [3, 34, 0]], w: 1.7, cut: [0, 0] }]);
            loom(V, { loops: [V.C.a, V.C.b], in: () => V.scene([{ p: [[9, TOP - 8, 0], [14, TOP - 10, 0], [21, -10, 0], [26, 0, 0]], w: 1.6, c: V.C.b }]) }); V.ball(26, 4, 6);
            V.arrow([[-6, 15], [-6, 24]], { size: 2.6 }); V.arrow([[-15, -14], [-4, -20], [10, -19]]);
          }],
          ['After a while, a round cord comes out at the bottom. Go on until it is long enough.', K => {
            const V = K.view(0.74, -2, -3.4);
            V.knitV(-5, 17, 3, 5, 3.4); V.scene([{ p: [[0.2, 31, 0], [0, 33, 0], [2, 36, 0], [7, 36, 0]], w: 1.7, cut: [0, 1] }]);
            loom(V, { loops: [V.C.b], in: () => V.scene([{ p: [[9, TOP - 5, 0], [14, TOP - 8, 0], [21, -8, 0], [26, 2, 0]], w: 1.6, c: V.C.b }]) }); V.ball(26, 6, 6); V.label('cord', 9, 26, { align: 'left' }); V.arrow([[-9, 22], [-9, 31]]);
          }],
          ['To finish, cut the yarn, 15 cm long. Thread the end through every loop, lift the loops off and pull it tight.', K => {
            const V = K.view(0.94, 0, 1), T = []; for (let i = 0; i <= 26; i++) { const a = -Math.PI / 2 - 0.5 + i * TAU / 25; T.push([10.6 * Math.cos(a), 10.6 * Math.sin(a), 0]); } T.push([13, -14, 0], [20, -17, 0], [27, -18, 0]);
            V.circ(0, 0, 5.6, V.C.a); V.circ(0, 0, 3, '#ffffff', { w: 0.3 });
            V.scene([0, 1, 2, 3, 4].map(i => ({ p: [peg(i, 4, -1.4, -1), peg(i, 9, -3, -1), peg(i, 13.6, -2.6, -0.6), peg(i, 16, 0, 0.4), peg(i, 13.6, 2.6, 1.2), peg(i, 9, 3, 2), peg(i, 4, 1.4, 2)], w: 1.9 })).concat([{ p: T, w: 1.9, c: V.C.b, cut: [1, 1] }]));
            V.circ(0, 0, 5, V.C.a); V.label('cord', 0, 0); V.arrow([[17, -21], [25, -22]]);
          }],
          ['Coil the cord flat and sew the rounds together at the back to make a coaster or a mat.', K => {
            const V = K.view(1, -3, 0), p = []; for (let i = 0; i <= 170; i++) { const t = i / 170 * 3.5 * TAU, r = 0.5 + t * 0.75; p.push([r * Math.cos(t), r * 0.97 * Math.sin(t), 0]); }
            p.push([-14, -10, 0], [-6, -17, 0], [8, -18, 0], [34, -16, 0]);
            V.scene([{ p, w: 3.9, n: 5, plain: true }]); V.line(p.slice(0, 171).map(q => [q[0], q[1]]), { w: 0.35, dash: [1, 1.2] });
            V.scene([{ p: [[8, 2, 0], [14, 5, 0], [19, 12, 0], [24, 10, 0], [23, 5.6, 0]], w: 0.9, c: V.C.b }]); V.pin(23.4, 6, 16, -4);
          }]
        ]]
      });
      function tape(V) { V.area([[-60, 14.6], [60, 14.6], [60, 19], [-60, 19]], V.C.d); }
      // three sticks with yarn round them: the sticks stand at height 0
      function sticksUp(V, yarns) {
        V.scene(S3.map(x => ({ p: [[x, 30, 0], [x, 8, 0], [x, -14, 0]], w: 7, c: V.C.wood, plain: true, tip: true })).concat(yarns));
      }
    })();
