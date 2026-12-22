    /**
     * LEARN A CRAFT: sewing, embroidery and weaving. The same rules as tpl-crafts2.js.
     * The front of the cloth is cream and the back is pale blue, in every picture. A thread behind the cloth is a dashed line.
     */
    (() => {
      const { craft } = CRAFTS, DARK = '#3b3b3b', W = 1.4;

      // ---- helpers for needle and thread ----
      // a sewing needle for a scene: { nd: [eyeX, eyeY, pointX, pointY], z, k: half its width, parts: [[from, to], ...] the lengths that can be seen }
      const prepNeedle = (K, it) => {
        const [x1, y1, x2, y2] = it.nd, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, k = it.k || 1.1, n = Math.ceil(L), at = (d, v) => [x1 + ux * d - uy * v, y1 + uy * d + ux * v];
        const prof = [[0, 0.55], [0.5, 0.85], [1.4, 1], [L * 0.6, 0.85], [L, it.blunt ? 0.42 : 0.04]], hw = d => { for (let i = 1; i < prof.length; i++) if (d <= prof[i][0]) return k * (prof[i - 1][1] + (prof[i][1] - prof[i - 1][1]) * (d - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0])); return 0; };
        const o = { X: [], w: 2 * k, S: L, mz: it.z || 0, q: [], s: [] };
        for (let i = 0; i <= n; i++) { { const qx = x1 + (x2 - x1) * i / n, qy = y1 + (y2 - y1) * i / n; o.q.push([qx, qy, it.zf ? it.zf(qx, qy) : (it.z || 0)]); } o.s.push(L * i / n); }
        o.draw = (a, b) => (it.parts || [[0, L]]).forEach(([u, v]) => {
          const d0 = Math.max(a, u), d1 = Math.min(b, v); if (d1 - d0 < 0.05) return;
          const ds = [d0].concat(prof.map(q => q[0]).filter(d => d > d0 && d < d1), [d1]), T = ds.map(d => at(d, hw(d))), B = ds.map(d => at(d, -hw(d)));
          K.area(T.concat(B.slice().reverse()), K.C.metal, { none: true }); K.line(T, { w: 0.4 }); K.line(B, { w: 0.4 });
          if (d0 === 0) { K.line([T[0], B[0]], { w: 0.4 }); K.line([at(1.3, 0), at(1.3 + 2.6 * k, 0)], { w: 0.95 * k }); }
        });
        return o;
      };
      const eyeOf = (nd, k) => { const L = Math.hypot(nd[2] - nd[0], nd[3] - nd[1]), d = 1.3 + 1.3 * (k || 1.1); return [nd[0] + (nd[2] - nd[0]) * d / L, nd[1] + (nd[3] - nd[1]) * d / L]; };
      // a scene that also knows needles; a thread with eye: point number goes through the eye there (front: the part after it, or before it if eyeBefore)
      const scene = (K, items) => {
        const base = K.prep, made = [];
        K.prep = it => { const o = it.nd ? prepNeedle(K, it) : base(Object.assign({ w: W }, it)); made.push([it, o]); return o; };
        K.scene(items); K.prep = base;
        made.forEach(([it, o]) => { if (it.eye != null) { const s = o.s[it.eye * (it.n || 9)], r = it.reach || 3; if (it.eyeBefore) o.draw(Math.max(0, s - r), s); else o.draw(s, Math.min(o.S, s + r)); } });
      };
      // the part of a needle behind the cloth
      const hiddenNeedle = (K, nd, u, v) => { const L = Math.hypot(nd[2] - nd[0], nd[3] - nd[1]), at = (d, n) => [nd[0] + (nd[2] - nd[0]) * d / L - (nd[3] - nd[1]) / L * n, nd[1] + (nd[3] - nd[1]) * d / L + (nd[2] - nd[0]) / L * n]; [0.9, -0.9].forEach(n => K.line([at(u, n), at(v, n)], { w: 0.35, dash: [1, 0.8], c: '#6b6b6b' })); };
      const ghostOf = (K, c) => K.shade(c || K.C.a, (c || K.C.a) === '#ffffff' ? 0.5 : 0.7);
      const behind = (K, p, c) => K.line(p, { c: ghostOf(K, c), w: 0.9, dash: [1.5, 1.3], smooth: p.length > 2 });
      const weave = (K, x, y, w, h, col) => {
        const L = [], c = K.shade(col, 0.95); for (let a = x + 1.5; a < x + w; a += 1.5) L.push([K.X(a), K.Y(y), K.X(a), K.Y(y + h)]); for (let b = y + 1.5; b < y + h; b += 1.5) L.push([K.X(x), K.Y(b), K.X(x + w), K.Y(b)]);
        K.g.lines(L, { c, w: 0.16 * K.s, abs: true });
      };
      const cloth = (K, x, y, w, h, back) => { const col = back ? K.C.cloth2 : K.C.cloth; K.box(x, y, w, h, col, { none: true }); weave(K, x, y, w, h, col); K.box(x, y, w, h, null, { w: 0.45 }); };
      // the cloth cut through and seen from the side: the front is cream, the back is blue
      const slice = (K, x, y, w, h) => { K.box(x, y, w, h, K.C.cloth, { none: true }); K.box(x, y + h / 2, w, h / 2, K.C.cloth2, { none: true }); K.box(x, y, w, h, null, { w: 0.45 }); };
      const hole = (K, x, y) => K.circ(x, y, 0.75, DARK);
      const knot = (K, x, y, c, ghost) => {
        if (ghost) { K.g.circle(K.X(x), K.Y(y), 1.9 * K.s, { c: ghostOf(K, c), w: 0.8 * K.s, abs: true, dash: [1.1 * K.s, 0.9 * K.s] }, null); return; }
        K.circ(x, y, 2, c || K.C.a); K.line([[x - 1.6, y + 0.9], [x - 0.2, y - 0.2], [x + 0.6, y - 1.8]], { smooth: true, w: 0.35 }); K.line([[x - 0.4, y + 1.9], [x + 0.6, y + 0.4], [x + 1.9, y - 0.3]], { smooth: true, w: 0.35 });
      };
      // a finger and thumb with something between them: the finger, then mid() (the thing held), then the thumb and the hand
      const hold = (K, x, y, deg, left, mid) => K.pinch(x, y, deg, left, { mid });
      // scissors with a thread between the blades: one blade under it, one over it
      const snip = (K, x, y, deg, k, mid) => {
        K.scissors(x, y, deg, k); mid(); const ca = Math.cos(deg * Math.PI / 180), sa = Math.sin(deg * Math.PI / 180);
        K.area([[-1.5, 0.6], [0.6, -1.6], [14, -4.4], [2.6, 1.1]].map(q => [x + (q[0] * ca - q[1] * sa) * k, y + (q[0] * sa + q[1] * ca) * k]), K.C.metal); K.circ(x, y, 0.6 * k, '#ffffff');
      };
      const spool = (K, x, y) => { K.box(x - 5, y - 7, 10, 14, K.C.a); for (let i = -5.6; i < 6.4; i += 1.7) K.line([[x - 5, y + i + 0.5], [x + 5, y + i - 0.5]], { w: 0.28 }); K.box(x - 7, y - 10, 14, 3, K.C.wood); K.box(x - 7, y + 7, 14, 3, K.C.wood); };
      const small = { size: 2.6 };
      // a button with 4 holes, flat on the cloth: holes 1 and 2 above, 3 and 4 below
      const button = K => { K.circ(0, 4, 12, K.C.d, { w: 0.5 }); K.circ(0, 4, 9.6, null, { w: 0.25 }); [[3.6, 0.4], [-3.6, 0.4], [3.6, 7.6], [-3.6, 7.6]].forEach(h => K.circ(h[0], h[1], 1.3, '#ffffff', { w: 0.35 })); };
      // the same button from the side, lifted off the cloth, and the thread that holds it
      const side = K => { slice(K, -60, 10, 120, 4); K.box(-13, -8, 26, 4, K.C.d, { w: 0.45 }); };
      const shank = K => [0, 1.3].map(i => ({ p: [[0, -10.4 + i, 1], [3, -10 + i, 1], [4.4 - i, -7, 1], [4 - i, -3.6, 1], [2.6 - i, 2, 1], [2.2 - i, 10, 1], [1.8 - i, 14.6, 1], [0, 16 - i, 1], [-1.8 + i, 14.6, 1], [-2.2 + i, 10, 1], [-2.6 + i, 2, 1], [-4 + i, -3.6, 1], [-4.4 + i, -7, 1], [-3, -10 + i, 1], [0, -10.4 + i, 1]], w: 0.9, plain: true }));

      // ---- 828 sewing ----
      // a threaded needle in the cloth, sewing to the left: in at point a, out at point b. Thread: from the hole it came up at, round to the eye
      const sewing = (K, nd, inAt, outAt, thread, hand, o) => {
        o = o || {}; const L = Math.hypot(nd[2] - nd[0], nd[3] - nd[1]), dOf = p => Math.hypot(p[0] - nd[0], p[1] - nd[1]), e = eyeOf(nd), p = thread.concat([[e[0], e[1], -1]], o.tail);
        hiddenNeedle(K, nd, dOf(inAt), dOf(outAt)); hole(K, inAt[0], inAt[1]); hole(K, outAt[0], outAt[1]);
        hold(K, hand[0], hand[1], hand[2], false, () => scene(K, (o.more || []).concat([{ p, c: K.C.b, cut: [0, 1], eye: thread.length, eyeBefore: true }, { nd, z: 0, parts: [[0, dOf(inAt)], [dOf(outAt), L]] }])));
      };

      craft(888, 'learn-sewing', 'Learn to sew by hand', 'Thread a needle, tie a knot, and sew a running stitch, a backstitch, a whip stitch and a button, with pictures of both sides of the cloth.', {
        subs: ['The back of the cloth is blue (or grey). Dashed thread is behind the cloth. Watch the orange (or dark) thread.', 'Join two pieces of cloth, sew on a button, and finish so that it never comes undone.'],
        need: [['thread', 'Sewing thread in a colour you can see on your cloth'], ['needle', 'A needle with a long eye (an embroidery needle)'], ['scissors', 'Scissors'], ['cloth', 'Plain cotton cloth or felt, about 20 cm square'], ['button', 'A button with 4 holes, and a toothpick']],
        home: ['Cloth: an old cotton shirt, sheet or pillowcase.', 'Buttons: cut them off worn-out clothes.', 'Left-handed? Turn the pictures round: work from left to right.', 'Needle threader: fold a thin strip of paper over the end of the thread. Push the paper through the eye.', 'Safety: count your needles before and after. Park them in a folded cloth, never in your mouth. An adult helps young sewers.'],
        make: ['A practice cloth: draw two pencil lines 10 cm long. Sew a running stitch on one and a backstitch on the other.', 'A felt pouch: use a piece 10 cm by 20 cm. Sew a button on one end, and cut a small slit for it in the other. Fold it in half, then whip stitch the two sides.'],
        wrong: ['The thread slips out of the needle? Leave a longer short end, and hold it at the eye as you pull.', 'The knot pops through the cloth? Tie another knot on top of it.', 'The cloth bunches up? You pulled too tight. Smooth it flat with your thumb.', 'The thread twists and tangles? Let the needle hang down and spin.'],
        pages: [[
          ['Cut 45 cm of thread. Cut it at a slant, so that the end is thin and pointed.', K => {
            const V = K.view(0.85); snip(V, 12.4, 14, -100, 0.9, () => scene(V, [{ p: [[-34, 2, 0], [-26, 6, 0], [-14, 1, 0], [-2, 5, 0], [8, 3, 0], [15, 3, 0], [22, 2, 0]], cols: [[0, V.C.b], [4.4, V.C.a]], cut: [1] }]));
            spool(V, 26, 0); V.arrow([[-12, -8], [-33, -8]]); V.arrow([[-12, -8], [9, -8]]); V.label('45 cm', -12, -11);
          }],
          ['Hold the needle near its eye. Push the pointed end of the thread through the eye.', K => {
            const V = K.view(0.85), nd = [-6, -15, -6, 34], e = eyeOf(nd, 2);
            hold(V, -6, 8, -40, true, () => scene(V, [{ nd, k: 2, z: 0 }, { p: [[-15, -13, -1], [-11, -11.6, -1], [e[0], e[1], -1], [0, -11, 1], [8, -9.4, 1], [14, -6, 1], [19, 4, 1], [18, 14, 1], [12, 20, 1], [10, 30, 1]], cols: [[0, V.C.b], [4, V.C.a]], cut: [1], eye: 2, reach: 6 }]));
            hold(V, 8, -9.4, -14); V.arrow([[4, -17.5], [-4, -17.5]]); V.label('eye', -14, -17.5);
          }],
          ['Pull 10 cm through. This short end just hangs there while you sew. Do not tie it.', K => {
            const V = K.view(0.85), nd = [2, -8, -27, -4], e = eyeOf(nd);
            hold(V, -12, -5, -110, false, () => scene(V, [{ nd, z: 0 }, { p: [[27, -15, -1], [20, -15.6, -1], [10, -12, -1], [e[0], e[1], -1], [4, -3, 1], [12, 1, 1], [24, 2, 1], [29, 8, 1], [20, 12, 1], [4, 9, 1], [-12, 12, 1], [-28, 9, 1]], cols: [[0, V.C.b], [3, V.C.a]], cut: [1, 1], eye: 3 }]));
            V.arrow([[13, -17.6], [23, -20.4]]); V.label('short end, 10 cm', 21, -7.6, small); V.label('long end', -18, 18, small);
          }],
          ['Now the long end: make a loop, and put the end through it from behind.', K => {
            const V = K.view(0.85);
            scene(V, [{ p: [[50, 5, 0], [30, 7, 0], [18, 8, 0], [8, 8, 0], [-4, 6, 0], [-12, 0, 0], [-12, -9, 0], [-4, -14, 0], [6, -12, 0], [11, -5, 1], [10, 4, 2], [7, 13, 2], [0, 17, 0], [-5, 12, -2], [-4, 3, -2], [-3, -6, 0], [-6, -14, 2], [-11, -20, 2]], w: 1.9, cols: [[0, V.C.a], [10, V.C.b]], cut: [0, 1] }]);
            hold(V, 25, 7.4, 12); V.label('to the needle', 17, 20, small); V.label('end', -17, -18.6, small); V.arrow([[0.6, 2], [0.6, -7]]);
          }],
          ['Pull both sides tight. Tie a second knot on the same spot, so that it is too big to slip through.', K => {
            const V = K.view(0.85), q = V.move([[18, 8, 0], [8, 8, 0], [-4, 6, 0], [-12, 0, 0], [-12, -9, 0], [-4, -14, 0], [6, -12, 0], [11, -5, 1], [10, 4, 2], [7, 13, 2], [0, 17, 0], [-5, 12, -2], [-4, 3, -2], [-3, -6, 0], [-6, -14, 2]], 0, 0, 0, 0.27);
            hold(V, -15, 0, 6, true, () => hold(V, 17, 0, -6, false, () => scene(V, [{ p: [[46, 14, 0], [30, 8, 0], [20, 0.6, 0], [12, 0.4, 0]].concat(q, [[-5, -4, 1], [-9, -1.6, 0], [-17, 0, 0]]), w: 1.6, cols: [[0, V.C.a], [4, V.C.b], [20, V.C.a]], cut: [0, 1] }])));
            V.arrow([[6, -10], [15, -10]]); V.arrow([[-6, -10], [-15, -10]]); V.label('knot', 0, 11);
          }],
          ['Running stitch: start at the back. Push the needle up through the cloth. Pull until the knot stops it.', K => {
            const V = K.view(0.85), nd = [2, -5, -20, -19], e = eyeOf(nd);
            slice(V, -60, 6, 120, 4);
            hold(V, -10, -12.4, -42, false, () => scene(V, [{ nd, z: 0 }, { p: [[8, 14.6, 1], [8, 12, 1], [8, 5, 1], [9, 0, 1], [6, -3.4, 1], [e[0], e[1], -1], [-4, -2, -1], [-10, 2, -1]], c: V.C.b, cut: [0, 1], eye: 5, eyeBefore: true }]));
            knot(V, 8, 13, V.C.b); scene(V, [{ p: [[8.8, 14.8, 0], [10, 17, 0], [12.4, 18, 0]], c: V.C.b, cut: [0, 1] }]);
            V.arrow([[16, 2], [16, -4.4]]); V.label('front', -28, 2); V.label('back', -28, 15); V.label('knot', 2.4, 16, { align: 'right' }); V.label('from the side', 23, 15.4, small);
          }],
          ['Go down at 2 and come up at 3 in one push. Leave the same space each time, about 5 mm.', K => {
            const V = K.view(0.85, -3); cloth(V, -24, -13, 100, 29); hole(V, 19, 4); behind(V, [[19, 4], [23, 7]], V.C.b); knot(V, 24.6, 8.2, V.C.b, true);
            sewing(V, [27, -2.4, -18, 4.4], [7, 0.6], [-5, 2.4], [[19, 4, 1], [17, 9, 1], [22, 13, 1], [30, 11, 1], [32, 4, 1]], [22, -1.6, -20], { tail: [[30, -5.6, -1], [34.5, -6.4, -1], [38.5, -3, -1]] });
            hold(V, -18, 10, 6, true); V.num(1, 14.4, 6.4); V.num(2, 7, 6.4); V.num(3, -5, 8); V.arrow([[-8, -5], [-18, -5]]);
          }],
          ['Pull it through and keep going. The thread goes over, under, over, under.', K => {
            const V = K.view(0.85); cloth(V, -60, -17, 120, 17); slice(V, -60, 11, 120, 3); const xs = [26, 18, 10, 2, -6, -14, -22], y = -8;
            xs.forEach(x => { hole(V, x, y); V.line([[x, y + 2], [x, 8]], { w: 0.2, dash: [0.7, 0.9], c: '#8a8a8a' }); }); [[18, 10], [2, -6], [-14, -22]].forEach(q => behind(V, [[q[0], y], [q[1], y]])); knot(V, 29.4, y, null, true);
            scene(V, [[26, 18], [10, 2], [-6, -14]].map((q, i) => ({ p: [[q[0], y, 0], [q[1], y, 0]], c: V.C.a })).concat([{ p: [[-22, y, 0], [-30, y - 1, 0], [-50, y - 4, 0]], c: V.C.b }]));
            const p = [[29, 17.6, 0], [27.4, 17, 0], [26, 14, 0]]; xs.forEach((x, i) => { p.push([x, i % 2 ? 11 : 14, 0], [x, i % 2 ? 14 : 11, 0]); if (i < 6) p.push([x - 4, i % 2 ? 16.8 : 8.2, 0]); }); p.push([-26, 8, 0], [-50, 4, 0]);
            scene(V, [{ p, cols: [[0, V.C.a], [21, V.C.b]] }]); knot(V, 30, 18); V.label('front', -27.6, -14.4, small); V.label('from the side', -16, 21, small);
          }],
          ['Backstitch: make one stitch, 1 to 2. Then come up at 3, one stitch further on.', K => {
            const V = K.view(0.85, 0, 3), nd = [-9, -10, -34, -20], e = eyeOf(nd), y = 6; cloth(V, -60, -6, 120, 23); [24, 12, 0].forEach(x => hole(V, x, y)); knot(V, 28, y, null, true); behind(V, [[12, y], [0, y]], V.C.b);
            hold(V, -22, -15.4, -48, false, () => scene(V, [{ p: [[24, y, 0], [12, y, 0]], c: V.C.a }, { nd, z: 0 }, { p: [[0, y, 1], [-5, 4, 1], [-10, 0, 1], [-12, -5, 1], [e[0], e[1], -1], [-6, -14.6, -1], [0, -15, -1], [6, -12, -1]], c: V.C.b, cut: [0, 1], eye: 4, eyeBefore: true }]), true);
            V.num(1, 24, 11); V.num(2, 12, 11); V.num(3, 0, 11);
          }],
          ['Go back and down at 2, where the last stitch ended. Come up at 4, one stitch past 3.', K => {
            const V = K.view(0.85, -3); cloth(V, -60, -13, 120, 31); const y = 4; [24, 12, 0].forEach(x => hole(V, x, y)); knot(V, 28, y, null, true); behind(V, [[12, y + 0.6], [0, y + 0.6]], V.C.a);
            sewing(V, [31, 0, -23, 6.2], [12, 2.2], [-12, 5], [[0, y, 1], [-1, 9, 1], [5, 14, 1], [18, 15, 1], [30, 12, 1], [35, 5, 1]], [25, 0.7, -20], { tail: [[33, -3.4, -1], [36.6, -4.6, -1], [39.6, -1.6, -1]], more: [{ p: [[24, y, -2], [12, y, -2]], c: V.C.a }] });
            V.num(1, 24, 9); V.num(2, 12, 9); V.num(3, 0, -0.8); V.num(4, -12, 0);
          }],
          ['Pull it through. Then down at 3, up at 5, down at 4, up at 6, and so on. The front has no gaps.', K => {
            const V = K.view(0.85), y = 2; cloth(V, -60, -12, 120, 27); [26, 16, 6, -4, -14, -24].forEach(x => hole(V, x, y)); knot(V, 30, y, null, true);
            behind(V, [[-4, y], [-14, y + 3], [-24, y]], V.C.b);
            scene(V, [[26, 16], [6, 16], [-4, 6]].map(q => ({ p: [[q[0] + (q[0] > q[1] ? -0.3 : 0.3), y, 0], [q[1] - (q[0] > q[1] ? -0.3 : 0.3), y, 0]], c: V.C.a })).concat([{ p: [[-13.7, y, 0], [-4.3, y, 0]], c: V.C.b }, { p: [[-24, y, 0], [-30, y - 2, 0], [-50, y - 8, 0]], c: V.C.b }]));
            [1, 2, 3, 4, 5, 6].forEach((n, i) => V.num(n, 26 - i * 10, 8)); V.label('front', 0, -7); V.arrow([[-22, -4], [-32, -7]]);
          }],
          ['From the side: one stitch back on the front, two stitches ahead at the back. That makes it strong.', K => {
            const V = K.view(0.85), p = [[34, 10, 0], [31, 8, 0], [28, 4, 0], [28, -2, 0], [25, -5, 0], [19, -5, 0]]; slice(V, -60, -2, 120, 4);
            // in each hole one thread goes down on the left and one comes up on the right, so both can be seen
            p.push([15.9, -2, 0], [15.9, 2, 0], [13, 6.6, 0], [6, 6.6, 0], [2.9, 2, 1], [2.9, -2, 1], [5.4, -5, 1], [11.6, -5, 1], [14.1, -2, 1], [14.1, 2, 1], [11, 6.6, 1], [2, 8.4, 1], [-7, 6.6, 1], [-10.1, 2, 2], [-10.1, -2, 2], [-7.6, -5, 2], [-1.4, -5, 2], [1.1, -2, 2], [1.1, 2, 2], [-2, 6.6, 2], [-11, 8.4, 2], [-20, 6.6, 2], [-23.1, 2, 2], [-23.1, -2, 2], [-28, -7, 2], [-50, -12, 2]);
            scene(V, [{ p, w: 1.3, cols: [[0, V.C.a], [19.5, V.C.b]] }]); knot(V, 34, 10.6); V.label('front', 32, -4.4, small); V.label('back', -32, 7, small); [1, 2, 3, 4, 5].forEach((n, i) => V.num(n, 28 - i * 13, -10.4));
          }]
        ], [
          ['Whip stitch: hold two pieces together. Start between them, so that the knot is hidden inside.', K => {
            const V = K.view(0.85), nd = [12, 1, 36, -17], e = eyeOf(nd);
            [[-9, 1], [1, 0]].forEach(([x, outer]) => { V.box(x, -9, 4, 60, outer ? V.C.cloth : V.C.cloth2, { none: true }); V.box(x + 2, -9, 2, 60, outer ? V.C.cloth2 : V.C.cloth, { none: true }); V.box(x, -9, 4, 60, null, { w: 0.45 }); });
            hold(V, 23, -6, 44, false, () => scene(V, [{ nd, z: 0 }, { p: [[-2, 6, 1], [3, 5, 1], [8, 5, 1], [e[0] - 1.6, e[1] + 2.4, 1], [e[0], e[1], -1], [11, -3, -1], [8, -7, -1], [9, -12, -1]], c: V.C.b, cut: [0, 1], eye: 4, eyeBefore: true }]));
            knot(V, -2, 6, V.C.b); scene(V, [{ p: [[-2, 8, 0], [-2.6, 11, 0], [-1.6, 13.4, 0]], c: V.C.b, cut: [0, 1] }]); V.label('back piece', -20, 4, small); V.label('front piece', 15, 17, small); V.label('knot', -2, -12.4, small); V.label('from the side', -21, -17, small);
          }],
          ['Go over the edge to the back. Push through both pieces and come out at 2, about 5 mm along.', K => {
            const V = K.view(0.85), nd = [20, -20, -1, 17.5], e = eyeOf(nd), E = -4, h1 = [16, 5], h2 = [6, 5], at = y => Math.hypot((y + 20) * 21 / 37.5, y + 20);
            cloth(V, -20, E - 1.4, 100, 22, true); cloth(V, -20, E, 100, 22);
            hiddenNeedle(V, nd, at(E - 1), at(5)); [h1, h2].forEach(h => hole(V, h[0], h[1])); behind(V, [h1, [19, 8]], V.C.b); knot(V, 20.6, 9.4, V.C.b, true);
            hold(V, -14, 6, 6, true); scene(V, [{ nd, z: 0, parts: [[0, at(E - 1.4)], [at(5), 99]].map(q => [q[0], Math.min(q[1], Math.hypot(21, 37.5))]) }, { p: [[16, 5, 1], [16.4, 0, 1], [17.4, -6, 1], [22, -11, 1], [26, -17, 1], [24, -21, 1], [e[0], e[1], -1], [14, -19, -1], [8, -20, -1], [2, -17, -1]], c: V.C.b, cut: [0, 1], eye: 6, eyeBefore: true }]);
            V.num(1, 14.4, 11.4); V.num(2, 0.6, 5); V.arrow([[6, -15], [2, -8]]); V.label('back', 33, -7.6, small); V.label('front', 33, 12, small);
          }],
          ['Pull it snug and go over the edge again. Each stitch wraps round the edge at a slant.', K => {
            const V = K.view(0.85), E = -4, y = 5, xs = [28, 20, 12, 4, -4]; cloth(V, -60, E - 1.4, 120, 22, true); cloth(V, -60, E, 120, 22);
            xs.forEach((x, i) => { if (i < 4) behind(V, [[x - 4, E], [x - 8, y]], i === 3 ? V.C.b : V.C.a); }); xs.forEach(x => hole(V, x, y)); behind(V, [[28, y], [31, 8]]); knot(V, 32.6, 9.4, null, true);
            scene(V, xs.slice(0, 4).map((x, i) => ({ p: [[x, y, 0], [x - 2, y - 4.5, 0], [x - 3.8, E - 1, 0], [x - 4.6, E - 2.2, 0], [x - 5.6, E - 1.8, 0]], c: i === 3 ? V.C.b : V.C.a, cut: [0, 1] })).concat([{ p: [[-4, y, 1], [-8, -1, 1], [-14, -8, 1], [-28, -13, 1], [-50, -17, 1]], c: V.C.b }]));
            V.arrow([[-12, -13], [-22, -17]]); V.label('to the needle', -24, 0.6, small); V.label('front', -22, 12, small);
          }],
          ['Button: lay it on the cloth. Start with a knot at the back and come up through hole 1.', K => {
            const V = K.view(0.85), nd = [9, -10, -12, -23], e = eyeOf(nd); cloth(V, -60, -14, 120, 36); button(V);
            hold(V, -9, 6, 8, true); ((f) => f())(() => scene(V, [{ nd, z: 0 }, { p: [[3.6, 0.4, 1], [6, -3, 1], [5.4, -7.4, 1], [e[0], e[1], -1], [10, -14, -1], [15, -14, -1], [20, -10, -1]], c: V.C.b, cut: [0, 1], eye: 3, eyeBefore: true }]), true);
            V.label('1', 7, 1.4); V.label('2', -0.6, 1.4); V.label('3', 7, 8.6); V.label('4', -0.6, 8.6); V.label('front', 26, 13, small);
          }],
          ['Lay a toothpick on the button. Take the thread over it and go down through hole 2.', K => {
            const V = K.view(0.85), nd = [-19, -17, 8, 13], e = eyeOf(nd), d = Math.hypot(15.4, 17.4); cloth(V, -60, -14, 120, 36); button(V); V.arrow([[-17, -6], [-11, 0.4]]);
            hold(V, -9, 9, -8, true); scene(V, [{ p: [[0, -11, 0], [0, 20, 0]], w: 1.8, c: V.C.wood, plain: true, cut: [1, 1] }, { nd, z: 1, parts: [[0, d]] }, { p: [[3.6, 0.4, 2], [0, -2.4, 3], [-3, -8, 3], [-7, -16, 3], [-13, -20, 3], [e[0], e[1], 0], [-23, -13, 0], [-28, -15, 0]], c: V.C.b, cut: [0, 1], eye: 5, eyeBefore: true }]);
            V.label('1', 7, 1.4); V.label('2', -6.6, 3.4); V.label('toothpick', 10, 18.6, small);
          }],
          ['Go up at 1 and down at 2 four times. Do the same with 3 and 4. End at the back.', K => {
            const V = K.view(0.85); cloth(V, -60, -14, 120, 36); behind(V, [[-8, 12], [-18, 16], [-34, 17], [-50, 17]], V.C.b); button(V);
            hold(V, 11, 7, 14); const st = (y, c) => [-1.2, -0.4, 0.4, 1.2].map(k => ({ p: [[3.6, y + k * 0.5, 1], [0, y + k * 1.5, 2], [-3.6, y + k * 0.5, 1]], c, w: 0.8, plain: true }));
            scene(V, [{ p: [[0, -11, 0], [0, 20, 0]], w: 1.8, c: V.C.wood, plain: true, cut: [1, 1] }].concat(st(0.4, V.C.a), st(7.6, V.C.b))); V.label('1', 6.6, 1.4); V.label('2', -6.6, 1.4); V.label('3', 6.6, 8.6); V.label('4', -6.6, 8.6); V.label('to the needle', -22, 12.6, small);
          }],
          ['Take the toothpick out and lift the button. Come up through the cloth, but not through the button.', K => {
            const V = K.view(0.85), nd = [13, 3, 38, -15], e = eyeOf(nd); side(V);
            ((f) => f())(() => scene(V, shank(V).concat([{ nd, z: 5 }, { p: [[-1, 15.4, 3], [2, 17.6, 3], [6, 16.6, 3], [7, 13, 3], [7, 9, 3], [8.6, 5.4, 6], [e[0], e[1], 4], [15, -3, 4], [17, -9, 4], [15, -14, 4]], c: V.C.b, cut: [0, 1], eye: 6, eyeBefore: true }])));
            V.needle(-34, -14, -20, -17, { w: 1.4 }); V.label('toothpick', -27, -19, small); V.arrow([[-18, 3], [-18, -3]]); V.label('button', -24, -5.2, small); V.label('front', -28, 6.4, small); V.label('back', -28, 17.6, small); V.label('from the side', 2, -18.6, small);
          }],
          ['Wind the thread round 3 times, under the button. Then go down to the back of the cloth.', K => {
            const V = K.view(0.85), nd = [-13, 17, -38, 20], e = eyeOf(nd); side(V);
            scene(V, shank(V).concat([{ nd, z: 5 }, { p: [[-1, 15.4, 3], [2, 17.6, 3], [6, 16.6, 3], [7, 13, 3], [7.4, 6, 3], [6.4, 0, 3], [3.6, -1.6, 4], [0, -1, 6], [-3.6, 0.4, 0], [0, 1.2, -4], [3.6, 1.6, 0], [0, 2.4, 6], [-3.6, 3.6, 0], [0, 4.4, -4], [3.6, 4.8, 0], [0, 5.6, 6], [-4, 7, 4], [-6, 10, 4], [-6.6, 14, 4], [-9, 17.4, 4], [e[0], e[1], 4], [-13, 20.6, 4], [-9, 22, 4]], c: V.C.b, w: 1.3, cut: [0, 1], eye: 20, eyeBefore: true }]));
            V.arrow([[12, -1], [13.6, 2.6], [11.4, 6]]); V.label('3 times', 20, 3.6, small); V.label('button', -24, -5.2, small); V.label('front', -28, 6.4, small);
          }],
          ['Finish any sewing at the back. Slide the needle under the last stitch, but not into the cloth.', K => {
            const V = K.view(0.85), nd = [13, -15, 3, 21], e = eyeOf(nd); cloth(V, -60, -12, 120, 34, true); const y = 6; [28, 20, 12, 2, -6].forEach(x => hole(V, x, y)); behind(V, [[20, y], [12, y]]); behind(V, [[2, y], [-6, y]]);
            hold(V, 11, -7, 10, false, () => scene(V, [{ p: [[28, y, 1], [20, y, 1]], c: V.C.a }, { nd, z: 0 }, { p: [[12, y, 2], [2, y, 2]], c: V.C.a }, { p: [[-6, y, 1], [-9, -2, 1], [-6, -11, 1], [4, -17, 1], [e[0], e[1], -1], [17, -12, -1], [21, -16, -1], [28, -18, -1]], c: V.C.b, cut: [0, 1], eye: 4, eyeBefore: true }]));
            V.label('back', -26, -6, small); V.label('last stitch', 18, 12.4, small); V.arrow([[-3, 12], [-5, 19]]);
          }],
          ['A loop is left. Put the needle through the loop and pull tight. Do this twice, to make a knot.', K => {
            const V = K.view(0.85), nd = [-19, -3, 17, -1], e = eyeOf(nd), y = 9; cloth(V, -60, -17, 120, 39, true); [28, 20, 12, 2, -6].forEach(x => hole(V, x, y)); behind(V, [[20, y], [12, y]]); behind(V, [[2, y], [-6, y]]);
            hold(V, 15, -1, -8, false, () => scene(V, [{ p: [[28, y, 1], [20, y, 1]], c: V.C.a }, { nd, z: 2 }, { p: [[12, y, 2], [2, y, 2]], c: V.C.a }, { p: [[-6, y, 1], [-8.6, 2, 4], [-7, -7, 4], [0, -12, 1], [6, -8, 0], [7.4, -1, 0], [7.4, 6, 0], [6, 14, 0], [0, 18, 0], [-12, 17, 0], [-21, 10, 1], [-22, 2, 3], [e[0], e[1], 1], [-19, -8, 1], [-25, -11, 1], [-31, -9, 1]], c: V.C.b, cut: [0, 1], eye: 12, eyeBefore: true }]));
            V.label('loop', -0.4, -6.6, small); V.label('back', 26, 17, small); V.arrow([[8.4, -12.6], [15.4, -13.6]]);
          }],
          ['Hide the end: slide the needle between the layers for 3 cm. In one layer, go under the stitches.', K => {
            const V = K.view(0.85, -3); cloth(V, -60, -13, 120, 34, true); const y = 5; hole(V, 23, y); hole(V, 12, y);
            sewing(V, [31, -3, -20, 5.4], [8, 0.8], [-10, 3.8], [[17, y, 2], [17, 11, 2], [23, 14, 2], [31, 11, 2], [34, 4, 2]], [17, -1, -80], { tail: [[33.6, -6.4, -1], [37, -7, -1], [40, -4, -1]], more: [{ p: [[23, y, 0], [12, y, 0]], c: V.C.a }] });
            knot(V, 17, y, V.C.a); V.arrow([[-1, -5], [8, -5]]); V.arrow([[-1, -5], [-10, -5]]); V.label('3 cm', -1, -8, small); V.label('back', -27, -8, small); V.label('knot', 10, 11.4, small);
          }],
          ['Pull the end gently and cut it close to the cloth. The tip slips back inside and is hidden.', K => {
            const V = K.view(0.85); cloth(V, -60, -13, 120, 34, true); const y = 5; [23, 12].forEach(x => hole(V, x, y)); hole(V, -8, 4); behind(V, [[17, y], [8, 1.6], [-8, 4]], V.C.b);
            scene(V, [{ p: [[23, y, 0], [12, y, 0]], c: V.C.a }]); knot(V, 17, y, V.C.a);
            hold(V, -24, -3.4, 12, true, () => snip(V, -5, -9, 118, 0.9, () => scene(V, [{ p: [[-8, 4, 0], [-11, 1.4, 0], [-19, -2, 0], [-26, -3.4, 0]], c: V.C.b, cut: [0, 1] }])));
            V.label('back', 26, 15, small); V.label('hidden inside', 0, 9.6, small);
          }]
        ]]
      });
      // ---- 829 embroidery ----
      const GREY = '#8a8a8a';
      // the hoop seen from above: two rings, one inside the other
      const hoopBand = (V, cx, cy, R) => { V.circ(cx, cy, R, null, { w: 3.8 }); V.circ(cx, cy, R, null, { c: V.C.wood, w: 3 }); V.circ(cx, cy, R, null, { w: 0.22 }); };
      // cloth in a hoop: the edge of the hoop at the foot of the picture (field) or at both sides (ring)
      const field = (V, back) => { cloth(V, -60, -40, 120, 80, back); hoopBand(V, 0, -48, 70); };
      const ring = V => { cloth(V, -60, -40, 120, 80); hoopBand(V, 0, 0, 31.5); };
      const ell = (cx, cy, rx, ry) => Array.from({ length: 49 }, (_, i) => [cx + rx * Math.cos(i * Math.PI / 24), cy + ry * Math.sin(i * Math.PI / 24)]);
      const rot = (q, deg, x, y) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x + q[0] * c - q[1] * s, y + q[0] * s + q[1] * c].concat(q.length > 2 ? [q[2]] : []); };
      // a pencil: its tip at (x, y), the rest along deg
      const pencil = (V, x, y, deg) => {
        const m = q => rot(q, deg, x, y);
        V.area([[1.6, -0.55], [5, -1.3], [5, 1.3], [1.6, 0.55]].map(m), V.C.wood, { w: 0.35 }); V.area([[0, 0], [1.6, -0.55], [1.6, 0.55]].map(m), DARK, { w: 0.2 });
        V.area([[5, -1.3], [44, -1.3], [44, 1.3], [5, 1.3]].map(m), V.C.d, { w: 0.4 }); V.line([[5, 0], [44, 0]].map(m), { w: 0.2 });
      };
      const pen = (V, p, o) => V.line(p, Object.assign({ c: GREY, w: 0.3, smooth: true }, o || {}));
      // one chain loop from the hole at (x0, 0) to its tip len to the left, in the frame m
      const loopPts = (x0, len, w, z) => [[x0, 0], [x0 - 1.4, -w * 0.7], [x0 - len * 0.5, -w], [x0 - len + 0.9, -w * 0.62], [x0 - len, 0], [x0 - len + 0.9, w * 0.62], [x0 - len * 0.5, w], [x0 - 1.4, w * 0.7], [x0, 0]].map(q => [q[0], q[1], z]);
      // a French knot from above
      const fknot = (V, x, y, c) => { V.circ(x, y, 1.15, c || V.C.d, { w: 0.35 }); V.line([[x - 0.7, y + 0.2], [x - 0.1, y - 0.5], [x + 0.6, y - 0.3]], { smooth: true, w: 0.22 }); V.line([[x - 0.4, y + 0.7], [x + 0.3, y + 0.5], [x + 0.7, y]], { smooth: true, w: 0.22 }); };
      // the flower: a circle in the middle, 5 petals, a stem and two leaves. stage: 0 pencil, 1 petals, 2 knots, 3 stem and leaves
      const LW = f => f < 0.35 ? f / 0.35 : f < 0.7 ? 1 - 0.45 * (f - 0.35) / 0.35 : 0.55 * (1 - f) / 0.3, LEAFP = [[0, 0], [0.35, 1], [0.7, 0.55], [1, 0], [0.7, -0.55], [0.35, -1]];
      const ANG = [-90, -18, 54, 126, 198], LEAF = [[[0.7, 15], [10.6, 13.8]], [[0.3, 19.4], [-9.6, 18]]];
      const flower = (V, cx, cy, stage, last) => {
        const at = (q, a) => rot(q, a, cx, cy);
        pen(V, ell(cx, cy, 3.6, 3.6), { smooth: false });
        if (stage < 1) ANG.forEach(a => V.area([[4.4, 0], [6.4, -2.1], [9.4, -2.2], [11.8, 0], [9.4, 2.2], [6.4, 2.1]].map(q => at(q, a)), null, { smooth: true, c: GREY, w: 0.3 }));
        if (stage < 3) { pen(V, [[cx, cy + 3.6], [cx + 0.8, cy + 10], [cx + 0.2, cy + 18], [cx - 0.4, cy + 26.6]]); LEAF.forEach(([b, t]) => { const L = Math.hypot(t[0] - b[0], t[1] - b[1]), u = [(t[0] - b[0]) / L, (t[1] - b[1]) / L], n = [-u[1], u[0]]; V.area(LEAFP.map(([f, g]) => [cx + b[0] + u[0] * L * f + n[0] * 2.6 * g, cy + b[1] + u[1] * L * f + n[1] * 2.6 * g]), null, { smooth: true, c: GREY, w: 0.3 }); }); }
        if (stage >= 3) {
          // the stem in chain stitch and the leaves in satin stitch, in green
          // a chain link: a narrow neck at the hole, a round end; the next link's neck sits just inside this end
          const link = (y0, len, w, z) => { const L = [], R = [], nl = len - w, x = cx + 0.3; for (let k = 0; k <= 10; k++) { const t = k / 10, h = w * Math.pow(t, 0.6); L.push([x - h, y0 + nl * t, z]); R.unshift([x + h, y0 + nl * t, z]); } const E = []; for (let k = 1; k < 12; k++) { const g = Math.PI * k / 12; E.push([x - w * Math.cos(g), y0 + nl + w * Math.sin(g), z]); } return L.concat(E, R); };
          const its = []; for (let i = 0; i < 4; i++) its.push({ p: link(cy + 3.8 + 6 * i, 6.8, 2.1, i), c: V.C.c, w: 0.7, plain: true }); its.push({ p: [[cx + 0.3, cy + 27.8, 9], [cx + 0.3, cy + 29.6, 9]], c: V.C.c, w: 0.7, plain: true });
          LEAF.forEach(([b, t]) => { const L = Math.hypot(t[0] - b[0], t[1] - b[1]), u = [(t[0] - b[0]) / L, (t[1] - b[1]) / L], n = [-u[1], u[0]]; V.area(LEAFP.map(([f, g]) => [cx + b[0] + u[0] * L * f + n[0] * 2.6 * g, cy + b[1] + u[1] * L * f + n[1] * 2.6 * g]), V.C.c, { smooth: true, w: 0.4 }); for (let f = 0.1; f < 0.93; f += 0.09) { const h = 2.6 * LW(f) * 0.86, x = cx + b[0] + u[0] * L * f, y = cy + b[1] + u[1] * L * f; V.line([[x + n[0] * h, y + n[1] * h], [x - n[0] * h, y - n[1] * h]], { c: V.shade(V.C.c, 0.72), w: 0.25 }); } });
          scene(V, its);
        }
        if (stage >= 1) scene(V, ANG.flatMap((a, i) => { const c = last && i === 4 && stage === 1 ? V.C.b : V.C.a; return [{ p: loopPts(11.2, 6.8, 2, 0).map(q => at([15.6 - q[0], q[1], i * 2], a)), c, w: 1, plain: true }, { p: [[10.4, 0, i * 2 + 1], [12.6, 0, i * 2 + 1]].map(q => at(q, a)), c, w: 1, plain: true }]; }));
        if (stage >= 2) [[0, 0], [-1.9, -1.2], [1.9, -1.2], [-1.9, 1.3], [1.9, 1.3], [0, -2.3], [0, 2.3]].forEach((q, i) => fknot(V, cx + q[0], cy + q[1], last && i === 6 && stage === 2 ? V.C.b : V.C.d));
      };
      // a chain or lazy daisy stitch being made: needle in at the hole (8, 0), out at (-2, 0), with the loop under its point. Turned by deg about (0, 0), then moved by (ox, oy)
      const chainStep = (V, deg, ox, oy, o) => {
        o = o || {}; const m = q => rot(q, deg, ox, oy), nd0 = [24, -0.8, -14, 0.8], a = m([nd0[0], nd0[1]]), b = m([nd0[2], nd0[3]]), nd = [a[0], a[1], b[0], b[1]], e = eyeOf(nd), L = Math.hypot(nd[2] - nd[0], nd[3] - nd[1]);
        const inAt = m([8, -0.14]), outAt = m([-2, 0.27]), dOf = p => Math.hypot(p[0] - nd[0], p[1] - nd[1]);
        hiddenNeedle(V, nd, dOf(inAt), dOf(outAt)); hole(V, inAt[0], inAt[1]); hole(V, outAt[0], outAt[1]);
        const p = [[8, -0.9, 1], [6.4, -3.6, 1], [1, -5.6, 1], [-5, -4.6, 1], [-7.6, -1.6, 1], [-7.8, 1, -1], [-6.6, 5.4, -1], [-1, 8.2, -1], [8, 8.8, -1], [18, 7.6, -1], [24.6, 3.4, -1]].map(m).concat([[e[0], e[1], -1]], [[27, -3.6, -1], [29.6, -5.4, -1], [32.4, -4.6, -1]].map(m));
        const h = m([19.4, -0.5]);      // the hand holds the needle by its eye end, so that both holes can be seen
        hold(V, h[0], h[1], -20 + deg, false, () => scene(V, (o.more || []).concat([{ p, c: V.C.b, cut: [0, 1], eye: 11, eyeBefore: true }, { nd, z: 0, parts: [[0, dOf(inAt)], [dOf(outAt), L]] }])));
        return { inAt, outAt, m };
      };

      craft(889, 'learn-embroidery', 'First embroidery stitches', 'Put cloth in a hoop and learn running stitch, backstitch, satin stitch, chain stitch, French knots and lazy daisies, then sew a flower.', {
        subs: ['Dashed thread is behind the cloth. Watch the orange (or dark) thread: it is the stitch you are making.', 'Two more stitches, then put them all together to make a flower.'],
        need: [['thread', 'Embroidery thread (floss) in 3 or 4 colours'], ['needle', 'An embroidery needle: a long eye and a sharp point'], ['hoop', 'An embroidery hoop, 15 to 20 cm across'], ['cloth', 'Plain cotton cloth, about 25 cm square'], ['scissors', 'Small scissors'], ['pencil', 'A pencil']],
        home: ['Cloth: an old cotton pillowcase, shirt or tea towel.', 'No hoop? Sew on felt: it stays flat without one.', 'No embroidery thread? Use sewing thread, doubled, or thin wool on loose-weave cloth.', 'Safety: count your needles before and after. Park them in the cloth, never in your mouth. An adult helps young stitchers.'],
        make: ['A sampler: draw 5 lines, each 8 cm long, and 1 small leaf. Fill the leaf with satin stitch, and sew a different stitch on each line.', 'A flower card: sew the flower on felt, then glue the felt onto a folded card.'],
        wrong: ['The thread knots at the back? Ease the knot open with the needle tip. If it will not open, cut it and start again.', 'The cloth puckers? Pull each stitch only until it lies flat, and tighten the hoop.', 'The French knot pulls through? Go down next to the hole, not in it, and hold the thread tighter.', 'The thread is too short to finish? End it at the back and start a new one there.'],
        pages: [[
          ['Lay the cloth over the small ring. Press the big ring down over it, from above.', K => {
            const V = K.view(0.85), band = (p, dash) => { if (dash) { V.line(p, { w: 0.3, dash: [1.2, 1], c: GREY }); return; } V.line(p, { w: 3.6 }); V.line(p, { c: V.C.wood, w: 2.8 }); };
            V.area([[-31, 1], [25, -1.5], [32, 17], [-27, 20]], V.C.cloth, { w: 0.45 }); [-1.4, 1.4].forEach(d => band(ell(0, 9, 22 + d, 6.6 + d * 0.4), true));
            band(ell(0, -11, 23, 7)); const x = 23; V.box(x + 0.6, -13, 5, 1.7, V.C.wood, { w: 0.35 }); V.box(x + 0.6, -10.6, 5, 1.7, V.C.wood, { w: 0.35 }); V.box(x + 3, -16, 1.5, 8.6, V.C.metal, { w: 0.35 }); V.oval(x + 3.75, -16.2, 2, 0.9, V.C.metal, { w: 0.35 });
            V.arrow([[-29, -11], [-29, -2]]); V.arrow([[31, -5], [31, 3]]); V.label('big ring', 0, -10.6, small); V.label('small ring, under the cloth', 0, 9.6, small); V.label('cloth', -22, 17, small);
          }],
          ['Tighten the screw. Pull the cloth gently at the edges until it is tight, like a drum.', K => {
            const V = K.view(0.85), cx = -4; cloth(V, -60, -40, 120, 80); hoopBand(V, cx, 1, 19);
            V.box(16.4, -2.6, 5, 1.8, V.C.wood, { w: 0.35 }); V.box(16.4, 0.8, 5, 1.8, V.C.wood, { w: 0.35 }); V.box(19.4, -5, 1.6, 9.4, V.C.metal, { w: 0.35 }); V.circ(20.2, -5.4, 1.5, V.C.metal, { w: 0.35 });
            V.arrow([[23.4, -9.6], [26, -6.6], [25.6, -2.6]]); V.label('screw', 29, 4.4, small); V.label('tight, like a drum', cx, 2, small);
            V.arrow([[-24, 12], [-33, 16]]); V.arrow([[-18, -17], [-23, -23]]);
          }],
          ['Cut 40 cm of embroidery thread. It has 6 strands: pull out 3 of them, one at a time.', K => {
            const V = K.view(0.85), x0 = -6, offs = [-1.9, -1.14, -0.38, 0.38, 1.14];
            hold(V, -6, 12, 0, true, () => scene(V, offs.map(f => ({ p: [[x0 + f, 30, 0], [x0 + f, 2, 0], [x0 + f * 1.5 - 2, -10, 0], [x0 + f * 2.2 - 4.4, -26, 0]], w: 0.72, plain: true, c: V.C.a })).concat([{ p: [[x0 + 1.9, 30, 1], [x0 + 1.9, 2, 1], [-1, -4, 1], [8, -9.6, 1], [16, -13.4, 1], [21, -15, 1], [24.6, -15.4, 1]], w: 0.72, plain: true, c: V.C.b, cut: [0, 1] }])));
            hold(V, 21, -15, -24, false, null, true); V.arrow([[5.6, -2.2], [14, -7.4]]); V.label('6 strands', 14, 19, small); V.label('one strand', 5, -18.6, small);
          }],
          ['Thread the 3 strands through the needle. Pull 5 cm through and knot the long end.', K => {
            const V = K.view(0.85), nd = [2, -8, -27, -4], e = eyeOf(nd);
            hold(V, -12, -5, -110, false, () => scene(V, [{ nd, z: 0 }, { p: [[24, -15, -1], [18, -15.6, -1], [10, -12, -1], [e[0], e[1], -1], [4, -3, 1], [12, 1, 1], [24, 2, 1], [29, 8, 1], [20, 12, 1], [4, 9, 1], [-12, 12, 1], [-21, 11, 1]], cols: [[0, V.C.b], [3, V.C.a]], cut: [1, 0], eye: 3 }]));
            knot(V, -22.4, 11, V.C.a); V.label('short end, 5 cm', 19, -7.6, small); V.label('knot', -22, 17.4, small); V.label('long end', 10, 17.6, small);
          }],
          ['Draw your design lightly with a pencil. The stitches will cover the lines.', K => {
            const V = K.view(0.85); field(V); pen(V, [[-34, 3], [-24, -3], [-14, 3], [-6, 1], [0, -3]]); pen(V, ell(-20, 12, 5, 2.4), { smooth: false });
            hold(V, 3.8, -7.6, -50, false, () => pencil(V, 0, -3, -50)); V.label('light lines', -22, -8, small);
          }],
          ['Running stitch: go down and up along the line. Stitches and gaps are the same size.', K => {
            const V = K.view(0.85), L = x => 1.2 + (9 - x) * 2 / 39, nd = [9, 1.2, -30, 3.2], e = eyeOf(nd), P = x => [x, L(x)];
            field(V); [30, 24, 18, 12, 6].forEach(x => hole(V, x, L(x))); behind(V, [P(24), P(18)]); behind(V, [P(12), P(6)]); knot(V, 32.4, L(30) + 1.4, null, true);
            sewing(V, nd, P(0), P(-6), [[6, L(6), 1], [4.4, 6, 1], [6.4, 10.4, 1], [11, 10.6, 1], [12.8, 6, 1]], [6.4, L(6.4), -30], { tail: [[12, -2, -1], [14, -4.4, -1], [17, -4, -1]], more: [[30, 24], [18, 12]].map(q => ({ p: [[q[0], L(q[0]), 0], [q[1], L(q[1]), 0]], c: V.C.a })) });
            V.arrow([[-14, -6], [-24, -6]]);
          }],
          ['Backstitch: come up one stitch ahead, at 3. Go back down at 2 and come up at 4.', K => {
            const V = K.view(0.85, -3); field(V); const y = 4; [24, 12, 0].forEach(x => hole(V, x, y)); knot(V, 28, y, null, true); behind(V, [[12, y + 0.6], [0, y + 0.6]], V.C.a);
            sewing(V, [31, 0, -23, 6.2], [12, 2.2], [-12, 5], [[0, y, 1], [-1, 9, 1], [5, 14, 1], [18, 15, 1], [30, 12, 1], [35, 5, 1]], [25, 0.7, -20], { tail: [[33, -3.4, -1], [36.6, -4.6, -1], [39.6, -1.6, -1]], more: [{ p: [[24, y, -2], [12, y, -2]], c: V.C.a }] });
            V.num(1, 24, 9); V.num(2, 12, 9); V.num(3, 0, -0.8); V.num(4, -12, 0);
          }],
          ['Satin stitch: fill a shape with stitches side by side. Come up on one edge, go down on the other.', K => {
            const V = K.view(0.85), T = x => 1 - 7 * Math.sqrt(Math.max(0, 1 - (x / 20) ** 2)), B = x => 2 - T(x), nd = [1.8, -20, -1.6, 14], e = eyeOf(nd), dOf = p => Math.hypot(p[0] - nd[0], p[1] - nd[1]);
            field(V); V.area(ell(0, 1, 20, 7), null, { c: GREY, w: 0.3 });
            const done = []; for (let x = 18; x > 1; x -= 1.6) done.push({ p: [[x, T(x) + 0.3, 0], [x, B(x) - 0.3, 0]], c: V.C.a, w: 1.25, plain: true });
            hiddenNeedle(V, nd, dOf([0.4, -6]), dOf([-1, 8])); hole(V, 0.4, -6); hole(V, -1, 8);
            hold(V, 1.1, -14, -64, false, () => scene(V, done.concat([{ p: [[0.4, B(0.4) - 0.3, 1], [2.8, 4, 1], [4.6, -4, 1], [5, -12, 1], [3.4, -17.4, 1], [e[0], e[1], -1], [-0.6, -22, -1], [-2.6, -23, -1]], c: V.C.b, cut: [0, 1], eye: 5, eyeBefore: true }, { nd, z: 0, parts: [[0, dOf([0.4, -6])], [dOf([-1, 8]), 99]] }])));
            V.label('pencil shape', -12, 12, small);
          }],
          ['Chain stitch: come up at 1. Go down in the same hole and up at 2, with the loop under the needle.', K => {
            const V = K.view(0.85, -3); field(V); const r = chainStep(V, 0, 0, 1); [[1, 9.6, -4.6], [2, -1.6, 4]].forEach(([n, x, y]) => V.num(n, ...r.m([x, y]))); V.label('loop', -12, -6, small);
          }],
          ['Pull until the loop lies flat. Go down inside it and repeat. A tiny stitch holds the last loop.', K => {
            const V = K.view(0.85); field(V); const y = 0, xs = [20, 11, 2, -7], L = 11.5;
            xs.forEach((x, i) => { if (i < 3) behind(V, [[x, y + 0.5], [xs[i + 1], y + 0.5]]); }); behind(V, [[-7, y + 0.5], [-16, y + 0.5]]); knot(V, 23.4, y, null, true);
            scene(V, xs.map((x, i) => ({ p: loopPts(x, L, 3.4, i).map(q => [q[0], y + q[1], q[2]]), c: V.C.a, plain: false })).concat([{ p: [[-16, y, 9], [-20.6, y, 9]], c: V.C.b }]));
            xs.forEach(x => hole(V, x, y)); hole(V, -16, y); hole(V, -20.6, y); V.label('tiny stitch', -20, 7.4, small); V.label('front', 26, -9, small);
          }],
          ['French knot: come up. Hold the thread tight and wrap it round the needle twice.', K => {
            const V = K.view(0.85), Y = x => (28 - x) * 4 / 34, nd = [28, 0, -6, 4], e = eyeOf(nd); field(V); hole(V, 9, 11);
            const coil = [[9, 11, 0], [8.4, 7, -1], [7.6, Y(7.6) - 3, -1], [6.8, Y(6.8) - 4, 0], [6, Y(6) - 3, 1], [5.4, Y(5.4) + 3, 1], [4.8, Y(4.8) + 4, 0], [4.2, Y(4.2) + 3, -1], [3.6, Y(3.6) - 3, -1], [3, Y(3) - 4, 0], [2.4, Y(2.4) - 3, 1], [1.8, Y(1.8) + 3.4, 1], [0, 8, 0], [-8, 10, 0], [-17, 10, 0], [-17, 14, 0], [-10, 18, 0], [6, 19.4, 0], [24, 17, 0], [33, 10, 0], [31, 3, 0]];
            hold(V, -17, 10, 6, true, () => hold(V, 23, Y(23), -20, false, () => scene(V, [{ nd, z: 0 }, { p: coil.concat([[e[0], e[1], -1], [31, -3, -1], [34, -4, -1]]), c: V.C.b, cut: [0, 1], eye: coil.length, eyeBefore: true }])));
            V.label('2 times', -5, -6, small);
          }],
          ['Push the needle down right next to where it came up. Hold the thread tight until it is through.', K => {
            const V = K.view(0.85), nd = [-6, -21, 1, 9.5], e = eyeOf(nd), X = y => -6 + 7 * (y + 21) / 30.5, d9 = Math.hypot(X(9) + 6, 30);
            slice(V, -60, 9, 120, 4); hole(V, -2.2, 9);
            const p = [[-2.2, 9, 0], [-1.6, 7.6, -1], [X(7) + 1.8, 7, -1], [X(6.2) + 2.4, 6.2, 0], [X(5.6) + 1.6, 5.6, 1], [X(5) - 1.8, 5, 1], [X(4.3) - 2.4, 4.3, 0], [X(3.6) - 1.6, 3.6, -1], [X(3) + 1.8, 3, -1], [X(2.2) + 2.4, 2.2, 0], [X(1.6) + 1.6, 1.6, 1], [X(1) - 1.8, 1, 1], [-6, -1, 0], [-16, -3, 0], [-12, -7, 0], [-10.4, -13, 0], [-8.6, -17.4, 0]];
            hold(V, -16, -3, 6, true, () => hold(V, X(-11), -11, -20, false, () => scene(V, [{ nd, z: 0, parts: [[0, d9]] }, { p: p.concat([[e[0], e[1], -1], [-2.6, -22.4, -1], [0, -24, -1]]), c: V.C.b, cut: [0, 1], eye: p.length, eyeBefore: true }])));
            V.arrow([[7, -3], [7, 4]]); V.label('from the side', 22, 18.6, small); V.label('front', 22, 6.4, small);
          }]
        ], [
          ['Lazy daisy: one chain stitch. Up at 1, down in the same hole, up at 2, with the loop under the needle.', K => {
            const V = K.view(0.85); ring(V); pen(V, ell(0, 8.6, 3.6, 3.6), { smooth: false }); const r = chainStep(V, 90, 0, -4); [[1, 9.6, -4.6], [2, -1.6, 4]].forEach(([n, x, y]) => V.num(n, ...r.m([x, y])));
          }],
          ['Pull the loop snug. Go down at 3, just past its tip, to hold it. That is one petal.', K => {
            const V = K.view(0.85); ring(V); pen(V, ell(0, 8.6, 3.6, 3.6), { smooth: false }); const m = q => [q[1], 4 + q[0], q[2]];
            behind(V, [[0, -11.8], [5, -6], [6, 2], [3.4, 6]], V.C.b);
            scene(V, [{ p: loopPts(0, 14, 3, 0).map(m), c: V.C.a, plain: false }, { p: [[0, -8.4, 1], [0, -11.8, 1]], c: V.C.b }]);
            [[0, 4], [0, -8.4], [0, -11.8]].forEach(q => hole(V, q[0], q[1])); V.num(1, -5, 4); V.num(2, -5.4, -7.4); V.num(3, -5, -13.4);
          }],
          ['Make a flower. With a pencil, draw a circle 1 cm wide and 5 petals round it.', K => {
            const V = K.view(0.85); ring(V); flower(V, 0, -5, 0); hold(V, 16, 0, -40, false, () => pencil(V, 11.6, 4.2, -40));
          }],
          ['Sew a lazy daisy on each petal, from the circle out to the tip.', K => { const V = K.view(0.85); ring(V); flower(V, 0, -5, 1, true); }],
          ['Fill the circle with French knots, close together. Use a new colour.', K => { const V = K.view(0.85); ring(V); flower(V, 0, -5, 2, true); }],
          ['Sew the stem in chain stitch. Fill the two leaves with satin stitch.', K => { const V = K.view(0.85); ring(V); flower(V, 0, -5, 3); }],
          ['To finish, turn the hoop over. Slide the needle under 3 stitches at the back. Pull and cut.', K => {
            const V = K.view(0.85), y = 4, nd = [-19, y - 0.6, 30, y + 0.6], e = eyeOf(nd); cloth(V, -60, -40, 120, 80, true);
            [[24, 16], [12, 4], [0, -8]].forEach(q => { hole(V, q[0], y); hole(V, q[1], y); }); behind(V, [[16, y], [12, y]]); behind(V, [[4, y], [0, y]]); hole(V, -12, y); behind(V, [[-8, y], [-12, y]]);
            scene(V, [{ nd, z: 0 }].concat([[24, 16], [12, 4], [0, -8]].map(q => ({ p: [[q[0], y, 1], [q[1], y, 1]], c: V.C.a }))).concat([{ p: [[-12, y, 1], [-13, 9, 1], [-19, 11, 1], [-24, 8, 1], [e[0], e[1], -1], [-14, 0, -1], [-11, -4, -1], [-7, -5, -1]], c: V.C.b, cut: [0, 1], eye: 4, eyeBefore: true }]));
            V.arrow([[18, -6], [30, -6]]); V.label('back of the cloth', -18, -9, small); V.label('3 stitches', 6, 13, small);
          }],
          ['Undo the screw and take your flower out of the hoop. Rub out any pencil that shows, or wash it out gently.', K => {
            const V = K.view(0.85); cloth(V, -24, -23, 40, 50); flower(V, -4, -6, 3); hoopBand(V, 33, 4, 15); V.arrow([[18, 13], [25, 16]]);
          }]
        ]]
      });

      // ---- 830 weaving ----
      // the card loom: 10 cm by 15 cm, 1 cm = LS. 10 slits top and bottom, 1 cm deep. Front view; the back view is the same card turned over (x mirrored)
      const LS = 3.4, HW = 17, HH = 25.5, SD = 3.4, WX = Array.from({ length: 10 }, (_, j) => -15.3 + LS * j), WT = -HH + SD, WB = HH - SD;
      const RY = k => 21.1 - 1.6 * k, WZ = (j, k) => (j + k) % 2 ? 1.5 : -1.5;
      // the card: o.top, o.bot: how many slits are cut (from the left); the rest are pencil marks
      const loom = (V, o) => {
        o = o || {}; const nt = o.top == null ? 10 : o.top, nb = o.bot == null ? 10 : o.bot, p = [[-HW, -HH]];
        WX.forEach((x, j) => { if (j < nt) p.push([x - 0.45, -HH], [x - 0.1, WT], [x + 0.1, WT], [x + 0.45, -HH]); }); p.push([HW, -HH], [HW, HH]);
        WX.slice().reverse().forEach((x, i) => { if (9 - i < nb) p.push([x + 0.45, HH], [x + 0.1, WB], [x - 0.1, WB], [x - 0.45, HH]); }); p.push([-HW, HH]);
        V.area(p, V.C.card, { w: 0.45 });
        WX.forEach((x, j) => { if (j >= nt) pen(V, [[x, -HH], [x, -HH + 1.8]], { c: DARK, w: 0.35 }); if (j >= nb) pen(V, [[x, HH], [x, HH - 1.8]], { c: DARK, w: 0.35 }); });
      };
      const warp = (V, j, c, w) => ({ p: [[WX[j], WB, 0], [WX[j], WT, 0]], c: c || V.C.a, w: w || 1.1 });
      // the warp behind the card, from top slit j down to bottom slit j + 1
      const diag = (V, j, c) => behind(V, [[WX[j], WT], [WX[j + 1], WB]], c);
      const tapeAt = (V, x, y, back) => { const p = [[x - 2.4, y - 1.3], [x + 2.4, y - 1.3], [x + 2.4, y + 1.3], [x - 2.4, y + 1.3], [x - 2.4, y - 1.3]]; if (back) V.line(p, { w: 0.35, dash: [1, 0.8], c: '#6b6b6b' }); else V.area(p, '#fffbe6', { w: 0.35 }); };
      // one row of weft, from warp a to warp b; hill: how high it stands in the middle before it is pushed down
      const row = (k, a, b, hill) => {
        const d = b >= a ? 1 : -1, y = x => RY(k) - (hill ? hill * Math.cos(x / 18 * Math.PI / 2) : 0), P = [];
        for (let j = a; ; j += d) { const x = WX[j]; P.push([x, y(x), WZ(j, k)]); if (j === b) break; P.push([x + d * 1.7, y(x + d * 1.7), 0]); }
        return P;
      };
      // rows k0 to k1, turning at the edges: even rows go right to left, odd rows left to right
      const rows = (k0, k1) => { let P = []; for (let k = k0; k <= k1; k++) { P = P.concat(row(k, k % 2 ? 0 : 9, k % 2 ? 9 : 0)); if (k < k1) P.push([k % 2 ? 16.9 : -16.9, RY(k) - 0.8, 0]); } return P; };
      const TAIL = [[19.6, 27.8, 0], [18.2, 23.8, 0], [16.6, RY(0) + 0.3, 0]];
      const zOf = k => x => WZ(Math.max(0, Math.min(9, Math.round((x + 15.3) / LS))), k);
      const near = (V, cx, cy) => V.view(1.3, -cx * 1.3, -cy * 1.3);

      craft(890, 'learn-weaving', 'Weave on a cardboard loom', 'Make a loom from card, wind the warp, weave over and under, change colour, then cut it off and tie the fringe.', {
        subs: ['The warp is the yarn wound on the card. The weft goes over and under it. Dashed yarn is behind the card. Watch the orange (or dark) yarn.', 'Fill the loom, then cut the weaving off and tie the fringe.'],
        need: [['card', 'Stiff card 10 cm by 15 cm, such as a cereal box'], ['ruler', 'A ruler'], ['pencil', 'A pencil'], ['scissors', 'Scissors'], ['yarn', 'Thick yarn in 2 or 3 colours'], ['blunt', 'A blunt needle with a big eye (a tapestry needle)'], ['fork', 'A fork'], ['tape', 'Sticky tape']],
        home: ['Card: the side of a cereal box or a shoe box lid. Thick card bends less.', 'No blunt needle? Wrap tape round the yarn end to make it stiff, and weave with your fingers.', 'Weft: any yarn, ribbon, or strips cut from an old T-shirt.', 'Safety: an adult helps cut the slits. Keep your fingers away from the blades.'],
        make: ['A mug mat: fill the whole loom, then tie the fringe.', 'A wall hanging: before you take it off, tape a stick along the top. Tie each top pair of ends round the stick.'],
        wrong: ['The edges pull in and the weaving gets narrow? Leave each row in a loose hill before you push it down.', 'Two warps side by side go the same way? You missed one. Pull the row back and weave it again.', 'The warp is loose? Wind it again, a little tighter, before you weave.', 'The slits tear? Use thicker card, or put tape over the top and bottom edges before you cut.'],
        pages: [[
          ['Cut a card 10 cm by 15 cm. Mark the top and bottom edges every 1 cm, starting 0.5 cm in.', K => {
            const V = K.view(0.62); loom(V, { top: 0, bot: 0 }); V.box(-19, -23, 38, 5, V.C.wood, { w: 0.4 }); for (let i = 0; i <= 22; i++) { const x = -17 + 1.7 * i; V.line([[x, -23], [x, i % 2 ? -20.6 : -21.6]], { w: 0.3 }); }
            hold(V, WX[6] + 3.8, -HH - 4.6, -50, false, () => pencil(V, WX[6], -HH, -50));
            V.arrow([[0, 28], [-17, 28]]); V.arrow([[0, 28], [17, 28]]); V.label('10 cm', 0, 31); V.arrow([[22, 0], [22, -25.5]]); V.arrow([[22, 0], [22, 25.5]]); V.label('15 cm', 30, 1); V.label('ruler', -9, -14, small);
          }],
          ['Cut a slit 1 cm deep at each mark, top and bottom. Keep your fingers away from the blades.', K => {
            const V = K.view(0.62); loom(V, { bot: 5 }); V.scissors(WX[5], HH + 9.6, -90, 0.9); V.label('1 cm deep', -31, -24, small); V.arrow([[-24, -20.6], [WX[0] - 0.8, WT + 0.4]]);
          }],
          ['Leave a 10 cm tail and tape it behind the first bottom slit. Go up the front to the first top slit.', K => {
            const V = K.view(0.62); loom(V); tapeAt(V, WX[0] + 1.6, WB - 5, true); behind(V, [[WX[0], WB], [WX[0] + 1.4, WB - 5], [-9, 9], [0, 6], [8, 9], [12.6, 3]], V.C.b); behind(V, [[WX[0], WT], [HW, -12]]);
            scene(V, [{ p: [[WX[0], WB, 0], [WX[0], WT, 0]], c: V.C.b, w: 1.8 }, { p: [[HW, -12, 0], [22, -11, 0], [27, -12, 0]], w: 1.8 }]); V.ball(31, -12, 4.6);
            V.arrow([[-22, 12], [-22, -8]]); V.label('tape at the back', 0, 29.6, small); V.label('tail, 10 cm', 20, 6, { size: 2.6, align: 'left' });
          }],
          ['Go down the back to the next bottom slit. Come up the front to the next top slit. Keep it tight.', K => {
            const V = K.view(0.62); loom(V); tapeAt(V, WX[0] + 1.6, WB - 5, true); behind(V, [[WX[0], WB], [WX[0] + 1.4, WB - 5]]);
            for (let j = 0; j < 3; j++) diag(V, j); diag(V, 3, V.C.b); behind(V, [[WX[4], WT], [HW, -12]]);
            scene(V, [0, 1, 2, 3].map(j => warp(V, j, null, 1.8)).concat([warp(V, 4, V.C.b, 1.8), { p: [[HW, -12, 0], [22, -11, 0], [27, -12, 0]], w: 1.8 }])); V.ball(31, -12, 4.6);
            V.label('front: up', -33, 0, small); V.label('back: down', -33, 6, small);
          }],
          ['At the last top slit, cut the yarn. Leave a 10 cm tail and tape it to the back. This yarn is the warp.', K => {
            const V = K.view(0.62); loom(V); tapeAt(V, WX[0] + 1.6, WB - 5, true); behind(V, [[WX[0], WB], [WX[0] + 1.4, WB - 5]]);
            for (let j = 0; j < 9; j++) diag(V, j); tapeAt(V, WX[9] - 1.6, WT + 5, true); behind(V, [[WX[9], WT], [WX[9] - 1.4, WT + 5]], V.C.b);
            scene(V, WX.map((x, j) => warp(V, j, null, 1.8))); V.label('warp', 27, 0, small); V.label('10 warps', 0, 29.6, small);
          }],
          ['Thread 1 m of yarn on the blunt needle. Weave across: over one warp, under the next.', K => {
            const V = near(K, 1, 19.5); loom(V); const nd = [3.4, RY(0), -13.6, RY(0)], e = eyeOf(nd, 0.9);
            scene(V, WX.map((x, j) => warp(V, j)).concat([{ nd, k: 0.9, blunt: true, zf: zOf(0) }, { p: TAIL.concat(row(0, 9, 6), [[e[0], e[1], -1], [1.8, RY(0) + 1.4, 3], [3.6, RY(0) + 2.6, 3]]), c: V.C.b, w: 1.5, cut: [1, 1], eye: 10, eyeBefore: true }]));
            V.label('warp', 21, 8, small); V.label('weft', 21, 14.6, small);
          }],
          ['Pull the yarn through. Leave a 10 cm tail at the start, hanging at the edge.', K => {
            const V = near(K, 1, 19.5), nd = [-20.2, 15.6, -20.6, 3.4], e = eyeOf(nd, 0.9); loom(V);
            scene(V, WX.map((x, j) => warp(V, j)).concat([{ nd, k: 0.9, blunt: true }, { p: TAIL.concat(row(0, 9, 0), [[-17.8, RY(0) - 0.6, 0], [-19.4, 18.6, 0], [e[0], e[1], -1], [-21.3, 16.4, 3], [-21.6, 19, 3]]), c: V.C.b, w: 1.5, cut: [1, 1], eye: 24, eyeBefore: true }]));
            V.label('tail, 10 cm', 7, 27.6, small);
          }],
          ['Turn at the edge and weave back. Go over the warps you went under, and under the ones you went over.', K => {
            const V = near(K, 1, 19.5); loom(V); const nd = [-3.4, RY(1), 12.6, RY(1)], e = eyeOf(nd, 0.9);
            scene(V, WX.map((x, j) => warp(V, j)).concat([{ nd, k: 0.9, blunt: true, zf: zOf(1) }, { p: TAIL.concat(rows(0, 0), [[-16.9, RY(0) - 0.8, 0]], row(1, 0, 3), [[e[0], e[1], -1], [-5, RY(1) - 1.4, 3], [-6.8, RY(1) - 2.6, 3]]), cols: [[0, V.C.c], [22, V.C.b]], w: 1.5, cut: [1, 1], eye: 30, eyeBefore: true }]));
            V.arrow([[18, 13.6], [23.4, 13.6]]); V.label('turn', -19.8, 16.4, small);
          }],
          ['Leave the new row in a loose hill. Push it down with a fork until it sits on the row below.', K => {
            const V = near(K, 1, 19.5); loom(V); const P = TAIL.concat(rows(0, 2), [[-16.9, RY(2) - 0.8, 0]]);
            scene(V, WX.map((x, j) => warp(V, j)).concat([{ p: P.concat(row(3, 0, 9, 3), [[17.4, RY(3) - 1, 0], [21, RY(3) - 6, 0], [27, RY(3) - 9, 0]]), cols: [[0, V.C.c], [P.length - 1, V.C.b]], w: 1.5, cut: [1, 0] }]));
            const y0 = RY(3) - 3 * Math.cos(5.1 / 18 * Math.PI / 2) - 1.4; [0, 3.4, 6.8, 10.2].forEach(x => V.tube([[x, y0 - 5.4], [x, y0]], V.C.metal, 0.7, 'round'));
            V.area([[-0.8, y0 - 5], [11, y0 - 5], [8.4, y0 - 8.6], [1.8, y0 - 8.6]], V.C.metal, { w: 0.4 }); V.tube([[5.1, y0 - 8.4], [5.6, -8]], V.C.metal, 2.4, 'round');
            V.arrow([[-19.8, 9], [-19.8, 15.4]]);
          }]
        ], [
          ['Keep going, row by row. A loose hill each time keeps the edges straight.', K => {
            const V = K.view(0.62); loom(V); for (let j = 0; j < 9; j++) diag(V, j); const N = 13;
            scene(V, WX.map((x, j) => warp(V, j, null, 1.8)).concat([{ p: TAIL.concat(rows(0, N), [[17.4, RY(N) - 1, 0], [22, RY(N) - 8, 0], [30, RY(N) - 12, 0]]), c: V.C.c, w: 1.5, cut: [1, 0] }]));
            V.label('straight edges', 0, 32, small); V.arrow([[-24, 24], [-18.4, 16]]); V.arrow([[24, 24], [18.4, 16]]);
          }],
          ['New colour, or yarn run out? Stop at an edge and start the new piece from the same edge. Leave both tails.', K => {
            const V = near(K, 1, 19.5); loom(V);
            scene(V, WX.map((x, j) => warp(V, j)).concat([{ p: TAIL.concat(rows(0, 4), [[-17.6, RY(4) + 0.2, 0], [-19.4, RY(4) + 2, 0], [-20.2, RY(4) + 5.4, 0]]), c: V.C.c, w: 1.5, cut: [1, 1] },
              { p: [[-20.4, RY(5) - 5.4, 0], [-19.4, RY(5) - 2.4, 0], [-17.4, RY(5) - 0.2, 0]].concat(row(5, 0, 9), [[17.4, RY(5) - 1, 0], [21, RY(5) - 6, 0], [27, RY(5) - 9, 0]]), c: V.C.b, w: 1.5, cut: [1, 0] }]));
            V.label('2 tails', -17.6, 28.6, small);
          }],
          ['Weave until 2 cm from the top. Thread each tail on the needle and hide it under 3 cm of rows.', K => {
            const V = near(K, 1, 19.5), it = [], nd = [13.6, 25.6, 13.6, 7], e = eyeOf(nd, 0.9), L = 18.6;
            loom(V); WX.forEach((x, j) => it.push(warp(V, j)));
            scene(V, it.concat([{ p: [[17.6, RY(0) + 0.4, 0]].concat(rows(0, 4), [[-17.6, RY(4) - 0.4, 0]]), c: V.C.c, w: 1.5 }, { p: [[-17.6, RY(5) + 0.4, 0]].concat(rows(5, 18), [[-17.6, RY(18) - 0.4, 0]]), c: V.C.d, w: 1.5, cut: [0, 1] },
              { nd, z: 3, k: 0.9, blunt: true, parts: [[0, 3.4], [14, L]] }, { p: [[16.6, RY(0) + 0.3, 1], [17.4, 23, 1], [16.6, 26.4, 1], [e[0], e[1], 4], [12.4, 27, 4], [12, 28.6, 4]], c: V.C.b, w: 1.5, cut: [0, 1], eye: 3, eyeBefore: true }]));
            hiddenNeedle(V, nd, 3.4, 14); V.label('3 cm', 21.4, 12, small);
          }],
          ['Turn the card over. Peel off the tape and move the 2 tails aside. Cut the other yarn across the middle.', K => {
            const V = K.view(0.62); loom(V); const it = [];
            // cut from the left, where the scissors come in; the 2 tails are off the tape and out of the way
            for (let j = 0; j < 9; j++) { const a = [-WX[j], WT], b = [-WX[j + 1], WB], m = (a[0] + b[0]) / 2, g = 2.2; if (j > 5) it.push({ p: [[a[0], a[1], 0], [m + 0.17, -g, 0]], cut: [0, 1], w: 1.8 }, { p: [[m - 0.17, g, 0], [b[0], b[1], 0]], cut: [1, 0], w: 1.8 }); else it.push({ p: [[a[0], a[1], 0], [b[0], b[1], 0]], w: 1.8, c: j === 5 ? V.C.b : V.C.a }); }
            [1, -1].forEach(f => it.push({ p: [[15.3 * f, 22.1 * f, 0], [20 * f, 19.4 * f, 0], [27 * f, 21 * f, 0], [35 * f, 18 * f, 0], [42 * f, 19 * f, 0]], cut: [0, 1], w: 1.8 }));
            snip(V, -16, 0.6, -4, 1.3, () => scene(V, it)); V.label('back of the card', 0, -29.6, small); V.label('cut here', -32, -9, small); V.label('tail, 10 cm', 31, 27.6, small);
          }],
          ['Bend the tabs and lift the weaving off. Tie the ends next to each other in pairs, with a double knot.', K => {
            const V = near(K, 1, 19.5), it = [];
            WX.forEach((x, j) => { const m = WX[j - j % 2] + 1.7, f = j % 2 ? 1 : -1; it.push({ p: [[x, -12, 0], [x, 21.9, 0], [m + f * 0.6, 24.4, 0], [m + f * 1.4, 29, 0], [m + f * 2, 35, 0]], cols: [[0, V.C.a], [1, j > 7 ? V.C.b : V.C.a]], w: 1.1, cut: [0, 1] }); });
            scene(V, it.concat([{ p: [[17.6, RY(0) + 0.4, 0]].concat(rows(0, 4), [[-17.6, RY(4) - 0.4, 0]]), c: V.C.c, w: 1.5 }, { p: [[-17.6, RY(5) + 0.4, 0]].concat(rows(5, 13), [[17.6, RY(13) - 0.4, 0]]), c: V.C.d, w: 1.5 }]));
            [0, 2, 4, 6, 8].forEach(j => knot(V, WX[j] + 1.7, 24.4, j === 8 ? V.C.b : V.C.a));
          }],
          ['Trim the fringe so the ends are all the same length. Your weaving is done!', K => {
            const V = K.view(0.62), it = [], N = 26;
            WX.forEach((x, j) => { const m = WX[j - j % 2] + 1.7, f = j % 2 ? 1 : -1; it.push({ p: [[m + f * 1.6, -30, 0], [m + f * 0.6, -24.4, 0], [x, -21.9, 0], [x, 21.9, 0], [m + f * 0.6, 24.4, 0], [m + f * 1.6, 30, 0]], w: 1.8, cut: [1, 1] }); });
            scene(V, it.concat([{ p: [[17.6, RY(0) + 0.4, 0]].concat(rows(0, 4), [[-17.6, RY(4) - 0.4, 0]]), c: V.C.c, w: 1.5 }, { p: [[-17.6, RY(5) + 0.4, 0]].concat(rows(5, N), [[-17.6, RY(N) - 0.4, 0]]), c: V.C.d, w: 1.5 }]));
            [0, 2, 4, 6, 8].forEach(j => { knot(V, WX[j] + 1.7, 24.4, V.C.a); knot(V, WX[j] + 1.7, -24.4, V.C.a); });
          }]
        ]]
      });

    

      // ---- 842 bookbinding ----
      {
        const PAPER = '#ffffff', PGREY = '#9a9a9a', SIDE = '#e6e6e6', GLUE = '#fff1a6';
        const sheetBox = (V, x0, y0, w, h, fill) => V.box(x0, y0, w, h, fill || PAPER, { w: 0.5 });
        // a zigzag (accordion) seen from the front and a little from above: n panels, each pw wide on the page, h high; the far folds sit d higher
        const zig = (V, x0, y0, pw, n, h, d, cover) => {
          const top = i => [x0 + pw * i, y0 - h / 2 - (i % 2 ? d : 0)], bot = i => [x0 + pw * i, y0 + h / 2 - (i % 2 ? d : 0)];
          for (let i = 0; i < n; i++) {
            const end = cover && (i === 0 || i === n - 1), g = end ? 1 : 0;
            V.area([[top(i)[0], top(i)[1] - g], [top(i + 1)[0], top(i + 1)[1] - g], [bot(i + 1)[0], bot(i + 1)[1] + g], [bot(i)[0], bot(i)[1] + g]], end ? V.C.card : (i % 2 ? PAPER : SIDE), { w: end ? 0.8 : 0.45 });
          }
        };
        // the stack of 8 panels, squashed flat: the front panel at (x, y), the rest behind it, up and to the right
        const stack = (V, x, y, w, h, glue) => {
          for (let k = 7; k >= 0; k--) V.box(x + k * 0.8, y - k * 0.8, w, h, PAPER, { w: 0.4 });
          if (glue) { V.box(x + 1, y + 1, w - 2, h - 2, V.C.wood, { w: 0.25 }); for (let t = 3; t < w + h - 4; t += 2.6) { const a = [x + 1 + Math.min(t, w - 2), y + 1 + Math.max(0, t - (w - 2))], b = [x + 1 + Math.max(0, t - (h - 2)), y + 1 + Math.min(t, h - 2)]; V.line([a, b], { w: 0.22, c: V.shade(V.C.wood, 0.7) }); } }
        };
        // the book open flat: inside (white pages on a card cover) or outside (the card cover); 3 holes on the fold
        const HY = [-13, 0, 13];
        const spread = (V, inside, holes) => {
          V.box(-26, -17, 52, 34, V.C.card, { w: 0.5 });
          if (inside) { V.box(-25, -16, 50, 32, PAPER, { w: 0.45 }); V.line([[0, -16], [0, 16]], { w: 0.3, c: PGREY }); }
          else V.line([[0, -17], [0, 17]], { w: 0.4 });
          V.label(inside ? 'inside' : 'outside', -16, -11.6, small);
          if (holes !== false) HY.forEach(y => hole(V, 0, y));
        };
        // a blunt needle whose point goes into a hole at h; the eye at e. Returns the needle and its eye
        const into = (e, h) => { const L = Math.hypot(h[0] - e[0], h[1] - e[1]), u = [(h[0] - e[0]) / L, (h[1] - e[1]) / L]; return { nd: [e[0], e[1], h[0] + u[0] * 3, h[1] + u[1] * 3], L, u }; };
        // the string up to the eye, through it, and a short end on the far side
        const toEye = (V, pts, n, c, more, free) => {
          const e = eyeOf(n.nd), side = [-n.u[1], n.u[0]], s = pts[pts.length - 1], dir = (s[0] - e[0]) * side[0] + (s[1] - e[1]) * side[1] > 0 ? -1 : 1;
          const p = pts.map(q => [q[0], q[1], 1]).concat([[e[0], e[1], -1], [e[0] + side[0] * 1.5 * dir - n.u[0] * 0.4, e[1] + side[1] * 1.5 * dir - n.u[1] * 0.4, 1]]);
          scene(V, (more || []).concat([{ nd: n.nd, z: 0, k: 1, blunt: true, parts: [[0, free ? n.L + 3 : n.L]] }, { p, c, w: 1, cut: [0, 1], eye: pts.length, eyeBefore: true }]));
          if (!free) hiddenNeedle(V, n.nd, n.L, n.L + 3);
        };

        craft(902, 'learn-bookbinding', 'Make a little book', 'Two pages of pictures: fold an accordion book with card covers, then sew a booklet with three holes and one long stitch.', {
          subs: ['An accordion book: one long strip folded like a fan, with card covers.', 'A sewn booklet: fold the pages, make 3 holes, and sew them with one long stitch.'],
          need: [['paper', 'Paper: 5 sheets, A4 or letter size'], ['card', 'Thin card, such as a cereal box'], ['scissors', 'Scissors'], ['ruler', 'A ruler and a pencil'], ['tape', 'Sticky tape'], ['glue', 'A glue stick'], ['string', 'Thin string or embroidery thread, about 70 cm'], ['blunt', 'A blunt needle with a big eye'], ['pin', 'A pushpin, or the point of a compass']],
          home: ['Card: the side of a cereal box, or an old folder.', 'No blunt needle? Wrap tape round the end of the string to make it stiff, and push it through the holes.', 'Safety: an adult makes the holes with the pushpin. Keep your fingers away from the point.'],
          make: ['A story in 8 pictures: draw on the side of the accordion book without covers. It has all 8 panels.', 'A diary or a sketchbook: the sewn booklet with blank pages.', 'A zine: write and draw the pages first, then fold and sew them.'],
          wrong: ['The panels are not the same size? Fold in halves, as in the steps. Measuring each panel lets small mistakes grow.', 'The accordion will not stay shut? Press it under a heavy book for a night before you glue the covers.', 'The knot slips? Both ends are on the same side of the long stitch. Untie, move one end across, and tie again.', 'The pages stick out at the open edge? That is normal. Trim them straight with scissors.'],
          pages: [[
            ['Lay a sheet of paper sideways. Cut it in half the long way, to make 2 long strips.', K => {
              const V = K.view(0.9); sheetBox(V, -22, -15, 44, 30);
              V.line([[-25, 0], [25, 0]], { w: 0.5, dash: [1.4, 1] }); V.scissors(27.4, 0, 180, 0.62); V.label('cut', -27.6, -2.4, small);
            }],
            ['Tape the 2 strips together, end to end, to make one long strip.', K => {
              const V = K.view(0.9); sheetBox(V, -29, -4.5, 29.6, 9); sheetBox(V, -0.6, -4.5, 29.6, 9);
              V.box(-3.2, -6.4, 5.2, 12.8, '#fffbe6', { w: 0.35 }); V.line([[-0.6, -4.5], [-0.6, 4.5]], { w: 0.3, c: PGREY });
              V.label('tape', -0.6, -9.6, small); V.arrow([[-17, 9], [-6, 9]]); V.arrow([[17, 9], [6, 9]]);
            }],
            ['Fold the strip in half, end to end. Then fold it in half again, and once more. Crease hard each time.', K => {
              const V = K.view(0.9), r = [[-27, -11, 54], [-27, 2.5, 27], [-27, 16, 13.5]];
              r.forEach(([x, y, w]) => { sheetBox(V, x, y - 3, w, 6); if (w < 54) V.line([[x + w, y - 3], [x + w + 1, y - 2], [x + w + 1, y + 2], [x + w, y + 3]], { w: 0.4 }); });
              r.forEach(([x, y, w]) => V.arrow([[x + w - 1.5, y - 4], [x + w * 0.5, y - 9], [x + 2.5, y - 4.4]], { size: 2.2 }));
            }],
            ['Open it out. Now it has 8 panels, with a crease between each one.', K => {
              const V = K.view(0.9), pw = 7; sheetBox(V, -4 * pw, -6, 8 * pw, 12);
              for (let i = 1; i < 8; i++) V.line([[-4 * pw + i * pw, -6], [-4 * pw + i * pw, 6]], { w: 0.3, c: PGREY });
              for (let i = 0; i < 8; i++) V.label(String(i + 1), -4 * pw + i * pw + pw / 2, 0.8, small);
              V.label('crease', -4 * pw + pw, -9, small);
            }],
            ['Fold it back and forth on the creases, like a fan: one crease in, the next one out.', K => {
              const V = K.view(0.9); zig(V, -24, 2, 6, 8, 20, 5);
              V.label('fold out', -24 + 12, 16.6, small); V.label('fold in', -24 + 18, -17.8, small);
            }],
            ['Squash it flat into a stack. Press hard along every fold.', K => {
              const V = K.view(0.9); stack(V, -9, -10, 16, 22); V.label('8 panels', 12, 17, small);
              V.arrow([[-22, 1], [-11, 1]]); V.arrow([[20, -5], [11.6, -5]]);
            }],
            ['Cut 2 pieces of card, a little bigger than the stack, for the covers. Point the scissors away from you.', K => {
              const V = K.view(0.9); V.box(-25, -15, 20, 27, V.C.card, { w: 0.5 }); V.box(4, -15, 20, 27, V.C.card, { w: 0.5 });
              V.line([[-23.4, -13.4], [-6.6, -13.4], [-6.6, 10.4], [-23.4, 10.4], [-23.4, -13.4]], { w: 0.35, dash: [1.2, 1] }); V.label('stack', -15, -1.4, small); V.label('cover', 14, -1.4, small); V.label('cover', -15, 16.2, small);
            }],
            ['Rub glue all over the top panel. Press a cover on it. Turn the stack over and glue the other cover.', K => {
              const V = K.view(0.9); stack(V, -22, -9, 16, 22, true); V.label('glue', -14, 18.4, small);
              V.box(8, -14, 18, 25, V.C.card, { w: 0.5 }); V.label('cover', 17, -1.4, small); V.arrow([[7, -1.4], [-4.6, -1.4]]);
            }],
            ['Let the glue dry under a heavy book. Pull the covers apart: the pages open like a fan.', K => {
              const V = K.view(0.9); zig(V, -24, 2, 6, 8, 20, 5, true);
              V.arrow([[-26, -14], [-31, -14]]); V.arrow([[26, -14], [31, -14]]); V.label('cover', -21, 16.6, small); V.label('cover', 26, 14.6, small);
            }]
          ], [
            ['Fold 4 sheets of paper in half, short edge to short edge. Crease each one hard.', K => {
              const V = K.view(0.9); sheetBox(V, -21, -14, 42, 28); V.line([[0, -16], [0, 16]], { w: 0.5, dash: [1.4, 1] });
              V.arrow([[18, -15.6], [0, -20.6], [-18, -15.6]]); V.label('4 times', 22, 17.4, small);
            }],
            ['Fold a piece of card the same size as the paper, for the cover. Slide the folded papers inside it, folds together.', K => {
              const V = K.view(0.9), y = 13;
              V.line([[-20, -12], [0, y], [20, -12]], { w: 1.6, c: DARK }); V.line([[-19.2, -12.4], [0, y - 0.9], [19.2, -12.4]], { w: 0.9, c: V.C.card });
              [0, 1, 2, 3].forEach(i => V.line([[-16 + i * 0.8, -14 - i * 0.3], [0, y - 2.6 - i * 1.3], [16 - i * 0.8, -14 - i * 0.3]], { w: 0.45 }));
              V.label('cover', 24, -4, small); V.line([[-17.6, -4.6], [-8.6, -6.6]], { w: 0.25 }); V.label('papers', -23, -4, small); V.label('seen from the end', 0, -17.6, small);
            }],
            ['Open the book at the middle. Mark 3 dots on the fold: the middle, and 2 cm in from each end.', K => {
              const V = K.view(0.85); spread(V, true);
              [[-16, -13], [16, 13]].forEach(([a, b]) => V.line([[5, a], [5, b]], { w: 0.3 })); V.line([[3.6, -16], [6.4, -16]], { w: 0.3 }); V.line([[3.6, 16], [6.4, 16]], { w: 0.3 });
              V.label('2 cm', 10.4, -12.2, small); V.label('2 cm', 10.4, 14.2, small); V.label('middle', 8.6, 0.8, small);
            }],
            ['An adult helps: lay the book open on an old magazine. Push a pushpin through each dot. Wiggle it until the needle fits the hole.', K => {
              const V = K.view(0.72, 0, 3); V.box(-30, -21, 60, 42, '#dcdcdc', { w: 0.45 }); spread(V, true, false); hole(V, 0, 0); hole(V, 0, 13);
              hold(V, 1.6, -15.6, -28, false, () => { V.pin(0.6, -18.6, 0, -13, { w: 0.7 }); V.area([[-0.6, -22], [2.2, -22.6], [2.6, -18.6], [-0.2, -18]], V.C.a, { w: 0.4 }); V.oval(1, -22.3, 1.4, 0.6, V.C.a); });
              V.label('adult', -11, -21.6, small); V.label('magazine', -36.4, 0, small);
            }],
            ['Cut string 3 times as long as the book. Tie it to the blunt needle\'s eye, or thread it through.', K => {
              const V = K.view(0.9); V.box(-28, -12, 13, 24, V.C.card, { w: 0.5 }); V.line([[-28, -12], [-28, 12]], { w: 0.9 });
              const s = [[-8, -12], [-8, 10], [-6.5, 12.4], [-5, 12.4], [-3.5, 10], [-3.5, -10], [-2, -12.4], [-0.5, -12.4], [1, -10], [1, 12]];
              toEye(V, s.concat([[4, 13.6], [8, 12]]), into([13, 7], [26, -6]), V.C.b, null, true);
              V.label('3 times', -2, -16.4, small); V.label('book', -21.5, 15.6, small);
            }],
            ['Start inside, at the middle hole. Push the needle out through it. Leave 8 cm of string inside.', K => {
              const V = K.view(0.85); spread(V, true); const n = into([16, -10], [0, 0]);
              toEye(V, [[-17, 9], [-9, 13], [2, 11], [12, 6], [19, -2], [19, -7.6]], n, V.C.b);
              V.label('8 cm', -19, 12.6, small); V.arrow([[11, -13.6], [4, -9.2]], { size: 2.2 });
            }],
            ['Outside: take the needle up to the top hole and push it back in.', K => {
              const V = K.view(0.85); spread(V, false); const n = into([13, -3], [0, -13]);
              toEye(V, [[0, 0], [4, 2.6], [9.6, 2.2], [13.4, 0.2]], n, V.C.b);
              V.arrow([[8, -12.6], [3, -15.6]], { size: 2.2 });
            }],
            ['Inside: go past the middle hole, where the end is. Push the needle out at the bottom hole.', K => {
              const V = K.view(0.85); spread(V, true); const n = into([13, 3], [0, 13]);
              toEye(V, [[0, -13], [3, -9], [8, -4], [12.6, 0.2]], n, V.C.b, [{ p: [[0, 0, 1], [-6, 3.4, 1], [-11, 9, 1]], c: V.C.a, w: 1, cut: [0, 1] }]);
              V.label('end', -14, 11.8, small);
            }],
            ['Outside: go back in at the middle hole. Go in beside the string, not through it.', K => {
              const V = K.view(0.85); spread(V, false); const n = into([13, 9], [0.9, 0.5]);
              toEye(V, [[0, 13], [4, 14.6], [9.6, 13.8], [13.2, 11.8]], n, V.C.b, [{ p: [[0, 0, 0], [0.4, -6.5, 0], [0, -13, 0]], c: V.C.a, w: 1 }]);
              V.label('beside it', -15, -3.4, small); V.arrow([[-8.6, -0.8], [-1.8, 0]], { size: 2 });
            }],
            ['Inside: put one end on each side of the long stitch. Tie a double knot over the stitch.', K => {
              const V = K.view(0.85); spread(V, true);
              scene(V, [{ p: [[0, -13, 0], [0.6, -6.5, 0], [0.6, 6.5, 0], [0, 13, 0]], c: V.C.a, w: 1 }, { p: [[0.6, 0, 1], [-5, 2.6, 1], [-9, 8, 1]], c: V.C.b, w: 1, cut: [0, 1] }, { p: [[0.6, 0, 1], [6, 2.6, 1], [10, 8, 1]], c: V.C.b, w: 1, cut: [0, 1] }]);
              knot(V, 0.6, 0, V.C.b); V.label('long stitch', -13, -4, small); V.label('knot', 8, -3.4, small);
            }],
            ['Cut the ends to 1 cm. Close the book and give it a title. It is ready to fill!', K => {
              const V = K.view(0.9); V.box(-12, -16, 24, 32, V.C.card, { w: 0.5 }); V.line([[-10.4, -16], [-10.4, 16]], { w: 0.35 });
              V.label('My book', 1, -8, { size: 3.4 }); V.circ(1, 4, 4, V.C.d, { w: 0.4 });
              for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; V.line([[1 + 5.4 * Math.cos(t), 4 + 5.4 * Math.sin(t)], [1 + 7.2 * Math.cos(t), 4 + 7.2 * Math.sin(t)]], { w: 0.45 }); }
            }],
            ['The fan book shows a story in pictures. The sewn booklet makes a diary or a notebook.', K => {
              const A = K.view(0.56, -14.6, 1); zig(A, -24, 0, 6, 8, 20, 5, true); A.label('accordion book', 0, 29.4, small);
              const V = K.view(0.9); V.box(6, -13, 19, 26, V.C.card, { w: 0.5 }); V.line([[7.6, -13], [7.6, 13]], { w: 0.35 });
              V.label('My book', 16.3, -6, small); [0, 2.4, 4.8].forEach(d => V.line([[10.6, 2 + d], [22, 2 + d]], { w: 0.3, c: PGREY }));
              V.label('sewn booklet', 15.5, 19.45, small);
            }]
          ]]
        });
      }

    })();
