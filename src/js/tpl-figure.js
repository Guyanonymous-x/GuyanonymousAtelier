    /**
     * V5.0 FIGURE STUDIO: figure-drawing construction sheets, templates 282 onward.
     * Heads (Loomis at any angle, Reilly-style rhythms, classical canon, box heads, planes, ages, expressions),
     * bodies (canons, ages, stick to mannequin, beans, gesture, landmarks), hands, feet and turnaround sheets.
     * Construction lines only, a short step-by-step guide on the page and an optional faint example.
     * Heads and bodies are small 3D models projected by viewer(), so any view (front, ¾, side, back) works.
     */
    const FIGURE_CAT = 'Figure drawing';
    let figureHeadPlanes = null;       // the planes of sheet 286, also for the tab 3D print
    (() => {
      const pSteps = () => pBool('steps', 'Step-by-step guide on the page', true);
      const pExample = d => pBool('example', 'Faint example drawing', !!d);
      const pLine = () => pW('w', 'Construction line weight', 0.3);
      const pLabels = () => pBool('labels', 'Labels', true);
      const styles = P => ({
        main: { c: P.ink2, w: P.w, join: 'round', cap: 'round' },
        guide: { c: P.ink, w: P.w * 0.6, dash: [1.2, 0.8], cap: 'round' },
        red: { c: '#c0504d', w: P.w * 0.7, cap: 'round', join: 'round' },
        hid: { c: P.ink, w: P.w * 0.45, dash: [0.5, 0.9], a: 0.55 },
        ex: { c: P.textCol, w: Math.max(0.15, P.w * 0.8), a: 0.3, join: 'round', cap: 'round' },
        far: { c: P.ink2, w: P.w * 0.8, a: 0.45, join: 'round', cap: 'round' }
      });
      const rng = seed => { let s = (Math.floor(Math.abs(seed) + 1) * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
      const lerp = (a, b, t) => a + (b - a) * t;
      // Catmull-Rom through the points (2D or 3D)
      function smooth(pts, k) {
        k = k || 6; if (pts.length < 3) return pts.map(p => p.slice());
        const D = pts[0].length, out = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
          for (let j = 0; j < k; j++) {
            const t = j / k, t2 = t * t, t3 = t2 * t, q = [];
            for (let d = 0; d < D; d++) q.push(0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3));
            out.push(q);
          }
        }
        out.push(pts[pts.length - 1].slice()); return out;
      }
      function hull(pts) { // 2D convex hull (monotone chain)
        const p = pts.map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        if (p.length < 3) return p;
        const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
        p.forEach(q => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
        for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
        return lo.slice(0, -1).concat(up.slice(0, -1));
      }
      const wrapWords = I18N.wrapper(function (g, s, size, w) {
        const out = []; let cur = '';
        s.split(' ').forEach(wd => { const t = cur ? cur + ' ' + wd : wd; if (cur && g.textWidth(t, size) > w) { out.push(cur); cur = wd; } else cur = t; });
        if (cur) out.push(cur); return out;
      }, 1);
      // The step-by-step guide along the foot of the page; returns the area left for drawing.
      function guideStrip(g, P, A, steps, title) {
        if (!P.steps || !steps || !steps.length || A.h < 40) return A;
        const size = 2.5, lh = 3.3, lines = [];
        // the step is translated by itself, then numbered: with its number in front, a short pattern ("{1} and {2}.") would catch it
        steps.forEach((s, i) => wrapWords(g, I18N.mark(`${i + 1}.  ${TX(s)}`), size, Math.max(20, A.w - 8)).forEach((l, j) => lines.push([l, j > 0])));
        const h = Math.min(A.h * 0.32, 6 + lines.length * lh), y0 = A.y + A.h - h;
        g.layer('Step-by-step guide', () => {
          g.hline(A.x, A.x + A.w, y0, { c: P.ink, w: 0.2 });
          g.text(title || 'How to draw it', A.x + 1, y0 + 4.2, { size: 2.9, bold: true, c: P.textCol });
          let y = y0 + 4.2 + lh + 0.3;
          lines.forEach(([l, cont]) => { if (y > A.y + A.h + 0.1) return; g.text(l, A.x + (cont ? 6 : 1.5), y, { size, c: P.textCol }); y += lh; });
        });
        return { x: A.x, y: A.y, w: A.w, h: Math.max(0, h > 0 ? A.h - h - 4 : A.h) };
      }
      // ---- 3D viewer: x to the figure's left as you face it, y down, z forward (towards you at turn 0) ----
      function viewer(cx, cy, s, yaw, pitch, dist) {
        const a = yaw * DEG, b = (pitch || 0) * DEG, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
        const V = p => { const X = p[0] * ca + p[2] * sa, Z = -p[0] * sa + p[2] * ca, Y = p[1] * cb + Z * sb, D = -p[1] * sb + Z * cb, f = dist ? dist / Math.max(dist * 0.2, dist - D) : 1; return [cx + X * s * f, cy + Y * s * f, D]; };
        V.dir = n => -n[1] * sb + (-n[0] * sa + n[2] * ca) * cb; // > 0: the direction points towards the viewer
        V.s = s; V.yaw = yaw; return V;
      }
      // a 3D polyline; hid: undefined = always drawn, null = hidden parts left out, a style = hidden parts drawn in it
      function poly3(g, V, pts, st, hid, closed) {
        const q = pts.map(V); if (closed && q.length) q.push(q[0]);
        const test = hid !== undefined; let run = [], h = null;
        const flush = () => { if (run.length > 1 && (!h || hid)) g.poly(run.map(p => [p[0], p[1]]), h ? hid : st); };
        q.forEach(p => { const ph = test && p[2] < -0.02; if (h === null) h = ph; if (ph !== h) { run.push(p); flush(); run = [p]; h = ph; } else run.push(p); });
        flush();
      }
      const ring3 = (c, u, v, r, n, a0, a1, rv) => { n = n || 48; a0 = a0 || 0; a1 = a1 == null ? TAU : a1; rv = rv == null ? r : rv; return Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [0, 1, 2].map(d => c[d] + r * u[d] * Math.cos(t) + rv * v[d] * Math.sin(t)); }); };
      const VIEW_OPTS = [['front', 'Front'], ['three', 'Three-quarter'], ['side', 'Side (profile)'], ['back', 'Back'], ['mix', 'Front, ¾ and side in turn'], ['turn', 'A turn from front to back'], ['custom', 'My own angle (below)']];
      function yawFor(P, i, n) {
        switch (P.view) { case 'front': return 0; case 'three': return 35; case 'side': return 90; case 'back': return 180; case 'mix': return [0, 35, 90][i % 3]; case 'both': return i % 2 ? 90 : 0; case 'turn': return n > 1 ? 180 * i / (n - 1) : 0; default: return P.yaw; }
      }
      function angleName(yaw, pitch) {
        const y = ((Math.round(yaw) % 360) + 360) % 360, a = Math.min(y, 360 - y);
        let s = a === 0 ? 'Front' : a === 180 ? 'Back' : a === 90 ? 'Side' : a === 45 || a === 35 ? 'Three-quarter' : a === 135 ? 'Three-quarter back' : `Turned ${a}°`;
        if (pitch) s += pitch > 0 ? `, from ${Math.round(pitch)}° above` : `, from ${Math.round(-pitch)}° below`;
        return s;
      }

      /* =================================== HEADS =================================== */
      // Loomis head, radius 1: ball, side planes cut at x = ±LK (radius LR), face units LR: hairline −LR, brow 0, nose LR, chin 2·LR
      const LK = 0.66, LR = Math.sqrt(1 - LK * LK);
      function loomisHead(g, P, S, cx, cy, r, yaw, pitch, o) {
        o = o || {};
        const LD = 6, V = viewer(cx, cy, r, yaw, pitch, LD), hid = o.hidden ? S.hid : null, C = 2 * LR;
        g.layer('Ball and planes', () => {
          g.circle(cx, cy, r * LD / Math.sqrt(LD * LD - 1), S.main);
          [-1, 1].forEach(s => {
            const facing = V.dir([s, 0, 0]) > -0.05, st = facing ? S.main : hid; if (!st) return;
            poly3(g, V, ring3([s * LK, 0, 0], [0, 1, 0], [0, 0, 1], LR, 48), st);
            poly3(g, V, [[s * LK, -LR, 0], [s * LK, LR, 0]], facing ? S.guide : hid);
            poly3(g, V, [[s * LK, 0, -LR], [s * LK, 0, LR]], facing ? S.guide : hid);
          });
          poly3(g, V, ring3([0, 0, 0], [0, -1, 0], [0, 0, 1], 1, 60, -Math.PI, Math.PI / 2), S.guide, hid);
          poly3(g, V, ring3([0, 0, 0], [1, 0, 0], [0, 0, 1], 1, 64), S.guide, hid);
        });
        g.layer('Face lines', () => {
          poly3(g, V, [[0, 0, 1], [0, LR, 1.0], [0, C, 0.85]], S.red, hid);
          poly3(g, V, ring3([0, 0, 0], [0, 0, 1], [1, 0, 0], 1, 30, -Math.asin(LK), Math.asin(LK)), S.red, hid);
          poly3(g, V, ring3([0, -LR, 0], [0, 0, 1], [1, 0, 0], LK, 30, -Math.PI / 2, Math.PI / 2), S.red, hid);
          poly3(g, V, Array.from({ length: 25 }, (_, i) => { const t = -Math.PI / 2 + Math.PI * i / 24; return [LK * Math.sin(t), LR, Math.cos(t)]; }), S.red, hid);
          poly3(g, V, [[-0.28, C, 0.8], [0, C, 0.85], [0.28, C, 0.8]], S.red, hid);
          [-1, 1].forEach(s => {
            poly3(g, V, smooth([[s * LK, LR * 0.71, -LR * 0.71], [s * 0.6, 1.05, -0.25], [s * 0.45, 1.38, 0.35], [s * 0.28, C, 0.8]], 5), S.main, hid);
            poly3(g, V, [[s * LK, LR, 0], [s * 0.28, C, 0.8]], S.guide, hid);
            poly3(g, V, Array.from({ length: 33 }, (_, i) => { const t = TAU * i / 32; return [s * (LK + 0.01), 0.38 + 0.37 * Math.cos(t), -0.2 + 0.14 * Math.sin(t)]; }), V.dir([s, 0, 0]) > -0.05 ? S.guide : hid);
          });
        });
        if (o.labels && Math.abs(Math.sin(yaw * DEG)) < 0.8 && Math.cos(yaw * DEG) > 0) g.layer('Labels', () => [[-LR, 'hairline'], [0, 'brow'], [LR, 'nose'], [C, 'chin']].forEach(([y, t]) => { const p = V([0, y, 1]); g.text(t, cx + r * 1.08, p[1], { size: Math.max(1.8, Math.min(2.6, r * 0.13)), base: 'middle', c: '#999999' }); }));
        if (o.example) g.layer('Example', () => {
          [-1, 1].forEach(s => {
            poly3(g, V, Array.from({ length: 25 }, (_, i) => { const t = TAU * i / 24, x = s * 0.3 + 0.12 * Math.cos(t); return [x, 0.3 + 0.045 * Math.sin(t), 0.95 - 0.45 * x * x]; }), S.ex, null);
            poly3(g, V, [[s * 0.12, -0.05, 0.98], [s * 0.3, -0.1, 0.94], [s * 0.46, -0.04, 0.85]], S.ex, null);
            poly3(g, V, [[0, 0.62, 1.18], [s * 0.13, LR, 0.98], [s * 0.15, 0.68, 0.94]], S.ex, null);
            poly3(g, V, [[s * 0.38, 1.45, 0.3], [s * 0.42, 2.2, 0.3]], S.ex, null);
            poly3(g, V, [[s * 0.38, 0.95, -0.6], [s * 0.42, 2.2, -0.45]], S.ex, null);
          });
          poly3(g, V, [[0, 0.05, 1.0], [0, 0.62, 1.18]], S.ex, null);
          poly3(g, V, smooth([[-0.25, 1.05, 0.88], [0, 1.0, 0.98], [0.25, 1.05, 0.88]], 4), S.ex, null);
        });
      }
      const LOOMIS_STEPS = ['Draw a ball for the cranium.', 'Slice a flat oval off each side: the side plane, about three-quarters of the ball’s height.',
        'Run the centre line round the ball and down the face; its curve shows which way the head turns and tilts.', 'The brow line circles the middle of the ball. The top of the side plane gives the hairline; its bottom gives the nose line.',
        'Measure one more equal unit below the nose for the chin.', 'Join the back of the side plane to the chin with the jaw. The ear sits just behind the middle of the side plane, between the brow and nose lines.'];
      defTemplate(282, 'loomis-any-angle', 'Loomis heads at any angle', FIGURE_CAT,
        'Andrew Loomis’s ball-and-plane head turned and tilted to any angle: the cranium ball, the flat side planes, the centre line and the three equal face units.',
        [pInt('heads', 'Heads per page', 4, 1, 12), pSel('view', 'View', 'mix', VIEW_OPTS.slice(0, 4).concat([['both', 'Front and side in turn']], VIEW_OPTS.slice(4))), pDeg('yaw', 'My own angle: turn (0 = facing you)', 30, -180, 180, 1), pDeg('pitch', 'Tilt (+ seen from above, − from below)', 10, -45, 45, 1),
          pBool('hidden', 'Hidden lines dashed', true), pExample(true), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const S = styles(P), B = guideStrip(g, P, A, LOOMIS_STEPS), cells = fitCells(B, P.heads, 0.78, 6);
          cells.forEach((c, i) => {
            const r = Math.min(c.w / 2.8, c.h / 3.6), cx = c.x + c.w / 2, cy = c.y + r * 1.15, yaw = yawFor(P, i, cells.length);
            loomisHead(g, P, S, cx, cy, r, yaw, P.pitch, { hidden: P.hidden, example: P.example, labels: P.labels && cells.length <= 6 });
            if (P.labels) g.text(angleName(yaw, P.pitch), cx, c.y + c.h - 0.5, { size: 2.2, align: 'center', c: P.ink2 });
          });
          return `${cells.length} heads. The face is three equal units: hairline to brow, brow to nose, nose to chin.`;
        });

      // 2D head helpers: head height 1, top at 0, centred on x = 0
      const at2 = (cx, top, h) => (x, y) => [cx + x * h, top + y * h];
      function headOutline(w, jaw, n) {
        n = n || 64;
        return Array.from({ length: n + 1 }, (_, i) => { const t = i / n * TAU, y = 0.5 - 0.5 * Math.cos(t), k = y > 0.45 ? 1 - jaw * Math.pow((y - 0.45) / 0.55, 1.6) : 1; return [w / 2 * Math.sin(t) * k, y]; });
      }
      const mapPts = (T, pts) => pts.map(p => T(p[0], p[1]));

      const REILLY_STEPS = ['Draw the head shape, an egg with the narrow end down, and the centre line.', 'Mark the brow line a little above halfway and the eye line at halfway.',
        'From the bridge of the nose, sweep the brow rhythm up and out to each temple.', 'From the temple, run the outer rhythm down the cheek and jaw to the chin.',
        'Sweep a line from each nose wing out under the cheekbone towards the ear.', 'Place the eye sockets on the eye line and the barrel of the mouth below the nose.'];
      defTemplate(283, 'reilly-rhythms', 'Reilly-style head rhythms', FIGURE_CAT,
        'The rhythm lines of the head in the manner of Frank Reilly’s abstraction: brow sweeps, the outer mask of the face, cheek lines, eye sockets and the mouth barrel.',
        [pInt('heads', 'Heads per page', 2, 1, 9), pBool('rhythms', 'Rhythm lines', true), pBool('sockets', 'Eye sockets and mouth barrel', true), pExample(false), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const S = styles(P), B = guideStrip(g, P, A, REILLY_STEPS), cells = fitCells(B, P.heads, 0.72, 8);
          cells.forEach(c => {
            // the names stand to the right of the head: head and names together fill the cell, however long the words are in this language
            const names = [[0.42, 'brow'], [0.5, 'eyes'], [0.71, 'nose'], [0.81, 'mouth']], most = Math.min(c.h * 0.92, c.w / 0.82), small = Math.max(1.8, most * 0.022), wide = P.labels ? Math.max(...names.map(n => g.textWidth(n[1], small))) : 0;
            const h = P.labels ? Math.min(most, (c.w - wide) / 0.81) : most, T = at2(P.labels ? c.x + (c.w - wide - 0.81 * h) / 2 + 0.38 * h : c.x + c.w / 2, c.y + (c.h - h) / 2, h);
            g.poly(mapPts(T, headOutline(0.72, 0.3)), S.main);
            g.line(...T(0, -0.02), ...T(0, 1.02), S.guide);
            names.forEach(([y, t]) => { g.line(...T(-0.38, y), ...T(0.38, y), S.guide); if (P.labels) g.text(t, ...T(0.43, y), { size: small, base: 'middle', c: '#999999' }); });
            [-1, 1].forEach(s => {
              if (P.rhythms) g.layer('Rhythms', () => {
                g.poly(mapPts(T, smooth([[s * 0.03, 0.45], [s * 0.12, 0.395], [s * 0.24, 0.375], [s * 0.33, 0.33]], 6)), S.red);
                g.poly(mapPts(T, smooth([[s * 0.33, 0.33], [s * 0.32, 0.5], [s * 0.28, 0.68], [s * 0.2, 0.86], [s * 0.07, 0.975]], 6)), S.red);
                g.poly(mapPts(T, smooth([[s * 0.04, 0.46], [s * 0.06, 0.6], [s * 0.09, 0.69]], 5)), S.red);
                g.poly(mapPts(T, smooth([[s * 0.09, 0.69], [s * 0.18, 0.64], [s * 0.27, 0.58], [s * 0.35, 0.56]], 6)), S.red);
                g.poly(mapPts(T, smooth([[s * 0.03, 0.42], [s * 0.1, 0.3], [s * 0.22, 0.2], [s * 0.3, 0.17]], 6)), S.guide);
                g.poly(mapPts(T, smooth([[s * 0.11, 0.78], [s * 0.14, 0.86], [s * 0.1, 0.93]], 5)), S.guide);
              });
              if (P.sockets) g.circle(...T(s * 0.13, 0.49), h * 0.075, S.main);
            });
            if (P.sockets) g.ellipse(...T(0, 0.8), h * 0.1, h * 0.06, 0, S.main);
            if (P.example) g.layer('Example', () => [-1, 1].forEach(s => {
              g.ellipse(...T(s * 0.13, 0.5), h * 0.055, h * 0.022, 0, S.ex);
              g.poly(mapPts(T, [[s * 0.05, 0.43], [s * 0.14, 0.415], [s * 0.22, 0.43]]), S.ex);
              g.poly(mapPts(T, [[0, 0.58], [s * 0.03, 0.69], [s * 0.08, 0.71]]), S.ex);
              g.poly(mapPts(T, smooth([[0, 0.8], [s * 0.05, 0.795], [s * 0.1, 0.805]], 4)), S.ex);
            }));
          });
          return `${cells.length} heads with the rhythm lines that link the brow, cheek, jaw and mouth.`;
        });

      const CANON_STEPS = ['Draw the head box: a little taller than wide from the front, about square from the side.', 'Halve the height: the eyes sit on this line.',
        'Split the face into three equal parts: hairline to brow, brow to nose, nose to chin.', 'From the front the head is five eyes wide, with one eye’s width between the eyes.',
        'The mouth sits a third of the way from nose to chin; its corners line up with the pupils.', 'The ears sit between the brow line and the nose line, just behind the middle from the side.'];
      defTemplate(284, 'head-canon', 'Classical head canon', FIGURE_CAT,
        'The classical proportions of the head, front and side: the eyes at half height, the face in three equal parts, the head five eyes wide and the ears between brow and nose.',
        [pSel('view', 'View', 'both', [['front', 'Front'], ['side', 'Side (profile)'], ['both', 'Front and side']]), pInt('heads', 'Heads per page', 2, 1, 6), pBool('eyeCols', 'Five eye-width columns (front)', true), pExample(true), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const S = styles(P), B = guideStrip(g, P, A, CANON_STEPS), cells = fitCells(B, P.heads, 0.85, 8);
          const LV = [[0, 'crown'], [0.14, 'hairline'], [0.43, 'brow'], [0.5, 'eyes (half)'], [0.71, 'nose'], [0.81, 'mouth'], [1, 'chin']];
          cells.forEach((c, i) => {
            const side = P.view === 'side' || (P.view === 'both' && i % 2 === 1), h = Math.min(c.h * 0.92, c.w / 1.25), T = at2(c.x + c.w / 2 - h * 0.08, c.y + (c.h - h) / 2, h);
            LV.forEach(([y, t]) => { g.line(...T(-0.5, y), ...T(0.5, y), y === 0.5 ? S.red : S.guide); if (P.labels) g.text(t, ...T(0.54, y), { size: Math.max(1.8, h * 0.024), base: 'middle', c: '#999999' }); });
            if (!side) {
              g.poly(mapPts(T, headOutline(0.7, 0.28)), S.main);
              g.line(...T(0, 0), ...T(0, 1), S.guide);
              if (P.eyeCols) g.lines([0, 1, 2, 3, 4, 5].map(k => [...T(-0.35 + 0.14 * k, 0.45), ...T(-0.35 + 0.14 * k, 0.55)]), S.red);
              [-1, 1].forEach(s => { g.rect(...T(s > 0 ? 0.35 : -0.41, 0.43), 0.06 * h, 0.28 * h, S.main); g.line(...T(s * 0.07, 0.5), ...T(s * 0.07, 0.81), S.guide); });
              if (P.example) g.layer('Example', () => {
                [-1, 1].forEach(s => { g.ellipse(...T(s * 0.14, 0.5), h * 0.065, h * 0.025, 0, S.ex); g.poly(mapPts(T, [[s * 0.06, 0.44], [s * 0.15, 0.425], [s * 0.23, 0.44]]), S.ex); g.poly(mapPts(T, [[s * 0.02, 0.5], [s * 0.04, 0.68], [s * 0.07, 0.71]]), S.ex); });
                g.poly(mapPts(T, smooth([[-0.14, 0.81], [-0.05, 0.8], [0, 0.805], [0.05, 0.8], [0.14, 0.81]], 3)), S.ex);
                g.poly(mapPts(T, smooth([[-0.33, 0.45], [-0.3, 0.2], [-0.15, 0.1], [0.05, 0.12], [0.25, 0.16], [0.34, 0.4]], 5)), S.ex);
              });
            } else {
              g.rect(...T(-0.5, 0), h, h, S.main);
              g.line(...T(0, 0), ...T(0, 1), S.guide);
              g.line(...T(-0.5, 0), ...T(0.5, 1), S.guide);
              g.poly(mapPts(T, smooth([[-0.48, 0.55], [-0.47, 0.25], [-0.3, 0.04], [0, 0], [0.3, 0.06], [0.42, 0.2]], 6)), S.main);
              g.rect(...T(-0.14, 0.43), 0.1 * h, 0.28 * h, S.main);
              g.poly(mapPts(T, smooth([[-0.06, 0.71], [0.0, 0.93], [0.2, 0.99], [0.36, 1.0]], 5)), S.main);
              g.poly(mapPts(T, smooth([[-0.42, 0.55], [-0.36, 0.75], [-0.3, 1.1]], 4)), S.guide);
              if (P.example) g.poly(mapPts(T, smooth([[0.42, 0.2], [0.45, 0.4], [0.43, 0.45], [0.47, 0.5], [0.55, 0.69], [0.47, 0.72], [0.48, 0.78], [0.46, 0.82], [0.47, 0.86], [0.42, 0.9], [0.43, 0.98], [0.36, 1.0]], 4)), S.ex);
            }
            if (P.labels) g.text(side ? 'Side' : 'Front', ...T(0, 1.06), { size: 2.4, align: 'center', base: 'top', c: P.ink2 });
          });
          return `${cells.length} heads. Eyes at half height; the face in thirds; five eye-widths across.`;
        });

      // ---- box heads ----
      const BX = 0.38, BZ = 0.46; // half width, half depth; y from −0.5 (top) to 0.5 (chin)
      function boxHead(g, P, S, cx, cy, s, yaw, pitch, dist, o) {
        const V = viewer(cx, cy, s, yaw, pitch, dist);
        const F = { x1: V.dir([1, 0, 0]) > 0, x0: V.dir([-1, 0, 0]) > 0, y0: V.dir([0, -1, 0]) > 0, y1: V.dir([0, 1, 0]) > 0, z1: V.dir([0, 0, 1]) > 0, z0: V.dir([0, 0, -1]) > 0 };
        const cnr = (i, j, k) => [i ? BX : -BX, j ? 0.5 : -0.5, k ? BZ : -BZ];
        const edges = [];
        [0, 1].forEach(a => [0, 1].forEach(b => { edges.push([cnr(0, a, b), cnr(1, a, b), ['y' + a, 'z' + b]]); edges.push([cnr(a, 0, b), cnr(a, 1, b), ['x' + a, 'z' + b]]); edges.push([cnr(a, b, 0), cnr(a, b, 1), ['x' + a, 'y' + b]]); }));
        g.layer('Box', () => edges.forEach(([p, q, f]) => { const vis = F[f[0]] || F[f[1]]; if (vis) poly3(g, V, [p, q], S.main); else if (o.hidden) poly3(g, V, [p, q], S.hid); }));
        const onFace = (vis, pts, st) => { if (vis) poly3(g, V, pts, st); else if (o.hidden) poly3(g, V, pts, S.hid); };
        g.layer('Face lines', () => {
          onFace(F.z1, [[0, -0.5, BZ], [0, 0.5, BZ]], S.red);
          [-0.25, 0, 0.25].forEach(y => onFace(F.z1, [[-BX, y, BZ], [BX, y, BZ]], S.red));
          [-1, 1].forEach(sg => {
            const vis = F[sg > 0 ? 'x1' : 'x0'];
            onFace(vis, [[sg * BX, 0, -BZ], [sg * BX, 0, BZ]], S.guide);
            onFace(vis, [[sg * BX, -0.5, 0], [sg * BX, 0.5, 0]], S.guide);
            onFace(vis, [[sg * BX, 0, -0.04], [sg * BX, 0, -0.18], [sg * BX, 0.25, -0.18], [sg * BX, 0.25, -0.04], [sg * BX, 0, -0.04]], S.main);
            onFace(vis, [[sg * BX, 0.08, -0.1], [sg * BX, 0.5, BZ * 0.45], [sg * BX * 0.45, 0.5, BZ]], S.guide);
          });
          onFace(F.y0, [[0, -0.5, -BZ], [0, -0.5, BZ]], S.guide);
        });
        if (o.example && F.z1) g.layer('Example', () => {
          [-1, 1].forEach(sg => { poly3(g, V, Array.from({ length: 17 }, (_, i) => { const t = TAU * i / 16; return [sg * 0.17 + 0.08 * Math.cos(t), 0.06 + 0.03 * Math.sin(t), BZ]; }), S.ex); });
          poly3(g, V, [[0, 0.02, BZ], [0, 0.21, BZ + 0.1], [0, 0.25, BZ]], S.ex);
          poly3(g, V, [[-0.13, 0.36, BZ], [0, 0.35, BZ], [0.13, 0.36, BZ]], S.ex);
        });
      }
      const BOX_STEPS = ['Draw a box a little deeper than it is wide; let its edges follow the perspective of the view.', 'Find the middle of the front face with its diagonals and draw the centre line.',
        'Divide the front into the hairline, brow, nose and chin lines (three equal face units below the hairline).', 'On each side face, draw the cross through its middle; the ear sits just behind it, between the brow and nose lines.',
        'Cut the lower front corners back towards the chin for the jaw.', 'Then round the box off into a head; the box keeps the features in perspective.'];
      defTemplate(285, 'box-heads', 'Box heads in perspective', FIGURE_CAT,
        'Heads blocked in as boxes, turned and tilted in perspective, with the face lines on the front and the ear on the side, for learning to draw heads from any angle.',
        [pInt('heads', 'Heads per page', 9, 1, 20), pSel('arrange', 'Angles', 'grid', [['grid', 'Turn across, tilt down the page'], ['random', 'Mixed angles'], ['one', 'All at my angle']]), pDeg('yaw', 'My angle: turn', 30, -180, 180, 1), pDeg('pitch', 'My angle: tilt (+ from above)', 15, -60, 60, 1),
          pInt('seed', 'Mixed angles: pattern number', 1, 1, 999), pSel('persp', 'Perspective', 'gentle', [['none', 'None (parallel)'], ['gentle', 'Gentle'], ['strong', 'Strong']]), pBool('hidden', 'Hidden edges dashed', true), pExample(false), pSteps(), pLine()],
        (g, P, A) => {
          const S = styles(P), B = guideStrip(g, P, A, BOX_STEPS), cells = fitCells(B, P.heads, 1, 5), R = rng(P.seed);
          const xs = [...new Set(cells.map(c => Math.round(c.x * 100)))].sort((a, b) => a - b), ys = [...new Set(cells.map(c => Math.round(c.y * 100)))].sort((a, b) => a - b);
          const dist = P.persp === 'none' ? 0 : P.persp === 'gentle' ? 5 : 2.6;
          cells.forEach(c => {
            let yaw = P.yaw, pitch = P.pitch;
            if (P.arrange === 'grid') { const ci = xs.indexOf(Math.round(c.x * 100)), ri = ys.indexOf(Math.round(c.y * 100)); yaw = xs.length > 1 ? -55 + 110 * ci / (xs.length - 1) : 30; pitch = ys.length > 1 ? 35 - 70 * ri / (ys.length - 1) : 15; }
            else if (P.arrange === 'random') { yaw = Math.round(-80 + 160 * R()); pitch = Math.round(-40 + 80 * R()); }
            const s = Math.min(c.w, c.h) * 0.62;
            boxHead(g, P, S, c.x + c.w / 2, c.y + c.h / 2, s, yaw, pitch, dist, { hidden: P.hidden, example: P.example });
          });
          return `${cells.length} box heads, ${dist ? 'in perspective' : 'in parallel projection'}.`;
        });

      // ---- planes of the head: a simplified faceted mask over the cranium ball ----
      const PL = { F0: [0, -0.72, 0.69], F1: [0.45, -0.62, 0.55], B0: [0, -0.06, 0.99], B1: [0.38, -0.1, 0.86], T: [0.63, -0.25, 0.5], E0: [0.1, 0.13, 0.92], E1: [0.5, 0.12, 0.72], E2: [0.3, 0.36, 0.86],
        N0: [0, 0.13, 0.98], N1: [0, 0.62, 1.2], N2: [0.15, 0.68, 0.99], N3: [0, 0.76, 1.05], C: [0.6, 0.33, 0.55], C2: [0.42, 0.8, 0.76], J: [0.62, 1.1, -0.05], J2: [0.4, 1.38, 0.45],
        M: [0.2, 1.02, 0.9], M0: [0, 0.9, 1.06], M1: [0, 1.12, 1.0], K0: [0, 1.44, 0.9], K1: [0.2, 1.41, 0.8], Q: [0.68, 0.45, -0.2] };
      const PLANES = [['F0', 'F1', 'B1', 'B0'], ['F1', 'T', 'B1'], ['B0', 'B1', 'E1', 'E0'], ['E0', 'E1', 'E2'], ['N0', 'E0', 'N2', 'N1'], ['N1', 'N2', 'N3'], ['E0', 'E2', 'C2', 'N2'], ['E2', 'E1', 'C', 'C2'],
        ['E1', 'T', 'C'], ['T', 'Q', 'J', 'C'], ['C', 'J', 'J2', 'C2'], ['N2', 'C2', 'M', 'M0', 'N3'], ['C2', 'J2', 'K1', 'M'], ['M', 'K1', 'K0', 'M1'], ['M0', 'M', 'M1']];
      figureHeadPlanes = () => ({ PL, PLANES });
      function planesHead(g, P, S, cx, cy, r, yaw, pitch, o) {
        const V = viewer(cx, cy, r, yaw, pitch, 0);
        g.circle(cx, cy, r, S.main);
        poly3(g, V, ring3([0, 0, 0], [0, -1, 0], [0, 0, 1], 1, 50, -Math.PI, Math.PI / 2), S.guide, null);
        const pt = (k, s) => { const p = PL[k]; return [p[0] * s, p[1], p[2]]; };
        const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        g.layer('Planes', () => [-1, 1].forEach(s => PLANES.forEach((pl, pi) => {
          const pts = pl.map(k => pt(k, s)); if (s < 0 && pl.every(k => PL[k][0] === 0)) return;
          const u = sub(pts[1], pts[0]), v = sub(pts[2], pts[0]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          const m = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length, a[2] + p[2] / pts.length], [0, 0, 0]), out = sub(m, [0, 0.35, 0]);
          if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = n.map(q => -q);
          const vis = V.dir(n) > 0;
          if (vis) { const q = pts.map(V).map(p => [p[0], p[1]]); g.poly(q, S.main, true, o.shade ? (pi % 3 === 0 ? '#e9eef4' : pi % 3 === 1 ? '#f4f6f9' : null) : null); }
          else if (o.hidden) poly3(g, V, pts.concat([pts[0]]), S.hid);
        })));
        if (o.example) g.layer('Example', () => [-1, 1].forEach(s => {
          poly3(g, V, Array.from({ length: 25 }, (_, i) => { const t = TAU * i / 24, x = s * 0.3 + 0.11 * Math.cos(t); return [x, 0.26 + 0.04 * Math.sin(t), 0.93 - 0.4 * x * x]; }), S.ex, null);
          poly3(g, V, Array.from({ length: 33 }, (_, i) => { const t = TAU * i / 32; return [s * 0.67, 0.38 + 0.36 * Math.cos(t), -0.22 + 0.13 * Math.sin(t)]; }), S.ex, null);
        }));
      }
      const PLANES_STEPS = ['Start with the cranium ball and the centre line.', 'Block the forehead as a broad plane that turns at the temples.', 'Cut the brow ridge and the eye sockets under it.',
        'Build the nose as a wedge: the bridge, the sides and the base.', 'Add the cheekbone planes and the side of the face running back to the jaw.', 'Finish with the muzzle round the mouth and the box of the chin. Light falling on these planes gives the head its form.'];
      defTemplate(286, 'head-planes', 'Planes of the head (simplified)', FIGURE_CAT,
        'The head simplified into flat planes, as in the planar heads used in art schools: forehead, brow, eye sockets, nose, cheekbones, muzzle and chin, at any angle.',
        [pInt('heads', 'Heads per page', 4, 1, 9), pSel('view', 'View', 'mix', VIEW_OPTS), pDeg('yaw', 'My own angle: turn', 30, -180, 180, 1), pDeg('pitch', 'Tilt (+ from above)', 10, -45, 45, 1), pBool('shade', 'Light tone on some planes', true), pBool('hidden', 'Hidden planes dashed', false), pExample(false), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const S = styles(P), B = guideStrip(g, P, A, PLANES_STEPS), cells = fitCells(B, P.heads, 0.8, 6);
          cells.forEach((c, i) => {
            const r = Math.min(c.w / 2.6, c.h / 3.2), cx = c.x + c.w / 2, cy = c.y + r * 1.1, yaw = yawFor(P, i, cells.length);
            planesHead(g, P, S, cx, cy, r, yaw, P.pitch, { shade: P.shade, hidden: P.hidden, example: P.example });
            if (P.labels) g.text(angleName(yaw, P.pitch), cx, c.y + c.h - 0.5, { size: 2.2, align: 'center', c: P.ink2 });
          });
          return `${cells.length} planar heads.`;
        });

      // ---- heads through the ages ----
      const AGES = [
        ['Baby, about 1', 14, { w: 0.84, jaw: 0.16, eye: 0.6, brow: 0.55, nose: 0.75, mouth: 0.85, ear: [0.58, 0.8], eyeW: 0.075, hair: 0.3 }],
        ['Child, about 5', 18, { w: 0.78, jaw: 0.22, eye: 0.55, brow: 0.5, nose: 0.72, mouth: 0.83, ear: [0.5, 0.76], eyeW: 0.07, hair: 0.2 }],
        ['Teen, about 13', 21, { w: 0.73, jaw: 0.27, eye: 0.52, brow: 0.45, nose: 0.71, mouth: 0.815, ear: [0.45, 0.72], eyeW: 0.066, hair: 0.16 }],
        ['Adult', 23, { w: 0.7, jaw: 0.3, eye: 0.5, brow: 0.43, nose: 0.71, mouth: 0.81, ear: [0.43, 0.71], eyeW: 0.065, hair: 0.14 }],
        ['Older adult', 23, { w: 0.7, jaw: 0.27, eye: 0.5, brow: 0.45, nose: 0.74, mouth: 0.84, ear: [0.42, 0.77], eyeW: 0.062, hair: 0.1 }]];
      const AGE_STEPS = ['Draw each head the same height, or at its real size if you choose that below.', 'Mark half height: a baby’s eyes sit well below it, an adult’s on it.',
        'A baby’s cranium is large and its face small and low; the face grows longer through childhood.', 'The nose, mouth and chin lines move down as the jaw grows.',
        'In older age the nose and ears lengthen and the features drop a little.'];
      defTemplate(287, 'head-ages', 'Heads from baby to older adult', FIGURE_CAT,
        'Head proportions at five ages side by side, with the eye, brow, nose and mouth lines showing how the face grows down the head from baby to adult.',
        [pSel('scale', 'Sizes', 'same', [['same', 'All the same height'], ['real', 'Real relative sizes']]), pBool('half', 'Half-height line', true), pBool('ears', 'Ear placement', true), pExample(true), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const S = styles(P), B = guideStrip(g, P, A, AGE_STEPS), n = AGES.length, colW = B.w / n;
          const hMax = Math.min(B.h - 8, colW / 0.95);
          AGES.forEach(([name, cm, d], i) => {
            const h = P.scale === 'real' ? hMax * cm / 23 : hMax, cx = B.x + colW * (i + 0.5), top = B.y + (hMax - h) + 2, T = at2(cx, top, h);
            g.poly(mapPts(T, headOutline(d.w, d.jaw)), S.main);
            g.line(...T(0, 0), ...T(0, 1), S.guide);
            if (P.half) g.line(...T(-0.5, 0.5), ...T(0.5, 0.5), S.red);
            [[d.brow, 'brow'], [d.eye, 'eyes'], [d.nose, 'nose'], [d.mouth, 'mouth']].forEach(([y]) => g.line(...T(-d.w * 0.45, y), ...T(d.w * 0.45, y), S.guide));
            if (P.ears) [-1, 1].forEach(s => g.ellipse(...T(s * (d.w / 2 + 0.01), (d.ear[0] + d.ear[1]) / 2), h * 0.04, h * (d.ear[1] - d.ear[0]) / 2, 0, S.main));
            if (P.example) g.layer('Example', () => {
              [-1, 1].forEach(s => { g.ellipse(...T(s * d.w * 0.2, d.eye), h * d.eyeW, h * d.eyeW * 0.45, 0, S.ex); g.poly(mapPts(T, [[s * d.w * 0.08, d.brow], [s * d.w * 0.2, d.brow - 0.015], [s * d.w * 0.32, d.brow]]), S.ex); g.poly(mapPts(T, [[s * 0.03, d.nose - 0.02], [s * 0.06, d.nose]]), S.ex); });
              g.poly(mapPts(T, smooth([[-d.w * 0.15, d.mouth], [0, d.mouth + 0.01], [d.w * 0.15, d.mouth]], 4)), S.ex);
              g.poly(mapPts(T, smooth([[-d.w * 0.48, d.eye - 0.05], [-d.w * 0.4, d.hair], [0, d.hair - 0.05], [d.w * 0.4, d.hair], [d.w * 0.48, d.eye - 0.05]], 5)), S.ex);
            });
            if (P.labels) g.text(name, cx, top + h + 2, { size: 2.4, align: 'center', base: 'top', c: P.ink2 });
          });
          return 'Five ages. A baby’s eyes sit well below half height; an adult’s are at half height.';
        }, { page: { orient: 'landscape' } });

      // ---- expressions ----
      // [name, brow L [raise, inner tilt], brow R, eye L open, eye R open, mouth [curve L, curve R, open, width]]
      const EXPR = [['Neutral', [0, 0], [0, 0], 1, 1, [0, 0, 0, 1]], ['Happy', [0.02, 0], [0.02, 0], 0.8, 0.8, [0.7, 0.7, 0.1, 1.15]], ['Laughing', [0.04, 0.01], [0.04, 0.01], 0.3, 0.3, [0.8, 0.8, 0.6, 1.2]],
        ['Sad', [0.03, 0.05], [0.03, 0.05], 0.8, 0.8, [-0.6, -0.6, 0, 0.9]], ['Angry', [-0.04, -0.06], [-0.04, -0.06], 0.9, 0.9, [-0.4, -0.4, 0.15, 0.85]], ['Surprised', [0.09, 0.01], [0.09, 0.01], 1.45, 1.45, [0, 0, 0.7, 0.55]],
        ['Afraid', [0.06, 0.05], [0.06, 0.05], 1.35, 1.35, [-0.3, -0.3, 0.35, 1.05]], ['Disgusted', [-0.03, -0.03], [-0.01, -0.02], 0.6, 0.7, [-0.5, 0.1, 0.12, 0.85]], ['Doubtful', [0.07, -0.01], [-0.02, -0.02], 1, 0.85, [-0.2, 0.3, 0, 0.85]],
        ['Sleepy', [-0.01, 0], [-0.01, 0], 0.15, 0.15, [0, 0, 0.1, 0.7]], ['Wink', [0.02, 0], [-0.01, 0], 1, 0.05, [0.2, 0.8, 0, 1.05]], ['Smirk', [0, 0], [0.03, 0], 0.85, 0.85, [0, 0.7, 0, 0.95]]];
      const EXPR_STEPS = ['Draw the oval, the centre line and the eye line.', 'Place the eyebrows: raising the inner ends reads as worry or sadness; lowering them reads as anger.',
        'Open or close the eyes: wide for surprise and fear, narrowed for laughter, suspicion or sleep.', 'Shape the mouth: corners up or down, open or closed, wide or pursed.', 'Most of an expression lives in the brows and the mouth; keep both sides of the face working together.'];
      defTemplate(288, 'expressions', 'Facial expressions grid', FIGURE_CAT,
        'A grid of face ovals with guide lines and, if you like, faint example brows, eyes and mouths for twelve expressions, from neutral and happy to angry, afraid and sleepy.',
        [pInt('faces', 'Faces per page', 12, 1, 24), pSel('start', 'Start with', '0', EXPR.map((e, i) => [String(i), e[0]])), pExample(true), pBool('names', 'Expression names', true), pSteps(), pLine()],
        (g, P, A) => {
          const S = styles(P), B = guideStrip(g, P, A, EXPR_STEPS), cells = fitCells(B, P.faces, 0.78, 5);
          cells.forEach((c, i) => {
            const e = EXPR[(i + +P.start) % EXPR.length], h = Math.min(c.h * (P.names ? 0.86 : 0.95), c.w / 0.8), T = at2(c.x + c.w / 2, c.y + 1, h);
            g.poly(mapPts(T, headOutline(0.7, 0.28)), S.main);
            g.line(...T(0, 0), ...T(0, 1), S.guide); g.line(...T(-0.35, 0.5), ...T(0.35, 0.5), S.guide);
            if (P.example) g.layer('Example', () => {
              const ex = Object.assign({}, S.ex, { a: 0.55 });
              [[-1, e[1], e[3]], [1, e[2], e[4]]].forEach(([s, br, op]) => {
                const yIn = 0.43 - br[0] - br[1], yOut = 0.43 - br[0] + br[1] * 0.3;
                g.poly(mapPts(T, smooth([[s * 0.06, yIn], [s * 0.15, (yIn + yOut) / 2 - 0.012], [s * 0.23, yOut]], 4)), ex);
                if (op < 0.2) g.poly(mapPts(T, smooth([[s * 0.085, 0.5], [s * 0.15, 0.51 + 0.012 * (1 - op * 5)], [s * 0.215, 0.5]], 4)), ex);
                else { g.ellipse(...T(s * 0.15, 0.5), h * 0.065, h * 0.03 * op, 0, ex); g.dots([T(s * 0.15, 0.5)], h * 0.012 * Math.min(1, op), P.textCol, 0.55); }
              });
              const [cl, cr, open, wd] = e[5], mw = 0.12 * wd, yL = 0.8 - cl * 0.04, yR = 0.8 - cr * 0.04, mid = 0.8 + (cl + cr) * 0.012;
              if (open > 0.5 && wd < 0.7) g.ellipse(...T(0, 0.8 + open * 0.035), h * mw, h * open * 0.045, 0, ex); else {
              g.poly(mapPts(T, smooth([[-mw, yL], [0, mid], [mw, yR]], 6)), ex);
              if (open > 0.05) g.poly(mapPts(T, smooth([[-mw, yL], [0, mid + open * 0.08], [mw, yR]], 6)), ex); }
              g.poly(mapPts(T, [[0, 0.58], [0.02, 0.69], [-0.03, 0.71]]), ex);
            });
            if (P.names) g.text(e[0], c.x + c.w / 2, c.y + 1 + h + 1.5, { size: Math.max(2, Math.min(3, h * 0.07)), align: 'center', base: 'top', c: P.ink2 });
          });
          return `${cells.length} faces.`;
        });

      /* =================================== BODIES =================================== */
      // landmark heights in heads: chin, shoulder, nipple, elbow, navel, wrist, crotch, fingertip, knee, ankle, sole
      const BODY_TYPES = {
        baby: { H: 4, lab: 'Baby, about 1', cm: 75, y: [1, 1.18, 1.5, 1.75, 1.95, 2.25, 2.4, 2.62, 3.2, 3.85, 4], w: [0.72, 0.66, 0.66, 0.64, 0.25], d: [0.5, 0.55, 0.48], headW: 0.84, foot: 0.62, limb: 1.15 },
        toddler: { H: 5, lab: 'Toddler, about 3', cm: 95, y: [1, 1.25, 1.75, 2.2, 2.4, 2.8, 2.9, 3.25, 3.9, 4.85, 5], w: [0.78, 0.66, 0.62, 0.65, 0.25], d: [0.48, 0.5, 0.46], headW: 0.8, foot: 0.7, limb: 1.05 },
        child: { H: 6, lab: 'Child, about 6', cm: 115, y: [1, 1.3, 1.85, 2.45, 2.6, 3.15, 3.2, 3.7, 4.6, 5.8, 6], w: [0.84, 0.66, 0.58, 0.64, 0.25], d: [0.45, 0.45, 0.44], headW: 0.78, foot: 0.85, limb: 0.95 },
        preteen: { H: 7, lab: 'Child, about 10', cm: 140, y: [1, 1.35, 1.95, 2.7, 2.85, 3.55, 3.6, 4.2, 5.3, 6.8, 7], w: [0.9, 0.68, 0.58, 0.68, 0.26], d: [0.45, 0.42, 0.45], headW: 0.75, foot: 1.0, limb: 0.92 },
        teen: { H: 7.5, lab: 'Teen, about 15', cm: 165, foot: 1.1, limb: 0.95 },
        adult: { H: 8, lab: 'Adult', cm: 175, foot: 1.15, limb: 1 }
      };
      const ADULT_Y = [1, 1.4, 2, 2.9, 3, 3.85, 4, 4.7, 6, 7.75, 8];
      const SEX_W = { male: [1.0, 0.78, 0.62, 0.72, 0.28], female: [0.86, 0.7, 0.54, 0.82, 0.24], neutral: [0.93, 0.74, 0.58, 0.77, 0.26] };
      const SEX_D = { male: [0.5, 0.42, 0.48], female: [0.48, 0.38, 0.52], neutral: [0.49, 0.4, 0.5] };
      function bodyModel(type, sex, canon) {
        const T = BODY_TYPES[type] || BODY_TYPES.adult, adultish = !T.y;
        let ys = (T.y || ADULT_Y).slice(), H = T.H, w = (T.w || SEX_W[sex] || SEX_W.neutral).slice(), d = (T.d || SEX_D[sex] || SEX_D.neutral).slice();
        if (adultish) {
          const Hc = type === 'teen' ? 7.5 : (+canon || 8), k1 = Hc <= 7.5 ? 0.94 : Hc >= 9 ? 1.05 : Hc >= 8.5 ? 1.02 : 1, cr = 1 + 3 * k1, legs = Hc - cr;
          ys = ys.map(y => (y <= 1 ? y : y <= 4 ? 1 + (y - 1) * k1 : cr + (y - 4) * legs / 4)); H = Hc;
          if (Hc >= 8.5 && sex === 'male') w[0] *= 1.08;
          if (Hc >= 9) w = w.map((v, i) => (i ? v * 0.9 : v * 0.95));
          if (type === 'teen') w = w.map(v => v * 0.93);
        }
        const [chin, sh, nip, elb, navel, wr, crotch, fing, knee, ank, sole] = ys, [SW, CH, WA, HI, NK] = w, [dC, dW, dH] = d, ft = T.foot, wf = CH / 0.74 * (T.limb || 1);
        const J = s => ({ sh: [s * (SW - 0.16), sh + 0.1, 0], el: [s * (SW - 0.06), elb, -0.1], wr: [s * (SW - 0.02), wr, 0.05], tip: [s * (SW - 0.03), fing, 0.1],
          hip: [s * HI * 0.55, crotch - 0.3, 0], kn: [s * HI * 0.5, knee, 0.04], an: [s * HI * 0.42, ank, -0.05], toe: [s * HI * 0.48, sole, ft * 0.78], heel: [s * HI * 0.42, sole, -ft * 0.2] });
        const levels = [[sh - 0.12, NK, NK * 0.9, -0.03], [sh + 0.1, SW - 0.04, dC * 0.75, -0.02], [nip, CH, dC, 0.04], [(nip + navel) / 2 + 0.1, CH * 0.9, dC * 0.92, 0.02], [navel - 0.1, WA, dW, 0], [crotch - 0.35, HI, dH, -0.04], [crotch, HI * 0.82, dH * 0.8, -0.02]];
        return { type, sex, H, lab: T.lab, cm: T.cm, ys: { chin, sh, nip, elb, navel, wr, crotch, fing, knee, ank, sole }, w: { SW, CH, WA, HI, NK }, d: { dC, dW, dH }, headW: T.headW || 0.72, headD: (T.headW || 0.72) * 1.18 / 2, J, levels, wf, ft };
      }
      const projW = (a, b, yaw) => Math.sqrt(Math.pow(a * Math.cos(yaw * DEG), 2) + Math.pow(b * Math.sin(yaw * DEG), 2));
      function capsule(g, p, q, r1, r2, st) {
        const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1e-6, nx = -dy / L, ny = dx / L;
        g.lines([[p[0] + nx * r1, p[1] + ny * r1, q[0] + nx * r2, q[1] + ny * r2], [p[0] - nx * r1, p[1] - ny * r1, q[0] - nx * r2, q[1] - ny * r2]], st);
      }
      // Draw a standing figure. V = viewer(cx, top of head, mm per head, yaw). method: stick | bean | mannequin | contour
      function drawFigure(g, S, V, M, method, o) {
        o = o || {};
        const yaw = V.yaw, u = V.s, sy = Math.sin(yaw * DEG), cyw = Math.cos(yaw * DEG), Y = M.ys, st = o.st || S.main;
        const P2 = p => { const q = V(p); return [q[0], q[1]]; };
        const sideSt = s => (Math.abs(sy) > 0.35 && V(M.J(s).sh)[2] < -0.05 ? (o.far || S.far) : st);
        const head = () => {
          const hc = V([0, 0.5, 0]); g.ellipse(hc[0], hc[1], u * projW(M.headW / 2, M.headD, yaw), u * 0.5, 0, st);
          if (method !== 'stick' || o.face) { poly3(g, V, ring3([0, 0.5, 0], [0, -1, 0], [0, 0, 1], 0.5, 24, 0, Math.PI, M.headD), o.guide || S.guide, null); poly3(g, V, ring3([0, 0.5, 0], [0, 0, 1], [1, 0, 0], M.headD, 24, -Math.PI / 2, Math.PI / 2, M.headW / 2), o.guide || S.guide, null); }
        };
        const order = Math.abs(sy) > 0.35 ? (V(M.J(1).sh)[2] < V(M.J(-1).sh)[2] ? [1, -1] : [-1, 1]) : [-1, 1];
        const limbs = (fn) => order.forEach(s => fn(s, M.J(s), sideSt(s)));
        const R = { ua: [0.17, 0.13], fa: [0.13, 0.085], th: [0.3, 0.19], ca: [0.2, 0.1] };
        const rr = (k, i) => R[k][i] * M.wf * u;
        const foot = (J, stl) => { const f = 0.16 * M.ft, pts = [[J.an[0] - f * 0.5, J.an[1], J.an[2]], [J.an[0] + f * 0.5, J.an[1], J.an[2]], [J.heel[0] - f * 0.45, J.heel[1], J.heel[2]], [J.heel[0] + f * 0.45, J.heel[1], J.heel[2]], [J.toe[0] - f, J.toe[1], J.toe[2]], [J.toe[0] + f * 0.9, J.toe[1], J.toe[2] * 0.9], [J.toe[0], J.toe[1] - 0.15 * M.ft, J.toe[2] * 0.55]].map(P2); g.poly(hull(pts), stl, true); };
        const hand = (J, stl) => { const a = P2(J.wr), b = P2(J.tip), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]); g.ellipse(m[0], m[1], u * (0.09 + 0.06 * Math.abs(cyw)) * M.wf, Math.max(L / 2, u * 0.1), Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2, stl); };
        const spine = [[0, Y.chin + 0.05, -0.05], [0, Y.sh - 0.1, -0.02], [0, Y.nip, 0.02], [0, Y.navel, 0], [0, Y.crotch - 0.3, -0.02]];
        if (method === 'stick') {
          head();
          limbs((s, J, stl) => { g.poly([J.sh, J.el, J.wr, J.tip].map(P2), stl); g.poly([J.hip, J.kn, J.an, J.toe].map(P2), stl); g.poly([J.an, J.heel].map(P2), stl); });
          g.poly(smooth(spine.map(P2), 5), st);
          g.line(...P2(M.J(-1).sh), ...P2(M.J(1).sh), st); g.line(...P2(M.J(-1).hip), ...P2(M.J(1).hip), st);
          const dots = []; [-1, 1].forEach(s => { const J = M.J(s); [J.sh, J.el, J.wr, J.hip, J.kn, J.an].forEach(p => dots.push(P2(p))); });
          g.dots(dots, Math.max(0.35, u * 0.045), st.c, st.a);
          return;
        }
        const ribTop = Y.sh - 0.05, ribBot = Y.navel - 0.25, pelTop = Y.navel + 0.05, pelBot = Y.crotch + 0.05;
        const ribC = V([0, (ribTop + ribBot) / 2, 0.03 * cyw]), pelC = V([0, (pelTop + pelBot) / 2, -0.03 * cyw]);
        const ribRx = u * projW(M.w.CH * 0.95, M.d.dC, yaw), pelRx = u * projW(M.w.HI * 0.95, M.d.dH, yaw), ribRy = u * (ribBot - ribTop) / 2, pelRy = u * (pelBot - pelTop) / 2;
        if (method === 'bean') {
          head(); g.line(...P2([0, Y.chin - 0.05, -0.05]), ...P2([0, Y.sh - 0.05, -0.02]), st);
          g.ellipse(ribC[0], ribC[1], ribRx, ribRy, 0, st); g.ellipse(pelC[0], pelC[1], pelRx, pelRy, 0, st);
          [-1, 1].forEach(s => g.poly(smooth([[ribC[0] + s * ribRx * 0.98, ribC[1] + ribRy * 0.2], [lerp(ribC[0] + s * ribRx * 0.8, pelC[0] + s * pelRx * 0.85, 0.5), (ribC[1] + ribRy + pelC[1] - pelRy) / 2], [pelC[0] + s * pelRx * 0.98, pelC[1] - pelRy * 0.1]], 5), st));
          poly3(g, V, smooth(spine.slice(1).map(p => [p[0], p[1], p[2] + M.d.dC * 0.9]), 4), S.red, null);
          limbs((s, J, stl) => { g.poly([J.sh, J.el, J.wr, J.tip].map(P2), stl); g.poly([J.hip, J.kn, J.an, J.toe].map(P2), stl); });
          return;
        }
        const contour = method === 'contour';
        head();
        const nk1 = P2([0, Y.chin - 0.1, -0.05]), nk2 = P2([0, Y.sh - 0.05, -0.02]), nr = u * M.w.NK * 0.8;
        g.lines([[nk1[0] - nr, nk1[1], nk2[0] - nr * 1.1, nk2[1]], [nk1[0] + nr, nk1[1], nk2[0] + nr * 1.1, nk2[1]]], st);
        if (contour) {
          const lv = M.levels.map(([y, a, b, zc]) => { const c = V([0, y, zc]); return [c[0], c[1], u * projW(a, b, yaw)]; });
          [-1, 1].forEach(s => g.poly(smooth(lv.map(q => [q[0] + s * q[2], q[1]]), 6), st));
        } else {
          g.ellipse(ribC[0], ribC[1], ribRx, ribRy, 0, st); g.ellipse(pelC[0], pelC[1], pelRx, pelRy * 0.95, 0, st);
          g.ellipse(ribC[0], ribC[1] + ribRy * 0.2, ribRx * 0.97, ribRx * 0.18, 0, o.guide || S.guide);
          g.ellipse(pelC[0], pelC[1], pelRx * 0.98, pelRx * 0.16, 0, o.guide || S.guide);
          const cl = smooth([[0, ribTop + 0.05, M.d.dC * 0.95], [0, Y.nip, M.d.dC], [0, ribBot, M.d.dC * 0.9], [0, Y.navel, M.d.dW], [0, pelBot - 0.1, M.d.dH * 0.8]], 4);
          poly3(g, V, cl, o.guide || S.guide, null); poly3(g, V, cl.map(p => [p[0], p[1], -p[2]]), o.guide || S.guide, null);
        }
        limbs((s, J, stl) => {
          const sh = P2(J.sh), el = P2(J.el), wr = P2(J.wr), hp = P2(J.hip), kn = P2(J.kn), an = P2(J.an);
          capsule(g, sh, el, rr('ua', 0), rr('ua', 1), stl); capsule(g, el, wr, rr('fa', 0), rr('fa', 1), stl);
          capsule(g, hp, kn, rr('th', 0), rr('th', 1), stl); capsule(g, kn, an, rr('ca', 0), rr('ca', 1), stl);
          if (!contour) g.circles([[sh[0], sh[1], rr('ua', 0)], [el[0], el[1], rr('fa', 0) * 0.9], [kn[0], kn[1], rr('th', 1) * 0.9], [hp[0], hp[1], rr('th', 0) * 0.7]], stl);
          hand(J, stl); foot(J, stl);
        });
      }
      const METHOD_OPTS = [['stick', 'Stick figure'], ['bean', 'Bean'], ['mannequin', 'Mannequin'], ['contour', 'Contour']];
      const SEX_OPTS = [['male', 'Male'], ['female', 'Female'], ['neutral', 'Neutral']];
      const FIG_VIEWS = [['front', 'Front'], ['three', 'Three-quarter'], ['side', 'Side'], ['back', 'Back']];
      const figYaw = v => ({ front: 0, three: 45, side: 90, back: 180 }[v] || 0);
      const METHOD_STEPS = {
        stick: ['Draw the head as an oval one head-unit tall.', 'Mark the head units down the page and the landmarks: chin, nipples, navel, crotch, knees, feet.', 'Draw the shoulder line about two heads wide and the hip line about one and a half.', 'Join them with a curved spine, then add the arms (elbow at the navel, wrist at the crotch) and the legs.', 'Dot the joints: shoulders, elbows, wrists, hips, knees, ankles.'],
        bean: ['Start from a stick figure.', 'Put an egg round the ribcage and a smaller one round the pelvis.', 'Join them at the sides: the bean. On a bend, one side pinches and the other stretches.', 'Run the centre line down the front of the bean; it shows the twist of the torso.', 'Keep the limbs as lines until the torso feels right.'],
        mannequin: ['Start from a stick figure.', 'Turn the ribcage and pelvis into solid forms with a ring round each to show the turn.', 'Give each limb a tapered tube: thick at the top, narrow at the joint.', 'Put a ball at each shoulder, elbow, hip and knee.', 'Block the hands as flat ovals and the feet as wedges.'],
        contour: ['Start from a mannequin.', 'Run the outer edge of the torso over the ribcage, in at the waist and out over the hips.', 'Follow the tubes of the limbs with gentle overlapping curves.', 'Let the shapes overlap where one form passes in front of another.']
      };
      function headLines(g, P, A, top, u, H, labels, ys) {
        const segs = []; for (let i = 0; i <= Math.ceil(H - 1e-6); i++) { const y = top + Math.min(i, H) * u; segs.push([A.x + 6, y, A.x + A.w, y]); g.text(String(i), A.x + 3, y, { size: 2.4, align: 'center', base: 'middle', c: P.ink2 }); }
        g.layer('Head lines', () => g.lines(segs, { c: P.ink, w: 0.15, dash: [2, 1.5] }));
        if (labels && ys) g.layer('Landmarks', () => [['chin', ys.chin], ['nipples', ys.nip], ['navel', ys.navel], ['crotch', ys.crotch], ['knees', ys.knee]].forEach(([t, y]) => g.text(t, A.x + A.w, top + y * u - 0.8, { size: 2.1, align: 'right', italic: true, c: P.ink2 })));
      }

      defTemplate(289, 'body-canons', 'Body proportion canons', FIGURE_CAT,
        'Standing figures measured in head units: 7½ heads (realistic), 8 (idealised), 8½ (heroic) and 9 (fashion), side by side or one canon repeated, as a stick figure, bean, mannequin or contour.',
        [pSel('canon', 'Canon', 'compare', [['compare', '7½, 8, 8½ and 9 heads side by side'], ['7.5', '7½ heads (realistic)'], ['8', '8 heads (idealised)'], ['8.5', '8½ heads (heroic)'], ['9', '9 heads (fashion)']]),
          pSel('sex', 'Body', 'neutral', SEX_OPTS), pSel('method', 'Drawn as', 'mannequin', METHOD_OPTS), pSel('view', 'View', 'front', FIG_VIEWS), pInt('figures', 'Figures per page (one canon)', 3, 1, 6),
          pBool('headLines', 'Head-unit lines across the page', true), pExample(false), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const S = styles(P), B = guideStrip(g, P, A, METHOD_STEPS[P.method]), cmp = P.canon === 'compare', list = cmp ? ['7.5', '8', '8.5', '9'] : Array(P.figures).fill(P.canon);
          const Hmax = Math.max(...list.map(Number)), u = (B.h - 7) / Hmax, ground = B.y + 2 + Hmax * u, yaw = figYaw(P.view);
          if (P.headLines && !cmp) headLines(g, P, B, B.y + 2, u, +P.canon, P.labels, bodyModel('adult', P.sex, P.canon).ys);
          if (cmp) g.line(B.x, ground, B.x + B.w, ground, S.guide);
          list.forEach((cn, i) => {
            const M = bodyModel('adult', P.sex, cn), top = ground - M.H * u, cx = B.x + 8 + (B.w - 8) * (i + 0.5) / list.length;
            if (cmp && P.headLines) { const segs = []; for (let k = 0; k <= Math.ceil(M.H); k++) segs.push([cx - u * 1.3, top + Math.min(k, M.H) * u, cx - u * 1.05, top + Math.min(k, M.H) * u]); g.lines(segs, S.red); }
            const V = viewer(cx, top, u, yaw, 0, 0);
            if (P.example) drawFigure(g, S, V, M, P.method === 'contour' ? 'mannequin' : 'contour', { st: S.ex, far: S.ex, guide: S.ex });
            drawFigure(g, S, V, M, P.method);
            if (P.labels && cmp) g.text(`${cn === '7.5' ? '7½' : cn === '8.5' ? '8½' : cn} heads`, cx, ground + 2, { size: 2.4, align: 'center', base: 'top', c: P.ink2 });
          });
          return `${list.length} figures, one head = ${fmtLen(u, P)}. Shoulders are about two heads wide; the crotch is near half height.`;
        }, { page: { orient: 'landscape' } });

      defTemplate(290, 'body-ages', 'Body proportions from baby to adult', FIGURE_CAT,
        'Figures at six ages on one ground line, each measured in its own head units: a baby is about 4 heads tall, a 6-year-old about 6, an adult about 7½ to 8.',
        [pSel('scale', 'Sizes', 'real', [['real', 'Real relative heights'], ['same', 'All the same height']]), pSel('sex', 'Adult body', 'neutral', SEX_OPTS), pSel('method', 'Drawn as', 'mannequin', METHOD_OPTS), pSel('view', 'View', 'front', FIG_VIEWS),
          pBool('ticks', 'Head-unit ticks beside each figure', true), pExample(false), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const steps = ['Draw a ground line and decide the adult’s height.', 'Each figure is measured in its own head size: baby 4 heads, toddler 5, 6-year-old 6, 10-year-old 7, teen 7½, adult 8.', 'Children’s heads are large and their legs short: a baby’s halfway point is near the navel, an adult’s at the crotch.', 'Block each figure in with the method you chose.'];
          const S = styles(P), B = guideStrip(g, P, A, steps), types = ['baby', 'toddler', 'child', 'preteen', 'teen', 'adult'], ground = B.y + B.h - 6, maxH = ground - B.y - 2, yaw = figYaw(P.view);
          g.line(B.x, ground, B.x + B.w, ground, S.guide);
          types.forEach((t, i) => {
            const M = bodyModel(t, P.sex, '8'), h = P.scale === 'real' ? maxH * M.cm / 175 : maxH, u = h / M.H, cx = B.x + B.w * (i + 0.5) / types.length, top = ground - h, V = viewer(cx, top, u, yaw, 0, 0);
            if (P.ticks) { const segs = []; for (let k = 0; k <= Math.ceil(M.H); k++) segs.push([cx - B.w / types.length * 0.42, top + Math.min(k, M.H) * u, cx - B.w / types.length * 0.36, top + Math.min(k, M.H) * u]); g.lines(segs, S.red); }
            if (P.example) drawFigure(g, S, V, M, P.method === 'contour' ? 'mannequin' : 'contour', { st: S.ex, far: S.ex, guide: S.ex });
            drawFigure(g, S, V, M, P.method);
            if (P.labels) { g.text(M.lab, cx, ground + 1.2, { size: 2.1, align: 'center', base: 'top', c: P.ink2 }); g.text(`${M.H === 7.5 ? '7½' : M.H} heads`, cx, ground + 3.8, { size: 2, align: 'center', base: 'top', c: '#999999' }); }
          });
          return 'Six ages from about 1 year to adult, each in its own head units.';
        }, { page: { orient: 'landscape' } });

      defTemplate(291, 'figure-build-up', 'Stick figure to mannequin', FIGURE_CAT,
        'One standing figure built up in stages across the page: stick figure, bean, mannequin and contour, so each stage can be traced or copied beside the last.',
        [pSel('canon', 'Canon', '8', [['7.5', '7½ heads'], ['8', '8 heads'], ['8.5', '8½ heads'], ['9', '9 heads']]), pSel('sex', 'Body', 'neutral', SEX_OPTS), pSel('view', 'View', 'front', FIG_VIEWS),
          pBool('ghost', 'Show the earlier stage faintly under each', true), pBool('headLines', 'Head-unit lines', true), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const steps = ['Stick figure: head, spine, shoulder and hip lines, limbs and joints.', 'Bean: wrap the ribcage and pelvis and join them.', 'Mannequin: turn the limbs into tapered tubes with balls at the joints.', 'Contour: run the outer edges over the forms.'];
          const S = styles(P), B = guideStrip(g, P, A, steps), M = bodyModel('adult', P.sex, P.canon), u = (B.h - 7) / M.H, top = B.y + 2, yaw = figYaw(P.view), stages = ['stick', 'bean', 'mannequin', 'contour'];
          if (P.headLines) headLines(g, P, B, top, u, M.H, false);
          stages.forEach((m, i) => {
            const cx = B.x + 8 + (B.w - 8) * (i + 0.5) / 4, V = viewer(cx, top, u, yaw, 0, 0);
            if (P.ghost && i) drawFigure(g, S, V, M, stages[i - 1], { st: S.ex, far: S.ex, guide: S.ex });
            drawFigure(g, S, V, M, m);
            if (P.labels) g.text(`${i + 1}. ${METHOD_OPTS[i][1]}`, cx, top + M.H * u + 2, { size: 2.6, align: 'center', base: 'top', bold: true, c: P.ink2 });
          });
          return `Four stages of one ${M.H}-head figure.`;
        }, { page: { orient: 'landscape' } });

      // ---- beans ----
      defTemplate(292, 'bean-sheets', 'Bean method practice', FIGURE_CAT,
        'Torsos drawn as “beans”: ribcage and pelvis joined, bending, leaning and twisting in different amounts, each with its line of action, to practise the movement of the trunk.',
        [pInt('beans', 'Beans per page', 12, 1, 30), pInt('seed', 'Pattern number', 1, 1, 999), pDeg('bend', 'Most bend', 35, 0, 60, 1), pBool('twist', 'Show twist (centre lines)', true), pBool('action', 'Line of action', true), pExample(false), pSteps(), pLine()],
        (g, P, A) => {
          const steps = ['Draw a line of action through the torso.', 'Place the ribcage egg at the top and the smaller pelvis below, each tilted to follow the line.', 'Join them at the sides: the inside of a bend pinches, the outside stretches.', 'Draw a centre line down each egg; where the two lines turn apart, the torso is twisting.', 'Add the neck and head on the line of action, then the limbs.'];
          const S = styles(P), B = guideStrip(g, P, A, steps), cells = fitCells(B, P.beans, 0.62, 5), R = rng(P.seed);
          cells.forEach(c => {
            const b = Math.min(c.w / 2.2, c.h / 3.6), cx = c.x + c.w / 2, cy = c.y + c.h * 0.55;
            const bend = (R() * 2 - 1) * P.bend * DEG, lean = (R() * 2 - 1) * 0.35 * P.bend * DEG, tw = (R() * 2 - 1) * 0.8;
            const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
            const ribA = lean - bend / 2, pelA = lean + bend / 2;
            const rc = rot(0, -0.62 * b, ribA), pc = rot(0, 0.62 * b, pelA), RC = [cx + rc[0], cy + rc[1]], PC = [cx + pc[0], cy + pc[1]];
            g.ellipse(RC[0], RC[1], 0.55 * b, 0.68 * b, ribA, S.main); g.ellipse(PC[0], PC[1], 0.5 * b, 0.45 * b, pelA, S.main);
            [-1, 1].forEach(s => { const a = rot(s * 0.53 * b, 0.25 * b, ribA), q = rot(s * 0.48 * b, -0.15 * b, pelA); g.line(RC[0] + a[0], RC[1] + a[1], PC[0] + q[0], PC[1] + q[1], S.main); });
            if (P.twist) {
              const line = (C, a, rx, ry, off) => { const pts = Array.from({ length: 13 }, (_, i) => { const t = -Math.PI / 2 + Math.PI * i / 12, p = rot(rx * off * Math.cos(t), ry * Math.sin(t), a); return [C[0] + p[0], C[1] + p[1]]; }); g.poly(pts, S.guide); };
              line(RC, ribA, 0.55 * b, 0.68 * b, tw * 0.5); line(PC, pelA, 0.5 * b, 0.45 * b, -tw * 0.3);
            }
            const neck = rot(0, -1.35 * b, ribA), headC = [cx + neck[0] * 1.15, cy + neck[1] * 1.15];
            g.ellipse(headC[0], headC[1], 0.3 * b, 0.38 * b, ribA * 0.6, S.main);
            g.line(cx + neck[0] * 0.95, cy + neck[1] * 0.95, cx + neck[0] * 0.82 * 1.06, cy + neck[1] * 0.82 * 1.06, S.main);
            if (P.action) { const foot = rot(0, 1.7 * b, pelA * 1.3); g.poly(smooth([headC, RC, PC, [cx + foot[0], cy + foot[1]]], 6), S.red); }
            if (P.example) [-1, 1].forEach(s => { const sh = rot(s * 0.5 * b, -0.95 * b, ribA), hp = rot(s * 0.25 * b, 0.85 * b, pelA); g.line(cx + sh[0], cy + sh[1], cx + sh[0] + s * 0.25 * b, cy + sh[1] + 1.1 * b, S.ex); g.line(cx + hp[0], cy + hp[1], cx + hp[0] + s * 0.1 * b, Math.min(c.y + c.h, cy + hp[1] + 1.3 * b), S.ex); });
          });
          return `${cells.length} beans. Change the pattern number for a new set.`;
        });

      // ---- gesture ----
      defTemplate(293, 'gesture-sheets', 'Gesture and line-of-action sheets', FIGURE_CAT,
        'Boxes for timed gesture drawing, each with a line of action (a C curve, an S curve or a straight lean), a head oval and a ground line, numbered with the time for each pose.',
        [pInt('poses', 'Poses per page', 8, 1, 30), pSel('time', 'Time per pose', '60', [['30', '30 seconds'], ['60', '1 minute'], ['120', '2 minutes'], ['300', '5 minutes'], ['none', 'Not shown']]), pInt('seed', 'Pattern number', 1, 1, 999),
          pSel('curves', 'Lines of action', 'mix', [['mix', 'Mixed'], ['c', 'C curves'], ['s', 'S curves'], ['i', 'Straight leans'], ['none', 'None (blank boxes)']]), pExample(false), pBool('boxes', 'Box round each pose', true), pSteps(), pLine()],
        (g, P, A) => {
          const steps = ['Look at the whole pose before you draw.', 'Draw the line of action first: one long line from the head through the spine to the weight-bearing foot.', 'Hang the head, ribcage and pelvis on it, then the limbs.', 'Keep moving; stop when the time is up.'];
          const S = styles(P), B = guideStrip(g, P, A, steps), cells = fitCells(B, P.poses, 0.62, 4), R = rng(P.seed);
          cells.forEach((c, i) => {
            if (P.boxes) g.rect(c.x, c.y, c.w, c.h, { c: P.ink, w: 0.2 });
            g.text(String(i + 1), c.x + 1.2, c.y + 3.2, { size: 2.6, bold: true, c: P.ink2 });
            if (P.time !== 'none') g.text(+P.time >= 60 ? `${+P.time / 60} min` : `${P.time} s`, c.x + c.w - 1.2, c.y + 3.2, { size: 2.2, align: 'right', c: '#999999' });
            const gy = c.y + c.h - c.h * 0.06; g.line(c.x + c.w * 0.15, gy, c.x + c.w * 0.85, gy, S.guide);
            if (P.curves === 'none') return;
            const kind = P.curves === 'mix' ? ['c', 's', 'i'][Math.floor(R() * 3)] : P.curves, flip = R() < 0.5 ? -1 : 1, amp = c.w * (0.1 + R() * 0.12) * flip, lean = c.w * (R() - 0.5) * 0.3;
            const top = c.y + c.h * 0.14, Hc = gy - top, cx = c.x + c.w / 2;
            const at = s => [cx + lean * (s - 0.5) * 2 * -1 + (kind === 'c' ? amp * Math.sin(Math.PI * s) : kind === 's' ? amp * 0.7 * Math.sin(TAU * s) : 0), top + s * Hc];
            const pts = Array.from({ length: 31 }, (_, k) => at(k / 30));
            g.poly(pts, S.red);
            const hd = at(0); g.ellipse(hd[0], hd[1] + Hc * 0.05, Hc * 0.055, Hc * 0.065, 0, S.main);
            if (P.example) g.clip(c.x, c.y, c.w, c.h, () => {
              const sh = at(0.18), hp = at(0.5), kn = at(0.75), ft = at(1), a1 = (R() - 0.5) * 2.4, a2 = (R() - 0.5) * 2.4, l = Hc * 0.17, leg = (R() - 0.5) * 1.2;
              const arm = (a, s) => { const e = [sh[0] + s * l * Math.sin(a + s * 0.4), sh[1] + l * Math.cos(a)], w = [e[0] + s * l * Math.sin(a * 0.6 + s * 0.3), e[1] + l * Math.cos(a * 0.6)]; g.poly([sh, e, w], S.ex); };
              arm(a1, -1); arm(a2, 1); g.poly([hp, kn, ft], S.ex);
              const k2 = [hp[0] + Hc * 0.2 * Math.sin(leg), hp[1] + Hc * 0.24 * Math.cos(leg)]; g.poly([hp, k2, [k2[0] + Hc * 0.05 * Math.sign(leg || 1), Math.min(gy, k2[1] + Hc * 0.25)]], S.ex);
              g.ellipse(...at(0.3), Hc * 0.09, Hc * 0.12, 0, S.ex); g.ellipse(...at(0.48), Hc * 0.08, Hc * 0.07, 0, S.ex);
            });
          });
          return `${cells.length} poses${P.time !== 'none' ? `, ${+P.time >= 60 ? `${+P.time / 60} min` : `${P.time} s`} each (${Math.round(cells.length * P.time / 60 * 10) / 10} min in all)` : ''}.`;
        }, { page: { orient: 'landscape' } });

      // ---- landmarks ----
      function landmarkList(M, view) {
        const Y = M.ys, W = M.w, D = M.d, J = M.J(1);
        if (view === 'back') return [['7th neck vertebra', [0, Y.sh - 0.12, -W.NK * 0.9]], ['Shoulder blade', [W.CH * 0.45, Y.nip - 0.15, -D.dC]], ['Point of the elbow', [J.el[0], J.el[1], -0.2]], ['Spine', [0, Y.navel - 0.3, -D.dW]],
          ['Dimples of the lower back', [0.12, Y.crotch - 0.6, -D.dH]], ['Buttock fold', [W.HI * 0.45, Y.crotch + 0.15, -D.dH * 0.8]], ['Back of the knee', [J.kn[0], J.kn[1], -0.15]], ['Heel', J.heel]];
        if (view === 'side') return [['Ear', [M.headW / 2, 0.55, -0.05]], ['7th neck vertebra', [0, Y.sh - 0.12, -W.NK * 0.9]], ['Shoulder', J.sh], ['Elbow', J.el], ['Bottom of the ribcage', [W.CH * 0.8, Y.navel - 0.4, D.dC * 0.6]],
          ['Hip joint (greater trochanter)', [W.HI, Y.crotch - 0.25, 0]], ['Kneecap', [J.kn[0], J.kn[1] - 0.05, 0.2]], ['Outer ankle bone', [J.an[0] + 0.08, J.an[1], J.an[2]]]];
        return [['Pit of the neck', [0, Y.sh - 0.08, D.dC * 0.7]], ['Collarbone', [W.SW * 0.5, Y.sh + 0.02, D.dC * 0.6]], ['Nipple', [W.CH * 0.55, Y.nip, D.dC * 0.95]], ['Bottom of the ribcage', [W.CH * 0.7, Y.navel - 0.45, D.dC * 0.8]],
          ['Navel', [0, Y.navel, D.dW]], ['Front hip bone', [W.HI * 0.72, Y.crotch - 0.55, D.dH * 0.7]], ['Pubic bone', [0, Y.crotch - 0.12, D.dH * 0.8]], ['Wrist', J.wr], ['Kneecap', [J.kn[0], J.kn[1] - 0.08, 0.2]], ['Inner ankle bone', [J.an[0] - 0.08, J.an[1] - 0.05, 0]]];
      }
      defTemplate(294, 'body-landmarks', 'Body landmarks: male, female, neutral', FIGURE_CAT,
        'Front, side and back views of a figure with the bony landmarks named: pit of the neck, ribcage, hip bones, kneecaps, ankle bones, the 7th neck vertebra, shoulder blades and more.',
        [pSel('sex', 'Body', 'female', SEX_OPTS), pSel('canon', 'Canon', '8', [['7.5', '7½ heads'], ['8', '8 heads'], ['8.5', '8½ heads']]), pSel('views', 'Views', 'all', [['all', 'Front, side and back'], ['front', 'Front'], ['side', 'Side'], ['back', 'Back'], ['fb', 'Front and back']]),
          pSel('method', 'Figure drawn as', 'mannequin', METHOD_OPTS), pBool('dots', 'Dot each landmark', true), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const steps = ['Find the landmarks where bone sits just under the skin: they stay put while flesh moves.', 'Use them to check proportions: the nipples about two heads down, the navel about three, the crotch about four.', P.sex === 'female' ? 'A female figure is usually widest at the hips, with a narrower waist and shoulders.' : P.sex === 'male' ? 'A male figure is usually widest at the shoulders, with narrower hips.' : 'A neutral figure sits between the two: shoulders and hips about the same width.', 'From the back, the 7th neck vertebra and the dimples of the lower back mark the top and bottom of the spine’s length you can see.'];
          const S = styles(P), B = guideStrip(g, P, A, steps), M = bodyModel('adult', P.sex, P.canon);
          const views = P.views === 'all' ? ['front', 'side', 'back'] : P.views === 'fb' ? ['front', 'back'] : [P.views], u = (B.h - 8) / M.H, top = B.y + 2, colW = B.w / views.length;
          views.forEach((v, i) => {
            const cx = B.x + colW * (i + 0.5), V = viewer(cx, top, u, figYaw(v), 0, 0);
            drawFigure(g, S, V, M, P.method);
            const fs = Math.max(1.8, Math.min(2.4, colW / 30));
            landmarkList(M, v).forEach(([t, p], k) => {
              const q = V(p), side = (v === 'side' ? 1 : (k % 2 ? 1 : -1)), tx = cx + side * colW * 0.47;
              if (P.dots) g.dots([[q[0], q[1]]], 0.6, '#c0504d');
              if (P.labels) { const end = tx - side * (g.textWidth(t, fs) + 0.8); if ((end - q[0]) * side > 0.6) g.line(q[0], q[1], end, q[1], { c: '#c0504d', w: 0.12, a: 0.7 }); // the line stops where the words begin
                g.text(t, tx, q[1], { size: fs, align: side > 0 ? 'right' : 'left', base: 'middle', c: P.textCol }); }
            });
            g.text(v.toUpperCase(), cx, top + M.H * u + 2, { size: 2.6, bold: true, align: 'center', base: 'top', c: P.ink2 });
          });
          return `${views.length} view${views.length > 1 ? 's' : ''} of a ${M.H}-head ${P.sex} figure.`;
        }, { page: { orient: 'landscape' } });

      /* =================================== HANDS AND FEET =================================== */
      // right hand, back view, fingers up; units of palm length (wrist to middle knuckle)
      const FINGERS = [[[-0.3, -1.0], -7, 0.8, 0.19], [[-0.1, -1.06], -1, 0.88, 0.2], [[0.11, -1.02], 5, 0.83, 0.19], [[0.3, -0.93], 12, 0.66, 0.16]];
      const THUMB = [[-0.28, -0.12], [-0.55, -0.42], [-0.7, -0.66], [-0.8, -0.86]];
      function fingerJoints(f) { const [m, ang, len] = f, a = ang * DEG, dx = Math.sin(a), dy = -Math.cos(a); let acc = 0; return [0, 0.45, 0.3, 0.25].map(k => { acc += k * len; return [m[0] + dx * acc, m[1] + dy * acc]; }); }
      function handDrawing(g, S, T, view, method, ex) {
        const mir = view === 'palm' ? -1 : 1, M = (x, y) => T(x * mir, y);
        if (view === 'side') {
          const pts = [[0.16, 0], [0.13, -1.0], [-0.08, -0.98], [-0.16, -0.05]];
          g.poly(pts.map(p => M(...p)), S.main, true);
          const chain = (start, angs, lens, w) => { let p = start, a = 0; const out = [p]; angs.forEach((d, i) => { a += d * DEG; p = [p[0] - Math.sin(a) * lens[i], p[1] - Math.cos(a) * lens[i]]; out.push(p); }); out.forEach((q, i) => { if (!i) return; const r = out[i - 1]; if (method === 'box') { const nx = -(q[1] - r[1]), ny = q[0] - r[0], L = Math.hypot(nx, ny) || 1, k = w * (1 - i * 0.12) / 2; g.poly([[r[0] + nx / L * k, r[1] + ny / L * k], [q[0] + nx / L * k, q[1] + ny / L * k], [q[0] - nx / L * k, q[1] - ny / L * k], [r[0] - nx / L * k, r[1] - ny / L * k]].map(p => M(...p)), S.main, true); } }); g.poly(out.map(p => M(...p)), method === 'box' ? S.guide : S.main); g.dots(out.map(p => M(...p)), 0.45, S.main.c); if (ex) g.poly(smooth(out, 4).map(p => M(p[0] + w * 0.35, p[1])), S.ex); return out; };
          chain([0.02, -1.0], [10, 30, 25], [0.4, 0.26, 0.22], 0.2);
          chain([-0.12, -0.2], [38, -12, -10], [0.33, 0.25, 0.2], 0.22);
          if (method === 'mitten') g.poly(smooth([[0.13, -1.0], [0.05, -1.45], [-0.25, -1.75], [-0.42, -1.62]], 5).map(p => M(...p)), S.guide);
          return;
        }
        const J = FINGERS.map(fingerJoints);
        const palm = [[-0.36, 0], [0.33, 0], [0.4, -0.5], [0.38, -0.9], [0.11, -1.02], [-0.1, -1.06], [-0.4, -0.98], [-0.42, -0.55]];
        g.poly(palm.map(p => M(...p)), S.main, true);
        g.poly(smooth([[-0.36, -0.02], [-0.47, -0.25], [-0.58, -0.45], [-0.47, -0.6], [-0.41, -0.72]], 4).map(p => M(...p)), S.main);
        g.poly(THUMB.map(p => M(...p)), method === 'box' ? S.guide : S.main);
        if (method === 'mitten') {
          const tips = J.map(j => j[3]), L = J.map(j => j[0]);
          g.poly(smooth([[L[0][0] - 0.1, L[0][1] + 0.02], [tips[0][0] - 0.08, tips[0][1] + 0.1], ...tips, [tips[3][0] + 0.07, tips[3][1] + 0.1], [L[3][0] + 0.08, L[3][1] + 0.02]], 5).map(p => M(...p)), S.main);
          g.poly([THUMB[0], [THUMB[1][0] - 0.1, THUMB[1][1]], [THUMB[3][0] - 0.06, THUMB[3][1]], [THUMB[3][0] + 0.08, THUMB[3][1] + 0.05], [-0.36, -0.62]].map(p => M(...p)), S.main, true);
          g.poly(smooth(L, 4).map(p => M(...p)), S.red);
        } else if (method === 'box') {
          FINGERS.forEach((f, i) => { const jj = J[i], w = f[3] / 2; for (let k = 1; k < 4; k++) { const p = jj[k - 1], q = jj[k], a = f[1] * DEG, nx = Math.cos(a) * w * (1 - k * 0.08), ny = Math.sin(a) * w * (1 - k * 0.08); g.poly([[p[0] - nx, p[1] - ny], [p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny]].map(pp => M(...pp)), S.main, true); } });
          for (let k = 1; k < 4; k++) { const p = THUMB[k - 1], q = THUMB[k], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = -dy / L * 0.1, ny = dx / L * 0.1; g.poly([[p[0] - nx, p[1] - ny], [p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny]].map(pp => M(...pp)), S.main, true); }
        } else {
          [0, 1, 2, 3].forEach(k => g.poly(smooth(J.map(j => j[k]), 4).map(p => M(...p)), k === 0 ? S.red : S.guide));
          J.forEach(jj => { g.poly(jj.map(p => M(...p)), S.main); g.dots(jj.map(p => M(...p)), 0.45, S.main.c); });
          g.dots(THUMB.map(p => M(...p)), 0.45, S.main.c);
        }
        if (view === 'palm') g.layer('Palm creases', () => { g.poly(smooth([[-0.36, -0.72], [-0.15, -0.6], [0.1, -0.68], [0.38, -0.78]], 4).map(p => M(...p)), S.guide); g.poly(smooth([[-0.4, -0.68], [-0.2, -0.52], [0.05, -0.45], [0.3, -0.5]], 4).map(p => M(...p)), S.guide); g.poly(smooth([[-0.38, -0.66], [-0.22, -0.4], [-0.2, -0.15], [-0.12, 0]], 4).map(p => M(...p)), S.guide); });
        if (ex) g.layer('Example', () => { FINGERS.forEach((f, i) => { const jj = J[i], a = f[1] * DEG, w = f[3] / 2, nx = Math.cos(a) * w, ny = Math.sin(a) * w; g.poly(smooth([[jj[0][0] - nx, jj[0][1] - ny], [jj[3][0] - nx * 0.85, jj[3][1] - ny], [jj[3][0] + Math.sin(a) * w * 0.9, jj[3][1] - Math.cos(a) * w * 0.9], [jj[3][0] + nx * 0.85, jj[3][1] + ny], [jj[0][0] + nx, jj[0][1] + ny]], 4).map(p => M(...p)), S.ex); }); g.poly(smooth([[-0.25, -0.05], [-0.52, -0.38], [-0.7, -0.62], [-0.85, -0.92], [-0.7, -0.84], [-0.6, -0.6], [-0.42, -0.5]], 4).map(p => M(...p)), S.ex); });
      }
      defTemplate(295, 'hands', 'Hand construction', FIGURE_CAT,
        'Hands built from simple forms: the mitten (palm, finger mass and thumb wedge), the box method, or the knuckle arcs that the finger joints follow, from the back, the palm or the side.',
        [pInt('hands', 'Hands per page', 4, 1, 12), pSel('method', 'Method', 'arcs', [['mitten', 'Mitten'], ['box', 'Boxes'], ['arcs', 'Knuckle arcs']]), pSel('view', 'View', 'mix', [['back', 'Back of the hand'], ['palm', 'Palm'], ['side', 'Side (thumb side)'], ['mix', 'Back, palm and side in turn']]),
          pBool('left', 'Left hand (mirror)', false), pExample(true), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const STEPS = { mitten: ['Draw the palm as a flat, slightly tapered square.', 'Add the fingers as one mitten shape: the middle finger is about as long as the palm.', 'Hang the thumb wedge from the wrist side; its tip reaches about the middle joint of the index finger.', 'Curve the knuckle line: highest at the middle finger.', 'Split the mitten into fingers only at the end.'],
            box: ['Draw the palm as a box.', 'Build each finger from three boxes, getting shorter towards the tip (roughly 45, 30 and 25 per cent).', 'Build the thumb from boxes, starting deep in the palm near the wrist.', 'The boxes keep the fingers solid when they bend.'],
            arcs: ['Draw the palm and the wrist line.', 'Draw the knuckle arc through the four knuckles: it is highest at the middle finger.', 'Draw three more arcs, one through each row of joints and one through the fingertips; they follow the first arc.', 'Draw each finger along its centre line, crossing the arcs at its joints.', 'Add the thumb: three joints, starting near the wrist.'] };
          const S = styles(P), B = guideStrip(g, P, A, STEPS[P.method]), cells = fitCells(B, P.hands, 0.72, 6);
          cells.forEach((c, i) => {
            const view = P.view === 'mix' ? ['back', 'palm', 'side'][i % 3] : P.view, L = Math.min(c.w / 1.6, c.h / 2.3), cx = c.x + c.w / 2 + L * (view === 'side' ? 0.15 : 0.1) * (P.left ? -1 : 1), base = c.y + c.h - 4;
            const T = (x, y) => [cx + x * L * (P.left ? -1 : 1), base + y * L];
            handDrawing(g, S, T, view, P.method, P.example);
            if (P.labels) g.text(`${P.left ? 'Left' : 'Right'} hand, ${view === 'back' ? 'back' : view === 'palm' ? 'palm' : 'side'}`, c.x + c.w / 2, c.y + c.h - 0.5, { size: 2.2, align: 'center', c: P.ink2 });
          });
          return `${cells.length} hands. The middle finger is about as long as the palm; the knuckles form an arc.`;
        });

      // feet; units of foot length; heel at 0, toes at +1
      function footDrawing(g, S, T, view, ex) {
        if (view === 'outside' || view === 'inside') {
          const inside = view === 'inside';
          g.line(...T(-0.02, 0), ...T(1.02, 0), S.guide);
          g.poly([[0, 0], [0.2, -0.45], [0.7, 0]].map(p => T(...p)), S.main, true);
          g.poly([[0.7, 0], [1, 0], [0.99, inside ? -0.1 : -0.07], [0.74, inside ? -0.16 : -0.13]].map(p => T(...p)), S.main, true);
          g.lines([[...T(0.33, -0.42), ...T(0.36, -1.0)], [...T(0.03, -0.22), ...T(0.1, -1.0)]], S.main);
          g.circle(...T(0.22, inside ? -0.38 : -0.32), 0.05 * T.s, S.red);
          if (inside) g.poly(smooth([[0.12, 0], [0.3, -0.07], [0.5, -0.08], [0.68, 0]], 5).map(p => T(...p)), S.red);
          if (ex) g.poly(smooth([[0.1, -1.0], [0.06, -0.32], [0.0, -0.12], [0.03, 0], [0.4, inside ? -0.05 : 0], [0.72, 0], [1, -0.02], [0.98, inside ? -0.1 : -0.07], [0.8, -0.14], [0.55, -0.26], [0.37, -0.42], [0.36, -1.0]], 4).map(p => T(...p)), S.ex);
        } else if (view === 'top') {
          g.poly([[-0.13, 0], [0.13, 0], [0.2, -0.66], [-0.19, -0.75]].map(p => T(...p)), S.main, true);
          g.poly(smooth([[-0.19, -0.75], [-0.17, -0.98], [-0.05, -1.0], [0.08, -0.93], [0.17, -0.85], [0.2, -0.66]], 5).map(p => T(...p)), S.main);
          g.line(...T(-0.19, -0.75), ...T(0.2, -0.66), S.red);
          g.ellipse(...T(0, -0.2), 0.1 * T.s, 0.085 * T.s, 0, S.guide);
          if (ex) [[-0.12, -0.98, 0.07], [0.0, -0.96, 0.045], [0.07, -0.92, 0.04], [0.12, -0.87, 0.035], [0.17, -0.81, 0.03]].forEach(([x, y, r]) => g.circle(...T(x, y), r * T.s, S.ex));
        } else {
          g.poly([[-0.2, 0], [0.2, 0], [0.13, -0.12], [0.06, -0.3], [-0.07, -0.3], [-0.17, -0.17]].map(p => T(...p)), S.main, true);
          g.lines([[...T(-0.07, -0.3), ...T(-0.08, -0.9)], [...T(0.06, -0.3), ...T(0.08, -0.9)]], S.main);
          g.circle(...T(-0.1, -0.36), 0.04 * T.s, S.red); g.circle(...T(0.1, -0.31), 0.04 * T.s, S.red);
          if (ex) g.poly(smooth([[-0.19, 0], [-0.2, -0.08], [-0.1, -0.2], [-0.08, -0.6]], 4).map(p => T(...p)), S.ex);
        }
      }
      defTemplate(296, 'feet', 'Foot construction', FIGURE_CAT,
        'Feet built as wedges: the side view from heel to ball to toes, the inside view with the arch, the top view and the front view, with the ankle bones placed (the inner one higher).',
        [pInt('feet', 'Feet per page', 4, 1, 12), pSel('view', 'View', 'mix', [['outside', 'Side, outside'], ['inside', 'Side, inside (arch)'], ['top', 'Top'], ['front', 'Front'], ['mix', 'All four in turn']]), pExample(true), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const steps = ['From the side, draw a wedge: heel, ball of the foot, and the ankle at the top; the foot is about one head long.', 'Add the toes as a smaller block in front of the ball.', 'On the inside, lift the sole between heel and ball for the arch.', 'Place the ankle bones: the inner one is higher and further forward than the outer one.', 'From the top, the foot widens from heel to toes and the toe line slants back from the big toe.'];
          const S = styles(P), B = guideStrip(g, P, A, steps), cells = fitCells(B, P.feet, 1.1, 6), names = { outside: 'Side, outside', inside: 'Side, inside', top: 'Top', front: 'Front' };
          cells.forEach((c, i) => {
            const view = P.view === 'mix' ? ['outside', 'inside', 'top', 'front'][i % 4] : P.view, F = Math.min(c.w / 1.2, (c.h - 4) / 1.15);
            const ox = view === 'top' || view === 'front' ? c.x + c.w / 2 : c.x + (c.w - F) / 2, oy = c.y + c.h - 4 - (view === 'top' ? 0.18 * F : 0);
            const T = (x, y) => [ox + x * F, oy + y * F]; T.s = F;
            footDrawing(g, S, T, view, P.example);
            if (P.labels) g.text(names[view], c.x + c.w / 2, c.y + c.h - 0.5, { size: 2.2, align: 'center', c: P.ink2 });
          });
          return `${cells.length} feet.`;
        });

      /* =================================== TURNAROUND =================================== */
      defTemplate(297, 'turnaround', 'Turnaround sheet', FIGURE_CAT,
        'A character turnaround: the same figure or head from several sides in a row, with guide lines across the page so the heights of the features match in every view.',
        [pSel('subject', 'Subject', 'figure', [['figure', 'Whole figure'], ['head', 'Head']]), pSel('views', 'Views', '4', [['3', 'Front, side, back'], ['4', 'Front, ¾, side, back'], ['5', 'Front, ¾, side, ¾ back, back'], ['8', 'Eight steps all the way round']]),
          pSel('canon', 'Canon (figure)', '8', [['7.5', '7½ heads'], ['8', '8 heads'], ['8.5', '8½ heads'], ['9', '9 heads']]), pSel('sex', 'Body', 'neutral', SEX_OPTS), pSel('method', 'Figure drawn as', 'mannequin', METHOD_OPTS),
          pBool('guides', 'Guide lines across', true), pExample(false), pSteps(), pLine(), pLabels()],
        (g, P, A) => {
          const steps = ['Draw the front view first.', 'Carry its key heights across the page with level guide lines: top of the head, chin, shoulders, chest, waist, crotch, knees, feet.', 'Draw each view between the same lines, turning the figure a step at a time.', 'Check that every feature sits on the same guide line in every view.'];
          const S = styles(P), B = guideStrip(g, P, A, steps), yaws = { 3: [0, 90, 180], 4: [0, 45, 90, 180], 5: [0, 45, 90, 135, 180], 8: [0, 45, 90, 135, 180, 225, 270, 315] }[P.views], n = yaws.length, colW = (B.w - 14) / n;
          if (P.subject === 'head') {
            const r = Math.min(colW / 2.6, (B.h - 8) / 3.3), cy = B.y + 2 + r * 1.1;
            if (P.guides) [[-1, 'top'], [-LR, 'hairline'], [0, 'brow'], [LR, 'nose'], [2 * LR, 'chin']].forEach(([y, t]) => { g.line(B.x + 14, cy + y * r, B.x + B.w, cy + y * r, S.guide); if (P.labels) g.text(t, B.x, cy + y * r, { size: 2.1, base: 'middle', c: P.ink2 }); });
            yaws.forEach((yw, i) => { const cx = B.x + 14 + colW * (i + 0.5); loomisHead(g, P, S, cx, cy, r, yw, 0, { hidden: false, example: P.example }); if (P.labels) g.text(angleName(yw), cx, cy + r * 2.5, { size: 2.2, align: 'center', base: 'top', c: P.ink2 }); });
            return `${n} views of the head.`;
          }
          const M = bodyModel('adult', P.sex, P.canon), u = Math.min((B.h - 8) / M.H, colW / 2.6), top = B.y + 2;
          if (P.guides) [[0, 'top of head'], [M.ys.chin, 'chin'], [M.ys.sh + 0.1, 'shoulders'], [M.ys.nip, 'chest'], [M.ys.navel, 'navel'], [M.ys.crotch, 'crotch'], [M.ys.knee, 'knees'], [M.ys.sole, 'feet']].forEach(([y, t]) => { g.line(B.x + 14, top + y * u, B.x + B.w, top + y * u, S.guide); if (P.labels) g.text(t, B.x, top + y * u, { size: 2.1, base: 'middle', c: P.ink2 }); });
          yaws.forEach((yw, i) => {
            const cx = B.x + 14 + colW * (i + 0.5), V = viewer(cx, top, u, yw, 0, 0);
            if (P.example) drawFigure(g, S, V, M, P.method === 'contour' ? 'mannequin' : 'contour', { st: S.ex, far: S.ex, guide: S.ex });
            drawFigure(g, S, V, M, P.method);
            if (P.labels) g.text(angleName(yw), cx, top + M.H * u + 2, { size: 2.2, align: 'center', base: 'top', c: P.ink2 });
          });
          return `${n} views of a ${M.H}-head figure.`;
        }, { page: { orient: 'landscape' } });
    })();
