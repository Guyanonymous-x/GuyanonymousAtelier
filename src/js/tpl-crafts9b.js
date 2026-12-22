    /**
     * LEARN A CRAFT: napkin and serviette folds (898). The flat pictures come from the folding engine of tpl-crafts8.js
     * (CRAFTS.fold). The napkin's coloured side is its good side; white is the back.
     */
    (() => {
      const { craft } = CRAFTS, { F, turnSign } = CRAFTS.fold;
      const GOOD = K => K.C.a === '#ffffff' ? '#cfcfcf' : K.C.a;
      const pale = hex => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(b => Math.round(((n >> b) & 255) * 0.45 + 255 * 0.55).toString(16).padStart(2, '0')).join(''); };
      // the layers that a fold moved get the properties in tag (a moved layer has a new M; a layer that stayed keeps its M)
      const moved = (before, after, tag) => { const s = new Set(before.L.map(l => l.M)); return Object.assign({}, after, { L: after.L.map(l => s.has(l.M) ? l : Object.assign({}, l, tag)) }); };
      // the same scale and place as F.draw, so that things under the paper can be drawn first
      const fit = (st, o) => { const [a, b] = F.box(st), k = o.k || Math.min((o.w || 36) / (b[0] - a[0]), (o.h || 32) / (b[1] - a[1])), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; return { k, m: q => [(o.x || 0) + (q[0] - cx) * k, (o.y || 0) + (q[1] - cy) * k] }; };

      // ---------------------------------------------------------------------------------------------------------------
      // ---- the cutlery pocket: folded in 4, three layers folded down in stripes, the sides folded behind ----
      // ---------------------------------------------------------------------------------------------------------------
      const pk = (() => {
        const s = {};
        s.sheet = F.sheet(1, 1, false);                                                                   // good side down
        s.half = F.fold(s.sheet, [0, 0.5], [1, 0.5], { side: [0.5, 1] });                                // bottom edge up to the top
        const q = F.fold(s.half, [0.5, 0], [0.5, 1], { side: [0.25, 0.25] });                            // left half onto the right
        s.q = Object.assign({}, q, { L: q.L.map((l, i, a) => Object.assign({}, l, { k: a.length - i })) }); // k: 1 is the top layer
        // layer k's loose corner (1, 0) down, d short of the diagonal. Its tip is tucked under the stripes already made.
        const flap = (st, k, d) => {
          const t = moved(st, F.fold(st, [0.5 + d, 0], [1, 0.5 - d], { side: [1, 0], only: l => l.k === k }), { f: true });
          const L = t.L.slice(), mv = L.pop(); L.splice(L.findIndex(l => l.k === k) + 1, 0, mv); return Object.assign({}, t, { L });
        };
        s.D = [0, 0.08, 0.16];
        s.f1 = flap(s.q, 1, s.D[0]); s.f2 = flap(s.f1, 2, s.D[1]); s.f3 = flap(s.f2, 3, s.D[2]);
        const behind = (st, x, sx) => moved(st, F.fold(st, [x, -1], [x, 2], { side: [sx, 0.25], mountain: true }), { back: true });
        s.done = behind(behind(s.f3, 0.6, 0.5), 0.9, 1);
        return s;
      })();
      const line = (d, t) => [[0.5 + d, 0], [1, 0.5 - d], t || 'v'];
      // a knife and a fork standing up out of the stripes: each is drawn just under the band of layer k
      const knife = (x, k) => ({ k, draw: (K, m) => {
        K.area([[x - 0.013, 0.05], [x + 0.013, 0.05], [x + 0.016, 0.42], [x - 0.016, 0.42]].map(m), K.C.metal, { w: 0.4 });
        K.area([[x - 0.016, 0.05], [x + 0.02, 0.05], [x + 0.022, -0.17], [x + 0.008, -0.25], [x - 0.016, -0.2]].map(m), K.C.metal, { w: 0.4 });
      } });
      const fork = (x, k) => ({ k, draw: (K, m) => {
        K.area([[x - 0.013, -0.07], [x + 0.013, -0.07], [x + 0.016, 0.4], [x - 0.016, 0.4]].map(m), K.C.metal, { w: 0.4 });
        K.area([[x - 0.012, -0.06], [x + 0.012, -0.06], [x + 0.03, -0.12], [x + 0.03, -0.14], [x - 0.03, -0.14], [x - 0.03, -0.12]].map(m), K.C.metal, { w: 0.4 });
        [-0.024, -0.008, 0.008, 0.024].forEach(dx => K.area([[x + dx - 0.006, -0.14], [x + dx + 0.006, -0.14], [x + dx + 0.005, -0.24], [x + dx - 0.005, -0.24]].map(m), K.C.metal, { w: 0.35 }));
      } });
      // draw a pocket state with things slid under the bands of some layers
      const pocket = (K, st, o, items) => {
        const at = {}; (items || []).forEach(it => { const j = st.L.findIndex(l => l.k === it.k && !l.back) - 1; (at[j] = at[j] || []).push(it); });
        return F.draw(K, st, Object.assign({}, o, { on: (l, w, m, li) => (at[li] || []).forEach(it => it.draw(K, m)) }));
      };

      // ---------------------------------------------------------------------------------------------------------------
      // ---- the water lily: corners to the middle twice, turn over, once more, then pull the points out from under ----
      // ---------------------------------------------------------------------------------------------------------------
      const toC = (st, C, pts) => pts.reduce((t, p) => { const h = [(p[0] + C[0]) / 2, (p[1] + C[1]) / 2], n = [p[1] - C[1], C[0] - p[0]]; return F.fold(t, [h[0] - n[0], h[1] - n[1]], [h[0] + n[0], h[1] + n[1]], { side: p }); }, st);
      const linesC = (C, pts) => pts.map(p => { const h = [(p[0] + C[0]) / 2, (p[1] + C[1]) / 2], n = [p[1] - C[1], C[0] - p[0]]; return [[h[0] - n[0], h[1] - n[1]], [h[0] + n[0], h[1] + n[1]], 'v']; });
      const arrowsC = (K, m, C, pts, b) => pts.forEach(p => F.arrow(K, m, [p[0] + (C[0] - p[0]) * 0.08, p[1] + (C[1] - p[1]) * 0.08], [p[0] + (C[0] - p[0]) * 0.86, p[1] + (C[1] - p[1]) * 0.86], b == null ? 0.1 : b));
      const ly = (() => {
        const s = {};
        s.C = [0.5, 0.5]; s.P1 = [[0, 0], [1, 0], [1, 1], [0, 1]]; s.P2 = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]];
        s.sq = F.sheet(1, 1, false);
        s.r1 = toC(s.sq, s.C, s.P1);
        s.r2 = toC(s.r1, s.C, s.P2);
        s.t = F.turn(s.r2);
        s.C3 = [-0.5, 0.5]; s.P3 = [[-0.75, 0.25], [-0.25, 0.25], [-0.25, 0.75], [-0.75, 0.75]];
        s.r3 = toC(s.t, s.C3, s.P3);
        return s;
      })();
      // a petal seen from above: from r0 to r0 + len out from c, at deg; its outside coloured, its cupped inside paler
      const petal = (K, c, deg, r0, len, wid) => {
        const a = deg * DEG, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]];
        const leaf = (r0, len, wid) => { const L = [], R = []; for (let i = 0; i <= 18; i++) { const t = i / 18, r = r0 + len * t, w = wid * Math.pow(Math.sin(Math.PI * Math.min(t, 0.999)), 0.75) * (1 - 0.3 * t * t);
          L.push([c[0] + u[0] * r + n[0] * w, c[1] + u[1] * r + n[1] * w]); R.unshift([c[0] + u[0] * r - n[0] * w, c[1] + u[1] * r - n[1] * w]); } return L.concat(R); };
        K.area(leaf(r0, len, wid), GOOD(K), { w: 0.45 });
        K.area(leaf(r0 + len * 0.1, len * 0.72, wid * 0.62), pale(GOOD(K)), { w: 0.25 });
      };
      // a small glass standing on the middle, seen from above
      const glass = (K, c, r) => { K.circ(c[0], c[1], r, '#eaf2f8', { w: 0.45 }); K.circ(c[0], c[1], r * 0.8, null, { w: 0.25, c: '#8aa0b0' }); };
      const LO = { x: 0, y: 0, h: 20.5 };
      const lilyAt = K => { const f = fit(ly.r3, LO); return { m: f.m, c: f.m(ly.C3), R: 0.25 * f.k }; };


      // ---------------------------------------------------------------------------------------------------------------
      // ---- the candle: a triangle, a cuff along its long edge, turned over and rolled up ----
      // ---------------------------------------------------------------------------------------------------------------
      const cd = (() => {
        const s = {}, c = 0.0625;                                                                         // the cuff: 2.5 cm of a 40 cm napkin
        s.c = c; s.sheet = F.sheet(1, 1, false);
        s.tri = F.rot(F.fold(s.sheet, [0, 0], [1, 1], { side: [0, 1] }), -45);                             // long folded edge on y = 0, the point up
        s.cuff = F.fold(s.tri, [-1, -c], [3, -c], { side: [0.7, -0.01] });
        s.back = F.turn(s.cuff);                                                                          // x from -1.414 to 0
        s.xr = -1.08;                                                                                     // rolled up to here
        s.roll = F.fold(s.back, [s.xr, -2], [s.xr, 2], { side: [s.xr - 0.05, -0.03], mountain: true });
        return s;
      })();
      // the candle standing on a plate: (x, y) the middle of its foot
      const CANDLE = (K, x, y, sz) => {
        const P = q => [x + q[0] * sz, y + q[1] * sz], g = GOOD(K);
        K.oval(x, y + 0.4 * sz, 1.25 * sz, 0.26 * sz, '#ffffff', { w: 0.45 }); K.oval(x, y + 0.4 * sz, 0.8 * sz, 0.15 * sz, null, { w: 0.25 });
        K.area([[-0.2, 0.4], [0.2, 0.4], [0.2, -1.05], [0.06, -1.55], [-0.2, -1.12]].map(P), g, { w: 0.45 });
        K.oval(x, y + 0.4 * sz, 0.2 * sz, 0.05 * sz, g, { w: 0.4 });
        [[0.12, -0.02], [-0.38, -0.5], [-0.86, -0.98]].forEach(([a, b]) => K.line([[-0.2, a], [0.2, b]].map(P), { w: 0.3 }));
        K.area([[-0.215, 0.12], [0.215, 0.12], [0.215, 0.4], [-0.215, 0.4]].map(P), K.shade(g, 0.85), { w: 0.4 });
        return P;
      };

      // ---------------------------------------------------------------------------------------------------------------
      // ---- the fan: folded in half, pleated, folded in half again, a stand folded from the flat end ----
      // ---------------------------------------------------------------------------------------------------------------
      const fn = (() => { const s = {}; s.half = F.fold(F.sheet(1, 1, false), [0, 0.5], [1, 0.5], { side: [0.5, 1] }); s.p = 0.0625; s.tail = 0.25; return s; })();
      const pleatLines = () => { const L = []; for (let i = 1; 1 - i * fn.p > fn.tail - 1e-6; i++) L.push([[1 - i * fn.p, -1], [1 - i * fn.p, 2], i % 2 ? 'v' : 'm']); return L; };
      // the pleated napkin: the flat end, then the stack of pleats. (x, y): the top left; k: picture units per napkin unit; h: its height
      const pleated = (K, x, y, k, h) => {
        const g = GOOD(K), w = fn.tail * k, d = fn.p * k;
        K.area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], g, { w: 0.45 });
        for (let i = 5; i >= 0; i--) K.area([[x + w + i * 0.5, y - i * 0.3], [x + w + d + i * 0.5, y - i * 0.3], [x + w + d + i * 0.5, y + h - i * 0.3], [x + w + i * 0.5, y + h - i * 0.3]], i % 2 ? K.shade(g, 0.86) : g, { w: 0.4 });
        return [x + w, y];
      };
      // the fan standing up, seen from the front: the pleats spread out from the foot at (x, y)
      const FAN = (K, x, y, R) => {
        const g = GOOD(K), n = 12, pt = (a, r) => [x + r * Math.cos(a * DEG), y + r * Math.sin(a * DEG)];
        K.area([[x + 1, y], [x + R * 0.5, y], [x + 2, y - R * 0.45]], K.shade(g, 0.78), { w: 0.4 });       // the stand behind
        for (let i = 0; i < n; i++) { const a0 = -165 + 150 * i / n, a1 = -165 + 150 * (i + 1) / n;
          K.area([[x, y], pt(a0, i % 2 ? R * 0.93 : R), pt(a1, i % 2 ? R : R * 0.93)], i % 2 ? K.shade(g, 0.84) : g, { w: 0.4 }); }
        K.area([[x - 2.2, y - 3], [x + 2.2, y - 3], [x + 2.6, y + 0.6], [x - 2.6, y + 0.6]], g, { w: 0.4 });
        K.line([[x - R * 1.15, y + 0.7], [x + R * 1.15, y + 0.7]], { w: 0.5 });
      };


      // ---------------------------------------------------------------------------------------------------------------
      // ---- 839 the pop-up card: a step, and a talking mouth ----
      // ---------------------------------------------------------------------------------------------------------------
      const INSIDE = '#ffffff', HOLE = '#d4dbe1';
      // the card open at a right angle, seen from the front and a little above: the back half stands up, the front half
      // lies on the table. y: from the front edge (0) to the fold (D); z: up. o.c: the step (0 for none); o.outer: the
      // second card glued round it; o.pic(K, pr, D - c): a picture on the step's front
      const POP = (K, o) => {
        o = o || {}; const S = o.s || 30, X0 = o.x || 0, Y0 = o.y || 15, D = 0.8, W = 0.6, x1 = -0.17, x2 = 0.17, c = o.c == null ? 0.3 : o.c;
        const pr = (x, y, z) => [X0 + S * (x + 0.3 * y), Y0 - S * (z + 0.4 * y)], P = a => a.map(q => pr(q[0], q[1], q[2]));
        if (o.outer) { const W2 = W + 0.07, e = 0.08;
          K.area(P([[-W2, D, 0], [W2, D, 0], [W2, D, D + e], [-W2, D, D + e]]), GOOD(K), { w: 0.45 });
          K.area(P([[-W2, -e, 0], [W2, -e, 0], [W2, D, 0], [-W2, D, 0]]), GOOD(K), { w: 0.45 }); }
        K.area(P([[-W, D, 0], [W, D, 0], [W, D, D], [-W, D, D]]), INSIDE, { w: 0.45 });                     // the back half
        if (c) K.area(P([[x1, D, 0], [x2, D, 0], [x2, D, c], [x1, D, c]]), o.outer ? GOOD(K) : HOLE, { w: 0.35 });
        K.area(P([[-W, 0, 0], [W, 0, 0], [W, D, 0], [-W, D, 0]]), INSIDE, { w: 0.45 });                     // the front half
        if (c) { K.area(P([[x1, D - c, 0], [x2, D - c, 0], [x2, D, 0], [x1, D, 0]]), o.outer ? GOOD(K) : HOLE, { w: 0.35 });
          K.area(P([[x1, D - c, c], [x2, D - c, c], [x2, D, c], [x1, D, c]]), K.shade(INSIDE, 0.93), { w: 0.4 });   // the step's top
          K.area(P([[x1, D - c, 0], [x2, D - c, 0], [x2, D - c, c], [x1, D - c, c]]), INSIDE, { w: 0.4 }); }      // and its front
        (c ? [[-W, x1 - 0.3 * c], [x2, W]] : [[-W, W]]).forEach(q => K.line(P([[q[0], D, 0], [q[1], D, 0]]), { w: 0.3 }));     // the card's fold: not across the step
        if (o.pic) o.pic(K, pr, D - c);
        return pr;
      };
      // a birthday cake, glued to the step's front at depth y
      const cake = (K, pr, y) => {
        const P = a => a.map(q => pr(q[0], y, q[1]));
        K.area(P([[-0.14, 0.01], [0.14, 0.01], [0.14, 0.2], [-0.14, 0.2]]), K.C.b, { w: 0.4 });
        K.area(P([[-0.15, 0.17], [0.15, 0.17], [0.15, 0.22], [-0.15, 0.22]]), '#ffffff', { w: 0.35 });
        K.area(P([[-0.012, 0.22], [0.012, 0.22], [0.012, 0.33], [-0.012, 0.33]]), K.C.c, { w: 0.3 });
        const f = pr(0, y, 0.36); K.oval(f[0], f[1], 0.6, 1.1, K.C.d, { w: 0.3 });
      };
      // the card folded shut, the fold along the bottom: w x h about (x, y)
      const shut = (K, x, y, w, h, fill) => { K.area([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], fill || INSIDE, { w: 0.45 }); K.line([[x - w / 2, y + h / 2], [x + w / 2, y + h / 2]], { w: 1 }); };
      const dash = (K, a, b) => { K.line([a, b], { w: 1.3, c: '#ffffff' }); K.line([a, b], { w: 0.55, dash: [1.8, 1.1] }); };
      const cut = (K, a, b) => K.line([a, b], { w: 0.75, c: K.C.red });


      // ---------------------------------------------------------------------------------------------------------------
      // ---- 840 quick paper toys: a helicopter, a paper chain, a chain of paper dolls, a lantern ----
      // ---------------------------------------------------------------------------------------------------------------
      const rect = (K, x0, y0, x1, y1, fill, w) => K.area([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, { w: w || 0.45 });
      // the helicopter strip, 5 x 20 cm, u picture units to a cm, its top left at (x, y). st: 0 marked, 1 cut, 2 stem folded, 3 clipped
      const HELI = (K, x, y, u, st) => {
        const g = GOOD(K), P = (a, b) => [x + a * u, y + b * u];
        if (st < 2) {
          K.area([P(0, 0), P(2.5, 0), P(2.5, 8), P(5, 8), P(5, 0), P(5, 20), P(0, 20)].slice(0, 0).concat([P(0, 0), P(5, 0), P(5, 20), P(0, 20)]), g, { w: 0.45 });
          const C = st ? (a, b) => K.line([a, b], { w: 0.9, c: '#ffffff' }) : (a, b) => cut(K, a, b);
          C(P(2.5, 0), P(2.5, 8)); C(P(0, 10), P(1.5, 10)); C(P(5, 10), P(3.5, 10));
          if (st) { K.line([P(2.5, 0), P(2.5, 8)], { w: 0.3 }); K.line([P(0, 10), P(1.5, 10)], { w: 0.3 }); K.line([P(5, 10), P(3.5, 10)], { w: 0.3 }); }
          dash(K, P(-0.4, 8), P(5.4, 8)); dash(K, P(1.5, 10), P(1.5, 20.4)); dash(K, P(3.5, 10), P(3.5, 20.4));
        } else {
          const e = st === 3 ? 18 : 20;      // the bottom 2 cm folded up
          K.area([P(0, 0), P(5, 0), P(5, 10), P(3.5, 10), P(3.5, e), P(1.5, e), P(1.5, 10), P(0, 10)], g, { w: 0.45 });
          K.line([P(2.5, 0), P(2.5, 8)], { w: 0.35 }); dash(K, P(-0.4, 8), P(5.4, 8));
          rect(K, P(1.5, 10)[0], P(1.5, 10)[1], P(2.9, e)[0], P(2.9, e)[1], K.shade(g, 0.88), 0.35); rect(K, P(2.1, 10)[0], P(2.1, 10)[1], P(3.5, e)[0], P(3.5, e)[1], K.shade(g, 0.8), 0.35);
          if (st === 3) { rect(K, P(1.5, 16)[0], P(1.5, 16)[1], P(3.5, 18)[0], P(3.5, 18)[1], K.shade(g, 0.94), 0.45); const a = P(1.9, 15.4), b = P(3.1, 18.5); K.line([[a[0], b[1]], [a[0], a[1]], [b[0], a[1]], [b[0], b[1] - 0.6 * u], [a[0] + 0.5 * u, b[1] - 0.6 * u], [a[0] + 0.5 * u, a[1] + 0.8 * u]], { w: 0.6, c: '#555555' }); }
        }
        return P;
      };
      // the helicopter ready to fly, seen from the front: (x, y) the top of its stem
      const FLY = (K, x, y, sz) => {
        const g = GOOD(K), P = q => [x + q[0] * sz, y + q[1] * sz];
        K.area([[0.1, -0.05], [1.05, -0.32], [1.05, -0.12], [0.1, 0.12]].map(P), K.shade(g, 0.8), { w: 0.45 });        // away from you
        K.area([[-0.15, 0.24], [0.15, 0.24], [0.15, 1.1], [-0.15, 1.1]].map(P), g, { w: 0.45 });                       // the stem
        K.line([[-0.15, 0.9], [-0.15, 1.12], [0.15, 1.12], [0.15, 0.92]].map(P), { w: 0.55, c: '#555555' });
        K.area([[-0.1, -0.05], [-1.1, 0.0], [-1.1, 0.4], [-0.1, 0.24], [0.1, 0.24], [0.1, 0.12], [-0.1, 0.12]].map(P), g, { w: 0.45 });  // toward you
        return P;
      };
      // a loop of paper chain: centre, radii, colour; seen front on
      const ring = (K, cx, cy, rx, ry, c, from, to) => { const p = []; for (let a = from == null ? 0 : from; a <= (to == null ? 360 : to) + 1e-6; a += 10) p.push([cx + rx * Math.cos(a * DEG), cy + ry * Math.sin(a * DEG)]);
        K.line(p, { w: 3.1, c: '#333333' }); K.line(p, { w: 2.3, c }); };
      // a paper doll, w wide (hand to hand), about (x, y); outline only when fill is null
      const DOLL = (K, x, y, w, fill, o) => {
        o = o || {}; const k = w / 16, P = a => a.map(q => [x + q[0] * k, y + q[1] * k]), f = fill || '#ffffff', st = { w: fill ? 0.4 : 0.35, c: fill ? '#333333' : '#777777' };
        K.area(P([[-8, -3.6], [8, -3.6], [8, -1.4], [-8, -1.4]]), f, st);
        K.area(P([[-2.6, -4.2], [2.6, -4.2], [5, 6], [-5, 6]]), f, st);
        K.area(P([[-3, 6], [-1, 6], [-1, 11.5], [-3.4, 11.5]]), f, st); K.area(P([[1, 6], [3, 6], [3.4, 11.5], [1, 11.5]]), f, st);
        const h = P([[0, -7.6]])[0]; K.circ(h[0], h[1], 3.2 * k, f, st);
        if (fill && o.face) { K.circ(h[0] - 1 * k, h[1] - 0.4 * k, 0.35 * k, '#333333', { w: 0.1 }); K.circ(h[0] + 1 * k, h[1] - 0.4 * k, 0.35 * k, '#333333', { w: 0.1 }); }
      };

      craft(898, 'learn-napkins', 'Napkin and serviette folds', 'Two pages of pictures: fold a napkin or a paper serviette into a cutlery pocket, a water lily, a candle and a fan.', {
        subs: ['The coloured side is the good side. Both folds lie flat, and work with cloth napkins or paper serviettes.', 'Two folds that stand up on the plate.'],
        need: [['cloth', 'A square napkin, about 40 cm across, or a big paper serviette'], ['fork', 'A knife and a fork, for the pocket'], ['ring', 'A small glass, for the water lily']],
        home: ['A paper serviette comes folded in 4: open it out flat first.', 'No napkin? A clean tea towel or a square scarf works too.', 'Wash your hands first: people will eat with these.', 'Standing folds need a stiff napkin. An adult irons a cloth one, with a little spray starch.'],
        make: ['Set a table for your family: a pocket at every place.', 'A party table: a water lily with a treat in it on every plate.', 'A winter dinner: a candle on every plate, in the same colour.'],
        wrong: ['The stripes are not even? Unfold that layer and fold it again, a finger\'s width short of the last.', 'The lily\'s middle comes undone? Keep the glass pressed down until all 8 points are out.', 'The paper tears? Pull the points out a little at a time.', 'The candle leans? Unroll it and roll again, keeping the bottom edge level.', 'The fan falls over? Pleat it tighter, and push the stand further behind the pleats.'],
        pages: [[
          ['Cutlery pocket. Fold the napkin in half, bottom to top. Then fold it in half again, left to right.', K => {
            const a = F.draw(K, pk.sheet, { x: -19, y: 0, h: 18 }); F.foldLine(K, pk.sheet, a, [0, 0.5], [1, 0.5], 'v'); F.arrow(K, a, [0.3, 0.97], [0.3, 0.05], 0.15);
            K.arrow([[-8, 0], [-4, 0]], { size: 2.2 });
            const m = F.draw(K, pk.half, { x: 12, y: 2, w: 32, next: [[0.5, -1], [0.5, 2], 'v'] }); F.arrow(K, m, [0.06, 0.25], [0.94, 0.25], -0.15);
          }],
          ['The 4 loose corners are at the top right. Fold the top layer\'s corner down to the opposite corner.', K => {
            const m = F.draw(K, pk.q, { x: 0, y: 1, h: 30, next: line(pk.D[0]) }); F.arrow(K, m, [0.985, 0.015], [0.53, 0.47], 0.12);
            const c = m([1, 0]); K.label('4 loose corners', c[0] - 4, c[1] - 2.6, { size: 2.4 });
          }],
          ['Fold the next layer\'s corner down too, but stop 2 cm short. Tuck its tip under the first fold.', K => {
            const m = F.draw(K, pk.f1, { x: 0, y: 1, h: 30, next: line(pk.D[1]) }); F.arrow(K, m, [0.985, 0.015], [0.6, 0.4], 0.12);
          }],
          ['Fold the third layer the same way, 2 cm shorter again. Now there are 3 stripes.', K => {
            const m = F.draw(K, pk.f2, { x: 0, y: 1, h: 30, next: line(pk.D[2]) }); F.arrow(K, m, [0.985, 0.015], [0.67, 0.33], 0.12);
          }],
          ['Fold the left side and the right side behind, so that the pocket is a long rectangle.', K => {
            const m = F.draw(K, pk.f3, { x: 0, y: 1, h: 30, next: [[[0.6, -1], [0.6, 2], 'm'], [[0.9, -1], [0.9, 2], 'm']] });
            const L = m([0.5, 0.25]), R = m([1, 0.25]);
            K.arrow([[L[0] + 4.4, L[1] - 3], [L[0] - 1, L[1] - 4.6], [L[0] - 3.6, L[1] + 1]]); K.arrow([[R[0] - 2.6, R[1] - 3], [R[0] + 2, R[1] - 4.6], [R[0] + 3.6, R[1] + 1]]);
            K.label('behind', L[0] - 7, L[1] - 3, { size: 2.4 }); K.label('behind', R[0] + 7, R[1] - 3, { size: 2.4 });
          }],
          ['Slide a knife and a fork into the stripes. Lay the pocket on each plate.', K => {
            pocket(K, pk.done, { x: 0, y: 5, h: 26 }, [fork(0.7, 2), knife(0.82, 1)]);
          }],
          ['Water lily. Lay the napkin good side down. Fold all 4 corners to the middle.', K => {
            const m = F.draw(K, ly.sq, { x: 0, y: 0, h: 32, next: linesC(ly.C, ly.P1) }); arrowsC(K, m, ly.C, ly.P1);
          }],
          ['Fold the 4 new corners to the middle again.', K => {
            const m = F.draw(K, ly.r1, { x: 0, y: 0, h: 32, next: linesC(ly.C, ly.P2) }); arrowsC(K, m, ly.C, ly.P2);
          }],
          ['Turn it over, and hold it together. Fold the 4 corners to the middle once more.', K => {
            const m = F.draw(K, ly.t, { x: 6, y: 0, h: 30, next: linesC(ly.C3, ly.P3) }); arrowsC(K, m, ly.C3, ly.P3);
            turnSign(K, -21, -6);
          }],
          ['Stand a small glass on the middle. Reach under a corner, find the loose point, and pull it up round the corner.', K => {
            const { c, R } = lilyAt(K); F.draw(K, ly.r3, LO); glass(K, c, R * 0.45);
            petal(K, c, -90, R * 0.72, R * 0.95, R * 0.5);
            K.arrow([[c[0] + R * 0.5, c[1] - R * 0.62], [c[0] + R * 0.78, c[1] - R * 1.2], [c[0] + R * 0.42, c[1] - R * 1.62]]);
            K.label('glass', c[0] + R * 1.25, c[1] + R * 0.95, { size: 2.4 }); K.line([[c[0] + R * 0.95, c[1] + R * 0.78], [c[0] + R * 0.38, c[1] + R * 0.28]], { w: 0.3 });
          }],
          ['Do the same at all 4 corners. Then pull up the 4 points that lie between them.', K => {
            const { c, R } = lilyAt(K); F.draw(K, ly.r3, LO); [-90, 0, 90, 180].forEach(d => petal(K, c, d, R * 0.72, R * 0.95, R * 0.5));
            petal(K, c, -45, R * 0.55, R * 0.8, R * 0.42); glass(K, c, R * 0.45);
            K.arrow([[c[0] + R * 0.95, c[1] - R * 0.35], [c[0] + R * 1.35, c[1] - R * 0.75], [c[0] + R * 1.25, c[1] - R * 1.25]]);
          }],
          ['Lift the glass away. Put a bread roll, a muffin or a treat in the middle.', K => {
            const f = fit(ly.r3, LO), c = f.m(ly.C3), R = 0.25 * f.k;
            [-45, 45, 135, 225].forEach(d => petal(K, c, d, R * 0.55, R * 0.8, R * 0.42));
            F.draw(K, ly.r3, LO); [-90, 0, 90, 180].forEach(d => petal(K, c, d, R * 0.72, R * 0.95, R * 0.5));
            K.oval(c[0], c[1], R * 0.62, R * 0.46, K.C.wood, { w: 0.45 }); K.line([[c[0] - R * 0.3, c[1] - R * 0.12], [c[0] + R * 0.3, c[1] - R * 0.12]], { w: 0.3 });
          }]
        ], [
          ['Candle. Lay the napkin good side down. Fold it corner to corner into a triangle.', K => {
            const m = F.draw(K, cd.sheet, { x: 0, y: 0, h: 32, next: [[0, 0], [1, 1], 'v'] }); F.arrow(K, m, [0.06, 0.94], [0.92, 0.08], 0.12);
          }],
          ['Turn it so that the long folded edge is at the bottom. Fold that edge up 2.5 cm: a cuff.', K => {
            const m = F.draw(K, cd.tri, { x: 0, y: -2, w: 50, next: [[-1, -cd.c], [3, -cd.c], 'v'] }); const e = m([0.95, 0]); K.arrow([[e[0], e[1] + 6], [e[0] + 2.2, e[1] + 1], [e[0], e[1] - 5]]); K.label('2.5 cm', e[0] + 8, e[1] + 5.2, { size: 2.4 });
            const a = m([0.15, 0]); K.label('folded edge', a[0] + 1, a[1] + 4.4, { size: 2.4 });
          }],
          ['Turn it over, so that the cuff is behind.', K => {
            F.draw(K, cd.back, { x: 6, y: 0, w: 44 }); turnSign(K, -21, -10);
          }],
          ['Roll it up tightly from one end. Keep the bottom edge level as you roll.', K => {
            const o = { x: 4, y: 0, w: 42 }, f = fit(cd.back, o); F.draw(K, cd.roll, { x: o.x, y: o.y, k: f.k, w: 42 });
            const top = -(cd.xr + 1.414), a = f.m([cd.xr - 0.12, top]), b = f.m([cd.xr, -cd.c]), g = GOOD(K);
            K.area([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], g, { w: 0.45 }); K.oval((a[0] + b[0]) / 2, a[1], (b[0] - a[0]) / 2, 0.9, K.shade(g, 0.8), { w: 0.4 });
            K.arrow([[a[0] - 1, a[1] - 2.4], [b[0] + 3, a[1] - 5], [b[0] + 8, a[1] - 2]]);
          }],
          ['Tuck the last corner into the cuff. Stand the candle up on a plate.', K => {
            CANDLE(K, 0, 9, 17);
          }],
          ['Fan. Fold the napkin in half, bottom to top. Fold pleats 2.5 cm wide from the right end: forward, back, forward.', K => {
            const m = F.draw(K, fn.half, { x: 0, y: -5, w: 48, next: pleatLines() });
            const zz = []; for (let i = 0; i <= 12; i++) zz.push(m([1 - i * fn.p, 0]).map((v, j) => j ? 11 + (i % 2 ? 2 : 0) : v));
            K.line(zz, { w: 0.6, c: GOOD(K) === '#cfcfcf' ? '#555555' : GOOD(K) }); K.label('from the side', zz[12][0] - 9, 12, { size: 2.4 });
          }],
          ['Stop 10 cm from the left end. Turn it so that the pleats are underneath. Fold it in half, bottom to top.', K => {
            const k = 56, h = 0.5 * k, c = pleated(K, -10, -h / 2 + 1, k, h);
            K.line([[-12, 1], [c[0] + 8, 1]], { w: 1.3, c: '#ffffff' }); K.line([[-12, 1], [c[0] + 8, 1]], { w: 0.55, dash: [1.8, 1.1] });
            K.arrow([[-6, 1 + h / 2 - 2.6], [-10.6, 6], [-6, -h / 2 + 2.6]]);
            K.label('pleats', c[0] + 10, -h / 2 + 3, { size: 2.4 });
          }],
          ['Fold the top corner of the flat end down, and tuck it in behind the pleats.', K => {
            const k = 56, h = 0.25 * k, x = -12, y = -h / 2, c = pleated(K, x, y, k, h);
            K.line([[x - 1.2, y + h + 1.2], [c[0] + 1.2, y - 1.2]], { w: 1.3, c: '#ffffff' }); K.line([[x - 1.2, y + h + 1.2], [c[0] + 1.2, y - 1.2]], { w: 0.55, dash: [1.8, 1.1] });
            K.arrow([[x + 1, y + 1], [x + 3, y + h - 1], [c[0] - 1.2, y + h - 1.2]]);
            K.label('open edges', x + 7, y - 2.6, { size: 2.4 }); K.label('fold', x + 7, y + h + 3.6, { size: 2.4 });
          }],
          ['Stand it up and let go. The pleats open into a fan, and the flat end holds it up.', K => {
            FAN(K, 0, 13, 22);
          }]
        ]]
      });

      craft(899, 'learn-pop-up-card', 'Pop-up cards', 'One page of pictures: make a card with a step that pops up when it opens, and a card with a mouth that talks.', {
        subs: ['Two cuts make a step that pops up. One cut makes a mouth that opens and shuts.'],
        need: [['card', 'Thin card, such as a cereal box, and paper'], ['scissors', 'Scissors'], ['ruler', 'A ruler'], ['pencil', 'A pencil and felt pens'], ['tape', 'A glue stick, or tape']],
        home: ['The inside card can be printer paper. The outside card should be stiffer.', 'Cereal box card: glue white paper on its grey side.', 'The talking card can have a second card behind it too. Keep the glue away from the mouth.'],
        make: ['A birthday card with a cake on the step.', 'Two or three steps side by side, each a different height.', 'A talking frog, bird or crocodile round the mouth.'],
        wrong: ['The step is crooked? The 2 cuts are not the same length. Measure them again.', 'The picture shows when the card is shut? Glue it lower down, or make it smaller.', 'The mouth will not shut flat? Crease the triangles harder, both ways.'],
        pages: [[
          ['Fold a sheet of paper in half, short edge to short edge. Crease the fold hard.', K => {
            const st = F.sheet(1, 1.3, false), m = F.draw(K, st, { x: 0, y: 0, h: 34, next: [[0, 0.65], [1, 0.65], 'v'] }); F.arrow(K, m, [0.3, 0.03], [0.3, 1.27], 0.15);
          }],
          ['With the fold at the bottom, cut 2 lines 3 cm long up from the fold, 4 cm apart.', K => {
            shut(K, 0, -2, 44, 28); const yb = 12, c = 10, a = 7;
            cut(K, [-a, yb], [-a, yb - c]); cut(K, [a, yb], [a, yb - c]); K.scissors(-a, yb + 6, -90, 0.6);
            K.label('fold', -15, yb + 3.6, { size: 2.4 }); K.label('3 cm', a + 5, yb - c / 2, { size: 2.4 }); K.line([[-a, yb - c - 2], [a, yb - c - 2]], { w: 0.3 }); K.label('4 cm', 0, yb - c - 3.6, { size: 2.4 });
          }],
          ['Fold the strip between the cuts up, along the ends of the cuts. Crease it hard, then fold it back down.', K => {
            shut(K, 0, -2, 44, 28); const yb = 12, c = 10, a = 7;
            K.area([[-a, yb - c], [a, yb - c], [a, yb], [-a, yb]], HOLE, { w: 0.3 }); K.area([[-a, yb - 2 * c], [a, yb - 2 * c], [a, yb - c], [-a, yb - c]], K.shade(INSIDE, 0.9), { w: 0.4 });
            cut(K, [-a, yb], [-a, yb - c]); cut(K, [a, yb], [a, yb - c]); K.line([[-a, yb - c], [a, yb - c]], { w: 0.4 });
            K.arrow([[a + 2, yb - 1], [a + 7, yb - c], [a + 2, yb - 2 * c + 1]]); K.arrow([[-a - 2, yb - 2 * c + 1], [-a - 7, yb - c], [-a - 2, yb - 1]]);
            K.label('up', a + 10, yb - c, { size: 2.4 }); K.label('down', -a - 11, yb - c, { size: 2.4 });
          }],
          ['Open the card halfway. Push the strip through to the inside, so it stands up as a step.', K => {
            const pr = POP(K, { x: -2, y: 15 }); K.line([pr(0, 1.36, 0.3), pr(0, 0.86, 0.3)], { w: 0.9, dash: [1.4, 1], c: K.C.arrow }); K.arrow([pr(0, 0.84, 0.3), pr(0, 0.56, 0.3)], { size: 2.2 }); const q = pr(0, 1.36, 0.3); K.label('from behind', q[0], q[1] - 1.6, { size: 2.4 });
            const t = pr(-0.17, 0.5, 0.3); K.label('step', t[0] - 6, t[1] - 1, { size: 2.4 });
          }],
          ['Draw a picture and cut it out. Glue it to the front of the step. Shut the card: the picture must hide inside.', K => {
            POP(K, { x: -2, y: 15, pic: cake });
          }],
          ['Glue it inside a second, stiffer card to hide the holes. No glue on the step! Write your message.', K => {
            const pr = POP(K, { x: -2, y: 15, outer: true, pic: cake });
            [0.12, 0.22, 0.32].forEach(z => { const a = pr(-0.5, 0.06, 0), b = pr(-0.5, 0.06 + z, 0); K.line([[a[0] + 2, b[1]], [a[0] + 11, b[1] - 0.2]], { w: 0.35, c: '#555555' }); });
          }],
          ['Talking mouth: fold a new card in half. Cut 4 cm up from the middle of the fold.', K => {
            shut(K, 0, -2, 44, 28); cut(K, [0, 12], [0, 0]); K.scissors(0, 18, -90, 0.6); K.label('4 cm', 5, 6, { size: 2.4 }); K.label('fold', -15, 15.6, { size: 2.4 });
          }],
          ['Fold the 2 corners beside the cut back as triangles. Crease them hard, then open them out again.', K => {
            shut(K, 0, -2, 44, 28); const yb = 12, c = 12;
            K.area([[0, yb], [0, yb - c], [-c, yb]], HOLE, { w: 0.3 }); K.area([[0, yb], [0, yb - c], [c, yb]], HOLE, { w: 0.3 });
            K.area([[0, yb - c], [-c, yb - c], [-c, yb]], K.shade(INSIDE, 0.9), { w: 0.4 }); K.area([[0, yb - c], [c, yb - c], [c, yb]], K.shade(INSIDE, 0.9), { w: 0.4 });
            cut(K, [0, yb], [0, yb - c]); K.arrow([[-3.6, yb - 1.6], [-c * 0.5 - 1, yb - c * 0.45], [-c + 2, yb - c + 1.6]]); K.arrow([[3.6, yb - 1.6], [c * 0.5 + 1, yb - c * 0.45], [c - 2, yb - c + 1.6]]);
          }],
          ['Open it. Turn it so that the fold stands up. Push both triangles to the inside. Draw eyes. Shut and open it: it talks!', K => {
            // the card of steps 7 and 8 opened like a book and turned: the fold runs up and down, the cut lies across it
            const W = 18.5, top = -20, bot = 9, my = -3, m = 8;
            K.area([[-W, top], [0, top], [0, bot], [-W, bot]], INSIDE, { w: 0.45 }); K.area([[0, top], [W, top], [W, bot], [0, bot]], K.shade(INSIDE, 0.93), { w: 0.45 });
            K.area([[-m, my], [0, my - 3], [m, my], [0, my + 3]], '#7a3b3b', { w: 0.45 }); K.oval(0, my + 1, 2.6, 1.1, '#e58a8a', { w: 0.3 });
            [-1, 1].forEach(g => { K.area([[-m, my], [0, my + g * m], [0, my + g * 2.4]], K.shade(INSIDE, 0.9), { w: 0.4 }); K.area([[m, my], [0, my + g * m], [0, my + g * 2.4]], K.shade(INSIDE, 0.8), { w: 0.4 }); });
            [-9.5, 9.5].forEach(x => { K.circ(x, my - 9.6, 3, '#ffffff', { w: 0.45 }); K.circ(x + 0.4, my - 9.2, 1.3, '#333333', { w: 0.2 }); });
            K.label('fold', 4, bot - 1.2, { size: 2.4 });
            K.arrow([[-W + 1, bot + 2.4], [-12, bot + 5.4], [-6, bot + 4]]); K.arrow([[W - 1, bot + 2.4], [12, bot + 5.4], [6, bot + 4]]); K.label('open and shut', 0, bot + 9.4, { size: 2.4 });
          }]
        ]]
      });

      craft(900, 'learn-paper-toys', 'Quick paper toys', 'Two pages of pictures: a paper helicopter, a paper chain, a chain of paper dolls and a paper lantern, each from scrap paper.', {
        subs: ['Scrap paper, scissors and tape. Dashed lines are folds; solid lines are cuts.', 'Two more to cut and fold. A dash-dot line folds away from you.'],
        need: [['paper', 'Paper: scrap paper, old magazines or wrapping paper'], ['scissors', 'Scissors'], ['ruler', 'A ruler and a pencil'], ['clips', 'A paper clip'], ['tape', 'Tape or a glue stick']],
        home: ['No paper clip? Fold the bottom of the stem up twice more, or add a piece of tape.', 'Thick paper is hard to cut in layers: use thin paper for the dolls.', 'Lantern: use a battery light inside it, never a candle.'],
        make: ['Hold a helicopter race: whose lands last?', 'A paper chain across the classroom, one loop for each day until a holiday.', 'A lantern for each person, in a row on a string.'],
        wrong: ['The helicopter does not spin? One blade must go toward you and one away.', 'The dolls come apart? The hands were cut at the edges. Leave them joined.', 'The lantern has a fringe, not slits? The cuts must start at the fold, not the open edge.'],
        pages: [[
          ['Helicopter: cut a strip of paper 5 cm wide and 20 cm long. Draw these lines on it.', K => {
            const P = HELI(K, -4.5, -18, 1.8, 0); K.label('5 cm', 0, -20.2, { size: 2.4 }); K.line([[-7.4, -18], [-7.4, 18]], { w: 0.3 }); K.label('20 cm', -12.6, 6, { size: 2.4 });
            const a = P(5, 4); K.label('cut', a[0] + 5, a[1], { size: 2.4 }); const b = P(5, 8); K.label('fold', b[0] + 5.4, b[1], { size: 2.4 }); const d = P(5, 10); K.label('cut', d[0] + 5, d[1] + 1.6, { size: 2.4 });
          }],
          ['Cut down the middle at the top, 8 cm. Cut in 1.5 cm from each side, 2 cm below that.', K => {
            const P = HELI(K, -4.5, -18, 1.8, 1); const a = P(5, 10); K.scissors(a[0] + 5, a[1], 180, 0.55);
          }],
          ['Fold the 2 sides of the bottom part in, one over the other. This is the stem.', K => {
            const P = HELI(K, -4.5, -18, 1.8, 1), a = P(0, 15), b = P(5, 15);
            K.arrow([[a[0] - 1, a[1] - 3], [a[0] - 4, a[1] + 1], [a[0] + 3, a[1] + 4]]); K.arrow([[b[0] + 1, b[1] - 3], [b[0] + 4, b[1] + 1], [b[0] - 3, b[1] + 4]]);
          }],
          ['Fold the bottom of the stem up 2 cm, and put the paper clip on it to hold it.', K => {
            const P = HELI(K, -4.5, -18, 1.8, 3), a = P(3.8, 17); K.label('paper clip', a[0] + 9, a[1], { size: 2.4 }); K.label('2 cm', P(0, 17)[0] - 2.6, a[1] + 0.8, { size: 2.4 }); K.arrow([[P(1, 19.4)[0], P(1, 19.4)[1]], [P(0.2, 18)[0], P(0.2, 18)[1]], [P(1, 16.4)[0], P(1, 16.4)[1]]], { size: 1.8 });
          }],
          ['Fold one blade toward you and the other blade away from you.', K => {
            FLY(K, 0, -4, 16); K.label('toward you', -13, 8.6, { size: 2.4 }); K.label('away', 14, -11, { size: 2.4 });
          }],
          ['Hold it up high by the stem and let go. It spins as it falls, like a maple key.', K => {
            FLY(K, 0, -8, 11); const p = []; for (let a = 200; a <= 520; a += 15) p.push([14 * Math.cos(a * DEG), -10 + 3.4 * Math.sin(a * DEG)]); K.arrow(p, { size: 2.4 });
            K.arrow([[18, 2], [18, 14]]); K.label('spins', -18, -15, { size: 2.4 });
          }],
          ['Paper chain: cut strips 2.5 cm wide and 20 cm long, in different colours.', K => {
            [K.C.a, K.C.b, K.C.c, K.C.d].forEach((c, i) => rect(K, -18 + i * 1.6, -12 + i * 7, 18 + i * 1.6, -8 + i * 7, c));
          }],
          ['Bend the first strip into a loop. Tape or glue its ends together.', K => {
            ring(K, 0, 0, 13, 9, K.C.a); rect(K, -2, -10.6, 2, -7.6, '#e9eef2', 0.3);
          }],
          ['Push the next strip through the loop, and tape it into a loop too. Keep going!', K => {
            ring(K, 4, 0, 3, 9, K.C.b); ring(K, -9, 0, 10, 7, K.C.a); ring(K, 4, 0, 3, 9, K.C.b, 200, 340);
            ring(K, 17, 0, 10, 7, K.C.c); ring(K, 4, 0, 3, 9, K.C.b, -20, 20);
          }]
        ], [
          ['Paper dolls: cut a strip 10 cm high and 28 cm long. Fold it back and forth, like a fan, into 4 layers.', K => {
            const g = GOOD(K); rect(K, -26, -12, 26, 6, g); [-13, 0, 13].forEach((x, i) => { if (i % 2) { K.line([[x, -13], [x, 7]], { w: 1.3, c: '#ffffff' }); K.line([[x, -13], [x, 7]], { w: 0.55, dash: [2.2, 0.9, 0.4, 0.9] }); } else dash(K, [x, -13], [x, 7]); });
            K.line([[-26, 10], [-13, 14], [0, 10], [13, 14], [26, 10]], { w: 0.6, c: g === '#cfcfcf' ? '#555555' : g }); K.label('from the side', 0, 18.4, { size: 2.4 });
          }],
          ['Draw a person on the top layer. The hands must touch both side edges.', K => {
            rect(K, -10, -16, 10, 16, GOOD(K)); DOLL(K, 0, 1, 20, null);
            K.label('hands touch the edges', 0, -18.4, { size: 2.4 });
          }],
          ['Cut round the person, through all the layers. Do not cut along the edges at the hands.', K => {
            rect(K, -10, -16, 10, 16, '#ffffff', 0.25); DOLL(K, 0, 1, 20, GOOD(K)); K.scissors(13, 10, 200, 0.55);
            [-10, 10].forEach(x => { K.circ(x, -2.5, 3, null, { w: 0.4, c: K.C.red }); }); K.label('do not cut', 0, -18.4, { size: 2.4 });
          }],
          ['Open it out: a chain of people holding hands. Draw faces and clothes.', K => {
            [-22.5, -7.5, 7.5, 22.5].forEach(x => DOLL(K, x, 0, 15, GOOD(K), { face: true }));
          }],
          ['Lantern: fold a sheet of paper in half the long way.', K => {
            const st = F.sheet(1.294, 1, false), m = F.draw(K, st, { x: 0, y: 0, w: 40, next: [[0, 0.5], [1.3, 0.5], 'v'] }); F.arrow(K, m, [0.4, 0.03], [0.4, 0.97], 0.2);
          }],
          ['Draw a line 2 cm from the open edges. Cut from the fold up to the line, every 2 cm.', K => {
            rect(K, -22, -8, 22, 8, '#ffffff'); K.line([[-22, 8], [22, 8]], { w: 1 }); K.line([[-22, -4.4], [22, -4.4]], { w: 0.3, c: '#777777' });
            for (let x = -18; x <= 18; x += 3) cut(K, [x, 8], [x, -4.4]); K.scissors(15, 13.2, -90, 0.55); K.label('fold', -26, 8.6, { size: 2.4 });
          }],
          ['Open it out. Roll it into a tube, with the cuts going up and down. Tape the two short edges together.', K => {
            // the join: the two short edges overlap, in front, with tape at the top and the bottom
            const g = GOOD(K), R = 11, sag = x => 3 * Math.sqrt(Math.max(0, 1 - x * x / R / R)), b = [[-R, -12]]; for (let i = 0; i <= 24; i++) { const x = -R * Math.cos(i / 24 * Math.PI); b.push([x, 11 + sag(x)]); } b.push([R, -12]);
            K.area(b, g, { w: 0.45 }); K.oval(0, -12, R, 3, pale(g), { w: 0.45 });
            for (let i = -4; i <= 4; i++) if (i) { const x = R * Math.sin(i * 19 * DEG); K.line([[x, -8 + sag(x)], [x, 7 + sag(x)]], { w: 0.4 }); }
            K.line([[0.6, -9], [0.6, 14]], { w: 0.7 }); rect(K, -1.6, -8.4, 2.8, -5.6, '#e9eef2', 0.3); rect(K, -1.6, 10.2, 2.8, 13, '#e9eef2', 0.3);
            K.label('tape', 17.4, -12, { size: 2.4 }); K.line([[14.6, -11.8], [3, -7.4]], { w: 0.3 });
          }],
          ['Push the top down a little, so the middle bulges out. Tape on a strip for a handle.', K => {
            const g = GOOD(K); K.line([[-10, -9], [-12, -18], [0, -21], [12, -18], [10, -9]], { smooth: true, w: 2.6, c: '#333333' }); K.line([[-10, -9], [-12, -18], [0, -21], [12, -18], [10, -9]], { smooth: true, w: 1.8, c: g });
            { const b = []; for (let t = 0; t <= 1.001; t += 0.05) b.push([10 + 5 * Math.sin(t * Math.PI), -8 + 19 * t]); for (let a = 10; a < 180; a += 10) b.push([10 * Math.cos(a * DEG), 11 + 2.6 * Math.sin(a * DEG)]); for (let t = 1; t >= -0.001; t -= 0.05) b.push([-10 - 5 * Math.sin(t * Math.PI), -8 + 19 * t]); K.area(b, g, { none: true }); }
            K.oval(0, -8, 10, 2.6, pale(g), { w: 0.45 });
            for (let i = -4; i <= 4; i++) { const sx = Math.sin(i * 18 * DEG), x = 10 * sx; K.line([[x, -7], [x * 1.5, 1.5], [x, 10]], { smooth: true, w: Math.abs(i) === 4 ? 0.45 : 0.4 }); }
            K.line([[-10, -8], [-15, 1.5], [-10, 11]], { smooth: true, w: 0.45 }); K.line([[10, -8], [15, 1.5], [10, 11]], { smooth: true, w: 0.45 }); K.oval(0, 11, 10, 2.6, null, { w: 0.45 });
          }]
        ]]
      });
    })();
