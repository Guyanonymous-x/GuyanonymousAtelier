    /**
     * ============================================================================
     * V11: PROPORTION OVERLAY: a rectangle of a known proportion with its lines, laid over the drawing or over a photo.
     *
     * It is drawn on the screen only (canvasTool). With "Print it along" the effect puts the same lines into the drawing itself,
     * and so into every file. Everything is in mm from the centre, y down; on a photo the picture is 100 units wide.
     * sacProp holds the geometry, which knows nothing about the screen, and the handles, which both places use.
     *
     * A rectangle a : b = r : 1 holds a smaller one of the same shape across its end (b : b / r). The step from one to the next is a
     * quarter turn with a shrinking by 1 / r about one fixed point, the crossing of a diagonal and the line at right angles to it.
     * The spiral follows that step, and touches each side of the rectangles it passes.
     * ============================================================================
     */
    const sacProp = (() => {
      const KINDS = { golden: ['Golden ratio', (1 + Math.sqrt(5)) / 2], root2: ['Root 2', Math.SQRT2], root3: ['Root 3', Math.sqrt(3)], root5: ['Root 5', Math.sqrt(5)], silver: ['Silver ratio', 1 + Math.SQRT2], thirds: ['Thirds', 1.5] };
      // what a measured rectangle is compared with
      const NEAR = [['Square', 1, ''], ['Root 2', Math.SQRT2, 'root2'], ['Three to two', 1.5, 'thirds'], ['Golden ratio', KINDS.golden[1], 'golden'], ['Root 3', Math.sqrt(3), 'root3'], ['Double square', 2, ''], ['Root 5', Math.sqrt(5), 'root5'], ['Silver ratio', 1 + Math.SQRT2, 'silver']];
      const ratio = P => (P.kind === 'thirds' ? Math.max(1, P.wide) : (KINDS[P.kind] || KINDS.golden)[1]);
      // From the frame of the rectangle (corner at 0,0, short side 1) to the drawing
      function frame(P) {
        const r = ratio(P), b = P.w / r, co = Math.cos(P.turn * DEG), si = Math.sin(P.turn * DEG), my = P.flip ? -1 : 1;
        return { r, b, put: p => { const x = (p[0] - r / 2) * b, y = (p[1] - 0.5) * b * my; return [P.x + x * co - y * si, P.y + x * si + y * co]; } };
      }
      const pole = r => [r * r * r / (r * r + 1), r * r / (r * r + 1)];
      // one step inwards: a quarter turn and 1 / r about the pole
      function inwards(p, r, times) { const o = pole(r); let q = p; for (let i = 0; i < times; i++) q = [o[0] - (q[1] - o[1]) / r, o[1] + (q[0] - o[0]) / r]; return q; }
      // The spiral that touches the sides, from its start on the edge of the rectangle to near the pole
      function spiral(r) {
        const o = pole(r), k = Math.log(r) / (Math.PI / 2), lean = -Math.atan(k), size = o[1] / Math.cos(lean) * Math.exp(k * (-Math.PI / 2 + lean));
        const at = a => { const q = size * Math.exp(-k * a); return [o[0] + q * Math.cos(a), o[1] + q * Math.sin(a)]; };
        const inside = p => p[0] > -1e-7 && p[1] > -1e-7 && p[0] < r + 1e-7 && p[1] < 1 + 1e-7;
        let from = -Math.PI / 2 + lean, step = 0.02;      // the point where it touches the first long side; outwards from there
        while (inside(at(from - step)) && from > -8) from -= step;
        let lo = from - step, hi = from; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (inside(at(m))) hi = m; else lo = m; }
        const pts = [], end = hi + Math.min(30, Math.log(220) / k); for (let a = hi, n = Math.ceil((end - hi) / 0.06), i = 0; i <= n; i++) pts.push(at(a + (end - hi) * i / n));
        return pts;
      }
      // All lines in the drawing: { box, groups: [{ name, lines: [[p, q, ...]], dash }], centre }
      function geometry(P) {
        const F = frame(P), r = F.r, put = pts => pts.map(F.put), C = [[0, 0], [r, 0], [r, 1], [0, 1]], groups = [], add = (name, lines, dash) => { if (lines.length) groups.push({ name, lines: lines.map(put), dash }); };
        const third = P.kind === 'thirds';
        if (third) { const n = 3, lines = []; for (let i = 1; i < n; i++) lines.push([[r * i / n, 0], [r * i / n, 1]], [[0, i / n], [r, i / n]]); add('thirds', lines); }
        if (!third && P.recip) { const lines = []; for (let k = 1; k <= P.depth; k++) lines.push([inwards(C[2], r, k), inwards(C[3], r, k)]); add('recip', lines); }
        if (!third && P.parts) { const lines = [], n = Math.floor(r * r + 1e-9); for (let j = 1; j <= n; j++) { const x = r - j / r; if (x > 1e-6 && !(P.recip && j === 1)) lines.push([[x, 0], [x, 1]]); } add('parts', lines); }
        if (P.square && r > 1.0001) add('square', [[[1, 0], [1, 1]], [[r - 1, 0], [r - 1, 1]]].slice(0, Math.abs(r - 2) < 1e-6 ? 1 : 2), [6, 4]);
        if (P.diag) add('diag', [[C[0], C[2]], [C[1], C[3]]], [2, 3]);
        if (P.diag && !third) add('perp', [[C[1], [r - 1 / r, 1]]], [2, 3]);
        if (!third && P.spiral === 'log') add('spiral', [spiral(r)]);
        if (P.kind === 'golden' && P.spiral === 'arcs') { const line = []; for (let k = 0; k < 10; k++) for (let i = k ? 1 : 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI / 2; line.push(inwards([1 + Math.cos(a), 1 + Math.sin(a)], r, k)); } add('spiral', [line]); }
        return { r, box: put(C), groups, centre: [P.x, P.y] };
      }
      // Draws it. s: px per mm, w: width of a line in px
      function draw(c, P, s, w) {
        const G = geometry(P), pen = (lines, dash, wide, closed) => { c.setLineDash((dash || []).map(v => v * Math.max(1, w))); c.lineWidth = wide; c.beginPath(); lines.forEach(pts => { pts.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s))); if (closed) c.closePath(); }); c.stroke(); };
        c.save(); c.globalAlpha = 1; c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = sacCol(P.col) || '#b8352f';
        G.groups.forEach(g => pen(g.lines, g.dash, g.name === 'spiral' ? w * 1.5 : w));
        pen([G.box], null, w * 1.4, true);
        c.restore();
        return G;
      }

      /* ---- measuring ---- */
      function measure(w, h) {
        const long = Math.max(Math.abs(w), Math.abs(h)), short = Math.min(Math.abs(w), Math.abs(h));
        if (!(short > 0)) return null;
        const q = long / short, list = NEAR.map(([name, r, id]) => ({ name, r, id, off: (q / r - 1) * 100, far: Math.abs(Math.log(q / r)) })).sort((a, b) => a.far - b.far);
        return { q, best: list[0], next: list[1] };
      }
      // A measured rectangle: [x, y, w, h, turn], x and y its middle
      function rectCorners(m) { const co = Math.cos(m[4] * DEG), si = Math.sin(m[4] * DEG); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const x = i * m[2] / 2, y = j * m[3] / 2; return [m[0] + x * co - y * si, m[1] + x * si + y * co]; }); }
      function rectFrom(p, q, turn) { const co = Math.cos(turn * DEG), si = Math.sin(turn * DEG), dx = q[0] - p[0], dy = q[1] - p[1], w = Math.abs(dx * co + dy * si), h = Math.abs(-dx * si + dy * co), f = v => Math.round(v * 100) / 100; return [f((p[0] + q[0]) / 2), f((p[1] + q[1]) / 2), f(w), f(h), turn]; }
      // The overlay laid on a measured rectangle: its long side along the long side
      function onRect(P, m, id) { const tall = m[3] > m[2]; let turn = m[4] + (tall ? 90 : 0); if (turn > 180) turn -= 360; const out = { x: m[0], y: m[1], w: Math.max(m[2], m[3]), turn }; const kind = id || P.kind; out.kind = kind; if (kind === 'thirds') out.wide = Math.max(1, Math.min(3, Math.round(100 * Math.max(m[2], m[3]) / Math.min(m[2], m[3])) / 100)); return out; }

      /* ---- the handles. A place to use it gives: get() the settings, set(values, last), measuring(), rect(), setRect(m) ---- */
      function handles(P) { const G = geometry(P), co = Math.cos(P.turn * DEG), si = Math.sin(P.turn * DEG), out = 14; return { G, turn: px => [P.x + (P.w / 2 + out / px * 2) * co, P.y + (P.w / 2 + out / px * 2) * si] }; }
      const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
      const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      function grab(p, use, px, finger) {
        const near = (finger ? 20 : 9) / px, P = Object.assign({}, use.get()), m = use.rect();   // a copy: a drag is counted from where it began
        if (use.measuring()) return { what: 'measure', from: p };
        if (m && m.length === 5) { const k = rectCorners(m).findIndex(q => gap(p, q) < near); if (k >= 0) return { what: 'measure', from: rectCorners(m)[(k + 2) % 4], turn: m[4] }; }
        const H = handles(P);
        if (gap(p, H.turn(px)) < near * 1.3) return { what: 'turn', P };
        const k = H.G.box.findIndex(q => gap(p, q) < near * 1.1);
        if (k >= 0) return { what: 'size', P, from: H.G.box[(k + 2) % 4], corner: H.G.box[k] };
        if (gap(p, H.G.centre) < near * 1.4 || H.G.box.some((q, i) => segDist(p, q, H.G.box[(i + 1) % 4]) < near * 0.8) || (use.inside && inBox(p, H.G.box))) return { what: 'move', P, from: p };
        return null;
      }
      const inBox = (p, box) => { let side = 0; for (let i = 0; i < 4; i++) { const a = box[i], b = box[(i + 1) % 4], v = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (side && v * side < 0) return false; side = side || v; } return true; };
      const round = (v, step) => +(Math.round(v / step) * step).toFixed(2);
      function drag(g, p, use, last) {
        if (g.what === 'measure') { const m = rectFrom(g.from, p, g.turn == null ? use.get().turn : g.turn); if (m[2] > 0.5 && m[3] > 0.5) use.setRect(m, last); return; }
        const P = g.P;
        if (g.what === 'move') use.set({ x: round(P.x + p[0] - g.from[0], 0.1), y: round(P.y + p[1] - g.from[1], 0.1) }, last);
        else if (g.what === 'turn') { let a = Math.atan2(p[1] - P.y, p[0] - P.x) / DEG; const flat = Math.round(a / 90) * 90; if (Math.abs(a - flat) < 1.5) a = flat; use.set({ turn: round(a, 0.5) === -180 ? 180 : round(a, 0.5) }, last); }
        else {                                            // the corner opposite stays where it is
          const dx = g.corner[0] - g.from[0], dy = g.corner[1] - g.from[1], t = Math.max(0.02, ((p[0] - g.from[0]) * dx + (p[1] - g.from[1]) * dy) / (dx * dx + dy * dy)), w = Math.max(5, Math.min(use.most || 200, round(P.w * t, 0.1))), k = w / P.w;
          use.set({ w, x: round(g.from[0] + dx * k / 2, 0.01), y: round(g.from[1] + dy * k / 2, 0.01) }, last);
        }
      }
      // The handles and the measured rectangle, on the screen only
      function drawHandles(c, use, s, live) {
        const P = Object.assign({}, use.get(), live || {}), H = handles(P), blue = '#1d6fd1', dot = (p, r, fill) => { c.beginPath(); c.arc(p[0] * s, p[1] * s, r, 0, TAU); c.fillStyle = fill || '#ffffff'; c.fill(); c.strokeStyle = blue; c.lineWidth = 2; c.stroke(); };
        c.save(); c.setLineDash([]); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 1.4;
        const t = H.turn(s), mid = [(H.G.box[1][0] + H.G.box[2][0]) / 2, (H.G.box[1][1] + H.G.box[2][1]) / 2];
        c.beginPath(); c.moveTo(mid[0] * s, mid[1] * s); c.lineTo(t[0] * s, t[1] * s); c.stroke();
        dot(t, 6, '#f2c96a'); H.G.box.forEach(p => dot(p, 5));
        const o = [P.x * s, P.y * s]; dot([P.x, P.y], 8); c.beginPath(); c.moveTo(o[0] - 5, o[1]); c.lineTo(o[0] + 5, o[1]); c.moveTo(o[0], o[1] - 5); c.lineTo(o[0], o[1] + 5); c.stroke();
        const m = use.rect();
        if (m && m.length === 5) {
          const q = rectCorners(m), R = measure(m[2], m[3]);
          c.strokeStyle = '#1b7a3d'; c.lineWidth = 2; c.setLineDash([7, 4]); c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s))); c.closePath(); c.stroke(); c.setLineDash([]);
          q.forEach(p => dot(p, 4, '#dff5e4'));
          const low = q.reduce((a, b) => (b[1] > a[1] ? b : a)), words = I18N.T('{1} : 1, nearest: {2} ({3} %)', R.q.toFixed(3), I18N.T(R.best.name), signed(R.best.off));
          c.font = '600 13px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const wide = c.measureText(words).width + 14, x = m[0] * s, y = low[1] * s + 18;
          c.fillStyle = '#ffffff'; c.globalAlpha = 0.92; c.fillRect(x - wide / 2, y - 11, wide, 22); c.globalAlpha = 1; c.fillStyle = '#14532b'; I18N.rawRun(() => c.fillText(words, x, y));
        }
        c.restore();
      }
      const signed = v => (v >= 0.05 ? '+' : v <= -0.05 ? '−' : '') + Math.abs(v).toFixed(1);
      // The result in words, in the page. The numbers go in plain: I18N.T writes them the way of the language itself,
      // and a second time would make 1 626 out of 1,626
      function tell(host, m, photo) {
        const R = m && m.length === 5 ? measure(m[2], m[3]) : null, say = text => sacSay(host, text);
        if (!R) return;
        const off = x => (Math.abs(x.off) < 0.05 ? I18N.T('Nearest: {1}, {2} : 1, less than 0.1 % off.', I18N.T(x.name), x.r.toFixed(3)) : x.off > 0 ? I18N.T('Nearest: {1}, {2} : 1. The rectangle is {3} % longer than that.', I18N.T(x.name), x.r.toFixed(3), x.off.toFixed(1)) : I18N.T('Nearest: {1}, {2} : 1. The rectangle is {3} % shorter than that.', I18N.T(x.name), x.r.toFixed(3), (-x.off).toFixed(1)));
        say(I18N.T('Measured: long side to short side = {1} : 1.', R.q.toFixed(3))).style.fontWeight = '600';
        say(off(R.best)).style.fontWeight = '600';
        say(I18N.T('The next one is {1}, {2} : 1 ({3} %).', I18N.T(R.next.name), R.next.r.toFixed(3), signed(R.next.off)));
        say('A near match is no proof that anyone intended it. Eight proportions are compared here, and every rectangle between 1.41 : 1 and 2.42 : 1 lies within 8 % of one of them. A rectangle drawn by hand is not exact either.');
        if (photo) say('A photo taken at a slant, or with a wide lens, changes the proportions of what it shows.');
      }
      return { KINDS, NEAR, ratio, frame, pole, inwards, spiral, geometry, draw, measure, rectCorners, rectFrom, onRect, handles, grab, drag, drawHandles, tell, measuring: false, held: null, live: null };
    })();

    {
      const S = sacProp, ID = 'proportion', not3 = P => P.kind !== 'thirds';
      const PARAMS = [
        gS('kind', 'Proportion', 'golden', [['golden', 'Golden ratio, 1.618 : 1'], ['root2', 'Root 2, 1.414 : 1'], ['root3', 'Root 3, 1.732 : 1'], ['root5', 'Root 5, 2.236 : 1'], ['silver', 'Silver ratio, 2.414 : 1'], ['thirds', 'Thirds, any rectangle']], { tip: 'The long side of the rectangle compared with its short side.' }),
        gR('w', 'Length of the long side (mm)', 80, 5, 200, 0.5, { tip: 'You can also drag a corner of the rectangle in the drawing.' }),
        gR('turn', 'Turn (°)', 0, -180, 180, 0.5, { tip: 'You can also drag the yellow dot beside the rectangle. It stops at the level and the upright.' }),
        gS('spiral', 'Spiral', 'log', [['none', 'None'], ['log', 'True spiral that touches the sides'], ['arcs', 'Quarter circles (golden ratio only)']], { on: not3, tip: 'The true spiral narrows evenly all the time. The well-known quarter circles in squares only come near it.' }),
        gB('recip', 'Smaller rectangles of the same shape', true, { on: not3, tip: 'The reciprocal lines: each cuts off a rectangle of the same proportion, turned by a quarter.' }),
        gB('square', 'Square-cut lines', false, { tip: 'Dashed lines that cut a square off each end. In a golden rectangle the rest is again a golden rectangle.' }),
        gB('diag', 'Diagonals', false, { tip: 'Both diagonals, and from one corner the line at right angles to a diagonal, which ends where the reciprocal line stands.' }),
        gS('col', 'Colour of the lines', '3', sacColOpts(), { tip: 'White or gold shows best on a dark photo.' }),
        gB('print', 'Print it along', false, { tip: 'Off: the lines are on the screen only. On: they become part of the drawing, in every file and in the Make window.' }),
        gR('x', 'Place: to the right (mm)', 0, -100, 100, 0.1, { adv: true, tip: 'Where its middle lies. You can also drag its middle or its outline.' }),
        gR('y', 'Place: down (mm)', 0, -100, 100, 0.1, { adv: true, tip: 'Where its middle lies. You can also drag its middle or its outline.' }),
        gR('depth', 'How many smaller rectangles', 5, 1, 9, 1, { adv: true, on: P => not3(P) && P.recip, tip: 'Each one lies in the one before.' }),
        gB('parts', 'All reciprocal lines side by side', false, { adv: true, on: not3, tip: 'A root 2 rectangle falls into 2 equal parts of its own shape, root 3 into 3 and root 5 into 5. In the others a strip is left.' }),
        gR('wide', 'Shape for the thirds (long : short)', 1.5, 1, 3, 0.01, { adv: true, on: P => P.kind === 'thirds', tip: 'Thirds fit into a rectangle of any shape. 1.5 is that of many photos.' }),
        gB('flip', 'Mirrored', false, { adv: true, tip: 'Puts the spiral and the smaller rectangles the other way up.' }),
        gR('thick', 'Thickness of the lines (mm)', 0.25, 0.1, 1, 0.05, { adv: true, tip: 'How thick the lines are, on the screen and in the files.' })
      ];
      const params = PARAMS.concat([gD('rect', [])]);
      const live = () => (S.live ? Object.assign({}, fxParams(ID), S.live) : fxParams(ID));
      const on = () => !!(state.fx[ID] && state.fx[ID].on) && FX.modes.includes(state.mode);
      let info = null, bench = null;

      fxStage({
        id: ID, name: 'Proportion overlay', order: 80, params,
        tip: 'Lays a golden, root or silver rectangle with its lines over the drawing, and measures rectangles that you draw.',
        run(ops, P) {
          if (!P.print) return ops;
          const rec = new VectorRecorder(); S.draw(rec, P, 1, P.thick);
          return ops.concat(rec.ops);
        },
        panel(host) {
          bench = document.createElement('div'); bench.className = 'space-y-2'; host.appendChild(bench);
          FX.sync.push(refresh); host.addEventListener('change', e => { if (e.target && e.target.type === 'checkbox') refresh(); }); refresh();
        }
      });
      // the drawing as the place where it is used
      const use = {
        get: live, rect: () => S.liveRect || fxParams(ID).rect, measuring: () => S.measuring,
        // printed along: the drawing itself changes at every move. Otherwise only when the finger is lifted
        set(vals, last) { if (last || fxParams(ID).print) { S.live = null; fxSet(ID, vals); } else S.live = vals; },
        setRect(m, last) { if (last) { S.liveRect = null; S.measuring = false; fxSet(ID, { rect: m }); refresh(); } else S.liveRect = m; }
      };
      S.use = use;
      canvasTool({
        id: ID, active: on,
        down(p, ev, view) { const g = S.grab(p, use, view.scale, ev.pointerType === 'touch'); if (!g) return false; S.held = g; S.moved = false; return true; },
        move(p) { if (S.held) { S.moved = true; S.last = p; S.drag(S.held, p, use, false); } },
        up(p) { const g = S.held; S.held = null; if (!g) return; if (S.moved) S.drag(g, p, use, true); S.live = null; S.liveRect = null; refresh(); },
        cursor(p, view) { if (S.measuring) return 'crosshair'; const g = S.grab(p, use, view.scale, false); return !g ? '' : g.what === 'move' ? 'move' : g.what === 'turn' ? 'grab' : g.what === 'measure' ? 'crosshair' : 'nwse-resize'; },
        overlay(c, view) { const P = live(); if (!P.print) S.draw(c, P, view.scale, Math.max(1, P.thick * view.scale)); S.drawHandles(c, use, view.scale, S.live); }
      });

      I18N.onChange(() => { refresh(); requestRedraw(); if (S.photoAgain) S.photoAgain(); });   // ready sentences, in the panel and beside the measured rectangle
      function refresh() {
        if (!bench) return;
        bench.innerHTML = '';
        const P = fxParams(ID);
        sacHead(bench, 'Measure a rectangle');
        info = S.measuring ? sacSay(bench, 'Now draw a rectangle: press in one corner, drag to the opposite corner and let go. It lies at the angle of the overlay.') : null;
        if (!S.measuring && !P.rect.length) sacSay(bench, 'Draw a rectangle over something in the drawing, and read which known proportion is nearest to it.');
        S.tell(bench, P.rect);
        const best = P.rect.length ? S.measure(P.rect[2], P.rect[3]).best : null;
        sacButtons(bench, [
          [S.measuring ? 'Stop measuring' : 'Draw a rectangle', 'Switches measuring on: drag from corner to corner over the drawing', () => { S.measuring = !S.measuring; if (S.measuring) fxSet(ID, { on: true }); refresh(); requestRedraw(); }],
          ['Lay the overlay on it', 'Moves the overlay onto the measured rectangle, in the nearest proportion', () => fxSet(ID, Object.assign({ on: true }, S.onRect(P, P.rect, best.id))), !P.rect.length],
          ['Clear the measurement', 'Takes the measured rectangle away', () => fxSet(ID, { rect: [] }), !P.rect.length],
          ['Back to the middle', 'Puts the overlay level in the middle of the drawing', () => fxSet(ID, { x: 0, y: 0, turn: 0 })],
          ['On a photo...', 'Lays the same overlay over a photo from this computer', photo]
        ]);
      }

      /* ---- the same over a photo ---- */
      function photo() {
        // on a phone the settings lie over the page, and over a dialog too: put them away first
        const side = document.querySelector('.ctl-side.ctl-side-on .ctl-side-shut'); if (side) side.click();
        atelierDialog('Proportion overlay on a photo', body => {
          let P = Object.assign({}, fxParams(ID), { x: 0, y: 0, w: 70, turn: 0, rect: [] }), img = null, name = 'photo', high = 66, measuring = false, held = null, moved = false;
          const note = sacSay(body, 'The photo stays on this computer: it is only shown here, never sent anywhere, and not kept with your settings.');
          note.style.cssText = 'font-size:13px';
          const file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*'; file.setAttribute('aria-label', 'Choose a photo from this computer');
          const line = document.createElement('label'); line.className = 'block'; const words = document.createElement('span'); words.textContent = 'Choose a photo from this computer'; words.style.cssText = 'margin-right:8px;flex:none'; line.append(words, file); body.appendChild(line);
          const area = document.createElement('div'); area.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start'; body.appendChild(area);
          const view = document.createElement('canvas'); view.style.cssText = 'flex:1 1 420px;width:100%;max-width:100%;min-width:min(420px,100%);touch-action:none;background:#efe6d2;border:1px solid #a98b4d;border-radius:6px'; view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'The photo with the overlay');
          const side = document.createElement('div'); side.className = 'space-y-2'; side.style.cssText = 'flex:1 1 240px;max-width:360px;max-height:64vh;overflow:auto;padding-right:4px'; area.append(view, side);
          const result = document.createElement('div'); result.className = 'space-y-2'; side.appendChild(result);
          const box = document.createElement('div'); box.className = 'space-y-2'; side.appendChild(box);
          const panel = ctlPanel(box, PARAMS.filter(p => p.k !== 'print').map(p => (p.k === 'w' ? Object.assign({}, p, { label: 'Length of the long side (% of the width)' }) : p.k === 'x' || p.k === 'y' ? Object.assign({}, p, { label: p.k === 'x' ? 'Place: to the right (% of the width)' : 'Place: down (% of the width)' }) : p.k === 'thick' ? Object.assign({}, p, { label: 'Thickness of the lines (×)', min: 0.1, tip: 'How thick the lines are over the photo.' }) : p)), { get: () => P, set: o => { Object.assign(P, o); paint(); } });
          const mine = { inside: true, most: 200, get: () => P, rect: () => P.rect, measuring: () => measuring, set: o => { Object.assign(P, o); }, setRect: (m, last) => { P.rect = m; if (last) measuring = false; } };
          const shown = () => view.clientWidth || 560;
          function put(c, wide, marks) {                  // the photo is 100 units wide, its middle at 0,0
            const s = wide / 100;
            if (img) c.drawImage(img, 0, 0, wide, high * s); else { c.fillStyle = '#efe6d2'; c.fillRect(0, 0, wide, high * s); c.fillStyle = '#6d5a34'; c.font = '16px Georgia, serif'; c.textAlign = 'center'; c.fillText('No photo yet', wide / 2, 28); }
            c.save(); c.translate(wide / 2, high * s / 2); S.draw(c, P, s, Math.max(1, P.thick * s * 1.2)); if (marks) S.drawHandles(c, mine, s); c.restore();
          }
          function paint() {
            const wide = shown(), dpr = window.devicePixelRatio || 1; view.width = Math.round(wide * dpr); view.height = Math.round(wide * high / 100 * dpr); view.style.height = 'auto'; view.style.aspectRatio = `100 / ${high}`;
            const c = view.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); put(c, wide, true);
          }
          function buttons() {
            result.innerHTML = '';
            sacHead(result, 'Measure a rectangle');
            if (measuring) sacSay(result, 'Now draw a rectangle: press in one corner, drag to the opposite corner and let go. It lies at the angle of the overlay.');
            S.tell(result, P.rect, true);
            const best = P.rect.length ? S.measure(P.rect[2], P.rect[3]).best : null, all = () => { panel.sync(); paint(); buttons(); };
            sacButtons(result, [
              [measuring ? 'Stop measuring' : 'Draw a rectangle', 'Switches measuring on: drag from corner to corner over the photo', () => { measuring = !measuring; buttons(); }],
              ['Lay the overlay on it', 'Moves the overlay onto the measured rectangle, in the nearest proportion', () => { Object.assign(P, S.onRect(P, P.rect, best.id)); all(); }, !P.rect.length],
              ['Clear the measurement', 'Takes the measured rectangle away', () => { P.rect = []; all(); }, !P.rect.length],
              ['Back to the middle', 'Puts the overlay level in the middle of the photo', () => { Object.assign(P, { x: 0, y: 0, turn: 0 }); all(); }],
              ['Save the picture (PNG)', 'Saves the photo with the lines on it as a new picture. Your photo itself is not changed', () => save(true), !img],
              ['Save the lines only (PNG)', 'Saves only the lines, on a transparent ground in the size of the photo', () => save(false), !img]
            ]);
          }
          function save(withPhoto) {
            const wide = Math.min(4000, img.naturalWidth || img.width), c = document.createElement('canvas'); c.width = wide; c.height = Math.round(wide * high / 100);
            const x = c.getContext('2d'), s = wide / 100; if (withPhoto) x.drawImage(img, 0, 0, c.width, c.height);
            x.translate(wide / 2, c.height / 2); S.draw(x, P, s, Math.max(1, P.thick * s * 1.2));
            c.toBlob(blob => { if (blob) triggerBlobDownload(blob, name + (withPhoto ? '-proportion.png' : '-proportion-lines.png')); }, 'image/png');
          }
          const at = ev => { const q = view.getBoundingClientRect(), s = q.width / 100; return { p: [(ev.clientX - q.left) / s - 50, (ev.clientY - q.top) / s - high / 2], s }; };
          view.addEventListener('pointerdown', ev => { if (ev.button > 0) return; const q = at(ev); held = S.grab(q.p, mine, q.s, ev.pointerType === 'touch'); moved = false; if (held) { view.setPointerCapture(ev.pointerId); ev.preventDefault(); } });
          view.addEventListener('pointermove', ev => { const q = at(ev); if (!held) { const g = S.grab(q.p, mine, q.s, false); view.style.cursor = !g ? '' : g.what === 'move' ? 'move' : g.what === 'turn' ? 'grab' : g.what === 'measure' ? 'crosshair' : 'nwse-resize'; return; } moved = true; S.drag(held, q.p, mine, false); paint(); });
          const end = ev => { if (!held) return; const g = held; held = null; if (moved) S.drag(g, at(ev).p, mine, true); panel.sync(); paint(); buttons(); };
          view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
          file.addEventListener('change', () => {
            const f = file.files && file.files[0]; if (!f) return;
            const url = URL.createObjectURL(f), pic = new Image();
            pic.onload = () => { URL.revokeObjectURL(url); img = pic; high = 100 * pic.naturalHeight / pic.naturalWidth; name = f.name.replace(/\.[^.]*$/, '').replace(/[^\p{L}\p{N}_-]+/gu, '-') || 'photo'; P.rect = []; P.w = Math.min(80, high * S.ratio(P) * 0.85); P.x = P.y = 0; panel.sync(); paint(); buttons(); };
            pic.onerror = () => { URL.revokeObjectURL(url); showToast('This file could not be opened as a picture.'); };
            pic.src = url;
          });
          buttons(); paint();
          S.photoAgain = () => { if (view.isConnected) { paint(); buttons(); } else S.photoAgain = null; };
          if (typeof ResizeObserver !== 'undefined') { let was = 0; new ResizeObserver(() => { if (shown() !== was) { was = shown(); paint(); } }).observe(view); }
          setTimeout(paint, 60);
        }, 64);
      }
      S.photo = photo;
    }
